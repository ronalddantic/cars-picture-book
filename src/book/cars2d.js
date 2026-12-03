import { MORE } from '../roster.js';

// Side-view cartoon characters. Each has its own body shape, markings and face.
// Everything is drawn facing right, with (0,0) on the ground under the middle of the car.

// Cars the player can pick on the cover.
export const CARS = [
  { id: 'lightning', name: 'Lightning McQueen', color: '#e0342b', accent: '#ffd21f', number: '95', eyes: '#2b7fd9' },
  { id: 'storm', name: 'Jackson Storm', color: '#262833', accent: '#ffffff', number: '20', eyes: '#8fa3bd' },
  { id: 'cruz', name: 'Cruz Ramirez', color: '#ffc917', accent: '#ffffff', number: '51', eyes: '#7a4a1e' },
  { id: 'king', name: 'The King', color: '#2aa7e0', accent: '#ffffff', number: '43', eyes: '#2b5fa8' },
  { id: 'chick', name: 'Chick Hicks', color: '#3aa845', accent: '#ffe24a', number: '86', eyes: '#3d8a8a' },
  { id: 'manny', name: 'Manny Flywheel', color: '#7a3fc9', accent: '#ffffff', number: '68', eyes: '#4c9a3a' },
  { id: 'bobby', name: 'Bobby Roadtesta', color: '#2b2e3a', accent: '#2fd4ff', number: '67', eyes: '#2b7fd9' },
  { id: 'francesco', name: 'Francesco Bernoulli', color: '#e0342b', accent: '#ffd21f', number: '1', eyes: '#7a4a1e' },
  { id: 'mater', name: 'Mater', color: '#a06a3a', accent: '#5fb4a8', number: '', eyes: '#4c9a3a' },
  { id: 'sally', name: 'Sally', color: '#8cc4ee', accent: '#ffffff', number: '', eyes: '#2b7fd9' },
];

// Friends who live on the pages and cheer in the games.
export const FOLK = {
  luigi: { id: 'luigi', name: 'Luigi', color: '#f4d03f', eyes: '#7a4a1e' },
  guido: { id: 'guido', name: 'Guido', color: '#5aa7e0', eyes: '#7a4a1e' },
  flo: { id: 'flo', name: 'Flo', color: '#7fd8c8', eyes: '#4c9a3a' },
  ramone: { id: 'ramone', name: 'Ramone', color: '#8a4fd1', eyes: '#7a4a1e' },
  fillmore: { id: 'fillmore', name: 'Fillmore', color: '#a6dcae', eyes: '#2b7fd9' },
  sarge: { id: 'sarge', name: 'Sarge', color: '#6b7f3a', eyes: '#7a4a1e' },
  fritter: { id: 'fritter', name: 'Miss Fritter', color: '#f2b21f', eyes: '#7a4a1e' },
  doc: { id: 'doc', name: 'Doc Hudson', color: '#1f3a7a', accent: '#ffd21f', number: '51', eyes: '#2b7fd9' },
};
// Everyone you can pick on the cover.
export const PLAYABLE = [...CARS, ...Object.values(FOLK), ...MORE];
export const byId = (id) => CARS.find((c) => c.id === id) || FOLK[id] || MORE.find((c) => c.id === id);

const INK = '#4a2a1a';
const ST = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const wing = (x, top, w, fill, post = -64) => `<path d="M${x + w / 2 + 4},${post} V${top + 10}" fill="none" ${ST}/><rect x="${x}" y="${top}" width="${w}" height="12" rx="5" fill="${fill}" ${ST}/>`;

