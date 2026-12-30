import type { Pt2 } from '../../../types';
import { bays, lines } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { drawnFigure, rosette, type Paints } from '../../heroes/ringOrnament';
import { battens, BRONZE, CARVED, column, crown, door, flute, framed, frieze, gable, GOLD, GRANITE, granite, hair, IRON, LEAD, lion, mirrored, pierced, RIB, sash, SHEET, SMOOTH, STONE, type Crown } from './order';

/**
 * The long hall with a portico at either end, the wings with their corner temples, the low links and the middle wings with the roof storeys of 2023.
 * Own frame: x along the front to the north, z out towards the Ring, both from the middle of the front portico's edge; the plan is symmetrical about x = 0.
 * Plan and heights: city building model and laser survey; axes and members counted on the photographs in reference/landmarks/parlament.
 */

/** top of the granite floor, foot of the order */
export const G = 5.9;
export const B = 6.8;
/** underside of the entablature of wings and temples, its top; the same of the hall */
const A = 13.8;
const E = 15.4;
const HA = 19.1;
const HE = 21.6;
const RIDGE = 25.1;
const SMALL: Crown = { y0: A, frieze: 14.2, dentil: 14.78, top: E, out: 0.75 };
const GREAT: Crown = { y0: HA, frieze: 19.95, dentil: 20.55, top: HE, out: 0.95, brackets: 0.98, step: 0.32, deep: 1.1 };
export const PLINTH = '#aba597';
const MOSAIC = '#c39a3f';
const PAINTS: Paints[] = [
  { robe: '#8f3f35', cloak: '#c7a24a', skin: '#d3ab88', hair: '#4a3426', line: '#5b4630' },
  { robe: '#5f6f86', cloak: '#b9788a', skin: '#d8b08c', hair: '#6a4a2c', line: '#4b3f38' },
  { robe: '#d8cdb0', cloak: '#6d7f58', skin: '#cfa583', hair: '#2f2620', line: '#5a4c3a' },
];

/** plinth course and the smooth belt between granite and order */
export function belts(p: Part, path: Pt2[], top = B, out = 0) {
  p.run(path, [[0.02, 0.2], [0.16, 0.2], [0.16, 0.62], [0.1, 0.7], [0, 0.7]], PLINTH);
  p.run(path, [[0.045, G - 0.02], [0.1 + out, G], [0.1 + out, G + 0.42], [0.13 + out, G + 0.45], [0.13 + out, top - 0.2], [0.24 + out, top - 0.12], [0.24 + out, top], [-1.3, top + 0.01]], STONE);
}

const low = (x: number, w = 1.3): Win => ({ x, w, lo: 2.1, hi: 4.15 });
export function lowWindow(p: Part, o: Win, z: number) {
  sash(p, o, z - 0.32, 0.56);
  p.box(STONE, o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05, o.lo - 0.1, o.lo, z - 0.3, z + 0.1);
}
/** window of the main floor: frame, sill panel and low gable */
export function mainWindow(p: Part, x: number, z: number, lo = 7.75, hi = 10.7): Win {
  const o: Win = { x, w: 1.35, lo, hi };
  sash(p, o, z - 0.24);
  framed(p, o, z);
  p.box(STONE, x - 1.06, x + 1.06, B + 0.05, lo - 0.13, z, z + 0.05);
  gable(p, x, 1.4, hi + 0.68, z, 0.4);
  return o;
}

/** plain wall on a court with rows of windows */
export function plain(p: Part, l: number, top: number, rows: Pt2[], pitch = 3.3, m: Mat = SMOOTH, from = 0.2) {
  const n = Math.max(1, Math.floor((l - 0.8) / pitch));
  const list = rows.filter(([lo, hi]) => hi < top - 0.3 && lo > from + 0.2);
  if (!list.length) p.flat(m, 0, l, from, top, 0);
  list.forEach(([lo, hi], j) => {
    const [a, b] = [j ? (list[j - 1][1] + lo) / 2 : from, list[j + 1] ? (hi + list[j + 1][0]) / 2 : top];
    const wins = Array.from({ length: n }, (_, k): Win => ({ x: l / 2 + (k - (n - 1) / 2) * pitch, w: 1.15, lo, hi }));
    p.wall(m, 0, l, a, b, wins, 0, 0.22);
    for (const o of wins) {
      sash(p, o, -0.18, 0.68);
      p.surround(STONE, o, 0, 0.18, 0.05, 0.1);
    }
  });
  p.box(STONE, 0, l, G + 0.4, G + 0.6, 0, 0.09);
}

/** sloping cornice of a gable between two eaves, apex at (xm, ym); drawn from z back by `deep` */
function rakes(p: Part, x0: number, x1: number, y0: number, ym: number, z: number, out: number, deep = 0.5) {
  const xm = (x0 + x1) / 2;
  for (const s of [-1, 1]) {
    const e = s < 0 ? x0 : x1;
    const band = (a: number, b: number, back: number, front: number, m: Mat) => {
      const o: Pt2[] = [[e, y0 + a], [e, y0 + b], [xm, ym + b], [xm, ym + a]];
      p.prism(m, s > 0 ? o : o.reverse(), back, front);
    };
    band(-0.34, -0.16, z - deep, z + out * 0.45, STONE);
    band(-0.18, 0.08, z - deep, z + out * 0.9, STONE);
    band(0.06, 0.2, z - deep, z + out, STONE);
    band(0.2, 0.235, z - deep, z + out + 0.02, RIB);
  }
}

/** ceiling of sunk square panels between beams, seen from below; nx, nz panels */
function coffers(p: Part, x0: number, x1: number, z0: number, z1: number, y: number, nx: number, nz: number) {
  const [w, d] = [(x1 - x0) / nx, (z1 - z0) / nz];
  const under = (m: Mat, a: number, b: number, c: number, e: number, h: number, l: number) => p.quad(m, [a, h, c], [b, h, c], [b, h, e], [a, h, e], l);
  under(SMOOTH, x0, x1, z0, z1, y + 0.42, 0.7);
  for (let i = 0; i <= nx; i++) p.box(STONE, x0 + i * w - 0.2, x0 + i * w + 0.2, y, y + 0.42, z0, z1, true, 0.85);
  for (let j = 0; j <= nz; j++) p.box(STONE, x0, x1, y + 0.05, y + 0.42, z0 + j * d - 0.16, z0 + j * d + 0.16, true, 0.85);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const [a, b, c, e] = [x0 + i * w + 0.42, x0 + (i + 1) * w - 0.42, z0 + j * d + 0.38, z0 + (j + 1) * d - 0.38];
    p.box(CARVED, a, b, y + 0.22, y + 0.42, c, e, true, 0.8);
    p.box(STONE, a + 0.25, b - 0.25, y + 0.16, y + 0.24, c + 0.25, e - 0.25, true, 0.8);
  }
}

// ---------------------------------------------------------------- wings

