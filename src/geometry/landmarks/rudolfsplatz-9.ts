import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import { archivolt } from './arkaden/kit';
import { bricks, skylight, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import * as survey from './rudolfsplatz-9/survey';
import { aedicule, arches, attic, attop, axis, bands, BRICK, crown, DEEP, dormer, frames, gable, IRON, JOINT, low, lowPost, PALE, ROWS, RUST, shop, SHOP, SLATE, STONE, ZINC } from './rudolfsplatz-9/parts';

/**
 * Rudolfsplatz 9. Fronts measured in the photo "Rudolfsplatz 9", made square with a camera fitted to the survey, compared with
 * "Gölsdorfgasse 05"; plan, eaves and roofs from Vienna's survey, helmet and turret after both photos and the laser scan.
 */
const A0: Pt2 = [151.05, -810.11];
const A1: Pt2 = [155.48, -821.34];
const A2: Pt2 = [155.74, -821.16];
const K: Pt2 = [158.09, -827.09];
const B1: Pt2 = [142.03, -837.9];
const B2: Pt2 = [142.2, -838.15];
const B3: Pt2 = [137.67, -841.35];
const AXES = Array.from({ length: 5 }, (_, i) => 6.05 + i * 2.89);
const LANE = [5.45, 8.4, 11.2];
const CORNER = 5.3;

/** teal mark of the practice on the glass */
function sign(q: Part, x: number, y: number, h: number): void {
  const z = -0.3;
  for (const s of [-1, 1]) { q.prism('#3fb8b4', [[x + s * 0.26 * h - 0.06 * h, y], [x + s * 0.26 * h + 0.06 * h, y], [x + 0.06 * h, y + h * 0.62], [x - 0.06 * h, y + h * 0.62]], z, z + 0.012); q.prism('#3fb8b4', [[x - 0.06 * h, y + 0.38 * h], [x + 0.06 * h, y + 0.38 * h], [x + s * 0.26 * h + 0.06 * h, y + h], [x + s * 0.26 * h - 0.06 * h, y + h]], z, z + 0.012); }
}

/** wall of brick between x0 and x1 with the bands; `field` keeps the stone field of the arched windows free */
function brick(q: Part, x0: number, x1: number, y1: number, wins: Win[], free: number[][], field: number | null): void {
  const parts: Pt2[] = field === null ? [[x0, x1]] : [[x0, field - 1.32], [field + 1.32, x1]];
  for (const [u, v] of [[10.8, 15.2], [15.2, 20.6], [20.6, y1]].filter(([u, v]) => v > u + 0.1)) {
    // above the arched window the wall is whole again where no stone attic stands
    for (const [a, b] of u > 20 && y1 > 21 ? [[x0, x1]] : parts) {
      const mine = wins.filter((o) => o.x > a && o.x < b);
      q.wall(BRICK, a, b, u, v, mine.filter((o) => o.lo > u && o.hi < v), 0, 0.3);
    }
  }
  const all = field === null ? free : [...free, [field - 1.34, field + 1.34, 10.8, 20.7], [field - 1.5, field + 1.5, 14.9, 15.5], [field - 1.52, field + 1.52, 20, 20.7]];
  bands(q, x0, x1, all);
  courses(q, x0, x1, 10.98, y1 - 0.3, all);
}

/** courses of the brick, left out behind frames and bands */
function courses(q: Part, x0: number, x1: number, y0: number, y1: number, free: number[][]): void {
  const holes = [...free.map(([a, b, c, d]): Win => ({ x: (a + b) / 2, w: b - a, lo: c, hi: d })), ...ROWS.map((y): Win => ({ x: (x0 + x1) / 2, w: x1 - x0 + 1, lo: y - 0.02, hi: y + 0.34 }))];
  bricks(q, BRICK, JOINT, x0, x1, y0, y1, 0, holes);
}

const upper = (x: number, balcony: boolean): Win[] => [{ x, w: 1.12, lo: balcony ? 10.98 : 11.82, hi: 14.06 }, { x, w: 1.1, lo: 16.5, hi: 18.92 }, { x, w: 1.08, lo: 21.36, hi: 23.36 }];
function first(q: Part, x0: number, x1: number, xs: number[], w: number): void {
  q.wall(BRICK, x0, x1, 6.7, 10.8, xs.map((x): Win => ({ x, w, lo: 6.86, hi: 9.26 })), 0, 0.3);
  courses(q, x0, x1, 6.75, 10.3, [...xs.map((x) => [x - w / 2 - 0.36, x + w / 2 + 0.36, 6.7, 9.5]), [x0, x1, 9.5, 9.8]]);
}

/** front to the lane: carriage entrance, three axes */
function lane(q: Part, l: number): void {
  const gate: Win = { x: 2.05, w: 2.2, lo: 0.2, hi: 5.1, arch: true };
  const shops = LANE.map((x): Win => ({ x, w: 1.75, lo: 0.2, hi: 4.66, arch: true }));
  arches(q, 0, l, [gate, ...shops], [1.7]);
  for (const o of shops) shop(q, o);
  q.detail(0.04, () => { for (const o of shops) for (const [u, k] of [[-0.6, 0.35], [-0.3, 0.5], [0.05, 0.42], [0.35, 0.55]]) q.limb('#d9e4e2', [o.x + u, 0.4, -0.3], [o.x + u + k * 0.55, 0.4 + k * 3, -0.3], 0.008, 0.008, 4); });
  // passage: pale vault, wooden door at its end, letter boxes at the side
  const o = gate; const r = o.w / 2; const y = o.hi - r;
  q.box('#6b4a33', o.x - r, o.x + r, 0.2, 3.1, -1.75, -1.62); q.pane({ ...o, lo: 3.1 }, -1.64, '#6b4a33', 4, 1, 0.08);
  for (const s of [-1, 1]) for (const [a, b] of [[0.4, 1.2], [1.35, 2.95]]) for (const u of [0.29, 0.81]) q.box('#7d583e', o.x + s * u - 0.2, o.x + s * u + 0.2, a, b, -1.62, -1.59);
  q.box('#6b4a33', o.x + r - 0.06, o.x + r - 0.01, 1.2, 2.7, -1.2, -0.4); archivolt(q, RUST, o.x, y, [[r, r + 0.1, 0.02]]);
  first(q, 0, l, [2.05, ...LANE], 1.14);
  for (const x of [2.05, ...LANE]) low(q, x, 1.14, [-1, 1], true);
  const c = 2.05;
  const top: Win = { x: c, w: 1.08, lo: 21.36, hi: 23.36 };
  brick(q, 0, l, 24.1, [...LANE.flatMap((x) => upper(x, false)), top], [...LANE.flatMap(frames), [c - 0.92, c + 0.92, 7.2, 9.6], [c - 0.78, c + 0.78, 21, 23.6]], c);
  aedicule(q, c, false);
  for (const x of LANE) axis(q, x, false);
  attop(q, c);
}

/** corner part to the lane, one great arch below and the stone attic above */
function flank(q: Part, l: number): void {
  const c = l / 2;
  const o: Win = { x: c, w: 2.36, lo: 0.2, hi: 4.86, arch: true };
  arches(q, 0, l, [o]); shop(q, o); sign(q, c, 3.5, 0.62); q.text('#4fa9a6', 'VITURA', c, 1.95, 0.3, -0.3, 0.01);
  first(q, 0, l, [c - 0.88, c + 0.88], 1.02);
  for (const s of [-1, 1]) low(q, c + s * 0.88, 1.02, [s as -1 | 1], true);
  brick(q, 0, l, 20.96, [], [[c - 1.75, c + 1.75, 7.2, 9.6]], c);
  bands(q, 0, l, [], [20.46]);
  lowPost(q, c, 0.72, true); aedicule(q, c, false);
  attic(q, c, 0, l);
}

/** front to the square: corner part, five axes along the balcony */
function square(q: Part, l: number): void {
  const c = 2.5;
  const big: Win = { x: c, w: 2.36, lo: 0.2, hi: 4.86, arch: true };
  const shops = AXES.map((x): Win => ({ x, w: 1.85, lo: 0.2, hi: 4.66, arch: true }));
  arches(q, 0, l, [big, ...shops]);
  shop(q, big); sign(q, c, 3.5, 0.62); q.text('#4fa9a6', 'VITURA', c, 1.95, 0.3, -0.3, 0.01);
  shops.forEach((o, i) => { shop(q, o, i === 0 || i === 3); if (i === 0) sign(q, o.x, 1.5, 0.4); });
  // number of the house and name of the square
  q.box('#f2f0e8', 0.16, 0.44, 5.0, 5.22, 0.1, 0.13); q.text('#22262c', '9', 0.3, 5.05, 0.13, 0.13, 0.005);
  q.box('#20294a', 0.12, 0.98, 3.42, 3.66, 0.1, 0.13); q.text('#eceae0', '1., RUDOLFSPLATZ', 0.55, 3.51, 0.066, 0.13, 0.005);
  first(q, 0, l, [c - 0.88, c + 0.88, ...AXES], 1.06);
  for (const s of [-1, 1]) low(q, c + s * 0.88, 1.06, [s as -1 | 1], false);
  for (const x of AXES) low(q, x, 1.12, [-1, 1], false);
  brick(q, 0, CORNER, 20.96, [], [[c - 1.75, c + 1.75, 7.2, 9.6]], c); bands(q, 0, CORNER, [], [20.46]);
  brick(q, CORNER, l, 24.1, AXES.flatMap((x) => upper(x, true)), AXES.flatMap(frames), null);
  lowPost(q, c, 0.68, false); aedicule(q, c, true);
  attic(q, c, 0, CORNER);
  q.quad(STONE, [CORNER, 20.95, 0], [CORNER, 20.95, -0.3], [CORNER, 24.1, -0.3], [CORNER, 24.1, 0]);
  for (const x of AXES) { axis(q, x, true); dormer(q, x, -0.55); }
  balcony(q, 0.95, l + 0.25, CORNER + 0.05, [3.55]);
}

/** end of the front, the corner part once more */
function end(q: Part, l: number): void {
  const c = l / 2;
  const o: Win = { x: c, w: 2.2, lo: 0.2, hi: 4.86, arch: true };
  arches(q, 0, l, [o]); shop(q, o, true);
  first(q, 0, l, [c - 0.9, c + 0.9], 1.06);
  for (const s of [-1, 1]) low(q, c + s * 0.9, 1.06, [s as -1 | 1], false);
  brick(q, 0, l, 20.96, [], [[c - 1.77, c + 1.77, 7.2, 9.6]], c); bands(q, 0, l, [], [20.46]);
  lowPost(q, c, 0.72, false); aedicule(q, c, true);
  attic(q, c, 0, l);
  balcony(q, 0.3, l - 0.35, l - 0.3, [2.0, 3.6]);
}

/** slab on carved consoles; stone balusters round the corner window, wrought iron along the axes */
function balcony(q: Part, x0: number, x1: number, s0: number, posts: number[]): void {
  const out = 1.18;
  const n = Math.round((x1 - x0) / 0.97);
  for (let i = 0; i <= n; i++) stamp(q, 'prop', x0 + 0.2 + (i * (x1 - x0 - 0.4)) / n, 0, 0, (c) => {
    // S-shaped arm that swells to the wall
    const o: Pt2[] = [[0, 9.52], [0.12, 9.5], [0.3, 9.62], [0.42, 9.86], [0.62, 10.06], [0.88, 10.16], [1.02, 10.28], [1.04, 10.46], [0, 10.46]];
    for (const s of [-1, 1]) for (let k = 1; k + 1 < o.length; k++) { const t = [o[0], o[k], o[k + 1]].map(([z, y]): V3 => [s * 0.14, y, z]); if (s > 0) c.tri(STONE, t[0], t[2], t[1]); else c.tri(STONE, t[0], t[1], t[2]); }
    for (let k = 0; k + 2 < o.length; k++) { const [a, b] = [o[k], o[k + 1]]; c.quad(PALE, [-0.14, a[1], a[0]], [0.14, a[1], a[0]], [0.14, b[1], b[0]], [-0.14, b[1], b[0]].reverse().reverse() as V3, 0.9); }
    c.detail(0.05, () => { c.ball(PALE, [0, 9.98, 0.56], [0.09, 0.09, 0.05], 8); for (const u of [-0.09, 0.09]) c.limb(PALE, [u, 9.62, 0.31], [u, 10.1, 0.74], 0.025, 0.025, 5); c.box(PALE, -0.18, 0.18, 10.4, 10.48, 0, 1.08); });
  });
  const rim: Pt2[] = [[x0, 0], [x0, out], [x1, out], [x1, 0]];
  q.run(rim, [[-0.1, 10.46], [0, 10.48], [0.03, 10.56], [0.03, 10.66], [0.09, 10.7], [0.1, 10.82], [0.02, 10.86]], PALE);
  q.quad(DEEP, [x0, 10.47, 0], [x1, 10.47, 0], [x1, 10.47, out], [x0, 10.47, out], 0.75); q.quad(PALE, [x0 - 0.03, 10.86, out + 0.03], [x1, 10.86, out + 0.03], [x1, 10.86, 0], [x0 - 0.03, 10.86, 0]);
  // stone part
  const post = (x: number): void => { q.box(STONE, x - 0.2, x + 0.2, 10.86, 11.66, out - 0.34, out); q.box(PALE, x - 0.24, x + 0.24, 11.66, 11.8, out - 0.38, out + 0.04, true); q.box(PALE, x - 0.12, x + 0.12, 11.0, 11.52, out, out + 0.02); };
  const line = [x0 + 0.2, ...posts, s0 - 0.2];
  line.forEach(post);
  for (const [a, b] of line.slice(1).map((x, i): Pt2 => [line[i] + 0.2, x - 0.2])) { q.box(PALE, a, b, 11.66, 11.78, out - 0.32, out - 0.02, true); q.box(PALE, a, b, 10.86, 10.96, out - 0.3, out - 0.04); const k = Math.round((b - a) / 0.27); for (let i = 0; i < k; i++) q.baluster(PALE, a + ((i + 0.5) * (b - a)) / k, out - 0.17, 10.96, 11.66, 0.1); }
  for (const z of [0.2, 0.47, 0.72]) q.baluster(PALE, x0 + 0.2, z, 10.96, 11.66, 0.1); q.box(PALE, x0 + 0.05, x0 + 0.35, 11.66, 11.78, 0, out - 0.3, true);
  if (s0 > x1 - 0.5) { for (const z of [0.2, 0.47, 0.72]) q.baluster(PALE, x1 - 0.25, z, 10.96, 11.66, 0.1); q.box(PALE, x1 - 0.4, x1 - 0.1, 11.66, 11.78, 0, out - 0.3, true); return; }
  // iron part: rails, bars, two rows of scrolls
  const z = out - 0.08;
  for (const [y, r] of [[10.98, 0.018], [11.2, 0.012], [11.82, 0.028], [11.68, 0.012]]) { q.limb(IRON, [s0, y, z], [x1 - 0.05, y, z], r, r, 5); q.limb(IRON, [x1 - 0.05, y, z], [x1 - 0.05, y, 0], r, r, 5); }
  const m = Math.round((x1 - s0) / 0.48); const w = (x1 - 0.05 - s0) / m;
  for (let i = 0; i <= m; i++) q.limb(IRON, [s0 + i * w, 10.86, z], [s0 + i * w, 11.86, z], 0.016, 0.016, 5);
  for (let i = 0; i < m; i++) stamp(q, 'iron', s0 + (i + 0.5) * w, 11.44, z, (c) => {
    c.detail(0.025, () => c.curve(() => {
      for (const s of [-1, 1]) for (const [cx, cy, r, turns] of [[0.1, 0.1, 0.105, 1.3], [0.11, -0.12, 0.095, -1.3]]) { let old: V3 | null = null; for (let k = 0; k <= 14; k++) { const t = (0.25 + (turns * k) / 14) * Math.PI * 2; const e = r * (1 - (0.75 * k) / 14); const v: V3 = [s * (cx + Math.cos(t) * e), cy + Math.sin(t) * e, 0]; if (old) c.limb(IRON, old, v, 0.011, 0.011, 4); old = v; } }
      c.limb(IRON, [0, -0.24, 0], [0, 0.24, 0], 0.009, 0.009, 4);
      for (const s of [-1, 1]) c.limb(IRON, [s * 0.2, 0.22, 0], [s * 0.02, -0.02, 0.03], 0.01, 0.007, 4);
      for (const u of [-0.16, -0.05, 0.05, 0.16]) c.limb(IRON, [u, -0.46, 0], [u, -0.24, 0], 0.007, 0.007, 4);
    }));
  });
}

/** slate helmet over a parallelogram a, b with zinc on its edges and the open turret */
function helmet(p: Part, o: Pt2, a: Pt2, b: Pt2, tall: boolean): void {
  const at = (u: number, v: number, y: number): V3 => [o[0] + a[0] * u + b[0] * v, y, o[1] + a[1] * u + b[1] * v];
  const rows: Pt2[] = tall ? [[0.0, 25.12], [0.05, 26.1], [0.11, 27.1], [0.19, 28.1], [0.27, 28.9], [0.34, 29.5], [0.37, 29.75]] : [[0.0, 25.12], [0.05, 26.0], [0.12, 26.9], [0.21, 27.7], [0.32, 28.4], [0.42, 28.85], [0.5, 29.1]];
  const ring = ([f, y]: Pt2): V3[] => [at(f, f, y), at(1 - f, f, y), at(1 - f, 1 - f, y), at(f, 1 - f, y)];
  p.curve(() => { for (let i = 0; i + 1 < rows.length; i++) { const [c, d] = [ring(rows[i]), ring(rows[i + 1])]; for (let k = 0; k < 4; k++) { const e = (k + 1) % 4; p.quad(SLATE, c[k], c[e], d[e], d[k]); p.quad(SLATE, c[e], c[k], d[k], d[e]); } } });
  for (let i = 0; i + 1 < rows.length; i++) { const [c, d] = [ring(rows[i]), ring(rows[i + 1])]; for (let k = 0; k < 4; k++) p.limb(ZINC, c[k], d[k], 0.11, 0.11, 8); }
  if (!tall) { const c = ring(rows[rows.length - 1])[0]; p.lathe(ZINC, [[0.16, 29.0], [0.12, 29.3], [0.05, 29.5], [0.09, 29.62], [0, 29.85]], c[0], c[2], 9); return; }
  // turret: plinth, four arched sides, wide flat hipped roof
  const [la, lb] = [Math.hypot(...a), Math.hypot(...b)];
  const f = 0.37;
  const c = [at(f, f, 0), at(1 - f, f, 0), at(1 - f, 1 - f, 0), at(f, 1 - f, 0)].map((v): Pt2 => [v[0], v[2]]);
  const area = c.reduce((s, q, i) => s + q[0] * c[(i + 1) % 4][1] - c[(i + 1) % 4][0] * q[1], 0);
  const loop = area > 0 ? [...c].reverse() : c;
  for (let i = 0; i < 4; i++) p.on(loop[i], loop[(i + 1) % 4], (q, l) => {
    const w: Win = { x: l / 2, w: l * 0.5, lo: 30.2, hi: 31.55, arch: true };
    q.wall(ZINC, 0, l, 29.6, 32.0, [w], 0, 0.16); q.box(ZINC, -0.03, l + 0.03, 30.06, 30.18, -0.05, 0.07);
    archivolt(q, ZINC, l / 2, w.hi - w.w / 2, [[w.w / 2, w.w / 2 + 0.08, 0.05]]);
    for (const x of [0.12, l - 0.12]) { q.box(ZINC, x - 0.1, x + 0.1, 30.18, 31.8, 0, 0.06); bracket(q, ZINC, x, 31.5, 31.98, 0, 0.22, 0.14); }
    q.quad('#2b2f31', [w.x - w.w / 2, w.lo, -0.18], [w.x + w.w / 2, w.lo, -0.18], [w.x + w.w / 2, w.hi, -0.18], [w.x - w.w / 2, w.hi, -0.18]);
  });
  const g = f - 0.42 / Math.min(la, lb);
  const [e, h] = [ring([g, 32.0]), ring([g, 32.2])];
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; p.quad(ZINC, e[k], e[n], h[n], h[k]); p.quad(ZINC, e[n], e[k], h[k], h[n]); p.tri(ZINC, h[k], h[n], at(0.5, 0.5, 33.05)); p.tri(ZINC, h[n], h[k], at(0.5, 0.5, 33.05)); p.limb(ZINC, h[k], at(0.5, 0.5, 33.07), 0.05, 0.05, 6); }
  p.quad(ZINC, e[0], e[1], e[2], e[3], 0.7); p.quad(ZINC, e[3], e[2], e[1], e[0], 0.7);
  const t = at(0.5, 0.5, 0); p.lathe(ZINC, [[0.1, 33.0], [0.07, 33.15], [0.02, 33.2], [0.02, 33.5], [0, 33.52]], t[0], t[2], 8);
}

