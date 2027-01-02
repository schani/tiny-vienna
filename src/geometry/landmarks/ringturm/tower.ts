import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';

/**
 * The tower: a grid of stone strips with paired windows, a glazed storey under a wide thin roof, and the mast of the weather beacon.
 * After Commons "Wien 01 Ringturm 2014 a" (bare façade, straight on), "Wien, Ringturm, 2017-11 CN-01" and "Ringturm from across the Donaukanal".
 */

export const STRIP = '#c9c5ba';
export const PANEL = '#b3aea2';
export const LIGHT = '#cfcabd';
export const JOINT = '#8b877d';
export const ALU = '#dfe1de';
export const GLASS = '#4a5a68';
export const GRANITE = 'granite#3b3f41';
export const STEEL = '#a5aaa9';
export const WHITE = '#e6e7e3';

export const rnd = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** storeys: height of one, middle of the lowest row of windows, number of rows */
export const FLOOR = 3.34;
export const FIRST = 6.98;
export const ROWS = 19;
const W = 7.44;
const D = 28.47;
const PARAPET = 69.45;
const GLAZED = 71.75;
export const ROOF = 73.09;
const HALL = 4.75;

/** window of two leaves with the broad light post between them; now and then a blind is down or a leaf stands open */
export function twin(q: Part, x: number, w: number, lo: number, hi: number, z: number) {
  const o: Win = { x, w, lo, hi };
  q.pane(o, z, ALU, 1, 1, 0.07, GLASS);
  q.box(ALU, x - 0.1, x + 0.1, lo + 0.05, hi - 0.05, z, z + 0.07);
  const k = rnd(x * 1.7 + z, lo);
  if (k < 0.16) {
    const y = hi - (0.35 + 0.8 * rnd(lo, x)) * (hi - lo);
    for (const s of k < 0.08 ? [-1, 1] : [1]) q.detail(0.1, () => { const [a, b] = [x + s * (0.1 + (w / 2 - 0.1) / 2) - (w / 2 - 0.2) / 2, x + s * (0.1 + (w / 2 - 0.1) / 2) + (w / 2 - 0.2) / 2]; q.flat('#cdd2d3', a, b, y, hi - 0.07, z + 0.015); });
  } else if (k > 0.95) {
    // tilted leaf
    const [a, b] = [x + 0.13, x + w / 2 - 0.06];
    q.quad('sky#7f92a0', [a, lo + 0.08, z + 0.03], [b, lo + 0.08, z + 0.03], [b, hi - 0.1, z - 0.12], [a, hi - 0.1, z - 0.12]);
  }
}

