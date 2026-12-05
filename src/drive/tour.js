// The big race: one long drive that visits every place in the world and finishes at the Piston Cup Speedway.
// PATH is the line the racers follow; STOPS are the checkpoints the player drives through, in order,
// each with something to say about the place.
import * as THREE from 'three';
import { FLORIDA } from './florida.js';

// Part of a circle: a0..a1 are angles (0 = east, PI / 2 = south), about n points.
const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n }, (_, i) => {
  const a = a0 + ((a1 - a0) * i) / (n - 1);
  return [cx + Math.cos(a) * r, cz + Math.sin(a) * r];
});
const F = FLORIDA;
const FR = (F.inner + F.outer) / 2;

// [x, z] points down the middle of the route. Move, add or remove points to change the race.
const PATH = [
  // Radiator Springs: off the line along main street, then north between Flo's and Luigi's
  [76, -2.6], [40, -2.6], [8, -2.6], [-4, -5], [-10, -13], [-10, -30], [-9, -46], [-5, -56],
  // Willy's Butte: round the east side of the dirt track and off at the west
  ...arc(0, -88, 28, 1.42, -3.0, 13),
  // Radiator Falls, then splash through the river to the farm's north gate
  [-46, -93], [-80, -126], [-108, -152], [-128, -146], [-150, -128], [-172, -116], [-190, -107], [-196.5, -97],
  // Tractor farm: straight down the inside of the fence and out of the south gate
  [-197, -80], [-197, 0], [-197, 96], [-198, 114],
  // Drive-in movies, then through the river again and along Fireball Beach
  [-203, 150], [-203, 185], [-202, 222], [-190, 240], [-160, 246], [-100, 240], [-20, 240], [60, 238], [150, 232],
  // Thunder Hollow, and round the outside of the Piston Cup Speedway to the Florida road
  [205, 190], [240, 152], [262, 136], [300, 114], [345, 92], [388, 60], [406, 34], [411, 15], [420, 5], [F.gate, 4], [452, 4], [465, 7],
  // One lap of the Florida 500
  ...arc(F.x - F.L, F.z, FR, 2.65, 1.75, 5), [F.x - 40, FR], [F.x, FR], [F.x + F.L, FR],
  ...arc(F.x + F.L, F.z, FR, 1.25, -1.25, 9), [F.x + F.L, -FR], [F.x, -FR], [F.x - F.L, -FR],
  ...arc(F.x - F.L, F.z, FR, -1.85, -2.85, 5), [464, -6], [452, -4], [F.gate, -4], [404, -4], [390, -5],
  // Into the Piston Cup Speedway, north round its east turn and up the road to Tokyo
  ...arc(330, 0, 50, -0.25, -0.95, 4), [350, -52], [345.4, -64], [345, -90], [345, -118], [345, -134], [338, -142], [326, -143], [300, -143],
  // Out of Tokyo between the cherry trees and across the desert, back to Radiator Springs
  [276, -143], [267, -138], [264, -128], [263, -112], [250, -103], [215, -102], [160, -96], [110, -70], [80, -46], [72, -30], [72, -12], [76, -3], [88, 2], [104, 2.2],
  // Along main street into the Piston Cup Speedway, round the west turn and down the front straight to the flag
  [144, 2.6], [152, 4], ...arc(210, 0, 51, 2.9, 1.75, 5), [215, 51], [240, 51], [270, 51],
];

// Checkpoints: which place (an id from PLACES in world.js), where, and what is said there.
// quiet ones just go "ding", to keep the player on the route.
export const STOPS = [
  { place: 'butte', x: 28, z: -88, say: "Willy's Butte! A butte is a tall rock with a flat top. Doc Hudson taught Lightning to turn on this dirt." },
  { place: 'falls', x: -108, z: -152, say: 'Radiator Falls! The water tumbles down the cliff and makes a river. Now splash across it!' },
  { place: 'farm', x: -197, z: 0, say: 'The tractor farm! Tractors help farmers grow food. Shh, do not wake Frank!' },
  { place: 'movies', x: -203, z: 185, say: 'The drive-in movies! Here you watch a film from inside your car.' },
  { place: 'beach', x: -20, z: 240, say: 'Fireball Beach! Sand is soft, so tires sink in and cars go slower.' },
  { place: 'derby', x: 262, z: 136, say: 'Thunder Hollow! Miss Fritter the school bus plays tag in the mud.' },
  { place: 'florida', x: F.x, z: FR, say: 'The Florida 500! This is the biggest race track of them all. Go all the way round!' },
  { place: 'florida', x: F.x, z: -FR, quiet: true },
  { place: 'florida', x: F.gate, z: -4, quiet: true },
  { place: 'tokyo', x: 300, z: -143, say: 'Tokyo! A very big city in Japan, full of bright lights.' },
  { place: 'town', x: 76, z: -3, say: 'Back in Radiator Springs! Follow main street to the speedway. Nearly there!' },
  { place: 'track', x: 270, z: 51, finish: true },
];
export const START = { s: 44, h: -Math.PI / 2 }; // where the player lines up (s: how far along the route), facing west

const curve = new THREE.CatmullRomCurve3(PATH.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
const N = Math.round(curve.getLength() / 3);
const mids = curve.getSpacedPoints(N);

// A lane of the route, `side` units to the right of the middle. at(s) gives the spot and heading s units along it.
export function lane(side = 0) {
  const pts = mids.map((p, i) => {
    const a = mids[Math.max(0, i - 1)];
    const b = mids[Math.min(N, i + 1)];
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1;
    return [p.x - ((b.z - a.z) / len) * side, p.z + ((b.x - a.x) / len) * side];
  });
  const starts = [0];
  for (let i = 1; i <= N; i++) starts.push(starts[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = starts[N];
  return {
    len,
    pts,
    at(s) {
      s = Math.max(0, Math.min(len - 0.001, s));
      let lo = 0;
      let hi = N - 1;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (starts[m] <= s) lo = m; else hi = m - 1; }
      const a = pts[lo];
      const b = pts[lo + 1];
      const k = (s - starts[lo]) / (starts[lo + 1] - starts[lo] || 1);
      return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, h: Math.atan2(b[0] - a[0], b[1] - a[1]) };
    },
  };
}
export const MIDDLE = lane(0);
export const SIDES = [-3.6, -1.8, 0, 1.8, 3.6]; // the five racers' lanes

// How far along the route each checkpoint is (they are looked for in order, so the route may cross itself).
{
  let from = 0;
  for (const stop of STOPS) {
    let best = Infinity;
    let at = from;
    for (let i = from; i <= N; i++) {
      const d = Math.hypot(MIDDLE.pts[i][0] - stop.x, MIDDLE.pts[i][1] - stop.z);
      if (d < best) { best = d; at = i; }
      if (best < 6 && d > best + 40) break; // found it; do not wander on to a later pass of the same spot
    }
    stop.s = (at / N) * MIDDLE.len;
    from = at;
  }
}

// Is this spot on (or within `margin` of) the route? Used to keep cacti, rocks and parked cars off it.
export function nearTour(x, z, margin = 9) {
  const m2 = margin * margin;
  for (const p of mids) if ((p.x - x) ** 2 + (p.z - z) ** 2 < m2) return true;
  return false;
}
