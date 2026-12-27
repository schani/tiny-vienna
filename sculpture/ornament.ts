import { ShapeUtils, Vector2 } from 'three';
import { shade } from './lib/materials.ts';
import { add, applyR, applyXf, cross, dot, len, lerp, mul, norm, sub, type V3, type Xf } from './lib/math.ts';
import type { MeshData, Sculpt } from './lib/sculpt.ts';

export type P2 = [number, number];
/** Small ornament as smooth meshes: near mesh only, unless `far`. Walls face +Z. */
export interface Skin {
  m?: string;
  /** edges sharper than this stay sharp, degrees */
  crease?: number;
  far?: boolean;
  ao?: number;
  /** side it is seen from, default +Z; faces turned away from it are left out; null keeps all */
  front?: V3 | null;
}
const Y: V3 = [0, 1, 0], Z: V3 = [0, 0, 1];

/** triangles over shared points, normals smoothed */
export function skin(s: Sculpt, points: V3[], faces: number[], o: Skin = {}) {
  const xf = s['xf'] as Xf, M = s[o.far ? 'hard' : 'hardFine'] as MeshData, m = o.m ?? s.tone, front = o.front === undefined ? Z : o.front, cos = Math.cos(((o.crease ?? 42) * Math.PI) / 180);
  const seen = new Map<string, number>(), P: V3[] = [];
  const id = points.map((p) => { const k = p.map((v) => Math.round(v * 2e5)).join(); let i = seen.get(k); if (i === undefined) { seen.set(k, (i = P.length)); P.push(p); } return i; });
  const F: number[][] = [], N: V3[] = [], at: number[][] = P.map(() => []);
  for (let i = 0; i < faces.length; i += 3) {
    const f = [id[faces[i]], id[faces[i + 1]], id[faces[i + 2]]];
    const n = cross(sub(P[f[1]], P[f[0]]), sub(P[f[2]], P[f[0]]));
    if (len(n) < 1e-10) continue;
    f.forEach((v) => at[v].push(F.length));
    F.push(f); N.push(n);
  }
  const U = N.map(norm), made = new Map<string, number>();
  F.forEach((f, i) => (!front || dot(U[i], front) > -0.35) && M.idx.push(...f.map((v) => {
    let n: V3 = [0, 0, 0];
    for (const j of at[v]) if (dot(U[i], U[j]) > cos) n = add(n, N[j]);
    n = norm(n);
    const k = `${v}/${n.map((c) => Math.round(c * 60))}`;
    let q = made.get(k);
    if (q === undefined) {
      made.set(k, (q = M.pos.length / 3));
      const w = norm(applyR(xf.r, n));
      M.pos.push(...applyXf(xf, P[v])); M.nrm.push(...w); M.col.push(...shade(m, o.ao ?? 0.95, w[1]));
    }
    return q;
  })));
}
/** surface through rows of points; seen from the side where rows run up and columns run right */
export function net(s: Sculpt, rows: V3[][], o: Skin = {}) {
  const C = rows[0].length, f: number[] = [];
  for (let i = 0; i + 1 < rows.length; i++) for (let j = 0; j + 1 < C; j++) { const a = i * C + j, b = a + C; f.push(a, a + 1, b + 1, a, b + 1, b); }
  skin(s, rows.flat(), f, o);
}
const steps = (pts: V3[]) => pts.map((_, i) => norm(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])));
const same = (a: V3, b: V3) => len(sub(a, b)) < 1e-5;
/** smooth curve through points, `per` pieces between two */
export function curve(p: V3[], per = 6): V3[] {
  const g = (i: number) => p[Math.max(0, Math.min(p.length - 1, i))], r: V3[] = [];
  for (let i = 0; i + 1 < p.length; i++) for (let j = 0; j < per; j++) {
    const t = j / per, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)];
    r.push([0, 1, 2].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)) as V3);
  }
  return [...r, p[p.length - 1]];
}
/** rod along a path. flat: thickness toward `up` relative to its width; ridge: strands wound round it */
export function cable(s: Sculpt, pts: V3[], r: number | ((t: number) => number), o: Skin & { n?: number; up?: V3; flat?: number; ridge?: { n: number; amp: number; turn: number } } = {}) {
  const L = pts.length - 1, n = o.n ?? 8, ring = same(pts[0], pts[L]), T = steps(pts);
  if (ring) T[0] = T[L] = norm(sub(pts[1], pts[L - 1]));
  let u: V3 = o.up ?? (Math.abs(T[0][1]) > 0.9 ? Z : Y);
  const rows = pts.map((p, i) => {
    const side = norm(cross(T[i], o.up ?? u));
    u = cross(side, T[i]);
    const R = typeof r === 'number' ? r : r(i / L);
    return Array.from({ length: n + 1 }, (_, j): V3 => {
      const a = (-j / n) * 2 * Math.PI, k = o.ridge ? 1 - o.ridge.amp * Math.abs(Math.sin((a * o.ridge.n) / 2 + (o.ridge.turn * i) / L)) : 1;
      return add(p, add(mul(side, Math.cos(a) * R * k), mul(u, Math.sin(a) * R * k * (o.flat ?? 1))));
    });
  });
  if (!ring) { rows.unshift(rows[0].map(() => pts[0])); rows.push(rows[0].map(() => pts[L])); }
  net(s, rows, { crease: 60, ...o });
}
/** moulding along a path [x, y] on the wall z: section [outward, height] from its outer foot over the top to the inner foot */
export function moulding(s: Sculpt, path: P2[], z: number, section: P2[], o: Skin = {}) {
  const L = path.length - 1, ring = Math.hypot(path[0][0] - path[L][0], path[0][1] - path[L][1]) < 1e-5;
  const area = path.reduce((a, [x, y], i) => { const [u, v] = path[(i + 1) % path.length]; return a + x * v - u * y; }, 0);
  const p = area < 0 ? [...path].reverse() : path;
  const d = p.slice(0, L).map(([x, y], i): P2 => { const [u, v] = p[i + 1], l = Math.hypot(u - x, v - y); return [(v - y) / l, (x - u) / l]; });
  net(s, p.map(([x, y], i) => {
    const a = d[ring ? (i + L - 1) % L : Math.max(0, i - 1)], b = d[ring ? i % L : Math.min(L - 1, i)], k = 1 / Math.max(0.3, 1 + a[0] * b[0] + a[1] * b[1]);
    return section.map(([w, h]): V3 => [x + (a[0] + b[0]) * k * w, y + (a[1] + b[1]) * k * w, z + h]).reverse();
  }), o);
}
/** points spread evenly along a path, about `step` apart, with direction and outward side */
export function strew(path: V3[], step: number, up: V3 = Z): Array<{ p: V3; t: V3; n: V3; at: number }> {
  const l = path.slice(1).map((p, i) => len(sub(p, path[i]))), all = l.reduce((a, b) => a + b, 0), N = Math.max(1, Math.round(all / step));
  let i = 0, done = 0;
  return Array.from({ length: N }, (_, k) => {
    const at = ((k + 0.5) * all) / N;
    while (i < l.length - 1 && done + l[i] < at) done += l[i++];
    const t = norm(sub(path[i + 1], path[i]));
    return { p: lerp(path[i], path[i + 1], (at - done) / l[i]), t, n: norm(cross(t, up)), at: at / all };
  });
}
export const flat = (path: P2[], z: number) => path.map(([x, y]): V3 => [x, y, z]);
/** half egg on a surface: axes along x and y, z outward */
export function boss(s: Sculpt, p: V3, x: V3, y: V3, z: V3, [a, b, c]: V3, o: Skin & { n?: number } = {}) {
  const n = o.n ?? 10, k = Math.max(2, Math.round(n / 4));
  if (dot(cross(x, y), z) < 0) x = mul(x, -1);
  net(s, Array.from({ length: k + 1 }, (_, i) => { const e = (i / k) * (Math.PI / 2); return Array.from({ length: n + 1 }, (_, j): V3 => {
    const q = (j / n) * 2 * Math.PI, r = Math.cos(e);
    return add(p, add(mul(x, Math.cos(q) * r * a), add(mul(y, Math.sin(q) * r * b), mul(z, Math.sin(e) * c))));
  }); }), { crease: 100, ...o });
}
/** round body turned about +Y at p: profile [radius, y] upward */
export function turned(s: Sculpt, p: V3, profile: P2[], n = 16, o: Skin = {}, squash = 1) {
  net(s, profile.map(([r, y]) => Array.from({ length: n + 1 }, (_, j): V3 => { const a = (j / n) * 2 * Math.PI; return add(p, [Math.sin(a) * r, y, Math.cos(a) * r * squash]); })), o);
}
/** plate cut to an outline [x, y] between two heights; its face may bulge by `dome(x, y)` */
export function plate(s: Sculpt, path: P2[], z0: number, z1: number, o: Skin = {}) {
  const ccw = ShapeUtils.area(path.map(([x, y]) => new Vector2(x, y))) > 0 ? path : [...path].reverse();
  const n = ccw.length, V = [...flat(ccw, z1), ...flat(ccw, z0)], f: number[] = ShapeUtils.triangulateShape(ccw.map(([x, y]) => new Vector2(x, y)), []).flat();
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; f.push(i, i + n, j + n, i, j + n, j); }
  skin(s, V, f, o);
}
/** field inside an outline round the middle, its height given by `h(x, y)` */
export function field(s: Sculpt, path: P2[], h: (x: number, y: number) => number, o: Skin = {}, rings = 4) {
  const ccw = ShapeUtils.area(path.map(([x, y]) => new Vector2(x, y))) > 0 ? path : [...path].reverse();
  const at = (k: number) => [...ccw, ccw[0]].map(([x, y]): V3 => [x * k, y * k, h(x * k, y * k)]);
  net(s, Array.from({ length: rings + 1 }, (_, i) => at(1 - i / rings)), { crease: 80, ...o });
}
/** pointed leaf lying on a surface: d along it, n outward, half width w; its tip lifts */
export function leaf(s: Sculpt, p: V3, d: V3, n: V3, l: number, w: number, o: Skin & { lift?: number; fine?: boolean } = {}) {
  const x = norm(cross(d, n)), N = o.fine ? 4 : 3;
  net(s, Array.from({ length: N + 1 }, (_, i) => {
    const t = i / N, q = add(p, add(mul(d, l * t), mul(n, l * ((o.lift ?? 0.16) * t * t + 0.08 * Math.sin(t * Math.PI))))), e = w * Math.sin(Math.PI * (0.06 + 0.94 * t) ** 0.85) ** 0.8;
    return [-1, 0, 1].map((u): V3 => (i === 0 || i === N ? q : add(q, add(mul(x, u * e), mul(n, u ? -w * 0.32 : 0)))));
  }), { crease: 50, ...o });
}
/** rolled scroll in the plane x, y at p, radius r, winding inward from the angle a0, sg = sense */
export function scroll(s: Sculpt, p: V3, x: V3, y: V3, r: number, sg: number, o: Skin & { w?: number; turns?: number; a0?: number; deep?: number; lead?: V3[] } = {}) {
  const z = cross(x, y), w = o.w ?? r * 0.3, turns = o.turns ?? 1.6, N = Math.round(turns * 18);
  const coil = Array.from({ length: N + 1 }, (_, i): V3 => {
    const t = i / N, a = (o.a0 ?? 0) + sg * t * turns * 2 * Math.PI, q = (r - w * 0.5) * (1 - t) ** 0.8 + r * 0.12 * t;
    return add(p, add(mul(z, r * 0.22 * t), add(mul(x, Math.cos(a) * q), mul(y, Math.sin(a) * q))));
  });
  const all = [...(o.lead ?? []), ...coil], lead = (o.lead ?? []).length / all.length;
  cable(s, all, (t) => w * 0.5 * (t < lead ? 1 : 1 - 0.55 * ((t - lead) / (1 - lead))), { n: 5, up: z, flat: o.deep ?? 1.1, front: z, ...o });
  boss(s, add(p, mul(z, -w * 0.2)), x, y, z, [r * 0.9, r * 0.9, w * 0.35], { n: 16, front: z, ...o, far: false, ao: 0.6 });
  boss(s, add(p, mul(z, r * 0.12)), x, y, z, [r * 0.22, r * 0.22, r * 0.26], { n: 8, front: z, ...o, far: false });
}
/** garland of laurel, radius r(t), seen from `front`; wide = half width of a leaf to its length, fruit = share of fruit among its leaves, ribbon = crossings wound round it */
export function festoon(s: Sculpt, path: V3[], r: number | ((t: number) => number), o: Skin & { leaf?: number; wide?: number; fine?: boolean; fruit?: number; ribbon?: number; cuffs?: boolean; back?: boolean } = {}) {
  const R = typeof r === 'number' ? () => r : r, front = o.front ?? Z, big = Math.max(R(0), R(0.5), R(1)), l = o.leaf ?? big * 1.2, w = l * (o.wide ?? 0.25);
  const thin = path.filter((_, i) => i % 3 === 0 || i === path.length - 1);
  cable(s, thin, (t) => R(t) * 0.84, { ...o, n: 7, far: true, ao: 0.62 });
  let u: V3 = norm(cross(Math.abs(steps(path)[0][1]) > 0.9 ? Z : Y, steps(path)[0]));
  strew(path, l * 0.45).forEach(({ p, t, at }, i) => {
    u = norm(sub(u, mul(t, dot(u, t))));
    const v = cross(t, u), q = R(at), n = Math.max(4, Math.round((2 * Math.PI * q) / (w * 1.75)));
    for (let k = 0; k < n; k++) {
      const a = ((k + (i % 2) * 0.5) / n) * 2 * Math.PI, e = add(mul(u, Math.cos(a)), mul(v, Math.sin(a)));
      if (dot(e, front) < -0.3) continue;
      const roll = (Math.sin(i * 91.7 + k * 37.3) * 0.5 + 0.5 + i * 0.618) % 1;
      if (roll < (o.fruit ?? 0)) boss(s, add(p, mul(e, q * 0.72)), norm(cross(t, e)), t, e, [l * 0.3, l * (0.3 + roll * 0.2), q * 0.42], { ...o, n: 8 });
      else leaf(s, add(p, add(mul(e, q * 0.84), mul(t, (o.back ? 0.5 : -0.5) * l))), norm(add(mul(t, o.back ? -1 : 1), add(mul(e, 0.03 + roll * 0.06), mul(cross(t, e), (roll - 0.5) * 0.35)))), e, l * (0.9 + roll * 0.25), w, { lift: 0.02 + 0.08 * roll, ...o });
    }
  });
  if (o.ribbon) for (const sg of [-1, 1]) {
    const f = curve(thin, Math.max(2, Math.round((o.ribbon * 8) / thin.length))), T = steps(f), L = f.length - 1;
    let x: V3 = norm(cross(Y, T[0]));
    cable(s, f.map((p, i) => { x = norm(sub(x, mul(T[i], dot(x, T[i])))); const a = sg * ((i / L) * o.ribbon! * Math.PI + 0.6), q = R(i / L) * 1.13; return add(p, add(mul(x, Math.cos(a) * q), mul(cross(T[i], x), Math.sin(a) * q))); }), big * 0.14, { ...o, n: 4 });
  }
  if (o.cuffs) for (const e of [0, path.length - 1]) {
    const t = mul(steps(path)[e], e ? 1 : -1), q = R(e ? 1 : 0), x = norm(cross(t, Z)), y = cross(t, x);
    net(s, ([[1.02, -0.5], [1.16, -0.4], [1.16, -0.18], [0.98, -0.08], [0.94, 0.1], [1.14, 0.24], [1.1, 0.4], [0.55, 0.5], [0, 0.52]] as P2[]).map(([a, b]) => Array.from({ length: 13 }, (_, j): V3 => { const c = (j / 12) * 2 * Math.PI; return add(path[e], add(mul(t, b * q), add(mul(x, Math.cos(c) * q * a), mul(y, Math.sin(c) * q * a)))); })), o);
  }
}
/** closed crown standing at p, 2r wide: band with pearls, leaves, eight pearled arches over a cap, orb and cross */
export function closedCrown(s: Sculpt, p: V3, r: number, o: Skin = {}) {
  s.at({ pos: p, scale: r }, () => {
    turned(s, [0, 0, 0], [[0.8, 0.02], [0.8, 0.4], [0.96, 0.74], [0.68, 1.2], [0, 1.33]], 8, { ...o, far: true });
    turned(s, [0, 0, 0], [[0.8, 0], [0.9, 0.02], [0.9, 0.09], [0.82, 0.12], [0.82, 0.27], [0.9, 0.3], [0.9, 0.36], [0.82, 0.38], [0.97, 0.66], [0.96, 0.95], [0.78, 1.18], [0.45, 1.32], [0, 1.36]], 18, { ...o, ao: 0.8 });
    for (let i = 0; i < 8; i++) s.at({ ry: i * 45 }, () => {
      if (o.front !== null && i > 2 && i < 6) return;
      const arch = curve([[0, 0.36, 0.86], [0, 0.72, 1.05], [0, 1.0, 1.03], [0, 1.25, 0.76], [0, 1.4, 0.38], [0, 1.4, 0.06]], 3);
      cable(s, arch, 0.13, { ...o, n: 6, up: [1, 0, 0], flat: 0.7, front: null });
      for (const { p: q, t } of strew(arch, 0.17)) boss(s, add(q, mul(norm(cross([1, 0, 0], t)), 0.075)), [1, 0, 0], t, norm(cross([1, 0, 0], t)), [0.055, 0.055, 0.07], { ...o, n: 5 });
      boss(s, [0, 0.19, 0.8], [1, 0, 0], Y, Z, [0.09, 0.06, 0.07], { ...o, n: 8 });
      s.at({ ry: 22.5 }, () => { for (const q of [-1, 0, 1]) leaf(s, [0, 0.34, 0.86], norm([q * 0.7, 1, 0.12]), Z, q ? 0.24 : 0.36, 0.08, { ...o, fine: true }); });
    });
    turned(s, [0, 1.36, 0], [[0.12, 0], [0.09, 0.05], [0.2, 0.13], [0.22, 0.24], [0.16, 0.35], [0, 0.4]], 12, o);
    for (const [w, h, y] of [[0.05, 0.28, 1.88], [0.2, 0.06, 1.92]]) plate(s, [[-w, y - h / 2], [w, y - h / 2], [w, y + h / 2], [-w, y + h / 2]], -0.04, 0.04, o);
  });
}
/** hanging cloth through rows of points from its upper edge down, `folds` running down it */
export function cloth(s: Sculpt, rows: V3[][], o: Skin & { folds?: number; amp?: number; seed?: number } = {}) {
  const across = rows.map((r) => curve(r, 28 / (r.length - 1))), g = across[0].map((_, j) => curve(across.map((r) => r[j]), 4)), S = o.seed ?? 0;
  const R = g[0].length, C = g.length;
  net(s, Array.from({ length: R }, (_, i) => g.map((col, j) => {
    const n = norm(cross(sub(g[Math.min(C - 1, j + 1)][i], g[Math.max(0, j - 1)][i]), sub(col[Math.max(0, i - 1)], col[Math.min(R - 1, i + 1)])));
    const v = i / (R - 1), u = j / (C - 1), f = o.folds ?? 5;
    return add(col[i], mul(n, (o.amp ?? 0.04) * (0.35 + 0.65 * v) * (Math.sin((u * f + 0.18 * Math.sin(v * 3 + S)) * 2 * Math.PI + S) + 0.35 * Math.sin(u * f * 4.1 + S * 2))));
  })).reverse(), { crease: 179, ...o });
}
/** outline of overlapping discs [x, y, r] seen from the middle */
export const foils = (discs: V3[], n = 64): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => {
  const a = (i / n) * 2 * Math.PI, [c, e] = [Math.cos(a), Math.sin(a)];
  const R = Math.max(...discs.map(([x, y, r]) => { const b = x * c + y * e, q = r * r - (x * e - y * c) ** 2; return q > 0 ? b + Math.sqrt(q) : 0; }));
  return [c * R, e * R];
});
export const ellipse = (a: number, b: number, n = 48): P2[] => Array.from({ length: n + 1 }, (_, i): P2 => [Math.cos((i / n) * 2 * Math.PI) * a, Math.sin((i / n) * 2 * Math.PI) * b]);
/** outline and its mirror image across x = 0 */
export const twin = (half: P2[]): P2[] => [...half, ...half.filter(([x]) => Math.abs(x) > 1e-6).map(([x, y]): P2 => [-x, y]).reverse()];
