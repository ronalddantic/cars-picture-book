// The traffic jam puzzle: a car park packed tight with cars. Drag the other cars out of the way (each one only
// slides along its own length) until your car can drive out of the exit. The rules and the levels are in
// jamlogic.js; this is the car park you see and touch. It is a little scene of its own, like the trailers (room.js).
import * as THREE from 'three';
import { CARS, FOLK, MORE, makeCar, canvasTex } from './cars.js';
import { label } from './world.js';
import { N, EXIT_ROW, LEVELS, decode, range, moved, solved, solve } from './jamlogic.js';
import { sfx } from '../audio.js';

const C = 3; // how big one parking space is
const at = (u) => (u - N / 2) * C; // grid -> world
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });

// Who can be in the jam: ordinary cars take two spaces, big ones take three.
const SMALL = [...CARS, ...FOLK.filter((c) => !['fritter', 'frank'].includes(c.id)), ...MORE.filter((c) => c.kind !== 'big' && c.kind !== 'formula')];
const red = MORE.find((c) => c.id === 'red');
const BIG = [red, FOLK.find((c) => c.id === 'fritter'),
  ...[['Blue Bus', '#2b6cff'], ['Green Bus', '#3aa845'], ['Orange Bus', '#ff7a1f'], ['Purple Bus', '#8a4fd1']].map(([name, color], i) => ({ ...red, id: 'bus' + i, name, color, livery: 'stripe' }))];

