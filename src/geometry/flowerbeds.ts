import * as THREE from 'three';
import { setShapes } from '../render/detail';
import { mark } from '../render/shading';
import type { Pt2 } from '../types';
import { rng } from './life/kit';
import { bush, hedge, plantMat } from './trees';
import { Growing } from './growing';

/**
 * Flower beds and shrubberies as they are: a low stone edge, heaped soil, and plants one by one. Low cushions run along the edge,
 * a second colour behind them, and tulips in spring or sage in summer stand in the middle; in winter some evergreens are left.
 */

type V = [number, number, number];
export interface Bed {
  outer: Pt2[];
  holes: Pt2[][];
  y: number;
  shrubs: boolean;
  /** Clear width of an independently modelled border around grass and herbs. */
  wild?: number;
  formal?: boolean;
  strauss?: boolean;
}
type Time = 'spring' | 'summer' | 'autumn' | 'winter';

/** triangles with a colour at every corner */
export class Petals {
  private readonly pos: number[] = [];
  private readonly nrm: number[] = [];
  private readonly col: number[] = [];
  private readonly c = new THREE.Color();
  tri(a: V, b: V, c: V, n: V, tones: [string, string, string], gain = 1): void {
    const l = Math.hypot(...n) || 1;
    [a, b, c].forEach((p, i) => {
      this.pos.push(...p);
      this.nrm.push(n[0] / l, n[1] / l, n[2] / l);
      this.c.set(tones[i]).multiplyScalar(gain);
      this.col.push(this.c.r, this.c.g, this.c.b);
    });
  }
  /** a leaf or petal that bends over: from its foot along `a`, `long` metres, rising by `up` and falling by `sag` */
  leaf(foot: V, a: number, long: number, wide: number, up: number, sag: number, low: string, high: string, steps = 3): void {
    const s = Math.sin(a),
      c = Math.cos(a);
    const at = (t: number, side: number): V => {
      const w = wide * 0.5 * side * Math.sin(Math.PI * Math.min(0.96, 0.16 + 0.84 * t)) ** 0.8,
        out = long * t;
      return [foot[0] + s * out + c * w, foot[1] + up * t - sag * t * t, foot[2] + c * out - s * w];
    };
    const n: V = [s * -0.35, 1, c * -0.35];
    for (let k = 0; k < steps; k++) {
      const t0 = k / steps,
        t1 = (k + 1) / steps,
        tone = (t: number) => (t > 0.45 ? high : low);
      if (k === steps - 1) this.tri(at(t0, -1), at(t0, 1), at(1, 0), n, [tone(t0), tone(t0), high]);
      else {
        this.tri(at(t0, -1), at(t0, 1), at(t1, 1), n, [tone(t0), tone(t0), tone(t1)]);
        this.tri(at(t0, -1), at(t1, 1), at(t1, -1), n, [tone(t0), tone(t1), tone(t1)]);
      }
    }
  }
  stem(from: V, to: V, r: number, tone: string): void {
    for (let k = 0; k < 3; k++) {
      const [a, b] = [(k * 2 * Math.PI) / 3, ((k + 1) * 2 * Math.PI) / 3],
        n: V = [Math.sin((a + b) / 2), 0.3, Math.cos((a + b) / 2)];
      const p = (q: V, u: number): V => [q[0] + Math.sin(u) * r, q[1], q[2] + Math.cos(u) * r];
      this.tri(p(from, a), p(from, b), p(to, b), n, [tone, tone, tone]);
      this.tri(p(from, a), p(to, b), p(to, a), n, [tone, tone, tone]);
    }
  }
  /** an open flower of five petals around a yellow or dark eye, facing `n` */
  blossom(at: V, n: V, r: number, tone: string, rim: string, eye: string, petals = 5): void {
    const l = Math.hypot(...n),
      [nx, ny, nz] = n.map((v) => v / l);
    const ux = ny,
      uy = -nx,
      ul = Math.hypot(ux, uy) || 1,
      u: V = [ux / ul, uy / ul, 0];
    const v: V = [ny * u[2] - nz * u[1], nz * u[0] - nx * u[2], nx * u[1] - ny * u[0]];
    const p = (a: number, d: number, h: number): V =>
      [0, 1, 2].map((k) => at[k] + (u[k] * Math.cos(a) + v[k] * Math.sin(a)) * d + [nx, ny, nz][k] * h) as V;
    for (let k = 0; k < petals; k++) {
      const a = (k * 2 * Math.PI) / petals,
        w = (0.62 * Math.PI) / petals;
      const [q0, q1, q2, q3] = [p(a, r * 0.12, 0), p(a - w, r * 0.8, r * 0.16), p(a, r, r * 0.05), p(a + w, r * 0.8, r * 0.16)];
      const lean: V = [n[0] - (q2[0] - at[0]) * 4, n[1] - (q2[1] - at[1]) * 4, n[2] - (q2[2] - at[2]) * 4];
      this.tri(q0, q1, q2, lean, [tone, rim, rim]);
      this.tri(q0, q2, q3, lean, [tone, rim, rim]);
    }
    for (let k = 0; k < 3; k++)
      this.tri(p((k * 2 * Math.PI) / 3, r * 0.2, r * 0.1), p(((k + 1) * 2 * Math.PI) / 3, r * 0.2, r * 0.1), p(0, 0, r * 0.22), n, [
        eye,
        eye,
        eye,
      ]);
  }
  /** Zonal pelargonium leaves fold along seven pale veins. */
  roundLeaf(at: V, a: number, r: number, tilt: number, gain: number, bronze = false): void {
    const edge = (j: number, reach = 1): V => {
      const t = (j * Math.PI) / 14,
        c = Math.cos(t);
      const d = r * reach * (0.93 + 0.07 * Math.cos(7 * t)) * (1 - 0.36 * Math.max(0, -c) ** 8);
      return [at[0] + Math.sin(a + t) * d, at[1] + d * (tilt * c + 0.16 + 0.09 * Math.sin(7 * t)), at[2] + Math.cos(a + t) * d];
    };
    const low = bronze ? '#54362a' : '#344322',
      tip = bronze ? '#946042' : '#77943b';
    for (let j = 0; j < 28; j++) {
      const t = a + ((j + 0.5) * Math.PI) / 14,
        fold = 0.32 * Math.cos(((j + 0.5) * Math.PI) / 2);
      const n: V = [fold * Math.cos(t) - tilt * Math.sin(a), 1, -fold * Math.sin(t) - tilt * Math.cos(a)];
      this.tri(at, edge(j), edge(j + 1), n, [low, tip, tip], gain);
      if (j % 4 === 0) {
        const ridge = edge(j, 0.86);
        ridge[1] += 0.0006;
        const base: V = [at[0], at[1] + 0.0008, at[2]];
        this.tri(base, [base[0] + 0.001 * Math.cos(t), base[1], base[2] - 0.001 * Math.sin(t)], ridge, n, ['#bac571', '#94a150', tip], gain);
      }
    }
  }
  /** Florets in the foreground have rounded, overlapping petals and a deep throat. */
  floret(at: V, axis: V, r: number, base: string, rim: string, age: number): void {
    const w = new THREE.Vector3(...axis).normalize(),
      u = new THREE.Vector3(0, 0, 1).cross(w).normalize(),
      v = w.clone().cross(u);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 0.4;
      const edge = (j: number): V => {
        const t = (j / 8 - 0.5) * Math.PI * 1.65;
        const x = (0.51 + 0.51 * Math.cos(t)) * age,
          y = 0.49 * Math.sin(t) * age;
        return new THREE.Vector3(...at)
          .addScaledVector(u, r * (x * Math.cos(a) - y * Math.sin(a)))
          .addScaledVector(v, r * (x * Math.sin(a) + y * Math.cos(a)))
          .addScaledVector(w, r * (0.93 - age * 0.71 + 0.13 * Math.sin(2 * t) + 0.06 * (i % 2)))
          .toArray();
      };
      for (let j = 0; j < 8; j++) {
        const n = w
          .clone()
          .addScaledVector(u, -0.53 * Math.cos(a))
          .addScaledVector(v, -0.53 * Math.sin(a));
        this.tri(at, edge(j), edge(j + 1), n.toArray(), [base, rim, rim], 0.78 + 0.11 * (i % 3));
      }
    }
  }
  done(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    for (const [name, list] of [
      ['position', this.pos],
      ['normal', this.nrm],
      ['color', this.col],
    ] as const)
      g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    return g;
  }
}

