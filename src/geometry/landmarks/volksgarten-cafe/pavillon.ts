import earcut from 'earcut';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { rounded } from '../../heroes/ringOrnament';
import type { Pt2 } from '../../../types';
import { boards, EDGE, sheets } from './hall';
import { NAVY, PLATE, SCRIPT, TAIL } from './letters';
import { rnd, shade } from './plan';

/**
 * Oswald Haerdtl's garden pavilion of the 1950s, at the gate towards the Heldenplatz. The street front, the canopy with its painted
 * ornament and the script in neon tubes follow two photographs; plan and heights the city's survey. For the garden side and the two ends,
 * which stand between trees, there was no photograph: they repeat the street front (the glass door to the garden is seen through the house).
 */
const [X0, X1, Z0, Z1] = [27.12, 36.4, -30.3, -9.66];
/** wall lines under the eaves */
const [WG, WS, WN, WE] = [27.85, 35.4, -29.75, -10.2];
const [FLOOR, DEEP] = [-0.2, -1.5];
const [BOARDS, FRAME, POST, NAVYBLUE, CREAM, ROOF, ZINC] = ['clean#b2d89a', 'clean#e9e7df', 'clean#bfe09f', 'clean#30367c', 'clean#e6dbb6', '#889d88', 'clean#bcc4c7'];
const top = (x: number) => 2.8 + ((x - X0) / (X1 - X0)) * 0.4;
const under = (x: number) => 2.4 + ((x - X0) / (X1 - X0)) * 0.26;
const [BROWN, PAINT] = ['clean#e2906e', 'clean#e9e8e2'];

/** white fascia between slanting lines, joints between its boards, green metal edge on top */
function band(q: Part, l: number, lo: [number, number], hi: [number, number], z: number, edge = EDGE, back = true) {
  const at = (x: number, y: [number, number], d = 0): number => y[0] + ((y[1] - y[0]) * x) / l + d;
  const strip = (m: string, x0: number, x1: number, a: [number, number], da: number, b: [number, number], db: number, zz: number, k = 1) =>
    q.quad(m, [x0, at(x0, a, da), zz], [x1, at(x1, a, da), zz], [x1, at(x1, b, db), zz], [x0, at(x0, b, db), zz], k);
  strip(PAINT, 0, l, lo, 0, hi, 0, z);
  if (back) q.quad(PAINT, [l, at(l, lo), z - 0.05], [0, at(0, lo), z - 0.05], [0, at(0, hi), z - 0.05], [l, at(l, hi), z - 0.05], 0.85);
  q.quad(PAINT, [0, at(0, lo), z - 0.05], [l, at(l, lo), z - 0.05], [l, at(l, lo), z], [0, at(0, lo), z], 0.75);
  q.detail(0.02, () => { const n = Math.max(1, Math.round(l / 1.9)); for (let i = 1; i < n; i++) strip(PAINT, (i * l) / n - 0.004, (i * l) / n + 0.004, lo, 0, hi, 0, z + 0.002, 0.66); });
  // edge: face, lower lip, level top back to the roof
  strip(edge, 0, l, hi, -0.1, hi, 0.035, z + 0.03);
  q.quad(edge, [0, at(0, hi, -0.1), z], [l, at(l, hi, -0.1), z], [l, at(l, hi, -0.1), z + 0.03], [0, at(0, hi, -0.1), z + 0.03], 0.6);
  q.quad(edge, [0, at(0, hi, 0.035), z + 0.03], [l, at(l, hi, 0.035), z + 0.03], [l, at(l, hi, 0.035), z - 0.1], [0, at(0, hi, 0.035), z - 0.1], 1.06);
  q.quad(edge, [l, at(l, hi, 0), z - 0.1], [0, at(0, hi, 0), z - 0.1], [0, at(0, hi, 0.035), z - 0.1], [l, at(l, hi, 0.035), z - 0.1], 0.8);
}

/** handle bent like a D from steel tube */
function handle(q: Part, x: number, y: number, z: number, s: number) {
  const pts: V3[] = [[x, y - 0.15, z], [x, y - 0.15, z + 0.055], [x + s * 0.03, y - 0.13, z + 0.07], [x + s * 0.03, y + 0.13, z + 0.07], [x, y + 0.15, z + 0.055], [x, y + 0.15, z]];
  q.curve(() => { for (let i = 0; i + 1 < pts.length; i++) { q.limb('metal#c3c6c6', pts[i], pts[i + 1], 0.013, 0.013, 10); if (i) q.ball('metal#c3c6c6', pts[i], 0.013, 8); } });
}

