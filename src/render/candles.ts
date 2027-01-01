import * as THREE from 'three';
import type { Light } from '../geometry/dom/insideKit';
import type { Hall } from './hall';
import { ATLAS, MOST } from './naveShader';

/** Lamps of a hall as the shader wants them, and the views from which their shadows are cast. */

const FAR = 40;
export interface Glimpse { clip: THREE.Matrix4; eye: THREE.Vector3; /** corner and side in pixels of the atlas */ x: number; y: number; side: number; pixels: number; near: number }
interface Lamp { at: THREE.Vector3; color: number[]; reach: number; aim: THREE.Vector3 | null; cone: number; live: boolean; many: boolean; near: number; size: number; tile: number[]; seed: number }

const AXES: Array<[number[], number[], number[]]> = [
  [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]],
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]],
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]],
];
/** from the room to the picture seen from `at` along f, `wide` = tangent of half the angle */
function clip(at: THREE.Vector3, r: THREE.Vector3, u: THREE.Vector3, f: THREE.Vector3, wide: number, near: number): THREE.Matrix4 {
  const a = (FAR + near) / (FAR - near), b = (-2 * FAR * near) / (FAR - near);
  return new THREE.Matrix4().set(
    r.x / wide, r.y / wide, r.z / wide, -r.dot(at) / wide,
    u.x / wide, u.y / wide, u.z / wide, -u.dot(at) / wide,
    a * f.x, a * f.y, a * f.z, -a * f.dot(at) + b,
    f.x, f.y, f.z, -f.dot(at),
  );
}

export class Lamps {
  readonly texture: THREE.DataTexture;
  readonly reach: THREE.Data3DTexture;
  readonly glimpses: Glimpse[] = [];
  private readonly lamps: Lamp[];
  private readonly data: Float32Array;
  readonly wide: number;

  /** where mirror images are taken from; they lie in the same picture as the lamps */
  readonly places: THREE.Vector3[];

