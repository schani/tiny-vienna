import { Part, type Mat } from '../../heroes/iconicKit';
import { caryatid } from '../../heroes/palaceKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters } from './herrengassePieces';
import { cartouche, eye } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { arches, archway, blocks, corbels, DARK, field, loggia, OAK, pil, railing, scrolls, steps, trellis, UMBRA, WHITE } from './ringPieces';
import { eaves, house } from './viertelKit';

/** Kärntner Ring, second part, after photographs of Commons. */

// ---------------------------------------------------------------- no. 17 (Schwarzenbergstraße 12), Palais Zeppezauer with the Café Schwarzenberg: ochre, the middle block stands out, balusters with statues and arms over it

const OCHRE: Mat = '#c9bfa3', OCHRE2: Mat = '#cfc5aa', CAFE: Mat = '#d8ceae', PHARM: Mat = '#aaa9a4', M17 = [2.1, 5.1, 8.15, 11.2, 14.3], Z17 = [1.5, 3.55, 5.6, 7.65, 9.7, 11.75, 13.8, 15.9, 18.75, 21.0, 23.2];
/** arches of the ground floor with long wedges, and ledges between the storeys */
const wing17 = (q: Part, L: number, xs: number[], w: number, m: Mat, skip: number[] = []): void => {
  for (const x of xs) if (!skip.includes(x)) { archway(q, m, x, w, 4.2, { rim: 0.12, d: 0.07, key: 0 }); for (const k of [-3, -2, -1, 0, 1, 2, 3]) { const a = (k * 24 * Math.PI) / 180, r0 = w / 2 + 0.13, r1 = r0 + (k ? 0.36 : 0.5), t = 0.17, c = 4.2 - w / 2; q.prism(m, [[x + Math.sin(a - t) * r0, c + Math.cos(a - t) * r0], [x + Math.sin(a - t * 0.94) * r1, c + Math.cos(a - t * 0.94) * r1], [x + Math.sin(a + t * 0.94) * r1, c + Math.cos(a + t * 0.94) * r1], [x + Math.sin(a + t) * r0, c + Math.cos(a + t) * r0]].reverse() as [number, number][], 0, k ? 0.07 : 0.14); } }
  steps(q, m, 0, L, 4.84, [[0.1, 0.1], [0.1, 0.18]]); steps(q, OCHRE2, 0, L, 5.5, [[0.1, 0.12], [0.12, 0.2]]);
};
const frieze17 = (q: Part, L: number, xs: number[]): void => { xs.forEach((x, i) => { const a = i ? (xs[i - 1] + x) / 2 : Math.max(0.25, x - 1.2); eye(q, OCHRE2, a, 23.75, 0.17, 0.02); if (i < xs.length - 1 || L - x > 1) q.detail(0.1, () => { scrolls(q, OCHRE2, a + 0.4, Math.min(L - 0.2, (xs[i + 1] ?? L) - 0.6 + (xs[i + 1] ? 0 : 0.4)), 23.75, 0.3); }); }); q.box(OCHRE2, 0, L, 23.3, 23.42, 0, 0.08); q.box(OCHRE2, 0, L, 24.1, 24.22, 0, 0.08); eaves(q, L, 25.42, 0.85, 0.25, -0.5, 'metal#8d6b52'); };
const cafe17 = (xs: number[], w = 1.75) => arches(xs, w, 4.2, { kind: 'cafe', m: 'sash#4b3021', lo: 0.55 });
export const K17r = house({
  key: 'rk17', house: 'r2406495', photos: ['commons:Kaerntnerring17.jpg', 'commons:Palais Zeppezauer (cropped).jpg'],
  top: 25.4, foot: 5.72, wall: OCHRE, trim: OCHRE2, rough: OCHRE, base: CAFE, sashes: WHITE, ground: { course: 0.46, len: 60, deep: 0.035, from: 0.7, to: 4.9, foot: [0.7, 0.07, '#b9b0a0'] },
  sides: [
    { edges: [7], L: 10.4, x: [1.5, 4.0, 6.4, 8.8], ground: { wall: PHARM, trim: PHARM }, holes: arches([1.5, 4.0, 6.4, 8.8], 1.6, 4.2, { kind: 'pharmacy', m: 'metal#3b4a45', lo: 0.6 }), draw: (q, L) => { wing17(q, L, [1.5, 4.0, 6.4, 8.8], 1.6, PHARM); frieze17(q, L, [1.5, 4.0, 6.4, 8.8]); letters(q, '#8c2626', 'APOTHEKE', 5.2, 5.24, 0.3, 0.1, 6, 0.1, false); } },
    { edges: [6], L: 8.7, x: [1.3, 4.2, 7.0], ground: { wall: PHARM, trim: PHARM }, holes: arches([1.3, 4.2, 7.0], 1.75, 4.2, { kind: 'pharmacy', m: 'metal#3b4a45', lo: 0.6 }), names: [], draw: (q, L) => { wing17(q, L, [1.3, 4.2, 7.0], 1.75, PHARM); frieze17(q, L, [1.3, 4.2, 7.0]); letters(q, '#8c2626', 'INTERNATIONALE APOTHEKE', 4.4, 5.24, 0.28, 0.1, 7.6, 0.1, false); } },
    { edges: [5], L: 3.5, x: [1.7], holes: [{ x: 1.7, w: 1.5, lo: 0.7, hi: 4.2, arch: true, as: 'sash', m: 'sash#4b3021', ring: 0 }], draw: (q, L) => { wing17(q, L, [1.7], 1.5, CAFE); frieze17(q, L, [1.7]); } },
    { edges: [4, 3], L: 16.5, x: M17, holes: [{ x: 8.15, w: 2.0, lo: -1, hi: 4.3, arch: true, as: 'door', m: 'sash#3a2a22', light: 'glass', ring: 0, deep: 0.55 }, ...cafe17([11.2, 14.3], 1.95)], bays: [{ x: 3.35, w: 5.2, hi: 4.4, lo: 0.4, kind: 'cafe', n: 3, doors: [], m: 'metal#8c8a84' }],
      rows: { 4: { bays: Object.fromEntries(M17.map((_, i) => [i, { head: 'crest' as const, rise: 0.22, frieze: 0.05 }])) } },
      draw: (q, L) => {
        const S = OCHRE2; wing17(q, L, [11.2, 14.3], 1.95, CAFE); archway(q, S, 8.15, 2.0, 4.3, { rim: 0.26, d: 0.12, head: true, impost: 0.4 }); for (const s of [-1, 1]) q.box(S, 8.15 + s * 1.62 - 0.24, 8.15 + s * 1.62 + 0.24, -0.6, 4.4, 0, 0.16, true);
        for (const s of [-1, 1]) bracket(q, S, 8.15 + s * 1.62, 4.4, 5.62, 0, 1.0, 0.42); bracket(q, S, 8.15, 4.75, 5.62, 0, 0.7, 0.34); steps(q, S, 6.1, 10.2, 5.6, [[0.12, 1.12], [0.14, 1.26]]); railing(q, S, 6.2, 10.1, 5.86, 1.16, 0.85);
        // second floor: panelled strips with discs; fourth floor: Corinthian pilasters
        const at = [0.42, ...M17.slice(0, 4).map((x, i) => (x + M17[i + 1]) / 2), L - 0.42];
        for (const x of at) { q.box(S, x - 0.38, x + 0.38, 11.35, 15.2, 0, 0.1, true); field(q, S, x - 0.26, x + 0.26, 11.7, 12.7, 0.15, 0.05); field(q, S, x - 0.26, x + 0.26, 13.75, 14.8, 0.15, 0.05); q.arc(S, x, 13.22, 0.17, 0.27, 0.1, 0.18, 0, Math.PI * 2, 14); q.ball(S, [x, 13.22, 0.12], [0.11, 0.11, 0.07], 7); pil(q, S, x, 0.62, 19.95, 23.35, 0.14, { leafy: true }); q.box(S, x - 0.42, x + 0.42, 15.95, 16.4, 0, 0.08, true); }
        steps(q, S, 0, L, 23.35, [[0.2, 0.16], [0.14, 0.24]]); blocks(q, S, 0, L, 24.05, 24.25, 0.3, 0.36, 0.18);
        // attic: balusters in fields, vases at the ends, two figures and the arms between boys
        q.box(S, 0.1, L - 0.1, 25.4, 25.62, -0.35, 0.12, true); const posts = [0.55, 3.5, 6.35, 10.15, 13.0, L - 0.55]; for (const x of posts) { q.box(S, x - 0.4, x + 0.4, 25.62, 26.9, -0.35, 0.1, true); q.box(S, x - 0.46, x + 0.46, 26.9, 27.05, -0.4, 0.16, true); }
        for (const [a, b] of [[0, 1], [1, 2], [3, 4], [4, 5]]) q.balustrade(S, posts[a] + 0.4, posts[b] - 0.4, 25.62, 1.3, -0.1); q.box(S, 6.75, 9.75, 25.62, 27.0, -0.35, 0.02, true); field(q, S, 6.95, 9.55, 25.8, 26.8, 0.06); q.box(S, 6.4, 10.1, 27.0, 27.12, -0.4, 0.14, true); const G: Mat = '#bdb8ab';
        for (const x of [0.55, L - 0.55]) { q.urn(G, x, 27.05, -0.12, 1.25); q.balustrade(S, x - 0.01, x + 0.01, 25.62, 0.01, -0.1); } for (const x of [3.5, 13.0]) q.figure(G, x, 27.05, -0.12, 1.9, { reach: [x < 8 ? 0.3 : -0.3, 1.0, 0.2] });
        q.prism(G, [[6.9, 27.12], [9.4, 27.12], [9.0, 27.5], [8.15, 27.62], [7.3, 27.5]], -0.3, 0.05); q.arc(G, 8.15, 28.25, 0.5, 0.68, -0.22, 0.08, 0, Math.PI * 2, 18); q.lathe(G, [[0.0, 0], [0.01, 0]], 8.15, -0.1, 4); q.ball('metal#b08d3e', [8.15, 28.25, -0.12], [0.5, 0.5, 0.14], 10); q.ball(G, [8.15, 29.0, -0.1], [0.26, 0.2, 0.16], 7); for (const s of [-1, 1]) q.figure(G, 8.15 + s * 1.0, 27.45, -0.1, 1.45, { seated: true, reach: [-s * 0.4, 0.9, 0.1] });
        for (const s of [0, 1]) q.on(s ? [L - 0.1, 0] : [0.1, -3.2], s ? [L - 0.1, -3.2] : [0.1, 0], (p, l) => { p.box(S, 0, l, 25.4, 25.62, -0.3, 0.1, true); p.balustrade(S, 0.1, l - 0.4, 25.62, 1.3, -0.1); });
      } },
    { edges: [2], L: 3.5, x: [1.75], holes: cafe17([1.75], 1.6), draw: (q, L) => { wing17(q, L, [1.75], 1.6, CAFE); frieze17(q, L, [1.75]); } },
    { edges: [1], L: 8.9, x: [1.7, 4.6, 7.3], holes: cafe17([1.7, 4.6, 7.3], 1.95).map((h, i) => (i === 1 ? { ...h, as: 'glazed' as const, lo: -1 } : h)), draw: (q, L) => {
      wing17(q, L, [1.7, 4.6, 7.3], 1.95, CAFE); frieze17(q, L, [1.7, 4.6, 7.3]);
      const cloth: Mat = 'cloth#b9b3a6'; q.quad(cloth, [0.1, 3.7, 2.9], [L + 0.2, 3.7, 2.9], [L + 0.2, 5.3, 0.1], [0.1, 5.3, 0.1]); q.quad('cloth#8e8a80', [L + 0.2, 3.66, 2.9], [0.1, 3.66, 2.9], [0.1, 5.26, 0.1], [L + 0.2, 5.26, 0.1]); q.box(cloth, 0.1, L + 0.2, 3.42, 3.72, 2.88, 2.91); letters(q, '#4d3524', 'Café Schwarzenberg', 4.6, 3.57, 0.2, 2.912, 4.4, 0.004); for (const x of [0.15, 4.5, L + 0.1]) q.limb('metal#6b665c', [x, 3.2, 0.1], [x, 3.72, 2.85], 0.025, 0.025, 5);
    } },
    { edges: [0], L: 24.7, x: Z17, holes: [...cafe17(Z17.slice(0, 6), 1.45), { x: 13.8, w: 1.5, lo: -1, hi: 4.2, arch: true, as: 'door', m: UMBRA, light: 'glass', ring: 0, deep: 0.45 }, ...cafe17([15.9], 1.45), ...arches([18.75, 21.0, 23.2], 1.5, 4.2, { kind: 'generic', m: DARK, lo: 0.5 })], out: [[7.55, 11, 0.28]], draw: (q, L) => { wing17(q, L, Z17, 1.45, CAFE); frieze17(q, 17.3, Z17.slice(0, 8)); { const e = new Part(); frieze17(e, 7.4, [1.45, 3.7, 5.9]); q.add(e, 17.3, 0, 0.28); } q.figure('#bdb8ab', L - 0.5, 25.6, -0.1, 1.8, {}); q.box(OCHRE2, L - 0.9, L - 0.1, 25.4, 25.6, -0.5, 0.2, true); } },
  ],
  rows: plainRow([[5.72, 11.1, 7.0, 9.85], [11.1, 15.8, 12.1, 14.55], [15.8, 20.0, 16.5, 18.9], [20.0, 25.4, 20.65, 22.5]], { w: 1.15, sash: [2, 2], frame: 0.17, sill: true }, [{ face: 'joints', course: 0.58, len: 60, deep: 0.05, head: 'key' }, { face: 'joints', course: 0.62, len: 1.3, deep: 0.02, frieze: 0.2 }, { head: 'slab', frieze: 0.36, out: 0.36, carved: true }, { head: 'crest', rise: 0.2, frieze: 0.05 }]),
  members: [{ is: 'cornice', y: [10.6, 11.15], d: 0.42, under: 'corbels', step: 0.42 }, { is: 'cornice', y: [15.35, 15.85], d: 0.34, under: 'teeth' }, { is: 'cornice', y: [24.3, 25.42], d: 1.05, under: 'none' }],
});

