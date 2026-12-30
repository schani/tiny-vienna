import type { Pt2 } from '../../../types';
import { crownedShield } from '../../heroes/edgeKit';
import { Part, type Mat } from '../../heroes/iconicKit';
import { frame as panel, scroll, volute } from '../../heroes/palaceKit';
import { leaf, rosette, vase } from '../../heroes/ringOrnament';
import type { Pieces } from '../plan';
import { tendrils } from './bankgassePieces';
import { each, from, ground, leaves, letters, type Hole } from './herrengassePieces';
import { both, guard, ledge, pipe } from './suedwestKit';

/** Palais Dietrichstein-Ulfeld, which bends from the Minoritenplatz into the Metastasiogasse; each stretch of the bend is a front of its own. */

export const DIE = { wall: '#d6d2c5', trim: '#cfc5b4', base: '#cbc8bc', foot: '#b8ab92', stone: '#d2cec4', sash: 'sash#d3d2cd', groove: '#8f897b', w: 1.3 } as const;
type Hood = 'r' | 'p';
export interface Stretch { edges: number[]; length: number; axes: number[]; gate?: true; first: Hood[]; second: Hood[]; cut: Pt2[]; attic?: Pt2; pipe?: number; eyes?: Array<[number, 'round' | 'arch']>; middle?: true; plate?: number; steep?: Pt2 }
export const DIETRICHSTEIN: Record<string, Stretch> = {
  Lane: { edges: [14], length: 9.05, axes: [1.4, 3.7, 7.35], first: ['r', 'r', 'p'], second: ['p', 'p', 'r'], cut: [[4.95, 9.05]], attic: [5.1, 8.9], pipe: 0.2 },
  LaneGate: { edges: [15, 16, 17, 18, 19], length: 5.5, axes: [1.7, 3.8], gate: true, first: ['p', 'p'], second: ['r', 'r'], cut: [[0, 5.5]], eyes: [[2.75, 'arch']] },
  Single: { edges: [20], length: 3.44, axes: [1.72], first: ['p'], second: ['r'], cut: [[0, 3.44]] },
  Pair: { edges: [21], length: 6.24, axes: [1.45, 4.0], first: ['r', 'r'], second: ['p', 'p'], cut: [[5.3, 6.24]], attic: [0.6, 5.2] },
  BendA: { edges: [22], length: 5.6, axes: [1.95, 4.5], first: ['p', 'r'], second: ['r', 'p'], cut: [[0, 0.75]], eyes: [[0.4, 'round'], [2.9, 'arch']] },
  BendB: { edges: [23], length: 1.77, axes: [], first: [], second: [], cut: [], pipe: 0.5, eyes: [[1.2, 'round']] },
  BendC: { edges: [24], length: 6.3, axes: [1.4, 4.25], first: ['r', 'p'], second: ['p', 'r'], cut: [[5.45, 6.3]], eyes: [[2.7, 'arch']] },
  Left: { edges: [25], length: 5.67, axes: [2.05, 4.4], first: ['r', 'r'], second: ['p', 'p'], cut: [[0, 0.9]], attic: [0.8, 5.3], steep: [0, 5.67] },
  GateA: { edges: [26, 27, 28, 29, 30], length: 5.14, axes: [1.52, 3.62], gate: true, first: ['p', 'p'], second: ['r', 'r'], cut: [[0, 5.14]], eyes: [[1.4, 'arch'], [3.9, 'round']], steep: [0, 5.14] },
  Middle: { edges: [31], length: 10.94, axes: [1.65, 3.95, 6.99, 9.29], first: ['r', 'r', 'r', 'r'], second: ['p', 'p', 'p', 'p'], cut: [], middle: true, plate: 5.47 },
  GateB: { edges: [32, 33, 34, 35, 36], length: 5.1, axes: [1.5, 3.6], gate: true, first: ['p', 'p'], second: ['r', 'r'], cut: [[0, 5.1]], eyes: [[1.3, 'round'], [3.9, 'arch']] },
  Right: { edges: [37], length: 5.55, axes: [1.25, 3.6], first: ['r', 'r'], second: ['p', 'p'], cut: [[4.75, 5.55]], attic: [0.3, 4.9], pipe: 5.3 },
};

