import { mask } from '../../heroes/ringOrnament';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { plainRow, stucco } from './krugerPieces';
import { archway, col, DARK, field, OAK, pil, portico, quoin, scrolls, shell, swagged, terrace, trellis } from './ringPieces';
import { eaves, even, house, type House, type Side } from './viertelKit';

/** Schwarzenbergplatz 2, 3, 15 and 16 with Lothringerstraße 3 to 7 and Canovagasse 7, after photographs of Commons. */

/** three wedges over a window in ashlar */
const fan = (q: Part, m: Mat, x: number, y: number, h = 0.5, d = 0.1): void => { for (const s of [-1, 1]) q.prism(m, s < 0 ? [[x - 0.62, y], [x - 0.2, y], [x - 0.26, y + h], [x - 0.84, y + h]] : [[x + 0.2, y], [x + 0.62, y], [x + 0.84, y + h], [x + 0.26, y + h]], 0, d); q.prism(m, [[x - 0.17, y - 0.04], [x + 0.17, y - 0.04], [x + 0.23, y + h + 0.08], [x - 0.23, y + h + 0.08]], 0, d + 0.06); };

// ---------------------------------------------------------------- no. 2, Palais Wiener von Welten (Instituto Cervantes), and its sister no. 16: eleven axes, bow-shaped hoods or gables on consoles, a balcony on four consoles over the gate, balusters on the pavement

