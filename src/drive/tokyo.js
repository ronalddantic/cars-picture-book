// Tokyo, from Cars 2: a neon city of criss-crossing streets, with a highway up on legs that flies over them
// and a tunnel that dives under them. A car can be on the highway, on the street or in the tunnel at the very
// same spot, so how high the ground is depends on how high the car already is (see tokyoHeight).
// The Tokyo Grand Prix is a race round all three (see CIRCUIT and TOKYO_GP).
import * as THREE from 'three';
import { canvasTex } from './cars.js';

export const TOKYO = { x: 300, z: -175, road: 345 }; // road: x of the road down to the speedway
// The streets, all 12 wide: three run west-east (these are their z) and five run north-south (their x).
export const ACROSS = [-207, -175, -143];
export const DOWN = [190, 255, 300, 345, 410];
const ST = 6; // half a street
const GRID = { x0: DOWN[0] - ST, x1: DOWN[4] + ST, z0: ACROSS[0] - ST, z1: ACROSS[2] + ST };
// The highway: from x[0] to x[1] it goes up, from x[1] to x[2] it is high up on legs, from x[2] to x[3] it comes down.
export const HIGHWAY = { z: -191, half: 6, top: 6.5, under: 5.7, x: [200, 244, 356, 400], legs: [270, 285, 315, 330] };
// The tunnel: from x[0] to x[1] it goes down in an open cutting, from x[1] to x[2] it is under the ground, then up again.
export const TUNNEL = { z: -159, half: 6, deep: -5.5, roof: -0.3, x: [200, 230, 370, 400] };
// The open cuttings at both ends of the tunnel are holes in the ground: [x0, x1, z0, z1].
export const HOLES = [[TUNNEL.x[0], TUNNEL.x[1]], [TUNNEL.x[2], TUNNEL.x[3]]].map(([a, b]) => [a, b, TUNNEL.z - TUNNEL.half - 0.5, TUNNEL.z + TUNNEL.half + 0.5]);
// All of the city is paved.
export const CITY = { x0: 178, x1: 422, z0: -248, z1: -108 };
export const inCity = (x, z, margin = 0) => x > CITY.x0 - margin && x < CITY.x1 + margin && z > CITY.z0 - margin && z < CITY.z1 + margin;

// Height along a ramp-flat-ramp: x0..x1 goes from 0 to top, x1..x2 stays at top, x2..x3 goes back to 0.
const profile = (x, [a, b, c, d], top) => (x < b ? (top * (x - a)) / (b - a) : x > c ? (top * (d - x)) / (d - c) : top);

// How high the ground is here for a car that is now at height y, or null when not on the highway or the tunnel.
export function tokyoHeight(x, z, y = 0) {
  const H = HIGHWAY;
  if (Math.abs(z - H.z) <= H.half && x > H.x[0] && x < H.x[3]) {
    if (x <= H.x[1] || x >= H.x[2]) return profile(x, H.x, H.top); // the ramps are solid all the way down
    return y > H.top - 1.5 ? H.top : 0; // up on the deck, or on the street underneath it
  }
  const T = TUNNEL;
  if (Math.abs(z - T.z) <= T.half && x > T.x[0] && x < T.x[3]) {
    if (x <= T.x[1] || x >= T.x[2]) return profile(x, T.x, T.deep); // the open cuttings
    return y < T.deep + 2.5 ? T.deep : 0; // down in the tunnel, or on the street over it
  }
  return null;
}
// The underside of whatever is over a car at height y (the highway deck, the tunnel roof), or null for open sky.
export function ceilingAt(x, z, y) {
  const H = HIGHWAY;
  if (y < H.under && Math.abs(z - H.z) <= H.half + 1 && x > H.x[1] && x < H.x[2]) return H.under;
  const T = TUNNEL;
  if (y < -1 && Math.abs(z - T.z) <= T.half + 1 && x > T.x[1] - 1 && x < T.x[2] + 1) return T.roof;
  return null;
}
// Down in the tunnel or its cuttings (the camera keeps between the walls there).
export const inTunnel = (x, z, y) => y < -0.8 && Math.abs(z - TUNNEL.z) < TUNNEL.half + 1 && x > TUNNEL.x[0] && x < TUNNEL.x[3];

