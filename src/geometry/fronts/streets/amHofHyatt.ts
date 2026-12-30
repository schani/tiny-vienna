import { type Mat, Part } from '../../heroes/iconicKit';
import { festoon, leaf, mask, stroke } from '../../heroes/ringOrnament';
import { tendril } from '../../landmarks/arkaden/kit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { curl, type Draw, type Pt } from './laneKit';
import { sitting } from './stephansplatzFigures';

/** Am Hof 2, once the Länderbank, now the Park Hyatt: what stands before its wall. x in metres from the left end, z = 0 is the wall of the wings. */
type V3 = [number, number, number];
/** the same drawing on the middle part, which stands out by `d` */
export const forward = (d: number, draw: Draw): Draw => (p, at) => { const q = new Part(); draw(q, { ...at, x0: 0, y: 0 }); p.add(q, 0, 0, d); };

/** flat arch of long wedges over the windows of the ground floor: [middle, half width], from `y0` to `y1` */
export const wedges = (list: Pt[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const [x, half] of list) stamp(p, `hy wedge ${half}${m}`, x, 0, 0, (q) => { for (let i = -2; i <= 2; i++) { const a = (i - 0.5) / 2.5, b = (i + 0.5) / 2.5, top = y1 - Math.abs(i) * 0.14, g = 0.02; q.prism(m, [[a * half + g, y0], [b * half - g, y0], [b * half * 1.42 - g, top], [a * half * 1.42 + g, top]], 0, i ? 0.09 : 0.15); } }); };
/** white bars before the windows of the ground floor, their upper third a row of small arches */
export const whiteBars = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => { for (const [x, w, a, b] of list) p.detail(0.03, () => { const n = Math.round(w / 0.17); for (let i = 0; i <= n; i++) { const u = x - w / 2 + (w * i) / n; p.box(m, u - 0.016, u + 0.016, a, b, 0.05, 0.08); } for (const y of [a + 0.08, a + (b - a) * 0.3, b - 0.72, b - 0.1]) p.box(m, x - w / 2 - 0.04, x + w / 2 + 0.04, y - 0.02, y + 0.02, 0.04, 0.09); }); };
/** fluted pilaster strip with a plain foot and a small capital, a mask on its foot block */
export const flutedStrips = (xs: number[], y0: number, y1: number, w: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `hy strip ${m}${w}${y0}`, x, 0, 0, (q) => {
  const r = w / 2, d = 0.2; q.box(m, -r, r, y0, y1, 0, d - 0.045); q.box(m, -r - 0.05, r + 0.05, y0, y0 + 0.22, 0, d + 0.05, true); q.box(m, -r - 0.02, r + 0.02, y0 + 0.22, y0 + 0.3, 0, d + 0.02, true);
  q.detail(0.06, () => { const n = 6; for (let i = 0; i <= n; i++) { const u = -r + 0.03 + ((w - 0.06) * i) / n; q.box(m, u - 0.022, u + 0.022, y0 + 0.3, y1 - 0.32, d - 0.045, d); } }); q.box(m, -r - 0.02, r + 0.02, y1 - 0.3, y1 - 0.22, 0, d + 0.03, true); q.box(m, -r - 0.07, r + 0.07, y1 - 0.1, y1, 0, d + 0.08, true);
  // the block of the frieze over it: a rosette between two leaves
  q.box(m, -r - 0.02, r + 0.02, y1, y1 + 0.72, 0, d); q.ball(m, [0, y1 + 0.36, d], [0.2, 0.22, 0.07], 8); for (const s of [-1, 1]) leaf(q, m, [0, y1 + 0.1], [s * 0.26, y1 + 0.34], 0.12, d, 0.05, 0, true);
  // head of a lion under the ledge
  q.box(m, -r * 0.7, r * 0.7, y0 - 0.98, y0 - 0.45, 0, 0.2, true); mask(q, m, 0, y0 - 0.72, 0.18, 0.46);
}); };
/** frieze of tendrils with a head between two pilasters: [from, to] */
export const putFrieze = (spans: Pt[], y: number, h: number, m: Mat): Draw => (p) => { for (const [a, b] of spans) stamp(p, `hy frieze ${m}${b - a}`, (a + b) / 2, y, 0, (q) => { const w = (b - a) / 2; q.box(m, -w, w, 0, h, 0, 0.05); tendril(q, m, -w + 0.05, -0.2, h * 0.5, h * 0.72, 0.05); tendril(q, m, 0.2, w - 0.05, h * 0.5, h * 0.72, 0.05); mask(q, m, 0, h * 0.5, 0.05, h * 0.72); }); };
/** herm between the upper windows: a head on a tapering block, a round shield in front */
export const herms = (xs: number[], y0: number, y1: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `hy herm ${m}`, x, y0, 0, (q) => { const h = y1 - y0; q.box(m, -0.5, 0.5, 0, h, 0, 0.05); q.box(m, -0.4, 0.4, 0, 0.16, 0, 0.3, true); q.prism(m, [[-0.24, 0.16], [0.24, 0.16], [0.36, h * 0.62], [-0.36, h * 0.62]], 0, 0.2); q.ball(m, [0, h * 0.66, 0.16], [0.36, 0.2, 0.15], 8); mask(q, m, 0, h * 0.83, 0.16, 0.6, true); q.box(m, -0.38, 0.38, h - 0.12, h, 0, 0.34, true); q.arc(m, 0, h * 0.32, 0.12, 0.23, 0.2, 0.28, 0, Math.PI * 2, 10); q.ball(m, [0, h * 0.32, 0.2], [0.11, 0.11, 0.08], 6); for (const s of [-1, 1]) curl(q, m, s * 0.33, h * 0.5, 0.1, s, 0.05, 0.24); festoon(q, m, -0.22, 0.22, h * 0.56, 0.2, 0.14, 0.045); }); };
/** hanging garland in a shallow field over a small window */
export const garlandFields = (list: Pt[], y: number, m: Mat): Draw => (p) => { for (const [x, w] of list) stamp(p, `hy garland ${m}${w}`, x, y, 0, (q) => { q.box(m, -w / 2, w / 2, 0, 0.06, 0, 0.08, true); q.box(m, -w / 2, w / 2, 0.44, 0.5, 0, 0.12, true); festoon(q, m, -w / 2 + 0.12, 0, 0.42, 0.05, 0.22, 0.08); festoon(q, m, 0, w / 2 - 0.12, 0.42, 0.05, 0.22, 0.08); q.ball(m, [0, 0.34, 0.06], [0.13, 0.13, 0.08], 7); for (const s of [-1, 1]) q.ball(m, [s * (w / 2 - 0.12), 0.32, 0.05], [0.08, 0.12, 0.07], 6); }); };
/** flutes in a row on a band */
export const fluteBand = (a: number, b: number, y0: number, y1: number, m: Mat): Draw => (p) => { p.box(m, a, b, y0 - 0.07, y0, 0, 0.1, true); p.detail(0.07, () => { const n = Math.round((b - a) / 0.24); for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * (b - a)) / n; p.box(m, x - 0.065, x + 0.065, y0, y1, 0, 0.055); } }); };

