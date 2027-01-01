import * as THREE from 'three';
import { WIDE, type Runs } from './runs';
import { G } from './shading';

export const waterSurface = (m: THREE.Mesh) => (m.material as THREE.Material).defines?.G_WATER !== undefined;

/** The plane only has to be accurate where the walker can see across it.
 * The drop along the Wien makes the centre of a whole river a poor choice.
 * Use the same lifted bounds as the street visibility test. After upload
 * the CPU no longer has the vertices of the static city. */
function level(eye: THREE.PerspectiveCamera, meshes: THREE.Mesh[]): number | undefined {
  const clip = new THREE.Matrix4().multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse);
  const p = new THREE.Vector3(), q = new THREE.Vector3();
  const frustum = new THREE.Frustum().setFromProjectionMatrix(clip), box = new THREE.Box3();
  const ray = new THREE.Ray(eye.position, new THREE.Vector3(0, -0.35, 0.5).unproject(eye).sub(eye.position).normalize());
  let best = 100, y: number | undefined;
  const candidate = (limit: number) => {
    if (p.y >= eye.position.y) return;
    q.copy(p).applyMatrix4(clip);
    if (q.z > 1 || q.z < -1 || Math.max(Math.abs(q.x), Math.abs(q.y)) > 1.35) return;
    const score = p.distanceTo(eye.position) * (1 + 0.5 * q.lengthSq());
    if (score < best && score < limit) { best = score; y = p.y; }
  };
  for (const m of meshes) {
    if (!m.visible || m.parent?.visible === false) continue;
    const runs = m.geometry.userData.runs as Runs | undefined;
    if (runs) {
      const { first, many, all } = runs;
      for (let i = first * WIDE; i < (first + many) * WIDE; i += WIDE) {
        box.min.fromArray(all, i);
        box.max.fromArray(all, i + 3);
        box.applyMatrix4(m.matrixWorld);
        if (!frustum.intersectsBox(box)) continue;
        box.getCenter(p);
        if (ray.direction.y < -0.01) {
          ray.at((p.y - eye.position.y) / ray.direction.y, p);
          box.clampPoint(p, p);
        }
        candidate(100);
      }
      continue;
    }
    const a = m.geometry.getAttribute('position');
    if (a.array) {
      const limit = m.geometry.hasAttribute('aWater') ? 36 : 100;
      for (let i = 0; i < a.count; i++) {
        p.fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld);
        candidate(limit);
      }
    } else if (m.geometry.boundingSphere) {
      p.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);
      candidate(100);
    }
  }
  return y;
}

export class WaterView {
  private readonly camera = new THREE.PerspectiveCamera();
  private readonly last = new THREE.Vector3(Infinity, 0, 0);
  private readonly direction = new THREE.Vector3();
  private readonly forward = new THREE.Vector3();
  private readonly pack = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { picture: { value: null as THREE.Texture | null }, depth: { value: null as THREE.Texture | null } },
    vertexShader: 'void main(){ gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D picture, depth;
      void main() {
        ivec2 p = ivec2( gl_FragCoord.xy );
        gl_FragColor = texelFetch( depth, p, 0 ).r < 1. ? vec4( texelFetch( picture, p, 0 ).rgb, 1. ) : vec4( 0. );
      }`,
  });
  private image?: THREE.WebGLRenderTarget;
  private next = 0;
  private light = -1;
  private sheets: THREE.Mesh[] = [];
  private readonly pools: { mesh: THREE.Mesh; sites: THREE.Vector3[] }[] = [];

  // The fountain bowls share one draw for the whole district. Group by
  // slot once, otherwise a fountain across town can trigger a city draw.
  findPools(roots: THREE.Object3D[]): void {
    for (const root of roots) root.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !waterSurface(o)) return;
      const p = o.geometry.getAttribute('position'), slot = o.geometry.getAttribute('aWater');
      const sites = new Map<number, THREE.Vector3>();
      for (let i = 0; i < p.count; i++) {
        const id = slot.getZ(i);
        if (!sites.has(id) || id < 0 && i % 12 === 0) sites.set(id < 0 ? -1 - i : id, new THREE.Vector3().fromBufferAttribute(p, i));
      }
      this.pools.push({ mesh: o, sites: [...sites.values()] });
    });
  }

  addPools(eye: THREE.Vector3, near: THREE.Mesh[]): void {
    for (const { mesh, sites } of this.pools) {
      if (mesh.visible && mesh.parent?.visible && sites.some(p => p.distanceToSquared(eye) < 24 * 24)) near.push(mesh);
    }
  }

  drop(): void {
    this.image?.dispose();
    this.image = undefined;
    this.sheets = [];
    this.last.x = Infinity;
    G.gPool.value = this.pack.uniforms.picture.value = this.pack.uniforms.depth.value = null;
    G.gPoolAt.value.w = 0;
  }

  step(eye: THREE.PerspectiveCamera, sheets: THREE.Mesh[], target: THREE.WebGLRenderTarget, light: number,
    draw: (c: THREE.PerspectiveCamera) => void, stamp: (m: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget) => void): void {
    const now = performance.now();
    if (!sheets.length) {
      G.gPoolAt.value.w = 0;
      this.last.x = Infinity;
      if (this.image && now > this.next + 5000) this.drop();
      return;
    }
    if (now < this.next) return;
    eye.getWorldDirection(this.forward);
    if (this.last.distanceToSquared(eye.position) < 0.16 && this.direction.dot(this.forward) > 0.975 &&
      this.light === light && (G.gPoolAt.value.w || this.sheets === sheets)) return;
    this.sheets = sheets;
    this.light = light;
    this.direction.copy(this.forward);
    this.last.copy(eye.position);
    this.next = now + 240;
    const y = level(eye, sheets);
    if (y === undefined) { G.gPoolAt.value.w = 0; return; }
    const c = this.camera;
    c.position.copy(eye.position);
    c.position.y = 2 * y - eye.position.y;
    this.forward.y *= -1;
    c.lookAt(this.forward.add(c.position));
    c.fov = eye.fov + 24;
    c.aspect = eye.aspect;
    c.far = 160;
    c.updateProjectionMatrix();
    c.updateMatrixWorld();

    // Lengyel's oblique near plane. Nothing between the virtual eye and
    // the water (the bed, bridge foundations, etc.) may obscure the banks.
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y + 0.08).applyMatrix4(c.matrixWorldInverse);
    const v = new THREE.Vector4(...plane.normal.toArray(), plane.constant);
    const q = new THREE.Vector4(Math.sign(v.x), Math.sign(v.y), 1, 1).applyMatrix4(c.projectionMatrixInverse);
    v.multiplyScalar(2 / v.dot(q));
    const e = c.projectionMatrix.elements;
    e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w;
    c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    G.gPoolClip.value.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    G.gPoolAt.value.set(c.position.x, c.position.y, c.position.z, 1);

    // Borrow a corner of the three street buffers before the main clear.
    const w = Math.min(512, target.width), h = Math.min(336, target.height);
    const viewport = target.viewport.clone(), scissor = target.scissor.clone(), test = target.scissorTest;
    target.scissorTest = true;
    target.scissor.set(0, 0, w, h);
    target.viewport.copy(target.scissor);
    draw(c);
    target.viewport.copy(viewport);
    target.scissor.copy(scissor);
    target.scissorTest = test;
    this.image ??= new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false,
      generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
    this.image.setSize(w, h);
    this.pack.uniforms.picture.value = target.texture;
    this.pack.uniforms.depth.value = target.depthTexture;
    stamp(this.pack, this.image);
    G.gPool.value = this.image.texture;
  }
}