/** glass double door with its frame, light above and sign strip; the door sill is the floor */
function door(q: Part, x: number, head: number, frame = FRAME) {
  const [w, dh] = [2.1, 2.05];
  const y = FLOOR + dh;
  q.box(frame, x - w / 2, x - 0.9, FLOOR, y + 0.05, -0.1, 0.035, true);
  q.box(frame, x + 0.9, x + w / 2, FLOOR, y + 0.05, -0.1, 0.035, true);
  q.box(frame, x - w / 2, x + w / 2, y + 0.02, y + 0.13, -0.1, 0.045, true);
  q.box('metal#c0c3c0', x - 0.2, x + 0.2, y + 0.055, y + 0.1, 0.045, 0.06, true);
  for (const s of [-1, 1]) {
    const [a, b] = [x + (s < 0 ? -0.89 : 0.008), x + (s < 0 ? -0.008 : 0.89)];
    const c = { x: (a + b) / 2, w: 0.6, lo: FLOOR + 0.25, hi: y - 0.13 } as Win;
    q.wall(frame, a, b, FLOOR + 0.012, y, [c], 0, 0.035);
    q.pane(c, -0.035, frame, 1, 1, 0.012, '#3a464a');
    q.detail(0.03, () => {
      // beads round the glass, hinges, handle, lock
      q.box(frame, c.x - 0.325, c.x - 0.3, c.lo - 0.025, c.hi + 0.025, 0, 0.012); q.box(frame, c.x + 0.3, c.x + 0.325, c.lo - 0.025, c.hi + 0.025, 0, 0.012);
      q.box(frame, c.x - 0.3, c.x + 0.3, c.lo - 0.025, c.lo, 0, 0.012); q.box(frame, c.x - 0.3, c.x + 0.3, c.hi, c.hi + 0.025, 0, 0.012);
      for (const h of [0.25, 1.05, 1.8]) q.limb('metal#b9bcba', [x + s * 0.893, FLOOR + h - 0.05, 0.012], [x + s * 0.893, FLOOR + h + 0.05, 0.012], 0.011, 0.011, 8);
      handle(q, x + s * 0.075, FLOOR + 1.08, 0, s);
      q.box('metal#b5b8b6', x + s * 0.05 - 0.012, x + s * 0.05 + 0.012, FLOOR + 0.78, FLOOR + 0.85, 0, 0.006);
    });
    q.box('metal#8f9492', a, b, FLOOR, FLOOR + 0.012, -0.05, 0.02, true);
  }
  // light above, in two halves
  q.box(frame, x - w / 2, x + w / 2, head - 0.05, head, -0.1, 0.03, true);
  for (const s of [-1, 1]) { const o = { x: x + s * 0.5, w: 0.92, lo: y + 0.17, hi: head - 0.09 } as Win; q.pane(o, -0.05, frame, 1, 1, 0.03, '#3a464a'); }
  q.box(frame, x - 0.035, x + 0.035, y + 0.13, head - 0.05, -0.05, 0.02, true);
  for (const s of [-1, 1]) q.box(frame, x + s * 1.005 - 0.045, x + s * 1.005 + 0.045, y + 0.13, head - 0.05, -0.05, 0.03, true);
}

/** window over a parapet of green boards: large pane, two lights above it */
function bay(q: Part, x: number, w: number, head: number, sash: boolean) {
  const [l, r, sill, mid] = [x - w / 2, x + w / 2, FLOOR + 0.84, FLOOR + 2.1];
  boards(q, BOARDS, l, r, FLOOR, sill - 0.05, 0.02, 0.1);
  q.box(FRAME, l, r, sill - 0.05, sill, -0.1, 0.1, true);
  const o = { x, w: w - 0.1, lo: sill + 0.05, hi: mid - 0.05 } as Win;
  q.box(FRAME, l, r, sill, sill + 0.05, -0.08, 0.02);
  q.box(FRAME, l, r, mid - 0.05, mid + 0.03, -0.08, 0.04, true);
  q.pane(o, -0.05, FRAME, 1, 1, 0.03, '#35424a');
  // the serving window slides in front of the fixed half
  if (sash) q.box(FRAME, l + 0.05, r - 0.05, sill + 0.5, sill + 0.56, -0.06, 0.0, true);
  for (const s of [-1, 1]) q.pane({ x: x + s * (w / 4 - 0.01), w: w / 2 - 0.09, lo: mid + 0.07, hi: head - 0.08 }, -0.05, FRAME, 1, 1, 0.025, '#35424a');
  q.box(FRAME, x - 0.022, x + 0.022, mid + 0.03, head - 0.04, -0.06, -0.01, true);
  q.box(FRAME, l, r, head - 0.05, head, -0.08, 0.02, true);
}

