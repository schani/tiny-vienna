import { roofCross, weathercock, orb } from './finials';
import type { Kit, Opening, Tint, V2, V3 } from './churchKit';
import { band, cornice, outline } from './churchKit';

const WHITE = '#efece3';
const OCHRE = '#e2d9bf';
const CAP = '#d6ccb0';
const STONE = '#b3ab9b';
const SHEET = '#5d6462';
const COPPER = 'sheet:#93c2ae';
const PATINA = '#8dbda9';
const RIB = '#85b3a0';
const DARK_COPPER = '#5f8576';
const PORTAL = '#7d7c80';
const FRAME = '#838180';
const BASE = '#77767a';
const CORNICE = '#8f8c8c';
const BELL = '#d6d2ca';
const STEP = '#b3aba0';
const LEAD = '#3b3c41';
const ROOF_LEAD = '#4a4a4e';
const WOOD = '#3f2a20';
const WOOD_LIGHT = '#5e3224';
const GOLD = 'gilt:#e0b040';
const GLASS = 'glass:#434a4e';
const SLATS = '#3a3430';

/** n steps along a curve */
const bend = (n: number, f: (u: number) => V2): V2[] => Array.from({ length: n + 1 }, (_, i) => f(i / n));

const TOWER: [number, number, number] = [9.65, 16.95, -0.34];
/** wall line of the right half, from the front past tower, side chapels and choir to the crown of the apse */
const HALF: V2[] = [
  [3.3, 21.3], [6.05, 20.4], [6.33, 19], [11.23, 20.27], [12.97, 15.37], [10.7, 14.4], [10, 11.6], [11.2, 8],
  [12.4, 7], [13.05, 5.2], [13.5, 2.9], [13.5, -3.3], [13.05, -5.3], [12.4, -6.9], [11.3, -7.4], [9.4, -11], [6, -13.9], [5.3, -14.6],
  [5.3, -24.6], [5.2, -25.7], [4.9, -26.6], [3.1, -28.35], [2.2, -28.85], [1.15, -29.1], [0, -29.1],
];
const FULL: V2[] = [...HALF.slice(0, 17), ...HALF.slice(0, 17).reverse().map(([x, z]): V2 => [-x, z])];

/** hollow of a round-headed niche behind a wall front at z, its head a fluted shell */
export function hollowOut(k: Kit, t: Tint, o: Opening, z: number, deep: number, flutes = 0) {
  const r = o.w / 2;
  const y1 = o.y + o.h - r;
  const back = (a: number): V2 => [o.x - Math.cos(a) * r, z - Math.sin(a) * deep];
  k.smooth(() => {
    for (let i = 0; i < 16; i++) {
      const [p, q] = [back((i / 16) * Math.PI), back(((i + 1) / 16) * Math.PI)];
      k.quad(t, [p[0], o.y, p[1]], [q[0], o.y, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], 0.9);
    }
    const n = flutes ? 32 : 16;
    const at = (i: number, j: number): V3 => {
      const [a, u] = [(j / n) * Math.PI, Math.sin((i * Math.PI) / 16)];
      return [o.x + Math.cos(a) * r * u, y1 + Math.sin(a) * r * u, z - deep * Math.sqrt(1 - u * u) - (flutes ? Math.abs(Math.sin((a * flutes))) * 0.05 * u * (1 - u ** 6) : 0)];
    };
    for (let i = 0; i < 8; i++) for (let j = 0; j < n; j++) k.quad(t, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), 0.9);
  }, 50);
  k.roof(t, [[o.x - r, o.y, z], [o.x + r, o.y, z], [o.x + r, o.y, z - deep], [o.x - r, o.y, z - deep]]);
  return bend(16, (u) => back(u * Math.PI));
}
/** hole in the wall for a niche of its own */
export const cut = (o: Opening): Opening => ({ ...o, fill: null, deep: 0.02 });

const NICHE = '#cfc4a6';
const [LOW, HIGH] = [5.6, 17];
const niche = (y: number): Opening => ({ x: 0, y, w: 1.35, h: 3.1, top: 'round' });
/** niche of the front: pilasters with imposts, shell head, keystone, gable, sill on a shell console */
function saint(k: Kit, y: number, kind: 'tri' | 'seg') {
  const o = niche(y);
  const spring = y + 2.42;
  const rim = hollowOut(k, NICHE, o, 0, 0.62, 9);
  const impost: V2[] = [[0, spring - 0.12], [0.03, spring - 0.1], [0.03, spring - 0.05], [0.07, spring], [0.12, spring + 0.03], [0.12, spring + 0.1], [0, spring + 0.13]];
  k.mould(OCHRE, rim, impost.map(([d, h]): V2 => [d * 0.7, h]));
  for (const s of [-1, 1]) {
    const [a, b] = [s * 0.88 - 0.2, s * 0.88 + 0.2];
    k.box(OCHRE, a, b, y, spring, 0, 0.13);
    k.mould(OCHRE, [[a, 0], [a, 0.13], [b, 0.13], [b, 0]], impost);
  }
  const top = y + 3.52;
  const arch = bend(20, (u): V2 => [Math.cos(u * Math.PI) * 0.8, spring + 0.13 + Math.sin(u * Math.PI) * 0.72]);
  k.slab(OCHRE, [[1.08, spring + 0.13], [1.08, top], [-1.08, top], [-1.08, spring + 0.13], ...arch.reverse()], 0, 0.09);
  k.arc(OCHRE, 0, spring, 0.675, 0.8, 0, 0.14);
  k.slab(OCHRE, [[-0.15, y + 3.02], [0.15, y + 3.02], [0.24, top], [-0.24, top]], 0, 0.24);
  k.mould(OCHRE, [[-1.12, 0], [-1.12, 0.13], [1.12, 0.13], [1.12, 0]], [[0, top], [0.04, top + 0.02], [0.05, top + 0.12], [0, top + 0.13]]);
  k.pediment(OCHRE, WHITE, -1.26, 1.26, y + 3.68, 0.92, 0.05, 0.42, 0.15, kind);
  // statue's steps, sill and console
  k.box(WHITE, -0.6, 0.6, y, y + 0.14, -0.5, 0.12);
  k.box(WHITE, -0.52, 0.52, y + 0.14, y + 0.3, -0.45, 0.04);
  k.mould(OCHRE, [[-1.22, 0], [-1.22, 0.18], [-0.45, 0.18], [-0.45, 0.26], [0.45, 0.26], [0.45, 0.18], [1.22, 0.18], [1.22, 0]], [[-0.1, y - 0.3], [0, y - 0.28], [0.02, y - 0.2], [0.08, y - 0.15], [0.12, y - 0.12], [0.12, y - 0.03], [-0.6, y]]);
  k.slab(OCHRE, [[-0.4, y - 0.28], [-0.37, y - 0.45], [-0.3, y - 0.6], [-0.26, y - 0.95], [-0.2, y - 1.02], [0.2, y - 1.02], [0.26, y - 0.95], [0.3, y - 0.6], [0.37, y - 0.45], [0.4, y - 0.28]], 0, 0.2);
  k.smooth(() => {
    for (let i = 0; i < 7; i++) { const a = ((i - 3) / 3) * 1.25; k.limb(CAP, [Math.sin(a) * 0.05, y - 0.82, 0.2], [Math.sin(a) * 0.2, y - 0.68 + Math.cos(a) * 0.2, 0.24], 0.025, 0.05, 6); }
    for (const s of [-1, 1]) k.ball(CAP, [s * 0.08, y - 0.88, 0.22], [0.055, 0.055, 0.05], 8);
  });
}
/** niche on the axis of the apse: frame with imposts and keystone */
function apseNiche(k: Kit, y: number, h: number) {
  const o: Opening = { x: 0, y, w: 1.72, h, top: 'round' };
  k.wall(WHITE, -1.15, 1.15, y < 12 ? 1.5 : 15.7, y < 12 ? 11.2 : 23, 0, [cut(o)]);
  hollowOut(k, NICHE, o, 0, 0.8);
  k.surround(OCHRE, o, 0.1, 0, 0.08);
  k.surround(OCHRE, { ...o, x: 0, y: y - 0.1, w: o.w + 0.2, h: h + 0.2 }, 0.17, 0, 0.14);
  const spring = y + h - 0.86;
  for (const s of [-1, 1]) k.box(OCHRE, s * 1.02 - 0.2, s * 1.02 + 0.2, spring - 0.1, spring + 0.12, 0, 0.2);
  k.slab(OCHRE, [[-0.14, y + h - 0.02], [0.14, y + h - 0.02], [0.21, y + h + 0.42], [-0.21, y + h + 0.42]], 0, 0.24);
  k.box(OCHRE, -1.2, 1.2, y - 0.28, y - 0.08, 0, 0.24);
  k.box(NICHE, -0.62, 0.62, y, y + 0.22, -0.7, -0.02);
}
/** gilt ball and cross with trefoil ends on a waisted foot, h tall from ball to tip */
function finial(k: Kit, x: number, y: number, z: number, h: number, r: number) {
  k.lathe(GOLD, [[r * 0.62, y - r * 0.9], [r * 0.6, y - r * 0.75], [r * 0.34, y - r * 0.5], [r * 0.3, y - r * 0.2], [r * 0.45, y]], x, z, 14);
  k.at(x, y, z, 0, () => roofCross(k, GOLD, GOLD, h, r, r > 0.4 ? 'flared' : 'trefoil', 0.92 * r));
}

