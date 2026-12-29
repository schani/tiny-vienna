import earcut from 'earcut';
import { groundHeight, landmarkLift } from '../../terrain';
import type { StoneKit, TRIM, V2, V3 } from './kit';

/**
 * The long stairs from the yard of the church down the old river bank to the square at the Tiefer Graben: two flights with a landing, then broad low steps,
 * between walls of squared rubble. Lines of all steps from the city's surface map, heights from its survey (survey height 16.8 m is 0 here), stonework from
 * "Wien Maria am Gestade 1" and "Wien, St. Maria am Gestade (1)" on Commons.
 */
export const [YARD, REST, FOOT, END] = [-1.15, -4.55, -6.6, -7.55];
/** how deep walls go into the ground */
const DEEP = -8.6;
export const WALL_TOP = -0.12;

const STEP: Tone = '#8d8b85';
const SLAB: Tone = '#85837c';
const JOINT: Tone = '#4f4d48';
const COPE: Tone = '#8a867c';
const PITCH: Tone = '#6b6a69';
const IRON: Tone = '#242525';
const ROCK: Tone[] = ['#857f74', '#7b766d', '#8c8579', '#726e67', '#908a80', '#7f786b', '#877c6c', '#6d6a64'];
type Tone = typeof TRIM | `#${string}`;

/** edges of the flights, south end first; the north ends run on into the wall or the house */
export const L0: V2[] = [[-3.98, -766.18], [-3.75, -767.45], [-3.4, -768.4], [-2.85, -769.25], [-2.2, -770.0], [-2.0, -769.8]];
export const L1: V2[] = [[-9.98, -769.25], [-9.42, -770.85], [-8.52, -772.17], [-7.6, -773.45], [-6.62, -774.67], [-5.75, -774.0]];
export const M0: V2[] = [[-11.6, -770.05], [-10.95, -771.55], [-10.2, -772.8], [-8.6, -775.2], [-7.4, -776.75], [-6.0, -778.45]];
export const M1: V2[] = [[-15.3, -771.35], [-14.7, -772.9], [-14.06, -773.97], [-12.62, -776.15], [-11.0, -778.36], [-9.1, -780.75]];
export const BROAD: V2[][] = [
  M1,
  [[-18.5, -772.95], [-18.43, -773.24], [-17.56, -774.52], [-16.63, -775.87], [-14.74, -778.45], [-12.68, -781.08], [-11.4, -782.75]],
  [[-20.3, -773.85], [-20.01, -774.52], [-18.75, -776.75], [-17.17, -779.22], [-14.92, -782.32], [-13.4, -784.25]],
  [[-22.5, -774.95], [-22.44, -775.27], [-20.65, -778.44], [-18.66, -781.46], [-16.62, -784.18], [-15.3, -785.8]],
  [[-24.7, -776.0], [-24.6, -776.3], [-23.0, -779.4], [-21.1, -782.3], [-18.8, -785.4], [-17.3, -787.3]],
  [[-27.2, -776.9], [-27.1, -777.2], [-25.7, -779.7], [-24.2, -782.1], [-22.6, -784.5], [-20.5, -787.3], [-19.2, -788.75]],
  [[-29.5, -777.7], [-29.4, -778], [-28.1, -780.7], [-26.5, -783.3], [-24.7, -786], [-22.6, -788.5], [-20.85, -790.2]],
];

/** height of an edge between two of the broad steps */
export const DROP = (FOOT - END - 0.05 * 6) / 5;

/** heights of the ground every 8 m from (-40, -800), to fit the edges to should the app not know its own */
const SURVEY = [
  [-8.67, -8.37, -8.37, -8.4, -8.46, -8.6, -8.71], [-8.39, -8.32, -8.22, -7.93, -7.64, -7.52, -7.78], [-8.6, -8.29, -7.94, -7.46, -6.54, -5.41, -5.01],
  [-8.05, -7.84, -7.55, -6.96, -5.27, -2.79, -1.85], [-6.86, -6.53, -6.04, -5.1, -3.37, -1.46, -1.39], [-5.23, -4.75, -4.06, -3.03, -1.85, -1.42, -1.37], [-3.46, -2.93, -2.27, -1.6, -1.36, -1.34, -1.26],
];
/** carriageway of the app, in the heights of the model */
export const street = (x: number, z: number): number => {
  const lift = landmarkLift('maria-am-gestade');
  if (lift !== undefined) return groundHeight(x, z) - lift + 0.2;
  const [u, v] = [Math.min(5.99, Math.max(0, (x + 40) / 8)), Math.min(5.99, Math.max(0, (z + 800) / 8))];
  const [i, j] = [Math.floor(u), Math.floor(v)];
  const row = (n: number) => SURVEY[n][i] + (SURVEY[n][i + 1] - SURVEY[n][i]) * (u - i);
  return row(j) + (row(j + 1) - row(j)) * (v - j) + 0.2;
};

