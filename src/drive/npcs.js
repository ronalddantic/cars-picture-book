// Characters who live in the 3D world.
//  - PARKED: stand at a spot and say hello when the player drives up or honks.
//  - DRIVERS: cruise around a route (racers lap the speedway, Mater patrols main street, ...).
//  - CHASERS: wake up when the player comes close and chase them (Doc, Miss Fritter, Frank).
//    Being caught is harmless: a bump, a laugh, and a head start to get away again.
import * as THREE from 'three';
import { CARS, FOLK, makeCar } from './cars.js';
import { TRACK, label } from './world.js';

export const ARENA = { x: 270, z: 200, r: 46 }; // Thunder Hollow, Miss Fritter's mud ring

// id, x, z, heading (0 = facing +z / south), collider radius, what they say
const PARKED = [
  ['luigi', 3, -15, 0.25, 1.5, 'Hi! I am Luigi. I sell tires.'],
  ['guido', 9, -13.5, -0.3, 1.0, 'Pit stop! I am Guido. I change tires super fast.'],
  ['flo', -32, -12.5, 0.2, 2.2, 'Hi honey! I am Flo. Come and fill up at my café.'],
  ['ramone', 46, -15, -0.2, 2.2, 'Hey! I am Ramone. I paint cars.'],
  ['sarge', -70, -15, 0.15, 2.0, 'Attention! I am Sarge. I am a jeep.'],
  ['sally', -32, 310, Math.PI + 0.5, 2.1, 'Hi! I am Sally. I love the beach.'],
  ['fillmore', 78, 302, Math.PI - 0.6, 2.2, 'Hey, man. I am Fillmore. The ocean is groovy.'],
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
// A lap of the speedway, r units out from the middle of the infield.
function lap(r) {
  const pts = [];
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; pts.push([TRACK.x + TRACK.L + r * Math.sin(a), r * Math.cos(a)]); }
  for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; pts.push([TRACK.x - TRACK.L - r * Math.sin(a), -r * Math.cos(a)]); }
  return Object.assign(loop(pts), { race: true }); // counts on the scoring tower
}
// Out along one lane and back along the other.
const patrol = (x1, z1, x2, z2, lane) => (x1 === x2
  ? loop([[x1 - lane, z1], [x1 - lane, z2], [x1, z2 + 5], [x1 + lane, z2], [x1 + lane, z1], [x1, z1 - 5]])
  : loop([[x1, z1 + lane], [x2, z1 + lane], [x2 + 5, z1], [x2, z1 - lane], [x1, z1 - lane], [x1 - 5, z1]]));

// id, route, speed, where on the route they start (0..1), collider radius, what they say
const DRIVERS = [
  ['lightning', lap(44), 31, 0.0, 2.2, 'Ka-chow! I am Lightning McQueen.'],
  ['storm', lap(47.5), 33, 0.2, 2.2, 'I am Jackson Storm. Try to keep up.'],
  ['king', lap(51), 29, 0.45, 2.3, 'Hello there. I am The King.'],
  ['chick', lap(54.5), 30, 0.65, 2.2, 'I am Chick Hicks. I always want to win.'],
  ['francesco', lap(58), 32, 0.85, 2.2, 'Ciao! I am Francesco, from Italy.'],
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

const NEAR = 9;
const FAR = 15;
const HOP = 0.6;
const turnTo = (h, goal, max) => {
  const d = Math.atan2(Math.sin(goal - h), Math.cos(goal - h));
  return h + Math.max(-max, Math.min(max, d));
};

export function buildNpcs(scene, world) {
  const specs = [...CARS, ...FOLK];
  const make = (id, scale = 1) => {
    const spec = specs.find((c) => c.id === id);
    const g = makeCar(spec);
    g.scale.setScalar(scale);
    scene.add(g);
    return { id, name: spec.name, spec, g, hop: 0, near: false, active: true, v: 0 };
  };
  const npcs = [];

  PARKED.forEach(([id, x, z, h, r, line], i) => {
    npcs.push({ ...make(id), kind: 'park', line, x, z, h, h0: h, phase: i * 1.7, collider: { x, z, r } });
  });
  DRIVERS.forEach(([id, route, speed, at, r, line], i) => {
    const p = route.at(at * route.len);
    npcs.push({ ...make(id), kind: 'drive', line, route, speed, s: at * route.len, s0: at * route.len, x: p.x, z: p.z, h: p.h, phase: i, collider: { x: p.x, z: p.z, r } });
  });
  CHASERS.forEach((c, i) => {
    const [x, z, h] = c.home;
    npcs.push({ ...make(c.id, c.scale), ...c, kind: 'chase', line: c.hello, mode: 'idle', x, z, h, pause: 0, timer: 0, phase: i * 2.1, collider: { x, z, r: c.r } });
  });
  for (const n of npcs) world.colliders.push(n.collider);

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
    cooldown = 2.5;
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

  function drive(n, dt, player) {
    // Slow down politely if the player is right in front
    let want = n.speed;
    if (player) {
      const dx = player.x - n.x;
      const dz = player.z - n.z;
      const ahead = dx * Math.sin(n.h) + dz * Math.cos(n.h);
      if (ahead > 0 && ahead < 11 && Math.abs(dx * Math.cos(n.h) - dz * Math.sin(n.h)) < 3.2) want = 0;
    }
    n.v += Math.max(-40 * dt, Math.min(12 * dt, want - n.v));
    n.s += n.v * dt;
    const p = n.route.at(n.s);
    n.x = p.x;
    n.z = p.z;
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
      for (const n of npcs) {
        if (!n.active) continue;
        if (n.kind === 'drive') drive(n, dt, player);
        if (n.kind === 'chase') chase(n, dt, player, events);

        n.hop = Math.max(0, n.hop - dt);
        const up = n.hop ? Math.sin((1 - n.hop / HOP) * Math.PI) : 0;
        const still = n.kind === 'park' || (n.kind === 'chase' && n.mode === 'idle');
        n.g.position.set(n.x, Math.sin(t * 2 + n.phase) * 0.035 + 0.035 + up * 0.9, n.z);
        n.g.rotation.y = n.h + (still ? Math.sin(t * 0.6 + n.phase) * 0.12 : 0);
        n.g.rotation.x = -up * 0.12;
        for (const w of n.g.userData.wheels) w.rotation.x += (n.v * dt) / 0.5;
        if (n.g.userData.reel) n.g.userData.reel.rotation.x += dt * (n.mode === 'idle' ? 0.6 : 9);
        n.collider.x = n.x;
        n.collider.z = n.z;

        if (!player || n.kind === 'chase') continue;
        const d = Math.hypot(n.x - player.x, n.z - player.z);
        if (d > FAR) n.near = false;
        else if (d < NEAR && !n.near && cooldown <= 0 && !events.length) events.push({ kind: 'hello', n: greet(n) });
      }
      return events;
    },
    // Honking makes the closest friend nearby hop and say hello again.
    honk(player) {
      const n = nearest(player, 16, ['park', 'drive']);
      return n ? greet(n) : null;
    },
    // Laps each racer on the speedway has done since the last reset (for the scoring tower).
    standings() {
      return npcs.filter((n) => n.active && n.route?.race).map((n) => ({ spec: n.spec, laps: (n.s - n.s0) / n.route.len }));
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
