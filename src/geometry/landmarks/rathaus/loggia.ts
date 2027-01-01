import { Part, type V3 } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { AXIS } from './frame';
import { CARVED, corbels, finial, glaze, head, IRON, knob, mould, op, outline, PALE, parapet, reseed, SHADE, SHAFT, shaft, STONE, sweep, wall, WOOD } from './gothic';
import { blossoms, crown, dormer, flowered, impost, L, noble, pair, sillband, triple, upperband } from './wings';
import { archway, door, HALL, mainTower, openwork, pedestal, petals, pillar, smallSide, smallTop, statueStorey } from './towers';

/** The park front between the corner pavilions: arcades with a vaulted walk, open loggia, small towers, terrace and stairs. */

/** groined vault between z0 (front) and z1 over one bay, seen from below, with ribs and a hanging lamp */
export function vault(p: Part, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, lamp = true) {
  const n = 6;
  const [w, d] = [x1 - x0, z0 - z1];
  const curve = (t: number) => { const u = Math.abs(t * 2 - 1); return rise * Math.sqrt(Math.max(0, 1 - u * u)) * (1 - 0.12 * (1 - u)); };
  const at = (i: number, j: number): V3 => [x0 + (w * i) / n, y + Math.max(curve(i / n), curve(j / n)), z1 + (d * j) / n];
  p.curve(() => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) p.quad('#c9bb9f', at(i, j + 1), at(i, j), at(i + 1, j), at(i + 1, j + 1), 0.9); });
  for (const s of [0, 1]) for (let i = 0; i < n; i++) {
    const [a, b] = [at(i, s ? n - i : i), at(i + 1, s ? n - i - 1 : i + 1)];
    const [u, v]: V3[] = [[a[0], a[1] - 0.12, a[2]], [b[0], b[1] - 0.12, b[2]]];
    const [dx, dz] = [0.08 * Math.sign(b[2] - a[2]), -0.08];
    // a rib of two faces meeting in an edge
    for (const k of [-1, 1]) { const [e, f]: V3[] = [[a[0] + dx * k, a[1], a[2] + dz * k], [b[0] + dx * k, b[1], b[2] + dz * k]]; p.quad(CARVED, u, v, f, e); p.quad(CARVED, e, f, v, u); }
  }
  if (!lamp) return;
  const [cx, cz, top] = [(x0 + x1) / 2, (z0 + z1) / 2, y + rise * 0.88];
  knob(p, CARVED, [cx, top, cz], [0.22, 0.1, 0.22], 8, 4);
  p.limb(IRON, [cx, top, cz], [cx, 6.25, cz], 0.02, 0.02, 4);
  p.lathe('lamp#fff1cf', [[0.1, 5.3], [0.2, 5.85], [0.17, 6.0]], cx, cz, 6);
  p.lathe(IRON, [[0.22, 5.98], [0.24, 6.03], [0.08, 6.25], [0.02, 6.35]], cx, cz, 6);
  p.lathe(IRON, [[0, 5.2], [0.06, 5.24], [0.11, 5.32]], cx, cz, 6);
  p.detail(0.04, () => { for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.limb(IRON, [cx + Math.sin(a) * 0.11, 5.3, cz + Math.cos(a) * 0.11], [cx + Math.sin(a) * 0.23, 5.98, cz + Math.cos(a) * 0.23], 0.014, 0.014, 4); } });
}
/** back wall of the walk: tall blind arch with a pointed window over a small one */
export function backBay(p: Part, x: number, b: number, z: number, gate = false) {
  const up = op(x, 1.2, 5.7, 7.9, 0.95);
  const lo = op(x, 1.05, 1.7, 3.9, 0.6);
  if (gate) { const g = op(x, 1.7, 0.65, 4.4, 1.2); wall(p, STONE, x - b / 2, x + b / 2, 0.65, 9.6, [], z); door(p, x, 0.65, z, g.w, 3.75); }
  else {
    wall(p, STONE, x - b / 2, x + b / 2, 0.65, 5, [lo], z, 0.3);
    glaze(p, lo, z - 0.28, WOOD);
    wall(p, STONE, x - b / 2, x + b / 2, 5, 9.6, [up], z, 0.3);
    glaze(p, up, z - 0.28, WOOD);
    for (const o of [up, lo]) sweep(p, CARVED, outline(o, 3), [[0, z], [0.06, z + 0.1], [0.16, z]]);
    mould(p, PALE, x - b / 2, x + b / 2, [[0, 4.5], [0.1, 4.56], [0.1, 4.7], [0, 4.8]], z);
  }
  for (const s of [-1, 1]) for (const k of [0, 0.22, -0.22]) if (Math.abs(s * b / 2 + k) <= b / 2 + 0.001) shaft(p, SHAFT, x + (s * b) / 2 + k, z + (k ? 0.1 : 0.2), 0.65, 5.7, k ? 0.1 : 0.14, true, 0.5);
}

