import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { leaf, volute } from '../../heroes/palaceKit';
import { palmette, rosette, vase } from '../../heroes/ringOrnament';
import { bars, dist, doors, garland, geison, gutter, light, mould, pipe, type Look } from '../schottenstift/kit';

/** Dreimäderlhaus (1803): end front with its swept gable, long front over the ramp, low wing behind. Measures read off a photograph square to the end front. */

const C = { wall: '#e2dccf', trim: '#d9d2c3', stone: '#cbb288', sash: '#f4f3ee', red: '#8c2a24', tin: '#3a3c3b' };
const EAVE = 11.4;
/** heights over a middle ground of 3.75; the plinth takes up the slope */
const W = { low: [5.25, 6.65] as Pt2, up: [8.9, 10.4] as Pt2 };
const look: Look = { frame: C.sash, sash: C.sash, w: 0.07, d: 0.04, deep: 0.03, sill: 0, bar: 0.05, rows: 3, cols: 2 };

/** ribbon through two scrolled brackets and a ring over an upper window */
function frieze(p: Part, x: number, w: number) {
  const [m, y] = [C.trim, 10.98];
  const h = w / 2 + 0.24;
  mould(p, m, x - h - 0.12, x + h + 0.12, [[0, y], [0.1, y + 0.02], [0.12, y + 0.08], [0.2, y + 0.1], [0.2, y + 0.15], [0, y + 0.19]]);
  for (const s of [-1, 1] as const) {
    const c = x + s * (h - 0.08);
    // bracket: three hanging tongues under a roll
    p.box(m, c - 0.11, c + 0.11, y - 0.14, y, 0, 0.17);
    p.detail(0.06, () => { for (const d of [-0.075, 0, 0.075]) { p.ball(m, [c + d, y - 0.2, 0.09], [0.036, 0.13, 0.07], 6); p.ball(m, [c + d, y - 0.33, 0.06], [0.026, 0.05, 0.04], 5); } });
    garland(p, m, x + (s > 0 ? 0.12 : -h + 0.18), x + (s > 0 ? h - 0.18 : -0.12), y - 0.12, 0.05, 0.13, 0.085);
  }
  // ring in the middle
  p.curve(() => { for (let i = 0; i < 12; i++) { const a = (k: number): [number, number, number] => [x + Math.sin((k / 12) * Math.PI * 2) * 0.1, y - 0.2 + Math.cos((k / 12) * Math.PI * 2) * 0.14, 0.1]; p.limb(m, a(i), a(i + 1), 0.03, 0.03, 6); } });
}
/** panel between the floors: sill, thin garland, rosette */
function apron(p: Part, x: number, w: number) {
  const h = w / 2 + 0.24;
  mould(p, C.trim, x - h - 0.06, x + h + 0.06, [[0, 8.6], [0.05, 8.61], [0.12, 8.68], [0.14, 8.76], [0, 8.8]]);
  p.quad('metal#6f6a62', [x - h - 0.07, 8.765, 0.15], [x + h + 0.07, 8.765, 0.15], [x + h + 0.07, 8.82, 0], [x - h - 0.07, 8.82, 0]);
  for (const [a, b, c, d] of [[-h, h, 7.62, 7.66], [-h, h, 8.52, 8.56], [-h, -h + 0.04, 7.62, 8.56], [h - 0.04, h, 7.62, 8.56]]) p.box(C.trim, x + a, x + b, c, d, 0, 0.018);
  garland(p, C.trim, x - h + 0.1, x + h - 0.1, 8.46, 0.02, 0.16, 0.06);
  // lozenge of leaves round a small flower
  p.detail(0.08, () => { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.ball(C.trim, [x + Math.cos(a) * 0.19, 7.92 + Math.sin(a) * 0.1, 0.02], [0.075, 0.045, 0.03], 5); } rosette(p, C.trim, x, 7.92, 0.03, 0.06, 0.03); });
}
/** ground-floor window: straight hood with a keystone hanging down */
function lintel(p: Part, x: number, w: number) {
  const h = w / 2 + 0.2;
  mould(p, C.trim, x - h - 0.12, x + h + 0.12, [[0, 7.28], [0.06, 7.29], [0.08, 7.34], [0.15, 7.36], [0.15, 7.42], [0, 7.47]]);
  p.box(C.trim, x - 0.2, x + 0.2, 6.86, 7.3, 0, 0.09);
  p.box(C.trim, x - 0.23, x + 0.23, 7.27, 7.43, 0, 0.19);
  for (const [a, b, c, d] of [[-h, h, 4.98, 5.03], [-h, -h + 0.05, 4.98, 7.3], [h - 0.05, h, 4.98, 7.3]]) p.box(C.trim, x + a, x + b, c, d, 0, 0.022);
}
/** strip of sunk-panelled blocks at a corner */
function quoins(p: Part, x0: number, x1: number, base: number) {
  p.box('#c4baa7', x0, x1, base, 10.7, 0, 0.03);
  const n = 13;
  const h = (10.7 - base) / n;
  for (let i = 0; i < n; i++) {
    const y = base + i * h;
    p.box(C.wall, x0 + 0.03, x1 - 0.03, y + 0.03, y + h - 0.03, 0.03, 0.1);
    p.box(C.trim, x0 + 0.1, x1 - 0.1, y + 0.1, y + h - 0.1, 0.1, 0.12);
  }
}
/** hanging sprig of leaves */
function sprig(p: Part, x: number, y: number, h: number) {
  p.detail(0.07, () => { for (let i = 0; i < 6; i++) p.ball(C.trim, [x + (i % 2 ? 0.03 : -0.03), y - (h * i) / 6, 0.02], [0.05 - i * 0.004, 0.06, 0.035], 5); });
}
function plinth(p: Part, x0: number, x1: number, y0: (x: number) => number) {
  for (let i = 0, n = Math.max(1, Math.round((x1 - x0) / 1.3)); i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n + 0.004, x0 + ((x1 - x0) * (i + 1)) / n - 0.004];
    p.prism(C.stone, [[a, y0(a) - 0.8], [b, y0(b) - 0.8], [b, 4.5], [a, 4.5]], -0.02, 0.06);
  }
  mould(p, C.trim, x0, x1, [[0.06, 4.44], [0.09, 4.46], [0.09, 4.5], [0, 4.55]]);
}
function windows(p: Part, xs: number[], w: number, low: number[] = xs) {
  for (const x of low) { light(p, { x, w, lo: W.low[0], hi: W.low[1] }, 0.02, look); lintel(p, x, w); }
  for (const x of xs) {
    const o: Win = { x, w: w * 0.95, lo: W.up[0], hi: W.up[1] };
    light(p, o, 0.02, look);
    // turquoise blinds
    p.flat('#5cb3a6', x - o.w / 2 + 0.07, x + o.w / 2 - 0.07, o.hi - 0.5, o.hi - 0.05, -0.045);
    frieze(p, x, w);
    apron(p, x, w);
  }
}
const cornice = (p: Part, x0: number, x1: number) => { mould(p, C.trim, x0, x1, geison(10.72, 11.4, 0.42)); p.box(C.trim, x0, x1, 10.66, 10.72, 0, 0.05); };

