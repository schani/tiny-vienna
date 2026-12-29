import earcut from 'earcut';
import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { flat2, flat3, noise, row, waterAt, type Plan } from './plan';

export interface Look {
  /** asphalt path, paving, green */
  floors: [Mat, Mat, Mat];
  skirt: Mat;
  step: Mat;
  /** face of a wall by its kind and height, its coping */
  wall: (kind: string, high: number, x: number, z: number, foot: number) => Mat;
  coping: Mat;
  /** height of a floor's corner where the scan is wrong */
  mend?: (x: number, z: number, y: number) => number;
}

/** lower edge of the map's side in ground.ts */
const EDGE = -24;

/** ground of the quays, stairs and walls, as surveyed */
export function banks(p: Part, plan: Plan, look: Look, skip: (x: number, z: number, kind: string, low?: number) => boolean = () => false, foot?: (x: number, z: number, y: number) => number | undefined) {
  const level = waterAt(plan);
  for (const [kind, ...rings] of plan.floors) {
    const rs = (rings as number[][]).map((r) => flat3(r).map(([x, y, z]): V3 => [x, look.mend?.(x, z, y) ?? y, z]));
    const [cx, cz] = [0, 2].map((k) => rs[0].reduce((s, q) => s + q[k] / rs[0].length, 0));
    if (skip(cx, cz, 'f', Math.min(...rs[0].map((q) => q[1])))) continue;
    sloped(p, rs, look.floors[kind]);
    // every edge goes down below the water: a quay wall, or hidden
    const low = ([x, y, z]: V3) => foot?.(x, z, y) ?? Math.min(level(x, z) - 0.5, y - 0.3);
    rs.forEach((r, i) => skirt(p, r, low, look.skirt, i > 0));
  }
  for (const rings of plan.cap) {
    const rs = rings.map(flat3);
    sloped(p, rs, look.floors[1]);
    rs.forEach((r, i) => skirt(p, r, -4, look.floors[1], i > 0));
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
  // the side of the model, as the app draws it round the rest of the map
  for (const line of plan.side) {
    const r = flat3(line);
    for (let i = 0; i + 1 < r.length; i++) {
      const [a, b] = [r[i], r[i + 1]];
      const q: [V3, V3, V3, V3] = [[a[0], EDGE, a[2]], [b[0], EDGE, b[2]], b, a];
      p.quad('#c4b49a', ...q);
      p.quad('#c4b49a', q[1], q[0], q[3], q[2], 0.8);
    }
  }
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
    wall(p, r, low, look.wall(kind, high, r[0][0], r[0][2], low[0]), look.coping, kind === 'l' ? 0.1 : 0.2);
  }
}

/** floor with a height at every corner */
export function sloped(p: Part, rings: V3[][], m: Mat) {
  const all = rings.flat();
  const starts: number[] = [];
  let n = rings[0].length;
  for (const h of rings.slice(1)) {
    starts.push(n);
    n += h.length;
  }
  const t = earcut(all.flatMap(([x, , z]) => [x, z]), starts);
  for (let i = 0; i < t.length; i += 3) p.up(m, all[t[i]], all[t[i + 1]], all[t[i + 2]]);
}
const turn = (r: V3[]): number => r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[2] - b[0] * a[2]; }, 0);
/** side facing out of the ring; `hole`: into it */
export function skirt(p: Part, r: V3[], foot: number | ((q: V3) => number), m: Mat, hole = false) {
  if (turn(r) > 0 === hole) r = [...r].reverse();
  const low = r.map((q) => (typeof foot === 'number' ? foot : foot(q)));
  r.forEach((a, i) => {
    const b = r[(i + 1) % r.length];
    p.quad(m, [b[0], low[(i + 1) % r.length], b[2]], [a[0], low[i], a[2]], a, b);
  });
}
function wall(p: Part, r: V3[], foot: number[], m: Mat, coping: Mat, cap: number) {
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
    p.quad(m, [b[0], foot[j], b[2]], [a[0], foot[i], a[2]], [a[0], a[1] - cap, a[2]], [b[0], b[1] - cap, b[2]], light);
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
  for (const [y0, y1] of [[0.12, 0.16], [0.7, 0.74], [0.82, 0.85]]) strip(q, m, 0, l, y0, y1);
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
  const s = new Part();
  s.box(m, 0, l, 0.95, 1.0, -0.03, 0.03);
  for (const x of last ? [0, l] : [0]) {
    s.box(m, x - 0.04, x + 0.04, 0, 1.12, -0.04, 0.04);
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