/** iron balustrade with rings between the columns of the side arcades */
function ironRail(p: Part, x0: number, x1: number, y: number, z: number) {
  p.box(IRON, x0, x1, y + 0.98, y + 1.04, z - 0.03, z + 0.03, true);
  p.box(IRON, x0, x1, y + 0.08, y + 0.12, z - 0.02, z + 0.02, true);
  p.box(IRON, x0, x1, y + 0.76, y + 0.79, z - 0.015, z + 0.015, true);
  const n = Math.round((x1 - x0) / 0.62);
  p.detail(0.05, () => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [x0 + (i * (x1 - x0)) / n, x0 + ((i + 1) * (x1 - x0)) / n];
      p.box(IRON, a - 0.012, a + 0.012, y, y + 1, z - 0.012, z + 0.012, true);
      const c = (a + b) / 2;
      const ring: Pt2[] = Array.from({ length: 10 }, (_, k): Pt2 => [c + Math.cos((k / 10) * Math.PI * 2) * 0.22, y + 0.44 + Math.sin((k / 10) * Math.PI * 2) * 0.22]);
      sweep(p, IRON, ring, [[-0.012, z], [0, z + 0.015], [0.012, z], [0, z - 0.015], [-0.012, z]], true);
      for (const s of [-1, 1]) p.limb(IRON, [c - 0.28, y + 0.44 - s * 0.32, z], [c + 0.28, y + 0.44 + s * 0.32, z], 0.012, 0.012, 4);
    }
  });
}

