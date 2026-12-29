import { works, type Work } from '../lib/work.ts';
import { Sculpt } from '../lib/sculpt.ts';
import { bearing, crisp, figure, headOf, lerp, spline, toes, type Fig, type Pose, type V3 } from './alt-lib.ts';
import { rand } from './hk-lib.ts';

/** Lead reliefs over the basement windows in the Biberstraße: trades and crafts, after "Biberstraße 19" to "28". Every joint is read off the photographs (pixels of the enlarged prints).
 * Local metres: x from the middle of the panel, y over its lower edge, z from its ground. */
const LEAD = '#767c80', W = 1.75, H = 0.8, G = 0.425, C = 0.0118;
type Limb = [number, number, number, number, number?];
interface Man { /** facing: 0 = out of the panel, 90 = to the right, 180 = into it */ f: number; hip: [number, number]; neck: [number, number]; R?: Limb; L?: Limb; r?: Limb; l?: Limb; head?: { yaw?: number; pitch?: number; tilt?: number }; z?: number; loin?: boolean; g?: number; helmet?: boolean; fists?: boolean; more?: (c: Fig) => void; pose?: Partial<Pose> }
type Rect = [number, number, number, number];
class Panel {
  s: Sculpt; q: Rect;
  /** low drawing on the ground behind the figures: x, y in metres → height */
  ground: Array<(x: number, y: number) => number> = [];
  constructor(s: Sculpt, q: Rect) { this.s = s; this.q = q; }
  x(px: number) { return ((px - this.q[0]) / (this.q[2] - this.q[0]) - 0.5) * W; }
  y(py: number) { return ((this.q[3] - py) / (this.q[3] - this.q[1])) * H; }
  p(px: number, py: number, z = 0.02): V3 { return [this.x(px), this.y(py), z]; }
  get m() { return W / (this.q[2] - this.q[0]); }
  /** line drawn on the ground: half width in pixels, height in metres */
  etch(w: number, h: number, ...v: number[]) {
    const a = Array.from({ length: v.length / 2 }, (_, i) => this.p(v[2 * i], v[2 * i + 1], 0)), P = a.length > 2 ? spline(a, 4) : a, W2 = w * this.m, xs = P.map((q) => q[0]), ys = P.map((q) => q[1]), x0 = Math.min(...xs) - W2, x1 = Math.max(...xs) + W2, y0 = Math.min(...ys) - W2, y1 = Math.max(...ys) + W2;
    this.ground.push((x, y) => { if (x < x0 || x > x1 || y < y0 || y > y1) return 0; let d = 1; for (let i = 0; i + 1 < P.length; i++) { const A = P[i], B = P[i + 1], ex = B[0] - A[0], ey = B[1] - A[1], u = Math.max(0, Math.min(1, ((x - A[0]) * ex + (y - A[1]) * ey) / (ex * ex + ey * ey + 1e-9))); d = Math.min(d, Math.hypot(x - A[0] - u * ex, y - A[1] - u * ey) / W2); } return d < 1 ? h * (1 - d * d) : 0; });
  }
  /** split logs or rubble stacked behind the figures; inside(px, py) bounds the heap */
  heap(size: number, h: number, inside: (px: number, py: number) => boolean) {
    const hash = (i: number, j: number, k: number) => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
    this.ground.push((x, y) => { const px = this.q[0] + (x / W + 0.5) * (this.q[2] - this.q[0]), py = this.q[3] - (y / H) * (this.q[3] - this.q[1]); if (!inside(px, py)) return 0; const I = Math.floor(px / size), J = Math.floor(py / size); let a = 9, b = 9, n = 0; for (let i = I - 1; i <= I + 1; i++) for (let j = J - 1; j <= J + 1; j++) { const d = Math.hypot(px / size - i - 0.1 - 0.8 * hash(i, j, 1), py / size - j - 0.1 - 0.8 * hash(i, j, 2)); if (d < a) { b = a; a = d; n = hash(i, j, 3); } else if (d < b) b = d; } return h * (0.45 + 0.55 * n) * Math.min(1, (b - a) * 3.2); });
  }
  /** rod through pixels, r in pixels */
  rod(r: number, z0: number, ...v: number[]) { const z = z0 + 0.012, a = Array.from({ length: v.length / 2 }, (_, i) => this.p(v[2 * i], v[2 * i + 1], z)); this.s.tube(a.length > 2 ? spline(a, 4) : a, r * this.m, { k: 0.003 }); }
  box(x0: number, y0: number, x1: number, y1: number, z1: number, rz = 0) { const z = z1 + 0.012, a = this.p(x0, y1), b = this.p(x1, y0); this.s.at({ pos: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], rz }, () => this.s.slab([0, 0, z / 2 - 0.02], [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), z + 0.04], 0.003, { k: 0.002 })); }
  wheel(cx: number, cy: number, r: number, z: number, spokes: number, w = 3) { const c = this.p(cx, cy, z), R = r * this.m, t = w * this.m; this.s.ring(c, R, t, [0, 0, 1], { k: 0.002 }); this.s.ball(c, t * 2.2, { k: 0.002 }); for (let i = 0; i < spokes; i++) { const a = (i / spokes) * Math.PI * 2; this.s.tube([c, [c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R, z]], t * 0.62, { k: 0.002 }); } }
  man(o: Man) {
    const g = (o.g ?? 1) * G, a = (o.f * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a), z0 = 0.02 + (o.z ?? 0.03), hip = this.p(...o.hip, z0), org: V3 = [hip[0], 0, z0];
    const near = Math.abs(si) < 0.35 ? 0 : si > 0 ? -1 : 1; // side turned to the viewer: 1 = own left
    const U = (px: number, py: number, z: number): V3 => { const w = this.p(px, py, z), x = w[0] - org[0], d = z - z0; return [(x * co - d * si) / g, w[1] / g, (x * si + d * co) / g]; };
    const v = [this.x(o.neck[0]) - hip[0], this.y(o.neck[1]) - hip[1]], D = 180 / Math.PI, front = co >= -0.2 ? 1 : -1;
    const limb = (l: Limb | undefined, e: number, from: V3, z: number, kind: 'arm' | 'leg'): { end?: V3; hint?: V3 } => {
      if (!l) return {}; const zz = l[4] === undefined ? z : l[4] + 0.025, end = U(l[2], l[3], zz), j = U(l[0], l[1], zz), m = lerp(from, end, 0.5), h: V3 = [j[0] - m[0], j[1] - m[1], j[2] - m[2]], q = Math.hypot(...h); const d: V3 = kind === 'leg' ? [e * 0.1, 0, 0.35] : [e * 0.25, -0.3, -0.3]; const k = Math.max(0, 1 - q / 0.12); return { end, hint: [h[0] + d[0] * 0.12 * k, h[1] + d[1] * 0.12 * k, h[2] + d[2] * 0.12 * k] };
    };
    const S = U(...o.neck, z0), P = U(...o.hip, z0), zn = (e: number, n: number, f: number) => near === 0 ? n * front : e === near ? n : f;
    const aR = limb(o.R, -1, S, zn(-1, 0.105, 0.03) + z0 - 0.05, 'arm'), aL = limb(o.L, 1, S, zn(1, 0.105, 0.03) + z0 - 0.05, 'arm'), lR = limb(o.r, -1, P, (near ? zn(-1, 0.075, 0.02) : 0.05) + z0 - 0.05, 'leg'), lL = limb(o.l, 1, P, (near ? zn(1, 0.075, 0.02) : 0.05) + z0 - 0.05, 'leg');
    const pose: Pose = { dress: 'nude', hair: 'cropped', muscle: 1, girth: 1.17, headScale: 1.04, traits: { nose: 1.1, chin: 1.05, hollow: 0.15, brow: 0.3 }, pelvis: P, lean: Math.atan2(v[0] * si, v[1]) * D, side: Math.atan2(v[0] * co, v[1]) * D, head: { yaw: 0, pitch: 12, ...o.head }, handR: aR.end, elbowR: aR.hint, handL: aL.end, elbowL: aL.hint, footR: lR.end, kneeR: lR.hint, footL: lL.end, kneeL: lL.hint, fistR: true, fistL: true, toes: 10, ...o.pose };
    for (const k of Object.keys(pose) as Array<keyof Pose>) if (pose[k] === undefined) delete pose[k];
    this.s.at({ pos: org, ry: o.f, scale: g }, () => figure(this.s, C, pose, (c) => { toes(c, { toe: 10 }); if (o.loin) loin(c); if (o.helmet) helmet(c); o.more?.(c); }));
  }
}
/** short cloth round the hips with its folds */
function loin(c: Fig) {
  const { s, j } = c, P = j.pelvis;
  const r = rand(11 + Math.round(Math.abs(P[0] + j.kneeL[0] * 7) * 90));
  for (const [K, e] of [[j.kneeL, 1], [j.kneeR, -1]] as Array<[V3, number]>) {
    const h: V3 = [P[0] + e * 0.07, P[1] + 0.06, P[2]], end = 0.6 + r() * 0.12; s.tube([h, lerp(h, K, 0.35), lerp(h, K, end)], [0.13, 0.122, 0.118], { k: 0.035 });
    // folds fall aslant from the knot, no two alike
    for (let i = 0; i < 6; i++) { const a = -1.9 + i * 0.72 + r() * 0.3, b = a + e * (0.25 + r() * 0.35), w = 0.7 + r() * 0.6, D = (q: V3, g: number, R: number): V3 => [q[0] + Math.sin(g) * R, q[1], q[2] + Math.cos(g) * R]; s.tube([D([h[0], h[1] + 0.03, h[2]], a, 0.118), D(lerp(h, K, 0.3), (a + b) / 2, 0.119), D(lerp(h, K, end - 0.01), b, 0.118)], [0.008 * w, 0.017 * w, 0.021 * w], { k: 0.02 }); }
  }
  s.tube(Array.from({ length: 17 }, (_, i): V3 => { const a = (i / 16) * Math.PI * 2; return [P[0] + Math.sin(a) * 0.17, P[1] + 0.11 + 0.02 * Math.sin(a), P[2] + Math.cos(a) * 0.135]; }), 0.026, { k: 0.012 });
}
function helmet(c: Fig) { const { s } = c, h = headOf(c); crisp(s, 0.01, () => { s.ell(h(0, 0.105, -0.01), [0.108, 0.085, 0.121], { k: 0.004 }); s.tube(Array.from({ length: 17 }, (_, i) => { const a = (i / 16) * Math.PI * 2; return h(Math.sin(a) * 0.121, 0.075, Math.cos(a) * 0.14 - 0.01); }), 0.013, { k: 0.008 }); s.tube([h(0, 0.12, 0.113), h(0, 0.196, 0.0), h(0, 0.12, -0.126)], 0.012, { k: 0.006 }); }); }
const NX = 480, NY = 220, FLAT = 0.48, BLOCK = 10;
/** The scene is posed in the round in a space of its own; what the eye meets is pressed flat, as in a bas-relief, and laid on the ground of the panel. */
const relief = (q: Rect, draw: (p: Panel, s: Sculpt) => void): Work['build'] => (s) => {
  s.tone = LEAD; s.nearTris = 40000; s.farTris = 700;
  const dx = W / (NX - 1), dy = H / (NY - 1), ground = -0.03, top = 0.26, Z = new Float32Array(NX * NY), t = new Sculpt(); t.tone = LEAD;
  const panel = new Panel(t, q);
  t.piece(() => {
    draw(panel, t);
    type Ball = { c: V3; r: number; k: number }; const me = t as unknown as { cur: unknown; pending: Array<() => void>; pieces: Array<{ prims: Ball[] }> }, cur = me.cur; for (const f of me.pending.splice(0)) f(); me.cur = cur;
    // block by block, asking only the shapes that reach over the block
    const all = me.pieces.map((p) => p.prims), R = Math.hypot(dx, dy) * (BLOCK / 2 + 1);
    for (let J = 0; J < NY; J += BLOCK) for (let I = 0; I < NX; I += BLOCK) {
      const cx = -W / 2 + (I + BLOCK / 2) * dx, cy = (J + BLOCK / 2) * dy; me.pieces.forEach((p, n) => { p.prims = all[n].filter((v) => Math.hypot(v.c[0] - cx, v.c[1] - cy) < v.r + v.k + R); });
      for (let j = J; j < Math.min(NY, J + BLOCK); j++) for (let i = I; i < Math.min(NX, I + BLOCK); i++) { const x = -W / 2 + i * dx, y = j * dy; let z = top; for (let k = 0; k < 80 && z > ground; k++) { const d = t.probe([x, y, z]); if (d < 0.001) break; z -= Math.max(0.0012, Math.min(0.05, d * 0.9)); } Z[j * NX + i] = Math.max(ground, z) - ground; }
    }
  }, 0.0125);
  // broad forms pressed flat, small ones kept
  let B = Z.slice(); for (let n = 0; n < 12; n++) { const N = B.slice(); for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = j * NX + i; let a = B[c] * 2, w = 2; for (const d of [-1, 1, -NX, NX]) if (Math.abs(B[c + d] - B[c]) < 0.02) { a += B[c + d]; w++; } N[c] = a / w; } B = N; }
  const h = Z.map((z, i) => (z <= 0 ? -0.004 : 0.003 + FLAT * z + 1.15 * Math.max(-0.008, Math.min(0.008, z - B[i])))), S = new Float32Array(NX * NY).fill(1);
  if (panel.ground.length) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const c = j * NX + i; if (Z[c] > 0.03) continue; let g = 0; for (const f of panel.ground) g = Math.max(g, f(-W / 2 + i * dx, j * dy)); h[c] = Math.max(h[c], g > 0 ? 0.001 + g : h[c]); }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const y = j * dy, c = j * NX + i, e = Math.min(1, (i + 1) / 3, (NX - i) / 3); if (y < 0.02) h[c] = Math.max(h[c], 0.03 * Math.min(1, (0.022 - y) / 0.006)); if (y > H - 0.018) h[c] = Math.max(h[c], 0.012 * Math.min(1, (y - H + 0.019) / 0.005)); h[c] *= e; }
  for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const c = j * NX + i, a = (h[c + 1] - h[c - 1]) / (2 * dx), b = (h[c + NX] - h[c - NX]) / (2 * dy); S[c] = Math.max(0.3, 1 / Math.sqrt(1 + a * a + b * b)); }
  const look = (A: Float32Array, x: number, y: number) => { const u = Math.max(0, Math.min(NX - 1.001, (x + W / 2) / dx)), v = Math.max(0, Math.min(NY - 1.001, y / dy)), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, n = j * NX + i; return (A[n] * (1 - f) + A[n + 1] * f) * (1 - g) + (A[n + NX] * (1 - f) + A[n + NX + 1] * f) * g; };
  s.piece(() => {
    const f = (x: number, y: number, z: number) => { const e = Math.max(Math.abs(x) - W / 2, y - H, -y); return Math.max((z - look(h, x, y)) * look(S, x, y), -0.02 - z, e); };
    // the same surface in tiles: each asks for a small sphere only
    for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) s.shape(f, [((i + 0.5) / 7 - 0.5) * W, ((j + 0.5) / 3) * H, 0.03], Math.hypot(W / 14, H / 6, 0.08) + 0.004, { k: 0.001 });
  }, 0.0046);
};

