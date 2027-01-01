import * as THREE from 'three';
import { need } from '../need';

// Keep a centre and facing per opening before its geometry leaves CPU memory.
const openings = new WeakMap<THREE.BufferGeometry, { centre: THREE.Vector3; out: THREE.Vector3 }[]>();
const centre = new THREE.Vector3(), out = new THREE.Vector3(), eye = new THREE.Vector3();
const clip = new THREE.Frustum(), projection = new THREE.Matrix4(), pane = new THREE.Sphere(centre, 3);
export const art = { uArt: { value: null as THREE.Texture | null }, uArtMix: { value: 0 } };
let pending = false;

export function rememberArt(g: THREE.BufferGeometry, code: number, i: number, w: number, h: number): void {
  const goods = code & 15, back = code >> 8 & 15, side = code >> 12 & 15;
  if ((code >> 4 & 15) !== 9 && goods !== 7 && goods !== 6 && goods !== 13 && back !== 0 && back !== 9 && side !== 0 && side !== 9) return;
  const { normal, position, uv } = g.attributes;
  const n = new THREE.Vector3().fromBufferAttribute(normal, normal.count === 1 ? 0 : i);
  const p = new THREE.Vector3().fromBufferAttribute(position, i);
  p.addScaledVector(new THREE.Vector3(n.z, 0, -n.x), (.5 - uv.getX(i)) * w);
  p.y += (.5 - uv.getY(i)) * h;
  if (!openings.has(g)) openings.set(g, []);
  openings.get(g)!.push({ centre: p, out: n });
}

export function showArt(camera: THREE.PerspectiveCamera, panes: THREE.Mesh[]): number {
  if (art.uArt.value) return art.uArtMix.value = Math.min(1, art.uArtMix.value + .08);
  if (pending) return 0;
  clip.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  for (const mesh of panes) {
    for (const opening of openings.get(mesh.geometry) ?? []) {
      centre.copy(opening.centre).applyMatrix4(mesh.matrixWorld);
      eye.setFromMatrixPosition(camera.matrixWorld).sub(centre);
      if (eye.lengthSq() > 24 ** 2 || !clip.intersectsSphere(pane) || eye.dot(out.copy(opening.out).transformDirection(mesh.matrixWorld)) <= 0) continue;
      pending = true;
      void need(new URL('data/shop-art.webp', document.baseURI).href, async r => createImageBitmap(await r.blob())).then(bitmap => {
        const t = new THREE.Texture(bitmap);
        t.flipY = false;
        t.colorSpace = THREE.SRGBColorSpace;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.needsUpdate = true;
        t.onUpdate = () => bitmap.close();
        art.uArt.value = t;
      }).catch(e => { pending = false; console.warn(e); });
      return 0;
    }
  }
  return 0;
}
