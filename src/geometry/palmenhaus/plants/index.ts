import type { Context } from '../types';
import { entrance } from './entrance';
import { palmBark } from './reeds';
import { ivy } from './ivy';
import { understory } from './understory';
import { layers } from './outside';
import { details } from './detail';
import { atlas } from './atlas';
import * as T from 'three';
import { butterflies } from '../butterflies';
import { Batch, random, pi, V, offset, shape } from './kit';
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
const flights = new WeakMap<
  T.Group,
  (seconds: number, night: number, x: number, y: number, z: number, inside: boolean) => void
>();
export function update(group: T.Group, seconds: number, night: number, x = 0, y = 0, z = 0, inside = false) {
  flights.get(group)?.(seconds, night, x, y, z, inside);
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

export async function build(ctx: Pick<Context, 'checkpoint' | 'shoulder'>) {
  const root = new T.Group(),
    jungle = new T.Group(),
    restaurantRoom = new T.Group(),
    b = new Batch();
  const [x, y, z] = wing.case;
  b.garden = true;
  nursery(b, x, y - 0.115, z);
  await ctx.checkpoint();
  const stands = wing.fruit.map(([x, y, z]) => feeding(b, x, y - 0.115, z));
  await ctx.checkpoint();

  root.add(jungle, restaurantRoom);

  const detail = details();

  const plants = garden(),
    all = restaurant.plants as Site[],
    door = all.filter((s) => s.z === -0.65 && Math.abs(s.x + 16.95) < 3),
    trees = all.filter((s) => !door.includes(s));
  const doorway = await entrance(root, door, ctx.checkpoint);
  // Indoor beds behind the cabinet and beside the bridge have their
  // own planting. Do not multiply the distant terrace silhouettes.
  const trained: Site[] = [];
  for (const [x, z, h] of [
    [-43.52, -8.74, 4.62],
    [-39.91, -8.52, 4.81],
    [-38.77, -8.3, 4.23],
    [-56.31, -5.1, 3.89],
    [-48.51, -4.7, 4.27],
    [-54, -7.59, 2.92],
  ]) {
    for (const side of [-1, 1])
      trained.push({ kind: 'pothos', x: x + 0.12 * side, y: 0.9, z, h, r: 0.49, yaw: 0.66 * side });
    trained.push({ kind: 'fern', x, y: 0.9, z: z + 0.26, h: 0.62 });
    trained.push({ kind: 'orchid', x: x + 0.24, y: 0.9, z: z + 0.35, h: 0.87 });
  }
  // Puppenkasten, 3r. Let the broad leaves hang in front of the
  // clipped fig with a low bank of colour clear of the cabinet doors.
  trained.push(
    { kind: 'pothos', x: -43.26, y: 1.01, z: -8.22, h: 2.43, r: 0.42, yaw: -0.55 },
    { kind: 'orchid', x: -43.29, y: 0.9, z: -8.09, h: 0.72, yaw: -0.56 },
    { kind: 'hibiscus', x: -43.61, y: 0.9, z: -8.25, h: 0.89, yaw: 0.17 },
  );
  await foliage(b, [...plants, ...trained]);
  datePalm(b);
  // Perches on the actual banana midribs closest to the chrysalis case.
  const perches: T.Vector3[] = [];
  for (const [key, batch] of b.parts) {
    if (!key.startsWith('banana')) continue;
    const position = batch.g.attributes.position;
    for (const pose of batch.poses) {
      // Each half blade has three vertices per section, starting
      // on the midrib. Torn sections may share their contact point.
      for (const fraction of [0.35, 0.57, 0.79]) {
        const row = Math.floor((position.count / 6) * fraction);
        const tip = new V().fromBufferAttribute(position, row * 3).applyMatrix4(pose);
        if (tip.x > -46 && tip.x < -39 && tip.z < -3 && perches.every((p) => p.distanceToSquared(tip) > 0.026))
          perches.push(tip);
      }
    }
  }
  perches.sort((a, b) => a.z - b.z);
  const cloud = await butterflies(stands, perches, ctx.shoulder);
  jungle.add(cloud.group);
  await atlas(b, -55, 2.62, -5.19, pi);
  for (const m of b.meshes()) {
    if (m.geometry.userData.far) jungle.add(detail.split(m, m.geometry.userData.far));
    jungle.add(m);
    await ctx.checkpoint();
  }
  const thin = await understory(jungle, ctx.checkpoint);
  const dining = new Batch();
  dining.bark = await palmBark();
  await foliage(dining, trees);
  for (const m of dining.meshes()) {
    if (m.geometry.userData.far) restaurantRoom.add(detail.split(m, m.geometry.userData.far));
    restaurantRoom.add(m);
    await ctx.checkpoint();
  }
  await ivy(restaurantRoom);
  const butterflyLayer = await layers(root, jungle, plants, false, ctx.checkpoint);
  await ctx.checkpoint();
  const brasserieLayer = await layers(root, restaurantRoom, trees, true, ctx.checkpoint);
  detail.ready(root, restaurantRoom);
  flights.set(root, (t, n, x, y, z, inside) => {
    doorway(x, z);
    butterflyLayer(x, y, z, inside);
    brasserieLayer(x, y, z, inside);
    detail.update(x, y, z, inside);
    if (jungle.visible) thin(x, y, z);
    cloud.group.visible = jungle.visible;
    if (cloud.group.visible) cloud.update(t, n);
  });
  update(root, 0, 0);
  return root;
}
// The small date palm on the inner shoulder of the upper landing, 6r.
// Instance a curved rachis and paired, folded pinnae as a whole frond.
function datePalm(b: Batch) {
  const o = new V(-51.3, 4.64, -7.07),
    q = new T.Quaternion();
  const pot = () => new T.CylinderGeometry(1, 0.76, 1, 24);
  b.put('palm tub', pot, b.solid, o, new V(0.29, 0.61, 0.29), q, 0x513d37);
  b.put(
    'palm lip',
    () => new T.TorusGeometry(0.29, 0.024, 6, 24),
    b.solid,
    offset(o, 0, 0, 0.302),
    new V(1, 1, 1),
    q.setFromAxisAngle(new V(1, 0, 0), pi / 2),
    0x715446,
  );
  const top = offset(o, 0.9, 0.057, 1.06);
  b.rod(o, top, 0.082, 0x69442f);
  for (let i = 0; i < 19; i++) {
    const p = o.clone().lerp(top, 0.3 + i * 0.036);
    b.rod(p, offset(p, i * 2.4, 0.078, 0.068), 0.034, i % 3 ? 0x896442 : 0x594127);
  }
  const frond = () => {
    const pos: number[] = [],
      idx: number[] = [];
    let prev = 0;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20,
        j = pos.length / 3,
        y = t * (0.61 - t);
      pos.push(-0.009, y, t, 0.009, y, t);
      if (i) idx.push(prev, j, j + 1, prev, j + 1, prev + 1);
      prev = j;
      if (i < 3) continue;
      for (const side of [-1, 1]) {
        const w = 0.18 * Math.sin(pi * (t - 0.07));
        const k = pos.length / 3;
        pos.push(side * w, y - w * 0.47, t + 0.075, side * w * 1.36, y - w, t + 0.17, side * w, y - w * 0.47, t + 0.108);
        idx.push(j, k, k + 2, k, k + 1, k + 2);
      }
    }
    return shape(pos, idx);
  };
  for (let i = 0; i < 15; i++) {
    q.setFromEuler(new T.Euler(0.29 - (1.26 * i) / 15, i * 2.4, 0.24 * Math.sin(i), 'YXZ'));
    b.put('date frond', frond, b.solid, top, new V(1, 0.89, 0.84 + 0.09 * Math.sin(i)), q, i % 3 ? 0x627b56 : 0x395843);
  }
}

