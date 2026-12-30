import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, stroke, vase, wreath } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { type Bay, bay, bayPath, curl, type Draw, IRON, type Pt } from './laneKit';
import { coping } from './lugeckPieces';

/** Things that only the houses on Judenplatz have. They stand on the plane z = 0 of their front, x in metres from its left end. */

// ---------------------------------------------------------------- 3-4, house of the innkeepers
/** steep storey of green sheet metal over the cornice, standing seams, windows in its slope: from, to, foot, head; `a`, `b`: how far its foot comes round the ends; windows [middle, width] */
export const seamAttic = (x0: number, x1: number, y0: number, y1: number, out: number, [a, b]: Pt, wins: Pt[], m: Mat): Draw => (p) => {
  const h = y1 - y0, z = (t: number): number => out * (1 - t) + 0.05, X = (x: number, t: number): number => x + (x - x0 < 0.01 ? -a : x1 - x < 0.01 ? b : 0) * (1 - t), at = (x: number, t: number, d = 0): V3 => [X(x, t), y0 + h * t, z(t) + d];
  p.quad(m, at(x0, 0), at(x1, 0), at(x1, 1), at(x0, 1)); p.box(m, x0, x1, y1 - 0.03, y1 + 0.1, -0.3, 0.14, true);
  if (!a) p.tri(m, [x0, y0, 0], at(x0, 0), at(x0, 1)); if (!b) p.tri(m, at(x1, 0), [x1, y0, 0], at(x1, 1));
  p.detail(0.03, () => { const n = Math.round((x1 - x0) / 0.62); for (let i = 0; i <= n; i++) { const x = x0 + 0.02 + ((x1 - x0 - 0.04) * i) / n; if (wins.some(([c, w]) => Math.abs(x - c) < w / 2 + 0.12)) { p.limb(m, at(x, 0.78, 0.02), at(x, 1, 0.02), 0.018, 0.018, 4); p.limb(m, at(x, 0, 0.02), at(x, 0.14, 0.02), 0.018, 0.018, 4); } else p.limb(m, at(x, 0, 0.02), at(x, 1, 0.02), 0.018, 0.018, 4); } });
  for (const [c, w] of wins) {
    const [l, r, lo, hi] = [c - w / 2, c + w / 2, 0.2, 0.72], f: Mat = 'metal#a9aeb0', bar = (u0: number, t0: number, u1: number, t1: number): void => p.quad(f, at(u0, t0, 0.09), at(u1, t0, 0.09), at(u1, t1, 0.09), at(u0, t1, 0.09));
    p.quad('#8b9aa2', at(l, lo, 0.055), at(r, lo, 0.055), at(r, hi, 0.055), at(l, hi, 0.055)); for (const t of [lo - 0.02, hi - 0.01]) bar(l - 0.07, t, r + 0.07, t + 0.03);
    for (const u of w > 1.6 ? [l - 0.07, c + w * 0.16, r] : [l - 0.07, r]) bar(u, lo, u + 0.07, hi); p.quad(m, at(l - 0.07, hi + 0.02, 0.09), at(r + 0.07, hi + 0.02, 0.09), at(r + 0.07, hi + 0.03, 0), at(l - 0.07, hi + 0.03, 0));
  }
};
/** hoods of the main storey: gable with a cartouche between two vases, or a crest that swings up over a shell; pilasters with scrolls beside the gabled ones: [middle, foot of the ledge, gable] */
export const mainHoods = (list: Array<[number, number, boolean]>, half: number, low: number, m: Mat, field: Mat): Draw => (p) => { for (const [x, y, gable] of list) stamp(p, `ju main ${gable}${m}${half}`, x, y, 0, (q) => {
  if (gable) {
    const pts: Pt[] = [[-half * 1.12, 0], [-half * 0.98, 0.02], [0, 0.62], [half * 0.98, 0.02], [half * 1.12, 0]];
    q.prism(m, [[-half * 0.95, -0.38], [half * 0.95, -0.38], [half * 0.95, 0.05], [0, 0.62], [-half * 0.95, 0.05]], 0, 0.1); coping(q, m, pts, 0.1, 0, 0.26); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.09, 0, 0.36, 0.09); coping(q, 'metal#7d7a70', pts.map(([u, v]): Pt => [u * 1.07, v]), 0.02, 0, 0.39, 0.18);
    q.box(field, -0.27, 0.27, -0.3, 0.14, 0.1, 0.16, true); q.detail(0.07, () => { palmette(q, field, 0, 0.12, 0.14, 0.4, 0.26, 0.07, 5); for (const s of [-1, 1]) { curl(q, m, s * 0.36, -0.12, 0.13, s, 0.08, 0.2); stroke(q, m, [[s * 0.44, -0.2], [s * 0.6, -0.05], [s * 0.74, -0.28]], 0.06, 0.13); } leaf(q, m, [0, -0.3], [0, -0.62], 0.2, 0.12, 0.08); });
    for (const s of [-1, 1]) {
      const u = s * half * 0.86; q.box(m, u - 0.13, u + 0.13, -low, -0.9, 0, 0.1); for (const d of [-0.06, 0.06]) q.box(m, u + d - 0.022, u + d + 0.022, -low + 0.15, -0.95, 0.1, 0.125); q.box(m, u - 0.19, u + 0.19, -low, -low + 0.12, 0, 0.16, true); q.box(m, u - 0.17, u + 0.17, -0.5, -0.38, 0, 0.24, true); q.box(m, u - 0.12, u + 0.12, -0.9, -0.5, 0, 0.14);
      for (const g of [-1, 1]) curl(q, m, u + g * 0.1, -0.6, 0.085, g, 0.1, 0.22); q.detail(0.06, () => leaf(q, m, [u, -0.68], [u, -0.98], 0.16, 0.1, 0.1)); vase(q, m, s * half * 1.0, 0.12, 0.2, 0.72);
    }
  } else {
    const n = 14, k = half * 0.84, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const t = (i / n) * 2 - 1, c = Math.max(0, 1 - Math.abs(t) * 1.45); return [t * k, 0.42 * (c * c * (3 - 2 * c)) - 0.1 * Math.max(0, Math.abs(t) - 0.75)]; });
    coping(q, m, pts, 0.08, 0, 0.2); coping(q, m, pts.map(([u, v]): Pt => [u * 1.05, v]), 0.08, 0, 0.3, 0.07); coping(q, 'metal#7d7a70', pts.map(([u, v]): Pt => [u * 1.07, v]), 0.02, 0, 0.33, 0.15);
    q.prism(field, [[-k * 0.72, -0.42], [k * 0.72, -0.42], ...[...pts].reverse().filter(([u]) => Math.abs(u) < k * 0.73).map(([u, v]): Pt => [u, v + 0.02])], 0, 0.07); wreath(q, m, 0, 0, 0.07, 0.24);
    q.detail(0.06, () => { for (const s of [-1, 1]) { curl(q, m, s * k * 0.62, -0.16, 0.13, s, 0.05, 0.2); stroke(q, m, [[s * k * 0.7, -0.28], [s * k * 0.86, -0.6], [s * k * 0.74, -0.95], [s * k * 0.84, -1.2]], 0.07, 0.07); leaf(q, m, [s * k * 0.8, -1.1], [s * k * 0.8, -1.5], 0.14, 0.08, 0.05); } leaf(q, m, [0, -0.3], [0, -0.56], 0.18, 0.1, 0.08); });
    for (const s of [-1, 1]) { const u = s * k * 0.84; q.detail(0.05, () => { curl(q, m, u + s * 0.05, -low + 0.35, 0.09, s, 0, 0.09); stroke(q, m, [[u, -low + 0.05], [u + s * 0.1, -low + 0.3], [u, -low + 0.62]], 0.08, 0.05); }); }
  }
}); };
/** long brackets under the cornice: head with leaves, a fluted stem that narrows, a small ledge and a flower at its foot; `tail`: hangs down so far */
export const stems = (xs: number[], y0: number, y1: number, w: number, m: Mat): Draw => (p) => { for (const x of xs) stamp(p, `ju stem ${m}${y1 - y0}${w}`, x, y1, 0, (q) => {
  const h = y1 - y0, r = w / 2; q.box(m, -r, r, -0.12, 0, 0, 0.42, true); q.prism(m, [[-r * 0.62, -h + 0.42], [r * 0.62, -h + 0.42], [r * 0.9, -0.62], [-r * 0.9, -0.62]], 0, 0.12); for (const u of [-0.45, 0, 0.45]) q.limb(m, [u * r, -h + 0.5, 0.12], [u * r * 1.4, -0.7, 0.13], 0.03, 0.035, 4);
  q.ball(m, [0, -0.36, 0.16], [r * 0.95, 0.27, 0.2], 7); for (const s of [-1, 1]) { curl(q, m, s * r * 0.8, -0.24, 0.13, s, 0.05, 0.34); q.detail(0.06, () => leaf(q, m, [s * r * 0.3, -0.2], [s * r * 0.7, -0.66], 0.16, 0.2, 0.06)); }
  q.detail(0.06, () => leaf(q, m, [0, -0.2], [0, -0.72], 0.2, 0.3, 0.08)); q.box(m, -r * 0.95, r * 0.95, -h + 0.3, -h + 0.42, 0, 0.2, true); q.ball(m, [0, -h + 0.16, 0.05], [r * 0.6, 0.15, 0.09], 6); q.detail(0.05, () => { for (let k = 0; k < 3; k++) q.ball(m, [0, -h - 0.02 - k * 0.09, 0.04], [0.055 - k * 0.012, 0.05, 0.04], 5); });
}); };
/** wedge with ears over a small window */
export const crownKeys = (list: Pt[], m: Mat): Draw => (p) => { for (const [x, y] of list) stamp(p, `ju crown ${m}`, x, y, 0, (q) => { q.prism(m, [[-0.15, -0.04], [0.15, -0.04], [0.24, 0.44], [-0.24, 0.44]], 0, 0.16); q.box(m, -0.31, 0.31, 0.44, 0.52, 0, 0.22, true); for (const s of [-1, 1]) curl(q, m, s * 0.34, 0.18, 0.12, s, 0, 0.12); }); };
/** round bay on scrolled brackets with an iron rail on its roof, a flagpole that leans out */
export const terraceBay = (o: Bay, m: Mat, pole: boolean): Draw => (p, at) => {
  bay(o)(p, at); const x = at.x0, path = bayPath(o), y1 = o.rows[o.rows.length - 1][1], q = new Part(), top = path.map(([u, v]): Pt => [u * 1.02, v ? v + 0.08 : 0]);
  q.run(top, [[-0.05, y1 + 0.34], [-0.05, y1], [0.09, y1], [0.09, y1 + 0.34], [-0.05, y1 + 0.34]], m);
  ironBow(q, top, y1 + 0.34, 0.72); for (const [u, v] of [top[1], top[top.length - 2]]) { q.box(m, u - 0.12, u + 0.12, y1, y1 + 1.12, v - 0.12, v + 0.12, true); q.box(m, u - 0.16, u + 0.16, y1 + 1.12, y1 + 1.2, v - 0.16, v + 0.16, true); }
  for (const s of [-1, 1]) { const u = s * o.w * 0.3; q.curve(() => { const pts = Array.from({ length: 9 }, (_, i): Pt => { const t = i / 8; return [0.06 + o.d * 0.86 * (1 - t) ** 1.8, o.rows[0][0] - 0.3 - t * 1.3]; }); for (let i = 0; i < 8; i++) { const [[a, h], [b, k]] = [pts[i], pts[i + 1]]; q.quad(m, [u - 0.14, k, b], [u + 0.14, k, b], [u + 0.14, h, a], [u - 0.14, h, a]); for (const g of [-1, 1]) q.quad(m, ...(g > 0 ? [[u + 0.14, k, 0], [u + 0.14, h, 0], [u + 0.14, h, a], [u + 0.14, k, b]] : [[u - 0.14, k, b], [u - 0.14, h, a], [u - 0.14, h, 0], [u - 0.14, k, 0]]) as [V3, V3, V3, V3]); } }); curl(q, m, u, o.rows[0][0] - 1.62, 0.13, s, 0, 0.18); }
  if (pole) { q.limb('metal#8d8f8e', [0.5, y1 + 0.6, 0.35], [0.9, y1 + 3.6, 2.2], 0.035, 0.025, 6); q.ball('metal#b79a55', [0.9, y1 + 3.63, 2.22], 0.06, 6); }
  p.add(q, x, 0, 0);
};
/** rail of wrought iron that runs along a path: two bars, uprights, a scroll in every field */
export const ironBow = (p: Part, path: Pt[], y: number, h: number, m: Mat = IRON): void => { for (let i = 0; i + 1 < path.length; i++) p.on(path[i], path[i + 1], (s, long) => {
  for (const [a, b] of [[0, 0.03], [h - 0.05, h]]) s.box(m, 0, long, y + a, y + b, -0.02, 0.02, true);
  s.detail(0.04, () => { const n = Math.max(1, Math.round(long / 0.42)); for (let k = 0; k < n; k++) { const [a, w] = [(long * k) / n, long / n]; s.box(m, a - 0.012, a + 0.012, y, y + h, -0.012, 0.012); s.arc(m, a + w / 2, y + h * 0.62, w * 0.2, w * 0.27, -0.01, 0.012, 0, Math.PI * 2, 8); s.arc(m, a + w / 2, y + h * 0.28, w * 0.28, w * 0.36, -0.01, 0.012, 0, Math.PI, 7); } });
}); };
/** crossed bars before a window, white */
export const lattice = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => { for (const [x, w, a, b] of list) p.detail(0.03, () => {
  const [l, r] = [x - w / 2, x + w / 2], s = 0.27; for (const u of [l, r]) p.box(m, u - 0.018, u + 0.018, a, b, 0.03, 0.06); for (const y of [a, b]) p.box(m, l, r, y - 0.018, y + 0.018, 0.03, 0.06);
  for (let c = -(b - a) + s / 2; c < w; c += s) for (const f of [0, 1]) { const [t0, t1] = [Math.max(0, -c), Math.min(b - a, w - c)]; if (t1 - t0 < 0.05) continue; const P = (t: number): V3 => [f ? r - c - t : l + c + t, a + t, 0.045 + f * 0.012]; p.limb(m, P(t0), P(t1), 0.011, 0.011, 3); }
}); };
/** door in a round niche: flat swung lintel, blue plate with the number, two boards beside it */
export const innDoor = (half: number, hi: number, m: Mat, field: Mat, s: string): Draw => (p, { x0: x }) => {
  const z = -0.18; p.flat(field, x - half, x + half, 2.75, hi - half, z); const n = 10; for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI, ((i + 1) / n) * Math.PI], c = hi - half; p.tri(field, [x, c, z], [x + Math.cos(a) * half, c + Math.sin(a) * half, z], [x + Math.cos(b) * half, c + Math.sin(b) * half, z]); }
  const pts = Array.from({ length: 11 }, (_, i): Pt => { const t = i / 5 - 1; return [x + t * (half - 0.04), 2.72 + 0.2 * Math.cos(t * Math.PI * 0.5) ** 2]; }); coping(p, m, pts, 0.1, z, z + 0.14);
  p.box('#2f4164', x - 0.24, x + 0.24, 3.12, 3.42, z, z + 0.04); p.text('#dcdcd8', s, x, 3.19, 0.17, z + 0.044, 0.004); for (const [u, y, c] of [[half + 0.75, 1.9, '#cfcdc4'], [half + 0.75, 1.45, '#6d5b45'], [half + 0.75, 1.05, '#8f8b7e']] as Array<[number, number, Mat]>) p.box(c, x + u - 0.24, x + u + 0.24, y, y + 0.32, 0.05, 0.09);
};

