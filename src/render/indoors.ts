import { need } from '../need';
import * as THREE from 'three';
import { Doors } from '../geometry/dom/doors';
import { loadLight } from '../geometry/dom/load';
import type { Figure, Flame, Light } from '../geometry/dom/insideKit';
import { Plan } from '../geometry/dom/plan';
import type { Solid } from '../geometry/dom/insideKit';
import { DOOR_TOP } from '../geometry/dom/shell';
import { stands } from '../geometry/dom/statues';
import { AXIS } from '../geometry/heroes/domRoof';
import { Nave, type Moment } from './nave';

/** metres from the west door: where the inside is fetched, and where it is forgotten */
const FETCH = 150, FORGET = 330;
/** where the leaves begin to open, and how long they take */
const NEAR = 20, SWING = 1.15;
/** dots the church is drawn with at most */
const MOST = 2.6e6;
/** one stands inside from here on, along the church */
const SILL = -30.62;

const SQUARE = (side: number) => {
  const q = new THREE.Mesh(new THREE.PlaneGeometry(side, side));
  q.matrixAutoUpdate = q.matrixWorldAutoUpdate = q.frustumCulled = false;
  return q;
};
const HOLE = (at: string, more: THREE.ShaderMaterialParameters, stone = false) =>
  new THREE.RawShaderMaterial({
    uniforms: { uStone: { value: stone ? new THREE.Color() : new THREE.Color(0, 0, 0) } },
    glslVersion: THREE.GLSL3,
    side: THREE.DoubleSide,
    vertexShader: `in vec3 position;\nuniform mat4 modelViewMatrix, projectionMatrix;\nvoid main() { gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); gl_Position = ${at}; }`,
    fragmentShader: 'precision highp float;\nuniform vec3 uStone;\nlayout( location = 0 ) out vec4 a;\nlayout( location = 1 ) out vec4 b;\nvoid main() { a = vec4( uStone, 0.0 ); b = vec4( 0.5, 0.5, 1.0, 1.0 ); }',
    ...more,
  });

