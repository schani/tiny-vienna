import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { roofAt } from '../../heroes/palaceKit';
import { cliffs, gutter, hash, light, mould, mound } from '../schottenstift/kit';
import { C, Y } from './fronts';
import { FACES } from './roofs';

/** Copper roof rebuilt in 2019-21: a steep lower slope with a row of dormers, a flatter one above; within it the courts under glass and the raised blocks behind them. */

/** corners of the eaves: Schottengasse/Ring, Hohenstaufengasse, Hessgasse, Ring */
export const EAVES: Pt2[] = [[-527.6, -858.8], [-495.8, -811.8], [-426.6, -867.3], [-455.6, -909]];
const RIDGE: Pt2[] = [[-517.3, -858], [-494, -821], [-435.8, -867.9], [-456.5, -899.4]];
const BREAK = 30.7;
const TOP = 33.7;

/** where the four slopes are broken by the higher middle parts, metres from the left end of each side */
export type Gap = [number, number] | null;

export function roofs(p: Part, gaps: Gap[]) {
  const foot = offset(EAVES, -0.35, true);
  const knee = offset(EAVES, -2, true);
  const at = (q: Pt2, y: number): V3 => [q[0], y, q[1]];
  const up = offset(EAVES, -2.02, true);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    // lower slope bells out a little at its foot
    const mid = offset(EAVES, -1.0, true);
    p.quad(C.patina, at(foot[i], Y.eave + 0.05), at(foot[j], Y.eave + 0.05), at(mid[j], 27.4), at(mid[i], 27.4));
    p.quad(C.patina, at(mid[i], 27.4), at(mid[j], 27.4), at(knee[j], BREAK), at(knee[i], BREAK));
    // the upper slope stops at the middle part, whose flat roof lies lower than the ridge
    const g = gaps[i];
    const len = Math.hypot(EAVES[j][0] - EAVES[i][0], EAVES[j][1] - EAVES[i][1]);
    const on = (s: number, r: boolean): V3 => {
      const [a, b] = r ? [RIDGE[i], RIDGE[j]] : [up[i], up[j]];
      // foot of the perpendicular on either line
      const [ux, uz] = [(EAVES[j][0] - EAVES[i][0]) / len, (EAVES[j][1] - EAVES[i][1]) / len];
      const q = (c: Pt2) => (c[0] - EAVES[i][0]) * ux + (c[1] - EAVES[i][1]) * uz;
      const t = (s - q(a)) / (q(b) - q(a));
      return [a[0] + (b[0] - a[0]) * t, r ? TOP : BREAK + 0.1, a[1] + (b[1] - a[1]) * t];
    };
    if (!g) p.quad(C.patina, at(up[i], BREAK + 0.1), at(up[j], BREAK + 0.1), at(RIDGE[j], TOP), at(RIDGE[i], TOP));
    else {
      p.quad(C.patina, at(up[i], BREAK + 0.1), on(g[0], false), on(g[0], true), at(RIDGE[i], TOP));
      p.quad(C.patina, on(g[1], false), at(up[j], BREAK + 0.1), at(RIDGE[j], TOP), on(g[1], true));
      for (const s of g) { const [a, b] = [on(s, false), on(s, true)]; p.tri(C.stone, [a[0], 30.6, a[2]], [b[0], 30.6, b[2]], b); p.tri(C.stone, [b[0], 30.6, b[2]], [a[0], 30.6, a[2]], b); p.tri(C.stone, [a[0], 30.6, a[2]], b, a); p.tri(C.stone, [a[0], 30.6, a[2]], a, b); }
      const [a, b] = [on(g[0], true), on(g[1], true)];
      p.quad(C.stone, [a[0], 30.6, a[2]], [b[0], 30.6, b[2]], b, a);
    }
    p.limb(C.green, at(knee[i], BREAK), at(RIDGE[i], TOP), 0.11, 0.11, 8);
    p.limb(C.green, at(foot[i], Y.eave + 0.05), at(mid[i], 27.4), 0.1, 0.1, 8);
    p.limb(C.green, at(mid[i], 27.4), at(knee[i], BREAK), 0.1, 0.1, 8);
    p.limb(C.green, at(RIDGE[i], TOP), at(RIDGE[j], TOP), 0.12, 0.12, 8);
    // copper urn on each end of the ridges
    const [x, z] = RIDGE[i];
    p.lathe(C.green, [[0.34, TOP - 0.2], [0.34, TOP + 0.15], [0.16, TOP + 0.25], [0.1, TOP + 0.6], [0.2, TOP + 0.7], [0.1, TOP + 0.8], [0.3, TOP + 1.05], [0.42, TOP + 1.4], [0.36, TOP + 1.75], [0.14, TOP + 2], [0, TOP + 2.1]], x, z, 10);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; p.ball(C.green, [x + Math.sin(a) * 0.32, TOP + 1.45 + 0.12 * (k % 2), z + Math.cos(a) * 0.32], [0.16, 0.2, 0.16], 6); }
    p.on(EAVES[i], EAVES[j], (q, len) => slope(q, len, gaps[i], i));
  }
  gutter(p, C.green, EAVES.map((q): Pt2 => q), Y.eave + 0.03, true, 0.1);
}