/** window with a white pane frame, moulded head and sill */
function window_(k: Kit, o: Opening, z: number, b = 0.3, sill = true) {
  k.surround(OCHRE, o, b, z, z + 0.14);
  if (sill) k.box(OCHRE, o.x - o.w / 2 - b - 0.1, o.x + o.w / 2 + b + 0.1, o.y - 0.28, o.y, z, z + 0.3);
}

function lower(k: Kit, len: number, i: number) {
  const holes: Opening[] = [];
  const h = len / 2;
  const P = (x: number, w = 1) => k.pilaster(OCHRE, x, 1.5, 11.2, w, 0, 0.22, 'ionic', CAP);
  if (i === 0) [-0.85, 0.85].forEach((x) => P(x));
  if (i === 2) {
    holes.push(cut(niche(LOW)));
    saint(k, LOW, 'seg');
    [-1.95, 1.95].forEach((x) => P(x));
  }
  if (i === 3) {
    holes.push({ x: 0, y: 2.6, w: 0.9, h: 2, bars: [2, 3] }, { x: 0, y: 7.4, w: 0.9, h: 1.7, bars: [2, 3] });
    [-1.95, 1.95].forEach((x) => P(x));
  }
  if (i === 6) [-h + 0.6, h - 0.6].forEach((x) => P(x));
  if (i === 8 || i === 9 || i === 11 || i === 12) P(0);
  if (i === 14) [-h + 0.55, h - 0.55].forEach((x) => P(x));
  if (i === 19 || i === 21 || i === 22) P(0, 0.85);
  if (i === 20) {
    const o: Opening = { x: 0, y: 5, w: 1.75, h: 4.4, top: 'round', bars: [3, 6] };
    holes.push(o);
    window_(k, o, 0, 0.32);
    k.pediment(OCHRE, OCHRE, -1.5, 1.5, 9.6, 0.7, 0.04, 0.4, 0.18, 'seg');
  }
  if (i < 23 && i !== 10) k.wall(WHITE, -h, h, 1.5, 11.2, 0, holes);
}

function upper(k: Kit, len: number, i: number) {
  const holes: Opening[] = [];
  const h = len / 2;
  const P = (x: number, w = 0.95) => k.pilaster(OCHRE, x, 15.7, 23, w, 0, 0.2, 'corinth', CAP);
  const big = (x: number, y: number, w: number, tall: number) => {
    const o: Opening = { x, y, w, h: tall, top: 'round', bars: [4, 6] };
    holes.push(o);
    window_(k, o, 0, 0.3);
  };
  if (i === 0) [-0.85, 0.85].forEach((x) => P(x));
  if (i === 2) {
    holes.push(cut(niche(HIGH)));
    saint(k, HIGH, 'tri');
    [-1.95, 1.95].forEach((x) => P(x));
  }
  if (i === 3) {
    holes.push({ x: 0, y: 17.6, w: 1, h: 2.6, bars: [2, 4] });
    k.surround(OCHRE, holes[0], 0.22, 0, 0.12);
    [-1.95, 1.95].forEach((x) => P(x));
  }
  if (i === 6) big(0, 16.4, 1.9, 4.6), [-h + 0.4, h - 0.4].forEach((x) => P(x, 0.8));
  if (i === 8 || i === 9 || i === 11 || i === 12) P(0);
  if (i === 10) big(0, 16.3, 2.8, 5);
  if (i === 14) big(0, 16.3, 2.1, 4.8), [-h + 0.5, h - 0.5].forEach((x) => P(x, 0.85));
  if (i === 17) big(-2.4, 17, 1.9, 3.6), [h - 0.8, h - 2.1].forEach((x) => P(x));
  if (i === 19 || i === 21 || i === 22) P(0, 0.8);
  if (i === 20) big(0, 16.6, 1.7, 3.7);
  if (i < 23) k.wall(WHITE, -h, h, 15.7, 23, 0, holes);
}

/** plinth, both storeys and their entablatures along one half of the church */
function half(k: Kit) {
  const line: V2[] = [[-0.03, bay(0)], ...BAY.slice(0, -1), ...HALF];
  k.mould(STONE, line, [[0.42, 0.2], [0.42, 1], [0.28, 1.2], [0.28, 1.4], [0, 1.5]]);
  k.mould(OCHRE, line, band(0.24, 11.2, 11.75));
  k.mould(OCHRE, line, band(0.32, 11.75, 11.95));
  k.mould(WHITE, line, [[0.2, 11.95], [0.2, 13]]);
  k.mould(OCHRE, line, cornice(1, 13, 14.35));
  k.mould(SHEET, line, [[1.02, 14.28], [1.02, 14.34], [0.1, 14.75]]);
  k.mould(OCHRE, line, band(0.16, 14.6, 15.7));
  k.mould(OCHRE, line, band(0.22, 23, 23.35));
  k.mould(WHITE, line, [[0.16, 23.35], [0.16, 23.95]]);
  k.mould(OCHRE, line, cornice(0.85, 23.95, 24.75));
  k.mould(SHEET, line, [[0.87, 24.68], [0.87, 24.74], [0, 24.95]]);
  k.edges(HALF, false, (len, i) => { lower(k, len, i); upper(k, len, i); });
}

/** depth of the hollow middle bay */
const bay = (x: number) => 21.3 - 1.12 * (1 - (x / 3.3) ** 2);
const BAY = bend(16, (u): V2 => [3.3 * u, bay(3.3 * u)]);

/** wall following a curve in plan, with one opening cut through it */
function bentWall(k: Kit, t: Tint, z: (x: number) => number, x0: number, x1: number, y0: number, y1: number, o?: Opening) {
  const hole = o ? outline(o) : [];
  const w = o ? o.w / 2 : -1;
  const xs = [...new Set([...bend(24, (u): V2 => [x0 + (x1 - x0) * u, 0]).map(([x]) => x).filter((x) => Math.abs(x) > w), ...hole.slice(1).map(([x]) => x)])].sort((a, b) => a - b);
  const head = (x: number) => {
    const i = hole.findIndex(([a], j) => j > 1 && j + 1 < hole.length && x <= a && x >= hole[j + 1][0] && a > hole[j + 1][0]);
    if (i < 0) return o!.y + o!.h;
    const [a, b] = [hole[i + 1], hole[i]];
    return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  };
  k.smooth(() => {
    for (let i = 0; i + 1 < xs.length; i++) {
      const [a, b] = [xs[i], xs[i + 1]];
      const strip = (p: number, q: number, r: number, s: number) => k.quad(t, [a, p, z(a)], [b, q, z(b)], [b, r, z(b)], [a, s, z(a)]);
      if (Math.abs((a + b) / 2) > w) strip(y0, y0, y1, y1);
      else strip(y0, y0, o!.y, o!.y), strip(head(a), head(b), y1, y1);
    }
  });
}