// body: outline · glass: windshield (holds the eyes) · side: side window · eyes: [farX, farY, nearX, nearY]
// deco: markings clipped to the body · back: parts behind the body · over: parts on top
const SHAPES = {
  lightning: {
    body: 'M-124,-30 Q-130,-58 -104,-64 L-62,-70 Q-36,-104 6,-104 Q46,-102 72,-70 Q102,-66 116,-56 Q128,-48 124,-30Z',
    rim: '#e0342b',
    back: (s) => `<path d="M-120,-60 L-136,-80 L-96,-66Z" fill="${s.color}" ${ST}/>`,
    deco: () => '<path d="M-130,-58 L-52,-63 L-66,-53 L12,-59 L-2,-49 L80,-53 L-16,-37 L-4,-46 L-78,-42 L-64,-50 L-130,-46Z" fill="#ffd21f" stroke="#ff8a1f" stroke-width="2.5" stroke-linejoin="round"/>',
  },
  storm: {
    body: 'M-124,-30 L-128,-54 L-104,-64 L-60,-68 L-30,-98 L20,-98 L74,-68 L112,-60 L128,-46 L124,-30Z',
    glass: 'M2,-93 H20 L68,-67 H2Z', side: 'M-48,-68 L-26,-93 H-6 V-68Z', eyes: [20, -78, 43, -76], er: 9.5,
    mood: 'angry', rim: '#3d7bff',
    back: (s) => `<path d="M-124,-56 L-138,-68 L-102,-64Z" fill="${s.color}" ${ST}/>`,
    deco: () => '<path d="M-84,-60 L52,-60 L30,-42 L-106,-42Z" fill="#3d7bff"/><path d="M-130,-40 L130,-52" stroke="#8fa3bd" stroke-width="2.5"/>',
  },
  cruz: {
    body: 'M-122,-30 Q-130,-60 -100,-66 Q-70,-70 -58,-74 Q-30,-106 10,-106 Q50,-104 76,-72 Q106,-68 118,-56 Q130,-46 124,-30Z',
    glass: 'M4,-100 Q46,-98 72,-68 H4Z', side: 'M-48,-70 Q-32,-98 -4,-100 V-70Z', eyes: [22, -82, 47, -80],
    lashes: true, rim: '#3a4258',
    back: (s) => `<path d="M-116,-62 L-130,-82 L-94,-68Z" fill="${s.color}" ${ST}/>`,
    deco: () => '<path d="M-134,-46 Q-40,-68 128,-42 V-33 Q-40,-55 -134,-36Z" fill="#1565d8"/>',
  },
  king: {
    body: 'M-130,-30 L-134,-58 L-72,-66 Q-46,-100 0,-100 Q36,-98 60,-68 L112,-60 Q138,-52 140,-36 L136,-30Z',
    glass: 'M-4,-94 Q32,-92 56,-66 H-4Z', side: 'M-56,-68 Q-40,-92 -12,-94 V-68Z', eyes: [14, -78, 37, -76], er: 10,
    mouth: [118, -43], wheels: [[-80, 23], [80, 23]], lamp: false,
    back: (s) => wing(-142, -138, 56, s.color, -60) + `<path d="M-100,-62 V-128" fill="none" ${ST}/>`,
    deco: () => '<path d="M-140,-50 H140" stroke="#fff" stroke-width="7"/><path d="M-140,-41 H140" stroke="#ffd21f" stroke-width="3"/>',
    over: () => `<path d="M106,-51 Q120,-58 136,-48" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`,
  },
  chick: {
    body: 'M-124,-30 L-128,-60 L-68,-66 L-46,-100 L22,-100 L64,-68 L114,-62 L128,-48 L124,-30Z',
    glass: 'M0,-94 H20 L58,-67 H0Z', side: 'M-52,-68 L-36,-94 H-8 V-68Z', eyes: [16, -79, 38, -77], er: 9.5,
    mood: 'angry', rim: '#ffe24a',
    back: (s) => wing(-136, -96, 46, s.accent),
    deco: () => '<rect x="-112" y="-58" width="26" height="12" rx="3" fill="#ffe24a"/><rect x="-80" y="-58" width="20" height="12" rx="3" fill="#fff"/><rect x="36" y="-58" width="24" height="11" rx="3" fill="#e0483e"/><rect x="66" y="-56" width="20" height="10" rx="3" fill="#fff"/><rect x="40" y="-42" width="30" height="9" rx="3" fill="#ffe24a"/>',
    over: () => `<path d="M94,-53 Q110,-63 127,-51" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`,
  },
  francesco: {
    body: 'M-120,-30 L-104,-58 L-46,-64 Q-26,-92 12,-92 Q36,-90 50,-64 L116,-46 Q132,-42 128,-30Z',
    glass: 'M6,-87 Q30,-85 44,-64 H6Z', side: 'M-36,-64 Q-24,-87 0,-87 V-64Z', eyes: [17, -74, 35, -73], er: 8.5,
    mouth: [98, -40], wheels: [[-76, 26], [86, 26]], open: true, lamp: false, rim: '#ffd21f',
    back: (s) => wing(-138, -106, 52, s.color, -58) + `<rect x="100" y="-30" width="48" height="10" rx="5" fill="#3aa845" ${ST}/>`,
    deco: () => '<rect x="0" y="-130" width="40" height="130" fill="#fff"/><rect x="40" y="-130" width="130" height="130" fill="#3aa845"/>',
  },
  mater: {
    body: 'M-124,-30 V-60 L-40,-64 V-108 Q-38,-118 -26,-118 H26 Q38,-116 44,-100 L54,-72 L100,-68 Q124,-62 126,-42 L124,-30Z',
    glass: 'M-2,-110 H24 Q32,-108 36,-98 L46,-72 H-2Z', side: 'M-32,-110 H-10 V-72 H-32Z', eyes: [11, -91, 31, -89], er: 10,
    mouth: [102, -46], rim: '#c9b8a0', teeth: true,
    back: () => `<path d="M-74,-62 L-120,-132 V-98" fill="none" ${ST}/><path d="M-120,-98 a9,9 0 1 0 9,9" fill="none" ${ST} stroke-width="4"/>`,
    deco: (s) => `<path d="M-40,-64 H20 V-30 H-40Z" fill="${s.accent}" opacity=".85"/><circle cx="-90" cy="-40" r="12" fill="#7a4a22"/><circle cx="-62" cy="-56" r="7" fill="#7a4a22"/><circle cx="76" cy="-44" r="10" fill="#7a4a22"/><circle cx="-12" cy="-104" r="8" fill="#7a4a22"/><circle cx="4" cy="-42" r="6" fill="#7a4a22"/>`,
  },
  sally: {
    body: 'M-122,-30 Q-130,-54 -110,-62 Q-62,-104 -8,-104 Q40,-102 66,-72 Q100,-68 116,-56 Q128,-46 124,-30Z',
    glass: 'M-2,-98 Q40,-96 64,-68 H-2Z', side: 'M-70,-68 Q-44,-96 -10,-98 V-68Z', eyes: [16, -81, 40, -79],
    lashes: true,
    deco: () => '<path d="M-112,-52 q10,-10 20,0 q-12,-2 -8,8 q6,-8 16,-4" fill="none" stroke="#4f86b8" stroke-width="2.5" stroke-linecap="round"/><path d="M-70,-40 H104" stroke="#fff" stroke-width="3" opacity=".7"/>',
  },

  luigi: {
    body: 'M-82,-26 Q-90,-58 -70,-68 Q-54,-116 -4,-116 Q40,-114 54,-74 Q80,-70 84,-48 V-26Z',
    glass: 'M-6,-108 Q34,-106 46,-74 H-6Z', side: 'M-52,-74 Q-44,-104 -14,-108 V-74Z', eyes: [8, -90, 29, -88], er: 10,
    mouth: [66, -44], wheels: [[-50, 18], [52, 18]], lamp: [78, -58], shadow: 86,
  },
  guido: {
    body: 'M-44,-16 V-66 Q-44,-84 -28,-84 H10 Q28,-82 32,-62 L38,-16Z',
    glass: 'M-16,-78 H10 Q22,-76 26,-56 H-16Z', side: 'M-38,-70 H-24 V-56 H-38Z', eyes: [-3, -66, 13, -65], er: 7.5,
    mouth: [24, -36], wheels: [[-28, 12], [22, 12]], lamp: false, shadow: 62,
    back: () => `<path d="M46,-98 V-8 M46,-20 H80 M46,-40 H80 M34,-50 H46" fill="none" ${ST}/>`,
  },
  flo: {
    body: 'M-128,-30 L-138,-90 L-110,-66 L-60,-68 Q-36,-102 6,-102 Q42,-100 62,-70 L112,-62 Q132,-54 130,-30Z',
    glass: 'M0,-96 Q38,-94 58,-68 H0Z', side: 'M-52,-68 Q-36,-94 -8,-96 V-68Z', eyes: [16, -80, 38, -78], er: 10,
    lashes: true, white: true, mouth: [108, -44],
    deco: () => '<path d="M-130,-48 H130" stroke="#fff" stroke-width="5"/><path d="M-140,-92 L-110,-66 L-124,-60Z" fill="#f2708f"/>',
  },
  ramone: {
    body: 'M-130,-24 L-134,-54 L-72,-60 Q-50,-92 -6,-92 Q30,-90 50,-64 L116,-58 Q134,-50 132,-24Z',
    glass: 'M-10,-86 Q26,-84 44,-62 H-10Z', side: 'M-60,-62 Q-46,-84 -18,-86 V-62Z', eyes: [5, -73, 26, -72], er: 9,
    mouth: [110, -40], wheels: [[-80, 19], [80, 19]], white: true, lamp: [122, -50],
    deco: () => '<path d="M136,-56 Q92,-62 56,-50 Q86,-50 34,-42 Q84,-40 14,-32 Q90,-28 136,-28Z" fill="#ff8f3f"/><path d="M136,-50 Q104,-54 82,-46 Q102,-44 66,-38 Q104,-34 136,-34Z" fill="#ffd21f"/>',
  },
  fillmore: {
    body: 'M-108,-28 L-110,-120 Q-108,-136 -92,-136 H66 Q94,-132 102,-92 L108,-28Z',
    glass: 'M38,-128 H64 Q86,-124 94,-92 H38Z', side: 'M-96,-126 H-58 V-96 H-96Z M-48,-126 H-10 V-96 H-48Z M0,-126 H28 V-96 H0Z',
    eyes: [54, -110, 76, -107], er: 9.5, mood: 'sleepy', mouth: [94, -52], wheels: [[-64, 21], [62, 21]], lamp: [100, -74],
    deco: () => '<path d="M-112,-80 Q-60,-66 0,-80 T112,-80 V-66 Q60,-52 0,-66 T-112,-66Z" fill="#fff" opacity=".8"/><circle cx="-76" cy="-50" r="9" fill="#f2708f"/><circle cx="-76" cy="-50" r="4" fill="#ffd21f"/><circle cx="-20" cy="-46" r="9" fill="#ffb03a"/><circle cx="-20" cy="-46" r="4" fill="#fff"/><circle cx="30" cy="-50" r="8" fill="#8a4fd1"/><circle cx="30" cy="-50" r="3.5" fill="#ffd21f"/>',
  },
  sarge: {
    body: 'M-104,-28 V-72 L-34,-74 V-112 H24 L34,-74 L96,-70 L106,-52 L104,-28Z',
    glass: 'M-10,-106 H22 L31,-76 H-10Z', side: 'M-28,-106 H-17 V-76 H-28Z', eyes: [1, -91, 18, -90], er: 8,
    mood: 'angry', mouth: [88, -46], wheels: [[-62, 22], [62, 22]], rim: '#4d5c2a', lamp: [98, -62],
    deco: () => '<path d="M-70,-66 l4,10 h11 l-9,7 l4,11 l-10,-7 l-10,7 l4,-11 l-9,-7 h11Z" fill="#fff"/>',
  },
  fritter: { // school bus with horns
    body: 'M-126,-28 L-128,-124 Q-126,-138 -112,-138 H70 Q78,-136 82,-124 L88,-84 L120,-78 Q130,-74 130,-60 V-28Z',
    glass: 'M30,-128 H68 Q74,-126 76,-118 L82,-86 H30Z', side: 'M-112,-126 H-78 V-98 H-112Z M-68,-126 H-34 V-98 H-68Z M-24,-126 H18 V-98 H-24Z',
    eyes: [46, -108, 66, -106], er: 9.5, mood: 'angry', teeth: true, mouth: [108, -52], wheels: [[-78, 24], [80, 24]], lamp: [122, -66], shadow: 132, rim: '#8a8296',
    back: () => `<path d="M34,-138 Q28,-172 2,-180 Q16,-162 12,-138Z" fill="#f5f0e6" ${ST}/><path d="M60,-138 Q70,-170 96,-174 Q82,-158 84,-134Z" fill="#f5f0e6" ${ST}/><rect x="-116" y="-176" width="12" height="42" rx="4" fill="#3a3340" ${ST}/>`,
    deco: () => '<path d="M-130,-76 H92 M-130,-62 H132" stroke="#2f2a36" stroke-width="5"/>',
    over: () => `<path d="M-64,-58 l8,-8 h12 l8,8 v12 l-8,8 h-12 l-8,-8Z" fill="#e0342b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  },
};
SHAPES.doc = { // 1951 Hudson Hornet: long, low and round, with a fastback roof and chrome trim
  body: 'M-134,-28 Q-142,-48 -124,-56 Q-74,-96 -16,-100 Q28,-100 52,-70 Q98,-68 120,-58 Q138,-50 134,-28Z',
  glass: 'M-6,-94 Q28,-93 48,-68 H-6Z', side: 'M-82,-68 Q-52,-91 -14,-94 V-68Z', eyes: [11, -79, 33, -77], er: 10,
  mouth: [112, -43], wheels: [[-84, 22], [82, 22]], lamp: [125, -55], shadow: 134, rim: '#d9dde6',
  deco: () => '<path d="M-140,-47 Q0,-56 140,-45" fill="none" stroke="#d9dde6" stroke-width="4"/><path d="M-140,-33 H140" stroke="#d9dde6" stroke-width="3"/>',
  over: () => `<path d="M-48,-91 V-68" fill="none" stroke="${INK}" stroke-width="4"/><path d="M108,-36 Q126,-40 138,-33" fill="none" stroke="#d9dde6" stroke-width="7" stroke-linecap="round"/><path d="M-140,-34 Q-134,-40 -124,-38" fill="none" stroke="#d9dde6" stroke-width="7" stroke-linecap="round"/>`,
};
// Classic stock cars: boxy body, flat roof and a spoiler on the back.
const STOCK = {
  body: 'M-126,-30 L-130,-60 L-70,-66 L-48,-100 L24,-100 L66,-68 L116,-62 L130,-48 L126,-30Z',
  glass: 'M0,-94 H22 L60,-67 H0Z', side: 'M-54,-68 L-38,-94 H-8 V-68Z', eyes: [16, -79, 39, -77], er: 9.5,
};
SHAPES.manny = { // N2O Cola: purple with green pinstripes
  ...STOCK, rim: '#7ee03a',
  back: (s) => wing(-138, -92, 44, s.color),
  deco: () => '<path d="M-140,-56 H140" stroke="#7ee03a" stroke-width="4"/><path d="M-140,-40 L140,-46" stroke="#7ee03a" stroke-width="5"/><path d="M-140,-34 L140,-40" stroke="#fff" stroke-width="2.5"/><rect x="40" y="-58" width="34" height="11" rx="3" fill="#7ee03a"/>',
};
SHAPES.bobby = { // Carbon Cyber: dark carbon with electric blue flashes
  ...STOCK, rim: '#2fd4ff',
  back: (s) => wing(-138, -92, 44, s.accent),
  deco: () => '<path d="M34,-34 L70,-66 H86 L50,-34Z" fill="#2fd4ff"/><path d="M60,-34 L96,-66 H104 L68,-34Z" fill="#8fa3bd"/><path d="M-140,-38 H140" stroke="#2fd4ff" stroke-width="4"/>',
};
// Roster cars (see ../roster.js) are drawn from a body style ("kind") and a simple livery in their second colour.
const LIVERY = {
  stripe: (s) => `<path d="M-150,-44 H150" stroke="${s.accent}" stroke-width="8"/><path d="M-150,-36 H150" stroke="${s.c3 || '#fff'}" stroke-width="2.5"/>`,
  flash: (s) => `<path d="M30,-34 L66,-68 H86 L50,-34Z" fill="${s.accent}"/><path d="M60,-34 L96,-68 H104 L68,-34Z" fill="${s.c3 || '#fff'}"/><path d="M-150,-38 H40" stroke="${s.accent}" stroke-width="5"/>`,
  split: (s) => `<path d="M-150,-150 H-40 L-70,0 H-150Z" fill="${s.accent}"/>`,
  band: (s) => `<rect x="-150" y="-50" width="300" height="60" fill="${s.accent}"/>`,
  flag: (s) => `<path d="M-150,-48 H150" stroke="${s.accent}" stroke-width="6"/><path d="M-150,-41 H150" stroke="${s.c3 || '#fff'}" stroke-width="6"/>`,
  plain: () => '',
};
const deco = (s) => (LIVERY[s.livery] || LIVERY.plain)(s);
const only = (sh, ...keys) => Object.fromEntries(keys.filter((k) => k in sh).map((k) => [k, sh[k]]));
const BASE = ['body', 'glass', 'side', 'eyes', 'er', 'mouth', 'wheels', 'lamp', 'shadow', 'open', 'white'];
const KINDS = {
  stock: { ...STOCK, back: (s) => wing(-138, -92, 44, s.color) },
  nextgen: { ...only(SHAPES.storm, ...BASE), back: (s) => `<path d="M-124,-56 L-138,-68 L-102,-64Z" fill="${s.accent}" ${ST}/>` },
  gt: { ...only(SHAPES.lightning, ...BASE), back: (s) => `<path d="M-120,-60 L-136,-80 L-96,-66Z" fill="${s.color}" ${ST}/>` },
  formula: { ...only(SHAPES.francesco, ...BASE), back: (s) => wing(-138, -106, 52, s.accent, -58) + `<rect x="100" y="-30" width="48" height="10" rx="5" fill="${s.accent}" ${ST}/>` },
  sedan: only(SHAPES.doc, ...BASE),
  coupe: { ...only(SHAPES.sally, ...BASE), lashes: false },
  small: only(SHAPES.luigi, ...BASE),
  suv: only(SHAPES.sarge, ...BASE),
  big: only(SHAPES.fritter, ...BASE),
};
for (const k in KINDS) KINDS[k].deco = deco;
const shapeOf = (s) => SHAPES[s.id] || KINDS[s.kind] || SHAPES.lightning;

const STD = { glass: 'M2,-98 Q44,-96 70,-66 H2Z', side: 'M-50,-68 Q-34,-96 -6,-98 V-68Z', eyes: [20, -80, 45, -78], er: 10.5, mouth: [104, -44], wheels: [[-74, 23], [76, 23]], lamp: [117, -58], shadow: 126 };

let uid = 0;

// A colouring-book version of a car: every part is white until it is painted.
// Each part is filled from a CSS variable (--p-body, --p-roof, ...) that the colouring game sets on the <svg>.
export function colorSVG(s) {
  const sh = { ...STD, ...shapeOf(s) };
  const id = 'k' + uid++;
  const part = (name) => `class="part" data-part="${name}" fill="var(--p-${name}, #fff)"`;
  const zone = (name, y, h) => `<rect x="-170" y="${y}" width="340" height="${h}" clip-path="url(#${id}b)" ${part(name)} stroke="${INK}" stroke-width="3"/>`;
  const [x1, y1, x2, y2] = sh.eyes;
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${s.eyes}"/><circle cx="${x + 1.5}" cy="${y}" r="${r * 0.52}" fill="#111"/><circle cx="${x + 4.5}" cy="${y - 3.5}" r="${r * 0.24}" fill="#fff"/>`;
  const back = sh.back ? sh.back({ ...s, color: 'var(--p-wing, #fff)', accent: 'var(--p-wing, #fff)' }) : '';
  const [mx, my] = sh.mouth;
  return `${back.includes('--p-wing') ? `<g class="part" data-part="wing">${back}</g>` : back}
    <clipPath id="${id}b"><path d="${sh.body}"/></clipPath>
    <clipPath id="${id}g"><path d="${sh.glass}"/></clipPath>
    <path d="${sh.body}" ${part('body')}/>
    ${zone('roof', -220, 154)}${zone('stripe', -56, 12)}${zone('skirt', -36, 60)}
    <path d="${sh.body}" fill="none" ${ST} pointer-events="none"/>
    <path d="${sh.side}" fill-rule="evenodd" ${part('window')} ${ST} stroke-width="4"/>
    <g pointer-events="none"><path d="${sh.glass}" fill="#fff"/><g clip-path="url(#${id}g)">${eye(x1, y1, sh.er * 0.94)}${eye(x2, y2, sh.er)}</g>
      <path d="${sh.glass}" fill="none" ${ST} stroke-width="4"/>
      <path d="M${mx - 13},${my - 2} q13,12 26,0" fill="none" ${ST} stroke-width="4"/></g>
    ${sh.wheels.map(([x, wr], i) => `<g transform="translate(${x},${-wr})"><circle r="${wr}" ${part('tire' + i)} ${ST}/><circle r="${wr * 0.5}" ${part('rim' + i)} stroke="${INK}" stroke-width="3"/></g>`).join('')}`;
}

// Options on the spec: plain (no markings, used by the paint game).
export function carSVG(s) {
  const sh = { ...STD, ...shapeOf(s) };
  const id = 'k' + uid++;
  const [x1, y1, x2, y2] = sh.eyes;
  const r = sh.er;
  const mood = s.mood || sh.mood || (s.lid === 'angry' ? 'angry' : 'happy');

  const eye = (x, y, rr) => `<circle cx="${x}" cy="${y}" r="${rr}" fill="${s.eyes}"/><g class="pup"><circle cx="${x + 1.5}" cy="${y}" r="${rr * 0.52}" fill="#111"/><circle cx="${x + 4.5}" cy="${y - 3.5}" r="${rr * 0.24}" fill="#fff"/></g>`;
  const top = Math.min(y1, y2) - r;
  let lid = `<rect x="-140" y="-160" width="300" height="${160 + top + r * 0.12}" fill="${s.color}"/>`;
  if (mood === 'angry') lid = `<path d="M-140,-160 H160 V${y2 - r * 0.15} L${x1 - r},${y1 - r * 0.95} H-140Z" fill="${s.color}"/>`;
  if (mood === 'sleepy') lid = `<rect x="-140" y="-160" width="300" height="${160 + Math.min(y1, y2) - 1}" fill="${s.color}"/>`;
  const blink = `<rect class="blink" x="-140" y="-160" width="300" height="${160 + Math.max(y1, y2) + r + 3}" fill="${s.color}" style="animation-delay:-${(uid * 1.3) % 5}s"/>`;
  const lashes = sh.lashes || s.lid === 'lash' ? `<path d="M${x2 + 3},${y2 - r - 2} l5,-8 M${x2 + 9},${y2 - r + 2} l8,-6" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : '';

  const [mx, my] = sh.mouth;
  const smile = mood === 'angry' ? `M${mx - 12},${my + 1} Q${mx + 2},${my + 5} ${mx + 14},${my - 6}` : `M${mx - 14},${my - 4} Q${mx},${my + 10} ${mx + 14},${my - 6}`;
  const teeth = sh.teeth ? `<rect x="${mx - 5}" y="${my - 1}" width="8" height="11" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="${mx + 4}" y="${my - 2}" width="8" height="11" fill="#fff" stroke="${INK}" stroke-width="2"/>` : '';
  const mouth = `<path class="ms" d="${smile}" fill="none" ${ST} stroke-width="4"/>
    <g class="mo"><path d="M${mx - 15},${my - 6} Q${mx},${my + 20} ${mx + 15},${my - 8}Z" fill="#7a1f2a" ${ST} stroke-width="4"/><path d="M${mx - 6},${my + 4} Q${mx},${my + 9} ${mx + 6},${my + 3}" fill="none" stroke="#f2708f" stroke-width="4" stroke-linecap="round"/></g>${teeth}`;

  const arches = sh.open ? '' : sh.wheels.map(([x, wr]) => `<circle cx="${x}" cy="${-wr}" r="${wr + 5}" fill="#2a2530"/>`).join('');
  const wheel = ([x, wr]) => `<g transform="translate(${x},${-wr})"><g class="spin">
    <circle r="${wr}" fill="#2f2a36" ${ST}/>${sh.white ? `<circle r="${wr * 0.74}" fill="#fff"/>` : ''}
    <circle r="${wr * 0.5}" fill="${sh.rim || '#e6e6ee'}" stroke="${INK}" stroke-width="3"/>
    <path d="M0,${-wr * 0.42}V${wr * 0.42}M${-wr * 0.42},0H${wr * 0.42}" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/></g></g>`;
  const number = s.number
    ? `<g transform="translate(${sh.num || -26},-36)"><g class="num"><text class="t" text-anchor="middle" font-size="30" fill="${s.accent}" stroke="${INK}" stroke-width="1.6" paint-order="stroke">${s.number}</text></g></g>`
    : '';
  const lamp = sh.lamp ? `<circle cx="${sh.lamp[0]}" cy="${sh.lamp[1]}" r="5" fill="#fff6c9" stroke="${INK}" stroke-width="2.5"/>` : '';
  const beamX = Math.max(...sh.wheels.map((w) => w[0])) + 46;

  return `<g class="hopper">
    <ellipse cx="0" cy="1" rx="${sh.shadow}" ry="8" fill="#000" opacity=".16"/>
    <path class="night-only" d="M${beamX},-44 L${beamX + 250},-96 V6Z" fill="#ffe27a" fill-opacity=".32"/>
    <g class="body">
      <clipPath id="${id}b"><path d="${sh.body}"/></clipPath>
      <clipPath id="${id}g"><path d="${sh.glass}"/></clipPath>
      <clipPath id="${id}u"><rect x="-170" y="-46" width="340" height="60"/></clipPath>
      ${sh.back ? sh.back(s) : ''}
      <path d="${sh.body}" fill="${s.color}" ${ST}/>
      <g clip-path="url(#${id}b)">${!s.plain && sh.deco ? sh.deco(s) : ''}
        <path d="${sh.body}" fill="#000" opacity=".13" clip-path="url(#${id}u)"/>${arches}</g>
      <path d="${sh.body}" fill="none" ${ST}/>
      <path d="${sh.side}" fill="#3a4258" ${ST} stroke-width="4"/>
      <path d="${sh.glass}" fill="#fff"/>
      <g clip-path="url(#${id}g)">${eye(x1, y1, r * 0.94)}${eye(x2, y2, r)}${lid}${blink}</g>
      <path d="${sh.glass}" fill="none" ${ST} stroke-width="4"/>${lashes}
      ${number}${sh.over ? sh.over(s) : ''}${mouth}${lamp}
    </g>
    ${sh.wheels.map(wheel).join('')}
  </g>`;
}