/** front of a wing: thirteen windows between engaged columns towards the Ring, between pilasters at the back */
function wingFront(p: Part, l: number, round: boolean) {
  const axes = bays(0.5, l - 0.1, 13);
  const z = -0.9;
  const lows = axes.map((x, i) => (i === 6 ? { x, w: 1.7, lo: 0.2, hi: 3.9 } : low(x)));
  granite(p, 0, l, 0.2, G, 0, lows);
  lows.forEach((o, i) => i !== 6 && lowWindow(p, o, 0));
  // door in a stone frame under a flat hood
  const d = lows[6];
  door(p, d.x, d.w, 0.2, d.hi, -0.35, { rows: 4, light: 0.75 });
  p.surround(STONE, d, 0.045, 0.34, 0.12, 0);
  p.box(STONE, d.x - 1.35, d.x + 1.35, 4.34, 4.5, 0, 0.3);
  p.box(STONE, d.x - 1.45, d.x + 1.45, 4.5, 4.66, 0, 0.45);
  p.box(PLINTH, d.x - 1.5, d.x + 1.5, 0.2, 0.36, 0, 0.9);
  belts(p, [[0, 0], [l, 0]]);
  const wins = axes.map((x) => mainWindow(p, x, z));
  p.wall(SMOOTH, HW - HB, l + 0.8, B, A, wins, z, 0.24);
  hair(p, 0, l, B, A - 1, z, wins);
  const posts = lines(0.5, l - 0.1, 13);
  posts.forEach((x, i) => {
    if (i === 0 || i === 13) flute(p, i ? x - 0.4 : x + 0.2, 0.72, B, A, z, 0.32, 5);
    else if (round) column(p, x, z + 0.05, B, A, 0.42, { half: true });
    else flute(p, x, 0.8, B, A, z, 0.3);
  });
  // moulding at the foot of the capitals
  for (const y of [12.85, 13.5]) p.box(STONE, 0, l, y, y + 0.08, z, z + 0.06);
  crown(p, [[HW - HB, -0.5], [l + 0.6, -0.5]], SMALL);
  for (const x of lines(0.9, l - 0.5, 12)) lion(p, STONE, x, 15.26, 0.27, 0.12);
}

/** wing in its own frame, front at z = 0, 18.1 m deep */
function wing(l: number, round: boolean): Part {
  const p = new Part();
  wingFront(p, l, round);
  const eave = 0.22;
  const [y1, y2, y3] = [17.05, 18, 17.1];
  const x0 = HW - HB;
  battens(p, [x0, E, eave], [l, E, eave], [l, y1, -7.4], [x0, y1, -7.4]);
  // runs up onto the temple's roof
  p.tri(SHEET, [l, E, eave], [l + 6.2, y1, -7.4], [l, y1, -7.4]);
  for (let i = 1; i < 6; i++) {
    const [x, t] = [l + i * 0.98, (i * 0.98) / 6.2];
    p.limb(RIB, [x, E + (y1 - E) * t + 0.05, eave - (7.4 + eave) * t], [x, y1 + 0.05, -7.4], 0.07, 0.07, 4);
  }
  // strip of roof lights at the break, then sheet roof with its ridge
  p.quad(LEAD, [x0, y1, -7.4], [l + 6.2, y1, -7.4], [l - 2.6, y2, -13.4], [x0, y2, -13.4]);
  p.quad(LEAD, [l, y3, -18.1], [x0, y3, -18.1], [x0, y2, -13.4], [l - 2.6, y2, -13.4]);
  p.tri(LEAD, [l, y3, -18.1], [l - 2.6, y2, -13.4], [l + 6.2, y1, -7.4]);
  p.quad(SMOOTH, [l + 6.2, 15, -7.4], [l, 15, -18.1], [l, y3, -18.1], [l + 6.2, y1, -7.4]);
  for (const x of bays(2.4, l - 3.3, 11)) {
    const [a, b] = [x - 1.55, x + 1.55];
    for (const [k, m] of [[0, '#c6cbc8'], [0.08, 'sky#54707f']] as const) p.quad(m, [a + k, y1 + 0.16 + k * 0.3, -7.75 - k], [b - k, y1 + 0.16 + k * 0.3, -7.75 - k], [b - k, y1 + 0.36 + k * 0.3, -8.75 + k], [a + k, y1 + 0.36 + k * 0.3, -8.75 + k]);
    p.box('#b5bab6', a, b, y1, y1 + 0.16, -7.85, -7.75, true);
    p.box('#b5bab6', x - 0.04, x + 0.04, y1 + 0.2, y1 + 0.3, -8.6, -7.8);
  }
  // large lights with white blinds across the ridge
  for (const [x0, x1, n] of [[4.9, 14.3, 4], [19.8, 23.3, 2], [28.9, 38.3, 4]] as const) for (const s of [-1, 1]) {
    const at = (x: number, t: number, h = 0.3): V3 => [x, y2 + h - t * 0.27, -13.4 + s * t * 1.75];
    const q = (m: Mat, a: V3, b: V3, c: V3, d: V3) => (s > 0 ? p.quad(m, a, b, c, d) : p.quad(m, b, a, d, c));
    q('#c9cecb', at(x0 - 0.12, 1.06, 0.27), at(x1 + 0.12, 1.06, 0.27), at(x1 + 0.12, 0, 0.27), at(x0 - 0.12, 0, 0.27));
    const w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) q(n === 2 ? 'sky#5b7a88' : 'sky#dfe5e4', at(x0 + i * w + 0.07, 0.96), at(x0 + (i + 1) * w - 0.07, 0.96), at(x0 + (i + 1) * w - 0.07, 0.06), at(x0 + i * w + 0.07, 0.06));
    q('#a9afac', at(x0 - 0.12, 1.06, -0.1), at(x1 + 0.12, 1.06, -0.1), at(x1 + 0.12, 1.06, 0.27), at(x0 - 0.12, 1.06, 0.27));
    for (const [x, e] of [[x0 - 0.12, -1], [x1 + 0.12, 1]]) {
      const c: V3[] = [at(x, 0, -0.1), at(x, 1.06, -0.1), at(x, 1.06, 0.27), at(x, 0, 0.27)];
      if (e * s > 0) p.quad('#a9afac', c[1], c[0], c[3], c[2]);
      else p.quad('#a9afac', c[0], c[1], c[2], c[3]);
    }
  }
  // side towards the court
  p.on([l, -18.1], [0, -18.1], (q) => {
    plain(q, l, y3 - 0.1, [[1.5, 3.4], [7.6, 10.2], [12.8, 14.6]]);
    q.run([[0, 0], [l, 0]], [[0, y3 - 0.45], [0.1, y3 - 0.4], [0.3, y3 - 0.12], [0.3, y3], [0, y3 + 0.02]], STONE);
  });
  return p;
}

// ---------------------------------------------------------------- corner temples

