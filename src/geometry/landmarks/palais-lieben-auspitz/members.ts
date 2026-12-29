import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { husks, leaf, scroll, swag, volute } from '../../heroes/palaceKit';
import { PANEL, SASH, SEAM, STONE, TRIM, WALL, Y } from './plan';

/** Members of the fronts, drawn at a window axis x on the wall plane z = 0. */

/** half the width of an opening with a ring of stones round its head, at height y */
const half = (w: Win, y: number, ring: number) => {
  if (!w.arch) return w.w / 2;
  const [r, s] = [w.w / 2, w.hi - w.w / 2];
  return y < s ? r : Math.sqrt(Math.max(0, (r + ring) ** 2 - (y - s) ** 2));
};
/** pieces of a course left free by the openings */
const gaps = (x0: number, x1: number, a: number, b: number, wins: Win[], ring = 0): Pt2[] => {
  const out: Pt2[] = [];
  let x = x0;
  for (const w of wins.filter((o) => o.lo < b - 0.02 && o.hi + (o.arch ? ring : 0) > a + 0.02).sort((p, q) => p.x - q.x)) {
    const h = Math.max(half(w, a, ring), half(w, b, ring));
    if (w.x - h - x > 0.05) out.push([x, w.x - h]);
    x = Math.max(x, w.x + h);
  }
  if (x1 - x > 0.05) out.push([x, x1]);
  return out;
};

/** courses of cushioned blocks laid in bond */
export function rustic(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, d: number, h: number, len: number, wins: Win[] = [], ring = 0, soft = 0.055) {
  const n = Math.round((y1 - y0) / h);
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + ((y1 - y0) * i) / n + 0.018, y0 + ((y1 - y0) * (i + 1)) / n - 0.018];
    for (const [l, r] of gaps(x0, x1, a, b, wins, ring)) {
      const k = Math.max(1, Math.round((r - l) / len + (i % 2 ? 0.45 : -0.05)));
      const cut = Array.from({ length: k + 1 }, (_, j) => (j === 0 ? l : j === k ? r : l + ((r - l) * (j + (i % 2 && k > 2 ? -0.35 : 0))) / k));
      for (let j = 0; j < k; j++) {
        const [u, v] = [cut[j] + 0.012, cut[j + 1] - 0.012];
        const s = Math.min(soft, (v - u) / 3);
        const f: V3[] = [[u + s, a + s, d], [v - s, a + s, d], [v - s, b - s, d], [u + s, b - s, d]];
        const e: V3[] = [[u, a, 0], [v, a, 0], [v, b, 0], [u, b, 0]];
        p.quad(m, f[0], f[1], f[2], f[3]);
        for (let t = 0; t < 4; t++) p.quad(m, e[t], e[(t + 1) % 4], f[(t + 1) % 4], f[t], t === 0 ? 0.86 : t === 2 ? 1.04 : 0.95);
      }
    }
  }
}

/** smooth coloured ashlar: joints drawn in bond */
export function bond(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[], h = 0.31, len = 1.0) {
  const n = Math.round((y1 - y0) / h);
  p.detail(0.03, () => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
      for (const [l, r] of gaps(x0, x1, a, b, wins)) {
        p.flat(SEAM, l, r, a - 0.009, a + 0.009, 0.006);
        for (let x = x0 + (i % 2 ? 0.5 : 0) * len + 0.21; x < r; x += len) if (x > l + 0.08 && x < r - 0.08) p.flat(SEAM, x - 0.008, x + 0.008, a, b, 0.006);
      }
    }
  });
}

