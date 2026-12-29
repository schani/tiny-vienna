import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { leaf, volute } from '../../heroes/palaceKit';
import { mask, vase } from '../../heroes/ringOrnament';
import { between, shop } from '../schottenstift/fronts';
import { ampersand, band, belt, doors, garland, hash, lantern, light, middles, mould, pipe, row, type Look } from '../schottenstift/kit';

/** Fronts of the Melkerhof. Heights and the plain windows of the short front read off photographs of it, spacing of the bays off one along the Schottengasse. */

export const C = { wall: '#d9c69b', field: '#d3bf93', trim: '#e2d2ab', deep: '#ab9a74', sash: '#f1eee6', grey: '#cfc6b0', stone: '#d6cbb2', tin: 'metal#8b8f8d', wood: '#3a2a20', green: '#17332a', gold: 'metal#c9a24c' };
type Tint = { wall: Mat; field: Mat; trim: Mat; deep: Mat };
/** the short front and the corner are painted cooler than the Schottengasse */
export const GREY: Tint = { wall: '#cfc5ae', field: '#c9bfa8', trim: '#dad1bb', deep: '#a29a86' };
const CLAY: Tint = { wall: '#b57a55', field: '#ad7350', trim: '#c08a66', deep: '#a86e4c' };
const Y = { foot: -1.4, belt: 4.05, string: 8.75, eave: 21.2 };
const ROWS: Pt2[] = [[5.3, 7.8], [10, 12.05], [13.75, 15.5], [17.45, 19.2]];
const W = 1.2;
const sashes: Look = { frame: C.trim, sash: C.sash, w: 0.1, d: 0.05, deep: 0.1, sill: 0, bar: 0.07 };

