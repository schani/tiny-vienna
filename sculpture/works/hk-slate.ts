import type { Sculpt } from '../lib/sculpt.ts';
import type { V3 } from './alt-lib.ts';
import { rand, type P2 } from './hk-lib.ts';

/** Bas-reliefs traced from straightened photographs, one pixel a millimetre: x to the right, y down from the upper edge, heights over the ground of the panel. */
const LEAD = '#767c80';
export const pts = (v: number[]): P2[] => Array.from({ length: v.length / 2 }, (_, i): P2 => [v[2 * i], v[2 * i + 1]]);
/** smooth curve through the points */
export const curve = (p: P2[], closed: boolean, n = 5): P2[] => {
  if (p.length < 3) return p; const o: P2[] = [], N = p.length, at = (i: number) => (closed ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]);
  for (let i = 0; i < (closed ? N : N - 1); i++) { const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (j: 0 | 1) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3); o.push([f(0), f(1)]); } }
  if (!closed) o.push(p[N - 1]); return o;
};
export class Slate {
  W: number; H: number; Q: number; NX: number; NY: number; h: Float32Array; m: Uint8Array | null = null;
  constructor(W: number, H: number, Q: number) { this.W = W; this.H = H; this.Q = Q; this.NX = Math.round(W / Q) + 1; this.NY = Math.round(H / Q) + 1; this.h = new Float32Array(this.NX * this.NY); }
  private box(p: P2[], r: number, f: (c: number, x: number, y: number) => void) {
    const { Q, NX, NY } = this;
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]), i0 = Math.max(0, Math.floor((Math.min(...xs) - r) / Q)), i1 = Math.min(NX - 1, Math.ceil((Math.max(...xs) + r) / Q)), j0 = Math.max(0, Math.floor((Math.min(...ys) - r) / Q)), j1 = Math.min(NY - 1, Math.ceil((Math.max(...ys) + r) / Q));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * NX + i, i * Q, j * Q);
  }
  /** a form with the traced outline: from the level z it rises by h, rounded over r from the edge; later marks stay on it. hard: corners instead of curves */
  form(z: number, h: number, r: number, v: number[], o: { hard?: boolean; over?: boolean; tilt?: (x: number, y: number) => number } = {}): Uint8Array {
    const p = o.hard ? pts(v) : curve(pts(v), true), m = new Uint8Array(this.NX * this.NY), n = p.length;
    this.box(p, 0, (c, x, y) => {
      let d = 1e9, w = false; for (let i = 0, k = n - 1; i < n; k = i++) { const [ax, ay] = p[k], [bx, by] = p[i], ex = bx - ax, ey = by - ay; if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) w = !w; const t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-9))); d = Math.min(d, (x - ax - t * ex) ** 2 + (y - ay - t * ey) ** 2); }
      if (!w) return; const t = Math.min(1, Math.sqrt(d) / r), a = z + h * Math.sqrt(1 - (1 - t) ** 2) + (o.tilt ? o.tilt(x, y) : 0); const g = this.h[c], S = this.Q <= 2.1 && r >= 46 && !o.hard && !o.over && g > z + 4 ? 14 : 0; if (o.over || a > g - S) { this.h[c] = S ? Math.max(a, g) + Math.max(0, S - Math.abs(a - g)) ** 2 / (4 * S) : a; m[c] = 1; }
    });
    return (this.m = m);
  }
  /** soft swelling (or hollow) within the last form */
  swell(cx: number, cy: number, rx: number, ry: number, h: number, rot = 0) { const c = Math.cos((rot * Math.PI) / 180), s = Math.sin((rot * Math.PI) / 180), R = Math.max(rx, ry) * 1.5; this.box([[cx, cy]], R, (n, x, y) => { if (this.m && !this.m[n]) return; const a = ((x - cx) * c + (y - cy) * s) / rx, b = ((y - cy) * c - (x - cx) * s) / ry, d = a * a + b * b; if (d < 2.25) this.h[n] += h * (1 - d / 2.25) ** 2; }); }
  /** ridge (h > 0) or groove (h < 0) of half width w along a traced line, running out at both ends, with a fine hollow beside it */
  line(w: number, h: number, ...v: number[]) { this.mark(w, h, true, v); }
  /** the same without the running out */
  cord(w: number, h: number, ...v: number[]) { this.mark(w, h, false, v); }
  private mark(w: number, h: number, taper: boolean, v: number[]) {
    const p = curve(pts(v), false, 6), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L[L.length - 1];
    this.box(p, w * 1.8, (c, x, y) => {
      if (this.m && !this.m[c]) return; let d = 1e9, l = 0; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], ex = p[i][0] - ax, ey = p[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-9))), q = Math.hypot(x - ax - t * ex, y - ay - t * ey); if (q < d) { d = q; l = L[i - 1] + t * (L[i] - L[i - 1]); } }
      const e = taper ? Math.sin(Math.PI * Math.max(0, Math.min(1, (l + 6) / (T + 12)))) ** 0.6 : 1, k = d / (w * (taper ? 0.6 + 0.4 * e : 1));
      this.h[c] += h * e * (k < 1 ? (1 - k * k) ** 1.5 : k < 1.8 ? -0.3 * Math.sin(((k - 1) / 0.8) * Math.PI) : 0);
    });
  }
  /** fold of cloth: a long soft slope above, a sharp fall with a hollow below, as the light from above shows it */
  fold(w: number, h: number, ...v: number[]) {
    const p = curve(pts(v), false, 6), L = [0]; for (let i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = L[L.length - 1];
    this.box(p, w * 2.7, (c, x, y) => {
      if (this.m && !this.m[c]) return; let d = 1e9, l = 0, up = 0; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], ex = p[i][0] - ax, ey = p[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-9))), qx = x - ax - t * ex, qy = y - ay - t * ey, q = Math.hypot(qx, qy); if (q < d) { d = q; l = L[i - 1] + t * (L[i] - L[i - 1]); const n = Math.hypot(ex, ey) + 1e-9, sx = -ey / n, sy = ex / n, o = sy > 0.12 || (Math.abs(sy) <= 0.12 && sx > 0) ? 1 : -1; up = -(qx * sx + qy * sy) * o; } }
      const e = Math.sin(Math.PI * Math.max(0, Math.min(1, (l + 4) / (T + 8)))) ** 0.75, W2 = w * (0.55 + 0.45 * e), k = up / W2, a = Math.abs(d / W2);
      let f = 0; if (k >= 0) { if (a < 2.6) f = (1 - a / 2.6) ** 1.5 * (1 - 0.12 * Math.exp(-a * 5)); } else if (a < 1.15) f = 0.88 - 1.38 * Math.sin((a / 1.15) * Math.PI * 0.5) ** 1.6; else if (a < 2.6) f = -0.5 * (0.5 + 0.5 * Math.cos(((a - 1.15) / 1.45) * Math.PI));
      this.h[c] += h * e * f;
    });
  }
  /** fine folds of thin cloth, passing from one traced line to another (same number of points) */
  veil(n: number, w: number, h: number, r: () => number, A: number[], B: number[]) { for (let i = 0; i < n; i++) { const k = (i + 0.2 + r() * 0.6) / n, a = pts(A.map((q, j) => q + (B[j] - q) * k + (r() - 0.5) * 5)), N = a.length, s = Math.floor(r() * (N - 2)), e = Math.min(N, s + 3 + Math.floor(r() * (N - 2))); this.fold(w * (0.7 + r() * 0.6), h * (0.6 + r() * 0.8), ...a.slice(s, e).flat()); } }
  /** split logs or rubble stacked in the background; inside(x, y) bounds the heap */
  heap(size: number, h: number, inside: (x: number, y: number) => boolean) {
    const hash = (i: number, j: number, k: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    this.box([[0, 0], [this.W, this.H]], 0, (c, x, y) => { if (!inside(x, y)) return; const I = Math.floor(x / size), J = Math.floor(y / size); let a = 9, b = 9, n = 0; for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) { const d = Math.hypot(x / size - i - 0.1 - 0.8 * hash(i, j, 1), y / size - j - 0.1 - 0.8 * hash(i, j, 2)); if (d < a) { b = a; a = d; n = hash(i, j, 3); } else if (d < b) b = d; } this.h[c] = Math.max(this.h[c], h * (0.45 + 0.55 * n) * Math.min(1, (b - a) * 3.2)); });
  }
  /** string of beads */
  beads(r: number, h: number, ...v: number[]) { const p = curve(pts(v), false, 12); let a = 0; for (let i = 1; i < p.length; i++) { a += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (a >= r * 2) { a = 0; this.dot(p[i][0], p[i][1], r, h); } } }
  dot(x: number, y: number, r: number, h: number) { this.box([[x, y]], r, (c, X, Y) => { const d = Math.hypot(X - x, Y - y) / r; if (d < 1) this.h[c] += h * Math.sqrt(1 - d * d); }); }
  /** lens-shaped leaf from its stalk to its tip, laid over what is there */
  leaf(x0: number, y0: number, x1: number, y1: number, w: number, z: number, h: number, bend = 0, over = false) {
    const L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L; this.box([[x0, y0], [x1, y1]], w * 1.4 + Math.abs(bend), (c, x, y) => { const t = ((x - x0) * ux + (y - y0) * uy) / L; if (t <= 0 || t >= 1) return; const s = (y - y0) * ux - (x - x0) * uy - bend * Math.sin(Math.PI * t), b = w * Math.sin(Math.PI * t ** 0.85) ** 0.8, k = Math.abs(s) / b; if (k >= 1) return; const a = z + h * (0.35 + 0.65 * t) * (0.55 + 0.45 * Math.sqrt(1 - k * k)) + (Math.abs(s) < 2.6 ? -1.4 : 0); if (over || a > this.h[c]) this.h[c] = a; });
  }
  /** full-blown rose */
  rose(x: number, y: number, r: number, z: number, h: number) { const f = x * 0.7 + y * 0.3; this.box([[x, y]], r * 1.15, (c, X, Y) => { const a = Math.atan2(Y - y, X - x), R = r * (1 + 0.035 * Math.cos(5 * a + f)), d = Math.hypot(X - x, Y - y) / R; if (d >= 1) return; const s = (d * 2.3 - a / (2 * Math.PI) + f + 9) % 1, v = z + h * (0.4 + 0.6 * Math.sqrt(1 - d * d)) + 0.42 * h * (Math.abs(s * 2 - 1) ** 1.5 - 0.5) - (d < 0.18 ? 0.3 * h : 0); if (v > this.h[c]) this.h[c] = v; }); }
  /** limb: centres and half widths in threes, half round, thick where the muscles swell */
  limb(z: number, v: number[], k = 0.62, soft = 6) {
    const n = v.length / 3, P = Array.from({ length: n }, (_, i): P2 => [v[3 * i], v[3 * i + 1]]), R = curve(Array.from({ length: n }, (_, i): P2 => [i, v[3 * i + 2]]), false, 5).map((q) => q[1]), p = curve(P, false, 5), m = new Uint8Array(this.NX * this.NY);
    if (n < 3) { R.length = 0; R.push(v[2], v[5]); }
    // legs and arms: where is the joint, which side is the bend, how the outline swells
    const kind = this.Q > 2.1 ? '' : n >= 4 && v[2] >= 40 && v[3 * n - 1] <= 24 && v[2] <= 60 && p.length > 8 ? (v[2] >= 44 ? 'leg' : 'arm') : n >= 4 && v[2] >= 28 && v[3 * n - 1] <= 17 ? 'arm' : '', len = [0]; for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); const T = len[len.length - 1];
    const on = (q: number, e = 0): P2 => { let i = 1; while (i < p.length - 1 && len[i] < q * T) i++; const a = p[i - 1], b = p[i], l = len[i] - len[i - 1] + 1e-9, f = Math.max(0, Math.min(1, (q * T - len[i - 1]) / l)), r = R[i - 1] + (R[i] - R[i - 1]) * f; return [a[0] + (b[0] - a[0]) * f - ((b[1] - a[1]) / l) * r * e, a[1] + (b[1] - a[1]) * f + ((b[0] - a[0]) / l) * r * e]; };
    let J = 0.52, bend = 0; if (kind) { let best = 0.12; for (let q = 0.34; q <= 0.68; q += 0.02) { const a = on(q - 0.12), b = on(q), c = on(q + 0.12), k = Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])); if (Math.abs(k) > best) { best = Math.abs(k); J = q; bend = Math.sign(k); } }
      const g = (q: number, c: number, w: number) => Math.exp(-(((q - c) / w) ** 2)), D = 1 - J; for (let i = 0; i < R.length; i++) { const q = len[Math.min(i, len.length - 1)] / T; R[i] *= kind === 'leg' ? 1 + 0.05 * g(q, J * 0.45, 0.14) - 0.09 * g(q, J - 0.05, 0.05) + 0.03 * g(q, J, 0.03) - 0.06 * g(q, J + 0.07, 0.035) + 0.13 * g(q, J + D * 0.36, 0.09) - 0.08 * g(q, J + D * 0.75, 0.08) : 1 + 0.08 * g(q, J * 0.2, 0.08) - 0.08 * g(q, J * 0.42, 0.05) + 0.08 * g(q, J * 0.66, 0.08) - 0.1 * g(q, J, 0.04) + 0.12 * g(q, J + D * 0.25, 0.09) - 0.05 * g(q, J + D * 0.8, 0.08); } }
    this.box(p, Math.max(...R), (c, x, y) => { let a = -1; for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], ex = p[i][0] - ax, ey = p[i][1] - ay, t = Math.max(0, Math.min(1, ((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey + 1e-9))), r = R[i - 1] + (R[i] - R[i - 1]) * t, d = Math.hypot(x - ax - t * ex, y - ay - t * ey) / r; if (d < 1) a = Math.max(a, z + r * k * Math.sqrt(1 - d * d)); } const o = this.h[c]; if (a > 0 && a > o - soft) { this.h[c] = Math.max(a, o) + (o > z ? Math.max(0, soft - Math.abs(a - o)) ** 2 / (4 * soft) : 0); m[c] = 1; } });
    this.m = m;
    if (kind) this.muscles(kind, on, J, bend, v[2]); else {
    // the muscles run along it in two soft cords
    if (n > 3 && R.length > 3) { const rm = Math.max(...R); if (rm > 19) for (const e of [-1, 1]) { const o: number[] = []; for (let i = 2; i < p.length - 2; i += 3) { const dx = p[i + 1][0] - p[i - 1][0], dy = p[i + 1][1] - p[i - 1][1], l = Math.hypot(dx, dy) + 1e-9, g = R[i] * (0.36 + 0.14 * Math.sin(i * 0.9 + e)) * e; o.push(p[i][0] - (dy / l) * g, p[i][1] + (dx / l) * g); } if (o.length > 5) this.line(rm * 0.3, rm * 0.1, ...o); } }
    }
    return m;
  }
  /** what shows under the skin of a leg or an arm; on(q, e) = place along it (0 … 1) and across (-1 … 1), J the joint, bend the side to which it closes */
  private muscles(kind: string, on: (q: number, e?: number) => P2, J: number, bend: number, r: number) {
    const c = bend || 1, D = 1 - J, P = (...v: number[]) => { const o: number[] = []; for (let i = 0; i < v.length; i += 2) o.push(...on(v[i], v[i + 1] * c)); return o; }, S = (q: number, e: number, a: number, b: number, h: number) => { const [x, y] = on(q, e * c), [x1, y1] = on(q + 0.03, e * c); this.swell(x, y, a * r, b * r, h * r, (Math.atan2(y1 - y, x1 - x) * 180) / Math.PI); };
    if (kind === 'leg') { // + is the hollow of the knee, - the front
      this.line(0.2 * r, -0.075 * r, ...P(J * 0.08, -0.55, J * 0.4, 0.1, J * 0.75, 0.42, J * 0.98, 0.5)); S(J * 0.45, -0.35, 1.15, 0.32, 0.1); S(J * 0.79, -0.45, 0.42, 0.24, 0.1); S(J * 0.78, 0.18, 0.36, 0.2, 0.08); this.line(0.12 * r, -0.05 * r, ...P(J * 0.5, -0.1, J * 0.72, -0.08, J * 0.88, -0.12)); this.line(0.12 * r, 0.05 * r, ...P(J * 0.6, 0.72, J * 0.85, 0.74, J, 0.66));
      S(J, -0.42, 0.25, 0.23, 0.15); this.line(0.09 * r, -0.07 * r, ...P(J - 0.045, -0.75, J - 0.02, 0.0, J + 0.035, 0.12, J + 0.06, -0.25)); S(J + 0.055, -0.4, 0.16, 0.12, 0.06);
      S(J + D * 0.36, 0.42, 0.62, 0.27, 0.12); S(J + D * 0.34, -0.1, 0.5, 0.14, 0.05); this.line(0.1 * r, -0.055 * r, ...P(J + D * 0.14, 0.0, J + D * 0.36, 0.08, J + D * 0.56, 0.3)); this.line(0.09 * r, 0.055 * r, ...P(J + D * 0.12, -0.5, J + D * 0.45, -0.52, J + D * 0.85, -0.4)); this.line(0.1 * r, -0.05 * r, ...P(J + D * 0.6, 0.5, J + D * 0.8, 0.35, J + D * 0.95, 0.35)); { const [x, y] = on(0.965, 0.1 * c); this.dot(x, y, 0.13 * r, 0.07 * r); }
    } else { // + is the crook of the elbow
      S(J * 0.18, -0.15, 0.55, 0.5, 0.1); this.line(0.15 * r, -0.075 * r, ...P(J * 0.2, 0.8, J * 0.42, 0.3, J * 0.5, 0, J * 0.4, -0.5, J * 0.22, -0.8)); S(J * 0.66, 0.4, 0.5, 0.26, 0.12); S(J * 0.62, -0.5, 0.55, 0.24, 0.1); this.line(0.11 * r, -0.075 * r, ...P(J * 0.5, 0, J * 0.72, -0.05, J * 0.94, -0.2));
      { const [x, y] = on(J, -0.6 * c); this.dot(x, y, 0.17 * r, 0.1 * r); } this.line(0.09 * r, -0.07 * r, ...P(J * 0.9, 0.7, J, 0.35, J * 1.06, 0.3)); S(J + D * 0.27, 0.35, 0.5, 0.22, 0.1); S(J + D * 0.3, -0.4, 0.55, 0.2, 0.08); this.line(0.1 * r, -0.065 * r, ...P(J + D * 0.05, -0.1, J + D * 0.35, 0.02, J + D * 0.7, 0.1)); this.line(0.07 * r, 0.04 * r, ...P(J + D * 0.45, -0.35, J + D * 0.75, -0.25, J + D * 0.98, -0.2)); this.line(0.06 * r, 0.035 * r, ...P(J + D * 0.5, 0.45, J + D * 0.8, 0.35, J + D, 0.25));
    }
  }
  /** chest and belly of a man seen from the front: middle of the breastbone, width and height of the trunk, lean in degrees */
  chest(cx: number, cy: number, w: number, h: number, rot = 0) { const T = this.frame(cx, cy, 1, rot, 1), B = (x: number, y: number, rx: number, ry: number, k: number) => { const [a, b] = T(x * w, y * h); this.swell(a, b, rx * w, ry * h, k * w, rot); }; for (const e of [-1, 1]) { B(e * 0.23, 0.02, 0.23, 0.12, 0.085); B(e * 0.11, 0.27, 0.1, 0.055, 0.04); B(e * 0.11, 0.4, 0.1, 0.055, 0.045); B(e * 0.11, 0.54, 0.1, 0.06, 0.04); B(e * 0.33, 0.33, 0.1, 0.13, 0.03); this.line(0.045 * w, -0.045 * w, ...T(e * 0.02 * w, 0.13 * h, e * 0.2 * w, 0.17 * h, e * 0.42 * w, 0.09 * h)); this.dot(...(T(e * 0.24 * w, 0.09 * h) as P2), 3, 2); for (const k of [0, 1, 2]) this.line(0.03 * w, 0.02 * w, ...T(e * 0.42 * w, (0.24 + k * 0.07) * h, e * 0.3 * w, (0.28 + k * 0.07) * h)); } this.line(0.05 * w, -0.04 * w, ...T(0, -0.05 * h, 0, 0.3 * h, 0, 0.66 * h)); this.dot(...(T(0, 0.56 * h) as P2), 3.4, -3); }
  /** muscles of a back: middle between the shoulder blades */
  back(cx: number, cy: number, w: number, h: number, rot = 0) {
    const T = this.frame(cx, cy, 1, rot, 1), P = (e: number, ...v: number[]) => T(...v.map((q, i) => (i % 2 ? q * h : e * q * w))), B = (x: number, y: number, rx: number, ry: number, k: number, r2 = 0) => { const [a, b] = T(x * w, y * h); this.swell(a, b, rx * w, ry * h, k * w, rot + r2); };
    for (const e of [-1, 1]) { B(e * 0.3, -0.13, 0.2, 0.06, 0.05, e * -14); B(e * 0.13, 0.4, 0.06, 0.3, 0.055, e * -3); B(e * 0.31, 0.24, 0.1, 0.26, 0.05, e * 20); this.line(0.05 * w, 0.03 * w, ...P(e, 0.12, -0.05, 0.28, -0.1, 0.44, -0.16)); this.line(0.045 * w, -0.038 * w, ...P(e, 0.09, -0.12, 0.15, 0.02, 0.2, 0.16)); this.line(0.05 * w, -0.036 * w, ...P(e, 0.46, 0.0, 0.33, 0.1, 0.2, 0.17)); this.line(0.05 * w, -0.034 * w, ...P(e, 0.43, 0.22, 0.3, 0.4, 0.2, 0.66)); for (const k of [0, 1]) this.line(0.03 * w, 0.014 * w, ...P(e, 0.44, 0.32 + k * 0.09, 0.34, 0.39 + k * 0.09)); }
    this.line(0.06 * w, -0.045 * w, ...T(0, -0.25 * h, 0, 0.2 * h, 0, 0.72 * h));
  }
  /** buttocks seen from behind */
  seat(cx: number, cy: number, w: number, rot = 0) { const T = this.frame(cx, cy, w, rot, 1); for (const e of [-1, 1]) { const [a, b] = T(e * 0.25, 0); this.swell(a, b, w * 0.26, w * 0.32, w * 0.1); this.line(w * 0.05, -w * 0.05, ...T(e * 0.02, 0.27, e * 0.2, 0.36, e * 0.42, 0.28)); } this.line(w * 0.06, -w * 0.065, ...T(0, -0.22, 0, 0.05, 0, 0.32)); }
  /** local frame: size s, turned by rot degrees, mirrored for f = -1 */
  frame(x: number, y: number, s: number, rot: number, f: number) { const c = Math.cos((rot * Math.PI) / 180), d = Math.sin((rot * Math.PI) / 180); return (...v: number[]) => { const o: number[] = []; for (let i = 0; i < v.length; i += 2) { const a = v[i] * s * f, b = v[i + 1] * s; o.push(x + a * c - b * d * f, y + a * d * f + b * c); } return o; }; }
  /** head in profile (f = 1 looks to the right), S = height from chin to crown, rot > 0 bows it; hair: 'crop' or 'bob' */
  profile(x: number, y: number, S: number, z: number, rot = 0, f = 1, o: { hair?: 'crop' | 'bob' | 'none'; seed?: number } = {}) {
    const s = S / 100, T = this.frame(x, y, s, rot, f), L = (w: number, h: number, ...v: number[]) => this.line(Math.max(2.4, w * s), h * s, ...T(...v)), B = (cx: number, cy: number, rx: number, ry: number, h: number) => { const [a, b] = T(cx, cy); this.swell(a, b, rx * s, ry * s, h * s, rot * f); }, r = rand(o.seed ?? Math.round(x + y));
    this.form(z, 25 * s, 34 * s, T(27, -34, 33, -20, 33, -11, 37, 0, 44, 10, 43, 14, 36, 16, 38, 21, 37, 25, 39, 29, 35, 34, 38, 42, 32, 49, 16, 46, 0, 36, -8, 24, -22, 26, -36, 14, -44, -8, -42, -28, -28, -44, -4, -51, 15, -46));
    B(27, -5, 13, 8, -7); { const [a, b] = T(28, -5); this.dot(a, b, 4.6 * s, 3 * s); } L(3.4, 5, 15, -13, 25, -15, 35, -13); L(2.4, 3.4, 20, -7, 28, -9, 34, -6); L(2.6, -6, 33, 14.5, 42, 14); B(33, 11, 6, 6, 4); L(2.6, -6, 26, 26, 38, 25); B(33, 21.5, 7, 3, 2.5); B(33, 30, 7, 3.5, 3); L(3, -3, 26, 10, 23, 19, 25, 26); B(16, 10, 15, 14, 4); L(5, 3, 30, 44, 14, 41, 0, 30); B(33, 42, 7, 6, 3);
    if (o.hair !== 'none') {
      const m = this.form(z + 2.5 * s, 25.5 * s, 34 * s, o.hair === 'bob' ? T(27, -37, 12, -30, 5, -14, 6, 4, 2, 24, -4, 34, -30, 36, -46, 22, -48, -8, -45, -30, -30, -47, -4, -54, 16, -49) : T(27, -37, 14, -31, 8, -18, 6, -4, 0, -10, -10, -8, -10, 10, -14, 22, -24, 26, -38, 14, -46, -8, -44, -29, -29, -46, -4, -53, 16, -48));
      this.m = m; for (let i = 0; i < 46; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 44, X = -10 + Math.cos(a) * q, Y = -16 + Math.sin(a) * q * 0.8, g = Math.atan2(Y + 10, X + 4) + 1.3 + r() * 0.5, l = o.hair === 'bob' ? 14 : 7; this.line(Math.max(2.2, 2.8 * s), 2.6 * s, ...T(X, Y, X + Math.cos(g) * l, Y + Math.sin(g) * l * 0.9)); }
    }
    if (o.hair !== 'bob') { this.m = null; const e = this.form(z + 22 * s, 5 * s, 6 * s, T(-13, -9, -5, -12, 1, -6, 0, 5, -5, 13, -11, 8)); void e; L(2.4, -4, -8, -6, -3, -4, -4, 5); }
    this.m = null;
  }
  /** head seen from the front, turned by t (-1 … 1) to one side */
  face(x: number, y: number, S: number, z: number, t = 0, rot = 0, o: { seed?: number } = {}) {
    const s = S / 100, T = this.frame(x, y, s, rot, 1), c = t * 11, L = (w: number, h: number, ...v: number[]) => this.line(Math.max(2.4, w * s), h * s, ...T(...v)), B = (cx: number, cy: number, rx: number, ry: number, h: number) => { const [a, b] = T(cx, cy); this.swell(a, b, rx * s, ry * s, h * s, rot); }, r = rand(o.seed ?? Math.round(x + y)), q = (u: number) => u * (1 - 0.35 * Math.abs(t)) + c;
    for (const e of [-1, 1]) if (e * t < 0.5) this.form(z + 6 * s, 6 * s, 6 * s, T(e * 34, -10, e * 41, -10, e * 41, 4, e * 35, 14));
    this.form(z, 27 * s, 36 * s, T(-33, -30, -36, -8, -33, 14, -25, 34, -9 + c * 0.5, 49, 9 + c * 0.5, 49, 25, 34, 33, 14, 36, -8, 33, -30, 18, -47, -18, -47));
    for (const e of [-1, 1]) { B(q(e * 15), -5, 11, 7, -7); const [a, b] = T(q(e * 15), -4); this.dot(a, b, 4.6 * s, 3 * s); L(3.4, 4.4, q(e * 5), -14, q(e * 15), -15.5, q(e * 25), -11); L(2.4, 3.2, q(e * 8), -6, q(e * 15), -8.5, q(e * 22), -5); B(q(e * 19), 12, 11, 12, 3.5); L(2.6, -1.2, q(e * 8), 15, q(e * 13), 24); }
    L(5, 8, c, -13, c * 1.25, 2, c * 1.45, 12); B(c * 1.4, 11, 9, 6, 6); L(2.6, -4, c - 7, 16, c * 1.4, 18, c + 7, 16); L(2.6, -4.5, c - 10, 27, c, 28, c + 10, 27); B(c, 32, 10, 3.5, 3.5); B(c, 23.5, 9, 3, 2.5); B(c * 0.8, 43, 9, 6, 4);
    this.form(z + 3 * s, 27 * s, 34 * s, T(-36, -6, -31, -8, -30, -22, -20, -31, c * 0.6, -34, 20, -31, 30, -22, 31, -8, 36, -6, 38, -24, 29, -45, 10, -54, -10, -54, -29, -45, -38, -24)); for (let i = 0; i < 40; i++) { const X = (r() - 0.5) * 66, Y = -50 + r() * 20, g = Math.PI / 2 + X / 60 + (r() - 0.5); this.line(Math.max(2.2, 2.8 * s), 2.6 * s, ...T(X, Y, X + Math.cos(g) * 8, Y + Math.sin(g) * 9)); }
    this.m = null;
  }
  /** back of a head */
  nape(x: number, y: number, S: number, z: number, o: { seed?: number } = {}) { const s = S / 100, T = this.frame(x, y, s, 0, 1), r = rand(o.seed ?? Math.round(x + y)); for (const e of [-1, 1]) this.form(z + 4 * s, 7 * s, 6 * s, T(e * 34, -10, e * 42, -11, e * 41, 6, e * 35, 14)); this.form(z, 28 * s, 36 * s, T(-36, -10, -33, 14, -24, 34, 0, 40, 24, 34, 33, 14, 36, -10, 31, -34, 14, -49, -14, -49, -31, -34)); for (let i = 0; i < 60; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 34, X = Math.cos(a) * q, Y = -10 + Math.sin(a) * q * 1.1, g = Math.atan2(Y + 20, X) + 1.1; this.line(Math.max(2.2, 2.8 * s), 2.6 * s, ...T(X, Y, X + Math.cos(g) * 8, Y + Math.sin(g) * 8)); } this.m = null; }
  /** closed hand of size s; the fingers cross the direction a (degrees) */
  fist(x: number, y: number, s: number, z: number, a = 0) {
    const T = this.frame(x, y, s, a, 1), L = (h: number, x0: number, y0: number, x1: number, y1: number, r0: number, r1: number) => { const [ax, ay, bx, by] = T(x0, y0, x1, y1); this.limb(h, [ax, ay, r0 * s, (ax + bx) / 2, (ay + by) / 2, ((r0 + r1) / 2) * s, bx, by, r1 * s], 0.75, 1); };
    this.form(z, 0.42 * s, 0.6 * s, T(-0.62, -0.3, -0.45, -0.62, 0.05, -0.68, 0.36, -0.5, 0.42, 0.1, 0.3, 0.55, -0.15, 0.62, -0.55, 0.36)); this.line(2.6, 0.05 * s, ...T(-0.45, -0.25, 0.2, -0.38)); this.line(2.6, 0.05 * s, ...T(-0.45, 0.1, 0.2, 0.12)); const f = [0.62, 0.7, 0.66, 0.54]; for (let k = 0; k < 4; k++) L(z + 0.14 * s, 0.14, -0.5 + k * 0.33, f[k], -0.46 + k * 0.31, 0.19, 0.165); L(z + 0.2 * s, -0.32, -0.62, 0.36, -0.74, 0.19, 0.14); this.m = null;
  }
  /** foot from the heel to the toes, resting on that line; t = height of the instep */
  foot(x0: number, y0: number, x1: number, y1: number, t: number, z: number) { const L = Math.hypot(x1 - x0, y1 - y0), f = x1 > x0 ? 1 : -1, g = (Math.atan2((y1 - y0) * f, (x1 - x0) * f) * 180) / Math.PI, c = Math.cos((g * Math.PI) / 180), d = Math.sin((g * Math.PI) / 180), T = (...v: number[]) => { const o: number[] = []; for (let i = 0; i < v.length; i += 2) { const a = v[i] * L * f, b = v[i + 1] * t; o.push(x0 + a * c - b * d, y0 + a * d + b * c); } return o; }; const m = this.form(z, t * 0.42, t * 0.5, T(-0.02, -0.1, 0.0, -0.6, 0.08, -1.05, 0.34, -1.05, 0.55, -0.66, 0.8, -0.42, 0.98, -0.3, 1.02, -0.08, 0.9, 0.02, 0.5, -0.06, 0.2, 0.03)); this.m = m; for (const k of [0, 1, 2]) this.line(2.3, -0.12 * t, ...T(0.84, -0.34 + k * 0.11, 0.94, -0.26 + k * 0.1, 1.02, -0.2 + k * 0.1)); { const [a, b] = T(0.2, -0.75); this.dot(a, b, t * 0.2, t * 0.09); } this.m = null; }
  /** the surface as a mesh */
  mesh(s: Sculpt, near: number, cell: number) {
    const { W, H, Q, NX, NY } = this; s.tone = LEAD; s.nearTris = near;  const w = W / 1000, H1 = H / 1000, q = Q / 1000, h = new Float32Array(NX * NY), S = new Float32Array(NX * NY).fill(1);
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const e = Math.min(1, (i + 1) / 4, (NX - i) / 4, (j + 1) / 4, (NY - j) / 4); h[(NY - 1 - j) * NX + i] = this.h[j * NX + i] * 0.001 * e; }
    for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = j * NX + i, a = (h[c + 1] - h[c - 1]) / (2 * q), b = (h[c + NX] - h[c - NX]) / (2 * q); S[c] = Math.max(0.3, 1 / Math.sqrt(1 + a * a + b * b)); }
    const look = (A: Float32Array, x: number, y: number) => { const u = Math.max(0, Math.min(NX - 1.001, (x + w / 2) / q)), v = Math.max(0, Math.min(NY - 1.001, y / q)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, n = j * NX + i; return (A[n] * (1 - f) + A[n + 1] * f) * (1 - g) + (A[n + NX] * (1 - f) + A[n + NX + 1] * f) * g; };
    // the far mesh is thinned from the near one as if its cells were 9 cm: a skin round a plate of this fineness would take 400 million cells
    s.piece(() => { (s as unknown as { cur: { base?: number } }).cur.base = 0.05; const f = (x: number, y: number, z: number) => Math.max((z - look(h, x, y)) * look(S, x, y), -0.012 - z, Math.abs(x) - w / 2, y - H1, -y); const nu = Math.round(w / 0.18), nv = Math.round(H1 / 0.18); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) s.shape(f, [((i + 0.5) / nu - 0.5) * w, ((j + 0.5) / nv) * H1, 0.035] as V3, Math.hypot(w / nu / 2, H1 / nv / 2, 0.08) + 0.004, { k: 0.001 }); }, cell);
  }
}
/** no works of its own */
export default [];
