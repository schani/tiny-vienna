import earcut from 'earcut';
import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { shrub } from '../../heroes/palaceKit';
import { hash } from '../schottenstift/kit';
import { ALL_STEPS, BEDS, CORNER, CORNER_WALL, edge, type Face, type Flight, FLIGHTS, FOOT, LANDING, LOWER, mix, PAVEMENT, pavement, PLATFORM, PORCH, REST, SHELF, SHELF_RING, SIDE, square, STREET, STREET_WALL, topAt, tread, type Wall, WALLS, YARD, YARD_RING, YARD_STEPS } from './form';

/**
 * Terrace round the church, the Ruprechtsstiege and the yard with the way into the Jazzland. Looks from "Wien 01 Ruprechtsstiege a", "Wien 01 Jazzland
 * a 01" and "02" and "Ruprechtskirche - panoramio (2)" on Commons, the gate from the church's own photographs.
 */
const GREEN: Mat = 'metal#2f5a49';
const BLUE: Mat = 'metal#3f5358';
const FACE: Record<Face, string> = { pebble: '#8b8576', white: '#d3d0c8', smooth: '#8f897c', stone: '#8d8472', ashlar: '#a59b86' };
const COPING = '#a49e90';
const TREAD = '#8f8b83';
const RAMP = '#a8a398';
const IVY = ['#4c6a34', '#5d7f3c', '#6c8c48', '#3f5a2c'];
const PLUM = ['#4a2732', '#5a2f3b', '#3c222b'];

const inside = (r: Pt2[], x: number, z: number): boolean => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
};
/** quad turned so that it looks towards d */
function face(p: Part, m: Mat, a: V3, b: V3, c: V3, e: V3, d: V3, light = 1) {
  const [u, v] = [[c[0] - a[0], c[1] - a[1], c[2] - a[2]], [e[0] - b[0], e[1] - b[1], e[2] - b[2]]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] >= 0) p.quad(m, a, b, c, e, light);
  else p.quad(m, e, c, b, a, light);
}
const TOP: V3 = [0, 1, 0];

/** stones laid on uneven ground: a dark bed, and each stone by itself; `dir` turns the courses */
function laid(p: Part, ring: Pt2[], y: (x: number, z: number) => number, o: { w: number; d: number; dir: number; tones: string[]; bed: string; gap?: number; cell?: number; free?: (x: number, z: number) => boolean }) {
  // the bed: pieces small enough to follow the slopes
  const cell = o.cell ?? 0;
  const [xs, zs] = [ring.map((q) => q[0]), ring.map((q) => q[1])];
  const clip = (r: Pt2[], axis: 0 | 1, at: number, above: boolean): Pt2[] => r.flatMap((a, i) => {
    const b = r[(i + 1) % r.length];
    const [ia, ib] = [above ? a[axis] >= at : a[axis] <= at, above ? b[axis] >= at : b[axis] <= at];
    const cross = (): Pt2 => mix(a, b, (at - a[axis]) / (b[axis] - a[axis]));
    return ia ? (ib ? [a] : [a, cross()]) : ib ? [cross()] : [];
  });
  p.curve(() => {
    const put = (r: Pt2[]) => { if (r.length > 2) { const t = earcut(r.flat()); for (let i = 0; i < t.length; i += 3) p.up(o.bed, ...([0, 1, 2].map((k): V3 => { const [x, z] = r[t[i + k]]; return [x, y(x, z), z]; }) as [V3, V3, V3])); } };
    if (!cell) put(ring);
    else for (let x = Math.min(...xs); x < Math.max(...xs); x += cell) {
      const strip = clip(clip(ring, 0, x, true), 0, x + cell, false);
      for (let z = Math.min(...zs); z < Math.max(...zs); z += cell) put(clip(clip(strip, 1, z, true), 1, z + cell, false));
    }
  });
  const [c, s] = [Math.cos(o.dir), Math.sin(o.dir)];
  const [cx, cz] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...zs) + Math.max(...zs)) / 2];
  const r = Math.hypot(Math.max(...xs) - cx, Math.max(...zs) - cz);
  const g = o.gap ?? 0.012;
  p.detail(o.d, () => {
    for (let j = -Math.ceil(r / o.d); j < r / o.d; j++) for (let i = -Math.ceil(r / o.w); i < r / o.w; i++) {
      const [u, v] = [(i + (j % 2 ? 0.5 : 0)) * o.w, j * o.d];
      const at = (a: number, b: number): Pt2 => [cx + a * c - b * s, cz + a * s + b * c];
      const q = [at(u + g, v + g), at(u + o.w - g, v + g), at(u + o.w - g, v + o.d - g), at(u + g, v + o.d - g)];
      if (!q.every(([x, z]) => inside(ring, x, z)) || (o.free && !o.free(...at(u + o.w / 2, v + o.d / 2)))) continue;
      const h = hash(i * 1.7 + cx, j * 2.3);
      const k = 0.006 + 0.012 * hash(j, i);
      const [a, b, d, e] = q.map(([x, z]): V3 => [x, y(x, z) + k, z]);
      face(p, o.tones[Math.floor(h * o.tones.length)], a, b, d, e, TOP, 0.9 + 0.16 * hash(i, j + 5));
    }
  });
}

