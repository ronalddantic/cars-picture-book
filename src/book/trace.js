// Mini game: write your name. Each letter is a road; the car follows the mouse or finger along it.
import { carSVG } from './cars2d.js';
import { sfx } from '../audio.js';
import { fansHTML, cheer } from './fans.js';
import { toApp, appRect } from './view.js';

// Each letter is drawn in a 100 x 140 box, as strokes in the order a child writes them.
const P = ['M20,10 V130', 'M20,10 H52 Q86,10 86,44 Q86,78 52,78 H20'];
const O = 'M50,10 Q12,10 12,70 Q12,130 50,130 Q88,130 88,70 Q88,10 50,10';
const LETTERS = {
  A: ['M50,10 L14,130', 'M50,10 L86,130', 'M27,88 H73'],
  B: ['M20,10 V130', 'M20,10 H52 Q84,10 84,40 Q84,70 52,70 H20', 'M20,70 H56 Q90,70 90,100 Q90,130 56,130 H20'],
  C: ['M86,36 Q72,10 50,10 Q14,10 14,70 Q14,130 50,130 Q72,130 86,104'],
  D: ['M20,10 V130', 'M20,10 H44 Q88,10 88,70 Q88,130 44,130 H20'],
  E: ['M20,10 V130', 'M20,10 H82', 'M20,70 H70', 'M20,130 H82'],
  F: ['M20,10 V130', 'M20,10 H82', 'M20,70 H70'],
  G: ['M86,36 Q72,10 50,10 Q14,10 14,70 Q14,130 50,130 Q86,130 86,84 H54'],
  H: ['M18,10 V130', 'M82,10 V130', 'M18,70 H82'],
  I: ['M50,10 V130', 'M28,10 H72', 'M28,130 H72'],
  J: ['M70,10 V96 Q70,130 44,130 Q20,130 18,100'],
  K: ['M20,10 V130', 'M82,10 L20,78', 'M42,56 L84,130'],
  L: ['M22,10 V130 H82'],
  M: ['M14,130 V10 L50,90 L86,10 V130'],
  N: ['M18,130 V10 L82,130 V10'],
  O: [O],
  P,
  Q: [O, 'M58,98 L90,134'],
  R: [...P, 'M50,78 L86,130'],
  S: ['M82,34 Q72,10 50,10 Q18,10 18,40 Q18,64 50,70 Q84,76 84,102 Q84,130 50,130 Q24,130 16,106'],
  T: ['M14,10 H86', 'M50,10 V130'],
  U: ['M18,10 V90 Q18,130 50,130 Q82,130 82,90 V10'],
  V: ['M14,10 L50,130 L86,10'],
  W: ['M8,10 L30,130 L50,40 L70,130 L92,10'],
  X: ['M16,10 L84,130', 'M84,10 L16,130'],
  Y: ['M14,10 L50,70 L86,10', 'M50,70 V130'],
  Z: ['M16,10 H84 L16,130 H84'],
};

const SCALE = 4; // letter box -> game canvas (1000 x 700)
const OX = 300;
const OY = 60;
const REACH = 15; // how close the pointer must be to the road (letter units) - generous for small hands
const LOOK = 18; // how far ahead of the car the pointer may pull it

let root = null;
let spec, onClose, name, li, si, s, cur, len, trail, busy;
const el = (sel) => root.querySelector(sel);
const clean = (raw) => raw.normalize('NFD').replace(/[^a-zA-Z ]/g, '').toUpperCase().trim().slice(0, 12);
const nice = () => name.charAt(0) + name.slice(1).toLowerCase();

function build() {
  root = document.createElement('div');
  root.id = 'trace';
  root.innerHTML = `
    <button class="x" title="Back to the book">✖</button>
    <div class="ask">
      <h2>What is your name?</h2>
      <input maxlength="12" autocomplete="off" spellcheck="false" placeholder="Type it here" />
      <button class="go">Go!</button>
    </div>
    <div class="play">
      <div class="chips"></div>
      <svg viewBox="0 0 1000 700">
        <g class="letter" transform="translate(${OX},${OY}) scale(${SCALE})"></g>
        <text class="flag" font-size="54" text-anchor="middle">🏁</text>
        <text class="star" font-size="46" text-anchor="middle">⭐</text>
        <g class="tcar"></g>
      </svg>
      <div class="win">
        <h2></h2>
        <button class="again">🔁 Again</button>
        <button class="rename">✏️ New name</button>
        <button class="done">📖 Back to the book</button>
      </div>
      <button class="rename small">✏️ Change name</button>
    </div>
    <div class="fanbox"></div>`;
  document.body.appendChild(root);

  el('.x').onclick = el('.done').onclick = close;
  el('.go').onclick = () => begin(el('input').value);
  el('input').addEventListener('keydown', (e) => { if (e.key === 'Enter') begin(el('input').value); });
  el('.again').onclick = () => begin(name);
  root.querySelectorAll('.rename').forEach((b) => { b.onclick = ask; });
  el('svg').addEventListener('pointermove', (e) => {
    // pointer -> game canvas (1000 x 700, centred in the svg) -> letter units
    const r = appRect(el('svg'));
    const [ax, ay] = toApp(e.clientX, e.clientY);
    const k = Math.min(r.width / 1000, r.height / 700);
    const X = (ax - r.left - (r.width - 1000 * k) / 2) / k;
    const Y = (ay - r.top - (r.height - 700 * k) / 2) / k;
    advance({ x: (X - OX) / SCALE, y: (Y - OY) / SCALE });
  });
}

