import * as THREE from 'three';
import { canvasTex, eyesTex } from './cars.js';

// World layout (x = east, z = south). Town in the middle, track east, farm west, beach south.
export const BOUNDS = { minX: -400, maxX: 400, minZ: -250, maxZ: 346 };
export const TRACK = { x: 270, z: 0, L: 60, inner: 38, outer: 62 };
export const SAND_Z = 230;

export const PLACES = [
  { id: 'town', name: 'Radiator Springs', emoji: '🏜️', x: 0, z: 0, r: 110, spawn: { x: -12, z: 0, h: Math.PI / 2 }, say: 'Welcome to Radiator Springs!' },
  { id: 'track', name: 'Piston Cup Speedway', emoji: '🏁', x: 270, z: 0, r: 135, spawn: { x: 245, z: 50, h: Math.PI / 2 }, say: 'Welcome to the Piston Cup Speedway! Drive around the track and count your laps.' },
  { id: 'beach', name: 'Fireball Beach', emoji: '🏖️', x: 0, z: 300, r: 100, spawn: { x: 0, z: 240, h: 0 }, say: 'Welcome to Fireball Beach! Sand is soft, so cars go slower here.' },
  { id: 'derby', name: 'Thunder Hollow', emoji: '🚌', x: 270, z: 200, r: 62, spawn: { x: 270, z: 136, h: 0 }, say: 'This is Thunder Hollow! Miss Fritter loves to play tag.' },
  { id: 'farm', name: 'Tractor Farm', emoji: '🚜', x: -290, z: 0, r: 115, spawn: { x: -200, z: 0, h: -Math.PI / 2 }, say: 'Welcome to the tractor farm! Sneak up and honk to tip the tractors.' },
];

// Jump ramps. Add more here: x, z = middle of the low edge; h = the way the ramp points (0 = south, PI/2 = east).
export const RAMP = { w: 8, len: 10, top: 2.8 };
export const RAMPS = [
  { x: 5, z: 120, h: 0 }, // on the road down to the beach
  { x: -150, z: -45, h: Math.PI / 2 }, // desert, west of town
  { x: 240, z: -18, h: -Math.PI / 2 }, // speedway infield
  { x: 262, z: 212, h: Math.PI / 2 }, // Thunder Hollow
  { x: -20, z: 250, h: Math.PI / 2 }, // Fireball Beach
  { x: -262, z: 0, h: -Math.PI / 2 }, // tractor farm
];
// How high the ground is at a spot (0 everywhere except on a ramp).
export function rampHeight(x, z) {
  for (const r of RAMPS) {
    const dx = x - r.x;
    const dz = z - r.z;
    const along = dx * Math.sin(r.h) + dz * Math.cos(r.h);
    const side = dx * Math.cos(r.h) - dz * Math.sin(r.h);
    if (along >= 0 && along <= RAMP.len && Math.abs(side) <= RAMP.w / 2) return (RAMP.top * along) / RAMP.len;
  }
  return 0;
}

// Learning stars. Add more here: { x, z, emoji, text }.
const FACTS = [
  { x: -45, z: 0, emoji: '🚦', text: 'Red means stop. Yellow means slow down. Green means go!' },
  { x: 25, z: 0, emoji: '🛞', text: 'Tires are made of rubber and filled with air.' },
  { x: 0, z: 45, emoji: '⛽', text: 'Cars need gas or electricity to go, just like you need food!' },
  { x: 72, z: 0, emoji: '🛣️', text: 'Route 66 is a real road in America. It is more than two thousand miles long!' },
  { x: 270, z: 50, emoji: '🏁', text: 'The checkered flag means the race is finished!' },
  { x: 270, z: -50, emoji: '🏎️', text: 'Race cars can go faster than two hundred miles per hour!' },
  { x: 380, z: 0, emoji: '🔧', text: 'At a pit stop, the crew changes all four tires super fast.' },
  { x: 160, z: 0, emoji: '🏆', text: 'Lightning McQueen is number 95. Cruz Ramirez is number 51. Jackson Storm is number 20.' },
  { x: 0, z: 262, emoji: '🏖️', text: 'Sand is made of tiny, tiny pieces of rock and shells.' },
  { x: -85, z: 312, emoji: '🌊', text: 'Ocean water is salty. Fish and whales live in the ocean.' },
  { x: 95, z: 300, emoji: '🌴', text: 'Racing on sand is hard because tires sink into the soft sand.' },
  { x: -232, z: 0, emoji: '🚜', text: 'Tractors help farmers plant seeds and pick food.' },
  { x: -305, z: 55, emoji: '🌽', text: 'Corn, carrots and potatoes all grow on farms.' },
  { x: -335, z: -15, emoji: '🐄', text: 'Cows say moo. In Radiator Springs, tractors say moo too!' },
];

