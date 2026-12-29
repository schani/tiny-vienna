import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { BLOCK, E5, HOLLOW, N0, N1, N2, ORIEL, RING, S0, S1, S2, S3, S4, TILT, curved } from './plan';
import { ATTIC, BELT, BELTED, CAP, CAST, CORNICE, CORNICE_SKIN, CROWN, EAVE, FIRST, FRAME, FRIEZE, LOW, RAIL, SECOND, SHEET, STONE, banded, block, corner, framed, parapet, rough, spike, window } from './walls';

/** The straight fronts of the Urania, the block of rooms towards the canal with its oriel, and the mouldings that tie the building together. */

const OAK: Mat = '#2f4a40';
const TOPS: Pt2 = [EAVE, CAP];
const ALOFT: Pt2 = [BELT + 0.5, FRIEZE];
const GROUND: Pt2 = [0.2, BELT];

/** attic with block-framed windows and the balustrade over it; stone at the corners asked for */
function attic(p: Part, x0: number, x1: number, wins: Win[], left: boolean, right: boolean, rail = true) {
  rough(p, x0, x1, ...TOPS, wins);
  for (const o of wins) framed(p, o, { long: 0.4, short: 0.27, sill: false, head: 0.36 });
  for (const o of wins) p.box(SHEET, o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05, o.lo - 0.03, o.lo, -0.2, 0.14);
  if (left) corner(p, x0, 1, ...TOPS);
  if (right) corner(p, x1, -1, ...TOPS);
  if (rail) parapet(p, x0, x1, CAP + 0.5, RAIL);
}

/** one window over the other between corner stones; `below` leaves out the ground floor where something stands in front */
function axis(p: Part, len: number, x: number, w: number, left: boolean, right: boolean, below = true, wide = w) {
  const at = (s: Pt2) => window(x, w, s);
  rough(p, 0, len, ...ALOFT, [at(FIRST), at(SECOND)]);
  framed(p, at(FIRST));
  framed(p, at(SECOND), { head: 0.3 });
  attic(p, 0, len, [window(x, wide, ATTIC)], left, right);
  for (const [on, c, s] of [[left, 0, 1], [right, len, -1]] as [boolean, number, 1 | -1][]) if (on) {
    corner(p, c, s, ...ALOFT);
    corner(p, c, s, ...GROUND);
  }
  if (!below) return;
  rough(p, 0, len, ...GROUND, [at(LOW)]);
  framed(p, at(LOW), { lintel: false });
}

/** double door in a block frame, its tablet above; w wide up to `top` */
function door(p: Part, x: number, w: number, top: number) {
  const o: Win = { x, w, lo: 0.2, hi: top };
  p.wall('#dcd6c9', x - w / 2 - 0.3, x + w / 2 + 0.3, 0.2, top + 0.05, [o], 0.014, 0.42);
  banded(p, x - w / 2 - 0.5, x + w / 2 + 0.5, 0.2, top, [o], 0, 0.09);
  block(p, x - w / 2 - 0.5, x + w / 2 + 0.5, top + 0.02, top + 0.46, 0, 0.1);
  const z = -0.4;
  p.flat(OAK, x - w / 2, x + w / 2, 0.2, top, z);
  p.box(OAK, x - w / 2, x + w / 2, top - 0.95, top - 0.83, z, z + 0.09);
  p.flat('glass#4a565a', x - w / 2 + 0.1, x + w / 2 - 0.1, top - 0.8, top - 0.1, z + 0.02);
  for (const s of [-1, 1]) {
    const c = x + (s * w) / 4;
    const h = w / 4 - 0.02;
    p.box(OAK, c - h, c + h, 0.24, 1.0, z, z + 0.05);
    p.box(OAK, c - h + 0.12, c + h - 0.12, 0.36, 0.9, z + 0.05, z + 0.075);
    for (const [a, b] of [[c - h, c - h + 0.1], [c + h - 0.1, c + h]]) p.box(OAK, a, b, 1, top - 0.95, z, z + 0.05);
    p.flat('glass#4a565a', c - h + 0.1, c + h - 0.1, 1.05, top - 1.0, z + 0.02);
    p.detail(0.04, () => p.limb('metal#b9a36a', [x + s * 0.09, 1.0, z + 0.09], [x + s * 0.09, 1.45, z + 0.09], 0.018, 0.018, 8));
  }
  p.box(OAK, x - 0.035, x + 0.035, 0.24, top - 0.95, z, z + 0.075);
  p.box('#a9a59b', x - w / 2 - 0.05, x + w / 2 + 0.05, 0.16, 0.26, -0.42, 0.12);
}

