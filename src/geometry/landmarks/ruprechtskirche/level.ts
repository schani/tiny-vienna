import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import info from '../ruprechtskirche.json';
import { CUT, Faces, walls, type Block } from '../schottentor/faces';
import type { LevelKind } from '../schottentor/level';
import { ALL_STEPS, CORNER, COPE, edge, FOOT, LANDING, LOWER, mix, PAVEMENT, pavement, PLATFORM, PORCH, REST, SHELF, SHELF_RING, SIDE, square, topAt, tread, WALLS, YARD, YARD_RING } from './form';

/**
 * What one can stand on round the Ruprechtskirche, on the Ruprechtsstiege and in the yard below, in the heights of the model; made like the one of
 * Maria am Gestade. The model is one rigid piece: the app adds the lift of the landmark to all of it.
 */
const KINDS: LevelKind[] = ['stairs', 'deck'];
const [STAIRS, DECK] = [0, 1];
/** how much higher than the feet a surface may lie that is still stepped on */
const STEP = 0.6;
/** side of the squares in which sloping ground is laid out */
const CELL = 2;

function build(): Faces {
  const cut = info.cuts[0] as Pt2[];
  const [xs, zs] = [cut.map((p) => p[0]), cut.map((p) => p[1])];
  const f = new Faces(Math.min(...xs) - 2, Math.min(...zs) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2);
  const at = ([x, z]: Pt2, y: number): V3 => [x, y, z];
  f.later(cut, () => {
    f.flat(CUT, cut, 0);
    for (const [ring, y] of [[LANDING, REST], [LOWER, FOOT], [CORNER, SIDE], [SHELF_RING, SHELF], [YARD_RING, YARD]] as Array<[Pt2[], number]>) f.flat(DECK, ring, y);
    // sloping ground in small pieces
    const half = (r: Pt2[], axis: 0 | 1, v: number, above: boolean): Pt2[] => r.flatMap((a, i) => {
      const b = r[(i + 1) % r.length];
      const [ia, ib] = [above ? a[axis] >= v : a[axis] <= v, above ? b[axis] >= v : b[axis] <= v];
      const cross = (): Pt2 => mix(a, b, (v - a[axis]) / (b[axis] - a[axis]));
      return ia ? (ib ? [a] : [a, cross()]) : ib ? [cross()] : [];
    });
    for (const [ring, y] of [[PLATFORM, square], [PAVEMENT, pavement]] as Array<[Pt2[], (x: number, z: number) => number]>) {
      const [x0, x1] = [Math.min(...ring.map((p) => p[0])), Math.max(...ring.map((p) => p[0]))];
      const [z0, z1] = [Math.min(...ring.map((p) => p[1])), Math.max(...ring.map((p) => p[1]))];
      for (let x = x0; x < x1; x += CELL) {
        const strip = half(half(ring, 0, x, true), 0, x + CELL, false);
        for (let z = z0; z < z1; z += CELL) {
          const c = half(half(strip, 1, z, true), 1, z + CELL, false);
          for (let i = 1; i + 1 < c.length; i++) f.tri(DECK, at(c[0], y(...c[0])), at(c[i], y(...c[i])), at(c[i + 1], y(...c[i + 1])));
        }
      }
    }
    for (const s of ALL_STEPS) {
      const line = (i: number): [Pt2, Pt2] => { const [a, b] = edge(s, i); return [a, s.lane ? mix(s.lane[0], s.lane[1], i / s.n) : b]; };
      for (let i = 0; i < s.n; i++) { const [[a, b], [c, d]] = [line(i), line(i + 1)]; const y = tread(s, i); f.quad(STAIRS, at(a, y), at(b, y), at(d, y), at(c, y)); }
    }
  });
  return f;
}

let faces: Faces | undefined;
/** Surface at (x, z): the highest that is at most a step above `from`, the feet of whoever walks; without `from` the topmost. Undefined outside the opening in the street. */
export function level(x: number, z: number, from?: number): { y: number; kind: LevelKind } | undefined {
  const f = (faces ??= build());
  if (!f.find(x, z, from === undefined ? Infinity : from + STEP) || !f.inside) return undefined;
  return { y: f.y, kind: KINDS[f.kind] };
}

/** walls with their railings, the closed gate, the porch of the cellar club */
export const blocks: Block[] = [
  ...WALLS.flatMap((w) => { const l = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); const n = typeof w.top === 'number' ? 1 : Math.ceil(l / 2); return Array.from({ length: n }, (_, i): Block => { const [a, b] = [mix(w.a, w.b, i / n), mix(w.a, w.b, (i + 1) / n)]; return [a[0], a[1], b[0], b[1], w.foot, Math.max(topAt(w, (l * i) / n), topAt(w, (l * (i + 1)) / n)) + (w.rail ?? 0)]; }); }),
  ...walls([[320.4, -678.4], [319.2, -676.6]], 0, COPE),
  ...walls([PORCH.a, PORCH.b, [345.6, -668.8]], YARD, YARD + PORCH.h),
];
