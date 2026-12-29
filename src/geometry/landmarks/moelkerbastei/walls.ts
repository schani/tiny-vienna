import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3 } from '../../heroes/iconicKit';
import { hash } from '../schottenstift/kit';
import { ground, KERBS, WALL } from './ground';

/** The bastion's retaining wall towards Schreyvogelgasse, its parapet, the kerbs, the steps down to Schottengasse and the planted slope towards the Ring. */

const BRICK = ['#6e4839', '#7a5040', '#634235', '#574036', '#845b49', '#4d3b34', '#7b5443', '#684a3e'];
/** the tip and the wing towards the Ring were relaid in paler bricks */
const PALE = ['#a8704f', '#b57f5c', '#9a6146', '#c19472', '#8f5a43', '#ad7a5c', '#a06a50', '#b98a69'];
const ROLL = '#a59d8b';

export function bastion(p: Part) {
  const row = 0.082;
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  for (let i = 0; i + 1 < WALL.length; i++) {
    const [A, B] = [WALL[i], WALL[i + 1]];
    const [ax, az, , , ag, af, ap, roll] = A;
    const [bx, bz, , , bg, bf, bp] = B;
    // the full parapet begins at the tip of the bastion with an upright edge
    const pb = bp - ap > 0.5 ? ap : bp;
    const l = Math.hypot(bx - ax, bz - az);
    /** face at t along the stretch and height y: battered up to the ground behind, upright above; `out` stands proud */
    const [ox, oz] = [-(bz - az) / l, (bx - ax) / l];
    const at = (t: number, y: number, out = 0): V3 => {
      const [g, f] = [lerp(ag, bg, t), lerp(af, bf, t)];
      const k = Math.max(0, Math.min(1.15, (g - y) / Math.max(0.3, g - f)));
      const [tx, tz] = [lerp(ax, bx, t), lerp(az, bz, t)];
      const [fx, fz] = [lerp(A[2], B[2], t), lerp(A[3], B[3], t)];
      return [tx + (fx - tx) * k + ox * out, y, tz + (fz - tz) * k + oz * out];
    };
    const top = (t: number) => lerp(ag, bg, t) + lerp(ap, pb, t);
    // paler bricks thin out where the old wall begins
    const pale = roll ? Math.max(0, Math.min(1, (-588 - ax) / 4)) : 1;
    const steps = [0, 0.5, 1];
    for (let s = 0; s < 2; s++) {
      const [t, u] = [steps[s], steps[s + 1]];
      const [f0, f1, g0, g1] = [lerp(af, bf, t) - 0.7, lerp(af, bf, u) - 0.7, lerp(ag, bg, t), lerp(ag, bg, u)];
      const back = pale > 0.5 ? '#a08c76' : '#5e4c42';
      for (let k = 0; k < 5; k++) p.quad(back, at(t, f0 + ((g0 - f0) * k) / 5), at(u, f1 + ((g1 - f1) * k) / 5), at(u, f1 + ((g1 - f1) * (k + 1)) / 5), at(t, f0 + ((g0 - f0) * (k + 1)) / 5));
      p.quad(back, at(t, g0), at(u, g1), at(u, top(u)), at(t, top(t)));
    }
    // brick by brick, a finger's breadth proud of the joints
    const n = Math.max(1, Math.round(l / 0.3));
    const [y0, y1] = [Math.floor((Math.min(af, bf) - 0.15) / row), Math.ceil(Math.max(top(0), top(1)) / row)];
    p.detail(row, () => {
      for (let j = y0; j < y1; j++) for (let k = 0; k <= n; k++) {
        const shift = j % 2 ? 0.5 : 0;
        const [t, u] = [Math.max(0, (k - shift + 0.03) / n), Math.min(1, (k + 1 - shift - 0.03) / n)];
        if (u - t < 0.02 / n) continue;
        const [lo, hi] = [j * row + 0.006, (j + 1) * row - 0.006];
        const cap = Math.min(top(t), top(u));
        if (lo > cap - 0.03) continue;
        // the stone roll interrupts the courses
        const g = lerp(ag, bg, (t + u) / 2);
        if (roll && lo > g - 0.2 && hi < g + 0.02) continue;
        const r = hash(j * 3.7 + i, k * 1.9);
        if (r > 0.985) continue;
        const c = r > 0.965 ? '#9c8674' : (hash(k * 5 + i, j * 3) < pale ? PALE : BRICK)[Math.floor(hash(k + i * 7, j) * BRICK.length)];
        // damp darkens the courses under the roll and at the foot
        const damp = Math.min(1, 0.74 + 0.3 * Math.min(Math.abs(g - lo) / 1.6, 1)) * (0.92 + 0.14 * r);
        p.quad(c, at(t, lo, 0.02), at(u, lo, 0.02), at(u, Math.min(hi, cap), 0.02), at(t, Math.min(hi, cap), 0.02), damp);
      }
    });
    // roll of pale stone, blocks of about a metre and a half
    const stone: Pt2[] = [[0, -0.2], [0.07, -0.19], [0.13, -0.13], [0.15, -0.05], [0.13, 0.03], [0.06, 0.07], [0, 0.08]];
    for (let k = 0; roll && k + 1 < stone.length; k++) {
      const [[d, y], [e, v]] = [stone[k], stone[k + 1]];
      p.quad(ROLL, at(0.004, ag + y, d), at(0.996, bg + y, d), at(0.996, bg + v, e), at(0.004, ag + v, e), 0.9 + 0.14 * hash(i, 5));
    }
    // parapet: inner face, coping of dark slabs
    const [ha, hb] = [top(0), top(1)];
    const inn = (t: number, y: number, d: number): V3 => [lerp(ax, bx, t) - ox * d, y, lerp(az, bz, t) - oz * d];
    const thick = 0.42;
    p.quad('#6b4a3c', inn(1, bg - 0.3, thick), inn(0, ag - 0.3, thick), inn(0, ha, thick), inn(1, hb, thick));
    if (ha - ag > 0.6) p.detail(row, () => {
      for (let y = 0; y < (ha - ag) / row; y++) for (let k = 0; k < n; k++) {
        const [t, u] = [Math.max(0, (k + (y % 2 ? 0.5 : 0) + 0.03) / n), Math.min(1, (k + (y % 2 ? 0.5 : 0) + 0.97) / n)];
        const [v, w] = [lerp(ag, bg, t) + y * row, lerp(ag, bg, u) + y * row];
        if (v + row > lerp(ha, hb, t)) continue;
        p.quad(y < 3 ? '#a2937c' : ['#8d5a48', '#7f5142', '#96604c', '#74493c'][Math.floor(hash(k + i, y + 40) * 4)], inn(u, w + 0.006, thick + 0.01), inn(t, v + 0.006, thick + 0.01), inn(t, v + row - 0.006, thick + 0.01), inn(u, w + row - 0.006, thick + 0.01), 0.95);
      }
    });
    const cop = (t: number, y: number, d: number) => inn(t, y, d);
    const c = ha - ag > 0.6 ? '#56524b' : roll ? '#8f887a' : '#7b5a49';
    if (bp - ap > 0.5) { const [t0, t1] = [inn(1, hb, -0.06), inn(1, hb, thick + 0.05)]; p.quad('#7f5645', t0, t1, [t1[0], bg + bp + 0.13, t1[2]], [t0[0], bg + bp + 0.13, t0[2]]); p.quad('#7f5645', t1, t0, [t0[0], bg + bp + 0.13, t0[2]], [t1[0], bg + bp + 0.13, t1[2]]); }
    const [e0, e1] = [0.006, 0.994];
    p.quad(c, cop(e0, ha, -0.07), cop(e1, hb, -0.07), cop(e1, hb + 0.1, -0.05), cop(e0, ha + 0.1, -0.05));
    p.quad(c, cop(e0, ha + 0.1, -0.05), cop(e1, hb + 0.1, -0.05), cop(e1, hb + 0.13, thick + 0.05), cop(e0, ha + 0.13, thick + 0.05));
    p.quad(c, cop(e1, hb, thick + 0.07), cop(e0, ha, thick + 0.07), cop(e0, ha + 0.13, thick + 0.05), cop(e1, hb + 0.13, thick + 0.05));
    p.quad(c, cop(e1, hb, -0.07), cop(e0, ha, -0.07), cop(e0, ha, thick + 0.07), cop(e1, hb, thick + 0.07), 0.6);
  }
  // end of the wall at the foot of the ramp
  for (const [w, s] of [[WALL[0], -1], [WALL[WALL.length - 1], 1]] as const) {
    const v = s < 0 ? WALL[1] : WALL[WALL.length - 2];
    const l = Math.hypot(w[0] - v[0], w[1] - v[1]);
    const [ux, uz] = [(w[0] - v[0]) / l, (w[1] - v[1]) / l];
    const [nx, nz] = s > 0 ? [-uz, ux] : [uz, -ux];
    const h = w[4] + w[6] + 0.13;
    const c = (d: number, y: number): V3 => [w[0] + nx * d, y, w[1] + nz * d];
    const q = [c(0.25, w[5] - 0.6), c(-0.49, w[5] - 0.6), c(-0.49, h), c(0.07, h)] as const;
    p.quad('#6b4a3c', q[0], q[1], q[2], q[3]);
    p.quad('#6b4a3c', q[1], q[0], q[3], q[2]);
  }
  railing(p);
}