// ---------------------------------------------------------------- 5
/** strips between the windows of an upper storey: a scroll on top, a woman's head, below it a shield and drops of flowers: [middle, foot, head] */
export const headStrips = (list: Array<[number, number, number]>, m: Mat): Draw => (p) => { for (const [x, a, b] of list) stamp(p, `ju strip ${m}${(b - a).toFixed(2)}`, x, a, 0, (q) => {
  const h = b - a; q.box(m, -0.3, 0.3, 0.55, h, 0, 0.05); q.box(m, -0.38, 0.38, h - 0.12, h, 0, 0.22, true); for (const s of [-1, 1]) curl(q, m, s * 0.2, h - 0.34, 0.12, s, 0.05, 0.2); q.detail(0.06, () => leaf(q, m, [0, h - 0.2], [0, h - 0.62], 0.24, 0.16, 0.08));
  mask(q, m, 0, h - 1.05, 0.05, 0.46); q.detail(0.06, () => { festoon(q, m, -0.26, 0.26, h - 1.28, 0.06, 0.16, 0.05); palmette(q, m, 0, h - 1.86, 0.05, 0.42, 0.34, 0.08, 5); for (const s of [-1, 1]) { curl(q, m, s * 0.2, h - 1.62, 0.1, s, 0.03, 0.13); stroke(q, m, [[s * 0.22, h - 1.72], [s * 0.26, h - 2.0], [s * 0.1, h - 2.2]], 0.06, 0.06); } for (let k = 0; k < 4; k++) q.ball(m, [0, h - 2.0 - k * 0.12, 0.06], [0.075 - k * 0.012, 0.06, 0.05], 5); });
  // three thin flutes run on down
  for (const u of [-0.14, 0, 0.14]) q.box(m, u - 0.03, u + 0.03, 0, 0.5, 0, 0.04);
}); };
/** hood whose ledge steps up over the middle on scrolls, a shield under it: [middle, foot, half width] */
export const earHoods = (list: Array<[number, number, number]>, m: Mat): Draw => (p) => { for (const [x, y, half] of list) stamp(p, `ju ear ${m}${half}`, x, y, 0, (q) => {
  q.box(m, -half * 0.8, half * 0.8, -0.62, 0, 0, 0.05); q.box(m, -half * 0.6, half * 0.6, -0.1, 0.26, 0, 0.09);
  for (const [a, b, v] of [[-half, -half * 0.55, 0], [half * 0.55, half, 0], [-half * 0.66, half * 0.66, 0.26]]) { q.box(m, a, b, v, v + 0.09, 0, 0.2, true); q.box(m, a - 0.04, b + 0.04, v + 0.09, v + 0.18, 0, 0.32, true); }
  q.detail(0.07, () => { palmette(q, m, 0, -0.3, 0.05, 0.42, 0.44, 0.1, 5); for (const s of [-1, 1]) { curl(q, m, s * 0.3, -0.16, 0.13, s, 0.05, 0.17); festoon(q, m, s > 0 ? 0.3 : -half * 0.78, s > 0 ? half * 0.78 : -0.3, -0.2, 0.06, 0.16, 0.045); leaf(q, m, [s * half * 0.9, 0], [s * half * 0.9, -0.42], 0.16, 0.12, 0.05); } });
}); };
/** bow over the middle window of three, a woman's bust with a shield in it: half width, rise */
export const bowCrest = (half: number, m: Mat): Draw => (p, { x0: x, y }) => stamp(p, `ju bow ${m}${half}`, x, y, 0, (q) => {
  const n = 14, pts = Array.from({ length: n + 1 }, (_, i): Pt => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * half, Math.sin(a) * half * 0.86]; }); q.prism(m, [...pts].reverse(), 0, 0.08); coping(q, m, pts, 0.09, 0, 0.24); coping(q, m, pts.map(([u, v]): Pt => [u * 1.08, v * 1.08]), 0.09, 0, 0.34, 0.05);
  q.arc(m, 0, half * 0.34, half * 0.26, half * 0.36, 0.08, 0.2, 0, Math.PI * 2, 14); q.ball(m, [0, half * 0.34, 0.1], [half * 0.24, half * 0.27, 0.07], 8); mask(q, m, 0, half * 0.98, 0.14, 0.44); q.detail(0.07, () => { for (const s of [-1, 1]) { curl(q, m, s * half * 0.56, half * 0.16, 0.14, s, 0.08, 0.22); stroke(q, m, [[s * half * 0.36, half * 0.62], [s * half * 0.62, half * 0.48], [s * half * 0.74, half * 0.16]], 0.08, 0.14); curl(q, m, s * half * 1.12, 0.1, 0.17, s, 0, 0.26); } festoon(q, m, -half * 0.4, half * 0.4, -0.02, 0.12, 0.14, 0.06); });
});
/** balcony: a slab on three dark consoles, posts of stone, between them slim black balusters */
export const blackBalcony = (half: number, d: number, m: Mat, dark: Mat): Draw => (p, { x0: x, y }) => {
  p.box(m, x - half - 0.12, x + half + 0.12, y - 0.24, y, 0, d + 0.1, true); p.box(m, x - half - 0.04, x + half + 0.04, y - 0.36, y - 0.24, 0, d, true);
  for (const s of [-1, 0, 1]) { const u = x + s * (half - 0.22); p.prism(dark, [[u - 0.15, y - 1.15], [u + 0.15, y - 1.15], [u + 0.2, y - 0.36], [u - 0.2, y - 0.36]], 0, 0.3); p.box(dark, u - 0.2, u + 0.2, y - 0.72, y - 0.36, 0.3, d * 0.82, true); curl(p, dark, u, y - 0.86, 0.17, 1, 0.24, 0.56); p.detail(0.06, () => leaf(p, dark, [u, y - 0.72], [u, y - 1.2], 0.24, 0.32, 0.06)); }
  for (const s of [-1, 1]) { const u = x + s * (half - 0.1); p.box(m, u - 0.2, u + 0.2, y, y + 0.98, d - 0.34, d + 0.06, true); p.box(m, u - 0.26, u + 0.26, y + 0.98, y + 1.1, d - 0.4, d + 0.12, true); p.lathe(m, [[0.13, y + 1.1], [0.17, y + 1.2], [0.06, y + 1.32], [0.08, y + 1.4], [0, y + 1.46]], u, d - 0.14, 8); }
  const [a, b, z] = [x - half + 0.12, x + half - 0.12, d - 0.14]; for (const h of [0.08, 0.98]) p.box(IRON, a, b, y + h - 0.03, y + h + 0.03, z - 0.035, z + 0.035, true); for (const u of [a, b]) for (const h of [0.08, 0.98]) p.box(IRON, u - 0.03, u + 0.03, y + h - 0.03, y + h + 0.03, 0, z, true);
  p.detail(0.05, () => { const n = Math.round((b - a) / 0.17); for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; p.limb(IRON, [u, y + 0.1, z], [u, y + 0.5, z], 0.014, 0.034, 5); p.limb(IRON, [u, y + 0.5, z], [u, y + 0.96, z], 0.034, 0.014, 5); } for (const u of [a, b]) for (let i = 1; i < 6; i++) p.limb(IRON, [u, y + 0.1, (z * i) / 6], [u, y + 0.96, (z * i) / 6], 0.02, 0.02, 4); });
};
/** gilt rail before a window of the mezzanine: a ring with a star between scrolls, corner posts that rise: [middle, width, foot] */
export const giltRails = (list: Array<[number, number, number]>): Draw => (p) => { const g: Mat = 'metal#b08a3e'; for (const [x, w, y] of list) stamp(p, `ju gilt ${w}`, x, y, 0.06, (q) => {
  const k = w / 2, h = 0.72; for (const v of [0.05, h]) q.box(IRON, -k, k, v - 0.018, v + 0.018, -0.015, 0.015, true); for (const u of [-k, k]) { q.limb(g, [u, -0.02, 0], [u, h + 0.12, 0], 0.03, 0.022, 5); q.ball(g, [u, h + 0.16, 0], 0.045, 5); }
  q.detail(0.03, () => { q.arc(g, 0, h * 0.52, 0.2, 0.245, -0.012, 0.02, 0, Math.PI * 2, 14); for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI; q.limb(g, [-Math.cos(a) * 0.2, h * 0.52 - Math.sin(a) * 0.2, 0], [Math.cos(a) * 0.2, h * 0.52 + Math.sin(a) * 0.2, 0], 0.012, 0.012, 3); } for (const s of [-1, 1]) { curl(q, g, s * k * 0.5, h * 0.72, 0.1, s, -0.01, 0.02); curl(q, g, s * k * 0.72, h * 0.28, 0.1, -s, -0.01, 0.02); stroke(q, g, [[s * 0.25, h * 0.2], [s * k * 0.5, h * 0.56], [s * k * 0.85, h * 0.66], [s * k * 0.95, h * 0.2]], 0.026, 0.02); } for (const u of [-0.6, -0.36, 0.36, 0.6]) q.limb(IRON, [u * k * 1.4, 0.05, 0], [u * k * 1.4, h, 0], 0.01, 0.01, 3); });
}); };
/** round window in the slate under a swung hood: [middle, foot] */
export const roundDormers = (xs: number[], y: number, z: number, m: Mat, slate: Mat): Draw => (p) => { for (const x of xs) stamp(p, `ju round ${m}${slate}`, x, y, -z, (q) => {
  q.box(slate, -0.62, 0.62, 0, 1.3, -1.3, 0); q.box(m, -0.72, 0.72, 0, 0.16, -0.2, 0.12, true); q.prism(m, [[-0.66, 0.16], [0.66, 0.16], [0.66, 1.0], [0.4, 1.4], [0, 1.52], [-0.4, 1.4], [-0.66, 1.0]], 0, 0.08); q.arc(m, 0, 0.74, 0.36, 0.5, 0.08, 0.17, 0, Math.PI * 2, 16); const n = 14; for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2]; q.tri('#2f3a42', [0, 0.74, 0.09], [Math.cos(a) * 0.36, 0.74 + Math.sin(a) * 0.36, 0.09], [Math.cos(b) * 0.36, 0.74 + Math.sin(b) * 0.36, 0.09]); } q.box(m, -0.36, 0.36, 0.72, 0.76, 0.09, 0.12);
  coping(q, m, [[-0.86, 0.98], [-0.6, 1.04], [-0.4, 1.34], [0, 1.48], [0.4, 1.34], [0.6, 1.04], [0.86, 0.98]], 0.1, -1.0, 0.24); for (const s of [-1, 1]) curl(q, m, s * 0.76, 0.46, 0.17, s, 0, 0.12); q.detail(0.06, () => { palmette(q, m, 0, 1.56, 0.02, 0.3, 0.3, 0.12, 5); });
}); };
/** iron flowers along the ridge */
export const ridgeRail = (x0: number, x1: number, y: number, z: number): Draw => (p) => {
  for (const h of [0.08, 0.62]) p.box(IRON, x0, x1, y + h - 0.02, y + h + 0.02, z - 0.02, z + 0.02, true); const n = Math.round((x1 - x0) / 0.95); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; p.limb(IRON, [x, y - 0.3, z], [x, y + (i % 2 ? 0.8 : 1.15), z], 0.026, 0.014, 5); if (!(i % 2)) p.ball(IRON, [x, y + 0.98, z], [0.07, 0.07, 0.07], 5); if (i < n) p.detail(0.04, () => { const c = x + (x1 - x0) / n / 2, w = 0.3; p.arc(IRON, c, y + 0.34, 0.1, 0.13, z - 0.01, z + 0.01, 0, Math.PI * 2, 9); for (const s of [-1, 1]) { p.arc(IRON, c + s * w, y + 0.26, 0.09, 0.115, z - 0.01, z + 0.01, 0, Math.PI * 1.6, 8); p.limb(IRON, [c, y + 0.46, z], [c + s * 0.12, y + 0.84, z], 0.012, 0.012, 3); } }); }
};
/** low wall on the cornice: panels, square posts with a shield */
export const shieldParapet = (long: number, posts: number[], y: number, h: number, m: Mat): Draw => (p) => {
  p.box(m, 0, long, y, y + 0.2, -0.3, 0.16, true); p.box(m, 0, long, y + 0.2, y + h - 0.32, -0.24, 0.04); p.box(m, 0, long, y + h - 0.32, y + h - 0.2, -0.28, 0.12, true);
  for (const x of posts) { p.box(m, x - 0.32, x + 0.32, y, y + h, -0.3, 0.2, true); p.box(m, x - 0.37, x + 0.37, y + h, y + h + 0.09, -0.34, 0.26, true); p.detail(0.07, () => { p.ball(m, [x, y + h * 0.55, 0.2], [0.17, 0.26, 0.07], 7); for (const s of [-1, 1]) curl(p, m, x + s * 0.2, y + h * 0.78, 0.08, s, 0.17, 0.27); }); }
  p.detail(0.06, () => posts.slice(1).forEach((b, i) => { const a = posts[i] + 0.4, e = b - 0.4, n = Math.max(1, Math.round((e - a) / 0.5)); for (let k = 0; k < n; k++) p.box(m, a + ((e - a) * (k + 0.15)) / n, a + ((e - a) * (k + 0.85)) / n, y + 0.3, y + h - 0.42, 0.04, 0.08); }));
};
/** round corner that hangs on scrolls and shells over the shop: its windows go all round, a terrace with an iron rail and plants above. `long` of the front, how far it reaches back along both walls, direction of the next wall */
export const cornerTurret = (long: number, r: number, bx: number, bz: number, o: Bay, m: Mat): Draw => (p, at) => {
  const [ax, ex, ez] = [long - r, long + bx * r, bz * r], w = Math.hypot(ex - ax, ez), ry = Math.atan2(-ez, ex - ax), q = new Part(), b: Bay = { ...o, w, face: w * 0.9 }; bay(b)(q, { ...at, x0: 0 });
  const path = bayPath(b), y1 = o.rows[o.rows.length - 1][1], y0 = o.rows[0][0], grown = path.map(([u, v]): Pt => [u * 1.04, v ? v + 0.14 : 0]);
  q.run(path, [[0, y1 - 0.72], [0.08, y1 - 0.6], [0.08, y1 - 0.4], [0.34, y1 - 0.28], [0.42, y1 - 0.1], [0.42, y1 + 0.02], [0, y1 + 0.05]], m);
  ironBow(q, grown, y1 + 0.04, 0.85); q.detail(0.1, () => { for (let i = 1; i + 1 < grown.length; i++) for (let k = 0; k < 4; k++) { const [u, v] = grown[i], a = i * 2.3 + k * 1.7; q.ball(k % 2 ? '#4b5f3c' : '#5d6f48', [u + Math.cos(a) * 0.24, y1 + 0.5 + k * 0.16, v - 0.22 + Math.sin(a) * 0.12], [0.2, 0.16, 0.17], 5); } });
  // shell and scrolls under it, half columns with drops between the windows
  mask(q, m, 0, y0 - 0.5, o.d * 0.86, 0.6); for (const s of [-1, 1]) { curl(q, m, s * 0.5, y0 - 0.42, 0.24, s, o.d * 0.6, o.d * 0.9); q.detail(0.08, () => { festoon(q, m, s > 0 ? 0.55 : -1.3, s > 0 ? 1.3 : -0.55, y0 - 0.4, o.d * 0.7, 0.3, 0.09); }); } q.detail(0.08, () => { for (let k = 0; k < 7; k++) q.ball(m, [0, y0 - 0.95 - k * 0.2, o.d * (0.72 - k * 0.09)], [0.18 - k * 0.018, 0.13, 0.1], 6); });
  for (let i = 1; i + 1 < path.length; i++) { const [u, v] = path[i]; for (const [a, b2] of o.wins) { q.limb(m, [u, a - 0.05, v + 0.02], [u, b2 - 0.1, v + 0.02], 0.1, 0.09, 6); q.ball(m, [u, b2 - 0.02, v + 0.06], [0.17, 0.15, 0.13], 6); q.detail(0.07, () => { for (let k = 0; k < 5; k++) q.ball(m, [u, b2 - 0.3 - k * 0.14, v + 0.12], [0.1 - k * 0.012, 0.08, 0.07], 5); }); } }
  p.add(q, (ax + ex) / 2, 0, ez / 2, ry);
};
/** small stone front with a gable on the roof over a corner */
export const cornerCrown = (half: number, h: number, wall: Mat, m: Mat, roof: Mat): Draw => (p, { x0: x, y }) => {
  const q = new Part(), v: Win = { x: 0, w: 0.72, lo: 0.35, hi: 1.7 }; q.wall(wall, -half, half, 0, h, [v], 0, 0.3); q.pane(v, -0.2, 'sash#3a3f42', 1, 2); for (const s of [-1, 1]) { q.quad(wall, ...(s > 0 ? [[half, 0, 0], [half, 0, -2.4], [half, h, -2.4], [half, h, 0]] : [[-half, 0, -2.4], [-half, 0, 0], [-half, h, 0], [-half, h, -2.4]]) as [V3, V3, V3, V3]); q.box(m, s * (half - 0.14) - 0.14, s * (half - 0.14) + 0.14, 0, h, 0, 0.14); curl(q, m, s * (half + 0.16), 0.3, 0.26, s, -0.1, 0.12); }
  const e = 0.62; coping(q, m, [[-half - 0.14, h], [0, h + e], [half + 0.14, h]], 0.14, -0.1, 0.32); q.prism(wall, [[-half, h], [half, h], [0, h + e]], -0.1, 0.02); for (const s of [-1, 1]) q.quad(roof, ...(s > 0 ? [[half + 0.1, h + 0.1, 0.1], [half + 0.1, h + 0.1, -2.6], [0, h + e + 0.12, -2.6], [0, h + e + 0.12, 0.1]] : [[-half - 0.1, h + 0.1, -2.6], [-half - 0.1, h + 0.1, 0.1], [0, h + e + 0.12, 0.1], [0, h + e + 0.12, -2.6]]) as [V3, V3, V3, V3]); q.detail(0.08, () => { palmette(q, m, 0, h + e + 0.1, 0.1, 0.5, 0.46, 0.14, 5); vase(q, m, -half, h + 0.12, 0.1, 0.5); vase(q, m, half, h + 0.12, 0.1, 0.5); }); p.add(q, x, y, 0);
};
/** square planter with a climbing plant on hoops before the wall */
export const ivyPots = (xs: number[]): Draw => (p) => { for (const x of xs) { p.box('#a9a396', x - 0.33, x + 0.33, 0, 0.5, 0.12, 0.72); p.box('#4a4134', x - 0.27, x + 0.27, 0.5, 0.51, 0.18, 0.66); p.curve(() => { for (let k = 0; k < 26; k++) { const t = k / 25, a = k * 2.4, r = 0.24 * (1 - t * 0.55); p.ball(k % 3 ? '#46573a' : '#5a6b45', [x + Math.cos(a) * r, 0.58 + t * 1.75, 0.42 + Math.sin(a) * r], [0.15, 0.13, 0.14], 5); } }); p.detail(0.03, () => { p.arc(IRON, x, 2.3, 0.2, 0.215, 0.41, 0.43, 0, Math.PI, 10); for (const s of [-1, 1]) p.limb(IRON, [x + s * 0.2, 0.5, 0.42], [x + s * 0.2, 2.3, 0.42], 0.01, 0.01, 3); }); } };
/** plaque with a boss and a shelf on two small brackets over a shop, as along the lane */
export const bossFields = (list: Array<[number, number, number, number]>, m: Mat): Draw => (p) => { for (const [x, w, a, b] of list) stamp(p, `ju boss ${m}${w}${(b - a).toFixed(2)}`, x, a, 0, (q) => { const h = b - a, k = w / 2; q.box(m, -k, k, 0, 0.12, 0, 0.13, true); q.box(m, -k + 0.1, k - 0.1, 0.16, h - 0.06, 0, 0.05, true); q.box(m, -k + 0.26, k - 0.26, 0.3, h - 0.2, 0.05, 0.08, true); q.curve(() => q.ball(m, [0, h * 0.54, 0.07], [0.17, 0.17, 0.06], 8)); for (const s of [-1, 1]) curl(q, m, s * (k - 0.12), -0.08, 0.09, s, 0, 0.12); }); };

