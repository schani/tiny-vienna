import { finish, type Studio } from './east.ts';
import { details } from './west.ts';

// Profiles measured in a vertical section. External shoulder, contents and stopper are
// separate shells. Labels follow the cylinder and turn with each bottle.
export function vessels(s: Studio) {
  const { turned, wrap } = details(s);
  const { round, jitter } = s;
  const glass = [0x101714, 0x190f10, 0x1e250f, 0x373016, 0x48272a].map((c) => ({ ...finish(c, 0.043), clear: 0.185, ior: 1.51 }));
  const cork = finish(0xc2986a, 0.66);
  const foils = [0x7e232b, 0x3e3029, 0x9a7c45, 0xe8cd80, 0x3a262f, 0xc5c6af].map((c) => finish(c, 0.27, 0.41));
  const liquids = [0x341922, 0x3d161d, 0x393613, 0x7e621c, 0x7f3627].map((c) => finish(c, 0.08));
  function wine(x: number, y: number, z: number, i: number, angle = 0) {
    const k = [2, 0, 3, 1, 2, 4, 1, 0][i],
      r = [0.039, 0.041, 0.037, 0.04, 0.042, 0.041, 0.04, 0.037][i],
      h = [0.322, 0.31, 0.336, 0.31, 0.296, 0.303, 0.319, 0.337][i];
    const shoulder = [0.187, 0.192, 0.182, 0.193, 0.176, 0.181, 0.195, 0.187][i];
    const neck = i % 2 ? 0.055 : 0.073;
    turned(
      glass[k],
      x,
      y,
      z,
      [
        [0.016, 0],
        [0.002, r - 0.009],
        [0, r - 0.004],
        [0.004, r],
        [shoulder, r],
        [shoulder + 0.012, r - 0.002],
        [shoulder + 0.022, r - 0.006],
        [h - neck - 0.015, 0.017],
        [h - neck, 0.014],
        [h - 0.019, 0.014],
        [h - 0.017, 0.016],
        [h - 0.009, 0.016],
        [h - 0.007, 0.013],
        [h - 0.007, 0],
      ],
      16,
    );
    turned(
      liquids[k],
      x,
      y,
      z,
      [
        [0.02, 0],
        [0.008, r - 0.006],
        [0.011, r - 0.003],
        [shoulder, r - 0.003],
        [shoulder + 0.01, r - 0.006],
        [shoulder + 0.02, r - 0.01],
        [h - neck - 0.016, 0.014],
        [h - neck, 0.011],
        [h - 0.039, 0.011],
        [h - 0.039, 0],
      ],
      10,
    );
    round(cork, x, y + h - 0.021, z, 0.01, 0.026, 0.01, 12);
    const foil = foils[i % foils.length];
    round(foil, x, y + h - 0.027, z, 0.015, 0.039, 0.015, 18);
    round(foil, x, y + h - 0.008, z, 0.017, 0.016, 0.017, 18);
    round(0xe7c281, x, y + h - 0.038, z, 0.0154, 0.002, 0.0154, 16);
    wrap('label' + i, x, y + 0.102, z, r + 0.0004, [0.099, 0.074, 0.117, 0.09, 0.105, 0.082, 0.113, 0.096][i], 2.44, angle + jitter(0.165));
  }
  function jar(x: number, y: number, z: number, i: number, ceramic: boolean, turn = 0) {
    const r = ceramic ? 0.074 : 0.058,
      h = ceramic ? 0.257 : 0.216;
    const m = finish(ceramic ? 0xede7d7 : 0x211919, 0.12);
    turned(
      m,
      x,
      y,
      z,
      [
        [0, 0],
        [0, r - 0.007],
        [0.007, r],
        [0.018, r],
        [0.021, r - 0.002],
        [h * 0.72, r - 0.002],
        [h * 0.75, r - 0.006],
        [h * 0.79, r * 0.77],
        [h * 0.81, r * 0.5],
        [h * 0.86, r * 0.48],
        [h * 0.875, r * 0.59],
        [h * 0.89, r * 0.59],
        [h * 0.9, 0],
      ],
      24,
    );
    const w = ceramic ? r * 0.84 : r * 0.52;
    round(m, x, y + 0.919 * h, z, w, 0.038 * h, w, 20);
    round(m, x, y + 0.968 * h, z, w * 0.78, 0.06 * h, w * 0.9, 20);
    wrap('jar' + i, x, y + h * 0.42, z, r - 0.0015, h * 0.42, 1.82, turn + jitter(0.13));
  }
  return { wine, jar };
}
