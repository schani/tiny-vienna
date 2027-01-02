import type { Context } from '../types';
import { INSIDE_IRON } from '../finish';
import { undergrowth } from '../plants/canopy';
import { Batch, pigment } from '../plants/kit';
import type { Kit } from './kit';

// Low plants from the lounge photograph, using the same species and geometry
// as the adjoining greenhouse. Trees rooted at floor level live in plants/.
export async function sill(k: Kit, ctx: Context) {
  const plants = new Batch();
  const leaf = pigment(undefined, true);
  const pots = ['schefflera', 'hibiscus', 'orchid', 'fan', 'lantana', 'schefflera', 'orchid'] as const;
  for (let i = 0; i < pots.length; i++) {
    undergrowth(plants, leaf, {
      kind: pots[i],
      x: -15.38,
      y: 1.45,
      z: 0.68 + i * 0.446,
      h: [0.69, 0.41, 0.5, 0.59, 0.52, 0.72, 0.45][i],
      r: 0.213,
      yaw: i * 2.36,
    });
    await ctx.checkpoint();
  }
  // Two drops from the lighting bridge, two from the end glazing.
  k.rod('metal', INSIDE_IRON, -15.49, 7.22, -0.31, -15.49, 7.22, 3.45, 0.019);
  for (const [x, y, z, h] of [
    [-9.06, 6.56, 4.47, 4.21],
    [9.25, 6.56, 4.47, 3.53],
    [-15.49, 7.22, 0.37, 4.77],
    [-15.49, 7.22, 3.27, 4.19],
  ]) {
    for (let i = 0; i < (x < -15 ? 1 : 3); i++) {
      undergrowth(plants, leaf, { kind: 'vine', x, y, z, h: h / (1 + i * 0.57), yaw: i * 2.4 });
    }
    await ctx.checkpoint();
  }
  for (const m of plants.meshes()) k.group.add(m);
}