/** a front: posts between bays, closed panels where no bay fits. `at` is the middle of the door along the front, or none */
function front(q: Part, l: number, head: number, at: number | null, left: number, right: number, w = 1.92) {
  q.box('#a5a298', 0, l, DEEP, FLOOR, -0.3, 0.0, true);
  q.flat('#4b4a45', 0, l, FLOOR, head, -0.16);
  const post = (x: number) => q.box(FRAME, x - 0.065, x + 0.065, FLOOR, head, -0.12, 0.05, true);
  const spans: Array<[number, number, number]> = [];
  if (at === null) { spans.push([0, l - 0.13, left]); post(l - 0.065); }
  else { spans.push([0, at - 1.18, left], [at + 1.18, l, right]); door(q, at, head); post(at - 1.115); post(at + 1.115); }
  spans.forEach(([a, b, n], side) => {
    const toDoor = at === null ? 1 : side ? -1 : 1;
    for (let i = 0; i < n; i++) {
      const x = toDoor > 0 ? b - (i + 0.5) * w + 0.065 : a + (i + 0.5) * w - 0.065;
      bay(q, x, w - 0.13, head, at !== null && !side && !i);
      post(x - toDoor * (w / 2));
    }
    const [c, d] = toDoor > 0 ? [a, b - n * w] : [a + n * w, b];
    // closed panel at the corner, white over green boards
    if (d - c > 0.05) { q.box('clean#dfded6', c, d, FLOOR + 0.84, head, -0.1, 0.0); boards(q, BOARDS, c, d, FLOOR, FLOOR + 0.84, 0, 0.1); q.box(FRAME, c, d, FLOOR + 0.82, FLOOR + 0.87, -0.1, 0.05, true); q.box(FRAME, toDoor > 0 ? c : d - 0.09, toDoor > 0 ? c + 0.09 : d, FLOOR, head, -0.1, 0.04, true); }
  });
}

/** outline in the slanting plane of the canopy's underside, `drop` metres below it, with its rim */
function plate(q: Part, m: string, rim: string | null, o: Pt2[], drop: number, at: (s: number, t: number, d: number) => V3) {
  const t = earcut(o.flat());
  for (let i = 0; i < t.length; i += 3) {
    const [a, b, c] = [o[t[i]], o[t[i + 1]], o[t[i + 2]]];
    const s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const [u, v, w] = [at(...a, drop), at(...b, drop), at(...c, drop)];
    if (s > 0) q.tri(m, u, w, v); else q.tri(m, u, v, w);
  }
  if (!rim) return;
  const turn = o.reduce((sum, a, i) => { const b = o[(i + 1) % o.length]; return sum + a[0] * b[1] - b[0] * a[1]; }, 0) > 0;
  q.detail(0.04, () => o.forEach((a, i) => { const b = o[(i + 1) % o.length]; const [c, d] = turn ? [a, b] : [b, a]; q.quad(rim, at(...c, drop), at(...c, 0), at(...d, 0), at(...d, drop)); q.quad(rim, at(...d, drop), at(...d, 0), at(...c, 0), at(...c, drop)); }));
}

