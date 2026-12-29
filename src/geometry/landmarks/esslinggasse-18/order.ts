import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { husks, scroll, shell } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { archivolt } from '../arkaden/kit';
import { bevel, hash, stamp, teeth } from '../palais-ephrussi/kit';
import { coursed } from '../einzelhaus/kit';

/** Members of the front of Esslinggasse 18, floor by floor. Heights over the street were read in two photographs with cameras fitted to the plan. */

export const [BROWN, RIM, LEDGE, PALE, WHITE]: Mat[] = ['#b7a68b', '#b19e81', '#b3997a', '#d6d1c8', '#dedad2'];
export const [IRON, OAK, SASH]: Mat[] = ['metal#25262a', '#2b2622', '#3c3632'];
export const GLASS = '#46525a';
/** plinth, foot of the first cornice and its top, foot and top of the second, balustrade, entablature and its top, second balustrade, beam of the herms, gable, band under the round windows, foot of the frieze, top of the cornice */
export const Y = { plinth: 1.22, a0: 6.16, a1: 6.62, mezz: 6.8, mezzTop: 8.92, b0: 9.42, b1: 10.17, rail1: 11.0, one: 11.0, oneTop: 14.0, cap: 14.28, c1: 15.3, rail2: 16.2, two: 16.2, twoTop: 18.96, herm: 19.2, tooth: 19.72, gable: 20.05, attic: 20.95, spring: 22.9, crown: 23.48, frieze: 24.42, eave: 25.3 };

/** block with a smooth margin round a field that looks eaten by worms */
function pecked(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, seed: number): void {
  const t = 0.94 + 0.1 * hash(x0 * 3.7 + seed, y0 * 5.1);
  const rim = Math.min(0.03, (y1 - y0) * 0.1);
  const ring = (e: number, z: number): V3[] => [[x0 + e, y0 + e, z], [x1 - e, y0 + e, z], [x1 - e, y1 - e, z], [x0 + e, y1 - e, z]];
  const [a, b, c] = [ring(0, 0), ring(rim, d), ring(rim + 0.028, d)];
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; p.quad(m, a[i], a[k], b[k], b[i], t * [0.84, 0.96, 1.04, 0.96][i]); p.quad(m, b[i], b[k], c[k], c[i], t); }
  const [n, r] = [Math.max(2, Math.round((x1 - x0) / 0.105)), Math.max(3, Math.round((y1 - y0) / 0.09))];
  const g = rim + 0.028;
  const at = (i: number, j: number): V3 => { const edge = !i || !j || i === n || j === r; const o = edge ? 0 : 1; return [x0 + g + ((x1 - x0 - 2 * g) * (i + o * 0.7 * (hash(i + seed, j + x0) - 0.5))) / n, y0 + g + ((y1 - y0 - 2 * g) * (j + o * 0.6 * (hash(i + y0, j + seed * 3) - 0.5))) / r, d + o * (hash(i * 1.3 + seed + x0, j * 2.1 + y0) > 0.42 ? 0.034 : 0.004)]; };
  for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) p.quad(m, at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), t * (0.9 + 0.16 * hash(i + x0 * 2, j + y0 * 3)));
}

/** wedge of an arch with a pecked face between two radii */
function wedge(p: Part, m: Mat, x: number, y: number, r0: number, r1: number, a0: number, a1: number, d: number, seed: number): void {
  const [n, k0] = [6, 3];
  const g = 0.012 / r1;
  const at = (i: number, j: number, z: number, e: number): V3 => {
    const mid = i > 0 && i < n && j > 0 && j < k0;
    const r = r0 + e + ((r1 - r0 - 2 * e) * i) / n + (mid ? (hash(i + seed, j * 3.3) - 0.5) * 0.1 : 0);
    const a = a0 + g + e / r + ((a1 - a0 - 2 * g - (2 * e) / r) * j) / k0;
    return [x - r * Math.cos(a), y + r * Math.sin(a), z + (mid ? (hash(seed, i * 7 + j) > 0.45 ? 0.04 : 0.004) : 0)];
  };
  const t = 0.93 + 0.12 * hash(seed, r1);
  for (let i = 0; i < n; i++) for (let j = 0; j < k0; j++) p.quad(m, at(i, j, d, 0.035), at(i, j + 1, d, 0.035), at(i + 1, j + 1, d, 0.035), at(i + 1, j, d, 0.035), t);
  const [o, f] = [0, 0.035].map((e, k) => [at(0, 0, k * d, e), at(0, k0, k * d, e), at(n, k0, k * d, e), at(n, 0, k * d, e)]);
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; p.quad(m, o[i], o[k], f[k], f[i], t * 0.92); }
}

