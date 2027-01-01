import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import type { Coat, Surface } from './coat';
import { triangles } from './floor';
import { flat2, flat3, flat4, noise, row, waterAt, type Plan } from './plan';

export interface Look {
  /** what the survey's asphalt path (0), paving (1) and green (2) are covered with, by their height */
  floor: (kind: number, y: number) => Surface;
  /** ground above the vaults, beside the street */
  cap: Mat;
  skirt: Mat;
  step: Mat;
  /** face of a wall by its kind and height, its coping */
  wall: (kind: string, high: number, x: number, z: number, foot: number) => Mat;
  coping: Mat;
  /** Let the inner edge of the concrete apron meet the low bed. */
  apron?: (ring: V3[]) => void;
  /** height of a floor's corner where the scan is wrong */
  mend?: (x: number, z: number, y: number) => number;
}

/** ground of the quays, stairs and walls, as surveyed */
export function banks(p: Part, coat: Coat, plan: Plan, look: Look, skip: (x: number, z: number, kind: string, low?: number) => boolean = () => false, foot?: (x: number, z: number, y: number) => number | undefined) {
  const level = waterAt(plan);
  const floors = plan.floors.map(([kind, ...rings]) => ({ kind, rs: (rings as number[][]).map((r) => flat3(r).map(([x, y, z]): V3 => [x, look.mend?.(x, z, y) ?? y, z])) })).filter(({ rs: [r] }) => {
    const [cx, cz] = [0, 2].map((k) => r.reduce((s, q) => s + q[k] / r.length, 0));
    return !skip(cx, cz, 'f', Math.min(...r.map((q) => q[1])));
  });
  if (look.apron) for (const { kind, rs } of floors) if (kind === 1) rs.forEach(look.apron);
  // where two of them meet at one height there is no wall below: its upper edge would shine through as a dotted line
  const met = new Map<string, number>();
  const edge = (a: V3, b: V3) => [a, b].map((q) => q.map((c) => Math.round(c * 100)).join()).sort().join(' ');
  for (const { rs } of floors) for (const r of rs.map(finer)) r.forEach((a, i) => { const k = edge(a, r[(i + 1) % r.length]); met.set(k, (met.get(k) ?? 0) + 1); });
  for (const { kind, rs } of floors) {
    const s = look.floor(kind, rs[0].reduce((m, q) => m + q[1] / rs[0].length, 0));
    sloped(coat, rs, s, SPAN);
    for (const r of rs) coat.edge(s, finer(r));
    // every edge goes down below the water: a quay wall, or hidden
    const low = ([x, y, z]: V3) => foot?.(x, z, y) ?? Math.min(level(x, z) - 0.5, y - 0.3);
    rs.map(finer).forEach((r, i) => skirt(p, r, low, look.skirt, i > 0, (a, b) => met.get(edge(a, b))! > 1, level));
  }
  for (const rings of plan.cap) {
    const rs = rings.map(flat3);
    sloped(coat, rs, 'granite', SPAN);
    for (const r of rs) coat.edge('granite', finer(r));
    rs.map(finer).forEach((r, i) => skirt(p, r, ([, y]) => y - 4, look.cap, i > 0));
  }
  // where the street is cut open: its earth is held by a wall even where the map has none
  for (const line of plan.face) {
    const r = flat3(line);
    for (let i = 0; i + 1 < r.length; i++) {
      const [a, b] = [r[i], r[i + 1]];
      if (skip((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, 'face')) continue;
      const low = foot?.(a[0], a[2], a[1] - 2) ?? Math.min(level(a[0], a[2]) - 0.5, a[1] - 0.5);
      p.quad(look.wall('s', 6, a[0], a[2], low), [a[0], low, a[2]], [b[0], low, b[2]], b, a);
      p.quad(look.wall('s', 6, a[0], a[2], low), [b[0], low, b[2]], [a[0], low, a[2]], a, b);
    }
  }
  for (const line of plan.ends) cut(p, flat4(line));
  // stairs are solid down to the lowest step near by
  const flight = plan.steps.map((s): V3 => { const o = flat2(s.slice(1)); return [o.reduce((a, q) => a + q[0] / o.length, 0), s[0] / 100, o.reduce((a, q) => a + q[1] / o.length, 0)]; });
  plan.steps.forEach((s, i) => {
    const [x, y, z] = flight[i];
    const o = flat2(s.slice(1));
    if (skip(x, z, 't', y)) return;
    const low = flight.reduce((m, q) => (q[1] < m && Math.abs(q[0] - x) + Math.abs(q[2] - z) < 9 ? q[1] : m), y);
    p.volume(o, foot?.(x, z, y) ?? low - 0.45, y, look.step, look.step);
  });
  for (const [kind, high, ring, foot] of plan.walls) {
    const r = flat3(ring);
    if (skip(r[0][0], r[0][2], kind)) continue;
    const low = row(foot);
    wall(p, r, low, look.wall(kind, high, r[0][0], r[0][2], low[0]), look.coping, kind === 'l' ? 0.1 : 0.2, level);
  }
}

/** The river as it is cut at the edge of the map: water over its bed, and the ground below both in the base's own colour (ground.ts). */
function cut(p: Part, rows: Array<[x: number, z: number, top: number, below: number]>) {
  const [a, b] = [rows[0], rows[rows.length - 1]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  // a finger's breadth in front of the base; the rows run against the clock seen from above, or with it
  const face = (m: Mat, k: number, i: number, high: (r: typeof a) => number, low: (r: typeof a) => number) => {
    const [q, r] = [rows[i], rows[i + 1]];
    if (Math.hypot(r[0] - q[0], r[1] - q[1]) < 0.005) return;
    const at = (c: typeof a, y: number, s: number): V3 => [c[0] - (s * k * (b[1] - a[1])) / l, y, c[1] + (s * k * (b[0] - a[0])) / l];
    p.quad(m, at(q, low(q), 1), at(r, low(r), 1), at(r, high(r), 1), at(q, high(q), 1));
    p.quad(m, at(r, low(r), -1), at(q, low(q), -1), at(q, high(q), -1), at(r, high(r), -1));
  };
  rows.slice(1).forEach((_, i) => {
    face('#8f8674', 0.03, i, (r) => r[3], (r) => r[3] - 0.45);
    if (rows[i][2] - rows[i][3] + rows[i + 1][2] - rows[i + 1][3] < 0.1) return;
    const deep = (t: number) => (r: typeof a) => r[2] + (r[3] - r[2]) * t;
    ['#7f9c8c', '#668577', '#506e63'].forEach((m, k) => face(m, 0.04, i, deep(k / 3), deep((k + 1) / 3)));
  });
}

/** floor with a height at every corner */
export function sloped(p: Pick<Part, 'up'>, rings: V3[][], m: Mat, span = Infinity) {
  const t = triangles(rings);
  for (let i = 0; i < t.length; i += 3) lay(p, m, [t[i], t[i + 1], t[i + 2]], span);
}
/**
 * Ground is raised with the relief at its corners only: triangles as long as a quay would cut through its rise and fall and leave
 * folds. So edges longer than this are halved until they are not, each by itself: what shares an edge gets the same corners.
 */
const SPAN = 16;
const far = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);
/** where the ground climbs from the quay to the street, the lift changes within a few steps */
const most = (a: V3, b: V3, span: number) => (span < Infinity && Math.abs(a[1] - b[1]) > 0.4 ? 1.5 : span);
const mid = (a: V3, b: V3): V3 => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
function lay(p: Pick<Part, 'up'>, m: Mat, t: [V3, V3, V3], span: number): void {
  const long = [0, 1, 2].map((i) => far(t[i], t[(i + 1) % 3]) / most(t[i], t[(i + 1) % 3], span));
  const k = long.indexOf(Math.max(...long));
  if (long[k] <= 1) return p.up(m, ...t);
  const [a, b, c] = [t[k], t[(k + 1) % 3], t[(k + 2) % 3]];
  const q = mid(a, b);
  lay(p, m, [a, q, c], span);
  lay(p, m, [q, b, c], span);
}
/** the corners a ring's ground has along its edges */
const finer = (r: V3[]): V3[] => {
  const halved = (a: V3, b: V3): V3[] => (far(a, b) > most(a, b, SPAN) ? [...halved(a, mid(a, b)), ...halved(mid(a, b), b)] : [a]);
  return r.flatMap((a, i) => halved(a, r[(i + 1) % r.length]));
};
const turn = (r: V3[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[2] - b[0] * a[2]; }, 0);
/** Split the masonry itself where it meets the river. Heights vary along
 * the surveyed bank, so the damp line follows the water, not the coping. */
function bankFace(p: Part, m: Mat, a: V3, b: V3, lo: number, end: number, level?: (x: number, z: number) => number, light = 1) {
  let l: V3 = [a[0], lo, a[2]], r: V3 = [b[0], end, b[2]];
  if (level && Math.min(lo, end) < -1) {
    const y = level(a[0], a[2]), z = level(b[0], b[2]);
    if (lo <= y + 0.06 && end <= z + 0.06 && a[1] > y + 0.36 && b[1] > z + 0.36) {
      const band = (paint: Mat, height: number, dim: number) => {
        const u: V3 = [a[0], y + height * (0.7 + 0.5 * noise(a[0], a[2])), a[2]];
        const v: V3 = [b[0], z + height * (0.7 + 0.5 * noise(b[0], b[2])), b[2]];
        p.quad(paint, r, l, u, v, light * dim);
        l = u; r = v;
      };
      band('#575b39', 0.12, 0.83);
      band(m, 0.29, 0.54);
    }
  }
  p.quad(m, r, l, a, b, light);
}

/** side facing out of the ring; `hole`: into it */
export function skirt(p: Part, r: V3[], foot: number | ((q: V3) => number), m: Mat, hole = false, open: (a: V3, b: V3) => boolean = () => false, level?: (x: number, z: number) => number) {
  if (turn(r) > 0 === hole) r = [...r].reverse();
  const low = r.map((q) => (typeof foot === 'number' ? foot : foot(q)));
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    if (open(a, b)) return;
    bankFace(p, m, a, b, low[i], low[(i + 1) % r.length], level);
  });
}
function wall(p: Part, r: V3[], foot: number[], m: Mat, coping: Mat, cap: number, level: (x: number, z: number) => number) {
  if (turn(r) > 0) {
    r = [...r].reverse();
    foot = [...foot].reverse();
  }
  const n = r.length;
  // corners moved out by d
  const out = (d: number): V3[] => r.map((a, i) => {
    const [q, b] = [r[(i + n - 1) % n], r[(i + 1) % n]];
    const e: Pt2 = [a[0] - q[0], a[2] - q[2]], f: Pt2 = [b[0] - a[0], b[2] - a[2]];
    const [k, l] = [Math.hypot(...e) || 1, Math.hypot(...f) || 1];
    const [u, v]: Pt2[] = [[e[1] / k, -e[0] / k], [f[1] / l, -f[0] / l]];
    const s = d / Math.max(0.5, 1 + u[0] * v[0] + u[1] * v[1]);
    return [a[0] + (u[0] + v[0]) * s, a[1], a[2] + (u[1] + v[1]) * s];
  });
  const [face, over] = [r, out(0.05)];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const [a, b, c, d] = [face[i], face[j], over[i], over[j]];
    const light = 0.94 + 0.1 * noise(a[0], a[2]);
    bankFace(p, m, [a[0], a[1] - cap, a[2]], [b[0], b[1] - cap, b[2]], foot[i], foot[j], level, light);
    p.quad(coping, [d[0], d[1] - cap, d[2]], [c[0], c[1] - cap, c[2]], c, d);
  }
  sloped(p, [over], coping);
}

