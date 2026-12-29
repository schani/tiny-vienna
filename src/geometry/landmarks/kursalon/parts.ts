import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { box3, carve, victory, wrap, type Limb, type Path } from '../musikverein/parts';
import { along, curl } from '../parlament/order';
import { band, boss, console_, face, garland, steps, turned } from '../universitaet/light';

/**
 * Members of the Kursalon: cream plaster cut like ashlar, pinkish terracotta for vases, balusters, pierced parapets and brackets, green sheet on
 * wings and domes. Read off Commons "Stadtpark Kursalon Parkseite" (garden side) and "Kursalon Wien" by Sandor Somkuti (street side).
 */
export const CREAM = '#eadcb8';
export const FIELD = '#e6d5aa';
export const LINE = '#bba97e';
export const PALE = '#efe5cb';
export const FOOT = '#ddd3ba';
export const TERRA = '#d69a80';
export const DARK_TERRA = '#c0846a';
export const SASH = '#3d2a20';
export const GLASS = '#3c4a55';
export const IRON = '#33393d';
export const GREEN = 'seam#8fb68c';
export const GREEN_RIB = '#9cc098';
export const AWNING = '#1f6b58';
export const STONE = '#c4beb0';

/** heights over the map's level: terrace and hall floor, main cornice of wings and porch, parapet, upper storey, its entablature and attic */
export const K = {
  floor: 1.75, ledge: 2.14, spring: 6.2, arch: 8.0, frieze: 8.42, dent: 8.88, corona: 9.32, top: 9.72, rail: 10.86,
  stand: 10.0, up: 13.35, beam: 15.66, frieze2: 16.08, dent2: 16.68, corona2: 17.32, top2: 17.86, rail2: 19.05,
};

const stamps = new Map<string, Part>();
export const tally = new Map<string, [number, number]>();
/** a member drawn once at the origin and set down as often as it is needed */
export function stamp(p: Part, key: string, x: number, y: number, z: number, draw: (q: Part) => void, ry = 0, s = 1): void {
  let q = stamps.get(key);
  if (!q) {
    stamps.set(key, (q = new Part()));
    draw(q);
  }
  tally.set(key, [(tally.get(key)?.[0] ?? 0) + 1, q.tint.length]);
  p.add(q, x, y, z, ry, s);
}

/** path round an outer corner c, w along both fronts, d in front of them; u and v are the directions of the two fronts */
export const corner = (c: Pt2, u: Pt2, v: Pt2, w0: number, w1: number, d: number): Path => {
  const n = (a: Pt2): Pt2 => [-a[1], a[0]];
  const [a, b] = [n(u), n(v)];
  return [
    [c[0] - u[0] * w0, c[1] - u[1] * w0], [c[0] - u[0] * w0 + a[0] * d, c[1] - u[1] * w0 + a[1] * d], [c[0] + (a[0] + b[0]) * d, c[1] + (a[1] + b[1]) * d],
    [c[0] + v[0] * w1 + b[0] * d, c[1] + v[1] * w1 + b[1] * d], [c[0] + v[0] * w1, c[1] + v[1] * w1]];
};

