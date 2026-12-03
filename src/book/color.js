// Mini game: colour a car. Pick a paint, then tap a part of the car to colour it.
// Every part can have its own colour: body, roof, stripe, skirt, spoiler, window, tires and rims.
import { colorSVG } from './cars2d.js';
import { sfx } from '../audio.js';
import { fansHTML, cheer } from './fans.js';

// Add more paints here: [name, colour]
const PAINTS = [['red', '#e0342b'], ['orange', '#ff8f3f'], ['yellow', '#ffd21f'], ['green', '#3aa845'], ['light blue', '#5cc8f2'], ['blue', '#2b7fd9'],
  ['purple', '#8a4fd1'], ['pink', '#f2708f'], ['brown', '#8a5a36'], ['gray', '#9aa3ad'], ['black', '#2f2a36'], ['white', '#ffffff']];

let root = null;
let spec, onClose, paint, painted, allDone;
const el = (sel) => root.querySelector(sel);

function build() {
  root = document.createElement('div');
  root.id = 'color';
  root.innerHTML = `
    <button class="x" title="Back to the book">✖</button>
    <h2>🖍️ Colour your car!</h2>
    <div class="stage"><svg class="page" viewBox="-160 -190 320 204"></svg></div>
    <div class="paints"></div>
    <div class="tools"><button class="clear">🧽 Start again</button><button class="finish">🎉 Done!</button></div>
    <div class="fanbox"></div>`;
  document.body.appendChild(root);
  el('.x').onclick = () => { root.classList.add('hidden'); onClose?.(); };
  el('.clear').onclick = () => { sfx.splash(); fresh(); };
  el('.finish').onclick = finish;
  PAINTS.forEach(([name, hex], i) => {
    const b = document.createElement('button');
    b.style.setProperty('--c', hex);
    b.title = name;
    b.onclick = () => choose(i, true);
    el('.paints').appendChild(b);
  });
  el('.page').addEventListener('pointerdown', (e) => {
    const p = e.target.closest('.part');
    if (!p) return;
    el('.page').style.setProperty('--p-' + p.dataset.part, PAINTS[paint][1]);
    sfx.pop();
    painted.add(p.dataset.part);
    if (!allDone && painted.size === new Set([...root.querySelectorAll('.part')].map((q) => q.dataset.part)).size) {
      allDone = true; // every part has a colour
      cheer(root);
      sfx.chime();
      sfx.speak('Wow! You coloured every part!');
    }
  });
}

function choose(i, say) {
  paint = i;
  [...el('.paints').children].forEach((b, k) => b.classList.toggle('sel', k === i));
  if (say) { sfx.pop(); sfx.speak(PAINTS[i][0]); }
}

function fresh() {
  el('.page').removeAttribute('style');
  el('.page').innerHTML = colorSVG(spec);
  painted = new Set();
  allDone = false;
}

function finish() {
  cheer(root);
  sfx.cheer();
  sfx.speak('Beautiful! What a cool car! Ka-chow!');
  el('.page').classList.remove('a-hop');
  el('.page').getBoundingClientRect();
  el('.page').classList.add('a-hop');
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 85% 60%);animation-delay:${Math.random() * 0.8}s;animation-duration:${2 + Math.random() * 1.5}s`;
    c.addEventListener('animationend', () => c.remove());
    root.appendChild(c);
  }
}

export function openColor(carSpec, done) {
  spec = carSpec;
  onClose = done;
  if (!root) build();
  root.className = 'gamebg';
  el('.fanbox').innerHTML = fansHTML(['ramone', 'flo'], ['sally', 'guido'], spec.id);
  fresh();
  choose(0, false);
  sfx.speak('Pick a colour. Then tap a part of the car!');
}

// Paints by itself (used for testing: /?car=cruz&game=color&demo=1).
export function demoColor() {
  [...root.querySelectorAll('.part')].forEach((p, i) => el('.page').style.setProperty('--p-' + p.dataset.part, PAINTS[(i * 5 + 1) % PAINTS.length][1]));
}
