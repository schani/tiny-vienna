import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { HALL, meadow, NOTCH, RIM } from './plan';

/** Forms of the pit, the hall and the stairs, for the model and level.ts; nothing here draws. */

export const N = RIM.length;
/** floor of the hall and of its raised platform, below the street */
export const TRACK = -5.4, PLATFORM = -5.3;
/** underside of the street deck, of its beams, of the hung ceiling */
export const DECK = -0.8, BEAM = -1.38, CEILING = -2.15;
export const at = (i: number): Pt2 => RIM[((i % N) + N) % N];
/** unit normal at a point of the rim, away from the pit */
export const NORMAL: Pt2[] = RIM.map((_, i) => { const [a, b] = [at(i - 1), at(i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
/** point `d` beyond point i of the rim, i may lie between two of them */
export const out = (i: number, d: number): Pt2 => {
  const k = Math.floor(i), t = i - k;
  const v = (j: number): Pt2 => { const m = ((j % N) + N) % N; return [RIM[m][0] + NORMAL[m][0] * d, RIM[m][1] + NORMAL[m][1] * d]; };
  if (!t) return v(k);
  const [a, b] = [v(k), v(k + 1)];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};
/** the north-east bend, where the hall is shut off by ribbed panels */
export const shut = (i: number) => { const [x, z] = at(i); return x > -611.5 && z < -896.5; };
export const inside = (r: Pt2[], x: number, z: number) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };

/** height of the grass at its edge */
export const grassTop = (i: number) => { const [x, z] = out(i, -0.3); return meadow(x, z); };
/** top of the parapet between hall and meadow, never lower than the grass behind it */
export const parapet = (i: number) => Math.max(-4.35, grassTop(i) + 0.14);
/** the meadow is drawn from the rim, t = 0, in towards a line along the middle, t = 1 */
export const TURF = [0, 0.03, 0.1, 0.2, 0.32, 0.45, 0.58, 0.72, 0.86, 1];
const [A, B]: Pt2[] = [[-631, -877.2], [-613.7, -888.8]];
const L2 = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2;
export const turf = (i: number, t: number): V3 => {
  const [x, z] = out(i, 0.12);
  const s = Math.max(0, Math.min(1, ((x - A[0]) * (B[0] - A[0]) + (z - A[1]) * (B[1] - A[1])) / L2));
  const [u, w] = [x + (A[0] + (B[0] - A[0]) * s - x) * t, z + (A[1] + (B[1] - A[1]) * s - z) * t];
  return [u, meadow(u, w), w];
};
/** bed beyond the rim, level with the street, and its middle */
export const BED: Pt2[] = [...RIM.filter(([x, z]) => x > -602.6 && x < -597.3 && z < -898.6).sort((a, b) => a[0] - b[0]), ...NOTCH.slice(1, -1)];
export const BED_MID: Pt2 = [NOTCH.reduce((s, q) => s + q[0], 0) / NOTCH.length, NOTCH.reduce((s, q) => s + q[1], 0) / NOTCH.length];
/** number of columns round the pit */
export const FRAMES = 31;

/** Stairs and escalators from the street to the hall, each under a glass house. */
export interface Stair {
  /** ends of the open edge at street level, the way down to the left of a towards b seen on the map */
  a: Pt2;
  b: Pt2;
  /** length of the opening in the street */
  len: number;
  /** beyond the street: a subway leads from its foot to the hall */
  lone?: boolean;
  posters: string[];
}
export const IN_HALL: Stair[] = [
  { a: [-622.4, -843.2], b: [-625.9, -848.4], len: 11.45, posters: ['#1d3f86', '#c8102e'] },
  { a: [-587.8, -873.1], b: [-586.0, -870.5], len: 6.5, posters: ['#e8b321', '#3f7d4e'] },
  { a: [-573.2, -876.8], b: [-578.4, -873.2], len: 8.4, posters: ['#3f7d4e', '#c8102e'] },
];
export const LONE: Stair[] = [
  { a: [-570.3, -852.5], b: [-566.7, -847.3], len: 9.1, lone: true, posters: ['#c8102e', '#1d3f86'] },
  { a: [-557.3, -895.5], b: [-551.9, -899.1], len: 7.95, lone: true, posters: ['#e8b321', '#1d3f86'] },
  { a: [-532.5, -870.8], b: [-537.8, -867.1], len: 7.95, lone: true, posters: ['#3f7d4e', '#e8b321'] },
];
export const STREET = 0.33;
/** from the edge of the street to the foot of the stairs, landing before the first step, number of steps */
export const TOTAL = 10.9, TOP = 0.95, STEPS = 33;
/** low end beyond the foot of a lone stair, before its subway */
export const PASSAGE = 3.4;
/** where the low ceiling over the foot of the stairs begins */
export const LINTEL = TOTAL - 1.6;
const SLOPE = (STREET - PLATFORM) / (TOTAL - TOP - 0.25);
/** a tread's depth and height */
export const TREAD: Pt2 = [(TOTAL - 0.25 - TOP) / STEPS, (STREET - PLATFORM) / STEPS];
/** x along the open edge from a, z the way down */
export const corner = (s: Stair, x: number, z: number): Pt2 => { const l = Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]); const [u, w] = [(s.b[0] - s.a[0]) / l, (s.b[1] - s.a[1]) / l]; return [s.a[0] + u * x - w * z, s.a[1] + w * x + u * z]; };
export const wide = (s: Stair) => Math.hypot(s.b[0] - s.a[0], s.b[1] - s.a[1]);
/** line over the noses of the steps */
export const yAt = (z: number) => (z < TOP ? STREET : z > TOTAL - 0.25 ? PLATFORM : STREET - (z - TOP) * SLOPE);
/** escalators across the width w, and the stairs between or beside them; a narrow opening has only one escalator */
export const lanesOf = (w: number): { moving: Pt2[]; steps: Pt2 } => {
  const E = 1.42;
  const moving: Pt2[] = w > 4 ? [[0.12, 0.12 + E], [w - 0.12 - E, w - 0.12]] : [[0.1, 0.1 + E]];
  return { moving, steps: [moving[0][1], w > 4 ? moving[1][0] : w - 0.04] };
};
const box = (s: Stair, x0: number, x1: number, z0: number, z1: number): Pt2[] => [corner(s, x0, z0), corner(s, x1, z0), corner(s, x1, z1), corner(s, x0, z1)];
/** gap the stairs need in the hall's ceiling */
export const holeOf = (s: Stair): Pt2[] => box(s, 0, wide(s), 0, LINTEL);
/** ground they stand on, with a margin */
export const DOWN = (s: Stair, m: number): Pt2[] => box(s, -m, wide(s) + m, -m, TOTAL + 1 + m);
export const opening = (s: Stair): Pt2[] => box(s, 0, wide(s), 0, s.len);

/**
 * Subways from the stairs across the street to the hall. ASSUMED: that the stairs are joined to the hall is known, but no plan of the real passages was
 * at hand; course, width and fittings are made up, the shortest way that keeps clear of the other shafts. They run under the closed street, without cuts.
 */
export interface Subway {
  /** floor; `open` lists its sides without a wall, i for the one from point i to the next */
  ring: Pt2[];
  open: number[];
  /** gap in the wall of the hall */
  door: [Pt2, Pt2];
  /** middle line from the hall to the stairs */
  line: Pt2[];
}
const HALF_WAY = 2.2;
const plus = (p: Pt2, d: Pt2, l: number): Pt2 => [p[0] + d[0] * l, p[1] + d[1] * l];
const towards = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
/** the hall's long wall along the Ringstrasse, and the short one behind the stairs at its corner */
const wallNear = (x: number, z: number) => HALL.map((a, i): [Pt2, Pt2, number] => { const b = HALL[(i + 1) % HALL.length]; return [a, b, Math.abs((x - a[0]) * towards(a, b)[1] - (z - a[1]) * towards(a, b)[0]) + (Math.hypot(a[0] - b[0], a[1] - b[1]) < 12 ? 99 : 0)]; }).sort((p, q) => p[2] - q[2])[0];
export const SUBWAYS: Subway[] = (() => {
  const E = TOTAL + PASSAGE;
  // straight from the side of the first stair's foot to the long wall
  const s = LONE[0], w = wide(s), z = E + 0.2 + HALF_WAY;
  const [a, b] = wallNear(-600, -856.1);
  const meet = (p: Pt2): Pt2 => { const [d, u] = [towards(corner(s, 1, 0), corner(s, 0, 0)), towards(a, b)]; return plus(p, d, ((a[0] - p[0]) * u[1] - (a[1] - p[1]) * u[0]) / (d[0] * u[1] - d[1] * u[0])); };
  const [near, far] = [meet(corner(s, 0, z - HALF_WAY)), meet(corner(s, 0, z + HALF_WAY))];
  const west: Subway = {
    ring: [corner(s, 0, E), corner(s, w, E), corner(s, w, z + HALF_WAY), far, near, corner(s, 0, z - HALF_WAY)], open: [0, 3], door: [near, far],
    line: [[(near[0] + far[0]) / 2, (near[1] + far[1]) / 2], corner(s, w / 2, z), corner(s, w / 2, E)],
  };
  // the other two come down towards each other: a lobby between their feet, then one way round the shaft
  const [s1, s2] = [LONE[1], LONE[2]];
  const [a1, b1, a2, b2] = [corner(s1, 0, E), corner(s1, wide(s1), E), corner(s2, 0, E), corner(s2, wide(s2), E)];
  const [c, d] = wallNear(-580.7, -890.3);
  const hall = plus(c, towards(c, d), 16), [wx, wz] = towards(c, d), [ex, ez] = towards(a1, b2);
  const m: Pt2 = [(a1[0] + b2[0]) / 2, (a1[1] + b2[1]) / 2];
  const way: Pt2[] = [m, plus(m, [-ez * -1, ex * -1], -3.5), plus(hall, [-wz, wx], 5), hall];
  const dir = way.slice(1).map((q, i) => towards(way[i], q));
  /** beside the way at its point i, mitred where it bends */
  const side = (i: number, k: number): Pt2 => { const [p, q] = [dir[Math.max(0, i - 1)], dir[Math.min(dir.length - 1, i)]]; const f = (k * HALF_WAY) / (1 + p[0] * q[0] + p[1] * q[1]); return [way[i][0] - (p[1] + q[1]) * f, way[i][1] + (p[0] + q[0]) * f]; };
  // the side that begins nearer to the second stair comes first
  const k = Math.hypot(side(0, 1)[0] - b2[0], side(0, 1)[1] - b2[1]) < Math.hypot(side(0, -1)[0] - b2[0], side(0, -1)[1] - b2[1]) ? 1 : -1;
  const [one, two] = [way.map((_, i) => side(i, k)), way.map((_, i) => side(i, -k)).reverse()];
  const east: Subway = { ring: [a1, b1, a2, b2, ...one, ...two], open: [0, 2, 7], door: [one[3], two[0]], line: [...way].reverse() };
  return [west, east];
})();
/** walls of the hall between the gaps, each with a number for what hangs on it */
export const HALL_WALLS: Array<[Pt2, Pt2, number]> = HALL.flatMap((a, i): Array<[Pt2, Pt2, number]> => {
  const b = HALL[(i + 1) % HALL.length], u = towards(a, b), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t = (p: Pt2) => (p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1];
  const door = SUBWAYS.map((s) => s.door).find((d) => d.every((p) => t(p) > 0 && t(p) < l && Math.abs((p[0] - a[0]) * u[1] - (p[1] - a[1]) * u[0]) < 0.05));
  if (!door) return [[a, b, i]];
  const [p, q] = t(door[0]) < t(door[1]) ? door : [door[1], door[0]];
  return [[a, p, i], [q, b, i + 4]];
});

/** free floor of the hall, away from walls and stairs */
export const clear = (x: number, z: number, r: number) => [[r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => inside(HALL, x + a, z + b) && IN_HALL.every((s) => !inside(DOWN(s, 0.5), x + a, z + b)));
/** round pillars along the platform's edge and deeper in, none before a subway */
export const pillars = (): Pt2[] => [8.9, 15.2].flatMap((d) => Array.from({ length: Math.ceil(N / 6.2) }, (_, k) => out(k * 6.2, d)).filter(([x, z]) => clear(x, z, 0.8) && SUBWAYS.every(({ line: [q] }) => Math.hypot(x - q[0], z - q[1]) > 3)));
/** signs of the stops round the rim; three points on from each a bench or a waste bin, where there is room */
export const STOPS = 12, BESIDE = 8.05;
export const stopAt = (k: number) => (k + 0.4) * (N / STOPS);
export const beside = (k: number): 'bench' | 'bin' | undefined => (clear(...out(stopAt(k) + 3, BESIDE), 0.4) ? (k % 3 ? 'bin' : 'bench') : undefined);
/** the two trams waiting in the loop: rim point of the head; their bodies' lengths, each with the gap before it */
export const TRAMS: Array<[head: number, line: string]> = [[118, '40'], [38, '42']];
export const CARS: Pt2[] = [[6.6, 0], [6.2, 0], [6.6, 0], [6.8, 0.7], [6.6, 0]];
/** rear and front of each body on the curve, half a body wide */
export const HALF = 1.1;
export const bodies = (head: number): Array<[Pt2, Pt2]> => {
  const on = (s: number): Pt2 => out(s, 4.17);
  // walks back along the rails until the joint is `far` away in a straight line
  const back = (s: number, far: number) => { const a = on(s); let t = s; for (let b = a; Math.hypot(b[0] - a[0], b[1] - a[1]) < far; b = on(t)) t -= 0.02; return t; };
  let s = head;
  return CARS.map(([len, gap]) => { const f = back(s, gap); s = back(f, len); return [on(s), on(f)]; });
};