/** pilaster with sunk panels: base, shaft, capital with a row of eggs and a fluted neck; `foot` puts it on a pedestal so high */
export function pier(p: Part, path: Path, y0: number, y1: number, foot = 0, m: Mat = CREAM): void {
  const b = y0 + foot;
  if (foot) wrap(p, path, [[0.14, y0], [0.14, y0 + 0.2], [0.09, y0 + 0.26], [0.09, b - 0.16], [0.13, b - 0.12], [0.15, b - 0.05], [0.15, b], [-0.2, b + 0.01]], m);
  wrap(p, path, [[0.08, b], [0.08, b + 0.12], [0.1, b + 0.17], [0.08, b + 0.24], [0.04, b + 0.28], [0.06, b + 0.34], [0.01, b + 0.38], [0, b + 0.42]], PALE);
  wrap(p, path, [[0, b + 0.42], [0, y1 - 0.46]], m);
  wrap(p, path, [[0.03, y1 - 0.48], [0.03, y1 - 0.43], [0, y1 - 0.42], [0, y1 - 0.24], [0.03, y1 - 0.22], [0.09, y1 - 0.1], [0.12, y1 - 0.09], [0.12, y1], [-0.2, y1 + 0.01]], PALE);
  along(p, path, (q, l) => {
    if (l < 0.35) return;
    const n = l > 1.1 ? 2 : 1;
    const [lo, hi] = [b + 0.62, y1 - 0.62];
    for (let i = 0; i < n; i++) {
      const [a, c] = [(i * l) / n + (i ? 0.07 : 0.15), ((i + 1) * l) / n - (i + 1 < n ? 0.07 : 0.15)];
      if (c - a < 0.12) continue;
      // raised frame falling to the sunk panel
      const [w, d] = [0.055, 0.03];
      q.detail(0.09, () => {
        for (const [u, v, s, t] of [[a - 0.035, a, lo - 0.035, hi + 0.035], [c, c + 0.035, lo - 0.035, hi + 0.035], [a, c, hi, hi + 0.035], [a, c, lo - 0.035, lo]]) q.box(m, u, v, s, t, 0, d);
        const [A, B, C, D]: V3[] = [[a, lo, d], [c, lo, d], [c, hi, d], [a, hi, d]];
        const [E, F, G, H]: V3[] = [[a + w, lo + w, 0.003], [c - w, lo + w, 0.003], [c - w, hi - w, 0.003], [a + w, hi - w, 0.003]];
        q.quad(m, A, B, F, E, 1.04); q.quad(m, B, C, G, F, 0.9); q.quad(m, C, D, H, G, 0.72); q.quad(m, D, A, E, H, 0.88);
      });
    }
    // tongues round the neck, eggs under the slab
    const k = Math.max(2, Math.round(l / 0.11));
    q.detail(0.08, () => {
      for (let i = 0; i < k; i++) {
        const x = ((i + 0.5) * l) / k;
        q.quad(PALE, [x - 0.036, y1 - 0.4, 0.004], [x + 0.036, y1 - 0.4, 0.004], [x + 0.036, y1 - 0.25, 0.035], [x - 0.036, y1 - 0.25, 0.035], 1.04);
        boss(q, PALE, x, y1 - 0.16, 0.05, 0.036, 0.05, 0.035, 5);
      }
    });
  });
}

/** smooth round column on a square pedestal; only its front half when it stands against a pier */
export function column(p: Part, x: number, z: number, y0: number, y1: number, r: number, foot: number, half = false, m: Mat = CREAM): void {
  const b = y0 + foot;
  const w = r * 1.32;
  const back = half ? -r * 0.4 : -w;
  p.run(half ? [[x - w, z - r * 0.4], [x - w, z + w], [x + w, z + w], [x + w, z - r * 0.4]] : [[x - w, z + w], [x + w, z + w], [x + w, z + back], [x - w, z + back]],
    [[0.07, y0], [0.07, y0 + 0.16], [0.02, y0 + 0.21], [0, y0 + 0.24], [0, b - 0.14], [0.05, b - 0.09], [0.07, b - 0.04], [0.07, b], [-0.3, b + 0.01]], m, !half);
  const h = y1 - b;
  const line: Pt2[] = [[1.24, 0], [1.3, 0.1], [1.24, 0.26], [1.1, 0.32], [1.1, 0.4], [1.2, 0.5], [1.14, 0.62], [1.02, 0.68], [1, 0.8]].map(([a, c]): Pt2 => [a * r, b + c * r]);
  line.push([r * 0.985, b + h * 0.35], [r * 0.93, b + h * 0.65], [r * 0.86, y1 - r * 1.15], [r * 0.92, y1 - r * 1.12], [r * 0.92, y1 - r * 1.02], [r * 0.86, y1 - r * 0.98], [r * 0.86, y1 - r * 0.62], [r * 0.95, y1 - r * 0.56], [r * 1.16, y1 - r * 0.3]);
  turned(p, m, line, x, z, half ? 10 : 18, half ? Math.PI * 1.15 : Math.PI * 2);
  const c = r * 1.24;
  p.box(PALE, x - c, x + c, y1 - r * 0.3, y1, half ? z : z - c, z + c, !half);
  p.detail(0.08, () => {
    const n = half ? 7 : 14;
    for (let i = 0; i < n; i++) {
      const a = half ? ((i + 0.5) / n - 0.5) * Math.PI : (i / n) * Math.PI * 2;
      const q = new Part();
      boss(q, PALE, 0, 0, 0, r * 0.15, r * 0.17, r * 0.16, 5);
      p.add(q, x + Math.sin(a) * r * 0.98, y1 - r * 0.44, z + Math.cos(a) * r * 0.98, a);
    }
  });
}

