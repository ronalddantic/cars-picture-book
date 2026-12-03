// Side-view cartoon cars. Add a new entry to CARS to add a car to the cover.
export const CARS = [
  { id: 'lightning', name: 'Lightning McQueen', color: '#e0342b', accent: '#ffd21f', number: '95', eyes: '#2b7fd9', type: 'racer' },
  { id: 'storm', name: 'Jackson Storm', color: '#2b2d3a', accent: '#3d7bff', number: '20', eyes: '#8fa3bd', type: 'racer', angry: true },
  { id: 'cruz', name: 'Cruz Ramirez', color: '#ffc917', accent: '#1565d8', number: '51', eyes: '#7a4a1e', type: 'racer' },
  { id: 'king', name: 'The King', color: '#2aa7e0', accent: '#ffd21f', number: '43', eyes: '#2b5fa8', type: 'racer', wing: 'tall' },
  { id: 'chick', name: 'Chick Hicks', color: '#3aa845', accent: '#ffe24a', number: '86', eyes: '#3d8a8a', type: 'racer', angry: true, mustache: true },
  { id: 'francesco', name: 'Francesco Bernoulli', color: '#e0342b', accent: '#ffffff', number: '1', eyes: '#7a4a1e', type: 'formula' },
  { id: 'mater', name: 'Mater', color: '#a06a3a', accent: '#5fb4a8', number: '', eyes: '#4c9a3a', type: 'truck' },
  { id: 'sally', name: 'Sally', color: '#8cc4ee', accent: '#ffffff', number: '', eyes: '#2b7fd9', type: 'coupe' },
];

const INK = '#4a2a1a';
const ST = `stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

// Drawn facing right, with (0,0) on the ground under the middle of the car.
export function carSVG(s) {
  const truck = s.type === 'truck';
  const wheel = (x) => `<g transform="translate(${x},-24)"><g class="spin">
    <circle r="24" fill="#2f2a36" ${ST}/><circle r="10" fill="${truck ? '#c9b8a0' : '#e6e6ee'}" stroke="${INK}" stroke-width="3"/>
    <path d="M-9,0H9M0,-9V9" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></g></g>`;

  const formula = s.type === 'formula';
  let body = 'M-122,-30 Q-126,-60 -98,-64 L-58,-68 Q-34,-102 10,-102 Q46,-100 72,-66 L104,-60 Q126,-54 124,-30Z';
  let shield = 'M14,-95 Q42,-92 62,-66 H14Z';
  let side = 'M-46,-68 Q-30,-94 6,-95 V-68Z';
  let [ex, ey] = [36, -78];
  if (truck) {
    body = 'M-122,-30 V-62 H-34 V-106 H26 Q42,-104 50,-68 L100,-64 Q124,-60 124,-30Z';
    shield = 'M4,-98 H24 Q34,-96 42,-68 H4Z';
    side = 'M-26,-98 H-4 V-68 H-26Z';
    [ex, ey] = [22, -81];
  }
  if (formula) { // low open-wheel racer
    body = 'M-120,-30 L-102,-60 L-44,-64 Q-24,-92 14,-92 Q38,-90 52,-62 L116,-44 Q130,-40 126,-30Z';
    shield = 'M14,-86 Q34,-84 46,-62 H14Z';
    side = 'M-34,-64 Q-22,-86 8,-86 V-64Z';
    [ex, ey] = [28, -71];
  }

  let back = '';
  let extra = '';
  if (truck) {
    back = `<path d="M-70,-62 L-118,-128 V-96" fill="none" ${ST}/><path d="M-118,-96 a9,9 0 1 0 9,9" fill="none" ${ST} stroke-width="4"/>`;
    extra = `<rect x="100" y="-50" width="8" height="11" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="109" y="-50" width="8" height="11" fill="#fff" stroke="${INK}" stroke-width="2"/>`;
  }
  if (formula) {
    back = `<path d="M-104,-58 V-92" fill="none" ${ST}/><rect x="-136" y="-104" width="50" height="14" rx="5" fill="${s.color}" ${ST}/>
      <rect x="102" y="-32" width="40" height="10" rx="5" fill="${s.color}" ${ST}/>`;
    extra = `<path d="M-92,-46 H-58" fill="none" stroke="#3aa845" stroke-width="8" stroke-linecap="round"/><path d="M60,-46 H92" fill="none" stroke="#3aa845" stroke-width="8" stroke-linecap="round"/>
      <path d="M-50,-46 H-48 M4,-46 H50" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`;
  }
  if (s.type === 'racer') {
    const top = s.wing === 'tall' ? -122 : -98; // The King's giant wing
    back = `<path d="M-108,-64 V${top + 10}" fill="none" ${ST}/><rect x="-134" y="${top}" width="44" height="12" rx="5" fill="${s.accent}" ${ST}/>`;
    extra = `<path d="M-100,-44 H-50 M2,-44 H78" fill="none" stroke="${s.accent}" stroke-width="7" stroke-linecap="round"/>`;
  }
  const lid = s.angry ? `<path d="M14,-95 Q42,-92 54,-78 L14,-86Z" fill="${s.color}"/>` : '';
  let smile = s.angry ? 'M100,-44 L120,-46' : 'M98,-47 Q110,-37 121,-48';
  if (formula) smile = 'M94,-41 Q104,-33 115,-38';
  if (s.mustache) extra += `<path d="M96,-52 Q110,-60 123,-50" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  const lamp = formula ? '' : `<circle cx="116" cy="-56" r="5" fill="#fff6c9" stroke="${INK}" stroke-width="2.5"/>`;
  const number = s.number
    ? `<g transform="translate(-24,-36)"><g class="num"><text class="t" text-anchor="middle" font-size="30" fill="${s.accent}" stroke="${INK}" stroke-width="1.5">${s.number}</text></g></g>`
    : '';

  return `<g class="hopper">
    <ellipse cx="0" cy="1" rx="122" ry="8" fill="#000" opacity=".16"/>
    <path class="night-only" d="M124,-44 L380,-96 V6Z" fill="#ffe27a" fill-opacity=".32"/>
    <g class="body">${back}
      <path d="${body}" fill="${s.color}" ${ST}/>
      <path d="${side}" fill="#3a4258" ${ST} stroke-width="4"/>
      <path d="${shield}" fill="#fff" ${ST} stroke-width="4"/>${lid}
      <circle cx="${ex}" cy="${ey}" r="9" fill="${s.eyes}"/><circle cx="${ex + 1}" cy="${ey}" r="4.5" fill="#111"/><circle cx="${ex + 4}" cy="${ey - 3}" r="2" fill="#fff"/>
      ${extra}${number}
      <path d="${smile}" fill="none" ${ST} stroke-width="4"/>
      ${lamp}
    </g>
    ${wheel(-72)}${wheel(72)}
  </g>`;
}