// ---------------------------------------------------------------- 10, house of the tailors
/** gable over the whole front: a wall, two sloping ledges, scissors in a shield; behind it the slope of the roof */
export const wideGable = (long: number, y: number, h: number, wall: Mat, m: Mat, roof: Mat): Draw => (p) => {
  const c = long / 2; p.prism(wall, [[0, y], [long, y], [c, y + h]], -0.3, 0); coping(p, m, [[-0.35, y - 0.02], [c, y + h], [long + 0.35, y - 0.02]], 0.16, -0.3, 0.3); coping(p, m, [[-0.42, y - 0.02], [c, y + h], [long + 0.42, y - 0.02]], 0.16, -0.3, 0.5, 0.15); coping(p, 'metal#8a8d8c', [[-0.45, y - 0.02], [c, y + h], [long + 0.45, y - 0.02]], 0.03, -0.3, 0.53, 0.31);
  for (const s of [-1, 1]) { const e: V3 = [c - s * c, y + 0.2, 0], t: V3 = [c, y + h + 0.3, 0], b: V3 = [c, y + h + 0.3, -h * 1.25]; if (s > 0) p.tri(roof, e, t, b); else p.tri(roof, t, e, b); }
  const q = new Part(); q.prism(m, [[-0.44, 0.9], [-0.44, 0.35], [-0.3, 0.05], [0, -0.12], [0.3, 0.05], [0.44, 0.35], [0.44, 0.9], [0.14, 0.82], [-0.14, 0.82]], 0, 0.06); for (const s of [-1, 1]) { q.limb(m, [s * 0.2, 0.12, 0.09], [-s * 0.17, 0.72, 0.09], 0.035, 0.02, 4); q.arc(m, s * 0.23, 0.1, 0.05, 0.095, 0.06, 0.11, 0, Math.PI * 2, 8); } p.add(q, c, y + h * 0.4, 0);
};
/** round board on an iron arm */
export const roundBoard = (s: string, m: Mat, ink: Mat, r: number, out: number): Draw => (p, { x0: x, y }) => { const q = new Part(); q.curve(() => { for (const f of [-1, 1]) { const n = 22; for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI * 2, ((i + 1) / n) * Math.PI * 2], z = f * 0.03; const A: V3 = [Math.cos(a) * r, Math.sin(a) * r, z], B: V3 = [Math.cos(b) * r, Math.sin(b) * r, z]; if (f > 0) q.tri(m, [0, 0, z], A, B); else q.tri(m, [0, 0, z], B, A); } } q.arc(IRON, 0, 0, r, r + 0.03, -0.035, 0.035, 0, Math.PI * 2, 22); }); q.text(ink, s, 0, -0.1, r * 0.52, 0.034, 0.004); const back = new Part(); back.text(ink, s, 0, -0.1, r * 0.52, 0.034, 0.004); q.add(back, 0, 0, 0, Math.PI); p.add(q, x, y, out, Math.PI / 2); p.limb(IRON, [x, y + r + 0.12, 0], [x, y + r + 0.12, out + r], 0.02, 0.016, 5); p.detail(0.04, () => { p.limb(IRON, [x, y + r - 0.3, 0.02], [x, y + r + 0.1, 0.5], 0.014, 0.014, 4); for (const z of [out - r * 0.5, out + r * 0.5]) p.limb(IRON, [x, y + r + 0.12, z], [x, y + r * 0.8, z], 0.01, 0.01, 3); }); };
