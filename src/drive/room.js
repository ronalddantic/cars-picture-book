// Inside a race team's trailer (see trailers.js for where they stand and how each one is done up).
// You cannot drive in here: the car sits on a turntable in the middle and the buttons along the bottom make
// things happen: a disco, a nap, a car wash, a spin, and one special thing that belongs to the owner.
// The room is a little scene of its own, drawn instead of the world while the car is inside.
import * as THREE from 'three';
import { canvasTex, eyesTex, TEAM } from './cars.js';
import { makeTractor } from './world.js';
import { sfx } from '../audio.js';

const W = 15; // the room: wide, deep and high (it is bigger on the inside!)
const D = 7.5;
const HI = 6;
const BACK = -D / 2;
const TABLE = 0.26; // how high the turntable is

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });
const emoji = (ch) => canvasTex(128, 128, (c) => { c.font = '100px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ch, 64, 72); });

// The buttons every trailer has. (The owner's own button is added to the end.)
const ACTS = [
  { id: 'dance', icon: '💃', label: 'Disco' },
  { id: 'sleep', icon: '😴', label: 'Sleep' },
  { id: 'wash', icon: '🫧', label: 'Car wash' },
  { id: 'spin', icon: '🌀', label: 'Spin' },
];

// ---------- Floors and walls ----------
function floorTex([style, a, b]) {
  const tex = canvasTex(512, 256, (c, w, h) => {
    c.fillStyle = a; c.fillRect(0, 0, w, h);
    c.fillStyle = b; c.strokeStyle = b;
    if (style === 'checker') for (let y = 0; y < 8; y++) for (let x = 0; x < 16; x++) if ((x + y) % 2) c.fillRect(x * 32, y * 32, 32, 32);
    if (style === 'stripes') for (let x = 0; x < 16; x += 2) c.fillRect(x * 32, 0, 32, h);
    if (style === 'planks') { c.lineWidth = 3; for (let y = 0; y < 8; y++) { c.strokeRect(-4, y * 32, w + 8, 32); for (let x = (y % 2) * 80; x < w; x += 160) c.strokeRect(x, y * 32, 0, 32); } }
    if (style === 'grid') { c.lineWidth = 2; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }
  });
  return tex;
}
// The back wall: the owner's colours, their number and name up high, and pictures in frames.
function wallTex(T) {
  const team = TEAM[T.id];
  return canvasTex(1024, 410, (c, w, h) => {
    c.fillStyle = T.wall; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(0,0,0,.12)'; for (let x = 0; x < w; x += 64) c.fillRect(x, 0, 3, h); // panels
    c.fillStyle = T.trim; c.fillRect(0, 0, w, 16); c.fillRect(0, h - 70, w, 12);
    c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, h - 58, w, 58);
    if (T.id === 'lightning') { // bolts flying out from the middle
      for (const s of [-1, 1]) {
        c.fillStyle = '#ff8a1f';
        c.beginPath();
        [[150, 150], [330, 70], [300, 120], [470, 60], [330, 190], [355, 140]].forEach(([x, y], i) => (i ? c.lineTo(w / 2 + s * x, y) : c.moveTo(w / 2 + s * x, y)));
        c.fill();
      }
    }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const light = T.wall === '#f5f0e6' || T.wall === '#ffd94a';
    c.font = 'italic 900 150px Arial Black, Arial, sans-serif';
    c.lineWidth = 20; c.strokeStyle = light ? '#223' : '#111';
    const big = team.number || T.emoji;
    c.strokeText(big, w / 2, 110); c.fillStyle = T.trim; c.fillText(big, w / 2, 110);
    c.font = 'italic 900 54px Arial Black, Arial, sans-serif';
    c.lineWidth = 10; c.strokeText(team.name, w / 2, 220, 420); c.fillStyle = '#fff'; c.fillText(team.name, w / 2, 220, 420);
    // framed pictures, either side
    const pics = { lightning: ['🏁', '🏆', '⭐', '🌵'], king: ['🏆', '👑', '🏆', '🏁'], chick: ['📸', '😎', '🏁', '📰'], mater: ['🚜', '🌙', '🪝', '🌵'], storm: ['📈', '⚡', '🏁', '🔋'], cruz: ['🏖️', '💪', '⭐', '🏁'], francesco: ['🍕', '🏁', '🏆', '🍝'] }[T.id] || ['🏁', '🏆', '⭐', '🏁'];
    [[70, 60], [215, 150], [810, 150], [955, 60]].forEach(([x, y], i) => {
      c.fillStyle = '#fffaf0'; c.fillRect(x - 58, y - 48, 116, 96);
      c.lineWidth = 8; c.strokeStyle = T.trim; c.strokeRect(x - 58, y - 48, 116, 96);
      c.font = '64px serif'; c.fillStyle = '#000'; c.fillText(pics[i], x, y + 6);
    });
  });
}

// ---------- Things that stand around the room ----------
// Each one is built at the origin, on the floor, and then put in its place along the back wall.
const gold = () => std(0xffc81f, { metalness: 0.8, roughness: 0.25 });
const part = (g, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
const THINGS = {
  trophy(g) {
    part(g, new THREE.BoxGeometry(1, 0.9, 1), std(0x444a55), 0, 0.45, 0);
    part(g, new THREE.CylinderGeometry(0.14, 0.34, 0.6, 12), gold(), 0, 1.2, 0);
    part(g, new THREE.CylinderGeometry(0.56, 0.16, 0.8, 16), gold(), 0, 1.9, 0);
    for (const s of [-1, 1]) part(g, new THREE.TorusGeometry(0.24, 0.06, 6, 12), gold(), s * 0.62, 1.9, 0);
  },
  tires(g) {
    const geo = new THREE.TorusGeometry(0.55, 0.26, 8, 16);
    geo.rotateX(Math.PI / 2);
    for (let i = 0; i < 4; i++) part(g, geo, std(0x1c1c20, { roughness: 0.9 }), (i % 2) * 0.1, 0.26 + i * 0.5, 0);
  },
  toolbox(g, T) {
    part(g, new THREE.BoxGeometry(1.5, 1.1, 0.8), std(T.trim === '#ffd21f' ? 0xd81e1e : T.trim), 0, 0.75, 0);
    for (let i = 0; i < 3; i++) part(g, new THREE.BoxGeometry(1.3, 0.05, 0.06), std(0x15161a), 0, 0.45 + i * 0.3, 0.41);
    for (const s of [-1, 1]) part(g, new THREE.SphereGeometry(0.12, 8, 6), std(0x15161a), s * 0.6, 0.12, 0);
  },
  cone(g) { // a traffic cone lamp, like the motel back home
    part(g, new THREE.ConeGeometry(0.6, 1.7, 16), std(0xff7a1a, { emissive: 0xff5a00, emissiveIntensity: 0.25 }), 0, 0.95, 0);
    part(g, new THREE.CylinderGeometry(0.34, 0.42, 0.2, 16), std(0xffffff), 0, 0.85, 0);
    part(g, new THREE.BoxGeometry(1.3, 0.1, 1.3), std(0xff7a1a), 0, 0.05, 0);
  },
  shelf(g) { // a shelf of cups, up on the wall
    part(g, new THREE.BoxGeometry(2.6, 0.12, 0.6), std(0xf5f0e6), 0, 2.5, -0.3);
    for (const x of [-0.85, 0, 0.85]) {
      part(g, new THREE.CylinderGeometry(0.1, 0.2, 0.3, 10), gold(), x, 2.7, -0.3);
      part(g, new THREE.CylinderGeometry(0.3, 0.1, 0.45, 12), gold(), x, 3.05, -0.3);
    }
    part(g, new THREE.BoxGeometry(1.6, 0.9, 0.9), std(0x2aa7e0), 0, 0.45, 0); // and a big blue box of polish underneath
  },
  plant(g) {
    part(g, new THREE.CylinderGeometry(0.42, 0.32, 0.6, 12), std(0xc96a3a), 0, 0.3, 0);
    part(g, new THREE.IcosahedronGeometry(0.75, 0), std(0x4fb04a, { flatShading: true }), 0, 1.2, 0);
    part(g, new THREE.IcosahedronGeometry(0.5, 0), std(0x3d8f45, { flatShading: true }), 0.35, 1.75, 0.1);
  },
  camera(g) { // a camera on legs, pointing at the car
    for (let i = 0; i < 3; i++) { const leg = part(g, new THREE.CylinderGeometry(0.04, 0.04, 2, 6), std(0x15161a), Math.sin(i * 2.1) * 0.3, 0.95, Math.cos(i * 2.1) * 0.3); leg.rotation.set(Math.cos(i * 2.1) * 0.3, 0, -Math.sin(i * 2.1) * 0.3); }
    part(g, new THREE.BoxGeometry(0.8, 0.55, 0.5), std(0x23252f), 0, 2.1, 0);
    part(g, new THREE.CylinderGeometry(0.2, 0.24, 0.4, 12), std(0x8a929c, { metalness: 0.6 }), 0, 2.1, 0.4).rotation.x = Math.PI / 2;
    part(g, new THREE.BoxGeometry(0.3, 0.2, 0.2), std(0xffffff, { emissive: 0xffffff, emissiveIntensity: 0.4 }), 0.2, 2.48, 0);
  },
  mirror(g) { // tall and shiny, for admiring yourself
    part(g, new THREE.BoxGeometry(1.7, 3.1, 0.14), gold(), 0, 1.75, -0.2);
    part(g, new THREE.PlaneGeometry(1.4, 2.8), std(0xdfe9f2, { metalness: 1, roughness: 0.05 }), 0, 1.75, -0.12);
  },
  barrels(g) {
    const geo = new THREE.CylinderGeometry(0.42, 0.42, 1.1, 12);
    [[-0.45, 0, 0xc0271d], [0.45, 0.1, 0x2b6cff], [0, 0.75, 0xf2c53d]].forEach(([x, z, color]) => part(g, geo, std(color), x, 0.55, z));
  },
  weights(g) {
    for (const [y, r] of [[0.6, 0.42], [1.4, 0.34]]) {
      const bar = part(g, new THREE.CylinderGeometry(0.06, 0.06, 2, 8), std(0xc9cbd8, { metalness: 0.6 }), 0, y, 0);
      bar.rotation.z = Math.PI / 2;
      for (const s of [-1, 1]) part(g, new THREE.CylinderGeometry(r, r, 0.3, 14), std(0x1565d8), s * 0.75, y, 0).rotation.z = Math.PI / 2;
    }
    for (const s of [-1, 1]) part(g, new THREE.BoxGeometry(0.1, 1.7, 0.5), std(0x8a929c), s * 0.45, 0.85, -0.1);
  },
  tractor(g) { g.add(makeTractor()); g.userData.tips = g.children[g.children.length - 1]; g.scale.setScalar(0.72); },
  screen() {}, // (the big screen is hung on the wall; this keeps its corner of the room clear)
};
const SLOTS = [[-6.1, 0.35], [-4.3, -0.2], [4.3, -0.2], [6.1, 0.35]]; // [x, turn], left to right along the back wall

export function buildRoom(env, say) {
  const $ = (id) => document.getElementById(id);
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.35;
  scene.background = new THREE.Color(0x222222);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 200);
  let back = 17.5; // how far back the camera stands

  // ---------- Lights ----------
  const hemi = new THREE.HemisphereLight(0xffffff, 0x9a8a76, 1);
  const key = new THREE.DirectionalLight(0xfff4dd, 1.8);
  key.position.set(4, 9, 10);
  const night = new THREE.PointLight(0xffc878, 0, 20, 1.4); // a little lamp for nap time
  night.position.set(-5.2, 2.4, -1.6);
  const party = [0xff3fa8, 0x2fd4ff, 0xffd21f].map((color) => new THREE.PointLight(color, 0, 30, 1.2));
  scene.add(hemi, key, night, ...party);

  // ---------- The room itself (its colours change with the owner) ----------
  const floorMat = std(0xffffff, { roughness: 0.75 });
  const wallMat = std(0xffffff, { roughness: 0.9 });
  const sideMat = std(0xffffff, { roughness: 0.9 });
  const trimMat = std(0xffffff, { roughness: 0.4 });
  const floor = part(scene, new THREE.PlaneGeometry(W, D), floorMat, 0, 0, 0);
  floor.rotation.x = -Math.PI / 2;
  part(scene, new THREE.PlaneGeometry(W, HI), wallMat, 0, HI / 2, BACK);
  for (const s of [-1, 1]) part(scene, new THREE.PlaneGeometry(D, HI), sideMat, s * (W / 2), HI / 2, 0).rotation.y = -s * Math.PI / 2;
  part(scene, new THREE.BoxGeometry(W + 0.6, 0.6, 0.4), trimMat, 0, -0.3, D / 2 + 0.2); // the front edge, like a stage
  part(scene, new THREE.BoxGeometry(W + 0.6, 0.3, 0.5), trimMat, 0, HI + 0.15, BACK + 0.25);
  for (const s of [-1, 1]) part(scene, new THREE.BoxGeometry(0.3, HI + 0.6, 0.4), trimMat, s * (W / 2 + 0.15), HI / 2, D / 2 + 0.2);
  // Turntable
  const table = new THREE.Group();
  table.position.set(0, 0, 0.3);
  part(table, new THREE.CylinderGeometry(3.15, 3.3, TABLE - 0.04, 48), trimMat, 0, (TABLE - 0.04) / 2, 0);
  const top = part(table, new THREE.CylinderGeometry(2.95, 2.95, TABLE, 48), std(0xe9edf2, { roughness: 0.35, metalness: 0.2 }), 0, TABLE / 2, 0);
  for (let i = 0; i < 4; i++) part(top, new THREE.BoxGeometry(0.16, 0.012, 1.1), std(0x8a929c), Math.sin(i * Math.PI / 2) * 2.3, TABLE / 2, Math.cos(i * Math.PI / 2) * 2.3).rotation.y = i * Math.PI / 2;
  scene.add(table);
  const seat = new THREE.Group(); // the car sits here
  seat.position.set(0, TABLE, 0.3);
  seat.rotation.order = 'YXZ';
  scene.add(seat);

  // ---------- Disco ----------
  const ball = new THREE.Group();
  part(ball, new THREE.IcosahedronGeometry(0.75, 2), std(0xffffff, { metalness: 1, roughness: 0.12, flatShading: true, emissive: 0x555566 }), 0, 0, 0);
  part(ball, new THREE.CylinderGeometry(0.03, 0.03, 4, 6), std(0x8a929c), 0, 2.7, 0);
  ball.position.set(0, 9, 0.3);
  scene.add(ball);
  const tiles = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.42, 1.42), new THREE.MeshBasicMaterial(), 50);
  const m4 = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
  for (let i = 0; i < 50; i++) tiles.setMatrixAt(i, m4.setPosition(-6.75 + (i % 10) * 1.5, 0.012, -3 + Math.floor(i / 10) * 1.5));
  const spots = Array.from({ length: 14 }, (_, i) => part(scene, new THREE.CircleGeometry(0.3 + (i % 3) * 0.12, 16), new THREE.MeshBasicMaterial({ color: [0xff3fa8, 0x2fd4ff, 0xffd21f, 0x7ee03a, 0xffffff][i % 5], transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false }), 0, 0, BACK + 0.03));
  scene.add(tiles);
  const hue = new THREE.Color();
  let beat = -1;

  // ---------- Nap time ----------
  const sprite = (ch, size) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoji(ch), transparent: true, depthWrite: false })); s.scale.setScalar(size); scene.add(s); return s; };
  const zTex = canvasTex(128, 128, (c) => { c.font = 'italic 900 100px Arial Black, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 12; c.strokeStyle = '#2b3a78'; c.strokeText('Z', 64, 68); c.fillStyle = '#dfe9ff'; c.fillText('Z', 64, 68); });
  const zs = [0, 1, 2].map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: zTex, transparent: true, depthWrite: false })); scene.add(s); return s; });
  const moon = sprite('🌙', 1.8);
  moon.position.set(-4.6, 4.7, BACK + 0.4);
  const twinkles = [[-2.6, 5.2], [2.2, 4.9], [4.9, 5.3], [-6.3, 3.6], [6.2, 3.7]].map(([x, y]) => { const s = sprite('⭐', 0.6); s.position.set(x, y, BACK + 0.4); return s; });

  // ---------- Car wash ----------
  const bubbles = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe6f6ff, transparent: true, opacity: 0.6, roughness: 0.1 }), 40);
  scene.add(bubbles);
  const brushTex = canvasTex(64, 64, (c) => { c.fillStyle = '#2f8fe6'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#ffffff'; for (let i = -64; i < 64; i += 32) { c.beginPath(); c.moveTo(i, 64); c.lineTo(i + 16, 64); c.lineTo(i + 80, 0); c.lineTo(i + 64, 0); c.fill(); } });
  brushTex.wrapS = brushTex.wrapT = THREE.RepeatWrapping;
  brushTex.repeat.set(3, 1);
  const brushes = new THREE.Group();
  for (const s of [-1, 1]) {
    const b = part(brushes, new THREE.CylinderGeometry(0.6, 0.6, 3.2, 16), std(0xffffff, { map: brushTex, roughness: 0.9 }), 0, 1.8, s * 2);
    part(b, new THREE.CylinderGeometry(0.08, 0.08, 6, 6), std(0x8a929c), 0, 4.4, 0);
  }
  brushes.position.set(0, 9, 0.3);
  scene.add(brushes);
  const sparks = Array.from({ length: 8 }, () => sprite('✨', 0.9));

  // ---------- Confetti ----------
  const confetti = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.32), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), 110);
  scene.add(confetti);
  const bits = Array.from({ length: 110 }, (_, i) => ({ x: (Math.sin(i * 12.9898) * 43758.5453 % 1) * 7, z: (Math.sin(i * 78.233) * 12543.123 % 1) * 3, p: (i * 0.618) % 1, v: 2.2 + (i % 5) * 0.4 }));
  const spin4 = new THREE.Matrix4();
  const tumble = new THREE.Euler();

  // ---------- The big screen (trailers with a rolling road) ----------
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 144;
  const pen = cv.getContext('2d');
  const screenTex = new THREE.CanvasTexture(cv);
  screenTex.colorSpace = THREE.SRGBColorSpace;
  const screen = new THREE.Group();
  part(screen, new THREE.BoxGeometry(4.9, 2.9, 0.16), std(0x15161a), 0, 0, 0);
  part(screen, new THREE.PlaneGeometry(4.6, 2.6), new THREE.MeshBasicMaterial({ map: screenTex }), 0, 0, 0.09);
  screen.position.set(4.9, 3.5, BACK + 0.1);
  scene.add(screen);
  function drawScreen(S, on, t) {
    const [w, h] = [256, 144];
    const sky = pen.createLinearGradient(0, 0, 0, 70);
    sky.addColorStop(0, S.sky[0]); sky.addColorStop(1, S.sky[1]);
    pen.fillStyle = sky; pen.fillRect(0, 0, w, h);
    pen.fillStyle = S.road; pen.beginPath(); pen.moveTo(0, h); pen.lineTo(118, 70); pen.lineTo(138, 70); pen.lineTo(w, h); pen.fill();
    pen.fillStyle = S.line;
    for (let i = 0; i < 6; i++) { // dashes rushing towards you
      const p = ((i + (on ? t * 5 : 0)) % 6) / 6;
      const y = 70 + p * p * 74;
      const k = p * p;
      pen.fillRect(128 - 1 - k * 5, y, 2 + k * 10, 3 + k * 12);
      pen.fillRect(118 - k * 118, y, 2 + k * 3, 3 + k * 8); pen.fillRect(138 + k * 115, y, 2 + k * 3, 3 + k * 8);
    }
    pen.font = '900 26px Arial Black, Arial, sans-serif'; pen.textAlign = 'center';
    pen.fillText(on ? `${Math.round(180 + Math.sin(t * 1.3) * 18)} mph` : 'READY?', w / 2, 36);
    screenTex.needsUpdate = true;
  }

  // ---------- Who is in which trailer ----------
  const made = new Map(); // trailer id -> its floor, wall and things, made the first time you go in
  let T = null; // the trailer we are in
  let car = null;
  let fit = 1; // big cars are shrunk a little to fit on the turntable
  let half = 1; // half the car's width
  let mode = 'idle';
  let modeT = 0;
  let yaw = 0.7;
  let lit = 1;
  let shine = 0; // sparkles after a wash
  let snore = 0;
  let flashes = 0;
  let tips = null; // Mater's tractor
  let tip = 0;
  let eyes = null; // the car's open and closed eyes
  const box = new THREE.Box3();
  const v = new THREE.Vector3();

  function decorate(trailer) {
    if (!made.has(trailer.id)) {
      const g = new THREE.Group();
      trailer.things.forEach((name, i) => {
        const [x, turn] = SLOTS[trailer.things.length === 3 && i === 2 ? 3 : i];
        const o = new THREE.Group();
        THINGS[name](o, trailer);
        o.position.set(x, 0, BACK + 1.1);
        o.rotation.y = turn;
        if (o.userData.tips) g.userData.tips = o.userData.tips;
        g.add(o);
      });
      const flag = new THREE.Shape(); // little flags strung along the top of the wall
      flag.moveTo(-0.3, 0); flag.lineTo(0.3, 0); flag.lineTo(0, -0.62); flag.closePath();
      const flagGeo = new THREE.ShapeGeometry(flag);
      for (let i = 0; i < 20; i++) {
        const x = -7.1 + i * 0.75;
        part(g, flagGeo, new THREE.MeshBasicMaterial({ color: i % 2 ? trailer.trim : '#ffffff', side: THREE.DoubleSide }), x, 5.72 - Math.sin((i / 19) * Math.PI) * 0.35, BACK + 0.12);
      }
      made.set(trailer.id, { g, floor: floorTex(trailer.floor), wall: wallTex(trailer) });
    }
    for (const m of made.values()) scene.remove(m.g);
    const m = made.get(trailer.id);
    scene.add(m.g);
    tips = m.g.userData.tips || null;
    floorMat.map = m.floor;
    wallMat.map = m.wall;
    floorMat.needsUpdate = wallMat.needsUpdate = true;
    sideMat.color.set(trailer.wall).multiplyScalar(0.8);
    trimMat.color.set(trailer.trim);
    screen.visible = trailer.special.kind === 'run';
    if (screen.visible) drawScreen(trailer.special, false, 0);
  }

  function buttons() {
    const acts = $('room-acts');
    acts.innerHTML = '';
    for (const a of [...ACTS, { id: 'special', ...T.special }]) {
      const b = document.createElement('button');
      b.dataset.act = a.id;
      b.innerHTML = `<b>${a.icon}</b>${a.label}`;
      b.onclick = () => api.act(a.id);
      acts.appendChild(b);
    }
  }
  const flash = (color) => { // a camera flash over the whole picture
    const f = $('flash');
    f.style.background = color;
    f.classList.remove('go');
    f.getBoundingClientRect();
    f.classList.add('go');
    sfx.click();
  };

  // Change what is going on. Things that go on and on (the disco, a nap...) are stopped by pressing their button again.
  function set(next) {
    if (mode === 'sleep' && eyes) eyes.mesh.material.map = eyes.open;
    if (mode === 'special' && T.special.kind === 'run') { sfx.engine(-1); drawScreen(T.special, false, 0); }
    sfx.music(null);
    mode = next;
    modeT = 0;
    flashes = 0;
    const kind = next === 'special' ? T.special.kind : next;
    if (kind === 'dance') { sfx.music('disco'); say('💃 Disco time!'); sfx.speak('Disco time! Shake those wheels!'); }
    if (kind === 'sleep') { if (eyes) eyes.mesh.material.map = eyes.closed; sfx.music('lullaby'); say('😴 Shh... sleepy time'); sfx.speak('Good night. Sleep tight.'); snore = 2.5; }
    if (kind === 'wash') { say('🫧 Car wash!'); sfx.speak('Car wash! Scrub, scrub, scrub!'); sfx.splash(); }
    if (kind === 'spin') { say('🌀 Round and round!'); sfx.vroom(); }
    if (kind === 'flash') { say(`${T.special.icon} ${T.special.say}`); sfx.speak(T.special.say, T.id); }
    if (kind === 'party') { say(`${T.special.icon} ${T.special.label}`); sfx.fanfare(); sfx.cheer(); setTimeout(() => sfx.speak(T.special.say, T.id), 900); T.special.colors.forEach((c, i) => { for (let k = i; k < 110; k += T.special.colors.length) confetti.setColorAt(k, hue.set(c)); }); confetti.instanceColor.needsUpdate = true; }
    if (kind === 'run') { say(`${T.special.icon} ${T.special.label}`); sfx.vroom(); sfx.speak(T.special.say, T.id); }
    if (kind === 'tip') { say(`${T.special.icon} Shh... sneak up...`); }
    for (const b of $('room-acts').children) b.classList.toggle('on', b.dataset.act === mode);
  }

  const turnTo = (goal, dt, k = 4) => { yaw += Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw)) * Math.min(1, dt * k); };

  const api = {
    scene,
    camera,
    get inside() { return T; },
    fit(aspect) {
      camera.aspect = aspect;
      back = 17.5 * Math.max(1, 1.62 / aspect);
      camera.updateProjectionMatrix();
    },
    // Put the car in this trailer. me: the id of the car being driven (owners are welcomed home).
    enter(trailer, theCar, me) {
      T = trailer;
      car = theCar;
      decorate(T);
      scene.background.set(T.dark);
      if (car.userData.hitch) car.userData.hitch.visible = false; // Mack leaves his own trailer outside
      car.position.set(0, 0, 0);
      car.rotation.set(0, 0, 0);
      car.scale.setScalar(1);
      car.updateMatrixWorld(true);
      box.setFromObject(car);
      box.getSize(v);
      fit = Math.min(1, 7 / v.z, 4.2 / v.x, 4.2 / v.y); // (the size includes the car's shadow, which is longer than it is)
      half = (v.x * fit) / 2;
      box.getCenter(v);
      car.scale.setScalar(fit);
      car.position.set(-v.x * fit, 0, -v.z * fit);
      seat.add(car);
      const e = car.userData.eyes;
      if (e && !car.userData.sleepy) car.userData.sleepy = { mesh: e, open: e.material.map, closed: eyesTex('#000', '#' + new THREE.Color(car.userData.paint).getHexString(), false, 'closed') };
      eyes = car.userData.sleepy || null;
      mode = 'idle';
      yaw = 0.7;
      lit = 1;
      shine = tip = 0;
      buttons();
      set('idle');
      $('room-title').textContent = `${T.emoji} ${T.name}'s trailer`;
      say(`${T.emoji} ${T.name}'s trailer`);
      sfx.chime();
      setTimeout(() => { if (T === trailer && mode === 'idle') sfx.speak(me === T.id ? 'Home sweet home! This is my very own trailer.' : T.hello, T.id); }, 500);
    },
    // Take the car out again (main.js puts it back in the world).
    leave() {
      set('idle');
      seat.remove(car);
      seat.rotation.set(0, 0, 0);
      seat.scale.setScalar(1);
      if (car.userData.hitch) car.userData.hitch.visible = true;
      car.scale.setScalar(1);
      car.rotation.set(0, 0, 0);
      T = car = eyes = null;
    },
    act(id) { if (T) set(id === mode ? 'idle' : id); },
    // A tap on the picture: the car hops and honks.
    tap() {
      if (!T || mode === 'sleep') { if (T) set('idle'); return; } // a tap wakes a sleeping car
      sfx.honk();
      api.hop = 0.5;
    },
    hop: 0,
    update(t, dt) {
      if (!T) return;
      modeT += dt;
      const kind = mode === 'special' ? T.special.kind : mode;
      const dancing = kind === 'dance';
      const asleep = kind === 'sleep';
      const washing = kind === 'wash';
      const running = kind === 'run';

      // The car
      let y = Math.sin(t * 2) * 0.03 + 0.03;
      let roll = 0;
      let pitch = 0;
      let wheels = 0;
      let breathe = 1;
      if (kind === 'idle') turnTo(0.7 + Math.sin(t * 0.4) * 0.15, dt, 2.5);
      if (dancing) { y = Math.abs(Math.sin(modeT * Math.PI * 2)) * 0.5; roll = Math.sin(modeT * Math.PI * 2) * 0.1; yaw += dt * 2.4; wheels = Math.sin(modeT * 8) * 6; }
      if (asleep) {
        turnTo(0.7, dt);
        y = 0; roll = 0.04; breathe = 1 + Math.sin(t * 1.6) * 0.03;
        if ((snore -= dt) <= 0) { snore = 3.4; sfx.snore(); }
      }
      if (washing) {
        turnTo(Math.PI / 2, dt);
        roll = Math.sin(t * 23) * 0.012;
        if (Math.floor(modeT * 1.6) !== Math.floor((modeT - dt) * 1.6)) sfx.scrub();
        if (modeT > 6.5) { set('idle'); shine = 3; sfx.chime(); say('✨ Squeaky clean!'); sfx.speak('All done! Squeaky clean and shiny!'); }
      }
      if (kind === 'spin') { yaw += dt * 2; wheels = 3; }
      if (kind === 'flash') {
        turnTo(0.35, dt, 6);
        const up = Math.sin(Math.min(1, modeT / 1.7) * Math.PI);
        pitch = -0.3 * up; y = up * 0.25;
        if (flashes < 4 && modeT > 0.15 + flashes * 0.42) { flashes++; flash(T.special.color); }
        if (modeT > 2.6) set('idle');
      }
      if (kind === 'party') { y = Math.abs(Math.sin(modeT * 5)) * 0.4; yaw += dt * 1.3; if (modeT > 6) set('idle'); }
      if (running) { turnTo(Math.PI / 2, dt); wheels = 42; y = Math.sin(t * 31) * 0.012 + 0.02; roll = Math.sin(t * 2.2) * 0.05; sfx.engine(0.7 + Math.sin(t * 1.3) * 0.2); drawScreen(T.special, true, t); }
      if (kind === 'tip') {
        turnTo(-0.9, dt, 3); // creep round to face the tractor...
        if (flashes === 0 && modeT > 1.3) { flashes = 1; sfx.honk(); api.hop = 0.5; } // ...honk!
        if (flashes === 1 && modeT > 1.6) { flashes = 2; sfx.moo(); say('🚜 Moooo!'); setTimeout(() => sfx.speak(T.special.say, T.id), 900); }
        if (modeT > 5) set('idle');
      }
      tip += ((kind === 'tip' && modeT > 1.5 && modeT < 4.2 ? 1 : 0) - tip) * Math.min(1, dt * 6);
      if (tips) { tips.rotation.z = tip * Math.PI * 0.5; tips.position.y = tip * 0.9; }
      api.hop = Math.max(0, api.hop - dt);
      y += Math.sin((1 - api.hop / 0.5) * Math.PI) * (api.hop ? 0.7 : 0);
      seat.position.y = TABLE + y;
      seat.rotation.set(pitch, yaw, roll);
      seat.scale.set(1, breathe, 1);
      table.rotation.y = yaw;
      for (const w of car.userData.wheels) w.rotation.x += wheels * dt;
      if (car.userData.reel) car.userData.reel.rotation.x += dt * (dancing ? 6 : 0.6);

      // Lights
      const want = dancing ? 0.2 : asleep ? 0.1 : running ? T.special.dim : 1;
      lit += (want - lit) * Math.min(1, dt * 3);
      hemi.intensity = lit;
      hemi.color.set(asleep ? 0x7f95e6 : 0xffffff);
      key.intensity = 1.8 * lit;
      scene.environmentIntensity = 0.1 + 0.25 * lit;
      scene.background.set(T.dark).multiplyScalar(0.35 + 0.65 * lit);
      night.intensity += ((asleep ? 16 : 0) - night.intensity) * Math.min(1, dt * 3);

      // Disco: the ball comes down, coloured lights sweep round, the floor lights up in time with the beat
      ball.position.y += ((dancing ? 5.1 : 9) - ball.position.y) * Math.min(1, dt * 3);
      ball.rotation.y = t * 1.5;
      party.forEach((l, i) => {
        l.intensity = dancing ? 70 : 0;
        l.position.set(Math.sin(t * 1.7 + i * 2.1) * 5.5, 3.6, 1.5 + Math.cos(t * 1.7 + i * 2.1) * 2.5);
      });
      tiles.visible = dancing;
      const b = Math.floor(modeT * 4);
      if (dancing && b !== beat) {
        beat = b;
        for (let i = 0; i < 50; i++) tiles.setColorAt(i, hue.setHSL(((i * 0.37 + b * 0.21) % 1), 0.9, (i + b) % 3 ? 0.5 : 0.18));
        tiles.instanceColor.needsUpdate = true;
      }
      spots.forEach((s, i) => {
        s.visible = dancing;
        s.position.x = Math.sin(t * 0.9 + i * 1.7) * 7;
        s.position.y = 0.6 + ((i * 0.83 + t * 0.35) % 5);
      });

      // Nap: Zs float up from the car, the moon and the stars come out
      zs.forEach((z, i) => {
        const p = (t * 0.33 + i / 3) % 1;
        z.visible = asleep;
        z.position.set(0.6 + p * 1.8 + Math.sin(p * 7) * 0.2, 2.2 + p * 2.6, 0.9);
        z.scale.setScalar(0.4 + p * 0.7);
        z.material.opacity = Math.sin(p * Math.PI);
      });
      moon.visible = asleep;
      twinkles.forEach((s, i) => { s.visible = asleep; s.material.opacity = 0.6 + Math.sin(t * 3 + i * 2) * 0.4; });

      // Car wash: the brushes come down either side and scrub from nose to tail, in a cloud of bubbles
      brushes.position.y += ((washing ? 0 : 9) - brushes.position.y) * Math.min(1, dt * 4);
      brushes.position.x = Math.sin(modeT * 1.7) * 2.3;
      brushes.children.forEach((br, i) => { br.rotation.y += dt * 14 * (i ? 1 : -1); br.position.z = (i ? 1 : -1) * (half + 0.55); });
      bubbles.visible = washing;
      if (washing) {
        for (let i = 0; i < 40; i++) {
          const p = (modeT * (0.35 + (i % 5) * 0.06) + i * 0.137) % 1;
          const r = 0.12 + (i % 4) * 0.07;
          m4.makeScale(r, r, r).setPosition(Math.sin(i * 2.4) * 2.9, 0.3 + p * 4.2, 0.3 + Math.cos(i * 1.3) * 1.9 + Math.sin(p * 9 + i) * 0.2);
          bubbles.setMatrixAt(i, m4);
        }
        bubbles.instanceMatrix.needsUpdate = true;
      }
      shine = Math.max(0, shine - dt);
      sparks.forEach((s, i) => {
        s.visible = shine > 0;
        s.position.set(Math.sin(i * 2.3) * 2.2, 0.9 + ((i * 0.37) % 1) * 1.6, 0.6 + Math.cos(i * 1.9) * 1.6);
        s.scale.setScalar(Math.max(0.01, Math.sin(t * 7 + i * 1.3) * 0.5 + 0.6));
      });

      // Confetti
      confetti.visible = kind === 'party';
      if (confetti.visible) {
        bits.forEach((c, i) => {
          const fall = (c.p * 9 + modeT * c.v) % 9;
          spin4.makeRotationFromEuler(tumble.set(modeT * 5 + i, modeT * 3 + i * 2, 0));
          spin4.setPosition(c.x + Math.sin(modeT * 2 + i) * 0.3, 8.2 - fall, c.z + 0.3);
          confetti.setMatrixAt(i, spin4);
        });
        confetti.instanceMatrix.needsUpdate = true;
      }

      // Camera: stands back and drifts gently from side to side
      camera.position.set(Math.sin(t * 0.25) * 1.1, 4.4, back);
      camera.lookAt(0, 2.5, 0);
    },
  };
  return api;
}
