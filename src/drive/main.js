import * as THREE from 'three';
import { CARS, FOLK, MORE, makeCar, shine, towStep } from './cars.js';

const ALL = [...CARS, ...FOLK, ...MORE]; // everyone can be driven
import { buildWorld, PLACES, BOUNDS, TRACK, SPEEDWAYS, RACES, TOKYO_GP, SAND_Z, PIT_BOXES, LOT, rampHeight, levelAt } from './world.js';
import { ceilingAt, inTunnel, TUNNEL } from './tokyo.js';
import { trailerAt, TRAILERS } from './trailers.js';
import { buildRoom } from './room.js';
import { buildJam } from './jam.js';
import { underFalls } from './falls.js';
import { buildNpcs, RACE_LAPS } from './npcs.js';
import { buildTower } from './tower.js';
import { STOPS, START, MIDDLE } from './tour.js';
import { sfx } from '../audio.js';
import { setupPicker, fitAcross } from '../picker.js';
import { view, onLayout, lockLandscape, toApp } from '../book/view.js'; // phones always play sideways

const $ = (id) => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches;

// ---------- Renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
shine(renderer, scene);
const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 1600);
let room = null; // inside a trailer (room.js)
let jam = null; // the traffic jam puzzle (jam.js)
function resize() {
  renderer.setSize(view.w, view.h, false);
  camera.aspect = view.w / view.h;
  camera.updateProjectionMatrix();
  room?.fit(camera.aspect);
  jam?.fit(camera.aspect);
}
onLayout(resize);
resize();

const world = buildWorld(scene);
const npcs = buildNpcs(scene, world);
room = buildRoom(scene.environment, (text) => showBanner(text));
jam = buildJam(scene.environment, (text) => showBanner(text));
resize();
const towers = SPEEDWAYS.map((S) => [S, buildTower(scene, world, S.tower.x, S.tower.z)]); // a scoring tower at each speedway

// ---------- Day / night ----------
let night = localStorage.getItem('night') === '1';
const headlights = new THREE.PointLight(0xfff3c4, 0, 45, 1.5);
headlights.position.set(0, 1.6, 5);
function setNight(v) {
  night = v;
  localStorage.setItem('night', v ? '1' : '0');
  world.setNight(v);
  scene.environmentIntensity = v ? 0.1 : 0.3; // softer reflections at night
  headlights.intensity = v ? 120 : 0;
  document.body.classList.toggle('night', v);
  $('day').classList.toggle('on', !v);
  $('night').classList.toggle('on', v);
}
$('day').onclick = () => setNight(false);
$('night').onclick = () => setNight(true);
setNight(night);

// ---------- Game state ----------
const MAX_SPEED = 42;
const state = {
  mode: 'menu', // 'menu' | 'drive' | 'room' (inside a trailer) | 'jam' (the traffic jam puzzle)
  car: null,
  spec: null,
  x: 0, z: 0, heading: 0, speed: 0,
  y: 0, vy: 0, climb: 0, air: 0, pitch: 0, // jumping: height, up-speed, time in the air
  zone: null,
  starsFound: 0,
  laps: Number(localStorage.getItem('laps')) || 0, // remembered between visits
  passedBackStraight: false,
};
const input = { up: false, down: false, left: false, right: false };

// ---------- Car picker ----------
// Each card's picture is drawn the first time the card is shown (there are a lot of cars).
let thumbKit = null;
function thumbnail(spec) {
  if (!thumbKit) {
    const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    r.setSize(380, 240, false);
    thumbKit = { r, cam: new THREE.PerspectiveCamera(30, 380 / 240, 0.1, 100), fit: new THREE.Box3(), mid: new THREE.Vector3(), size: new THREE.Vector3() };
  }
  const { r, cam, fit, mid, size } = thumbKit;
  const s = new THREE.Scene();
  shine(r, s);
  s.add(new THREE.HemisphereLight(0xffffff, 0x998877, 1.5));
  const d = new THREE.DirectionalLight(0xffffff, 2);
  d.position.set(4, 8, 6);
  const car = makeCar(spec);
  s.add(d, car);
  fit.setFromObject(car); // step back far enough to fit big ones like Frank and Miss Fritter
  fit.getCenter(mid);
  const k = fit.getSize(size).length() / 8.2;
  cam.position.set(mid.x + 6.5 * k, mid.y + 2.7 * k, mid.z + 8.5 * k);
  cam.lookAt(mid);
  r.render(s, cam);
  return r.domElement.toDataURL();
}

const cards = ALL.map((spec) => {
  const b = document.createElement('button');
  b.className = 'car-card';
  b.innerHTML = `<img alt="">${spec.name}${spec.number ? `<small>Number ${spec.number}</small>` : '<small>&nbsp;</small>'}`;
  return $('cars').appendChild(b);
});
const picker = setupPicker({
  specs: ALL, cards, perPage: () => fitAcross(view.h < 560 ? 130 : 165, 3, 6), onGo: (spec) => start(spec),
  onShow: (i) => { const img = cards[i].firstChild; if (!img.src) img.src = thumbnail(ALL[i]); },
});

