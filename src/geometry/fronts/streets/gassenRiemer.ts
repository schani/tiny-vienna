import type { Mat, Part } from '../../heroes/iconicKit';
import { mask } from '../../heroes/ringOrnament';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { awning } from '../cloth';
import { letters, type Hole } from './herrengassePieces';
import { cartouche } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { archway, field, OAK, pil, quoin, shell, steps, swagged } from './ringPieces';
import { eaves, even, house, pipe, same } from './viertelKit';

/** Riemergasse 6 to 14, the west side between Schulerstraße and Singerstraße, after street views from both ends; see photos.md. Left is south. */

const W: Mat = 'sash#dcdad3';

// ---------------------------------------------------------------- no. 14, "Erbaut 1931 Ingenieur Julius Müller": white plaster and rough piers, a band that flares out over the first floor, ribs between pairs of windows, long balconies between the two wings

const M14: Mat = '#cfcecb', M14r: Mat = '#bdbcb9', M14t: Mat = '#d8d7d3', D14: Mat = 'metal#2d2c2b', F14 = [0, 1, 2, 3, 4].map((k) => 8.25 + 3.3 * k);
/** band of rough plaster that leans outwards, its ends closed */
const flare = (q: Part, x0: number, x1: number, y0: number, y1: number, z: number, d: number): void => {
  const p: Array<[number, number]> = [[0.04, y0], [d * 0.28, y0 + (y1 - y0) * 0.45], [d * 0.62, y0 + (y1 - y0) * 0.8], [d, y1 - 0.1], [d, y1], [0, y1 + 0.12]];
  q.run([[x0, z], [x1, z]], p, M14r); q.box(M14r, x0, x1, y0 - 0.06, y0, 0, z + 0.05, true);
  for (const x of [x0, x1]) for (let i = 0; i + 1 < p.length; i++) { const a: [number, number, number] = [x, p[i][1], z + p[i][0]], b: [number, number, number] = [x, p[i + 1][1], z + p[i + 1][0]], c: [number, number, number] = [x, (y0 + y1) / 2, z]; q.tri(M14r, c, ...(x === x0 ? [a, b] as const : [b, a] as const)); }
};
/** convex ribs side by side from the band to the eaves */
const ribs = (q: Part, x: number, z: number, y0 = 8.3, y1 = 24.45): void => { q.box(M14t, x - 0.5, x + 0.5, y0, y1, 0, z + 0.03); q.curve(() => { for (const c of [-0.34, 0, 0.34]) for (let k = 0; k < 5; k++) { const a = (Math.PI * k) / 5, b = (Math.PI * (k + 1)) / 5; q.quad(M14t, [x + c - Math.cos(a) * 0.15, y0, z + 0.03 + Math.sin(a) * 0.1], [x + c - Math.cos(b) * 0.15, y0, z + 0.03 + Math.sin(b) * 0.1], [x + c - Math.cos(b) * 0.15, y1, z + 0.03 + Math.sin(b) * 0.1], [x + c - Math.cos(a) * 0.15, y1, z + 0.03 + Math.sin(a) * 0.1]); } }); };
const under = (q: Part, x: number, z: number): void => { for (const [k, y] of F14.entries()) { if (k) field(q, M14t, x - 1.05, x + 1.05, y - 0.1, y + 0.55, z + 0.03, 0.06); q.box(M14t, x - 1.12, x + 1.12, y + 0.6, y + 0.7, 0, z + 0.12, true); } q.box(M14t, x - 1.12, x + 1.12, 4.2, 4.3, 0, z + 0.12, true); };
export const Rm14 = house({
  key: 'rm14', house: 'context-239', photos: ['commons:Wien 01 Riemergasse a.jpg', 'commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg', 'commons:Erbaut 1931 INGENIEUR Julius Müller (Wien).jpg'], top: 24.9, foot: 3.9, wall: M14, trim: M14t, base: M14, rough: M14r, sashes: W, ground: { course: 0, foot: [0.7, 0.05, '#b1afab'] },
  sides: [
    { edges: [17, 18], L: 16.55, x: [2.65, 5.85, 9.55, 12.35, 15.15], fore: [[0, 8.0, 0.3]],
      holes: [{ x: 2.65, w: 2.3, lo: 0.7, hi: 3.3, as: 'shop', kind: 'generic2', m: D14, ring: 0.05 }, { x: 5.95, w: 1.7, lo: -1, hi: 3.3, as: 'door', m: D14, light: 'glass', ring: 0.05, deep: 0.35 }, ...same<Hole>([9.55, 12.35, 15.15], { w: 2.45, lo: 0.35, hi: 3.2, as: 'glazed', kind: 'restaurant', m: D14, ring: 0.05 })],
      draw: (q) => {
        const z = 0.3; q.box(M14r, 0.0, 1.35, 0.7, 24.5, 0, z + 0.04); for (const x of [4.25, 7.42]) ribs(q, x, z); for (const x of [2.65, 5.85]) under(q, x, z); flare(q, 0, 8.0, 6.7, 8.2, z, 0.34); flare(q, 8.0, 16.55, 6.7, 8.2, 0.42, 0.36);
        // four long balconies with straight bars and panels of rings
        for (const y of F14.slice(1)) { q.box(M14t, 8.02, 16.5, y - 0.16, y + 0.02, 0, 1.05, true); const r = 'metal#d9d8d2' as Mat; q.on([8.02, 1.0], [16.5, 1.0], (p, l) => { p.box(r, 0, l, y + 0.98, y + 1.03, -0.03, 0.03); p.box(r, 0, l, y + 0.1, y + 0.13, -0.015, 0.015); p.detail(0.06, () => { const n = 64; for (let k = 0; k <= n; k++) { const x = (l * k) / n; p.box(r, x - 0.011, x + 0.011, y + 0.04, y + 0.98, -0.011, 0.011); } for (const c of [0.2, 0.5, 0.8]) for (const v of [0.32, 0.55, 0.78]) p.arc(r, l * c, y + v, 0.075, 0.1, -0.015, 0.02, 0, Math.PI * 2, 10); }); }); for (const [a, b] of [[8.06, 0], [16.46, 1]] as const) q.on(b ? [a, 1.0] : [a, 0.3], b ? [a, 0.1] : [a, 1.0], (p, l) => { p.box(r, 0, l, y + 0.98, y + 1.03, -0.02, 0.02); p.detail(0.06, () => { for (let k = 0; k < 6; k++) p.box(r, (l * k) / 6, (l * k) / 6 + 0.022, y + 0.04, y + 0.98, -0.011, 0.011); }); }); }
        awning(q, { m: 'cloth#5a4a3c', d: 2.3, drop: 0.75, valance: 0.2 }, 8.3, 16.4, 3.7, 0.1); letters(q, '#e6e2d8', 'MAGAZIN', 12.4, 3.0, 0.2, 2.2, 1.4, 0.006, false); q.box('#e3e1da', 13.4, 15.8, 4.0, 4.75, 0.02, 0.12, true); letters(q, '#2d2b29', 'MAGAZIN', 14.6, 4.37, 0.3, 0.125, 2.0, 0.006, false);
      } },
    { edges: [20], L: 8.97, x: [3.1, 6.3], fore: [[0, 8.97, 0.59]], holes: [{ x: 3.1, w: 2.3, lo: 0.35, hi: 3.2, as: 'glazed', kind: 'food', m: D14, ring: 0.05 }, { x: 6.3, w: 2.3, lo: 0.7, hi: 3.2, as: 'shop', kind: 'food', m: D14, ring: 0.05 }], names: [[4.6, 'VINUM', 'food']],
      draw: (q, L) => { const z = 0.59; q.box(M14r, L - 1.35, L, 0.7, 24.5, 0, z + 0.04); for (const x of [1.45, 4.7]) ribs(q, x, z); for (const x of [3.1, 6.3]) under(q, x, z); flare(q, 0, L, 6.7, 8.2, z, 0.34); awning(q, { m: 'cloth#c9d2cb', d: 1.7, drop: 0.7, valance: 0.18 }, 1.5, 7.9, 3.6, z + 0.05); } },
  ],
  rows: plainRow([[3.9, 8.25, 4.3, 6.3], ...F14.map((y, k): [number, number, number, number] => [y, k === 4 ? 24.9 : y + 3.3, y + 0.7, y + 2.65])], { w: 2.0, parts: 2, post: 0.42, frame: 0.08, sash: undefined, sill: false }),
  members: [{ is: 'cornice', y: [24.45, 24.9], d: 0.62, under: 'none' }],
});

