// Screen layout. Phones always show the book sideways: if the phone is held upright,
// the whole app is turned 90 degrees so it still fills the screen in landscape.
// Everything else should use view.w / view.h (the app's own width and height) and
// toApp() / appRect() instead of window sizes and raw pointer positions.
export const view = { w: innerWidth, h: innerHeight, rot: false, phone: false };
const listeners = [];
export const onLayout = (fn) => listeners.push(fn);

const force = new URLSearchParams(location.search).has('rotate'); // for testing on a computer

function layout() {
  view.phone = force || (matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 600);
  view.rot = view.phone && innerHeight > innerWidth;
  view.w = view.rot ? innerHeight : innerWidth;
  view.h = view.rot ? innerWidth : innerHeight;

  const b = document.body.style;
  b.position = view.rot ? 'fixed' : '';
  b.top = view.rot ? '0' : '';
  b.left = view.rot ? `${innerWidth}px` : '';
  b.width = view.rot ? `${view.w}px` : '';
  b.height = view.rot ? `${view.h}px` : '';
  b.transformOrigin = view.rot ? '0 0' : '';
  b.transform = view.rot ? 'rotate(90deg)' : '';

  // CSS sizes use these instead of vw / vh, and these classes instead of media queries.
  const root = document.documentElement;
  root.style.setProperty('--vw', `${view.w / 100}px`);
  root.style.setProperty('--vh', `${view.h / 100}px`);
  root.classList.toggle('narrow', view.w <= 700);
  root.classList.toggle('tiny', view.w <= 560);
  root.classList.toggle('tall', view.h > view.w);
  root.classList.toggle('short', view.h <= 480);
  listeners.forEach((fn) => fn());
}

// A pointer position on the screen -> position inside the (possibly turned) app.
export function toApp(cx, cy) {
  return view.rot ? [cy, innerWidth - cx] : [cx, cy];
}

// An element's box in app coordinates.
export function appRect(el) {
  const r = el.getBoundingClientRect();
  const [x1, y1] = toApp(r.left, r.top);
  const [x2, y2] = toApp(r.right, r.bottom);
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  return { left, top, right: Math.max(x1, x2), bottom: Math.max(y1, y2), width: Math.abs(x2 - x1), height: Math.abs(y2 - y1) };
}

// Where the browser allows it (Android), go full screen and lock to landscape for real.
export function lockLandscape() {
  if (!view.phone || force) return;
  const el = document.documentElement;
  Promise.resolve(el.requestFullscreen?.()).then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
}

addEventListener('resize', layout);
screen.orientation?.addEventListener?.('change', layout);
layout();
