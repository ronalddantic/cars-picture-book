import { carSVG, FOLK } from './cars2d.js';
import { rect, circ, ell, path, frect, fcirc, fpath, line, text, g, win, glow, hot } from './svg.js';

// Each page is drawn on a 1600 x 900 canvas. The ground line is y = 700 and the road runs 730..900.
// Keep tappable things between x = 220 and x = 1380 so they stay visible on tablets.

// What each tappable thing says. anim: hop | wiggle | grow | tip | scuttle | jump | sway
export const FACTS = {
  sign: { e: '🛣️', t: 'Route 66 is a real road in America. It is more than two thousand miles long!', anim: 'wiggle', snd: 'pop' },
  cafe: { e: '⛽', t: 'Cars need gas or electricity to go, just like you need food!', anim: 'grow', snd: 'pop' },
  tires: { e: '🛞', t: 'Tires are made of rubber and filled with air.', anim: 'wiggle', snd: 'boing' },
  light: { e: '🚦', t: 'Red means stop. Yellow means slow down. Green means go!', anim: 'grow', snd: 'pop' },
  cone: { e: '🧡', t: 'A traffic cone is orange so everyone can see it. It means be careful!', anim: 'hop', snd: 'boing' },
  cactus: { e: '🌵', t: 'A cactus lives in the desert. It saves water inside its body.', anim: 'wiggle', snd: 'pop' },

  blimp: { e: '🎈', t: 'A blimp floats because it is filled with a gas that is lighter than air.', anim: 'grow', snd: 'pop' },
  crowd: { e: '🎉', t: 'The fans cheer for their favourite racer. Who do you cheer for?', anim: 'none', snd: 'cheer' },
  pit: { e: '🔧', t: 'At a pit stop, the crew changes all four tires super fast.', anim: 'hop', snd: 'boing' },
  lights: { e: '🚥', t: 'Racers wait for the lights. Three, two, one, go!', anim: 'none', snd: 'pop' },
  flag: { e: '🏁', t: 'The checkered flag means the race is finished!', anim: 'wiggle', snd: 'pop' },
  trophy: { e: '🏆', t: 'The winner gets the Piston Cup trophy!', anim: 'hop', snd: 'boing' },

  lighthouse: { e: '💡', t: 'A lighthouse shines a bright light so boats can find their way at night.', anim: 'grow', snd: 'pop' },
  palm: { e: '🌴', t: 'Coconuts grow on palm trees. Watch out below!', anim: 'sway', snd: 'boing' },
  umbrella: { e: '⛱️', t: 'An umbrella makes shade to keep you cool in the hot sun.', anim: 'wiggle', snd: 'pop' },
  castle: { e: '🏰', t: 'Sand is made of tiny, tiny pieces of rock and shells.', anim: 'hop', snd: 'boing' },
  crab: { e: '🦀', t: 'Crabs walk sideways and have ten legs!', anim: 'scuttle', snd: 'pop' },
  ball: { e: '🏐', t: 'A ball bounces because the air inside pushes back.', anim: 'hop', snd: 'boing' },
  fish: { e: '🐟', t: 'Ocean water is salty. Lots of fish live in the ocean.', anim: 'jump', snd: 'splash' },

  barn: { e: '🏠', t: 'A barn is a big house for farm animals and hay.', anim: 'none', snd: 'pop' },
  windmill: { e: '🌬️', t: 'A windmill spins when the wind blows.', anim: 'none', snd: 'pop' },
  tractor1: { e: '🚜', t: 'Tractors help farmers plant seeds and pick food.', anim: 'tip', snd: 'moo' },
  tractor2: { e: '🚜', t: 'Tractors have big wheels so they do not get stuck in the mud.', anim: 'tip', snd: 'moo' },
  tractor3: { e: '🐄', t: 'Cows say moo. In Radiator Springs, tractors say moo too!', anim: 'tip', snd: 'moo' },
  flo: { e: '⛽', t: 'This is Flo. She runs the café where cars fill up with fuel.', anim: 'hop', snd: 'honk' },
  luigi: { e: '🛞', t: 'This is Luigi. He sells tires and he loves fast red race cars!', anim: 'hop', snd: 'honk' },
  guido: { e: '🔧', t: 'This is Guido. He is a forklift. He can change a tire in a flash!', anim: 'hop', snd: 'honk' },
  ramone: { e: '🎨', t: 'This is Ramone. He paints cars in bright colours.', anim: 'hop', snd: 'honk' },
  fillmore: { e: '🚌', t: 'This is Fillmore. He is a bus. A bus can carry lots of friends.', anim: 'hop', snd: 'honk' },
  sarge: { e: '⭐', t: 'This is Sarge. He is a jeep. Jeeps can drive over rocks and mud.', anim: 'hop', snd: 'honk' },
  doc: { e: '🏆', t: 'This is Doc Hudson. He was a famous race car. He won three Piston Cups!', anim: 'hop', snd: 'honk' },
  dochome: { e: '🏠', t: 'This is where Doc Hudson lives. He is the town doctor. He fixes cars when they feel sick.', anim: 'wiggle', snd: 'pop' },
  fritter: { e: '🚌', t: 'This is Miss Fritter. She is a school bus. School buses are yellow so everyone can see them.', anim: 'hop', snd: 'honk' },
  floodlight: { e: '💡', t: 'Big bright lights help us see when it is dark.', anim: 'grow', snd: 'pop' },
  eight: { e: '8️⃣', t: 'This track is shaped like the number eight!', anim: 'wiggle', snd: 'pop' },
  stopsign: { e: '🛑', t: 'A stop sign is red and has eight sides. Stop means stop!', anim: 'wiggle', snd: 'pop' },
  tirewall: { e: '🛞', t: 'A wall of old tires is soft and bouncy. It keeps everyone safe.', anim: 'hop', snd: 'boing' },
  puddle: { e: '💦', t: 'Mud is dirt mixed with water. Squelch!', anim: 'grow', snd: 'splash' },
  corn: { e: '🌽', t: 'Corn grows on tall green plants.', anim: 'wiggle', snd: 'pop' },
};

