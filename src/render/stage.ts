import { NEAR, beyondPlane, closeShape, cornerReach, streetFocal, inRegion, streetCone, streetObjects } from './streetView';
import { WaterView, waterSurface } from './waterView';
import { Mirror } from './mirror';
import * as THREE from 'three';
import type { CameraState, IsometricCameraController } from '../camera';
import { coarseness, type Shaper } from './shapes';
import { MIDDLE, OUTLINE } from '../outline';
import { createDetail, createGrove, distant, FAR_ZOOM, type Area, type DetailView } from './detail';
import { depthFor, patch, type Cutaway } from '../geometry/cutaway';
import { blank, Layer, newWarp, ranging, type Rect, setLayer, shifted, underlay, warpTo } from './layer';
import { heaven } from './heaven';
import { Cumulus, veil } from './cumulus';
import { costOf, cutUp } from './slices';
import type { Facade } from './facade';
import { groundHeight } from '../geometry/terrain';
import type { Horizon } from './horizon';
import type { Indoors } from './indoors';
import { dropHandfuls, handful, sweepHandfuls } from './handful';
import { partOf } from './nave';
import type { Picture } from './pictures';
import type { Welded } from './weld';
import { breath } from './breath';
import { StreetTiles } from './streetTiles';
import { Courier } from './courier';
import { depthOnlyTarget } from './depthTarget';
import { compiled, request, requestBothSides, unify } from './programs';
import { streetMineralMaterials } from './samples';
import { G } from './shading';
import type { Grid } from '../postprocess/pipeline';
import { isRoom, RoomView } from './rooms';
import { only } from './meter';
import type { Runs } from './runs';
import { realLooks } from '../geometry/life/bodyMesh';
import { drawRiders, dropRiders, riders } from '../geometry/life/riders';
import { shopFolk } from '../geometry/shopFolk';
import { Sieve } from './sieve';
import { closestXZDist, hasNearbyDetail, hasNearbyEvent, hasNearbyShadowEvent, isMapRefreshDue, meshWorldBox, planStillUpdate, projectBoxToShadow, rectsOverlap, type DetailEvent, type ShadowRect, type ShapeEvent } from './shadowPlan';

/**
 * Draws the city in two parts. What stands still is painted into a picture larger than the screen, a slice per frame, whenever the
 * view or the light has changed; every frame lays the last finished picture under the people, vehicles, trees and flags.
 * The work per frame therefore hardly depends on the size of the city, and adapts to what the device manages.
 */

/** Something that moves only seen from close by: `userData.moves` is the zoom from which it is drawn live, 0 = always. */
const isLive = (o: THREE.Object3D, zoom: number) => o.userData.moves !== undefined && zoom >= o.userData.moves;

export interface StageParts {
  /** never move */
  still: THREE.Object3D[];
  /** instances that sway on the spot */
  grove: THREE.Object3D;
  /** drawn live in every frame */
  moving: THREE.Object3D[];
  /** static city beyond the map edge: drawn on foot with spatial/horizon culling and static shadows only */
  beyond?: THREE.Group;
}

export interface StageLights {
  sun: THREE.DirectionalLight;
  sky: THREE.HemisphereLight;
  fill: THREE.DirectionalLight;
  /** towards the sun or moon */
  direction: THREE.Vector3;
  /** Sun before the shadow camera clamps its elevation. */
  solar: THREE.Vector3;
}

interface Sun {
  light: THREE.DirectionalLight;
  /** what its shadow map shows: a disc on the ground, and the state of the shapes */
  x: number;
  z: number;
  r: number;
  state: string;
  /** shapes and light it was cast with, as far as they matter from afar */
  cast: string;
  /** latest shape-event sequence incorporated into this shadow map */
  seq: number;
  /** when that was, on foot */
  at?: number;
}

interface Job {
  layer: Layer;
  view: CameraState;
  sun: Sun;
  /** yields what each slice has cost, `SHOW` when the picture can be used */
  steps: Generator<number, void>;
  state: string;
  /** parts of the city it shows */
  joined: number;
  frames: number;
}
const SHOW = -1;
/** frames without anything to paint after which memory is given back */
const IDLE = 300;

/** triangles, or what costs as much, painted in one frame at most, however fast the device seems */
const MOST = 3e6;
/** CSS pixels around the screen */
const MARGIN = 112;
/** half width of the area the shadows of the whole map need; they are cast from so far away, others from 620 m */
const WHOLE = MIDDLE.r, HIGH = MIDDLE.r + 100;
/** the whole map as seen by a camera, in metres along its right and its up; heights from the lowest ground to the top of the houses */
function extent(c: THREE.Camera, about: THREE.Vector3, tallest: number): { l: number; r: number; b: number; t: number } {
  const e = c.matrixWorld.elements, out = { l: Infinity, r: -Infinity, b: Infinity, t: -Infinity };
  for (const [x, z] of OUTLINE)
    for (const y of [-35, tallest]) {
      const [dx, dy, dz] = [x - about.x, y - about.y, z - about.z], u = dx * e[0] + dy * e[1] + dz * e[2], v = dx * e[4] + dy * e[5] + dz * e[6];
      Object.assign(out, { l: Math.min(out.l, u), r: Math.max(out.r, u), b: Math.min(out.b, v), t: Math.max(out.t, v) });
    }
  return out;
}
/** Height under which no ground lies in view: the relief falls 35 m across the city. */
const lowest = ({ target, zoom }: Pick<CameraState, 'target' | 'zoom'>) => target.y - Math.min(30, 60 / zoom);

/** CSS pixels that are painted around the view before a picture is shown */
const RIM = 20;
/** Half width of the shadows around somebody on foot. */
const SHADED = 150;
/** metres round the walker, who goes 32 before the still shadows are cast again, where those of trees move */
const SWAYING = 56;
/** the only thing higher than 85 m */
const DOM = { x: 205, z: -285 };
const ALL: Area = () => true;

export class Stage {
  private readonly tiles = new StreetTiles(NEAR);
  private readonly detail;
  private readonly grove;
  /** two take turns close up, so that one can be redrawn while the other is in use; the third covers the whole map */
  private readonly suns: Sun[];
  private stillSpare: Sun | null = null;
  private stillSpareIdle = 0;
  private roomsIdleAt = 0;
  private stillJob: { sun: Sun; slices: Array<{ meshes: THREE.Mesh[]; cost: number }>; idx: number; state: string; cast: string; x: number; y: number; z: number; seen: DetailView; patch: ShadowRect | null; seq: number } | null = null;
  private readonly shade = new THREE.DirectionalLight();
  private front: Layer | null = null;
  private spare: Layer | null = null;
  /** the whole city, for what a quick movement uncovers */
  private wide: Layer | null = null;
  private wideSpare: Layer | null = null;
  private frontView: CameraState | null = null;
  private wideFor = '';
  private frontSun: Sun;
  private frontState = '';
  private job: Job | null = null;

  /** triangles this device paints in a millisecond */
  private speed = 30000;
  /** part of a frame's time that goes into the still picture */
  private share = 0.45;
  /** how often frames are late, while painting and otherwise */
  private readonly late = { painting: 0, resting: 0 };
  /** milliseconds between frames that paint nothing, and what they come to */
  private readonly gaps: number[] = [];
  private pace = 16.7;
  private painted = false;
  private rest = 0;
  private lasted = 0.05;

  private look = 0;
  private shape = 0;
  /** city-wide geometry changes that matter to the whole-city shadow map (not individual statues streaming in) */
  private majorShape = 0;
  /** city-wide shadow-casting geometry changes, with timestamps for quiet-period coalescing */
  private majorShadowShape = 0;
  private majorShadowAt = 0;
  private mapDirtySince = 0;
  /** bounded spatial log of shape arrivals for localized shadow patching and nearby culling */
  private shapeSeq = 0;
  private readonly shapeEvents: ShapeEvent[] = [];
  /** bounded spatial log of async detail arrivals (furnish/adopt/initial split) for nearby spot & room updates */
  private detailSeq = 0;
  private readonly detailEvents: DetailEvent[] = [];
  private readonly tmpMeshBox = new THREE.Box3();
  private readonly tmpMeshRect: ShadowRect = [0, 0, 0, 0];
  /** buildings that sink to show a street, seen only from close by */
  private cut = 0;
  /** parts of the city that have come since the start */
  private joined = 0;
  shown = 0;
  /** something else covers what the picture does not show yet: better shapes go before the picture of the whole city */
  covered = false;
  /** fine shapes that have come into view */
  private fine = 0;
  private readonly seen: number[] = [];

  private readonly slices = new THREE.Scene();
  private readonly live = new THREE.Scene();
  private readonly casting = new THREE.Scene();
  private readonly casters = new THREE.Group();
  private readonly cover = new THREE.Scene();
  private readonly coverCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly quad: THREE.Mesh;
  private readonly rooms: RoomView;
  private readonly under = underlay();
  private readonly shift = shifted();
  private readonly sky = blank();
  private readonly ranging = [ranging(true), ranging(false)];
  private readonly warps = [newWarp(), newWarp()];
  private readonly heldFog = new THREE.FogExp2(0xffffff, 0);
  private readonly held = new Map<{ value: unknown }, unknown>();
  private readonly heldLights: { sky: THREE.HemisphereLight; fill: THREE.DirectionalLight; sunColor: THREE.Color; sunPower: number; back: THREE.Color };
  private frame = 0;

