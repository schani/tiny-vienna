import type { Pt2 } from '../../../types';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { bush } from './convent';
import { IRON, pick } from './skin';
import {
  BED, drive, garden, GARDEN_CAP, gardenSteps, lower, northStairs, northTop, PIER_CAP, piers, SHELF_Y, southStairs, southTop, tiles, type Tread, upper, walk, yard,
} from './terrace';
import { BED_STAIRS, BED_YARD, GARDEN, HIGH_KERB, LAWN, LOW_KERB, NORTH, PATH, PROMENADE, RAMP, RAMP_FOOT, SHELF, SHELF_STEPS, SHELF_WALL, SOUTH, STRIP, WALK, YARD, YARD_WALL } from './terracePlan';

/**
 * Terrace behind the choir. Towards the street called Dominikanerbastei a retaining wall of exposed aggregate between concrete ribs, with a heavy beam and a steel
 * railing; behind the promenade the priory's rendered garden wall with piers, iron rails and creepers. Seen in photographs (reference/landmarks/dominikanerkirche:
 * terrace.jpg, terrace-street.jpg, terrace-north*.jpg, terrace-lane.jpg). No photograph shows the yard: its walls have the garden wall's render, their height is a guess.
 */
type Walk = ReturnType<typeof walk>;
type Height = (t: number) => number;

const ROUGH: Mat = '#ab9b80';
const RIB: Mat = '#a9a396';
const BEAM: Mat = '#9a9384';
const BEAM_TOP: Mat = '#8b8577';
const STAIN: Mat = '#7d705b';
const RAIL: Mat = '#c9c6ba';
const RENDER: Mat = '#dcd8cd';
const PANEL: Mat = '#d8d4c8';
const SOCLE: Mat = '#a5a195';
const SHEET: Mat = 'metal#8b8b85';
const CREAM_RAIL: Mat = '#d9d3bd';
const ASPHALT: Mat = '#716f6b';
const GRANITE: Mat[] = ['#a7a29a', '#9d9890', '#b0aba2', '#a29c92'];
const STEP: Mat = '#aaa59a';
const GRASS: Mat = '#717850';
const LEAF: Mat[] = ['#5b6e3a', '#6b7a3e', '#7c7a3c', '#4f6336', '#8a7440'];

const noise = (x: number, y: number) => {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [u, v] = [x - i, y - j].map((k) => k * k * (3 - 2 * k));
  return (pick(i, j) * (1 - u) + pick(i + 1, j) * u) * (1 - v) + (pick(i, j + 1) * (1 - u) + pick(i + 1, j + 1) * u) * v;
};
/** stations from a to b, at most `step` apart, with every bend of the line */
function stations(w: Walk, a: number, b: number, step: number): number[] {
  const must = [a, ...w.s.filter((s) => s > a + 0.05 && s < b - 0.05), b];
  return must.slice(0, -1).flatMap((s, i) => { const l = must[i + 1] - s; const n = Math.max(1, Math.ceil(l / step)); return Array.from({ length: n }, (_, k) => s + (l * k) / n); }).concat(b);
}
const put = ([x, z]: Pt2, y: number): V3 => [x, y, z];
/** upright skin along a line, seen from its outer side, or with `back` from behind */
function skin(p: Part, m: Mat, w: Walk, ts: number[], out: number, y0: Height, y1: Height, light = 1, back = false) {
  for (let i = 0; i + 1 < ts.length; i++) {
    const [a, b] = [ts[i], ts[i + 1]];
    const [q, r] = [w.at(a, out), w.at(b, out)];
    const c: V3[] = [put(q, y0(a)), put(r, y0(b)), put(r, y1(b)), put(q, y1(a))];
    if (back) p.quad(m, c[1], c[0], c[3], c[2], light); else p.quad(m, c[0], c[1], c[2], c[3], light);
  }
}
/** moulding [outward, above the line's top][] carried along a line that may rise and fall; both ends closed */
function moulding(p: Part, m: Mat | Mat[], w: Walk, ts: number[], top: Height, prof: Pt2[], ends = true) {
  const at = (t: number, j: number): V3 => put(w.at(t, prof[j][0]), top(t) + prof[j][1]);
  const of = (j: number) => (typeof m === 'string' ? m : m[j]);
  for (let i = 0; i + 1 < ts.length; i++) for (let j = 0; j + 1 < prof.length; j++) p.quad(of(j), at(ts[i], j), at(ts[i + 1], j), at(ts[i + 1], j + 1), at(ts[i], j + 1), 0.97 + 0.05 * pick(i * 1.7, w.len));
  if (ends) for (let j = 1; j + 1 < prof.length; j++) {
    const [a, b] = [ts[0], ts[ts.length - 1]];
    p.tri(of(0), at(a, 0), at(a, j), at(a, j + 1));
    p.tri(of(0), at(b, 0), at(b, j + 1), at(b, j));
  }
}
/** single leaves in a lump, drooping where `hang` */
function leaves(p: Part, c: V3, r: V3, n: number, seed: number, hang = 0) {
  p.detail(0.1, () => {
    for (let i = 0; i < n; i++) {
      const k = (j: number) => pick(seed * 3.7 + i, j + 0.3);
      const [u, v, s] = [k(1) * 6.283, k(2) * 2 - 1, 0.45 + 0.55 * Math.sqrt(k(3))];
      const e = Math.sqrt(1 - v * v);
      const o: V3 = [c[0] + Math.cos(u) * e * r[0] * s, c[1] + v * r[1] * s - hang * k(4) * k(4), c[2] + Math.sin(u) * e * r[2] * s];
      const [g, t, tip] = [0.05 + 0.045 * k(5), k(6) * 6.283, 0.35 + 0.5 * k(7)];
      const [cs, sn] = [Math.cos(t) * g, Math.sin(t) * g];
      const q: [V3, V3, V3, V3] = [[o[0] - sn, o[1], o[2] + cs], [o[0] + cs * 0.6, o[1] - g * tip, o[2] + sn * 0.6], [o[0] + sn, o[1], o[2] - cs], [o[0] - cs * 0.6, o[1] + g * tip, o[2] - sn * 0.6]];
      const m = LEAF[Math.floor(k(8) * LEAF.length)];
      p.quad(m, ...q, 0.85 + 0.3 * k(9));
      p.quad(m, q[3], q[2], q[1], q[0], 0.85 + 0.3 * k(9));
    }
  });
}

