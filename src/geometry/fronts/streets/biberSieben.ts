import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { bands, bowBalcony, bowBay, bowRail, bowRim, cartouche, garlands } from './biberKit';
import { jamb, lid, sillOn, sprigs, stepped, urn, waved } from './biberTrim';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { corbels, pierced } from './ringPieces';
import { turned } from './schillerRow';
import { eaves, house, pipe } from './viertelKit';

/** Falkestraße 3 and Biberstraße 7 (about 1905), one building in two records: white, bowed bay on a shell at the cut corner over a niche with a bust, two more bays with canopies of sheet metal, urns on the attic, metal dome of recent years. After photographs of Commons, see photos.md. */

const W: Mat = '#dcd9cf', S: Mat = '#dfdcd3', L0: Mat = '#d9d6cc', D: Mat = 'sash#e2e0d9', LID: Mat = 'metal#8f989c', LEAD: Mat = 'metal#686c6e', IRON: Mat = 'iron#33393a', DARK: Mat = 'metal#3a3d3e';
const V: Array<[number, number]> = [[4.75, 6.75], [8.6, 10.9], [12.9, 14.85], [16.8, 18.6], [20.35, 22.45]], TOP = 26.4;
type Keys = 'n' | 'pair';
/** one axis from the ledge to the cornice */
const axis = (q: Part, x: number, kind: Keys = 'n'): void => {
  const h = 0.52; for (const [i, [lo, hi]] of V.entries()) if (i && i < 4) jamb(q, S, x, h, lo, hi, 0.13, 0.06); sillOn(q, S, x, h + 0.22, 12.88, 0.2); sillOn(q, S, x, h + 0.22, 16.78, 0.2); q.box(S, x - h - 0.1, x + h + 0.1, 12.3, 12.7, 0, 0.05); sprigs(q, S, x, 12.5, 0.8, 0.24, 0.05);
  stepped(q, S, x, h + 0.36, 11.36, 0.3); waved(q, S, x, h + 0.34, 15.38, 0.5, 0.26); cartouche(q, S, x, 15.35, 0.95, 0.95, 0.04); q.prism(S, [[x - 0.12, 18.72], [x + 0.12, 18.72], [x + 0.2, 19.2], [x - 0.2, 19.2]], 0, 0.14);
  // round-headed windows under the cornice: frame, key with leaves, wave under the sill
  const r = 1.3, t = Math.asin(h / r), c = 22.45 - r; q.arc(S, x, c, r, r + 0.14, 0, 0.07, Math.PI / 2 - t, Math.PI / 2 + t, 7); for (const s of [-1, 1]) q.box(S, x + s * (h + 0.07) - 0.07, x + s * (h + 0.07) + 0.07, 20.35, c + r * Math.cos(t) + 0.06, 0, 0.07); sprigs(q, S, x, 20.0, 1.0, 0.24, 0.02); q.detail(0.09, () => { q.ball(S, [x, 22.72, 0.08], [0.13, 0.22, 0.1], 6); for (const s of [-1, 1]) q.limb(S, [x + s * 0.1, 22.7, 0.05], [x + s * 0.5, 22.85, 0.02], 0.08, 0.02, 4); });
  q.on([x - 0.5, 0.05], [x + 0.5, 0.05], (g, l) => pierced(g, S, 0, l, 7.62, 0.62, 0, 'keys', 0.05)); void kind;
};
/** bay with three windows on every floor, balcony and canopy on top */
const bayOf = (q: Part, x: number): void => {
  const half = 2.15, out = 0.95, F: Array<[number, number]> = [V[1], V[2], V[3]], B = bowBay(q, x, half, out, { y0: 7.3, y1: 19.75, wall: W, trim: S, sash: D, floors: F, at: [[0, 1.36], [-0.62, 0.72], [0.62, 0.72]], foot: 1.0 });
  for (const [a, b, e] of [[7.2, 7.36, 0.08], [7.36, 7.52, 0.18], [8.3, 8.46, 0.1], [19.5, 19.62, 0.1], [19.62, 19.8, 0.24], [19.8, 19.92, 0.32]]) B.rim(a, b, e, S);
  q.detail(0.05, () => { for (let y = 8.7; y < 19.3; y += 0.47) for (const s of [-1, 1]) turned(q, L0, x, out - B.r, s > 0 ? B.t * 0.87 : -B.t, s > 0 ? B.t : -B.t * 0.87, 2, [[B.r, y], [B.r + 0.035, y + 0.03], [B.r + 0.035, y + 0.4], [B.r, y + 0.44]]); });
  for (const a of [-0.62, 0, 0.62]) B.face(a * B.t, (g) => { const h = a ? 0.26 : 0.58; for (const [lo, hi] of F) jamb(g, S, 1, h, lo, hi, 0.09, 0.06); for (const y of [12.88, 16.78]) sillOn(g, S, 1, h + 0.12, y, 0.16); pierced(g, S, 1 - h, 1 + h, 7.6, 0.6, 0.02, 'keys', 0.04); if (a) { q.detail(0.1, () => undefined); g.box(S, 1 - h - 0.1, 1 + h + 0.1, 11.2, 11.34, 0, 0.16, true); g.box(S, 1 - h - 0.1, 1 + h + 0.1, 15.2, 15.32, 0, 0.14, true); } });
  B.face(0, (g) => { waved(g, S, 1, 0.98, 11.35, 0.62, 0.42); cartouche(g, S, 1, 11.4, 1.3, 0.95, 0.05); waved(g, S, 1, 0.9, 15.35, 0.5, 0.36); cartouche(g, S, 1, 15.35, 1.1, 0.9, 0.05); g.prism(S, [[0.86, 18.72], [1.14, 18.72], [1.24, 19.4], [0.76, 19.4]], 0, 0.18); });
  // balcony: posts with urns of stone, iron rail between them, canopy; the cornice goes over it in a bow
  turned(q, 'metal#8c8f8c', x, out - B.r, -B.t, B.t, 8, [[B.r, 19.93], [B.r - 0.9, 19.94]]); for (const s of [-1, 1]) { const p = B.at(s * B.t * 0.72, -0.08); q.box(S, p[0] - 0.2, p[0] + 0.2, 19.92, 20.75, p[1] - 0.2, p[1] + 0.12, true); urn(q, S, p[0], 20.75, p[1] - 0.04, 0.72); } bowRail(q, x, 1.35, out - 0.1, 19.95, 0.85, IRON); lid(q, x, 23.35, 1.85, 1.2, LID); cartouche(q, S, x, 23.0, 1.3, 0.6, 0.04);
  const n = 12, f = (k: number): Pt2 => { const a = -1 + (2 * k) / n; return [x + a * 2.35, 24.75 + 1.3 * Math.sqrt(Math.max(0, 1 - a * a * 0.96))]; }; for (let k = 0; k < n; k++) { const a = f(k), b = f(k + 1); q.prism(S, [a, b, [b[0], b[1] + 0.34], [a[0], a[1] + 0.34]], 0, 0.86); q.prism(W, [[a[0], 24.1], [b[0], 24.1], b, a], 0, 0.14); q.quad(LEAD, [a[0], a[1] + 0.35, 0.9], [b[0], b[1] + 0.35, 0.9], [b[0], b[1] + 0.35, -0.3], [a[0], a[1] + 0.35, -0.3]); if (k > 0 && k < n - 1) q.box(S, (a[0] + b[0]) / 2 - 0.09, (a[0] + b[0]) / 2 + 0.09, Math.min(a[1], b[1]) - 0.3, Math.max(a[1], b[1]) + 0.02, 0.14, 0.6, true); }
};
/** small bowed parapet on the ledge before one window */
const lap = (q: Part, x: number): void => { bowBalcony(q, S, x, 1.0, 7.5, 0.72, { rail: 'none' }); const M = bowBay(q, x, 0.98, 0.7, { y0: 7.5, y1: 8.42, wall: S, trim: S, sash: D, floors: [], at: [] }); M.rim(8.34, 8.48, 0.07, S); for (const a of [-0.6, 0, 0.6]) M.face(a * M.t, (g) => pierced(g, S, 0.68, 1.32, 7.62, 0.6, 0.01, 'keys', 0.04)); turned(q, S, x, 0.7 - M.r, -M.t, M.t, 6, [[M.r, 8.46], [M.r - 0.2, 8.46]]); };
/** upright foot of the metal dome over the corner: sheets with standing seams */
const clad = (q: Part, a: number, b: number, top: number): void => { q.box('#7d8284', a, b, TOP, top, -0.12, 0.03); q.detail(0.08, () => { for (let x = a + 0.3; x < b; x += 0.5) q.box('#71777a', x - 0.015, x + 0.015, TOP, top, 0.03, 0.07); }); }, glassIn = (q: Part, x: number, w: number): void => { q.box('metal#4d5355', x - w / 2 - 0.06, x + w / 2 + 0.06, 27.3, 29.1, 0.03, 0.08); q.box('sash#39474f', x - w / 2, x + w / 2, 27.36, 29.04, 0.08, 0.09); };
/** cornice and attic of a side, free of the bays */
const crown = (q: Part, L: number, free: Array<[number, number]>, urns: number[]): void => { eaves(q, L, TOP - 0.02, 0.3, 0.3, -0.7, LEAD); for (const [a, b] of free) corbels(q, S, a, b, 24.15, 24.75, 0.68, 0.72, 0.22); for (const x of urns) urn(q, 'metal#5d6b66', x, TOP, 0.12, 0.85); for (const [a, b] of free) q.detail(0.08, () => { const n = Math.floor((b - a) / 3.1); for (let i = 0; i < n; i++) { const c = a + ((i + 0.5) * (b - a)) / n; q.box('#a9a69d', c - 0.9, c + 0.9, 25.6, 25.95, 0.0, 0.015); for (let k = 0; k < 6; k++) q.box(S, c - 0.82 + k * 0.3, c - 0.68 + k * 0.3, 25.6, 25.95, 0, 0.05); } }); };
const pier = (q: Part, x: number, w: number): void => { garlands(q, S, x, 23.9, w * 0.8, 1.2, 0.05); cartouche(q, S, x, 19.0, w * 0.7, 0.55, 0.05); };
const sunk = (x: number, w: number, hi: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.35, hi, as: 'shop', kind: 'art', m: DARK, cols: Math.max(1, Math.round(w / 1.4)), ring: 0, ...o });
const frame = (q: Part, x: number, w: number, hi: number): void => { for (const s of [-1, 1]) { q.box(L0, x + s * (w / 2 + 0.14) - 0.14, x + s * (w / 2 + 0.14) + 0.14, -0.4, hi - 0.3, 0, 0.12); q.arc(L0, x + s * (w / 2 + 0.14), hi - 0.16, 0.05, 0.16, 0, 0.16, 0, Math.PI * 2, 8); } q.box(L0, x - w / 2 - 0.34, x + w / 2 + 0.34, hi + 0.02, hi + 0.2, 0, 0.18, true); };
/** entrance with pilasters that roll out at the top, number over it */
const entry = (q: Part, x: number, w: number, hi: number, nr: string): void => { frame(q, x, w, hi); cartouche(q, S, x, hi + 0.62, 0.9, 0.6, 0.05); q.box('#e6e4dc', x - 0.16, x + 0.16, hi - 0.02, hi + 0.26, 0.18, 0.2); letters(q, '#2b2b2b', nr, x, hi + 0.12, 0.17, 0.205, 0.24, 0.004, true); };
const row = (n: number, off: number[], arch = 5): Record<number, { bays: Record<number, null> }> => { void arch; const b = Object.fromEntries(off.map((k) => [k, null])); void n; return { 2: { bays: b }, 3: { bays: b }, 4: { bays: b } }; };