/** one face of the tower; `wide` faces have a window in each bay, the narrow ones only in the middle; bays below the row `from(x)` are hidden by a neighbour */
function face(q: Part, l: number, wide: boolean, from: (x: number) => number) {
  const n = wide ? 10 : 5;
  const edge = (l - n * 2.69) / 2;
  const at = (i: number) => edge + (i + 0.5) * 2.69;
  const strip = 0.3;
  const base = FIRST - 1.95;
  const [y0, y1] = [HALL, PARAPET];
  // ground behind everything
  q.flat(PANEL, 0, l, y0, y1, 0.0);
  for (let k = 0; k < ROWS; k++) {
    const y = FIRST + k * FLOOR;
    for (let i = 0; i < n; i++) {
      const x = at(i);
      if (k < from(x)) continue;
      const [a, b] = [x - 1.345 + strip, x + 1.345 - strip];
      const open = wide || i === 2;
      const m: Mat = wide ? PANEL : LIGHT;
      if (open) {
        const w = wide ? b - a : 1.5;
        // window in its recess: head, sill
        twin(q, x, w, y - 0.83, y + 0.83, 0.03);
        q.box(ALU, x - w / 2 - 0.02, x + w / 2 + 0.02, y - 0.88, y - 0.83, 0, 0.17);
        q.box(m, a, b, y + 0.83, y + 1.18, 0, 0.12);
        if (!wide) for (const [c, d] of [[a, x - w / 2], [x + w / 2, b]]) q.box(m, c, d, y - 0.83, y + 0.83, 0, 0.13);
      }
      // stone slab under the window, or as high as the storey, with its seams
      const top = open ? y - 0.88 : y + 1.18;
      const light = 0.95 + 0.1 * rnd(i * 3 + k, l + k);
      q.box(m, a, b, y - 1.85, top, 0, 0.13, false, light);
      q.detail(0.03, () => { for (const t of [-0.35, 0.35]) q.flat(JOINT, x + t - 0.008, x + t + 0.008, y - 1.85, top, 0.133, 0.95); });
    }
    // band at each floor, two slabs with an open joint
    const free = Array.from({ length: n }, (_, i) => at(i)).filter((x) => k >= from(x));
    if (!free.length) continue;
    const [u, v] = [Math.min(...free) - 1.345, Math.max(...free) + 1.345];
    q.box(STRIP, u, v, y - 2.13, y - 2.01, 0, 0.2);
    q.box(STRIP, u, v, y - 1.98, y - 1.86, 0, 0.2);
  }
  // upright strips, each of two slabs, with the anchors of the cradles
  for (let i = 0; i <= n; i++) {
    const x = edge + i * 2.69;
    const lo = Math.max(from(x - 0.1), 0) && Math.max(from(x + 0.1), 0) ? FIRST + Math.min(from(x - 0.1), from(x + 0.1)) * FLOOR - 2.1 : y0;
    const [a, b] = [i ? x - strip : 0, i < n ? x + strip : l];
    q.box(STRIP, a, b, lo, y1, 0, 0.27);
    q.detail(0.04, () => {
      if (i && i < n) q.flat(JOINT, x - 0.012, x + 0.012, lo, y1, 0.273);
      else q.flat(JOINT, i ? a + 0.32 : b - 0.32, i ? a + 0.34 : b - 0.3, lo, y1, 0.273);
      for (let k = Math.ceil((lo - base) / FLOOR); k < ROWS; k++) {
        const y = FIRST + k * FLOOR - 1.995;
        q.flat(JOINT, a, b, y - 0.012, y + 0.012, 0.274);
        q.flat(JOINT, a, b, y - 0.18, y - 0.165, 0.274);
      }
    });
    // iron eyes under the parapet
    for (const s of [-0.16, 0.16]) if (i && i < n) q.detail(0.08, () => q.box('#5d5a54', x + s - 0.035, x + s + 0.035, y1 - 0.55, y1 - 0.47, 0.27, 0.34));
  }
  q.box(LIGHT, 0, l, y1 - 0.75, y1, 0, 0.2);
  q.detail(0.03, () => { for (let x = 0.67; x < l; x += 0.67) q.flat(JOINT, x - 0.008, x + 0.008, y1 - 0.75, y1, 0.203); });
  q.box(ALU, -0.02, l + 0.02, y1, y1 + 0.07, -0.35, 0.26, true);
}

/** glazed storey under the roof; panes 1.4 m wide on a rail */
function lantern(p: Part) {
  const [w, d] = [W - 0.42, 0.42];
  const ring: Pt2[] = [[-w, -d], [w, -d], [w, -D + d], [-w, -D + d]];
  ring.forEach((a, j) => p.on(a, ring[(j + 1) % 4], (q, l) => {
    const n = Math.round(l / 1.385);
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i * l) / n, ((i + 1) * l) / n];
      const m: Mat = rnd(i, j) < 0.72 ? 'sky#7fa3a4' : 'sky#4f676f';
      q.quad(m, [a, PARAPET, 0], [b, PARAPET, 0], [b, PARAPET + 0.72, 0], [a, PARAPET + 0.72, 0], 0.95 + 0.1 * rnd(i, 7));
      q.pane({ x: (a + b) / 2, w: b - a, lo: PARAPET + 0.72, hi: GLAZED }, 0, ALU, 1, 1, 0.04, '#5b7c84');
      q.box(ALU, a - 0.035, a + 0.035, PARAPET, GLAZED, 0, 0.09);
    }
    q.box(ALU, 0, l, PARAPET + 0.68, PARAPET + 0.76, 0, 0.07);
    // lintel, and the ribbed band over it
    q.box(WHITE, -0.12, l + 0.12, GLAZED, GLAZED + 0.2, -0.05, 0.16);
    q.flat('#b9bbb6', 0, l, GLAZED + 0.2, GLAZED + 0.62, 0.02);
    q.detail(0.06, () => { for (let x = 0.12; x < l; x += 0.24) q.flat(WHITE, x - 0.06, x + 0.06, GLAZED + 0.2, GLAZED + 0.62, 0.05); });
  }));
}