// ------------------------------------------------------------ retaining wall towards the street

/** steel railing on the beam: posts on foot plates, tube on top, upright bars above a lower rail */
function railing(p: Part, w: Walk, a: number, b: number, top: Height, out: number) {
  const n = Math.round((b - a) / 1.57);
  const at = (t: number, y: number): V3 => put(w.at(t, out), top(t) + y);
  for (let i = 0; i <= n; i++) {
    const t = a + ((b - a) * i) / n;
    p.on(w.at(Math.max(0, t - 0.08), out), w.at(Math.min(w.len, t + 0.08), out), (q, l) => {
      q.box(RAIL, l / 2 - 0.022, l / 2 + 0.022, top(t), top(t) + 0.83, -0.03, 0.03, true);
      q.box(RAIL, l / 2 - 0.08, l / 2 + 0.08, top(t) - 0.02, top(t) + 0.018, -0.055, 0.055, true);
      q.detail(0.03, () => { for (const x of [-0.055, 0.055]) q.limb('#8f8d84', [l / 2 + x, top(t) + 0.015, 0.03], [l / 2 + x, top(t) + 0.035, 0.03], 0.012, 0.012, 6); });
    });
    if (i === n) break;
    const u = a + ((b - a) * (i + 1)) / n;
    const s = (k: number, y: number): V3 => { const [c, d] = [at(t, y), at(u, y)]; return [c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * k, c[2] + (d[2] - c[2]) * k]; };
    p.limb(RAIL, at(t, 0.85), at(u, 0.85), 0.034, 0.034, 8);
    p.limb(RAIL, at(t, 0.14), at(u, 0.14), 0.02, 0.02, 6);
    const bars = Math.round((u - t) / 0.115);
    for (let k = 1; k < bars; k++) p.limb(RAIL, s(k / bars, 0.14), s(k / bars, 0.84), 0.0105, 0.0105, 4);
  }
}

