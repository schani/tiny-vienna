import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { dormer, letters, opening, type Hole } from './herrengassePieces';
import { hem, ledge, rails, stony } from './kaerntnerPieces';
import { bay, even, house, pipe, same, shops } from './viertelKit';

/** The square before the church of the Franciscans, house by house. */

const IRON: Mat = 'iron#24272a';
/** quoins at both ends or one, long and short in turn */
export const corner = (q: Part, m: Mat, x: number, s: 1 | -1, y0: number, y1: number, w = 0.8, h = 0.5, d = 0.05): void => { const n = Math.round((y1 - y0) / h), k = (y1 - y0) / n; for (let i = 0; i < n; i++) { const e = i % 2 ? w : w * 0.72; q.box(m, s > 0 ? x : x - e, s > 0 ? x + e : x, y0 + i * k + 0.02, y0 + (i + 1) * k - 0.02, 0, d); } };
/** row of dormers over the eaves */
export const dormers = (q: Part, key: string, xs: number[], y: number, o: Parameters<typeof dormer>[1], z = -0.35): void => { for (const x of xs) stamp(q, `fr ${key}`, x, y, z, (p) => dormer(p, o)); };

// ---------------------------------------------------------------- no. 1, Orellisches Haus

const STONE1: Mat = '#b9ae9a', WHITE1: Mat = '#cfcfcb', GREEN1: Mat = 'sash#2c4038', X1 = even(1.75, 16.2, 7);
/** field under a window of the third storey: an oval frame with four small bows */
function oval(q: Part, x: number, y: number, w: number, h: number): void {
  stamp(q, 'fr oval', x, y, 0, (p) => { p.box(STONE1, -w / 2, w / 2, -h / 2, h / 2, 0, 0.05); const e: Pt2[] = Array.from({ length: 21 }, (_, i) => { const a = (i * Math.PI) / 10; return [Math.cos(a) * w * 0.36, Math.sin(a) * h * 0.3]; }); for (let i = 0; i < 20; i++) p.limb(STONE1, [...e[i], 0.06], [...e[i + 1], 0.06], 0.028, 0.028, 4); p.prism(WHITE1, e.slice(0, 20), 0.05, 0.056); });
}
/** gate of three arches with columns, triglyphs and a broken pediment on two scrolls */
function gate1(q: Part, c: number): void {
  const S = STONE1, big: Hole = { x: c, w: 2.5, lo: -1, hi: 3.75, arch: true, as: 'door', m: GREEN1, light: 'wood', ring: 0.24, out: 0.08 };
  opening(q, big, S, 0);
  for (const s of [-1, 1]) {
    const x = c + s * 2.86; opening(q, { x, w: 1.3, lo: -1, hi: 3.45, arch: true, as: 'door', m: GREEN1, light: 'glass', ring: 0.16, out: 0.06 }, S, 0);
    q.detail(0.03, () => { for (let k = 1; k < 5; k++) q.box(IRON, x - 0.65 + k * 0.26 - 0.012, x - 0.65 + k * 0.26 + 0.012, 0.9, 2.75, -0.2, -0.17); for (let y = 1.2; y < 2.7; y += 0.36) for (let k = 0; k < 5; k++) q.arc(IRON, x - 0.52 + k * 0.26, y, 0.07, 0.1, -0.2, -0.17, 0, Math.PI * 2, 8); });
    const u = c + s * 1.78; q.box(S, u - 0.36, u + 0.36, -0.6, 1.0, 0, 0.62); q.column(S, u, 0.3, 1.0, 4.35, 0.25, 12); q.box(S, u - 0.32, u + 0.32, 4.35, 4.55, 0, 0.6);
    const v = c + s * 3.95; q.box(S, v - 0.34, v + 0.34, -0.6, 1.0, 0, 0.3); q.pilaster(S, v, 0.5, 1.0, 4.55, 0, 0.18);
    // half of the pediment with its scroll
    const r: Pt2[] = Array.from({ length: 11 }, (_, i) => { const a = ((180 - i * 6.2) * Math.PI) / 180; return [c + s * (-Math.cos(a) * 2.35 + 0.1), 5.6 + Math.sin(a) * 1.05]; });
    for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i], r[i + 1]], o: Pt2[] = [[a[0], a[1] - 0.24], [b[0], b[1] - 0.24], b, a]; q.prism(S, s < 0 ? o : [...o].reverse(), 0, 0.72);
      // Clip the infill where the descending cornice meets its base.
      const low = a[1] - 0.24, high = b[1] - 0.24;
      if (high <= 5.55) continue;
      const left = low >= 5.55 ? a[0] : a[0] + (b[0]-a[0])*(5.55-low)/(high-low);
      const t: Pt2[] = [[left,5.55], [b[0],5.55], [b[0],high]];
      if (low > 5.55) t.push([a[0],low]);
      q.prism(S, s < 0 ? t : [...t].reverse(), 0, 0.22);
    }
    q.arc(S, c + s * 1.02, 6.28, 0, 0.36, 0, 0.78, 0, Math.PI * 2, 16); q.arc(S, c + s * 1.02, 6.28, 0.1, 0.2, 0.78, 0.84, 0, Math.PI * 2, 12);
  }
  bracket(q, S, c, 3.7, 4.55, 0, 0.5, 0.44); q.box(S, c - 2.2, c + 2.2, 4.55, 4.75, 0, 0.55, true); q.box(S, c - 2.2, c + 2.2, 4.75, 5.35, 0, 0.45, true); q.box(S, c - 4.35, c + 4.35, 4.55, 5.35, 0, 0.16, true);
  for (let i = 0; i <= 14; i++) { const x = c - 2.0 + (i * 4.0) / 14; bracket(q, S, x, 4.82, 5.36, 0.4, 0.68, 0.13); } for (const s of [-1, 1]) for (let i = 0; i < 7; i++) q.box(S, c + s * (2.45 + i * 0.3) - 0.07, c + s * (2.45 + i * 0.3) + 0.07, 4.8, 5.3, 0.16, 0.2);
  ledge(q, S, c - 2.3, c + 2.3, 0.45, [[0, 5.34], [0.2, 5.42], [0.3, 5.56], [0, 5.62]]); ledge(q, S, c - 4.45, c - 2.3, 0.14, [[0, 5.34], [0.16, 5.42], [0.22, 5.56], [0, 5.62]]); ledge(q, S, c + 2.3, c + 4.45, 0.14, [[0, 5.34], [0.16, 5.42], [0.22, 5.56], [0, 5.62]]);
  rails(q, IRON, c - 0.62, c + 0.62, 5.68, 0.6, 0.5, 0.16, 0.05); q.box('#e8e6de', c - 0.14, c + 0.14, 3.12, 3.36, -0.15, -0.13); q.text('#22282a', '1', c, 3.16, 0.16, -0.129);
}
const winds1 = { frame: 0.18, sash: [2, 2] as [number, number] };
const X1W = even(1.9, 36.6, 14);
export const F1 = house({
  key: 'fr1', house: 'w185195999', photos: ['commons:Franziskanerplatz 03a.jpg', 'commons:Franziskanerplatz 03.jpg', 'commons:Wien 01 Franziskanerplatz a.jpg', 'commons:Franziskanerplatz Wien 2022-08-08 02.jpg'],
  top: 21.0, foot: 5.1, wall: WHITE1, trim: STONE1, base: '#bdb29e', sashes: GREEN1, ground: { foot: [0.7, 0.08, '#a79d8b'] },
  sides: [
    { edges: [0, 1, 2], names: [[3.9, 'Atelier Berger', 'gift'], [15.6, 'Harro Berger Keramik', 'art'], [18.1, 'Gasthaus Pöschl', 'restaurant']], L: 38.8, x: X1W, bays: [...shops([4.6, 12.6], { w: 1.5, hi: 3.3, kind: 'fashion', n: 1, m: 'metal#d4d2cc' }), { x: 26, w: 1.5, hi: 3.3, kind: 'men', n: 1, m: 'metal#d4d2cc' }, { x: 34.2, w: 1.5, hi: 3.3, kind: 'fashion', n: 1, m: 'metal#d4d2cc' }], holes: [{ x: 19.2, w: 2.3, lo: -1, hi: 3.7, arch: true, as: 'door', m: GREEN1, light: 'wood', ring: 0.24 }, ...same<Hole>([8.6, 15.8, 22.6, 30.2], { w: 1.2, lo: 1.1, hi: 3.2, as: 'sash', m: GREEN1, sill: true, bars: true })] },
    { edges: [3, 4], names: [[3.8, 'Il Pennello Downtown', 'restaurant']], L: 17.95, x: X1, bays: shops([1.85, 3.85], { w: 1.25, hi: 3.45, lo: 0.75, kind: 'fashion', n: 1, m: 'metal#dcdad4' }), holes: [{ x: 9.05, w: 2.5, lo: -1, hi: 3.75, arch: true, as: 'none', open: true, ring: 0 }, ...same<Hole>([9.05 - 2.86, 9.05 + 2.86], { w: 1.3, lo: -1, hi: 3.45, arch: true, as: 'none', open: true, ring: 0 }), { x: 15.1, w: 1.7, lo: 1.95, hi: 3.6, as: 'sash', m: GREEN1, cols: 3, rows: 2, ring: 0.05, out: 0.03 }], draw: (q) => { gate1(q, 9.05); q.box('sash#2f4a3e', 14.3, 15.95, 0.35, 1.5, 0, 0.05); corner(q, STONE1, 0, 1, 0.8, 19.8, 0.85, 0.47, 0.07); q.box('#b3292f', 0.75, 1.5, 3.95, 4.38, 0.02, 0.05); q.box('#e9e7e0', 0.79, 1.46, 3.99, 4.34, 0.05, 0.055); for (const x of X1) oval(q, x, 13.05, 1.35, 0.95); for (const x of [2.85, 4.75]) q.flat('#2c2d2c', x - 0.2, x + 0.2, 0.2, 0.45, 0.085); } },
  ],
  rows: [
    { y: [5.45, 9.15], w: 1.38, lo: 5.75, hi: 8.3, head: 'slab', frieze: 0.42, out: 0.24, ...winds1 },
    { y: [9.15, 13.65], w: 1.32, lo: 10.35, hi: 12.4, sill: true, apron: 'panel', head: 'none', ...winds1 },
    { y: [13.65, 17.4], w: 1.28, lo: 13.75, hi: 15.65, head: 'slab', frieze: 0.2, out: 0.2, ...winds1 },
    { y: [17.4, 21.0], w: 1.25, lo: 17.45, hi: 19.05, head: 'none', apron: 'panel', ...winds1 },
  ],
  members: [
    { is: 'cornice', y: [5.08, 5.5], d: 0.22, under: 'none' }, { is: 'belt', y: [12.52, 12.62], d: 0.16 }, { is: 'belt', y: [16.72, 16.86], d: 0.06 }, { is: 'cornice', y: [19.75, 21.02], d: 0.72, under: 'none' },
  ],
});

