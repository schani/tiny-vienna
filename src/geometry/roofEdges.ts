import * as THREE from 'three';
import type { Pt2 } from '../types';
import { around, type Bend, stepsOf } from './corners';
import { type OutlineEdge, type RoofFace, RoofMaterial, type WallSpan } from './roofModel';

type V3 = [number, number, number];
/** four corners, anticlockwise as seen from outside */
export type Quad = (a: V3, b: V3, c: V3, d: V3, color: THREE.Color) => void;

const ZINC = new THREE.Color('#8d9596');
const VALLEY = new THREE.Color('#70787a');
const GUTTER = new THREE.Color('#7f8788');
/** inside of a gutter */
const CHANNEL = new THREE.Color('#666d6e');

/** cornice from the wall up: metres out as a share of its reach, height as a share of its own */
const PROFILE: Array<[number, number]> = [[0, 0], [0.1, 0.03], [0.13, 0.16], [0.22, 0.3], [0.3, 0.33], [0.68, 0.5], [0.72, 0.56], [0.86, 0.6], [0.96, 0.71], [1, 0.86], [0.985, 0.97], [0.95, 1]];
const FLAT_PROFILE: Array<[number, number]> = [[0.6, 0], [0.92, 0.03], [1, 0.12], [1, 0.88], [0.94, 0.99], [0.86, 1]];

export interface Eave {
  /** metres out of the wall, and height */
  reach: number;
  height: number;
  moulded: boolean;
  /** the roof drains over this edge */
  gutter: (edge: number, span: WallSpan) => boolean;
}

/** a number from 0 to 1 for the `k`-th piece of what begins at (x, z) */
const own = (x: number, z: number, k: number) => Math.abs(Math.sin(x * 12.9 + z * 78.2 + k * 37.7) * 43758.5) % 1;
/** length of a sheet of zinc */
const SHEET = 1.9;

/** shorter pieces of eaves have no cornice */
const SHORT = 0.2;
const lengthOf = (p: Pt2, q: Pt2) => Math.hypot(q[0] - p[0], q[1] - p[1]);
export const isLevel = (s: WallSpan, L: number) => Math.abs(s.yb - s.ya) < Math.max(0.04, 0.06 * (s.b - s.a) * L);

/** Level eaves have a cornice, and so have short slanting ones between two of them. */
function hasCornice(ring: Pt2[], outline: OutlineEdge[], e: number, s: WallSpan): boolean {
  const n = ring.length;
  const length = (i: number) => lengthOf(ring[i], ring[(i + 1) % n]);
  const level = (i: number, t: WallSpan | undefined) => !!t && !outline[i].party && t.ya >= 8 && isLevel(t, length(i)) && (t.b - t.a) * length(i) >= SHORT;
  if (level(e, s)) return true;
  const [before, after] = [(e + n - 1) % n, (e + 1) % n];
  return !outline[e].party && outline[e].spans.length === 1 && length(e) >= SHORT && length(e) < 4 && Math.min(s.ya, s.yb) >= 8 && level(before, outline[before].spans.at(-1)) && level(after, outline[after].spans[0]);
}