export const TW = 14.7;
export const TD = 23.4;
/** temple at the end of a wing, front at z = 0; the outer side at x = TW is open to the street, the wing joins at x = 0. `paint`: bays of the side that show Hansen's colours */
function temple(sculpted: boolean, paint: number[] = [], painted = false): Part {
  const p = new Part();
  const m = TW / 2;
  // granite floor
  const front = [-2.26, 0, 2.26].map((k) => low(m + k, 1.25));
  granite(p, 0, TW, 0.2, G, 0, front);
  for (const o of front) lowWindow(p, o, 0);
  const posts = [3.65, 7.45, 11.25, 15.05, 18.85, 22.55];
  const axes = posts.slice(1).map((x, i) => (x + posts[i]) / 2);
  p.on([TW, 0], [TW, -TD], (q, l) => {
    const lows = axes.map((x) => low(x));
    granite(q, 0, l, 0.2, G, 0, lows);
    for (const o of lows) lowWindow(q, o, 0);
    const z = -0.7;
    const wins = axes.map((x) => mainWindow(q, x, z));
    q.wall(SMOOTH, posts[0] - 0.4, l, B, A, wins, z, 0.24);
    hair(q, posts[0] - 0.4, l - 0.3, B, A - 1, z, wins);
    posts.forEach((x, i) => flute(q, x, 0.8, B, A, z, 0.22, 7, paint.includes(i) || paint.includes(i - 1) ? GOLD : CARVED));
    axes.forEach((_, i) => {
      const [a, b] = [posts[i] + 0.4, posts[i + 1] - 0.4];
      if (!paint.includes(i)) {
        for (const y of [12.85, 13.5]) q.box(STONE, a, b, y, y + 0.08, z, z + 0.06);
        return;
      }
      frieze(q, a, b, 12.84, 13.72, z, i, i % 2 ? '#c9a24a' : '#d9ceb6', '#8f4336');
      // gilt feet, key pattern and rosettes on the architrave
      q.box(GOLD, a - 0.9, b + 0.9, 13.8, 13.92, -0.49, -0.43);
      q.box('#94402f', a - 0.9, b + 0.9, 13.93, 14.02, -0.45, -0.405);
      for (let k = 0; k < 10; k++) q.arc(GOLD, a - 0.7 + k * 0.5, 14.08, 0, 0.035, -0.42, -0.375, 0, Math.PI * 2, 6);
    });
    pierced(q, 1.35, 3.25, B + 0.02, B + 0.97, -0.95);
  });
  // inner return beside the wing
  p.on([0, -4.8], [0, 0], (q, l) => {
    granite(q, 0, l, 0.2, G, 0, []);
    pierced(q, 1.4, l - 1.35, B + 0.02, B + 0.97, -0.95);
  });
  belts(p, [[0, -4.8], [0, 0], [TW, 0], [TW, -TD]]);
  p.volume([[0, 0], [TW, 0], [TW, -4], [0, -4]], B - 0.1, B + 0.012, 'slab#cfc8b8', null);
  // six columns, tall windows behind them
  const c0 = 0.95;
  const xs = lines(c0, TW - c0, 5);
  xs.forEach((x, i) => column(p, x, -c0, B, A, 0.46, painted && i === 5 ? { cap: GOLD } : {}));
  for (let i = 0; i < 5; i++) pierced(p, xs[i] + 0.52, xs[i + 1] - 0.52, B + 0.02, B + 0.97, -c0);
  const back = -3.3;
  const tall = [-2.65, 0, 2.65].map((k): Win => ({ x: m + k, w: 1.45, lo: 7.05, hi: 11 }));
  p.wall(SMOOTH, 0.7, TW - 0.7, B, A, tall, back, 0.3);
  hair(p, 0.7, TW - 0.7, B, 12.6, back, tall);
  for (const o of tall) {
    sash(p, o, back - 0.26, 0.7);
    p.surround(STONE, o, back, 0.26, 0.08, 0.1);
    p.box(STONE, o.x - 1.05, o.x + 1.05, 11.35, 11.5, back, back + 0.24);
  }
  for (const x of [1.15, TW - 1.15]) flute(p, x, 0.8, B, A, back, 0.2);
  p.box(STONE, 1.6, TW - 1.6, 12.4, 12.55, back, back + 0.1);
  p.on([0.7, -5.4], [0.7, back], (q, l) => q.flat(SMOOTH, 0, l, B, A, 0));
  coffers(p, 0.7, TW - 0.7, back, -0.55, A, 5, 1);
  // back over the link
  p.on([TW, -TD], [0, -TD], (q, l) => {
    q.flat(GRANITE, 0, l, 0.2, G, 0);
    q.flat(SMOOTH, 0.7, l, B, A, -0.7);
    flute(q, 1.1, 0.8, B, A, -0.7, 0.2);
    q.box(STONE, 0, l, G, B, -0.7, 0.1);
  });
  const k = 0.5;
  crown(p, [[k, -5.8], [k, -k], [TW - k, -k], [TW - k, -TD + k], [0, -TD + k]], { ...SMALL, deep: 0.85 });
  p.on([TW, 0], [TW, -TD], (q) => posts.forEach((x) => lion(q, STONE, x - 0.02, 15.26, 0.27, 0.12)));
  // roof and gables
  const [x0, x1, top] = [-0.25, TW + 0.25, 17.35];
  const [z0, z1] = [0.05, -TD - 0.1];
  battens(p, [x1, E + 0.06, z0], [x1, E + 0.06, z1], [m, top, z1], [m, top, z0], { crest: true });
  battens(p, [x0, E + 0.06, z1], [x0, E + 0.06, z0], [m, top, z0], [m, top, z1]);
  p.limb(RIB, [m, top + 0.02, z0], [m, top + 0.02, z1], 0.09, 0.09, 6);
  rakes(p, x0, x1, E - 0.05, top - 0.1, -k, 0.75);
  p.prism(sculpted ? '#c8a558' : SMOOTH, [[k, E - 0.1], [TW - k, E - 0.1], [m, top - 0.2]], -k - 0.6, -k - 0.32);
  p.quad(STONE, [0, E + 0.01, -k - 0.4], [0, E + 0.01, 0.2], [TW, E + 0.01, 0.2], [TW, E + 0.01, -k - 0.4]);
  const r = new Part();
  rakes(r, x0, x1, E - 0.05, top - 0.1, 0, 0.6);
  r.prism(SMOOTH, [[k, E - 0.1], [TW - k, E - 0.1], [m, top - 0.2]], -0.4, 0);
  p.add(r, TW, 0, -TD + k, Math.PI);
  // stands of the figures on the corners and the top
  for (const x of [x0 + 0.3, x1 - 0.3]) p.box(STONE, x - 0.34, x + 0.34, E + 0.1, E + 0.5, -0.65, 0.12, true);
  p.box(STONE, m - 0.6, m + 0.6, top, top + 0.42, -0.6, 0.15, true);
  return p;
}

// ---------------------------------------------------------------- links