function centre(k: Kit) {
  bentWall(k, WHITE, bay, -3.3, 3.3, 1.5, 11.2);
  const o: Opening = { x: 0, y: 16.3, w: 3, h: 5.15, top: 'seg', bars: [3, 5], bar: '#7d7a72', deep: 0.5 };
  bentWall(k, WHITE, bay, -3.3, 3.3, 15.7, 23, o);
  k.at(0, 0, bay(0), 0, () => k.inset(OCHRE, o, 0.3));
  // frame, sill and hood curve with the wall
  const band_ = (x0: number, x1: number, prof: V2[]) => k.mould(OCHRE, bend(12, (u) => { const x = x0 + (x1 - x0) * u; return [x, bay(x)]; }), prof);
  frame(k, OCHRE, outline(o), outline(o, 0.12), -0.3, 0.14, bay);
  frame(k, OCHRE, outline(o, 0.12), outline(o, 0.38), -0.1, 0.1, bay);
  frame(k, OCHRE, outline(o, 0.38), outline(o, 0.46), -0.1, 0.18, bay);
  band_(-2.45, 2.45, [[0, 15.72], [0.12, 15.74], [0.14, 15.86], [0.3, 15.94], [0.36, 16.05], [0.36, 16.12], [0.1, 16.18]]);
  for (const s of [-1, 1]) k.box(OCHRE, s * 2.1 - 0.22, s * 2.1 + 0.22, 16.1, 21.6, bay(2.1) - 0.2, bay(2.1) + 0.06);
  band_(-2.5, 2.5, [[0, 21.72], [0.1, 21.74], [0.14, 21.82], [0.3, 21.9], [0.4, 21.94], [0.4, 22.02], [0.05, 22.08]]);
  // quarter arches rising against the clock
  for (const s of [-1, 1]) k.smooth(() => {
    const n = 10;
    const p = (i: number, r: number, z: number): V3 => { const a = (i / n) * 1.02; return [s * (0.85 + (r + 0.75) * Math.cos(a) * 0.9 - 0.75 * 0.9), 22.02 + Math.sin(a) * r, bay(1.7) + z]; };
    for (let i = 0; i < n; i++) for (const [r0, r1, d] of [[1.2, 1.3, 0.3], [1.3, 1.42, 0.42]]) {
      const f = (a: V3, b: V3, c: V3, e: V3) => (s > 0 ? k.quad(OCHRE, a, b, c, e) : k.quad(OCHRE, e, c, b, a));
      f(p(i, r0, d), p(i, r1, d), p(i + 1, r1, d), p(i + 1, r0, d));
      f(p(i, r1, d), p(i, r1, -0.5), p(i + 1, r1, -0.5), p(i + 1, r1, d));
      f(p(i + 1, r0, d), p(i + 1, r0, -0.5), p(i, r0, -0.5), p(i, r0, d));
    }
  }, 30);
  k.at(0, 0, bay(0), 0, () => {
    k.box(OCHRE, -1.32, 1.32, 22, 24.36, 0, 0.44);
    k.box('#d9d4c6', -1.2, 1.2, 22.1, 24.26, 0.4, 0.46);
    clock(k, 0, 23.05, 0.46, 0.95);
  });
  const rail: V2[] = [...bend(1, (u) => [[-6.35, 19.5], [-6.05, 20.4]][u] as V2), ...BAY.slice(1).map(([x, z]): V2 => [-x, z]).reverse(), ...BAY, [6.05, 20.4], [6.35, 19.5]];
  k.mould(OCHRE, rail, [[0.2, 24.7], [0.2, 25.35], [0, 25.35]]);
  k.mould(OCHRE, rail, [[-0.2, 26.34], [0.14, 26.34], [0.2, 26.42], [0.24, 26.5], [0.24, 26.58], [-0.24, 26.6], [-0.2, 26.34]]);
  const dado = (x: number, z: number, turn: number, w = 0.42) => k.at(x, 0, z, turn, () => { k.box(OCHRE, -w, w, 25.3, 26.4, -0.3, 0.26); k.box(OCHRE, -w - 0.05, w + 0.05, 26.36, 26.66, -0.36, 0.32); });
  const post = (x: number, z: number) => k.lathe(OCHRE, [[0.11, 25.35], [0.11, 25.42], [0.07, 25.46], [0.14, 25.68], [0.15, 25.78], [0.06, 26.05], [0.06, 26.16], [0.11, 26.24], [0.11, 26.36]], x, z, 8);
  dado(0, bay(0), 0);
  k.both(() => {
    for (let i = 0; i < 7; i++) { const x = 0.68 + i * 0.36; post(x, bay(x)); }
    k.edges([[3.3, 21.3], [6.05, 20.4]], false, (len) => {
      dado(-len / 2 + 0.05, -0.02, 0, 0.36);
      for (let i = 0; i < 5; i++) k.at(0, 0, 0, 0, () => post(-0.72 + i * 0.36, 0));
      dado(len / 2 - 0.3, 0, 0, 0.36);
    });
    k.edges([[6.05, 20.4], [6.35, 19.5]], false, (len) => k.box(OCHRE, -len / 2, len / 2, 25.3, 26.4, -0.3, 0.2));
  });
}

function clock(k: Kit, x: number, y: number, z: number, r: number) {
  const BLACK = '#17181c';
  const disc = (t: Tint, r0: number, r1: number, d: number) => k.arc(t, x, y, r0 * r, r1 * r, z, z + d, 0, 2 * Math.PI, 48);
  disc('#e4e6e8', 0, 0.94, 0.02);
  disc(BLACK, 0.55, 0.59, 0.03);
  disc(BLACK, 0.9, 1, 0.04);
  disc(OCHRE, 1, 1.12, 0.12);
  k.numerals(BLACK, x, y, z + 0.035, r);
  for (const [a, l, w] of [[Math.PI / 3, 0.5, 0.05], [0.03, 0.84, 0.035]]) k.limb(BLACK, [x - Math.sin(a) * r * 0.2, y - Math.cos(a) * r * 0.2, z + 0.07], [x + Math.sin(a) * r * l, y + Math.cos(a) * r * l, z + 0.07], r * w, r * w * 0.6, 6);
  k.ball(BLACK, [x, y, z + 0.07], 0.07, 8);
  const line = (pts: V2[]) => pts.slice(1).forEach((q, i) => k.limb(GOLD, [...pts[i], z + 0.02], [...q, z + 0.02], 0.022, 0.022, 5));
  const top = y + 1.16 * r;
  line([[-1.02, top - 0.14], [-1.02, top + 0.06]]);
  line([[-0.88, top + 0.06], [-0.68, top + 0.06], [-0.8, top - 0.16]]);
  for (const q of [0.66, 0.92]) line([[q, top + 0.05], [q + 0.17, top + 0.05], [q, top - 0.15], [q + 0.19, top - 0.15]]);
}

function tower(k: Kit) {
  const [x, z, turn] = TOWER;
  k.at(x, 0, z, turn, () => {
    const a = 2.3;
    const sq: V2[] = [[-a, a], [a, a], [a, -a], [-a, -a]];
    k.mould(WHITE, sq, [[0.12, 24.6], [0.12, 25.75]], true);
    k.mould(OCHRE, sq, band(0.2, 25.7, 26), true);
    k.ring(4, a, () => {
      const o: Opening = { x: 0, y: 27.3, w: 1.7, h: 2.75, top: 'seg', fill: SLATS, bars: [2, 13], bar: '#6a5d50', deep: 0.35 };
      k.wall(WHITE, -a, a, 26, 31.7, 0, [o]);
      k.surround(OCHRE, o, 0.26, 0, 0.12);
      k.slab(OCHRE, [[1.13, 30.1], [1.13, 31.42], [-1.13, 31.42], [-1.13, 30.1], ...bend(12, (u): V2 => [-1.1 + 2.2 * u, 30.08 + 0.36 * (1 - (2 * u - 1) ** 2)])], 0, 0.07);
      for (const s of [-1, 1]) k.box(OCHRE, s * 1.2 - 0.1, s * 1.2 + 0.1, 26, 29.75, 0, 0.1);
      k.box(OCHRE, -1.1, 1.1, 26, 26.35, 0, 0.1);
      k.box(OCHRE, -0.85, 0.85, 27.13, 27.27, 0, 0.3);
      for (let i = 0; i < 5; i++) k.lathe(OCHRE, [[0.1, 26.35], [0.1, 26.42], [0.06, 26.46], [0.12, 26.64], [0.13, 26.72], [0.055, 26.94], [0.055, 27.02], [0.1, 27.08], [0.1, 27.14]], -0.68 + i * 0.34, 0.14, 8);
      for (const s of [-1, 1]) {
        k.box(OCHRE, s * 1.85 - 0.42, s * 1.85 + 0.42, 24.75, 25.75, 0, 0.24);
        k.pilaster(OCHRE, s * 1.85, 26, 31.7, 0.72, 0, 0.18, 'corinth', CAP);
      }
      k.pediment(OCHRE, WHITE, -a - 0.5, a + 0.5, 33.2, 1.25, 0.2, 0.62, 0.22);
      k.slab(OCHRE, [[-0.34, 33.42], [0.34, 33.42], [0.22, 34.05], [0, 34.2], [-0.22, 34.05]], 0.1, 0.34);
    });
    k.mould(OCHRE, sq, band(0.26, 31.7, 32.05), true);
    k.mould(WHITE, sq, [[0.2, 32.05], [0.2, 32.82]], true);
    k.mould(OCHRE, sq, cornice(0.6, 32.6, 33.3), true);
    for (const s of [0, 1]) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
      k.roof('#6a7a74', [[-2.85, 33.45, 2.88], [0, 34.6, 2.88], [0, 34.6, -2.88], [-2.85, 33.45, -2.88]]);
      k.roof('#6a7a74', [[2.85, 33.45, 2.88], [0, 34.6, 2.88], [0, 34.6, -2.88], [2.85, 33.45, -2.88]]);
    });
    // cap in two storeys, canted, with rolled mouldings and scrolls on the corners
    const oct = (r: number, e: number): V2[] => [[-r + e, r], [r - e, r], [r, r - e], [r, -r + e], [r - e, -r], [-r + e, -r], [-r, -r + e], [-r, r - e]];
    const cap = oct(0.8, 0.36);
    const roll = (r0: number, r1: number, y: number, h: number): V2[] => bend(8, (u) => [r0 + (r1 - r0) * Math.sin(u * Math.PI), y + (h * (1 - Math.cos(u * Math.PI))) / 2]);
    k.mould(DARK_COPPER, cap, [[1.2, 33.4], [1.2, 34.98], [1.28, 35], [1.28, 35.1]], true);
    k.mould(PATINA, cap, [[1.28, 35.1], ...roll(1.28, 1.52, 35.12, 0.52), ...bend(8, (u): V2 => [0.42 + 0.72 * (1 - Math.sin((u * Math.PI) / 2)), 35.68 + u * 1.02])], true);
    k.mould(PATINA, cap, [[0.42, 36.7], [0.52, 36.72], [0.52, 36.84], [0.26, 36.92]], true);
    k.mould(DARK_COPPER, cap, [[0.28, 36.86], [0.28, 37.86]], true);
    k.mould(PATINA, cap, [[0.28, 37.84], [0.36, 37.88], ...roll(0.38, 0.62, 37.92, 0.34), [0.34, 38.3], [0.1, 38.34], [0.06, 38.5], [-0.04, 38.75], [-0.2, 38.95], [-0.42, 39.05], [-0.5, 39.08]], true);
    k.ring(4, 0, () => {
      k.slab(PATINA, bend(10, (u): V2 => [Math.cos(u * Math.PI) * 0.5, 35.28 + Math.sin(u * Math.PI) * 0.36]), 2.2, 2.38);
      k.slab(PATINA, bend(8, (u): V2 => [Math.cos(u * Math.PI) * 0.26, 36.72 - Math.sin(u * Math.PI) * 0.2]), 1.1, 1.36);
      k.surround(PATINA, { x: 0, y: 37.08, w: 1.1, h: 0.56 }, 0.07, 1.08, 1.14);
    });
    k.ring(4, 0, () => k.at(0, 0, 0, -Math.PI / 2, () => k.smooth(() => {
      const strap: V2[] = [[1.2, 38.25], [1.34, 38.05], [1.3, 37.8], [1.2, 37.6], [1.18, 37.1], [1.28, 36.75], [1.46, 36.3], [1.85, 35.9], [2.22, 35.72], [2.34, 35.42], [2.24, 35.12], [2.08, 34.9], [2.12, 34.5], [2.24, 34.2], [1.6, 34.2], [1, 36.4], [0.9, 38.25]];
      k.slab(PATINA, strap, -0.2, 0.2, true);
    }, 45)), Math.PI / 4);
    k.lathe(PATINA, [[0.37, 39.055], [0, 39.1]], 0, 0, 16);
    finial(k, 0, 39.36, 0, 2.6, 0.36);
  });
}

