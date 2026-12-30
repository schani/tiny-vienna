import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { cartouche } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { PartOf, archway, DARK, field, OAK, pil, quoin, scrolls, shell, swagged, terrace, trellis } from './ringPieces';
import { eaves, even, house, type Side } from './viertelKit';

/** Parkring 2 at Dr.-Karl-Lueger-Platz and Parkring 10 at Liebenberggasse, after photographs of Commons. */

// ---------------------------------------------------------------- Parkring 2 (Dr.-Karl-Lueger-Platz 1): sand-coloured, ends and corner with twin windows and balconies on scrolls, bows over the second floor, balustrade on the roof

const DUNE: Mat = '#c5baa5', DUNE2: Mat = '#cfc5b2', PALE2: Mat = '#d3cfc6', GREY: Mat = 'sash#4b5052';
const X2 = [2.45, ...even(7.1, 31.0, 9), 35.6], D2 = [...even(1.75, 18.55, 7), 22.95];
/** pav: numbers of the axes with twin windows and a balcony; deep: how far these stretches stand out */
const upper2 = (q: Part, L: number, xs: number[], pav: number[], deep: number, balcony: [number, number] | null, high?: number): void => {
  for (const [i, x] of xs.entries()) {
    const twin = pav.includes(i), e = new PartOf(q, twin ? deep : 0), p = e.q, S = DUNE2, h = twin ? 1.12 : 0.62;
    if (twin) { terrace(p, S, x - 1.75, x + 1.75, 5.95, 1.15, [x - 1.35, x + 1.35], { drop: 1.15, w: 0.46, h: 0.9 }); for (const s of [-1, 1]) { q.detail(0.1, () => stucco(p, S, x + s * 1.35, 4.72, 0.3)); } }
    else if (!balcony || x < balcony[0] || x > balcony[1]) { p.balustrade(S, x - 0.62, x + 0.62, 5.98, 0.72, 0.12, 0.22, 0.18); for (const s of [-1, 1]) p.box(S, x + s * 0.85 - 0.2, x + s * 0.85 + 0.2, 5.95, 6.8, 0, 0.24, true); p.box(S, x - 1.08, x + 1.08, 6.76, 6.88, 0, 0.3, true); }
    // first floor: slender pilasters with a slab, second: carved strips, bow on consoles, panel of tendrils below
    for (const s of [-1, 1]) { pil(p, S, x + s * (h + 0.24), 0.22, 6.9, 9.95, 0.08, { leafy: true }); pil(p, S, x + s * (h + 0.26), 0.28, 12.1, 14.75, 0.1, {}); q.detail(0.1, () => scrolls(p, S, x + s * (h + 0.26) - 0.12, x + s * (h + 0.26) + 0.12, 13.6, 0.5, 0.1)); bracket(p, S, x + s * (h + 0.26), 14.75, 15.35, 0, 0.34, 0.24); bracket(p, S, x + s * (h + 0.22), 19.3, 19.8, 0, 0.26, 0.18); }
    p.box(S, x - h - 0.42, x + h + 0.42, 9.95, 10.12, 0, 0.18, true); p.box(S, x - h - 0.36, x + h + 0.36, 10.12, 10.5, 0, 0.08); q.detail(0.1, () => stucco(p, S, x, 10.3, h * 1.2)); p.box(S, x - h - 0.52, x + h + 0.52, 10.5, 10.68, 0, 0.32, true);
    field(p, S, x - h - 0.1, x + h + 0.1, 11.25, 11.95, 0.05, 0.08); scrolls(p, S, x - h, x + h, 11.6, 0.42); q.detail(0.1, () => stucco(p, S, x, 15.05, h * 1.3)); p.box(S, x - h - 0.62, x + h + 0.62, 15.35, 15.5, 0, 0.44, true); shell(p, S, x, 15.5, h + 0.76, 0.36, 0.55, 0.14);
    p.box(S, x - h - 0.35, x + h + 0.35, 19.4, 19.72, 0, 0.08); p.box(S, x - h - 0.45, x + h + 0.45, 19.8, 19.96, 0, 0.32, true); q.detail(0.1, () => { for (let k = -1; k <= 1; k++) p.box(S, x + k * h * 0.7 - 0.2, x + k * h * 0.7 + 0.2, 16.6, 16.95, 0, 0.05); });
    for (const s of [-1, 1]) pil(p, S, x + s * (h + 0.3), 0.26, 21.3, 23.8, 0.07, {}); q.detail(0.1, () => { swagged(p, S, x - 0.75, 1.1, 24.6, 0.22, 0.06); swagged(p, S, x + 0.75, 1.1, 24.6, 0.22, 0.06); }); e.done();
  }
  if (balcony) { const [a, b] = balcony; if (high) terrace(q, DUNE2, a, b, high, 1.1, [a + 0.35, b - 0.35], { drop: 0.95, w: 0.4, h: 0.88 }); else terrace(q, DUNE2, a, b, 5.95, 1.1, [a + 0.4, (a * 2 + b) / 3, (a + b * 2) / 3, b - 0.4], { drop: 1.05, w: 0.42, h: 0.88 }); }
  eaves(q, L, 26.42, 0.8, 0.12, -0.7, 'metal#8b8f8c');
  const n = Math.max(1, Math.round(L / 3)), w = L / n; for (let k = 0; k < n; k++) q.balustrade(DUNE2, k * w + 0.28, (k + 1) * w - 0.28, 26.5, 0.85, 0.1, 0.26, 0.22); for (let k = 0; k <= n; k++) q.box(DUNE2, Math.max(0, k * w - 0.28), Math.min(L, k * w + 0.28), 26.45, 27.5, -0.2, 0.2, true);
};
const twin2 = (ks: number[]): Side['rows'] => Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: Object.fromEntries(ks.map((k) => [k, { w: 2.1, parts: 2, post: 0.22, sash: undefined }])) }]));
const bank = (x: number, w = 1.35) => ({ x, w, lo: 1.05, hi: 3.7, as: 'glazed' as const, kind: 'bank' as const, m: DARK, ring: 0.1 });
const lamp = (q: Part, x: number): void => archway(q, PALE2, x, 1.9, 4.45, { rim: 0.22, d: 0.08, key: 0.3 });
export const P2 = house({
  key: 'pk2', house: 'context-2868', reveal: 0.2, photos: ['commons:Parkring2.jpg', 'commons:Parkring 2 - 2015.jpg'],
  top: 26.4, foot: 5.75, wall: DUNE, trim: DUNE2, rough: DUNE, base: PALE2, sashes: GREY, ground: { course: 0.56, len: 1.6, deep: 0.02, from: 0.9, to: 5.0, foot: [0.9, 0.08, '#bcb8ae'] },
  sides: [
    { edges: [8, 9], L: 38.08, x: X2, fore: [[0, 4.9, 0.3], [33.2, 38.08, 0.3]], rows: twin2([0, 10]), names: [[8.2, 'Sturm', 'fashion'], [37.0, 'SPAR', 'supermarket']],
      bays: [{ x: 8.4, w: 3.6, hi: 3.7, lo: 0.3, kind: 'fashion', n: 3, doors: [1], m: DARK }], holes: [{ x: 2.45, w: 1.9, lo: 0.4, hi: 4.45, arch: true, as: 'shop', kind: 'generic', m: DARK, ring: 0 }, ...X2.slice(3, 10).filter((_, i) => i !== 2).map((x) => bank(x)), { x: X2[5], w: 1.9, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2 }, { x: 35.6, w: 1.9, lo: -1, hi: 4.45, arch: true, as: 'glazed', kind: 'supermarket', m: DARK, ring: 0 }],
      draw: (q, L) => { upper2(q, L, X2, [0, 10], 0.3, [X2[5] - 1.4, X2[5] + 1.4], 11.1); const e = new PartOf(q, 0.3); lamp(e.q, 2.45); lamp(e.q, 35.6); e.done(); } },
    { edges: [10], L: 4.02, x: [2.01], rows: twin2([0]), holes: [{ x: 2.01, w: 1.9, lo: -1, hi: 4.45, arch: true, as: 'glazed', kind: 'supermarket', m: DARK, ring: 0 }], draw: (q, L) => { upper2(q, L, [2.01], [0], 0, null); lamp(q, 2.01); } },
    { edges: [11], L: 5.32, x: [2.55], rows: twin2([0]), holes: [{ x: 2.55, w: 1.9, lo: 0.4, hi: 4.45, arch: true, as: 'shop', kind: 'supermarket', m: DARK, ring: 0 }], draw: (q, L) => { upper2(q, L, [2.55], [0], 0, null); lamp(q, 2.55); } },
    { edges: [12, 13], L: 25.55, x: D2, fore: [[20.45, 25.55, 0.25]], rows: twin2([7]), holes: [...D2.slice(0, 7).filter((_, i) => i !== 3).map((x) => bank(x)), { x: D2[3], w: 1.9, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2 }, { x: 22.95, w: 1.9, lo: 0.4, hi: 4.45, arch: true, as: 'shop', kind: 'generic', m: DARK, ring: 0 }],
      draw: (q, L) => { upper2(q, L, D2, [7], 0.25, [D2[2] - 1.15, D2[4] + 1.15]); const e = new PartOf(q, 0.25); lamp(e.q, 22.95); e.done(); } },
  ],
  rows: plainRow([[5.75, 11.0, 6.95, 9.8], [11.0, 16.4, 12.1, 14.65], [16.4, 20.85, 17.1, 19.15], [20.85, 26.4, 21.55, 23.55]], { w: 1.15, frame: 0.12, sash: [2, 2], sill: false }, [{ face: 'joints', course: 0.48, len: 1.5, deep: 0.02 }, {}, { sill: true }, { sill: true, w: 1.1 }]),
  members: [{ is: 'cornice', y: [5.3, 5.95], d: 0.34, under: 'blocks' }, { is: 'cornice', y: [10.95, 11.2], d: 0.2, under: 'none' }, { is: 'cornice', y: [20.75, 21.15], d: 0.24, under: 'teeth' }, { is: 'cornice', y: [24.95, 26.42], d: 1.0, under: 'corbels', step: 0.85 }],
});