/** wall of exposed aggregate from below the pavement to its beam: weathered patches, grains, damp below the beam; ribs or plain joints */
function rough(p: Part, w: Walk, top: Height, ribs: [from: number, to: number, pitch: number] | null, joints: number) {
  const foot: Height = (t) => lower(...w.at(t)) - 0.7;
  const under: Height = (t) => top(t) - 0.28;
  const ts = stations(w, 0, w.len, 0.5);
  for (let i = 0; i + 1 < ts.length; i++) {
    const [a, b] = [ts[i], ts[i + 1]];
    const n = Math.max(1, Math.round((under(a) - foot(a)) / 0.45));
    if (under(a) - foot(a) < 0.05) continue;
    for (let j = 0; j < n; j++) {
      const y = (t: number, k: number) => foot(t) + ((under(t) - foot(t)) * k) / n;
      const f = 0.93 + 0.1 * noise(a * 0.3, j * 0.3 + w.len) + 0.012 * pick(i, j + 5);
      p.quad(ROUGH, put(w.at(a), y(a, j)), put(w.at(b), y(b, j)), put(w.at(b), y(b, j + 1)), put(w.at(a), y(a, j + 1)), f);
    }
  }
  const skinAt = (t: number, y: number, d = 0.004): V3 => put(w.at(t, d), y);
  p.detail(0.05, () => {
    for (let i = 0; i < w.len * 95; i++) {
      const t = pick(i, 1.3) * (w.len - 0.3) + 0.1;
      const y = foot(t) + 0.6 + pick(i, 2.7) * (under(t) - foot(t) - 0.65);
      if (under(t) - foot(t) < 0.8) continue;
      const g = 0.007 + 0.013 * pick(i, 4.1);
      p.quad(['#c0b196', '#8b7d66', '#cabda3', '#94866e', '#b09272'][i % 5], skinAt(t - g, y), skinAt(t, y - g * 0.8), skinAt(t + g, y + g * 0.2), skinAt(t, y + g * 0.9));
    }
  });
  p.detail(0.16, () => {
    // damp that creeps down from the beam, deeper at some places than at others
    const deep = (t: number, k: number) => Math.min(under(t) - foot(t) - 0.75, 0.03 + 0.05 * k + (0.16 + 0.1 * k) * noise(t * 1.6 + k * 3, 4) + (0.3 - 0.12 * k) * Math.max(0, noise(t * 0.8 + k, 9) - 0.5) + 0.03 * noise(t * 7, k));
    for (const k of [1, 0]) for (let i = 0, n = Math.round(w.len / 0.16); i < n; i++) {
      const [q, r] = [(w.len * i) / n, (w.len * (i + 1)) / n];
      const [d, e] = [deep(q, k), deep(r, k)];
      if (d > 0.02 && e > 0.02) p.quad(k ? '#94866d' : STAIN, skinAt(q, under(q) - d, 0.007 - k * 0.003), skinAt(r, under(r) - e, 0.007 - k * 0.003), skinAt(r, under(r), 0.007 - k * 0.003), skinAt(q, under(q), 0.007 - k * 0.003));
    }
  });
  if (ribs) for (let t = ribs[0]; t < ribs[1]; t += ribs[2]) p.on(w.at(t - 0.17), w.at(t + 0.17), (q, l) => {
    const y1 = under(t) + 0.06;
    const n = Math.max(2, Math.round((y1 - foot(t)) / 0.7));
    for (let k = 0; k < n; k++) q.box(RIB, 0, l, foot(t) + ((y1 - foot(t)) * k) / n, foot(t) + ((y1 - foot(t)) * (k + 1)) / n, -0.05, 0.14, false, 0.88 + 0.16 * noise(t * 3, k * 0.8));
    q.detail(0.02, () => { for (const x of [0.05, 0.1, 0.17, 0.24, 0.29]) q.flat('#8f897c', x + 0.012 * pick(t, x), x + 0.02, y1 - 0.25 - 0.9 * pick(t, x + 1), y1 - 0.05, 0.142); });
  });
  if (joints) for (let t = joints * 0.6; t < w.len; t += joints) if (under(t) - foot(t) > 0.8) p.detail(0.03, () => p.quad('#4d463b', skinAt(t - 0.012, foot(t), 0.007), skinAt(t + 0.012, foot(t), 0.007), skinAt(t + 0.012, under(t), 0.007), skinAt(t - 0.012, under(t), 0.007)));
  // beam with its joints and drips of lime
  const bs = stations(w, 0, w.len, 1.3);
  moulding(p, [BEAM, BEAM, BEAM, BEAM, BEAM_TOP, BEAM_TOP], w, bs, top, [[-0.02, -0.28], [0.17, -0.29], [0.19, -0.26], [0.19, -0.025], [0.165, 0], [-0.4, 0.012], [-0.4, -0.35]]);
  p.detail(0.025, () => {
    for (let t = 2.1; t < w.len; t += 3.93) { p.quad('#59544a', skinAt(t - 0.008, top(t) - 0.28, 0.193), skinAt(t + 0.008, top(t) - 0.28, 0.193), skinAt(t + 0.008, top(t) - 0.02, 0.193), skinAt(t - 0.008, top(t) - 0.02, 0.193)); p.quad('#59544a', skinAt(t - 0.008, top(t) + 0.008, 0.16), skinAt(t + 0.008, top(t) + 0.008, 0.16), skinAt(t + 0.008, top(t) + 0.018, -0.39), skinAt(t - 0.008, top(t) + 0.018, -0.39)); }
    for (let i = 0; i < w.len * 1.3; i++) {
      const [t, h, g] = [0.2 + pick(i, 7.7) * (w.len - 0.5), 0.05 + 0.2 * pick(i, 8.8), 0.006 + 0.014 * pick(i, 9.9)];
      p.quad(i % 3 ? '#7d7668' : '#c9c5b9', skinAt(t - g * 0.5, top(t) - 0.03 - h, 0.1925), skinAt(t + g * 0.4, top(t) - 0.03 - h, 0.1925), skinAt(t + g, top(t) - 0.03, 0.1925), skinAt(t - g, top(t) - 0.03, 0.1925));
    }
  });
}

// ------------------------------------------------------------ priory walls

