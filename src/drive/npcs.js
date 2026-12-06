// Characters who live in the 3D world.
//  - PARKED: stand at a spot and say hello when the player drives up or honks.
//  - DRIVERS: cruise around a route (racers lap the speedway, Mater patrols main street, ...).
//  - CHASERS: wake up when the player comes close and chase them (Doc, Miss Fritter, Frank).
//    Being caught is harmless: a bump, a laugh, and a head start to get away again.
//  - GUESTS: everyone in the big roster (../roster.js) takes turns being out in the world: racing on the
//    speedway, driving along the roads, or parked by the road and on the beach. There are too many to show
//    at once, so every few seconds one who is far from the player drives home and somebody new turns up.
import * as THREE from 'three';
import { CARS, FOLK, MORE, makeCar } from './cars.js';
import { TRACK, FLORIDA, SPEEDWAYS, RACES, PIT_BOXES, BUTTE, DRIVEIN, TOKYO_GP, label, rampHeight } from './world.js';
import { circuitLane, ACROSS, DOWN } from './tokyo.js';
import { lane, SIDES, nearTour } from './tour.js';
import { MACK } from './trailers.js';

export const RACE_LAPS = 3; // how long a race round a speedway is (a race can say otherwise: see TOKYO_GP)
// Stars who come over just for a race, and go home again afterwards. Storm and Cruz are the stars of the
// Florida 500; Lightning and Francesco raced each other through Tokyo in Cars 2. The King and Chick Hicks
// already live at the Piston Cup.
const VISITORS = new Map([[FLORIDA, ['storm', 'cruz']], [TOKYO_GP, ['lightning', 'francesco']]]);
// A lane of the Tokyo circuit that counts towards its race.
const tokyoLane = (side) => Object.assign(circuitLane(side), { race: TOKYO_GP });

export const ARENA = { x: 270, z: 200, r: 46 }; // Thunder Hollow, Miss Fritter's mud ring

// id, x, z, heading (0 = facing +z / south), collider radius, what they say
const PARKED = [
  ['luigi', 3, -15, 0.25, 1.5, 'Hi! I am Luigi. I sell tires.'],
  ['guido', 9, -13.5, -0.3, 1.0, 'Pit stop! I am Guido. I change tires super fast.'],
  ['flo', -32, -12.5, 0.2, 2.2, 'Hi honey! I am Flo. Come and fill up at my café.'],
  ['ramone', 46, -15, -0.2, 2.2, 'Hey! I am Ramone. I paint cars.'],
  ['sarge', 25, 20.5, Math.PI - 0.2, 2.0, 'Attention! I am Sarge. I am a jeep.'],
  ['sally', -32, 310, Math.PI + 0.5, 2.1, 'Hi! I am Sally. I love the beach.'],
  ['fillmore', 78, 302, Math.PI - 0.6, 2.2, 'Hey, man. I am Fillmore. The ocean is groovy.'],
  ['mack', MACK.x, MACK.z, MACK.h, 3.4, 'Hi! I am Mack, the big truck. I carry Lightning McQueen to all his races.', true], // hitched to Lightning's trailer, so he keeps still
];

// A closed path through points [x, z]; at(s) gives the position and heading s units along it.
function loop(points) {
  const segs = [];
  let len = 0;
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    segs.push({ a, b, d, start: len });
    len += d;
  });
  return {
    len,
    at(s) {
      s = ((s % len) + len) % len;
      const g = segs.find((q) => s < q.start + q.d) || segs[segs.length - 1];
      const k = (s - g.start) / g.d;
      return { x: g.a[0] + (g.b[0] - g.a[0]) * k, z: g.a[1] + (g.b[1] - g.a[1]) * k, h: Math.atan2(g.b[0] - g.a[0], g.b[1] - g.a[1]) };
    },
  };
}
// A lap of a speedway (TRACK or FLORIDA), r units out from the middle of the infield.
function lap(T, r) {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; pts.push([T.x + T.L + r * Math.sin(a), T.z + r * Math.cos(a)]); }
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; pts.push([T.x - T.L - r * Math.sin(a), T.z - r * Math.cos(a)]); }
  return Object.assign(loop(pts), { race: T }); // counts on that speedway's scoring tower
}
// Out along one lane and back along the other.
const patrol = (x1, z1, x2, z2, lane) => (x1 === x2
  ? loop([[x1 - lane, z1], [x1 - lane, z2], [x1, z2 + 5], [x1 + lane, z2], [x1 + lane, z1], [x1, z1 - 5]])
  : loop([[x1, z1 + lane], [x2, z1 + lane], [x2 + 5, z1], [x2, z1 - lane], [x1, z1 - lane], [x1 - 5, z1]]));

