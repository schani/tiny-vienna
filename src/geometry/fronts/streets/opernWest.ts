import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { balcony, oriel } from './bayKit';
import { letters, type Hole } from './herrengassePieces';
import { bow } from './kaerntnerPieces';
import { bowHood, plainRow, stucco } from './krugerPieces';
import { maiden, frieze, ribbons, sprig } from './opernPieces';
import { arches, archway, col, corbels, field, gable, OAK, pierced, pil, railing, steps, terrace, trellis } from './ringPieces';
import { eaves, even, house, pipe } from './viertelKit';
import { B5, cafe5, CL3, corner5, dress3, dress5, R5, round3, rows5, S3, S5, W3, W5 } from './westPieces';

/** The west end of Opernring and Burgring: no. 21 and 23, Burgring 1 and 3, Babenbergerstraße 5. After photographs of Commons, Panoramax and KartaView, see photos.md. */

const BLK: Mat = 'metal#2b2b2b', WHT: Mat = 'sash#d5d6d3';
/** rounds the upper corners of an opening in the wall, so that it ends in a flat arch */
const soft = (q: Part, m: Mat, x: number, w: number, hi: number, r = 0.24): void => { for (const s of [-1, 1]) { const c = Array.from({ length: 5 }, (_, i): Pt2 => { const a = (i / 4) * (Math.PI / 2); return [x + s * (w / 2 - w * 0.4 * (1 - Math.sin(a))), hi - r * (1 - Math.cos(a))]; }), o: Pt2[] = [[x + s * w / 2, hi + 0.01], ...c]; q.prism(m, s > 0 ? o : [...o].reverse(), -0.17, 0.03); } };

// ---------------------------------------------------------------- Opernring 21: grey-white, a stone bay of two storeys on consoles over the door, masks in the hoods

