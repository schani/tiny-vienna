import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { band, console_, strap } from './light';
import { AXIS, C, EAVE, mir, stamp } from './plan';

/** Roofs, domes, light wells. Heights and ridges from the city's roof model, coverings from the aerial photograph. */

const LEAD = `seam${C.lead}`;
const DARK = 'seam#5b5a57';
const PALE_CAP = '#c9cccb';

type P3 = [number, number, number];
/** flat face given as [u, w, height] */
const plane = (p: Part, m: Mat, ...o: P3[]) => { for (let i = 1; i + 1 < o.length; i++) p.up(m, ...([o[0], o[i], o[i + 1]].map(([u, w, y]): V3 => [u, y, w]) as [V3, V3, V3])); };
/** rolled cap along a ridge or hip */
const cap = (p: Part, m: Mat, a: P3, b: P3, r = 0.12) => p.limb(m, [a[0], a[2] + r * 0.4, a[1]], [b[0], b[2] + r * 0.4, b[1]], r, r, 6);

/** frame of glass panes lying in a roof slope: corners a (low left), b (low right), c (high right), d (high left) */
function skylight(p: Part, a: P3, b: P3, c: P3, d: P3, nx: number, ny: number, glass: Mat = 'glass#5f7f92', bar: Mat = '#9aa5a8'): void {
  const at = (s: number, t: number, k: number): V3 => [0, 2, 1].map((i) => (a[i] * (1 - s) + b[i] * s) * (1 - t) + (d[i] * (1 - s) + c[i] * s) * t + (i === 2 ? k : 0)) as V3;
  const up = (m: Mat, w: V3, x: V3, y: V3, z: V3) => { p.up(m, w, x, y); p.up(m, w, y, z); };
  up(glass, at(0, 0, 0.12), at(1, 0, 0.12), at(1, 1, 0.12), at(0, 1, 0.12));
  p.detail(0.1, () => {
    for (let i = 0; i <= nx; i++) strap(p, bar, at(i / nx, 0, 0.13), at(i / nx, 1, 0.13), 0.1);
    for (let j = 0; j <= ny; j++) strap(p, bar, at(0, j / ny, 0.13), at(1, j / ny, 0.13), 0.1);
  });
  for (const [e, f] of [[at(0, 0, 0), at(1, 0, 0)], [at(1, 0, 0), at(1, 1, 0)], [at(1, 1, 0), at(0, 1, 0)], [at(0, 1, 0), at(0, 0, 0)]]) p.limb(bar, [e[0], e[1] + 0.08, e[2]], [f[0], f[1] + 0.08, f[2]], 0.1, 0.1, 4);
}

