import { PLAYABLE, FOLK, carSVG, byId } from './cars2d.js';
import { SCENES, FACTS, JUMP, jumpHeight } from './scenes.js';
import { paletteCSS } from './svg.js';
import { view, toApp, appRect, onLayout, lockLandscape } from './view.js';
import { sfx } from '../audio.js';
import { openTrace, demo } from './trace.js';
import { openGame, demoGame } from './games.js';
import { openColor, demoColor } from './color.js';
import { setupPicker, fitAcross } from '../picker.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const ROAD_Y = 838;
const SPEED = 520; // page units per second

// ---------- Build the pages ----------
const scenes = SCENES.map((sc) => {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', '0 0 1600 900');
  el.classList.add('scene');
  el.innerHTML = sc.build() + '<g class="sparkles"></g><g class="passers"></g><g class="carlayer"></g>';
  $('book').appendChild(el);
  return el;
});
const style = document.createElement('style');
style.textContent = paletteCSS();
document.head.appendChild(style);

// A twinkle above everything that has not been tapped yet
let total = Object.keys(FACTS).length;
const found = new Set();
scenes.forEach((el) => {
  el.querySelectorAll('.hot').forEach((h) => {
    const b = h.getBBox();
    const s = document.createElementNS(NS, 'g');
    s.classList.add('sparkle');
    s.dataset.for = h.dataset.id;
    s.setAttribute('transform', `translate(${b.x + b.width / 2},${Math.max(40, b.y - 26)})`);
    s.innerHTML = '<path d="M0,-18 Q3,-3 18,0 Q3,3 0,18 Q-3,3 -18,0 Q-3,-3 0,-18Z"/>';
    (h.closest('.follower') || el.querySelector('.sparkles')).appendChild(s); // a follower carries its own twinkle
  });
});

// ---------- State ----------
const state = { mode: 'cover', page: 0, x: 500, face: 1, target: null, spec: null, lightStep: 0 };
const input = { left: false, right: false };
const carEl = document.createElementNS(NS, 'g');
carEl.classList.add('car');
scenes[0].classList.add('on');
scenes[0].querySelector('.carlayer').appendChild(carEl);