/** round-headed opening of the ground floor: fan of wedge stones, casements of a café */
export function arcade(p: Part, w: Win, door = false) {
  const [r, s] = [w.w / 2, w.hi - w.w / 2];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const key = i === 4;
    const [a, b] = [(Math.PI * i) / n + 0.014, (Math.PI * (i + 1)) / n - 0.014];
    const o = key ? 0.66 : i % 2 ? 0.44 : 0.54;
    const at = (t: number, q: number): Pt2 => [w.x + Math.cos(t) * q, s + Math.sin(t) * q];
    p.prism(STONE, [at(a, r), at(a, r + o), at(b, r + o), at(b, r), at((a + b) / 2, r)], 0, key ? 0.17 : 0.1);
  }
  p.pane(w, -0.24, '#2d3230', door ? 2 : 3, door ? 1 : 2, 0.07, '#33403f');
  // stone foot under the window, a kick plate on the door
  if (door) p.box('#2d3230', w.x - r + 0.05, w.x + r - 0.05, w.lo, w.lo + 0.3, -0.24, -0.17);
  else p.box(STONE, w.x - r - 0.05, w.x + r + 0.05, w.lo - 0.14, w.lo, -0.2, 0.12, true);
}

/** balusters in a flush panel under a window */
export function grille(p: Part, x: number, w: number, y0: number, y1: number) {
  p.flat(WALL, x - w / 2, x + w / 2, y0, y1, -0.14);
  const n = Math.round(w / 0.23);
  p.curve(() => {
    for (let i = 0; i < n; i++) p.baluster(TRIM, x - w / 2 + ((i + 0.5) * w) / n, -0.03, y0, y1, 0.082);
  });
}

export function mezzWindow(p: Part, w: Win) {
  p.pane(w, -0.2, SASH, 2, 2, 0.085);
  for (const s of [-1, 1] as const) {
    const x = w.x + s * (w.w / 2 + 0.17);
    p.box(TRIM, x - 0.15, x + 0.15, w.lo, w.lo + 0.09, 0, 0.13);
    p.box(TRIM, x - 0.12, x + 0.12, w.lo + 0.09, w.hi - 0.02, 0, 0.09);
    p.box(TRIM, x - 0.14, x + 0.14, w.hi - 0.02, w.hi + 0.02, 0, 0.115);
    for (const e of [-1, 1] as const) volute(p, TRIM, x + e * 0.11, w.hi + 0.1, 0.1, 0.075, e, 0.04, 1.4);
    p.box(TRIM, x - 0.13, x + 0.13, w.hi + 0.05, w.hi + 0.15, 0, 0.1);
    p.box(TRIM, x - 0.17, x + 0.17, w.hi + 0.17, w.hi + 0.22, 0, 0.16);
  }
  const h = w.w / 2 + 0.34;
  p.box(TRIM, w.x - h, w.x + h, w.hi + 0.22, w.hi + 0.42, 0, 0.09);
  p.box(TRIM, w.x - h - 0.04, w.x + h + 0.04, w.hi + 0.42, w.hi + 0.5, 0, 0.15);
}

/** little cartouche with leaves to both sides */
function cartouche(p: Part, x: number, y: number, z: number, k: number) {
  p.curve(() => p.ball(TRIM, [x, y + 0.13 * k, z + 0.02], [0.085 * k, 0.13 * k, 0.06], 8));
  for (const s of [-1, 1] as const) {
    volute(p, TRIM, x + s * 0.17 * k, y + 0.11 * k, z, 0.09 * k, s, 0.04, 1.4);
    volute(p, TRIM, x + s * 0.36 * k, y + 0.065 * k, z, 0.06 * k, s === 1 ? -1 : 1, 0.03, 1.3);
    leaf(p, TRIM, x + s * 0.1 * k, y + 0.16 * k, z, 0.12 * k, 0.14 * k, 0.06);
  }
}