/** swept gable between two urns, on the end front */
function gable(p: Part, c: number, half: number) {
  const y = EAVE + 0.05;
  const h = 2.75;
  // outline of the right half: scroll at the foot, hollow sweep, short upright neck
  const side: Pt2[] = [[half - 0.05, 0], [half - 0.02, 0.35], [half - 0.12, 0.62], [half - 0.38, 0.78]];
  for (let i = 1; i <= 12; i++) { const t = i / 12; side.push([half - 0.42 - 1.0 * Math.sin((t * Math.PI) / 2), 0.78 + 1.75 * (1 - Math.cos((t * Math.PI) / 2))]); }
  side.push([half - 1.42, h]);
  const at = ([u, v]: Pt2, s: number): Pt2 => [c + s * u, y + v];
  for (let i = 0; i + 1 < side.length; i++) {
    const [a, b] = [side[i], side[i + 1]];
    if (b[1] - a[1] < 0.001) continue;
    p.quad(C.wall, [...at(a, -1), 0], [...at(a, 1), 0], [...at(b, 1), 0], [...at(b, -1), 0]);
    p.quad(C.wall, [...at(a, 1), -0.4], [...at(a, -1), -0.4], [...at(b, -1), -0.4], [...at(b, 1), -0.4]);
    for (const s of [-1, 1]) {
      // edge with a raised rim and sheet metal on top
      const [q, r] = [at(a, s), at(b, s)];
      if (s > 0) { p.quad('#8c4a38', [...q, 0.04], [...q, -0.42], [...r, -0.42], [...r, 0.04]); } else p.quad('#8c4a38', [...q, -0.42], [...q, 0.04], [...r, 0.04], [...r, -0.42]);
      if (i > 3) { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; const [nx, ny] = [((r[1] - q[1]) / l) * -s, (Math.abs(r[0] - q[0]) / l) * -1]; const o: Pt2[] = [q, r, [r[0] + nx * 0.1, r[1] + ny * 0.1], [q[0] + nx * 0.1, q[1] + ny * 0.1]]; p.prism(C.trim, s > 0 ? o : [...o].reverse(), 0, 0.05); }
    }
  }
  for (const s of [-1, 1] as const) {
    volute(p, C.trim, c + s * (half - 0.36), y + 0.38, 0, 0.32, s, 0.08, 1.9);
    p.box(C.trim, c + s * (half - 0.42) - 0.16, c + s * (half - 0.42) + 0.16, y + 0.72, y + 0.86, -0.34, 0.02, true);
    vase(p, C.trim, c + s * (half - 0.42), y + 0.86, -0.16, 0.85);
  }
  // cornice on top, bent up a little in the middle
  const w = half - 1.38;
  for (const s of [-1, 1]) {
    const k = [[0, h - 0.12], [0.08, h - 0.1], [0.12, h], [0.3, h + 0.05], [0.34, h + 0.18], [0.4, h + 0.24], [0, h + 0.3]] as Pt2[];
    const [xa, xb] = s < 0 ? [c - w - 0.32, c] : [c, c + w + 0.32];
    const dip = (x: number) => 0.05 * (1 - ((x - c) / (w + 0.32)) ** 2);
    for (let i = 0; i < 4; i++) for (let j = 0; j + 1 < k.length; j++) { const [u, v] = [xa + ((xb - xa) * i) / 4, xa + ((xb - xa) * (i + 1)) / 4]; p.quad(j === k.length - 2 ? 'metal#6f6a62' : C.trim, [u, y + k[j][1] + dip(u), k[j][0]], [v, y + k[j][1] + dip(v), k[j][0]], [v, y + k[j + 1][1] + dip(v), k[j + 1][0]], [u, y + k[j + 1][1] + dip(u), k[j + 1][0]]); }
    const e = s < 0 ? xa : xb;
    for (let j = 1; j + 1 < k.length; j++) { const z = (q: Pt2): [number, number, number] => [e, y + q[1], q[0]]; if (s < 0) p.tri(C.trim, z(k[0]), z(k[j]), z(k[j + 1])); else p.tri(C.trim, z(k[0]), z(k[j + 1]), z(k[j])); }
  }
  p.box(C.trim, c - w - 0.3, c + w + 0.3, y + h - 0.02, y + h + 0.29, -0.62, 0.0, true);
  // oval window in a wreath, a shell over it
  const o: Pt2[] = Array.from({ length: 24 }, (_, i): Pt2 => { const a = (i / 24) * Math.PI * 2; return [c + Math.cos(a) * 0.33, y + 1.32 + Math.sin(a) * 0.52]; });
  p.prism('glass#4b5a60', o, 0.005, 0.015);
  p.box(C.sash, c - 0.025, c + 0.025, y + 0.82, y + 1.82, 0.015, 0.05); p.box(C.sash, c - 0.31, c + 0.31, y + 1.38, y + 1.43, 0.015, 0.05);
  p.curve(() => o.forEach((q, i) => { const r = o[(i + 1) % 24]; const f = (t: Pt2, k: number): Pt2 => [c + (t[0] - c) * k, y + 1.32 + (t[1] - y - 1.32) * k]; p.limb(C.trim, [...f(q, 1.04), 0.03], [...f(r, 1.04), 0.03], 0.055, 0.055, 6); }));
  p.detail(0.09, () => { for (let i = 0; i < 34; i++) { const a = (i / 34) * Math.PI * 2; if (Math.abs(a - Math.PI / 2) < 0.3) continue; const k = i % 2 ? 1.42 : 1.56; p.ball(C.trim, [c + Math.cos(a) * 0.33 * k, y + 1.32 + Math.sin(a) * 0.52 * (k - 0.08), 0.03], [0.07, 0.08, 0.05], 5); } });
  palmette(p, C.trim, c, y + 2.02, 0.02, 0.5, 0.4, 0.08, 7);
  for (const s of [-1, 1] as const) { volute(p, C.trim, c + s * 0.3, y + 2.1, 0, 0.12, s, 0.07, 1.4); rosette(p, C.trim, c + s * 0.95, y + 0.75, 0, 0.11, 0.05); p.box(C.trim, c + s * 0.95 - 0.13, c + s * 0.95 + 0.13, y + 0.42, y + 0.5, 0, 0.05); }
}