/** cornice of the break, dormers, eyebrow lights, snow rails along one side */
function slope(p: Part, len: number, gap: Gap, side: number) {
  const runs: Pt2[] = gap ? [[2, gap[0]], [gap[1], len - 2]] : [[2, len - 2]];
  for (const [a, b] of runs) {
    mould(p, C.green, a, b, [[0, BREAK - 0.62], [0.06, BREAK - 0.6], [0.06, BREAK - 0.42], [0.2, BREAK - 0.32], [0.2, BREAK - 0.1], [0.3, BREAK], [0.3, BREAK + 0.1], [-0.4, BREAK + 0.22]], -1.98);
    p.dentils(C.green, a, b, BREAK - 0.42, BREAK - 0.28, -1.95, -1.78, 0.36, 0.2);
    // snow rails and a ladder hook here and there on the upper slope
    for (const [d, y] of [[3.0, 0.16], [5.6, 0.42]]) {
      const h = BREAK + 0.1 + (TOP - BREAK) * y;
      for (const o of [0.1, 0.22]) p.box(C.green, a + d, b - d, h + o, h + o + 0.035, -2 - d * 0.98, -1.97 - d * 0.98);
      for (let x = a + d; x <= b - d; x += 1.6) p.box(C.green, x - 0.02, x + 0.02, h - 0.1, h + 0.28, -2.04 - d * 0.98, -1.98 - d * 0.98);
    }
  }
  void side;
}

/** copper dormer before the lower slope: double window between pilasters under a low gable with a palmette */
export function dormer(p: Part, x: number) {
  const [z, w] = [-0.72, 1.12];
  const o = { x, w: 1.62, lo: 27.05, hi: 28.95 };
  p.wall(C.green, x - w, x + w, 26.3, 29.45, [o], z, 0.2);
  for (const s of [-1, 1]) p.quad(C.green, [x + s * w, 26.3, s > 0 ? z : -2.1], [x + s * w, 26.3, s > 0 ? -2.1 : z], [x + s * w, 29.7, s > 0 ? -2.1 : z], [x + s * w, 29.7, s > 0 ? z : -2.1], 0.9);
  light(p, o, z, { frame: C.green, sash: C.sash, w: 0.12, d: 0.06, deep: 0.16, sill: 0.12, cols: 4, rows: 3, bar: 0.055 });
  p.box(C.sash, x - 0.045, x + 0.045, o.lo, o.hi, z - 0.16, z - 0.08);
  for (const s of [-1, 1]) {
    p.box(C.green, x + s * 1.0 - 0.1, x + s * 1.0 + 0.1, 26.6, 29.3, z, z + 0.08);
    // little scrolls at the foot
    p.arc(C.green, x + s * 1.2, 26.75, 0.02, 0.16, z - 0.1, z + 0.06, 0, Math.PI * 2);
  }
  mould(p, C.green, x - w - 0.12, x + w + 0.12, [[0, 29.2], [0.08, 29.24], [0.1, 29.4], [0.26, 29.46], [0.28, 29.6], [0, 29.64]], z);
  p.prism(C.green, [[x - w - 0.1, 29.62], [x + w + 0.1, 29.62], [x + 0.35, 30], [x - 0.35, 30]], -2.05, z + 0.12);
  p.ball(C.green, [x, 29.78, z + 0.12], [0.2, 0.14, 0.06], 8);
  for (const s of [-1, 1]) p.ball(C.green, [x + s * 0.42, 29.72, z + 0.12], [0.22, 0.07, 0.04], 6);
}