/** Cornice, ledge and gutter along the level eaves; ends without a neighbour are closed. */
export function addEaves(quad: Quad, fine: Quad, ring: Pt2[], outline: OutlineEdge[], skip: (edge: number) => boolean, wall: THREE.Color, eave: Eave, bends: Array<Bend | null> = []): void {
  const n = ring.length;
  const has = (e: number, s: WallSpan) => !skip(e) && hasCornice(ring, outline, e, s);
  const unit = (e: number): Pt2 => {
    const [p, q] = [ring[e], ring[(e + 1) % n]];
    const L = lengthOf(p, q) || 1;
    return [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  };
  const rim = wall.clone().multiplyScalar(1.05);
  const under = wall.clone().multiplyScalar(0.8);
  const steps = eave.moulded ? PROFILE : FLAT_PROFILE;
  for (let e = 0; e < n; e++) {
    const p = ring[e];
    const L = lengthOf(p, ring[(e + 1) % n]);
    const [dx, dz] = unit(e);
    for (const s of outline[e].spans) {
      if (!has(e, s)) continue;
      /** metres an end moves along the edge per metre outward, where the next front carries the cornice on; null: closed end */
      const turn = (first: boolean): number | null => {
        if (first ? s.a > 1e-4 : s.b < 1 - 1e-4) return null;
        const other = first ? (e + n - 1) % n : (e + 1) % n;
        const next = first ? outline[other].spans.at(-1) : outline[other].spans[0];
        if (!next || !has(other, next) || Math.abs((first ? next.yb : next.ya) - (first ? s.ya : s.yb)) > 0.15) return null;
        const [ox, oz] = unit(other);
        const [cross, dot] = first ? [ox * dz - oz * dx, ox * dx + oz * dz] : [dx * oz - dz * ox, dx * ox + dz * oz];
        const t = dot < -0.6 ? null : cross / (1 + dot);
        return t === null ? null : first ? -t : t;
      };
      const [t0, t1] = [turn(true), turn(false)];
      const at = (end: 0 | 1, out: number, y: number): V3 => {
        const bend = (end ? s.b > 0.9999 : s.a < 1e-4) ? bends[end ? (e + 1) % n : e] : null;
        const along = bend && (end ? t1 : t0) !== null ? (end ? L - bend.cut : bend.cut) : L * (end ? s.b : s.a) + ((end ? t1 : t0) ?? 0) * out;
        return [p[0] + dx * along + dz * out, y, p[1] + dz * along - dx * out];
      };
      const top = (end: 0 | 1) => (end ? s.yb : s.ya);
      const strip = (o0: number, y0: number, o1: number, y1: number, c: THREE.Color, to = quad) => to(at(0, o0, top(0) + y0), at(0, o1, top(0) + y1), at(1, o1, top(1) + y1), at(1, o0, top(1) + y0), c);
      for (let i = 0; i + 1 < steps.length; i++) {
        const [[o0, h0], [o1, h1]] = [steps[i], steps[i + 1]];
        strip(o0 * eave.reach, (h0 - 1) * eave.height, o1 * eave.reach, (h1 - 1) * eave.height, o1 - o0 > h1 - h0 ? under : rim);
      }
      const last = steps[steps.length - 1][0] * eave.reach;
      strip(last, 0, 0, 0.03, ZINC);
      const round = t1 !== null && s.b > 0.9999 ? bends[(e + 1) % n] : null;
      if (round) {
        // the same mouldings round the corner
        const count = stepsOf(round, round.r + eave.reach);
        const on = (k: number, out: number, y: number): V3 => {
          const [x, z] = around(round, k / count);
          return [round.c[0] + x * (round.r + out), s.yb + y, round.c[1] + z * (round.r + out)];
        };
        for (let k = 0; k < count; k++) {
          for (let i = 0; i + 1 < steps.length; i++) {
            const [[o0, h0], [o1, h1]] = [steps[i], steps[i + 1]];
            quad(on(k, o0 * eave.reach, (h0 - 1) * eave.height), on(k, o1 * eave.reach, (h1 - 1) * eave.height), on(k + 1, o1 * eave.reach, (h1 - 1) * eave.height), on(k + 1, o0 * eave.reach, (h0 - 1) * eave.height), o1 - o0 > h1 - h0 ? under : rim);
          }
          if (eave.gutter(e, s)) {
            const g = 0.085, m = eave.reach + g * 0.35;
            fine(on(k, m + g * 0.9, 0.05 - g), on(k, m + g, 0.05), on(k + 1, m + g, 0.05), on(k + 1, m + g * 0.9, 0.05 - g), GUTTER);
            fine(on(k, m + g, 0.05), on(k, m - g, 0.006), on(k + 1, m - g, 0.006), on(k + 1, m + g, 0.05), CHANNEL);
          }
          quad(on(k, last, 0), on(k, -round.r * 0.9, 0.03), on(k + 1, -round.r * 0.9, 0.03), on(k + 1, last, 0), ZINC);
        }
      }
      const closed = ([[0, t0], [1, t1]] as Array<[0 | 1, number | null]>).filter(([, t]) => t === null).map(([end]) => end);
      for (const end of closed) {
        const tip = at(end, 0, top(end));
        for (let i = 0; i + 1 < steps.length; i++) {
          const [a, b] = [steps[i], steps[i + 1]].map(([o, h]) => at(end, o * eave.reach, top(end) + (h - 1) * eave.height));
          const back = at(end, 0, top(end) + (steps[i][1] - 1) * eave.height);
          if (end) quad(back, a, b, tip, rim);
          else quad(back, tip, b, a, rim);
        }
      }
      if (!eave.gutter(e, s)) continue;
      const r = 0.085;
      const mid = eave.reach + r * 0.35;
      strip(mid + r * 0.9, 0.05 - r, mid + r, 0.05, GUTTER, fine);
      strip(mid + r, 0.05, mid - r, 0.006, CHANNEL, fine);
    }
  }
}

/** Sheet-metal capping where a roof ends at a gable or fire wall: hides the joint of wall and covering. */
export function addVerges(quad: Quad, ring: Pt2[], outline: OutlineEdge[], skip: (edge: number) => boolean, color: THREE.Color, seed: number): void {
  const n = ring.length;
  const [out, lift, drop, inward] = [0.05, 0.035 + (seed % 7) * 0.003, 0.03, 0.14];
  for (let e = 0; e < n; e++) {
    if (skip(e)) continue;
    const [p, q] = [ring[e], ring[(e + 1) % n]];
    const L = lengthOf(p, q);
    const [dx, dz] = [(q[0] - p[0]) / (L || 1), (q[1] - p[1]) / (L || 1)];
    for (const s of outline[e].spans) {
      if ((s.b - s.a) * L < 0.35 || Math.max(s.ya, s.yb) < 3) continue;
      if (hasCornice(ring, outline, e, s)) continue;
      const at = (t: number, o: number, y: number): V3 => [p[0] + dx * L * t + dz * o, y, p[1] + dz * L * t - dx * o];
      // sheet by sheet, none quite in line with the last
      const count = Math.max(1, Math.round(((s.b - s.a) * L) / SHEET));
      for (let k = 0; k < count; k++) {
        const [t0, t1] = [s.a + ((s.b - s.a) * k) / count, s.a + ((s.b - s.a) * (k + 1)) / count];
        const [y0, y1] = [s.ya + ((s.yb - s.ya) * k) / count, s.ya + ((s.yb - s.ya) * (k + 1)) / count];
        const [aside, bent, up, tone] = [0, 0.2, 0.4, 0.6].map((d) => own(p[0] + s.a, p[1], k + d) - 0.5);
        const [o0, o1, u] = [aside * 0.045, aside * 0.045 + bent * 0.05, up * 0.022];
        quad(at(t0, out + o0, y0 - drop + u), at(t0, -inward + o0, y0 + lift + u), at(t1, -inward + o1, y1 + lift + u), at(t1, out + o1, y1 - drop + u), color.clone().multiplyScalar(1 + tone * 0.14));
      }
    }
  }
}

export interface Ridge {
  p: V3;
  q: V3;
  /** the two slopes */
  f: RoofFace;
  g: RoofFace;
  /** a joint lies within one plane */
  kind: 'ridge' | 'valley' | 'joint';
}

/** Edges where two faces meet, whole or in part. */
export function findRidges(faces: RoofFace[]): Ridge[] {
  const out: Ridge[] = [];
  const edges = faces.flatMap((f) => f.rings.flatMap((ring) => ring.map((p, i) => ({ f, ring, p, q: ring[(i + 1) % ring.length], L: lengthOf(p, ring[(i + 1) % ring.length]) }))).filter((e) => e.L > 0.3));
  edges.forEach(({ f, ring, p, q, L }, i) => {
    const [dx, dz] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    const along = (r: Pt2) => (r[0] - p[0]) * dx + (r[1] - p[1]) * dz;
    const off = (r: Pt2) => Math.abs((r[1] - p[1]) * dx - (r[0] - p[0]) * dz);
    let inside = 0;
    for (let j = i + 1; j < edges.length; j++) {
      const { f: g, p: r, q: s } = edges[j];
      if (g === f || off(r) > 0.12 || off(s) > 0.12) continue;
      const [a, b] = [Math.max(0, Math.min(along(r), along(s))), Math.min(L, Math.max(along(r), along(s)))];
      if (b - a < 0.4) continue;
      const at = (t: number): Pt2 => [p[0] + dx * t, p[1] + dz * t];
      const [u, v] = [at(a), at(b)];
      if (Math.abs(f.y(...u) - g.y(...u)) > 0.2 || Math.abs(f.y(...v) - g.y(...v)) > 0.2) continue;
      const rise = (h: RoofFace) => h.gz * dx - h.gx * dz;
      const m = at(L / 2);
      inside ||= inRing(m[0] - dz * 0.05, m[1] + dx * 0.05, ring) ? 1 : -1;
      const fold = (rise(f) - rise(g)) * inside;
      const kind = Math.abs(fold) < 0.12 || Math.max(f.pitch, g.pitch) < 0.14 ? 'joint' : fold > 0 ? 'valley' : 'ridge';
      const y = (r: Pt2) => Math.max(f.y(...r), g.y(...r));
      out.push({ p: [u[0], y(u), u[1]], q: [v[0], y(v), v[1]], f, g, kind });
    }
  });
  return out;
}

function inRing(x: number, z: number, ring: Pt2[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[xi, zi], [xj, zj]] = [ring[i], ring[j]];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

/** `painted`: colour of the ridges, where it is not that of the roof. Ridge and hip tiles, or folded sheet; sheet metal in the valleys; a seam over joints */
export function addRidges(quad: Quad, ridges: Ridge[], painted?: THREE.Color): void {
  for (const { p, q, f, g, kind } of ridges) {
    const valley = kind === 'valley';
    const tiled = kind === 'ridge' && [f, g].some((h) => h.material === RoofMaterial.RedTile || h.material === RoofMaterial.BrownTile);
    const L = Math.hypot(q[0] - p[0], q[2] - p[2]);
    const [nx, nz] = [-(q[2] - p[2]) / L, (q[0] - p[0]) / L];
    const [half, lift] = tiled ? [0.13, 0.075] : valley ? [0.14, 0.03] : kind === 'joint' ? [0.06, 0.012] : [0.09, 0.045];
    const fIsLeft = f.gx * nx + f.gz * nz < g.gx * nx + g.gz * nz;
    const [left, right] = fIsLeft !== valley ? [f, g] : [g, f];
    const color = painted && kind === 'ridge' ? painted : valley ? VALLEY : (tiled ? (f.material <= RoofMaterial.BrownTile ? f : g) : f).color.clone().multiplyScalar(tiled ? 0.94 : 0.92);
    const shape = kind === 'joint' ? [[-1, 1], [1, 1]] : [[-1, valley ? 1 : tiled ? -0.1 : 0.1], [0, 1], [1, valley ? 1 : tiled ? -0.1 : 0.1]];
    const at = (end: V3, [o, h]: number[]): V3 => {
      const face = o > 0 ? left : right;
      const rise = face.gx * nx + face.gz * nz;
      const out = (o * half) / Math.hypot(1, rise);
      return [end[0] + nx * out, end[1] + rise * out + h * lift, end[2] + nz * out];
    };
    const strip = (a: V3, b: V3, c: THREE.Color) => {
      for (let i = 0; i + 1 < shape.length; i++) quad(at(a, shape[i]), at(a, shape[i + 1]), at(b, shape[i + 1]), at(b, shape[i]), c);
    };
    // ridge tiles bedded in mortar one by one, each over the end of the next, or sheets of zinc
    const n = Math.max(1, Math.round(L / (tiled ? 0.44 : SHEET)));
    const odd = (k: number) => own(p[0], p[2], k);
    const on = (t: number, aside: number, up: number): V3 => [p[0] + (q[0] - p[0]) * t + nx * aside, p[1] + (q[1] - p[1]) * t + up, p[2] + (q[2] - p[2]) * t + nz * aside];
    for (let k = 0; k < n; k++) {
      const aside = (odd(k) - 0.5) * (kind === 'joint' ? 0 : 0.05);
      const up = tiled ? (odd(k + 0.3) - 0.5) * 0.035 : odd(k + 0.3) * 0.012;
      const tone = tiled ? 0.86 + 0.26 * odd(k + 0.6) : 0.94 + 0.12 * odd(k + 0.6);
      strip(on(k / n, aside, up + (tiled ? 0.022 : 0)), on(Math.min(1, (k + (tiled ? 1.12 : 1)) / n), aside + (odd(k + 0.8) - 0.5) * 0.03, up - (tiled ? 0.008 : 0)), color.clone().multiplyScalar(tone));
    }
  }
}

/** Snow guard: a rail along the lower edge of a slope, with gaps where something stands in its way. */
export function addSnowGuard(quad: Quad, p: Pt2, q: Pt2, s: WallSpan, f: RoofFace, inTheWay: Array<{ x: number; z: number; r: number }>): void {
  const L = lengthOf(p, q);
  const [dx, dz] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
  const up = 0.75 / Math.hypot(1, f.pitch);
  const at = (t: number, inset: number, lift: number): V3 => {
    const [x, z] = [p[0] + dx * t - dz * inset, p[1] + dz * t + dx * inset];
    return [x, f.y(x, z) + lift, z];
  };
  const gaps = inTheWay
    .map(({ x, z, r }) => ({ along: (x - p[0]) * dx + (z - p[1]) * dz, off: Math.abs((z - p[1]) * dx - (x - p[0]) * dz - up), r }))
    .filter(({ off, r }) => off < r)
    .sort((a, b) => a.along - a.r - b.along + b.r);
  let from = s.a * L + 0.35;
  for (const { along, r } of [...gaps, { along: s.b * L - 0.35, r: 0 }]) {
    const [a, b] = [from, Math.min(along - r, s.b * L - 0.35)];
    from = Math.max(from, along + r);
    if (b - a < 1) continue;
    quad(at(a, up, 0.1), at(a, up + 0.035, 0.14), at(b, up + 0.035, 0.14), at(b, up, 0.1), GUTTER);
  }
}
