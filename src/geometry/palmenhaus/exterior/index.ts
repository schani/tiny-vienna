import * as THREE from 'three';
import { fasteners } from './fasteners';
import { pavilionCarvings } from './carving';
import { PAVING } from '../../terrace';
import { hallAxis, lamps, masts, steps, tables, tubs, umbrellas } from './layout';

export const seats = tables.flatMap(({ chairs }) => chairs.map(({ x, z, a }) => ({
  x, y: PAVING + 0.46, z, az: a + Math.PI, kind: 'chair',
})));

export const posts = [-39, -25, -8, 10].map((x) => ({
  x, y: PAVING, z: 11.65, az: Math.PI, kind: 'waiter',
  way: [[x - 3, 11.65], [x + 3, 11.65]] as [number, number][],
}));

const obstacles = [
  ...[...masts, ...umbrellas, ...lamps].map(({ x, z }) => ({ x, z, r: 0.37 })),
  ...tubs.map(({ x, z }) => ({ x, z, r: 0.64 })),
  ...tables.map(({ x, z }) => ({ x, z, r: 0.68 })),
  ...seats.map(({ x, z }) => ({ x, z, r: 0.49 })),
];

export function free(x: number, z: number) {
  if (x < -52 || x > 34 || z < 5.09 || z > 17.3) return true;
  // Inside the café override the street grid no longer protects the
  // portico, its raised side bays and the feet of the Ionic columns.
  const u = Math.abs(x - hallAxis);
  if (u < 1.39 && z <= 6.7) return 0.95;
  if ((u < 11.85 && z <= 6.7) || (u < 15.95 && z <= 6.2)) return false;
  if (u <= 2.58) for (const step of steps) if (u <= step.half && z <= step.front) return step.y;
  for (const o of obstacles) if ((x - o.x) ** 2 + (z - o.z) ** 2 < o.r ** 2) return false;
  return true;
}

// Close-up tableware only. The furniture stays in the main building mesh.
export async function build(ctx: { quality: 'low' | 'high'; checkpoint(): Promise<void> }) {
  const group = new THREE.Group();
  group.name = 'palmenhaus-terrace';
  const settings = tables.flatMap(({ x, z, chairs, k }) => chairs.slice(0, 1 + k % chairs.length).map(({ a }) => ({
    x: x + 0.29 * Math.sin(a), z: z + 0.29 * Math.cos(a), a,
  })));
  const matrix = new THREE.Matrix4();
  const ceramic = (profile: [number, number][], color: string, offset = 0) => {
    const geometry = new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), ctx.quality === 'low' ? 8 : 12);
    const material = new THREE.MeshStandardMaterial({ color, roughness: 0.28 });
    const mesh = new THREE.InstancedMesh(geometry, material, settings.length);
    settings.forEach(({ x, z, a }, i) => {
      matrix.makeRotationY(a).setPosition(x + offset * Math.cos(a), PAVING + 0.76, z - offset * Math.sin(a));
      mesh.setMatrixAt(i, matrix);
    });
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  ceramic([[0, 0], [0.05, 0.002], [0.085, 0.012], [0.085, 0.018], [0.05, 0.008], [0, 0.008]], '#ebe6d9');
  await ctx.checkpoint();
  ceramic([[0.026, 0.008], [0.035, 0.03], [0.045, 0.079], [0.04, 0.079], [0.036, 0.067]], '#faf5e7');
  ceramic([[0.038, 0.068], [0, 0.068]], '#563621');
  await ctx.checkpoint();
  ceramic([[0.019, 0], [0.019, 0.008], [0.006, 0.012], [0.006, 0.022], [0.018, 0.077], [0, 0.087]], '#b3b8bc', 0.12);
  await ctx.checkpoint();
  group.add(fasteners());
  await ctx.checkpoint();
  await pavilionCarvings(group, ctx.quality === 'high', () => ctx.checkpoint());
  return group;
}

export function update(_group: THREE.Group, _seconds: number, _night: number) {}

export function dispose(group: THREE.Group) {
  group.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    if (mesh instanceof THREE.InstancedMesh) mesh.dispose();
    mesh.geometry.dispose();
    mesh.material.dispose();
  });
  group.clear();
}