/** window in the dome under an ogee hood, scrolls at its foot */
function dormer(k: Kit, y: number, z: number) {
  const o: Opening = { x: 0, y, w: 1.12, h: 1.75, top: 'seg', deep: 0.3 };
  k.wall(RIB, -0.86, 0.86, y, y + 1.9, z, [o]);
  k.surround(PATINA, o, 0.1, z, z + 0.06, true);
  for (const x of [-0.28, 0, 0.28]) k.box('#59605c', x - 0.018, x + 0.018, y, y + 1.66, z - 0.3, z - 0.26);
  for (let i = 1; i < 6; i++) k.box('#59605c', -0.56, 0.56, y + i * 0.29 - 0.018, y + i * 0.29 + 0.018, z - 0.3, z - 0.26);
  for (const s of [-1, 1]) {
    k.box(RIB, s * 0.84 - 0.02, s * 0.84 + 0.02, y, y + 1.9, z - 2.4, z);
    k.box(PATINA, s * 0.78 - 0.09, s * 0.78 + 0.09, y, y + 1.5, z, z + 0.1);
    k.scroll(PATINA, s * 1.04, y + 0.2, 0.2, z - 0.25, z + 0.16);
    k.slab(PATINA, [[s * 0.84, y + 0.3], [s * 1.02, y + 0.38], [s * 0.93, y + 0.6], [s * 0.9, y + 0.95], [s * 0.84, y + 1.05]], z - 0.25, z + 0.06);
  }
  const ogee = (x: number, d: number, e: number): V2 => { const u = Math.abs(x) / 1.08; return [x * (1 - e), y + 1.98 + 0.54 * (u < 0.5 ? 1 - 2 * u * u : 2 * (1 - u) ** 2) - d]; };
  const hood = (d0: number, d1: number, e: number, z1: number) => k.smooth(() => k.slab(PATINA, [...bend(24, (u) => ogee(1.08 - 2.16 * u, d0, e)), ...bend(24, (u) => ogee(-1.08 + 2.16 * u, d1, e))], z - 3, z1), 40);
  hood(0, 0.12, 0, z + 0.4);
  hood(0.12, 0.3, 0.06, z + 0.28);
  hood(0.3, 0.42, 0.12, z + 0.12);
  k.box(PATINA, -1.32, 1.32, y - 0.14, y, z - 1.2, z + 0.34);
  k.box(RIB, -1.22, 1.22, y - 0.34, y - 0.14, z - 1.2, z + 0.22);
  for (const [x, h] of [[-0.15, 0.24], [0.15, 0.24], [0, 0.42]]) k.leaf(PATINA, x, y + 2.44, z + 0.24, 0.22, h, 0.06);
  k.leaf(PATINA, 0, y + 1.74, z + 0.1, 0.4, 0.34, 0.12);
}

function dome(k: Kit) {
  const S: V2 = [12, 15];
  const n = 24;
  const wall: V2[] = Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * 2 * Math.PI; return [Math.sin(a) * 11.3, Math.cos(a) * 14.3]; });
  k.smooth(() => k.edges(wall, true, (len, i) => {
    const a = (i + 1) % 3 === 0;
    const o: Opening = { x: 0, y: 27.4, w: 2.3, h: 4.5, top: 'seg', bars: [3, 6] };
    k.wall(WHITE, -len / 2, len / 2, 24.6, 34.7, 0, a ? [o] : []);
    if (a) window_(k, o, 0, 0.26);
  }), 25);
  const round = bend(47, (u): V2 => [Math.sin((u * 47 * Math.PI) / 24) * 11.27, Math.cos((u * 47 * Math.PI) / 24) * 14.27]);
  k.mould(OCHRE, round, band(0.12, 24.6, 26), true);
  k.mould(OCHRE, round, [[0, 32.75], [0.08, 32.78], [0.08, 32.95], [0.16, 33], [0.2, 33.12], [0.02, 33.18]], true);
  k.mould(OCHRE, round, cornice(0.72, 34.2, 35.8), true);
  const line: V2[] = bend(20, (u) => { const a = u * 1.38; return [1.005 * Math.cos(a) ** 0.93, 35.95 + 12.75 * Math.sin(a)]; });
  k.lathe(COPPER, [[0.9, 35.7], [1.01, 35.72], [1.01, 35.95], ...line, [0.2, 48.9]], 0, 0, 64, S);
  for (const d of [26, 64, 116, 154, 206, 244, 296, 334]) {
    const a = (d * Math.PI) / 180;
    const [ux, uz] = [Math.sin(a) * S[0], Math.cos(a) * S[1]];
    const r = Math.hypot(ux, uz);
    k.at(0, 0, 0, Math.atan2(ux, uz), () => {
      // rib, tapering toward the lantern
      k.smooth(() => {
        for (let j = 0; j + 1 < line.length; j++) for (let i = 0; i < 6; i++) {
          const at = ([p, y]: V2, u: number): V3 => { const w = 0.18 + p * 0.5; return [-Math.cos(u) * w, y, p * r - 0.1 + Math.sin(u) * (0.2 + p * 0.22)]; };
          const [c, d] = [(i / 6) * Math.PI, ((i + 1) / 6) * Math.PI];
          k.quad(RIB, at(line[j], c), at(line[j], d), at(line[j + 1], d), at(line[j + 1], c));
        }
      }, 50);
      // scrolled pier in front of the drum
      const R = r * 0.945;
      k.box(OCHRE, -1, 1, 24.6, 34.2, R - 1, R + 0.45);
      k.box(WHITE, -0.55, 0.55, 28.5, 33.6, R + 0.4, R + 0.52);
      k.box(OCHRE, -1.15, 1.15, 34.2, 35.8, R - 1, R + 1);
      k.at(0, 0, 0, -Math.PI / 2, () => {
        k.slab(OCHRE, [[R, 24.6], [R + 1.5, 24.6], [R + 1.75, 25.3], [R + 1.55, 26.2], [R + 1.05, 26.8], [R + 0.75, 28], [R + 0.5, 29.6], [R, 29.6]], -0.7, 0.7, true);
        for (const s of [0, Math.PI]) k.at(0, 0, 0, s, () => k.scroll(OCHRE, s ? -(R + 1.05) : R + 1.05, 25.5, 0.68, 0.6, 0.86));
      });
    });
  }
  // square to the oval, side steps along it
  const onOval = (a: number, y: number, side: number, build: () => void) => {
    const f = line.findIndex((q) => q[1] >= y);
    const p = line[f - 1][0] + ((line[f][0] - line[f - 1][0]) * (y - line[f - 1][1])) / (line[f][1] - line[f - 1][1]);
    const b = a + side / Math.hypot(Math.cos(a) * S[0] * p, Math.sin(a) * S[1] * p);
    k.at(Math.sin(b) * S[0] * p, 0, Math.cos(b) * S[1] * p, Math.atan2(Math.sin(b) / S[0], Math.cos(b) / S[1]), build);
  };
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    onOval(a, 41.2, 0, () => dormer(k, 41.2, 0.05));
    for (const s of [-2.5, 2.5]) onOval(a, 38.9, s, () => k.box('#33403c', -0.18, 0.18, 38.9, 39.5, -0.6, 0.04));
  }
  // lantern
  const L: V2 = [0.94, 1.06];
  k.lathe(DARK_COPPER, [[3.1, 48.6], [3.1, 48.95], [0, 49]], 0, 0, 16, L);
  const RAIL = '#24272a';
  k.at(0, 0, 0, 0, () => {
    k.ring(48, 2.96, () => k.box(RAIL, -0.012, 0.012, 48.95, 49.92, -0.012, 0.012));
    k.ring(8, 2.96, () => {
      k.box(RAIL, -0.035, 0.035, 48.95, 50.12, -0.035, 0.035);
      k.crown((close) => orb(k, GOLD, 50.22, 0.13, close));
    });
  }, [L[0], 1, L[1]]);
  for (const y of [49.05, 49.9]) k.lathe(RAIL, [[2.93, y], [2.99, y], [2.99, y + 0.05], [2.93, y + 0.05], [2.93, y]], 0, 0, 48, L);
  k.at(0, 0, 0, 0, () => k.ring(8, 2.2, () => {
    const o: Opening = { x: 0, y: 50, w: 0.95, h: 3.1, top: 'round', bars: [3, 5], deep: 0.3 };
    k.wall(WHITE, -0.92, 0.92, 48.9, 53.7, 0, [o]);
    k.surround(OCHRE, o, 0.14, 0, 0.08);
    k.at(0.91, 0, -0.06, Math.PI / 8, () => k.pilaster(OCHRE, 0, 49.3, 53.7, 0.5, -0.1, 0.32, 'corinth', CAP));
  }), [L[0], 1, L[1]]);
  // the cornice breaks forward over the pilasters, the cap swells between its ribs
  const ring = Array.from({ length: 8 }, (_, i) => [[-0.2, 2.62], [0.2, 2.62], [0.24, 2.3], [0.545, 2.3]].map(([d, q]): V2 => {
    const a = ((i + 0.5) * Math.PI) / 4 + d;
    return [Math.sin(a) * q * L[0], Math.cos(a) * q * L[1]];
  })).flat();
  k.mould(OCHRE, ring, cornice(0.34, 53.7, 54.6), true);
  k.mould(DARK_COPPER, ring, [[0.36, 54.52], [0.38, 54.6], [0, 54.75]], true);
  k.deck(COPPER, ring, 54.7);
  k.smooth(() => {
    const cap: V2[] = bend(8, (u) => [2.62 * Math.cos(u * 1.42) ** 0.85, 54.65 + 1.95 * Math.sin(u * 1.42)]);
    const at = (i: number, j: number): V3 => {
      const a = (i / 64) * 2 * Math.PI;
      const q = cap[j][0] * (0.9 + 0.1 * Math.sqrt(Math.abs(Math.cos(a * 4))));
      return [Math.sin(a) * q * L[0], cap[j][1], Math.cos(a) * q * L[1]];
    };
    for (let j = 0; j < 8; j++) for (let i = 0; i < 64; i++) k.quad('#8fbfab', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
  }, 35);
  k.lathe(PATINA, [[0.62, 56.5], [0.4, 56.62], [0.28, 57]], 0, 0, 16, L);
  finial(k, 0, 57.1, 0, 3.3, 0.5);
}

