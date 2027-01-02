import { Box3, Matrix4, Triangle, Vector3 } from 'three';
import type { Interior } from '../types';

// The depth guide needs 48 of its 80 tiles. The remaining 1536 x 48
// bytes hold a 32 x 16 x 32 page table followed by 640 binary 8³ bricks.
// Use the room frame, common to all the apertures and camera resolutions.
export function emitters({ size: [w, h, d], things }: Interior) {
  const mask = new Uint8Array(1536 * 48);
  const bricks = new Map<number, Uint8Array>();
  const t = new Triangle(),
    voxel = new Box3();
  const grid = new Matrix4().set(256 / w, 0, 0, 128, 0, 128 / h, 0, 0, 0, 0, -256 / d, 0, 0, 0, 0, 1);
  // Include the depth quantisation error of the 8-bit square-root range.
  for (const { geometry, places, surface } of things) {
    if (!surface.glow || surface.indirectOnly || Math.max(...surface.glow) < 1) continue;
    const { position } = geometry.attributes,
      index = geometry.index;
    for (const pose of places ?? [new Matrix4()]) {
      const m = new Matrix4().multiplyMatrices(grid, pose);
      const vertex = (p: Vector3, i: number) => p.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(m);
      for (let i = 0; i < (index?.count ?? position.count); i += 3) {
        vertex(t.a, i);
        vertex(t.b, i + 1);
        vertex(t.c, i + 2);
        const lo = t.a.clone().min(t.b).min(t.c),
          hi = t.a.clone().max(t.b).max(t.c);
        for (let z = Math.max(0, Math.floor(lo.z - 1)); z <= Math.min(255, hi.z + 1); z++)
          for (let y = Math.max(0, Math.floor(lo.y)); y <= Math.min(127, hi.y); y++)
            for (let x = Math.max(0, Math.floor(lo.x)); x <= Math.min(255, hi.x); x++) {
              voxel.min.set(x, y, z - 1);
              voxel.max.set(x + 1, y + 1, z + 2);
              if (!voxel.intersectsTriangle(t)) continue;
              const key = (x >> 3) + 32 * (y >> 3) + 512 * (z >> 3);
              let brick = bricks.get(key);
              if (!brick) bricks.set(key, (brick = new Uint8Array(64)));
              brick[(y & 7) + 8 * (z & 7)] |= 1 << (x & 7);
            }
      }
    }
  }
  const pages = new Map<string, number>();
  for (const [key, brick] of bricks) {
    const id = brick.join(',');
    let page = pages.get(id);
    if (!page) {
      page = pages.size + 1;
      pages.set(id, page);
      if (page > 640) throw Error('Lamp volume too large');
      mask.set(brick, 32768 + 64 * (page - 1));
    }
    mask[key] = page & 255;
    mask[key + 16384] = page >> 8;
  }
  return mask;
}
