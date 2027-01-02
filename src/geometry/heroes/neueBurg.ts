import { copyMaterial } from '../../render/copyMaterial';
import { rock } from '../wallStone';
import { plainGlass, UNMAPPED } from '../windowAddress';
import { handCorner, fitHands } from '../clockHands';
import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { tagMesh } from '../cutaway';
import { capitals } from './hofburgLetters';
import { roofSeams, roofTiles } from './hofburgSkins';
import { laidByHand } from '../roofSheets';
import { acanthus, acanthusFlat, shell, skin, type Strand, swag } from './hofburgOrnament';
import { mark } from '../../render/shading';
import { free } from '../../render/free';

import feet from './neueBurgFeet.json';
import { NEUE_BURG_STEPS, ORIGIN, RAMPS, SQUARE_FOOT, TURN } from './neueBurgSite';

export { NEUE_BURG_STEPS, ORIGIN, TURN };

/**
 * Neue Burg and Corps de Logis.
 * Built in the building's own frame: origin in the middle of the central front toward the Heldenplatz,
 * +x along the front to the north-east, +z along the axis to the Burggarten.
 */

/** the concave front: circle centre (on the axis) and radius of the wall face */
const ARC_Z = -81.37;
const ARC_R = 82.13;
/** first figure beside the centre and bay width, as angles */
const NICHE_0 = THREE.MathUtils.degToRad(7.611);
const BAY = THREE.MathUtils.degToRad(4.638);
const HALF = ARC_R * Math.tan(BAY / 2);

/** storey levels shared by all fronts */
export const STREET = 0.2;
const BASE = 4.2;
const SILL = 5.2;
const LEDGE = 15.4;
const NOBILE = 16.2;
const PED = 19;
const CAP = 26.1;
const ARCHITRAVE = 27.2;
const CORNICE = 28.5;
const ROOF = 29.4;
const PARAPET = 31;
/** depth of the open end pavilions, height of the garden terrace */
const LOGGIA = 3.6;
const TERRACE = 2.2;

const IDS = { crescent: 'w1105055549', centre: 'w1041903648', altan: 'w682997388', altanTop: 'w1105055545', garden: 'w1105055548', corps: 'r4523037', hall: 'w293340835' };

const COLORS = {
  rustic: '#cdc3ae', joint: '#a1957f', trim: '#e4dbc9', wall: '#d9d0bc', white: '#f1ebdd', shade: '#b9ad95',
  iron: '#24282b', wood: '#5a4334', dark: '#23262a', slate: '#3f4543', leadLight: '#75827b', copper: '#7fb39f', verdigris: '#4f9a84', letter: '#85714a',
  pane: '#8fb0ac', patch: '#93a98c', red: '#c8313a', gold: '#e6b23c', glass: '#33434f', tile: '#a2604c', blue: '#2f56a5', green: '#2f7d4a', brick: '#6b5444',
  cream: '#ece4c6', creamShade: '#ddd4b4', plaster: '#e6e3dc', chalk: '#ebe7db', putty: '#d5d0bf', tileBrown: '#6f5b4e', sand: '#c9bb9f', sandLight: '#dccfb6', grey: '#c6c1b0', sash: '#5b4032', oak: '#8f5a2c', bronze: '#3c4f47', dial: '#7d8a96',
  minute: '#e6b23c', hour: '#e6b23c',
  gateRed: '#b8543f', gateDark: '#57504e', gateRoof: '#414a45',
  marble: '#c49a88', lining: '#e3dcca',
} as const;
export type Tint = keyof typeof COLORS;
type V3 = [number, number, number];

const RGB = Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [k, new THREE.Color(v).toArray()])) as Record<Tint, number[]>;
const TINT_LIST = Object.keys(COLORS) as Tint[];
const TINT_ID = Object.fromEntries(TINT_LIST.map((k, i) => [k, i])) as Record<Tint, number>;
const TINT_RGB = TINT_LIST.map((k) => RGB[k]);

// The Neue Burg facing is Marzana and Brač limestone. Other Hofburg
// buildings share this kit but use plaster. Preserve their palette.
// Sgobbi et al., IJCS 2016, table 6, Istrian stone L* 71–79 (Y .43–.55).
// https://iris.unive.it/bitstream/10278/3672430/1/IJCS-16-SI16_Sgobbi.pdf#page=10
const LIMESTONE: Partial<Record<Tint, string>> = {
  rustic: '#b7ae9b', trim: '#c7bfaf', wall: '#beb6a4', white: '#c8c3b8',
};
// The samples above are cleaned stone. The in-place Heldenplatz facing
// measures L*81 in sun. The clean palette overexposed the relief. A
// replay with the daylight meter and 75% reflectance gives L*81 at Q3.
const BURG_RGB = TINT_LIST.map((k) => LIMESTONE[k] ? new THREE.Color(LIMESTONE[k]).multiplyScalar(0.75).toArray() : RGB[k]);

const grow = <T extends Float32Array | Uint8Array | Int8Array>(a: T, need: number, min: number): T => {
  if (need <= a.length) return a;
  const b = new (a.constructor as new (n: number) => T)(Math.max(need, a.length * 2, min));
  b.set(a);
  free(a);
  return b;
};

type Opening = { cx: number; hw: number; lo: number; hi: number; round?: 'top' | 'all' };
/** half width an opening takes out of the course between y0 and y1 */
function spread(o: Opening, y0: number, y1: number): number {
  if (y1 <= o.lo || y0 >= o.hi) return 0;
  if (!o.round) return o.hw;
  const c = o.round === 'all' ? (o.lo + o.hi) / 2 : o.hi - o.hw;
  if (o.round === 'top' && y0 < c) return o.hw;
  const dy = Math.max(0, y0 - c, c - y1);
  return Math.sqrt(Math.max(0, o.hw * o.hw - dy * dy));
}

/** A piece of building: coloured triangles, front toward +z. */
export class Part {
  private _pos = new Float32Array(0);
  private _tint = new Uint8Array(0);
  private _light = new Float32Array(0);
  /** corner normals of round parts (9 Int8 per triangle); 0,0,0 for flat ones */
  private _nor = new Int8Array(0);
  count = 0;
  private n = 0;

