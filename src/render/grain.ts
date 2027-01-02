import * as THREE from 'three';
import { free } from './free';
import { GRAIN_N, grainPixels, ROUGHNESS_M, roughnessPixels } from './grainData';

function tiling<T extends THREE.DataTexture | THREE.DataArrayTexture>(t: T): T {
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  t.onUpdate = () => {
    free(t.image.data as THREE.TypedArray | null);
    (t.image as { data: unknown }).data = null;
  };
  return t;
}

function packRoughness(px: Uint8Array<ArrayBuffer>, exterior: boolean): THREE.DataArrayTexture {
  return tiling(new THREE.DataArrayTexture(px, ROUGHNESS_M, ROUGHNESS_M, exterior ? 3 : 2));
}

/** Noise and relief, optionally with an exterior limestone layer; the noise is repeated twice each way to be as large as the relief. */
export function roughness(exterior = false): THREE.DataArrayTexture {
  return packRoughness(roughnessPixels(exterior), exterior);
}

/** Same as `roughness`, computed once off the main thread in a short-lived worker. */
export function roughnessAsync(exterior = false): Promise<THREE.DataArrayTexture> {
  if (typeof Worker === 'undefined') return Promise.resolve(roughness(exterior));
  return new Promise((resolve) => {
    const w = new Worker(new URL('./grain.worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = ({ data }: MessageEvent<Uint8Array<ArrayBuffer>>) => {
      w.terminate();
      resolve(packRoughness(data, exterior));
    };
    w.onerror = () => {
      w.terminate();
      resolve(roughness(exterior));
    };
    w.postMessage(exterior);
  });
}

/** The noise alone. */
export function grainTexture(): THREE.DataTexture {
  return tiling(new THREE.DataTexture(grainPixels(), GRAIN_N, GRAIN_N));
}
