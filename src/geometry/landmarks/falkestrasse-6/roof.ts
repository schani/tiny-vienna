import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';

/** The rooftop extension of 1983-88: a hanging truss, a bent tube, a curved skin of glass, a white slab and a triangle of louvres. */
const STEEL = '#dfe4e4';
const TUBE = 'metal#5d769c';
const FRAME = '#7f8788';
const PLASTER = 'plaster#e5e3dc';
const GLASS: Mat = 'glass#6c8788';
const PALE: Mat = 'glass#9db5b1';
const LID = '#5f6769';

const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const less = (a: V3, b: V3): V3 => add(a, b, -1);

/** steel section between two points: w across, h high */
export function beam(p: Part, m: Mat, a: V3, b: V3, w: number, h = w): void {
  const d = unit(less(b, a)); let s = cross(d, [0, 1, 0]); if (Math.hypot(...s) < 0.05) s = [1, 0, 0]; s = unit(s); const u = cross(s, d);
  const at = (c: V3, i: number, k: number): V3 => add(add(c, s, (i * w) / 2), u, (k * h) / 2); const c: Array<[number, number]> = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  c.forEach(([i, k], n) => { const [j, l] = c[(n + 1) % 4]; p.quad(m, at(b, i, k), at(b, j, l), at(a, j, l), at(a, i, k)); });
  p.quad(m, at(a, -1, 1), at(a, 1, 1), at(a, 1, -1), at(a, -1, -1)); p.quad(m, at(b, -1, -1), at(b, 1, -1), at(b, 1, 1), at(b, -1, 1));
}
/** pane seen from both sides */
const sheet = (p: Part, m: Mat, o: V3[]): void => { for (let i = 1; i + 1 < o.length; i++) { p.tri(m, o[0], o[i], o[i + 1]); p.tri(m, o[0], o[i + 1], o[i]); } };
const framed = (p: Part, m: Mat, o: V3[], f: Mat = FRAME, t = 0.09): void => { sheet(p, m, o); o.forEach((a, i) => beam(p, f, a, o[(i + 1) % o.length], t)); };
/** solid with a flat base and sloping top over a plan */
function solid(p: Part, m: Mat, top: V3[], base: number | V3[], lid: Mat = m): void {
  const low = (i: number): V3 => (typeof base === 'number' ? [top[i][0], base, top[i][2]] : base[i]);
  for (let i = 1; i + 1 < top.length; i++) { p.tri(lid, top[0], top[i], top[i + 1]); p.tri(lid, top[0], top[i + 1], top[i]); if (typeof base !== 'number') { p.tri(m, low(0), low(i), low(i + 1), 0.7); p.tri(m, low(0), low(i + 1), low(i), 0.7); } }
  top.forEach((a, i) => { const j = (i + 1) % top.length; p.quad(m, low(i), low(j), top[j], a); p.quad(m, low(j), low(i), a, top[j]); });
}