/** eyebrow light in the upper slope */
export function eyebrow(p: Part, x: number) {
  const [y, z, r] = [BREAK + 0.62, -3.3, 0.72];
  const n = 12;
  const rim = (k: number, d: number): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = (Math.PI * i) / n; return [x + Math.cos(a) * r * 1.25 * k, y + Math.sin(a) * r * 0.85 * k + d]; });
  const [o, i] = [rim(1.2, 0), rim(0.86, 0.02)];
  p.curve(() => { for (let k = 0; k < n; k++) p.quad(C.green, [...o[k], z + 0.1], [...o[k + 1], z + 0.1], [o[k + 1][0], o[k + 1][1], z - 2.2], [o[k][0], o[k][1], z - 2.2]); });
  for (let k = 0; k < n; k++) p.quad(C.green, [...i[k], z + 0.1], [...o[k], z + 0.1], [...o[k + 1], z + 0.1], [...i[k + 1], z + 0.1]);
  for (let k = 0; k < n; k++) p.tri('glass#39454a', [x, y, z + 0.02], [...i[k], z + 0.02], [...i[k + 1], z + 0.02]);
  for (const s of [-0.35, 0, 0.35]) p.box(C.green, x + s - 0.025, x + s + 0.025, y, y + 0.55 - Math.abs(s) * 0.3, z + 0.02, z + 0.07);
  p.box(C.green, x - 1.1, x + 1.1, y - 0.22, y + 0.02, z - 0.2, z + 0.14);
}

