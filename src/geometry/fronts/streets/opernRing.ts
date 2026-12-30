import { Part, type Mat } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import type { FrontRow } from '../plan';
import { hang } from '../signs';
import { letters, type Hole } from './herrengassePieces';
import { plainRow, stucco } from './krugerPieces';
import { frieze, herm, peak, proud, ribbons, rolled, shelf, sprig } from './opernPieces';
import { archway, corbels, DARK, gable, OAK, scrolls, terrace } from './ringPieces';
import { eaves, even, house, pipe, type Side } from './viertelKit';

/** Opernring 7 and 13 to 15, two houses by one hand: wide windows with half figures at the corners, small gables in a row between them. After photographs of Commons, Panoramax and KartaView, see photos.md. */

type Ends = 'stone' | 'iron' | 'none';
interface Twin { S: Mat; W: Mat; wide: Array<[number, Ends]>; /** heights of the storeys less those of no. 13 */ dy: number; }
const FLOORS = (d: number): FrontRow[] => plainRow([[5.0 + d, 8.95 + d, 5.85 + d, 8.05 + d], [8.95 + d, 13.55 + d, 9.95 + d, 12.35 + d], [13.55 + d, 17.75 + d, 14.3 + d, 16.45 + d], [17.75 + d, 22.15 + d, 18.35 + d, 20.4 + d], [22.15 + d, 26.4 + d, 22.4 + d, 24.3 + d]],
  { w: 1.12, frame: 0.12, sash: [2, 3], sill: false, face: 'joints', course: 0.52, len: 60, deep: 0.014 },
  [{ frame: 0.17, course: 0.6 }, { head: 'gable', frieze: 0.5, rise: 0.36, out: 0.34, frame: 0.1 }, { head: 'slab', frieze: 0.36, out: 0.3 }, { head: 'slab', frieze: 0.3, out: 0.26 }, { head: 'slab', frieze: 0.12, out: 0.16 }]);
