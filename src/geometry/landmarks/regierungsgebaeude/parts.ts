import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { cartouche, helmet, leaf, lion, scroll as curl, visage, type Strand } from '../../heroes/hofburgOrnament';
import { carve } from './chisel';
import { bands, scroll, segHead } from '../../heroes/palaceKit';

/** Windows, mouldings and carved pieces of the former Ministry of War. All of it faces +z; heights are model heights, the street lies at 0.2. */

export const WALL: Mat = '#ebe5d6';
export const TRIM: Mat = '#e6dfce';
export const RUST: Mat = '#dfd7c2';
export const BASE: Mat = '#aeaaa1';
export const STONE: Mat = '#d8cbb2';
export const FRAME: Mat = '#efefec';
export const COPPER: Mat = 'seam#93c0b0';
export const PATINA: Mat = '#79b09b';
const GLASS = '#3d5161';
/** sheet metal on ledges */
export const SHEET: Mat = '#8d8d86';

/** floors: sill and head */
export const CELLAR: Pt2 = [1.0, 2.05];
export const GROUND: Pt2 = [4.05, 7.0];
export const FIRST: Pt2 = [9.05, 11.3];
export const SECOND: Pt2 = [13.25, 16.25];
export const THIRD: Pt2 = [18.5, 20.8];
export const FOURTH: Pt2 = [22.7, 24.95];
export const ATTIC: Pt2 = [26.95, 28.6];
/** top of the smooth foot, moulding over the ground floor, ledge under the second floor, band under the attic storey, eaves */
export const [FOOT, MOULD, LEDGE, BAND, EAVE] = [1.75, 8.3, 12.3, 25.75, 30];

const pick = (a: number, b: number) => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };

/** two casements under a transom, set back in the wall; `cross`: height of the transom */
export function sash(p: Part, o: Win, z: number, cross = 0.68, bars = false) {
  p.pane(o, z, FRAME, 1, 1, 0.075, GLASS);
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  const y = o.arch ? o.hi - o.w / 2 : o.lo + (o.hi - o.lo) * cross;
  p.box(FRAME, l, r, y - 0.055, y + 0.055, z, z + 0.1);
  p.box(FRAME, o.x - 0.065, o.x + 0.065, o.lo, y, z, z + 0.095);
  p.box(FRAME, l, r, o.lo, o.lo + 0.1, z, z + 0.08);
  for (const s of [-1, 1]) p.detail(0.05, () => {
    p.box(FRAME, o.x + s * o.w * 0.25 - o.w * 0.2, o.x + s * o.w * 0.25 - o.w * 0.2 + 0.03, o.lo + 0.08, y, z, z + 0.06);
    if (!bars) return;
    p.box(FRAME, o.x + s * o.w * 0.27 - 0.014, o.x + s * o.w * 0.27 + 0.014, o.lo, y, z, z + 0.06);
    for (let i = 1; i < 4; i++) p.box(FRAME, l + 0.05, r - 0.05, o.lo + ((y - o.lo) * i) / 4 - 0.014, o.lo + ((y - o.lo) * i) / 4 + 0.014, z, z + 0.06);
  });
}

/** moulded frame with ears at the top corners, keystone when `key` is set */
export function ears(p: Part, o: Win, z: number, key = false, w = 0.2, d = 0.09) {
  p.surround(TRIM, o, z, w, d, 0);
  const top = o.hi;
  for (const s of [-1, 1]) {
    const a = o.x + s * (o.w / 2 + w);
    p.box(TRIM, Math.min(a, a + s * 0.12), Math.max(a, a + s * 0.12), top - 0.42, top + w, z, z + d);
  }
  if (key) {
    p.prism(TRIM, [[o.x - 0.12, top - 0.04], [o.x + 0.12, top - 0.04], [o.x + 0.2, top + w + 0.16], [o.x - 0.2, top + w + 0.16]], z, z + d + 0.08);
    p.box(TRIM, o.x - 0.24, o.x + 0.24, top + w + 0.16, top + w + 0.23, z, z + d + 0.12);
  }
}
/** sill slab on a small cove */
export function sill(p: Part, x: number, w: number, y: number, z: number, d = 0.24, h = 0.14) {
  p.box(TRIM, x - w / 2, x + w / 2, y - h, y, z, z + d);
  p.box(TRIM, x - w / 2 + 0.07, x + w / 2 - 0.07, y - h - 0.09, y - h, z, z + d * 0.55);
  p.box(SHEET, x - w / 2 - 0.02, x + w / 2 + 0.02, y, y + 0.02, z, z + d + 0.02);
}
/** level hood: bed mould, slab, sheet on top */
export function shelf(p: Part, x: number, w: number, y: number, z: number, d = 0.42) {
  p.box(TRIM, x - w / 2 + 0.16, x + w / 2 - 0.16, y, y + 0.13, z, z + d * 0.45);
  p.box(TRIM, x - w / 2 + 0.06, x + w / 2 - 0.06, y + 0.13, y + 0.24, z, z + d * 0.75);
  p.box(TRIM, x - w / 2, x + w / 2, y + 0.24, y + 0.4, z, z + d);
  p.box(SHEET, x - w / 2 - 0.02, x + w / 2 + 0.02, y + 0.4, y + 0.43, z, z + d + 0.03);
}