/** iron rails where the ramp still stands high over the bed and the parapet is only a kerb */
function railing(p: Part) {
  const m = 'metal#33383a';
  const pts = WALL.filter((w) => w[0] > -544 && w[4] - w[5] > 0.55).map((w): V3 => [w[0], w[4] + w[6] + 0.12, w[1]]);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    p.limb(m, a, [a[0], a[1] + 0.72, a[2]], 0.022, 0.022, 6);
    for (const h of [0.36, 0.7]) p.limb(m, [a[0], a[1] + h, a[2]], [b[0], b[1] + h, b[2]], h > 0.5 ? 0.025 : 0.014, h > 0.5 ? 0.025 : 0.014, 6);
  }
  const e = pts[pts.length - 1];
  p.limb(m, e, [e[0], e[1] + 0.72, e[2]], 0.022, 0.022, 6);
}

/** granite kerb along points, following the ground: stones a metre long */
export function kerb(p: Part, line: Pt2[], h = 0.1, m: Mat = '#9b968b') {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 0.02) continue;
    const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const n = Math.max(1, Math.round(l / 1.05));
    for (let k = 0; k < n; k++) {
      const [s, t] = [(l * k) / n + 0.006, (l * (k + 1)) / n - 0.006];
      const at = (d: number, w: number, y: number): V3 => { const [x, z] = [a[0] + ux * d - uz * w, a[1] + uz * d + ux * w]; return [x, ground(a[0] + ux * d, a[1] + uz * d) + y, z]; };
      const light = 0.9 + 0.16 * hash(i * 13 + k, l);
      for (const w of [-0.1, 0.1]) {
        const [u, v] = w < 0 ? [t, s] : [s, t];
        p.quad(m, at(u, w, -0.1), at(v, w, -0.1), at(v, w, h), at(u, w, h), light * 0.95);
      }
      p.up(m, at(s, -0.1, h), at(t, -0.1, h), at(t, 0.1, h));
      p.up(m, at(s, -0.1, h), at(t, 0.1, h), at(s, 0.1, h));
    }
  }
}
export const kerbs = (p: Part) => { for (const k of KERBS) kerb(p, k); };

