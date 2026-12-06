import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { canvasTex, eyesTex, makeCar, FOLK, MORE } from './cars.js';
import { createKit } from './kit.js';
import { FALLS, BRIDGE, wet, bridgeHeight, makeButte, buildFalls } from './falls.js';
import { FLORIDA, buildFlorida } from './florida.js';
import { nearTour } from './tour.js';
import { CAP, buildTown } from './town.js';
import { buildTrailers } from './trailers.js';
import { TOKYO, TOKYO_GP, HOLES, inCity, tokyoHeight, buildTokyo } from './tokyo.js';

// World layout (x = east, z = south). Town in the middle, track east, the Florida 500 further east, farm west, beach south.
export const BOUNDS = { minX: -400, maxX: 790, minZ: -250, maxZ: 346 };
export const SAND_Z = 230;
// Winners' podium in the speedway infield: [x offset, height] for 1st, 2nd and 3rd place.
export const PODIUM = { x: 305, z: 20, steps: [[0, 2.4], [-8, 1.6], [8, 1.0]] };
export const BUTTE = { x: 0, z: -88, in: 21, out: 35 }; // Willy's Butte: a dirt track around a big rock, north of town
export const DRIVEIN = { x: -260, z: 190 }; // drive-in movies, south-west
export const LOT = { x: 432, z: -44, w: 34, d: 24, pad: { x: 420, z: -44 } }; // the car park beside the road from the Piston Cup to the Florida 500, where the traffic jam puzzle is (pad: drive here to play)
export { TOKYO, TOKYO_GP }; // a neon city from Cars 2, north-east, with a highway and a tunnel (see tokyo.js)
// Pit lane, on the infield side of the speedway's front straight. One box per team; the last (yellow) one is marked for the player.
export const PIT = { z: 31.5, xs: [222, 240, 258, 282, 300], colors: [0xd81e1e, 0x2b6cff, 0x2aa7e0, 0x3aa845, 0xffd21f] };
export const TRACK = { x: 270, z: 0, L: 60, inner: 38, outer: 62, name: 'Piston Cup', place: 'track', grid: 40, lanes: [44, 47.5, 51, 54.5, 58], tower: { x: 292, z: 0 }, podium: PODIUM, pit: PIT };
// Both speedways. Laps are counted, pit crews work and a scoring tower stands at each of them.
export { FLORIDA };
export const SPEEDWAYS = [TRACK, FLORIDA];
export const PIT_BOXES = SPEEDWAYS.flatMap((S) => S.pit.xs.map((x, i) => ({ x, z: S.pit.z, color: S.pit.colors[i] })));
// Every place with a race of a few laps: both speedways and the streets of Tokyo.
export const RACES = [...SPEEDWAYS, TOKYO_GP];

export const PLACES = [
  { id: 'town', name: 'Radiator Springs', emoji: '🏜️', x: 0, z: 0, r: 110, spawn: { x: -12, z: 0, h: Math.PI / 2 }, say: 'Welcome to Radiator Springs!' },
  { id: 'track', name: 'Piston Cup Speedway', emoji: '🏁', x: 270, z: 0, r: 135, spawn: { x: 245, z: 50, h: Math.PI / 2 }, say: 'Welcome to the Piston Cup Speedway! Drive around the track and count your laps.' },
  { id: 'florida', name: 'Florida 500', emoji: '🌴', x: FLORIDA.x, z: FLORIDA.z, r: 185, spawn: { x: FLORIDA.x - 25, z: 47, h: Math.PI / 2 }, say: 'Welcome to the Florida 500! This is the biggest race track of them all.' },
  { id: 'beach', name: 'Fireball Beach', emoji: '🏖️', x: 0, z: 300, r: 100, spawn: { x: 0, z: 240, h: 0 }, say: 'Welcome to Fireball Beach! Sand is soft, so cars go slower here.' },
  { id: 'derby', name: 'Thunder Hollow', emoji: '🚌', x: 270, z: 200, r: 62, spawn: { x: 270, z: 136, h: 0 }, say: 'This is Thunder Hollow! Miss Fritter loves to play tag.' },
  { id: 'butte', name: "Willy's Butte", emoji: '⛰️', x: BUTTE.x, z: BUTTE.z, r: 44, spawn: { x: 28, z: -88, h: 0 }, say: "This is Willy's Butte! Drive around the dirt track." },
  { id: 'movies', name: 'Drive-In Movies', emoji: '🎬', x: DRIVEIN.x, z: DRIVEIN.z, r: 62, spawn: { x: -260, z: 236, h: Math.PI }, say: 'Welcome to the drive-in! Park your car and watch the movie.' },
  { id: 'tokyo', name: 'Tokyo', emoji: '🗼', x: TOKYO.x, z: TOKYO.z, r: 125, spawn: { x: 345, z: -98, h: Math.PI }, say: 'Konnichiwa! Welcome to Tokyo, the city of bright lights.' },
  { id: 'falls', name: 'Radiator Falls', emoji: '🏞️', x: FALLS.x, z: FALLS.z + 8, r: 62, spawn: { x: FALLS.x, z: FALLS.z + 62, h: Math.PI }, say: 'This is Radiator Falls! The water tumbles down the rocks and runs all the way to the sea.' },
  { id: 'parking', name: 'Traffic Jam Puzzle', emoji: '🅿️', x: LOT.x, z: LOT.z, r: 24, spawn: { x: LOT.pad.x, z: -8, h: Math.PI }, say: 'This is the car park. Oh no, the cars are all jammed in! Drive onto the yellow ring to help them out.' },
  { id: 'farm', name: 'Tractor Farm', emoji: '🚜', x: -290, z: 0, r: 115, spawn: { x: -200, z: 0, h: -Math.PI / 2 }, say: 'Welcome to the tractor farm! Sneak up and honk to tip the tractors.' },
];

