// Small SVG drawing kit for the picture book.
// Every colour goes through fill(), which gives it a CSS variable with a day and a night value.
// Write a colour as '#rrggbb' (night shade is worked out automatically) or '#day>#night'.
const pal = new Map();
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');

export function fill(spec) {
  if (!spec || spec === 'none') return 'fill:none';
  if (!pal.has(spec)) {
    const [day, night] = spec.split('>');
    pal.set(spec, { n: pal.size, day, night: night || mix(day, '#151e4d', 0.55) });
  }
  return `fill:var(--c${pal.get(spec).n})`;
}

export function paletteCSS() {
  let d = '';
  let n = '';
  for (const v of pal.values()) { d += `--c${v.n}:${v.day};`; n += `--c${v.n}:${v.night};`; }
  return `:root{${d}}body.night{${n}}`;
}

const sh = (tag, attrs, f, outlined, a = '') => `<${tag} ${outlined ? 'class="o" ' : ''}${attrs} style="${fill(f)}" ${a}/>`;

// Outlined shapes
export const rect = (x, y, w, h, f, rx = 0, a = '') => sh('rect', `x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"`, f, 1, a);
export const circ = (cx, cy, r, f, a = '') => sh('circle', `cx="${cx}" cy="${cy}" r="${r}"`, f, 1, a);
export const ell = (cx, cy, rx, ry, f, a = '') => sh('ellipse', `cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"`, f, 1, a);
export const path = (d, f, a = '') => sh('path', `d="${d}"`, f, 1, a);
// Flat shapes (no outline) for backgrounds
export const frect = (x, y, w, h, f, rx = 0, a = '') => sh('rect', `x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"`, f, 0, a);
export const fcirc = (cx, cy, r, f, a = '') => sh('circle', `cx="${cx}" cy="${cy}" r="${r}"`, f, 0, a);
export const fpath = (d, f, a = '') => sh('path', `d="${d}"`, f, 0, a);

export const line = (d, w = 5) => `<path class="o" d="${d}" style="fill:none;stroke-width:${w}"/>`;
export const text = (x, y, s, size, f = '#ffffff') => `<text class="t" x="${x}" y="${y}" font-size="${size}" text-anchor="middle" style="${fill(f)}">${s}</text>`;
export const g = (inner, a = '') => `<g ${a}>${inner}</g>`;
export const win = (x, y, w, h, rx = 8) => rect(x, y, w, h, '#d4f1ff>#ffe08a', rx);
export const glow = (cx, cy, r) => `<circle class="night-only" cx="${cx}" cy="${cy}" r="${r}" fill="url(#glow)"/>`;

// A tappable thing. `id` must match an entry in FACTS (scenes.js).
export const hot = (id, inner) => `<g class="hot" data-id="${id}"><g class="anim">${inner}</g></g>`;