/** field of drops under a sill: a sunk panel whose lower edge is cut in steps, three small drops at each end */
function apron(p: Part, t: Tint, x: number, y: number, w: number, h: number) {
  p.box(t.field, x - w / 2, x + w / 2, y - h, y, 0, 0.05);
  const o: Pt2[] = [[-0.36, -0.62], [-0.2, -0.62], [-0.14, -0.74], [0.14, -0.74], [0.2, -0.62], [0.36, -0.62], [0.36, -0.28], [-0.36, -0.28]];
  p.prism(t.trim, o.map(([a, b]): Pt2 => [x + a * w, y + b * h]), 0.05, 0.085);
  p.detail(0.05, () => { for (const s of [-1, 1]) for (const d of [-0.06, 0, 0.06]) p.box(t.trim, x + s * w * 0.33 + d - 0.02, x + s * w * 0.33 + d + 0.02, y - h * 0.76, y - h * 0.64, 0.04, 0.08); });
}
function sill(p: Part, t: Tint, o: Win) {
  mould(p, t.trim, o.x - o.w / 2 - 0.26, o.x + o.w / 2 + 0.26, [[0, o.lo - 0.24], [0.06, o.lo - 0.22], [0.1, o.lo - 0.12], [0.2, o.lo - 0.09], [0.2, o.lo - 0.02], [-0.06, o.lo + 0.02]]);
}
/** consoles at both ends of a hood with a string of husks below */
function ears(p: Part, t: Tint, o: Win, y: number, h: number) {
  for (const s of [-1, 1] as const) {
    const x = o.x + s * (o.w / 2 + 0.2);
    p.box(t.trim, x - 0.11, x + 0.11, y - h, y, 0, 0.12);
    p.box(t.trim, x - 0.13, x + 0.13, y - 0.12, y, 0, 0.24);
    p.box(t.trim, x - 0.09, x + 0.09, y - h * 0.5, y - 0.12, 0.1, 0.18);
    p.detail(0.08, () => { for (const d of [-0.05, 0.05]) p.ball(t.trim, [x + d, y - h - 0.06, 0.05], [0.035, 0.07, 0.04], 4); });
  }
}
/** first floor: gable and arch in turn over a frieze with a garlanded head */
function noble(p: Part, t: Tint, o: Win, kind: 1 | 2, far: boolean) {
  light(p, o, 0, { ...sashes, frame: t.trim, far });
  p.box(t.field, o.x - o.w / 2 - 0.36, o.x + o.w / 2 + 0.36, 7.9, 8.78, 0, 0.07);
  ears(p, t, o, 8.78, 0.75);
  p.hood(t.trim, o.x, o.w / 2 + 0.46, 8.78, 0, kind, 0.36, kind === 1 ? 0.52 : 0.46);
  mask(p, t.trim, o.x, 8.36, 0.08, 0.46);
  for (const s of [-1, 1]) garland(p, t.trim, o.x + (s > 0 ? 0.14 : -o.w / 2 - 0.02), o.x + (s > 0 ? o.w / 2 + 0.02 : -0.14), 8.56, 0.08, 0.24, 0.1);
  // small spray in the gable
  p.detail(0.1, () => { for (const s of [-1, 1] as const) volute(p, t.trim, o.x + s * 0.17, 9.0, 0.1, 0.1, s, 0.07, 1.2); p.ball(t.trim, [o.x, 9.06, 0.12], [0.08, 0.12, 0.06], 6); });
}
/** second floor: straight hood on a frieze of three small swags */
function second(p: Part, t: Tint, o: Win, far: boolean) {
  light(p, o, 0, { ...sashes, frame: t.trim, far });
  p.box(t.field, o.x - o.w / 2 - 0.3, o.x + o.w / 2 + 0.3, 12.15, 12.82, 0, 0.06);
  mould(p, t.trim, o.x - o.w / 2 - 0.44, o.x + o.w / 2 + 0.44, [[0, 12.74], [0.08, 12.78], [0.1, 12.86], [0.3, 12.9], [0.32, 13.02], [0, 13.1]]);
  p.quad(C.tin, [o.x - o.w / 2 - 0.46, 13.03, 0.34], [o.x + o.w / 2 + 0.46, 13.03, 0.34], [o.x + o.w / 2 + 0.46, 13.13, 0], [o.x - o.w / 2 - 0.46, 13.13, 0]);
  ears(p, t, { ...o, w: o.w - 0.1 }, 12.76, 0.42);
  if (!far) for (const [a, b] of [[-0.58, -0.2], [-0.19, 0.19], [0.2, 0.58]]) garland(p, t.trim, o.x + a, o.x + b, 12.62, 0.06, 0.2, 0.075);
  else garland(p, t.trim, o.x - 0.55, o.x + 0.55, 12.62, 0.06, 0.26, 0.09);
  p.box(t.field, o.x - o.w / 2 - 0.18, o.x + o.w / 2 + 0.18, o.lo - 0.95, o.lo - 0.24, 0, 0.04);
}

export interface Bays { xs: number[]; /** parts that stand forward a hand's breadth */ out: Pt2[]; /** windows from this bay on have frames only */ bare?: number }