/** what the storeys have on one side: `xs` all axes, `wide` those of the wide windows */
const twin = (q: Part, L: number, xs: number[], { S, W, wide, dy: d }: Twin, x1 = L): void => {
  const at = (x: number): Ends | undefined => wide.find(([v]) => Math.abs(v - x) < 0.1)?.[1], edges = [0, ...wide.flatMap(([x]) => [x - 2.3, x + 2.3]), x1];
  for (let i = 0; i < edges.length; i += 2) { const [a, b] = [edges[i], edges[i + 1]]; if (b - a < 1) continue; ribbons(q, S, a, b, 9.2 + d, 9.72 + d); q.detail(0.1, () => { const n = Math.round((b - a) / 0.24); for (let k = 0; k < n; k++) q.box(S, a + (k + 0.25) * 0.24, a + (k + 0.75) * 0.24, 17.95 + d, 18.12 + d, 0, 0.07); }); q.box(S, a, b, 18.12 + d, 18.24 + d, 0, 0.11, true); q.box(S, a, b, 17.88 + d, 17.95 + d, 0, 0.08); }
  for (const x of xs) {
    const how = at(x); if (!how) { for (const s of [-1, 1]) { q.box(S, x + s * 0.86 - 0.12, x + s * 0.86 + 0.12, 9.78 + d, 12.5 + d, 0, 0.05); bracket(q, S, x + s * 0.86, 12.4 + d, 12.85 + d, 0, 0.18, 0.16); bracket(q, S, x + s * 0.72, 16.45 + d, 16.9 + d, 0, 0.16, 0.13); q.box(S, x + s * 0.86 - 0.13, x + s * 0.86 + 0.13, 13.55 + d, 14.12 + d, 0, 0.07); } q.box(S, x - 0.7, x + 0.7, 13.62 + d, 14.08 + d, 0, 0.02); sprig(q, S, x, 13.84 + d, 0.62, 0.36); sprig(q, S, x, 12.7 + d, 0.62, 0.3, 0.1); sprig(q, S, x, 16.75 + d, 0.6, 0.22, 0.08); peak(q, S, x, 17.18 + d); peak(q, S, x, 21.05 + d, 0.28, 0.2); q.detail(0.08, () => { q.ball(S, [x, 24.72 + d, 0.12], 0.07, 5); for (const s of [-1, 1]) q.ball(S, [x + s * 0.5, 24.68 + d, 0.12], 0.05, 5); }); continue; }
    const p = new Part(); // stands before the wall with the rest of its bay
    shelf(p, S, x, 1.62, 13.0 + d, 0.5); for (const s of [-1, 1]) { herm(p, S, x + s * 1.3, 14.15 + d, 0, 2.85, s as 1 | -1); p.box(S, x + s * 1.3 - 0.24, x + s * 1.3 + 0.24, 13.55 + d, 14.12 + d, 0, 0.12, true); bracket(p, S, x + s * 1.05, 20.6 + d, 21.05 + d, 0, 0.2, 0.17); } p.box(S, x - 1.55, x + 1.55, 16.95 + d, 17.05 + d, 0, 0.36); gable(p, S, W, x, 17.05 + d, 1.75, 0.55, 0.52); q.detail(0.1, () => stucco(p, S, x, 16.72 + d, 1.1));
    ribbons(p, S, x - 1.02, x + 1.02, 13.6 + d, 14.08 + d, 0.03, 0.46); p.box(S, x - 1.4, x + 1.4, 17.88 + d, 18.0 + d, 0, 0.12, true);
    if (how === 'none') ribbons(p, S, x - 1.3, x + 1.3, 9.2 + d, 9.72 + d, 0.03); else { terrace(p, S, x - 2.05, x + 2.05, 9.32 + d, 1.25, [x - 1.72, x + 1.72], { drop: 1.15, w: 0.42, rail: how === 'iron' ? 'iron' : 'rings', h: 0.92, posts: how === 'iron' ? [] : [x - 1.92, x - 0.7, x + 0.7, x + 1.92] }); bracket(p, S, x, 8.35 + d, 9.02 + d, 0, 0.75, 0.3); }
    q.detail(0.08, () => { for (const s of [-1, 0, 1]) p.ball(S, [x + s * 0.5, 24.72 + d, 0.12], 0.07, 5); });
    q.add(p, 0, 0, 0.1);
  }
  frieze(q, S, 0.1, x1 - 0.1, 25.02 + d, 0.34, 0.03); eaves(q, L, 26.4 + d, 0.75, 0.55, -0.9, 'metal#75797a');
};
const wideRows = (n: number[], w: number): Record<string, Partial<FrontRow>> => { const all = (o: object): Partial<FrontRow> => ({ bays: Object.fromEntries(n.map((i) => [i, o])) }); return { 1: all({ w: 2.75, parts: 2, post: 0.62, frame: 0.17, sash: undefined }), 2: all({ w, sash: [3, 2], head: 'none', frame: 0.14 }), 3: all({ w, sash: [3, 2], head: 'none', frame: 0.12 }), 4: all({ w: w - 0.1, sash: [3, 3], head: 'swung', frieze: 0.34, out: 0.34, frame: 0.14 }), 5: all({ w: w - 0.1, sash: [3, 3], head: 'slab', frieze: 0.14, out: 0.2 }) }; };

// ---------------------------------------------------------------- no. 7 and Operngasse 10: deep cream, brown windows; the pastry shop at the corner

