import type { Pt2 } from '../../../types';
import { offset, type Part } from '../../heroes/iconicKit';
import { ashlar, attic, glaze, mezz, piano, quoins, rustic, upper, type Look } from './parts';

/** colours of the plaster, read off "Schwarzenbergplatz 17 Ansicht 1"; the renderer darkens them a little */
export const WALL = '#ebe0cc';
export const TRIM = '#f1e8d7';
export const LINE = '#b9ac95';
export const ROUGH = '#ddd1bc';
export const STONE = '#e2d7c4';
export const DARK = '#cbc0ad';
export const STEEL = '#9aa0a3';
export const SASH = '#64392b';
export const GLASS = '#46545f';
export const K: Look = { wall: WALL, trim: TRIM, line: LINE, sash: SASH, glass: GLASS };

/** heights over the map: foot, meander, mezzanine, first cornice, ledge of the main floor, its windows, second floor, string, second cornice, attic, eaves */
export const H = {
  foot: 0.2, key: 5.02, key1: 5.3, mz: 5.58, mz1: 7.32, c1: 7.82, c1t: 8.42, led: 9.42, pi: 9.62, pi1: 12.12, up: 14.28, up1: 16.42,
  str: 18.42, str1: 18.68, arch: 17.72, c2t: 19.0, at: 18.98, at1: 20.38, tooth: 21.5, block: 21.86, cor: 22.42, top: 23.12, rim: 23.62,
};

export const CORNER = { x: 274.1, z: 550.5, r: 2.93, mid: (-133.7 * Math.PI) / 180, half: 1.157 };
const arcPoint = (t: number): Pt2 => { const a = CORNER.mid + t * CORNER.half; return [CORNER.x + Math.sin(a) * CORNER.r, CORNER.z + Math.cos(a) * CORNER.r]; };
/** street fronts, left to right seen from outside: south setback, main front with its returns, north setback, side to the Ring, round corner, side street */
export const P = {
  S0: [311.45, 570.83] as Pt2, S1: [309.1, 564.67] as Pt2, F0: [312.72, 563.29] as Pt2, F1: [305.08, 543.02] as Pt2, N1: [301.42, 544.44] as Pt2,
  A: [299.15, 538.29] as Pt2, B: [292.33, 540.84] as Pt2, B1: [292.4, 541.15] as Pt2, Q: arcPoint(-1), R: arcPoint(1), S: [265.85, 567.4] as Pt2, T: [263.66, 574.02] as Pt2,
};
export const ARC: Pt2[] = Array.from({ length: 13 }, (_, i) => arcPoint(-1 + i / 6));
/** the whole street line */
export const LINE_ALL: Pt2[] = [P.S0, P.S1, P.F0, P.F1, P.N1, P.A, P.B, P.B1, ...ARC, P.T];
export const LONG = Math.hypot(P.F1[0] - P.F0[0], P.F1[1] - P.F0[1]);

/** a plain stretch from the mezzanine to the frieze: windows of four floors at xs, corner stones at its ends */
export interface Strip { xs: number[]; kind: (i: number) => 0 | 1 | 2; w?: number; left?: boolean; right?: boolean; hood?: boolean; rough?: boolean; top?: number }
export function strip(p: Part, l: number, o: Strip): void {
  const { xs, w = 1.32 } = o;
  const wins = (lo: number, hi: number, k = w): Array<{ x: number; w: number; lo: number; hi: number }> => xs.map((x) => ({ x, w: k, lo, hi }));
  const aw = w * 0.86;
  const [m, a, b, c] = [wins(H.mz, H.mz1, w * 0.98), wins(H.pi, H.pi1), wins(H.up, H.up1), wins(H.at, H.at1, aw)];
  p.wall(WALL, 0, l, H.key - 0.1, H.c1 + 0.3, m, 0, 0.3);
  p.wall(WALL, 0, l, H.c1 + 0.3, 13.2, a, 0, 0.3);
  p.wall(WALL, 0, l, 13.2, 17.4, b, 0, 0.3);
  p.wall(WALL, 0, l, 17.4, H.tooth, c, 0, 0.3);
  for (const [i, x] of xs.entries()) {
    glaze(p, K, x, w * 0.98, H.mz, H.mz1, -0.24, 2, i);
    glaze(p, K, x, w, H.pi, H.pi1, -0.24, 2, i + 2);
    glaze(p, K, x, w, H.up, H.up1, -0.24, 2, i + 4);
    glaze(p, K, x, aw, H.at, H.at1, -0.24, 2, i + 1);
    mezz(p, TRIM, x, w * 0.98, H.mz, H.mz1, 0.44);
    piano(p, TRIM, x, w, H.pi, H.pi1, o.kind(i));
    upper(p, TRIM, x, w, H.up, H.up1, o.hood ?? true);
    attic(p, TRIM, x, aw, H.at, H.at1);
    // panel under the window of the main floor
    for (const s of [-1, 1]) p.box(WALL, x + s * (w / 2 + 0.24) - 0.12, x + s * (w / 2 + 0.24) + 0.12, H.c1t, H.led, 0, 0.05);
  }
  rustic(p, WALL, 0, l, H.key1 + 0.02, H.c1 - 0.02, 0, m.map((q) => ({ ...q, w: q.w + 0.72, lo: q.lo - 0.14, hi: q.hi + 0.46 })), { h: 0.41, rough: o.rough ? ROUGH : undefined });
  const [ql, qr] = [o.left ? 0.95 : 0, o.right ? 0.95 : 0];
  const wide = (q: typeof a, d: number, up: number, down = 0): typeof a => q.map((e) => ({ ...e, w: e.w + d, hi: e.hi + up, lo: e.lo - down }));
  ashlar(p, LINE, ql, l - qr, H.led + 0.12, 13.9, 0, wide(a, 0.5, 1.75));
  ashlar(p, LINE, ql, l - qr, 13.9, H.str, 0, wide(b, 0.2, 0.9, 0.5));
  ashlar(p, LINE, ql, l - qr, H.str1, H.tooth - 0.1, 0, wide(c, 0.2, 0.6));
  if (o.left) { quoins(p, WALL, 0, 1, H.led + 0.1, H.str - 0.02); quoins(p, WALL, 0, 1, H.str1, H.tooth - 0.12); }
  if (o.right) { quoins(p, WALL, l, -1, H.led + 0.1, H.str - 0.02); quoins(p, WALL, l, -1, H.str1, H.tooth - 0.12); }
}
/** line shifted out of the wall, for things that hang from a cornice */
export const out = (path: Pt2[], d: number): Pt2[] => offset(path, d, false);