/** stone steps, each a block with its worn edge; the ramps for prams beside them */
function steps(p: Part, f: Flight, tone = TREAD) {
  const w = Math.hypot(f.head[0][0] - f.head[1][0], f.head[0][1] - f.head[1][1]);
  const drop = (f.y0 - f.y1) / (f.n + 1);
  const mid = (q: [Pt2, Pt2]): Pt2 => mix(q[0], q[1], 0.5);
  const [h, l] = [mid(f.head), mid(f.foot)];
  const run = Math.hypot(l[0] - h[0], l[1] - h[1]);
  const down: V3 = [(l[0] - h[0]) / run, 0, (l[1] - h[1]) / run];
  /** line of edge i, out to the far side of the lane */
  const line = (i: number): [Pt2, Pt2] => { const [a, b] = edge(f, i); return [a, f.lane ? mix(f.lane[0], f.lane[1], i / f.n) : b]; };
  const pieces = Math.max(1, Math.round((w + (f.lane ? 1 : 0)) / 1.6));
  for (let i = 0; i <= f.n; i++) {
    const [a, b] = line(i);
    const [c, d] = i < f.n ? line(i + 1) : [mix(a, line(i - 1)[0], -0.02), mix(b, line(i - 1)[1], -0.02)];
    const [hi, lo] = [f.y0 - drop * i, f.y0 - drop * (i + 1)];
    for (let k = 0; k < pieces; k++) {
      const [t, u] = [k / pieces, (k + 1) / pieces];
      const [q0, q1, q2, q3] = [mix(a, b, t), mix(a, b, u), mix(c, d, u), mix(c, d, t)];
      const v = 0.92 + 0.14 * hash(i * 3 + k, f.n + f.y0);
      const out = 0.02;
      const [e0, e1] = [q0, q1].map((q): Pt2 => [q[0] + down[0] * out, q[1] + down[2] * out]);
      // riser, the edge standing out over it, and the tread below
      face(p, tone, [q0[0], lo - 0.03, q0[1]], [q1[0], lo - 0.03, q1[1]], [q1[0], hi - 0.045, q1[1]], [q0[0], hi - 0.045, q0[1]], down, v * 0.86);
      face(p, tone, [e0[0], hi - 0.045, e0[1]], [e1[0], hi - 0.045, e1[1]], [e1[0], hi - 0.008, e1[1]], [e0[0], hi - 0.008, e0[1]], down, v * 1.02);
      face(p, tone, [e0[0], hi - 0.008, e0[1]], [e1[0], hi - 0.008, e1[1]], [q1[0] - down[0] * 0.03, hi, q1[1] - down[2] * 0.03], [q0[0] - down[0] * 0.03, hi, q0[1] - down[2] * 0.03], TOP, v * 1.12);
      if (i < f.n) face(p, tone, [q0[0], lo, q0[1]], [q1[0], lo, q1[1]], [q2[0], lo, q2[1]], [q3[0], lo, q3[1]], TOP, v);
    }
    // the joints between the blocks
    p.detail(0.02, () => { for (let k = 1; k < pieces; k++) { const q = mix(a, b, k / pieces); const e: Pt2 = [q[0] + (b[0] - a[0]) * 0.004, q[1] + (b[1] - a[1]) * 0.004]; face(p, '#55524c', [q[0] + down[0] * 0.023, lo, q[1] + down[2] * 0.023], [e[0] + down[0] * 0.023, lo, e[1] + down[2] * 0.023], [e[0] + down[0] * 0.023, hi - 0.01, e[1] + down[2] * 0.023], [q[0] + down[0] * 0.023, hi - 0.01, q[1] + down[2] * 0.023], down); } });
  }
  if (!f.lane) return;
  // two smooth strips in line with the edges, steps between them
  const [A0, A1] = [edge(f, 0)[1], edge(f, f.n)[1]];
  for (const [s, e] of [[0, 0.31], [0.69, 1]]) {
    const [a, b, c, d] = [mix(A0, f.lane[0], s), mix(A0, f.lane[0], e), mix(A1, f.lane[1], e), mix(A1, f.lane[1], s)];
    const [y0, y1] = [f.y0 + 0.012, f.y1 + drop + 0.012];
    const end = (q: Pt2): V3 => [q[0] + (down[0] * run) / f.n, f.y1 + 0.004, q[1] + (down[2] * run) / f.n];
    face(p, RAMP, [a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], TOP);
    face(p, RAMP, [d[0], y1, d[1]], [c[0], y1, c[1]], end(c), end(d), TOP, 0.96);
    for (const [q, r] of [[a, d], [b, c]] as Array<[Pt2, Pt2]>) {
      const side: V3 = q === a ? [a[0] - b[0], 0, a[1] - b[1]] : [b[0] - a[0], 0, b[1] - a[1]];
      face(p, RAMP, [q[0], y0 - drop - 0.02, q[1]], [r[0], y1 - drop - 0.02, r[1]], [r[0], y1, r[1]], [q[0], y0, q[1]], side, 0.8);
    }
  }
}