/** the high block of one half: hipped wings round two courts */
function highBlock(p: Part, s: number): void {
  const W = (w: number) => (s > 0 ? w : 2 * AXIS - w);
  const at = (u: number, w: number, y: number): P3 => [u, W(w), y];
  const [y0, y1] = [27.5, 32.45];
  const [l, r, a, b] = [-37.9, 43.9, 23.7, 79];
  const [rl, rr, ra, rb, rc] = [-31.1, 37.1, 31.3, 71.4, 3.2];
  const west = s > 0 ? LEAD : DARK;
  plane(p, DARK, at(l, a, y0), at(r - 2.2, a, y0), at(rr - 2.4, ra, y1), at(rl, ra, y1));
  plane(p, DARK, at(l, b, y0), at(r, b, y0), at(rr, rb, y1), at(rl, rb, y1));
  plane(p, DARK, at(r, a + 6.6, y0), at(r, b, y0), at(rr, rb, y1), at(rr, ra + 2.4, y1 - 1.3), at(rr - 0.3, ra + 2, y1 - 1.1));
  plane(p, LEAD, at(r - 2.2, a, y0), at(r - 2.2, a + 6.6, y0), at(rr - 0.3, ra + 2, y1 - 1.1), at(rr - 2.4, ra, y1));
  plane(p, LEAD, at(r - 2.2, a + 6.6, y0), at(r, a + 6.6, y0), at(rr - 0.3, ra + 2, y1 - 1.1));
  plane(p, west, at(l, a, y0), at(l, b, y0), at(rl, rb, y1), at(rl, ra, y1));
  // towards the two light wells
  for (const [c0, c1, e0, e1, m] of [[-23.4, -5.0, rl, rc, west], [11.4, 29.6, rc, rr, DARK]] as const) {
    const [f0, f1] = [39.7, 63.3];
    const high = (u: number) => (u === rr ? at(rr - 2.4, ra, y1) : at(u, ra, y1));
    plane(p, DARK, at(c0, f0, y0), at(c1, f0, y0), high(e1), high(e0));
    if (e1 === rr) plane(p, DARK, at(c1, f0, y0), at(rr, ra + 2.4, y1 - 1.3), high(e1));
    plane(p, DARK, at(c0, f1, y0), at(c1, f1, y0), at(e1, rb, y1), at(e0, rb, y1));
    plane(p, m, at(c0, f0, y0), at(c0, f1, y0), at(e0, rb, y1), at(e0, ra, y1));
    plane(p, DARK, at(c1, f0, y0), at(c1, f1, y0), at(e1, rb, y1), e1 === rr ? at(rr, ra + 2.4, y1 - 1.3) : at(e1, ra, y1));
    for (const [u, w, t, z] of [[c0, f0, e0, ra], [c0, f1, e0, rb], [c1, f1, e1, rb]]) cap(p, C.lead, at(u, w, y0), at(t, z, y1), 0.09);
  }
  for (const w of [ra, rb]) cap(p, PALE_CAP, at(rl, w, y1), at(w === ra ? rr - 2.4 : rr, w, y1), 0.2);
  cap(p, C.lead, at(rl, ra, y1), at(rl, rb, y1), 0.14);
  cap(p, C.lead, at(rr, ra + 2.4, y1 - 1.3), at(rr, rb, y1), 0.14);
  cap(p, C.lead, at(rc, ra, y1), at(rc, rb, y1), 0.14);
  for (const [u, w, t, z] of [[l, b, rl, rb], [r, b, rr, rb]]) cap(p, C.lead, at(u, w, y0), at(t, z, y1), 0.16);
  // flat tops of the risalits behind their rails
  for (const [u0, u1] of [[-37.6, -24.6], [30.9, 43.9]]) p.volume([[u0, W(78)], [u1, W(78)], [u1, W(80.7)], [u0, W(80.7)]], 27.4, 27.67, LEAD, LEAD);
  // long band of glass over the outer wing, glazed ridges over the wing between the wells
  const slope = (w: number) => y0 + ((w - b) / (rb - b)) * (y1 - y0);
  skylight(p, at(-23.4, 76, slope(76)), at(24, 76, slope(76)), at(24, 73.4, slope(73.4)), at(-23.4, 73.4, slope(73.4)), 30, 2);
  if (s > 0) {
    const g = (w: number) => y0 + ((w - a) / (ra - a)) * (y1 - y0);
    skylight(p, at(-13.4, 26.6, g(26.6)), at(29, 26.6, g(26.6)), at(29, 28.9, g(28.9)), at(-13.4, 28.9, g(28.9)), 26, 2);
  }
  for (const [w0, w1] of [[35.6, 47.4], [50.6, 62.2]]) for (const k of [-1, 1]) skylight(p, at(rc + k * 5, w0, 30), at(rc + k * 5, w1, 30), at(rc, w1, 32.85), at(rc, w0, 32.85), 12, 3, 'glass#7f9db0');
  for (const k of [35.6, 47.4, 50.6, 62.2]) end(p, C.lead, at(rc - 5, k, 28.4), at(rc - 5, k, 30.1), at(rc, k, 32.95), at(rc + 5, k, 30.1), at(rc + 5, k, 28.4));
  for (const [a, b] of [[35.6, 47.4], [50.6, 62.2]]) for (const k of [-5, 5]) end(p, C.lead, at(rc + k, a, 28.4), at(rc + k, b, 28.4), at(rc + k, b, 30.1), at(rc + k, a, 30.1));
  p.box(PALE_CAP, rc - 2.8, rc + 2.8, 32.2, 33.6, Math.min(W(48.6), W(49.5)), Math.max(W(48.6), W(49.5)), true);
  // vents and chimneys along the ridge
  for (const w of [38.5, 46, 53.5, 60]) p.box(PALE_CAP, -31.6, -30.6, 32.2, 33.5, Math.min(W(w), W(w + 2)), Math.max(W(w), W(w + 2)), true);
  for (const [u, w] of [[-31, 74.6], [36.8, 74.6], [30, 78]]) { const z = slope(w); p.chimney(u, W(w), z - 0.4, z + 1.7, 1.4, 0.7, 0, C.pale); }
  for (let u = -20; u < 30; u += 6.3) p.box(C.lead, u - 0.35, u + 0.35, 28.2, 28.75, Math.min(W(77.4), W(77.9)), Math.max(W(77.4), W(77.9)), true);
}