  private push(m: Tint, a: V3, b: V3, c: V3, light: number): number {
    const i = this.count++;
    const p = i * 9;
    this._pos = grow(this._pos, p + 9, 9 * 64);
    this._tint = grow(this._tint, i + 1, 64);
    this._light = grow(this._light, i + 1, 64);
    this._nor = grow(this._nor, p + 9, 9 * 64);
    const pos = this._pos;
    pos[p] = a[0]; pos[p + 1] = a[1]; pos[p + 2] = a[2];
    pos[p + 3] = b[0]; pos[p + 4] = b[1]; pos[p + 5] = b[2];
    pos[p + 6] = c[0]; pos[p + 7] = c[1]; pos[p + 8] = c[2];
    this._tint[i] = TINT_ID[m];
    this._light[i] = light;
    return i;
  }
  tri(m: Tint, a: V3, b: V3, c: V3, light = 1) {
    this.push(m, a, b, c, light);
  }
  /** triangle with its corner normals */
  soft(m: Tint, a: V3, b: V3, c: V3, na: V3, nb: V3, nc: V3) {
    const p = this.push(m, a, b, c, 1) * 9, nor = this._nor;
    const put = (o: number, v: V3) => {
      nor[o] = Math.max(-127, Math.min(127, Math.round(v[0] * 127)));
      nor[o + 1] = Math.max(-127, Math.min(127, Math.round(v[1] * 127)));
      nor[o + 2] = Math.max(-127, Math.min(127, Math.round(v[2] * 127)));
    };
    put(p, na);
    put(p + 3, nb);
    put(p + 6, nc);
  }
  dim(k: number) {
    for (let i = 0; i < this.count; i++) this._light[i] *= k;
  }
  free() {
    free(this._pos);
    free(this._tint);
    free(this._light);
    free(this._nor);
    this._pos = new Float32Array(0);
    this._tint = new Uint8Array(0);
    this._light = new Float32Array(0);
    this._nor = new Int8Array(0);
    this.count = 0;
  }
  /** internal accessors for partMeshes */
  get raw() { return { count: this.count, pos: this._pos, tint: this._tint, light: this._light, nor: this._nor }; }
  quad(m: Tint, a: V3, b: V3, c: V3, d: V3, light = 1) {
    this.tri(m, a, b, c, light);
    this.tri(m, a, c, d, light);
  }
  box(m: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, back = false, light = 1) {
    this.quad(m, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], light);
    this.quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], light);
    this.quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], light);
    this.quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], light);
    this.quad(m, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], light);
    if (back) this.quad(m, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], light);
  }
  /** Two matching quoin strips share a 45° bed. Carry each projection to
   * the mitre and remove all the end caps buried inside the adjoining course. */
  mitre(end: number) {
    const side = Math.sign(end);
    let write = 0;
    for (let i = 0; i < this.count; i++) {
      let outside = 0;
      for (let k = i * 9; k < i * 9 + 9; k += 3) {
        if (Math.abs(this._pos[k] - end) > 1e-5) continue;
        this._pos[k] += side * this._pos[k + 2];
        outside++;
      }
      if (outside === 3) continue;
      if (i !== write) {
        this._pos.copyWithin(write * 9, i * 9, i * 9 + 9);
        this._nor.copyWithin(write * 9, i * 9, i * 9 + 9);
        this._tint[write] = this._tint[i];
        this._light[write] = this._light[i];
      }
      write++;
    }
    this.count = write;
  }
  /** mirrored pair of boxes left and right of the middle */
  pair(m: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    this.box(m, x0, x1, y0, y1, z0, z1);
    this.box(m, -x1, -x0, y0, y1, z0, z1);
  }
  /** convex outline, counter-clockwise seen from the front */
  prism(m: Tint, o: Array<[number, number]>, z0: number, z1: number) {
    for (let i = 1; i + 1 < o.length; i++) this.tri(m, [...o[0], z1], [...o[i], z1], [...o[i + 1], z1]);
    o.forEach((p, i) => {
      const q = o[(i + 1) % o.length];
      this.quad(m, [...p, z1], [...p, z0], [...q, z0], [...q, z1]);
    });
  }
  /** convex side outline (outward, up), counter-clockwise, as a slab of width w across the front at x */
  cheek(m: Tint, x: number, w: number, o: Array<[number, number]>) {
    const q = new Part();
    q.prism(m, o, -w / 2, w / 2);
    for (let i = 1; i + 1 < o.length; i++) q.tri(m, [...o[0], -w / 2], [...o[i + 1], -w / 2], [...o[i], -w / 2]);
    this.add(q, x, 0, 0, -Math.PI / 2);
  }
  /** part of a flat ring around (cx, cy), angles from the right, counter-clockwise */
  arc(m: Tint, cx: number, cy: number, r0: number, r1: number, z0: number, z1: number, a0 = 0, a1 = Math.PI, n = Math.ceil(((a1 - a0) / Math.PI) * 24)) {
    const at = (r: number, a: number): [number, number] => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    for (let i = 0; i < n; i++) {
      const s = a0 + ((a1 - a0) * i) / n;
      const e = a0 + ((a1 - a0) * (i + 1)) / n;
      const [p, q, u, v] = [at(r0, s), at(r1, s), at(r1, e), at(r0, e)];
      this.quad(m, [...p, z1], [...q, z1], [...u, z1], [...v, z1]);
      const [ns, ne]: V3[] = [s, e].map((a) => [Math.cos(a), Math.sin(a), 0]);
      this.soft(m, [...q, z1], [...q, z0], [...u, z0], ns, ns, ne);
      this.soft(m, [...q, z1], [...u, z0], [...u, z1], ns, ne, ne);
      if (r0 > 0) this.quad(m, [...v, z1], [...v, z0], [...p, z0], [...p, z1]);
    }
  }
  /** wall with a round-topped opening that starts at y0, and its reveal back to z0 */
  arched(m: Tint, x0: number, x1: number, y0: number, y1: number, cx: number, hw: number, spring: number, z0: number, z1: number, n = 24, back = false) {
    if (spring > y0) {
      this.box(m, x0, cx - hw, y0, spring, z0, z1, back);
      this.box(m, cx + hw, x1, y0, spring, z0, z1, back);
    }
    const top = (x: number): V3 => [x, y1, z1];
    const wall = (a: V3, b: V3) => {
      this.quad(m, a, b, top(b[0]), top(a[0]));
      if (back) this.quad(m, [b[0], b[1], z0], [a[0], a[1], z0], [a[0], y1, z0], [b[0], y1, z0]);
    };
    for (let i = 0; i < n; i++) {
      const a = Math.PI * (1 - i / n);
      const b = Math.PI * (1 - (i + 1) / n);
      const p: V3 = [cx + Math.cos(a) * hw, spring + Math.sin(a) * hw, z1];
      const q: V3 = [cx + Math.cos(b) * hw, spring + Math.sin(b) * hw, z1];
      wall(p, q);
      this.quad(m, [p[0], p[1], z0], [q[0], q[1], z0], q, p, 0.85);
    }
    wall([x0, spring, z1], [cx - hw, spring, z1]);
    wall([cx + hw, spring, z1], [x1, spring, z1]);
  }
  /** round-topped flat pane */
  pane(m: Tint, cx: number, hw: number, y0: number, spring: number, z: number, n = 24) {
    const o: Array<[number, number]> = [[cx - hw, y0], [cx + hw, y0]];
    for (let i = 0; i <= n; i++) o.push([cx + Math.cos((Math.PI * i) / n) * hw, spring + Math.sin((Math.PI * i) / n) * hw]);
    for (let i = 1; i + 1 < o.length; i++) this.tri(m, [...o[0], z], [...o[i], z], [...o[i + 1], z]);
  }
  lathe(m: Tint, profile: Array<[number, number]>, x: number, z: number, seg = 10) {
    const n = Math.max(seg, 8);
    const slope = profile.slice(1).map(([r1, y1], j): [number, number] => {
      const [r0, y0] = profile[j];
      const l = Math.hypot(r1 - r0, y1 - y0) || 1;
      return [(y1 - y0) / l, (r0 - r1) / l];
    });
    /** normal in the profile at the end of step j, shared with step k where the bend is slight */
    const turn = (j: number, k: number): [number, number] => {
      const [a, b] = [slope[j], slope[k]];
      if (!b || a[0] * b[0] + a[1] * b[1] < 0.6) return a;
      const l = Math.hypot(a[0] + b[0], a[1] + b[1]);
      return [(a[0] + b[0]) / l, (a[1] + b[1]) / l];
    };
    const [sin, cos] = [Math.sin, Math.cos].map((f) => Array.from({ length: n + 1 }, (_, k) => f((k / n) * 2 * Math.PI)));
    const q = (r: number, y: number, k: number): V3 => [x + sin[k] * r, y, z + cos[k] * r];
    const d = (t: [number, number], k: number): V3 => [sin[k] * t[0], t[1], cos[k] * t[0]];
    for (let j = 0; j + 1 < profile.length; j++) {
      const [r0, y0] = profile[j];
      const [r1, y1] = profile[j + 1];
      const [lo, hi] = [turn(j, j - 1), turn(j, j + 1)];
      for (let i = 0; i < n; i++) {
        if (r0 > 0) this.soft(m, q(r0, y0, i), q(r0, y0, i + 1), q(r1, y1, i + 1), d(lo, i), d(lo, i + 1), d(hi, i + 1));
        if (r1 > 0) this.soft(m, q(r0, y0, i), q(r1, y1, i + 1), q(r1, y1, i), d(lo, i), d(hi, i + 1), d(hi, i));
      }
    }
  }
  ball(m: Tint, c: V3, r: V3 | number, seg = 8) {
    const [a, b, d] = typeof r === 'number' ? [r, r, r] : r;
    const n = Math.max(seg, 12);
    const rows = n >> 1;
    const at = (i: number, j: number): [V3, V3] => {
      const v = (j / rows) * Math.PI;
      const u = (i / n) * 2 * Math.PI;
      const e: V3 = [Math.sin(v) * Math.sin(u), -Math.cos(v), Math.sin(v) * Math.cos(u)];
      const w: V3 = [e[0] / a, e[1] / b, e[2] / d];
      const l = Math.hypot(...w);
      return [[c[0] + e[0] * a, c[1] + e[1] * b, c[2] + e[2] * d], [w[0] / l, w[1] / l, w[2] / l]];
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < n; i++) {
        const [p, q, u, v] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        if (j > 0) this.soft(m, p[0], q[0], u[0], p[1], q[1], u[1]);
        if (j < rows - 1) this.soft(m, p[0], u[0], v[0], p[1], u[1], v[1]);
      }
  }
  limb(m: Tint, a: V3, b: V3, r0: number, r1: number, seg = 6) {
    const n = Math.max(seg, Math.max(r0, r1) > 0.09 ? 12 : 6);
    const A = new THREE.Vector3(...a);
    const D = new THREE.Vector3(...b).sub(A);
    const X = new THREE.Vector3(0, 0, 1).cross(D);
    if (X.lengthSq() < 1e-6) X.set(1, 0, 0);
    X.normalize();
    const Y = D.clone().normalize().cross(X);
    const dir = Array.from({ length: n + 1 }, (_, i) => new THREE.Vector3().addScaledVector(X, Math.cos((i / n) * 2 * Math.PI)).addScaledVector(Y, Math.sin((i / n) * 2 * Math.PI)));
    const q = (t: number, r: number, i: number): V3 => A.clone().addScaledVector(D, t).addScaledVector(dir[i], r).toArray();
    const d = dir.map((v): V3 => v.toArray());
    for (let i = 0; i < n; i++) {
      const [p, u, v, w] = [q(0, r0, i), q(0, r0, i + 1), q(1, r1, i + 1), q(1, r1, i)];
      this.soft(m, p, u, v, d[i], d[i + 1], d[i + 1]);
      this.soft(m, p, v, w, d[i], d[i + 1], d[i]);
      this.tri(m, a, u, p);
      this.tri(m, b, w, v);
    }
  }
  /** round mouldings, see hofburgOrnament */
  strands(m: Tint, list: Strand[]) {
    for (const s of list) {
      const { pos, nor } = skin(s);
      const v = (a: number[], i: number): V3 => [a[i], a[i + 1], a[i + 2]];
      for (let i = 0; i < pos.length; i += 9) this.soft(m, v(pos, i), v(pos, i + 3), v(pos, i + 6), v(nor, i), v(nor, i + 3), v(nor, i + 6));
    }
  }
  tube(m: Tint, pts: V3[], r: number[], n = 7) {
    this.strands(m, [{ pts, r, n }]);
  }
  /** flat two-sided feather from a along d */
  blade(m: Tint, a: V3, d: [number, number], len: number, w: number, z: number) {
    const n = [-d[1], d[0]];
    const p = (t: number, s: number, dz: number): V3 => [a[0] + d[0] * len * t + n[0] * w * s, a[1] + d[1] * len * t + n[1] * w * s, a[2] + z * t + dz];
    const o = [p(0, -0.4, 0), p(0.75, -0.5, 0), p(1, 0, 0), p(0.75, 0.5, 0), p(0, 0.4, 0)];
    const ridge = p(0, 0, 0.09);
    const back = p(0, 0, -0.09);
    for (let i = 0; i + 1 < o.length; i++) {
      this.tri(m, ridge, o[i], o[i + 1], 1 - (i % 2) * 0.12);
      this.tri(m, back, o[i + 1], o[i], 1 - (i % 2) * 0.12);
    }
  }
  /** courses of rock-faced blocks around the openings */
  blocks(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, holes: Opening[] = [], len = 1.45, course = 0.62) {
    const rows = Math.max(1, Math.round((y1 - y0) / course));
    const h = (y1 - y0) / rows;
    for (let r = 0; r < rows; r++) {
      const a = y0 + r * h;
      const b = a + h - 0.07;
      let runs: Array<[number, number]> = [[x0, x1]];
      for (const o of holes) {
        const w = spread(o, a, b);
        if (w) runs = runs.flatMap(([s, e]): Array<[number, number]> => [[s, Math.min(e, o.cx - w)], [Math.max(s, o.cx + w), e]]).filter(([s, e]) => e - s > 0.12);
      }
      for (const [s, e] of runs) {
        const n = Math.max(1, Math.round((e - s) / len));
        const shift = n > 1 && r % 2 ? (e - s) / n / 2 : 0;
        const cuts = [s, ...Array.from({ length: n - 1 + (shift ? 1 : 0) }, (_, i) => s + ((i + (shift ? 0 : 1)) * (e - s)) / n + shift), e];
        for (let i = 0; i + 1 < cuts.length; i++) {
          const k = Math.sin(++this.n * 12.9898) * 43758.5453;
          const v = k - Math.floor(k);
          this.box('rustic', cuts[i] + (i ? 0.035 : 0), cuts[i + 1] - (i + 2 < cuts.length ? 0.035 : 0), a, b, z0, z1 - v * 0.05, false, 0.93 + v * 0.12);
        }
      }
    }
  }
  /** fan of wedge stones over an arch */
  voussoirs(cx: number, spring: number, r0: number, r1: number, z0: number, z1: number, n = 13) {
    for (let i = 0; i < n; i++) {
      const g = 0.03 / r0;
      const key = i === (n - 1) / 2;
      this.arc('rustic', cx, spring, r0, r1 + (key ? 0.35 : i % 2 ? 0.12 : -0.12), z0, z1 + (key ? 0.16 : 0), (Math.PI * i) / n + g, (Math.PI * (i + 1)) / n - g, 1);
    }
  }
  balusters(x0: number, x1: number, y0: number, y1: number, z: number, step = 0.42) {
    const n = Math.max(2, Math.round((x1 - x0) / step));
    const h = y1 - y0;
    this.box('trim', x0, x1, y0, y0 + h * 0.16, z - 0.18, z + 0.18, true);
    this.box('trim', x0, x1, y1 - h * 0.17, y1, z - 0.24, z + 0.24, true);
    for (let i = 0; i < n; i++)
      this.lathe('trim', [[0.12, y0 + h * 0.16], [0.08, y0 + h * 0.24], [0.15, y0 + h * 0.38], [0.13, y0 + h * 0.5], [0.07, y0 + h * 0.68], [0.12, y1 - h * 0.17]], x0 + ((i + 0.5) * (x1 - x0)) / n, z, 5);
  }
  pedestal(x: number, z: number, y0: number, y1: number, w: number) {
    this.box('trim', x - w / 2 - 0.08, x + w / 2 + 0.08, y0, y0 + 0.35, z - w / 2 - 0.08, z + w / 2 + 0.08, true);
    this.box('trim', x - w / 2, x + w / 2, y0 + 0.35, y1 - 0.25, z - w / 2, z + w / 2, true);
    this.box('trim', x - w / 2 - 0.1, x + w / 2 + 0.1, y1 - 0.25, y1, z - w / 2 - 0.1, z + w / 2 + 0.1, true);
  }
  /** Corinthian column from its base to the abacus */
  column(x: number, z: number, y0: number, y1: number, r: number, seg = 20) {
    const c = r * 2.5;
    this.lathe('trim', [[r * 1.35, y0], [r * 1.35, y0 + r * 0.35], [r * 1.1, y0 + r * 0.6], [r, y0 + r * 0.8], [r * 0.98, y0 + (y1 - y0) * 0.35], [r * 0.84, y1 - c], [r * 0.95, y1 - c + 0.02], [r * 0.95, y1 - c + 0.12], [r * 0.86, y1 - c + 0.14]], x, z, seg);
    this.capital(x, z, y1 - c, y1, r);
  }
  capital(x: number, z: number, y0: number, y1: number, r: number) {
    const h = y1 - y0;
    this.lathe('shade', [[r * 0.84, y0], [r * 0.88, y0 + h * 0.5], [r * 1.05, y0 + h * 0.8], [r * 1.22, y0 + h * 0.88]], x, z, 16);
    this.strands('trim', acanthus(x, z, y0, y1, r));
    this.box('trim', x - r * 1.35, x + r * 1.35, y1 - h * 0.12, y1, z - r * 1.35, z + r * 1.35, true);
  }
  pilaster(x: number, z: number, y0: number, y1: number, w: number, d: number) {
    this.box('trim', x - w * 0.58, x + w * 0.58, y0, y0 + 0.35, z, z + d + 0.07);
    this.box('trim', x - w / 2, x + w / 2, y0 + 0.35, y1 - 1.1, z, z + d);
    this.box('shade', x - w * 0.48, x + w * 0.48, y1 - 1.1, y1 - 0.18, z, z + d);
    this.strands('trim', acanthusFlat(x, z + d, y1 - 1.1, y1 - 0.18, w));
    this.box('trim', x - w * 0.68, x + w * 0.68, y1 - 0.18, y1, z, z + d + 0.18);
  }
  /** mouldings of the main cornice, brackets included */
  entablature(x0: number, x1: number, z0: number, z1: number) {
    this.box('trim', x0, x1, ARCHITRAVE, ARCHITRAVE + 0.42, z0, z1 + 0.06);
    this.box('wall', x0, x1, ARCHITRAVE + 0.42, CORNICE, z0, z1);
    this.box('trim', x0, x1, CORNICE, CORNICE + 0.2, z0, z1 + 0.22);
    this.box('trim', x0, x1, ROOF - 0.42, ROOF, z0, z1 + 0.95);
    const n = Math.round((x1 - x0) / 0.62);
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      this.box('shade', x - 0.13, x + 0.13, CORNICE + 0.2, ROOF - 0.42, z0, z1 + 0.78);
    }
  }
  ledge(x0: number, x1: number, z0: number, z1: number) {
    this.box('wall', x0, x1, 13.9, LEDGE, z0, z1);
    this.box('trim', x0, x1, 13.9, 14.12, z0, z1 + 0.12);
    this.box('trim', x0, x1, LEDGE, LEDGE + 0.3, z0, z1 + 0.32);
    this.box('trim', x0, x1, LEDGE + 0.3, NOBILE, z0, z1 + 0.62);
  }
  /** framed window with a triangular (1), segmental (2) or no (0) pediment */
  window(cx: number, w: number, y0: number, y1: number, z: number, gable: 0 | 1 | 2 = 0) {
    const h = w / 2;
    this.quad('glass', [cx - h, y0, z + 0.03], [cx + h, y0, z + 0.03], [cx + h, y1, z + 0.03], [cx - h, y1, z + 0.03]);
    for (const s of [-1, 1]) this.box('trim', cx + s * (h + 0.14) - 0.14, cx + s * (h + 0.14) + 0.14, y0, y1, z, z + 0.2);
    this.box('trim', cx - h - 0.28, cx + h + 0.28, y1, y1 + 0.3, z, z + 0.24);
    this.box('trim', cx - h - 0.36, cx + h + 0.36, y0 - 0.24, y0, z, z + 0.3);
    this.box('wood', cx - 0.05, cx + 0.05, y0, y1, z, z + 0.08);
    this.box('wood', cx - h, cx + h, y0 + (y1 - y0) * 0.66, y0 + (y1 - y0) * 0.66 + 0.09, z, z + 0.08);
    if (!gable) return;
    const b = y1 + 0.55;
    const W = h + 0.72;
    for (const s of [-1, 1]) this.box('trim', cx + s * (h + 0.42) - 0.15, cx + s * (h + 0.42) + 0.15, y0, b - 0.02, z, z + 0.28);
    this.box('trim', cx - W, cx + W, b, b + 0.18, z, z + 0.62);
    this.box('shade', cx - W + 0.2, cx + W - 0.2, b + 0.18, b + 0.4, z, z + 0.2);
    if (gable === 1) {
      this.prism('shade', [[cx - W + 0.2, b + 0.18], [cx + W - 0.2, b + 0.18], [cx, b + 0.85]], z, z + 0.3);
      for (const s of [-1, 1]) {
        const o: Array<[number, number]> = [[cx + s * W, b + 0.18], [cx + s * W, b + 0.36], [cx, b + 1.08], [cx, b + 0.86]];
        this.prism('trim', s > 0 ? o : o.reverse(), z, z + 0.62);
      }
    } else {
      const R = (W * W + 0.7 * 0.7) / 1.4;
      const a = Math.asin(W / R);
      this.arc('trim', cx, b + 0.92 - R, R - 0.2, R + 0.04, z, z + 0.62, Math.PI / 2 - a, Math.PI / 2 + a);
      this.arc('shade', cx, b + 0.9 - R, R - 0.72, R - 0.18, z, z + 0.3, Math.PI / 2 - a * 0.8, Math.PI / 2 + a * 0.8, 12);
    }
    this.ball('trim', [cx, b + 0.5, z + 0.34], [0.2, 0.24, 0.14], 14);
  }
  /** scrolled brackets under the ledge */
  brackets(x0: number, x1: number, z: number) {
    const n = Math.max(2, Math.round((x1 - x0) / 1.4));
    for (let i = 0; i < n; i++)
      this.cheek('trim', x0 + ((i + 0.5) * (x1 - x0)) / n, 0.42, [[z, 14.15], [z + 0.24, 14.2], [z + 0.55, 14.95], [z + 0.55, LEDGE], [z, LEDGE]]);
  }
  /** small top window in a carved frame */
  mezzanine(cx: number, y0: number, z: number) {
    this.window(cx, 1.35, y0, y0 + 1.55, z);
    for (const s of [-1, 1]) this.box('shade', cx + s * 0.99 - 0.16, cx + s * 0.99 + 0.16, y0 - 0.12, y0 + 1.9, z, z + 0.1);
    for (const s of [-1, 1]) this.strands('trim', swag(cx + s * 0.44 - 0.4, cx + s * 0.44 + 0.4, y0 - 0.34, z + 0.1, 0.26, 0.1, 0.3));
    this.strands('trim', shell(cx, y0 + 1.86, z + 0.1, 0.34, 5));
  }
  add(p: Part, x: number, y: number, z: number, ry = 0, s = 1) {
    const m = p.count;
    if (!m) return;
    const cos = Math.cos(ry), sin = Math.sin(ry), c = cos * s, n = sin * s;
    const base = this.count, total = base + m;
    this.count = total;
    this._pos = grow(this._pos, total * 9, 9 * 64);
    this._tint = grow(this._tint, total, 64);
    this._light = grow(this._light, total, 64);
    this._nor = grow(this._nor, total * 9, 9 * 64);
    const sp = p._pos, dp = this._pos, sn = p._nor, dn = this._nor;
    for (let i = 0, o = base * 9, end = m * 9; i < end; i += 3, o += 3) {
      const px = sp[i], py = sp[i + 1], pz = sp[i + 2];
      dp[o] = x + px * c + pz * n;
      dp[o + 1] = y + py * s;
      dp[o + 2] = z - px * n + pz * c;
      const nx = sn[i], ny = sn[i + 1], nz = sn[i + 2];
      if (nx | ny | nz) {
        dn[o] = Math.max(-127, Math.min(127, Math.round(nx * cos + nz * sin)));
        dn[o + 1] = ny;
        dn[o + 2] = Math.max(-127, Math.min(127, Math.round(nz * cos - nx * sin)));
      }
    }
    this._tint.set(p._tint.subarray(0, m), base);
    this._light.set(p._light.subarray(0, m), base);
  }
}

// ---------------------------------------------------------------- concave front