/** wing with an arcade below, n bays from the pavilion to the small tower; x from the left end */
function arcade(len: number, n: number, flip: boolean): Part {
  const p = new Part();
  const b = len / n;
  const [d, zb] = [1, -5.2];
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * b;
    reseed(i + (flip ? 20 : 0));
    const a = archway(p, x, 0, b - 0.95, 5.55, 8.55, d);
    wall(p, STONE, x - b / 2, x + b / 2, 5.55, L.string, [{ ...a, lo: 5.55 }], 0, d, 7);
    vault(p, x - b / 2, x + b / 2, -d + 0.1, zb, 5.7, 3.1, i % 2 === 0);
    p.add(shift(b, zb), x, 0, 0);
    if (i) pillar(p, x - b / 2, -0.48, 0.65, 5.55, 0.46);
    // back of the arcade above the arches
    const q = new Part();
    wall(q, STONE, -b / 2, b / 2, 5.55, 9, [{ ...a, x: 0, lo: 5.55 }], d, 0, 7);
    p.add(q, x, 0, 0, Math.PI);
    if (flip ? i > 0 : i < n - 1) ironRail(p, x - b / 2 + 0.45, x + b / 2 - 0.45, 0.65, -0.45);
    // windows above as on the other wings
    const m = pair(p, x, 0);
    wall(p, STONE, x - b / 2, x + b / 2, L.string + 0.3, 15.8, m, 0, 0.26);
    p.detail(0.12, () => { for (const s of [-1, 1]) p.box(CARVED, x + s * (b / 2 - 0.29) - 0.17, x + s * (b / 2 - 0.29) + 0.17, 10.7, 13.3, 0, 0.07); p.box(CARVED, x - 0.11, x + 0.11, 10.7, 13.3, 0, 0.09); });
    for (const o of m) blossoms(p, o.x - 0.4, o.x + 0.4, 10.95, 0.12, 0.26);
    const big = noble(p, x, 0);
    wall(p, STONE, x - b / 2, x + b / 2, 15.8, 22.5, [big], 0, 0.36, 4);
    impost(p, x - b / 2, x - 1.25, 0); impost(p, x + 1.25, x + b / 2, 0);
    for (const s of [-1, 1]) blossoms(p, x + s * 0.55 - 0.42, x + s * 0.55 + 0.42, 16, 0.06, 0.26);
    const t = triple(p, x, 0);
    wall(p, STONE, x - b / 2, x + b / 2, 23.5, 28.2, t, 0, 0.3, 3);
    dormer(p, x, 29.9, -0.69, 1.94);
  }
  // half piers at both ends, floor and plinth
  for (const [x, s] of [[0, 1], [len, -1]]) {
    p.box(STONE, Math.min(x, x + s * 0.5), Math.max(x, x + s * 0.5), 0.65, 5.55, -d, 0.02);
    p.box(PALE, Math.min(x, x + s * 0.56), Math.max(x, x + s * 0.56), 0.65, 1.5, -d, 0.1);
    for (const z of [-0.12, -0.42]) shaft(p, SHAFT, x + s * 0.5, z, 1.5, 5.55, 0.13, false, 0.6);
    p.box(PALE, Math.min(x, x + s * 0.7), Math.max(x, x + s * 0.7), 5.4, 5.56, -d, 0.12);
  }
  p.quad('slab#b9b3a8', [0, 0.65, 0.25], [len, 0.65, 0.25], [len, 0.65, zb], [0, 0.65, zb]);
  mould(p, PALE, 0, len, [[0.22, 0.2], [0.22, 0.35], [0.3, 0.42], [0.3, 0.6], [0.25, 0.65]], 0);
  for (const [x, s] of [[0, 1], [len, -1]]) if (s > 0) p.quad(HALL, [x, 0.65, 0], [x, 0.65, zb], [x, 9.5, zb], [x, 9.5, 0]); else p.quad(HALL, [x, 0.65, zb], [x, 0.65, 0], [x, 9.5, 0], [x, 9.5, zb]);
  flowered(p, 0, len, 0.02);
  sillband(p, 0, len, 0); upperband(p, 0, len, 0);
  crown(p, 0, len, 0, { posts: Array.from({ length: n }, (_, i) => (i + 0.5) * b) });
  return p;
}
const shifts = new Map<string, Part>();
function shift(b: number, zb: number, gate = false): Part {
  const k = `${b}|${zb}|${gate}`;
  let p = shifts.get(k);
  if (!p) { shifts.set(k, (p = new Part())); backBay(p, 0, b, zb, gate); }
  return p;
}