  constructor(lights: Light[], private readonly hall: Hall) {
    const places = (this.places = hall.places.map((p) => new THREE.Vector3(...p)));
    let [x, y, row] = [0, 0, 0];
    const place = (w: number, h: number): [number, number] => {
      if (x + w > ATLAS) { x = 0; y += row; row = 0; }
      if (y + h > ATLAS) return [-1, -1];
      const at: [number, number] = [x, y];
      x += w;
      row = Math.max(row, h);
      return at;
    };
    this.lamps = lights.map((l, i): Lamp => {
      const at = new THREE.Vector3(...l.at), aim = l.aim ? new THREE.Vector3(...l.aim).sub(at).normalize() : null;
      // candles have the colour of flames and are never still
      const live = l.color[2] < 0.5 && !l.steady, many = live && l.power > 30;
      return { at, color: l.color.map((c) => c * l.power), reach: Math.min(34, Math.sqrt(l.power / 0.1)), aim, cone: aim ? l.cone! : -2, live, many, near: many ? 1.05 : 0.4, size: many ? 26 : live ? 12 : 9, tile: [0, 0, 0, 0], seed: i * 7.31 };
    });
    // large ones first, so that rows fill evenly
    const order = [...this.lamps].sort((a, b) => this.side(b) - this.side(a) || (a.aim ? 1 : 0) - (b.aim ? 1 : 0));
    for (const l of order) {
      const side = this.side(l);
      const [px, py] = l.aim ? place(side, side) : place(side * 3, side * 2);
      if (px < 0) continue;
      if (l.aim) {
        const f = l.aim, s = new THREE.Vector3().crossVectors(f, Math.abs(f.y) > 0.99 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize(), u = new THREE.Vector3().crossVectors(s, f);
        const wide = (Math.sqrt(1 - l.cone * l.cone) / l.cone) * 1.06;
        l.tile = [px / ATLAS, py / ATLAS, side / ATLAS, Math.max(0.51, wide)];
        this.glimpses.push({ clip: clip(l.at, s, u, f, l.tile[3], l.near), eye: l.at, x: px, y: py, side, pixels: side / 2 / l.tile[3], near: l.near });
      } else {
        l.tile = [px / ATLAS, py / ATLAS, side / ATLAS, 0];
        AXES.forEach(([r, u, f], k) => {
          this.glimpses.push({ clip: clip(l.at, new THREE.Vector3(...r), new THREE.Vector3(...u), new THREE.Vector3(...f), 1, l.near), eye: l.at, x: px + (k % 3) * side, y: py + Math.floor(k / 3) * side, side, pixels: side / 2, near: l.near });
        });
      }
    }
    this.wide = Math.max(this.lamps.length, places.length);
    this.data = new Float32Array(this.wide * 5 * 4);
    places.forEach((p, i) => this.data.set([p.x, p.y, p.z, 0], (this.wide * 4 + i) * 4));
    this.texture = new THREE.DataTexture(this.data, this.wide, 5, THREE.RGBAFormat, THREE.FloatType);
    this.texture.minFilter = this.texture.magFilter = THREE.NearestFilter;
    this.reach = this.reachGrid();
    this.flicker(0);
  }
  private side(l: Lamp): number {
    const power = l.color[0];
    return l.aim ? (power > 60 ? 512 : 256) : power > 15 ? 256 : 128;
  }
  /** lamps that matter in each cell, the strongest first */
  private reachGrid(): THREE.Data3DTexture {
    const [nx, ny, nz] = this.hall.lamps, layers = MOST / 4, { from, size: all } = this.hall.box;
    const ids = new Uint8Array(nx * ny * nz * layers * 4).fill(255);
    const size = [all[0] / nx, all[1] / ny, all[2] / nz];
    const half = Math.hypot(...size) / 2, p = new THREE.Vector3(), d = new THREE.Vector3();
    for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      p.set(from[0] + (x + 0.5) * size[0], from[1] + (y + 0.5) * size[1], from[2] + (z + 0.5) * size[2]);
      const list: Array<[number, number]> = [];
      this.lamps.forEach((l, i) => {
        const away = Math.max(0, d.subVectors(p, l.at).length() - half);
        if (away > l.reach) return;
        if (l.aim) {
          const far = Math.max(d.length(), 1e-3), angle = Math.acos(THREE.MathUtils.clamp(d.dot(l.aim) / far, -1, 1));
          if (far > half && angle > Math.acos(l.cone) + Math.asin(Math.min(1, half / far))) return;
        }
        list.push([(l.color[0] / Math.max(0.5, away * away)) * (1 - (away / l.reach) ** 4) ** 2, i]);
      });
      list.sort((a, b) => b[0] - a[0]);
      list.slice(0, MOST).forEach(([, i], k) => { ids[(x + nx * (y + ny * (z * layers + (k >> 2)))) * 4 + (k & 3)] = i; });
    }
    const t = new THREE.Data3DTexture(ids, nx, ny, nz * layers);
    t.format = THREE.RGBAIntegerFormat;
    t.type = THREE.UnsignedByteType;
    t.internalFormat = 'RGBA8UI';
    t.minFilter = t.magFilter = THREE.NearestFilter;
    t.unpackAlignment = 1;
    t.needsUpdate = true;
    return t;
  }
  /** candles breathe, each group in its own time; now and then a draught passes */
  flicker(time: number, chandeliers = 1): void {
    const { data, wide } = this;
    this.lamps.forEach((l, i) => {
      let k = 1;
      if (l.live) {
        const t = time + l.seed, draught = Math.max(0, Math.sin(time * 0.31 + l.at.x * 0.13) * Math.sin(time * 0.17 + 2 + l.at.z * 0.21) - 0.45);
        const calm = l.size > 20 ? 0.35 : 1;
        k = 1 + calm * (0.055 * Math.sin(t * 6.1 + 1.7 * Math.sin(t * 1.9)) + 0.045 * Math.sin(t * 11.3 + 2.1 * Math.sin(t * 3.7)) + 0.03 * Math.sin(t * 23.7) - draught * (0.35 + 0.3 * Math.sin(t * 17)));
      }
      data.set([l.at.x, l.at.y, l.at.z, l.size + l.near / 4], i * 4);
      const level = l.many ? chandeliers : 1;
      data.set([l.color[0] * k * level, l.color[1] * k ** 1.25 * level, l.color[2] * k ** 1.6 * level, l.reach], (wide + i) * 4);
      data.set(l.aim ? [l.aim.x, l.aim.y, l.aim.z, l.cone] : [0, 0, 0, -2], (wide * 2 + i) * 4);
      data.set(l.tile, (wide * 3 + i) * 4);
    });
    this.texture.needsUpdate = true;
  }
  dispose(): void {
    this.texture.dispose();
    this.reach.dispose();
  }
}