/** point at part t of a line's length */
export function along(line: V2[], t: number): V2 {
  const l = line.slice(1).map((p, i) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]));
  let s = t * l.reduce((a, b) => a + b, 0);
  for (let i = 0; i < l.length; i++) {
    if (s <= l[i] || i === l.length - 1) { const f = s / l[i]; return [line[i][0] + (line[i + 1][0] - line[i][0]) * f, line[i][1] + (line[i + 1][1] - line[i][1]) * f]; }
    s -= l[i];
  }
  return line[0];
}
export const mix = (a: V2, b: V2, f: number): V2 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
const long = (line: V2[]) => line.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - line[i][0], p[1] - line[i][1]), 0);
const cross = (a: V3, b: V3, c: V3): V3 => { const [u, v] = [[b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]]; return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
/** face that looks toward d */
function face(k: StoneKit, t: Tone, q: [V3, V3, V3, V3], d: V3, light = 1) {
  const [m, n] = [cross(q[0], q[1], q[2]), cross(q[0], q[2], q[3])];
  const s = (m[0] + n[0]) * d[0] + (m[1] + n[1]) * d[1] + (m[2] + n[2]) * d[2];
  if (s >= 0) k.quad(t, q[0], q[1], q[2], q[3], light);
  else k.quad(t, q[3], q[2], q[1], q[0], light);
}
const UP: V3 = [0, 1, 0];
/** down the stairs */
const OUT: V3 = [-0.83, 0, -0.56];
const at = ([x, z]: V2, y: number): V3 => [x, y, z];

/** a row of long stones whose front edges lie on `front`, their backs under the next step at `back`; the edge stands out a little */
function row(k: StoneKit, front: (t: number) => V2, back: (t: number) => V2, y: (t: number) => number, down: number, len: number, shy = 0.022) {
  const n = Math.max(2, Math.round(len / 1.45));
  const cuts = [0, ...Array.from({ length: n - 1 }, (_, i) => (i + 1 + (k.rnd() - 0.5) * 0.7) / n), 1];
  // mortar behind the joints
  for (let i = 0; i < 8; i++) {
    const [a, b] = [i / 8, (i + 1) / 8];
    const [p, q] = [mix(front(a), back(a), 0.35), mix(front(b), back(b), 0.35)];
    face(k, JOINT, [at(p, y(a) - 0.014), at(q, y(b) - 0.014), at(back(b), y(b) - 0.014), at(back(a), y(a) - 0.014)], UP);
    face(k, JOINT, [at(p, y(a) - down), at(q, y(b) - down), at(q, y(b) - 0.014), at(p, y(a) - 0.014)], OUT);
  }
  for (let i = 0; i + 1 < cuts.length; i++) {
    const e = 0.004 / len;
    const light = 0.86 + 0.22 * k.rnd();
    // worn a little hollow, none quite level with its neighbour
    const off = (k.rnd() - 0.5) * 0.008;
    // long stones follow the curve
    for (let j = 0; j < 2; j++) {
      const [t0, t1] = [cuts[i], cuts[i + 1]].map((v, h) => v + (h ? -e : e)) as V2;
      const [a, b] = [t0 + ((t1 - t0) * j) / 2, t0 + ((t1 - t0) * (j + 1)) / 2];
      const [p, q, r, s] = [front(a), front(b), back(b), back(a)];
      const [u, v] = [y(a) + off, y(b) + off];
      const inner = (w: V2, h: V2): V2 => { const l = Math.hypot(h[0] - w[0], h[1] - w[1]) || 1; return [w[0] + ((h[0] - w[0]) * shy) / l, w[1] + ((h[1] - w[1]) * shy) / l]; };
      const [m, o] = [inner(p, s), inner(q, r)];
      const [c, d] = [mix(p, s, 0.03), mix(q, r, 0.03)];
      face(k, STEP, [at(c, u), at(d, v), at(r, v), at(s, u)], UP, light);
      face(k, STEP, [at(p, u - 0.01), at(q, v - 0.01), at(d, v), at(c, u)], [OUT[0], 1, OUT[2]], light * 1.05);
      face(k, STEP, [at(p, u - 0.055), at(q, v - 0.055), at(q, v - 0.01), at(p, u - 0.01)], OUT, light);
      face(k, STEP, [at(p, u - 0.055), at(q, v - 0.055), at(o, v - 0.055), at(m, u - 0.055)], [0, -1, 0], light * 0.8);
      face(k, STEP, [at(m, u - down), at(o, v - down), at(o, v - 0.055), at(m, u - 0.055)], OUT, light * 0.94);
    }
  }
}

/** n steps between two edges; the first stone is the edge of the place above */
function flight(k: StoneKit, a: V2[], b: V2[], n: number, y0: number, y1: number) {
  const rise = (y0 - y1) / (n + 1);
  const line = (i: number) => (t: number): V2 => mix(along(a, t), along(b, t), i / n);
  for (let i = 0; i <= n; i++) row(k, line(i), i ? line(i - 1 + 0.75 / (n + 1) - 0.25) : line(-1.1), () => y0 - rise * i, rise + 0.03, long(a) + ((long(b) - long(a)) * i) / n);
}

/** slabs in courses that run with the lines a (above) and b (below) */
function pave(k: StoneKit, a: V2[], b: V2[], ya: (t: number) => number, yb: (t: number) => number, course: number, size: number, tone: Tone = SLAB) {
  const P = (t: number, s: number, up = 0): V3 => { const [x, z] = mix(along(a, t), along(b, t), s); return [x, ya(t) + (yb(t) - ya(t)) * s + up, z]; };
  const [w0, w1] = [long(a), long(b)];
  const across = Math.max(1, ...[0, 0.5, 1].map((t) => Math.hypot(along(a, t)[0] - along(b, t)[0], along(a, t)[1] - along(b, t)[1])));
  for (let i = 0; i < 14; i++) face(k, JOINT, [P(i / 14, 0, -0.012), P((i + 1) / 14, 0, -0.012), P((i + 1) / 14, 1, -0.012), P(i / 14, 1, -0.012)], UP, 0.9);
  const m = Math.max(1, Math.round(across / course));
  for (let r = 0; r < m; r++) {
    const l = w0 + ((w1 - w0) * (r + 0.5)) / m;
    const n = Math.max(1, Math.round(l / size));
    const cuts = [0, ...Array.from({ length: n - 1 }, (_, i) => (i + 1 + (k.rnd() - 0.5) * 0.62) / n), 1];
    const [s0, s1] = [r / m + 0.006 / across, (r + 1) / m - 0.006 / across];
    for (let i = 0; i < cuts.length - 1; i++) {
      const [t0, t1] = [cuts[i] + 0.006 / l, cuts[i + 1] - 0.006 / l];
      const up = k.rnd() * 0.006;
      face(k, tone, [P(t0, s0, up), P(t1, s0, up), P(t1, s1, up), P(t0, s1, up)], UP, 0.8 + 0.3 * k.rnd());
    }
  }
}

/** squared rubble of all sizes on a wall front, in the frame of the wall; bare where `skip` is, nothing below y0(x) */
function rubble(k: StoneKit, x0: number, x1: number, y0: (x: number) => number, top: number, skip: Array<[number, number, number, number]> = [], o: { cell?: number; out?: number; z?: number } = {}) {
  const { cell = 0.27, out = 0.045, z = 0 } = o;
  const least = Math.min(y0(x0), y0(x1));
  const lines = (from: number, to: number) => {
    const n = Math.max(1, Math.round((to - from) / cell));
    return Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * (i + (i && i < n ? (k.rnd() - 0.5) * 0.42 : 0))) / n);
  };
  const [xs, ys] = [lines(x0, x1), lines(least, top)];
  const taken = xs.map(() => ys.map(() => false));
  const free = (i: number, j: number) => i < xs.length - 1 && j < ys.length - 1 && !taken[i][j];
  for (let j = ys.length - 2; j >= 0; j--) for (let i = 0; i < xs.length - 1; i++) {
    if (!free(i, j)) continue;
    const r = k.rnd();
    let [w, h] = r < 0.2 ? [1, 1] : r < 0.55 ? [2, 1] : r < 0.68 ? [1, 2] : r < 0.88 ? [2, 2] : [3, 1];
    while (w > 1 && !Array.from({ length: w }, (_, n) => free(i + n, j)).every(Boolean)) w--;
    if (h > 1 && (j < 1 || !Array.from({ length: w }, (_, n) => free(i + n, j - 1)).every(Boolean))) h = 1;
    for (let n = 0; n < w; n++) for (let m = 0; m < h; m++) taken[i + n][j - m] = true;
    let [a, b, c, d] = [xs[i], xs[i + w], ys[j + 1 - h], ys[j + 1]];
    if (d < Math.min(y0(a), y0(b)) - 0.05) continue;
    for (const [sa, sb, sc, sd] of skip) {
      if (b <= sa || a >= sb || d <= sc || c >= sd) continue;
      // cut back to the edge that costs the least
      const cost = [b - sa, sb - a, d - sc, sd - c];
      const e = cost.indexOf(Math.min(...cost));
      if (e === 0) b = sa; else if (e === 1) a = sb; else if (e === 2) d = sc; else c = sd;
    }
    if (b - a < 0.05 || d - c < 0.05) continue;
    boss(k, a + 0.006, b - 0.006, c + 0.006, d - 0.006, z, out);
  }
}

