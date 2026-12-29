import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import { roofAt } from '../../heroes/palaceKit';
import type { Pt2 } from '../../../types';
import { BLOCK } from './hall';
import { C, length, N, NG, NW, S, SG, shift, SW, type Line } from './plan';
import { SCHOOL } from './school';
import { bricks, CLAY, parapet, SHEET, STONE } from './skin';
import { BAYS, BLOCK as FRONT, HALL, MIDDLE, NORTH, SCHOOL as ATTIC, SOUTH, WINGS } from './survey';

/** Roofs. Faces from the city's roof model; colours, skylights, flues and glass from its aerial photograph (basemap.at), brick chimneys and balustrades from street photographs. */

const TILE: Mat = 'tile#6f4c3f';
const BLACK: Mat = 'tile#3d3a39';
const RED: Mat = 'tile#8a5546';
const ZINC: Mat = 'seam#98a2a0';
const BRIGHT: Mat = 'seam#cfd3cf';
const GLASS: Mat = 'sky#b3bfbd';
const BAR: Mat = 'metal#c9cfcd';

const mid = (f: V3[], k: 0 | 1 | 2) => f.reduce((s, v) => s + v[k], 0) / f.length;

/** glazing bars down a sloping face and across it, foot from a to b, top from d to c */
function bars(p: Part, a: V3, b: V3, c: V3, d: V3, n: number, m: number, r = 0.04) {
  const at = (u: number, v: number): V3 => {
    const l = (s: V3, t: V3, k: number) => s.map((q, i) => q + (t[i] - q) * k) as V3;
    const [x, z, y] = l(l(a, b, u), l(d, c, u), v);
    return [x, y + 0.02, z];
  };
  for (let i = 0; i <= n; i++) p.limb(BAR, at(i / n, 0), at(i / n, 1), r, r, 4);
  for (let i = 0; i <= m; i++) p.limb(BAR, at(0, i / m), at(1, i / m), r, r, 4);
}

/** window lying in a roof, w along the eaves and h up the slope */
function skylight(p: Part, faces: V3[][], x: number, z: number, w: number, h: number, pane: Mat = 'sky#a9c0c6', frame: Mat = 'metal#8d9594') {
  const y = roofAt(faces, x, z);
  if (y < 0) return;
  const e = 0.3;
  const [gx, gz] = [(roofAt(faces, x + e, z) - roofAt(faces, x - e, z)) / (2 * e), (roofAt(faces, x, z + e) - roofAt(faces, x, z - e)) / (2 * e)];
  const g = Math.hypot(gx, gz);
  if (g > 3) return;
  // u level, v up the slope, n off the roof
  const [cx, cz] = g > 0.02 ? [gx / g, gz / g] : [0, -1];
  const k = Math.hypot(1, g);
  const [u, v, n]: [V3, V3, V3] = [[-cz, 0, cx], [cx / k, g / k, cz / k], [-gx / k, 1 / k, -gz / k]];
  const at = (a: number, b: number, c: number): V3 => [0, 1, 2].map((i) => [x, y, z][i] + u[i] * a + v[i] * b + n[i] * c) as V3;
  const [r, s] = [w / 2, h / 2];
  const o: Pt2[] = [[-r, -s], [r, -s], [r, s], [-r, s]];
  o.forEach(([a, b], i) => { const [c, d] = o[(i + 1) % 4]; p.quad(frame, at(a, b, -0.1), at(c, d, -0.1), at(c, d, 0.13), at(a, b, 0.13)); });
  p.quad(frame, at(-r, -s, 0.13), at(r, -s, 0.13), at(r, s, 0.13), at(-r, s, 0.13));
  p.quad(pane, at(-r + 0.07, -s + 0.07, 0.14), at(r - 0.07, -s + 0.07, 0.14), at(r - 0.07, s - 0.07, 0.14), at(-r + 0.07, s - 0.07, 0.14));
  const c = Math.round(w / 0.9);
  for (let i = 1; i < c; i++) { const t = -r + (i * w) / c; p.quad(frame, at(t - 0.02, -s, 0.145), at(t + 0.02, -s, 0.145), at(t + 0.02, s, 0.145), at(t - 0.02, s, 0.145)); }
}

