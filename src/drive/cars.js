import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MORE } from '../roster.js';

// Add a new entry here to add a new car to the picker. A new id without its own
// entry in SHAPES below falls back to the Lightning body shape.
export const CARS = [
  { id: 'lightning', name: 'Lightning McQueen', color: 0xd81e1e, accent: 0xffd21f, number: '95', eyes: '#2b7fd9', type: 'racer' },
  { id: 'storm', name: 'Jackson Storm', color: 0x1b1c24, accent: 0x2b6cff, number: '20', eyes: '#7d8fa8', type: 'racer', lid: 'angry' },
  { id: 'cruz', name: 'Cruz Ramirez', color: 0xffc917, accent: 0x1565d8, number: '51', eyes: '#7a4a1e', type: 'racer' },
  { id: 'king', name: 'The King', color: 0x2aa7e0, accent: 0xffd21f, number: '43', eyes: '#2b5fa8', type: 'racer', lid: 'calm' },
  { id: 'chick', name: 'Chick Hicks', color: 0x3aa845, accent: 0xffe24a, number: '86', eyes: '#3d8a8a', type: 'racer', lid: 'angry' },
  { id: 'manny', name: 'Manny Flywheel', color: 0x6a2fb8, accent: 0xffffff, number: '68', eyes: '#4c9a3a', type: 'racer' },
  { id: 'bobby', name: 'Bobby Roadtesta', color: 0x23252e, accent: 0x2fd4ff, number: '67', eyes: '#2b7fd9', type: 'racer' },
  { id: 'francesco', name: 'Francesco Bernoulli', color: 0xd81e1e, accent: 0xffffff, number: '1', eyes: '#7a4a1e', type: 'formula' },
  { id: 'mater', name: 'Mater', color: 0x8a5a2b, accent: 0x5fb4a8, number: '', eyes: '#4c9a3a', type: 'truck', lid: 'wide' },
  { id: 'sally', name: 'Sally', color: 0x7fb8e6, accent: 0xffffff, number: '', eyes: '#2b7fd9', type: 'coupe', lid: 'lash' },
];

// Townsfolk who stand around the world (see npcs.js). Built by makeCar like the cars above.
export const FOLK = [
  { id: 'luigi', name: 'Luigi', color: 0xf4d03f, accent: 0xffffff, number: '', eyes: '#7a4a1e', lid: 'wide' },
  { id: 'guido', name: 'Guido', color: 0x5aa7e0, accent: 0xffffff, number: '', eyes: '#7a4a1e', lid: 'wide' },
  { id: 'flo', name: 'Flo', color: 0x7fd8c8, accent: 0xf2708f, number: '', eyes: '#4c9a3a', lid: 'lash' },
  { id: 'ramone', name: 'Ramone', color: 0x8a4fd1, accent: 0xffd21f, number: '', eyes: '#7a4a1e' },
  { id: 'sarge', name: 'Sarge', color: 0x6b7f3a, accent: 0xffffff, number: '', eyes: '#7a4a1e', lid: 'angry' },
  { id: 'fillmore', name: 'Fillmore', color: 0xa6dcae, accent: 0xffffff, number: '', eyes: '#2b7fd9', lid: 'calm' },
  { id: 'doc', name: 'Doc Hudson', color: 0x1f3a7a, accent: 0xffd21f, number: '51', eyes: '#2b7fd9', lid: 'calm' },
  { id: 'fritter', name: 'Miss Fritter', color: 0xf2b21f, accent: 0xd81e1e, number: '', eyes: '#7a4a1e', lid: 'angry' },
  { id: 'frank', name: 'Frank', color: 0xb8322a, accent: 0xd9d9de, number: '', eyes: '#7a4a1e', lid: 'angry' },
];

// Everyone else: built from a body style and colours (see ../roster.js).
export { MORE };

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const css = (hex) => '#' + new THREE.Color(hex).getHexString();

