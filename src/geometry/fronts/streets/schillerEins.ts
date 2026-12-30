import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { peak, sprig, veil } from './opernPieces';
import { shell } from './ringPieces';
import { jamb, ringRow, slim, tendrils } from './schillerPieces';
import { turned } from './schillerRow';
import { eaves, even, house, pipe } from './viertelKit';

/** Elisabethstraße 1 (hotel at the corner of Kärntner Straße) and the office house no. 12. After photographs of Commons, see photos.md. */

// ---------------------------------------------------------------- Elisabethstraße 1, Kärntner Straße 44: smooth walls with ornament in low relief, pairs of windows at the ends, an attic of dark metal under a flat eave

const W1: Mat = '#c9c1b1', S1: Mat = '#c4bcac', G1: Mat = '#d3c8b4', F1: Mat = 'sash#8f938f', MET: Mat = 'metal#59656a', EAV: Mat = 'metal#3f4a4a';
const X1a = [2.35, 6.2, 9.35, 12.5, 15.65, 20.6], X1b = [3.1, ...even(7.45, 30.4, 9), 34.55];
/** four rings around a small one: the flowers on the smooth strips between the parts of the front */
const flower = (q: Part, x: number, y: number, r: number): void => q.detail(0.08, () => { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2; q.arc(S1, x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.42, r * 0.72, 0, 0.05, 0, Math.PI * 2, 8); } q.arc(S1, x, y, r * 0.2, r * 0.45, 0, 0.07, 0, Math.PI * 2, 8); for (const s of [-1, 1]) q.prism(S1, [[x - r * 0.18, y + s * r * 1.6], [x + r * 0.18, y + s * r * 1.6], [x, y + s * r * 2.5]].sort((a, b) => s * (a[0] - b[0])) as Array<[number, number]>, 0, 0.04); });
const seam = (q: Part, x: number): void => { for (const s of [-1, 1]) for (const [a, b] of [[5.0, 12.95], [13.45, 21.4]]) q.box(S1, x + s * 0.4 - 0.035, x + s * 0.4 + 0.035, a, b, 0, 0.05); for (const y of [9.1, 17.6]) flower(q, x, y, 0.17); q.arc(S1, x, 13.0, 0.1, 0.2, 0, 0.08, 0, Math.PI * 2, 10); };
const dress1 = (q: Part, L: number, xs: number[], cuts: number[]): void => {
  const n = xs.length, twin = (i: number): boolean => i === 0 || i === n - 1, half = (i: number): number => (twin(i) ? 1.32 : 0.6);
  for (const x of cuts) seam(q, x);
  for (const [i, x] of xs.entries()) {
    const h = half(i), o = h + 0.27, t = twin(i);
    // first floor: strips with capitals, tendrils, shelf, little balusters under the second floor
    for (const [lo, hi, y0, y1] of [[5.55, 7.8, 5.1, 8.0], [9.5, 11.75, 9.5, 11.95], [13.6, 15.6, 13.6, 15.8]]) { jamb(q, S1, x, h, lo, hi, 0.09, 0.06); for (const s of [-1, 1]) slim(q, S1, x + s * o, 0.22, y0, y1, 0.09); }
    tendrils(q, S1, x - h, x + h, 8.2, 0.3); q.box(S1, x - o - 0.14, x + o + 0.14, 8.42, 8.52, 0, 0.18, true); q.box(S1, x - o - 0.2, x + o + 0.2, 8.52, 8.63, 0, 0.27, true);
    q.box(S1, x - o - 0.1, x + o + 0.1, 8.63, 9.32, 0, 0.05); q.detail(0.08, () => { const m = Math.round((2 * h) / 0.17), u = (2 * h) / m; for (let k = 0; k < m; k++) q.box(S1, x - h + (k + 0.5) * u - 0.045, x - h + (k + 0.5) * u + 0.045, 8.72, 9.24, 0.05, 0.1); }); for (const s of [-1, 1]) q.box(S1, x + s * o - 0.14, x + s * o + 0.14, 8.63, 9.32, 0, 0.13); q.box(S1, x - o - 0.16, x + o + 0.16, 9.32, 9.46, 0, 0.2, true);
    // second floor: rings in the frieze, a shelf on scrolls, over the pairs a bow with a shield
    ringRow(q, S1, x - h, x + h, 12.13, 0.32, 0.36); for (const s of [-1, 1]) bracket(q, S1, x + s * o, 11.95, 12.4, 0, 0.26, 0.2);
    if (t) { shell(q, S1, x, 12.4, o + 0.22, 0.42, 0.34, 0.15); sprig(q, S1, x, 12.32, 1.0, 0.62, 0.09); for (const s of [-1, 1]) q.box(S1, x + s * (o + 0.02) - 0.2, x + s * (o + 0.02) + 0.2, 12.38, 12.52, 0, 0.36, true); }
    else { q.box(S1, x - o - 0.16, x + o + 0.16, 12.4, 12.5, 0, 0.26, true); q.box(S1, x - o - 0.22, x + o + 0.22, 12.5, 12.62, 0, 0.34, true); }
    // third floor
    tendrils(q, S1, x - h, x + h, 16.0, 0.28); for (const s of [-1, 1]) bracket(q, S1, x + s * o, 15.82, 16.24, 0, 0.24, 0.2);
    q.box(S1, x - o - 0.2, x + o + 0.2, 16.24, 16.4, 0, 0.32, true); if (t) { shell(q, S1, x, 16.4, o * 0.62, 0.24, 0.28, 0.1); sprig(q, S1, x, 16.12, 0.8, 0.44, 0.08); }
    // fourth floor: frames with ears under a carved top
    jamb(q, S1, x, h, 17.0, 19.4, 0.17, 0.08); for (const s of [-1, 1]) { q.box(S1, x + s * (h + 0.21) - 0.09, x + s * (h + 0.21) + 0.09, 18.75, 19.6, 0, 0.07); q.prism(S1, s > 0 ? [[x + h, 16.78], [x + h + 0.26, 16.98], [x + h, 16.98]] : [[x - h, 16.98], [x - h - 0.26, 16.98], [x - h, 16.78]], 0, 0.07); } q.box(S1, x - h - 0.22, x + h + 0.22, 16.86, 17.0, 0, 0.14, true); peak(q, S1, x, 19.63, h * 0.7, 0.14); sprig(q, S1, x, 19.86, t ? 1.3 : 0.7, 0.42, 0.05);
  }
  for (const i of [0, n - 1]) for (const [lo, hi] of [[5.55, 7.8], [9.5, 11.75], [13.6, 15.6], [17.0, 19.4]]) { q.box(W1, xs[i] - 0.2, xs[i] + 0.2, lo, hi, -0.22, 0.0); q.box(S1, xs[i] - 0.1, xs[i] + 0.1, lo + 0.1, hi - 0.25, 0, 0.05); q.box(S1, xs[i] - 0.15, xs[i] + 0.15, hi - 0.25, hi - 0.08, 0, 0.08, true); }
  eaves(q, L, 23.36, 1.2, 0.35, -1.0, EAV);
  q.box(S1, 0, L, 21.28, 21.5, 0, 0.12, true);
  // attic of metal: seams between its sheets, the flat eave on its ribs
  for (let v = 0.8; v < L; v += 1.62) q.box(MET, v - 0.02, v + 0.02, 21.52, 22.95, 0, 0.03); q.box(EAV, -1.25, L + 1.25, 23.12, 23.4, -0.4, 1.25, true); q.detail(0.06, () => { for (let v = 0.4; v < L; v += 0.8) q.box('metal#6e7a7a', v - 0.035, v + 0.035, 22.98, 23.12, 0, 1.15); });
  veil(q, xs.slice(1, -1), [[5.55, 7.8, 1.16], [9.5, 11.75, 1.16], [13.6, 15.6, 1.16], [17.0, 19.4, 1.12]], 4);
};
const twins = (n: number): Record<string, object> => Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: { 0: { w: 2.6, parts: 2, post: 0.36 }, [n - 1]: { w: 2.6, parts: 2, post: 0.36 } } }]));
const pane1 = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.55, hi: 3.3, as: 'shop', kind: 'hotel', m: 'metal#6d6a62', ring: 0, wedge: 0, cols: 2, ...o });
export const El1 = house({
  key: 'elb1', house: 'context-82', photos: ['commons:Elisabethstraße 05.JPG', 'commons:Elisabethstraße 06.JPG'], top: 23.4, foot: 4.85, wall: W1, trim: S1, rough: W1, base: G1, sashes: F1, ground: { foot: [0.12, 0.03, '#a89f8f'], course: 0.95, len: 1.5, deep: 0.006, from: 0.12, to: 4.4 },
  sides: [
    { edges: [2, 3, 4], L: 23.67, x: X1a, rows: twins(6), holes: [pane1(14.2, 1.9)], bays: [{ x: 3.7, w: 5.7, hi: 4.05, lo: 0.35, kind: 'restaurant', m: '#a02f2a', n: 5, doors: [2], board: 'Nihonbashi', bm: '#9fb3a4', ink: '#22302a', bh: 0.72 }, { x: 9.7, w: 5.1, hi: 4.05, lo: 0.35, kind: 'restaurant', m: 'metal#2a2a29', n: 4, board: 'Restaurant & Karaoke', bm: '#9fb3a4', ink: '#22302a', bh: 0.72 }, { x: 20.4, w: 3.3, hi: 3.05, kind: 'hotel', m: 'metal#8e8b82', n: 3, doors: [0, 1, 2], z: -0.35 }], draw: (q, L) => {
      dress1(q, L, X1a, [4.45, 17.95, L - 0.55]); pipe(q, 0.13, 21.4);
      turned(q, 'metal#b9bbb8', 20.4, 0, -Math.PI / 2, Math.PI / 2, 14, [[0, 3.12], [1.85, 3.12], [1.95, 3.18], [1.95, 3.42], [1.85, 3.48], [0.2, 3.62]]); letters(q, 'metal#2f4aa0', 'an der Oper', 20.4, 3.98, 0.34, 0.14, 2.6, 0.04, true); q.box('metal#e6e6e2', 21.95, 22.65, 3.55, 4.2, 0.02, 0.28, true); q.box('#2c4a9c', 22.03, 22.57, 3.62, 4.13, 0.28, 0.3);
      q.box(G1, 18.45, 18.62, 0, 3.3, 0, 0.12); q.box(G1, 22.18, 22.35, 0, 3.3, 0, 0.12);
    } },
    { edges: [6], L: 37.63, x: X1b, rows: twins(11), holes: X1b.map((x, i) => (i === 0 || i === 10 ? pane1(x, 3.0, { cols: 3 }) : i === 3 ? { x, w: 1.7, lo: -1, hi: 3.3, as: 'door', m: 'sash#4c4239', light: 'glass', ring: 0.12, deep: 0.4 } : pane1(x, 1.75, i > 7 ? { kind: 'restaurant' } : {}))), draw: (q, L) => { dress1(q, L, X1b, [0.55, 5.35, 32.5]); pipe(q, L - 0.13, 21.4); q.box('metal#e6e6e2', 5.0, 5.7, 3.55, 4.2, 0.02, 0.28, true); q.box('#2c4a9c', 5.08, 5.62, 3.62, 4.13, 0.28, 0.3); } },
  ],
  rows: [...plainRow([[4.85, 9.0, 5.55, 7.8], [9.0, 13.2, 9.5, 11.75], [13.2, 16.8, 13.6, 15.6], [16.8, 21.5, 17.0, 19.4]], { w: 1.2, frame: 0, sash: [2, 2], sill: false, face: 'joints', course: 0.55, len: 40, deep: 0.006 }), { y: [21.5, 23.4], lo: 21.85, hi: 22.8, w: 1.7, frame: 0, sill: false, sash: [2, 1], wall: '#59656a', sashes: 'sash#9aa09e' }],
  members: [{ is: 'cornice', y: [4.45, 4.85], d: 0.3, under: 'none' }, { is: 'belt', y: [12.98, 13.4], d: 0.22 }],
});

