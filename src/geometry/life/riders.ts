import * as THREE from 'three';
import { drawCast, shopFolk } from '../shopFolk';

/** The shop cast is already posed on chairs or standing. Reuse the
 * geometry, clothes and instance buffers. Distances here are from the
 * camera, since a rider can show through several moving windows. */
export const riders = {
  uRiders: { value: null as THREE.Texture | null },
  uRiderScale: { value: new THREE.Vector2() },
};

const cars: THREE.InstancedMesh[] = [];
export function registerCars(list: THREE.InstancedMesh[]): void {
  cars.length = 0;
  cars.push(...new Set(list));
}
const matrix = new THREE.Matrix4(), eye = new THREE.Vector3(), sphere = new THREE.Sphere();
const frustum = new THREE.Frustum(), projection = new THREE.Matrix4();
let buffer: THREE.WebGLRenderTarget | null = null;

export function dropRiders() {
  buffer?.dispose();
  buffer = null;
  riders.uRiders.value = null;
  riders.uRiderScale.value.set(0, 0);
}

export function drawRiders(renderer: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera, frame: THREE.WebGLRenderTarget) {
  riders.uRiderScale.value.set(0, 0);
  if (!shopFolk.uShopFolkHere.value) return;
  eye.setFromMatrixPosition(camera.matrixWorld);
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
  let active = false;
  for (const car of cars) {
    if (!car.visible || !car.count || !car.parent?.visible) continue;
    const g = car.geometry, box = g.boundingBox!;
    for (let i = 0; i < car.count; i++) {
      car.getMatrixAt(i, matrix);
      matrix.premultiply(car.matrixWorld);
      sphere.copy(g.boundingSphere!).applyMatrix4(matrix);
      if (sphere.distanceToPoint(eye) > 31 || !frustum.intersectsSphere(sphere)) continue;
      const door = g.getAttribute('iB').getY(i);
      const seed = g.getAttribute('iA').getW(i);
      const m = matrix.elements;
      if (!active) {
        active = true;
        buffer ??= new THREE.WebGLRenderTarget(960, 540, {
          type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter,
        });
        drawCast.begin();
      }
      const cab = car.name.endsWith('-0'), ulf = car.name.startsWith('ULF-');
      if (ulf && box.max.z - box.min.z < 1.0) continue; // articulation
      // Slot 3 has both hands extended at desk height. Raise the
      // driving seat to meet the controller and keep that pose unique.
      if (cab) drawCast.passenger(3, m, 0, box.max.z - 1.16, 0, Math.floor(seed * 32), true);
      const first = Math.ceil((box.min.z + .32) / .76);
      const end = box.max.z - (cab ? 2.0 : .54);
      let seated = 0, standingCount = 0;
      const start = Math.floor(seed * 37);
      for (let j = first; j * .76 < end; j++) {
        const z = j * .76 + .17;
        for (const side of [-1, 1]) {
          // Right-hand doors on Wiener Linien, both sides on the TW500.
          const row = z - .17;
          if (door > 0 && (side < 0 || door === 9) &&
              Math.abs(door >= 8 ? Math.abs(row) - 1.55 : row - (door - 4)) < .97) continue;
          const pick = Math.abs(Math.sin(seed * 78.24 + j * 10.7 + side * 3.8) * 4039);
          if (pick % 1 > .57 && !(j === first + 2 && side === 1)) continue;
          // Choose the cast before frustum culling. A sitter keeps the
          // same place even if the next window is no longer in view.
          const standing = j === first + 2 && side === 1 || pick % 5 < .64;
          if (standing && side === -1) continue; // One place in the aisle per row.
          if (standing ? standingCount >= 2 : seated >= 6) continue;
          const slot = standing ? 6 + (start + standingCount++) % 4 : (start + 5 * seated++) % 6;
          if (cab && slot === 3) continue;
          const x = standing ? .09 : side * (pick % 3 < 1.2 ? .51 : .87);
          sphere.center.set(x, 1.24, z).applyMatrix4(matrix);
          sphere.radius = 1.08;
          if (!frustum.intersectsSphere(sphere) || sphere.distanceToPoint(eye) > 31) continue;
          drawCast.passenger(slot, m, x, z, standing ? side * 1.4 : (pick % 1 - .28) * .55, Math.floor(seed * 32), false, ulf ? .197 : .36);
        }
      }
    }
  }
  if (!active || !buffer) return;
  drawCast.render(renderer, camera, buffer);
  renderer.setRenderTarget(frame);
  riders.uRiders.value = buffer.texture;
  riders.uRiderScale.value.set(1 / frame.width, 1 / frame.height);
}