/** pebbles of washed concrete, or stones of a rough wall, standing out of the face */
function grain(q: Part, w: Wall, len: number, m: Face, free: (x: number, y: number) => boolean) {
  const lip = w.lip ? 0.12 : 0.02;
  if (m === 'pebble') q.detail(0.03, () => {
    const s = 0.1;
    for (let y = w.foot; y < 2; y += s) for (let x = 0.02; x < len - 0.08; x += s) {
      const [a, b] = [x + s * 0.9 * (hash(x * 9, y * 7) - 0.5), y + s * 0.9 * (hash(y * 5, x * 3) - 0.5)];
      if (a < 0.01) continue;
      if (b + 0.05 > topAt(w, a) - lip - 0.02 || !free(a, b)) continue;
      const r = 0.036 + 0.024 * hash(a, b);
      const tone = ['#a39c8b', '#857e6f', '#b0a998', '#948c7b', '#7c7568'][Math.floor(hash(b * 3, a * 5) * 5)];
      q.quad(tone, [a, b, 0.002], [a + r * 1.3, b + r * 0.2, 0.002], [a + r * 1.2, b + r * 1.1, 0.016], [a + r * 0.1, b + r, 0.016]);
    }
  });
  if (m === 'stone') q.detail(0.1, () => {
    for (let j = 0, y = w.foot; y < 1.4; j++) {
      const h = 0.24 + 0.2 * hash(j, len);
      for (let x = 0.02 + 0.1 * hash(j, 4); x < len - 0.12;) {
        const l = Math.min(len - x, 0.26 + 0.42 * hash(j * 7, x));
        if (y + h < topAt(w, x + l / 2) - 0.02 && l > 0.1) {
          const [jx, jy] = [0.05 * (hash(x, y) - 0.5), 0.07 * (hash(y, x) - 0.5)];
          const tone = ['#938976', '#80776a', '#a2947d', '#8a7a68', '#74705f'][Math.floor(hash(x * 3, j) * 5)];
          const [x0, x1, y0, y1] = [x + 0.012, x + l - 0.012, y + 0.012, y + h - 0.012];
          const rim: V3[] = [[x0 + 0.03, y0, 0.004], [x1 - 0.05 - jx, y0 + jy * 0.3, 0.004], [x1, y0 + h * 0.4, 0.004], [x1 - 0.04, y1, 0.004], [x0 + 0.06 + jx, y1 + jy * 0.2, 0.004], [x0, y0 + h * 0.55, 0.004]];
          const [cx, cy] = [(x0 + x1) / 2, (y0 + y1) / 2];
          const top = rim.map(([a, b]): V3 => [cx + (a - cx) * 0.8, cy + (b - cy) * 0.78, 0.045 + 0.02 * hash(a, b)]);
          for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; q.quad(tone, rim[k], rim[n], top[n], top[k], 0.86); q.tri(tone, top[k], top[n], [cx, cy, 0.066], 0.95 + 0.12 * hash(x, j + 2)); }
        }
        x += l;
      }
      y += h;
    }
  });
  if (m === 'ashlar') for (let j = 0, y = w.foot; y < 0; j++, y += 0.42) for (let x = j % 2 ? -0.45 : 0; x < len; x += 0.9) {
    const [x0, x1, y1] = [Math.max(0, x) + 0.008, Math.min(len, x + 0.9) - 0.008, Math.min(y + 0.41, topAt(w, 0))];
    if (x1 - x0 > 0.05 && y1 - y > 0.05) q.box(FACE.ashlar, x0, x1, y, y1, 0, 0.035, false, 0.86 + 0.24 * hash(j, x));
  }
}

function wall(p: Part, w: Wall, hole?: [x0: number, x1: number, y1: number]) {
  p.on(w.a, w.b, (q, len) => {
    const m = FACE[w.m];
    const cuts = typeof w.top === 'number' ? [0, len] : [...w.top.map((t) => Math.min(len, t[0])), len].filter((x, i, all) => !i || x > all[i - 1] + 0.01);
    if (cuts[0] > 0) cuts.unshift(0);
    if (hole) cuts.push(hole[0], hole[1]);
    cuts.sort((a, b) => a - b);
    const h = w.lip ? 0.12 : 0;
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [a, b] = [cuts[i], cuts[i + 1]];
      const [ya, yb] = [topAt(w, a), topAt(w, b)];
      const open = hole && a >= hole[0] - 0.001 && b <= hole[1] + 0.001;
      const lo = open ? hole[2] : w.foot;
      // the smooth walls were cast board by board
      q.quad(m, [a, lo, 0], [b, lo, 0], [b, yb - h, 0], [a, ya - h, 0]);
      q.quad(m, [b, w.foot, -w.t], [a, w.foot, -w.t], [a, ya - h, -w.t], [b, yb - h, -w.t], 0.94);
      if (!w.lip) { q.quad(m, [a, ya, 0], [b, yb, 0], [b, yb, -w.t], [a, ya, -w.t], 1.05); continue; }
      const l = w.lip;
      const n = Math.max(1, Math.round((b - a) / 1.9));
      for (let k = 0; k < n; k++) {
        const g = 0.004;
        const [c, d] = [a + ((b - a) * k) / n + (k ? g : 0), a + ((b - a) * (k + 1)) / n - (k < n - 1 ? g : 0)];
        const [yc, yd] = [topAt(w, c), topAt(w, d)];
        const v = 0.95 + 0.1 * hash(k + a, len);
        const [x0, x1] = [c === 0 ? -l : c, d === len ? len + l : d];
        q.quad(COPING, [x0, yc - 0.012, l], [x1, yd - 0.012, l], [x1, yd, l - 0.015], [x0, yc, l - 0.015], v * 1.05);
        q.quad(COPING, [x0, yc - h, l], [x1, yd - h, l], [x1, yd - 0.012, l], [x0, yc - 0.012, l], v);
        q.quad(COPING, [x1, yd - h, -w.t - l], [x0, yc - h, -w.t - l], [x0, yc, -w.t - l], [x1, yd, -w.t - l], v);
        q.quad(COPING, [x0, yc, l - 0.015], [x1, yd, l - 0.015], [x1, yd, -w.t - l], [x0, yc, -w.t - l], v * 1.06);
        q.quad(COPING, [x1, yd - h, l], [x0, yc - h, l], [x0, yc - h, 0], [x1, yd - h, 0], 0.7);
        q.quad(COPING, [x0, yc - h, -w.t - l], [x1, yd - h, -w.t - l], [x1, yd - h, -w.t], [x0, yc - h, -w.t], 0.7);
        q.quad(COPING, [x0, yc - h, -w.t - l], [x0, yc - h, l], [x0, yc, l], [x0, yc, -w.t - l], 0.95);
        q.quad(COPING, [x1, yd - h, l], [x1, yd - h, -w.t - l], [x1, yd, -w.t - l], [x1, yd, l], 0.95);
      }
    }
    for (const [x, s] of [[0, -1], [len, 1]]) { const y = topAt(w, x) - h; const [z0, z1] = s < 0 ? [-w.t, 0] : [0, -w.t]; q.quad(m, [x, w.foot, z0], [x, w.foot, z1], [x, y, z1], [x, y, z0], 0.92); }
    grain(q, w, len, w.m, (x, y) => !hole || x < hole[0] - 0.05 || x > hole[1] || y > hole[2]);
    if (w.m === 'smooth' && len > 3) q.detail(0.02, () => { for (let x = 1.6; x < len - 0.5; x += 2.45) q.flat('#6f6a5f', x, x + 0.018, w.foot, topAt(w, x) - h, 0.003); });
    if (w.rail) rail(q, w, len, w.rail);
  });
}