/** strip of sheet metal along a ridge or valley */
function strip(p: Part, faces: V3[][], a: Pt2, b: Pt2, r = 0.12, m: Mat = SHEET, n = 6, up = 0.03) {
  let q: V3 | undefined;
  for (let i = 0; i <= n; i++) {
    const [x, z] = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
    const y = roofAt(faces, x, z);
    if (y < 0) { q = undefined; continue; }
    const c: V3 = [x, y + up, z];
    if (q) p.limb(m, q, c, r, r, 6);
    q = c;
  }
}

/** sloping edges between two faces, and level ridges */
function ridges(p: Part, faces: V3[][], low: number, m: Mat, r = 0.11) {
  const seen = new Set<string>();
  for (const f of faces) f.forEach((a, i) => {
    const b = f[(i + 1) % f.length];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 2 || Math.max(a[2], b[2]) < low) return;
    const k = [a, b].map((v) => `${Math.round(v[0])},${Math.round(v[1])}`).sort().join();
    if (seen.has(k)) p.limb(m, [a[0], a[2] + 0.02, a[1]], [b[0], b[2] + 0.02, b[1]], r, r, 6);
    seen.add(k);
  });
}

/** hooks against sliding snow, two rows above the eaves */
function guards(p: Part, faces: V3[][], line: Line, rows = [1.1], m: Mat = 'metal#5d625f') {
  const len = length(line);
  p.detail(0.06, () => {
    for (const d of rows) {
      const [a, b] = shift(line, -d, d + 0.3, len - d - 0.3);
      strip(p, faces, a, b, 0.022, m, 10, 0.24);
      const n = Math.round((len - 2 * d) / 1.2);
      for (let i = 0; i <= n; i++) {
        const [x, z] = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n];
        const y = roofAt(faces, x, z);
        if (y > 0) p.limb(m, [x, y, z], [x, y + 0.27, z], 0.018, 0.018, 4);
      }
    }
  });
}

/** brick stack with a stone lid, set square to the direction a b */
function stack(p: Part, x: number, z: number, [a, b]: Line, w: number, d: number, y0: number, y1: number) {
  const l = length([a, b]);
  const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  p.on([x - (u * w) / 2, z - (v * w) / 2], [x + (u * w) / 2, z + (v * w) / 2], (q) => {
    q.box('#8f4d38', 0, w, y0, y1, -d / 2, d / 2, true);
    bricks(q, 0, w, Math.max(y0, y1 - 1.8), y1, [], 'red', 0, d / 2);
    q.box(CLAY, -0.06, w + 0.06, y1 - 0.32, y1 - 0.2, -d / 2 - 0.06, d / 2 + 0.06, true);
    q.box(STONE, -0.1, w + 0.1, y1, y1 + 0.12, -d / 2 - 0.1, d / 2 + 0.1, true);
    const n = Math.max(1, Math.round(w / 0.55));
    for (let i = 0; i < n; i++) q.lathe('#6d4437', [[0.12, y1 + 0.1], [0.1, y1 + 0.42], [0.13, y1 + 0.45], [0.08, y1 + 0.46], [0.08, y1 + 0.3], [0, y1 + 0.3]], ((i + 0.5) * w) / n, 0, 8);
  });
}

export function roofs(p: Part) {
  middle(p);
  pavilions(p);
  wings(p);
  front(p);
  hall(p);
  attic(p);
}

