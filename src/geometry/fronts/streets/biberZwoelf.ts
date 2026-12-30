import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bands, boxBay, cartouche } from './biberKit';
import { festoon, jamb, sillOn, sprigs, stepped, waved } from './biberTrim';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { corbels, field, railing } from './ringPieces';
import { eaves, house, pipe } from './viertelKit';

/** Biberstraße 12 and Rosenbursenstraße 8 (about 1905). Photographs show only the corner with its roughcast strip and the bay with three balconies on Rosenbursenstraße, from the side; axes, windows and ground floor are drawn from the survey and like the houses beside it. See photos.md. */

const W: Mat = '#d3cfc3', S: Mat = '#d8d4c9', R: Mat = '#c9c5b9', D: Mat = 'sash#dedcd4', LEAD: Mat = 'metal#6d7173', DARK: Mat = 'metal#3a3d3f';
const V: Array<[number, number]> = [[5.15, 7.35], [9.3, 11.75], [13.7, 15.95], [17.95, 20.05], [21.95, 23.7]], TOP = 24.8;
const XB = [1.75, 4.55, 6.65, 10.2, 13.0, 15.8, 19.35, 21.45, 24.25], XR = [1.8, 4.75, 6.95, 17.05, 19.3, 22.25], C = 12.0, LB = 26.0, LR = 24.07;
const axis = (q: Part, x: number, k: number): void => {
  const h = 0.52; for (const [i, [lo, hi]] of V.entries()) { jamb(q, S, x, h, lo, hi, 0.13, i ? 0.07 : 0.05); if (i !== 1) sillOn(q, S, x, h + 0.2, lo - 0.02, 0.18, i === 2); }
  if (k % 2) stepped(q, S, x, h + 0.34, 12.0, 0.28); else { q.box(S, x - h - 0.16, x + h + 0.16, 11.9, 12.18, 0, 0.06); q.box(S, x - h - 0.3, x + h + 0.3, 12.18, 12.34, 0, 0.3, true); q.box(LEAD, x - h - 0.3, x + h + 0.3, 12.34, 12.36, 0, 0.31); for (const s of [-1, 1]) bracket(q, S, x + s * (h + 0.16), 11.75, 12.18, 0, 0.22, 0.18); sprigs(q, S, x, 12.04, 0.9, 0.24, 0.06); }
  q.box(S, x - h - 0.12, x + h + 0.12, 8.75, 9.24, 0, 0.1); field(q, S, x - h, x + h, 8.8, 9.2, 0.13, 0.05); waved(q, S, x, h + 0.3, 16.35, 0.32, 0.22); sprigs(q, S, x, 16.32, 0.7, 0.26, 0.03);
  q.prism(S, [[x - 0.12, 20.18], [x + 0.12, 20.18], [x + 0.19, 20.7], [x - 0.19, 20.7]], 0, 0.13); festoon(q, S, x, 17.5, 0.9, 0.24); q.box(S, x - h - 0.1, x + h + 0.1, 23.83, 23.95, 0, 0.12, true);
};
/** tall strip of roughcast between smooth edges through the upper floors, drops at its head */
const strip = (q: Part, x: number, w: number): void => { q.box(S, x - w / 2, x + w / 2, 12.95, 21.0, 0, 0.05); q.box(R, x - w / 2 + 0.16, x + w / 2 - 0.16, 13.2, 20.3, 0.05, 0.06); q.detail(0.08, () => { for (const y of [19.4, 13.5]) q.box(S, x - w / 2 + 0.2, x + w / 2 - 0.2, y, y + 0.28, 0.06, 0.1); for (let k = 0; k < 4; k++) q.box(S, x - w / 2 + 0.24 + k * ((w - 0.48) / 4), x - w / 2 + 0.24 + (k + 0.55) * ((w - 0.48) / 4), 19.75, 20.2, 0.06, 0.1); }); cartouche(q, S, x, 20.65, Math.min(0.75, w), 0.6, 0.05); };
/** lower floors: smooth bands with roughcast courses between them */
const piers = (q: Part, xs: number[], L: number): void => { const w = xs.map((x) => ({ x, w: 1.44, lo: V[1][0], hi: V[1][1] + 0.6 })); bands(q, R, 0, L, 9.35, 12.4, w, 0.62, 0.05); };
/** wall that the survey has over the cornice, as a storey with windows between flat strips */
const loft = (q: Part, a: number, b: number, y1: number, xs: number[]): void => { const w = xs.map((x) => ({ x, w: 1.1, lo: 25.95, hi: 27.85 })); q.wall(W, a, b, TOP - 0.1, y1, w, 0.2, 0.15); for (const v of w) { q.casement(v, 0.05, D, 2, 2); q.on([v.x - 1, 0.2], [v.x + 1, 0.2], (g) => { jamb(g, S, 1, 0.55, 25.95, 27.85, 0.12, 0.06); sillOn(g, S, 1, 0.75, 25.93, 0.16); g.prism(S, [[0.88, 27.97], [1.12, 27.97], [1.18, 28.4], [0.82, 28.4]], 0, 0.1); }); } for (const x of [a + 0.22, b - 0.22]) q.box(S, x - 0.22, x + 0.22, TOP + 0.3, y1 - 0.5, 0.2, 0.27); q.box(S, a, b, y1 - 0.55, y1 - 0.35, 0.2, 0.3, true); q.box(S, a - 0.06, b + 0.06, y1 - 0.35, y1 + 0.02, 0.0, 0.46, true); q.box(LEAD, a - 0.08, b + 0.08, y1 + 0.02, y1 + 0.06, -0.3, 0.48); for (const e of [a, b]) q.quad(W, [e, TOP - 0.1, 0], [e, TOP - 0.1, 0.2], [e, y1, 0.2], [e, y1, 0]), q.quad(W, [e, TOP - 0.1, 0.2], [e, TOP - 0.1, 0], [e, y1, 0], [e, y1, 0.2]); };
const crown = (q: Part, L: number): void => { eaves(q, L, TOP - 0.02, 0.35, 0.35, -0.7, LEAD); corbels(q, S, 0, L, 23.98, 24.28, 0.42, 0.62, 0.16); };
const win = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.75, hi: 3.55, as: 'shop', kind: 'art', m: DARK, cols: w > 1.7 ? 2 : 1, ring: 0, ...o });
const lintel = (q: Part, x: number, w: number): void => { q.box(S, x - w / 2 - 0.12, x + w / 2 + 0.12, 3.62, 3.76, 0, 0.14, true); q.prism(S, [[x - 0.14, 3.55], [x + 0.14, 3.55], [x + 0.2, 4.0], [x - 0.2, 4.0]], 0, 0.17); };
/** gate between pilasters with scrolls, shield over it */
const gate = (q: Part, x: number, nr: string): void => { for (const s of [-1, 1]) { const a = x + s * 1.28; q.box(S, a - 0.26, a + 0.26, -0.4, 3.5, 0, 0.16); field(q, S, a - 0.17, a + 0.17, 0.8, 3.2, 0.2, 0.04); bracket(q, S, a, 3.5, 4.25, 0.02, 0.42, 0.34); } q.box(S, x - 1.66, x + 1.66, 4.25, 4.42, 0, 0.5, true); q.box(LEAD, x - 1.68, x + 1.68, 4.42, 4.45, 0, 0.52); cartouche(q, S, x, 3.92, 1.6, 0.6, 0.04); jamb(q, S, x, 0.92, 0.4, 3.45, 0.12, 0.08); q.box('#24305c', x + 1.62, x + 1.92, 2.5, 2.76, 0.0, 0.05); letters(q, '#e6e6e2', nr, x + 1.77, 2.63, 0.15, 0.052, 0.24, 0.004, true); };

