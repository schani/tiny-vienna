import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { jamb } from './biberTrim';
import { letters, type Hole } from './herrengassePieces';
import type { Win } from './biberWall';
import { house } from './viertelKit';

/** Jakobergasse 4 / An der Hülben 2: yellow house of the 1890s; two hewn storeys with wide arched gates, half columns over two storeys on scrolls, broken gables with shields over arched windows, stone and iron balconies between them, round bay on a ring of fluted stone with a lion's head at the corner with a curved gable on top. After photographs, which show the southern end and the corner best; the middle of both sides is partly inferred. See photos.md. */

const Y: Mat = '#b0a479', T: Mat = '#b8ac86', T2: Mat = '#a0946e', J: Mat = '#736a4e', SASH: Mat = 'sash#d8d6cd', PL: Mat = '#53534f', LEAD: Mat = 'metal#6a6c69', IRON: Mat = 'iron#2b2d2e', GREY: Mat = '#6c6d6b', DARK: Mat = '#25282a', TILE: Mat = '#8d4a3a';
const LA = 19.81, LB = 24.91, TOP = 25.3;
const CORN = 13.05, ENT = 21.35;
const curtain = (p: Part, o: Win, z: number, k: number): void => { const h = o.w / 2 - 0.07, u = [0.1, 0.17, 0.08, 0.2][k % 4], t = o.arch ? o.hi - o.w / 2 : o.hi - 0.07; if (k % 5 > 2) return; for (const s of [-1, 1]) p.box('#cbc6b8', o.x + s * h - (s > 0 ? u : 0), o.x + s * h + (s > 0 ? 0 : u), o.lo + 0.07, t, z, z + 0.01); };
/** small console far above the eye: two blocks and a slanting face instead of a scroll */
const nub = (q: Part, m: Mat, x: number, y0: number, y1: number, z: number, d: number, w: number): void => { const h = w / 2, y = y0 + (y1 - y0) * 0.62; q.box(m, x - h, x + h, y, y1, z, z + d, true); q.quad(m, [x - h, y0, z + d * 0.25], [x + h, y0, z + d * 0.25], [x + h, y, z + d * 0.85], [x - h, y, z + d * 0.85]); for (const s of [-1, 1]) { const e = x + s * h, a: V3 = [e, y0, z], b: V3 = [e, y0, z + d * 0.25], c: V3 = [e, y, z + d * 0.85], f: V3 = [e, y, z]; if (s > 0) q.quad(m, b, a, f, c, 0.85); else q.quad(m, a, b, c, f, 0.85); } };
const sash = (p: Part, o: Win, k: number, z = -0.22): void => { p.casement(o, z, SASH, 2, 0); curtain(p, o, z + 0.012, k); };
/** cornice along a line in plan */
const over = (q: Part, p: Pt2[], prof: Array<[Pt2[], Mat]>): void => { for (const [a, m] of prof) q.run(p, a, m); };
const MAIN: Array<[Pt2[], Mat]> = [[[[0, 12.72], [0.08, 12.75], [0.1, 12.88], [0.22, 12.95], [0.24, 13.02], [0.36, 13.08], [0.38, 13.2]], T], [[[0.4, 13.19], [0.4, 13.23], [0, 13.3]], LEAD]];
const UPPER: Array<[Pt2[], Mat]> = [[[[0, 20.62], [0.05, 20.64], [0.05, 20.78], [0.09, 20.8], [0.09, 20.92]], T], [[[0, 21.3], [0.09, 21.32], [0.12, 21.42]], T], [[[0.12, 21.58], [0.3, 21.6], [0.32, 21.72], [0.42, 21.8], [0.43, 21.92]], T], [[[0.46, 21.91], [0.46, 21.95], [0, 22.02]], LEAD]];
const EAVE: Array<[Pt2[], Mat]> = [[[[0, 24.28], [0.05, 24.3], [0.06, 24.4]], T], [[[0, 24.78], [0.5, 24.8], [0.52, 24.92], [0.62, 25.0], [0.64, 25.14]], T], [[[0.67, 25.13], [0.68, 25.2], [0, 25.45]], LEAD]];
const CORNICE: Pt2[] = [[0, 8.3], [0.07, 8.32], [0.1, 8.44], [0.2, 8.5], [0.22, 8.58], [0.3, 8.62], [0.31, 8.74]], LEADS: Pt2[] = [[0.33, 8.73], [0.33, 8.77], [0, 8.85]];
/** hewn courses of the two lower storeys, windows of the mezzanine */
const lower = (q: Part, L: number, gates: Array<[number, number]>, xs: number[], from: number, to: number): void => {
  const v = xs.map((x): Win => ({ x, w: 0.98, lo: 5.85, hi: 7.75 })), arcs = gates.map(([x, w]): Win => ({ x, w, lo: -1, hi: 4.15 })), G = 4.75; const cut = (y: number, x: number, w: number): number => { const e = w / 2, t = Math.abs(x) / e; return t >= 1 ? 0 : 3.0 + 1.15 * Math.sqrt(1 - t ** 2.4) - y; };
  // wall round the flat arches
  const ends = [0, ...gates.flatMap(([x, w]) => [x - w / 2, x + w / 2]), L]; for (let i = 0; i < ends.length; i += 2) q.flat(Y, ends[i], ends[i + 1], -0.9, G, 0); for (const [x, w] of gates) { const n = 14; for (let k = 0; k < n; k++) { const [a, b] = [k, k + 1].map((i) => -w / 2 * Math.cos((i * Math.PI) / n)), [ya, yb] = [a, b].map((u) => Math.max(3.0, 3.0 + Math.max(0, cut(3.0, u, w)))); q.quad(Y, [x + a, ya, 0], [x + b, yb, 0], [x + b, G, 0], [x + a, G, 0]); q.quad(T, [x + a, ya, -0.55], [x + b, yb, -0.55], [x + b, yb, 0.05], [x + a, ya, 0.05]); q.quad(T, [x + a, ya, 0.05], [x + b, yb, 0.05], [x + b * 1.06, yb + 0.1, 0.05], [x + a * 1.06, ya + 0.1, 0.05]); }
    for (const s of [-1, 1]) q.quad(Y, ...(s < 0 ? [[x - w / 2, -0.9, 0], [x - w / 2, -0.9, -0.55], [x - w / 2, 3.0, -0.55], [x - w / 2, 3.0, 0]] : [[x + w / 2, -0.9, -0.55], [x + w / 2, -0.9, 0], [x + w / 2, 3.0, 0], [x + w / 2, 3.0, -0.55]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]);
    // wedge stones
    q.detail(0.03, () => { for (let k = -4; k <= 4; k++) { const u = (k * w) / 11, y = 3.0 + cut(3.0, u, w) + 0.12, e = u * 1.28; q.limb(J, [x + u * 1.02, y, 0.012], [x + e, 4.72, 0.012], 0.014, 0.014, 4); } }); }
  q.wall(Y, 0, L, G, 8.5, v, 0, 0.24); const pad = arcs.map((o) => ({ ...o, w: o.w * 1.12 })), wide = v.map((o) => ({ ...o, w: o.w + 0.34, lo: o.lo - 0.42 })); q.courses(J, 0, L, 0.95, G, 0, 0.01, 0.475, pad, 0, 0); q.courses(J, 0, L, 5.32, 8.2, 0, 0.01, 0.48, wide, 0, 0); q.courses(Y, 0, L, 0.95, G, 0, 0.045, 0.475, pad, 0, 0.045); q.courses(Y, 0, L, 5.32, 8.2, 0, 0.045, 0.48, wide, 0, 0.045); q.box(Y, 0, L, G, 5.29, 0, 0.05, true);
  { let a = 0; for (const o of [...arcs.map((g) => [g.x - g.w / 2, g.x + g.w / 2]), [L, L]]) { if (o[0] > a) { q.box(PL, a, o[0], -0.9, 0.9, -0.05, 0.075, true); q.box(PL, a, o[0], 0.78, 0.92, 0, 0.1, true); } a = o[1]; } }
  for (const [k, o] of v.entries()) { sash(q, o, k * 3 + 1, -0.22); const h = o.w / 2; for (const s of [-1, 1]) q.box(T2, o.x + s * (h + 0.07) - 0.07, o.x + s * (h + 0.07) + 0.07, o.lo, o.hi + 0.1, -0.05, 0.02); q.box(T, o.x - h - 0.16, o.x + h + 0.16, o.lo - 0.1, o.lo, -0.2, 0.14, true); q.box(Y, o.x - h - 0.12, o.x + h + 0.12, o.lo - 0.42, o.lo - 0.1, 0, 0.055); if (o.x > from && o.x < to) nub(q, T, o.x, 7.86, 8.24, 0.02, 0.14, 0.2); }
  over(q, [[from, 0], [to, 0]], [[[[0, 8.02], [0.05, 8.04], [0.06, 8.2]], T], [CORNICE, T], [LEADS, LEAD]]);
  // towards the corner the cornice sweeps up into the one of the bay
  const s = from > 0 ? -1 : 1, x0 = s > 0 ? to : from, n = 9, rise = (k: number): number => { const t = k / n; return 0.55 * t * t * (3 - 2 * t); };
  for (let k = 0; k < n; k++) for (const [prof, m] of [[CORNICE, T], [LEADS, LEAD]] as Array<[Pt2[], Mat]>) for (let j = 0; j + 1 < prof.length; j++) { const [l, r] = s > 0 ? [k, k + 1] : [k + 1, k], at = (i: number, [z, y]: Pt2): [number, number, number] => [x0 + s * i * 0.088, y + rise(i), z]; q.quad(m, at(l, prof[j]), at(r, prof[j]), at(r, prof[j + 1]), at(l, prof[j + 1])); }
};
const shield = (q: Part, x: number, y: number, z: number, s: number): void => { q.ball(T, [x, y, z], [0.17 * s, 0.24 * s, 0.09], 6); q.detail(0.05, () => { q.arc(T2, x, y, 0.19 * s, 0.25 * s, z - 0.05, z + 0.05, 0, Math.PI * 2, 9); for (const e of [-1, 1]) { q.arc(T, x + e * 0.27 * s, y + 0.18 * s, 0, 0.11 * s, z - 0.05, z + 0.06, 0, Math.PI * 2, 5); q.arc(T, x + e * 0.24 * s, y - 0.2 * s, 0, 0.1 * s, z - 0.05, z + 0.06, 0, Math.PI * 2, 5); q.limb(T2, [x + e * 0.2 * s, y - 0.28 * s, z], [x + e * 0.52 * s, y - 0.36 * s, z - 0.04], 0.05 * s, 0.025 * s, 5); } q.ball(T2, [x, y + 0.3 * s, z], [0.1 * s, 0.07 * s, 0.07], 6); }); };
const flourish = (q: Part, x: number, y: number, w: number): void => q.detail(0.05, () => { q.ball(T, [x, y + 0.05, 0.05], [0.1, 0.11, 0.07], 6); for (const s of [-1, 1]) { q.limb(T, [x + s * 0.09, y + 0.04, 0.05], [x + s * w * 0.32, y + 0.12, 0.04], 0.045, 0.035, 5); q.arc(T, x + s * w * 0.36, y + 0.05, 0, 0.08, 0, 0.08, 0, Math.PI * 2, 7); } });
/** arched window of the third storey with its frame, shield and broken gable */
const arched = (q: Part, x: number, w: number, k: number, door = false): void => {
  const o: Win = { x, w, lo: door ? 13.35 : 13.98, hi: 16.05, arch: true }, h = w / 2, sp = o.hi - h; sash(q, o, k); q.arc(T, x, sp, h, h + 0.16, 0, 0.07, 0, Math.PI, 11); q.detail(0.05, () => q.arc(T2, x, sp, h + 0.1, h + 0.17, 0.07, 0.11, 0, Math.PI, 11)); for (const s of [-1, 1]) { q.box(T, x + s * (h + 0.08) - 0.08, x + s * (h + 0.08) + 0.08, o.lo, sp, 0, 0.07); q.ball(T2, [x + s * (h + 0.2), sp - 0.25, 0.06], [0.05, 0.14, 0.05], 5); bracket(q, T, x + s * (h + 0.3), 16.2, 16.85, 0.02, 0.26, 0.17); q.limb(T2, [x + s * (h + 0.26), 16.2, 0.05], [x + s * (h + 0.2), 15.5, 0.04], 0.05, 0.02, 5); }
  const e = h + 0.46, y = 16.86; for (const s of [-1, 1]) { const [a, b] = [x + s * e, x + s * (e - 0.42)], p: Pt2[] = [[a, y], [b, y], [b, y + 0.16], [a, y + 0.16]]; q.prism(T, s < 0 ? p : [...p].reverse(), 0, 0.36); const g: Pt2[] = [[a - s * 0.02, y + 0.14], [x, y + 0.82], [x, y + 1.0], [a + s * 0.03, y + 0.3]]; q.prism(T, s < 0 ? g : [...g].reverse(), 0, 0.38); const r: Pt2[] = [[a + s * 0.04, y + 0.3], [x, y + 1.0], [x, y + 1.03], [a + s * 0.04, y + 0.33]]; q.prism(LEAD, s < 0 ? r : [...r].reverse(), 0, 0.41); }
  q.prism(T2, [[x - e + 0.35, y + 0.2], [x + e - 0.35, y + 0.2], [x, y + 0.8]], 0, 0.05); shield(q, x, 16.72, 0.16, 1.15);
};
const column = (q: Part, x: number, z = 0.1): void => {
  const r = 0.3; q.box(Y, x - 0.42, x + 0.42, 13.28, 14.5, 0, z + 0.36, true); q.box(T, x - 0.48, x + 0.48, 14.42, 14.56, 0, z + 0.42, true); q.box(T, x - 0.48, x + 0.48, 13.28, 13.42, 0, z + 0.42, true); q.lathe(T, [[r * 1.36, 14.56], [r * 1.36, 14.66], [r * 1.15, 14.72], [r * 1.2, 14.8], [r, 14.86], [r, 16.6], [r * 0.86, 19.55], [r * 0.95, 19.6], [r * 0.88, 19.66], [r * 0.95, 19.9], [r * 1.35, 20.22]], x, z, 9, -0.25, Math.PI + 0.25); q.box(T, x - 0.44, x + 0.44, 20.22, 20.34, 0, z + 0.42, true);
  q.detail(0.05, () => { for (const [y, n, rr, s] of [[19.8, 4, 0.3, 0.09], [20.04, 3, 0.36, 0.11]]) for (let k = 0; k < n; k++) { const a = ((k + 0.5) / n) * Math.PI; q.ball(T2, [x + Math.cos(a) * rr, y, z + Math.sin(a) * rr], [s, s * 1.2, s], 4); } for (const s of [-1, 1]) q.arc(T, x + s * 0.34, 20.12, 0, 0.12, z + 0.1, z + 0.38, 0, Math.PI * 2, 8); });
  q.box(T, x - 0.36, x + 0.36, 20.34, 21.6, 0, z + 0.2, true); q.detail(0.04, () => { for (let k = -2; k <= 2; k++) q.box(T2, x + k * 0.12 - 0.03, x + k * 0.12 + 0.03, 20.95, 21.28, z + 0.2, z + 0.225); });
  // scrolls that carry it, scroll of the attic over it
  bracket(q, T, x, 11.6, 12.74, 0.02, 0.42, 0.62); q.detail(0.05, () => { for (const s of [-1, 1]) { q.arc(T2, x + s * 0.32, 12.45, 0, 0.17, 0.1, 0.4, 0, Math.PI * 2, 9); q.arc(T2, x + s * 0.32, 11.85, 0, 0.11, 0.05, 0.22, 0, Math.PI * 2, 8); } });
  q.box(T, x - 0.33, x + 0.33, 22.0, 22.3, 0, 0.3, true); q.prism(T, [[x - 0.3, 22.3], [x + 0.3, 22.3], [x + 0.21, 23.2], [x + 0.26, 24.05], [x - 0.26, 24.05], [x - 0.21, 23.2]], 0, 0.14); q.detail(0.05, () => { for (const s of [-1, 1]) q.limb(T2, [x + s * 0.1, 22.4, 0.14], [x + s * 0.09, 23.9, 0.14], 0.03, 0.03, 4); q.limb(T, [x - 0.3, 24.05, 0.14], [x + 0.3, 24.05, 0.14], 0.12, 0.12, 8); });
};
/** plan of the cornices: they step forward over the columns */
const steps = (L: number, cols: number[], d: number, h: number, from = 0, to = L): Pt2[] => [[from, 0], ...cols.flatMap((x): Pt2[] => [[x - h, 0], [x - h, d], [x + h, d], [x + h, 0]]), [to, 0]].filter(([x]) => x >= from && x <= to) as Pt2[];
const scrolled = (q: Part, x0: number, x1: number, y: number, h: number, z: number): void => { for (const [v, r] of [[y + 0.05, 0.014], [y + h, 0.022]]) q.limb(IRON, [x0, v, z], [x1, v, z], r, r, 6); q.detail(0.04, () => { const n = Math.max(1, Math.round((x1 - x0) / 0.42)), u = (x1 - x0) / n; for (let k = 0; k < n; k++) { const c = x0 + (k + 0.5) * u; q.arc(IRON, c - u * 0.18, y + h * 0.62, 0.075, 0.095, z - 0.008, z + 0.008, 0, Math.PI * 2, 9); q.arc(IRON, c + u * 0.18, y + h * 0.36, 0.075, 0.095, z - 0.008, z + 0.008, 0, Math.PI * 2, 9); q.limb(IRON, [c - u * 0.4, y + 0.05, z], [c + u * 0.4, y + h, z], 0.01, 0.01, 4); } for (let k = 0; k <= n; k++) q.limb(IRON, [x0 + k * u, y + 0.05, z], [x0 + k * u, y + h, z], 0.011, 0.011, 4); }); };
/** upper storeys of one side: pairs of windows between columns, balconies in the parts between them */
const upper = (q: Part, L: number, pairs: Pt2[], mids: Pt2[], cols: number[], from: number, to: number): void => {
  const P = pairs.flat(), M = mids.flat(), all = [...P, ...M].sort((a, b) => a - b), W1 = 1.04, w2 = all.map((x): Win => ({ x, w: W1, lo: 9.72, hi: 11.75 })), w3 = all.map((x): Win => ({ x, w: 1.06, lo: M.includes(x) ? 13.35 : 13.98, hi: 16.05, arch: true })), w4 = all.map((x): Win => ({ x, w: 1.02, lo: M.includes(x) ? 17.75 : 18.2, hi: 20.05 })), w5 = all.map((x): Win => ({ x, w: 0.96, lo: 22.45, hi: 23.85 }));
  for (const [y0, y1, w] of [[8.5, CORN, w2], [CORN, 17.6, w3], [17.6, ENT, w4], [ENT, TOP, w5]] as Array<[number, number, Win[]]>) q.wall(Y, 0, L, y0, y1, w, 0, 0.24); q.courses(Y, from, to, 8.95, 12.55, 0, 0.03, 0.5, w2.map((o) => ({ ...o, w: o.w + 0.4, lo: o.lo - 0.55, hi: o.hi + 0.32 })), 0, 0.03);
  for (const [k, o] of w2.entries()) { sash(q, o, k + 1); const h = o.w / 2; jamb(q, T, o.x, h, o.lo, o.hi, 0.17, 0.06); q.box(T, o.x - h - 0.26, o.x + h + 0.26, o.hi + 0.1, o.hi + 0.24, 0, 0.09); nub(q, T, o.x, o.hi - 0.02, o.hi + 0.34, 0.05, 0.13, 0.17); q.box(T, o.x - h - 0.24, o.x + h + 0.24, o.lo - 0.12, o.lo, -0.2, 0.18, true); q.box(Y, o.x - h - 0.14, o.x + h + 0.14, o.lo - 0.52, o.lo - 0.12, 0, 0.05); for (const s of [-1, 1]) nub(q, T, o.x + s * (h + 0.1), o.lo - 0.5, o.lo - 0.12, 0.02, 0.14, 0.13); if (M.includes(o.x)) { q.box(T, o.x - h - 0.4, o.x + h + 0.4, 12.16, 12.28, 0, 0.34, true); q.box(LEAD, o.x - h - 0.42, o.x + h + 0.42, 12.28, 12.31, 0, 0.36); for (const s of [-1, 1]) nub(q, T, o.x + s * (h + 0.26), 11.72, 12.16, 0.02, 0.27, 0.14); } }
  for (const [k, x] of all.entries()) { const mid = M.includes(x); arched(q, x, 1.06, k + 2, mid); if (!mid) { q.box(T, x - 0.74, x + 0.74, 13.82, 13.96, 0, 0.3, true); q.box(T, x - 0.72, x + 0.72, 13.28, 13.4, 0, 0.26, true); q.box(J, x - 0.6, x + 0.6, 13.4, 13.82, 0, 0.01); for (let i = 0; i < 5; i++) q.lathe(T, [[0.045, 13.4], [0.085, 13.52], [0.08, 13.62], [0.04, 13.74], [0.06, 13.82]], x - 0.48 + i * 0.24, 0.14, 5); for (const s of [-1, 1]) q.box(T, x + s * 0.67 - 0.07, x + s * 0.67 + 0.07, 13.4, 13.82, 0, 0.24); } }
  for (const [k, o] of w4.entries()) { sash(q, o, k * 2 + 1); const h = o.w / 2; jamb(q, T, o.x, h, o.lo, o.hi, 0.17, 0.06); flourish(q, o.x, o.hi + 0.24, o.w); if (!M.includes(o.x)) q.box(T, o.x - h - 0.26, o.x + h + 0.26, o.lo - 0.13, o.lo, -0.2, 0.2, true); }
  for (const [k, o] of w5.entries()) { sash(q, o, k + 3); const h = o.w / 2; jamb(q, T, o.x, h, o.lo, o.hi, 0.15, 0.06); flourish(q, o.x, o.hi + 0.2, o.w); }
  // flat pillars between the windows of a pair
  for (const [a, b] of pairs) { const c = (a + b) / 2, w = 0.36; q.box(T, c - w, c + w, 13.28, 14.5, 0, 0.2, true); q.box(T, c - w - 0.05, c + w + 0.05, 14.42, 14.55, 0, 0.25, true); q.box(Y, c - w + 0.05, c + w - 0.05, 14.55, 19.7, 0, 0.12); shield(q, c, 20.0, 0.14, 0.95); q.box(T, c - w, c + w, 20.3, 20.42, 0, 0.18, true); q.box(T, c - 0.3, c + 0.3, 22.2, 24.1, 0, 0.06); q.detail(0.04, () => { for (let i = -1; i <= 1; i++) q.box(T2, c + i * 0.16 - 0.04, c + i * 0.16 + 0.04, 22.5, 23.7, 0.06, 0.08); }); }
  for (const x of cols) column(q, x);
  // balconies: stone parapet on the third storey, bent iron on the fourth
  for (const [a, b] of mids) {
    const l = a - 0.95, r = b + 0.95; for (const x of [a - 0.62, (a + b) / 2, b + 0.62]) bracket(q, T, x, 12.2, 13.05, 0.05, 0.85, 0.34); q.box(T, l, r, 13.05, 13.28, 0, 1.05, true); q.box(T, l - 0.05, r + 0.05, 13.2, 13.3, 0, 1.12, true); const posts = [l + 0.17, (a + b) / 2, r - 0.17]; for (const x of posts) { q.box(T, x - 0.17, x + 0.17, 13.3, 14.2, 0.74, 1.05, true); } for (let i = 0; i < 2; i++) q.balustrade(T, posts[i] + 0.17, posts[i + 1] - 0.17, 13.3, 0.86, 0.9, 0.24, 0.2); q.box(T, l - 0.03, r + 0.03, 14.12, 14.24, 0.7, 1.09, true); for (const x of [l + 0.1, r - 0.1]) q.box(T, x - 0.1, x + 0.1, 13.3, 14.16, 0, 0.78, true);
    for (const x of [a - 0.4, b + 0.4]) { bracket(q, T, x, 16.95, 17.62, 0.05, 0.6, 0.26); } q.box(T, l + 0.3, r - 0.3, 17.6, 17.76, 0, 0.8, true); scrolled(q, l + 0.34, r - 0.34, 17.76, 0.92, 0.76); for (const [x, s] of [[l + 0.34, -1], [r - 0.34, 1]]) q.on(s < 0 ? [x, 0] : [x, 0.76], s < 0 ? [x, 0.76] : [x, 0], (g, w) => scrolled(g, 0, w, 17.76, 0.92, 0));
  }
  over(q, steps(L, cols, 0.34, 0.56, from, to), MAIN); over(q, steps(L, cols, 0.26, 0.46, from, to), UPPER); q.detail(0.08, () => q.dentils(T2, from, to, 21.44, 21.58, 0, 0.24, 0.4, 0.21));
  over(q, [[from, 0], [to, 0]], EAVE); const n = Math.round((to - from) / 1.05); for (let k = 0; k <= n; k++) nub(q, T, from + 0.18 + (k * (to - from - 0.36)) / n, 24.4, 24.8, 0.02, 0.44, 0.2);
};
/** round bay on the corner: facets round C, angles in degrees from the direction of the side An der Hülben */
const RAD = 2.3, C: Pt2 = [20.05, -1.31], ANG = [145, 128, 106, 94, 83, 62, 54, 33, 22, 10, -12, -28], OPEN = [1, 4, 6, 9];
const at = (a: number, r = RAD): Pt2 => [C[0] + Math.cos((a * Math.PI) / 180) * r, C[1] + Math.sin((a * Math.PI) / 180) * r];
/** the wall below is rounded: arc round C2 between the two sides */
const C2: Pt2 = [19.81, -1.65], R2 = 1.65, TURN = 63;
const low = (a: number): Pt2 => [C2[0] + Math.cos((a * Math.PI) / 180) * R2, C2[1] + Math.sin((a * Math.PI) / 180) * R2];
const rounded = (q: Part): void => {
  const n = 9; for (let k = 0; k < n; k++) q.on(low(90 - (TURN * k) / n), low(90 - (TURN * (k + 1)) / n), (p, l) => { p.flat(Y, 0, l, -0.9, 9.1, 0); for (const [y0, y1, h] of [[0.95, 4.75, 0.475], [5.32, 7.72, 0.48]]) { p.courses(J, 0, l, y0, y1, 0, 0.01, h, [], 0, 0); p.courses(Y, -0.004, l + 0.004, y0, y1, 0, 0.045, h, [], 0, 0.045); } p.box(Y, -0.004, l + 0.004, 4.75, 5.29, 0, 0.05, true); p.box(PL, 0, l, -0.9, 0.9, -0.05, 0.075, true); p.box(PL, 0, l, 0.78, 0.92, 0, 0.1, true); });
};
/** distance from C to the wall below in the direction a */
const reach = (a: number): number => {
  const w = (a * Math.PI) / 180, d: Pt2 = [Math.cos(w), Math.sin(w)], e = ((90 - TURN) * Math.PI) / 180, m: Pt2 = [Math.cos(e), Math.sin(e)], t1 = d[1] > 0.01 ? -C[1] / d[1] : 99; if (C[0] + d[0] * t1 <= C2[0]) return Math.min(RAD, t1);
  const nd = m[0] * d[0] + m[1] * d[1], t2 = nd > 0.01 ? (R2 - m[0] * (C[0] - C2[0]) - m[1] * (C[1] - C2[1])) / nd : 99, g = [C[0] + d[0] * t2 - low(90 - TURN)[0], C[1] + d[1] * t2 - low(90 - TURN)[1]]; if (g[0] * m[1] - g[1] * m[0] > 0) return Math.min(RAD, t2);
  const f = [C[0] - C2[0], C[1] - C2[1]], b = f[0] * d[0] + f[1] * d[1]; return -b + Math.sqrt(Math.max(0, b * b - f[0] ** 2 - f[1] ** 2 + R2 ** 2));
};
/** point of the ring of stone under the bay: angle, turn of its profile (0 at the wall, 90 on the outside), height over the surface */
const skin = (a: number, u: number, up = 0): [number, number, number] => { const v = (u * Math.PI) / 180, w = reach(a), [x, z] = at(a, w + (2.24 - w) * Math.sin(v) + up * Math.sin(v)); return [x, 7.84 + 1.18 * (1 - Math.cos(v)) - up * Math.cos(v), z]; };
const ring8 = (q: Part): void => {
  const U = [0, 22, 44, 67, 90], patch = (m: Mat, a: number, b: number, ha: number, hb: number, us = U): void => { for (let j = 0; j + 1 < us.length; j++) q.quad(m, skin(a, us[j], ha), skin(b, us[j], hb), skin(b, us[j + 1], hb), skin(a, us[j + 1], ha)); };
  // round ribs with a sharp groove and a thin fillet between them, two smooth bands with a leaf
  const bands8: Pt2[] = [[126, 119], [-3, -10]], runs: Array<[number, number, number]> = [[145, 126, 5], [119, -3, 30], [-10, -29, 5]];
  for (const [a, b, n] of runs) for (let k = 0; k < n; k++) { const s = (a - b) / n, x = a - s * k, H = [0, 0.05, 0.068, 0.05, 0], F = [0.0, 0.18, 0.4, 0.62, 0.8]; for (let i = 0; i < 4; i++) patch(T, x - s * F[i], x - s * F[i + 1], H[i], H[i + 1]); patch(T2, x - s * 0.8, x - s * 0.86, 0, 0.02); patch(T2, x - s * 0.86, x - s * 0.94, 0.02, 0.02); patch(T2, x - s * 0.94, x - s, 0.02, 0); }
  for (const [a, b] of bands8) { patch(T, a, a, 0, 0.1); patch(T, a, b, 0.1, 0.1); patch(T, b, b, 0.1, 0); const c = (a + b) / 2; q.detail(0.05, () => { for (let k = -2; k <= 2; k++) q.limb(T2, skin(c, 52, 0.1), skin(c + k * 1.3, 84 - Math.abs(k) * 5, 0.13), 0.035, 0.05, 5); q.ball(T2, skin(c, 50, 0.12), [0.07, 0.06, 0.07], 6); for (let k = 0; k < 7; k++) { const x = a - ((k + 0.5) * (a - b)) / 7; q.limb(T2, skin(x, 14, 0.1), skin(x, 40, 0.1), 0.014, 0.014, 4); } }); }
};
/** lion's head with its skin spread to both sides, paws, scroll stone under it */
const lion = (q: Part): void => {
  const m = 58; q.on(at(m + 7, reach(m)), at(m - 7, reach(m)), (p, l) => { const c = l / 2; bracket(p, T, c, 7.16, 7.95, 0.02, 0.42, 0.36); p.detail(0.04, () => { for (let k = -1; k <= 1; k++) p.limb(T2, [c + k * 0.1, 7.38, 0.17], [c + k * 0.1, 7.72, 0.33], 0.028, 0.028, 5); }); });
  const n = 9, rows = 4; for (const s of [-1, 1]) {
    const f = (i: number, j: number): [number, number, number] => { const t = i / n, hi = 78 - 20 * Math.sin(t * Math.PI * 0.9) - 6 * t, lo = 8 + 9 * Math.sin(t * Math.PI * 2.1) ** 2 + 6 * t; return skin(m + s * (4 + 23 * t), lo + ((hi - lo) * j) / rows, 0.085 + (j === 0 || j === rows ? -0.02 : 0.045 * Math.sin(i * 2.3 + j * 1.9))); };
    for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const [a, b] = s > 0 ? [i + 1, i] : [i, i + 1]; q.quad(T, f(a, j), f(b, j), f(b, j + 1), f(a, j + 1)); }
    q.detail(0.04, () => { for (let k = 0; k < 4; k++) q.limb(T, skin(m + s * 24, 62, 0.1), skin(m + s * (28 + k * 0.5), 76 - k * 9, 0.14), 0.05, 0.028, 5); q.limb(T, skin(m + s * 26, 30, 0.1), skin(m + s * 28.5, 4, 0.08), 0.07, 0.03, 6); });
    { const c = skin(m + s * 6.5, 22, 0.1); q.ball(T, c, [0.12, 0.1, 0.12], 7); q.detail(0.04, () => { for (let k = -1.5; k < 2; k++) q.ball(T2, skin(m + s * 6.5 + k * 1.5, 12, 0.16), [0.035, 0.05, 0.045], 5); }); }
  }
  q.on(at(m + 10, 2.2), at(m - 10, 2.2), (p, l) => {
    const c = l / 2, y = 8.5; p.ball(T, [c, y, 0.06], [0.25, 0.3, 0.24], 10); p.ball(T, [c, y - 0.02, 0.26], [0.1, 0.17, 0.12], 8); p.ball(T, [c, y - 0.1, 0.32], [0.125, 0.085, 0.12], 8);
    p.detail(0.05, () => {
      p.ball(T2, [c, y - 0.055, 0.43], [0.055, 0.035, 0.03], 6); p.ball('#51463a', [c, y - 0.205, 0.3], [0.09, 0.05, 0.1], 7); p.ball(T, [c, y - 0.27, 0.29], [0.085, 0.045, 0.1], 7); for (const s of [-1, 1]) { p.ball(T, [c + s * 0.1, y + 0.11, 0.255], [0.085, 0.035, 0.06], 6); p.ball('#6d604c', [c + s * 0.095, y + 0.065, 0.268], [0.034, 0.02, 0.02], 5); p.ball(T, [c + s * 0.15, y - 0.04, 0.2], [0.08, 0.12, 0.08], 6); p.arc(T, c + s * 0.27, y + 0.22, 0.03, 0.085, 0.0, 0.12, 0, Math.PI * 2, 8); p.limb(T, [c + s * 0.05, y - 0.1, 0.42], [c + s * 0.11, y - 0.18, 0.36], 0.035, 0.03, 5); }
      // mane in locks, longer below
      for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2, d = 1 + 0.35 * Math.max(0, -Math.sin(a)), w = 0.06 * Math.sin(k * 2.7), x = Math.cos(a), v = Math.sin(a); if (Math.abs(a - Math.PI * 1.5) < 0.2) continue; p.limb(k % 2 ? T : T2, [c + x * 0.19, y + v * 0.23, 0.2], [c + x * 0.29 * d + w * v, y + v * 0.35 * d + w * x, 0.08], 0.065, 0.035, 5); }
      for (const s of [-1, 0, 1]) p.limb(T, [c + s * 0.05, y - 0.3, 0.26], [c + s * 0.09, y - 0.5, 0.14], 0.05, 0.02, 5);
    });
  });
};
const tower = (q: Part): void => {
  const ring = ANG.map((a) => at(a)), R: Array<[number, number, number, number]> = [[9.0, 13.05, 9.75, 11.8], [13.05, 17.6, 13.95, 16.1], [17.6, 21.35, 18.2, 20.05], [21.35, 25.2, 22.35, 23.95]];
  for (let i = 0; i + 1 < ring.length; i++) q.on(ring[i], ring[i + 1], (p, l) => { const open = OPEN.includes(i); for (const [r, [y0, y1, lo, hi]] of R.entries()) {
    const w = Math.min(0.98, l - 0.12), v: Win[] = open ? [{ x: l / 2, w, lo, hi, arch: r === 1 }] : []; p.wall(Y, 0, l, y0, y1, v, 0, 0.2); if (!r) p.courses(Y, -0.005, l + 0.005, 9.35, 12.5, 0, 0.03, 0.5, v.map((o) => ({ ...o, w: o.w + 0.1, lo: o.lo - 0.4, hi: o.hi + 0.2 })), 0, 0.03);
    for (const o of v) { sash(p, o, r + i, -0.18); if (r) p.box(T, 0.02, l - 0.02, lo - 0.12, lo, -0.18, 0.12, true); if (r === 1) { p.arc(T, l / 2, hi - w / 2, w / 2, w / 2 + 0.12, 0, 0.06, 0, Math.PI, 12); shield(p, l / 2, hi + 0.42, 0.14, 1.05); } else p.box(T, 0.03, l - 0.03, hi, hi + 0.13, 0, 0.06); if (r === 0) shield(p, l / 2, 12.3, 0.1, 0.8); if (r === 2) flourish(p, l / 2, hi + 0.2, w); }
    if (!open && r > 0 && (i === 2 || i === 8)) p.box(T, l * 0.12, l * 0.88, y0 + 0.4, y1 - 0.75, 0, 0.05); } });
  const run = (o: Array<[Pt2[], Mat]>): void => over(q, ring, o); run([[[[0, 9.0], [0.08, 9.02], [0.1, 9.14], [0.22, 9.2], [0.23, 9.3]], T], [[[0.25, 9.29], [0.25, 9.33], [0, 9.4]], LEAD]]); run(MAIN); run(UPPER); run([[[[0, 17.3], [0.08, 17.32], [0.1, 17.45], [0.2, 17.5], [0.21, 17.58]], T], [[[0.22, 17.57], [0.22, 17.6], [0, 17.66]], LEAD]]);
  // breasts under the lowest windows: one over the middle pair, one at each side, on small fluted scrolls
  for (const [a, b] of [[128, 106], [94, 22], [10, -12]]) { const n = Math.max(2, Math.round((a - b) / 9)); for (let k = 0; k < n; k++) q.on(at(a - ((a - b) * k) / n), at(a - ((a - b) * (k + 1)) / n), (p, l) => { p.box(Y, 0, l, 9.4, 9.62, 0, 0.06); p.box(T, -0.01, l + 0.01, 9.62, 9.72, -0.18, 0.17, true); p.box(LEAD, -0.01, l + 0.01, 9.72, 9.75, -0.18, 0.19); }); }
  for (const a of [126, 108, 91, 62, 54, 25, 8, -10]) q.on(at(a + 2), at(a - 2), (p, l) => { nub(p, T, l / 2, 9.3, 9.63, 0.05, 0.12, 0.13); });
  ring8(q); lion(q);
  // top: cornice that rises in a bow over the middle, shield, low dome of red tiles
  const bow = (a: number): number => Math.max(0, Math.cos(((a - 58) / 48) * (Math.PI / 2))) * (Math.abs(a - 58) < 48 ? 1.15 : 0), n = 26, A = Array.from({ length: n + 1 }, (_, k) => 145 - (173 * k) / n); for (let k = 0; k < n; k++) { const [a, b] = [A[k], A[k + 1]], [ya, yb] = [a, b].map((v) => 24.75 + bow(v)), P = (g: number, r: number, y: number): [number, number, number] => { const [x, z] = at(g, r); return [x, y, z]; }; q.quad(Y, P(a, 2.3, 24.7), P(b, 2.3, 24.7), P(b, 2.3, yb + 0.05), P(a, 2.3, ya + 0.05)); for (const [r0, d0, r1, d1, m] of [[2.32, 0, 2.6, 0.06, T], [2.6, 0.06, 2.62, 0.2, T], [2.62, 0.2, 2.8, 0.28, T], [2.8, 0.28, 2.81, 0.44, T], [2.84, 0.43, 2.84, 0.49, LEAD], [2.84, 0.49, 2.0, 0.66, LEAD]] as Array<[number, number, number, number, Mat]>) q.quad(m, P(a, r0, ya + d0), P(b, r0, yb + d0), P(b, r1, yb + d1), P(a, r1, ya + d1)); const D: Pt2[] = [[2.05, 25.35], [1.95, 26.3], [1.62, 27.1], [1.05, 27.7], [0.4, 28.0], [0.02, 28.05]]; for (let j = 0; j + 1 < D.length; j++) q.quad(TILE, P(a, D[j][0], D[j][1]), P(b, D[j][0], D[j][1]), P(b, D[j + 1][0], D[j + 1][1]), P(a, D[j + 1][0], D[j + 1][1])); }
  q.on(at(74, 2.31), at(42, 2.31), (p, l) => { shield(p, l / 2, 24.98, 0.1, 1.7); }); q.lathe(LEAD, [[0.16, 28.0], [0.1, 28.3], [0.15, 28.45], [0.04, 28.65], [0.02, 29.3], [0, 29.3]], C[0], C[1], 8);
};
const gate = (q: Part, x: number, w: number, kind: 0 | 1 | 2): void => {
  const h = w / 2, z = -0.5; if (kind === 0) { q.box('metal#777a7b', x - h, x + h, -0.6, 2.95, z - 0.08, z); q.detail(0.03, () => { for (let y = 0.1; y < 2.9; y += 0.11) q.box('#646768', x - h, x + h, y, y + 0.012, z, z + 0.008); }); q.box('metal#a2a4a3', x - h, x + h, 2.92, 3.02, z - 0.04, z + 0.08); q.box(DARK, x - h, x + h, 3.0, 4.3, z - 0.06, z - 0.02); }
  else if (kind === 1) { q.box('sash#4a3424', x - h, x + h, -0.6, 3.0, z - 0.08, z); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.9], [1.1, 2.75]]) { q.box('sash#5d4430', x + s * h * 0.5 - h * 0.36, x + s * h * 0.5 + h * 0.36, a, b, z, z + 0.03); } q.box('sash#4a3424', x - h, x + h, 2.94, 3.1, z - 0.02, z + 0.1, true); q.box('glass#33424a', x - h, x + h, 3.1, 4.3, z - 0.1, z - 0.05); q.detail(0.04, () => { for (let k = -3; k <= 3; k++) q.limb(IRON, [x + k * h * 0.27, 3.1, z - 0.02], [x + k * h * 0.27, 4.1, z - 0.02], 0.012, 0.012, 4); }); }
  else { q.box('metal#43403c', x - h, x + h, 2.92, 3.02, z - 0.02, z + 0.08, true); q.box('glass#33424a', x - h, x + h, 3.02, 4.3, z - 0.1, z - 0.05); }
  q.box('#8d8a82', x - h, x + h, -0.9, 0.05, -0.9, 0.08, true);
};
const HULB: Array<[number, number, 0 | 1 | 2]> = [[4.2, 3.2, 0], [9.7, 2.9, 0], [15.0, 2.9, 0]], JAK: Array<[number, number, 0 | 1 | 2]> = [[4.0, 2.4, 2], [8.3, 2.4, 1], [12.6, 2.4, 2], [16.9, 2.4, 2], [21.7, 2.4, 2]];
const holes = (l: Array<[number, number, number]>): Hole[] => l.map(([x, w, k]) => (k === 2 ? { x, w: w + 0.0, lo: 0.42, hi: 2.95, as: 'shop', kind: 'art', m: 'metal#43403c', cols: 2, ring: 0, deep: 0.52 } : { x, w, lo: -0.9, hi: 3.0, as: 'none', open: true, ring: 0 }) as Hole);
export const Gelbeck = house({
  key: 'gelbeck', house: 'context-236', photos: ['commons:An der Hülben 03.JPG', 'commons:An der Hülben 02.JPG', 'commons:Püttlingerhof Jakobergasse 4, Lion head 01.jpg', 'commons:Wien 01 Jakobergasse a.jpg', 'commons:Vue de la rue Jakobergasse (Vienne, août 2019).jpg', 'commons:Wien 01 An der Hülben a.jpg'], top: TOP, foot: 3.0, wall: Y, trim: T, base: Y, sashes: SASH, rows: [], members: [], ground: { foot: [0.01, 0.01, PL] },
  sides: [
    { edges: [14], L: LA, x: [], holes: holes(HULB), draw: (q) => { lower(q, LA, HULB.map(([x, w]) => [x, w]), [2.85, 5.28, 8.55, 10.85, 14.1, 16.5, 18.9], 0, 17.35); rounded(q); upper(q, LA, [[2.85, 5.28], [14.1, 16.5]], [[8.55, 10.85]], [1.2, 6.1, 13.0], 0, 18.2); for (const g of HULB) gate(q, ...g); tower(q); } },
    { edges: [15], L: 0.89, x: [], draw: (q, L) => { q.box(Y, -0.02, L + 0.02, -0.9, 25, -0.3, 0, true); } },
    { edges: [16], L: 0.88, x: [], draw: (q, L) => { q.box(Y, -0.02, L + 0.02, -0.9, 25, -0.3, 0, true); } },
    { edges: [17], L: LB, x: [], holes: holes(JAK), draw: (q) => {
      lower(q, LB, JAK.map(([x, w]) => [x, w]), [0.9, 3.4, 5.85, 9.5, 11.75, 15.35, 17.75, 21.05, 23.3], 2.5, LB); upper(q, LB, [[3.4, 5.85], [15.35, 17.75]], [[9.5, 11.75], [21.05, 23.3]], [2.1, 7.2, 14.1, 19.0], 0.9, LB); for (const g of JAK) gate(q, ...g);
      for (const [x, w, t] of [[12.6, 1.9, 'ATELIER DOWNTOWN'], [19.35, 1.35, 'KUNSTHANDWERK|LORE BITTMANN']] as Array<[number, number, string]>) { const l = t.split('|'), y = l.length > 1 ? 2.3 : 3.32; q.box('#e0ddd2', x - w / 2, x + w / 2, y - 0.16 * l.length, y + 0.14 * l.length, l.length > 1 ? 0.04 : -0.42, l.length > 1 ? 0.08 : -0.38, true); l.forEach((s, i) => letters(q, '#33302b', s, x, y - 0.01 + (l.length / 2 - 0.5 - i) * 0.24, 0.13, l.length > 1 ? 0.082 : -0.378, w * 0.88, 0.006, true)); }
    } },
  ],
});