const W21: Mat = '#cac7bf', S21: Mat = '#d0cdc5', B21: Mat = 'sash#4b3a34', C21 = 12.3, X21 = [1.75, 4.2, 6.65, 9.1, C21, 15.5, 17.95, 20.4, 22.85];
export const Op21 = house({
  key: 'op21', house: 'w224982467', photos: ['commons:Opernring21.jpg', 'kartaview:2080327769', 'pmx:15140192'], top: 23.4, foot: 4.95, wall: W21, trim: S21, rough: W21, base: W21, sashes: B21, ground: { foot: [0.4, 0.04, '#98958d'], course: 0.6, len: 60, deep: 0.014, from: 0.4, to: 4.3 },
  sides: [{ edges: [13], L: 24.6, x: X21, rows: { 1: { bays: { 4: null } }, 2: { bays: { 4: null } }, 3: { bays: { 4: { w: 1.4, lo: 14.2, hi: 16.5, sash: [2, 3], frame: 0, sill: false } } }, 4: { bays: { 4: { w: 2.0, parts: 2, post: 0.24, sash: undefined, head: 'slab', frieze: 0.1, out: 0.24 } } } },
    holes: [{ x: 2.35, w: 3.7, lo: 0.5, hi: 3.95, as: 'shop', kind: 'cafe', m: BLK, ring: 0.05, cols: 2, rows: 2 }, { x: 6.9, w: 3.1, lo: 0.3, hi: 3.55, as: 'shop', kind: 'art', m: BLK, ring: 0.05, cols: 1 }, { x: C21, w: 1.75, lo: -1, hi: 3.6, as: 'door', m: 'sash#3a2c26', ring: 0.18, deep: 0.5 }, { x: 16.0, w: 2.3, lo: 0.5, hi: 3.9, as: 'shop', kind: 'jewelry', m: 'metal#8a7a5c', ring: 0.05, cols: 2, rows: 2 }, { x: 19.0, w: 2.4, lo: -1, hi: 3.9, as: 'glazed', kind: 'art', m: 'metal#8a7a5c', ring: 0.05, cols: 2, rows: 2 }, { x: 22.4, w: 3.1, lo: 0.5, hi: 3.9, as: 'shop', kind: 'art', m: 'metal#8a7a5c', ring: 0.05, cols: 2, rows: 2 }],
    draw: (q, L) => {
      const S = S21; for (const x of X21) { if (x === C21) continue;
        for (const s of [-1, 1]) { const c = x + s * 0.83; q.box(S, c - 0.13, c + 0.13, 5.95, 8.75, 0, 0.09); q.box(S, c - 0.16, c + 0.16, 5.15, 5.95, 0, 0.13, true); q.arc(S, c, 7.3, 0, 0.13, 0.09, 0.13, 0, Math.PI * 2, 10); q.box(S, c - 0.17, c + 0.17, 8.75, 8.86, 0, 0.14, true); bracket(q, S, c, 8.86, 9.4, 0, 0.24, 0.15); q.box(S, c - 0.12, c + 0.12, 10.9, 13.0, 0, 0.08); q.box(S, c - 0.15, c + 0.15, 9.85, 10.55, 0, 0.12, true); q.arc(S, c, 11.9, 0, 0.1, 0.08, 0.12, 0, Math.PI * 2, 8); bracket(q, S, c, 13.0, 13.42, 0, 0.26, 0.16); }
        frieze(q, S, x - 0.62, x + 0.62, 9.12, 0.3, 0.03); q.detail(0.08, () => { for (let v = -0.6; v < 0.6; v += 0.12) q.box(S, x + v, x + v + 0.06, 8.62, 8.72, 0, 0.09); for (let v = -0.62; v < 0.62; v += 0.09) q.box(S, x + v, x + v + 0.045, 5.3, 5.62, 0, 0.03); });
        q.box(S, x - 1.06, x + 1.06, 9.4, 9.52, 0, 0.28, true); q.box(S, x - 1.12, x + 1.12, 9.52, 9.64, 0, 0.36, true); q.box(S, x - 0.98, x + 0.98, 10.55, 10.68, 0, 0.16, true);
        // hood broken by a round field with a mask
        for (const s of [-1, 1]) { const [a, b] = [x + s * 0.34, x + s * 1.08]; q.box(S, Math.min(a, b), Math.max(a, b), 13.42, 13.62, 0, 0.32, true); } q.arc(S, x, 13.5, 0.34, 0.48, 0, 0.3, 0, Math.PI, 9); q.arc(W21, x, 13.5, 0, 0.34, 0, 0.06, 0, Math.PI, 8); q.detail(0.08, () => mask(q, S, x, 13.52, 0.06, 0.42)); q.detail(0.1, () => { q.box(S, x - 0.2, x + 0.2, 13.96, 14.06, 0, 0.3, true); });
        q.box(S, x - 0.84, x + 0.84, 14.42, 14.54, 0, 0.13, true);
      }
      q.box(S, 0, L, 5.72, 5.92, 0, 0.16, true);
      // the bay and the balcony on it
      const S2 = { c: C21, slant: 0, wall: W21, trim: S, sash: B21, n: 2, cols: 2, rows: 2, side: 0.42, ledges: false }; oriel(q, { ...S2, half: 2.05, out: 0.95, y0: 5.15, y1: 9.3, floors: [[6.2, 8.65]], w: 1.35 }); oriel(q, { ...S2, half: 1.82, out: 0.8, y0: 9.95, y1: 13.75, floors: [[10.85, 12.95]], w: 1.2 });
      const f = new Part(); for (const v of [-1.88, 0, 1.88]) { f.box(S, C21 + v - 0.16, C21 + v + 0.16, 6.05, 8.8, 0, 0.1); f.arc(S, C21 + v, 7.3, 0, 0.14, 0.1, 0.15, 0, Math.PI * 2, 10); f.box(S, C21 + v - 0.2, C21 + v + 0.2, 5.2, 6.05, 0, 0.14, true); bracket(f, S, C21 + v, 8.8, 9.3, 0, 0.22, 0.2); } for (const s of [-1, 1]) frieze(f, S, C21 + s * 0.94 - 0.7, C21 + s * 0.94 + 0.7, 9.02, 0.26, 0.02); q.add(f, 0, 0, 0.95);
      const g = new Part(); for (const v of [-1.6, 0, 1.6]) col(g, S, C21 + v, 0.12, 10.75, 13.1, 0.14, { leafy: true }); g.box(S, C21 - 1.8, C21 + 1.8, 13.1, 13.2, 0, 0.3, true); for (const s of [-1, 1]) sprig(g, S, C21 + s * 0.8, 13.45, 1.0, 0.26, 0.02); g.box(S, C21 - 1.75, C21 + 1.75, 10.6, 10.75, 0, 0.3, true); q.add(g, 0, 0, 0.8);
      steps(q, S, C21 - 2.35, C21 + 2.35, 4.75, [[0.16, 1.05], [0.2, 1.2]]); for (const s of [-1, 1]) { bracket(q, S, C21 + s * 1.85, 3.75, 4.75, 0, 0.95, 0.42); pil(q, S, C21 + s * 1.35, 0.4, 0.2, 3.7, 0.1, {}); } q.box(S, C21 - 0.8, C21 + 0.8, 3.72, 4.5, 0, 0.05); q.detail(0.1, () => stucco(q, S, C21, 4.1, 1.0));
      steps(q, S, C21 - 2.0, C21 + 2.0, 13.95, [[0.12, 0.95], [0.12, 1.1]]); for (const [a, b] of [[[C21 - 1.85, 0], [C21 - 1.85, 0.95]], [[C21 - 1.85, 0.95], [C21 + 1.85, 0.95]], [[C21 + 1.85, 0.95], [C21 + 1.85, 0]]] as Array<[Pt2, Pt2]>) q.on(a, b, (p, l) => trellis(p, 0, l, 14.19, 0.85, 0));
      // arch with children over the glazed door
      for (const s of [-1, 1]) { q.box(S, C21 + s * 1.1 - 0.2, C21 + s * 1.1 + 0.2, 14.2, 16.6, 0, 0.14); bracket(q, S, C21 + s * 1.1, 16.0, 16.65, 0, 0.3, 0.24); q.box(S, C21 + s * 1.1 - 0.42, C21 + s * 1.1 + 0.42, 16.65, 16.85, 0, 0.34, true); const m = '#c9c6be'; q.limb(m, [C21 + s * 1.15, 16.95, 0.2], [C21 + s * 0.95, 17.25, 0.2], 0.12, 0.13, 6); q.limb(m, [C21 + s * 1.2, 16.95, 0.24], [C21 + s * 1.5, 16.9, 0.28], 0.08, 0.05, 5); q.limb(m, [C21 + s * 0.95, 17.25, 0.22], [C21 + s * 0.66, 17.4, 0.26], 0.05, 0.04, 5); q.ball(m, [C21 + s * 0.98, 17.45, 0.22], 0.11, 7); } q.arc(S, C21, 16.7, 0.7, 0.86, 0, 0.28, 0, Math.PI, 12); q.arc(W21, C21, 16.7, 0, 0.7, 0, 0.05, 0, Math.PI, 10); q.detail(0.1, () => stucco(q, S, C21, 16.98, 0.8));
      corbels(q, S, 0.1, L - 0.1, 22.0, 22.65, 0.55, 0.52, 0.2); frieze(q, S, 0.1, L - 0.1, 21.72, 0.26, 0.02); for (const s of [-1, 1]) q.box(W21, C21 + s * 2.35 - 0.3, C21 + s * 2.35 + 0.3, 23.4, 24.7, -0.6, 0.1, true); q.box('metal#5d666b', C21 - 2.05, C21 + 2.05, 23.4, 24.45, -0.6, 0.0, true); eaves(q, L, 23.4, 0.8, 0.45, -0.9, 'metal#6d7376');
      // shops
      letters(q, '#7d2f33', 'GALERIE ULYSSES', 6.9, 4.25, 0.42, 0.03, 3.3, 0.03, true); q.box('#4f2f27', 0.55, 4.15, 2.95, 3.4, 0.0, 0.1, true); letters(q, '#ddd6c6', 'RESTAURANT', 2.35, 3.17, 0.26, 0.11, 2.6, 0.01, true); q.on([0.4, 0.1], [0.4, 1.5], (p, l) => { p.box('#532f29', 0, l, 3.55, 4.65, -0.05, 0.05, true); for (const [y, t] of [[4.4, 'CAFE'], [4.1, 'RESTAURANT'], [3.8, 'OPERNRING']] as const) { letters(p, '#d5bca0', t, l / 2, y, 0.17, 0.052, l * 0.86, 0.005, false); } }); q.on([0.5, 1.5], [0.5, 0.1], (p, l) => { for (const [y, t] of [[4.4, 'CAFE'], [4.1, 'RESTAURANT'], [3.8, 'OPERNRING']] as const) letters(p, '#d5bca0', t, l / 2, y, 0.17, -0.043, l * 0.86, 0.005, false); });
      q.box('#dcdad2', 20.95, 23.85, 4.02, 4.42, 0, 0.12, true); letters(q, '#35332f', 'KARL HAGENAUER', 22.4, 4.22, 0.24, 0.125, 2.6, 0.01, false); awning(q, { m: 'cloth#75726b', d: 1.2, drop: 0.45, valance: 0.2 }, 0.6, 4.1, 3.0, 0.1); pipe(q, 0.15, 22.4);
    } }],
  rows: plainRow([[4.95, 9.7, 6.15, 8.6], [9.7, 13.95, 10.75, 12.95], [13.95, 18.15, 14.65, 16.75], [18.15, 23.4, 18.6, 20.6]], { w: 1.25, frame: 0.1, sash: [2, 3], sill: false, face: 'joints', course: 0.5, len: 1.5, deep: 0.012 }, [{ w: 1.3 }, {}, { frame: 0.14 }, { w: 1.1, frame: 0.12 }]),
  members: [{ is: 'cornice', y: [4.55, 5.15], d: 0.3, under: 'none' }, { is: 'belt', y: [9.66, 9.82], d: 0.2 }, { is: 'belt', y: [18.1, 18.28], d: 0.18 }, { is: 'belt', y: [21.4, 21.52], d: 0.1 }, { is: 'cornice', y: [22.65, 23.4], d: 0.85, under: 'none' }],
});