/** three open bays between two towers, len long; z = 0 is their front */
function open(len: number): Part {
  const p = new Part();
  const n = 3;
  const b = len / n;
  const [d, zb] = [0.9, -4.6];
  const T = { cap: 19.4, mid: 21.95, top: 25.6, rise: 3.5 };
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * b;
    const w = b - 0.85;
    const a = archway(p, x, 0, w, 5.55, 8.5, d);
    wall(p, STONE, x - b / 2, x + b / 2, 5.55, L.string, [{ ...a, lo: 5.55 }], 0, d, 7);
    const q = new Part();
    wall(q, STONE, -b / 2, b / 2, 5.55, 9, [{ ...a, x: 0, lo: 5.55 }], d, 0, 7);
    p.add(q, x, 0, 0, Math.PI);
    vault(p, x - b / 2, x + b / 2, -d + 0.1, zb, 5.7, 3.1, i === 1);
    p.add(shift(b, zb, i === 1), x, 0, 0);
    if (i) pillar(p, x - b / 2, -0.45, 0.65, 5.55, 0.46);
    const m = pair(p, x, 0, 0.74);
    wall(p, STONE, x - b / 2, x + b / 2, L.string + 0.3, 14, m, 0, 0.26);
    p.detail(0.12, () => { for (const s of [-1, 1]) p.box(CARVED, x + s * (b / 2 - 0.29) - 0.17, x + s * (b / 2 - 0.29) + 0.17, 10.7, 13.3, 0, 0.07); });
    for (const o of m) blossoms(p, o.x - 0.4, o.x + 0.4, 10.95, 0.12, 0.26);
    // traceried arch of the loggia
    const W = b - 0.62;
    const big = op(x, W, 14.5, T.top, T.rise);
    wall(p, STONE, x - b / 2, x + b / 2, 14.4, 27.3, [big], 0, 0.75, 7);
    const back = new Part();
    wall(back, HALL, -b / 2, b / 2, 14.4, 27.3, [{ ...big, x: 0 }], 0.75, 0, 7);
    p.add(back, x, 0, 0, Math.PI);
    sweep(p, CARVED, head(big, 7), [[0, -0.02], [0.02, 0.07], [0.14, 0.07], [0.2, 0.02], [0.28, 0.14], [0.31, 0]]);
    sweep(p, CARVED, outline(big, 7), [[-0.12, -0.75], [-0.12, -0.5], [-0.06, -0.3], [0, -0.24]]);
    openwork(p, x, -0.4, W - 0.22, T, i === 1 ? 1 : 0);
    shaft(p, SHAFT, x, -0.4, 14.6, T.cap, 0.12, false, 0.5);
    for (const s of [-1, 1]) { shaft(p, CARVED, x + s * (W / 2 - 0.12), -0.4, 14.6, T.cap, 0.1, true, 0.4); shaft(p, CARVED, x + s * (W / 2 + 0.02), -0.02, 14.6, big.sp, 0.11, true, 0.45); }
    parapet(p, CARVED, x - W / 2, x + W / 2, 14.45, 0.95, -0.02, 0.32, false, 0.22);
    for (const s of [-1, 1]) blossoms(p, x + s * W * 0.25 - 0.6, x + s * W * 0.25 + 0.6, 15.45, 0.1);
    // hall windows at the back of the loggia
    const g = op(x, 2.3, 15.4, 23.4, 1.9);
    wall(p, HALL, x - b / 2, x + b / 2, 14.4, 27.3, [g], zb + 0.4, 0.35, 5);
    glaze(p, g, zb + 0.08, '#4d4a45', { transom: 21.4, n: 5, bar: 0.09, lit: 0.8, glass: '#5b7288' });
    p.detail(0.08, () => { for (const k of [-0.58, 0.58]) p.box('#4d4a45', x + k - 0.03, x + k + 0.03, 15.4, 22.6, zb + 0.08, zb + 0.15); for (const y of [16.9, 18.4, 19.9]) p.box('#4d4a45', x - 1.15, x + 1.15, y - 0.025, y + 0.025, zb + 0.08, zb + 0.14); });
    sweep(p, CARVED, outline(g, 5), [[0, zb + 0.4], [0, zb + 0.5], [0.16, zb + 0.54], [0.22, zb + 0.4]]);
    vault(p, x - b / 2, x + b / 2, -0.7, zb + 0.4, 23.4, 3.2, false);
    for (let k = 0; k < 5; k++) p.add(petals(), x + (k - 2) * (b / 5), 26.95, 0.01, 0, 0.25);
    // low storey behind the roof terrace: pair of pointed windows to each bay
    const zt = -3.9;
    const t = [-1, 1].map((s) => op(x + s * 0.68, 0.9, 30.8, 34.4, 0.75));
    wall(p, STONE, x - b / 2, x + b / 2, 29, 36.5, t, zt, 0.35, 4);
    for (const o of t) { glaze(p, o, zt - 0.33, WOOD, { bar: 0.07 }); sweep(p, CARVED, head(o, 4), [[0, zt - 0.02], [0.02, zt + 0.07], [0.12, zt + 0.08], [0.22, zt + 0.16], [0.32, zt + 0.12], [0.35, zt]]); }
    for (const u of [-1.24, 0, 1.24]) shaft(p, SHAFT, x + u, zt + 0.03, 30.8, 33.7, 0.09, true, 0.36);
  }
  for (const [x, s] of [[0, 1], [len, -1]]) {
    p.box(STONE, Math.min(x, x + s * 0.44), Math.max(x, x + s * 0.44), 0.65, 5.55, -d, 0.02);
    p.box(PALE, Math.min(x, x + s * 0.5), Math.max(x, x + s * 0.5), 0.65, 1.5, -d, 0.1);
    for (const z of [-0.12, -0.42]) shaft(p, SHAFT, x + s * 0.44, z, 1.5, 5.55, 0.13, false, 0.6);
  }
  for (const [y0, y1] of [[0.65, 9.6], [14.45, 28.5]]) for (const [x, s] of [[0, 1], [len, -1]]) {
    const f: V3[] = [[x, y0, -0.7], [x, y0, zb], [x, y1, zb], [x, y1, -0.7]];
    if (s > 0) p.quad(HALL, f[0], f[1], f[2], f[3]); else p.quad(HALL, f[1], f[0], f[3], f[2]);
  }
  const zt = -3.9;
  mould(p, PALE, 0, len, [[0, 30.4], [0.14, 30.5], [0.14, 30.65], [0, 30.8]], zt);
  corbels(p, CARVED, 0, len, 35.35, 36, zt, 0.5, 0.42);
  mould(p, PALE, 0, len, [[0, 35.2], [0.08, 35.25], [0.08, 35.35], [0, 35.4]], zt);
  mould(p, PALE, 0, len, [[0, 36], [0.55, 36], [0.55, 36.15], [0.72, 36.3], [0.72, 36.55], [-1.2, 36.95]], zt);
  const cuts = Array.from({ length: n }, (_, i) => (i + 0.5) * b);
  [0, ...cuts, len].forEach((x, i, all) => { if (i + 1 < all.length) parapet(p, CARVED, x + 0.2, all[i + 1] - 0.2, 36.75, 1.15, zt + 0.3, 0.36); if (i && i + 1 < all.length) { p.box(CARVED, x - 0.2, x + 0.2, 36.7, 37.95, zt + 0.08, zt + 0.52, true); finial(p, CARVED, x, 37.95, zt + 0.3, 0.75); } });
  // floors
  p.quad('slab#b9b3a8', [0, 0.65, 0.3], [len, 0.65, 0.3], [len, 0.65, zb], [0, 0.65, zb]);
  p.quad(SHADE, [0, 14.45, 0], [len, 14.45, 0], [len, 14.45, zb], [0, 14.45, zb]);
  p.quad('#5f5e5a', [0, 29.1, 0], [len, 29.1, 0], [len, 29.1, zt], [0, 29.1, zt]);
  flowered(p, 0, len, 0.02);
  mould(p, PALE, 0, len, [[0, 13.6], [0.1, 13.65], [0.1, 13.85], [0.3, 14], [0.42, 14.2], [0.42, 14.35], [0.2, 14.5]], 0);
  p.dentils(CARVED, 0, len, 13.72, 13.88, 0.05, 0.24, 0.26);
  mould(p, PALE, 0, len, [[0, 27.35], [0.14, 27.45], [0.14, 27.6], [0.4, 27.85], [0.46, 28.1], [0.46, 28.25], [-0.2, 28.75]], 0);
  p.flat(STONE, 0, len, 28.4, 29.1, -0.05);
  // roof terrace with pedestals for four statues (two free, two against the towers)
  const st = [b, 2 * b];
  [0, ...st, len].forEach((x, i, all) => { if (i + 1 < all.length) parapet(p, CARVED, x + (i ? 0.45 : 0.1), all[i + 1] - (i + 2 < all.length ? 0.45 : 0.1), 29.05, 1.15, 0.02, 0.34); });
  for (const x of st) pedestal(p, x, -0.38, 28.7, 30.55, 0.86, 0.82);
  return p;
}