/** end front towards the ramp */
export function end(p: Part, len: number, g0: number, g1: number) {
  const c = len / 2;
  const xs = [c - 1.18, c + 1.18];
  const w = 1.0;
  p.wall(C.wall, 0, len, 4.4, 7.6, xs.map((x) => ({ x, w, lo: W.low[0], hi: W.low[1] })), 0, 0.12);
  p.wall(C.wall, 0, len, 7.6, EAVE, xs.map((x) => ({ x, w: w * 0.95, lo: W.up[0], hi: W.up[1] })), 0, 0.12);
  plinth(p, 0, len, (x) => g0 + ((g1 - g0) * x) / len);
  for (const [a, b] of [[0, 0.86], [len - 0.86, len]]) quoins(p, a, b, 4.5);
  windows(p, xs, w);
  cornice(p, -0.42, len + 0.42);
  for (const x of [1.02, len - 1.02]) sprig(p, x, 10.55, 0.5);
  p.detail(0.1, () => { for (const s of [-1, 1] as const) volute(p, C.trim, c + s * 0.1, 10.5, 0, 0.09, s, 0.05, 1.3); }); sprig(p, c, 10.4, 0.45);
  gable(p, c, len / 2);
  // painting of the three girls on gold, in a frame of leaves
  const oval = (k: number): Pt2[] => Array.from({ length: 22 }, (_, i): Pt2 => { const a = (i / 22) * Math.PI * 2; return [c + Math.cos(a) * 0.31 * k, 8.02 + Math.sin(a) * 0.43 * k]; });
  p.prism('#5e4326', oval(1.12), 0, 0.05); p.prism('#b38a35', oval(1), 0.05, 0.055); p.prism('#7c4f26', oval(0.82), 0.055, 0.058);
  p.detail(0.05, () => { for (const [dx, m] of [[-0.13, '#8d2f28'], [0.02, '#d7c29a'], [0.14, '#3f5a78']] as Array<[number, Mat]>) { p.ball(m, [c + dx, 7.88, 0.058], [0.085, 0.17, 0.012], 7); p.ball('#e0b48e', [c + dx, 8.1, 0.06], [0.04, 0.05, 0.01], 6); } });
  p.detail(0.08, () => { for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2; p.ball(C.trim, [c + Math.cos(a) * 0.39, 8.02 + Math.sin(a) * 0.52, 0.03], [0.055, 0.06, 0.045], 5); } });
  palmette(p, C.trim, c, 8.56, 0.02, 0.36, 0.34, 0.06, 5);
  for (let i = 0; i < 4; i++) sprig(p, c + (i - 1.5) * 0.09, 7.5, 0.18);
  // cellar hatch and the stone guard at the corner
  const g = (g0 + g1) / 2;
  p.box('#4a3324', c - 0.4, c + 0.4, g + 0.05, 4.42, 0.05, 0.1); p.box('#3a281c', c - 0.32, c + 0.32, g + 0.13, 4.34, 0.1, 0.12); rosette(p, '#2a1d15', c, (g + 4.45) / 2, 0.12, 0.1, 0.03);
  p.lathe('#b8ae9b', [[0.24, g0 - 0.5], [0.23, g0 + 0.2], [0.16, g0 + 0.75], [0.13, g0 + 0.95], [0.17, g0 + 1.0], [0.17, g0 + 1.1], [0, g0 + 1.14]], -0.02, 0.06, 14);
}