/** low roofs of one half over the wings of the main storey */
function lowRoofs(p: Part, s: number): void {
  const W = (w: number) => (s > 0 ? w : 2 * AXIS - w);
  const at = (u: number, w: number, y: number): P3 => [u, W(w), y];
  const chim = (u: number, w: number, y: number, h: number, a: number, b: number) => p.box(C.pale, u - a / 2, u + a / 2, y - 0.5, y + h, Math.min(W(w - b / 2), W(w + b / 2)), Math.max(W(w - b / 2), W(w + b / 2)), true);
  const E = EAVE + 0.05;
  // wing beside the portico, with the strip that runs on beside the high block
  plane(p, LEAD, at(54.8, 9.2, E + 0.3), at(54.8, 39.8, E + 0.3), at(45, 42.8, 25), at(45, 30.4, 25), at(42.6, 30.4, 25.8), at(42.6, 9.2, 25.8));
  plane(p, 'slab#7a6f66', at(32.2, 9.2, E), at(32.2, 22.9, E), at(42.6, 22.9, 25.8), at(42.6, 9.2, 25.8));
  cap(p, C.lead, at(42.6, 9.2, 25.8), at(42.6, 23, 25.8), 0.14);
  chim(43.2, 17.6, 25.6, 1.4, 0.9, 2.6);
  chim(47.6, 37.5, 24.2, 1.8, 0.8, 4.2);
  for (const w of [14.5, 25.5, 32]) p.box('#6d7376', 51.6, 52.3, 22.4, 23.3, Math.min(W(w), W(w + 0.7)), Math.max(W(w), W(w + 0.7)), true);
  skylight(p, at(48.6, 35, 23.95), at(48.6, 39, 23.95), at(46.6, 39, 24.7), at(46.6, 35, 24.7), 4, 2);
  // the wing between the pavilions on the Ring and the two that lead back from them
  plane(p, 'tile#6b625b', at(67.8, 48, E), at(67.8, 69, E), at(63.9, 69, 24.2), at(63.9, 48, 24.2));
  plane(p, LEAD, at(63.9, 48, 24.2), at(63.9, 69, 24.2), at(54.6, 69, 21.9), at(54.6, 48, 21.9));
  cap(p, C.lead, at(63.9, 49.5, 24.2), at(63.9, 67.5, 24.2), 0.12);
  plane(p, 'tile#6b625b', at(45, 39.7, E + 0.2), at(59, 39.7, E + 0.2), at(59, 44, 25.7), at(45, 44, 25.7));
  plane(p, LEAD, at(45, 49.9, E + 0.2), at(59, 49.9, E + 0.2), at(59, 44, 25.7), at(45, 44, 25.7));
  cap(p, C.lead, at(45, 44, 25.7), at(59.4, 44, 25.7), 0.12);
  plane(p, 'tile#6b625b', at(44.6, 76.5, E), at(59.4, 76.5, E), at(59.4, 72.4, 24.5), at(44.6, 72.4, 24.5));
  plane(p, LEAD, at(44.6, 63.6, E), at(59.4, 63.6, E), at(59.4, 72.4, 24.5), at(44.6, 72.4, 24.5));
  cap(p, C.lead, at(44.6, 72.4, 24.5), at(59.8, 72.4, 24.5), 0.12);
  for (const w of [48, 69]) end(p, C.lead, at(67.8, w, 21), at(67.8, w, E), at(63.9, w, 24.2), at(54.6, w, 21.9), at(54.6, w, 21));
  end(p, C.lead, at(59, 39.7, 21), at(59, 39.7, E + 0.2), at(59, 44, 25.7), at(59, 49.9, E + 0.2), at(59, 49.9, 21));
  end(p, C.lead, at(59.4, 63.6, 21), at(59.4, 63.6, E), at(59.4, 72.4, 24.5), at(59.4, 76.5, E), at(59.4, 76.5, 21));
  end(p, C.lead, at(-53.4, 77, 21), at(-53.4, 77, E), at(-53.4, 70.8, 24.4), at(-53.4, 68, 23.8), at(-53.4, 68, 21));
  end(p, C.lead, at(-61.6, 69, 21), at(-61.6, 69, E), at(-55.4, 69, 24.45), at(-52.4, 69, 23.4), at(-52.4, 69, 21));
  for (const w of [52.5, 57.5, 62, 66.5]) chim(59.4, w, 23, 2, 0.75, 1.9);
  for (const u of [48.6, 52, 55]) chim(u, 66.2, 22.6, 1.5, 2.4, 0.7);
  for (const w of [52.5, 56, 59.8, 63.6, 66.6]) { const y = (u: number) => 24.2 - ((u - 63.9) / 3.9) * (24.2 - E); skylight(p, at(66.8, w - 0.55, y(66.8)), at(66.8, w + 0.55, y(66.8)), at(65.2, w + 0.55, y(65.2)), at(65.2, w - 0.55, y(65.2)), 1, 1, 'glass#6d8494'); }
  skylight(p, at(48.6, 75.6, 22.3), at(55, 75.6, 22.3), at(55, 73.9, 23.6), at(48.6, 73.9, 23.6), 6, 1);
  // back wing and the one to the side street
  plane(p, LEAD, at(-61.6, 33.8, E + 0.1), at(-61.6, 69, E + 0.1), at(-55.4, 69, 24.45), at(-55.4, 33.8, 24.45));
  plane(p, 'seam#77756f', at(-48.5, 33.8, 22.4), at(-48.5, 71, 22.4), at(-55.4, 71, 24.45), at(-55.4, 33.8, 24.45));
  cap(p, C.lead, at(-55.4, 33.8, 24.45), at(-55.4, 69, 24.45), 0.12);
  plane(p, 'seam#77756f', at(-48.7, 39.3, 22.4), at(-38.4, 39.3, 22.4), at(-38.4, 33.8, 24.3), at(-48.7, 33.8, 24.3));
  plane(p, 'tile#6b625b', at(-53.4, 77, E), at(-37.9, 77, E), at(-37.9, 70.8, 24.4), at(-53.4, 70.8, 24.4));
  plane(p, 'seam#77756f', at(-48.9, 63.4, 22.4), at(-37.9, 63.4, 22.4), at(-37.9, 70.8, 24.4), at(-53.4, 70.8, 24.4), at(-53.4, 68, 23.8));
  cap(p, C.lead, at(-53.4, 70.8, 24.4), at(-37.9, 70.8, 24.4), 0.12);
  for (const w of [44, 50.6, 58.6, 63.8]) chim(-54.2, w, 24, 1.5, 0.8, w === 50.6 ? 3.6 : 2.4);
  for (const w of [42.8, 47.2, 51, 56.6, 63.2, 66]) { const y = (u: number) => 24.45 + ((u + 55.4) / 6.2) * (24.45 - E - 0.1); skylight(p, at(-60.6, w - 0.8, y(-60.6)), at(-60.6, w + 0.8, y(-60.6)), at(-58, w + 0.8, y(-58)), at(-58, w - 0.8, y(-58)), 3, 2, 'glass#84a3b6'); }
}

