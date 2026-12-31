/** Downsamples large RGBA pictures by 4x for distant walls and roofs; kept free of Three.js so tiny workers can import it. */

/** sides of the small picture as a share of the large one: it is what the graphics card would make of it two steps down */
export const DOWN = 4;

const srgbToLinear = (c: number): number => (c < 0.04045 ? c * 0.0773993808 : Math.pow(c * 0.9478672986 + 0.0521327014, 2.4));
const linearToSrgb = (c: number): number => (c < 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 0.41666) - 0.055);

const LINEAR = Float32Array.from({ length: 256 }, (_, i) => srgbToLinear(i / 255));
let coded: Uint8Array | null = null;

/** `curved`: its colours are sRGB */
export function shrink(data: Uint8Array | Uint8ClampedArray, w: number, h: number, curved: boolean): { data: Uint8Array; width: number; height: number } {
  const [width, height] = [w, h].map((n) => Math.floor(n / DOWN)), out = new Uint8Array(width * height * 4);
  coded ??= Uint8Array.from({ length: 4097 }, (_, i) => Math.round(255 * Math.max(0, Math.min(1, linearToSrgb(i / 4096)))));
  for (let y = 0; y < height; y++) {
    const y0 = Math.floor((y * h) / height), y1 = Math.floor(((y + 1) * h) / height);
    for (let x = 0; x < width; x++) {
      const x0 = Math.floor((x * w) / width), x1 = Math.floor(((x + 1) * w) / width), n = (x1 - x0) * (y1 - y0);
      let r = 0, g = 0, b = 0, a = 0;
      for (let v = y0; v < y1; v++)
        for (let o = (v * w + x0) * 4, end = (v * w + x1) * 4; o < end; o += 4) {
          if (curved) (r += LINEAR[data[o]]), (g += LINEAR[data[o + 1]]), (b += LINEAR[data[o + 2]]);
          else (r += data[o]), (g += data[o + 1]), (b += data[o + 2]);
          a += data[o + 3];
        }
      const o = (y * width + x) * 4;
      if (curved) (out[o] = coded[Math.round((r / n) * 4096)]), (out[o + 1] = coded[Math.round((g / n) * 4096)]), (out[o + 2] = coded[Math.round((b / n) * 4096)]);
      else (out[o] = r / n + 0.5), (out[o + 1] = g / n + 0.5), (out[o + 2] = b / n + 0.5);
      out[o + 3] = a / n + 0.5;
    }
  }
  return { data: out, width, height };
}