// A character standing on the page. flip = facing left.
const folk = (id, x, scale = 0.72, flip = false) => hot(id, g(carSVG(FOLK[id]), `transform="translate(${x},724) scale(${flip ? -scale : scale},${scale})"`));

function rng(seed) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function sky(seed) {
  const r = rng(seed);
  let stars = '';
  for (let i = 0; i < 45; i++) stars += `<circle cx="${Math.round(r() * 1600)}" cy="${Math.round(r() * 500)}" r="${(1.5 + r() * 2.2).toFixed(1)}" fill="#fff" style="animation-delay:-${(r() * 3).toFixed(1)}s"/>`;
  let rays = '';
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    rays += `M${1290 + Math.cos(a) * 76},${150 + Math.sin(a) * 76} L${1290 + Math.cos(a) * 104},${150 + Math.sin(a) * 104} `;
  }
  const cloud = (y, s, dur, delay) => g(
    g(fcirc(60, 50, 42, '#ffffff>#3b4670') + fcirc(120, 36, 54, '#ffffff>#3b4670') + fcirc(186, 52, 40, '#ffffff>#3b4670') + frect(40, 50, 170, 42, '#ffffff>#3b4670', 21), `transform="translate(0,${y}) scale(${s})"`),
    `class="cloud" style="animation-duration:${dur}s;animation-delay:-${delay}s"`,
  );
  return frect(0, 0, 1600, 900, '#a5e0f7>#0f1b40')
    + g(stars, 'class="night-only stars"')
    + g(`<path class="rays" d="${rays}"/>` + circ(1290, 150, 58, '#ffd75a>#ffd75a'), 'class="day-only"')
    + g(glow(310, 170, 170) + circ(310, 170, 56, '#fff6cf>#fff6cf') + fcirc(290, 152, 11, '#e9dcae>#e9dcae') + fcirc(328, 186, 14, '#e9dcae>#e9dcae') + fcirc(300, 198, 7, '#e9dcae>#e9dcae'), 'class="night-only"')
    + cloud(70, 1, 70, 10) + cloud(190, 0.7, 95, 60) + cloud(30, 0.55, 120, 100);
}

function road(surface, dash, verge) {
  let s = frect(0, 700, 1600, 34, verge) + frect(0, 730, 1600, 170, surface);
  if (dash) for (let x = 30; x < 1600; x += 200) s += frect(x, 874, 110, 12, dash, 6);
  return s + '<rect class="roadhit" x="0" y="700" width="1600" height="200" fill="transparent"/>';
}

