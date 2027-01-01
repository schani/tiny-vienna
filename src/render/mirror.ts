import * as THREE from 'three';
import { groundHeight } from '../geometry/terrain';
import { G } from './shading';

// Four horizontal faces. Keep extra height for the steeple. Above the buildings we
// can look straight into the moving cloud field, independent of this picture.
const SIDE = 1024, HEIGHT = 1.65, NEAR = 0.6, FAR = 200;
const sites = [
  { x: 134, z: -236, y: 13, distance: 62, bounds: [103, 8, -259, 136, 33, -234], reach: 98 },
  { x: 112, z: -35, y: 9, distance: 14, bounds: [114, 0, -44, 121, 31, -22], reach: 40 },
  // Inside the stand. Clip past its walls on all four faces.
  { x: -112.3, z: 224.13, y: 1.95, distance: 22, bounds: [-116, 1, 221, -109, 3, 228], reach: 26, near: 3.55 },
];

/** A local colour and distance field for curtain walls. The city target is
 * scratch space until the first street draw. Only the packed faces survive. */
export class Mirror {
  private readonly camera = new THREE.PerspectiveCamera(2 * Math.atan(HEIGHT) * 180 / Math.PI, 1 / HEIGHT, NEAR, FAR);
  private readonly view = new THREE.Frustum();
  private readonly matrix = new THREE.Matrix4();
  private readonly box = new THREE.Box3();
  private readonly pack = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    uniforms: { clip: { value: NEAR }, picture: { value: null as THREE.Texture | null }, depth: { value: null as THREE.Texture | null } },
    vertexShader: 'varying vec2 at; void main(){ at = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy,0.,1.); }',
    fragmentShader: /* glsl */ `
      varying vec2 at;
      uniform sampler2D picture, depth;
      uniform float clip;
      void main() {
        float z = texture2D( depth, at ).r;
        vec2 slope = ( 2. * at - 1. ) * vec2( 1., ${HEIGHT} );
        float range = length( vec3( slope, 1. ) ) / mix( 1. / clip, 1. / ${FAR}.0, z );
        gl_FragColor = vec4( texture2D( picture, at ).rgb, z < 1. ? range : 0. );
      }`,
  });
  private atlas?: THREE.WebGLRenderTarget;
  private site?: typeof sites[number];
  private light = -1;
  private face = 0;
  private next = 0;
  private last = 0;
  private detailed = false;

  drop(): void {
    this.atlas?.dispose();
    this.atlas = this.site = undefined;
    G.gMirror.value = null;
    G.gMirrorAt.value.set(0, 0, 0, 0);
    this.pack.uniforms.picture.value = this.pack.uniforms.depth.value = null;
  }

  step(eye: THREE.PerspectiveCamera, target: THREE.WebGLRenderTarget, light: number, detailed: boolean,
    draw: (camera: THREE.PerspectiveCamera, cathedral: boolean) => void,
    stamp: (material: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget) => void): void {
    const now = performance.now();
    const site = sites.find(({ x, z, bounds, reach }) => {
      if (Math.hypot(x - eye.position.x, z - eye.position.z) > reach) return false;
      const base = groundHeight(x, z);
      this.box.min.fromArray(bounds).y += base;
      this.box.max.fromArray(bounds, 3).y += base;
      return this.view.setFromProjectionMatrix(this.matrix.multiplyMatrices(eye.projectionMatrix, eye.matrixWorldInverse)).intersectsBox(this.box);
    });
    if (!site) {
      if (this.atlas && now - this.last > 8000) this.drop();
      return;
    }
    this.last = now;
    if (this.site !== site) {
      this.drop();
      this.site = site;
      this.atlas = new THREE.WebGLRenderTarget(2 * SIDE, 2 * SIDE, { type: THREE.HalfFloatType, depthBuffer: false });
      this.camera.near = this.pack.uniforms.clip.value = site.near ?? NEAR;
      this.camera.updateProjectionMatrix();
      this.camera.position.set(site.x, groundHeight(site.x, site.z) + site.y, site.z);
      G.gMirrorAt.value.set(site.x, this.camera.position.y, site.z, site.distance);
      this.face = this.next = 0;
    }
    if (now < this.next) return;
    if (this.face === 4) {
      if (light === this.light && detailed === this.detailed) return;
      this.face = 0;
    }
    const face = this.face++, atlas = this.atlas!;
    if (!face) {
      this.light = light;
      this.detailed = detailed;
    }
    this.camera.rotation.y = -(face + 1) * Math.PI / 2;
    this.camera.updateMatrixWorld();
    draw(this.camera, site === sites[0] && face === 0 && detailed);
    this.pack.uniforms.picture.value = target.texture;
    this.pack.uniforms.depth.value = target.depthTexture;
    atlas.viewport.set((face % 2) * SIDE, Math.floor(face / 2) * SIDE, SIDE, SIDE);
    stamp(this.pack, atlas);
    G.gMirror.value = atlas.texture;
    this.next = now + (this.face === 4 ? 450 : 70);
  }
}
