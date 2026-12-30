import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import type { FrontRow } from '../plan';
import { barred, field, seq, swan } from './domgassePieces';
import { corner } from './franziskanerPlatz';
import { letters, type Hole } from './herrengassePieces';
import { hem, rails } from './kaerntnerPieces';
import { rope } from './singerPieces';
import { even, house, same, shops } from './viertelKit';

/** Schulerstraße 7, 9, 10 and 14 with their fronts in Domgasse, Domgasse 4 and Kumpfgasse 3. */

const IRON: Mat = 'iron#26282b', WHITE: Mat = 'sash#e0ded7';
const lampOn = (q: Part, x: number, y: number): void => { q.limb(IRON, [x, y + 0.45, 0], [x, y + 0.5, 0.42], 0.025, 0.02, 5); q.lathe('glow#eee3c4', [[0.09, y], [0.15, y + 0.4]], x, 0.42, 6); q.lathe(IRON, [[0.18, y + 0.4], [0.05, y + 0.56], [0, y + 0.66]], x, 0.42, 6); };

// ---------------------------------------------------------------- Domgasse 4, Trienter Hof: cream with ochre corner strips, gate with a medallion under broad wedge stones

const STRAW: Mat = '#cdc5b1', OCHRE4: Mat = '#bfb195', X4 = even(1.7, 26.4, 9), G4x = X4[4];
export const D4 = house({
  key: 'scd4', house: 'r2253270', photos: ['commons:Domgasse 14.JPG', 'commons:Domg.4 453.JPG', 'commons:Domgasse 03.JPG', 'commons:Domgasse 13.JPG'],
  top: 20.95, foot: 5.1, wall: STRAW, trim: OCHRE4, base: '#c3b799', sashes: WHITE, ground: { course: 0.52, len: 60, deep: 0.04, from: 0.7, to: 4.7, foot: [0.7, 0.07, '#aaa595'] },
  sides: [{
    edges: seq(2, 0), L: 28.1, x: X4, holes: [{ x: G4x, w: 2.7, lo: -1, hi: 3.75, arch: true, as: 'door', m: 'sash#5a3021', light: 'wood', ring: 0 }, ...barred(X4.filter((_, i) => i !== 4), { w: 1.15, lo: 1.35, hi: 3.2, bars: false, ring: 0.16 })],
    draw: (q, L) => {
      const c = G4x, S: Mat = '#cac1a9', W: Mat = '#d6d2c6'; for (let k = 0; k < 7; k++) { const a = 0.12 + (k * (Math.PI - 0.24)) / 7, b = a + (Math.PI - 0.24) / 7 - 0.03, p = (r: number, t: number): Pt2 => [c + Math.cos(t) * r, 2.4 + Math.sin(t) * r * (r > 1.5 ? 0.98 : 1)]; q.prism(k === 3 ? W : S, [p(1.42, a), p(2.15, a), p(2.15, b), p(1.42, b)], 0, k === 3 ? 0.18 : 0.11); }
      for (const s of [-1, 1]) q.box(S, c + s * 1.75 - 0.36, c + s * 1.75 + 0.36, -0.5, 2.5, 0, 0.11); const o = Array.from({ length: 15 }, (_, i): Pt2 => { const a = 0.2 + (i * (Math.PI - 0.4)) / 14; return [c + Math.cos(a) * 1.42, 2.42 + Math.sin(a) * 1.4]; }); rope(q, W, o, 0.12, 0.12);
      q.ball(W, [c, 4.25, 0.18], [0.3, 0.38, 0.07], 11); q.arc(W, c, 4.25, 0.3, 0.42, 0.12, 0.26, 0, Math.PI * 2, 16); mask(q, W, c, 4.24, 0.24, 0.42); q.detail(0.1, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) q.ball(W, [c + s * (0.5 + i * 0.16), 4.12 + Math.sin(i * 1.4) * 0.1, 0.16], [0.11, 0.07, 0.04], 6); });
      q.box('#26355c', c - 0.17, c + 0.17, 2.55, 2.85, -0.3, 0.1); letters(q, '#e6e4dc', '4', c, 2.7, 0.2, 0.103, 0.2, 0.002);
      corner(q, OCHRE4, 0, 1, 5.5, 19.9, 0.62, 0.44, 0.06); corner(q, OCHRE4, L, -1, 5.5, 19.9, 0.62, 0.44, 0.06); for (const x of X4) for (const [a, b] of [[5.55, 6.0], [9.5, 9.95], [13.3, 13.65]] as Pt2[]) { q.box(OCHRE4, x - 0.72, x + 0.72, a, b, 0, 0.02); field(q, STRAW, x, 1.2, a + 0.06, b - 0.06, 0.02); }
      q.box('metal#b08d45', c + 1.5, c + 2.0, 1.35, 1.75, 0.1, 0.14); q.box('#d6d3cb', c + 1.5, c + 2.0, 1.82, 2.25, 0.1, 0.14);
    },
  }],
  rows: [
    { y: [5.1, 9.4], w: 1.2, lo: 6.2, hi: 8.35, frame: 0.16, sill: true, head: 'slab', frieze: 0.2, out: 0.3, sash: [2, 3] }, { y: [9.4, 13.2], w: 1.18, lo: 10.15, hi: 12.1, frame: 0.16, sill: true, head: 'slab', frieze: 0.16, out: 0.26, sash: [2, 3] }, { y: [13.2, 16.7], w: 1.15, lo: 13.85, hi: 15.6, frame: 0.14, sill: true, head: 'slab', frieze: 0.1, out: 0.2, sash: [2, 3] }, { y: [16.7, 20.95], w: 1.1, lo: 17.3, hi: 18.7, frame: 0.14, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [4.85, 5.4], d: 0.28, under: 'none' }, { is: 'cornice', y: [19.95, 20.97], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- Schulerstraße 10 and Domgasse 7, hotel König von Ungarn: two bent low fronts, yellow, and a tall yellow gable with green shutters towards Grünangergasse

const YOLK: Mat = '#c9b782', YOLK2: Mat = '#bba977', SHUT: Mat = 'sash#b59a5c', CANA: Mat = '#d6cfbc', TXT: Mat = '#3a3226', X10 = [1.5, 4.0, 6.5, 9.0, 11.7, 14.2, 17.0, 19.6, 22.2, 24.9], X7 = [2.2, 5.0, 7.7, 10.5, 13.3, 16.1, 19.4];
const fields10 = (q: Part, xs: number[]): void => { for (let i = 0; i + 1 < xs.length; i += 1) if (i % 2) q.box(YOLK2, (xs[i] + xs[i + 1]) / 2 - 0.36, (xs[i] + xs[i + 1]) / 2 + 0.36, 9.0, 10.7, 0, 0.03); for (const x of xs) { q.box(YOLK2, x - 0.62, x + 0.62, 8.0, 8.55, 0, 0.03); q.box(YOLK2, x - 0.62, x + 0.62, 4.75, 5.05, 0, 0.03); } };
const lat = (q: Part, x: number, w: number, a: number, b: number): void => { for (let k = -6; k < 12; k++) for (const s of [1, -1]) { const y = a + k * 0.26, pts: Pt2[] = [[x - w / 2, s > 0 ? y : y + w * 1.3], [x + w / 2, s > 0 ? y + w * 1.3 : y]]; const cut = pts.map(([u, v]): Pt2 => [u, v]); const [p, r] = cut, k2 = (r[1] - p[1]) / (r[0] - p[0]), at = (v: number): number => p[0] + (v - p[1]) / k2; const lo = Math.max(a, Math.min(p[1], r[1])), hi = Math.min(b, Math.max(p[1], r[1])); if (hi - lo > 0.05) q.limb('metal#dcd9cf', [at(lo), lo, 0.14], [at(hi), hi, 0.14], 0.014, 0.014, 4); } for (const s of [-1, 1]) q.box('metal#dcd9cf', x + (s * w) / 2 - 0.025, x + (s * w) / 2 + 0.025, a, b, 0.1, 0.17); for (const y of [a, b]) q.box('metal#dcd9cf', x - w / 2, x + w / 2, y - 0.025, y + 0.025, 0.1, 0.17); };
/** small roof of pale glass over a door: panes between thin ribs, falling from y0 at the wall to y1 at its edge */
const glassRoof = (q: Part, c: number, w: number, y0: number, y1: number, out: number): void => {
  const x = (i: number): number => c - w / 2 + (i * w) / 4, G: Mat = '#aebab7', R: Mat = 'metal#8b9290', at = (z: number): number => y0 + ((y1 - y0) * z) / out;
  for (let i = 0; i < 4; i++) { const l = x(i) + 0.015, r = x(i + 1) - 0.015, z = out + 0.04, t = 0.02; q.quad(G, [l, at(z) + t, z], [r, at(z) + t, z], [r, y0 + t, 0], [l, y0 + t, 0]); q.quad('#dde5e2', [l, y0, 0], [r, y0, 0], [r, at(z), z], [l, at(z), z]); q.quad('#8fa39d', [l, at(z), z], [r, at(z), z], [r, at(z) + t, z], [l, at(z) + t, z]); }
  for (let i = 0; i < 5; i++) q.limb(R, [x(i), y0 - 0.025, 0], [x(i), at(out) - 0.025, out], 0.02, 0.016, 5);
  q.limb(R, [x(0), at(out) - 0.03, out], [x(4), at(out) - 0.03, out], 0.018, 0.018, 5); q.box(R, x(0), x(4), y0 - 0.06, y0 + 0.03, 0, 0.04, true);
  for (const i of [0, 4]) q.limb(R, [x(i), y0 - 0.62, 0.02], [x(i), at(out * 0.8) - 0.03, out * 0.8], 0.016, 0.014, 5);
};
export const U10 = house({
  key: 'scu10', house: 'w169186442', photos: ['commons:Haus-Schulerstraße 10-01.jpg', 'commons:Wien 01 Schulerstraße a.jpg', 'commons:Wien-Innenstadt, die Schulerstraße.JPG', 'commons:Wien-Innenstadt, die Domgasse .JPG'],
  top: 12.1, foot: 4.1, wall: YOLK, trim: '#c4b283', rough: YOLK, base: YOLK, sashes: WHITE, ground: { course: 0.48, len: 60, deep: 0.035, from: 0.8, to: 3.6, foot: [0.8, 0.05, '#c3b693'] },
  sides: [
    {
      edges: [7], L: 6.2, x: [3.3], rise: [[0, 18.8, 6.19, 11.99]], holes: [{ x: 3.1, w: 2.3, lo: -1, hi: 3.15, arch: true, as: 'way', deep: 7, m: '#6b604c', ring: 0 }], rows: { 1: { bays: { 0: { w: 1.2, lo: 5.3, hi: 7.0, head: 'slab', frieze: 0.24, out: 0.2 } } }, 2: { bays: { 0: { w: 1.2, lo: 9.1, hi: 10.7, head: 'slab', frieze: 0.2, out: 0.2 } } } },
      draw: (q, L) => { hem(q, CANA, { x: 3.1, w: 2.3, lo: 0, hi: 3.15, rise: 1.15 }, 0, 0.26, 0.06); for (const s of [-1, 1]) { q.box(CANA, 3.1 + s * 1.28 - 0.13, 3.1 + s * 1.28 + 0.13, -0.6, 2.0, 0, 0.06); lampOn(q, 3.1 + s * 1.85, 2.4); for (const [a, b] of [[5.3, 7.0], [9.1, 10.7]] as Pt2[]) { const x = 3.3 + s * 0.98; q.box(SHUT, x - 0.26, x + 0.26, a, b, 0.01, 0.07); for (let y = a + 0.12; y < b - 0.08; y += 0.13) q.box('sash#9d8347', x - 0.21, x + 0.21, y, y + 0.05, 0.07, 0.085); } } letters(q, TXT, 'HOTEL', 3.3, 8.15, 0.36, 0.05, 1.7, 0.05, false); letters(q, TXT, 'KÖNIG VON UNGARN', 3.1, 4.5, 0.36, 0.05, 5.4, 0.05, false); void L; },
    },
    { edges: [6], L: 1.0, x: [], draw: (q) => { q.arc('#a8915a', 0.5, 6.3, 0, 0.32, 0, 0.02, 0, Math.PI, 10); q.box('#a8915a', 0.18, 0.82, 4.9, 6.3, 0, 0.02); lampOn(q, 0.5, 4.75); } },
    {
      edges: seq(5, 0), L: 27.5, x: X10, holes: [{ x: 11.7, w: 1.9, lo: -1, hi: 3.0, arch: true, as: 'door', m: 'sash#4a3a28', light: 'glass', ring: 0.2 }, { x: 1.7, w: 1.1, lo: -1, hi: 2.6, as: 'door', m: 'sash#4a3a28', ring: 0.12 }, ...barred(X10.filter((_, i) => i !== 0 && i !== 4), { w: 0.95, lo: 1.1, hi: 2.75, bars: false, ring: 0.12 })],
      draw: (q) => { fields10(q, X10); letters(q, TXT, 'HOTEL KÖNIG VON UNGARN', 6.4, 3.92, 0.3, 0.12, 5.4, 0.05, false); letters(q, TXT, 'RESTAURANT', 20.5, 3.92, 0.3, 0.12, 2.6, 0.05, false); glassRoof(q, 11.7, 2.5, 3.62, 3.4, 1.25); q.box('#d8b13c', 7.55, 7.9, 1.2, 1.75, 0.02, 0.26); },
    },
    {
      edges: [13], L: 22.2, x: X7, rise: [[0, 12.72, 22.2, 12.72]], holes: [...barred([5.0, 6.7, 8.8, 10.5], { w: 1.0, lo: 1.0, hi: 3.0, bars: false, ring: 0.08 }), { x: 2.3, w: 1.0, lo: 0.9, hi: 2.9, as: 'sash', m: WHITE, ring: 0.08 }, { x: 13.8, w: 1.4, lo: -1, hi: 2.95, arch: true, as: 'door', m: 'sash#4a3a28', light: 'glass', ring: 0.14 }, { x: 18.4, w: 1.1, lo: -1, hi: 2.6, as: 'door', m: 'sash#4a3a28', ring: 0.12 }], rows: { 1: { bays: { 0: null } } },
      draw: (q) => {
        for (const x of [2.3, 5.0, 6.7, 8.8, 10.5]) lat(q, x, 1.1, 0.85, 3.05); letters(q, TXT, 'HOTEL KÖNIG VON UNGARN', 14.0, 4.42, 0.32, 0.05, 5.6, 0.05, false);
        // old bay on a row of round-ended stones
        const c = 2.2, w = 1.7; q.on([c - w, 0.55], [c + w, 0.55], (p, l) => { p.wall(YOLK, 0, l, 4.1, 8.3, [{ x: l / 2, w: 1.35, lo: 5.1, hi: 7.4 }], 0, 0.14); p.pane({ x: l / 2, w: 1.35, lo: 5.1, hi: 7.4 }, -0.12, WHITE, 2, 3, 0.06); p.box(YOLK2, l / 2 - 0.9, l / 2 + 0.9, 4.96, 5.1, 0, 0.12); p.box(YOLK2, l / 2 - 0.9, l / 2 + 0.9, 7.55, 7.7, 0, 0.16, true); }); for (const s of [-1, 1]) q.on(s < 0 ? [c - w, 0] : [c + w, 0.55], s < 0 ? [c - w, 0.55] : [c + w, 0], (p, l) => p.wall(YOLK, 0, l, 4.1, 8.3, [], 0, 0.1)); q.prism(YOLK2, [[c - w - 0.06, 8.3], [c + w + 0.06, 8.3], [c + w, 8.5], [c - w, 8.5]], 0, 0.62); q.box(YOLK2, c - w, c + w, 4.02, 4.12, 0, 0.55, true);
        for (let k = 0; k < 6; k++) { const x = c - w + 0.3 + k * 0.56; q.box(YOLK, x - 0.2, x + 0.2, 3.55, 4.04, 0, 0.55, true); q.arc(YOLK, x, 3.55, 0, 0.2, 0, 0.55, Math.PI, Math.PI * 2, 8); q.arc(YOLK, x, 3.2, 0, 0.15, 0, 0.3, Math.PI, Math.PI * 2, 7); q.box(YOLK, x - 0.15, x + 0.15, 3.2, 3.55, 0, 0.3); }
      },
    },
  ],
  rows: [
    { y: [4.1, 8.05], w: 1.1, lo: 5.15, hi: 7.15, frame: 0.12, sill: true, sash: [2, 3] }, { y: [8.05, 12.1], w: 1.08, lo: 8.7, hi: 10.6, frame: 0.12, sill: true, sash: [2, 3] },
  ],
  members: [{ is: 'cornice', y: [3.62, 4.12], d: 0.14, under: 'none', m: '#c4b48a' }, { is: 'cornice', y: [11.3, 12.12], d: 0.42, under: 'none', m: '#c4b48a' }],
});

// ---------------------------------------------------------------- Schulerstraße 7: sand coloured plaster in white frames, fluted frieze, the picture gallery behind black arches

const MILK: Mat = '#d1cdc2', DUNE: Mat = '#c5b698', BLK: Mat = 'sash#2b2523', X7s = even(1.5, 42.5, 16);
export const S7 = house({
  key: 'scs7', house: 'w108566408', photos: ['commons:Haus-Schulerstraße 7-01.jpg', 'commons:Wien 01 Schulerstraße a.jpg'],
  top: 21.5, foot: 4.2, wall: DUNE, trim: MILK, base: '#d3d0c8', sashes: WHITE, ground: { foot: [0.35, 0.05, '#a9a59b'] },
  sides: [{
    edges: [15], names: [[20.1, 'DIE REDL', 'fashion'], [26.3, 'Cutting Room 7', 'hair']], L: 44.0, x: X7s, bays: [...shops([28.4, 30.7, 35.3, 37.6, 40.3], { w: 1.45, hi: 3.35, lo: 0.4, arch: true, kind: 'art', n: 1, m: BLK }), { x: 33.0, w: 1.45, hi: 3.35, arch: true, kind: 'art', n: 1, doors: [0], m: BLK }, { x: 24.4, w: 2.6, hi: 3.3, kind: 'fashion', n: 3, doors: [1], m: 'metal#3a3a3a' }, ...shops([2.6, 6.4, 10.2, 18.2], { w: 3.0, hi: 3.3, lo: 0.4, kind: 'fashion', n: 2, m: 'metal#3a3a3a' }), { x: 14.2, w: 3.0, hi: 3.3, kind: 'fashion', n: 3, doors: [1], m: 'metal#3a3a3a' }], holes: [{ x: 21.6, w: 1.4, lo: -1, hi: 3.0, as: 'door', m: 'sash#4a3c30', light: 'glass', ring: 0.12 }],
    draw: (q, L) => { q.box('metal#34302d', 0.4, 26.0, 3.45, 4.1, 0, 0.12); q.box(BLK, 27.2, 41.6, 3.5, 4.1, 0, 0.22); q.box(BLK, 27.1, 41.7, 4.1, 4.26, 0, 0.36, true); letters(q, '#a5813f', 'BORIS WILNITSKY', 31.2, 3.8, 0.34, 0.222, 5.0, 0.004); letters(q, '#a5813f', 'PICTURE-GALLERY', 37.4, 3.8, 0.34, 0.222, 5.0, 0.004); for (const x of [28.4, 30.7, 33.0, 35.3, 37.6, 40.3]) hem(q, BLK, { x, w: 1.45, lo: 0, hi: 3.35, rise: 0.72 }, 0, 0.14, 0.07); q.detail(0.1, () => { for (let v = 0.18; v < L; v += 0.3) q.box(MILK, v - 0.07, v + 0.07, 7.85, 8.3, 0.02, 0.08); }); for (const [i, x] of X7s.entries()) for (const y of [8.95, 13.0, 16.75]) if (i % 1 === 0) field(q, MILK, x, 1.1, y - 0.14, y + 0.14); },
  }],
  rows: [
    { y: [4.2, 7.6], w: 1.2, lo: 4.6, hi: 7.0, frame: 0.16, sash: [2, 2] }, { y: [7.6, 12.6], w: 1.2, lo: 9.3, hi: 11.5, frame: 0.16, sill: true, head: 'slab', frieze: 0.22, out: 0.32, wall: MILK, sash: [2, 2], bays: Object.fromEntries([1, 4, 7, 10, 13].map((k) => [k, { head: 'gable' as const, rise: 0.36 }])) }, { y: [12.6, 16.4], w: 1.18, lo: 13.3, hi: 15.3, frame: 0.16, sill: true, head: 'slab', frieze: 0.18, out: 0.28, wall: MILK, sash: [2, 2] }, { y: [16.4, 21.5], w: 1.12, lo: 17.05, hi: 18.75, frame: 0.14, sill: true, head: 'slab', frieze: 0.1, out: 0.2, wall: MILK, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [7.6, 7.85], d: 0.12, under: 'none' }, { is: 'cornice', y: [8.3, 8.72], d: 0.3, under: 'none' }, { is: 'belt', y: [12.45, 12.62], d: 0.08 }, { is: 'cornice', y: [20.3, 21.52], d: 0.66, under: 'none' }],
});

// ---------------------------------------------------------------- Schulerstraße 9: grey, rough blocks, a row of heads and balusters under the first floor

const SLATE: Mat = '#c2c0ba', X9s = [1.95, 6.05, 10.15];
export const S9 = house({
  key: 'scs9', house: 'context-93', photos: ['commons:Wien 01 Schulerstraße a.jpg', 'commons:Haus-Schulerstraße 7-01.jpg'],
  top: 25.7, foot: 4.4, wall: SLATE, trim: '#cbc9c3', rough: SLATE, sashes: WHITE, ground: { course: 0.48, len: 0.9, deep: 0.07, from: 0.6, to: 4.2, foot: [0.6, 0.09, '#a3a19b'] },
  sides: [{ edges: seq(6, 1), L: 12.1, x: X9s, holes: [{ x: 6.05, w: 1.9, lo: -1, hi: 3.4, as: 'door', m: 'sash#4d4138', light: 'glass', ring: 0.2, out: 0.1 }, ...same<Hole>([1.95, 10.15], { w: 1.8, lo: 1.0, hi: 3.3, as: 'sash', m: WHITE, cols: 3, ring: 0.12 })], draw: (q, L) => { const S: Mat = '#cbc9c3'; q.box(S, 0, L, 8.15, 8.35, 0, 0.45, true); for (const x of [0.4, 3.9, 8.2, L - 0.4]) { mask(q, S, x, 8.0, 0.14, 0.5); bracket(q, S, x, 7.3, 8.15, 0, 0.42, 0.3); } q.detail(0.1, () => { for (let v = 0.25; v < L; v += 0.3) q.lathe(S, [[0.05, 8.38], [0.09, 8.55], [0.05, 8.8], [0.07, 8.98]], v, 0.28, 6); }); q.box(S, 0, L, 8.98, 9.12, 0.12, 0.42, true); for (const x of [0.4, 3.95, 8.15, L - 0.4]) for (let k = 0; k < 5; k++) q.box(S, x - 0.24, x + 0.24, 9.3 + k * 0.72, 9.75 + k * 0.72, 0, 0.12); } }],
  rows: [
    { y: [4.4, 8.4], w: 1.7, lo: 5.1, hi: 7.2, face: 'rough', course: 0.48, len: 0.9, deep: 0.06, frame: 0.12, sill: true, sash: [3, 2] }, { y: [8.4, 13.0], w: 1.7, lo: 9.4, hi: 11.8, frame: 0.16, sill: true, head: 'slab', frieze: 0.26, out: 0.32, sash: [3, 2] }, { y: [13.0, 17.0], w: 1.65, lo: 13.8, hi: 15.8, frame: 0.16, sill: true, head: 'slab', frieze: 0.18, out: 0.26, sash: [3, 2] }, { y: [17.0, 20.6], w: 1.6, lo: 17.7, hi: 19.5, frame: 0.14, sill: true, sash: [3, 2] }, { y: [20.6, 25.7], w: 1.55, lo: 21.3, hi: 22.9, frame: 0.14, sill: true, sash: [3, 2] },
  ],
  members: [{ is: 'cornice', y: [12.85, 13.05], d: 0.16, under: 'none' }, { is: 'belt', y: [20.45, 20.65], d: 0.1 }, { is: 'cornice', y: [24.3, 25.72], d: 0.72, under: 'none' }],
});

// ---------------------------------------------------------------- Schulerstraße 14, Domgasse 9 and Grünangergasse 2: white, arched windows with heads between two heavy cornices

const PEARL: Mat = '#cccac3', PEARL2: Mat = '#d2d0ca', X14 = even(1.55, 21.85, 9), X9d = even(1.5, 30.0, 13), X2g = even(1.6, 13.1, 5);
const rich14 = (q: Part, xs: number[], L: number): void => { q.detail(0.12, () => { for (let v = 0.3; v < L; v += 0.72) bracket(q, PEARL2, v, 7.75, 8.45, 0, 0.42, 0.2); for (let v = 0.12; v < L; v += 0.36) q.ball(PEARL2, [v, 13.62, 0.05], [0.12, 0.14, 0.05], 6); }); for (const x of xs) { mask(q, PEARL2, x, 12.35, 0.12, 0.36); q.detail(0.1, () => { for (const s of [-1, 1]) q.arc(PEARL2, x + s * 0.34, 12.45, 0.06, 0.15, 0, 0.07, 0, Math.PI * 1.7, 8); q.ball(PEARL2, [x, 9.05, 0.04], [0.34, 0.13, 0.05], 7); }); } };
export const S14 = house({
  key: 'scs14', house: 'r2468790', photos: ['commons:Wien 01 Schulerstraße a.jpg', 'commons:Domgasse 04.JPG', 'commons:Wien - Domgasse 1.jpg'],
  top: 25.5, foot: 4.4, wall: PEARL, trim: PEARL2, rough: PEARL, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.05, from: 0.8, to: 4.2, foot: [0.75, 0.08, '#aeaca5'] },
  sides: [
    { edges: [17], L: 14.7, x: X2g, rise: [[0, 28, 6.32, 28], [6.32, 25.98, 10.49, 25.98], [10.49, 25.96, 12.72, 28.6], [12.72, 28.77, 14.7, 26.4]], holes: barred(X2g, { lo: 1.3, hi: 3.4, w: 1.2 }), draw: (q, L) => rich14(q, X2g, L) },
    { edges: seq(16, 9), L: 10.4, x: [1.4, 3.8, 6.4, 8.9], rise: [[0, 26.4, 3.46, 26.4], [3.46, 25.9, 4.5, 25.9], [4.5, 29.2, 10.4, 29.3]], holes: barred([1.4, 3.8, 6.4, 8.9], { lo: 1.3, hi: 3.4, w: 1.1 }), draw: (q, L) => rich14(q, [1.4, 3.8, 6.4, 8.9], L) },
    { edges: [8], names: [[6.1, 'HOTEL DOMIZIL', 'hotel']], L: 23.4, x: X14, rise: [[0, 29.4, 23.4, 29.4]], bays: shops(X14.filter((_, i) => i !== 4), { w: 1.9, hi: 3.5, lo: 0.7, kind: 'restaurant', n: 2, m: 'metal#3c3c3a' }), holes: [{ x: X14[4], w: 1.8, lo: -1, hi: 3.6, arch: true, as: 'door', m: 'sash#4a3628', light: 'glass', ring: 0.22 }], rows: { 1: { w: 1.7, sash: [3, 1] } }, draw: (q, L) => { rich14(q, X14, L); for (const x of X14) { q.box(PEARL2, x - 0.7, x + 0.7, 26.35, 28.35, 0, 0.09); q.pane({ x, w: 1.05, lo: 26.6, hi: 28.1 }, 0.1, WHITE, 2, 2, 0.06); q.box(PEARL2, x - 0.8, x + 0.8, 26.3, 26.42, 0, 0.18); } q.box(PEARL2, 0, L, 29.1, 29.42, 0, 0.3, true); for (const x of X14) rails(q, IRON, x - 1.0, x + 1.0, 4.62, 0.65, 0.2, 0.13, 0.025); } },
    { edges: [18], L: 31.5, x: X9d, rise: [[25.3, 28, 31.5, 28]], holes: barred(X9d, { lo: 1.3, hi: 3.4, w: 1.2 }), draw: (q, L) => { rich14(q, X9d, L); for (const y of [1.1, 0.55]) q.limb(IRON, [0.5, y, 1.5], [L - 6, y, 1.5], 0.025, 0.025, 5); for (let v = 0.5; v < L - 6; v += 2.2) q.limb(IRON, [v, -0.5, 1.5], [v, 1.1, 1.5], 0.03, 0.03, 5); } },
  ],
  rows: [
    { y: [4.4, 8.4], w: 1.2, lo: 5.2, hi: 7.3, face: 'bands', course: 0.5, deep: 0.05, frame: 0.12, sill: true, sash: [2, 2] }, { y: [8.4, 13.4], w: 1.15, lo: 9.4, hi: 12.1, arch: true, frame: 0.18, sill: true, sash: [2, 2] }, { y: [13.4, 18.0], w: 1.15, lo: 14.5, hi: 16.6, frame: 0.14, sill: true, head: 'gable', frieze: 0.22, rise: 0.34, out: 0.32, sash: [2, 2] }, { y: [18.0, 21.6], w: 1.1, lo: 18.7, hi: 20.5, frame: 0.14, sill: true, head: 'slab', frieze: 0.12, out: 0.22, sash: [2, 2] }, { y: [21.6, 25.5], w: 1.05, lo: 22.1, hi: 23.6, frame: 0.12, sill: true, sash: [2, 2] },
  ],
  members: [{ is: 'cornice', y: [8.4, 8.8], d: 0.5, under: 'none' }, { is: 'cornice', y: [13.35, 13.95], d: 0.3, under: 'none' }, { is: 'belt', y: [21.45, 21.65], d: 0.1 }, { is: 'cornice', y: [24.3, 25.52], d: 0.8, under: 'corbels', step: 0.8 }],
});

// ---------------------------------------------------------------- Kumpfgasse 3: old and narrow, weathered plaster, swung hoods, gate and door with steps

const DUST: Mat = '#c3baa7', DUST2: Mat = '#b5ab96', X3 = [1.7, 4.3, 6.9];
export const K3 = house({
  key: 'sck3', house: 'context-325', photos: ['commons:Haus-Kumpfgasse 3-01.jpg'],
  top: 19.4, foot: 5.0, wall: DUST, trim: DUST2, base: '#c8c1b1', sashes: 'sash#4e4339', ground: { course: 0.46, len: 60, deep: 0.035, from: 1.1, to: 4.4, foot: [1.0, 0.05, '#aaa08c'] },
  sides: [{
    edges: [0], L: 8.5, x: X3, rise: [[0, 19.38, 5.16, 24.38], [5.16, 24.38, 8.5, 21.2]], holes: [{ x: 1.75, w: 1.8, lo: -1, hi: 3.5, arch: true, as: 'door', m: 'sash#4a3426', light: 'wood', ring: 0.12 }, { x: 4.9, w: 1.4, lo: -1, hi: 3.35, as: 'door', m: 'sash#4a3426', light: 'glass', ring: 0.22, out: 0.08 }],
    draw: (q, L) => { const c = 4.9; for (const s of [-1, 1]) bracket(q, DUST2, c + s * 0.95, 3.3, 4.2, 0, 0.42, 0.24); q.box(DUST2, c - 1.3, c + 1.3, 4.2, 4.42, 0, 0.55, true); q.box('#26355c', c - 0.15, c + 0.15, 3.62, 3.9, 0, 0.06); for (const [x, w] of [[1.75, 2.2], [4.9, 1.9]]) for (let k = 0; k < 3; k++) q.box('#b7b3a8', x - w / 2 - 0.1 * (2 - k), x + w / 2 + 0.1 * (2 - k), -0.6, -0.02 - (2 - k) * 0.15, 0, 0.35 + (2 - k) * 0.3, true); q.box('metal#2e2c2a', 6.5, 7.5, 0.95, 2.75, 0.01, 0.09); for (const x of [0.32, L - 0.32]) for (const [a, b] of [[5.4, 9.0], [9.5, 12.8], [13.3, 16.2], [16.7, 18.6]] as Pt2[]) field(q, '#cbc4b4', x, 0.44, a, b); for (const x of X3) { swan(q, DUST2, x, 8.35, 0.95); field(q, DUST2, x, 1.15, 5.35, 5.75); field(q, DUST2, x, 1.15, 9.45, 9.85); } },
  }],
  rows: ([[5.0, 9.2, 6.0, 8.2], [9.2, 13.0, 10.1, 12.1], [13.0, 16.4, 13.7, 15.5], [16.4, 19.4, 16.9, 18.2]] as const).map(([a, b, lo, hi], i): FrontRow => ({ y: [a, b], w: 1.15, lo, hi, frame: 0.13, sill: true, head: i === 1 ? 'slab' : 'none', frieze: 0.14, out: 0.24, sash: [2, 3] })),
  members: [{ is: 'cornice', y: [4.75, 5.1], d: 0.16, under: 'none' }, { is: 'cornice', y: [18.6, 19.42], d: 0.42, under: 'none' }],
});
