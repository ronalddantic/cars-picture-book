// Radiator Falls: a waterfall in the red cliffs north-west of town, the pool under it, the river that runs
// from the pool down to the sea, and the old stone bridge that carries main street over the river.
import * as THREE from 'three';
import { canvasTex } from './cars.js';

export const FALLS = { x: -120, z: -214, pool: 17 }; // middle of the pool, and how big it is
export const BRIDGE = { x: -150, z: 0, len: 40, w: 15, top: 2.4 }; // a humped bridge along main street
const RIVER_HALF = 6; // half the river's width
// Where the river runs, from the pool to the sea: [x, z]. Move these to move the river.
const COURSE = [[-120, -200], [-136, -168], [-149, -120], [-150, -60], [-150, 0], [-153, 80], [-164, 170], [-176, 260], [-180, 343]];

const curve = new THREE.CatmullRomCurve3(COURSE.map(([x, z]) => new THREE.Vector3(x, 0, z)));
const samples = curve.getSpacedPoints(200);

// Is this spot in the water? margin > 0 also counts the banks.
export function wet(x, z, margin = 0) {
  if (Math.hypot(x - FALLS.x, z - FALLS.z) < FALLS.pool + margin) return true;
  const r = (RIVER_HALF + margin) ** 2;
  for (const p of samples) if ((x - p.x) ** 2 + (z - p.z) ** 2 < r) return true;
  return false;
}
// Right under the falling water (a free car wash).
export const underFalls = (x, z) => Math.abs(x - FALLS.x) < 7 && z < -225 && z > -236;
// How high the bridge deck is at a spot (0 when not on the bridge).
export function bridgeHeight(x, z) {
  const a = x - BRIDGE.x + BRIDGE.len / 2;
  if (a <= 0 || a >= BRIDGE.len || Math.abs(z - BRIDGE.z) > BRIDGE.w / 2) return 0;
  return BRIDGE.top * Math.sin((Math.PI * a) / BRIDGE.len) ** 2;
}

// ---------- Layered red rock ----------
// A butte with stripes of colour, like the rocks of Ornament Valley. Sits on the ground at the origin.
const STRATA = [[0.4, 0xb5532a], [0.07, 0xe3a56b], [0.28, 0xc96a3a], [0.06, 0xedc08a], [0.19, 0xa94e2b]];
const rockMats = new Map();
const rockMat = (color) => rockMats.get(color) || rockMats.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true })).get(color);
export function makeButte(rx, rz, h, { sides = 8, taper = 0.7, turn = 0 } = {}) {
  const g = new THREE.Group();
  let y = 0;
  for (const [part, color] of STRATA) {
    const lh = h * part;
    const r0 = 1 - (1 - taper) * (y / h);
    const r1 = 1 - (1 - taper) * ((y + lh) / h);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, lh, sides), rockMat(color));
    m.position.y = y + lh / 2;
    g.add(m);
    y += lh;
  }
  g.scale.set(rx, 1, rz);
  g.rotation.y = turn;
  return g;
}

// A flat strip that follows the river. half: half its width. v runs along the flow.
function ribbon(half, y, material, from = 0, to = samples.length - 1) {
  const pos = [];
  const uv = [];
  const idx = [];
  let run = 0;
  for (let i = from; i <= to; i++) {
    const p = samples[i];
    const a = samples[Math.max(from, i - 1)];
    const b = samples[Math.min(to, i + 1)];
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    const nx = (b.z - a.z) / len;
    const nz = -(b.x - a.x) / len;
    if (i > from) run += Math.hypot(p.x - samples[i - 1].x, p.z - samples[i - 1].z);
    pos.push(p.x + nx * half, y, p.z + nz * half, p.x - nx * half, y, p.z - nz * half);
    uv.push(0, run / 16, 1, run / 16);
    if (i > from) { const k = (i - from) * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

// A sheet of falling water between a top edge and a bottom edge: [y, z].
function sheet(x, w, [y1, z1], [y0, z0], material) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([x - w / 2, y0, z0, x + w / 2, y0, z0, x - w / 2, y1, z1, x + w / 2, y1, z1], 3));
  const v = Math.hypot(y1 - y0, z1 - z0) / 10;
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, w / 6, 0, 0, v, w / 6, v], 2));
  geo.setIndex([0, 1, 2, 2, 1, 3]);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