/** Mölker Steig: two flights beside the Melkerhof, with a planted strip between them and the house */
export function steps(p: Part) {
  const [a, b]: [Pt2, Pt2] = [[-522.35, -727.16], [-512.1, -732.24]];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  // w runs from the outer edge towards the Melkerhof
  const [wx, wz] = [-uz, ux];
  const at = (d: number, w: number, y: number): V3 => [a[0] + ux * d + wx * w, y, a[1] + uz * d + wz * w];
  const [high, low, width] = [6.02, 0.3, 1.4];
  const flight = [[0.15, 5.15, high, (high + low) / 2], [6.15, 11.15, (high + low) / 2, low]];
  const stone = '#a39c8d';
  const n = 18;
  /** walking line, for rails and side walls */
  const y = (d: number) => { for (const [d0, d1, y0, y1] of flight) { if (d < d0) return y0; if (d <= d1) return y0 + ((y1 - y0) * (d - d0)) / (d1 - d0); } return low; };
  for (const [d0, d1, y0, y1] of flight) {
    const [t, r] = [(d1 - d0) / n, (y0 - y1) / n];
    for (let i = 0; i < n; i++) {
      const [d, h] = [d0 + i * t, y0 - i * r];
      const light = 0.92 + 0.14 * hash(i, d0);
      p.up(stone, at(d, 0, h - r), at(d + t + 0.03, 0, h - r), at(d + t + 0.03, width, h - r));
      p.up(stone, at(d, 0, h - r), at(d + t + 0.03, width, h - r), at(d, width, h - r));
      p.quad(stone, at(d, width, h - r), at(d, 0, h - r), at(d, 0, h), at(d, width, h), light * 0.85);
    }
  }
  const mid = (high + low) / 2;
  for (const [d0, d1, h] of [[-0.6, 0.15, high], [5.15, 6.15, mid]]) { p.up(stone, at(d0, 0, h), at(d1, 0, h), at(d1, width, h)); p.up(stone, at(d0, 0, h), at(d1, width, h), at(d0, width, h)); }
  // side walls with slabs, seen from both sides
  for (const w of [-0.22, width + 0.04]) for (let k = 0; k < 24; k++) {
    const [s, t] = [(k / 24) * 11.4 - 0.2, ((k + 1) / 24) * 11.4 - 0.2];
    const [h, g] = [y(s) + 0.22, y(t) + 0.22];
    p.quad('#8d8577', at(t, w, low - 0.8), at(s, w, low - 0.8), at(s, w, h), at(t, w, g));
    p.quad('#8d8577', at(s, w + 0.18, low - 0.8), at(t, w + 0.18, low - 0.8), at(t, w + 0.18, g), at(s, w + 0.18, h));
    p.up('#b3ab9a', at(s, w - 0.03, h), at(t, w - 0.03, g), at(t, w + 0.21, g));
    p.up('#b3ab9a', at(s, w - 0.03, h), at(t, w + 0.21, g), at(s, w + 0.21, h));
  }
  // rails
  const iron = 'metal#2f3436';
  for (const w of [-0.13, width + 0.13]) {
    const post = Array.from({ length: 12 }, (_, i) => -0.1 + i * 1.02);
    post.forEach((d, i) => {
      const [h, e] = [y(d) + 0.2, post[i + 1]];
      p.limb(iron, at(d, w, h), at(d, w, h + 0.85), 0.018, 0.018, 6);
      if (e === undefined) return;
      const g = y(e) + 0.2;
      p.limb(iron, at(d, w, h + 0.85), at(e, w, g + 0.85), 0.024, 0.024, 6);
      p.limb(iron, at(d, w, h + 0.1), at(e, w, g + 0.1), 0.012, 0.012, 5);
      for (let j = 1; j < 8; j++) { const f = d + ((e - d) * j) / 8; const q = h + ((g - h) * j) / 8; p.limb(iron, at(f, w, q + 0.1), at(f, w, q + 0.85), 0.008, 0.008, 4); }
    });
  }
  // brick terraces with stone slabs between the steps and the house, each with a rail and a little green
  const n2 = 6;
  for (let k = 0; k < n2; k++) {
    const [s, t] = [0.2 + (k * 11) / n2, 0.2 + ((k + 1) * 11) / n2];
    const h = high - 0.25 - (k * (high - 0.9)) / (n2 - 1);
    const [w0, w1] = [width + 0.2, 2.62];
    // front towards the street below
    p.quad('#6d4c3d', at(t, w1, low - 0.8), at(t, w0, low - 0.8), at(t, w0, h), at(t, w1, h));
    p.detail(0.08, () => { for (let j = 0; j < 14; j++) for (let i = 0; i < 4; i++) { const [a0, a1] = [w1 - 0.02 - (i + (j % 2) / 2) * 0.27, w1 - 0.27 - (i + (j % 2) / 2) * 0.27]; if (a1 < w0) continue; const y0 = h - 0.24 - j * 0.082; if (y0 < h - 1.15) continue; const q = (w: number, v: number): V3 => at(t + 0.012, w, v); p.quad(BRICK[(i * 3 + j * 5 + k) % BRICK.length], q(a0, y0), q(a1, y0), q(a1, y0 + 0.07), q(a0, y0 + 0.07)); } });
    p.up('#59603a', at(s, w0, h + 0.02), at(t - 0.3, w0, h + 0.02), at(t - 0.3, w1, h + 0.02)); p.up('#59603a', at(s, w0, h + 0.02), at(t - 0.3, w1, h + 0.02), at(s, w1, h + 0.02));
    p.up('#a8a190', at(t - 0.34, w0, h + 0.1), at(t + 0.06, w0, h + 0.1), at(t + 0.06, w1, h + 0.1)); p.up('#a8a190', at(t - 0.34, w0, h + 0.1), at(t + 0.06, w1, h + 0.1), at(t - 0.34, w1, h + 0.1));
    p.quad('#a8a190', at(t + 0.06, w1, h - 0.06), at(t + 0.06, w0, h - 0.06), at(t + 0.06, w0, h + 0.1), at(t + 0.06, w1, h + 0.1));
    for (const u of [0.12, 0.86]) p.limb(iron, at(t - 0.04, w0 + 0.06, h + u), at(t - 0.04, w1 - 0.04, h + u), 0.014, 0.014, 5);
    for (let i = 0; i <= 6; i++) { const w = w0 + 0.06 + ((w1 - w0 - 0.1) * i) / 6; p.limb(iron, at(t - 0.04, w, h + 0.1), at(t - 0.04, w, h + 0.86), 0.008, 0.008, 4); }
    for (let i = 0; i < 3; i++) p.ball(['#4e6233', '#5d7140', '#6b7c45'][(k + i) % 3], at(s + 0.3 + i * 0.45, w0 + 0.3 + 0.35 * hash(k, i), h + 0.12), [0.26, 0.2 + 0.14 * hash(i, k), 0.26], 6);
  }
}