/** one stone: split face with uneven edges */
function boss(k: StoneKit, a: number, b: number, c: number, d: number, z: number, out: number) {
  const t = ROCK[Math.floor(k.rnd() * ROCK.length)];
  const light = 0.82 + 0.3 * k.rnd();
  const g = Math.min(0.045, (b - a) * 0.2, (d - c) * 0.2);
  const j = () => (0.35 + k.rnd()) * g;
  const o: V3[] = [[a, c, z], [b, c, z], [b, d, z], [a, d, z]];
  const lift = () => z + out * (0.75 + 0.5 * k.rnd());
  const i: V3[] = [[a + j(), c + j(), lift()], [b - j(), c + j(), lift()], [b - j(), d - j(), lift()], [a + j(), d - j(), lift()]];
  const m: V3 = [a + (b - a) * (0.35 + 0.3 * k.rnd()), c + (d - c) * (0.35 + 0.3 * k.rnd()), z + out * (1.0 + 0.45 * k.rnd())];
  k.smooth(() => {
    for (let n = 0; n < 4; n++) {
      const e = (n + 1) % 4;
      k.quad(t, o[n], o[e], i[e], i[n], light * (n === 2 ? 1.04 : n === 0 ? 0.88 : 0.97));
      k.tri(t, i[n], i[e], m, light);
    }
  }, 62);
}