/** storeys over the shops for a whole front */
export function storeys(p: Part, len: number, b: Bays, t: Tint, far = false, /** ground before each bay, where it reaches the first floor */ lane?: number[]) {
  const { xs } = b;
  /** first-floor window of a bay, shortened from below by the lane, or none */
  const first = (i: number): Win | undefined => { const lo = Math.max(ROWS[0][0], (lane?.[i] ?? -9) + 0.95); return ROWS[0][1] - lo < 0.9 ? undefined : { x: xs[i], w: W, lo, hi: ROWS[0][1] }; };
  const cuts: Pt2[] = [[Y.belt, Y.string], [Y.string, 13.2], [13.2, 16.9], [16.9, 20.6]];
  ROWS.forEach(([lo, hi], r) => p.wall(r || b.bare === 0 ? t.wall : t.deep, 0, len, ...cuts[r], r ? row(xs, W, lo, hi) : xs.flatMap((_, i) => first(i) ?? []), 0, 0.2));
  // banded first floor
  if (b.bare !== 0) p.courses(t.wall, 0, len, Y.belt + 0.2, Y.string - 0.1, 0, 0.055, 0.44, xs.map((x) => ({ x, w: W + 0.85, lo: 4.2, hi: 9.4 })), 0, 0.045);
  for (const x of xs) p.wall(t.wall, x - W / 2 - 0.44, x + W / 2 + 0.44, Y.belt + 0.2, Y.string - 0.1, xs.flatMap((_, i) => (xs[i] === x ? first(i) ?? [] : [])), 0.056, 0.05);
  xs.forEach((x, i) => {
    const o = ROWS.map(([lo, hi]): Win => ({ x, w: W, lo, hi }));
    const w1 = first(i);
    if (i >= (b.bare ?? 99)) {
      for (const w of [w1, ...o.slice(1)]) if (w) { light(p, w, 0, { ...sashes, frame: t.trim, w: 0.16, far: true }); sill(p, t, w); }
      return;
    }
    if (w1) { noble(p, t, w1, i % 2 ? 2 : 1, far); sill(p, t, w1); }
    if (w1?.lo === ROWS[0][0]) apron(p, t, x, w1.lo - 0.22, W + 0.4, 0.8);
    second(p, t, o[1], far);
    sill(p, t, o[1]);
    for (const w of o.slice(2)) {
      light(p, w, 0, { ...sashes, frame: t.trim, far: true });
      sill(p, t, w);
      apron(p, t, x, w.lo - 0.22, W + 0.3, 0.88);
    }
  });
  // tall sunk fields on the piers, between second floor and eaves
  const edges = [0, ...b.out.flat(), len].sort((a, c) => a - c);
  const between_ = [-9, ...xs, len + 9].slice(1).map((x, i) => [i ? xs[i - 1] + W / 2 + 0.42 : 0.3, x > len ? len - 0.3 : x - W / 2 - 0.42] as Pt2);
  if (b.bare !== 0) for (const [a, c] of between_) {
    // a field stops at the edges of the forward parts
    const inner = [a, ...edges.filter((e) => e > a + 0.05 && e < c - 0.05), c];
    for (let i = 0; i + 1 < inner.length; i++) {
      const [u, v] = [inner[i] + (i ? 0.22 : 0), inner[i + 1] - (i + 2 < inner.length ? 0.22 : 0)];
      if (v - u < 0.4) continue;
      for (const [y0, y1] of [[9.35, 13.1], [13.5, 20.1]]) p.detail(0.06, () => {
        for (const [x0, x1, l, h] of [[u, v, y0, y0 + 0.07], [u, v, y1 - 0.07, y1], [u, u + 0.07, y0, y1], [v - 0.07, v, y0, y1]]) p.box(t.trim, x0, x1, l, h, 0, 0.035);
      });
    }
  }
  for (const [a, c] of b.out) {
    // forward part: flat strips at its ends, mouldings carried round it
    for (const [u, v] of [[a, a + 0.62], [c - 0.62, c]]) {
      p.box(t.wall, u, v, Y.belt + 0.2, 20.5, 0, 0.09);
      mould(p, t.trim, u - 0.03, v + 0.03, belt(Y.string - 0.14, Y.string + 0.1, 0.16), 0.09);
    }
    eaves(p, a - 0.02, c + 0.02, t, 0.1);
  }
}
const EAVES: Pt2[] = [[0, -0.95], [0.06, -0.93], [0.06, -0.72], [0.12, -0.66], [0.16, -0.5], [0.3, -0.36], [0.34, -0.3], [0.62, -0.26], [0.62, -0.12], [0.7, -0.04], [0.72, 0.04], [0, 0.06]].map(([d, h]): Pt2 => [d, Y.eave + h]);
function eaves(p: Part, x0: number, x1: number, t: Tint, z = 0) {
  const y = Y.eave;
  mould(p, t.trim, x0, x1, EAVES, z);
  p.quad(C.tin, [x0, y + 0.05, z + 0.74], [x1, y + 0.05, z + 0.74], [x1, y + 0.32, z - 0.35], [x0, y + 0.32, z - 0.35]);
}
/** string courses and eaves round all corners of the house, along its fronts; the bare south gable (stretch 0) has only the lowest */
export function girdles(p: Part, pts: Pt2[], cool: number) {
  const m = (i: number): Mat => (i === cool ? GREY.trim : i > cool ? CLAY.trim : C.trim);
  band(p, pts, [[0, Y.belt - 0.14], [0.08, Y.belt - 0.12], [0.1, Y.belt], [0.24, Y.belt + 0.08], [0.24, Y.belt + 0.2], [0, Y.belt + 0.28]], m);
  const rest = pts.slice(1);
  band(p, rest, belt(Y.string - 0.14, Y.string + 0.1, 0.16), (i) => m(i + 1));
  band(p, rest, EAVES, (i) => m(i + 1));
  band(p, rest, [[0.74, Y.eave + 0.02], [0.74, Y.eave + 0.05], [-0.35, Y.eave + 0.32]], () => C.tin);
}
/** ground floor: banded stone, shop openings in the bays, string course above */
function ground(p: Part, len: number, wins: Win[], t: Tint) {
  p.wall(t.deep, 0, len, Y.foot, Y.belt, wins, 0, 0.4);
  p.courses(t.wall, 0, len, 0.75, Y.belt - 0.12, 0, 0.055, 0.46, wins.map((o) => ({ ...o, lo: 0 })), 0, 0.05);
  for (const [a, b] of between(0, len, wins)) p.box('slab#b7ae9a', a, b, Y.foot, 0.75, 0, 0.09);
}