function middle(p: Part) {
  const inner: Pt2[] = [[850.93, -179.82], [841.04, -165.29], [869.55, -145.85], [879.42, -160.2]];
  const low = MIDDLE.filter((f) => mid(f, 2) < 23.6);
  const high = MIDDLE.filter((f) => mid(f, 2) >= 23.6);
  p.faces(low, () => TILE, 21.2, SHEET);
  // glass between two pieces of sheet metal
  p.faces(high, (f) => (f.length === 3 ? ZINC : GLASS), 24, SHEET);
  for (const f of high) if (f.length === 4) {
    const o = [...f].sort((a, b) => a[2] - b[2]);
    let [a, b, c, d] = o;
    if (Math.hypot(a[0] - d[0], a[1] - d[1]) > Math.hypot(a[0] - c[0], a[1] - c[1])) [c, d] = [d, c];
    bars(p, a, b, c, d, 24, 3);
  }
  ridges(p, high, 26, 'metal#a9b1af', 0.1);
  p.run(C, [[1, 21.5], [0.9, 21.64], [0.05, 21.7], [-0.55, 21.6]], SHEET, true);
  for (let i = 0; i < 4; i++) guards(p, low, [C[i], C[(i + 1) % 4]]);
  for (let i = 0; i < 4; i++) strip(p, low, C[i], inner[i], 0.11, 'tile#7d5241', 8);
  // terracotta balustrade between brick posts, seen above the cornice from the Ring
  const RAIL: Mat = '#bd7752';
  inner.forEach((a, i) => p.on(a, inner[(i + 1) % 4], (q, len) => {
    q.box('#9c5a42', -0.2, len + 0.2, 23.5, 24.35, -0.22, 0.22, true);
    parapet(q, RAIL, -0.2, len + 0.2, 24.3, 25.42, 0, 3.4, 0.62, '#9c5a42');
  }));
  const ring: Line = [C[0], C[1]];
  for (const [x, z] of [[850.9, -173.4], [846.7, -167.5], [873.7, -162.3], [869.4, -150.8]]) stack(p, x, z, ring, 1.7, 0.7, 24.2, 26.1);
  // flagpole over the middle of the front
  const [fx, fz] = [847.1, -172.1];
  p.lathe('#8f9694', [[0.16, 24.4], [0.16, 24.8], [0.07, 24.9], [0.045, 31.8], [0, 31.82]], fx, fz, 8);
  p.ball('metal#d8b45a', [fx, 31.9, fz], [0.11, 0.11, 0.11], 8);
  for (const [x, z, w, h] of [[847, -177.9, 2.2, 1.6], [841.4, -169.6, 2.2, 1.6], [843.9, -173.8, 1.8, 1.4], [856.8, -177.7, 1, 1], [859.7, -175.5, 0.9, 0.8], [864.8, -172.2, 0.9, 0.8], [870.3, -168.2, 0.9, 0.8], [847, -157.2, 0.9, 0.9], [853.2, -154.9, 1.5, 1.3], [858.4, -151.2, 1.5, 1.3], [876.6, -151.2, 3.8, 2.7], [871.9, -146.5, 1.9, 1.7], [867.1, -145.4, 2, 1.7]]) skylight(p, low, x, z, w, h);
}

function pavilions(p: Part) {
  for (const [faces, ring, o] of [[NORTH, N, 0], [SOUTH, S, 1]] as [V3[][], Pt2[], number][]) {
    // the north one keeps its old brown tiles towards the Ring
    p.faces(faces, (f) => (!o && f.length !== 3 && mid(f, 0) < 874 ? 'tile#5f4336' : BLACK), 18, SHEET);
    ridges(p, faces, 21, '#4a4645', 0.12);
    p.run(ring, [[0.8, 18], [0.72, 18.12], [0, 18.34], [-0.5, 18.72]], SHEET, true);
    ring.forEach((_, i) => guards(p, faces, [ring[i], ring[(i + 1) % 4]], [1.2, 2]));
    // knobs of the lightning conductor on the ridge
    const [a, b] = o ? [[827.6, -133.2], [843.1, -122.7]] : [[875.8, -203.8], [891.2, -193.3]];
    for (let i = 0; i <= 10; i++) p.limb('metal#5d625f', [a[0] + ((b[0] - a[0]) * i) / 10, 22.8, a[1] + ((b[1] - a[1]) * i) / 10], [a[0] + ((b[0] - a[0]) * i) / 10, 23.3, a[1] + ((b[1] - a[1]) * i) / 10], 0.03, 0.02, 5);
  }
  for (const [x, z] of [[883, -204], [887.8, -200.8]]) skylight(p, NORTH, x, z, 3.2, 2.6, 'sky#93a5a8');
  // long gable wall with the flues where the wings meet the pavilions
  for (const [a, b] of [[[875.4, -197.6], [885, -191.1]], [[831.8, -135.6], [841.4, -129.1]]] as Line[]) p.on(a, b, (q, len) => {
    q.box('#8f4d38', 0, len, 17.4, 21.75, -0.4, 0.4, true);
    for (const s of [0, len - 1.9]) q.box('#8f4d38', s, s + 1.9, 21.6, 22.5, -0.4, 0.4, true);
    q.box('#b9b1a0', -0.08, len + 0.08, 21.75, 21.87, -0.5, 0.5, true);
    for (const s of [0, len - 1.9]) {
      q.box('#b9b1a0', s - 0.08, s + 1.98, 22.5, 22.62, -0.5, 0.5, true);
      for (let i = 0; i < 4; i++) q.lathe('#5d3d33', [[0.12, 22.6], [0.11, 22.9], [0.07, 22.9], [0.07, 22.7], [0, 22.7]], s + 0.25 + i * 0.47, 0, 8);
    }
  });
}