// Park side, 2015 DOM and 2026 ground profiles through the open bays.
// The level walk ends at the lamp line and the bottom course at -1.68.
const WALK = 0.12;
const POSTS = [-42.1, -36.03, -23.71, -18.05, 17.05, 22.8, 35.24, 41.01];

function candelabrum(p: Part, x: number) {
  const z = 2.43;
  p.lathe(IRON, [[0.26, WALK], [0.26, 0.26], [0.21, 0.31], [0.18, 0.87], [0.23, 0.92], [0.1, 1.13], [0.065, 4.12], [0.13, 4.17]], x, z, 12);
  for (const s of [-1, 0, 1]) {
    const u = x + s * 0.53, y = s ? 3.63 : 4.17;
    if (s) {
      p.limb(IRON, [x, 3.02, z], [u, y, z], 0.04, 0.03, 6);
      p.limb(IRON, [x, 3.52, z], [u, y, z], 0.035, 0.035, 6);
    }
    p.lathe(IRON, [[0.075, y], [0.16, y + 0.1], [0.14, y + 0.14]], u, z, 8);
    p.lathe('lamp#fff1cf', [[0.14, y + 0.14], [0.21, y + 0.55]], u, z, 8);
    p.lathe(IRON, [[0.23, y + 0.55], [0.23, y + 0.6], [0.045, y + 0.76], [0.01, y + 0.88]], u, z, 8);
  }
}