  constructor(
    private readonly renderer: THREE.WebGLRenderer,
    private readonly scene: THREE.Scene,
    private readonly lights: StageLights,
    private readonly parts: StageParts,
    private readonly controller: IsometricCameraController,
    private readonly grid: () => Grid,
    /** called before the still picture is painted for a view: things that follow the view but are not drawn live */
    /** `fine`: the cathedral is drawn by its finer shapes */
    private readonly settle: (view: CameraState, fine?: boolean) => void,
    private readonly cutaway: Pick<Cutaway, 'hold' | 'show'>,
    shaper: Shaper,
    private readonly courier: Courier
  ) {
    this.rooms = new RoomView(renderer);
    this.water.findPools(parts.moving);
    const small = Math.min(window.innerWidth, window.innerHeight) < 600;
    this.detail = createDetail(parts.still, coarseness(), shaper, root => this.tiles.changed(root), box => this.recordDetail(box));
    this.grove = createGrove(parts.grove);
    const size = small ? 2048 : 4096;
    const newSun = (light: THREE.DirectionalLight): Sun => {
      light.castShadow = true;
      light.shadow.mapSize.setScalar(size);
      light.shadow.camera.near = 50;
      light.shadow.camera.far = 1400;
      return { light, x: 0, z: 0, r: 0, state: '', cast: '', seq: 0 };
    };
    this.suns = [newSun(lights.sun), newSun(new THREE.DirectionalLight()), newSun(new THREE.DirectionalLight())];
    this.frontSun = this.suns[0];
    // the map has grown, the shadows on it stay as sharp
    if (!small && renderer.capabilities.maxTextureSize >= 8192) this.suns[2].light.shadow.mapSize.setScalar(Math.min(6144, Math.round((size * WHOLE) / 690 / 512) * 512));
    newSun(this.shade);
    this.shade.shadow.mapSize.setScalar(small ? 1024 : 2048);
    this.heldLights = { sky: lights.sky.clone(), fill: lights.fill.clone(), sunColor: new THREE.Color(), sunPower: 1, back: new THREE.Color() };
    this.slices.matrixWorldAutoUpdate = false;
    this.slices.fog = this.heldFog;
    this.casting.children = [lights.sun, lights.sky, lights.fill];
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.under);
    this.quad.frustumCulled = false;
    this.cover.add(this.quad);
  }

  /** asks for the shader programs that put its pictures together */
  prepare(target: THREE.WebGLRenderTarget): void {
    for (const mat of [this.under, this.shift, this.sky, ...this.ranging]) {
      this.quad.material = mat;
      request(this.renderer, this.cover, this.coverCamera, target);
    }
  }

  /** Records a spatial geometry event for quiet-period coalescing and localized shadow patching. */
  private recordShape(box: THREE.Box3 | null, shadowBox: THREE.Box3 | null, removes: boolean, farVisible: boolean, city: boolean): void {
    const now = performance.now();
    this.shapeEvents.push({ seq: ++this.shapeSeq, at: now, box, shadowBox, removes, farVisible });
    if (city && (shadowBox === null || !shadowBox.isEmpty())) {
      this.majorShadowShape++;
      this.majorShadowAt = now;
      if (!this.mapDirtySince) this.mapDirtySince = now;
    }
    if (this.shapeEvents.length > 512) this.compactShapeEvents();
  }

  private compactShapeEvents(consumedSeq = 0): void {
    const events = this.shapeEvents;
    if (consumedSeq > 0) {
      let drop = 0;
      while (drop < events.length && events[drop].seq <= consumedSeq) drop++;
      if (drop > 0) events.splice(0, drop);
    }
    if (events.length > 512) {
      const cut = events.length - 128;
      const last = events[cut - 1];
      events.splice(0, cut, { seq: last.seq, at: last.at, box: null, shadowBox: null, removes: true, farVisible: true });
    }
  }

  private recordDetail(box: THREE.Box3 | null): void {
    this.detailEvents.push({ seq: ++this.detailSeq, box });
    if (this.detailEvents.length > 512) this.compactDetailEvents();
  }

  private compactDetailEvents(consumedSeq = 0): void {
    const events = this.detailEvents;
    if (consumedSeq > 0) {
      let drop = 0;
      while (drop < events.length && events[drop].seq <= consumedSeq) drop++;
      if (drop > 0) events.splice(0, drop);
    }
    if (events.length > 512) {
      const cut = events.length - 128;
      const last = events[cut - 1];
      events.splice(0, cut, { seq: last.seq, box: null });
    }
  }

  private boundsOfMeshes(meshes: readonly THREE.Mesh[], instead?: THREE.Mesh): { box: THREE.Box3 | null; shadowBox: THREE.Box3 | null; farVisible: boolean } {
    const allBox = new THREE.Box3(), shadowBox = new THREE.Box3();
    let allUnknown = false, shadowUnknown = false, farVisible = false;
    const tmp = this.tmpMeshBox;
    const lit = (q: THREE.Material) => !!(q as THREE.MeshStandardMaterial).emissive?.getHex() || q.blending !== THREE.NormalBlending || !(q as THREE.MeshStandardMaterial).isMeshStandardMaterial;
    const glows = (m: THREE.Mesh) => Array.isArray(m.material) ? m.material.some(lit) : lit(m.material);
    for (let i = 0; i < meshes.length; i++) {
      const m = meshes[i];
      const res = meshWorldBox(m, tmp);
      if (res === 'unknown') {
        allUnknown = true;
        if (m.castShadow) shadowUnknown = true;
      } else if (res === 'ok') {
        allBox.union(tmp);
        if (tmp.max.y > 95) farVisible = true;
        if ((m as THREE.InstancedMesh).isInstancedMesh && glows(m)) farVisible = true;
        if (m.castShadow) shadowBox.union(tmp);
      }
    }
    if (instead) {
      const res = meshWorldBox(instead, tmp);
      if (res === 'unknown') {
        allUnknown = shadowUnknown = true;
      } else if (res === 'ok') {
        allBox.union(tmp);
        shadowBox.union(tmp);
        if (tmp.max.y > 95) farVisible = true;
      }
    }
    return { box: allUnknown ? null : allBox, shadowBox: shadowUnknown ? null : shadowBox, farVisible };
  }

  /** Something still has changed: only how it is lit, its shape and shadow as well, or just the buildings that sink. `city`: affects the whole-city shadow map. */
  touch(what: 'look' | 'shape' | 'cut', city = false): void {
    this[what]++;
    if (what === 'shape') {
      if (city) this.majorShape++;
      this.recordShape(null, null, true, true, city);
    }
  }

  /** Statues or Christmas huts have arrived; `seen`: they matter to the picture. */
  welcome(far: THREE.Mesh[], seen = true): void {
    let bounds: { box: THREE.Box3 | null; shadowBox: THREE.Box3 | null; farVisible: boolean } | null = null;
    if (seen) {
      for (let i = 0; i < far.length; i++) far[i].updateWorldMatrix(true, false);
      bounds = this.boundsOfMeshes(far);
    }
    this.detail.adopt(far);
    if (bounds) {
      this.shape++;
      this.recordShape(bounds.box, bounds.shadowBox, false, bounds.farVisible, false);
    }
  }

  /** Statues out of view are let go. */
  release(gone: THREE.Mesh[]): void {
    this.detail.release(gone);
  }

  /** Another part of the city, already in place among what stands still; `instead` goes. Its number: it is to be seen once `shown` has come that far. */
  join(part: THREE.Object3D, instead?: THREE.Mesh): number {
    // Capture un-bundled InstancedMesh bounds before detail.take() -> Swarm.bundle()
    // replaces their instanceMatrix with a zeroed InstancedInterleavedBuffer.
    const preInst: THREE.Mesh[] = [];
    part.traverse((o) => {
      const m = o as THREE.InstancedMesh;
      if (m.isInstancedMesh && !m.userData.copies && !m.userData.shape) preInst.push(m);
    });
    const pre = preInst.length ? this.boundsOfMeshes(preInst) : null;
    this.detail.take(part);
    this.tiles.add(part);
    const list: THREE.Mesh[] = [];
    part.traverse((o) => (o as THREE.Mesh).isMesh && list.push(o as THREE.Mesh));
    const post = this.boundsOfMeshes(list, instead);
    const merge = (a: THREE.Box3 | null, b: THREE.Box3 | null) => {
      if (a === null || b === null) return null;
      if (a.isEmpty()) return b;
      if (b.isEmpty()) return a;
      return a.clone().union(b);
    };
    const b = pre ? merge(pre.box, post.box) : post.box;
    const shadowBox = pre ? merge(pre.shadowBox, post.shadowBox) : post.shadowBox;
    const farVisible = (pre?.farVisible ?? false) || post.farVisible;
    void this.courier.send(list);
    if (instead) this.detail.discard(instead);
    this.shape++;
    this.majorShape++;
    this.recordShape(b, shadowBox, !!instead, farVisible, true);
    return ++this.joined;
  }

  /** What moves goes to the graphics card before the first frame needs it. */
  sendMoving(): void {
    const list: THREE.Mesh[] = [];
    for (const r of this.parts.moving) r.traverse((o) => (o as THREE.Mesh).isMesh && list.push(o as THREE.Mesh));
    void this.courier.send(list);
  }

  /** The fine shapes of a piece have come. `seen`: whether it is in view. */
  async furnish(batch: Array<{ piece: string; fine: Welded[]; seen: () => boolean }>): Promise<void> {
    await this.detail.furnish(batch, (meshes) => this.courier.send(meshes));
    if (batch.some((b) => b.seen())) this.fine++;
  }

  /** Things that stand still have got finer shapes, which cast much the same shadows. */
  refined(): void {
    this.fine++;
    this.onFoot.roomVer++;
    this.onFoot.key = this.onFoot.spotKey = '';
  }

  strip(piece: string): void {
    const { near, clear, spotNear } = this.onFoot;
    if (this.detail.strip(piece).some((m) => near.includes(m) || clear.includes(m) || spotNear.some((s) => s.m === m))) {
      this.onFoot.roomVer++;
      this.onFoot.key = this.onFoot.spotKey = '';
    }
  }

  /** A picture gets other pixels. `seen`: whether the view shows the difference. */
  async hang(picture: Picture, pixels: Uint8Array, small: boolean, seen: () => boolean): Promise<void> {
    await this.courier.hang(picture, pixels, small);
    if (seen()) this.fine++;
  }

  /** width in metres of a pixel of the still picture */
  dot(zoom: number): number {
    const { h, samples } = this.grid();
    return 660 / (h * samples * zoom);
  }

  private state(far: boolean): string {
    return `${this.look}|${this.shape}|${far ? '' : `${this.cut} ${this.fine}`}`;
  }

  /** the trees have changed */
  regrow(): void {
    this.grove.repack();
    this.touch('shape', true);
  }

  /** Leaves only the coarse shapes visible, of the whole city. */
  coarsen(): void {
    this.detail.select({ zoom: 1, sharpness: 3, key: 'above', inside: ALL, massesOnly: true });
  }

  /** Resolves when all shapes are there to be painted. */
  get ready(): Promise<unknown> {
    return Promise.all([this.detail.ready, this.courier.idle]);
  }

  /** Paints what stands so far, for nobody to see: programs and pictures are then in place when the rest has come. */
  async rehearse(target: THREE.WebGLRenderTarget): Promise<void> {
    this.noticeLight();
    this.plan();
    await this.workOff();
    this.warm();
    this.draw(target, this.controller.camera);
    this.renderer.setRenderTarget(null);
    this.frontView = null;
  }

  /** Paints what is in view; the whole city comes with the first frames. */
  async finish(): Promise<void> {
    this.noticeLight();
    this.plan();
    await this.time();
    await this.workOff();
    this.courier.live = true;
  }

  /** In portions: drivers take a busy graphics card for hung when it gets everything at once. */
  private async workOff(): Promise<void> {
    while (this.job) {
      this.portion(12);
      await breath();
    }
  }
  private portion(ms = Infinity): void {
    this.work(1.5e6, ms);
    this.renderer.getContext().flush();
  }

  /** Measures how fast the device paints, on a part of the first picture; before, it was still busy loading the shapes. */
  private async time(): Promise<void> {
    const { renderer } = this;
    const gl = renderer.getContext();
    // the only wait for the graphics card that all browsers keep to
    const wait = () => {
      renderer.setRenderTarget(null);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    };
    // it needs a moment to get up to speed
    this.work(1.5e6, 50);
    // what else is on its way there does not count
    await this.courier.idle;
    wait();
    const t0 = performance.now();
    const painted = this.job ? this.work(MOST, 100) : 0;
    wait();
    if (painted) this.speed = THREE.MathUtils.clamp(painted / Math.max(1, performance.now() - t0), 8000, 400000);
  }

  /** Has the driver ready for what the first view does not need, so that no movement waits for it. */
  private warm(): void {
    const { renderer, slices, lights, front } = this;
    renderer.setRenderTarget(front!.target);
    slices.children = [this.frontSun.light, lights.sky, lights.fill, ...this.parts.still];
    renderer.compile(slices, front!.camera);
    slices.children = [];
    const tiny = new Layer(1, 1, renderer.extensions.has('EXT_color_buffer_float'));
    setLayer(this.shift, 0, front, this.warps[0]);
    this.stamp(this.shift, tiny.target);
    tiny.dispose();
    renderer.setRenderTarget(null);
  }

  /** One frame's share of the painting; `gap`: milliseconds since the last frame */
  advance(gap: number): void {
    this.frame++;
    this.noticeLight();
    this.measure(gap);
    this.painted = false;
    // the first frames show how quickly they follow each other
    if (this.frame < 24) return;
    if (this.job && this.lost()) this.job = null;
    if (!this.job) this.detail.sweep();
    if (!this.job) this.plan();
    if (this.job) {
      this.rest = 0;
      this.job.frames++;
      this.painted = true;
      // on a busy computer frames are late whatever is painted: a picture that takes long gets more and more of the time
      const { frames, layer } = this.job;
      if (layer.draft) this.work(MOST, 40);
      else this.work(Math.min(MOST, this.speed * this.share * this.pace * Math.min(6, 1 + frames / 12)), this.pace * 0.35 * Math.min(3, 1 + frames / 24));
    } else if (++this.rest === IDLE) {
      // nobody moves: spare map pictures are made anew when needed
      if (this.spare) {
        this.spare.dispose();
        this.spare = null;
      }
      if (this.wideSpare) {
        this.wideSpare.dispose();
        this.wideSpare = null;
      }
    }
  }

  /** Is the device keeping up? */
  private measure(gap: number): void {
    const { gaps, late } = this;
    // frames are late as well when much has been sent to the graphics card
    if (performance.now() - this.courier.at < 150) return;
    // frames are also late for reasons of the browser or other programs; only what painting adds to that counts
    const when = this.painted ? 'painting' : 'resting';
    late[when] += (Number(gap > this.pace * 1.6) - late[when]) * 0.04;
    if (this.painted) {
      this.share = THREE.MathUtils.clamp(this.share * (late.painting > late.resting + 0.15 ? 0.96 : 1.02), 0.15, 3);
      return;
    }
    gaps.push(gap);
    if (gaps.length < 20) return;
    gaps.sort((a, b) => a - b);
    this.pace = THREE.MathUtils.clamp(gaps[8], 4, 34);
    gaps.length = 0;
  }

  /** the light changes with the clock, the weather and the lamps */
  private noticeLight(): void {
    const { sky, fill, sun, direction } = this.lights;
    // What moves by itself is no change of light: it would have the map and the rooms behind the shop windows painted anew every frame.
    let i = 0, changed = false;
    const see = (v: number) => {
      if (!(Math.abs(v - this.seen[i]) < 0.004)) {
        this.seen[i] = v;
        changed = true;
      }
      i++;
    };
    const seeColor = (c: THREE.Color) => { see(c.r); see(c.g); see(c.b); };
    for (const u of this.steadyUniforms) {
      const value = u.value;
      if (typeof value === 'number') see(value);
      else if ((value as THREE.Color)?.isColor) seeColor(value as THREE.Color);
    }
    for (const v of [G.gSolar.value, G.gWindowUse.value, G.gDome.value]) {
      see(v.x); see(v.y); see(v.z); see(v.w);
    }
    seeColor(sky.color);
    seeColor(sky.groundColor);
    seeColor(sun.color);
    see(sky.intensity); see(fill.intensity); see(sun.intensity);
    see(direction.x); see(direction.y); see(direction.z);
    if (changed) this.look++;
  }

  private size(): [number, number] {
    const { w, h, samples } = this.grid();
    return [(w + 2 * this.margin) * samples, (h + 2 * this.margin) * samples];
  }

  /** around the screen, in pixels of the picture on it */
  private get margin(): number {
    return Math.round(MARGIN * this.grid().ratio);
  }

  private fresh(old: Layer | null, w: number, h: number): Layer {
    if (old?.w === w && old.h === h) return old;
    old?.dispose();
    return new Layer(w, h, this.renderer.extensions.has('EXT_color_buffer_float'));
  }

  /** how far the middle of the view is from the middle of a picture, as a share of the margin */
  private drift(camera: THREE.OrthographicCamera, layer: Layer): number {
    const c = new THREE.Vector3(0, 0, 0).unproject(camera).project(layer.camera);
    const { samples } = this.grid();
    return Math.max(Math.abs(c.x) * layer.w, Math.abs(c.y) * layer.h) / 2 / (this.margin * samples);
  }

  /** the picture being painted will not show what the view has turned to */
  private lost(): boolean {
    const { layer, frames } = this.job!;
    if (layer === this.wideSpare) {
      // parts keep coming at the start: the first one would never get done
      const why = this.stale(this.foreseen(0));
      return !!why && !(why === 'dated' && !this.wide);
    }
    // only the margin is missing
    if (layer === this.front) return !!this.stale(this.foreseen(0));
    const { view, layer: { draft } } = this.job!, now = this.controller.state;
    // a flight has left it behind
    if (!draft && (now.zoom > view.zoom * 2.5 || Math.hypot(now.target.x - view.target.x, now.target.z - view.target.z) > 400 / Math.min(now.zoom, view.zoom))) return true;
    return frames > 4 && this.drift(this.controller.camera, layer) > 1.6 && view.zoom === now.zoom;
  }

  private readonly next = new THREE.OrthographicCamera();
  private foreseen(margin: number, camera = this.next): CameraState {
    return this.controller.foresee(camera, Math.min(0.25, this.lasted), margin);
  }

  /** `dated`: only the shapes or the light have changed */
  private stale(view: CameraState): 'moved' | 'other' | 'dated' | '' {
    const { front, frontView: v } = this;
    const [w, h] = this.size();
    if (!front || !v || front.draft || front.w !== w || front.h !== h) return 'other';
    if (v.zoom !== view.zoom || v.azimuth !== view.azimuth || v.elevation !== view.elevation) return 'other';
    if (this.frontState !== this.state(front.far)) return this.drift(this.next, front) > 0.4 ? 'other' : 'dated';
    return this.drift(this.next, front) > (front.painted!.w === w && front.painted!.h === h ? 0.4 : RIM / 2 / MARGIN) ? 'moved' : '';
  }

  /** decides what to paint next */
  private plan(): void {
    const view = this.foreseen(0);
    const why = this.stale(view);
    // without a picture of the whole city any quick movement would show bare ground: that one goes before better shapes
    if (why && !(why === 'dated' && !this.wide && !this.covered)) return this.start(why === 'moved');
    // otherwise once everything is quiet
    const key = this.wideKey(view);
    if (!this.front || (this.wide && this.rest < 12) || key === this.wideFor) return;
    const { samples } = this.grid();
    const [w, h] = [Math.min(1900, this.grid().w * samples * 2), Math.min(1400, this.grid().h * samples)];
    const layer = (this.wideSpare = this.fresh(this.wideSpare, w, h));
    const c = layer.camera;
    const middle: CameraState = { ...view, target: new THREE.Vector3(MIDDLE.x, view.target.y, MIDDLE.z), zoom: 1 };
    c.copy(this.next);
    c.view = null;
    const all = extent(c, middle.target, 60);
    middle.target.x += (c.matrixWorld.elements[0] * (all.l + all.r)) / 2;
    middle.target.z += (c.matrixWorld.elements[2] * (all.l + all.r)) / 2;
    const tall = 2 * Math.max(all.t, -all.b);
    const perPixel = Math.max((all.r - all.l + 40) / w, (tall + 40) / h);
    [c.left, c.right, c.top, c.bottom, c.zoom] = [(-w * perPixel) / 2, (w * perPixel) / 2, (h * perPixel) / 2, (-h * perPixel) / 2, 1];
    c.position.set(0, 0, 720).applyQuaternion(c.quaternion).add(middle.target);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    this.begin(layer, middle, 1 / perPixel, null, true);
  }

  private readonly wideKey = ({ azimuth, elevation }: CameraState) => `${azimuth}|${elevation}|${this.look}|${this.joined}`;

  private start(slide: boolean): void {
    const [w, h] = this.size();
    const layer = (this.spare = this.fresh(this.spare, w, h));
    const view = this.foreseen(this.margin, layer.camera);
    layer.draft = !slide && this.blurred(view);
    this.begin(layer, view, this.sharpness(view.zoom), slide ? this.front : null, false);
  }
  /** After a long flight all there is to show would be magnified beyond recognition, and after a walk there is nothing. */
  private blurred(view: CameraState): boolean {
    const { front, frontView, wide } = this;
    if (this.frontState === 'walked') return true;
    if (!front || !frontView) return false;
    const here = Math.hypot(view.target.x - frontView.target.x, view.target.z - frontView.target.z) < 200 / frontView.zoom;
    const has = here ? frontView.zoom : wide ? (330 * 2) / (wide.camera.top - wide.camera.bottom) : 0;
    return view.zoom > has * 2.5;
  }

  private get castNow(): string {
    return `${this.majorShadowShape} ${this.lights.direction.toArray().map((v) => v.toFixed(2))}`;
  }

  /** Pixels per metre that shapes are chosen for. */
  sharpness(zoom: number): number {
    const { h, samples, ratio } = this.grid();
    return ((h / ratio) * Math.min(1.4, samples * ratio) * zoom) / 660;
  }

  private begin(layer: Layer, view: CameraState, sharpness: number, slideFrom: Layer | null, wide: boolean): void {
    // hold everything as it is now
    const { sky, fill, sun } = this.lights;
    const { heldLights: hold } = this;
    hold.sky.copy(sky, false);
    hold.fill.position.copy(fill.position);
    hold.fill.color.copy(fill.color);
    hold.fill.intensity = fill.intensity;
    hold.sunColor.copy(sun.color);
    hold.sunPower = sun.intensity;
    hold.back.copy(this.scene.background as THREE.Color);
    hold.sky.updateMatrixWorld();
    hold.fill.updateMatrixWorld();
    this.cutaway.hold();
    for (const u of Object.values(G) as Array<{ value: unknown }>) {
      const v = u.value as { isColor?: boolean; isVector2?: boolean; isVector3?: boolean; clone: () => unknown };
      this.held.set(u, v && (v.isColor || v.isVector2 || v.isVector3) ? v.clone() : v);
    }
    this.held.set(G.gVeil, new THREE.Vector4(1, 0, 0, 0));
    this.held.set(G.gClouds, 0);
    this.held.set(G.gHaze, 0);
    this.held.set(G.gClose, THREE.MathUtils.smoothstep(view.zoom, 2.5, 6));

    // everything the picture can show lies in a disc on the ground
    layer.far = view.zoom < FAR_ZOOM;
    const mpp = (2 * layer.camera.top) / (layer.camera.zoom * (layer.camera.view ? this.grid().h : layer.h));
    const samples = layer.camera.view ? this.grid().samples : 1;
    const halfW = (layer.w / samples / 2) * mpp, halfH = (layer.h / samples / 2) * mpp / Math.max(0.3, Math.sin(view.elevation));
    const need = Math.hypot(halfW, halfH) + 25;
    const r = layer.far || need > 330 ? WHOLE : 35 * 2 ** (Math.ceil(Math.log2((need * 1.12) / 35) * 2) / 2);
    const whole = r === WHOLE;
    const state = `${this.shape}|${layer.far}|${whole && layer.far ? '' : `${this.cut} ${this.fine}`}|${this.lights.direction.toArray().map((v) => v.toFixed(3))}`;
    const { x, y, z } = view.target;
    const covers = (sun: Sun) => sun.state === state && sun.r === r && (whole || Math.hypot(x - sun.x, z - sun.z) + need <= r);
    const [a, b, map] = this.suns;
    const pair = this.frontSun === a ? [a, b] : [b, a];
    // a draft makes do with the shadows on the map of the whole city
    const own = whole || (layer.draft && map.state) ? map : (pair.find(covers) ?? pair[1]);
    const shadow = covers(own) || (own === map && !whole) ? null : { x, y, z, r, state };
    this.job = { layer, view, sun: own, frames: 0, joined: this.joined, state: wide ? this.wideKey(view) : this.state(layer.far), steps: this.paint(layer, view, sharpness, slideFrom, own, shadow, wide) };
  }

  private *paint(layer: Layer, view: CameraState, sharpness: number, slideFrom: Layer | null, sun: Sun, shadow: { x: number; y: number; z: number; r: number; state: string } | null, wide: boolean): Generator<number, void> {
    const { detail, grove, renderer } = this;
    this.settle(view);
    if (shadow) {
      this.aimSun(sun, shadow, Math.hypot(shadow.x - DOM.x, shadow.z - DOM.z) < shadow.r + 60 ? 145 : 85);
      const { x, z, r } = shadow;
      const seen: DetailView = { zoom: view.zoom, shade: true, sharpness, texels: texelsOf(sun), key: `shade ${x} ${z} ${r}`, inside: r === WHOLE ? ALL : (px, pz, pr) => Math.hypot(px - x, pz - z) < r * 1.42 + pr };
      detail.select(seen);
      grove.shades.select(seen);
      yield 40000;
      const list = this.gather(-1, null).filter((m) => m.castShadow);
      list.push(...(grove.shades.group.children as THREE.Mesh[]).filter((m) => m.visible));
      let first = true;
      for (const slice of cutUp(list)) {
        this.castShadows(sun.light, slice.meshes, first);
        first = false;
        yield slice.cost;
      }
      sun.state = shadow.state;
      // closer by some houses may lie flat
      sun.cast = layer.far ? this.castNow : '';
    }

    const { target } = layer;
    target.scissorTest = false;
    renderer.setRenderTarget(target);
    renderer.setClearColor(this.heldLights.back, 0);
    renderer.clear();
    const all: Rect = { x: 0, y: 0, w: layer.w, h: layer.h };
    const rim = Math.round((MARGIN - RIM) * this.grid().ratio) * this.grid().samples;
    const core: Rect = wide ? all : { x: rim, y: rim, w: layer.w - 2 * rim, h: layer.h - 2 * rim };
    layer.painted = null;
    let have: Rect | null = null;
    if (slideFrom) {
      const warp = warpTo(layer.camera, layer.w, layer.h, slideFrom, lowest(view), newWarp());
      have = overlap(all, { ...slideFrom.painted!, x: slideFrom.painted!.x - warp.x.z, y: slideFrom.painted!.y - warp.y.z });
      if (have) {
        setLayer(this.shift, 0, slideFrom, warp);
        this.stamp(this.shift, target);
      }
    }
    const loose = new Set(slideFrom?.loose);
    const clip = layer.camera.matrixWorldInverse.elements.map((v) => v.toFixed(2)).join();
    const fill = function* (this: Stage, region: Rect): Generator<number, void> {
      const seen: DetailView = { zoom: layer.draft ? Math.min(view.zoom, FAR_ZOOM * 0.99) : view.zoom, sharpness, key: `${layer.draft} ${region.x} ${region.y} ${region.w} ${region.h} ${clip} ${layer.camera.zoom}`, inside: areaOf(layer, region, view) };
      this.settle(view);
      detail.select(seen);
      const list = this.gather(view.zoom, loose).filter(inRegion(layer, region));
      yield 30000;
      const wash = (region.w * region.h) / 12;
      const clear = list.filter(isClear);
      const slices = cutUp(list.filter((m) => !isClear(m)));
      if (clear.length) slices.push({ meshes: clear, cost: costOf(clear) });
      for (const slice of slices) {
        target.scissor.set(region.x, region.y, region.w, region.h);
        target.scissorTest = true;
        this.drawSlice(layer, sun, slice.meshes);
        yield slice.cost + wash / slices.length;
      }
      target.scissor.set(region.x, region.y, region.w, region.h);
      target.scissorTest = true;
      this.sky.uniforms.uBack.value.copy(this.heldLights.back);
      this.stamp(this.sky, target);
    }.bind(this);
    // what the view needs, then the margin, first of all where the view is heading
    let done = have && overlap(core, have);
    for (const region of done ? around(core, done, have!) : [core]) yield* fill(region);
    layer.loose = [...loose];
    layer.painted = done = have && covering(have, core) ? have : core;
    yield SHOW;
    if (layer.draft) return;
    for (const region of around(all, done, have ?? core)) {
      yield* fill(region);
      layer.loose = [...loose];
      layer.painted = done = both(done, region);
    }
  }

  /** all still meshes that are shown; those that move at this zoom go to `loose` */
  private gather(zoom: number, loose: Set<THREE.Mesh> | null): THREE.Mesh[] {
    const out: THREE.Mesh[] = [];
    const walk = (o: THREE.Object3D) => {
      if (!o.visible) return;
      if ((o as THREE.Mesh).isMesh) {
        if (isLive(o, zoom)) return void loose?.add(o as THREE.Mesh);
        out.push(o as THREE.Mesh);
      }
      for (const c of o.children) walk(c);
    };
    for (const r of this.parts.still) walk(r);
    return out;
  }

  /** returns the triangles painted */
  private work(budget: number, ms: number): number {
    const t0 = performance.now();
    const job = this.job!;
    let spent = 0;
    this.enter(job);
    let done = false;
    while (spent < budget && performance.now() - t0 < ms) {
      const step = job.steps.next();
      if (step.done) {
        done = true;
        break;
      }
      if (step.value === SHOW) this.present(job);
      else spent += step.value;
    }
    this.leave();
    if (done) this.job = null;
    return spent;
  }

  private present(job: Job): void {
    if (job.layer === this.wideSpare) {
      this.wide?.dispose();
      [this.wide, this.wideSpare] = [job.layer, null];
      this.wideFor = job.state;
      return;
    }
    this.lasted = Math.min(0.3, (job.frames * this.pace) / 1000);
    [this.front, this.spare] = [job.layer, this.front];
    this.frontView = job.view;
    this.frontSun = job.sun;
    this.frontState = job.state;
    this.shown = job.joined;
  }

  private enter(job: Job): void {
    this.swap();
    this.cutaway.show(job.layer.far ? 'whole' : 'held');
    this.renderer.autoClear = false;
  }
  private leave(): void {
    this.swap();
    this.cutaway.show('live');
    this.renderer.setRenderTarget(null);
    this.renderer.autoClear = true;
  }
  private swap(): void {
    for (const [u, v] of this.held) {
      this.held.set(u, u.value);
      u.value = v;
    }
  }

  private drawSlice(layer: Layer, sun: Sun, meshes: THREE.Mesh[]): void {
    const { sky, fill, sunColor, sunPower } = this.heldLights;
    const { light } = sun;
    const [color, power] = [light.color.clone(), light.intensity];
    light.color.copy(sunColor);
    light.intensity = sunPower;
    this.slices.children = [light, sky, fill, ...meshes];
    this.renderer.setRenderTarget(layer.target);
    this.renderer.render(this.slices, layer.camera);
    this.slices.children = [];
    light.color.copy(color);
    light.intensity = power;
  }

  /** `first`: on an empty map */
  private castShadows(light: THREE.DirectionalLight, meshes: THREE.Object3D[], first: boolean, clipBox: [number, number, number, number] | null = null): void {
    const { renderer, casting, casters } = this, { shadow } = light;
    let map = this.maps.get(light);
    if (!map) {
      // three packs the depths into a picture of colours and sorts by others of 24 bits: here the 16 bits it sorts by are read as well, depth-only with no color attachment
      const { x, y } = shadow.mapSize;
      map = depthOnlyTarget(renderer, x, y, { type: THREE.UnsignedShortType, filter: THREE.NearestFilter });
      this.maps.set(light, map);
      shadow.camera.updateProjectionMatrix();
    }
    shadow.map = map;
    casters.children = meshes;
    // Three leaves out what faces the sun: of a house only its shady walls cast a shadow, and what lies closely behind such a wall, a ledge or a joint, gets
    // stripes of sun. Close by all sides are drawn; over the whole city a dot of the map is too wide for that, and every slope would shade itself.
    const close = shadow.camera.right - shadow.camera.left < WHOLE;
    // three draws shadows only while it draws a scene
    casting.onAfterRender = () => {
      const { clear, renderBufferDirect } = renderer;
      if (!first || clipBox) renderer.clear = () => {
        if (clipBox) {
          renderer.state.setScissorTest(true);
          renderer.state.scissor(this.shadowScissor.set(clipBox[0], clipBox[1], clipBox[2] - clipBox[0], clipBox[3] - clipBox[1]));
        }
        if (first) clear.call(renderer);
      };
      if (close) renderer.renderBufferDirect = (camera, scene, geometry, material, ...rest) => {
        if (material.side === THREE.BackSide) material.side = THREE.DoubleSide;
        renderBufferDirect(camera, scene, geometry, material, ...rest);
      };
      renderer.shadowMap.needsUpdate = true;
      (renderer.shadowMap as unknown as { render: (l: THREE.Light[], s: THREE.Object3D, c: THREE.Camera) => void }).render([light], casters as unknown as THREE.Scene, this.coverCamera);
      if (clipBox) renderer.state.setScissorTest(false);
      Object.assign(renderer, { clear, renderBufferDirect });
    };
    renderer.render(casting, this.coverCamera);
    casters.children = [];
    // what the materials ask for
    shadow.map = { texture: map.depthTexture } as unknown as THREE.WebGLRenderTarget;
  }
  private readonly maps = new Map<THREE.DirectionalLight, THREE.WebGLRenderTarget>();

  /** measures the depths of a picture anew once more of it is painted */
  private range(layer: Layer): void {
    if (layer.ranged === layer.painted) return;
    layer.ranged = layer.painted;
    layer.ranges.forEach((to, i) => {
      const mat = this.ranging[Math.min(i, 1)];
      mat.uniforms.uFrom.value = i ? layer.ranges[i - 1].texture : layer.target.depthTexture;
      mat.uniforms.uSun.value = layer.target.textures[2];
      this.stamp(mat, to);
    });
  }

  private stamp(mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget): void {
    this.quad.material = mat;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.cover, this.coverCamera);
  }

  private aimSun(sun: Sun, to: { x: number; y: number; z: number; r: number }, tall = 0): void {
    const { light } = sun;
    const { r } = to;
    [sun.x, sun.z, sun.r, sun.state, sun.cast] = [to.x, to.z, r, '', ''];
    light.target.position.set(r === WHOLE ? MIDDLE.x : to.x, r === WHOLE ? 0 : to.y, r === WHOLE ? MIDDLE.z : to.z);
    light.target.updateMatrixWorld();
    const whole = r === WHOLE, away = whole ? HIGH : 620;
    light.position.copy(light.target.position).addScaledVector(this.lights.direction, away);
    light.updateMatrixWorld();
    const c = light.shadow.camera;
    c.far = whole ? 2 * HIGH : 1400;
    c.left = c.bottom = -r;
    c.right = c.top = r;
    if (whole) {
      c.position.copy(light.position);
      c.lookAt(light.target.position);
      c.updateMatrixWorld();
      const e = extent(c, light.target.position, 145);
      [c.left, c.right, c.bottom, c.top] = [e.l - 8, e.r + 8, e.b - 8, e.t + 8];
    } else if (tall) {
      // under a low sun the ground lies flat in the map, and no more height than that of the houses is needed
      const { y } = this.lights.direction;
      const flat = r * y, up = Math.sqrt(1 - y * y);
      c.bottom = Math.max(-r, -flat - 12 * up);
      c.top = Math.min(r, flat + tall * up);
    }
    // Keep a stationary caster on the same texels when the walking map recentres.
    // Shift the projection, leaving the target shared by the static and moving passes.
    const walk = r === SHADED && !tall;
    const pitch = 2 * r / light.shadow.mapSize.x;
    if (walk) {
      c.position.copy(light.position);
      c.lookAt(light.target.position);
      c.updateMatrixWorld();
      const e = c.matrixWorldInverse.elements;
      const snap = (v: number) => v - Math.round(v / pitch) * pitch;
      c.left += snap(e[12]);
      c.right += snap(e[12]);
      c.bottom += snap(e[13]);
      c.top += snap(e[13]);
    }
    c.updateProjectionMatrix();
    // PCFSoft ignores radius. Pass metres per texel to the walking filter.
    light.shadow.radius = walk ? pitch : 1;
    light.shadow.bias = whole ? -0.02 / c.far : -0.00008;
    light.shadow.normalBias = whole ? 0.03 : 0.04 + r * 0.0004;
  }

  /** Where things may be in view or cast a shadow into it. */
  liveArea(tall = 40): Area {
    const { w, h } = this.grid();
    const { state } = this.controller;
    const halfH = 330 / state.zoom;
    const { x, y } = this.controller.offset;
    return groundArea(state, x, y, (halfH * w) / h, halfH, tall, this.lights.direction, 4);
  }

  // ---------- on foot ----------

  private readonly water = new WaterView();
  private readonly mirror = new Mirror();
  private readonly heaven = heaven();
  private clouds: Cumulus | null = null;
  private cloudsAt = 0;
  private readonly close = new THREE.PerspectiveCamera();
  private readonly beyond = new THREE.PerspectiveCamera();
  private readonly outlook = new THREE.PerspectiveCamera();
  private readonly onFoot = {
    key: '',
    spotKey: '',
    spotSeq: 0,
    spotVer: 0,
    roomSeq: 0,
    roomVer: 0,
    roomDirty: false,
    roomAt: 0,
    facadeSeq: 0,
    facadeVer: 0,
    detailSpotSeq: 0,
    detailRoomSeq: 0,
    detailSpotDirty: false,
    at: 0,
    through: ALL as Area,
    water: [] as THREE.Mesh[],
    spotNear: [] as Array<{ m: THREE.Mesh; cx: number; cz: number; dy: number; r: number; d: number; clear: boolean; hidden: number }>,
    spotFar: [] as Array<{ m: THREE.Mesh; cx: number; cz: number; dy: number; r: number; hidden: number }>,
    spotInst: [] as Array<{ m: THREE.InstancedMesh; clear: boolean; glow: boolean }>,
    near: [] as THREE.Mesh[],
    far: [] as THREE.Mesh[],
    small: [] as THREE.Mesh[],
    clear: [] as THREE.Mesh[],
  };

  /** what houses hide from the street; null: nothing */
  horizon: Horizon | null = null;
  /** the same as seen from where somebody walks now; null: from above, or out of a door */
  private behind: Horizon | null = null;

  /** Where people and vehicles show to somebody at `eye`; their shadows fall some metres further. */
  lifeArea(eye: THREE.Vector3, fx: number, fz: number): Area {
    const near = this.streetArea(eye, fx, fz), { behind } = this;
    if (!behind) return near;
    return (x, z, r) => near(x, z, r) && !behind.hides(x - r - 4, z - r - 4, x + r + 4, z + r + 4, groundHeight(x, z) + 7);
  }

  /** Everything within reach of somebody at `eye` who looks along (fx, fz): large things further away than small ones. */
  streetArea(eye: THREE.Vector3, fx: number, fz: number): Area {
    return (x, z, r) => {
      const dx = x - eye.x, dz = z - eye.z, d = Math.hypot(dx, dz);
      if (d - r < 14) return true;
      return d - r < 40 + 105 * r && dx * fx + dz * fz > 0.42 * d - r * 1.3;
    };
  }

  private mineralsPrepared = false;

  /** Precompiles walking-only G_MINERAL stone programs in parallel once the city is open, before someone goes on foot. */
  prepareMinerals(target: THREE.WebGLRenderTarget): void {
    if (this.mineralsPrepared) return;
    this.mineralsPrepared = true;
    const minerals = streetMineralMaterials();
    unify(minerals, patch, depthFor);
    request(this.renderer, this.scene, this.outlook, target, true, minerals);
  }

  /** Asks for the programs that nothing but a walk needs: without them the first step would take half a second. */
  async prepareStreet(target: THREE.WebGLRenderTarget): Promise<void> {
    const { renderer } = this;
    this.prepareMinerals(target);
    this.clouds ??= new Cumulus(renderer, './data/');
    this.quad.material = this.heaven;
    request(renderer, this.cover, this.coverCamera, target);
    const room = this.rooms.pass, clouds = this.clouds.pass;
    const volume = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false, format: THREE.RGFormat });
    const picture = new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false });
    this.quad.material = this.mirror.pack;
    request(renderer, this.cover, this.coverCamera, room[4]);
    request(renderer, room[0], room[2], room[4]);
    const [scene, quad, camera, materials] = clouds;
    // Sun and blur write two channels, the sky picture writes four.
    const targets = [volume, volume, picture];
    for (const [i, m] of materials.entries()) {
      quad.material = m;
      request(renderer, scene, camera, targets[i]);
    }
    // people close by look like real ones, and nobody has met any yet
    const { material, depth } = realLooks(), body = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(3, 3)), material);
    body.castShadow = body.receiveShadow = true;
    body.customDepthMaterial = depth;
    request(renderer, this.scene, this.outlook, target, true, body);
    requestBothSides(renderer);
    await compiled(renderer);

    // Metal also needs the vertex layout, blending and attachment formats
    // to build a pipeline. Draw the real quads without touching the city.
    const sky = target.clone();
    sky.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedInt248Type);
    sky.depthTexture.format = THREE.DepthStencilFormat;
    sky.setSize(1, 1);
    const draw = (scene: THREE.Scene, camera: THREE.Camera, to: THREE.WebGLRenderTarget) => {
      const old = renderer.getRenderTarget();
      try {
        renderer.setRenderTarget(to);
        renderer.render(scene, camera);
      } finally {
        renderer.setRenderTarget(old);
      }
    };
    try {
      this.quad.material = this.heaven;
      draw(this.cover, this.coverCamera, sky);
      draw(room[0], room[2], room[4]);
      await new Promise<number>(resolve => requestAnimationFrame(resolve));
      this.quad.material = this.mirror.pack;
      draw(this.cover, this.coverCamera, room[4]);
      for (const [i, m] of materials.entries()) {
        if (i === 1) await new Promise<number>(resolve => requestAnimationFrame(resolve));
        quad.material = m;
        draw(scene, camera, targets[i]);
      }
    } finally {
      for (const t of [sky, volume, picture, room[4]]) t.dispose();
    }
  }

  /** The pictures of the map are not needed on foot, and large. */
  enterStreet(): void {
    this.job = null;
    for (const l of [this.front, this.spare, this.wide, this.wideSpare]) l?.dispose();
    this.front = this.spare = this.wide = this.wideSpare = null;
    this.maps.get(this.shade)?.dispose();
    this.maps.delete(this.shade);
    this.shade.shadow.map = null;
    this.under.uniforms.uShade.value = null;
  }

  /** Paints the map anew after a walk. */
  leaveStreet(): void {
    this.tiles.drop();
    dropHandfuls();
    this.water.drop();
    this.onFoot.water = [];
    this.mirror.drop();
    this.onFoot.key = this.onFoot.spotKey = '';
    this.onFoot.spotSeq = this.onFoot.roomSeq = 0;
    this.onFoot.facadeSeq = this.shapeSeq;
    this.onFoot.roomDirty = false;
    this.onFoot.roomAt = 0;
    this.onFoot.detailSpotSeq = this.onFoot.detailRoomSeq = this.detailSeq;
    this.onFoot.detailSpotDirty = false;
    this.onFoot.near = this.onFoot.far = this.onFoot.small = this.onFoot.clear = [];
    this.onFoot.spotNear = [];
    this.onFoot.spotFar = [];
    this.onFoot.spotInst = [];
    this.rooms.drop();
    this.roomsIdleAt = 0;
    this.clouds?.drop();
    dropRiders();
    this.behind = null;
    this.grove.behold(null);
    this.stillJob = null;
    this.stillSpareIdle = 0;
    if (this.stillSpare) {
      this.maps.get(this.stillSpare.light)?.dispose();
      this.maps.delete(this.stillSpare.light);
      this.stillSpare = null;
    }
    this.frontState = 'walked';
    // the shadows of the whole city are good enough for a first picture of coarse shapes
    for (const s of this.suns) if (s.r !== WHOLE) { s.state = ''; s.seq = 0; }
    this.wideFor = '';
    this.noticeLight();
    this.plan();
    while (this.job) this.portion();
    this.detail.sweep();
  }

  /**
   * Draws the city as seen from the street, all of it anew in every frame: full shapes up to `NEAR` metres, coarse ones behind,
   * both into the same range of depths. The shadows of what stands still are cast once every few steps.
   */
  walk(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, night: number, indoors: Indoors, facade: Facade, windows: number): void {
    const { renderer, lights, live, detail, grove, onFoot: me, close, beyond } = this;
    this.job = null;
    this.frame++;
    this.noticeLight();
    const door = indoors.doorway(camera, target.width, target.height);
    const within = indoors.holds(camera.position);
    if (within) {
      // a crack between two stones shall look like stone
      target.scissorTest = false;
      renderer.autoClear = false;
      renderer.setRenderTarget(target);
      renderer.setClearColor(indoors.stone, 1);
      renderer.clear();
      if (!door) {
        indoors.render(target, camera, null);
        renderer.setRenderTarget(null);
        renderer.setClearColor(0x000000, 0);
        renderer.autoClear = true;
        return;
      }
    }
    const gl = renderer.getContext();
    const eye = camera.position;
    const e = camera.matrixWorld.elements;
    const flat = Math.hypot(e[8], e[10]) || 1;
    const turn = Math.round(Math.atan2(-e[8] / flat, -e[10] / flat) / (Math.PI / 8)) * (Math.PI / 8);
    const step = within ? 2 : 6;
    const spot = this.walkSpot.set(Math.round(eye.x / step) * step, eye.y, Math.round(eye.z / step) * step);
    renderer.autoClear = false;

    // shadows: the houses around, then the whole city for what lies further off
    const [still, combined, map] = this.suns;
    const direction = '|' + lights.direction.toArray().map(v => v.toFixed(3)).join();
    const state = `walk|${this.shape}${direction}`;
    const gatherStill = (x: number, z: number, r: number, far: boolean, seen: DetailView): THREE.Mesh[] => {
      detail.select(seen);
      const list = this.gather(-1, null).filter((m) => m.castShadow);
      if (!far && this.parts.beyond?.visible) {
        const pad = r * 1.42;
        for (const o of this.parts.beyond.children) {
          const m = o as THREE.Mesh;
          const b = m.geometry?.boundingBox;
          if (!m.castShadow || !b) continue;
          if (b.max.x >= x - pad && b.min.x <= x + pad && b.max.z >= z - pad && b.min.z <= z + pad) list.push(m);
        }
      }
      return list;
    };
    const cast = (sun: Sun, r: number, far: boolean) => {
      this.aimSun(sun, { x: eye.x, y: eye.y - 1.7, z: eye.z, r }, 0);
      const { x, z } = eye;
      const seen: DetailView = { zoom: far ? 1 : 12, shade: true, sharpness: far ? 1.2 : 12, texels: texelsOf(sun), key: `walk ${x} ${z} ${r}`, inside: far ? ALL : (px, pz, pr) => Math.hypot(px - x, pz - z) < r * 1.42 + pr, swaying: far ? undefined : { x, z, r: SWAYING } };
      const list = gatherStill(x, z, r, far, seen);
      grove.shades.select(seen);
      list.push(...(grove.shades.group.children as THREE.Mesh[]).filter((m) => m.visible));
      let first = true;
      for (const slice of cutUp(list, 1_000_000)) {
        this.castShadows(sun.light, slice.meshes, first);
        first = false;
      }
      sun.state = state;
      sun.cast = this.castNow;
      sun.seq = this.shapeSeq;
      sun.at = performance.now();
      if (far) this.mapDirtySince = 0;
      if (me.spotKey) {
        for (const s of me.spotNear) s.m.visible = true;
        for (const s of me.spotFar) s.m.visible = true;
        me.key = '';
      } else {
        me.key = me.spotKey = '';
      }
    };
    const frameNow = performance.now();
    if (this.shapeSeq !== me.spotSeq) {
      if (hasNearbyEvent(this.shapeEvents, me.spotSeq, spot.x, spot.z, 120, false)) me.spotVer++;
      else if (hasNearbyEvent(this.shapeEvents, me.spotSeq, spot.x, spot.z, 520, true)) me.detailSpotDirty = true;
      me.spotSeq = this.shapeSeq;
    }
    if (this.shapeSeq !== me.roomSeq) {
      if (hasNearbyEvent(this.shapeEvents, me.roomSeq, eye.x, eye.z, 120, false)) {
        me.roomVer++;
        me.roomAt = frameNow;
      } else if (hasNearbyEvent(this.shapeEvents, me.roomSeq, eye.x, eye.z, NEAR + 30, false)) me.roomDirty = true;
      me.roomSeq = this.shapeSeq;
    }
    if (this.detailSeq !== me.detailSpotSeq) {
      if (hasNearbyDetail(this.detailEvents, me.detailSpotSeq, spot.x, spot.z, 520)) me.detailSpotDirty = true;
      me.detailSpotSeq = this.detailSeq;
    }
    if (this.detailSeq !== me.detailRoomSeq) {
      if (hasNearbyDetail(this.detailEvents, me.detailRoomSeq, eye.x, eye.z, NEAR + 30)) me.roomDirty = true;
      me.detailRoomSeq = this.detailSeq;
    }
    const finer = facade.ready && !within;
    const corners = Math.ceil(cornerReach(camera));
    const focal = streetFocal(camera, this.grid().h);
    const spotKey = `${corners} ${Math.round(focal / 50)} ${spot.x} ${Math.round(eye.y / 1.5)} ${spot.z} ${me.spotVer} ${within} ${finer}`;
    const fresh = me.detailSpotDirty && frameNow - me.at > 400;
    const willSpotChange = spotKey !== me.spotKey || fresh;
    const stillDist = Math.hypot(still.x - eye.x, still.z - eye.z);
    const needSyncStill = still.r !== SHADED || stillDist > 64;
    // A clock or season change invalidates the projection, including
    // any slices in flight. Refresh the city first so it can cover the
    // street while the detailed pass catches up.
    if (this.stillJob && !this.stillJob.state.endsWith(direction)) this.stillJob = null;
    if (
      map.r !== WHOLE
      || !map.state.endsWith(direction)
      || (!needSyncStill && !this.stillJob && !willSpotChange && isMapRefreshDue({
        hadCast: map.cast,
        wantsCast: this.castNow,
        dirtySince: this.mapDirtySince,
        lastArrivalAt: this.majorShadowAt,
        now: frameNow,
      }))
    ) cast(map, WHOLE, true);
    if (needSyncStill) {
      this.stillJob = null;
      cast(still, SHADED, false);
    } else {
      let startedStill = false;
      if (!this.stillJob) {
        const directionChanged = !still.state.endsWith(direction);
        const plan = planStillUpdate({
          events: this.shapeEvents,
          latestSeq: this.shapeSeq,
          stillSeq: still.seq,
          stillX: still.x,
          stillZ: still.z,
          stillRadius: SHADED,
          stillDist,
          directionChanged,
          shadowMatrix: still.light.shadow.matrix,
          mapSize: still.light.shadow.mapSize.x,
          eyeX: eye.x,
          eyeZ: eye.z,
          now: frameNow,
        });
        if (plan.kind === 'clean') {
          still.seq = plan.advanceSeq;
          still.state = state;
        } else if ((plan.kind === 'full' || plan.kind === 'patch') && (!willSpotChange || stillDist > 45 || directionChanged)) {
          if (!this.stillSpare) {
            const light = new THREE.DirectionalLight();
            light.castShadow = true;
            light.shadow.mapSize.copy(still.light.shadow.mapSize);
            light.shadow.camera.near = still.light.shadow.camera.near;
            light.shadow.camera.far = still.light.shadow.camera.far;
            this.stillSpare = { light, x: 0, z: 0, r: 0, state: '', cast: '', seq: 0 };
          }
          const spare = this.stillSpare;
          const patch = plan.kind === 'patch' ? plan.rect : null;
          let x: number, y: number, z: number;
          if (patch) {
            spare.light.position.copy(still.light.position);
            spare.light.target.position.copy(still.light.target.position);
            spare.light.target.updateMatrixWorld();
            spare.light.updateMatrixWorld();
            spare.light.shadow.camera.copy(still.light.shadow.camera);
            spare.light.shadow.camera.updateProjectionMatrix();
            spare.light.shadow.camera.updateMatrixWorld();
            spare.light.shadow.matrix.copy(still.light.shadow.matrix);
            spare.light.shadow.radius = still.light.shadow.radius;
            spare.light.shadow.bias = still.light.shadow.bias;
            spare.light.shadow.normalBias = still.light.shadow.normalBias;
            spare.x = x = still.x;
            spare.z = z = still.z;
            spare.r = SHADED;
            y = still.light.target.position.y;
          } else {
            x = eye.x;
            y = eye.y - 1.7;
            z = eye.z;
            this.aimSun(spare, { x, y, z, r: SHADED }, 0);
          }
          const seen: DetailView = { zoom: 12, shade: true, sharpness: 12, texels: texelsOf(spare), key: `walk ${x} ${z} ${SHADED}`, inside: (px, pz, pr) => Math.hypot(px - x, pz - z) < SHADED * 1.42 + pr, swaying: { x, z, r: SWAYING } };
          let list = gatherStill(x, z, SHADED, false, seen);
          if (patch) {
            const size = spare.light.shadow.mapSize.x;
            list = list.filter((m) => this.overlapsShadowRect(m, still.light.shadow.matrix, size, patch));
          }
          const immediate: THREE.Mesh[] = [], statics: THREE.Mesh[] = [];
          for (const m of list) ((m as THREE.InstancedMesh).isInstancedMesh || m.userData.standIn ? immediate : statics).push(m);
          // Draw instances while packed for the full circle, and blocks before
          // a section can replace them. Its new meshes aren't in this snapshot.
          this.castShadows(spare.light, immediate, true, patch);
          for (const s of me.spotNear) s.m.visible = true;
          for (const s of me.spotFar) s.m.visible = true;
          me.key = '';
          this.stillJob = { sun: spare, slices: cutUp(statics, 350000), idx: 0, state, cast: this.castNow, x, y, z, seen, patch, seq: plan.targetSeq };
          startedStill = true;
        }
      }
      if (!startedStill && this.stillJob) {
        const job = this.stillJob;
        if (job.idx < job.slices.length) {
          const raw = job.slices[job.idx].meshes;
          const active: THREE.Mesh[] = [], wasVis: boolean[] = [];
          for (const m of raw) {
            if (!m.parent) continue;
            active.push(m);
            wasVis.push(m.visible);
            m.visible = true;
          }
          if (active.length) this.castShadows(job.sun.light, active, false, job.patch);
          for (let i = 0; i < active.length; i++) active[i].visible = wasVis[i];
          job.idx++;
        } else {
          grove.shades.select(job.seen);
          let trees = (grove.shades.group.children as THREE.Mesh[]).filter((m) => m.visible);
          if (job.patch) {
            const size = job.sun.light.shadow.mapSize.x;
            trees = trees.filter((m) => this.overlapsShadowRect(m, job.sun.light.shadow.matrix, size, job.patch!));
          }
          if (trees.length || !job.patch) this.castShadows(job.sun.light, trees, false, job.patch);
          const spareMap = this.maps.get(job.sun.light), stillMap = this.maps.get(still.light);
          if (spareMap && stillMap) {
            if (job.patch) {
              this.blitShadowRect(job.sun.light, still.light, job.patch);
            } else {
              this.maps.set(still.light, spareMap);
              this.maps.set(job.sun.light, stillMap);
              still.light.shadow.map = { texture: spareMap.depthTexture } as unknown as THREE.WebGLRenderTarget;
              job.sun.light.shadow.map = { texture: stillMap.depthTexture } as unknown as THREE.WebGLRenderTarget;
              still.light.position.copy(job.sun.light.position);
              still.light.target.position.copy(job.sun.light.target.position);
              still.light.target.updateMatrixWorld();
              still.light.updateMatrixWorld();
              still.light.shadow.camera.copy(job.sun.light.shadow.camera);
              still.light.shadow.camera.updateProjectionMatrix();
              still.light.shadow.camera.updateMatrixWorld();
              still.light.shadow.matrix.copy(job.sun.light.shadow.matrix);
              still.light.shadow.bias = job.sun.light.shadow.bias;
              still.light.shadow.normalBias = job.sun.light.shadow.normalBias;
              still.x = job.sun.x;
              still.z = job.sun.z;
              still.r = job.sun.r;
            }
            still.seq = job.seq;
            still.state = job.state;
            still.cast = job.cast;
            still.at = performance.now();
          }
          this.stillJob = null;
          me.key = '';
        }
      }
    }
    if (finer) {
      if (this.shapeSeq !== me.facadeSeq) {
        if (hasNearbyShadowEvent(this.shapeEvents, me.facadeSeq, facade.center.x, facade.center.z, 360)) me.facadeVer++;
        me.facadeSeq = this.shapeSeq;
      }
    } else {
      me.facadeSeq = this.shapeSeq;
    }
    this.compactShapeEvents(Math.min(still.seq, me.spotSeq, me.roomSeq, me.facadeSeq));
    this.compactDetailEvents(Math.min(me.detailSpotSeq, me.detailRoomSeq));
    if (this.stillJob) this.stillSpareIdle = 0;
    else if (this.stillSpare && ++this.stillSpareIdle >= IDLE) {
      this.maps.get(this.stillSpare.light)?.dispose();
      this.maps.delete(this.stillSpare.light);
      this.stillSpare = null;
      this.stillSpareIdle = 0;
    }
    // Depth values copied from a different direction cannot be sampled
    // with today's light matrix. Never blend moving shadows into the city.
    const all = still.state.endsWith(direction) ? combined : map;
    live.children = this.parts.moving;
    live.updateMatrixWorld();
    if (all === combined) {
      this.aimSun(all, { x: still.x, y: still.light.target.position.y, z: still.z, r: SHADED }, 0);
      if (!all.light.shadow.map) this.castShadows(all.light, [], true);
      const narrow = !me.water.length && G.gMirrorAt.value.w === 0
        && this.shadowFrustumBox(still.light.shadow.matrix, camera, SHADED + stillDist + 10, still.light.shadow.mapSize.x, this.shadowClipBox);
      const clipBox = narrow ? this.shadowClipBox : null;
      this.copyShadows(still.light, all.light);
      const swaying = grove.shades.sway({ x: still.x, z: still.z, r: SWAYING }, texelsOf(still));
      if (!clipBox || (clipBox[2] > clipBox[0] && clipBox[3] > clipBox[1])) {
        this.castShadows(all.light, [...this.parts.moving, ...swaying], false, clipBox);
      }
      for (const m of swaying) m.visible = false;
    }

    // the cathedral by its finer shapes, in the shade of what stands round it
    const carved = (m: THREE.Mesh) => Array.isArray(m.material) ? m.material.some(q => q.userData.carved) : m.material.userData.carved;
    if (finer) {
      let ran = false;
      facade.castSun(lights.direction, () => {
        ran = true;
        detail.select({ zoom: 1, shade: true, sharpness: 1.2, key: 'facade', inside: ALL });
        return this.gather(-1, null).filter((m) => m.castShadow && !carved(m));
      }, me.facadeVer);
      if (ran) {
        for (const s of me.spotNear) s.m.visible = true;
        for (const s of me.spotFar) s.m.visible = true;
        me.key = '';
      }
    }
    const key = `${spotKey} ${turn.toFixed(2)}`;
    // after a start or a turn fine shapes come one per frame for a minute; to list the view anew takes longer than to draw it
    const spotChanged = spotKey !== me.spotKey || fresh;
    if (me.roomDirty && (spotChanged || frameNow - me.roomAt > 400)) {
      me.roomVer++;
      me.roomDirty = false;
      me.roomAt = frameNow;
    }
    if (spotChanged || key !== me.key) {
      const fx = Math.sin(turn), fz = Math.cos(turn);
      const inFront = streetCone(camera);
      const ahead = streetObjects(inFront, spot, fx, fz);
      if (spotChanged) {
        me.spotKey = spotKey;
        me.detailSpotDirty = false;
        me.at = performance.now();
        me.through = within ? indoors.outlook(spot, 1.6) : ALL;
        const behind = (this.behind = this.horizon?.from(spot.x, eye.y, spot.z) ?? null);
        grove.behold(behind && ((x, z, r, top) => !(top !== undefined && behind.hides(x - r, z - r, x + r, z + r, top))));
        const { through } = me;
        const inside: Area = (x, z, r, top) => ahead(x, z, r, top) && through(x, z, r) && !(top !== undefined && behind?.hides(x - r, z - r, x + r, z + r, top));
        const reach360: Area = (x, z, r) => {
          const d = Math.hypot(x - spot.x, z - spot.z);
          return d - r < 14 || d - r < 40 + 105 * r;
        };
        this.settle({ zoom: 7.9, azimuth: Math.atan2(e[8], e[10]), elevation: 0.3, target: spot }, finer);
        const walk = { x: spot.x, z: spot.z, focal };
        detail.select({ zoom: 12, sharpness: 60, key, inside, withTop: true, street: true, walk });
        // gather static near meshes (360° cheap sphere filter; horizon occlusion is tested lazily per turn) and all reachable instanced meshes
        const lit = (q: THREE.Material) => !!(q as THREE.MeshStandardMaterial).emissive?.getHex() || q.blending !== THREE.NormalBlending || !(q as THREE.MeshStandardMaterial).isMeshStandardMaterial;
        const glows = (m: THREE.Mesh) => Array.isArray(m.material) ? m.material.some(lit) : lit(m.material);
        const spotInst: typeof me.spotInst = [];
        const spotNear: typeof me.spotNear = [];
        const walkNear = (o: THREE.Object3D) => {
          if ((o as THREE.InstancedMesh).isInstancedMesh) {
            spotInst.push({ m: o as THREE.InstancedMesh, clear: isClear(o as THREE.Mesh), glow: glows(o as THREE.Mesh) });
            return;
          }
          if (!o.visible) return;
          const tile = this.tiles.at(o, spot.x, spot.z);
          if (tile) {
            for (const m of tile.instances) spotInst.push({ m, clear: isClear(m), glow: glows(m) });
            for (const { m, cx, cz, y, r, d } of tile.here.near) {
              if (m.visible && !(finer && carved(m)) && through(cx, cz, r)) spotNear.push({ m, cx, cz, dy: y - eye.y, r, d, clear: isClear(m), hidden: 0 });
            }
            return;
          }
          if ((o as THREE.Mesh).isMesh) {
            const m = o as THREE.Mesh;
            if (!(finer && carved(m))) {
              if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
              ball.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld);
              const cx = ball.center.x, cz = ball.center.z, r = ball.radius;
              const d = Math.hypot(cx - spot.x, cz - spot.z);
              if (closeShape(d, r) && reach360(cx, cz, r) && through(cx, cz, r)) spotNear.push({ m, cx, cz, dy: ball.center.y - eye.y, r, d, clear: isClear(m), hidden: 0 });
            }
          }
          for (const c of o.children) walkNear(c);
        };
        for (const r of this.parts.still) walkNear(r);
        detail.select({ zoom: 1, sharpness: 9, key: spotKey, inside: ALL, massesOnly: true, street: true, walk });
        const spotFar: typeof me.spotFar = [];
        const addFar = (m: THREE.Mesh, cx: number, cz: number, y: number, r: number, d: number) => {
          const dy = y - eye.y;
          if (!beyondPlane(d, dy, r) || !through(cx, cz, r)) return;
          if (!closeShape(d, r) && d - r < corners) spotNear.push({ m, cx, cz, dy, r, d, clear: false, hidden: 0 });
          spotFar.push({ m, cx, cz, dy, r, hidden: 0 });
        };
        const walkFar = (o: THREE.Object3D) => {
          if (!o.visible) return;
          const tile = this.tiles.at(o, spot.x, spot.z);
          if (tile) {
            for (const { m, cx, cz, y, r, d } of tile.here.far) {
              if (m.visible && !isLive(m, 20) && !isClear(m) && !(finer && carved(m))) addFar(m, cx, cz, y, r, d);
            }
            return;
          }
          if ((o as THREE.Mesh).isMesh) {
            if (isLive(o, 20)) return;
            const m = o as THREE.Mesh;
            if (!(m as THREE.InstancedMesh).isInstancedMesh && !isClear(m) && !(finer && carved(m))) {
              if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
              ball.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld);
              const cx = ball.center.x, cz = ball.center.z, r = ball.radius;
              const d = Math.hypot(cx - spot.x, cz - spot.z);
              if ((d - r < 480 || ball.center.y + r > 95) && reach360(cx, cz, r)) addFar(m, cx, cz, ball.center.y, r, d);
            }
          }
          for (const c of o.children) walkFar(c);
        };
        for (const r of this.parts.still) walkFar(r);
        // Preserve front-to-back Early-Z across 16 m bands while batching shared GLSL programs within each band.
        const progKey = (m: THREE.Mesh) => {
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          if (!mat) return 0;
          const p = (renderer.properties.get(mat) as { currentProgram?: { id: number } } | undefined)?.currentProgram;
          return p ? p.id : (mat.id + 1_000_000);
        };
        spotNear.sort((a, b) => ((a.d >> 4) - (b.d >> 4)) || (progKey(a.m) - progKey(b.m)) || (a.d - b.d));
        // so that what is drawn next finds everything visible
        for (const s of spotNear) s.m.visible = true;
        me.spotNear = spotNear;
        me.spotFar = spotFar;
        me.spotInst = spotInst;
        detail.sweep();
      } else {
        const { behind } = this, { through } = me;
        const inside: Area = (x, z, r, top) => ahead(x, z, r, top) && through(x, z, r) && !(top !== undefined && behind?.hides(x - r, z - r, x + r, z + r, top));
        detail.select({ zoom: 12, sharpness: 60, key, inside, swarmsOnly: true, withTop: true });
      }
      me.key = key;
      const { behind } = this, { through } = me;
      const inside: Area = (x, z, r, top) => ahead(x, z, r, top) && through(x, z, r) && !(top !== undefined && behind?.hides(x - r, z - r, x + r, z + r, top));
      const nearby = (d: number, close: boolean): Area => (x, z, r, top, cell) => {
        const away = Math.hypot(x - spot.x, z - spot.z);
        return inside(x, z, r, top) && (cell ? (close ? away - r < d : away + r >= d) : away < d === close);
      };
      const shownBy = (s: { m: THREE.Mesh; hidden: number }): boolean => {
        if (!s.hidden) {
          const { boundingBox: b } = s.m.geometry;
          s.hidden = b && behind?.hidesBox(box.copy(b).applyMatrix4(s.m.matrixWorld)) ? 2 : 1;
        }
        return s.hidden === 1;
      };
      // of things that stand about in numbers only those ahead, as long as they are some pixels wide; lights carry further
      const worth = (glow: boolean): Area => (x, z, r, top) => {
        const dx = x - spot.x, dz = z - spot.z, d = Math.hypot(dx, dz);
        if (d > (glow ? 500 : 60) + 900 * r || !inFront(dx, dz, (top ?? spot.y) - spot.y, r, fx, fz)) return false;
        return through(x, z, r) && !(top !== undefined && behind?.hides(x - r, z - r, x + r, z + r, top));
      };
      const some = (m: THREE.InstancedMesh, glow: boolean): THREE.Mesh[] => {
        const wanted = worth(glow), d = distant(m);
        if (d) {
          const over = (x: number, z: number, r: number) => Math.hypot(x - spot.x, z - spot.z) - r > d.from;
          const far = handful(d.mesh, (x, z, r, top) => over(x, z, r) && wanted(x, z, r, top));
          if (far !== d.mesh) return [handful(m, (x, z, r, top) => !over(x, z, r) && wanted(x, z, r, top)), far].filter((q) => !!q);
        }
        return [handful(m, wanted)].filter((q) => !!q);
      };
      me.near = [];
      me.clear = [];
      for (const s of me.spotNear) {
        if (!inFront(s.cx - spot.x, s.cz - spot.z, s.dy, s.r, fx, fz) || !shownBy(s)) continue;
        if (s.clear) me.clear.push(s.m);
        else me.near.push(s.m);
      }
      me.water = me.near.filter(waterSurface);
      this.water.addPools(eye, me.water);
      me.far = [];
      for (const s of me.spotFar) if (inFront(s.cx - spot.x, s.cz - spot.z, s.dy, s.r, fx, fz) && shownBy(s)) me.far.push(s.m);
      me.small = [];
      for (const { m, clear, glow } of me.spotInst) {
        if (!m.visible) continue;
        const out = some(m, glow);
        if (clear) me.clear.push(...out);
        else me.small.push(...out);
      }
      grove.select({ zoom: 5, sharpness: 9, key: `${key} far`, inside: nearby(38, false) });
      grove.shades.select({ zoom: 20, sharpness: 60, key: `${key} near`, inside: nearby(38, true) });
      if (spotChanged) sweepHandfuls();
    }

    this.tiles.ahead(eye.x, eye.z, step);
    const { near: n, far: f } = camera;
    // from within the church the city begins at the door
    const start = within ? Math.min(NEAR * 0.9, Math.max(n, indoors.reach(camera) - 0.02)) : n;
    for (const [c, from, to] of [[close, start, NEAR], [beyond, NEAR, f], [this.outlook, start, f]] as const) {
      c.fov = camera.fov;
      c.aspect = camera.aspect;
      // Keep the same framing for the stonework and objects drawn with the walk camera.
      c.zoom = camera.zoom;
      c.view = camera.view ? { ...camera.view } : null;
      [c.near, c.far] = [from, to];
      c.updateProjectionMatrix();
      c.matrixWorld.copy(camera.matrixWorld);
      c.matrixWorldInverse.copy(camera.matrixWorldInverse);
      c.matrixWorldAutoUpdate = false;
    }
    // both parts get the depths they would have in one picture
    const deep = (d: number) => (f * (d - n)) / (d * (f - n));
    const cut = deep(NEAR), brim = deep(start);
    const lamp = (sun: Sun) => {
      sun.light.color.copy(lights.sun.color);
      sun.light.intensity = lights.sun.intensity;
      return sun.light;
    };
    const draw = (sun: Sun, meshes: THREE.Object3D[], c: THREE.Camera, to = target) => {
      this.slices.fog = this.scene.fog;
      this.slices.children = [lamp(sun), lights.sky, lights.fill, ...meshes];
      renderer.setRenderTarget(to);
      this.sift(c, () => renderer.render(this.slices, c));
      this.slices.children = [];
      this.slices.fog = this.heldFog;
    };
    if (!within) this.water.step(camera, me.water, target, this.look, (c) => {
      const behind = this.behind;
      this.behind = null;
      renderer.setRenderTarget(target);
      renderer.clear();
      const banks = me.spotNear.filter(({ m, clear, d, r }) => !clear && !isRoom(m) && !waterSurface(m) && d - r < 92 && r > 1);
      draw(all, banks.map(({ m }) => m), c);
      this.behind = behind;
    }, (m, to) => this.stamp(m, to));
    // Capture a sector before the street takes the colour and depth buffers.
    // The walker's horizon culls precisely the houses we need behind them.
    if (!within) this.mirror.step(camera, target, this.look, finer, (c, cathedral) => {
      const behind = this.behind;
      this.behind = null;
      renderer.setRenderTarget(target);
      renderer.clear();
      const sector = me.spotNear.filter(({ m, clear, cx, cz, r }) =>
        !clear && !isRoom(m) && Math.hypot(cx - c.position.x, cz - c.position.z) < 105 + r &&
        !(m.material as THREE.Material).defines?.hasOwnProperty('G_MIRROR'));
      draw(all, sector.map(({ m }) => m), c);
      this.behind = behind;
      if (cathedral) facade.render(target, c, { sky: lights.sky, fill: lights.fill, fog: this.scene.fog as THREE.FogExp2, night, windows }, null, true);
    }, (m, to) => this.stamp(m, to));
    target.scissorTest = within;
    if (within) target.scissor.copy(door!);
    renderer.setRenderTarget(target);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.setOpaqueSort(inOrder);
    // through the door one sees little of it
    const frame = within ? this.doorFrustum.setFromProjectionMatrix(this.doorMatrix.copy(partOf(door!, target.width, target.height)).multiply(camera.projectionMatrix).multiply(camera.matrixWorldInverse)) : null;
    const seen = (list: THREE.Mesh[]) => (frame ? list.filter((m) => frame.intersectsObject(m)) : list);
    gl.depthRange(brim, cut);
    let usedRooms = false;
    if (start < NEAR * 0.89) {
      const near = seen(me.near);
      const solid = this.nearSolid, panes = this.nearPanes;
      solid.length = 0;
      panes.length = 0;
      for (let i = 0; i < near.length; i++) {
        const m = near[i];
        if (isRoom(m)) panes.push(m);
        else solid.push(m);
      }
      draw(all, solid, close);
      // the rooms behind shop windows for every second dot, where they show
      if (panes.length) {
        usedRooms = true;
        this.roomsIdleAt = 0;
        let panesHash = panes.length;
        for (let i = 0; i < panes.length; i++) {
          panesHash = (panesHash * 31 + panes[i].id) | 0;
          panesHash = (panesHash * 31 + panes[i].geometry.id) | 0;
        }
        const roomState = `${this.look}|${me.roomVer}|${within}|${windows.toFixed(2)}|${shopFolk.uShopFolkHere.value}|${panesHash}`;
        this.rooms.make(target, close, roomState, panes, (to) => draw(all, panes, close, to));
        draw(all, panes, close);
        this.rooms.done();
      }
    }
    if (!usedRooms && this.rooms.allocated) {
      const tNow = performance.now();
      this.roomsIdleAt ||= tNow;
      if (tNow - this.roomsIdleAt >= 5000) {
        this.rooms.drop();
        this.roomsIdleAt = 0;
      }
    }
    gl.depthRange(cut, 1);
    // far shapes are geometry- and state-switch-bound: let Three sort by program/material + front-to-back
    renderer.setOpaqueSort(null as unknown as () => number);
    draw(map, seen(me.far), beyond);
    gl.depthRange(0, 1);

    const s = this.heaven.uniforms;
    s.uWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    s.uEye.value.copy(eye);
    s.uTowards.value.copy(lights.solar);
    s.twilight.value = G.gSolar.value.w;
    s.uSunColor.value.copy(G.gSunLight.value);
    s.gZenith.value.copy(G.gZenith.value);
    s.gHorizon.value.copy(G.gHorizon.value);
    s.uPower.value = G.gSkyPower.value;
    s.uTime.value = G.gTime.value;
    s.uCover.value = 1 - G.gClouds.value / Math.max(0.05, 0.42 * (1 - night)) * 0.86;
    if (night > 0.95) s.uCover.value = 0.4;
    G.gCoverSky.value = s.uCover.value;
    s.uNight.value = night;
    this.clouds ??= new Cumulus(renderer, './data/');
    const now = performance.now();
    this.clouds.step(lights.solar, (now - this.cloudsAt) / 1000, eye);
    this.cloudsAt = now;
    // Fair weather starts with a clear beam. Switching from unrelated procedural
    // shade on the first panorama would brighten the street in one frame.
    const open = 1 - THREE.MathUtils.smoothstep(s.uCover.value, 0.2, 0.7);
    const fair = s.uHeapsHere.value * open;
    G.gVeil.value.set(1 + (veil.x - veil.y * eye.x - veil.z * eye.z - 1) * fair, veil.y * fair, veil.z * fair, open > 0 ? 1 : 0);
    this.stamp(this.heaven, target);
    if (finer) facade.render(target, camera, { sky: lights.sky, fill: lights.fill, fog: this.scene.fog as THREE.FogExp2, night, windows }, this.behind ?? null);

    if (door && !within) {
      target.scissorTest = true;
      target.scissor.copy(door);
      indoors.punch(target, camera);
      indoors.render(target, camera, door);
      target.scissorTest = false;
    }
    indoors.doors.group.visible = !within;
    gl.depthRange(brim, 1);
    renderer.setRenderTarget(target);
    live.fog = this.scene.fog;
    const beyondVisible = this.beyondVisible;
    beyondVisible.length = 0;
    if (this.parts.beyond?.visible) {
      const behind = this.behind;
      for (const o of this.parts.beyond.children) {
        const m = o as THREE.Mesh;
        const b = m.geometry?.boundingBox;
        if (behind && b && behind.hides(b.min.x, b.min.z, b.max.x, b.max.z, b.max.y + 1)) continue;
        beyondVisible.push(m);
      }
    }
    live.children = [lamp(all), lights.sky, lights.fill, this.parts.grove, ...this.parts.moving, ...beyondVisible];
    if (!within && !finer && facade.earlyMarble) live.children.push(facade.earlyMarble);
    if (!within) drawRiders(renderer, this.outlook, target);
    const hiddenScenes = this.cullOccludedScenes(eye);
    renderer.render(live, this.outlook);
    for (let i = 0; i < hiddenScenes.length; i++) hiddenScenes[i].visible = true;
    hiddenScenes.length = 0;
    riders.uRiderScale.value.set(0, 0);
    const extras = this.liveExtras as THREE.Mesh[];
    extras.length = 0;
    for (let i = 0; i < me.small.length; i++) extras.push(me.small[i]);
    const shadeChildren = grove.shades.group.children as THREE.Mesh[];
    for (let i = 0; i < shadeChildren.length; i++) extras.push(shadeChildren[i]);
    for (let i = 0; i < me.clear.length; i++) extras.push(me.clear[i]);
    draw(all, seen(extras), this.outlook);
    gl.depthRange(0, 1);
    indoors.doors.group.visible = true;
    if (within) indoors.wipe(target, camera);
    target.scissorTest = false;
    if (within) indoors.render(target, camera, null);
    renderer.setRenderTarget(null);
    renderer.autoClear = true;
  }

  private readonly sieve = new Sieve();
  /** Leaves out of everything that is drawn meanwhile what cannot show, see runs.ts. */
  private sift(camera: THREE.Camera, draw: () => void): void {
    const { renderer, sieve } = this, { renderBufferDirect } = renderer;
    sieve.behold(camera, this.behind);
    renderer.renderBufferDirect = (c, scene, geometry, material, object, group) => {
      const runs = geometry.userData.runs as Runs | undefined;
      if (runs && !(object as THREE.InstancedMesh).isInstancedMesh) {
        const p = sieve.pick(runs, object.matrixWorld, material.side === THREE.FrontSide, object);
        if (!p.n) return;
        only(p);
      }
      renderBufferDirect(c, scene, geometry, material, object, group);
      only(null);
    };
    draw();
    renderer.renderBufferDirect = renderBufferDirect;
  }

  /** Light-space texel AABB of the camera frustum up to `maxDist`, padded for 4x4 PCF. */
  private shadowFrustumBox(shadowMatrix: THREE.Matrix4, camera: THREE.PerspectiveCamera, maxDist: number, size: number, out: [number, number, number, number]): boolean {
    if (camera.view?.enabled) return false;
    const d0 = camera.near, d1 = Math.min(camera.far, maxDist);
    const tanY = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) / camera.zoom;
    const tanX = tanY * camera.aspect;
    const m = this.shadowClipMatrix.multiplyMatrices(shadowMatrix, camera.matrixWorld).elements;
    let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
    for (let k = 0; k < 8; k++) {
      const d = k & 4 ? d1 : d0;
      const vx = (k & 1 ? 1 : -1) * d * tanX;
      const vy = (k & 2 ? 1 : -1) * d * tanY;
      const vz = -d;
      const u = m[0] * vx + m[4] * vy + m[8] * vz + m[12];
      const v = m[1] * vx + m[5] * vy + m[9] * vz + m[13];
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
    out[0] = Math.max(0, Math.floor(minU * size) - 6);
    out[1] = Math.max(0, Math.floor(minV * size) - 6);
    out[2] = Math.min(size, Math.ceil(maxU * size) + 6);
    out[3] = Math.min(size, Math.ceil(maxV * size) + 6);
    return true;
  }

  /** Conservative overlap test between a shadow-casting mesh and a light-space dirty rect (InstancedMesh always included since dynamic repacking does not update cached bounds). */
  private overlapsShadowRect(m: THREE.Mesh, shadowMatrix: THREE.Matrix4, size: number, rect: ShadowRect): boolean {
    if ((m as THREE.InstancedMesh).isInstancedMesh) return true;
    const res = meshWorldBox(m, this.tmpMeshBox);
    if (res === 'empty') return false;
    if (res === 'unknown') return true;
    if (!projectBoxToShadow(shadowMatrix, this.tmpMeshBox, size, 2, this.tmpMeshRect)) return false;
    return rectsOverlap(this.tmpMeshRect, rect);
  }

  /** Copies a localized depth patch rect from `from`'s shadow map into `to`'s shadow map. */
  private blitShadowRect(from: THREE.DirectionalLight, to: THREE.DirectionalLight, rect: ShadowRect): void {
    const { renderer } = this;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const frame = (l: THREE.DirectionalLight) => (renderer.properties.get(this.maps.get(l)!) as { __webglFramebuffer: WebGLFramebuffer }).__webglFramebuffer;
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, frame(from));
    renderer.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame(to));
    renderer.state.setScissorTest(false);
    gl.blitFramebuffer(rect[0], rect[1], rect[2], rect[3], rect[0], rect[1], rect[2], rect[3], gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    renderer.setRenderTarget(null);
  }

  /** Copies the full static shadow map into the combined moving+static shadow map.
   * On tile-based Apple GPUs a full-target blit replaces the depth buffer cleanly
   * without a read-modify-write tile load or dropping depth compression. */
  private copyShadows(from: THREE.DirectionalLight, to: THREE.DirectionalLight): void {
    const { renderer } = this;
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const frame = (l: THREE.DirectionalLight) => (renderer.properties.get(this.maps.get(l)!) as { __webglFramebuffer: WebGLFramebuffer }).__webglFramebuffer;
    const size = from.shadow.mapSize.x;
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, frame(from));
    renderer.state.bindFramebuffer(gl.DRAW_FRAMEBUFFER, frame(to));
    renderer.state.setScissorTest(false);
    gl.blitFramebuffer(0, 0, size, size, 0, 0, size, size, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
    renderer.setRenderTarget(null);
  }
  private readonly shadowClipMatrix = new THREE.Matrix4();
  private readonly shadowClipBox: [number, number, number, number] = [0, 0, 0, 0];
  private readonly shadowScissor = new THREE.Vector4();
  private readonly sceneBoxCache = new WeakMap<THREE.Mesh, THREE.Box3 | null>();
  private readonly hiddenScenes: THREE.Mesh[] = [];

  /** Horizon-culls distant (>40 m) static frustum-culled meshes in `scenes.group` (e.g. Elisabeth Garden shrubs/creepers, Stadtpark flower clock) hidden behind city blocks. */
  private cullOccludedScenes(eye: THREE.Vector3): THREE.Mesh[] {
    const hidden = this.hiddenScenes;
    hidden.length = 0;
    const behind = this.behind;
    if (!behind) return hidden;
    const test = (m: THREE.Mesh) => {
      if (!m.isMesh || !m.visible || !m.frustumCulled) return;
      let b = this.sceneBoxCache.get(m);
      if (b === undefined) {
        m.updateWorldMatrix(true, false);
        const box = new THREE.Box3();
        b = meshWorldBox(m, box) === 'ok' ? box : null;
        this.sceneBoxCache.set(m, b);
      }
      if (b && closestXZDist(b, eye.x, eye.z) > 40 && behind.hides(b.min.x, b.min.z, b.max.x, b.max.z, b.max.y + 1)) {
        m.visible = false;
        hidden.push(m);
      }
    };
    for (let i = 0; i < this.parts.moving.length; i++) {
      const root = this.parts.moving[i];
      if (!root.visible || root.name !== 'scenes') continue;
      for (let j = 0; j < root.children.length; j++) {
        const child = root.children[j];
        if (!child.visible) continue;
        if (child.name === 'Blumenuhr') {
          for (let k = 0; k < child.children.length; k++) test(child.children[k] as THREE.Mesh);
        } else {
          test(child as THREE.Mesh);
        }
      }
    }
    return hidden;
  }
  private readonly walkSpot = new THREE.Vector3();
  private readonly doorFrustum = new THREE.Frustum();
  private readonly doorMatrix = new THREE.Matrix4();
  private readonly nearSolid: THREE.Mesh[] = [];
  private readonly nearPanes: THREE.Mesh[] = [];
  private readonly beyondVisible: THREE.Object3D[] = [];
  private readonly liveExtras: THREE.Object3D[] = [];
  private readonly steadyUniforms = (() => {
    const {
      gTime: _t, gWind: _w, gAir: _air, gDrift: _drift, gClouds: _c, gVeil: _v,
      gClose: _n, gHaze: _h, gCloth: _cloth, gSwimming: _ducks,
      uHeapsHere: _heaps, gCoverSky: _coverSky, gBlades: _blades,
      ...steady
    } = G;
    return Object.values(steady);
  })();

  /** Lays the still picture into `target` and draws everything that moves. */
  draw(target: THREE.WebGLRenderTarget, camera: THREE.OrthographicCamera): void {
    const { renderer, front, wide, under, live, lights, controller } = this;
    if (!front) return;
    const s = controller.state;
    const inside = this.liveArea();
    const near: DetailView = { zoom: s.zoom, sharpness: this.sharpness(s.zoom), key: `${s.target.x.toFixed(1)} ${s.target.z.toFixed(1)} ${s.zoom.toFixed(3)} ${s.azimuth.toFixed(3)} ${s.elevation.toFixed(3)}`, inside };
    this.grove.select(near);

    renderer.autoClear = false;
    const { light } = this.frontSun;
    light.color.copy(lights.sun.color);
    light.intensity = lights.sun.intensity;

    // shadows of what moves; from afar they are hardly a pixel long
    if (this.frame % (s.zoom < FAR_ZOOM ? 8 : 1) === 0 || !this.shade.shadow.map) {
      const half = 330 / s.zoom;
      const need = Math.hypot((half * target.width) / target.height, half / Math.max(0.3, Math.sin(s.elevation))) + 8;
      const r = Math.min(WHOLE, 10 * 2 ** (Math.ceil(Math.log2(need / 10) * 2) / 2));
      const texel = (2 * r) / this.shade.shadow.mapSize.x;
      this.aimSun({ light: this.shade, x: 0, z: 0, r: 0, state: '', cast: '', seq: 0 }, { x: Math.round(s.target.x / texel / 8) * texel * 8, y: s.target.y, z: Math.round(s.target.z / texel / 8) * texel * 8, r });
      live.children = this.parts.moving;
      live.updateMatrixWorld();
      this.castShadows(this.shade, this.parts.moving, true);
    }

    const u = under.uniforms;
    const [w, h] = [target.width, target.height];
    this.range(front);
    if (wide) this.range(wide);
    setLayer(under, 0, front, warpTo(camera, w, h, front, lowest(s), this.warps[0]));
    setLayer(under, 1, wide, wide ? warpTo(camera, w, h, wide, lowest(s), this.warps[1]) : this.warps[1]);
    const fog = this.scene.fog as THREE.FogExp2;
    u.uBack.value.copy(this.scene.background);
    u.uFogColor.value.copy(fog.color);
    u.uFogDensity.value = fog.density;
    u.gHaze.value = G.gHaze.value;
    u.gTime.value = G.gTime.value;
    u.gClouds.value = G.gClouds.value;
    u.uPixels.value.set(w, h);
    u.uSunward.value.copy(this.lights.direction);
    // figures are round as they are
    u.uRound.value = s.zoom < 8 ? 0 : 0.035 * (1 - THREE.MathUtils.smoothstep(s.zoom, 90, 200));
    u.uLook.value.setFromMatrix4(front.camera.matrixWorldInverse);
    u.uView.value.copy(camera.matrixWorldInverse);
    u.uWorld.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
    u.uShade.value = this.shade.shadow.map!.texture;
    u.uShadeMatrix.value.copy(this.shade.shadow.matrix);
    u.uShadeBias.value.set(this.shade.shadow.bias, this.shade.shadow.normalBias);
    renderer.setRenderTarget(target);
    renderer.clear();
    this.stamp(under, target);

    live.fog = fog;
    live.children = [light, lights.sky, lights.fill, this.parts.grove, ...this.parts.moving, ...front.loose];
    const back = this.detail.lend(front.loose, { ...near, key: `live ${near.key}` });
    renderer.render(live, camera);
    if (this.job) back();
    renderer.autoClear = true;
  }
}

