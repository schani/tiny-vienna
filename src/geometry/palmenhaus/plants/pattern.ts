import * as T from 'three';
import { pi, random } from './kit';
const N = 384;
export async function paint(pixel: (u: number, v: number, grain: number) => number[], size = N) {
  const data = new Uint8ClampedArray(size * size * 4),
    r = random(254);
  let time = performance.now();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4,
        c = pixel((x + 0.5) / size, (y + 0.5) / size, r() - 0.5);
      data[i] = c[0];
      data[i + 1] = c[1];
      data[i + 2] = c[2];
      data[i + 3] = c[3] ?? 255;
    }
    if (y % 8 === 7 && performance.now() - time > 4) {
      await new Promise((r) => setTimeout(r, 0));
      time = performance.now();
    }
  }
  const texture = new T.DataTexture(new Uint8Array(data.buffer), size, size);
  texture.colorSpace = T.SRGBColorSpace;
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
export function veins(kind: string) {
  const parallel = kind === 'banana' || kind === 'fern' || kind === 'palm' || kind === 'caryota' || kind === 'dracaena',
    marble = kind === 'pothos';
  return paint((u, v, n) => {
    const s = 2 * u - 1,
      x = Math.abs(s),
      t = v - (parallel ? 0.044 : 0.23) * x * (1 - 0.31 * x) + s * 0.008,
      phase = (parallel ? 45 : 9) * t;
    const rib = Math.exp((-x * 100) / (1.7 - v)),
      lateral = Math.abs(phase - Math.round(phase));
    const patches =
      Math.sin(87 * t + 9 * s) + Math.sin(143 * t + 14 * s) + Math.sin(32 * t + 13 * s) + Math.sin(21 * t - 3 * s);
    // Branching creamy streaks interspersed with isolated flecks.
    const warp = 0.026 * Math.sin(s * 11 + v * 9) + 0.009 * Math.sin(s * 49 + v * 37) + 0.002 * n;
    const streak =
      Math.sin(41 * (t + warp) + 2 * s) + 0.37 * Math.sin(122 * t + 71 * warp) + 0.57 * Math.sin(9 * s - 15 * v);
    const gold = marble
      ? Math.min(1, Math.max(0, (streak + 0.29 * n + 0.26 * Math.cos(313 * t + 389 * warp) - 1.09) * 2.7))
      : 0;
    // Calathea zebrina has feathered pale bands along the secondary
    // veins. Caryota's pleats diverge from the petiolule at the narrow end.
    if (kind === 'calathea') {
      const band = 0.5 + 0.5 * Math.cos(2 * pi * (8.3 * t + warp * 1.9 + 0.13 * n));
      const light = 141 + 86 * band ** 1.5 + rib * 76 + patches * 4 + 13 * n;
      return [light * (0.86 + 0.21 * band), light, light * (0.88 - 0.19 * band)];
    }
    if (kind === 'caryota' || kind === 'dracaena') {
      const stripes = Math.sin(s * 49 + 2 * v) + 0.48 * Math.sin(137 * s + v * 6);
      const cream = kind === 'dracaena' ? Math.exp(-Math.pow((x - 0.38 + 0.05 * Math.sin(7 * v)) * 9, 2)) * 48 : 0;
      const light = 199 + 17 * stripes + 10 * n + rib * 42 + patches * 2;
      return [light + cream, light + cream * 0.8, light - cream * 0.49];
    }
    if (kind === 'alocasia') {
      const vein = Math.exp(-lateral * 47) * 0.49 + Math.exp(-x * 67) * 0.77;
      const shade = 186 + patches * 3 + 14 * n + 14 * Math.cos(phase * pi * 2);
      return [shade + vein * 144, shade + vein * 94, shade + vein * 98];
    }
    if (kind === 'fern' && x < 0.026 * (1 - v * 0.88)) return [93, 52, 45];
    if (kind === 'banana') {
      if (x < 0.044 * (1 - v * 0.87)) return [255, 255, 213];
      // Corrugation and weathering track the two fans of parallel
      // veins. Wind tears dry from the edge towards the midrib.
      const crease = Math.cos(phase * 2 * pi + warp * 9);
      const tip = Math.max(0, (x - 0.78) * 3.7 + (v - 0.91) * 0.45 + patches * 0.083);
      const dry = Math.min(1, tip * tip * (0.35 + 0.59 * Math.cos(phase * 0.57) ** 2));
      const value = 196 + 13 * crease + 23 * Math.exp(-lateral * 19) + patches * 5 + 22 * n;
      return [value + dry * 52, value - dry * 61, value - dry * 104];
    }
    const b =
      193 +
      4 * Math.cos(phase * 2 * pi) +
      5 * Math.sin(phase * 2 * pi * 4) +
      13 * Math.exp(-lateral * 21) +
      rib * 54 +
      patches * 3 +
      12 * n;
    return [b + gold * 238 + rib * 48, b + gold * 66, b + gold * 27 - rib * 48];
  });
}