/** handrail of iron tube on posts, a lower rail and upright bars; it follows the coping */
function rail(q: Part, w: Wall, len: number, h: number) {
  const iron = h > 0.9 ? BLUE : GREEN;
  const z = -w.t / 2;
  const [x0, x1] = [0.12, len - 0.12];
  const bends = typeof w.top === 'number' ? [] : w.top.map((t) => t[0]).filter((x) => x > x0 + 0.1 && x < x1 - 0.1);
  const line = [x0, ...bends, x1];
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const [ya, yb] = [topAt(w, a), topAt(w, b)];
    q.limb(iron, [a, ya + h, z], [b, yb + h, z], 0.024, 0.024, 8);
    q.limb(iron, [a, ya + 0.09, z], [b, yb + 0.09, z], 0.015, 0.015, 6);
  }
  const posts = Math.max(1, Math.round((x1 - x0) / 1.7));
  for (let i = 0; i <= posts; i++) { const x = x0 + ((x1 - x0) * i) / posts; const y = topAt(w, x); q.box(iron, x - 0.02, x + 0.02, y - 0.01, y + h, z - 0.02, z + 0.02, true); }
  q.detail(0.02, () => { const n = Math.round((x1 - x0) / 0.135); for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n; const y = topAt(w, x); q.box(iron, x - 0.007, x + 0.007, y + 0.09, y + h, z - 0.007, z + 0.007, true); } });
  // on the stairs the ends turn down in a loop
  if (iron === GREEN) for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const y = topAt(w, x);
    q.curve(() => { const pts: V3[] = [[x, y + h, z], [x + s * 0.14, y + h, z], [x + s * 0.19, y + h - 0.06, z], [x + s * 0.19, y + 0.2, z], [x + s * 0.14, y + 0.14, z], [x, y + 0.14, z]]; for (let i = 0; i + 1 < pts.length; i++) q.limb(iron, pts[i], pts[i + 1], 0.02, 0.02, 7); });
  }
}