const XL = [1.4, 3.9, 5.9, 9.65, 11.05, 14.8, 16.8, 19.25], XR = [1.5, 3.95], XB = [1.33, 4.43, 7.58, 8.98, 12.13, 15.23, 17.23, 19.75];
const shared = { top: TOP, foot: 4.3, wall: W, trim: S, rough: L0, base: L0, sashes: D, ground: { course: 0.47, len: 9, deep: 0.07, foot: [0.6, 0.12, '#c9c4b8'] as [number, number, string] },
  rows: plainRow([[4.3, 7.2, ...V[0]], [7.2, 12.0, ...V[1]], [12.0, 16.0, ...V[2]], [16.0, 19.6, ...V[3]], [19.6, TOP, ...V[4]]], { w: 1.04, frame: 0, sash: [2, 2], sill: false, face: 'bands', course: 0.47, len: 9, deep: 0.035 }, [{ w: 1.0, deep: 0.07, wall: L0 }, {}, {}, {}, { face: 'plain' }]),
  members: [{ is: 'cornice' as const, y: [7.16, 7.52] as [number, number], d: 0.22, under: 'none' as const }, { is: 'belt' as const, y: [8.3, 8.46] as [number, number], d: 0.12 }, { is: 'cornice' as const, y: [19.5, 19.92] as [number, number], d: 0.3, under: 'none' as const }, { is: 'belt' as const, y: [23.95, 24.1] as [number, number], d: 0.1 }, { is: 'cornice' as const, y: [24.75, 25.35] as [number, number], d: 0.86, under: 'none' as const }, { is: 'belt' as const, y: [26.2, TOP] as [number, number], d: 0.2 }] };
