import type { TreeRecord } from '../types';

/** Stamp a diffuse sky mask into the wall colour canvas before it is uploaded. */
export function paintCanopy(ctx: CanvasRenderingContext2D, trees: TreeRecord[], x: number, z: number): void {
  ctx.save();
  // Wall colour uses RGB. In alpha accumulate the fraction of diffuse sky
  // reaching the ground between crowns. For a spherical crown of radius R at
  // height H and horizontal distance D, its projected solid angle divided by
  // pi is (R/H)^2 (1 + (D/H)^2)^(-3/2). Multiply transmissions where crowns
  // overlap. Avoid treating trees as solid columns in the building height map.
  ctx.globalCompositeOperation = 'destination-out';
  const kernel = ctx.createRadialGradient(0, 0, 0, 0, 0, 3);
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    kernel.addColorStop(t, `rgba(0,0,0,${i === 24 ? 0 : (1 + 9 * t * t) ** -1.5})`);
  }
  ctx.fillStyle = kernel;
  for (const tree of trees) {
    const height = Math.max(1, tree.h * 0.65 + (tree.off ?? 0));
    ctx.setTransform(height, 0, 0, height, tree.x - x, tree.z - z);
    ctx.globalAlpha = Math.min(0.9, (tree.r / height) ** 2);
    ctx.fillRect(-3, -3, 6, 6);
  }
  ctx.restore();
}