// ---------------------------------------------------------------- Opernring 23 and Eschenbachgasse 1: cream-grey, a portal of paired columns that carries two balconies of stone

const W23: Mat = '#cbc5b7', S23: Mat = '#d1cbbe', R23: Mat = '#d6d3ca', B23: Mat = 'sash#403833', X23a = [1.4, 4.0, 6.55, 9.1], X23b = [1.15, 3.0, 4.85], X23c = [1.45, 4.3, 7.15, 9.95], X23d = even(1.5, 22.2, 9);
const dress23 = (q: Part, L: number, xs: number[], portal = false): void => {
  const S = S23; for (const x of xs) {
    if (!portal) { for (const s of [-1, 1]) { q.box(S, x + s * 0.8 - 0.12, x + s * 0.8 + 0.12, 5.6, 8.2, 0, 0.08); bracket(q, S, x + s * 0.8, 8.1, 8.55, 0, 0.22, 0.16); } bowHood(q, S, x, 8.5, 0.98, 0.34); for (const s of [-1, 1]) { q.box(S, x + s * 0.82 - 0.12, x + s * 0.82 + 0.12, 10.5, 12.9, 0, 0.09); bracket(q, S, x + s * 0.82, 12.75, 13.3, 0, 0.28, 0.17); } frieze(q, S, x - 0.62, x + 0.62, 13.08, 0.28, 0.03); gable(q, S, W23, x, 13.3, 1.12, 0.36, 0.36); q.box(S, x - 0.98, x + 0.98, 9.72, 10.3, 0, 0.1); for (const v of [-0.55, 0, 0.55]) q.box(W23, x + v - 0.18, x + v + 0.18, 9.82, 10.2, 0.1, 0.115); }
    // third floor: flat arches with a ledge on two consoles; fourth: panels under the windows
    soft(q, W23, x, 1.15, 17.35); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.6, 14.4, 14.78, 0, 0.18, 0.14); q.box(S, x + s * 0.74 - 0.08, x + s * 0.74 + 0.08, 15.0, 17.4, 0, 0.06); bracket(q, S, x + s * 0.72, 17.35, 17.75, 0, 0.18, 0.13); } q.box(S, x - 0.85, x + 0.85, 14.78, 14.92, 0, 0.2, true); q.box(S, x - 0.95, x + 0.95, 17.75, 17.9, 0, 0.26, true); q.box(S, x - 0.14, x + 0.14, 17.3, 17.72, 0, 0.15, true);
    field(q, S, x - 0.72, x + 0.72, 18.45, 19.02, 0.05, 0.08); sprig(q, S, x, 18.74, 0.8, 0.3, 0.02);
  }
  q.detail(0.1, () => { const n = Math.round(L / 0.95), u = L / n; for (let k = 0; k < n; k++) { const x = (k + 0.5) * u; if (xs.every((v) => Math.abs(v - x) > 0.45)) sprig(q, S, x, 22.4, 0.5, 0.4, 0.02); else q.arc(S, x, 22.4, 0.1, 0.17, 0, 0.05, 0, Math.PI * 2, 9); } }); eaves(q, L, 25.45, 0.85, 0.45, -0.9, 'metal#6d7376');
};
export const Op23 = house({
  key: 'op23', house: 'r2990919', photos: ['pmx:378df9f2', 'pmx:15140192', 'kartaview:2080328841', 'commons:Wien01 Opernring023 2017-06-17 GuentherZ GD Suppé 0004.jpg'], top: 25.45, foot: 5.0, wall: W23, trim: S23, rough: W23, base: R23, sashes: B23, ground: { foot: [0.4, 0.03, '#a9a69c'] },
  sides: [
    { edges: [11], L: 10.46, x: X23a, holes: [{ x: 1.75, w: 2.6, lo: -1, hi: 4.0, as: 'glazed', kind: 'fashion', m: BLK, ring: 0, cols: 2, rows: 2 }, { x: 5.2, w: 3.4, lo: 0.4, hi: 4.0, as: 'shop', kind: 'fashion', m: BLK, ring: 0, cols: 3, rows: 2 }, { x: 8.75, w: 2.7, lo: 0.4, hi: 4.0, as: 'shop', kind: 'fashion', m: BLK, ring: 0, cols: 2, rows: 2 }], draw: (q, L) => { dress23(q, L, X23a); q.box('#2a2928', 0.3, L - 0.2, 4.02, 4.72, 0, 0.12, true); letters(q, 'glow#d9b45e', 'MALOWAN', 5.2, 4.37, 0.46, 0.13, 4.2, 0.05, false); pipe(q, 0.16, 24.3); } },
    { edges: [9], L: 6.0, x: X23b, rows: { 1: { bays: Object.fromEntries([0, 1, 2].map((i) => [i, { w: 1.0, lo: 5.9, hi: 8.3, frame: 0.1 }])) }, 2: { bays: Object.fromEntries([0, 1, 2].map((i) => [i, { w: 1.05, lo: 9.9, hi: 12.7 }])) }, 3: { bays: Object.fromEntries([0, 1, 2].map((i) => [i, { w: 1.05 }])) } },
      holes: [{ x: 3.0, w: 2.1, lo: -1, hi: 4.2, arch: true, as: 'door', m: 'sash#3a2c26', light: 'glass', ring: 0.16, deep: 0.6 }], draw: (q, L) => {
        dress23(q, L, X23b, true); const S = S23; archway(q, S, 3.0, 2.1, 4.2, { rim: 0.22, d: 0.12, head: true });
        for (const x of [0.42, 1.24, 4.76, 5.58]) { q.box(S, x - 0.36, x + 0.36, -0.6, 0.95, 0, 0.95, true); q.box(S, x - 0.4, x + 0.4, 0.95, 1.08, 0, 1.0, true); col(q, S, x, 0.58, 1.08, 4.0, 0.25, { ionic: true }); }
        // first balcony with three windows between half columns, a second one above on big consoles
        q.box(S, -0.05, 1.65, 4.0, 4.28, 0, 0.98, true); q.box(S, 4.35, L + 0.05, 4.0, 4.28, 0, 0.98, true); for (const x of [0.42, 1.24, 4.76, 5.58]) bracket(q, S, x, 4.28, 4.95, 0, 1.1, 0.3); steps(q, S, -0.1, L + 0.1, 4.95, [[0.14, 1.25], [0.18, 1.4]]); q.box(S, 0.05, L - 0.05, 5.27, 5.95, 0, 1.15, true); for (const x of [0.3, 2.1, 3.9, L - 0.3]) q.box(S, x - 0.22, x + 0.22, 5.27, 6.05, 1.1, 1.24, true); for (const x of X23b) q.box(W23, x - 0.55, x + 0.55, 5.4, 5.8, 1.15, 1.165);
        for (const x of [0.32, 2.08, 3.92, 5.68]) { col(q, S, x, 0.34, 6.0, 8.55, 0.2, { ionic: true }); q.box(S, x - 0.26, x + 0.26, 8.55, 8.8, 0, 0.62, true); bracket(q, S, x, 8.5, 9.25, 0.3, 1.0, 0.3); } q.box(S, 0, L, 8.55, 8.8, 0, 0.14); terrace(q, S, 0, L, 9.65, 1.15, [], { rail: 'rings', h: 0.85, posts: [0.15, 2.08, 3.92, L - 0.15] });
        for (const x of [0.32, 2.08, 3.92, 5.68]) { pil(q, S, x, 0.42, 9.75, 13.1, 0.16, { leafy: true }); } q.box(S, 0, L, 13.1, 13.35, 0, 0.3, true); q.box(S, -0.05, L + 0.05, 13.35, 13.6, 0, 0.45, true); for (const x of X23b) { frieze(q, S, x - 0.5, x + 0.5, 12.98, 0.2, 0.03); q.box('#4d5147', x - 0.62, x + 0.62, 14.92, 15.2, 0.05, 0.34, true); q.detail(0.1, () => { for (let k = 0; k < 9; k++) q.ball('#58644a', [x - 0.55 + k * 0.137, 15.24, 0.2 + (k % 3) * 0.05], 0.09, 4); }); } for (const x of [0.3, L - 0.3]) q.box(S, x - 0.2, x + 0.2, 14.4, 21.6, 0, 0.08);
      } },
    { edges: [7], L: 11.31, x: X23c, holes: [{ x: 1.9, w: 2.2, lo: 0.5, hi: 4.1, as: 'shop', kind: 'fashion', m: BLK, ring: 0, cols: 1 }, { x: 5.6, w: 2.3, lo: -1, hi: 4.1, as: 'glazed', kind: 'fashion', m: BLK, ring: 0, cols: 2 }, { x: 9.2, w: 2.3, lo: 0.5, hi: 4.1, as: 'shop', kind: 'fashion', m: BLK, ring: 0, cols: 1 }], draw: (q, L) => { dress23(q, L, X23c); letters(q, '#2e2d2b', 'JUERGEN CHRISTIAN HOERL', 5.6, 4.5, 0.2, 0.02, 4.0, 0.02, false); letters(q, '#d8d5cc', 'JCH', 1.9, 3.75, 0.26, -0.05, 1.2, 0.01, false); } },
    { edges: [6], L: 23.7, x: X23d, holes: [...X23d.map((x, i): Hole => (i === 3 ? { x, w: 1.6, lo: -1, hi: 3.7, as: 'door', m: OAK, ring: 0.2, deep: 0.45, rise: 0.25 } : i < 3 ? { x, w: 1.6, lo: 0.6, hi: 3.7, as: 'shop', kind: 'fashion', m: BLK, ring: 0.08, cols: 1 } : { x, w: 1.25, lo: 0.95, hi: 3.45, as: 'sash', m: B23, ring: 0.16, sill: true }))], draw: (q, L) => { dress23(q, L, X23d); terrace(q, S23, X23d[3] - 1.2, X23d[5] + 1.2, 9.65, 0.95, [X23d[3] - 0.95, X23d[4] - 1.3, X23d[4] + 1.3, X23d[5] + 0.95], { drop: 0.85, w: 0.36, rail: 'stone', h: 0.86 }); pipe(q, L - 0.15, 24.3); } },
  ],
  rows: plainRow([[5.0, 9.4, 5.75, 8.05], [9.4, 14.1, 10.35, 12.75], [14.1, 18.2, 15.0, 17.35], [18.2, 25.45, 19.1, 21.2]], { w: 1.2, frame: 0.12, sash: [2, 3], sill: false, face: 'joints', course: 0.46, len: 60, deep: 0.012 }, [{}, {}, { w: 1.15, frame: 0 }, { w: 1.1, face: 'plain' }]),
  members: [{ is: 'cornice', y: [4.95, 5.25], d: 0.24, under: 'none' }, { is: 'belt', y: [9.35, 9.62], d: 0.2 }, { is: 'belt', y: [14.05, 14.25], d: 0.18 }, { is: 'belt', y: [18.12, 18.34], d: 0.18 }, { is: 'belt', y: [21.75, 21.92], d: 0.14 }, { is: 'cornice', y: [23.1, 25.45], d: 0.95, under: 'corbels', step: 0.6 }],
});