/** long front over the ramp: six bays between quoin strips, spaced as in the photograph; door under the fourth, a blind field with the shoemaker's board under the fifth */
export function long(p: Part, len: number, g0: number, g1: number) {
  const g = (x: number) => g0 + ((g1 - g0) * x) / len;
  const xs = [0.082, 0.22, 0.379, 0.577, 0.718, 0.866].map((f) => f * len);
  const n = xs.length;
  const [door, board] = [xs[3], xs[4]];
  const w = 0.95;
  const low = xs.filter((x) => x !== door && x !== board);
  const d: Win = { x: door, w: 1.1, lo: g(door) + 0.42, hi: 7.05, arch: true };
  p.wall(C.wall, 0, len, 3.2, 7.6, [...low.map((x) => ({ x, w, lo: W.low[0], hi: W.low[1] })), d], 0, 0.12);
  p.wall(C.wall, 0, len, 7.6, EAVE, xs.map((x) => ({ x, w: w * 0.95, lo: W.up[0], hi: W.up[1] })), 0, 0.12);
  plinth(p, 0, door - 1.15, g); plinth(p, door + 1.15, len, g);
  quoins(p, len - 0.86, len, 4.5); quoins(p, 0, 0.6, 4.95);
  windows(p, xs, w, low);
  cornice(p, 0, len + 0.42);
  gutter(p, 'metal#3a3c3b', [[0, 0.5], [len + 0.4, 0.5]], EAVE + 0.06);
  for (let i = 0; i + 1 < n; i++) sprig(p, (xs[i] + xs[i + 1]) / 2, 10.5, 0.45);
  pipe(p, 'metal#3a3c3b', 0.469 * len, g(0.469 * len) + 0.05, EAVE - 0.15, 0.13);
  // board of the shoemaker
  p.box('#23384c', board - 0.42, board + 0.42, 5.1, 7.0, 0.03, 0.08); p.text('#e6e2d6', 'LUDWIG REITER', board, 5.95, 0.075, 0.08, 0.004); rosette(p, '#e6e2d6', board, 6.35, 0.08, 0.06, 0.01);
  lintel(p, board, w);
  // door between columns that carry a broken pediment with a vase
  doors(p, d, -0.1, C.red, { transom: 6.35 });
  for (const s of [-1, 1] as const) {
    const x = door + s * 0.86;
    const b = g(door);
    p.box(C.trim, x - 0.24, x + 0.24, b - 0.4, b + 1.05, 0, 0.42);
    p.lathe(C.trim, [[0.2, b + 1.05], [0.2, b + 1.12], [0.15, b + 1.18], [0.155, b + 2.0], [0.13, 6.75], [0.16, 6.8], [0.13, 6.86]], x, 0.22, 18);
    for (const t of [-1, 1] as const) volute(p, C.trim, x + t * 0.12, 6.96, 0.3, 0.08, t, 0.09, 1.5);
    p.box(C.trim, x - 0.2, x + 0.2, 7.04, 7.12, 0, 0.42);
    p.box(C.trim, x - 0.18, x + 0.18, 7.12, 7.34, 0, 0.38);
    mould(p, C.trim, x - 0.26, x + 0.26, [[0.3, 7.34], [0.42, 7.38], [0.5, 7.44], [0.5, 7.52], [0, 7.58]]);
    // scrolled halves of the pediment
    p.curve(() => { for (let k = 0; k < 7; k++) { const f = (i: number): [number, number, number] => { const t = i / 7; return [door + s * (1.05 - 0.72 * t), 7.6 + 0.5 * Math.sin((t * Math.PI) / 2), 0.2]; }; p.limb(C.trim, f(k), f(k + 1), 0.1, 0.09, 8); } });
    volute(p, C.trim, door + s * 0.34, 8.08, 0.1, 0.12, -s as 1 | -1, 0.16, 1.6);
    for (let i = 0; i < 4; i++) leaf(p, C.trim, x, 6.5 - i * 0.16, 0.36, 0.12, -0.18, 0.04);
  }
  p.box(C.trim, door - 0.7, door + 0.7, 7.12, 7.34, 0, 0.16);
  vase(p, C.trim, door, 7.5, 0.16, 0.75);
  // two steps
  for (const [k, r] of [[0, 0.75], [1, 0.42]]) p.box('#b5aa95', door - 0.7 - 0.12 * (1 - k), door + 0.7 + 0.12 * (1 - k), g(door) - 0.4, g(door) + 0.21 * (k + 1), -0.1, r);
  p.box('#efece2', door - 1.62, door - 1.32, 6.85, 7.1, 0.03, 0.06); p.text('#2b2b2b', '10', door - 1.47, 6.91, 0.13, 0.06, 0.004);
}