/** low gateway building between a temple and a chamber block, street front at z = 0, 11.3 m deep */
function link(l: number): Part {
  const p = new Part();
  const g: Win = { x: l / 2, w: 2.7, lo: 0.2, hi: 4.75 };
  granite(p, 0, l, 0.2, G, 0, [g]);
  door(p, g.x, g.w, 0.2, g.hi, -0.38, { rows: 5 });
  p.surround(STONE, g, 0.03, 0.42, 0.1, 0);
  p.box(STONE, g.x - 1.95, g.x + 1.95, 5.2, 5.4, 0, 0.24);
  belts(p, [[0, 0], [l, 0]], B - 0.1);
  // loggia of five windows between slim piers
  const top = 13.1;
  const wins = bays(0.2, l - 0.2, 5).map((x): Win => ({ x, w: 0.86, lo: 8.3, hi: 11.95 }));
  const z = -0.45;
  p.wall(SMOOTH, 0, l, B - 0.1, top, wins, z, 0.4);
  for (const o of wins) {
    sash(p, o, z - 0.34, 0.62);
    p.box(STONE, o.x - 0.47, o.x + 0.47, 8.18, 8.3, z, z + 0.12);
    p.box(STONE, o.x - 0.4, o.x + 0.4, B + 0.5, 8, z, z + 0.05);
  }
  for (const x of lines(0.2, l - 0.2, 5)) {
    p.box(STONE, x - 0.2, x + 0.2, B, 11.9, z, z + 0.14);
    p.box(STONE, x - 0.24, x + 0.24, 11.9, 12.05, z, z + 0.2);
    p.box(STONE, x - 0.24, x + 0.24, B, B + 0.25, z, z + 0.2);
  }
  p.run([[0, z], [l, z]], [[0.06, 12.15], [0.06, 12.3], [0.1, 12.32], [0.1, 12.5], [0.06, 12.52], [0.06, 12.72], [0.16, 12.8], [0.5, 12.86], [0.55, 13.08], [0, top + 0.03]], STONE);
  p.dentils(STONE, 0, l, 12.72, 12.82, z, z + 0.24, 0.24, 0.13);
  // sheet roof, highest along the middle of its length
  const d = 11.3;
  for (const s of [0, 1]) {
    const [a, b]: V3[] = [[s ? l : 0, top, 0.05], [s ? l : 0, top, -d]];
    const [c, e]: V3[] = [[l / 2, 13.8, -d], [l / 2, 13.8, 0.05]];
    if (s) p.quad(SHEET, a, b, c, e);
    else p.quad(SHEET, b, a, e, c);
  }
  p.prism(SMOOTH, [[0, top - 0.05], [l, top - 0.05], [l / 2, 13.75]], z, z + 0.02);
  p.lathe(LEAD, [[0.16, 13.6], [0.16, 14], [0.27, 14.02], [0.22, 14.16], [0, 14.24]], l / 2, -4, 10);
  p.on([l, -d], [0, -d], (q) => plain(q, l, top, [[1.5, 3.4], [7.8, 10.6]]));
  return p;
}

