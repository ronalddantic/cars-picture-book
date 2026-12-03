// Quick "pick the right answer" mini games. Each game is a function that returns one round.
// To add a game: add an entry to GAMES below and a card with data-game="<id>" in index.html.
import { carSVG } from './cars2d.js';
import { sfx } from '../audio.js';
import { fansHTML, cheer } from './fans.js';

const ROUNDS = 5;
const rand = (n) => Math.floor(Math.random() * n);
const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);

const COLORS = [['red', '#e0342b'], ['blue', '#2b7fd9'], ['yellow', '#ffd21f'], ['green', '#3aa845'], ['orange', '#ff8f3f'], ['purple', '#8a4fd1'], ['pink', '#f2708f']];
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
let lastColor = -1;

// A round is: { text, say, stage, options: [{ html, ok, wrong }], right(stageEl) -> speech, wait }
const GAMES = {
  paint: {
    title: "🎨 Ramone's Paint Shop",
    fans: [['ramone', 'flo'], ['sally', 'guido']],
    round(spec) {
      let t;
      do t = rand(COLORS.length); while (t === lastColor);
      lastColor = t;
      const [name, hex] = COLORS[t];
      const others = shuffle(COLORS.filter((_, i) => i !== t)).slice(0, 2);
      const car = (color) => `<svg class="bigcar" viewBox="-150 -140 300 155">${carSVG({ ...spec, color, accent: '#ffffff', plain: true })}</svg>`;
      return {
        text: `Paint the car <b style="color:${hex}">${name}</b>!`,
        say: `Paint the car ${name}!`,
        stage: car('#c9cbd8'),
        options: shuffle([[name, hex, true], ...others.map((o) => [...o, false])]).map(([n, h, ok]) => ({
          html: `<span class="can" style="--c:${h}"></span>`, ok, wrong: `That is ${n}. Find ${name}!`,
        })),
        right(stage) {
          stage.innerHTML = car(hex);
          stage.firstElementChild.classList.add('a-hop');
          sfx.splash();
          return `Yes! ${name}!`;
        },
        wait: 2200,
      };
    },
  },

  count: {
    title: "🛞 Luigi's Tire Count",
    fans: [['luigi', 'guido'], ['sally', 'mater']],
    round(spec, i) {
      const n = 1 + rand(i < 2 ? 5 : 10);
      const near = shuffle([n - 2, n - 1, n + 1, n + 2].filter((v) => v >= 1 && v <= 12)).slice(0, 2);
      let tires = '';
      for (let k = 0; k < n; k++) tires += `<i class="tire" style="animation-delay:${k * 0.45}s"></i>`;
      return {
        text: 'How many tires?',
        say: 'How many tires?',
        stage: `<div class="tires">${tires}</div>`,
        options: shuffle([n, ...near]).map((v) => ({ html: `<span class="digit">${v}</span>`, ok: v === n, wrong: `That is ${v}. Count again!` })),
        right(stage) {
          stage.classList.add('counting'); // tires hop one by one while we count out loud
          return `${Array.from({ length: n }, (_, k) => k + 1).join(', ')}. ${WORDS[n] || n} tire${n > 1 ? 's' : ''}!`;
        },
        wait: 1500 + n * 450,
      };
    },
  },
};

let root = null;
let spec, onClose, game, round, lock, rightBtn;
const el = (sel) => root.querySelector(sel);

function build() {
  root = document.createElement('div');
  root.id = 'mini';
  root.innerHTML = `
    <button class="x" title="Back to the book">✖</button>
    <div class="dots"></div>
    <h2 class="ask"></h2>
    <div class="stage"></div>
    <div class="choices"></div>
    <div class="fanbox"></div>
    <div class="win"><h2>🎉 Great job! 🎉</h2><button class="again">🔁 Again</button><button class="done">📖 Back to the book</button></div>`;
  document.body.appendChild(root);
  el('.x').onclick = el('.done').onclick = () => { root.classList.add('hidden'); onClose?.(); };
  el('.again').onclick = () => start();
}

export function openGame(id, carSpec, done) {
  if (!GAMES[id]) return;
  game = GAMES[id];
  spec = carSpec;
  onClose = done;
  if (!root) build();
  el('.fanbox').innerHTML = fansHTML(...game.fans, spec.id);
  start();
}

function start() {
  root.className = 'gamebg playing';
  round = 0;
  el('.dots').innerHTML = '<i>⭐</i>'.repeat(ROUNDS);
  next();
}

function next() {
  if (round >= ROUNDS) return win();
  lock = false;
  const r = game.round(spec, round);
  const stage = el('.stage');
  stage.className = 'stage';
  stage.innerHTML = r.stage;
  el('.ask').innerHTML = r.text;
  el('.choices').innerHTML = '';
  r.options.forEach((o) => {
    const b = document.createElement('button');
    b.innerHTML = o.html;
    if (o.ok) rightBtn = b;
    b.onclick = () => {
      if (lock) return;
      if (!o.ok) {
        sfx.boing();
        b.classList.remove('no');
        b.getBoundingClientRect();
        b.classList.add('no');
        return sfx.speak(o.wrong);
      }
      lock = true;
      sfx.chime();
      cheer(root);
      b.classList.add('yes');
      sfx.speak(r.right(stage));
      el('.dots').children[round].classList.add('on');
      round++;
      setTimeout(next, r.wait);
    };
    el('.choices').appendChild(b);
  });
  sfx.speak(r.say);
}

function win() {
  root.className = 'gamebg won';
  cheer(root);
  sfx.cheer();
  sfx.speak('Great job! Ka-chow!');
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.cssText = `left:${Math.random() * 100}%;background:hsl(${Math.random() * 360} 85% 60%);animation-delay:${Math.random() * 0.8}s;animation-duration:${2 + Math.random() * 1.5}s`;
    c.addEventListener('animationend', () => c.remove());
    root.appendChild(c);
  }
}

// Answers by itself (used for testing: /?car=cruz&game=count&demo=1).
export function demoGame() {
  setInterval(() => { if (!lock && root?.classList.contains('playing')) rightBtn?.click(); }, 300);
}
