import * as THREE from 'three';
import { need } from '../../need';
import { mark } from '../../render/shading';
import { smooth } from '../streetTextures';
import { SCHWEIZERTOR, SWISS_HALL } from './hofburgWays';

// Ferrabosco's heraldic programme, 1552. Radler59's view from below
// (see Credits) gives the borders of the Austrian arms in a 1920 × 1280
// field. The depth of the cove and the frame profiles are estimates.

const NAME = 'schweizertor-fresco';

export function schweizerVault(): THREE.Mesh {
  const { a, b } = SCHWEIZERTOR, { front, rear, top, left, right } = SWISS_HALL;
  const xyz: number[] = [], uv: number[] = [], index: number[] = [];
  // The photograph looking out towards In der Burg shows Upper Austria
  // over the roller slots. This is the right edge of Radler59’s picture.
  // Four coved sides rise from a rectangular cornice into the gilded frame.
  const frame = [[0, 0], [0.012, 0.026], [0.026, 0.026], [0.044, 0.012], [0.058, 0.032],
    [0.076, 0.032], [0.094, 0.012], [0.179, 0.012], [0.193, 0.028], [0.217, 0.028], [0.242, 0]];
  const knots = (lo: number, hi: number, steps: number) => [...new Set([
    ...Array.from({ length: steps + 1 }, (_, i) => i / steps),
    ...frame.flatMap(([d]) => [lo + d / 2, hi - d / 2]),
  ])].sort((x, y) => x - y);
  const us = knots(0.255, 0.747, 14), vs = knots(0.30, 0.78, 18);
  for (const u of us) for (const v of vs) {
    const x = THREE.MathUtils.lerp(right, left, v);
    const z = THREE.MathUtils.lerp(front, rear, u * 0.66 + 0.17 + 0.17 * (2 * u - 1) ** 3);
    const rim = Math.min(v, 1 - v, u, 1 - u);
    const rise = 1.62 * Math.sin(Math.min(1, 4 * rim) * Math.PI / 2);
    const inset = 2 * Math.min(u - 0.255, 0.747 - u, v - 0.30, 0.78 - v);
    let drop = 0;
    for (let j = 1; j < frame.length; j++) {
      const [s, h] = frame[j - 1], [e, k] = frame[j];
      if (inset >= s && inset <= e) drop = THREE.MathUtils.lerp(h, k, (inset - s) / (e - s));
    }
    const y = top + rise - 1.6 * drop;
    const n = xyz.length / 3, m = n - vs.length;
    xyz.push(x, y, -z);
    uv.push(1 - u, v);
    if (u && v) index.push(m - 1, n, n - 1, m - 1, m, n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  g.rotateY(Math.atan2(a[0] - b[0], a[1] - b[1]));
  g.translate(a[0], 0, a[1]);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.91, color: '#c9bca4' });
  mark(mat, 'G_CLEAN');
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  m.name = NAME;
  return m;
}

/** Decode only for the Hofburg worker. A failed image leaves a closed plaster vault. */
export async function paintVault(group: THREE.Group): Promise<void> {
  const mesh = group.getObjectByName(NAME) as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial> | undefined;
  if (!mesh || typeof createImageBitmap !== 'function') return;
  const image = await need(new URL('./schweizertor.jpg', import.meta.url).href, async (r) => createImageBitmap(await r.blob())).catch(() => undefined);
  if (!image) return;
  const c = document.createElement('canvas');
  c.width = image.width;
  c.height = image.height;
  c.getContext('2d')!.drawImage(image, 0, 0);
  image.close();
  mesh.material.map = smooth(c, false);
  mesh.material.color.setScalar(0.89);
}
