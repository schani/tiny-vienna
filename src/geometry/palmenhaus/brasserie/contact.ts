import * as T from 'three';
import { benches, returnBench, seats, tables, trees, centre } from './plan';

// Sky visibility in the horizontal receiving planes. The mezzanine only
// covers a closed area, so it shares the same projection as the ground.
export async function contact(checkpoint: () => Promise<void>) {
  const width = 768,
    height = 384,
    scale = 24;
  const data = new Uint8Array(width * height).fill(255);
  function shadow(x: number, z: number, rx: number, rz: number, blur: number, strength: number) {
    x = (x + 16) * scale - 0.5;
    z = (z + 10) * scale - 0.5;
    rx *= scale;
    rz *= scale;
    blur *= scale;
    const left = Math.max(0, Math.floor(x - rx - blur)),
      right = Math.min(width - 1, Math.ceil(x + rx + blur));
    const bottom = Math.max(0, Math.floor(z - rz - blur)),
      top = Math.min(height - 1, Math.ceil(z + rz + blur));
    for (let j = bottom; j <= top; j++) {
      const dy = Math.max(0, Math.abs(j - z) - rz);
      for (let i = left; i <= right; i++) {
        const dx = Math.max(0, Math.abs(i - x) - rx);
        const weight = Math.max(0, 1 - (dx * dx + dy * dy) / (blur * blur));
        const id = j * width + i;
        data[id] = Math.max(6, Math.round(data[id] * (1 - strength * weight * weight)));
      }
    }
  }
  for (const b of [...benches, returnBench]) {
    const w = b === returnBench ? 0.25 : b.w / 2,
      d = b === returnBench ? b.w / 2 : 0.25;
    shadow(b.x, b.z, w, d, 0.54, 0.94);
    await checkpoint();
  }
  for (const { x, z } of tables) {
    shadow(x, z, 0.066, 0.066, 0.53, 0.78);
    shadow(x, z, 0, 0, 0.27, 0.86);
  }
  await checkpoint();
  for (const { x, z, kind } of seats) {
    if (kind !== 'bench')
      shadow(x - centre, z, 0.075, 0.075, kind === 'stool' ? 0.26 : 0.36, kind === 'stool' ? 0.41 : 0.64);
  }
  for (const [x, z] of [
    [-27.14 - centre, 3.4],
    [-30.27 - centre, -1.68],
  ])
    shadow(x, z, 0.12, 0.12, 0.51, 0.94);
  for (const [x, z] of trees) shadow(x, z, 0.16, 0.16, 0.57, 0.96);
  shadow(0, -6.23, 8.31, 0.29, 0.55, 0.88);
  for (const x of [-15.85, 15.85]) shadow(x, -2.35, 0, 7.45, 0.92, 0.58);
  shadow(0, 5.06, 15.85, 0, 0.76, 0.57);
  const texture = new T.DataTexture(data, width, height, T.RedFormat);
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}