function wings(p: Part) {
  const strips = WINGS.filter((f) => mid(f, 2) < 17.3);
  const saddle = WINGS.filter((f) => mid(f, 2) >= 17.3);
  p.faces(strips, (f) => (f === strips[0] || mid(f, 0) - (mid(f, 1) + 190) * 0.67 < 855 ? ZINC : BRIGHT), 16.3, SHEET);
  p.faces(saddle, () => ZINC, 16.9, '#a9a08e');
  for (const f of saddle) {
    // foot and ridge of the slope, glass on its upper two thirds
    const top = f.filter((v) => v[2] > 21);
    const foot = f.filter((v) => v[2] < 17.7);
    if (top.length < 2 || foot.length < 2) continue;
    const near = (v: V3, l: V3[]) => l.reduce((a, b) => (Math.hypot(a[0] - v[0], a[1] - v[1]) < Math.hypot(b[0] - v[0], b[1] - v[1]) ? a : b));
    const [c, d] = top;
    const l = (s: V3, t: V3, k: number) => s.map((q, i) => q + (t[i] - q) * k) as V3;
    const q = [l(near(c, foot), c, 0.22), l(near(d, foot), d, 0.22), l(near(d, foot), d, 0.97), l(near(c, foot), c, 0.97)].map(([x, z, y]): V3 => [x, z, y + 0.09]);
    const [a, b] = [l(q[0], q[1], 0.04), l(q[0], q[1], 0.96)];
    const [e, g] = [l(q[3], q[2], 0.96), l(q[3], q[2], 0.04)];
    p.faces([[a, b, e, g]], () => 'sky#96a6a6', Math.min(a[2], b[2]) - 0.12, 'metal#8d9594');
    bars(p, a, b, e, g, 20, 3, 0.035);
  }
  ridges(p, saddle, 20.5, 'metal#a9b1af', 0.12);
  // white domes towards the Ring, dark hatches towards the garden
  for (const [x, z] of [[864.4, -193.6], [861.3, -189], [836.6, -152.4], [833.4, -147.8]]) skylight(p, strips, x, z, 1.8, 1.8, '#f1f2ee', '#dfe1dd');
  for (const [x, z] of [[884.6, -179.6], [881.6, -175.1], [856.8, -138.5], [853.7, -133.9]]) skylight(p, strips, x, z, 1.5, 1.6, 'sky#5d6a70');
  // white balustrades over the cornices
  for (const l of [NW, SW, NG, SG]) p.on(...l, (q, len) => {
    q.quad(SHEET, [0, 16.25, 0.7], [len, 16.25, 0.7], [len, 16.45, -0.3], [0, 16.45, -0.3]);
    parapet(q, '#d9d3c4', 0.05, len - 0.05, 16.3, 17.5, 0.1, 2.75, 0.42);
  });
}

