import type { Pt2 } from '../../../types';
import { pilaster } from '../../heroes/eastKit';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { caryatid, frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { DisplayTile } from '../../shopRooms';
import { GOLD } from '../plan';
import { each, from, letters } from './herrengassePieces';

/** The two big hotels on the north side: Herrengasse 10 (Herrenhof, 1913) and Herrengasse 12 (the bank building with the reliefs, 1914). */
const both = [-1, 1] as const, IRON = 'iron#25272a';
type Kind = Exclude<DisplayTile, 'vacant'>;

// ---------------------------------------------------------------- Herrengasse 12

export const STY = { wall: '#d9d8d3', trim: '#d2d0c9', grey: '#a5a19a', stone: '#c5b99f', granite: '#40332e', sash: 'sash#d3d7d8', main: 17.88, axes: [4.78, 7.35, 9.92, 12.49], low: [2.35, 4.78, 7.35, 9.92, 12.49, 15.1], strauch: 20.6, left: [1.55, 4.35, 7.2, 10.0, 12.85, 15.7, 18.45], figl: 29.92, right: Array.from({ length: 10 }, (_, i) => 1.75 + i * 2.93) } as const;
const S = STY;
/** a man of the relief: hip at x, bent forward by `lean`, one foot forward, both hands at a place */
function man(p: Part, m: Mat, x: number, h: number, lean: number, stride: number, hand: Pt2, z = 0, turn: 1 | -1 = 1): void {
  const k = (v: number) => v * h, hip: V3 = [x, k(0.5), z + 0.12], sh: V3 = [x + turn * Math.sin(lean) * k(0.3), k(0.5) + Math.cos(lean) * k(0.3), z + 0.17], head: V3 = [sh[0] + turn * Math.sin(lean * 1.3) * k(0.12), sh[1] + Math.cos(lean) * k(0.12), z + 0.22];
  p.limb(m, hip, sh, k(0.075), k(0.105), 9); p.ball(m, [sh[0], sh[1] - k(0.03), sh[2]], [k(0.13), k(0.075), k(0.075)], 8); p.ball(m, head, [k(0.05), k(0.065), k(0.055)], 8); p.limb(m, sh, head, k(0.035), k(0.03), 6);
  for (const s of both) {
    const foot: V3 = [x + turn * s * stride * k(0.24), k(0.02), z + 0.1 + s * 0.05], knee: V3 = [(x + foot[0]) / 2 + turn * k(0.05), k(0.27), z + 0.2 + s * 0.05];
    p.limb(m, [hip[0], hip[1], hip[2] + s * 0.03], knee, k(0.066), k(0.048), 7); p.limb(m, knee, foot, k(0.048), k(0.03), 7); p.ball(m, [foot[0] + turn * k(0.04), foot[1], foot[2]], [k(0.06), k(0.022), k(0.03)], 5);
    const to: V3 = [hand[0], hand[1] + s * k(0.02), z + 0.26], elbow: V3 = [(sh[0] + to[0]) / 2, (sh[1] + to[1]) / 2 - k(0.05), z + 0.26 + s * 0.04]; p.limb(m, [sh[0], sh[1], sh[2] + s * 0.06], elbow, k(0.036), k(0.03), 6); p.limb(m, elbow, to, k(0.03), k(0.022), 6);
  }
}
/** stone panel, sunk into the wall: six people at work, two lines of capitals below; w wide, 3.1 m high */
function relief(q: Part, x: number, w: number, y: number, words: [string, string], craft: boolean): void {
  const p = new Part(), m = S.stone, H = 3.1, u = w / 2;
  p.box('#b0a48b', -u, u, 0, H, 0, 0.012); panel(p, m, -u - 0.02, u + 0.02, -0.02, H + 0.02, 0, 0.09, 0.09); p.box(m, -u, u, 0, 0.62, 0, 0.12); p.box(m, -u, u, 0.6, 0.72, 0, 0.3);
  letters(p, '#8f8369', words[0], 0, 0.45, 0.19, 0.12, w - 0.3, 0.03, false); letters(p, '#8f8369', words[1], 0, 0.18, 0.19, 0.12, w - 0.3, 0.03, false);
  const g = new Part(), h = 1.95;
  if (craft) {
    g.arc(m, -u + 0.42, 0.62, 0, 0.6, 0, 0.16, 0, Math.PI * 2, 18); g.arc(m, -u + 0.42, 0.62, 0.32, 0.4, 0.16, 0.2, 0, Math.PI * 2, 16);
    g.ball(m, [-u + 0.5, 1.42, 0.16], [0.11, 0.14, 0.12], 8); g.limb(m, [-u + 0.5, 1.3, 0.12], [-u + 0.45, 1.0, 0.12], 0.16, 0.14, 7);
    man(g, m, -u + 1.18, h * 0.92, 0.5, 1.3, [-u + 0.62, 1.2], 0, -1); man(g, m, -0.12, h * 1.03, 0.3, 0.5, [0.55, 0.95], 0.02); g.box(m, -0.36, 0.16, 0.3, 1.0, 0.02, 0.26); g.ball(m, [0.28, 1.72, 0.1], [0.14, 0.2, 0.12], 8); g.limb(m, [0.28, 1.5, 0.08], [0.28, 0.9, 0.08], 0.17, 0.14, 8);
    man(g, m, 0.72, h * 1.12, 0.08, 0.4, [0.5, 1.05], 0.06, -1); man(g, m, 1.36, h * 1.1, -0.1, 0.6, [1.1, 1.1], 0, -1); man(g, m, u - 0.4, h * 0.66, 0.6, 1.1, [1.2, 0.5], 0.1, -1);
  } else {
    man(g, m, -u + 0.4, h * 1.05, 0.05, 0.3, [-u + 0.78, 1.15]); g.ball(m, [-u + 0.72, 0.62, 0.2], [0.24, 0.3, 0.16], 9);
    man(g, m, -u + 1.12, h * 0.98, 0.35, 0.8, [-u + 1.4, 1.65]); g.ball(m, [-u + 1.08, 1.82, 0.14], [0.36, 0.22, 0.18], 10);
    man(g, m, -0.02, h * 1.08, 0.05, 0.6, [0.3, 1.75], 0.05); g.ball(m, [0.05, 2.06, 0.1], [0.42, 0.2, 0.17], 10); man(g, m, 0.68, h * 0.9, 0.2, 0.5, [1.0, 1.2]);
    man(g, m, u - 1.0, h * 0.86, 0.95, 1.2, [u - 0.52, 0.72], 0.08); for (const [a, b, r] of [[u - 0.38, 0.22, 0.32], [u - 0.36, 0.6, 0.26], [u - 1.1, 0.16, 0.24]]) g.ball(m, [a, b, 0.16], [r, r * 0.66, 0.18], 9);
    // sails and sacks behind them
    g.prism(m, [[0.75, 1.5], [u - 0.15, 1.3], [u - 0.35, 2.2], [0.9, 2.25]], 0, 0.05);
  }
  p.add(g, 0, 0.72, 0.02); q.add(p, x, y, 0);
}
/** carved band of leaves with thick stems, from a to b */
function leafBand(q: Part, a: number, b: number, y0: number, y1: number): void {
  const m = S.stone, h = y1 - y0, n = Math.max(1, Math.round((b - a) / (h * 0.85)));
  q.detail(0.08, () => { for (let i = 0; i < n; i++) stamp(q, `sty leaf${h.toFixed(2)}${i % 2}`, a + ((i + 0.5) * (b - a)) / n, y0, 0, (p) => {
    const s = i % 2 ? 1 : -1; p.arc(m, 0, h * 0.5, h * 0.2, h * 0.31, 0, 0.06, s > 0 ? -0.6 : 0.6, (s > 0 ? -0.6 : 0.6) + Math.PI * 1.55, 9); rosette(p, m, 0, h * 0.5, 0.02, h * 0.15, 0.06);
    for (const [u, v, x, y] of [[0.28, 0.5, 0.48, 0.86], [0.26, 0.4, 0.5, 0.18], [-0.26, 0.6, -0.48, 0.9], [-0.28, 0.42, -0.48, 0.12], [0, 0.78, 0.06, 1.0], [0, 0.2, -0.05, 0]]) leaf(p, m, [u * h, v * h], [x * h, y * h], h * 0.26, 0.01, 0.07, s * h * 0.05, true);
  }); });
}
/** what the three streets share: granite below, frieze between the top windows, ornaments over and under the windows */
function styFront(q: Part, L: number, X: readonly number[], w: (i: number) => number, tall: (i: number) => boolean, low: Array<{ x: number; w: number; as: 'shop' | 'door' | 'glazed'; kind: Kind }>): void {
  const G = S.granite, T = 3.5;
  q.wall(G, 0, L, -1, 4.12, low.map((o) => ({ x: o.x, w: o.w, lo: o.as === 'shop' ? 0.52 : -0.02, hi: T })), 0, 0.3);
  q.run([[0, 0], [L, 0]], [[0, 4.02], [0.05, 4.04], [0.08, 4.1], [0.08, 4.16], [0, 4.2]], G);
  q.detail(0.03, () => { const n = Math.round(L / 1.5); for (let i = 1; i < n; i++) { const x = (i * L) / n; if (!low.some((o) => Math.abs(o.x - x) < o.w / 2 + 0.05)) q.box('#2c2320', x - 0.006, x + 0.006, -0.6, 4.02, 0, 0.004); } q.box('#2c2320', 0, L, 3.62, 3.632, 0, 0.004); });
  for (const o of low) {
    const f = 'metal#5a5148';
    if (o.as === 'shop') q.shop(o.kind, o.x - o.w / 2, o.x + o.w / 2, 0.52, T, -0.2, { frame: f });
    else { q.shop(o.kind, o.x - o.w / 2, o.x + o.w / 2, 0.02, 2.55, -0.3, { frame: f, door: true }); q.shop(o.kind, o.x - o.w / 2, o.x + o.w / 2, 2.62, T, -0.3, { frame: f }); q.box(f, o.x - o.w / 2, o.x + o.w / 2, 2.54, 2.64, -0.32, -0.2); q.box('#8b857a', o.x - o.w / 2, o.x + o.w / 2, -1, 0.02, -0.3, 0.02); }
  }
  // grey stone up to the sills of the mezzanine
  q.box(S.grey, 0, L, 4.2, 5.48, 0, 0.03); q.run([[0, 0], [L, 0]], [[0.03, 5.44], [0.06, 5.46], [0.06, 5.52], [0, 5.55]], S.grey);
  X.forEach((x, i) => {
    const v = w(i);
    if (tall(i)) {
      q.box('#7d8a94', x - v / 2, x + v / 2, 9.15, 19.75, 0, 0.02); q.detail(0.02, () => { for (let k = 0; k <= 20; k++) q.box(S.sash, x - v / 2, x + v / 2, 9.15 + k * 0.53 - 0.018, 9.15 + k * 0.53 + 0.018, 0.02, 0.045); for (const t of [-0.5, -0.18, 0.18, 0.5]) q.box(S.sash, x + t * v - 0.02, x + t * v + 0.02, 9.15, 19.75, 0.02, 0.045); }); panel(q, S.trim, x - v / 2 - 0.1, x + v / 2 + 0.1, 9.05, 19.85, 0, 0.1, 0.08);
    }
    // half round of carved stone over the last window of a shaft
    stamp(q, `sty arch${v.toFixed(2)}`, x, 19.78, 0, (p) => {
      const r = v / 2 + 0.12, n = 12, at = (k: number, e = 0): Pt2 => { const a = Math.PI * (1 - k / n); return [Math.cos(a) * (r + e), 0.12 + Math.sin(a) * (0.62 + e)]; };
      p.box(S.stone, -r, r, 0, 0.14, 0, 0.08); p.curve(() => { for (let k = 0; k < n; k++) { p.prism(S.stone, [[0, 0.12], at(k + 1), at(k)].reverse() as Pt2[], 0, 0.03); p.prism(S.stone, [at(k), at(k + 1), at(k + 1, 0.09), at(k, 0.09)].reverse() as Pt2[], 0, 0.09); } });
      p.detail(0.08, () => { rosette(p, S.stone, 0, 0.36, 0.03, 0.15, 0.06); for (const s of both) { leaf(p, S.stone, [s * 0.12, 0.26], [s * r * 0.8, 0.24], 0.16, 0.03, 0.06, 0.04, true); leaf(p, S.stone, [s * 0.1, 0.42], [s * r * 0.6, 0.52], 0.14, 0.03, 0.05, 0.02, true); } });
    });
  });
  // frieze: two bands of leaves, stems between them
  const e = [0, ...X.flatMap((x, i) => [x - w(i) / 2 - 0.16, x + w(i) / 2 + 0.16]), L];
  for (let i = 0; i < e.length; i += 2) {
    const [a, b] = [e[i], e[i + 1]]; if (b - a < 0.35) continue;
    leafBand(q, a + 0.04, b - 0.04, 23.2, 24.12); leafBand(q, a + 0.04, b - 0.04, 21.5, 22.24);
    const n = Math.max(1, Math.round((b - a) / 0.95)); q.detail(0.05, () => { for (let k = 0; k < n; k++) { const x = a + ((k + 0.5) * (b - a)) / n; q.limb(S.stone, [x, 22.1, 0.02], [x + 0.03, 23.3, 0.02], 0.05, 0.04, 5); q.box(S.stone, x - 0.11, x + 0.11, 22.92, 23.0, 0, 0.07); leaf(q, S.stone, [x, 22.5], [x - 0.16, 22.8], 0.12, 0.02, 0.05, 0.02, true); leaf(q, S.stone, [x, 22.4], [x + 0.17, 22.66], 0.12, 0.02, 0.05, -0.02, true); } });
  }
  // ribs under the wide eave, round dormers of green copper over it
  const n = Math.round(L / 1.28); for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.05, Math.max(0.05, (i * L) / n)); q.box(S.wall, x - 0.05, x + 0.05, 24.86, 24.95, 0.1, 1.62); } q.box(S.wall, 0, L, 24.86, 24.95, 1.52, 1.64);
  const d = Math.round(L / 3.4); for (let i = 0; i < d; i++) stamp(q, 'sty dormer', ((i + 0.5) * L) / d, 25.45, 0.35, (p) => { const g = 'metal#8db09f'; p.box(g, -0.95, 0.95, -0.5, 0.42, -3, 0); p.arc(g, 0, 0.42, 0, 0.95, -3, 0, 0, Math.PI, 18); p.arc(g, 0, 0.42, 0.8, 1.06, -0.2, 0.14, 0, Math.PI, 18); p.pane({ x: 0, w: 1.4, lo: 0.02, hi: 1.12, arch: true }, 0.015, S.sash, 3, 0, 0.05, '#3a464c'); });
  q.detail(0.03, () => { const g = 'metal#86a898'; for (const y of [25.75, 26.25]) q.box(g, 0, L, y, y + 0.03, 1.3, 1.33); const k = Math.round(L / 0.6); for (let i = 0; i <= k; i++) { const x = (i * L) / k; q.box(g, x - 0.012, x + 0.012, 25.4, 26.25, 1.3, 1.33); if (i < k) q.arc(g, x + L / k / 2, 26.0, 0.13, 0.16, 1.3, 1.325, 0, Math.PI * 2, 8); } });
}
const styMain = from((q) => {
  const X = S.axes;
  styFront(q, S.main, X, () => 1.0, () => false, [{ x: 2.0, w: 1.7, as: 'shop', kind: 'fashion' }, { x: 5.95, w: 1.9, as: 'glazed', kind: 'hotel' }, { x: 8.75, w: 1.8, as: 'shop', kind: 'fashion' }, { x: 11.3, w: 1.9, as: 'shop', kind: 'fashion' }, { x: 15.05, w: 2.2, as: 'shop', kind: 'fashion' }]);
  relief(q, 1.95, 3.2, 9.02, ['MERCATUS SANUS', 'FELICITATIS FUNDAMENTUM'], false); relief(q, 15.4, 3.6, 9.02, ['FABRILIA MOVENT ORBEM', 'ADAPT ANNO DOM MCMXV'], true);
  // hanging ornament under the last windows
  each(q, 'sty drop', [...X], (p) => p.detail(0.06, () => { p.box(S.stone, -0.13, 0.13, 17.0, 17.08, 0, 0.06); for (let i = 0; i < 4; i++) { leaf(p, S.stone, [0, 17.0 - i * 0.2], [0.1, 16.8 - i * 0.2], 0.13, 0.01, 0.06, 0.02, true); leaf(p, S.stone, [0, 17.0 - i * 0.2], [-0.1, 16.8 - i * 0.2], 0.13, 0.01, 0.06, -0.02, true); } }));
  // glass canopy on bent ribs over the door of the hotel, lamps for the reliefs
  const c = 5.95, half = 2.1; for (let k = 0; k < 6; k++) { const x = c - half + (k * 2 * half) / 5; for (let i = 0; i < 6; i++) { const at = (t: number): V3 => [x, 3.98 + Math.sin(t * Math.PI * 0.62) * 0.34 - t * 0.12, t * 1.75]; q.limb('metal#8d9190', at(i / 6), at((i + 1) / 6), 0.022, 0.022, 4); } }
  for (let i = 0; i < 6; i++) { const at = (t: number): Pt2 => [3.99 + Math.sin(t * Math.PI * 0.62) * 0.34 - t * 0.12, t * 1.75], [a, b] = [at(i / 6), at((i + 1) / 6)]; for (const f of [false, true]) { const r: V3[] = [[c - half, a[0], a[1]], [c - half, b[0], b[1]], [c + half, b[0], b[1]], [c + half, a[0], a[1]]]; q.quad('#a9b7b6', ...((f ? r.reverse() : r) as [V3, V3, V3, V3]), f ? 0.8 : 1); } }
  for (const x of [0.2, 3.75, 13.4, 17.35]) q.detail(0.05, () => { q.limb(IRON, [x, 8.98, 0.02], [x, 9.05, 0.36], 0.015, 0.015, 4); q.box('#1f2021', x - 0.12, x + 0.12, 8.98, 9.2, 0.32, 0.5); });
  letters(q, '#d9d4c8', 'RADISSON BLU STYLE HOTEL', 5.95, 3.76, 0.17, 0.01, 3.2, 0.02, false);
  q.box('#e8e6e0', 5.93, 6.19, 5.95, 6.2, 0, 0.03); q.text('#2a2826', '12', 6.06, 6.01, 0.13, 0.031, 0, 6.4, true);
});
const styLeft = from((q) => {
  const X = S.left; styFront(q, S.strauch, X, (i) => (i === 4 || i === 3 ? 1.0 : i === 6 ? 1.9 : 1.35), (i) => i === 3 || i === 4, X.map((x, i) => ({ x, w: i === 3 ? 1.3 : i > 4 ? 2.1 : 1.5, as: i === 3 ? 'glazed' : 'shop', kind: i > 4 ? 'fashion' : 'art' as Kind })));
  each(q, 'sty tile', [X[0], X[1], X[2], X[5]], (p) => p.detail(0.08, () => { p.box(S.stone, -0.36, 0.36, 16.15, 16.85, 0, 0.03); rosette(p, S.stone, 0, 16.5, 0.03, 0.24, 0.07); for (const s of both) for (const v of both) leaf(p, S.stone, [s * 0.1, 16.5 + v * 0.1], [s * 0.3, 16.5 + v * 0.29], 0.14, 0.03, 0.06, 0, true); }));
});
const styRight = from((q) => { const X = S.right; styFront(q, S.figl, X, () => 1.05, () => false, X.map((x, i) => ({ x, w: 1.8, as: i === 7 ? 'glazed' : 'shop', kind: i > 3 ? 'restaurant' : 'fashion' }))); });

