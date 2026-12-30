import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { oriel } from './bayKit';
import { letters } from './herrengassePieces';
import { plainRow, stucco } from './krugerPieces';
import { archway, DARK, drum, field, OAK, scrolls, shell, trellis, WHITE } from './ringPieces';
import { eaves, even, house, type Side } from './viertelKit';

/** Stubenring 2, 12, 20 and 22, after photographs of Commons and KartaView. */

// ---------------------------------------------------------------- no. 2 (Julius-Raab-Platz 3, Wiesingerstraße 10): cream and smooth, five plain rows, white dormers with round gables in a roof of zinc

const MILK2: Mat = '#d7d0c1', MILK2b: Mat = '#ded8cb', R2 = even(1.7, 28.2, 9), W2 = even(1.7, 27.7, 9), J2 = [2.1, 5.25, 7.05, 10.0];
/** dormer with a round gable and one large window */
const dormer2 = (q: Part, x: number): void => { const S = MILK2b; q.box(S, x - 1.75, x + 1.75, 24.9, 27.2, -2.4, -0.1, true); q.arc(S, x, 27.1, 0, 1.45, -2.4, -0.1, 0, Math.PI, 14); q.arc(S, x, 27.1, 1.42, 1.62, -2.4, 0.04, 0, Math.PI, 14); for (const s of [-1, 1]) q.box(S, x + s * 1.6 - 0.2, x + s * 1.6 + 0.2, 27.1, 27.3, -2.4, 0.04, true); q.pane({ x, w: 1.9, lo: 25.2, hi: 27.6, arch: true }, -0.07, 'sash#5a6468', 3, 3, 0.06); };
const roof2 = (q: Part, L: number, at: number[]): void => { eaves(q, L, 24.92, 0.55, 0.2, -0.5, 'metal#858b8b'); for (const x of at) dormer2(q, x); };
const iron2 = (q: Part, a: number, b: number, y: number): void => { q.box(MILK2b, a, b, y - 0.18, y, 0, 1.0, true); for (const x of [a + 0.3, b - 0.3]) bracket(q, MILK2b, x, y - 0.75, y - 0.18, 0, 0.75, 0.24); trellis(q, a + 0.04, b - 0.04, y, 0.95, 0.94); for (const x of [a + 0.04, b - 0.04]) for (let k = 0; k < 7; k++) q.box('metal#33373a', x - 0.012, x + 0.012, y, y + 0.95, 0.1 + k * 0.13, 0.125 + k * 0.13); };
const cut2 = (e: number, L: number): Side => ({ edges: [e], L, x: [], draw: (q, l) => { drum(q, { c: l / 2, half: l / 2, sag: 0.24, n: 5, y0: 4.35, y1: 24.0, floors: [], wall: MILK2, trim: MILK2b, sash: WHITE, glass: {} }); eaves(q, l, 24.92, 0.55, 0.2, -0.5, 'metal#858b8b'); } });
export const St2 = house({
  key: 'st2', house: 'context-2967', photos: ['commons:Wien 01 Julius-Raab-Platz a.jpg'],
  top: 24.85, foot: 4.3, wall: MILK2, trim: MILK2b, rough: MILK2, base: MILK2, sashes: 'sash#6d7376', ground: { course: 0.62, len: 60, deep: 0.02, from: 0.6, to: 4.0, foot: [0.6, 0.06, '#a8a398'] },
  sides: [
    { edges: [19], L: 29.93, x: R2, names: [[2.6, 'ANKER', 'cafe'], [15.0, 'PIANO NOBILE', 'hotel'], [27.6, 'URANIA APOTHEKE', 'pharmacy']], bays: [{ x: 2.6, w: 3.4, hi: 3.5, lo: 0.3, kind: 'cafe', n: 3, doors: [1], m: DARK }, { x: 27.6, w: 3.6, hi: 3.5, lo: 0.3, kind: 'pharmacy', n: 3, doors: [2], m: DARK }], holes: [{ x: R2[4], w: 2.2, lo: -1, hi: 3.5, as: 'glazed', kind: 'hotel', m: DARK, ring: 0.14 }, ...[2, 3, 5, 6].map((i) => ({ x: R2[i], w: 1.5, lo: 0.9, hi: 3.4, as: 'sash' as const, m: DARK, ring: 0.1 }))], draw: (q, L) => { roof2(q, L, [6.6, 23.2]); iron2(q, R2[3] - 0.9, R2[5] + 0.9, 8.75); iron2(q, R2[4] - 1.2, R2[4] + 1.2, 12.65); iron2(q, R2[3] - 0.9, R2[5] + 0.9, 17.1); } },
    cut2(20, 1.29),
    { edges: [21], L: 12.0, x: J2, names: [], bays: [{ x: 6.15, w: 3.4, hi: 3.5, lo: 0.3, kind: 'pharmacy', n: 3, doors: [1], m: DARK }], holes: [2.1, 10.0].map((x) => ({ x, w: 1.8, lo: 0.5, hi: 3.4, as: 'shop' as const, kind: 'pharmacy' as const, m: DARK, ring: 0.1 })), draw: (q, L) => roof2(q, L, [6.15]) },
    cut2(22, 1.16),
    { edges: [0, 1], L: 29.42, x: W2, holes: W2.map((x, i) => (i === 4 ? { x, w: 1.9, lo: -1, hi: 3.5, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0.18 } : { x, w: 1.5, lo: 0.9, hi: 3.4, as: 'sash' as const, m: DARK, ring: 0.1 })), draw: (q, L) => { roof2(q, L, [7.0, 22.4]); iron2(q, W2[7] - 1.1, W2[7] + 1.1, 12.65); iron2(q, W2[7] - 1.1, W2[7] + 1.1, 17.1); } },
  ],
  rows: plainRow([[4.3, 7.8, 5.0, 6.9], [7.8, 11.75, 8.8, 10.95], [11.75, 16.1, 12.75, 14.9], [16.1, 20.25, 17.15, 19.25], [20.25, 24.85, 21.25, 23.15]], { w: 1.15, frame: 0.08, sash: [2, 2], sill: true, face: 'joints', course: 1.05, len: 60, deep: 0.015 }, [{}, {}, {}, {}, { frame: 0.12 }]),
  members: [{ is: 'cornice', y: [4.05, 4.35], d: 0.2, under: 'none' }, { is: 'belt', y: [7.7, 7.9], d: 0.1 }, { is: 'belt', y: [20.3, 20.5], d: 0.12 }, { is: 'cornice', y: [24.0, 24.92], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- no. 12 (Rosenbursenstraße 5 and 7, Biberstraße 14): 1930s, off-white, joints on one storey, slabs over the windows, rounded corner with hanging cloths

const OFF: Mat = '#d9d5ca', OFF2: Mat = '#e0dcd3', X12 = [1.6, 6.6, 9.55, 12.5, 15.45, 18.4, 21.35, 24.3], RB = even(1.7, 45.8, 15), BB = even(1.8, 15.8, 5), GRILL: Mat = 'metal#8a7a58', F12: Array<[number, number]> = [[4.75, 6.65], [8.65, 10.85], [12.95, 15.1], [16.85, 19.0], [20.65, 22.75], [25.0, 26.5]];
const side12 = (q: Part, L: number): void => { eaves(q, L, 28.9, 0.6, 0.25, -0.7, 'metal#7f9c8c'); q.box('metal#7f9c8c', 0, L, 28.45, 28.9, 0.5, 0.62, true); };
const low12 = (xs: number[], doors: number[]) => xs.map((x) => (doors.includes(x) ? { x, w: 1.7, lo: -1, hi: 3.3, as: 'door' as const, m: 'sash#3f3a35' as Mat, light: 'glass' as const, ring: 0.26 } : { x, w: 1.55, lo: 0.75, hi: 3.3, as: 'shop' as const, kind: 'generic' as const, m: GRILL, ring: 0.07 }));
export const St12 = house({
  key: 'st12', house: 'context-3142', photos: ['commons:Wien 01 Stubenring a.jpg', 'commons:Wien 01 Rosenbursenstraße a.jpg'],
  top: 28.85, foot: 4.0, wall: OFF, trim: OFF2, rough: OFF, base: OFF, sashes: WHITE, ground: { foot: [0.7, 0.05, '#b9b4a8'] },
  sides: [
    { edges: [0], L: 17.64, x: BB, holes: low12(BB, [BB[2]]), draw: side12 }, { edges: [1], L: 1.99, x: [], draw: side12 },
    { edges: [2, 3], L: 47.52, x: RB, holes: low12(RB, [RB[4], RB[11]]), draw: (q, L) => { side12(q, L); for (const x of [RB[4], RB[11]]) { q.box(OFF2, x - 1.4, x + 1.4, 3.62, 3.82, 0, 0.42, true); for (const s of [-1, 1]) bracket(q, OFF2, x + s * 1.2, 3.1, 3.62, 0, 0.32, 0.22); } } },
    { edges: [4, 5, 6, 7], L: 5.87, x: [], ground: {}, draw: (q, L) => {
      const d = drum(q, { c: L / 2, half: L / 2, sag: 1.32, n: 11, y0: -0.6, y1: 28.3, floors: F12, wall: OFF, trim: OFF2, sash: WHITE, glass: { 2: 0.6, 8: 0.6 }, cols: 1, smooth: 2 });
      for (const [a, b, e] of [[-0.6, 0.7, 0.05], [7.55, 7.8, 0.16], [11.8, 12.02, 0.12], [12.12, 12.3, 0.2], [16.1, 16.24, 0.1], [23.95, 24.15, 0.14], [24.15, 24.32, 0.26], [28.05, 28.3, 0.3], [28.3, 28.6, 0.5]]) d.rim(a, b, e);
      d.rim(28.6, 28.9, 0.62, 'metal#7f9c8c'); d.each((p, l, i) => { if (i > 2 && i < 8) { p.box('#cfc8b8', 0.06, l - 0.06, 20.6, 23.2, 0, 0.03); q.detail(0.08, () => { p.ball(OFF2, [l / 2, 19.6, 0.05], [l * 0.42, 0.22, 0.09], 6); p.ball(OFF2, [0, 19.75, 0.05], [0.07, 0.35, 0.07], 5); }); } if (i === 2 || i === 8) for (const [lo, hi] of F12) p.box(OFF2, 0, l, lo - 0.12, lo, 0, 0.1, true); for (let y = 8.0; y < 11.6; y += 0.5) p.detail(0.06, () => p.box('#b7b2a6', 0, l, y, y + 0.025, 0, 0.004)); }); } },
    { edges: [8, 9], L: 26.16, x: X12, names: [], holes: low12(X12, [X12[5]]), draw: (q, L) => { side12(q, L); q.box(DARK, X12[0] - 0.8, X12[0] + 0.8, 3.72, 4.2, 0, 0.08, true); letters(q, '#e9e6dd', 'JOKA', X12[0], 3.96, 0.3, 0.09, 1.3, 0.03, false); const x = X12[5]; q.box(OFF2, x - 1.5, x + 1.5, 3.66, 3.9, 0, 0.5, true); q.box(OFF2, x - 1.35, x + 1.35, 3.42, 3.66, 0, 0.32, true); for (const s of [-1, 1]) q.box(OFF2, x + s * 1.18 - 0.17, x + s * 1.18 + 0.17, -0.6, 3.42, 0, 0.16, true); for (const [i, v] of X12.entries()) if (i === 0) for (const y of [12.95, 16.85, 20.65]) for (let k = 0; k < 7; k++) q.box(OFF2, v + 0.9, v + 1.9 - (k % 2) * 0.25, y + k * 0.34, y + k * 0.34 + 0.28, 0, 0.05); } },
  ],
  rows: plainRow([[4.0, 7.65, ...F12[0]], [7.65, 11.9, ...F12[1]], [11.9, 16.1, ...F12[2]], [16.1, 20.1, ...F12[3]], [20.1, 24.1, ...F12[4]], [24.1, 28.85, ...F12[5]]] as Array<[number, number, number, number]>, { w: 1.3, frame: 0.07, sash: [2, 2], sill: true }, [{}, { face: 'joints', course: 0.52, len: 60, deep: 0.03 }, { head: 'slab', frieze: 0.22, out: 0.26 }, { head: 'slab', frieze: 0.22, out: 0.26 }, {}, { w: 1.25 }]),
  members: [{ is: 'cornice', y: [7.5, 7.82], d: 0.2, under: 'none' }, { is: 'belt', y: [11.75, 11.95], d: 0.1 }, { is: 'belt', y: [12.1, 12.3], d: 0.18 }, { is: 'cornice', y: [23.9, 24.32], d: 0.3, under: 'none' }, { is: 'cornice', y: [28.0, 28.88], d: 0.5, under: 'none' }],
});

// ---------------------------------------------------------------- no. 20 (Falkestraße 8): cream; bows with great keystones and shells in Falkestraße, plain to the Ring, rounded corner

const WHEY: Mat = '#d3ccbb', WHEY2: Mat = '#dbd5c7', X20 = even(1.9, 27.7, 9), F20 = [2.0, 5.1, 7.75, 10.4, 13.05, 15.7], FL20: Array<[number, number]> = [[7.15, 9.75], [12.35, 14.55], [16.95, 18.8], [20.95, 22.4]];
const top20 = (q: Part, L: number): void => { eaves(q, L, 24.75, 0.6, 0.35, -0.7, 'metal#868b87'); };
export const St20 = house({
  key: 'st20', house: 'context-3064', photos: ['commons:Falkestr8.jpg', 'commons:Falkestraße 02.JPG'],
  top: 24.6, foot: 5.95, wall: WHEY, trim: WHEY2, rough: WHEY, base: WHEY, sashes: WHITE, ground: { course: 0.52, len: 60, deep: 0.03, from: 0.7, to: 5.6, foot: [0.7, 0.06, '#aaa598'] },
  sides: [
    { edges: [4], L: 29.55, x: X20, names: [[4.0, 'SALON AM RING', 'art'], [25.4, 'KLEINOD AM RING', 'restaurant']], bays: [{ x: 4.0, w: 4.4, hi: 3.7, lo: 0.3, kind: 'art', n: 4, doors: [1], m: DARK }, { x: 18.6, w: 4.2, hi: 3.7, lo: 0.3, kind: 'restaurant', n: 4, m: DARK }, { x: 25.4, w: 4.8, hi: 3.7, lo: 0.3, kind: 'restaurant', n: 4, doors: [2], m: DARK }], holes: [{ x: 9.9, w: 2.0, lo: -1, hi: 3.9, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2 }, { x: 14.0, w: 1.4, lo: 0.9, hi: 3.7, as: 'sash', m: DARK, ring: 0.1 }], draw: (q, L) => { top20(q, L); } },
    { edges: [5, 6, 7], L: 2.87, x: [], draw: (q, L) => { const d = drum(q, { c: L / 2, half: L / 2, sag: 1.28, n: 5, y0: -0.6, y1: 24.0, floors: [[0.7, 3.6], ...FL20], wall: WHEY, trim: WHEY2, sash: WHITE, glass: { 2: 0.84 }, rows: 2, smooth: 4 }); for (const [a, b, e] of [[-0.6, 0.7, 0.06], [5.8, 6.1, 0.22], [11.6, 11.8, 0.12], [20.3, 20.5, 0.18], [23.5, 23.9, 0.3], [23.9, 24.35, 0.5], [24.35, 24.72, 0.62]]) d.rim(a, b, e); } },
    { edges: [8], L: 17.35, x: F20, names: [], holes: F20.map((x, i) => (i === 3 ? { x: 9.6, w: 1.9, lo: -1, hi: 3.9, arch: true, as: 'door' as const, m: OAK, light: 'glass' as const, ring: 0.2 } : { x: i === 2 ? 7.3 : i === 4 ? 12.6 : x, w: 1.35, lo: 2.3, hi: 4.5, as: 'sash' as const, m: WHITE, ring: 0.05, wedge: 0 })),
      draw: (q, L) => {
        const S = WHEY2; top20(q, L); for (const x of F20.slice(1)) {
          for (let k = 0; k < 3; k++) q.balustrade(S, x - 0.5, x + 0.5, 6.35, 0.62, 0.02, 0.26, 0.16); shell(q, S, x, 10.75, 1.05, 0.34, 0.46, 0.15); for (const s of [-1, 1]) { q.box(S, x + s * 0.82 - 0.2, x + s * 0.82 + 0.2, 9.95, 10.75, 0, 0.22, true); q.box(S, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, 12.35, 15.2, 0, 0.09); q.box(S, x + s * 0.8 - 0.13, x + s * 0.8 + 0.13, 15.05, 15.45, 0, 0.18, true); } q.prism(S, [[x - 0.22, 9.85], [x + 0.22, 9.85], [x + 0.4, 10.85], [x - 0.4, 10.85]], 0, 0.36);
          q.box(S, x - 0.95, x + 0.95, 15.45, 15.55, 0, 0.3, true); shell(q, S, x, 15.55, 1.0, 0.3, 0.36, 0.13); q.detail(0.1, () => { for (let k = -3; k <= 3; k++) q.limb(S, [x, 15.02, 0.08], [x + Math.sin(k * 0.42) * 0.46, 15.02 + Math.cos(k * 0.42) * 0.46, 0.05], 0.03, 0.07, 5); }); q.box(S, x - 0.8, x + 0.8, 19.5, 19.68, 0, 0.26, true); q.detail(0.1, () => { stucco(q, S, x, 19.2, 0.5); for (const s of [-1, 1]) q.box(S, x + s * 0.68 - 0.06, x + s * 0.68 + 0.06, 21.0, 21.6, 0, 0.07); });
        }
        for (const [y0, y1] of [[6.2, 11.4], [11.9, 20.2]]) for (let y = y0; y < y1 - 0.4; y += 0.52) q.box(S, L - 0.75, L, y, y + 0.46, 0, 0.05);
      } },
  ],
  rows: plainRow([[5.95, 11.6, ...FL20[0]], [11.6, 16.35, ...FL20[1]], [16.35, 20.35, ...FL20[2]], [20.35, 24.6, ...FL20[3]]] as Array<[number, number, number, number]>, { w: 1.2, frame: 0.1, sash: [2, 2], sill: true }, [{ face: 'joints', course: 0.52, len: 60, deep: 0.02 }]),
  members: [{ is: 'cornice', y: [5.7, 6.15], d: 0.26, under: 'none' }, { is: 'belt', y: [11.55, 11.8], d: 0.14 }, { is: 'belt', y: [20.25, 20.5], d: 0.16 }, { is: 'cornice', y: [23.45, 24.72], d: 0.62, under: 'blocks' }],
});

// ---------------------------------------------------------------- no. 22: white, two bay windows over two storeys, balcony of dark stone on six scrolls, iron balcony above, gables over the ends

const SNOW: Mat = '#d6d6d2', SNOW2: Mat = '#dededa', X22 = [1.45, 5.0, 9.35, 11.45, 13.5, 15.55, 17.6, 21.95, 25.5], DUSK: Mat = '#8e8a84';
export const St22 = house({
  key: 'st22', house: 'context-3068', photos: ['commons:Stubenring22.JPG', 'commons:Stubenring2.JPG'],
  top: 24.8, foot: 3.75, wall: SNOW, trim: SNOW2, rough: SNOW, base: SNOW, sashes: WHITE, ground: { foot: [0.5, 0.05, '#a5a5a1'] },
  sides: [{
    edges: [8, 9], L: 26.96, x: X22, names: [[3.4, '1ST CHOICE FRISEUR', 'hair'], [10.2, 'RING MOBILE', 'tech'], [17.4, 'WOHNKRAFT', 'home'], [23.6, 'SOLO', 'beauty']],
    bays: [{ x: 3.4, w: 4.6, hi: 3.35, lo: 0.25, kind: 'hair', n: 4, doors: [2], m: DARK }, { x: 9.8, w: 3.4, hi: 3.35, lo: 0.25, kind: 'tech', n: 3, doors: [0], m: DARK }, { x: 17.6, w: 4.2, hi: 3.35, lo: 0.25, kind: 'home', n: 3, doors: [2], m: DARK }, { x: 23.7, w: 4.6, hi: 3.35, lo: 0.25, kind: 'beauty', n: 4, doors: [1], m: DARK }], holes: [{ x: 13.5, w: 1.9, lo: -1, hi: 3.35, as: 'door', m: OAK, light: 'glass', ring: 0.12 }],
    rows: { 1: { at: [3.3, 10.05, 13.5, 16.95, 23.65].map((v) => v / 26.96), bays: { 0: { w: 2.5, arch: true, sash: [3, 3], lo: 4.2, hi: 7.0 }, 4: { w: 2.5, arch: true, sash: [3, 3], lo: 4.2, hi: 7.0 } } }, 2: { at: [1.45, 9.35, 11.45, 13.5, 15.55, 17.6, 25.5].map((v) => v / 26.96) }, 3: { at: [1.45, 9.35, 11.45, 13.5, 15.55, 17.6, 25.5].map((v) => v / 26.96), bays: { 0: { head: 'none' }, 6: { head: 'none' } } }, 4: { bays: { 1: { w: 2.3, parts: 2, post: 0.16, sash: undefined }, 7: { w: 2.3, parts: 2, post: 0.16, sash: undefined } } }, 5: { at: [1.45, 3.75, 5.0, 6.25, 9.35, 11.45, 13.5, 15.55, 17.6, 20.7, 21.95, 23.2, 25.5].map((v) => v / 26.96), bays: Object.fromEntries([1, 2, 3, 9, 10, 11].map((k) => [k, { w: 0.68 }])) } },
    draw: (q, L) => {
      const S = SNOW2; eaves(q, L, 23.6, 0.7, 0.2, -0.4, 'metal#8d9293'); q.box(SNOW, 0, L, 23.75, 24.85, -0.3, 0.02);
      for (const x of [3.3, 23.65]) { archway(q, S, x, 2.5, 7.0, { rim: 0.24, d: 0.09, key: 0.3 }); trellis(q, x - 1.2, x + 1.2, 4.25, 0.9, 0.18); }
      // the two bays
      for (const x of [5.0, 21.95]) { oriel(q, { c: x, half: 1.3, out: 1.05, slant: 0.75, y0: 7.55, y1: 15.2, floors: [[8.55, 10.75], [12.35, 14.35]], wall: SNOW, trim: S, sash: WHITE, w: 1.7, side: 0.6, ledges: true }); field(q, S, x - 1.8, x + 1.8, 15.35, 15.7, 0.06); q.detail(0.1, () => stucco(q, S, x, 11.0, 0.8)); }
      // balcony of stone on six scrolls, its posts darkened by rain
      const [a, b] = [7.95, 19.05]; q.box(S, a, b, 7.45, 7.65, 0, 1.25, true); q.box(S, a + 0.05, b - 0.05, 7.3, 7.45, 0, 1.12, true); for (const x of [a + 0.4, 9.95, 12.15, 14.85, 17.05, b - 0.4]) bracket(q, S, x, 6.45, 7.3, 0, 1.0, 0.44); const posts = [a + 0.18, 11.0, 13.5 + 2.4, b - 0.18]; for (const x of posts) q.box(DUSK, x - 0.18, x + 0.18, 7.65, 8.55, 0.85, 1.22, true); for (let k = 0; k < 3; k++) q.balustrade(DUSK, posts[k] + 0.2, posts[k + 1] - 0.2, 7.65, 0.82, 1.03, 0.25, 0.2); for (const s of [a + 0.12, b - 0.12]) q.box(DUSK, s - 0.1, s + 0.1, 7.65, 8.5, 0, 0.9, true);
      // iron balcony over it
      q.box(S, 9.85, 17.15, 11.65, 11.85, 0, 1.05, true); for (const x of [10.2, 16.8]) bracket(q, S, x, 10.75, 11.65, 0, 0.85, 0.3); trellis(q, 9.9, 17.1, 11.85, 1.0, 1.0); q.detail(0.08, () => { for (let k = 0; k < 9; k++) { const x = 10.3 + k * 0.8; q.ball(k % 3 ? '#4f6b3e' : '#93404a', [x, 12.75, 1.05], [0.3, 0.16, 0.14], 6); } });
      for (const x of [9.35, 11.45, 13.5, 15.55, 17.6]) { for (const s of [-1, 1]) bracket(q, S, x + s * 0.3, 10.95, 11.5, 0, 0.2, 0.18); }
      for (let k = 0; k < 7; k++) { const x = [2.9, 7.4, 8.3, 18.6, 19.5, 24.0, 26.6][k]; q.detail(0.1, () => q.box(S, x - 0.18, x + 0.18, 15.9, 18.6, 0, 0.06)); }
      // gables over the ends, with triglyphs hanging under them
      for (const x of [5.0, 21.95]) { q.box(SNOW, x - 2.3, x + 2.3, 23.6, 24.6, -1.4, 0.16, true); for (const s of [-1, 1]) bracket(q, S, x + s * 2.0, 22.4, 23.9, 0, 0.6, 0.42); q.prism(S, [[x - 2.7, 24.6], [x + 2.7, 24.6], [x, 25.75]], -1.4, 0.62); q.prism(SNOW, [[x - 2.0, 24.72], [x + 2.0, 24.72], [x, 25.5]], 0.5, 0.63); q.quad('metal#8d9293', [x - 2.8, 24.62, 0.7], [x, 25.86, 0.7], [x, 25.86, -1.5], [x - 2.8, 24.62, -1.5]); q.quad('metal#8d9293', [x, 25.86, 0.7], [x + 2.8, 24.62, 0.7], [x + 2.8, 24.62, -1.5], [x, 25.86, -1.5]); }
      scrolls(q, S, 0.2, 2.4, 15.55, 0.3);
    },
  }],
  rows: plainRow([[3.75, 7.7, 4.35, 6.35], [7.7, 11.5, 8.35, 10.6], [11.5, 15.8, 12.2, 14.35], [15.8, 19.5, 16.35, 18.3], [19.5, 24.8, 21.0, 22.0]], { w: 1.2, frame: 0.06, sash: [2, 2], sill: true }, [{ w: 2.3, parts: 2, post: 0.22, sash: undefined, frame: 0.12, face: 'joints', course: 0.5, len: 1.6, deep: 0.03 }, { face: 'joints', course: 0.42, len: 60, deep: 0.03, frame: 0.04 }, { head: 'gable', frieze: 0.24, rise: 0.36, out: 0.3 }, { head: 'slab', frieze: 0.1, out: 0.14 }, { w: 1.1, arch: false }]),
  members: [{ is: 'belt', y: [3.65, 3.85], d: 0.16 }, { is: 'belt', y: [11.35, 11.6], d: 0.14 }, { is: 'cornice', y: [19.4, 20.35], d: 0.62, under: 'teeth' }, { is: 'cornice', y: [22.75, 23.6], d: 0.7, under: 'none' }],
});