/** the great gable: from a to b, foot, crown; its front `d` before the wall; blocks and flutes climb with it, an oval window in a wreath */
export const greatGable = (a: number, b: number, y0: number, y1: number, m: Mat, wall: Mat, roof: Mat): Draw => (p) => {
  const c = (a + b) / 2, half = (b - a) / 2, h = y1 - y0, back = -2.6, at = (t: number, lift: number): Pt => [c + t * half, y0 + h * (1 - Math.abs(t)) + lift];
  p.prism(wall, [[a + 1.0, y0], [b - 1.0, y0], [c, y1 - 0.62]], -0.6, 0.0);
  const slope = Math.atan2(h, half), long = Math.hypot(h, half);
  for (const s of [-1, 1]) {
    // the ledge, in steps outwards, laid along the slope
    for (const [lo, hi, d] of [[-1.05, -0.62, 0.12], [-0.62, -0.44, 0.24], [-0.24, 0, 0.92]] as V3[]) { const o: Pt[] = [at(s, lo), at(0, lo), at(0, hi), at(s, hi)]; p.prism(m, s < 0 ? o : [o[1], o[0], o[3], o[2]], 0, d); }
    const [u, v] = [at(s, 0), at(0, 0)], q: V3[] = [[u[0], u[1] + 0.02, 1.0], [v[0], v[1] + 0.02, 1.0], [v[0], v[1] + 0.02, back], [u[0], u[1] + 0.02, back]]; if (s < 0) p.quad(roof, q[0], q[1], q[2], q[3]); else p.quad(roof, q[1], q[0], q[3], q[2]);
    p.limb('metal#4a5a55', [u[0], u[1], 0.97], [v[0], v[1], 0.97], 0.05, 0.05, 5);
    const n = 13, piece = new Part(); piece.box(m, -0.17, 0.17, -0.44, -0.24, 0, 0.74);
    for (let k = 0; k < n; k++) { const t = s * (0.97 - (k / n) * 0.96), [x, y] = at(t, 0), g = Math.tan(slope) * s * -1; p.prism(m, [[x - 0.17, y - 0.44 - 0.17 * g], [x + 0.17, y - 0.44 + 0.17 * g], [x + 0.17, y - 0.24 + 0.17 * g], [x - 0.17, y - 0.24 - 0.17 * g]], 0.24, 0.8); }
    p.detail(0.07, () => { const f = Math.round(long / 0.26); for (let k = 2; k < f - 2; k++) { const t = s * (1 - (k + 0.5) / f) * 0.93, [x, y] = at(t, -1.0); p.box(m, x - 0.06, x + 0.06, y, y + 0.34, 0.12, 0.17); } });
  }
  const y = y0 + 1.42; p.arc(wall, c, y, 0, 0.01, 0, 0.01); p.curve(() => { const n = 22; for (let k = 0; k < n; k++) { const e = (r0: number, r1: number, z: number): V3 => { const t = (r1 / n) * Math.PI * 2; return [c + Math.cos(t) * 0.62 * r0, y + Math.sin(t) * 0.98 * r0, z]; }; p.tri('#3a4a54', [c, y, 0.05], e(1, k, 0.05), e(1, k + 1, 0.05)); for (const [r0, r1, z0, z1] of [[1, 1.16, 0.05, 0.3], [1.16, 1.5, 0.3, 0.16]]) p.quad(m, e(r0, k, z0), e(r1, k, z1), e(r1, k + 1, z1), e(r0, k + 1, z0)); p.quad(m, e(1.5, k, 0.16), e(1.5, k, 0), e(1.5, k + 1, 0), e(1.5, k + 1, 0.16)); } });
  for (const u of [-0.2, 0.2]) p.box('sash#dcdcd8', c + u - 0.025, c + u + 0.025, y - 0.9, y + 0.9, 0.05, 0.09); for (const v of [-0.45, 0, 0.45]) p.box('sash#dcdcd8', c - 0.56, c + 0.56, y + v - 0.025, y + v + 0.025, 0.05, 0.09);
  p.detail(0.08, () => { for (let k = 0; k < 26; k++) { const t = (k / 26) * Math.PI * 2; p.ball(m, [c + Math.cos(t) * 0.86, y + Math.sin(t) * 1.3, 0.26], [0.15, 0.17, 0.12], 5); } }); mask(p, m, c, y + 1.32, 0.3, 0.5); for (const s of [-1, 1]) stroke(p, m, [[c + s * 0.15, y - 1.36], [c + s * 0.6, y - 1.24], [c + s * 0.95, y - 0.86]], 0.16, 0.24, 3);
};
/** five children and their garlands on a block over the slope of the gable */
export const childrenGroup = (m: Mat, flip: boolean): Draw => (p, { x0: x, y }) => stamp(p, `hy group ${flip}`, x, y, 0, (q) => {
  const s = flip ? -1 : 1; q.box(m, -1.5, 1.5, -1.25, 0, -0.9, 0.25); q.box(m, -1.58, 1.58, -0.1, 0.05, -0.95, 0.32, true);
  for (const [u, v, z, size, ry, turn] of [[-1.0, 0.28, 0, 1.35, 0.3, 0], [-0.35, 0.95, -0.25, 1.35, -0.2, 1], [0.3, 0.3, 0.08, 1.3, 0.1, 0], [0.55, 1.05, -0.3, 1.3, -0.4, 1], [1.05, 0.3, -0.05, 1.35, -0.5, 1]]) sitting(q, turn ? 'childTurned' : 'child', m, u * s, v, z, size, ry * s, flip);
  q.curve(() => { for (const [u, v, r] of [[-0.95, 0.3, 0.42], [-0.3, 0.35, 0.5], [0.45, 0.4, 0.5], [1.05, 0.3, 0.4], [0.1, 0.95, 0.4], [0.6, 1.0, 0.34], [-0.5, 0.95, 0.3]]) q.ball(m, [u * s, v, -0.35], [r, r * 0.95, r * 0.7], 7); });
  festoon(q, m, -1.1, 0.1, 0.75, 0.18, 0.3, 0.1); festoon(q, m, 0.0, 1.2, 0.8, 0.16, 0.34, 0.1);
});
/** reclining figure on the portico, leaning on an arm, drapery over the legs; `s` 1: head to the right */
export const reclining = (m: Mat, s: 1 | -1): Draw => (p, { x0: x, y }) => stamp(p, `hy recline ${s}`, x, y, 0, (q) => {
  const L = (a: V3, b: V3, r0: number, r1: number) => q.limb(m, [a[0] * s, a[1], a[2]], [b[0] * s, b[1], b[2]], r0, r1, 9), B = (c: V3, r: V3, n = 10) => q.ball(m, [c[0] * s, c[1], c[2]], r, n);
  q.box(m, -1.65, 1.65, 0, 0.14, -0.35, 0.4, true);
  B([0.72, 0.42, 0], [0.42, 0.3, 0.3]); L([0.72, 0.42, 0], [1.02, 0.98, -0.02], 0.27, 0.3); B([1.02, 0.98, 0], [0.33, 0.27, 0.24]); L([1.05, 1.08, 0], [1.03, 1.32, 0.02], 0.1, 0.09); B([1.02, 1.46, 0.04], [0.16, 0.2, 0.18]); B([1.05, 1.55, -0.02], [0.19, 0.16, 0.19], 8); B([1.16, 1.46, -0.08], [0.12, 0.13, 0.12], 7);
  L([1.27, 1.06, 0.03], [1.46, 0.66, 0.1], 0.115, 0.095); L([1.46, 0.66, 0.1], [1.3, 0.24, 0.24], 0.095, 0.07); L([0.82, 1.04, 0.12], [0.5, 0.74, 0.3], 0.11, 0.09); L([0.5, 0.74, 0.3], [0.12, 0.72, 0.28], 0.085, 0.065); B([0.06, 0.72, 0.28], [0.09, 0.06, 0.07], 6);
  L([0.6, 0.42, 0.12], [-0.22, 0.72, 0.2], 0.25, 0.18); L([-0.22, 0.72, 0.2], [-0.86, 0.26, 0.22], 0.17, 0.1); L([0.6, 0.36, -0.1], [-0.4, 0.42, -0.06], 0.24, 0.18); L([-0.4, 0.42, -0.06], [-1.25, 0.24, 0.02], 0.17, 0.09); B([-1.38, 0.24, 0.05], [0.18, 0.09, 0.08], 7); B([-0.98, 0.22, 0.26], [0.16, 0.08, 0.08], 7);
  q.detail(0.07, () => { for (let k = 0; k < 8; k++) { const t = k / 7; L([0.7 - t * 1.5, 0.5 + Math.sin(t * 2.6) * 0.22, 0.3], [0.55 - t * 1.6, 0.16, 0.36], 0.05, 0.075); } for (let k = 0; k < 4; k++) L([0.85 + k * 0.09, 1.12, 0.2], [0.62 + k * 0.1, 0.62, 0.27], 0.03, 0.045); });
  // what rests beside the feet: a sheaf and a wheel
  q.arc(m, -1.2 * s, 0.5, 0.2, 0.32, -0.24, -0.12, 0, Math.PI * 2, 12); for (let k = 0; k < 5; k++) L([-0.75, 0.2, -0.2], [-0.95 + k * 0.16, 0.85, -0.22], 0.05, 0.03);
});
/** porch: four fluted Doric columns before the doors, a ledge with the name; the back wall with the iron doors lies at z = 0 */
export const porch = (a: number, b: number, xs: number[], d: number, m: Mat, wall: Mat): Draw => (p) => {
  const H = 5.75, r = 0.47, c = (a + b) / 2, z = d - 0.55;
  for (const x of xs) stamp(p, `hy doric ${m}`, x, 0, z, (q) => {
    q.box(m, -0.62, 0.62, 0, 0.3, -0.55, 0.55, true); const flutes = 16, h = [0.3, 2.2, 4.0, H - 0.52], w = [r, r * 0.985, r * 0.93, r * 0.84];
    q.curve(() => { for (let k = 0; k < 3; k++) for (let i = 0; i < flutes; i++) { const A = (i / flutes) * Math.PI * 2, B = ((i + 0.5) / flutes) * Math.PI * 2, C = ((i + 1) / flutes) * Math.PI * 2, P = (t: number, f: number, j: number): V3 => [Math.cos(t) * w[j] * f, h[j], Math.sin(t) * w[j] * f]; q.quad(m, P(A, 1, k), P(A, 1, k + 1), P(B, 0.915, k + 1), P(B, 0.915, k), 0.96); q.quad(m, P(B, 0.915, k), P(B, 0.915, k + 1), P(C, 1, k + 1), P(C, 1, k)); } });
    q.lathe(m, [[r * 0.84, H - 0.52], [r * 0.9, H - 0.46], [r * 0.88, H - 0.42], [r * 1.0, H - 0.36], [r * 1.28, H - 0.2]], 0, 0, 16); q.box(m, -0.64, 0.64, H - 0.2, H, -0.6, 0.6, true);
  });
  p.box(m, a + 0.35, b - 0.35, H, H + 0.62, -0.1, d - 0.02, true); p.box(m, a + 0.28, b - 0.28, H + 0.62, H + 0.7, -0.1, d + 0.05, true); p.box(m, a + 0.35, b - 0.35, H + 0.7, H + 0.86, -0.1, d - 0.02); p.box(m, a + 0.12, b - 0.12, H + 0.86, H + 0.98, -0.1, d + 0.22, true); p.box(m, a, b, H + 0.98, H + 1.16, -0.1, d + 0.36, true); p.box(m, a + 0.1, b - 0.1, H + 1.16, H + 1.3, -0.1, d + 0.24, true);
  p.detail(0.1, () => p.dentils(m, a + 0.3, b - 0.3, H + 0.72, H + 0.86, d - 0.02, d + 0.1, 0.26, 0.15));
  p.text('#3a352e', 'PARK HYATT VIENNA', c, H + 0.16, 0.36, d - 0.015, 0.03, 6.6, true);
  // low gable step under the figures, soffit
  p.prism(m, [[c - 5.2, H + 1.3], [c + 5.2, H + 1.3], [c + 1.2, H + 1.62], [c - 1.2, H + 1.62]], -0.1, d - 0.1);
  // the doors: a revolving one under a grille with wings, two of dark iron beside it, grilles over them
  const iron: Mat = 'iron#2b2826', gold: Mat = 'metal#8a7446';
  const door = (x: number, w: number, hi: number) => { p.box(iron, x - w / 2, x + w / 2, 0.05, hi, -0.28, -0.2); for (const s of [-1, 1]) { const u = x + s * w * 0.25; p.box(iron, u - w * 0.21, u + w * 0.21, 0.15, hi - 0.12, -0.2, -0.16, true); p.detail(0.04, () => { for (let k = 0; k < 4; k++) for (const g of [-1, 1]) p.box(iron, u + g * w * 0.1 - w * 0.085, u + g * w * 0.1 + w * 0.085, 0.28 + k * (hi - 0.5) / 4, 0.2 + (k + 1) * (hi - 0.5) / 4, -0.16, -0.13); }); p.box(gold, x + s * 0.09 - 0.02, x + s * 0.09 + 0.02, 1.0, 1.35, -0.16, -0.09); } };
  for (const x of [16.45, 25.95]) { p.box(wall, x - 1.03, x + 1.03, 2.75, 3.35, -0.28, 0); for (const s of [-1, 1]) p.box(wall, x + s * 0.9 - 0.13, x + s * 0.9 + 0.13, 0, 2.75, -0.28, 0); door(x, 1.55, 2.75); p.box(wall, x - 1.02, x + 1.02, 2.98, 3.14, 0, 0.12, true); p.pane({ x, w: 2.05, lo: 3.35, hi: 5.4 }, -0.24, iron, 1, 1); p.detail(0.04, () => { for (let i = 0; i <= 12; i++) p.box(iron, x - 1.0 + i * 0.1667 - 0.018, x - 1.0 + i * 0.1667 + 0.018, 3.35, 5.4, -0.12, -0.08); }); p.box(iron, x - 1.02, x + 1.02, 3.35, 3.45, -0.14, -0.06, true); p.box(iron, x - 1.02, x + 1.02, 5.3, 5.4, -0.14, -0.06, true); }
  p.box(iron, 19.6, 20.35, 0.05, 3.2, -0.24, -0.1); p.box(iron, 22.35, 23.1, 0.05, 3.2, -0.24, -0.1); p.lathe(iron, [[1.02, 2.55], [1.06, 2.6], [1.06, 3.15], [1.0, 3.2], [0, 3.2]], c, -0.5, 16); p.pane({ x: c, w: 2.0, lo: 0.08, hi: 2.55 }, -0.24, gold, 2, 1); for (const x of [19.97, 22.73]) p.detail(0.05, () => { for (let k = 0; k < 5; k++) p.box(iron, x - 0.28, x + 0.28, 0.3 + k * 0.56, 0.72 + k * 0.56, -0.1, -0.07); });
  p.pane({ x: c, w: 3.5, lo: 3.2, hi: 5.4 }, -0.26, iron, 1, 1); p.detail(0.04, () => { for (let i = 0; i <= 18; i++) p.box(iron, 19.6 + (i * 3.5) / 18 - 0.018, 19.6 + (i * 3.5) / 18 + 0.018, 3.2, 5.4, -0.13, -0.09); });
  p.detail(0.06, () => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) leaf(p, iron, [c + s * 0.12, 3.5 + k * 0.03], [c + s * (0.55 + k * 0.16), 3.75 + (5 - k) * 0.14], 0.2, -0.08, 0.05, 0, true); }); p.ball(iron, [c, 3.68, -0.06], [0.2, 0.26, 0.1], 8);
  tendril(p, m, c - 1.3, c - 0.1, H - 0.2, 0.26, 0.02); tendril(p, m, c + 0.1, c + 1.3, H - 0.2, 0.26, 0.02);
};