function mulberry(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts });

export function label(text, bg = '#c0271d', fg = '#fff', width = 14) {
  const tex = canvasTex(512, 128, (c, w, h) => {
    c.fillStyle = bg;
    c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 28); c.fill();
    c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke();
    c.fillStyle = fg;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    let size = 70;
    do { c.font = `900 ${size}px Arial Black, Arial, sans-serif`; size -= 4; } while (c.measureText(text).width > w - 50);
    c.fillText(text, w / 2, h / 2 + 4);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
  s.scale.set(width, width / 4, 1);
  return s;
}

function stadium(L, R) {
  const s = new THREE.Shape();
  s.moveTo(-L, -R);
  s.lineTo(L, -R);
  s.absarc(L, 0, R, -Math.PI / 2, Math.PI / 2, false);
  s.lineTo(-L, R);
  s.absarc(-L, 0, R, Math.PI / 2, Math.PI * 1.5, false);
  return s;
}

function makeTractor() {
  const g = new THREE.Group();
  const body = mat(0x6fa8b5);
  const dark = mat(0x1c1c20);
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 2.6), body);
  b.position.y = 1.45;
  g.add(b);
  const eyes = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), new THREE.MeshBasicMaterial({ map: eyesTex('#7a5a2a', '#6fa8b5') }));
  eyes.position.set(0, 1.7, 1.31);
  g.add(eyes);
  const big = new THREE.CylinderGeometry(1.05, 1.05, 0.5, 14); big.rotateZ(Math.PI / 2);
  const small = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12); small.rotateZ(Math.PI / 2);
  for (const s of [-1, 1]) {
    const r = new THREE.Mesh(big, dark); r.position.set(s * 1.15, 1.05, -0.6); g.add(r);
    const f = new THREE.Mesh(small, dark); f.position.set(s * 0.95, 0.55, 1.0); g.add(f);
  }
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 8), dark);
  stack.position.set(0.5, 2.6, 0.7);
  g.add(stack);
  return g;
}