export function garden() {
  const sites: Site[] = [],
    R = random(10731);
  for (const [x, z] of wing.artificialTrunksXZ) {
    for (let i = 0; i < 9; i++) {
      const yaw = (i * 2 * pi) / 9,
        dx = Math.sin(yaw),
        dz = Math.cos(yaw);
      const opening = (dz < 0 && Math.abs(dx) < 0.75) || (dx * (x + 52.5) < 0 && Math.abs(dz) < 0.75);
      const radius = 1.414;
      sites.push({
        kind: 'pothos',
        r: opening ? 0.23 : 0.39,
        x: x + radius * dx,
        z: z + radius * dz,
        yaw,
        y: 1.12,
        h: opening ? 2.15 : 4.17 + 1.27 * R(),
      });
      if (!opening) {
        sites.push({ kind: 'vine', x: x + 1.21 * dx, z: z + 1.21 * dz, yaw, y: 6.33, h: 2.4 + R() * 2.1 });
        sites.push({ kind: 'schefflera', x: x + 1.18 * dx, z: z + 1.18 * dz, yaw, y: 6.34, h: 0.74 + R() });
      }
      sites.push({ kind: 'moss', x: x + 1.35 * dx, z: z + 1.35 * dz, yaw, y: 0.97, h: 0.073, r: 0.29 });
      if (i % 2 === 0)
        sites.push({
          kind: i % 4 ? 'fern' : 'orchid',
          x: x + 1.36 * dx,
          z: z + 1.36 * dz,
          yaw,
          y: 1.31,
          h: 0.57 + R() * 0.32,
        });
    }
  }
  // Clumps rooted in the upper lip of the rocks, away from the treads.
  for (let i = 0; i < 18; i++) {
    const x = -54.34 + R() * 3.65;
    sites.push({ kind: i % 3 === 0 ? 'vine' : 'pothos', x, y: i % 3 === 0 ? 3.37 : 1.51, z: -7.6, h: 1.18 + R() * 0.62 });
  }
  for (const [x, z] of [
    [-62, -3.61],
    [-44.23, -3.27],
    [-38.84, -3.38],
    [-66.43, -6.3],
  ])
    sites.push({ kind: 'banana', x, y: 0.882, z, r: x < -66 ? 1.96 : x === -44.23 ? 1.75 : undefined, h: 3.51 + R() * 0.49 });
  for (const [x, z] of [
    [-61.6, -4.72],
    [-63, -3.1],
    [-42, -4.68],
    [-39, -2.42],
    [-63.2, -1.8],
    [-42.56, -8.49],
  ])
    sites.push({ kind: 'fern', x, y: 0.882, z, h: 0.53 + R() * 0.16 });
  for (const [i, [x, z]] of wing.trees.entries()) {
    if (i === 1) continue; // stairs
    sites.push({
      kind: i % 2 ? 'palm' : 'ficus',
      x: x + (i === 0 ? 0.71 : i === 5 ? -0.6 : 0),
      y: 0.882,
      z: z > 1.2 ? 0.98 : z,
      h: z > 0.3 ? 3.95 + R() * 0.5 : 4.8 + R() * 1.48,
      r: z > 0.3 ? 1.15 : Math.min(1.97, 2.39 - z, (z + 9.41) * 0.79),
    });
  }
  for (const [x, z] of [
    [-57.4, -4.9],
    [-47.4, -4.72],
    [-57.8, -2.55],
    [-49, -2.21],
  ]) {
    sites.push({ kind: 'fan', x, y: 0.809, z, h: 1.28 + R() * 0.54 });
    sites.push({ kind: 'hibiscus', x: x + 0.24, y: 0.809, z, h: 1.1 + R() * 0.38 });
  }
  // The ledge above the falls and the two banks seen from under the bridge.
  for (let j = 0; j < 19; j++) {
    const x = -54.6 + 0.19 * R(),
      z = -6.84 + R() * 1.29;
    sites.push({ kind: j % 5 ? 'moss' : 'orchid', x, y: 3.72, z, h: j % 5 ? 0.047 : 0.46, r: 0.16 });
  }
  for (let j = 0; j < 45; j++) {
    const x = -55.84 + R() * 6.54;
    sites.push({ kind: j % 5 ? 'moss' : 'vine', x, y: 3.12 + R() * 0.17, z: -7.24, h: j % 5 ? 0.091 : 1.81, r: 0.27 });
  }
  for (const x of [-53.84, -52.76, -51.52, -48.73, -56.47]) {
    sites.push({ kind: 'fern', x, y: 0.838, z: -5.21, h: 0.78 });
    sites.push({ kind: 'schefflera', x: x + 0.25, y: 0.838, z: -5.18, h: 1.27 });
    sites.push({ kind: 'orchid', x: x + 0.19, y: 0.9, z: -5.35, h: 0.76 });
    sites.push({ kind: 'lantana', x: x + 0.35, y: 0.9, z: -5.29, h: 0.72 });
  }
  const path = new T.CatmullRomCurve3(
    wing.loop.slice(0, -1).map(([x, z]) => new V(x, 0, z)),
    true,
  ).getPoints(180);
  const [left, back, right, front] = wing.bounds;
  for (let i = 0; i < 1900; i++) {
    const x = left + R() * (right - left),
      z = back + R() * (front - back);
    if ((z < -7.51 && x > -62.33 && x < -42.83) || (x < -64.6 && z > -4.68 && z < -1.12) || !free(x, z)) continue;
    if (wing.fruit.some(([a, , b]) => (x - a) ** 2 + (z - b) ** 2 < 0.26)) continue;
    let wet = false;
    const poly = wing.waterPolygon;
    for (let i = 0; i < poly.length; i++) {
      const [a, b] = poly[i],
        [c, d] = poly[(i + 1) % poly.length];
      if (b > z !== d > z && x < a + ((c - a) * (z - b)) / (d - b)) wet = !wet;
    }
    if (wet) continue;
    const h = 0.28 + R() ** 2 * 1.86;
    if (
      x - left < h * (i % 6 === 5 ? 0.76 : 0.56) ||
      right - x < h * (i % 6 === 5 ? 0.76 : 0.56) ||
      z - back < h * (i % 6 === 5 ? 0.76 : 0.56) ||
      front - z < h * (i % 6 === 5 ? 0.76 : 0.56)
    )
      continue;
    if (path.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < (1.01 + 0.37 * h) ** 2)) continue;
    if (sites.some((p) => (x - p.x) ** 2 + (z - p.z) ** 2 < (0.22 + 0.17 * h) ** 2)) continue;
    const kind = (['lantana', 'schefflera', 'hibiscus', 'orchid', 'schefflera', 'fan'] as const)[i % 6];
    sites.push({ kind, x, y: 0.882, z, h: kind === 'orchid' ? Math.min(0.64, h) : h, yaw: R() * pi * 2 });
  }
  for (const [x, z] of [
    [-51.56, -4.94],
    [-52.17, -5.12],
    [-53.32, -5.08],
    [-56.95, -3.42],
    [-46.92, -3.83],
  ])
    sites.push({ kind: 'lettuce', x, y: 0.852, z, h: 0.05 });
  sites.push({ kind: 'basket', x: -52.14, y: 3.31, z: -4.58, h: 0.73 });
  for (const [x, z] of [
    [-47.72, 1.12],
    [-58.93, 1.3],
    [-40.95, 1.12],
  ]) {
    sites.push({ kind: 'papaya', x, z, y: 0.88, h: 3.79 });
    sites.push({ kind: 'hibiscus', x: x + 0.47, z, y: 0.88, h: 1.48 });
  }
  for (const side of [-1, 1]) {
    const x = -52.5 + side * 2.5;
    for (let i = 0; i < 17; i++) {
      const z = -6.29 + (i % 6) * 0.24;
      sites.push({ kind: 'moss', x: x - side * (0.69 + R() * 0.18), z, y: 3.31 + R() * 0.4, h: 0.104, r: 0.19 });
      if (i % 3 === 0) sites.push({ kind: 'vine', x: x - side * 0.84, z: -5.83 + 0.07 * i, y: 3.36, h: 0.29 + 0.47 * R() });
      if (i % 4 === 0) sites.push({ kind: 'bromeliad', x: x - side * 0.83, z: -5.72 + 0.083 * i, y: 3.5, h: 0.41 });
    }
    for (const a of [0.32, 0.79, 1.19]) {
      sites.push({
        kind: 'pothos',
        x: x - side * 1.29 * Math.sin(a),
        z: -3.85 - 1.29 * Math.cos(a),
        yaw: pi + side * a,
        y: 0.97,
        h: 1.16 + R() * 0.88,
        r: 0.145,
      });
      sites.push({ kind: 'bromeliad', x: x - side * 1.42 * Math.sin(a), z: -3.85 - 1.42 * Math.cos(a), y: 0.96, h: 0.53 });
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = -54.34 + i * 0.35;
    sites.push({ kind: 'alocasia', x, y: 0.828, z: -4.57 + 0.24 * R(), h: 0.49 + R() * 0.47 });
    if (i === 3) sites.push({ kind: 'croton', x, y: 0.842, z: -4.21, h: 1.49 + R() * 0.44 });
    if (i % 3) sites.push({ kind: 'orchid', x, y: 0.837, z: -5.13, yaw: pi - 0.4, h: 0.71 + R() * 0.31 });
    sites.push({ kind: 'bromeliad', x, y: 1.36, z: -5.51, h: 0.25 + 0.23 * R() });
  }
  sites.push({ kind: 'papaya', x: -48.42, z: -1.27, y: 0.88, h: 4.64 });
  for (let i = 0; i < 7; i++)
    sites.push({
      kind: 'pothos',
      r: 0.36,
      x: i < 4 ? -49.06 + 0.15 * i : -53.76 + 0.43 * i,
      z: i < 4 ? -6.48 - i * 0.27 : -7.26,
      y: 4.58,
      h: 0.53 + 0.24 * R(),
      yaw: -1.24,
    });
  sites.push({ kind: 'papaya', x: -51.97, z: -4.96, y: 3.71, h: 1.72 });
  sites.push({ kind: 'croton', x: -52.19, z: -6.91, y: 4.62, h: 1.05 });
  return sites;
}