/** iron rail between two piers, brown planting board behind it, creeper over the edge */
function bay(q: Part, l: number, seed: number, green: number) {
  const [lo, mid, hi] = [GARDEN_CAP + 0.12, PIER_CAP - 0.45, PIER_CAP - 0.27];
  const z = -0.2;
  for (const y of [lo, mid, hi]) q.limb(CREAM_RAIL, [0, y, z], [l, y, z], 0.014, 0.014, 5);
  const n = Math.max(2, Math.round(l / 0.19));
  for (let i = 1; i < n; i++) q.limb(CREAM_RAIL, [(l * i) / n, i % 3 ? lo : GARDEN_CAP, z], [(l * i) / n, i % 3 ? mid : hi, z], 0.0095, 0.0095, 4);
  q.box('#6e5442', 0, l, GARDEN_CAP + 0.02, GARDEN_CAP + 0.29, -0.31, -0.27, true);
  q.box('#4c4335', 0, l, GARDEN_CAP + 0.02, GARDEN_CAP + 0.22, -0.48, -0.31);
  if (!green) return;
  for (let x = 0.15 + 0.3 * pick(seed, 1); x < l - 0.1; x += 0.24 + 0.4 * pick(x, seed)) {
    if (pick(x * 5, seed) > green) continue;
    leaves(q, [x, GARDEN_CAP + 0.2, -0.16], [0.26, 0.17, 0.13], 46, seed * 31 + x * 17);
    // strands that hang down over the cornice
    if (pick(x, seed + 4) < 0.55) {
      let v: V3 = [x, GARDEN_CAP + 0.1, 0.17];
      const k = 2 + Math.floor(5 * pick(x, seed + 5));
      for (let i = 0; i < k; i++) {
        const w: V3 = [v[0] + (pick(i, x + seed) - 0.5) * 0.2, v[1] - 0.13 - 0.12 * pick(i, x), i ? (v[1] < GARDEN_CAP - 0.3 ? 0.03 : 0.17) : 0.18];
        q.limb('#6b5c42', v, w, 0.005, 0.004, 3);
        leaves(q, w, [0.09, 0.09, 0.012], 9 - i, seed * 7 + x * 3 + i);
        v = w;
      }
    }
  }
}

/** square pier with its hollow cap under a sheet of zinc; at 0,0 of the part */
function pier(q: Part, x: number, y0: number, y1: number, h = 0.24, z = -0.24) {
  const ring: Pt2[] = [[x - h, z + h], [x + h, z + h], [x + h, z - h], [x - h, z - h]];
  q.run(ring, [[0, y0], [0, y1 - 0.24]], RENDER, true);
  q.run(ring, [[0, y1 - 0.24], [0.018, y1 - 0.23], [0.018, y1 - 0.2], [0.03, y1 - 0.17], [0.055, y1 - 0.13], [0.09, y1 - 0.105], [0.095, y1 - 0.075]], RENDER, true);
  q.run(ring, [[0.095, y1 - 0.08], [0.125, y1 - 0.085], [0.125, y1 - 0.06], [-h + 0.001, y1]], SHEET, true);
}

function gardenWall(p: Part) {
  const w = walk(GARDEN);
  const at = piers();
  const [cornice, socle] = [GARDEN_CAP - 0.23, 1.74];
  const foot: Height = (t) => upper(...w.at(t, 0.2)) - 0.35;
  const flat = (y: number): Height => () => y;
  const H = 0.295;
  at.forEach((s, i) => {
    const [a, b] = [Math.max(0, s - H), Math.min(w.len, s + H)];
    p.on(w.at(a), w.at(b), (q, l) => {
      q.box(RENDER, 0, l, foot(s), cornice, -0.12, 0, false, 0.99);
      q.run([[0, -0.1], [0, 0.035], [l, 0.035], [l, -0.1]], [[-0.03, cornice - 0.01], [0.0, cornice], [0.02, cornice + 0.05], [0.085, cornice + 0.13], [0.12, cornice + 0.15], [0.12, cornice + 0.2]], RENDER);
      q.run([[0, -0.1], [0, 0.035], [l, 0.035], [l, -0.1]], [[0.12, cornice + 0.19], [0.15, cornice + 0.19], [0.16, cornice + 0.225], [-0.02, cornice + 0.275]], SHEET);
      q.quad(SHEET, [0, cornice + 0.272, 0.06], [l, cornice + 0.272, 0.06], [l, cornice + 0.272, -0.5], [0, cornice + 0.272, -0.5]);
      pier(q, l / 2, cornice + 0.2, PIER_CAP);
    });
    const next = at[i + 1];
    if (next === undefined) return;
    const ts = stations(w, s + H, next - H, 0.8);
    // render ends unevenly above the bare cement of the foot
    for (let k = 0; k + 1 < ts.length; k++) skin(p, PANEL, w, [ts[k], ts[k + 1]], -0.05, flat(socle), flat(cornice), 0.965 + 0.05 * noise(ts[k] * 1.3, 3));
    for (let k = 0; k + 1 < ts.length; k++) skin(p, SOCLE, w, [ts[k], ts[k + 1]], -0.085, foot, flat(socle + 0.01), 0.9 + 0.15 * noise(ts[k] * 1.7, 8));
    p.detail(0.04, () => moulding(p, PANEL, w, ts, flat(socle), [[-0.09, 0.0], [-0.05, 0.0], [-0.05, 0.01]], false));
    moulding(p, RENDER, w, ts, flat(cornice), [[-0.05, 0], [0, 0], [0.02, 0.05], [0.085, 0.13], [0.12, 0.15], [0.12, 0.2]], false);
    moulding(p, SHEET, w, ts, flat(cornice), [[0.12, 0.19], [0.15, 0.19], [0.16, 0.225], [-0.5, 0.27]], false);
    // rain marks under the sheet, cracks and a weep hole in the foot
    p.detail(0.05, () => {
      for (let k = 0; k < 7; k++) {
        const [t, h, g] = [s + H + 0.1 + pick(i, k) * (next - s - 2 * H - 0.2), 0.12 + 0.75 * pick(i + 3, k) ** 2, 0.02 + 0.05 * pick(i, k + 9)];
        const c = (u: number, y: number): V3 => put(w.at(u, -0.046), y);
        p.quad('#c6c1b3', c(t - g * 0.3, cornice - h), c(t + g * 0.4, cornice - h * 0.9), c(t + g, cornice), c(t - g, cornice));
      }
      const t = (s + next) / 2 + 0.5;
      p.quad('#2d2b27', put(w.at(t, -0.08), 1.22), put(w.at(t + 0.07, -0.08), 1.22), put(w.at(t + 0.07, -0.08), 1.36), put(w.at(t, -0.08), 1.36));
    });
    // the rail bends with the wall: straight from pier to pier
    p.on(w.at(s + 0.24), w.at(next - 0.24), (q, l) => {
      bay(q, l, i + 1, i > 9 ? 0.35 : 0.85);
      if (i === at.length - 2) {
        const [x, y] = [l * 0.45, 3.2];
        q.box('#e6e6e0', x - 0.3, x + 0.3, y, y + 0.36, -0.06, -0.02);
        q.box('#20335f', x - 0.285, x + 0.285, y + 0.015, y + 0.345, -0.03, -0.012);
        q.text('#eceae2', '1. PREDIGER-', x, y + 0.205, 0.066, -0.011, 0.002);
        q.text('#eceae2', 'GASSE', x, y + 0.075, 0.066, -0.011, 0.002);
      }
    });
  });
  skin(p, RENDER, w, stations(w, 0, w.len, 2), -0.5, (t) => garden(...w.at(t)) - 1.2, flat(GARDEN_CAP + 0.04), 0.93, true);
  leavesOnWall(p, w);
}
/** creeper that has taken hold of the render here and there */
function leavesOnWall(p: Part, w: Walk) {
  p.detail(0.012, () => {
    for (let i = 0; i < 9; i++) {
      let [t, y] = [3 + pick(i, 21) * (w.len - 8), GARDEN_CAP - 0.25];
      for (let k = 0; k < 9; k++) {
        const [u, v] = [t + (pick(i, k + 22) - 0.5) * 0.35, y - 0.06 - 0.12 * pick(i, k + 40)];
        p.limb('#7a6b52', put(w.at(t, -0.04), y), put(w.at(u, -0.04), v), 0.004, 0.003, 3);
        [t, y] = [u, v];
      }
    }
  });
}