/** letters cut from white sheet with blue sides, a neon tube bent along each stroke */
function script(q: Part, z: number, y: number) {
  const [r, back, face, tube] = [0.043, z + 0.015, z + 0.105, z + 0.128];
  const [BODY, SIDE] = ['clean#f3f1ea', 'clean#26307a'];
  q.detail(0.09, () => SCRIPT.forEach((s, k) => {
    const l = rounded(s, false, 2);
    const f = face + k * 0.0006;
    l.forEach(([x, h], i) => {
      const c: Pt2 = [x, y + h];
      const n = 10;
      for (let j = 0; j < n; j++) {
        const [a, b] = [(j * 2 * Math.PI) / n, ((j + 1) * 2 * Math.PI) / n].map((t): Pt2 => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]);
        q.tri(BODY, [...c, f], [...a, f], [...b, f]);
        q.quad(SIDE, [...a, f], [...a, back], [...b, back], [...b, f]);
      }
      if (!i) return;
      const [u, v] = [l[i - 1][0], y + l[i - 1][1]];
      const d = Math.hypot(c[0] - u, c[1] - v) || 1;
      const [nx, ny] = [(-(c[1] - v) / d) * r, ((c[0] - u) / d) * r];
      q.quad(BODY, [u - nx, v - ny, f], [c[0] - nx, c[1] - ny, f], [c[0] + nx, c[1] + ny, f], [u + nx, v + ny, f]);
      q.quad(SIDE, [u - nx, v - ny, back], [c[0] - nx, c[1] - ny, back], [c[0] - nx, c[1] - ny, f], [u - nx, v - ny, f]);
      q.quad(SIDE, [c[0] + nx, c[1] + ny, back], [u + nx, v + ny, back], [u + nx, v + ny, f], [c[0] + nx, c[1] + ny, f]);
    });
    q.detail(0.02, () => q.curve(() => {
      const t = tube + k * 0.002;
      for (let i = 0; i + 1 < l.length; i++) { q.limb('glow#fff4e2', [l[i][0], y + l[i][1], t], [l[i + 1][0], y + l[i + 1][1], t], 0.009, 0.009, 6); if (i) q.ball('glow#fff4e2', [l[i][0], y + l[i][1], t], 0.009, 6); }
      for (const e of [l[0], l[l.length - 1]]) q.limb('#c9c4b4', [e[0], y + e[1], f], [e[0], y + e[1], t + 0.006], 0.012, 0.012, 8);
    }));
  }));
}

/** the canopy over the gate side; frame: across from the middle, up, out from the eaves */
function canopy(q: Part) {
  const [half, tip, out] = [2.37, 1.52, 2.75];
  const [low0, low1, hi0, hi1] = [under(X1), 2.88, 3.2, 3.33];
  const wide = (o: number) => half + ((tip - half) * Math.max(0, o)) / out;
  const y = (o: number) => low0 + ((low1 - low0) * Math.max(0, o)) / out;
  // underside of narrow boards, laid across
  const n = 27;
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * out) / n, ((i + 1) * out) / n];
    const k = 0.95 + 0.1 * rnd(i, 4.1);
    q.quad(BROWN, [-wide(a), y(a), a], [wide(a), y(a), a], [wide(b), y(b), b], [-wide(b), y(b), b], k);
    q.detail(0.03, () => q.quad(BROWN, [-wide(b), y(b) - 0.002, b - 0.006], [wide(b), y(b) - 0.002, b - 0.006], [wide(b), y(b) - 0.002, b + 0.004], [-wide(b), y(b) - 0.002, b + 0.004], 0.45));
  }
  // roof of the canopy with three seams
  const roof = (o: number) => hi0 + ((hi1 - hi0) * o) / out;
  q.quad(ROOF, [-tip, hi1, out], [tip, hi1, out], [half, hi0, 0], [-half, hi0, 0]);
  q.detail(0.04, () => { for (let i = 1; i < 8; i++) { const [a, b] = [-half + (i * half) / 4, -tip + (i * tip) / 4]; q.limb(shade(ROOF, 0.8), [a, roof(0) + 0.01, 0], [b, roof(out) + 0.01, out], 0.014, 0.014, 4); } });
  // both cheeks and the front: white under green, the front with a zinc strip
  const side = Math.hypot(half - tip, out);
  const cheek = (a: Pt2, b: Pt2, lo: [number, number], hi: [number, number], edge?: string) => q.on(a, b, (c, l) => band(c, l, lo, hi, 0, edge));
  cheek([-half, 0], [-tip, out], [low0, low1], [hi0, hi1]);
  cheek([tip, out], [half, 0], [low1, low0], [hi1, hi0]);
  q.on([tip, out], [half, 0], (c) => {
    c.box('#77807f', side - 0.55, side - 0.4, 2.86, 3.06, 0, 0.01);
    c.detail(0.03, () => { for (let k = 0; k < 6; k++) c.box('#c9ccc8', side - 0.54, side - 0.41, 2.875 + k * 0.031, 2.89 + k * 0.031, 0.01, 0.022, true); });
  });
  cheek([-tip, out], [tip, out], [low1, low1], [hi1, hi1], ZINC);
  q.box(ZINC, -tip - 0.012, tip + 0.012, hi1 - 0.1, hi1 + 0.037, out - 0.01, out + 0.034, true);
  q.detail(0.02, () => { q.box(shade(ZINC, 0.7), -0.004, 0.004, hi1 - 0.1, hi1 + 0.037, out + 0.034, out + 0.036); for (const x of [-1.2, -0.7, -0.2, 0.4, 0.9, 1.35]) q.ball('#8f9696', [x, hi1 - 0.075, out + 0.034], 0.007, 6); });
  script(q, out, low1);
  // ornament
  const at = (s: number, t: number, d: number): V3 => [s, y(out - t) - d, out - t];
  plate(q, CREAM, 'clean#d8ca9c', PLATE, 0.045, at);
  plate(q, CREAM, 'clean#d8ca9c', TAIL, 0.035, at);
  for (const o of NAVY) plate(q, NAVYBLUE, null, o, 0.048, at);
  const disc = (s: number, t: number, r: number): Pt2[] => Array.from({ length: 20 }, (_, i): Pt2 => [s + r * Math.cos((i * Math.PI) / 10), t + r * Math.sin((i * Math.PI) / 10)]);
  plate(q, NAVYBLUE, null, disc(-0.213, 2.016, 0.075), 0.048, at);
  // lamp let into the underside
  plate(q, 'glow#ffe7bd', '#6d7579', disc(0.813, 1.898, 0.085), 0.03, at);
  // two pairs of thin posts, each spreading from one foot
  for (const s of [-1.05, 1.05]) {
    const foot: V3 = [s, -0.36, 1.42];
    for (const o of [2.12, 1.22]) {
      const a: V3 = [foot[0], foot[1], foot[2] + (o - 1.42) * 0.06];
      const b: V3 = [s * 0.985, y(o) + 0.02, o];
      const m = a.map((v, i) => v + (b[i] - v) * 0.55) as V3;
      q.curve(() => { q.limb(POST, a, m, 0.031, 0.044, 18); q.limb(POST, m, b, 0.044, 0.038, 18); });
    }
    q.limb(POST, [s, DEEP, 1.42], [s, -0.33, 1.42], 0.036, 0.036, 14);
  }
}