export function buildWorld(scene) {
  const rand = mulberry(95);
  const colliders = [];
  const animated = [];
  const put = (mesh, x, y, z) => { mesh.position.set(x, y, z); scene.add(mesh); return mesh; };
  const flat = (w, d, color, x, z, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color, { roughness: 1 }));
    m.rotation.x = -Math.PI / 2;
    return put(m, x, y, z);
  };
  const box = (w, h, d, color, x, z, y = h / 2) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color)), x, y, z);
  const building = (w, h, d, color, x, z) => {
    colliders.push({ x, z, r: Math.max(w, d) * 0.52 });
    return box(w, h, d, color, x, z);
  };

  // ---------- Sky, light, ground ----------
  scene.background = new THREE.Color(0x8fd3ff);
  scene.fog = new THREE.Fog(0xcfe6f5, 250, 900);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9a066, 1.5);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
  sun.position.set(120, 200, 80);
  scene.add(sun);

  // Night sky: stars + moon (hidden during the day)
  const starPos = [];
  for (let i = 0; i < 700; i++) {
    const a = rand() * Math.PI * 2;
    const e = 0.06 + rand() * 1.45;
    starPos.push(Math.cos(a) * Math.cos(e) * 1300, Math.sin(e) * 1300, Math.sin(a) * Math.cos(e) * 1300);
  }
  const starGeoSky = new THREE.BufferGeometry();
  starGeoSky.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const skyStars = new THREE.Points(starGeoSky, new THREE.PointsMaterial({ color: 0xffffff, size: 3, sizeAttenuation: false, fog: false }));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff6cf, fog: false }));
  moon.position.set(-420, 520, -1000);
  const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(55, 24, 16), new THREE.MeshBasicMaterial({ color: 0xfff2a8, fog: false }));
  sunDisc.position.set(520, 620, -900);
  scene.add(skyStars, moon, sunDisc);
  const lamps = [];

  flat(2400, 2400, 0xdba56a, 0, 0, 0);

  // ---------- Roads ----------
  flat(375, 14, 0x3b3b40, -37.5, 0, 0.08); // main street: farm <-> town <-> track
  flat(14, 225, 0x3b3b40, 0, 119.5, 0.08); // road to the beach
  const dashes = [];
  for (let x = -220; x <= 145; x += 10) dashes.push([x, 0, 0]);
  for (let z = 15; z <= 225; z += 10) dashes.push([0, z, 1]);
  const dashMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(4, 0.02, 0.45), new THREE.MeshBasicMaterial({ color: 0xffd21f }), dashes.length);
  const m4 = new THREE.Matrix4();
  dashes.forEach(([x, z, turn], i) => {
    m4.makeRotationY(turn ? Math.PI / 2 : 0).setPosition(x, 0.14, z);
    dashMesh.setMatrixAt(i, m4);
  });
  scene.add(dashMesh);

  // ---------- Radiator Springs ----------
  // Flo's V8 Cafe
  put(new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 5, 20), mat(0x3fb8b0)), -32, 2.5, -26);
  put(new THREE.Mesh(new THREE.CylinderGeometry(11.5, 11.5, 0.7, 20), mat(0xf25c8a)), -32, 5.3, -26);
  colliders.push({ x: -32, z: -26, r: 9.5 });
  put(label("Flo's V8 Café", '#f25c8a'), -32, 9, -26);

  // Luigi's tires + leaning tower of tires
  building(14, 6, 10, 0xf2e6c4, 8, -26);
  put(label('Guido and Luigi', '#2e8b3d'), 8, 9, -26);
  const tireGeo = new THREE.TorusGeometry(1.5, 0.65, 8, 16);
  tireGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 9; i++) put(new THREE.Mesh(tireGeo, mat(0x1c1c20)), 20 + i * 0.22, 0.7 + i * 1.25, -22);
  colliders.push({ x: 20.5, z: -22, r: 2.6 });

  // Doc Hudson's home (Doc waits out front, ready to race)
  building(16, 6.5, 11, 0xeef2f7, -112, 34);
  const docRoof = put(new THREE.Mesh(new THREE.ConeGeometry(12.5, 4, 4), mat(0x1f3a7a)), -112, 8.5, 34);
  docRoof.rotation.y = Math.PI / 4;
  docRoof.scale.z = 0.75;
  box(7, 4.6, 0.3, 0x8a8296, -112, 28.4, 2.3); // garage door
  put(label("Doc Hudson's Home", '#1f3a7a', '#ffd21f', 18), -112, 12.5, 34);

  // Ramone's
  building(14, 6, 10, 0x8a4fd1, 46, -26);
  box(14.2, 1, 10.2, 0xffd21f, 46, -26, 4.2);
  put(label("Ramone's Paint", '#8a4fd1'), 46, 9, -26);

  // Fire station
  building(12, 8, 10, 0xb5402f, -66, -26);
  box(5, 5, 0.3, 0xf2e6c4, -66, -20.9, 2.5);
  put(label('Fire Station', '#b5402f'), -66, 11, -26);

  // Cozy Cone Motel
  for (const x of [-48, -36, -24]) {
    put(new THREE.Mesh(new THREE.ConeGeometry(4.2, 9.5, 18), mat(0xff7a1a)), x, 4.75, 30);
    put(new THREE.Mesh(new THREE.CylinderGeometry(2.55, 3.05, 1.1, 18), mat(0xffffff)), x, 3.6, 30);
    box(2, 2.6, 0.3, 0x5a3a22, x, 25.9, 1.3);
    colliders.push({ x, z: 30, r: 4.4 });
  }
  put(label('Cozy Cone Motel', '#ff7a1a'), -36, 12, 30);

  // Mater's towing yard
  building(10, 4.5, 8, 0x8a6a48, 42, 30);
  box(11, 0.5, 9, 0x6b4a2e, 42, 30, 4.7);
  put(label("Mater's Towing", '#6b4a2e'), 42, 7.5, 30);

  // Blinking traffic light
  box(0.5, 9, 0.5, 0x555a60, 9, -9);
  box(9, 0.4, 0.4, 0x555a60, 4.7, -9, 8.8);
  box(1.2, 2.2, 1.2, 0x222428, 0.5, -9, 7.6);
  const blink = put(new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffd21f })), 0.5, 7.6, -8.3);
  animated.push((t) => { blink.visible = Math.sin(t * 4) > 0; });
  colliders.push({ x: 9, z: -9, r: 0.8 });

  // Street lamps (they switch on at night)
  for (const [x, z] of [[-58, -10], [-18, 10], [28, -10], [66, 10], [10, 70]]) {
    box(0.4, 8, 0.4, 0x3a3f48, x, z);
    const bulb = put(new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdddddd })), x, 8.4, z);
    const light = new THREE.PointLight(0xffd98a, 0, 90, 1.6);
    put(light, x, 8, z);
    lamps.push({ bulb, light });
    colliders.push({ x, z, r: 0.7 });
  }

  // Welcome billboard
  box(0.6, 7, 0.6, 0x6b4a2e, 84, -14);
  box(0.6, 7, 0.6, 0x6b4a2e, 100, -14);
  put(label('Radiator Springs', '#c0271d', '#ffd21f', 22), 92, 8.5, -14);

  // ---------- Piston Cup Speedway ----------
  const T = TRACK;
  const ring = stadium(T.L, T.outer);
  ring.holes.push(stadium(T.L, T.inner));
  const trackMesh = new THREE.Mesh(new THREE.ShapeGeometry(ring, 24), mat(0x2f3035, { roughness: 1 }));
  trackMesh.rotation.x = -Math.PI / 2;
  put(trackMesh, T.x, 0.08, T.z);
  const infield = new THREE.Mesh(new THREE.ShapeGeometry(stadium(T.L, T.inner), 24), mat(0x5fb04a, { roughness: 1 }));
  infield.rotation.x = -Math.PI / 2;
  put(infield, T.x, 0.06, T.z);

  // Start / finish line + arch
  const checker = canvasTex(64, 256, (c, w, h) => {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) {
      c.fillStyle = (x + y) % 2 ? '#111' : '#fff';
      c.fillRect(x * 16, y * 16, 16, 16);
    }
  });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(5, T.outer - T.inner), new THREE.MeshBasicMaterial({ map: checker }));
  line.rotation.x = -Math.PI / 2;
  put(line, T.x, 0.15, (T.inner + T.outer) / 2);
  for (const z of [T.inner - 1.5, T.outer + 1.5]) {
    box(1, 11, 1, 0xc0271d, T.x, z);
    colliders.push({ x: T.x, z, r: 1.1 });
  }
  box(1.2, 2.5, T.outer - T.inner + 4, 0xc0271d, T.x, (T.inner + T.outer) / 2, 11.5);
  put(label('PISTON CUP', '#111', '#ffd21f', 20), T.x, 15.5, (T.inner + T.outer) / 2);

  // Trophy in the middle
  const gold = mat(0xffc81f, { metalness: 0.8, roughness: 0.25 });
  box(5, 1.5, 5, 0x444a55, T.x, T.z);
  put(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.4, 2.5, 12), gold), T.x, 2.75, T.z);
  put(new THREE.Mesh(new THREE.CylinderGeometry(2.4, 0.6, 3.2, 16), gold), T.x, 5.6, T.z);
  colliders.push({ x: T.x, z: T.z, r: 3.8 });

  // Grandstand with a crowd
  for (let i = 0; i < 5; i++) box(110, 2 + i * 1.6, 3.2, 0x9aa3ad, T.x, -T.outer - 12 - i * 3.2);
  for (const x of [-45, -22, 0, 22, 45]) colliders.push({ x: T.x + x, z: -T.outer - 18, r: 13 });
  const crowd = new THREE.InstancedMesh(new THREE.SphereGeometry(0.7, 6, 5), new THREE.MeshStandardMaterial({ roughness: 1 }), 200);
  const col = new THREE.Color();
  for (let i = 0; i < 200; i++) {
    const row = Math.floor(rand() * 5);
    m4.makeTranslation(T.x - 53 + rand() * 106, 2.6 + row * 1.6, -T.outer - 12 - row * 3.2);
    crowd.setMatrixAt(i, m4);
    crowd.setColorAt(i, col.setHSL(rand(), 0.8, 0.55));
  }
  scene.add(crowd);

  // ---------- Fireball Beach ----------
  flat(320, 150, 0xf3dfa6, 0, SAND_Z + 75, 0.04);
  const water = flat(1600, 500, 0x2aa3d9, 0, 590, 0.3);
  water.material = new THREE.MeshStandardMaterial({ color: 0x2aa3d9, transparent: true, opacity: 0.82, roughness: 0.2 });
  const foam = flat(1600, 3, 0xffffff, 0, 341, 0.32);
  animated.push((t) => {
    const s = Math.sin(t * 0.9) * 3;
    water.position.z = 590 + s;
    foam.position.z = 340.5 + s;
  });
  const palm = (x, z) => {
    const trunk = put(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 9, 7), mat(0x8a6a48)), x, 4.5, z);
    trunk.rotation.z = (rand() - 0.5) * 0.3;
    const top = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const pivot = new THREE.Group();
      pivot.rotation.y = (i / 7) * Math.PI * 2;
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 5), mat(0x2e9b4a));
      leaf.position.set(0, -0.6, 2.4);
      leaf.rotation.x = 0.35;
      pivot.add(leaf);
      top.add(pivot);
    }
    put(top, x, 9.2, z);
    colliders.push({ x, z, r: 0.9 });
  };
  [[-110, 250], [-60, 275], [-130, 320], [60, 255], [120, 285], [140, 325], [30, 325], [-30, 318]].forEach(([x, z]) => palm(x, z));
  const umbrella = (x, z, color) => {
    box(0.2, 4, 0.2, 0xffffff, x, z);
    put(new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 10), mat(color)), x, 4.4, z);
    colliders.push({ x, z, r: 0.6 });
  };
  umbrella(-45, 300, 0xf25c8a); umbrella(55, 310, 0x2b6cff); umbrella(-95, 290, 0xffd21f);
  put(new THREE.Mesh(new THREE.SphereGeometry(1.4, 14, 10), mat(0xff5a3c)), 22, 1.4, 296);
  put(label('Fireball Beach', '#1e88c8', '#fff', 22), 0, 9, SAND_Z + 2).position.x = 22;

  // ---------- Tractor farm ----------
  flat(200, 200, 0x6cbf52, -290, 0, 0.04);
  flat(60, 70, 0x8a5a36, -345, 55, 0.06); // ploughed field
  const posts = [];
  for (let x = -390; x <= -190; x += 10) posts.push([x, -100], [x, 100]);
  for (let z = -90; z <= 90; z += 10) { posts.push([-390, z]); if (Math.abs(z) > 12) posts.push([-190, z]); }
  const postMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 2, 0.5), mat(0xf5f0e6), posts.length);
  posts.forEach(([x, z], i) => { m4.makeTranslation(x, 1, z); postMesh.setMatrixAt(i, m4); });
  scene.add(postMesh);
  for (const y of [0.9, 1.6]) {
    box(200, 0.2, 0.2, 0xf5f0e6, -290, -100, y);
    box(200, 0.2, 0.2, 0xf5f0e6, -290, 100, y);
    box(0.2, 0.2, 200, 0xf5f0e6, -390, 0, y);
    box(0.2, 0.2, 80, 0xf5f0e6, -190, -60, y);
    box(0.2, 0.2, 80, 0xf5f0e6, -190, 60, y);
  }
  // Barn
  building(18, 9, 14, 0xb8322a, -345, -60);
  const roof = put(new THREE.Mesh(new THREE.ConeGeometry(13.5, 6, 4), mat(0x5a3a2a)), -345, 12, -60);
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 0.85;
  box(6, 6, 0.3, 0xf5f0e6, -345, -52.9, 3);
  put(label('Tractor Farm', '#2e8b3d', '#fff', 18), -200, 7, -22);
  // Hay bales
  const hay = new THREE.CylinderGeometry(1.6, 1.6, 2.4, 12);
  hay.rotateZ(Math.PI / 2);
  [[-250, -70], [-256, -70], [-310, 20], [-225, 60], [-370, 10]].forEach(([x, z]) => {
    put(new THREE.Mesh(hay, mat(0xe3c35a)), x, 1.6, z);
    colliders.push({ x, z, r: 1.9 });
  });

  const tractors = [[-240, -40], [-270, 30], [-300, -30], [-325, 15], [-255, 75], [-290, -75], [-360, -15], [-230, 30]].map(([x, z]) => {
    const g = makeTractor();
    g.position.set(x, 0, z);
    g.rotation.y = rand() * Math.PI * 2;
    scene.add(g);
    colliders.push({ x, z, r: 2 });
    return { g, x, z, tip: 0, until: 0 };
  });

  // ---------- Desert scenery ----------
  const mesa = (x, z, r, h) => {
    const hue = 0xb5532a;
    put(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r, h, 7), mat(hue, { flatShading: true })), x, h / 2, z).rotation.y = rand() * 3;
    put(new THREE.Mesh(new THREE.CylinderGeometry(r * 0.5, r * 0.62, h * 0.35, 7), mat(0xc96a3a, { flatShading: true })), x, h * 1.17, z);
  };
  for (let i = 0; i < 9; i++) { // drivable-area mesas to the north
    const x = -360 + i * 90 + (rand() - 0.5) * 40;
    const z = -150 - rand() * 80;
    const r = 18 + rand() * 16;
    if (Math.abs(x - T.x) < 110 && z > -140) continue;
    mesa(x, z, r, 22 + rand() * 26);
    colliders.push({ x, z, r: r * 0.95 });
  }
  for (let i = 0; i < 26; i++) { // far backdrop ring (not over the ocean)
    const a = Math.PI + (i / 25) * Math.PI * 1.25 - Math.PI * 0.125;
    const d = 520 + rand() * 160;
    mesa(Math.cos(a) * d, Math.sin(a) * d, 40 + rand() * 40, 50 + rand() * 70);
  }
  // ---------- Jump ramps ----------
  const wedge = new THREE.Shape();
  wedge.moveTo(0, 0); wedge.lineTo(RAMP.len, 0); wedge.lineTo(RAMP.len, RAMP.top); wedge.closePath();
  const rampGeo = new THREE.ExtrudeGeometry(wedge, { depth: RAMP.w, bevelEnabled: false });
  rampGeo.translate(0, 0, -RAMP.w / 2);
  const arrows = canvasTex(128, 256, (c, w, h) => { // yellow deck with arrows pointing up the ramp
    c.fillStyle = '#ffd21f';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = '#23252f';
    c.lineWidth = 16;
    c.lineJoin = 'miter';
    for (let y = 70; y < h + 40; y += 64) { c.beginPath(); c.moveTo(22, y); c.lineTo(w / 2, y - 44); c.lineTo(w - 22, y); c.stroke(); }
  });
  const slope = Math.atan2(RAMP.top, RAMP.len);
  const deckGeo = new THREE.PlaneGeometry(RAMP.w - 0.6, Math.hypot(RAMP.len, RAMP.top) - 0.4);
  const deckTurn = new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.cos(slope), Math.sin(slope), 0), new THREE.Vector3(-Math.sin(slope), Math.cos(slope), 0));
  for (const r of RAMPS) {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(rampGeo, [mat(0xe0342b), mat(0xf5f0e6)]));
    const deck = new THREE.Mesh(deckGeo, new THREE.MeshStandardMaterial({ map: arrows, roughness: 0.8 }));
    deck.quaternion.setFromRotationMatrix(deckTurn);
    deck.position.set(RAMP.len / 2 - Math.sin(slope) * 0.04, RAMP.top / 2 + Math.cos(slope) * 0.04, 0);
    g.add(deck);
    g.rotation.y = r.h - Math.PI / 2;
    put(g, r.x, 0, r.z);
  }
  const nearRamp = (x, z) => RAMPS.some((r) => Math.hypot(x - r.x - Math.sin(r.h) * 25, z - r.z - Math.cos(r.h) * 25) < 34); // keep the runway and landing clear

  const cactusMat = mat(0x3f8f4a);
  for (let i = 0; i < 70; i++) {
    const x = BOUNDS.minX + rand() * 800;
    const z = BOUNDS.minZ + rand() * 470;
    const onRoad = Math.abs(z) < 14 || (Math.abs(x) < 14 && z > 0);
    const inTown = Math.abs(x) < 85 && Math.abs(z) < 45;
    const inTrack = Math.abs(x - T.x) < T.L + T.outer + 6 && Math.abs(z) < T.outer + 32;
    const inFarm = x < -185 && Math.abs(z) < 105;
    if (nearRamp(x, z) || onRoad || inTown || inTrack || inFarm || Math.hypot(x - 270, z - 200) < 58 || colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + 3)) continue;
    const h = 3 + rand() * 3;
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, h, 8), cactusMat), x, h / 2, z);
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, h * 0.45, 6), cactusMat), x + 0.9, h * 0.6, z);
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, h * 0.35, 6), cactusMat), x - 0.9, h * 0.45, z);
    colliders.push({ x, z, r: 1 });
  }

  // ---------- Learning stars ----------
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 0.65 : 1.5;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    if (i) starShape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else starShape.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  starShape.closePath();
  const starGeo = new THREE.ExtrudeGeometry(starShape, { depth: 0.5, bevelEnabled: false });
  starGeo.translate(0, 0, -0.25);
  const starMat = new THREE.MeshStandardMaterial({ color: 0xffd21f, emissive: 0xffa800, emissiveIntensity: 0.6, roughness: 0.3 });
  const stars = FACTS.map((fact) => ({ fact, x: fact.x, z: fact.z, taken: false, mesh: put(new THREE.Mesh(starGeo, starMat), fact.x, 2.6, fact.z) }));

  return {
    colliders,
    stars,
    tractors,
    setNight(night) {
      scene.background.set(night ? 0x0f1b3d : 0x8fd3ff);
      scene.fog.color.set(night ? 0x16224a : 0xcfe6f5);
      hemi.color.set(night ? 0x7f95e6 : 0xffffff);
      hemi.groundColor.set(night ? 0x2a2f55 : 0xd9a066);
      hemi.intensity = night ? 0.75 : 1.5;
      sun.color.set(night ? 0x9fb4ff : 0xfff1d6);
      sun.intensity = night ? 0.5 : 2.0;
      skyStars.visible = moon.visible = night;
      sunDisc.visible = !night;
      for (const l of lamps) {
        l.bulb.material.color.set(night ? 0xffe9a0 : 0xdddddd);
        l.light.intensity = night ? 110 : 0;
      }
    },
    update(t, dt) {
      for (const fn of animated) fn(t);
      for (const s of stars) {
        if (s.taken) continue;
        s.mesh.rotation.y = t * 2;
        s.mesh.position.y = 2.6 + Math.sin(t * 3 + s.x) * 0.4;
      }
      for (const tr of tractors) {
        const target = t < tr.until ? 1 : 0;
        tr.tip += (target - tr.tip) * Math.min(1, dt * 6);
        tr.g.rotation.z = tr.tip * Math.PI * 0.5;
        tr.g.position.y = tr.tip * 0.9;
      }
    },
  };
}
