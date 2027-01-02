import * as THREE from 'three';
import type { TreeRecord } from '../../../types';
import { ORIGIN, TURN } from '../../terrace';

/** View of the Burggarten along the outward normal of the glass. Two
 * depth slices let a passing walker see through gaps between the crowns.
 * Each pair stores foliage and bare branches, in 20 cm cells. */
export function gardenTrees(trees: TreeRecord[]) {
  const w = 1024, h = 128, pixels = new Uint8Array(w * h * 4);
  const cos = Math.cos(TURN), sin = Math.sin(TURN);
  for (const tree of trees) {
    const x = tree.x - ORIGIN[0], z = tree.z - ORIGIN[1];
    const along = x * cos - z * sin, depth = x * sin + z * cos;
    if (depth < 18 || depth > 90 || Math.abs(along) > 100) continue;
    const layer = depth < 36 ? 0 : 2;
    const centre = along * 5 + w / 2, foot = (tree.off ?? 0) * 5;
    const height = tree.h * 5, r = tree.r * 5;
    let seed = Math.floor(tree.x * 343 + tree.z * 717);
    const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const dot = (u: number, v: number, channel: number, value: number) => {
      if (u < 0 || u >= w || v < 0 || v >= h) return;
      const index = 4 * (Math.floor(u) + w * Math.floor(v)) + layer + channel;
      pixels[index] = Math.max(pixels[index], value);
    };
    const branch = (u: number, v: number, end: number, top: number, level: number) => {
      const steps = Math.ceil(Math.hypot(end - u, top - v));
      for (let j = 0; j <= steps; j++) {
        const t = j / Math.max(1, steps);
        dot(u + (end - u) * t, v + (top - v) * t, 1, 250 - level * 46);
      }
      if (level < 3) {
        const reach = r * (level ? .34 : .72);
        for (let k = 0; k < (level ? 3 : 7); k++) {
          const a = (random() - .5) * Math.PI;
          branch(end, top, end + Math.sin(a) * reach, top + (.045 + .18 * Math.cos(a)) * height, level + 1);
        }
      } else {
        // In small clusters, with flecks of sky between the outer leaves.
        for (let j = 0; j < r * r * .13; j++) {
          const du = random() + random() - 1, dv = random() + random() - 1;
          const y = top + height * .21 * dv;
          if (y < foot + height) dot(end + r * .42 * du, y, 0, 130 + 125 * random());
        }
      }
    };
    branch(centre, foot, centre + (random() - .5) * r * .12, foot + height * .32, 0);
  }
  const texture = new THREE.DataTexture(pixels, w, h);
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