const X2 = even(2.28, 39.13, 11);
interface Sister { wall: Mat; trim: Mat; shift: number; hood: 'bow' | 'gable' }
const sister = (q: Part, L: number, o: Sister): void => {
  const S = o.trim, c = X2[5], h = o.shift;
  for (const [i, x] of X2.entries()) {
    if (i !== 5) { field(q, S, x - 1.0, x + 1.0, 1.55, 4.1, 0.05, 0.1); fan(q, S, x, 3.98, 0.42, 0.08); } fan(q, S, x, 7.85, 0.4, 0.07);
    // first floor: pilasters with beads, consoles, frieze and hood
    for (const s of [-1, 1]) { q.box(S, x + s * 0.98 - 0.14, x + s * 0.98 + 0.14, 9.7, 12.75, 0, 0.09); q.detail(0.08, () => { for (let v = 9.9; v < 12.6; v += 0.16) q.ball(S, [x + s * 0.98, v, 0.1], [0.05, 0.06, 0.03], 4); }); bracket(q, S, x + s * 0.98, 12.75, 13.55, 0, 0.4, 0.24); q.box(S, x + s * 0.98 - 0.16, x + s * 0.98 + 0.16, 9.3, 9.7, 0, 0.14, true); }
    q.box(S, x - 1.2, x + 1.2, 13.55, 13.72, 0, 0.52, true); if (o.hood === 'bow') { shell(q, S, x, 13.72, 1.24, 0.46, 0.55, 0.16); q.prism(S, [[x - 1.1, 13.72], [x + 1.1, 13.72], [x + 0.6, 14.05], [x - 0.6, 14.05]], 0, 0.2); } else { q.prism(S, [[x - 1.28, 13.72], [x + 1.28, 13.72], [x, 14.42]], 0, 0.5); q.prism(o.wall, [[x - 0.92, 13.8], [x + 0.92, 13.8], [x, 14.3]], 0, 0.52); } q.detail(0.1, () => stucco(q, S, x, 13.2, 0.75));
    if (i < 4 || i > 6) field(q, S, x - 0.75, x + 0.75, 9.32, 9.62, 0.05, 0.05);
    // second floor
    for (const s of [-1, 1]) bracket(q, S, x + s * 0.8, o.hood === 'bow' ? 17.0 : 16.75, o.hood === 'bow' ? 17.55 : 17.3, 0, 0.24, 0.18); q.box(S, x - 1.0, x + 1.0, 14.98, 15.12, 0, 0.26, true); for (const s of [-1, 1]) q.box(S, x + s * 0.72 - 0.12, x + s * 0.72 + 0.12, 14.75, 14.98, 0, 0.16, true);
    if (o.hood === 'bow') shell(q, S, x, 17.62, 1.05, 0.26, 0.42, 0.13); else q.box(S, x - 1.08, x + 1.08, 17.42, 17.62, 0, 0.4, true);
    if (o.hood === 'gable' && i < 10) { const m = (x + X2[i + 1]) / 2; swagged(q, S, m - 0.85, 1.2, 20.15, 0.34); swagged(q, S, m + 0.85, 1.2, 20.15, 0.34); mask(q, S, m, 20.1, 0.06, 0.3); }
  }
  // gate and balcony
  archway(q, S, c, 2.3, 4.0, { rim: 0.3, d: 0.16, key: 0.4 }); for (const s of [-1, 1]) q.box(S, c + s * 1.75 - 0.3, c + s * 1.75 + 0.3, -0.6, 4.5, 0, 0.2, true); q.box(S, c - 2.2, c + 2.2, 4.62, 4.86, 0, 0.34, true); for (const s of [-1, 1]) { q.arc(S, c + s * 1.35, 5.1, 0.12, 0.3, 0, 0.2, 0, Math.PI * 2, 12); q.prism(S, s < 0 ? [[c - 2.1, 4.86], [c - 1.4, 4.86], [c - 1.4, 5.3]] : [[c + 1.4, 4.86], [c + 2.1, 4.86], [c + 1.4, 5.3]], 0, 0.2); } q.detail(0.1, () => stucco(q, S, c, 5.12, 0.9));
  const a = X2[4] - 1.9, b = X2[6] + 1.9, at = [a + 0.4, X2[4] + 1.84, X2[5] + 1.84, b - 0.4]; for (const x of at) { q.box(S, x - 0.4, x + 0.4, 4.95, 8.0, 0, 0.12, true); q.box(o.wall, x - 0.26, x + 0.26, 5.6, 7.6, 0.12, 0.15); q.detail(0.1, () => { stucco(q, S, x, 7.0, 0.35); stucco(q, S, x, 6.3, 0.3); }); }
  terrace(q, S, a, b, 9.2, 1.45, at, { drop: 0.85, w: 0.5, rail: 'iron', h: 0.95, posts: at.slice(1, 3) }); for (const x of at) { q.box(S, x - 0.34, x + 0.34, 9.2, 10.2, 1.05, 1.5, true); q.box(S, x - 0.4, x + 0.4, 10.2, 10.32, 1.0, 1.56, true); }
  eaves(q, L, 21.84 + h, 0.6, 0.25, -0.8, 'metal#6d7579');
  // balusters between piers on the pavement before the ground floor, open at the gate
  const z = 2.7, F: Mat = '#c3beb1'; for (const [u, v] of [[0.3, c - 2.6], [c + 2.6, L - 0.3]] as const) { const n = Math.round((v - u) / 3.7), w = (v - u) / n; q.box(F, u - 0.2, v + 0.2, -0.6, 0.32, z - 0.24, z + 0.24, true); q.box(F, u - 0.15, v + 0.15, 1.0, 1.16, z - 0.2, z + 0.2, true); for (let i = 0; i <= n; i++) { q.box(F, u + i * w - 0.24, u + i * w + 0.24, 0.32, 1.0, z - 0.22, z + 0.22, true); if (i < n) q.balustrade(F, u + i * w + 0.24, u + (i + 1) * w - 0.24, 0.3, 0.75, z - 0.12, 0.27, 0.22); } }
  for (const s of [-1, 1]) q.on(s < 0 ? [c - 2.6, 0.1] : [c + 2.6, z], s < 0 ? [c - 2.6, z] : [c + 2.6, 0.1], (p, l) => { p.box(F, 0, l, -0.6, 0.32, -0.2, 0.2, true); p.box(F, 0, l, 1.0, 1.16, -0.18, 0.18, true); p.balustrade(F, 0.1, l - 0.25, 0.3, 0.75, -0.1, 0.27, 0.22); });
};
const low2 = (sash: Mat): Hole[] => X2.map((x, i) => (i === 5 ? { x, w: 2.3, lo: -1, hi: 4.0, arch: true, as: 'door' as const, m: 'sash#33261e', light: 'glass' as const, ring: 0, deep: 0.5 } : { x, w: 1.2, lo: 1.8, hi: 3.85, as: 'sash' as const, m: sash, ring: 0.14, cols: 2, rows: 2 }));
const CERV: Mat = '#cdc5a7', CERV2: Mat = '#d2cbb0', PUTTY: Mat = '#d2cec2', PUTTY2: Mat = '#d8d4c9', S2: Mat = 'sash#4b3a30';
export const Sp2 = house({
  key: 'sp2', house: 'context-422', reveal: 0.2, photos: ['commons:Palais Wiener von Welten, Schwarzenbergplatz 2, Wien Innere Stadt.jpg'], top: 23.1, foot: 4.9, wall: CERV, trim: CERV2, rough: CERV, base: CERV, sashes: S2,
  ground: { course: 0.44, len: 1.7, deep: 0.05, from: 1.35, to: 4.6, foot: [1.35, 0.12, '#b9b196'] },
  sides: [{ edges: [1], L: 41.41, x: X2, holes: low2(S2), draw: (q, L) => { sister(q, L, { wall: CERV, trim: CERV2, shift: 1.25, hood: 'bow' }); q.box('#b9322c', X2[5] - 2.35, X2[5] - 1.5, 2.6, 3.2, 0.2, 0.24, true); letters(q, '#efe9dc', 'INSTITUTO', X2[5] - 1.92, 2.98, 0.12, 0.25, 0.75, 0.01, false); letters(q, '#efe9dc', 'CERVANTES', X2[5] - 1.92, 2.78, 0.12, 0.25, 0.75, 0.01, false); } }],
  rows: plainRow([[4.9, 9.0, 5.65, 7.65], [9.0, 14.6, 9.8, 12.7], [14.6, 18.9, 15.15, 17.3], [18.9, 23.1, 19.85, 21.15]], { w: 1.25, frame: 0.12, sash: [2, 2], sill: false, face: 'joints', course: 0.46, len: 1.6, deep: 0.02 }, [{ deep: 0.05, course: 0.4 }, { w: 1.42, frame: 0.16, sash: [2, 3] }, { arch: false, frame: 0.18 }, { w: 1.25, frame: 0.2, sash: [2, 1], sill: true }]),
  members: [{ is: 'belt', y: [4.62, 4.9], d: 0.18 }, { is: 'cornice', y: [8.3, 9.0], d: 0.38, under: 'corbels', step: 0.92 }, { is: 'belt', y: [9.72, 9.84], d: 0.12 }, { is: 'belt', y: [18.75, 18.9], d: 0.12 }, { is: 'cornice', y: [21.7, 22.25], d: 0.5, under: 'none' }, { is: 'belt', y: [22.95, 23.12], d: 0.12 }],
});
export const Sp16 = house({
  key: 'sp16', house: 'context-899', photos: ['commons:Lothringerstraße 5.jpg', 'commons:Ehem. Palais Ofenheim (93006) IMG 6635.jpg', 'commons:Wien Schwarzenbergplatz 434.jpg', 'kartaview:2479146233'], top: 21.84, foot: 4.9, wall: PUTTY, trim: PUTTY2, rough: PUTTY, base: PUTTY, sashes: S2,
  ground: { course: 0.44, len: 1.7, deep: 0.05, from: 1.35, to: 4.6, foot: [1.35, 0.12, '#bdb8ab'] },
  sides: [{ edges: [12], L: 41.47, x: X2, holes: low2(S2), draw: (q, L) => { sister(q, L, { wall: PUTTY, trim: PUTTY2, shift: 0, hood: 'gable' }); q.box('metal#8e7a4c', X2[5] - 2.3, X2[5] - 1.5, 2.6, 3.15, 0.2, 0.24, true); letters(q, '#2f2a22', 'BANK GUTMANN', X2[5] - 1.9, 2.88, 0.13, 0.25, 0.7, 0.01, true); } }],
  rows: plainRow([[4.9, 9.0, 5.65, 7.65], [9.0, 14.6, 9.95, 12.75], [14.6, 19.0, 15.2, 17.0], [19.0, 21.84, 19.85, 20.35]], { w: 1.25, frame: 0.12, sash: [2, 2], sill: false, face: 'joints', course: 0.46, len: 1.6, deep: 0.02 }, [{ deep: 0.05, course: 0.4 }, { w: 1.42, frame: 0.16, sash: [2, 3] }, { frame: 0.18 }, { w: 0.85, frame: 0.1, sash: [2, 1], face: 'plain' }]),
  members: [{ is: 'belt', y: [4.62, 4.9], d: 0.18 }, { is: 'cornice', y: [8.3, 9.0], d: 0.38, under: 'corbels', step: 0.92 }, { is: 'belt', y: [9.72, 9.9], d: 0.12 }, { is: 'belt', y: [18.85, 19.05], d: 0.14 }, { is: 'cornice', y: [20.55, 21.84], d: 0.9, under: 'corbels', step: 0.7 }],
});

