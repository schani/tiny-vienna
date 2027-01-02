import { climber } from './climber';
import type * as T from 'three';
import type { Context } from '../types';
import { menus } from './menu';
import { panels } from './panels';
import { sill } from './sill';
import { contact } from './contact';
import { Kit } from './kit';
import { room, chair, table } from './dining';
import { counter } from './bar';
import { architecture, mezzanine } from './structure';
import { tables, seats, level, centre } from './plan';
export { free, posts, seats } from './plan';

export async function build(ctx: Context) {
  const k = new Kit(await contact(ctx.checkpoint));
  // Mortar continues under the reveal around each stone and across the threshold.
  k.box('stone', 0x938775, 0, -0.031, -2.355, 31.7, 0.052, 14.89);
  for (let i = 0; i <= 54; i++) {
    for (let j = (i + 1) % 2; j <= 26; j += 2) k.tile(i, j);
    await ctx.checkpoint();
  }
  k.box('leather', 0x686665, 0, 0.005, 4.395, 2.73, 0.01, 1.19, 0.004);
  await architecture(k, ctx);
  mezzanine(k);
  await ctx.checkpoint();
  room(k);
  climber(k);
  await sill(k, ctx);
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
      k.cyl('metal', 0xd3cbc1, x, 3.238, z, 0.087, 0.166, 0.87, 24);
      for (const h of [3.175, 3.211, 3.247, 3.283]) k.hoop(0x868078, x, h, z, 0.087);
      k.cyl('metal', 0xd0c8b9, x, 3.124, z, 0.134, 0.069, 0.64, 24);
      k.cyl('metal', 0xb6b1a3, x, 3.058, z, 0.188, 0.066, 0.72, 24);
      k.cyl('glass', 0xe2d6c0, x, 2.958, z, 0.239, 0.136, 0.78, 24);
      k.hoop(0xc6bda9, x, 2.89, z, 0.239);
      for (let j = 0; j < 16; j++) {
        const u = Math.sin((j * Math.PI) / 8),
          v = Math.cos((j * Math.PI) / 8);
        k.rod('glass', 0xffebd6, x + 0.239 * u, 2.89, z + 0.239 * v, x + 0.186 * u, 3.026, z + 0.186 * v, 0.007);
      }
      k.cyl('light', 0xffe0ac, x, 3.001, z, 0.053, 0.128, 1, 24);
    }
  }
  menus(k.group);
  await ctx.checkpoint();
  panels(k.group);
  return k.finish();
}
export function update(group: T.Group, _seconds: number, night: number, x = centre, y = 1.6, z = 0) {
  // Hysteresis prevents switching at each footstep along a distance contour.
  const d = Math.hypot(Math.max(0, Math.abs(x - centre) - 15.85), Math.max(0, z - 5.09, -9.8 - z), Math.max(0, y - 17));
  const near = group.children[0],
    far = group.children[1];
  near.visible = d < (near.visible ? 18 : 15);
  far.visible = !near.visible && d < 120;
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
  group.userData.contact.dispose();
  group.clear();
}