export function buildJam(env, say) {
  const $ = (id) => document.getElementById(id);
  const scene = new THREE.Scene();
  scene.environment = env;
  scene.environmentIntensity = 0.35;
  scene.background = new THREE.Color(0x8fd3ff);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9a066, 1.15));
  const sun = new THREE.DirectionalLight(0xfff1d6, 1.7);
  sun.position.set(10, 22, 8);
  scene.add(sun);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 300);
  let back = 1;

  // ---------- The car park ----------
  const put = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); scene.add(m); return m; };
  const flat = (w, d, mat, x, z, y) => { const m = put(new THREE.PlaneGeometry(w, d), mat, x, y, z); m.rotation.x = -Math.PI / 2; return m; };
  const S = N * C; // 18 across
  flat(400, 400, std(0xdba56a, { roughness: 1 }), 0, 0, 0);
  flat(S + 1.2, S + 1.2, std(0x3b3b40, { roughness: 1 }), 0, 0, 0.02);
  const paint = std(0x62646e, { roughness: 1 });
  for (let i = 1; i < N; i++) { flat(0.14, S, paint, at(i), 0, 0.03); flat(S, 0.14, paint, 0, at(i), 0.03); }
  const exitZ = at(EXIT_ROW + 0.5);
  flat(60, C, std(0x3b3b40, { roughness: 1 }), S / 2 + 30, exitZ, 0.02); // the way out
  flat(S, C - 0.3, new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.13, depthWrite: false }), 0, exitZ, 0.035); // your car's lane
  const chevrons = canvasTex(256, 64, (c) => { c.strokeStyle = '#ffd21f'; c.lineWidth = 12; c.lineJoin = 'miter'; for (let x = 10; x < 256; x += 64) { c.beginPath(); c.moveTo(x, 8); c.lineTo(x + 30, 32); c.lineTo(x, 56); c.stroke(); } });
  chevrons.wrapS = THREE.RepeatWrapping;
  const arrows = flat(12, 2.2, new THREE.MeshBasicMaterial({ map: chevrons, transparent: true, depthWrite: false }), S / 2 + 7.5, exitZ, 0.04);
  // A kerb all the way round, with a gap for the exit
  const kerb = (w, d, x, z, i) => put(new THREE.BoxGeometry(w, 0.7, d), std(i % 2 ? 0xf5f0e6 : 0xd81e1e), x, 0.35, z);
  for (let i = 0; i < N * 2; i++) {
    const p = at(i / 2 + 0.25);
    kerb(C / 2, 0.6, p, -S / 2 - 0.6, i); kerb(C / 2, 0.6, p, S / 2 + 0.6, i + 1); kerb(0.6, C / 2, -S / 2 - 0.6, p, i + 1);
    if (Math.floor(i / 2) !== EXIT_ROW) kerb(0.6, C / 2, S / 2 + 0.6, p, i);
  }
  for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.5, 4.4, 0.5), std(0x2e8b3d), S / 2 + 0.6, 2.2, exitZ + s * (C / 2 + 0.35));
  put(new THREE.BoxGeometry(0.6, 1.2, C + 1.2), std(0x2e8b3d), S / 2 + 0.6, 4.6, exitZ);
  const exit = label('EXIT ➜', '#2e8b3d', '#fff', 7);
  exit.position.set(S / 2 + 0.6, 6.3, exitZ);
  scene.add(exit);
  const sign = label('Traffic Jam!', '#1565d8', '#fff', 12);
  sign.position.set(0, 4.2, -S / 2 - 3);
  scene.add(sign);
  for (const [x, z, k] of [[-14, -11, 1], [-13.5, 6, 1.2], [14, -12, 1.1], [13, 9, 0.9], [0, -15, 1], [-6, 13.5, 0.8], [7, 13.5, 1]]) { // trees round the outside
    put(new THREE.CylinderGeometry(0.3 * k, 0.4 * k, 2 * k, 8), std(0x9a6a44), x, k, z);
    put(new THREE.IcosahedronGeometry(1.8 * k, 0), std(0x4fb04a, { flatShading: true }), x, 3.2 * k, z);
  }
  const glow = flat(1, 1, new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.55, depthWrite: false }), 0, 0, 0.05); // under your car
  const ghost = flat(1, 1, new THREE.MeshBasicMaterial({ color: 0x4fe06a, transparent: true, opacity: 0.6, depthWrite: false }), 0, 0, 0.06); // hint: slide it to here
  const pointer = put(new THREE.ConeGeometry(0.7, 1.6, 4), new THREE.MeshBasicMaterial({ color: 0x4fe06a }), 0, 0, 0); // hint: this car
  pointer.rotation.x = Math.PI;
  ghost.visible = pointer.visible = false;

  // ---------- A level ----------
  let level = Math.min(LEVELS.length - 1, Number(localStorage.getItem('jam')) || 0);
  let me = null; // the player's car
  let cars = []; // [x, y, length, down] for each car (see jamlogic.js)
  let models = []; // and the model of each one: { g, name, f: where it is shown along its line }
  let moves = 0;
  let won = 0; // seconds since the car got out (0 = still stuck)
  let drag = null;
  let hint = null;
  const box = new THREE.Box3();
  const v = new THREE.Vector3();
  const ray = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const ndc = new THREE.Vector2();

  function model(spec, len, down, flip) {
    const car = makeCar(spec);
    box.setFromObject(car);
    box.getSize(v);
    const k = Math.min((len * C - 0.7) / v.z, (C - 0.6) / v.x);
    box.getCenter(v);
    car.scale.setScalar(k);
    car.position.set(-v.x * k, 0, -v.z * k);
    const g = new THREE.Group();
    g.add(car);
    g.rotation.y = down ? (flip ? Math.PI : 0) : Math.PI / 2; // cars that go across all face the exit
    scene.add(g);
    return { g, car, name: spec.name };
  }
  function place(i) {
    const [x, y, len, down] = cars[i];
    const f = models[i].f;
    models[i].goal = down ? [at(x + 0.5), at(f + len / 2)] : [at(f + len / 2), at(y + 0.5)];
  }
  function clear() {
    for (const m of models) {
      scene.remove(m.g);
      m.g.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
    }
    models = [];
  }
  function load(n) {
    level = (n + LEVELS.length) % LEVELS.length;
    localStorage.setItem('jam', level);
    clear();
    cars = decode(LEVELS[level]);
    let seed = 77 + level * 131; // the same cars turn up in the same level every time
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const small = SMALL.filter((c) => c.id !== me.id);
    const big = BIG.filter((c) => c.id !== me.id);
    models = cars.map(([, , len, down], i) => {
      const pool = len > 2 ? big : small;
      const spec = i === 0 ? me : pool.splice(Math.floor(rand() * pool.length), 1)[0] || red;
      return { ...model(spec, len, down, rand() < 0.5), f: cars[i][down ? 1 : 0] };
    });
    models.forEach((m, i) => { place(i); m.g.position.set(m.goal[0], 0, m.goal[1]); });
    glow.scale.set(cars[0][2] * C - 0.3, C - 0.3, 1);
    moves = won = 0;
    drag = hint = null;
    ghost.visible = pointer.visible = false;
    show();
  }
  function show() {
    $('jam-title').textContent = `🅿️ Traffic Jam · Level ${level + 1} of ${LEVELS.length}`;
    $('jam-moves').textContent = `Moves: ${moves}`;
  }
  // Where on the ground the finger is, in parking spaces.
  function spot(x, y) {
    ray.setFromCamera(ndc.set(x, y), camera);
    return ray.ray.intersectPlane(ground, v) ? [v.x / C + N / 2, v.z / C + N / 2] : null;
  }
  function win() {
    won = 0.001;
    ghost.visible = pointer.visible = false;
    sfx.fanfare();
    sfx.cheer();
    sfx.vroom();
    const last = level === LEVELS.length - 1;
    say(last ? '🏆 You solved them all!' : '🎉 You did it!');
    setTimeout(() => sfx.speak(last ? 'Wow! You solved every traffic jam! You are a parking champion!' : `You did it! The road is clear in ${moves} moves. Here comes the next one!`), 700);
  }

  const api = {
    scene,
    camera,
    fit(aspect) {
      camera.aspect = aspect;
      back = Math.max(1, 1.5 / aspect);
      camera.position.set(2.2, 27 * back, 17 * back);
      camera.lookAt(2.2, 0, 0.8);
      camera.updateProjectionMatrix();
    },
    // Start playing as this car (a spec from cars.js).
    start(spec) {
      me = spec;
      load(level);
      say('🅿️ Traffic Jam!');
      sfx.speak('Traffic jam! Slide the other cars out of the way, so your car can drive out of the exit.');
    },
    stop() { clear(); },
    go(by) { if (!(won > 0)) { sfx.pop(); load(level + by); } },
    again() { sfx.pop(); load(level); },
    // Show the next move: a green arrow over the car to move, and a green patch where it should go.
    hint() {
      if (won || drag) return;
      const moves = solve(cars);
      if (!moves?.length) return;
      const [i, to] = moves[0];
      const [x, y, len, down] = cars[i];
      hint = { i };
      ghost.visible = pointer.visible = true;
      ghost.scale.set(down ? C - 0.5 : len * C - 0.5, down ? len * C - 0.5 : C - 0.5, 1);
      ghost.position.set(down ? at(x + 0.5) : at(to + len / 2), 0.06, down ? at(to + len / 2) : at(y + 0.5));
      sfx.pop();
      say(i ? `💡 Move ${models[i].name}!` : '💡 Drive to the exit!');
      sfx.speak(i ? `Slide ${models[i].name} to the green spot.` : 'The way is clear! Drive your car to the exit.');
    },
    // Finger down at (x, y) on the screen (-1..1): pick up the car under it.
    down(x, y) {
      if (won) return;
      const p = spot(x, y);
      if (!p) return;
      const i = cars.findIndex(([cx, cy, len, down]) => (down ? Math.floor(p[0]) === cx && p[1] >= cy && p[1] < cy + len : Math.floor(p[1]) === cy && p[0] >= cx && p[0] < cx + len));
      if (i < 0) return;
      const down = cars[i][3];
      const [lo, hi] = range(cars, i);
      drag = { i, grab: p[down] - cars[i][down ? 1 : 0], lo, hi, from: cars[i][down ? 1 : 0] };
      sfx.slide();
    },
    move(x, y) {
      if (!drag) return;
      const p = spot(x, y);
      if (!p) return;
      const m = models[drag.i];
      m.f = Math.max(drag.lo, Math.min(drag.hi, p[cars[drag.i][3]] - drag.grab));
      place(drag.i);
    },
    up() {
      if (!drag) return;
      const { i, from } = drag;
      const to = Math.round(models[i].f);
      drag = null;
      models[i].f = to;
      place(i);
      if (to === from) return;
      cars = moved(cars, i, to);
      moves++;
      sfx.slide();
      show();
      hint = null;
      ghost.visible = pointer.visible = false;
      if (solved(cars)) win();
    },
    update(t, dt) {
      models.forEach((m, i) => {
        const k = Math.min(1, dt * 22);
        m.g.position.x += (m.goal[0] - m.g.position.x) * k;
        m.g.position.z += (m.goal[1] - m.g.position.z) * k;
        const held = drag?.i === i;
        m.g.position.y += ((held ? 0.35 : 0) - m.g.position.y) * Math.min(1, dt * 12);
        m.g.rotation.z = hint?.i === i ? Math.sin(t * 14) * 0.05 : 0; // the car to move gives a little wiggle
        const roll = (m.goal[0] - m.g.position.x + m.goal[1] - m.g.position.z) * 2;
        for (const w of m.car.userData.wheels) w.rotation.x += roll;
      });
      if (models.length) {
        glow.position.set(models[0].g.position.x, 0.05, models[0].g.position.z);
        glow.material.opacity = 0.4 + Math.sin(t * 4) * 0.15;
      }
      if (hint) {
        const g = models[hint.i].g;
        pointer.position.set(g.position.x, 4.6 + Math.sin(t * 6) * 0.4, g.position.z);
        pointer.rotation.y = t * 3;
        ghost.material.opacity = 0.45 + Math.sin(t * 6) * 0.2;
      }
      arrows.material.map.offset.x = -(t * 0.6) % 1;
      if (won) { // off it goes, out of the exit and away down the road
        won += dt;
        const m = models[0];
        m.goal[0] += dt * (6 + won * 30);
        m.g.position.x = m.goal[0];
        m.g.position.y = Math.abs(Math.sin(won * 9)) * Math.max(0, 0.5 - won * 0.4);
        if (won > 3.2) load(level + 1);
      }
    },
  };
  return api;
}