// A jump: a ramp up, a gap to fly over, and a ramp down. It works driving either way.
// c is the middle of the gap; the car lane is y = 838 (ROAD_Y in main.js).
export const JUMP = { run: 150, gap: 110, up: 90, air: 33 };
export function jumpHeight(c, x) {
  const d = Math.abs(x - c);
  if (c == null || d >= JUMP.gap + JUMP.run) return 0;
  if (d > JUMP.gap) return (JUMP.up * (JUMP.gap + JUMP.run - d)) / JUMP.run; // on a ramp
  return JUMP.up + JUMP.air * (1 - (d / JUMP.gap) ** 2); // flying
}
function jump(c, over) {
  const wedge = (k) => { // k = -1 left ramp, 1 right ramp
    const lo = c + k * (JUMP.gap + JUMP.run);
    const hi = c + k * JUMP.gap;
    const at = (t, dy) => `${lo + (hi - lo) * t},${842 - JUMP.up * t + dy}`;
    let arrows = '';
    for (const t of [0.3, 0.52, 0.74]) arrows += `<path d="M${at(t - 0.07, 8 + JUMP.up * 0.5 * t)} L${at(t, 4)} " style="fill:none;stroke:#fff;stroke-width:7;stroke-linecap:round"/>`;
    return path(`M${lo},842 L${hi},${842 - JUMP.up} V842Z`, '#e0483e') + arrows + rect(hi - (k > 0 ? 0 : 10), 842 - JUMP.up, 10, JUMP.up, '#ffd75a', 3);
  };
  return g(over(c) + wedge(-1) + wedge(1), 'class="jump" style="pointer-events:none"');
}
// Things to fly over
const overCones = (c) => [-50, 0, 50].map((x) => path(`M${c + x - 20},842 L${c + x},792 L${c + x + 20},842Z`, '#ff8f3f') + frect(c + x - 12, 818, 24, 8, '#ffffff')).join('');
const overTires = (c) => [-52, 0, 52].map((x) => ell(c + x, 832, 26, 10, '#3a3340') + ell(c + x, 816, 26, 10, '#3a3340') + ell(c + x, 814, 10, 3, '#8a8296')).join('');
const overBarrels = (c) => [-48, 0, 48].map((x) => rect(c + x - 18, 792, 36, 50, '#c56a3a', 6) + frect(c + x - 18, 806, 36, 6, '#8a4a2a') + frect(c + x - 18, 824, 36, 6, '#8a4a2a')).join('');
const overBalls = (c) => [[-46, '#f2708f'], [4, '#5fcfc2'], [50, '#ffd75a']].map(([x, col]) => circ(c + x, 818, 24, col) + line(`M${c + x - 22},812 Q${c + x},824 ${c + x + 22},812`, 4)).join('');
const overHay = (c) => [-44, 44].map((x) => rect(c + x - 38, 794, 76, 48, '#f0cf62', 10) + line(`M${c + x - 14},794 V842 M${c + x + 14},794 V842`, 4)).join('');

const lamp = (x) => rect(x - 5, 500, 10, 200, '#4a3a3a', 4) + glow(x, 490, 120) + circ(x, 490, 18, '#fff7d6>#ffe27a');