let greeting = '';
function start(spec) {
  sfx.init();
  lockLandscape();
  if (state.car) scene.remove(state.car);
  state.spec = spec;
  picker.set(spec.id);
  sfx.setCharacter(spec.id);
  state.car = makeCar(spec, { tow: true });
  state.car.rotation.order = 'YXZ'; // turn first, then tip the nose up or down
  state.car.add(headlights);
  fitFlames(state.car);
  state.turbo = state.turboWait = 0;
  scene.add(state.car);
  npcs.setPlayer(spec.id);
  state.mode = 'drive';
  state.zone = null;
  teleport(PLACES[0], true);
  $('menu').classList.add('hidden');
  $('hud').classList.remove('hidden');
  const how = isTouch ? 'Touch where you want to go, and your car drives there!' : 'Hold the mouse button down where you want to go, or use the arrow keys. Press space to honk!';
  $('hint').textContent = isTouch ? '👆 touch where you want to go   ·   find the ⭐ stars' : '🖱️ hold the mouse button where you want to go   ·   ⬆️⬇️⬅️➡️ also drive   ·   SPACE honk   ·   B boost   ·   E doors';
  $('hint').style.opacity = 1;
  setTimeout(() => { $('hint').style.opacity = 0; }, 9000);
  greeting = `Hi ${spec.name}! Welcome to Radiator Springs! ${how}`;
  setTimeout(() => sfx.speak(greeting), 200);
  state.zone = PLACES[0];
  raceLabel();
  showBanner(`${PLACES[0].emoji} ${PLACES[0].name}`);
}

function teleport(place, silent = false) {
  cancelRace(); // going somewhere else ends a race
  state.x = place.spawn.x;
  state.z = place.spawn.z;
  state.heading = place.spawn.h;
  state.speed = 0;
  state.y = state.vy = state.climb = state.air = state.pitch = 0;
  state.passedBackStraight = false;
  updateTower();
  placeCar();
  snapCamera();
  if (!silent) state.zone = null; // re-announce the place
}

// ---------- HUD ----------
PLACES.forEach((p) => {
  const b = document.createElement('button');
  b.innerHTML = `${p.emoji}<span class="label">${p.name}</span>`;
  b.onclick = () => teleport(p);
  $('places').appendChild(b);
});
$('change').onclick = () => {
  cancelRace();
  state.mode = 'menu';
  sfx.engine(-1);
  $('menu').classList.remove('hidden');
  $('hud').classList.add('hidden');
};
$('mute').onclick = () => {
  sfx.setMuted(!sfx.muted);
  $('mute').textContent = sfx.muted ? '🔇' : '🔊';
};

let bannerTimer, cardTimer;
function showBanner(text) {
  $('banner').textContent = text;
  $('banner').classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => $('banner').classList.remove('show'), 3500);
}
function showCard(emoji, text) {
  $('card-emoji').textContent = emoji;
  $('card-text').textContent = text;
  $('card').classList.add('show');
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => $('card').classList.remove('show'), 8000);
}

// ---------- Input ----------
const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
};
addEventListener('keydown', (e) => {
  if (state.mode === 'room' || state.mode === 'jam') { // Escape (or E again) goes back outside; H is a hint in the puzzle
    if (e.code === 'Escape' || e.code === 'KeyE') (state.mode === 'room' ? leaveRoom : leaveJam)();
    if (e.code === 'KeyH' && state.mode === 'jam') jam.hint();
    return;
  }
  if (state.mode !== 'drive') return;
  if (e.code === 'KeyE' && !e.repeat) state.door?.go();
  if (KEYS[e.code]) { input[KEYS[e.code]] = true; pointer.on = false; e.preventDefault(); } // keys take over until the mouse moves again
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) honk(); }
  if (e.code === 'KeyB' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) boost(); }
  if (e.code === 'KeyJ' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); if (!e.repeat) jump(); }
});
addEventListener('keyup', (e) => { if (KEYS[e.code]) input[KEYS[e.code]] = false; });
addEventListener('blur', () => { for (const k in input) input[k] = false; pointer.on = false; });

// ---------- Follow the mouse / finger ----------
// While the mouse button (or a finger) is held down, the car drives to that spot on the ground.
// Let go to stop. Only spots within REACH count, so pointing at the sky or far away does nothing.
// The arrow keys still work and take over while they are pressed.
const REACH = 90;
const pointer = { on: false, x: 0, y: 0 };
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const marker = new THREE.Mesh(new THREE.RingGeometry(1.3, 2, 28), new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.85, depthWrite: false }));
marker.rotation.x = -Math.PI / 2;
marker.visible = false;
scene.add(marker);
{
  const cv = $('game');
  cv.style.touchAction = 'none';
  const aim = (e) => {
    const [ax, ay] = toApp(e.clientX, e.clientY);
    pointer.x = (ax / view.w) * 2 - 1;
    pointer.y = 1 - (ay / view.h) * 2;
  };
  cv.addEventListener('pointerdown', (e) => {
    aim(e);
    if (state.mode === 'drive') pointer.on = true;
    if (state.mode === 'room') room.tap(); // inside a trailer: tap for a hop and a honk
    if (state.mode === 'jam') { cv.setPointerCapture?.(e.pointerId); jam.down(pointer.x, pointer.y); } // in the puzzle: pick a car up
  });
  cv.addEventListener('pointermove', (e) => { aim(e); if (state.mode === 'jam') jam.move(pointer.x, pointer.y); });
  for (const ev of ['pointerup', 'pointercancel']) addEventListener(ev, () => { pointer.on = false; if (state.mode === 'jam') jam.up(); });
  cv.addEventListener('pointerleave', () => { pointer.on = false; });
}
document.querySelectorAll('.pad button').forEach((b) => {
  const key = b.dataset.key;
  const set = (v) => (e) => { e.preventDefault(); input[key] = v; b.classList.toggle('on', v); };
  b.addEventListener('pointerdown', set(true));
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, set(false));
});
$('honk').addEventListener('pointerdown', (e) => { e.preventDefault(); honk(); });
$('jump').addEventListener('pointerdown', (e) => { e.preventDefault(); jump(); });
$('boost').addEventListener('pointerdown', (e) => { e.preventDefault(); boost(); });
$('race').onclick = () => (state.race ? cancelRace() : startRace());
addEventListener('contextmenu', (e) => e.preventDefault());

