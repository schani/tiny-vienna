import type { Pt2 } from '../../../types';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { Mat, Part } from '../../heroes/iconicKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { corbels, field } from './ringPieces';
import { hoodOn, sillOn } from './schillerPieces';
import { house } from './viertelKit';

/** Bösendorferstraße 2–4 with its short side to the Kärntner Straße: flat white plaster, a deep arcade, a glazed bay of four storeys round the corner on a stepped foot. After a photograph of 2012 (ground floor then yellow) and street pictures of 2024, see photos.md. */

const W: Mat = '#d8d6cf', S: Mat = '#dddbd5', G: Mat = '#dddcd8', F: Mat = 'sash#dcdad3', D: Mat = 'sash#24282b', STONE: Mat = '#b8a68b', GREEN: Mat = 'metal#6d857c', BLACK: Mat = '#17181a', TOP = 25;
const L0 = 23.99, L7 = 38.07, X0 = Array.from({ length: 8 }, (_, k) => 3.55 + k * 2.72), X7 = Array.from({ length: 13 }, (_, k) => 1.25 + k * 2.754), GATE = 16.3;
const V: Array<[number, number]> = [[7.62, 10.2], [12.35, 14.8], [17.05, 19.2], [20.85, 22.6]];
/** surrounds of one axis: shelf, gable, shelf, and round arches on the fourth floor */
const dress = (q: Part, x: number): void => {
  for (const [i, half] of [0.56, 0.56, 0.55].entries()) {
    const [lo, hi] = V[i]; for (const s of [-1, 1]) { const a = x + s * (half + 0.12), b = x + s * (half + 0.33); q.box(S, a - 0.12, a + 0.12, lo, hi, 0, 0.09); q.box(S, a - 0.03, a + 0.03, lo, hi, 0.09, 0.12); q.box(S, b - 0.09, b + 0.09, i ? lo - 0.02 : 7.5, hi + 0.5, 0, 0.05); }
    q.box(S, x - half - 0.24, x + half + 0.24, hi, hi + 0.13, 0, 0.12); q.box(W, x - half - 0.2, x + half + 0.2, hi + 0.13, hi + 0.5, 0, 0.05); q.box(S, x - half - 0.12, x + half + 0.12, hi + 0.22, hi + 0.42, 0.05, 0.07); hoodOn(q, S, W, x, hi + 0.5, half + 0.5, i === 1 ? 'g' : 's', { out: 0.4, rise: 0.5, drop: 0.5, w: 0.17 }); if (i) sillOn(q, S, x, half + 0.42, lo, 0.24, false);
  }
  const [lo, hi] = V[3], r = 0.5, y = hi - r; q.arc(S, x, y, r, r + 0.12, 0, 0.1, 0, Math.PI, 12); q.arc(S, x, y, r + 0.12, r + 0.2, 0, 0.05, 0, Math.PI, 12); for (const s of [-1, 1]) { const a = x + s * (r + 0.06), b = x + s * (r + 0.34); q.box(S, a - 0.06, a + 0.06, lo, y, 0, 0.1); q.box(S, b - 0.07, b + 0.07, lo, hi + 0.2, 0, 0.09); bracket(q, S, b, hi - 0.3, hi + 0.2, 0.09, 0.3, 0.13); } q.box(S, x - r - 0.2, x + r + 0.2, hi + 0.12, hi + 0.2, 0, 0.06); hoodOn(q, S, W, x, hi + 0.2, r + 0.5, 's', { out: 0.38, drop: 0 }); sillOn(q, S, x, r + 0.46, lo, 0.28, true);
};
/** thin rim of an arch of the arcade and the smooth sides of its deep opening */
const vault = (q: Part, x: number, w: number, hi: number): void => { const r = w / 2, y = hi - r; q.arc('#b9b7b2', x, y, r - 0.01, r + 0.07, 0, 0.05, 0, Math.PI, 18); for (const s of [-1, 1]) q.box('#b9b7b2', x + s * (r + 0.03) - 0.04, x + s * (r + 0.03) + 0.04, 0.72, y, 0, 0.05); };
/** the belt over the ground floor, the great cornice on blocks and the low wall with raised blocks over it; `ends` says where the corner is */
const bands = (q: Part, L: number, corner: 'left' | 'right'): void => {
  const P: Pt2[] = corner === 'left' ? [[0, -0.03], [0, 0], [L, 0]] : [[0, 0], [L, 0], [L, -0.03]], run = (l: Pt2[], m: Mat = S): void => q.run(P, l, m);
  run([[0, 6.86], [0.07, 6.9], [0.09, 7.1], [0.2, 7.24], [0.3, 7.32], [0.3, 7.44], [0, 7.52]]); run([[0, 23.12], [0.05, 23.14], [0.08, 23.26], [0.08, 23.42], [0.18, 23.5], [0.18, 23.56], [0, 23.58]]); q.dentils(S, 0.02, L - 0.02, 23.28, 23.4, 0.08, 0.14, 0.15); corbels(q, S, corner === 'left' ? 0.1 : 0, corner === 'left' ? L : L - 0.1, 23.62, 24.12, 0.62, 0.62, 0.26);
  run([[0, 24.12], [0.72, 24.12], [0.78, 24.24], [0.78, 24.5], [0.86, 24.56], [0.98, 24.76], [0.98, 24.9], [0, TOP]]); run([[0.99, 24.9], [1.0, 24.93], [0, TOP + 0.05]], 'metal#8a918d');
  q.box(W, 0, L, TOP, TOP + 0.3, -0.1, 0.22, true); const n = Math.round(L / 1.36), u = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * u; q.box(S, x - 0.34, x + 0.34, TOP, TOP + 0.52, -0.14, 0.27, true); q.box(S, x - 0.39, x + 0.39, TOP + 0.52, TOP + 0.61, -0.18, 0.32, true); }
};
// ---- the bay: a square box round the corner, two and a half metres of each street, drawn from the Kärntner Straße
const O = 0.85, B = 2.5, BOX: Pt2[] = [[0, -B], [-O, -B], [-O, O], [B, O], [B, 0]];
const bay = (q: Part): void => {
  const run = (l: Pt2[], m: Mat = S): void => q.run(BOX, l, m), four = (draw: (p: Part, l: number, long: boolean) => void): void => { for (let k = 0; k < 4; k++) q.on(BOX[k], BOX[k + 1], (p, l) => draw(p, l, l > 1)); };
  for (const [i, [lo, hi]] of ([[7.75, 10.25], [12.55, 14.85], [17.15, 19.2], [20.75, 22.45]] as Pt2[]).entries()) {
    const foot = [7.5, 11.72, 16.35, 20.0][i], y = hi + 0.1, next = [11.72, 16.35, 20.0, 22.7][i];
    // panel under the window, ledge, posts with sunk fields
    run([[0, foot], [0, lo - 0.16]], W); run([[0, lo - 0.16], [0.13, lo - 0.12], [0.13, lo - 0.02], [0, lo]]);
    four((p, l, long) => {
      const e = long ? 0.36 : 0.2; if (i < 3) { for (const v of [0, l - e]) { p.box(W, v, v + e, lo, hi, -0.3, 0); if (long) field(p, S, v + 0.08, v + e - 0.08, lo + 0.2, hi - 0.2, 0.025, 0.04); } p.box(W, 0, l, hi, y, -0.3, 0); p.pane({ x: l / 2, w: l - 2 * e, lo, hi }, -0.14, F, long ? 3 : 1, 2); return; }
      // fourth floor: light wood, two round arches on each long side
      p.box('sash#e4e3df', 0, 0.13, lo, y, -0.16, 0); p.box('sash#e4e3df', l - 0.13, l, lo, y, -0.16, 0); p.box('sash#e4e3df', 0, l, hi, y, -0.16, 0.03); const n = long ? 2 : 1, u = (l - 0.26) / n; for (let k = 0; k < n; k++) { const c = 0.13 + (k + 0.5) * u, w = u - 0.12, r = w / 2; p.pane({ x: c, w, lo, hi: hi - 0.08, arch: true }, -0.1, 'sash#e4e3df', 1, 0); p.box('sash#e4e3df', c - w / 2, c + w / 2, hi - 0.1 - r, hi - 0.02 - r, -0.1, -0.03); for (const s of [-1, 1]) { const t: Pt2[] = [[c + s * (u / 2), hi]]; for (let j = 0; j <= 6; j++) { const a = (j / 6) * (Math.PI / 2); t.push([c + s * Math.sin(a) * r, hi - 0.08 - r + Math.cos(a) * r]); } t.push([c + s * (u / 2), hi - 0.08 - r]); p.prism('sash#e4e3df', s > 0 ? t.reverse() : t, -0.1, -0.02); p.box('sash#e4e3df', c + s * (w / 2 + 0.03) - 0.03, c + s * (w / 2 + 0.03) + 0.03, lo, hi - 0.08 - r, -0.1, -0.02); } }
    });
    if (i < 3) { run([[0, hi], [0.05, hi + 0.02], [0.05, y], [0.16, y + 0.08], [0.16, y + 0.16], [0, y + 0.2]]); run([[0, y + 0.2], [0, next - 0.32]], W); run([[0, next - 0.36], [0.06, next - 0.32], [0.1, next - 0.2], [0.24, next - 0.1], [0.24, next - 0.02], [0, next + 0.03]]); }
    else { run([[0, y], [0.22, y + 0.04], [0.22, y + 0.12], [0.16, y + 0.14]], GREEN); // little roof, bent like a cushion, with ribs
      const list: Pt2[] = [[0.16, y + 0.14], [0.14, y + 0.3], [0.04, y + 0.46], [-0.16, y + 0.58], [-0.5, y + 0.64], [-0.8, y + 0.66]]; q.run([[0, -B], [-O, -B], [-O, O], [B, O], [B, 0]], list, GREEN); for (const [a, b] of [[BOX[1], BOX[2]], [BOX[2], BOX[3]]]) q.on(a, b, (p, l) => { for (let k = 1; k < 5; k++) { const x = (k / 5) * l; for (let j = 0; j < 4; j++) p.limb(GREEN, [x, list[j][1] + 0.02, list[j][0]], [x, list[j + 1][1] + 0.02, list[j + 1][0]], 0.03, 0.03, 4); } }); }
  }
  // stepped foot, drawn in to the pier on the corner
  for (const [y0, y1, o, m] of [[7.36, 7.52, 1.12, S], [7.24, 7.36, 1.0, S], [6.5, 7.24, 0.86, W], [6.36, 6.5, 1.14, S], [6.22, 6.36, 1.02, S], [5.98, 6.22, 0.78, W], [5.84, 5.98, 0.86, S], [5.7, 5.84, 0.74, S], [5.36, 5.7, 0.52, W], [5.24, 5.36, 0.6, S], [5.0, 5.24, 0.4, W], [4.86, 5.0, 0.34, S], [4.7, 4.86, 0.26, S]] as Array<[number, number, number, Mat]>) { const t = 0.75 + (B - 0.75) * Math.min(1, Math.max(0, (o - 0.15) / 0.71)); q.box(m, -o, t, y0, y1, -t, o, true); }
  for (const [y0, y1, o, t, m] of [[0.75, 4.1, 0.2, 0.72, STONE], [-0.6, 0.75, 0.26, 0.78, '#8d8b87'], [4.1, 4.24, 0.24, 0.76, STONE], [4.24, 4.5, 0.28, 0.8, STONE], [4.5, 4.7, 0.36, 0.86, STONE]] as Array<[number, number, number, number, Mat]>) q.box(m, -o, t, y0, y1, -t, o, true);
};
/** board that stands out from the wall over the pavement, lettered on both sides */
const wing = (q: Part, x: number, y0: number, y1: number, out: number, m: Mat, draw: (p: Part, l: number) => void): void => { q.box(m, x - 0.07, x + 0.07, y0, y1, 0.22, 0.22 + out, true); for (const y of [y0 + 0.15, y1 - 0.15]) q.limb('iron#26282b', [x, y, 0], [x, y, 0.25], 0.025, 0.025, 5); q.on([x - 0.07, 0.22], [x - 0.07, 0.22 + out], draw); q.on([x + 0.07, 0.22 + out], [x + 0.07, 0.22], draw); };
const room = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.95, lo: 0.3, hi: 5.1, arch: true, as: 'shop', kind: 'restaurant', m: D, ring: 0, cols: 2, rows: 2, wedge: 0, deep: 0.55, ...o }), empty = (x: number, o: Partial<Hole> = {}): Hole => ({ ...room(x), as: 'glazed', seed: 7, ...o });
const foot = (q: Part, L: number, holes: Hole[]): void => { let a = 0; for (const h of [...holes, { x: L + 5, w: 10, lo: 0 }]) { const b = h.x - h.w / 2; if (b - a > 0.05) q.box('#8f8d89', a, b, -0.6, 0.72, 0, 0.05, true); if (h.lo > 0 && h.x < L) q.box('#8f8d89', b, h.x + h.w / 2, -0.6, h.lo - 0.02, 0, 0.03); a = h.x + h.w / 2; } };
const H0: Hole[] = X0.map((x, i) => (i === 7 ? { x, w: 1.95, lo: -1, hi: 5.1, arch: true, as: 'none', open: true, ring: 0, wedge: 0 } : room(x, i === 2 || i === 5 ? { lo: -1 } : {}))), H7: Hole[] = [...X7.slice(0, 5).map((x, i) => empty(x, i === 2 ? { lo: -1 } : {})), { x: GATE, w: 2.3, lo: -1, hi: 5.45, arch: true, as: 'door', m: 'sash#3d2d23', light: 'wood', ring: 0, deep: 0.7, wedge: 0 }, ...X7.slice(7).map((x, i) => room(x, i === 1 ? { lo: -1 } : {}))];
export const Boes2 = house({
  key: 'boes2', house: 'context-31', photos: ['commons:Bösendorferstraße 02.JPG', 'commons:Bösendorferstraße 04.JPG', 'kartaview:2075306441', 'kartaview:2064659369'], top: TOP, foot: 6.9, wall: W, trim: S, rough: G, base: G, sashes: F, ground: {},
  sides: [
    { edges: [0], L: L0, x: X0, rows: { 1: { bays: { 2: { w: 1.12, hi: 8.95, sash: [2, 1] }, 4: { w: 1.12, hi: 8.95, sash: [2, 1] } } } }, holes: H0, draw: (q, L) => {
      bands(q, L, 'left'); for (const x of X0) dress(q, x); for (const x of X0.slice(0, 7)) vault(q, x, 1.95, 5.1); foot(q, L, H0); veil(q, X0.filter((_, i) => i !== 2 && i !== 4), [[V[0][0], V[0][1], 1.08]], 5); veil(q, X0, V.slice(1).map(([a, b], i) => [a, i === 2 ? b - 0.5 : b, i === 2 ? 0.96 : 1.08]), 6); bay(q);
      // two windows of the first floor are walled up in their upper half, with two holes for air
      for (const x of [X0[2], X0[4]]) { q.box(S, x - 0.56, x + 0.56, 8.95, 9.03, 0, 0.04, true); for (const s of [-1, 1]) q.box('#2a2b2b', x + s * 0.17 - 0.06, x + s * 0.17 + 0.06, 9.62, 9.82, 0, 0.012); }
      // long dark board over the arches, the names on wings
      q.box('#25211f', 2.75, 20.95, 5.62, 6.3, 0.02, 0.12, true); wing(q, 2.62, 4.2, 4.85, 1.7, BLACK, (p, l) => letters(p, '#c98a4c', 'GRND', l / 2, 4.52, 0.3, 0, 1.2, 0.01, true)); wing(q, X0[3] - 1.35, 7.9, 9.0, 1.2, '#24407c', (p, l) => { letters(p, '#dfe3ea', 'JP', l * 0.3, 8.2, 0.34, 0, 0.6, 0.01, false); for (const y of [8.75, 8.62]) p.box('#aebbd6', 0.12, l * 0.7, y, y + 0.04, 0, 0.006); });
      maxim(q, X0[7]);
    } },
    { edges: [7], L: L7, x: X7, holes: H7, draw: (q, L) => {
      bands(q, L, 'right'); for (const x of X7) dress(q, x); for (const x of [...X7.slice(0, 5), ...X7.slice(7)]) vault(q, x, 1.95, 5.1); foot(q, L, H7); veil(q, X7, V.map(([a, b], i) => [a, i === 3 ? b - 0.5 : b, i === 3 ? 0.96 : 1.08]), 2);
      // gate in two rings of stone, over it a closed balcony on two great scrolls
      q.arc(S, GATE, 4.3, 1.15, 1.32, 0, 0.12, 0, Math.PI, 20); q.arc(S, GATE, 4.3, 1.32, 1.42, 0, 0.2, 0, Math.PI, 20); for (const s of [-1, 1]) { q.box(S, GATE + s * 1.27 - 0.13, GATE + s * 1.27 + 0.13, 0.8, 4.3, 0, 0.12); q.box('#a39c90', GATE + s * 1.27 - 0.17, GATE + s * 1.27 + 0.17, -0.6, 0.8, 0, 0.18, true); q.box(S, GATE + s * 1.27 - 0.17, GATE + s * 1.27 + 0.17, 4.16, 4.3, 0, 0.2, true); const v = GATE + s * 1.78; bracket(q, S, v, 5.0, 6.62, 0, 1.0, 0.42); q.box(S, v - 0.26, v + 0.26, 4.84, 5.0, 0, 0.2, true); }
      q.box(S, GATE - 2.2, GATE + 2.2, 6.62, 6.76, 0, 1.12, true); q.box(S, GATE - 2.3, GATE + 2.3, 6.76, 6.92, 0, 1.24, true); q.box(W, GATE - 2.14, GATE + 2.14, 6.92, 7.86, 0, 1.06, true); q.box(S, GATE - 2.24, GATE + 2.24, 7.86, 8.0, 0, 1.18, true); for (const [a, b] of [[-2.0, -0.8], [-0.62, 0.62], [0.8, 2.0]]) field(q, S, GATE + a, GATE + b, 7.08, 7.72, 1.1, 0.06);
      q.box('#26304f', GATE + 1.55, GATE + 1.9, 3.4, 3.65, 0, 0.03); letters(q, '#e6e6e4', '2–4', GATE + 1.725, 3.52, 0.15, 0.03, 0.28, 0.008, true); q.box('#8d7c5e', GATE - 2.05, GATE - 1.6, 1.9, 2.25, 0, 0.03);
    } },
  ],
  rows: plainRow([[6.9, 12.2, ...V[0]], [12.2, 16.7, ...V[1]], [16.7, 20.2, ...V[2]], [20.2, TOP, ...V[3]]], { w: 1.12, frame: 0, sill: false, sash: [2, 2] }, [{}, {}, { w: 1.1 }, { w: 1.0, arch: true }]),
  members: [],
});
/** gate of the night club: a black board with a round top, posters, red light behind a deep door */
function maxim(q: Part, x: number): void {
  const r = 0.975, y = 4.125; const t: Pt2[] = [[x - r, 2.35], [x + r, 2.35]]; for (let k = 0; k <= 14; k++) { const a = (k / 14) * Math.PI; t.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } q.prism(BLACK, t, -0.3, 0.6); for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI, b = ((k + 1) / 14) * Math.PI, c = (u: number, z: number): [number, number, number] => [x + Math.cos(u) * (r + 0.01), y + Math.sin(u) * (r + 0.01), z]; q.quad('#a9a8a5', c(a, 0.58), c(a, 0), c(b, 0), c(b, 0.58)); } for (const s of [-1, 1]) q.box('#a9a8a5', x + s * r - 0.012, x + s * r + 0.012, 2.35, y, 0, 0.58); q.on([x + r + 0.015, 0.58], [x + r + 0.015, 0], (p) => [...'MAXIM'].forEach((l, k) => letters(p, '#9c2b27', l, 0.3, 4.05 - k * 0.34, 0.28, 0, 0.3, 0.008, false)));
  letters(q, '#cfcfca', 'MAXIM', x, 3.75, 0.36, 0.6, 1.3, 0.01, false); letters(q, '#a9a9a4', 'EXOTIC  NIGHTCLUB', x, 3.35, 0.13, 0.6, 1.3, 0.008, false); for (let k = 0; k < 9; k++) { const a = Math.PI * (0.12 + (0.76 * k) / 8); q.box('#cfcfca', x + Math.cos(a) * 0.78 - 0.03, x + Math.cos(a) * 0.78 + 0.03, y + Math.sin(a) * 0.78 - 0.03, y + Math.sin(a) * 0.78 + 0.03, 0.6, 0.61); }
  q.box('#141414', x - r, x + r, -0.6, 2.35, -1.3, -1.25); for (const s of [-1, 1]) { q.box('#2a1a1a', x + s * r - 0.03, x + s * r + 0.03, -0.6, 2.35, -1.3, 0); q.box('#d9d7d3', x + s * 1.18 - 0.17, x + s * 1.18 + 0.17, 1.0, 2.2, 0, 0.06); for (let k = 0; k < 3; k++) q.box(k === 1 ? '#7d2322' : '#a83a34', x + s * 1.18 - 0.13, x + s * 1.18 + 0.13, 1.08 + k * 0.37, 1.36 + k * 0.37, 0.06, 0.065); } q.box('#4a1716', x - 0.55, x + 0.55, -0.1, 2.1, -1.25, -1.2); q.box('#1c1c1c', x - r, x + r, 2.3, 2.35, -1.3, 0);
  for (const y of [5.12]) wing(q, x + 0.5, y, y + 0.62, 1.55, '#1c1d20', (p, l) => { letters(p, '#8f9094', 'MAXIM WIEN', l / 2, y + 0.38, 0.17, 0, 1.0, 0.008, false); letters(p, '#77787c', 'EXOTIC NIGHTCLUB', l / 2, y + 0.18, 0.08, 0, 0.8, 0.006, false); }); wing(q, x + 0.55, 5.78, 6.8, 1.65, BLACK, (p, l) => { letters(p, '#dcdcd8', 'MAXIM WIEN', l / 2, 6.08, 0.24, 0, 1.45, 0.01, false); letters(p, '#b5b5b0', 'EXOTIC NIGHTCLUB', l / 2, 5.89, 0.09, 0, 1.1, 0.008, false); p.arc('#dcdcd8', l / 2, 6.5, 0.12, 0.19, 0, 0.01, 0, Math.PI * 2, 12); });
}