/** arched hall window with grille, basement below and loggia above; the bay reaches from niche to niche */
function archBay(): Part {
  const p = new Part();
  const hw = 1.55;
  const spring = 9.8;
  // basement
  p.box('trim', -HALF, HALF, STREET, 1.5, 0, 0.82);
  p.pair('joint', 1.15, HALF, 1.5, 3.9, 0, 0.62);
  p.box('joint', -1.15, 1.15, 3.1, 3.9, 0, 0.62);
  p.blocks(-HALF, HALF, 1.5, 3.88, 0, 0.78, [{ cx: 0, hw: 1.2, lo: 1.5, hi: 3.1 }], 1.5, 0.79);
  p.quad('glass', [-1.15, 1.5, 0.25], [1.15, 1.5, 0.25], [1.15, 3.1, 0.25], [-1.15, 3.1, 0.25]);
  for (let i = -3; i <= 3; i++) p.box('iron', i * 0.32 - 0.035, i * 0.32 + 0.035, 1.5, 3.1, 0.3, 0.42);
  p.box('trim', -HALF, HALF, 3.88, BASE, -0.2, 0.98);
  // window
  p.pair('joint', hw, HALF - 0.74, BASE, 9.3, -0.45, 0.14);
  p.box('trim', -hw, hw, BASE, SILL, -0.45, 0.14);
  p.arched('joint', -HALF, HALF, 9.3, 13.9, 0, hw, spring, -0.45, 0.14);
  p.pair('trim', hw, hw + 0.38, SILL, spring, -0.45, 0.24);
  p.arc('trim', 0, spring, hw, hw + 0.38, 0, 0.24);
  p.pane('glass', 0, hw, SILL, spring, -0.4);
  for (const x of [-0.52, 0.52]) p.box('wood', x - 0.05, x + 0.05, SILL, spring + 1.4, -0.4, -0.3);
  for (const y of [7.4, spring]) p.box('wood', -hw, hw, y - 0.07, y + 0.07, -0.4, -0.3);
  p.arc('wood', 0, spring, hw - 0.12, hw, -0.4, -0.28);
  for (let i = -4; i <= 4; i++) p.box('iron', i * 0.34 - 0.035, i * 0.34 + 0.035, SILL, 9.25, -0.12, -0.05);
  for (const [y, h] of [[SILL + 0.1, 0.08], [6.5, 0.08], [7.9, 0.08], [8.5, 0.28]]) p.box('iron', -hw, hw, y, y + h, -0.13, -0.03);
  p.box('trim', -hw - 0.42, hw + 0.42, SILL - 0.22, SILL, 0, 0.72);
  for (let i = 0; i < 8; i++) p.lathe('trim', [[0.09, BASE], [0.14, 4.5], [0.07, 4.8], [0.1, 4.98]], -1.4 + i * 0.4, 0.45, 5);
  // rusticated piers and wedge stones
  for (const s of [-1, 1]) p.blocks(Math.min(s * (hw + 0.4), s * (HALF - 0.76)), Math.max(s * (hw + 0.4), s * (HALF - 0.76)), BASE, 9.24, 0, 0.36);
  p.voussoirs(0, spring, hw + 0.4, 3.05, 0, 0.42);
  p.blocks(-HALF, HALF, 9.9, 13.88, 0, 0.36, [
    { cx: 0, hw: 2.7, lo: 9, hi: spring + 2.7, round: 'top' },
    { cx: -HALF, hw: 0.8, lo: 11.75, hi: 13.35, round: 'all' }, { cx: HALF, hw: 0.8, lo: 11.75, hi: 13.35, round: 'all' },
  ]);
  // helmet on the keystone
  p.box('trim', -0.24, 0.24, 11.7, 12.3, 0.3, 0.66);
  p.lathe('trim', [[0.2, 12.25], [0.3, 12.32], [0.34, 12.5], [0.33, 12.72], [0.24, 12.92], [0, 13.02]], 0, 0.5, 14);
  p.tube('trim', [[-0.33, 12.55, 0.55], [-0.2, 12.62, 0.82], [0, 12.66, 0.92], [0.2, 12.62, 0.82], [0.33, 12.55, 0.55]], [0.03, 0.055, 0.06, 0.055, 0.03]);
  p.tube('trim', [[0, 12.8, 0.92], [0, 13.08, 0.78], [0, 13.22, 0.5], [0, 13.05, 0.22]], [0.04, 0.1, 0.12, 0.05]);
  p.ledge(-HALF, HALF, -1.65, 0.3);
  // loggia
  const back = -1.6;
  p.window(0, 1.5, 16.75, 19.7, back, 1);
  p.mezzanine(0, 23.5, back);
  p.box('trim', -HALF, HALF, 22.3, 22.5, back, back + 0.14);
  p.balusters(-1.75, 1.75, NOBILE, 17.35, -0.1);
  p.quad('shade', [-HALF, ARCHITRAVE, back], [HALF, ARCHITRAVE, back], [HALF, ARCHITRAVE, 0.3], [-HALF, ARCHITRAVE, 0.3]);
  p.entablature(-HALF, HALF, back, 0.12);
  p.balusters(-1.95, 1.95, ROOF, PARAPET, 0.1);
  return p;
}

/** niche for one figure, round window and the column pair above; `skip` drops the column on one side */
function nichePier(skip: -1 | 0 | 1): Part {
  const p = new Part();
  p.quad('trim', [-0.76, BASE, -0.12], [0.76, BASE, -0.12], [0.76, 9.3, -0.12], [-0.76, 9.3, -0.12]);
  p.box('trim', -1.06, 1.06, 9.05, 9.72, -0.12, 0.42);
  p.box('trim', -1.18, 1.18, 9.66, 9.78, -0.12, 0.56);
  p.box('trim', -1.3, 1.3, 9.78, 9.9, -0.12, 0.72);
  p.box('leadLight', -1.32, 1.32, 9.9, 9.93, -0.12, 0.74);
  p.pair('trim', 0.72, 0.8, BASE, 9.05, -0.12, 0.2);
  p.arc('trim', 0, 12.55, 0.5, 0.74, 0, 0.42, 0, Math.PI * 2);
  p.arc('dark', 0, 12.55, 0, 0.5, 0, 0.18, 0, Math.PI * 2);
  for (const s of [-1, 1] as const) {
    if (s === skip) continue;
    p.pedestal(s * 1.08, -0.35, NOBILE, PED, 1.12);
    p.column(s * 1.08, -0.35, PED, ARCHITRAVE, 0.43);
    p.pilaster(s * 1.08, -1.6, NOBILE, ARCHITRAVE, 0.8, 0.12);
  }
  p.box('trim', -0.52, 0.52, NOBILE, 17.35, -0.4, -0.05);
  // arms hung on ribbons between them
  p.ball('trim', [0, 24.6, -1.46], [0.33, 0.44, 0.17], 14);
  p.arc('trim', 0, 23.5, 0.2, 0.33, -1.5, -1.36, 0, Math.PI * 2);
  p.ball('trim', [0, 23.5, -1.42], [0.15, 0.15, 0.12], 10);
  for (const s of [-1, 1]) {
    p.tube('trim', [[0, 26.1, -1.46], [s * 0.3, 25.9, -1.44], [s * 0.16, 25.55, -1.44], [s * 0.36, 25.2, -1.46], [s * 0.3, 24.9, -1.47]], [0.03, 0.06, 0.05, 0.06, 0]);
    p.tube('trim', [[s * 0.5, 22.95, -1.47], [-s * 0.45, 25.3, -1.46]], [0.035, 0.035], 6);
    p.tube('trim', [[s * 0.1, 23, -1.46], [s * 0.38, 23.3, -1.43], [s * 0.52, 23.8, -1.44], [s * 0.42, 24.2, -1.46]], [0.06, 0.1, 0.1, 0]);
  }
  p.box('trim', -1.55, -0.75, ROOF, PARAPET, -0.22, 0.42, true);
  p.box('trim', 0.75, 1.55, ROOF, PARAPET, -0.22, 0.42, true);
  p.balusters(-0.75, 0.75, ROOF, PARAPET, 0.1);
  return p;
}

/** plain wall from the last niche to the corner of the next wing; `s` is the side it lies on */
function endPier(s: -1 | 1): Part {
  const p = new Part();
  const w = 3.4;
  const [a, b] = s > 0 ? [0, w] : [-w, 0];
  const [c, d] = s > 0 ? [0.76, w] : [-w, -0.76];
  p.box('trim', a, b, STREET, 1.5, 0, 0.82);
  p.box('joint', a, b, 1.5, 3.9, 0, 0.62);
  p.blocks(a, b, 1.5, 3.88, 0, 0.78);
  p.box('trim', a, b, 3.88, BASE, -0.2, 0.98);
  p.box('joint', c, d, BASE, 9.3, -0.45, 0.14);
  p.blocks(c, d, BASE, 9.24, 0, 0.36);
  p.box('joint', a, b, 9.3, 13.9, -0.45, 0.14);
  p.blocks(a, b, 9.9, 13.88, 0, 0.36, [{ cx: 0, hw: 0.8, lo: 11.75, hi: 13.35, round: 'all' }]);
  p.ledge(a, b, -1.65, 0.3);
  p.box('trim', a, b, 22.3, 22.5, -1.6, -1.46);
  p.quad('shade', [a, ARCHITRAVE, -1.6], [b, ARCHITRAVE, -1.6], [b, ARCHITRAVE, 0.3], [a, ARCHITRAVE, 0.3]);
  p.entablature(a, b, -1.6, 0.12);
  p.balusters(s > 0 ? 1.55 : -w, s > 0 ? w : -1.55, ROOF, PARAPET, 0.1);
  return p;
}

// ---------------------------------------------------------------- straight fronts

interface Bay {
  w: number;
  /** ground floor window; 'gabled' has a small gabled window inside the arch */
  arch: boolean | 'gabled';
  /** triangular, segmental, segmental under the arms of the sculpture kit */
  gable: 1 | 2 | 3;
  /** columns or pilasters on the bay's left edge, or a plain rusticated strip */
  order: 'column' | 'pilaster' | 'none';
  door?: boolean;
  /** next to a corner: the order stands clear of the rusticated strip */
  first?: boolean;
  brackets?: boolean;
  /** opens on the garden terrace */
  terrace?: boolean;
}

function basement(p: Part, h: number, hatch = true) {
  p.box('trim', -h, h, STREET, 1.4, 0, 0.72);
  p.box('joint', -h, h, 1.4, 3.9, 0, 0.5);
  p.blocks(-h, h, 1.4, 3.88, 0, 0.64, hatch ? [{ cx: 0, hw: 0.75, lo: 2, hi: 3 }] : [], 1.8, 0.83);
  if (hatch) p.box('dark', -0.75, 0.75, 1.95, 3.1, 0, 0.55);
  p.box('trim', -h, h, 3.88, BASE, 0, 0.8);
}

function straightBay({ w, arch, gable, order, door, first, brackets, terrace }: Bay): Part {
  const p = new Part();
  const h = w / 2;
  const F = 0.35;
  basement(p, h, !door);
  const holes: Opening[] = [{ cx: 0, hw: 0.95, lo: 11.6, hi: 14 }];
  if (arch || door) {
    const hw = door || arch === 'gabled' ? 1.5 : 1.15;
    const sill = door ? STREET : SILL;
    const spring = door ? 6 : 8.4;
    if (door) p.box('dark', -hw - 0.3, hw + 0.3, STREET, BASE + 1, 0, 0.85);
    p.arched('joint', -h, h, BASE, 10.6, 0, hw, spring, 0, F);
    p.pair('trim', hw, hw + 0.4, door ? STREET : SILL, spring, 0, door ? 0.95 : F + 0.12);
    p.arc('trim', 0, spring, hw, hw + 0.4, 0, F + 0.12);
    p.pane(door ? 'dark' : arch === 'gabled' ? 'joint' : 'glass', 0, hw, sill, spring, 0.05);
    if (door) {
      p.box('wood', -hw, hw, STREET, 5.2, 0, 0.9);
      // segmental hood over the portal
      p.pair('trim', 2.1, 2.7, BASE, 8.2, 0, F + 0.3);
      p.box('trim', -3.1, 3.1, 8.2, 8.6, 0, F + 0.9);
      p.arc('trim', 0, 5.75, 4.05, 4.4, 0, F + 0.9, 0.79, Math.PI - 0.79, 18);
      p.strands('shade', shell(0, 8.65, F + 0.1, 1.15, 11));
      for (const s of [-1, 1]) p.tube('shade', [[s * 0.5, 8.75, F + 0.15], [s * 1.4, 8.9, F + 0.18], [s * 2.1, 8.72, F + 0.15], [s * 2.7, 8.8, F + 0.1]], [0.12, 0.2, 0.15, 0]);
    } else {
      p.box('trim', -hw, hw, BASE, SILL, 0, F + 0.12);
      if (arch === 'gabled') p.window(0, 1.2, SILL, 7.6, 0.05, 1);
      else {
        p.box('wood', -0.05, 0.05, SILL, spring + hw, 0, 0.14);
        p.box('wood', -hw, hw, spring - 0.1, spring + 0.05, 0, 0.14);
        if (!terrace) {
          for (const x of [-0.8, -0.4, 0.4, 0.8]) p.box('iron', x - 0.03, x + 0.03, SILL, spring + 0.75, 0.05, 0.2);
          for (const y of [6.3, 7.4]) p.box('iron', -hw, hw, y, y + 0.08, 0.05, 0.22);
        }
      }
      p.voussoirs(0, spring, hw + 0.42, 2.25, 0, F + 0.24, 11);
      p.strands('trim', shell(0, spring + hw + 0.52, F + 0.28, 0.44, 5));
    }
    holes.push(door ? { cx: 0, hw: 3.1, lo: 4, hi: 10.4 } : { cx: 0, hw: 2, lo: 4, hi: spring + 2, round: 'top' });
  } else {
    p.box('joint', -h, h, BASE, 10.6, 0, F - 0.05);
    p.window(0, 1.6, SILL + 0.2, 8.2, F - 0.05, 1);
    if (terrace) {
      // glazed door down to the terrace
      p.box('trim', -1.08, 1.08, STREET, 5.4, 0, 0.84);
      p.quad('glass', [-0.8, 2.3, 0.87], [0.8, 2.3, 0.87], [0.8, 5.4, 0.87], [-0.8, 5.4, 0.87]);
      p.box('wood', -0.05, 0.05, 2.3, 5.4, 0.8, 0.92);
    }
    holes.push({ cx: 0, hw: 1.6, lo: 4, hi: 9.9 });
  }
  p.box('joint', -h, h, 10.6, 13.9, 0, F - 0.05);
  p.window(0, 1.3, 11.9, 13.6, F - 0.05);
  p.blocks(-h, h, BASE, 10.55, 0, F + 0.18, holes);
  p.box('trim', -h, h, 10.6, 10.95, 0, F + 0.32);
  p.blocks(-h, h, 11, 13.88, 0, F + 0.18, holes);
  p.ledge(-h, h, 0, F);
  if (brackets) p.brackets(-h, h, F);
  // piano nobile
  p.box('wall', -h, h, NOBILE, ARCHITRAVE, 0, 0.05);
  p.window(0, 1.55, 16.8, 19.8, 0.05, gable === 1 ? 1 : 2);
  p.balusters(-1.25, 1.25, NOBILE, 17.2, 0.62);
  p.mezzanine(0, 23.6, 0.05);
  p.entablature(-h, h, 0, 0.35);
  p.balusters(-h + 0.55, h - 0.55, ROOF, PARAPET, 0.2);
  edge(p, first ? -h + 0.5 : -h, order);
  return p;
}

/** what stands between two bays: order on its pedestal and a parapet post */
function edge(p: Part, x: number, order: Bay['order']) {
  p.box('trim', x - 0.55, x + 0.55, ROOF, PARAPET, -0.2, 0.55, true);
  if (order === 'none') return;
  p.box('trim', x - 0.6, x + 0.6, NOBILE, PED, 0, 0.82);
  p.box('trim', x - 0.7, x + 0.7, PED - 0.25, PED, 0, 0.92);
  if (order === 'column') p.column(x, 0.36, PED, ARCHITRAVE, 0.42);
  else p.pilaster(x, 0, PED, ARCHITRAVE, 0.85, 0.3);
}

/** rusticated strip over the full height */
function quoin(w: number, turn: -1 | 0 | 1 = 0, d = 0.45): Part {
  const p = new Part();
  basement(p, w / 2, false);
  p.box('joint', -w / 2, w / 2, BASE, 13.9, 0, d - 0.12);
  p.blocks(-w / 2, w / 2, BASE, 13.88, 0, d + 0.1);
  if (turn) p.mitre(turn * w / 2);
  p.ledge(-w / 2, w / 2, 0, d);
  p.box('joint', -w / 2, w / 2, NOBILE, ARCHITRAVE, 0, d - 0.12);
  p.blocks(-w / 2, w / 2, NOBILE, ARCHITRAVE - 0.05, 0, d + 0.06);
  p.entablature(-w / 2, w / 2, 0, d);
  p.box('trim', -w / 2, w / 2, ROOF, PARAPET, -0.25, d + 0.1, true);
  return p;
}

/** end of the Ring front: blind bay between the corner strip and the first window, with the second column of the pair; s is the side it lies on */
function ringEnd(w: number, s: -1 | 1): Part {
  const p = new Part();
  const h = w / 2;
  const F = 0.35;
  basement(p, h, false);
  p.box('joint', -h, h, BASE, 13.9, 0, F - 0.05);
  p.blocks(-h, h, BASE, 10.55, 0, F + 0.18);
  p.box('trim', -h, h, 10.6, 10.95, 0, F + 0.32);
  p.blocks(-h, h, 11, 13.88, 0, F + 0.18);
  p.ledge(-h, h, 0, F);
  p.brackets(-h, h, F);
  p.box('wall', -h, h, NOBILE, ARCHITRAVE, 0, 0.05);
  p.entablature(-h, h, 0, 0.35);
  p.balusters(-h, h, ROOF, PARAPET, 0.2);
  edge(p, s * (2.4 - h), 'column');
  if (s > 0) edge(p, -h, 'column');
  return p;
}

/** balcony before the three middle bays, on scrolled consoles the height of the mezzanine */
function balcony(bay: number): Part {
  const p = new Part();
  const h = bay * 1.5;
  p.box('trim', -h - 0.1, h + 0.1, LEDGE, NOBILE - 0.3, 0, 1.9);
  p.box('trim', -h - 0.2, h + 0.2, NOBILE - 0.3, NOBILE, 0, 2.2);
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const x = i * bay * (Math.abs(i) > 1 ? 0.97 : 1);
    p.cheek('trim', x, 0.8, [[0, 11.3], [0.5, 11.45], [0.75, 12.2], [1.2, 14.3], [0, 14.3]]);
    p.cheek('trim', x, 0.8, [[0, 13.7], [1.1, 14.1], [1.75, 14.7], [1.75, LEDGE], [0, LEDGE]]);
    p.limb('shade', [x - 0.48, 14.75, 1.3], [x + 0.48, 14.75, 1.3], 0.46, 0.46, 9);
    p.limb('shade', [x - 0.46, 11.75, 0.62], [x + 0.46, 11.75, 0.62], 0.32, 0.32, 8);
    p.box('trim', x - 0.4, x + 0.4, NOBILE, 17.45, 1.45, 2.1, true);
    if (i < 1) p.balusters(x + 0.4, (i + 1) * bay - 0.4, NOBILE, 17.3, 1.8);
  }
  return p;
}

