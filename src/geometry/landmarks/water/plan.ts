import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';

/**
 * What water/bake takes from the city's survey (multi-purpose map, ground model, laser scan; data.wien.gv.at, CC BY 4.0) for the
 * land below the streets at the Donaukanal and the Wien. Heights are those of the model on a level street (y 0.2); numbers are
 * centimetres, each the difference to the one before it.
 */
export interface Plan {
  /** middle of the river, about every 25 m, downstream */
  axis: Pt2[];
  /** for each of them, the nearest points where the bank meets the street */
  edge: Pt2[][];
  /** height of the water there */
  level: number[];
  /** ring and holes: x, z */
  water: number[][][];
  /** 0 asphalt path, 1 paving, 2 green; ring and holes: x, z, y */
  floors: Array<[number, ...number[][]]>;
  /** height of the tread, then its outline */
  steps: number[][];
  /** s to the street, r high, l low; height; outline with the top edge; the foot's heights */
  walls: Array<[string, number, number[], number[]]>;
  /** 1 on the map's side; depth below; where a railing stands: x, z, street */
  rails: Array<[number, number, number[]]>;
  /** ground between the bank and the outer edge beyond the map: ring and holes, x, z, y */
  cap: number[][][];
  /** that edge, from the map's outline and back to it, for scripts/ramps.py: x, z, upper edge, ledge of the base */
  outer: number[][];
  /** where the river itself is cut: x, z, surface, ground or bed below it */
  ends: number[][];
  /** where the cut meets the street: x, z, upper edge */
  face: number[][];
  boats: Array<[number[], number]>;
  decks: Deck[];
  /** outline of all that lies below the street */
  region: number[];
}
export interface Deck {
  id: string;
  /** middle, direction of the crossing away from the city, height as a polynomial of both directions in units of 30 m */
  o: Pt2;
  u: Pt2;
  co: number[];
  ring: number[];
  /** layer of the map, what lies below, outline */
  parts: Array<[string, number, number[]]>;
  piers: number[][];
}
/** JSON types tuples as plain arrays */
export const plan = (json: unknown): Plan => json as Plan;

const undo = (v: number[], k: number): number[] => {
  const out = new Array<number>(v.length);
  const at = [0, 0, 0, 0];
  for (let i = 0; i < v.length; i++) out[i] = (at[i % k] += v[i]) / 100;
  return out;
};
export const flat2 = (v: number[]): Pt2[] => {
  const q = undo(v, 2);
  return Array.from({ length: q.length / 2 }, (_, i): Pt2 => [q[i * 2], q[i * 2 + 1]]);
};
/** as [x, y, z] */
export const flat3 = (v: number[]): V3[] => {
  const q = undo(v, 3);
  return Array.from({ length: q.length / 3 }, (_, i): V3 => [q[i * 3], q[i * 3 + 2], q[i * 3 + 1]]);
};
export const flat4 = (v: number[]): Array<[number, number, number, number]> => {
  const q = undo(v, 4);
  return Array.from({ length: q.length / 4 }, (_, i): [number, number, number, number] => [q[i * 4], q[i * 4 + 1], q[i * 4 + 2], q[i * 4 + 3]]);
};
export const row = (v: number[]): number[] => undo(v, 1);

export const noise = (a: number, b = 0): number => {
  const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return k - Math.floor(k);
};
export const within = (x: number, z: number, r: Pt2[]): boolean => {
  let inside = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [a, b] = [r[i], r[j]];
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
};

/** twice the area, above 0 if x turns to z */
export const turned = (r: Pt2[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
/** ring moved by d: offset() of the kit, for files that must not load the kit */
export const moved = (r: Pt2[], d: number, least = 0.3): Pt2[] => {
  const n = r.length;
  const side = (i: number): Pt2 => {
    const [a, b] = [r[(i + n) % n], r[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  };
  return r.map(([x, z], i) => {
    const [e, f] = [side(i - 1), side(i)];
    const k = Math.max(least, (1 + e[0] * f[0] + e[1] * f[1]) / 2) * 2;
    return [x + ((e[0] + f[0]) * d) / k, z + ((e[1] + f[1]) * d) / k];
  });
};

/** Five-centimetre overhang. moved() follows the left normal, outward
 * for clockwise rings. The mitre limit matches the cut stone corners. */
export function copingRing(r: V3[]): V3[] {
  const points: Pt2[] = r.map(([x, , z]) => [x, z]);
  return moved(points, turned(points) > 0 ? -0.05 : 0.05, 0.25).map(([x, z], i) => [x, r[i][1], z]);
}

/** place along the river: number of the point on the axis and the way to the next */
export function along(axis: Pt2[], x: number, z: number): number {
  let [best, at] = [Infinity, 0];
  for (let i = 0; i + 1 < axis.length; i++) {
    const [a, b] = [axis[i], axis[i + 1]];
    const [u, v] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v)));
    const d = (x - a[0] - u * t) ** 2 + (z - a[1] - v * t) ** 2;
    if (d < best) [best, at] = [d, i + t];
  }
  return at;
}
export const between = (v: number[], at: number): number => {
  const i = Math.min(v.length - 2, Math.floor(at));
  return v[i] + (v[i + 1] - v[i]) * (at - i);
};
export const waterAt = (p: Pick<Plan, 'axis' | 'level'>) => (x: number, z: number): number => between(p.level, along(p.axis, x, z));
export const deckAt = (d: Deck) => (x: number, z: number): number => {
  const [a, b] = [((x - d.o[0]) * d.u[0] + (z - d.o[1]) * d.u[1]) / 30, ((x - d.o[0]) * -d.u[1] + (z - d.o[1]) * d.u[0]) / 30];
  const c = d.co;
  return c[0] + c[1] * a + c[2] * a * a + c[3] * a ** 3 + c[4] * b + c[5] * a * b + c[6] * b * b;
};
/** a ring cut into strips `w` wide across the crossing */
export function slices(o: Pt2[], d: Deck, w: number): Pt2[][] {
  const t = ([x, z]: Pt2) => (x - d.o[0]) * d.u[0] + (z - d.o[1]) * d.u[1];
  const [a, b] = [Math.min(...o.map(t)), Math.max(...o.map(t))];
  const half = (r: Pt2[], at: number, s: number): Pt2[] => r.flatMap((p, i) => {
    const q = r[(i + 1) % r.length];
    const [u, v] = [(t(p) - at) * s, (t(q) - at) * s];
    const cut: Pt2[] = u > 0 !== v > 0 && Math.abs(u - v) > 1e-9 ? [[p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]] : [];
    return u >= 0 ? [p, ...cut] : cut;
  });
  const out: Pt2[][] = [];
  for (let at = Math.floor(a / w) * w; at < b; at += w) {
    const r = half(half(o, at, 1), at + w, -1);
    if (r.length > 2) out.push(r);
  }
  return out;
}