// ---------------------------------------------------------------- no. 2, the low house with the ochre frames

const OCHRE2: Mat = '#b79d6e', CREAM2: Mat = '#cbc4b4';
const SLATE22: Mat = '#9b9a94', YEL22: Mat = '#cbbf9f', X22 = [1.7, 4.6, 8.0, 11.3];
export const F2 = house({
  key: 'fr2', house: 'r1914776', photos: ['commons:Franziskanerplatz 02.jpg', 'commons:Singerstra0e 22-IMG 2976.JPG', 'commons:Singerstraße Wien 2022-08-08 01.jpg', 'commons:Franziskanerplatz 03.jpg', 'commons:Franziskanerplatz 03a.jpg'],
  top: 14.95, foot: 3.25, wall: CREAM2, trim: OCHRE2, base: '#cfcac0', sashes: 'sash#d6d3ca',
  sides: [{
    edges: [0], L: 9.3, x: [1.15, 4.75, 7.45], holes: [{ x: 1.35, w: 1.25, lo: 0.95, hi: 2.45, as: 'sash', m: 'sash#d9d7d0', ring: 0.12, out: 0.04 }], bays: [{ x: 5.55, w: 4.3, hi: 2.5, lo: 0.7, kind: 'fashion2', n: 4, doors: [2], m: 'metal#3a3230', seed: 0.7 }],
    draw: (q, L) => {
      const m: Mat = 'metal#4a2b2d'; for (const x of [3.32, 7.78]) q.box(m, x - 0.12, x + 0.12, -0.5, 2.55, 0, 0.12); q.box(m, 3.1, 8.0, 2.5, 2.9, 0, 0.3, true); q.box(m, 4.35, 6.8, 2.9, 3.05, 0, 0.26, true); letters(q, '#ddd6cd', 'Gottschalks', 5.6, 2.98, 0.3, 0.27, 2.2, 0.03); letters(q, '#ddd6cd', 'PUTZEREI', 5.6, 2.68, 0.16, 0.305, 1.4, 0.02);
      // sign of the laundry on its arm
      const y = 5.05, x = 6.15; q.limb(IRON, [x, y, 0], [x, y, 1.5], 0.025, 0.025, 5); q.limb(IRON, [x, y - 0.75, 0], [x, y, 0.9], 0.018, 0.018, 5); q.detail(0.06, () => { for (let k = 0; k < 6; k++) { const a = 0.15 + k * 0.23; q.limb(IRON, [x, y, a], [x, y + 0.24 - k * 0.02, a + 0.1], 0.012, 0.012, 4); q.limb(IRON, [x, y + 0.24 - k * 0.02, a + 0.1], [x, y, a + 0.2], 0.012, 0.012, 4); } });
      q.on([x - 0.02, 0.32], [x - 0.02, 1.42], (p) => { const t: Pt2[] = [[0, 4.92], [0.55, 4.0], [1.1, 4.92]]; p.prism('#b8463f', t, 0, 0.04); p.prism('#e4e0da', [[0.12, 4.86], [0.55, 4.14], [0.98, 4.86]], 0.04, 0.046); letters(p, '#8d2f2b', 'WÄSCHEREI', 0.55, 4.78, 0.09, 0.047, 0.7, 0.002, false); }); q.on([x + 0.02, 1.42], [x + 0.02, 0.32], (p) => { p.prism('#b8463f', [[0, 4.92], [0.55, 4.0], [1.1, 4.92]], 0, 0.04); p.prism('#e4e0da', [[0.12, 4.86], [0.55, 4.14], [0.98, 4.86]], 0.04, 0.046); letters(p, '#8d2f2b', 'PUTZEREI', 0.55, 4.78, 0.09, 0.047, 0.7, 0.002, false); });
      corner(q, OCHRE2, L, -1, 0.6, 11.1, 0.75, 0.42, 0.05);
      // tall shaft and the dormer with the wooden shutter
      q.box('#a6a5a1', 1.95, 3.5, 11.6, 19.6, -2.4, -1.15, true); for (const v of [14.0, 16.9, 19.5]) q.box('#97968f', 1.88, 3.57, v, v + 0.14, -2.47, -1.08, true); for (const x of [2.4, 3.05]) q.lathe('#6d4f42', [[0.18, 19.6], [0.16, 20.1], [0.24, 20.15], [0.22, 20.3]], x, -1.8, 8);
      q.box(CREAM2, 6.3, 8.35, 11.8, 14.0, -3.2, -0.5, true); q.arc(OCHRE2, 7.32, 13.0, 0.62, 0.84, -0.5, -0.44, 0, Math.PI, 14); for (const s of [-1, 1]) q.box(OCHRE2, 7.32 + s * 0.73 - 0.11, 7.32 + s * 0.73 + 0.11, 11.9, 13.0, -0.5, -0.44); q.arc('#4a3b2f', 7.32, 13.0, 0, 0.62, -0.5, -0.47, 0, Math.PI, 14); q.flat('#4a3b2f', 6.7, 7.94, 11.95, 13.0, -0.47); ledge(q, OCHRE2, 6.3, 8.35, -0.5, [[0, 13.95], [0.12, 14.05], [0.2, 14.25], [0, 14.3]]);
      q.quad('#5b4a43', [6.1, 14.28, -0.25], [8.55, 14.28, -0.25], [7.32, 15.0, -1.4], [7.32, 15.0, -1.4]); for (const s of [-1, 1]) { const a = 7.32 + s * 1.22; q.quad('#5b4a43', ...((s > 0 ? [[a, 14.28, -0.25], [a, 14.28, -3.3], [7.32, 15.0, -3.3], [7.32, 15.0, -1.4]] : [[a, 14.28, -3.3], [a, 14.28, -0.25], [7.32, 15.0, -1.4], [7.32, 15.0, -3.3]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]])); }
    },
  }, {
    edges: [6], L: 13.1, x: X22, ground: { top: 4.55, wall: '#b9b6ab' }, holes: [{ x: 2.9, w: 2.2, lo: -1, hi: 3.35, arch: true, as: 'door', m: 'sash#33594d', light: 'wood', ring: 0 }, { x: 10.0, w: 4.6, lo: -1, hi: 3.0, as: 'none', open: true, ring: 0 }],
    rows: { 1: { y: [4.55, 8.6], lo: 5.5, hi: 7.4, head: 'slab', frieze: 0.18, out: 0.26, trim: SLATE22, wall: YEL22 }, 2: { y: [8.6, 11.95], lo: 9.3, hi: 11.1, trim: SLATE22, wall: YEL22 } },
    draw: (q, L) => {
      const D: Mat = '#55544c'; hem(q, '#c4c1b6', { x: 2.9, w: 2.2, lo: 0, hi: 3.35, rise: 1.1 }, 0, 0.36, 0.08); for (const s of [-1, 1]) q.box('#c4c1b6', 2.9 + s * 1.28 - 0.18, 2.9 + s * 1.28 + 0.18, -0.5, 2.25, 0, 0.08); bay(q, { x: 9.0, w: 2.6, hi: 2.75, lo: 0.8, kind: 'gift', n: 2, m: 'metal#3a3a36' }); bay(q, { x: 11.3, w: 1.6, hi: 2.75, kind: 'gift', n: 1, doors: [0], m: 'metal#3a3a36' }); for (const x of [7.85, 10.4, 12.15]) q.box(D, x - 0.15, x + 0.15, -0.5, 2.75, -0.1, 0.05); q.box(D, 7.7, 12.3, 2.75, 3.75, -0.05, 0.08); letters(q, 'metal#8d8a7e', 'MACCHIARTE', 10.0, 3.45, 0.36, 0.085, 1.7, 0.05, false);
      q.ball('#8f8c7e', [2.9, 4.0, 0.1], [0.34, 0.4, 0.1], 9); q.detail(0.1, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.ball('#8f8c7e', [2.9 + s * (0.34 + (i % 2) * 0.16), 3.72 + i * 0.18, 0.08], [0.13, 0.1, 0.06], 6); }); corner(q, SLATE22, 0, 1, 4.9, 11.9, 0.6, 0.5, 0.05); corner(q, SLATE22, L, -1, 4.9, 11.9, 0.6, 0.5, 0.05);
      q.on([0.35, 0.2], [0.35, 1.75], (p, l) => { p.box('#d6d5d0', 0, l, 5.0, 5.95, -0.1, 0.1, true); letters(p, '#a8322d', "GOTTSCHALK'S", l / 2, 5.72, 0.2, 0.102, 1.35, 0.004, false); letters(p, '#a8322d', 'PUTZEREI', l / 2, 5.45, 0.17, 0.102, 1.0, 0.004, false); letters(p, '#2f2f2f', 'Leder Reinigung', l / 2, 5.18, 0.15, 0.102, 1.2, 0.004, false); }); pipe(q, L - 0.08, 14.4, 'metal#8d9396');
    },
  }],
  rows: [
    { y: [3.25, 6.6], w: 1.15, lo: 3.95, hi: 5.75, frame: 0.17, sash: [2, 3] },
    { y: [6.6, 11.95], w: 1.2, lo: 7.75, hi: 9.8, frame: 0.17, sash: [2, 3] },
    { y: [11.95, 14.95], lines: [1], w: 1.15, lo: 12.75, hi: 13.95, frame: 0.1, trim: SLATE22, wall: YEL22, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', line: 0, y: [11.1, 11.96], d: 0.5, under: 'none', m: OCHRE2 }, { is: 'cornice', line: 1, y: [4.35, 4.75], d: 0.22, under: 'none', m: '#b3b0a5' }, { is: 'cornice', line: 1, y: [11.85, 12.3], d: 0.2, under: 'none', m: SLATE22 }, { is: 'cornice', line: 1, y: [14.35, 14.96], d: 0.4, under: 'none', m: SLATE22 }],
});

// ---------------------------------------------------------------- no. 3, Kleines Café

const CAFE: Mat = '#c9c0ad', SAGE: Mat = 'sash#5b7265', RUST: Mat = 'sash#6d4326';
/** shop front of wood: base with panels, slim posts, board, ledge */
function wooden(q: Part, m: Mat, a: number, b: number, hi: number, name: string, ink: Mat, kind: 'cafe' | 'restaurant', door: number): void {
  const w = b - a, z = 0.16; q.box(m, a, b, 2.95, hi - 0.16, 0, z, true); ledge(q, m, a, b, z, [[0, hi - 0.22], [0.08, hi - 0.16], [0.2, hi - 0.06], [0.2, hi], [0, hi + 0.03]]); q.box('#1f2725', a + 0.3, b - 0.3, 3.06, 3.5, z, z + 0.012); letters(q, ink, name, (a + b) / 2, 3.28, 0.34, z + 0.014, w * 0.76, 0.012, false); q.detail(0.08, () => { for (const [u, v] of [[a + 0.1, a + w - 0.1]]) { q.box(m, u, v, 3.0, 3.04, z, z + 0.03); q.box(m, u, v, 3.52, 3.56, z, z + 0.03); } });
  for (const x of [a + 0.14, b - 0.14]) { q.box(m, x - 0.14, x + 0.14, -0.6, 2.95, 0, z); q.box(m, x - 0.09, x + 0.09, 0.9, 2.75, z, z + 0.04); q.box(m, x - 0.16, x + 0.16, -0.6, 0.5, 0, z + 0.05); }
  bay(q, { x: (a + b) / 2, w: w - 0.56, hi: 2.95, lo: 0.75, kind, n: 3, doors: [door], m, z: 0.02, seed: 0.4 });
}
const X3S = even(1.7, 33.0, 11), X3B = [2.0, 5.1];
export const F3 = house({
  key: 'fr3', house: 'w185195990', photos: ['commons:Franziskanerplatz 02.jpg', 'commons:Franziskanerplatz 03.jpg', 'commons:Kleines Café.jpg', 'commons:Franziskanerplatz 3.jpg'],
  top: 17.15, foot: 4.0, wall: CAFE, trim: '#c4bba8', base: CAFE, sashes: 'sash#6f7a7c',
  sides: [
    { edges: [0], L: 7.25, x: [2.3, 5.15], holes: [{ x: 3.6, w: 7.0, lo: -1, hi: 3.2, as: 'none', open: true, ring: 0 }], draw: (q) => { wooden(q, SAGE, 0.02, 3.62, 3.9, 'KLEINES CAFÉ', '#cfc9b4', 'cafe', 1); wooden(q, RUST, 3.66, 7.27, 3.9, 'LA NORMA', '#c79c55', 'restaurant', 0); } },
    { edges: [1], names: [[1.1, 'rolf.', 'optician'], [23.6, 'Tramezzini Bar', 'bar']], L: 34.75, x: X3S, holes: [{ x: 17.4, w: 1.7, lo: -1, hi: 3.0, arch: true, as: 'door', ring: 0.2, light: 'glass' }, ...same<Hole>(X3S.filter((x) => Math.abs(x - 17.4) > 1.6), { w: 1.0, lo: 1.1, hi: 2.75, as: 'sash', m: 'sash#6f7a7c', ring: 0.12, out: 0.04, bars: true })], draw: (q) => { q.box(RUST, 0, 0.9, -0.5, 3.9, 0, 0.14); } },
    { edges: [2], L: 7.15, x: X3B, holes: [{ x: 3.55, w: 6.8, lo: -1, hi: 3.2, as: 'none', open: true, ring: 0 }], draw: (q) => wooden(q, 'sash#5a2321', 0.1, 7.05, 3.9, 'La Norma', '#cfae5c', 'restaurant', 1) },
  ],
  rows: [
    { y: [4.0, 7.2], w: 1.05, lo: 4.75, hi: 6.35, frame: 0.12, sash: [2, 3] },
    { y: [7.2, 10.4], w: 1.05, lo: 8.0, hi: 9.55, frame: 0.12, sash: [2, 3] },
    { y: [10.4, 13.85], w: 1.05, lo: 11.15, hi: 12.7, frame: 0.12, sash: [2, 3] },
    { y: [13.85, 17.15], w: 1.02, lo: 14.35, hi: 15.6, frame: 0.1, sash: [2, 2] },
  ],
  members: [
    { is: 'belt', y: [7.14, 7.24], d: 0.05 }, { is: 'belt', y: [7.36, 7.42], d: 0.04 }, { is: 'belt', y: [10.36, 10.46], d: 0.05 }, { is: 'belt', y: [10.58, 10.64], d: 0.04 }, { is: 'belt', y: [13.8, 13.92], d: 0.06 }, { is: 'cornice', y: [16.35, 17.16], d: 0.5, under: 'none' },
  ],
});

// ---------------------------------------------------------------- no. 4, the monastery: white, grey bands, blind discs round arched windows

const CHALK4: Mat = '#d2d1cc', GREY4: Mat = '#a2a2a2', X4 = [2.1, ...even(6.3, 43.1, 13)], X4S = even(1.9, 45.6, 15);
const disc = (q: Part, x: number, y: number): void => stamp(q, 'fr disc', x, y, 0, (p) => { p.arc(GREY4, 0, 0, 0, 0.4, 0, 0.012, 0, Math.PI * 2, 18); p.arc('#b9b9b8', 0, 0, 0.36, 0.42, 0, 0.03, 0, Math.PI * 2, 18); });
export const F4 = house({
  key: 'fr4', house: 'r1625194', photos: ['commons:Franziskanerplatz 02.jpg', 'commons:Franziskanerkloster.JPG', 'commons:Singerstrasse.jpg'],
  top: 14.3, drop: [0.5, 4.8], foot: 5.0, wall: CHALK4, trim: GREY4, base: CHALK4, sashes: 'sash#dcdbd6', ground: { foot: [0.75, 0.05, '#b5ab99'] },
  sides: [{
    edges: [10, 9, 8], L: 47.5, x: X4S, holes: [...same<Hole>(X4S.filter((_, i) => i !== 6), { w: 1.08, lo: 1.3, hi: 3.2, as: 'sash', m: 'sash#dcdbd6', ring: 0.15, out: 0.03, rows: 2, bars: true }), { x: X4S[6], w: 1.7, lo: -1, hi: 3.1, arch: true, as: 'door', m: 'sash#3b2c22', light: 'wood', ring: 0.24 }], draw: (q) => { for (const x of X4S.slice(1).map((v, i) => (v + X4S[i]) / 2)) for (const y of [7.4, 6.3, 5.44, 11.7, 10.6, 9.72]) disc(q, x, y); for (const x of X4S) { disc(q, x, 5.72); disc(q, x, 10.02); } },
  }, {
    edges: [7, 6], L: 44.3, x: X4, holes: [{ x: 33.9, w: 1.5, lo: -1, hi: 2.95, arch: true, as: 'door', m: 'sash#3b2c22', ring: 0 }, ...same<Hole>(X4.filter((x) => Math.abs(x - 33.9) > 1.2), { w: 1.08, lo: 1.3, hi: 3.2, as: 'sash', m: 'sash#dcdbd6', ring: 0.15, out: 0.03, rows: 2 })],
    draw: (q) => {
      const P: Mat = '#a08f73', c = 33.9; opening(q, { x: c, w: 0.95, lo: 3.74, hi: 4.72, arch: true, as: 'none', ring: 0.12, out: 0.03 }, GREY4); q.pane({ x: c, w: 0.95, lo: 3.74, hi: 4.72, arch: true }, 0.012, 'sash#dcdbd6', 2, 2, 0.05, '#33424a'); hem(q, P, { x: c, w: 1.5, lo: 0, hi: 2.95, rise: 0.75 }, 0, 0.24, 0.14); for (const s of [-1, 1]) { q.box(P, c + s * 0.87 - 0.12, c + s * 0.87 + 0.12, -0.5, 2.2, 0, 0.14); q.box(P, c + s * 1.2 - 0.17, c + s * 1.2 + 0.17, -0.5, 3.1, 0, 0.2); q.box(P, c + s * 1.2 - 0.22, c + s * 1.2 + 0.22, 2.95, 3.1, 0, 0.25); } q.box(P, c - 1.4, c + 1.4, 3.1, 3.36, 0, 0.16); ledge(q, P, c - 1.45, c + 1.45, 0.16, [[0, 3.34], [0.14, 3.42], [0.22, 3.55], [0, 3.6]]);
      const piers = X4.slice(1).map((x, i, a) => (i ? (x + a[i - 1]) / 2 : x - 1.55));
      for (const [k, x] of piers.entries()) for (const y of [7.4, 6.3, 5.44, 11.7, 10.6, 9.72]) if (k || y > 0) disc(q, x, y);
      for (const x of X4.slice(1)) { disc(q, x, 5.72); disc(q, x, 10.02); } for (const s of [-1, 1]) disc(q, c + s * 1.55, 4.25);
      pipe(q, 4.15, 13.9, 'metal#7d8488'); pipe(q, 44.05, 13.9, 'metal#7d8488');
    },
  }],
  rows: [
    { y: [5.0, 9.05], w: 1.12, lo: 6.5, hi: 8.35, arch: true, frame: 0.16, sill: false, sash: [2, 3] },
    { y: [9.05, 14.3], w: 1.12, lo: 10.75, hi: 12.6, arch: true, frame: 0.16, sill: false, sash: [2, 3] },
  ],
  members: [{ is: 'belt', y: [4.86, 5.06], d: 0.03 }, { is: 'belt', y: [8.98, 9.2], d: 0.03 }, { is: 'cornice', y: [13.65, 14.32], d: 0.42, under: 'none' }],
});

// ---------------------------------------------------------------- no. 5, Artner; its other sides stand in Ballgasse

const SAND5: Mat = '#cfc6b5', TRIM5: Mat = '#d2cab9', BLACK5: Mat = 'metal#26262a', X5 = even(1.75, 16.25, 6);
/** the plain back in Ballgasse: white plaster, windows without hoods, barred ones below */
const back5 = (edge: number, L: number, n: number, doors: number[]) => { const x = even(1.7, L - 1.7, n), plain = { head: 'none' as const, frame: 0.1, w: 1.15, wall: '#cbc8bf' }; return { edges: [edge], L, x, ground: { wall: '#c9c5bb' as Mat, course: 0.55, len: 60, deep: 0.025, from: 0.7, to: 4.9, foot: [0.65, 0.05, '#a8a398'] as [number, number, Mat] }, rows: { 1: plain, 2: plain, 3: plain, 4: { frame: 0.08 } }, holes: x.map((v, i): Hole => (doors.includes(i) ? { x: v, w: 1.3, lo: -1, hi: 2.9, as: 'door', m: 'sash#2f3a33', ring: 0.12 } : { x: v, w: 1.1, lo: 1.0, hi: 2.8, as: 'sash', m: 'sash#dedcd6', ring: 0.1, sill: true, bars: true })) }; };
export const F5sides = {
  lane: [back5(16, 26.45, 9, [3]), back5(15, 14.05, 5, [2]), back5(14, 13.0, 4, [])],
  square: {
    edges: [10, 9, 8], L: 18.1, x: X5, ground: { course: 0.52, len: 40, deep: 0.03, from: 0.95, to: 4.75, foot: [0.9, 0.06, '#b9b0a0'] as [number, number, Mat] },
    bays: [
      { x: X5[1], w: 1.55, hi: 3.65, lo: 0.9, kind: 'restaurant' as const, n: 1, board: 'ÖSTERREICH', bh: 0.4, m: BLACK5 }, { x: X5[2], w: 1.55, hi: 3.65, lo: 0.9, kind: 'restaurant' as const, n: 1, board: 'WIEN', bh: 0.4, m: BLACK5 },
      { x: X5[3], w: 1.7, hi: 3.65, kind: 'restaurant' as const, n: 1, doors: [0], board: 'RESTAURANT', bh: 0.4, m: BLACK5 }, { x: X5[4] - 0.2, w: 1.55, hi: 3.65, lo: 0.9, kind: 'restaurant' as const, n: 1, board: 'CARNUNTUM', bh: 0.4, m: BLACK5 },
    ],
    holes: [{ x: X5[0] - 0.05, w: 2.3, lo: -1, hi: 3.85, arch: true, as: 'way' as const, m: '#b3b0a8' as Mat, deep: 9, ring: 0.28, out: 0.12 }, { x: X5[5] - 0.05, w: 2.35, lo: -1, hi: 3.95, arch: true, as: 'door' as const, m: 'sash#2d3336' as Mat, light: 'glass' as const, ring: 0.26, out: 0.12 }],
    draw: (q: Part): void => {
      q.box('#dcd9d0', X5[0] - 0.65, X5[0] + 0.55, 2.95, 3.35, -0.12, -0.08, true); letters(q, '#3a3835', 'TISCHLEREI', X5[0] - 0.05, 3.17, 0.17, -0.079, 1.0, 0.004, false); q.ball(TRIM5, [X5[0] - 0.05, 4.02, 0.12], [0.2, 0.24, 0.16], 8);
      for (const x of [X5[2] + 1.45, X5[3] + 1.4]) { q.box('#7e2320', x - 0.36, x + 0.36, 1.3, 2.35, 0, 0.08); q.box('#dcd8ce', x - 0.27, x + 0.27, 1.4, 2.25, 0.08, 0.09); }
      letters(q, 'metal#8b867c', 'ARTNER', X5[3], 4.12, 0.3, 0.05, 2.1, 0.04); for (const x of [X5[2] + 1.42, X5[3] + 1.45]) bracket(q, TRIM5, x, 3.7, 5.0, 0, 0.95, 0.42);
      stony(q, TRIM5, X5[1] + 1.2, X5[3] + 1.75, 5.2, 1.15, [], 0.4); const g = X5[5] - 0.05; q.detail(0.12, () => { for (let k = 0; k < 9; k++) { const a = ((20 + k * 17.5) * Math.PI) / 180; q.ball(TRIM5, [g + Math.cos(a) * 1.52, 2.78 + Math.sin(a) * 1.5, 0.1], [0.15, 0.12, 0.09], 6); } });
      pipe(q, 18.0, 20.0, 'metal#5f5650');
    },
  },
};
export const f5 = { SAND5, TRIM5 };

// ---------------------------------------------------------------- no. 6, rose plaster and blue windows

const ROSE6: Mat = '#d2bfb0', BLUE6: Mat = 'sash#6795b8', X6 = even(1.5, 12.45, 5), YEL6: Mat = '#cbbfa3';
export const F6 = house({
  key: 'fr6', house: 'r2468792', photos: ['commons:Wien 01 Franziskanerplatz a.jpg', 'commons:Franziskanerplatz Wien 2022-08-08 02.jpg', 'commons:Franziskanerplatz 03a.jpg'],
  top: 18.75, foot: 4.0, wall: ROSE6, trim: '#cdb5a5', base: YEL6, sashes: BLUE6,
  sides: [
    {
      edges: [4], L: 13.95, x: X6, ground: { course: 0.5, len: 40, deep: 0.03, from: 0.6, to: 3.95, foot: [0.55, 0.05, '#b5ab98'] },
      holes: [{ x: X6[2], w: 2.7, lo: -1, hi: 3.1, as: 'none', open: true, ring: 0, rise: 0 }],
      bays: [...shops([X6[0], X6[1], X6[3]], { w: 1.4, hi: 3.15, lo: 0.7, arch: true, kind: 'jewelry', n: 1, m: 'metal#2f3336' }), { x: X6[4], w: 1.3, hi: 3.1, arch: true, kind: 'jewelry', n: 1, doors: [0], m: BLUE6 }],
      draw: (q) => {
        const c = X6[2]; q.box(BLUE6, c - 1.35, c + 1.35, 2.45, 3.1, -0.3, -0.16, true); bay(q, { x: c, w: 2.7, hi: 2.45, lo: 0.4, kind: 'cafe', n: 3, doors: [1], m: BLUE6, z: -0.28 });
        for (const s of [-1, 1]) bracket(q, IRON, c + s * 1.55, 2.7, 3.95, 0, 0.95, 0.12); q.box('#b9ab98', c - 2.1, c + 2.1, 3.92, 4.1, 0, 1.1, true); rails(q, IRON, c - 2.05, c + 2.05, 4.1, 0.95, 1.05, 0.2, 0.05); for (const s of [-1, 1]) q.on(s < 0 ? [c - 2.05, 0] : [c + 2.05, 1.05], s < 0 ? [c - 2.05, 1.05] : [c + 2.05, 0], (p, l) => rails(p, IRON, 0, l, 4.1, 0.95, 0, 0.2, 0.05));
        q.detail(0.12, () => { for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) { const t = k / 6; q.ball(IRON, [c - 1.75 + i * 0.58 + t * 0.55, 4.9 - Math.sin(t * Math.PI) * 0.2, 1.1], 0.045, 5); } });
        for (const x of X6.slice(0, 4).map((v, i) => (v + X6[i + 1]) / 2)) { q.limb(IRON, [x, 5.7, 0], [x, 6.3, 0.42], 0.025, 0.02, 5); q.ball('glow#e9e6dc', [x, 6.48, 0.45], 0.17, 10); }
        // coat of arms in a round hood over the middle window
        q.arc('#a9917f', c, 7.35, 0, 0.92, 0, 0.12, 0, Math.PI, 18); q.arc(ROSE6, c, 7.35, 0.86, 1.12, 0, 0.42, 0, Math.PI, 18); q.ball('#b7a891', [c, 7.7, 0.15], [0.3, 0.36, 0.14], 10); q.detail(0.12, () => { for (const s of [-1, 1]) for (let k = 0; k < 4; k++) q.ball('#b7a891', [c + s * (0.38 + k * 0.1), 7.55 + (k % 2) * 0.22, 0.12], [0.13, 0.12, 0.07], 6); });
        letters(q, 'metal#b8923f', 'M.W. FISCHER', X6[4] - 1.75, 3.42, 0.24, 0.05, 2.1, 0.04); q.arc('metal#b8923f', X6[3] + 1.35, 2.25, 0, 0.36, 0, 0.05, 0, Math.PI * 2, 16);
        q.box('metal#6d4038', -0.02, 13.97, 18.72, 18.84, 0.2, 0.98); corner(q, '#c9b4a4', 0, 1, 7.6, 17.6, 0.02, 9); pipe(q, 0.05, 18.4, 'metal#6a4b43');
      },
    },
    { edges: [5], L: 3.85, x: [], draw: () => undefined },
  ],
  rows: [
    { y: [4.0, 7.5], w: 1.32, lo: 4.6, hi: 6.75, frame: 0.12, sash: [2, 3], face: 'bands', course: 0.46, deep: 0.03, wall: '#d3c1b1', bays: { 2: { lo: 4.12 } } },
    { y: [7.5, 11.55], w: 1.28, lo: 8.35, hi: 10.35, head: 'segment', frieze: 0.34, rise: 0.3, out: 0.3, carved: true, frame: 0.1, sash: [2, 3] },
    { y: [11.55, 15.0], w: 1.25, lo: 11.85, hi: 13.75, head: 'slab', frieze: 0.34, out: 0.28, carved: true, frame: 0.1, sash: [2, 3] },
    { y: [15.0, 18.75], w: 1.22, lo: 15.3, hi: 17.05, frame: 0.1, sash: [2, 3] },
  ],
  members: [
    { is: 'cornice', line: 0, y: [7.2, 7.62], d: 0.26, under: 'none' }, { is: 'belt', y: [3.88, 4.04], d: 0.1 }, { is: 'belt', y: [15.0, 15.22], d: 0.08, m: '#c3a191' }, { is: 'cornice', y: [17.45, 18.76], d: 0.85, under: 'corbels', step: 1.35 },
  ],
});