function choirAndSacristies(k: Kit) {
  // choir roof, hipped round the apse
  const e = 24.75;
  const eaves: V2[] = [[6.1, -13.6], [6.1, -24.8], [5.95, -26], [5.5, -27.2], [3.55, -29.1], [2.45, -29.7], [1.25, -29.95], [0, -29.95]];
  const peak: V3 = [0, 28.4, -25.6];
  const toe = (i: number): V3 => [eaves[i][0], e, eaves[i][1]];
  // Project from the eave. On the opposite side the same measured lengths
  // give the same stations along the ridge, even when the frame is mirrored.
  const pitch = (p: V3[]) => {
    const [a, b, c] = p;
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz);
    const u = ([x, , z]: V3) => ((x - a[0]) * dx + (z - a[2]) * dz) / l;
    const rise = Math.hypot(c[1] - e, ((c[0] - a[0]) * dz - (c[2] - a[2]) * dx) / l);
    const uv = (v: V3): V2 => [u(v) + 0.31, v[1] === e ? 0 : rise];
    for (let i = 2; i < p.length; i++) k.tri(COPPER, a, p[i - 1], p[i], 1, [uv(a), uv(p[i - 1]), uv(p[i])]);
  };
  pitch([[6.1, e, -11], toe(1), peak, [0, 28.4, -11]]);
  for (let i = 1; i + 1 < eaves.length; i++) {
    pitch([toe(i), toe(i + 1), peak]);
    k.limb(RIB, toe(i), peak, 0.045, 0.036, 10);
  }
  for (let i = 1; i + 1 < eaves.length; i++) k.limb(DARK_COPPER, toe(i), toe(i + 1), 0.04, 0.04, 8);
  // sacristy
  const w: V2[] = [[5.3, -11.6], [12, -11.6], [12, -22.5], [5.3, -22.5]].map(([x, z]): V2 => [x, z]);
  k.mould(STONE, w, [[0.35, 0.2], [0.35, 1], [0.2, 1.4], [0, 1.5]], true);
  k.edges([[9.4, -11], [12, -11.6], [12, -22.5], [5.3, -22.5]], false, (len, i) => {
    const h = len / 2;
    const xs = i === 1 ? [-1.8, 1.8] : i === 2 ? [0] : [];
    const holes = xs.flatMap((x): Opening[] => [{ x, y: 2.4, w: 1.3, h: 2.7, bars: [2, 4], bar: '#55504a' }, { x, y: 6.75, w: 1.25, h: 2.65, bars: [2, 4], bar: '#55504a' }]);
    k.wall(WHITE, -h, h, 1.5, 11.2, 0, holes);
    holes.forEach((o, j) => {
      const ear = (b: number, y: number): V2[] => [[o.x - o.w / 2 - b, o.y], [o.x + o.w / 2 + b, o.y], [o.x + o.w / 2 + b, y - 0.3], [o.x + o.w / 2 + b + 0.08, y - 0.3], [o.x + o.w / 2 + b + 0.08, y], [o.x - o.w / 2 - b - 0.08, y], [o.x - o.w / 2 - b - 0.08, y - 0.3], [o.x - o.w / 2 - b, y - 0.3]];
      const top = o.y + o.h;
      const hole = outline(o);
      for (const [b, d] of [[0.26, 0.08], [0.16, 0.12]]) {
        const e = ear(b, top + b);
        k.sheet(OCHRE, e, [hole], d);
        e.forEach((p, n) => { const q = e[(n + 1) % e.length]; if (n) k.quad(OCHRE, [...p, d], [...p, 0], [...q, 0], [...q, d]); });
        hole.forEach((p, n) => { const q = hole[(n + 1) % hole.length]; if (n) k.quad(OCHRE, [...q, d], [...q, 0], [...p, 0], [...p, d]); });
      }
      if (j % 2 === 0) return;
      // ornament of the field between lintel and hood: sculpture/works/peter-ornament.ts
      const hood = (d: number) => bend(16, (u): V2 => { const v = 2.42 * u - 1.21; return [o.x + v, top + 1.16 + 0.2 * Math.max(0, 1 - (v / 0.72) ** 2) ** 0.8 + d]; });
      k.slab(OCHRE, [[o.x - 0.75, top + 0.26], [o.x + 0.75, top + 0.26], [o.x + 0.95, top + 1.2], [o.x - 0.95, top + 1.2]], 0, 0.06);
      for (const [d0, d1, e] of [[-0.1, 0, 0.12], [0, 0.07, 0.22], [0.07, 0.17, 0.32]]) k.smooth(() => k.slab(OCHRE, [...hood(d0), ...hood(d1).reverse()], 0, e), 30);
      k.box(OCHRE, o.x - 1.03, o.x + 1.03, o.y - 0.08, o.y, 0, 0.26);
      k.box(OCHRE, o.x - 0.97, o.x + 0.97, o.y - 0.18, o.y - 0.08, 0, 0.18);
    });
    if (i) for (const x of [-h + 0.6, h - 0.6]) k.pilaster(OCHRE, x, 1.5, 11.2, 1.05, 0, 0.22, 'ionic', CAP);
  });
  k.mould(OCHRE, w, band(0.24, 11.2, 11.95), true);
  k.mould(WHITE, w, [[0.2, 11.95], [0.2, 13]], true);
  k.mould(OCHRE, w, cornice(0.95, 13, 14.3), true);
  const y = 14.25;
  k.roof('sheet:#b0cdb6', [[12.95, y, -10], [12.95, y, -23.4], [9.1, 16.9, -20.2], [9.1, 16.9, -10]]);
  k.roof('sheet:#b0cdb6', [[12.95, y, -23.4], [5.3, y, -23.4], [5.3, 14.7, -21.4], [9.1, 16.9, -20.2]]);
  k.roof('sheet:#b0cdb6', [[5.3, 14.5, -10], [5.3, 14.5, -22], [9.1, 16.9, -20.2], [9.1, 16.9, -10]]);
  for (const z of [-15.5, -18.7]) k.at(11.7, 0, z, Math.PI / 2, () => {
    k.box('sheet:#8fb59d', -0.5, 0.5, 14.6, 16, -1.6, 0);
    k.box('#2c3233', -0.28, 0.28, 14.95, 15.7, 0, 0.03);
    k.pediment(RIB, RIB, -0.65, 0.65, 15.95, 0.45, 0, 0.14, 0.1);
  });
}