/** octagonal cupola of a corner pavilion on its stepped base */
/** open end of a roof, closed from both sides */
const end = (p: Part, m: Mat, ...o: P3[]) => { for (let i = 1; i + 1 < o.length; i++) { const [a, b, c] = [o[0], o[i], o[i + 1]].map(([u, w, y]): V3 => [u, y, w]); p.tri(m, a, b, c); p.tri(m, a, c, b); } };
export function dome(p: Part, u: number, w: number): void {
  stamp(p, 'dome', u, 0, w, (q) => {
    const S = C.pale;
    const a0 = Math.PI / 8;
    const k = 1 / Math.cos(a0);
    const oct = (list: Pt2[], m: Mat) => q.lathe(m, list.map(([r, y]): Pt2 => [r * k, y]), 0, 0, 8, a0, a0 + Math.PI * 2);
    q.volume([[-5, -5], [5, -5], [5, 5], [-5, 5]], EAVE, EAVE + 0.12, LEAD, null);
    // stepped square block behind the rail, then the eight-sided drum
    q.box(S, -4.5, 4.5, EAVE, 23.15, -4.5, 4.5, true);
    q.box(S, -4.62, 4.62, 23.15, 23.3, -4.62, 4.62, true);
    oct([[4.42, 23.3], [4.42, 23.5], [4.3, 23.56], [4.3, 24.3], [4.36, 24.36], [4.4, 24.44], [4.58, 24.5], [4.58, 24.66], [4.1, 24.74]], S);
    const R = 4.02;
    const H = 4.75;
    const n = 14;
    const line = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (i / n) * Math.PI * 0.5; return [R * Math.cos(t) ** 0.94 + (i === n ? 0.12 : 0), 24.74 + H * Math.sin(t)]; });
    // each of the eight faces is one curved sheet of small slates
    for (let f = 0; f < 8; f++) {
      const at = (i: number, s: number): V3 => {
        const [x, y] = line[i];
        const t = x * Math.tan(a0) * s;
        const a = (f * Math.PI) / 4;
        return [Math.sin(a) * x + Math.cos(a) * t, y, Math.cos(a) * x - Math.sin(a) * t];
      };
      q.curve(() => { for (let i = 0; i < n; i++) q.quad('lozenge#5f5650', at(i, -1), at(i, 1), at(i + 1, 1), at(i + 1, -1)); });
      // lead roll along the arris, in the direction between two faces
      const g = (f + 0.5) * (Math.PI / 4);
      const side = (i: number, o: number, d: number): V3 => { const v = at(i, 1); const w = i === n ? 0.6 : 1; return [v[0] + Math.cos(g) * o * w + Math.sin(g) * d, v[1] + d * 0.4, v[2] - Math.sin(g) * o * w + Math.cos(g) * d]; };
      q.curve(() => { for (let i = 0; i < n; i++) for (const [a, da, b, db] of [[-0.17, -0.12, -0.08, 0.1], [-0.08, 0.1, 0.08, 0.1], [0.08, 0.1, 0.17, -0.12]]) q.quad(C.lead, side(i, a, da), side(i, b, db), side(i + 1, b, db), side(i + 1, a, da)); });
    }
    q.lathe(C.lead, [[0.62, 29.36], [0.66, 29.46], [0.5, 29.56], [0.3, 29.66], [0.16, 29.86], [0.2, 29.96], [0.34, 30.1], [0.2, 30.26], [0.1, 30.36], [0.13, 30.5], [0.2, 30.6], [0.09, 30.74], [0.05, 30.9], [0.07, 31.1], [0.025, 31.2], [0.015, 32.3], [0, 32.35]], 0, 0, 14);
  });
}