/** step before the door, of broken flagstones */
function flags(q: Part, x0: number, x1: number, z0: number, z1: number, y: number) {
  q.box('#8c8a84', x0, x1, DEEP, y - 0.012, z0, z1, true);
  const [nx, nz] = [Math.round((x1 - x0) / 0.62), Math.max(1, Math.round((z1 - z0) / 0.42))];
  const at = (i: number, j: number): Pt2 => [x0 + ((x1 - x0) * i) / nx + (i && i < nx ? (rnd(i, j) - 0.5) * 0.34 : 0), z0 + ((z1 - z0) * j) / nz + (j && j < nz ? (rnd(j, i) - 0.5) * 0.22 : 0)];
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const c = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
    const m: Pt2 = [c.reduce((s, v) => s + v[0], 0) / 4, c.reduce((s, v) => s + v[1], 0) / 4];
    const f = c.map(([x, z]): V3 => { const d = Math.hypot(x - m[0], z - m[1]); const k = 1 - 0.022 / d; return [m[0] + (x - m[0]) * k, y, m[1] + (z - m[1]) * k]; });
    const hue = ['#a7a49c', '#9c9a93', '#b0aba0', '#98978f'][Math.floor(rnd(i, j + 5) * 4)];
    // some stones are broken across
    if (rnd(i + 3, j) > 0.5) { q.up(hue, f[0], f[1], f[2]); q.up(shade(hue, 0.95), f[0], f[2], f[3]); } else { q.up(hue, f[0], f[1], f[3]); q.up(shade(hue, 1.04), f[1], f[2], f[3]); }
    f.forEach((a, k) => { const b = f[(k + 1) % 4]; q.quad(hue, [a[0], y - 0.012, a[2]], a, b, [b[0], y - 0.012, b[2]], 0.7); });
  }
}

