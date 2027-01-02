import * as THREE from 'three';
import type { Context, Place } from '../types';
import { ground, cascade } from './surfaces';
import { crossing } from './crossing';
import { display, lights } from './gallery';
import { foyer } from './foyer';
import { lettuce, shelves, slabs } from './stream';
import { grotto } from './grotto';
import { Shapes } from './shapes';
export { free } from './paths';

export const seats: Place[] = [
  { x: -61.4, y: 1.36, z: 1.54, az: Math.PI, kind: 'bench' },
  { x: -52.33, y: 1.36, z: 1.54, az: Math.PI, kind: 'bench' },
  { x: -51.67, y: 1.36, z: 1.54, az: Math.PI, kind: 'bench' },
  { x: -49.87, y: 1.36, z: 1.54, az: Math.PI, kind: 'bench' },
  { x: -40.6, y: 1.36, z: 1.54, az: Math.PI, kind: 'bench' },
];
export const posts: Place[] = [
  { x: -75.13, y: 0.14, z: -4.32, az: 0, kind: 'cashier' },
  { x: -41.8, y: 0.9, z: -7.15, az: -2.64, kind: 'visitor' },
  { x: -60.8, y: 0.9, z: -6.27, az: -0.18, kind: 'visitor' },
  { x: -47.6, y: 0.9, z: -0.61, az: 3.42, kind: 'visitor' },
  { x: -52.8, y: 3.9, z: -3.38, az: 0.42, kind: 'visitor' },
];

function lobby(s: Shapes) {
  s.box([-73.28, 0.04, -2.28], [8.26, 0.2, 7.64], 0xb7a487);
  for (let i = 0; i < 5; i++) {
    const h = 0.152 * (i + 1);
    s.box([-71.74 + i * 0.32, 0.14 + h / 2, -2.1], [0.322, h, 2.45], 0xb1a28b);
  }
  s.box([-69.725, 0.52, -2.1], [1.15, 0.76, 2.45], 0xb2a48c);
  for (const z of [-3.32, -0.88]) {
    for (const [x, y] of [
      [-71.78, 0.29],
      [-70.45, 0.9],
      [-69.32, 0.9],
    ])
      s.log([x, y, z], [x, y + 0.9, z], 0.032, 0x474036);
    s.log([-71.88, 1.16, z], [-70.45, 1.8, z], 0.046, 0x684426);
    s.log([-70.45, 1.8, z], [-69.32, 1.8, z], 0.046, 0x684426);
  }
  s.box([-74.72, 0.64, -3.43], [2.92, 1, 0.65], 0x633c2b);
  s.box([-74.72, 1.16, -3.43], [3.04, 0.08, 0.75], 0xa0754e);
  s.box([-74.48, 1.25, -3.4], [0.54, 0.11, 0.37], 0x282323);
  s.box([-74.49, 1.52, -3.34], [0.48, 0.36, 0.07], 0x403633);
  for (let j = 0; j < 5; j++) {
    s.box([-76.1, 0.45 + j * 0.4, -1.72], [0.56, 0.05, 3.3], 0x876448);
    for (let k = 0; k < 18; k++)
      s.box(
        [-76, 0.59 + j * 0.4, -3.2 + k * 0.17],
        [0.27, 0.24 + s.random() * 0.065, 0.145],
        [0x78793e, 0x7e3f26, 0xc08843, 0x485b63][Math.floor(s.random() * 4)],
        0,
        0.73 + s.random() * 0.38,
      );
  }
}

export async function build(ctx: Context) {
  const group = new THREE.Group(),
    s = new Shapes(group),
    rand = s.random;
  group.name = 'Schmetterlinghaus';
  lobby(s);
  await foyer(s, ctx);
  await ctx.checkpoint();
  s.box([-50.97, 0.68, -3.6], [36.36, 0.25, 12.4], 0x352c20);
  ground(group);
  lights(s);
  display(s);
  cascade(group);
  await grotto(group, ctx);
  shelves(s);
  slabs(group);
  lettuce(s);
  for (let i = 0; i < 36; i++)
    s.boulder(
      [-53.88 + rand() * 0.37, 0.858, -4.66 - rand() * 0.58],
      [0.07, 0.018 + rand() * 0.043, 0.064],
      0xb7c3ad,
      0.55 + rand() * 0.5,
    );
  await ctx.checkpoint();
  await s.finish(ctx.checkpoint);
  await crossing(group, ctx.checkpoint);
  return group;
}
export function update(group: THREE.Group, seconds: number, night: number) {
  group.userData.shades.emissiveIntensity = 0.28 + night * 1.44;
  group.userData.ripple.value = seconds;
}
export function dispose(group: THREE.Group) {
  const materials = new Set<THREE.Material>();
  group.traverse((m) => {
    if (m instanceof THREE.Mesh) {
      if (m instanceof THREE.InstancedMesh) m.dispose();
      m.geometry.dispose();
      for (const mat of Array.isArray(m.material) ? m.material : [m.material]) materials.add(mat);
    }
  });
  for (const m of materials) {
    if (m instanceof THREE.MeshStandardMaterial) m.map?.dispose();
    m.dispose();
  }
}