// Lap counter in the top bar. It is remembered until the reset button is pressed.
function setLaps(n) {
  state.laps = n;
  localStorage.setItem('laps', n);
  const el = $('laps');
  el.querySelector('b').textContent = n;
  el.classList.remove('bump');
  el.getBoundingClientRect();
  el.classList.add('bump');
  updateTower();
}
// Race order for the scoring towers: most laps first; the player wins ties.
// During the big race it is whoever is furthest along the route.
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function updateTower() {
  for (const [S, tower] of towers) {
    const rows = npcs.standings(S).map((r) => ({ label: r.spec.number || r.spec.name[0], color: hex(r.spec.color), laps: state.race === 'tour' ? r.laps : Math.max(0, Math.floor(r.laps)) }));
    if (state.spec) rows.push({ label: state.spec.number || state.spec.name[0], color: hex(state.spec.color), laps: state.race === 'tour' ? state.progress / MIDDLE.len : state.laps + 0.5, me: true });
    tower.set(state.laps, rows.sort((a, b) => b.laps - a.laps));
  }
}
$('lap-reset').onclick = () => {
  npcs.resetLaps();
  setLaps(0);
  state.passedBackStraight = false;
  sfx.pop();
  showBanner('🏁 Laps reset!');
};
$('laps').querySelector('b').textContent = state.laps;
updateTower();

// A character says hello: name banner + their line, spoken.
// Characters only talk when the player comes to them: driving up to someone who is parked (once every few
// minutes each), or honking at anyone (always answered). Cars that just drive past show their name and stay quiet.
function hello(n, asked = false) {
  if (!n) return;
  showBanner(`👋 ${n.name}`);
  if (asked) setTimeout(() => sfx.speak(n.line, n.id), 350);
  else if (n.kind === 'park') setTimeout(() => sfx.speakOnce('hi-' + n.id, n.line, n.id, 240), 350);
}

// ---------- Boosters ----------
// The rocket button (or the B key, or Enter) fires the boosters: flames shoot out of the back and the car
// goes much faster for a few seconds. Then they need a little while to recharge before the next go.
const BOOST = { time: 3, wait: 6, speed: 1.6 }; // seconds of boost, seconds to recharge, how much faster
const flames = new THREE.Group();
{
  const outer = new THREE.ConeGeometry(0.34, 2.4, 10);
  outer.rotateX(-Math.PI / 2); // point backwards
  outer.translate(0, 0, -1.2);
  const inner = new THREE.ConeGeometry(0.17, 1.5, 8);
  inner.rotateX(-Math.PI / 2);
  inner.translate(0, 0, -0.75);
  for (const x of [-0.55, 0.55]) {
    const a = new THREE.Mesh(outer, new THREE.MeshBasicMaterial({ color: 0xff7a1f, transparent: true, opacity: 0.85, depthWrite: false }));
    const b = new THREE.Mesh(inner, new THREE.MeshBasicMaterial({ color: 0xfff3a0 }));
    a.position.x = b.position.x = x;
    flames.add(a, b);
  }
  flames.visible = false;
}
const carBox = new THREE.Box3();
function fitFlames(car) { // at the back of whichever car is being driven, big or small
  carBox.setFromObject(car);
  const tall = carBox.max.y - carBox.min.y;
  flames.position.set(0, carBox.min.y + Math.min(0.9, tall * 0.35), carBox.min.z + 0.1);
  flames.scale.setScalar(Math.max(1, tall / 2.2));
  flames.visible = false;
  car.add(flames);
  state.long = Math.max(0, -carBox.min.z - 3); // how much longer than a car it is (Mack and his trailer): the camera stands further back
}
function boost() {
  if (state.mode !== 'drive' || state.hold || state.pitT > 0 || state.turbo > 0 || state.turboWait > 0) return;
  state.turbo = BOOST.time;
  state.turboWait = BOOST.time + BOOST.wait;
  sfx.vroom();
  sfx.roar();
  showBanner('🚀 Boost!');
  sfx.speakOnce('boost', 'Boosters on! Whoosh!', undefined, 120);
}
// Each frame: count the boost down, flicker the flames and show on the button whether it is ready.
function boostStep(dt, t) {
  state.turbo = Math.max(0, (state.turbo || 0) - dt);
  state.turboWait = Math.max(0, (state.turboWait || 0) - dt);
  const on = state.turbo > 0;
  flames.visible = on;
  if (on) flames.scale.z = (0.8 + Math.sin(t * 47) * 0.2 + Math.sin(t * 31) * 0.15) * flames.scale.x;
  $('boost').classList.toggle('on', on);
  $('boost').classList.toggle('cool', !on && state.turboWait > 0);
  const fov = on ? 72 : 60; // the view stretches out while boosting, so it feels fast
  if (Math.abs(camera.fov - fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 5); camera.updateProjectionMatrix(); }
}

// Hop into the air (the J key, Shift, or the blue button). Works anywhere, not just on ramps.
function jump() {
  if (state.mode !== 'drive' || state.air || state.hold) return;
  state.air = 0.001;
  state.vy = 11;
  sfx.boing();
}

