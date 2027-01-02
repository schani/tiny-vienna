import { limestone } from './limestone';
import * as THREE from 'three';

const N = 256, M = 512;

/** Tiling noise in four layers. r: clouds a quarter of the tile wide and smaller, g: grit from texel to texel, b, a: slope of both. */
function grain(): Uint8Array {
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
  const Q = N - 1;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = y * N + x;
      const at = (dx: number, dy: number) => soft[((y + dy) & Q) * N + ((x + dx) & Q)] * 2 + fine[((y + dy) & Q) * N + ((x + dx) & Q)] * 0.7;
      px.set([byte(soft[i] * 1.5), byte(fine[i] * 1.4), byte((at(1, 0) - at(-1, 0)) * 1.2), byte((at(0, 1) - at(0, -1)) * 1.2)], i * 4);
    }
  return px;
}

/**
 * Tiling rough ground whose slopes are equally strong at every size, for detail that goes on however near one comes.
 * r: height, g, b: its slope along x and y, a: another height that has nothing to do with it.
 */
function relief(): Uint8Array {
  let s = 77;
  const random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const ground = (from: number): Float32Array => {
    const v = new Float32Array(M * M);
    for (let cells = from; cells <= 256; cells *= 2) {
      const g = Float32Array.from({ length: cells * cells }, () => random() - 0.5), step = M / cells;
      const at = new Int32Array(M), to = new Int32Array(M), f = new Float32Array(M);
      for (let i = 0; i < M; i++) { at[i] = (i / step) | 0; to[i] = (at[i] + 1) % cells; const u = i / step - at[i]; f[i] = u * u * u * (u * (u * 6 - 15) + 10); }
      for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
        const a = g[at[y] * cells + at[x]] * (1 - f[x]) + g[at[y] * cells + to[x]] * f[x], b = g[to[y] * cells + at[x]] * (1 - f[x]) + g[to[y] * cells + to[x]] * f[x];
        v[y * M + x] += ((a * (1 - f[y]) + b * f[y]) * 6) / cells;
      }
    }
    return v;
  };
  const high = ground(6), other = ground(6);
  const px = new Uint8Array(M * M * 4);
  const byte = (v: number) => Math.max(0, Math.min(255, Math.round(127.5 + v * 127.5)));
  for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) {
    const i = y * M + x, q = M - 1;
    const dx = high[y * M + ((x + 1) & q)] - high[y * M + ((x - 1) & q)], dy = high[((y + 1) & q) * M + x] - high[((y - 1) & q) * M + x];
    px.set([byte(high[i] * 0.9), byte(dx * 9), byte(dy * 9), byte(other[i] * 0.9)], i * 4);
  }
  return px;
}

function tiling<T extends THREE.Texture>(t: T): T {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

/** Noise and relief, optionally with an exterior limestone layer; the noise is repeated twice each way to be as large as the relief. */
export function roughness(exterior = false): THREE.DataArrayTexture {
  const layers = exterior ? 3 : 2;
  const small = grain(), px = new Uint8Array(M * M * 4 * layers);
  for (let y = 0; y < M; y++) for (const x of [0, N]) px.set(small.subarray((y % N) * N * 4, ((y % N) + 1) * N * 4), (y * M + x) * 4);
  px.set(relief(), M * M * 4);
  if (exterior) px.set(limestone(M), M * M * 8);
  const t = new THREE.DataArrayTexture(px, M, M, layers);
  return tiling(t);
}

/** The noise alone. */
export function grainTexture(): THREE.DataTexture {
  const t = new THREE.DataTexture(grain(), N, N);
  return tiling(t);
}