// ---------------------------------------------------------------- Radiator Springs
function town() {
  const butte = (x, w, h, f) => fpath(`M${x},700 L${x + w * 0.08},${700 - h * 0.8} L${x + w * 0.2},${700 - h * 0.84} L${x + w * 0.24},${700 - h} L${x + w * 0.76},${700 - h} L${x + w * 0.8},${700 - h * 0.84} L${x + w * 0.92},${700 - h * 0.8} L${x + w},700Z`, f);
  const cone = (cx) => path(`M${cx - 66},700 L${cx - 12},478 Q${cx},462 ${cx + 12},478 L${cx + 66},700Z`, '#ff8f3f')
    + path(`M${cx - 41},592 L${cx - 32},556 H${cx + 32} L${cx + 41},592Z`, '#ffffff')
    + circ(cx, 526, 10, '#d4f1ff>#ffe08a')
    + path(`M${cx - 20},700 v-48 a20,20 0 0 1 40,0 v48Z`, '#8a5a36');

  let s = sky(1);
  s += butte(-40, 360, 430, '#efbd9b') + butte(440, 280, 330, '#efbd9b') + butte(1180, 420, 470, '#efbd9b') + butte(820, 300, 260, '#f3cdb0');
  s += butte(130, 260, 250, '#e09468') + butte(990, 320, 300, '#e09468');
  s += frect(0, 640, 1600, 60, '#f2cf94');

  s += hot('sign', rect(238, 600, 12, 100, '#8a5a36') + rect(320, 600, 12, 100, '#8a5a36') + rect(205, 516, 160, 96, '#fff6e0', 14)
    + text(285, 545, 'Welcome to', 17, '#4a2a1a') + text(285, 572, 'Radiator', 24, '#c0392b') + text(285, 598, 'Springs', 24, '#c0392b'));

  s += hot('cafe', rect(400, 540, 210, 160, '#5fcfc2', 18) + win(420, 580, 76, 70) + win(514, 580, 76, 70)
    + rect(385, 512, 240, 38, '#f2708f', 19) + text(505, 539, "Flo's V8 Café", 21)
    + line('M505,512 V474') + glow(505, 428, 100) + circ(505, 428, 48, '#fff0b8>#ffe27a') + text(505, 445, 'V8', 46, '#e0483e>#e0483e'));

  s += lamp(645);

  let awning = '';
  ['#4caf50', '#ffffff', '#e0483e'].forEach((f, i) => { awning += path(`M${672 + i * 56},530 h56 v24 a28,16 0 0 1 -56,0Z`, f); });
  s += rect(680, 550, 152, 150, '#f8ead0', 10) + win(694, 600, 54, 60) + rect(770, 610, 46, 90, '#8a5a36', 8) + awning
    + rect(676, 484, 160, 36, '#fff6e0', 10) + text(756, 509, 'Guido and Luigi', 18, '#2e8b3d');

  let tires = '';
  for (let i = 0; i < 7; i++) tires += ell(885 + i * 3, 686 - i * 25, 40, 15, '#3a3340') + ell(885 + i * 3, 684 - i * 25, 16, 5, '#8a8296');
  s += hot('tires', tires);

  s += hot('light', rect(946, 500, 12, 200, '#4a3a3a', 4) + rect(927, 380, 50, 126, '#3a3340', 14)
    + '<circle class="o tl r lit" cx="952" cy="408" r="14"/><circle class="o tl y" cx="952" cy="443" r="14"/><circle class="o tl g" cx="952" cy="478" r="14"/>');

  s += hot('cone', cone(1060) + cone(1210));
  s += rect(1130, 580, 10, 120, '#8a5a36') + rect(1078, 508, 114, 76, '#fff6e0', 12) + text(1135, 540, 'Cozy Cone', 19, '#e0702a') + text(1135, 566, 'Motel', 19, '#e0702a');

  s += hot('cactus', rect(1288, 592, 22, 54, '#58b874', 11) + rect(1294, 626, 34, 20, '#58b874', 10) + rect(1362, 572, 22, 50, '#58b874', 11) + rect(1344, 602, 34, 20, '#58b874', 10)
    + rect(1320, 556, 34, 144, '#58b874', 17) + circ(1337, 552, 9, '#f2708f'));

  // Doc Hudson's home: a garage with his three trophies in the window
  const cup = (x) => path(`M${x - 9},598 h18 v8 q0,10 -9,12 q-9,-2 -9,-12Z`, '#ffd75a') + frect(x - 6, 620, 12, 5, '#c9952a');
  s += hot('dochome', rect(1416, 556, 172, 144, '#eef2f7', 10) + path('M1404,560 L1430,508 H1574 L1600,560Z', '#1f3a7a')
    + rect(1432, 590, 64, 44, '#d4f1ff>#ffe08a', 6) + cup(1448) + cup(1464) + cup(1480)
    + rect(1508, 600, 68, 100, '#8a8296', 6) + line('M1508,625 H1576 M1508,650 H1576 M1508,675 H1576', 3)
    + rect(1426, 518, 152, 34, '#fff6e0', 10) + text(1502, 542, 'Doc Hudson', 19, '#1f3a7a'));

  s += g(g(circ(0, 0, 22, '#d9b67a') + line('M-12,-8 Q0,8 12,-8 M-11,9 Q0,-5 12,8', 3), 'class="roll"'), 'class="tumble"');
  return s + road('#666a80>#30355a', '#f4f0e6>#8a8fb0', '#d9c3a5') + folk('flo', 500) + folk('luigi', 730) + folk('guido', 836, 0.85) + folk('doc', 1494, 0.66) + jump(1090, overCones);
}

