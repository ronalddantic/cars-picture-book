// Extra detail for Radiator Springs: doors, windows, signs and neon on the shops, three more places
// (Sarge's hut, Fillmore's dome and Lizzie's curio shop), sidewalks and road paint, and the Radiator Cap,
// the big rock that looks down on the town. The plain buildings themselves are put up in world.js.
import * as THREE from 'three';
import { canvasTex } from './cars.js';
import { makeButte } from './falls.js';

export const CAP = { x: 60, z: -325, r: 68 }; // the Radiator Cap, just past the north edge of the map

// ctx: helpers from buildWorld (see world.js). neon: materials that glow brighter at night.
export function buildTown(scene, { colliders, mat, label, flat, box, put, building, windowGlow, neon }) {
  const glow = (color) => {
    const m = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.5 });
    neon.push(m);
    return m;
  };
  const part = (geo, material, x, y, z) => put(new THREE.Mesh(geo, material), x, y, z);
  const pane = (w, h, d, x, y, z) => part(new THREE.BoxGeometry(w, h, d), windowGlow, x, y, z); // a window, lit at night
  // A painted sign. face: 1 looks south (for the north side of the street), -1 looks north.
  const sign = (text, w, h, x, y, z, face, { bg = '#fffaf0', fg = '#223', font = 'Arial Black, Arial, sans-serif', edge = fg } = {}) => {
    const tex = canvasTex(512, Math.round((512 * h) / w), (c, cw, ch) => {
      c.fillStyle = bg; c.fillRect(0, 0, cw, ch);
      c.lineWidth = 10; c.strokeStyle = edge; c.strokeRect(5, 5, cw - 10, ch - 10);
      c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle';
      let size = ch * 0.62;
      do { c.font = `900 ${size}px ${font}`; size -= 3; } while (c.measureText(text).width > cw - 44 && size > 12);
      c.fillText(text, cw / 2, ch / 2 + 3);
    });
    const m = part(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }), x, y, z);
    if (face < 0) m.rotation.y = Math.PI;
    return m;
  };
  const post = (x, z, h, color = 0x555a60, w = 0.4) => { colliders.push({ x, z, r: w * 0.5 + 0.4 }); return box(w, h, w, color, x, z); };
  const barrel = new THREE.CylinderGeometry(0.6, 0.6, 1.5, 12);
  const barrels = (list) => list.forEach(([x, z, color]) => { part(barrel, mat(color, { roughness: 0.6 }), x, 0.75, z); colliders.push({ x, z, r: 0.8 }); });
  const tyre = new THREE.TorusGeometry(0.75, 0.34, 7, 14);
  tyre.rotateX(Math.PI / 2);
  const tyres = (x, z, n) => { for (let i = 0; i < n; i++) part(tyre, mat(0x1c1c20, { roughness: 0.9 }), x + (i % 2) * 0.12, 0.34 + i * 0.66, z); colliders.push({ x, z, r: 1.2 }); };

  // ---------- The street ----------
  const walk = 0xd8cdb8;
  flat(170, 3.2, walk, -5, -9.6, 0.07); // sidewalks, both sides of main street
  flat(73, 3.2, walk, -46.5, 9.6, 0.07);
  flat(72, 3.2, walk, 46, 9.6, 0.07);
  for (let i = 0; i < 6; i++) { // zebra crossings either side of the crossroads
    flat(1.3, 6, 0xf5f0e6, -16, -5.75 + i * 2.3, 0.12).rotation.z = Math.PI / 2;
    flat(1.3, 6, 0xf5f0e6, 15, -5.75 + i * 2.3, 0.12).rotation.z = Math.PI / 2;
  }
  const shield = canvasTex(256, 256, (c) => { // the Route 66 sign, painted on the road
    c.fillStyle = '#fffaf0'; c.strokeStyle = '#fffaf0'; c.lineWidth = 12; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(38, 40); c.quadraticCurveTo(128, 8, 218, 40); c.quadraticCurveTo(236, 150, 128, 244); c.quadraticCurveTo(20, 150, 38, 40); c.closePath(); c.stroke();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 30px Arial Black, Arial, sans-serif'; c.fillText('ROUTE', 128, 72);
    c.font = '900 96px Arial Black, Arial, sans-serif'; c.fillText('66', 128, 148);
  });
  for (const x of [-64, 58]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: shield, transparent: true, roughness: 1 }));
    m.rotation.x = -Math.PI / 2;
    m.rotation.z = Math.PI / 2; // read it as you drive in from the east
    put(m, x, 0.13, 0);
  }

  // ---------- Flo's V8 Café: a ring of windows, a canopy with gas pumps, and the tall V8 sign ----------
  part(new THREE.CylinderGeometry(9.06, 9.06, 1.7, 24), windowGlow, -32, 3, -26);
  part(new THREE.TorusGeometry(11.5, 0.22, 6, 40), glow(0xff5fa2), -32, 5.75, -26).rotation.x = Math.PI / 2; // neon round the roof
  box(15, 0.5, 6.4, 0x3fb8b0, -32, -12.4, 5.3);
  box(15.3, 0.26, 6.7, 0xf25c8a, -32, -12.4, 5.72);
  part(new THREE.BoxGeometry(15.4, 0.14, 0.14), glow(0xff5fa2), -32, 5.05, -9.15);
  for (const x of [-38.6, -25.4]) {
    post(x, -12.4, 5.1, 0xf5f0e6, 0.5);
    box(0.9, 2.1, 0.7, 0xe0342b, x + (x < -32 ? 1.6 : -1.6), -10.2); // gas pump
    box(1, 0.5, 0.8, 0xf5f0e6, x + (x < -32 ? 1.6 : -1.6), -10.2, 2.3);
    colliders.push({ x: x + (x < -32 ? 1.6 : -1.6), z: -10.2, r: 0.8 });
  }
  post(-20.5, -15, 10, 0x8a8f98, 0.5);
  part(new THREE.CylinderGeometry(2.6, 2.6, 0.5, 24), glow(0x35d0c8), -20.5, 11.6, -15).rotation.x = Math.PI / 2;
  for (const face of [1, -1]) {
    const tex = canvasTex(128, 128, (c) => {
      c.fillStyle = '#12303a'; c.beginPath(); c.arc(64, 64, 62, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff7ab0'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = 'italic 900 70px Arial Black, Arial, sans-serif'; c.fillText('V8', 64, 68);
    });
    const m = part(new THREE.CircleGeometry(2.35, 24), new THREE.MeshBasicMaterial({ map: tex }), -20.5, 11.6, -15 + face * 0.27);
    if (face < 0) m.rotation.y = Math.PI;
  }

  // ---------- Luigi's Casa Della Tires: door, windows, a striped awning in the colours of Italy ----------
  box(3.2, 4.2, 0.3, 0x2e8b3d, 8, -20.9, 2.1);
  for (const dx of [-4.6, 4.6]) { box(3, 2.6, 0.3, 0xfffaf0, 8 + dx, -20.9, 2.9); pane(2.4, 2, 0.4, 8 + dx, 2.9, -20.88); }
  [0x2e8b3d, 0xfffaf0, 0xd81e1e].forEach((color, i) => {
    const a = box(4.7, 0.25, 2.6, color, 3.3 + i * 4.7, -19.8, 4.75);
    a.rotation.x = 0.28;
  });
  sign("Luigi's Casa Della Tires", 12.5, 1.7, 8, 6.9, -20.95, 1, { bg: '#2e8b3d', fg: '#fffaf0', font: 'Georgia, serif' });
  tyres(13.4, -19.6, 3);
  tyres(1.2, -19.2, 2);

  // ---------- Ramone's House of Body Art: flames, a big garage door and tail fins ----------
  const fire = canvasTex(512, 128, (c, w, h) => {
    for (const [color, top] of [['#ff7a1f', 0.05], ['#ffd21f', 0.4]]) {
      c.fillStyle = color;
      c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w; x += 32) { c.quadraticCurveTo(x + 4, h * (top + 0.25), x + 16, h * top + (x % 64 ? 14 : 0)); c.quadraticCurveTo(x + 30, h * (top + 0.3), x + 32, h); }
      c.closePath(); c.fill();
    }
  });
  for (const dx of [-4.75, 4.75]) part(new THREE.PlaneGeometry(4.3, 2.6), new THREE.MeshStandardMaterial({ map: fire, transparent: true, roughness: 0.6 }), 46 + dx, 1.35, -20.96);
  box(5, 3.5, 0.3, 0x3a2a66, 46, -20.9, 1.75);
  for (let i = 0; i < 4; i++) box(4.6, 0.12, 0.34, 0x8a6fd0, 46, -20.9, 0.6 + i * 0.8); // slats of the roll-up door
  for (const dx of [-5.2, 5.2]) pane(2.2, 1.1, 0.4, 46 + dx, 5.15, -20.88);
  for (const dx of [-5.6, 5.6]) { // tail fins on the roof
    const f = box(0.5, 2.6, 6, 0xffd21f, 46 + dx, -27, 7);
    f.rotation.x = -0.35;
  }
  sign('House of Body Art', 8, 1.2, 46, 4.25, -20.75, 1, { bg: '#ffd21f', fg: '#5a2f9a', font: 'Georgia, serif' });

  // ---------- Fire station: upstairs windows, white trim and a bell tower ----------
  box(12.5, 0.6, 10.5, 0xf2e6c4, -66, -26, 8.2);
  for (const dx of [-3.3, 3.3]) { box(2.5, 2.2, 0.3, 0xf2e6c4, -66 + dx, -20.9, 6.3); pane(2, 1.7, 0.4, -66 + dx, 6.3, -20.88); }
  box(3, 3.4, 3, 0xb5402f, -66, -27, 10.1);
  const bellRoof = part(new THREE.ConeGeometry(2.7, 2.2, 4), mat(0x4a2a22), -66, 12.9, -27);
  bellRoof.rotation.y = Math.PI / 4;
  part(new THREE.SphereGeometry(0.7, 10, 8), mat(0xffc81f, { metalness: 0.7, roughness: 0.3 }), -66, 10.3, -25.3);

  // ---------- Lizzie's Radiator Springs Curios: a little wooden shop covered in signs ----------
  building(10, 4.6, 7, 0xb58a5a, -50, -28);
  box(11.4, 0.4, 9.6, 0x7a4a2a, -50, -27.4, 4.9); // roof, hanging over the porch
  for (const dx of [-5, 5]) box(0.35, 4.7, 0.35, 0x7a4a2a, -50 + dx, -23.1);
  box(2.4, 3.4, 0.3, 0x5a3a22, -50, -24.4, 1.7);
  const stickers = canvasTex(512, 256, (c, w, h) => {
    const bits = [['CURIOS', '#c0271d', 20, 16, 200, 62], ['66', '#223', 236, 12, 76, 76], ['MAPS', '#2e8b3d', 330, 20, 160, 52], ['SOUVENIRS', '#1e88c8', 16, 100, 250, 52], ['BUMPER STICKERS', '#8a4fd1', 16, 172, 330, 60], ['HATS', '#f29a1f', 286, 96, 110, 56], ['OPEN', '#d81e1e', 410, 92, 90, 60], ['POSTCARDS', '#3a6a94', 360, 172, 140, 60]];
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (const [text, color, x, y, bw, bh] of bits) {
      c.fillStyle = '#fffaf0'; c.fillRect(x, y, bw, bh);
      c.strokeStyle = color; c.lineWidth = 6; c.strokeRect(x + 3, y + 3, bw - 6, bh - 6);
      c.fillStyle = color;
      let size = bh * 0.6;
      do { c.font = `900 ${size}px Arial Black, Arial, sans-serif`; size -= 2; } while (c.measureText(text).width > bw - 18);
      c.fillText(text, x + bw / 2, y + bh / 2 + 2);
    }
  });
  for (const dx of [-3.1, 3.1]) part(new THREE.PlaneGeometry(3.5, 2.6), new THREE.MeshStandardMaterial({ map: stickers, transparent: true, roughness: 0.9 }), -50 + dx, 2.3, -24.46);
  put(label('Radiator Springs Curios', '#b5532a', '#fff', 15), -50, 8, -28);

  // ---------- Cozy Cone Motel: the big office cone, a sign by the road and a row of little cones ----------
  part(new THREE.ConeGeometry(6, 14, 20), mat(0xff7a1a), -66, 7, 34);
  part(new THREE.CylinderGeometry(3.7, 4.4, 1.6, 20), mat(0xffffff), -66, 5.4, 34);
  part(new THREE.CylinderGeometry(6.6, 6.6, 0.5, 20), mat(0xf5f0e6), -66, 0.25, 34);
  box(2.6, 3.4, 0.3, 0x5a3a22, -66, 28.4, 1.7);
  pane(1.6, 1.4, 0.3, -62.6, 3, 29.4);
  colliders.push({ x: -66, z: 34, r: 6.3 });
  sign('Office', 3.4, 0.9, -66, 4, 28.2, -1, { bg: '#fffaf0', fg: '#ff7a1a' });
  for (const x of [-42, -30]) post(x, 16.5, 8.4, 0xf5f0e6, 0.45);
  for (const face of [1, -1]) sign('Cozy Cone Motel', 11.4, 2.6, -36, 7.4, 16.5 + face * 0.2, face, { bg: '#ff7a1a', fg: '#fffaf0', edge: '#fffaf0', font: 'Georgia, serif' });
  part(new THREE.BoxGeometry(12, 0.16, 0.5), glow(0xffb347), -36, 8.85, 16.5);
  part(new THREE.BoxGeometry(12, 0.16, 0.5), glow(0xffb347), -36, 5.95, 16.5);
  const coneXs = [];
  for (let x = -56; x <= -16; x += 4) if (Math.abs(x + 36) > 2) coneXs.push(x);
  const cones = new THREE.InstancedMesh(new THREE.ConeGeometry(0.42, 1.1, 10), mat(0xff7a1a), coneXs.length * 2);
  const m4 = new THREE.Matrix4();
  coneXs.forEach((x, i) => { m4.makeTranslation(x, 0.55, 12.6); cones.setMatrixAt(i * 2, m4); m4.makeTranslation(x, 0.55, 21); cones.setMatrixAt(i * 2 + 1, m4); });
  scene.add(cones);

  // ---------- Mater's Towing and Salvage: a sign, a junk fence, tires and old barrels ----------
  for (const x of [37.5, 46.5]) post(x, 22.5, 6.2, 0x6b4a2e, 0.4);
  for (const face of [1, -1]) sign('Tow Mater · Towing & Salvage', 10, 1.9, 42, 5.6, 22.5 + face * 0.18, face, { bg: '#e8d9b0', fg: '#6b4a2e', font: 'Georgia, serif' });
  [0x8a6a48, 0x6f8a94, 0x9a5a3a, 0x8a8f98, 0x7a6a48].forEach((color, i) => box(2.6, 2.6 + (i % 2) * 0.6, 0.3, color, 35.6 + i * 2.7, 35.4)); // patchwork fence behind the shed
  tyres(49.6, 27, 4);
  tyres(51.4, 29.4, 2);
  barrels([[35, 26.6, 0xc0271d], [33.6, 28.2, 0x2b6cff], [35.2, 29.4, 0xf2c53d]]);
  box(3.2, 2.4, 0.3, 0x4a3a2a, 42, 25.9, 1.2);

  // ---------- Doc's place: the name of his clinic over the garage door ----------
  sign('Ornament Valley Mechanical Clinic', 13, 1.2, -112, 5.5, 28.42, -1, { bg: '#1f3a7a', fg: '#ffd21f', edge: '#ffd21f', font: 'Georgia, serif' });
  for (const dx of [-5.6, 5.6]) pane(2, 1.8, 0.3, -112 + dx, 3.4, 28.45);

  // ---------- Sarge's Surplus Hut: a round-roofed army hut with a tidy lawn and a flag ----------
  flat(15, 9, 0x6cbf52, 22, 24.5, 0.06);
  const hut = part(new THREE.CylinderGeometry(5.2, 5.2, 11, 20), mat(0x5f7a45), 22, 0, 34);
  hut.rotation.x = Math.PI / 2;
  for (let i = 0; i < 5; i++) part(new THREE.TorusGeometry(5.24, 0.12, 5, 24, Math.PI), mat(0x4d6638), 22, 0, 29.6 + i * 2.2); // ribs of the tin roof
  colliders.push({ x: 22, z: 31.5, r: 5.4 }, { x: 22, z: 36.5, r: 5.4 });
  box(2.6, 3.2, 0.3, 0x3d5230, 22, 28.4, 1.6);
  for (const dx of [-3, 3]) pane(1.3, 1.1, 0.3, 22 + dx, 2.2, 28.42);
  sign("Sarge's Surplus Hut", 6.4, 0.95, 22, 3.95, 28.38, -1, { bg: '#3d5230', fg: '#f2e6c4', edge: '#f2e6c4' });
  post(29.6, 24, 9.5, 0xd9dde2, 0.22);
  const stripes = canvasTex(96, 64, (c) => {
    for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#fffaf0' : '#c0271d'; c.fillRect(0, i * 9.2, 96, 9.2); }
    c.fillStyle = '#1f3a7a'; c.fillRect(0, 0, 40, 34);
  });
  const flag = part(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshStandardMaterial({ map: stripes, side: THREE.DoubleSide, roughness: 0.9 }), 31.3, 8.4, 24);
  flag.userData.noShadow = true;
  put(label("Sarge's Hut", '#3d5230', '#fff', 11), 22, 9, 34);

  // ---------- Fillmore's Taste-In: a tie-dye dome with barrels of organic fuel ----------
  const tieDye = canvasTex(256, 256, (c, w, h) => {
    const colors = ['#ff5fa2', '#ffd21f', '#7ee03a', '#2fd4ff', '#8a4fd1', '#ff7a1f'];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const g = c.createRadialGradient(x * 32 + 16, y * 32 + 16, 2, x * 32 + 16, y * 32 + 16, 26);
      g.addColorStop(0, colors[(x + y * 3) % 6]); g.addColorStop(0.55, colors[(x * 2 + y + 2) % 6]); g.addColorStop(1, colors[(x + y + 4) % 6]);
      c.fillStyle = g; c.fillRect(x * 32, y * 32, 32, 32);
    }
  });
  part(new THREE.IcosahedronGeometry(6.4, 1), new THREE.MeshStandardMaterial({ map: tieDye, flatShading: true, roughness: 0.8 }), 74, 0, 33);
  colliders.push({ x: 74, z: 33, r: 6.6 });
  box(2.4, 3.2, 0.4, 0x5a3a22, 74, 26.75, 1.6);
  barrels([[66.4, 29, 0x7ee03a], [65.4, 30.8, 0xff5fa2], [67, 31.4, 0x2fd4ff], [81.6, 29.2, 0xffd21f]]);
  put(label("Fillmore's Taste-In", '#8a4fd1', '#ffd21f', 14), 74, 9.6, 33);

  // ---------- The Radiator Cap ----------
  // The big rock behind the town, shaped like the cap of a car radiator, with the town's letters on its side.
  {
    const C = CAP;
    const turn = Math.PI / 10; // a flat face looks south, towards the town
    put(makeButte(C.r, C.r, 56, { sides: 10, taper: 0.76, turn }), C.x, 0, C.z);
    put(makeButte(46, 46, 30, { sides: 10, taper: 0.8, turn }), C.x, 56, C.z);
    const rock = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, flatShading: true });
    part(new THREE.CylinderGeometry(15, 19, 12, 10), rock(0xa94e2b), C.x, 92, C.z); // the neck
    part(new THREE.CylinderGeometry(27, 27, 9, 16), rock(0xc96a3a), C.x, 102.5, C.z); // the cap, with grips all round its edge
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      part(new THREE.CylinderGeometry(3.4, 3.4, 9, 6), rock(0xb5532a), C.x + Math.sin(a) * 27, 102.5, C.z + Math.cos(a) * 27);
    }
    part(new THREE.CylinderGeometry(9, 12, 7, 10), rock(0xe3a56b), C.x, 110.5, C.z); // the knob on top
    const letters = canvasTex(256, 128, (c) => {
      c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = '900 120px Arial Black, Arial, sans-serif'; c.fillText('RS', 128, 70);
    });
    const face = 46 * Math.cos(Math.PI / 10); // how far out the flat face of the upper tier is at its foot
    const lean = (face * (1 - 0.8)) / 30; // and how much it leans back
    const rs = part(new THREE.PlaneGeometry(34, 17), new THREE.MeshStandardMaterial({ map: letters, transparent: true, roughness: 1 }), C.x, 71, C.z + face - lean * 15 + 0.8);
    rs.rotation.x = -Math.atan(lean);
    put(label('Radiator Cap', '#8a4a22', '#fff', 26), C.x, 20, C.z + C.r + 6);
  }
}