// Windshield eyes. style: 'lash' | 'calm' | 'wide' (optional), or 'closed' for fast asleep.
export function eyesTex(irisColor, lidColor, angry = false, style = '') {
  return canvasTex(256, 96, (c, w, h) => {
    if (style === 'closed') {
      c.fillStyle = lidColor;
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#111'; c.lineWidth = 7; c.lineCap = 'round';
      for (const cx of [76, 180]) { c.beginPath(); c.arc(cx, 44, 30, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
      return;
    }
    c.fillStyle = '#fff';
    c.fillRect(0, 0, w, h);
    for (const cx of [76, 180]) {
      c.fillStyle = irisColor;
      c.beginPath(); c.arc(cx, 56, 30, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#111';
      c.beginPath(); c.arc(cx, 56, 15, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff';
      c.beginPath(); c.arc(cx + 10, 45, 7, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = lidColor;
    if (angry) {
      c.beginPath();
      c.moveTo(0, 0); c.lineTo(w, 0); c.lineTo(w, 14); c.lineTo(w / 2, 48); c.lineTo(0, 14);
      c.fill();
    } else {
      c.fillRect(0, 0, w, style === 'calm' ? 34 : style === 'wide' ? 8 : 16);
    }
    if (style === 'lash') {
      c.strokeStyle = '#111'; c.lineWidth = 5; c.lineCap = 'round';
      for (const [x, dx] of [[30, -14], [44, -8], [226, 14], [212, 8]]) {
        c.beginPath(); c.moveTo(x, 20); c.lineTo(x + dx, 34); c.stroke();
      }
    }
  });
}

// Front-bumper mouth on a transparent background, so the paint shows around it.
function mouthTex(spec) {
  return canvasTex(256, 96, (c, w) => {
    const id = spec.id;
    c.lineCap = 'round';
    if (id === 'storm') { // smirk
      c.strokeStyle = '#0a0a0c'; c.lineWidth = 9;
      c.beginPath(); c.moveTo(70, 46); c.quadraticCurveTo(150, 60, 196, 36); c.stroke();
      return;
    }
    if (id === 'sarge') { // stern straight mouth
      c.strokeStyle = '#1c2410'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(78, 50); c.lineTo(178, 46); c.stroke();
      return;
    }
    if (id === 'king' || id === 'sally' || id === 'flo' || id === 'fillmore') { // gentle closed smile
      c.strokeStyle = id === 'sally' || id === 'flo' ? '#b0486a' : '#12314a'; c.lineWidth = 10;
      c.beginPath(); c.moveTo(72, 34); c.quadraticCurveTo(w / 2, 76, 184, 34); c.stroke();
      return;
    }
    // open smile with teeth
    c.fillStyle = '#2a1414';
    c.beginPath(); c.moveTo(40, 30); c.quadraticCurveTo(w / 2, 118, w - 40, 30); c.closePath(); c.fill();
    c.fillStyle = '#e8627a';
    c.beginPath(); c.ellipse(w / 2, 70, 34, 12, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff';
    if (id === 'mater') { c.fillRect(104, 30, 22, 26); c.fillRect(130, 30, 22, 26); }
    else c.fillRect(62, 30, w - 124, 13);
    if (id === 'chick') { // big moustache grille
      c.fillStyle = '#111';
      c.beginPath();
      c.moveTo(w / 2, 6); c.quadraticCurveTo(200, -6, 244, 30); c.quadraticCurveTo(190, 40, w / 2, 26);
      c.quadraticCurveTo(66, 40, 12, 30); c.quadraticCurveTo(56, -6, w / 2, 6);
      c.fill();
    }
  });
}

function numberTex(spec) {
  return canvasTex(128, 128, (c) => {
    c.font = '900 92px Arial Black, Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = 10;
    c.strokeStyle = '#111';
    c.strokeText(spec.number, 64, 68);
    c.fillStyle = css(spec.accent);
    c.fillText(spec.number, 64, 68);
  });
}

// Side artwork, drawn rear (x=0) to front (x=512). X() mirrors it for the other side of the car.
const DECALS = {
  lightning({ poly, num }) {
    poly([[70, 62], [225, 26], [208, 46], [335, 28], [316, 47], [452, 34], [300, 72], [320, 53], [190, 74], [210, 55]], '#ff8a1f');
    poly([[86, 60], [215, 32], [200, 50], [322, 34], [305, 52], [425, 40], [302, 66], [318, 50], [196, 68], [212, 53]], '#ffd21f');
    num(150);
  },
  storm({ poly, num }) {
    poly([[110, 84], [190, 18], [222, 18], [142, 84]], '#2b6cff');
    poly([[168, 84], [248, 18], [264, 18], [184, 84]], '#8fa3bd');
    poly([[360, 84], [470, 52], [470, 62], [384, 84]], '#2b6cff');
    num(318, 54);
  },
  cruz({ c, X, num }) {
    c.strokeStyle = '#1565d8'; c.lineWidth = 15; c.lineCap = 'round';
    c.beginPath(); c.moveTo(X(60), 74); c.quadraticCurveTo(X(250), 6, X(462), 62); c.stroke();
    num(250);
  },
  king({ poly, num }) {
    poly([[40, 76], [474, 76], [474, 86], [40, 86]], '#ffd21f');
    poly([[40, 12], [300, 12], [300, 18], [40, 18]], '#ffffff');
    num(250);
  },
  chick({ poly, num }) {
    poly([[40, 70], [474, 54], [474, 66], [40, 84]], '#ffe24a');
    [[70, '#ffffff'], [330, '#e0483e'], [372, '#ffffff'], [414, '#2b6cff']].forEach(([x, f]) => poly([[x, 14], [x + 34, 14], [x + 34, 34], [x, 34]], f));
    num(240);
  },
  manny({ poly, num }) { // N2O Cola: purple with green pinstripes
    poly([[40, 20], [474, 20], [474, 25], [40, 25]], '#7ee03a');
    poly([[40, 72], [474, 60], [474, 66], [40, 78]], '#7ee03a');
    poly([[40, 82], [474, 70], [474, 73], [40, 85]], '#ffffff');
    poly([[330, 30], [420, 30], [410, 50], [320, 50]], '#7ee03a');
    num(240);
  },
  bobby({ poly, num }) { // Carbon Cyber: dark carbon with electric blue flashes
    poly([[40, 78], [474, 78], [474, 86], [40, 86]], '#2fd4ff');
    poly([[300, 70], [380, 18], [404, 18], [324, 70]], '#2fd4ff');
    poly([[346, 70], [426, 18], [438, 18], [358, 70]], '#8fa3bd');
    num(200);
  },
  mater({ c, X, poly }) {
    c.fillStyle = '#5e3716';
    [[90, 40, 26], [150, 70, 16], [300, 30, 20], [380, 66, 24], [440, 30, 14], [230, 76, 12]].forEach(([x, y, r]) => { c.beginPath(); c.arc(X(x), y, r, 0, Math.PI * 2); c.fill(); });
    poly([[196, 18], [262, 14], [268, 58], [200, 62]], '#5fb4a8');
  },
  sally({ c, X }) {
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(X(70), 60); c.quadraticCurveTo(X(260), 30, X(450), 56); c.stroke();
  },
  flo({ poly }) {
    poly([[30, 44], [482, 44], [482, 52], [30, 52]], '#ffffff');
  },
  ramone({ poly }) {
    poly([[500, 20], [380, 14], [300, 30], [372, 34], [250, 48], [360, 54], [220, 70], [400, 78], [500, 80]], '#ff8f3f');
    poly([[500, 34], [420, 30], [360, 42], [420, 46], [330, 58], [430, 68], [500, 68]], '#ffd21f');
  },
  sarge({ c, X }) {
    c.fillStyle = '#ffffff';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 13 : 32;
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      c.lineTo(X(150) + Math.cos(a) * r, 48 + Math.sin(a) * r);
    }
    c.fill();
  },
  fillmore({ c, X, poly }) {
    poly([[20, 6], [492, 6], [492, 16], [20, 16]], '#ffffff');
    [[90, '#f2708f'], [190, '#ffb03a'], [290, '#8a4fd1'], [390, '#f2708f']].forEach(([x, f]) => {
      c.fillStyle = f;
      for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(X(x) + Math.cos(i * 1.047) * 15, 56 + Math.sin(i * 1.047) * 15, 10, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = '#ffd21f'; c.beginPath(); c.arc(X(x), 56, 9, 0, Math.PI * 2); c.fill();
    });
  },
};

// Side artwork for roster cars (see ../roster.js): a simple pattern in the car's second colour.
function livery({ poly, num, spec }) {
  const a = css(spec.accent);
  const b = spec.c3 || '#ffffff';
  if (spec.livery === 'stripe') { poly([[40, 66], [474, 66], [474, 80], [40, 80]], a); poly([[40, 84], [474, 84], [474, 88], [40, 88]], b); }
  if (spec.livery === 'flash') { poly([[300, 84], [384, 14], [416, 14], [332, 84]], a); poly([[350, 84], [434, 14], [448, 14], [364, 84]], b); poly([[40, 78], [300, 78], [300, 86], [40, 86]], a); }
  if (spec.livery === 'split') poly([[40, 8], [230, 8], [170, 90], [40, 90]], a);
  if (spec.livery === 'band') poly([[40, 58], [474, 58], [474, 90], [40, 90]], a);
  if (spec.livery === 'flag') { poly([[40, 62], [474, 62], [474, 72], [40, 72]], a); poly([[40, 74], [474, 74], [474, 84], [40, 84]], b); }
  if (spec.number) num(spec.livery === 'flash' ? 200 : 250);
}

function sideTex(spec, dir) {
  return canvasTex(512, 96, (c, w, h) => {
    const X = (x) => (dir > 0 ? x : w - x);
    const poly = (pts, fill) => {
      c.fillStyle = fill;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), y) : c.moveTo(X(x), y)));
      c.closePath();
      c.fill();
    };
    const num = (x, size = 66) => {
      c.font = `900 ${size}px Arial Black, Arial, sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineWidth = 8;
      c.strokeStyle = '#111';
      c.strokeText(spec.number, X(x), h / 2 + 4);
      c.fillStyle = css(spec.accent);
      c.fillText(spec.number, X(x), h / 2 + 4);
    };
    (DECALS[spec.id] || livery)({ c, X, poly, num, spec });
  });
}

// Side profiles as [z, y] points ([cz, cy, z, y] = curve). z is along the car, front = +z.
// cab.pts starts with the windshield: first point = its base, second = its top.
const SHAPES = {
  lightning: {
    w: 1.9,
    body: [[-2.2, 0.38], [2.15, 0.38], [2.25, 0.6], [2.2, 0.94], [1.7, 1.12, 0.95, 1.13], [-1.45, 1.14], [-2.2, 1.3]],
    cab: { w: 1.5, pts: [[0.95, 1.1], [0.2, 1.72], [-0.65, 1.72], [-1.3, 1.62, -1.65, 1.12]] },
    mouth: [2.27, 0.7, 1.5, 0.5], rim: 0xd81e1e,
  },
  storm: {
    w: 2.0, bevel: 0.04,
    body: [[-2.25, 0.34], [2.2, 0.34], [2.3, 0.5], [2.2, 0.8], [0.9, 1.0], [-1.6, 1.06], [-2.25, 1.14]],
    cab: { w: 1.5, pts: [[0.85, 0.98], [-0.05, 1.5], [-0.8, 1.5], [-1.9, 1.06]] },
    mouth: [2.3, 0.6, 1.5, 0.42], rim: 0x2b6cff,
  },
  cruz: {
    w: 1.9, bevel: 0.1,
    body: [[-2.15, 0.38], [2.05, 0.38], [2.2, 0.62], [2.12, 0.96], [1.6, 1.2, 0.9, 1.2], [-1.5, 1.2], [-2.0, 1.22, -2.15, 1.0]],
    cab: { w: 1.55, pts: [[0.9, 1.18], [0.25, 1.82], [-0.6, 1.82], [-1.4, 1.72, -1.75, 1.18]] },
    mouth: [2.21, 0.72, 1.5, 0.5], rim: 0xe6e6ee,
  },
  king: {
    w: 1.9,
    body: [[-2.3, 0.38], [2.3, 0.38], [2.5, 0.46], [2.5, 0.8], [1.0, 1.08], [-1.6, 1.08], [-2.3, 1.1]],
    cab: { w: 1.5, pts: [[1.0, 1.05], [0.35, 1.66], [-0.6, 1.66], [-1.6, 1.08]] },
    mouth: [2.52, 0.62, 1.4, 0.36], rim: 0xe6e6ee,
  },
  chick: {
    w: 1.95, bevel: 0.05,
    body: [[-2.2, 0.38], [2.2, 0.38], [2.25, 1.02], [0.85, 1.12], [-2.2, 1.18]],
    cab: { w: 1.6, pts: [[0.85, 1.1], [0.4, 1.72], [-0.75, 1.72], [-1.5, 1.16]] },
    mouth: [2.27, 0.7, 1.75, 0.62], rim: 0xd9d9de,
  },
  manny: { // classic stock car
    w: 1.95, bevel: 0.07,
    body: [[-2.2, 0.38], [2.2, 0.38], [2.28, 0.98], [0.9, 1.12], [-2.2, 1.16]],
    cab: { w: 1.6, pts: [[0.9, 1.1], [0.35, 1.72], [-0.7, 1.72], [-1.55, 1.14]] },
    mouth: [2.3, 0.7, 1.5, 0.5], rim: 0x7ee03a,
  },
  bobby: {
    w: 1.95, bevel: 0.05,
    body: [[-2.25, 0.38], [2.2, 0.38], [2.3, 0.96], [0.95, 1.1], [-2.25, 1.16]],
    cab: { w: 1.6, pts: [[0.95, 1.08], [0.4, 1.7], [-0.7, 1.7], [-1.6, 1.14]] },
    mouth: [2.32, 0.7, 1.5, 0.5], rim: 0x2fd4ff,
  },
  francesco: {
    w: 1.05, bevel: 0.06,
    body: [[-2.1, 0.3], [1.3, 0.3], [2.4, 0.36], [2.4, 0.64], [0.9, 0.82], [-2.1, 0.9]],
    cab: { w: 1.0, pts: [[0.9, 0.78], [0.25, 1.4], [-0.4, 1.44], [-1.9, 0.9]] },
    mouth: [2.42, 0.5, 0.85, 0.26], rim: 0xffd21f,
    wheels: { r: 0.56, x: 0.96, zf: 1.5, zr: -1.5 },
  },
  mater: {
    w: 1.9, bevel: 0.05, long: 1.22,
    body: [[-2.2, 0.5], [2.15, 0.5], [2.2, 1.06], [1.0, 1.12], [-2.2, 1.0]],
    cab: { w: 1.7, pts: [[1.0, 1.1], [0.72, 2.02], [-0.35, 2.02], [-0.45, 1.05]] },
    mouth: [2.22, 0.78, 1.6, 0.54], rim: 0x9a8a70,
    wheels: { r: 0.54, x: 1.0, zf: 1.4, zr: -1.35 },
  },
  sally: {
    w: 1.85, bevel: 0.1,
    body: [[-2.1, 0.38], [2.0, 0.38], [2.15, 0.6], [2.05, 0.9], [1.5, 1.1, 0.8, 1.1], [-1.3, 1.12], [-2.0, 1.1, -2.1, 0.8]],
    cab: { w: 1.5, pts: [[0.8, 1.08], [0.2, 1.62], [-0.3, 1.66], [-1.4, 1.5, -2.0, 1.0]] },
    mouth: [2.16, 0.68, 1.3, 0.42], rim: 0xe6e6ee,
  },
  luigi: {
    w: 1.5, bevel: 0.1, shadow: 0.62, side: [2.2, 0.4, 0.62],
    body: [[-1.4, 0.32], [1.4, 0.32], [1.5, 0.6], [1.42, 0.9], [0.7, 1.0], [-1.3, 1.0], [-1.4, 0.8]],
    cab: { w: 1.32, pts: [[0.7, 0.98], [0.3, 1.74], [-0.75, 1.74], [-1.3, 1.5, -1.35, 0.98]] },
    mouth: [1.52, 0.62, 1.1, 0.4], rim: 0xe6e6ee,
    wheels: { r: 0.36, x: 0.78, zf: 0.9, zr: -0.9 },
  },
  guido: {
    w: 1.1, bevel: 0.06, shadow: 0.42, tailY: 0.6,
    body: [[-0.8, 0.24], [0.8, 0.24], [0.86, 0.9], [-0.8, 0.96]],
    cab: { w: 1.0, pts: [[0.62, 0.9], [0.45, 1.56], [-0.6, 1.56], [-0.76, 0.92]] },
    mouth: [0.88, 0.56, 0.8, 0.3], rim: 0xe6e6ee,
    wheels: { r: 0.26, x: 0.58, zf: 0.48, zr: -0.5 },
  },
  flo: {
    w: 1.95, bevel: 0.1,
    body: [[-2.4, 0.38], [2.2, 0.38], [2.32, 0.6], [2.25, 0.95], [0.9, 1.08], [-1.6, 1.08], [-2.4, 1.12]],
    cab: { w: 1.5, pts: [[0.9, 1.05], [0.3, 1.68], [-0.6, 1.68], [-1.2, 1.6, -1.5, 1.08]] },
    mouth: [2.34, 0.68, 1.4, 0.44], rim: 0xffffff,
  },
  ramone: {
    w: 1.95, bevel: 0.06, side: [3.6, 0.5, 0.6],
    body: [[-2.4, 0.26], [2.3, 0.26], [2.42, 0.5], [2.32, 0.84], [0.8, 0.92], [-2.4, 0.92]],
    cab: { w: 1.5, pts: [[0.8, 0.9], [0.2, 1.46], [-0.7, 1.46], [-1.6, 0.92]] },
    mouth: [2.44, 0.54, 1.4, 0.4], rim: 0xffffff,
    wheels: { r: 0.4, x: 1.0, zf: 1.5, zr: -1.5 },
  },
  sarge: {
    w: 1.8, bevel: 0.04, long: 1.15, side: [3.0, 0.5, 0.84],
    body: [[-1.9, 0.5], [1.9, 0.5], [1.95, 1.1], [0.7, 1.14], [-1.9, 1.14]],
    cab: { w: 1.6, pts: [[0.7, 1.12], [0.55, 1.95], [-0.7, 1.95], [-0.8, 1.12]] },
    mouth: [1.97, 0.8, 1.4, 0.44], rim: 0x4d5c2a, tailY: 0.95,
    wheels: { r: 0.52, x: 0.98, zf: 1.25, zr: -1.25 },
  },
  fillmore: {
    w: 1.9, bevel: 0.12, long: 1.35, side: [3.6, 0.7, 0.86], tailY: 0.95,
    body: [[-2.1, 0.4], [2.05, 0.4], [2.15, 0.7], [2.1, 1.25], [-2.1, 1.25]],
    cab: { w: 1.86, pts: [[2.08, 1.22], [1.75, 2.3], [-1.9, 2.3], [-2.1, 1.22]] },
    mouth: [2.17, 0.8, 1.4, 0.46], rim: 0xffffff,
    wheels: { r: 0.48, x: 0.98, zf: 1.3, zr: -1.3 },
  },
  doc: { // rounded old sedan
    w: 1.95, bevel: 0.12,
    body: [[-2.3, 0.38], [2.2, 0.38], [2.32, 0.62], [2.25, 1.0], [0.9, 1.12], [-1.4, 1.12], [-2.2, 1.0, -2.3, 0.7]],
    cab: { w: 1.55, pts: [[0.9, 1.1], [0.35, 1.72], [-0.7, 1.72], [-1.5, 1.55, -1.9, 1.1]] },
    mouth: [2.34, 0.7, 1.5, 0.46], rim: 0xd9d9de,
  },
  fritter: { // school bus
    w: 2.1, bevel: 0.08, long: 1.35, shadow: 1.3, tailY: 1.1,
    body: [[-3.0, 0.5], [2.9, 0.5], [3.0, 0.8], [2.95, 1.35], [1.9, 1.4], [-3.0, 1.4]],
    cab: { w: 2.06, pts: [[1.9, 1.38], [1.7, 2.6], [-2.9, 2.6], [-3.0, 1.38]] },
    mouth: [3.02, 0.9, 1.7, 0.6], rim: 0x444850,
    wheels: { r: 0.6, x: 1.08, zf: 1.9, zr: -1.9 },
  },
  mack: { // semi truck: a long nose, a tall cab with a bunk behind it, and a bare frame at the back for the trailer
    w: 2.7, bevel: 0.1, shadow: 1.55, tailY: 1.05, side: false,
    body: [[-3.6, 0.8], [3.3, 0.8], [3.4, 1.0], [3.4, 2.15], [3.2, 2.35], [1.3, 2.45], [-1.2, 2.45], [-1.2, 1.3], [-3.6, 1.3]],
    cab: { w: 2.6, pts: [[1.3, 2.42], [1.0, 3.8], [-1.2, 3.8], [-1.2, 2.42]] },
    mouth: [3.74, 0.98, 2.1, 0.5], rim: 0xd9d9de,
    wheels: { r: 0.68, x: 1.22, zf: 2.3, zr: -1.55 },
  },
  frank: { // combine harvester
    w: 2.6, bevel: 0.1, shadow: 1.3, tailY: 1.6,
    body: [[-2.4, 0.7], [2.2, 0.7], [2.3, 1.2], [2.2, 2.3], [-2.4, 2.3]],
    cab: { w: 1.7, pts: [[2.0, 2.28], [1.7, 3.3], [0.3, 3.3], [0.1, 2.28]] },
    mouth: [2.32, 1.25, 2.0, 0.7], rim: 0xffd21f,
    wheels: { r: 0.9, x: 1.4, zf: 1.1, zr: -1.5 },
  },
};

function profile(pts) {
  const s = new THREE.Shape();
  pts.forEach((p, i) => {
    if (i === 0) s.moveTo(p[0], p[1]);
    else if (p.length === 4) s.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    else s.lineTo(p[0], p[1]);
  });
  s.closePath();
  return s;
}

// Extrudes a side profile across the car's width, with softly rounded side edges.
function slab(pts, width, mat, bevel = 0.08) {
  const geo = new THREE.ExtrudeGeometry(profile(pts), {
    depth: width - 2 * bevel, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 8,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width / 2 - bevel, 0, 0);
  return new THREE.Mesh(geo, mat);
}

// Shrinks the cabin profile to make the side-window shape.
function inset(pts, k = 0.66) {
  const ends = pts.map((p) => p.slice(-2));
  const zs = ends.map((p) => p[0]);
  const ys = ends.map((p) => p[1]);
  const cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const cy = Math.min(...ys) + (Math.max(...ys) - Math.min(...ys)) * 0.6;
  return pts.map((p) => p.map((v, i) => (i % 2 === 0 ? cz + (v - cz) * k : cy + (v - cy) * k)));
}

// Soft studio reflections, so the paint shines like a toy car. Call once for each renderer and scene.
export function shine(renderer, scene) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.4;
  pmrem.dispose();
}

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });

// Character-specific parts.
const EXTRAS = {
  lightning({ box, paint }) {
    box(1.86, 0.1, 0.42, paint, 0, 1.4, -2.14).rotation.x = -0.4; // ducktail spoiler
  },
  storm({ box, accent, dark }) {
    box(2.0, 0.06, 0.4, dark, 0, 1.24, -2.12);
    box(2.0, 0.03, 0.1, accent, 0, 1.28, -2.3);
    box(2.04, 0.05, 0.34, dark, 0, 0.34, 2.22); // splitter
  },
  cruz({ box, paint }) {
    box(1.7, 0.1, 0.3, paint, 0, 1.27, -1.98).rotation.x = -0.3;
  },
  king({ box, paint }) {
    for (const s of [-1, 1]) box(0.1, 1.2, 0.34, paint, s * 0.86, 1.68, -2.05);
    box(2.0, 0.1, 0.55, paint, 0, 2.3, -2.05); // the famous tall wing
  },
  chick({ box, paint, accent }) {
    box(1.84, 0.34, 0.08, paint, 0, 1.34, -2.16);
    box(1.84, 0.06, 0.09, accent, 0, 1.5, -2.16);
  },
  manny({ box, paint }) {
    box(1.84, 0.3, 0.08, paint, 0, 1.3, -2.16); // stock-car spoiler
  },
  bobby({ box, paint, accent }) {
    box(1.84, 0.3, 0.08, paint, 0, 1.3, -2.2);
    box(1.84, 0.05, 0.09, accent, 0, 1.46, -2.2);
  },
  sally({ g }) {
    const lamp = std(0xfff6c9, { roughness: 0.2 });
    for (const s of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), lamp);
      m.scale.set(1, 0.6, 1.3);
      m.position.set(s * 0.62, 1.0, 1.72);
      g.add(m);
    }
  },
  mater({ g, box, paint, accent, dark }) {
    const iron = std(0x4a3a2a);
    for (const s of [-1, 1]) {
      box(0.1, 0.34, 1.7, paint, s * 0.9, 1.16, -1.3); // bed rails
      box(0.12, 0.2, 0.08, dark, s * 1.0, 1.62, 0.86); // mirrors
      box(0.03, 0.42, 0.62, accent, s * 0.86, 1.5, 0.2); // teal door patch
    }
    box(0.8, 0.03, 0.6, std(0x5e3716), 0.3, 1.11, 1.6); // rusty hood patch
    for (const s of [-1, 1]) box(0.12, 2.1, 0.12, iron, s * 0.35, 1.9, -1.5).rotation.x = -0.6; // tow boom
    box(0.9, 0.1, 0.1, iron, 0, 2.72, -2.06);
    box(0.05, 0.8, 0.05, dark, 0, 2.3, -2.12);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 6, 12, Math.PI * 1.4), dark);
    hook.position.set(0, 1.8, -2.12);
    hook.rotation.y = Math.PI / 2;
    g.add(hook);
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 10), std(0xff8a1f, { emissive: 0xff6a00, emissiveIntensity: 0.5 }));
    beacon.position.set(0.25, 2.13, 0.2);
    g.add(beacon);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), std(0xfff6c9, { roughness: 0.2 })); // his one headlight
    lamp.position.set(-0.68, 1.26, 2.02);
    g.add(lamp);
    box(0.22, 0.22, 0.1, dark, 0.68, 1.22, 2.05);
  },
  guido({ box, paint, dark }) { // forklift mast and forks
    for (const s of [-1, 1]) {
      box(0.1, 1.9, 0.1, dark, s * 0.36, 1.15, 0.98);
      box(0.14, 0.07, 0.9, std(0xc9cbd8, { metalness: 0.5 }), s * 0.3, 0.3, 1.46);
    }
    box(0.9, 0.1, 0.1, dark, 0, 2.08, 0.98);
    box(0.9, 0.3, 0.06, paint, 0, 0.5, 1.04);
  },
  flo({ box, paint, accent }) { // tail fins
    for (const s of [-1, 1]) {
      box(0.1, 0.5, 1.3, paint, s * 0.9, 1.26, -1.85).rotation.x = 0.28;
      box(0.11, 0.14, 0.5, accent, s * 0.9, 1.6, -2.3).rotation.x = 0.28;
    }
  },
  sarge({ box, paint, dark }) {
    box(0.5, 0.5, 0.2, dark, 0, 1.0, -1.98).rotation.z = Math.PI / 4; // spare wheel
    box(1.9, 0.16, 0.2, std(0x3c4722), 0, 0.56, 1.98); // bumper
    for (const s of [-1, 1]) box(0.3, 0.3, 0.08, std(0xfff6c9), s * 0.62, 1.0, 1.96);
    box(1.5, 0.06, 0.9, paint, 0, 1.98, -0.08);
  },
  fillmore({ box }) {
    const lamp = std(0xfff6c9, { roughness: 0.2 });
    for (const s of [-1, 1]) box(0.34, 0.34, 0.06, lamp, s * 0.6, 1.02, 2.13);
    box(1.6, 0.05, 3.2, std(0xffffff), 0, 2.32, -0.1); // white roof
  },
  ramone({ box }) {
    box(2.0, 0.1, 0.16, std(0xe6e6ee, { metalness: 0.6, roughness: 0.3 }), 0, 0.42, 2.4); // chrome bumper
  },
  luigi({ box }) {
    const lamp = std(0xfff6c9, { roughness: 0.2 });
    for (const s of [-1, 1]) box(0.26, 0.26, 0.06, lamp, s * 0.48, 0.84, 1.44);
  },
  francesco({ g, box, paint, dark, spec }) {
    const white = std(0xffffff);
    const green = std(0x1f9a4a);
    for (const s of [-1, 1]) {
      box(0.42, 0.4, 1.7, paint, s * 0.7, 0.55, -0.55); // sidepods
      box(0.06, 0.34, 0.6, s < 0 ? green : paint, s * 1.06, 0.36, 2.2); // front wing endplates
      box(0.06, 0.75, 0.6, s < 0 ? green : paint, s * 0.84, 1.22, -2.05); // rear wing endplates
      for (const z of [1.5, -1.5]) box(0.6, 0.05, 0.08, dark, s * 0.62, 0.56, z); // suspension arms
    }
    box(2.1, 0.06, 0.55, white, 0, 0.26, 2.2); // front wing
    box(1.7, 0.08, 0.5, white, 0, 1.55, -2.05); // rear wing
    box(0.4, 0.32, 0.7, paint, 0, 1.5, -0.75); // airbox
    const stripes = new THREE.Group(); // Italian flag down the nose
    [[-0.28, green], [0, white], [0.28, paint]].forEach(([x, m]) => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.02, 1.35), m);
      s.position.x = x;
      stripes.add(s);
    });
    stripes.position.set(0, 0.745, 1.65);
    stripes.rotation.x = Math.atan2(0.18, 1.5);
    g.add(stripes);
    const numMat = new THREE.MeshBasicMaterial({ map: numberTex(spec), transparent: true });
    for (const s of [-1, 1]) {
      const n = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), numMat);
      n.position.set(s * 0.915, 0.56, -0.5);
      n.rotation.y = (s * Math.PI) / 2;
      g.add(n);
    }
  },
  doc({ box, dark }) {
    box(2.0, 0.12, 0.1, std(0xd9d9de, { metalness: 0.6, roughness: 0.3 }), 0, 0.5, 2.3); // chrome bumper
    box(1.2, 0.3, 0.06, dark, 0, 0.98, 2.28).rotation.x = -0.1; // grille
  },
  fritter({ g, box, accent, dark }) {
    const bone = std(0xf5f0e6);
    for (const s of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.5, 8), bone); // bull horns on the roof
      horn.position.set(s * 0.95, 3.0, 1.5);
      horn.rotation.z = -s * 0.75;
      g.add(horn);
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.6, 8), dark); // smokestacks
      stack.position.set(s * 0.8, 3.2, -2.6);
      g.add(stack);
      const stop = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.06, 8), accent); // stop signs
      stop.rotation.z = Math.PI / 2;
      stop.position.set(s * 1.12, 1.7, 0.6);
      g.add(stop);
    }
    box(2.3, 0.3, 0.3, dark, 0, 0.6, 3.05); // battering bumper
    for (const z of [0.9, -0.2, -1.3]) box(2.12, 0.06, 0.5, dark, 0, 1.0, z); // black stripes
  },
  mack({ g, box, paint, accent, dark, wheel }) {
    const chrome = std(0xdfe3ea, { metalness: 0.7, roughness: 0.25 });
    const lamp = std(0xfff6c9, { roughness: 0.2 });
    const amber = std(0xffa81f, { emissive: 0xff8a00, emissiveIntensity: 0.6 });
    box(2.95, 0.56, 0.5, chrome, 0, 0.98, 3.48); // big chrome bumper (his smile is on it)
    box(1.5, 1.05, 0.12, chrome, 0, 1.85, 3.42); // grille
    for (let i = 0; i < 4; i++) box(1.3, 0.07, 0.14, dark, 0, 1.5 + i * 0.24, 3.43);
    box(0.5, 0.14, 0.5, chrome, 0, 2.5, 3.0); // bonnet badge
    for (const s of [-1, 1]) {
      box(0.44, 0.44, 0.1, lamp, s * 1.02, 1.8, 3.42); // headlights
      box(0.56, 0.2, 1.9, paint, s * 1.3, 1.55, 2.3); // wings over the front wheels
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.3, 10), chrome); // tall exhaust pipes
      stack.position.set(s * 1.2, 2.95, -1.36);
      g.add(stack);
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.5, 14), chrome); // fuel tanks under the doors
      tank.rotation.x = Math.PI / 2;
      tank.position.set(s * 1.1, 0.98, 0.3);
      g.add(tank);
      box(0.3, 0.06, 0.06, dark, s * 1.4, 3.2, 1.05); // mirrors
      box(0.1, 0.62, 0.3, dark, s * 1.56, 3.05, 1.05);
      box(0.62, 0.62, 0.05, dark, s * 1.22, 0.72, -3.72); // mud flaps
      wheel(s * 1.22, -2.95); // a second pair of back wheels
    }
    box(2.74, 0.16, 1.05, paint, 0, 3.9, 0.85).rotation.x = 0.2; // the peak of his cap, over the windshield
    box(2.3, 0.42, 1.9, paint, 0, 3.98, -0.2); // and the cap itself
    for (const x of [-0.9, -0.45, 0, 0.45, 0.9]) box(0.16, 0.1, 0.12, amber, x, 4.22, 0.74); // roof lights
    box(2.66, 0.18, 2.4, accent, 0, 2.56, 0.04); // white stripe round the cab
    box(1.5, 0.12, 1.5, dark, 0, 1.36, -2.6); // the plate the trailer sits on
  },
  frank({ g, box, accent, dark, paint }) {
    box(5.6, 0.9, 1.0, paint, 0, 0.75, 3.1); // the wide cutter on the front
    const reel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 5.4, 6), accent);
    reel.rotation.z = Math.PI / 2;
    const spin = new THREE.Group(); // spins while he chases (see npcs.js)
    spin.position.set(0, 1.0, 3.75);
    spin.add(reel);
    for (let i = 0; i < 6; i++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.08, 0.3), dark);
      bar.position.set(0, Math.sin((i / 6) * Math.PI * 2) * 0.62, Math.cos((i / 6) * Math.PI * 2) * 0.62);
      bar.rotation.x = -(i / 6) * Math.PI * 2;
      spin.add(bar);
    }
    g.add(spin);
    g.userData.reel = spin;
    for (const s of [-1, 1]) { // exhaust pipes like bull horns
      const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.5, 8), dark);
      horn.position.set(s * 1.25, 2.9, 1.2);
      horn.rotation.z = -s * 0.5;
      g.add(horn);
    }
    box(1.6, 0.5, 1.6, paint, 0, 2.55, -1.2); // grain tank
  },
};

// Roster cars borrow the body of one of the hand-made cars, by kind.
const KIND_SHAPE = { stock: 'manny', nextgen: 'storm', gt: 'lightning', formula: 'francesco', sedan: 'doc', coupe: 'sally', small: 'luigi', suv: 'sarge', big: 'fritter' };
const KIND_EXTRAS = {
  stock: (o) => EXTRAS.manny(o),
  nextgen: (o) => EXTRAS.storm(o),
  gt: (o) => EXTRAS.cruz(o),
  formula: (o) => EXTRAS.francesco(o),
  coupe: (o) => EXTRAS.sally(o),
};

// Builds a low-poly car. Front of the car points toward +Z, origin on the ground.
// tow: Mack pulls Lightning's trailer behind him (see towStep).
export function makeCar(spec, { tow = false } = {}) {
  const d = SHAPES[spec.id] || SHAPES[KIND_SHAPE[spec.kind]] || SHAPES.lightning;
  const g = new THREE.Group();
  const long = d.long || 1; // trucks, vans and buses are stretched: longer than a car, on the same wheels
  const shell = new THREE.Group(); // everything but the wheels (which have to stay round)
  shell.scale.z = long;
  g.add(shell);
  g.userData.paint = spec.color;
  const paint = std(spec.color, { roughness: 0.2, metalness: 0.15 }); // glossy, like a toy
  const accent = std(spec.accent, { roughness: 0.4 });
  const dark = std(0x15161a, { roughness: 0.6 });
  const box = (w, h, dp, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), mat);
    m.position.set(x, y, z);
    shell.add(m);
    return m;
  };

  // Body, cabin and side windows
  shell.add(slab(d.body, d.w, paint, d.bevel));
  shell.add(slab(d.cab.pts, d.cab.w, paint, d.bevel));
  shell.add(slab(inset(d.cab.pts), d.cab.w + 0.03, dark, 0));

  // Windshield eyes (the Cars look!), laid along the windshield slope
  const [zb, yb] = d.cab.pts[0];
  const [zt, yt] = d.cab.pts[1];
  const lean = Math.atan2(zb - zt, yt - yb);
  const eyes = new THREE.Mesh(
    new THREE.PlaneGeometry(d.cab.w * 0.9, Math.hypot(zb - zt, yt - yb) * 0.92),
    new THREE.MeshBasicMaterial({ map: eyesTex(spec.eyes, css(spec.color), spec.lid === 'angry', spec.lid) }),
  );
  eyes.position.set(0, (yb + yt) / 2 + Math.sin(lean) * 0.02, (zb + zt) / 2 + Math.cos(lean) * 0.02);
  eyes.rotation.x = -lean;
  shell.add(eyes);
  g.userData.eyes = eyes; // so they can be closed for a nap (see room.js)

  // Mouth on the front bumper
  const [mz, my, mw, mh] = d.mouth;
  const mouth = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), new THREE.MeshBasicMaterial({ map: mouthTex(spec), transparent: true }));
  mouth.position.set(0, my, mz);
  shell.add(mouth);

  // Wheels
  const wh = { r: 0.5, x: 1.0, zf: 1.4, zr: -1.4, ...d.wheels };
  const wheelGeo = new THREE.LatheGeometry([[0, -0.23], [wh.r * 0.84, -0.23], [wh.r, -0.1], [wh.r, 0.1], [wh.r * 0.84, 0.23], [0, 0.23]].map(([x, y]) => new THREE.Vector2(x, y)), 20); // chunky tyre with rounded shoulders
  wheelGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(wh.r * 0.5, wh.r * 0.5, 0.45, 10);
  hubGeo.rotateZ(Math.PI / 2);
  const hubMat = std(d.rim, { metalness: 0.5, roughness: 0.3 });
  const wheels = [];
  const wheel = (x, z) => {
    const w = new THREE.Mesh(wheelGeo, dark);
    w.position.set(x, wh.r, z * long);
    w.add(new THREE.Mesh(hubGeo, hubMat));
    g.add(w);
    wheels.push(w);
  };
  for (const [x, z] of [[-wh.x, wh.zf], [wh.x, wh.zf], [-wh.x, wh.zr], [wh.x, wh.zr]]) wheel(x, z);
  g.userData.wheels = wheels;

  // Side artwork + numbers
  if (d.side !== false && (DECALS[spec.id] || (spec.livery && spec.livery !== 'plain'))) {
    for (const s of [-1, 1]) {
      const [sw, shh, sy] = d.side || [3.4, 0.5, 0.68];
      const p = new THREE.Mesh(new THREE.PlaneGeometry(sw, shh), new THREE.MeshBasicMaterial({ map: sideTex(spec, -s), transparent: true }));
      p.position.set(s * (d.w / 2 + 0.006), sy, 0);
      p.rotation.y = (s * Math.PI) / 2;
      shell.add(p);
    }
  }
  if (spec.number && spec.type !== 'formula') {
    const [rz, ry] = d.cab.pts[1];
    const roof = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ map: numberTex(spec), transparent: true }));
    roof.position.set(0, ry + 0.012, (rz + d.cab.pts[2][0]) / 2);
    roof.rotation.set(-Math.PI / 2, 0, Math.PI);
    shell.add(roof);
  }

  // Tail lights
  const tail = std(0xff3b30, { emissive: 0xaa1010, emissiveIntensity: 0.6 });
  const rearZ = d.body[0][0] - 0.01;
  if (spec.type === 'formula') box(0.2, 0.2, 0.05, tail, 0, 0.55, rearZ);
  else for (const s of [-1, 1]) box(d.w * 0.19, 0.13, 0.05, tail, s * d.w * 0.31, d.tailY || 0.84, rearZ);

  (EXTRAS[spec.id] || KIND_EXTRAS[spec.kind])?.({ g: shell, box, paint, accent, dark, spec, wheel });
  Object.assign(g.userData, shell.userData); // (Frank's spinning blades)

  // Soft blob shadow
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 20),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.set(0.62 * (d.shadow || 1), d.shadow || 1, 1);
  shadow.position.y = 0.2;
  shell.add(shadow);

  if (tow && spec.id === 'mack') { // hitch up Lightning's trailer; it swings on the plate behind the cab
    const trailer = makeTrailer(TEAM.lightning);
    const hitch = new THREE.Group();
    hitch.position.z = -2.6;
    hitch.add(trailer);
    g.add(hitch);
    g.userData.hitch = hitch;
    wheels.push(...trailer.userData.wheels);
  }
  return g;
}

// Each frame, for a truck pulling a trailer: the trailer swings out as the cab turns and is pulled straight again
// as it rolls along. turn: how fast the cab is turning (radians a second); speed: how fast it is going.
export function towStep(car, turn, speed, dt) {
  const hitch = car.userData.hitch;
  if (!hitch) return;
  const a = hitch.rotation.y - (turn + (Math.abs(speed) / 8) * Math.sin(hitch.rotation.y)) * dt;
  hitch.rotation.y = Math.max(-0.6, Math.min(0.6, a));
}

// ---------- Race team trailers ----------
// The paint job of each team's trailer. The same trailers stand at the speedways, where you can go inside (trailers.js).
export const TEAM = {
  lightning: { color: 0xd81e1e, accent: 0xffd21f, number: '95', name: 'Lightning McQueen', art: 'bolt' },
  king: { color: 0x2aa7e0, accent: 0xffd21f, number: '43', name: 'The King', art: 'crown' },
  chick: { color: 0x3aa845, accent: 0xffe24a, number: '86', name: 'Chick Hicks', art: 'stripes' },
  mater: { color: 0x8a5a2b, accent: 0x5fb4a8, number: '', name: 'Mater', art: 'hook' },
  storm: { color: 0x1b1c24, accent: 0x2b6cff, number: '20', name: 'Jackson Storm', art: 'slash' },
  cruz: { color: 0xffc917, accent: 0x1565d8, number: '51', name: 'Cruz Ramirez', art: 'wave' },
  francesco: { color: 0xf5f0e6, accent: 0xd81e1e, number: '1', name: 'Francesco', art: 'flag' },
};

// The picture on the side of a trailer, drawn rear (x = 0) to front (x = w). dir mirrors it for the other side.
function trailerTex(team, dir) {
  return canvasTex(1024, 320, (c, w, h) => {
    const X = (x) => (dir > 0 ? x : w - x);
    const a = css(team.accent);
    const poly = (pts, fill) => {
      c.fillStyle = fill;
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), y) : c.moveTo(X(x), y)));
      c.closePath();
      c.fill();
    };
    if (team.art === 'bolt') { // a big lightning bolt, nose to tail
      poly([[60, 250], [470, 120], [420, 190], [800, 90], [740, 165], [1000, 110], [640, 270], [700, 200], [330, 290], [390, 215]], '#ff8a1f');
      poly([[110, 240], [450, 140], [405, 200], [770, 110], [715, 175], [930, 130], [650, 250], [705, 190], [350, 272], [405, 205]], a);
    }
    if (team.art === 'crown') { poly([[0, 250], [w, 250], [w, 290], [0, 290]], a); poly([[0, 30], [w, 30], [w, 44], [0, 44]], '#ffffff'); }
    if (team.art === 'stripes') { poly([[0, 230], [w, 180], [w, 220], [0, 280]], a); poly([[0, 292], [w, 232], [w, 248], [0, 310]], '#ffffff'); }
    if (team.art === 'hook') { c.fillStyle = '#5e3716'; [[120, 90, 46], [330, 250, 36], [560, 70, 30], [760, 240, 50], [930, 80, 34]].forEach(([x, y, r]) => { c.beginPath(); c.arc(X(x), y, r, 0, Math.PI * 2); c.fill(); }); poly([[0, 270], [w, 270], [w, 296], [0, 296]], a); }
    if (team.art === 'slash') { poly([[560, 320], [760, 0], [860, 0], [660, 320]], a); poly([[700, 320], [900, 0], [940, 0], [740, 320]], '#8fa3bd'); poly([[0, 280], [560, 280], [545, 304], [0, 304]], a); }
    if (team.art === 'wave') { c.strokeStyle = a; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.moveTo(X(40), 250); c.bezierCurveTo(X(330), 20, X(650), 330, X(984), 90); c.stroke(); }
    if (team.art === 'flag') { poly([[0, 0], [w, 0], [w, 36], [0, 36]], '#1f9a4a'); poly([[0, 284], [w, 284], [w, 320], [0, 320]], a); }
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    const dark = team.color > 0x808080 && team.art !== 'bolt' ? '#1c2030' : '#111';
    if (team.number) {
      c.font = 'italic 900 190px Arial Black, Arial, sans-serif';
      c.lineWidth = 22; c.strokeStyle = dark; c.strokeText(team.number, X(215), 150);
      c.fillStyle = team.art === 'bolt' ? '#fff' : a; c.fillText(team.number, X(215), 150);
    }
    c.font = 'italic 900 84px Arial Black, Arial, sans-serif';
    const tx = team.number ? 660 : 512;
    c.lineWidth = 16; c.strokeStyle = dark; c.strokeText(team.name, X(tx), 70, 600);
    c.fillStyle = '#fff'; c.fillText(team.name, X(tx), 70, 600);
  });
}

// A race team's trailer. The hitch pin is at the origin and the trailer stretches back along -Z; userData.rear is where
// its back doors are. open: parked with its legs down, the back doors wide open, a ramp down and the lights on inside.
export function makeTrailer(team, { open = false, len = 11 } = {}) {
  const g = new THREE.Group();
  const W = 2.9;
  const H = 3.3;
  const Y = 1.45; // how high the floor is
  const rear = 0.6 - len;
  const mid = 0.6 - len / 2;
  const paint = std(team.color, { roughness: 0.45 });
  const accent = std(team.accent, { roughness: 0.4 });
  const dark = std(0x15161a, { roughness: 0.6 });
  const chrome = std(0xdfe3ea, { metalness: 0.7, roughness: 0.25 });
  const box = (w, h, dp, mat, x, y, z) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), mat);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  box(W, H, len, paint, 0, Y + H / 2, mid);
  box(W + 0.06, 0.16, len + 0.06, chrome, 0, Y + 0.08, mid); // bright rails along the bottom and the top
  box(W + 0.06, 0.12, len + 0.06, chrome, 0, Y + H - 0.06, mid);
  box(1.0, 0.3, len - 1.6, dark, 0, Y - 0.15, mid - 0.4); // frame underneath
  for (const s of [-1, 1]) {
    const art = new THREE.Mesh(new THREE.PlaneGeometry(len - 0.3, H - 0.4), new THREE.MeshBasicMaterial({ map: trailerTex(team, -s), transparent: true }));
    art.position.set(s * (W / 2 + 0.008), Y + H / 2, mid);
    art.rotation.y = (s * Math.PI) / 2;
    g.add(art);
    box(0.3, 0.9, 0.06, dark, s * 1.2, 0.85, rear - 0.25); // mud flaps
    box(0.5, 0.22, 0.06, std(0xff3b30, { emissive: 0xaa1010, emissiveIntensity: 0.6 }), s * 1.05, Y - 0.2, rear - 0.02); // tail lights
  }
  box(W, 0.18, 0.18, chrome, 0, Y - 0.3, rear + 0.05); // back bumper
  const tyre = new THREE.CylinderGeometry(0.66, 0.66, 0.5, 18);
  tyre.rotateZ(Math.PI / 2);
  const hub = new THREE.CylinderGeometry(0.33, 0.33, 0.54, 10);
  hub.rotateZ(Math.PI / 2);
  const wheels = [];
  for (const z of [rear + 1.3, rear + 2.75]) for (const s of [-1, 1]) {
    const w = new THREE.Mesh(tyre, dark);
    w.position.set(s * 1.2, 0.66, z);
    w.add(new THREE.Mesh(hub, chrome));
    g.add(w);
    wheels.push(w);
  }
  if (open) {
    for (const s of [-1, 1]) {
      box(0.16, Y, 0.16, chrome, s * 1.0, Y / 2, -0.9); // legs
      box(0.5, 0.08, 0.5, dark, s * 1.0, 0.04, -0.9);
      const door = box(0.1, H - 0.2, W / 2, paint, s * (W / 2 + 0.55), Y + H / 2, rear - 0.5); // back doors, swung right round
      door.rotation.y = s * 0.75;
    }
    const inside = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.3, H - 0.3), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })); // lights on inside
    inside.rotation.y = Math.PI;
    inside.position.set(0, Y + H / 2, rear - 0.02);
    g.add(inside);
    g.userData.glow = inside.material;
    const ramp = box(W - 0.4, 0.14, 4.6, chrome, 0, Y / 2, rear - 2.2); // the ramp up to the door
    ramp.rotation.x = -Math.atan2(Y, 4.4);
    box(W - 1.2, 0.02, 4.4, accent, 0, Y / 2 + 0.085, rear - 2.2).rotation.x = ramp.rotation.x;
  } else box(W - 0.2, H - 0.3, 0.06, std(0xe9edf2, { roughness: 0.4 }), 0, Y + H / 2, rear - 0.02); // closed back doors
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.2, len + 1.2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, 0.2, mid);
  if (!open) g.add(shadow); // parked ones cast a real shadow instead
  Object.assign(g.userData, { wheels, rear });
  return g;
}