// Jump ramps. Add more here: x, z = middle of the low edge; h = the way the ramp points (0 = south, PI/2 = east).
export const RAMP = { w: 8, len: 10, top: 2.8 };
export const RAMPS = [
  { x: 5, z: 120, h: 0 }, // on the road down to the beach
  { x: -168, z: -45, h: Math.PI / 2 }, // west of town: jump right over the river!
  { x: 240, z: -18, h: -Math.PI / 2 }, // speedway infield
  { x: 222, z: 50, h: Math.PI / 2 }, // speedway, front straight (just before the finish line)
  { x: 318, z: -50, h: -Math.PI / 2 }, // speedway, back straight
  { x: 262, z: 212, h: Math.PI / 2 }, // Thunder Hollow
  { x: -20, z: 250, h: Math.PI / 2 }, // Fireball Beach
  { x: -262, z: 0, h: -Math.PI / 2 }, // tractor farm
  { x: FLORIDA.x - 50, z: -56, h: -Math.PI / 2 }, // Florida 500, back straight
];
// How high the ground is at a spot (0 everywhere except on a ramp, the stone bridge, or Tokyo's highway and tunnel).
// y: how high the car is now. It only matters in Tokyo, where the street runs under the highway and over the tunnel.
export function rampHeight(x, z, y = 0) {
  const city = tokyoHeight(x, z, y);
  if (city !== null) return city;
  const deck = bridgeHeight(x, z);
  if (deck) return deck;
  for (const r of RAMPS) {
    const dx = x - r.x;
    const dz = z - r.z;
    const along = dx * Math.sin(r.h) + dz * Math.cos(r.h);
    const side = dx * Math.cos(r.h) - dz * Math.sin(r.h);
    if (along >= 0 && along <= RAMP.len && Math.abs(side) <= RAMP.w / 2) return (RAMP.top * along) / RAMP.len;
  }
  return 0;
}
// The level a car is driving on (the highway, the street or the tunnel), leaving out little bumps like ramps.
export const levelAt = (x, z, y) => tokyoHeight(x, z, y) ?? 0;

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
  { x: -28, z: -88, emoji: '⛰️', text: 'A butte is a tall hill with a flat top and steep sides.' },
  { x: -260, z: 174, emoji: '🎬', text: 'At a drive-in, you watch a movie from inside your car!' },
  { x: 300, z: -143, emoji: '🗼', text: 'Tokyo is a very big city in Japan. It has lots of bright lights.' },
  { x: 300, z: -210, emoji: '🌸', text: 'In spring, cherry trees in Japan are covered in pink flowers.' },
  { x: 190, z: -200, emoji: '🛣️', text: 'A highway is a big, fast road. In Tokyo, some highways stand up high on legs, over the streets!' },
  { x: 190, z: -167, emoji: '🚇', text: 'A tunnel is a road that goes under the ground. Lots of trains in Tokyo go through tunnels too.' },
  { x: 262, z: 27, emoji: '🔧', text: 'In a pit stop, the crew changes four tires in just a few seconds!' },
  { x: -84, z: -11, emoji: '🏛️', text: 'This is the town hall. Everyone meets here to talk and decide things together.' },
  { x: -108, z: -11, emoji: '🗿', text: 'This statue is Stanley. He found the spring and started the town of Radiator Springs.' },
  { x: FALLS.x, z: FALLS.z + 34, emoji: '🏞️', text: 'A waterfall is a river falling over a cliff. Splash!' },
  { x: -137, z: -150, emoji: '💧', text: 'Rivers start in the hills and flow all the way down to the sea.' },
  { x: -124, z: 0, emoji: '🌉', text: 'A bridge lets cars cross over a river without getting wet.' },
  { x: 0, z: 176, emoji: '🛡️', text: 'Guard rails keep cars safely on the road, like a seat belt for the street.' },
  { x: FLORIDA.gate, z: 0, emoji: '🌴', text: 'Florida is a sunny place by the sea. Palm trees and oranges grow there!' },
  { x: FLORIDA.x + 40, z: 47, emoji: '🏟️', text: 'The Florida 500 is the biggest race of the year. Five hundred miles is a very, very long way!' },
  { x: FLORIDA.x + 20, z: -47, emoji: '🏆', text: 'Cruz Ramirez won the Florida 500. It was her very first race!' },
  { x: CAP.x, z: -243, emoji: '🪨', text: 'This big rock is called the Radiator Cap. It looks just like the cap on a car radiator!' },
  { x: 22, z: 17, emoji: '🪖', text: 'Sarge is an army jeep. He keeps his lawn very, very tidy.' },
  { x: 74, z: 20, emoji: '🌈', text: 'Fillmore makes his own fuel from plants. He lives in a round dome.' },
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

// Colours for the ready-made models: warm greens for plants, desert reds for rocks.
const GREEN = {
  grass: 0x8cc65a,
  tint: { leafsGreen: 0x4fb04a, leafsDark: 0x3d8f45, grass: 0x7fc35a, woodBark: 0x9a6a44, corn: 0xf2c53d },
  rock: { dirt: 0xc2683a, grass: 0xdc9458, _defaultMat: 0xc2683a },
};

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