export async function loadPictures(base: string): Promise<THREE.Texture> {
  const t = new THREE.Texture(await need(`${base}dom-pictures.jpg`, async (r) => createImageBitmap(await r.blob(), { imageOrientation: 'flipY' })));
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

/** what scripts/bake_dom_shape.ts writes beside the shapes */
interface Scene { lights: Light[]; figures: Figure[]; flames: Flame[]; solids: Solid[]; pictures: number[] }

/** Fetches the cathedral's inside, but for its shapes, which come as they are looked at. Null when `wanted` no longer holds; else what stands in one's way. */
export async function furnishNave(nave: Nave, base: string, target: () => THREE.WebGLRenderTarget, wanted: () => boolean): Promise<Solid[] | null> {
  const shape = (name: string) => nave.clusters.load(`${base}dom/${name}.twg`);
  const [scene, light, sheet, stone, panes, door, shell] = await Promise.all([
    need(`${base}dom/scene.json`, (r) => r.json() as Promise<Scene>), loadLight(base), loadPictures(base), shape('stone'), shape('panes'), shape('door'), shape('shell'),
  ]);
  if (!wanted()) { sheet.dispose(); return null; }
  nave.furnish({ stone, panes, door, shell }, scene.lights, scene.flames, new Float32Array(scene.pictures), sheet);
  const who = stands(scene.figures), shapes = new Map(await Promise.all([...new Set(who.map((s) => s.scan))].map(async (n) => [n, await nave.clusters.load(`${base}scans/${n}.twg`)] as const)));
  for (const s of who) nave.stand(shapes.get(s.scan)!, s.place, s.tint, s.cut);
  nave.light(light);
  await nave.compile(target());
  return wanted() ? scene.solids : null;
}

/** The inside of the cathedral as part of the city: fetched when somebody comes near on foot, seen through the west door, left again without a break. */
export class Indoors {
  readonly doors: Doors;
  private nave: Nave | null = null;
  private plan: Plan | null = null;
  private state: 'out' | 'coming' | 'warming' | 'ready' = 'out';
  private run = 0;
  private open = 0;
  private thrift = 1;
  /** what the eyes have got used to: 1 in the open */
  exposure = 1;
  /** 0 outside .. 1 inside */
  within = 0;
  private readonly place: THREE.Matrix4;
  private readonly inv: THREE.Matrix4;

  /** `place`: from the cathedral's axes to the world, its floor level with the square before the door */
  constructor(private readonly renderer: THREE.WebGLRenderer, place: THREE.Matrix4, private readonly target: () => THREE.WebGLRenderTarget, private readonly grid: () => { w: number; h: number }) {
    this.place = place;
    this.inv = place.clone().invert();
    this.doors = new Doors(place);
    this.doors.set(0);
  }

  private local(x: number, y: number, z: number): THREE.Vector3 {
    return new THREE.Vector3(x, y, z).applyMatrix4(this.inv);
  }
  get ready(): boolean {
    return this.state === 'ready';
  }

  private async fetch(): Promise<void> {
    const run = ++this.run;
    this.state = 'coming';
    const base = new URL('./data/', document.baseURI).href;
    const nave = new Nave(this.renderer, this.place);
    nave.grid = this.grid;
    try {
      const solids = await furnishNave(nave, base, this.target, () => run === this.run);
      if (!solids) return nave.dispose();
      this.nave = nave;
      this.plan = new Plan(solids);
      this.state = 'warming';
    } catch (e) {
      console.error('the inside of the cathedral did not arrive', e);
      nave.dispose();
      // another try in a while, if somebody is still there
      setTimeout(() => { if (run === this.run && this.state === 'coming') this.state = 'out'; }, 15000);
    }
  }
  private forget(): void {
    this.run++;
    this.nave?.dispose();
    this.nave = this.plan = null;
    this.state = 'out';
    this.open = this.within = 0;
    this.exposure = 1;
    this.doors.set(0);
  }

  /** `eye`: null on the map */
  update(eye: THREE.Vector3 | null, moment: Moment, dt: number): void {
    this.doors.lit(moment.night);
    const p = eye && this.local(eye.x, eye.y, eye.z);
    const far = p ? Math.hypot(Math.max(0, -31 - p.x, p.x - 60), p.z - AXIS) : Infinity;
    if (this.state === 'out') {
      if (far < FETCH) void this.fetch();
      return;
    }
    if (far > FORGET) return this.forget();
    if (this.state === 'warming' && this.nave!.warm(6)) this.state = 'ready';
    if (!this.ready || !p) return;
    const inside = this.inRoom(p);
    const want = inside || Math.hypot(p.x + 33, p.z - AXIS) < NEAR ? 1 : 0;
    const was = this.open;
    this.open = THREE.MathUtils.clamp(this.open + (Math.sign(want - this.open) * dt) / SWING, 0, 1);
    if (this.open !== was) this.doors.set(this.open);
    // eyes take a moment to get used to the dark, less to the light
    this.within += ((inside ? 1 : 0) - this.within) * (1 - Math.exp(-dt * 7));
    if (this.within < 0.002) this.within = 0;
    const lamps = THREE.MathUtils.lerp(0.07, 0.34, moment.night);
    const day = (moment.zenith.g * 0.45 + moment.horizon.g * 0.55) * (1 - 0.75 * moment.night);
    const dark = THREE.MathUtils.clamp(0.16 / (0.027 * day + 0.17 * lamps + 0.00035 * moment.sunLight.g * (1 - moment.night)), 1.2, 7);
    const aim = inside ? dark : 1;
    this.exposure = Math.exp(THREE.MathUtils.lerp(Math.log(this.exposure), Math.log(aim), 1 - Math.exp(-dt * (inside ? 1.7 : 3.4))));
    if (!inside && this.exposure < 1.004) this.exposure = 1;
    const n = this.nave!;
    n.setMoment(moment, lamps);
    n.exposure = this.exposure;
    // from the square one sees a little more of it than a camera would
    n.uniforms.uGain.value = 1 + 1.6 * Math.max(0, 1 - (this.exposure - 1) / (dark - 1 + 1e-3));
  }

  /** draws the church with fewer pixels, for slow devices; false if they are few already */
  coarser(): boolean {
    if (!this.nave || this.thrift < 0.55) return false;
    this.thrift *= 0.8;
    return true;
  }
  private inRoom(p: THREE.Vector3): boolean {
    return p.y < 28 && Plan.covers(p.x, p.z);
  }
  /** whether one stands in it */
  holds(eye: THREE.Vector3): boolean {
    return this.ready && this.inRoom(this.local(eye.x, eye.y, eye.z));
  }
  /** may somebody who stands at `from` walk here? null: the city knows */
  free(x: number, z: number, from: THREE.Vector3): boolean | null {
    if (!this.plan || this.open < 0.6) return null;
    const p = this.local(x, 0, z), f = this.local(from.x, 0, from.z);
    return this.plan.free(p.x, p.z, this.under(f));
  }
  /** in the porch or in the church */
  private under(p: THREE.Vector3): boolean {
    return Plan.covers(p.x, p.z) || (p.x > -33.9 && p.x <= -30.7 && Math.abs(p.z - AXIS) < 1);
  }
  /** height of the floor, or null outside */
  floor(x: number, z: number): number | null {
    if (!this.ready) return null;
    const p = this.local(x, 0, z);
    if (!this.under(p)) return null;
    return Plan.floor(p.x, p.z) + this.place.elements[13];
  }

  /** the part of the picture, in pixels, that the doorway takes up; null if it is not in view or shut */
  doorway(camera: THREE.PerspectiveCamera, w: number, h: number): THREE.Vector4 | null {
    if (!this.ready || this.open === 0) return null;
    const eye = this.local(camera.position.x, camera.position.y, camera.position.z);
    const in_ = eye.x > SILL;
    if (Math.abs(eye.x - SILL) < 0.9 && Math.abs(eye.z - AXIS) < 1.4) return new THREE.Vector4(0, 0, w, h);
    const m = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(this.place);
    const lo = [1, 1], hi = [-1, -1];
    const p = new THREE.Vector4();
    let front = 0;
    // from inside the opening is as wide as its splay lets one see
    const [x, half] = in_ ? [-30.75, 1.12] : [-30.2, 1.12];
    for (const d of [-half, half]) for (const y of [0.1, DOOR_TOP + 0.1]) {
      p.set(x, y, AXIS + d, 1).applyMatrix4(m);
      if (p.w < 0.05) continue;
      front++;
      lo[0] = Math.min(lo[0], p.x / p.w); lo[1] = Math.min(lo[1], p.y / p.w);
      hi[0] = Math.max(hi[0], p.x / p.w); hi[1] = Math.max(hi[1], p.y / p.w);
    }
    if (!front) return null;
    if (front < 4) [lo[0], lo[1], hi[0], hi[1]] = [-1, -1, 1, 1];
    const cut = (v: number, n: number, up: boolean) => (up ? Math.ceil : Math.floor)((THREE.MathUtils.clamp(v, -1, 1) * 0.5 + 0.5) * n);
    const [x0, y0, x1, y1] = [cut(lo[0], w, false), cut(lo[1], h, false), cut(hi[0], w, true), cut(hi[1], h, true)];
    return x1 - x0 > 1 && y1 - y0 > 1 ? new THREE.Vector4(x0, y0, x1 - x0, y1 - y0) : null;
  }
  /** what of the city, on the plan, can be seen through the door from within `slack` metres of a place inside */
  outlook(from: THREE.Vector3, slack: number): (x: number, z: number, r: number) => boolean {
    const eye = this.local(from.x, from.y, from.z);
    const [door, half] = [-30.5, 2.2];
    const deep = eye.x - slack - door;
    const p = new THREE.Vector3();
    return (x, z, r) => {
      p.copy(this.local(x, 0, z));
      const out = door - p.x;
      if (out < -r) return false;
      if (deep < 0.5) return true;
      const [a, b] = [-1, 1].map((s) => s * half + ((s * half - (eye.z - AXIS) + s * slack) / deep) * Math.max(0, out + r));
      const d = p.z - AXIS;
      return d > a - r && d < b + r;
    };
  }
  /** metres straight ahead to the nearest part of the doorway; whatever the city has before it belongs to walls one is within */
  reach(camera: THREE.PerspectiveCamera): number {
    const m = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, this.place);
    let least = Infinity;
    const { x, half } = this.gap(camera);
    for (const d of [-half, half]) for (const y of [0.1, DOOR_TOP]) least = Math.min(least, -new THREE.Vector3(x, y, AXIS + d).applyMatrix4(m).z);
    return least;
  }
  /** Takes away what the city has drawn behind the open door, for the church to stand there. */
  punch(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera): void {
    this.put(this.hole, -30.34, (DOOR_TOP + 0.2) / 2, 2.1, DOOR_TOP - 0.2);
    for (const m of [this.mark, this.clean]) this.show(this.hole, m, target, camera);
  }
  /** the opening as seen from inside: it moves outward along the portal's funnel before somebody who comes closer */
  private gap(camera: THREE.PerspectiveCamera): { x: number; half: number } {
    const eye = this.local(camera.position.x, camera.position.y, camera.position.z);
    const x = Math.min(-30.5, eye.x - 0.27);
    return { x, half: 1.05 + (-30.5 - x) * 0.56 };
  }
  /** Takes away what the city has drawn on this side of the door, for the church to stand there. */
  wipe(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera): void {
    const { x, half } = this.gap(camera), high = DOOR_TOP - 0.24;
    this.put(this.frame, x, 0.24 + high / 2, 2 * half, high);
    this.show(this.frame, this.stamp, target, camera);
    this.show(this.whole, this.rest, target, camera);
  }
  private put(m: THREE.Mesh, x: number, y: number, w: number, h: number): void {
    m.matrixWorld.copy(this.place).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x, y, AXIS)).multiply(new THREE.Matrix4().makeScale(w, h, 1));
  }
  private show(mesh: THREE.Mesh, mat: THREE.Material, target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera): void {
    const s = new THREE.Scene();
    s.matrixWorldAutoUpdate = false;
    s.children = [mesh];
    mesh.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(s, camera);
  }
  private readonly frame = SQUARE(1);
  private readonly whole = SQUARE(2);
  private readonly hole = SQUARE(1);
  private readonly mark = HOLE('gl_Position', { colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
  private readonly stamp = HOLE('gl_Position', { colorWrite: false, depthWrite: false, depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp });
  /** all but the marked part becomes plain stone, infinitely far; the mark goes */
  private readonly rest = HOLE('vec4( position.xy, 1.0, 1.0 )', { depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilFail: THREE.ZeroStencilOp }, true);
  private readonly clean = HOLE('gl_Position.xyww', { depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.ZeroStencilOp });

  /** what shows through a crack between two stones */
  get stone(): THREE.Color {
    return (this.rest.uniforms.uStone.value as THREE.Color).setRGB(0.3, 0.25, 0.19).multiplyScalar(1 / this.exposure);
  }
  render(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, door: THREE.Vector4 | null): void {
    if (!this.nave) return;
    // several pictures make one, so that a large screen need not be drawn dot by dot
    const { w, h } = this.grid(), fine = Math.min(1, Math.sqrt(MOST / (w * h))) * this.thrift;
    if (Math.abs(this.nave.fine - fine) > 0.02) this.nave.fine = fine;
    this.nave.render(target, camera, door);
  }
}