const POSTERS: [Mat, Mat][] = [['#2b9fd6', '#f4f4ef'], ['#c2cc35', '#3b3d2a'], ['#e4652f', '#f6efe3'], ['#b8327e', '#f5e9ef']];
/** shop window with a poster in a hewn frame on the ground floor of the great hall */
function showcase(p: Part, x0: number, x1: number, i: number) {
  const x = (x0 + x1) / 2;
  const o: Win = { x, w: 1.95, lo: 0.95, hi: 3.15 };
  p.wall('#dcd6c9', x0, x1, 0.2, 4.25, [o], 0.02, 0.34);
  banded(p, x0, x1, 0.95, 3.15, [o], 0.02, 0.08);
  block(p, x0, x1, 0.2, 0.92, 0.02, 0.1);
  // flat arch of three stones
  for (const [a, b, c, d] of [[x0, x - 0.86, x0, x - 1.12], [x - 0.84, x + 0.84, x - 1.1, x + 1.1], [x + 0.86, x1, x + 1.12, x1]]) p.prism(STONE, [[a, 3.17], [b, 3.17], [d, 3.62], [c, 3.62]], 0.02, 0.1);
  block(p, x0, x1, 3.65, 4.25, 0.02, 0.13);
  const z = -0.3;
  const [ground, ink] = POSTERS[i % 4];
  p.pane(o, z, FRAME, 1, 1, 0.07, '#4a565c');
  p.flat(ground, o.x - 0.86, o.x + 0.86, 1.08, 3.0, z + 0.02);
  p.detail(0.1, () => {
    for (let k = 0; k < 4; k++) p.flat(ink, o.x - 0.72, o.x - 0.1 + 0.62 * ((k * 0.37 + i * 0.21) % 1), 2.62 - k * 0.3, 2.78 - k * 0.3, z + 0.024);
    p.flat(ink, o.x - 0.72, o.x - 0.2, 1.2, 1.27, z + 0.024);
  });
  p.box(SHEET, o.x - 1, o.x + 1, 0.92, 0.96, -0.3, 0.16);
}
/** flat glass case for a single poster */
function placard(p: Part, x: number, i: number) {
  p.box('#8c908c', x - 0.36, x + 0.36, 2.2, 3.5, 0, 0.1);
  p.flat(POSTERS[(i + 1) % 4][0], x - 0.3, x + 0.3, 2.26, 3.44, 0.104);
  p.detail(0.08, () => {
    for (let k = 0; k < 3; k++) p.flat('#f1efe6', x - 0.23, x + 0.05 + 0.06 * k, 3.18 - k * 0.14, 3.26 - k * 0.14, 0.108);
  });
}