// ---------- The big race ----------
// The Race button lines everyone up on main street in Radiator Springs. After the countdown it is one long
// race through every place in the world (the checkpoints in tour.js), finishing under the flag at the
// Piston Cup Speedway. A beam of light and an arrow over the car show the way to the next checkpoint, and
// at each one the place is explained out loud. The first three get a place on the winners' podium.
const beacon = new THREE.Group();
{
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 150, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe14a, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beam.position.y = 75;
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(7, 0.55, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffd21f, fog: false }));
  hoop.rotation.x = Math.PI / 2;
  hoop.position.y = 0.6;
  beacon.add(beam, hoop);
  beacon.visible = false;
  scene.add(beacon);
}
const arrow = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.2, 4), new THREE.MeshBasicMaterial({ color: 0xffd21f }));
arrow.geometry.rotateX(Math.PI / 2); // point along +z, the way cars face
arrow.scale.set(1, 0.35, 1);
arrow.visible = false;
scene.add(arrow);
const placeOf = (stop) => PLACES.find((p) => p.id === stop.place);
function aimAt(i) { // show the way to checkpoint i
  state.stop = i;
  beacon.position.set(STOPS[i].x, 0, STOPS[i].z);
  beacon.visible = arrow.visible = true;
}

// Which race the Race button starts depends on where you are: at a speedway it is a few laps of that
// speedway, in Tokyo it is the Tokyo Grand Prix; anywhere else it is the big race. The button says which.
const raceHere = () => RACES.find((S) => S.place === state.zone?.id) || null;
const lapsOf = (S) => S.laps || RACE_LAPS;
function raceLabel() {
  const S = raceHere();
  $('race').textContent = `🏁 ${S ? S.name : 'Big race'}!`;
}
let raceTimers = [];
function startRace() {
  const S = raceHere();
  cancelRace();
  const p = S ? S.start || { x: S.x - 6, z: S.z + S.grid, h: Math.PI / 2 } : { ...MIDDLE.at(START.s), h: START.h };
  Object.assign(state, { x: p.x, z: p.z, heading: p.h, speed: 0, y: 0, vy: 0, climb: 0, air: 0, pitch: 0, passedBackStraight: false, progress: START.s });
  state.zone = S ? PLACES.find((q) => q.id === S.place) : PLACES[0];
  state.race = S || 'tour';
  state.hold = true;
  pointer.on = false;
  if (S) setLaps(0);
  npcs.gridUp(S);
  if (!S) aimAt(0);
  if (S?.gates) aimAtGate(0);
  placeCar();
  snapCamera();
  $('race').classList.add('on');
  $('race').textContent = '✖ Stop race';
  const at = (ms, fn) => raceTimers.push(setTimeout(fn, ms));
  showBanner(S ? `🏁 ${S.name}: ${lapsOf(S)} laps! Get ready...` : '🏁 The big race! Get ready...');
  sfx.speak(S === TOKYO_GP ? `The ${S.name}! Up on the highway, down through the tunnel, and criss-cross through the city. ${lapsOf(S)} laps. Get ready.`
    : S ? `The ${S.name}! ${lapsOf(S)} laps. Get ready.` : 'The big race! Drive to every yellow light, all the way to the Piston Cup. Get ready.');
  const wait = S ? 2600 : 4200;
  ['🔴 3', '🔴 2', '🟡 1'].forEach((text, i) => at(wait + i * 1000, () => { showBanner(text); sfx.pop(); }));
  at(wait + 3000, () => { state.hold = false; npcs.go(); showBanner('🟢 GO!'); sfx.vroom(); sfx.speak(S ? 'Go!' : `Go! First stop: ${placeOf(STOPS[0]).name}!`); });
}
function raceOver() {
  state.race = state.hold = false;
  beacon.visible = arrow.visible = false;
  $('race').classList.remove('on');
  raceLabel();
}
function cancelRace() {
  raceTimers.forEach(clearTimeout);
  raceTimers = [];
  if (!state.race) return;
  npcs.endRace(null);
  raceOver();
}
function finishRace() {
  const cup = state.race === 'tour' ? TRACK.name : state.race.name;
  const r = npcs.endRace(state.spec);
  raceOver();
  if (!r) return;
  const nth = r.place === 1 ? '1st' : r.place === 2 ? '2nd' : r.place === 3 ? '3rd' : `${r.place}th`;
  sfx.chime();
  showBanner(r.place === 1 ? '🏆 You won!' : `🏁 You came ${nth}!`);
  sfx.speak(r.place === 1 ? `You won the ${cup}! Ka-chow!` : r.place <= 3 ? `You came ${nth}! You are on the podium!` : `You came ${nth} out of ${r.of}. Great racing!`);
}
// Each frame of the race: has the player reached the next checkpoint?
function raceStep(t) {
  const stop = STOPS[state.stop];
  const d = Math.hypot(stop.x - state.x, stop.z - state.z);
  const from = state.stop ? STOPS[state.stop - 1].s : START.s;
  state.progress = Math.max(from, stop.s - d); // how far along the route (the other racers pace themselves by it)
  beacon.children[1].scale.setScalar(1 + Math.sin(t * 5) * 0.12);
  arrow.position.set(state.x, state.y + 4.6 + Math.sin(t * 6) * 0.2, state.z);
  arrow.rotation.y = Math.atan2(stop.x - state.x, stop.z - state.z);
  if (d > 15 || state.hold) return;
  if (stop.finish) { finishRace(); return; }
  aimAt(state.stop + 1);
  sfx.chime();
  if (stop.quiet) return;
  const place = placeOf(stop);
  showBanner(`${place.emoji} ${place.name}`);
  showCard(place.emoji, stop.say);
  const ahead = STOPS.slice(state.stop).find((q) => !q.quiet); // the next place worth naming
  setTimeout(() => sfx.speak(`${stop.say} ${ahead.finish ? 'Now race to the finish line!' : `Next stop: ${placeOf(ahead).name}!`}`), 300);
}

