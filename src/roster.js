// The big roster: every extra character, shared by the picture book and the 3D game.
// The first cars (Lightning, Mater, ...) are still defined in book/cars2d.js and drive/cars.js
// because each has its own hand-drawn shape. Everyone here is built from a "kind" (a body style)
// plus colours, so adding a car is one line:
//   [id, name, number, body colour, second colour, kind, { options }]
// kinds: stock · nextgen · gt · formula · sedan · coupe · small · suv · big
// options: f (a woman's voice), livery ('stripe' | 'flash' | 'split' | 'band' | 'flag' | 'plain'), lid, eyes, c3 (third colour)
// Colours are a best match to the films, not exact paint codes.

// The tabs of the car picker, in order.
export const GROUPS = [
  ['town', '⭐', 'Friends'],
  ['piston', '🏁', 'Piston Cup'],
  ['wgp', '🌍', 'Cars 2'],
  ['next', '⚡', 'Cars 3'],
];
// Which tab the hand-drawn cars belong to (everyone else there is a Friend).
const HOME = { king: 'piston', chick: 'piston', manny: 'piston', bobby: 'piston', francesco: 'wgp', storm: 'next', cruz: 'next', fritter: 'next' };

const TOWN = [
  ['sheriff', 'Sheriff', '', '#1c1c22', '#f4f4f4', 'sedan', { livery: 'split', lid: 'calm' }],
  ['red', 'Red', '', '#d81e1e', '#f4f4f4', 'big', { livery: 'stripe' }],
  ['mack', 'Mack', '', '#d81e1e', '#f4f4f4', 'big', { livery: 'band' }],
  ['lizzie', 'Lizzie', '', '#26262c', '#c9b8a0', 'small', { f: true, livery: 'plain', lid: 'calm' }],
  ['mia', 'Mia', '', '#d81e1e', '#ffffff', 'coupe', { f: true, livery: 'plain', lid: 'lash' }],
  ['tia', 'Tia', '', '#e0342b', '#ffd21f', 'coupe', { f: true, livery: 'plain', lid: 'lash' }],
];

// Piston Cup racers from the first film.
const PISTON = [
  ['rusty', 'Rusty Cornfuel', '4', '#f29a1f', '#c8281e', 'stock'],
  ['aiken', 'Aiken Axler', '28', '#f47a1f', '#1f5fd0', 'stock'],
  ['chuck', 'Chuck Armstrong', '33', '#7b3fa0', '#ffffff', 'stock'],
  ['dirkson', "Dirkson D'Agostino", '34', '#7fcfbf', '#ffffff', 'stock'],
  ['racingtire', 'Kevin Racingtire', '35', '#6fb7e8', '#2e9b4f', 'stock'],
  ['eugene', 'Eugene Carbureski', '36', '#e84a8a', '#ffffff', 'stock'],
  ['shields', 'Ryan Shields', '39', '#9b7fd6', '#ffd21f', 'stock'],
  ['ruby', 'Ruby "Easy" Oaks', '51', '#3f7fd6', '#ffffff', 'stock'],
  ['claude', 'Claude Scruggs', '52', '#f2d21f', '#ffffff', 'stock', { livery: 'split' }],
  ['blamer', 'Johnny Blamer', '54', '#8a2a3a', '#e8d9b0', 'stock'],
  ['brush', 'Brush Curber', '56', '#f0f0f4', '#8a3fb8', 'stock'],
  ['billy', 'Billy Oilchanger', '58', '#f08a1f', '#2a2a33', 'stock'],
  ['cleanair', 'James Cleanair', '61', '#2e9b4f', '#ffffff', 'stock'],
  ['revkins', 'Lee Revkins', '63', '#a03fa8', '#ffffff', 'stock'],
  ['winford', 'Winford Rutherford', '64', '#d83a3a', '#f2f2f2', 'stock'],
  ['floyd', 'Floyd Mulvihill', '70', '#3f8fe0', '#ffffff', 'stock'],
  ['misti', 'Misti Motorkrass', '73', '#2f5fc0', '#e0342b', 'stock'],
  ['slider', 'Slider Petrolski', '74', '#f2b21f', '#1c1c22', 'stock'],
  ['crusty', 'Crusty Rotor', '76', '#2a4f9a', '#f2d21f', 'stock'],
  ['haul', 'Haul Inngas', '79', '#e8c21f', '#c8281e', 'stock'],
  ['sage', 'Sage VanDerSpin', '80', '#7fcf5f', '#e84a3a', 'stock'],
  ['darren', 'Darren Leadfoot', '82', '#d94fa8', '#ffe24a', 'stock'],
  ['davey', 'Davey Apex', '84', '#a3262e', '#ffd21f', 'stock'],
  ['ponchy', 'Ponchy Wipeout', '90', '#e8582a', '#ffffff', 'stock'],
  ['murray', 'Murray Clutchburn', '92', '#c8281e', '#2f5fc0', 'stock'],
  ['ernie', 'Ernie Gearson', '93', '#3fbf9f', '#ffffff', 'stock'],
  ['candyman', 'Greg Candyman', '101', '#3fa84f', '#e0342b', 'stock'],
  ['carlow', 'Ralph Carlow', '117', '#2a3f8a', '#f2d21f', 'stock'],
  ['shiftright', 'Kevin Shiftright', '121', '#f0f0f4', '#e0342b', 'stock'],
  ['todd', 'Todd Marcus', '123', '#d8282e', '#ffd21f', 'stock'],
];