// ---------------------------------------------------------------- no. 12: offices of the 1960s, bands of windows between folded sheets of white metal, granite over a ground floor all of glass

const X12 = even(1.76, 47.26, 14), W12: Mat = '#d3d5d7', GRA: Mat = '#8b8c8e', FR12: Mat = 'metal#c9ccce', LIST: Array<[number, number]> = [[5.04, 6.08], [7.07, 9.0], [10.05, 11.85], [12.95, 14.8], [15.95, 17.8], [18.9, 20.7], [21.8, 23.7]];
export const El12 = house({
  key: 'elb12', house: 'w134112387', photos: ['commons:Elisabethstraße 11.JPG'], top: 25.6, foot: 3.1, wall: W12, trim: W12, rough: W12, base: '#c4c5c6', sashes: FR12, ground: {},
  sides: [{ edges: [0], L: 49.02, x: X12, holes: [], bays: [[0.35, 6.75], [7.25, 20.75], [21.25, 34.75], [35.25, 48.65]].map(([a, b], i) => ({ x: (a + b) / 2, w: b - a, hi: 3.02, lo: 0.3, kind: 'generic' as const, m: 'metal#3b3d3f' as Mat, n: Math.round((b - a) / 1.68), doors: i === 1 ? [4, 5] : [], z: -0.42 })), draw: (q, L) => {
    for (const x of [0.17, 7, 21, 35, L - 0.18]) q.box('#cfd0d0', x - 0.17, x + 0.17, -0.6, 3.1, -0.4, 0.02);
    // granite in slabs
    q.box(GRA, 0, L, 3.1, 4.98, 0, 0.1, true); q.detail(0.06, () => { for (let v = 1.17; v < L; v += 1.167) q.box('#77787b', v - 0.008, v + 0.008, 3.12, 4.96, 0.1, 0.104); q.box('#77787b', 0, L, 4.03, 4.045, 0.1, 0.104); });
    for (const [r, [lo, hi]] of LIST.entries()) for (const [i, x] of X12.entries()) {
      const a = x - 1.62, b = x + 1.62, cut = a + 0.82, z0 = -0.15, z1 = -0.04; q.box(FR12, x - 1.76, x - 1.62, lo - 0.05, hi + 0.05, 0, 0.07); q.box(FR12, cut - 0.05, cut + 0.05, lo, hi, z0, z1); if (hi - lo > 1.5) q.box(FR12, a, cut, lo + 0.52, lo + 0.6, z0, z1);
      // blinds and curtains behind the glass, as they happened to hang
      const k = (i * 5 + r * 7 + ((i * r) % 3)) % 8; if (k < 2) q.box('#c9c8c2', a, b, hi - (hi - lo) * (k ? 0.4 : 0.95), hi, -0.18, -0.165); else if (k < 5) for (const [c, d] of [[cut + 0.06, cut + 0.75 + k * 0.1], [b - 0.55, b]]) q.box(k === 3 ? '#b7b5ae' : '#d0cfca', c, d, lo, hi, -0.18, -0.165);
    }
    // sheets of metal between the bands: each is folded to a shallow ridge
    const list = LIST.map(([, hi], r): [number, number] => [hi + 0.06, r + 1 < LIST.length ? LIST[r + 1][0] - 0.06 : 25.05]);
    for (const [y0, y1] of list) for (const x of X12) { const a = x - 1.735, b = x + 1.735, y = (y0 + y1) / 2, z = 0.05, d = 0.16, P: Array<[number, number, number]> = [[a, y0, z], [b, y0, z], [b, y1, z], [a, y1, z], [x - 0.02, y, d], [x + 0.02, y, d]]; q.quad(W12, P[0], P[1], P[5], P[4]); q.quad(W12, P[1], P[2], P[5], P[5]); q.quad(W12, P[2], P[3], P[4], P[5]); q.quad(W12, P[3], P[0], P[4], P[4]); q.box(W12, a, b, y0, y0 + 0.02, 0, z); q.box(W12, a, b, y1 - 0.02, y1, 0, z); for (const [u, v] of [[a, a + 0.02], [b - 0.02, b]]) q.box(W12, u, v, y0, y1, 0, z); }
    q.box('metal#a9adb0', 0, L, 25.5, 25.62, -0.35, 0.12, true); for (const y of [25.86, 26.1]) q.box('metal#8f9396', 0, L, y - 0.02, y + 0.02, -0.12, -0.08); for (let v = 0.2; v < L; v += 1.75) q.box('metal#8f9396', v - 0.02, v + 0.02, 25.6, 26.1, -0.12, -0.08);
  } }],
  rows: LIST.map(([lo, hi], r) => ({ y: [r ? LIST[r - 1][1] + 0.5 : 3.1, r + 1 < LIST.length ? hi + 0.5 : 25.6] as [number, number], lo, hi, w: 3.24, frame: 0, sill: false, sash: [1, 1] as [number, number] })),
  members: [],
});