/** free wall seen from both sides under a coping that sheds the rain */
function fence(p: Part, line: Pt2[], foot: Height, top: Height, thick: number, m: Mat = RENDER) {
  const w = walk(line);
  const ts = stations(w, 0, w.len, 1.2);
  for (let k = 0; k + 1 < ts.length; k++) {
    const f = 0.95 + 0.07 * noise(ts[k] * 0.9, w.len);
    skin(p, m, w, [ts[k], ts[k + 1]], 0, foot, (t) => top(t) - 0.08, f);
    skin(p, m, w, [ts[k], ts[k + 1]], -thick, foot, (t) => top(t) - 0.08, f * 0.97, true);
  }
  moulding(p, [m, m, SHEET, SHEET, SHEET, SHEET, SHEET], w, ts, top, [[-0.01, -0.12], [0.04, -0.1], [0.04, -0.06], [0.065, -0.06], [0.065, -0.03], [-thick / 2, 0.03], [-thick - 0.065, -0.03], [-thick - 0.065, -0.1]]);
  for (const [t, a, b] of [[0, -thick, 0], [w.len, 0, -thick]]) { const [u, v] = [w.at(t, a), w.at(t, b)]; p.quad(m, put(u, foot(t)), put(v, foot(t)), put(v, top(t) - 0.06), put(u, top(t) - 0.06), 0.96); }
}