export function clefPath() {
  return new THREE.CatmullRomCurve3(
    [
      [-1.0, 0.9], [-0.5, 0.1], [0.4, 0.15], [0.8, 1.1], [0.55, 2.6], [0.1, 5.0], [-0.3, 7.4], [-0.05, 9.2], [0.6, 10.1],
      [1.1, 9.2], [0.9, 7.9], [0.0, 6.5], [-1.4, 5.3], [-1.95, 3.9], [-1.25, 2.5], [0.25, 2.0], [1.65, 2.7], [1.9, 3.8],
      [1.1, 4.8], [-0.05, 4.6], [-0.55, 3.7], [0.0, 3.1],
    ].map(([x, y]) => new THREE.Vector3(x * 1.55, 0, 25 - y * 1.55))
  );
}

// The entire clef is cut into the turf. Sample the distance to the
// closest stroke, so even where the spiral crosses itself there is only
// one surface. A few centimetres of loam roll down into the old lawn.
export function clefSoil(path: THREE.Curve<THREE.Vector3>, metres: number) {
  const step = 0.073, R = rng(62103);
  const w = 110, h = 246, margin = 9;
  const field = new Float32Array(w * h).fill(-1);
  const deposit = (x: number, z: number, width: number) => {
    const a = Math.round((x + 4) / step), b = Math.round((z - 8.3) / step);
    for (let j = Math.max(0, b - margin); j <= Math.min(h - 1, b + margin); j++)
      for (let i = Math.max(0, a - margin); i <= Math.min(w - 1, a + margin); i++) {
        const d = width - Math.hypot(i * step - 4 - x, j * step + 8.3 - z);
        field[j * w + i] = Math.max(field[j * w + i], d);
      }
  };
  for (const p of path.getSpacedPoints(460)) deposit(p.x, p.z, 0.409);
  deposit(-1.35, 23.3, 0.645);
  const pos: number[] = [], uv: number[] = [], col: number[] = [], index: number[] = [];
  const ids = new Int32Array(field.length).fill(-1);
  const corner = (i: number) => {
    if (ids[i] >= 0) return ids[i];
    const x = (i % w + R() * 0.54 - 0.27) * step - 4;
    const z = (Math.floor(i / w) + R() * 0.54 - 0.27) * step + 8.3;
    const lip = THREE.MathUtils.smoothstep(field[i] + (R() - 0.5) * 0.061, -0.065, 0.105);
    pos.push(x, 0.116 + lip * (0.035 + 0.023 * R()), z);
    uv.push(x / metres, z / metres);
    const light = (0.65 + 0.54 * R()) * (1 - 0.31 * lip);
    col.push(light, light, light);
    ids[i] = pos.length / 3 - 1;
    return ids[i];
  };
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = j * w + i, b = a + w;
    if (Math.max(field[a], field[b], field[a + 1], field[b + 1]) < -0.06) continue;
    index.push(corner(a), corner(b), corner(b + 1), corner(a), corner(b + 1), corner(a + 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

// Low pink-red bedding in the Mozart clef. Each stem meets the shared soil.
export function clefPlant(seed: number, fine: boolean) {
  const p = new Petals(),
    R = rng(seed + 782);
  for (let j = 0; j < (fine ? 11 : 6); j++) {
    const a = j * 2.4,
      r = 0.04 + 0.068 * R(),
      y = 0.13 - 0.74 * r + R() * 0.024;
    if (fine) {
      const at: V = [Math.sin(a) * r, y, Math.cos(a) * r];
      p.stem([0, 0, 0], at, 0.0024, '#52472b');
      p.roundLeaf(at, a, 0.034 + 0.024 * R(), 0.34 + 0.36 * R(), 0.67 + 0.47 * R(), seed % 3 === 1);
    } else p.leaf([0, 0, 0], a, 0.141, 0.114, 0.16, 0.093, '#3b3924', seed % 3 === 1 ? '#8d5732' : '#637a35', 2);
  }
  for (let j = 0; j < 5; j++) {
    const a = j * 2.4,
      r = 0.043 * Math.sqrt(j);
    const at: V = [Math.sin(a) * r, 0.116 + 0.065 * R(), Math.cos(a) * r];
    const n: V = [Math.sin(a), 1.2, Math.cos(a)];
    const rim = ['#ff5873', '#ee3346', '#cd1838', '#f77691'][(j + seed) % 4];
    if (fine) {
      p.stem([0, 0, 0], at, 0.003, '#703930');
      p.floret(at, n, 0.04 + R() * 0.018, '#9e1f38', rim, j === 4 ? 0.37 : 0.81 + 0.21 * R());
    } else p.blossom(at, n, 0.048, '#a42234', rim, '#f7b944', 3);
  }
  return p.done();
}

const GREENS = ['#3f6b2c', '#4d7a34', '#5c8a3c', '#6b9848'];

export function cushion(seed: number, tone: string, rim: string, eye: string, coarse: boolean): THREE.BufferGeometry {
  const R = rng(seed), b = new Petals();
  for (let i = 0, n = coarse ? 6 : 14; i < n; i++) {
    const a = i * 2.4 + R() * 0.5, out = 0.02 + 0.07 * R();
    b.leaf([Math.sin(a) * out, 0, Math.cos(a) * out], a, 0.1 + 0.07 * R(), coarse ? 0.13 : 0.062, 0.1 + 0.09 * R(), 0.07, GREENS[Math.floor(R() * 2)], GREENS[1 + Math.floor(R() * 3)], coarse ? 1 : 2);
  }
  for (let i = 0, n = coarse ? 5 : 8; i < n; i++) {
    const a = i * 2.4, d = 0.155 * Math.sqrt((i + 0.4) / n);
    const x = Math.sin(a) * d, z = Math.cos(a) * d;
    const head: V = [x, 0.155 - d * 0.32 + 0.045 * R(), z];
    if (!coarse) b.stem([x * 0.8, -0.008, z * 0.8], head, 0.0017, GREENS[i % 3]);
    b.blossom(head, [x * 4 + R() * 0.4 - 0.2, 1, z * 4 + R() * 0.4 - 0.2], coarse ? 0.05 : 0.019 + 0.022 * R(), tone, rim, eye, coarse ? 3 : 5);
  }
  return b.done();
}

function tulips(seed: number, tone: string, rim: string, coarse: boolean): THREE.BufferGeometry {
  const R = rng(seed), b = new Petals();
  for (let i = 0, n = coarse ? 3 : 8; i < n; i++) {
    const a = i * 2.4 + R(), d = 0.03 + 0.05 * R();
    b.leaf([Math.sin(a) * d, 0, Math.cos(a) * d], a, 0.09 + 0.07 * R(), 0.045, 0.27 + 0.1 * R(), 0.1, '#4a7a4a', '#6f9c66', coarse ? 1 : 4);
  }
  for (let i = 0; i < (coarse ? 2 : 4); i++) {
    const a = i * 1.7 + R(), d = 0.03 + 0.075 * R(), h = 0.34 + 0.11 * R();
    const foot: V = [Math.sin(a) * d * 0.5, 0, Math.cos(a) * d * 0.5], top: V = [Math.sin(a) * d, h, Math.cos(a) * d];
    if (!coarse) b.stem(foot, top, 0.004, '#6b9a55');
    // six petals, three within three
    for (let k = 0; k < (coarse ? 3 : 6); k++) {
      const u = (k * Math.PI) / (coarse ? 1.5 : 3), r = k % 2 ? 0.024 : 0.028, w = coarse ? 1 : 0.62, H = 0.062;
      const q = (t: number, out: number, y: number): V => [top[0] + Math.sin(u + t) * out, top[1] + y, top[2] + Math.cos(u + t) * out];
      const n: V = [Math.sin(u), 0.35, Math.cos(u)];
      b.tri(q(0, 0.004, -0.004), q(-w, r, H * 0.42), q(w, r, H * 0.42), n, [tone, tone, tone], 0.8);
      b.tri(q(-w, r, H * 0.42), q(w, r, H * 0.42), q(0, r * 0.72, H), n, [tone, tone, rim]);
    }
  }
  return b.done();
}

function spikes(seed: number, tone: string, coarse: boolean): THREE.BufferGeometry {
  const R = rng(seed), b = new Petals();
  for (let i = 0, n = coarse ? 4 : 13; i < n; i++) {
    const a = i * 2.4 + R() * 0.4;
    b.leaf([Math.sin(a) * 0.02, 0.04 * R(), Math.cos(a) * 0.02], a, 0.1 + 0.05 * R(), coarse ? 0.1 : 0.05, 0.15 + 0.12 * R(), 0.08, GREENS[0], GREENS[1 + Math.floor(R() * 2)], coarse ? 1 : 2);
  }
  for (let i = 0; i < (coarse ? 3 : 6); i++) {
    const a = i * 2.4 + R(), d = 0.11 * Math.sqrt((i + 0.3) / 6), h = 0.36 + 0.12 * R();
    const at = (t: number): V => [Math.sin(a) * d * (0.5 + t * 0.7), h * t, Math.cos(a) * d * (0.5 + t * 0.7)];
    if (!coarse) b.stem(at(0), at(1), 0.0035, '#5d7a44');
    for (let k = 0, n = coarse ? 3 : 11; k < n; k++) {
      const p = at(0.45 + (0.55 * k) / (n - 1)), u = k * 2.1, r = (coarse ? 0.034 : 0.02) * (1.15 - (0.7 * k) / n);
      b.tri([p[0], p[1] - 0.012, p[2]], [p[0] + Math.sin(u - 0.8) * r, p[1] + 0.014, p[2] + Math.cos(u - 0.8) * r], [p[0] + Math.sin(u + 0.8) * r, p[1] + 0.014, p[2] + Math.cos(u + 0.8) * r], [Math.sin(u), 0.5, Math.cos(u)], [tone, tone, tone], 0.8 + 0.4 * R());
    }
  }
  return b.done();
}

const RIM = { wide: 0.13, high: 0.15, deep: 0.1 };

const area = (r: Pt2[]) => r.reduce((s, [x, z], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * z; }, 0) / 2;
const within = (x: number, z: number, r: Pt2[]) => {
  let c = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
  return c;
};
/** without points that lie on each other */
const tidy = (r: Pt2[]) => r.filter(([x, z], i) => { const [a, b] = r[(i + r.length - 1) % r.length]; return Math.hypot(x - a, z - b) > 0.04; });

export function buildFlowerBeds(beds: Bed[], soil: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  group.name = 'flower-beds';
  const pos = [new Growing(Float32Array), new Growing(Float32Array)];
  const nrm = [new Growing(Float32Array), new Growing(Float32Array)];
  const uv = [new Growing(Float32Array), new Growing(Float32Array)];
  const col = [new Growing(Float32Array), new Growing(Float32Array)];
  const put = (k: number, p: V, n: V, u: number, v: number, g: number, tint: V = [1, 1, 1]) => {
    pos[k].three(p[0], p[1], p[2]);
    nrm[k].three(n[0], n[1], n[2]);
    uv[k].two(u, v);
    col[k].three(tint[0] * g, tint[1] * g, tint[2] * g);
  };
  const quad = (a: V, b: V, c: V, d: V, n: V, u0: number, u1: number, w: number, g: number) => {
    const l: Array<[V, number, number]> = [[a, u0, 0], [b, u1, 0], [c, u1, w]];
    const m: Array<[V, number, number]> = [[a, u0, 0], [c, u1, w], [d, u0, w]];
    for (const t of [l, m]) {
      const [p, q, r] = t.map((x) => x[0]);
      const e: V = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], f: V = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
      const turned = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[2] * f[0] - e[0] * f[2]) * n[1] + (e[0] * f[1] - e[1] * f[0]) * n[2] < 0;
      for (const [x, u, v] of turned ? [t[0], t[2], t[1]] : t) put(0, x, n, u, v, g);
    }
  };

  /** what grows where: kind, place, turn, size */
  const grown = new Map<string, number[]>();
  const grow = (kind: string, x: number, y: number, z: number, yaw: number, size: number, tall = size) => {
    let l = grown.get(kind);
    if (!l) grown.set(kind, (l = []));
    l.push(x, y, z, yaw, size, tall);
  };

  for (const bed of beds) {
    const rings = [bed.outer, ...bed.holes].map(tidy).filter((r) => r.length > 2);
    if (!rings.length || Math.abs(area(rings[0])) < 0.6) continue;
    const seed = Math.abs(Math.round(rings[0][0][0] * 73.1) ^ Math.round(rings[0][0][1] * 191.7)), R = rng(seed + 1);
    const edges: Array<[number, number, number, number]> = [];
    for (const r of rings) r.forEach(([x, z], i) => edges.push([x, z, ...r[(i + 1) % r.length]]));
    /** nearest point of the edge, and how far it is */
    const nearest = (x: number, z: number): [number, number, number] => {
      let best: [number, number, number] = [x, z, Infinity];
      for (const [ax, az, bx, bz] of edges) {
        const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
        const px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z);
        if (d < best[2]) best = [px, pz, d];
      }
      return best;
    };
    const has = (x: number, z: number) => within(x, z, rings[0]) && !rings.slice(1).some((h) => within(x, z, h));

    // the edge: blocks of stone with a chamfer, mitred at the corners
    if (!bed.wild) rings.forEach((r, k) => {
      const turn = Math.sign(area(r)) * (k ? -1 : 1);
      const into = r.map((p, i): Pt2 => {
        const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length];
        const n = [[p[0] - a[0], p[1] - a[1]], [b[0] - p[0], b[1] - p[1]]].map(([x, z]) => { const l = Math.hypot(x, z) || 1; return [(-z / l) * turn, (x / l) * turn]; });
        const s = [n[0][0] + n[1][0], n[0][1] + n[1][1]], q = Math.max(0.7, s[0] ** 2 + s[1] ** 2);
        return [(s[0] * 2) / q, (s[1] * 2) / q];
      });
      let run = 0;
      r.forEach((p, i) => {
        const j = (i + 1) % r.length, q = r[j], L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (-(q[1] - p[1]) / L) * turn, nz = ((q[0] - p[0]) / L) * turn;
        const at = (e: Pt2, m: Pt2, w: number, y: number): V => [e[0] + m[0] * w, bed.y + y, e[1] + m[1] * w];
        const { wide, high, deep } = RIM, n0 = into[i], n1 = into[j], c = 0.02, g = 0.92 + 0.1 * R();
        quad(at(p, n0, 0, -deep), at(q, n1, 0, -deep), at(q, n1, 0, high - c), at(p, n0, 0, high - c), [-nx, 0, -nz], run, run + L, 0.25, g * 0.9);
        quad(at(p, n0, 0, high - c), at(q, n1, 0, high - c), at(q, n1, c, high), at(p, n0, c, high), [-nx * 0.7, 0.7, -nz * 0.7], run, run + L, 0.03, g * 1.06);
        quad(at(p, n0, c, high), at(q, n1, c, high), at(q, n1, wide, high), at(p, n0, wide, high), [0, 1, 0], run, run + L, 0.11, g);
        quad(at(p, n0, wide, high), at(q, n1, wide, high), at(q, n1, wide, 0), at(p, n0, wide, 0), [nx, 0, nz], run, run + L, 0.15, g * 0.8);
        run += L;
      });
    });

    // soil, heaped towards the middle, lumpy
    const S = bed.shrubs ? 0.6 : 0.4, [xs, zs] = [0, 1].map((k) => rings[0].map((p) => p[k])), x0 = Math.min(...xs) - S, z0 = Math.min(...zs) - S;
    const nx = Math.ceil((Math.max(...xs) - x0) / S) + 1, nz = Math.ceil((Math.max(...zs) - z0) / S) + 1;
    const lump = (x: number, z: number) => 0.022 * (Math.sin(x * 7.3 + z * 3.1) * Math.sin(z * 8.9 - x * 2.3) + 0.6 * Math.sin(x * 17.1 + 1.3) * Math.sin(z * 15.7));
    const heap = (x: number, z: number, d: number) => bed.wild
      ? bed.y + 0.031 * Math.min(1, d) + lump(x, z) * 0.45 * Math.min(1, d * 3)
      : bed.y + 0.07 + 0.2 * THREE.MathUtils.smoothstep(d, 0.05, 1.5) + lump(x, z) * Math.min(1, d * 4);
    const grid: Array<{ p: V; in: boolean; on: boolean; n: V }> = [], W = nx + 1;
    for (let j = 0; j <= nz; j++)
      for (let i = 0; i <= nx; i++) {
        let x = x0 + i * S + (j % 2 ? 0.05 : -0.05), z = z0 + j * S + (i % 2 ? 0.05 : -0.05);
        const on = has(x, z), [px, pz, d] = nearest(x, z);
        if (!on) [x, z] = [px, pz];
        grid.push({ p: [x, heap(x, z, on ? d : 0), z], in: on, on: on || d < S * 1.5, n: [0, 1, 0] });
      }
    for (let j = 1; j < nz; j++)
      for (let i = 1; i < nx; i++) {
        const at = (k: number) => grid[k].p[1], k = j * W + i, a = at(k - 1) - at(k + 1), b = at(k - W) - at(k + W), l = Math.hypot(a, 2 * S, b);
        if (grid[k].in) grid[k].n = [a / l, (2 * S) / l, b / l];
      }
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++) {
        const k = j * W + i, c = [grid[k], grid[k + 1], grid[k + W + 1], grid[k + W]];
        if (!c.every((q) => q.on) || !c.some((q) => q.in)) continue;
        for (const t of [[c[0], c[2], c[1]], [c[0], c[3], c[2]]]) for (const { p, n } of t) put(1, p, n, p[0] / 1.6, p[2] / 1.6, 0.62 + 0.12 * R(), [0.92, 0.8, 0.66]);
      }

    // the plants
    const step = bed.shrubs ? 0.62 : bed.strauss ? 0.187 : 0.245, pick = (n: number) => Math.floor(R() * n);
    const colours = [pick(4), 0, pick(3), pick(3)];
    colours[1] = (colours[0] + 1 + pick(3)) % 4;
    let widest = 0;
    const spots: Array<[number, number, number]> = [];
    for (let z = z0, row = 0; z < z0 + nz * S; z += step * 0.87, row++)
      for (let x = x0 + (row % 2) * step * 0.5; x < x0 + nx * S; x += step) {
        const px = x + (R() - 0.5) * step * 0.45, pz = z + (R() - 0.5) * step * 0.45;
        if (!has(px, pz)) continue;
        const d = nearest(px, pz)[2];
        if (d < (bed.wild ?? RIM.wide) + (bed.shrubs ? 0.24 : 0.09)) continue;
        widest = Math.max(widest, d);
        spots.push([px, pz, d]);
      }
    const middle = widest > 0.9 ? Math.min(0.95, widest * 0.5) : widest > 0.55 ? 0.5 : Infinity;
    for (const [x, z, d] of spots) {
      const y = heap(x, z, d) - 0.012, yaw = R() * 6.283;
      if (bed.wild) {
        if (R() < 0.17) continue;
        const size = 0.72 + 0.53 * R();
        if (R() < 0.26) grow(`shrub${pick(3)}`, x, y + 0.072 * size, z, yaw, 0.157 * size, 0.12 * size);
        else grow('sedge', x, y, z, yaw, size);
        if (R() < 0.06) grow('spike0', x, y, z, yaw, 0.64 * size);
        continue;
      }
      if (bed.shrubs) {
        const s = 0.36 + 0.2 * R() + 0.12 * Math.min(1, d / 2);
        grow(`shrub${(seed + (R() < 0.2 ? 1 : 0)) % 3}`, x, y + s * 0.72, z, yaw, s, s * (0.85 + 0.3 * R()));
        continue;
      }
      const size = 0.86 + 0.34 * R();
      if (bed.strauss) {
        // The planting follows the bowed front of the bed. White and violet
        // violas in front, gold and pink behind, with taller seasonal accents.
        const depth = (z - 3.56) / Math.sqrt(Math.max(0.05, 1 - (x / 4.66) ** 2));
        const band = depth + 0.14 * Math.cos(2.4 * x);
        const shade = band < 0.9 ? 3 : band < 1.38 ? 2 : band < 1.99 ? 0 : band < 2.36 ? 1 : 3;
        grow(`cushion${shade}`, x, y, z, yaw, 0.84 * size, size * 1.42);
        if (band < 1.2 && R() < 0.32) {
          grow('tulip1', x, y, z, yaw, size);
          grow('spike1', x, y, z, yaw, size);
        }
        if (R() < 0.13) grow('box', x, y + 0.09, z, yaw, 0.16 + 0.04 * R());
        continue;
      }
      if (bed.formal) {
        grow(Math.round((z - z0) / (step * 0.87)) % 3 === 0 ? 'cushion1' : 'cushion4', x, y, z, yaw, size);
        if (R() < 0.18) grow('box', x, y + 0.1, z, yaw, 0.15 + 0.06 * R());
        continue;
      }
      if (d < middle) grow(`cushion${colours[d < middle * 0.55 || middle === Infinity ? 0 : 1]}`, x, y, z, yaw, size);
      else {
        // tulips stand between forget-me-nots, sage by itself
        grow(R() < 0.75 ? `tulip${colours[2]}` : `cushion${colours[1]}`, x, y, z, yaw, size);
        grow(`spike${colours[3]}`, x, y, z, yaw, size);
      }
      if (R() < 0.1) grow('box', x, y + 0.1, z, yaw, 0.15 + 0.06 * R());
    }
  }

  const solid = (k: number, name: string, mat: THREE.MeshStandardMaterial) => {
    if (!pos[k].length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos[k].take(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm[k].take(), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv[k].take(), 2));
    g.setAttribute('color', new THREE.BufferAttribute(col[k].take(), 3));
    const m = new THREE.Mesh(g, mat);
    m.name = name;
    m.castShadow = m.receiveShadow = true;
    group.add(m);
  };
  solid(0, 'bed-edges', new THREE.MeshStandardMaterial({ color: '#b9b3a6', vertexColors: true, roughness: 0.88 }));
  solid(1, 'bed-soil', new THREE.MeshStandardMaterial({ map: soil, vertexColors: true, roughness: 0.98 }));

  const petals = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, side: THREE.DoubleSide });
  mark(petals, 'G_CLEAN');
  const CUSHIONS: Array<[string, string, string]> = [['#8a5cc4', '#b48fe0', '#f2cf4a'], ['#f4ead2', '#fffaf0', '#e9b93c'], ['#d6456a', '#ee86a2', '#f5e08a'], ['#e9a51f', '#f6cc4e', '#5a2c14']];
  if (grown.has('cushion4')) CUSHIONS.push(['#731f25', '#a43139', '#e0ad56']);
  const TULIPS = [['#c22a2c', '#e2584a'], ['#efc23a', '#f7dd7c'], ['#d9618f', '#f3b3c8']], SAGE = ['#5a4bb0', '#c93436', '#7f9bd8'];
  const LEAVES = ['#4b6b35', '#5c7a3a', '#3f5c34'];
  const kinds: Array<[string, THREE.BufferGeometry, THREE.BufferGeometry, THREE.Material, Time[] | null]> = [
    ...CUSHIONS.map((c, i) => [`cushion${i}`, cushion(11 + i, ...c, false), cushion(11 + i, ...c, true), petals, ['spring', 'summer', 'autumn']] as (typeof kinds)[number]),
    ...TULIPS.map(([a, b], i) => [`tulip${i}`, tulips(31 + i, a, b, false), tulips(31 + i, a, b, true), petals, ['spring']] as (typeof kinds)[number]),
    ...SAGE.map((c, i) => [`spike${i}`, spikes(41 + i, c, false), spikes(41 + i, c, true), petals, ['summer', 'autumn']] as (typeof kinds)[number]),
    ...LEAVES.map((c, i) => [`shrub${i}`, bush('ovate', c, 71 + i, 64, 0.42), bush('ovate', c, 71 + i, 12, 1.0), plantMat(), null] as (typeof kinds)[number]),
    ['box', bush('ovate', '#3d5a2c', 81, 26, 0.6), bush('ovate', '#3d5a2c', 81, 7, 1.2), plantMat(), ['winter']],
  ];
  if (grown.has('sedge')) {
    const tuft = (few: boolean) => {
      const blades = new Petals(), random = rng(418);
      for (let i = 0; i < (few ? 7 : 23); i++) {
        const a = i * 2.4, r = random() * 0.08, h = 0.16 + random() * 0.23;
        blades.leaf([r * Math.sin(a), -0.025, r * Math.cos(a)], a, 0.044 + 1.2 * r, few ? 0.042 : 0.014, h, 1.4 * r, '#393b17',
          ['#898c46', '#787c37', '#ab9d63', '#576326'][i % 4], few ? 2 : 3);
      }
      return blades.done();
    };
    kinds.push(['sedge', tuft(false), tuft(true), petals, null]);
  }
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), tint = new THREE.Color(), R = rng(5);
  for (const [name, near, far, mat, times] of kinds) {
    const list = grown.get(name);
    if (!list) continue;
    const mesh = new THREE.InstancedMesh(near, mat, list.length / 6);
    for (let i = 0; i < mesh.count; i++) {
      const [x, y, z, yaw, s, tall] = list.slice(i * 6, i * 6 + 6);
      mesh.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, yaw), new THREE.Vector3(s, tall, s)));
      const g = 0.86 + 0.24 * R();
      mesh.setColorAt(i, tint.setRGB(g, g, g * (0.94 + 0.08 * R())));
    }
    mesh.name = `bed-${name}`;
    mesh.castShadow = mesh.receiveShadow = true;
    setShapes(mesh, near, far, 6);
    group.add(mesh);
    if (times) mesh.userData.seasons = times;
  }
  return group;
}