/** gateway: columns turned to scrolls under a slab, head between garlands on the keystone, the abbey's arms and two vases on top */
function portal(p: Part, x: number, bust: boolean) {
  const [m, w, h] = [C.stone, 2.7, 4.0];
  for (const s of [-1, 1] as const) {
    const c = x + s * (w / 2 + 0.42);
    p.box(m, c - 0.4, c + 0.4, -1, 1.05, 0, 0.42);
    p.box(m, c - 0.34, c + 0.34, 1.05, 3.1, 0, 0.3);
    p.box(m, c - 0.24, c + 0.24, 1.25, 2.95, 0.3, 0.35);
    mould(p, m, c - 0.36, c + 0.36, [[0.3, 1.05], [0.38, 1.07], [0.38, 1.13], [0.3, 1.2]]);
    // big scroll with a bunch of laurel instead of a capital
    p.box(m, c - 0.32, c + 0.32, 3.1, 4.3, 0, 0.42);
    volute(p, m, c, 3.98, 0.42, 0.28, s, 0.24, 1.8);
    volute(p, m, c, 3.35, 0.38, 0.17, -s as 1 | -1, 0.16, 1.4);
    p.detail(0.1, () => { for (let i = 0; i < 5; i++) for (const d of [-1, 1]) leaf(p, m, c + d * 0.07, 3.15 - i * 0.2, 0.31, 0.16, -0.22, 0.05, d * 0.35); });
    // reveal turned towards the door
    p.box(m, x + s * (w / 2 - 0.08) - 0.08, x + s * (w / 2 - 0.08) + 0.08, 0.2, 3.35, -0.5, 0.2);
    p.box(m, x + s * (w / 2 - 0.1) - 0.13, x + s * (w / 2 - 0.1) + 0.13, 3.05, 3.2, -0.5, 0.24);
  }
  // flat arch
  const n = 14;
  const arch = (i: number): Pt2 => { const a = Math.PI * (i / n); return [x - Math.cos(a) * (w / 2 - 0.05), 3.2 + Math.sin(a) * 0.62]; };
  for (let i = 0; i < n; i++) { const [a, b] = [arch(i), arch(i + 1)]; p.prism(m, [a, b, [b[0], 4.36], [a[0], 4.36]], 0, 0.22); p.quad(m, [...a, 0.2], [...a, -0.5], [...b, -0.5], [...b, 0.2], 0.7); p.quad(m, [...a, 0.22], [...b, 0.22], [b[0], b[1] + 0.16, 0.3], [a[0], a[1] + 0.16, 0.3]); }
  mask(p, m, x, 4.02, 0.3, 0.72, true);
  for (const s of [-1, 1]) garland(p, m, x + (s > 0 ? 0.3 : -1.3), x + (s > 0 ? 1.3 : -0.3), 4.28, 0.26, 0.34, 0.17);
  // slab, bent forward over the scrolls
  mould(p, m, x - 2.25, x + 2.25, [[0, 4.32], [0.4, 4.36], [0.44, 4.46], [0.62, 4.5], [0.66, 4.62], [0.62, 4.68], [0, 4.76]]);
  for (const s of [-1, 1]) mould(p, m, x + s * 1.77 - 0.5, x + s * 1.77 + 0.5, [[0, 4.32], [0.3, 4.36], [0.33, 4.46], [0.5, 4.5], [0.54, 4.62], [0.5, 4.68], [0, 4.76]], 0.22);
  for (const s of [-1, 1]) { p.box(m, x + s * 1.77 - 0.27, x + s * 1.77 + 0.27, 4.7, 4.86, 0.12, 0.62, true); vase(p, m, x + s * 1.77, 4.84, 0.38, 1.35); garland(p, m, x + s * 1.77 - 0.26, x + s * 1.77 + 0.26, 5.66, 0.72, 0.14, 0.07); }
  // cartouche with crossed keys, mitre above
  const z = 0.22;
  p.box(m, x - 0.95, x + 0.95, 4.7, 4.95, 0.05, 0.42);
  const oval: Pt2[] = Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return [x + Math.sin(a) * -0.46, 5.5 - Math.cos(a) * 0.62] as Pt2; }).reverse();
  p.prism(m, oval, 0.05, z + 0.12);
  p.ball(m, [x, 5.5, z + 0.1], [0.36, 0.5, 0.09], 12);
  if (bust) for (const s of [-1, 1]) { p.limb(m, [x - s * 0.2, 5.22, z + 0.2], [x + s * 0.19, 5.75, z + 0.2], 0.03, 0.03, 5); p.box(m, x + s * 0.19 - 0.07, x + s * 0.19 + 0.05, 5.68, 5.82, z + 0.17, z + 0.23); p.ball(m, [x - s * 0.22, 5.18, z + 0.2], [0.07, 0.07, 0.03], 6); }
  for (const s of [-1, 1] as const) {
    volute(p, m, x + s * 0.56, 5.98, z - 0.05, 0.2, s, 0.18, 1.6);
    volute(p, m, x + s * 0.66, 5.08, z - 0.05, 0.24, -s as 1 | -1, 0.2, 1.6);
    p.detail(0.1, () => { for (let i = 0; i < 5; i++) leaf(p, m, x + s * (0.55 + i * 0.05), 5.2 + i * 0.16, z, 0.2, 0.26, 0.1, s * -(0.5 + i * 0.12)); });
  }
  p.prism(m, [[x - 0.24, 6.12], [x + 0.24, 6.12], [x + 0.29, 6.4], [x, 6.86], [x - 0.29, 6.4]], z - 0.1, z + 0.12);
  p.ball(m, [x, 6.9, z], 0.05, 6);
  // leaves of the gate, half open: dark oak with panels
  for (const s of [-1, 1]) p.box(C.wood, x + s * 1.24 - 0.05, x + s * 1.24 + 0.05, 0.24, 3.0, -1.75, -0.45, true);
  p.box(C.wood, x - 1.3, x + 1.3, 3.0, 3.18, -0.52, -0.36, true);
  p.pane({ x, w: 2.56, lo: 3.18, hi: 3.9 }, -0.44, C.wood, 6, 1, 0.05);
}