/** archivolt in three steps with a scrolled keystone; `head` puts a small face on the stone */
export function arch(p: Part, o: Win, w: number, z = 0, m: Mat = PALE, key = 0.34, head = false): void {
  const [r, c] = [o.w / 2, o.hi - o.w / 2];
  stamp(p, `arch${o.w}/${w}/${m}/${key}/${head}`, o.x, c, z, (q) => {
    band(q, m, 0, 0, steps(r, r + w), 0, Math.PI, r > 0.9 ? 22 : 14);
    if (!key) return;
    console_(q, m, 0, r - 0.05, r + w + 0.1, 0.12, key * 0.8, key);
    q.box(m, -key * 0.64, key * 0.64, r + w + 0.1, r + w + 0.18, 0, 0.12 + key * 0.95);
    if (head) face(q, m, 0, r + w * 0.55, 0.12 + key * 0.5, key * 1.1);
  });
}

/** in each bay a square light and over a band of wall a half-round one; the wall runs from y0 to y1 */
export interface Lights { w: number; lo: number; sq: number; arc: number; hi: number }
export function lights(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, xs: number[], o: Lights, z: number, d: number, kind: (i: number) => 'window' | 'door' | 'blind' = () => 'window'): void {
  const cut = (o.sq + o.arc) / 2;
  const low = xs.map((x): Win => ({ x, w: o.w, lo: o.lo, hi: o.sq }));
  const high = xs.map((x): Win => ({ x, w: o.w, lo: o.arc, hi: o.hi, arch: true }));
  p.wall(m, x0, x1, y0, cut, low, z, d);
  p.wall(m, x0, x1, cut, y1, high.filter((_, i) => kind(i) !== 'blind'), z, d);
  xs.forEach((x, i) => {
    const k = kind(i);
    const [a, b] = [low[i], high[i]];
    const g = z - d - (i % 3) * 0.0023;
    if (k === 'door') {
      p.pane({ ...a, lo: a.lo + 0.62 }, g, SASH, 2, 0, 0.12, GLASS);
      p.box(SASH, x - o.w / 2, x + o.w / 2, a.lo, a.lo + 0.64, g, g + 0.05);
      for (const s of [-1, 1]) p.box(SASH, x + s * o.w * 0.25 - o.w * 0.17, x + s * o.w * 0.25 + o.w * 0.17, a.lo + 0.14, a.lo + 0.52, g + 0.05, g + 0.075, false, 1.2);
      p.box('metal#c9a45c', x + 0.07, x + 0.1, a.lo + 0.95, a.lo + 1.25, g + 0.07, g + 0.1);
    } else {
      p.pane(a, g, SASH, 2, 0, 0.1, GLASS);
      p.box(PALE, x - o.w / 2 - 0.08, x + o.w / 2 + 0.08, a.lo - 0.09, a.lo, z - 0.02, z + 0.1);
    }
    if (k !== 'blind') p.pane(b, g, SASH, 2, 0, 0.09, GLASS);
    // frame inside the wall's opening
    p.box(PALE, x - o.w / 2, x + o.w / 2, o.sq, o.sq + 0.07, z - d, z + 0.03);
  });
}