// Cars 2: the World Grand Prix racers, then the spies and the lemons.
const WGP = [
  ['lewis', 'Lewis Hamilton', '2', '#1c1c22', '#f2d21f', 'gt', { livery: 'flash' }],
  ['max', 'Max Schnell', '4', '#5a5f6a', '#f2c81f', 'gt', { livery: 'flag', c3: '#d81e1e' }],
  ['miguel', 'Miguel Camino', '5', '#c8281e', '#f2c81f', 'gt', { livery: 'flag', c3: '#2e8f4f' }],
  ['raoul', 'Raoul ÇaRoule', '6', '#2a5fd0', '#ffffff', 'gt', { livery: 'flag', c3: '#d81e1e' }],
  ['shu', 'Shu Todoroki', '7', '#f4f4f4', '#d81e1e', 'nextgen', { livery: 'flash' }],
  ['carla', 'Carla Veloso', '8', '#2fa84f', '#f2d21f', 'nextgen', { f: true, livery: 'flag', c3: '#2a5fd0', lid: 'lash' }],
  ['nigel', 'Nigel Gearsley', '9', '#1f5f3a', '#f2f2f2', 'gt', { livery: 'stripe' }],
  ['rip', 'Rip Clutchgoneski', '10', '#f08a1f', '#2e9b4f', 'formula', { livery: 'stripe' }],
  ['gorvette', 'Jeff Gorvette', '24', '#f2c81f', '#c8281e', 'gt', { livery: 'flag', c3: '#2a5fd0' }],
  ['finn', 'Finn McMissile', '', '#7f9fc0', '#d9dde6', 'sedan', { livery: 'plain', lid: 'calm' }],
  ['holley', 'Holley Shiftwell', '', '#b03fa0', '#ffffff', 'coupe', { f: true, livery: 'plain', lid: 'lash' }],
  ['redline', 'Rod "Torque" Redline', '', '#2f5fc0', '#ffffff', 'stock', { livery: 'stripe' }],
  ['axlerod', 'Miles Axlerod', '', '#7a8f5f', '#d9dde6', 'suv', { livery: 'plain' }],
  ['topolino', 'Uncle Topolino', '', '#e8d9a0', '#8a5a2b', 'small', { livery: 'plain', lid: 'calm' }],
  ['mama', 'Mama Topolino', '', '#8a3a5a', '#f2e6c8', 'small', { f: true, livery: 'plain', lid: 'lash' }],
  ['profz', 'Professor Z', '', '#5f7f4f', '#c9b8a0', 'small', { livery: 'plain', lid: 'angry' }],
  ['grem', 'Grem', '', '#e88a2a', '#7a4a22', 'small', { livery: 'band', lid: 'angry' }],
  ['acer', 'Acer', '', '#6fa84f', '#7a4a22', 'small', { livery: 'band', lid: 'angry' }],
];