/** street front of the great hall: four tall windows over the rough-cast ground floor */
function hall(p: Part, len: number) {
  const tall = [5.65, 9.6, 13.5, 17.25].map((x) => window(x, 1.9, [8.2, 12.45]));
  rough(p, 0, len, ...ALOFT, [...tall, window(1.5, 0.66, [12.85, 13.75])]);
  for (const o of tall) {
    framed(p, o, { long: 0.55, short: 0.36, head: 0.92, key: true, sill: false, glass: false, depth: 0.34 });
    // white cloth hangs behind the glass
    p.pane(o, -0.33, FRAME, 1, 1, 0.08, '#6b7674');
    p.flat('#c6c7bf', o.x - 0.88, o.x + 0.88, o.lo + 0.08, o.hi - 0.55, -0.322);
    for (let k = 1; k < 9; k++) p.flat('#b3b5ae', o.x - 0.88 + k * 0.196, o.x - 0.85 + k * 0.196, o.lo + 0.08, o.hi - 0.55, -0.318);
    for (const x of [-0.32, 0.32]) p.box(FRAME, o.x + x - 0.035, o.x + x + 0.035, o.lo, o.hi, -0.32, -0.22);
    for (const y of [9.45, 10.75, 11.9]) p.box(FRAME, o.x - 0.95, o.x + 0.95, y - 0.04, y + 0.04, -0.32, -0.225);
    p.box(STONE, o.x - 1.42, o.x + 1.42, 13.62, 13.76, 0, 0.2);
    p.box(STONE, o.x - 1.55, o.x + 1.55, 13.76, 13.94, 0, 0.38);
    p.quad(SHEET, [o.x - 1.55, 13.945, 0.38], [o.x + 1.55, 13.945, 0.38], [o.x + 1.55, 14.02, 0], [o.x - 1.55, 14.02, 0]);
    banded(p, o.x - 1.45, o.x + 1.45, 14.03, FRIEZE, [], 0, 0.07);
    p.box(STONE, o.x - 1.5, o.x + 1.5, 7.92, 8.19, 0, 0.1);
    p.box(SHEET, o.x - 1, o.x + 1, 8.18, 8.21, -0.3, 0.16);
  }
  // barred oval
  const n = 24;
  const oval = (r: number): Pt2[] => Array.from({ length: n }, (_, i): Pt2 => [1.5 + Math.cos((i / n) * 2 * Math.PI) * 0.33 * r, 13.3 + Math.sin((i / n) * 2 * Math.PI) * 0.45 * r]);
  const [i, m, o] = [oval(1), oval(1.02), oval(1.32)];
  p.flat('#2c3336', 1.14, 1.86, 12.8, 13.8, -0.095);
  p.curve(() => m.forEach((a, k) => {
    const [b, c, d] = [m[(k + 1) % n], o[(k + 1) % n], o[k]];
    p.quad(CAST, [...d, 0.02], [...c, 0.02], [...b, 0.02], [...a, 0.02]);
    p.quad(CAST, [...a, 0.02], [...b, 0.02], [...i[(k + 1) % n], -0.095], [...i[k], -0.095], 0.72);
  }));
  // the square opening round the oval is closed again
  p.curve(() => o.forEach((a, k) => {
    const b = o[(k + 1) % n];
    const far = ([x, y]: Pt2): Pt2 => { const [u, v] = [x - 1.5, y - 13.3]; const s = Math.max(Math.abs(u) / 0.45, Math.abs(v) / 0.62); return [1.5 + u / s, 13.3 + v / s]; };
    p.quad(CAST, [...far(a), 0.012], [...far(b), 0.012], [...b, 0.02], [...a, 0.02]);
  }));
  for (let k = -2; k <= 2; k++) p.limb('#454b4a', [1.5 + k * 0.12, 13.3 - 0.42 * Math.sqrt(1 - (k * 0.12 / 0.34) ** 2), -0.05], [1.5 + k * 0.12, 13.3 + 0.42 * Math.sqrt(1 - (k * 0.12 / 0.34) ** 2), -0.05], 0.013, 0.013, 6);
  attic(p, 0, len, [5.65, 9.6, 13.7, 17.65].map((x) => window(x, 1.9, ATTIC)), true, true);
  const cases = [[0.5, 3.35], [4.23, 7.1], [8.12, 11.0], [12.0, 14.85], [15.85, 18.7], [19.72, 22.55]];
  let from = 0;
  for (const [a, b] of [...cases, [len, len]]) {
    rough(p, from, a, 0.2, BELT);
    from = b;
  }
  for (const [a, b] of cases) rough(p, a, b, 4.25, BELT);
  cases.forEach(([a, b], k) => showcase(p, a, b, k));
  [3.79, 7.61, 11.5, 15.35, 19.21].forEach((x, k) => placard(p, x, k));
  p.box(STONE, 0, 0.5, 0.2, 0.75, 0, 0.09);
  p.box(STONE, 22.55, len, 0.2, 0.75, 0, 0.09);
  for (const [x, s] of [[0, 1], [len, -1]] as [number, 1 | -1][]) {
    corner(p, x, s, 0.75, BELT);
    corner(p, x, s, ...ALOFT);
  }
}

/** hollow corner wrapped in bands of stone from the street to the balustrade */
const nook = (a: Pt2, b: Pt2) => (p: Part) => curved(p, a, b, HOLLOW, (f, h) => {
  f.flat('#d9d3c6', -h, h, 0.2, CAP, 0);
  for (const [lo, hi] of [GROUND, ALOFT, TOPS]) banded(f, -h, h, lo, hi, [], 0, 0.1);
  f.box(STONE, -h, h, CAP + 0.5, RAIL, -0.33, 0.02);
});