const mechanics = relief([135, 170, 885, 515], (p, s) => {
  p.box(450, 470, 885, 500, 0.02); p.rod(6, 0.02, 545, 400, 560, 340, 595, 285, 640, 250); p.rod(5, 0.02, 575, 430, 590, 360, 620, 310, 650, 285); for (let i = 0; i < 9; i++) p.rod(5, 0.035, 556 + i * 6 + i * i * 0.5, 415 - i * 17, 576 + i * 5 + i * i * 0.5, 405 - i * 14); p.rod(3, 0.03, 520, 440, 560, 425, 590, 440, 640, 430); p.box(505, 440, 600, 475, 0.05); p.box(470, 368, 530, 385, 0.04);
  p.rod(5, 0.03, 700, 245, 770, 235, 850, 250); p.rod(3, 0.05, 705, 262, 750, 255, 790, 245); p.rod(5, 0.03, 145, 345, 215, 345); p.rod(6, 0.04, 185, 325, 196, 385); p.rod(3, 0.02, 180, 380, 182, 480); p.box(185, 375, 200, 400, 0.06); for (let i = 0; i < 4; i++) p.rod(1.6, 0.006, 190, 300, 185 - i * 9, 265 + i * 3, 160 - i * 5, 268 + i * 9);
  p.man({ f: 25, hip: [545, 372], neck: [562, 272], R: [525, 320, 545, 362, 0.03], L: [592, 305, 600, 330, 0.03], r: [530, 440, 530, 490, -0.03], l: [560, 440, 560, 490, -0.03], z: -0.01, g: 0.9, head: { yaw: 10, pitch: 4 } });
  p.man({ f: -5, hip: [752, 345], neck: [752, 232], R: [722, 285, 742, 258, 0.04], L: [782, 285, 765, 260, 0.04], r: [735, 420, 728, 470, 0.0], l: [770, 420, 770, 470, 0], z: 0.0, loin: true, g: 0.92, head: { yaw: -5, pitch: 8 } });
  p.man({ f: -112, hip: [262, 335], neck: [226, 226], L: [208, 285, 160, 312], R: [313, 265, 282, 306, 0.05], l: [220, 415, 208, 488], r: [286, 415, 300, 488], head: { pitch: 26 } });
  p.man({ f: 58, hip: [350, 335], neck: [383, 232], R: [362, 292, 425, 270], L: [448, 250, 502, 268, 0.05], r: [335, 420, 328, 490], l: [398, 420, 412, 488], loin: true, head: { pitch: 22, yaw: 6 } });
  p.rod(4, 0.085, 400, 268, 512, 270); p.box(368, 352, 478, 372, 0.09); p.wheel(425, 330, 40, 0.07, 6, 5); p.box(392, 300, 458, 352, 0.06); p.rod(7, 0.09, 466, 295, 482, 320); p.rod(5, 0.08, 388, 372, 362, 498); p.rod(5, 0.08, 456, 372, 480, 500); p.rod(4, 0.05, 420, 372, 420, 420); p.rod(3.5, 0.07, 378, 440, 468, 440); p.box(398, 375, 448, 392, 0.075);
  p.man({ f: 178, hip: [670, 345], neck: [679, 224], R: [736, 285, 708, 262, 0.03], L: [622, 292, 650, 262, 0.03], l: [648, 420, 628, 490], r: [684, 420, 692, 490], head: { pitch: 24, yaw: 6 } });
  p.man({ f: -80, hip: [838, 345], neck: [802, 228], L: [802, 290, 752, 252], R: [862, 245, 800, 238, 0.02], l: [758, 385, 802, 455, 0.05], r: [852, 420, 846, 490], head: { pitch: 20 } }); void s;
});
const weavers = relief([1200, 190, 1882, 510], (p) => {
  p.rod(5, 0.025, 1215, 228, 1480, 228); p.rod(5, 0.03, 1347, 208, 1347, 362); p.box(1340, 205, 1356, 222, 0.05); p.box(1328, 326, 1362, 340, 0.06); p.box(1330, 352, 1362, 366, 0.06); p.rod(5, 0.02, 1476, 228, 1476, 480); p.rod(3, 0.025, 1366, 230, 1366, 330); p.box(1205, 395, 1385, 415, 0.05); p.rod(5, 0.04, 1228, 415, 1222, 492); p.rod(5, 0.03, 1300, 360, 1420, 430); p.rod(5, 0.03, 1290, 488, 1420, 470); p.rod(4, 0.02, 1290, 395, 1290, 490); p.wheel(1370, 432, 24, 0.04, 4, 5); p.wheel(1490, 333, 21, 0.03, 6, 3.5); p.rod(3, 0.03, 1420, 350, 1490, 333);
  p.box(1508, 392, 1580, 405, 0.05); p.rod(4, 0.05, 1520, 405, 1512, 490); p.rod(4, 0.05, 1570, 405, 1585, 488); p.wheel(1625, 422, 44, 0.05, 10, 3.6); p.rod(4, 0.05, 1628, 335, 1632, 480); p.rod(3, 0.05, 1600, 360, 1660, 352); p.rod(4, 0.03, 1590, 482, 1660, 478); p.rod(2.5, 0.05, 1607, 250, 1607, 300); p.rod(9, 0.04, 1607, 252, 1606, 232, 1603, 213);
  for (const x of [1803, 1862]) p.rod(4, 0.02, x, 208, x + 2, 480); for (let y = 218; y < 480; y += 20) p.rod(3, 0.018, 1803, y, 1862, y - 1);
  p.man({ f: 72, hip: [1240, 385], neck: [1262, 280], R: [1285, 330, 1326, 296], L: [1300, 348, 1335, 330, 0.03], r: [1312, 388, 1302, 470], l: [1310, 400, 1335, 480], g: 0.94, head: { pitch: 8 }, pose: { hair: 'bob' } });
  p.man({ f: -78, hip: [1430, 348], neck: [1424, 240], L: [1408, 325, 1352, 336], R: [1402, 262, 1366, 230, 0.04], l: [1420, 415, 1426, 484], r: [1436, 415, 1446, 484], g: 0.97, head: { pitch: 24 } });
  p.man({ f: 74, hip: [1540, 385], neck: [1550, 280], R: [1562, 332, 1606, 302], L: [1588, 315, 1608, 282, 0.04], r: [1592, 385, 1582, 470], l: [1578, 396, 1552, 470], g: 0.94, head: { pitch: 10 }, pose: { hair: 'bob' } });
  p.man({ f: 172, hip: [1786, 345], neck: [1777, 228], R: [1830, 285, 1852, 328, 0.04], L: [1745, 280, 1748, 312, 0.03], l: [1766, 415, 1746, 484], r: [1810, 415, 1830, 482], head: { pitch: 6, yaw: 10 } });
  p.man({ f: 8, hip: [1710, 350], neck: [1696, 234], R: [1664, 308, 1702, 362, 0.1], L: [1745, 285, 1742, 312, 0.1], r: [1688, 420, 1668, 484], l: [1732, 420, 1738, 480], head: { yaw: -18, pitch: 4 } });
  for (let i = 0; i < 5; i++) p.rod(6.5, 0.095 - 0.006 * Math.abs(i - 2), 1688 + i * 5, 350 + i * 7, 1738 + i * 5, 295 + i * 7);
});
const founders = relief([172, 955, 875, 1278], (p, s) => {
  p.rod(2.5, 0.02, 598, 965, 600, 1055); for (let i = 0; i < 6; i++) p.rod(1.6, 0.012, 585 + i * 7, 968, 596 + i * 2, 1000 + i * 4, 588 + i * 6, 1030); p.rod(3.5, 0.03, 600, 1052, 582, 1070, 576, 1098); p.rod(3.5, 0.03, 600, 1052, 622, 1066, 632, 1088);
  p.box(538, 1190, 708, 1252, 0.05); p.box(560, 1212, 660, 1226, 0.06); for (let i = 0; i < 9; i++) for (const y of [1198, 1244]) s.ball(p.p(548 + i * 18.5, y, 0.052), 0.0075, { k: 0.002 }); p.box(520, 1232, 540, 1252, 0.04); p.box(705, 1235, 730, 1252, 0.04); p.box(452, 1212, 478, 1250, 0.03); p.rod(4, 0.05, 628, 1140, 633, 1170, 634, 1192);
  p.man({ f: 66, hip: [203, 1112], neck: [226, 1000], R: [218, 1082, 268, 1106], L: [252, 1050, 272, 1046, 0.04], r: [208, 1190, 202, 1252], l: [230, 1180, 238, 1228], loin: true, head: { pitch: 8 } });
  p.box(255, 1130, 342, 1226, 0.085); p.box(240, 1224, 358, 1252, 0.09);
  s.piece(() => { const q = (x: number, y: number, z: number) => p.p(x, y, z), k = { k: 0.008 }; s.ell(q(302, 1118, 0.04), [0.075, 0.035, 0.05], k); s.tube([q(302, 1110, 0.04), q(300, 1075, 0.045)], [0.05, 0.036], k); s.ell(q(300, 1022, 0.06), [0.05, 0.07, 0.066], k); s.tube([q(300, 1016, 0.126), q(300, 1034, 0.142)], [0.007, 0.012], { k: 0.005 }); for (const e of [-1, 1]) { s.tube([q(300 + e * 4, 1012, 0.127), q(300 + e * 14, 1010, 0.112)], 0.008, { k: 0.004 }); s.ball(q(300 + e * 8, 1019, 0.119), 0.0075, { k: 0.003 }); }
    const r = rand(4); for (let i = 0; i < 26; i++) { const x = 282 + r() * 36, y = 1044 + r() * 26; s.tube([q(x, y - 6, 0.09), q(x + (r() - 0.5) * 8, y + 4, 0.1), q(x + (r() - 0.5) * 10, y + 13, 0.09)], [0.006, 0.009, 0.004], { k: 0.004 }); } for (let i = 0; i < 26; i++) { const a = -0.4 + (i / 25) * 3.94, x = 300 + Math.cos(a) * (20 + r() * 5), y = 1016 - Math.sin(a) * (27 + r() * 4); s.tube([q(x, y, 0.05), q(x + Math.cos(a) * 4 + 1, y + 2, 0.072), q(x - 1, y + 7, 0.064)], [0.01, 0.011, 0.005], { k: 0.004 }); } }, 0.008);
  p.box(372, 1166, 420, 1176, 0.05); p.rod(3.5, 0.05, 378, 1176, 372, 1250); p.rod(3.5, 0.05, 412, 1176, 420, 1250);
  p.man({ f: -76, hip: [404, 1146], neck: [390, 1042], L: [352, 1090, 318, 1050], R: [360, 1062, 326, 1030, 0.05], l: [342, 1170, 396, 1238], r: [352, 1184, 402, 1246, 0.02], g: 0.95, head: { pitch: 6 } });
  p.man({ f: 138, hip: [482, 1112], neck: [524, 1002], R: [542, 1082, 546, 1140], L: [505, 1080, 540, 1144, 0.02], l: [452, 1182, 436, 1250], r: [518, 1190, 520, 1252], head: { pitch: 26, yaw: -10 } });
  p.man({ f: -18, hip: [712, 1112], neck: [698, 1008], R: [668, 1078, 690, 1116, 0.09], L: [745, 1075, 655, 1120, 0.09], r: [690, 1178, 668, 1228], l: [738, 1190, 750, 1250], loin: true, head: { yaw: -16, pitch: 26 } });
  p.rod(4, 0.09, 580, 1140, 700, 1112); p.rod(4, 0.08, 520, 1130, 585, 1150);
  s.at({ pos: p.p(606, 1116, 0.055), rz: 38 }, () => { s.drum([0, -0.06, 0], [0, 0.06, 0], 0.062, { k: 0.004 }); s.ring([0, 0.058, 0], 0.06, 0.007, [0, 1, 0], { k: 0.003 }); s.ring([0, -0.02, 0], 0.063, 0.005, [0, 1, 0], { k: 0.003 }); });
  p.man({ f: -28, hip: [796, 1112], neck: [812, 1004], R: [776, 1080, 812, 1096, 0.095], L: [846, 1062, 836, 1088, 0.08], r: [776, 1194, 766, 1250], l: [828, 1180, 848, 1212], loin: true, head: { yaw: 40, pitch: 26 } });
  p.rod(3, 0.09, 836, 1065, 848, 1150, 856, 1212); p.box(824, 1214, 864, 1254, 0.055);
});
const smiths = relief([1145, 948, 1865, 1275], (p) => {
  p.box(1442, 1186, 1610, 1264, 0.1); p.box(1436, 1182, 1614, 1190, 0.108); p.man({ f: 6, hip: [1292, 1105], neck: [1286, 1016], R: [1262, 1055, 1292, 1064, 0.05], L: [1318, 1050, 1318, 1062, 0.05], r: [1282, 1160, 1280, 1210, 0], l: [1302, 1160, 1302, 1210, 0], z: 0.0, g: 0.82, head: { yaw: 10, pitch: 2 }, pose: { muscle: 0.6, hair: 'short' } });
  p.rod(4, 0.05, 1240, 1080, 1320, 1062); p.box(1262, 1070, 1282, 1086, 0.05); for (const x of [1285, 1300]) p.rod(2, 0.02, x, 1090, x, 1190);
  p.man({ f: 0, hip: [1580, 1092], neck: [1571, 994], R: [1516, 1042, 1516, 996, 0.05], L: [1620, 1050, 1604, 1088, 0.05], r: [1568, 1160, 1566, 1230, -0.2], l: [1590, 1160, 1590, 1230, -0.2], z: -0.015, g: 0.95, head: { yaw: -8, pitch: 14 } });
  p.rod(3.2, 0.06, 1512, 1008, 1526, 968); p.box(1514, 958, 1538, 971, 0.07, -20);
  p.man({ f: 56, hip: [1204, 1098], neck: [1218, 992], R: [1238, 1050, 1292, 1048], L: [1262, 1030, 1302, 1034, 0.05], r: [1186, 1180, 1178, 1250], l: [1248, 1178, 1280, 1246], loin: true, head: { pitch: 20 } });
  p.rod(4, 0.085, 1275, 1062, 1342, 1030);
  p.man({ f: 112, hip: [1386, 1104], neck: [1420, 990], R: [1436, 1070, 1468, 1106], L: [1425, 1060, 1482, 1100, 0.03], r: [1428, 1180, 1438, 1246], l: [1358, 1180, 1332, 1246], head: { pitch: 22 } });
  p.rod(3.2, 0.1, 1412, 1106, 1470, 1106, 1498, 1092); p.rod(3.2, 0.1, 1490, 1108, 1560, 1102);
  p.box(1474, 1112, 1580, 1128, 0.118); p.rod(6, 0.095, 1576, 1120, 1594, 1117, 1610, 1112); p.rod(6, 0.095, 1478, 1120, 1462, 1117, 1450, 1112); p.box(1500, 1126, 1552, 1140, 0.105); p.box(1506, 1138, 1546, 1172, 0.1); p.box(1490, 1168, 1564, 1186, 0.115);
  p.man({ f: 84, hip: [1754, 1108], neck: [1782, 1014], R: [1768, 1078, 1812, 1056], L: [1800, 1070, 1832, 1062, 0.03], r: [1838, 1160, 1796, 1216], l: [1746, 1180, 1756, 1246], g: 0.95, head: { pitch: 26 } });
  p.box(1795, 1068, 1860, 1080, 0.05); p.box(1770, 1216, 1850, 1226, 0.05); p.rod(3, 0.03, 1828, 1222, 1846, 1180); for (let i = 0; i < 9; i++) p.etch(2.6, 0.006, 1800 + i * 7, 958 + (i % 3) * 6, 1822 + i * 4 + (i % 2) * 8, 985 + i * 3, 1812 + i * 5, 1020, 1842 + i, 1060);
  p.man({ f: -14, hip: [1626, 1098], neck: [1668, 1004], R: [1622, 1068, 1586, 1100, 0.09], L: [1752, 988, 1706, 962, 0.05], r: [1604, 1172, 1566, 1206], l: [1688, 1180, 1710, 1248], loin: true, head: { yaw: -40, pitch: 8 } });
  p.rod(3.4, 0.06, 1690, 958, 1756, 980); p.box(1746, 968, 1766, 996, 0.07, 14); p.rod(4, 0.09, 1495, 1108, 1590, 1096);
});
const masons = relief([162, 220, 888, 557], (p, s) => {
  p.man({ f: 66, hip: [304, 382], neck: [346, 270], R: [300, 335, 330, 380, 0.04], L: [352, 340, 366, 380, 0.03], r: [292, 460, 288, 530, 0.02], l: [320, 450, 332, 528, 0], z: 0.005, head: { pitch: 24 } });
  p.man({ f: -48, hip: [692, 420], neck: [690, 318], L: [720, 360, 662, 384, 0.04], R: [660, 350, 654, 388, 0.04], l: [642, 450, 668, 528, 0.02], r: [650, 460, 675, 530, 0], z: -0.005, g: 0.92, head: { yaw: -30, pitch: 4 } });
  p.box(652, 368, 884, 452, 0.045); p.rod(4, 0.07, 650, 350, 652, 410); p.box(640, 342, 672, 358, 0.08); for (const [x, y] of [[345, 440], [680, 455], [808, 455]]) { p.box(x, y, x + 62, y + 10, 0.025); p.rod(4, 0.02, x + 8, y + 8, x - 4, y + 72); p.rod(4, 0.02, x + 54, y + 8, x + 66, y + 72); p.rod(3, 0.018, x, y + 44, x + 62, y + 44); }
  p.man({ f: -84, hip: [596, 372], neck: [610, 274], L: [562, 332, 506, 346], R: [560, 345, 512, 338, 0.03], l: [602, 445, 578, 515, 0.02], r: [596, 450, 602, 526, 0.0], z: 0.015, head: { pitch: 2 } });
  p.man({ f: 32, hip: [206, 378], neck: [246, 272], R: [214, 355, 262, 408], L: [256, 335, 270, 404, 0.09], r: [196, 460, 186, 530], l: [226, 455, 216, 530], loin: true, head: { yaw: 24, pitch: 18 } });
  p.rod(5, 0.095, 225, 402, 305, 422);
  p.man({ f: 78, hip: [346, 402], neck: [402, 298], R: [408, 372, 428, 458], L: [430, 385, 440, 462, 0.03], r: [410, 442, 402, 522], l: [302, 460, 258, 528], head: { pitch: 16 } });
  // great squared block on its corner
  const P: Array<[number, number]> = [[541, 540], [424, 446], [408, 378], [500, 351], [618, 424]]; s.shape((x, y, z) => { let d = -1; for (let i = 0; i < 5; i++) { const a = p.p(...P[i]), b = p.p(...P[(i + 1) % 5]), ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey); d = Math.max(d, ((x - a[0]) * -ey + (y - a[1]) * ex) / l); } return Math.max(d, z - 0.075); }, p.p(520, 446, 0.03), 0.3, { k: 0.002 }); for (let i = 0; i < 5; i++) p.rod(1.3, 0.0625, ...P[i], ...P[(i + 1) % 5]);
  p.man({ f: -118, hip: [816, 378], neck: [778, 250], L: [742, 335, 692, 350], R: [856, 285, 832, 246, 0.05], l: [790, 460, 762, 528], r: [846, 460, 874, 528], head: { pitch: 18 } });
  p.rod(4, 0.06, 812, 246, 850, 236); p.box(832, 220, 852, 246, 0.075, 20);
});
const haulers = relief([1157, 205, 1897, 545], (p, s) => {
  p.box(1157, 505, 1245, 535, 0.02); p.box(1648, 326, 1676, 342, 0.02); p.box(1682, 324, 1708, 340, 0.015); p.rod(6, 0.008, 1662, 342, 1670, 376, 1664, 420); p.rod(6, 0.006, 1692, 340, 1682, 372, 1690, 415); p.box(1372, 460, 1402, 490, 0.03); s.ring(p.p(1387, 474, 0.034), 0.02, 0.005, [0, 0, 1], { k: 0.002 }); for (let i = 0; i < 9; i++) p.etch(2.3, 0.004, 1345 + i * 11, 498, 1366 + i * 12, 514, 1392 + i * 11, 526);
  p.box(1790, 432, 1892, 470, 0.035); p.box(1812, 402, 1884, 430, 0.03); p.box(1780, 470, 1894, 482, 0.045); p.rod(1.4, 0.037, 1838, 432, 1838, 470); p.rod(1.4, 0.033, 1846, 402, 1846, 430); s.drum(p.p(1866, 386, -0.01), p.p(1866, 386, 0.045), 0.045, { k: 0.003 }); s.ring(p.p(1866, 386, 0.045), 0.04, 0.005, [0, 0, 1], { k: 0.002 });
  for (let i = 0; i < 4; i++) p.etch(2.6, 0.007, 1650, 470 + i * 7, 1700, 498 + i * 7, 1780, 502 + i * 8, 1890, 480 + i * 13);
  p.rod(6, 0.05, 1648, 478, 1690, 496, 1740, 480, 1800, 488, 1862, 476); p.rod(4, 0.075, 1598, 532, 1700, 418); p.rod(3, 0.05, 1186, 322, 1180, 400, 1178, 500);
  p.man({ f: -46, hip: [1386, 372], neck: [1364, 250], R: [1318, 292, 1304, 262, 0.08], L: [1430, 285, 1462, 332, 0.06], r: [1352, 440, 1342, 492], l: [1426, 452, 1452, 520], head: { pitch: 10, yaw: -10 } });
  p.man({ f: -66, hip: [1270, 362], neck: [1226, 262], L: [1228, 305, 1186, 322], R: [1262, 312, 1226, 330, -0.02], l: [1214, 418, 1222, 498], r: [1302, 440, 1336, 522], head: { pitch: 34 } });
  p.man({ f: 74, hip: [1482, 366], neck: [1552, 296], R: [1602, 365, 1662, 420], L: [1462, 252, 1524, 306, 0.055], r: [1552, 435, 1572, 520], l: [1482, 455, 1500, 510], head: { pitch: 30 } });
  p.rod(3.6, 0.085, 1188, 330, 1240, 272, 1300, 258, 1346, 250); p.rod(4.5, 0.07, 1462, 330, 1500, 350); p.rod(5, 0.085, 1640, 408, 1690, 432, 1682, 455, 1655, 480);
  p.man({ f: -74, hip: [1816, 348], neck: [1772, 250], L: [1782, 322, 1738, 358], R: [1862, 232, 1806, 290, 0.055], l: [1784, 400, 1782, 456], r: [1822, 408, 1806, 462], head: { pitch: 18 } });
  p.rod(4, 0.08, 1752, 335, 1706, 398);
});
const miners = relief([183, 960, 863, 1275], (p) => {
  p.rod(2.6, 0.012, 200, 1040, 215, 1000, 260, 975, 380, 982, 480, 972, 620, 985, 740, 972, 850, 985); const r = rand(9); for (let i = 0; i < 44; i++) { const x = 190 + r() * 640, y = 996 + r() * 250, d = 35 + r() * 80, t = (r() - 0.3) * 34; p.etch(2.3 + r() * 1.2, 0.0025 + r() * 0.003, x, y, x + d * 0.5, y + t * 0.65, x + d, y + t); }
  p.rod(2, 0.02, 206, 1040, 208, 1085); p.box(200, 1052, 214, 1084, 0.035);
  p.man({ f: 66, hip: [336, 1124], neck: [382, 1070], R: [352, 1112, 356, 1160, 0.05], L: [404, 1100, 398, 1132, 0.03], r: [370, 1170, 350, 1235, -0.2], l: [340, 1190, 330, 1245, -0.2], z: 0.0, g: 0.92, helmet: true, head: { pitch: 14 } });
  p.box(385, 1096, 426, 1134, 0.045, 24);
  p.man({ f: 118, hip: [276, 1118], neck: [292, 1006], R: [252, 1002, 288, 988, 0.02], L: [325, 1020, 338, 1004, 0.06], l: [212, 1142, 262, 1166, 0.05], r: [326, 1180, 354, 1248, 0.05], helmet: true, head: { pitch: -6, yaw: -20 } });
  p.rod(4, 0.075, 300, 992, 372, 1012); p.rod(5, 0.06, 374, 990, 380, 1010, 366, 1036);
  p.man({ f: 18, hip: [502, 1112], neck: [464, 1004], R: [450, 1062, 476, 1084, 0.1], L: [532, 1012, 566, 1032, 0.09], r: [452, 1152, 438, 1214], l: [540, 1172, 530, 1238], helmet: true, head: { yaw: 10, pitch: 24, tilt: -8 } });
  p.rod(5, 0.105, 402, 1190, 588, 1016); p.rod(3, 0.05, 376, 1210, 410, 1185);
  p.man({ f: 74, hip: [622, 1104], neck: [690, 1014], R: [678, 1082, 744, 1084], L: [712, 1072, 752, 1082, 0.04], r: [682, 1158, 668, 1242], l: [600, 1178, 562, 1246], helmet: true, head: { pitch: 26 } });
  p.rod(3, 0.07, 735, 1085, 800, 1082); p.wheel(776, 1242, 15, 0.04, 0, 5);
  p.man({ f: 168, hip: [808, 1120], neck: [834, 1004], L: [782, 1042, 800, 1008, 0.04], R: [862, 1050, 850, 1010, 0.02], l: [770, 1180, 738, 1244], r: [824, 1188, 824, 1248], head: { pitch: 20 } });
  p.rod(4, 0.05, 765, 1020, 820, 1005); p.rod(5, 0.045, 756, 1040, 770, 1010, 796, 986);
});
const woodcutters = relief([1120, 888, 1912, 1260], (p, s) => {
  p.heap(13, 0.009, (x, y) => y > 962 && y < 1206 + 9 * Math.sin(x * 0.13) + 5 * Math.sin(x * 0.31) && x > 1310 + Math.max(0, 1010 - y) * 0.6 && x < 1496 + 7 * Math.sin(y * 0.17) - Math.max(0, 1080 - y) * 0.22); for (let i = 0; i < 26; i++) { const y = 958 + i * 8; p.etch(3, 0.007, 1312 - i * 4.5 + (i % 3) * 5, y - 4, 1332 - i * 3, y + 5); }
  p.rod(20, 0.03, 1175, 1222, 1330, 1204); s.ring(p.p(1330, 1204, 0.03), 0.03, 0.005, [1, 0.1, 0], { k: 0.002 }); for (const v of [-9, 0, 9]) p.rod(1.6, 0.075 - Math.abs(v) * 0.0009, 1180, 1220 + v, 1325, 1203 + v); p.rod(12, 0.02, 1275, 1248, 1330, 1246);
  p.man({ f: 26, hip: [1166, 1074], neck: [1176, 970], R: [1138, 1026, 1184, 1060, 0.095], L: [1238, 978, 1272, 962, 0.06], r: [1160, 1150, 1156, 1230], l: [1246, 1092, 1218, 1164, 0.07], loin: true, head: { yaw: 40, pitch: -4 }, pose: { hair: 'short' } });
  s.at({ pos: p.p(1250, 1000, 0.085), rz: 45 }, () => s.slab([0, 0, 0], [0.4, 0.062, 0.03], 0.004, { k: 0.003 }));
  p.rod(34, 0.03, 1600, 1128, 1800, 1130); s.ring(p.p(1802, 1130, 0.03), 0.055, 0.006, [1, 0, 0], { k: 0.002 }); for (const v of [-20, -10, 2, 14]) p.rod(1.8, 0.03 + Math.sqrt(Math.max(0, 34 ** 2 - v * v)) * p.m, 1602, 1128 + v, 1796, 1130 + v); p.box(1690, 1160, 1850, 1200, 0.03);
  p.man({ f: 174, hip: [1406, 1082], neck: [1390, 972], R: [1476, 940, 1420, 910, -0.03], L: [1338, 962, 1384, 912, -0.03], l: [1370, 1160, 1352, 1234], r: [1450, 1150, 1486, 1234], g: 0.96, head: { pitch: -2, yaw: 24 } });
  p.rod(3.6, 0.03, 1384, 908, 1520, 934); p.box(1510, 926, 1530, 966, 0.045, 10);
  p.rod(2.5, 0.095, 1572, 1078, 1620, 1094, 1690, 1096, 1740, 1078, 1765, 1050); for (let i = 0; i < 4; i++) p.rod(3.4, 0.075, 1574 + i * 5, 1080 + i * 5, 1640, 1098 + i * 5.5, 1700, 1096 + i * 5.5, 1754 - i * 5, 1074 + i * 6);
  p.man({ f: 18, hip: [1562, 1088], neck: [1624, 992], R: [1538, 1042, 1576, 1062, 0.1], L: [1668, 1035, 1602, 1070, 0.09], r: [1556, 1160, 1532, 1234], l: [1624, 1150, 1640, 1234], head: { yaw: 14, pitch: 34 } });
  p.man({ f: -76, hip: [1850, 1072], neck: [1772, 976], L: [1764, 1058, 1748, 1096], R: [1890, 936, 1826, 1006, 0.055], l: [1786, 1086, 1858, 1112, 0.06], r: [1862, 1150, 1880, 1234, 0.03], head: { pitch: 20 }, pose: { hair: 'curly' } });
});
const cattle = relief([126, 120, 915, 490], (p, s) => {
  /** one beast seen from its left side, in pixels; dx, dy shift it, z = how far it stands out */
  const beast = (dx: number, dy: number, z: number, only?: 'head' | 'rear', f = 1) => { const q = (x: number, y: number, e = 0): V3 => p.p(197 + (x - 197) * f + dx, 187 + (y - 187) * f + dy, z + e * f), m = p.m * f, k = { k: 0.02 }, T = (v: Array<[number, number, number?]>, r: number[], kk = 0.02) => s.tube(v.map(([x, y, e]) => q(x, y, e ?? 0)), r.map((a) => a * m), { k: Math.min(0.012, kk * 0.4), ...(Math.max(...r) > 26 ? { squash: [[0, 0, 1], 0.55] as [V3, number] } : {}) });
    if (only !== 'rear') { T([[222, 180], [196, 200], [160, 226]], [28, 23, 15]); T([[210, 172], [180, 196], [154, 214]], [18, 15, 12]); s.ell(q(156, 226, 0.012), [0.03, 0.026, 0.03], { k: 0.01 }); s.ball(q(148, 222, 0.036), 0.006, { k: 0.003, cut: true }); s.ball(q(197, 187, 0.047), 0.0095, { k: 0.004 }); T([[190, 180, 0.044], [206, 184, 0.05]], [3, 3], 0.005); T([[150, 236, 0.03], [172, 238, 0.036]], [2, 2], 0.004); T([[236, 176, 0.045], [262, 180, 0.055], [278, 188, 0.04]], [6, 11, 4], 0.008); T([[222, 160, 0.03], [232, 148, 0.045], [244, 142, 0.05]], [8, 6, 2.5], 0.006); T([[206, 160, 0.0], [204, 146, 0.0], [214, 136, 0.0]], [8, 6, 2.5], 0.006); }
    if (only !== 'head') {
      if (!only) { T([[240, 190], [300, 210], [370, 240]], [40, 62, 78], 0.04); T([[250, 250], [300, 300], [345, 372]], [18, 16, 7], 0.025); for (const [a, b] of [[262, 262], [282, 300], [312, 342]]) T([[a, b - 24, 0.05], [a + 8, b, 0.04], [a + 16, b + 22, 0.02]], [3, 4, 2], 0.012); }
      T([[360, 245], [450, 258], [560, 252], [650, 235]], [82, 84, 80, 72], 0.05); T([[340, 180], [470, 188], [600, 176], [690, 168]], [16, 14, 14, 16], 0.03); s.ell(q(668, 225, 0.012), [0.14, 0.13, 0.085], { k: 0.015 }); s.ell(q(372, 262, 0.02), [0.12, 0.165, 0.085], { k: 0.015 });
      for (let i = 0; i < 7; i++) T([[450 + i * 22, 215, 0.078], [444 + i * 22, 260, 0.083], [452 + i * 22, 300, 0.078]], [2, 5, 2], 0.018);
      const leg = (x: number, y: number, e: number, back: boolean, sw: number) => { if (back) { T([[x, y, e], [x + 6 + sw * 0.3, y + 60, e], [x + 30 + sw, y + 108, e], [x + 8 + sw, y + 160, e], [x - 4 + sw, y + 188, e]], [44, 30, 14, 11, 12], 0.02); s.ball(q(x + 30 + sw, y + 106, e), 0.03, { k: 0.015 }); } else { T([[x, y, e], [x, y + 60, e], [x - 2 + sw, y + 112, e], [x - 4 + sw, y + 158, e], [x - 8 + sw, y + 184, e]], [40, 27, 15, 11, 12], 0.02); s.ball(q(x - 2 + sw, y + 110, e + 0.005), 0.033, { k: 0.015 }); } const fx = back ? x - 10 + sw : x - 14 + sw, fy = y + (back ? 204 : 200); T([[fx + 8, fy - 6, e], [fx - 8, fy + 6, e + 0.005]], [13, 12], 0.008); };
      if (!only) { leg(376, 272, 0.03, false, 0); leg(404, 270, -0.035, false, 28); leg(652, 256, 0.025, true, 30); leg(628, 256, -0.035, true, -30); T([[610, 330, 0.0], [640, 344, 0.0]], [22, 20], 0.02); for (const x of [612, 628, 642]) T([[x, 350, 0.01], [x, 368, 0.012]], [5, 3], 0.006); } else { leg(652, 256, 0.02, true, 8); leg(628, 256, -0.03, true, 40); }
      T([[706, 166, 0.03], [728, 190, 0.055], [730, 250, 0.06], [728, 320, 0.055], [736, 370, 0.045]], [9, 7, 6, 6, 10], 0.008); for (let i = 0; i < 5; i++) T([[732 + i, 350, 0.05], [728 + i * 5, 384, 0.05], [732 + i * 4, 408, 0.04]], [4, 5, 2], 0.004);
    } };
  beast(150, 30, -0.045, 'rear'); beast(256, -27, 0.0, 'head', 0.68); for (const [x, sw] of [[520, 0], [580, 24]]) { p.rod(11, 0.0, x, 360, x + sw * 0.4, 410, x - 6 + sw, 462); p.rod(12, 0.002, x - 2 + sw, 464, x - 16 + sw, 476); }
  beast(0, 0, 0.005);
  s.piece(() => { s.ell(p.p(252, 292, 0.095), [0.022, 0.024, 0.016], { k: 0.004 }); p.rod(3, 0.085, 240, 262, 250, 280); }, 0.008);
  p.man({ f: 142, hip: [222, 348], neck: [212, 262], R: [245, 250, 286, 218, 0.13], L: [180, 296, 146, 292, 0.11], r: [242, 405, 276, 462, 0.12], l: [200, 410, 176, 470, 0.1], z: 0.12, g: 0.82, head: { yaw: 20, pitch: -10 }, pose: { muscle: 0.5, hair: 'short' } });
});
const reapers = relief([1120, 155, 1908, 522], (p) => {
  const r = rand(7); for (let i = 0; i < 90; i++) { const x = 1350 + r() * 150, t = x + (r() - 0.55) * 90, h = 205 + r() * 130; p.etch(2.2 + r() * 0.7, 0.002 + r() * 0.0035, x, 490, (x + t) / 2 + (r() - 0.5) * 24, (490 + h) / 2, t, h); if (i % 2) p.etch(3.8, 0.006, t, h, t + (t - x) * 0.1, h - 13); }
  p.man({ f: 78, hip: [1208, 304], neck: [1282, 218], R: [1284, 292, 1312, 358], L: [1154, 190, 1222, 262, 0.055], r: [1252, 398, 1250, 492], l: [1172, 400, 1148, 494], head: { pitch: 26 } });
  p.rod(5, 0.085, 1232, 306, 1366, 490); p.rod(4, 0.07, 1290, 372, 1322, 360); p.box(1356, 484, 1380, 496, 0.06, -30); p.rod(3.5, 0.02, 1372, 492, 1410, 484, 1450, 492); for (let i = 0; i < 9; i++) p.etch(2.2, 0.006, 1372, 462 + i * 3, 1410, 474 + i * 4, 1446, 480 + i * 4);
  p.man({ f: 56, hip: [1690, 322], neck: [1692, 206], R: [1712, 268, 1750, 244], L: [1738, 208, 1756, 192, 0.05], r: [1688, 400, 1682, 494, 0.02], l: [1728, 390, 1738, 484, 0.01], z: 0.01, head: { pitch: 6 } });
  p.rod(4, 0.05, 1742, 186, 1800, 190, 1852, 220); p.rod(2.5, 0.035, 1744, 196, 1800, 206, 1846, 232); p.rod(5, 0.05, 1852, 218, 1826, 282); p.box(1744, 200, 1760, 238, 0.08);
  p.man({ f: -56, hip: [1562, 374], neck: [1516, 276], R: [1482, 330, 1472, 384, 0.09], L: [1628, 250, 1562, 318, 0.05], l: [1532, 480, 1624, 476, 0.045], r: [1476, 420, 1480, 492, 0.05], head: { pitch: 28, yaw: -6 } });
  for (let i = 0; i < 9; i++) p.rod(2.4, 0.09, 1468 + i * 1.5, 380, 1462 + i * 4, 405, 1436 + i * 9, 446);
  p.box(1838, 420, 1900, 438, 0.05); p.box(1850, 436, 1900, 505, 0.035);
  p.man({ f: -76, hip: [1878, 402], neck: [1822, 306], L: [1852, 372, 1802, 386], R: [1822, 350, 1796, 352, 0.05], l: [1792, 402, 1842, 486], r: [1772, 402, 1728, 492, 0.02], g: 0.96, head: { pitch: 30 } });
  p.rod(5, 0.09, 1598, 426, 1812, 380); p.rod(6, 0.095, 1780, 374, 1840, 380, 1868, 392);
});
const LIST: Array<[string, string, string, Work['build']]> = [
  ['mechaniker', 'Mechanics at a dynamo', 'Six men build machines: one files at the vice, others wind the coils of a great dynamo.', mechanics],
  ['weber', 'Weavers, spinner and carriers', 'A loom, a spinning wheel, a man with candles and one with a ladder.', weavers],
  ['giesser', 'Bronze founders', 'Two men finish the bust of a bearded man, three others pour metal into a mould.', founders],
  ['schmiede', 'Smiths at the anvil', 'Six men forge at the anvil.', smiths],
  ['steinmetze', 'Stone masons', 'Four men tilt a great block, two others carve.', masons],
  ['schiffer', 'Men hauling a rope in the harbour', 'Three men haul on a rope, a fourth stands among crates.', haulers],
  ['bergleute', 'Miners', 'Five miners with pick, bar and drill in the gallery.', miners],
  ['holzfaeller', 'Woodcutters', 'Four men split, saw and carry timber.', woodcutters],
  ['rinder', 'Cattle with a herd boy', 'A boy holds the leading ox by the neck.', cattle],
  ['schnitter', 'Reapers', 'Four men in the corn; one sharpens his scythe.', reapers],
];
// thirteen windows from the square to the canal, the door in the place of the seventh; the two reliefs nobody photographed are filled with repeats
const A: V3 = [844.86, 0, -416.06], u: V3 = [-0.1697, 0, 0.9855], L = 40.18;
const mids = Array.from({ length: 13 }, (_, i) => 0.6 + ((L - 1.0) * (i + 0.5)) / 13).filter((_, i) => i !== 6);
const n: V3 = [-0.9855, 0, -0.1697], at = (c: number) => ({ x: +(A[0] + u[0] * c + n[0] * 0.092).toFixed(3), z: +(A[2] + u[2] * c + n[2] * 0.092).toFixed(3), y: 2.0, facing: bearing(260.23) });
export default works(...LIST.map(([id, name, about, build], i): Work => { const o = at(mids[i]); return { id: `handelskammer-relief-${id}`, name, place: 'Biberstraße', artist: 'not established', year: '1907', about: `${about} Lead relief over a basement window of the Chamber of Commerce.`, ...o, also: i < 2 ? [at(mids[i + 10])] : undefined, photo: 'handelskammer-reliefs', fixed: true, build }; }));