/** main cornice over the ground floor along a closed line, square blocks under its gutter */
export function lowCornice(p: Part, ring: Pt2[]): void {
  const { arch: a, frieze: f, dent: d, corona: c, top: t } = K;
  p.run(ring, [[-0.3, a], [0.03, a], [0.03, a + 0.15], [0.07, a + 0.17], [0.07, a + 0.32], [0.12, f - 0.02], [0.12, f], [0, f + 0.03], [0, d - 0.08], [0.07, d], [0.07, c - 0.3], [0.13, c - 0.26], [0.13, c], [0.62, c + 0.01], [0.62, c + 0.18], [0.66, c + 0.2], [0.7, c + 0.3], [0.76, t - 0.03], [0.76, t], [0.1, t + 0.05], [-0.5, t + 0.05]], CREAM, true);
  along(p, [...ring, ring[0]], (q, l) => {
    if (l < 0.5) return;
    const n = Math.round(l / 0.42);
    for (let i = 0; i < n; i++) { const x = ((i + 0.5) * l) / n; q.box(CREAM, x - 0.09, x + 0.09, c - 0.21, c, 0.13, 0.5); }
  });
}

/** cornice of the hall: fine dentils and terracotta brackets */
export function highCornice(p: Part, ring: Pt2[]): void {
  const { beam: a, frieze2: f, dent2: d, corona2: c, top2: t } = K;
  p.run(ring, [[-0.3, a], [0.03, a], [0.03, a + 0.16], [0.07, a + 0.18], [0.07, a + 0.3], [0.13, f - 0.03], [0.13, f], [0, f + 0.03], [0, d - 0.08], [0.06, d - 0.02], [0.06, d + 0.17], [0.2, d + 0.2], [0.2, c], [0.98, c + 0.01], [0.98, c + 0.2], [1.02, c + 0.22], [1.06, c + 0.34], [1.16, t - 0.04], [1.16, t], [0.3, t + 0.06], [-0.9, t + 0.08]], CREAM, true);
  along(p, [...ring, ring[0]], (q, l) => {
    if (l < 0.5) return;
    const n = Math.round(l / 0.17);
    q.detail(0.1, () => { for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) * l) / n;
      q.quad(PALE, [x - 0.05, d, 0.15], [x + 0.05, d, 0.15], [x + 0.05, d + 0.17, 0.15], [x - 0.05, d + 0.17, 0.15]);
      q.quad(PALE, [x + 0.05, d, 0.15], [x + 0.05, d, 0.05], [x + 0.05, d + 0.17, 0.05], [x + 0.05, d + 0.17, 0.15], 0.86);
      q.quad(PALE, [x - 0.05, d, 0.05], [x - 0.05, d, 0.15], [x - 0.05, d + 0.17, 0.15], [x - 0.05, d + 0.17, 0.05], 0.86);
    } });
    const k = Math.max(1, Math.round(l / 0.74));
    for (let i = 0; i < k; i++) stamp(q, 'bracket', ((i + 0.5) * l) / k, d + 0.22, 0.2, (r) => {
      const h = c - d - 0.22;
      console_(r, TERRA, 0, 0, h - 0.05, 0, 0.62, 0.22);
      r.box(TERRA, -0.14, 0.14, h - 0.05, h, 0, 0.7);
      r.detail(0.1, () => boss(r, TERRA, 0, h * 0.62, 0.55, 0.08, 0.09, 0.09, 6));
    });
  });
}

/** ring of the pierced parapet, seen from both sides */
function hoop(q: Part): void {
  const n = 12;
  const at = (k: number, r: number, z: number): V3 => { const a = (k / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r, z]; };
  const [a, b, d] = [0.185, 0.275, 0.065];
  q.detail(0.12, () => q.curve(() => { for (let k = 0; k < n; k++) {
    q.quad(TERRA, at(k, a, d), at(k, b, d), at(k + 1, b, d), at(k + 1, a, d));
    q.quad(TERRA, at(k + 1, a, -d), at(k + 1, b, -d), at(k, b, -d), at(k, a, -d), 0.94);
    q.quad(TERRA, at(k + 1, a, d), at(k + 1, a, -d), at(k, a, -d), at(k, a, d), 0.82);
  } }));
  for (const s of [-1, 1]) q.detail(0.1, () => { q.box(TERRA, -0.03, 0.03, s > 0 ? 0.25 : -0.36, s > 0 ? 0.36 : -0.25, -0.05, 0.05, true); });
}
/** double-bellied baluster of the hall's attic */
function belly(q: Part, h: number): void {
  const half: Pt2[] = [[0.075, 0], [0.06, 0.05], [0.105, 0.2], [0.095, 0.3], [0.045, 0.43], [0.06, 0.5]];
  const line = [...half.map(([r, y]): Pt2 => [r, y * h]), ...half.slice(0, -1).reverse().map(([r, y]): Pt2 => [r, (1 - y) * h])];
  q.detail(0.16, () => turned(q, TERRA, line, 0, 0, 7, Math.PI * 2));
}

