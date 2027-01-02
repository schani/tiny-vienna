import { maybeGunzip, need } from '../need';
import * as THREE from 'three';
import { loadLight } from '../geometry/dom/load';
import type { Figure, Flame, Light } from '../geometry/dom/insideKit';
import type { Solid } from '../geometry/dom/insideKit';
import { stands } from '../geometry/dom/statues';
import type { Hall } from './hall';
import { BookMesh } from './bookShape';
import { Nave, type Moment } from './nave';

/** seconds the leaves of a door take */
const SWING = 1.15;
/** dots a hall is drawn with at most */
const MOST = 2.6e6;

/** The door between city and hall. Its axes: x inward from where one counts as inside, z across from the middle, y as in the hall; all in metres. */
export interface Gate {
  /** from its axes to those of the hall */
  at: THREE.Matrix4;
  top: number;
  /** the opening as one sees it from outside and from inside: its place along x, and half its width */
  out: [number, number];
  in: [number, number];
  /** what is taken away of the city behind it: place, half the width, lower edge */
  hole: [number, number, number];
  /** where the city begins for somebody inside: place, half the width, height of the floor; and how fast the way out widens */
  gap: [number, number, number];
  splay: number;
  /** place and half the width of what lets one look out, on the plan */
  view: [number, number];
  /** the leaves open for somebody this near to that place along x */
  near: [number, number];
  /** from where in the hall one cannot see the door, whichever way one looks */
  blind?(p: THREE.Vector3): boolean;
}
/** where one can walk, in the hall's axes */
export interface Ways {
  /** under its ceilings or in its walls */
  covers(p: THREE.Vector3): boolean;
  /** as well as on its threshold */
  under(p: THREE.Vector3): boolean;
  /** null: not for this hall to say */
  free(p: THREE.Vector3, from: THREE.Vector3): boolean | null;
  floor(p: THREE.Vector3): number;
}
/** the leaves of the door for the map and for who stands outside, lit like the city */
export interface Leaves { readonly heldOpen?: boolean; readonly group: THREE.Group; /** 0 shut .. 1 open */ set(open: number): void; lit(night: number): void }

/** a hall and the way into it */
export interface Place {
  hall: Hall;
  /** from its axes to the world, its ground level with the street before the door */
  at: THREE.Matrix4;
  /** metres from it: where it is fetched, and where it is forgotten */
  fetch: number;
  forget: number;
  /** metres between somebody and the hall */
  far(p: THREE.Vector3): number;
  gate: Gate;
  doors: Leaves;
  /** Approximate footprint, available before the interior and its obstacles arrive. */
  covers(x: number, z: number): boolean;
  ways(solids: Solid[]): Ways;
  /** how brightly its lamps burn, and how far eyes open in it */
  lamps(m: Moment): number;
  dark(m: Moment, lamps: number): number;
}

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

export async function loadPictures(base: string, hall: Hall): Promise<THREE.Texture> {
  const bitmap = await need(`${base}${hall.files.sheet}`, async (r) => createImageBitmap(await r.blob(), { imageOrientation: 'flipY' }));
  const t = new THREE.Texture(bitmap);
  // Only the GPU samples the sheet. A cancelled visit may dispose it before upload.
  t.onUpdate = () => bitmap.close();
  t.addEventListener('dispose', () => bitmap.close());
  t.flipY = false;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.needsUpdate = true;
  return t;
}

/** what scripts/bake_dom_shape.ts writes beside the shapes */
interface Scene { lights: Light[]; figures: Figure[]; flames: Flame[]; solids: Solid[]; pictures: number[]; indices?: number[]; pieces?: Array<{ name: string; places: number[][] }> }

