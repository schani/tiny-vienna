import type { Part, Mat } from '../../heroes/iconicKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { even, house, type Side } from './viertelKit';

/** Opernringhof, the block of 1956 between Opernring, Kärntner Straße, Elisabethstraße and Operngasse: piers of brown marble with bands of bronze, slabs of pale limestone over them, single panes in raised frames, French windows with rails in the middle of the short sides. After photographs of KartaView, see photos.md. */

const W: Mat = '#cdc8be', F: Mat = '#d6d2c8', M: Mat = 'stone#a58d80', M2: Mat = 'stone#9d8577', BRZ: Mat = 'metal#66502f', DRK: Mat = 'metal#3a322b', RAIL: Mat = 'iron#8f8a7c', COP: Mat = 'metal#6fa38e';
const Y0 = 7.35, STEP = 3.28, FL = Array.from({ length: 6 }, (_, i) => Y0 + i * STEP);
type Kind = Hole['kind'];
/** one shop: from axis to axis, what it sells, the name on the bronze, its colour */
type Shop = [number, number, Kind, string, Mat?];

/** raised frame round a pane with a ribbed plate under it */
const pane1 = (q: Part, x: number, y: number): void => stamp(q, 'oph pane', x, y, 0, (p) => { for (const s of [-1, 1]) p.box(F, s * 0.96 - 0.08, s * 0.96 + 0.08, 0.3, 2.8, 0, 0.11); p.box(F, -1.04, 1.04, 2.78, 2.92, 0, 0.13, true); p.box(F, -1.04, 1.04, 0.86, 0.96, 0, 0.13, true); p.box(F, -1.04, 1.04, 0.22, 0.32, 0, 0.11, true); p.detail(0.06, () => { for (let v = -0.8; v < 0.85; v += 0.16) p.box(F, v - 0.045, v + 0.045, 0.32, 0.86, 0, 0.05); }); });
/** frame of a French window with its rail; `deck`: with a balcony */
const pane2 = (q: Part, x: number, y: number, deck: boolean): void => stamp(q, `oph rail${deck ? 1 : 0}`, x, y, 0, (p) => {
  for (const s of [-1, 1]) p.box(F, s * 0.8 - 0.08, s * 0.8 + 0.08, 0.12, 2.8, 0, 0.11); p.box(F, -0.88, 0.88, 2.78, 2.92, 0, 0.13, true);
  const o = deck ? 0.85 : 0.14, h = deck ? 1.25 : 0.72; if (deck) p.box('#c4beb2', -h, h, -0.12, 0.12, 0, o + 0.05, true); else p.box(F, -0.88, 0.88, 0.04, 0.14, 0, 0.18, true);
  const run = (a: [number, number], b: [number, number]): void => { p.on(a, b, (g, l) => { g.box(RAIL, 0, l, 1.06, 1.1, -0.025, 0.025); g.box(RAIL, 0, l, 0.2, 0.23, -0.015, 0.015); g.detail(0.05, () => { const n = Math.round(l / 0.12); for (let i = 0; i <= n; i++) { const v = (i / n) * l; g.box(RAIL, v - 0.012, v + 0.012, 0.2, 1.08, -0.01, 0.01); } }); }); }; run([-h, o], [h, o]); if (deck) { run([-h, 0], [-h, o]); run([h, o], [h, 0]); }
});
/** hash of a window: which of them have a blind or a curtain */
const dice = (i: number, r: number, s: number): number => (i * 13 + r * 7 + s * 5 + ((i * r) % 3)) % 10;
const upper = (q: Part, L: number, xs: number[], french: [number, number], seed: number): void => {
  for (const [r, y] of FL.entries()) for (const [i, x] of xs.entries()) {
    const f = i >= french[0] && i <= french[1], w = f ? 0.72 : 0.87, lo = y + (f ? 0.12 : 0.96), hi = y + 2.78, k = dice(i, r, seed); if (f) pane2(q, x, y, r === 0); else pane1(q, x, y);
    if (k < 2) q.box('#bdbab1', x - w, x + w, hi - (hi - lo) * (k ? 0.45 : 0.8), hi, -0.2, -0.18); else if (k < 5) q.box('#c9c6bd', x + (k % 2 ? -w : w - 0.4), x + (k % 2 ? -w + 0.4 : w), lo, hi, -0.2, -0.18); else if (k === 5) for (const s of [-1, 1]) q.box('#c9c6bd', x + s * (w - 0.16) - 0.16, x + s * (w - 0.16) + 0.16, lo, hi, -0.2, -0.18);
    if (f) q.box(DRK, x - 0.03, x + 0.03, lo, hi, -0.15, -0.09);
  }
  // thin roof on small blocks, its edge of green copper; the storey of glass behind it
  q.box('#b9b3a6', 0, L, 27.05, 27.2, 0, 0.1, true); q.detail(0.1, () => { const n = Math.round(L / 0.95), u = L / n; for (let i = 0; i < n; i++) q.box('#b9b3a6', (i + 0.36) * u, (i + 0.64) * u, 27.2, 27.5, 0, 0.62, true); });
};
const ground0 = (q: Part, L: number, xs: number[], list: Shop[], doors: Hole[]): void => {
  const w = 1.28; q.box(M, 0, L, 6.62, 7.0, 0, 0.12, true); q.box(M2, 0, L, 7.0, 7.12, 0, 0.18, true);
  const edges = [0, ...xs.flatMap((x) => [x - w, x + w]), L]; for (let i = 0; i < edges.length; i += 2) { const [a, b] = [edges[i], edges[i + 1]]; if (b - a > 1.4) { const n = Math.max(1, Math.round((b - a) / 1.3)); for (let k = 0; k < n; k++) for (const [j, [y, z]] of [[-0.6, 1.3], [1.32, 3.1], [3.12, 4.9], [4.92, 6.62]].entries()) q.box((k + j + i) % 3 ? M : M2, a + ((b - a) * k) / n + 0.008, a + ((b - a) * (k + 1)) / n - 0.008, y, z, 0, 0.1); } else for (const [j, [y, z]] of [[-0.6, 0.9], [0.912, 2.6], [2.612, 4.6], [4.612, 6.62]].entries()) q.box((j + i) % 4 === 1 ? M2 : M, a, b, y, z, -0.3, 0.14); }
  for (const [i, x] of xs.entries()) {
    const s = list.find(([a, b]) => i >= a && i <= b), c = dice(i, 3, 1); q.box(BRZ, x - w, x + w, 3.42, 4.02, -0.22, -0.02, true); q.box(BRZ, x - w, x + w, 6.5, 6.62, -0.2, -0.06, true); if (doors.some((d) => Math.abs(d.x - x) < 0.5)) continue;
    // first floor: large panes, pale curtains behind most of them
    q.pane({ x, w: 2 * w, lo: 4.02, hi: 6.5 }, -0.18, DRK, 2, 1, 0.07); if (c < 7) for (const v of c < 3 ? [-1, 1] : [c % 2 ? -1 : 1]) q.box(c % 3 ? '#b7b6ac' : '#a3a89d', x + v * 0.62 - 0.52, x + v * 0.62 + 0.52, 4.1, 6.42, -0.3, -0.27);
    if (s && s[3]) { const [a, b, , t, col = '#d8d0bd'] = s; if (t.startsWith('VIENNA') ? (i - a) % 2 === 0 : i === Math.ceil((a + b) / 2)) letters(q, col, t, x, 3.72, 0.3, -0.018, 2.2, 0.02, false); }
  }
};
const holes0 = (xs: number[], list: Shop[], doors: Hole[], enter: number[]): Hole[] => [...xs.flatMap((x, i): Hole[] => { if (doors.some((d) => Math.abs(d.x - x) < 0.5)) return []; const s = list.find(([a, b]) => i >= a && i <= b); return [{ x, w: 2.56, lo: enter.includes(i) ? -1 : 0.35, hi: 6.5, as: enter.includes(i) ? 'glazed' : 'shop', kind: s?.[2] ?? 'bank', m: DRK, ring: 0, cols: 2, rows: 2, deep: 0.4, ...(s ? { unit: [xs[s[0]] - 1.28, xs[s[1]] + 1.28] as [number, number], seed: (s[0] * 0.17 + 0.3) % 1 } : {}) }]; }), ...doors];
const gate = (x: number): Hole => ({ x, w: 2.56, lo: -1, hi: 6.5, as: 'glazed', kind: 'bank', m: BRZ, ring: 0, cols: 2, rows: 2, deep: 0.9 });
const side = (edges: number[], L: number, xs: number[], french: [number, number], list: Shop[], enter: number[], gates: number[], more?: (q: Part, L: number) => void): Side => { const doors = gates.map((i) => gate(xs[i])); return { edges, L, x: xs, holes: holes0(xs, list, doors, enter), rows: Object.fromEntries(FL.map((_, r) => [r + 1, { bays: Object.fromEntries(xs.flatMap((_, i) => (i >= french[0] && i <= french[1] ? [[i, { w: 1.44, lo: FL[r] + 0.12, sash: [2, 1] as [number, number] }]] : []))) }])), draw: (q, l) => { upper(q, l, xs, french, edges[0]); ground0(q, l, xs, list, doors); more?.(q, l); } }; };
const XL = even(2.05, 92.31, 28), XE = XL, XO = even(5.75, 41.6, 12), NONE: [number, number] = [-2, -1];
/** flag over a shop, white with a stripe */
const pennant = (q: Part, x: number, a: Mat, b: Mat): void => { q.limb('metal#c9c6bd', [x, 4.1, 0.1], [x, 6.3, 1.5], 0.025, 0.02, 5); q.on([x, 0.55], [x, 1.35], (p, l) => { p.box(a, 0, l * 0.5, 4.4, 5.75, -0.01, 0.01); p.box(b, l * 0.5, l, 4.55, 5.95, -0.01, 0.01); }); };
export const Hof = house({
  key: 'oph', house: 'r11155', photos: ['kartaview:2475656745', 'kartaview:2075307833', 'kartaview:2075312569', 'kartaview:2215831721', 'kartaview:2475379497', 'kartaview:2078825577', 'kartaview:2475378073', 'kartaview:2215834313'], top: 27.75, foot: 7.1, wall: W, trim: F, rough: W, base: M, sashes: DRK, ground: { foot: [0.2, 0.03, M2] },
  sides: [
    side([0, 9], 94.36, XE, NONE, [[0, 5, 'bank', '']], [], [2, 13, 21]),
    side([8, 7], 47.08, XO, [3, 8], [[0, 2, 'tech', ''], [3, 6, 'gift', 'Swapfiets', '#7fb6cf'], [7, 9, 'fastfood', ''], [10, 11, 'cafe', "L'Opera", '#d8b26a']], [4, 10], []),
    side([6, 5, 4, 3], 94.36, XL, NONE, [[2, 4, 'cafe', "L'Opera", '#d8b26a'], [9, 13, 'supermarket', 'BILLA', '#d9c23c'], [15, 17, 'tech', '1. Phone Store'], [21, 21, 'fastfood', 'KENT', '#c8433c'], [22, 23, 'fastfood', 'SUBWAY', '#d9b53c'], [24, 27, 'food', 'la Stella Bianca']], [3, 11, 16, 21, 23, 25], [7, 20], (q, L) => { for (const [i, a, b] of [[24, '#4f7a55', '#b04a42'], [25, '#c9c6bd', '#b04a42'], [26, '#c9c6bd', '#3f5f8f']] as Array<[number, Mat, Mat]>) pennant(q, XL[i] + 1.67, a, b); letters(q, '#4a463e', 'OPERNRINGHOF', L - 11, 27.63, 0.42, 0.98, 9, 0.04, false); }),
    side([2, 1], 47.08, XO, [3, 8], [[0, 1, 'cafe', 'la Stella Wien'], [2, 8, 'gift', 'VIENNA SIGHTSEEING', '#c9b98f'], [9, 11, 'gift', '']], [0, 3, 9], [5]),
  ],
  rows: plainRow(FL.map((y): [number, number, number, number] => [y - 0.25, y + STEP - 0.25, y + 0.96, y + 2.78]), { w: 1.76, frame: 0, sash: [1, 1], sill: false, face: 'joints', course: 0.82, len: 1.7, deep: 0.005 }, [{}, {}, {}, {}, {}, { y: [FL[5] - 0.25, 27.75] }]),
  members: [{ is: 'cornice', y: [27.5, 27.78], d: 0.95, under: 'none' }, { is: 'belt', y: [27.75, 28.0], d: 0.5, m: COP }],
});