/** little garden high above Schottengasse, held by brick walls beside the steps */
export function garden(p: Part) {
  const top = 6.1;
  const edge: Pt2[] = [[-523.0, -727.09], [-513.34, -731.87], [-513.6, -732.38], [-515.76, -733.59], [-516.0, -734.0]];
  const row = 0.082;
  for (let i = 0; i + 1 < edge.length; i++) p.on(edge[i], edge[i + 1], (q, l) => {
    q.flat('#5a4438', 0, l, -0.6, top, 0);
    // nobody sees the courses behind the steps
    const first = i ? 0 : 3;
    q.detail(row, () => { for (let j = first; j < top / row - 1; j++) for (let k = 0, n = Math.max(1, Math.round(l / 0.3)); k <= n; k++) {
      const [a, b] = [Math.max(0, ((k - (j % 2) / 2 + 0.03) / n) * l), Math.min(l, ((k + 1 - (j % 2) / 2 - 0.03) / n) * l)];
      if (b - a > 0.03 && hash(j + i, k) > 0.012) q.flat(BRICK[Math.floor(hash(k + 11 * i, j) * BRICK.length)], a, b, j * row + 0.006, (j + 1) * row - 0.006, 0.012);
    } });
    q.box('#7d776b', -0.05, l + 0.05, top, top + 0.1, -0.34, 0.06, true);
    // iron rail on the slab
    const m = 'metal#2f3436';
    for (let x = 0; x <= l; x += l / Math.max(1, Math.round(l / 1.6))) q.limb(m, [x, top + 0.1, -0.14], [x, top + 0.95, -0.14], 0.02, 0.02, 6);
    for (const y of [0.45, 0.92]) q.limb(m, [0, top + y, -0.14], [l, top + y, -0.14], 0.016, 0.016, 6);
  });
}

