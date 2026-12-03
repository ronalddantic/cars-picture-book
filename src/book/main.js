import { CARS, carSVG } from './cars2d.js';
import { SCENES, FACTS } from './scenes.js';
import { paletteCSS } from './svg.js';
import { sfx } from '../audio.js';
import { openTrace, demo } from './trace.js';

const NS = 'http://www.w3.org/2000/svg';
const $ = (id) => document.getElementById(id);
const ROAD_Y = 838;
const SPEED = 520; // page units per second

// ---------- Build the pages ----------
const scenes = SCENES.map((sc) => {
  const el = document.createElementNS(NS, 'svg');
  el.setAttribute('viewBox', '0 0 1600 900');
  el.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  el.classList.add('scene');
  el.innerHTML = sc.build() + '<g class="sparkles"></g><g class="carlayer"></g>';
  $('book').appendChild(el);
  return el;
});
const style = document.createElement('style');
style.textContent = paletteCSS();
document.head.appendChild(style);

// A twinkle above everything that has not been tapped yet
const total = Object.keys(FACTS).length;
const found = new Set();
scenes.forEach((el) => {
  el.querySelectorAll('.hot').forEach((h) => {
    const b = h.getBBox();
    const s = document.createElementNS(NS, 'g');
    s.classList.add('sparkle');
    s.dataset.for = h.dataset.id;
    s.setAttribute('transform', `translate(${b.x + b.width / 2},${Math.max(40, b.y - 26)})`);
    s.innerHTML = '<path d="M0,-18 Q3,-3 18,0 Q3,3 0,18 Q-3,3 -18,0 Q-3,-3 0,-18Z"/>';
    el.querySelector('.sparkles').appendChild(s);
  });
});

// ---------- State ----------
const state = { mode: 'cover', page: 0, x: 500, face: 1, target: null, spec: null, lightStep: 0 };
const input = { left: false, right: false };
const carEl = document.createElementNS(NS, 'g');
carEl.classList.add('car');
scenes[0].classList.add('on');
scenes[0].querySelector('.carlayer').appendChild(carEl);

// How much of the 1600-wide page is on screen (the sides are cropped on narrow screens)
function edges() {
  const half = Math.min(800, (450 * innerWidth) / innerHeight);
  return [800 - half, 800 + half];
}

function placeCar() {
  carEl.setAttribute('transform', `translate(${state.x.toFixed(1)},${ROAD_Y}) scale(${state.face},1)`);
  const num = carEl.querySelector('.num');
  if (num) num.setAttribute('transform', `scale(${state.face},1)`); // keep the number readable
}

// ---------- Day / night ----------
function setNight(v) {
  localStorage.setItem('night', v ? '1' : '0');
  document.body.classList.toggle('night', v);
  $('day').classList.toggle('on', !v);
  $('night').classList.toggle('on', v);
}
$('day').onclick = () => setNight(false);
$('night').onclick = () => setNight(true);
setNight(localStorage.getItem('night') === '1');

// ---------- Cover ----------
CARS.forEach((spec) => {
  const b = document.createElement('button');
  b.className = 'car-card';
  b.innerHTML = `<svg viewBox="-150 -140 300 155">${carSVG(spec)}</svg>${spec.name}<small>${spec.number ? 'Number ' + spec.number : '&nbsp;'}</small>`;
  b.onclick = () => start(spec);
  $('cars').appendChild(b);
});

function start(spec) {
  sfx.init();
  state.spec = spec;
  state.mode = 'book';
  carEl.innerHTML = carSVG(spec);
  $('menu').classList.add('hidden');
  $('hud').classList.remove('hidden');
  const [lo] = edges();
  state.x = lo - 150;
  state.face = 1;
  state.target = lo + 300;
  placeCar();
  announce(`Hi ${spec.name}! ${SCENES[state.page].say} Tap the twinkles to see what happens.`);
}

// ---------- HUD ----------
SCENES.forEach((sc, i) => {
  const b = document.createElement('button');
  b.innerHTML = `${sc.emoji}<span class="label">${sc.name}</span>`;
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
$('games').onclick = () => { state.mode = 'game'; sfx.engine(-1); $('games-menu').classList.remove('hidden'); };
$('g-close').onclick = () => { $('games-menu').classList.add('hidden'); backToBook(); };
$('g-trace').onclick = () => playTrace();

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
  setTimeout(() => sfx.speak(speech || sc.say), 300);
}
function showCard(emoji, txt) {
  $('banner').classList.remove('show');
  $('card-emoji').textContent = emoji;
  $('card-text').textContent = txt;
  $('card').classList.add('show');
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
  $('card').classList.remove('show');
  announce();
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
  showCard(fact.e, txt);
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
    const svg = scenes[state.page];
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    state.target = p.x;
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
const auto = CARS.find((c) => c.id === params.get('car'));
if (auto) {
  start(auto);
  const p = Number(params.get('page') || 0);
  if (p) turnTo(p, 1, true);
  state.x = 620;
  state.target = null;
  if (params.get('game') === 'trace') {
    playTrace(params.get('name'));
    if (params.has('demo')) demo();
  }
}
