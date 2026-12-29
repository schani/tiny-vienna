import * as THREE from 'three';
import { once } from '../../../render/recipes';
import type { CityData, Pt2 } from '../../../types';
import { Growing } from '../../growing';
import { buildGrime } from '../../grime';
import type { Part, V3 } from '../../heroes/iconicKit';
import { isPaving, pavingMaterial } from '../../paving';
import { getStreetscapeData } from '../../streetscape';
import { castIronAtlas, grassTex, IRON_ROWS, shared, soilTex } from '../../streetTextures';
import { groundHeight } from '../../terrain';
import { turf, type Sprout, type Tuft } from '../../turf';
import type { Lift } from './height';
import { noise } from './plan';

/**
 * The ground along the waters as the streets and parks have theirs: paving worked out in the shader, grass with blades and clover for
 * those who walk past, kerbs round the lawns, stones along the water's edge, drains, dirt and litter. Everything here is laid on the
 * ground as it is drawn, with the river's own lift in it.
 */
export type Surface = 'asphalt' | 'guss' | 'granite' | 'lining' | 'grass' | 'soil';
const SOFT = { grass: [grassTex, 0.95], soil: [soilTex, 1.05] } as const;
const LIFT: Partial<Record<Surface, number>> = { asphalt: 1.14, guss: 1.3 };
const soft = (s: Surface): s is keyof typeof SOFT => s in SOFT;

interface Bucket { pos: Growing; col: Growing; uv: Growing }
const bucket = (): Bucket => ({ pos: new Growing(Float32Array), col: new Growing(Float32Array), uv: new Growing(Float32Array) });
const CELL = 4;
const key = (i: number, j: number) => (i + 5000) * 10000 + j + 5000;

/** where a place lies along a line and beside it: courses of paving follow the river */
function beside(axis: Pt2[]): (x: number, z: number) => Pt2 {
  let line = axis;
  // corners cut off, or the courses would break there
  for (let k = 0; k < 3; k++) line = [line[0], ...line.slice(1).flatMap((b, i): Pt2[] => { const a = line[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), line[line.length - 1]];
  const beyond = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0] + ((a[0] - b[0]) / l) * 300, a[1] + ((a[1] - b[1]) / l) * 300]; };
  line = [beyond(line[0], line[1]), ...line, beyond(line[line.length - 1], line[line.length - 2])];
  const gone = [0];
  line.slice(1).forEach((b, i) => gone.push(gone[i] + Math.hypot(b[0] - line[i][0], b[1] - line[i][1])));
  return (x, z) => {
    let [best, s, d] = [Infinity, 0, 0];
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b, l] = [line[i], line[i + 1], gone[i + 1] - gone[i]];
      if (l < 1e-6) continue;
      const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const t = Math.min(l, Math.max(0, (x - a[0]) * u + (z - a[1]) * v));
      const [p, q] = [x - a[0] - u * t, z - a[1] - v * t], far = p * p + q * q;
      if (far < best) [best, s, d] = [far, gone[i] + t, p * -v + q * u];
    }
    return [s, d];
  };
}