// ---------------------------------------------------------------- no. 12: cream, courses on the first floor, gables over the windows of the second, straight hoods on the third

const C12: Mat = '#d1c7ad', C12b: Mat = '#d9d1ba', X12 = even(1.45, 14.63, 6);
export const Rm12 = house({
  key: 'rm12', house: 'context-330', photos: ['commons:Wien 01 Riemergasse a.jpg', 'commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg'], top: 25.9, foot: 4.2, wall: C12, trim: C12b, base: C12, sashes: W, ground: { course: 0.46, len: 60, deep: 0.03, from: 0.9, to: 3.9, foot: [0.8, 0.07, '#a9a395'] },
  sides: [{ edges: [8], L: 16.08, x: X12, holes: [...same<Hole>([X12[0], X12[1]], { w: 1.9, lo: 0.4, hi: 3.3, as: 'glazed', kind: 'generic2', m: 'sash#3b332c', ring: 0.1 }), { x: 8.04, w: 1.75, lo: -1, hi: 3.6, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.18, deep: 0.45 }, ...same<Hole>([X12[4], X12[5]], { w: 1.9, lo: 0.4, hi: 3.3, as: 'glazed', kind: 'cafe', m: 'sash#3b332c', ring: 0.1 })],
    draw: (q, L) => {
      for (const x of X12) { q.detail(0.1, () => { stucco(q, C12b, x, 24.35, 0.5); stucco(q, C12b, x, 12.0, 0.4); }); field(q, C12b, x - 0.62, x + 0.62, 8.62, 9.18, 0.06, 0.07); for (const s of [-1, 1]) bracket(q, C12b, x + s * 0.74, 11.65, 12.1, 0, 0.3, 0.14); }
      for (let k = 0; k + 1 < X12.length; k++) field(q, C12b, (X12[k] + X12[k + 1]) / 2 - 0.38, (X12[k] + X12[k + 1]) / 2 + 0.38, 24.0, 24.7, 0.05, 0.06);
      awning(q, { m: 'cloth#b9cbbf', d: 1.8, drop: 0.7, valance: 0.18 }, 11.0, 15.7, 3.85, 0.05); eaves(q, L, 25.9, 0.95, 0.5, -0.8, 'metal#7a7f80'); pipe(q, L - 0.12, 24.6);
    } }],
  rows: plainRow([[4.2, 8.15, 4.95, 7.05], [8.15, 12.75, 9.3, 11.55], [12.75, 16.5, 13.5, 15.55], [16.5, 20.1, 17.15, 19.1], [20.1, 25.9, 20.85, 22.9]], { w: 1.15, frame: 0.16, sash: [2, 2] }, [{ face: 'bands', course: 0.46, frame: 0.05 }, { head: 'gable', frieze: 0.34, rise: 0.5, out: 0.42, w: 1.2 }, { head: 'slab', frieze: 0.26, out: 0.32 }, {}, { frame: 0.13 }]),
  members: [{ is: 'cornice', y: [7.7, 8.2], d: 0.42, under: 'teeth' }, { is: 'belt', y: [12.7, 12.9], d: 0.14 }, { is: 'cornice', y: [19.75, 20.2], d: 0.4, under: 'none' }, { is: 'cornice', y: [24.85, 25.9], d: 0.85, under: 'corbels', step: 1.3 }],
});