/** bossed wall in courses; `arches` are [middle, springing, outer radius of the arch ring, half width under it] */
export function bosses(p: Part, x0: number, x1: number, y0: number, y1: number, h: number, len: number, holes: Win[], arches: Array<[number, number, number, number]> = []): void {
  const rows = Math.round((y1 - y0) / h);
  const s = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [lo, hi] = [y0 + r * s, y0 + (r + 1) * s];
    const cut = arches.flatMap(([x, y, R, w]): Win[] => (hi <= y + 0.05 ? [{ x, w: 2 * w, lo, hi }] : lo < y + R ? [{ x, w: 2 * Math.max(lo < y ? w : 0, Math.sqrt(Math.max(0, R * R - Math.max(0, lo - y) ** 2)) + 0.02), lo, hi }] : []));
    coursed(x0, x1, lo, hi, s, len, [...holes, ...cut], (a, b, c, d, _, i) => pecked(p, BROWN, a + 0.012, b - 0.012, c + 0.012, d - 0.012, 0.085, r * 3 + i));
  }
}

/** round-headed doorway: moulded frame, bossed wedges, lion's head on the keystone */
export function portal(p: Part, x: number, w: number, spring: number): void {
  const r = w / 2;
  for (const s of [-1, 1]) for (const [a, b, d] of [[0, 0.09, 0.05], [0.09, 0.2, 0.1], [0.2, 0.26, 0.13]]) p.box(RIM, Math.min(x + s * (r + a), x + s * (r + b)), Math.max(x + s * (r + a), x + s * (r + b)), 0.0, spring, 0, d);
  archivolt(p, RIM, x, spring, [[r, r + 0.09, 0.05], [r + 0.09, r + 0.2, 0.1], [r + 0.2, r + 0.26, 0.13]], 0, 0, Math.PI, 26);
  const n = 17;
  const [a, R] = [Math.PI / n, r + 0.8];
  for (let i = 0; i < n; i++) if (i !== (n - 1) / 2) wedge(p, BROWN, x, spring, r + 0.27, R, i * a, (i + 1) * a, 0.1, i + x);
  // keystone
  const [k0, k1] = [spring + r - 0.02, spring + R + 0.06];
  bevel(p, RIM, [[x - 0.16, k0], [x + 0.16, k0], [x + 0.23, k1], [x - 0.23, k1]], 0, 0.26, 0.03);
  p.box(RIM, x - 0.27, x + 0.27, k1 - 0.06, k1 + 0.02, 0, 0.34);
  stamp(p, 'e18lion', x, k0 + 0.46, 0.24, (q) => { mask(q, RIM, 0, 0, 0, 0.66, true); for (const s of [-1, 1]) leaf(q, RIM, [s * 0.05, -0.26], [s * 0.13, -0.44], 0.5, 0, 0.06, s * 0.1, true); });
}
export const outer = (w: number): number => w / 2 + 0.82;

/** iron lattice in the round head of a door */
export function fan(p: Part, x: number, y: number, r: number, z: number): void {
  p.detail(0.03, () => {
    for (const s of [-1, 1]) for (let c = -2 * r; c <= 2 * r; c += 0.24) {
      // y = s * k * x + c, steeper than half a right angle, cut by the arch and its foot
      const k = 1.35 * s;
      const q = [1 + k * k, 2 * k * c, c * c - r * r];
      const disc = q[1] ** 2 - 4 * q[0] * q[2];
      if (disc <= 0) continue;
      let [a, b] = [(-q[1] - Math.sqrt(disc)) / 2 / q[0], (-q[1] + Math.sqrt(disc)) / 2 / q[0]];
      const zero = -c / k;
      if (s > 0) a = Math.max(a, zero); else b = Math.min(b, zero);
      if (b - a > 0.05) p.limb(IRON, [x + a, y + k * a + c, z], [x + b, y + k * b + c, z], 0.013, 0.013, 4);
    }
  });
}