/** low side porch with an oval light over its door */
function porch(k: Kit, z0: number, z1: number) {
  const p: V2[] = [[11.9, z1], [14.1, z1], [14.1, z0], [11.9, z0]];
  k.edges(p, false, (len, i) => {
    const h = len / 2;
    const holes: Opening[] = i === 1 ? [{ x: -h + 1.7, y: 0.5, w: 1.05, h: 2.5, fill: '#6b5a48', deep: 0.25 }, { x: -h + 1.7, y: 3.4, w: 0.85, h: 0.85, top: 'oval' }, len > 6 ? { x: h - 1.4, y: 2.6, w: 0.75, h: 1.5, bars: [2, 3] } : { x: h - 0.75, y: 2.6, w: 0.6, h: 1.5, bars: [2, 3] }] : [];
    k.wall(WHITE, -h, h, 0.2, 5.1, 0, holes);
    for (const o of holes) k.surround(OCHRE, o, 0.2, 0, 0.1, true);
    if (i === 1) {
      k.arc(OCHRE, -h + 1.7, 3.8, 0.72, 0.95, 0, 0.3, 0.2, Math.PI - 0.2, 8);
      for (const x of len > 6 ? [-h + 0.4, -h + 3, h - 0.4] : [-h + 0.4]) k.box(OCHRE, x - 0.28, x + 0.28, 1.2, 5, 0, 0.12);
    }
    k.box(STONE, -h, h, 0.2, 1.2, 0, 0.2);
  });
  k.mould(OCHRE, p, cornice(0.4, 5, 5.5));
  k.roof(SHEET, [[14.6, 5.5, z0 - 0.4], [14.6, 5.5, z1 + 0.4], [11.8, 6.1, z1 + 0.4], [11.8, 6.1, z0 - 0.4]]);
}

/** field of the side chapel; toward the square it holds the framed Charlemagne relief */
function chapelField(k: Kit, relief: boolean) {
  const field = (g: number): Opening => ({ x: 0, y: 2.9 - g, w: 5 + 2 * g, h: 5.92 + 2 * g, top: 'seg' });
  const flat: Opening = { x: 0, y: 2.9, w: 5, h: 5.92 };
  k.wall(WHITE, -3.1, 3.1, 1.5, 11.2, 0, relief ? [{ ...flat, fill: STONE, deep: 0.32 }] : [{ ...field(0.4), fill: WHITE, deep: 0.05 }]);
  if (!relief) return;
  k.surround(WHITE, { ...flat, y: 2.6, w: 5.6, h: 6.52 }, 0.05, 0, 0.03);
  k.surround('#c9b69a', { ...flat, y: 3.12, x: 0, w: 4.56, h: 5.48 }, 0.1, -0.3, -0.1);
  k.surround('#c9b69a', { ...flat, y: 3.02, x: 0, w: 4.76, h: 5.68 }, 0.12, -0.3, 0.02);
}

/** half the opening of the church door, its sill, springing and crown */
const DOOR = { w: 1.27, sill: 0.84, spring: 5.35, top: 6.05 };
/** front face of the porch, hollowed toward the church */
const bow = (x: number, back = 0) => 24.16 - 0.32 * (1 - (x / 2.36) ** 2) - back;
const turnAt = (x: number) => -Math.atan((0.64 * x) / 2.36 ** 2);
const hollow = (x0: number, x1: number, back = 0, n = 14): V2[] => Array.from({ length: n + 1 }, (_, i): V2 => { const x = x0 + ((x1 - x0) * i) / n; return [x, bow(x, back)]; });
const mirrored = (half: V2[]): V2[] => [...half.map(([x, z]): V2 => [-x, z]).reverse(), ...half];
/** right half of the entablature: break over the column, corner, flank */
const FLANK: V2[] = [[2.42, 24.3], [3.24, 23.82], [3.68, 21.1]];
/** front of the stone bell at its neck */
const BELL_Z = 22.08;
const COLUMN: V2 = [2.7, 23.82];

/** doorway: jambs and a three-centred arch, grown by b */
function doorway(b = 0, n = 24): V2[] {
  const w = DOOR.w + b;
  const rise = DOOR.top - DOOR.spring + b;
  return [[-w, DOOR.sill], [w, DOOR.sill], ...bend(n, (u) => { const a = u * Math.PI; const [c, s] = [Math.cos(a), Math.sin(a)]; return [Math.sign(c) * Math.abs(c) ** 0.86 * w, DOOR.spring + s ** 0.86 * rise]; })];
}
/** moulded band between two outlines with the same number of points, bent to a curve in plan */
function frame(k: Kit, t: Tint, a: V2[], b: V2[], z0: number, z1: number, curve = bow as (x: number) => number) {
  const p = ([x, y]: V2, z: number): V3 => [x, y, curve(x) + z];
  k.smooth(() => {
    for (let i = 1; i < a.length; i++) {
      const j = (i + 1) % a.length;
      k.quad(t, p(a[i], z1), p(b[i], z1), p(b[j], z1), p(a[j], z1));
      k.quad(t, p(b[i], z1), p(b[i], z0), p(b[j], z0), p(b[j], z1));
      k.quad(t, p(a[j], z1), p(a[j], z0), p(a[i], z0), p(a[i], z1));
    }
  });
}
/** Tuscan shaft of round or flat section with attic base and capital between y0 and y1 */
const shaft = (r: number, y0: number, y1: number): V2[] => [
  [r * 1.3, y0], [r * 1.3, y0 + 0.07], [r * 1.36, y0 + 0.1], [r * 1.38, y0 + 0.14], [r * 1.36, y0 + 0.18], [r * 1.2, y0 + 0.21], [r * 1.14, y0 + 0.25], [r * 1.18, y0 + 0.28], [r * 1.22, y0 + 0.31], [r * 1.18, y0 + 0.34], [r * 1.05, y0 + 0.36], [r, y0 + 0.44],
  [r, y0 + (y1 - y0) * 0.36], [r * 0.95, y0 + (y1 - y0) * 0.68], [r * 0.88, y1 - 0.42], [r * 0.99, y1 - 0.4], [r * 1.01, y1 - 0.37], [r * 0.99, y1 - 0.34], [r * 0.9, y1 - 0.32], [r * 0.9, y1 - 0.24], [r * 0.98, y1 - 0.22], [r * 1.12, y1 - 0.17], [r * 1.2, y1 - 0.12], [r * 1.22, y1 - 0.11],
];
const flat = (d: number, y0: number, y1: number): V2[] => shaft(0.28, y0, y1).map(([r, y]): V2 => [Math.max(0.01, d + (r - 0.28) * 0.55), y]);

/** triglyph block with its corbel, on a front at z = 0 */
function triglyph(k: Kit, x: number, w = 0.36) {
  for (let i = 0; i < 3; i++) k.box(PORTAL, x + (i - 1) * w * 0.35 - w * 0.12, x + (i - 1) * w * 0.35 + w * 0.12, 7.14, 7.52, 0, 0.06);
  k.box(PORTAL, x - w * 0.5, x + w * 0.5, 7.14, 7.52, 0, 0.025, 0.8);
  k.box(PORTAL, x - w * 0.54, x + w * 0.54, 7.0, 7.05, 0, 0.07);
  for (let i = 0; i < 6; i++) k.box(PORTAL, x + (i - 2.5) * w * 0.17 - 0.02, x + (i - 2.5) * w * 0.17 + 0.02, 6.94, 7.0, 0, 0.05);
  k.at(x, 0, 0, -Math.PI / 2, () => k.smooth(() => {
    const o: V2[] = [[0, 7.5], [0.09, 7.5], [0.1, 7.54], [0.14, 7.56], [0.17, 7.62], [0.24, 7.68], [0.34, 7.71], [0.4, 7.73], [0.41, 7.77], [0.44, 7.78], [0.45, 7.84], [0, 7.84]];
    k.slab(CORNICE, o, -w * 0.52, w * 0.52, true);
  }));
}
/** dark rosette in the frieze */
function rosette(k: Kit, x: number) {
  k.arc(LEAD, x, 7.33, 0, 0.17, 0, 0.03, 0, 2 * Math.PI);
  k.arc(LEAD, x, 7.33, 0.135, 0.17, 0.03, 0.055, 0, 2 * Math.PI);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * Math.PI; k.ball(LEAD, [x + Math.cos(a) * 0.085, 7.33 + Math.sin(a) * 0.085, 0.03], [0.024, 0.024, 0.02], 6); }
  k.ball(LEAD, [x, 7.33, 0.035], [0.035, 0.035, 0.035], 8);
}

