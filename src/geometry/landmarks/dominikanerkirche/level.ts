import type { Pt2 } from '../../../types';
import info from '../dominikanerkirche.json';
import { CUT, Faces, walls, type Block } from '../schottentor/faces';
import type { LevelKind } from '../schottentor/level';
import { BED, drive, garden, GARDEN_CAP, gardenSteps, lower, northStairs, northTop, SHELF_Y, southStairs, southTop, tiles, type Tread, upper, walk, yard } from './terrace';
import { BED_STAIRS, BED_YARD, GARDEN, LAWN, NORTH, PATH, PROMENADE, RAMP, SHELF, SHELF_WALL, SOUTH, STRIP, WALK, YARD, YARD_WALL } from './terracePlan';

/**
 * What one can stand on behind the choir: promenade, both flights of steps, pavement below the walls, and the priory's garden and yard, which their walls keep closed.
 * Made like the level of the Mölkerbastei; heights are those of the model, to which the app adds the lift of the landmark.
 */
const KINDS: LevelKind[] = ['ramp', 'bastion', 'lawn', 'stairs'];
const [WAY, BASTION, GREEN, STAIRS] = KINDS.map((_, i) => i);
/** how much higher than the feet a surface may lie that is still stepped on */
const STEP = 0.6;
/** fronts of priory and sacristy towards this ground */
const FRONT: Pt2[] = [[680.67, -224.85], [688.18, -237.34], [703.63, -256.97], [704.47, -256.31], [708.06, -260.59], [708.14, -261.61], [701.58, -267.14], [700.62, -267.08], [698.68, -265.5], [694.57, -268.06], [697.78, -272.53], [703.02, -272.86], [707.01, -277.43], [706.66, -282.94], [709.88, -287.01]];

function build(): Faces {
  const cut = info.cuts[0] as Pt2[];
  const [xs, zs] = [cut.map((q) => q[0]), cut.map((q) => q[1])];
  const f = new Faces(2 * Math.floor(Math.min(...xs) / 2) - 2, 2 * Math.floor(Math.min(...zs) / 2) - 2, Math.max(...xs) + 2, Math.max(...zs) + 2);
  f.later(cut, () => f.flat(CUT, cut, 0));
  const paved = (kind: number, rings: Pt2[][], h: (x: number, z: number) => number) => { for (const r of rings) f.later(r, (box) => f.list(kind, tiles([r], h, box)), true); };
  paved(BASTION, [...PROMENADE, ...STRIP], upper);
  paved(BASTION, WALK, lower);
  paved(WAY, RAMP, drive);
  paved(BASTION, YARD, yard);
  paved(GREEN, BED_YARD, (x, z) => yard(x, z) + 0.05);
  paved(GREEN, BED_STAIRS, () => BED);
  paved(GREEN, SHELF, () => SHELF_Y);
  paved(GREEN, [...LAWN, ...PATH], garden);
  const steps = (list: Tread[]) => f.later(list.flatMap((t) => t.ring), () => { for (const { ring: [a, b, c, d], y } of list) f.quad(STAIRS, [a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]]); });
  steps(southStairs());
  steps(northStairs());
  steps(gardenSteps());
  return f;
}

let faces: Faces | undefined;
/** Surface at (x, z): the highest that is at most a step above `from`, the feet of whoever walks; without `from` the topmost. Undefined outside the opening. */
export function level(x: number, z: number, from?: number): { y: number; kind: LevelKind } | undefined {
  const f = (faces ??= build());
  if (!f.find(x, z, from === undefined ? Infinity : from + STEP) || !f.inside) return undefined;
  return { y: f.y, kind: KINDS[f.kind] };
}

/** wall along a line whose top rises and falls, two metres at a time */
function long(line: Pt2[], out: number, foot: (x: number, z: number) => number, top: (t: number) => number): Block[] {
  const w = walk(line);
  return line.slice(1).flatMap((_, i) => {
    const [a, l] = [w.s[i], w.s[i + 1] - w.s[i]];
    const n = Math.max(1, Math.ceil(l / 2));
    return Array.from({ length: n }, (_, k): Block => {
      const [s, t] = [a + (l * k) / n, a + (l * (k + 1)) / n - 1e-4];
      const [p, q] = [w.at(s, out), w.at(t, out)];
      return [...p, ...q, Math.min(foot(...p), foot(...q)) - 0.3, Math.max(top(s), top(t))];
    });
  });
}
function made(): Block[] {
  const [st, nt] = [southTop(), northTop()];
  const gate = YARD_WALL.findIndex((q) => q[0] === 698.08);
  return [
    ...[0.1, -0.25].flatMap((d) => [...long(SOUTH, d, lower, (t) => st(t) + 0.88), ...long(NORTH, d, lower, (t) => nt(t) + 0.88)]),
    ...[0, -0.45].flatMap((d) => long(GARDEN, d, (x, z) => upper(x, z), () => GARDEN_CAP + 0.9)),
    ...walls(YARD_WALL.slice(0, gate + 1), -1.7, 2.5), ...walls(YARD_WALL.slice(gate), 0, 2.5),
    ...walls([[691.2, -236.35], [687.14, -229.97], [686.42, -228.83], [687.5, -224.56], [690.93, -222.22], [693.69, -225.68]], -3.3, 1.3),
    ...walls([...SHELF_WALL, [709.86, -247.5]], 0.3, SHELF_Y + 1.15),
    ...walls(FRONT, -3, 12),
  ];
}
/** Retaining walls with their railings, walls and gate of the priory, house fronts, in the heights of level(). */
export const blocks: Block[] = made();
