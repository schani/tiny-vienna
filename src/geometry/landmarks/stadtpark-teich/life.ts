import { Part, type V3 } from '../../heroes/iconicKit';
import { noise } from '../water/plan';

/** Narrow, tapering blades along the pond. Outer leaves bend over
 * the water. The stiffer flowering stems rise through the clump. */
export function reeds(p: Part, x: number, y: number, z: number, r: number, h: number, n: number, seed: number) {
  const tones = ['#657030', '#566422', '#89853b', '#485425', '#776934'];
  p.detail(0.1, () => {
    for (let i = 0; i < n; i++) {
      const a = noise(seed, i) * Math.PI * 2, k = Math.sqrt(noise(seed + 1, i));
      const u = x + Math.cos(a) * r * k, v = z + Math.sin(a) * r * k;
      const angle = a + 1.4 * noise(seed + 2, i) - 0.7;
      const c = Math.cos(angle), s = Math.sin(angle);
      const height = h * (0.77 + 0.22 * noise(seed + 3, i));
      const lean = (0.14 + 0.57 * k * k) * (0.63 + 0.61 * noise(seed + 4, i));
      const half = 0.005 + 0.005 * noise(seed + 5, i);
      const twist = 1.5 * (noise(seed + 6, i) - 0.5);
      const tone = tones[Math.floor(noise(seed + 7, i) * tones.length) % tones.length];
      const at = (t: number, edge: number): V3 => {
        const reach = height * lean * t * (0.21 + 0.79 * t);
        const up = height * t * (1 - 0.54 * lean * t * t);
        const w = edge * half * (1 - t ** 3);
        return [u + c * reach - w * Math.sin(angle + t * twist), y + up, v + s * reach + w * Math.cos(angle + t * twist)];
      };
      let left = at(0, -1), right = at(0, 1);
      for (let j = 1; j < 5; j++) {
        const l = at(j / 5, -1), b = at(j / 5, 1);
        p.quad(tone, left, right, b, l, 0.32 + j * 0.17);
        left = l;
        right = b;
      }
      p.tri(tone, left, right, at(1, 0));
      if (i % 23 === 2 && k < 0.85) {
        const tip = height * 0.99, radius = 0.009 + 0.005 * noise(seed + 8, i);
        const stalk = (t: number): V3 => [u + t * c * lean * 0.18, y + t, v + t * s * lean * 0.18];
        p.limb('#646835', stalk(0), stalk(tip), 0.006, 0.003, 4);
        p.limb('#634026', stalk(tip - 0.018), stalk(tip), 0.004, radius, 5);
        p.limb('#56331e', stalk(tip), stalk(tip + 0.14), radius, radius * 0.92, 5);
        p.limb('#794d31', stalk(tip + 0.14), stalk(tip + 0.155), radius * 0.92, 0.002, 5);
      }
    }
  });
}