// ---------------------------------------------------------------- Piston Cup Speedway
function speedway() {
  const r = rng(7);
  const fans = ['#e0483e', '#ffd75a', '#5fcfc2', '#f2708f', '#3d7bff', '#ffffff', '#ff8f3f'];
  let s = sky(2);
  s += fpath('M0,700 V570 Q200,510 420,560 T860,550 T1300,560 T1600,540 V700Z', '#bfe3a4');

  s += g(hot('blimp', g(path('M-120,-6 L-156,-36 V36Z', '#c0392b') + ell(0, 0, 124, 48, '#e0483e') + rect(-34, 44, 68, 20, '#fff6e0', 8)
    + text(0, 11, 'Piston Cup', 27), 'transform="translate(1130,170)"')), 'class="float"');

  let crowd = '';
  for (let row = 0; row < 4; row++) {
    crowd += frect(466, 512 + row * 38, 478, 8, '#a3aac4');
    for (let x = 488; x < 935; x += 37) crowd += circ(x + Math.round(r() * 10), 500 + row * 38, 12, fans[Math.floor(r() * fans.length)], `style="animation-delay:${(r() * 0.4).toFixed(2)}s"`);
  }
  s += hot('crowd', path('M450,640 V470 H960 V640Z', '#c5cbe0') + rect(434, 440, 542, 36, '#e0483e', 10) + text(705, 466, '★  PISTON CUP SPEEDWAY  ★', 21) + g(crowd, 'class="fans"'));

  // Far side of the track with racers zooming past
  s += frect(0, 640, 1600, 60, '#7d8299');
  const rival = (f, dur, delay) => g(rect(-42, -28, 84, 22, f, 11) + rect(-20, -44, 38, 20, f, 9) + fcirc(-24, -6, 10, '#2f2a36') + fcirc(24, -6, 10, '#2f2a36'), `class="rival" style="animation-duration:${dur}s;animation-delay:-${delay}s"`);
  s += rival('#3d7bff', 5.5, 1) + rival('#58b874', 4.3, 3) + rival('#f2708f', 6.4, 0);

  s += hot('pit', ell(275, 688, 36, 13, '#3a3340') + ell(275, 666, 36, 13, '#3a3340') + ell(275, 644, 36, 13, '#3a3340') + ell(275, 642, 14, 4, '#8a8296')
    + rect(330, 652, 72, 48, '#e0483e', 8) + line('M350,652 v-14 h32 v14') + rect(410, 560, 10, 140, '#4a3a3a', 4) + rect(366, 516, 98, 50, '#ffd75a', 10) + text(415, 552, 'PIT', 32, '#4a2a1a'));

  s += hot('lights', rect(1054, 456, 12, 244, '#4a3a3a', 4) + rect(990, 398, 140, 64, '#3a3340', 18)
    + '<circle class="o sl" cx="1025" cy="430" r="17"/><circle class="o sl" cx="1060" cy="430" r="17"/><circle class="o sl" cx="1095" cy="430" r="17"/>');

  let checks = '';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) checks += frect(1190 + i * 24, 446 + j * 24, 24, 24, (i + j) % 2 ? '#2f2a36' : '#ffffff');
  s += hot('flag', rect(1180, 436, 10, 264, '#8a5a36', 4) + g(checks + rect(1190, 446, 96, 72, 'none'), 'class="flagwave"'));

  s += hot('trophy', rect(1262, 640, 100, 60, '#ffffff', 6) + text(1312, 686, '1', 40, '#e0483e')
    + line('M1284,570 Q1260,570 1266,592 Q1272,606 1290,600 M1340,570 Q1364,570 1358,592 Q1352,606 1334,600')
    + path('M1282,556 H1342 Q1342,612 1312,618 Q1282,612 1282,556Z', '#ffd75a>#ffd75a') + rect(1306, 616, 12, 16, '#ffd75a>#ffd75a') + rect(1290, 628, 44, 13, '#ffd75a>#ffd75a', 4));

  let strip = '';
  for (let x = 0; x < 1600; x += 50) strip += frect(x, 700, 50, 30, (x / 50) % 2 ? '#ffffff' : '#e0483e');
  let start = '';
  for (let i = 0; i < 2; i++) for (let j = 0; j < 9; j++) start += frect(780 + i * 20, 730 + j * 20, 20, 20, (i + j) % 2 ? '#2f2a36' : '#ffffff');
  return s + road('#5d6178>#2c3156', '#ffffff>#8a8fb0', '#e0483e') + strip + start + folk('ramone', 650, 0.72, true) + jump(1090, overTires);
}