/** bridge between wing and block inside the courts: gravel roof behind a low parapet */
function bridge(p: Part, x0: number, x1: number, z0: number, z1: number) {
  const top = 17;
  p.volume([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0.2, top, '#8f8a7c', null);
  for (const [a, b] of [[[x1, z0], [x1, z1]], [[x0, z1], [x0, z0]]] as Pt2[][]) p.on(a, b, (q, l) => {
    plain(q, l, top + 0.35, [[1.5, 3.4], [7.6, 10.2], [12.8, 14.6]], 3);
    q.box(STONE, 0, l, top + 0.25, top + 0.4, -0.45, 0.14, true);
    q.box(STONE, 0, l, top - 0.05, top + 0.25, -0.4, 0, true);
  });
  p.box('#9aa09c', x1 - 2.6, x1 - 1.9, top, top + 0.7, z1 + 1.2, z1 + 1.9, true);
}

// ---------------------------------------------------------------- middle wings

const DECK = '#6a614c';
/** offices between hall and block, 18 m wide: two roof storeys of glass behind terraces, solar cells and planted decks since 2023 */
function middle(): Part {
  const p = new Part();
  const [x0, x1, z0, z1] = [12.3, 32.2, -36.3, -77.9];
  const top = 17.1;
  for (const f of [false, true]) {
    const q = new Part();
    // court side with its cornice; the frame of q starts at the wall
    const l = x1 - x0;
    plain(q, l, top, [[1.5, 3.4], [7.6, 10.4], [12.8, 14.8]]);
    q.run([[0, 0], [l, 0]], [[0.04, top - 0.7], [0.1, top - 0.62], [0.1, top - 0.4], [0.42, top - 0.2], [0.46, top], [0, top + 0.04]], STONE);
    // lean-to roof, terrace, glazed storey
    q.quad(LEAD, [0, top + 0.03, 0.1], [l, top + 0.03, 0.1], [l, 18.7, -3.2], [0, 18.7, -3.2]);
    q.quad(SMOOTH, [l, 18.1, -3.2], [0, 18.1, -3.2], [0, 18.7, -3.2], [l, 18.7, -3.2]);
    q.quad('slab#b9b4a6', [0, 18.12, -3.2], [l, 18.12, -3.2], [l, 18.12, -5.5], [0, 18.12, -5.5]);
    q.railing(IRON, 0.2, l - 0.2, 18.7, 0.55, -3.25, 0.14, 0.02);
    const panes = bays(1.2, l - 1.2, 10).map((x): Win => ({ x, w: 1.6, lo: 18.2, hi: 20.85 }));
    for (const o of panes) q.pane(o, -5.5, '#565c5c', 2, 1, 0.07, '#4b5d66');
    q.box('#7e8684', 0, l, 18.1, 18.2, -5.7, -5.45);
    for (const x of lines(1.2, l - 1.2, 10)) q.box('#6f7775', x - 0.14, x + 0.14, 18.1, 21, -5.7, -5.4);
    for (const [a, b] of [[0, 1.1], [l - 1.1, l]]) q.flat('#7b8482', a, b, 18.1, 20.9, -5.55);
    q.box('#8b9391', 0, l, 20.85, 21.25, -5.9, -4.9, true);
    // slope with a band of solar cells
    q.quad(LEAD, [f ? 0.6 : 0, 21.25, -5.2], [f ? l : l - 0.6, 21.25, -5.2], [f ? l : l - 0.6, 22.75, -10.6], [f ? 0.6 : 0, 22.75, -10.6]);
    for (const x of bays(1, l - 1, 9)) {
      const at = (u: number, t: number): V3 => [u, 21.25 + 1.5 * t + 0.09, -5.2 - 5.4 * t];
      q.quad('sky#33465c', at(x - 0.9, 0.7), at(x + 0.9, 0.7), at(x + 0.9, 0.97), at(x - 0.9, 0.97));
      q.quad('#8d9592', at(x - 0.96, 0.68), at(x + 0.96, 0.68), at(x + 0.96, 0.7), at(x - 0.96, 0.7));
    }
    // plants, tables and chairs of the terrace
    for (let i = 0; i < 9; i++) {
      const x = 1.6 + i * 2.05;
      const k = (i * 7 + (f ? 3 : 0)) % 5;
      if (k < 2) {
        q.box('#77736a', x - 0.3, x + 0.3, 18.12, 18.55, -4.1, -3.5, true);
        shrub(q, '#56703f', [x, 18.95, -3.8], [0.42, 0.5, 0.4]);
      } else {
        q.lathe('#c9c5ba', [[0.03, 18.12], [0.03, 18.84], [0.4, 18.85], [0.4, 18.88], [0, 18.88]], x, -4.4, 10);
        for (const s of [-1, 1]) {
          q.box('#c08368', x + s * 0.72 - 0.2, x + s * 0.72 + 0.2, 18.52, 18.57, -4.6, -4.2, true);
          q.box('#c08368', x + s * 0.9 - 0.02, x + s * 0.9 + 0.02, 18.57, 18.95, -4.6, -4.2, true);
          for (const [a, b] of [[-0.17, -4.57], [0.17, -4.57], [-0.17, -4.23], [0.17, -4.23]]) q.limb(IRON, [x + s * 0.72 + a, 18.12, b], [x + s * 0.72 + a, 18.52, b], 0.012, 0.012, 4);
        }
      }
    }
    if (f) p.add(q, x1, 0, z1, Math.PI);
    else p.add(q, x0, 0, z0);
  }
  // gable ends against hall and block
  for (const [x, s] of [[x0, -1], [x1 - 0.6, 1]]) {
    const o: Pt2[] = [[-41.8, 17], [-41.8, 21.25], [-46.9, 22.75], [-67.3, 22.75], [-72.4, 21.25], [-72.4, 17]];
    for (let i = 1; i + 1 < o.length; i++) {
      const [a, b, c]: V3[] = [o[0], o[i], o[i + 1]].map(([z, y]): V3 => [x, y, z]);
      if (s < 0) p.tri('#8b9391', a, b, c);
      else p.tri('#8b9391', a, c, b);
    }
  }
  // planted deck, two glass roofs on it
  p.volume([[x0, -46.8], [x1 - 0.6, -46.8], [x1 - 0.6, -67.4], [x0, -67.4]], 22.6, 22.78, DECK, '#8b9391');
  for (const [a, b] of [[14.3, 19.7], [25.4, 30.9]]) {
    p.box('#9aa3a0', a, b, 22.6, 23.35, -62.8, -51.8, true);
    for (const x of bays(a + 0.2, b - 0.2, 2)) for (const z of bays(-62.6, -52, 5)) {
      const [w, d] = [(b - a - 0.4) / 4 - 0.05, 1.01];
      p.quad('sky#3f6f80', [x - w, 23.38, z + d], [x + w, 23.38, z + d], [x + w, 23.38, z - d], [x - w, 23.38, z - d]);
    }
  }
  p.box('#9aa3a0', 20.1, 24.9, 22.78, 22.9, -67.2, -66.9, true);
  for (const z of [-50.4, -64.4]) {
    p.box('#b8beba', 21.3, 23.7, 22.78, 23.35, z - 0.7, z + 0.7, true);
    p.flat('#5d6664', 21.4, 23.6, 22.88, 23.25, z + 0.71);
  }
  return p;
}

// ---------------------------------------------------------------- long hall

/** painted figures on gold between two borders */
function mosaic(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, n: number) {
  p.flat(MOSAIC, x0, x1, y0, y1, z + 0.01);
  p.flat('#b9ae98', x0, x1, y0, y0 + (y1 - y0) * 0.3, z + 0.014);
  bays(x0 + 0.1, x1 - 0.1, n).forEach((x, i) => drawnFigure(p, PAINTS[(i * 2 + n) % 3], x, y0 + 0.06, z + 0.02, (y1 - y0) * (0.8 + 0.12 * ((i * 5) % 3) * 0.5), i % 2 ? 1 : -1, i % 3 === 0));
  for (const [a, b] of [[y0 - 0.09, y0], [y1, y1 + 0.09]]) p.box(STONE, x0, x1, a, b, z, z + 0.08);
}

const COLS = [1.655, 4.965, 8.275, 11.585];
/** wall face and half width of the granite base */
const HW = 12.25;
const HB = 13.4;
export const HD = 111.1;

function frontPortico(p: Part) {
  const [r, z] = [0.62, -1.7];
  for (const c of COLS) for (const s of [-1, 1]) column(p, s * c, z, B, HA, r);
  for (const c of COLS.slice(0, 2)) for (const s of [-1, 1]) column(p, s * c, -5.35, B, HA, r * 0.96);
  p.volume([[-HB, 0], [HB, 0], [HB, -10], [-HB, -10]], B - 0.2, B + 0.012, 'slab#d2cbbb', null);
  for (const s of [-1, 1]) {
    // piers with a mosaic between two pilasters
    const q = new Part();
    const [a, b, f] = [7.35, HW, -4.7];
    q.flat(SMOOTH, a, b, B, HA, f);
    hair(q, a + 1.3, b - 1.3, B, 13.6, f);
    for (const x of [a + 0.64, b - 0.64]) flute(q, x, 1.24, B, HA, f, 0.24);
    mosaic(q, a + 1.28, b - 1.28, 14, 17.2, f, 2);
    q.box(STONE, a + 1.26, b - 1.26, 13.62, 13.8, f, f + 0.16);
    frieze(q, a + 1.28, b - 1.28, 17.55, 18.95, f, 0);
    // sides of the recess
    q.on([a, -9.9], [a, f], (e, l) => {
      e.flat(SMOOTH, 0, l, B, HA, 0);
      hair(e, 0, l - 1.2, B, 13.6, 0);
      mosaic(e, 0.3, l - 1.35, 14, 17.2, 0, 3);
      frieze(e, 0.1, l - 1.3, 17.55, 18.95, 0, 1);
      flute(e, l - 0.62, 1.2, B, HA, 0, 0.1);
    });
    p.add(s > 0 ? q : mirrored(q), 0, 0, 0);
    // cheek blocks of the steps, lower one in front
    const [u, v] = s > 0 ? [9.45, HB] : [-HB, -9.45];
    p.box(GRANITE, u, v, 0.2, B - 0.5, 0, 0.95);
    p.box(STONE, u - 0.08, v + 0.08, B - 0.5, B - 0.12, -0.1, 1.05);
    p.box(STONE, u, v, B - 0.12, B, -0.1, 0.92);
  }
  // back wall with the bronze door in a frame of rosettes
  const w = -9.9;
  const d: Win = { x: 0, w: 3.3, lo: B, hi: 13.05 };
  p.wall(SMOOTH, -7.35, 7.35, B, HA, [d], w, 0.6);
  hair(p, -7.35, 7.35, B, 13.6, w, [{ ...d, w: 5 }]);
  bronzeDoor(p, d, w - 0.5);
  for (const [k, e] of [[0, 0.12], [0.16, 0.17], [0.3, 0.12]]) p.surround(STONE, { x: 0, w: d.w + k * 2, lo: B, hi: d.hi + k }, w, k === 0.3 ? 0.6 : 0.16, e, 0);
  for (let i = 0; i < 7; i++) {
    rosette(p, CARVED, -1.95 + i * 0.65, d.hi + 0.55, w + 0.12, 0.13);
    if (i < 6) for (const s of [-1, 1]) rosette(p, CARVED, s * 2.28, d.hi - 0.35 - i * 0.98, w + 0.12, 0.13);
  }
  p.box(STONE, -2.7, 2.7, 13.95, 14.1, w, w + 0.4);
  p.box(CARVED, -2.8, 2.8, 14.1, 14.32, w, w + 0.55);
  for (const s of [-1, 1]) p.box(STONE, s * 2.62 - 0.2, s * 2.62 + 0.2, 12.2, 12.5, w, w + 0.42);
  mosaic(p, -7.3, 7.3, 14.62, 17.2, w, 11);
  for (const x of bays(-7.35, 7.35, 4)) frieze(p, x - 1.8, x + 1.8, 17.55, 18.95, w, 0);
  coffers(p, -HW + 0.3, HW - 0.3, -4.7, -2.2, HA, 7, 1);
  coffers(p, -7.35, 7.35, -9.9, -4.9, HA, 5, 2);
}

/** door of bronze gratings between studded frames, four fields wide */
function bronzeDoor(p: Part, o: Win, z: number) {
  const m = '#3a332c';
  p.flat('warm#4a4238', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, z);
  const xs = [-1, -0.6, 0, 0.6, 1].map((k) => o.x + (k * o.w) / 2);
  const ys = [o.lo, o.lo + 0.9, o.lo + 1.9, o.lo + 3.9, o.lo + 5.5, o.hi];
  for (const y of ys) p.box(m, xs[0], xs[4], y - 0.09, y + 0.09, z, z + 0.12);
  for (const x of xs) p.box(m, x - 0.1, x + 0.1, o.lo, o.hi, z, z + 0.14);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) {
    const [a, b, c, d] = [xs[i] + 0.1, xs[i + 1] - 0.1, ys[j] + 0.09, ys[j + 1] - 0.09];
    if (!j) p.box(m, a, b, c, d, z, z + 0.08);
    else {
      const [nx, ny] = [Math.max(1, Math.round((b - a) / 0.4)), Math.max(1, Math.round((d - c) / 0.4))];
      for (let u = 0; u < nx; u++) for (let v = 0; v < ny; v++) {
        const [e, f, g, h] = [a + (u * (b - a)) / nx, a + ((u + 1) * (b - a)) / nx, c + (v * (d - c)) / ny, c + ((v + 1) * (d - c)) / ny];
        p.detail(0.05, () => {
          p.quad(m, [e, g - 0.02, z + 0.06], [f, h - 0.02, z + 0.06], [f, h + 0.02, z + 0.06], [e, g + 0.02, z + 0.06]);
          p.quad(m, [e, h - 0.02, z + 0.06], [f, g - 0.02, z + 0.06], [f, g + 0.02, z + 0.06], [e, h + 0.02, z + 0.06]);
          p.flat(m, f - 0.018, f + 0.018, g, h, z + 0.06);
          p.flat(m, e, f, h - 0.018, h + 0.018, z + 0.06);
        });
      }
    }
    p.ball(BRONZE, [xs[i], ys[j], z + 0.14], 0.045, 5);
  }
}