/** doors in the wall to the street: the low iron one under the landing, the wooden one beside it with the tablet above */
function doors(p: Part) {
  const hole: [number, number, number] = [6.0, 7.97, STREET + 2.02];
  wall(p, STREET_WALL, hole);
  p.on(STREET_WALL.a, STREET_WALL.b, (q) => {
    const [x0, x1, y1] = hole;
    const y0 = STREET - 0.02;
    const z = -0.24;
    q.quad(COPING, [x0, y0, 0], [x0, y0, z], [x0, y1, z], [x0, y1, 0], 0.8);
    q.quad(COPING, [x1, y0, z], [x1, y0, 0], [x1, y1, 0], [x1, y1, z], 0.9);
    q.quad(COPING, [x0, y1, z], [x1, y1, z], [x1, y1, 0], [x0, y1, 0], 0.6);
    q.box('#7d786d', x0, x1, y0 - 0.1, y0 + 0.05, z, 0.03);
    const steel = '#2e3548';
    q.flat(steel, x0, x1, y0, y1, z + 0.001);
    for (const [a, b] of [[x0, (x0 + x1) / 2 - 0.006], [(x0 + x1) / 2 + 0.006, x1]]) {
      const m = 'metal#3a4157';
      for (const [c, d, e, f] of [[a, b, y0 + 0.05, y0 + 0.12], [a, b, y1 - 0.07, y1], [a, a + 0.06, y0 + 0.05, y1], [b - 0.06, b, y0 + 0.05, y1]]) q.box(m, c, d, e, f, z, z + 0.04);
      // expanded metal in front of the sheet
      q.detail(0.02, () => {
        const [w, h] = [0.1, 0.16];
        for (let j = 0, y = y0 + 0.12; y < y1 - 0.08; j++, y += h / 2) for (let x = a + 0.06 + (j % 2 ? w / 2 : 0); x + w < b - 0.05; x += w) {
          q.quad(m, [x, y + h / 2 - 0.006, z + 0.022], [x + w / 2, y - 0.006, z + 0.022], [x + w / 2, y + 0.006, z + 0.022], [x, y + h / 2 + 0.006, z + 0.022]);
          q.quad(m, [x + w / 2, y - 0.006, z + 0.022], [x + w, y + h / 2 - 0.006, z + 0.022], [x + w, y + h / 2 + 0.006, z + 0.022], [x + w / 2, y + 0.006, z + 0.022]);
        }
      });
    }
    q.box('metal#c9c9c2', (x0 + x1) / 2 - 0.1, (x0 + x1) / 2 - 0.02, y0 + 1.02, y0 + 1.05, z + 0.04, z + 0.075);
    // cabinets of the power supply, one over the other
    for (const [a, b] of [[0.62, 1.0], [1.03, 1.46], [1.49, 1.82]]) { q.box('#9a9d92', x0 - 0.77, x0 - 0.29, y0 + a, y0 + b, 0, 0.13); q.box('#84877d', x0 - 0.74, x0 - 0.32, y0 + a + 0.03, y0 + b - 0.03, 0.13, 0.137); }
  });
  const gate: [number, number, number] = [0.62, 2.85, STREET + 2.62];
  wall(p, CORNER_WALL, gate);
  p.on(CORNER_WALL.a, CORNER_WALL.b, (q) => {
    const [x0, x1, y1] = gate;
    const y0 = STREET - 0.02;
    const z = -0.17;
    const WOOD = '#4a3a30';
    q.quad(FACE.white, [x0, y0, 0], [x0, y0, z], [x0, y1, z], [x0, y1, 0], 0.8);
    q.quad(FACE.white, [x1, y0, z], [x1, y0, 0], [x1, y1, 0], [x1, y1, z], 0.9);
    q.quad(FACE.white, [x0, y1, z], [x1, y1, z], [x1, y1, 0], [x0, y1, 0], 0.6);
    q.box('#8c877c', x0, x1, y0 - 0.1, y0 + 0.1, z, 0.04);
    q.flat(WOOD, x0, x1, y0, y1, z + 0.001, 0.8);
    const mid = (x0 + x1) / 2;
    for (const [a, b] of [[x0, mid - 0.006], [mid + 0.006, x1]]) {
      const [c, d] = [a + 0.1, b - 0.1];
      q.box(WOOD, a, c, y0 + 0.1, y1, z, z + 0.05);
      q.box(WOOD, d, b, y0 + 0.1, y1, z, z + 0.05);
      const m = (c + d) / 2;
      q.box(WOOD, m - 0.05, m + 0.05, y0 + 0.1, y1, z, z + 0.05);
      const rows = 6;
      const h = (y1 - y0 - 0.1) / rows;
      for (let r = 0; r <= rows; r++) { const y = y0 + 0.1 + r * h; q.box(WOOD, a, b, Math.max(y0 + 0.1, y - 0.045), Math.min(y1, y + 0.045), z, z + 0.052); }
      for (let r = 0; r < rows; r++) for (const [e, f] of [[c, m - 0.05], [m + 0.05, d]]) {
        // cushioned panels
        const [g, i] = [y0 + 0.1 + r * h + 0.045, y0 + 0.1 + (r + 1) * h - 0.045];
        const s = 0.05;
        const [A, B, C, D]: V3[] = [[e, g, z + 0.005], [f, g, z + 0.005], [f, i, z + 0.005], [e, i, z + 0.005]];
        const [E, F, G, H]: V3[] = [[e + s, g + s, z + 0.035], [f - s, g + s, z + 0.035], [f - s, i - s, z + 0.035], [e + s, i - s, z + 0.035]];
        q.quad(WOOD, E, F, G, H, 1.1);
        q.quad(WOOD, A, B, F, E, 1.2); q.quad(WOOD, B, C, G, F, 0.95); q.quad(WOOD, C, D, H, G, 0.7); q.quad(WOOD, D, A, E, H, 0.95);
      }
      q.box('metal#8b8478', (a === x0 ? b - 0.075 : a + 0.045), (a === x0 ? b - 0.045 : a + 0.075), y0 + 1.0, y0 + 1.24, z + 0.05, z + 0.085);
    }
    // bronze tablet
    q.box('metal#4a4640', 1.42, 2.12, STREET + 3.42, STREET + 3.9, 0, 0.03);
    q.detail(0.03, () => { for (let i = 0; i < 6; i++) q.flat('metal#8d8471', 1.5, 2.04 - 0.14 * hash(i, 3), STREET + 3.5 + i * 0.06, STREET + 3.522 + i * 0.06, 0.032); });
    // pier at the corner of the house
    q.box(FACE.white, 3.55, 3.98, STREET - 0.4, -2.84, -0.2, 0.06);
  });
}

/** handrail in the middle of the way, on the side of the white wall */
function handrails(p: Part) {
  const f = FLIGHTS[1];
  const at = (i: number, up: number): V3 => { const [, b] = [0, mix(f.lane![0], f.lane![1], i / f.n)]; const q = mix(b, edge(f, i)[0], 0.05); return [q[0], f.y0 - ((f.y0 - f.y1) * i) / (f.n + 1) + up, q[1]]; };
  for (const [up, r] of [[0.92, 0.024], [0.5, 0.016]]) p.limb(GREEN, at(-0.8, up - 0.08), at(f.n + 0.6, up), r, r, 8);
  for (const i of [-0.6, 5, 10, f.n + 0.4]) p.limb(GREEN, at(i, -0.1), at(i, 0.92), 0.022, 0.022, 8);
}

