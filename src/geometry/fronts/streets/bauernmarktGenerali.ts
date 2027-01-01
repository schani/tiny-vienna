import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import type { Mat, Part, V3, Win } from '../../heroes/iconicKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';

/** Bauernmarkt 2, the house of the Assicurazioni Generali: its corner with the arch, two gilt figures in the spandrels and two pairs of white columns over the pedestals. */
export const pieces: Pieces = {};
const NONE: FrontRow = { y: [-1, -0.9], at: [] }, W = '#b7ae9e', T = '#a49d90', STONE = '#a2a099', PALE = '#c5c3bb', CREAM = '#c9c3b2', OCHRE = '#a3916a', GILT = 'metal#c79f45', CAP = 'metal#6a706d', WHITE = 'sash#d9d8d3', BROWN = 'sash#33251e', BLACK = 'sash#1d1e1f';
const place = (i: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long); return { at, long, xs, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : on(x), y }) };
};
const from = (a: number, n: number, step: number): number[] => Array.from({ length: n }, (_, k) => a + k * step);
const S0 = place(0, 22.58, from(1.7, 7, 3.2)), S1 = place(1, 17.29, from(1.75, 5, 3.36)), P = place(2, 8.68, [4.45]), S2 = place(3, 27.44, from(1.85, 9, 2.97));