/** moulding that follows points (x, y) of the front from left to right, with returns at the ends; section [out, up] */
export function hoodLine(p: Part, m: Mat, pts: Pt2[], z: number, section: Pt2[] = [[0, 0], [0.16, 0.02], [0.18, 0.12], [0.34, 0.16], [0.42, 0.2], [0.42, 0.34], [0, 0.37]]) {
  const n = pts.length;
  // normal of the line at each corner, mitred
  const at = pts.map((_, i): Pt2 => {
    const e = (k: number): Pt2 => { const [a, b] = [pts[k], pts[k + 1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const [a, b] = [e(Math.max(0, i - 1)), e(Math.min(n - 2, i))];
    const k = 1 + a[0] * b[0] + a[1] * b[1];
    return [(a[0] + b[0]) / k, (a[1] + b[1]) / k];
  });
  const q = (i: number, j: number): V3 => [pts[i][0] + at[i][0] * section[j][1], pts[i][1] + at[i][1] * section[j][1], z + section[j][0]];
  const draw = () => { for (let i = 0; i + 1 < n; i++) for (let j = 0; j + 1 < section.length; j++) p.quad(j === section.length - 2 ? SHEET : m, q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)); };
  if (n > 5) p.curve(draw);
  else draw();
  for (const [i, s] of [[0, -1], [n - 1, 1]] as const) for (let j = 1; j + 1 < section.length; j++) {
    if (s < 0) p.tri(m, q(i, 0), q(i, j), q(i, j + 1));
    else p.tri(m, q(i, 0), q(i, j + 1), q(i, j));
  }
}
export const bow = (x: number, y: number, r: number, a0: number, a1: number, n = 10): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });

type At = (a: number, b: number, d: number) => V3;
/** broad face of a soldier, r = half its height: jaw, cheeks, brows, nose, lips */
function features(P: At, r: number): Strand[] {
  const s = (pts: V3[], w: number[]): Strand => ({ pts, r: w.map((v) => v * r) });
  const out = [
    s([P(0, -1.02, 0.3), P(0, -0.86, 0.3), P(0, -0.5, 0.2), P(0, 0, 0.1), P(0, 0.5, 0.05), P(0, 0.95, 0)], [0.24, 0.42, 0.58, 0.72, 0.74, 0.45]),
    s([P(0, 0.34, 0.76), P(0, 0.08, 0.9), P(0, -0.1, 0.97), P(0, -0.2, 0.9), P(0, -0.24, 0.72)], [0.09, 0.1, 0.15, 0.15, 0.06]),
    s([P(-0.3, -0.5, 0.6), P(0, -0.44, 0.8), P(0.3, -0.5, 0.6)], [0.03, 0.085, 0.03]),
    s([P(-0.22, -0.6, 0.62), P(0, -0.62, 0.76), P(0.22, -0.6, 0.62)], [0.03, 0.08, 0.03]),
    s([P(-0.22, -0.88, 0.5), P(0, -0.86, 0.62), P(0.22, -0.88, 0.5)], [0.1, 0.16, 0.1]),
  ];
  for (const e of [-1, 1]) {
    out.push(s([P(e * 0.06, 0.32, 0.78), P(e * 0.3, 0.42, 0.74), P(e * 0.6, 0.24, 0.46)], [0.07, 0.12, 0.08]));
    out.push(s([P(e * 0.14, 0.13, 0.66), P(e * 0.3, 0.15, 0.7), P(e * 0.46, 0.11, 0.56)], [0.02, 0.1, 0.02]));
    out.push(s([P(e * 0.6, -0.02, 0.36), P(e * 0.42, -0.2, 0.52), P(e * 0.3, -0.42, 0.52)], [0.12, 0.22, 0.12]));
    out.push(s([P(e * 0.7, 0, 0.1), P(e * 0.6, -0.5, 0.2), P(e * 0.28, -0.88, 0.4)], [0.12, 0.2, 0.16]));
    out.push(s([P(e * 0.1, -0.2, 0.82), P(e * 0.17, -0.18, 0.76)], [0.09, 0.03]));
  }
  return out;
}