export const Bib12 = house({
  key: 'bib12', house: 'context-3047', photos: ['commons:Wien 01 Rosenbursenstraße a.jpg', 'commons:Wien - Rosenbursenstraße Biberstraße.jpg'], top: TOP, foot: 4.5, wall: W, trim: S, rough: R, base: W, sashes: D, ground: { course: 0.55, len: 9, deep: 0.05, foot: [0.7, 0.1, '#aaa79d'] },
  sides: [
    { edges: [0], L: LB, x: XB, holes: [win(1.75, 1.5), win(5.6, 2.9, { cols: 2 }), win(10.2, 1.6), { x: 13.0, w: 1.84, lo: 0, hi: 3.45, as: 'door', m: 'sash#3a2d25', light: 'glass', deep: 0.55, ring: 0 }, win(15.8, 1.6), win(20.4, 2.9, { cols: 2 }), win(24.25, 1.5)], draw: (q, L) => {
      crown(q, L); loft(q, 1.95, 7.5, 29.2, [3.35, 6.1]); piers(q, XB, L); veil(q, XB, V.map(([a, b]) => [a, b, 1.04]), 4); for (const [i, x] of XB.entries()) axis(q, x, i === 4 || i === 0 || i === 8 ? 1 : 0); for (const x of [0.55, 8.42, 17.58, L - 0.55]) strip(q, x, x < 1 || x > 25 ? 0.95 : 1.05); for (const [x, w] of [[1.75, 1.5], [5.6, 2.9], [10.2, 1.6], [15.8, 1.6], [20.4, 2.9], [24.25, 1.5]]) lintel(q, x, w); gate(q, 13.0, '12');
      q.box(S, 11.75, 14.25, 8.36, 8.72, 0, 0.95, true); railing(q, S, 11.9, 14.1, 8.72, 0.88, 0.85); for (const x of [12.1, 13.9]) bracket(q, S, x, 7.55, 8.36, 0, 0.8, 0.26); pipe(q, L - 0.12, 24.0, '#c9c5ba');
    } },
    { edges: [9], L: LR, x: XR, rows: { 1: { at: [...XR.slice(0, 3), C - 1.05, C + 1.05, ...XR.slice(3)].map((x) => x / LR) } }, holes: [win(1.8, 1.5), win(5.85, 2.9, { cols: 2 }), win(10.15, 1.5), { x: 12.6, w: 1.84, lo: 0, hi: 3.45, as: 'door', m: 'sash#3a2d25', light: 'glass', deep: 0.55, ring: 0 }, win(18.15, 2.9, { cols: 2 }), win(22.25, 1.5)], draw: (q, L) => {
      crown(q, L); loft(q, 0, 5.2, 29.2, [1.45, 3.75]); loft(q, 13.2, 22.25, 29.2, [14.5, 16.7, 18.75, 20.95]); q.wall(W, 15.0, 19.55, 29.2, 30.4, [], 0.2, 0.1); q.box(S, 14.95, 19.65, 30.2, 30.45, 0, 0.42, true); q.box(LEAD, 15.08, 19.67, 30.45, 30.49, -0.3, 0.44); cartouche(q, S, 17.38, 29.75, 1.5, 0.7, 0.2); piers(q, XR, L); veil(q, XR, V.map(([a, b]) => [a, b, 1.04]), 1); for (const [i, x] of XR.entries()) axis(q, x, i === 0 || i === 5 ? 1 : 0); for (const x of [0.55, 3.28, 20.78, L - 0.55]) strip(q, x, 0.95); for (const [x, w] of [[1.8, 1.5], [5.85, 2.9], [10.15, 1.5], [18.15, 2.9], [22.25, 1.5]]) lintel(q, x, w); gate(q, 12.6, '8');
      for (const x of [C - 1.05, C + 1.05]) { jamb(q, S, x, 0.52, ...V[0], 0.13, 0.05); sillOn(q, S, x, 0.72, V[0][0] - 0.02, 0.18); }
      // bay with three balconies: stone on consoles, stone, iron
      const half = 2.35, out = 1.15, up = V.slice(1), B = boxBay(q, C, half, out, { y0: 8.4, y1: TOP - 0.5, wall: W, sash: D, front: up.flatMap(([lo, hi], i) => [-1.05, 1.05].map((x) => ({ x, w: 1.1, lo: i === 3 ? lo : lo - 0.45, hi }))), side: [[0.5, 9.3, 11.75], [0.5, 21.95, 23.7]] });
      for (const [a, b, e] of [[12.75, 12.95, 0.12], [17.0, 17.16, 0.1], [21.0, 21.12, 0.08], [21.12, 21.28, 0.18], [23.98, 24.2, 0.12], [24.2, 24.5, 0.34], [24.5, TOP, 0.46]]) B.rim(S, a, b, e);
      const deck = (y: number, h: number, z: number, iron: boolean): void => { q.box(S, C - h, C + h, y - 0.36, y - 0.14, 0, z, true); q.box(S, C - h - 0.08, C + h + 0.08, y - 0.14, y, 0, z + 0.1, true); q.box('#bfbbb0', C - h + 0.35, C + h - 0.35, y - 0.4, y - 0.36, 0.3, z - 0.2); if (iron) { railing(q, S, C - h + 0.05, C + h - 0.05, y, z, 0.98, true); return; } for (const [a, b] of [[-h, -h + 0.5], [-0.25, 0.25], [h - 0.5, h]]) q.box(S, C + a, C + b, y, y + 0.92, z - 0.3, z, true); for (const s of [-1, 1]) { const a = C + s * h, b = a - s * 0.18; q.box(S, Math.min(a, b), Math.max(a, b), y, y + 0.85, out, z - 0.05); q.balustrade(S, Math.min(C + s * 0.25, C + s * (h - 0.5)), Math.max(C + s * 0.25, C + s * (h - 0.5)), y, 0.88, z - 0.14, 0.2, 0.2); } q.box(S, C - h - 0.05, C + h + 0.05, y + 0.86, y + 0.98, z - 0.28, z + 0.05, true); };
      deck(8.72, 3.3, 2.0, false); for (const x of [-2.95, -1.95, 1.95, 2.95]) bracket(q, S, C + x, 7.1, 8.36, 0, 1.6, 0.34); deck(12.95, 2.4, 1.85, false); deck(17.16, 1.9, 1.75, true);
      B.front((g, c) => { for (const [i, [lo, hi]] of up.entries()) for (const x of [c - 1.05, c + 1.05]) { jamb(g, S, x, 0.55, i === 3 ? lo : lo - 0.45, hi, 0.13, 0.06); if (i === 3) sillOn(g, S, x, 0.75, lo - 0.02, 0.16); } for (const x of [c - 1.05, c + 1.05]) { waved(g, S, x, 0.86, 16.3, 0.3, 0.2); sprigs(g, S, x, 16.25, 0.7, 0.24, 0.03); g.box(S, x - 0.8, x + 0.8, 12.18, 12.34, 0, 0.26, true); sprigs(g, S, x, 12.04, 0.9, 0.24, 0.03); g.prism(S, [[x - 0.12, 20.18], [x + 0.12, 20.18], [x + 0.19, 20.7], [x - 0.19, 20.7]], 0, 0.13); } cartouche(g, S, c, 20.45, 0.75, 0.9, 0.02); cartouche(g, S, c, 14.9, 0.7, 1.1, 0.02); });
      B.cheeks((g, l) => { for (const [lo, hi] of [V[1], V[4]]) jamb(g, S, l / 2, 0.25, lo, hi, 0.1, 0.05); g.box(R, 0.14, l - 0.14, 13.3, 16.7, 0, 0.02); g.box(R, 0.14, l - 0.14, 17.4, 20.7, 0, 0.02); }); q.box('#22252a', L - 1.0, L - 0.2, 3.95, 4.25, 0.05, 0.08); letters(q, '#e6e6e2', '1. Rosenbursen-', L - 0.6, 4.16, 0.1, 0.082, 0.72, 0.004, true); letters(q, '#e6e6e2', 'straße', L - 0.6, 4.03, 0.1, 0.082, 0.5, 0.004, true); pipe(q, 0.12, 24.0, '#c9c5ba');
    } },
  ],
  rows: plainRow([[4.5, 8.3, ...V[0]], [8.3, 12.75, ...V[1]], [12.75, 17.0, ...V[2]], [17.0, 21.0, ...V[3]], [21.0, TOP, ...V[4]]], { w: 1.04, frame: 0, sash: [2, 2], sill: false, face: 'plain' }, [{ face: 'bands', course: 0.55, len: 9, deep: 0.05 }, { sash: [2, 2] }, { wall: R }, { wall: R }, {}]),
  members: [{ is: 'cornice', y: [8.3, 8.72], d: 0.28, under: 'none' }, { is: 'belt', y: [12.7, 12.95], d: 0.18 }, { is: 'belt', y: [21.0, 21.28], d: 0.18 }, { is: 'cornice', y: [24.28, TOP], d: 0.6, under: 'none' }],
});