// ---------------------------------------------------------------- the corner, on a plane from the end of one wing to the start of the other
const L = 8.68, C = 4.45, A: Pt = [0, 2.5], B: Pt = [6.42, L], IN = -0.32;
const box = (p: Part, m: Mat, [a, b]: Pt, y0: number, y1: number, z0: number, z1: number, back = false): void => p.box(m, a, b, y0, y1, z0, z1, back);
/** blocks of rough stone between smooth ones, at both edges of a pier */
const blocks = (p: Part, [a, b]: Pt, y0: number, y1: number, z: number): void => { const n = Math.round((y1 - y0) / 0.46), h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const l = k % 2 ? 0.34 : 0.5; for (const [u, v] of [[a, a + l], [b - l, b]]) p.box(k % 2 ? STONE : '#97958d', u, v, y0 + k * h + 0.015, y0 + (k + 1) * h - 0.015, z, z + (k % 2 ? 0.05 : 0.11)); } };
/** half lying on the arch, one arm at its crown, the legs hang down beside it */
const spandrel = (p: Part, s: 1 | -1, man: boolean): void => {
  const m = OCHRE, at = (a: V3): V3 => [C + s * a[0], a[1], IN + a[2] * 1.15], limb = (a: V3, b: V3, r0: number, r1: number, n = 8): void => p.limb(m, at(a), at(b), r0, r1, n), ball = (c: V3, r: V3, n = 9): void => p.ball(m, at(c), r, n);
  // the hips lie at the outer edge, the chest leans over the arch
  p.curve(() => {
    ball([-1.42, 5.42, 0.22], [0.24, 0.21, 0.19]); limb([-1.42, 5.42, 0.22], [-1.2, 5.86, 0.26], 0.2, man ? 0.24 : 0.2, 10); ball([-1.13, 5.97, 0.27], [man ? 0.31 : 0.26, 0.18, 0.18], 10); limb([-1.12, 6.05, 0.28], [-1.05, 6.28, 0.32], 0.08, 0.07); ball([-1.02, 6.4, 0.34], [0.12, 0.155, 0.135], 10); ball([-1.06, 6.46, 0.28], [0.155, 0.13, 0.14], 8);
    if (man) { p.lathe(m, [[0.17, 6.47], [0.15, 6.56], [0.07, 6.66], [0, 6.68]], C + s * -1.04, IN + 0.33, 9); for (const u of [-0.11, 0.09]) ball([-1.13 + u, 5.95, 0.385], [0.13, 0.1, 0.035], 7); } else for (const u of [-0.1, 0.1]) ball([-1.13 + u, 5.87, 0.44], [0.09, 0.085, 0.07], 7);
    limb([-0.9, 6.05, 0.28], [-0.6, 5.98, 0.36], 0.09, 0.07); limb([-0.6, 5.98, 0.36], [-0.32, 6.3, 0.32], 0.066, 0.05); ball([-0.29, 6.34, 0.32], [0.065, 0.06, 0.06], 6);
    limb([-1.36, 5.98, 0.28], [-1.6, 5.7, 0.36], 0.085, 0.07); limb([-1.6, 5.7, 0.36], [-1.44, 5.42, 0.46], 0.065, 0.05);
    // one knee drawn up over the arch, the other leg down beside it
    limb([-1.34, 5.36, 0.3], [-1.24, 4.98, 0.5], 0.17, 0.12, 9); limb([-1.24, 4.98, 0.5], [-1.5, 4.5, 0.32], 0.115, 0.065); limb([-1.5, 5.34, 0.24], [-1.66, 4.86, 0.3], 0.15, 0.1); limb([-1.66, 4.86, 0.3], [-1.66, 4.42, 0.2], 0.1, 0.06); for (const u of [-1.5, -1.68]) ball([u, 4.4, 0.36], [0.07, 0.055, 0.12], 6);
    // cloth over the lap that falls between the legs
    for (let k = 0; k < 7; k++) limb([-1.2 - k * 0.07, 5.5 - (k % 2) * 0.05, 0.42 - k * 0.02], [-1.32 - k * 0.055, 4.95 - (k % 3) * 0.13, 0.36 - (k % 2) * 0.08], 0.06, 0.045, 5); limb([-1.12, 5.52, 0.42], [-1.68, 5.42, 0.3], 0.075, 0.07, 6);
    if (man) { limb([-1.68, 6.45, 0.2], [-1.72, 4.4, 0.16], 0.03, 0.03, 6); ball([-1.74, 4.4, 0.16], [0.1, 0.2, 0.12], 7); } else { limb([-1.05, 6.3, 0.14], [-1.5, 6.42, 0.12], 0.06, 0.08, 6); limb([-1.5, 6.42, 0.12], [-1.7, 5.9, 0.12], 0.08, 0.07, 6); limb([-1.7, 5.9, 0.12], [-1.6, 5.45, 0.22], 0.07, 0.07, 6); }
  });
  if (man) p.detail(0.06, () => { for (let k = 0; k < 5; k++) leaf(p, m, [C + s * -1.7, 5.7 + k * 0.17], [C + s * (-1.5 - (k % 2) * 0.32), 5.88 + k * 0.17], 0.15, IN + 0.08, 0.1, 0.03, true); });
};
/** two children with a shield between them, standing on the entablature */
const putti = (p: Part, x: number, y: number, z: number): void => stamp(p, 'bg putti', x, y, z, (q) => {
  const m = '#aba89e', limb = (a: V3, b: V3, r: number, s: number): void => q.limb(m, a, b, r, s, 6); q.box(m, -0.95, 0.95, 0, 0.16, -0.3, 0.3, true);
  q.ball(m, [0, 0.62, 0.12], [0.3, 0.44, 0.12], 9); q.detail(0.08, () => { for (const [r, u] of [[0.36, 0.32], [0.3, 0.92]] as Pt[]) for (const s of [-1, 1]) curl(q, m, s * r, u, 0.12, s, 0.05, 0.22); q.ball(m, [0, 1.12, 0.12], [0.13, 0.12, 0.1], 6); });
  for (const s of [-1, 1]) { const u = s * 0.62; limb([u, 0.68, 0], [s * 0.56, 1.06, 0.02], 0.17, 0.15); q.ball(m, [s * 0.55, 1.3, 0.05], [0.13, 0.15, 0.14], 8); q.ball(m, [s * 0.57, 1.36, 0], [0.15, 0.13, 0.15], 6); limb([u, 0.66, 0.05], [s * 0.42, 0.42, 0.2], 0.11, 0.08); limb([s * 0.42, 0.42, 0.2], [s * 0.5, 0.16, 0.2], 0.075, 0.05); limb([u, 0.66, -0.02], [s * 0.86, 0.4, 0.08], 0.11, 0.08); limb([s * 0.86, 0.4, 0.08], [s * 0.78, 0.16, 0.12], 0.075, 0.05); limb([s * 0.46, 1.04, 0.06], [s * 0.2, 0.98, 0.16], 0.055, 0.04); limb([s * 0.7, 1.02, 0], [s * 0.88, 0.76, 0.04], 0.055, 0.04); }
});
/** three lights between small columns, a ledge over them */
const triple = (p: Part, lo: number, hi: number, mid: number, side: number, z: number, hood: number): void => {
  const g = 0.26, wins: Win[] = [{ x: C, w: mid, lo, hi }, ...[-1, 1].map((s): Win => ({ x: C + s * (mid / 2 + g + side / 2), w: side, lo, hi }))], half = mid / 2 + g + side;
  for (const w of wins) p.casement(w, z - 0.2, WHITE, w.w > 1 ? 2 : 1, 2);
  for (const x of [C - half - 0.15, C - mid / 2 - g / 2, C + mid / 2 + g / 2, C + half + 0.15]) { p.pilaster(T, x, 0.24, lo, hi + 0.05, z, 0.14); }
  p.box(T, C - half - 0.32, C + half + 0.32, hi + 0.05, hi + 0.32, z, z + 0.16); p.box(T, C - half - 0.4, C + half + 0.4, hi + 0.32, hi + 0.5, z, z + 0.16 + hood * 0.5, true); p.box(T, C - half - 0.48, C + half + 0.48, hi + 0.5, hi + 0.6, z, z + 0.16 + hood, true); p.box(T, C - half - 0.4, C + half + 0.4, lo - 0.16, lo, z, z + 0.26, true);
};
const lights = (mid: number, side: number, lo: number, hi: number): Win[] => [-1, 0, 1].map((s) => ({ x: C + s * (mid / 2 + 0.26 + side / 2), w: s ? side : mid, lo, hi }));
const SPAN: Pt = [A[1], B[0]], WAY = 2.86, CROWN = 5.78, SPRING = CROWN - WAY / 2;
pieces.bgPortal = (p) => {
  // the piers and what lies between them, from the pavement to the frieze
  for (const s of [A, B]) { p.box(STONE, s[0], s[1], 0, 6.95, -0.6, 0.14); box(p, '#8f8d85', s, 0, 0.5, 0.14, 0.26, true); blocks(p, s, 0.5, 6.6, 0.14); box(p, STONE, s, 6.6, 6.72, 0.14, 0.3, true); }
  p.wall(STONE, SPAN[0], SPAN[1], 0, 6.95, [{ x: C, w: WAY, lo: 0, hi: CROWN, arch: true }], IN, 0.45);
  // yellow ground behind the figures, the arch over it
  for (const [a, b] of [[SPAN[0] + 0.02, C - 0.2], [C + 0.2, SPAN[1] - 0.02]]) p.flat('#a5976f', a, b, SPRING + (WAY / 2 + 0.34) * Math.sin(1.45), 6.72, IN + 0.02);
  for (const s of [-1, 1]) { const out = s < 0 ? SPAN[0] + 0.02 : SPAN[1] - 0.02, n = 7; for (let k = 0; k < n; k++) { const t0 = (k / n) * 1.45, t1 = ((k + 1) / n) * 1.45, r = WAY / 2 + 0.34, a: Pt = [C + s * Math.cos(t0) * r, SPRING + Math.sin(t0) * r], b: Pt = [C + s * Math.cos(t1) * r, SPRING + Math.sin(t1) * r], q: V3[] = [[a[0], a[1], IN + 0.02], [out, a[1], IN + 0.02], [out, b[1], IN + 0.02], [b[0], b[1], IN + 0.02]]; if (Math.abs(out - a[0]) > 0.01) { if (s > 0) p.quad('#a5976f', q[0], q[1], q[2], q[3]); else p.quad('#a5976f', q[1], q[0], q[3], q[2]); } } }
  for (const [r0, r1, d] of [[0, 0.2, 0.16], [0.2, 0.36, 0.24]]) { p.arc(STONE, C, SPRING, WAY / 2 + r0, WAY / 2 + r1, IN, IN + d, 0, Math.PI, 20); }
  for (const s of [-1, 1]) { const x = C + s * (WAY / 2 + 0.2); p.box(STONE, x - 0.2, x + 0.2, 0, SPRING - 0.2, IN, IN + 0.12); p.box(STONE, x - 0.26, x + 0.26, SPRING - 0.2, SPRING, IN, IN + 0.3, true); spandrel(p, s as 1 | -1, s < 0); }
  p.prism(STONE, [[C - 0.2, CROWN - 0.06], [C + 0.2, CROWN - 0.06], [C + 0.33, 6.72], [C - 0.33, 6.72]], IN, IN + 0.42); p.detail(0.08, () => { p.ball(STONE, [C, 6.32, IN + 0.44], [0.17, 0.22, 0.07], 8); for (const s of [-1, 1]) curl(p, STONE, C + s * 0.17, 6.06, 0.08, s, IN + 0.42, IN + 0.5); });
  // doors with small gables, the fan light with its bars
  { const z = IN - 0.42, a = C - WAY / 2, b = C + WAY / 2, r = WAY / 2, foot = 4.18; p.flat(BROWN, a, b, 0.05, foot, z, 0.86); p.box('#8a877f', a, b, 0, 0.06, z - 0.05, IN + 0.02, true); p.box(BROWN, a, b, foot, foot + 0.24, z, z + 0.16, true); p.box(BROWN, C - 0.09, C + 0.09, 0.05, foot, z, z + 0.12);
    for (const s of [-1, 1]) { const c = C + s * 0.73; p.prism(BROWN, [[c - 0.56, 3.3], [c + 0.56, 3.3], [c, 3.68]], z, z + 0.12); p.box(BROWN, c - 0.6, c + 0.6, 3.18, 3.3, z, z + 0.14, true); for (const [y0, y1] of [[0.3, 1.0], [1.15, 2.95]]) { p.box(BROWN, c - 0.52, c + 0.52, y0, y1, z, z + 0.05); p.box(BROWN, c - 0.36, c + 0.36, y0 + 0.16, y1 - 0.16, z + 0.05, z + 0.09); } p.box(BROWN, c - 0.52, c + 0.52, 3.78, 4.06, z, z + 0.05); p.ball('metal#a8853f', [C + s * 0.2, 1.15, z + 0.12], 0.045, 6); }
    for (let k = 0; k < 12; k++) { const y = Math.max(foot + 0.24, SPRING), [u, v] = [(k / 12) * Math.PI, ((k + 1) / 12) * Math.PI]; p.tri('#2f3a40', [C, y, z], [C + Math.cos(u) * r, y + Math.sin(u) * r, z], [C + Math.cos(v) * r, y + Math.sin(v) * r, z]); } for (const u of [-0.72, 0, 0.72]) p.box(BROWN, C + u - 0.04, C + u + 0.04, SPRING, SPRING + Math.sqrt(r * r - u * u) - 0.03, z, z + 0.07); }
  // marble plates on four knobs, the numbers of the house
  for (const s of [A, B]) { const c = (s[0] + s[1]) / 2; p.box(STONE, c - 0.76, c + 0.76, 2.0, 5.6, 0.14, 0.2); p.box('#c3c5c5', c - 0.64, c + 0.64, 2.14, 5.46, 0.2, 0.25); p.detail(0.06, () => { for (const u of [-0.54, 0.54]) for (const v of [2.26, 5.34]) p.ball('metal#8c5a34', [c + u, v, 0.26], 0.05, 6); for (const y of [3.24, 4.36]) p.box('#aeb0b0', c - 0.64, c + 0.64, y, y + 0.012, 0.25, 0.253); }); }
  for (const s of [-1, 1]) { const x = C + s * (WAY / 2 + 0.2); p.box('#b5423f', x - 0.17, x + 0.17, 3.44, 3.74, IN + 0.12, IN + 0.14); p.box('#e4e3dd', x - 0.145, x + 0.145, 3.465, 3.715, IN + 0.12, IN + 0.15); p.text('#1c1c1c', '2', x, 3.52, 0.15, IN + 0.151, 0.004); }
  // the ledge with the name
  const all3: Pt = [-0.02, L + 0.02]; p.box(STONE, all3[0], all3[1], 6.72, 7.0, IN - 0.1, 0.26); p.box(STONE, all3[0], all3[1], 7.0, 7.08, 0, 0.34, true); p.box('#8b897f', all3[0], all3[1], 7.08, 7.72, IN - 0.1, 0.24); p.text(GILT, 'ASSICURAZIONI GENERALI', L / 2, 7.2, 0.42, 0.24, 0.05, 6.5, true);
  p.run([[0, 0], [0, 0.24], [L, 0.24], [L, 0]], [[0, 7.72], [0.12, 7.78], [0.18, 7.9], [0.42, 7.98], [0.46, 8.16], [0, 8.26]], STONE);
  // first storey: pedestals, balusters between them, three lights
  const wall = (y0: number, y1: number, list: Win[]): void => p.wall(W, 0, L, y0, y1, list, 0, 0.3);
  wall(8.2, 13.3, lights(1.3, 0.62, 9.55, 12.3)); triple(p, 9.55, 12.3, 1.3, 0.62, 0, 0.12); p.box('#978c72', C - 1.75, C + 1.75, 12.92, 13.42, 0, 0.1); p.detail(0.06, () => { for (const u of [-1, -0.5, 0, 0.5, 1]) rosette(p, GILT, C + u * 1.3, 13.17, 0.1, 0.13); });
  for (const s of [[0.12, 2.42], [6.42, 8.56]] as Pt[]) { box(p, STONE, s, 8.24, 8.75, 0, 0.92, true); box(p, '#adaba4', [s[0] + 0.08, s[1] - 0.08], 8.75, 10.2, 0, 0.8); box(p, STONE, s, 10.2, 10.32, 0, 0.88, true); box(p, STONE, [s[0] - 0.05, s[1] + 0.05], 10.32, 10.44, 0, 0.96, true); }
  p.balustrade(T, 2.42, 6.42, 8.26, 0.95, 0.52, 0.3, 0.24);
  // second storey: rosettes in a panel, three lights; the columns before both
  wall(13.3, 18.0, lights(1.3, 0.62, 14.85, 16.95)); triple(p, 14.85, 16.95, 1.3, 0.62, 0, 0.12); p.box(T, C - 1.75, C + 1.75, 13.75, 14.55, 0, 0.09); p.detail(0.08, () => { for (const u of [-1.35, -0.46, 0, 0.46, 1.35]) { p.box(W, C + u - 0.21, C + u + 0.21, 13.92, 14.38, 0.09, 0.11); rosette(p, T, C + u, 14.15, 0.11, 0.16); } });
  for (const x of [0.7, 1.84, 7.0, 8.0]) {
    const r = 0.31, z = 0.48, y0 = 10.44, y1 = 17.3; p.curve(() => p.lathe(PALE, [[r * 1.3, y0], [r * 1.4, y0 + 0.05], [r * 1.36, y0 + 0.12], [r * 1.12, y0 + 0.17], [r * 1.22, y0 + 0.25], [r * 1.04, y0 + 0.32], [r, y0 + 0.4], [r, y0 + 2.6], [r * 0.95, y0 + 4.6], [r * 0.86, y1 - 0.42], [r * 0.95, y1 - 0.4], [r * 0.95, y1 - 0.34], [r * 0.88, y1 - 0.32], [r * 1.05, y1 - 0.16]], x, z, 18));
    p.box(PALE, x - r * 1.35, x + r * 1.35, y0 - 0.02, y0 + 0.04, z - r * 1.35, z + r * 1.35, true); for (const s of [-1, 1]) for (const u of [z - 0.24, z + 0.16]) p.arc(PALE, x + s * r * 1.02, y1 - 0.24, 0.04, 0.15, u, u + 0.1, 0, Math.PI * 2, 10); p.box(PALE, x - r * 1.0, x + r * 1.0, y1 - 0.24, y1 - 0.1, z - 0.24, z + 0.24); p.box(PALE, x - r * 1.36, x + r * 1.36, y1 - 0.1, y1, z - r * 1.3, z + r * 1.3, true);
    p.box(W, x - 0.3, x + 0.3, 10.44, 17.3, 0, 0.08);
  }
  // the entablature over them stands out as far
  p.box(T, 0.2, L - 0.2, 17.3, 17.72, 0, 0.82, true); p.run([[0.2, 0], [0.2, 0.82], [L - 0.2, 0.82], [L - 0.2, 0]], [[0, 17.72], [0.06, 17.74], [0.06, 17.98], [0.14, 18.04], [0.2, 18.16], [0.42, 18.24], [0.46, 18.42], [0, 18.52]], T); p.up(T, [0.2, 18.5, 0], [L - 0.2, 18.5, 0], [L - 0.2, 18.5, 0.82]); p.up(T, [0.2, 18.5, 0], [L - 0.2, 18.5, 0.82], [0.2, 18.5, 0.82]);
  p.detail(0.08, () => { for (let x = 0.3; x < L - 0.3; x += 0.2) p.box(T, x, x + 0.11, 17.86, 17.98, 0.88, 0.95); });
  // third and fourth storey: pairs of flat strips, a low rail with children at its ends
  wall(18.0, 22.0, lights(1.2, 0.56, 19.5, 21.1)); triple(p, 19.5, 21.1, 1.2, 0.56, 0, 0.16); wall(22.0, 26.2, lights(1.2, 0.56, 23.05, 24.5)); triple(p, 23.05, 24.5, 1.2, 0.56, 0, 0.14);
  p.balustrade(T, 2.55, 6.35, 18.5, 0.75, 0.55, 0.3, 0.2); putti(p, 1.3, 18.5, 0.42); putti(p, 7.5, 18.5, 0.42);
  p.box(T, C - 1.6, C + 1.6, 22.2, 22.72, 0, 0.1); p.detail(0.07, () => { for (let k = 0; k < 9; k++) rosette(p, T, C - 1.32 + k * 0.33, 22.46, 0.1, 0.12); });
  for (const x of [0.62, 1.72, 7.1, 8.12]) { p.box('#c0b9ab', x - 0.36, x + 0.36, 18.5, 25.1, 0, 0.12); p.box(T, x - 0.42, x + 0.42, 24.95, 25.1, 0, 0.2, true); }
  // block over the cornice
  p.box(PALE, 0.55, L - 0.55, 26.2, 27.5, -0.9, -0.1, true); p.box(PALE, 0.4, L - 0.4, 27.5, 27.7, -1.0, 0.1, true); p.prism(PALE, [[1.4, 27.7], [L - 1.4, 27.7], [C, 28.75]], -0.7, -0.05); p.box(T, 2.0, L - 2.0, 26.55, 27.2, -0.1, -0.06);
};