/** slabs on top of a wall, x from 0 to len in the wall's frame */
function coping(k: StoneKit, len: number, y: number, z0: number, z1: number, h = 0.12) {
  const n = Math.max(1, Math.round(len / 0.95));
  for (let i = 0; i < n; i++) k.box(COPE, (i * len) / n + 0.004, ((i + 1) * len) / n - 0.004, y - h, y + 0.004 * k.rnd(), z0, z1, 0.88 + 0.2 * k.rnd());
}

/** iron tube on brackets, from (x0, y0) to (x1, y1) */
function handrail(k: StoneKit, x0: number, y0: number, x1: number, y1: number, z = 0.17) {
  k.tube(IRON, [[x0 - 0.06, y0 - 0.12, z * 0.35], [x0 - 0.03, y0 - 0.02, z], [x0, y0, z], [x1, y1, z], [x1 + 0.03, y1 - 0.02, z], [x1 + 0.06, y1 - 0.12, z * 0.35]], 0.021, 7);
  const n = Math.max(1, Math.round(Math.abs(x1 - x0) / 1.4));
  k.fine(() => {
    for (let i = 0; i <= n; i++) {
      const f = 0.04 + (0.92 * i) / n;
      const [x, y] = [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f];
      k.tube(IRON, [[x, y - 0.02, z], [x, y - 0.09, z * 0.8], [x, y - 0.12, 0]], 0.009, 5);
      k.box(IRON, x - 0.03, x + 0.03, y - 0.16, y - 0.08, 0, 0.055);
    }
  });
}

/** plain railing of upright bars */
function bars(k: StoneKit, len: number, y: number, z: number) {
  const n = Math.max(1, Math.round(len / 1.5));
  for (let i = 0; i <= n; i++) { const x = 0.03 + ((len - 0.06) * i) / n; k.box(IRON, x - 0.022, x + 0.022, y, y + 1.07, z - 0.022, z + 0.022); }
  k.box(IRON, 0, len, y + 1.05, y + 1.09, z - 0.028, z + 0.028);
  k.box(IRON, 0, len, y + 0.1, y + 0.13, z - 0.012, z + 0.012);
  k.fine(() => { const m = Math.round(len / 0.125); for (let i = 1; i < m; i++) { const x = (i * len) / m; k.box(IRON, x - 0.008, x + 0.008, y + 0.13, y + 1.05, z - 0.008, z + 0.008); } });
}