/** corner pavilion: one wide bay with four columns under a pediment; the garden wing's are open loggias */
function pavilion(w: number, loggia = false): Part {
  const p = new Part();
  const h = w / 2;
  const F = 0.35;
  basement(p, h);
  const holes: Opening[] = [{ cx: 0, hw: 2.4, lo: 4, hi: 8.6 + 2.4, round: 'top' }, { cx: 0, hw: 1.15, lo: 11.5, hi: 14 }];
  p.arched('joint', -h, h, BASE, 13.9, 0, 1.3, 8.6, 0, F);
  p.pair('trim', 1.3, 1.75, SILL, 8.6, 0, F + 0.12);
  p.arc('trim', 0, 8.6, 1.3, 1.75, 0, F + 0.12);
  p.box('trim', -1.3, 1.3, BASE, SILL, 0, F + 0.12);
  p.pane('glass', 0, 1.3, SILL, 8.6, 0.05);
  p.box('wood', -0.05, 0.05, SILL, 9.9, 0, 0.14);
  p.voussoirs(0, 8.6, 1.77, 2.65, 0, F + 0.26, 11);
  p.strands('trim', shell(0, 10.44, F + 0.3, 0.5, 5));
  p.window(0, 1.6, 11.8, 13.6, F);
  p.blocks(-h, h, BASE, 13.88, 0, F + 0.18, holes);
  for (const s of [-1, 1]) for (const x of [3.6, h - 0.95]) p.blocks(s * x - 0.8, s * x + 0.8, BASE, 13.88, 0, F + 0.4);
  p.ledge(-h, h, 0, F + 0.35);
  p.brackets(-h, h, F + 0.35);
  // tall arched window between figures; at the back of the loggia where there is one
  const q = loggia ? new Part() : p;
  q.box('wall', -h, h, NOBILE, ARCHITRAVE, 0, 0.05);
  q.pair('trim', 1.15, 1.75, NOBILE + 0.8, 21.4, 0, 0.5);
  q.pane('glass', 0, 1.15, NOBILE + 0.8, 21.4, 0.08);
  q.arc('trim', 0, 21.4, 1.15, 1.6, 0, 0.45);
  q.box('wood', -1.15, 1.15, 21.3, 21.45, 0, 0.16);
  q.box('wood', -0.05, 0.05, NOBILE + 0.8, 22.5, 0, 0.16);
  q.window(0, 1.35, 24.5, 26, 0.05);
  const m = (3.0 + h - 0.95) / 2;
  for (const s of [-1, 1]) {
    const x = s * m;
    if (loggia) {
      // Burghauptmannschaft, Neue Burg (Fassade), 2020. The relief panels
      // are set in the rear wall above two round-headed doors.
      q.pane('dark', x, 0.79, NOBILE, 18.16, 0.065);
      q.arc('trim', x, 18.16, 0.79, 0.95, 0.05, 0.19);
      q.box('wood', x - 0.79, x + 0.79, 18.09, 18.18, 0.07, 0.12);
      q.box('wood', x - 0.045, x + 0.045, NOBILE, 18.14, 0.07, 0.12);
      for (const e of [-1, 1]) {
        const u = x + e * 0.87;
        q.box('trim', u - 0.08, u + 0.08, NOBILE, 18.16, 0.05, 0.15);
        const v = x + e * 0.97;
        q.box('trim', v - 0.048, v + 0.048, 19.98, 25.31, 0.05, 0.14);
      }
      for (const y of [20.03, 25.26]) q.box('trim', x - 0.93, x + 0.93, y - 0.05, y + 0.05, 0.05, 0.14);
    } else q.box('trim', x - 0.4, x + 0.4, PED, PED + 0.7, 0, 0.75);
  }
  if (loggia) {
    q.dim(0.72);
    p.add(q, 0, 0, -LOGGIA);
    p.quad('trim', [-h, NOBILE + 0.02, 0.4], [h, NOBILE + 0.02, 0.4], [h, NOBILE + 0.02, -LOGGIA], [-h, NOBILE + 0.02, -LOGGIA]);
    p.quad('shade', [-h, ARCHITRAVE, -LOGGIA], [h, ARCHITRAVE, -LOGGIA], [h, ARCHITRAVE, 0.4], [-h, ARCHITRAVE, 0.4]);
    for (const s of [-1, 1]) {
      p.box('wall', s * (h - 0.7) - 0.7, s * (h - 0.7) + 0.7, NOBILE, ARCHITRAVE, -LOGGIA, 0.05);
      p.pilaster(s * (h - 0.75), 0.05, PED, ARCHITRAVE, 1.1, 0.35);
      p.box('trim', s * (h - 0.7) - 0.7, s * (h - 0.7) + 0.7, NOBILE, PED, 0, 0.8);
      p.pedestal(s * 3, 0.3, NOBILE, PED, 1.15);
      p.column(s * 3, 0.3, PED, ARCHITRAVE, 0.45);
      p.balusters(Math.min(s * 3.6, s * (h - 1.4)), Math.max(s * 3.6, s * (h - 1.4)), NOBILE, 17.35, 0.35);
    }
    p.balusters(-2.4, 2.4, NOBILE, 17.35, 0.35);
  } else {
    p.balusters(-1.7, 1.7, NOBILE, 17.2, 0.72);
    for (const s of [-1, 1]) {
      p.box('trim', s * m - (h - 0.95 - 3) / 2 - 0.7, s * m + (h - 0.95 - 3) / 2 + 0.7, NOBILE, PED, 0, 0.95);
      for (const x of [3.0, h - 0.95]) p.column(s * x, 0.4, PED, ARCHITRAVE, 0.45);
    }
  }
  p.entablature(-h, h, 0, 0.75);
  // pediment
  const g = 3.1;
  p.prism('shade', [[-h + 0.4, ROOF], [h - 0.4, ROOF], [0, ROOF + g - 0.35]], -0.4, 0.5);
  for (const s of [-1, 1]) {
    const o: Array<[number, number]> = [[s * (h + 0.75), ROOF], [s * (h + 0.75), ROOF + 0.32], [0, ROOF + g + 0.35], [0, ROOF + g - 0.2]];
    p.prism('trim', s > 0 ? o : [...o].reverse(), -0.4, 1.6);
    const r: Array<[number, number]> = [[s * (h + 0.7), ROOF + 0.32], [s * (h + 0.7), ROOF + 0.4], [0, ROOF + g + 0.45], [0, ROOF + g + 0.35]];
    p.prism('copper', s > 0 ? r : [...r].reverse(), -6, 1.6);
    p.box('trim', s * (h - 0.4) - 0.55, s * (h - 0.4) + 0.55, ROOF, 31.5, -0.3, 1, true);
  }
  p.box('trim', -0.5, 0.5, ROOF + g - 0.2, ROOF + g + 0.75, -0.2, 1, true);
  return p;
}

// ---------------------------------------------------------------- centre

/** attic with inscription and parapet; width 2 * h, wall face at z = 0 */
function attic(p: Part, h: number, lines: string[]) {
  p.box('wall', -h, h, 36, 40.4, -3, 0);
  p.box('trim', -4.6, 4.6, 36.5, 40, -1, 0.14);
  p.box('wall', -4.35, 4.35, 36.75, 39.75, -1, 0.17);
  lines.forEach((line, r) => {
    for (const [a, b, c, d] of capitals(line, 0, 38.75 - r * 0.92, 0.56)) p.quad('letter', [...a, 0.19], [...b, 0.19], [...c, 0.19], [...d, 0.19]);
  });
  p.box('trim', -h - 0.25, h + 0.25, 40.4, 40.75, -3, 0.35);
  p.box('trim', -3.9, 3.9, 40.75, 42.1, -1, 0.15, true);
  p.box('verdigris', -4, 4, 42.1, 42.18, -1.05, 0.25, true);
}

/** order and cornice shared by both fronts of the centre */
function giantPair(p: Part, s: number, z: number, y0: number) {
  p.box('trim', s * 7.1 - 2.4, s * 7.1 + 2.4, NOBILE, y0 - 0.3, -0.2, z + 0.9);
  p.box('trim', s * 7.1 - 2.55, s * 7.1 + 2.55, y0 - 0.3, y0, -0.2, z + 1.05);
  for (const x of [5.65, 8.55]) {
    p.column(s * x, z, y0, 33, 0.62);
    p.pilaster(s * x, 0, y0, 33, 1.1, 0.22);
  }
}
function topCornice(p: Part, x0: number, x1: number, z0: number, z1: number) {
  p.box('trim', x0, x1, 33, 33.55, z0, z1 - 0.1);
  p.box('wall', x0, x1, 33.55, 34.7, z0, z1 - 0.2);
  p.box('trim', x0 - 0.2, x1 + 0.2, 34.7, 34.95, z0, z1 + 0.1);
  for (let x = x0 + 0.3; x < x1; x += 0.75) p.box('shade', x - 0.17, x + 0.17, 34.95, 35.4, z0, z1 + 0.65);
  p.box('trim', x0 - 0.95, x1 + 0.95, 35.4, 36, z0, z1 + 0.95);
  for (let x = x0 + 0.9; x < x1 - 0.5; x += 1.5) p.strands('trim', swag(x - 0.62, x + 0.62, 34.4, z1 - 0.16, 0.36, 0.13));
}

function heldenplatzCentre(): Part {
  const p = new Part();
  const z = 1.1;
  // great niche behind the balcony
  p.arched('wall', -4.7, 4.7, NOBILE, 33, 0, 3.3, 26.8, -0.2, 0.05);
  p.pair('trim', 3.3, 4.6, 26, 26.8, -1.4, 0.45);
  p.arc('trim', 0, 26.8, 3.3, 4.15, 0, 0.4, 0, Math.PI);
  p.box('trim', -0.45, 0.45, 29.9, 32.2, 0, 0.75);
  for (const s of [-1, 1]) {
    p.column(s * 3.75, 0.5, 18.2, 26, 0.36);
    p.box('trim', s * 3.75 - 0.5, s * 3.75 + 0.5, NOBILE, 18.2, 0, 1);
  }
  for (const s of [-1, 1]) {
    giantPair(p, s, z, 18.8);
    p.box('trim', s * 7.1 - 0.55, s * 7.1 + 0.55, 18.8, 20.3, 0.3, 1.5);
  }
  topCornice(p, -9.9, 9.9, -0.5, 2.2);
  const a = new Part();
  attic(a, 9.7, []);
  for (const s of [-1, 1]) {
    a.balusters(Math.min(s * 3.9, s * 9.2), Math.max(s * 3.9, s * 9.2), 40.75, 42.1, -0.2);
    for (const x of [5.6, 8.7]) {
      a.box('trim', s * x - 0.45, s * x + 0.45, 40.75, 42.4, -0.65, 0.25, true);
    }
  }
  p.add(a, 0, 0, 0.5);
  return p;
}

/** inside of the great niche; stands at the back of the recess */
function nicheBack(): Part {
  const p = new Part();
  p.box('wall', -3.4, 3.4, NOBILE, 30.2, -0.2, 0);
  p.box('trim', -3.4, 3.4, 25.7, 26.6, 0, 0.3);
  p.pane('glass', 0, 1.9, 26.9, 27, 0.05);
  p.arc('trim', 0, 27, 1.9, 2.2, 0, 0.2);
  for (const x of [-0.95, 0, 0.95]) p.box('iron', x - 0.05, x + 0.05, 26.9, 28.6, 0, 0.12);
  p.pair('trim', 1.9, 2.6, 17, 25.7, 0, 0.25);
  p.box('trim', -1.6, 1.6, 23, 24.8, 0, 0.12);
  p.box('dark', -1.3, 1.3, NOBILE, 19, 0, 0.06);
  return p;
}

function gardenCentre(): Part {
  const p = new Part();
  p.box('wall', -4.7, 4.7, NOBILE, 33, -0.2, 0.05);
  // two storeys of three-part windows
  const tier = (y0: number, spring: number) => {
    p.pane('glass', 0, 1.3, y0, spring, 0.1);
    p.arc('trim', 0, spring, 1.3, 1.7, 0, 0.4);
    p.box('wood', -0.06, 0.06, y0, spring + 1.2, 0, 0.18);
    p.box('wood', -1.3, 1.3, spring - 0.08, spring + 0.08, 0, 0.18);
    for (const s of [-1, 1]) {
      p.column(s * 1.85, 0.4, y0, spring + 0.2, 0.26);
      p.window(s * 3.2, 1.3, y0 + 0.3, spring - 0.4, 0.05);
    }
  };
  tier(17.2, 20.6);
  p.box('trim', -4.7, 4.7, 22.6, 23.4, 0, 0.6);
  tier(24, 28.2);
  p.arc('trim', 0, 27.7, 3.3, 3.7, 0, 0.9, 0.75, Math.PI - 0.75);
  p.box('trim', -2.8, 2.8, 30, 30.3, 0, 0.8);
  for (const s of [-1, 1]) {
    giantPair(p, s, 1.5, 19.2);
    p.box('trim', s * 7.1 - 0.5, s * 7.1 + 0.5, 19.2, 20.4, 0.4, 1.6);
    topCornice(p, s * 7.1 - 2.6, s * 7.1 + 2.6, -0.5, 2.7);
  }
  topCornice(p, -4.6, 4.6, -0.5, 0.9);
  const a = new Part();
  attic(a, 9.7, ['HIS · AEDIBVS', 'ADHAERET · CONCORS', 'POPVLORVM · AMOR']);
  for (const s of [-1, 1]) {
    a.box('trim', Math.min(s * 3.9, s * 9.7), Math.max(s * 3.9, s * 9.7), 40.75, 41.7, -1, 0);
  }
  p.add(a, 0, 0, 0.1);
  return p;
}

/** rusticated porch storey with an arch between two banded columns */
function gate(h: number, inner: number, step: number, sill: number): Part {
  const p = new Part();
  const spring = 9.1;
  const hw = 2.6;
  p.arched('joint', -inner, inner, sill, 14.4, 0, hw, spring, -1.6, 0.1);
  for (const s of [-1, 1]) p.box('rustic', s * inner - 0.1, s * inner + 0.1, STREET, 14.4, -step - 0.1, 0.05);
  p.arc('trim', 0, spring, hw, hw + 0.4, 0, 0.24, 0, Math.PI);
  p.pair('trim', hw, hw + 0.4, sill, spring, -0.2, 0.24);
  p.pane('dark', 0, hw, sill, spring, -1.5);
  p.pane('glass', 0, 1.7, 9.5, 9.6, -1.42);
  p.box('wood', -hw, hw, 8.9, 9.3, -1.5, -1.2);
  p.voussoirs(0, spring, hw + 0.42, 4.1, 0, 0.36, 15);
  p.blocks(-inner, inner, sill, 14.35, 0, 0.3, [{ cx: 0, hw: 3.8, lo: 0, hi: spring + 3.8, round: 'top' }]);
  for (const s of [-1, 1]) {
    const x = s * 4.5;
    p.pedestal(x, 0.75, STREET, BASE, 1.9);
    for (let i = 0; i < 9; i++) p.lathe('rustic', [[0.72, BASE + i * 1.05], [0.8, BASE + 0.03 + i * 1.05], [0.8, BASE + 0.93 + i * 1.05], [0.72, BASE + 0.96 + i * 1.05], [0.72, BASE + 1.05 + i * 1.05]], x, 0.75, 24);
    p.box('trim', x - 1, x + 1, 13.65, 14.4, -0.2, 1.75);
    const c = (s * (inner + h)) / 2;
    const w = (h - inner) / 2;
    p.box('joint', c - w, c + w, STREET, 14.4, -step - 0.4, -step);
    p.box('trim', c - w, c + w, STREET, BASE, -step - 0.4, -step + 0.45);
    p.blocks(c - w, c + w, BASE, 14.35, -step, -step + 0.25);
    p.blocks(c + s * w * 0.2 - 1.1, c + s * w * 0.2 + 1.1, BASE, 14.35, -step, -step + 0.6);
    p.box('trim', c - w - 0.1, c + w + 0.1, 14.4, LEDGE, -step - 0.4, -step + 0.7);
    p.box('trim', c - w - 0.2, c + w + 0.2, LEDGE, NOBILE, -step - 0.4, -step + 1.3);
    p.balusters(c - w + 0.4, c + w - 0.4, NOBILE, 17.35, -step + 0.6);
    p.box('trim', c + s * w - 0.5, c + s * w + 0.5, NOBILE, 17.5, -step + 0.1, -step + 1.1, true);
  }
  p.box('trim', -inner - 0.1, inner + 0.1, 14.4, LEDGE, -1.6, 1.5);
  p.box('trim', -inner - 0.3, inner + 0.3, LEDGE, NOBILE, -1.6, 2.2);
  for (let i = -8; i <= 8; i++) p.box('shade', i * 0.62 - 0.14, i * 0.62 + 0.14, LEDGE - 0.35, LEDGE, 0, 1.95);
  p.balusters(-inner + 0.8, inner - 0.8, NOBILE, 17.35, 1.5);
  p.pair('trim', inner - 0.8, inner + 0.2, NOBILE, 17.5, 1, 2);
  return p;
}