// ---------------------------------------------------------------- no. 15, Palais Ofenheim, with Lothringerstraße 3 and Canovagasse 7: one block, ashlar below, quoins, gables on the parts that stand out and bow-shaped hoods between them

interface Look { wall: Mat; trim: Mat; stone: Mat; gable?: number[]; ends?: [boolean, boolean]; bare?: number[] }
const zu = (q: Part, L: number, xs: number[], top: number, o: Look): void => {
  const S = o.trim; for (const [i, x] of xs.entries()) { const g = o.gable?.includes(i);
    if (!o.bare?.includes(i)) fan(q, S, x, 3.85, 0.55, 0.1); fan(q, S, x, 7.7, 0.55, 0.1); q.box(S, x - 0.9, x + 0.9, 4.42, 4.55, 0, 0.16, true);
    for (const s of [-1, 1]) { q.box(S, x + s * 1.02 - 0.13, x + s * 1.02 + 0.13, 10.0, 13.0, 0, 0.07); q.detail(0.08, () => { for (let v = 10.15; v < 12.9; v += 0.17) q.ball(S, [x + s * 1.02, v, 0.07], [0.05, 0.065, 0.035], 4); }); bracket(q, S, x + s * 1.02, 13.0, 14.0, 0, 0.42, 0.24); bracket(q, S, x + s * 0.88, 17.95, 18.85, 0, 0.32, 0.2); q.box(S, x + s * 0.78 - 0.14, x + s * 0.78 + 0.14, 15.2, 15.45, 0, 0.18, true); }
    if (g) { q.box(S, x - 1.4, x + 1.4, 14.0, 14.2, 0, 0.6, true); q.prism(S, [[x - 1.46, 14.2], [x + 1.46, 14.2], [x, 14.92]], 0, 0.6); q.prism(o.wall, [[x - 1.0, 14.26], [x + 1.0, 14.26], [x, 14.76]], 0, 0.62); } else { q.box(S, x - 1.3, x + 1.3, 14.0, 14.16, 0, 0.5, true); shell(q, S, x, 14.16, 1.36, 0.42, 0.56, 0.17); q.prism(S, [[x - 1.2, 14.16], [x + 1.2, 14.16], [x + 0.62, 14.5], [x - 0.62, 14.5]], 0, 0.22); }
    q.detail(0.1, () => { scrolls(q, S, x - 0.8, x + 0.8, 13.5, 0.3); scrolls(q, S, x - 0.7, x + 0.7, 18.45, 0.24); q.arc(S, x, 9.6, 0.05, 0.13, 0, 0.08, 0, Math.PI * 2, 9); }); field(q, S, x - 0.8, x + 0.8, 9.38, 9.84, 0.06, 0.05);
    q.box(S, x - 0.95, x + 0.95, 15.45, 15.6, 0, 0.26, true); q.box(S, x - 1.1, x + 1.1, 18.85, 19.08, 0, 0.42, true); mask(q, S, x, 21.95, 0.08, 0.36);
  }
  const [a, b] = o.ends ?? [true, true]; for (const [x, s, on] of [[0, 1, a], [L, -1, b]] as const) if (on) { quoin(q, S, x, 9.4, 19.6, s, { w: 0.95, h: 0.44, d: 0.1 }); quoin(q, S, x, 20.05, 22.6, s, { w: 0.95, h: 0.42, d: 0.1 }); }
  q.detail(0.1, () => { for (let v = 0.2; v < L - 0.1; v += 0.3) q.box(S, v - 0.06, v + 0.06, 22.75, 23.2, 0, 0.06); }); eaves(q, L, top, 0.9, 0.35, -0.8, 'metal#71807c');
};
const LOZ: Array<[number, number, number, number]> = [[5.5, 9.35, 5.75, 7.6], [9.35, 15.1, 10.15, 12.85], [15.1, 19.95, 15.65, 17.85], [19.95, 24.5, 20.2, 21.75]];
const rowsZ = (deep = 0.07): House['rows'] => plainRow(LOZ, { w: 1.25, frame: 0.1, sash: [2, 3], sill: false, face: 'joints', course: 0.48, len: 1.6, deep: 0.018 }, [{ deep, course: 0.42, frame: 0.05, sash: [2, 2] }, { w: 1.45, frame: 0.18 }, { w: 1.3, frame: 0.2 }, { w: 1.15, frame: 0.22, sash: [2, 2] }]);
const membersZ = (lines: Array<[number[], number, number?]>, all: number[]): House['members'] => [{ is: 'belt', line: all, y: [5.4, 5.62], d: 0.13 }, { is: 'cornice', line: all, y: [8.75, 9.35], d: 0.4, under: 'teeth' }, { is: 'belt', line: all, y: [9.95, 10.1], d: 0.1 }, { is: 'cornice', line: all, y: [19.6, 20.0], d: 0.22, under: 'none' }, ...lines.map(([line, y, d = 1.15]) => ({ is: 'cornice' as const, line, y: [y - 1.3, y] as [number, number], d, under: 'corbels' as const, step: 0.66 }))];
const lowZ = (xs: number[], sash: Mat, more: Hole[] = []): Hole[] => [...xs.map((x) => ({ x, w: 1.25, lo: 1.95, hi: 3.8, as: 'sash' as const, m: sash, ring: 0.1, cols: 2, rows: 2 })), ...more];
const SNOW: Mat = '#d8d7d1', SNOW2: Mat = '#dedcd6', PORCH: Mat = '#c6bfae', ASH: Mat = 'sash#5d5a55', ZW: Look = { wall: SNOW, trim: SNOW2, stone: PORCH };
const groundZ = (foot: Mat): House['ground'] => ({ course: 0.42, len: 1.5, deep: 0.1, from: 1.85, to: 5.3, foot: [1.85, 0.16, foot] });
const nibZ = (e: number, L = 0.33): Side => ({ edges: [e], L, x: [] });
const X15 = [2.3, 6.4, 10.47, 14.55, 18.6], L5 = even(1.75, 20.1, 7);
export const Sp15 = house({
  key: 'sp15', house: 'context-2437', photos: ['commons:Wien Palais Ofenheim.jpg', 'commons:Ehem. Palais Ofenheim (93006) IMG 6635.jpg', 'commons:Lothringerstraße 5.jpg'], top: 24.6, foot: 5.5, wall: SNOW, trim: SNOW2, rough: SNOW, base: SNOW, sashes: ASH, ground: groundZ('#c3bfb4'),
  sides: [
    { edges: [16], L: 7.05, x: [3.5], holes: lowZ([3.5], ASH), draw: (q, L) => zu(q, L, [3.5], 23.75, { ...ZW, gable: [0] }) }, nibZ(17),
    { edges: [18], L: 21.83, x: L5, holes: lowZ(L5, ASH), draw: (q, L) => zu(q, L, L5, 24.1, { ...ZW, ends: [false, false] }) }, nibZ(19),
    { edges: [20], L: 7.1, x: [3.5], holes: lowZ([3.5], ASH), draw: (q, L) => zu(q, L, [3.5], 24.4, { ...ZW, gable: [0] }) },
    { edges: [21], L: 6.99, x: [3.3], holes: lowZ([3.3], ASH), draw: (q, L) => { zu(q, L, [3.3], 24.55, { ...ZW, gable: [0], ends: [true, false] }); } },
    { edges: [22], L: 3.85, x: [], draw: (q, L) => zu(q, L, [], 24.55, { ...ZW, ends: [false, true] }) },
    { edges: Array.from({ length: 17 }, (_, i) => 23 + i), L: 20.95, x: X15, holes: [...lowZ(X15.filter((_, i) => i !== 2), ASH), { x: X15[2], w: 2.8, lo: -1, hi: 4.6, arch: true, as: 'door', m: 'sash#38251a', light: 'glass', ring: 0, deep: 0.55 }], draw: (q, L) => {
      zu(q, L, X15, 24.6, { ...ZW, gable: [0, 1, 2, 3, 4], bare: [2] }); const P = PORCH, c = X15[2], at = [4.7, 8.4, 12.55, 16.25];
      archway(q, P, c, 2.8, 4.6, { rim: 0.32, d: 0.18, key: 0.4 }); mask(q, P, c, 4.95, 0.26, 0.55); q.detail(0.12, () => { for (const s of [-1, 1]) { q.limb(P, [c + s * 0.35, 5.0, 0.14], [c + s * 1.25, 4.35, 0.12], 0.16, 0.12, 6); q.ball(P, [c + s * 1.45, 4.55, 0.16], [0.15, 0.18, 0.13], 7); q.limb(P, [c + s * 1.35, 4.2, 0.12], [c + s * 1.62, 3.4, 0.1], 0.14, 0.09, 6); } });
      for (const s of [-1, 1]) { pil(q, SNOW2, c + s * 1.2, 0.5, 5.7, 8.3, 0.1, {}); q.detail(0.1, () => stucco(q, SNOW2, c + s * 1.2, 7.2, 0.4)); }
      // columns with garlands round their foot, entablature and a parapet of pierced leafwork
      for (const x of at) { q.box(P, x - 0.62, x + 0.62, -0.6, 0.5, 0.2, 1.62, true); col(q, P, x, 1.0, 0.4, 8.55, 0.46, { ionic: true, flutes: true, drum: 1.6, block: 1.35 }); for (const s of [-1, 0, 1]) { const a = Math.PI / 2 + s * 0.95; q.detail(0.1, () => { for (let k = 0; k < 4; k++) q.ball(P, [x + Math.cos(a) * 0.55, 3.2 - k * 0.2, 1.0 + Math.sin(a) * 0.55], [0.14 - k * 0.02, 0.13, 0.1], 5); }); } pil(q, SNOW2, x, 0.75, 1.9, 8.55, 0.14, { base: false }); }
      const a = 4.0, b = 16.95; q.box(P, a, b, 8.55, 8.85, 0, 1.52, true); q.box(P, a + 0.05, b - 0.05, 8.85, 9.2, 0, 1.46, true); q.detail(0.1, () => { for (let v = a + 0.15; v < b - 0.1; v += 0.24) q.box(P, v - 0.06, v + 0.06, 9.05, 9.18, 1.46, 1.54); }); q.box(P, a - 0.2, b + 0.2, 9.2, 9.42, 0, 1.75, true); q.box(P, a - 0.3, b + 0.3, 9.42, 9.6, 0, 1.88, true);
      const posts = [a + 0.1, 8.4, 12.55, b - 0.1]; for (const x of posts) { q.box(P, x - 0.36, x + 0.36, 9.6, 10.5, 1.28, 1.62, true); } q.box(P, a - 0.3, b + 0.3, 10.5, 10.64, 1.22, 1.68, true); for (let i = 0; i < 3; i++) { const u = posts[i] + 0.36, v = posts[i + 1] - 0.36, h = new QPart(q, 1.5); h.tendrils(P, u, v, 9.72, 10.44); } for (const x of [a, b]) q.on(x === a ? [a, 0.05] : [b, 1.35], x === a ? [a, 1.35] : [b, 0.05], (p, l) => { p.box(P, 0, l, 9.6, 10.5, -0.14, 0.14, true); p.box(P, 0, l, 10.5, 10.64, -0.2, 0.2, true); });
      for (const x of [c - 2.75, c + 2.05]) { q.box('metal#c9cbcd', x, x + 0.7, -0.05, 1.75, 1.95, 2.15, true); letters(q, '#2c3f72', 'ZURICH', x + 0.35, 1.3, 0.11, 2.16, 0.55, 0.006, false); }
    } },
    { edges: [40], L: 3.72, x: [], draw: (q, L) => zu(q, L, [], 24.6, { ...ZW, ends: [true, false] }) },
    { edges: [41], L: 6.93, x: [3.6], holes: lowZ([3.6], ASH), draw: (q, L) => zu(q, L, [3.6], 24.6, { ...ZW, gable: [0], ends: [false, true] }) },
  ],
  rows: rowsZ(), members: membersZ([[[0, 1], 23.75], [[2, 3, 4], 24.45], [[5, 6, 8, 9], 24.6], [[7], 24.6, 1.58]], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
});
/** relief of leaves between two rails, seen through */
class QPart { constructor(private q: Part, private z: number) {} tendrils(m: Mat, x0: number, x1: number, y0: number, y1: number): void { const { q, z } = this, n = Math.max(2, Math.round((x1 - x0) / 0.62)), u = (x1 - x0) / n, c = (y0 + y1) / 2, r = (y1 - y0) / 2; q.box(m, x0, x1, y0, y0 + 0.07, z - 0.1, z + 0.06); q.box(m, x0, x1, y1 - 0.07, y1, z - 0.1, z + 0.06); for (let k = 0; k < n; k++) { const x = x0 + (k + 0.5) * u; q.arc(m, x, c, r * 0.55, r * 0.86, z - 0.08, z + 0.06, k % 2 ? 0.6 : 2.6, (k % 2 ? 0.6 : 2.6) + 5.0, 12); q.arc(m, x, c, 0.03, r * 0.3, z - 0.06, z + 0.08, 0, Math.PI * 2, 8); q.limb(m, [x - u * 0.5, k % 2 ? y0 : y1, z], [x + u * 0.5, k % 2 ? y1 : y0, z], 0.05, 0.05, 5); } } }
const X3 = even(2.2, 26.6, 9), SLATE3: Mat = '#8f7f70';
export const Lo3 = house({
  key: 'lo3', house: 'context-2431', photos: ['commons:Lothringerstr3.jpg', 'commons:Wien 01 Lothringerstraße a.jpg', 'kartaview:335609659'], top: 24.25, foot: 5.5, wall: SNOW, trim: SNOW2, rough: SNOW, base: SNOW, sashes: ASH, ground: groundZ('#c3bfb4'),
  sides: [{ edges: [12], L: 28.65, x: X3, holes: [...lowZ(X3.slice(0, 4), ASH), { x: X3[4], w: 2.0, lo: -1, hi: 3.7, as: 'door', m: OAK, light: 'glass', ring: 0.16, deep: 0.5 }, { x: 27.2, w: 1.5, lo: -1, hi: 4.2, as: 'door', m: DARK, ring: 0 }], draw: (q, L) => {
    zu(q, L, X3, 24.25, { ...ZW, ends: [false, false], bare: [4, 5, 6, 7, 8] }); const x = X3[4], S = SNOW2; for (const s of [-1, 1]) { bracket(q, S, x + s * 1.2, 3.7, 4.35, 0, 0.34, 0.24); q.box(S, x + s * 1.2 - 0.14, x + s * 1.2 + 0.14, -0.6, 3.7, 0, 0.1); } q.box(S, x - 1.5, x + 1.5, 4.35, 4.52, 0, 0.5, true); shell(q, S, x, 4.52, 1.5, 0.42, 0.5, 0.15); stucco(q, S, x, 4.68, 1.0);
    // polished slabs before the ashlar of the right half, with the insurer's board
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) q.box(i % 2 === k % 2 ? SLATE3 : '#998a7b', 17.6 + i * 1.47 + 0.01, 17.6 + (i + 1) * 1.47 - 0.01, k ? 0.3 + k * 1.28 : -0.6, 1.56 + k * 1.28, 0, 0.19 + (i % 3) * 0.004, true); q.box('metal#5f5a55', 20.9, 24.6, 3.2, 4.0, 0.19, 0.27, true); q.arc('metal#3a59b0', 21.35, 3.6, 0, 0.22, 0.27, 0.3, 0, Math.PI * 2, 14); letters(q, '#eceae6', 'ZURICH', 22.5, 3.6, 0.3, 0.28, 1.6, 0.03, false); q.box(SLATE3, 28.0, L, -0.6, 5.35, 0, 0.19, true); q.box(SLATE3, 26.42, 28.0, 4.2, 5.4, 0, 0.19, true);
  } }],
  rows: rowsZ(), members: membersZ([[[0], 24.25]], [0]),
});
const SAND: Mat = '#c5bcaa', SAND2: Mat = '#ccc4b3', ZC: Look = { wall: SAND, trim: SAND2, stone: SAND }, CX = even(1.45, 25.45, 9), CS: Mat = 'sash#c9c4b8';
const box7 = (q: Part, x: number): void => { terrace(q, SAND2, x - 1.75, x + 1.75, 9.45, 1.3, [x - 1.25, x + 1.25], { drop: 1.35, w: 0.5, rail: 'iron', h: 0.95 }); for (const s of [-1, 1]) { q.box(SAND2, x + s * 1.45 - 0.34, x + s * 1.45 + 0.34, 9.45, 10.45, 0.92, 1.36, true); q.box(SAND2, x + s * 1.45 - 0.4, x + s * 1.45 + 0.4, 10.45, 10.57, 0.86, 1.42, true); } };
const rails7 = (q: Part, xs: number[]): void => { for (const x of xs) trellis(q, x - 0.6, x + 0.6, 5.72, 0.62, 0.1); };
export const Ca7 = house({
  key: 'ca7', house: 'context-2428', photos: ['commons:Canovagasse7.jpg', 'commons:Canovagasse 04.JPG'], top: 24.1, foot: 5.5, wall: SAND, trim: SAND2, rough: SAND, base: SAND, sashes: CS, ground: groundZ('#b3ab9b'),
  sides: [
    { edges: [1], L: 6.8, x: [3.4], holes: lowZ([3.4], CS), draw: (q, L) => { zu(q, L, [3.4], 23.9, { ...ZC, gable: [0] }); rails7(q, [3.4]); } }, nibZ(2),
    { edges: [3], L: 26.91, x: CX, holes: [...lowZ(CX.filter((_, i) => i !== 4), CS), { x: CX[4], w: 2.1, lo: -1, hi: 4.3, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.5 }], draw: (q, L) => { zu(q, L, CX, 24.1, { ...ZC, ends: [false, false], bare: [4] }); rails7(q, CX); archway(q, SAND2, CX[4], 2.1, 4.3, { rim: 0.34, d: 0.2, key: 0 }); mask(q, SAND2, CX[4], 4.55, 0.24, 0.5); scrolls(q, SAND2, CX[4] - 1.5, CX[4] + 1.5, 4.95, 0.4); } }, nibZ(4, 0.31),
    { edges: [5], L: 6.88, x: [3.3], holes: lowZ([3.3], CS), draw: (q, L) => { zu(q, L, [3.3], 23.9, { ...ZC, gable: [0] }); box7(q, 3.3); rails7(q, [3.3]); } },
    { edges: [6], L: 1.09, x: [], draw: (q, L) => zu(q, L, [], 24.0, { ...ZC, ends: [false, false] }) },
    { edges: [7], L: 6.87, x: [3.5], holes: lowZ([3.5], CS), draw: (q, L) => { zu(q, L, [3.5], 23.92, { ...ZC, gable: [0] }); box7(q, 3.5); rails7(q, [3.5]); } }, nibZ(8, 0.34),
    { edges: [9], L: 17.13, x: even(1.75, 15.35, 5), holes: lowZ(even(1.75, 15.35, 5), CS), draw: (q, L) => { zu(q, L, even(1.75, 15.35, 5), 24.1, { ...ZC, ends: [false, true] }); rails7(q, even(1.75, 15.35, 5)); } },
    { edges: [10], L: 22.84, x: even(1.75, 21.1, 7), holes: lowZ(even(1.75, 21.1, 7), CS), draw: (q, L) => { zu(q, L, even(1.75, 21.1, 7), 23.7, { ...ZC, ends: [true, true] }); rails7(q, even(1.75, 21.1, 7)); } },
  ],
  rows: rowsZ(), members: membersZ([[[0, 4, 5, 6], 23.95], [[1, 2, 3, 7, 8], 24.1], [[9], 23.72]], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]),
});

