import * as THREE from 'three';

const N = 256;

/** Tiling noise in four layers. r: clouds a quarter of the tile wide and smaller, g: grit from texel to texel, b, a: slope of both. */
export function grainTexture(): THREE.DataTexture {
  let s = 5;
  const random = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const layer = (octaves: Array<[number, number]>): Float32Array => {
    const v = new Float32Array(N * N);
    for (const [cells, gain] of octaves) {
      const g = Float32Array.from({ length: cells * cells }, () => random() - 0.5);
      const step = N / cells;
      for (let y = 0; y < N; y++) {
        const y0 = (y / step) | 0, y1 = (y0 + 1) % cells;
        let fy = y / step - y0;
        fy *= fy * (3 - 2 * fy);
        for (let x = 0; x < N; x++) {
          const x0 = (x / step) | 0, x1 = (x0 + 1) % cells;
          let fx = x / step - x0;
          fx *= fx * (3 - 2 * fx);
          const a = g[y0 * cells + x0] * (1 - fx) + g[y0 * cells + x1] * fx;
          const b = g[y1 * cells + x0] * (1 - fx) + g[y1 * cells + x1] * fx;
          v[y * N + x] += (a * (1 - fy) + b * fy) * gain;
        }
      }
    }
    return v;
  };
  const soft = layer([[4, 1], [8, 0.8], [16, 0.55], [32, 0.35], [64, 0.2]]);
  const fine = layer([[64, 0.7], [128, 0.8], [256, 0.5]]);
  const px = new Uint8Array(N * N * 4);
  const byte = (v: number) => Math.max(0, Math.min(255, 127.5 + v * 127.5));
  const M = N - 1;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const at = (dx: number, dy: number) => soft[((y + dy) & M) * N + ((x + dx) & M)] * 2 + fine[((y + dy) & M) * N + ((x + dx) & M)] * 0.7;
      px.set([byte(soft[i] * 1.5), byte(fine[i] * 1.4), byte((at(1, 0) - at(-1, 0)) * 1.2), byte((at(0, 1) - at(0, -1)) * 1.2)], i * 4);
    }
  const t = new THREE.DataTexture(px, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}