/** green copper: a low storey with windows between ornamented posts, a ledge, over it a steep slope with seams and more windows */
export const copperStoreys = (a: number, b: number, [y0, y1, y2]: V3, low: number[], high: number[], dark: Pt[], m: Mat): Draw => (p) => {
  const z = 0.34, lean = 0.3, seam: Mat = 'metal#7fa598', white: Mat = 'sash#dcdcd8';
  p.wall(m, a, b, y0, y1, low.map((x) => ({ x, w: 1.35, lo: y0 + 0.2, hi: y1 - 0.28 })), z, 0.25); for (const x of low) p.casement({ x, w: 1.35, lo: y0 + 0.2, hi: y1 - 0.28 }, z - 0.16, white, 2, 2);
  // sides, so that nothing is seen behind it
  for (const [x, s] of [[a, -1], [b, 1]] as Pt[]) { const c: V3[] = [[x, y0, z], [x, y1, z], [x, y1, -1.4], [x, y0, -1.4]], d: V3[] = [[x, y1, z], [x, y2, z - lean], [x, y2, -1.4], [x, y1, -1.4]]; for (const f of [c, d]) if (s < 0) p.quad(m, f[3], f[0], f[1], f[2]); else p.quad(m, f[0], f[3], f[2], f[1]); }
  p.box(seam, a - 0.2, b + 0.2, y1 - 0.12, y1 + 0.02, -0.2, z + 0.2, true); p.box(seam, a - 0.28, b + 0.28, y1 + 0.02, y1 + 0.14, -0.2, z + 0.3, true);
  const c = [a, ...low.flatMap((x) => [x - 0.675, x + 0.675]), b]; for (let i = 0; i < c.length; i += 2) if (c[i + 1] - c[i] > 0.35) { const n = Math.max(1, Math.round((c[i + 1] - c[i]) / 1.6)); for (let k = 0; k < n; k++) { const w = (c[i + 1] - c[i]) / n, x = c[i] + (k + 0.5) * w, g = Math.min(w / 2 - 0.08, 0.32); p.box(seam, x - g, x + g, y0 + 0.16, y1 - 0.24, z, z + 0.05, true); p.detail(0.06, () => { for (let j = 0; j < 3; j++) p.ball(seam, [x, y0 + 0.4 + j * 0.38, z + 0.05], [g * 0.5, 0.12, 0.04], 6); }); } }
  // the slope
  const Z = (y: number): number => z - lean * ((y - y1) / (y2 - y1)); p.quad(m, [a, y1, z], [b, y1, z], [b, y2, z - lean], [a, y2, z - lean]);
  const covered = (x: number): boolean => high.some((u) => Math.abs(u - x) < 0.85) || dark.some(([u, v]) => x > u - 0.05 && x < v + 0.05), n = Math.round((b - a) / 0.62);
  for (let i = 0; i <= n; i++) { const x = a + 0.03 + ((b - a - 0.06) * i) / n; if (!covered(x)) p.limb(seam, [x, y1 + 0.1, Z(y1 + 0.1) + 0.03], [x, y2, Z(y2) + 0.03], 0.032, 0.032, 4); }
  for (const x of high) { const [lo, hi] = [y1 + 1.05, y1 + 2.3], f = Z(lo) + 0.1; p.box(seam, x - 0.8, x + 0.8, lo - 0.1, hi + 0.14, Z(hi) - 0.3, f - 0.02); p.box(white, x - 0.66, x + 0.66, lo, hi, f - 0.02, f); p.pane({ x, w: 1.22, lo: lo + 0.05, hi: hi - 0.05 }, f + 0.005, white, 2, 2, 0.06); p.box(seam, x - 0.88, x + 0.88, hi + 0.14, hi + 0.22, Z(hi) - 0.3, f + 0.12, true); p.detail(0.03, () => { for (let k = 0; k <= 8; k++) p.box(seam, x - 0.64 + k * 0.16 - 0.012, x - 0.64 + k * 0.16 + 0.012, lo, lo + 0.42, f + 0.05, f + 0.07); p.box(seam, x - 0.68, x + 0.68, lo + 0.42, lo + 0.46, f + 0.04, f + 0.08); }); }
  for (const [u, v] of dark) { const [lo, hi] = [y1 + 0.95, y1 + 2.4], k = Math.round((v - u) / 0.17); p.box('metal#33423d', u, v, lo, hi, Z(hi) - 0.1, Z(lo) + 0.02); p.detail(0.05, () => { for (let i = 0; i <= k; i++) { const x = u + ((v - u) * i) / k; p.box(seam, x - 0.025, x + 0.025, lo, hi, Z(lo) + 0.02, Z(lo) + 0.06); } }); }
  p.box(seam, a - 0.12, b + 0.12, y2 - 0.02, y2 + 0.14, -1.0, z - lean + 0.3, true);
};
/** flag on a tall pole */
export const roofFlag = (y: number, z: number, s: 1 | -1): Draw => (p, { x0: x }) => { p.limb('metal#8fa59d', [x, y, z], [x, y + 5.2, z], 0.07, 0.045, 6); const n = 6; for (let k = 0; k < n; k++) { const P = (i: number): [number, number] => [x + s * (0.05 + (i / n) * 1.5), z + Math.sin(i * 1.3) * 0.16]; const [a, b] = [P(k), P(k + 1)]; (['#a8332f', '#dcdad4', '#a8332f'] as Mat[]).forEach((m, j) => { const top = (i: number) => y + 5.1 - (i / n) * 0.55 - j * 0.68, f: V3[] = [[a[0], top(k) - 0.68, a[1]], [b[0], top(k + 1) - 0.68, b[1]], [b[0], top(k + 1), b[1]], [a[0], top(k), a[1]]]; p.quad(m, f[0], f[1], f[2], f[3]); p.quad(m, f[1], f[0], f[3], f[2]); }); } };
/** gratings of the cellar: [middle, width] */
export const cellarLights = (list: Pt[], m: Mat): Draw => (p) => { for (const [x, w] of list) { p.box(m, x - w / 2 - 0.12, x + w / 2 + 0.12, 0.82, 0.96, 0, 0.12, true); p.flat('#2c2d2c', x - w / 2, x + w / 2, 0.1, 0.82, 0.075); p.detail(0.03, () => { for (let i = 0; i <= 8; i++) p.box('metal#b9b7ad', x - w / 2 + (w * i) / 8 - 0.014, x - w / 2 + (w * i) / 8 + 0.014, 0.1, 0.82, 0.08, 0.105); }); } };