/** points along a line about `step` apart, corners kept; [x, y, z] */
export function paced(line: V3[], step: number): V3[] {
  const long = line.map((_, i) => (i ? Math.hypot(line[i][0] - line[i - 1][0], line[i][2] - line[i - 1][2]) : 0));
  const total = long.reduce((s, l) => s + l, 0);
  const n = Math.max(1, Math.round(total / step));
  const out: V3[] = [];
  for (let k = 0, i = 1, gone = 0; k <= n; k++) {
    const at = (total * k) / n;
    while (i < line.length - 1 && gone + long[i] < at) gone += long[i++];
    const t = long[i] ? Math.min(1, (at - gone) / long[i]) : 0;
    const [a, b] = [line[i - 1], line[i]];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]);
  }
  return out;
}
/** put a part down between two points, x from a to b, leaning with the slope */
export function span(p: Part, q: Part, a: V3, b: V3) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
  const [c, s, up] = [(b[0] - a[0]) / l, (b[2] - a[2]) / l, (b[1] - a[1]) / l];
  const r = new Part();
  Object.assign(r, { tint: q.tint, light: q.light, soft: q.soft, slim: q.slim, rooms: q.rooms });
  r.pos = new Array<number>(q.pos.length);
  for (let i = 0; i < q.pos.length; i += 3) {
    const [x, y, z] = [q.pos[i], q.pos[i + 1], q.pos[i + 2]];
    r.pos[i] = x * c - z * s;
    r.pos[i + 1] = y + x * up;
    r.pos[i + 2] = x * s + z * c;
  }
  p.add(r, a[0], a[1], a[2]);
}
/** ring seen from the front, one side only */
export function hoop(p: Part, m: Mat, x: number, y: number, a: number, b: number, w: number, z = 0, n = 10) {
  p.detail(w, () => {
    for (let i = 0; i < n; i++) {
      const [s, e] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI];
      const q = (t: number, k: number): V3 => [x + Math.cos(t) * (a - k), y + Math.sin(t) * (b - k), z];
      p.quad(m, q(s, w), q(s, 0), q(e, 0), q(e, w));
    }
  });
}
export const strip = (p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z = 0) => p.detail(Math.min(x1 - x0, y1 - y0), () => p.quad(m, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]));