// ---------------------------------------------------------------- Burgring 1 and Eschenbachgasse 2: white-grey, flat arches between narrow panelled strips, a long pale green balcony of iron

const W1: Mat = '#c9c6be', S1: Mat = '#cfccc4', G1: Mat = '#b5ae9f', X1 = even(1.55, 19.75, 7), X1e = even(1.5, 20.8, 8), LIN: Mat = 'iron#8fa39a';
const dress1 = (q: Part, L: number, xs: number[]): void => {
  const S = S1, mid = [0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L]; for (const [y0, y1, hi] of [[5.75, 8.45, 8.05], [9.95, 12.6, 12.2]]) {
    for (const x of xs) { soft(q, W1, x, 1.2, hi); for (const s of [-1, 1]) q.box(S, x + s * 0.72 - 0.09, x + s * 0.72 + 0.09, y0, hi + 0.06, 0, 0.07); q.box(S, x - 0.86, x + 0.86, hi + 0.06, hi + 0.2, 0, 0.12, true); q.prism(S, [[x - 0.09, hi - 0.1], [x + 0.09, hi - 0.1], [x + 0.14, hi + 0.36], [x - 0.14, hi + 0.36]], 0, 0.2); q.box(S, x - 0.82, x + 0.82, y0 - 0.14, y0, 0, 0.16, true); q.box(S, x - 0.62, x + 0.62, y0 - 0.55, y0 - 0.22, 0, 0.04); }
    for (const [i, x] of mid.entries()) for (const s of i === 0 ? [1.6] : i === mid.length - 1 ? [-1.6] : [-1, 1]) { const c = x + s * 0.23, w = 0.15; q.box(S, c - w, c + w, y0, y1, 0, 0.09); q.box(W1, c - w + 0.06, c + w - 0.06, y0 + 0.25, y1 - 0.5, 0.09, 0.095); q.box(S, c - w - 0.04, c + w + 0.04, y1 - 0.14, y1, 0, 0.15, true); q.detail(0.1, () => { q.ball(S, [c, y1 - 0.27, 0.1], [0.11, 0.1, 0.05], 5); }); }
  }
  for (const x of xs) { q.box(S, x - 0.95, x + 0.95, 16.45, 16.58, 0, 0.26, true); for (const s of [-1, 1]) bracket(q, S, x + s * 0.8, 16.1, 16.45, 0, 0.18, 0.13); q.box(S, x - 0.85, x + 0.85, 13.98, 14.1, 0, 0.14, true); q.box(S, x - 0.78, x + 0.78, 17.55, 17.68, 0, 0.12, true); q.box(S, x - 0.8, x + 0.8, 19.62, 19.74, 0, 0.18, true); }
  corbels(q, S, 0.1, L - 0.1, 20.6, 21.15, 0.55, 0.5, 0.18); const n = Math.round(L / 3), u = L / n; for (let k = 0; k <= n; k++) q.box(S, Math.max(0, k * u - 0.28), Math.min(L, k * u + 0.28), 21.95, 23.3, 0.18, 0.55, true); q.box(S, 0, L, 21.95, 22.2, 0.2, 0.5); q.box(S, 0, L, 23.08, 23.3, 0.2, 0.52, true); for (let k = 0; k < n; k++) q.balustrade(S, k * u + 0.3, (k + 1) * u - 0.3, 22.2, 0.88, 0.36, 0.24, 0.16);
  q.flat(W1, 0, L, 21.9, 23.6, 0.03);
};
const cafe1 = (x: number, o: Partial<Hole> = {}): Hole => ({ x, w: 1.75, lo: 0.5, hi: 3.75, arch: true, as: 'shop', kind: 'cafe', m: BLK, ring: 0.1, wedge: 0.55, cols: 2, ...o });
export const Bu1 = house({
  key: 'bu1', house: 'context-611', photos: ['kartaview:2080328841', 'kartaview:2080331225', 'pmx:b50a3446', 'pmx:378df9f2'], top: 23.6, foot: 4.8, wall: W1, trim: S1, rough: W1, base: G1, sashes: WHT, ground: { foot: [0.4, 0.05, '#8f897c'], course: 0.5, len: 1.3, deep: 0.03, from: 0.4, to: 4.4 },
  sides: [
    { edges: [14], L: 22.3, x: X1e, holes: X1e.map((x, i): Hole => (i === 2 ? { x, w: 1.75, lo: -1, hi: 3.75, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.12, wedge: 0.55, deep: 0.45 } : cafe1(x, i === 7 ? { as: 'glazed', lo: -1 } : {}))), draw: (q, L) => { dress1(q, L, X1e); letters(q, 'metal#4d4a45', 'burg.ring1', 14.0, 4.55, 0.42, 0.13, 2.9, 0.05, false); awning(q, { m: 'cloth#c9c6bd', d: 1.7, drop: 0.55, valance: 0.18 }, 8.6, 21.7, 3.25, 0.12); pipe(q, 0.15, 20.4); } },
    { edges: [15], L: 0.87, x: [], holes: [], draw: (q, L) => { const S = S1; for (const [y0, y1] of [[5.75, 8.45], [9.95, 12.6]]) { q.box(S, 0.18, L - 0.18, y0, y1, 0, 0.09); q.box(S, 0.12, L - 0.12, y1 - 0.14, y1, 0, 0.15, true); } corbels(q, S, 0, L, 20.6, 21.15, 0.55, 0.5, 0.18); q.box(S, -0.1, L + 0.1, 21.95, 23.3, 0.0, 0.5, true); q.flat(W1, 0, L, 21.9, 23.6, 0.03); } },
    { edges: [16], L: 21.27, x: X1, holes: [cafe1(X1[0], { as: 'glazed', lo: -1 }), cafe1(X1[1]), cafe1(X1[2]), cafe1(X1[3], { w: 2.1, hi: 4.0, wedge: 0, m: 'sash#4a4b48' }), { x: 14.95, w: 4.2, lo: -1, hi: 3.55, as: 'none', open: true, ring: 0 }, cafe1(X1[6] - 0.1, { w: 1.8, hi: 3.9, kind: 'bar' })],
      bays: [{ x: 14.95, w: 4.2, hi: 3.55, lo: 0.75, kind: 'books', n: 3, doors: [1], m: 'sash#41231f' }], draw: (q, L) => {
        dress1(q, L, X1); q.box('#d3d1ca', X1[3] - 1.35, X1[3] + 1.42, 3.0, 4.75, 0, 0.0); q.box('#43241f', 12.65, 17.25, 3.5, 4.75, 0, 0.28, true); q.box('#1f1c1b', 12.8, 17.1, 3.62, 4.62, 0.28, 0.32, true); letters(q, 'metal#b89a55', 'ANTIQUARIAT', 14.95, 4.28, 0.42, 0.33, 3.7, 0.015, true); letters(q, 'metal#b89a55', 'BURGVERLAG SEIT 1920', 14.95, 3.82, 0.2, 0.33, 3.2, 0.01, true); for (const x of [12.72, 17.18]) q.box('#43241f', x - 0.13, x + 0.13, -0.6, 3.5, 0, 0.16, true);
        // iron balcony over four axes, its green gone pale
        const [a, b] = [X1[2] - 1.15, X1[5] + 1.15]; { const c = X1[6] - 0.1, m: Mat = '#d3d1ca'; q.wall(m, 17.32, L, 0.4, 4.6, [{ x: c, w: 1.82, lo: -1, hi: 3.91, arch: true }], 0.07, 0.1); q.detail(0.08, () => { for (let k = 0; k < 9; k++) { const w = (k + 0.5) / 9 * Math.PI, u: Pt2[] = [[-0.13, 0.95], [0.13, 0.95], [0.19, 1.42], [-0.19, 1.42]].map(([t, d]): Pt2 => [c + Math.cos(w) * d + Math.sin(w) * t, 3.0 + Math.sin(w) * d - Math.cos(w) * t]); q.prism(m, u, 0.07, 0.1); } }); q.arc('#d9d6cc', c, 2.75, 0, 0.62, 0.07, 0.13, 0, Math.PI * 2, 22); q.arc('#c0562f', c, 2.75, 0.3, 0.56, 0.13, 0.135, 0.3, 2.7, 10); q.arc('#2b3a55', c, 2.75, 0.3, 0.56, 0.13, 0.135, 3.4, 5.9, 10); q.arc('#e0b23e', c, 2.75, 0, 0.26, 0.13, 0.14, 0, Math.PI * 2, 12); } q.box(S1, a, b, 9.28, 9.5, 0, 0.95, true); for (const x of [a + 0.3, ...X1.slice(2, 5).map((v) => v + 1.5), b - 0.3]) bracket(q, S1, x, 8.75, 9.28, 0, 0.7, 0.2); for (const [p0, p1] of [[[a + 0.05, 0], [a + 0.05, 0.88]], [[a + 0.05, 0.88], [b - 0.05, 0.88]], [[b - 0.05, 0.88], [b - 0.05, 0]]] as Array<[Pt2, Pt2]>) q.on(p0, p1, (p, l) => trellis(p, 0, l, 9.5, 0.95, 0, LIN));
        const RED: Mat = '#9c2a30'; q.box('#a9a59b', 1.2, 10.2, 4.98, 5.04, 0.12, 0.2); q.box('#a9a59b', 11.3, 19.0, 4.98, 5.04, 0.12, 0.2); letters(q, RED, 'CHRISTIAN MUCHA VERLAG', 5.4, 5.3, 0.46, 0.2, 7.6, 0.08, false); letters(q, RED, 'MG MEDIENGRUPPE', 15.2, 5.3, 0.46, 0.2, 6.0, 0.08, false); letters(q, 'metal#4d4a45', 'burg.ring1', 5.9, 4.55, 0.42, 0.13, 2.9, 0.05, false);
        q.box('metal#55534f', 0.4, 9.0, 3.02, 3.12, 0.02, 0.9, true); for (const x of [2.95, 6.0]) { q.box('#2f2e2d', x - 0.28, x + 0.28, 1.2, 2.3, 0, 0.08, true); q.box('#cfcabb', x - 0.22, x + 0.22, 1.28, 2.22, 0.08, 0.085); } pipe(q, L - 0.15, 20.4);
      } },
  ],
  rows: plainRow([[4.8, 9.1, 5.75, 8.05], [9.1, 13.3, 9.95, 12.2], [13.3, 17.1, 14.1, 16.0], [17.1, 23.6, 17.7, 19.5]], { w: 1.2, frame: 0, sash: [2, 3], sill: false }, [{}, {}, { frame: 0.12, w: 1.15 }, { frame: 0.12, w: 1.05 }]),
  members: [{ is: 'cornice', y: [4.62, 5.0], d: 0.2, under: 'none' }, { is: 'belt', y: [8.6, 8.8], d: 0.16 }, { is: 'belt', y: [9.1, 9.26], d: 0.2 }, { is: 'belt', y: [12.75, 12.92], d: 0.16 }, { is: 'belt', y: [13.3, 13.46], d: 0.2 }, { is: 'belt', y: [17.0, 17.18], d: 0.16 }, { is: 'cornice', y: [21.1, 21.95], d: 0.9, under: 'none' }],
});