/** stone with an eagle on the west wall: broad above with the wings, narrow below with the tail */
function eagle(k: StoneKit, x: number, y: number) {
  const S: Tone = '#949088';
  k.at(x, y, 0, 0, () => {
    k.slab(S, [[-0.56, 0], [0.56, 0], [0.56, 0.92], [-0.56, 0.92]], -0.05, 0.05);
    k.slab(S, [[-0.31, -0.8], [0.31, -0.8], [0.31, 0.01], [-0.31, 0.01]], -0.05, 0.045);
    for (const s of [-1, 1]) {
      // wing: a bent arm, long feathers hanging from it
      k.limb(S, [s * 0.12, 0.58, 0.05], [s * 0.36, 0.8, 0.055], 0.06, 0.055, 7);
      k.limb(S, [s * 0.36, 0.8, 0.055], [s * 0.49, 0.62, 0.05], 0.055, 0.03, 7);
      for (let i = 0; i < 6; i++) {
        const u = i / 5;
        k.limb(S, [s * (0.16 + u * 0.32), 0.62 + 0.14 * Math.sin(u * 2.6), 0.055], [s * (0.13 + u * 0.36), 0.12 + u * 0.13, 0.05], 0.036, 0.018, 6);
      }
      // the two heads look apart
      k.limb(S, [s * 0.04, 0.6, 0.055], [s * 0.1, 0.78, 0.06], 0.045, 0.035, 7);
      k.ball(S, [s * 0.12, 0.8, 0.065], [0.05, 0.045, 0.04], 8);
      k.limb(S, [s * 0.15, 0.8, 0.065], [s * 0.21, 0.765, 0.055], 0.022, 0.006, 5);
      // legs
      k.limb(S, [s * 0.07, 0.2, 0.05], [s * 0.17, -0.02, 0.05], 0.04, 0.022, 6);
      for (const e of [-0.05, 0, 0.05]) k.limb(S, [s * 0.17, -0.02, 0.05], [s * 0.19 + e, -0.09, 0.05], 0.014, 0.006, 5);
    }
    k.ball(S, [0, 0.4, 0.05], [0.12, 0.26, 0.07], 10);
    for (let i = -2; i <= 2; i++) k.limb(S, [i * 0.03, 0.12, 0.05], [i * 0.1, -0.66 + Math.abs(i) * 0.06, 0.05], 0.036, 0.03, 6);
  });
}

export function stiege(k: StoneKit) {
  yard(k);
  flight(k, L0, L1, 20, YARD, REST);
  flight(k, M0, M1, 13, REST, FOOT);
  // landing, and its corner between wall and house
  const flat = () => REST;
  pave(k, L1.slice(0, 5), M0, flat, flat, 0.42, 0.7);
  pave(k, [[-6.62, -774.67], [-6.0, -778.45]], [[-5.9, -774.05], [-4.0, -776.5]], flat, flat, 0.42, 0.7);
  // broad steps: the paving falls a little from one stone edge to the next
  const n = BROAD.length - 1;
  for (let i = 0; i < n; i++) {
    const [a, b] = [BROAD[i], BROAD[i + 1]];
    const high = FOOT - i * (DROP + 0.05);
    const edge = (t: number) => mix(along(b, t), along(a, t), 0.15);
    pave(k, a, Array.from({ length: 9 }, (_, j) => edge(j / 8)), () => high, () => high - 0.045, 0.44, 0.68);
    row(k, (t) => along(b, t), edge, () => high - 0.05, i === n - 1 ? 1 : DROP + 0.04, long(b), 0.012);
  }
  south(k);
  north(k);
  edges(k);
}