/** eight free columns before five tall windows on the Reichsratsstraße; drawn as seen from there, wall at z = -3.7 */
function backPortico(p: Part) {
  const z = -1.7;
  const xs = COLS.flatMap((c) => [-c, c]).sort((a, b) => a - b);
  for (const x of xs) column(p, x, z, B, HA, 0.62);
  for (let i = 0; i < 7; i++) pierced(p, xs[i] + 0.7, xs[i + 1] - 0.7, B + 0.02, B + 0.98, z);
  p.volume([[-HB, 0], [HB, 0], [HB, -5], [-HB, -5]], B - 0.2, B + 0.012, 'slab#cfc8b8', null);
  const lows = bays(-12.355, 12.355, 7).map((x) => low(x, 1.24));
  granite(p, -HB, HB, 0.2, G, 0, lows);
  for (const o of lows) lowWindow(p, o, 0);
  const w = -3.7;
  const tall = [-2, -1, 0, 1, 2].map((k): Win => ({ x: k * 3.31, w: 1.6, lo: 7.25, hi: 12.8 }));
  p.wall(SMOOTH, -HW, HW, B, HA, tall, w, 0.4);
  hair(p, -HW + 1.2, -7.8, B, 13.4, w);
  hair(p, 7.8, HW - 1.2, B, 13.4, w);
  for (const o of tall) {
    sash(p, o, w - 0.34, 0.6);
    p.box(WOODEN, o.x - 0.8, o.x + 0.8, 10.95, 11.15, w - 0.34, w - 0.2);
    for (const s of [-1, 1]) {
      p.box(STONE, o.x + s * 1.02 - 0.17, o.x + s * 1.02 + 0.17, B, 12.7, w, w + 0.12);
      p.box(STONE, o.x + s * 1.02 - 0.21, o.x + s * 1.02 + 0.21, 12.7, 12.86, w, w + 0.17);
    }
  }
  p.run([[-HW + 1.2, w], [HW - 1.2, w]], [[0.06, 12.86], [0.06, 13.1], [0.1, 13.12], [0.1, 13.35], [0.3, 13.5], [0.3, 13.62], [0, 13.66]], STONE);
  p.box(STONE, -HW + 1.2, HW - 1.2, 14.6, 14.78, w, w + 0.14);
  for (const x of [-HW + 0.66, HW - 0.66]) flute(p, x, 1.24, B, HA, w, 0.24);
  for (const x of bays(-HW + 1.3, HW - 1.3, 6)) frieze(p, x - 1.8, x + 1.8, 17.55, 18.95, w, 0);
  coffers(p, -HW + 0.3, HW - 0.3, w, -2.2, HA, 7, 1);
}
const WOODEN = '#7c4a2c';

