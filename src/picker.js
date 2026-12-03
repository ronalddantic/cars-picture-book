// The car picker on both covers (picture book and 3D game).
// The cars are sorted into tabs (Friends, Piston Cup, Cars 2, Cars 3) and shown a page at a time: turn pages with ◀ ▶, the dots, a swipe, the scroll wheel or the arrow keys.
// One car is always selected (Lightning McQueen to begin with). Tap another car to select it,
// then tap it again or press GO to start. Enter also starts.
import { view, toApp, onLayout } from './book/view.js';
import { sfx } from './audio.js';
import { GROUPS, groupOf } from './roster.js';

const $ = (id) => document.getElementById(id);

// specs: the cars, in order · cards: one button per car (already inside #cars)
// perPage(): how many fit on a page right now · onGo(spec): start playing as this car
// onShow(i): card i is about to be seen (used to draw its picture only when needed)
export function setupPicker({ specs, cards, perPage, onGo, onShow, first = 'lightning' }) {
  const box = $('cars');
  let sel = Math.max(0, specs.findIndex((s) => s.id === first));
  let page = 0;
  let per = 1;
  let pages = 1;
  let tab = groupOf(specs[sel]);
  let list = []; // indexes of the cars in this tab
  const tabs = GROUPS.map(([id, sign, name]) => {
    const b = document.createElement('button');
    b.innerHTML = `<b>${sign}</b><span>${name}</span>`;
    b.onclick = () => { if (tab === id) return; tab = id; page = 0; sfx.pop(); show(); };
    $('pick-tabs').appendChild(b);
    return [id, b];
  });
  const open = () => !$('menu').classList.contains('hidden');

  function show() {
    list = specs.map((s, i) => i).filter((i) => groupOf(specs[i]) === tab);
    pages = Math.ceil(list.length / per);
    page = Math.max(0, Math.min(pages - 1, page));
    box.style.setProperty('--per', per);
    tabs.forEach(([id, b]) => b.classList.toggle('on', id === tab));
    cards.forEach((b, i) => {
      const at = list.indexOf(i);
      b.hidden = at < 0 || Math.floor(at / per) !== page;
      b.classList.toggle('sel', i === sel);
      if (!b.hidden) onShow?.(i);
    });
    $('pg-prev').disabled = page === 0;
    $('pg-next').disabled = page === pages - 1;
    $('pg-dots').innerHTML = Array.from({ length: pages }, (_, i) => `<i class="${i === page ? 'on' : ''}"></i>`).join('');
    [...$('pg-dots').children].forEach((d, i) => { d.onclick = () => turn(i - page); });
  }
  function layout() {
    per = Math.max(1, perPage());
    reveal(); // keep the selected car in view when the screen changes
    show();
  }
  // Open the tab and page that hold the selected car.
  function reveal() {
    tab = groupOf(specs[sel]);
    page = Math.floor(specs.slice(0, sel).filter((s) => groupOf(s) === tab).length / per);
  }
  function turn(d) {
    const to = Math.max(0, Math.min(pages - 1, page + d));
    if (to === page) return;
    page = to;
    sfx.pop();
    show();
  }
  function select(i) {
    sel = i;
    reveal();
    sfx.pop();
    show();
  }
  const go = () => onGo(specs[sel]);

  let swiped = false;
  cards.forEach((b, i) => { b.onclick = () => { if (swiped) return; if (i === sel) go(); else select(i); }; });
  $('pg-prev').onclick = () => turn(-1);
  $('pg-next').onclick = () => turn(1);
  $('go').onclick = go;

  // Swipe sideways (measured in the app's own direction, so it also works on a turned phone)
  let downX = null;
  box.addEventListener('pointerdown', (e) => { downX = toApp(e.clientX, e.clientY)[0]; swiped = false; });
  addEventListener('pointerup', (e) => {
    if (downX === null) return;
    const dx = toApp(e.clientX, e.clientY)[0] - downX;
    downX = null;
    if (Math.abs(dx) < 40) return;
    swiped = true; // not a tap on a car
    setTimeout(() => { swiped = false; }, 0);
    turn(dx < 0 ? 1 : -1);
  });
  addEventListener('pointercancel', () => { downX = null; });

  // Scroll wheel / trackpad: one page per flick
  let wheelAt = 0;
  $('picker').addEventListener('wheel', (e) => {
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(d) < 12 || e.timeStamp - wheelAt < 450) return;
    wheelAt = e.timeStamp;
    turn(d > 0 ? 1 : -1);
  }, { passive: false });

  addEventListener('keydown', (e) => {
    if (!open()) return;
    const at = list.indexOf(sel); // the arrow keys walk through the cars of the open tab
    if (e.code === 'ArrowRight') select(list[(at + 1) % list.length]);
    else if (e.code === 'ArrowLeft') select(list[(Math.max(at, 0) - 1 + list.length) % list.length]);
    else if (e.code === 'Enter') go();
    else return;
    e.preventDefault();
  });

  onLayout(layout);
  layout();
  // Call when a game starts some other way, so the picker shows that car next time.
  return { set(id) { const i = specs.findIndex((s) => s.id === id); if (i >= 0) { sel = i; reveal(); show(); } } };
}

// How many cards fit across, between min and max, when each needs about `each` pixels.
export const fitAcross = (each, min, max) => Math.max(min, Math.min(max, Math.floor((view.w - 150) / each)));