// The Tokyo Grand Prix: drive through each gate in turn (the beam of light shows the way, up on the highway
// and down in the tunnel too), then over the start line. That is one lap.
function aimAtGate(i) {
  const g = TOKYO_GP.gates[i];
  state.gate = i;
  beacon.position.set(g.x, g.y, g.z);
  beacon.visible = arrow.visible = true;
}
function gateStep(t, prevX) {
  const g = TOKYO_GP.gates[state.gate];
  beacon.children[1].scale.setScalar(1 + Math.sin(t * 5) * 0.12);
  arrow.position.set(state.x, state.y + 4.6 + Math.sin(t * 6) * 0.2, state.z);
  arrow.rotation.y = Math.atan2(g.x - state.x, g.z - state.z);
  if (state.hold || Math.abs(state.y - g.y) > 2.5) return; // (the right level: on the highway, in the tunnel, ...)
  if (g.finish) { // over the line
    if ((prevX - g.x) * (state.x - g.x) > 0 || Math.abs(state.z - g.z) > 8) return;
    setLaps(state.laps + 1);
    sfx.chime();
    if (state.laps >= lapsOf(TOKYO_GP)) { finishRace(); return; }
    showBanner(`🏁 Lap ${state.laps} of ${lapsOf(TOKYO_GP)}!`);
    sfx.speak(`Lap ${state.laps}! One more!`);
  } else {
    if (Math.hypot(g.x - state.x, g.z - state.z) > 10) return;
    sfx.chime();
    showBanner(g.say);
  }
  aimAtGate((state.gate + 1) % TOKYO_GP.gates.length);
}

// ---------- Going inside: the trailers and the traffic jam puzzle ----------
// Both are little scenes of their own (room.js and jam.js), drawn instead of the world while the car is in them.
function goIn(mode) {
  state.mode = mode;
  state.speed = state.turbo = 0;
  state.door = null;
  pointer.on = false;
  for (const k in input) input[k] = false;
  sfx.engine(-1);
  flames.visible = marker.visible = headlights.visible = false;
  $('enter').classList.add('hidden');
  $('hud').classList.add('inside');
  document.body.classList.add('inside');
  $(mode).classList.remove('hidden');
}
function comeOut(x, z, heading) {
  $(state.mode).classList.add('hidden');
  $('hud').classList.remove('inside');
  document.body.classList.remove('inside');
  headlights.visible = true;
  Object.assign(state, { mode: 'drive', x, z, heading, speed: 0, y: 0, vy: 0, climb: 0, air: 0, pitch: 0, left: true }); // left: do not go straight back in
  placeCar();
  snapCamera();
  sfx.pop();
}
function enterRoom(T) {
  goIn('room');
  room.enter(T, state.car, state.spec.id);
}
function leaveRoom() {
  const T = room.inside;
  room.leave();
  scene.add(state.car);
  comeOut(T.x, T.z + 13, 0); // back down the ramp, facing away from the trailer
}
function startJam() {
  goIn('jam');
  jam.start(state.spec);
}
function leaveJam() {
  jam.stop();
  comeOut(LOT.pad.x - 8, LOT.pad.z, -Math.PI / 2);
}
$('enter').onclick = () => state.door?.go();
$('room-out').onclick = leaveRoom;
$('jam-out').onclick = leaveJam;
$('jam-prev').onclick = () => jam.go(-1);
$('jam-next').onclick = () => jam.go(1);
$('jam-again').onclick = () => jam.again();
$('jam-hint').onclick = () => jam.hint();

function honk() {
  sfx.honk();
  hello(npcs.honk(state), true);
  const now = clock.elapsedTime;
  let tipped = 0;
  for (const tr of world.tractors) {
    if (now > tr.until && Math.hypot(tr.x - state.x, tr.z - state.z) < 28) {
      tr.until = now + 4;
      tipped++;
    }
  }
  if (tipped) {
    npcs.alarm('frank'); // tipping tractors wakes Frank
    setTimeout(() => sfx.moo(), 250);
    showBanner(tipped > 1 ? `🚜 ${tipped} tractors tipped! Moooo!` : '🚜 Tractor tipped! Moooo!');
  }
}

// ---------- Driving ----------
const fwd = new THREE.Vector3();
const camTarget = new THREE.Vector3();
const lookAt = new THREE.Vector3();