/** dots of its map per metre */
const texelsOf = ({ light: { shadow } }: Sun): number => shadow.mapSize.y / (shadow.camera.top - shadow.camera.bottom);
const overlap = (a: Rect, b: Rect): Rect | null => {
  const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
  const w = Math.min(a.x + a.w, b.x + b.w) - x, h = Math.min(a.y + a.h, b.y + b.h) - y;
  return w > 0 && h > 0 ? { x, y, w, h } : null;
};
const covering = (a: Rect, b: Rect) => a.x <= b.x && a.y <= b.y && a.x + a.w >= b.x + b.w && a.y + a.h >= b.y + b.h;
const both = (a: Rect, b: Rect): Rect => {
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y };
};
/** the strips that make `a` out of its part `b`, one side after the other, beginning where `had` leaves most to do */
function around(a: Rect, b: Rect, had: Rect): Rect[] {
  let now = b;
  const sides: Array<[gap: number, strip: () => Rect]> = [
    [had.x - a.x, () => ({ ...now, x: a.x, w: now.x - a.x })],
    [a.x + a.w - had.x - had.w, () => ({ ...now, x: now.x + now.w, w: a.x + a.w - now.x - now.w })],
    [had.y - a.y, () => ({ ...now, y: a.y, h: now.y - a.y })],
    [a.y + a.h - had.y - had.h, () => ({ ...now, y: now.y + now.h, h: a.y + a.h - now.y - now.h })],
  ];
  return sides
    .sort((p, q) => q[0] - p[0])
    .map(([, strip]) => {
      const s = strip();
      if (s.w > 0 && s.h > 0) now = both(now, s);
      return s;
    })
    .filter((s) => s.w > 0 && s.h > 0);
}