/** railing of the quays from Otto Wagner's time, one field from post to post: double rings between groups of bars; `iron` is drawn from both sides */
export function ringField(iron: Part, solid: Part, a: V3, b: V3, m: Mat, last = false) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const q = new Part();
  const n = Math.max(1, Math.round(l / 0.55));
  for (const [y0, y1] of [[0.13, 0.17], [0.24, 0.27], [0.76, 0.8], [0.84, 0.87]]) strip(q, m, 0, l, y0, y1);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * l) / n;
    hoop(q, m, x, 0.51, 0.16, 0.25, 0.035, 0, 8);
    hoop(q, m, x, 0.46, 0.1, 0.17, 0.03, 0, 6);
    if (i) for (const d of [-0.06, 0, 0.06]) strip(q, m, x - l / n / 2 + d - 0.014, x - l / n / 2 + d + 0.014, 0.1, 0.84);
  }
  span(iron, q, a, b);
  const s = new Part();
  s.box(m, 0, l, 0.97, 1.03, -0.03, 0.03);
  const post = (x: number) => {
    s.box(m, x - 0.04, x + 0.04, 0, 1.07, -0.04, 0.04, true);
    s.box(m, x - 0.06, x + 0.06, 0, 0.09, -0.11, 0.11);
  };
  post(0);
  if (last) post(l);
  span(solid, s, a, b);
}
/** wheels between crossed bars, along the lower Wien */
export function wheelField(iron: Part, solid: Part, a: V3, b: V3, m: Mat, last = false) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const q = new Part();
  const n = Math.max(1, Math.round(l / 1.15));
  const w = l / n;
  const s = new Part();
  for (const [y0, y1] of [[0.12, 0.16], [0.7, 0.74], [0.82, 0.85]]) s.box(m, 0, l, y0, y1, -0.018, 0.018, true);
  const slant = (x0: number, y0: number, x1: number, y1: number) => q.detail(0.03, () => q.quad(m, [x0 - 0.016, y0, 0], [x0 + 0.016, y0, 0], [x1 + 0.016, y1, 0], [x1 - 0.016, y1, 0]));
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * w;
    hoop(q, m, x, 0.43, 0.2, 0.2, 0.045, 0, 8);
    strip(q, m, x - 0.055, x + 0.055, 0.375, 0.485);
    for (const k of [0, 2]) {
      strip(q, m, x - (k === 2 ? 0.012 : 0.18), x + (k === 2 ? 0.012 : 0.18), k === 2 ? 0.25 : 0.418, k === 2 ? 0.61 : 0.442, 0);
    }
    for (const s of [-1, 1]) for (const v of [-1, 1]) slant(x + s * 0.15, 0.43 + v * 0.14, x + (s * w) / 2, 0.43 + v * 0.29);
  }
  span(iron, q, a, b);
  // Rolled cap over a flat iron, collars over the joints and bolts on
  // each face. Scuffed paint at the top catches the light along the rail.
  s.box(m, 0, l, 0.947, 0.978, -0.034, 0.034, true, 0.81);
  s.limb('metal#739788', [0, 0.976, 0], [l, 0.976, 0], 0.034, 0.034, 10);
  for (const x of last ? [0, l] : [0]) {
    s.box(m, x - 0.04, x + 0.04, 0, 1.12, -0.04, 0.04, true);
    s.box(m, x - 0.064, x + 0.064, 0.94, 1.018, -0.046, 0.046, true, 0.83);
    s.box(m, x - 0.065, x + 0.065, 0, 0.082, -0.067, 0.067, true, 0.68);
    for (const side of [-1, 1]) s.ball('metal#675845', [x, 0.977, side * 0.046], [0.012, 0.012, 0.008], 5);
  }
  span(solid, s, a, b);
}
/** upright bars, on the lower quays and modern bridges */
export function barField(iron: Part, solid: Part, a: V3, b: V3, m: Mat, last = false, h = 1.05, step = 0.14) {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  const q = new Part();
  const n = Math.max(1, Math.round(l / step));
  strip(q, m, 0, l, 0.1, 0.14);
  for (let i = 1; i < n; i++) strip(q, m, (i * l) / n - 0.01, (i * l) / n + 0.01, 0.1, h);
  span(iron, q, a, b);
  const s = new Part();
  s.box(m, 0, l, h - 0.045, h, -0.03, 0.03, true);
  for (const x of last ? [0, l] : [0]) s.box(m, x - 0.025, x + 0.025, 0, h, -0.025, 0.025, true);
  span(solid, s, a, b);
}
/** stone pier between fields of railing: base, shaft, stepped cap */
export function pier(p: Part, x: number, y: number, z: number, ry: number, m: Mat, w = 0.56, h = 1.2) {
  const q = new Part();
  const k = w / 2;
  q.box(m, -k - 0.05, k + 0.05, -0.3, 0.27, -k - 0.05, k + 0.05, true);
  q.box(m, -k, k, 0.27, h - 0.13, -k, k, true);
  q.box(m, -k - 0.04, k + 0.04, h - 0.13, h - 0.06, -k - 0.04, k + 0.04, true);
  q.box(m, -k + 0.05, k - 0.05, h - 0.06, h, -k + 0.05, k - 0.05, true);
  p.add(q, x, y, z, ry);
}