/** terracotta vase with a garland round its belly and a budded lid */
export function urn(p: Part, x: number, y: number, z: number, h = 1): void {
  stamp(p, 'urn', x, y, z, (q) => {
    q.box(TERRA, -0.17, 0.17, 0, 0.07, -0.17, 0.17, true);
    turned(q, TERRA, [[0.15, 0.07], [0.15, 0.1], [0.08, 0.16], [0.075, 0.22], [0.12, 0.25], [0.25, 0.33], [0.33, 0.45], [0.36, 0.54], [0.38, 0.56], [0.38, 0.62], [0.33, 0.65], [0.26, 0.7], [0.16, 0.74], [0.13, 0.78], [0.14, 0.82], [0.08, 0.86], [0.09, 0.92], [0.05, 0.98], [0, 1.02]], 0, 0, 10, Math.PI * 2);
    for (let k = 0; k < 6; k++) {
      const o = new Part();
      garland(o, TERRA, -0.17, 0.17, 0.52, 0, 0.13, 0.045, 3);
      q.add(o, Math.sin((k * Math.PI) / 3) * 0.31, 0, Math.cos((k * Math.PI) / 3) * 0.31, (k * Math.PI) / 3);
    }
  }, 0, h);
}

/** parapet from 0 to l: pedestals [middle, width, vase or not], pierced or turned filling between them; `solid` fields stay closed */
export type Post = [number, number, boolean];
export function parapet(p: Part, l: number, posts: Post[], o: { y0: number; y1: number; turned?: boolean; solid?: number[]; z?: number; high?: number }): void {
  const { y0, y1, z = -0.42 } = o;
  p.box(CREAM, 0, l, y0, y0 + 0.2, z - 0.2, z + 0.2, true);
  p.box(PALE, 0, l, y1 - 0.2, y1, z - 0.2, z + 0.2, true);
  p.box(PALE, 0, l, y1 - 0.26, y1 - 0.2, z - 0.15, z + 0.15, true);
  const list = [...posts].sort((a, b) => a[0] - b[0]);
  for (const [x, w, vase] of list) {
    const t = y1 + (o.high ?? 0.06);
    p.box(CREAM, Math.max(-0.1, x - w / 2), Math.min(l + 0.1, x + w / 2), y0 - 0.02, t - 0.1, z - 0.27, z + 0.27, true);
    p.box(PALE, Math.max(-0.16, x - w / 2 - 0.06), Math.min(l + 0.16, x + w / 2 + 0.06), t - 0.1, t, z - 0.33, z + 0.33, true);
    if (vase) urn(p, x, t, z);
  }
  const edges: Pt2[] = [[0, 0], ...list.map(([x, w]): Pt2 => [x - w / 2, x + w / 2]), [l, l]];
  for (let i = 0; i + 1 < edges.length; i++) {
    const [a, b] = [edges[i][1], edges[i + 1][0]];
    if (b - a < 0.2) continue;
    if (o.solid?.includes(i)) {
      p.box(CREAM, a, b, y0 + 0.2, y1 - 0.26, z - 0.12, z + 0.12, true);
      for (const s of [-1, 1]) p.box(PALE, a + 0.12, b - 0.12, s > 0 ? y1 - 0.4 : y0 + 0.28, s > 0 ? y1 - 0.36 : y0 + 0.32, z + 0.12, z + 0.14);
      continue;
    }
    const h = y1 - 0.26 - y0 - 0.2;
    if (o.turned) {
      const n = Math.round((b - a) / 0.31);
      for (let k = 0; k < n; k++) stamp(p, 'belly', a + ((k + 0.5) * (b - a)) / n, y0 + 0.2, z, (q) => belly(q, h));
    } else {
      const n = Math.max(1, Math.round((b - a) / 0.4));
      for (let k = 0; k < n; k++) stamp(p, 'hoop', a + ((k + 0.5) * (b - a)) / n, y0 + 0.2 + h / 2, z, hoop);
      for (let k = 0; k <= n; k++) stamp(p, 'eye', a + (k * (b - a)) / n, y0 + 0.2 + h / 2 - 0.12, z, (q) => { for (const e of [0, 1]) { const r = new Part(); boss(r, DARK_TERRA, 0, 0, 0.05, 0.115, 0.115, 0.05, 6); q.add(r, 0, 0, 0, e * Math.PI); } });
    }
  }
}