function placeCar() {
  state.car.position.set(state.x, state.y, state.z);
  state.car.rotation.y = state.heading;
}
let camUp = 0; // for testing: &up=40 lifts the camera for a bird's-eye view
function cameraGoal() {
  fwd.set(Math.sin(state.heading), 0, Math.cos(state.heading));
  const tunnel = inTunnel(state.x, state.z, state.y);
  const far = (tunnel ? 10 : 13) + camUp + (state.long || 0);
  const level = levelAt(state.x, state.z, state.y); // up on the highway or down in the tunnel, the camera comes too
  const hop = state.y - level; // (but only half way up a jump, so the car is seen flying)
  camTarget.set(state.x - fwd.x * far, level + 6.5 + camUp + (state.long || 0) * 0.4 + hop * 0.5, state.z - fwd.z * far);
  lookAt.set(state.x + fwd.x * 5, level + 1.6 + hop * 0.7, state.z + fwd.z * 5);
  // Keep under the roof in the tunnel and under the highway, and between the tunnel walls
  const roof = Math.min(ceilingAt(state.x, state.z, state.y) ?? Infinity, ceilingAt(camTarget.x, camTarget.z, state.y) ?? Infinity);
  if (roof < Infinity) camTarget.y = Math.min(camTarget.y, roof - 0.9);
  if (tunnel) camTarget.z = THREE.MathUtils.clamp(camTarget.z, TUNNEL.z - 4.8, TUNNEL.z + 4.8);
}
function snapCamera() {
  cameraGoal();
  camera.position.copy(camTarget);
  camera.lookAt(lookAt);
}