// ---------------------------------------------------------------- Parkring 10 (Liebenberggasse 7): white, strips of blocks at the corners, bows and slabs with rocaille, an attic storey between two ledges, terrace on the roof

const CHALK10: Mat = '#d4d4d0', CHALK10b: Mat = '#dcdcd8', X10 = even(2.55, 26.15, 7), LA = [2.2, 5.8, 9.6, 13.2, 16.8], LB = [1.6, 5.2, 8.9, 12.6, 16.3, 21.2];
const upper10 = (q: Part, L: number, xs: number[]): void => {
  const S = CHALK10b; for (const x of xs) {
    for (const s of [-1, 1]) { bracket(q, S, x + s * 0.98, 9.75, 10.75, 0, 0.42, 0.28); pil(q, S, x + s * 0.98, 0.26, 7.1, 9.75, 0.07, {}); bracket(q, S, x + s * 0.92, 14.35, 15.05, 0, 0.36, 0.26); q.box(S, x + s * 0.92 - 0.1, x + s * 0.92 + 0.1, 12.2, 14.35, 0, 0.08); bracket(q, S, x + s * 0.72, 11.55, 11.95, 0, 0.2, 0.2); bracket(q, S, x + s * 0.62, 16.15, 16.5, 0, 0.16, 0.16); }
    q.detail(0.1, () => { stucco(q, S, x, 10.35, 1.0); stucco(q, S, x, 14.75, 0.95); stucco(q, S, x, 18.95, 0.4); }); cartouche(q, S, x, 10.3, 0.7, 0.04); cartouche(q, S, x, 14.7, 0.6, 0.04);
    q.box(S, x - 1.2, x + 1.2, 10.75, 10.9, 0, 0.42, true); q.box(S, x - 1.32, x + 1.32, 10.9, 11.06, 0, 0.56, true); q.box(S, x - 1.12, x + 1.12, 15.05, 15.2, 0, 0.42, true); shell(q, S, x, 15.2, 1.22, 0.38, 0.56, 0.15);
    q.arc(S, x, 18.35, 0.6, 0.78, 0, 0.08, 0.2, Math.PI - 0.2, 12); trellis(q, x - 0.58, x + 0.58, 20.35, 0.55, 0.12); q.box(S, x - 0.95, x + 0.95, 6.95, 7.1, 0, 0.18, true);
  }
  for (let v = 0.35; v < L; v += 0.42) if (!xs.some((x) => Math.abs(v - x) < 1.1)) q.detail(0.1, () => q.box(S, v - 0.11, v + 0.11, 23.55, 25.2, 0, 0.05));
  eaves(q, L, 26.62, 0.6, 0.3, -0.7, 'metal#8d9191'); q.box('metal#3a3e40', 0.1, L - 0.1, 27.5, 27.55, 0.3, 0.35); q.box('metal#3a3e40', 0.1, L - 0.1, 27.1, 27.13, 0.31, 0.34); for (let v = 0.2; v < L; v += 1.3) q.box('metal#3a3e40', v - 0.02, v + 0.02, 26.6, 27.52, 0.3, 0.34);
};
const strip10 = (q: Part, x: number, s: 1 | -1, w = 0.95): void => { quoin(q, CHALK10b, x, 6.9, 19.4, s, { w, h: 0.44, d: 0.1 }); quoin(q, CHALK10b, x, 19.9, 22.7, s, { w, h: 0.44, d: 0.1 }); };
const band10 = (x: number, w: number, kind: 'bar' | 'restaurant' | 'generic', doors: number[] = []) => ({ x, w, hi: 4.0, lo: 0.2, kind, n: Math.round(w / 1.3), doors, m: DARK });
export const P10 = house({
  key: 'pk10', house: 'context-2470', photos: ['commons:Liebenberggasse 7.JPG', 'commons:Liebenberggasse7.jpg', 'commons:Wien 01 Liebenberggasse a.jpg', 'commons:Cobdengasse 04.JPG'],
  top: 26.55, foot: 6.2, wall: CHALK10, trim: CHALK10b, rough: CHALK10, base: CHALK10, sashes: 'sash#3a3f44', ground: { course: 0.55, len: 60, deep: 0.03, from: 0.6, to: 5.3, foot: [0.6, 0.06, '#a9a9a5'] },
  sides: [
    { edges: [0], L: 28.8, x: X10, holes: X10.map((x, i) => (i === 2 ? { x, w: 2.0, lo: -1, hi: 4.3, arch: true, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0.2 } : { x, w: 1.7, lo: 0.7, hi: 4.1, arch: true, as: 'sash' as const, m: DARK, ring: 0.16 })), draw: (q, L) => { upper10(q, L, X10); strip10(q, 0, 1); strip10(q, L, -1); } },
    { edges: [1, 2], L: 18.94, x: LA, names: [[16.8, 'LORD OF S', 'restaurant']], bays: [band10(16.8, 2.8, 'restaurant', [0])], holes: LA.slice(0, 4).map((x) => ({ x, w: 1.7, lo: 0.7, hi: 4.1, arch: true, as: 'sash' as const, m: DARK, ring: 0.16 })), draw: (q, L) => { upper10(q, L, LA); strip10(q, 0, 1); strip10(q, 7.3, 1, 0.8); } },
    { edges: [4, 5], L: 23.92, x: LB, names: [[21.4, "HARRY'S BAR", 'bar']], bays: [band10(21.0, 3.6, 'bar', [1])], holes: [{ x: 5.2, w: 2.0, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, deep: 0.4 }, ...[1.6, 8.9, 12.6, 16.3].map((x) => ({ x, w: 1.7, lo: 0.7, hi: 4.1, arch: true, as: 'sash' as const, m: DARK, ring: 0.16 }))], draw: (q, L) => { upper10(q, L, LB); strip10(q, 18.35, 1, 0.8); strip10(q, L, -1); } },
    { edges: [6], L: 28.7, x: X10, bays: [band10(3.4, 4.6, 'bar'), band10(17.0, 5.2, 'generic'), band10(22.8, 4.8, 'generic', [3])], holes: [{ x: 9.6, w: 2.4, lo: -1, hi: 4.1, as: 'glazed', kind: 'hotel', m: DARK, ring: 0.1 }], names: [],
      draw: (q, L) => { upper10(q, L, X10); strip10(q, 0, 1); strip10(q, L, -1); q.box('metal#3b3e40', 6.6, L - 0.6, 4.35, 4.95, 0, 1.7, true); q.box('#d9d9d4', 6.6, L - 0.6, 4.95, 5.05, 0, 1.75, true); const [a, b] = [X10[2] - 1.5, X10[4] + 1.5]; q.box(CHALK10b, a, b, 6.5, 6.72, 0, 1.2, true); for (const x of [a + 0.4, X10[3] - 1.6, X10[3] + 1.6, b - 0.4]) bracket(q, CHALK10b, x, 5.4, 6.5, 0, 1.0, 0.34); trellis(q, a + 0.05, b - 0.05, 6.72, 1.0, 1.14); } },
  ],
  rows: plainRow([[6.2, 11.3, 7.1, 9.9], [11.3, 15.9, 12.1, 14.5], [15.9, 19.75, 16.65, 18.95], [19.75, 23.0, 20.35, 22.2], [23.0, 26.55, 23.55, 25.15]], { w: 1.3, frame: 0.14, sash: [2, 2], sill: false }, [{}, { sill: true }, { arch: true, w: 1.15, frame: 0.1, sill: true }, { w: 1.15, sill: true }, { w: 1.1, frame: 0.05 }]),
  members: [{ is: 'cornice', y: [5.35, 6.75], d: 0.42, under: 'none' }, { is: 'cornice', y: [11.3, 11.5], d: 0.14, under: 'none' }, { is: 'cornice', y: [19.4, 19.85], d: 0.26, under: 'none' }, { is: 'cornice', y: [22.75, 23.15], d: 0.24, under: 'none' }, { is: 'cornice', y: [25.45, 26.6], d: 0.85, under: 'none' }],
});