export const PAVED: V2[] = [[-4.0, -766.3], [-4.8, -764.9], [-1.7, -764.7], [-1.1, -766], [0.43, -768.13], [1.03, -768.82], [1.8, -771.4], [0.28, -772.74], [-1.9, -770.1], [-2.2, -769.95], [-2.8, -769.1], [-3.3, -768.35], [-3.65, -767.4]];
export const LEAD: V2[] = [[-4.8, -764.9], [-1.7, -764.7], [-3.3, -760.6], [-4.2, -761.1], [-6, -761.9]];
export const TERRACE: V2[] = [[-2.1, -769.95], [-6.4, -773.45], [-4.05, -776.4], [0.28, -772.74]];
/** kerb of the yard to the road, from the garden on */
const KERB: V2[] = [[-3.3, -760.6], [-1.7, -764.7], [-1.1, -766], [0.43, -768.13], [1.03, -768.82], [1.8, -771.4]];
/** the same with the pavement before and after it: all along here the yard meets the street */
const MEETS: V2[] = [[-6, -761.9], [-4.2, -761.1], ...KERB, [1.0, -772.1]];
/** pavement above the stairs: level, but for the last steps to the kerb, which follows the street */
export function yardAt(x: number, z: number): number {
  let [near, at] = [2.5, YARD];
  for (let i = 0; i + 1 < MEETS.length; i++) {
    const [[ax, az], [bx, bz]] = [MEETS[i], MEETS[i + 1]], [dx, dz] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const [px, pz] = [ax + dx * t, az + dz * t], d = Math.hypot(px - x, pz - z);
    if (d < near) [near, at] = [d, street(px, pz) + 0.12];
  }
  return at + (YARD - at) * (near / 2.5);
}
/** a ring in triangles that follow `yardAt`, cut along lines a metre apart */
export function sloping(ring: V2[]): Array<[V3, V3, V3]> {
  const half = (r: V2[], axis: 0 | 1, v: number, above: boolean): V2[] => r.flatMap((a, i) => {
    const b = r[(i + 1) % r.length], [ia, ib] = [above ? a[axis] >= v : a[axis] <= v, above ? b[axis] >= v : b[axis] <= v];
    return [...(ia ? [a] : []), ...(ia !== ib ? [mix(a, b, (v - a[axis]) / (b[axis] - a[axis]))] : [])];
  });
  const [xs, zs] = [ring.map((q) => q[0]), ring.map((q) => q[1])], out: Array<[V3, V3, V3]> = [];
  for (let x = Math.floor(Math.min(...xs)); x < Math.max(...xs); x++)
    for (let z = Math.floor(Math.min(...zs)); z < Math.max(...zs); z++) {
      const c = half(half(half(half(ring, 0, x, true), 0, x + 1, false), 1, z, true), 1, z + 1, false).map(([u, w]): V3 => [u, yardAt(u, w), w]);
      const t = c.length < 3 ? [] : earcut(c.flatMap(([u, , w]) => [u, w]));
      for (let i = 0; i < t.length; i += 3) out.push([c[t[i]], c[t[i + 1]], c[t[i + 2]]]);
    }
  return out;
}
/** pavement above the stairs, with its kerb to the road */
function yard(k: StoneKit) {
  // it runs out into the pavement along the garden
  for (const ring of [PAVED, LEAD]) for (const [u, v, w] of sloping(ring)) face(k, PITCH, [u, v, w, u], UP);
  KERB.slice(1).forEach((b, i) => k.front(b, KERB[i], (len) => {
    const m = Math.max(1, Math.round(len / 1.1));
    for (let j = 0; j < m; j++) {
      const y = (t: number) => yardAt(...mix(b, KERB[i], t));
      const [t0, t1] = [j / m, (j + 1) / m];
      const light = 0.95 + 0.2 * k.rnd();
      const [x0, x1] = [t0 * len + 0.004, t1 * len - 0.004];
      k.quad('#9a978f', [x0, -2.9, 0], [x1, -2.9, 0], [x1, y(t1), 0], [x0, y(t0), 0], light);
      k.quad('#9a978f', [x0, y(t0), 0], [x1, y(t1), 0], [x1, y(t1), -0.16], [x0, y(t0), -0.16], light);
    }
  }));
  // slabs of the terrace beside the stairs
  pave(k, [[-2.1, -769.95], [-6.4, -773.45]], [[0.28, -772.74], [-4.05, -776.4]], (t) => yardAt(...mix([-2.1, -769.95], [-6.4, -773.45], t)), (t) => yardAt(...mix([0.28, -772.74], [-4.05, -776.4], t)), 0.5, 0.8, '#8f8c84');
}

