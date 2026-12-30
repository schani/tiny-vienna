import * as THREE from 'three';
import { setShapes } from '../render/detail';
import { CLOSE } from './kit';
import { bush, plantMat } from './trees';

/**
 * Leafy shrubs in tubs, beds and on terraces of the landmarks. While a building is drawn, each of them is one triangle of the surface
 * `bush#…` among all others (`shrub` in heroes/palaceKit.ts), so that it goes wherever its tub is moved, turned or mirrored to;
 * here they get their leaves, all of a building in one or two draws.
 */

/** the triangle of a shrub with half axes a, b, d: the ends of a, and the top moved out by d */
export const shrubCorners = ([x, y, z]: number[], a: number, b: number, d: number): [number, number, number][] => [[x + a, y, z], [x - a, y, z], [x, y + b, z + d]];

/** wider ones have more and, for their size, smaller leaves */
const LARGE = 0.62;
type Size = 'small' | 'large';
const SHAPES: Record<Size, Array<[sprigs: number, size: number]>> = { small: [[150, 0.42], [46, 0.64], [13, 1.05]], large: [[340, 0.3], [105, 0.5], [24, 0.88]] };
const stock = new Map<Size, THREE.BufferGeometry[]>();
const shapesOf = (size: Size) => {
  let made = stock.get(size);
  if (!made) stock.set(size, (made = SHAPES[size].map(([n, s]) => bush('small', '#ffffff', size === 'small' ? 31 : 37, n, s))));
  return made;
};
const chance = (x: number, z: number, k: number) => {
  const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

export class Greens {
  private readonly spots: Record<Size, Array<{ m: THREE.Matrix4; tone: THREE.Color; id: number }>> = { small: [], large: [] };

  /** The shrub of a triangle whose nine numbers begin at `i`; `id`: number of its building, -1 if that is not known yet. */
  add(pos: ArrayLike<number>, i: number, hex: string, id = -1): void {
    // whatever became of the order of the corners, the top is the highest
    let top = i;
    for (const k of [i + 3, i + 6]) if (pos[k + 1] > pos[top + 1]) top = k;
    const [p, q] = [i, i + 3, i + 6].filter((k) => k !== top);
    const [x, y, z] = [0, 1, 2].map((k) => (pos[p + k] + pos[q + k]) / 2);
    const ax = pos[p] - x, az = pos[p + 2] - z, b = pos[top + 1] - y, d = Math.hypot(pos[top] - x, pos[top + 2] - z), a = Math.hypot(ax, az) || 1;
    const m = new THREE.Matrix4().set(ax, 0, (-az * d) / a, x, 0, b, 0, y, az, 0, (ax * d) / a, z, 0, 0, 0, 1).multiply(new THREE.Matrix4().makeRotationY(chance(x, z, 1) * 6.283));
    // the leaves in the picture are darker than the colour of the whole plant; none is as green as the next
    const l = 1.5 * (0.84 + 0.32 * chance(x, z, 2)), warm = 0.94 + 0.16 * chance(x, z, 3), tone = new THREE.Color(hex);
    this.spots[Math.max(a, d) > LARGE ? 'large' : 'small'].push({ m, tone: tone.setRGB(tone.r * l * warm, tone.g * l, tone.b * l), id });
  }

  /** `tagged`: the numbers of the buildings are known */
  meshes(tagged = false): Array<THREE.InstancedMesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>> {
    return (['small', 'large'] as const).filter((s) => this.spots[s].length).map((size) => {
      const list = this.spots[size];
      // copies: every mesh has the numbers of its own buildings
      const [near, mid, far] = shapesOf(size).map((shape) => {
        const g = new THREE.BufferGeometry();
        for (const [name, a] of Object.entries(shape.attributes)) g.setAttribute(name, a.clone());
        return g;
      });
      const mesh = new THREE.InstancedMesh(near, plantMat(), list.length);
      list.forEach(({ m, tone }, i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, tone);
      });
      if (tagged) {
        const ids = new THREE.InstancedBufferAttribute(Float32Array.from(list, (s) => s.id + 1), 1);
        for (const g of [near, mid, far]) g.setAttribute('aBld', ids);
      }
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.name = 'greens';
      setShapes(mesh, near, far, CLOSE, mid);
      return mesh;
    });
  }
}