function yardWalls(p: Part) {
  const cut = YARD_WALL.findIndex((q) => q[0] === 698.08);
  const top: Height = () => 2.5;
  fence(p, YARD_WALL.slice(0, cut + 1), () => -1.7, top, 0.34);
  fence(p, YARD_WALL.slice(cut + 1), () => 0, top, 0.34);
  // gate of two iron leaves between piers
  p.on(YARD_WALL[cut], YARD_WALL[cut + 1], (q, l) => {
    const y0 = upper(698.9, -232.7);
    for (const x of [-0.12, l + 0.12]) pier(q, x, y0 - 0.5, 2.95, 0.26, -0.17);
    q.box(STEP, 0.14, l - 0.14, y0 - 0.4, y0 + 0.03, -0.4, 0.05);
    for (const [a, b] of [[0.17, l / 2 - 0.01], [l / 2 + 0.01, l - 0.17]]) {
      for (const y of [y0 + 0.1, y0 + 0.75, y0 + 1.95]) q.box(IRON, a, b, y, y + 0.045, -0.19, -0.15, true);
      for (const x of [a, b - 0.045]) q.box(IRON, x, x + 0.045, y0 + 0.06, y0 + 2.05, -0.19, -0.15, true);
      const n = Math.round((b - a) / 0.12);
      for (let i = 1; i < n; i++) { const x = a + ((b - a) * i) / n; q.limb(IRON, [x, y0 + 0.12, -0.17], [x, y0 + 2.12, -0.17], 0.01, 0.01, 5); q.lathe(IRON, [[0.018, y0 + 2.1], [0.02, y0 + 2.13], [0, y0 + 2.24]], x, -0.17, 5); }
      q.quad(IRON, [a, y0 + 0.12, -0.172], [b, y0 + 0.12, -0.172], [b, y0 + 0.77, -0.172], [a, y0 + 0.77, -0.172]);
      q.quad(IRON, [b, y0 + 0.12, -0.174], [a, y0 + 0.12, -0.174], [a, y0 + 0.77, -0.174], [b, y0 + 0.77, -0.174]);
    }
    q.box('#8a7a4a', l / 2 - 0.05, l / 2 + 0.05, y0 + 1.0, y0 + 1.16, -0.15, -0.13);
  });
  // bed between drive, steps and yard; its parapet by the laser scan
  fence(p, [[691.2, -236.35], [687.14, -229.97]], () => -1.9, () => 1.55, 0.3);
  fence(p, [[687.14, -229.97], [686.42, -228.83], [687.5, -224.56], [690.93, -222.22], [693.69, -225.68]], () => -3.3, () => 1.3, 0.3);
  fence(p, [[687.35, -229.95], [693.4, -225.95]], () => 0, () => 0.7, 0.2, SOCLE);
  // the garden's edge above the yard
  const end: Pt2 = [709.86, -247.5];
  fence(p, [...SHELF_WALL, end], () => 0.3, () => SHELF_Y + 0.2, 0.36);
  const w = walk([...SHELF_WALL, end]);
  for (const [a, b] of [[0.1, w.s[1]], [w.s[1], w.len - 0.1]]) p.on(w.at(a, -0.18), w.at(b - 0.001, -0.18), (q, l) => {
    const y = SHELF_Y + 0.2;
    for (const h of [0.12, 0.95]) q.limb(CREAM_RAIL, [0, y + h, 0], [l, y + h, 0], 0.016, 0.016, 6);
    const n = Math.round(l / 0.12);
    for (let i = 0; i <= n; i++) q.limb(CREAM_RAIL, [(l * i) / n, y + (i % 12 ? 0.12 : 0), 0], [(l * i) / n, y + 0.95, 0], i % 12 ? 0.008 : 0.017, i % 12 ? 0.008 : 0.017, 5);
  });
  const [s, , c] = SHELF_STEPS;
  for (const line of [[[703.1, -256.5], s, SHELF_STEPS[1]], [c, [712.2, -251.33]]] as Pt2[][]) fence(p, line, () => SHELF_Y - 0.3, () => garden(...s) + 0.1, 0.22, SOCLE);
}

// ------------------------------------------------------------ ground

const pave = (p: Part, rings: Pt2[][], h: (x: number, z: number) => number, m: Mat | ((x: number, z: number) => Mat)) => {
  const t = tiles(rings, h);
  for (let i = 0; i < t.length; i += 3) p.up(typeof m === 'string' ? m : m(t[i][0], t[i][2]), t[i], t[i + 1], t[i + 2]);
};

/** kerb stones on the side `s` of a line, their face on the line itself, going down to below the street's paving */
function kerb(p: Part, line: Pt2[], h: (x: number, z: number) => number, s: 1 | -1, wide: number) {
  const w = walk(line);
  for (let i = 0; i + 1 < line.length; i++) {
    const l = w.s[i + 1] - w.s[i];
    const n = Math.max(1, Math.round(l / 1.05));
    for (let k = 0; k < n; k++) {
      const [a, b] = [w.s[i] + (l * k) / n, w.s[i] + (l * (k + 1)) / n - 1e-4];
      const g = Math.min(0.006, (b - a) / 10);
      const v = (t: number, d: number, dy: number): V3 => { const q = w.at(t, d * s); return [q[0], h(...q) + dy, q[1]]; };
      const m = GRANITE[Math.floor(pick(i * 7 + k, w.len) * 4)];
      const c = [v(a + g, 0, -0.9), v(b - g, 0, -0.9), v(b - g, 0, -0.006), v(a + g, 0, -0.006), v(a + g, 0.02, 0.012), v(b - g, 0.02, 0.012), v(a + g, wide, 0.012), v(b - g, wide, 0.012)];
      const face = (e: number[]) => (s < 0 ? p.quad(m, c[e[0]], c[e[1]], c[e[2]], c[e[3]]) : p.quad(m, c[e[3]], c[e[2]], c[e[1]], c[e[0]]));
      face([0, 1, 2, 3]); face([3, 2, 5, 4]); face([4, 5, 7, 6]);
    }
  }
  // dark joint behind the gaps
  skin(p, '#5d5952', w, stations(w, 0, w.len, 3), 0.012 * s, (t) => h(...w.at(t)) - 0.9, (t) => h(...w.at(t)) - 0.01, 0.9, s > 0);
}