const W7: Mat = '#cdbd9c', S7: Mat = '#d2c4a5', BR: Mat = 'sash#4a3930', d7 = -0.5, BLK: Mat = '#33332f', GRAN: Mat = '#4d4e4c', PINK: Mat = '#c08894';
const X7 = [...even(1.4, 15.9, 7), 19.9], N7 = [2.75, ...even(6.7, 18.6, 6), 22.45];
const t7 = (wide: Twin['wide']): Twin => ({ S: S7, W: W7, wide, dy: d7 });
/** its long name in bent neon letters over the door at the corner */
const aida = (q: Part, x: number, y: number, z: number): void => { letters(q, 'metal#8f5f69', 'Aida', x, y, 1.15, z, 9, 0.12, false); letters(q, PINK, 'Aida', x + 0.02, y + 0.02, 1.13, z + 0.12, 9, 0.05, false); };
/** white blossoms over the entrance */
const blossom = (q: Part, x0: number, x1: number, y: number, z: number): void => { q.box('#59614c', x0, x1, y - 0.12, y + 0.12, z - 0.3, z, true); q.detail(0.12, () => { const n = Math.round((x1 - x0) * 16); for (let k = 0; k < n; k++) { const h = (v: number): number => { const r = Math.sin(k * 12.9 + v * 78.2) * 43758.5; return r - Math.floor(r); }; q.ball(h(1) < 0.72 ? '#d9d8d0' : '#66705a', [x0 + ((k + h(2)) / n) * (x1 - x0), y - 0.2 + h(3) * 0.45, z - 0.12 + h(4) * 0.22], 0.05 + h(5) * 0.05, 4); } }); };
const pane7 = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.55, hi: 3.25, as: 'shop', kind: 'sweets', m: 'metal#2f2e2c', ring: 0, cols: 1, ...o });
export const Op7 = house({
  key: 'op7', house: 'r1802133', photos: ['commons:Opernring7.jpg', 'kartaview:2475378073', 'kartaview:2475656745', 'kartaview:2475654377'], top: 25.9, foot: 4.5, wall: W7, trim: S7, rough: W7, base: '#cbbd9f', sashes: BR, ground: { foot: [0.45, 0.04, '#8f8878'] },
  sides: [
    { edges: [0], L: 22.72, x: X7, out: proud(X7, 22.72, [[17.6, 22.72, 0.1]]), rows: wideRows([7], 1.95),
      bays: [{ x: 1.55, w: 2.1, hi: 3.7, lo: 0.6, kind: 'watches', n: 2, doors: [1], m: 'sash#2a2522', board: 'k.u.k. HOFBARBIER', bh: 0.42, ink: '#cdb98a' }, { x: 4.35, w: 2.5, hi: 3.7, lo: 0.6, kind: 'watches', n: 2, m: 'sash#2a2522', board: 'TIME FAIR', bh: 0.42, ink: '#cdb98a' }],
      holes: [pane7(7.55, 2.4, { kind: 'fashion', lo: 0.35, hi: 3.15 }), pane7(10.45, 2.6, { kind: 'fashion', lo: 0.35, hi: 3.15 }), pane7(13.75, 2.9, { kind: 'fashion', as: 'glazed', lo: -1, hi: 3.15, cols: 2 }), pane7(18.35, 3.6), { ...pane7(21.55, 1.7), as: 'glazed', lo: -1 }],
      draw: (q, L) => {
        twin(q, L, X7, t7([[X7[7], 'none']])); q.box('#d5cbae', 6.05, 15.5, 3.2, 4.2, 0, 0.05); for (const [a, b] of [[6.05, 6.32], [8.8, 9.12], [11.8, 12.26], [15.24, 15.5]]) q.box('#d5cbae', a, b, -0.6, 3.2, 0, 0.05); rolled(q, 'cloth#4a4743', 6.1, 10.4, 4.18, 0.05); rolled(q, 'cloth#4a4743', 10.6, 15.45, 4.18, 0.05); letters(q, '#2a2724', 'Bettina', 8.7, 3.55, 0.44, 0.06, 3, 0.05, true); letters(q, '#8c2f36', 'fashion', 11.0, 3.55, 0.44, 0.06, 3, 0.05, true);
        q.box(GRAN, 15.6, L, 3.3, 4.32, 0, 0.09, true); for (const [a, b] of [[15.6, 16.52], [20.2, 20.68], [22.42, L]]) q.box(GRAN, a, b, -0.6, 3.3, 0, 0.09, true); q.box(BLK, 16.0, 20.3, 3.5, 4.2, 0.09, 0.14, true); letters(q, '#d9d7cf', 'KONDITOREI', 18.15, 3.85, 0.42, 0.15, 3.9, 0.05, false); awning(q, { m: 'cloth#b26f80', d: 1.0, drop: 0.45, valance: 0.24, cut: 'scallops' }, 16.3, 20.3, 3.42, 0.1); blossom(q, 20.4, L + 0.1, 3.55, 0.55);
        const b = new Part(); hang(b, { w: 2.6, h: 0.42, s: ['Bettina fashion'], m: 'glow#d8bd5c', ink: '#5a4a2c', gap: 0.25 }, 9.4, 5.5, 0.05); hang(b, { w: 2.3, h: 1.0, s: ['VRG', 'Zukunft hat hier Raum'], m: '#262c33', ink: '#d5d7d8', gap: 0.35 }, 16.3, 9.1, 0.2); q.add(b, 0, 0, 0); pipe(q, 0.16, 25.0);
      } },
    { edges: [13], L: 2.02, x: [], holes: [pane7(1.01, 1.5, { as: 'glazed', lo: -1 })], draw: (q, L) => { q.box(GRAN, 0, L, 3.3, 4.32, 0, 0.09, true); for (const [a, b] of [[0, 0.26], [1.76, L]]) q.box(GRAN, a, b, -0.6, 3.3, 0, 0.09, true); aida(q, 0.95, 4.35, 0.62); for (const v of [0.1, 1.8]) q.limb('iron#3b3a38', [v, 4.0, 0], [v, 4.0, 0.66], 0.03, 0.03, 5); blossom(q, -0.25, L + 0.25, 3.55, 0.6); q.box(S7, 0, L, 9.2 + d7, 9.72 + d7, 0, 0.03); frieze(q, S7, 0.1, L - 0.1, 25.02 + d7, 0.34, 0.03); eaves(q, L, 25.9, 0.75, 0.55, -0.9, 'metal#75797a'); } },
    { edges: [12], L: 25.1, x: N7, out: proud(N7, 25.1, [[0, 5.05, 0.1], [20.15, 25.1, 0.1]]), rows: wideRows([0, 7], 1.95),
      holes: [pane7(1.75, 2.5), pane7(4.75, 2.7), pane7(8.0, 2.8), { x: 12.3, w: 1.75, lo: -1, hi: 3.55, as: 'door', m: OAK, ring: 0.2, deep: 0.45 }, pane7(15.6, 2.5, { kind: 'restaurant', hi: 3.2 }), pane7(18.55, 2.5, { kind: 'restaurant', as: 'glazed', lo: -1, cols: 2, hi: 3.2 }), pane7(22.9, 2.9, { kind: 'restaurant', hi: 3.2 })],
      draw: (q, L) => {
        twin(q, L, N7, t7([[N7[0], 'stone'], [N7[7], 'stone']])); q.box(GRAN, 0, 10.1, 3.3, 4.32, 0, 0.09, true); for (const [a, b] of [[0, 0.48], [3.02, 3.38], [6.12, 6.58], [9.42, 10.1]]) q.box(GRAN, a, b, -0.6, 3.3, 0, 0.09, true); q.box(BLK, 2.4, 9.9, 3.5, 4.2, 0.09, 0.14, true); letters(q, '#d9d7cf', 'KAFFEE', 4.6, 3.85, 0.42, 0.15, 3, 0.05, false); letters(q, '#d9d7cf', 'KONDITOREI', 7.8, 3.85, 0.42, 0.15, 3.6, 0.05, false); awning(q, { m: 'cloth#b26f80', d: 1.1, drop: 0.5, valance: 0.24, cut: 'scallops' }, 0.6, 9.8, 3.42, 0.1);
        for (const s of [-1, 1]) bracket(q, S7, 12.3 + s * 1.05, 3.55, 4.1, 0, 0.36, 0.2); q.box(S7, 11.0, 13.6, 4.1, 4.3, 0, 0.42, true);
        for (const [a, b] of [[14.05, 20.1], [21.2, 24.6]]) { q.box('#2c2b2a', a, b, 3.2, 4.15, 0, 0.08, true); for (const v of [a, b - 0.3]) q.box('#2c2b2a', v, v + 0.3, -0.6, 3.2, 0, 0.08, true); } q.box('#2c2b2a', 16.85, 17.3, -0.6, 3.2, 0, 0.08, true); letters(q, '#bdb8ac', 'HONU', 15.4, 3.68, 0.34, 0.09, 2, 0.03, false); letters(q, '#bdb8ac', 'TIKI BOWLS', 18.3, 3.68, 0.28, 0.09, 2.6, 0.03, false); letters(q, 'glow#e0523e', 'HONU', 15.6, 2.7, 0.24, -0.02, 1.6, 0.02, false); awning(q, { m: 'cloth#31302e', d: 1.3, drop: 0.55, valance: 0.24 }, 14.2, 20.0, 3.3, 0.08); pipe(q, L - 0.14, 25.0);
      } },
  ],
  rows: FLOORS(d7),
  members: [{ is: 'cornice', y: [4.45, 4.85], d: 0.26, under: 'none' }, { is: 'belt', y: [8.42, 8.68], d: 0.16 }, { is: 'belt', y: [9.22, 9.38], d: 0.13 }, { is: 'belt', y: [12.98, 13.1], d: 0.16 }, { is: 'belt', y: [13.62, 13.76], d: 0.12 }, { is: 'belt', y: [21.62, 21.82], d: 0.16 }, { is: 'cornice', y: [24.75, 25.9], d: 0.85, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- no. 13 to 15, Robert-Stolz-Platz 1 to 2 and Elisabethstraße 14, Le Méridien: the same wide windows in yellow with grey-white sashes, a plainer half towards Schillerplatz

const WM: Mat = '#d3c4a0', SM: Mat = '#d8cbab', GM: Mat = '#d9cfab', GR: Mat = 'sash#b9bcba', BK: Mat = 'metal#2d2d2c';
const XO = [3.6, ...even(8.0, 20.9, 6), 25.3, ...even(29.7, 42.9, 6), 47.55], XR = [3.7, ...even(8.2, 23.0, 7), ...even(26.2, 41.0, 7), 44.55], XE = [2.85, ...even(6.7, 19.8, 6), 23.65];
/** the plainer half: flat strips round the windows of two floors under one long ledge, straight hoods over the others */
const plain = (q: Part, x0: number, x1: number, xs: number[], bay: number): void => {
  const S = SM; for (const x of xs) { for (const s of [-1, 1]) { for (const [a, b] of [[5.5, 8.55], [9.6, 12.75]]) q.box(S, x + s * 0.82 - 0.13, x + s * 0.82 + 0.13, a, b, 0, 0.05); bracket(q, S, x + s * 0.55, 17.85, 18.1, 0, 0.1, 0.14); } q.box(S, x - 0.78, x + 0.78, 18.1, 18.24, 0, 0.16, true); q.box(S, x - 0.66, x + 0.66, 17.8, 17.92, 0, 0.07); sprig(q, S, x, 12.68, 0.6, 0.24); sprig(q, S, x, 8.5, 0.6, 0.2); }
  q.box(S, x0, x1, 9.42, 9.56, 0, 0.12, true); const p = new Part(), x = bay; for (const s of [-1, 1]) { for (const y of [13.6, 17.9]) { q.box(S, x + s * 1.05 - 0.14, x + s * 1.05 + 0.14, y + 0.4, y + 3.0, 0, 0.06); bracket(p, S, x + s * 1.05, y + 2.95, y + 3.35, 0, 0.26, 0.2); } bracket(p, S, x + s * 1.05, 12.55, 13.0, 0, 0.26, 0.2); q.box(S, x + s * 1.05 - 0.14, x + s * 1.05 + 0.14, 9.6, 12.55, 0, 0.06); }
  gable(p, S, WM, x, 13.0, 1.4, 0.48, 0.42); for (const y of [16.95, 21.25]) { p.box(S, x - 1.3, x + 1.3, y, y + 0.16, 0, 0.34, true); p.box(S, x - 1.4, x + 1.4, y + 0.16, y + 0.3, 0, 0.44, true); } q.add(p, 0, 0, 0);
};
const half = (from: number, bay: number, n: number): Record<string, Partial<FrontRow>> => { const pick = (o: object, w: object): Partial<FrontRow> => ({ bays: Object.fromEntries(Array.from({ length: n }, (_, i) => i).filter((i) => i >= from && (i !== bay || true)).map((i) => [i, i === bay ? w : o])) }); const W = { w: 1.75, parts: 2, post: 0.08, head: 'none', frame: 0.1, carved: false, sash: undefined } as const; return { 0: pick({}, { w: 1.6, parts: 2, post: 0.08, sash: undefined }), 1: pick({ head: 'none', hi: 12.2 }, { ...W, hi: 12.2 }), 2: pick({ head: 'slab', carved: false, frieze: 0.26 }, W), 3: pick({ head: 'slab', carved: false, frieze: 0.24 }, W), 4: pick({ head: 'slab', frieze: 0.16 }, { ...W, w: 1.6, head: 'slab', frieze: 0.16 }) }; };
const both = (a: Record<string, Partial<FrontRow>>, b: Record<string, Partial<FrontRow>>): Record<string, Partial<FrontRow>> => Object.fromEntries([0, 1, 2, 3, 4, 5].map((k) => [k, { ...a[k], ...b[k], bays: { ...a[k]?.bays, ...b[k]?.bays } }]));
/** rows of the plan are counted from the ground floor on: 0 is that, 1 the mezzanine */
const up = (r: Record<string, Partial<FrontRow>>): Record<string, Partial<FrontRow>> => Object.fromEntries(Object.entries(r).map(([k, v]) => [String(+k + 1), v]));
const shopM = (x: number, w: number, o: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.4, hi: 3.45, as: 'shop', kind: 'bar', m: BK, ring: 0, cols: 1, ...o });
const roofM = (q: Part, a: number, b: number, s?: string): void => { q.box(BK, a, b, 3.55, 3.95, 0.02, 0.95, true); if (s) letters(q, '#d9d6cc', s, (a + b) / 2, 3.75, 0.22, 0.96, 1.6, 0.01, false); };
export const OpM = house({
  key: 'opm', house: 'w225231363', photos: ['commons:Opernring15.jpg', 'commons:Robert-Stolz-Platz Wien 2022-08-08 02.jpg', 'commons:Robert-Stolz-Platz Wien 2022-08-08 01.jpg', 'commons:Wien 01 Robert-Stolz-Platz a.jpg', 'pmx:c409da4d', 'pmx:668ff0b0'], top: 26.4, foot: 4.95, wall: WM, trim: SM, rough: WM, base: GM, sashes: GR, ground: { foot: [0.55, 0.03, '#b9b4a4'], course: 0.62, len: 60, deep: 0.012, from: 0.6, to: 4.5 },
  sides: [
    { edges: [2], L: 51.2, x: XO, out: proud(XO, 51.2, [[1.1, 6.1, 0.1], [22.8, 27.8, 0.1], [45.05, 51.2, 0.1]]), rows: wideRows([0, 7, 14], 2.0),
      holes: [shopM(3.6, 2.6), shopM(8.3, 1.7), shopM(11.7, 2.4), { x: 15.3, w: 1.8, lo: -1, hi: 3.6, as: 'door', m: OAK, rise: 0.25, ring: 0.2, deep: 0.45 }, shopM(19.5, 1.5, { as: 'glazed', lo: -1 }), shopM(23.6, 1.6), shopM(26.4, 2.0), shopM(31.9, 1.6, { as: 'glazed', lo: -1 }), { x: 36.4, w: 1.85, lo: -1, hi: 3.6, as: 'door', m: OAK, rise: 0.25, ring: 0.2, deep: 0.45 }, shopM(39.95, 1.4), shopM(42.6, 1.95, { as: 'glazed', lo: -1 }), shopM(47.5, 2.7)],
      draw: (q, L) => {
        twin(q, L, XO, { S: SM, W: WM, dy: 0, wide: [[XO[0], 'stone'], [XO[7], 'iron'], [XO[14], 'iron']] }); for (const x of [15.3, 36.4]) { for (const s of [-1, 1]) bracket(q, SM, x + s * 1.22, 4.15, 4.75, 0, 0.36, 0.2); q.box(SM, x - 1.3, x + 1.3, 4.05, 4.15, 0, 0.05); q.detail(0.1, () => scrolls(q, SM, x - 1.0, x + 1.0, 4.42, 0.3, 0.02)); }
        roofM(q, 1.5, 5.8, 'mon cher'); roofM(q, 6.6, 13.3, 'mon cher'); roofM(q, 17.2, 21.9, 'YOU'); roofM(q, 22.4, 27.9, 'YOU'); roofM(q, 29.1, 33.4, 'YOU'); q.box(BK, 41.3, 43.8, 2.5, 3.5, 0.02, 0.5, true); letters(q, '#e2dfd6', 'you.bar', 42.55, 3.0, 0.42, 0.51, 2.2, 0.02, false); letters(q, '#e6e3da', 'Bar', 47.9, 2.5, 0.5, 0.02, 2, 0.015, false); pipe(q, 0.15, 25.4);
      } },
    { edges: [1], L: 47.45, x: XR, out: proud(XR, 47.45, [[0, 6.15, 0.1], [42.7, 47.45, 0.1]]), rows: up(both(Object.fromEntries(Object.entries(wideRows([0], 2.0)).map(([k, v]) => [String(+k - 1), v])), half(8, 15, 16))),
      holes: [shopM(3.4, 1.9), ...XR.slice(1, 8).map((x) => shopM(x, 1.25, { kind: 'restaurant' })), shopM(28.7, 3.0, { as: 'glazed', kind: 'hotel', lo: -1, hi: 3.5, cols: 3 }), ...[...even(33.1, 41.0, 4), 44.55].map((x): Hole => ({ x, w: 1.12, lo: 0.85, hi: 3.35, as: 'sash', m: GR, ring: 0.16 }))],
      draw: (q, L) => {
        twin(q, 24.6, XR.slice(0, 8), { S: SM, W: WM, dy: 0, wide: [[XR[0], 'none']] }); plain(q, 24.6, L, XR.slice(8, 15), XR[15]); frieze(q, SM, 24.7, L - 0.1, 25.02, 0.3, 0.02); eaves(q, L, 26.4, 0.75, 0.55, -0.9, 'metal#75797a'); q.box(SM, 24.42, 24.72, 5.2, 24.6, 0, 0.05);
        q.box(BK, 0.35, 1.7, 1.0, 3.9, 0, 0.06, true); letters(q, '#dcd9cf', 'YOU', 1.02, 3.3, 0.34, 0.07, 1.1, 0.01, false);
        // gold letters one over the other at the corner
        const G: Mat = 'metal#c39a45'; letters(q, G, 'Le', 1.15, 20.0, 0.75, 0.22, 2, 0.12, false); [...'MERIDIEN'].forEach((c, i) => letters(q, G, c, 1.15, 18.85 - i * 1.12, 0.86, 0.22, 2, 0.12, false));
        // glass canopy on rods over the door of the hotel
        q.box('metal#8b9090', 24.9, 33.6, 3.95, 4.1, 0, 2.6, true); q.box('glass#b7c4c4', 25.0, 33.5, 4.1, 4.13, 0.1, 2.5); for (const x of [25.4, 28.2, 31.0, 33.2]) { q.limb('metal#9aa0a0', [x, 6.3, 0], [x, 4.12, 2.3], 0.025, 0.025, 5); q.limb('metal#9aa0a0', [x, 4.12, 0.02], [x, 4.12, 2.5], 0.03, 0.03, 5); } letters(q, G, 'Le MERIDIEN', 30.2, 4.62, 0.62, 2.45, 5.4, 0.08, false); for (const x of [26.6, 30.9]) q.box('#cdbf6e', x - 0.45, x + 0.45, 0.3, 3.5, 0, 0.04); q.detail(0.1, () => { for (const x of [...even(33.1, 41.0, 4), 44.55]) stucco(q, SM, x, 3.72, 0.5); }); pipe(q, 24.57, 25.4);
      } },
    { edges: [0], L: 26.53, x: XE, out: proud(XE, 26.53, [[0, 4.7, 0.1], [21.85, 26.53, 0.1]]), rows: up(both(half(0, 0, 8), Object.fromEntries(Object.entries(half(7, 7, 8))))),
      holes: [...[XE[0], ...XE.slice(1, 4)].map((x): Hole => ({ x, w: 1.12, lo: 0.85, hi: 3.35, as: 'sash', m: GR, ring: 0.16 })), { x: XE[4], w: 1.7, lo: -1, hi: 3.6, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.2, deep: 0.45 }, ...XE.slice(5).map((x): Hole => ({ x, w: 1.12, lo: 0.85, hi: 3.35, as: 'sash', m: GR, ring: 0.16 }))],
      draw: (q, L) => { plain(q, 0, L, XE.slice(1, 7), XE[0]); plain(q, 0, L, [], XE[7]); frieze(q, SM, 0.1, L - 0.1, 25.02, 0.3, 0.02); eaves(q, L, 26.4, 0.75, 0.55, -0.9, 'metal#75797a'); archway(q, SM, XE[4], 1.7, 3.6, { rim: 0.2, d: 0.08 }); pipe(q, L - 0.15, 25.4); } },
  ],
  rows: FLOORS(0),
  members: [{ is: 'cornice', y: [4.95, 5.32], d: 0.24, under: 'none' }, { is: 'belt', y: [8.92, 9.18], d: 0.16 }, { is: 'belt', y: [9.72, 9.88], d: 0.13 }, { is: 'belt', y: [13.46, 13.6], d: 0.16 }, { is: 'belt', y: [14.12, 14.26], d: 0.12 }, { is: 'belt', y: [22.12, 22.32], d: 0.16 }, { is: 'cornice', y: [25.25, 26.4], d: 0.85, under: 'corbels', step: 0.62 }],
});
