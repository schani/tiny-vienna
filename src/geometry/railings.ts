import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { setShapes } from '../render/detail';
import runs from '../railings.json';
import { joined } from './joined';
import { CLOSE, instancedM, Kit, still } from './kit';

/**
 * Railings of Heldenplatz, Burggarten and Volksgarten with their gates (lines and sources: scripts/build_railings.py).
 * The same castings of 1865 stand in wine red and gold along Heldenplatz and in black round the gardens: wall, short balusters, a frieze of
 * rings between lilies, bars with lilies in two heights. Measured on heldenplatz/furn-9.jpg and Commons "Wien 01 Volksgarten Einfriedung b, d".
 */

type P2 = [number, number];
type Gate = [x: number, z: number, yaw: number, width: number, kind: string];
export interface Run { style: string; pts: P2[]; gates: Gate[] }
export const RUNS = runs as unknown as Run[];
function gardenSide(x: number, z: number, yaw: number, kind: string): number {
  // the leaves stand open towards the garden
  const [gx, gz] = [[-600, -200], [-310, 190], ...(kind === 'crowns' ? [[-480, 40]] : [])].sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z))[0];
  return Math.sign((gx - x) * Math.cos(yaw) - (gz - z) * Math.sin(yaw));
}

const leafYaw = (s: number, shut: boolean, inward: number) =>
  s > 0 ? (shut ? Math.PI : inward * (Math.PI - 1.45)) : shut ? 0 : inward * 1.45;

/** Hinge and free edge of each leaf, in the same position as the ironwork. */
export function gateLeaves([x, z, yaw, w, kind]: Gate): P2[][] {
  if (kind === 'raab') return [];
  const inward = gardenSide(x, z, yaw, kind);
  return [-1, 1].map((s) => {
    const h = s * (w / 2 - 0.02), a = yaw + leafYaw(s, kind === 'shut', inward);
    const u = x + Math.sin(yaw) * h, v = z + Math.cos(yaw) * h;
    return [[u, v], [u + Math.sin(a) * (w / 2 - 0.04), v + Math.cos(a) * (w / 2 - 0.04)]];
  });
}

/** is a railing open here? gates that are kept shut are not */
export const passable = (r: Run, x: number, z: number, less = 0): boolean => r.gates.some(([gx, gz, , w, kind]) => kind !== 'shut' && kind !== 'raab' && Math.hypot(x - gx, z - gz) < w / 2 - less);

const STEP = 0.157, BARS = 18, BAY = STEP * BARS;
/** heights: top of the wall, the three rails, tips of the lilies */
const WALL = 1.0, FOOT = 1.27, MID = 2.15, TOP = 3.62, FRIEZE = 1.72;
const GILT = '#c79a3e', WINE = '#4d1a2a', BLACK = '#26282b', PLASTER = '#d3c9b5', STONE = '#cbc1ae';

interface Paint { iron: string; gold: string }
const paints: Record<string, Paint> = { gilt: { iron: WINE, gold: GILT }, iron: { iron: BLACK, gold: BLACK }, low: { iron: BLACK, gold: BLACK } };

/** the side leaf of a lily: outer edge (across, up) and inner edge (across, up) from its root to the tip of its roll */
const CURL = [[0.006, 0.04, 0.02, 0.036], [0.026, 0.086, 0.03, 0.066], [0.05, 0.094, 0.045, 0.074], [0.067, 0.074, 0.052, 0.066], [0.063, 0.048, 0.05, 0.056], [0.042, 0.046, 0.046, 0.058]];