// ---------------------------------------------------------------- Herrengasse 10

export const HOF = { wall: '#ddd5bf', trim: '#d6cdb7', marble: '#cbc8c1', vein: '#a7a0a2', foot: '#6d4a44', sash: 'sash#e3e1da', length: 48.45, axes: [3.55, 8.45, 10.85, 13.25, 16.35, 20.55, 24.36, 28.15, 32.1, 35.2, 37.6, 40, 44.9], out: 0.5 } as const;
const H = HOF;
interface Mouth { x: number; w: number; kind: Kind; board?: string; door?: boolean; mezz?: number; lights?: number }
/** two storeys of marble: openings for shops, broad windows over them, veined panels on the piers */
function marble(q: Part, L: number, list: Mouth[]): void {
  const m = H.marble;
  q.wall(m, 0, L, -1, 5.2, list.map((o) => ({ x: o.x, w: o.w, lo: o.door ? -0.02 : 0.5, hi: o.board ? 3.95 : 4.5 })), 0, 0.4); q.wall(m, 0, L, 5.2, 9.7, list.map((o) => ({ x: o.x, w: o.mezz ?? o.w, lo: 5.85, hi: 8.5 })), 0, 0.4);
  for (const o of list) {
    const [a, b, hi] = [o.x - o.w / 2, o.x + o.w / 2, o.board ? 3.95 : 4.5], f = 'metal#4b4440', unit: Pt2 = [a, b], v = o.mezz ?? o.w;
    // frames show between the sheets, not the wall
    q.flat(f, a, b, o.door ? 0 : 0.5, hi, -0.33); q.flat(H.sash, o.x - v / 2, o.x + v / 2, 5.85, 8.5, -0.25);
    if (o.door || o.w > 3.4) {
      // glazed door between two sheets
      const d = Math.min(1.7, o.w * 0.6), y = o.door ? 0.02 : 0.5; q.shop(o.kind, o.x - d / 2, o.x + d / 2, 0.02, 2.6, -0.3, { frame: f, door: true, unit }); q.shop(o.kind, o.x - d / 2, o.x + d / 2, 2.68, hi, -0.3, { frame: f, unit }); q.box(f, o.x - d / 2, o.x + d / 2, 2.58, 2.7, -0.32, -0.2);
      if (o.w - d > 0.6) for (const [s, t] of [[a, o.x - d / 2], [o.x + d / 2, b]]) q.shop(o.kind, s + 0.04, t - 0.04, y, hi, -0.3, { frame: f, unit });
      if (!o.door) q.box('#8b857a', o.x - d / 2, o.x + d / 2, 0.44, 0.52, -0.4, -0.2);
    } else q.shop(o.kind, a + 0.03, b - 0.03, 0.5, hi, -0.3, { frame: f, unit });
    if (o.board) { q.box('#191817', a - 0.12, b + 0.12, 3.95, 5.6, 0, 0.32); q.box('#2d2b29', a - 0.15, b + 0.15, 5.6, 5.68, 0, 0.36); letters(q, GOLD, o.board, o.x, 4.85, 0.62, 0.322, o.w - 0.5, 0.04); }
    const n = o.lights ?? Math.max(1, Math.round(v / 0.85)), c = v / n; for (let i = 0; i < n; i++) q.casement({ x: o.x - v / 2 + (i + 0.5) * c, w: c - 0.08, lo: 5.85, hi: 8.5 }, -0.22, H.sash, 2, 4, '#3a454b');
    // rail before the broad windows
    q.detail(0.025, () => { for (const y of [6.1, 6.32, 6.54]) q.limb('metal#d9d7d0', [o.x - v / 2, y, 0.02], [o.x + v / 2, y, 0.02], 0.014, 0.014, 4); }); q.run([[o.x - v / 2 - 0.08, 0], [o.x + v / 2 + 0.08, 0]], [[-0.3, 5.7], [0.06, 5.7], [0.08, 5.78], [0.08, 5.84], [-0.3, 5.87]], m);
  }
  const e = [0, ...list.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]), L];
  for (let i = 0; i < e.length; i += 2) { const [a, b] = [e[i], e[i + 1]]; q.box(H.foot, a, b, -1, 0.42, 0, 0.06); if (b - a < 0.85) continue; const n = Math.max(1, Math.round((b - a) / 1.7)); for (let k = 0; k < n; k++) { const c = a + ((k + 0.5) * (b - a)) / n, w = Math.min(0.36, (b - a) / n / 2 - 0.2); for (const [y0, y1] of [[0.72, 4.5], [5.95, 8.4]]) { q.box(H.vein, c - w, c + w, y0, y1, 0, 0.012); panel(q, m, c - w - 0.05, c + w + 0.05, y0 - 0.05, y1 + 0.05, 0, 0.06, 0.035); } } }
  q.detail(0.03, () => { for (const y of [1.6, 2.7, 3.8, 4.9]) for (let i = 0; i < e.length; i += 2) q.box('#b5b1a9', e[i], e[i + 1], y - 0.006, y + 0.006, 0, 0.003); });
}
/** what the upper storeys carry: triple windows and hoods of the corner bays, carved fields and balusters between them */
function hofBays(q: Part, wide: number[], mid: number[], small: number[], z = 0): void {
  const m = H.trim, w = H.wall;
  const bay = (p: Part, half: number) => {
    // field of balusters, gabled hood, carved field, straight hood, garland
    panel(p, m, -half - 0.1, half + 0.1, 14.5, 15.3, 0, 0.07, 0.05); p.detail(0.08, () => { for (let i = -3; i <= 3; i++) p.lathe(m, [[0.03, 14.6], [0.07, 14.75], [0.045, 14.9], [0.06, 15.1], [0.03, 15.2]], i * half * 0.26, 0.05, 6); });
    for (const s of both) { p.box(m, s * (half + 0.12) - 0.09, s * (half + 0.12) + 0.09, 15.3, 18.55, 0, 0.08); scroll(p, m, s * (half + 0.12), 18.4, 19.02, 0, 0.3, 0.2); p.box(m, s * (half + 0.12) - 0.09, s * (half + 0.12) + 0.09, 20.0, 22.7, 0, 0.08); scroll(p, m, s * (half + 0.12), 22.55, 23.1, 0, 0.26, 0.18); }
    p.run([[-half - 0.4, 0], [half + 0.4, 0]], [[0, 19.0], [0.14, 19.02], [0.2, 19.1], [0.36, 19.16], [0.36, 19.26], [0, 19.3]], m);
    for (const s of both) p.prism(m, ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[s * (half + 0.42), 19.24], [s * (half + 0.42), 19.38], [0, 19.98], [0, 19.84]]), 0, 0.38); p.prism(w, [[-half - 0.3, 19.26], [half + 0.3, 19.26], [0, 19.84]], 0, 0.06);
    p.run([[-half - 0.36, 0], [half + 0.36, 0]], [[0, 23.08], [0.12, 23.1], [0.2, 23.2], [0.32, 23.26], [0.32, 23.36], [0, 23.4]], m);
    p.detail(0.08, () => { rosette(p, m, 0, 18.86, 0.02, 0.17, 0.08); rosette(p, m, 0, 22.88, 0.02, 0.15, 0.07); for (const s of both) for (const y of [18.84, 22.88]) leaf(p, m, [s * 0.16, y], [s * half * 0.85, y - 0.04], 0.18, 0.02, 0.07, 0.04, true); });
    p.box(m, -half - 0.2, half + 0.2, 23.95, 24.12, 0, 0.12);
  };
  for (const x of wide) { const p = new Part(); bay(p, 0.92); panel(p, m, -1.35, 1.35, 24.12, 27.0, 0, 0.1, 0.05); q.add(p, x, 0, z); }
  for (const x of small) { const p = new Part(); bay(p, 0.62); q.add(p, x, 0, z); }
  for (const x of mid) stamp(q, 'hof mid', x, 0, z, (p) => {
    panel(p, m, -0.8, 0.8, 14.5, 15.32, 0, 0.07, 0.05); p.detail(0.08, () => { for (let i = -3; i <= 3; i++) p.lathe(m, [[0.03, 14.6], [0.07, 14.75], [0.045, 14.9], [0.06, 15.1], [0.03, 15.2]], i * 0.2, 0.05, 6); });
    p.box(m, -0.78, 0.78, 18.56, 20.0, 0, 0.04); panel(p, m, -0.78, 0.78, 18.56, 20.0, 0, 0.08, 0.07); p.detail(0.06, () => { rosette(p, m, 0, 19.3, 0.04, 0.24, 0.09); for (const s of both) { leaf(p, m, [s * 0.2, 19.3], [s * 0.6, 19.6], 0.22, 0.04, 0.08, 0.05, true); leaf(p, m, [s * 0.2, 19.25], [s * 0.6, 18.95], 0.22, 0.04, 0.08, -0.05, true); } });
    p.run([[-0.9, 0], [0.9, 0]], [[0, 24.0], [0.12, 24.02], [0.16, 24.1], [0, 24.16]], m);
  });
}
/** carved band under the eaves, mansard windows, groups of figures at the ends */
function hofTop(q: Part, a: number, b: number, z = 0, groups: number[] = []): void {
  const m = H.trim, n = Math.round((b - a) / 0.5); q.detail(0.06, () => { for (let i = 0; i < n; i++) stamp(q, 'hof wave', a + ((i + 0.5) * (b - a)) / n, 27.18, z, (p) => { p.arc(m, 0, 0, 0.1, 0.17, 0, 0.05, -0.4, Math.PI + 0.6, 7); leaf(p, m, [0.1, -0.04], [0.26, 0.1], 0.1, 0.01, 0.05, 0.03, true); }); });
  const d = Math.max(1, Math.round((b - a) / 2.9)); for (let i = 0; i < d; i++) stamp(q, 'hof dormer', a + ((i + 0.5) * (b - a)) / d, 28.95, z - 0.35, (p) => { const s = 'metal#8e979c'; p.box(s, -0.72, 0.72, -0.4, 1.55, -2.4, 0); p.pane({ x: 0, w: 1.1, lo: 0.15, hi: 1.35 }, 0.02, H.sash, 2, 2, 0.06, '#3a464e'); p.run([[-0.72, -2], [-0.72, 0], [0.72, 0], [0.72, -2]], [[0, 1.5], [0.1, 1.52], [0.14, 1.62], [-0.3, 1.74]], s); });
  for (const x of groups) stamp(q, 'hof group', x, 28.72, z + 0.25, (p) => { p.box(m, -0.95, 0.95, 0, 0.42, -0.5, 0.3); shield(p, m, 0, 1.2, 0.12, 0.9, 1.1); for (const s of both) { p.figure(m, s * 0.68, 0.42, 0, 1.75, { reach: [-s * 0.2, 0.75, 0.12] }); } p.ball(m, [0, 1.95, 0.05], [0.26, 0.2, 0.16], 7); });
}
const hofMain = from((q) => {
  const L = H.length, X = [...H.axes], m = H.trim, g = H.marble, D = H.out, [a, b] = [18.24, 30.44];
  const left = new Part(), right = new Part();
  marble(left, a, [{ x: 3.55, w: 3.0, kind: 'bar', mezz: 2.7 }, { x: 10.85, w: 7.0, kind: 'bar', lights: 8 }, { x: 16.35, w: 1.35, kind: 'hotel', mezz: 1.2 }]);
  marble(right, L - b, [{ x: 32.1 - b, w: 1.35, kind: 'hotel', mezz: 1.2 }, { x: 37.6 - b, w: 7.0, kind: 'jewelry', lights: 8 }, { x: 44.9 - b, w: 3.0, kind: 'art', board: 'MATERN', mezz: 2.7 }]);
  q.add(left, 0, 0, 0); q.add(right, b, 0, 0);
  // board and awning of the florist
  q.box('#191817', 38.55, 41.0, 3.95, 5.6, 0, 0.32); letters(q, GOLD, 'BLUMEN', 39.78, 4.85, 0.5, 0.322, 2.0, 0.04); q.box('#2f6fae', 7.6, 9.2, 4.0, 5.1, 0, 0.12); letters(q, '#e8eef2', 'Kulturlounge', 8.4, 4.55, 0.22, 0.122, 1.4, 0.01, false);
  // ---- entrance of the hotel: four pillars of marble with beams over them, on which gilded letters stand
  const p = new Part(), W = b - a, P = [0.62, 4.25, 7.95, W - 0.62], O = [2.36, 6.1, 9.84];
  p.wall(g, 0, W, -1, 9.7, O.map((x) => ({ x, w: 2.3, lo: -0.02, hi: 8.5 })), 0, 0.4); for (const x of [0, W]) p.quad(H.wall, ...((x ? [[x, -1, 0], [x, -1, -D], [x, 28.3, -D], [x, 28.3, 0]] : [[x, -1, -D], [x, -1, 0], [x, 28.3, 0], [x, 28.3, -D]]) as [V3, V3, V3, V3]));
  O.forEach((x, i) => { const f = 'metal#4b4440', u: Pt2 = [0, W]; p.flat(f, x - 1.15, x + 1.15, 0, 4.3, -0.33); p.flat(H.sash, x - 1.15, x + 1.15, 5.85, 8.5, -0.25); for (const s of both) p.shop('hotel', x + (s < 0 ? -1.12 : 0.03), x + (s < 0 ? -0.03 : 1.12), 0.02, 3.3, -0.3, { frame: f, unit: u, door: i === 1 }); p.box(g, x - 1.15, x + 1.15, 4.3, 5.8, -0.25, -0.05); p.shop('hotel', x - 1.12, x + 1.12, 3.4, 4.28, -0.3, { frame: f, unit: u }); for (const s of [-0.56, 0.56]) p.casement({ x: x + s, w: 1.06, lo: 5.85, hi: 8.5 }, -0.22, H.sash, 2, 4, '#3a454b'); });
  for (const x of P) { p.box(g, x - 0.52, x + 0.52, -1, 8.55, 0, 0.55); p.box(H.foot, x - 0.56, x + 0.56, -1, 0.42, 0, 0.6); p.detail(0.04, () => { for (const s of [-0.26, 0, 0.26]) p.box('#aba79f', x + s - 0.02, x + s + 0.02, 0.7, 8.1, 0.55, 0.553); }); p.box(g, x - 0.6, x + 0.6, 8.2, 8.55, 0, 0.66); for (const s of both) p.box(g, x + s * 0.34 - 0.16, x + s * 0.34 + 0.16, 8.55, 9.3, 0, 1.25); }
  p.run([[0, 0], [0, 1.0], [W, 1.0], [W, 0]], [[-1, 9.28], [0, 9.3], [0, 9.62], [0.1, 9.7], [0.24, 9.78], [0.28, 9.94], [0.28, 10.02], [-1, 10.14]], g);
  letters(p, GOLD, 'STEIGENBERGER HOTEL HERRENHOF', W / 2, 10.42, 0.46, 1.1, W - 0.6, 0.06, false); p.box('metal#7d6a3e', 0.3, W - 0.3, 10.1, 10.14, 1.1, 1.16);
  // flat canopy over the doors
  p.box('metal#6b6a67', 3.4, 8.8, 3.35, 3.52, 0, 2.3); p.box('metal#8d8b86', 3.36, 8.84, 3.5, 3.56, 0, 2.34);
  // four men under the balconies of the next floor
  for (const [i, x] of P.entries()) { p.box(m, x - 0.42, x + 0.42, 10.2, 11.0, 0, 0.62); caryatid(p, m, x, 11.0, 0.42, 2.35, 0, i % 2 ? 1 : -1); p.box(m, x - 0.6, x + 0.6, 13.35, 13.7, 0, 0.95); scroll(p, m, x, 12.6, 13.4, 0, 0.5, 0.7); }
  const balcony = (c: number, half: number) => { const n = 12, rim: Pt2[] = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (2 * i) / n - 1; return [c + t * half, 0.72 + 0.62 * Math.sqrt(1 - t * t * 0.92)]; }); p.run([[c - half, 0], ...rim, [c + half, 0]], [[-0.6, 13.66], [-0.08, 13.7], [0, 13.82], [0.06, 13.9], [0.06, 14.04], [-0.9, 14.1]], m); for (let i = 0; i < n; i++) p.quad(m, [rim[i][0], 14.05, rim[i][1]], [rim[i + 1][0], 14.05, rim[i + 1][1]], [rim[i + 1][0], 14.05, 0], [rim[i][0], 14.05, 0]); p.run([[c - half, 0], ...rim, [c + half, 0]], [[-0.24, 14.04], [-0.06, 14.04], [-0.06, 14.2], [-0.24, 14.2]], m); rim.forEach(([x, z]) => p.baluster(m, x, z - 0.14, 14.18, 14.98, 0.09)); p.run([[c - half, 0], ...rim, [c + half, 0]], [[-0.26, 14.96], [0, 14.96], [0.02, 15.06], [-0.02, 15.12], [-0.26, 15.12], [-0.26, 14.96]], m); };
  for (const [u, v] of [[0, 1], [1, 2], [2, 3]]) balcony((P[u] + P[v]) / 2, 1.5);
  // giant pilasters over three floors, a gable with the arms on top
  for (const x of P) stamp(p, 'hof pilaster', x, 0, 0, (t) => pilaster(t, m, 0, 0.78, 14.3, 27.0, 0, 0.2, 'corinthian'));
  hofBays(p, [], [], [O[0], O[1], O[2]]);
  p.prism(H.wall, [[0.2, 28.25], [W - 0.2, 28.25], [W / 2, 31.2]], -0.6, 0.02); for (const s of both) for (const [lo, hi, z] of [[-0.12, 0.12, 0.35], [0.12, 0.34, 0.75]]) { const o: Pt2[] = [[W / 2 + s * (W / 2 + 0.55), 28.3 + lo], [W / 2 + s * (W / 2 + 0.55), 28.3 + hi], [W / 2, 31.42 + hi], [W / 2, 31.42 + lo]]; p.prism(m, s > 0 ? o : o.reverse(), -0.6, z); }
  p.pane({ x: W / 2, w: 0.9, lo: 28.95, hi: 30.2 }, 0.03, H.sash, 2, 2, 0.07, '#3a454b'); panel(p, m, W / 2 - 0.62, W / 2 + 0.62, 28.8, 30.35, 0.02, 0.12, 0.08); for (const s of both) { rosette(p, m, W / 2 + s * 2.1, 29.15, 0.02, 0.36, 0.12); leaf(p, m, [W / 2 + s * 2.5, 29.1], [W / 2 + s * 3.7, 28.75], 0.36, 0.02, 0.1, 0.05, true); }
  q.add(p, a, 0, D);
  hofBays(q, [X[0], X[12]], [X[1], X[2], X[3], X[9], X[10], X[11]], [X[4], X[8]]);
  hofTop(q, 0, a - 0.6, 0, [0.95]); hofTop(q, b + 0.6, L, 0, [L - 0.95]);
  // corner bays come forward a little
  for (const c of [X[0], X[12]]) for (const s of both) { q.box(H.wall, c + s * 2.5 - 0.5, c + s * 2.5 + 0.5, 14.62, 27.75, 0, 0.12); q.box(m, c + s * 2.5 - 0.56, c + s * 2.5 + 0.56, 26.7, 26.95, 0, 0.18); }
});
/** the side in the Fahnengasse: one stretch of it, by its axes */
const hofSide = (L: number, list: Mouth[], up: { wide?: number[]; mid?: number[]; small?: number[] }, o: { word?: number; balconies?: number[]; group?: number[] } = {}) => from((q) => {
  marble(q, L, list); hofBays(q, up.wide ?? [], up.mid ?? [], up.small ?? []); hofTop(q, 0, L, 0, o.group ?? []);
  if (o.word) [...'STEIGENBERGER'].forEach((s, i) => q.text(GOLD, s, o.word!, 26.4 - i * 0.92, 0.56, 0.1, 0.06, 6.4, true));
  for (const x of o.balconies ?? []) { q.box(H.trim, x - 1.15, x + 1.15, 13.8, 14.05, 0, 0.9); for (const s of both) scroll(q, H.trim, x + s * 0.8, 12.9, 13.85, 0, 0.75, 0.3); q.balustrade(H.trim, x - 1.1, x + 1.1, 14.05, 1.0, 0.76, 0.24, 0.18); for (const s of both) q.box(H.trim, x + s * 1.1 - 0.06, x + s * 1.1 + 0.06, 14.05, 15.05, 0, 0.88); }
});

