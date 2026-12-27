import * as THREE from 'three';
import { G } from './shading';

/**
 * The cathedral in the glass of the Haas-Haus, as one sees it from the square.
 * From the height of this camera the panes would really mirror the paving, and bent as the front is, in strips: a liberty.
 */

const SIZE = 512;
const clearAir = new THREE.FogExp2(0xffffff, 0);

export interface Mirror {
  /** takes a new picture if the light has changed; `inSight`: the glass is in view */
  update: (light: THREE.Vector3, night: number, inSight: boolean) => boolean;
}

export function createMirror(renderer: THREE.WebGLRenderer, scene: THREE.Scene, subject: THREE.Object3D, glass: THREE.Vector3): Mirror {
  const camera = new THREE.PerspectiveCamera(105, 1, 8, 400);
  camera.position.copy(glass).setY(glass.y - 9);
  const middle = new THREE.Box3().setFromObject(subject).getCenter(new THREE.Vector3());
  camera.lookAt(middle.x, glass.y + 15, middle.z);
  // the cathedral fills the picture
  camera.setViewOffset(1024, 1024, 296, 190, 400, 510);
  camera.updateMatrixWorld();
  const target = new THREE.WebGLRenderTarget(SIZE, SIZE, { type: THREE.HalfFloatType });
  G.gMirror.value = target.texture;
  G.gMirrorAt.value.copy(glass);
  // the glass faces halfway between south and east
  G.gMirrorAcross.value.set(Math.SQRT1_2, -Math.SQRT1_2);

  const shoot = () => {
    const changed: THREE.Object3D[] = [];
    const show = (o: THREE.Object3D, on: boolean) => {
      if (o.visible === on) return;
      o.visible = on;
      changed.push(o);
    };
    const own = new Set<THREE.Object3D>();
    subject.traverse((o) => own.add(o));
    scene.traverse((o) => ((o as THREE.Mesh).isMesh || own.has(o)) && show(o, own.has(o)));
    const { background, fog } = scene;
    const old = renderer.getRenderTarget();
    const clear = renderer.getClearColor(new THREE.Color());
    const alpha = renderer.getClearAlpha();
    const waiting = renderer.shadowMap.needsUpdate;
    renderer.shadowMap.needsUpdate = false;
    scene.background = null;
    // clear air; without any fog the materials would need shader programs of their own
    scene.fog = clearAir;
    const haze = G.gHaze.value;
    G.gHaze.value = 0;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(old);
    renderer.setClearColor(clear, alpha);
    Object.assign(scene, { background, fog });
    G.gHaze.value = haze;
    renderer.shadowMap.needsUpdate = waiting;
    for (const o of changed) o.visible = !o.visible;
  };

  const taken = { light: new THREE.Vector3(), night: -1 };
  return {
    update(light, night, inSight) {
      if (!inSight || (light.angleTo(taken.light) < 0.12 && Math.abs(night - taken.night) < 0.15)) return false;
      taken.light.copy(light);
      taken.night = night;
      shoot();
      return true;
    },
  };
}
