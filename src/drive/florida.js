// The Florida 500: the giant speedway by the sea from Cars 3. It sits east of the Piston Cup Speedway,
// at the end of a palm-lined road. Laps, pit stops and the scoring tower work just like at the Piston Cup.
import * as THREE from 'three';
import { canvasTex } from './cars.js';
import { makeButte } from './falls.js';

const X = 610;
export const FLORIDA = {
  x: X, z: 0, L: 80, inner: 42, outer: 70, // same shape as TRACK in world.js, only bigger
  name: 'Florida 500', place: 'florida',
  grid: 45.5, // the player's lane on the starting grid
  lanes: [53.5, 57, 60.5, 64, 67.5], // where the racers lap (the inside of the track is left free for the big race)
  tower: { x: X + 50, z: -10 },
  podium: { x: X + 54, z: 14, steps: [[0, 2.4], [-8, 1.6], [8, 1.0]] },
  pit: { z: 35.5, xs: [X - 48, X - 30, X - 12, X + 12, X + 30], colors: [0xff7a1f, 0x19b5c8, 0xe84a8a, 0x7ee03a, 0xffd21f] },
  road: 392, // where the road from the Piston Cup Speedway starts
  gate: 428, // the welcome arch over that road
};

const ORANGE = 0xff7a1f;
const TEAL = 0x19b5c8;
const WHITE = 0xf5f0e6;

