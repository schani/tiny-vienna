import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { beadArch, bowRail, boxBay, cartouche, garlands, headPanel, shellDrop, type Pane } from './biberKit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow } from './krugerPieces';
import { veil } from './opernPieces';
import { shell } from './ringPieces';
import { jamb, sillOn, tendrils } from './schillerPieces';
import { eaves, house, pipe } from './viertelKit';

/** Biberstraße 5 and Falkestraße 4 (about 1905): white, swelling stone below, a square bay on scrolls on each side, tall pilasters with heads at the ends. After photographs of Commons, see photos.md. */

const W: Mat = '#dedbd2', S: Mat = '#e1ded6', L0: Mat = '#d5d1c6', D: Mat = 'sash#37312d';
const XB = [1.5, 3.95, 6.4, 8.7, 10.85, 12.6, 15.25, 17.5, 19.75, 22, 26, 27.75], XF = [2.45, 4.5, 7.95, 10.1, 12.25, 14.4, 16.5];
const F: Array<[number, number]> = [[8.95, 11.25], [12.95, 15.15], [16.95, 19.05], [21.05, 23.15]];
const urnlet = (q: Part, x: number, y: number, z: number): void => { q.lathe(S, [[0.2, y], [0.28, y + 0.12], [0.3, y + 1.0], [0.24, y + 1.12], [0.3, y + 1.22], [0.25, y + 1.42], [0.1, y + 1.62], [0.13, y + 1.7], [0, y + 1.85]], x, z, 9); };
/** hood in the shape of a round arch between ears that roll up, over the threefold window */
const arched = (q: Part, x: number): void => { for (const s of [-1, 1]) { q.box(S, x + s * 1.32 - 0.3, x + s * 1.32 + 0.3, 11.55, 11.72, 0, 0.34, true); q.arc(S, x + s * 1.2, 11.92, 0.06, 0.2, 0, 0.3, 0, Math.PI * 2, 10); q.box(S, x + s * 0.72 - 0.09, x + s * 0.72 + 0.09, 8.95, 11.55, 0, 0.08); } q.arc(S, x, 11.62, 0.86, 1.04, 0, 0.3, 0, Math.PI, 16); beadArch(q, S, x, 11.6, 0.82, 0.02); q.box(S, x - 1.4, x + 1.4, 8.74, 8.92, 0, 0.24, true); };
const three: Pane[] = [{ x: -1.12, w: 0.42, lo: 8.95, hi: 11.25, cols: 1 }, { x: 0, w: 1.05, lo: 8.95, hi: 11.25 }, { x: 1.12, w: 0.42, lo: 8.95, hi: 11.25, cols: 1 }];
const oriel = (q: Part, x: number, half: number): void => {
  const out = 1.05, B = boxBay(q, x, half, out, { y0: 8.0, y1: 16.05, wall: W, sash: D, front: [...three, { x: 0, w: 1.85, lo: 12.95, hi: 15.15, cols: 3 }], side: [[0.42, 8.95, 11.25], [0.42, 12.95, 15.15]] }); B.rim(S, 7.62, 7.78, 0.02); B.rim(S, 7.78, 8.05, 0.16); B.rim(S, 15.75, 16.1, 0.1);
  const T = boxBay(q, x, half - 0.38, out - 0.02, { y0: 16.05, y1: 20.55, wall: W, sash: D, front: [{ x: 0, w: 1.75, lo: 16.95, hi: 19.35, arch: true, cols: 3 }], side: [[0.4, 16.95, 19.05]] }); T.rim(S, 19.55, 19.7, 0.08); T.rim(S, 20.2, 20.38, 0.14); T.rim(S, 20.38, 20.58, 0.28);
  for (const s of [-1, 1]) { urnlet(q, x + s * (half - 0.3), 16.1, out - 0.26); bracket(q, S, x + s * (half - 0.3), 5.75, 7.62, 0, 0.98, 0.4); q.ball(S, [x + s * (half - 0.3), 5.66, 0.1], [0.2, 0.2, 0.12], 7); } bracket(q, S, x, 5.75, 7.62, 0, 0.98, 0.4); q.ball(S, [x, 5.66, 0.1], [0.2, 0.2, 0.12], 7);
  q.on([x - 2, out], [x + 2, out], (p) => { arched(p, 2); jamb(p, S, 2, 0.92, 12.95, 15.15, 0.1, 0.06); sillOn(p, S, 2, 1.12, 12.92, 0.22); tendrils(p, S, 1.1, 2.9, 16.2, 0.4); p.arc(S, 2, 18.47, 0.88, 1.05, 0, 0.1, 0, Math.PI, 16); for (const s of [-1, 1]) { p.box(S, 2 + s * 0.96 - 0.09, 2 + s * 0.96 + 0.09, 16.9, 18.47, 0, 0.1); for (let k = 0; k < 5; k++) p.ball(S, [2 + s * (half - 0.25), 15.6 - k * 0.2, 0.02], [0.07, 0.1, 0.05], 4); } sillOn(p, S, 2, 1.1, 16.88, 0.2, false); shell(p, S, 2, 19.72, 1.4, 0.95, 0.42, 0.2); p.prism(W, [[0.62, 19.72], [3.38, 19.72], [2.9, 20.3], [2, 20.62], [1.1, 20.3]], 0, 0.05); cartouche(p, S, 2, 20.0, 1.7, 0.72, 0.06); });
  bowRail(q, x, half - 0.4, out + 0.1, 20.6, 0.9);
};
/** a single axis: field with beads over the first window, garlands over the second, small ears over the third, roses under the fourth */
const axis = (q: Part, x: number): void => {
  for (const [i, [lo, hi]] of F.entries()) { jamb(q, S, x, 0.5, lo, hi, 0.08, 0.04); if (i < 3) sillOn(q, S, x, 0.7, lo - 0.02, 0.2, i === 1); }
  beadArch(q, S, x, 11.5, 0.78); garlands(q, S, x, 16.62, 1.4, 1.2); for (const s of [-1, 1]) { q.arc(S, x + s * 0.66, 19.42, 0.04, 0.13, 0, 0.14, 0, Math.PI * 2, 8); q.box(S, x + s * 0.64 - 0.05, x + s * 0.64 + 0.05, 18.75, 19.35, 0, 0.06); } q.box(S, x - 0.66, x + 0.66, 19.34, 19.5, 0, 0.16, true); tendrils(q, S, x - 0.62, x + 0.62, 20.15, 0.36);
};
const hole = (x: number): Hole => ({ x, w: 1.02, lo: 0.95, hi: 3.45, arch: true, as: 'sash', m: D, ring: 0, cols: 2, rows: 2, sill: false });
const base = (q: Part, L: number, xs: number[], cut: number[]): void => {
  // stones that swell out round the arches, key over each, small bowls under the main cornice
  for (const x of xs) if (!cut.includes(x)) { for (let k = 0; k < 5; k++) { const a = ((k + 0.5) * Math.PI) / 5, u = Math.PI / 10 - 0.02, p = (r: number, f: number): [number, number] => [x + Math.cos(f) * r, 2.94 + Math.sin(f) * r]; q.prism(L0, [p(0.54, a - u), p(k === 2 ? 1.12 : 0.92, a - u), p(k === 2 ? 1.12 : 0.92, a + u), p(0.54, a + u)], 0, k === 2 ? 0.2 : 0.13); } cartouche(q, L0, x, 4.0, 0.62, 0.55, 0.16); }
  for (const x of xs) { q.detail(0.1, () => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) q.ball(L0, [x + s * 0.64, 5.4 + k * 0.33, 0.03], [0.07, 0.14, 0.05], 3); for (const s of [-1, 1]) q.limb(L0, [x + s * 0.08, 7.42, 0.05], [x + s * 0.46, 7.36, 0.02], 0.08, 0.03, 5); }); q.box(L0, x - 0.72, x + 0.72, 5.06, 5.2, 0, 0.16, true); }
  void L;
};
const lesene = (q: Part, x: number, w: number): void => { q.box(W, x - w / 2, x + w / 2, 8.05, 24.4, 0, 0.12); for (const k of [-1, 0, 1]) q.box(S, x + k * 0.16 - 0.03, x + k * 0.16 + 0.03, 13.2, 16.6, 0.12, 0.15); headPanel(q, S, x, 20.6, 3.3, w * 0.72, 0.12); cartouche(q, S, x, 23.2, w * 0.95, 1.1, 0.12); q.prism(S, [[x - w * 0.3, 24.3], [x + w * 0.3, 24.3], [x + w * 0.42, 24.9], [x - w * 0.42, 24.9]], 0, 0.42); };