/** Fetches a hall, but for its shapes, which come as they are looked at. Null when `wanted` no longer holds; else what stands in one's way. */
export async function furnishNave(nave: Nave, base: string, target: () => THREE.WebGLRenderTarget, wanted: () => boolean): Promise<Solid[] | null> {
  const { hall } = nave, { shapes: dir } = hall.files, shape = (name: string) => nave.clusters.load(`${base}${dir}${name}.twg`);
  const paint = hall.paint && nave.paper(base);
  const booksPromise = hall.paint ? BookMesh.load(nave.gl, `${base}${dir}books.bin`) : Promise.resolve(null);
  const [scene, light, sheet, stone, panes, door, shell, books, ...more] = await Promise.all([
    need(`${base}${dir}scene.${__BUILD__ ? 'bin' : 'json'}`, async (r) =>
      JSON.parse(new TextDecoder().decode(await maybeGunzip(await r.arrayBuffer()))) as Scene), loadLight(base, hall), loadPictures(base, hall), shape('stone'), shape('panes'), shape('door'), shape('shell'), booksPromise, ...(hall.files.more ?? []).map(({ name }) => shape(name)),
  ]);
  if (!wanted()) { sheet.dispose(); books?.dispose(); return null; }
  const extraPieces = scene.pieces ?? [];
  const pieceShapes = extraPieces.length ? await Promise.all(extraPieces.map((p) => shape(p.name))) : [];
  if (!wanted()) { sheet.dispose(); books?.dispose(); return null; }
  const instanced = extraPieces.flatMap((p, i) => p.places.map((m) => ({ shape: pieceShapes[i], place: new THREE.Matrix4().fromArray(m) })));
  const turned = (hall.files.more ?? []).flatMap(({ turns }, i) => turns.map(([x, z]) => ({ shape: more[i], place: new THREE.Matrix4().makeScale(x, 1, z) })));
  const pictures = scene.indices ? Float32Array.from({ length: scene.indices.length * 10 }, (_, i) =>
    scene.pictures[scene.indices![Math.floor(i / 10)] * 10 + i % 10]) : new Float32Array(scene.pictures);
  nave.furnish({ stone: [{ shape: stone }, ...turned, ...instanced], panes, door, shell, books }, scene.lights, scene.flames, pictures, sheet);
  const who = stands(scene.figures), shapes = new Map(await Promise.all([...new Set(who.map((s) => s.scan))].map(async (n) => [n, await nave.clusters.load(`${base}scans/${n}.twg`)] as const)));
  for (const s of who) nave.stand(shapes.get(s.scan)!, s.place, s.tint, s.cut);
  nave.light(light);
  await Promise.all([nave.compile(target()), paint]);
  return wanted() ? scene.solids : null;
}