/** heads of the keystones: warriors of many peoples and times; `k` chooses helmet, lion's skin, turban or cap, h is the whole height */
export function warrior(p: Part, m: Mat, x: number, y: number, z: number, h: number, k: number, small = false) {
  const r = h * 0.3;
  const c = y + h * 0.4;
  const P: At = (a, b, d) => [x + a * r, c + b * r, z + d * r];
  const list: Strand[] = small ? visage(x, c, z, r).slice(0, 5) : features(P, r);
  // beard, moustache or bare chin
  if (!small && k % 3 !== 1) for (let i = -2; i <= 2; i++) list.push({ pts: [P(i * 0.24, -0.6 + 0.05 * Math.abs(i), 0.64 - 0.1 * Math.abs(i)), P(i * 0.27 + 0.05, -1.0, 0.62 - 0.1 * Math.abs(i)), P(i * 0.2, -1.45 + 0.12 * Math.abs(i), 0.42)], r: [0.13 * r, 0.18 * r, 0.03 * r] });
  if (!small && k % 3 !== 2) for (const s of [-1, 1]) list.push({ pts: [P(0, -0.36, 0.84), P(s * 0.28, -0.42, 0.74), P(s * 0.52, -0.62, 0.5)], r: [0.06 * r, 0.1 * r, 0.02 * r] });
  const kind = k % 5;
  // beard or bare chin
  if (!small && k % 3 !== 1) for (let i = -2; i <= 2; i++) list.push({ pts: [P(i * 0.2, -0.55 - 0.04 * Math.abs(i), 0.62 - 0.08 * Math.abs(i)), P(i * 0.24, -0.95, 0.6 - 0.1 * Math.abs(i)), P(i * 0.18, -1.4 + 0.12 * Math.abs(i), 0.4)], r: [0.13 * r, 0.16 * r, 0], n: 6 });
  if (kind === 0) list.push(...lion(x, c + r * 0.95, z + r * 0.28, r * 0.72));
  else if (kind === 3) {
    // cloth wound round the head
    for (let i = 0; i < 4; i++) list.push({ pts: [P(-0.85, 0.35 + i * 0.22, 0.05), P(-0.45, 0.5 + i * 0.24, 0.62 - i * 0.1), P(0.1, 0.42 + i * 0.26, 0.8 - i * 0.13), P(0.55, 0.52 + i * 0.22, 0.55 - i * 0.1), P(0.85, 0.35 + i * 0.22, 0.05)], r: [0.06, 0.17, 0.2, 0.17, 0.06].map((v) => v * r) });
    list.push({ pts: [P(0, 0.6, 0.85), P(0, 1.1, 0.72), P(0, 1.65, 0.3)], r: [0.1 * r, 0.16 * r, 0] });
  } else {
    // helmet: bowl, brim, cheek pieces, comb or spike or feathers
    list.push({ pts: [P(0, 0.28, 0.1), P(0, 0.5, 0.12), P(0, 0.95, 0.1), P(0, 1.3, 0.02), P(0, 1.45, 0)], r: [0.84, 0.88, 0.76, 0.42, 0].map((v) => v * r), n: 14 });
    list.push({ pts: [P(-0.95, 0.3, 0.05), P(-0.55, 0.42, 0.78), P(0, 0.52, 1.02), P(0.55, 0.42, 0.78), P(0.95, 0.3, 0.05)], r: [0.06, 0.11, 0.13, 0.11, 0.06].map((v) => v * r) });
    for (const s of [-1, 1]) list.push({ pts: [P(s * 0.78, 0.35, 0.25), P(s * 0.74, -0.2, 0.38), P(s * 0.5, -0.72, 0.5)], r: [0.13, 0.2, 0.04].map((v) => v * r), n: 6 });
    if (kind === 1) list.push({ pts: [P(0, 0.6, 0.95), P(0, 1.35, 0.72), P(0, 1.85, 0.2), P(0, 1.6, -0.2)], r: [0.1, 0.2, 0.24, 0.1].map((v) => v * r), n: 6 });
    else if (kind === 2) list.push({ pts: [P(0, 1.4, 0), P(0, 1.6, 0), P(0, 2, 0)], r: [0.16, 0.1, 0].map((v) => v * r), n: 6 });
    else for (const s of [-1, 1]) for (let i = 0; i < 3; i++) list.push(leaf([P(s * 0.7, 0.55, 0.1), P(s * (0.95 + i * 0.12), 0.95 + i * 0.18, 0.12), P(s * (0.85 + 0.2 * i), 1.35 + i * 0.22, 0)], 0.17 * r));
  }
  // the wedge stone behind it
  if (!small) p.prism(m, [[x - 0.72 * r, c - 1.5 * r], [x + 0.72 * r, c - 1.5 * r], [x + 1.12 * r, c + 1.7 * r], [x - 1.12 * r, c + 1.7 * r]], z - 0.14, z + 0.2 * r);
  else list.push({ pts: [P(0, -1.2, 0), P(0, -0.8, 0.05), P(0, 0.6, -0.1)], r: [0.5, 0.85, 0.7].map((v) => v * r) });
  carve(p, m, list, 1);
}

