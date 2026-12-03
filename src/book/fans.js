// Friends who watch and cheer during the mini games.
import { carSVG, byId } from './cars2d.js';

// left / right: lists of character ids. skipId (the player's own car) is swapped for Fillmore.
export function fansHTML(left, right, skipId) {
  const row = (ids) => ids.map((i) => `<svg viewBox="-150 -150 300 162">${carSVG(byId(i === skipId ? 'fillmore' : i))}</svg>`).join('');
  return `<div class="fans left">${row(left)}</div><div class="fans right">${row(right)}</div>`;
}

export function cheer(root) {
  root.querySelectorAll('.fans').forEach((f) => {
    f.classList.remove('cheer');
    f.getBoundingClientRect();
    f.classList.add('cheer');
    setTimeout(() => f.classList.remove('cheer'), 1400);
  });
}