// ---------------------------------------------------------------- no. 3 with Lothringerstraße 7: a giant order and a porch of four columns on the square, taupe between pale piers; the rest is new, pale stone with dark windows

const TAU: Mat = '#a89f91', TAU2: Mat = '#d0cbc0', ROCK: Mat = '#b7b2a6', S3: Mat = 'sash#3b2f29', LIMEST: Mat = '#d6d3ca', LIMEST2: Mat = '#dbd8d0', S7: Mat = 'metal#33363a';
/** hoods, balusters and rounded windows of the old house */
const old3 = (q: Part, L: number, xs: number[], o: { ends?: [boolean, boolean]; top: number; arches?: number[] }): void => {
  const S = TAU2; for (const x of xs) { for (const s of [-1, 1]) { bracket(q, S, x + s * 0.92, 13.35, 13.95, 0, 0.3, 0.2); q.box(S, x + s * 0.9 - 0.11, x + s * 0.9 + 0.11, 10.4, 13.35, 0, 0.07); q.box(S, x + s * 0.7 - 0.13, x + s * 0.7 + 0.13, 15.2, 15.45, 0, 0.16, true); } q.box(S, x - 1.15, x + 1.15, 13.95, 14.1, 0, 0.32, true); q.box(S, x - 1.25, x + 1.25, 14.1, 14.32, 0, 0.46, true); q.detail(0.1, () => { for (let v = -1.05; v < 1.1; v += 0.19) q.box(S, x + v - 0.05, x + v + 0.05, 13.82, 13.95, 0, 0.3); }); q.box(S, x - 0.98, x + 0.98, 15.45, 15.6, 0, 0.26, true); q.box(S, x - 1.0, x + 1.0, 18.2, 18.42, 0, 0.32, true); q.box(S, x - 0.95, x + 0.95, 22.75, 22.95, 0, 0.28, true); q.balustrade(S, x - 0.78, x + 0.78, 9.75, 0.6, 0.02, 0.24, 0.2); }
  for (const x of o.arches ?? []) { archway(q, ROCK, x, 1.45, 4.25, { rim: 0.3, d: 0.1, key: 0.3 }); for (let k = 0; k < 7; k++) { const a = (Math.PI * (k + 0.5)) / 7; q.limb(ROCK, [x + Math.cos(a) * 1.02, 3.52 + Math.sin(a) * 1.02, 0.02], [x + Math.cos(a) * 1.45, 3.52 + Math.sin(a) * 1.45, 0.02], 0.17, 0.21, 4); } }
  const [a, b] = o.ends ?? [false, false]; for (const [x, s, on] of [[0, 1, a], [L, -1, b]] as const) if (on) { quoin(q, S, x, 9.9, 19.7, s, { w: 0.85, h: 0.5, d: 0.07 }); quoin(q, S, x, 20.2, 23.0, s, { w: 0.85, h: 0.5, d: 0.07 }); }
  eaves(q, L, o.top, 0.9, 0.4, -0.8, '#5d5552');
};
const sash3 = (xs: number[]): Hole[] => xs.map((x) => ({ x, w: 1.45, lo: 1.65, hi: 4.25, arch: true, as: 'sash' as const, m: S3, ring: 0, cols: 2, rows: 3 })), X3p = [2.75, 7.17, 10.95, 14.75, 19.15], LO7 = [3.1, 7.7, 10.75, 13.8, 16.85, 19.9, 24.5];
/** new part: windows with rails over a plinth of slabs */
const new3 = (edges: number[], L: number, n: number, doors: number[] = [], pad = L / n / 2): Side => { const xs = n ? even(pad, L - pad, n) : []; return { edges, L, x: xs, ground: { wall: LIMEST, trim: LIMEST2, course: 0.62, len: 2.4, deep: 0.012, from: 2.25, to: 5.5, foot: [2.2, 0.05, '#cbc8bf'] }, holes: xs.map((x, i) => (doors.includes(i) ? { x, w: 2.1, lo: -1, hi: 5.0, as: 'glazed' as const, kind: 'hotel' as const, m: S7, ring: 0 } : { x, w: 1.95, lo: 2.6, hi: 5.0, as: 'sash' as const, m: S7, ring: 0, cols: 2, rows: 1, deep: 0.3 })), draw: (q, l) => { for (const x of xs) for (const y of [6.2, 13.0, 16.0, 19.1]) q.detail(0.08, () => { for (const v of [0.12, 0.5, 0.9]) q.box(S7, x - 0.84, x + 0.84, y + v, y + v + 0.035, 0.0, 0.035); for (const s of [-1, 1]) q.limb(S7, [x - 0.8 * s, y + 0.52, 0.02], [x + 0.8 * s, y + 0.9, 0.02], 0.014, 0.014, 4); }); q.box('metal#6f8a7c', 0, l, 24.18, 24.36, -0.3, 1.0, true); q.box(LIMEST, 0, l, 23.9, 24.18, 0, 0.3, true); eaves(q, l, 24.34, 0.95, 0.9, -0.6, 'metal#66756d'); } }; };
const oldL = [0, 1, 2, 3, 4, 5], newL = [6, 7, 8, 9, 10, 11, 12], M: Array<[number, number, number, number]> = [[5.6, 9.6, 6.2, 8.7], [9.6, 12.35, 10.1, 11.9], [12.35, 15.5, 13.0, 15.2], [15.5, 18.6, 16.0, 18.2], [18.6, 21.7, 19.1, 21.2], [21.7, 24.3, 22.25, 23.55]];
export const Sp3 = house({
  key: 'sp3', house: 'context-897', photos: ['commons:Schwarzenbergplatz 3.jpg', 'commons:109R09111083 Schwarzenbergplatz.jpg', 'commons:Wien 01 Lothringerstraße a.jpg', 'commons:Wien 01 Lothringerstraße b.jpg', 'commons:Wien 01 Pestalozzigasse a.jpg'], top: 25.6, foot: 5.6, wall: TAU, trim: TAU2, rough: TAU, base: ROCK, sashes: S3,
  ground: { course: 0.42, len: 1.6, deep: 0.06, from: 1.6, to: 5.4, foot: [1.6, 0.16, '#c2beb4'] },
  sides: [
    { edges: [3], L: 6.24, x: [3.2], holes: [{ x: 3.9, w: 1.7, lo: -1, hi: 4.2, arch: true, as: 'way', ring: 0, m: DARK, deep: 0.6 }], draw: (q, L) => { old3(q, L, [3.2], { top: 24.4, ends: [true, false] }); archway(q, ROCK, 3.9, 1.7, 4.2, { rim: 0.36, d: 0.1, key: 0.3 }); } },
    { edges: [4], L: 4.02, x: [], draw: (q, L) => old3(q, L, [], { top: 25.6 }) },
    { edges: Array.from({ length: 17 }, (_, i) => 5 + i), L: 21.9, x: X3p, holes: [...sash3([2.75, 19.15]), ...X3p.slice(1, 4).map((x, i): Hole => ({ x, w: 2.5, lo: -1, hi: 4.75, arch: true, as: i === 1 ? 'glazed' : 'door', kind: 'hotel', m: 'sash#2f2320', light: 'glass', ring: 0, deep: 0.55 }))], draw: (q, L) => {
      old3(q, L, X3p, { top: 25.6, arches: [2.75, 19.15] }); const S = TAU2, at = [5.24, 9.09, 12.9, 16.66], all = [0.5, ...at, L - 0.5]; for (const x of X3p.slice(1, 4)) archway(q, S, x, 2.5, 4.75, { rim: 0.24, d: 0.12, key: 0.25, impost: 0.6 });
      for (const x of all) { q.box(S, x - 0.62, x + 0.62, 9.55, 10.75, 0, 0.36, true); q.box(S, x - 0.68, x + 0.68, 10.62, 10.78, 0, 0.42, true); pil(q, S, x, 0.92, 10.78, 19.05, 0.26, { leafy: true, flutes: true }); q.box(S, x - 0.55, x + 0.55, 19.05, 19.75, 0, 0.32, true); pil(q, S, x, 0.76, 20.25, 23.75, 0.18, { leafy: true }); }
      portico(q, S, 10.95, { at: at.map((x) => x - 10.95), y1: 8.75, top: 9.8, out: 1.75, r: 0.42, half: 6.35, order: { flutes: true, block: 2.2 }, rail: 0.92, back: false }); for (const x of at.slice(1, 3)) { q.box(S, x - 0.32, x + 0.32, 9.8, 10.8, 1.45, 1.85, true); } for (const x of at) { q.box(S, x - 0.5, x + 0.5, 8.05, 8.75, 0.68, 1.7, true); q.box('#c2beb4', x - 0.75, x + 0.75, -0.6, 0.35, 0.3, 1.95, true); }
      q.box('#26292c', 1.35, 3.95, 4.95, 5.35, 0.02, 0.12, true); letters(q, '#e8e2d2', 'SCHWARZ', 2.65, 5.15, 0.26, 0.13, 2.2, 0.03, false);
    } },
    { edges: [22], L: 4.0, x: [], draw: (q, L) => old3(q, L, [], { top: 25.5 }) },
    { edges: [23], L: 6.36, x: [3.1], holes: sash3([3.1]), draw: (q, L) => { old3(q, L, [3.1], { top: 24.45, ends: [false, true], arches: [3.1] }); q.box('#5c2524', 4.35, 6.1, 3.3, 3.8, 0.02, 0.12, true); letters(q, '#e9ddc2', "FALCO'S VIENNA", 5.22, 3.55, 0.2, 0.13, 1.6, 0.02, true); } },
    { edges: [24, 25], L: 27.55, x: LO7, holes: sash3(LO7), draw: (q, L) => { old3(q, L, LO7, { top: 24.7, ends: [true, true], arches: LO7 }); for (const x of [6.16, 21.4]) for (const s of [-1, 1] as const) quoin(q, TAU2, x, 9.9, 19.7, s, { w: 0.4, h: 0.5, d: 0.07 }); terrace(q, TAU2, 1.5, 4.7, 9.75, 1.15, [1.95, 4.25], { drop: 0.9, w: 0.42 }); terrace(q, TAU2, 22.9, 26.1, 9.75, 1.15, [23.35, 25.65], { drop: 0.9, w: 0.42 }); } },
    new3([26, 27, 28, 29, 30], 3.64, 0), new3([31], 36.17, 12), new3([32, 33, 34], 3.04, 1), new3([35], 28.07, 9, [4]), new3([36, 37, 38, 39, 40], 3.57, 1), new3([41, 42], 52.18, 17, [7, 15]), new3([43, 44], 3.06, 1),
  ],
  rows: [
    ...plainRow([[5.6, 9.6, 6.35, 8.35], [9.6, 14.95, 10.4, 13.2], [14.95, 19.95, 15.6, 17.85]], { lines: oldL, w: 1.3, frame: 0.16, sash: [2, 3], sill: false, face: 'joints', course: 0.42, len: 60, deep: 0.03, wall: TAU }, [{ w: 1.15, frame: 0.12, wall: ROCK, len: 1.6, deep: 0.06 }]),
    ...plainRow([[19.95, 25.6, 20.55, 22.2]], { lines: [1, 2, 3], w: 1.15, frame: 0.18, sash: [2, 2], sill: false, face: 'joints', course: 0.42, len: 60, deep: 0.03, wall: TAU }), ...plainRow([[19.95, 24.5, 20.55, 22.2]], { lines: [0, 4, 5], w: 1.15, frame: 0.18, sash: [2, 2], sill: false, face: 'joints', course: 0.42, len: 60, deep: 0.03, wall: TAU }),
    ...plainRow(M, { lines: newL, w: 1.75, frame: 0, sash: [2, 1], sill: false, face: 'joints', course: 0.62, len: 2.4, deep: 0.012, wall: LIMEST, trim: LIMEST2, sashes: S7 }, [{}, {}, {}, {}, {}, { w: 1.35 }]),
  ],
  members: [
    { is: 'cornice', line: [0, 1, 2, 3, 4, 5], y: [9.05, 9.75], d: 0.42, under: 'teeth' }, { is: 'belt', line: [0, 1, 2, 3, 4, 5], y: [5.5, 5.72], d: 0.1 }, { is: 'cornice', line: [0, 1, 2, 3, 4, 5], y: [19.6, 20.2], d: 0.44, under: 'none' }, { is: 'cornice', line: [1, 2, 3], y: [23.75, 25.6], d: 1.5, under: 'corbels', step: 0.72 }, { is: 'cornice', line: [0, 4, 5], y: [23.0, 24.55], d: 1.05, under: 'corbels', step: 0.72 },
    { is: 'belt', line: newL, y: [2.15, 2.3], d: 0.1 }, { is: 'cornice', line: newL, y: [9.35, 9.7], d: 0.18, under: 'none' }, { is: 'belt', line: newL, y: [5.45, 5.6], d: 0.05 }, { is: 'belt', line: newL, y: [21.55, 21.72], d: 0.07 },
  ],
});
