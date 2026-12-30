import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, shape, stroke, vase } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { type FrontMember, type FrontPlan, type FrontRow, type Pieces, spot } from '../plan';
import { all, curl, type Draw, ground, type Hole, type Pt } from './laneKit';
import { coping, mullions } from './lugeckPieces';
import { type Bow, bowRing, roundBay } from './tuchlaubenMiddle';

/** The Schönbrunnerhaus, Tuchlauben 8: it stands free between Tuchlauben, Milchgasse and the lane to Petersplatz. */
export const pieces: Pieces = {};
const STONE = '#c6c4bc', FIELD = '#d0cbbb', TRIM = '#c0bcb1', BAND = '#bcb8ad', COPPER = '#86a99b', TILE = 'tile#8f4a38', WHITE = 'sash#d8d8d4';

// ---------------------------------------------------------------- ornament
/** small bowed balcony with fat balusters, a shouting mask between leaves and two scrolled brackets under it: middle, floor, half width; `lean`: along the lanes, with fewer faces */
const maskBalcony = (p: Part, x: number, y: number, half: number, d: number, m: Mat, lean = false): void => stamp(p, `sb balcony ${half}${d}${lean}`, x, y, 0, (q) => {
  const n = 8, pts = (k: number, out: number): Pt[] => [[-half - k, 0], [-half - k, d * 0.45 + out], ...Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [t * half * 0.82, d * 0.55 + (1 - t * t) * d * 0.45 + out]; }), [half + k, d * 0.45 + out], [half + k, 0]];
  q.run(pts(0.02, 0), [[-0.2, -0.3], [0, -0.3], [0.04, -0.2], [0.14, -0.12], [0.14, 0.02], [-0.3, 0.05]], m); q.run(pts(0, -0.05), [[-0.16, 0.78], [0.04, 0.78], [0.06, 0.88], [-0.16, 0.9]], m);
  const rail = pts(0, -0.12); q.detail(0.05, () => { const b = lean ? 4 : 6; for (let i = 0; i <= b; i++) { const t = (i / b) * 2 - 1; q.baluster(m, t * half * 0.74, d * 0.5 + (1 - t * t) * d * 0.4 - 0.06, 0.05, 0.78, 0.075); } }); for (const [u, v] of [rail[1], rail[rail.length - 2]]) q.box(m, u - 0.11, u + 0.11, 0.03, 0.8, v - 0.16, v + 0.07);
  if (lean) { palmette(q, m, 0, -0.8, 0.12, 0.5, 0.42, 0.12, 5); q.ball(m, [0, -0.5, 0.16], [0.13, 0.2, 0.12], 6); } else mask(q, m, 0, -0.52, 0.12, 0.62, true); q.prism(m, [[-0.2, -0.9], [0.2, -0.9], [0.3, -0.28], [-0.3, -0.28]], 0, 0.14); q.detail(0.06, () => { for (const s of [-1, 1]) for (const a of lean ? [0.6] : [0.3, 0.75, 1.2]) leaf(q, m, [s * 0.2, -0.75], [s * (0.2 + Math.cos(a) * 0.52), -0.75 + Math.sin(a) * 0.48], 0.14, 0.06, 0.06); });
  for (const s of [-1, 1]) { q.box(m, s * (half - 0.14) - 0.12, s * (half - 0.14) + 0.12, -0.85, -0.28, 0, 0.16); if (lean) q.box(m, s * (half - 0.14) - 0.1, s * (half - 0.14) + 0.1, -0.56, -0.28, 0.16, d * 0.6, true); else curl(q, m, s * (half - 0.14), -0.44, 0.14, s, 0.1, d * 0.6); }
});
/** crest that swings over a pair of windows, a head between scrolls and garlands under it: middle, foot, half width */
const maskCrest = (p: Part, x: number, y: number, half: number, m: Mat, lean = false): void => stamp(p, `sb crest ${half}${lean}`, x, y, 0, (q) => {
  const n = lean ? 8 : 12, pts: Pt[] = [[-half - 0.12, 0], [-half * 0.7, 0], ...Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [t * half * 0.66, 0.06 + 0.42 * Math.cos((t * Math.PI) / 2)]; }), [half * 0.7, 0], [half + 0.12, 0]];
  shape(q, m, [[-half * 0.62, -0.42], [half * 0.62, -0.42], ...[...pts].reverse().filter(([u]) => Math.abs(u) < half * 0.68)], 0.06); coping(q, m, pts, 0.1, 0, 0.2); coping(q, m, pts, 0.09, 0, 0.34, 0.09); coping(q, 'metal#6f7672', pts, 0.025, 0, 0.38, 0.17);
  mask(q, m, 0, 0.1, 0.12, 0.46); for (const s of [-1, 1]) { q.box(m, s * half - 0.1, s * half + 0.1, -0.62, 0, 0, 0.12); if (lean) { q.box(m, s * half - 0.08, s * half + 0.08, -0.26, 0, 0.12, 0.24, true); q.detail(0.06, () => { stroke(q, m, [[s * 0.26, -0.1], [s * (half * 0.5), -0.32], [s * (half - 0.14), -0.12]], 0.1, 0.12); leaf(q, m, [s * 0.22, 0.0], [s * 0.56, 0.12], 0.16, 0.06, 0.06); leaf(q, m, [s * half, -0.6], [s * half, -0.95], 0.13, 0.02, 0.06); }); continue; } curl(q, m, s * half, -0.14, 0.1, s, 0.1, 0.24); q.detail(0.06, () => { curl(q, m, s * 0.36, 0.02, 0.12, s, 0.05, 0.14); festoon(q, m, s > 0 ? 0.3 : -half + 0.12, s > 0 ? half - 0.12 : -0.3, -0.18, 0.05, 0.18, 0.055); stroke(q, m, [[s * half, -0.62], [s * half, -0.9]], 0.05, 0.05); }); }
});
/** flat pilaster over three storeys: foot block with a ledge, plain shaft, scrolls with flowers that hang down */
const giant = (p: Part, x: number, w: number, m: Mat, lean = false): void => stamp(p, `sb giant ${w.toFixed(2)}${lean}`, x, 0, 0, (q) => {
  const r = w / 2, d = 0.2; q.box(m, -r - 0.05, r + 0.05, 7.95, 10.05, 0, d + 0.04); q.box(m, -r - 0.1, r + 0.1, 10.05, 10.2, 0, d + 0.14, true); q.box(m, -r - 0.16, r + 0.16, 10.2, 10.32, 0, d + 0.24, true); q.box(m, -r - 0.06, r + 0.06, 10.32, 10.62, 0, d + 0.06, true); q.box(m, -r, r, 10.62, 19.3, 0, d);
  q.box(m, -r - 0.12, r + 0.12, 19.0, 19.16, 0, d + 0.2, true); for (const s of [-1, 1]) curl(q, m, s * r * 0.72, 18.74, 0.21, s, d * 0.6, d + 0.18); q.detail(0.06, () => { palmette(q, m, 0, 18.55, d, 0.5, 0.42, 0.1, 5); for (const s of [-1, 1]) { stroke(q, m, [[s * r * 0.8, 18.5], [s * r * 0.4, 18.2], [0, 18.12]], 0.09, d + 0.09, 3); leaf(q, m, [s * r * 0.7, 18.5], [s * r * 0.75, 18.1], 0.14, d, 0.06); } if (lean) for (const [a, b] of [[18.12, 17.66], [17.74, 17.2]]) leaf(q, m, [0, a], [0, b], 0.2, d, 0.07); else for (let k = 0; k < 7; k++) q.ball(m, [Math.sin(k * 2.2) * 0.03, 18.05 - k * 0.15, d + 0.03], [0.09 - k * 0.008, 0.08, 0.06], 5); });
});
/** two fluted brackets under the great cornice, a drop below them */
const atticBrackets = (p: Part, x: number, m: Mat, lean = false): void => stamp(p, `sb bracket ${lean}`, x, 0, 0, (q) => {
  q.box(m, -0.4, 0.4, 20.35, 22.2, 0, 0.1); for (const s of [-1, 1]) { q.box(m, s * 0.2 - 0.14, s * 0.2 + 0.14, 22.35, 23.3, 0, 0.2); if (lean) q.box(m, s * 0.2 - 0.14, s * 0.2 + 0.14, 22.98, 23.3, 0.2, 0.42, true); else curl(q, m, s * 0.2, 23.12, 0.16, 1, 0.16, 0.42); q.box(m, s * 0.2 - 0.16, s * 0.2 + 0.16, 23.3, 23.42, 0, 0.45, true); q.detail(0.05, () => { for (const u of [-0.07, 0, 0.07]) q.box(m, s * 0.2 + u - 0.022, s * 0.2 + u + 0.022, 22.4, 22.95, 0.2, 0.23); }); }
  q.detail(0.06, () => { if (lean) leaf(q, m, [0, 22.2], [0, 21.2], 0.3, 0.1, 0.09); else for (let k = 0; k < 6; k++) q.ball(m, [Math.sin(k * 2) * 0.04, 22.1 - k * 0.16, 0.12], [0.12 - k * 0.013, 0.09, 0.07], 5); });
});
/** shield in a scrolled frame between the arches of the mezzanine */
const shieldDrop = (p: Part, x: number, y: number, z: number, m: Mat): void => stamp(p, 'sb shield', x, y, z, (q) => {
  q.ball(m, [0, 0, 0.06], [0.24, 0.32, 0.12], 9); q.box(m, -0.4, 0.4, 0.5, 0.62, 0, 0.22, true); for (const s of [-1, 1]) { curl(q, m, s * 0.34, 0.34, 0.15, s, 0, 0.2); curl(q, m, s * 0.28, -0.3, 0.12, -s, 0, 0.16); q.detail(0.06, () => { stroke(q, m, [[s * 0.42, 0.2], [s * 0.4, -0.1], [s * 0.3, -0.3]], 0.09, 0.12); leaf(q, m, [s * 0.12, 0.36], [s * 0.3, 0.6], 0.16, 0.08, 0.07); }); } palmette(q, m, 0, 0.3, 0.08, 0.36, 0.3, 0.09, 5); q.detail(0.06, () => { for (let k = 0; k < 6; k++) q.ball(m, [0, -0.5 - k * 0.14, 0.05], [0.09 - k * 0.01, 0.08, 0.06], 5); });
});
/** long wedges round an arch, up to the ledge: middle, crown, half width */
const wedgeRays = (p: Part, x: number, hi: number, half: number, z: number, m: Mat, top = 7.7): void => {
  const c = hi - half; for (let k = 0; k <= 8; k++) { const a = Math.PI * (0.04 + (k / 8) * 0.92), g = 0.115, r0 = half + 0.02, r1 = Math.min(half + 0.72, (top - c) / Math.max(0.2, Math.sin(a))); const pt = (r: number, b: number): Pt => [x + Math.cos(b) * r, c + Math.sin(b) * r]; p.prism(m, [pt(r0, a - g), pt(r1, a - g * 0.95), pt(r1, a + g * 0.95), pt(r0, a + g)], z, z + (k === 4 ? 0.2 : 0.1)); }
};
/** red tiles from the great cornice up, over them a band of green copper with a ledge; `a`, `b`: how much wider it is at the foot at both ends; stretches a gable covers are left out */
const mansard = (long: number, [a, b]: Pt, out = 0.42): Draw => (p) => {
  const y0 = 24.72, y1 = 27.35, y2 = 28.45, z = (t: number): number => 0.06 + out * (1 - t), at = (x: number, t: number, f = 0): V3 => [x < 0.01 ? -a * (1 - t) : x > long - 0.01 ? long + b * (1 - t) : x, y0 + (y1 - y0) * t, z(t) + f];
  p.quad(TILE, at(0, 0), at(long, 0), at(long, 1), at(0, 1)); if (!a) p.tri(COPPER, [0, y0, 0], at(0, 0), at(0, 1)); if (!b) p.tri(COPPER, at(long, 0), [long, y0, 0], at(long, 1)); p.box(COPPER, -a, long + b, y0 - 0.02, y0 + 0.26, 0, out + 0.1, true);
  for (const x of [0, long]) p.limb(COPPER, at(x, 0.06, 0.02), at(x, 1, 0.02), 0.1, 0.09, 6); p.box(COPPER, -0.02, long + 0.02, y1 - 0.06, y2 - 0.25, -0.3, 0.1, true); p.box(COPPER, -0.12, long + 0.12, y1 - 0.08, y1 + 0.1, -0.3, 0.22, true); p.box(COPPER, -0.16, long + 0.16, y2 - 0.25, y2, -0.4, 0.3, true);
  p.detail(0.05, () => { const n = Math.max(1, Math.round(long / 1.25)); for (let i = 0; i < n; i++) { const x = ((i + 0.5) * long) / n; p.ball(COPPER, [x, y1 + 0.46, 0.1], [0.19, 0.19, 0.08], 6); for (const s of [-1, 1]) leaf(p, COPPER, [x + s * 0.24, y1 + 0.46], [x + s * 0.56, y1 + 0.46], 0.22, 0.1, 0.05); } });
};
/** slanting windows in the tiles: [middle, width] */
const roofLights = (list: Pt[], out = 0.42): Draw => (p) => { const z = (t: number): number => 0.06 + out * (1 - t), y = (t: number): number => 24.72 + 2.63 * t; for (const [x, w] of list) { const q = (m: Mat, k: number, a: number, b: number, f: number): void => p.quad(m, [x - k, y(a), z(a) + f], [x + k, y(a), z(a) + f], [x + k, y(b), z(b) + f], [x - k, y(b), z(b) + f]); q('metal#5d6663', w / 2, 0.16, 0.92, 0.06); const n = Math.round(w / 0.8); for (let i = 0; i < n; i++) { const c = x - w / 2 + (w * (i + 0.5)) / n, k = w / n / 2 - 0.05; for (const [a, b] of [[0.2, 0.52], [0.56, 0.88]]) p.quad('#74858c', [c - k, y(a), z(a) + 0.075], [c + k, y(a), z(a) + 0.075], [c + k, y(b), z(b) + 0.075], [c - k, y(b), z(b) + 0.075]); } } };
/** sheets of copper over the band, where the roof behind is higher: its upper edge from left to right */
const copperRise = (pts: Pt[]): Draw => (p) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; p.quad(COPPER, [a[0], 28.3, 0.09], [b[0], 28.3, 0.09], [b[0], b[1], 0.09], [a[0], a[1], 0.09]); } coping(p, COPPER, pts, 0.1, -0.5, 0.18); };
/** green vase of the corners of the roof */
const roofVase = (x: number, z = 0.35): Draw => (p) => { p.box(COPPER, x - 0.3, x + 0.3, 24.7, 25.3, z - 0.3, z + 0.3, true); vase(p, COPPER, x, 25.3, z, 1.35); };
/** gable that swings: a wide window under a flat arch between strips, volutes that run down to an oval light at each side; middle, crown, half width of the body, whether the green angel stands on it, how far its window stands out further */
const swungGable = (x: number, crown: number, half: number, z: number, angel: boolean, fore = 0): Draw => (p) => {
  const y = 24.72, k = half, h = crown - y, q = new Part(), top: Pt[] = [[-k - 0.25, h - 1.75], [-k + 0.1, h - 1.62], [-k + 0.45, h - 1.3], [-k * 0.6, h - 1.12], [-k * 0.42, h - 0.72], [-k * 0.26, h - 0.24], [0, h], [k * 0.26, h - 0.24], [k * 0.42, h - 0.72], [k * 0.6, h - 1.12], [k - 0.45, h - 1.3], [k - 0.1, h - 1.62], [k + 0.25, h - 1.75]];
  shape(q, STONE, [[-k, 0], [k, 0], [k, h - 1.8], ...[...top].reverse()], z); for (const s of [-1, 1]) q.box(STONE, s > 0 ? k - 0.05 : -k, s > 0 ? k : -k + 0.05, 0, h - 1.75, -1.2, z); coping(q, STONE, top, 0.14, 0, z + 0.2, -0.1); coping(q, STONE, top, 0.12, 0, z + 0.36, 0.04); coping(q, COPPER, top, 0.05, -1.4, z + 0.42, 0.16);
  const f = z + fore, w: Win = { x: 0, w: k * 1.0, lo: 0.35, hi: h - 2.05 }; q.box(FIELD, -k * 0.62, k * 0.62, 0, h - 1.75, z, f + 0.02, true); q.pane(w, f + 0.05, WHITE, 3, 3, 0.09); for (const s of [-1, 1]) { q.box(STONE, s * k * 0.56 - 0.1, s * k * 0.56 + 0.1, 0, h - 2.0, f, f + 0.16); q.box(STONE, s * k * 0.82 - 0.2, s * k * 0.82 + 0.2, 0.1, h - 1.95, z, z + 0.2); q.box(STONE, s * k * 0.82 - 0.28, s * k * 0.82 + 0.28, h - 2.05, h - 1.92, z, z + 0.34, true); curl(q, STONE, s * k * 0.82, h - 2.3, 0.18, s, z + 0.1, z + 0.32); q.box(WHITE, s * w.w * 0.17 - 0.07, s * w.w * 0.17 + 0.07, w.lo, w.hi, f + 0.05, f + 0.14); } q.box(STONE, -w.w / 2 - 0.12, w.w / 2 + 0.12, w.lo - 0.16, w.lo, f, f + 0.3, true);
  const arc = Array.from({ length: 11 }, (_, i): Pt => { const t = (i / 10) * 2 - 1; return [t * k * 0.6, h - 2.02 + 0.3 * (1 - t * t)]; }); coping(q, STONE, arc, 0.13, z, f + 0.2); q.ball(STONE, [0, h - 1.05, z + 0.06], [0.3, 0.36, 0.14], 9); q.detail(0.06, () => { for (const s of [-1, 1]) { curl(q, STONE, s * 0.42, h - 0.85, 0.16, s, z, z + 0.18); curl(q, STONE, s * 0.4, h - 1.4, 0.14, -s, z, z + 0.16); stroke(q, STONE, [[s * 0.5, h - 1.0], [s * 0.95, h - 1.35], [s * 1.35, h - 1.45]], 0.12, z + 0.1); leaf(q, STONE, [s * 0.5, h - 1.5], [s * 1.2, h - 1.62], 0.24, z, 0.1); } palmette(q, STONE, 0, h - 0.72, z, 0.5, 0.36, 0.12, 5); });
  for (const s of [-1, 1]) { // volutes and the oval lights
    const e = [[k, 2.1], [k + 0.22, 1.55], [k + 0.62, 1.12], [k + 1.05, 0.98], [k + 1.5, 0.78], [k + 1.78, 0.4], [k + 1.85, 0]].map(([u, v]): Pt => [s * u, v]), o = s > 0 ? e : [...e].reverse(); shape(q, STONE, s > 0 ? [[k, 0], [k + 1.85, 0], ...[...e].reverse().slice(1)] : [[-k - 1.85, 0], [-k, 0], ...e.slice(0, -1)], z); coping(q, STONE, o, 0.12, -0.2, z + 0.14, -0.04); coping(q, COPPER, o, 0.04, -0.5, z + 0.2, 0.08);
    const n = 16, c: Pt = [s * (k + 1.0), 0.42], pt = (i: number, f: number, d: number): V3 => { const a = (i / n) * Math.PI * 2; return [c[0] + Math.cos(a) * (0.36 + f), c[1] + Math.sin(a) * (0.19 + f), d]; }; for (let i = 0; i < n; i++) { q.tri('#4a5358', [c[0], c[1], z + 0.012], pt(i, 0, z + 0.012), pt(i + 1, 0, z + 0.012)); q.quad(STONE, pt(i, 0, z + 0.02), pt(i, 0.06, z + 0.12), pt(i + 1, 0.06, z + 0.12), pt(i + 1, 0, z + 0.02)); q.quad(STONE, pt(i, 0.06, z + 0.12), pt(i, 0.14, z), pt(i + 1, 0.14, z), pt(i + 1, 0.06, z + 0.12)); }
  }
  if (angel) { q.box(COPPER, -0.42, 0.42, h + 0.1, h + 0.42, z - 0.5, z + 0.2, true); vase(q, COPPER, 0, h + 0.42, z - 0.15, 1.3); q.curve(() => { for (const s of [-1, 1]) { q.ball(COPPER, [s * 0.62, h + 0.5, z - 0.1], [0.2, 0.32, 0.2], 7); q.ball(COPPER, [s * 0.56, h + 0.94, z - 0.06], [0.13, 0.15, 0.13], 7); q.limb(COPPER, [s * 0.6, h + 0.74, z - 0.05], [s * 0.26, h + 1.0, z - 0.02], 0.07, 0.05, 6); q.limb(COPPER, [s * 0.66, h + 0.3, z - 0.05], [s * 0.86, h - 0.08, z + 0.12], 0.1, 0.07, 6); } const t = h + 1.75; q.limb(COPPER, [0, t, z - 0.15], [0.05, t + 0.3, z - 0.15], 0.08, 0.13, 7); q.ball(COPPER, [0.04, t + 0.48, z - 0.15], [0.2, 0.26, 0.17], 8); q.ball(COPPER, [0.0, t + 0.84, z - 0.12], [0.13, 0.15, 0.13], 8); q.limb(COPPER, [0.16, t + 0.6, z - 0.12], [0.5, t + 0.78, z + 0.02], 0.055, 0.04, 6); q.limb(COPPER, [-0.1, t + 0.6, z - 0.12], [-0.4, t + 0.42, z], 0.055, 0.04, 6); for (const s of [-1, 1]) leaf(q, COPPER, [s * 0.08, t + 0.5], [s * 0.72, t + 0.72], 0.34, z - 0.26, 0.08); }); }
  p.add(q, x, y, 0);
};
/** carved frieze under the cornice between two brackets: garlands, a cartouche in the middle */
const atticFrieze = (p: Part, a: number, b: number, m: Mat, lean = false): void => { const c = (a + b) / 2; stamp(p, 'sb frieze', c, 23.05, 0, (q) => { q.ball(m, [0, 0, 0.05], [0.16, 0.2, 0.09], 7); for (const s of [-1, 1]) curl(q, m, s * 0.24, 0.05, 0.11, s, 0, 0.12); }); p.detail(0.07, () => { const n = Math.max(1, Math.round((c - a - 0.3) / 0.75)); for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const w = (c - a - 0.35) / n, u = 0.35 + i * w; if (lean) stroke(p, m, [[c + s * u, 23.2], [c + s * (u + w / 2), 23.0], [c + s * (u + w), 23.2]], 0.08, 0.07); else festoon(p, m, c + (s > 0 ? u : -u - w), c + (s > 0 ? u + w : -u), 23.2, 0.02, 0.17, 0.045); } }); };

