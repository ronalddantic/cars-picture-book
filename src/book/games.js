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
    // Pick one when the game opens. Add a mode here and a case in sum() below.
    modes: [['count', '🔢', 'Count'], ['add', '➕', 'Add'], ['sub', '➖', 'Take away'], ['mul', '✖️', 'Times'], ['div', '➗', 'Share']],
    round(spec, i, mode) {
      if (mode && mode !== 'count') return sum(mode, i);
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

// Tires for the sums. from: where the count-out-loud hop starts; gone: how many at the end are taken away.
const tires = (n, { from = 0, gone = 0, small = false } = {}) => Array.from({ length: n }, (_, k) => `<i class="tire${small ? ' small' : ''}${k >= n - gone ? ' away' : ''}" style="animation-delay:${(from + k) * 0.3}s"></i>`).join('');

// One adding / taking away / times / sharing question, shown with tires.
function sum(mode, i) {
  const big = i >= 2; // the first two questions are easy ones
  let ans, text, say, yes, stage;
  if (mode === 'add') {
    const a = 1 + rand(big ? 5 : 3);
    const b = 1 + rand(big ? 5 : 3);
    ans = a + b;
    const small = ans > 6;
    stage = `<div class="sum"><div class="grp">${tires(a, { small })}</div><b class="op">+</b><div class="grp">${tires(b, { from: a, small })}</div></div>`;
    text = `${a} + ${b} = ?`;
    say = `${a} plus ${b}. How many tires altogether?`;
    yes = `${a} plus ${b} makes ${ans}!`;
  } else if (mode === 'sub') {
    const a = 2 + rand(big ? 8 : 4);
    const b = 1 + rand(a - 1);
    ans = a - b;
    stage = `<div class="tires">${tires(a, { gone: b, small: a > 6 })}</div>`;
    text = `${a} − ${b} = ?`;
    say = `${a} tires. Take away ${b}. How many are left?`;
    yes = `${a} take away ${b} leaves ${ans}!`;
  } else if (mode === 'mul') {
    const a = 2 + rand(big ? 2 : 1);
    const b = 1 + rand(big ? 4 : 3);
    ans = a * b;
    stage = `<div class="sum">${Array.from({ length: a }, (_, k) => `<div class="grp">${tires(b, { from: k * b, small: true })}</div>`).join('')}</div>`;
    text = `${a} × ${b} = ?`;
    say = `${a} groups of ${b}. How many tires altogether?`;
    yes = `${a} times ${b} is ${ans}!`;
  } else {
    const cars = 2 + rand(big ? 2 : 1);
    ans = 1 + rand(big ? 4 : 3);
    const all = cars * ans;
    stage = `<div class="sum">${Array.from({ length: cars }, (_, k) => `<div class="grp"><span class="who">🚗</span>${tires(ans, { from: k ? 99 : 0, small: true })}</div>`).join('')}</div>`;
    text = `${all} ÷ ${cars} = ?`;
    say = `${all} tires shared by ${cars} cars. How many tires for each car?`;
    yes = `${all} shared by ${cars} is ${ans} each!`;
  }
  const near = shuffle([ans - 2, ans - 1, ans + 1, ans + 2].filter((v) => v >= 0 && v !== ans)).slice(0, 2);
  return {
    text, say, stage,
    options: shuffle([ans, ...near]).map((v) => ({ html: `<span class="digit">${v}</span>`, ok: v === ans, wrong: `Not ${v}. Count the tires!` })),
    right(el) { el.classList.add('counting'); return yes; },
    wait: 2200 + Math.min(ans, 10) * 250,
  };
}

let root = null;
let spec, onClose, game, round, lock, rightBtn, mode;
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
    <div class="modes"></div>
    <div class="fanbox"></div>
    <div class="win"><h2>🎉 Great job! 🎉</h2><button class="again">🔁 Again</button><button class="other">🔢 Another game</button><button class="done">📖 Back to the book</button></div>`;
  document.body.appendChild(root);
  el('.x').onclick = el('.done').onclick = () => { root.classList.add('hidden'); onClose?.(); };
  el('.again').onclick = () => start();
  el('.other').onclick = () => pick();
}

export function openGame(id, carSpec, done) {
  if (!GAMES[id]) return;
  game = GAMES[id];
  spec = carSpec;
  onClose = done;
  if (!root) build();
  el('.fanbox').innerHTML = fansHTML(...game.fans, spec.id);
  el('.other').hidden = !game.modes;
  mode = null;
  if (game.modes) pick();
  else start();
}

// Games with modes (count / add / take away / times / share) ask which one first.
function pick() {
  root.className = 'gamebg picking';
  el('.ask').textContent = 'What do you want to play?';
  el('.modes').innerHTML = '';
  game.modes.forEach(([id, sign, name]) => {
    const b = document.createElement('button');
    b.innerHTML = `<b>${sign}</b>${name}`;
    b.onclick = () => { mode = id; sfx.pop(); start(); };
    el('.modes').appendChild(b);
  });
  sfx.speak('What do you want to play?');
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
  const r = game.round(spec, round, mode);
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
  setTimeout(() => { if (root?.classList.contains('picking')) el('.modes').children[new URLSearchParams(location.search).get('mode') || 0]?.click(); }, 100);
  setInterval(() => { if (!lock && root?.classList.contains('playing')) rightBtn?.click(); }, 300);
}