// ctx: { colliders, animated, lamps, rand, kit, mat, label, GREEN }
export function buildFalls(scene, { colliders, animated, lamps, rand, kit, mat, label, GREEN }) {
  const F = FALLS;
  const put = (mesh, x, y, z) => { mesh.position.set(x, y, z); scene.add(mesh); return mesh; };
  const still = (m) => { m.userData.noShadow = true; return m; };

  // ---------- Water ----------
  const streaks = (w, h, base, lines) => {
    const tex = canvasTex(w, h, (c) => {
      c.fillStyle = base;
      c.fillRect(0, 0, w, h);
      let seed = 7;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      for (const [color, n, lw] of lines) {
        c.strokeStyle = color;
        c.lineWidth = lw;
        c.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const x = rnd() * w;
          const y = rnd() * h;
          const len = h * (0.12 + rnd() * 0.2);
          for (const dy of [0, -h, h]) { c.beginPath(); c.moveTo(x, y + dy); c.quadraticCurveTo(x + (rnd() - 0.5) * 6, y + dy + len / 2, x, y + dy + len); c.stroke(); }
        }
      }
    });
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    return tex;
  };
  const riverTex = streaks(128, 256, '#2fa9dc', [['rgba(255,255,255,.55)', 16, 3], ['rgba(140,225,255,.6)', 22, 5], ['rgba(20,120,190,.35)', 14, 6]]);
  const fallTex = streaks(128, 256, '#6fcdf0', [['rgba(255,255,255,.9)', 34, 5], ['rgba(255,255,255,.6)', 26, 9], ['rgba(40,150,215,.45)', 16, 6]]);
  const riverMat = new THREE.MeshStandardMaterial({ map: riverTex, roughness: 0.25, transparent: true, opacity: 0.93 });
  const fallMat = new THREE.MeshStandardMaterial({ map: fallTex, roughness: 0.4, emissive: 0x2a86b8, emissiveIntensity: 0.35, side: THREE.DoubleSide });
  animated.push((t) => {
    riverTex.offset.y = -((t * 0.3) % 1);
    fallTex.offset.y = (t * 1.1) % 1;
  });

  // Green valley, wet sand, then the river itself
  scene.add(ribbon(13, 0.045, mat(GREEN.grass, { roughness: 1 })));
  scene.add(ribbon(8.2, 0.062, mat(0xcaa46d, { roughness: 1 })));
  scene.add(ribbon(RIVER_HALF, 0.12, riverMat));
  const disc = (r, color, y, m = mat(color, { roughness: 1 })) => {
    const d = new THREE.Mesh(new THREE.CircleGeometry(r, 40), m);
    d.rotation.x = -Math.PI / 2;
    return put(d, F.x, y, F.z);
  };
  disc(F.pool + 14, GREEN.grass, 0.05);
  disc(F.pool + 3.5, 0xcaa46d, 0.066);
  disc(F.pool, 0, 0.125, new THREE.MeshStandardMaterial({ color: 0x35b0e2, roughness: 0.2, transparent: true, opacity: 0.93 }));

  // ---------- The cliffs ----------
  const cliff = (dx, z, rx, rz, h, y = 0, opts = {}) => put(makeButte(rx, rz, h, { turn: rand() * 0.6, ...opts }), F.x + dx, y, z);
  cliff(0, -246, 34, 17, 16, 0, { sides: 10, taper: 0.84, turn: 0 }); // the low shelf the water lands on
  cliff(0, -256, 26, 14, 24, 16, { sides: 10, taper: 0.82, turn: 0 }); // the high wall behind it
  cliff(-44, -251, 28, 22, 47);
  cliff(45, -253, 27, 22, 40, 0, { sides: 12, taper: 0.76 });
  cliff(-83, -247, 22, 18, 27);
  cliff(81, -249, 20, 16, 23);
  for (const [dx, z, r] of [[0, -249, 17], [-20, -247, 16], [20, -247, 16], [-44, -251, 24], [45, -253, 23], [-83, -247, 19], [81, -249, 17]]) colliders.push({ x: F.x + dx, z, r });

  // Radiator Cap rock: the big stone "cap" that sits on top of the cliff and gives the town its name
  const capX = F.x + 45;
  const cap = mat(0xd98f5a, { flatShading: true });
  put(new THREE.Mesh(new THREE.CylinderGeometry(21, 22.5, 5, 14), cap), capX, 42.5, -253);
  put(new THREE.Mesh(new THREE.CylinderGeometry(13, 15, 3, 14), mat(0xb5532a, { flatShading: true })), capX, 46.5, -253);
  put(new THREE.Mesh(new THREE.CylinderGeometry(7, 8, 6, 10), cap), capX, 51, -253);
  // "RS" in big white letters on the hillside, like the hill above the real town
  const rs = canvasTex(256, 128, (c, w, h) => {
    c.font = '900 120px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = 'rgba(120,50,20,.55)'; c.strokeText('RS', w / 2, h / 2 + 6);
    c.fillStyle = '#fff8ea'; c.fillText('RS', w / 2, h / 2 + 6);
  });
  const letters = put(still(new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshStandardMaterial({ map: rs, transparent: true, roughness: 1 }))), F.x - 46, 27, -228.2);
  letters.rotation.x = -0.14;

  // ---------- The waterfall ----------
  scene.add(still(sheet(F.x, 8, [40.1, -252], [40.1, -244.2], fallMat))); // over the lip
  scene.add(still(sheet(F.x, 8, [40.1, -244.2], [16.2, -241.4], fallMat))); // the long drop
  scene.add(still(sheet(F.x, 10, [16.2, -241.6], [16.2, -231.8], fallMat))); // across the shelf
  scene.add(still(sheet(F.x, 12, [16.2, -231.8], [0.1, -228.3], fallMat))); // and down into the pool
  // Foam where the water lands, and rings spreading across the pool
  const foamMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, emissive: 0x9fd8f0, emissiveIntensity: 0.3 });
  const foam = [];
  for (let i = 0; i < 9; i++) {
    const b = put(still(new THREE.Mesh(new THREE.IcosahedronGeometry(1.3 + rand() * 1.1, 1), foamMat)), F.x - 6.4 + i * 1.6, 0.4, -227.6 + rand() * 1.6);
    foam.push([b, rand() * 6]);
  }
  for (let i = 0; i < 4; i++) put(still(new THREE.Mesh(new THREE.IcosahedronGeometry(1 + rand(), 1), foamMat)), F.x - 3.6 + i * 2.4, 16.5, -241 + rand());
  const rings = [0, 1, 2].map((i) => {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false }));
    r.rotation.x = -Math.PI / 2;
    return [put(still(r), F.x, 0.16, -224), i / 3];
  });
  animated.push((t) => {
    for (const [b, ph] of foam) { b.position.y = 0.5 + Math.sin(t * 5 + ph) * 0.45; b.rotation.y = t + ph; }
    for (const [r, ph] of rings) {
      const k = (t * 0.28 + ph) % 1;
      r.scale.setScalar(3 + k * 13);
      r.material.opacity = (1 - k) * 0.6;
    }
  });
  // A soft blue glow so the falls can be seen at night
  const glow = new THREE.PointLight(0x8fdcff, 0, 110, 1.4);
  put(glow, F.x, 12, -218);
  lamps.push({ bulb: null, light: glow, power: 160 });
  put(label('Radiator Falls', '#1e88c8', '#fff', 22), F.x, 15, F.z + F.pool + 6);

  // ---------- The stone bridge ----------
  const B = BRIDGE;
  const h = (a) => B.top * Math.sin((Math.PI * (a + B.len / 2)) / B.len) ** 2; // a: along the bridge, from its middle
  const stone = mat(0xd9c4a0, { roughness: 0.9 });
  const side = new THREE.Shape();
  side.moveTo(-B.len / 2, -1);
  side.lineTo(-B.len / 2, 0);
  for (let i = 1; i <= 40; i++) { const a = -B.len / 2 + (i / 40) * B.len; side.lineTo(a, h(a)); }
  side.lineTo(B.len / 2, -1);
  side.closePath();
  const arch = new THREE.Path();
  arch.moveTo(-8.5, -0.5);
  arch.lineTo(-8.5, 0);
  arch.quadraticCurveTo(-8.2, 1.75, 0, 1.75);
  arch.quadraticCurveTo(8.2, 1.75, 8.5, 0);
  arch.lineTo(8.5, -0.5);
  arch.closePath();
  side.holes.push(arch);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(side, { depth: B.w, bevelEnabled: false, curveSegments: 16 }), stone);
  put(body, B.x, 0, B.z - B.w / 2);
  // Road over the top, with a yellow line
  const strip = (w, lift, material) => {
    const geo = new THREE.PlaneGeometry(B.len, w, 40, 1);
    geo.rotateX(-Math.PI / 2);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i)) + lift);
    geo.computeVertexNormals();
    return put(new THREE.Mesh(geo, material), B.x, 0, B.z);
  };
  strip(B.w - 2.4, 0.03, mat(0x3b3b40, { roughness: 1 }));
  strip(0.45, 0.06, new THREE.MeshBasicMaterial({ color: 0xffd21f }));
  // Low stone walls along both sides, and a lamp post at each corner
  const wall = new THREE.Shape();
  wall.moveTo(-B.len / 2, 0);
  for (let i = 0; i <= 40; i++) { const a = -B.len / 2 + (i / 40) * B.len; wall.lineTo(a, h(a) + 1.25); }
  wall.lineTo(B.len / 2, 0);
  for (let i = 40; i >= 0; i--) { const a = -B.len / 2 + (i / 40) * B.len; wall.lineTo(a, h(a)); }
  const wallGeo = new THREE.ExtrudeGeometry(wall, { depth: 1, bevelEnabled: false });
  for (const s of [-1, 1]) put(new THREE.Mesh(wallGeo, mat(0xc7ae86, { roughness: 0.9 })), B.x, 0, B.z + s * (B.w / 2 - 0.5) - 0.5);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const x = B.x + sx * (B.len / 2 + 0.4);
    const z = B.z + sz * (B.w / 2 + 0.2);
    put(new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.2, 1.7), stone), x, 1.6, z);
    put(new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.4, 2.1), mat(0xc7ae86)), x, 3.4, z);
    const bulb = put(still(new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdddddd }))), x, 4.3, z);
    lamps.push({ bulb, light: null });
    colliders.push({ x, z, r: 1.1 });
  }
  const bridgeLight = new THREE.PointLight(0xffd98a, 0, 70, 1.6);
  put(bridgeLight, B.x, 7, B.z);
  lamps.push({ bulb: null, light: bridgeLight, power: 90 });
  put(label('Old Stone Bridge', '#8a6a48', '#fff', 16), B.x, 8.5, B.z - B.w / 2 - 3);

  // ---------- Things growing by the water ----------
  const spots = { rock: [[], [], []], tree: [[], [], []], bush: [], grass: [], flower: [[], [], []], lily: [] };
  const free = (x, z) => Math.abs(z - B.z) > 17 && !(Math.abs(z + 45) < 9 && x > -200 && x < -120) && z < 222; // keep the road, the jump and the beach clear
  for (let i = 4; i < samples.length - 2; i += 2) {
    const p = samples[i];
    const q = samples[i + 1];
    const len = Math.hypot(q.x - p.x, q.z - p.z) || 1;
    const nx = (q.z - p.z) / len;
    const nz = -(q.x - p.x) / len;
    for (const s of [-1, 1]) {
      const at = (d) => ({ x: p.x + s * nx * d + (rand() - 0.5) * 2, z: p.z + s * nz * d + (rand() - 0.5) * 2, ry: rand() * 6.3 });
      const roll = rand();
      const a = at(roll < 0.25 ? 7.4 + rand() * 1.5 : 9.5 + rand() * 3);
      if (!free(a.x, a.z)) continue;
      if (roll < 0.25) spots.rock[Math.floor(rand() * 3)].push({ ...a, s: 2.2 + rand() * 2.4 });
      else if (roll < 0.36) { spots.tree[Math.floor(rand() * 3)].push({ ...a, s: 6.5 + rand() * 2.5 }); colliders.push({ x: a.x, z: a.z, r: 0.9 }); }
      else if (roll < 0.52) spots.bush.push({ ...a, s: 7 + rand() * 5 });
      else if (roll < 0.8) spots.grass.push({ ...a, s: 5 + rand() * 4 });
      else spots.flower[Math.floor(rand() * 3)].push({ ...a, s: 6 + rand() * 3 });
    }
  }
  // Round the pool: rocks on the rim, trees and flowers behind, lily pads on the water
  for (let i = 0; i < 30; i++) {
    const a = 0.75 + (i / 29) * (Math.PI * 2 - 1.5) + Math.PI / 2; // leave a gap to the south, where the river runs out
    const ring = (d) => ({ x: F.x + Math.cos(a) * d, z: F.z + Math.sin(a) * d, ry: rand() * 6.3 });
    const rim = ring(F.pool + 1.2 + rand() * 1.5);
    if (rim.z > -228) spots.rock[i % 3].push({ ...rim, s: 3 + rand() * 3 });
    const back = ring(F.pool + 7 + rand() * 6);
    if (back.z > -224) {
      if (i % 3 === 0) { spots.tree[i % 2].push({ ...back, s: 8 + rand() * 3 }); colliders.push({ x: back.x, z: back.z, r: 1 }); }
      else if (i % 3 === 1) spots.bush.push({ ...back, s: 9 + rand() * 5 });
      else spots.flower[i % 3].push({ ...back, s: 7 + rand() * 3 }, { ...ring(F.pool + 5 + rand() * 3), s: 7 });
    }
  }
  for (let i = 0; i < 7; i++) spots.lily.push({ x: F.x - 11 + rand() * 22, z: F.z + 2 + rand() * 10, y: 0.13, ry: rand() * 6.3, s: 7 + rand() * 4 });
  ['rock_largeA', 'rock_largeB', 'rock_smallA'].forEach((n, i) => kit.add(n, spots.rock[i], { tint: GREEN.rock }));
  ['tree_oak', 'tree_default', 'tree_palmDetailedTall'].forEach((n, i) => kit.add(n, spots.tree[i], { tint: GREEN.tint }));
  kit.add('plant_bushLarge', spots.bush, { tint: GREEN.tint });
  kit.add('grass_large', spots.grass, { tint: GREEN.tint, cast: false });
  ['flower_redA', 'flower_yellowA', 'flower_purpleA'].forEach((n, i) => kit.add(n, spots.flower[i], { tint: GREEN.tint, cast: false }));
  kit.add('lily_large', spots.lily, { tint: GREEN.tint, cast: false });
}