/** thin roof slab whose underside rises to the edge */
function slab(p: Part) {
  const [x0, x1, z0, z1] = [-8.56, 8.5, -29.75, 1.29];
  const wall: Pt2[] = [[-W + 0.42, -0.42], [W - 0.42, -0.42], [W - 0.42, -D + 0.42], [-W + 0.42, -D + 0.42]];
  const rim: Pt2[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  const at = ([x, z]: Pt2, y: number): V3 => [x, y, z];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const [a, b, c, d] = [at(wall[i], GLAZED + 0.6), at(wall[j], GLAZED + 0.6), at(rim[j], ROOF - 0.26), at(rim[i], ROOF - 0.26)];
    p.quad('#f4f4ee', d, c, b, a, 0.92);
    p.quad('#f4f4ee', a, b, c, d, 1.25);
    // seams of the panels
    const n = i % 2 ? 21 : 11;
    p.detail(0.04, () => {
      for (let k = 1; k < n; k++) {
        const mix = (s: V3, e: V3): V3 => s.map((v, m) => v + ((e[m] - v) * k) / n - (m === 1 ? 0.012 : 0)) as V3;
        const [s, e] = [mix(a, b), mix(d, c)];
        p.limb('#8f908b', s, e, 0.015, 0.015, 3);
      }
    });
  }
  p.run(rim, [[0, ROOF - 0.28], [0.03, ROOF - 0.24], [0.03, ROOF - 0.03], [0.05, ROOF], [-0.3, ROOF + 0.02]], WHITE, true);
  p.volume(rim, ROOF, ROOF - 0.03, 'seam#bfc3c0', null);
}

/** plant room, solar panels and the rail on which the cradle for cleaning the windows runs */
function deck(p: Part) {
  const [x0, x1, z0, z1, top] = [-5.44, 5.07, -19.96, -7.98, 75.01];
  const ring: Pt2[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  p.volume(ring, ROOF - 0.05, top, '#c9cbc7', '#c4c6c1');
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % 4], (q, l) => { q.detail(0.1, () => { for (let x = 0.15; x < l; x += 0.3) q.box(WHITE, x - 0.07, x + 0.07, ROOF, top - 0.1, 0, 0.05); }); q.box(WHITE, -0.06, l + 0.06, top - 0.12, top + 0.04, -0.1, 0.1); }));
  for (const [a, b, z, n] of [[-5.1, -1.6, -8.4, 9], [1.4, 4.9, -8.4, 9]]) for (let i = 0; i < n; i++) for (let k = 0; k < 2; k++) {
    if (i > 5 && k === (a < 0 ? 1 : 0)) continue;
    const [u, v] = [a + (k * (b - a)) / 2, a + ((k + 1) * (b - a)) / 2 - 0.05];
    p.quad('sky#2f3d50', [u, top + 0.1, z - i * 1.25], [v, top + 0.1, z - i * 1.25], [v, top + 0.24, z - (i + 1) * 1.25 + 0.06], [u, top + 0.24, z - (i + 1) * 1.25 + 0.06], 0.9 + 0.2 * rnd(i, k));
    p.quad('#9ea3a2', [v, top + 0.24, z - (i + 1) * 1.25 + 0.06], [u, top + 0.24, z - (i + 1) * 1.25 + 0.06], [u, top + 0.04, z - (i + 1) * 1.25 + 0.06], [v, top + 0.04, z - (i + 1) * 1.25 + 0.06]);
  }
  // access and vents between the panels
  p.box(WHITE, -1.4, 1.2, top, top + 0.9, -19.6, -17.2, true);
  p.box(STEEL, -0.9, 0.9, top, top + 0.55, -9.4, -8.3, true);
  for (const [x, z, r] of [[-3, -12.6, 0.35], [3.2, -7.2, 0.28], [-4.4, -22.5, 0.3], [4.1, -5.4, 0.3], [-4.2, -5.4, 0.3], [4.1, -22.5, 0.3]]) { const y = z < -8 && z > -20 ? top : ROOF; p.lathe(STEEL, [[r, y], [r, y + 0.5], [r * 1.4, y + 0.55], [r * 1.2, y + 0.75], [0, y + 0.85]], x, z, 9); }
  // rail with rounded ends
  const loop: Pt2[] = [];
  for (const [cx, cz, a0] of [[4.9, -1.9, 0], [-5.4, -1.9, 90], [-5.4, -26.6, 180], [4.9, -26.6, 270]]) for (let i = 0; i < 5; i++) { const a = ((a0 + (i * 90) / 4) * Math.PI) / 180; loop.push([cx + Math.cos(a) * 1.5, cz + Math.sin(a) * 1.5]); }
  loop.forEach(([x, z], i) => { const [u, v] = loop[(i + 1) % loop.length]; p.limb(STEEL, [x, ROOF + 0.22, z], [u, ROOF + 0.22, v], 0.05, 0.05, 5); });
  for (let i = 0; i < 12; i++) for (const s of [-6.9, 6.4]) p.box(STEEL, s - 0.4, s + 0.4, ROOF, ROOF + 0.16, -3 - i * 2.05, -2.9 - i * 2.05, true);
  // cradle crane parked at the rear corner
  p.box('#d8dad6', 5.6, 7.1, ROOF + 0.25, ROOF + 1.1, -25.6, -23.2, true);
  p.limb(WHITE, [6.3, ROOF + 1.1, -24.4], [6.4, ROOF + 2.1, -26.6], 0.1, 0.09, 6);
  p.limb(WHITE, [6.4, ROOF + 2.1, -26.6], [7.4, ROOF + 1.9, -29.2], 0.09, 0.06, 6);
}