// ---------------------------------------------------------------- Thunder Hollow
function derby() {
  const r = rng(11);
  const fans = ['#e0483e', '#ffd75a', '#5fcfc2', '#f2708f', '#3d7bff', '#ffffff', '#ff8f3f'];
  const tower = (x) => rect(x - 6, 330, 12, 370, '#4a3a3a', 4) + glow(x, 300, 190) + rect(x - 56, 268, 112, 62, '#3a3340', 10)
    + circ(x - 30, 299, 16, '#fff7d6>#ffe27a') + circ(x + 30, 299, 16, '#fff7d6>#ffe27a');
  let s = sky(5);
  s += fpath('M0,700 V560 L60,500 L120,560 L190,480 L260,560 L340,510 L420,570 L520,500 L600,570 L700,520 L790,580 L900,500 L990,570 L1090,510 L1180,570 L1290,490 L1380,570 L1480,510 L1600,570 V700Z', '#7fae7a');

  // Wooden stands full of fans
  let crowd = '';
  for (let row = 0; row < 3; row++) {
    crowd += frect(356, 572 + row * 38, 448, 8, '#8a5a36');
    for (let x = 376; x < 800; x += 38) crowd += circ(x + Math.round(r() * 10), 560 + row * 38, 12, fans[Math.floor(r() * fans.length)]);
  }
  s += path('M340,700 V530 H820 V700Z', '#b9824f') + crowd;
  s += rect(1356, 330, 12, 370, '#4a3a3a', 4) + glow(1362, 300, 190) + rect(1306, 268, 112, 62, '#3a3340', 10) + circ(1332, 299, 16, '#fff7d6>#ffe27a') + circ(1392, 299, 16, '#fff7d6>#ffe27a');
  s += hot('floodlight', tower(262));

  // Banner with bunting
  let flags = '';
  for (let i = 0; i < 9; i++) flags += path(`M${884 + i * 40},452 h28 l-14,26Z`, fans[i % 5]);
  s += rect(868, 370, 12, 330, '#8a5a36', 4) + rect(1236, 370, 12, 330, '#8a5a36', 4) + rect(858, 372, 400, 76, '#3a3340', 12)
    + text(1058, 424, 'THUNDER HOLLOW', 38, '#ffd75a>#ffe27a') + flags;

  s += hot('eight', rect(1052, 580, 12, 120, '#8a5a36', 4) + circ(1058, 540, 50, '#ffd75a') + text(1058, 564, '8', 70, '#4a2a1a'));
  s += hot('stopsign', rect(1296, 590, 10, 110, '#c9cbd8', 4) + path('M1279,512 h44 l31,31 v44 l-31,31 h-44 l-31,-31 v-44Z', '#e0342b') + text(1301, 577, 'STOP', 28));

  let tires = '';
  for (let i = 0; i < 9; i++) tires += ell(380 + i * 50, 690, 30, 12, '#3a3340') + ell(380 + i * 50, 688, 11, 4, '#8a8296');
  for (let i = 0; i < 8; i++) tires += ell(405 + i * 50, 668, 30, 12, '#3a3340') + ell(405 + i * 50, 666, 11, 4, '#8a8296');
  s += hot('tirewall', tires);

  // Mud instead of a road
  s += frect(0, 700, 1600, 34, '#8a6a48') + frect(0, 730, 1600, 170, '#7a5a3a') + frect(0, 800, 1600, 10, '#6b4d30') + frect(0, 850, 1600, 10, '#6b4d30')
    + '<rect class="roadhit" x="0" y="700" width="1600" height="200" fill="transparent"/>';
  s += hot('puddle', ell(940, 782, 86, 20, '#5a3f28') + ell(916, 778, 30, 6, '#8a6a48'));
  // Miss Fritter plays tag: she follows the car along the edge of the mud (see main.js)
  return s + g(folk('fritter', 0, 0.8), 'class="follower" data-x="600"') + jump(520, overBarrels);
}