/** half columns beside the windows of the first storey */
const halfColumns = (xs: number[]): Draw => (p) => { for (const x of xs) for (const e of [-0.77, 0.77]) stamp(p, 'bg half column', x + e, 9.85, 0.08, (q) => { q.curve(() => q.lathe(T, [[0.13, 0], [0.13, 0.1], [0.1, 0.16], [0.095, 0.9], [0.08, 2.26]], 0, 0.04, 9)); q.box(T, -0.13, 0.13, 2.26, 2.34, 0, 0.17); q.box(T, -0.15, 0.15, 2.34, 2.46, 0, 0.2, true); }); };
for (const [k, s] of [S0, S1, S2].entries()) pieces[`bgHalf${k}`] = halfColumns(s.xs);

// ---------------------------------------------------------------- the ground floors
const show = (x: number, w: number, kind: Hole['kind'], enter = false, o: Partial<Hole> = {}): Hole => ({ x, w, lo: enter ? 0.04 : 0.55, hi: 3.1, is: 'shop', kind, m: BLACK, enter, deep: 0.25, ...o });
/** cream panels, a ledge at 4.3, small windows with black shutters over it */
const cream = (s: typeof S1, holes: Hole[]): Draw => all(ground(s.long, 4.2, holes, { wall: CREAM, foot: 0.35, footM: '#8d897d' }), (p) => {
  const list = s.xs.map((x): Win => ({ x, w: 0.92, lo: 5.05, hi: 6.95 })); p.wall(CREAM, 0, s.long, 4.2, 8.0, list, 0, 0.2); p.box(CREAM, 0, s.long, 4.2, 4.32, 0, 0.12, true); p.box(CREAM, 0, s.long, 4.32, 4.44, 0, 0.18, true);
  list.forEach((w, k) => { p.box(BLACK, w.x - 0.46, w.x + 0.46, w.lo, w.hi, -0.16, -0.12); if (k === 3) p.casement(w, -0.1, BLACK, 2, 1); else p.detail(0.05, () => { for (let y = w.lo + 0.06; y < w.hi - 0.05; y += 0.09) p.box('#27282a', w.x - 0.41, w.x + 0.41, y, y + 0.05, -0.12, -0.09); }); });
  p.detail(0.05, () => { for (let k = 0; k <= s.xs.length; k++) { const a = k ? s.xs[k - 1] + 0.75 : 0.15, b = k < s.xs.length ? s.xs[k] - 0.75 : s.long - 0.15; if (b - a > 0.3) p.box('#d0cabb', a, b, 4.7, 7.35, 0, 0.03); } });
});
pieces.bgLow0 = cream(S0, [show(2.4, 3.6, 'fashion'), show(6.9, 3.6, 'fashion', true), show(11.3, 3.4, 'gift'), { x: 14.7, w: 1.6, hi: 2.95, is: 'door', m: BROWN, leaves: 2, deep: 0.3 }, show(18.6, 3.8, 'home', true)]);
pieces.bgLow1 = all(cream(S1, [show(2.3, 3.4, 'cafe', false, { hi: 2.85 }), show(6.3, 3.0, 'cafe', true, { hi: 2.85 }), show(10.4, 3.4, 'cafe', false, { hi: 2.85 }), show(14.7, 3.2, 'cafe', false, { hi: 2.85 })]), (p) => { const x = 10.2, y = 3.52; p.curve(() => { for (const [k, m, z] of [[1, '#b98f35', 0.05], [0.93, '#a8201f', 0.09]] as Array<[number, Mat, number]>) { const n = 22; for (let i = 0; i < n; i++) { const [u, v] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2]; p.tri(m, [x, y, z], [x + Math.cos(u) * 0.86 * k, y + Math.sin(u) * 0.42 * k, z], [x + Math.cos(v) * 0.86 * k, y + Math.sin(v) * 0.42 * k, z]); p.quad(m, [x + Math.cos(u) * 0.86 * k, y + Math.sin(u) * 0.42 * k, 0], [x + Math.cos(v) * 0.86 * k, y + Math.sin(v) * 0.42 * k, 0], [x + Math.cos(v) * 0.86 * k, y + Math.sin(v) * 0.42 * k, z], [x + Math.cos(u) * 0.86 * k, y + Math.sin(u) * 0.42 * k, z], 0.8); } } }); p.text('#e3c56a', 'TARDI\'S', x, y - 0.14, 0.28, 0.09, 0.02, 6.4, true); });
/** sheets of greenish glass over two storeys in thin steel */
pieces.bgLow2 = (p) => {
  const n = 7, a = 0.5, b = S2.long - 2.9, w = (b - a) / n, STEEL = 'metal#7d8c88'; p.wall(CREAM, 0, S2.long, 0, 8.0, [{ x: (a + b) / 2, w: b - a, lo: 0.25, hi: 7.3 }, { x: S2.long - 1.45, w: 1.5, lo: 0, hi: 3.1 }], 0, 0.4); p.box('#8d897d', 0, a, 0, 0.35, 0, 0.06); p.box('#6f716d', a, b, 0, 0.25, -0.3, 0.05, true);
  for (let k = 0; k < n; k++) { const [u, v] = [a + k * w, a + (k + 1) * w], unit: [number, number] = [k < 4 ? a : a + 4 * w, k < 4 ? a + 4 * w : b], kind = k < 4 ? 'fashion' : 'home'; p.shop(kind, u + 0.03, v - 0.03, 0.25, 3.75, -0.2, { frame: STEEL, unit, seed: 0.3, door: k === 2 || k === 5 }); p.shop(kind, u + 0.03, v - 0.03, 3.9, 7.3, -0.2, { frame: STEEL, unit, seed: 0.6 }); p.box(STEEL, u - 0.03, u + 0.03, 0.25, 7.3, -0.22, -0.08); }
  p.box(STEEL, b - 0.03, b + 0.03, 0.25, 7.3, -0.22, -0.08); p.box('#8fa19a', a, b, 3.72, 3.92, -0.22, -0.12); p.box(CREAM, 0.1, S2.long, 7.4, 7.6, 0, 0.1, true);
  const x = S2.long - 1.45; p.flat(BROWN, x - 0.75, x + 0.75, 0.04, 2.5, -0.35, 0.86); p.box(BROWN, x - 0.04, x + 0.04, 0.04, 2.5, -0.35, -0.29); p.box(BROWN, x - 0.75, x + 0.75, 2.5, 2.62, -0.35, -0.25, true);
  p.box('#8a877f', x - 0.75, x + 0.75, 0, 0.065, -0.37, 0.025);
  for (const side of [-1, 1]) {
    const c = x + side * 0.093;
    p.box('metal#735334', c - 0.029, c + 0.029, 0.95, 1.23, -0.35, -0.325);
    p.box('metal#9f7c47', c - 0.016, c + 0.016, 1.05, 1.09, -0.325, -0.240);
    p.box('metal#bd9858', c - 0.055, c + 0.055, 1.05, 1.09, -0.240, -0.215);
  }
  p.pane({ x, w: 1.46, lo: 2.62, hi: 3.08 }, -0.35, BROWN, 2, 1, 0.06); for (const s of [-1, 1]) for (const [y0, y1] of [[0.25, 1.0], [1.15, 2.35]]) p.box(BROWN, x + s * 0.4 - 0.26, x + s * 0.4 + 0.26, y0, y1, -0.35, -0.31);
};