/** segment-headed window of the ground floor with its iron bars and a head on the keystone */
export function groundWindow(p: Part, x: number, k: number, z = 0, w = 1.5, plain = false) {
  const o: Win = { x, w, lo: GROUND[0], hi: GROUND[1] };
  segHead(p, RUST, o, 0.2, z + 0.1);
  sash(p, o, z - 0.34, 0.66);
  sill(p, x, w + 0.5, o.lo, z + 0.1, 0.2);
  p.detail(0.064, () => {
    for (let i = 0; i <= 9; i++) p.box('#dcdcd6', x - w / 2 + 0.05 + (i * (w - 0.1)) / 9 - 0.014, x - w / 2 + 0.05 + (i * (w - 0.1)) / 9 + 0.014, o.lo, o.hi - 0.12, z - 0.1, z - 0.072);
    for (const y of [0.18, 0.75, 1.55, 2.3]) p.box('#dcdcd6', x - w / 2, x + w / 2, o.lo + y - 0.018, o.lo + y + 0.018, z - 0.105, z - 0.066);
  });
  warrior(p, STONE, x, o.hi - 0.12, z + 0.12, 1.42, k, plain);
}
/** rows of the banded wall over a window: their joints sink towards its head */
function fan(p: Part, x: number, w: number, y: number, d: number) {
  const [a, b] = [w / 2, w / 2 + 0.75];
  for (const s of [-1, 1]) for (const q of [
    [[a, 6.85], [b, 6.85], [b, 7.52], [0.66, y - 0.03], [a, y - 0.11]],
    [[0.6, y + 0.01], [b, 7.6], [b, 8.28], [0.28, 8.28], [0.24, y + 0.03]],
  ] as Pt2[][]) p.prism(RUST, (s > 0 ? q : [...q].reverse()).map(([u, v]): Pt2 => [x + s * u, v]), 0, d);
}