/** wall of the garden, higher than the yard, ending in a pier at the white house; a door on the landing */
function south(k: StoneKit) {
  const [a, b]: V2[] = [[-4.1, -766.5], [-14.7, -771.88]];
  k.front(a, b, (len) => {
    const foot = (x: number) => (x < 6.7 ? YARD + ((REST - YARD) * x) / 6.7 : x < 8.5 ? REST : REST + ((FOOT - REST) * (x - 8.5)) / 4.1) - 0.3;
    const door: [number, number, number, number] = [7.05, 7.95, REST, REST + 2.1];
    const [d0, d1, d2, d3] = door;
    const pier = len - 1.05;
    k.sheet(JOINT, [[0, DEEP], [len, DEEP], [len, WALL_TOP - 0.1], [0, WALL_TOP - 0.1]], [[[d0, d2 - 0.2], [d0, d3], [d1, d3], [d1, d2 - 0.2]]], 0, 0.9);
    rubble(k, 0, pier, foot, WALL_TOP - 0.12, [[d0 - 0.18, d1 + 0.18, d2 - 1, d3 + 0.24]]);
    // buttress of rough blocks between door and pier
    k.box('#7b766c', 8.9, 9.55, DEEP, WALL_TOP - 0.55, 0, 0.13);
    rubble(k, 8.88, 9.57, foot, WALL_TOP - 0.55, [], { cell: 0.36, out: 0.1, z: 0.13 });
    k.box(COPE, 8.86, 9.6, WALL_TOP - 0.55, WALL_TOP - 0.47, 0, 0.26);
    // door: frame of three stones, leaf of sheet iron
    for (const [u, v, w, h] of [[d0 - 0.18, d0, d2 - 0.3, d3], [d1, d1 + 0.18, d2 - 0.3, d3], [d0 - 0.18, d1 + 0.18, d3, d3 + 0.24]]) k.box(COPE, u, v, w, h, -0.2, 0.05, 1.05);
    k.quad('#59625e', [d0, d2 - 0.2, -0.16], [d1, d2 - 0.2, -0.16], [d1, d3, -0.16], [d0, d3, -0.16]);
    k.fine(() => {
      for (const y of [0.12, 1.0, 1.92]) k.box('#68716d', d0 + 0.05, d1 - 0.05, d2 + y, d2 + y + 0.07, -0.16, -0.14);
      for (const x of [d0 + 0.05, d1 - 0.12]) k.box('#68716d', x, x + 0.07, d2 + 0.12, d2 + 1.99, -0.16, -0.14);
      k.limb(IRON, [d0 + 0.14, d2 + 1.02, -0.14], [d0 + 0.14, d2 + 1.02, -0.07], 0.014, 0.014, 6);
      k.limb(IRON, [d0 + 0.14, d2 + 1.02, -0.07], [d0 + 0.26, d2 + 1.02, -0.07], 0.012, 0.012, 6);
    });
    // pier at the end, large split blocks
    k.box('#7b766c', pier, len, DEEP, WALL_TOP - 0.1, -0.02, 0.14);
    rubble(k, pier, len, foot, WALL_TOP - 0.12, [], { cell: 0.42, out: 0.11, z: 0.14 });
    coping(k, pier + 0.03, WALL_TOP, -0.56, 0.1);
    k.at(pier - 0.04, 0, 0, 0, () => k.box(COPE, 0, len - pier + 0.12, WALL_TOP - 0.13, WALL_TOP + 0.03, -0.62, 0.28, 1.04));
    handrail(k, 0.35, YARD + 0.72, 6.65, REST + 0.98);
    handrail(k, 9.75, REST + 0.36, 10.75, REST - 0.14);
  });
  // its face toward the garden, and the end beside the house
  k.front([-14.45, -772.33 + 1], [-3.85, -766.05], (len) => {
    k.quad(JOINT, [0, DEEP, 0], [len, DEEP, 0], [len, WALL_TOP - 0.1, 0], [0, WALL_TOP - 0.1, 0], 0.9);
    rubble(k, 0, len, () => -3.9, WALL_TOP - 0.12, [], { cell: 0.32 });
  });
  k.front(b, [-14.42, -771.2], (len) => {
    k.quad(JOINT, [0, DEEP, 0], [len, DEEP, 0], [len, WALL_TOP - 0.1, 0], [0, WALL_TOP - 0.1, 0], 0.9);
    rubble(k, 0, len, () => FOOT - 0.3, WALL_TOP - 0.12, [], { cell: 0.36, out: 0.08 });
  });
  // it goes on along the yard, lower on that side
  const line: V2[] = [[-7.42, -758.36], [-6.3, -761.1], [-4.8, -764.9], [-4.1, -766.5]];
  for (let i = 0; i < 3; i++) for (const [p, q, out] of [[line[i + 1], line[i], true], [line[i], line[i + 1], false]] as Array<[V2, V2, boolean]>) k.front(p, q, (len) => {
    const z = out ? 0 : 0.4;
    k.quad(JOINT, [0, -4, z], [len, -4, z], [len, WALL_TOP - 0.1, z], [0, WALL_TOP - 0.1, z], 0.9);
    rubble(k, 0, len, () => (out ? -1.9 : -3.6), WALL_TOP - 0.12, [], { cell: 0.3, z });
    if (out) coping(k, len, WALL_TOP, -0.48, 0.08);
  });
}

