import * as THREE from 'three';
import { edgeDepth } from '../../../outline';
import type { CityData, Pt2 } from '../../../types';
import { groundHeight } from '../../terrain';
import { meshes, type Part } from '../../heroes/iconicKit';
import { along, between } from './plan';

/**
 * The app lifts a landmark with the ground below it. A river has to stay level across while the streets beside it rise and fall, and
 * beyond the map's edge the ground of the app ends. So here the street's edge goes with the ground at every point, the water and the
 * quays with the mean height of the street beside them, and what lies between is stretched.
 */
export type Lift = (x: number, y: number, z: number) => number;

const smooth = (v: number[]): number[] => {
  for (let k = 0; k < 3; k++) v = v.map((c, i) => ((v[i - 1] ?? c) + 2 * c + (v[i + 1] ?? c)) / 4);
  return v;
};
const step = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** `edge`: for each point of the axis, places on the street beside it */
export function liftOf(axis: Pt2[], edge: Pt2[][], top = 3.7): Lift {
  const mean = smooth(edge.map((r) => r.reduce((s, [x, z]) => s + groundHeight(x, z), 0) / r.length));
  if (!mean.some((m) => m !== 0)) return () => 0;
  const CELL = 4;
  const cells = new Map<number, [number, number]>();
  const at = (i: number, j: number) => {
    const key = (i + 2000) * 5000 + j + 2000;
    let c = cells.get(key);
    if (!c) cells.set(key, (c = [between(mean, along(axis, i * CELL, j * CELL)), Math.min(1, Math.max(0, (edgeDepth(i * CELL, j * CELL) + 14) / 10))]));
    return c;
  };
  return (x, y, z) => {
    const [u, v] = [x / CELL, z / CELL];
    const [i, j] = [Math.floor(u), Math.floor(v)];
    const [a, b] = [u - i, v - j];
    const q = [at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1)];
    const mix = (k: 0 | 1) => (q[0][k] * (1 - a) + q[1][k] * a) * (1 - b) + (q[2][k] * (1 - a) + q[3][k] * a) * b;
    const m = mix(0);
    const k = step((y + 0.3 + top) / top) * mix(1);
    return k > 0 ? k * groundHeight(x, z) + (1 - k) * m : m;
  };
}

/** no building: neither cut away nor lifted again */
export function settle(mesh: THREE.Mesh, lift: Lift, whole = false): THREE.Mesh {
  const g = mesh.geometry;
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const a = p.array as Float32Array;
  if (whole) {
    g.computeBoundingBox();
    const c = g.boundingBox!.getCenter(new THREE.Vector3());
    const d = lift(c.x, g.boundingBox!.min.y, c.z);
    for (let i = 1; i < a.length; i += 3) a[i] += d;
  } else for (let i = 0; i < a.length; i += 3) a[i + 1] += lift(a[i], a[i + 1], a[i + 2]);
  g.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(p.count), 1));
  mesh.userData.rigid = true;
  return mesh;
}

/** thin ironwork, drawn once for both sides */
let iron: THREE.MeshStandardMaterial | undefined;
export const settled = (p: Part, data: CityData, lift: Lift, thin = false): THREE.Mesh[] =>
  meshes(p, data).map((m) => {
    if (thin) m.material = iron ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide });
    return settle(m, lift);
  });
