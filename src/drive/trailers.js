// The race teams' trailers, parked in the middle of both speedways. Drive up the ramp at the back of one (or
// press the door button) to go inside. Every trailer is done up the way its owner likes it; what you can do
// in there is in room.js. To add a trailer: give it a paint job in TEAM (cars.js) and a line in TRAILERS here.
import * as THREE from 'three';
import { TEAM, makeTrailer } from './cars.js';
import { FLORIDA } from './florida.js';

const F = FLORIDA;
// x, z: the foot of the back doors (they all face south, with the nose of the trailer to the north).
// wall, trim, dark: the colours inside. floor: [pattern, colour, colour]; patterns are checker, stripes, planks, grid.
// things: what stands around inside (see THINGS in room.js). special: the owner's own button.
//   kinds of special: flash (camera flashes and a pose), party (confetti), run (a rolling road and a big screen),
//   tip (tip the tractor over).
export const TRAILERS = [
  {
    id: 'lightning', x: 278, z: -20, emoji: '⚡', wall: '#c0271d', trim: '#ffd21f', dark: '#3a0d0a', floor: ['checker', '#f5f0e6', '#d81e1e'],
    things: ['trophy', 'tires', 'toolbox', 'cone'],
    special: { icon: '⚡', label: 'Ka-chow!', kind: 'flash', color: '#ffe14a', say: 'Ka-chow!' },
    hello: 'Ka-chow! Welcome to my trailer! Have fun!',
  },
  {
    id: 'king', x: 292, z: -20, emoji: '👑', wall: '#1f86c4', trim: '#ffd21f', dark: '#0b2b45', floor: ['stripes', '#2aa7e0', '#f5f0e6'],
    things: ['shelf', 'trophy', 'plant', 'trophy'],
    special: { icon: '🏆', label: 'Trophies!', kind: 'party', colors: [0xffd21f, 0x2aa7e0, 0xffffff], say: 'Seven Piston Cups! Hooray!' },
    hello: 'Welcome, friend. Make yourself at home.',
  },
  {
    id: 'chick', x: 306, z: -20, emoji: '📸', wall: '#2e8b3d', trim: '#ffe24a', dark: '#0d2a12', floor: ['checker', '#3aa845', '#1c1c22'],
    things: ['camera', 'tires', 'mirror', 'toolbox'],
    special: { icon: '📸', label: 'Say cheese!', kind: 'flash', color: '#ffffff', say: 'Say cheese! Ka-chicka!' },
    hello: 'Hey! This is my trailer. Look at all my pictures!',
  },
  {
    id: 'mater', x: 320, z: -20, emoji: '🪝', wall: '#8a6a48', trim: '#5fb4a8', dark: '#2a1c10', floor: ['planks', '#a5825a', '#7a5a3a'],
    things: ['tractor', 'barrels', 'tires', 'toolbox'],
    special: { icon: '🚜', label: 'Tip the tractor!', kind: 'tip', say: 'Tractor tipping! That is funny right there!' },
    hello: 'Howdy! Welcome to my trailer. It is the best one in the whole world!',
  },
  {
    id: 'storm', x: F.x + 2, z: 15, emoji: '🌩️', wall: '#1a1d2b', trim: '#2b6cff', dark: '#05060c', floor: ['grid', '#0e1018', '#2b6cff'],
    things: ['tires', 'toolbox', 'screen'],
    special: { icon: '🎮', label: 'Simulator', kind: 'run', dim: 0.45, sky: ['#05060c', '#16204a'], road: '#101426', line: '#2fd4ff', say: 'Simulator on. Maximum speed!' },
    hello: 'This is my trailer. Everything in here is brand new.',
  },
  {
    id: 'cruz', x: F.x + 16, z: 15, emoji: '🏋️', wall: '#ffd94a', trim: '#1565d8', dark: '#4a3a08', floor: ['stripes', '#fff3b8', '#ffc917'],
    things: ['weights', 'plant', 'screen'],
    special: { icon: '🏋️', label: 'Training!', kind: 'run', dim: 1, sky: ['#6fc0f7', '#fbe7c6'], road: '#f3dfa6', line: '#ffffff', say: 'Training time! You can do it! Faster, faster!' },
    hello: 'Hi! Welcome to my training trailer. Ready to work out?',
  },
  {
    id: 'francesco', x: F.x + 30, z: 15, emoji: '🇮🇹', wall: '#f5f0e6', trim: '#1f9a4a', dark: '#12301c', floor: ['checker', '#f5f0e6', '#1f9a4a'],
    things: ['mirror', 'trophy', 'plant', 'tires'],
    special: { icon: '🎉', label: 'Party!', kind: 'party', colors: [0x1f9a4a, 0xffffff, 0xd81e1e], say: 'Bellissimo! Francesco is the fastest!' },
    hello: 'Ciao! Welcome to the trailer of Francesco. It is magnifico!',
  },
];
export const MACK = { x: TRAILERS[0].x, z: TRAILERS[0].z - 10.4 - 2.6, h: Math.PI }; // Mack is hitched to Lightning's trailer

const LEN = 10.4; // from the hitch to the back doors

// ctx: helpers from buildWorld (see world.js)
export function buildTrailers(scene, { colliders, animated, label }) {
  const mats = [];
  for (const T of TRAILERS) {
    const team = TEAM[T.id];
    T.name = team.name;
    T.door = { x: T.x, z: T.z + 5 }; // the foot of the ramp
    const g = makeTrailer(team, { open: true });
    g.rotation.y = Math.PI;
    g.position.set(T.x, 0, T.z - LEN);
    scene.add(g);
    for (const d of [1.4, 4.9, 8.4]) colliders.push({ x: T.x, z: T.z - LEN + d, r: 2 });
    const sign = label(`${T.emoji} ${team.name}`, T.wall === '#f5f0e6' ? T.trim : T.wall, T.wall === '#ffd94a' ? '#223' : '#fff', 11);
    sign.position.set(T.x, 6.6, T.z - 2);
    scene.add(sign);
    const mat = new THREE.Mesh(new THREE.RingGeometry(1.5, 2.1, 28), new THREE.MeshBasicMaterial({ color: 0xffd21f, transparent: true, opacity: 0.8, depthWrite: false })); // "come in here"
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(T.door.x, 0.13, T.door.z + 1.6);
    mat.userData.noShadow = true;
    scene.add(mat);
    mats.push(mat);
  }
  animated.push((t) => { for (const m of mats) m.scale.setScalar(1 + Math.sin(t * 4) * 0.1); });
  return TRAILERS;
}

// The trailer whose door the car is at: on the ramp, or close enough to be asked in.
export function trailerAt(x, z) {
  for (const T of TRAILERS) {
    const dx = Math.abs(x - T.x);
    const dz = z - T.z;
    if (dx < 7 && dz > 0 && dz < 14) return { T, onRamp: dx < 1.9 && dz < 4.2 };
  }
  return null;
}