/** ivy and low shrubs on the slope; the trees come from the city's register */
export function shrubs(p: Part, rings: Pt2[][]) {
  const inside = (r: Pt2[], x: number, z: number) => { let k = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) k = !k; return k; };
  const tint = ['#46592f', '#546a38', '#627843', '#3f5130', '#6f7c48'];
  for (const r of rings) {
    const [xs, zs] = [r.map((q) => q[0]), r.map((q) => q[1])];
    for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.95) for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.95) {
      const [u, v] = [x + 0.9 * (hash(x, z) - 0.5), z + 0.9 * (hash(z, x) - 0.5)];
      if (hash(x * 2, z) < 0.3 || !inside(r, u, v) || !inside(r, u + 0.4, v) || !inside(r, u - 0.4, v) || !inside(r, u, v + 0.4) || !inside(r, u, v - 0.4)) continue;
      const s = 0.25 + 0.5 * hash(u, v) ** 2;
      const y = ground(u, v);
      const c = Math.floor(hash(v, u) * 5);
      // a mound of single leaves, thinner at its rim
      p.detail(0.12, () => { for (let k = 0; k < 26 + 30 * s; k++) {
        const [a, d, h] = [hash(k, u) * Math.PI * 2, Math.sqrt(hash(k, v)) * s * 1.35, hash(k * 3, u + v)];
        const o: V3 = [u + Math.cos(a) * d, y + 0.04 + (1 - (d / (s * 1.4)) ** 2) * s * (0.35 + 0.95 * h), v + Math.sin(a) * d];
        const [w, t, e] = [0.09 + 0.07 * hash(k, 5), hash(k, 8) * Math.PI * 2, 0.5 * (hash(k, 9) - 0.3)];
        const at = (f: number, g: number): V3 => [o[0] + (Math.cos(t) * f - Math.sin(t) * g) * w, o[1] + (e * f + 0.25 * g) * w, o[2] + (Math.sin(t) * f + Math.cos(t) * g) * w];
        const m = tint[(c + (k % 3 === 0 ? 1 : 0)) % 5];
        const q = [at(1.2, 0), at(0, 0.7), at(-1, 0), at(0, -0.7)] as const;
        const shade = 0.72 + 0.4 * h;
        p.tri(m, q[0], q[1], q[2], shade); p.tri(m, q[0], q[2], q[3], shade);
        p.tri(m, q[2], q[1], q[0], shade * 0.8); p.tri(m, q[3], q[2], q[0], shade * 0.8);
      } });
    }
  }
}