// t runs across the fan of veins, r from the thorax to the scalloped margin.
export function scales(morpho: boolean, back: boolean) {
  // Morpho peleides ventral ocelli, see UF/IFAS EENY631.
  const eyes = [
    [0.7, 0.092, 0.082],
    [0.64, 0.215, 0.126],
    [0.68, 0.321, 0.088],
    [0.7, 0.614, 0.108],
    [0.725, 0.699, 0.104],
    [0.699, 0.779, 0.089],
    [0.63, 0.872, 0.117],
  ];
  return paint((r, t, n) => {
    const f = t * 17 + 0.16 * Math.sin(5 * r) + 0.028 * Math.sin(t * 86 + r * 11),
      vein = Math.abs(f - Math.round(f)),
      edge = 1 - r;
    const glint = 11 * n + 5 * Math.sin(364 * r) + 6 * Math.cos(55 * t);
    const blend = (d: number, a: number[], b: number[]) => {
      const k = T.MathUtils.smoothstep(d, -0.002, 0.002);
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
    };
    const dark = [28 + glint, 23 + glint, 32 + glint];
    if (morpho) {
      if (back) {
        for (const [x, y, a] of eyes) {
          const d = Math.hypot(r - x, (t - y) * 3.05) / a;
          if (d < 1.12) {
            const c = d > 1 ? 52 : d > 0.84 ? 197 : d > 0.67 ? 115 : d > 0.6 ? 211 : d > 0.15 ? 38 : 237;
            return [c + glint, c * 0.79 + glint, c * 0.51 + glint];
          }
        }
        const band = r + 0.034 * Math.sin(42 * t) + 0.024 * Math.sin(103 * t);
        const c =
          113 +
          (Math.abs(band - 0.485) < 0.035 || Math.abs(band - 0.87) < 0.016 ? 64 : 0) +
          19 * Math.sin(band * 56) +
          glint * 1.8;
        return [c, c * 0.77, c * 0.61];
      }
      if (edge < 0.175 + 0.028 * Math.sin(10 * t) + 0.034 * vein) {
        const dots = Math.min(
          Math.hypot(edge - 0.06, 0.044 * Math.sin(65 * t)) - 0.011 - 0.008 * Math.sin(t * 124),
          Math.hypot(edge - 0.116, 0.052 * Math.cos(65 * t)) - 0.012 - 0.009 * Math.cos(t * 47),
        );
        return blend(dots, [237, 223, 181], [55 + glint, 35 + glint, 43 + glint]);
      }
      const l =
        Math.min(1, Math.sin(r * pi) * (0.61 + 0.39 * Math.sin(t * pi)) + 0.07 * n) *
        (0.72 + 0.28 * T.MathUtils.smoothstep(vein, 0, 0.026));
      return [30 + glint + l ** 5 * 174, 22 + glint + l ** 2 * 171, 66 + glint + l * 171];
    }
    const hind = t > 0.524;
    if (!hind && r > 0.51 && t < 0.435) {
      const dot = Math.hypot(r - 0.647 + 0.067 * Math.sin(f * 1.4), vein * 0.32) - 0.069 + 0.007 * Math.sin(f * 19);
      return blend(dot, [246, 240, 222], dark);
    }
    const boundary = hind
      ? Math.max(r - 0.945, (vein - 0.358 * (1 - r)) * 0.24)
      : Math.max(r - 0.564 + 0.39 * t + 0.073 * vein, (0.021 - vein) * 0.21);
    return blend(boundary, [back ? 173 : 235, 51 + glint, 23 + glint], dark);
  });
}