/** The clipped box and alternating rows of flowers below the Strauss monument. */
export function straussGarden(soil: THREE.Texture): THREE.Group {
  const arc: Pt2[] = Array.from({ length: 33 }, (_, i) => {
    const a = Math.PI * (i / 32 - 0.5);
    return [4.66 * Math.sin(a), 3.56 + 2.8 * Math.cos(a)];
  });
  const beds: Bed[] = [{ outer: arc, holes: [], y: 0, shrubs: false, strauss: true }];
  for (const x of [-3.615, 3.615]) {
    beds.push({
      outer: [[x - 0.39, 1.65], [x + 0.39, 1.65], [x + 0.39, 2.81], [x - 0.39, 2.81]],
      holes: [], y: 0.97, shrubs: false, formal: true,
    });
  }
  const group = buildFlowerBeds(beds, soil);
  const near = hedge(0.49, 0.42, 0.34, '#334d29', 78, 108, 0.17);
  const far = hedge(0.49, 0.42, 0.34, '#334d29', 78, 23, 0.34);
  // Stagger the leafy inner row behind the joins in the outer one.
  const border = new THREE.InstancedMesh(near, plantMat(), 2 * arc.length - 3);
  const random = rng(1921);
  const m = new THREE.Matrix4();
  for (let i = 0; i < border.count; i++) {
    const k = Math.floor(i / 2), inner = i % 2;
    const [x, z] = arc[k], [u, v] = arc[k + 1 + inner];
    const yaw = Math.atan2(z - v, u - x), width = Math.hypot(u - x, v - z) / (1 + inner);
    m.makeRotationY(yaw + (random() > 0.5 ? Math.PI : 0)).scale(new THREE.Vector3(width / 0.44, 0.96 + random() * 0.08, 1));
    const inset = inner * 0.06;
    border.setMatrixAt(i, m.setPosition((x + u) / 2 - inset * Math.sin(yaw), -inset, (z + v) / 2 - inset * Math.cos(yaw)));
  }
  border.castShadow = border.receiveShadow = true;
  setShapes(border, near, far, 6);
  group.add(border);
  group.position.set(678.7, 0.2, 255);
  group.rotation.y = THREE.MathUtils.degToRad(180 - 309);
  return group;
}