function drive(dt, t) {
  let gas = (input.up ? 1 : 0) - (input.down ? 1 : 0);
  let steer = (input.left ? 1 : 0) - (input.right ? 1 : 0);
  const onSand = state.z > SAND_Z;
  const inWater = state.y < 0.3 && world.wet(state.x, state.z); // paddling in the river or the pool (not up on the bridge)
  if (inWater && !state.wasWet && Math.abs(state.speed) > 8) { sfx.pop(); showBanner('💦 Splash!'); sfx.speakOnce('river', 'Splash! The water is shallow, so you can drive right through.', undefined, 240); }
  state.wasWet = inWater;
  const washing = inWater && underFalls(state.x, state.z);
  if (washing && !state.washed) { sfx.chime(); showBanner('🚿 Car wash!'); sfx.speakOnce('wash', 'A waterfall car wash! Now you are squeaky clean.', undefined, 120); }
  state.washed = washing;
  let top = onSand || inWater ? 24 : MAX_SPEED * (state.boost > 0 ? 1.25 : 1); // fresh tires from a pit stop make you faster for a while
  state.boost = Math.max(0, (state.boost || 0) - dt);
  boostStep(dt, t);
  if (state.turbo > 0) top *= BOOST.speed;

  // Pit stop: come to a stop in a pit box and the crew changes your tires
  const pit = PIT_BOXES.findIndex((b) => Math.abs(state.z - b.z) < 4 && Math.abs(state.x - b.x) < 6);
  if (pit < 0) state.pitDone = false; // drive out before you can stop again
  if (state.pitT > 0) {
    state.pitT -= dt;
    if (state.pitT <= 0) {
      state.pitT = 0;
      state.boost = 25;
      sfx.chime();
      showBanner('⚡ New tires! Go, go, go!');
      sfx.speakOnce('pit-done', 'New tires! Now you are super fast. Go, go, go!', undefined, 90);
    }
  } else if (pit >= 0 && !state.pitDone && !state.hold && !state.air && Math.abs(state.speed) < 6) {
    state.pitDone = true;
    state.pitT = 3;
    state.speed = 0;
    npcs.pitStop(pit, { x: state.x, z: state.z, h: state.heading }, 3);
    showBanner('🔧 Pit stop!');
    sfx.speakOnce('pit', 'Pit stop! The crew is changing your tires.', undefined, 90);
    for (let i = 0; i < 4; i++) setTimeout(() => sfx.pop(), 500 + i * 550);
  }

  marker.visible = false;
  if (pointer.on && !gas && !steer) { // follow the mouse / finger
    ray.setFromCamera(ndc.set(pointer.x, pointer.y), camera);
    const o = ray.ray.origin;
    const d = ray.ray.direction;
    const k = d.y < -0.02 ? -o.y / d.y : Infinity; // pointing at the sky: nowhere to go
    const tx = o.x + d.x * k;
    const tz = o.z + d.z * k;
    const dist = Math.hypot(tx - state.x, tz - state.z);
    if (!(dist <= REACH)) {
      if (Math.abs(state.speed) > 0.5) gas = -Math.sign(state.speed) * 0.5; // too far away: roll to a stop
    } else if (dist > 5) {
      const want = Math.atan2(tx - state.x, tz - state.z) - state.heading;
      steer = THREE.MathUtils.clamp(Math.atan2(Math.sin(want), Math.cos(want)) * 2.2, -1, 1);
      gas = 1;
      top = Math.min(top, 10 + dist * 1.1); // close to the pointer: go gently
      marker.visible = true;
      marker.position.set(tx, 0.25, tz);
      marker.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
    } else if (Math.abs(state.speed) > 0.5) gas = -Math.sign(state.speed) * 0.5; // on the car: stop
  }

  if (state.turbo > 0 && gas >= 0) { gas = 1; state.speed += 45 * dt; } // boosters push the car along by themselves
  if (state.hold || state.pitT > 0) { gas = 0; steer = 0; state.speed = 0; marker.visible = false; } // waiting for the green light, or for the pit crew

  if (gas) {
    const braking = Math.sign(gas) !== Math.sign(state.speed) && state.speed !== 0;
    state.speed += gas * (braking ? 55 : 22) * dt;
  } else {
    state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), 14 * dt);
  }
  if (state.speed > top) state.speed = Math.max(top, state.speed - 40 * dt);
  state.speed = Math.max(-14, state.speed);

  const turn = steer * 2.1 * THREE.MathUtils.clamp(state.speed / 9, -1, 1);
  state.heading += turn * dt;
  towStep(state.car, turn, state.speed, dt); // Mack's trailer swings round behind him
  const prevX = state.x;
  const prevZ = state.z;
  state.x += Math.sin(state.heading) * state.speed * dt;
  state.z += Math.cos(state.heading) * state.speed * dt;

  // World edges
  const cx = THREE.MathUtils.clamp(state.x, BOUNDS.minX, BOUNDS.maxX);
  const cz = THREE.MathUtils.clamp(state.z, BOUNDS.minZ, BOUNDS.maxZ);
  if (cx !== state.x || cz !== state.z) { state.x = cx; state.z = cz; state.speed *= 0.9; }

  // Bump into things (gently). Things have a bottom (y) and a height (h): a car can jump over low ones like
  // rails, and things on another level (up on the highway, down in the tunnel) are not in the way at all.
  // Only driving into something slows the car down; brushing past it, or past a car in the next lane, does not.
  const hx = Math.sin(state.heading) * Math.sign(state.speed);
  const hz = Math.cos(state.heading) * Math.sign(state.speed);
  for (const c of world.colliders) {
    const bottom = c.y || 0;
    if (state.y + 1.2 <= bottom || state.y >= bottom + (c.h ?? Infinity)) continue;
    const dx = state.x - c.x;
    const dz = state.z - c.z;
    const min = c.r + (c.car ? 1.1 : 1.6);
    const d2 = dx * dx + dz * dz;
    if (d2 < min * min) {
      const d = Math.sqrt(d2) || 0.001;
      state.x = c.x + (dx / d) * min;
      state.z = c.z + (dz / d) * min;
      const into = -(hx * dx + hz * dz) / d; // 1: head on, 0: sliding along it
      if (into > 0) state.speed *= Math.exp(-into * into * 12 * dt);
    }
  }

  // Ramps: drive up the arrows and fly off the top
  let ground = rampHeight(state.x, state.z, state.y);
  if (ground > state.y + 1) { // the tall end or the side of a ramp is a wall
    state.x = prevX;
    state.z = prevZ;
    state.speed *= -0.3;
    ground = rampHeight(state.x, state.z, state.y);
  }
  const sx = Math.sin(state.heading) * 0.4;
  const sz = Math.cos(state.heading) * 0.4;
  let nose = 0; // which way the nose should tip
  if (state.air) {
    state.air += dt;
    state.vy -= 30 * dt;
    state.y += state.vy * dt;
    nose = -Math.atan2(state.vy, Math.max(Math.abs(state.speed), 10)) * Math.sign(state.speed || 1) * 0.7;
    if (state.y <= ground) { // landed
      state.y = ground;
      if (state.air > 0.45) {
        sfx.pop();
        showBanner(state.air > 0.8 ? '🚀 Huge jump!' : '🚀 Jump!');
        if (state.air > 0.8) sfx.speakOnce('jump', 'Wow! What a jump!', undefined, 60);
      }
      state.air = 0;
      state.vy = 0;
    }
  } else if (ground < state.y - 0.2) { // drove off the top
    state.air = dt;
    state.vy = Math.max(0, state.climb);
    if (state.vy > 5) sfx.vroom();
  } else {
    state.climb = (ground - state.y) / Math.max(dt, 0.001);
    state.y = ground;
    if (ground !== 0) nose = -Math.atan((rampHeight(state.x + sx, state.z + sz, state.y) - rampHeight(state.x - sx, state.z - sz, state.y)) / 0.8);
  }
  state.pitch += (nose - state.pitch) * Math.min(1, dt * 10);

  placeCar();
  state.car.rotation.x = state.pitch;
  state.car.rotation.z = -steer * state.speed * 0.0022;
  state.car.position.y = state.y + (state.pitT > 0 ? 0.35 : 0) + ((onSand || inWater) && !state.air ? Math.sin(t * 18) * 0.03 * Math.abs(state.speed) / 24 : 0);
  for (const w of state.car.userData.wheels) w.rotation.x += (state.speed * dt) / 0.5;
  if (state.car.userData.reel) state.car.userData.reel.rotation.x += dt * (0.6 + Math.abs(state.speed) * 0.25); // Frank's blades
  sfx.engine(Math.abs(state.speed) / MAX_SPEED);

  // Stars
  for (const s of world.stars) {
    if (!s.taken && Math.hypot(s.x - state.x, s.z - state.z) < 4.5) {
      s.taken = true;
      s.mesh.visible = false;
      state.starsFound++;
      $('stars').textContent = `⭐ ${state.starsFound} / ${world.stars.length}`;
      sfx.chime();
      showCard(s.fact.emoji, s.fact.text);
      const all = state.starsFound === world.stars.length ? ' Wow! You found every star! Ka-chow!' : '';
      setTimeout(() => sfx.speak(s.fact.text + all), 450);
    }
  }

  // Laps, at either speedway: cross the back straight, then the start line
  for (const T of SPEEDWAYS) {
    const dzT = state.z - T.z;
    const crossed = (prevX - T.x) * (state.x - T.x) < 0;
    if (!crossed || Math.abs(dzT) <= T.inner || Math.abs(dzT) >= T.outer) continue;
    if (dzT < 0) state.passedBackStraight = T;
    else if (state.passedBackStraight === T) {
      state.passedBackStraight = false;
      setLaps(state.laps + 1);
      if (state.race === 'tour') continue; // in the big race, laps are counted quietly
      sfx.chime();
      if (state.race === T && state.laps >= RACE_LAPS) { finishRace(); continue; }
      showBanner(state.race === T ? `🏁 Lap ${state.laps} of ${RACE_LAPS}!` : `🏁 Lap ${state.laps}!`);
      sfx.speak(`Lap ${state.laps}!`);
    }
  }
  if (state.race === 'tour') raceStep(t);
  if (state.race === TOKYO_GP) gateStep(t, prevX);

  // Which place are we in?
  // The place we are in: where places overlap, the one whose middle we are closest to (for its size)
  let zone = null;
  let best = 1;
  for (const p of PLACES) {
    const k = Math.hypot(p.x - state.x, p.z - state.z) / p.r;
    if (k < best) { best = k; zone = p; }
  }
  if (zone && zone !== state.zone && !state.race) { // (the big race introduces the places itself)
    showBanner(`${zone.emoji} ${zone.name}`);
    sfx.speakOnce('zone-' + zone.id, zone.say); // each place is introduced once
  }
  if (zone && zone !== state.zone) { state.zone = zone; if (!state.race) raceLabel(); }

  // Doors: the ramp of a team's trailer, or the yellow ring in the car park. A button offers the way in (the E key
  // presses it), and driving right up the ramp or onto the ring goes straight in.
  let door = null;
  if (!state.race && !state.hold) {
    const tr = trailerAt(state.x, state.z);
    const ring = Math.hypot(state.x - LOT.pad.x, state.z - LOT.pad.z);
    if (tr) door = { text: `🚪 Go inside ${tr.T.name}'s trailer`, go: () => enterRoom(tr.T), now: tr.onRamp && Math.cos(state.heading) < -0.3 && state.speed > 1 };
    else if (ring < 10) door = { text: '🧩 Play Traffic Jam!', go: startJam, now: ring < 3.2 };
  }
  if (!door) state.left = false; // away from every door: the next one opens by itself again
  if (door?.text !== state.door?.text) {
    $('enter').textContent = door?.text || '';
    $('enter').classList.toggle('hidden', !door);
  }
  state.door = door;
  if (door?.now && !state.left && !state.air) { door.go(); return; }

  // Chase camera (quicker in the tunnel, so it does not poke through the roof on the way in)
  cameraGoal();
  camera.position.lerp(camTarget, 1 - Math.exp(-(inTunnel(state.x, state.z, state.y) ? 10 : 4) * dt));
  camera.lookAt(lookAt);
}