/** iron gate to the steps behind the parapet: upright bars, a half wheel over them */
function gate(p: Part) {
  p.on([320.35, -678.3], [319.2, -676.62], (q, len) => {
    const [y0, y1] = [0.36, 1.12];
    const z = 0;
    const m = BLUE;
    q.box(m, 0.02, 0.09, 0.2, y1 + 0.2, z - 0.035, z + 0.035, true);
    q.box(m, len - 0.09, len - 0.02, 0.2, y1 + 0.2, z - 0.035, z + 0.035, true);
    for (const y of [y0, y1]) q.box(m, 0.09, len - 0.09, y - 0.02, y + 0.02, z - 0.015, z + 0.015, true);
    for (let i = 1; i < 15; i++) { const x = 0.09 + ((len - 0.18) * i) / 15; q.box(m, x - 0.009, x + 0.009, y0, y1, z - 0.009, z + 0.009, true); }
    const [cx, r] = [len / 2, len / 2 - 0.12];
    q.arc(m, cx, y1, r - 0.035, r, z - 0.015, z + 0.015, 0, Math.PI, 24);
    q.arc(m, cx, y1, 0.07, 0.1, z - 0.015, z + 0.015, 0, Math.PI, 10);
    for (let i = 1; i < 10; i++) { const a = (i * Math.PI) / 10; q.limb(m, [cx + Math.cos(a) * 0.09, y1 + Math.sin(a) * 0.09, z], [cx + Math.cos(a) * (r - 0.02), y1 + Math.sin(a) * (r - 0.02), z], 0.009, 0.009, 5); }
  });
}