export function makeTractor() {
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

const DAY_HAZE = 0xf6e4c8; // warm desert haze on the horizon
const NIGHT_HAZE = 0x1b2754;

export function buildWorld(scene) {
  const rand = mulberry(95);
  const colliders = [];
  const animated = [];
  const api = { shadowsDirty: true };
  const kit = createKit(scene, () => { api.shadowsDirty = true; }); // ready-made models (see kit.js)
  const put = (mesh, x, y, z) => { mesh.position.set(x, y, z); scene.add(mesh); return mesh; };
  const flat = (w, d, color, x, z, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat(color, { roughness: 1 }));
    m.rotation.x = -Math.PI / 2;
    return put(m, x, y, z);
  };
  const box = (w, h, d, color, x, z, y = h / 2) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color)), x, y, z);
  const building = (w, h, d, color, x, z) => {
    colliders.push({ x, z, r: Math.max(w, d) * 0.52 });
    return put(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(0.8, Math.min(w, h, d) * 0.12)), mat(color)), x, h / 2, z); // soft toy-block corners
  };

  // ---------- Sky, light, ground ----------
  scene.background = new THREE.Color(0x8fd3ff);
  scene.fog = new THREE.Fog(DAY_HAZE, 260, 950);
  const hemi = new THREE.HemisphereLight(0xffffff, 0xd9a066, 1.1);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff1d6, 2.0);
  sun.position.set(120, 200, 80);
  scene.add(sun, sun.target);
  // Shadows. Only things that stand still cast them, so the shadow picture is redrawn just now and then:
  // when the player has moved a long way (see update below), or when new scenery arrives.
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(matchMedia('(pointer: coarse)').matches ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -200, right: 200, top: 200, bottom: -200, near: 1, far: 700 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.6;
  sun.shadow.autoUpdate = false;
  let shadowX = null;
  let shadowZ = null;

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
  const sky = new THREE.Group(); // the sky moves along with the player, so it is never out of sight
  sky.add(skyStars, moon, sunDisc);
  sky.userData.noShadow = true;
  scene.add(sky);
  // A big painted sky: deep blue overhead, pale at the horizon
  const skyTex = (stops) => canvasTex(8, 256, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h);
    for (const [k, color] of stops) g.addColorStop(k, color);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  });
  const daySky = skyTex([[0, '#2f8fe6'], [0.3, '#6fc0f7'], [0.46, '#c9e9fb'], [0.5, '#fbe7c6'], [1, '#fbe7c6']]);
  const nightSky = skyTex([[0, '#060b24'], [0.35, '#12204d'], [0.5, '#2b3a78'], [1, '#2b3a78']]);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1100, 24, 16), new THREE.MeshBasicMaterial({ map: daySky, side: THREE.BackSide, fog: false, depthWrite: false }));
  dome.renderOrder = -1;
  sky.add(dome);
  // Puffy clouds, drifting slowly
  const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, fog: false });
  const puffGeo = new THREE.SphereGeometry(1, 12, 8);
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group();
    const n = 4 + Math.floor(rand() * 3);
    for (let k = 0; k < n; k++) {
      const puff = new THREE.Mesh(puffGeo, cloudMat);
      const r = 14 + rand() * 14;
      puff.scale.set(r * 1.5, r * 0.75, r);
      puff.position.set((k - n / 2) * 17 + rand() * 6, rand() * 5, rand() * 10 - 5);
      g.add(puff);
    }
    g.position.set(0, 170 + rand() * 110, -850 + rand() * 1400);
    g.userData.noShadow = true;
    scene.add(g);
    clouds.push([g, rand() * 1800]);
  }
  animated.push((t) => { for (const [g, x0] of clouds) g.position.x = ((x0 + t * 3) % 1800) - 900; });
  for (const o of [skyStars, moon, sunDisc, dome]) o.userData.noShadow = true;
  const lamps = [];

  { // the desert floor, with holes where Tokyo's tunnel goes down into the ground
    const g = new THREE.Shape();
    g.moveTo(-1400, -1200); g.lineTo(2200, -1200); g.lineTo(2200, 1200); g.lineTo(-1400, 1200); g.closePath();
    for (const [x0, x1, z0, z1] of HOLES) { // (drawn in x, -z: it is laid flat afterwards)
      const hole = new THREE.Path();
      hole.moveTo(x0, -z1); hole.lineTo(x0, -z0); hole.lineTo(x1, -z0); hole.lineTo(x1, -z1); hole.closePath();
      g.holes.push(hole);
    }
    const ground = new THREE.Mesh(new THREE.ShapeGeometry(g), mat(0xdba56a, { roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    put(ground, 0, 0, 0);
  }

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

  // Welcome billboard, beside the road in from the speedway
  box(0.7, 9, 0.7, 0x6b4a2e, 84, -14);
  box(0.7, 9, 0.7, 0x6b4a2e, 100, -14);
  colliders.push({ x: 84, z: -14, r: 0.9 }, { x: 100, z: -14, r: 0.9 });
  box(22, 8, 0.5, 0x6b4a2e, 92, -14, 8.5);
  const welcome = canvasTex(704, 256, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#ffb54a'); sky.addColorStop(0.62, '#ffe7a8'); sky.addColorStop(0.63, '#d9824a'); sky.addColorStop(1, '#b5532a');
    c.fillStyle = sky; c.fillRect(0, 0, w, h);
    c.fillStyle = '#b5532a'; // buttes on the horizon
    for (const [x, bw, bh] of [[40, 90, 70], [560, 110, 90], [330, 60, 40]]) { c.beginPath(); c.moveTo(x, 162); c.lineTo(x + 12, 162 - bh); c.lineTo(x + bw - 12, 162 - bh); c.lineTo(x + bw, 162); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.font = 'italic 700 44px Georgia, serif'; c.fillStyle = '#7a2a12'; c.fillText('Welcome to', w / 2, 46);
    c.font = '900 76px Arial Black, Arial, sans-serif'; c.lineWidth = 14; c.strokeStyle = '#fff8ea'; c.strokeText('Radiator Springs', w / 2, 118); c.fillStyle = '#c0271d'; c.fillText('Radiator Springs', w / 2, 118);
    c.font = '700 34px Arial, sans-serif'; c.fillStyle = '#fff8ea'; c.fillText('Gateway to Ornament Valley', w / 2, 212);
    c.lineWidth = 10; c.strokeStyle = '#fff8ea'; c.strokeRect(5, 5, w - 10, h - 10);
  });
  for (const side of [1, -1]) {
    const face = put(new THREE.Mesh(new THREE.PlaneGeometry(21, 7.6), new THREE.MeshBasicMaterial({ map: welcome })), 92, 8.5, -14 + side * 0.27);
    if (side < 0) face.rotation.y = Math.PI;
  }

  // Town hall: the old courthouse with its columns, clock and green dome, at the west end of main street
  const windowGlow = new THREE.MeshStandardMaterial({ color: 0x4a6a94, roughness: 0.3, emissive: 0xffd98a, emissiveIntensity: 0 }); // lit from inside at night
  {
    const X = -96;
    const Z = -33;
    const cream = 0xf3e3bf;
    const white = 0xfffaf0;
    const base = 1.4; // the floor, up two steps
    flat(40, 17, 0xe9d6ae, X, -15.5, 0.065); // the square in front
    box(27, 0.7, 18, 0xcfc4b0, X, Z + 1.5);
    box(24, 0.7, 15, 0xdcd2bf, X, Z + 1, 1.05);
    building(21, 8.5, 12, cream, X, Z).position.y = base + 4.25;
    box(22.4, 0.8, 13.4, white, X, Z, base + 8.9); // white trim under the roof
    box(19.5, 0.7, 10.5, 0xb5482f, X, Z, base + 9.6);
    // Porch: four columns holding up a pointed roof with a clock
    const column = new THREE.CylinderGeometry(0.62, 0.72, 8.1, 14);
    for (const dx of [-6.3, -2.1, 2.1, 6.3]) {
      put(new THREE.Mesh(column, mat(white, { roughness: 0.6 })), X + dx, base + 4.05, Z + 7.7);
      box(1.9, 0.4, 1.9, white, X + dx, Z + 7.7, base + 0.2);
      box(1.9, 0.4, 1.9, white, X + dx, Z + 7.7, base + 8.3);
    }
    box(15.6, 0.8, 4.4, white, X, Z + 7.2, base + 8.9);
    const gable = new THREE.Shape();
    gable.moveTo(-8.2, 0); gable.lineTo(8.2, 0); gable.lineTo(0, 3.6); gable.closePath();
    put(new THREE.Mesh(new THREE.ExtrudeGeometry(gable, { depth: 4.4, bevelEnabled: false }), mat(cream)), X, base + 9.3, Z + 5);
    const roofEdge = new THREE.Shape(); // red edge along the two slopes
    roofEdge.moveTo(-9, -0.2); roofEdge.lineTo(0, 3.75); roofEdge.lineTo(9, -0.2); roofEdge.lineTo(9, 0.35); roofEdge.lineTo(0, 4.3); roofEdge.lineTo(-9, 0.35); roofEdge.closePath();
    put(new THREE.Mesh(new THREE.ExtrudeGeometry(roofEdge, { depth: 4.9, bevelEnabled: false }), mat(0xb5482f)), X, base + 9.3, Z + 4.8);
    const clock = canvasTex(128, 128, (c) => {
      c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(64, 64, 58, 0, Math.PI * 2); c.fill();
      c.lineWidth = 9; c.strokeStyle = '#7a4a2a'; c.stroke();
      c.fillStyle = '#7a4a2a';
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.arc(64 + Math.sin(a) * 44, 64 - Math.cos(a) * 44, i % 3 ? 3 : 6, 0, Math.PI * 2); c.fill(); }
      c.lineCap = 'round'; c.strokeStyle = '#223';
      c.lineWidth = 8; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 - 22, 64 - 14); c.stroke(); // ten past ten
      c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64 + 32, 64 - 20); c.stroke();
    });
    put(new THREE.Mesh(new THREE.CircleGeometry(1.25, 24), new THREE.MeshBasicMaterial({ map: clock })), X, base + 10.75, Z + 9.43);
    const sign = canvasTex(512, 48, (c, w, h) => {
      c.fillStyle = '#fffaf0'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#7a4a2a'; c.font = '900 27px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('RADIATOR SPRINGS TOWN HALL', w / 2, h / 2 + 2, w - 24);
    });
    put(new THREE.Mesh(new THREE.PlaneGeometry(15, 0.72), new THREE.MeshBasicMaterial({ map: sign })), X, base + 8.9, Z + 9.42);
    // Big door (wide enough for a car) and tall windows
    box(5.6, 5.9, 0.3, white, X, Z + 6, base + 2.95);
    box(4.6, 5.3, 0.4, 0x7a4a2a, X, Z + 6.05, base + 2.65);
    for (const dx of [-8.4, -4.4, 4.4, 8.4]) {
      box(2.5, 4.3, 0.3, white, X + dx, Z + 6, base + 4.5);
      put(new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.7, 0.4), windowGlow), X + dx, base + 4.5, Z + 6.05);
    }
    for (const sx of [-1, 1]) for (const dz of [-3, 3]) { // side windows
      box(0.3, 4.3, 2.5, white, X + sx * 10.5, Z + dz, base + 4.5);
      put(new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.7, 1.9), windowGlow), X + sx * 10.55, base + 4.5, Z + dz);
    }
    // Dome, with a flag on top
    put(new THREE.Mesh(new THREE.CylinderGeometry(3.3, 3.6, 2.6, 16), mat(white)), X, base + 11.2, Z);
    put(new THREE.Mesh(new THREE.SphereGeometry(3.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x4fb3a3, { roughness: 0.5 })), X, base + 12.5, Z);
    put(new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), mat(0xffc81f, { metalness: 0.6, roughness: 0.3 })), X, base + 16.3, Z);
    box(0.16, 4.4, 0.16, 0x8a8f98, X, Z, base + 18.4);
    const flag = put(new THREE.Mesh(new THREE.PlaneGeometry(3, 1.8, 8, 1), mat(0xc0271d, { side: THREE.DoubleSide })), X + 1.6, base + 19.6, Z);
    flag.userData.noShadow = true;
    const wave = flag.geometry.attributes.position;
    animated.push((t) => { // the flag flutters
      for (let i = 0; i < wave.count; i++) wave.setZ(i, Math.sin(wave.getX(i) * 2 - t * 5) * 0.16 * (wave.getX(i) + 1.5));
      wave.needsUpdate = true;
    });
    // Lamps at the foot of the steps
    for (const sx of [-1, 1]) {
      box(0.35, 5, 0.35, 0x3a3f48, X + sx * 12.5, -22.5);
      const bulb = put(new THREE.Mesh(new THREE.SphereGeometry(0.8, 12, 8), new THREE.MeshBasicMaterial({ color: 0xdddddd })), X + sx * 12.5, 5.4, -22.5);
      lamps.push({ bulb, light: null });
      colliders.push({ x: X + sx * 12.5, z: -22.5, r: 0.7 });
    }
    const hallLight = new THREE.PointLight(0xffd98a, 0, 80, 1.6);
    put(hallLight, X, 9, -18);
    lamps.push({ bulb: null, light: hallLight });
    put(label('Town Hall', '#7a4a2a', '#fff', 16), X, base + 24, Z);

    // Stanley, the car who founded the town, cast in bronze on a rock in the middle of a little fountain
    const SZ = -14.5;
    const stone = mat(0xbfb6a6, { roughness: 0.9 });
    const basin = new THREE.Mesh(new THREE.TorusGeometry(4, 0.55, 8, 24), stone);
    basin.rotation.x = Math.PI / 2;
    put(basin, X, 0.45, SZ);
    const pond = put(new THREE.Mesh(new THREE.CircleGeometry(4, 24), new THREE.MeshStandardMaterial({ color: 0x35b0e2, roughness: 0.2 })), X, 0.6, SZ);
    pond.rotation.x = -Math.PI / 2;
    put(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.3, 2.2, 10), stone), X, 1.1, SZ);
    const bronze = new THREE.MeshStandardMaterial({ color: 0xb07a3c, metalness: 0.75, roughness: 0.35 });
    const stanley = makeCar(FOLK.find((c) => c.id === 'luigi'));
    stanley.traverse((o) => {
      if (!o.isMesh) return;
      if (o.material.transparent) o.visible = false; // no paint, no painted smile, no blob shadow: just bronze
      else o.material = bronze;
    });
    stanley.scale.setScalar(0.8);
    stanley.rotation.y = 0.5;
    put(stanley, X, 2.2, SZ);
    colliders.push({ x: X, z: SZ, r: 4.6 });
    put(label('Stanley', '#8a6a48', '#fff', 6), X, 5.6, SZ);
  }

  // Shop fronts, signs, three more shops, sidewalks and the Radiator Cap rock (see town.js)
  const neon = [];
  buildTown(scene, { colliders, mat, label, flat, box, put, building, windowGlow, neon });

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

  // Winners' podium: gold, silver and bronze steps (the cars standing on it are put there in npcs.js)
  const podium = (W) => {
    W.steps.forEach(([dx, h], i) => {
      box(7.6, h, 9, [0xffc81f, 0xc9ced6, 0xc98a4a][i], W.x + dx, W.z);
      colliders.push({ x: W.x + dx, z: W.z, r: 5 });
      const plate = canvasTex(128, 128, (c) => {
        c.font = '900 110px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.lineWidth = 12; c.strokeStyle = '#fff'; c.strokeText(String(i + 1), 64, 70);
        c.fillStyle = '#223'; c.fillText(String(i + 1), 64, 70);
      });
      for (const side of [1, -1]) { // the place number, on the front and the back
        const p = put(new THREE.Mesh(new THREE.PlaneGeometry(h * 0.9, h * 0.9), new THREE.MeshBasicMaterial({ map: plate, transparent: true })), W.x + dx, h / 2, W.z + side * 4.52);
        if (side < 0) p.rotation.y = Math.PI;
      }
    });
    put(label('Winners', '#111', '#ffd21f', 14), W.x, 9.5, W.z);
  };

  // Pit lane: a strip beside the front straight with a painted box for each team (the crew are in npcs.js)
  const tyre = new THREE.TorusGeometry(0.55, 0.28, 6, 12);
  tyre.rotateX(Math.PI / 2);
  for (const S of SPEEDWAYS) {
    const P = S.pit;
    const mid = (P.xs[0] + P.xs[P.xs.length - 1]) / 2;
    flat(104, 10, 0x4a4b55, mid, P.z, 0.07);
    P.xs.forEach((x, i) => {
      flat(13, 8, 0xf5f0e6, x, P.z, 0.085);
      flat(12, 7, P.colors[i], x, P.z, 0.1);
      for (let k = 0; k < 3; k++) put(new THREE.Mesh(tyre, mat(0x1c1c20, { roughness: 0.9 })), x + 5.2, 0.3 + k * 0.56, P.z - 5.6); // spare tires
      box(1.2, 1.1, 0.8, 0xe0342b, x - 5.2, P.z - 5.6); // toolbox
    });
    put(label('Pit Stop', '#223', '#ffd21f', 14), mid, 7.5, P.z - 6);
    put(label('Stop here!', '#ffd21f', '#223', 7), P.xs[P.xs.length - 1], 4.2, P.z - 6);

    podium(S.podium);
  }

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
  const water = flat(3400, 500, 0x2aa3d9, 400, 590, 0.3);
  water.material = new THREE.MeshStandardMaterial({ color: 0x2aa3d9, transparent: true, opacity: 0.82, roughness: 0.2 });
  const foam = flat(3400, 3, 0xffffff, 400, 341, 0.32);
  animated.push((t) => {
    const s = Math.sin(t * 0.9) * 3;
    water.position.z = 590 + s;
    foam.position.z = 340.5 + s;
  });
  const palms = [[], []];
  const palm = (x, z) => {
    palms[palms[0].length > palms[1].length ? 1 : 0].push({ x, z, ry: rand() * 6.3, s: 7.5 + rand() * 2 });
    colliders.push({ x, z, r: 0.9 });
  };
  [[-110, 250], [-60, 275], [-130, 320], [60, 255], [120, 285], [140, 325], [30, 325], [-30, 318], [-140, 262], [150, 262], [95, 248], [-20, 290]].forEach(([x, z]) => palm(x, z));
  kit.add('tree_palmDetailedTall', palms[0], { tint: GREEN.tint });
  kit.add('tree_palmBend', palms[1], { tint: GREEN.tint });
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
  for (let x = -390; x <= -190; x += 10) if (x !== -200) posts.push([x, -100], [x, 100]); // a gap by the corner: the big race comes through here
  for (let z = -90; z <= 90; z += 10) { posts.push([-390, z]); if (Math.abs(z) > 12) posts.push([-190, z]); }
  const postMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 2, 0.5), mat(0xf5f0e6), posts.length);
  posts.forEach(([x, z], i) => { m4.makeTranslation(x, 1, z); postMesh.setMatrixAt(i, m4); });
  scene.add(postMesh);
  for (const y of [0.9, 1.6]) {
    box(180, 0.2, 0.2, 0xf5f0e6, -300, -100, y);
    box(180, 0.2, 0.2, 0xf5f0e6, -300, 100, y);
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
    g.userData.noShadow = true; // they tip over, so a painted shadow would be left behind
    scene.add(g);
    colliders.push({ x, z, r: 2 });
    return { g, x, z, tip: 0, until: 0 };
  });

  // ---------- Willy's Butte ----------
  {
    const dirt = new THREE.Mesh(new THREE.RingGeometry(BUTTE.in, BUTTE.out, 48), mat(0xb9783f, { roughness: 1 }));
    dirt.rotation.x = -Math.PI / 2;
    put(dirt, BUTTE.x, 0.06, BUTTE.z);
    put(new THREE.Mesh(new THREE.CylinderGeometry(11, 16, 26, 7), mat(0xb5532a, { flatShading: true })), BUTTE.x, 13, BUTTE.z);
    put(new THREE.Mesh(new THREE.CylinderGeometry(8, 10, 9, 7), mat(0xc96a3a, { flatShading: true })), BUTTE.x, 30, BUTTE.z);
    colliders.push({ x: BUTTE.x, z: BUTTE.z, r: 16.5 });
    put(label("Willy's Butte", '#8a4a22', '#fff', 20), BUTTE.x, 9, BUTTE.z + BUTTE.out + 6);
  }

  // ---------- Drive-in movies ----------
  {
    const D = DRIVEIN;
    flat(120, 100, 0x8a7a66, D.x, D.z, 0.05); // gravel lot
    for (const sx of [-22, 22]) box(2, 10, 2, 0x5a4a3a, D.x + sx, D.z - 42);
    box(54, 24, 1.6, 0x26262c, D.x, D.z - 42, 20); // the big screen
    for (let sx = -24; sx <= 24; sx += 8) colliders.push({ x: D.x + sx, z: D.z - 42, r: 4 });
    const movie = canvasTex(512, 224, (c, w, h) => { // what is showing: a race at sunset
      const sky = c.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#ff9a3c'); sky.addColorStop(0.6, '#ffd98a'); sky.addColorStop(0.61, '#5d6178'); sky.addColorStop(1, '#3a3f5c');
      c.fillStyle = sky; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(400, 96, 34, 0, Math.PI * 2); c.fill();
      for (const [x, col] of [[110, '#d81e1e'], [270, '#2aa7e0']]) {
        c.fillStyle = col; c.beginPath(); c.roundRect(x, 138, 120, 34, 12); c.fill(); c.beginPath(); c.roundRect(x + 30, 114, 56, 30, 10); c.fill();
        c.fillStyle = '#111'; for (const dx of [26, 94]) { c.beginPath(); c.arc(x + dx, 174, 15, 0, Math.PI * 2); c.fill(); }
      }
      c.fillStyle = '#fff'; c.font = '900 40px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.fillText('KA-CHOW!', w / 2, 52);
    });
    const picture = new THREE.Mesh(new THREE.PlaneGeometry(51, 21.5), new THREE.MeshBasicMaterial({ map: movie }));
    put(picture, D.x, 20, D.z - 41.1);
    building(9, 5, 7, 0xe84a8a, D.x + 46, D.z + 20); // snack stand
    box(10, 0.6, 8, 0xfff6e0, D.x + 46, D.z + 20, 5.3);
    put(label('Drive-In Movies', '#b03fa0', '#fff', 22), D.x, 36, D.z - 42);
  }

  // ---------- Radiator Falls, the river and the stone bridge ----------
  buildFalls(scene, { colliders, animated, lamps, rand, kit, mat, label, GREEN });

  // ---------- Guard rails ----------
  // rail(x1, z1, x2, z2) puts a steel rail along a line. Add more here. Rails are low: a car can jump over them.
  const railSpots = [];
  const postSpots = [];
  const rail = (x1, z1, x2, z2) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const n = Math.max(1, Math.round(len / 5));
    const ry = Math.atan2(z1 - z2, x2 - x1);
    for (let i = 0; i < n; i++) railSpots.push({ x: x1 + ((x2 - x1) * (i + 0.5)) / n, z: z1 + ((z2 - z1) * (i + 0.5)) / n, y: 0.55, ry, s: [len / n + 0.05, 0.75, 0.3] });
    for (let i = 0; i <= n; i++) postSpots.push([x1 + ((x2 - x1) * i) / n, z1 + ((z2 - z1) * i) / n]);
    for (let d = 0; d <= len; d += 2.2) colliders.push({ x: x1 + ((x2 - x1) * d) / len, z: z1 + ((z2 - z1) * d) / len, r: 0.7, h: 1.1 });
  };
  // A rail round part of a circle, from angle a0 to a1 (0 = east, PI / 2 = south).
  const railArc = (cx, cz, r, a0, a1) => {
    const n = Math.max(2, Math.round((Math.abs(a1 - a0) * r) / 5));
    for (let i = 0; i < n; i++) {
      const p = a0 + ((a1 - a0) * i) / n;
      const q = a0 + ((a1 - a0) * (i + 1)) / n;
      rail(cx + Math.cos(p) * r, cz + Math.sin(p) * r, cx + Math.cos(q) * r, cz + Math.sin(q) * r);
    }
  };
  {
    // All the way round the outside of the speedway, with gaps for main street, the Tokyo road and Thunder Hollow
    const R = T.outer + 1.8;
    rail(T.x - T.L, -R, T.x + T.L, -R);
    rail(T.x - T.L, R, T.x - 14, R);
    rail(T.x + 14, R, T.x + T.L, R);
    railArc(T.x + T.L, T.z, R, -1.14, -0.21); // (the gap in the east is the road to the Florida 500)
    railArc(T.x + T.L, T.z, R, 0.21, Math.PI / 2);
    railArc(T.x - T.L, T.z, R, Math.PI / 2, Math.PI - 0.21);
    railArc(T.x - T.L, T.z, R, Math.PI + 0.21, Math.PI * 1.5);
    // Both ends of the stone bridge
    for (const sz of [-1, 1]) {
      rail(BRIDGE.x - BRIDGE.len / 2 - 17, sz * 7.7, BRIDGE.x - BRIDGE.len / 2 - 1.4, sz * 7.7);
      rail(BRIDGE.x + BRIDGE.len / 2 + 1.4, sz * 7.7, BRIDGE.x + BRIDGE.len / 2 + 17, sz * 7.7);
      rail(104, sz * 8.6, 144, sz * 8.6); // main street, on the way to the speedway
    }
    for (const sx of [-1, 1]) {
      rail(sx * 8.6, 140, sx * 8.6, 212); // the road down to the beach
      rail(TOKYO.road + sx * 6.4, -66, TOKYO.road + sx * 6.4, -108); // the road up to Tokyo
    }
    railArc(BUTTE.x, BUTTE.z, BUTTE.out + 1.8, Math.PI + 0.45, Math.PI * 2 - 0.45); // the far side of Willy's Butte
    buildFlorida(scene, { colliders, animated, kit, mat, label, flat, box, put, rail, railArc, stadium, GREEN });
    buildTokyo(scene, { colliders, mat, label, flat, box, put, building, rail, podium });
    kit.add('rail', railSpots, { long: true, tint: { grey: 0xe3e8ee } });
    const posts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 1.05, 0.34), mat(0x8a929c), postSpots.length);
    postSpots.forEach(([x, z], i) => { m4.makeTranslation(x, 0.52, z); posts.setMatrixAt(i, m4); });
    scene.add(posts);

    // Red and white kerbs round the inside of both speedway turns
    const kerbs = [[], []];
    for (const [cx, a0] of [[T.x + T.L, -Math.PI / 2], [T.x - T.L, Math.PI / 2]]) {
      for (let i = 0; i < 44; i++) {
        const a = a0 + ((i + 0.5) / 44) * Math.PI;
        kerbs[i % 2].push([cx + Math.cos(a) * (T.inner + 1), T.z + Math.sin(a) * (T.inner + 1), -a]);
      }
    }
    kerbs.forEach((list, k) => {
      const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2, 0.1, 2.8), mat(k ? 0xf5f0e6 : 0xd81e1e), list.length);
      list.forEach(([x, z, ry], i) => { m4.makeRotationY(ry).setPosition(x, 0.11, z); mesh.setMatrixAt(i, m4); });
      mesh.userData.noShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    });
  }

  // ---------- Race team trailers, in the middle of both speedways (see trailers.js) ----------
  const trailers = buildTrailers(scene, { colliders, animated, label });

  // ---------- Ready-made scenery (see kit.js) ----------
  {
    const solid = (list, r) => { for (const p of list) colliders.push({ x: p.x, z: p.z, r }); return list; };
    const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z); // turn something to face a spot
    // Speedway: catch fence in front of the crowd, flags, banner towers, floodlights, pit tents, cones, billboards
    const fence = [];
    for (let x = T.x - 55; x <= T.x + 55; x += 10) fence.push({ x, z: -T.outer - 5, s: [10, 4.6, 0.3] });
    kit.add('fenceStraight', fence, { long: true, cast: false });
    kit.add('flagCheckers', solid([{ x: T.x - 7, z: T.outer + 6, s: 7 }, { x: T.x + 7, z: T.outer + 6, s: 7 }, { x: T.x - 7, z: T.inner - 4, s: 6 }, { x: T.x + 7, z: T.inner - 4, s: 6 }], 0.7));
    kit.add('bannerTowerRed', solid([{ x: T.x + 72, z: -18, s: 9 }], 1.8));
    kit.add('bannerTowerGreen', solid([{ x: T.x - 72, z: 18, s: 9, ry: Math.PI }], 1.8));
    kit.add('lightPostLarge', solid([[-105, -58], [105, -58], [-105, 58], [105, 58], [-40, 76], [40, 76]].map(([dx, dz]) => ({ x: T.x + dx, z: dz, s: 20, ry: toward(T.x + dx, dz, T.x, 0) })), 1.2));
    kit.add('tentLong', [{ x: 231, z: 19, s: 7 }, { x: 258, z: 19, s: 7 }]);
    colliders.push({ x: 227.5, z: 19, r: 4 }, { x: 234.5, z: 19, r: 4 }, { x: 254.5, z: 19, r: 4 }, { x: 261.5, z: 19, r: 4 });
    kit.add('pylon', [202, 205, 208, 211, 311, 314, 317, 320].map((x) => ({ x, z: PIT.z - 5.6, s: 9 })), { cast: false });
    kit.add('billboard', solid([{ x: T.x - 30, z: T.outer + 26, s: 12, ry: toward(T.x - 30, T.outer + 26, T.x, 0) }, { x: T.x + 136, z: -30, s: 12, ry: toward(T.x + 136, -30, T.x, 0) }], 3));

    // Farm: shady trees, a field of corn, flowers by the barn
    const trees = [[], [], []];
    [[-380, -92], [-352, -93], [-322, -92], [-292, -93], [-262, -92], [-232, -93], [-204, -92], [-380, 92], [-350, 93], [-318, 92], [-286, 93], [-254, 92], [-222, 93], [-383, -30], [-383, 20], [-325, -72], [-366, -44],
      [-111, -27], [-81, -23], [-125, 40], [-98, 44], [58, 36], [22, 42], [62, -34], [-20, -36]] // ...and a few round the town
      .forEach(([x, z], i) => trees[i % 3].push({ x, z, ry: rand() * 6.3, s: 7 + rand() * 3 }));
    ['tree_oak', 'tree_default', 'tree_fat'].forEach((n, i) => kit.add(n, solid(trees[i], 1), { tint: GREEN.tint }));
    const corn = [];
    for (let x = -372; x <= -318; x += 6) for (let z = 24; z <= 86; z += 4.4) corn.push({ x: x + (rand() - 0.5), z, ry: rand() * 6.3, s: 3 + rand() * 0.8 });
    kit.add('crops_cornStageD', corn, { tint: GREEN.tint, cast: false });
    // Bushes and flowers: by the barn, round the town square, outside the shops and the motel
    const bushes = [];
    const flowers = [[], [], []];
    [[-357, -51], [-333, -51], [-205, -18], [-195, -18], [-114, -22], [-78, -22], [-42, -17], [-22, -17], [36, -19], [56, -19], [-56, 25], [-16, 25], [34, 24], [50, 24], [-122, 27], [-102, 27]]
      .forEach(([x, z]) => {
        bushes.push({ x, z, ry: rand() * 6.3, s: 8 + rand() * 3 });
        for (let k = 0; k < 4; k++) flowers[Math.floor(rand() * 3)].push({ x: x + (rand() - 0.5) * 5, z: z + (rand() - 0.5) * 3, ry: rand() * 6.3, s: 6 + rand() * 3 });
      });
    for (let i = 0; i < 40; i++) flowers[i % 3].push({ x: -385 + rand() * 190, z: -95 + rand() * 190, ry: rand() * 6.3, s: 6 + rand() * 3 }); // wild flowers in the meadow
    kit.add('plant_bushLarge', bushes, { tint: GREEN.tint });
    ['flower_redA', 'flower_yellowA', 'flower_purpleA'].forEach((n, i) => kit.add(n, flowers[i], { tint: GREEN.tint, cast: false }));

    // Tokyo: a skyline of tall buildings behind the neon streets
    const skyline = [[], [], [], [], [], []];
    for (let i = 0; i < 9; i++) skyline[i % 6].push({ x: TOKYO.x - 88 + i * 22, z: -284 - rand() * 22, ry: Math.floor(rand() * 4) * Math.PI / 2, s: [26, 20 + rand() * 16, 26] });
    for (let i = 0; i < 7; i++) skyline[(i + 3) % 6].push({ x: 440 + rand() * 20, z: -250 + i * 22, ry: Math.floor(rand() * 4) * Math.PI / 2, s: [26, 18 + rand() * 16, 26] });
    'abcdef'.split('').forEach((n, i) => kit.add(`low-detail-building-${n}`, skyline[i], { tint: { colormap: 0x8f9ad0 }, glow: 0.3 }));
  }

  // ---------- The Cadillac Range ----------
  // The famous mountains behind the town, shaped like the tail fins of old cars stuck in the ground.
  {
    const fin = new THREE.Shape();
    fin.moveTo(-42, 0); fin.lineTo(36, 0); fin.lineTo(46, 64); fin.lineTo(43, 118); fin.lineTo(32, 108); fin.lineTo(10, 66); fin.lineTo(-18, 30); fin.closePath();
    const finGeo = new THREE.ExtrudeGeometry(fin, { depth: 36, bevelEnabled: true, bevelSize: 5, bevelThickness: 5, bevelSegments: 1 });
    finGeo.translate(0, 0, -18);
    [[-345, -400, 1.0], [-232, -425, 1.25], [-118, -440, 1.45], [0, -445, 1.3], [115, -438, 1.5], [228, -420, 1.2], [335, -398, 0.95]].forEach(([x, z, k], i) => {
      const m = put(new THREE.Mesh(finGeo, mat(i % 2 ? 0xb5532a : 0xc2623a, { flatShading: true })), x, -4, z);
      m.scale.setScalar(k);
      m.rotation.y = (rand() - 0.5) * 0.3;
    });
  }

  // ---------- Desert scenery ----------
  const mesa = (x, z, r, h) => put(makeButte(r, r * (0.8 + rand() * 0.3), h * 1.3, { sides: 7 + Math.floor(rand() * 3), turn: rand() * 3 }), x, 0, z);
  for (let i = 0; i < 9; i++) { // drivable-area mesas to the north
    const x = -360 + i * 90 + (rand() - 0.5) * 40;
    const z = -150 - rand() * 80;
    const r = 18 + rand() * 16;
    if (Math.abs(x - T.x) < 110 && z > -140) continue;
    if (Math.hypot(x - BUTTE.x, z - BUTTE.z) < r + BUTTE.out + 6 || Math.abs(x - TOKYO.x) < 86 + r) continue; // keep the new places clear
    if (inCity(x, z, r + 6)) { for (let k = 0; k < 4; k++) rand(); continue; } // and the streets of Tokyo
    if (Math.hypot(x - FALLS.x, z - FALLS.z + 30) < r + 85 || wet(x, z, r + 10)) continue; // and the falls and the river
    if (Math.abs(x - CAP.x) < 75) { for (let k = 0; k < 4; k++) rand(); continue; } // nothing in front of the Radiator Cap (the dice are still rolled, so the rest of the desert stays put)
    mesa(x, z, r, 22 + rand() * 26);
    colliders.push({ x, z, r: r * 0.95 });
  }
  for (let i = 0; i < 26; i++) { // far backdrop ring (not over the ocean)
    const a = Math.PI + (i / 25) * Math.PI * 1.25 - Math.PI * 0.125;
    const d = 520 + rand() * 160;
    const r = 40 + rand() * 40;
    const h = 50 + rand() * 70;
    const x = Math.cos(a) * d;
    const z = Math.sin(a) * d;
    mesa(x > 400 && Math.abs(z) < 200 + r ? x + 460 : x, z, r, h); // the ones in the east stand back, behind the Florida 500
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

  // Open desert: nowhere near a road, a place, the river or anything you can bump into
  const open = (x, z, room = 3) => {
    const onRoad = Math.abs(z) < 14 || (Math.abs(x) < 14 && z > 0);
    const inTown = x > -128 && x < 85 && Math.abs(z) < 48;
    const inTrack = Math.abs(x - T.x) < T.L + T.outer + 8 && Math.abs(z) < T.outer + 32;
    const inFarm = x < -185 && Math.abs(z) < 105;
    const inNew = Math.hypot(x - BUTTE.x, z - BUTTE.z) < BUTTE.out + 5 || (Math.abs(x - DRIVEIN.x) < 64 && Math.abs(z - DRIVEIN.z) < 54) || inCity(x, z, 6) || (Math.abs(x - TOKYO.road) < 11 && z < -50 && z > -125);
    const atFalls = wet(x, z, 14) || Math.hypot(x - FALLS.x, z - FALLS.z) < 50;
    return !(inNew || atFalls || nearTour(x, z, 10) || nearRamp(x, z) || onRoad || inTown || inTrack || inFarm || z > SAND_Z - 4 || Math.hypot(x - 270, z - 200) < 58 || colliders.some((c) => Math.hypot(c.x - x, c.z - z) < c.r + room));
  };
  const inLot = (x, z) => (Math.abs(x - LOT.x) < LOT.w / 2 + 5 && Math.abs(z - LOT.z) < LOT.d / 2 + 5) || inCity(x, z, 8); // keep the car park and Tokyo clear
  const cacti = [[], []];
  for (let i = 0; i < 80; i++) {
    const x = BOUNDS.minX + rand() * 800;
    const z = BOUNDS.minZ + rand() * 470;
    if (!open(x, z)) continue;
    if (inLot(x, z)) { rand(); rand(); continue; } // (the dice are still rolled, so the rest of the desert stays put)
    cacti[i % 3 ? 0 : 1].push({ x, z, ry: rand() * 6.3, s: 6 + rand() * 4 });
    colliders.push({ x, z, r: 1 });
  }
  kit.add('cactus_tall', cacti[0], { tint: { leafsGreen: 0x4a9a4f } });
  kit.add('cactus_short', cacti[1], { tint: { leafsGreen: 0x5aa85a } });
  // Loose red rocks. Big ones are solid, little ones you can drive over.
  const rockNames = ['rock_largeA', 'rock_largeB', 'rock_largeC', 'rock_tallA', 'rock_tallB', 'rock_tallC', 'rock_smallA', 'rock_smallB'];
  const rocks = rockNames.map(() => []);
  for (let i = 0; i < 90; i++) {
    const x = BOUNDS.minX + rand() * 800;
    const z = BOUNDS.minZ + rand() * 470;
    const k = Math.floor(rand() * rockNames.length);
    const big = k < 6 && rand() < 0.6;
    const size = big ? 6 + rand() * 7 : 2 + rand() * 2.5;
    if (!open(x, z, big ? size * 0.5 + 3 : 2)) continue;
    if (inLot(x, z)) { rand(); continue; }
    rocks[k].push({ x, z, ry: rand() * 6.3, s: size });
    if (big) colliders.push({ x, z, r: size * (k < 3 ? 0.36 : 0.32) });
  }
  rockNames.forEach((n, i) => kit.add(n, rocks[i], { tint: GREEN.rock }));

  // ---------- The car park ----------
  // Five cars are stuck in a jam here. Drive onto the yellow ring to play the traffic jam puzzle (see jam.js).
  {
    const L = LOT;
    flat(L.w, L.d, 0x3b3b40, L.x, L.z, 0.07);
    for (let i = 0; i <= 6; i++) for (const s of [-1, 1]) flat(0.3, 6, 0xf5f0e6, L.x - 3 + i * 3.2, L.z + s * (L.d / 2 - 3.4), 0.1); // parking spaces, top and bottom
    box(L.w, 0.5, 0.6, 0xd8cdb8, L.x, L.z - L.d / 2 - 0.3); // a kerb along the back and the far end; the side by the road is open
    for (let x = -15; x <= 15; x += 5) colliders.push({ x: L.x + x, z: L.z - L.d / 2 - 0.3, r: 1.2 });
    flat(10, 24, 0x3b3b40, L.pad.x, (L.z + L.d / 2 - 7) / 2, 0.07); // the way in from the road
    box(0.6, 0.5, L.d + 1.2, 0xd8cdb8, L.x + L.w / 2 + 0.3, L.z);
    for (let z = -10; z <= 10; z += 5) colliders.push({ x: L.x + L.w / 2 + 0.3, z: L.z + z, r: 1.2 });
    [['sheriff', 3, -2.6, Math.PI / 2], ['mia', 8.6, -3.2, 0], ['lizzie', 3.6, 2.6, Math.PI / 2], ['finn', 9, 3.4, Math.PI], ['holley', 13.2, 0, Math.PI]].forEach(([id, dx, dz, h]) => {
      const car = makeCar(MORE.find((c) => c.id === id));
      car.rotation.y = h;
      put(car, L.x + dx, 0.03, L.z + dz);
      colliders.push({ x: L.x + dx, z: L.z + dz, r: 2.1 });
    });
    box(0.5, 8, 0.5, 0x8a929c, L.x - L.w / 2 + 1, L.z - L.d / 2 - 1.5);
    colliders.push({ x: L.x - L.w / 2 + 1, z: L.z - L.d / 2 - 1.5, r: 0.8 });
    const P = canvasTex(128, 128, (c) => {
      c.fillStyle = '#1565d8'; c.beginPath(); c.roundRect(0, 0, 128, 128, 22); c.fill();
      c.lineWidth = 8; c.strokeStyle = '#fff'; c.beginPath(); c.roundRect(8, 8, 112, 112, 16); c.stroke();
      c.fillStyle = '#fff'; c.font = '900 100px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 64, 70);
    });
    box(4.4, 4.4, 0.4, 0x1565d8, L.x - L.w / 2 + 1, L.z - L.d / 2 - 1.5, 9);
    for (const s of [-1, 1]) {
      const face = put(new THREE.Mesh(new THREE.PlaneGeometry(4.2, 4.2), new THREE.MeshBasicMaterial({ map: P })), L.x - L.w / 2 + 1, 9, L.z - L.d / 2 - 1.5 + s * 0.22);
      if (s < 0) face.rotation.y = Math.PI;
    }
    put(label('Traffic Jam Puzzle', '#1565d8', '#fff', 16), L.x, 7.5, L.z);
    const ringMesh = put(new THREE.Mesh(new THREE.RingGeometry(2.4, 3.2, 32), new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.85, depthWrite: false })), L.pad.x, 0.14, L.pad.z);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.userData.noShadow = true;
    animated.push((t) => ringMesh.scale.setScalar(1 + Math.sin(t * 4) * 0.08));
    put(label('🧩 Play here!', '#ffd21f', '#223', 8), L.pad.x, 4, L.pad.z);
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
  for (const st of stars) st.mesh.userData.noShadow = true;

  // Everything that stands still casts a shadow; everything lit catches them.
  const shade = (o) => {
    if (o.userData.noShadow || o.isSprite || o.isPoints || o.isLight) return;
    if (o.isMesh && !o.material.isMeshBasicMaterial && !Array.isArray(o.material)) {
      const g = o.geometry.type;
      o.receiveShadow = true;
      o.castShadow = !o.material.transparent && !['PlaneGeometry', 'ShapeGeometry', 'RingGeometry', 'CircleGeometry', 'BufferGeometry'].includes(g);
    }
    o.children.forEach(shade);
  };
  scene.children.forEach(shade);

  return Object.assign(api, {
    wet,
    colliders,
    trailers,
    stars,
    tractors,
    setNight(night) {
      scene.background.set(night ? 0x0f1b3d : 0x8fd3ff);
      scene.fog.color.set(night ? NIGHT_HAZE : DAY_HAZE);
      dome.material.map = night ? nightSky : daySky;
      cloudMat.color.set(night ? 0x8fa0d8 : 0xffffff);
      windowGlow.emissiveIntensity = night ? 1 : 0;
      for (const m of neon) m.emissiveIntensity = night ? 1.5 : 0.25;
      hemi.color.set(night ? 0x7f95e6 : 0xffffff);
      hemi.groundColor.set(night ? 0x2a2f55 : 0xd9a066);
      hemi.intensity = night ? 0.7 : 1.1;
      sun.color.set(night ? 0x9fb4ff : 0xfff1d6);
      sun.intensity = night ? 0.5 : 2.0;
      skyStars.visible = moon.visible = night;
      sunDisc.visible = !night;
      for (const l of lamps) { // a lamp is a bulb, a light, or both
        if (l.bulb) l.bulb.material.color.set(night ? 0xffe9a0 : 0xdddddd);
        if (l.light) l.light.intensity = night ? l.power || 110 : 0;
      }
    },
    // fx, fz: where the player is, so the shadows can be drawn around them
    update(t, dt, fx = 0, fz = 0) {
      for (const fn of animated) fn(t);
      sky.position.set(fx, 0, fz);
      const gx = Math.round(fx / 40) * 40;
      const gz = Math.round(fz / 40) * 40;
      if (gx !== shadowX || gz !== shadowZ || api.shadowsDirty) {
        shadowX = gx; shadowZ = gz; api.shadowsDirty = false;
        sun.target.position.set(gx, 0, gz);
        sun.position.set(gx + 120, 200, gz + 80);
        sun.target.updateMatrixWorld();
        sun.shadow.needsUpdate = true;
      }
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
  });
}