function hall(): Part {
  const p = new Part();
  frontPortico(p);
  const q = new Part();
  backPortico(q);
  p.add(q, 0, 0, -HD, Math.PI);
  // long sides: antae at both ends, a band of carving under the entablature, plain windows low down in the courts
  const side = new Part();
  side.on([HW, -4.7], [HW, -HD + 3.7], (e, l) => {
    e.flat(SMOOTH, 0, l, 14.9, HA, 0);
    hair(e, 1.4, l - 1.4, 15, 17.4, 0);
    for (const [a, b, c] of [[0, 5.5, B], [5.5, 21.5, 14], [32.5, 72, 14], [82.5, l - 3.6, 14], [l - 3.6, l, B]]) if (c < 14.9) e.flat(SMOOTH, a, b, c, 14.9, 0);
    for (const [a, b] of [[21.5, 32.5], [72, 82.5]]) {
      const f = new Part();
      plain(f, b - a, 14.9, [[1.5, 3.4], [7.6, 10.4], [12.4, 14.2]], 3);
      e.add(f, a, 0, 0);
    }
    const n = 28;
    for (let i = 0; i < n; i++) frieze(e, 1.4 + (i * (l - 2.8)) / n, 1.4 + ((i + 1) * (l - 2.8)) / n, 17.55, 18.95, 0, i);
    flute(e, 0.66, 1.24, B, HA, 0, 0.1);
    flute(e, l - 0.66, 1.24, B, HA, 0, 0.1);
    for (const x of bays(0, l, 27)) lion(e, STONE, x, HE - 0.2, 0.93, 0.15);
  });
  // granite sides of the two bases
  for (const [a, b] of [[0, -9], [-104.9, -HD]]) side.on([HB, a], [HB, b], (e, l) => {
    granite(e, 0, l, 0.2, G, 0, []);
    if (a) {
      e.flat(IRON, l / 2 - 0.7, l / 2 + 0.7, 1.1, 3.6, 0.06);
      e.surround(STONE, { x: l / 2, w: 1.4, lo: 0.2, hi: 3.6 }, 0.05, 0.2, 0.06, 0);
    }
  });
  p.add(side, 0, 0, 0);
  p.add(mirrored(side), 0, 0, 0);
  p.on([HB, -HD + 3.6], [HB, -HD + 1.8], (e, l) => pierced(e, -0.9 + 0.2, l + 0.4, B + 0.02, B + 0.98, -1.8));
  p.on([-HB, -HD + 1.8], [-HB, -HD + 3.6], (e, l) => pierced(e, -0.4, l + 0.7, B + 0.02, B + 0.98, -1.8));
  belts(p, [[HB, -9], [HB, 0], [HB - 3.95, 0]].reverse() as Pt2[]);
  belts(p, [[-HB, -9], [-HB, 0], [-HB + 3.95, 0]]);
  belts(p, [[HB, -104.9], [HB, -HD], [-HB, -HD], [-HB, -104.9]]);
  const k = 12.2;
  crown(p, [[-k, -1.15], [k, -1.15], [k, -HD + 1.15], [-k, -HD + 1.15]], GREAT, STONE, true);
  // roof
  const [e, z0, z1] = [k + 0.95, -0.25, -HD + 0.25];
  battens(p, [e, HE + 0.04, z0], [e, HE + 0.04, z1], [0, RIDGE, z1], [0, RIDGE, z0], { crest: true });
  battens(p, [-e, HE + 0.04, z1], [-e, HE + 0.04, z0], [0, RIDGE, z0], [0, RIDGE, z1]);
  p.limb(RIB, [0, RIDGE + 0.03, z0], [0, RIDGE + 0.03, z1], 0.11, 0.11, 6);
  const slope = (x: number) => RIDGE - (Math.abs(x) * (RIDGE - HE)) / e;
  // glass over the vestibule, the hall of columns and the reception room
  for (const [a, b] of [[-12.2, -21.6], [-41.7, -72.7], [-78.4, -87.9]]) for (const s of [-1, 1]) {
    const at = (x: number, z: number, h: number): V3 => [s * x, slope(x) + h, z];
    const face = (m: Mat, i: V3, j: V3, g: V3, h: V3) => (s > 0 ? p.quad(m, i, j, g, h) : p.quad(m, j, i, h, g));
    const l = a - b;
    face('#9fb0ad', at(5.35, a + 0.25, 0.3), at(5.35, b - 0.25, 0.3), at(0, b - 0.25, 0.3), at(0, a + 0.25, 0.3));
    face('sky#4f7f86', at(5.1, a, 0.33), at(5.1, b, 0.33), at(0.12, b, 0.33), at(0.12, a, 0.33));
    face('#8a9692', at(5.35, a + 0.25, -0.1), at(5.35, b - 0.25, -0.1), at(5.35, b - 0.25, 0.3), at(5.35, a + 0.25, 0.3));
    for (const [z, f] of [[a + 0.25, 1], [b - 0.25, -1]]) {
      const c = [at(0, z, -0.1), at(5.35, z, -0.1), at(5.35, z, 0.3), at(0, z, 0.3)];
      if (f * s > 0) p.quad('#8a9692', c[0], c[1], c[2], c[3]);
      else p.quad('#8a9692', c[1], c[0], c[3], c[2]);
    }
    for (const x of lines(0.12, 5.1, 4).slice(1, 4)) face('#b9c8c5', at(x + 0.04, a, 0.36), at(x + 0.04, b, 0.36), at(x - 0.04, b, 0.36), at(x - 0.04, a, 0.36));
    for (const z of lines(b, a, Math.round(l / 1.05)).slice(1, -1)) face('#b9c8c5', at(5.1, z + 0.035, 0.37), at(5.1, z - 0.035, 0.37), at(0.12, z - 0.035, 0.37), at(0.12, z + 0.035, 0.37));
  }
  for (const s of [-1, 1]) for (const z of [-94.8, -97.9]) {
    const at = (x: number, w: number, h: number): V3 => [s * x, slope(x) + h, w];
    const o = [at(8.8, z + 1.4, 0.2), at(8.8, z - 1.4, 0.2), at(2.4, z - 1.4, 0.2), at(2.4, z + 1.4, 0.2)];
    if (s > 0) p.quad('sky#50616a', o[0], o[1], o[2], o[3]);
    else p.quad('sky#50616a', o[1], o[0], o[3], o[2]);
  }
  // hatches and vents
  for (const [x, z] of [[8.6, -31], [-8.4, -33], [8.2, -62], [-8.8, -79], [7.6, -103], [-7.4, -103]]) p.box('#b6beba', x - 0.4, x + 0.4, slope(x) - 0.3, slope(x) + 0.4, z - 0.4, z + 0.4, true);
  // gables: gilt ground behind the sculptures towards the Ring, bare stone at the back
  const g = new Part();
  const t: Pt2[] = [[-k, HE - 0.2], [k, HE - 0.2], [0, RIDGE - 0.25]];
  for (const [m, w, ry] of [['#c8a558', -1.15, 0], [SMOOTH, -HD + 1.15, Math.PI]] as const) {
    const f = new Part();
    rakes(f, -e, e, HE - 0.05, RIDGE - 0.1, 0, 0.92, 0.9);
    f.prism(m, t, -1.1, -0.72);
    f.quad(STONE, [-k, HE + 0.01, -0.9], [-k, HE + 0.01, 0.7], [k, HE + 0.01, 0.7], [k, HE + 0.01, -0.9]);
    for (const s of [-1, 1]) f.box(STONE, s * (e - 0.45) - 0.45, s * (e - 0.45) + 0.45, HE + 0.15, HE + 0.62, -0.3, 0.8, true);
    f.box(STONE, -0.95, 0.95, RIDGE, RIDGE + 0.5, -0.4, 0.75, true);
    g.add(f, 0, 0, w, ry);
  }
  p.add(g, 0, 0, 0);
  flag(p, 0, -5.2, RIDGE, 7.2, 3.1, 'austria');
  return p;
}

/** pole with a cloth that hangs in the wind */
export function flag(p: Part, x: number, z: number, y0: number, h: number, w: number, kind: 'austria' | 'europe' | 'vienna', r = 0.05, turn = 0.5) {
  const top = y0 + h;
  p.limb('#d9dad6', [x, y0 - 0.1, z], [x, top, z], r, r * 0.6, 8);
  p.ball(GOLD, [x, top + 0.06, z], 0.09, 8);
  const k = w * 0.62;
  const stripes: Mat[] = kind === 'austria' ? ['#c8202c', '#f1efe9', '#c8202c'] : kind === 'vienna' ? ['#f1efe9', '#c8202c'] : ['#1f3f93'];
  const n = 10;
  const at = (i: number, j: number): V3 => {
    const t = i / n;
    const s = w * t;
    const sway = Math.sin(t * 7 + j * 1.3) * 0.16 * t * w * 0.3;
    return [x + Math.cos(turn) * s * 0.93 + Math.sin(turn) * sway, top - 0.15 - j * k - t * t * w * 0.16 + Math.sin(t * 5) * 0.04, z - Math.sin(turn) * s * 0.93 + Math.cos(turn) * sway];
  };
  p.curve(() => {
    stripes.forEach((m, c) => {
      const [a, b] = [c / stripes.length, (c + 1) / stripes.length];
      for (let i = 0; i < n; i++) {
        const o = [at(i, b), at(i + 1, b), at(i + 1, a), at(i, a)];
        p.quad(m, o[0], o[1], o[2], o[3]);
        p.quad(m, o[1], o[0], o[3], o[2]);
      }
    });
  });
}

