// The rules of the traffic jam puzzle (the 3D side of it is in jam.js).
// The car park is a grid of N x N spaces. Every car sits across or up-and-down and can only slide along its own
// length. Slide the others out of the way until the player's car can drive out of the exit on the right.
export const N = 6;
export const EXIT_ROW = 2;

// A level is a string with four digits for each car: x, y (its left / top space), how many spaces long it is,
// and which way it points (0 = across, 1 = up and down). The first car is the player's. They get harder as they
// go: the first takes 2 moves, the last takes 20. They were made by a little program that tries random car
// parks and keeps the ones that take just the right number of moves; add more here in the same way.
export const LEVELS = [
  '0220203033302231',
  '0220212133214321',
  '022040202121352010204221',
  '02201020412132212420',
  '0220003043201120323151211530',
  '022032313520413100202120',
  '022051213131533120213030',
  '02204131203130315121',
  '022040313420222152313221',
  '122025204520102102215221132044204031',
  '1220112003215421432124203131402014211020',
  '02201520042034303221103050312321',
  '12203421012111205121442104300320422131203020',
  '0220242134203031532151212121102000214520',
  '12200120242142210321503135303221202034202120',
  '02204131242052210421442032213520032015202021',
  '0220452011200321502143203430222120201421412100203121',
  '0220452024200331532131311530432141200120202040201321',
  '0220503121202321412132214420203000200120353015200331',
  '0220202151211530532113204221102133214421402031210021',
  '0220212140212530232133211421102051213121002103205421',
  '1220342042212421522135200330312010201421012154213030',
  '0220153004213420522100304021212022214520322114200320',
  '0220003041313221522115203420352004212121132030215421',
];
export const decode = (level) => level.match(/.{4}/g).map((q) => [...q].map(Number));

// Which spaces are taken: the number of the car on each one, or -1.
function grid(cars) {
  const g = new Int8Array(N * N).fill(-1);
  cars.forEach(([x, y, len, down], i) => { for (let k = 0; k < len; k++) g[down ? (y + k) * N + x : y * N + x + k] = i; });
  return g;
}
const where = (car) => car[car[3] ? 1 : 0]; // how far along its own line a car is

// How far car i can slide: [lowest, highest] place along its line.
export function range(cars, i) {
  const g = grid(cars);
  const [x, y, len, down] = cars[i];
  const at = (p) => g[down ? p * N + x : y * N + p];
  let lo = where(cars[i]);
  let hi = lo;
  while (lo > 0 && at(lo - 1) < 0) lo--;
  while (hi + len < N && at(hi + len) < 0) hi++;
  return [lo, hi];
}
export const moved = (cars, i, to) => cars.map((c, k) => (k !== i ? c : c[3] ? [c[0], to, c[2], 1] : [to, c[1], c[2], 0]));
export const solved = (cars) => cars[0][0] + cars[0][2] === N;

// The shortest way out: a list of moves [car, new place], or null if there is none.
// (Tries every car park one move away, then two moves away, and so on, never the same one twice.)
export function solve(cars) {
  const key = (c) => c.map(where).join('');
  const seen = new Map([[key(cars), null]]);
  let edge = [cars];
  while (edge.length) {
    const next = [];
    for (const now of edge) {
      if (solved(now)) {
        const moves = [];
        for (let k = key(now), from; (from = seen.get(k)); k = from.k) moves.unshift(from.move);
        return moves;
      }
      for (let i = 0; i < now.length; i++) {
        const [lo, hi] = range(now, i);
        for (let to = lo; to <= hi; to++) {
          if (to === where(now[i])) continue;
          const then = moved(now, i, to);
          const k = key(then);
          if (seen.has(k)) continue;
          seen.set(k, { k: key(now), move: [i, to] });
          next.push(then);
        }
      }
    }
    edge = next;
  }
  return null;
}