export const Bib5 = house({
  key: 'bib5', house: 'context-3070', photos: ['commons:Biberstraße 07.JPG', 'commons:Biberstraße 03.JPG', 'commons:Falkestraße 03.JPG'], top: 26.9, foot: 4.6, wall: W, trim: S, rough: L0, base: L0, sashes: D, ground: { course: 0.46, len: 9, deep: 0.11, foot: [0.55, 0.14, '#bab5aa'] },
  sides: [
    { edges: [9], L: 29.98, x: XB, rows: { 1: { bays: { 10: { w: 1.12 }, 11: { w: 1.12 } } }, 2: { at: [1.5, 3.95, 6.4, 15.25, 17.5, 19.75, 22, 25.76, 26.88, 28].map((x) => x / 29.98), bays: { 7: { w: 0.42, sash: [1, 2] }, 8: { w: 1.05 }, 9: { w: 0.42, sash: [1, 2] } } }, 3: { bays: { 3: null, 4: null, 5: null, 10: { w: 1.12 }, 11: { w: 1.12 } } }, 4: { bays: { 3: null, 4: null, 5: null, 10: { w: 1.08 }, 11: { w: 1.08 } } }, 5: {} },
      holes: XB.flatMap((x, i): Hole[] => (i === 0 ? [{ x, w: 1.5, lo: 0, hi: 3.6, arch: true, as: 'door', m: 'sash#3d2c22', light: 'glass', deep: 0.4, ring: 0 }] : i === 4 ? [{ x: 11.7, w: 3.1, lo: 0.05, hi: 3.1, as: 'door', m: 'metal#3b3a39', light: 'wood', deep: 0.35, ring: 0 }] : i === 5 ? [] : [hole(x)])),
      draw: (q, L) => {
        eaves(q, L, 26.88, 0.75, 0.4, -0.8, 'metal#565b5e'); veil(q, XB.filter((_, i) => i < 3 || i > 5), [[8.95, 11.25, 0.98], [12.95, 15.15, 0.98], [16.95, 19.05, 0.98], [21.05, 23.15, 0.98]].filter((_, i) => i !== 0) as Array<[number, number, number]>, 2);
        for (const i of [0, 1, 2, 6, 7, 8, 9]) axis(q, XB[i]); for (const x of [2.72, 5.17, 14.62, 16.38, 18.62, 20.88, 23.2]) shellDrop(q, S, x, 11.75, 0.3, 1.0); oriel(q, 11.72, 2.4); base(q, L, XB, [XB[4], XB[5]]);
        for (const x of [8.7, 10.85, 12.6]) { jamb(q, S, x, 0.5, F[3][0], F[3][1], 0.08, 0.04); }
        // the two axes at the corner belong together
        const c = 26.88; q.on([c - 2, 0.02], [c + 2, 0.02], (p) => arched(p, 2));
        for (const x of [26, 27.75]) { for (const i of [1, 2, 3]) jamb(q, S, x, 0.57, F[i][0], F[i][1], 0.08, 0.04); tendrils(q, S, x - 0.8, x + 0.8, 20.15, 0.36); } sillOn(q, S, c, 1.65, 12.92, 0.26); q.box(S, c - 1.65, c + 1.65, 16.72, 16.9, 0, 0.26, true); shell(q, S, c, 15.55, 1.55, 0.72, 0.24, 0.13); garlands(q, S, c, 16.5, 2.7, 1.2, 0.02); cartouche(q, S, c, 16.05, 1.0, 1.1, 0.08); for (let k = 0; k < 4; k++) q.ball(S, [c, 15.2 - k * 0.22, 0.03], [0.06, 0.1, 0.05], 4);
        for (const s of [-1, 1]) { q.arc(S, c + s * 1.5, 19.42, 0.05, 0.16, 0, 0.16, 0, Math.PI * 2, 9); q.box(S, c + s * 1.48 - 0.06, c + s * 1.48 + 0.06, 18.6, 19.34, 0, 0.07); } q.box(S, c - 1.5, c + 1.5, 19.34, 19.5, 0, 0.18, true); cartouche(q, S, c, 19.4, 0.55, 0.9, 0.05);
        lesene(q, 24.25, 1.1); lesene(q, 29.42, 1.1); for (const x of [2.72, 5.17, 7.55, 16.38, 18.62, 20.88]) if (x === 7.55 || x === 16.38) { cartouche(q, S, x, 20.4, 0.6, 1.3, 0.02); q.prism(S, [[x - 0.24, 24.3], [x + 0.24, 24.3], [x + 0.36, 24.9], [x - 0.36, 24.9]], 0, 0.36); }
        for (let x = 0.4; x < L; x += 0.5) q.detail(0.08, () => q.box(S, x, x + 0.1, 24.35, 24.7, 0, 0.05)); pipe(q, 0.12, 24.6, '#cfcbc0'); q.box('#24305c', 2.5, 2.8, 3.95, 4.21, 0.13, 0.17); letters(q, '#e6e6e2', '5', 2.65, 4.08, 0.15, 0.172, 0.24, 0.004, true);
      } },
    { edges: [0], L: 18.8, x: XF, rows: { 2: { bays: { 0: null, 1: null } }, 3: { bays: { 0: null, 1: null } }, 4: { bays: { 0: null, 1: null } } }, holes: XF.map((x, i): Hole => (i === 6 ? { x, w: 1.4, lo: 0, hi: 3.3, as: 'door', m: 'sash#3d2c22', light: 'glass', deep: 0.4, ring: 0 } : hole(x))), draw: (q, L) => {
      eaves(q, L, 26.88, 0.75, 0.4, -0.8, 'metal#565b5e'); veil(q, XF.slice(2), [[12.95, 15.15, 0.98], [16.95, 19.05, 0.98], [21.05, 23.15, 0.98]], 5); for (const x of XF.slice(2)) axis(q, x); for (const x of [6.6, 9.02, 11.17, 13.32, 15.45, 17.8]) shellDrop(q, S, x, 11.75, 0.3, 1.0); oriel(q, 3.6, 2.4); base(q, L, XF, [XF[6]]); cartouche(q, L0, XF[6], 3.95, 1.4, 0.9, 0.08); lesene(q, 0.58, 1.1); for (const x of XF.slice(0, 2)) jamb(q, S, x, 0.5, F[3][0], F[3][1], 0.08, 0.04);
      for (const x of [6.4]) { cartouche(q, S, x, 20.4, 0.6, 1.3, 0.02); q.prism(S, [[x - 0.24, 24.3], [x + 0.24, 24.3], [x + 0.36, 24.9], [x - 0.36, 24.9]], 0, 0.36); } pipe(q, L - 0.12, 24.6, '#cfcbc0'); q.box('#24305c', 15.3, 15.6, 3.0, 3.26, 0.13, 0.17); letters(q, '#e6e6e2', '4', 15.45, 3.13, 0.15, 0.172, 0.24, 0.004, true);
    } },
  ],
  rows: plainRow([[4.6, 7.7, 5.25, 7.3], [7.7, 12.4, ...F[0]], [12.4, 16.6, ...F[1]], [16.6, 20.6, ...F[2]], [20.6, 26.9, ...F[3]]], { w: 1.0, frame: 0, sash: [2, 2], sill: false, face: 'joints', course: 0.46, len: 1.6 }, [{ w: 1.04, face: 'bands', course: 0.46, len: 9, deep: 0.11, wall: L0 }, {}, {}, {}, { face: 'plain' }]),
  members: [{ is: 'belt', y: [4.42, 4.62], d: 0.16 }, { is: 'cornice', y: [7.55, 8.05], d: 0.34, under: 'none' }, { is: 'belt', y: [20.0, 20.1], d: 0.08 }, { is: 'belt', y: [20.62, 20.78], d: 0.14 }, { is: 'belt', y: [24.9, 25.2], d: 0.16 }, { is: 'belt', y: [25.2, 25.6], d: 0.34 }, { is: 'belt', y: [25.6, 25.95], d: 0.6 }, { is: 'cornice', y: [25.95, 26.9], d: 0.95, under: 'none' }],
});
