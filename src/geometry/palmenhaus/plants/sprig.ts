import { paint } from './pattern';
import { pigment } from './kit';

// One bent twig spans 18 x 22 cm. Petioles and independent highlights
// separate the individual leaves, even on the small-leaf forms. Use
// one atlas of six forms for a whole bed, one tile only for the climbers.
const shoots = [
  // Ficus, coffee, hibiscus, lantana, croton, pinnate fern, creeping fig.
  [
    [0.055, 0.05, 0.206, 0.087],
    [0.182, 0.965, 0.385, 0.095],
    [0.36, 0.099, 0.56, 0.104],
    [0.492, 0.897, 0.712, 0.089],
    [0.59, 0.423, 0.986, 0.117],
  ],
  [
    [0.065, 0.065, 0.358, 0.113],
    [0.13, 0.948, 0.456, 0.125],
    [0.39, 0.102, 0.778, 0.102],
    [0.451, 0.926, 0.851, 0.102],
    [0.53, 0.516, 0.981, 0.103],
  ],
  [
    [0.07, 0.064, 0.319, 0.142],
    [0.19, 0.934, 0.507, 0.145],
    [0.46, 0.079, 0.736, 0.154],
    [0.54, 0.658, 0.981, 0.15],
  ],
  [
    [0.08, 0.178, 0.225, 0.096],
    [0.142, 0.886, 0.276, 0.1],
    [0.314, 0.075, 0.509, 0.122],
    [0.353, 0.93, 0.593, 0.091],
    [0.532, 0.154, 0.858, 0.129],
    [0.59, 0.846, 0.89, 0.111],
  ],
  [
    [0.032, 0.063, 0.426, 0.096],
    [0.133, 0.946, 0.487, 0.091],
    [0.372, 0.124, 0.893, 0.079],
    [0.467, 0.882, 0.912, 0.072],
    [0.475, 0.491, 0.97, 0.094],
  ],
  Array.from({ length: 21 }, (_, i) => {
    const t = i / 21;
    return [0.028 + 0.75 * t, 0.5 + (i % 2 ? -1 : 1) * (0.472 - 0.297 * t), 0.122 + 0.84 * t, 0.028 + 0.009 * (1 - t)];
  }),
  [
    [0.069, 0.098, 0.298, 0.128],
    [0.151, 0.935, 0.42, 0.14],
    [0.36, 0.079, 0.6, 0.144],
    [0.46, 0.873, 0.795, 0.139],
    [0.57, 0.405, 0.98, 0.149],
  ],
].map((arr) =>
  arr.map(([y, a, b, r], i) => {
    const dx = a - 0.5,
      dy = b - y,
      length = Math.hypot(dx, dy);
    return { y, r, dx, dy, length, gain: 0.78 + 0.23 * Math.cos(9 * i + 2 * y) };
  }),
);

export async function sprig(ivy = false) {
  const tex = await paint(
    (x, y, n) => {
      const u = ivy ? x : (x * 3) % 1,
        v = ivy ? y : (y * 3) % 1;
      const kind = ivy ? 6 : Math.floor(3 * x) + 3 * Math.floor(3 * y);
      // Repeat the three quieter forms in the last row.
      const id = kind > 5 && !ivy ? kind - 6 : kind;
      let alpha = 0,
        value = 179;
      const stem = 0.5 + 0.004 * Math.sin(9 * v);
      if (v < (id === 5 ? 0.86 : 0.635) && Math.abs(u - stem) < 0.009 * (1 - 0.47 * v)) {
        alpha = 255;
        value = 143;
      }
      for (const { y: base, r, dx, dy, length, gain } of shoots[id]) {
        const t = ((u - 0.5) * dx + (v - base) * dy) / (length * length);
        if (t <= 0 || t >= 1) continue;
        const side = ((u - 0.5) * dy - (v - base) * dx) / (length * r) + 0.086 * Math.sin(6 * t + base);
        const f = Math.abs(side);
        let width = Math.pow(Math.sin(Math.PI * t), id === 5 ? 0.48 : 0.71) * (1.17 - 0.39 * t);
        if (id === 1) width *= 1 + 0.084 * Math.sin(33 * t + side);
        if (id === 2 || id === 3) width *= 0.91 + 0.12 * ((t * 14) % 1);
        if (id === 6) width *= 1.28 - 0.63 * t + 0.62 * Math.exp(-(((t - 0.13) * 9) ** 2));
        if (f > width) continue;
        const ribs = (id === 4 ? 12 : 7.8) * (t - 0.27 * f + 0.067 * f * f);
        value =
          (203 +
            24 * t +
            24 * Math.cos(4 * side) +
            13 * n +
            74 * Math.exp(-f * 42) +
            32 * Math.exp(-Math.abs(ribs - Math.round(ribs)) * 27)) *
          gain;
        if (id === 4 && Math.cos(6.283 * ribs) > 0.48) return [255, 195, 55, 255];
        if (id === 4 && base > 0.45) return [255, value * 0.53, 59, 255];
        if (id === 2) value *= 1.18;
        alpha = 255;
      }
      if (id === 3 && n > -0.46) {
        const d = Math.hypot((u - 0.48) * 0.84, v - 0.818);
        if (d < 0.054 + 0.009 * Math.sin(14 * Math.atan2(v - 0.818, u - 0.48))) return [255, d < 0.032 ? 205 : 87, 27, 255];
      }
      return [value + (id === 1 ? -13 : 8), value, value + (id === 5 ? 14 : -4), alpha];
    },
    ivy ? 192 : 576,
  );
  const mat = pigment(tex, true);
  mat.alphaTest = 0.4;
  mat.roughness = 0.49;
  if (!ivy) {
    mat.customProgramCacheKey = () => 'planted-bed-variants';
    mat.onBeforeCompile = (shader) => {
      // Flowers and croton veins reflect warm wavelengths directly; the
      // green tint on the rest of the twig must not turn them muddy brown.
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
 if(sampledDiffuseColor.r > .81 && sampledDiffuseColor.b < .06)
   diffuseColor.rgb=sampledDiffuseColor.rgb*max(.12,vColor.g*1.8);`,
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <uv_vertex>',
        `#include <uv_vertex>
 vec2 soil=floor(instanceMatrix[3].xz*1.68);
 float variety=mod(soil.x+2.*soil.y,9.);
 // Only the dedicated croton bed has orange leaves. Keep the
 // upper bridge and the fig hedge green.
 if(variety==4.) variety=2.;
 vMapUv=(vec2(mod(variety,3.),floor(variety/3.))+.01+.98*vMapUv)/3.;`,
      );
    };
  }
  return mat;
}