/** foot of smooth stone with cellar lights, banded ground floor, moulding over it; `skip`: stretches left free */
export function lowerWall(p: Part, len: number, xs: number[], doors: Win[] = [], w = 1.5, heads = 0, plain = false) {
  const lights = xs.map((x): Win => ({ x, w: 1.35, lo: CELLAR[0], hi: CELLAR[1] }));
  const all = [...lights, ...doors].sort((a, b) => a.x - b.x);
  p.wall(BASE, 0, len, 0.2, 2.3, all.map((o) => (o.hi > 2.3 ? { ...o, hi: 2.3, arch: false } : o)), 0.14, 0.42);
  p.quad(BASE, [0, 2.3, 0.14], [len, 2.3, 0.14], [len, 2.36, 0.02], [0, 2.36, 0.02]);
  p.detail(0.05, () => { for (let x = 1.6; x < len; x += 1.9) if (!all.some((o) => Math.abs(o.x - x) < o.w / 2 + 0.05)) p.box('#9c958a', x - 0.006, x + 0.006, 0.2, 2.3, 0.14, 0.143); });
  for (const o of lights) {
    // stone frame that rises over the edge of the foot
    for (const e of [-1, 1]) p.box(BASE, e > 0 ? o.x + o.w / 2 : o.x - o.w / 2 - 0.42, e > 0 ? o.x + o.w / 2 + 0.42 : o.x - o.w / 2, 0.2, 2.62, 0, 0.26);
    p.box(BASE, o.x - o.w / 2, o.x + o.w / 2, o.hi, 2.62, 0, 0.26);
    p.box(BASE, o.x - o.w / 2, o.x + o.w / 2, 0.2, o.lo, 0, 0.26);
    p.flat('#2b2f33', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, -0.2);
    p.detail(0.064, () => {
      for (let i = 0; i <= 8; i++) p.box('#d5d5cf', o.x - o.w / 2 + 0.04 + (i * (o.w - 0.08)) / 8 - 0.014, o.x - o.w / 2 + 0.04 + (i * (o.w - 0.08)) / 8 + 0.014, o.lo, o.hi, 0, 0.028);
      for (const y of [0.3, 0.75]) p.box('#d5d5cf', o.x - o.w / 2, o.x + o.w / 2, o.lo + y - 0.016, o.lo + y + 0.016, -0.005, 0.034);
    });
  }
  const wins = [...xs.map((x): Win => ({ x, w, lo: GROUND[0], hi: GROUND[1] })), ...doors].sort((a, b) => a.x - b.x);
  p.wall(RUST, 0, len, 2.3, MOULD, wins, 0, 0.36);
  bands(p, RUST, 0, len, 2.36, MOULD, 0, 0.1, 0.71, [...wins.map((o) => ({ ...o, w: o.w + 0.02 })), ...xs.map((x): Win => ({ x, w: w + 1.5, lo: 6.82, hi: MOULD }))], 0.07);
  xs.forEach((x, i) => {
    fan(p, x, w, GROUND[1], 0.1);
    groundWindow(p, x, i + heads, 0, w, plain);
  });
}
export const mouldLine: Pt2[] = [[0, MOULD], [0.14, MOULD + 0.03], [0.16, MOULD + 0.14], [0.3, MOULD + 0.2], [0.32, MOULD + 0.34], [0.1, MOULD + 0.4], [0, MOULD + 0.41]];
export const ledgeLine: Pt2[] = [[0, LEDGE - 0.02], [0.07, LEDGE], [0.09, LEDGE + 0.14], [0, LEDGE + 0.18]];
export const bandLine: Pt2[] = [[0, BAND], [0.08, BAND + 0.01], [0.08, BAND + 0.2], [0.13, BAND + 0.21], [0.13, BAND + 0.44], [0.24, BAND + 0.52], [0.34, BAND + 0.62], [0.36, BAND + 0.72], [0, BAND + 0.78]];
/** main cornice: bed mould with teeth, slab, gutter; steps back to the foot of the roof */
export const EAVES: Pt2[] = [[0, EAVE - 0.5], [0.1, EAVE - 0.47], [0.12, EAVE - 0.3], [0.2, EAVE - 0.28], [0.2, EAVE], [0.92, EAVE + 0.04], [0.94, EAVE + 0.32], [1.04, EAVE + 0.36], [1.18, EAVE + 0.58], [1.2, EAVE + 0.72], [0.4, EAVE + 0.8], [0.38, EAVE + 1.35], [0.1, EAVE + 1.38], [0.08, EAVE + 1.15]];
export const EAVE_SKINS: Mat[] = [TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, SHEET, WALL, SHEET, SHEET];
/** teeth of the cornice along one front */
export const teeth = (p: Part, l: number, a = 0, b = 0) => p.dentils(TRIM, a + 0.1, l - b - 0.1, EAVE - 0.26, EAVE + 0.02, 0.2, 0.62, 0.62, 0.3);