// ctx: helpers from buildWorld (see world.js)
export function buildFlorida(scene, { colliders, animated, kit, mat, label, flat, box, put, rail, railArc, stadium, GREEN }) {
  const F = FLORIDA;
  let seed = 500; // its own dice, so the rest of the desert stays exactly where it was
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const m4 = new THREE.Matrix4();
  const midZ = F.z + (F.inner + F.outer) / 2;
  const west = F.x - F.L - F.outer;
  const solid = (list, r) => { for (const p of list) colliders.push({ x: p.x, z: p.z, r }); return list; };
  const toward = (x, z) => Math.atan2(F.x - x, F.z - z); // turn something to face the middle

  // ---------- The road in, with a welcome arch ----------
  flat(west - F.road + 4, 14, 0x3b3b40, (F.road + west) / 2 + 1, F.z, 0.075);
  const dashXs = [];
  for (let x = F.road + 8; x < west - 4; x += 10) dashXs.push(x);
  const dashes = new THREE.InstancedMesh(new THREE.BoxGeometry(4, 0.02, 0.45), new THREE.MeshBasicMaterial({ color: 0xffd21f }), dashXs.length);
  dashXs.forEach((x, i) => { m4.makeTranslation(x, 0.14, F.z); dashes.setMatrixAt(i, m4); });
  scene.add(dashes);
  for (const s of [-1, 1]) {
    rail(F.gate + 2, s * 9.6, west - 8, s * 9.6);
    box(1.6, 12, 1.6, ORANGE, F.gate, s * 11.5);
    colliders.push({ x: F.gate, z: s * 11.5, r: 1.5 });
  }
  box(2, 3, 26, TEAL, F.gate, 0, 13);
  put(label('Florida 500', '#ff7a1f', '#fff', 20), F.gate, 17.5, 0);

  // ---------- The track ----------
  const lay = (shape, color, y) => {
    const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), mat(color, { roughness: 1 }));
    m.rotation.x = -Math.PI / 2;
    return put(m, F.x, y, F.z);
  };
  const band = (r0, r1) => { const s = stadium(F.L, r1); s.holes.push(stadium(F.L, r0)); return s; };
  lay(band(F.inner, F.outer), 0x2b2c33, 0.08);
  lay(band(F.inner, F.inner + 0.7), 0xffd21f, 0.1); // yellow line round the inside
  lay(band(F.outer - 0.7, F.outer), WHITE, 0.1); // white line round the outside
  lay(stadium(F.L, F.inner), 0x58b84c, 0.06); // infield grass

  // Start / finish line + arch
  const checker = canvasTex(64, 256, (c) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#111' : '#fff'; c.fillRect(x * 16, y * 16, 16, 16); }
  });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(5, F.outer - F.inner), new THREE.MeshBasicMaterial({ map: checker }));
  line.rotation.x = -Math.PI / 2;
  put(line, F.x, 0.15, midZ);
  for (const z of [F.inner - 1.5, F.outer + 1.5]) {
    box(1.2, 14, 1.2, ORANGE, F.x, F.z + z);
    colliders.push({ x: F.x, z: F.z + z, r: 1.2 });
  }
  box(1.6, 3, F.outer - F.inner + 4, TEAL, F.x, midZ, 14.5);
  put(label('FLORIDA 500', '#0e6f8a', '#ffd21f', 26), F.x, 19.5, midZ);

  // Teal and white kerbs round the inside of both turns
  const kerbs = [[], []];
  for (const [cx, a0] of [[F.x + F.L, -Math.PI / 2], [F.x - F.L, Math.PI / 2]]) {
    for (let i = 0; i < 48; i++) {
      const a = a0 + ((i + 0.5) / 48) * Math.PI;
      kerbs[i % 2].push([cx + Math.cos(a) * (F.inner - 1), F.z + Math.sin(a) * (F.inner - 1), -a]);
    }
  }
  kerbs.forEach((list, k) => {
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 0.1, 2.8), mat(k ? WHITE : TEAL), list.length);
    list.forEach(([x, z, ry], i) => { m4.makeRotationY(ry).setPosition(x, 0.11, z); mesh.setMatrixAt(i, m4); });
    mesh.userData.noShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
  });

  // Guard rail all the way round, with a gap on the west side for the road
  const R = F.outer + 1.8;
  rail(F.x - F.L, F.z - R, F.x + F.L, F.z - R);
  rail(F.x - F.L, F.z + R, F.x + F.L, F.z + R);
  railArc(F.x + F.L, F.z, R, -Math.PI / 2, Math.PI / 2);
  railArc(F.x - F.L, F.z, R, Math.PI / 2, Math.PI - 0.21);
  railArc(F.x - F.L, F.z, R, Math.PI + 0.21, Math.PI * 1.5);

  // ---------- Grandstands, full of fans, under orange roofs ----------
  const seats = [];
  const stand = (side, rows, len) => {
    const z0 = F.z + side * (F.outer + 12);
    for (let i = 0; i < rows; i++) {
      box(len, 2 + i * 1.8, 3.4, i % 2 ? 0xd9e2ea : 0xb9c6d2, F.x, z0 + side * i * 3.4);
      for (let k = 0; k < len / 3; k++) seats.push([F.x - len / 2 + 1.5 + rand() * (len - 3), 2.6 + i * 1.8, z0 + side * i * 3.4]);
    }
    const top = 2 + rows * 1.8 + 5;
    box(len + 4, 0.8, rows * 3.4 + 2, ORANGE, F.x, z0 + side * (rows - 1) * 1.7, top);
    for (let x = -len / 2; x <= len / 2; x += len / 4) box(0.8, top, 0.8, WHITE, F.x + x, z0 + side * (rows * 3.4 - 1.2));
    const r = rows * 1.7 + 1;
    for (let x = -len / 2 + r * 0.7; x < len / 2; x += r * 1.4) colliders.push({ x: F.x + x, z: z0 + side * (rows * 1.7 - 1.7), r });
  };
  stand(-1, 8, 200);
  stand(1, 5, 200);
  const crowd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.7, 6, 5), new THREE.MeshStandardMaterial({ roughness: 1 }), seats.length);
  const col = new THREE.Color();
  seats.forEach(([x, y, z], i) => {
    m4.makeTranslation(x, y, z);
    crowd.setMatrixAt(i, m4);
    crowd.setColorAt(i, col.setHSL(rand(), 0.8, 0.55));
  });
  scene.add(crowd);

  // ---------- Infield ----------
  const logo = canvasTex(1024, 256, (c, w, h) => { // the name of the race, painted on the grass
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.font = 'italic 900 150px Arial Black, Arial, sans-serif';
    c.lineWidth = 26; c.strokeStyle = '#ff7a1f'; c.strokeText('FLORIDA 500', w / 2, h / 2 + 8, w - 70);
    c.fillStyle = '#fff'; c.fillText('FLORIDA 500', w / 2, h / 2 + 8, w - 70);
  });
  const paint = new THREE.Mesh(new THREE.PlaneGeometry(80, 20), new THREE.MeshStandardMaterial({ map: logo, transparent: true, roughness: 1 }));
  paint.rotation.x = -Math.PI / 2;
  put(paint, F.x - 22, 0.09, F.z - 14);
  kit.add('tentLong', [{ x: F.x - 39, z: F.pit.z - 12.5, s: 7 }, { x: F.x - 12, z: F.pit.z - 12.5, s: 7 }]);
  for (const x of [-42.5, -35.5, -15.5, -8.5]) colliders.push({ x: F.x + x, z: F.pit.z - 12.5, r: 4 });
  kit.add('flagCheckers', solid([{ x: F.x - 8, z: F.outer + 6, s: 8 }, { x: F.x + 8, z: F.outer + 6, s: 8 }, { x: F.x - 8, z: F.inner - 4.5, s: 6 }, { x: F.x + 8, z: F.inner - 4.5, s: 6 }], 0.7));
  kit.add('bannerTowerRed', solid([{ x: F.x + 100, z: -20, s: 10 }], 1.8));
  kit.add('bannerTowerGreen', solid([{ x: F.x - 100, z: 20, s: 10, ry: Math.PI }], 1.8));
  kit.add('lightPostLarge', solid([[-132, -64], [132, -64], [-132, 64], [132, 64], [-108, -84], [108, -84], [-108, 84], [108, 84]].map(([dx, dz]) => ({ x: F.x + dx, z: F.z + dz, s: 22, ry: toward(F.x + dx, F.z + dz) })), 1.2));
  kit.add('billboard', solid([{ x: F.x - 128, z: 98, s: 13, ry: toward(F.x - 128, 98) }, { x: F.x + 128, z: -98, s: 13, ry: toward(F.x + 128, -98) }], 3));

  // ---------- Palm trees: in the infield, round the outside, along the road and dotted about ----------
  const palms = [[], []];
  const palm = (x, z) => {
    if (colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 5)) return;
    palms[palms[0].length > palms[1].length ? 1 : 0].push({ x, z, ry: rand() * 6.3, s: 8 + rand() * 3 });
    colliders.push({ x, z, r: 0.9 });
  };
  for (const dx of [-70, -42, -14, 14, 42, 70]) palm(F.x + dx, F.z - 33);
  for (const [dx, dz] of [[-104, -18], [-90, 28], [104, 18], [92, -30]]) palm(F.x + dx, F.z + dz);
  for (const a of [-1.2, -0.7, -0.25, 0.25, 0.7, 1.2]) {
    palm(F.x + F.L + Math.cos(a) * (R + 9), F.z + Math.sin(a) * (R + 9));
    if (Math.abs(a) > 0.3) palm(F.x - F.L - Math.cos(a) * (R + 9), F.z + Math.sin(a) * (R + 9));
  }
  for (const x of [F.gate + 4, F.gate + 16, F.gate + 28]) { palm(x, -15); palm(x, 15); }
  for (let i = 0; i < 22; i++) palm(480 + rand() * 300, (rand() < 0.5 ? -1 : 1) * (116 + rand() * 76));
  kit.add('tree_palmDetailedTall', palms[0], { tint: GREEN.tint });
  kit.add('tree_palmBend', palms[1], { tint: GREEN.tint });

  // Red rocks on the horizon behind it all (out of reach, so nothing to bump into)
  for (const [x, z, r, h] of [[470, -335, 44, 70], [600, -350, 52, 95], [735, -330, 46, 80], [880, -200, 50, 90], [900, -40, 44, 70], [905, 120, 54, 100], [865, 268, 40, 60]]) {
    put(makeButte(r, r * 0.9, h, { sides: 8, turn: x }), x, 0, z);
  }

  // ---------- The blimp ----------
  // It floats slowly round and round above the speedway with the name of the race on its side.
  const skin = canvasTex(2048, 512, (c, w, h) => {
    c.fillStyle = '#fbf7ee'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ff7a1f'; c.fillRect(0, h * 0.66, w, h * 0.08);
    c.fillStyle = '#19b5c8'; c.fillRect(0, h * 0.74, w, h * 0.26);
    c.fillStyle = '#0e6f8a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'italic 900 100px Arial Black, Arial, sans-serif';
    for (const u of [0.25, 0.75]) c.fillText('FLORIDA 500', w * u, h * 0.5, 380); // once on each side
  });
  const blimp = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 16), new THREE.MeshStandardMaterial({ map: skin, roughness: 0.6 }));
  hull.scale.set(17, 5.5, 5.5);
  blimp.add(hull);
  const fin = mat(ORANGE);
  for (const [w, h, d, y] of [[5, 5, 0.4, 3.6], [5, 5, 0.4, -3.6], [5, 0.4, 10.5, 0]]) {
    const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), fin);
    f.position.set(-14.2, y, 0);
    blimp.add(f);
  }
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(5, 1.7, 2.2), mat(0x0e6f8a));
  cabin.position.y = -5.9;
  blimp.add(cabin);
  blimp.userData.noShadow = true;
  scene.add(blimp);
  animated.push((t) => {
    const a = t * 0.05;
    blimp.position.set(F.x + Math.sin(a) * 120, 80 + Math.sin(t * 0.4) * 2, F.z + Math.cos(a) * 95);
    blimp.rotation.y = a;
  });
}
