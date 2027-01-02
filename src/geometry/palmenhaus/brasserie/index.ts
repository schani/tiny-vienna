import type * as T from 'three';
import type { Context } from '../types';
import { menus } from './menu';
import { panels } from './panels';
import { Kit } from './kit';
import { room, chair, table } from './dining';
import { counter } from './bar';
import { architecture, mezzanine } from './structure';
import { tables, seats, level, centre } from './plan';
export { free, posts, seats } from './plan';

export async function build(ctx: Context) {
  const k = new Kit();
  // Mortar continues under the reveal around each stone and across the threshold.
  k.box('stone', 0x938775, 0, -0.031, -2.355, 31.7, 0.052, 14.89);
  for (let i = -19; i <= 19; i++) {
    for (let j = 0; j < 18; j++) k.tile((i * 31.7) / 39, -9.8 + ((j + 0.5) * 14.89) / 18);
    await ctx.checkpoint();
  }
  k.box('leather', 0x686665, 0, 0.005, 4.395, 2.73, 0.01, 1.19, 0.004);
  await architecture(k, ctx);
  mezzanine(k);
  await ctx.checkpoint();
  room(k);
  await ctx.checkpoint();
  for (const p of seats) {
    k.lift = level(p.x - centre, p.z);
    k.around(p.x - centre, p.z, p.az - (Math.cos(p.az) < 0 ? Math.PI : 0), () => chair(k, p));
    await ctx.checkpoint();
  }
  for (const t of tables) {
    k.lift = level(t.x, t.z);
    k.around(t.x, t.z, 0.014 * Math.sin(6 * t.x + t.z), () => table(k, t));
    await ctx.checkpoint();
  }
  k.lift = 0;
  await counter(k, ctx.checkpoint);
  await ctx.checkpoint();
  for (const z of [-0.31, 3.45]) {
    // Suspension wires are tied across the room at the springing level.
    k.rod('metal', 0x534335, -15.85, 7.22, z, 15.85, 7.22, z, 0.018);
    for (let i = -4; i <= 4; i++) {
      if (!i) continue;
      await ctx.checkpoint();
      const x = i * 3.75;
      k.lift = level(x, z);
      const top = 7.22 - k.lift;
      k.cyl('metal', 0x574e42, x, (top + 3.27) / 2, z, 0.009, top - 3.27);
      k.cyl('metal', 0xb4ada3, x, 3.21, z, 0.11, 0.175, 0.84, 24);
      k.cyl('glass', 0xe2d6c0, x, 3.01, z, 0.264, 0.238, 0.42, 24);
      k.hoop(0xc6bda9, x, 2.89, z, 0.264);
      for (let j = 0; j < 20; j++) {
        const u = Math.sin((j * Math.PI) / 10),
          v = Math.cos((j * Math.PI) / 10);
        k.rod('glass', 0xffebd6, x + 0.264 * u, 2.89, z + 0.264 * v, x + 0.109 * u, 3.13, z + 0.109 * v, 0.007);
      }
      k.cyl('light', 0xffe0ac, x, 3.001, z, 0.053, 0.128, 1, 24);
    }
  }
  menus(k.group);
  await ctx.checkpoint();
  panels(k.group);
  return k.finish();
}
export function update(group: T.Group, _seconds: number, night: number) {
  group.userData.dusk.value = night;
}
export function dispose(group: T.Group) {
  const mats = new Set<T.Material>();
  group.traverse((o) => {
    if ('isInstancedMesh' in o) (o as T.InstancedMesh).dispose();
    if ('isMesh' in o) {
      const m = o as T.Mesh;
      m.geometry.dispose();
      for (const a of Array.isArray(m.material) ? m.material : [m.material]) mats.add(a);
    }
  });
  mats.forEach((m) => {
    if ('map' in m) (m.map as T.Texture | null)?.dispose();
    m.dispose();
  });
  group.clear();
}
