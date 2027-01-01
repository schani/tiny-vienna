import * as THREE from 'three';
import samples from './lawnSamples.json';

// scripts/lawn_survey.py, Stadt Wien 2025. Values run from -6 (lush)
// to +7 (dry); zero includes ground hidden by trees or in deep shade.
const SIDE = 768;
let tones: Int8Array | undefined;

function decode() {
  const grid = new Int8Array(SIDE * SIDE);
  let at = 0;
  for (const ch of atob(samples)) {
    const b = ch.charCodeAt(0);
    at += b ? b >> 4 : 15;
    if (b) grid[at] = (b & 15) - 8;
  }
  return grid;
}

export function lawnTone(x: number, z: number): number {
  const grid = tones ??= decode();
  const u = x / 4 + SIDE / 2, v = z / 4 + SIDE / 2;
  if (u < 0 || v < 0 || u >= SIDE - 1 || v >= SIDE - 1) return 0;
  const i = Math.floor(u), j = Math.floor(v), k = j * SIDE + i;
  const a = u - i, b = v - j;
  return (1 - b) * ((1 - a) * grid[k] + a * grid[k + 1]) + b * ((1 - a) * grid[k + SIDE] + a * grid[k + SIDE + 1]);
}

// Apply after terrain subdivision, so even a large, flat lawn has samples
// throughout its interior. Leave headroom for dry grass in packed colours.
export function colourLawn(mesh: THREE.Mesh) {
  const mat = mesh.material as THREE.MeshStandardMaterial;
  if (mat.defines?.G_LAWN === undefined) return;
  const g = mesh.geometry, p = g.getAttribute('position');
  let c = g.getAttribute('color');
  if (!c) {
    c = new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3);
    g.setAttribute('color', c);
    mat.vertexColors = true;
  }
  mat.color.multiplyScalar(1 / 0.72);
  for (let i = 0; i < p.count; i++) {
    const d = lawnTone(p.getX(i), p.getZ(i));
    c.setXYZ(i, c.getX(i) * (0.72 + 0.036 * d), c.getY(i) * (0.72 + 0.022 * d), c.getZ(i) * (0.72 + 0.009 * d));
  }
}