export function pavillon(p: Part) {
  // ---- roof: a single slope, highest at the street
  sheets(p, ROOF, X0 + 0.08, X1 - 0.08, Z0 + 0.08, Z1 - 0.08, top, 'x', 0.62);
  // underside of the eaves in narrow brown boards along the house
  const n = 84;
  for (let i = 0; i < n; i++) {
    const [a, b] = [X0 + ((X1 - X0) * i) / n, X0 + ((X1 - X0) * (i + 1)) / n];
    if (a > WG + 0.2 && b < WS - 0.2) { for (const [u, v] of [[WE - 0.2, Z1], [Z0, WN + 0.2]]) p.quad(BROWN, [a, under(a), u], [b, under(b), u], [b, under(b), v], [a, under(a), v], 0.95 + 0.1 * rnd(i, 2)); continue; }
    p.quad(BROWN, [a, under(a), Z0], [b, under(b), Z0], [b, under(b), Z1], [a, under(a), Z1], 0.95 + 0.1 * rnd(i, 2));
    p.detail(0.03, () => p.quad(BROWN, [b - 0.006, under(b) - 0.002, Z0], [b + 0.004, under(b) - 0.002, Z0], [b + 0.004, under(b) - 0.002, Z1], [b - 0.006, under(b) - 0.002, Z1], 0.45));
  }
  // fascias round the roof; the canopy interrupts the one at the street
  const [y0, y1, u0, u1] = [top(X0), top(X1), under(X0), under(X1)];
  p.on([X0, Z0], [X0, Z1], (q, l) => band(q, l, [u0, u0], [y0, y0], 0));
  p.on([X0, Z1], [X1, Z1], (q, l) => band(q, l, [u0, u1], [y0, y1], 0));
  p.on([X1, Z0], [X0, Z0], (q, l) => band(q, l, [u1, u0], [y1, y0], 0));
  p.on([X1, Z1], [X1, -15.63], (q, l) => band(q, l, [u1, u1], [y1, y1], 0));
  p.on([X1, -20.37], [X1, Z0], (q, l) => band(q, l, [u1, u1], [y1, y1], 0));

  // ---- walls
  p.on([WS, WE], [WS, WN], (q, l) => {
    front(q, l, under(WS), 7.8, 3, 5);
    flags(q, 7.8 - 2.1, 7.8 + 2.9, 0.0, 0.85, FLOOR);
    q.detail(0.03, () => { q.box('#3b3a36', 7.0, 8.75, FLOOR, FLOOR + 0.012, 0.12, 0.55, true); for (let k = 0; k < 34; k++) q.box('#57554f', 7.03 + k * 0.0505, 7.05 + k * 0.0505, FLOOR + 0.012, FLOOR + 0.018, 0.14, 0.53); });
  });
  p.on([WG, WN], [WG, WE], (q, l) => {
    front(q, l, under(WG), l - 8.3, 5, 3);
    flags(q, l - 10.2, l - 6.4, 0, 0.9, FLOOR);
    q.box('#a5a298', l - 10.5, l - 6.1, DEEP, FLOOR - 0.15, 0, 1.25, true);
  });
  for (const [a, b] of [[[WG, WE], [WS, WE]], [[WS, WN], [WG, WN]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => {
    const [ya, yb] = [under(a[0]), under(b[0])];
    const low = Math.min(ya, yb);
    front(q, l, low, null, 3, 0);
    q.quad(FRAME, [0, low, 0], [l, low, 0], [l, yb, 0], [0, ya, 0]);
  });

  p.on([X1, -18], [X1, -19], (q) => canopy(q));

  // ---- on the roof: ventilation, two outlets, a lightning wire on its feet
  const v = top(31.1);
  p.box('metal#b4b9b6', 30.55, 31.65, v - 0.05, v + 0.62, -18.1, -16.95, true);
  p.box('metal#8f9693', 30.5, 31.7, v + 0.62, v + 0.67, -18.15, -16.9, true);
  p.detail(0.04, () => { for (let k = 0; k < 8; k++) { p.box('#5f6664', 31.65, 31.665, v + 0.08 + k * 0.06, v + 0.105 + k * 0.06, -18.0, -17.05); p.box('#5f6664', 30.65, 31.55, v + 0.08 + k * 0.06, v + 0.105 + k * 0.06, -16.95, -16.935); } });
  for (const [x, z] of [[29.2, -24.6], [33.9, -12.4], [30.0, -13.1]] as Pt2[]) p.lathe('#6d7570', [[0.06, top(x) - 0.04], [0.06, top(x) + 0.28], [0.12, top(x) + 0.29], [0.1, top(x) + 0.35], [0, top(x) + 0.38]], x, z, 12);
  p.detail(0.015, () => { p.limb('#8f8f86', [X0 + 0.3, top(X0) + 0.1, -22.4], [X1 - 0.3, top(X1) + 0.1, -22.4], 0.005, 0.005, 5); for (let x = 27.6; x < 36; x += 1.05) p.box('#6f6d64', x - 0.04, x + 0.04, top(x) - 0.01, top(x) + 0.1, -22.44, -22.36, true); });
}