/** room block towards the canal: rough-cast, hewn corners, its own small cornice and a balustrade round its terrace */
function blockFronts(p: Part) {
  const [E0, , E1, E2, W2, W1, W0, WALL] = BLOCK;
  const [lo, hi]: Pt2 = [2.9, 15.05];
  const upper: Pt2 = [12.35, 14.3];
  const lower: Pt2 = [8.0, 10.0];
  const side = (f: Part, x0: number, x1: number, wins: Win[], left: boolean, right: boolean, gate = false) => {
    rough(f, x0, x1, lo, hi, wins);
    for (const o of wins) {
      const tall = gate && o.lo < 9;
      framed(f, o, { lintel: !tall, sill: !tall, short: 0.13, long: 0.13, head: 0.22, depth: 0.22 });
    }
    if (left) corner(f, x0, 1, lo, hi, 1.0, 0.7);
    if (right) corner(f, x1, -1, lo, hi, 1.0, 0.7);
  };
  const pair = (x: number, w: number): Win[] => [window(x, w, lower), window(x, w, upper)];
  curved(p, E0, E1, -0.75, (f, h) => side(f, -h, h, [], false, true));
  p.on(E1, E2, (f, len) => side(f, 0, len, pair(2.9, 1.15), true, false));
  p.on(E2, W2, (f, len) => side(f, 0, len, [1.25, 3.15, 5.05].map((x) => window(x, 1.05, lower)), false, false));
  p.on(W2, W1, (f, len) => side(f, 0, len, pair(2.0, 1.1), false, true));
  curved(p, W1, W0, -0.85, (f, h) => side(f, -h, h, pair(0.1, 1.6), true, true), 0.5);
  p.on(W0, WALL, (f, len) => side(f, 0, len, [window(len / 2 + 0.3, 1.3, [7.3, 9.75]), window(len / 2 + 0.3, 1.3, upper)], false, false, true));
  const line = [E0, [1045.2, -612.9], [1044.3, -613.6], [1043.6, -614.5], E1, E2, W2, W1, [1026.0, -616.6], [1025.2, -615.85], [1024.1, -615.1], [1023.1, -614.8], W0, WALL] as Pt2[];
  p.run(line, [[-0.3, 14.95], [0.06, 14.95], [0.06, 15.2], [0.12, 15.24], [0.2, 15.42], [0.42, 15.5], [0.42, 15.72], [0.5, 15.8], [0.5, 15.86], [0.06, 15.96], [0.06, 16.12], [-0.34, 16.12], [-0.34, 15.95]], [STONE, STONE, STONE, STONE, STONE, STONE, STONE, STONE, SHEET, SHEET, STONE, STONE, STONE]);
  const rail = (f: Part, a: number, b: number) => parapet(f, a, b, 16.12, 17.1, -0.14);
  curved(p, E0, E1, -0.75, (f, h) => rail(f, -h, h), 0.4);
  p.on(E1, E2, (f, len) => rail(f, 0, len));
  p.on(W2, W1, (f, len) => rail(f, 0, len));
  curved(p, W1, W0, -0.85, (f, h) => rail(f, -h, h), 0.4);
  p.on(W0, WALL, (f, len) => rail(f, 0, len));
  oriel(p);
}