/** porch toward the Burggarten: a flat-topped opening between rusticated columns and piers, door and three-part window behind it */
function gardenGate(h: number): Part {
  const p = new Part();
  const back = -2.9;
  const top = 14.4;
  p.box('joint', -4.6, 4.6, STREET, top, back - 0.1, back);
  p.pane('dark', 0, 1.45, TERRACE, 7.4, back + 0.04);
  p.box('wood', -1.45, 1.45, 7.2, 7.5, back, back + 0.16);
  for (const x of [-1.32, 0, 1.32]) p.box('wood', x - 0.12, x + 0.12, TERRACE, 7.2, back, back + 0.16);
  p.box('wood', -1.45, 1.45, 5.4, 5.6, back, back + 0.16);
  p.box('wood', -1.45, 1.45, TERRACE, 3.2, back, back + 0.12);
  p.arc('trim', 0, 7.4, 1.45, 1.8, back, back + 0.25);
  for (const s of [-1, 1]) p.box('trim', s * 1.62 - 0.17, s * 1.62 + 0.17, TERRACE, 7.4, back, back + 0.25);
  p.blocks(-4.6, 4.6, TERRACE, 10.2, back, back + 0.2, [{ cx: 0, hw: 1.8, lo: 0, hi: 9.2, round: 'top' }]);
  p.strands('trim', shell(0, 9.05, back + 0.26, 0.8, 7));
  p.box('trim', -3.4, 3.4, 10.2, 10.5, back, back + 0.45);
  p.window(0, 1.7, 10.7, 13.4, back);
  for (const s of [-1, 1]) {
    p.window(s * 1.95, 0.8, 10.7, 13.4, back);
    // column, pier and the wing set back beside them
    p.box('trim', s * 5 - 1.95, s * 5 + 1.95, STREET, BASE - 0.4, back, 0.9);
    for (let i = 0; i < 9; i++) p.lathe('rustic', [[0.66, BASE - 0.2 + i], [0.74, BASE - 0.17 + i], [0.74, BASE + 0.69 + i], [0.66, BASE + 0.72 + i], [0.66, BASE + 0.8 + i]], s * 3.85, 0.05, 24);
    p.box('trim', s * 3.85 - 0.85, s * 3.85 + 0.85, 12.8, 13.3, -0.8, 0.9, true);
    p.box('trim', s * 3.85 - 0.85, s * 3.85 + 0.85, BASE - 0.4, BASE - 0.18, -0.8, 0.9);
    p.box('joint', s * 5.8 - 1.1, s * 5.8 + 1.1, BASE - 0.4, 13.3, back, 0.45);
    p.blocks(s * 5.8 - 1.1, s * 5.8 + 1.1, BASE - 0.4, 12.8, 0, 0.7);
    p.box('trim', s * 5.8 - 1.2, s * 5.8 + 1.2, 12.8, 13.3, back, 0.85);
    const c = (s * (6.9 + h)) / 2;
    const w = (h - 6.9) / 2;
    p.box('joint', c - w, c + w, STREET, top, back, -0.9);
    p.box('trim', c - w, c + w, STREET, BASE, back, -0.5);
    p.blocks(c - w, c + w, BASE, 13.3, -0.9, -0.65);
    p.blocks(c - 1.1, c + 1.1, BASE, 13.3, -0.9, -0.35);
    p.box('trim', c - w - 0.1, c + w + 0.1, 13.3, LEDGE, back, -0.3);
    p.box('trim', c - w - 0.2, c + w + 0.2, LEDGE, NOBILE, back, 0.3);
    p.balusters(c - w + 0.4, c + w - 0.4, NOBILE, 17.35, -0.4);
    p.box('trim', s * h - 0.5, s * h + 0.5, NOBILE, 17.5, -0.9, 0.1, true);
    p.ball('leadLight', [s * h, 17.95, -0.4], 0.45, 20);
    const side = new Part();
    side.box('joint', -2.6, 2.6, STREET, 13.3, -0.4, 0);
    side.box('trim', -2.6, 2.6, STREET, BASE, -0.4, 0.3);
    side.blocks(-2.6, 2.6, BASE, 13.3, 0, 0.26);
    side.box('trim', -2.6, 2.6, 13.3, LEDGE, -0.4, 0.4);
    side.box('trim', -2.6, 2.6, LEDGE, NOBILE, -0.4, 0.9);
    p.add(side, s * h, 0, -3.5, (s * Math.PI) / 2);
    // plinth of the figures on the balcony corners
    p.box('trim', s * 5.3 - 1.7, s * 5.3 + 1.7, NOBILE, 17.34, 0, 1.5, true);
    p.box('leadLight', s * 5.3 - 1.74, s * 5.3 + 1.74, 17.34, 17.4, 0, 1.54, true);
  }
  p.box('trim', -6.95, 6.95, 13.3, LEDGE, -0.9, 0.8);
  p.box('wall', -2.9, 2.9, 13.75, 15, 0.7, 0.86);
  p.box('trim', -7.1, 7.1, LEDGE, NOBILE, -0.9, 1.6);
  for (let i = -10; i <= 10; i++) p.box('shade', i * 0.66 - 0.14, i * 0.66 + 0.14, LEDGE - 0.35, LEDGE, 0, 1.4);
  p.quad('shade', [-5, 13.3, back], [5, 13.3, back], [5, 13.3, 0], [-5, 13.3, 0]);
  p.balusters(-3.6, 3.6, NOBILE, 17.35, 1);
  return p;
}

/** flank of the porch with the arch of the carriage drive */
function porchSide(w: number, depth: number, sill: number): Part {
  const p = new Part();
  const h = w / 2;
  p.arched('joint', -h, h, sill, 14.4, 0, 2.1, 8.6, -depth, 0);
  p.pane('dark', 0, 2.1, sill, 8.6, -depth + 0.05);
  p.arc('trim', 0, 8.6, 2.1, 2.5, 0, 0.2);
  p.voussoirs(0, 8.6, 2.52, 3.5, 0, 0.32, 13);
  p.box('trim', -h, -2.1, STREET, BASE, 0, 0.4);
  p.box('trim', 2.1, h, STREET, BASE, 0, 0.4);
  p.blocks(-h, h, BASE, 14.35, 0, 0.26, [{ cx: 0, hw: 3.2, lo: 0, hi: 11.8, round: 'top' }]);
  p.box('trim', -h, h, 14.4, LEDGE, -0.4, 0.6);
  p.box('trim', -h, h, LEDGE, NOBILE, -0.4, 1.1);
  p.balusters(-h + 0.3, h - 0.3, NOBILE, 17.35, 0.5);
  return p;
}

// ---------------------------------------------------------------- volumes

type Ring = Array<[number, number]>;
/** plain walls and flat roof over an outline (x, z) */
function volume(p: Part, ring: Ring, y0: number, y1: number, roof: Tint, wall: Tint = 'wall') {
  const pts = ring.map(([x, z]) => new THREE.Vector2(x, z));
  if (THREE.ShapeUtils.area(pts) > 0) pts.reverse();
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length];
    p.quad(wall, [a.x, y0, a.y], [b.x, y0, b.y], [b.x, y1, b.y], [a.x, y1, a.y]);
  });
  for (const [a, k, l] of THREE.ShapeUtils.triangulateShape(pts, [])) {
    const up = (pts[k].x - pts[a].x) * (pts[l].y - pts[a].y) < (pts[k].y - pts[a].y) * (pts[l].x - pts[a].x);
    const [b, c] = up ? [k, l] : [l, k];
    p.tri(roof, [pts[a].x, y1, pts[a].y], [pts[b].x, y1, pts[b].y], [pts[c].x, y1, pts[c].y]);
  }
}
const rect = (x0: number, x1: number, z0: number, z1: number): Ring => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
/** sloped roof between two rectangles */
function slope(p: Part, m: Tint, lo: [number, number, number, number], hi: [number, number, number, number], y0: number, y1: number, top: Tint | null = m) {
  const A = rect(...lo);
  const B = rect(...hi);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    p.quad(m, [A[j][0], y0, A[j][1]], [A[i][0], y0, A[i][1]], [B[i][0], y1, B[i][1]], [B[j][0], y1, B[j][1]]);
  }
  if (top) p.quad(top, [B[0][0], y1, B[0][1]], [B[3][0], y1, B[3][1]], [B[2][0], y1, B[2][1]], [B[1][0], y1, B[1][1]]);
}
/** glass roof with its bars */
function glassRoof(p: Part, lo: [number, number, number, number], hi: [number, number, number, number], y0: number, y1: number) {
  slope(p, 'pane', lo, hi, y0, y1);
  const n = Math.round((lo[3] - lo[2]) / 2);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const z0 = lo[2] + (lo[3] - lo[2]) * t;
    const z1 = Math.min(hi[3], Math.max(hi[2], z0));
    for (const k of [0, 1]) p.limb('leadLight', [lo[k], y0 + 0.05, z0], [hi[k], y1 + 0.05, z1], 0.09, 0.09, 4);
  }
}
/** rows of plain windows on a courtyard wall */
function rear(p: Part, a: [number, number], b: [number, number]) {
  const w = new Part();
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(L / 4.4));
  for (let i = 0; i < n; i++) for (const y of [6, 11.5, 17.5, 23.5]) w.window(-L / 2 + ((i + 0.5) * L) / n, 1.4, y, y + 2.5, 0);
  w.box('trim', -L / 2, L / 2, ROOF - 0.5, ROOF + 0.1, 0, 0.3);
  p.add(w, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]));
}

/** front along a line from a to b (left to right seen from outside) */
function front(p: Part, a: [number, number], b: [number, number], n: number, o: { order: Bay['order']; arches?: 'all' | 'alternate' | 'gabled'; gables?: 'alternate' | 'straight' | 'middle'; quoins?: number; turns?: 'left' | 'right' | 'both'; door?: number; brackets?: boolean; terrace?: boolean }) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  const put = (q: Part, s: number) => p.add(q, a[0] + ((b[0] - a[0]) * s) / L, 0, a[1] + ((b[1] - a[1]) * s) / L, ry);
  const e = o.quoins ?? 0;
  const w = (L - 2 * e) / n;
  if (e) {
    put(quoin(e, o.turns === 'left' || o.turns === 'both' ? -1 : 0), e / 2);
    put(quoin(e, o.turns === 'right' || o.turns === 'both' ? 1 : 0), L - e / 2);
  }
  const kinds = new Map<string, Part>();
  for (let i = 0; i < n; i++) {
    const middle = o.gables === 'middle' && Math.abs(i - (n - 1) / 2) <= 1;
    const bay: Bay = {
      w, arch: o.arches === 'gabled' ? 'gabled' : o.arches !== 'alternate' || i % 2 === 0, gable: middle ? 3 : i % 2 && o.gables === 'alternate' ? 2 : 1,
      order: o.order, door: o.door === i, first: !i, brackets: o.brackets, terrace: o.terrace,
    };
    const k = JSON.stringify(bay);
    if (!kinds.has(k)) kinds.set(k, straightBay(bay));
    put(kinds.get(k)!, e + (i + 0.5) * w);
  }
  const last = new Part();
  edge(last, 0, o.order);
  put(last, L - e - 0.5);
  if (o.gables === 'middle') put(balcony(w), L / 2);
}

// ---------------------------------------------------------------- ceremonial hall wing

const HALL_LEDGE = 8.2;
const HALL_ROOF = 20.6;
const HALL_PARAPET = 22.6;

/** one bay of the hall front: arch, tall window, square window and relief panel between paired pilasters */
function hallBay(w: number, gable: boolean): Part {
  const p = new Part();
  const h = w / 2;
  const F = 0.3;
  p.box('trim', -h, h, STREET, 1.1, 0, 0.62);
  p.arched('joint', -h, h, 1.1, 7.2, 0, 1.25, 4.4, 0, F);
  p.blocks(-h, h, 1.1, 7.15, 0, F + 0.14, [{ cx: 0, hw: 1.45, lo: 0, hi: 5.85, round: 'top' }], 9, 0.6);
  p.pane('glass', 0, 1.25, STREET, 4.4, 0.05);
  p.arc('trim', 0, 4.4, 1.25, 1.5, 0, F + 0.18);
  for (let i = -3; i <= 3; i++) p.box('iron', i * 0.34 - 0.03, i * 0.34 + 0.03, STREET, 5.2, 0.06, 0.14);
  p.box('iron', -1.25, 1.25, 3.3, 3.45, 0.06, 0.16);
  p.prism('trim', [[-0.36, 5.55], [0.36, 5.55], [0.72, 7.2], [-0.72, 7.2]], 0, F + 0.34);
  p.box('trim', -h, h, 7.2, 7.6, 0, F + 0.1);
  p.box('trim', -h, h, 7.6, HALL_LEDGE - 0.25, 0, F + 0.4);
  p.box('shade', -h, h, HALL_LEDGE - 0.25, HALL_LEDGE, 0, F + 0.6);

  p.box('wall', -h, h, HALL_LEDGE, HALL_ROOF, 0, 0.1);
  p.box('trim', -h, h, HALL_LEDGE, 8.7, 0, 0.26);
  // tall window, its lintel on two consoles
  p.window(0, 1.9, 8.8, 13, 0.1);
  for (const x of [-0.5, 0.5]) p.box('wood', x - 0.03, x + 0.03, 8.8, 13, 0.1, 0.17);
  for (const y of [9.8, 10.7, 12.2]) p.box('wood', -0.95, 0.95, y - 0.03, y + 0.03, 0.1, 0.17);
  p.box('trim', -1.5, 1.5, 13.9, 14.1, 0.1, 0.55);
  p.box('trim', -1.65, 1.65, 14.1, 14.25, 0.1, 0.7);
  p.pair('shade', 1.2, 1.5, 13, 13.9, 0.1, 0.42);
  // square window
  p.window(0, 1.7, 15, 16.2, 0.1);
  p.box('trim', -1.3, 1.3, 16.55, 16.7, 0.1, 0.5);
  // frame of the relief
  p.box('white', -1.95, 1.95, 17.1, 19.3, 0.1, 0.3);
  p.box('shade', -1.7, 1.7, 17.35, 19.05, 0.1, 0.32);
  // half of the pilaster pair on either side
  for (const s of [-1, 1]) {
    const x = s * (h - 0.62);
    p.box('trim', x - 0.42, x + 0.42, 8.7, 18.1, 0.1, 0.3);
    p.box('trim', x - 0.5, x + 0.5, 16.6, 16.85, 0.1, 0.4);
    p.box('shade', x - 0.32, x + 0.32, 18.1, 19.1, 0.1, 0.42);
    p.box('trim', x - 0.4, x + 0.4, 19.1, 19.3, 0.1, 0.62);
    p.strands('trim', shell(x, 19.5, 0.36, 0.36, 5));
  }
  p.box('trim', -h, h, 19.3, 19.5, 0, 0.36);
  for (const x of [-1.5, 0, 1.5]) p.box('shade', x - 0.42, x + 0.42, 19.75, 20.05, 0.1, 0.85);
  p.box('trim', -h, h, 20.05, 20.35, 0, 1);
  p.box('trim', -h, h, 20.35, HALL_ROOF, 0, 1.2);

  // parapet: balusters or a gable with a round window, a pair of balls on each post
  for (const s of [-1, 1]) {
    p.box('trim', s > 0 ? h - 1.3 : -h, s > 0 ? h : -h + 1.3, HALL_ROOF, HALL_PARAPET, -0.4, 0.3, true);
    p.ball('trim', [s * (h - 0.62), HALL_PARAPET + 0.34, -0.05], 0.36, 16);
  }
  if (gable) {
    p.box('trim', -h + 1.3, h - 1.3, HALL_ROOF, HALL_PARAPET, -0.4, 0.3, true);
    p.prism('trim', [[-1.9, HALL_PARAPET], [1.9, HALL_PARAPET], [1.7, 23.5], [1.45, 24], [0.9, 24.5], [0, 24.7], [-0.9, 24.5], [-1.45, 24], [-1.7, 23.5]], -0.4, 0.36);
    p.arc('trim', 0, 23, 1.55, 1.85, -0.4, 0.55, 0, Math.PI, 20);
    p.arc('trim', 0, 23, 0.72, 0.98, 0.3, 0.56, 0, Math.PI * 2);
    // The stone ring already contains the reveal. Keep the glass disc a
    // single fan, without zero-area quads or a second rim of glass.
    const eye = (i: number): V3 => [0.72 * Math.cos(i * Math.PI / 24), 23 + 0.72 * Math.sin(i * Math.PI / 24), 0.4];
    for (let i = 0; i < 48; i++) p.tri('glass', [0, 23, 0.4], eye(i), eye(i + 1));
    p.box('wood', -0.04, 0.04, 22.3, 23.7, 0.4, 0.46);
    p.box('wood', -0.7, 0.7, 22.96, 23.04, 0.4, 0.46);
    for (const s of [-1, 1]) p.strands('shade', swag(s * 0.85 - 0.72, s * 0.85 + 0.72, 21.75, 0.34, 0.36, 0.17, 0.5));
    // barrel roof running back into the slope
    for (let i = 0; i < 8; i++) {
      const [a, b] = [i, i + 1].map((k) => (k / 8) * Math.PI);
      const at = (t: number, z: number): V3 => [Math.cos(t) * 1.85, 23 + Math.sin(t) * 1.75, z];
      p.quad('copper', at(a, 0.3), at(a, -5.5), at(b, -5.5), at(b, 0.3));
    }
  } else p.balusters(-h + 1.3, h - 1.3, HALL_ROOF, HALL_PARAPET, -0.05);
  return p;
}