// ---------------------------------------------------------------- Fireball Beach
function beach() {
  let s = sky(3);
  s += frect(0, 480, 1600, 220, '#45b9e8>#1b3a78');
  s += g(path('M-46,0 H46 L30,22 H-30Z', '#ffffff') + path('M0,-6 V-80 L44,-10Z', '#f2708f') + line('M0,0 V-84', 4), 'class="boat"');
  for (let i = 0; i < 3; i++) {
    let d = `M-200,${525 + i * 42} q25,-14 50,0`;
    for (let k = 0; k < 40; k++) d += ' t50,0';
    s += `<path class="wave" d="${d}" style="animation-delay:-${i * 0.9}s"/>`;
  }
  s += hot('fish', g(path('M-30,0 L-54,-18 V18Z', '#ff8f3f') + path('M-32,0 Q0,-26 32,0 Q0,26 -32,0Z', '#ffb03a') + fcirc(16, -4, 4, '#2f2a36'), 'transform="translate(1180,584)"'));

  s += hot('lighthouse', fpath('M190,650 Q225,560 300,552 Q385,560 420,650Z', '#8a8296')
    + '<path class="night-only beam" d="M300,382 L980,270 V500Z"/>'
    + path('M270,560 L282,400 H318 L330,560Z', '#ffffff') + path('M276,490 L279,446 H321 L324,490Z', '#e0483e')
    + glow(300, 380, 90) + rect(278, 360, 44, 42, '#d4f1ff>#ffe27a', 4) + path('M268,362 L300,326 L332,362Z', '#e0483e'));

  s += fpath('M0,650 Q200,622 400,640 T800,636 T1200,640 T1600,630 V740 H0Z', '#f6dfa0');

  const leaf = (d) => path(d, '#4caf50');
  s += hot('palm', path('M505,700 Q500,560 540,440 L562,446 Q528,565 537,700Z', '#b9824f')
    + leaf('M551,440 Q480,366 392,426 Q475,414 551,440Z') + leaf('M551,440 Q622,366 710,426 Q627,414 551,440Z')
    + leaf('M551,440 Q500,336 426,330 Q500,372 551,440Z') + leaf('M551,440 Q602,336 676,330 Q602,372 551,440Z') + leaf('M551,440 Q538,356 560,296 Q578,368 551,440Z')
    + circ(542, 454, 12, '#7a4a2a') + g(circ(564, 458, 12, '#7a4a2a'), 'class="coconut"'));

  s += hot('umbrella', rect(690, 688, 150, 16, '#5fcfc2', 6) + rect(756, 520, 8, 180, '#ffffff', 3)
    + path('M656,532 Q760,416 864,532Z', '#f2708f') + path('M722,532 Q760,430 798,532Z', '#ffffff'));

  s += hot('castle', line('M950,612 V570', 4) + path('M950,570 L978,580 L950,590Z', '#e0483e')
    + rect(905, 642, 90, 58, '#ecc778', 4) + rect(893, 612, 32, 88, '#ecc778', 4) + rect(975, 612, 32, 88, '#ecc778', 4) + rect(932, 612, 36, 36, '#ecc778', 4)
    + path('M938,700 v-22 a12,12 0 0 1 24,0 v22Z', '#8a5a36'));

  s += hot('crab', line('M1082,690 l-18,10 M1088,696 l-12,14 M1138,690 l18,10 M1132,696 l12,14 M1098,664 V646 M1122,664 V646', 4)
    + circ(1066, 660, 13, '#e0483e') + circ(1154, 660, 13, '#e0483e') + ell(1110, 680, 34, 22, '#e0483e')
    + circ(1098, 642, 8, '#ffffff') + circ(1122, 642, 8, '#ffffff') + fcirc(1099, 642, 3.5, '#2f2a36') + fcirc(1123, 642, 3.5, '#2f2a36') + line('M1100,686 Q1110,694 1120,686', 3));

  s += hot('ball', circ(1265, 668, 32, '#ffffff') + path('M1265,636 Q1243,668 1265,700 Q1287,668 1265,636Z', '#e0483e') + line('M1234,660 Q1265,672 1296,660', 4));

  let tracks = frect(0, 730, 1600, 170, '#ecd08e') + frect(0, 796, 1600, 10, '#dfc07c') + frect(0, 842, 1600, 10, '#dfc07c');
  return s + tracks + '<rect class="roadhit" x="0" y="700" width="1600" height="200" fill="transparent"/>' + folk('fillmore', 372, 0.66) + jump(1000, overBalls);
}