/** hood over the windows of the wings: two rolled ends and a bow in the middle round a small head */
export function medallionHood(p: Part, x: number, w: number, y: number, z: number, k: number) {
  const h = w / 2 + 0.5;
  const r = 0.66;
  const line: Pt2[] = [[x - h, y + 0.38], ...bow(x, y + 0.36, r, Math.PI, 0, 12), [x + h, y + 0.38]];
  hoodLine(p, TRIM, line, z, [[0, 0], [0.12, 0.02], [0.14, 0.09], [0.3, 0.13], [0.33, 0.24], [0, 0.27]]);
  p.arc(TRIM, x, y + 0.42, 0.42, 0.55, z, z + 0.12, 0, Math.PI * 2);
  p.arc(WALL, x, y + 0.42, 0, 0.42, z, z + 0.04, 0, Math.PI * 2);
  warrior(p, TRIM, x, y + 0.02, z + 0.04, 0.84, k, true);
  for (const s of [-1, 1]) scroll(p, TRIM, x + s * (h - 0.2), y - 0.28, y + 0.36, z, 0.24, 0.2);
}

/** one axis of the wings from the second floor to the attic storey: openings are cut by `upperWall` */
function axis(p: Part, x: number, k: number, w: number) {
  const at = ([lo, hi]: Pt2, v = w): Win => ({ x, w: v, lo, hi });
  // panel round the windows, slightly raised before the wall between the axes
  const f = w / 2 + 0.72;
  for (const s of [-1, 1]) {
    const a = x + s * f;
    p.box(TRIM, a - 0.05, a + 0.05, LEDGE + 0.2, BAND, 0, 0.045);
  }
  sash(p, at(FIRST), -0.32, 0.66);
  sill(p, x, w + 0.24, FIRST[0], 0, 0.12, 0.1);
  sash(p, at(SECOND), -0.32, 0.72);
  ears(p, at(SECOND), 0);
  sill(p, x, w + 0.6, SECOND[0], 0, 0.26);
  p.box(TRIM, x - w / 2 - 0.12, x + w / 2 + 0.12, SECOND[0] - 0.62, SECOND[0] - 0.23, 0, 0.12);
  medallionHood(p, x, w, SECOND[1] + 0.42, 0, k + 1);
  sash(p, at(THIRD), -0.32, 0.66);
  ears(p, at(THIRD), 0);
  sill(p, x, w + 0.72, THIRD[0], 0, 0.26);
  shelf(p, x, w + 1.05, THIRD[1] + 0.66, 0, 0.4);
  p.prism(TRIM, [[x - 0.13, THIRD[1]], [x + 0.13, THIRD[1]], [x + 0.2, THIRD[1] + 0.66], [x - 0.2, THIRD[1] + 0.66]], 0, 0.2);
  sash(p, at(FOURTH), -0.32, 0.66);
  ears(p, at(FOURTH), 0, true);
  sill(p, x, w + 0.6, FOURTH[0], 0, 0.22);
  sash(p, at(ATTIC, w - 0.1), -0.3, 0.98);
  p.surround(TRIM, at(ATTIC, w - 0.1), 0, 0.14, 0.06, 0);
  sill(p, x, w + 0.36, ATTIC[0], 0, 0.18, 0.1);
}
/** fluted strip that ends in a bracket under the eaves */
export function strut(p: Part, x: number, w = 0.52) {
  p.box(TRIM, x - w / 2, x + w / 2, BAND + 0.78, EAVE - 0.5, 0, 0.1);
  p.detail(0.08, () => { for (let i = -1; i <= 1; i++) p.box('#cfc6b2', x + i * w * 0.27 - 0.03, x + i * w * 0.27 + 0.03, BAND + 0.95, EAVE - 1.55, 0.1, 0.104); });
  scroll(p, TRIM, x, EAVE - 1.42, EAVE, 0.1, 0.72, w * 0.92);
  p.box(TRIM, x - w * 0.55, x + w * 0.55, EAVE - 0.08, EAVE + 0.02, 0, 0.88);
}