/** block of the hall towards the street: red hip roof between two broad chimneys with stepped shoulders */
function front(p: Part) {
  p.faces(FRONT, () => RED, 21.5, SHEET);
  ridges(p, FRONT, 26, 'tile#8f5a4a', 0.13);
  p.run(BLOCK, [[0.42, 21.75], [-0.5, 22.02]], SHEET, true);
  BLOCK.forEach((a, i) => { const l: Line = [a, BLOCK[(i + 1) % BLOCK.length]]; if (length(l) > 5) guards(p, FRONT, l, [0.9]); });
  const across: Line = [BLOCK[0], BLOCK[1]];
  for (const [x, z] of [[880.6, -110.5], [901.5, -100.4]]) {
    const l = length(across);
    const [u, v] = [(across[1][0] - across[0][0]) / l, (across[1][1] - across[0][1]) / l];
    p.on([x - u * 5, z - v * 5], [x + u * 5, z + v * 5], (q) => {
      const BRICK = '#94523d';
      q.box(BRICK, 2.6, 7.4, 24, 28.3, -0.55, 0.55, true);
      bricks(q, 2.6, 7.4, 26.6, 28.3, [], 'red', 0, 0.55);
      q.box(CLAY, 2.5, 7.5, 27.85, 27.98, -0.63, 0.63, true);
      q.box('#b7aa92', 2.45, 7.55, 28.3, 28.45, -0.68, 0.68, true);
      // shoulders step down with the hips
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
        const [a, b] = [5 + s * (2.4 + i * 0.85), 5 + s * (3.25 + i * 0.85)];
        const y = 27.7 - i * 0.72;
        q.box(BRICK, Math.min(a, b), Math.max(a, b), 22.8, y, -0.5, 0.5, true);
        q.box('#b7aa92', Math.min(a, b) - 0.05, Math.max(a, b) + 0.05, y, y + 0.12, -0.58, 0.58, true);
      }
    });
  }
  for (const s of [9, 16, 25, 32]) { const [[x, z]] = shift([BLOCK[1], BLOCK[6]], -4, s); skylight(p, FRONT, x, z, 0.8, 1.1); }
}

function hall(p: Part) {
  p.faces(HALL, (f) => {
    const y = mid(f, 2);
    if (Math.max(...f.map((v) => v[2])) < 16.8) return '#aca590';
    return y < 18 && f.length <= 7 && Math.max(...f.map((v) => v[2])) < 19 ? ZINC : GLASS;
  }, 16.6, ZINC);
  ridges(p, HALL, 18.5, 'metal#b4bcba', 0.09);
  // glazing of the big pyramid: bars from the foot up to the lantern, on all four sides
  const foot: V3[] = [[885.5, -120.2, 17.33], [905.9, -110.3, 17.33], [916.9, -133.8, 17.33], [897.2, -143.8, 17.33]];
  const head: V3[] = [[895.2, -122.7, 19.95], [901.9, -119.3, 19.92], [906.8, -131.2, 20.12], [901.3, -133.9, 20.16]];
  const lift = (v: V3): V3 => [v[0], v[1], v[2] + 0.05];
  foot.forEach((a, i) => { const j = (i + 1) % 4; bars(p, lift(a), lift(foot[j]), lift(head[j]), lift(head[i]), i % 2 ? 20 : 16, 5, 0.035); });
  // lantern: windows round its foot
  const L: Pt2[] = [[894.51, -121.26], [901.23, -117.97], [907.48, -130.87], [900.76, -134.15]];
  L.forEach((a, i) => p.on(a, L[(i + 1) % 4], (q, len) => {
    const n = Math.round(len / 1.3);
    q.box('metal#aeb6b4', -0.05, len + 0.05, 20.86, 21.02, -0.05, 0.22);
    for (let k = 0; k < n; k++) q.box('metal#aeb6b4', ((k + 0.5) * len) / n - 0.03, ((k + 0.5) * len) / n + 0.03, 19.5, 20.9, 0, 0.05);
  }));
  // vents along the flat strips
  for (const [a, b, n] of [[[912.6, -110.6], [921.8, -129.7], 6], [[881.8, -123.4], [891.8, -143.6], 7], [[903, -150.6], [917, -143.7], 4]] as [Pt2, Pt2, number][]) for (let i = 0; i < n; i++) {
    const [x, z] = [a[0] + ((b[0] - a[0]) * i) / (n - 1), a[1] + ((b[1] - a[1]) * i) / (n - 1)];
    if (i % 2) p.lathe('#8d9490', [[0.14, 16.7], [0.14, 17.15], [0.2, 17.2], [0, 17.3]], x, z, 8);
    else skylight(p, HALL, x, z, 0.8, 0.8);
  }
}

