import * as THREE from 'three';
import { breath, due } from './breath';
import { bufferOf } from './compact';
import { exchange, type Picture } from './pictures';
import { isConstant } from './programs';

/** bytes in one go, before the city is shown and in one of its frames; and milliseconds in a frame */
const LOAD = 8e6, FRAME = 16e6, SPELL = 7;

/**
 * Takes shapes and pictures to the graphics card as soon as they are there, a few at a time. Otherwise three sends each when it is
 * first drawn, and the first picture of a part of the city holds up the page until all of them are across.
 */
export class Courier {
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera();
  private readonly target = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
  // The courier draws zero triangles. Share all three instancing variants with the cathedral shadow casters.
  private readonly plain = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  private readonly sent = new WeakSet<object>();
  /** The city is being drawn: a load per frame. To be asked how far it is would then keep the driver from its work. */
  live = false;
  private last: Promise<void> = Promise.resolve();
  /** when something was last sent */
  at = 0;
  /** sent since the last pause, and when that was */
  private bytes = 0;
  private since = 0;
  /** its own programs are there */
  readonly ready: Promise<void>;
  /** passed when each has arrived */
  private readonly loads: WebGLSync[] = [];

  constructor(private readonly renderer: THREE.WebGLRenderer) {
    this.scene.matrixWorldAutoUpdate = false;
    this.last = this.ready = this.prepare();
  }

  /** Its own programs come first: to draw with one that is not finished holds up the page. */
  private async prepare(): Promise<void> {
    const { renderer, scene } = this, shape = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(3, 3));
    const [still, tinted] = [new THREE.InstancedMesh(shape, this.plain, 1), new THREE.InstancedMesh(shape, this.plain, 1)];
    tinted.setColorAt(0, new THREE.Color());
    scene.children = [new THREE.Mesh(shape, this.plain), still, tinted];
    const before = new Set(renderer.info.programs), old = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.compile(scene, this.camera);
    renderer.setRenderTarget(old);
    scene.children = [];
    const own = renderer.info.programs!.filter((p) => !before.has(p)) as unknown as Array<{ isReady: () => boolean; getUniforms: () => unknown }>;
    // some drivers say that they are ready and compile them when they are first asked for something
    this.mark();
    await this.across(0);
    const kept = () => own.filter((p) => (renderer.info.programs as unknown as typeof own).includes(p));
    while (kept().some((p) => !p.isReady())) await new Promise(resolve => setTimeout(resolve, 4));
    kept().forEach((p) => p.getUniforms());
  }

  /** another size of a picture, see render/pictures.ts */
  hang(picture: Picture, pixels: Uint8Array, small: boolean): Promise<void> {
    return (this.last = this.last.then(() => exchange(this.renderer, picture, pixels, small, (bytes) => this.rest(bytes))));
  }

  /** Resolves when they are on their way. */
  send(meshes: THREE.Mesh[]): Promise<void> {
    return (this.last = this.last.then(() => this.work(meshes)));
  }

  /** Resolves when the graphics card has worked off all it was given so far. */
  get idle(): Promise<void> {
    return this.last.then(() => {
      this.mark();
      return this.across(0);
    });
  }

  private mark(): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    this.loads.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!);
    gl.flush();
  }

  /** The driver may be busy with shader programs for a while: sending much more would then hold up the page. `most`: loads that may still be on the way */
  private async across(most: number): Promise<void> {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    while (this.loads.length > most) {
      if (gl.isContextLost() || gl.getSyncParameter(this.loads[0], gl.SYNC_STATUS) === gl.SIGNALED) gl.deleteSync(this.loads.shift()!);
      else await new Promise((go) => setTimeout(go, 4));
    }
    if (due()) await breath();
  }

  /** `more` bytes are on their way: waits if those before them have to get through first */
  private async rest(more: number): Promise<void> {
    this.bytes += more;
    this.at = performance.now();
    if (this.live) {
      if (this.bytes < FRAME && this.at - this.since < SPELL) return;
      await new Promise((go) => requestAnimationFrame(go));
      this.bytes = 0;
      this.since = performance.now();
      return;
    }
    if (this.bytes < LOAD) return due() ? breath() : undefined;
    this.bytes = 0;
    this.mark();
    await this.across(4);
  }

  private async work(meshes: THREE.Mesh[]): Promise<void> {
    if (this.live && performance.now() - this.since > 50) {
      // the first since a while
      this.bytes = 0;
      this.since = performance.now();
    }
    for (const mesh of meshes) {
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        if (this.sent.has(m)) continue;
        this.sent.add(m);
        for (const t of Object.values(m) as Array<THREE.Texture | null>) {
          if (!t?.isTexture || !t.version || this.sent.has(t.source) || !t.image?.width || t.image.data === null) continue;
          this.sent.add(t.source);
          this.renderer.initTexture(t);
          await this.rest(t.image.width * t.image.height * 4);
        }
      }
      // the fine shape of a piece is still to come
      if (this.sent.has(mesh.geometry) || mesh.userData.piece) continue;
      this.sent.add(mesh.geometry);
      await this.rest(this.draw(mesh));
    }
  }

  /** Has three draw nothing of a mesh, for which it sends all of it. */
  private draw(mesh: THREE.Mesh): number {
    const { renderer, scene } = this, { geometry } = mesh, { start, count } = geometry.drawRange;
    const blank = Object.assign(Object.create(mesh) as THREE.InstancedMesh, { material: this.plain, children: [], visible: true, frustumCulled: false, castShadow: false });
    if (blank.isInstancedMesh) blank.count = 0;
    // most give up their arrays once those are on the card
    let bytes = 0;
    for (const a of [geometry.index, ...Object.values(geometry.attributes)]) {
      if (!a || isConstant(a) || this.sent.has(bufferOf(a))) continue;
      this.sent.add(bufferOf(a));
      bytes += bufferOf(a).array?.byteLength ?? 0;
    }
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
