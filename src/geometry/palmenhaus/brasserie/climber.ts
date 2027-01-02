import { INSIDE_IRON } from '../finish';
import type { Kit } from './kit';
import { centre, floor } from './plan';

// Lounge photograph 4. The crown and the shoots on the return pier are
// supplied in terrace coordinates by plants/reeds.ts.
export function climber(k: Kit) {
  const x = -27.14 - centre,
    z = 3.4;
  k.cyl('stone', 0xad9f85, x, 0.109, z, 0.331, 0.218, 1, 24);
  k.cyl('stone', 0x463626, x, 0.224, z, 0.302, 0.015, 1, 24);
  k.cyl('stone', 0xbdaa93, x, 0.209, z, 0.343, 0.028, 1, 24);
  k.cyl('metal', INSIDE_IRON, x, 3.706, z, 0.14, 7.018, 1, 16);
  for (const y of [0.36, 2.76, 5.33, 7.17]) k.cyl('metal', INSIDE_IRON, x, y, z, 0.172, 0.085, 1, 16);
  k.rod('metal', INSIDE_IRON, x, 7.18, z, -9.6, 6.87, 4.32, 0.048);
  // Unequal lengths and pitches, twisted tight against the iron on the way
  // up. Each tangent starts at the end of the preceding one.
  for (let j = 0; j < 8; j++) {
    const h = 3.42 + 2.77 * Math.abs(Math.cos(j * 1.61));
    let X = 0,
      Y = 0,
      Z = 0;
    for (let i = 0; i <= 19; i++) {
      const t = i / 19,
        a = j * 2.4 + t * (2.7 + 0.42 * j) + 0.15 * Math.sin(j + 12 * t);
      const r = 0.197 + 0.029 * Math.sin(8 * t + j) + 0.04 * t;
      const u = x + Math.cos(a) * r,
        v = z + Math.sin(a) * r,
        y = 0.218 + h * t;
      if (i) k.rod('oak', j % 3 === 0 ? 0x4b3124 : 0x392a1e, X, Y, Z, u, y, v, 0.009 + 0.024 * (1 - t));
      X = u;
      Y = y;
      Z = v;
    }
  }
  // The tree is behind the opposite banquette, not in its cushion.
  const root = -30.27 - centre;
  k.cyl('stone', 0xa69578, root, 0.171, -1.68, 0.278, 0.342, 1.12, 24);
  k.cyl('stone', 0x412f22, root, 0.344, -1.68, 0.283, 0.018, 1, 24);
  const fork = 4.32 - floor;
  k.rod('oak', 0x53442c, root, 0.321, -1.68, root - 0.11, 1.62, -1.61, 0.124, 0.8);
  k.rod('oak', 0x50402c, root - 0.11, 1.59, -1.61, root - 0.24, 2.4, -1.29, 0.099, 0.8);
  k.rod('oak', 0x52412e, root - 0.24, 2.36, -1.29, -30.7 - centre, fork, -0.89, 0.081, 0.8);
}