/** terrace on the north side: its two walls and the railing */
function north(k: StoneKit) {
  const [p, q, r]: V2[] = [[-6.56, -773.51], [-4.12, -776.5], [-2.2, -769.98]];
  k.front(q, p, (len) => {
    k.quad(JOINT, [0, DEEP, 0], [len, DEEP, 0], [len, YARD - 0.1, 0], [0, YARD - 0.1, 0], 0.9);
    rubble(k, 0, len, () => REST - 0.1, YARD - 0.1, [[1.5, 2.62, -3.5, -1.78]]);
    for (const [u, v] of [[1.5, 1.75], [2.37, 2.62]]) rubble(k, u, v, () => -3.5, -2.7);
    eagle(k, 2.06, -2.7);
    coping(k, len + 0.04, YARD + 0.03, -0.42, 0.08, 0.13);
    bars(k, len, YARD + 0.03, -0.06);
    // the handrail of the stairs turns round the corner
    k.tube(IRON, [[len - 0.62, REST + 0.8, 0], [len - 0.6, REST + 0.92, 0.12], [len - 0.45, REST + 0.94, 0.17], [len + 0.17, REST + 0.94, 0.17]], 0.021, 7);
    // blue sign on the railing: way for people on foot
    k.at(len - 0.42, YARD + 0.36, 0, 0, () => {
      k.box('#e9ebec', -0.215, 0.215, 0, 0.56, -0.03, -0.012);
      k.quad('#2456a6', [-0.2, 0.015, -0.01], [0.2, 0.015, -0.01], [0.2, 0.545, -0.01], [-0.2, 0.545, -0.01]);
      k.fine(() => {
        for (const [x, h] of [[-0.06, 0.36], [0.09, 0.24]]) {
          k.sheet('#eef0f1', Array.from({ length: 10 }, (_, i): V2 => [x + Math.cos((i * Math.PI) / 5) * h * 0.1, 0.1 + h * 0.92 + Math.sin((i * Math.PI) / 5) * h * 0.1]), [], -0.007);
          k.sheet('#eef0f1', [[x - h * 0.17, 0.1 + h * 0.4], [x + h * 0.17, 0.1 + h * 0.4], [x + h * 0.13, 0.1 + h * 0.8], [x - h * 0.13, 0.1 + h * 0.8]], [], -0.007);
          for (const s of [-1, 1]) k.sheet('#eef0f1', [[x + s * h * 0.2 - h * 0.05, 0.1], [x + s * h * 0.2 + h * 0.05, 0.1], [x + s * h * 0.06 + h * 0.06, 0.1 + h * 0.42], [x + s * h * 0.06 - h * 0.06, 0.1 + h * 0.42]], [], -0.007);
        }
      });
    });
  });
  k.front(p, r, (len) => {
    k.quad(JOINT, [0, DEEP, 0], [len, DEEP, 0], [len, YARD - 0.1, 0], [0, YARD - 0.1, 0], 0.9);
    rubble(k, 0, len - 0.1, (x) => REST + ((YARD - REST) * x) / len - 0.35, YARD - 0.1);
    coping(k, len, YARD + 0.03, -0.42, 0.08, 0.13);
    bars(k, len - 0.05, YARD + 0.03, -0.06);
    handrail(k, 0.17, REST + 1.0, len - 0.25, YARD + 0.72);
  });
}

/** foot of the houses and kerb of the flower bed, up to the ground of the city around */
function edges(k: StoneKit) {
  const stone = (a: V2, b: V2, tread: (x: number) => number, out: number, up: number, tone: Tone) => k.front(a, b, (len) => {
    const n = Math.max(1, Math.round(len / 1.05));
    const e = [b[0] - a[0], b[1] - a[1]];
    const y = (f: number) => { const [x, z] = [a[0] + e[0] * f, a[1] + e[1] * f]; return Math.max(street(x, z) + 0.05, tread(x) + up); };
    for (let i = 0; i < n; i++) {
      const [f, g] = [i / n, (i + 1) / n];
      const [x0, x1] = [f * len + 0.004, g * len - 0.004];
      const light = 0.88 + 0.2 * k.rnd();
      k.quad(tone, [x0, DEEP, out], [x1, DEEP, out], [x1, y(g), out], [x0, y(f), out], light);
      k.quad(tone, [x0, y(f), out], [x1, y(g), out], [x1, y(g), -0.06], [x0, y(f), -0.06], light * 1.05);
      k.quad(tone, [x1, DEEP, -0.06], [x0, DEEP, -0.06], [x0, y(f), -0.06], [x1, y(g), -0.06], light);
    }
  });
  const broad = (from: number, to: number) => (x: number) => FOOT + (END - FOOT) * Math.min(1, Math.max(0, (x - from) / (to - from)));
  stone([-14.75, -771.41], [-24.46, -776.28], broad(-15.3, -29.4), 0.12, 0.16, '#6f6e6a');
  stone([-24.46, -776.28], [-29.45, -777.98], broad(-15.3, -29.4), 0.1, 0.16, '#6f6e6a');
  stone([-8.76, -780.19], [-4.1, -776.35], (x) => (x < -6.2 ? REST + ((FOOT - REST) * (-6.2 - x)) / 2.9 : REST), 0.1, 0.16, '#8b9089');
  stone([-20.82, -789.86], [-8.6, -780.22], broad(-9.2, -21), 0.05, 0.1, '#9a978f');
}