/** Schottengasse: three bays, ten that stand forward between two gateways, three bays */
export const EAST: Bays = { xs: [2.9, 6.5, 10.1, 14.9, 18.6, 22.25, 25.9, 29.55, 33.25, 36.9, 40.55, 44.2, 47.9, 52.8, 56.4, 60.1], out: [[12.35, 50.45]] };
export const GATES = [14.9, 47.9];
export function schottengasse(p: Part, len: number) {
  const t: Tint = C;
  const xs = EAST.xs;
  const open = xs.map((x, i): Win => (GATES.includes(x) ? { x, w: 2.7, lo: 0.2, hi: 3.95 } : { x, w: i < 2 ? 2 : 1.7, lo: 0.2, hi: i < 2 ? 3.45 : 3.3 }));
  ground(p, len, open, t);
  storeys(p, len, EAST, t);
  const who: Parameters<typeof shop>[2][] = [{ frame: '#8f8b82', door: 0 }, { frame: '#7d776c' }, { frame: '#c9c5bb' }, {}, { frame: '#3c4640' }, { frame: '#2d2b28' }, { frame: '#5a5348', door: -1 }, { frame: '#77736a' }, { frame: '#4a4138' }, { frame: '#6a665d', door: -1 }, { frame: '#3f3d39' }, { frame: '#8d8678' }, {}, { frame: '#5c1f22' }, { frame: C.green }, { frame: C.green, door: -1 }];
  open.forEach((o, i) => { if (!GATES.includes(o.x)) shop(p, o, who[i]); });
  for (const g of GATES) portal(p, g, true);
  // signs, as in the photograph
  p.text('#d9951f', 'NAGY', 2.9, 3.6, 0.5, 0.06, 0.24, 6.6);
  p.text('#d9951f', 'HÜTE', 6.5, 3.6, 0.5, 0.06, 0.24, 6.6);
  p.box('#efeee8', 9.25, 10.95, 3.36, 3.92, 0.05, 0.12); p.text('#23211e', 'MARJEM', 10.1, 3.54, 0.26, 0.12, 0.01);
  sign(p, 17.4, 3.35, C.green, 'MELKER', 'STIFTSKELLER', true);
  sign(p, 20.4, 3.4, '#1c1b1a', 'OUI', '', false);
  sign(p, 58.2, 3.4, '#6a1a1c', 'RADATZ', '', true);
  for (const x of [4.7, 12.05, 27.7, 42.4, 58.2]) p.box('#e9e4d6', x - 0.12, x + 0.12, 4.55, 4.8, 0.06, 0.2);
  // flag by the second gate
  p.limb('metal#3a3d3c', [31.4, 4.5, 0.1], [31.4, 5.6, 1.9], 0.025, 0.02, 5);
  for (const [i, c] of ['#c8342f', '#f2efe8', '#c8342f'].entries()) p.quad(c, [31.4, 4.85 + i * 0.12 - 0.5, 0.9 + i * 0.32], [31.55, 4.1 + i * 0.12, 1.1 + i * 0.32], [31.55, 4.3 + i * 0.12, 1.42 + i * 0.32], [31.4, 5.05 + i * 0.12 - 0.05, 1.2 + i * 0.32]);
  for (const x of [12.2, 50.6]) pipe(p, C.tin, x, 0.3, 20.4, 0.12);
}
/** board hung out over the pavement, lettered on both sides */
function sign(p: Part, x: number, y: number, m: Mat, a: string, b: string, oval: boolean) {
  const q = new Part();
  q.limb('metal#2c2f2e', [-0.1, 0.5, 0], [1.9, 0.5, 0], 0.025, 0.02, 5);
  const o: Pt2[] = oval ? Array.from({ length: 20 }, (_, i): Pt2 => { const t = (i / 20) * Math.PI * 2; return [1.05 + Math.cos(t) * 0.78, Math.sin(t) * 0.42]; }) : [[0.35, -0.3], [1.75, -0.3], [1.75, 0.3], [0.35, 0.3]];
  q.prism(m, o, 0.005, 0.03);
  if (b) { q.text('#ece5cf', a, 1.05, 0.04, 0.2, 0.03, 0.004); q.text('#ece5cf', b, 1.05, -0.24, 0.17, 0.03, 0.004); } else q.text('#ece5cf', a, 1.05, -0.12, 0.24, 0.03, 0.004);
  const r = new Part();
  r.prism(m, o.map(([u, v]): Pt2 => [-u, v]).reverse(), 0.005, 0.03);
  if (b) { r.text('#ece5cf', a, -1.05, 0.04, 0.2, 0.03, 0.004); r.text('#ece5cf', b, -1.05, -0.24, 0.17, 0.03, 0.004); } else r.text('#ece5cf', a, -1.05, -0.12, 0.24, 0.03, 0.004);
  // the board stands square to the wall
  p.add(q, x, y, 0, -Math.PI / 2);
  p.add(r, x, y, 0, Math.PI / 2);
}