/**
 * weather beacon: three stacks of lamps on a slender mast, 39 white, 39 green and 39 red, with a ladder and a drum on top.
 * The colours change from tier to tier so that each is seen from all sides; only one burns at a time, here green, whose lenses go to `burning`.
 */
function beacon(p: Part, burning: Part) {
  const [x, z] = [-0.2, -14.2];
  const [y0, y1] = [75.0, 92.9];
  const post = (a: number, r: number): Pt2 => [x + Math.sin(a) * r, z + Math.cos(a) * r];
  for (const a of [0.52, 2.62, 4.71]) { const [u, v] = post(a, 0.3); p.limb(WHITE, [u, y0, v], [u, y1 - 0.9, v], 0.065, 0.055, 6); }
  p.limb('#d6d8d4', [x, y0, z], [x, y1 - 0.6, z], 0.11, 0.09, 6);
  const tints: Mat[] = ['sky#e9e7da', '#7fc48e', 'sky#c9675a'];
  for (let k = 0; k < 39; k++) {
    const y = y0 + 1.15 + k * 0.405;
    [1.57, 3.67, 5.76].forEach((a, i) => {
      const [u, v] = post(a, 0.28);
      const [s, t] = post(a, 0.56);
      // housing, with the lens looking out and a little down
      p.limb(WHITE, [u, y + 0.03, v], [s, y - 0.02, t], 0.07, 0.135, 6);
      const o = new Part();
      const hue = (i + k) % 3;
      o.lathe(tints[hue], [[0.12, -0.02], [0.09, 0.05], [0, 0.07]], 0, 0, 6);
      const e = new Part();
      for (let j = 0; j < o.tint.length; j++) { const q = [0, 3, 6].map((h): V3 => [o.pos[j * 9 + h], -o.pos[j * 9 + h + 2], o.pos[j * 9 + h + 1]]); e.tri(o.tint[j], q[0], q[1], q[2]); }
      (hue === 1 ? burning : p).add(e, s, y - 0.02, t, a);
    });
    if (k % 3 === 0) for (const [a, b] of [[0.52, 2.62], [2.62, 4.71], [4.71, 0.52]]) { const [c, d] = [post(a, 0.3), post(b, 0.3)]; p.limb(WHITE, [c[0], y + 0.2, c[1]], [d[0], y + 0.2, d[1]], 0.025, 0.025, 3); }
  }
  // ladder with its rungs
  for (const s of [-0.2, 0.2]) p.limb('#767c7e', [x + 0.95, y0, z + s], [x + 0.72, y1 - 1.3, z + s], 0.022, 0.022, 4);
  for (let k = 0; k < 46; k++) { const t = k / 46; const u = x + 0.95 - 0.23 * t; const y = y0 + 0.3 + t * (y1 - y0 - 1.7); p.box('#767c7e', u - 0.012, u + 0.012, y - 0.012, y + 0.012, z - 0.2, z + 0.2, true); }
  p.lathe('metal#b9bfc0', [[0.2, y1 - 1.35], [0.52, y1 - 1.3], [0.56, y1 - 1.2], [0.56, y1 - 0.3], [0.5, y1 - 0.18], [0.12, y1 - 0.12], [0.1, y1]], x, z, 14);
}