export function terrace(): Part {
  const p = new Part();
  const [w, z0, z1] = [43.7, 2.7, 6.85];
  const stone = 'slab#c6c0b4';
  p.quad(stone, [-w, WALK, z0], [w, WALK, z0], [w, WALK, -8.3], [-w, WALK, -8.3]);
  const n = 12;
  for (let i = 0; i < n; i++) {
    const [y, za, zb] = [WALK - ((i + 1) * 1.8) / n, z0 + (i * (z1 - z0)) / n, z0 + ((i + 1) * (z1 - z0)) / n];
    const [u, v] = [w + i * 0.35, w + (i + 1) * 0.35];
    p.quad(PALE, [-u, y, za], [u, y, za], [u, y + 0.15, za], [-u, y + 0.15, za], 0.9);
    p.quad(stone, [-v, y, zb], [v, y, zb], [v, y, za], [-v, y, za]);
    // the flight turns round the corners of the terrace
    for (const s of [-1, 1]) {
      const f = [[s * u, y, za], [s * u, y, -8.3], [s * u, y + 0.15, -8.3], [s * u, y + 0.15, za]] as V3[];
      if (s > 0) p.quad(PALE, f[0], f[1], f[2], f[3], 0.9); else p.quad(PALE, f[1], f[0], f[3], f[2], 0.9);
      p.up(stone, [s * u, y, za], [s * v, y, za], [s * v, y, -8.3]); p.up(stone, [s * u, y, za], [s * v, y, -8.3], [s * u, y, -8.3]);
    }
  }
  for (const x of POSTS) candelabrum(p, x - AXIS);
  return p;
}

/** tall pedestal beside the main portal; the allegory on it is one of the listed sculptures */
function plinth(): Part {
  const p = new Part();
  p.box(PALE, -1.05, 1.05, -2.2, 0.75, -1.05, 1.05, true);
  const sq = (r: number): Pt2[] => [[-r, r], [r, r], [r, -r], [-r, -r]];
  p.run(sq(0.72), [[0.33, 0.75], [0.3, 0.95], [0.16, 1.1], [0.16, 1.2], [0, 1.4]], PALE, true);
  for (let i = 0; i < 4; i++) {
    const q = new Part();
    const o = op(0, 0.86, 1.65, 4.05, 0.6);
    wall(q, STONE, -0.72, 0.72, 1.35, 4.4, [o], 0.72, 0.1, 4);
    q.flat(CARVED, -0.45, 0.45, 1.6, 4.1, 0.62);
    sweep(q, CARVED, outline(o, 4), [[0, 0.72], [0.03, 0.78], [0.1, 0.72]]);
    p.add(q, 0, 0, 0, (i * Math.PI) / 2);
  }
  p.run(sq(0.72), [[0, 4.35], [0.1, 4.42], [0.06, 4.55], [0.06, 4.75], [0.28, 5], [0.32, 5.1], [0.32, 5.25], [0.05, 5.35]], PALE, true);
  p.volume(sq(0.76).reverse(), 5.3, 5.36, PALE, PALE);
  return p;
}
/** everything that goes below the level street */
export function steps(w: Part) {
  w.add(terrace(), AXIS, 0, 0);
  const foot = plinth();
  for (const s of [-1, 1]) w.add(foot, AXIS + s * 7.6, 0, 4.4);
}