/** HAARDT & KRÜGER, centred on x */
function firm(p: Part, x: number, y: number, h: number, z: number, d: number, pitch: number, serif: boolean) {
  const half = (pitch * 6 * 0.86 * h) / 7 / 2;
  p.text(C.gold, 'HAARDT', x - half - h * 0.62, y, h, z, d, pitch, serif);
  p.text(C.gold, 'KRÜGER', x + half + h * 0.62, y, h, z, d, pitch, serif);
  ampersand(p, C.gold, x, y, h, z, d);
}
/** two short walls where the house steps back at its south-east corner */
export function nook(p: Part, len: number, clay = false) {
  ground(p, len, [], clay ? CLAY : C);
  storeys(p, len, { xs: [], out: [], bare: 0 }, clay ? CLAY : C, true);
}

/** short front towards the square at the Schottentor: Haardt & Krüger under it, dark green and gold */
export function north(p: Part, len: number) {
  const xs = [2.55, 6.05, 9.5, 12.9, ...middles(14.6, len - 11.2, 8), len - 9.2, len - 5.8, len - 2.4];
  const n = 8;
  const open = xs.slice(0, n).map((x): Win => ({ x, w: 1.75, lo: 0.2, hi: 3.25 }));
  const rest = xs.slice(n).map((x): Win => ({ x, w: 1.2, lo: 1.5, hi: 3.3 }));
  ground(p, len, [...open, ...rest], GREY);
  storeys(p, len, { xs, out: [[14.55, len - 11.1]], bare: 4 }, GREY);
  for (const o of rest) { light(p, o, 0, { ...sashes, frame: GREY.trim, sill: 0.12 }); }
  open.forEach((o, i) => {
    shop(p, o, { frame: C.green, door: i % 3 ? 0 : 1 });
    p.box(C.green, o.x - 0.9, o.x + 0.9, 2.75, 3.25, -0.32, 0.05);
    firm(p, o.x, 2.92, 0.13, 0.05, 0.01, 6.4, false);
    // framed show case on the pier
    const c = o.x + 1.72;
    if (i < n - 1) { p.box(C.green, c - 0.55, c + 0.55, 1.1, 2.2, 0.06, 0.2); p.flat('glow#c9b27a', c - 0.47, c + 0.47, 1.18, 2.12, 0.205); p.detail(0.1, () => { for (let k = 0; k < 6; k++) p.flat(['#7b2f2a', '#3c5a6b', '#e6dfcd'][k % 3], c - 0.42 + (k % 3) * 0.29, c - 0.18 + (k % 3) * 0.29, 1.24 + Math.floor(k / 3) * 0.43, 1.6 + Math.floor(k / 3) * 0.43, 0.212); }); }
  });
  p.box(C.green, 0.35, 11.3, 4.4, 5.12, 0.24, 0.32);
  p.box(C.gold, 0.42, 11.23, 4.46, 4.49, 0.32, 0.325); p.box(C.gold, 0.42, 11.23, 5.03, 5.06, 0.32, 0.325);
  firm(p, 5.8, 4.56, 0.42, 0.32, 0.015, 7, true);
  for (const x of [7.8, 19]) lantern(p, x, 3.4, 0.08, 1);
  for (const x of [14.4, len - 10.9]) pipe(p, C.tin, x, 0.3, 20.4, 0.12);
}
/** terracotta front with plain frames on the cobbled lane of the bastion, which climbs from g1 at the right end to g0 at the left: the storeys start above it */
export function west(p: Part, len: number, g0: number, g1: number) {
  const n = Math.max(1, Math.round(len / 3.3));
  const xs = middles(0.4, len - 0.4, n);
  const at = (x: number) => g0 + ((g1 - g0) * x) / len;
  const low = row(xs.filter((x) => at(x) < 1.6), W, 1.9, 3.5);
  ground(p, len, low, CLAY);
  for (const o of low) light(p, o, 0, { ...sashes, frame: CLAY.trim, sill: 0.12 });
  storeys(p, len, { xs, out: [], bare: 0 }, CLAY, true, xs.map((x) => at(x)));
  // plinth that follows the lane
  p.prism('slab#b3aa96', [[0, g0 - 0.8], [len, g1 - 0.8], [len, g1 + 0.55], [0, g0 + 0.55]], -0.05, 0.1);
}
/** end wall towards the Freyung: two more shop openings of the hatter, one window, a bare gable with the sign of the cellar */
export function south(p: Part, len: number) {
  const open: Win[] = [{ x: len - 2.6, w: 2.1, lo: 0.2, hi: 3.45 }, { x: len - 7, w: 2.3, lo: 0.2, hi: 3.45 }];
  ground(p, len, open, C);
  const o: Win = { x: len - 5.2, w: 1.35, lo: 5.3, hi: 7.8 };
  p.wall('#dfcfae', 0, len, Y.belt, 21, [o], 0, 0.3);
  light(p, o, 0, { frame: C.trim, sash: C.sash, w: 0, deep: 0.22, sill: 0.1 });
  for (const w of open) shop(p, w, { frame: '#77736a', door: 0 });
  p.text('#d9951f', 'NAGY', open[1].x, 3.62, 0.5, 0.06, 0.24, 6.6);
  p.text('#d9951f', 'HÜTE', open[0].x, 3.62, 0.5, 0.06, 0.24, 6.6);
  p.box('#e9ecec', 0.6, len - 0.6, 4.45, 5.15, 0.05, 0.12);
  p.text('#27343c', 'MELKER STIFTSKELLER', len / 2, 4.62, 0.38, 0.12, 0.015);
}

