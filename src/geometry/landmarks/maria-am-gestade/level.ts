import { FLOOR, LOWER, RIM, RISE, TREAD, YARD as PORCH, nose, porchAt } from './westPlan';
import { groundHeight, landmarkLift } from '../../terrain';
import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import info from '../maria-am-gestade.json';
import { CUT, Faces, walls, type Block } from '../schottentor/faces';
import type { LevelKind } from '../schottentor/level';
import { along, BROAD, DROP, FOOT, L0, L1, LEAD, M0, M1, mix, PAVED, REST, sloping, street, TERRACE, WALL_TOP, YARD } from './stiege';

/**
 * What one can stand on on the long stairs of Maria am Gestade, in the heights of the model; made like the one of the Mölkerbastei. The model is one rigid
 * piece: the app adds the lift of the landmark to all of it.
 */
const KINDS: LevelKind[] = ['stairs', 'deck', 'stairs'];
const [STAIRS, DECK, PORTAL] = [0, 1, 2];
/** how much higher than the feet a surface may lie that is still stepped on */
const STEP = 0.6;

function build(): Faces {
  const cut = info.cuts[0] as Pt2[];
  const extent = [...cut, ...porchBounds];
  const [xs, zs] = [extent.map((p) => p[0]), extent.map((p) => p[1])];
  const f = new Faces(Math.min(...xs) - 2, Math.min(...zs) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2);
  const at = ([x, z]: Pt2, y: number): V3 => [x, y, z];
  /** surface between two lines, eight pieces wide */
  const strip = (kind: number, a: (t: number) => Pt2, b: (t: number) => Pt2, ya: number, yb: number) => {
    for (let i = 0; i < 8; i++) { const [t, u] = [i / 8, (i + 1) / 8]; f.quad(kind, at(a(t), ya), at(a(u), ya), at(b(u), yb), at(b(t), yb)); }
  };
  f.later(cut, () => {
    f.flat(CUT, cut, 0);
    for (const ring of [PAVED, LEAD, TERRACE]) for (const t of sloping(ring)) f.tri(DECK, ...t);
    for (const [a, b, n, y0, y1] of [[L0, L1, 20, YARD, REST], [M0, M1, 13, REST, FOOT]] as Array<[Pt2[], Pt2[], number, number, number]>) {
      const line = (i: number) => (t: number): Pt2 => mix(along(a, t), along(b, t), i / n);
      for (let i = 0; i < n; i++) { const y = y0 - ((y0 - y1) * (i + 1)) / (n + 1); strip(STAIRS, line(i), line(i + 1), y, y); }
    }
    const l = L1.slice(0, 5);
    strip(DECK, (t) => along(l, t), (t) => along(M0, t), REST, REST);
    f.flat(DECK, [[-6.62, -774.67], [-5.9, -774.05], [-4, -776.5], [-6, -778.45]], REST);
    BROAD.slice(1).forEach((b, i) => { const y = FOOT - i * (DROP + 0.05); strip(STAIRS, (t) => along(BROAD[i], t), (t) => along(b, t), y, y - 0.05); });
  });
  // The portal stands outside the cut of the long flight. Only the
  // treads between the railings override the street and house raster.
  function tread(z0: number, z1: number, w: number, y: number) {
    const ring = [porchAt(-w, z0), porchAt(w, z0), porchAt(w, z1), porchAt(-w, z1)];
    f.flat(CUT, ring, 0);
    f.flat(PORTAL, ring, y + LOWER(y));
  }
  for (let i = 0; i < 8; i++) {
    const z = nose(i);
    tread(i ? nose(i - 1) : -1.2, z, z < 0.5 ? 0.86 + ((z + 0.95) / 1.3) * 0.6 : 2.2 + 0.12 * i, FLOOR - i * RISE);
  }
  tread(nose(7), 2.51, 2.6, PORCH);
  tread(2.51, 2.87, 2.6, PORCH - RISE);
  for (let i = 2; i < 8; i++) tread(2.87 + (i - 2) * TREAD, 2.87 + (i - 1) * TREAD, 2.6, PORCH - i * RISE);
  return f;
}

let faces: Faces | undefined;
/** Surface at (x, z): the highest that is at most a step above `from`, the feet of whoever walks; without `from` the topmost. Undefined outside the opening in the street. */
export function level(x: number, z: number, from?: number): { y: number; kind: LevelKind } | undefined {
  const f = (faces ??= build());
  if (!f.find(x, z, from === undefined ? Infinity : from + STEP) || !f.inside) return undefined;
  // The bottom stones run below the sloping pavement. Enter the
  // flight at the first exposed tread, without dipping under the road.
  if (f.kind === PORTAL && f.y + (landmarkLift('maria-am-gestade') ?? 0) < groundHeight(x, z) + 0.2) return undefined;
  return { y: f.y, kind: KINDS[f.kind] };
}

/** kerb of the flower bed beside the broad steps, higher than these at its upper end */
const BED: Pt2[] = Array.from({ length: 9 }, (_, i) => mix([-20.82, -789.86], [-8.6, -780.22], i / 8));

/** the walls on both sides with the railing of the terrace, and the houses below them */
export const porchBounds = [porchAt(-3.5, -1.4), porchAt(3.5, -1.4), porchAt(3.5, 5), porchAt(-3.5, 5)];
export const blocks: Block[] = [
  ...[-1, 1].flatMap((s) => walls(RIM.map(([x, z]) => porchAt(s * x, z)), -0.64, 2.08)),
  ...walls([porchAt(-0.8, -1.25), porchAt(0.8, -1.25)],0.83,4.1),
  ...[-1, 1].flatMap((s) => walls([porchAt(s * 0.8, -1.25), porchAt(s * 0.8, -0.95), porchAt(s * 1.5, 0.35), porchAt(s * 3.35, 0.35)],-0.64,4.1)),
  ...BED.slice(1).map((b, i): Block => [...BED[i], ...b, -9, street(...b) + 0.05]),
  ...walls([[-7.42, -758.36], [-6.3, -761.1], [-4.8, -764.9], [-4.1, -766.5], [-14.7, -771.88], [-14.42, -771.2]], -8, WALL_TOP),
  ...walls([[-2.2, -769.98], [-6.56, -773.51], [-4.12, -776.5]], -8, YARD + 1.1),
  ...walls([[-14.43, -771.23], [-24.46, -776.28], [-29.6, -778]], -9, 5),
  ...walls([[0.29, -772.73], [-8.76, -780.19], [-7.87, -781.56], [-19.67, -791.1]], -9, 5),
];