// ---------------------------------------------------------------- Tractor Farm
function farm() {
  const tractor = (x, n) => hot('tractor' + n, rect(x + 30, 606, 9, 38, '#4a3a3a', 3) + rect(x - 52, 612, 74, 62, '#7fb6c2', 10) + rect(x + 10, 640, 58, 36, '#7fb6c2', 8)
    + win(x - 42, 622, 40, 26, 6) + circ(x + 48, 656, 10, '#ffffff') + fcirc(x + 51, 656, 4.5, '#2f2a36') + line(`M${x + 44},670 q8,5 16,0`, 3)
    + circ(x - 24, 670, 30, '#3a3340') + circ(x - 24, 670, 12, '#c9b8a0') + circ(x + 46, 682, 18, '#3a3340') + circ(x + 46, 682, 7, '#c9b8a0'))
    + g(text(x + 30, 580, 'z z z', 24, '#ffffff>#ffffff'), 'class="night-only zzz"');

  let s = sky(4);
  s += fpath('M-100,700 Q300,430 800,640 Q1200,480 1700,640 V700Z', '#a6de86') + fpath('M0,700 V624 Q400,548 800,632 T1600,604 V700Z', '#8fd16e');

  s += hot('barn', path('M250,700 V520 L300,450 H420 L470,520 V700Z', '#d9463c') + line('M240,526 L296,444 H424 L480,526', 8) + circ(360, 506, 20, '#d4f1ff>#ffe08a')
    + rect(310, 580, 100, 120, '#5a2a22', 4) + fcirc(345, 640, 10, '#ffffff>#ffffff') + fcirc(377, 640, 10, '#ffffff>#ffffff') + fcirc(347, 642, 4.5, '#2f2a36') + fcirc(379, 642, 4.5, '#2f2a36')
    + g(rect(310, 580, 50, 120, '#ffffff', 2) + line('M310,580 L360,700 M360,580 L310,700', 4), 'class="door dl"')
    + g(rect(360, 580, 50, 120, '#ffffff', 2) + line('M360,580 L410,700 M410,580 L360,700', 4), 'class="door dr"'));

  s += hot('windmill', path('M578,700 L592,500 H608 L622,700Z', '#f8ead0')
    + g(path('M600,500 L587,388 H613Z', '#ffffff') + path('M600,500 L587,612 H613Z', '#ffffff') + path('M600,500 L488,487 V513Z', '#ffffff') + path('M600,500 L712,487 V513Z', '#ffffff') + circ(600, 500, 11, '#e0483e'), 'class="blades"'));

  s += rect(660, 660, 740, 8, '#ffffff', 4) + rect(660, 682, 740, 8, '#ffffff', 4);
  for (let x = 670; x <= 1390; x += 60) s += rect(x, 648, 10, 52, '#ffffff', 3);

  let corn = '';
  for (let i = 0; i < 6; i++) {
    const x = 1218 + i * 30;
    corn += path(`M${x},660 q-22,-8 -24,-32 q18,6 24,32Z`, '#6cbf52') + path(`M${x},640 q22,-8 24,-32 q-18,6 -24,32Z`, '#6cbf52') + rect(x - 4, 580, 8, 120, '#6cbf52', 4) + ell(x, 600, 9, 20, '#ffd75a');
  }
  s += hot('corn', corn);
  s += tractor(750, 1) + tractor(920, 2) + tractor(1090, 3);

  return s + frect(0, 700, 1600, 34, '#7cc45a') + frect(0, 730, 1600, 170, '#c99a64') + frect(0, 796, 1600, 10, '#b98753') + frect(0, 842, 1600, 10, '#b98753')
    + '<rect class="roadhit" x="0" y="700" width="1600" height="200" fill="transparent"/>' + folk('sarge', 528, 0.68) + jump(1050, overHay);
}

// The pages of the book, in order. Add a new page by adding a function above and an entry here.
export const SCENES = [
  { id: 'town', jump: 1090, name: 'Radiator Springs', emoji: '🏜️', build: town, say: 'Welcome to Radiator Springs!' },
  { id: 'track', jump: 1090, name: 'Piston Cup Speedway', emoji: '🏁', build: speedway, say: 'This is the Piston Cup Speedway!' },
  { id: 'derby', jump: 520, name: 'Thunder Hollow', emoji: '🚌', build: derby, say: 'This is Thunder Hollow! Miss Fritter wants to play tag!' },
  { id: 'beach', jump: 1000, name: 'Fireball Beach', emoji: '🏖️', build: beach, say: 'This is Fireball Beach!' },
  { id: 'farm', jump: 1050, name: 'Tractor Farm', emoji: '🚜', build: farm, say: 'This is the tractor farm. Shhh, do not wake the tractors!' },
];