const AWAY = Object.fromEntries([1, 2, 3, 4].map((k) => [k, { y: [-1, -0.9] as [number, number], at: [] as number[] }]));
const GENERALI: FrontPlan = {
  house: 'w107225026', photos: ['commons:Bauernm 2.jpg'], shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6, 7], top: 26.2, wall: W, trim: T, sashes: WHITE, rough: W,
  lines: [{ edges: [0], at: S0.at }, { edges: [1], at: S1.at }, { edges: [2, 3, 4, 5, 6], at: P.at, rows: AWAY }, { edges: [7], at: S2.at }],
  rows: [
    NONE, { y: [7.6, 13.9], w: 1.3, lo: 9.85, hi: 12.3, frame: 0.2, head: 'gable', frieze: 0.34, rise: 0.55, out: 0.42, sill: true, apron: 'balusters', sash: [2, 2] },
    { y: [13.9, 18.1], w: 1.25, lo: 14.95, hi: 16.95, frame: 0.2, posts: 'pilasters', head: 'slab', frieze: 0.3, out: 0.3, sill: true, sash: [2, 2] },
    { y: [18.1, 22.3], w: 1.2, lo: 19.3, hi: 21.05, frame: 0.2, head: 'segment', frieze: 0.24, rise: 0.36, out: 0.34, sill: true, sash: [2, 2] }, { y: [22.3, 26.2], w: 1.15, lo: 22.95, hi: 24.4, frame: 0.18, head: 'key', sill: true, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [7.75, 8.25], d: 0.3, line: [0, 1, 3] }, { is: 'belt', y: [17.95, 18.5], d: 0.4, teeth: true, line: [0, 1, 3] }, { is: 'cornice', y: [25.1, 26.2], d: 0.8, under: 'corbels', step: 0.72, roof: CAP },
    S0.put('bgLow0'), S1.put('bgLow1'), P.put('bgPortal'), S2.put('bgLow2'), S0.put('bgHalf0'), S1.put('bgHalf1'), S2.put('bgHalf2'),
  ],
};
export const fronts: FrontPlan[] = [GENERALI];