export const storeys: [number, number, Pt2][] = [[MOULD, LEDGE, FIRST], [LEDGE, 17.4, SECOND], [17.4, 21.6, THIRD], [21.6, BAND, FOURTH], [BAND, EAVE - 0.4, ATTIC]];
/** plain front with one window to an axis */
export function wing(p: Part, len: number, xs: number[], o: { heads?: number; w?: number; doors?: Win[]; low?: number[]; plain?: boolean } = {}) {
  const w = o.w ?? 1.4;
  lowerWall(p, len, o.low ?? xs, o.doors, 1.5, o.heads ?? 0, o.plain);
  for (const [a, b, [lo, hi]] of storeys) p.wall(WALL, 0, len, a, b, xs.map((x): Win => ({ x, w: lo === ATTIC[0] ? w - 0.1 : w, lo, hi })), 0, 0.34);
  xs.forEach((x, i) => axis(p, x, i * 2 + (o.heads ?? 0), w));
  // pairs of strips between the axes, single ones at the ends
  const gaps = xs.slice(1).map((x, i) => (x + xs[i]) / 2);
  const pitch = xs.length > 1 ? xs[1] - xs[0] : 4.28;
  for (const g of gaps) for (const s of [-1, 1]) strut(p, g + s * 0.44);
  if (xs.length) for (const [g, s] of [[xs[0] - pitch / 2, 1], [xs[xs.length - 1] + pitch / 2, -1]]) {
    const x = g + s * 0.44;
    if (x > 0.3 && x < len - 0.3) strut(p, x);
    if (g - s * 0.44 > 0.3 && g - s * 0.44 < len - 0.3) strut(p, g - s * 0.44);
  }
  teeth(p, len);
}

/** hanging bundle of arms: head of a lion, shields, cuirass, helmets, leaves; from y1 down to y0 */
export function hanging(p: Part, x: number, y0: number, y1: number, z: number, w: number, k: number) {
  const h = y1 - y0;
  const m = TRIM;
  const at = (v: number) => y1 - v * h;
  const list: Strand[] = [...lion(x, at(0.045), z + 0.06, w * 0.36)];
  const leaves = (y: number, n: number, l: number) => { for (let i = 0; i < n; i++) for (const s of [-1, 1]) list.push(leaf([[x + s * w * 0.1, y + 0.1, z + 0.04], [x + s * w * (0.24 + 0.05 * (i % 2)), y - l * 0.3 - i * 0.22, z + 0.14], [x + s * w * (0.42 - 0.05 * (i % 3)), y - l * 0.7 - i * 0.24, z + 0.03]], 0.1)); };
  leaves(at(0.09), 4, 0.6);
  // cuirass on a strap
  const c = at(0.25);
  list.push({ pts: [[x, c - 0.75, z], [x, c - 0.5, z + 0.05], [x, c, z + 0.06], [x, c + 0.45, z + 0.05], [x, c + 0.7, z]], r: [w * 0.2, w * 0.3, w * 0.35, w * 0.3, w * 0.1], n: 12 });
  for (let i = -2; i <= 2; i++) list.push({ pts: [[x + i * w * 0.12, c - 0.7, z + 0.16], [x + i * w * 0.14, c - 1.15, z + 0.12]], r: [w * 0.06, w * 0.05], n: 5 });
  list.push(...helmet(x + (k % 2 ? 0.12 : -0.12), at(0.43), z + 0.05, w * 0.62));
  for (const s of [-1, 1]) {
    list.push({ pts: [[x - s * w * 0.42, at(0.38), z + 0.06], [x + s * w * 0.42, at(0.52), z + 0.06]], r: [0.045, 0.045], n: 5 });
    list.push(leaf([[x + s * w * 0.4, at(0.52), z + 0.05], [x + s * w * 0.46, at(0.535), z + 0.05], [x + s * w * 0.56, at(0.55), z + 0.05]], 0.1));
  }
  list.push(...cartouche(x, at(0.63), z + 0.04, w * 0.95, h * 0.13));
  list.push(...visage(x, at(0.635), z + 0.08, w * 0.17));
  leaves(at(0.71), 5, 0.7);
  // quiver, horns, ribbon ends
  for (const s of [-1, 1]) {
    list.push({ pts: [[x - s * w * 0.3, at(0.76), z + 0.05], [x + s * w * 0.05, at(0.82), z + 0.12], [x + s * w * 0.32, at(0.88), z + 0.05]], r: [0.06, 0.1, 0.13], n: 7 });
    list.push(curl(x + s * w * 0.18, at(0.9), z + 0.05, w * 0.13, s > 0 ? Math.PI : 0, -s * 1.2, 0.055));
    list.push(leaf([[x + s * 0.08, at(0.9), z + 0.03], [x + s * w * 0.18, at(0.95), z + 0.07], [x + s * w * 0.06, at(1), z]], 0.07));
  }
  list.push({ pts: [[x, at(0.88), z + 0.03], [x, at(0.94), z + 0.08], [x, at(1), z]], r: [0.05, 0.1, 0], n: 6 });
  // straps over the cuirass, rim and crest on the shield
  for (const e of [-1, 1]) list.push({ pts: [[x - e * w * 0.26, c + 0.5, z + 0.3], [x, c + 0.1, z + 0.06 + w * 0.36], [x + e * w * 0.28, c - 0.4, z + 0.32]], r: [0.05, 0.06, 0.05] });
  for (const u of [-0.12, 0.12]) list.push({ pts: [[x + u * w, c + 0.4, z + w * 0.24], [x + u * 1.3 * w, c + 0.22, z + w * 0.36], [x + u * w, c + 0.05, z + w * 0.3]], r: [0.05, 0.17, 0.08] });
  // cloth, ribbons and broad leaves fill the panel between its edges, each lying over the one below
  for (let i = 0; i < 38; i++) for (const e of [-1, 1]) {
    const v = 0.965 - (i / 38) * 0.87;
    const t = pick(k + 3, i * e + 0.5);
    const u = w * (0.04 + 0.32 * pick(i, k + e));
    const l = 0.5 + 0.35 * t;
    list.push({ pts: [[x + e * u * 0.6, at(v) + l * 0.4, z], [x + e * (u + 0.1), at(v) + l * 0.2, z + 0.1], [x + e * (u + 0.1 * t + 0.08), at(v) - l * 0.25, z + 0.08 + 0.05 * t], [x + e * (u - 0.1 + 0.14 * t), at(v) - l * 0.6, z]], r: [0, 0.07, 0.08 + 0.05 * t, 0] });
  }
  p.box(TRIM, x - w * 0.56, x + w * 0.56, y0 - 0.1, y1 + 0.1, z - 0.02, z + 0.015);
  carve(p, m, list);
}

