import * as THREE from 'three';
import { mark } from '../../../render/shading';
import { FLOOR } from './order';

/**
 * At night floodlights at the foot of the chamber throw warm light up its walls and onto the ceiling of the colonnade.
 * One small picture of a single lamp's light, repeated from lamp to lamp.
 */
const N = 48;
/** distance of the lamps along the sides and in front, height up to the ceiling */
const [SIDE, FRONT, TALL] = [2.744, 2.8, 7.98 - FLOOR];

let lit: THREE.MeshStandardMaterial | undefined;
export function litWalls(): THREE.MeshStandardMaterial {
  if (lit) return lit;
  const data = new Uint8Array(N * N * 4);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const [u, v] = [(i + 0.5) / N - 0.5, (j + 0.5) / N];
    // a cone that widens and pales on its way up
    const cone = Math.exp((-u * u) / (0.012 + 0.16 * v)) * Math.exp(-2.4 * v);
    const all = 255 * Math.min(1, 0.16 + 0.12 * (1 - v) + 0.95 * cone);
    data.set([all, all, all, 255], (j * N + i) * 4);
  }
  const map = new THREE.DataTexture(data, N, N);
  map.wrapS = THREE.RepeatWrapping;
  map.magFilter = map.minFilter = THREE.LinearFilter;
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;
  lit = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, emissive: new THREE.Color('#ffb868'), emissiveMap: map, emissiveIntensity: 0 });
  lit.userData.share = 0.8;
  mark(lit, 'G_CLEAN');
  return lit;
}

/** gives the plain walls among `meshes` (still in the temple's own frame) the light */
export function light(meshes: THREE.Mesh[]): void {
  for (const mesh of meshes) {
    const m = mesh.material as THREE.MeshStandardMaterial;
    if (m.map || m.metalness || m.roughness !== 0.8) continue;
    const [pos, nor] = [mesh.geometry.getAttribute('position'), mesh.geometry.getAttribute('normal')];
    const uv = new Float32Array(pos.count * 2);
    for (let i = 0; i < pos.count; i++) {
      const side = Math.abs(nor.getX(i)) > Math.abs(nor.getZ(i));
      uv[i * 2] = side ? (pos.getZ(i) + 9.605) / SIDE : pos.getX(i) / FRONT + 0.5;
      uv[i * 2 + 1] = Math.min(0.98, Math.max(0.02, (pos.getY(i) - FLOOR) / TALL));
    }
    mesh.geometry.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    mesh.material = litWalls();
  }
}