/** all but the chamber blocks and the ramp */
export function body(): Part {
  const all = new Part();
  all.add(hall(), 0, 0, 0);
  const half = new Part();
  const l = 57 - HB;
  half.add(wing(l, true), HB, 0, -8.95);
  // the back wing is the same house seen from the other street: turned round, it runs from its temple to the hall
  half.add(mirrored(wing(l, false)), HB, 0, -104.95, Math.PI);
  half.on([69.3, -27.9], [69.3, -34.8], (q, w) => q.add(link(w), 0, 0, 0));
  half.on([69.3, -79.4], [69.3, -86.5], (q, w) => q.add(link(w), 0, 0, 0));
  bridge(half, 28.4, 39.9, -27, -35.2);
  bridge(half, 28.4, 39.9, -79.2, -87);
  half.add(middle(), 0, 0, 0);
  all.add(half, 0, 0, 0);
  all.add(mirrored(half), 0, 0, 0);
  const [plain0, painted] = [temple(true), temple(true, [0], true)];
  all.add(plain0, 57, 0, -4.55);
  all.add(mirrored(painted), -57, 0, -4.55);
  all.add(mirrored(temple(false)), 57, 0, -109.55, Math.PI);
  all.add(temple(false, [3, 4]), -57, 0, -109.55, Math.PI);
  flag(all, 64.4, -9, 17.3, 6, 2.4, 'vienna', 0.045);
  flag(all, -64.4, -9, 17.3, 6, 2.4, 'europe', 0.045);
  chimneys(all);
  return all;
}

/** two gilt chimneys of the heating in the back courts, brick-red columns 32 m high */
function chimneys(p: Part) {
  const [BRICK, G2] = ['#b98d6f', GOLD];
  for (const s of [-1, 1]) {
    const [x, z] = [s * 23.1, -85.1];
    p.box(SMOOTH, x - 1.75, x + 1.75, 0.2, 11.3, z - 1.7, z + 1.7, true);
    p.box(STONE, x - 1.95, x + 1.95, 11.3, 11.7, z - 1.9, z + 1.9, true);
    p.lathe(BRICK, [[1.5, 11.7], [1.5, 12.4], [1.15, 12.7], [1.08, 13], [1.06, 18], [0.98, 24], [0.9, 27.3]], x, z, 24);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * 2 * Math.PI;
      p.detail(0.12, () => p.quad('#a97b60', [x + Math.sin(a - 0.05) * 1.075, 13, z + Math.cos(a - 0.05) * 1.075], [x + Math.sin(a + 0.05) * 1.075, 13, z + Math.cos(a + 0.05) * 1.075], [x + Math.sin(a + 0.05) * 0.915, 27.2, z + Math.cos(a + 0.05) * 0.915], [x + Math.sin(a - 0.05) * 0.915, 27.2, z + Math.cos(a - 0.05) * 0.915], 0.9));
    }
    for (const [y, r] of [[15.6, 1.09], [19.7, 1.06], [23.6, 1.01]]) {
      p.lathe(G2, [[r, y - 0.42], [r + 0.12, y - 0.38], [r + 0.12, y - 0.3], [r + 0.03, y - 0.25], [r + 0.03, y + 0.25], [r + 0.12, y + 0.3], [r + 0.12, y + 0.38], [r, y + 0.42]], x, z, 20);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 2 * Math.PI;
        p.ball(G2, [x + Math.sin(a) * (r + 0.05), y - 0.02, z + Math.cos(a) * (r + 0.05)], [0.13, 0.18, 0.13], 6);
      }
    }
    // composite capital, drum for four figures, crown and wire basket
    const c = new Part();
    c.lathe(G2, [[0.92, 0], [1.02, 0.05], [1.02, 0.15], [0.9, 0.2], [0.95, 0.75], [1.15, 1.1]], 0, 0, 20);
    for (let i = 0; i < 4; i++) {
      const f = new Part();
      for (const e of [-1, 1] as const) {
        f.arc(G2, e * 0.98, 0.95, 0, 0.42, 0.82, 1.12, 0, Math.PI * 2, 14);
        f.arc(G2, e * 0.98, 0.95, 0.3, 0.44, 1.12, 1.18, 0, Math.PI * 2, 14);
        f.ball(G2, [e * 0.98, 0.95, 1.14], [0.12, 0.12, 0.07], 6);
      }
      f.box(G2, -0.95, 0.95, 1.12, 1.36, 0.6, 1.14);
      for (let j = -2; j < 3; j++) f.ball(G2, [j * 0.24, 1.02, 1.05], [0.1, 0.13, 0.08], 5);
      c.add(f, 0, 0, 0, (i * Math.PI) / 2);
    }
    c.box(G2, -1.32, 1.32, 1.36, 1.6, -1.32, 1.32, true);
    c.lathe(G2, [[0.9, 1.6], [0.95, 1.7], [0.7, 1.9], [0.66, 3.0], [0.86, 3.15], [0.98, 3.35], [1.0, 3.5], [0.9, 3.56], [0.9, 3.66], [0, 3.66]], 0, 0, 20);
    for (let i = 0; i < 12; i++) c.limb(G2, [Math.sin(i * 0.5236) * 0.7, 1.95, Math.cos(i * 0.5236) * 0.7], [Math.sin(i * 0.5236) * 0.68, 3, Math.cos(i * 0.5236) * 0.68], 0.05, 0.05, 5);
    for (let i = 0; i < 4; i++) c.box(G2, Math.sin(i * 1.5708 + 0.785) * 1.2 - 0.24, Math.sin(i * 1.5708 + 0.785) * 1.2 + 0.24, 1.6, 1.68, Math.cos(i * 1.5708 + 0.785) * 1.2 - 0.24, Math.cos(i * 1.5708 + 0.785) * 1.2 + 0.24, true);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * 2 * Math.PI;
      const at = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
      const o = [at(0.82, 3.66), at(0.62, 3.75), at(0.6, 4.55), at(0.42, 4.95), at(0, 5.1)];
      for (let j = 0; j < 4; j++) c.limb(IRON, o[j], o[j + 1], 0.026, 0.026, 5);
    }
    for (const [r, y] of [[0.84, 3.72], [0.62, 4.1], [0.6, 4.55]]) for (let i = 0; i < 12; i++) c.limb(IRON, [Math.sin(i * 0.5236) * r, y, Math.cos(i * 0.5236) * r], [Math.sin((i + 1) * 0.5236) * r, y, Math.cos((i + 1) * 0.5236) * r], 0.022, 0.022, 4);
    c.limb(IRON, [0, 5, 0], [0, 6.1, 0], 0.03, 0.012, 5);
    p.add(c, x, 27.2, z);
  }
}