function portalSteps(k: Kit) {
  const step = (y: number, path: V2[]) => {
    k.mould(STEP, path, [[-0.03, y - 0.17], [-0.03, y - 0.07], [0.01, y - 0.055], [0.02, y - 0.03], [0.005, y - 0.005], [-0.02, y]], true);
    k.deck(STEP, path, y);
  };
  for (let i = 0; i < 4; i++) {
    const e = i * 0.3;
    const [x, z] = [1.45 + e * 0.95, 24.15 + e];
    const r = 0.18 + e * 0.45;
    const c = (sx: number, a0: number) => bend(8, (u) => { const a = a0 + (u * Math.PI) / 2; return [sx * (x - r) + Math.cos(a) * r, z - r + Math.sin(a) * r]; });
    step(DOOR.sill - i * 0.16, [[x, 23.4], ...c(1, 0), ...c(-1, Math.PI / 2), [-x, 23.4]]);
  }
  // flights at the side doors
  k.both(() => k.edges([FLANK[1], FLANK[2]], false, (len) => {
    for (let i = 0; i < 4; i++) k.box(STEP, -len / 2 + 0.35 - i * 0.05, len / 2 - 0.05, 0.1, DOOR.sill - i * 0.16, -0.5, 0.05 + i * 0.28);
  }));
}

function porchBody(k: Kit) {
  // hollow front with the doorway
  const wall = hollow(-2.4, 2.4, 0.16, 32);
  const hole = doorway();
  const y1 = 6.86;
  const at = ([x, y]: V2, d = 0.16): V3 => [x, y, bow(x, d)];
  const crown = (x: number) => {
    for (let i = 2; i + 1 < hole.length; i++) {
      const [a, b] = [hole[i + 1], hole[i]];
      if (x >= a[0] && x <= b[0]) return b[0] === a[0] ? a[1] : a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
    }
    return DOOR.spring;
  };
  const xs = [...new Set([...wall.map(([x]) => x).filter((x) => Math.abs(x) > DOOR.w), ...hole.slice(2).map(([x]) => x)])].sort((a, b) => a - b);
  k.smooth(() => {
    for (let i = 0; i + 1 < xs.length; i++) {
      const [a, b] = [xs[i], xs[i + 1]];
      const over = Math.abs((a + b) / 2) < DOOR.w;
      k.quad(PORTAL, at([a, over ? crown(a) : 0.2]), at([b, over ? crown(b) : 0.2]), at([b, y1]), at([a, y1]));
    }
  });
  // moulded frame with ears
  frame(k, FRAME, doorway(0), doorway(0.1), -0.7, -0.07);
  frame(k, FRAME, doorway(0.1), doorway(0.2), -0.2, -0.03);
  frame(k, FRAME, doorway(0.2), doorway(0.25), -0.2, 0.02);
  // wooden overdoor, leaves folded back, dark vestibule
  k.at(0, 0, bow(0) - 0.72, 0, () => {
    k.sheet('#1c1512', [[-1.5, 0.8], [1.5, 0.8], [1.5, 6.2], [-1.5, 6.2]], [], -1.4);
    for (const s of [-1, 1]) {
      k.quad('#2c211a', ...((s > 0 ? [[1.3, 0.84, -1.4], [1.3, 0.84, 0], [1.3, 5.2, 0], [1.3, 5.2, -1.4]].reverse() : [[-1.3, 0.84, -1.4], [-1.3, 0.84, 0], [-1.3, 5.2, 0], [-1.3, 5.2, -1.4]]) as [V3, V3, V3, V3]));
      k.box(WOOD, s > 0 ? 0.95 : -1.27, s > 0 ? 1.27 : -0.95, DOOR.sill, 4.95, -0.12, 0.02);
      for (const [a, b] of [[1.05, 2.1], [2.3, 3.4], [3.6, 4.7]]) k.box(WOOD_LIGHT, s * 1.11 - 0.09, s * 1.11 + 0.09, a, b, 0.02, 0.045);
      // glazed inner doors
      k.box(WOOD, s * 0.5 - 0.42, s * 0.5 + 0.42, DOOR.sill, 3.6, -1.35, -1.3);
      k.box('glass:#2b2623', s * 0.5 - 0.28, s * 0.5 + 0.28, 1.7, 3.4, -1.3, -1.28);
    }
    k.sheet('#2a201a', [[-1.3, 0.84], [1.3, 0.84], [1.3, 0.85], [-1.3, 0.85]], [], 0);
    k.roof('#5f5850', [[-1.3, 0.85, 0], [1.3, 0.85, 0], [1.3, 0.85, -1.4], [-1.3, 0.85, -1.4]]);
    const top = doorway().slice(2).map(([x, y]): V2 => [x, Math.max(5.2, y)]);
    k.sheet(WOOD_LIGHT, [[1.27, 5.2], ...top, [-1.27, 5.2]], [], 0);
    k.box(WOOD, -1.27, 1.27, 4.93, 5.2, -0.1, 0.1);
    k.box(WOOD_LIGHT, -1.27, 1.27, 5.12, 5.2, -0.1, 0.16);
    k.box(WOOD_LIGHT, -0.2, 0.2, 4.9, 5.24, 0, 0.2);
    k.lathe(WOOD_LIGHT, [[0.12, 5.24], [0.13, 5.28], [0.05, 5.33], [0.06, 5.37], [0.15, 5.46], [0.17, 5.55], [0.12, 5.62], [0.15, 5.65], [0.12, 5.7], [0, 5.76]], 0, 0.06, 12);
    k.smooth(() => { for (const s of [-1, 1]) for (let i = 0; i < 9; i++) k.ball(WOOD, [s * (0.24 + i * 0.09), 5.52 - Math.sin((i / 8) * Math.PI) * 0.14, 0.02], [0.05, 0.045, 0.035], 6); });
    // lantern in the vestibule
    k.limb('#8a6a2a', [0, 3.2, -0.7], [0, 4.9, -0.7], 0.01, 0.01, 5);
    k.lathe(GOLD, [[0.13, 2.75], [0.14, 2.78], [0.12, 2.8]], 0, -0.7, 10);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * Math.PI; k.limb(GOLD, [Math.sin(a) * 0.13, 2.78, -0.7 + Math.cos(a) * 0.13], [Math.sin(a) * 0.14, 3.05, -0.7 + Math.cos(a) * 0.14], 0.008, 0.008, 5); k.limb(GOLD, [Math.sin(a) * 0.14, 3.05, -0.7 + Math.cos(a) * 0.14], [0, 3.22, -0.7], 0.008, 0.008, 5); }
    k.ball('glass:#ffe3a0', [0, 2.92, -0.7], [0.05, 0.09, 0.05], 8);
  });
  k.both(() => {
    // pier behind the column, flank with its door
    k.mould(PORTAL, [[2.36, 24.0], [2.4, 23.62], [3.02, 23.3], [3.05, 23.6]], [[0, 0.2], [0, 6.86]]);
    k.edges([[3.05, 23.6], [3.5, 21.1]], false, (len) => {
      const o: Opening = { x: 0.12, y: DOOR.sill, w: 1, h: 2.4, fill: '#241c17', deep: 0.4 };
      const n: Opening = { x: 0.12, y: 3.95, w: 0.86, h: 2.35, top: 'round', fill: PORTAL, deep: 0.28 };
      k.wall(PORTAL, -len / 2, len / 2, 0.2, 6.86, 0, [o, n]);
      k.surround(FRAME, o, 0.13, 0, 0.06, true);
      k.surround(FRAME, n, 0.1, 0, 0.06);
      k.box(FRAME, 0.12 - 0.72, 0.12 + 0.72, 3.4, 3.5, 0, 0.14);
      for (const x of [-len / 2 + 0.2, len / 2 - 0.14]) k.mould(PORTAL, [[x - 0.17, 0], [x + 0.17, 0]].map(([a]): V2 => [a, 0]), flat(0.12, 2.1, 6.74));
      for (const x of [-len / 2 + 0.2, len / 2 - 0.14]) k.box(FRAME, x - 0.24, x + 0.24, 6.74, 6.86, 0, 0.24);
      for (const [a, b] of [[-len / 2, 0.12 - 0.64], [0.12 + 0.64, len / 2]]) {
        k.mould(BASE, [[a, 0], [b, 0]], [[0.16, 0.2], [0.16, 0.98], [0.13, 1.0], [0.13, 1.98], [0.17, 2.03], [0.17, 2.1], [0, 2.12]]);
      }
    });
    // pilaster beside the door
    const p = hollow(1.56, 2.3, 0.16, 4);
    k.mould(PORTAL, p, flat(0.13, 2.1, 6.74));
    k.mould(FRAME, p, [[0, 6.74], [0.24, 6.74], [0.24, 6.86], [0, 6.86]]);
    const foot: V2[] = [[0.03, 0.2], [0.03, 0.98], [0, 1], [0, 1.98], [0.05, 2.03], [0.05, 2.1], [-0.3, 2.12]];
    k.mould(BASE, [[1.49, 23.7], ...hollow(1.49, 2.34, -0.05, 4), [2.36, 23.7]], foot);
    // corner column on its block
    k.mould(BASE, [[2.35, 23.7], [2.35, 24.42], [3.34, 23.86], [3.1, 23.3]], foot);
    k.deck(BASE, [[2.3, 23.5], [2.35, 24.4], [3.32, 23.85], [3.1, 23.3]], 2.105);
    k.lathe(PORTAL, shaft(0.28, 2.1, 6.86), COLUMN[0], COLUMN[1], 28);
    k.at(COLUMN[0], 0, COLUMN[1], Math.PI / 6, () => {
      k.box(PORTAL, -0.37, 0.37, 2.08, 2.17, -0.37, 0.37);
      k.box(FRAME, -0.36, 0.36, 6.75, 6.86, -0.36, 0.36);
    });
  });
}