// ---------- The Tokyo Grand Prix ----------
// The middle of the circuit: the start line, then every corner in order. Corners are rounded off by themselves.
// It is all right-hand turns, and crosses itself three ways: the middle street goes under the highway and over
// the tunnel, and the west street is driven twice.
const CIRCUIT = [
  [230, -143], // the start line, on the south street, facing west
  [190, -143], [190, -191], // north up the west street
  [410, -191], // east along the highway, up over the city
  [410, -159], // south down the east street
  [190, -159], // west through the tunnel, under the city
  [190, -207], // north up the west street again
  [300, -207], // east along the north street
  [300, -143], // south down the middle street: under the highway, over the crossroads, over the tunnel
];
const BEND = 12; // how round the corners are
const mids = (() => {
  const n = CIRCUIT.length;
  const pts = [];
  CIRCUIT.forEach(([px, pz], i) => {
    const [ax, az] = CIRCUIT[(i + n - 1) % n];
    const [bx, bz] = CIRCUIT[(i + 1) % n];
    const ul = Math.hypot(px - ax, pz - az);
    const vl = Math.hypot(bx - px, bz - pz);
    const [ux, uz, vx, vz] = [(px - ax) / ul, (pz - az) / ul, (bx - px) / vl, (bz - pz) / vl];
    if (Math.abs(ux * vz - uz * vx) < 0.01) { pts.push([px, pz]); return; } // straight on
    const A = [px - ux * BEND, pz - uz * BEND];
    const B = [px + vx * BEND, pz + vz * BEND];
    for (let k = 0; k <= 8; k++) { // a curve from A to B, pulled towards the corner
      const t = k / 8;
      pts.push([(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * px + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * pz + t * t * B[1]]);
    }
  });
  // Even steps of about 2 all the way round
  const cum = [0];
  for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1]; const b = pts[i % pts.length]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const total = cum[pts.length];
  const N = Math.round(total / 2);
  const out = [];
  for (let i = 0, j = 0; i < N; i++) {
    const s = (i / N) * total;
    while (cum[j + 1] < s) j++;
    const a = pts[j];
    const b = pts[(j + 1) % pts.length];
    const k = (s - cum[j]) / (cum[j + 1] - cum[j] || 1);
    out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
  }
  return out;
})();

// One lane of the circuit, `side` units to the right of the middle. at(s) gives the spot and heading s units
// round from the start line; yAt(s) how high the road is there (up on the highway, down in the tunnel).
export function circuitLane(side = 0) {
  const n = mids.length;
  const pts = mids.map(([x, z], i) => {
    const a = mids[(i + n - 1) % n];
    const b = mids[(i + 1) % n];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x - ((b[1] - a[1]) / len) * side, z + ((b[0] - a[0]) / len) * side];
  });
  const starts = [0];
  for (let i = 1; i <= n; i++) starts.push(starts[i - 1] + Math.hypot(pts[i % n][0] - pts[i - 1][0], pts[i % n][1] - pts[i - 1][1]));
  const len = starts[n];
  const ys = [];
  let y = 0;
  for (const [x, z] of pts) ys.push((y = tokyoHeight(x, z, y) ?? 0)); // drive round once to see which level each bit is on
  const find = (s) => {
    s = ((s % len) + len) % len;
    let lo = 0;
    let hi = n - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= s) lo = m; else hi = m - 1; }
    return [lo, (lo + 1) % n, (s - starts[lo]) / (starts[lo + 1] - starts[lo] || 1)];
  };
  return {
    len,
    at(s) {
      const [i, j, k] = find(s);
      const a = pts[i];
      const b = pts[j];
      return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
    },
    yAt(s) {
      const [i, j, k] = find(s);
      return ys[i] + (ys[j] - ys[i]) * k;
    },
  };
}