/** iron and glass bay on a stone corbel */
function oriel(p: Part) {
  const [y0, y1] = [10.25, 15.95];
  const M: Mat = 'metal#8d9493';
  const n = ORIEL.length;
  ORIEL.slice(0, -1).forEach((a, i) => p.on(a, ORIEL[i + 1], (f, len) => {
    const cols = i === 1 ? 4 : 3;
    for (let r = 0; r < 4; r++) for (let c = 0; c < cols; c++) {
      const [x, w, h] = [((c + 0.5) * len) / cols, len / cols, (y1 - 0.5 - y0 - 0.25) / 4];
      f.pane({ x, w, lo: y0 + 0.25 + r * h, hi: y0 + 0.25 + (r + 1) * h }, 0, M, 1, 1, 0.055, '#6d7f88');
    }
    f.box(M, 0, len, y0, y0 + 0.25, 0, 0.08);
    f.box(M, 0, len, y1 - 0.5, y1 - 0.1, 0, 0.08);
    for (const x of [0, len]) f.box(M, x - 0.07, x + 0.07, y0, y1 - 0.1, -0.05, 0.1);
    if (i === 1) f.box(M, len / 2 - 0.05, len / 2 + 0.05, y0, y1 - 0.1, 0, 0.11);
  }));
  const back = (q: Pt2, k: number): Pt2 => [q[0] + (1034.9 - q[0]) * k, q[1] + (-616.1 - q[1]) * k];
  // the corbel narrows in three curved steps down to the wall
  const rows: [number, number][] = [[0, y0 + 0.02], [-0.02, y0 - 0.12], [-0.02, y0 - 0.55], [0.1, y0 - 0.95], [0.32, y0 - 1.35], [0.62, y0 - 1.62], [0.95, y0 - 1.75]];
  p.curve(() => {
    for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i + 1 < n; i++) {
      const at = (q: Pt2, [k, y]: [number, number]): [number, number, number] => { const [x, z] = back(q, k); return [x, y, z]; };
      p.quad(STONE, at(ORIEL[i], rows[j + 1]), at(ORIEL[i + 1], rows[j + 1]), at(ORIEL[i + 1], rows[j]), at(ORIEL[i], rows[j]), 0.94);
    }
  });
  // sheet-metal roof with a slight fall, laid over the terrace behind
  const lip = ORIEL.map((q) => back(q, -0.09));
  p.run([lip[0], ...lip.slice(1)], [[-0.4, y1 - 0.12], [0, y1 - 0.12], [0.04, y1 + 0.06], [-0.2, y1 + 0.14]], '#6f7674');
  p.volume([...lip, [1031.6, -611.4], [1037.5, -610.7]], 16, 16.9, 'seam#9aa1a0', '#8b918f');
}