const GREY = 'seam#7d8386';
/** what lies behind the ridges: inner slopes, glazed halls, terraces, the raised block with its plant */
export function inside(p: Part) {
  const kept = FACES.filter((f) => {
    const [x, z] = [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length];
    // the outer slopes and the middle parts are drawn by hand
    return !EAVES.some((a, i) => { const b = EAVES[(i + 1) % 4]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const d = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / l; return Math.abs(d) < 7.2 && f.some((v) => Math.abs(((b[0] - a[0]) * (v[1] - a[1]) - (b[1] - a[1]) * (v[0] - a[0])) / l) < 2.4); });
  }).map((f) => f.map((v): V3 => (v[2] > 32.5 && v[2] < 33.3 ? [v[0], v[1], TOP - 0.05] : v)));
  const mid = (f: V3[]): Pt2 => [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length];
  const skin = (f: V3[], s: number): Mat => {
    const [x, z] = mid(f);
    const high = Math.max(...f.map((v) => v[2]));
    if (Math.hypot(x + 476, z + 861) < 7 && high < 30.5 && s > 0.1) return 'sky#6d8fa6';
    if (high < 11) return '#8d908c';
    if (high > 19 && high < 22.5) return s > 0.02 ? '#c9c4b8' : '#d8d5cc';
    if (high > 34) return '#8a8f91';
    return s > 0.1 ? GREY : '#b9b1a2';
  };
  p.faces(kept, skin, Infinity, '#b9b1a2');
  cliffs(p, kept, { ring: EAVES, base: 8, wall: '#e6e2d8', rows: [[10.9, 13.1], [14.6, 17.4], [18.7, 20.9], [22, 24.2], [26.2, 28.2], [30.2, 31.9]], w: 1.7, pitch: 3.3, look: { frame: '#d8d3c7', sash: C.sash, w: 0, deep: 0.16, sill: 0.1, cols: 2 }, trim: '#d8d3c7' });
  // glazing bars of the pyramid
  const apex: V3 = [-475.7, 29.95, -860.9];
  const base: Pt2[] = [[-467.6, -859.7], [-476.9, -852.2], [-483.9, -862.2], [-474.6, -869.7]];
  base.forEach((a, i) => {
    const b = base[(i + 1) % 4];
    p.limb('#eceeec', [a[0], 26.55, a[1]], apex, 0.12, 0.1, 6);
    p.limb('#eceeec', [a[0], 26.55, a[1]], [b[0], 26.55, b[1]], 0.12, 0.12, 6);
    for (let k = 1; k < 6; k++) {
      const t = k / 6;
      const [x, z] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const e = Math.min(t, 1 - t) * 2;
      p.limb('#cfd6d6', [x, 26.58, z], [x + (apex[0] - x) * e * 0.96, 26.58 + (apex[1] - 26.58) * e * 0.96, z + (apex[2] - z) * e * 0.96], 0.035, 0.035, 5);
      const u = (q: Pt2): V3 => [q[0] + (apex[0] - q[0]) * t, 26.6 + (apex[1] - 26.6) * t, q[1] + (apex[2] - q[1]) * t];
      p.limb('#cfd6d6', u(a), u(b), 0.03, 0.03, 5);
    }
  });
  // planted strips and terraces on the low roofs, as the aerial photograph shows them
  const slab = (m: Mat, ring: Pt2[], h: number, rim?: Mat): number => {
    const c: Pt2 = [ring.reduce((t, q) => t + q[0], 0) / ring.length, ring.reduce((t, q) => t + q[1], 0) / ring.length];
    const y = roofAt(kept, ...c);
    p.faces([ring.map(([x, z]): V3 => [x, z, y + h])], () => m, y - 0.05, rim ?? m);
    if (rim) ring.forEach((q, i) => { const e = ring[(i + 1) % ring.length]; p.limb(rim, [q[0], y + h, q[1]], [e[0], y + h, e[1]], 0.14, 0.14, 4); });
    return y + h;
  };
  slab('#b9ad97', [[-501.6, -850.5], [-486.1, -861.3], [-479.1, -851.3], [-494.1, -840.2]], 0.35, '#8f9290');
  slab('#a99f8b', [[-472.6, -872], [-457.1, -883.5], [-450.6, -873], [-463.6, -862]], 0.12, '#8f9290');
  const beds: Pt2[][] = [[[-505.4, -858], [-491.8, -867.4], [-486.4, -861.8], [-501.7, -851]], [[-493.7, -839.8], [-479.1, -850.6], [-473.4, -844.2], [-488.8, -833.2]], [[-478.6, -877.2], [-458.6, -890.4], [-454.4, -885.6], [-472.5, -872.8]], [[-465.2, -861.6], [-447.6, -873.4], [-444.4, -868.8], [-459.4, -855]]];
  beds.forEach((b, k) => {
    const y = slab('rub#4d5741', b, 0.3, '#6f716c');
    // sedum and low tufts
    p.detail(0.3, () => {
      for (let i = 0; i < 40; i++) {
        const [u, v] = [0.04 + 0.92 * hash(i, k + 5), 0.08 + 0.84 * hash(i, k + 9)];
        const on = (j: 0 | 1) => (b[0][j] * (1 - u) + b[1][j] * u) * (1 - v) + (b[3][j] * (1 - u) + b[2][j] * u) * v;
        const r = 0.22 + 0.3 * hash(i, k);
mound(p, on(0), y, on(1), r, r * 0.6, 9, ['#5d6b45', '#6f7448', '#47553a', '#7d6f4a'], 0.12);
      }
    });
  });
  // awnings of the roof terrace and its timber pergola
  const A: Pt2[] = [[-469.6, -869.5], [-463.6, -874], [-458.4, -866.5], [-464.6, -861.8]];
  const ya = roofAt(kept, -464, -868) + 2.9;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const on = (u: number, v: number): Pt2 => { const at = (k: 0 | 1) => (A[0][k] * (1 - u) + A[1][k] * u) * (1 - v) + (A[3][k] * (1 - u) + A[2][k] * u) * v; return [at(0), at(1)]; };
    const q = [on(i / 2 + 0.02, j / 2 + 0.02), on(i / 2 + 0.48, j / 2 + 0.02), on(i / 2 + 0.48, j / 2 + 0.48), on(i / 2 + 0.02, j / 2 + 0.48)];
    p.faces([q.map(([x, z]): V3 => [x, z, ya + 0.12])], () => '#f1f0ec', ya, '#e4e3de');
    p.faces([q.map(([x, z]): V3 => [x, z, ya])], () => '#d9d8d2', Infinity, '#e4e3de');
    for (const [x, z] of q) p.limb('#dcdcd8', [x, ya - 3, z], [x, ya + 0.02, z], 0.05, 0.05, 6);
  }
  const P: Pt2[] = [[-460.6, -872], [-454.6, -876], [-452.1, -873], [-458.1, -868.5]];
  const yp = roofAt(kept, -456, -872) + 0.1;
  P.forEach((q, i) => { const e = P[(i + 1) % 4]; p.limb('#8a6a48', [q[0], yp + 0.45, q[1]], [e[0], yp + 0.45, e[1]], 0.32, 0.32, 4); });
  slab('rub#55613f', P, 0.45);
  // cooling plant and vents on the terraces
  for (const [x, z, w, d, t, nx, ny] of [[-468.2, -851.6, 6.4, 2.6, 0.67, 4, 1], [-463.6, -846.2, 4.2, 2, 0.67, 3, 1], [-501, -841.6, 4, 1.8, 0.98, 2, 1], [-497.6, -833.4, 2.6, 1.6, 0.98, 2, 1], [-449.5, -851.3, 3.2, 1.8, 0.67, 2, 1]] as number[][]) {
    const y = roofAt(kept, x, z);
    if (y > 5) p.plant(x, z, y, w, d, t, nx, ny, 1.4);
  }
  for (let i = 0; i < 22; i++) {
    const [x, z] = [-512 + 78 * hash(i, 1), -892 + 72 * hash(i, 2)];
    const y = roofAt(kept, x, z);
    if (y < 24 || y > 34) continue;
    p.lathe('metal#a8adad', [[0.14, y - 0.2], [0.14, y + 0.55], [0.22, y + 0.58], [0.2, y + 0.74], [0, y + 0.8]], x, z, 8);
  }
}