/** corner of the hall wing: three tall arches between rusticated strips, reliefs above; free columns and a crest on the square */
function hallPavilion(w: number, flank: number, square: boolean): Part {
  const p = new Part();
  const h = w / 2;
  const F = 0.3;
  const b = (w - 2 * flank) / 3;
  const hw = square ? 1.5 : 1.05;
  const at = [-b, 0, b];
  p.box('trim', -h, h, STREET, 1.1, 0, 0.62);
  for (const s of [-1, 1]) p.box('joint', s * (h - flank / 2) - flank / 2, s * (h - flank / 2) + flank / 2, 1.1, 7.2, 0, F);
  for (const x of at) {
    p.arched('joint', x - b / 2, x + b / 2, 1.1, 7.2, x, hw, 4.5, 0, F);
    p.pane(square ? 'dark' : 'glass', x, hw, STREET, 4.5, 0.05);
    p.arc('trim', x, 4.5, hw, hw + 0.3, 0, F + 0.2);
    p.box('trim', x - hw - 0.3, x - hw, 1.1, 4.5, 0, F + 0.2);
    p.box('trim', x + hw, x + hw + 0.3, 1.1, 4.5, 0, F + 0.2);
    p.box('trim', x - 0.4, x + 0.4, 5.9, 7.2, 0, F + 0.34);
    p.strands('trim', shell(x, 6.45, F + 0.36, 0.44, 5));
  }
  p.blocks(-h, h, 1.1, 7.15, 0, F + 0.14, at.map((cx): Opening => ({ cx, hw: hw + 0.3, lo: 0, hi: 4.8 + hw, round: 'top' })), 9, 0.6);
  p.box('trim', -h, h, 7.2, 7.6, 0, F + 0.1);
  p.box('trim', -h, h, 7.6, HALL_LEDGE - 0.25, 0, F + 0.4);
  p.box('shade', -h, h, HALL_LEDGE - 0.25, HALL_LEDGE, 0, F + 0.6);

  p.box('wall', -h, h, HALL_LEDGE, HALL_ROOF, 0, 0.05);
  for (const s of [-1, 1]) {
    const x = s * (h - flank / 2);
    p.box('joint', x - flank / 2, x + flank / 2, HALL_LEDGE, 16.3, 0, 0.6);
    p.blocks(x - flank / 2, x + flank / 2, HALL_LEDGE, 16.25, 0, 0.75, [], 9, 0.5);
    p.box('trim', x - flank / 2, x + flank / 2, 16.7, 19.3, 0, 0.66);
  }
  const top = square ? 13.6 : 13.4;
  const pane = square ? 1.35 : 0.95;
  for (const x of at) {
    p.pane('glass', x, pane, HALL_LEDGE + 0.5, top, 0.08);
    p.arc('trim', x, top, pane, pane + 0.28, 0, 0.22);
    p.box('trim', x - pane - 0.28, x - pane, HALL_LEDGE, top, 0, 0.22);
    p.box('trim', x + pane, x + pane + 0.28, HALL_LEDGE, top, 0, 0.22);
    p.box('trim', x - 0.26, x + 0.26, top + pane, 16.1, 0, 0.35);
    p.box('iron', x - pane, x + pane, 11, 11.2, 0.05, 0.16);
    p.box('iron', x - pane, x + pane, top - 0.12, top + 0.12, 0.05, 0.16);
    for (const u of [-0.45, 0.45]) p.box('iron', x + u * pane - 0.04, x + u * pane + 0.04, HALL_LEDGE + 0.5, top + pane * 0.8, 0.05, 0.14);
    p.balusters(x - b / 2 + (square ? 0.95 : 0.4), x + b / 2 - (square ? 0.95 : 0.4), HALL_LEDGE, 9.1, 0.55);
    // frame of the relief
    const r = square ? 1.6 : 1.1;
    p.box('white', x - r, x + r, 16.95, 19.15, 0, 0.62);
    p.box('shade', x - r + 0.22, x + r - 0.22, 17.25, 18.95, 0, 0.64);
  }
  const order = square ? [-0.5, 0.5].flatMap((i) => [i * b - 0.52, i * b + 0.52]) : [-0.5 * b, 0.5 * b];
  for (const x of order) {
    if (square) p.lathe('trim', [[0.5, HALL_LEDGE], [0.5, 8.4], [0.4, 8.6], [0.4, 11], [0.34, 15.75]], x, 0.62, 20);
    else p.box('trim', x - 0.3, x + 0.3, HALL_LEDGE, 15.75, 0, 0.5);
    for (const s of [-1, 1]) p.limb('trim', [x + s * 0.38, 15.9, 0.2], [x + s * 0.38, 15.9, 1.06], 0.18, 0.18, 7);
    p.box('trim', x - 0.5, x + 0.5, 16.02, 16.3, 0, 1.08);
  }
  p.box('trim', -h, h, 16.3, 16.7, 0, 1);
  p.box('wall', -h + flank, h - flank, 16.7, 19.3, 0, 0.55);
  p.box('trim', -h, h, 19.3, 19.5, 0, 0.86);
  for (const x of [...order, ...[-1, 1].flatMap((s) => [s * (h - flank * 0.3), s * (h - flank * 0.7)])]) {
    p.box('shade', x - 0.3, x + 0.3, 19, 20.05, 0.1, 1.15);
    p.box('trim', x - 0.26, x + 0.26, 17.7, 17.95, 0.1, 0.9);
  }
  p.box('trim', -h, h, 20.05, 20.35, 0, 1.35);
  p.box('trim', -h, h, 20.35, HALL_ROOF, 0, 1.6);
  p.box('trim', -h, h, HALL_ROOF, 21.2, -0.5, 0.8, true);
  p.box('wall', -h + 3.6, h - 3.6, 21.2, 23.3, -0.5, 0.5, true);
  if (square) p.box('trim', -2.2, 2.2, 23.3, 23.7, -0.5, 0.6, true);
  return p;
}

/** plastered rear part of the hall wing on the passage to the inner court */
function passageBay(w: number): Part {
  const p = new Part();
  const h = w / 2;
  p.box('wall', -h, h, STREET, HALL_ROOF, 0, 0.05);
  p.box('trim', -h, h, STREET, 0.8, 0, 0.2);
  p.box('dark', -0.75, 0.75, STREET, 3.7, 0, 0.1);
  for (const s of [-1, 1]) p.box('trim', s * 0.93 - 0.18, s * 0.93 + 0.18, STREET, 3.9, 0, 0.22);
  p.box('trim', -1.1, 1.1, 3.7, 4, 0, 0.24);
  p.pane('glass', 0, 0.62, 4.6, 5.5, 0.09);
  p.arc('trim', 0, 5.5, 0.62, 0.84, 0, 0.2);
  p.box('dark', -0.5, 0.5, 6.7, 7.3, 0, 0.1);
  p.box('trim', -h, h, 7.6, HALL_LEDGE, 0, 0.4);
  p.window(0, 1.2, 8.7, 14, 0.05);
  p.arc('trim', 0, 11.7, 0.6, 0.9, 0, 0.3);
  p.box('trim', -0.6, 0.6, 11.4, 11.75, 0, 0.2);
  p.window(0, 1.2, 15.6, 16.9, 0.05);
  for (const s of [-1, 1]) p.box('trim', s * (h - 0.3) - 0.3, s * (h - 0.3) + 0.3, HALL_LEDGE, 18.6, 0, 0.2);
  p.box('trim', -h, h, 18.6, 19, 0, 0.3);
  p.box('trim', -h, h, HALL_ROOF - 0.7, HALL_ROOF, 0, 0.8);
  return p;
}

/** row of flags leaning out over the entrance */
function flagRow(x0: number, x1: number): Part {
  const p = new Part();
  const n = Math.round((x1 - x0) / 0.62);
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    p.limb('white', [x, 7.7, 0.4], [x, 9.1, 2], 0.03, 0.03, 4);
  }
  return p;
}

/** upper wall, cornice and parapet above a lower neighbour */
function upperWall(w: number): Part {
  const p = new Part();
  const h = w / 2;
  p.box('trim', -h, h, NOBILE - 0.8, NOBILE, 0, 0.5);
  for (let i = 0, n = Math.round(w / 6); i < n; i++) p.box('trim', -h + (i * w) / n + 0.5, -h + ((i + 1) * w) / n - 0.5, 21, 26.4, 0, 0.1);
  p.entablature(-h, h, 0, 0.35);
  for (let i = 0, n = Math.round(w / 4); i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => -h + (k * w) / n);
    p.box('trim', a, a + 1.2, ROOF, PARAPET, -0.25, 0.4, true);
    p.balusters(a + 1.2, b, ROOF, PARAPET, 0.1);
  }
  return p;
}

/** the hall wing on the Heldenplatz and the tall block linking it to the crescent */
function hallWing(): Part {
  const p = new Part();
  const along = (q: Part, x: number, z: number, ry: number) => p.add(q, x, 0, z, ry);
  const WEST = -Math.PI / 2;

  // tall block: corner with the portal, link and garden side
  volume(p, [[63.3, -30.4], [63.3, -40.9], [72.4, -40.9], [72.4, -45.2], [127.1, -45.2], [127.3, -40.2], [131.5, -40.1], [132.4, -24.1], [137.3, -24.4], [137.3, -7.5], [123.9, -7.7], [124.1, -10.4], [70, -10], [70.6, -30.5]], STREET, ROOF, 'slate');
  front(p, [63.3, -40.9], [63.3, -30.4], 1, { order: 'none', quoins: 1.9, turns: 'both', door: 0 });
  along(quoin(1.2, -1), 63.9, -30.4, 0);
  front(p, [72.4, -40.9], [63.3, -40.9], 1, { order: 'none', quoins: 1.6, turns: 'right' });
  along(quoin(4.3), 72.4, -43.05, WEST);
  const slit = new Part();
  slit.window(0, 1, 22.4, 24.4, 0.5);
  along(slit, 72.4, -43.05, WEST);
  along(quoin(1.6), 73.2, -45.2, Math.PI);
  along(upperWall(53), 100.6, -45.2, Math.PI);
  rear(p, [127.3, -40.2], [101, -40.2]);
  front(p, [84.4, -10.05], [123.8, -10.35], 7, { order: 'column', arches: 'gabled' });
  along(pavilion(13.4), 130.6, -7.6, 0);
  front(p, [137.3, -7.5], [137.3, -24.4], 3, { order: 'pilaster', arches: 'gabled', quoins: 1.4 });
  rear(p, [131.8, -24.1], [131.8, -40.1]);
  for (const [x, z, w] of [[63.3, -35.6, 10.5], [67.8, -40.9, 9]] as const) {
    const q = new Part();
    q.balusters(-w / 2 + 1.7, w / 2 - 1.7, ROOF, PARAPET, 0.1);
    along(q, x, z, x < 65 ? WEST : Math.PI);
  }
  slope(p, 'copper', [64, 78, -40.2, -30.8], [67.5, 78, -36.4, -34.6], ROOF + 0.05, 31.4);
  slope(p, 'copper', [73.2, 94, -44.4, -26.6], [77.4, 90.2, -40.6, -28.4], ROOF + 0.1, 34.6);
  p.box('copper', 76.9, 90.7, 34.6, 35, -41.1, -27.9, true);
  slope(p, 'slate', [76.9, 90.7, -41.1, -27.9], [83.7, 83.9, -34.6, -34.4], 35, 37.2);
  p.limb('verdigris', [83.8, 37.1, -34.5], [83.8, 39, -34.5], 0.12, 0.03, 5);
  // long roof: dark toward the hall court, copper toward the garden, with patched sheets in the eastern half
  slope(p, 'slate', [90, 131.4, -43.4, -27.9], [91, 126, -28.6, -28], ROOF + 0.05, 33);
  for (let x = 74; x < 128; x += 2.7) for (let i = 0; i < 4; i++) {
    const y = (k: number) => ROOF + 0.1 + k * 0.85;
    const z = (k: number) => -11.4 - k * 4.1;
    const e = Math.min(x + 2.7, 128);
    p.quad(x > 101 && (i * 5 + Math.round(x * 3)) % 3 === 0 ? 'patch' : 'copper', [x, y(i), z(i)], [e, y(i), z(i)], [e, y(i + 1), z(i + 1)], [x, y(i + 1), z(i + 1)], (i + Math.round(x)) % 2 ? 1 : 0.95);
  }
  p.box('leadLight', 90.5, 95.5, 31, 32.6, -23.6, -19.6, true);
  slope(p, 'copper', [124.5, 136.6, -28, -8.6], [130.3, 130.7, -22, -15.4], ROOF + 0.05, 33.4);
  p.limb('verdigris', [130.5, 33.3, -15.5], [130.5, 36, -15.5], 0.12, 0.03, 5);
  p.box('trim', 63.5, 66.1, PARAPET - 0.1, PARAPET + 0.5, -41.4, -38.8, true);
  for (const x of [99.6, 124.4]) {
    p.lathe('brick', [[2, ROOF], [1.85, 36.2], [2.2, 36.4], [2.2, 37.1], [1.9, 37.3], [0, 37.3]], x, -43.6, 8);
    p.lathe('leadLight', [[1.1, 37.3], [1.1, 38.3], [0.7, 38.7], [0, 38.7]], x, -43.6, 8);
  }

  // hall and the range at its north end
  volume(p, rect(73.9, 100.6, -117.2, -45.2), STREET, HALL_ROOF, 'slate');
  volume(p, rect(100.6, 120.3, -117.2, -95.2), STREET, HALL_ROOF, 'slate');
  volume(p, [[100.6, -95.2], [120.6, -98], [121.4, -85.4], [116.6, -85.3], [118, -80.1], [122, -53.4], [125.3, -51.5], [125.8, -45.2], [100.6, -45.2]], STREET, 10, 'shade');
  const cuts = [-95.3, -89.75, -82.25, -74.75, -67.25, -59.75, -52.25, -45.4];
  for (let i = 0; i < 7; i++) along(hallBay(cuts[i + 1] - cuts[i], i % 2 === 1), 73.9, (cuts[i] + cuts[i + 1]) / 2, WEST);
  volume(p, rect(73, 91.2, -117.2, -95.2), STREET, HALL_ROOF, 'slate');
  along(hallPavilion(22.1, 3.9, true), 72.9, -106.25, WEST);
  along(hallPavilion(18.3, 4.1, false), 82.05, -117.3, Math.PI);
  for (let i = 0; i < 5; i++) along(passageBay(4.26), 91.2 + (i + 0.5) * 4.26, -117.3, Math.PI);
  along(flagRow(-9.6, 9.6), 73.9, -55.2, WEST);
  const ridge = 28.4;
  slope(p, 'copper', [74.6, 87.4, -116.8, -45.4], [87.2, 87.4, -106.2, -49], HALL_ROOF, ridge);
  slope(p, 'slate', [87.3, 100.6, -105, -45.4], [87.3, 87.5, -105, -49], HALL_ROOF, ridge);
  p.quad('slate', [120.3, HALL_ROOF, -116.8], [87.4, HALL_ROOF, -116.8], [87.3, ridge, -106.2], [118, ridge, -106.2]);
  p.quad('tile', [100.4, HALL_ROOF + 0.05, -95.15], [120.3, HALL_ROOF + 0.05, -95.15], [118, ridge + 0.05, -105.95], [87.4, ridge + 0.05, -105.95]);
  // standing seams of the copper
  for (let z = -104; z < -49; z += 1.6) {
    p.limb('copper', [74.6, HALL_ROOF, z], [87.2, ridge, z], 0.1, 0.1, 4);
  }
  p.lathe('verdigris', [[0.1, ridge], [0.3, 28.8], [0.12, 29.2], [0.5, 29.8], [0.3, 30.5], [0.05, 31.2]], 87.3, -106.1, 16);
  // glazed hall in the court
  volume(p, rect(107.6, 118, -80, -54), 10, 11.4, 'slate');
  glassRoof(p, [107.8, 117.8, -79.8, -54.2], [112.6, 113, -79, -55], 11.4, 13.6);
  return p;
}