/** A hall as part of the city: fetched when somebody comes near on foot, seen through its door, left again without a break. */
export class Interior {
  readonly hall: Hall;
  private nave: Nave | null = null;
  private ways: Ways | null = null;
  state: 'out' | 'coming' | 'warming' | 'ready' = 'out';
  private run = 0;
  private aisle: THREE.Vector3 | null = null;
  private open = 0;
  private thrift = 1;
  /** what the eyes have got used to: 1 in the open */
  exposure = 1;
  /** 0 outside .. 1 inside */
  within = 0;
  private readonly place: THREE.Matrix4;
  private readonly inv: THREE.Matrix4;
  /** from the door's axes to the world */
  private readonly gate: THREE.Matrix4;
  private readonly toGate: THREE.Matrix4;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly is: Place, private readonly target: () => THREE.WebGLRenderTarget, private readonly grid: () => { w: number; h: number }) {
    this.hall = is.hall;
    this.place = is.at;
    this.inv = is.at.clone().invert();
    this.gate = is.at.clone().multiply(is.gate.at);
    this.toGate = this.gate.clone().invert();
    is.doors.set(0);
  }

  private local(x: number, y: number, z: number): THREE.Vector3 {
    // who is set down somewhere comes from infinitely high
    return new THREE.Vector3(x, Math.min(y, 1e4), z).applyMatrix4(this.inv);
  }
  private before(p: THREE.Vector3): THREE.Vector3 {
    return p.clone().applyMatrix4(this.toGate);
  }
  get ready(): boolean {
    return this.state === 'ready';
  }

  /** Resolve an initial walking link before the street grid sends it outside the building. */
  async arrival(x: number, z: number): Promise<number | null> {
    const p = this.local(x, 0, z);
    if (!this.is.covers(p.x, p.z)) return null;
    if (this.state === 'out') await this.fetch();
    while (this.state === 'warming') {
      if (this.nave!.warm(6)) this.state = 'ready';
      else await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    }
    if (!this.ready || !this.ways) return null;
    // In the library the reading room is above the street. Try it before the passage.
    for (const height of [this.hall.visitors?.floor ?? 0, 0]) {
      p.y = height;
      p.y = this.ways.floor(p);
      if (!this.ways.covers(p)) continue;
      this.aisle = null;
      if (this.ways.free(p, p) !== true) {
        // A rounded link can fall just inside the rectangle enclosing a row of
        // pews. Keep the viewpoint if the aisle is within half a shoulder.
        for (const [dx, dz] of [[0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]) {
          const q = new THREE.Vector3(p.x + dx, p.y, p.z + dz);
          if (this.ways.covers(q) && this.ways.free(q, q) === true && this.ways.floor(q) === p.y) {
            this.aisle = q;
            break;
          }
        }
        if (!this.aisle) continue;
      }
      this.open = this.within = 1;
      this.is.doors.set(1);
      return p.y + this.place.elements[13];
    }
    return null;
  }

  private async fetch(): Promise<void> {
    const run = ++this.run;
    this.state = 'coming';
    const base = new URL('./data/', document.baseURI).href;
    const nave = new Nave(this.renderer, this.place, this.hall);
    nave.grid = this.grid;
    try {
      const solids = await furnishNave(nave, base, this.target, () => run === this.run);
      if (!solids) return nave.dispose();
      this.nave = nave;
      const ways = (this.ways = this.is.ways(solids)), y = (this.hall.visitors?.floor ?? 0) + 1.7;
      nave.invite((x, z) => { const p = new THREE.Vector3(x, y, z); return ways.free(p, p) === true; });
      this.state = 'warming';
    } catch (e) {
      console.error(`the inside of ${this.hall.title} did not arrive`, e);
      nave.dispose();
      // another try in a while, if somebody is still there
      setTimeout(() => { if (run === this.run && this.state === 'coming') this.state = 'out'; }, 15000);
    }
  }
  forget(): void {
    this.run++;
    this.nave?.dispose();
    this.nave = this.ways = null;
    this.aisle = null;
    this.state = 'out';
    this.open = this.within = 0;
    this.exposure = 1;
    this.is.doors.set(0);
  }

  /** `eye`: null on the map */
  update(eye: THREE.Vector3 | null, moment: Moment, dt: number): void {
    this.is.doors.lit(moment.night);
    const p = eye && this.local(eye.x, eye.y, eye.z);
    const far = p ? this.is.far(p) : Infinity;
    if (this.state === 'out') {
      if (far < this.is.fetch) void this.fetch();
      return;
    }
    if (far > this.is.forget) return this.forget();
    if (this.state === 'warming' && this.nave!.warm(6)) this.state = 'ready';
    if (!this.ready || !p) return;
    const inside = this.inRoom(p);
    const g = this.before(eye), [mid, near] = this.is.gate.near;
    const want = inside || Math.hypot(g.x - mid, g.z) < near ? 1 : 0;
    const was = this.open;
    this.open = THREE.MathUtils.clamp(this.open + (Math.sign(want - this.open) * dt) / SWING, 0, 1);
    if (this.open !== was) this.is.doors.set(this.open);
    // eyes take a moment to get used to the dark, less to the light
    this.within += ((inside ? 1 : 0) - this.within) * (1 - Math.exp(-dt * 7));
    if (this.within < 0.002) this.within = 0;
    const lamps = this.is.lamps(moment), dark = this.is.dark(moment, lamps);
    const aim = inside ? dark : 1;
    this.exposure = Math.exp(THREE.MathUtils.lerp(Math.log(this.exposure), Math.log(aim), 1 - Math.exp(-dt * (inside ? 1.7 : 3.4))));
    if (!inside && this.exposure < 1.004) this.exposure = 1;
    const n = this.nave!;
    n.setMoment(moment, lamps);
    n.stroll(dt, p);
    n.exposure = this.exposure;
    // At a held-open door the dark backing used during streaming can
    // no longer hide the switch behind the moving leaves. Admit the hall
    // over the same 1.15 seconds, without boosting it from the square.
    n.uniforms.uGain.value = this.is.doors.heldOpen
      ? THREE.MathUtils.smoothstep(this.open, 0, 1)
      : 1 + 1.6 * Math.max(0, 1 - (this.exposure - 1) / (dark - 1 + 1e-3));
  }

  /** draws the hall with fewer pixels, for slow devices; false if they are few already */
  coarser(): boolean {
    if (!this.nave || this.thrift < 0.55) return false;
    this.thrift *= 0.8;
    return true;
  }
  private inRoom(p: THREE.Vector3): boolean {
    return !!this.ways?.covers(p);
  }
  away(eye: THREE.Vector3): number {
    return this.is.far(this.local(eye.x, eye.y, eye.z));
  }
  /** Whether `(x, z)` lies inside this hall's approximate footprint (available before assets load). */
  covers(x: number, z: number): boolean {
    const p = this.local(x, 0, z);
    return this.is.covers(p.x, p.z);
  }
  /** Starts fetching, warming, and view-prefetching the hall early when a walking link starts inside it. */
  prefetch(x: number, z: number, camera?: THREE.PerspectiveCamera): boolean {
    if (!this.covers(x, z)) return false;
    if (this.state === 'out') void this.fetch();
    else if (this.state === 'warming' && this.nave!.warm(6)) this.state = 'ready';
    if (this.state === 'ready' && camera) this.warmView(camera);
    return true;
  }
  /** whether one stands in it */
  holds(eye: THREE.Vector3): boolean {
    return this.ready && this.inRoom(this.local(eye.x, eye.y, eye.z));
  }
  private syncFine(): number {
    const { w, h } = this.grid(), W = w || window.innerWidth * window.devicePixelRatio, H = h || window.innerHeight * window.devicePixelRatio;
    if (this.nave) {
      const fine = Math.min(1, Math.sqrt(MOST / Math.max(1, W * H))) * this.thrift;
      if (Math.abs(this.nave.fine - fine) > 0.02) this.nave.fine = fine;
    }
    return H;
  }
  /** Aggressively fetches and uploads in-frustum fine pages (e.g. the pulpit) behind the loading veil. */
  warmView(camera: THREE.PerspectiveCamera): void {
    if (!this.nave || !this.ready) return;
    camera.updateMatrixWorld();
    const h = this.syncFine();
    this.nave.warmView(16, camera, h);
  }
  /** True when standing inside and every in-frustum interior page within 80 m is resident at fine detail. */
  nearReady(camera: THREE.PerspectiveCamera): boolean {
    camera.updateMatrixWorld();
    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld);
    if (!this.holds(eye) || !this.nave) return false;
    const h = this.syncFine();
    return this.nave.nearMissing(camera, h, 80, 0.9, true) === 0;
  }
  /** may somebody who stands at `from` walk here? null: the city knows */
  free(x: number, z: number, from: THREE.Vector3): boolean | null {
    if (!this.ways || this.open < 0.6) return null;
    const to = this.local(x, from.y, z), start = this.local(from.x, from.y, from.z);
    if (this.aisle) {
      // Only permit steps towards clear floor and only until we reach it.
      if (this.ways.free(start, start) === true) this.aisle = null;
      else if (to.distanceToSquared(this.aisle) <= start.distanceToSquared(this.aisle)) return true;
    }
    return this.ways.free(to, start);
  }
  /** height of the floor for somebody at height y, or null outside */
  floor(x: number, y: number, z: number): number | null {
    if (!this.ready) return null;
    const p = this.local(x, y, z);
    return this.ways!.under(p) ? this.ways!.floor(p) + this.place.elements[13] : null;
  }

  /** the part of the picture, in pixels, that the doorway takes up; null if it is not in view or shut */
  doorway(camera: THREE.PerspectiveCamera, w: number, h: number): THREE.Vector4 | null {
    if (!this.ready || this.open === 0) return null;
    const { gate } = this.is, eye = this.before(camera.position);
    if (gate.blind && eye.x > 0 && gate.blind(this.local(camera.position.x, camera.position.y, camera.position.z))) return null;
    if (Math.abs(eye.x) < 0.9 && Math.abs(eye.z) < gate.in[1] + 0.28 && eye.y < gate.top + 1.5) return new THREE.Vector4(0, 0, w, h);
    const m = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(this.gate);
    const lo = [1, 1], hi = [-1, -1];
    const p = new THREE.Vector4();
    let front = 0;
    // from inside the opening is as wide as its splay lets one see
    const [x, half] = eye.x > 0 ? gate.in : gate.out, foot = gate.gap[2];
    for (const d of [-half, half]) for (const y of [foot - 0.14, gate.top + 0.1]) {
      p.set(x, y, d, 1).applyMatrix4(m);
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
    const eye = this.before(from), [door, half] = this.is.gate.view;
    const deep = eye.x - slack - door;
    const p = new THREE.Vector3();
    return (x, z, r) => {
      p.set(x, 0, z).applyMatrix4(this.toGate);
      const out = door - p.x;
      if (out < -r) return false;
      if (deep < 0.5) return true;
      const [a, b] = [-1, 1].map((s) => s * half + ((s * half - eye.z + s * slack) / deep) * Math.max(0, out + r));
      const d = p.z;
      return d > a - r && d < b + r;
    };
  }
  /** metres straight ahead to the nearest part of the doorway; whatever the city has before it belongs to walls one is within */
  reach(camera: THREE.PerspectiveCamera): number {
    const m = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, this.gate);
    let least = Infinity;
    const { x, half } = this.gap(camera);
    for (const d of [-half, half]) for (const y of [this.is.gate.gap[2] - 0.14, this.is.gate.top]) least = Math.min(least, -new THREE.Vector3(x, y, d).applyMatrix4(m).z);
    return least;
  }
  /** Takes away what the city has drawn behind the open door, for the hall to stand there. */
  punch(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera): void {
    const { hole: [x, half, foot], top } = this.is.gate;
    this.put(this.hole, x, (top + foot) / 2, 2 * half, top - foot);
    for (const m of [this.mark, this.clean]) this.show(this.hole, m, target, camera);
  }
  /** the opening as seen from inside: it moves outward along the funnel of the wall before somebody who comes closer */
  private gap(camera: THREE.PerspectiveCamera): { x: number; half: number } {
    const { gap: [at, half], splay } = this.is.gate, x = Math.min(at, this.before(camera.position).x - 0.27);
    return { x, half: half + (at - x) * splay };
  }
  /** Takes away what the city has drawn on this side of the door, for the hall to stand there. */
  wipe(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera): void {
    const { x, half } = this.gap(camera), foot = this.is.gate.gap[2], high = this.is.gate.top - foot;
    this.put(this.frame, x, foot + high / 2, 2 * half, high);
    this.show(this.frame, this.stamp, target, camera);
    this.show(this.whole, this.rest, target, camera);
  }
  private put(m: THREE.Mesh, x: number, y: number, w: number, h: number): void {
    m.matrixWorld.copy(this.gate).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(x, y, 0)).multiply(new THREE.Matrix4().makeScale(w, h, 1));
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