/** Triangles with a colour at each corner. x across the railing, y up, z along it. */
class Cast {
  private readonly p: number[] = [];
  private readonly n: number[] = [];
  private readonly c: number[] = [];
  private readonly tint = new Map<string, THREE.Color>();
  private rgb(s: string): THREE.Color {
    let c = this.tint.get(s);
    if (!c) this.tint.set(s, (c = new THREE.Color(s)));
    return c;
  }
  tri(a: number[], b: number[], c: number[], ca: string, cb = ca, cc = ca, na?: number[], nb = na, nc = na): void {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    let f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...f);
    if (l < 1e-10) return;
    f = f.map((x) => x / l);
    this.p.push(...a, ...b, ...c);
    this.n.push(...(na ?? f), ...(nb ?? f), ...(nc ?? f));
    for (const s of [ca, cb, cc]) { const k = this.rgb(s); this.c.push(k.r, k.g, k.b); }
  }
  quad(a: number[], b: number[], c: number[], d: number[], ca: string, cb = ca, cc = cb, cd = ca): void {
    this.tri(a, b, c, ca, cb, cc);
    this.tri(a, c, d, ca, cc, cd);
  }
  /** box without its ends along z, unless asked for */
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, ends = true, lids = true): void {
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], c);
    this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], c);
    if (lids) {
      this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], c);
      this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], c);
    }
    if (ends) {
      this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], c);
      this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], c);
    }
  }
  /** profile [radius, height, colour] turned about an upright axis at z */
  turn(z: number, prof: Array<[number, number, string]>, n: number, x = 0, twist = 0): void {
    const at = (r: number, y: number, i: number) => { const a = twist + (i / n) * 2 * Math.PI; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
    for (let k = 0; k + 1 < prof.length; k++) {
      const [r0, y0, c0] = prof[k], [r1, y1, c1] = prof[k + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1;
      for (let i = 0; i < n; i++) {
        const nor = (j: number) => { const a = twist + (j / n) * 2 * Math.PI; return [(Math.sin(a) * (y1 - y0)) / l, (r0 - r1) / l, (Math.cos(a) * (y1 - y0)) / l]; };
        const [a, b, c, d] = [at(r0, y0, i), at(r0, y0, i + 1), at(r1, y1, i + 1), at(r1, y1, i)];
        if (r0 > 1e-4) this.tri(a, b, c, c0, c0, c1, nor(i), nor(i + 1), nor(i + 1));
        if (r1 > 1e-4) this.tri(a, c, d, c0, c1, c1, nor(i), nor(i + 1), nor(i));
      }
    }
  }
  /** cast lily: a spear with a ridge, a curled leaf on either side, a band. Foot at y, `h` high (down when negative) */
  lily(z: number, y: number, h: number, ridge: string, edge: string, few = false): void {
    const s = h / 0.2, k = Math.abs(s), up = Math.sign(h);
    const spear: P2[] = few ? [[0.04, 0], [0.05, 0.05], [0, 0.2]] : [[0.012, 0], [0.016, 0.07], [0.03, 0.115], [0, 0.2]];
    for (const side of [1, -1]) for (const face of [1, -1]) {
      const [front, away] = [face * 0.018 * k, face * 0.003];
      for (let i = 0; i + 1 < spear.length; i++) {
        const [w0, v0] = spear[i], [w1, v1] = spear[i + 1];
        const a = [front, y + v0 * s, z], b = [away, y + v0 * s, z + side * w0 * k], c = [away, y + v1 * s, z + side * w1 * k], d = [v1 === 0.2 ? 0 : front, y + v1 * s, z];
        if (side * face * up > 0) this.quad(d, c, b, a, ridge, edge, edge, ridge);
        else this.quad(a, b, c, d, ridge, edge, edge, ridge);
      }
      if (few) continue;
      // the leaf rises, bends over and rolls in; thick at its back, thin inside
      for (let i = 0; i + 1 < CURL.length; i++) {
        const [o0, u0, q0, r0] = CURL[i], [o1, u1, q1, r1] = CURL[i + 1];
        const a = [face * 0.013 * k, y + u0 * s, z + side * o0 * k], b = [face * 0.005 * k, y + r0 * s, z + side * q0 * k], c = [face * 0.005 * k, y + r1 * s, z + side * q1 * k], d = [face * 0.013 * k, y + u1 * s, z + side * o1 * k];
        if (side * face * up > 0) this.quad(a, b, c, d, ridge, edge, edge, ridge);
        else this.quad(d, c, b, a, ridge, edge, edge, ridge);
      }
    }
    if (!few) this.box(-0.018 * k, 0.018 * k, Math.min(y + 0.028 * s, y + 0.042 * s), Math.max(y + 0.028 * s, y + 0.042 * s), z - 0.026 * k, z + 0.026 * k, ridge);
  }
  /** ring across the railing with a raised rim */
  ring(z: number, y: number, r: number, w: number, c: string, rim: string, n: number): void {
    const at = (q: number, x: number, i: number) => { const a = (i / n) * 2 * Math.PI; return [x, y + Math.sin(a) * q, z + Math.cos(a) * q]; };
    for (let i = 0; i < n; i++) {
      for (const f of [1, -1]) {
        const o = [at(r + w, f * 0.008, i), at(r + w, f * 0.008, i + 1), at(r, f * 0.02, i + 1), at(r, f * 0.02, i)];
        if (f > 0) this.quad(o[3], o[2], o[1], o[0], rim, rim, c, c); else this.quad(o[0], o[1], o[2], o[3], c, c, rim, rim);
      }
      this.quad(at(r, -0.02, i), at(r, -0.02, i + 1), at(r, 0.02, i + 1), at(r, 0.02, i), rim);
    }
  }
  /** the two faces of such a ring only */
  disc(z: number, y: number, r: number, w: number, c: string, rim: string, n: number): void {
    const at = (q: number, x: number, i: number) => { const a = (i / n) * 2 * Math.PI; return [x, y + Math.sin(a) * q, z + Math.cos(a) * q]; };
    for (let i = 0; i < n; i++) for (const f of [1, -1]) {
      const o = [at(r + w, f * 0.008, i), at(r + w, f * 0.008, i + 1), at(r, f * 0.02, i + 1), at(r, f * 0.02, i)];
      if (f > 0) this.quad(o[3], o[2], o[1], o[0], rim, rim, c, c); else this.quad(o[0], o[1], o[2], o[3], c, c, rim, rim);
    }
  }
  shape(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeBoundingSphere();
    return g;
  }
}

/** rail along z with a little ledge above and below */
function rail(q: Cast, y: number, z0: number, z1: number, { iron, gold }: Paint, h = 0.05, few = false): void {
  if (few) return q.box(-0.03, 0.03, y - h / 2, y + h / 2, z0, z1, iron, false);
  q.box(-0.026, 0.026, y - h / 2, y + h / 2, z0, z1, iron, false, false);
  q.box(-0.036, 0.036, y + h / 2, y + h / 2 + 0.014, z0, z1, gold, false);
  q.box(-0.036, 0.036, y - h / 2 - 0.014, y - h / 2, z0, z1, gold, false);
}

/** lilies on the upper rail, by turns tall and short */
function crest(q: Cast, y: number, z: number, i: number, { iron, gold }: Paint): void {
  const stem = i % 2 ? 0.05 : 0.15;
  q.turn(z, [[0.013, y, iron], [0.013, y + stem - 0.03, iron], [0.024, y + stem - 0.015, gold], [0.012, y + stem, gold]], 5);
  q.lily(z, y + stem, 0.21, gold, i % 2 ? gold : iron);
}

/** one bay between two posts */
function bay(paint: Paint): THREE.BufferGeometry {
  const q = new Cast(), { iron, gold } = paint, e = BAY / 2;
  rail(q, FOOT, -e, e, paint);
  rail(q, MID, -e, e, paint);
  rail(q, TOP, -e, e, paint, 0.036);
  for (let i = 0; i < BARS; i++) {
    const z = -e + (i + 0.5) * STEP, half = z + STEP / 2;
    // balusters on the wall
    q.turn(z, [[0.034, WALL, iron], [0.03, WALL + 0.05, iron], [0.019, WALL + 0.07, gold], [0.026, FOOT - 0.07, iron], [0.036, FOOT - 0.04, gold]], 4, 0, Math.PI / 4);
    // bars of the frieze, cut in two by the ring
    for (const [a, b] of [[FOOT + 0.04, FRIEZE - 0.058], [FRIEZE + 0.058, MID - 0.04]]) q.box(-0.014, 0.014, a, b, z - 0.014, z + 0.014, iron, true, false);
    q.box(-0.02, 0.02, FOOT + 0.035, FOOT + 0.075, z - 0.022, z + 0.022, iron);
    q.box(-0.02, 0.02, MID - 0.1, MID - 0.06, z - 0.022, z + 0.022, gold);
    q.ring(z, FRIEZE, 0.043, 0.02, iron, gold, 10);
    // round bars above
    q.turn(z, [[0.0135, MID, iron], [0.0135, TOP, iron]], 5);
    crest(q, TOP + 0.02, z, i, paint);
    if (i === BARS - 1) continue;
    // between the bars: lilies out of the frieze, buds on the lower rail, lilies on the middle one, drops below both
    q.box(-0.009, 0.009, FRIEZE - 0.014, FRIEZE + 0.014, z + 0.055, z + STEP - 0.055, iron, false);
    q.lily(half, FRIEZE + 0.012, 0.165, gold, iron);
    q.lily(half, FRIEZE - 0.012, -0.165, gold, iron);
    q.lily(half, MID + 0.03, 0.235, gold, iron);
    q.turn(half, [[0.016, FOOT + 0.03, iron], [0.014, FOOT + 0.05, gold], [0.031, FOOT + 0.075, gold], [0.024, FOOT + 0.11, gold], [0, FOOT + 0.17, gold]], 5);
    for (const y of [FOOT, MID]) q.turn(half, [[0, y - 0.11, gold], [0.022, y - 0.065, gold], [0.03, y - 0.04, iron]], 4);
  }
  return joined(q.shape());
}

/** the same from afar */
function bayFar(paint: Paint): THREE.BufferGeometry {
  const q = new Cast(), { iron, gold } = paint, e = BAY / 2;
  for (const y of [FOOT, MID, TOP]) rail(q, y, -e, e, { iron: gold === iron ? iron : '#7d4a2c', gold }, 0.07, true);
  q.box(-0.012, 0.012, FRIEZE - 0.05, FRIEZE + 0.05, -e, e, gold === iron ? iron : '#8a5a30', false);
  for (let i = 0; i < BARS; i++) {
    const z = -e + (i + 0.5) * STEP;
    q.turn(z, [[0.016, WALL, iron], [0.016, TOP, iron]], 3);
    q.lily(z, TOP + (i % 2 ? 0.06 : 0.16), 0.21, gold, gold, true);
  }
  return joined(q.shape());
}

/** the same for who stands some way off: every ornament still in its place, of a few triangles each */
function bayWalk(paint: Paint): THREE.BufferGeometry {
  const q = new Cast(), { iron, gold } = paint, e = BAY / 2;
  for (const [y, h] of [[FOOT, 0.05], [MID, 0.05], [TOP, 0.036]]) rail(q, y, -e, e, paint, h);
  for (let i = 0; i < BARS; i++) {
    const z = -e + (i + 0.5) * STEP, half = z + STEP / 2, stem = i % 2 ? 0.05 : 0.15;
    q.turn(z, [[0.026, WALL, iron], [0.026, FOOT, iron]], 3);
    for (const [a, b] of [[FOOT, FRIEZE - 0.058], [FRIEZE + 0.058, MID]]) q.box(-0.014, 0.014, a, b, z - 0.014, z + 0.014, iron, true, false);
    q.turn(z, [[0.0135, MID, iron], [0.0135, TOP + stem, iron]], 3);
    q.disc(z, FRIEZE, 0.043, 0.02, iron, gold, 6);
    q.lily(z, TOP + 0.02 + stem, 0.21, gold, i % 2 ? gold : iron, true);
    if (i === BARS - 1) continue;
    for (const [y, h] of [[FRIEZE + 0.012, 0.165], [FRIEZE - 0.012, -0.165], [MID + 0.03, 0.235]]) q.lily(half, y, h, gold, iron, true);
    q.turn(half, [[0, FOOT + 0.03, gold], [0.028, FOOT + 0.08, gold], [0, FOOT + 0.17, gold]], 3);
    for (const y of [FOOT, MID]) q.turn(half, [[0, y - 0.11, gold], [0.028, y - 0.04, gold]], 3);
  }
  return joined(q.shape());
}

/** plain bars with points on the low wall */
function low(few: boolean): THREE.BufferGeometry {
  const q = new Cast(), e = BAY / 2, p = paints.low, top = 2.32;
  for (const y of [WALL + 0.16, top]) q.box(-0.02, 0.02, y - 0.02, y + 0.02, -e, e, p.iron, false);
  for (let i = 0; i < BARS; i++) {
    const z = -e + (i + 0.5) * STEP;
    q.turn(z, few ? [[0.013, WALL, p.iron], [0, top + 0.2, p.iron]] : [[0.011, WALL, p.iron], [0.011, top + 0.06, p.iron], [0.022, top + 0.085, p.iron], [0, top + 0.2, p.iron]], few ? 3 : 6);
  }
  return joined(q.shape());
}

/** wall of a bay with base and coping, a pier under the post at its beginning */
function wall(deep: number): THREE.BufferGeometry {
  const q = new Cast(), e = BAY / 2, h = deep / 2;
  // half profile from the ground to the top: soft edges
  const prof: P2[] = [[h + 0.03, -0.4], [h + 0.03, 0.1], [h + 0.02, 0.125], [h, 0.135], [h, 0.86], [h + 0.02, 0.875], [h + 0.03, 0.9], [h + 0.045, 0.91], [h + 0.05, 0.925], [h + 0.05, 0.955], [h + 0.04, 0.97], [0.06, WALL], [0, WALL]];
  const sweep = (out: number, z0: number, z1: number, ends: boolean) => {
    for (const f of [1, -1]) for (let i = 0; i + 1 < prof.length; i++) {
      const [x0, y0] = prof[i], [x1, y1] = prof[i + 1], a = [f * (x0 + (x0 && out)), y0, f > 0 ? z1 : z0], b = [a[0], y0, f > 0 ? z0 : z1], d = [f * (x1 + (x1 && out)), y1, a[2]], c = [d[0], y1, b[2]];
      q.quad(a, b, c, d, i < 2 ? '#a99f8d' : PLASTER);
      if (ends) for (const [z, s] of [[z0, -1], [z1, 1]] as const) {
        const [m, n] = [[0, y0, z], [0, y1, z]];
        const p = [a[0], y0, z], r = [d[0], y1, z];
        if (f * s > 0) q.quad(m, p, r, n, PLASTER); else q.quad(n, r, p, m, PLASTER);
      }
    }
  };
  sweep(0, -e, e, false);
  sweep(0.035, -e - 0.24, -e + 0.24, true);
  return joined(q.shape());
}

/** post between two bays: square foot, lower shaft up to the middle rail, slender shaft, urn */
function post(p: Paint, lamp: boolean): THREE.BufferGeometry {
  const q = new Cast(), { iron: a, gold: b } = p, top = lamp ? 4.2 : 3.9;
  q.box(-0.1, 0.1, WALL - 0.01, WALL + 0.06, -0.1, 0.1, a);
  q.turn(0, [[0.115, WALL + 0.06, a], [0.075, WALL + 0.12, a], [0.07, WALL + 0.16, b], [0.076, WALL + 0.18, b], [0.056, FOOT - 0.03, a], [0.056, FOOT + 0.05, a], [0.066, FOOT + 0.07, b], [0.05, FOOT + 0.09, a], [0.05, MID - 0.09, a], [0.064, MID - 0.05, a], [0.07, MID + 0.03, a], [0.058, MID + 0.06, b], [0.064, MID + 0.16, b], [0.045, MID + 0.27, b], [0.034, MID + 0.3, b], [0.032, TOP - 0.25, b], [0.048, TOP - 0.2, b], [0.036, TOP - 0.15, b], [0.034, TOP, a], [0.034, top - 0.2, b], [0.058, top - 0.12, b], [0.064, top - 0.03, b], [0.03, top, a]], 12);
  if (!lamp) q.turn(0, [[0.03, top, a], [0.02, top + 0.03, b], [0.044, top + 0.075, b], [0.02, top + 0.12, b], [0.03, top + 0.15, b], [0, top + 0.27, b]], 8);
  else {
    // six-sided lantern: saucer, ribs, roof, little crown
    q.turn(0, [[0.03, top, a], [0.12, top + 0.03, b], [0.13, top + 0.06, b]], 6);
    for (let i = 0; i < 6; i++) {
      const s = Math.sin((i * Math.PI) / 3), c = Math.cos((i * Math.PI) / 3), w = 0.011;
      const f = [s * 0.125, top + 0.05, c * 0.125], g = [s * 0.21, top + 0.5, c * 0.21];
      q.quad([f[0] - c * w, f[1], f[2] + s * w], [f[0] + c * w, f[1], f[2] - s * w], [g[0] + c * w, g[1], g[2] - s * w], [g[0] - c * w, g[1], g[2] + s * w], a);
      q.quad([f[0] + c * w, f[1], f[2] - s * w], [f[0] - c * w, f[1], f[2] + s * w], [g[0] - c * w, g[1], g[2] + s * w], [g[0] + c * w, g[1], g[2] - s * w], a);
      q.lily((c * 0.225), top + 0.52, 0.07, b, b, true);
    }
    q.turn(0, [[0.2, top + 0.49, a], [0.235, top + 0.5, b], [0.235, top + 0.53, b], [0.19, top + 0.6, a], [0.1, top + 0.68, a], [0.055, top + 0.7, b], [0.06, top + 0.75, b], [0.075, top + 0.8, b], [0.03, top + 0.86, b], [0, top + 0.95, b]], 6);
  }
  return joined(q.shape());
}

const lanternGlass = () => new THREE.CylinderGeometry(0.195, 0.115, 0.44, 6).translate(0, 4.2 + 0.275, 0);

/** Leaf of a gate, hinged at z 0 and `w` wide: a plate at its foot, frieze, bars, a frame. */
function leaf(q: Cast, w: number, high: number, p: Paint): void {
  const { iron } = p, foot = 0.08, plate = Math.min(0.62, high * 0.24);
  for (const z of [0.03, w - 0.03]) q.box(-0.025, 0.025, foot, high, z - 0.025, z + 0.025, iron);
  for (const y of [foot + 0.03, plate + foot, high * 0.42, high * 0.52, high - 0.03]) q.box(-0.02, 0.02, y - 0.022, y + 0.022, 0.03, w - 0.03, iron, false);
  q.box(-0.006, 0.006, foot + 0.03, plate + foot, 0.03, w - 0.03, iron, false);
  const n = Math.max(3, Math.round((w - 0.06) / 0.14)), s = (w - 0.06) / n;
  for (let i = 1; i < n; i++) q.turn(0.03 + i * s, [[0.011, plate + foot, iron], [0.011, high - 0.03, iron]], 6);
  for (let i = 0; i < n; i++) q.ring(0.03 + (i + 0.5) * s, high * 0.47, s * 0.3, 0.014, iron, p.gold, 12);
}

/** Pier of cut stone with base and capital; `courses`: joints between its blocks. */
function pier(k: Kit, z: number, w: number, high: number, courses: number, end: 'cap' | 'urn' | 'plain'): void {
  k.pad(w + 0.12, 0.5, w + 0.12, 0.03, STONE, 0, 0.05, z).pad(w + 0.07, 0.14, w + 0.07, 0.03, STONE, 0, 0.34, z);
  const from = 0.4, to = high - 0.3, h = (to - from) / courses;
  for (let i = 0; i < courses; i++) k.pad(w, h - 0.02, w, 0.025, i % 3 ? STONE : '#c3b8a4', 0, from + (i + 0.5) * h, z);
  k.box(w - 0.04, to - from, w - 0.04, '#aa9f8c', 0, (from + to) / 2, z);
  k.pad(w + 0.08, 0.08, w + 0.08, 0.025, STONE, 0, high - 0.27, z).pad(w + 0.16, 0.09, w + 0.16, 0.03, STONE, 0, high - 0.17, z).pad(w + 0.26, 0.1, w + 0.26, 0.03, STONE, 0, high - 0.07, z).pad(w + 0.06, 0.08, w + 0.06, 0.03, STONE, 0, high, z);
  if (end === 'plain') return;
  if (end === 'urn') {
    k.pad(0.42, 0.16, 0.42, 0.03, STONE, 0, high + 0.1, z);
    k.turn([[0.12, high + 0.17], [0.09, high + 0.24], [0.21, high + 0.36], [0.24, high + 0.5], [0.2, high + 0.58], [0.23, high + 0.62], [0.16, high + 0.68], [0.09, high + 0.76], [0.1, high + 0.8], [0.03, high + 0.9], [0.001, high + 0.94]], STONE, 0, 0, z);
    // scrolls under the capital
    for (const f of [1, -1]) for (const t of [-0.17, 0.17]) k.cyl(0.085, 0.085, 0.1, STONE, f * (w / 2 + 0.03), high - 0.42, z + t, 0, Math.PI / 2);
  }
}

/** Portal of the monument to Julius Raab, Clemens Holzmeister and Toni Schneider-Manzell, 1967 (Commons "Wien 01 Julius-Raab-Denkmal a", "… Detail I"). x > 0: the Ring. */
function raab(k: Kit): THREE.BufferGeometry {
  const pale = '#c9c5bc', grey = '#77787a';
  for (const s of [1, -1]) {
    // each side: a slab across and one along, with a dark band at the height of the eyes
    for (const [w, d, x, z, h] of [[0.62, 1.0, 0.36, 2.0, 4.5], [0.5, 0.5, -0.18, 1.5, 4.35]] as const) {
      k.pad(w, 1.42, d, 0.02, pale, x, 0.71 - 0.1, s * z).pad(w + 0.004, 0.7, d + 0.004, 0.02, grey, x, 1.68, s * z).pad(w, h - 2.04, d, 0.02, pale, x, (h + 2.04) / 2, s * z);
    }
    k.print(s > 0 ? 'raabLeft' : 'raabRight', 0.86, 0.6, 0.675, 1.68, s * 2.0, Math.PI / 2);
  }
  k.pad(1.5, 0.3, 3.2, 0.02, '#bdb8ae', 0.35, 0.1, 0).pad(1.0, 0.3, 2.5, 0.02, '#bdb8ae', 0.1, 0.38, 0);
  // bronze plate full of holes, like cut paper
  const [y0, y1, half] = [0.56, 4.22, 1.22], plate = new THREE.Shape([[-half, y0], [half, y0], [half, y1], [-half, y1]].map(([a, b]) => new THREE.Vector2(a, b)));
  const rows: Array<[number, number, number]> = [[0.72, 1.06, 8], [1.18, 1.66, 9], [1.74, 1.98, 9], [2.08, 2.3, 8], [2.38, 2.98, 8], [3.06, 3.62, 9], [3.76, 4.0, 8]];
  const wob = (i: number, j: number) => { const v = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453; return v - Math.floor(v); };
  rows.forEach(([a, b, n], r) => {
    const s = (2 * half - 0.16) / n;
    for (let i = 0; i < n; i++) {
      const c = -half + 0.08 + (i + 0.5) * s, w = s * (0.22 + 0.13 * wob(i, r)), lo = a + 0.1 * wob(i + 9, r), hi = b - 0.1 * wob(i + 23, r), t = 0.03 * (wob(i, r + 5) - 0.5);
      if (Math.abs(c + 0.1) < 0.5 && hi > 2.12 && lo < 2.86) continue;
      const m = Math.min(w, (hi - lo) / 2) * 0.7, hole = new THREE.Path();
      hole.moveTo(c - w, lo + m).lineTo(c - w + t, hi - m).quadraticCurveTo(c - w + t, hi, c - w + m + t, hi).lineTo(c + w - m + t, hi).quadraticCurveTo(c + w + t, hi, c + w + t, hi - m).lineTo(c + w, lo + m).quadraticCurveTo(c + w, lo, c + w - m, lo).lineTo(c - w + m, lo).quadraticCurveTo(c - w, lo, c - w, lo + m);
      plate.holes.push(hole);
    }
  });
  const flat = (g: THREE.BufferGeometry) => g.rotateY(Math.PI / 2);
  k.add(flat(new THREE.ExtrudeGeometry(plate, { depth: 0.07, bevelThickness: 0.018, bevelSize: 0.014, bevelSegments: 2, curveSegments: 4 })), '#33312e', -0.1);
  // gold plate and the head in profile, looking left
  const q = new Kit();
  q.pad(0.05, 0.62, 0.78, 0.06, '#b98a2c', 0.02, 2.5, 0.1);
  const face: P2[] = [[-0.12, -0.27], [-0.17, -0.2], [-0.165, -0.15], [-0.2, -0.13], [-0.195, -0.1], [-0.215, -0.085], [-0.205, -0.06], [-0.2, -0.03], [-0.245, -0.005], [-0.24, 0.02], [-0.2, 0.06], [-0.185, 0.1], [-0.19, 0.16], [-0.15, 0.22], [-0.07, 0.262], [0.04, 0.265], [0.13, 0.22], [0.18, 0.13], [0.185, 0.03], [0.16, -0.08], [0.17, -0.17], [0.1, -0.24], [0.02, -0.28]];
  const curve = new THREE.SplineCurve(face.map(([a, b]) => new THREE.Vector2(a, b)));
  // the shape is drawn as seen from the Ring: across runs against z
  for (const [size, deep] of [[1, 0.03], [0.86, 0.045], [0.66, 0.056]]) q.add(flat(new THREE.ExtrudeGeometry(new THREE.Shape(curve.getPoints(70).map((v) => new THREE.Vector2((v.x + 0.01) * size - 0.01, v.y * size))), { depth: deep, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3 })), '#c3932f', 0.03, 2.5, 0.1);
  q.add(new THREE.TorusGeometry(0.028, 0.012, 8, 18).scale(0.7, 1, 1).rotateY(Math.PI / 2), '#a87a24', 0.105, 2.51, 0.05);
  return q.shape();
}

/** Draws all railings. `height`: the ground; `glow`: glass of the lanterns. */
export function buildRailings(group: THREE.Group, height: (x: number, z: number) => number, glow: THREE.Material): void {
  const mats = {
    gilt: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.35 }),
    iron: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }),
    stone: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
  };
  const matOf = (style: string) => (style === 'gilt' ? mats.gilt : mats.iron);
  const bays: Record<string, THREE.Matrix4[]> = { gilt: [], iron: [], low: [] }, posts: typeof bays = { gilt: [], iron: [], low: [] }, lamps: typeof bays = { gilt: [], iron: [], low: [] };
  const walls: THREE.Matrix4[] = [], glasses: THREE.Matrix4[] = [];
  const gates = new THREE.Group();
  for (const run of RUNS) {
    // stretches between corners and gates
    for (let i = 0; i + 1 < run.pts.length; i++) {
      const [ax, az] = run.pts[i], [bx, bz] = run.pts[i + 1], len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
      const cuts = run.gates.map(([gx, gz, , w, kind]) => { const t = (gx - ax) * ux + (gz - az) * uz, off = Math.abs((gx - ax) * uz - (gz - az) * ux), side = w / 2 + (kind === 'frame' ? 0.06 : kind === 'crowns' ? 0.4 : kind === 'raab' ? 0 : kind === 'stone' ? 0.5 : 0.7); return off < 0.7 ? [t - side, t + side] : [-9, -9]; }).filter(([a, b]) => b > 0 && a < len).sort((a, b) => a[0] - b[0]);
      let from = 0;
      for (const [a, b] of [...cuts, [len, len]]) {
        const l = Math.min(a, len) - from;
        if (l > 0.12) {
          const n = Math.max(1, Math.round(l / BAY));
          for (let k = 0; k < n; k++) {
            const [t0, t1] = [from + (l * k) / n, from + (l * (k + 1)) / n];
            const p = [ax + ux * t0, az + uz * t0], q = [ax + ux * t1, az + uz * t1], h0 = height(p[0], p[1]), h1 = height(q[0], q[1]), s = (t1 - t0) / BAY, rise = (h1 - h0) / BAY;
            // along the ground, bars upright
            const m = new THREE.Matrix4().set(uz, 0, ux * s, (p[0] + q[0]) / 2, 0, 1, rise, (h0 + h1) / 2, -ux, 0, uz * s, (p[1] + q[1]) / 2, 0, 0, 0, 1);
            bays[run.style].push(m);
            walls.push(m);
            const lamp = run.style !== 'low' && k % 4 === 2;
            const foot = (x: number, z: number, y: number) => new THREE.Matrix4().set(uz, 0, ux, x, 0, 1, 0, y, -ux, 0, uz, z, 0, 0, 0, 1);
            (lamp ? lamps : posts)[run.style].push(foot(p[0], p[1], h0));
            if (lamp) glasses.push(foot(p[0], p[1], h0));
            if (k === n - 1) posts[run.style].push(foot(q[0], q[1], h1));
          }
        }
        from = b;
      }
    }
    for (const g of run.gates) gateway(g, run.style);
  }

  function gateway([x, z, yaw, w, kind]: Gate, style: string): void {
    const p = paints[style], y = height(x, z), q = new Cast(), k = new Kit(), at = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
    const inward = gardenSide(x, z, yaw, kind);
    const parts: THREE.BufferGeometry[] = [], high = kind === 'stone' ? 2.3 : 3.35, shut = kind === 'shut';
    if (kind !== 'raab') for (const s of [1, -1]) {
      const wing = new Cast();
      leaf(wing, w / 2 - 0.04, high, p);
      // from the hinge towards the middle, or turned aside
      parts.push(wing.shape().rotateY(leafYaw(s, shut, inward)).translate(0, 0, s * (w / 2 - 0.02)));
    }
    if (kind === 'frame' || kind === 'piers' || kind === 'crowns') {
      // rail over the opening with its lilies
      const e = w / 2;
      if (kind !== 'crowns') {
        q.box(-0.035, 0.035, TOP - 0.05, TOP + 0.02, -e, e, p.iron);
        const n = Math.round(w / STEP);
        for (let i = 0; i < n; i++) crest(q, TOP + 0.02, -e + ((i + 0.5) * w) / n, i, p);
      }
      if (kind === 'frame') for (const s of [1, -1]) q.box(-0.05, 0.05, 0, TOP + 0.02, s * e - 0.05 + s * 0.05, s * e + 0.05 + s * 0.05, p.iron);
    }
    const tall = { piers: 4.25, urns: 4.3, shut: 3.75, stone: 2.9, crowns: 0 }[kind];
    if (tall) for (const s of [1, -1]) pier(k, s * (w / 2 + (kind === 'stone' ? 0.27 : 0.38)), kind === 'stone' ? 0.5 : 0.72, tall, kind === 'stone' ? 5 : 7, kind === 'urns' ? 'urn' : 'plain');
    const upright = at.clone();
    if (kind === 'raab') {
      // its front faces the Ring
      if (inward > 0) upright.multiply(new THREE.Matrix4().makeRotationY(Math.PI));
      const relief = new THREE.Mesh(raab(k), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.85 }));
      relief.applyMatrix4(upright);
      gates.add(relief);
    }
    if (!k.empty) {
      const one = new THREE.Group();
      still(one, k, mats.stone);
      for (const m of [...one.children] as THREE.Mesh[]) { m.applyMatrix4(upright); gates.add(m); }
    }
    const iron = q.shape();
    if (iron.getAttribute('position').count) parts.push(iron);
    if (!parts.length) return;
    const m = new THREE.Mesh(joined(mergeGeometries(parts)!), matOf(style));
    m.applyMatrix4(at);
    m.castShadow = m.receiveShadow = true;
    gates.add(m);
  }

  for (const style of ['gilt', 'iron', 'low'] as const) {
    const plain = style === 'low', near = plain ? low(false) : bay(paints[style]), far = plain ? low(true) : bayFar(paints[style]);
    const im = instancedM(group, near, matOf(style), bays[style], true, `railing-${style}`);
    if (im) setShapes(im, near, far, CLOSE, far, plain ? far : bayWalk(paints[style]), 40);
    if (plain) {
      const q = new Cast();
      q.turn(0, [[0.034, WALL, BLACK], [0.034, 2.42, BLACK], [0.05, 2.44, BLACK], [0.05, 2.47, BLACK], [0.02, 2.5, BLACK], [0.045, 2.56, BLACK], [0.03, 2.62, BLACK], [0, 2.66, BLACK]], 10);
      instancedM(group, joined(q.shape()), mats.iron, posts.low, true, 'railing-posts');
      continue;
    }
    instancedM(group, post(paints[style], false), matOf(style), posts[style], true, 'railing-posts');
    instancedM(group, post(paints[style], true), matOf(style), lamps[style], true, 'railing-lanterns');
  }
  instancedM(group, wall(0.42), mats.stone, walls, true, 'railing-walls');
  instancedM(group, lanternGlass(), glow, glasses, false, 'railing-glass');
  group.add(...gates.children.slice());
}