/** convex roof of the middle block: slates in a pattern of crossing bands, leaded hips, dormers, an iron crest */
export function mansard(p: Part): void {
  const [y0, H] = [30.4, 10.1];
  // edges u0, u1, w0, w1: foot of the slates, where their curve runs out, and the platform over it
  const foot = [27.7, 56.4, -8.55, 7.77];
  const top = [33.6, 50.3, -2.6, 1.82];
  const deck = [32.7, 51.2, -3.48, 2.7];
  const n = 16;
  const ring = (t: number): number[] => foot.map((f, i) => f + (top[i] - f) * (1 - Math.cos((t * Math.PI) / 2)));
  const y = (t: number) => y0 + H * Math.sin((t * Math.PI) / 2);
  // faces: point at share s along the face and t up the curve, lifted off by d
  const faces: Array<{ len: number; at: (s: number, t: number, d?: number) => V3 }> = [
    { len: foot[1] - foot[0], at: (s, t, d = 0) => { const r = ring(t); return [r[0] + (r[1] - r[0]) * s, y(t) + d * t, r[3] + d]; } },
    { len: foot[3] - foot[2], at: (s, t, d = 0) => { const r = ring(t); return [r[1] + d, y(t) + d * t, r[3] + (r[2] - r[3]) * s]; } },
    { len: foot[1] - foot[0], at: (s, t, d = 0) => { const r = ring(t); return [r[1] + (r[0] - r[1]) * s, y(t) + d * t, r[2] - d]; } },
    { len: foot[3] - foot[2], at: (s, t, d = 0) => { const r = ring(t); return [r[0] - d, y(t) + d * t, r[2] + (r[3] - r[2]) * s]; } },
  ];
  const [PALEST, DARKEST] = ['#91918f', '#333338'];
  // length up the curve; the pattern counts metres from the middle of the face, so its meshes stay square
  const up = 13;
  for (const f of faces) {
    p.curve(() => { for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) p.quad(PALEST, f.at(j / 4, i / n), f.at((j + 1) / 4, i / n), f.at((j + 1) / 4, (i + 1) / n), f.at(j / 4, (i + 1) / n)); });
    // width of the face at t in metres, and the point m metres from its middle
    const wide = (t: number) => { const [a, b] = [f.at(0, t), f.at(1, t)]; return Math.hypot(b[0] - a[0], b[2] - a[2]); };
    const put = (m: number, t: number, d: number): V3 | null => { const w = wide(t); return Math.abs(m) > w / 2 - 0.7 ? null : f.at(0.5 + m / w, t, d); };
    const cell = 1.73;
    const rows = Math.round(up / cell);
    const cols = Math.ceil(f.len / cell / 2) + rows;
    // two dark courses side by side in both directions: where they cross, a light square stays open
    for (const s of [-1, 1]) for (let c = -cols; c <= cols; c++) for (const off of [-0.23, 0.23]) {
      const steps = rows * 2;
      for (let i = 0; i < steps; i++) {
        const [t0, t1] = [i / steps, (i + 1) / steps];
        const x = (t: number) => c * cell + s * t * rows * cell + off;
        const w = 0.27;
        const q = [put(x(t0) - w / 2, t0, 0.03), put(x(t0) + w / 2, t0, 0.03), put(x(t1) + w / 2, t1, 0.03), put(x(t1) - w / 2, t1, 0.03)];
        if (q.every(Boolean)) p.quad(DARKEST, ...(q as [V3, V3, V3, V3]));
      }
    }
    // four dark slates set crosswise in every mesh
    p.detail(0.14, () => {
      for (let r = 0; r <= rows * 2; r++) for (let c = -cols; c <= cols; c++) {
        const [m, t, h] = [(c + (r % 2 ? 0.5 : 0)) * cell, (r + (rows % 2 ? 0 : 0)) / (rows * 2), 0.085];
        // lines meet where m and t are both whole or both half; the meshes lie between
        const mid = t + 1 / (rows * 2);
        for (const [a, b] of [[0, 0.17], [0.17, 0], [0, -0.17], [-0.17, 0]]) {
          const [x, v] = [m + a, mid + b / up];
          const q = [put(x, v - h / up, 0.035), put(x + h, v, 0.035), put(x, v + h / up, 0.035), put(x - h, v, 0.035)];
          if (v + h / up < 0.98 && q.every(Boolean)) p.quad(DARKEST, ...(q as [V3, V3, V3, V3]));
        }
      }
    });
    // hips: a strip of scales between two lead rolls
    for (const e of [0, 1]) for (let i = 0; i < n; i++) {
      const [a, b] = [i / n, (i + 1) / n];
      const at = (m: number, t: number, d: number) => { const k = m / wide(t); return f.at(e ? 1 - k : k, t, d); };
      const strip = (m: Mat, u: number, v: number, d: number) => (e ? p.quad(m, at(v, a, d), at(u, a, d), at(u, b, d), at(v, b, d)) : p.quad(m, at(u, a, d), at(v, a, d), at(v, b, d), at(u, b, d)));
      strip('#a9b3b6', 0, 0.3, 0.1);
      strip('scale#7f8a90', 0.3, 0.68, 0.05);
      strip('#a9b3b6', 0.68, 0.95, 0.1);
      p.limb('#b7c0c2', at(0.8, a, 0.09), at(0.8, b, 0.09), 0.08, 0.08, 5);
      if (!e) p.limb('#b7c0c2', f.at(0, a, 0.05), f.at(0, b, 0.05), 0.14, 0.14, 6);
    }
  }
  // platform flaring out on a lead cove
  const Y = 41.3;
  const T: Pt2[] = [[deck[0], deck[3]], [deck[1], deck[3]], [deck[1], deck[2]], [deck[0], deck[2]]];
  p.run(T, [[-0.42, Y - 1.3], [-0.36, Y - 1], [-0.22, Y - 0.72], [0, Y - 0.5], [0.24, Y - 0.38], [0.24, Y - 0.24], [0.34, Y - 0.2], [0.34, Y], [-0.1, Y + 0.02]], '#a4aeb1', true);
  for (const w of [deck[2], deck[3]]) plane(p, LEAD, [deck[0], w, Y], [deck[1], w, Y], [deck[1] - 3, AXIS, Y + 0.3], [deck[0] + 3, AXIS, Y + 0.3]);
  for (const [u, d] of [[deck[0], 3], [deck[1], -3]]) plane(p, LEAD, [u, deck[2], Y], [u, deck[3], Y], [u + d, AXIS, Y + 0.3]);
  T.forEach((a, i) => p.on(a, T[(i + 1) % 4], (q, l) => {
    // iron rail of upright bars bound by rings
    const k = Math.round(l / 0.62);
    for (const h of [0.08, 0.74, 0.92]) q.box(C.leadDark, 0, l, Y + h, Y + h + 0.045, 0.1, 0.14, true);
    for (let j = 0; j < k; j++) stamp(q, 'crest', ((j + 0.5) * l) / k, Y, 0.12, (s) => {
      const bar = (m: Mat, x: number, z0: number, z1: number) => { for (const d of [0, 1]) s.quad(m, [x + (d ? 0.016 : -0.016), z0, 0], [x + (d ? -0.016 : 0.016), z0, 0], [x + (d ? -0.016 : 0.016), z1, 0], [x + (d ? 0.016 : -0.016), z1, 0]); };
      for (const x of [-0.3, 0]) bar(C.leadDark, x, 0, x ? 1.12 : 0.94);
      for (let g = 0; g < 10; g++) {
        const [a, b] = [(g / 10) * Math.PI * 2, ((g + 1) / 10) * Math.PI * 2];
        const at = (t: number, r: number): V3 => [-0.15 + Math.cos(t) * r * 0.6, 0.42 + Math.sin(t) * r, 0.01];
        s.quad(C.leadDark, at(a, 0.22), at(a, 0.255), at(b, 0.255), at(b, 0.22));
        s.quad(C.leadDark, at(b, 0.22), at(b, 0.255), at(a, 0.255), at(a, 0.22));
      }
    });
  }));
  for (const u of [deck[0] + 0.2, deck[1] - 0.2]) {
    p.lathe(C.leadDark, [[0.2, Y], [0.22, Y + 0.12], [0.1, Y + 0.3], [0.07, Y + 0.8], [0.16, Y + 0.95], [0.07, Y + 1.1], [0.04, Y + 1.3], [0.03, Y + 2.1], [0.08, Y + 2.2], [0, Y + 2.4]], u, AXIS, 8);
    for (const h of [1.45, 1.75]) for (const e of [-1, 1]) for (const [x, z] of [[0.3, 0], [0, 0.3]]) p.limb(C.leadDark, [u, Y + h, AXIS], [u + e * x, Y + h + 0.16, AXIS + e * z], 0.02, 0.008, 3);
  }
  // dormers with round-headed lights between little pilasters: five and five, three and three
  for (const u of [31.55, 36.9, 42.3, 47.65, 53]) { stampDormer(p, u, foot[3] + 0.18, 0); stampDormer(p, u, foot[2] - 0.18, Math.PI); }
  for (const w of [-5.55, AXIS, 4.75]) { stampDormer(p, foot[1] + 0.18, w, Math.PI / 2); stampDormer(p, foot[0] - 0.18, w, -Math.PI / 2); }
}
function stampDormer(p: Part, u: number, w: number, ry: number): void {
  const q = new Part();
  const L = '#93a1a7';
  const D = '#7e8c93';
  const v: Win = { x: 0, w: 0.86, lo: 0.42, hi: 2, arch: true };
  q.wall(L, -0.86, 0.86, -0.1, 2.22, [v], 0, 0.22);
  q.pane(v, -0.2, C.iron, 2, 3, 0.05);
  // cheeks and rolled roof run back into the slates
  q.quad(D, [0.86, -0.1, 0], [0.86, -0.1, -2.6], [0.86, 2.3, -2.6], [0.86, 2.3, 0]);
  q.quad(D, [-0.86, -0.1, -2.6], [-0.86, -0.1, 0], [-0.86, 2.3, 0], [-0.86, 2.3, -2.6]);
  for (const s of [-1, 1]) {
    q.box(L, s * 0.7 - 0.15, s * 0.7 + 0.15, 0.1, 1.75, 0, 0.12);
    q.box(L, s * 0.7 - 0.2, s * 0.7 + 0.2, 1.75, 1.92, 0, 0.18);
    q.box(L, s * 0.7 - 0.19, s * 0.7 + 0.19, 0.1, 0.34, 0, 0.17);
    console_(q, L, s * 1, -0.05, 1.1, 0, 0.12, 0.24);
  }
  band(q, L, 0, v.hi - 0.43, [[0.43, 0], [0.43, 0.06], [0.52, 0.06], [0.52, 0]], 0, Math.PI, 10);
  q.box(L, -1.02, 1.02, -0.12, 0.1, -0.2, 0.26);
  q.box(L, -1.02, 1.02, 1.95, 2.2, -0.2, 0.2);
  q.box(L, -1.12, 1.12, 2.2, 2.32, -0.2, 0.34);
  // segmental hood
  const arc = (k: number, r: number): Pt2 => { const a = Math.PI * (0.18 + 0.64 * k); return [Math.cos(a) * r, 1.72 + Math.sin(a) * r]; };
  for (let k = 0; k < 8; k++) {
    const [a, b, c, d] = [arc(k / 8, 1.32), arc((k + 1) / 8, 1.32), arc((k + 1) / 8, 1.16), arc(k / 8, 1.16)];
    q.quad(D, [a[0], a[1], 0.36], [a[0], a[1], -2.6], [b[0], b[1], -2.6], [b[0], b[1], 0.36], 1.08);
    q.quad(L, [d[0], d[1], 0.36], [a[0], a[1], 0.36], [b[0], b[1], 0.36], [c[0], c[1], 0.36]);
    q.quad(D, [d[0], d[1], 0.02], [d[0], d[1], 0.36], [c[0], c[1], 0.36], [c[0], c[1], 0.02], 0.8);
    q.tri(L, [0, 2.32, 0.02], [d[0], d[1], 0.02], [c[0], c[1], 0.02]);
  }
  p.add(q, u, 33.1, w, ry);
}