// ---------------------------------------------------------------- no. 10: grey-white, its right part a hand's breadth forward; studded courses, bow hoods with ornament, white scrolls under the eaves

const G10: Mat = '#c7c7c3', G10b: Mat = '#d6d5d0', X10a = even(1.4, 9.27, 4), X10b = even(1.3, 6.0, 3);
const top10 = (q: Part, L: number, xs: number[]): void => {
  for (const x of xs) { q.detail(0.1, () => { stucco(q, G10b, x, 8.85, 0.5); stucco(q, G10b, x, 11.98, 0.42); }); mask(q, G10b, x, 12.35, 0.3, 0.36); for (const s of [-1, 1]) { bracket(q, G10b, x + s * 0.8, 11.6, 12.2, 0, 0.34, 0.16); bracket(q, G10b, x + s * 0.72, 23.3, 24.75, 0, 0.5, 0.2); swagged(q, G10b, x + s * 0.72, 0.3, 23.2, 0.1, 0.06); } field(q, G10b, x - 0.45, x + 0.45, 23.4, 24.5, 0.05, 0.06); }
  // studs between the courses of the first floor
  const e = [0.3, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), L - 0.3]; q.detail(0.08, () => { for (const c of e) for (let k = 0; k < 6; k++) { const y = 4.85 + k * 0.46; q.box(G10b, c - 0.16, c + 0.16, y, y + 0.24, 0, 0.1, true); } });
  eaves(q, L, 25.85, 1.0, 0.5, -0.8, 'metal#7a7f80');
};
export const Rm10 = house({
  key: 'rm10', house: 'context-332', photos: ['commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg', 'commons:Wien 01 Riemergasse a.jpg'], top: 25.85, foot: 4.2, wall: G10, trim: G10b, base: G10, sashes: W, ground: { course: 0.46, len: 60, deep: 0.03, from: 0.9, to: 3.9, foot: [0.8, 0.07, '#a3a29e'] },
  sides: [
    { edges: [12], L: 10.67, x: X10a, holes: [{ x: X10a[0], w: 1.6, lo: 0.5, hi: 3.3, as: 'sash', m: 'sash#3a342f', ring: 0.12 }, { x: X10a[1], w: 1.7, lo: -1, hi: 3.5, as: 'door', m: OAK, light: 'glass', ring: 0.18, deep: 0.45 }, ...same<Hole>([X10a[2], X10a[3]], { w: 1.9, lo: 0.4, hi: 3.3, as: 'glazed', kind: 'restaurant', m: 'sash#34392f', ring: 0.1 })], draw: (q, L) => { top10(q, L, X10a); pipe(q, 0.12, 24.6); } },
    { edges: [14], L: 7.3, x: X10b, holes: same<Hole>(X10b, { w: 1.9, lo: 0.4, hi: 3.3, as: 'glazed', kind: 'restaurant', m: 'sash#34392f', ring: 0.1 }), names: [[1.1, 'Pürstner', 'restaurant']], draw: (q, L) => { top10(q, L, X10b); for (const s of [0, 1]) quoin(q, G10b, s ? L : 0, 8.5, 19.6, s ? -1 : 1, { w: 0.5, h: 0.42, d: 0.06 }); } },
  ],
  rows: plainRow([[4.2, 8.15, 4.95, 7.0], [8.15, 12.75, 9.35, 11.5], [12.75, 16.5, 13.5, 15.5], [16.5, 20.1, 17.15, 19.1], [20.1, 25.85, 20.85, 22.8]], { w: 1.15, frame: 0.16, sash: [2, 2] }, [{ face: 'bands', course: 0.46, frame: 0.05 }, { head: 'segment', frieze: 0.34, out: 0.42, posts: 'pilasters', w: 1.2, apron: 'panel' }, { head: 'slab', frieze: 0.26, out: 0.3, apron: 'panel' }, {}, { frame: 0.13 }]),
  members: [{ is: 'cornice', y: [7.75, 8.2], d: 0.4, under: 'teeth' }, { is: 'belt', y: [12.7, 12.9], d: 0.14 }, { is: 'cornice', y: [19.7, 20.2], d: 0.45, under: 'none' }, { is: 'cornice', y: [24.75, 25.85], d: 0.92, under: 'none' }],
});