/** window of the main floor: beaded frame, side strips with scrolled corbels, segmental hood */
export function belWindow(p: Part, w: Win) {
  p.pane(w, -0.2, SASH, 2, 2, 0.09);
  p.surround(TRIM, w, 0, 0.2, 0.1, 0);
  const x = w.x;
  const b = Y.hood;
  // beads along the frame
  p.detail(0.035, () => {
    for (let y = w.lo + 0.08; y < w.hi; y += 0.115) for (const s of [-1, 1]) p.box('#d8cfbe', x + s * (w.w / 2 + 0.065) - 0.02, x + s * (w.w / 2 + 0.065) + 0.02, y, y + 0.06, 0.05, 0.075);
    for (let u = -w.w / 2 + 0.06; u < w.w / 2; u += 0.115) p.box('#d8cfbe', x + u - 0.03, x + u + 0.03, w.hi + 0.045, w.hi + 0.085, 0.05, 0.075);
  });
  for (const s of [-1, 1]) {
    const c = x + s * (w.w / 2 + 0.33);
    p.box(TRIM, c - 0.11, c + 0.11, w.lo - 0.02, b, 0, 0.06);
    scroll(p, TRIM, c, w.hi - 0.42, w.hi + 0.22, 0.05, 0.2, 0.2);
    p.box(TRIM, c - 0.13, c + 0.13, w.hi + 0.22, w.hi + 0.28, 0, 0.29);
  }
  const h = w.w / 2 + 0.46;
  p.box(TRIM, x - h, x + h, w.hi + 0.28, b, 0, 0.13);
  for (const t of [-0.62, 0, 0.62]) {
    p.box(TRIM, x + t - 0.13, x + t + 0.13, w.hi + 0.34, b, 0.1, 0.26);
    p.box(TRIM, x + t - 0.1, x + t + 0.1, w.hi + 0.3, w.hi + 0.34, 0.1, 0.22);
  }
  p.hood(TRIM, x, h + 0.08, b, 0, 2, 0.46, 0.5);
  cartouche(p, x, b + 0.24, 0.2, 1.35);
}

/** window above it: frame with ears and a keystone, scrolled apron */
export function thirdWindow(p: Part, w: Win) {
  p.pane(w, -0.2, SASH, 2, 2, 0.085);
  p.surround(TRIM, w, 0, 0.2, 0.09, 0.1);
  const [x, h] = [w.x, w.w / 2 + 0.2];
  for (const s of [-1, 1]) p.box(TRIM, Math.min(x + s * h, x + s * (h + 0.1)), Math.max(x + s * h, x + s * (h + 0.1)), w.hi - 0.28, w.hi + 0.2, 0, 0.09);
  p.prism(TRIM, [[x - 0.12, w.hi - 0.02], [x + 0.12, w.hi - 0.02], [x + 0.17, w.hi + 0.33], [x - 0.17, w.hi + 0.33]], 0, 0.2);
  p.box(TRIM, x - h - 0.16, x + h + 0.16, w.hi + 0.25, w.hi + 0.33, 0, 0.16);
  p.box(TRIM, x - h + 0.06, x + h - 0.06, w.lo - 0.42, w.lo - 0.1, 0, 0.05);
  for (const s of [-1, 1] as const) volute(p, TRIM, x + s * (h - 0.16), w.lo - 0.25, 0.05, 0.12, s, 0.05, 1.5);
  cartouche(p, x, w.lo - 0.4, 0.05, 0.8);
}

/** low window of the attic storey between scaled brackets */
export function atticWindow(p: Part, w: Win) {
  p.pane(w, -0.2, SASH, 2, 2, 0.08);
  p.surround(TRIM, w, 0, 0.09, 0.05, 0.1);
  for (const s of [-1, 1]) {
    const x = w.x + s * (w.w / 2 + 0.3);
    p.box(TRIM, x - 0.17, x + 0.17, Y.attic + 0.02, Y.attic + 0.2, 0, 0.16);
    p.box(TRIM, x - 0.12, x + 0.12, Y.attic + 0.2, w.hi - 0.25, 0, 0.09);
    husks(p, TRIM, x, w.hi - 0.35, 0.1, 0.8, 0.13);
    scroll(p, TRIM, x, w.hi - 0.4, w.hi + 0.32, 0, 0.3, 0.26);
    p.box(TRIM, x - 0.19, x + 0.19, w.hi + 0.32, w.hi + 0.42, 0, 0.36);
  }
}

