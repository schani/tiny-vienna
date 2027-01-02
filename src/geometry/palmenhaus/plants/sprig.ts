import { paint } from './pattern';
import { pigment } from './kit';

// Ficus, three opposite pairs and the apical leaflet. Coordinates are
// fractions of an 18 x 22 cm bent shoot. The transparent texels keep
// leaf pigment so the edge does not acquire a black fringe in the mips.
const blades = [
  [0.5, 0.055, 0.045, 0.284, 0.119],
  [0.5, 0.12, 0.948, 0.34, 0.133],
  [0.5, 0.27, 0.009, 0.551, 0.143],
  [0.5, 0.33, 0.961, 0.629, 0.144],
  [0.5, 0.496, 0.142, 0.871, 0.127],
  [0.5, 0.568, 0.867, 0.914, 0.13],
  [0.5, 0.59, 0.457, 0.998, 0.131],
];
export async function sprig() {
  const tex = await paint((u, v, n) => {
    let alpha = 0,
      value = 188;
    const stem = 0.5 + 0.008 * Math.sin(9 * v);
    if (v <= 0.68 && Math.abs(u - stem) < 0.012 * (1 - 0.55 * v)) {
      alpha = 255;
      value = 154;
    }
    for (const [x, y, a, b, r] of blades) {
      const dx = a - x,
        dy = b - y,
        length = Math.hypot(dx, dy);
      const t = ((u - x) * dx + (v - y) * dy) / (length * length);
      if (t <= 0 || t >= 1) continue;
      const side = ((u - x) * dy - (v - y) * dx) / (length * r) + 0.087 * Math.sin(5 * t);
      const f = Math.abs(side),
        width = Math.pow(Math.sin(Math.PI * t), 0.72) * (1.12 - 0.31 * t);
      if (f > width) continue;
      const ribs = 7.8 * (t - 0.27 * f + 0.067 * f * f);
      value =
        181 +
        44 * t +
        21 * Math.cos(4 * side) +
        16 * n +
        49 * Math.exp(-f * 44) +
        23 * Math.exp(-Math.abs(ribs - Math.round(ribs)) * 27);
      alpha = 255;
    }
    return [value + 6, value, value - 7, alpha];
  }, 256);
  const mat = pigment(tex, true);
  mat.alphaTest = 0.4;
  mat.roughness = 0.49;
  return mat;
}