/** library roof: glass over the reading room, bright sheet towards the court; glazed hips over the risalits */
export function libraryRoof(p: Part): void {
  const [n, s] = [2 * AXIS - 22.8, 22.8];
  plane(p, 'seam#a3adb0', [-64.9, n, 27.75], [-64.9, s, 27.75], [-62.2, s, 29.9], [-62.2, n, 29.9]);
  for (const [a, b] of [[-62.2, -55.75], [-49.3, -55.75]]) skylight(p, a < b ? [a, n + 0.6, 29.9] : [a, s - 1, 29.9], a < b ? [a, s - 1, 29.9] : [a, n + 0.6, 29.9], a < b ? [b, s - 1, 32.6] : [b, n + 0.6, 32.6], a < b ? [b, n + 0.6, 32.6] : [b, s - 1, 32.6], 44, 5, 'glass#8fa1a6', '#b4bcbc');
  cap(p, PALE_CAP, [-55.75, n, 32.65], [-55.75, s, 32.65], 0.18);
  for (const w of [n + 0.55, s - 0.95]) plane(p, C.lead, [-62.2, w, 29.8], [-55.75, w, 32.6], [-49.3, w, 29.8]);
  for (const w of [n + 0.55, s - 0.95]) p.quad(C.lead, [-62.2, 28, w], [-49.3, 28, w], [-49.3, 29.9, w], [-62.2, 29.9, w]);
  plane(p, 'seam#b9c0c2', [-49.3, n, 29.9], [-49.3, s, 29.9], [-39.6, s, 28], [-39.6, n, 28]);
  for (const [u, w] of [[-47.6, -5], [-47.8, 17], [-49, -21.4], [-55.6, 21.7]]) p.box(PALE_CAP, u - 0.4, u + 0.4, 29, 30.5, w - 0.35, w + 0.35, true);
  for (const k of [1, -1]) {
    const W = (w: number) => (k > 0 ? w : 2 * AXIS - w);
    const at = (u: number, w: number, y: number): P3 => [u, W(w), y];
    const [u0, u1, w0, w1, m, y0, y1] = [-65.6, -40.1, 24.1, 32.8, 28.45, 32.95, 34.6];
    const f = 4.3;
    skylight(p, at(u0, w1, y0), at(u1, w1, y0), at(u1 - f, m, y1), at(u0 + f, m, y1), 20, 4, 'glass#96a29c', '#c6ccc8');
    skylight(p, at(u1, w0, y0), at(u0, w0, y0), at(u0 + f, m, y1), at(u1 - f, m, y1), 20, 4, 'glass#96a29c', '#c6ccc8');
    skylight(p, at(u0, w0, y0), at(u0, w1, y0), at(u0 + f, m, y1), at(u0 + f, m, y1), 7, 4, 'glass#96a29c', '#c6ccc8');
    skylight(p, at(u1, w1, y0), at(u1, w0, y0), at(u1 - f, m, y1), at(u1 - f, m, y1), 7, 4, 'glass#96a29c', '#c6ccc8');
    p.volume([[-66.3, W(23.4)], [-39.4, W(23.4)], [-39.4, W(33.5)], [-66.3, W(33.5)]], 32.8, 32.9, LEAD, null);
  }
}

