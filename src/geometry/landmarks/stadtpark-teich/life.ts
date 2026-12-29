import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { noise } from '../water/plan';

/** clump of tall grass with feathery tips for a part drawn from both sides, as it stands on the shore of the pond */
export function reeds(p: Part, x: number, y: number, z: number, r: number, h: number, n: number, seed: number) {
  const tones: Mat[] = ['#8b9c5f', '#7b8d52', '#9caa70', '#6d7e48'];
  p.detail(0.1, () => {
    for (let i = 0; i < n; i++) {
      const [a, k] = [noise(seed, i) * 2 * Math.PI, Math.sqrt(noise(seed + 1, i))];
      const [u, v] = [x + Math.cos(a) * r * k, z + Math.sin(a) * r * k];
      const high = h * (0.65 + 0.45 * noise(seed + 2, i));
      const bend = (0.12 + 0.4 * k) * high * (0.6 + 0.6 * noise(seed + 3, i));
      const [c, s] = [Math.cos(a + noise(i, seed) - 0.5), Math.sin(a + noise(i, seed) - 0.5)];
      const w = 0.035;
      const m: V3 = [u + c * bend * 0.35, y + high * 0.65, v + s * bend * 0.35];
      const t: V3 = [u + c * bend, y + high * (0.98 - k * 0.12), v + s * bend];
      const tone = tones[i % 4];
      // drawn from both sides by its material
      const [e, g] = [-s * w, c * w];
      p.quad(tone, [u - e, y, v - g], [u + e, y, v + g], [m[0] + e, m[1], m[2] + g], [m[0] - e, m[1], m[2] - g], 0.9);
      p.tri(tone, [m[0] - e, m[1], m[2] - g], [m[0] + e, m[1], m[2] + g], t, 1.1);
      // two plumes, each one flat feather
      if (i % 3 === 0) for (const f of [-0.5, 0.5]) p.tri('#d3c196', [t[0] - s * 0.03, t[1] - 0.05, t[2] + c * 0.03], [t[0] + s * 0.03, t[1] - 0.05, t[2] - c * 0.03], [t[0] + (c - s * f) * 0.22, t[1] + 0.2, t[2] + (s + c * f) * 0.22]);
    }
  });
}
/** duck afloat, looking along +x; drake or hen */
export function duck(drake: boolean): Part {
  const p = new Part();
  const [back, side, head, bill]: Mat[] = drake ? ['#7d7468', '#b9b4aa', '#2f6b4c', '#c9b23f'] : ['#7a6248', '#8f7454', '#856b4e', '#b98a4a'];
  p.ball(side, [0, 0.05, 0], [0.24, 0.11, 0.13], 9);
  p.ball(back, [-0.04, 0.1, 0], [0.21, 0.09, 0.1], 8);
  p.limb(back, [-0.2, 0.1, 0], [-0.34, 0.17, 0], 0.06, 0.015, 5);
  if (drake) p.ball('#5a3527', [0.17, 0.07, 0], [0.09, 0.09, 0.1], 7);
  p.limb(head, [0.17, 0.1, 0], [0.23, 0.24, 0], 0.05, 0.036, 6);
  if (drake) p.limb('#eceae4', [0.19, 0.15, 0], [0.2, 0.17, 0], 0.047, 0.045, 6);
  p.ball(head, [0.25, 0.28, 0], [0.066, 0.055, 0.05], 7);
  p.limb(bill, [0.3, 0.27, 0], [0.38, 0.255, 0], 0.024, 0.016, 5);
  return p;
}
/** water thrown up: drops along the way they fly */
export function jet(p: Part, from: V3, dir: [number, number], high: number, far: number, seed: number) {
  p.detail(0.08, () => {
    for (let k = 0; k < 7; k++) {
      const a = Math.atan2(dir[1], dir[0]) + (noise(seed, k) - 0.5) * 0.3;
      const [h, f] = [high * (0.8 + 0.3 * noise(seed + 1, k)), far * (0.8 + 0.4 * noise(seed + 2, k))];
      const at = (t: number): V3 => [from[0] + Math.cos(a) * f * t, from[1] + 4 * h * t * (1 - t), from[2] + Math.sin(a) * f * t];
      for (let i = 0; i < 16; i++) if (i < 9 || (i + k) % 3) p.limb('#dbe6e6', at(i / 16), at((i + (i < 9 ? 1 : 0.7)) / 16), 0.007, 0.007, 3);
    }
  });
}