/** round medallion with a flower between the arches */
export function medal(p: Part, x: number, y: number, z: number, r: number): void {
  stamp(p, `medal${r}`, x, y, z, (q) => {
    band(q, PALE, 0, 0, [[r * 0.62, 0.02], [r * 0.7, 0.05], [r * 0.86, 0.05], [r, 0.02], [r, 0]], 0, Math.PI * 2, 14);
    for (let k = 0; k < 6; k++) boss(q, PALE, Math.cos(k * 1.047) * r * 0.36, Math.sin(k * 1.047) * r * 0.36, 0.01, r * 0.24, r * 0.24, 0.05, 5);
    boss(q, PALE, 0, 0, 0.03, r * 0.17, r * 0.17, 0.05, 6);
  });
}

/** two muses reclining on an arch of outer radius r about (x, y): one shows a book, the other a mask */
export function muses(p: Part, x: number, y: number, z: number, r: number, m: Mat = TERRA): void {
  const k = r / 1.96;
  for (const s of [-1, 1] as const) {
    const q = new Part();
    carve(q, `muse${m}${s}`, 0, 0, 0, [0.44, 0.24, 2.12, 2.42], () => [...victory(s < 0 ? 0 : 1).filter((l) => l[6] !== 2).slice(0, 12), ...((s < 0
      ? [[1.3, 1.82, 1.02, 1.86, 0.06, 0.05], [1.02, 1.86, 1.18, 1.72, 0.05, 0.04], [1.6, 1.84, 1.86, 1.72, 0.06, 0.05], [1.8, 1.74, 1.8, 2.02, 0.12, 0.12], [1.92, 1.74, 1.92, 2.02, 0.12, 0.12], [1.36, 1.62, 1.95, 1.3, 0.13, 0.1, 1]]
      : [[1.3, 1.82, 0.98, 1.72, 0.06, 0.05], [0.98, 1.72, 1.12, 1.9, 0.05, 0.04], [1.6, 1.84, 1.84, 1.98, 0.06, 0.05], [1.86, 1.86, 1.86, 1.74, 0.13, 0.1], [1.84, 2.0, 1.72, 2.16, 0.06, 0.05], [1.95, 2.1, 1.98, 1.5, 0.08, 0.06, 1], [1.36, 1.62, 1.95, 1.3, 0.13, 0.1, 1]]) as Limb[])], 0.26, 0.06, m, s < 0);
    p.add(q, x, y, z, 0, k);
  }
}

/** laurel ring with ribbons blowing to both sides, on the haunches between arches */
export function ribbonWreath(p: Part, x: number, y: number, z: number, r: number, m: Mat = PALE): void {
  stamp(p, `wreath${r}${m}`, x, y, z, (q) => {
    const n = 16;
    band(q, m, 0, 0, [[r * 0.74, 0], [r * 0.78, 0.05], [r * 0.88, 0.085], [r * 0.98, 0.06], [r * 1.02, 0]], 0, Math.PI * 2, 18);
    q.detail(0.07, () => { for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; const c = a + 0.34; leaf(q, m, [Math.cos(a) * r * 0.84, Math.sin(a) * r * 0.84], [Math.cos(c) * r * 1.08, Math.sin(c) * r * 1.08], r * 0.24, 0.07, 0.03, 0, true); } });
    rosette(q, m, 0, 0, 0.01, r * 0.58);
    q.detail(0.08, () => { for (const s of [-1, 1] as const) {
      curl(q, m, s * r * 1.85, r * 0.42, 0, r * 0.5, s === 1 ? -1 : 1, 0.06, 1.2, 9);
      curl(q, m, s * r * 1.35, -r * 0.62, 0, r * 0.36, s, 0.05, 1.1, 7);
      leaf(q, m, [s * r * 1.05, r * 0.5], [s * r * 1.75, r * 1.12], r * 0.5, 0, 0.05);
      if (r > 0.3) leaf(q, m, [s * r * 2.2, r * 0.55], [s * r * 3.0, r * 0.85], r * 0.42, 0, 0.05);
      leaf(q, m, [s * r * 0.55, -r * 0.95], [s * r * 0.3, -r * 1.75], r * 0.5, 0, 0.05);
    } });
  });
}