/** square panel with arms round a shield, w wide */
export function armsPanel(p: Part, x: number, y0: number, y1: number, w: number, z: number, k: number) {
  const [h, y] = [y1 - y0, (y0 + y1) / 2];
  p.box(TRIM, x - w / 2, x + w / 2, y0, y1, z, z + 0.04);
  const list: Strand[] = [];
  const f = z + 0.05;
  const r = Math.min(w, h) * 0.3;
  for (let i = 0; i < 6; i++) {
    const a = 0.35 + (i * Math.PI) / 3 + 0.13 * pick(i, k);
    const [u, v] = [Math.cos(a), Math.sin(a)];
    const [e, g] = [w * 0.47, h * 0.46];
    list.push({ pts: [[x + u * r * 0.8, y + v * r * 0.8, f], [x + u * e, y + v * g, f]], r: [0.035, 0.03], n: 5 });
    list.push(leaf([[x + u * r, y + v * r, f + 0.02], [x + (u * e + -v * 0.16) * 0.9, y + (v * g + u * 0.16) * 0.9, f + 0.09], [x + u * e, y + v * g, f]], 0.1 + 0.03 * pick(k, i)));
    const b = a + 0.5;
    list.push(leaf([[x + Math.cos(b) * r, y + Math.sin(b) * r, f], [x + Math.cos(b) * e * 0.8, y + Math.sin(b) * g * 0.8, f + 0.07], [x + Math.cos(b + 0.15) * e, y + Math.sin(b + 0.15) * g, f]], 0.09));
  }
  carve(p, TRIM, list, 1);
  // shield: round, oval or with eight corners
  if (k % 3 === 0) p.prism(TRIM, Array.from({ length: 8 }, (_, i): Pt2 => [x + Math.cos(((i + 0.5) * Math.PI) / 4) * r * 1.25, y + Math.sin(((i + 0.5) * Math.PI) / 4) * r * 1.05]), z, z + 0.16);
  else p.ball(TRIM, [x, y, z + 0.04], [r * (k % 3 === 1 ? 1.05 : 1.3), r * 1.05, 0.15], 18);
  p.arc(TRIM, x, y, r * 0.52, r * 0.66, z + 0.1, z + 0.2, 0, Math.PI * 2);
  if (k % 2) carve(p, TRIM, visage(x, y, z + 0.12, r * 0.42), 1);
  else p.ball(TRIM, [x, y, z + 0.16], r * 0.2, 8);
}