export const hotels = {
  herrengasseStyMain: styMain, herrengasseStyLeft: styLeft, herrengasseStyRight: styRight, herrengasseHofMain: hofMain,
  herrengasseHofSide1: hofSide(6.47, [{ x: 3.7, w: 3.0, kind: 'art', board: 'MATERN', mezz: 2.7 }], { wide: [3.7] }, { word: 1.05, group: [0.95] }),
  herrengasseHofSide2: hofSide(8.12, [{ x: 4.06, w: 6.6, kind: 'bar', lights: 7 }], { mid: [1.6, 4.06, 6.5] }),
  herrengasseHofSide3: hofSide(12.16, [{ x: 2.1, w: 2.8, kind: 'bar' }, { x: 6.08, w: 2.8, kind: 'bar', door: true }, { x: 10.06, w: 2.8, kind: 'restaurant' }], { small: [2.1, 6.08, 10.06] }, { balconies: [2.1, 6.08, 10.06] }),
  herrengasseHofSide4: hofSide(8.24, [{ x: 4.12, w: 6.6, kind: 'restaurant', lights: 7 }], { mid: [1.6, 4.12, 6.6] }),
  herrengasseHofSide5: hofSide(7.7, [{ x: 3.85, w: 4.4, kind: 'restaurant', lights: 5 }], { wide: [3.85] }, { group: [6.6] }),
};