/** low wing behind: plain plaster, red doors of the shop standing open, small windows */
export function wing(p: Part, a: Pt2, m: Pt2, b: Pt2, ground: (x: number, z: number) => number) {
  const wall = '#ddd2ba';
  const total = dist(a, m);
  const g = (x: number) => ground(a[0] + ((m[0] - a[0]) * x) / total, a[1] + ((m[1] - a[1]) * x) / total);
  p.on(a, m, (q, len) => {
    const door: Win = { x: 2.2, w: 1.55, lo: g(2.2) + 0.06, hi: 6.35 };
    const up = [1.35, 3.9, 6.0, 8.0, 10.1, 12.2];
    const low = [5.9, 7.7, 9.5, 11.3, 13.0];
    const small = low.map((x): Win => ({ x, w: 0.85, lo: 5.35 + (g(x) - g(2.2)) * 0.6, hi: 6.55 + (g(x) - g(2.2)) * 0.6 }));
    q.wall(wall, 0, len, 3, 7.7, [door, ...small], 0, 0.2);
    q.wall(wall, 0, len, 7.7, EAVE - 0.05, up.map((x) => ({ x, w: 0.9, lo: 8.55, hi: 9.95 })), 0, 0.2);
    for (const o of small) light(q, o, 0, { ...look, w: 0.09, deep: 0.08, sill: 0.08, frame: '#efe9da' });
    for (const x of up) light(q, { x, w: 0.9, lo: 8.55, hi: 9.95 }, 0, { ...look, w: 0.09, deep: 0.08, sill: 0.08, frame: '#efe9da' });
    // shop behind the open leaves
    q.flat('warm#8a7a62', door.x - 0.8, door.x + 0.8, door.lo, door.hi, -1.6);
    for (const s of [-1, 1]) q.quad('#cfc7b6', [door.x + s * 0.775, door.lo, s < 0 ? 0 : -1.6], [door.x + s * 0.775, door.lo, s < 0 ? -1.6 : 0], [door.x + s * 0.775, door.hi, s < 0 ? -1.6 : 0], [door.x + s * 0.775, door.hi, s < 0 ? 0 : -1.6]);
    q.quad('#5d564b', [door.x - 0.8, door.lo, 0], [door.x + 0.8, door.lo, 0], [door.x + 0.8, door.lo, -1.6], [door.x - 0.8, door.lo, -1.6]);
    q.box('#c9c1af', door.x - 1.05, door.x + 1.05, door.hi, door.hi + 0.26, -0.1, 0.05);
    for (const s of [-1, 1]) {
      const [x0, x1] = s < 0 ? [door.x - 1.75, door.x - 0.82] : [door.x + 0.98, door.x + 1.91];
      q.box(C.red, x0, x1, door.lo + 0.03, door.hi - 0.02, 0.04, 0.1);
      for (const [u, v] of [[0.06, 0.32], [0.38, 0.62], [0.68, 0.95]]) { const h = door.hi - door.lo; q.box('#9c332b', x0 + 0.12, x1 - 0.12, door.lo + h * u, door.lo + h * v, 0.1, 0.125); }
      for (const y of [0.15, 0.85]) q.box('#2a2624', s < 0 ? x1 - 0.5 : x0, s < 0 ? x1 : x0 + 0.5, door.lo + (door.hi - door.lo) * y, door.lo + (door.hi - door.lo) * y + 0.05, 0.1, 0.135);
    }
    q.box('#1e1d1c', door.x - 1.45, door.x + 1.45, 6.95, 7.55, 0.03, 0.1);
    q.text('#ece7d8', 'LUDWIG REITER', door.x, 7.13, 0.26, 0.1, 0.012, 6.4, true);
    q.box('#efece2', door.x - 0.13, door.x + 0.13, 6.63, 6.87, 0.05, 0.07); q.text('#2b2b2b', '1', door.x, 6.69, 0.13, 0.07, 0.004);
    for (const s of [-1, 1]) { q.limb('metal#8d9192', [door.x + s * 0.8, 7.62, 0], [door.x + s * 0.8, 7.85, 0.35], 0.012, 0.012, 5); q.box('metal#8d9192', door.x + s * 0.8 - 0.09, door.x + s * 0.8 + 0.09, 7.78, 7.9, 0.3, 0.44); }
    for (let i = 0; i < 11; i++) { const [x0, x1] = [(len * i) / 11, (len * (i + 1)) / 11]; if (x1 > door.x - 0.8 && x0 < door.x + 0.8) continue; q.prism('slab#b3ab98', [[x0, g(x0) - 0.6], [x1, g(x1) - 0.6], [x1, g(x1) + 0.4], [x0, g(x0) + 0.4]], -0.02, 0.05); }
    mould(q, C.trim, 0, len, geison(EAVE - 0.35, EAVE, 0.3));
    gutter(q, 'metal#3a3c3b', [[0, 0.36], [len, 0.36]], EAVE + 0.05);
    pipe(q, 'metal#3a3c3b', 4.95, g(4.95) + 0.05, EAVE - 0.1, 0.12);
    bars(q, '#3a3c3b', { x: 6.8, w: 0.5, lo: g(6.8) + 0.05, hi: g(6.8) + 0.32 }, 0.06, 0.09);
  });
  p.on(m, b, (q, len) => {
    const e = ground(...b);
    const o: Win = { x: len / 2, w: 0.9, lo: e + 1.6, hi: e + 2.9 };
    q.wall(wall, 0, len, 3.4, EAVE - 0.05, [o, { ...o, lo: 8.6, hi: 9.95 }], 0, 0.2);
    for (const w of [o, { ...o, lo: 8.6, hi: 9.95 }]) light(q, w, 0, { ...look, w: 0.09, deep: 0.08, sill: 0.08, frame: '#efe9da' });
    mould(q, C.trim, 0, len, geison(EAVE - 0.35, EAVE, 0.3));
  });
}

/** shingled eyebrow dormer: a low hood over a dark slot, at (x, z) on the roof, looking along `turn` */
export function eyebrow(p: Part, x: number, y: number, z: number, turn: number) {
  const q = new Part();
  const n = 8;
  const arc = (r: number, i: number, k: number): [number, number, number] => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * r, Math.sin(a) * r * 0.62, k]; };
  q.curve(() => { for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const [r, s, k, l] = [0.62 - j * 0.06, 0.56 - j * 0.06, 0.42 - j * 0.45, -0.1 - j * 0.45]; q.quad('scale#5d564f', arc(r, i, k), arc(r, i + 1, k), arc(s + 0.04, i + 1, l), arc(s + 0.04, i, l), 0.9 + 0.1 * (i % 2)); q.quad('#4b443d', arc(r, i + 1, k), arc(r, i, k), arc(r - 0.07, i, k), arc(r - 0.07, i + 1, k), 0.8); } });
  q.box('#3b352f', -0.42, 0.42, -0.3, 0.12, -0.3, 0.2, true);
  q.pane({ x: 0, w: 0.5, lo: -0.12, hi: 0.2 }, 0.22, '#4b443d', 2, 1, 0.04);
  p.add(q, x, y, z, turn);
}