// id, route, speed, where on the route they start (0..1), collider radius, what they say
const DRIVERS = [
  ['lightning', lap(TRACK, TRACK.lanes[0]), 31, 0.0, 2.2, 'Ka-chow! I am Lightning McQueen.'],
  ['storm', lap(TRACK, TRACK.lanes[1]), 33, 0.2, 2.2, 'I am Jackson Storm. Try to keep up.'],
  ['king', lap(TRACK, TRACK.lanes[2]), 29, 0.45, 2.3, 'Hello there. I am The King.'],
  ['chick', lap(TRACK, TRACK.lanes[3]), 30, 0.65, 2.2, 'I am Chick Hicks. I always want to win.'],
  ['francesco', lap(TRACK, TRACK.lanes[4]), 32, 0.85, 2.2, 'Ciao! I am Francesco, from Italy.'],
  ['mater', patrol(-170, 0, 120, 0, 3.6), 13, 0.3, 2.2, 'Howdy! I am Mater, the tow truck.'],
  ['cruz', patrol(-80, 286, 100, 286, 3.5), 18, 0.1, 2.2, 'Hi! I am Cruz Ramirez. I am training on the sand!'],
];

// zone(player): keep chasing while this is true. wake: how close the player must come.
const CHASERS = [
  {
    id: 'doc', home: [-112, 16, Math.PI / 2], scale: 1, r: 2.3, speed: 37, wake: 20, emoji: '🏁', tired: 25,
    zone: (p) => Math.hypot(p.x + 112, p.z - 16) < 260,
    hello: "I am Doc Hudson. Let's race! Try to stay in front of me!",
    caught: 'Doc caught up! Nice driving, rookie.',
  },
  {
    id: 'fritter', home: [ARENA.x, ARENA.z - 20, 0], scale: 1.35, r: 4, speed: 30, wake: 38, emoji: '🚌',
    zone: (p) => Math.hypot(p.x - ARENA.x, p.z - ARENA.z) < ARENA.r + 14,
    hello: "Miss Fritter wants to play tag! Don't get caught!",
    caught: 'Tag! Miss Fritter got you! Zoom away!',
  },
  {
    id: 'frank', home: [-350, 50, Math.PI / 2], scale: 1.45, r: 4.6, speed: 33, wake: 38, emoji: '🐂',
    zone: (p) => p.x < -188 && Math.abs(p.z) < 104,
    hello: 'Uh oh! Frank the combine is awake! Drive away!',
    caught: 'Frank got you! Quick, zoom out of the farm!',
  },
];

// Where guests can park: [x, z, heading]. Spots that turn out to be on top of something are skipped.
const SPOTS = [
  ...[100, 125, 150, 175].flatMap((x) => [[x, 19, Math.PI], [x, -19, 0], [-x, 19, Math.PI], [-x, -19, 0]]), // beside the main road
  ...[70, 100, 130, 160, 190].flatMap((z) => [[19, z, -Math.PI / 2], [-19, z, Math.PI / 2]]), // beside the beach road
  [-120, 305, 0.3], [-95, 318, -0.2], [-65, 300, 0.4], [28, 312, -0.3], [48, 324, 0.2], [112, 312, 0.3], [136, 300, -0.4], // on the beach
  [-50, 262, 0.2], [60, 262, -0.2], [120, 265, 0.1], [-120, 262, -0.1],
];
const RACING = ['stock', 'nextgen', 'gt', 'formula'];
const hi = (c) => (c.number ? `Hi! I am ${c.name}. I race with number ${c.number.split('').join(' ')}.` : `Hello! I am ${c.name}.`);

const NEAR = 9;
const FAR = 15;
const HOP = 0.6;
const turnTo = (h, goal, max) => {
  const d = Math.atan2(Math.sin(goal - h), Math.cos(goal - h));
  return h + Math.max(-max, Math.min(max, d));
};

