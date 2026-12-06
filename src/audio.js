import { MORE, pick } from './roster.js';
// Tiny sound kit: everything is synthesised, so there are no audio files to load.
let ctx = null;
let master = null;
let engineOsc = null;
let engineGain = null;
let muted = false;

// Read-aloud voice: use the most natural English voices this device has, never the novelty ones.
// Each character gets a woman's or a man's voice, made higher/lower and faster/slower to suit them.
// (These are the device's own voices, so they hint at the character; they are not the movie voices.)
const VOICES = {
  lightning: ['m', 1.15, 1.0], storm: ['m', 0.8, 0.95], cruz: ['f', 1.2, 1.0], king: ['m', 0.7, 0.85],
  chick: ['m', 1.3, 1.08], manny: ['m', 1.0, 1.0], bobby: ['m', 0.9, 0.98], francesco: ['m', 1.05, 1.0], mater: ['m', 0.75, 0.84], sally: ['f', 1.0, 0.92],
  luigi: ['m', 1.4, 1.05], guido: ['m', 1.7, 1.15], flo: ['f', 0.85, 0.88], ramone: ['m', 0.9, 0.9],
  fillmore: ['m', 0.8, 0.78], sarge: ['m', 0.6, 1.05], fritter: ['f', 0.65, 0.9], doc: ['m', 0.55, 0.82], frank: ['m', 0.3, 0.8],
};
// Everyone in the big roster gets a voice of their own too: a steady pitch and speed worked out from their id.
for (const c of MORE) VOICES[c.id] = [c.f ? 'f' : 'm', (c.f ? 0.95 : 0.7) + pick(c.id, 7) * 0.08, 0.9 + pick(c.id + 'r', 4) * 0.05];
const NARRATOR = ['f', 1.05, 0.92];
const FEMALE = /Samantha|Ava|Allison|Zoe|Nicky|Joelle|Karen|Serena|Moira|Tessa|Susan|Female|Aria|Jenny|Libby|Sonia|Michelle|Zira|Hazel|Google US English/i;
const MALE = /Daniel|Alex\b|Aaron|Tom\b|Evan|Nathan|Oliver|Arthur|Gordon|Rishi|Male|Guy\b|Ryan|David|Mark\b|George|Christopher|Eric\b|Brian|Andrew|Liam|William|Thomas/i;
const voices = { f: null, m: null };
let who = NARRATOR;
const said = new Map(); // what has been said, and when (see speakOnce)
function pickVoice() {
  const score = (v) => {
    let n = 0;
    if (/natural|neural|premium|enhanced|siri/i.test(v.name)) n += 50;
    if (FEMALE.test(v.name) || MALE.test(v.name)) n += 20;
    if (/Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Good News|Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley|Compact|eSpeak/i.test(v.name)) n -= 60;
    if (/en[-_]US/i.test(v.lang)) n += 5;
    return n;
  };
  const english = speechSynthesis.getVoices().filter((v) => /^en/i.test(v.lang)).sort((x, y) => score(y) - score(x));
  voices.m = english.find((v) => MALE.test(v.name) && !FEMALE.test(v.name) && score(v) > 0) || null;
  voices.f = english.find((v) => v !== voices.m && !MALE.test(v.name)) || english.find((v) => v !== voices.m) || english[0] || null;
}
if (window.speechSynthesis) {
  pickVoice();
  speechSynthesis.addEventListener?.('voiceschanged', pickVoice);
}