const plan = { RING: survey.RING, COURTS: survey.COURTS, WALLS: survey.WALLS.map((w) => [...w.slice(0, 4), Math.min(w[4] || 30.1, 30.1), w[5]]), FACES: survey.FACES.filter((f) => !f.some((v) => v[2] > 32)).filter((f) => !f.every((v) => v[2] === 26.17)).map((f) => f.map((v): V3 => (v[2] !== 26.17 ? v : v[0] > 150 ? [152.68, -830.51, 25.2] : [144.67, -836.07, 25.2]))) };

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'rudolfsplatz-9';
  const p = new Part();
  p.on(A0, A1, lane); p.on(A2, K, flank); p.on(K, B1, square); p.on(B2, B3, end);
  for (const [a, b] of [[A1, A2], [B1, B2]] as [Pt2, Pt2][]) p.on(a, b, (q, l) => { q.flat(RUST, 0, l, -0.3, 6.7, 0); q.flat(BRICK, 0, l, 6.7, 24.1, 0); q.flat(STONE, 0, l, 20.95, 24.1, 0.004); bands(q, 0, l, []); });
  // everything level runs round the corner in one piece
  const path = [A0, A1, A2, K, B1, B2, B3];
  const caps = (o: Pt2[], m: string): void => {
    p.run(path, o, m);
    for (const [a, b, e] of [[A0, A1, -1], [B3, B2, 1]] as [Pt2, Pt2, number][]) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const u: Pt2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; const n: Pt2 = e < 0 ? [-u[1], u[0]] : [u[1], -u[0]];
      const v = o.map(([d, y]): V3 => [a[0] + n[0] * d, y, a[1] + n[1] * d]);
      for (let i = 1; i + 1 < v.length; i++) { p.tri(m, v[0], v[i], v[i + 1]); p.tri(m, v[0], v[i + 1], v[i]); }
    }
  };
  caps([[0, 6.16], [0.12, 6.2], [0.14, 6.34], [0.2, 6.4], [0.28, 6.54], [0.3, 6.66], [0, 6.74]], PALE);
  caps([[0, 9.5], [0.07, 9.52], [0.07, 9.64], [0.11, 9.68], [0.11, 9.76], [0, 9.8]], STONE);
  caps([[0, 10.34], [0.1, 10.38], [0.5, 10.42], [0.62, 10.5], [0.64, 10.62], [0.72, 10.7], [0.74, 10.8], [0.12, 10.9], [0.12, 10.96], [0, 10.98]], PALE);
  caps([[0, 20.72], [0.08, 20.76], [0.12, 20.9], [0.2, 20.96], [0.3, 21.08], [0.32, 21.18], [0, 21.26]], PALE);
  caps([[0, 23.64], [0.06, 23.68], [0.06, 23.8], [0.1, 23.84], [0.14, 23.96], [0, 24.0]], PALE);
  caps([[0, 24.0], [0, 24.64], [0.3, 24.68], [0.72, 24.7], [0.76, 24.84], [0.82, 24.88], [0.92, 25.02], [0.94, 25.1], [0, 25.12]], PALE);
  caps([[0.92, 25.08], [1.0, 25.1], [1.0, 25.17], [0.6, 25.2], [-0.4, 25.24]], ZINC);
  for (const [a, b] of [[A0, A1], [A2, K], [K, B1], [B2, B3]] as [Pt2, Pt2][]) p.on(a, b, (q, l) => {
    crown(q, 0.1, l - 0.1);
    if (b !== B1 && a !== B2) { const n = Math.round(l / 0.62); for (let i = 0; i < n; i++) stamp(q, 'small', ((i + 0.5) * l) / n, 0, 0, (c) => { bracket(c, STONE, 0, 9.82, 10.38, 0, 0.5, 0.2); c.detail(0.04, () => { for (const u of [-0.05, 0.05]) c.box(DEEP, u - 0.012, u + 0.012, 9.9, 10.2, 0.04, 0.17); }); }); }
  });
  // roofs
  const unit = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const [u, v] = [unit(K, B1), unit(K, A2)];
  helmet(p, K, [u[0] * 5.9, u[1] * 5.9], [v[0] * 6.5, v[1] * 6.5], true);
  const [s, t] = [unit(B3, B2), unit(B3, survey.RING[1])];
  helmet(p, B3, [s[0] * 5.5, s[1] * 5.5], [t[0] * 6.2, t[1] * 6.2], false);
  p.on(A2, K, (q, l) => gable(q, l / 2, -0.12)); p.on(K, B1, (q) => gable(q, 2.5, -0.12)); p.on(B2, B3, (q, l) => gable(q, l / 2, -0.12));
  snug(p, plan, [4, 5, 6, 7, 8, 9], [[1.2, 3.4], [6.9, 9.0], [11.8, 13.9], [16.4, 18.6], [21.3, 23.2]], { wall: '#d3cab6', trim: '#ddd6c5', sash: '#e4e1d8', tile: 'scale#6a6d70', flat: 'seam#8b9194', side: '#cdc4b0' }, 25.1);
  // level sheet under all roofs, seen only between the helmets and the slopes beside them
  const flat = (r: Pt2[]): THREE.Vector2[] => r.map(([x, z]) => new THREE.Vector2(x, z));
  const [outer, holes] = [flat(survey.RING), survey.COURTS.map(flat)];
  const all = [outer, ...holes].flat();
  for (const f of THREE.ShapeUtils.triangulateShape(outer, holes)) { const [i, j, k] = f.map((n): V3 => [all[n].x, 25.14, all[n].y]); p.tri(ZINC, i, j, k); p.tri(ZINC, i, k, j); }
  const on = (a: Pt2, b: Pt2, x: number, d: number): Pt2 => { const e = unit(a, b); return [a[0] + e[0] * x + e[1] * d, a[1] + e[1] * x - e[0] * d]; };
  for (const [x, d] of [[2.6, 1.7], [4.6, 1.7], [2.6, 3.4], [4.6, 3.4], [8, 1.7], [9.6, 1.7]]) skylight(p, plan, on(A0, A1, x, d), unit(A0, A1), 0.95, 1.15);
  for (const [x, z, n, r] of [[...on(K, B1, 8.5, 5.3), 4, turn(K, B1)], [...on(K, B1, 16, 5.3), 3, turn(K, B1)], [...on(A0, A1, 6.2, 5.2), 3, turn(A0, A1)]]) stack(p, plan, x, z, 1.4, n, r);
  q9(p);
  group.add(...meshes(p, data, 'context-2274'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};

/** grey box of the electricity board beside the first door */
function q9(p: Part): void { p.on(K, B1, (q) => { q.box('#c9cac6', 4.25, 4.75, 0.2, 1.35, 0.2, 0.5, true); q.box(SHOP, 4.49, 4.51, 0.3, 1.28, 0.5, 0.503); }); }