// ---------------------------------------------------------------- no. 8: light cream, seen straight on at the end of Jakobergasse: portal with a split bow full of ornament, garage doors under blind arches, bows with heads on the second floor, twin windows under the eaves, a storey of dark sheet metal over them

const C8: Mat = '#d5cdba', C8b: Mat = '#ddd7c8', S8: Mat = 'metal#4b4c4e', X8 = [2.3, 5.92, 8.75, 11.51, 14.34, 17.96];
const garage = (q: Part, x: number, w: number): void => { q.box('#d9d7d0', x - w / 2, x + w / 2, -0.6, 2.8, -0.42, -0.36); q.detail(0.06, () => { for (let y = 0.45; y < 2.7; y += 0.46) q.box('#c5c3bc', x - w / 2, x + w / 2, y, y + 0.025, -0.36, -0.352); q.box('metal#77797a', x - 0.08, x + 0.08, 1.02, 1.1, -0.36, -0.32); }); q.prism('#a59c89', Array.from({ length: 13 }, (_, k): [number, number] => { const a = (Math.PI * k) / 12; return [x + Math.cos(a) * 0.86, 2.95 + Math.sin(a) * 0.66]; }), 0, 0.055); q.box(C8b, x - 1.02, x + 1.02, 2.84, 2.95, 0, 0.09, true); q.prism(C8b, [[x - 0.13, 3.55], [x + 0.13, 3.55], [x + 0.2, 4.2], [x - 0.2, 4.2]], 0, 0.2); };
export const Rm8 = house({
  key: 'rm8', house: 'context-298', photos: ['commons:Wien 01 Jakobergasse a.jpg', 'commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg', 'commons:Wien 01 Riemergasse a.jpg'], top: 27.5, foot: 4.7, wall: C8, trim: C8b, base: C8, sashes: W, ground: { course: 0.42, len: 60, deep: 0.05, from: 0.5, to: 4.3, foot: [0.5, 0.07, '#aaa598'] },
  sides: [{ edges: [9], L: 20.27, x: X8,
    holes: [...same<Hole>([X8[0], X8[1]], { w: 1.7, lo: 0.9, hi: 3.7, arch: true, as: 'sash', m: W, ring: 0.06, wedge: 0.4, cols: 2, rows: 2 }), { x: 10.13, w: 2.0, lo: -1, hi: 3.75, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0.22, deep: 0.6 }, { x: X8[4], w: 1.9, lo: -1, hi: 2.8, as: 'none', open: true, ring: 0.08 }, { x: X8[5], w: 2.7, lo: -1, hi: 2.8, as: 'none', open: true, ring: 0.08 }], names: [[12.1, 'AN DER RIEMERGASSE', 'hotel']],
    draw: (q, L) => {
      garage(q, X8[4], 1.9); garage(q, X8[5], 2.7); for (const [x, w] of [[X8[4], 1.9], [X8[5], 2.7]]) for (const s of [-1, 1]) q.on(s < 0 ? [x - w / 2, -0.4] : [x + w / 2, 0], s < 0 ? [x - w / 2, 0] : [x + w / 2, -0.4], (p, l) => p.flat(C8, 0, l, -0.6, 2.8, 0)); for (const [x, w] of [[X8[4], 1.9], [X8[5], 2.7]]) q.quad(C8, [x - w / 2, 2.8, -0.4], [x + w / 2, 2.8, -0.4], [x + w / 2, 2.8, 0], [x - w / 2, 2.8, 0]);
      // portal: scrolls beside the arch carry two halves of a bow, a head and leaves between them
      const c = 10.13; for (const s of [-1, 1]) { bracket(q, C8b, c + s * 1.28, 3.35, 4.2, 0, 0.5, 0.26); q.box(C8b, c + s * 1.28 - 0.2, c + s * 1.28 + 0.2, 4.2, 4.34, 0, 0.6, true); for (let k = 0; k < 5; k++) { const f = (t: number): number => 4.34 + 0.72 * Math.sin(t * Math.PI * 0.42), t0 = k / 5, t1 = (k + 1) / 5, xa = c + s * (1.55 - 1.1 * t0), xb = c + s * (1.55 - 1.1 * t1), o: Array<[number, number]> = [[xa, f(t0)], [xb, f(t1)], [xb, f(t1) + 0.17], [xa, f(t0) + 0.17]]; q.prism(C8b, s < 0 ? o : [o[1], o[0], o[3], o[2]], 0, 0.56); } q.detail(0.1, () => { q.arc(C8b, c + s * 0.42, 4.98, 0.06, 0.17, 0, 0.6, 0, Math.PI * 1.7, 10); swagged(q, C8b, c + s * 0.72, 0.7, 4.35, 0.12, 0.12); }); }
      mask(q, C8b, c, 4.3, 0.24, 0.6); q.detail(0.1, () => { stucco(q, C8b, c, 4.9, 0.7); for (const s of [-1, 1]) for (let k = 0; k < 4; k++) q.ball(C8b, [c + s * (0.32 + k * 0.17), 4.5 - k * 0.05, 0.12], [0.1, 0.12, 0.08], 5); });
      for (const [i, x] of X8.entries()) {
        const outer = i === 0 || i === 5; archway(q, C8b, x, 1.22, 7.72, { rim: 0.1, d: 0.06, key: 0.32 });
        // carved field under the second floor, bow with a head over its windows
        q.detail(0.1, () => { for (const u of [-0.55, 0, 0.55]) stucco(q, C8b, x + u, 9.02, 0.36); }); for (const s of [-1, 1]) { bracket(q, C8b, x + s * 0.84, 11.85, 12.42, 0, 0.4, 0.18); q.box(C8b, x + s * 0.84 - 0.3, x + s * 0.84 + 0.3, 12.42, 12.56, 0, 0.5, true); }
        shell(q, C8b, x, 12.56, 0.82, 0.62, 0.44, 0.16); q.prism(C8b, Array.from({ length: 9 }, (_, k): [number, number] => { const t = 1 - k / 4; return [x + t * 0.8, 12.42 + (1 - t * t) * 0.7]; }), 0, 0.08); mask(q, C8b, x, 12.75, 0.1, 0.46); q.detail(0.1, () => { for (const s of [-1, 1]) q.arc(C8b, x + s * 0.42, 12.62, 0.05, 0.14, 0.06, 0.16, 0, Math.PI * 1.7, 8); });
        // hood on scrolls over the arched windows of the third, carved sill of the fourth
        archway(q, C8b, x, 1.22, 16.0, { rim: 0.12, d: 0.08, key: 0.26 }); for (const s of [-1, 1]) bracket(q, C8b, x + s * 0.82, 15.75, 16.4, 0, 0.36, 0.16); q.box(C8b, x - 1.0, x + 1.0, 16.4, 16.6, 0, 0.48, true); q.box(C8b, x - 0.92, x + 0.92, 16.3, 16.4, 0, 0.36, true); q.box(C8b, x - 0.92, x + 0.92, 17.45, 17.62, 0, 0.3, true); q.detail(0.1, () => { for (let k = -2; k <= 2; k++) swagged(q, C8b, x + k * 0.32, 0.26, 17.38, 0.09, 0.05); stucco(q, C8b, x, 19.95, 0.5); });
        // top storey: twins with a small column between them, a single window in the outer axes
        q.box(C8b, x - 1.05, x + 1.05, 24.02, 24.18, 0, 0.42, true); q.box(C8b, x - 0.98, x + 0.98, 23.92, 24.02, 0, 0.3, true); if (outer) { archway(q, C8b, x, 1.22, 23.72, { rim: 0.14, d: 0.08, key: 0.2 }); for (const s of [-1, 1]) q.detail(0.1, () => stucco(q, C8b, x + s * 0.85, 23.5, 0.25)); } else for (const u of [-0.5, 0.5]) archway(q, C8b, x + u, 0.68, 23.72, { rim: 0.1, d: 0.07, key: 0 }); for (const u of outer ? [-0.95, 0.95] : [-1.0, 0, 1.0]) pil(q, C8b, x + u, 0.17, 21.85, 23.3, 0.09, { base: true });
      }
      for (const [x, s] of [[0, 1], [L, -1]] as const) { quoin(q, C8b, x + s * 0.16, 9.45, 20.4, s, { w: 0.78, h: 0.4, d: 0.07 }); quoin(q, C8b, x + s * 3.62, 9.45, 20.4, s, { w: 0.78, h: 0.4, d: 0.07 }); }
      q.detail(0.1, () => { for (let k = 0; k < 26; k++) stucco(q, C8b, 0.4 + (k * (L - 0.8)) / 25, 21.42, 0.3); });
      // storey of sheet metal behind the gutter
      const z = 0.05; q.box(S8, 0, L, 25.5, 27.5, 0, z, false); q.box('metal#5a5b5d', 0, L, 27.42, 27.56, 0, 0.14, true); q.detail(0.08, () => { for (let x = 0.3; x < L; x += 0.55) q.box(S8, x - 0.012, x + 0.012, 25.5, 27.42, z, z + 0.035); }); for (const x of [2.4, 6.3, 10.1, 14.0, 17.8]) { q.pane({ x, w: 1.75, lo: 25.95, hi: 27.0 }, z + 0.02, W, 3, 1, 0.07); q.box(S8, x - 1.0, x + 1.0, 27.02, 27.12, 0, 0.16, true); } pipe(q, 0.14, 25.0, 'metal#8c908d', 0.16);
    } }],
  rows: plainRow([[4.7, 8.6, 5.4, 7.72], [8.6, 13.5, 9.7, 11.8], [13.5, 17.2, 13.75, 16.0], [17.2, 20.4, 17.7, 19.6], [20.4, 27.5, 21.8, 23.72]], { w: 1.22, frame: 0.15, sash: [2, 2], face: 'joints', course: 0.42, len: 60, deep: 0.02 }, [{ face: 'bands', arch: true, frame: 0.03, course: 0.42, deep: 0.04 }, { sill: false }, { arch: true, frame: 0.04 }, { sill: false }, { arch: true, frame: 0, sill: false, face: 'plain', parts: 2, post: 0.32, w: 1.68, sash: [1, 2], bays: { 0: { parts: 1, w: 1.22, sash: [2, 2] }, 5: { parts: 1, w: 1.22, sash: [2, 2] } } }]),
  members: [{ is: 'belt', y: [4.6, 4.85], d: 0.14 }, { is: 'cornice', y: [7.95, 8.65], d: 0.52, under: 'none' }, { is: 'belt', y: [9.36, 9.5], d: 0.2 }, { is: 'cornice', y: [20.4, 21.2], d: 0.58, under: 'none' }, { is: 'belt', y: [21.62, 21.76], d: 0.18 }, { is: 'cornice', y: [24.95, 25.5], d: 0.7, under: 'none' }],
});