function attic(p: Part) {
  p.faces(ATTIC, (_, s) => (s > 0.1 ? 'tile#7c5244' : 'seam#5a6464'), 18.1, SHEET);
  ridges(p, ATTIC, 20.5, SHEET, 0.13);
  // low roofs behind the fountain wall
  p.faces(BAYS, () => 'tile#7c5244', 7, '#8a7a5c');
  p.run(SCHOOL, [[0.02, 18.28], [-0.45, 18.62]], SHEET, true);
  SCHOOL.forEach((a, i) => { const l: Line = [a, SCHOOL[(i + 1) % SCHOOL.length]]; if (length(l) > 8) guards(p, ATTIC, l, [1.3]); });
  // on the flat top: metal strip with hatches, two light panels
  p.on([895.5, -232.7], [911.5, -221.5], (q) => {
    const y = 22.13;
    q.box('seam#8b9c98', 7.75, 11.7, y - 0.1, y + 0.35, -51.5, -0.5, true);
    for (const z of [-13.6, -16.2, -37, -39.6]) for (const x of [8.6, 10]) q.box('#e4e8e4', x, x + 0.9, y + 0.3, y + 0.5, z - 1.8, z, true);
    for (const x of [1.2, 14.7]) {
      q.box('#e3e4df', x, x + 3.6, y - 0.1, y + 0.22, -32.4, -20.4, true);
      for (let i = 0; i <= 12; i++) q.box('#c3c6c1', x, x + 3.6, y + 0.22, y + 0.27, -20.4 - i - 0.04, -20.4 - i + 0.04, true);
      q.box('#c3c6c1', x + 1.77, x + 1.83, y + 0.22, y + 0.27, -32.4, -20.4, true);
    }
    // ribs of the dark roofing
    q.detail(0.06, () => { for (const [a, b] of [[0.3, 7.6], [11.9, 19.3]]) for (let i = 1; i < 17; i++) q.box('#6b7575', a, b, y, y + 0.05, -i * 3 - 0.03, -i * 3 + 0.03, true); });
  });
  for (const [a, b] of [[[910, -265.7], [910.05, -254.2]], [[910.05, -254.2], [899.8, -250.7]], [[925.8, -232.4], [926.05, -243.1]], [[926.05, -243.1], [936.4, -248.1]]] as Line[]) strip(p, ATTIC, a, b, 0.16, '#a9b0ad', 8);
  const row = (l: Line, at: number[]) => { for (const s of at) { const [[x, z]] = shift(l, -2.6, s); skylight(p, ATTIC, x, z, 1, 1.5); } };
  const O = SCHOOL;
  const back = length([O[3], O[2]]);
  row([O[4], O[5]], [22.2, 18.6, 14.9, 11.3, 7.7].map((s) => length([O[4], O[5]]) - s));
  row([O[2], O[3]], [back / 2 - 2.7, back / 2 + 2.7]);
  row([O[0], O[1]], [4.6, 8.2, 11.8, 15.4, 19]);
  row([O[5], O[6]], [-3, -2, -1, 0, 1, 2, 3].map((k) => length([O[5], O[6]]) / 2 + k * 3.7));
  row([O[6], O[7]], [5.5, 9.2, 12.9, 16.6, 20.3]);
  row([O[8], O[9]], [6.6, 12]);
  row([O[10], O[11]], [5, 8.7, 12.4, 16.1, 19.8]);
  skylight(p, ATTIC, 934, -272.2, 4, 2.6);
  stack(p, 928.2, -276.2, [O[11], O[0]], 1.9, 0.8, 19, 23.4);
  stack(p, 940.2, -268, [O[11], O[0]], 1.9, 0.8, 19, 23.4);
}