function entablature(k: Kit) {
  const line = mirrored([...hollow(0, 2.36, 0, 12).slice(1), ...FLANK]);
  line.splice(line.length / 2, 0, [0, bow(0)]);
  k.mould(PORTAL, line, [[-0.3, 6.86], [0, 6.86], [0, 7.05], [0.05, 7.05], [0.05, 7.1], [0.02, 7.12], [0.02, 7.55], [0.05, 7.58], [0.05, 7.84]]);
  k.mould(CORNICE, line, [[0.05, 7.84], [0.47, 7.84], [0.47, 7.93], [0.5, 7.95], [0.51, 8.0], [0.55, 8.05], [0.56, 8.09], [0.56, 8.12], [-0.6, 8.2]]);
  k.deck(ROOF_LEAD, line, 8.16);
  for (let i = -3; i <= 3; i++) k.at(i * 0.66, 0, bow(i * 0.66) + 0.02, turnAt(i * 0.66), () => triglyph(k, 0));
  for (const x of [-1.65, -0.99, -0.33, 0.33, 0.99, 1.65]) k.at(x, 0, bow(x) + 0.02, turnAt(x), () => rosette(k, 0));
  k.both(() => {
    k.edges([FLANK[0], FLANK[1]], false, (len) => k.at(0, 0, 0.02, 0, () => { triglyph(k, -len / 2 + 0.17, 0.3); rosette(k, 0); triglyph(k, len / 2 - 0.17, 0.3); }));
    k.edges([FLANK[1], FLANK[2]], false, (len) => k.at(0, 0, 0.02, 0, () => { for (let i = 0; i < 5; i++) { const x = -len / 2 + 0.2 + i * 0.6; triglyph(k, x, 0.32); if (i < 4) rosette(k, x + 0.3); } }));
  });
  // pediment over the hollow front
  const [half, y0, rise] = [2.55, 8.05, 1.08];
  const N = 12;
  k.both(() => {
    const top = (x: number) => y0 + rise * (1 - x / half);
    const rake = (a: number, b: number, z0: number, z1: number, t: Tint) => k.smooth(() => {
      for (let i = 0; i < N; i++) {
        const [p, q] = [(half * i) / N, (half * (i + 1)) / N];
        const P = (x: number, y: number, z: number): V3 => [x, y, bow(Math.min(x, 2.36)) + z];
        k.quad(t, P(p, top(p) + a, z1), P(q, top(q) + a, z1), P(q, top(q) + b, z1), P(p, top(p) + b, z1));
        k.quad(t, P(p, top(p) + b, z1), P(q, top(q) + b, z1), P(q, top(q) + b, z0), P(p, top(p) + b, z0));
        k.quad(t, P(p, top(p) + a, z0), P(q, top(q) + a, z0), P(q, top(q) + a, z1), P(p, top(p) + a, z1));
      }
    }, 13);
    rake(-0.2, -0.13, -0.3, 0.1, PORTAL);
    rake(-0.13, -0.04, -0.3, 0.17, PORTAL);
    rake(-0.04, 0.04, -0.3, 0.44, CORNICE);
    rake(0.04, 0.1, -0.3, 0.48, CORNICE);
    rake(0.1, 0.16, -0.6, 0.54, CORNICE);
    k.smooth(() => {
      for (let i = 0; i < N; i++) {
        const [p, q] = [(half * i) / N, (half * (i + 1)) / N];
        const z = (x: number) => bow(Math.min(x, 2.36)) - 0.3;
        k.quad('#3b3530', [p, y0, z(p)], [q, y0, z(q)], [q, top(q), z(q)], [p, top(p), z(p)]);
      }
    });
    // stepped triangle round the relief, open corners beside it
    k.smooth(() => {
      const edge = (x: number, t: number) => { const lo = Math.max(8.12, 8.8 - 0.5 * x); return lo + (8.93 - 0.4235 * x - lo) * t; };
      const steps: Array<[number, number, number]> = [[0, 0.3, -0.16], [0.3, 0.65, -0.1], [0.65, 1, -0.03]];
      for (const [t0, t1, d] of steps) for (let i = 0; i < 8; i++) {
        const [p, q] = [0.2 * i, 0.2 * (i + 1)];
        const P = (x: number, t: number, z: number): V3 => [x, edge(x, t), bow(x) + z];
        k.quad(FRAME, P(p, t0, d), P(q, t0, d), P(q, t1, d), P(p, t1, d));
        k.quad(FRAME, P(p, t0, d - 0.1), P(q, t0, d - 0.1), P(q, t0, d), P(p, t0, d));
        if (i === 7) k.quad(FRAME, P(q, t0, d), P(q, t0, -0.3), P(q, t1, -0.3), P(q, t1, d));
      }
    }, 13);
    // lead-covered boxes in the corners against the church
    k.slab(ROOF_LEAD, [[3.5, 7.1], [4.45, 7.1], [4.45, 8.45], [3.5, 8.75]], 20.75, 20.9);
  });
}

/** stone bell over the porch, its cornice arching over the shell, and the block under Faith */
function bell(k: Kit) {
  const neck: V2[] = [[-1.75, 20], [-1.28, 21.68], [-0.92, BELL_Z], [0.92, BELL_Z], [1.28, 21.68], [1.75, 20]];
  const body = bend(16, (u) => [1.2 * (1 - Math.sin((u * Math.PI) / 2)) ** 1.15, 8.92 + u * 2.03]);
  k.mould(BELL, neck, [[1.2, 8.14], [1.24, 8.2], ...bend(10, (u): V2 => [1.24 + Math.sin(u * Math.PI) * 0.19, 8.22 + (1 - Math.cos(u * Math.PI)) * 0.32]), [1.24, 8.9], ...body]);
  const crown: V2[] = [[0, 10.95], [0.05, 10.96], [0.05, 11.03], [0.12, 11.07], [0.16, 11.14], [0.27, 11.18], [0.28, 11.27], [0.33, 11.32], [0.34, 11.39], [0, 11.46]];
  const R = 0.62;
  k.both(() => k.mould(BELL, [[R, BELL_Z], ...neck.slice(3)], crown));
  // the same mouldings carried over the arch
  k.smooth(() => {
    const n = 24;
    const q = (i: number, [p, y]: V2): V3 => { const a = (i / n) * Math.PI; const r = R + (y - 10.95) * 0.66; return [Math.cos(a) * r, 11.02 + Math.sin(a) * r, BELL_Z + p]; };
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < crown.length; j++) k.quad(BELL, q(i, crown[j]), q(i, crown[j + 1]), q(i + 1, crown[j + 1]), q(i + 1, crown[j]));
  }, 13);
  k.sheet(BELL, [[-R, 10.9], ...bend(20, (u): V2 => [-Math.cos(u * Math.PI) * R, 11.02 + Math.sin(u * Math.PI) * R]), [R, 10.9]].reverse() as V2[], [], BELL_Z + 0.005);
  k.deck(BELL, neck, 11.44);
  const seat: V2[] = [[-1.05, 20.2], [-0.95, 21.3], [-0.6, 21.7], [0.6, 21.7], [0.95, 21.3], [1.05, 20.2]];
  k.mould(BELL, seat, [[0.34, 11.4], [0.34, 11.52], [0.26, 11.56], [0.14, 11.68], [0.06, 11.86], [0.05, 11.96], ...bend(10, (u): V2 => [0.05 + Math.sin(u * Math.PI) * 0.17, 11.98 + (1 - Math.cos(u * Math.PI)) * 0.29]), [0.02, 12.58], [-0.1, 12.6]]);
  k.deck(BELL, seat, 12.59);
}

function portal(k: Kit) {
  portalSteps(k);
  porchBody(k);
  entablature(k);
  bell(k);
}

/** Peterskirche; origin under the lantern, +z to the Petersplatz front. */
export function buildPeterskirche(k: Kit) {
  k.both(() => { half(k); tower(k); choirAndSacristies(k); });
  centre(k);
  k.at(13.5, 0, -0.2, Math.PI / 2, () => chapelField(k, true));
  k.at(-13.5, 0, -0.2, -Math.PI / 2, () => chapelField(k, false));
  k.deck(SHEET, FULL, 24.96);
  k.limb(RIB, [0, 28.4, -11], [0, 28.4, -25.6], 0.081, 0.081, 16);
  k.limb(RIB, [0, 28.4, -25.6], [0, 24.75, -29.95], 0.04, 0.04, 10);
  dome(k);
  portal(k);
  porch(k, -16.7, -12.6);
  k.at(0, 0, 0, 0, () => porch(k, -17.5, -9), [-1, 1, 1]);
  k.at(0, 0, -29.1, Math.PI, () => { apseNiche(k, 4.6, 3.9); apseNiche(k, 16.8, 3.3); });
  k.at(0, 28.4, -25.6, Math.PI, () => weathercock(k));
}