export function openTrace(carSpec, done, presetName) {
  spec = carSpec;
  onClose = done;
  if (!root) build();
  root.classList.remove('hidden');
  el('.fanbox').innerHTML = fansHTML(['mater', 'luigi'], ['sally', 'guido'], spec.id);
  el('.tcar').innerHTML = `<g><g transform="translate(0,38)">${carSVG(spec)}</g></g>`;
  const saved = presetName || localStorage.getItem('kidName');
  if (saved && clean(saved)) begin(saved);
  else ask();
}

function close() {
  root.classList.add('hidden');
  sfx.engine(-1);
  onClose?.();
}

function ask() {
  root.className = 'gamebg asking';
  el('input').value = name ? nice() : '';
  el('input').focus();
}

function begin(raw) {
  const n = clean(raw);
  if (!n) return ask();
  name = n;
  localStorage.setItem('kidName', nice());
  root.className = 'gamebg playing';
  el('.chips').innerHTML = [...name].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  li = -1;
  nextLetter(`Let's write ${nice()}! Follow the star.`);
}

function nextLetter(intro) {
  do li++; while (name[li] === ' ');
  if (li >= name.length) return win();
  si = 0;
  [...el('.chips').children].forEach((c, i) => { c.className = i < li ? 'done' : i === li ? 'cur' : ''; });
  drawLetter();
  sfx.speak(intro || name[li]);
}

function drawLetter() {
  const strokes = LETTERS[name[li]];
  const each = (fn) => strokes.map(fn).join('');
  el('.letter').innerHTML = each((d) => `<path class="edge" d="${d}"/>`)
    + each((d, k) => `<path class="rd ${k < si ? 'driven' : k === si ? 'now' : ''}" d="${d}" ${k < si ? `style="stroke:${spec.color}"` : ''}/>`)
    + each((d, k) => (k >= si ? `<path class="dash" d="${d}"/>` : ''))
    + `<path class="trail" d="${strokes[si]}" style="stroke:${spec.color}"/>`;
  cur = el('.rd.now');
  trail = el('.trail');
  len = cur.getTotalLength();
  s = 0;
  busy = false;
  const end = cur.getPointAtLength(len);
  el('.flag').setAttribute('transform', `translate(${OX + end.x * SCALE},${OY + end.y * SCALE + 18})`);
  update();
}

// Pull the car toward a point (in letter units) if it is on the road just ahead.
function advance(p) {
  if (!cur || busy || !root.classList.contains('playing')) return;
  let best = s;
  let bestD = REACH;
  for (let t = s; t <= Math.min(len, s + LOOK); t += 1) {
    const q = cur.getPointAtLength(t);
    const d = Math.hypot(q.x - p.x, q.y - p.y);
    if (d < bestD) { bestD = d; best = t; }
  }
  if (best <= s) return;
  s = best;
  sfx.engine(0.45);
  clearTimeout(advance.quiet);
  advance.quiet = setTimeout(() => sfx.engine(-1), 160);
  update();
  if (s >= len - 1.5) strokeDone();
}

function update() {
  trail.style.strokeDasharray = `${s} ${len + 1}`;
  const q = cur.getPointAtLength(s);
  const a = cur.getPointAtLength(Math.min(len, s + 1));
  const b = cur.getPointAtLength(Math.max(0, s - 1));
  const ang = Math.atan2(a.y - b.y, a.x - b.x);
  const flip = Math.cos(ang) < -0.01; // heading left: flip so the car is never upside down
  el('.tcar > g').setAttribute('transform', `translate(${OX + q.x * SCALE},${OY + q.y * SCALE}) rotate(${(ang * 180) / Math.PI}) scale(.42,${flip ? -0.42 : 0.42})`);
  el('.tcar .num')?.setAttribute('transform', flip ? 'scale(-1,1)' : '');
  const star = cur.getPointAtLength(Math.min(len, s + LOOK * 0.8));
  el('.star').setAttribute('transform', `translate(${OX + star.x * SCALE},${OY + star.y * SCALE + 16})`);
  el('.star').style.opacity = s + LOOK * 0.8 >= len ? 0 : 1;
}

function strokeDone() {
  busy = true;
  sfx.pop();
  si++;
  if (si < LETTERS[name[li]].length) return setTimeout(drawLetter, 250);
  sfx.chime();
  cheer(root);
  cur = null;
  setTimeout(() => nextLetter(), 900);
}

function win() {
  root.className = 'gamebg won';
  cheer(root);
  [...el('.chips').children].forEach((c) => { c.className = 'done'; });
  el('.win h2').textContent = `🎉 ${name} 🎉`;
  sfx.cheer();
  sfx.speak(`You wrote ${nice()}! Ka-chow!`);
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 85% 60%);animation-delay:${Math.random() * 0.8}s;animation-duration:${2 + Math.random() * 1.5}s`;
    c.addEventListener('animationend', () => c.remove());
    root.appendChild(c);
  }
}

// Drives the letters by itself (used for testing: /?car=cruz&game=trace&name=Mako&demo=1).
export function demo() {
  setInterval(() => { if (cur && !busy) advance(cur.getPointAtLength(Math.min(len, s + 6))); }, 16);
}
