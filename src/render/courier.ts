import * as THREE from 'three';
import { breath, due } from './breath';
import { isConstant } from './programs';

/** bytes between two looks at the clock: the graphics card takes them a little later than they are sent */
const LOAD = 4e6;

/**
 * Takes shapes and pictures to the graphics card as soon as they are there, a few at a time. Otherwise three sends each when it is
 * first drawn, and the first picture of a part of the city holds up the page until all of them are across.
 */
export class Courier {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera();
  private readonly target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  private readonly plain = new THREE.MeshBasicMaterial();
  private readonly sent = new WeakSet<object>();
  private last: Promise<void> = Promise.resolve();

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    this.scene.matrixWorldAutoUpdate = false;
  }

  /** Resolves when they are on their way. */
  send(meshes: THREE.Mesh[]): Promise<void> {
    return (this.last = this.last.then(() => this.work(meshes)));
  }

  private async work(meshes: THREE.Mesh[]): Promise<void> {
    let bytes = 0;
    const rest = async (more: number) => {
      bytes += more;
      if (bytes < LOAD && !due()) return;
      bytes = 0;
      this.renderer.getContext().flush();
      await breath();
    };
    for (const mesh of meshes) {
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (this.sent.has(m)) continue;
        this.sent.add(m);
        for (const t of Object.values(m) as Array<THREE.Texture | null>) {
          if (!t?.isTexture || !t.version || this.sent.has(t.source) || !t.image?.width) continue;
          this.sent.add(t.source);
          this.renderer.initTexture(t);
          await rest(t.image.width * t.image.height * 4);
        }
      }
      if (this.sent.has(mesh.geometry)) continue;
      this.sent.add(mesh.geometry);
      await rest(this.draw(mesh));
    }
  }

  /** Has three draw nothing of a mesh, for which it sends all of it. */
  private draw(mesh: THREE.Mesh): number {
    const { renderer, scene } = this, { geometry } = mesh, { start, count } = geometry.drawRange;
    const blank = Object.assign(Object.create(mesh) as THREE.InstancedMesh, { material: this.plain, children: [], visible: true, frustumCulled: false, castShadow: false });
    if (blank.isInstancedMesh) blank.count = 0;
    // most give up their arrays once those are on the card
    const bytes = [geometry.index, ...Object.values(geometry.attributes)].reduce((n, a) => n + (a?.array && !isConstant(a) ? a.array.byteLength : 0), 0);
    geometry.setDrawRange(0, 0);
    scene.children = [blank];
    const old = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(scene, this.camera);
    renderer.setRenderTarget(old);
    scene.children = [];
    geometry.setDrawRange(start, count);
    return bytes;
  }
}