/** Local +z is downhill. The relief at the foot is sampled by build_steps.
 * Keep the stonework rigid right through model zero. A spare course below
 * the pavement emerges at the low end of a crossfall. */
function flight(p: Part, width: number, length: number, foot: number[], flare = false, landing = TERRACE) {
  const low = Math.min(...foot), high = Math.max(...foot);
  const datum = (low + high) / 2;
  const n = Math.round((landing - datum) / 0.154);
  const h = (landing - datum) / n, run = length / (n - 1);
  const bottom = low - 0.25;
  const courses = n - 1 + Math.max(0, Math.ceil((datum - low - 0.04) / h));
  for (let i = 1; i <= courses; i++) {
    const z = i * run, back = z - run, y = landing - i * h;
    const spread = flare ? Math.max(0, z - 3.35) * 0.48 : 0;
    const w = width / 2 + spread;
    // A recessed bed joint and two small bevels on the projecting nose.
    const r = 0.013 + 0.003 * Math.sin(4.3 * i);
    const bed = i === courses ? bottom : y - h;
    const section = [[z, bed], [z, y - 0.055], [z + 0.017, y - 0.041], [z + 0.017, y - r],
      [z + 0.012, y - 0.004], [z + 0.017 - r, y], [back, y]];
    const count = Math.ceil(w * 2 / 2.2);
    const joint = (j: number) => -w + (j + (j && j < count ? (i % 2 ? 0.22 : -0.22) : 0)) * w * 2 / count;
    for (let j = 0; j < count; j++) {
      const a = joint(j), b = joint(j + 1), tone = 0.94 + 0.045 * Math.sin(13 * i + 19 * j);
      for (let k = 1; k < section.length; k++) {
        const [v, t] = section[k - 1], [u, l] = section[k];
        p.quad('grey', [a, t, v], [b, t, v], [b, l, u], [a, l, u], tone * (k === 2 ? 0.68 : 1));
        if (j) p.quad('joint', [a, t + 0.001, v + 0.001], [a + 0.009, t + 0.001, v + 0.001], [a + 0.009, l + 0.001, u + 0.001], [a, l + 0.001, u + 0.001], 0.74);
      }
    }
    for (const s of [-1, 1]) {
      const x = s * w;
      for (let k = 1; k < section.length; k++) {
        const [v, t] = section[k - (s > 0 ? 0 : 1)], [u, l] = section[k - (s > 0 ? 1 : 0)];
        p.tri('grey', [x, bottom, back], [x, t, v], [x, l, u], 0.89);
      }
      if (bed > bottom) p.tri('grey', [x, bottom, back], [x, s > 0 ? bed : bottom, z], [x, s > 0 ? bottom : bed, z], 0.89);
    }
    if (spread) p.quad('grey', [w, bottom, back], [-w, bottom, back], [-w, y, back], [w, y, back]);
  }
  for (const s of [-1, 1]) {
    const x = s * (width / 2 + 0.32), end = flare ? 3.3 : length - 0.5;
    const cap = landing + 0.34, toe = cap - end * h / run;
    p.cheek('rustic', x, 0.68, [[0, bottom], [end, bottom], [end, toe], [0, cap]]);
    p.cheek('trim', x, 0.8, [[0, cap], [end, toe], [end, toe + 0.14], [0, cap + 0.14]]);
    p.box('rustic', x - 0.45, x + 0.45, bottom, toe + 0.22, end - 0.72, end + 0.15, true);
    p.box('trim', x - 0.5, x + 0.5, toe + 0.22, toe + 0.34, end - 0.77, end + 0.2, true);
  }
}

/** raised walk before the garden front, with two side stairs and the great stair on the axis */
function gardenTerrace(p: Part, stairs: Part) {
  const y = TERRACE;
  const rail = (x0: number, x1: number, z0: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const q = new Part();
    const n = Math.max(1, Math.round(L / 4.2));
    q.balusters(-L / 2, L / 2, y, y + 1.05, 0, 0.45);
    for (let i = 0; i <= n; i++) q.box('trim', -L / 2 + (i * L) / n - 0.3, -L / 2 + (i * L) / n + 0.3, y, y + 1.15, -0.3, 0.3, true);
    p.add(q, (x0 + x1) / 2, 0, (z0 + z1) / 2, Math.atan2(-(z1 - z0), x1 - x0));
  };
  volume(p, rect(-70, 70, 36.9, 43.6), STREET, y, 'shade', 'trim');
  volume(p, rect(-18.4, 18.4, 43.5, 52.2), STREET, y, 'shade', 'trim');
  for (const s of [-1, 1]) {
    const pair = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
    volume(p, rect(...pair(9.6, 18.4), 52.1, 55.2), STREET, y, 'shade', 'trim');
    rail(...pair(18.4, 37), 43.4, 43.4);
    rail(...pair(43.6, 69.8), 43.4, 43.4);
    rail(s * 18.2, s * 18.2, 43.6, 55);
    rail(...pair(9.8, 18.2), 55, 55);
    const side = new Part();
    flight(side, 5.4, 6.4, s < 0 ? feet.west : feet.east);
    stairs.add(side, s * 40.3, 0, 43.6);
    rail(s * 69.8, s * 69.8, 38.4, 43.2);
    // low openings of the basement behind the walk
    for (let x = 21; x < 69; x += 3.9) if (x < 35.5 || x > 45) p.pair('dark', x - 0.45, x + 0.45, 0.8, 1.5, 43.5, 43.65);
    p.box('trim', s * 9.6 - 0.8, s * 9.6 + 0.8, STREET, y + 0.4, 53.4, 55.4, true);
  }
  const central = new Part();
  flight(central, 17.6, 6.6, feet.garden, true);
  stairs.add(central, 0, 0, 52.2);
}

// ---------------------------------------------------------------- assembly

/** materials a Part is drawn with */
export function partMaterials() {
  const stone = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.84 });
  const gold = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.34, metalness: 0.55, emissive: new THREE.Color('#5a3c08'), emissiveIntensity: 0.5 });
  const glass = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, emissive: new THREE.Color('#ffbd5c'), emissiveIntensity: 0 });
  glass.defines = { ...glass.defines, USE_UV: '', G_CASEMENT: '' };
  mark(glass, 'G_PANES', 'G_PANE');
  const tile = laidByHand(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, map: roofTiles() }), 16, 18);
  const seam = laidByHand(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, map: roofSeams() }), 0, 0, 0.6);
  const limestone = copyMaterial(stone);
  limestone.defines = { ...stone.defines, G_MINERAL: rock.limestone };
  return { stone, gold, glass, tile, seam, limestone };
}