// ---------- Main loop ----------
const clock = new THREE.Clock();
$('stars').textContent = `⭐ 0 / ${world.stars.length}`;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  if (state.mode === 'room' || state.mode === 'jam') { // inside: the world waits outside
    const inside = state.mode === 'room' ? room : jam;
    inside.update(t, dt);
    renderer.render(inside.scene, inside.camera);
    return;
  }
  if (state.mode === 'drive') world.update(t, dt, state.x, state.z);
  else world.update(t, dt);
  const events = npcs.update(t, dt, state.mode === 'drive' ? state : null);
  if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) updateTower(); // refresh the race order twice a second
  if (state.mode === 'drive') {
    drive(dt, t);
    for (const e of events) {
      if (e.kind === 'hello' && !state.race) hello(e.n); // no chatting during a race
      if (e.kind === 'start') { // a chaser woke up
        sfx.roar();
        showBanner(`${e.n.emoji} ${e.n.name} is chasing you!`);
        setTimeout(() => sfx.speakOnce('chase-' + e.n.id, e.n.hello, e.n.id, 120), 400);
      }
      if (e.kind === 'caught') { // harmless: a bump and a head start
        sfx.boing();
        state.speed *= -0.3;
        showBanner(`💥 ${e.n.name} got you!`);
        setTimeout(() => sfx.speakOnce('caught-' + e.n.id, e.n.caught, e.n.id, 45), 300);
      }
    }
  } else {
    // Slow fly-around of Radiator Springs behind the car picker
    camera.position.set(Math.sin(t * 0.12) * 95, 42, Math.cos(t * 0.12) * 95);
    camera.lookAt(0, 4, 0);
  }
  renderer.render(scene, camera);
});

// Shortcuts for testing: /?car=storm&night=1 jumps straight into driving at night.
const params = new URLSearchParams(location.search);
if (params.has('night')) setNight(params.get('night') === '1');
// The game starts straight away as Lightning McQueen; the 🚗 button opens the car picker.
const auto = ALL.find((c) => c.id === params.get('car')) || ALL.find((c) => c.id === 'lightning');
// Browsers keep sound and full screen switched off until the first touch or key press, so the first one
// turns them on and says the welcome again (the first try was silent).
const wake = () => {
  removeEventListener('pointerdown', wake);
  removeEventListener('keydown', wake);
  sfx.init();
  lockLandscape();
  if (state.mode === 'drive' && greeting) sfx.speak(greeting);
};
addEventListener('pointerdown', wake);
addEventListener('keydown', wake);
camUp = Number(params.get('up')) || 0;
if (auto) {
  start(auto);
  if (params.has('x')) { // camera spot for testing: &x=..&z=..&h=..
    state.x = Number(params.get('x'));
    state.z = Number(params.get('z') || 0);
    state.heading = Number(params.get('h') || 0);
    placeCar();
    snapCamera();
  }
  if (params.has('race')) startRace(); // &race=1 starts the big race straight away
  if (params.has('boost')) boost(); // &boost=1 fires the boosters straight away
  const inside = TRAILERS.find((T) => T.id === params.get('room')); // &room=lightning goes straight inside that trailer
  if (inside) enterRoom(inside);
  if (params.has('jam')) startJam(); // &jam=1 starts the traffic jam puzzle
}