// ---------------------------------------------------------------- the sides, left to right as one goes round to the left
/** `pil`: middle and width of the giant pilasters */
interface Side { edges: number[]; long: number; axes: number[]; pil: Pt[]; w: number; pair: boolean }
const between = (long: number, axes: number[], w = 0.95): Pt[] => [[0.42, 0.84], ...axes.slice(1).map((x, i): Pt => [(x + axes[i]) / 2, w]), [long - 0.42, 0.84]];
const X2 = [2.45, 8.0, 13.5, 18.95], X13 = [2.0, 5.8, 9.6, 13.45, 17.3, 21.2, 25.1, 29.1], X11 = [2.5, 6.95, 11.4, 15.8, 20.2, 24.65, 29.1];
const SIDES: Side[] = [
  { edges: [10, 9], long: 4.84, axes: [2.3], pil: [[0.55, 1.08], [3.95, 0.98]], w: 1.25, pair: false },
  { edges: [8, 7, 6, 5], long: 4.27, axes: [2.13], pil: [], w: 1, pair: false },
  { edges: [4, 3], long: 4.54, axes: [2.3], pil: [[0.62, 0.98], [3.98, 1.08]], w: 1.25, pair: false },
  { edges: [2], long: 21.65, axes: X2, pil: between(21.65, X2), w: 1.95, pair: true },
  { edges: [1], long: 0.78, axes: [0.39], pil: [], w: 0, pair: false },
  { edges: [0], long: 3.38, axes: [1.69], pil: [[0.32, 0.6], [3.02, 0.66]], w: 1.25, pair: false },
  { edges: [14], long: 3.55, axes: [1.775], pil: [[0.26, 0.5], [3.29, 0.5]], w: 1.95, pair: true },
  { edges: [13], long: 31.26, axes: X13, pil: between(31.26, X13), w: 1.95, pair: true },
  { edges: [12], long: 4.41, axes: [2.2], pil: [[0.36, 0.7], [4.05, 0.7]], w: 1.95, pair: true },
  { edges: [11], long: 31.6, axes: X11, pil: between(31.6, X11), w: 1.95, pair: true },
];
const none = { 1: null, 2: null, 3: null, 4: null, 5: null }, MITRE: Pt[] = [[0.27, 0], [0, 0], [0, 0.27], [0.27, 0.1], [0, 0], [0, 0.21], [0.21, 0.19], [0.19, 0.25], [0.25, 0.25], [0.25, 0.27]];
const put = (name: string, i: number, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line: i, at: x === undefined ? -1 : spot(SIDES[i].axes.map((v) => v / SIDES[i].long), x / SIDES[i].long), y });
export const front: FrontPlan = {
  house: 'r1362149', photos: ['commons:Schönbrunnerhaus Tuchlaubenseite.jpg', 'commons:At Vienna 2025 125.jpg', 'commons:Wien (29720188347).jpg', 'commons:Milchgasse2.jpg', 'commons:Mascaron Schönbrunnerhaus 01.jpg'],
  shop: -1, open: true, bare: SIDES.flatMap((s) => s.edges), top: 24.7, wall: FIELD, trim: TRIM, rough: BAND, sashes: WHITE,
  lines: SIDES.map((s, i) => ({ edges: s.edges, at: s.axes.map((x) => x / s.long), rows: i === 1 || i === 4 ? none : s.pair ? { 5: { at: s.axes.flatMap((x) => [(x - 0.58) / s.long, (x + 0.58) / s.long]), w: 0.84 } } : { 1: i < 3 ? { w: 2.2, lo: 3.95, hi: 6.9, arch: true, frame: 0, sash: [1, 2] } : { w: 1.5 }, 2: { w: 1.25, sash: [2, 2] }, 3: { w: 1.25, sash: [2, 2] }, 4: { w: 1.25, sash: [2, 2] }, 5: { w: 1.2 } } })) as FrontPlan['lines'],
  rows: [
    { y: [-1, -0.9], at: [] } as FrontRow,
    { y: [3.7, 7.95], w: 1.75, lo: 4.2, hi: 6.75, frame: 0.1, head: 'none', sash: [2, 2], face: 'bands', course: 0.52, deep: 0.08, wall: BAND, rough: BAND },
    { y: [7.95, 12.0], w: 1.95, lo: 8.85, hi: 11.0, frame: 0.16, sill: true, head: 'none', apron: 'panel', sash: [4, 2] },
    { y: [12.0, 16.05], w: 1.95, lo: 12.75, hi: 15.05, frame: 0.16, head: 'none', sash: [4, 2] },
    { y: [16.05, 20.15], w: 1.95, lo: 16.75, hi: 18.85, frame: 0.16, sill: true, head: 'key', sash: [4, 2] },
    { y: [20.15, 24.7], w: 1.2, lo: 20.75, hi: 22.7, arch: true, frame: 0.12, sill: true, head: 'none', sash: [2, 2] },
  ],
  members: [
    ...SIDES.flatMap((_, i): FrontMember[] => (i === 1 ? [] : [{ is: 'belt', line: i, y: [3.55, 3.85], d: 0.16 }, { is: 'cornice', line: i, y: [7.65, 8.1], d: 0.34, under: 'none' }, { is: 'cornice', line: i, y: [19.45, 20.35], d: 0.42, under: 'none' }, { is: 'cornice', line: i, y: [23.6, 24.72], d: 0.62, under: 'corbels', step: 0.55, roof: `metal${COPPER}` }])),
    ...SIDES.flatMap((_, i): FrontMember[] => [put(`sbGround${i}`, i), ...(i === 1 || i === 4 ? [] : [put(`sbDress${i}`, i)]), put(`sbRoof${i}`, i)]), put('sbBow', 1), put('sbGables', 1), put('sbGable2', 3), put('sbRise2', 2),
    { is: 'awning', line: 7, at: [0, 1, 2], w: 2.9, y: 3.35, z: 0.08, awning: { m: '#d0cec6', d: 1.2, drop: 0.75, valance: 0.2 } },
    { is: 'sign', line: 5, at: spot([1.69 / 3.38], 3.1 / 3.38), y: 3.6, sign: { w: 1.1, h: 0.75, s: ['Le Cru'], m: '#d4d2cc', ink: '#6d3328', rim: true, fill: 0.7 } },
  ],
};
SIDES.forEach((s, i) => {
  pieces[`sbRoof${i}`] = all(mansard(s.long, MITRE[i]), i === 3 ? roofLights([[2.4, 2.4], [6.3, 1.7], [19.2, 2.2]]) : i === 7 ? roofLights([[5.8, 1.6], [13.45, 1.6], [21.2, 1.6]]) : i === 9 ? roofLights([[6.95, 1.6], [15.8, 1.6], [24.65, 1.6]]) : () => undefined);
  if (i === 1) return;
  const holes: Hole[] = i === 4 ? [] : s.axes.map((x, k): Hole => ({ x, w: i < 3 ? 2.0 : s.long < 5 ? 1.9 : 2.7, lo: 0.12, hi: 3.05, is: 'shop', kind: (i < 3 ? (i ? 'jewelry' : 'luxury') : i === 3 ? (k < 2 ? 'jewelry' : 'fashion2') : i === 7 ? (k < 3 ? 'bar' : 'gift') : 'fashion') as Hole['kind'], m: 'sash#3b3632', enter: k % 2 === 0 }));
  pieces[`sbGround${i}`] = ground(s.long, 3.7, holes, { wall: BAND, h: 0.52, d: 0.06, foot: 0.5, footM: '#a8a59c', footD: 0.1 });
  if (i === 4) return;
  pieces[`sbDress${i}`] = (p) => {
    const lean = i > 2; for (const [x, w] of s.pil) giant(p, x, w, STONE, lean); for (const [x] of s.pil) if (s.long > 4) atticBrackets(p, x, STONE, lean);
    for (const x of s.axes) { const half = s.pair ? 1.25 : 0.95; maskBalcony(p, x, 11.98, half, i < 3 ? 0.75 : 0.5, TRIM, lean); maskCrest(p, x, 15.5, half - 0.05, TRIM, lean); }
    if (s.pair) mullions(s.axes.flatMap((x): V3[] => [[x, 8.85, 11.0], [x, 12.75, 15.05], [x, 16.75, 18.85]]), 0.3, TRIM, TRIM)(p, {} as never);
    if (s.long > 4) s.pil.slice(1).forEach(([x], k) => atticFrieze(p, s.pil[k][0] + 0.45, x - 0.45, STONE, lean));
    if (i < 3) { wedgeRays(p, s.axes[0], 6.9, 1.1, 0.06, BAND); shieldDrop(p, i ? 0.55 : 4.3, 6.65, 0.1, TRIM); }
  };
});
const BOWED: Bow = { x: 2.13, half: 2.13, d: 0.9, n: 3, w: 1.06 }, Z = 0.55;
/** the bowed middle: gate and wide arch below stand in one plane, the upper storeys swell */
pieces.sbGround1 = (p) => {
  const q = new Part(), arch: Win = { x: 2.13, w: 3.7, lo: 4.0, hi: 6.55 }; ground(4.27, 3.7, [{ x: 2.13, w: 1.6, hi: 3.15, arch: true, is: 'gate', leaves: 2, m: '#3a2d26', deep: 0.28 }, { x: 0.55, w: 0.8, lo: 1.0, hi: 2.9, is: 'window', m: WHITE, sash: [1, 2] }, { x: 3.72, w: 0.8, lo: 1.0, hi: 2.9, is: 'window', m: WHITE, sash: [1, 2] }], { wall: BAND, h: 0.52, d: 0.06, foot: 0.5, footM: '#a8a59c', footD: 0.1 })(q, {} as never);
  q.wall(BAND, 0, 4.27, 3.7, 7.95, [arch], 0, 0.3); q.casement(arch, -0.2, WHITE, 3, 2); for (const s of [-1, 1]) { q.box(WHITE, 2.13 + s * 0.72 - 0.09, 2.13 + s * 0.72 + 0.09, 4.0, 6.55, -0.2, -0.04); for (let k = 0; k < 5; k++) { const t0 = k / 5, t1 = (k + 1) / 5, u = (t: number): Pt => [2.13 + s * (1.85 - 1.05 * (1 - Math.sqrt(1 - t * t))), 5.3 + t * 1.25]; const [a, b] = [u(t0), u(t1)]; const e = 2.13 + s * 1.85; q.quad(BAND, ...(s > 0 ? [[a[0], a[1], 0.01], [e, a[1], 0.01], [e, b[1], 0.01], [b[0], b[1], 0.01]] : [[e, a[1], 0.01], [a[0], a[1], 0.01], [b[0], b[1], 0.01], [e, b[1], 0.01]]) as [V3, V3, V3, V3]); q.quad(BAND, ...(s > 0 ? [[a[0], a[1], -0.2], [a[0], a[1], 0.01], [b[0], b[1], 0.01], [b[0], b[1], -0.2]] : [[a[0], a[1], 0.01], [a[0], a[1], -0.2], [b[0], b[1], -0.2], [b[0], b[1], 0.01]]) as [V3, V3, V3, V3]); } }
  for (const [a, s] of [[0.0, -1], [4.27, 1]]) q.box(BAND, s < 0 ? a : a - 0.05, s < 0 ? a + 0.05 : a, 0, 7.95, -Z, 0); for (let k = -3; k <= 3; k++) { const a = k * 0.5, t = k * 0.62; q.prism(BAND, [[2.13 + a - 0.2, 6.6 - Math.abs(k) * 0.06], [2.13 + a + 0.2, 6.6 - Math.abs(k) * 0.06], [2.13 + t + 0.25, 7.6], [2.13 + t - 0.25, 7.6]], 0, k ? 0.1 : 0.24); }
  // the gate under its bow, an oval plate with the number, an urn on top
  for (const s of [-1, 1]) { q.box(STONE, 2.13 + s * 1.02 - 0.18, 2.13 + s * 1.02 + 0.18, 0, 2.9, 0, 0.26); curl(q, STONE, 2.13 + s * 1.02, 2.98, 0.2, s, 0.05, 0.36); q.box(STONE, 2.13 + s * 1.05 - 0.26, 2.13 + s * 1.05 + 0.26, 3.18, 3.34, 0, 0.44, true); } const c = Array.from({ length: 13 }, (_, i): Pt => { const a = Math.PI * (1 - i / 12); return [2.13 + Math.cos(a) * 1.2, 3.3 + Math.sin(a) * 0.78]; }); q.prism(STONE, [...c].reverse(), 0, 0.12); coping(q, STONE, c, 0.12, 0, 0.34); coping(q, STONE, c, 0.08, 0, 0.48, 0.12);
  q.arc(STONE, 2.13, 3.58, 0, 0.3, 0.12, 0.26, 0, Math.PI * 2, 16); q.text('#2a2c2e', '8', 2.13, 3.46, 0.26, 0.265, 0.004); q.detail(0.06, () => { for (const s of [-1, 1]) { curl(q, STONE, 2.13 + s * 0.46, 3.6, 0.13, s, 0.1, 0.22); leaf(q, STONE, [2.13 + s * 0.4, 3.45], [2.13 + s * 0.9, 3.42], 0.2, 0.12, 0.08); } }); vase(q, STONE, 2.13, 4.14, 0.2, 0.85); q.box('#d8d8d4', 3.3, 4.15, 3.08, 3.38, 0, 0.05); q.text('#26282a', 'AKRIS', 3.72, 3.15, 0.16, 0.052, 0.004);
  p.add(q, 0, 0, Z);
};
const RIM = (d: number, h: number): Pt[] => [[-0.3, -h], [0, -h], [0.06, -h * 0.7], [d * 0.7, -h * 0.25], [d, -h * 0.12], [d, h * 0.1], [-0.5, h * 0.3]];
pieces.sbBow = all(roundBay(BOWED, [[7.95, 12.0, 8.85, 11.0, 2], [12.0, 16.05, 12.75, 15.05, 2], [16.05, 20.15, 16.75, 18.85, 2], [20.15, 24.6, 20.85, 22.6, 2]], FIELD, TRIM, WHITE), bowRing(BOWED, 8.05, RIM(0.32, 0.42), TRIM), bowRing(BOWED, 20.25, RIM(0.42, 0.8), TRIM), bowRing(BOWED, 24.6, [...RIM(0.62, 1.0).slice(0, 6), [-0.9, 0.2]], TRIM), (p) => {
  const q = new Part(); maskBalcony(q, 0, 0, 2.0, 0.85, TRIM); p.add(q, 2.13, 11.98, 0.42);
  // the great crest: a cartouche between two figures that lie on the scrolls
  const g = new Part(), n = 14, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1; return [t * 2.05, 0.05 + 0.6 * Math.cos((t * Math.PI) / 2) ** 0.7]; }); shape(g, TRIM, [[-2.0, -0.32], [2.0, -0.32], ...[...pts].reverse()], 0.12); coping(g, TRIM, pts, 0.1, 0, 0.3); coping(g, TRIM, pts, 0.09, 0, 0.42, 0.09);
  g.ball(STONE, [0, 0.2, 0.2], [0.36, 0.44, 0.18], 10); palmette(g, STONE, 0, 0.58, 0.15, 0.6, 0.36, 0.14, 7); for (const s of [-1, 1]) { curl(g, STONE, s * 0.48, 0.42, 0.18, s, 0.1, 0.36); curl(g, STONE, s * 0.44, -0.14, 0.15, -s, 0.1, 0.32); curl(g, STONE, s * 1.86, -0.1, 0.2, s, 0.06, 0.34); g.curve(() => { g.ball(STONE, [s * 0.86, 0.36, 0.26], [0.13, 0.15, 0.13], 8); g.ball(STONE, [s * 1.04, 0.12, 0.24], [0.2, 0.22, 0.15], 8); g.limb(STONE, [s * 1.12, 0.02, 0.26], [s * 1.46, 0.12, 0.34], 0.13, 0.1, 7); g.limb(STONE, [s * 1.46, 0.12, 0.34], [s * 1.8, -0.12, 0.26], 0.1, 0.06, 7); g.limb(STONE, [s * 0.98, 0.22, 0.32], [s * 0.58, 0.2, 0.36], 0.065, 0.05, 6); }); }
  p.add(g, 2.13, 15.45, 0.8);
});
pieces.sbGables = all(swungGable(2.13, 29.9, 3.55, 0.5, true, 0.45), roofVase(-4.5), roofVase(8.45));
pieces.sbGable2 = all(swungGable(13.0, 30.6, 2.5, 0.5, false), copperRise([[0, 29.35], [7.8, 28.5], [13.0, 30.68], [19.3, 28.4]]), roofVase(21.2, 0.3)); pieces.sbRise2 = copperRise([[0, 29.4], [4.54, 29.7]]);