// ---------------------------------------------------------------- Burgring 3 and Babenbergerstraße 1: green plaster, cream strips, round windows at the ends and on the cut corner

const X3 = [2.2, 5.95, 9.2, 12.4, 15.65, 19.38], X3c = [1.72], X3b = [2.5, 7.0, 10.5, 14.0, 17.5, 21.0, 25.6];
export const Bu3 = house({
  key: 'bu3', house: 'context-541', photos: ['kartaview:2080330825', 'kartaview:2080331225', 'pmx:a3bca577', 'pmx:b50a3446'], top: 25.0, foot: 5.0, wall: W3, trim: S3, rough: W3, base: CL3, sashes: WHT, ground: { foot: [0.45, 0.05, '#97927f'], course: 0.5, len: 60, deep: 0.015, from: 0.45, to: 4.2 },
  sides: [
    { edges: [6], L: 21.58, x: X3, out: [[-1, 0.5, 0.1], [4.5, 6, 0.1]], rows: round3([0, 5]), holes: [{ x: 2.35, w: 2.2, lo: -1, hi: 4.0, arch: true, as: 'glazed', kind: 'restaurant', m: 'sash#4d2b27', ring: 0.08, cols: 2, wedge: 0 }, { x: 6.0, w: 1.7, lo: -1, hi: 3.45, arch: true, as: 'glazed', kind: 'sweets', m: BLK, ring: 0, wedge: 0 }, { x: 9.0, w: 1.7, lo: 0.6, hi: 3.45, arch: true, as: 'shop', kind: 'sweets', m: BLK, ring: 0, wedge: 0 }, { x: 12.5, w: 1.8, lo: 0.4, hi: 3.6, arch: true, as: 'shop', kind: 'books', m: BLK, ring: 0.1, wedge: 0.4 }, { x: 15.7, w: 1.8, lo: -1, hi: 3.6, arch: true, as: 'glazed', kind: 'books', m: BLK, ring: 0.1, wedge: 0.4 }, { x: 19.38, w: 1.8, lo: 0.4, hi: 3.6, arch: true, as: 'shop', kind: 'books', m: BLK, ring: 0.1, wedge: 0.4 }], draw: (q, L) => {
      dress3(q, L, X3, [[X3[0], 0, 4.3], [X3[5], 17.3, L]]); const T: Mat = '#9db3b2'; q.box(T, 0.03, 1.22, -0.15, 4.6, 0, 0.06); q.box(T, 3.48, 4.45, -0.15, 4.6, 0, 0.06); q.box(T, 1.22, 3.48, 4.02, 4.6, 0, 0.06); for (const [x, w] of [[0.62, 0.36], [3.97, 0.34]]) { q.box('#2c2524', x - w, x + w, 1.1, 2.5, 0.06, 0.14, true); for (const v of [-0.16, 0.16]) q.box('#d8d3c4', x + v - 0.12, x + v + 0.12, 1.35, 2.3, 0.14, 0.145); }
      // the ice cream parlour: pale marble round two arches, a white board with blue and red letters, a cone as a sign
      q.wall('#c3c5c3', 4.45, 10.6, 0.3, 3.75, [{ x: 6.0, w: 1.72, lo: -1, hi: 3.46, arch: true }, { x: 9.0, w: 1.72, lo: -1, hi: 3.46, arch: true }], 0.06, 0.08); q.box('#e1e1dc', 4.45, 10.6, 3.72, 4.62, 0, 0.16, true); letters(q, '#2d5e9e', 'Zanoni', 5.85, 4.17, 0.7, 0.17, 2.35, 0.03, true); letters(q, '#c23a35', '&', 7.52, 4.17, 0.7, 0.17, 0.7, 0.03, true); letters(q, '#2d5e9e', 'Zanoni', 9.2, 4.17, 0.7, 0.17, 2.35, 0.03, true); q.on([7.5, 0.1], [7.5, 0.9], (p, l) => { p.prism('#c08b4e', [[l / 2 - 0.2, 2.75], [l / 2, 2.05], [l / 2 + 0.2, 2.75]], -0.06, 0.06); p.ball('#4d8a68', [l / 2 - 0.13, 2.95, 0], 0.19, 7); p.ball('#c23a35', [l / 2 + 0.14, 2.97, 0], 0.19, 7); p.ball('#d9c489', [l / 2, 3.16, 0], 0.19, 7); });
      letters(q, 'metal#6d6c66', 'Jugendinfo', 14.1, 4.3, 0.42, 0.06, 2.9, 0.05, false); for (const [a, b] of [[0.35, 4.15], [17.5, 21.3]]) terrace(q, S3, a, b, 5.15, 0.95, [a + 0.45, b - 0.45], { drop: 0.7, w: 0.32, rail: 'stone', h: 0.88 }); pipe(q, 0.12, 21.6);
    } },
    { edges: [7], L: 3.45, x: X3c, out: [[-1, 1, 0.1]], rows: round3([0]), holes: [{ x: 1.72, w: 1.9, lo: -1, hi: 3.7, arch: true, as: 'glazed', kind: 'bar', m: BLK, ring: 0.1, wedge: 0.4 }], draw: (q, L) => { dress3(q, L, X3c, [[X3c[0], 0, L]]); terrace(q, S3, 0.25, L - 0.25, 5.15, 0.95, [0.6, L - 0.6], { drop: 0.7, w: 0.32, rail: 'stone', h: 0.88 }); } },
    { edges: [0], L: 28.05, x: X3b, out: [[-1, 0.5, 0.1], [5.5, 7, 0.1]], rows: round3([0, 6]), holes: [...X3b.map((x, i): Hole => (i === 3 ? { x, w: 2.0, lo: -1, hi: 4.1, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.16, wedge: 0.4, deep: 0.5 } : { x, w: 1.7, lo: i % 3 ? 0.5 : -1, hi: 3.6, arch: true, as: i % 3 ? 'shop' : 'glazed', kind: i < 3 ? 'bar' : 'restaurant', m: BLK, ring: 0.1, wedge: 0.4 }))], draw: (q, L) => { dress3(q, L, X3b, [[X3b[0], 0, 4.85], [X3b[6], 23.2, L]]); for (const x of [X3b[0], X3b[6]]) terrace(q, S3, x - 1.9, x + 1.9, 5.15, 0.95, [x - 1.5, x + 1.5], { drop: 0.7, w: 0.32, rail: 'stone', h: 0.88 }); pipe(q, L - 0.14, 21.6); } },
  ],
  rows: plainRow([[5.0, 9.4, 6.15, 8.45], [9.4, 13.9, 10.55, 12.75], [13.9, 17.85, 14.8, 16.8], [17.85, 25.0, 18.65, 20.45]], { w: 1.25, frame: 0.1, sash: [2, 3], sill: true }, [{ frame: 0 }, { frame: 0 }, { frame: 0.14 }, { frame: 0.14, w: 1.15 }]),
  members: [{ is: 'cornice', y: [4.78, 5.18], d: 0.22, under: 'none' }, { is: 'belt', y: [9.55, 9.8], d: 0.2 }, { is: 'belt', y: [13.92, 14.08], d: 0.18 }, { is: 'belt', y: [17.9, 18.08], d: 0.18 }, { is: 'belt', y: [21.4, 21.54], d: 0.14 }, { is: 'cornice', y: [22.5, 23.2], d: 0.95, under: 'none' }],
});