export function crownOf(p: Part): void {
  // foot of the truss over the street, its head at the tip of the slab, the mast
  const F: V3 = [787.9, 23.1, -256.9]; const T: V3 = [793.05, 31.2, -250.7]; const M: V3 = [795.0, 33.6, -248.1]; const G: V3 = [787.0, 23.7, -255.1];
  const [L0, L1, R0, R1]: V3[] = [[790.2, 27.3, -254.1], [793.5, 31.15, -249.3], [788.5, 26.5, -251.9], [791.3, 30.0, -246.4]];
  // skin of glass: five panes from the parapet to the ridge, bulging towards the Biberstraße
  const out = unit(cross(less(L1, L0), less(R0, L0))); const s = out[1] < 0 ? -1 : 1;
  const skin = (u: number, v: number): V3 => add(mix(mix(L0, L1, v), mix(R0, R1, v), u), out, s * (0.62 * Math.sin(Math.PI * u) * (0.75 + 0.25 * v) + 0.38 * Math.sin(Math.PI * v)));
  const nu = 12; const nv = 5; const fine = 3;
  p.curve(() => { for (let k = 0; k < nv * fine; k++) for (let i = 0; i < nu; i++) sheet(p, k >= (nv - 1) * fine ? PALE : GLASS, [skin(i / nu, k / nv / fine), skin((i + 1) / nu, k / nv / fine), skin((i + 1) / nu, (k + 1) / nv / fine), skin(i / nu, (k + 1) / nv / fine)]); });
  const line = (f: (t: number) => V3, n: number, m: Mat, t: number): void => { for (let i = 0; i < n; i++) beam(p, m, f(i / n), f((i + 1) / n), t); };
  for (let k = 0; k <= nv; k++) line((t) => add(skin(t, k / nv), out, s * 0.03), nu, k === 0 ? '#4a4f50' : FRAME, k === 0 ? 0.16 : 0.045);
  for (const u of [0, 0.68, 1]) line((t) => add(skin(u, t), out, s * 0.03), nv * fine, u ? FRAME : '#cfc9c0', u ? 0.07 : 0.16);
  // upright glazing between the skin and the parapet
  const foot = (a: V3): V3 => [a[0], 25.2, a[2]]; for (let i = 0; i < 4; i++) { const [a, b] = [skin(i / 4, 0), skin((i + 1) / 4, 0)]; const [c, d] = [foot(mix(L0, R0, i / 4)), foot(mix(L0, R0, (i + 1) / 4))]; const [e, f] = [[...c] as V3, [...d] as V3]; e[1] = f[1] = 26.05; framed(p, GLASS, [c, d, f, e], FRAME, 0.07); framed(p, GLASS, [e, f, b, a], FRAME, 0.05); }
  // glass falling from the ridge to the terrace behind, and the side towards the roof
  const [B0, B1, B2]: V3[] = [[796.9, 29.4, -247.9], [796.2, 28.4, -244.6], [793.0, 28.3, -243.6]]; for (let i = 0; i < 4; i++) { const [a, b] = [skin(i / 4, 1), skin((i + 1) / 4, 1)]; const [c, d] = [mix(B0, B2, i / 4), mix(B0, B2, (i + 1) / 4)]; framed(p, i % 2 ? PALE : GLASS, [a, b, d, c], FRAME, 0.06); }
  solid(p, PLASTER, [B0, B1, B2], 27.4); framed(p, GLASS, [R0, R1, [R1[0], 28.3, R1[2]], [R0[0] + 0.2, 25.6, R0[2]]], FRAME, 0.08);
  for (const k of [0, 0.55]) beam(p, STEEL, [788.2 + k, 25.6, -252.7 + k * 0.6], [791.0 + k, 29.6, -246.7 + k * 0.6], 0.16, 0.24);
  // slab: a white plate falling to the east, bands of glass let into it
  const y = (x: number, z: number): number => 30.75 - 0.6 * (x - 792.6) + 0.42 * (z + 252.6);
  const S: Pt2[] = [[792.0, -253.3], [798.6, -252.9], [799.4, -247.6], [795.0, -247.4], [793.3, -250.2]]; const top = S.map(([x, z]): V3 => [x, y(x, z) + (x < 795.5 && z > -251 ? 0.35 : 0), z]);
  solid(p, PLASTER, top, top.map(([x, h, z]) => [x, h - (x > 798 ? 0.75 : 1.05), z] as V3)); top.forEach((a, i) => beam(p, LID, add(a, [0, 0.04, 0]), add(top[(i + 1) % top.length], [0, 0.04, 0]), 0.2, 0.08));
  for (let k = 0; k < 5; k++) { const z = -252.55 + k * 1.0; const [a, b] = [792.9 + Math.max(0, k - 1) * 0.5, 797.4 + k * 0.12]; framed(p, GLASS, [[a, y(a, z) + 0.12 + (k > 2 ? 0.25 : 0), z], [b, y(b, z) + 0.1, z], [b, y(b, z + 0.42) + 0.1, z + 0.42], [a, y(a, z + 0.42) + 0.12 + (k > 2 ? 0.25 : 0), z + 0.42]], FRAME, 0.06); }
  // white box towards Falkestraße with its grille and the glass above and beside it
  const P = (k: number, d: number, h: number): V3 => [791.88 + 0.895 * k - 0.447 * d, h, -256.29 + 0.447 * k + 0.895 * d];
  const box = [P(3.6, 1.35, 27.25), P(9.2, 1.35, 27.85), P(9.2, 3.6, 27.85), P(3.6, 3.6, 27.25)]; solid(p, PLASTER, box, 25.0); beam(p, LID, box[0], box[1], 0.14, 0.08);
  for (const [a, b] of [[5.0, 6.5]]) { for (const h of [26.0, 26.95]) beam(p, '#cbc8bf', P(a - 0.08, 1.3, h), P(b + 0.08, 1.3, h), 0.14, 0.09); sheet(p, '#4b5052', [P(a, 1.33, 26.05), P(b, 1.33, 26.05), P(b, 1.33, 26.9), P(a, 1.33, 26.9)]); for (let k = a + 0.05; k < b; k += 0.075) beam(p, '#d3d1ca', P(k, 1.3, 26.05), P(k, 1.3, 26.9), 0.03); }
  for (const [a, b] of [[P(7.3, 1.28, 27.35), P(8.8, 1.28, 25.4)], [P(7.3, 1.28, 27.35), P(6.7, 1.28, 25.4)], [P(6.95, 1.28, 26.2), P(8.1, 1.28, 25.5)], [P(7.3, 1.28, 27.35), P(9.6, 1.28, 27.0)]]) beam(p, '#c4c6c3', a, b, 0.06);
  framed(p, GLASS, [P(2.0, 1.45, 25.2), P(3.6, 1.35, 25.2), P(3.6, 1.35, 27.2), P(2.0, 1.45, 27.1)], '#6f7779', 0.1); p.lathe(PLASTER, [[0.2, 25.2], [0.2, 27.2]], P(1.8, 1.5, 0)[0], P(1.8, 1.5, 0)[2], 12); framed(p, GLASS, [P(0.4, 1.3, 25.2), P(1.7, 1.5, 25.2), P(1.7, 1.5, 27.0), P(0.4, 1.3, 26.9)], '#6f7779', 0.08);
  const under = (k: number): V3 => { const q = P(k, 1.6, 0); return [q[0], Math.max(27.35, y(q[0], q[2]) - 1.05), q[2]]; }; for (const [a, b] of [[1.6, 3.4], [3.4, 5.2], [5.2, 7.4]]) framed(p, PALE, [P(a, 1.45, 27.2), P(b, 1.45, 27.3), under(b), under(a)], FRAME, 0.06); beam(p, STEEL, P(4.6, 1.4, 27.3), under(3.9), 0.12);
  // side of the skin towards the slab, in five framed panes
  { const low = [L0, P(0.4, 1.3, 26.9), under(1.6)]; const at = (t: number): V3 => (t < 0.35 ? mix(low[0], low[1], t / 0.35) : mix(low[1], low[2], (t - 0.35) / 0.65)); const E1: V3 = [792.2, 30.0, -253.0]; for (let i = 0; i < 5; i++) framed(p, i % 2 ? PALE : GLASS, [at(i / 5), at((i + 1) / 5), mix(L0, T, 0.12 + 0.88 * ((i + 1) / 5)), mix(L0, T, i ? 0.12 + 0.88 * (i / 5) : 0)], FRAME, 0.06); framed(p, GLASS, [under(1.6), E1, T], FRAME, 0.06); beam(p, FRAME, L0, T, 0.1); }
  // truss: straight beam, web plates, frame hanging before the cornice
  beam(p, STEEL, F, T, 0.2, 0.34); beam(p, STEEL, F, G, 0.12, 0.14); beam(p, STEEL, G, [788.6, 26.3, -252.6], 0.14, 0.22); beam(p, STEEL, T, L1, 0.2, 0.26); beam(p, STEEL, T, [792.6, 29.6, -249.6], 0.12, 0.3);
  // bent tube from the foot over the tip of the slab to the mast
  const d = (t: number): V3 => { const q = mix(F, M, t); const h = [23.3, 25.5, 27.55, 29.35, 30.85, 32.05, 32.95, 33.45, 33.6]; const k = Math.min(7, Math.floor(t * 8)); const f = t * 8 - k; const g = (i: number): number => h[Math.max(0, Math.min(8, i))]; const [a, b, c, e] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; return [q[0], 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - e) * f * f + (3 * b - a - 3 * c + e) * f ** 3), q[2]]; };
  p.curve(() => { for (let i = 0; i < 40; i++) p.limb(TUBE, d(i / 40), d((i + 1) / 40), 0.075, 0.075, 8); });
  for (const t of [0.42, 0.72]) { const q = d(t); const r = mix(F, T, Math.min(1, t / 0.73)); beam(p, STEEL, q, r, 0.06, 0.36); }
  // mast on three legs with its stay
  p.box(STEEL, M[0] - 0.22, M[0] + 0.22, M[1] - 0.18, M[1] + 0.12, M[2] - 0.22, M[2] + 0.22, true); for (const f of [L1, mix(L1, R1, 0.55), [796.6, 29.8, -247.4] as V3]) beam(p, STEEL, M, f, 0.1, 0.24); beam(p, FRAME, M, [795.2, 30.2, -240.4], 0.07); beam(p, '#9aa0a2', M, [M[0], 34.7, M[2]], 0.025);
  // triangle of louvres over the eaves of the Biberstraße and the ribbed glass behind
  const [A, B, E]: V3[] = [[784.15, 29.5, -242.1], [782.75, 25.75, -243.2], [777.75, 25.75, -234.75]]; for (const [a, b] of [[A, B], [B, E], [E, A]]) beam(p, STEEL, a, b, 0.13, 0.2); const n = 24; for (let i = 1; i < n; i++) beam(p, i % 2 ? '#e9ecec' : '#d3d8d8', mix(B, A, i / n), mix(E, A, i / n), 0.03, 0.11); for (const t of [0.35, 0.7]) beam(p, '#b9bfc0', mix(B, E, t), mix(A, E, t), 0.05); beam(p, STEEL, A, [786.0, 27.0, -242.9], 0.1); beam(p, STEEL, A, [783.6, 26.2, -244.0], 0.1);
  for (let i = 0; i < 11; i++) { const [u, v] = [i / 11, (i + 1) / 11]; const lo = (t: number): V3 => [783.0 - 5.0 * t, 25.85, -242.7 + 8.3 * t]; const hi = (t: number): V3 => [785.0 - 5.0 * t, 27.0, -243.9 + 8.3 * t]; framed(p, GLASS, [lo(u), lo(v), hi(v), hi(u)], '#c3c9c9', 0.06); }
}