const BALUSTER: Pt2[] = [[0.075, 0], [0.075, 0.05], [0.04, 0.08], [0.085, 0.17], [0.09, 0.24], [0.045, 0.32], [0.06, 0.345], [0.045, 0.37], [0.085, 0.45], [0.08, 0.5], [0.04, 0.58], [0.075, 0.61], [0.075, 0.65]];
/** balusters on a rail between two pedestals */
export function parapet(p: Part, x0: number, x1: number, y: number, h: number, z: number): void {
  p.box(PALE, x0, x1, y, y + 0.08, z - 0.1, z + 0.1); p.box(PALE, x0, x1, y + h - 0.12, y + h, z - 0.11, z + 0.11, true);
  const n = Math.max(2, Math.round((x1 - x0) / 0.19));
  for (let i = 0; i < n; i++) stamp(p, `e18bal${h.toFixed(2)}`, x0 + ((i + 0.5) * (x1 - x0)) / n, y + 0.08, z, (q) => q.lathe(PALE, BALUSTER.map(([r, v]): Pt2 => [r, (v * (h - 0.2)) / 0.65]), 0, 0, 10));
}
/** pedestal with a moulded foot and head */
export function pedestal(p: Part, x: number, w: number, y: number, h: number, d: number): void {
  p.box(PALE, x - w / 2, x + w / 2, y, y + h, 0, d);
  const ring: Pt2[] = [[x - w / 2, 0], [x - w / 2, d], [x + w / 2, d], [x + w / 2, 0]];
  p.run(ring, [[0.03, y], [0.03, y + 0.09], [0, y + 0.13]], PALE);
  p.run(ring, [[0, y + h - 0.14], [0.03, y + h - 0.1], [0.06, y + h - 0.05], [0.06, y + h], [0, y + h + 0.012]], PALE);
}
/** Ionic pilaster: moulded foot, plain shaft, scrolls rolled to both sides */
export function ionic(p: Part, x: number, y0: number, y1: number): void {
  const [w, d, c] = [0.38, 0.13, y1 - 0.3];
  p.box(PALE, x - w / 2, x + w / 2, y0, c, 0, d);
  p.run([[x - w / 2, 0], [x - w / 2, d], [x + w / 2, d], [x + w / 2, 0]], [[0.06, y0], [0.06, y0 + 0.09], [0.03, y0 + 0.13], [0.05, y0 + 0.19], [0, y0 + 0.25]], PALE);
  stamp(p, 'e18ionic', x, c, 0, (q) => {
    q.box(PALE, -0.2, 0.2, 0, 0.05, 0, d + 0.02); q.box(PALE, -0.19, 0.19, 0.05, 0.3, 0, d + 0.03);
    // egg moulding between the scrolls, slab on top
    for (const u of [-0.08, 0, 0.08]) q.ball(PALE, [u, 0.12, d + 0.03], [0.035, 0.045, 0.03], 6);
    for (const s of [-1, 1]) { q.arc(PALE, s * 0.235, 0.13, 0, 0.115, -0.02, d + 0.07, 0, Math.PI * 2, 18); q.arc(PALE, s * 0.235, 0.13, 0.075, 0.118, d + 0.07, d + 0.1, 0, Math.PI * 2, 18); q.arc(PALE, s * 0.235, 0.13, 0, 0.03, d + 0.07, d + 0.1, 0, Math.PI * 2, 10); }
    q.box(PALE, -0.24, 0.24, 0.19, 0.25, 0, d + 0.09); q.box(PALE, -0.29, 0.29, 0.25, 0.3, 0, d + 0.13);
  });
}
/** herm as far as it is stonework: tapering shaft, scroll behind the bust, basket capital; the bust itself is a sculpture */
export const herm = (p: Part, x: number, y0: number, y1: number): void => stamp(p, 'e18herm', x, y0, 0, (q) => {
  const h = y1 - y0;
  const bust = 1.62;
  q.box(PALE, -0.17, 0.17, 0, h, 0, 0.1);
  q.box(PALE, -0.18, 0.18, 0, 0.09, 0, 0.34); q.box(PALE, -0.14, 0.14, 0.09, 0.16, 0, 0.3);
  // shaft, broader upwards, front panel framed
  const at = (u: number, v: number, e: number): V3 => { const w = 0.085 + (0.075 * (v - 0.16)) / (bust - 0.16); return [u * (w - e), v, 0.2 + (0.13 * (v - 0.16)) / (bust - 0.16) - (e ? 0.018 : 0)]; };
  const [a, b] = [0.16, bust];
  q.quad(PALE, at(-1, a, 0), at(1, a, 0), at(1, b, 0), at(-1, b, 0)); q.quad(PALE, at(-1, a + 0.05, 0.02), at(1, a + 0.05, 0.02), at(1, b - 0.2, 0.02), at(-1, b - 0.2, 0.02), 0.85);
  for (const s of [-1, 1]) { const [c, d] = [at(s, a, 0), at(s, b, 0)]; const [e, f]: V3[] = [[c[0], a, 0.08], [d[0], b, 0.08]]; q.quad(PALE, ...((s > 0 ? [c, e, f, d] : [e, c, d, f]) as [V3, V3, V3, V3]), 0.9); q.limb(PALE, [c[0] * 0.9, a, c[2]], [d[0] * 0.9, b, d[2]], 0.014, 0.018, 5); }
  husks(q, PALE, 0, bust - 0.04, 0.34, 0.95, 0.13);
  q.box(PALE, -0.18, 0.18, bust, bust + 0.05, 0, 0.36);
  // scroll at the back of the bust
  scroll(q, PALE, 0, bust + 0.05, h - 0.3, 0.08, 0.17, 0.3);
  // basket of upright leaves under a slab
  q.lathe(PALE, [[0.11, h - 0.36], [0.13, h - 0.33], [0.13, h - 0.29], [0.17, h - 0.2], [0.23, h - 0.09], [0.24, h - 0.06]], 0, 0.2, 16);
  for (let i = -2; i <= 2; i++) { const t = i * 0.6; leaf(q, PALE, [Math.sin(t) * 0.12, h - 0.31], [Math.sin(t) * 0.22, h - 0.09], 0.34, 0.2 + Math.cos(t) * 0.13, 0.08, 0, true); }
  q.box(PALE, -0.25, 0.25, h - 0.06, h, 0, 0.45);
});

