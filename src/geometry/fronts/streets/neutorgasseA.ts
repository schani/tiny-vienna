import type { FrontPlan, Pieces } from '../plan';
import { arch, arched, attic, axis, bay, between, G, joints, N3, quoins, rocks, rowsOf, vault, W } from './boersegasseG';
import { bluePlate } from './hohenstaufengassePieces';
import { type Hole } from './herrengassePieces';
import { roofed, base, placed, share } from './ringKit';
import { Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';

/** Neutorgasse 13, corner of Eßlinggasse: the other half of Börseplatz 3, built with it as its mirror image. The pieces stand on the plane z = 0 of their fronts, metres from the left end. */
export const S = 'neutor';
const T = W.trim, LE = 21.07, LN = 28.59, XE = [3.37, 6.22, 9.07, 11.92, 17.2], XN = [3.93, ...Array.from({ length: 7 }, (_, i) => 9.16 + i * 2.88)], K = '#5b6462';
/** the zero of this record lies lower than that of Börseplatz 3, but every ledge runs through both houses */
const UP = 0.858;
const up = <X>(r: X): X => (Array.isArray(r) ? r.map(up) : r && typeof r === 'object' ? Object.fromEntries(Object.entries(r).map(([k, v]) => [k, k === 'y' ? (v as number[]).map((n) => n + UP) : k === 'lo' || k === 'hi' ? (v as number) + UP : typeof v === 'object' && k !== 'sash' ? up(v) : v])) : r) as X;
const raise = (f: Pieces[string]): Pieces[string] => (p, a) => { const t = new Part(); f(t, a); p.add(t, 0, UP, 0); };
/** plinth below the zero, open at the door */
const deep = (q: Part, a: number, b: number): void => { q.box(T, a, b, -2, -0.38, -0.34, 0.16); };
const lamps = (q: Part, xs: readonly number[]): void => { for (const x of xs) q.lathe('#d8d8d4', [[0.09, 5.95], [0.1, 6.0], [0.1, 6.35], [0.05, 6.42]], x, 0.28, 8); };
const no13E = base([{ ...G, a: 0, b: LE, holes: XE.map((x) => arch(x, 1.3, 4.47)) }], (q) => {
  const A = XE.map((x) => [x, 0.65, 3.82] as const); rocks(q, LE, A, XE.map((x, i) => [x, i < 4 ? 0.79 : 1.12] as const)); for (const [x, r, y] of A) { vault(q, x, y, r); arched(q, x, 1.3, 4.47, -0.5, 'sash#4a3a30', K, 3.3); }
  for (const x of XE.slice(0, 4)) axis(q, x); between(q, LE, XE, 0.84); bay(q, XE[4], 3.9, LE - XE[4]); quoins(q, 0, 1); attic(q, XE); joints(q, LE, [...XE.slice(0, 4).map((x) => [x, 0.92] as const), [XE[4], 1.75]]);
  deep(q, 0, LE); bluePlate(q, 20.3, 4.42, 0.075, 'Eßlinggasse', undefined, 0.85); lamps(q, [19.7, 14.7]);
});
const no13N = base([{ ...G, a: 0, b: LN, holes: XN.map((x, i): Hole => (i === 4 ? { x, w: 1.3, lo: -0.62, hi: 4.47, arch: true, as: 'door', m: 'sash#4d3426', light: 'glass', ring: 0, deep: 0.42 } : arch(x, i ? 1.36 : 1.8, i ? 4.47 : 4.65))) }], (q) => {
  const D = XN[4], A = XN.map((x, i) => [x, i ? 0.68 : 0.9, i ? 3.79 : 3.75] as const).filter((_, i) => i !== 4);
  rocks(q, LN, A, XN.map((x, i) => [x, i ? 0.79 : 1.12] as const), [D - 1.32, D + 1.32]); for (const [x, r, y] of A) { vault(q, x, y, r); arched(q, x, r * 2, y + r, -0.5, 'sash#4a3a30', K, 3.3); }
  for (const x of XN.slice(1)) axis(q, x); between(q, LN, XN, 0.84); bay(q, XN[0], XN[0], 3.86); quoins(q, LN, -1); attic(q, XN); joints(q, LN, [[XN[0], 1.75], ...XN.slice(1).map((x) => [x, 0.92] as const)]);
  for (const s of [-1, 1]) { q.box(T, D + s * 1.06 - 0.26, D + s * 1.06 + 0.26, -1.4, 5.0, 0, 0.16); q.box(T, D + s * 1.06 - 0.31, D + s * 1.06 + 0.31, -1.4, 0.8, 0, 0.22); } q.box(T, D - 1.32, D + 1.32, 4.86, 5.4, 0, 0.1); q.box(T, D - 0.8, D + 0.8, 4.47, 4.86, 0, 0.05); const g = new Part(); roofed(g, T, 1.06, 5.0, 5.6, { out: 0.42, rise: 0.5, brackets: 0 }); q.add(g, D, 0, 0); mask(q, T, D, 4.92, 0.1, 0.44);
  deep(q, 0, D - 0.8); deep(q, D + 0.8, LN); q.box('#a5a096', D - 0.8, D + 0.8, -2, -0.6, -0.4, 0.05); bluePlate(q, 0.75, 4.42, 0.075, 'Neutorgasse', undefined, 0.85); q.box('#26345c', D + 1.5, D + 1.82, 3.0, 3.24, 0.075, 0.095); q.detail(0.03, () => q.text('#e9e8e2', '13', D + 1.66, 3.05, 0.14, 0.097, 0, 6.4, true)); lamps(q, [1.4, 6.5]);
});
const N13: FrontPlan = {
  ...N3, house: 'context-1909', photos: ['commons:Esslinggasse 02.JPG', 'commons:Esslinggasse 03.JPG', 'commons:Esslinggasse 04.JPG', 'commons:Börseplatz 07.JPG'],
  lines: [{ edges: [14], at: share(XE, LE), rows: up(rowsOf(4)) }, { edges: [15], at: share(XN, LN), rows: up(rowsOf(0)) }], members: [...placed(S, [['No13E', 0], ['No13N', 1]]), ...up((N3.members ?? []).filter((m) => m.is !== 'piece'))], top: N3.top + UP, rows: N3.rows.map((r, i) => (i ? up(r) : r)),
};
export const frontsA: FrontPlan[] = [N13];
export const neutorA: Pieces = { neutorNo13E: raise(no13E), neutorNo13N: raise(no13N) };