/** meshes of a Part that belongs to the building with index b */
const TILED = new Set<Tint>(['tile', 'tileBrown']);
const SEAMED = new Set<Tint>(['copper', 'patch']);
export function partMeshes(part: Part, { stone, gold, glass, tile, seam, limestone }: ReturnType<typeof partMaterials>, b: number, palette = TINT_RGB): THREE.Mesh[] {
  const meshes: THREE.Mesh[] = [];
  const { count: total, pos: pPos, tint: pTint, light: pLight, nor: pNor } = part.raw;
  const kindOf = TINT_LIST.map((t) => (palette === BURG_RGB && LIMESTONE[t] ? 6 : t === 'letter' ? 5 : t === 'gold' || t === 'hour' || t === 'minute' ? 3 : t === 'glass' ? 4 : TILED.has(t) ? 1 : SEAMED.has(t) ? 2 : 0));
  const mats = [stone, tile, seam, gold, glass, stone, limestone];
  const counts = mats.map(() => 0);
  for (let i = 0; i < total; i++) counts[kindOf[pTint[i]]]++;
  for (let mIdx = 0; mIdx < mats.length; mIdx++) {
    const count = counts[mIdx];
    if (!count) continue;
    const mat = mats[mIdx];
    const pos = new Float32Array(count * 9), col = new Float32Array(count * 9);
    const softAt: number[] = [];
    const softSrc: number[] = [];
    let to = 0;
    for (let i = 0; i < total; i++) {
      const tid = pTint[i];
      if (kindOf[tid] !== mIdx) continue;
      const base = i * 9;
      if (pNor[base] | pNor[base + 1] | pNor[base + 2] | pNor[base + 3] | pNor[base + 4] | pNor[base + 5] | pNor[base + 6] | pNor[base + 7] | pNor[base + 8]) {
        softAt.push(to);
        softSrc.push(base);
      }
      if (tid === TINT_ID.hour || tid === TINT_ID.minute) handCorner(pos, to / 3, tid === TINT_ID.minute);
      const rgb = palette[tid], l = pLight[i];
      const r = rgb[0] * l, g = rgb[1] * l, bl = rgb[2] * l;
      for (let k = 0; k < 9; k += 3) {
        pos[to] = pPos[base + k];
        pos[to + 1] = pPos[base + k + 1];
        pos[to + 2] = pPos[base + k + 2];
        col[to] = r;
        col[to + 1] = g;
        col[to + 2] = bl;
        to += 3;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    if (mat === glass) {
      const uv = new Float32Array(count * 6).fill(UNMAPPED);
      plainGlass(pos, uv, col);
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    geo.computeVertexNormals();
    const normals = geo.getAttribute('normal').array;
    for (let s = 0; s < softAt.length; s++) {
      const at = softAt[s], src = softSrc[s];
      for (let k = 0; k < 9; k++) normals[at + k] = pNor[src + k] / 127;
    }
    // coverings lie along the eaves and up the slope, in metres
    if (mat === tile || mat === seam) {
      const uv = new Float32Array(count * 6);
      for (let i = 0, k = 0; i < pos.length; i += 3) {
        const [nx, nz] = [normals[i], normals[i + 2]];
        const l = Math.hypot(nx, nz);
        const [ux, uz] = l > 0.03 ? [nz / l, -nx / l] : [1, 0];
        uv[k++] = pos[i] * ux + pos[i + 2] * uz;
        uv[k++] = l > 0.03 ? pos[i + 1] / l : pos[i + 2];
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    }
    const mesh = new THREE.Mesh(geo, fitHands(pos, geo, mat));
    // Painted strokes sit just 2 cm off their backing. They must not be
    // welded into the masonry or cast a shadow over the inscription.
    mesh.receiveShadow = true;
    mesh.castShadow = mIdx !== 5;
    if (mIdx === 5) mesh.name = 'inscription';
    tagMesh(mesh, () => b);
    meshes.push(mesh);
  }
  part.free();
  return meshes;
}

export function buildNeueBurg(data: CityData): HeroModuleResult {
  const group = new THREE.Group();
  group.name = 'hero-neue-burg';
  group.position.set(ORIGIN[0], 0, ORIGIN[1]);
  group.rotation.y = TURN;

  const crescent = new Part();
  const centre = new Part();
  const garden = new Part();
  const corps = new Part();

  const arcAt = (a: number, r: number): [number, number] => [Math.sin(a) * r, ARC_Z + Math.cos(a) * r];
  const onArc = (q: Part, a: number) => crescent.add(q, arcAt(a, ARC_R)[0], 0, arcAt(a, ARC_R)[1], Math.PI + a);
  const window = archBay();
  const niche = nichePier(0);
  for (const s of [-1, 1] as const) {
    for (let i = 0; i < 10; i++) onArc(i ? niche : nichePier(s), s * (NICHE_0 + i * BAY));
    for (let i = 0; i < 9; i++) onArc(window, s * (NICHE_0 + (i + 0.5) * BAY));
    onArc(endPier(s > 0 ? -1 : 1), s * (NICHE_0 + 9 * BAY));
    const end = NICHE_0 + 9 * BAY + 0.036;
    const back: Ring = [];
    for (let i = 0; i <= 14; i++) back.push(arcAt(s * (0.12 + ((end - 0.12) * i) / 14), ARC_R + 1.7));
    const court: Ring = s > 0
      ? [[70.4, -30.4], [69.9, -9.8], [84.2, -10.1], [84.1, 18.2], [66.7, 18.2], [66.9, 0.2], [63, 3.3], [59, 6.2], [54.7, 9], [50.2, 11.6], [50.2, 18.2], [38.4, 18.2], [38.5, 7.5], [33, 9.6], [27, 11.6], [20.2, 13.3], [13.6, 14.5], [13.5, 18.2], [9, 18.2]]
      : [[-70.6, -29.7], [-70.6, -3.4], [-66, 0.6], [-60.9, 4.6], [-56.8, 7.5], [-52.7, 9.9], [-50, 11.3], [-50, 18.2], [-38.4, 18.2], [-38.3, 7.4], [-33.8, 9.3], [-25.5, 12], [-19.5, 13.5], [-13.4, 14.4], [-13.5, 18.2], [-9, 18.2]];
    volume(crescent, [...back, ...court], STREET, ROOF + 0.05, 'slate');
    // strip of roof behind the parapet
    for (let i = 0; i < 14; i++) {
      const a = [i, i + 1].map((k) => s * (0.12 + ((end - 0.12) * k) / 14)).sort((x, y) => x - y);
      const q = (t: number, r: number, y: number): V3 => [arcAt(t, r)[0], y, arcAt(t, r)[1]];
      crescent.quad('slate', q(a[0], ARC_R, ROOF + 0.02), q(a[0], ARC_R + 9.5, ROOF + 1.2), q(a[1], ARC_R + 9.5, ROOF + 1.2), q(a[1], ARC_R, ROOF + 0.02));
      crescent.quad('leadLight', q(a[1], ARC_R + 9.5, ROOF), q(a[1], ARC_R + 9.5, ROOF + 1.2), q(a[0], ARC_R + 9.5, ROOF + 1.2), q(a[0], ARC_R + 9.5, ROOF));
    }
  }
  // courtyard walls, seen from above
  rear(crescent, [50.2, 11.6], [66.9, 0.2]);
  rear(crescent, [13.6, 14.5], [38.5, 7.5]);
  rear(crescent, [-38.3, 7.4], [-13.4, 14.4]);
  rear(crescent, [-70.6, -3.4], [-50, 11.3]);
  front(crescent, [84.2, 18], [84.2, -10], 4, { order: 'pilaster', arches: 'gabled' });

  // garden wing
  volume(garden, rect(-70.7, 70.3, 18, 37), STREET, ROOF, 'slate');
  // the end pavilions are open behind their columns
  for (const [a, b] of [[70.3, 84.1], [-84.6, -70.7]]) {
    volume(garden, rect(a, b, 18, 38.3), STREET, NOBILE, 'trim');
    volume(garden, rect(a, b, 18, 38.2 - LOGGIA), NOBILE, ROOF, 'slate');
    volume(garden, rect(a, a + 1.4, 34, 38.3), NOBILE, ROOF, 'trim');
    volume(garden, rect(b - 1.4, b, 34, 38.3), NOBILE, ROOF, 'trim');
    garden.quad('slate', [a, ROOF, 38.3], [b, ROOF, 38.3], [b, ROOF, 34], [a, ROOF, 34]);
  }
  for (const [a, b] of [[10.4, 70.3], [-70.7, -10.4]]) {
    front(garden, [a + (a > 0 ? 0.4 : 0), 37], [b - (a > 0 ? 0 : 0.4), 37], 9, { order: 'column', arches: 'alternate', gables: 'alternate', terrace: true });
    for (let i = 0; i < 24; i++) {
      const [x, y] = [i, i + 1].map((k) => a + ((b - a) * k) / 24);
      garden.quad('copper', [x, ROOF + 0.1, 36.5], [y, ROOF + 0.1, 36.5], [y, 32.4, 27.4], [x, 32.4, 27.4], i % 2 ? 1 : 0.92);
    }
    garden.quad('shade', [b, ROOF, 27.4], [a, ROOF, 27.4], [a, 32.4, 27.4], [b, 32.4, 27.4]);
  }
  const end = pavilion(13.8, true);
  garden.add(end, 77.2, 0, 38.3);
  garden.add(end, -77.6, 0, 38.3);
  slope(garden, 'copper', [71.2, 83.3, -11, 37], [77.1, 77.3, -11, 31], ROOF + 0.05, 34);
  garden.limb('verdigris', [77.2, 33.9, 31], [77.2, 37.4, 31], 0.12, 0.03, 5);
  front(garden, [84.1, 38.3], [84.1, 18], 3, { order: 'pilaster', arches: 'gabled', quoins: 1.4 });
  front(garden, [-84.6, 19.4], [-84.6, 38.3], 2, { order: 'pilaster', arches: 'gabled', quoins: 1.8 });
  const stairs = new Part();
  gardenTerrace(garden, stairs);

  // Corps de Logis
  volume(corps, rect(-137.5, -70.6, -41.6, 19.2), STREET, ROOF, 'slate');
  volume(corps, rect(-70.7, -63.3, -41.5, -30.4), STREET, ROOF, 'slate');
  front(corps, [-84, -41.6], [-123.5, -41.6], 7, { order: 'column', gables: 'middle', brackets: true });
  front(corps, [-123.7, 19.2], [-84.7, 19.2], 7, { order: 'column' });
  // Ringstrasse: nine bays between coupled columns at the corners
  const ring = 6.222;
  const strip = 2.55;
  const blind = (68.5 - 9 * ring) / 2 - strip;
  for (const s of [-1, 1] as const) {
    corps.add(quoin(strip), -137.5, 0, -11.15 + s * (34.25 - strip / 2), -Math.PI / 2);
    corps.add(ringEnd(blind, s), -137.5, 0, -11.15 + s * (4.5 * ring + blind / 2), -Math.PI / 2);
  }
  front(corps, [-137.5, -11.15 - 4.5 * ring], [-137.5, -11.15 + 4.5 * ring], 9, { order: 'column', gables: 'middle', brackets: true });
  front(corps, [-63.3, -41.5], [-70.6, -41.5], 1, { order: 'none', quoins: 1.6, turns: 'left' });
  front(corps, [-63.3, -30.4], [-63.3, -41.5], 1, { order: 'none', quoins: 1.9, turns: 'both', door: 0 });
  corps.add(quoin(1.6, 1), -64.1, 0, -30.4);
  for (const x of [-77.2, -130.4]) {
    volume(corps, rect(x - 6.7, x + 6.7, -45.4, -41), STREET, ROOF, 'slate');
    corps.add(pavilion(13.4), x, 0, -45.4, Math.PI);
  }
  volume(corps, rect(-137.5, -123.7, 19, 23.1), STREET, ROOF, 'slate');
  corps.add(pavilion(13.8), -130.6, 0, 23.1);
  front(corps, [-123.7, 23.1], [-123.7, 19.6], 1, { order: 'none' });
  front(corps, [-70.5, -41.5], [-70.5, -45.4], 1, { order: 'none' });
  // slate roofs of the four wings around the covered court
  slope(corps, 'slate', [-136.6, -124, -45, 22.8], [-130.4, -130.2, -39, 16.5], ROOF + 0.1, 34.8);
  slope(corps, 'slate', [-83.7, -71.2, -45, 37.7], [-77.6, -77.4, -39, 31], ROOF + 0.1, 34.8);
  const lean = (z0: number, z1: number) => {
    const [a, b] = z0 < z1 ? [-124.4, -83.2] : [-83.2, -124.4];
    corps.quad('slate', [b, ROOF + 0.1, z0], [a, ROOF + 0.1, z0], [a, 33.6, z1], [b, 33.6, z1]);
  };
  lean(-40.8, -31.6);
  lean(18.4, 8.6);
  volume(corps, rect(-124.2, -83.6, -31.7, 8.7), ROOF, 33.4, 'slate', 'brick');
  for (const [x0, x1, z0, z1] of [[-124.3, -83.5, -31.8, -31.2], [-124.3, -83.5, 8.2, 8.8], [-124.3, -123.7, -31.8, 8.8], [-84.1, -83.5, -31.8, 8.8]]) corps.box('trim', x0, x1, 33.2, 33.9, z0, z1, true);
  slope(corps, 'slate', [-122.6, -85.2, -30.2, 7.2], [-113, -95, -20.5, -2.5], 33.4, 38);
  glassRoof(corps, [-113, -95, -20.5, -2.5], [-108.6, -99.4, -16.1, -6.9], 38, 40);
  corps.box('leadLight', -108.4, -99.6, 40, 40.5, -15.9, -7.1, true);
  glassRoof(corps, [-108.8, -99.2, -16.3, -6.7], [-104.1, -103.9, -11.6, -11.4], 40.5, 42.6);
  corps.lathe('verdigris', [[0.5, 42.4], [0.3, 43], [0.4, 43.4], [0.08, 43.8], [0.03, 46]], -104, -11.5, 16);
  glassRoof(corps, [-95, -86.4, -30.6, -23.6], [-91, -90.4, -27.4, -26.8], 34.6, 35.6);
  glassRoof(corps, [-121.4, -116, -4.2, 3.6], [-118.9, -118.5, -0.6, 0], 34.6, 35.6);
  glassRoof(corps, [-82.2, -74.2, -24.6, -15.6], [-78.3, -78.1, -21, -19], 34.4, 35.4);
  for (const [x, z] of [[-130.3, -39], [-130.3, 16.5], [-77.5, -39], [-77.5, 31]]) {
    corps.limb('verdigris', [x, 34.7, z], [x, 39, z], 0.16, 0.03, 5);
    corps.ball('verdigris', [x, 35.6, z], 0.28, 14);
  }
  // low terrace before the middle of the front
  volume(corps, rect(-112.2, -95.3, -48.2, -41.6), STREET, BASE, 'trim', 'rustic');
  const rail = new Part();
  rail.balusters(-8.2, 8.2, BASE, 5.3, 0, 0.55);
  corps.add(rail, -103.75, 0, -47.9, Math.PI);
  // pedestal on the corner beside the concave front
  corps.box('trim', -66.1, -63.5, PARAPET - 0.1, PARAPET + 0.5, -41.4, -38.8, true);

  // centre
  volume(centre, rect(-10.1, 10.1, 2.6, 40.4), STREET, 36, 'slate');
  volume(centre, rect(-9.7, 9.7, 2, 40), 36, 41.6, 'slate');
  centre.box('joint', -10.1, -3.3, NOBILE, 36, 0, 2.7, true);
  centre.box('joint', 3.3, 10.1, NOBILE, 36, 0, 2.7, true);
  centre.box('wall', -3.4, 3.4, 30.2, 36, 0.2, 2.7);
  centre.add(nicheBack(), 0, 0, 2.6, Math.PI);
  centre.add(heldenplatzCentre(), 0, 0, 0, Math.PI);
  centre.add(gardenCentre(), 0, 0, 40.4);
  const flank = new Part();
  topCornice(flank, -20.5, 20.5, -0.3, 0.2);
  flank.box('trim', -20, 20, 40.4, 40.75, -0.4, 0.05);
  for (let i = -3; i <= 3; i++) {
    flank.box('trim', i * 6 - 0.6, i * 6 + 0.6, 36, 42, -0.6, 0.2, true);
    flank.ball('trim', [i * 6, 42.35, -0.2], 0.5, 18);
  }
  flank.blocks(-20, 20, PARAPET + 0.4, 32.95, 0, 0.18);
  for (const s of [-1, 1]) {
    centre.add(flank, s * 10.1, 0, 20.3, (s * Math.PI) / 2);
    const q = new Part();
    q.blocks(-1.4, 1.4, NOBILE, 32.95, 0, 0.24);
    centre.add(q, s * 10.1, 0, 1.4, (s * Math.PI) / 2);
    centre.add(q, s * 10.1, 0, 38.8, (s * Math.PI) / 2);
  }
  slope(centre, 'leadLight', [-9.2, 9.2, 26, 39], [-3, 3, 30, 35], 41.6, 43);
  glassRoof(centre, [-8.4, 8.4, 3.6, 26], [-0.4, 0.4, 11.5, 25.8], 41.6, 44.6);
  // flagpole behind the eagle
  centre.limb('leadLight', [0, 42, 2.2], [0, 51, 2.2], 0.1, 0.05, 5);

  // porch toward the Heldenplatz: gate, balcony, drive
  const sill = 2.2;
  volume(centre, [[-10, 0], [10, 0], [10, -15.6], [5.4, -15.6], [5.4, -15.7], [-5.4, -15.7], [-5.4, -15.6], [-10, -15.6]], 14.4, NOBILE, 'trim', 'trim');
  volume(centre, rect(-7.6, 7.6, -13, -0.5), STREET, 14.4, 'dark', 'dark');
  centre.add(gate(10, 5.4, 1.6, sill), 0, 0, -17.2, Math.PI);
  for (const s of [-1, 1]) centre.add(porchSide(15.6, 2.4, sill), s * 10, 0, -7.8, (s * Math.PI) / 2);
  const frontSteps = new Part();
  // The laser profile levels out at 1.6 m for nearly three metres.
  // The 2026 ground model also has the landing, but smooths the bottom risers.
  const landing = 1.6, lip = -22.5, length = lip - SQUARE_FOOT;
  flight(frontSteps, 18.8, length, feet.square, false, landing);
  stairs.add(frontSteps, 0, 0, lip, Math.PI);
  stairs.box('grey', -9.4, 9.4, STREET, landing, lip, -19.45, true);
  for (let i = 0; i < 3; i++) {
    const z = -19.45 + i * 0.35;
    stairs.box('grey', -9.4, 9.4, STREET, landing + (i + 1) * (sill - landing) / 4, z, z + 0.35, true);
  }
  for (const s of [-1, 1]) {
    const x = s * 9.72;
    stairs.box('rustic', x - 0.34, x + 0.34, STREET, 1.94, lip, -18.4, true);
    stairs.box('trim', x - 0.4, x + 0.4, 1.94, 2.08, lip, -18.4, true);
    stairs.box('rustic', x - 0.55, x + 0.55, STREET, 2.85, lip - 0.56, lip + 0.56, true);
    stairs.box('trim', x - 0.63, x + 0.63, 2.85, 3.04, lip - 0.64, lip + 0.64, true);
    stairs.lathe('trim', [[0.36, 3.04], [0.36, 3.19], [0.25, 3.25], [0.21, 4.25], [0.3, 4.34], [0.3, 4.5]], x, lip, 12);
    stairs.lathe('iron', [[0.31, 4.5], [0.3, 4.58], [0.12, 4.64], [0.09, 5.42]], x, lip, 12);
    for (let j = 0; j < 5; j++) {
      const u = x + (j < 4 ? 0.55 * Math.cos(j * Math.PI / 2) : 0);
      const z = lip + (j < 4 ? 0.55 * Math.sin(j * Math.PI / 2) : 0);
      const y = j < 4 ? 5.08 : 5.76;
      stairs.limb('iron', [x, 4.48, lip], [u, y - 0.21, z], 0.055, 0.08, 8);
      stairs.lathe('iron', [[0.08, y - 0.23], [0.18, y - 0.18]], u, z, 6);
      stairs.lathe('pane', [[0.18, y - 0.18], [0.24, y + 0.25]], u, z, 6);
      stairs.lathe('iron', [[0.26, y + 0.25], [0.26, y + 0.3], [0.04, y + 0.45], [0, y + 0.54]], u, z, 6);
    }
    const u = s * 8.68;
    stairs.limb('iron', [u, 1.07, SQUARE_FOOT], [u, 2.56, lip], 0.026, 0.026, 8);
    for (let j = 0; j <= 3; j++) {
      const y = 1.07 + 1.49 * j / 3, z = SQUARE_FOOT + 0.03 + (length - 0.03) * j / 3;
      stairs.limb('iron', [u, y - 1.06, z], [u, y, z], 0.02, 0.02, 6);
    }
  }
  centre.box('grey', -9.4, 9.4, STREET, sill, -18.4, -14, true);
  // The drives and the front flight stand on the same rigid base. Their feet
  // follow the crossfall of the square, measured by scripts/build_steps.mjs.
  for (const { side, sections } of RAMPS) {
    const foot = side < 0 ? feet.rampWest : feet.rampEast;
    const last = sections.length - 1;
    const edge = (i: number, k: number) => {
      const [x, z] = sections[i][k];
      const a = sections[Math.max(i - 1, 0)][k], b = sections[Math.min(i + 1, last)][k];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const sign = side * (k ? -1 : 1), q = sign / Math.hypot(dx, dz);
      const t = Math.max(0, i - 4) / (last - 4);
      // Most of the drop is just below the landing. The final turn
      // runs almost level with the forecourt.
      const y = sill + (foot[k] - sill - 0.012) * t - 0.27 * Math.sin(Math.PI * t);
      return (offset: number, up: number): V3 => [x - dz * q * offset, up === -Infinity ? -1.12 : y + up, z + dx * q * offset];
    };
    const face = (sign: number, m: Tint, a: V3, b: V3, c: V3, d: V3, light = 1) => {
      if (sign > 0) stairs.quad(m, a, b, c, d, light);
      else stairs.quad(m, d, c, b, a, light);
    };
    // Cross section from the outer foot over the coping to the inner kerb.
    const profile: [number, number, Tint][] = [
      [-0.32, -Infinity, 'rustic'], [-0.32, 0.12, 'grey'], [-0.27, 0.17, 'rustic'],
      [-0.27, 0.96, 'joint'], [-0.33, 1.01, 'trim'], [-0.35, 1.03, 'trim'],
      [-0.35, 1.13, 'trim'], [-0.33, 1.15, 'trim'], [0.33, 1.15, 'trim'],
      [0.35, 1.13, 'trim'], [0.35, 1.03, 'shade'], [0.27, 0.96, 'rustic'],
      [0.27, 0.14, 'grey'], [0.56, 0.14, 'grey'], [0.59, 0.11, 'shade'], [0.59, -0.03, 'shade'],
    ];
    // Close the ends under the piers and at the landing. Split the profile at
    // each overhang so that the cap does not cut across the recessed shaft.
    for (const i of [0, last]) for (const k of [0, 1]) {
      const at = edge(i, k), sign = side * (k ? -1 : 1) * (i ? 1 : -1);
      const cap = (a: number, ...rest: number[]) => {
        const p = (j: number) => at(profile[j][0], profile[j][1]);
        for (let j = 1; j < rest.length; j++) {
          const b = p(rest[j - 1]), c = p(rest[j]);
          stairs.tri('rustic', p(a), sign > 0 ? b : c, sign > 0 ? c : b);
        }
      };
      face(sign, 'rustic', at(-0.32, -Infinity), at(-0.32, 0.12), at(0.27, 0.14), at(0.27, -Infinity));
      cap(12, 1, 2, 3, 11);
      cap(11, 3, 4, 5, 10);
      cap(5, 6, 9, 10);
      cap(6, 7, 8, 9);
      face(sign, 'grey', at(0.27, -0.03), at(0.27, 0.14), at(0.59, 0.11), at(0.59, -0.03));
      cap(12, 13, 14);
    }
    for (let i = 0; i < last; i++) {
      const a = edge(i, 0), b = edge(i, 1), c = edge(i + 1, 1), d = edge(i + 1, 0);
      face(side, 'grey', a(0.48, 0), b(0.48, 0), c(0.48, 0), d(0.48, 0), 0.77);
      for (const k of [0, 1]) {
        const from = k ? b : a, to = k ? c : d;
        for (let j = 1; j < profile.length; j++) {
          const [u, v, m] = profile[j - 1], [w, y] = profile[j];
          face(k ? -side : side, m, from(u, v), from(w, y), to(w, y), to(u, v), 0.97 + 0.025 * Math.sin(8 * i + k));
        }
      }
    }
  }
  // porch toward the Burggarten
  centre.add(gardenGate(10.8), 0, 0, 43.4);
  volume(centre, rect(-10.8, 10.8, 38, 42.2), 14.4, NOBILE, 'trim', 'trim');

  const hall = hallWing();

  const mats = partMaterials();

  const indexOf = (id: string) => data.buildings.findIndex((b) => b.id === id);
  for (const [part, id] of [[crescent, IDS.crescent], [centre, IDS.centre], [garden, IDS.garden], [corps, IDS.corps], [hall, IDS.hall]] as const) group.add(...partMeshes(part, mats, indexOf(id), BURG_RGB));

  for (const mesh of partMeshes(stairs, mats, indexOf(IDS.garden), BURG_RGB)) {
    mesh.userData.rigid = true;
    group.add(mesh);
  }
  return { group, emissiveMaterials: [mats.glass], skipIds: Object.values(IDS) };
}