/** entablature over the pilasters, broken forward over each window: beam in three steps, plain frieze, teeth, slab */
export function beam(p: Part, x0: number, x1: number, y: number, top: number, d: number): void {
  p.box(PALE, x0, x1, y, top, 0, d);
  const ring: Pt2[] = [[x0, 0], [x0, d], [x1, d], [x1, 0]];
  p.run(ring, [[0, y], [0.02, y], [0.02, y + 0.1], [0.045, y + 0.11], [0.045, y + 0.21], [0.09, y + 0.25], [0.09, y + 0.28], [0, y + 0.3]], PALE);
  p.run(ring, [[0, top - 0.52], [0.04, top - 0.48], [0.04, top - 0.35]], PALE);
  teeth(p, PALE, ring, top - 0.45, top - 0.36, 0.02, 0.09, 0.105);
  p.run(ring, [[0.04, top - 0.35], [0.12, top - 0.33], [0.24, top - 0.3], [0.24, top - 0.18], [0.27, top - 0.16], [0.33, top - 0.04], [0.33, top], [0, top + 0.02]], PALE);
}
/** low gable over the herms */
export function gable(p: Part, x: number, half: number, y: number, rise: number, d: number): void {
  p.prism(PALE, [[x - half + 0.25, y], [x + half - 0.25, y], [x, y + rise - 0.13]], 0, d + 0.02);
  for (const s of [-1, 1]) for (const [lift, t, out] of [[0, 0.09, d + 0.24], [0.09, 0.07, d + 0.32]]) {
    const o: Pt2[] = [[x + s * half, y + lift - 0.03], [x + s * half, y + lift + t], [x, y + rise + lift + t - 0.1], [x, y + rise + lift - 0.13]];
    p.prism(PALE, s > 0 ? o : o.reverse(), 0, out);
  }
}
/** arched window of the top floor: pilasters with imposts, moulded arch, head on the keystone */
export function round(p: Part, x: number, w: number): void {
  const r = w / 2;
  for (const s of [-1, 1]) { const e = x + s * (r + 0.13); p.box(WHITE, e - 0.13, e + 0.13, Y.attic, Y.spring - 0.12, 0, 0.07); p.box(WHITE, e - 0.16, e + 0.16, Y.spring - 0.14, Y.spring - 0.07, 0, 0.1); p.box(WHITE, e - 0.18, e + 0.18, Y.spring - 0.07, Y.spring, 0, 0.13); }
  archivolt(p, WHITE, x, Y.spring, [[r, r + 0.1, 0.04], [r + 0.1, r + 0.21, 0.08], [r + 0.21, r + 0.27, 0.12]], 0, 0, Math.PI, 20);
  stamp(p, 'e18key', x, Y.spring + r, 0, (q) => { bevel(q, WHITE, [[-0.08, -0.02], [0.08, -0.02], [0.13, 0.36], [-0.13, 0.36]], 0, 0.17, 0.02); q.box(WHITE, -0.16, 0.16, 0.34, 0.4, 0, 0.22); mask(q, WHITE, 0, 0.18, 0.15, 0.26); });
}
/** great cornice: brackets with leaves and scrolls, garlands of fruit between, teeth over them, slab */
export function cornice(p: Part, l: number, n: number): void {
  const path: Pt2[] = [[0, 0], [l, 0]];
  const y = Y.frieze;
  p.run(path, [[0, y - 0.32], [0.05, y - 0.3], [0.05, y - 0.1], [0.12, y - 0.04], [0.12, y], [0.02, y + 0.03]], WHITE);
  p.run(path, [[0.02, y + 0.44], [0.08, y + 0.47], [0.08, y + 0.6]], WHITE); teeth(p, WHITE, path, y + 0.48, y + 0.58, 0.05, 0.16, 0.12);
  const s = (l - 0.3) / (n - 1);
  for (let i = 0; i < n; i++) {
    const x = 0.15 + i * s;
    stamp(p, 'e18console', x, y - 0.02, 0, (q) => { scroll(q, WHITE, 0, -0.06, 0.6, 0.02, 0.62, 0.31); q.box(WHITE, -0.19, 0.19, 0.55, 0.62, 0, 0.68); palmette(q, WHITE, 0, 0.3, 0.42, 0.28, 0.2, 0.05, 5); });
    if (i + 1 < n) stamp(p, 'e18fruit', x + s / 2, y + 0.38, 0.06, (q) => { festoon(q, WHITE, -s / 2 + 0.2, s / 2 - 0.2, 0, 0, 0.22, 0.11); for (const e of [-1, 1]) rosette(q, WHITE, e * (s / 2 - 0.2), 0.01, 0, 0.06); shell(q, WHITE, 0, -0.02, 0, 0.09); });
  }
  p.run(path, [[0.08, y + 0.6], [0.66, y + 0.6], [0.66, y + 0.7], [0.72, y + 0.72], [0.72, y + 0.76], [0.84, y + 0.86], [0.84, y + 0.88], [0.86, Y.eave - 0.01], [0.3, Y.eave + 0.03], [-0.4, Y.eave + 0.05]], ['', '', '', '', '', '', '', '', ''].map((_, i): Mat => (i > 6 ? 'metal#6f7674' : WHITE)));
}