// The race. Laps, the podium and the racers work like at the speedways (see npcs.js); the player drives
// through the gates in order, and crossing the start line after the last one is a lap (see main.js).
export const TOKYO_GP = {
  name: 'Tokyo Grand Prix', place: 'tokyo',
  laps: 2, // it is a long way round
  pace: 0.85, // the racers go a little slower than on a speedway: there are lots of corners
  L: 0, // the start line is at the start of each lane
  line: CIRCUIT[0][0], // x of the start line
  start: { x: CIRCUIT[0][0] + 6, z: CIRCUIT[0][1] - 4.2, h: -Math.PI / 2 }, // the player's spot on the grid
  lanes: [-4.2, -1.4], // where the World Grand Prix racers drive
  visitor: 1.4, // and the lane for Lightning and Francesco, who come over for the race
  podium: { x: 300, z: -123, steps: [[0, 2.4], [-8, 1.6], [8, 1.0]] },
  gates: [
    { x: 300, z: HIGHWAY.z, y: HIGHWAY.top, say: '🛣️ Up on the highway!' },
    { x: 300, z: TUNNEL.z, y: TUNNEL.deep, say: '🚇 Into the tunnel!' },
    { x: 300, z: ACROSS[1], y: 0, say: '🚦 Criss-cross!' },
    { x: CIRCUIT[0][0], z: CIRCUIT[0][1], y: 0, finish: true },
  ],
};