/** what runs along a line: piers every `pace` metres on a kerb, fields of railing between them */
export function fence(solid: Part, iron: Part, line: V3[], o: { pace: number; field: number; kerb: number; stone: Mat; metal: Mat; draw: typeof ringField; high?: number; piers?: boolean }) {
  const at = paced(line, o.pace);
  at.forEach((a, i) => {
    const b = at[i + 1];
    const t = b ?? at[i - 1];
    if (!t) return;
    const ry = Math.atan2(a[2] - t[2], t[0] - a[0]);
    if (o.piers !== false) pier(solid, a[0], a[1], a[2], ry, o.stone, 0.56, o.high ?? 1.24);
    if (!b) return;
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    if (l < 1) return;
    if (o.kerb) {
      const k = new Part();
      k.box(o.stone, 0, l, -0.3, o.kerb, -0.2, 0.2, true);
      span(solid, k, a, b);
    }
    const inset = o.piers === false ? 0 : 0.34 / l;
    const mix = (s: number): V3 => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s + o.kerb, a[2] + (b[2] - a[2]) * s];
    const n = Math.max(1, Math.round((l - 0.68) / o.field));
    for (let f = 0; f < n; f++) o.draw(iron, solid, mix(inset + ((1 - 2 * inset) * f) / n), mix(inset + ((1 - 2 * inset) * (f + 1)) / n), o.metal, f === n - 1);
  });
}