/** round or pointed gable on a ledge whose upper edge is at y, over half the width e */
const gable = (t: Part, m: Mat, e: number, y: number, rise: number, round: boolean, d = 0.42): void => {
  t.run([[-e, 0], [e, 0]], [[0, y - 0.2], [d * 0.45, y - 0.18], [d * 0.55, y - 0.1], [d * 0.95, y - 0.06], [d, y], [0, y + 0.03]], m);
  const n = round ? 7 : 2, R = (e * e + rise * rise) / (2 * rise), up = (x: number): number => y + (round ? Math.sqrt(R * R - x * x) - R + rise : rise * (1 - Math.abs(x) / e)), P = (i: number): Pt2 => { const x = e - (2 * e * i) / n; return [x, up(x)]; };
  for (let i = 0; i < n; i++) { const [a, b] = [P(i), P(i + 1)]; t.prism(m, [a, [a[0], a[1] + 0.16], [b[0], b[1] + 0.16], b], 0, d + 0.05); t.prism(m, [[a[0], Math.max(y, a[1] - 0.09)], a, b, [b[0], Math.max(y, b[1] - 0.09)]], 0, d * 0.7); t.prism(DIE.wall, [[a[0], y], [a[0], Math.max(y + 0.001, a[1] - 0.08)], [b[0], Math.max(y + 0.001, b[1] - 0.08)], [b[0], y]], 0, 0.09); }
};
/** frame with ears that end in small drops, frieze with a wedge in the middle */
const frameOf = (t: Part, m: Mat, lo: number, hi: number, top: number): void => {
  const h = DIE.w / 2; panel(t, m, -h - 0.17, h + 0.17, lo, hi + 0.17, 0, 0.17, 0.09); t.box(m, -h - 0.24, h + 0.24, hi + 0.15, top, 0, 0.05); t.prism(m, [[-0.1, hi + 0.12], [0.1, hi + 0.12], [0.15, top], [-0.15, top]], 0.04, 0.13);
  for (const s of both) { t.box(m, s * (h + 0.22) - 0.13, s * (h + 0.22) + 0.13, hi + 0.1, hi + 0.38, 0, 0.1); t.box(m, s * (h + 0.26) - 0.05, s * (h + 0.26) + 0.05, hi - 0.5, hi + 0.12, 0, 0.06); t.detail(0.06, () => leaf(t, m, [s * (h + 0.26), hi - 0.45], [s * (h + 0.26), hi - 0.78], 0.1, 0.01, 0.05, 0, true)); }
};
const F1 = [4.35, 6.95, 7.62], F2 = [8.7, 11.35, 12.05];
const storey = (y: readonly number[], hood: Hood | null) => (t: Part): void => {
  const m = DIE.trim, [lo, hi, top] = y; frameOf(t, m, lo, hi, top - 0.18); if (hood) gable(t, m, DIE.w / 2 + 0.44, top, hood === 'r' ? 0.42 : 0.5, hood === 'r');
  if (y === F2) { ledge(t, m, 1.0, lo, 0.28); t.box(DIE.trim, -0.86, 0.86, lo - 0.52, lo - 0.16, 0, 0.03); t.box(DIE.wall, -0.72, 0.72, lo - 0.46, lo - 0.2, 0.03, 0.034); for (const s of both) t.box(m, s * 0.8 - 0.07, s * 0.8 + 0.07, lo - 0.42, lo - 0.16, 0.03, 0.12); }
};
const upper = (t: Part): void => {
  const m = DIE.trim, h = DIE.w / 2, lo = 14.2; panel(t, m, -h - 0.15, h + 0.15, lo, 16.35, 0, 0.15, 0.08); for (const s of both) t.box(m, s * (h + 0.2) - 0.06, s * (h + 0.2) + 0.06, 15.75, 16.6, 0, 0.05); t.box(m, -h - 0.15, h + 0.15, 16.35, 16.62, 0, 0.04); ledge(t, m, 0.94, lo, 0.26);
  t.detail(0.07, () => { t.prism(m, [[-0.7, lo - 0.18], [-0.38, lo - 0.42], [0, lo - 0.62], [0.38, lo - 0.42], [0.7, lo - 0.18]], 0, 0.03); for (const s of both) { volute(t, m, s * 0.74, lo - 0.27, 0.01, 0.1, s === 1 ? 1 : -1, 0.05); leaf(t, m, [s * 0.1, lo - 0.3], [s * 0.6, lo - 0.24], 0.17, 0.03, 0.06, s * 0.07, true); leaf(t, m, [s * 0.05, lo - 0.42], [s * 0.4, lo - 0.46], 0.14, 0.03, 0.05, -s * 0.05, true); } rosette(t, m, 0, lo - 0.33, 0.03, 0.12); leaf(t, m, [0, lo - 0.45], [0, lo - 0.8], 0.16, 0.02, 0.07, 0, true); });
};
/** flower vase as they stand on the attic */
const urn = (q: Part, x: number, y: number, z: number, h: number): void => { const m = '#c3beb3'; vase(q, m, x, y, z, h * 0.62); const t = new Part(); for (let k = 0; k < 7; k++) { const a = (k / 7) * Math.PI * 2; t.ball(m, [Math.cos(a) * 0.17, 0.62 + (k % 2) * 0.09, Math.sin(a) * 0.17], [0.13, 0.12, 0.13], 5); } t.ball(m, [0, 0.8, 0], [0.16, 0.16, 0.16], 6); q.add(t, x, y, z, 0, h); };
/** low wall with panels over the eaves, a vase on each end, scrolls that run out */
const atticOf = (q: Part, [a, b]: Pt2): void => {
  const m = DIE.stone, z0 = -0.6, z1 = -0.15, y = 17.8, top = 18.95; q.box(m, a, b, y, top, z0, z1, true); panel(q, m, a + 0.95, b - 0.95, 18.2, 18.7, z1, 0.07, 0.03);
  for (const [x, s] of [[a, -1], [b, 1]] as Array<[number, 1 | -1]>) { const c = x - s * 0.42; q.box(m, c - 0.45, c + 0.45, y, top, z0 - 0.06, z1 + 0.08, true); panel(q, m, c - 0.3, c + 0.3, 18.2, 18.75, z1 + 0.08, 0.06, 0.03); q.box(m, c - 0.52, c + 0.52, top, top + 0.16, z0 - 0.12, z1 + 0.16, true); urn(q, c, top + 0.16, (z0 + z1) / 2, 1.5); const o: Pt2[] = [[0, y], [0.8, y], [0.75, y + 0.22], [0.42, y + 0.3], [0.2, y + 0.55], [0.12, y + 0.95], [0, y + 1.0]].map(([u, v]): Pt2 => [x + s * (0.02 + u), v]); for (let i = 1; i + 1 < o.length; i++) { const p: Pt2[] = [o[0], o[i], o[i + 1]]; q.prism(m, s > 0 ? p : p.reverse(), z0 + 0.08, z1 - 0.04); } volute(q, m, x + s * 0.72, y + 0.16, z1 - 0.04, 0.16, s, 0.06); }
  q.box(m, a, b, top, top + 0.12, z0 - 0.08, z1 + 0.1, true);
};
/** dormer of white plaster with a round window or an arched one */
const eye = (q: Part, x: number, kind: 'round' | 'arch', z = -1.0): void => {
  const t = new Part(), m = DIE.stone, h = kind === 'round' ? 0.72 : 0.95, r = 0.52, n = 8, o: Pt2[] = [[-r, 0], [r, 0], ...Array.from({ length: n + 1 }, (_, i): Pt2 => [Math.cos((Math.PI * i) / n) * r, h + Math.sin((Math.PI * i) / n) * r])]; t.prism(m, o, -1.6, 0);
  t.arc(m, 0, h, r - 0.02, r + 0.12, -0.3, 0.12, 0, Math.PI, 10); for (const s of both) { t.box(m, s * 0.46 - 0.1, s * 0.46 + 0.1, 0, h, 0, 0.08); t.box(m, s * 0.62 - 0.16, s * 0.62 + 0.16, h - 0.08, h + 0.08, -0.2, 0.16); t.prism(m, s > 0 ? [[0.52, 0], [0.8, 0], [0.52, 0.5]] : [[-0.52, 0], [-0.52, 0.5], [-0.8, 0]], -0.2, 0.04); }
  if (kind === 'arch') t.pane({ x: 0, w: 0.62, lo: 0.2, hi: h + 0.28, arch: true }, 0.03, 'sash#dcdbd6', 1, 0, 0.06, '#33424a'); else { t.arc('#33424a', 0, h - 0.02, 0, 0.26, 0.0, 0.02, 0, Math.PI * 2, 14); t.arc('sash#dcdbd6', 0, h - 0.02, 0.24, 0.36, 0.0, 0.07, 0, Math.PI * 2, 14); }
  q.add(t, x, 18.7, z);
};
const GATE = { w: 2.5, hi: 3.42, spring: 2.62 };
const gate = (q: Part, L: number): void => {
  const C = L / 2, t = new Part(), m = DIE.trim, h = GATE.w / 2, rise = GATE.hi - GATE.spring, n = 12, P = (k: number, r: number): Pt2 => { const u = (Math.PI * k) / n; return [Math.cos(u) * (h + r), GATE.spring + Math.sin(u) * (rise + r)]; };
  for (let k = 0; k < n; k++) { const [a, b] = [P(k, 0), P(k + 1, 0)]; t.prism(DIE.base, [a, [a[0], 3.9], [b[0], 3.9], b], -0.3, 0.03); for (const [r0, r1, d] of [[0, 0.1, 0.08], [0.1, 0.22, 0.13]]) t.prism(m, [P(k, r0), P(k, r1), P(k + 1, r1), P(k + 1, r0)], 0, d); }
  for (const s of both) { t.box(m, s * (h + 0.11) - 0.11, s * (h + 0.11) + 0.11, 0.6, GATE.spring - 0.1, -0.3, 0.1); t.box(m, s * (h + 0.02) - 0.16, s * (h + 0.02) + 0.16, GATE.spring - 0.12, GATE.spring + 0.02, -0.2, 0.17); scroll(t, m, s * (h - 0.02), GATE.spring - 0.55, GATE.spring - 0.12, -0.05, 0.2, 0.2); volute(t, m, s * (h + 0.42), GATE.spring + 0.62, 0.02, 0.12, s === 1 ? 1 : -1, 0.06); t.box(DIE.stone, s * (h + 0.12) - 0.13, s * (h + 0.12) + 0.13, -1, 0.62, -0.3, 0.13); }
  // carved doors
  const wood = 'sash#2f2621', rim = 'sash#3b302a'; t.box(wood, -h, h, -1, GATE.hi, -0.34, -0.26); t.box(rim, -h, h, GATE.spring - 0.12, GATE.spring + 0.04, -0.26, -0.16); t.box(rim, -0.07, 0.07, -0.2, GATE.spring - 0.1, -0.26, -0.18);
  for (const s of both) { panel(t, rim, s * 0.64 - 0.45, s * 0.64 + 0.45, 0.72, 2.3, -0.26, 0.06, 0.04); panel(t, rim, s * 0.64 - 0.45, s * 0.64 + 0.45, 0.16, 0.56, -0.26, 0.06, 0.04); tendrils(t, rim, s * 0.64 - 0.36, s * 0.64 + 0.36, 1.85, 2.2, -0.24, 2, 0.02); tendrils(t, rim, s * 0.64 - 0.36, s * 0.64 + 0.36, 0.82, 1.1, -0.24, 2, 0.02); t.detail(0.06, () => rosette(t, rim, s * 0.64, 1.45, -0.25, 0.18)); guard(t, s * (h + 0.05), 0.32, '#c9c6bd'); } tendrils(t, rim, -0.7, 0.7, GATE.spring + 0.14, GATE.spring + 0.5, -0.24, 3, 0.022);
  t.prism(m, [[-0.24, 3.36], [0.24, 3.36], [0.34, 3.92], [-0.34, 3.92]], 0, 0.2); t.box('#dcdad4', -0.17, 0.17, 3.55, 3.79, 0.2, 0.22); panel(t, '#8a3a37', -0.17, 0.17, 3.55, 3.79, 0.22, 0.02, 0.004); t.text('#2a2a2b', '3', 0, 3.6, 0.15, 0.225, 0, 6.4, true); q.add(t, C, 0, 0);
  // pillars that turn towards the gate: steep outside, a long face inside
  for (const s of both) { const at = (x: number, z: number): Pt2 => [s > 0 ? L - x : x, z], path = (e: number): Pt2[] => { const o = [at(-0.0, 0), at(0.24 - e * 0.3, 0.42 + e), at(0.4 + e * 0.2, 0.42 + e), at(1.0 + e, 0.03)]; return s > 0 ? o.reverse() : o; };
    q.volume(path(0), 0.72, 3.9, m, m); q.volume(path(0.06), -1, 0.72, DIE.stone, DIE.stone); q.run(path(0), [[0, 3.1], [0.05, 3.12], [0.05, 3.2], [0, 3.22]], m); q.run(path(0), [[0, 3.84], [0.1, 3.88], [0.14, 3.98], [0.3, 4.06], [0.32, 4.16], [-0.3, 4.24]], m); q.volume(path(0), 3.85, 4.2, m, m);
    const [a, b] = [path(0)[s > 0 ? 0 : 2], path(0)[s > 0 ? 1 : 3]]; q.on(a, b, (f, len) => { for (let k = 0; k < 4; k++) f.box(m, len * 0.3 + k * 0.1, len * 0.3 + k * 0.1 + 0.05, 3.3, 3.72, 0, 0.03); });
    const e = new Part(); volute(e, m, 0, 0, 0, 0.17, s === 1 ? 1 : -1, 0.22); leaf(e, m, [0, -0.12], [0, -0.5], 0.2, 0.05, 0.1, 0, true); q.add(e, s > 0 ? L - 0.22 : 0.22, 3.0, 0.42); }
};
const stretch = (S: Stretch) => from((q) => {
  const { length: L, axes: X, gate: G } = S, h = DIE.w / 2, holes: Hole[] = G ? [{ x: L / 2, w: GATE.w, lo: -1, hi: 3.88, as: 'none', open: true }] : X.map((x): Hole => ({ x, w: 1.3, lo: 0.78, hi: 2.7, as: 'sash', m: DIE.sash, cols: 2, rows: 4, ring: 0.18, out: 0.06, bars: true }));
  ground(q, { length: L, top: 3.9, wall: DIE.base, trim: DIE.trim, course: 0, holes });
  // grooves: all round the lower storey, above only in strips
  const line = (a: number, b: number, y: number, r: number, off: readonly number[]): void => { let at = a; for (const x of [...off, 1e3]) { const e = Math.min(b, x - r); if (e - at > 0.06) q.flat(DIE.groove, at, e, y, y + 0.03, 0.005); at = Math.max(at, x + r); if (at >= b) break; } };
  if (!G) { for (let k = 0; k < 10; k++) { const y = 0.82 + k * 0.315, r = y > 0.62 && y < 2.9 ? h + 0.2 : y > 3.55 ? 0 : 0.18; if (r) line(0, L, y, r, X); else q.flat(DIE.groove, 0, L, y, y + 0.03, 0.005); } if (L > 3) q.box(DIE.foot, 0, L, -1.2, 0.5, 0, 0.09); else q.box(DIE.foot, 0, L, -1.2, 0.5, 0, 0.09); }
  for (const [a, b] of S.cut) for (let k = 0; k < 38; k++) { const y = 4.4 + k * 0.325; if (y > 16.6) break; const f = y < 7.75 ? h + 0.36 : y < 8.35 ? (G ? 99 : h + 0.5) : y > 8.35 && y < 12.6 ? h + 0.36 : y > 13.4 ? h + 0.3 : 0; if (f === 99) continue; line(a, b, y, f, f ? X : []); }
  if (!G) each(q, 'dietrichstein low', X, (t) => { ledge(t, DIE.trim, 0.95, 0.78, 0.22); t.prism(DIE.trim, [[-0.13, 2.86], [0.13, 2.86], [0.2, 3.56], [-0.2, 3.56]], 0, 0.06); });
  for (const [i, x] of X.entries()) { const [a, b] = [S.first[i], S.second[i]]; each(q, `dietrichstein first ${G ? 'gate' : a}`, [x], storey(F1, G ? null : a)); each(q, `dietrichstein second ${b}`, [x], storey(F2, b)); } each(q, 'dietrichstein upper', X, upper);
  if (G) { gate(q, L); const t = new Part(), e = (X[1] - X[0]) / 2 + h + 0.46; gable(t, DIE.trim, e, F1[2], 0.98, false, 0.46); t.box(DIE.wall, -0.16, 0.16, 7.1, 7.44, 0, 0.1); leaf(t, DIE.trim, [0, 7.5], [0, 7.1], 0.24, 0.1, 0.08, 0, true); q.add(t, (X[0] + X[1]) / 2, 0, 0); }
  if (S.attic) atticOf(q, S.attic); if (S.pipe !== undefined) pipe(q, S.pipe, 17.0, 0.12, 'metal#33312f'); for (const [x, k] of S.eyes ?? []) eye(q, x, k, S.steep ? -0.45 : -1.0); if (S.steep) { const [a, b] = S.steep; q.quad('#5d524b', [a, 17.86, 0.35], [b, 17.86, 0.35], [b, 19.1, -0.1], [a, 19.1, -0.1]); }
  if (S.plate) { const x = S.plate; q.prism('#dcdad2', [[x - 0.4, 2.75], [x - 0.33, 1.6], [x + 0.33, 1.6], [x + 0.4, 2.75]], 0.02, 0.06); letters(q, '#3a3a3b', 'W', x, 2.5, 0.24, 0.063, 0.3, 0.004, true); for (const [i, v] of ['PALAIS', 'DIETRICHSTEIN'].entries()) letters(q, '#4a4946', v, x, 2.24 - i * 0.14, 0.08, 0.063, 0.58, 0.003, true); }
  if (S.middle) {
    const t = new Part(), m = DIE.trim, e = L / 2 + 0.42, y = 17.72, rise = 2.0, d = 0.86; t.box(DIE.wall, -e + 0.3, e - 0.3, 17.0, y, -0.4, 0); for (const s of both) { const w = (o: Pt2[]): Pt2[] => (s > 0 ? o : o.map(([a, b]): Pt2 => [-a, b]).reverse()); for (const [k, u, z] of [[0.0, 0.2, d + 0.06], [-0.22, 0.0, d - 0.2], [-0.4, -0.22, d - 0.5]]) t.prism(m, w([[e, y + k], [e, y + u], [0, y + rise + u], [0, y + rise + k]]), -0.5, z); }
    t.prism(DIE.wall, [[-e + 0.2, y - 0.1], [e - 0.2, y - 0.1], [0, y + rise - 0.3]], -0.5, 0.06); for (const s of both) { tendrils(t, DIE.stone, s > 0 ? 0.5 : -2.9, s > 0 ? 2.9 : -0.5, y + 0.05, y + 0.62, 0.07, 5, 0.035); t.ball(DIE.stone, [s * 0.75, y + 0.72, 0.1], [0.13, 0.15, 0.1], 7); t.limb(DIE.stone, [s * 0.75, y + 0.6, 0.1], [s * 0.45, y + 0.2, 0.12], 0.13, 0.1, 6); t.limb(DIE.stone, [s * 0.45, y + 0.2, 0.12], [s * 0.95, y + 0.08, 0.12], 0.09, 0.05, 6); } t.ball(DIE.stone, [0, y + 0.85, 0.08], [0.24, 0.32, 0.1], 9);
    crownedShield(t, '#c6c1b6', 0, y + rise + 0.05, 0.3, 2.3); t.detail(0.1, () => { for (const s of both) for (let k = 0; k < 4; k++) leaf(t, '#c6c1b6', [s * 0.4, y + rise + 0.6 + k * 0.38], [s * (1.25 - k * 0.13), y + rise + 0.95 + k * 0.4], 0.4, 0.26, 0.2, s * 0.1, true); });
    // wings of the one on the right, lances and flags of the one on the left
    for (const e of both) for (let k = 0; k < 4; k++) leaf(t, '#c6c1b6', [1.75 + e * 0.12, y + 2.9 - k * 0.12], [1.75 + e * (0.95 - k * 0.12), y + 3.35 - k * 0.36], 0.3, 0.05, 0.1, e * 0.12, true); t.limb('#c6c1b6', [-2.9, y + 1.3, 0.2], [-1.75, y + 3.2, 0.1], 0.05, 0.04, 5); t.ball('#c6c1b6', [-2.75, y + 1.35, 0.3], [0.42, 0.3, 0.2], 7);
    for (const s of both) { t.box(DIE.stone, s * 3.95 - 0.5, s * 3.95 + 0.5, 17.8, 19.35, -1.0, -0.55, true); t.box(DIE.stone, s * 3.95 - 0.6, s * 3.95 + 0.6, 19.35, 19.5, -1.08, -0.47, true); urn(t, s * 3.95, 19.5, -0.78, 1.75); } q.add(t, L / 2, 0, 0);
  }
});
export const bend: Pieces = Object.fromEntries(Object.entries(DIETRICHSTEIN).map(([k, s]) => [`minoritenDietrichstein${k}`, stretch(s)]));