export function park(outer: Part, low: Part) {
  const w = new Part();
  mainTower(w);
  // side arcades
  for (const s of [1, -1]) outer.add(arcade(23, 6, s < 0), s > 0 ? AXIS + 42.4 : AXIS - 65.4, 0, -8.4);
  // loggias: next to the great tower and between the small ones
  const [a, b] = [open(11), open(11.9)];
  for (const s of [1, -1]) {
    w.add(a, s > 0 ? AXIS + 6.2 : AXIS - 17.2, 0, -3.9);
    w.add(b, s > 0 ? AXIS + 23.6 : AXIS - 35.5, 0, -3.9);
  }
  // the low storey over the loggias and its terrace run on behind the great tower
  const on = new Part();
  on.flat(STONE, 0, 1.7, 28.4, 36.5, 0);
  mould(on, PALE, 0, 1.7, [[0, 30.4], [0.14, 30.5], [0.14, 30.65], [0, 30.8]], 0);
  mould(on, PALE, 0, 1.7, [[0, 35.2], [0.08, 35.25], [0.08, 35.35], [0, 35.4]], 0);
  corbels(on, CARVED, 0, 1.7, 35.35, 36, 0, 0.5, 0.42);
  mould(on, PALE, 0, 1.7, [[0, 36], [0.55, 36], [0.55, 36.15], [0.72, 36.3], [0.72, 36.55], [-1.2, 36.95]], 0);
  parapet(on, CARVED, 0, 1.7, 36.75, 1.15, 0.3, 0.36);
  on.quad('#5f5e5a', [0, 29.1, 3.4], [1.7, 29.1, 3.4], [1.7, 29.1, 0], [0, 29.1, 0]);
  for (const s of [1, -1]) w.add(on, s > 0 ? AXIS + 4.5 : AXIS - 6.2, 0, -7.8);
  // small towers: front, open flank of the outer ones, storey with statues, top
  const [front, , top] = [smallSide(), 0, smallTop()];
  const flanks = [-1, 1].map((skip) => smallSide({ arms: true, flowers: false, skip }));
  const two = statueStorey(5.5, { open: true, y0: 29 });
  for (const u of [20.4, 38.7]) for (const s of [1, -1]) {
    const [x, z] = [AXIS + s * u, -6.4];
    w.add(front, x, 0, z + 3.5);
    if (u > 30) w.add(flanks[s > 0 ? 1 : 0], x + s * 3.55, 0, z, (s * Math.PI) / 2);
    for (const i of [0, 1, 3]) { const t = (i * Math.PI) / 2; w.add(two, x + Math.sin(t) * 2.75, 0, z + Math.cos(t) * 2.75, t); }
    w.add(top, x, 0, z);
    // walls and floors inside the open storeys; the outer towers are open at the side too and need more room
    const zb = u > 30 ? z - 2.9 : z - 0.4;
    w.volume([[x - 2.7, z - 2.7], [x + 2.7, z - 2.7], [x + 2.7, z + 2.7], [x - 2.7, z + 2.7]], 28.5, 29.06, SHADE, SHADE);
    for (const [y0, y1] of [[0.65, 9.6], [14.5, 28.5]]) w.flat(HALL, x - 3.5, x + 3.5, y0, y1, zb, 0.85);
    w.quad(SHADE, [x - 2.8, 28.45, z - 3], [x + 2.8, 28.45, z - 3], [x + 2.8, 28.45, z + 2.8], [x - 2.8, 28.45, z + 2.8]);
    // side walls of the room on the first floor; the glazed flank has its own
    for (const k of [-1, 1]) if (u < 30 || k !== s) {
      const f: V3[] = [[x + k * 2.6, 14.5, zb], [x + k * 2.6, 14.5, z + 2.2], [x + k * 2.6, 28.5, z + 2.2], [x + k * 2.6, 28.5, zb]];
      if (k < 0) w.quad(HALL, f[1], f[0], f[3], f[2], 0.8); else w.quad(HALL, f[0], f[1], f[2], f[3], 0.8);
    }
    w.quad(SHADE, [x - 2.8, 14.5, z + 3], [x + 2.8, 14.5, z + 3], [x + 2.8, 14.5, z - 3], [x - 2.8, 14.5, z - 3]);
    w.quad('slab#b9b3a8', [x - 3.4, 0.65, z + 3.7], [x + 3.4, 0.65, z + 3.7], [x + 3.4, 0.65, z - 3], [x - 3.4, 0.65, z - 3]);
    const q = new Part(); door(q, 0, 0.65, 0, 1.6, 4); door(q, 0, 14.5, 0, 1.5, 4.2);
    w.add(q, x, 0, zb + 0.02);
    // the joint between tower and wing
    if (u > 30) w.flat(STONE, AXIS + (s > 0 ? 41.7 : -42.5), AXIS + (s > 0 ? 42.5 : -41.7), 0.2, 28.8, -8.41);
  }
  // The floor, thresholds and bases must meet the terrace even where
  // the ground drops. Absorb the difference in the tall ground storey.
  const v = w.pos;
  for (let i = 1; i < v.length; i += 3) {
    if (v[i] < 8) v[i] -= (0.65 - WALK) * Math.min(1, (8 - v[i]) / 6);
  }
  low.add(w, 0, 0, 0);
}