function tone({ type = 'sine', from, to = from, dur = 0.3, vol = 0.2, delay = 0 }) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.linearRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.02);
  g.gain.linearRampToValueAtTime(0, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function noise({ dur = 0.5, vol = 0.2, from = 800, to = 800, q = 1 }) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * dur), ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(from, t);
  f.frequency.linearRampToValueAtTime(to, t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.2);
  g.gain.linearRampToValueAtTime(0, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

// Background tunes (see sfx.music), played a note at a time.
let song = null;
const DISCO = [220, 262, 330, 392, 330, 262, 294, 392, 220, 262, 330, 440, 392, 330, 294, 262];
const LULLABY = [392, 330, 392, 330, 349, 294, 349, 294, 330, 262, 330, 392, 349, 294, 262, 0];
const TUNES = {
  disco: [125, (i) => { // a thumping beat, a bouncy bass and a twinkly tune on top
    if (i % 4 === 0) tone({ from: 150, to: 45, dur: 0.16, vol: 0.45 });
    if (i % 4 === 2) noise({ dur: 0.05, vol: 0.07, from: 7000, to: 7000 });
    if (i % 8 === 4) noise({ dur: 0.12, vol: 0.12, from: 1800, to: 1200 });
    if (i % 2 === 0) tone({ type: 'square', from: [110, 110, 131, 98][(i >> 3) % 4], dur: 0.11, vol: 0.07 });
    tone({ type: 'triangle', from: DISCO[i % 16] * (i % 32 < 16 ? 2 : 3), dur: 0.1, vol: 0.09 });
  }],
  lullaby: [520, (i) => { // slow and soft, like a music box
    const f = LULLABY[i % 16];
    if (f) { tone({ from: f * 2, dur: 0.9, vol: 0.08 }); tone({ from: f, dur: 0.9, vol: 0.05 }); }
  }],
};

export const sfx = {
  // Start a tune ('disco' or 'lullaby'), or stop the music with nothing.
  music(name) {
    if (song) clearInterval(song);
    song = null;
    if (!ctx || !TUNES[name]) return;
    const [ms, play] = TUNES[name];
    let i = 0;
    song = setInterval(() => play(i++), ms);
  },
  snore() { noise({ dur: 1.3, vol: 0.07, from: 260, to: 110, q: 3 }); },
  scrub() { noise({ dur: 0.45, vol: 0.12, from: 1500, to: 3200, q: 0.8 }); },
  click() { noise({ dur: 0.07, vol: 0.25, from: 5000, to: 2500 }); },
  fanfare() { [392, 523, 659, 784, 659, 1047].forEach((f, i) => tone({ type: 'triangle', from: f, dur: i === 5 ? 0.6 : 0.16, vol: 0.2, delay: i * 0.14 })); },
  slide() { tone({ type: 'triangle', from: 320, to: 420, dur: 0.09, vol: 0.14 }); },
  pop() { tone({ from: 500, to: 900, dur: 0.12, vol: 0.2 }); },
  boing() { tone({ type: 'triangle', from: 200, to: 520, dur: 0.3, vol: 0.25 }); },
  splash() { noise({ dur: 0.6, vol: 0.3, from: 2500, to: 500 }); },
  cheer() { noise({ dur: 1.4, vol: 0.22, from: 900, to: 1500, q: 0.6 }); },
  roar() { tone({ type: 'sawtooth', from: 110, to: 45, dur: 1.0, vol: 0.2 }); noise({ dur: 1.0, vol: 0.18, from: 300, to: 120 }); },
  vroom() { tone({ type: 'sawtooth', from: 70, to: 260, dur: 0.9, vol: 0.12 }); },
  // Must be called from a click/tap (browsers block audio until then).
  init() {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);

    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 400;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineOsc.connect(lp).connect(engineGain).connect(master);
    engineOsc.start();
  },
  get muted() { return muted; },
  setMuted(m) {
    muted = m;
    if (master) master.gain.value = m ? 0 : 1;
    if (m && window.speechSynthesis) speechSynthesis.cancel();
  },
  engine(ratio) { // ratio: 0 (stopped) .. 1 (top speed); pass -1 to silence
    if (!ctx) return;
    const r = Math.max(0, ratio);
    engineOsc.frequency.setTargetAtTime(55 + r * 110, ctx.currentTime, 0.1);
    engineGain.gain.setTargetAtTime(ratio < 0 ? 0 : 0.025 + r * 0.03, ctx.currentTime, 0.1);
  },
  honk() {
    tone({ type: 'square', from: 392, dur: 0.28, vol: 0.12 });
    tone({ type: 'square', from: 494, dur: 0.28, vol: 0.12 });
  },
  chime() {
    [523, 659, 784, 1047].forEach((f, i) => tone({ from: f, dur: 0.25, vol: 0.2, delay: i * 0.09 }));
  },
  moo() {
    tone({ type: 'sawtooth', from: 190, to: 120, dur: 0.9, vol: 0.14 });
    tone({ type: 'sine', from: 95, to: 62, dur: 0.9, vol: 0.2 });
  },
  // Like speak, but stays quiet if this same thing (key) was already said in the last `gap` seconds.
  // With no gap it is said only once. Stops the same lines being repeated over and over.
  speakOnce(key, text, as, gap = Infinity) {
    const now = performance.now() / 1000;
    if (said.has(key) && now - said.get(key) < gap) return;
    said.set(key, now);
    this.speak(text, as);
  },
  // Whose voice reads things out: the character being played.
  setCharacter(id) { who = VOICES[id] || NARRATOR; },
  // as: a character id, to make someone else talk (for example Doc saying hello).
  speak(text, as) {
    if (muted || !window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if (!voices.f && !voices.m) pickVoice();
    const [g, pitch, rate] = VOICES[as] || who;
    const v = voices[g] || voices.f || voices.m;
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = rate;
    u.pitch = Math.max(0.1, Math.min(2, pitch * (g === 'm' && !voices.m ? 0.75 : 1))); // no man's voice here: go deeper instead
    speechSynthesis.speak(u);
  },
};