/** glass between dark stone piers at street level */
export function shops(q: Part, x0: number, x1: number, n: number, y1: number, pier = 0.34, lit = 0) {
  const w = (x1 - x0) / n;
  q.flat(GRANITE, x0, x1, -1, y1, -0.3);
  // lid over the recess, so that no light falls through
  q.quad(GRANITE, [x0, y1, 0.05], [x1, y1, 0.05], [x1, y1, -0.3], [x0, y1, -0.3]);
  q.quad(GRANITE, [x0, y1 - 0.01, -0.3], [x1, y1 - 0.01, -0.3], [x1, y1 - 0.01, 0.05], [x0, y1 - 0.01, 0.05]);
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * w;
    const [a, b] = [Math.max(x0, x - pier), Math.min(x1, x + pier)];
    q.box(GRANITE, a, b, -1, y1, -0.3, 0.06);
    q.detail(0.03, () => { for (let k = 0; k < 6; k++) q.flat('#5a5f61', a, b, 0.55 + k * 0.72 - 0.008, 0.55 + k * 0.72 + 0.008, 0.063); });
  }
  for (let i = 0; i < n; i++) {
    const c = x0 + (i + 0.5) * w;
    const g = w - 2 * pier;
    q.box(GRANITE, c - g / 2, c + g / 2, -1, 0.5, -0.3, -0.04);
    const o = { x: c, w: g, lo: 0.5, hi: y1 - 0.75 };
    q.pane(o, -0.18, '#6f7371', i < lit ? 3 : 2, 1, 0.06, '#5b6b72');
    q.box('#6f7371', c - g / 2, c + g / 2, y1 - 0.75, y1 - 0.65, -0.2, -0.08);
    q.flat('#4a5052', c - g / 2, c + g / 2, y1 - 0.65, y1, -0.14);
    q.detail(0.05, () => { for (let k = 0; k < 5; k++) q.box('#80878a', c - g / 2, c + g / 2, y1 - 0.58 + k * 0.12, y1 - 0.54 + k * 0.12, -0.14, -0.09); });
  }
}

/** the whole tower; its lower rows are left out where the wings touch it */
export function tower(burning: Part): Part {
  const p = new Part();
  const wing = 7;
  p.on([-W, 0], [W, 0], (q, l) => { face(q, l, false, () => 0); shops(q, 0, l, 5, HALL + 0.02); });
  p.on([W, 0], [W, -D], (q, l) => face(q, l, true, (x) => (x < 13.4 ? wing : 0)));
  p.on([W, -D], [-W, -D], (q, l) => face(q, l, false, () => wing));
  p.on([-W, -D], [-W, 0], (q, l) => { face(q, l, true, () => 0); shops(q, 0, l, 10, HALL + 0.02); });
  // soffit line between hall and stone
  p.run([[-W, -D], [-W, 0], [W, 0]], [[0, HALL], [0.24, HALL], [0.24, HALL + 0.3], [0.13, HALL + 0.3]], STRIP);
  lantern(p);
  slab(p);
  deck(p);
  beacon(p, burning);
  return p;
}
