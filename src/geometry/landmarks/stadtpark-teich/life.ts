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
