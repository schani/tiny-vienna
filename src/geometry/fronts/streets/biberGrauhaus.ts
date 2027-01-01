import { BOOKSHOP_WIDTH as GAP } from '../../context';
import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { letters, type Hole } from './herrengassePieces';
import type { Win } from './biberWall';
import { house } from './viertelKit';

/** Dr.-Karl-Lueger-Platz 3 / Stubenbastei 1 (1960s): pale frame before grey fields, windows of three lights, one bay with balconies, terrace with a rail of slats and a set-back top floor. The survey has it in several records and leaves out a corner beside the palace, which this front bridges. The two bays by the palace and the top after photographs, the rest repeats them; Stubenbastei and most of the ground floor by inference. See photos.md. */

const F: Mat = '#cbccca', GR: Mat = '#9c9998', D: Mat = 'sash#dcdcd8', LEAD: Mat = 'metal#66696a', SL: Mat = '#9a9287', TAN: Mat = '#a39a8c', DARK: Mat = 'metal#34383a', FLOOR: Mat = '#8a8883', BLACK: Mat = '#1c1d1f', INK: Mat = '#dedcd6';
const LOW = 7.12, H = 3.36, EAVE = 24.2, PITCH = 4.01;
const PH = ['commons:Dr.-Karl-Lueger-Platz 2 Palais Klein Ansicht 1.jpg', 'commons:Palais Klein-Dr Karl Lueger Platz 2.JPG', 'commons:Dr.-Karl-Lueger-Platz 15.JPG'];
/** window of three lights, the middle one wide; `k` picks the curtains */
const three = (q: Part, v: Win, z: number, k: number): void => { const a = v.x - v.w / 2, b = v.x + v.w / 2, u = v.w * 0.25; q.casement(v, z, D, 1, 1); for (const x of [a + u, b - u]) q.box(D, x - 0.075, x + 0.075, v.lo, v.hi, z - 0.02, z + 0.07); q.box(D, a, b, v.lo, v.lo + 0.08, z, z + 0.07); const c = k % 7; if (c === 1 || c === 4) q.box('#b9bcbc', a + 0.06, b - 0.06, v.lo + 0.09, v.hi - 0.07, z + 0.012, z + 0.02); else if (c === 2) for (const s of [a + 0.06, b - u + 0.08]) q.box('#a7aeb4', s, s + u - 0.14, v.lo + 0.09, v.hi - 0.07, z + 0.012, z + 0.02); else if (c === 5) q.box('#c4c2ba', a + u + 0.08, b - u - 0.08, v.lo + 0.9, v.hi - 0.07, z + 0.012, z + 0.02); q.box(LEAD, a - 0.05, b + 0.05, v.lo - 0.04, v.lo, z, 0.05); };
/** upper storeys from 0 to L; `out`: number of the bay with balconies */
const frame = (q: Part, L: number, n: number, out: number, seed: number): void => {
  const p = 0.42, wins = (k: number): Win[] => Array.from({ length: n }, (_, i): Win => ({ x: i * PITCH + p / 2 + PITCH / 2, w: 2.9, lo: LOW + H * k + 0.62 + (i === out ? -0.5 : 0), hi: LOW + H * k + 2.68 }));
  for (let k = 0; k < 5; k++) { const y = LOW + H * k, w = wins(k); q.wall(GR, 0, L, y, y + H, w, -0.14, 0.14); for (const [i, v] of w.entries()) three(q, v, -0.26, i * 3 + k * 2 + seed); if (k) q.box(F, 0, L, y - 0.26, y + 0.24, -0.14, -0.03, true);
    if (out >= 0) { const a = out * PITCH + p + 0.04, b = (out + 1) * PITCH - 0.04; q.box(F, a, b, y - 0.1, y + 0.12, -0.1, 1.15, true); for (const [s, e] of [[a, a + 0.08], [b - 0.08, b]]) { q.box(F, s, e, y + 0.12, y + 1.08, -0.1, 0.04); q.box(TAN, s + 0.02, e - 0.02, y + 0.2, y + 1.0, 0.04, 1.08); } q.box(TAN, a + 0.02, b - 0.02, y + 0.2, y + 1.0, 1.06, 1.1, true); q.box(DARK, a, b, y + 1.03, y + 1.08, 1.04, 1.12); } }
  for (let i = 0; i <= n; i++) q.box(F, i * PITCH, i * PITCH + p, LOW, EAVE - 0.3, -0.14, 0.06, true); if (L > n * PITCH + p) q.box(F, L - p, L, LOW, EAVE - 0.3, -0.14, 0.06, true); q.box(F, 0, L, EAVE - 0.62, EAVE - 0.06, -0.14, 0.08, true); q.box(LEAD, 0, L, EAVE - 0.06, EAVE, -0.3, 0.16, true); q.box(F, 0, L, LOW - 0.35, LOW, -0.14, 0.1, true); q.box(LEAD, 0, L, LOW, LOW + 0.03, -0.14, 0.14, true);
};
/** rail of upright slats round the terrace */
const slats = (q: Part, L: number): void => { q.box(SL, 0, L, EAVE + 1.0, EAVE + 1.05, -0.02, 0.07, true); q.box(SL, 0, L, EAVE + 0.18, EAVE + 0.22, 0, 0.05, true); q.detail(0.08, () => { const n = Math.round(L / 0.17); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * L) / n; q.quad(SL, [x - 0.055, EAVE + 0.14, 0.055], [x + 0.055, EAVE + 0.14, 0.055], [x + 0.055, EAVE + 1.02, 0.055], [x - 0.055, EAVE + 1.02, 0.055]); q.quad(SL, [x + 0.055, EAVE + 0.14, 0.05], [x - 0.055, EAVE + 0.14, 0.05], [x - 0.055, EAVE + 1.02, 0.05], [x + 0.055, EAVE + 1.02, 0.05], 0.8); } }); for (let x = 0.05; x < L; x += 2.0) q.box(DARK, x - 0.02, x + 0.02, EAVE, EAVE + 1.0, -0.03, 0.01); };
const shop = (x: number, w: number, kind: string, more: Partial<Hole> = {}): Hole => ({ x, w, lo: 0.35, hi: 3.0, as: 'shop', kind, m: DARK, cols: 2, ring: 0, deep: 0.3, ...more }) as Hole;
/** ground floor and shallow storey over it: `at` shifts the shops, that stand in the house's own holes only on its own edge */
const low = (q: Part, L: number, n: number): void => { q.wall(GR, 0, L, 3.62, LOW - 0.35, Array.from({ length: n }, (_, i): Win => ({ x: i * PITCH + 0.21 + PITCH / 2, w: 2.5, lo: 4.55, hi: 5.95 })), 0, 0.2); for (let i = 0; i < n; i++) { const v: Win = { x: i * PITCH + 0.21 + PITCH / 2, w: 2.5, lo: 4.55, hi: 5.95 }; three(q, v, -0.18, i * 3 + 1); } q.box(F, 0, L, 3.4, 3.62, 0, 0.12, true); for (let i = 0; i <= n; i++) q.box(F, i * PITCH, i * PITCH + 0.42, -0.9, LOW - 0.35, 0, 0.07, true); };
const num = (q: Part, x: number, y: number, s: string, w = 0.32): void => { q.box('#25305c', x - w / 2, x + w / 2, y - 0.15, y + 0.15, 0.07, 0.1); letters(q, '#e8e8e4', s, x, y, w > 0.5 ? 0.1 : 0.17, 0.102, w * 0.82, 0.003, true); };
const FULL = GAP + 12.95;
export const Grauhaus = house({
  key: 'grauhaus', house: 'context-2649', photos: PH, top: EAVE, foot: 3.6, wall: GR, trim: F, base: GR, sashes: D, rows: [], members: [], ground: { foot: [0.3, 0.05, '#77746f'] },
  sides: [
    // the seams where the survey cuts the house: no walls of their own
    { edges: [2], L: 1.48, x: [], holes: [{ x: 0.74, w: 1.47, lo: -1, hi: 3.59, as: 'none', open: true, ring: 0 }], draw: () => {} },
    { edges: [3], L: 12.95, x: [], holes: [shop(0.75, 3.2, 'restaurant'), shop(4.76, 3.2, 'restaurant'), { x: 8.77, w: 1.9, lo: -0.6, hi: 2.75, as: 'door', m: DARK, light: 'glass', deep: 0.4, ring: 0 } as Hole], draw: (q, L) => {
      q.on([-GAP, 0], [L, 0], (g) => {
        frame(g, FULL, 5, 3, 0); low(g, FULL, 5); slats(g, FULL); g.quad(FLOOR, [0, EAVE + 0.01, 0.1], [FULL, EAVE + 0.01, 0.1], [FULL, EAVE + 0.01, -1.6], [0, EAVE + 0.01, -1.6]);
        // the bays before the gap in the survey: glass, doors and rooms of the bookshop
        const B: Win[] = [{ x: 2.2, w: 3.2, lo: 0.35, hi: 3.0 }, { x: 6.2, w: 3.2, lo: -0.6, hi: 3.0 }]; g.wall(GR, 0, GAP + 0.05, -0.9, 3.6, B, 0, 0.3); g.shop('books', 0.6, 3.8, 0.35, 3.0, -0.28, { frame: DARK }); g.shop('books', 4.6, 7.8, 0.02, 3.0, -0.28, { frame: DARK, door: true }); g.box('#77746f', 0, 4.6, -0.9, 0.3, 0, 0.05); g.box('#85827c', 4.6, 7.8, -0.9, 0.02, -0.4, 0.06);
        g.box(BLACK, 0.7, 3.7, 3.04, 3.38, 0.0, 0.1, true); letters(g, INK, 'ANTIQUARIAT', 2.2, 3.21, 0.22, 0.102, 2.6, 0.008, true); // boards of the bookshop at right angles to the wall
        g.box(BLACK, 0.52, 0.6, 6.0, 6.55, 0.15, 1.75, true); for (const s of [-1, 1]) g.on(s < 0 ? [0.52, 0.15] : [0.6, 1.75], s < 0 ? [0.52, 1.75] : [0.6, 0.15], (h, l) => { letters(h, INK, 'ALTE BÜCHER', l / 2, 6.28, 0.24, 0.004, 1.4, 0.006, true); h.box(BLACK, 0.35, 1.25, 4.35, 5.35, -0.04, 0.03, true); h.box(INK, 0.46, 1.14, 4.52, 5.18, 0.03, 0.036); h.prism(BLACK, [[0.52, 4.66], [0.8, 4.58], [0.8, 4.98], [0.52, 5.08]], 0.03, 0.042); h.prism(BLACK, [[0.82, 4.58], [1.08, 4.66], [1.08, 5.08], [0.82, 4.98]], 0.03, 0.042); }); for (const z of [0.45, 0.8, 1.15]) g.limb(DARK, [0.56, 5.35, z], [0.56, 6.0, z], 0.012, 0.012, 4);
        g.box('#3b2f28', 8.6, 16.0, 3.02, 3.4, 0.0, 0.1, true); letters(g, INK, 'LE PIC', 12.2, 3.21, 0.26, 0.102, 1.6, 0.01, true); num(g, 16.35, 2.3, '3'); num(g, 0.21, 2.2, '3', 0.3);
      }); q.box('#85827c', 7.8, 9.75, -0.9, 0.05, -0.5, 0.08);
    } },
    { edges: [4], L: 11.91, x: [], holes: [shop(2.2, 2.6, 'generic', { lo: 0.8 }), { x: 6.2, w: 1.7, lo: -0.6, hi: 2.75, as: 'door', m: DARK, light: 'glass', deep: 0.4, ring: 0 } as Hole, shop(9.6, 2.2, 'generic', { lo: 0.8 })], draw: (q, L) => { frame(q, L, 2, -1, 3); low(q, L, 2); slats(q, L); q.quad(FLOOR, [0, EAVE + 0.01, 0], [L, EAVE + 0.01, 0], [L, EAVE + 0.01, -1.6], [0, EAVE + 0.01, -1.6]); q.wall(GR, 8.44, L - 0.42, LOW, EAVE - 0.62, Array.from({ length: 5 }, (_, k): Win => ({ x: 10, w: 1.1, lo: LOW + H * k + 1.0, hi: LOW + H * k + 2.5 })), -0.05, 0.1); for (let k = 0; k < 5; k++) q.casement({ x: 10, w: 1.1, lo: LOW + H * k + 1.0, hi: LOW + H * k + 2.5 }, -0.13, D, 2, 1); q.box('#85827c', 5.3, 7.1, -0.9, 0.05, -0.5, 0.08); num(q, 7.3, 2.2, '1'); num(q, L - 1.2, 2.9, '1., Stubenbastei', 1.0); } },
  ],
});
/** set-back top floor */
const top = (q: Part, L: number, wins: Pt2[], seed: number): void => { const v = wins.map(([x, w]): Win => ({ x, w, lo: EAVE + 0.5, hi: EAVE + 1.86 })); q.wall(GR, 0, L, EAVE - 0.1, 26.45, v, 0, 0.18); for (const [i, o] of v.entries()) { q.casement(o, -0.15, D, 2, 1); q.box(LEAD, o.x - o.w / 2 - 0.03, o.x + o.w / 2 + 0.03, o.lo - 0.03, o.lo, -0.12, 0.04); if ((i + seed) % 3 === 0) q.box('#c4c2ba', o.x - o.w / 2 + 0.05, o.x, o.lo + 0.05, o.hi - 0.05, -0.135, -0.127); } q.box(LEAD, -0.05, L + 0.05, 26.42, 26.56, -0.4, 0.12, true); };
export const GrauhausDach = house({
  key: 'grauhausdach', house: 'context-2650', photos: PH, top: 26.5, foot: 0.5, wall: GR, trim: F, base: GR, sashes: D, rows: [], members: [],
  sides: [
    { edges: [6], L: 2.89, x: [], draw: () => {} },
    { edges: [0], L: 12.55, x: [], draw: (q, L) => { const g = 8.98; q.on([-g, 0], [L, 0], (p, l) => { top(p, l, Array.from({ length: 5 }, (_, i): Pt2 => [2.2 + i * 4.0, 1.25]), 0); p.quad(F, [9.4, EAVE + 0.2, 0], [9.4, EAVE + 0.2, 1.3], [9.4, EAVE + 1.7, 0.3], [9.4, EAVE + 1.75, 0]); p.quad(F, [9.4, EAVE + 0.2, 1.3], [9.4, EAVE + 0.2, 0], [9.4, EAVE + 1.75, 0], [9.4, EAVE + 1.7, 0.3]); // roof over the missing corner
      p.quad(LEAD, [0, 26.5, 0], [g, 26.5, 0], [g - 1.22, 26.5, -2.62], [2.2, 26.5, -0.02]); }); q.limb(DARK, [-7.0, 26.4, -2.0], [-7.0, 29.4, -2.0], 0.03, 0.02, 4); for (const [y, w] of [[29.1, 0.9], [28.7, 0.6]]) q.limb(DARK, [-7 - w, y, -2], [-7 + w, y, -2], 0.012, 0.012, 3); } },
    { edges: [1], L: 9.91, x: [], draw: (q, L) => top(q, L, [[2.4, 1.25], [6.6, 1.25]], 1) },
  ],
});
/** the record beside the palace: its walls stand behind the front that bridges the gap */
export const GrauhausEcke = house({
  key: 'grauhausecke', house: 'context-2869', photos: PH, top: 26.5, foot: 0.5, wall: GR, trim: F, base: GR, sashes: D, rows: [], members: [],
  sides: [{ edges: [3], L: 2.19, x: [], draw: () => {} }, { edges: [4], L: 6.17, x: [], draw: () => {} }],
});