/** plain court walls round a light well, its floor at y */
function well(p: Part, u0: number, u1: number, w0: number, w1: number, floor: number, top: number, rows: Array<[number, number, number]>, paving: Mat): void {
  const wall = '#d6cdb9';
  const o: Pt2[] = [[u0, w0], [u1, w0], [u1, w1], [u0, w1]];
  // seen from inside: each wall from its right end to its left
  const [a, b] = [Math.min(w0, w1), Math.max(w0, w1)];
  const list: Array<[Pt2, Pt2]> = [[[u0, a], [u1, a]], [[u1, a], [u1, b]], [[u1, b], [u0, b]], [[u0, b], [u0, a]]];
  for (const [c, d] of list) p.on(c, d, (q, l) => {
    const n = Math.max(1, Math.round(l / 4.4));
    const wins = rows.flatMap(([lo, hi, w]) => Array.from({ length: n }, (_, i): Win => ({ x: ((i + 0.5) * l) / n, w, lo, hi })));
    q.wall(wall, 0, l, 0.2, top, wins, 0, 0.2);
    for (const v of wins) {
      q.pane(v, -0.18, '#d9d3c4', 2, v.hi - v.lo > 2 ? 1 : 0, 0.1);
      // plaster band round the light, sill
      for (const [a, b, c, d] of [[-v.w / 2 - 0.2, -v.w / 2, v.lo, v.hi + 0.2], [v.w / 2, v.w / 2 + 0.2, v.lo, v.hi + 0.2], [-v.w / 2, v.w / 2, v.hi, v.hi + 0.2]]) q.flat('#c5bba5', v.x + a, v.x + b, c, d, 0.03);
      q.box('#c5bba5', v.x - v.w / 2 - 0.26, v.x + v.w / 2 + 0.26, v.lo - 0.13, v.lo, 0, 0.14);
    }
    q.box('#a9a08e', 0, l, 0.2, floor + 0.9, 0, 0.08);
    q.run([[0, 0], [l, 0]], [[0, top - 0.5], [0.12, top - 0.42], [0.16, top - 0.2], [0.42, top - 0.12], [0.42, top], [-0.9, top + 0.02]], '#c5bba5');
    // rain pipes in the corners
    q.limb(C.leadDark, [0.35, floor, 0.12], [0.35, top - 0.4, 0.12], 0.06, 0.06, 6);
  });
  p.volume(o, floor - 0.1, floor, paving, null);
}