// ---------------------------------------------------------------- no. 6: grey with a touch of violet, ribbed strips between all windows, swung hoods with tassels, piers of cut diamonds on the first floor, dark shop front, the arms with the eagles over the door

const V6: Mat = '#c2bfc1', V6b: Mat = '#d0cdce', K6: Mat = 'metal#37332f', X6 = even(1.85, 16.8, 7), P6 = X6.slice(1).map((x, i) => (x + X6[i]) / 2);
/** pier of low broad stones and pyramids in turn */
const diamonds = (q: Part, x: number, w: number, y0: number, y1: number): void => { const n = Math.round((y1 - y0) / 0.42), u = (y1 - y0) / n; for (let k = 0; k < n; k++) { const a = y0 + k * u + 0.03, b = a + u - 0.06, l = x - w / 2, r = x + w / 2, c = (a + b) / 2; q.box(V6b, l, r, a, b, 0, 0.07, true); if (k % 2 === 0) { const i = 0.07, p: [number, number, number] = [x, c, 0.2], e: Array<[number, number, number]> = [[l + i, a + 0.03, 0.07], [r - i, a + 0.03, 0.07], [r - i, b - 0.03, 0.07], [l + i, b - 0.03, 0.07]]; for (let j = 0; j < 4; j++) q.tri(V6b, e[j], e[(j + 1) % 4], p); } } };
/** arms of black and gold: shield with a fess and three eagles, helmet, plumes */
const arms = (q: Part, x: number, y: number, z: number): void => {
  const D: Mat = '#3a3d45', G: Mat = 'gold#b08a3a'; q.prism(D, [[x - 0.34, y + 0.32], [x - 0.36, y - 0.1], [x - 0.2, y - 0.36], [x, y - 0.46], [x + 0.2, y - 0.36], [x + 0.36, y - 0.1], [x + 0.34, y + 0.32]], z, z + 0.16); q.ball(D, [x, y + 0.5, z + 0.14], [0.15, 0.19, 0.15], 10);
  q.detail(0.06, () => { for (const [a, b, c, d] of [[-0.34, 0.34, 0.06, 0.1], [-0.34, 0.34, -0.07, -0.03], [-0.35, 0.35, 0.29, 0.33]]) q.box(G, x + a, x + b, y + c, y + d, z + 0.16, z + 0.18); for (const [u, v] of [[-0.18, 0.19], [0.18, 0.19], [0, -0.22]]) { q.ball(G, [x + u, y + v, z + 0.17], [0.045, 0.07, 0.03], 6); for (const s of [-1, 1]) q.ball(G, [x + u + s * 0.07, y + v + 0.015, z + 0.165], [0.045, 0.06, 0.02], 6); } for (let k = -4; k <= 4; k++) q.limb(k % 2 ? D : G, [x + k * 0.03, y + 0.66, z + 0.1], [x + k * 0.12, y + 1.02 - Math.abs(k) * 0.05, z + 0.12], 0.035, 0.05, 6); for (const s of [-1, 1]) { q.arc(D, x + s * 0.44, y + 0.3, 0.05, 0.15, z, z + 0.12, 0, Math.PI * 2, 10); q.arc(G, x + s * 0.48, y + 0.05, 0.06, 0.1, z + 0.04, z + 0.15, 0, Math.PI * 1.6, 9); for (let k = 0; k < 6; k++) q.ball(k % 2 ? G : D, [x + s * (0.5 + 0.03 * (k % 3)), y - 0.02 - k * 0.09, z + 0.07], [0.07, 0.06, 0.06], 6); } q.ball(G, [x, y - 0.56, z + 0.08], [0.13, 0.14, 0.08], 8); });
};
export const Rm6 = house({
  key: 'rm6', house: 'context-333', photos: ['commons:Вена. На ул. Римергассе (Riemergasse) - panoramio.jpg', 'commons:Haus-Riemergasse 4-01.jpg', "commons:Armoirie au-dessus d'une porte Riemergasse, Vienne (août 2019).jpg", 'commons:Riemergasse (Vienne) août 2019.jpg'], top: 24.9, foot: 4.7, wall: V6, trim: V6b, base: V6, sashes: W, ground: { course: 0.5, len: 60, deep: 0.03, from: 0.8, to: 4.2, foot: [0.7, 0.06, '#8f8b8a'] },
  sides: [{ edges: [15], L: 18.76, x: X6,
    holes: [...same<Hole>([X6[0], X6[1]], { w: 1.8, lo: 0.6, hi: 3.7, as: 'sash', m: 'sash#4a2f26', ring: 0.12, cols: 2, rows: 2 }), { x: 8.35, w: 1.9, lo: -1, hi: 3.2, as: 'door', m: 'sash#5a2f25', light: 'glass', ring: 0, deep: 0.6 }, ...same<Hole>([11.05, 13.0, 14.95, 16.9], { w: 1.45, lo: 0.45, hi: 3.55, as: 'glazed', kind: 'restaurant', m: K6, ring: 0 })],
    draw: (q, L) => {
      // shop front: dark cladding, pilasters with small blocks, a broad board and a glass roof with red cloth under it
      const a = 9.95, b = 18.0; for (const x of [10.1, 12.02, 13.98, 15.92, 17.86]) { q.box(K6, x - 0.24, x + 0.24, -0.6, 3.62, 0, 0.12, true); q.box(K6, x - 0.29, x + 0.29, -0.6, 0.5, 0, 0.17, true); q.box('metal#4a4540', x - 0.2, x + 0.2, 3.3, 3.62, 0, 0.24, true); q.box('metal#26231f', x - 0.12, x + 0.12, 1.75, 2.0, 0.12, 0.24, true); } q.box(K6, a - 0.1, b + 0.1, 3.6, 4.55, 0, 0.16, true); q.box('metal#2a2623', a - 0.16, b + 0.16, 4.55, 4.68, 0, 0.3, true); awning(q, { m: 'cloth#7d2b2a', d: 1.9, drop: 0.35, valance: 0.12 }, a, b, 3.66, 0.18);
      q.detail(0.06, () => { for (const x of [11.05, 13.0, 14.95, 16.9]) { for (const s of [-1, 1]) q.arc(K6, x + s * 0.36, 2.6, 0.3, 0.34, -0.16, -0.12, 0, Math.PI, 10); q.box(K6, x - 0.7, x + 0.7, 2.56, 2.61, -0.17, -0.12); } });
      // door in stepped jambs, the arms over it, the number on its sheet
      for (const s of [-1, 1]) steps(q, V6b, 8.35 + (s > 0 ? 0.95 : -1.62), 8.35 + (s > 0 ? 1.62 : -0.95), 2.62, [[0.16, 0.1], [0.16, 0.16], [0.2, 0.24]]); q.box(V6b, 6.65, 10.05, 3.2, 3.42, 0, 0.3, true); arms(q, 8.35, 4.0, 0.12); q.box('#e4e2da', 8.13, 8.57, 2.62, 2.92, -0.5, -0.48); letters(q, '#2b2a28', '6', 8.35, 2.8, 0.15, -0.475, 0.3, 0.004, true);
      for (const x of [...P6, 18.1]) diamonds(q, x, x > 17 ? 0.75 : 0.62, 5.05, 7.85); diamonds(q, 0.6, 0.62, 5.05, 7.85); for (const x of X6) { cartouche(q, V6b, x, 7.62, 0.85, 0.05); field(q, V6b, x - 0.6, x + 0.6, 7.3, 7.9, 0.05, 0.06); }
      for (const x of [0.6, ...P6, 18.1]) { pil(q, V6b, x, 0.56, 8.85, 19.6, 0.12, { flutes: true, base: true }); stucco(q, V6b, x, 19.12, 0.3); field(q, V6b, x - 0.27, x + 0.27, 20.7, 23.6, 0.06, 0.06); }
      for (const x of X6) { for (const y of [8.66, 12.4, 16.3]) { q.box(V6b, x - 0.66, x + 0.66, y + 0.42, y + 0.55, 0, 0.18, true); for (const s of [-1, 0, 1]) q.box(V6b, x + s * 0.42 - 0.07, x + s * 0.42 + 0.07, y + 0.22, y + 0.42, 0, 0.1, true); } for (const y of [11.8, 15.6]) q.detail(0.1, () => { stucco(q, V6b, x, y + 0.06, 0.36); for (const s of [-1, 1]) q.limb(V6b, [x + s * 0.7, y - 0.05, 0.05], [x + s * 0.7, y - 0.55, 0.05], 0.035, 0.06, 6); }); }
      eaves(q, L, 24.9, 0.9, 0.5, -0.8, 'metal#7a7f80'); pipe(q, L - 0.14, 23.8);
    } }],
  rows: plainRow([[4.7, 8.5, 5.2, 7.25], [8.5, 12.6, 9.25, 11.3], [12.6, 16.4, 13.0, 15.1], [16.4, 20.15, 16.9, 18.9], [20.15, 24.9, 20.65, 22.7]], { w: 1.12, frame: 0.13, sash: [2, 2], sill: false }, [{ frame: 0.08 }, { head: 'swung', frieze: 0.28, out: 0.34 }, { head: 'swung', frieze: 0.28, out: 0.32 }, { head: 'swung', frieze: 0.22, out: 0.28 }, { sill: true }]),
  members: [{ is: 'cornice', y: [8.05, 8.6], d: 0.42, under: 'teeth' }, { is: 'cornice', y: [19.65, 20.25], d: 0.5, under: 'none' }, { is: 'cornice', y: [23.8, 24.9], d: 0.82, under: 'blocks', step: 0.8 }],
});