/** leaf scrolls filling the two haunches of an arch of radius r whose middle is at (x, y) */
export function scrolls(p: Part, x: number, y: number, z: number, r: number, m: Mat = TERRA): void {
  stamp(p, `scrolls${r}${m}`, x, y, z, (q) => { for (const s of [-1, 1] as const) {
    for (const [u, v, k, t] of [[1.0, 0.86, 0.27, 1.5], [1.13, 0.5, 0.2, 1.3], [0.64, 1.03, 0.19, 1.3], [0.4, 1.13, 0.12, 1.1]]) curl(q, m, s * u * r, v * r, 0, k * r, s === 1 ? -1 : 1, 0.09, t, 10);
    for (const [a, b, c, d, w] of [[0.84, 0.56, 0.95, 0.24, 0.24], [1.0, 0.62, 1.24, 0.72, 0.2], [0.8, 0.94, 0.9, 1.2, 0.22], [0.5, 1.0, 0.32, 0.98, 0.14], [0.52, 1.18, 0.7, 1.24, 0.16], [1.12, 1.0, 1.24, 1.2, 0.2], [1.12, 0.32, 1.2, 0.05, 0.2], [0.3, 1.2, 0.14, 1.22, 0.12]]) leaf(q, m, [s * a * r, b * r], [s * c * r, d * r], w * r, 0, 0.1);
    for (const [u, v] of [[0.84, 0.72], [1.2, 0.86]]) boss(q, m, s * u * r, v * r, 0, 0.06, 0.06, 0.08, 6);
  } });
}

/** vertical strip of banded stones */
export function banded(p: Part, path: Path, y0: number, y1: number, h = 0.52, m: Mat = CREAM): void {
  const n = Math.round((y1 - y0) / h);
  const s = (y1 - y0) / n;
  for (let i = 0; i < n; i++) wrap(p, path, [[-0.02, y0 + i * s], [0.02, y0 + i * s + 0.05], [0.06, y0 + i * s + 0.08], [0.06, y0 + (i + 1) * s - 0.08], [0.02, y0 + (i + 1) * s - 0.05], [-0.02, y0 + (i + 1) * s]], m);
}
/** thin sunk joints of dressed blocks over a wall */
export function ashlar(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[] = [], h = 0.52, len = 1.5, m: Mat = LINE): void {
  const n = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / n;
  p.detail(0.09, () => { for (let r = 0; r < n; r++) {
    const [a, b] = [y0 + r * s, y0 + (r + 1) * s];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of wins) if (b > o.lo && a < o.hi) runs = runs.flatMap(([u, v]): Pt2[] => [[u, Math.min(v, o.x - o.w / 2)], [Math.max(u, o.x + o.w / 2), v]]).filter(([u, v]) => v - u > 0.1);
    for (const [u, v] of runs) {
      if (r) p.flat(m, u, v, a - 0.017, a + 0.017, z + 0.006);
      const k = Math.max(0, Math.round((v - u) / len - (r % 2 ? 0.5 : 0)));
      for (let i = 0; i < k; i++) { const x = u + ((i + (r % 2 ? 1 : 0.5)) * (v - u)) / (k + (r % 2 ? 1 : 0)); if (v - x > 0.08) p.flat(m, x - 0.013, x + 0.013, a, b, z + 0.006); }
    }
  } });
}
/** thick roof slates */
export const SLATE = 'scale#8d9196';
export { box3, wrap };