// ---------------------------------------------------------------- Babenbergerstraße 5: rose plaster and cream stone, heavy consoles in pairs with small windows between them under the eaves

const X5m = [1.75, 4.42, 5.65, 6.88, 9.55], X5t = even(1.75, 9.55, 4), X5a = [1.45, 4.25, 7.05, 9.85], X5b = even(1.45, 12.3, 5);
export const Ba5a = house({
  key: 'ba5a', house: 'context-1386', photos: ['commons:Babenbergerstraße 05.JPG', 'commons:Babenbergerstraße 04.JPG', 'commons:Wien 01 Babenbergerstraße a.jpg'], top: 28.0, foot: 5.0, wall: W5, trim: S5, rough: R5, base: R5, sashes: B5, ground: { foot: [0.5, 0.06, '#9d968a'], course: 0.5, len: 1.4, deep: 0.035, from: 0.5, to: 4.6 },
  sides: [{ edges: [2, 3], L: 11.29, x: X5m, rows: Object.fromEntries([1, 2, 3, 4].map((r) => [r, { bays: { 1: { w: 0.86 }, 3: { w: 0.86 } } }])), holes: [cafe5(X5a[0]), { x: X5a[1], w: 1.7, lo: -1, hi: 3.95, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.16, wedge: 0.5, deep: 0.5 }, cafe5(X5a[2], { as: 'glazed', lo: -1 }), cafe5(X5a[3])], draw: (q, L) => {
    const S = S5, x = X5m[2]; dress5(q, L, [X5m[0], X5m[4]], 25.0, false, X5t); for (const s of [0.36, L - 0.36]) for (const [a, b] of [[5.4, 9.1], [9.8, 13.4], [14.1, 17.5], [18.2, 21.5]]) pil(q, S, s, 0.55, a, b, 0.14, { flutes: false });
    // group of three windows: strips with scrolls, in the third floor two maidens carry a shelf on small corbels
    for (const [lo, hi] of [[6.0, 8.3], [10.35, 12.6], [18.7, 20.5]]) { for (const v of [-1.82, -0.66, 0.66, 1.82]) { q.box(S, x + v - 0.12, x + v + 0.12, lo - 0.1, hi + 0.12, 0, 0.1); q.box(S, x + v - 0.15, x + v + 0.15, hi + 0.12, hi + 0.22, 0, 0.15, true); bracket(q, S, x + v, hi + 0.22, hi + 0.62, 0, 0.26, 0.17); } q.box(S, x - 2.0, x + 2.0, hi + 0.24, hi + 0.56, 0, 0.05); q.box(S, x - 2.12, x + 2.12, hi + 0.62, hi + 0.74, 0, 0.3, true); q.box(S, x - 2.18, x + 2.18, hi + 0.74, hi + 0.86, 0, 0.38, true); q.box(S, x - 2.05, x + 2.05, lo - 0.24, lo - 0.1, 0, 0.17, true); }
    for (const s of [-1, 1]) { pil(q, S, x + s * 1.86, 0.34, 14.30, 16.85, 0.42, { leafy: true }); q.box(S, x + s * 0.68 - 0.27, x + s * 0.68 + 0.27, 13.70, 14.38, 0, 0.62, true); maiden(q, S, x + s * 0.68, 14.38, 0.34, 2.36, s as 1 | -1); q.box(S, x + s * 0.68 - 0.2, x + s * 0.68 + 0.2, 16.72, 16.88, 0.1, 0.56, true); } q.box(S, x - 2.08, x + 2.08, 16.88, 17.04, 0, 0.6, true); corbels(q, S, x - 2.05, x + 2.05, 17.04, 17.34, 0.62, 0.32, 0.16); q.box(S, x - 2.2, x + 2.2, 17.34, 17.52, 0, 0.8, true);
    for (const v of X5t) for (const s of [-1, 1]) q.box(S, v + s * 1.05 - 0.26, v + s * 1.05 + 0.26, 22.35, 24.25, 0, 0.03); for (const v of X5t) for (const s of [-1, 1]) q.box(S, v + s * 0.78 - 0.05, v + s * 0.78 + 0.05, 22.3, 24.3, 0, 0.07);
    q.box(S, x - 2.05, x + 2.05, 13.6, 13.72, 0, 0.66, true); eaves(q, L, 28.0, 0.9, 0.4, -0.9, 'metal#6b7174');
  } }],
  rows: rows5([[21.8, 28.0, 22.4, 24.2]], 28.0).map((r, i) => (i === 4 ? { ...r, w: 1.45, at: X5t.map((v) => v / 11.29) } : r)),
  members: [{ is: 'cornice', y: [4.85, 5.2], d: 0.24, under: 'none' }, { is: 'belt', y: [9.3, 9.55], d: 0.2 }, { is: 'belt', y: [13.62, 13.85], d: 0.18 }, { is: 'belt', y: [17.7, 17.92], d: 0.18 }, { is: 'belt', y: [21.7, 22.0], d: 0.24 }, { is: 'belt', y: [24.9, 25.1], d: 0.16 }, { is: 'cornice', y: [27.4, 28.0], d: 1.0, under: 'none' }],
});
export const Ba5b = house({
  key: 'ba5b', house: 'context-1388', photos: ['commons:Babenbergerstraße 05.JPG', 'commons:Babenbergerstraße 04.JPG', 'commons:Wien 01 Babenbergerstraße a.jpg'], top: 25.2, foot: 5.0, wall: W5, trim: S5, rough: R5, base: R5, sashes: B5, ground: { foot: [0.5, 0.06, '#9d968a'], course: 0.5, len: 1.4, deep: 0.035, from: 0.5, to: 4.6 },
  sides: [
    { edges: [4], L: 14.54, x: X5b, holes: [cafe5(X5b[0]), cafe5(X5b[1]), cafe5(X5b[2], { as: 'glazed', lo: -1 }), cafe5(X5b[3]), cafe5(X5b[4])], draw: (q, L) => { dress5(q, L, X5b, 22.2); for (const [a, b] of [[5.4, 9.1], [9.8, 13.4], [14.1, 17.5], [18.2, 21.7]]) pil(q, S5, L - 0.4, 0.55, a, b, 0.14, { flutes: false }); eaves(q, L, 25.2, 0.9, 0.4, -0.9, 'metal#7d9088'); pipe(q, 0.16, 24.0); } },
    { edges: [5], L: 0.54, x: [], holes: [], draw: (q, L) => corner5(q, L) },
    { edges: [6], L: 0.95, x: [], holes: [], draw: (q, L) => corner5(q, L) },
    { edges: [7], L: 0.86, x: [], holes: [], draw: (q, L) => corner5(q, L) },
    { edges: [8], L: 2.02, x: [1.0], holes: [], draw: (q, L) => { dress5(q, L, [], 22.2); eaves(q, L, 25.2, 0.9, 0.4, -0.9, 'metal#7d9088'); } },
  ],
  rows: rows5([], 25.2),
  members: [{ is: 'cornice', y: [4.85, 5.2], d: 0.24, under: 'none' }, { is: 'belt', y: [9.3, 9.55], d: 0.2 }, { is: 'belt', y: [13.62, 13.85], d: 0.18 }, { is: 'belt', y: [17.7, 17.92], d: 0.18 }, { is: 'belt', y: [22.0, 22.25], d: 0.18 }, { is: 'cornice', y: [24.6, 25.2], d: 1.0, under: 'none' }],
});
