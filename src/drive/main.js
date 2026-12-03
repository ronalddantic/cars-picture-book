import * as THREE from 'three';
import { CARS, FOLK, makeCar } from './cars.js';

const ALL = [...CARS, ...FOLK]; // everyone can be driven
import { buildWorld, PLACES, BOUNDS, TRACK, SAND_Z, rampHeight } from './world.js';
import { buildNpcs } from './npcs.js';
import { buildTower } from './tower.js';
import { sfx } from '../audio.js';
import { view, onLayout, lockLandscape, toApp } from '../book/view.js'; // phones always play sideways

const $ = (id) => document.getElementById(id);
const isTouch = matchMedia('(pointer: coarse)').matches;

// ---------- Renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('game'), antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 1600);
function resize() {
  renderer.setSize(view.w, view.h, false);
  camera.aspect = view.w / view.h;
  camera.updateProjectionMatrix();
}
onLayout(resize);
resize();

const world = buildWorld(scene);
const npcs = buildNpcs(scene, world);
const tower = buildTower(scene, world, TRACK.x + 22, TRACK.z);

// ---------- Day / night ----------
let night = localStorage.getItem('night') === '1';
const headlights = new THREE.PointLight(0xfff3c4, 0, 45, 1.5);
headlights.position.set(0, 1.6, 5);
function setNight(v) {
  night = v;
  localStorage.setItem('night', v ? '1' : '0');
  world.setNight(v);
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
  mode: 'menu', // 'menu' | 'drive'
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
function thumbnails() {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setSize(380, 240, false);
  const cam = new THREE.PerspectiveCamera(30, 380 / 240, 0.1, 100);
  const fit = new THREE.Box3();
  const mid = new THREE.Vector3();
  const size = new THREE.Vector3();
  return ALL.map((spec) => {
    const s = new THREE.Scene();
    s.add(new THREE.HemisphereLight(0xffffff, 0x998877, 1.8));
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
  });
}

const thumbs = thumbnails();
ALL.forEach((spec, i) => {
  const b = document.createElement('button');
  b.className = 'car-card';
  b.innerHTML = `<img src="${thumbs[i]}" alt="">${spec.name}${spec.number ? `<small>Number ${spec.number}</small>` : '<small>&nbsp;</small>'}`;
  b.onclick = () => start(spec);
  $('cars').appendChild(b);
});

// When the screen is too small to show everyone, the picker gets pages (◀ ▶).
let pickPage = 0;
function layoutPicker() {
  const per = view.h < 560 ? Math.max(3, Math.min(6, Math.floor((view.w - 130) / 124))) : view.w < 900 ? 9 : ALL.length;
  const pages = Math.ceil(ALL.length / per);
  pickPage = Math.max(0, Math.min(pages - 1, pickPage));
  [...$('cars').children].forEach((b, i) => { b.hidden = Math.floor(i / per) !== pickPage; });
  $('pg-prev').style.visibility = pickPage > 0 ? 'visible' : 'hidden';
  $('pg-next').style.visibility = pickPage < pages - 1 ? 'visible' : 'hidden';
  $('pg-prev').hidden = $('pg-next').hidden = pages < 2;
  $('pg-dots').innerHTML = pages < 2 ? '' : Array.from({ length: pages }, (_, i) => `<i class="${i === pickPage ? 'on' : ''}"></i>`).join('');
}
$('pg-prev').onclick = () => { pickPage--; sfx.pop(); layoutPicker(); };
$('pg-next').onclick = () => { pickPage++; sfx.pop(); layoutPicker(); };
onLayout(layoutPicker);
layoutPicker();

function start(spec) {
  sfx.init();
  lockLandscape();
  if (state.car) scene.remove(state.car);
  state.spec = spec;
  sfx.setCharacter(spec.id);
  state.car = makeCar(spec);
  state.car.rotation.order = 'YXZ'; // turn first, then tip the nose up or down
  state.car.add(headlights);
  scene.add(state.car);
  npcs.setPlayer(spec.id);
  state.mode = 'drive';
  state.zone = null;
  teleport(PLACES[0], true);
  $('menu').classList.add('hidden');
  $('hud').classList.remove('hidden');
  const how = isTouch ? 'Touch where you want to go, and your car drives there!' : 'Move the mouse and your car follows it. Press space to honk!';
  $('hint').textContent = isTouch ? '👆 touch where you want to go   ·   find the ⭐ stars' : '🖱️ the car follows the mouse   ·   ⬆️⬇️⬅️➡️ also drive   ·   SPACE honk';
  $('hint').style.opacity = 1;
  setTimeout(() => { $('hint').style.opacity = 0; }, 9000);
  setTimeout(() => sfx.speak(`Hi ${spec.name}! Welcome to Radiator Springs! ${how}`), 200);
  state.zone = PLACES[0];
  showBanner(`${PLACES[0].emoji} ${PLACES[0].name}`);
}

function teleport(place, silent = false) {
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
  if (state.mode !== 'drive') return;
  if (KEYS[e.code]) { input[KEYS[e.code]] = true; pointer.on = false; e.preventDefault(); } // keys take over until the mouse moves again
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) honk(); }
});
addEventListener('keyup', (e) => { if (KEYS[e.code]) input[KEYS[e.code]] = false; });
addEventListener('blur', () => { for (const k in input) input[k] = false; pointer.on = false; });