/** ivy that climbs between two ground-floor windows of a court and spreads under the first floor */
export function creeper(p: Part, len: number, wins: Win[]) {
  if (wins.length < 2) return;
  const i = Math.floor(hash(len, 3) * (wins.length - 1));
  const x = (wins[i].x + wins[i].w / 2 + wins[i + 1].x - wins[i + 1].w / 2) / 2;
  const m = '#31493a';
  p.detail(0.03, () => { for (let k = -3; k < 9; k++) for (const s of [-1, 1]) { const [a, b]: Pt2[] = [[-0.42 * s, 0.9 + k * 0.28], [0.42 * s, 1.74 + k * 0.28]]; if (a[1] < 0.85 || b[1] > 3.4) continue; p.limb(m, [x + a[0], a[1], 0.05], [x + b[0], b[1], 0.05], 0.012, 0.012, 4); } });
  // single leaves, lying loosely on the wall
  p.detail(0.1, () => { for (let k = 0; k < 620; k++) {
    const t = hash(k, len);
    const [u, y] = t < 0.55 ? [(hash(k, 2) - 0.5) * 0.85 * (0.5 + t), 0.35 + hash(k, 5) * 3.5] : [(hash(k, 7) - 0.5) * 4.6 * Math.sqrt(hash(k, 17)), 3.45 + hash(k, 11) * 1.0];
    const [w, a, z] = [0.07 + 0.06 * hash(k, 13), (hash(k, 19) - 0.5) * 2.2, 0.05 + 0.13 * hash(k, 23)];
    const [c, n] = [Math.cos(a) * w, Math.sin(a) * w];
    const X = Math.max(0.2, Math.min(len - 0.2, x + u));
    p.quad(['#3f5a2c', '#4b6833', '#36502a', '#587339', '#466230'][k % 5], [X + n, y - c * 1.25, z + 0.05], [X + c, y + n, z], [X - n, y + c, z - 0.02], [X - c, y - n, z], 0.8 + 0.35 * hash(k, 29));
  } });
}