function treads(p: Part, list: Tread[], down: number, m: Mat = STEP) {
  list.forEach(({ ring: [a, b, c, d], y, rise }, i) => {
    const f = 0.93 + 0.1 * pick(i, down);
    const l = Math.hypot(d[0] - a[0], d[1] - a[1]);
    // nosing 2 cm over the riser
    const o: Pt2 = [((a[0] - d[0]) / l) * 0.022, ((a[1] - d[1]) / l) * 0.022];
    const [e, g]: Pt2[] = [[a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]]];
    p.quad(m, put(a, y - rise - (i ? 0.03 : down)), put(b, y - rise - (i ? 0.03 : down)), put(b, y - 0.05), put(a, y - 0.05), f * 0.9);
    p.quad(m, put(e, y - 0.05), put(g, y - 0.05), put(g, y), put(e, y), f);
    p.quad(m, put(e, y), put(g, y), put(c, y), put(d, y), f);
    p.detail(0.05, () => p.quad('#6f6b62', put([a[0] - o[0] * 1.5, a[1] - o[1] * 1.5], y + 0.003), put([b[0] - o[0] * 1.5, b[1] - o[1] * 1.5], y + 0.003), put([b[0] - o[0] * 3.6, b[1] - o[1] * 3.6], y + 0.003), put([a[0] - o[0] * 3.6, a[1] - o[1] * 3.6], y + 0.003)));
  });
}

function stairs(p: Part) {
  const south = southStairs(), north = northStairs();
  treads(p, south, 0.9);
  treads(p, north, 0.9);
  treads(p, gardenSteps(), 0.3);
  // last riser up to the promenade
  const top = north[north.length - 1];
  const [d, c] = [top.ring[3], top.ring[2]];
  p.quad(STEP, put(d, top.y - 0.02), put(c, top.y - 0.02), put(c, upper(...c) + 0.004), put(d, upper(...d) + 0.004), 0.9);
  const g = gardenSteps().at(-1)!;
  p.quad(STEP, put(g.ring[3], g.y - 0.02), put(g.ring[2], g.y - 0.02), put(g.ring[2], garden(...g.ring[2]) + 0.01), put(g.ring[3], garden(...g.ring[3]) + 0.01), 0.9);
  // slope for prams beside the wall of the bed, and the handrail above it
  const inner = (t: Tread, k: 0 | 3, into: number): Pt2 => { const [a, b] = k ? [t.ring[3], t.ring[2]] : [t.ring[0], t.ring[1]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) / l) * into, a[1] + ((b[1] - a[1]) / l) * into]; };
  for (const [i, j] of [[0, 7], [9, 15]]) {
    const [a, b] = [south[i], south[j]];
    for (const into of [0.12, 0.62]) {
      const [q, r] = [[inner(a, 0, into), inner(a, 0, into + 0.2)], [inner(b, 3, into), inner(b, 3, into + 0.2)]];
      const [y0, y1] = [a.y - a.rise + 0.02, b.y + 0.05];
      p.quad(RIB, put(q[0], y0), put(q[1], y0), put(r[1], y1), put(r[0], y1));
      p.quad(RIB, put(q[1], y0 - 0.2), put(r[1], y1 - 0.2), put(r[1], y1), put(q[1], y0), 0.85);
      p.quad(RIB, put(r[0], y1 - 0.2), put(q[0], y0 - 0.2), put(q[0], y0), put(r[0], y1), 0.85);
    }
    const [u, v] = [put(inner(a, 0, 0.09), a.y + 0.88), put(inner(b, 3, 0.09), b.y + 0.88)];
    p.limb(RAIL, u, v, 0.021, 0.021, 8);
    for (const k of [0.06, 0.5, 0.94]) { const h: V3 = [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k, u[2] + (v[2] - u[2]) * k]; p.limb(RAIL, [h[0], h[1] - 0.06, h[2]], h, 0.008, 0.008, 5); const e: Pt2 = [h[0] - 0.075, h[2] + 0.055]; p.limb(RAIL, [h[0], h[1] - 0.06, h[2]], put(e, h[1] - 0.06), 0.008, 0.008, 5); }
  }
  const [a, b] = [south[7], south[9]].map((t, i) => put(inner(t, i ? 0 : 3, 0.09), t.y + 0.88));
  p.limb(RAIL, a, b, 0.021, 0.021, 8);
}