// ---------- Building it ----------
// ctx: helpers from buildWorld (see world.js)
export function buildTokyo(scene, { colliders, mat, label, flat, box, put, building, rail, podium }) {
  const K = TOKYO;
  const H = HIGHWAY;
  const T = TUNNEL;
  const m4 = new THREE.Matrix4();
  const glowMats = new Map();
  const glow = (color) => glowMats.get(color) || glowMats.set(color, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.9 })).get(color);
  const neon = (w, h, d, color, x, z, y) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), glow(color)), x, y, z);
  const glows = [0xff3fa8, 0x2fd4ff, 0xffd21f, 0x7ee03a, 0xff7a1f];
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');
  // A glowing sign: text on a dark board with a bright edge. Faces south (+z) unless turned.
  const sign = (text, w, h, color, x, y, z, turn = 0) => {
    const tex = canvasTex(256, Math.round((256 * h) / w), (c, cw, ch) => {
      c.fillStyle = '#14162a'; c.fillRect(0, 0, cw, ch);
      c.strokeStyle = hex(color); c.lineWidth = 10; c.strokeRect(5, 5, cw - 10, ch - 10);
      c.fillStyle = c.strokeStyle; c.textAlign = 'center'; c.textBaseline = 'middle';
      let size = ch * 0.62;
      do { c.font = `900 ${size}px Arial Black, "Hiragino Sans", sans-serif`; size -= 3; } while (c.measureText(text).width > cw - 30 && size > 10);
      c.fillText(text, cw / 2, ch / 2 + 3);
    });
    const m = put(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })), x, y, z);
    m.rotation.y = turn;
    return m;
  };
  // A slanted bar from (x0, y0) to (x1, y1) along the x direction, at z.
  const slant = (x0, y0, x1, y1, z, h, d, material) => {
    const m = put(new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x1 - x0, y1 - y0), h, d), material), (x0 + x1) / 2, (y0 + y1) / 2, z);
    m.rotation.z = Math.atan2(y1 - y0, x1 - x0);
    return m;
  };

  // ---------- Paving and streets ----------
  const pave = new THREE.Shape();
  pave.moveTo(CITY.x0, -CITY.z1); pave.lineTo(CITY.x1, -CITY.z1); pave.lineTo(CITY.x1, -CITY.z0); pave.lineTo(CITY.x0, -CITY.z0); pave.closePath();
  for (const [x0, x1, z0, z1] of HOLES) { // (a shape is drawn in x, -z: it is laid flat afterwards)
    const hole = new THREE.Path();
    hole.moveTo(x0, -z1); hole.lineTo(x0, -z0); hole.lineTo(x1, -z0); hole.lineTo(x1, -z1); hole.closePath();
    pave.holes.push(hole);
  }
  const paving = new THREE.Mesh(new THREE.ShapeGeometry(pave), mat(0x2a2c38, { roughness: 1 }));
  paving.rotation.x = -Math.PI / 2;
  put(paving, 0, 0.05, 0);

  const street = 0x3d3f4d;
  for (const z of ACROSS) flat(GRID.x1 - GRID.x0, ST * 2, street, (GRID.x0 + GRID.x1) / 2, z, 0.07);
  for (const x of DOWN) flat(ST * 2, GRID.z1 - GRID.z0, street, x, (GRID.z0 + GRID.z1) / 2, 0.07);
  flat(ST * 2, 85, 0x3b3b40, K.road, -94.5, 0.075); // the road from the speedway's back corner up into the city
  // White dashes down the middle of every street, stopping at the crossroads
  const marks = [];
  for (const z of ACROSS) for (let x = GRID.x0 + 4; x <= GRID.x1 - 4; x += 8) if (DOWN.every((d) => Math.abs(x - d) > 8)) marks.push([x, z, 0]);
  for (const x of DOWN) for (let z = GRID.z0 + 4; z <= GRID.z1 - 4; z += 8) if (ACROSS.every((a) => Math.abs(z - a) > 8)) marks.push([x, z, 1]);
  for (let z = -134; z <= -62; z += 8) if (Math.abs(z + 120) > 4) marks.push([K.road, z, 1]);
  // Zebra crossings all round the big crossroads in the middle
  const zebra = [];
  for (let i = -2; i <= 2; i++) for (const s of [-1, 1]) {
    zebra.push([K.x + s * 9.5, K.z + i * 2.4, 0], [K.x + i * 2.4, K.z + s * 9.5, 1]);
  }
  for (let i = -2; i <= 2; i++) zebra.push([K.road + i * 2.4, K.z + 55, 1]); // and at the gate
  const markMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.02, 0.4), new THREE.MeshBasicMaterial({ color: 0xffffff }), marks.length);
  marks.forEach(([x, z, turn], i) => { m4.makeRotationY(turn ? Math.PI / 2 : 0).setPosition(x, 0.13, z); markMesh.setMatrixAt(i, m4); });
  const zebraMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(4.6, 0.02, 1.3), new THREE.MeshBasicMaterial({ color: 0xffffff }), zebra.length);
  zebra.forEach(([x, z, turn], i) => { m4.makeRotationY(turn ? Math.PI / 2 : 0).setPosition(x, 0.125, z); zebraMesh.setMatrixAt(i, m4); });
  scene.add(markMesh, zebraMesh);

  // ---------- Tall buildings with neon stripes ----------
  const tower = (x, z, w, d, h, color) => {
    building(w, h, d, 0x3a3f5c, x, z);
    for (let y = 5; y < h - 1; y += 6) neon(w + 0.3, 1, d + 0.3, color, x, z, y);
    neon(w * 0.5, 3, d * 0.5, color, x, z, h + 1.5);
  };
  // The two biggest stand on the blocks over the tunnel, with bright signs facing the streets
  [[277.5, 30, ['東京', 'レース']], [322.5, 36, ['GO!', 'WGP']]].forEach(([x, h, words], i) => {
    tower(x, T.z, 16, 11, h, glows[i * 3]);
    sign(words[0], 12, 5.2, glows[(i + 1) % 5], x, 10, T.z + 5.75);
    sign(words[1], 12, 5.2, glows[(i + 2) % 5], x, 10, T.z - 5.75, Math.PI);
  });
  // More round the edges of the city
  [[230, -232, 26], [264, -232, 20], [338, -232, 34], [372, -232, 24], [205, -122, 28], [386, -122, 22]].forEach(([x, z, h], i) => tower(x, z, 13, 13, h, glows[(i + 2) % 5]));

  // ---------- The highway ----------
  {
    const [a, b, c, d] = H.x;
    // From the side it is two solid ramps joined by a bridge: one shape, pushed out to the highway's width
    const side = new THREE.Shape();
    side.moveTo(a, 0); side.lineTo(b, H.top); side.lineTo(c, H.top); side.lineTo(d, 0);
    side.lineTo(c, 0); side.lineTo(c, H.under); side.lineTo(b, H.under); side.lineTo(b, 0); side.closePath();
    const geo = new THREE.ExtrudeGeometry(side, { depth: H.half * 2, bevelEnabled: false });
    geo.translate(0, 0, H.z - H.half);
    scene.add(new THREE.Mesh(geo, [mat(0xc9ccd4), mat(0x44464f, { roughness: 1 })]));
    // Walls along both edges, a white line inside them, and dashes down the middle
    const wall = mat(0xe3e8ee);
    const paint = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const legs = [[a, 0, b, H.top], [b, H.top, c, H.top], [c, H.top, d, 0]];
    for (const s of [-1, 1]) {
      for (const [x0, y0, x1, y1] of legs) {
        slant(x0, y0 + 0.55, x1, y1 + 0.55, H.z + s * (H.half + 0.25), 1.1, 0.5, wall);
        slant(x0, y0 + 0.03, x1, y1 + 0.03, H.z + s * (H.half - 1), 0.02, 0.3, paint);
      }
      // Bump into the walls gently. Along the ramps they are walls all the way down, for cars on the ground beside them too.
      for (let x = a + 1; x < d; x += 2.2) {
        const y = profile(x, H.x, H.top);
        const ramp = x < b || x > c;
        colliders.push({ x, z: H.z + s * (H.half + 0.4), r: 0.6, y: ramp ? 0 : y, h: ramp ? y + 1 : 1 });
      }
    }
    // The ends of the ramps, for cars driving about underneath
    for (const x of [b + 0.7, c - 0.7]) for (let k = -H.half; k <= H.half; k += 2) colliders.push({ x, z: H.z + k, r: 0.7, y: 0, h: H.under });
    const dashes = [];
    for (let x = a + 6; x < d - 4; x += 8) dashes.push(x);
    const dashMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.02, 0.4), paint, dashes.length);
    dashes.forEach((x, i) => {
      const slope = x < b ? H.top / (b - a) : x > c ? -H.top / (d - c) : 0;
      m4.makeRotationZ(Math.atan(slope)).setPosition(x, profile(x, H.x, H.top) + 0.04, H.z);
      dashMesh.setMatrixAt(i, m4);
    });
    scene.add(dashMesh);
    // Legs: round pillars with a beam on top, standing on the blocks between the streets
    for (const x of H.legs) {
      put(new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, H.under, 14), mat(0xb8bcc6)), x, H.under / 2, H.z);
      box(2.4, 0.9, H.half * 2 + 0.6, 0xa9adb8, x, H.z, H.under - 0.45);
      colliders.push({ x, z: H.z, r: 1.4, y: 0, h: H.under });
    }
    // A green road sign over the top of the ramp, and neon signs along the sides
    for (const s of [-1, 1]) {
      box(0.5, 6, 0.5, 0x8a929c, b + 8, H.z + s * (H.half + 0.25), H.top + 4);
    }
    box(0.6, 0.7, H.half * 2 + 1, 0x8a929c, b + 8, H.z, H.top + 6.6);
    const green = canvasTex(512, 160, (cx, w, h) => {
      cx.fillStyle = '#1f7a3e'; cx.beginPath(); cx.roundRect(4, 4, w - 8, h - 8, 18); cx.fill();
      cx.lineWidth = 7; cx.strokeStyle = '#fff'; cx.stroke();
      cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.font = '900 64px "Hiragino Sans", Arial Black, sans-serif'; cx.fillText('首都高 ➜', w / 2, 58);
      cx.font = '900 44px Arial Black, Arial, sans-serif'; cx.fillText('TOKYO HIGHWAY', w / 2, 118);
    });
    for (const turn of [-Math.PI / 2, Math.PI / 2]) {
      const m = put(new THREE.Mesh(new THREE.PlaneGeometry(9, 2.8), new THREE.MeshBasicMaterial({ map: green })), b + 8 + Math.sign(turn) * 0.32, H.top + 5, H.z);
      m.rotation.y = turn;
    }
    [[272, 'ハイウェイ', 0x2fd4ff], [300, 'TOKYO GP', 0xff3fa8], [328, 'ZOOM!', 0xffd21f]].forEach(([x, text, color], i) => {
      sign(text, 9, 2.4, color, x, H.top + 2.4, H.z + H.half + 0.52);
      sign(text, 9, 2.4, glows[(i + 3) % 5], x, H.top + 2.4, H.z - H.half - 0.52, Math.PI);
    });
  }

  // ---------- The tunnel ----------
  {
    const [a, b, c, d] = T.x;
    const D = T.deep;
    // The road: down the cutting, along the bottom, and back up
    const road = mat(0x34363f, { roughness: 1 });
    const slab = (x0, y0, x1, y1) => {
      const geo = new THREE.PlaneGeometry(Math.hypot(x1 - x0, y1 - y0), T.half * 2);
      geo.rotateX(-Math.PI / 2);
      geo.rotateZ(Math.atan2(y1 - y0, x1 - x0));
      put(new THREE.Mesh(geo, road), (x0 + x1) / 2, (y0 + y1) / 2 + 0.02, T.z);
    };
    slab(a, 0, b, D); slab(b, D, c, D); slab(c, D, d, 0);
    // Tiled walls the whole way, a roof over the middle, and a blue stripe and orange lamps inside
    for (const s of [-1, 1]) {
      box(d - a, -D, 0.5, 0xd8d2c0, (a + d) / 2, T.z + s * (T.half + 0.25), D / 2);
      box(c - b, 0.7, 0.06, 0x2f7fe0, (b + c) / 2, T.z + s * (T.half - 0.02), D + 1.2);
    }
    box(c - b, 0.26, T.half * 2 + 1, 0x5a5d66, (b + c) / 2, T.z, T.roof + 0.13);
    const lamps = [];
    for (let x = b + 3; x < c - 2; x += 5) lamps.push([x, -1], [x, 1]);
    const lampMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(2.6, 0.3, 0.14), new THREE.MeshBasicMaterial({ color: 0xffb347 }), lamps.length);
    lamps.forEach(([x, s], i) => { m4.makeTranslation(x, D + 4.3, T.z + s * (T.half - 0.07)); lampMesh.setMatrixAt(i, m4); });
    const dashes = [];
    for (let x = b + 4; x < c - 2; x += 8) dashes.push(x);
    const dashMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(3.4, 0.02, 0.4), new THREE.MeshBasicMaterial({ color: 0xffd21f }), dashes.length);
    dashes.forEach((x, i) => { m4.makeTranslation(x, D + 0.06, T.z); dashMesh.setMatrixAt(i, m4); });
    scene.add(lampMesh, dashMesh);
    // The walls keep cars inside (only cars down below: the street on top is not in the way)
    for (let x = a + 1; x < d; x += 2.2) for (const s of [-1, 1]) colliders.push({ x, z: T.z + s * (T.half + 0.6), r: 0.6, y: D - 1, h: -D + 0.75 });
    // A wall over each way in, with a sign, and rails round the open cuttings so nobody drops in by accident
    for (const [x, turn] of [[b - 0.4, -Math.PI / 2], [c + 0.4, Math.PI / 2]]) {
      box(0.8, 1.9 - T.roof, T.half * 2 + 1.4, 0x9aa0aa, x, T.z, (1.9 + T.roof) / 2);
      const m = sign('トンネル TUNNEL', 10, 1.5, 0xffb347, x + Math.sign(turn) * 0.42, 0.75, T.z);
      m.rotation.y = turn;
      for (let k = -T.half; k <= T.half; k += 2) colliders.push({ x, z: T.z + k, r: 0.7, y: 0, h: 1.9 });
    }
    for (const s of [-1, 1]) {
      rail(a, T.z + s * (T.half + 1.1), b, T.z + s * (T.half + 1.1));
      rail(c, T.z + s * (T.half + 1.1), d, T.z + s * (T.half + 1.1));
    }
  }

  // ---------- The start line, the gantry over it and the podium ----------
  {
    const [lx, lz] = CIRCUIT[0];
    const checker = canvasTex(64, 256, (c) => {
      for (let y = 0; y < 16; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#111' : '#fff'; c.fillRect(x * 16, y * 16, 16, 16); }
    });
    const line = new THREE.Mesh(new THREE.PlaneGeometry(3, ST * 2), new THREE.MeshBasicMaterial({ map: checker }));
    line.rotation.x = -Math.PI / 2;
    put(line, lx, 0.14, lz);
    for (const s of [-1, 1]) {
      box(1, 10, 1, 0xd81e1e, lx, lz + s * (ST + 1.6));
      colliders.push({ x: lx, z: lz + s * (ST + 1.6), r: 1.1 });
    }
    box(1.2, 1.8, ST * 2 + 4.4, 0xd81e1e, lx, lz, 10.5);
    put(label('TOKYO GP', '#14162a', '#ff3fa8', 16), lx, 13.8, lz);
    podium(TOKYO_GP.podium);
  }

  // ---------- Old Tokyo: the gate, the tower, a pagoda and cherry trees ----------
  // Red lanterns all the way up the road from the speedway
  const posts = [];
  for (let z = -64; z >= -108; z -= 11) posts.push([K.road - 7.5, z], [K.road + 7.5, z]);
  const postMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.3, 4.4, 0.3), mat(0x26262c), posts.length);
  const lanterns = new THREE.InstancedMesh(new THREE.SphereGeometry(0.75, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff4a3a, emissive: 0xff2a1a, emissiveIntensity: 1 }), posts.length);
  posts.forEach(([x, z], i) => { m4.makeTranslation(x, 2.2, z); postMesh.setMatrixAt(i, m4); m4.makeScale(1, 1.25, 1).setPosition(x, 4.9, z); lanterns.setMatrixAt(i, m4); });
  scene.add(postMesh, lanterns);

  // Torii gate where the road comes in
  for (const sx of [-9, 9]) { box(1.6, 14, 1.6, 0xd81e1e, K.road + sx, K.z + 60); colliders.push({ x: K.road + sx, z: K.z + 60, r: 1.6 }); }
  box(26, 1.6, 2.2, 0xd81e1e, K.road, K.z + 60, 14.5);
  box(21, 1.2, 1.8, 0xd81e1e, K.road, K.z + 60, 11.5);
  put(label('Tokyo', '#ff3fa8', '#fff', 14), K.road, 19, K.z + 60);

  // Tokyo Tower: red and white, the tallest thing around
  [[7, 5, 14, 0xe0342b], [5, 3.4, 12, 0xf5f0e6], [3.4, 2, 12, 0xe0342b], [2, 0.7, 14, 0xf5f0e6], [0.5, 0.1, 8, 0xe0342b]].reduce((y, [rb, rt, h, color]) => {
    put(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 4), mat(color, { flatShading: true })), K.x, y + h / 2, K.z - 62).rotation.y = Math.PI / 4;
    return y + h;
  }, 0);
  colliders.push({ x: K.x, z: K.z - 62, r: 6.5 });

  // A pagoda in the corner
  [[10, 0], [7.6, 5.2], [5.4, 10.4]].forEach(([w, y]) => {
    box(w, 4.2, w, 0xf5f0e6, K.x - 68, K.z + 48, y + 2.1);
    box(w + 3.4, 0.9, w + 3.4, 0xc0271d, K.x - 68, K.z + 48, y + 4.7);
  });
  put(new THREE.Mesh(new THREE.ConeGeometry(1, 3, 4), mat(0xffc81f)), K.x - 68, 17.4, K.z + 48);
  colliders.push({ x: K.x - 68, z: K.z + 48, r: 7 });

  // Cherry trees in bloom
  const blossom = mat(0xffb7d5, { flatShading: true });
  [[250, -124], [276, -124], [326, -124], [366, -124], [196, -230], [247, -230], [281, -226], [319, -226], [355, -230], [404, -230]].forEach(([x, z], i) => {
    put(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 3.4, 6), mat(0x6b4a3a)), x, 1.7, z);
    put(new THREE.Mesh(new THREE.IcosahedronGeometry(2.6 + (i % 3) * 0.4, 0), blossom), x, 4.8, z);
    put(new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 0), blossom), x + 1.6, 4, z + 0.8);
    colliders.push({ x, z, r: 1 });
  });
}