// ---------- Follow the mouse / finger ----------
// The car drives to the spot on the ground under the mouse (or under a finger that is held down).
// Put the mouse on the car to stop. The arrow keys still work and take over while they are pressed.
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
  cv.addEventListener('pointerdown', (e) => { aim(e); pointer.on = true; });
  cv.addEventListener('pointermove', (e) => { aim(e); if (e.pointerType === 'mouse') pointer.on = true; });
  for (const ev of ['pointerup', 'pointercancel']) cv.addEventListener(ev, (e) => { if (e.pointerType !== 'mouse') pointer.on = false; });
  cv.addEventListener('pointerleave', () => { pointer.on = false; });
}
document.querySelectorAll('.pad button').forEach((b) => {
  const key = b.dataset.key;
  const set = (v) => (e) => { e.preventDefault(); input[key] = v; b.classList.toggle('on', v); };
  b.addEventListener('pointerdown', set(true));
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, set(false));
});
$('honk').addEventListener('pointerdown', (e) => { e.preventDefault(); honk(); });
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
// Race order for the scoring tower: most laps first; the player wins ties.
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
function updateTower() {
  const rows = npcs.standings().map((r) => ({ label: r.spec.number || r.spec.name[0], color: hex(r.spec.color), laps: Math.floor(r.laps) }));
  if (state.spec) rows.push({ label: state.spec.number || state.spec.name[0], color: hex(state.spec.color), laps: state.laps + 0.5, me: true });
  tower.set(state.laps, rows.sort((a, b) => b.laps - a.laps));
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
function hello(n) {
  if (!n) return;
  showBanner(`👋 ${n.name}`);
  setTimeout(() => sfx.speak(n.line, n.id), 350);
}

function honk() {
  sfx.honk();
  hello(npcs.honk(state));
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
function cameraGoal() {
  fwd.set(Math.sin(state.heading), 0, Math.cos(state.heading));
  camTarget.set(state.x - fwd.x * 13, 6.5 + state.y * 0.5, state.z - fwd.z * 13);
  lookAt.set(state.x + fwd.x * 5, 1.6 + state.y * 0.7, state.z + fwd.z * 5);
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
  let top = onSand ? 24 : MAX_SPEED;

  marker.visible = false;
  if (pointer.on && !gas && !steer) { // follow the mouse / finger
    ray.setFromCamera(ndc.set(pointer.x, pointer.y), camera);
    const o = ray.ray.origin;
    const d = ray.ray.direction;
    const k = d.y < -0.02 ? Math.min(400, -o.y / d.y) : 400; // pointing at the sky: aim far away
    const tx = o.x + d.x * k;
    const tz = o.z + d.z * k;
    const dist = Math.hypot(tx - state.x, tz - state.z);
    if (dist > 5) {
      const want = Math.atan2(tx - state.x, tz - state.z) - state.heading;
      steer = THREE.MathUtils.clamp(Math.atan2(Math.sin(want), Math.cos(want)) * 2.2, -1, 1);
      gas = 1;
      top = Math.min(top, 10 + dist * 1.1); // close to the pointer: go gently
      marker.visible = k < 400;
      marker.position.set(tx, 0.25, tz);
      marker.scale.setScalar(1 + Math.sin(t * 6) * 0.12);
    } else if (Math.abs(state.speed) > 0.5) gas = -Math.sign(state.speed) * 0.5; // on the car: stop
  }

  if (gas) {
    const braking = Math.sign(gas) !== Math.sign(state.speed) && state.speed !== 0;
    state.speed += gas * (braking ? 55 : 22) * dt;
  } else {
    state.speed -= Math.sign(state.speed) * Math.min(Math.abs(state.speed), 14 * dt);
  }
  if (state.speed > top) state.speed = Math.max(top, state.speed - 40 * dt);
  state.speed = Math.max(-14, state.speed);

  state.heading += steer * 2.1 * dt * THREE.MathUtils.clamp(state.speed / 9, -1, 1);
  const prevX = state.x;
  const prevZ = state.z;
  state.x += Math.sin(state.heading) * state.speed * dt;
  state.z += Math.cos(state.heading) * state.speed * dt;

  // World edges
  const cx = THREE.MathUtils.clamp(state.x, BOUNDS.minX, BOUNDS.maxX);
  const cz = THREE.MathUtils.clamp(state.z, BOUNDS.minZ, BOUNDS.maxZ);
  if (cx !== state.x || cz !== state.z) { state.x = cx; state.z = cz; state.speed *= 0.9; }

  // Bump into things (gently)
  for (const c of world.colliders) {
    const dx = state.x - c.x;
    const dz = state.z - c.z;
    const min = c.r + 1.6;
    const d2 = dx * dx + dz * dz;
    if (d2 < min * min) {
      const d = Math.sqrt(d2) || 0.001;
      state.x = c.x + (dx / d) * min;
      state.z = c.z + (dz / d) * min;
      state.speed *= 0.92;
    }
  }

  // Ramps: drive up the arrows and fly off the top
  let ground = rampHeight(state.x, state.z);
  if (ground > state.y + 1) { // the tall end or the side of a ramp is a wall
    state.x = prevX;
    state.z = prevZ;
    state.speed *= -0.3;
    ground = rampHeight(state.x, state.z);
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
        if (state.air > 0.8) sfx.speak('Wow! What a jump!');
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
    if (ground > 0) nose = -Math.atan((rampHeight(state.x + sx, state.z + sz) - rampHeight(state.x - sx, state.z - sz)) / 0.8);
  }
  state.pitch += (nose - state.pitch) * Math.min(1, dt * 10);

  placeCar();
  state.car.rotation.x = state.pitch;
  state.car.rotation.z = -steer * state.speed * 0.0022;
  state.car.position.y = state.y + (onSand && !state.air ? Math.sin(t * 18) * 0.03 * Math.abs(state.speed) / 24 : 0);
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

  // Laps: cross the back straight, then the start line
  const dzT = state.z - TRACK.z;
  const crossed = (prevX - TRACK.x) * (state.x - TRACK.x) < 0;
  if (crossed && Math.abs(dzT) > TRACK.inner && Math.abs(dzT) < TRACK.outer) {
    if (dzT < 0) state.passedBackStraight = true;
    else if (state.passedBackStraight) {
      state.passedBackStraight = false;
      setLaps(state.laps + 1);
      sfx.chime();
      showBanner(`🏁 Lap ${state.laps}!`);
      sfx.speak(`Lap ${state.laps}!`);
    }
  }

  // Which place are we in?
  const zone = PLACES.find((p) => Math.hypot(p.x - state.x, p.z - state.z) < p.r) || null;
  if (zone && zone !== state.zone) {
    showBanner(`${zone.emoji} ${zone.name}`);
    sfx.speak(zone.say);
  }
  if (zone) state.zone = zone;

  // Chase camera
  cameraGoal();
  camera.position.lerp(camTarget, 1 - Math.exp(-4 * dt));
  camera.lookAt(lookAt);
}

// ---------- Main loop ----------
const clock = new THREE.Clock();
$('stars').textContent = `⭐ 0 / ${world.stars.length}`;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;
  world.update(t, dt);
  const events = npcs.update(t, dt, state.mode === 'drive' ? state : null);
  if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) updateTower(); // refresh the race order twice a second
  if (state.mode === 'drive') {
    drive(dt, t);
    for (const e of events) {
      if (e.kind === 'hello') hello(e.n);
      if (e.kind === 'start') { // a chaser woke up
        sfx.roar();
        showBanner(`${e.n.emoji} ${e.n.name} is chasing you!`);
        setTimeout(() => sfx.speak(e.n.hello, e.n.id), 400);
      }
      if (e.kind === 'caught') { // harmless: a bump and a head start
        sfx.boing();
        state.speed *= -0.3;
        showBanner(`💥 ${e.n.name} got you!`);
        setTimeout(() => sfx.speak(e.n.caught, e.n.id), 300);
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
const auto = ALL.find((c) => c.id === params.get('car'));
if (auto) {
  start(auto);
  if (params.has('x')) { // camera spot for testing: &x=..&z=..&h=..
    state.x = Number(params.get('x'));
    state.z = Number(params.get('z') || 0);
    state.heading = Number(params.get('h') || 0);
    placeCar();
    snapCamera();
  }
}