function ground(p: Part) {
  // asphalt, mended here and there
  pave(p, PROMENADE, upper, (x, z) => ['#74726d', '#716f6a', '#777570'][Math.floor(noise(x * 0.12, z * 0.12) * 2.99)]);
  pave(p, STRIP, upper, ASPHALT);
  pave(p, WALK, lower, '#6f6d69');
  pave(p, RAMP, drive, 'rub#938c80');
  pave(p, YARD, yard, 'rub#9b9487');
  pave(p, BED_YARD, (x, z) => yard(x, z) + 0.05, GRASS);
  pave(p, BED_STAIRS, () => BED, GRASS);
  pave(p, SHELF, () => SHELF_Y, GRASS);
  pave(p, LAWN.slice(0, 1), garden, '#6b7149');
  pave(p, LAWN.slice(1), (x, z) => garden(x, z) + 0.08, '#5d4f3c');
  pave(p, PATH, garden, '#aa9d86');
  kerb(p, LOW_KERB, lower, -1, 0.2);
  kerb(p, HIGH_KERB, upper, 1, 0.24);
  // the open edges of this ground go down below the street
  const foot = walk(RAMP_FOOT);
  const fs = stations(foot, 0, foot.len, 2);
  skin(p, '#77736b', foot, fs, 0, (t) => drive(...foot.at(t)) - 1, (t) => drive(...foot.at(t)));
  const side = walk([[693.4, -220.83], LOW_KERB[0]]);
  skin(p, GRANITE[1], side, [0, side.len], 0, (t) => lower(...side.at(t)) - 0.9, (t) => lower(...side.at(t)));
  // edging of the grass, blades and dead leaves
  p.detail(0.06, () => {
    for (const [rings, h] of [[BED_YARD, (x: number, z: number) => yard(x, z) + 0.05], [LAWN.slice(1), (x: number, z: number) => garden(x, z) + 0.08]] as [Pt2[][], (x: number, z: number) => number][])
      for (const r of rings) r.forEach((a, i) => { const b = r[(i + 1) % r.length]; for (const [q, e] of [[a, b], [b, a]]) p.quad('#8e897d', put(q, h(...q) - 0.15), put(e, h(...e) - 0.15), put(e, h(...e) + 0.02), put(q, h(...q) + 0.02), 0.95); });
  });
  const blade = (rings: Pt2[][], h: (x: number, z: number) => number, per: number, seed: number) => {
    const t = tiles(rings, h);
    for (let i = 0; i < t.length; i += 3) {
      const [a, b, c] = [t[i], t[i + 1], t[i + 2]];
      const n = Math.round(Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) * 0.5 * per + pick(i, seed));
      for (let k = 0; k < n; k++) {
        let [u, v] = [pick(i + seed, k), pick(i, k + seed + 0.5)];
        if (u + v > 1) [u, v] = [1 - u, 1 - v];
        const o: V3 = [a[0] + (b[0] - a[0]) * u + (c[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v, a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v];
        const [w, s] = [pick(k, i) * 6.283, 0.04 + 0.07 * pick(k + 1, i)];
        const [cs, sn] = [Math.cos(w) * s, Math.sin(w) * s];
        const m = ['#7d8556', '#697248', '#868c5c', '#747c4c'][Math.floor(pick(i, k * 3.1) * 4)];
        for (const e of [1, -1]) p.tri(m, [o[0] - cs * 0.16 * e, o[1], o[2] - sn * 0.16 * e], [o[0] + cs * 0.16 * e, o[1], o[2] + sn * 0.16 * e], [o[0] + sn * 0.5, o[1] + s, o[2] - cs * 0.5]);
      }
    }
  };
  p.detail(0.03, () => { blade(LAWN.slice(0, 1), garden, 18, 1); blade(BED_YARD, (x, z) => yard(x, z) + 0.05, 18, 2); blade(BED_STAIRS, () => BED, 18, 3); blade(SHELF, () => SHELF_Y, 18, 4); });
}

function planting(p: Part) {
  // shrubs: those by the sacristy as photographed, the others where the orthophoto is green between the trees
  const at: [x: number, z: number, y: number, r: number, h: number, flower?: Mat][] = [
    [710.6, -283.3, 3.0, 0.75, 0.85], [711.9, -282.1, 3.0, 0.9, 0.95, '#b8404a'], [713.2, -280.4, 3.0, 0.7, 0.7], [709.3, -284.9, 3.0, 0.5, 0.65, '#b8404a'],
    [716.6, -274.2, 3.0, 0.8, 0.7], [717.6, -269.6, 3.0, 0.85, 0.75], [717.4, -263.6, 3.0, 0.8, 0.7], [716.0, -258.8, 2.85, 0.7, 0.6],
    [708.0, -255.6, 2.95, 0.5, 0.4, '#d8b04a'], [709.2, -256.6, 2.95, 0.55, 0.42, '#c65a6a'], [708.9, -257.8, 2.95, 0.45, 0.38, '#e2ded0'], [707.3, -255.9, 2.95, 0.4, 0.34],
    [689.2, -226.2, BED, 0.8, 0.6], [690.6, -224.4, BED, 0.6, 0.5], [704.4, -244.2, 0.88, 0.6, 0.55], [707.9, -248, 0.9, 0.55, 0.5],
  ];
  at.forEach(([x, z, y, r, h, f], i) => bush(p, ['#56693d', '#64754a', '#4f6439'][i % 3], [x, y + h * 0.8, z], [r, h, r * 0.9], 200 + i, f));
}

export function terrace(p: Part) {
  const s = walk(SOUTH), n = walk(NORTH);
  const [st, nt] = [southTop(), northTop()];
  rough(p, s, st, [s.on(697.6, -226.9), s.on(724.4, -267.2), 2.7], 0);
  rough(p, n, nt, null, 5);
  railing(p, s, 0.12, s.len - 0.12, st, -0.02);
  railing(p, n, 0.1, n.len - 0.5, nt, -0.02);
  // both ends of the southern wall
  for (const [t, a, b] of [[0, -0.4, 0], [s.len, 0, -0.4]]) { const [q, r] = [s.at(t, a), s.at(t, b)]; const y = lower(...q) - 0.8; p.quad(ROUGH, put(q, y), put(r, y), put(r, st(t) - 0.27), put(q, st(t) - 0.27), 0.95); }
  gardenWall(p);
  yardWalls(p);
  stairs(p);
  ground(p);
  planting(p);
}