/** ornamented strip over a giant pilaster */
export function atticPier(p: Part, x: number, w: number) {
  const [a, b] = [Y.attic + 0.02, Y.top[1] + 0.42];
  p.box(TRIM, x - w / 2, x + w / 2, a, b, 0, 0.13);
  p.box(TRIM, x - w / 2 - 0.05, x + w / 2 + 0.05, a, a + 0.18, 0, 0.18);
  p.box(TRIM, x - w / 2 - 0.05, x + w / 2 + 0.05, b - 0.12, b, 0, 0.2);
  const f = 0.13;
  for (const s of [-1, 1]) p.box(TRIM, x + s * (w / 2 - 0.06) - 0.03, x + s * (w / 2 - 0.06) + 0.03, a + 0.26, b - 0.2, f, f + 0.03);
  for (const y of [a + 0.26, b - 0.25]) p.box(TRIM, x - w / 2 + 0.05, x + w / 2 - 0.05, y, y + 0.05, f, f + 0.03);
  husks(p, TRIM, x, b - 0.6, f, 1.15, 0.2);
  for (const s of [-1, 1] as const) for (const y of [b - 0.45, a + 0.55]) volute(p, TRIM, x + s * 0.13, y, f, 0.09, s, 0.035, 1.4);
}

/** balcony of width w standing out by d, its slab top at y; big ones rest on double scrolls */
export function balcony(p: Part, x0: number, x1: number, y: number, d: number, consoles: number[], drop: number, cw: number, h = 1.0) {
  const ring: Pt2[] = [[x0, 0], [x0, d], [x1, d], [x1, 0]];
  p.run(ring, [[-0.2, y - 0.36], [0.0, y - 0.3], [0.03, y - 0.2], [0.12, y - 0.14], [0.14, y - 0.02], [0, y]], TRIM);
  p.volume(ring, y - 0.36, y, '#c9c2b4', null);
  p.quad(TRIM, [x0 + 0.2, y - 0.36, 0], [x1 - 0.2, y - 0.36, 0], [x1 - 0.2, y - 0.36, d - 0.2], [x0 + 0.2, y - 0.36, d - 0.2], 0.7);
  p.quad(TRIM, [x0 + 0.2, y - 0.36, d - 0.2], [x1 - 0.2, y - 0.36, d - 0.2], [x1 - 0.2, y - 0.36, 0], [x0 + 0.2, y - 0.36, 0], 0.7);
  const post = (x: number, z: number) => { p.box(TRIM, x - 0.17, x + 0.17, y, y + h, z - 0.17, z + 0.17, true); p.box(TRIM, x - 0.21, x + 0.21, y + h, y + h + 0.1, z - 0.21, z + 0.21, true); };
  const n = Math.max(1, Math.round((x1 - x0) / 2.6));
  for (let i = 0; i <= n; i++) post(x0 + 0.17 + ((x1 - x0 - 0.34) * i) / n, d - 0.17);
  for (let i = 0; i < n; i++) p.balustrade(TRIM, x0 + 0.34 + ((x1 - x0 - 0.34) * i) / n, x0 + ((x1 - x0 - 0.34) * (i + 1)) / n, y, h, d - 0.17, 0.24, 0.2);
  for (const [a, b] of [[[x0 + 0.17, 0], [x0 + 0.17, d - 0.34]], [[x1 - 0.17, d - 0.34], [x1 - 0.17, 0]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => q.balustrade(TRIM, 0, l, y, h, 0, 0.24, 0.2));
  for (const x of consoles) scroll(p, TRIM, x, y - 0.36 - drop, y - 0.36, 0, d - 0.12, cw);
}

/** garland panel of the parapet over the bay */
export function garland(p: Part, x0: number, x1: number, y: number) {
  const c = (x0 + x1) / 2;
  swag(p, TRIM, x0 + 0.2, c - 0.12, y, 0, 0.32, 0.12, 2);
  swag(p, TRIM, c + 0.12, x1 - 0.2, y, 0, 0.32, 0.12, 2);
  p.curve(() => p.ball(TRIM, [c, y - 0.04, 0.05], [0.11, 0.16, 0.08], 8));
}

export const pinkWall = (p: Part, x0: number, x1: number, wins: Win[], joints: Win[], m: Mat = PANEL) => {
  p.wall(m, x0, x1, Y.foot + 1.1, 15.6, wins, 0, 0.24);
  p.wall(m, x0, x1, 15.6, Y.order + 0.2, wins, 0, 0.24);
  if (m === PANEL) bond(p, x0, x1, Y.foot + 1.13, Y.order, joints);
};