// The page is 1600 wide. Narrow screens see part of it and the view follows the car.
const edges = () => [0, 1600];
let camX = null;
let camW = 1600;
function camera(snap = false) {
  const w = Math.max(900, Math.min(1600, (900 * view.w) / view.h)); // page units across the screen
  const h = (w * view.h) / view.w; // taller than 900 on upright screens: extra sky on top
  camW = w;
  const goal = Math.max(0, Math.min(1600 - w, state.x - w / 2));
  camX = snap || camX === null ? goal : camX + (goal - camX) * 0.12;
  const box = `${camX.toFixed(1)} ${(900 - h).toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  const svg = scenes[state.page];
  if (svg.getAttribute('viewBox') !== box) svg.setAttribute('viewBox', box);
}
onLayout(() => camera(true));

function flash(msg) {
  $('banner').textContent = msg;
  $('banner').classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => $('banner').classList.remove('show'), 1600);
}
function placeCar() {
  // Ramps: the car climbs, flies over the gap and rolls down the other side
  const c = SCENES[state.page].jump;
  const h = jumpHeight(c, state.x);
  const tilt = (-Math.atan((jumpHeight(c, state.x + 6) - jumpHeight(c, state.x - 6)) / 12) * 180) / Math.PI;
  carEl.setAttribute('transform', `translate(${state.x.toFixed(1)},${(ROAD_Y - h).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${state.face},1)`);
  const flying = c != null && Math.abs(state.x - c) < JUMP.gap;
  if (flying !== state.flying) {
    state.flying = flying;
    if (state.mode === 'book') {
      if (flying) sfx.vroom();
      else { sfx.pop(); flash('🚀 Jump!'); }
    }
  }
  const num = carEl.querySelector('.num');
  if (num) num.setAttribute('transform', `scale(${state.face},1)`); // keep the number readable
}

// ---------- Day / night ----------
const themeButtons = document.querySelectorAll('.theme');
function setNight(v) {
  localStorage.setItem('night', v ? '1' : '0');
  document.body.classList.toggle('night', v);
  themeButtons.forEach((b) => { b.textContent = v ? '🌙' : '☀️'; });
}
themeButtons.forEach((b) => { b.onclick = () => setNight(!document.body.classList.contains('night')); });
setNight(localStorage.getItem('night') === '1');

// ---------- Cover ----------
const cards = PLAYABLE.map((spec) => {
  const b = document.createElement('button');
  b.className = 'car-card';
  b.innerHTML = `<svg viewBox="-152 -146 304 160">${carSVG(spec)}</svg><span class="plate">${spec.name}</span>`;
  return $('cars').appendChild(b);
});
const picker = setupPicker({ specs: PLAYABLE, cards, perPage: () => fitAcross(150, 3, 6), onGo: (spec) => start(spec) });

function start(spec) {
  sfx.init();
  lockLandscape();
  state.spec = spec;
  picker.set(spec.id);
  sfx.setCharacter(spec.id); // read things out in a voice that suits this character
  // If you are one of the townsfolk, the one standing on the page steps out (no twins!)
  document.querySelectorAll('.gone').forEach((el) => el.classList.remove('gone'));
  const twin = FOLK[spec.id] && document.querySelector(`.hot[data-id="${spec.id}"]`);
  if (twin) [twin, twin.closest('.follower'), document.querySelector(`.sparkle[data-for="${spec.id}"]`)].forEach((el) => el?.classList.add('gone'));
  total = Object.keys(FACTS).length - (twin && !found.has(spec.id) ? 1 : 0);
  $('stars').textContent = `⭐ ${found.size} / ${total}`;
  state.mode = 'book';
  carEl.innerHTML = carSVG(spec);
  $('menu').classList.add('hidden');
  $('hud').classList.remove('hidden');
  const [lo] = edges();
  state.x = lo - 150;
  state.face = 1;
  state.target = lo + 300;
  placeCar();
  camera(true);
  announce(`Hi ${spec.name}! ${SCENES[state.page].say} Tap the twinkles to see what happens.`);
}

// ---------- HUD ----------
SCENES.forEach((sc, i) => {
  const b = document.createElement('button');
  b.textContent = sc.emoji;
  b.title = sc.name;
  b.onclick = () => { if (i !== state.page) turnTo(i, i > state.page ? 1 : -1); };
  $('places').appendChild(b);
});
const tabs = [...$('places').children];
tabs[0].classList.add('on');
$('stars').textContent = `⭐ 0 / ${total}`;
$('change').onclick = () => {
  state.mode = 'cover';
  sfx.engine(-1);
  $('menu').classList.remove('hidden');
  $('hud').classList.add('hidden');
};
// ---------- Mini games ----------
const backToBook = () => { state.mode = 'book'; };
function playTrace(presetName) {
  $('games-menu').classList.add('hidden');
  state.mode = 'game';
  input.left = input.right = false;
  sfx.engine(-1);
  openTrace(state.spec, backToBook, presetName);
}
$('games').onclick = () => {
  state.mode = 'game';
  sfx.engine(-1);
  document.querySelectorAll('#games-menu i[data-who]').forEach((i) => { // a character on every game card
    const who = i.dataset.who === 'me' ? state.spec : byId(i.dataset.who);
    i.innerHTML = `<svg viewBox="-150 -150 300 162">${carSVG(who)}</svg>`;
  });
  $('games-menu').classList.remove('hidden');
};
$('g-close').onclick = () => { $('games-menu').classList.add('hidden'); backToBook(); };
$('g-trace').onclick = () => playTrace();
function playMini(id) {
  $('games-menu').classList.add('hidden');
  state.mode = 'game';
  input.left = input.right = false;
  sfx.engine(-1);
  if (id === 'color') openColor(state.spec, backToBook);
  else openGame(id, state.spec, backToBook);
}
document.querySelectorAll('[data-game]').forEach((b) => { b.onclick = () => playMini(b.dataset.game); });

$('mute').onclick = () => {
  sfx.setMuted(!sfx.muted);
  $('mute').textContent = sfx.muted ? '🔇' : '🔊';
};

let bannerTimer, cardTimer;
function announce(speech) {
  const sc = SCENES[state.page];
  $('banner').textContent = `${sc.emoji} ${sc.name}`;
  $('banner').classList.add('show');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => $('banner').classList.remove('show'), 3200);
  // The welcome is always read out; after that each page is read only once every few minutes
  setTimeout(() => (speech ? sfx.speak(speech) : sfx.speakOnce('page-' + state.page, sc.say, undefined, 240)), 300);
}
// A speech bubble that points at the thing that was tapped.
function showCard(emoji, txt, anchor) {
  const card = $('card');
  $('banner').classList.remove('show');
  $('card-emoji').textContent = emoji;
  $('card-text').textContent = txt;
  const W = card.offsetWidth;
  const H = card.offsetHeight;
  const r = appRect(anchor);
  const cx = Math.max(20, Math.min(view.w - 20, r.left + r.width / 2));
  let top = r.top - H - 28;
  const below = top < 70;
  if (below) top = Math.min(r.bottom + 28, view.h - H - 120);
  const left = Math.max(10, Math.min(view.w - W - 10, cx - W / 2));
  card.style.left = `${left}px`;
  card.style.top = `${Math.max(70, top)}px`;
  card.style.setProperty('--tail', `${Math.max(34, Math.min(W - 34, cx - left))}px`);
  card.classList.toggle('below', below);
  card.classList.add('show');
  clearTimeout(cardTimer);
  cardTimer = setTimeout(() => $('card').classList.remove('show'), 8000);
}

// ---------- Turning pages ----------
function turnTo(i, dir, instant = false) {
  const old = scenes[state.page];
  const next = scenes[i];
  next.style.transition = 'none';
  next.style.transform = `translateX(${dir * 100}%)`;
  next.classList.add('on');
  next.querySelector('.carlayer').appendChild(carEl);
  next.getBoundingClientRect(); // apply the start position before animating
  next.style.transition = old.style.transition = instant ? 'none' : 'transform .7s cubic-bezier(.6,0,.3,1)';
  next.style.transform = 'translateX(0)';
  old.style.transform = `translateX(${-dir * 100}%)`;
  setTimeout(() => { if (scenes[state.page] !== old) old.classList.remove('on'); }, instant ? 0 : 750);

  state.page = i;
  tabs.forEach((t, k) => t.classList.toggle('on', k === i));
  const [lo, hi] = edges();
  state.x = dir > 0 ? lo - 150 : hi + 150;
  state.face = dir;
  state.target = dir > 0 ? lo + 280 : hi - 280;
  camera(true);
  $('card').classList.remove('show');
  announce();
}

// ---------- Followers: characters who chase the car along the page (Miss Fritter) ----------
const followers = new Map();
document.querySelectorAll('.follower').forEach((f) => {
  followers.set(f, { x: Number(f.dataset.x), dir: 1, rest: 0 });
  f.setAttribute('transform', `translate(${f.dataset.x},0)`);
});
function follow(dt) {
  scenes[state.page].querySelectorAll('.follower:not(.gone)').forEach((f) => {
    const s = followers.get(f);
    s.rest -= dt;
    // after a tag she backs off to give a head start, then comes again
    const goal = s.rest > 0 ? (state.x > 800 ? 260 : 1340) : state.x;
    const step = Math.max(-300 * dt, Math.min(300 * dt, goal - s.x));
    const moving = Math.abs(goal - s.x) > 6;
    if (moving) { s.x += step; s.dir = Math.sign(step) || s.dir; }
    f.classList.toggle('driving', moving);
    f.setAttribute('transform', `translate(${s.x.toFixed(1)},0) scale(${s.dir},1)`);
    if (s.rest <= 0 && Math.abs(s.x - state.x) < 110) {
      s.rest = 5;
      replay(f.querySelector('.anim'), 'a-hop');
      replay(carEl.querySelector('.hopper'), 'a-hop');
      sfx.boing();
      $('banner').textContent = '🚌 Tag! You are it!';
      $('banner').classList.add('show');
      clearTimeout(bannerTimer);
      bannerTimer = setTimeout(() => $('banner').classList.remove('show'), 2200);
      sfx.speakOnce('tag', 'Tag! Zoom away!', undefined, 45);
    }
  });
}

// ---------- Passers-by: every so often somebody else drives across the page ----------
const passers = [];
let passIn = 5;
function passersBy(dt) {
  passIn -= dt;
  if (passIn <= 0 && passers.length < 2) {
    passIn = 7 + Math.random() * 9;
    const pool = PLAYABLE.filter((c) => !FOLK[c.id] && c.id !== state.spec.id && !passers.some((p) => p.spec.id === c.id));
    const spec = pool[Math.floor(Math.random() * pool.length)];
    const dir = Math.random() < 0.5 ? 1 : -1;
    const el = document.createElementNS(NS, 'g');
    el.setAttribute('class', 'car driving');
    el.innerHTML = carSVG(spec);
    el.querySelector('.num')?.setAttribute('transform', `scale(${dir},1)`);
    scenes[state.page].querySelector('.passers').appendChild(el);
    passers.push({ el, spec, dir, page: state.page, x: dir > 0 ? -220 : 1820, speed: 300 + Math.random() * 220 });
    if (Math.random() < 0.5) setTimeout(() => sfx.honk(), 900);
  }
  for (const p of [...passers]) {
    p.x += p.dir * p.speed * dt;
    const c = SCENES[p.page].jump; // they take the ramps too
    const h = jumpHeight(c, p.x);
    const tilt = (-Math.atan((jumpHeight(c, p.x + 6) - jumpHeight(c, p.x - 6)) / 12) * 180) / Math.PI;
    p.el.setAttribute('transform', `translate(${p.x.toFixed(1)},${(ROAD_Y - 16 - h * 0.9).toFixed(1)}) rotate(${tilt.toFixed(1)}) scale(${p.dir * 0.9},0.9)`);
    if (p.x < -240 || p.x > 1840 || p.page !== state.page) { p.el.remove(); passers.splice(passers.indexOf(p), 1); }
  }
}

// ---------- Tapping things ----------
function replay(el, cls) {
  el.classList.remove(cls);
  el.getBoundingClientRect();
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}

const special = {
  light(el) {
    state.lightStep = (state.lightStep + 1) % 3;
    const on = ['r', 'g', 'y'][state.lightStep];
    el.querySelectorAll('.tl').forEach((c) => c.classList.toggle('lit', c.classList.contains(on)));
    if (found.has('light')) return ['Red means stop!', 'Green means go!', 'Yellow means slow down!'][state.lightStep];
  },
  lights(el) {
    const L = [...el.querySelectorAll('.sl')];
    L.forEach((c) => c.classList.remove('red', 'green'));
    L.forEach((c, i) => setTimeout(() => c.classList.add('red'), 500 + i * 800));
    setTimeout(() => { L.forEach((c) => { c.classList.remove('red'); c.classList.add('green'); }); sfx.vroom(); }, 3000);
  },
  palm(el) { replay(el.querySelector('.coconut'), 'drop'); },
  barn(el) { el.classList.toggle('open'); },
  windmill(el) {
    const b = el.querySelector('.blades');
    b.classList.add('fast');
    setTimeout(() => b.classList.remove('fast'), 3000);
  },
  crowd(el) {
    el.classList.add('cheer');
    setTimeout(() => el.classList.remove('cheer'), 1500);
  },
};

function trigger(el) {
  const id = el.dataset.id;
  const fact = FACTS[id];
  if (!fact) return;
  if (fact.anim !== 'none') replay(el.querySelector('.anim'), 'a-' + fact.anim);
  sfx[fact.snd]?.();
  let txt = special[id]?.(el) || fact.t;

  if (!found.has(id)) {
    found.add(id);
    el.ownerSVGElement.querySelector(`.sparkle[data-for="${id}"]`)?.remove();
    $('stars').textContent = `⭐ ${found.size} / ${total}`;
    setTimeout(() => sfx.chime(), 250);
    if (found.size === total) txt += ' Wow, you found every star! Ka-chow!';
  }
  showCard(fact.e, txt, el);
  setTimeout(() => sfx.speak(txt), 500);
}

function honk() {
  sfx.honk();
  replay(carEl.querySelector('.hopper'), 'a-hop');
  // Honking wakes up the nearest tractor
  let best = null;
  scenes[state.page].querySelectorAll('.hot[data-id^="tractor"]').forEach((t) => {
    const b = t.getBBox();
    const d = Math.abs(b.x + b.width / 2 - state.x);
    if (d < 320 && (!best || d < best.d) && !t.querySelector('.a-tip')) best = { t, d };
  });
  if (best) setTimeout(() => trigger(best.t), 350);
}

$('book').addEventListener('click', (e) => {
  if (state.mode !== 'book') return;
  const h = e.target.closest('.hot');
  if (h) return trigger(h);
  if (e.target.closest('.car')) return honk();
  if (e.target.classList.contains('roadhit')) { // tap the road and the car drives there
    const [ax] = toApp(e.clientX, e.clientY);
    state.target = camX + (ax / view.w) * camW;
  }
});

// ---------- Driving ----------
const KEYS = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', (e) => {
  if (state.mode !== 'book') return;
  if (KEYS[e.code]) { input[KEYS[e.code]] = true; e.preventDefault(); }
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) honk(); }
});
addEventListener('keyup', (e) => { if (KEYS[e.code]) input[KEYS[e.code]] = false; });
addEventListener('blur', () => { input.left = input.right = false; });
document.querySelectorAll('.arrow').forEach((b) => {
  const set = (v) => (e) => { e.preventDefault(); input[b.dataset.key] = v; b.classList.toggle('on', v); };
  b.addEventListener('pointerdown', set(true));
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(ev, set(false));
});
$('honk').addEventListener('click', honk);
addEventListener('contextmenu', (e) => e.preventDefault());

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (state.mode === 'book') {
    let dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir) state.target = null;
    else if (state.target !== null) {
      const d = state.target - state.x;
      if (Math.abs(d) < 8) state.target = null;
      else dir = Math.sign(d);
    }
    if (dir) {
      state.face = dir;
      state.x += dir * SPEED * dt;
      const [lo, hi] = edges();
      const n = SCENES.length;
      if (state.x > hi + 150) turnTo((state.page + 1) % n, 1); // drive off the edge to turn the page
      else if (state.x < lo - 150) turnTo((state.page + n - 1) % n, -1);
    }
    carEl.classList.toggle('driving', !!dir);
    sfx.engine(dir ? 0.4 : -1);
    placeCar();
    camera();
    follow(dt);
    passersBy(dt);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Shortcuts for testing: /?car=cruz&page=2&night=1
const params = new URLSearchParams(location.search);
if (params.has('night')) {
  document.body.classList.add('still'); // no fade, so screenshots show the final colours
  setNight(params.get('night') === '1');
}
const auto = PLAYABLE.find((c) => c.id === params.get('car'));
if (auto) {
  start(auto);
  const p = Number(params.get('page') || 0);
  if (p) turnTo(p, 1, true);
  state.x = Number(params.get('x') || 620);
  state.target = null;
  placeCar();
  camera(true);
  if (params.has('tap')) setTimeout(() => trigger(document.querySelector(`.hot[data-id="${params.get('tap')}"]`)), 300);
  if (params.has('menu')) $('games').click();
  if (params.get('game') === 'trace') {
    playTrace(params.get('name'));
    if (params.has('demo')) demo();
  } else if (params.has('game')) {
    playMini(params.get('game'));
    if (params.has('demo')) (params.get('game') === 'color' ? demoColor : demoGame)();
  }
}