export interface Place { y: number; surface: Surface }
export class Coat {
  private readonly lots = new Map<string, Bucket>();
  private readonly cells = new Map<number, number[]>();
  private readonly tris: Array<{ t: number[]; s: Surface }> = [];
  private readonly rings: Array<{ s: Surface; r: V3[] }> = [];
  private readonly course: (x: number, z: number) => Pt2;
  constructor(private readonly lift: Lift, axis: Pt2[], private readonly wet: (x: number, z: number) => boolean) {
    this.course = beside(axis);
  }
  private lot(name: string): Bucket {
    let b = this.lots.get(name);
    if (!b) this.lots.set(name, (b = bucket()));
    return b;
  }
  /** triangle of ground, as Part has it */
  up(m: string, a: V3, b: V3, c: V3): void {
    const s = m as Surface;
    const lifted = [a, b, c].map(([x, y, z]): V3 => [x, y + this.lift(x, y, z), z]);
    const turned = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
    // walls of a sliver: nothing to stand on
    if (Math.abs(turned) < 1e-5) return;
    const t = turned > 0 ? lifted : [lifted[0], lifted[2], lifted[1]];
    const n = this.tris.push({ t: t.flat(), s }) - 1;
    const [x0, x1, z0, z1] = [Math.min(a[0], b[0], c[0]), Math.max(a[0], b[0], c[0]), Math.min(a[2], b[2], c[2]), Math.max(a[2], b[2], c[2])].map((v) => Math.floor(v / CELL));
    for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) {
      const k = key(i, j), l = this.cells.get(k);
      if (l) l.push(n);
      else this.cells.set(k, [n]);
    }
    const metres = soft(s) ? shared(SOFT[s][0]).metres : 1, o = this.lot(s);
    for (const [x, y, z] of t) {
      const [u, v] = soft(s) ? [x, z] : this.course(x, z);
      // lawns are not mown and watered alike everywhere
      const k = soft(s) ? SOFT[s][1] * (0.93 + 0.09 * Math.sin(x * 0.21 + 1.7 * Math.sin(z * 0.13)) + 0.06 * Math.sin(z * 0.34 + x * 0.11)) : (LIFT[s] ?? 1.04);
      o.pos.three(x, y, z);
      o.col.three(k, k, k);
      o.uv.two(u / metres, v / metres);
    }
  }
  /** outline of a piece of ground, before it is lifted; what stands along its edges depends on what lies beyond */
  edge(s: Surface, r: V3[]): void {
    this.rings.push({ s, r: r.map(([x, y, z]): V3 => [x, y + this.lift(x, y, z), z]) });
  }
  /** the ground at a place as it is drawn, the highest below `y` */
  at(x: number, z: number, y = Infinity): Place | null {
    let best: Place | null = null;
    for (const n of this.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
      const { t: [ax, ay, az, bx, by, bz, cx, cy, cz], s } = this.tris[n];
      const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d, v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d, w = 1 - u - v;
      if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
      const h = u * ay + v * by + w * cy;
      if (h < y && (!best || h > best.y)) best = { y: h, surface: s };
    }
    return best;
  }

  /** kerbs round the lawns, stones along the water; gives the lines for dirt and weeds */
  private edges(stones: Part): { kerbs: number[][]; walls: Pt2[][] } {
    const kerb = this.lot('kerb');
    const kerbs: number[][] = [], walls: Pt2[][] = [];
    let run = 0;
    for (const { s, r } of this.rings) {
      const area = r.reduce((sum, a, i) => { const b = r[(i + 1) % r.length]; return sum + a[0] * b[2] - b[0] * a[2]; }, 0);
      const flip = area > 0 ? 1 : -1;
      const pts = r.flatMap((a, i) => {
        const b = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 2.4));
        return Array.from({ length: n }, (_, k): V3 => { const t = k / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; });
      });
      const n = pts.length;
      /** outward */
      const out = pts.map((a, i): Pt2 => { const b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1; return [(flip * (b[2] - a[2])) / l, (-flip * (b[0] - a[0])) / l]; });
      const kinds = pts.map((a, i) => {
        const b = pts[(i + 1) % n], [x, y, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const by = this.at(x + out[i][0] * 0.14, z + out[i][1] * 0.14, y + 0.25);
        if (by && by.y > y - 0.3) return !soft(by.surface) && s === 'grass' ? 'kerb' : '';
        if (soft(s)) return '';
        if (this.wet(x + out[i][0] * 0.5, z + out[i][1] * 0.5)) return 'water';
        // a wall, stairs or a drop
        return 'wall';
      });
      const corner = (i: number): Pt2 => {
        const [e, f] = [out[(i + n - 1) % n], out[i]];
        const k = Math.max(0.6, 1 + e[0] * f[0] + e[1] * f[1]);
        return kinds[(i + n - 1) % n] === kinds[i] ? [(e[0] + f[0]) / k, (e[1] + f[1]) / k] : f;
      };
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, [a, b] = [pts[i], pts[j]], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
        if (!kinds[i] || l < 0.02) continue;
        // [ax, az, bx, bz, height, height of the top] with the path to the right
        const [q, w] = flip > 0 ? [a, b] : [b, a];
        if (kinds[i] === 'kerb') {
          const [m, o] = [corner(i), kinds[j] === 'kerb' ? corner(j) : out[i]];
          const row = (p: V3, d: Pt2) => ([[0.02, -0.06], [0.02, 0.05], [0.006, 0.066], [-0.02, 0.07], [-0.15, 0.066], [-0.15, -0.02]] as const).map(([k, h]): V3 => [p[0] + d[0] * k, p[1] + h, p[2] + d[1] * k]);
          const [ra, rb] = [row(a, m), row(b, o)], v = [-0.12, -0.03, -0.005, 0.02, 0.16, 0.176];
          for (let k = 0; k + 1 < ra.length; k++) {
            const [A, B, C, D] = [ra[k], rb[k], rb[k + 1], ra[k + 1]];
            const quad = [[A, run, v[k]], [B, run + l, v[k]], [C, run + l, v[k + 1]], [A, run, v[k]], [C, run + l, v[k + 1]], [D, run, v[k + 1]]] as Array<[V3, number, number]>;
            for (const t of [quad.slice(0, 3), quad.slice(3)]) for (const [p, u, y] of flip > 0 ? [...t].reverse() : t) {
              kerb.pos.three(...p);
              kerb.col.three(0.97, 0.97, 0.97);
              kerb.uv.two(u, y);
            }
          }
          run += l;
          kerbs.push([q[0], q[2], w[0], w[2], a[1], a[1] + 0.07]);
        } else if (kinds[i] === 'wall') walls.push([[a[0], a[2]], [b[0], b[2]]]);
        else if (l > 0.25) {
          // each stone was cut for its place
          const [u, v] = [(b[0] - a[0]) / l, (b[2] - a[2]) / l], [ox, oz] = out[i], m = Math.max(1, Math.round(l / 1.25));
          for (let k = 0; k < m; k++) {
            const [t0, t1] = [(l * k) / m + 0.004, (l * (k + 1)) / m - 0.004], h = noise(a[0] + k, a[2]);
            const at = (t: number, d: number): Pt2 => [a[0] + u * t + ox * d, a[2] + v * t + oz * d];
            const top = Math.max(a[1] + ((b[1] - a[1]) * t0) / l, a[1] + ((b[1] - a[1]) * t1) / l) + 0.012 + 0.012 * h;
            const deep = -0.46 - 0.05 * noise(k, a[0]);
            stones.volume([at(t0, 0.035), at(t1, 0.035), at(t1, deep), at(t0, deep)], top - 0.3, top, ['#bab2a4', '#b1a99b', '#c0b9ab', '#aba497'][Math.floor(h * 4)], '#aea698');
          }
        }
      }
    }
    return { kerbs, walls };
  }

  /** gullies at the foot of the walls and manholes out on the paving */
  private lids(walls: Pt2[][]): void {
    const o = this.lot('iron');
    const lid = (x: number, z: number, a: number, wide: number, long: number, cell: number, round = false) => {
      const here = this.at(x, z);
      if (!here || soft(here.surface)) return;
      const [c, s, v0, dv] = [Math.cos(a), Math.sin(a), 1 - (cell + 1) / IRON_ROWS, 1 / IRON_ROWS];
      const spot = (u: number, v: number) => {
        const [px, pz] = [x + c * u * long - s * v * wide, z + s * u * long + c * v * wide], on = this.at(px, pz, here.y + 0.1);
        o.pos.three(px, (on ?? here).y + 0.008, pz);
        o.col.three(1, 1, 1);
        o.uv.two(0.5 + u, v0 + dv * (0.5 + v));
      };
      if (!round) for (const [u, v] of [[-0.5, -0.5], [0.5, 0.5], [0.5, -0.5], [-0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) spot(u, v);
      else for (let k = 0; k < 24; k++) {
        const [p, q] = [k, k + 1].map((i) => (i * Math.PI) / 12);
        spot(0, 0);
        spot(Math.cos(q) / 2, Math.sin(q) / 2);
        spot(Math.cos(p) / 2, Math.sin(p) / 2);
      }
    };
    let left = 9;
    for (const [[ax, az], [bx, bz]] of walls) {
      const l = Math.hypot(bx - ax, bz - az);
      left -= l;
      if (left > 0 || l < 0.8) continue;
      left = 20 + 16 * noise(ax, az);
      const [u, v] = [(bx - ax) / l, (bz - az) / l];
      for (const s of [-1, 1]) {
        const [x, z] = [(ax + bx) / 2 - v * s * 0.36, (az + bz) / 2 + u * s * 0.36];
        if (this.at(x, z)) { lid(x, z, Math.atan2(v, u), 0.36, 0.62, 0); break; }
      }
    }
    for (const { s, r } of this.rings) {
      if (s !== 'asphalt' && s !== 'guss') continue;
      const [x0, x1, z0, z1] = [Math.min(...r.map((q) => q[0])), Math.max(...r.map((q) => q[0])), Math.min(...r.map((q) => q[2])), Math.max(...r.map((q) => q[2]))];
      for (let x = Math.ceil(x0 / 21) * 21; x < x1; x += 21) for (let z = Math.ceil(z0 / 21) * 21; z < z1; z += 21) {
        const [u, v] = [x + 14 * (noise(x, z) - 0.5), z + 14 * (noise(z, x) - 0.5)];
        if (noise(u, v) < 0.5) lid(u, v, 0, 0.66, 0.66, 1, true);
      }
    }
  }

  /** what grows on the lawns */
  private growth(trees: Pt2[]): Tuft[] {
    const out: Tuft[] = [], done = new Set<number>();
    const near = new Map<number, Pt2[]>();
    for (const t of trees) { const k = key(Math.floor(t[0] / CELL), Math.floor(t[1] / CELL)); near.set(k, [...(near.get(k) ?? []), t]); }
    /** a tree's foot is where no mower gets */
    const foot = (x: number, z: number) => {
      const [i, j] = [Math.floor(x / CELL), Math.floor(z / CELL)];
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (near.get(key(i + a, j + b))?.some((t) => Math.hypot(t[0] - x, t[1] - z) < 0.75)) return true;
      return false;
    };
    const STEP = 0.46, wave = (x: number, z: number) => 0.5 + 0.25 * Math.sin(x * 0.83 + 1.9 * Math.sin(z * 0.41)) + 0.25 * Math.sin(z * 0.97 + 1.3 * Math.sin(x * 0.53));
    for (const { t, s } of this.tris) {
      if (s !== 'grass') continue;
      const [i0, i1] = [Math.min(t[0], t[3], t[6]), Math.max(t[0], t[3], t[6])].map((v) => Math.floor(v / STEP));
      const [j0, j1] = [Math.min(t[2], t[5], t[8]), Math.max(t[2], t[5], t[8])].map((v) => Math.floor(v / STEP));
      const d = (t[5] - t[8]) * (t[0] - t[6]) + (t[6] - t[3]) * (t[2] - t[8]);
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
        const [x, z] = [(i + noise(i, j)) * STEP, (j + noise(j, i + 9)) * STEP];
        const u = ((t[5] - t[8]) * (x - t[6]) + (t[6] - t[3]) * (z - t[8])) / d, v = ((t[8] - t[2]) * (x - t[6]) + (t[0] - t[6]) * (z - t[8])) / d, w = 1 - u - v;
        if (u < 0 || v < 0 || w < 0 || done.has(key(i, j) * 3)) continue;
        done.add(key(i, j) * 3);
        const h = noise(i * 1.7, j * 2.3), damp = wave(x, z);
        let kind: Sprout = damp > 0.7 && h < 0.75 ? 'clover' : h > 0.985 ? 'daisy' : 'grass';
        const reach = [[0.16, 0], [-0.16, 0], [0, 0.16], [0, -0.16]].filter(([a, b]) => this.at(x + a, z + b)?.surface === 'grass').length;
        // blades do not grow through the kerb
        if (reach < 4) { if (h < 0.55) continue; kind = 'grass'; }
        if (foot(x, z)) kind = 'tall';
        out.push({ x, y: u * t[1] + v * t[4] + w * t[7] - groundHeight(x, z), z, kind, size: (reach < 4 ? 0.6 : 0.85) + 0.3 * noise(j, i) });
      }
    }
    return out;
  }

  /** all of it; `stones`: takes the blocks along the water, which are lifted already */
  finish(stones: Part, has: { trees: Pt2[]; bins: Pt2[]; benches: Pt2[] }): THREE.Object3D[] {
    const { kerbs, walls } = this.edges(stones);
    this.lids(walls);
    const here = ([x, z]: Pt2) => !!this.at(x + 1.1, z);
    const [trees, bins, benches] = [has.trees.filter((t) => here(t) || !!this.at(...t)), has.bins.filter(here), has.benches.filter(here)];
    const grime = buildGrime({
      kerbs, roads: [], houses: walls, trees, bins, benches,
      at: (x, z) => { const p = this.at(x, z); return p && { y: p.y, driven: false, parking: false, soft: soft(p.surface) }; },
    });
    this.settle(grime);
    const out: THREE.Object3D[] = [...grime.children, ...turf(this.growth(trees))];
    for (const [name, b] of this.lots) {
      const mesh = new THREE.Mesh(this.geometry(b, name), this.skin(name));
      mesh.receiveShadow = true;
      mesh.name = `ground-${name}`;
      if (name === 'iron') mesh.userData.fine = 0.17;
      out.push(mesh);
    }
    // an empty one has no place
    return (out as THREE.Mesh[]).filter((o) => (o.geometry.getAttribute('position')?.count ?? 0) > 0).map(still);
  }
  private skin(name: string): THREE.Material {
    if (name === 'iron') return new THREE.MeshStandardMaterial({ map: once('cast-iron', castIronAtlas), roughness: 0.6, metalness: 0.3 });
    if (name === 'kerb' || isPaving(name)) return pavingMaterial(name as 'kerb');
    return new THREE.MeshStandardMaterial({ map: shared(SOFT[name as keyof typeof SOFT][0]).tex, vertexColors: true, roughness: 0.95 });
  }
  /** corners at one place share their normal, so that slopes run into each other; kerbs keep their edges */
  private geometry({ pos, col, uv }: Bucket, name: string): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos.take(), 3));
    g.setAttribute('color', new THREE.BufferAttribute(col.take(), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv.take(), 2));
    g.computeVertexNormals();
    if (name === 'kerb') return g;
    const [p, n] = [g.getAttribute('position').array, g.getAttribute('normal').array as Float32Array];
    const sum = new Map<string, V3>(), names: string[] = [];
    for (let i = 0; i < p.length; i += 3) {
      const k = `${Math.round(p[i] * 50)} ${Math.round(p[i + 1] * 50)} ${Math.round(p[i + 2] * 50)}`, s = sum.get(k) ?? [0, 0, 0];
      names.push(k);
      for (let c = 0; c < 3; c++) s[c] += n[i + c];
      sum.set(k, s);
    }
    names.forEach((k, i) => { const s = sum.get(k)!, l = Math.hypot(...s) || 1; for (let c = 0; c < 3; c++) n[i * 3 + c] = s[c] / l; });
    return g;
  }
  /** strips of dirt are drawn level: laid down on the slope; things get the height the app does not add */
  private settle(grime: THREE.Group): void {
    const m = new THREE.Matrix4();
    for (const o of grime.children) {
      if ((o as THREE.InstancedMesh).isInstancedMesh) {
        const i = o as THREE.InstancedMesh;
        for (let k = 0; k < i.count; k++) {
          i.getMatrixAt(k, m);
          m.elements[13] -= groundHeight(m.elements[12], m.elements[14]);
          i.setMatrixAt(k, m);
        }
        i.geometry.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(i.count), 1));
        continue;
      }
      const p = (o as THREE.Mesh).geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let k = 0; k < p.count; k++) {
        const here = this.at(p.getX(k), p.getZ(k), p.getY(k) + 0.4);
        if (here && here.y > p.getY(k) - 0.4) p.setY(k, here.y + 0.007);
      }
    }
  }
}
/** what stands on the ground and gathers leaves and litter */
export const furnished = (data: CityData) => {
  const s = getStreetscapeData();
  const at = (l: Array<[number, number, ...unknown[]]> = []): Pt2[] => l.map(([x, z]) => [x, z]);
  return { trees: data.trees.map((t): Pt2 => [t.x, t.z]), bins: at(s?.bins), benches: at(s?.benches) };
};
/** in its place already: neither cut away nor lifted */
function still(o: THREE.Mesh): THREE.Mesh {
  if ((o as unknown as THREE.InstancedMesh).isInstancedMesh) return o;
  o.geometry.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(o.geometry.getAttribute('position').count), 1));
  o.userData.rigid = true;
  return o;
}
