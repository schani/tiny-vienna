import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { stucco, plainRow } from './krugerPieces';
import { letters, opening, type Hole } from './herrengassePieces';
import { rails } from './kaerntnerPieces';
import { blocks, field, OAK, railing, steps } from './ringPieces';
import { hoodOn, jamb, tendrils } from './schillerPieces';
import { slimPil } from './towerPieces';
import { house, pipe } from './viertelKit';

/** Getreidemarkt 10: white with grey stone, a bay over two storeys on four scrolls, a grey ground floor with arches. After a photograph of Commons, see photos.md. */

const W: Mat = '#dbdad7', S: Mat = '#c9c6bd', B: Mat = '#a2a3a9', F: Mat = 'sash#8b857b', TOP = 24.9, L10 = 25.8, X = [2.65, 6.25, 9.05, 13.0, 16.95, 19.75, 23.15], BAY = 3;
const teeth = (q: Part, x0: number, x1: number, y: number, d: number, step = 0.3): void => blocks(q, S, x0, x1, y, y + 0.14, d, step);
const single = (q: Part, x: number): void => {
  // main floor: gable on two scrolls, teeth under it
  jamb(q, S, x, 0.57, 11.25, 13.75, 0.17, 0.08); q.box(S, x - 0.86, x + 0.86, 10.42, 11.12, 0, 0.09); for (const s of [-1, 1]) q.box(S, x + s * 0.88 - 0.05, x + s * 0.88 + 0.05, 13.1, 13.95, 0, 0.12); q.box(S, x - 0.82, x + 0.82, 13.98, 14.3, 0, 0.1); teeth(q, x - 0.76, x + 0.76, 14.32, 0.26); for (const s of [-1, 1]) bracket(q, S, x + s * 0.82, 14.0, 14.46, 0, 0.26, 0.16); hoodOn(q, S, W, x, 14.46, 1.12, 'g', { out: 0.4, rise: 0.46, drop: 0 });
  // floor over it: straight hood, sill on two feet
  jamb(q, S, x, 0.55, 15.8, 17.95, 0.17, 0.08); q.box(S, x - 0.94, x + 0.94, 15.62, 15.8, 0, 0.22, true); for (const s of [-1, 1]) { bracket(q, S, x + s * 0.7, 15.3, 15.62, 0, 0.18, 0.18); bracket(q, S, x + s * 0.8, 18.34, 18.78, 0, 0.24, 0.16); q.box(S, x + s * 0.86 - 0.05, x + s * 0.86 + 0.05, 17.4, 18.2, 0, 0.11); } q.box(S, x - 0.8, x + 0.8, 18.3, 18.6, 0, 0.09); teeth(q, x - 0.74, x + 0.74, 18.64, 0.24); steps(q, S, x - 1.06, x + 1.06, 18.8, [[0.12, 0.3], [0.1, 0.4]]);
  jamb(q, S, x, 0.55, 20.15, 22.0, 0.16, 0.07); q.box(S, x - 0.84, x + 0.84, 22.26, 22.4, 0, 0.16, true); jamb(q, S, x, 0.56, 7.1, 9.02, 0.17, 0.07);
};
const twin = (q: Part, x: number): void => {
  for (const [lo, hi, cap] of [[11.25, 13.75, false], [15.8, 17.95, true]] as const) {
    for (const s of [-1, 1]) { slimPil(q, S, x + s * 1.42, 0.36, lo, hi + 0.36, cap, 0.13); q.box(S, x + s * 1.42 - 0.26, x + s * 1.42 + 0.26, lo - 0.86, lo - 0.12, 0, 0.17); q.box(S, x + s * 1.13 - 0.06, x + s * 1.13 + 0.06, lo, hi + 0.1, 0, 0.07); }
    q.box(S, x - 1.18, x + 1.18, lo - 0.84, lo - 0.12, 0, 0.07); for (const s of [-1, 1]) { field(q, S, x + s * 0.6 - 0.46, x + s * 0.6 + 0.46, lo - 0.74, lo - 0.24, 0.1, 0.05); tendrils(q, S, x + s * 0.6 - 0.4, x + s * 0.6 + 0.4, lo - 0.49, 0.32, 0.4, 0.07); } q.box(S, x - 1.76, x + 1.76, lo - 0.14, lo, 0, 0.24, true);
    q.box(S, x - 1.64, x + 1.64, hi + 0.36, hi + 0.98, 0, 0.13); q.detail(0.08, () => { for (const v of [-1.3, -0.62, 0, 0.62, 1.3]) q.arc(S, x + v, hi + 0.68, 0.06, 0.13, 0.13, 0.17, 0, Math.PI * 2, 8); }); teeth(q, x - 1.6, x + 1.6, hi + 1.0, 0.3);
  }
  steps(q, S, x - 1.86, x + 1.86, 14.9, [[0.12, 0.38], [0.12, 0.5]]); hoodOn(q, S, W, x, 19.1, 1.86, 'b', { out: 0.42, rise: 0.42, drop: 0 }); for (const s of [-1, 1]) bracket(q, S, x + s * 1.42, 9.3, 9.8, 0, 0.36, 0.4);
  for (const s of [-1, 1]) { jamb(q, S, x + s * 0.6, 0.45, 20.15, 22.0, 0.15, 0.07); jamb(q, S, x + s * 0.6, 0.46, 7.1, 9.02, 0.14, 0.07); } q.box(S, x - 1.4, x + 1.4, 22.26, 22.4, 0, 0.16, true);
};
/** the bay: three windows to the street and a narrow one at each side, over two storeys, a terrace on it */
const oriel = (q: Part, x: number): void => {
  const H = 2.3, D = 1.05, y0 = 9.86, y1 = 19.82, floors = [[11.3, 14.1], [16.15, 18.35]] as const, m: Mat = '#cfccc4';
  for (const v of [-1.98, -0.92, 0.92, 1.98]) bracket(q, S, x + v, 8.62, 9.72, 0, D + 0.05, 0.34); q.box(S, x - H - 0.12, x + H + 0.12, 9.7, 9.86, 0, D + 0.14, true); steps(q, S, x - H - 0.2, x + H + 0.2, 9.86, [[0.16, D + 0.26], [0.14, D + 0.38]]);
  const front = (draw: (p: Part, l: number) => void): void => q.on([x - H, D], [x + H, D], draw);
  front((p, l) => {
    const c = l / 2, wins = floors.flatMap(([lo, hi]) => [{ x: c, w: 1.26, lo, hi }, { x: c - 1.45, w: 0.66, lo, hi }, { x: c + 1.45, w: 0.66, lo, hi }]); p.wall(m, 0, l, y0, y1, wins, 0, 0.16); for (const w of wins) p.casement(w, -0.15, F, w.w > 1 ? 2 : 1, 2);
    for (const [lo, hi] of floors) { for (const v of [0.18, c - 0.88, c + 0.88, l - 0.18]) { slimPil(p, S, v, 0.32, lo, hi + 0.34, lo > 15, 0.09); p.box(S, v - 0.22, v + 0.22, lo - 0.8, lo - 0.12, 0, 0.12); } p.box(S, -0.1, l + 0.1, lo - 0.14, lo, 0, 0.18, true); for (const [v, w] of [[c, 1.0], [c - 1.42, 0.5], [c + 1.42, 0.5]]) { field(p, S, v - w / 2, v + w / 2, lo - 0.7, lo - 0.24, 0.05, 0.05); tendrils(p, S, v - w / 2 + 0.06, v + w / 2 - 0.06, lo - 0.47, 0.3, 0.38, 0.02); } p.detail(0.08, () => { for (const v of [0.6, 0.98, c - 0.45, c - 0.15, c + 0.15, c + 0.45, l - 0.98, l - 0.6]) p.arc(S, v, hi + 0.62, 0.05, 0.11, 0, 0.05, 0, Math.PI * 2, 8); }); blocks(p, S, 0, l, hi + 0.86, hi + 1.0, 0.18, 0.26); p.box(S, -0.05, l + 0.05, hi + 0.34, hi + 0.42, 0, 0.09, true); }
  });
  for (const s of [-1, 1]) q.on(s < 0 ? [x - H, 0] : [x + H, D], s < 0 ? [x - H, D] : [x + H, 0], (p, l) => { const wins = floors.map(([lo, hi]) => ({ x: l / 2, w: 0.5, lo, hi })); p.wall(m, 0, l, y0, y1, wins, 0, 0.12); for (const w of wins) p.casement(w, -0.11, F, 1, 2); for (const [lo] of floors) p.box(S, 0, l, lo - 0.14, lo, 0, 0.18, true); });
  for (const y of [15.08, 19.36]) steps(q, S, x - H - 0.24, x + H + 0.24, y, [[0.14, D + 0.26], [0.14, D + 0.38], [0.1, D + 0.44]]); q.box(S, x - H - 0.1, x + H + 0.1, 19.7, 19.86, 0, D + 0.1, true); railing(q, S, x - H, x + H, 19.86, D, 0.86);
  // palms on the terrace
  q.detail(0.08, () => { for (const s of [-1, 1]) { const c = x + s * 1.5; q.box('#4b4540', c - 0.2, c + 0.2, 19.86, 20.3, 0.42, 0.82); for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.55 + (k % 3) * 0.12, up = 21.3 - (k % 4) * 0.14; q.limb('#4c6a34', [c, 20.6, 0.62], [c + Math.cos(a) * r * 0.55, up, 0.62 + Math.sin(a) * r * 0.55], 0.02, 0.03, 4); q.limb('#567a3c', [c + Math.cos(a) * r * 0.55, up, 0.62 + Math.sin(a) * r * 0.55], [c + Math.cos(a) * r, up - 0.18, 0.62 + Math.sin(a) * r], 0.03, 0.008, 4); } } });
};
const portal = (q: Part, x: number): void => {
  const z = 0.42; for (const s of [-1, 1]) { const a = x + s * 1.3, b = x + s * 2.0; q.box(S, Math.min(a, b), Math.max(a, b), -0.6, 5.75, 0, z, true); q.box('#8f8f92', Math.min(a, b) - 0.05, Math.max(a, b) + 0.05, -0.6, 0.55, 0, z + 0.08, true); slimPil(q, S, x + s * 1.64, 0.46, 0.55, 3.55, false, z + 0.07); q.box(S, x + s * 1.64 - 0.24, x + s * 1.64 + 0.24, 3.75, 5.55, z, z + 0.05); q.box(S, Math.min(a, b) - 0.06, Math.max(a, b) + 0.06, 3.55, 3.74, 0, z + 0.14, true); }
  q.wall(S, x - 1.3, x + 1.3, -0.6, 5.75, [{ x, w: 2.5, lo: -1, hi: 5.02, arch: true }], z, 0.2); opening(q, { x, w: 2.5, lo: -1, hi: 5.02, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.17, deep: 0.3 }, S, z + 0.004); mask(q, S, x, 5.2, z + 0.14, 0.5);
  // figures lying in the corners over the arch
  for (const s of [-1, 1]) { q.ball(S, [x + s * 0.98, 5.42, z + 0.08], [0.1, 0.13, 0.1], 7); q.limb(S, [x + s * 0.9, 5.25, z + 0.06], [x + s * 1.18, 4.72, z + 0.06], 0.13, 0.12, 6); q.limb(S, [x + s * 1.18, 4.72, z + 0.06], [x + s * 1.24, 4.2, z + 0.05], 0.11, 0.06, 6); q.limb(S, [x + s * 0.95, 5.25, z + 0.08], [x + s * 0.55, 5.32, z + 0.08], 0.05, 0.035, 5); }
  q.box(S, x - 2.08, x + 2.08, 5.75, 5.95, 0, z + 0.12, true); q.box(S, x - 2.0, x + 2.0, 5.95, 6.6, 0, z); q.box('#3f5a50', x - 0.5, x + 0.5, 5.86, 6.72, z, z + 0.16, true); q.detail(0.08, () => q.ball('#4d6a5e', [x, 6.3, z + 0.16], [0.24, 0.3, 0.06], 8)); for (const s of [-1, 1]) { for (const v of [0.78, 1.0, 1.76, 1.94]) bracket(q, S, x + s * v, 6.05, 6.58, z, 0.12, 0.13); stucco(q, S, x + s * 1.4, 6.3, 0.22); } steps(q, S, x - 2.14, x + 2.14, 6.6, [[0.14, z + 0.2], [0.14, z + 0.32]]);
  // three windows over the gate between pilasters
  const wins = [{ x, w: 1.2, lo: 7.12, hi: 9.02 }, { x: x - 1.4, w: 0.6, lo: 7.12, hi: 9.02 }, { x: x + 1.4, w: 0.6, lo: 7.12, hi: 9.02 }]; q.wall(S, x - 2.26, x + 2.26, 6.88, 9.7, wins, 0.27, 0.17); for (const w of wins) q.casement(w, 0.105, F, w.w > 1 ? 2 : 1, 3); for (const v of [-1.95, -0.86, 0.86, 1.95]) for (let k = 0; k < 5; k++) q.box(S, x + v - 0.2, x + v + 0.2, 7.05 + k * 0.42, 7.42 + k * 0.42, 0.25, 0.34);
};
const arch = (x: number, w: number, door = false): Hole => ({ x, w, lo: door ? -1 : 0.22, hi: 5.05, arch: true, as: 'shop', kind: 'home', m: 'metal#6a6c71', ring: 0, out: 0 });
export const Getr10 = house({
  key: 'getr10', house: 'context-725', photos: ['commons:Getreidemarkt 19.JPG'], top: TOP, foot: 6.88, wall: W, trim: S, rough: W, base: B, sashes: F, ground: { course: 1.13, len: 3.4, deep: 0.012, from: 0.3, to: 6.7, foot: [0.3, 0.05, '#8d8e93'] },
  sides: [{ edges: [5, 6, 7], L: L10, x: X, rows: { 1: { bays: { 0: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 6: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 3: null } }, 2: { bays: { 0: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 6: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 3: null } }, 3: { bays: { 0: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 6: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 3: null } }, 4: { bays: { 0: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 6: { w: 2.1, parts: 2, post: 0.28, sash: undefined }, 3: { w: 3.7, parts: 3, post: 0.36, sash: undefined } } } }, holes: [...[0, 6].map((i) => arch(X[i], 2.25)), ...[1, 2, 5].map((i) => arch(X[i], 1.78)), arch(X[4], 1.78, true), { x: X[BAY], w: 4.0, lo: -1, hi: 6.7, as: 'none', open: true, ring: 0 }], draw: (q, L) => {
    for (const i of [1, 2, 4, 5]) single(q, X[i]); for (const i of [0, 6]) twin(q, X[i]); oriel(q, X[BAY]); portal(q, X[BAY]);
    for (const v of [-1, 0, 1]) jamb(q, S, X[BAY] + v * 1.35, 0.5, 20.15, 22.0, 0.14, 0.07); q.box(S, X[BAY] - 2.2, X[BAY] + 2.2, 22.26, 22.4, 0, 0.16, true);
    teeth(q, 0, L, 9.82, 0.24, 0.42); blocks(q, S, 0, L, 23.16, 23.66, 0.5, 0.46, 0.2); q.box(S, 0, L, 22.62, 22.78, 0, 0.1, true); for (const s of [0, 1]) letters(q, '#33342f', '10', X[BAY] + (s ? 1.64 : -1.64), 3.2, 0.16, 0.5, 0.3, 0.01, true); pipe(q, 0.12, 23, 'metal#c9c7c0');
  } }],
  rows: plainRow([[6.88, 9.72, 7.1, 9.02], [9.72, 15.3, 11.25, 13.75], [15.3, 19.6, 15.8, 17.95], [19.6, TOP, 20.15, 22.0]], { w: 1.14, frame: 0, sill: false, sash: [2, 2] }, [{ w: 1.12, sash: [2, 3], face: 'bands', course: 0.46, deep: 0.07 }, {}, { w: 1.1 }, { w: 1.1 }]),
  members: [{ is: 'belt', y: [6.74, 6.98], d: 0.13 }, { is: 'cornice', y: [9.96, 10.4], d: 0.34, under: 'none' }, { is: 'belt', y: [11.1, 11.25], d: 0.12 }, { is: 'belt', y: [19.62, 20.12], d: 0.2 }, { is: 'cornice', y: [23.64, TOP], d: 0.9, under: 'none' }],
});