export function wells(p: Part): void {
  const HIGH: Array<[number, number, number]> = [[1.1, 2.9, 1.2], [5.6, 8.4, 1.35], [9.6, 10.8, 1.1], [13.4, 16.4, 1.4], [17.4, 18.6, 1.1], [22.9, 25.3, 1.35]];
  const LOW: Array<[number, number, number]> = [[1.1, 2.9, 1.2], [5.6, 8.4, 1.3], [13.4, 16.4, 1.35], [17.6, 18.7, 1]];
  for (const s of [1, -1]) {
    const W = (w: number) => (s > 0 ? w : 2 * AXIS - w);
    well(p, 10.5, 29.9, W(38.9), W(63.4), 0.35, 27.5, HIGH, 'slab#a39c90');
    well(p, -23.5, -4.3, W(39), W(63.5), s > 0 ? 0.35 : 8.3, 27.5, s > 0 ? HIGH : HIGH.slice(2).map((r) => r), s > 0 ? 'slab#a39c90' : '#7c9a58');
    well(p, 45, 54.4, W(50.2), W(63.4), 0.35, 21.7, LOW, 'slab#a39c90');
    well(p, -48.4, -38.8, W(39.1), W(63.2), 5, 22.4, LOW.slice(1), 'slab#8a867c');
    // glass roof low down in the narrow well by the library
    skylight(p, [-48.4, W(63.2), 9.7], [-48.4, W(39.1), 9.7], [-38.8, W(39.1), 9.9], [-38.8, W(63.2), 9.9], 10, 4, 'glass#4b5a60', '#7b8588');
    // glass pavilion set askew, with its bridge
    const q = new Part();
    const [h, a, b] = [4.2, 3.2, 4.8];
    q.box('sky#7f9ba6', -a, a, 0.35, h, -b, b, true);
    for (let i = 0; i <= 4; i++) for (const z of [-b, b]) q.box('#8f9698', -a + (i * a) / 2 - 0.05, -a + (i * a) / 2 + 0.05, 0.35, h, z - 0.06, z + 0.06, true);
    for (let i = 0; i <= 6; i++) for (const x of [-a, a]) q.box('#8f9698', x - 0.06, x + 0.06, 0.35, h, -b + (i * b) / 3 - 0.05, -b + (i * b) / 3 + 0.05, true);
    q.volume([[-a - 0.2, -b - 0.2], [a + 0.2, -b - 0.2], [a + 0.2, b + 0.2], [-a - 0.2, b + 0.2]], h, h + 0.14, 'sky#a9c0c4', '#8f9698');
    for (let i = 1; i < 6; i++) q.box('#c9d0d0', -a - 0.2, a + 0.2, h + 0.14, h + 0.2, -b + (i * b) / 3 - 0.04, -b + (i * b) / 3 + 0.04);
    q.box('#b3ad9f', -1, 1, h - 0.5, h - 0.2, b, b + 4.3, true);
    for (const x of [-1, 1]) q.railing(C.iron, 0, 0.01, h, 0.1, 0), q.box('#8f9698', x - 0.03, x + 0.03, h - 0.2, h + 0.8, b, b + 4.3, true);
    p.add(q, 19.8, 0, W(51.1), s > 0 ? 0.09 : Math.PI + 0.12);
  }

}

export function roofs(p: Part): void {
  for (const s of [1, -1]) {
    highBlock(p, s);
    lowRoofs(p, s);
    for (const c of [[64.2, 73.25], [64.2, 43.75], [-57.98, 73.32]] as Pt2[]) { const [u, w] = s > 0 ? c : mir(c); dome(p, u, w); }
  }
  libraryRoof(p);
  mansard(p);
}
