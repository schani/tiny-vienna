import * as T from 'three';
import { butterflies } from '../butterflies';
import { Batch, random, pi } from './kit';
import { foliage, type Site } from './foliage';
import { feeding, nursery } from './case';
import wing from './butterfly.json';
import restaurant from './brasserie.json';

export const seats: never[] = [];
export const posts: never[] = [];
export function free(x: number, z: number) {
  const [a, , b] = wing.case;
  if (Math.abs(x - a) < 1.31 && Math.abs(z - b) < 0.49) return false;
  return !wing.fruit.some(([u, , v]) => (u - x) ** 2 + (v - z) ** 2 < 0.13);
}
const flights = new WeakMap<T.Group, (seconds: number, night: number) => void>();
export function update(group: T.Group, seconds: number, night: number) {
  flights.get(group)?.(seconds, night);
}
export function dispose(group: T.Group) {
  flights.delete(group);
  const mats = new Set<T.MeshStandardMaterial>();
  group.traverse((obj) => {
    if (obj instanceof T.Mesh) {
      if (obj instanceof T.InstancedMesh) obj.dispose();
      obj.geometry.dispose();
      mats.add(obj.material);
    }
  });
  for (const mat of mats) {
    mat.map?.dispose();
    mat.dispose();
  }
  group.clear();
}

export async function build(ctx: { checkpoint: () => Promise<void> }) {
  const root = new T.Group(),
    b = new Batch();
  const [x, y, z] = wing.case;
  nursery(b, x, y, z);
  await ctx.checkpoint();
  const stands = wing.fruit.map(([x, y, z]) => feeding(b, x, y, z));
  await ctx.checkpoint();
  const cloud = await butterflies(stands);
  root.add(cloud.group);
  flights.set(root, cloud.update);
  await foliage(b, garden());
  for (const m of b.meshes()) {
    root.add(m);
    await ctx.checkpoint();
  }
  const dining = new Batch();
  await foliage(dining, restaurant.plants as Site[]);
  for (const m of dining.meshes()) {
    root.add(m);
    await ctx.checkpoint();
  }
  return root;
}
function garden() {
  const sites: Site[] = [];
  const R = random(10731);
  for (const [x, z] of wing.artificialTrunksXZ) {
    for (let i = 0; i < 5; i++) {
      const yaw = (i * 2 * pi) / 5;
      sites.push({
        kind: 'pothos',
        x: x + 0.64 * Math.sin(yaw),
        z: z + 0.64 * Math.cos(yaw),
        yaw,
        y: 1.5,
        h: 2 + R() * 0.75,
      });
    }
  }
  for (const [x, z] of [
    [-62, -3.61],
    [-44, -3.8],
    [-38.84, -3.38],
    [-66.9, -6.3],
  ])
    sites.push({ kind: 'banana', x, y: 1, z, h: 3.51 + R() * 0.49 });
  for (const [x, z] of [
    [-61.6, -4.72],
    [-63, -3.1],
    [-54, -8.22],
    [-42, -4.68],
    [-39, -2.42],
    [-63.2, -1.8],
  ])
    sites.push({ kind: 'fern', x, y: 1, z, h: 0.53 + R() * 0.16 });
  return sites;
}