export function buildNpcs(scene, world) {
  const specs = [...CARS, ...FOLK, MORE.find((c) => c.id === 'mack')];
  const make = (id, scale = 1) => {
    const spec = specs.find((c) => c.id === id);
    const g = makeCar(spec);
    g.scale.setScalar(scale);
    scene.add(g);
    return { id, name: spec.name, spec, g, hop: 0, near: false, active: true, v: 0 };
  };
  const npcs = [];

  PARKED.forEach(([id, x, z, h, r, line, steady], i) => {
    npcs.push({ ...make(id), kind: 'park', line, x, z, h, h0: h, steady, phase: i * 1.7, collider: { x, z, r } });
  });
  DRIVERS.forEach(([id, route, speed, at, r, line], i) => {
    const p = route.at(at * route.len);
    npcs.push({ ...make(id), kind: 'drive', line, route, speed, s: at * route.len, s0: at * route.len, x: p.x, z: p.z, h: p.h, phase: i, collider: { x: p.x, z: p.z, r } });
  });
  CHASERS.forEach((c, i) => {
    const [x, z, h] = c.home;
    npcs.push({ ...make(c.id, c.scale), ...c, kind: 'chase', line: c.hello, mode: 'idle', x, z, h, pause: 0, timer: 0, phase: i * 2.1, collider: { x, z, r: c.r } });
  });

  // ---------- Guests ----------
  const few = matchMedia('(pointer: coarse)').matches; // phones show fewer at once, to stay smooth
  const racers = MORE.filter((c) => RACING.includes(c.kind) && c.number);
  const built = new Map(); // id -> car, kept so nobody is built twice
  const out = new Set(['mack']); // who is in the world right now (Mack is always at the speedway, with Lightning's trailer)
  const guests = [];
  let playerId = null;
  // Put somebody new in this guest's place.
  function recast(n) {
    const free = n.pool.filter((c) => !out.has(c.id) && c.id !== playerId);
    if (!free.length) return;
    const spec = free[Math.floor(Math.random() * free.length)];
    if (n.g) { n.g.visible = false; out.delete(n.id); }
    let g = built.get(spec.id);
    if (!g) { g = makeCar(spec); scene.add(g); built.set(spec.id, g); }
    g.visible = true;
    out.add(spec.id);
    Object.assign(n, { id: spec.id, name: spec.name, spec, g, line: hi(spec), near: true, hop: 0, greeted: false });
  }
  const guest = (o, pool) => {
    const n = { guest: true, pool, active: true, v: 0, hop: 0, phase: guests.length * 1.3, collider: { x: o.x, z: o.z, r: 2.2 }, ...o };
    recast(n);
    if (n.g) { guests.push(n); npcs.push(n); return n; }
    return null;
  };
  const driver = (route, speed, at, pool) => {
    const s = (at % 1) * route.len;
    const p = route.at(s);
    guest({ kind: 'drive', route, speed, s, s0: s, x: p.x, z: p.z, h: p.h }, pool);
  };
  // More racers on the speedway, sharing the lanes (and the speed) of the five stars so nobody bumps
  DRIVERS.slice(0, 5).forEach(([, route, speed, at]) => (few ? [0.5] : [0.25, 0.5, 0.75]).forEach((k) => driver(route, speed, at + k, racers)));
  // Traffic on main street, on the beach road and along the sand
  (few ? [0.8] : [0.05, 0.55, 0.8]).forEach((k) => driver(DRIVERS[5][1], DRIVERS[5][2], k, MORE));
  (few ? [0.6] : [0.45, 0.75]).forEach((k) => driver(DRIVERS[6][1], DRIVERS[6][2], k, MORE));
  const beachRoad = patrol(0, 34, 0, 215, 3.6);
  (few ? [0, 0.5] : [0, 0.25, 0.5, 0.75]).forEach((k) => driver(beachRoad, 14, k, MORE));
  // The Florida 500: the next-generation racers from Cars 3 lap the big speedway
  const nextGen = racers.filter((c) => c.group === 'next');
  FLORIDA.lanes.forEach((r, i) => {
    const route = lap(FLORIDA, r);
    (few ? [0.4] : [0.15, 0.65]).forEach((k) => driver(route, 29 + ((i * 3) % 5), i * 0.17 + k, nextGen));
  });
  // Three racers stand on the winners' podium at each speedway, and in Tokyo
  const podiums = new Map(RACES.map((S) => [S, S.podium.steps.map(([dx, lift]) => guest({ kind: 'park', x: S.podium.x + dx, z: S.podium.z, h: 0, h0: 0, lift }, racers))]));
  // Pit crew: two little forklifts wait at every pit box, in their team's colour
  const guido = FOLK.find((c) => c.id === 'guido');
  const crew = [];
  PIT_BOXES.forEach((b, i) => [-3.2, 3.2].forEach((dx, k) => {
    const g = makeCar({ ...guido, color: b.color });
    g.scale.setScalar(0.9);
    scene.add(g);
    crew.push({ g, box: i, side: k ? 1 : -1, hx: b.x + dx, hz: b.z - 5.4, phase: i * 1.3 + k * 2.1, job: null });
  }));
  // Thunder Hollow: a crowd going round and round in the mud, two rings in opposite ways
  const ring = (cx, cz, r, back) => loop(Array.from({ length: 18 }, (_, i) => {
    const a = ((back ? -i : i) / 18) * Math.PI * 2;
    return [cx + Math.sin(a) * r, cz + Math.cos(a) * r];
  }));
  const mudIn = ring(ARENA.x, ARENA.z, 30);
  const mudOut = ring(ARENA.x, ARENA.z, 40, true);
  (few ? [0.1, 0.6] : [0.1, 0.43, 0.76]).forEach((k) => driver(mudIn, 15, k, MORE));
  (few ? [0.3] : [0, 0.25, 0.5, 0.75]).forEach((k) => driver(mudOut, 19, k, MORE));
  // Willy's Butte: racers practise on the dirt
  const dirt = ring(BUTTE.x, BUTTE.z, (BUTTE.in + BUTTE.out) / 2);
  (few ? [0.5] : [0.2, 0.7]).forEach((k) => driver(dirt, 20, k, racers));
  // Tokyo: the World Grand Prix racers lap the Grand Prix circuit, over the highway and through the tunnel,
  // and city traffic criss-crosses it on the middle street and goes up and down the east street
  const worldRacers = racers.filter((c) => c.group === 'wgp');
  TOKYO_GP.lanes.forEach((side, i) => (few ? [0.3] : [0.15, 0.6]).forEach((k) => driver(tokyoLane(side), 20, k + i * 0.12, worldRacers)));
  const cityFolk = MORE.filter((c) => c.group === 'wgp' && !c.number);
  (few ? [0.2] : [0.2, 0.7]).forEach((k) => driver(patrol(DOWN[0] + 6, ACROSS[1], DOWN[4] - 6, ACROSS[1], 3), 13, k, cityFolk));
  if (!few) [0.1, 0.6].forEach((k) => driver(patrol(DOWN[3], ACROSS[0], DOWN[3], ACROSS[2], 3), 12, k, cityFolk));
  // Drive-in movies: two rows of cars watching the screen
  for (const dz of [0, 17]) for (const dx of (few ? [-15, 15] : [-30, -15, 0, 15, 30])) guest({ kind: 'park', x: DRIVEIN.x + dx, z: DRIVEIN.z + dz, h: Math.PI, h0: Math.PI }, MORE);
  // Parked visitors, in whichever spots are clear
  const clear = ([x, z]) => [...world.colliders, ...npcs.map((n) => n.collider)].every((c) => Math.hypot(c.x - x, c.z - z) > c.r + 4) && !world.wet(x, z, 6) && !nearTour(x, z, 9);
  SPOTS.filter(clear).sort((a, b) => Math.sin(a[0] * 7 + a[1]) - Math.sin(b[0] * 7 + b[1])).slice(0, few ? 7 : 16)
    .forEach(([x, z, h]) => guest({ kind: 'park', x, z, h, h0: h }, MORE));

  // Cars bump into each other as cars (a bit smaller than their circle), and only when on the same level:
  // a car on the highway or in the tunnel is not in the way of one on the street. h: how tall they are.
  for (const n of npcs) world.colliders.push(Object.assign(n.collider, { car: true, h: 1.8 }));
  let swapIn = 6;

  // Thunder Hollow: a mud ring with a wall of old tires
  const mud = new THREE.Mesh(new THREE.CircleGeometry(ARENA.r + 4, 40), new THREE.MeshStandardMaterial({ color: 0x7a5a3a, roughness: 1 }));
  mud.rotation.x = -Math.PI / 2;
  mud.position.set(ARENA.x, 0.05, ARENA.z);
  scene.add(mud);
  const tireGeo = new THREE.TorusGeometry(1.3, 0.6, 7, 14);
  tireGeo.rotateX(Math.PI / 2);
  const wall = new THREE.InstancedMesh(tireGeo, new THREE.MeshStandardMaterial({ color: 0x1c1c20, roughness: 0.9 }), 60);
  const m4 = new THREE.Matrix4();
  for (let i = 0, k = 0; i < 66; i++) {
    const a = (i / 66) * Math.PI * 2;
    if (Math.abs(a - Math.PI) < 0.28) continue; // gateway on the north side, facing the speedway
    m4.makeTranslation(ARENA.x + Math.sin(a) * (ARENA.r + 4), 0.6, ARENA.z + Math.cos(a) * (ARENA.r + 4));
    wall.setMatrixAt(k++, m4);
  }
  scene.add(wall);
  const sign = label('Thunder Hollow', '#5a3a22', '#ffd21f', 22);
  sign.position.set(ARENA.x, 9, ARENA.z - ARENA.r - 8);
  scene.add(sign);

  let cooldown = 0;
  const greet = (n) => {
    n.hop = HOP;
    n.near = true;
    cooldown = 6;
    return n;
  };
  const nearest = (player, range, kinds) => {
    let best = null;
    for (const n of npcs) {
      const d = Math.hypot(n.x - player.x, n.z - player.z);
      if (n.active && kinds.includes(n.kind) && d < range && (!best || d < best.d)) best = { n, d };
    }
    return best?.n || null;
  };

  // ---------- Racing ----------
  // There are three races (see startRace in main.js):
  //  - a few laps of the Piston Cup Speedway, against everyone who laps there (The King, Chick Hicks, ...);
  //  - a few laps of the Florida 500, where Jackson Storm and Cruz Ramirez come over to join the racers;
  //  - the big race: the five stars of the Piston Cup leave their laps and race the player along the route in
  //    tour.js. They wait a little for a player who is far behind and hurry up when the player is far in
  //    front, so it is always a close race.
  const tour = SIDES.map((side) => lane(side));
  const guestLane = new Map(SPEEDWAYS.map((S) => [S, lap(S, S.grid + 4)])); // visiting stars line up beside the player
  guestLane.set(TOKYO_GP, tokyoLane(TOKYO_GP.visitor));
  let race = null; // { track: a speedway, or null for the big race, cars: who is racing, order: [specs, as they finish] }
  const racing = (n) => race && !n.done && race.cars.includes(n);
  const laps = (n) => (n.s - n.s0) / n.route.len;
  // Leave the usual route for a race somewhere else (goHome puts them back).
  function leave(n, route) {
    if (!n.home) Object.assign(n, { home: n.route, homeS: n.s });
    n.route = route;
    n.away = false;
  }
  // Back to the usual route. From the big race's finish line they carry straight on; otherwise they go back where they were.
  function goHome(n, finished) {
    n.route = n.home;
    n.home = null;
    n.hold = n.touring = n.away = false;
    n.s = finished ? n.route.len - TRACK.L + 2 : n.homeS;
    n.s0 = n.s;
    n.ease = finished ? 1.5 : 0;
    if (!finished) { const p = n.route.at(n.s); Object.assign(n, { x: p.x, z: p.z, h: p.h }); }
  }

  function drive(n, dt, player) {
    // Slow down politely if the player is right in front
    let want = n.speed;
    if (racing(n) && n.touring) {
      const lead = player ? n.s - (player.progress || 0) : 0; // how far in front of the player
      want = n.hold ? 0 : n.raceSpeed * (lead > 70 ? 0.4 : lead > 25 ? 0.7 : lead < -140 ? 1.3 : lead < -50 ? 1.12 : 1);
    } else if (race && race.cars.includes(n)) { // laps of a speedway (those who have finished keep going round)
      want = n.hold ? 0 : n.raceSpeed;
      for (const m of race.cars) { // no driving through the car ahead in the same lane
        if (m === n || m.route !== n.route) continue;
        const gap = (((m.s - n.s) % n.route.len) + n.route.len) % n.route.len;
        if (gap > 0 && gap < 7.5) want = Math.min(want, m.v);
      }
    } else if (race?.waiting) { // traffic waits behind the starting grid
      for (const m of race.cars) {
        const ax = m.x - n.x;
        const az = m.z - n.z;
        const ahead = ax * Math.sin(n.h) + az * Math.cos(n.h);
        if (ahead > 0 && ahead < 11 && Math.abs(ax * Math.cos(n.h) - az * Math.sin(n.h)) < 3.2) want = 0;
      }
    }
    if (player) {
      const dx = player.x - n.x;
      const dz = player.z - n.z;
      const ahead = dx * Math.sin(n.h) + dz * Math.cos(n.h);
      const level = Math.abs((player.y || 0) - (n.y || 0)) < 2.5; // (not when one of them is up on the highway or down in the tunnel)
      if (level && ahead > 0 && ahead < 11 && Math.abs(dx * Math.cos(n.h) - dz * Math.sin(n.h)) < 3.2) want = 0;
    }
    n.v += Math.max(-40 * dt, Math.min(12 * dt, want - n.v));
    n.s += n.v * dt;
    const p = n.route.at(n.s);
    if (n.ease > 0) { // just changed route: slide across to it
      n.ease -= dt;
      n.x += (p.x - n.x) * Math.min(1, dt * 4);
      n.z += (p.z - n.z) * Math.min(1, dt * 4);
    } else {
      n.x = p.x;
      n.z = p.z;
    }
    n.h = turnTo(n.h, p.h, 4 * dt);
  }

  function chase(n, dt, player, events) {
    const [hx, hz, hh] = n.home;
    const d = player ? Math.hypot(player.x - n.x, player.z - n.z) : Infinity;
    n.pause = Math.max(0, n.pause - dt);
    let goal = null;
    if (n.mode === 'idle') {
      if (player && n.zone(player) && (d < n.wake || n.alarm)) {
        n.mode = 'chase';
        n.timer = 0;
        n.hop = HOP;
        n.pause = 1.2; // a moment to rev up, so there is time to run
        events.push({ kind: 'start', n });
      }
    } else if (n.mode === 'chase') {
      n.timer += dt;
      if (!player || !n.zone(player) || (n.tired && n.timer > n.tired)) n.mode = 'return';
      else {
        goal = [player.x, player.z, n.speed];
        if (d < n.r + 2.4 && n.pause <= 0) {
          n.pause = 3; // gloat, and give the player a head start
          n.hop = HOP;
          events.push({ kind: 'caught', n });
        }
      }
    } else if (Math.hypot(hx - n.x, hz - n.z) < 2.5) {
      n.mode = 'idle';
      n.near = true; // do not re-trigger until the player has moved away and come back
    } else goal = [hx, hz, n.speed * 0.6];
    n.alarm = false;

    if (goal && n.pause <= 0) {
      const want = Math.atan2(goal[0] - n.x, goal[1] - n.z);
      n.h = turnTo(n.h, want, 2.8 * dt);
      const facing = Math.max(0.25, Math.cos(want - n.h));
      n.v += (goal[2] * facing - n.v) * Math.min(1, dt * 2.5);
    } else {
      n.v *= Math.max(0, 1 - dt * 5);
      if (n.mode === 'idle') n.h = turnTo(n.h, hh, 1.5 * dt);
    }
    n.x += Math.sin(n.h) * n.v * dt;
    n.z += Math.cos(n.h) * n.v * dt;
    // Chasers go around buildings, cacti and friends instead of through them
    for (const c of world.colliders) {
      if (c === n.collider) continue;
      const dx = n.x - c.x;
      const dz = n.z - c.z;
      const min = c.r + n.r;
      const d2 = dx * dx + dz * dz;
      if (d2 < min * min && d2 > 0) {
        const k = min / Math.sqrt(d2);
        n.x = c.x + dx * k;
        n.z = c.z + dz * k;
      }
    }
  }

  return {
    // The character the player picked must not also be out in the world.
    setPlayer(id) {
      playerId = id;
      for (const n of guests) if (n.id === id) recast(n);
      for (const n of npcs) {
        n.active = n.id !== id;
        n.g.visible = n.active;
        n.near = false;
        if (n.kind === 'chase') { [n.x, n.z, n.h] = n.home; n.mode = 'idle'; n.v = 0; }
        const i = world.colliders.indexOf(n.collider);
        if (n.active && i < 0) world.colliders.push(n.collider);
        if (!n.active && i >= 0) world.colliders.splice(i, 1);
      }
    },
    // player: { x, z } or null. Returns what happened: [{ kind: 'hello' | 'start' | 'caught', n }]
    update(t, dt, player) {
      cooldown -= dt;
      const events = [];
      // Pit crew: wait by their box, or zip around the car they are working on
      for (const c of crew) {
        let x = c.hx;
        let z = c.hz;
        let h = Math.sin(t * 0.8 + c.phase) * 0.3;
        if (c.job) {
          const j = c.job;
          j.t += dt;
          const k = Math.max(0, Math.min(1, j.t / 0.4, (j.T - j.t) / 0.4)); // dash in, work, dash home
          const along = Math.sin(j.t * 5 + c.phase) * 1.5; // from the front wheel to the back wheel and back
          const wx = j.x + Math.cos(j.h) * c.side * 2.5 + Math.sin(j.h) * along;
          const wz = j.z - Math.sin(j.h) * c.side * 2.5 + Math.cos(j.h) * along;
          x += (wx - x) * k;
          z += (wz - z) * k;
          h = Math.atan2(j.x - x, j.z - z);
          if (j.t >= j.T) c.job = null;
        }
        c.g.position.set(x, 0.03 + Math.abs(Math.sin(t * (c.job ? 14 : 2) + c.phase)) * (c.job ? 0.12 : 0.04), z);
        c.g.rotation.y = h;
      }
      // Guests take turns: someone far from the player swaps with somebody new
      swapIn -= dt;
      if (swapIn <= 0 && guests.length) {
        swapIn = 5;
        const n = guests[Math.floor(Math.random() * guests.length)];
        if (!n.fixed && !(race && race.cars.includes(n)) && (!player || Math.hypot(n.x - player.x, n.z - player.z) > 150)) recast(n);
      }
      for (const n of npcs) {
        if (!n.active) continue;
        if (n.away && (!player || Math.hypot(n.x - player.x, n.z - player.z) > 150)) goHome(n, false); // a visiting star slips off home when nobody is looking
        if (racing(n)) {
          if ((n.mood = (n.mood || 0) - dt) <= 0) { n.mood = 3 + Math.random() * 3; n.raceSpeed = ((n.touring ? 30 : 28) + Math.random() * 5.5) * (race.track?.pace || 1); }
          if (n.touring ? n.s >= n.route.len - 0.5 : laps(n) >= (race.track.laps || RACE_LAPS)) { // over the finish line
            n.done = true;
            race.order.push(n.spec);
            if (n.touring) goHome(n, true);
          }
        }
        if (n.kind === 'drive') drive(n, dt, player);
        if (n.kind === 'chase') chase(n, dt, player, events);

        n.hop = Math.max(0, n.hop - dt);
        const up = n.hop ? Math.sin((1 - n.hop / HOP) * Math.PI) : 0;
        const still = n.kind === 'park' || (n.kind === 'chase' && n.mode === 'idle');
        // Drivers who meet a jump ramp ride up it and fly off the end, like the player does
        let air = 0;
        let tilt = 0;
        if (n.kind === 'drive' && n.route.yAt) { // up and down with the road: onto the highway and into the tunnel
          n.y = air = n.route.yAt(n.s);
          n.vy = 0;
          tilt = -Math.atan((n.route.yAt(n.s + 1) - n.route.yAt(n.s - 1)) / 2); // nose up the ramps, down into the tunnel
        } else if (n.kind === 'drive') {
          const ground = rampHeight(n.x, n.z);
          if (ground >= (n.y || 0)) { n.vy = ground > (n.y || 0) ? Math.min(14, (ground - (n.y || 0)) / Math.max(dt, 0.001)) : 0; n.y = ground; }
          else { n.vy = (n.vy || 0) - 30 * dt; n.y = Math.max(ground, n.y + n.vy * dt); }
          air = n.y;
        } else air = n.lift || 0; // standing on something (the podium)
        n.g.position.set(n.x, Math.sin(t * 2 + n.phase) * 0.035 + 0.035 + up * 0.9 + air, n.z);
        n.g.rotation.y = n.h + (still && !n.steady ? Math.sin(t * 0.6 + n.phase) * 0.12 : 0);
        n.g.rotation.x = tilt - up * 0.12 - Math.max(-0.3, Math.min(0.3, (n.vy || 0) * 0.03)) * (air > 0.05 ? 1 : 0);
        for (const w of n.g.userData.wheels) w.rotation.x += (n.v * dt) / 0.5;
        if (n.g.userData.reel) n.g.userData.reel.rotation.x += dt * (n.mode === 'idle' ? 0.6 : 9);
        n.collider.x = n.x;
        n.collider.z = n.z;
        n.collider.y = air;

        if (!player || n.kind === 'chase') continue;
        const d = Math.hypot(n.x - player.x, n.z - player.z);
        if (d > FAR) n.near = false;
        else if (d < NEAR && !n.near && cooldown <= 0 && !events.length && !(n.guest && n.greeted)) { n.greeted = true; events.push({ kind: 'hello', n: greet(n) }); } // a guest says hello by itself only once
      }
      return events;
    },
    // The crew of pit box i gets to work on a car stopped at { x, z, h } for T seconds.
    pitStop(i, car, T) {
      for (const c of crew) if (c.box === i) c.job = { ...car, t: 0, T };
    },
    // Line the racers up and hold them there. T: a speedway, for a few laps of it; nothing, for the big race.
    gridUp(T = null) {
      for (const n of npcs) if (n.away) goHome(n, false);
      if (!T) { // the big race: one behind the other at the start of the route
        race = { track: null, order: [], waiting: true, cars: npcs.filter((n) => n.active && !n.guest && n.route?.race === TRACK) };
        race.cars.forEach((n, i) => {
          leave(n, tour[i]);
          Object.assign(n, { touring: true, s: 5 + i * 6.5, s0: 0 });
        });
      } else { // a few rows behind the speedway's start line
        for (const id of VISITORS.get(T) || []) {
          const n = npcs.find((q) => q.id === id && q.active);
          if (n) leave(n, guestLane.get(T));
        }
        race = { track: T, order: [], waiting: true, cars: npcs.filter((n) => n.active && n.route?.race === T) };
        const rows = new Map();
        for (const n of race.cars) {
          const row = rows.get(n.route) || 0;
          rows.set(n.route, row + 1);
          const line = n.route.len - T.L; // where the start line is along this lane
          Object.assign(n, { s: line - 7 - row * 9, s0: line });
        }
      }
      for (const n of race.cars) {
        const p = n.route.at(n.s);
        Object.assign(n, { x: p.x, z: p.z, h: p.h, v: 0, hold: true, done: false, mood: 0, ease: 0, greeted: true });
      }
    },
    go() {
      race.waiting = false;
      for (const n of race.cars) n.hold = false;
    },
    // The race is over. With the player's car: says where they came and puts the first three on the podium.
    endRace(playerSpec) {
      if (!race) return null;
      let result = null;
      const rest = race.cars.filter((n) => !n.done).sort((a, b) => (b.s - b.s0) - (a.s - a.s0));
      if (playerSpec) {
        const all = [...race.order, playerSpec, ...rest.map((n) => n.spec)];
        result = { place: race.order.length + 1, of: all.length };
        all.slice(0, 3).forEach((spec, i) => {
          const n = (podiums.get(race.track) || podiums.get(TRACK))[i];
          if (!n) return;
          if (n.fixed) scene.remove(n.g);
          else { n.g.visible = false; out.delete(n.id); }
          const g = makeCar(spec); // a copy, so the real one can keep driving
          scene.add(g);
          Object.assign(n, { id: spec.id + '*', name: spec.name, spec, g, fixed: true, near: true, line: `I am ${spec.name}. I came ${['first', 'second', 'third'][i]}!` });
        });
      }
      for (const n of race.cars) {
        n.hold = false;
        if (n.touring) goHome(n, false);
        else if (n.home) n.away = true; // visiting stars stay until the player has gone
      }
      if (!playerSpec) for (const n of npcs) if (n.away) goHome(n, false); // race called off: straight home
      race = null;
      return result;
    },
    // Honking makes the closest friend nearby hop and say hello again.
    honk(player) {
      const n = nearest(player, 16, ['park', 'drive']);
      return n ? greet(n) : null;
    },
    // The racers at a speedway and how many laps each has done since the last reset (for its scoring tower).
    // In the big race it is how far along the route they are instead (0 to 1).
    standings(T) {
      const on = npcs.filter((n) => n.active && (n.touring ? n.home : n.route)?.race === T);
      const stars = on.filter((n) => !n.guest);
      return (stars.length > 2 ? stars : on).map((n) => ({ spec: n.spec, laps: n.touring ? n.s / n.route.len : (n.s - n.s0) / n.route.len }));
    },
    resetLaps() {
      for (const n of npcs) if (n.route) n.s0 = n.s;
    },
    // Wake a chaser from anywhere in its zone (tipping tractors wakes Frank).
    alarm(id) {
      const n = npcs.find((q) => q.id === id);
      if (n) n.alarm = true;
    },
  };
}
