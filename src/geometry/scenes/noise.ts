import * as THREE from 'three';

const N = 256;

/** Soft cloudy noise that repeats: two independent heights in r and g, the slope of the first in b and a. */
function build(): THREE.DataTexture {
  const lattice = (cells: number, seed: number) =>
    Float32Array.from({ length: cells * cells }, (_, i) => {
      const v = Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453;
      return v - Math.floor(v);
    });
  const height = (seed: number, octaves: Array<[number, number]>) => {
    const out = new Float32Array(N * N);
    for (const [cells, share] of octaves) {
      const at = lattice(cells, seed + cells);
      const i0 = new Uint16Array(N), i1 = new Uint16Array(N), f = new Float32Array(N);
      for (let x = 0; x < N; x++) {
        const u = (x / N) * cells, i = Math.floor(u), t = u - i;
        [i0[x], i1[x], f[x]] = [i, (i + 1) % cells, t * t * t * (t * (t * 6 - 15) + 10)];
      }
      for (let y = 0, k = 0; y < N; y++) {
        const a = i0[y] * cells, b = i1[y] * cells, fy = f[y];
        for (let x = 0; x < N; x++, k++) {
          const p = i0[x], q = i1[x], fx = f[x];
          const top = at[a + p] + (at[a + q] - at[a + p]) * fx, low = at[b + p] + (at[b + q] - at[b + p]) * fx;
          out[k] += share * (top + (low - top) * fy);
        }
      }
    }
    return out;
  };
  const p = height(1, [[7, 0.42], [15, 0.3], [31, 0.18], [61, 0.1]]);
  const q = height(5, [[5, 0.46], [11, 0.3], [23, 0.16], [47, 0.08]]);
  const px = new Uint8Array(N * N * 4);
  const byte = (v: number) => Math.max(0, Math.min(255, Math.round(v * 255)));
  for (let y = 0, k = 0; y < N; y++)
    for (let x = 0; x < N; x++, k++) {
      const dx = p[y * N + ((x + 1) % N)] - p[y * N + ((x + N - 1) % N)], dy = p[((y + 1) % N) * N + x] - p[((y + N - 1) % N) * N + x];
      px.set([byte(p[k]), byte(q[k]), byte(0.5 + dx * 4), byte(0.5 + dy * 4)], k * 4);
    }
  const t = new THREE.DataTexture(px, N, N, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

let made: THREE.DataTexture | null = null;
export const softNoise = (): THREE.DataTexture => (made ??= build());