const photos = ['commons:Biberstraße 08.JPG', 'commons:Biberstraße 09.JPG'];
const low = (q: Part, xs: number[]): void => { for (const x of xs) { jamb(q, L0, x, 0.5, 4.75, 6.75, 0.12, 0.05); sillOn(q, L0, x, 0.72, 4.73, 0.16); } };

export const Falk3 = house({
  key: 'falk3', house: 'context-3036', photos, ...shared,
  sides: [
    { edges: [1], L: 20.72, x: XL, rows: { ...row(8, [3, 4]), 5: { at: [1.4, 3.9, 5.9, 10.35, 14.8, 16.8, 19.25].map((x) => x / 20.72), bays: { 3: { w: 1.5, lo: 20.0, hi: 22.5, sash: [3, 2] } } } }, holes: [sunk(1.45, 1.5, 3.1), sunk(4.9, 3.0, 3.1), sunk(9.0, 1.9, 3.1), sunk(11.7, 1.9, 3.1), { x: 15.8, w: 1.7, lo: 0, hi: 3.1, as: 'door', m: 'iron#2c2d2c', light: 'glass', deep: 0.45, ring: 0 }, sunk(19.1, 1.5, 3.1)], draw: (q, L) => {
      crown(q, L, [[0, 7.9], [12.8, L]], [1.4, 4.9, 15.8, 19.4]); veil(q, XL.filter((_, i) => i !== 3 && i !== 4), [[8.6, 10.9, 1.04], [12.9, 14.85, 1.04], [16.8, 18.6, 1.04]], 2); for (const [i, x] of XL.entries()) if (i !== 3 && i !== 4) axis(q, x); low(q, XL); bayOf(q, 10.35); for (const x of [1.45, 4.9, 9.0, 11.7, 19.1]) q.box(L0, x - (x === 4.9 ? 1.8 : 1.05), x + (x === 4.9 ? 1.8 : 1.05), 3.35, 3.5, 0, 0.14, true); for (const [x, w] of [[4.9, 3.0]]) frame(q, x, w, 3.1); entry(q, 15.8, 1.7, 3.1, '3'); bands(q, S, 18.0, 18.35, 20.2, 23.9, [], 0.47, 0.05); pier(q, 7.4, 0.9); pier(q, 13.3, 0.9); pier(q, 18.05, 0.8); pipe(q, 0.12, 24.2, '#cdc9be');
      q.box('#2b3142', 19.9, 20.6, 3.55, 3.85, 0.07, 0.1); clad(q, 17.95, L, 29.35); glassIn(q, 19.3, 1.0);
    } },
    { edges: [2], L: 3.35, x: [1.675], rows: { 1: { bays: { 0: null } }, 2: { bays: { 0: null } }, 3: { bays: { 0: null } }, 4: { bays: { 0: null } }, 5: { bays: { 0: { w: 1.25, lo: 20.0, hi: 22.3 } } } }, holes: [{ x: 1.675, w: 1.75, lo: 0.05, hi: 3.0, as: 'glazed', kind: 'art', m: DARK, cols: 2, ring: 0 }], draw: (q, L) => {
      const x = L / 2; crown(q, L, [[0, L]], [0.25, L - 0.25]);
      const F: Array<[number, number]> = [V[1], [12.8, 15.0], [16.75, 18.7]], half = 1.62, out = 1.12, B = bowBay(q, x, half, out, { y0: 7.35, y1: 19.75, wall: W, trim: S, sash: D, floors: F, at: [[0, 1.4]] });
      for (const [a, b, e] of [[7.2, 7.36, 0.08], [7.36, 7.54, 0.2], [8.3, 8.48, 0.1], [19.5, 19.62, 0.1], [19.62, 19.8, 0.26], [19.8, 19.92, 0.34]]) B.rim(a, b, e, S); q.detail(0.05, () => { for (let y = 8.7; y < 19.3; y += 0.47) for (const s of [-1, 1]) turned(q, L0, x, out - B.r, s > 0 ? B.t * 0.62 : -B.t, s > 0 ? B.t : -B.t * 0.62, 5, [[B.r, y], [B.r + 0.035, y + 0.03], [B.r + 0.035, y + 0.4], [B.r, y + 0.44]]); });
      // shell under it with leaves, drop on the frame of the niche
      const n = 7; for (let k = 0; k < n; k++) { const u = k / n, v = (k + 1) / n, g = (a: number): number => Math.sqrt(1 - (1 - a) ** 2); bowRim(q, S, x, Math.max(0.12, half * g(Math.max(0.02, u))), Math.max(0.08, out * g(Math.max(0.02, u))), 5.75 + u * 1.5, 5.75 + v * 1.5, 0, 0.5); } B.face(0, (g) => { cartouche(g, S, 1, 6.85, 2.0, 0.7, -0.06); }); q.lathe(S, [[0.0, 5.1], [0.16, 5.25], [0.2, 5.45], [0.13, 5.6], [0.24, 5.78]], x, 0.14, 9);
      B.face(0, (g) => { for (const [lo, hi] of F) jamb(g, S, 1, 0.6, lo, hi, 0.13, 0.08); waved(g, S, 1, 1.12, 11.45, 0.72, 0.36); cartouche(g, S, 1, 11.5, 1.5, 1.1, 0.05); g.ball(S, [1, 11.98, 0.16], [0.15, 0.18, 0.14], 7); waved(g, S, 1, 0.98, 15.6, 0.55, 0.32); cartouche(g, S, 1, 15.6, 1.3, 1.0, 0.05); for (const y of [12.78, 16.73]) sillOn(g, S, 1, 0.86, y, 0.2); g.prism(S, [[0.84, 18.85], [1.16, 18.85], [1.26, 19.45], [0.74, 19.45]], 0, 0.18); pierced(g, S, 0.4, 1.6, 7.62, 0.6, 0.02, 'keys', 0.05); });
      turned(q, 'metal#8c8f8c', x, out - B.r, -B.t, B.t, 8, [[B.r, 19.93], [B.r - 0.9, 19.94]]); bowRail(q, x, 1.35, out - 0.06, 19.95, 0.95, IRON); for (const s of [-1, 1]) { const p = B.at(s * B.t * 0.8, -0.06); q.box(S, p[0] - 0.1, p[0] + 0.1, 19.92, 20.95, p[1] - 0.12, p[1] + 0.08, true); }
      waved(q, S, x, 0.98, 23.2, 0.5, 0.36); cartouche(q, S, x, 23.05, 1.6, 1.1, 0.04); for (const s of [-1, 1]) bands(q, S, x + s * 1.35 - 0.3, x + s * 1.35 + 0.3, 20.1, 23.8, [], 0.47, 0.06);
      // niche with the bust
      q.box(S, x - 1.0, x + 1.0, 3.62, 3.76, 0, 0.2, true); for (const s of [-1, 1]) { q.box(S, x + s * 0.98 - 0.04, x + s * 0.98 + 0.04, 3.76, 5.2, 0, 0.05); q.limb(S, [x + s * 0.72, 3.9, 0.06], [x + s * 0.52, 4.7, 0.06], 0.09, 0.06, 5); q.arc(S, x + s * 0.72, 3.92, 0.05, 0.14, 0, 0.12, 0, Math.PI * 2, 8); q.ball(S, [x + s * 0.6, 4.95, 0.1], [0.12, 0.15, 0.1], 7); } q.prism('#8f8b82', Array.from({ length: 16 }, (_, k): Pt2 => [x + Math.cos((k * Math.PI) / 8) * 0.44, 4.48 + Math.sin((k * Math.PI) / 8) * 0.6]), 0.0, 0.03); for (let k = 0; k < 16; k++) { const a = (k * Math.PI) / 8, b = ((k + 1) * Math.PI) / 8, p = (t: number): [number, number, number] => [x + Math.cos(t) * 0.48, 4.48 + Math.sin(t) * 0.64, 0.12]; q.limb(S, p(a), p(b), 0.07, 0.07, 5); } q.box(S, x - 0.13, x + 0.13, 3.76, 4.02, 0.03, 0.24, true); q.ball(S, [x, 4.2, 0.16], [0.26, 0.2, 0.13], 9); q.limb(S, [x, 4.28, 0.16], [x, 4.5, 0.17], 0.075, 0.065, 7); q.ball(S, [x, 4.6, 0.18], [0.11, 0.15, 0.13], 9); q.ball(S, [x, 4.68, 0.14], [0.14, 0.14, 0.13], 8); sprigs(q, S, x, 5.3, 1.5, 0.26, 0.04);
      // gable with a round window before the dome
      q.box(S, x - 1.5, x + 1.5, TOP, TOP + 0.35, -0.3, 0.16, true); const y = TOP + 0.35; q.prism(W, [[x - 1.15, y], [x + 1.15, y], [x + 0.8, y + 0.5], [x + 0.78, y + 1.6], [x - 0.78, y + 1.6], [x - 0.8, y + 0.5]], -0.3, 0.04); waved(q, S, x, 1.0, y + 1.6, 0.42, 0.3); q.prism(W, [[x - 0.6, y + 1.6], [x + 0.6, y + 1.6], [x, y + 2.1]], -0.3, 0.05); q.arc(S, x, y + 0.75, 0.33, 0.48, 0.04, 0.16, 0, Math.PI * 2, 16); q.prism('sash#2f373c', Array.from({ length: 14 }, (_, k): Pt2 => [x + Math.cos((k * Math.PI) / 7) * 0.33, y + 0.75 + Math.sin((k * Math.PI) / 7) * 0.33]), 0.04, 0.05); cartouche(q, S, x, y + 1.5, 0.75, 0.5, 0.05); q.ball(S, [x, y + 2.25, 0.05], [0.16, 0.2, 0.14], 7); for (const s of [-1, 1]) bracket(q, S, x + s * 0.64, y + 1.0, y + 1.6, 0.04, 0.24, 0.2);
      clad(q, 0, L, 29.35); for (const s of [-1, 1]) glassIn(q, x + s * 1.35, 0.55);
    } },
    { edges: [3], L: 4.67, x: XR, holes: [sunk(1.6, 1.6, 3.1), sunk(4.0, 1.1, 3.1)], draw: (q, L) => { crown(q, L, [[0, L]], [2.8]); veil(q, XR, [[8.6, 10.9, 1.04], [12.9, 14.85, 1.04], [16.8, 18.6, 1.04]], 5); for (const x of XR) axis(q, x); low(q, XR); pier(q, 2.75, 0.8); bands(q, S, 2.5, 2.95, 20.2, 23.0, [], 0.47, 0.05); for (const x of [1.6, 4.0]) q.box(L0, x - 0.95, Math.min(L, x + 0.95), 3.35, 3.5, 0, 0.14, true); q.box('#2b3142', 0.1, 0.75, 3.55, 3.85, 0.07, 0.1); clad(q, 0, L, 29.35); glassIn(q, 1.6, 1.0); } },
  ],
});
export const Bib7 = house({
  key: 'bib7', house: 'context-3037', photos, ...shared,
  sides: [{ edges: [8], L: 21.19, x: XB, rows: { ...row(8, [2, 3]), 5: { at: [1.33, 4.43, 8.28, 12.13, 15.23, 17.23, 19.75].map((x) => x / 21.19), bays: { 2: { w: 1.5, lo: 20.0, hi: 22.5, sash: [3, 2] } } } }, holes: [sunk(0.85, 1.3, 3.1), sunk(4.4, 1.6, 3.1), sunk(7.2, 1.5, 3.1), { x: 9.3, w: 1.6, lo: 0, hi: 3.1, as: 'door', m: 'sash#3a2d25', light: 'glass', deep: 0.45, ring: 0 }, sunk(12.1, 1.6, 3.1), sunk(16.2, 3.0, 3.1), sunk(19.7, 1.5, 3.1)], draw: (q, L) => {
    crown(q, L, [[0, 5.85], [10.7, L]], [1.0, 5.2, 12.0, 16.2, 19.9]); veil(q, XB.filter((_, i) => i !== 2 && i !== 3), [[8.6, 10.9, 1.04], [12.9, 14.85, 1.04], [16.8, 18.6, 1.04]], 7); for (const [i, x] of XB.entries()) if (i !== 2 && i !== 3) axis(q, x); low(q, XB); bayOf(q, 8.28); lap(q, 4.43); lap(q, 12.13); for (const [x, w] of [[4.4, 1.0], [7.2, 1.0], [12.1, 1.0], [16.2, 1.8], [19.7, 1.0], [0.85, 0.85]]) q.box(L0, x - w, x + w, 3.35, 3.5, 0, 0.14, true); frame(q, 16.2, 3.0, 3.1); entry(q, 9.3, 1.6, 3.1, '7'); for (const x of [2.88, 13.7, 18.5]) pier(q, x, 0.8); pipe(q, L - 0.12, 24.2, '#cdc9be'); q.box(LEAD, 0, L, TOP - 0.05, 27.1, -0.3, 0.04);
  } }],
});