/** soil, ground cover and shrubs; purple leaves between the green */
function bed(p: Part, i: number) {
  const { ring, y, tall, every, dark = 0 } = BEDS[i];
  const t = earcut(ring.flat());
  for (let k = 0; k < t.length; k += 3) p.up('#5d5140', ...([0, 1, 2].map((n): V3 => [ring[t[k + n]][0], y, ring[t[k + n]][1]]) as [V3, V3, V3]));
  const [xs, zs] = [ring.map((q) => q[0]), ring.map((q) => q[1])];
  const [x0, x1, z0, z1] = [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
  for (let x = x0 + every * 0.3; x < x1; x += every) for (let z = z0 + every * 0.3; z < z1; z += every) {
    const [a, b] = [x + (hash(x, z) - 0.5) * every * 0.6, z + (hash(z, x) - 0.5) * every * 0.6];
    const r = every * (0.36 + 0.12 * hash(a, b));
    if (![[r, 0], [-r, 0], [0, r], [0, -r]].every(([u, v]) => inside(ring, a + u * 0.8, b + v * 0.8))) continue;
    const plum = hash(b * 3, a * 7) < dark;
    const h = tall * (0.45 + 0.5 * hash(a * 5, b));
    const tone = (plum ? PLUM : IVY)[Math.floor(hash(a, b * 9) * (plum ? 3 : 4))];
    // several crowns grown into each other, with twigs standing out
    for (let k = 0; k < 2; k++) {
      const [u, s] = [hash(a, k) * 6.28, k ? 0.62 : 0.85];
      p.curve(() => shrub(p, tone, [a + Math.cos(u) * r * 0.45 * (k ? 1 : 0.2), y + h * (k ? 0.3 + 0.35 * hash(k, b) : 0.45), b + Math.sin(u) * r * 0.45 * (k ? 1 : 0.2)], [r * s, h * 0.55 * s, r * s]));
    }
    p.detail(0.08, () => {
      for (let k = 0; k < 60; k++) {
        const [u, v] = [hash(k, a) * 6.28, hash(b, k)];
        const e = Math.sqrt(1 - (v * 1.5 - 0.5) ** 2) * r * (0.9 + 0.35 * hash(k, 3));
        const [cx, cy, cz] = [a + Math.cos(u) * e, y + h * (0.12 + 0.95 * v), b + Math.sin(u) * e];
        const [l, w, tilt] = [0.09 + 0.06 * hash(k, 5), 0.045 + 0.02 * hash(k, 6), 0.1 * (hash(k, 7) - 0.3)];
        const [c, d] = [Math.cos(u + hash(k, 8) - 0.5), Math.sin(u + hash(k, 8) - 0.5)];
        face(p, tone, [cx, cy, cz], [cx + c * l * 0.5 - d * w, cy + tilt * 0.5, cz + d * l * 0.5 + c * w], [cx + c * l, cy + tilt - 0.02, cz + d * l], [cx + c * l * 0.5 + d * w, cy + tilt * 0.5, cz + d * l * 0.5 - c * w], TOP, 0.75 + 0.55 * v);
      }
    });
  }
  // leaves on the ground
  p.detail(0.08, () => {
    const s = 0.17;
    for (let x = x0; x < x1; x += s) for (let z = z0; z < z1; z += s) {
      const [a, b] = [x + s * hash(x * 11, z), z + s * hash(z * 13, x)];
      if (!inside(ring, a, b) || hash(a * 2, b * 2) > 0.72) continue;
      const [u, r, h] = [hash(b, a) * 6.28, 0.07 + 0.06 * hash(a, 3), y + 0.03 + 0.07 * hash(a, b * 4)];
      const [c, d] = [Math.cos(u) * r, Math.sin(u) * r];
      face(p, IVY[Math.floor(hash(a, b) * 4)], [a - c, h, b - d], [a + d * 0.7, h + 0.02, b - c * 0.7], [a + c, h + 0.045, b + d], [a - d * 0.7, h + 0.02, b + c * 0.7], TOP, 0.75 + 0.4 * hash(b, a));
    }
  });
}

/** low porch of the cellar club with its red doors, its sign on the street, the white stone in the planted bed */
function club(p: Part) {
  const { a, b, deep, h } = PORCH;
  p.on(a, b, (q, len) => {
    const y = YARD;
    const [ROOF, TAN, SILL] = ['metal#54605e', '#bf9f72', '#77756e'];
    q.box(ROOF, -0.02, len + 0.28, y + h - 0.13, y + h, -deep, 0.26, true);
    q.box('#8f8d87', 0, len + 0.12, y + h - 0.38, y + h - 0.13, -deep, 0.1, true);
    const door = 1.72;
    q.flat('#b52a22', 0, 0.1, y, y + h - 0.38, 0.02);
    const F = '#22242a';
    q.box(F, 0.1, door, y, y + h - 0.38, -0.12, -0.06);
    for (const x of [0.1, door - 0.09]) q.box(F, x, x + 0.09, y, y + h - 0.38, -0.12, 0.02);
    q.box(F, 0.1, door, y + 2.12, y + 2.22, -0.12, 0.02);
    q.box(F, 0.1, door, y + h - 0.45, y + h - 0.38, -0.12, 0.02);
    q.box('#a4532f', 0.19, door - 0.09, y + 2.22, y + h - 0.45, -0.06, -0.03);
    q.text('#1e1c1c', 'JAZZLAND', (0.1 + door) / 2, y + 2.33, 0.2, -0.03, 0.012, 5.2, true);
    for (const [c, d] of [[0.19, 0.9], [0.92, door - 0.09]]) {
      q.box('#7f3a2a', c + 0.07, d - 0.07, y + 0.62, y + 2.06, -0.06, -0.035);
      for (const [e, f, g, i] of [[c, d, y + 0.02, y + 0.62], [c, c + 0.07, y + 0.62, y + 2.12], [d - 0.07, d, y + 0.62, y + 2.12], [c, d, y + 2.06, y + 2.12]]) q.box(F, e, f, g, i, -0.06, -0.01);
      q.detail(0.02, () => q.box(F, c + 0.05, d - 0.05, y + 0.33, y + 0.35, -0.01, 0));
    }
    q.box('metal#c5c5bf', 0.99, 1.1, y + 1.06, y + 1.09, -0.01, 0.04);
    // front of boards over a stone base, round the corner too
    q.box(SILL, door, len, y - 0.1, y + 0.72, -0.1, 0.04);
    q.box('metal#8b8f8a', door, len + 0.04, y + 0.72, y + 0.76, -0.1, 0.07);
    const n = 8;
    for (let i = 0; i < n; i++) q.box(TAN, door + ((len - door) * i) / n + 0.006, door + ((len - door) * (i + 1)) / n - 0.006, y + 0.76, y + h - 0.38, -0.1, 0, false, 0.92 + 0.14 * hash(i, 2));
    q.flat('#5c4c38', door, len, y + 0.76, y + h - 0.38, -0.03);
    q.quad(SILL, [len, y - 0.1, 0.04], [len, y - 0.1, -deep], [len, y + 0.74, -deep], [len, y + 0.74, 0.04], 0.9);
    q.quad(TAN, [len, y + 0.74, 0], [len, y + 0.74, -deep], [len, y + h - 0.38, -deep], [len, y + h - 0.38, 0], 0.85);
  });
  // sign across the second steps, from the house to a post
  p.on([353.05, -687.9], [350.85, -689.55], (q, len) => {
    const y = STREET;
    const m = '#34383a';
    q.box(m, len - 0.05, len + 0.01, y, y + 2.9, -0.03, 0.03, true);
    q.box(m, 0, len + 0.15, y + 2.42, y + 2.98, -0.06, 0.06, true);
    for (const s of [0, 1]) {
      const r = s ? new (p.constructor as new () => Part)() : q;
      const [z, w] = [0.062, len + 0.15];
      r.text('#e9e9e4', 'JAZZLAND', s ? -w / 2 : w / 2, y + 2.56, 0.26, z, 0.008, 5.6);
      r.detail(0.02, () => { for (let i = 0; i < 5; i++) for (const [a, b] of [[0.06, 0.62], [w - 0.62, w - 0.06]]) r.flat('#e9e9e4', s ? -b : a, s ? -a : b, y + 2.54 + i * 0.075, y + 2.55 + i * 0.075, z); });
      if (s) q.add(r, 0, 0, 0, Math.PI);
    }
  });
  // white stone with worn lines of writing
  p.on([343.3, -687.0], [342.0, -687.92], (q, len) => {
    const y = YARD + 0.3;
    q.box('#d8d5cb', 0, len, y - 0.3, y + 1.75, -0.32, 0, true);
    q.box('#cfccc2', -0.04, len + 0.04, y + 1.75, y + 1.83, -0.36, 0.04, true);
    q.detail(0.03, () => { for (let i = 0; i < 9; i++) { const w = 0.5 - 0.2 * hash(i, 7); q.flat('#a9a69c', len / 2 - w, len / 2 + w, y + 1.5 - i * 0.12, y + 1.535 - i * 0.12, 0.003); } });
  });
}

/** what is left of an older house at the head of the yard: bricks and rubble with a broken top */
function ruin(p: Part) {
  p.on([321.42, -678.78], [323.5, -681.98], (q, len) => {
    const top = (x: number) => -1.6 + 1.5 * Math.sin((x / len) * 2.4) + 0.5 * hash(Math.floor(x / 0.5), 3) - 0.8 * (x / len);
    const [cw, ch] = [0.29, 0.085];
    const out = (x: number, y: number) => 0.3 + 0.1 * hash(Math.floor(x / 0.6), Math.floor(y / 0.5));
    for (let x = 0; x < len; x += 0.5) {
      const e = Math.min(len, x + 0.5);
      const t = top(x + 0.1);
      q.box('#7d6250', x, e, YARD - 0.2, t, 0, 0.29, false, 0.85 + 0.2 * hash(x, 1));
    }
    q.detail(0.08, () => {
      for (let j = 0, y = YARD; y < 0.4; j++, y += ch) for (let x = j % 2 ? 0.14 : 0; x + cw <= len; x += cw) {
        if (y + ch > top(x + 0.1) || hash(x, j) > 0.93) continue;
        const stone = hash(Math.floor(x / 0.7), Math.floor(j / 4)) > 0.62;
        q.box((stone ? ['#8d8573', '#9d937e'] : ['#8a4f3b', '#9a5c45', '#7b4636', '#a46a50'])[Math.floor(hash(j, x * 3) * (stone ? 2 : 4))], x + 0.008, x + cw - 0.008, y + 0.007, y + ch - 0.007, 0.25, out(x, y) + 0.03 * hash(x, y), false, 0.85 + 0.25 * hash(y, x));
      }
    });
  });
}

/** climbing plants on the wall of the shelf, hanging over its edge */
function vines(p: Part) {
  const w = WALLS.find((q) => q.a[0] === 339.1)!;
  p.on(w.a, w.b, (q, len) => q.detail(0.08, () => {
    for (let i = 0; i < 900; i++) {
      const x = len * hash(i, 1);
      const depth = 1.1 + 2.1 * Math.abs(Math.sin(x * 1.3 + 0.8)) * hash(Math.floor(x * 2), 4);
      const y = topAt(w, x) + 0.05 - depth * hash(i, 2) ** 1.4;
      const [r, u] = [0.06 + 0.05 * hash(i, 3), hash(i, 5) * 6.28];
      const [c, d] = [Math.cos(u) * r, Math.sin(u) * r];
      const z = 0.05 + 0.07 * hash(i, 6);
      q.quad(IVY[i % 4], [x - c, y - d, z], [x + d, y - c, z + 0.03], [x + c, y + d, z], [x - d, y + c, z + 0.02], 0.75 + 0.4 * hash(i, 8));
    }
  }));
}

export function terrace(p: Part) {
  const along = Math.atan2(-0.84, 0.54);
  const flat = (y: number) => () => y;
  const grey = ['#8b8780', '#7d7a74', '#98938a', '#86817a'];
  laid(p, PLATFORM, square, { w: 0.42, d: 0.24, dir: along, tones: ['#9a9388', '#8d877d', '#a59e92', '#938c83'], bed: '#6d685f', cell: 2 });
  for (const [ring, y] of [[LANDING, REST], [LOWER, FOOT], [CORNER, SIDE], [SHELF_RING, SHELF]] as Array<[Pt2[], number]>) laid(p, ring, flat(y), { w: 0.6, d: 0.4, dir: along, tones: grey, bed: '#66625b' });
  laid(p, YARD_RING, flat(YARD), { w: 0.19, d: 0.17, dir: along, tones: ['#7f7c74', '#6e6c66', '#8d897f', '#77766a', '#6a6f5a'], bed: '#5c5f49', gap: 0.014, free: (x, z) => !BEDS.slice(0, 3).some((b) => inside(b.ring, x, z)) });
  laid(p, PAVEMENT, pavement, { w: 1.6, d: 1.6, dir: along, tones: ['#a39e96', '#9c978f', '#a9a59c'], bed: '#8d8982', cell: 1.1 });
  for (const f of ALL_STEPS) steps(p, f, YARD_STEPS.includes(f) ? '#9a958b' : TREAD);
  for (const w of WALLS) if (w !== STREET_WALL && w !== CORNER_WALL) wall(p, w);
  doors(p);
  handrails(p);
  gate(p);
  BEDS.forEach((_, i) => bed(p, i));
  club(p);
  ruin(p);
  vines(p);
  // yellow lines warn of the first and the last step
  for (const f of FLIGHTS) for (const i of [0, f.n]) {
    const [a, b] = edge(f, i);
    const c = f.lane ? mix(f.lane[0], f.lane[1], i / f.n) : b;
    const back = edge(f, i ? i - 1 : 1)[0];
    const d = Math.hypot(a[0] - back[0], a[1] - back[1]);
    const s = i ? 1 : -1;
    const [ux, uz] = [((a[0] - back[0]) / d) * s, ((a[1] - back[1]) / d) * s];
    const y = f.y0 - ((f.y0 - f.y1) * i) / (f.n + 1) + 0.006;
    face(p, '#c9a53a', [a[0] - ux * 0.04, y, a[1] - uz * 0.04], [c[0] - ux * 0.04, y, c[1] - uz * 0.04], [c[0] - ux * 0.1, y, c[1] - uz * 0.1], [a[0] - ux * 0.1, y, a[1] - uz * 0.1], TOP);
  }
}