export function fronts(p: Part) {
  // canal side; the block hides the lower floors of the long wall
  p.on(...N0, (f, len) => attic(f, 0, len, [3.4, 7.4, 11.4, 15.4, 19.4].map((x) => window(x, 1.25, ATTIC)), false, true));
  p.on(...N0, (f, len) => rough(f, 0, len, 14.5, FRIEZE + 0.1));
  p.on(N0[1], N1[0], (f, len) => { f.flat('#d9d3c6', 0, len, 0.2, CAP, 0); for (const y of [GROUND, ALOFT, TOPS]) banded(f, 0, len, ...y); f.box(STONE, 0, len, CAP + 0.5, RAIL, -0.33, 0.02); });
  p.on(...N1, (f, len) => axis(f, len, len / 2 + 0.2, 1.6, true, true));
  p.on(...N2, (f, len) => axis(f, len, 1.75, 0.95, true, false));
  p.on(...S0, (f, len) => axis(f, len, len / 2, 0.85, false, false));
  p.on(S0[1], S1[0], (f, len) => {
    f.flat('#d9d3c6', 0, len, 0.2, CAP, 0);
    for (const y of [GROUND, ALOFT, TOPS]) banded(f, 0, len, ...y, [], 0, 0.06);
    f.box(STONE, 0, len, CAP + 0.5, RAIL, -0.33, 0.02);
  });
  p.on(...S1, (f, len) => {
    axis(f, len, len / 2, 1.75, true, true);
    // glazed notice case in three parts, outside steps to a landing under it
    const x = len / 2;
    f.box('#4b4540', x - 1.25, x + 1.25, 2.85, 4.55, 0, 0.12);
    for (const k of [-1, 0, 1]) {
      f.flat('#24344f', x + k * 0.81 - 0.37, x + k * 0.81 + 0.37, 2.95, 4.45, 0.124);
      f.detail(0.1, () => { for (let r = 0; r < 4; r++) f.flat(['#d9dcd8', '#8fb2c9', '#c9b27a'][(r + k + 1) % 3], x + k * 0.81 - 0.28, x + k * 0.81 + 0.1 + 0.05 * r, 4.1 - r * 0.33, 4.3 - r * 0.33, 0.128); });
    }
    const top = 1.05;
    f.box('#bdb8ac', x - 1.3, x + 1.3, 0.2, top, 0, 1.25);
    f.box('#d2cdc1', x - 1.35, x + 1.35, top - 0.1, top + 0.02, 0, 1.3);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
      const [a, b] = [x + s * (1.3 + i * 0.3), x + s * (1.6 + i * 0.3)];
      f.box('#c6c1b5', Math.min(a, b), Math.max(a, b), 0.2, top - (i + 1) * 0.142, 0, 1.25);
    }
    const rail = (a: Pt2, b: Pt2) => {
      f.limb('#30403b', [a[0], a[1] + 0.95, 1.18], [b[0], b[1] + 0.95, 1.18], 0.022, 0.022, 7);
      f.limb('#30403b', [a[0], a[1] + 0.15, 1.18], [b[0], b[1] + 0.15, 1.18], 0.013, 0.013, 6);
      const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.13);
      f.detail(0.03, () => { for (let i = 0; i <= n; i++) { const [u, v] = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]; f.limb('#30403b', [u, v + (i % 6 ? 0.15 : 0), 1.18], [u, v + 0.95, 1.18], i % 6 ? 0.008 : 0.017, i % 6 ? 0.008 : 0.017, 5); } });
    };
    rail([x - 1.3, top], [x + 1.3, top]);
    rail([x - 2.8, 0.34], [x - 1.3, top]);
    rail([x + 1.3, top], [x + 2.8, 0.34]);
  });
  nook(S1[1], S2[0])(p);
  p.on(...S2, hall);
  nook(S2[1], S3[0])(p);
  p.on(...S3, (f, len) => {
    const x = len / 2 - 0.1;
    axis(f, len, x, 1.15, true, true, false, 1.8);
    rough(f, 0, len, 4.5, BELT, [window(x, 1.15, LOW)]);
    rough(f, 0, x - 0.86, 0.2, 4.5);
    rough(f, x + 0.86, len, 0.2, 4.5);
    framed(f, window(x, 1.15, LOW), { lintel: false });
    block(f, x - 1.08, x + 1.08, 4.98, 5.33, 0, 0.09);
    door(f, x, 1.72, 4.45);
    // street sign and house number on the corner stones
    f.box('#24346b', len - 1.0, len - 0.12, 3.62, 3.82, 0.1, 0.125);
    f.box('#24346b', len - 0.72, len - 0.4, 3.2, 3.46, 0.1, 0.125);
    f.text('#f1f1ec', 'URANIASTRASSE', len - 0.56, 3.68, 0.085, 0.128, 0, 6.6);
    f.text('#f1f1ec', '1', len - 0.56, 3.26, 0.14, 0.128, 0);
  });
  p.on(...S4, (f, len) => axis(f, len, len * 0.56, 1.05, true, false));
  p.on(...E5, (f, len) => axis(f, len, len * 0.45, 1.0, false, false));
  blockFronts(p);

  // the corner behind the notched ends of the hewn blocks
  for (const [q, lo, hi] of [[N1[1], 0.2, CAP], [N1[0], 0.2, CAP], [S1[0], 0.2, CAP], [S1[1], 0.2, CAP], [S2[0], 0.2, CAP], [S2[1], 0.2, CAP], [S3[0], 0.2, CAP], [S3[1], 0.2, CAP], [BLOCK[2], 3, 15], [BLOCK[5], 3, 15], [BLOCK[6], 3, 15]] as [Pt2, number, number][]) p.lathe('#ddd7ca', [[0.085, lo], [0.085, hi]], q[0], q[1], 8);
  p.curve(() => p.run(RING, CORNICE, CORNICE_SKIN));
  p.run([...N1, N2[1]], BELTED, STONE);
  p.run([S0[0], S0[1], S1[0], S1[1], ...bow(S1[1], S2[0]), ...S2, ...bow(S2[1], S3[0]), ...S3, S4[1]], BELTED, STONE);
  p.run(E5, BELTED, STONE);
  p.run([...N0, ...N1, N2[1]], CROWN, STONE);
  p.run([S0[0], S0[1], S1[0], S1[1], ...bow(S1[1], S2[0]), ...S2, ...bow(S2[1], S3[0]), ...S3, S4[1]], CROWN, STONE);
  p.run(E5, CROWN, STONE);
  for (const [x, z] of [[1015.2, -612.45], [1021.95, -611.6], [1013.15, -595.75], [1019.95, -594.5], [1044.2, -591.55], [1051.15, -591.42]]) spike(p, x, z, (TILT * Math.PI) / 180);
}
const bow = (a: Pt2, b: Pt2): Pt2[] => { const i = RING.indexOf(a); const j = RING.indexOf(b); return RING.slice(i + 1, j); };