// Cars 3: the next-generation racers, then the legends and friends.
const NEXT = [
  ['flip', 'Flip Dover', '00', '#2a2a33', '#f2c81f', 'nextgen'],
  ['mcpillar', 'J.D. McPillar', '4', '#f29a1f', '#c8281e', 'nextgen'],
  ['spikey', 'Spikey Fillups', '5', '#1f8f8f', '#f2f2f2', 'nextgen'],
  ['bubba', 'Bubba Wheelhouse', '6', '#a03fa8', '#ffffff', 'nextgen'],
  ['roamin', "Chris Roamin'", '11', '#d83a2a', '#f2c81f', 'nextgen'],
  ['rodcap', 'Harvey Rodcap', '15', '#3f7fd6', '#ffffff', 'nextgen'],
  ['swervez', 'Danny Swervez', '19', '#3a2a7a', '#f08a1f', 'nextgen'],
  ['laney', 'Ryan "Inside" Laney', '21', '#f0f0f4', '#2f8fe0', 'nextgen'],
  ['racelott', 'Chase Racelott', '24', '#2e9b4f', '#ffffff', 'nextgen'],
  ['treadless', 'Tim Treadless', '28', '#f47a1f', '#1f5fd0', 'nextgen'],
  ['spinner', 'Cam Spinner', '31', '#c8281e', '#f2f2f2', 'nextgen'],
  ['truncan', 'Ed Truncan', '33', '#7b3fa0', '#ffffff', 'nextgen'],
  ['lapage', 'Steve "Slick" LaPage', '34', '#7fcfbf', '#ffffff', 'nextgen'],
  ['mixon', 'Rich Mixon', '36', '#e84a8a', '#ffffff', 'nextgen'],
  ['rotor', 'Michael Rotor', '39', '#9b7fd6', '#ffd21f', 'nextgen'],
  ['clocker', 'Aaron Clocker', '48', '#a3262e', '#ffd21f', 'nextgen'],
  ['curbler', 'Herb Curbler', '54', '#8a2a3a', '#e8d9b0', 'nextgen'],
  ['depedal', 'Barry DePedal', '64', '#d83a3a', '#f2f2f2', 'nextgen'],
  ['reverick', 'Jim Reverick', '67', '#23252e', '#2fd4ff', 'nextgen'],
  ['hollis', 'H.J. Hollis', '68', '#6a2fb8', '#7ee03a', 'nextgen'],
  ['gunzit', 'Richie Gunzit', '70', '#3f8fe0', '#ffffff', 'nextgen'],
  ['carcia', 'Dan Carcia', '80', '#7fcf5f', '#e84a3a', 'nextgen'],
  ['camber', 'Conrad Camber', '82', '#d94fa8', '#ffe24a', 'nextgen'],
  ['conrev', 'Paul Conrev', '90', '#e8582a', '#ffffff', 'nextgen'],
  ['shifter', 'Sheldon Shifter', '92', '#c8281e', '#2f5fc0', 'nextgen'],
  ['newwin', 'George New-Win', '121', '#f0f0f4', '#e0342b', 'nextgen'],
  ['carvers', 'Jonas Carvers', '123', '#d8282e', '#ffd21f', 'nextgen'],
  ['cal', 'Cal Weathers', '42', '#2aa7e0', '#ffd21f', 'stock', { livery: 'stripe' }],
  ['swift', 'Bobby Swift', '19', '#6a3fb0', '#f08a1f', 'stock'],
  ['brick', 'Brick Yardley', '24', '#2e9b4f', '#ffffff', 'stock'],
  ['smokey', 'Smokey', '', '#8a6a4a', '#d9c8a8', 'suv', { livery: 'plain', lid: 'calm' }],
  ['sterling', 'Sterling', '', '#b8bcc8', '#2a2a33', 'coupe', { livery: 'plain' }],
  ['natalie', 'Natalie Certain', '', '#b82a3a', '#f2f2f2', 'coupe', { f: true, livery: 'plain', lid: 'lash' }],
  ['louise', 'Louise Nash', '94', '#7fb0e0', '#ffffff', 'sedan', { f: true, livery: 'plain', lid: 'lash' }],
  ['river', 'River Scott', '34', '#3a3a44', '#f2f2f2', 'sedan', { livery: 'plain' }],
  ['moon', 'Junior Moon', '11', '#26262c', '#f2c81f', 'sedan', { livery: 'plain' }],
];

const EYES = ['#2b7fd9', '#7a4a1e', '#4c9a3a', '#3d8a8a', '#2b5fa8'];
const LIVERIES = ['stripe', 'flash', 'split', 'band'];
// A steady number from an id, so each car always gets the same eyes, livery and voice.
export const pick = (id, n) => [...id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % n;

const build = (rows, group) => rows.map(([id, name, number, color, accent, kind, o = {}]) => ({
  id, name, number, color, accent, kind, group,
  type: kind === 'formula' ? 'formula' : 'racer',
  eyes: EYES[pick(id, EYES.length)],
  livery: LIVERIES[pick(id + 'x', LIVERIES.length)],
  ...o,
}));

export const MORE = [...build(TOWN, 'town'), ...build(PISTON, 'piston'), ...build(WGP, 'wgp'), ...build(NEXT, 'next')];
export const groupOf = (spec) => spec.group || HOME[spec.id] || 'town';