// ---------------------------------------------------------------- no. 3, Palais Gomperz: pale yellow, loggias with Ionic columns one over the other in the middle, four women on consoles carry the lowest

const PALE: Mat = '#d5ceb1', PALE2: Mat = '#dad4ba', X3 = [1.7, 4.4, 7.45, 10.2, 12.65, 15.05, 17.8, 20.95, 24.2], C3 = [11.42, 13.85], E3: [number, number] = [8.75, 16.5];
/** arched window between fluted pilasters under a straight hood, carved panel below the sill */
const arched3 = (q: Part, x: number, lo: number, hi: number, w: number): void => {
  const S = PALE2, r = w / 2 + 0.1; for (const s of [-1, 1]) pil(q, S, x + s * (r + 0.13), 0.26, lo, hi - w / 2, 0.09, { flutes: true, base: false }); q.arc(S, x, hi - w / 2, w / 2 + 0.02, r + 0.24, 0, 0.09, 0, Math.PI, 16); q.arc(S, x, hi - w / 2, r + 0.14, r + 0.28, 0, 0.14, 0, Math.PI, 16);
  q.box(S, x - r - 0.42, x + r + 0.42, hi + 0.42, hi + 0.55, 0, 0.2, true); q.box(S, x - r - 0.5, x + r + 0.5, hi + 0.55, hi + 0.68, 0, 0.32, true);
  q.box(S, x - r - 0.42, x + r + 0.42, lo - 0.14, lo, 0, 0.18, true); q.box(S, x - r - 0.32, x + r + 0.32, lo - 0.66, lo - 0.14, 0, 0.05); stucco(q, S, x, lo - 0.4, 1.0);
};
export const K3r = house({
  key: 'rk3', house: 'r151159', photos: ['commons:Kaerntnerring3.jpg', 'commons:Palais Gomperz Sep 2006 005.jpg'],
  top: 26.5, foot: 4.7, wall: PALE, trim: PALE2, rough: PALE, base: PALE, sashes: WHITE, ground: { course: 0.5, len: 60, deep: 0.025, from: 0.4, to: 4.3, foot: [0.4, 0.06, '#a29c8f'] },
  sides: [{
    edges: [18, 17], L: 26.2, x: X3, names: [[4.4, 'HEMPS VIENNA', 'gift'], [9.4, 'HOUSE OF PRESENTS', 'gift'], [16.4, 'APAPIKA', 'restaurant'], [19.2, 'TRAFIK WEINBÖRMEIR', 'tobacco'], [21.8, 'NOODLEZ', 'fastfood']],
    bays: [{ x: 1.9, w: 2.4, hi: 3.7, lo: 0.6, kind: 'gift', n: 2, m: 'metal#4c4f52' }, { x: 5.4, w: 3.0, hi: 4.0, lo: 0.4, kind: 'gift', n: 3, doors: [1], m: 'metal#2a2a2b', board: 'x', bm: '#26282a', ink: '#ded9cc', bh: 0.85 }, { x: 9.35, w: 3.0, hi: 4.0, lo: 0.4, kind: 'gift', n: 3, doors: [2], m: 'metal#b9b8b3', board: 'x', bm: '#d9d8d2', ink: '#34363a', bh: 0.8 }, { x: 16.3, w: 2.9, hi: 3.7, lo: 0.5, kind: 'restaurant', n: 3, doors: [1], m: 'metal#8f918f' }, { x: 19.7, w: 2.7, hi: 4.0, lo: 0.7, kind: 'tobacco', n: 2, doors: [1], m: 'metal#4a2c26', board: 'x', bm: '#47251f', ink: '#e4ddcd', bh: 0.8 }, { x: 23.6, w: 3.6, hi: 4.0, lo: 0.5, kind: 'fastfood', n: 3, doors: [1], m: 'metal#54585a', board: 'x', bm: '#cfd1cb', ink: '#3c4145', bh: 0.8 }],
    holes: [{ x: 12.6, w: 2.1, lo: -1, hi: 3.55, as: 'way', ring: 0, m: OAK, deep: 1.0 }],
    rows: { 1: { bays: Object.fromEntries([3, 4, 5].map((i) => [i, { w: 1.6 }])) }, ...Object.fromEntries([[2, 9.3], [3, 13.85], [4, 18.15]].map(([k, lo]) => [k, { bays: Object.fromEntries([3, 4, 5].map((i) => [i, { w: 1.4, lo: lo - 0.45, sash: [2, 3] as [number, number] }])) }])), 5: { bays: Object.fromEntries([3, 4, 5].map((i) => [i, { lo: 21.95, hi: 23.75, frame: 0.1, sill: false }])) } },
    draw: (q, L) => {
      const S = PALE2, G: Mat = '#d8d2bd';
      // door in its grey surround, marble pillars beside it
      for (const s of [-1, 1]) q.box('#9b9a96', 12.6 + s * 1.32 - 0.27, 12.6 + s * 1.32 + 0.27, -0.6, 3.9, 0, 0.16, true); q.box('#a5a4a0', 10.98, 14.22, 3.55, 4.4, 0, 0.22, true); q.box('#2b3672', 12.35, 12.85, 4.0, 4.3, 0.22, 0.24, true);
      for (const x of [14.6, 18.05]) { q.box('#8b8882', x - 0.22, x + 0.22, -0.6, 3.75, 0, 0.12, true); bracket(q, '#8b8882', x, 3.75, 4.45, 0, 0.5, 0.4); }
      steps(q, S, 0, L, 4.45, [[0.12, 0.08], [0.13, 0.18]]);
      // mezzanine: masks at the piers, low rails, four women with scrolls over their heads
      for (const x of [3.05, 5.95, 19.4, 22.55]) stucco(q, S, x, 7.45, 0.7); for (const x of X3) trellis(q, x - 0.78, x + 0.78, 5.12, 0.62, -0.02, 'iron#c9c8c2');
      for (const [i, x] of [E3[0] + 0.25, ...C3, E3[1] - 0.25].entries()) { q.box(S, x - 0.36, x + 0.36, 4.7, 4.98, 0, 0.62, true); caryatid(q, G, x, 4.98, 0.34, 2.2, 0, i % 2 ? 1 : -1); q.box(S, x - 0.3, x + 0.3, 7.2, 7.34, 0, 0.6, true); bracket(q, S, x, 7.34, 8.28, 0, 0.95, 0.42); }
      q.box(S, E3[0] - 0.25, E3[1] + 0.25, 8.28, 8.42, 0, 1.12, true);
      loggia(q, S, E3[0], E3[1], C3, 8.68, 12.3, 0.85, { r: 0.18, h: 1.0, floor: 0.26, lintel: 0.4 }); loggia(q, S, E3[0], E3[1], C3, 13.2, 16.6, 0.72, { r: 0.165, floor: 0.2 }); loggia(q, S, E3[0], E3[1], C3, 17.5, 20.7, 0.62, { r: 0.155, floor: 0.2, lintel: 0.4 }); loggia(q, S, E3[0], E3[1], C3, 21.65, 24.0, 0.54, { r: 0.13, h: 0.85, floor: 0.2, lintel: 0.3 });
      for (const [lo, hi] of [[9.3, 11.75], [13.85, 16.0], [18.15, 20.1]]) for (const [i, x] of X3.entries()) if (i < 3 || i > 5) arched3(q, x, lo, hi, 1.15); else { q.arc(S, x, hi - 0.7, 0.74, 1.0, 0, 0.1, 0, Math.PI, 16); q.box(S, x - 0.14, x + 0.14, hi + 0.02, hi + 0.42, 0, 0.2, true); for (const s of [-1, 1]) q.box(S, x + s * 0.95 - 0.16, x + s * 0.95 + 0.16, hi - 0.85, hi - 0.7, 0, 0.12, true); }
      // strips between the pairs of axes, belts breaking round them
      for (const x of [0.4, 3.05, 5.95, 19.4, 22.55, L - 0.4]) { for (const [a, b] of [[8.7, 12.45], [13.2, 16.75], [17.5, 20.85], [21.65, 24.05]]) pil(q, S, x, 0.52, a, b, 0.1, { base: false, bands: x < 1 || x > 25 ? 0.42 : undefined }); for (const [a, d] of [[8.4, 0.34], [12.95, 0.26], [17.25, 0.26], [21.35, 0.24]]) q.box(S, x - 0.36, x + 0.36, a - 0.28, a + 0.1, 0, d + 0.1, true); }
      for (const [i, x] of X3.entries()) if (i < 3 || i > 5) { q.box(S, x - 0.75, x + 0.75, 21.75, 22.15, 0, 0.05); stucco(q, S, x, 21.95, 0.7); }
      scrolls(q, S, 0.2, L - 0.2, 24.32, 0.4); blocks(q, S, 0, L, 24.62, 24.74, 0.12, 0.2, 0.1);
      const posts = [0.35, 2.9, 3.6, 5.6, 6.3, 8.5, 9.1, 11.42, 13.85, 16.2, 16.8, 19.1, 19.8, 22.2, 22.9, L - 0.35]; for (const x of posts) q.box(S, x - 0.3, x + 0.3, 25.5, 26.5, 0, 0.3, true); for (let i = 0; i < posts.length - 1; i++) if (posts[i + 1] - posts[i] > 1) q.balustrade(S, posts[i] + 0.3, posts[i + 1] - 0.3, 25.5, 0.98, 0.16); q.box(S, 0, L, 26.38, 26.52, 0, 0.34, true);
    },
  }],
  rows: plainRow([[4.7, 8.4, 5.1, 7.05], [8.4, 13.0, 9.3, 11.75], [13.0, 17.3, 13.85, 16.0], [17.3, 21.45, 18.15, 20.1], [21.45, 26.5, 22.25, 23.75]], { w: 1.15, sash: [2, 3], frame: 0, sill: false, face: 'joints', course: 0.44, len: 1.7, deep: 0.018 }, [{ w: 1.5, frame: 0.08, sash: [2, 5] }, { arch: true }, { arch: true }, { arch: true }, { frame: 0.2, sill: true, sash: [2, 2] }]),
  members: [{ is: 'cornice', y: [8.05, 8.45], d: 0.34, under: 'teeth' }, { is: 'cornice', y: [12.7, 13.0], d: 0.26, under: 'none' }, { is: 'cornice', y: [17.0, 17.3], d: 0.26, under: 'none' }, { is: 'cornice', y: [21.15, 21.45], d: 0.24, under: 'none' }, { is: 'cornice', y: [24.75, 25.5], d: 0.75, under: 'none' }],
});