/** as they were given */
const inOrder = () => 0;

const isClear = (m: THREE.Mesh) => (Array.isArray(m.material) ? m.material.some((x) => x.transparent) : m.material.transparent);
const ball = new THREE.Sphere(), box = new THREE.Box3();

/** What a view shows, `slack` metres more on all sides. */
export const seenFrom = (v: CameraState, aspect: number, slack: number): Area => groundArea(v, 0, 0, (330 / v.zoom) * aspect, 330 / v.zoom, 60, null, slack);

/** The ground under part of the view, given in metres around its centre, widened by what may lean or cast a shadow into it. */
function groundArea(v: CameraState, midX: number, midY: number, halfW: number, halfH: number, tall: number, sun: THREE.Vector3 | null, slack: number): Area {
  const [rx, rz, fx, fz] = [Math.cos(v.azimuth), -Math.sin(v.azimuth), -Math.sin(v.azimuth), -Math.cos(v.azimuth)];
  const steep = Math.max(0.3, Math.sin(v.elevation));
  const slope = 1 / Math.tan(v.elevation);
  let sr = 0, sf = 0;
  if (sun) {
    const shade = Math.min(70, tall / Math.max(0.2, Math.tan(Math.asin(Math.max(0.05, sun.y)))));
    const flat = Math.hypot(sun.x, sun.z) || 1;
    sr = ((sun.x * rx + sun.z * rz) / flat) * shade;
    sf = ((sun.x * fx + sun.z * fz) / flat) * shade;
  }
  const [r0, r1] = [midX - halfW + Math.min(0, sr) - slack, midX + halfW + Math.max(0, sr) + slack];
  const [f0, f1] = [(midY - halfH) / steep + Math.min(0, sf) - slack, (midY + halfH) / steep + Math.max(0, sf) + slack];
  const { x: vx, z: vz } = v.target;
  return (x, z, r, top = tall) => {
    const dx = x - vx, dz = z - vz;
    const a = dx * rx + dz * rz, b = dx * fx + dz * fz;
    return a > r0 - r && a < r1 + r && b > f0 - top * slope - r && b < f1 + r;
  };
}

/** `region` in pixels of the picture */
function areaOf(layer: Layer, region: { x: number; y: number; w: number; h: number }, view: CameraState): Area {
  const { camera, w, h } = layer;
  const px = 2 / camera.projectionMatrix.elements[0] / w, py = 2 / camera.projectionMatrix.elements[5] / h;
  // the middle of the picture may lie beside the target
  const c = new THREE.Vector3(0, 0, 0).unproject(camera).sub(view.target).applyMatrix3(new THREE.Matrix3().setFromMatrix4(camera.matrixWorldInverse));
  return groundArea(view, c.x + (region.x + region.w / 2 - w / 2) * px, c.y + (region.y + region.h / 2 - h / 2) * py, (region.w / 2) * px, (region.h / 2) * py, 60, null, 8);
}