/** All halls one can walk into. They lie so far apart that no two are there at once. */
export class Indoors {
  readonly halls: Interior[];
  /** the leaves of all their doors */
  readonly doors = { group: new THREE.Group() };

  constructor(renderer: THREE.WebGLRenderer, places: Place[], target: () => THREE.WebGLRenderTarget, grid: () => { w: number; h: number }) {
    this.halls = places.map((p) => new Interior(renderer, p, target, grid));
    this.doors.group.add(...places.map((p) => p.doors.group));
  }
  /** the one that is fetched or there */
  private get now(): Interior {
    return this.halls.find((h) => h.state !== 'out') ?? this.halls[0];
  }
  get ready(): boolean { return this.now.ready; }
  get exposure(): number { return this.now.exposure; }
  get within(): number { return this.now.within; }
  get stone(): THREE.Color { return this.now.stone; }
  update(eye: THREE.Vector3 | null, moment: Moment, dt: number): void {
    for (const h of this.halls) h.update(eye, moment, dt);
    // somebody who was set down elsewhere has left the one before
    const there = this.halls.filter((h) => h.state !== 'out');
    if (eye && there.length > 1) { const near = there.sort((a, b) => a.away(eye) - b.away(eye)); for (const h of near.slice(1)) h.forget(); }
  }
  coarser(): boolean { return this.now.coarser(); }
  /** the hall somebody stands in */
  title(eye: THREE.Vector3): string | null { return this.now.holds(eye) ? this.now.hall.title : null; }
  covers(x: number, z: number): boolean { return this.halls.some((h) => h.covers(x, z)); }
  prefetch(x: number, z: number, camera?: THREE.PerspectiveCamera): boolean { return this.halls.some((h) => h.prefetch(x, z, camera)); }
  holds(eye: THREE.Vector3): boolean { return this.now.holds(eye); }
  warmView(camera: THREE.PerspectiveCamera): void { this.now.warmView(camera); }
  nearReady(camera: THREE.PerspectiveCamera): boolean { return this.now.nearReady(camera); }
  free(x: number, z: number, from: THREE.Vector3): boolean | null { return this.now.free(x, z, from); }
  floor(x: number, y: number, z: number): number | null { return this.now.floor(x, y, z); }
  doorway(camera: THREE.PerspectiveCamera, w: number, h: number): THREE.Vector4 | null { return this.now.doorway(camera, w, h); }
  outlook(from: THREE.Vector3, slack: number): (x: number, z: number, r: number) => boolean { return this.now.outlook(from, slack); }
  reach(camera: THREE.PerspectiveCamera): number { return this.now.reach(camera); }
  punch(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera): void { this.now.punch(target, camera); }
  wipe(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera): void { this.now.wipe(target, camera); }
  render(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, door: THREE.Vector4 | null): void { this.now.render(target, camera, door); }
}
