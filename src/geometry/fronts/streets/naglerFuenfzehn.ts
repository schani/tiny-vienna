import type { Mat, Part } from '../../heroes/iconicKit';
import type { Win } from './biberWall';
import { letters, type Hole } from './herrengassePieces';
import { ajar, both, flush, joints, ledge, number, swung } from './naglerKit';
import { house, type Bay } from './viertelKit';

/** Naglergasse 15: pale grey, only two windows wide, coursed strips at both ends, straight hoods over fields with an oval, wide arch of a carpet shop, curved gable. After photographs. See photos.md. */

const W: Mat = '#cfcfcc', G: Mat = '#bebebb', T: Mat = '#c0c0bd', T2: Mat = '#aeaeab', J: Mat = '#8f8f8c', LEAD: Mat = 'metal#5c5e60', SASH: Mat = 'sash#d9d8d2', DARK: Mat = 'sash#33241c', STONE: Mat = '#968b75', FOOT: Mat = '#a5a49f';
const L = 5.76, X = [1.7, 4.0], R: Array<[number, number]> = [[4.62, 6.55], [8.2, 10.05], [11.7, 13.25]], ARCH: Bay = { x: 2.05, w: 2.4, hi: 2.95, lo: 0.95, kind: 'gift', m: DARK, n: 3, doors: [1], arch: true, z: -0.28 }, DOOR = { x: 4.72, w: 0.92, lo: -0.6, hi: 2.72, arch: true, as: 'door', m: 'sash#2c211b', deep: 0.35, ring: 0 } as Hole;
const street = (q: Part): void => {
  const rows = R.map(([lo, hi], i) => X.map((x): Win => ({ x, w: i === 2 ? 1.06 : 1.12, lo, hi }))); rows.forEach((v, i) => { q.wall(W, 0, L, [4.3, 7.3, 11.0][i], [7.3, 11.0, 15.75][i], v, 0, 0.12); v.forEach((o, k) => flush(q, o, SASH, i * 2 + k + 1, i ? 2 : 2)); }); ajar(q, rows[1][1], SASH, -1, 0.62);
  // coursed strips at the ends, coursed ground floor
  for (const [a, b] of [[0, 0.72], [L - 0.72, L]]) { q.box(G, a, b, 4.3, 15.0, 0, 0.03, true); joints(q, J, a, b, 4.72, 14.8, 0.42, 0, [], 0.03); }
  joints(q, J, 0, L, 0.62, 4.0, 0.56, 1.15, [{ x: 2.05, w: 2.85, lo: -1, hi: 3.15 }, { x: DOOR.x, w: 1.3, lo: -1, hi: 2.95 }]); q.box(FOOT, 0, 0.62, -0.9, 0.5, 0, 0.03, true); q.box(FOOT, 3.48, 4.05, -0.9, 0.5, 0, 0.03, true); q.box(FOOT, 5.38, L, -0.9, 0.5, 0, 0.03, true);
  X.forEach((x, k) => {
    const h = 0.56, frame = (y0: number, y1: number, e = 0.16): void => { for (const s of [-1, 1]) q.box(T, x + s * (h + e / 2) - e / 2, x + s * (h + e / 2) + e / 2, y0, y1, 0, 0.035); };
    // first storey
    frame(R[0][0], R[0][1]); q.box(T, x - h - 0.16, x + h + 0.16, R[0][1], 7.05, 0, 0.035); ledge(q, T, LEAD, x, h + 0.2, R[0][0], 0.14); q.run([[x - h - 0.24, 0], [x + h + 0.24, 0]], [[0, 6.98], [0.05, 7.0], [0.08, 7.08], [0.2, 7.17], [0.22, 7.27]], T); q.quad(T, [x - h - 0.24, 7.27, 0.22], [x + h + 0.24, 7.27, 0.22], [x + h + 0.24, 7.42, 0.03], [x - h - 0.24, 7.42, 0.03]);
    // breast with a sunken field, then with an oval
    for (const [y0, y1, i] of [[7.42, R[1][0], 0], [10.95, R[2][0], 1]] as Array<[number, number, number]>) { q.box(T, x - h - 0.14, x + h + 0.14, y0, y1 - 0.15, 0, 0.035); const a = y0 + 0.1, b = y1 - 0.26; if (i) { q.detail(0.02, () => { const n = 22, p = (t: number, r: number): [number, number, number] => [x + Math.cos(t) * 0.42 * r, (a + b) / 2 + Math.sin(t) * ((b - a) / 2) * r, 0.045]; for (let j = 0; j < n; j++) q.limb(T2, p((j * 2 * Math.PI) / n, 1), p(((j + 1) * 2 * Math.PI) / n, 1), 0.018, 0.018, 4); }); } else for (const [c, d, e, f] of [[x - 0.45, x + 0.45, a, a + 0.03], [x - 0.45, x + 0.45, b - 0.03, b], [x - 0.45, x - 0.42, a, b], [x + 0.42, x + 0.45, a, b]]) q.box(T2, c, d, e, f, 0.035, 0.05); ledge(q, T, LEAD, x, h + 0.15, y1, 0.12); }
    frame(R[1][0], R[1][1], 0.13); q.box(T, x - h - 0.13, x + h + 0.13, R[1][1], 10.6, 0, 0.035); q.run([[x - h - 0.2, 0], [x + h + 0.2, 0]], [[0, 10.5], [0.05, 10.52], [0.08, 10.62], [0.19, 10.7], [0.2, 10.8]], T); q.box(LEAD, x - h - 0.22, x + h + 0.22, 10.8, 10.83, 0, 0.22, true); frame(R[2][0], R[2][1], 0.12); q.box(T, x - h - 0.12, x + h + 0.12, R[2][1], R[2][1] + 0.13, 0, 0.035); if (k) q.ball('metal#77797a', [2.85, 9.9, 0.06], 0.05, 6);
  });
  // cornice and gable
  q.run([[0, 0], [L, 0]], [[0, 14.55], [0.05, 14.57], [0.06, 14.75]], T); q.run([[0, 0], [L, 0]], [[0, 15.2], [0.06, 15.22], [0.08, 15.36], [0.2, 15.46], [0.3, 15.52], [0.32, 15.66]], T); q.run([[0, 0], [L, 0]], [[0.35, 15.64], [0.35, 15.69], [0.02, 15.8]], LEAD);
  swung(q, W, T, LEAD, both([[0.12, 15.75], [0.16, 16.2], [0.34, 16.5], [0.62, 16.64], [0.86, 16.84], [1.02, 17.2], [1.08, 17.7], [1.08, 18.1], [1.5, 18.35], [2.15, 18.52], [2.88, 18.58]], L), 15.7, [{ x: 2.88, w: 0.62, lo: 16.75, hi: 17.65 }]); flush(q, { x: 2.88, w: 0.62, lo: 16.75, hi: 17.65 }, SASH, 2, 1, -0.08); for (const s of [-1, 1]) { q.arc(T, 2.88 + s * 2.22, 16.12, 0.1, 0.2, 0.02, 0.09, 0, Math.PI * 1.8, 12); q.ball(T, [2.88 + s * 2.22, 16.12, 0.05], 0.06, 6); q.box(T, 2.88 + s * 0.36 - 0.05, 2.88 + s * 0.36 + 0.05, 16.7, 17.7, 0.02, 0.06); } q.box(T, 2.44, 3.32, 17.65, 17.75, 0.02, 0.07); ledge(q, T, LEAD, 2.88, 0.44, 16.75, 0.12);
  // white surround of the arch, low walls beside the glass door, stone frame of the house door
  const sp = 1.75, r = 1.2; q.arc('#d3d2ce', 2.05, sp, r, r + 0.2, 0, 0.05, 0, Math.PI, 22); for (const s of [-1, 1]) { const a = 2.05 + s * r, b = a + s * 0.2; q.box('#d3d2ce', Math.min(a, b), Math.max(a, b), -0.9, sp, 0, 0.05); q.box(G, 2.05 + s * 0.81 - 0.4, 2.05 + s * 0.81 + 0.4, -0.9, 0.93, -0.3, -0.06); q.box('#d3d0c8', 2.05 + s * 0.81 - 0.42, 2.05 + s * 0.81 + 0.42, 0.9, 0.97, -0.3, -0.02, true); }
  { const c = DOOR.x, y = DOOR.hi - DOOR.w / 2; q.arc(STONE, c, y, 0.46, 0.63, -0.1, 0.05, 0, Math.PI, 14); for (const s of [-1, 1]) q.box(STONE, c + s * 0.545 - 0.085, c + s * 0.545 + 0.085, -0.9, y, -0.1, 0.05); }
  q.box('#deded9', 3.5, 4.06, 2.35, 3.2, 0, 0.03, true); q.box('#6a6a68', 3.525, 4.035, 2.375, 3.175, 0.03, 0.032); q.box('#deded9', 3.535, 4.025, 2.385, 3.165, 0.03, 0.034); for (const [s, y, h] of [['Galerie', 3.0, 0.15], ['CEM AYDIN', 2.82, 0.085], ['Antike', 2.65, 0.11], ['Teppiche', 2.5, 0.11]] as Array<[string, number, number]>) letters(q, '#2c2a2a', s, 3.78, y, h, 0.035, 0.44, 0.003, true); number(q, 4.72, 3.12, '15'); q.box('metal#c9c7c0', 2.13, 2.37, 3.3, 3.66, 0, 0.12, true); q.box('#b7452f', 2.13, 2.37, 3.24, 3.33, 0, 0.125, true); q.box('#c79d2f', 5.18, 5.27, 2.72, 2.9, 0, 0.01);
};
export const Nagler15 = house({
  key: 'nagler15', house: 'context-671', atticDepth: { 0: 0.23 }, photos: ['commons:WienNaglergasse15.JPG', 'commons:Naglergasse 17 1397.JPG', 'commons:WienNaglergasse17.JPG'], top: 15.8, foot: 4.3, wall: W, trim: T, base: G, sashes: SASH, rows: [], members: [], ground: { foot: [0.01, 0.01, FOOT] },
  sides: [{ edges: [5], L, x: [], bays: [ARCH], holes: [DOOR], draw: street }],
});
