import { DomMarble } from './domMarble';
import { need } from '../need';
import { FLOODS } from './floods';
import * as THREE from 'three';
import { OUTSIDE } from '../geometry/dom/outside';
import { Clusters, List, setup, type Setup, type View } from './clusters';
import { depthOnlyTarget } from './depthTarget';
import { AO_OUT, FACADE, HAND_OUT, SHAPE_OUT, LAMP_ROW, LAMPS } from './facadeShader';
import { roughnessAsync } from './grain';
import { Samples, heed } from './nave';
import { Program } from './rawProgram';
import { BLUR, GATHER, WHOLE_VERTEX } from './navePasses';
import { DEPTH_FRAGMENT, SHAPE_VERTEX } from './naveShader';
import { G } from './shading';
import { STAMP_FRAGMENT, STAMP_VERTEX, Stamps } from './stamps';

/**
 * Draws the outside of the cathedral for somebody in the street: every leaf and bar of it from clusters as fine as the screen can show
 * (clusters.ts), lit once per dot by the light of the city around it, with a shadow map of its own. The map keeps the plainer model of
 * geometry/stephansdom.ts, whose shadows also fall on the houses.
 */

const PARTS = ['foot', 'front', 'nave', 'choir', 'south', 'north', 'west', 'ridge'];
/** metres from its middle: where it is fetched, and where it is forgotten */
const FETCH = 210, FORGET = 380;
const NEAR = 0.12, FAR = 520;
/** strays that are loaded before it is shown, metres */
const COARSE = 0.3;
/** dots it is drawn with at most */
const MOST = 2.6e6;
const SHADE = 4096;
/** what the sun has to reach: from, to */
const BODY = [[-36, -2, -33], [64, 138, 40]] as const;

const TILE = 1024;

export interface Scan { name: string; place: number[]; tint?: number }
interface Part { pieces: Array<{ name: string; places: number[][] }>; niches: Array<{ place: number[]; h: number }> }
/** what the houses around hide from the walker; `key` changes with it */
export interface Hiding { readonly key: string; hidesBox(box: THREE.Box3): boolean }
export interface Surroundings { sky: THREE.HemisphereLight; fill: THREE.DirectionalLight; fog: THREE.FogExp2; night: number; windows: number }

type U = Record<string, { value: unknown }>;
const v = (x: unknown) => ({ value: x });

class Outside {
  readonly clusters: Clusters;
  readonly setups: Setup[] = [];
  private readonly gl: WebGL2RenderingContext;
  private readonly programs: Record<'shape' | 'depth' | 'instShape' | 'instDepth', Program>;
  private stamps: Stamps | null = null;
  private readonly passes: Record<'light' | 'ao' | 'blur' | 'gather' | 'hand', THREE.RawShaderMaterial>;
  private readonly uniforms: U;
  private readonly shade: THREE.WebGLRenderTarget;
  private readonly eye = new THREE.PerspectiveCamera();
  private readonly quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private readonly flat = new THREE.Scene();
  private readonly inv: THREE.Matrix4;
  private readonly center = new THREE.Vector3();
  private readonly list = new List();
  private readonly other = new List();
  private made: { g: THREE.WebGLRenderTarget; lit: THREE.WebGLRenderTarget; halves: THREE.WebGLRenderTarget[]; past: THREE.WebGLRenderTarget[]; key: string } | null = null;
  private readonly samples = new Samples();
  private gKey = '';
  private litKey = '';
  private gStamps: Stamps | null = null;
  private gSeen: [number, number, number, number] = [0, 0, 1, 1];
  private gStampTriangles = 0;
  private gStampDraws = 0;
  private shadeFor = '';
  private shadeOf = -1;
  private shadeHouses = -1;
  private cast = 0;
  private lampShade: THREE.WebGLRenderTarget | null = null;
  private lampDayAt = 0;
  /** which shapes were there when the map of each lamp was drawn */
  private readonly lampOf = new Array<number>(LAMPS).fill(-1);
  private readonly lampClip: THREE.Matrix4[];
  private lampNext = 0;
  private disposed = false;
  private readonly grainReady: Promise<void>;
  fine = 1;
  readonly count = { triangles: 0, draws: 0, casts: 0 };

  constructor(private readonly renderer: THREE.WebGLRenderer, readonly place: THREE.Matrix4, private readonly marble: DomMarble) {
    this.inv = place.clone().invert();
    this.center.set(14, 40, 2).applyMatrix4(place);
    const gl = (this.gl = renderer.getContext() as WebGL2RenderingContext);
    this.clusters = new Clusters(gl, 3.2e6, 9.5e6);
    this.programs = {
      shape: Program.acquire(gl, SHAPE_VERTEX, SHAPE_OUT),
      depth: Program.acquire(gl, SHAPE_VERTEX, DEPTH_FRAGMENT),
      instShape: Program.acquire(gl, STAMP_VERTEX, STAMP_FRAGMENT),
      instDepth: Program.acquire(gl, STAMP_VERTEX, DEPTH_FRAGMENT),
    };
    this.shade = depthOnlyTarget(renderer, SHADE, SHADE, { type: THREE.UnsignedIntType, filter: THREE.LinearFilter, compare: THREE.LessEqualCompare });
    const depth = this.shade.depthTexture!;
    const u: U = (this.uniforms = {
      ...G,
      uMarble: this.marble.map, uMarbleBay: this.marble.bay, uCarving: this.marble.amount,
      tBase: v(null), tNor: v(null), tDepth: v(null), uWorld: v(new THREE.Matrix4()), uClip: v(new THREE.Matrix4()), uPlace: v(place), uLook: v(new THREE.Matrix3()),
      uEye: v(new THREE.Vector3()), uPixels: v(new THREE.Vector2(1, 1)), uWide: v(0.001), uFrame: v(0), uAo: v(null), uGrain: v(null), uShade: v(depth), uShadeAt: v(new THREE.Matrix4()), uTexel: v(0.03),
      uSun: v(new THREE.Vector3(0, 1, 0)), uFillTo: v(new THREE.Vector3(0, 1, 0)), uFill: v(new THREE.Color()), uSkyLight: v(new THREE.Color()), uGroundLight: v(new THREE.Color()), uFogColor: v(new THREE.Color()), uFog: v(0), uWindows: v(0), uNight: v(0),
    });
    this.grainReady = roughnessAsync(true).then((tex) => {
      if (this.disposed) tex.dispose();
      else this.uniforms.uGrain.value = tex;
    });
    this.lampClip = FLOODS.map(([from, to, wide]) => {
      const c = new THREE.PerspectiveCamera(wide, 1, 14, 220);
      c.position.set(...from);
      c.lookAt(...to);
      c.updateMatrixWorld();
      return new THREE.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
    });
    Object.assign(u, {
      uLampShade: v(depth), uLampsLit: v(0), uLampAt: v(this.lampClip),
      uLampFrom: v(FLOODS.map(([p]) => new THREE.Vector4(...p, 0))),
      // as bright as given where the beam meets the wall
      uLampHue: v(FLOODS.map(([p, q, , bright, hue]) => { const c = new THREE.Color(hue); return new THREE.Vector4(c.r, c.g, c.b, 1.55 * bright * new THREE.Vector3(...p).distanceToSquared(new THREE.Vector3(...q))); })),
    });
    const pass = (fragmentShader: string, own: U, more: THREE.ShaderMaterialParameters = {}) =>
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: WHOLE_VERTEX, fragmentShader, depthTest: false, depthWrite: false, uniforms: own as THREE.ShaderMaterialParameters['uniforms'], ...more });
    const { tNor, tDepth, uLook, uFrame } = u, uReach = v(new THREE.Vector2(NEAR, FAR)), vec2 = () => v(new THREE.Vector2());
    this.passes = {
      light: pass(FACADE, u),
      ao: pass(AO_OUT, { tDepth, tNor, uLook, uFrame, uReach, uPixels: vec2(), uLens: vec2(), uShift: vec2() }),
      blur: pass(BLUR, { tPicture: v(null), tDepth, uWay: vec2(), uReach }),
      gather: pass(GATHER, { tNow: v(null), tBefore: v(null), tDepth, uBefore: v(new THREE.Matrix4()), uInner: vec2(), uOuter: vec2(), uJitter: vec2(), uFresh: v(1), uCorrection: v(0), uExposure: v(1), uLoose: v(1.2) }),
      hand: pass(HAND_OUT, { uBalance: v(new THREE.Matrix3()), tPicture: v(null), tDepth, tNor, uLook, uCity: vec2(), uOuter: vec2(), uGain: v(1), uSharp: v(0.7), uExposure: v(1), uReach }, { depthTest: true, depthWrite: true, depthFunc: THREE.LessEqualDepth, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
    };
    this.quad.frustumCulled = false;
    this.flat.add(this.quad);
    this.eye.matrixAutoUpdate = this.eye.matrixWorldAutoUpdate = this.flat.matrixWorldAutoUpdate = false;
  }

  /** all shapes with their places; saints from scans come along with a colour of their own */
  async furnish(base: string, saints: (niches: Part['niches']) => Array<{ scan: string; place: THREE.Matrix4; tint: THREE.Vector4 }>): Promise<void> {
    const parts = await Promise.all(PARTS.map(async (n) => need(`${base}dom-out/${n}.json`, (r) => r.json() as Promise<Part>, { priority: 'high' })));
    const pieces = parts.flatMap((p) => p.pieces);
    const uniqueNames = [...new Set(pieces.map((p) => p.name))];
    const [loadedShapes, stamps] = await Promise.all([
      Promise.all(uniqueNames.map(async (n) => [n, await this.clusters.load(`${base}dom-out/${n}.twg`, 'high')] as const)),
      Stamps.load(this.gl, `${base}dom-out/stamps.bin`, 'high'),
    ]);
    this.stamps = stamps;
    const shapeByName = new Map(loadedShapes);
    for (const p of pieces) {
      const sh = shapeByName.get(p.name)!;
      for (const m of p.places) this.setups.push(setup(sh, new THREE.Matrix4().fromArray(m)));
    }
    const who = saints(parts.flatMap((p) => p.niches)), names = [...new Set(who.map((w) => w.scan))];
    const scans = new Map(await Promise.all(names.map(async (n) => [n, await this.clusters.load(`${base}scans/${n}.twg`, 'high')] as const)));
    for (const w of who) this.setups.push(setup(scans.get(w.scan)!, w.place, w.tint));
    await this.grainReady;
  }

  private canvas(w: number, h: number, more: THREE.RenderTargetOptions = {}): THREE.WebGLRenderTarget {
    return new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...more });
  }
  private fit(w: number, h: number, W: number, H: number): NonNullable<Outside['made']> {
    const key = `${w} ${h} ${W} ${H}`;
    if (this.made?.key === key) return this.made;
    this.release();
    const g = new THREE.WebGLRenderTarget(w, h, { count: 2, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    Object.assign(g.textures[1], { format: THREE.RGBAIntegerFormat, type: THREE.UnsignedShortType, internalFormat: 'RGBA16UI' });
    g.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    g.depthTexture.minFilter = g.depthTexture.magFilter = THREE.NearestFilter;
    const [a, b] = [Math.ceil(w / 2), Math.ceil(h / 2)], ao = { type: THREE.UnsignedByteType };
    this.samples.reset();
    return (this.made = { key, g, lit: this.canvas(w, h), halves: [this.canvas(a, b, ao), this.canvas(a, b, ao)], past: [this.canvas(W, H), this.canvas(W, H)] });
  }
  release(): void {
    const m = this.made;
    if (!m) return;
    for (const t of [m.g, m.lit, ...m.halves, ...m.past]) { t.depthTexture?.dispose(); t.dispose(); }
    this.made = null;
    this.gKey = '';
    this.litKey = '';
    this.gStamps = null;
  }
  private paint(m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget): void {
    this.quad.material = m;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.flat, this.eye);
  }
  private begin(): WebGL2RenderingContext {
    const { gl } = this;
    for (const c of [gl.BLEND, gl.CULL_FACE, gl.STENCIL_TEST, gl.SCISSOR_TEST]) gl.disable(c);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.colorMask(true, true, true, true);
    return gl;
  }

  private cameraView(camera: THREE.PerspectiveCamera, targetHeight: number, slack: number, ask: boolean): View {
    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld).applyMatrix4(this.inv);
    const view = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, this.place), p = camera.projectionMatrix.elements, lensY = 1 / p[5];
    const straight = new THREE.Matrix4().set(p[0], 0, 0, 0, 0, p[5], 0, 0, 0, 0, -(FAR + NEAR) / (FAR - NEAR), (-2 * FAR * NEAR) / (FAR - NEAR), 0, 0, -1, 0).multiply(view);
    return { clip: straight, eye, pixels: (targetHeight * this.fine) / 2 / lensY, slack, ask, near: NEAR };
  }

  /** How many in-frustum pages within `maxDist` m are still missing at `slack`; asks for them in one parallel wave when `ask` is true. */
  nearMissing(camera: THREE.PerspectiveCamera, behind: Hiding | null, targetHeight: number, maxDist = 80, slack = 1.2, ask = true): number {
    return this.clusters.prefetchView(this.unhidden(behind), this.cameraView(camera, targetHeight, slack, ask), maxDist);
  }

  /** fetches the coarsest of everything (and near in-view fine pages first when `camera` is known); true when coarse is there */
  private warmed = false;
  warm(megabytes: number, camera?: THREE.PerspectiveCamera | null, behind: Hiding | null = null, targetHeight = 0, urgent = false): boolean {
    if (camera && targetHeight > 0) this.nearMissing(camera, behind, targetHeight, 80, 1.2, true);
    if (this.warmed) {
      if (urgent) {
        this.clusters.step(megabytes, false, true);
        this.renderer.resetState();
      }
      return true;
    }
    let there = true;
    const large = new Map<Setup['shape'], number>();
    for (const s of this.setups) large.set(s.shape, Math.max(large.get(s.shape) ?? 0, s.scale));
    for (const [s, scale] of large) {
      this.clusters.want(s, COARSE / scale);
      there &&= this.clusters.has(s, COARSE / scale);
    }
    this.clusters.step(megabytes, !urgent, urgent);
    this.renderer.resetState();
    return (this.warmed = there);
  }
  async compile(target: THREE.WebGLRenderTarget): Promise<void> {
    const keep = this.renderer.getRenderTarget(), some = this.canvas(4, 4), jobs: Array<Promise<unknown>> = [];
    for (const [name, m] of Object.entries(this.passes)) {
      const s = new THREE.Scene(), one = this.quad.clone();
      one.material = m;
      s.add(one);
      this.renderer.setRenderTarget(name === 'hand' ? target : some);
      jobs.push(this.renderer.compileAsync(s, this.eye));
    }
    this.renderer.setRenderTarget(keep);
    await Promise.all(jobs);
    some.dispose();
    await Promise.all(Object.values(this.programs).map(p => p.check()));
    for (const [name, m] of Object.entries(this.passes)) heed(this.renderer, name, m);
  }

  /** The shadow map, drawn again when the sun has moved, finer shapes have come, or surrounding houses changed. `houses`: what else stands in the sun's way. */
  castSun(towards: THREE.Vector3, bright: number, houses: () => THREE.Object3D[], houseVer = 0): void {
    const u = this.uniforms, sun = (u.uSun.value as THREE.Vector3).copy(towards).transformDirection(this.inv);
    const key = sun.toArray().map((x) => x.toFixed(3)).join(' '), now = performance.now(), moved = key !== this.shadeFor;
    if (bright < 0.003 && this.shadeFor) return;
    if (!moved && ((this.shadeOf === this.clusters.version && this.shadeHouses === houseVer) || now < this.cast)) return;
    this.shadeFor = key;
    this.shadeOf = this.clusters.version;
    this.shadeHouses = houseVer;
    // finer shapes of what is seen keep coming while somebody walks
    this.cast = now + (moved ? 700 : 3000);
    this.count.casts++;
    const [lo, hi] = BODY, along = new THREE.Vector3(0, 1, 0).addScaledVector(sun, -sun.y).normalize(), side = new THREE.Vector3().crossVectors(along, sun);
    const view = new THREE.Matrix4().makeBasis(side, along, sun).setPosition(14, 40, 2).invert();
    const a = new THREE.Vector3(1e9, 1e9, 1e9), b = a.clone().negate(), q = new THREE.Vector3();
    // the south tower alone is tall
    for (const [x0, x1, y, z0, z1] of [[lo[0], hi[0], 62, lo[2], hi[2]], [lo[0], -18, 70, -20, 22], [14, 37, 72, lo[2], -14], [13, 38, hi[1], 12, hi[2]]])
      for (const x of [x0, x1]) for (const h of [lo[1], y]) for (const z of [z0, z1]) { q.set(x, h, z).applyMatrix4(view); a.min(q); b.max(q); }
    // houses toward the sun may stand 300 m away
    const clip = new THREE.Matrix4().makeOrthographic(a.x - 1, b.x + 1, b.y + 1, a.y - 1, -b.z - 300, -a.z + 1).multiply(view);
    (u.uShadeAt.value as THREE.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(clip);
    const across = Math.max(b.x - a.x, b.y - a.y) + 2;
    u.uTexel.value = across / SHADE;
    const { renderer } = this, auto = renderer.autoClear;
    renderer.autoClear = false;
    renderer.setRenderTarget(this.shade);
    renderer.clear();
    const s = this.houses;
    s.children = houses();
    this.sunEye.projectionMatrix.copy(clip).multiply(this.inv);
    this.sunEye.projectionMatrixInverse.copy(this.sunEye.projectionMatrix).invert();
    renderer.render(s, this.sunEye);
    s.children = [];
    renderer.resetState();
    renderer.setRenderTarget(this.shade);
    const gl = this.begin();
    gl.viewport(0, 0, SHADE, SHADE);
    gl.colorMask(false, false, false, false);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.1, 2);
    const look: View = { clip, eye: null, pixels: SHADE / across, slack: 1.2 }, p = this.programs.depth;
    this.clusters.select(this.other.clear(), this.setups, look);
    gl.useProgram(p.program);
    p.matrix('uClip', clip);
    this.clusters.draw(this.other, (o) => p.matrix('uPlace', o.place));
    this.stamps?.draw(look, this.programs.instDepth, clip, 1.5);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.colorMask(true, true, true, true);
    renderer.resetState();
    renderer.setRenderTarget(null);
    renderer.autoClear = auto;
  }
  /** Shadow maps of the floodlights: neither they nor the cathedral move, so each is drawn once, and again when finer shapes have come; one a picture. */
  private castFloods(on: number): void {
    const { uniforms: u, renderer, lampOf } = this;
    u.uLampsLit.value = 0;
    if (on <= 0) {
      if (this.lampShade) {
        const now = performance.now();
        this.lampDayAt ||= now;
        if (now - this.lampDayAt >= 2500) {
          u.uLampShade.value = this.shade.depthTexture;
          this.lampShade.dispose();
          this.lampShade = null;
          this.lampDayAt = 0;
        }
      }
      return;
    }
    this.lampDayAt = 0;
    if (!this.lampShade) {
      const [w, h] = [TILE * LAMP_ROW, (TILE * LAMPS) / LAMP_ROW];
      this.lampShade = depthOnlyTarget(renderer, w, h, { type: THREE.UnsignedIntType, filter: THREE.LinearFilter, compare: THREE.LessEqualCompare });
      u.uLampShade.value = this.lampShade.depthTexture;
      lampOf.fill(-1);
    }
    const now = performance.now(), fresh = lampOf.indexOf(-1);
    let i = fresh;
    if (i < 0 && now > this.lampNext) { i = lampOf.findIndex((v) => v !== this.clusters.version); if (i >= 0) this.lampNext = now + 160; }
    if (i >= 0) {
      lampOf[i] = this.clusters.version;
      renderer.resetState();
      renderer.setRenderTarget(this.lampShade);
      const gl = this.begin(), clip = this.lampClip[i], p = this.programs.depth, x = (i % LAMP_ROW) * TILE, y = Math.floor(i / LAMP_ROW) * TILE;
      gl.viewport(x, y, TILE, TILE);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(x, y, TILE, TILE);
      gl.colorMask(false, false, false, false);
      gl.clearBufferfv(gl.DEPTH, 0, [1]);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.3, 3);
      const eye = new THREE.Vector3(...FLOODS[i][0]);
      const floodLook: View = { clip, eye, pixels: TILE / 2 / Math.tan((FLOODS[i][2] * Math.PI) / 360), slack: 1.2 };
      this.clusters.select(this.other.clear(), this.setups, floodLook);
      gl.useProgram(p.program);
      p.matrix('uClip', clip);
      this.clusters.draw(this.other, (o) => p.matrix('uPlace', o.place));
      this.stamps?.draw(floodLook, this.programs.instDepth, clip, 1.5);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.disable(gl.SCISSOR_TEST);
      gl.colorMask(true, true, true, true);
      this.count.casts++;
      renderer.resetState();
      renderer.setRenderTarget(null);
    }
    if (lampOf.indexOf(-1) < 0) u.uLampsLit.value = on;
  }
  private readonly sunEye = Object.assign(new THREE.OrthographicCamera(), { matrixAutoUpdate: false, matrixWorldAutoUpdate: false });
  private readonly houses = Object.assign(new THREE.Scene(), { matrixWorldAutoUpdate: false, overrideMaterial: new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }) });

  /** the pieces that no house hides, and what hid the others */
  private open: Setup[] = [];
  private from: string | null = null;
  private unhidden(behind: Hiding | null): Setup[] {
    const from = `${behind?.key} ${this.setups.length}`;
    if (from === this.from) return this.open;
    this.from = from;
    const box = new THREE.Box3();
    return (this.open = this.setups.filter((s) => !behind?.hidesBox(box.set(new THREE.Vector3(...s.shape.lo), new THREE.Vector3(...s.shape.hi)).applyMatrix4(s.place).applyMatrix4(this.place))));
  }
  /** where on the screen the pieces lie that are to be drawn: left, bottom, right, top, 0..1 */
  private spread(clip: THREE.Matrix4): [number, number, number, number] {
    const p = new THREE.Vector4();
    let [l, b, r, t] = [1, 1, 0, 0];
    for (const { setup: { shape: { lo, hi }, place } } of this.list.batches)
      for (let k = 0; k < 8; k++) {
        p.set(k & 1 ? hi[0] : lo[0], k & 2 ? hi[1] : lo[1], k & 4 ? hi[2] : lo[2], 1).applyMatrix4(place).applyMatrix4(clip);
        // it reaches behind the eye
        if (p.w < NEAR) return [0, 0, 1, 1];
        const x = p.x / p.w * 0.5 + 0.5, y = p.y / p.w * 0.5 + 0.5;
        [l, b, r, t] = [Math.min(l, x), Math.min(b, y), Math.max(r, x), Math.max(t, y)];
      }
    const out: [number, number, number, number] = [Math.max(0, l), Math.max(0, b), Math.min(1, r), Math.min(1, t)];
    return this.stamps ? this.stamps.expandSpread(clip, NEAR, out) : out;
  }

  /** Into `target`, in front of or behind what is there already by its depths. `behind`: the houses that hide it. */
  render(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, around: Surroundings, behind: Hiding | null, mirror: boolean): void {
    const { renderer, uniforms: u, passes, clusters } = this;
    const W = target.width, H = target.height, [w, h] = [Math.round(W * this.fine), Math.round(H * this.fine)], m = this.fit(w, h, W, H);
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    clusters.step(this.list.missing > 0 && !this.samples.moving ? 6 : 2.5, this.samples.moving);
    this.castFloods(G.gFlood.value);
    renderer.resetState();
    (u.uFillTo.value as THREE.Vector3).copy(around.fill.position).transformDirection(this.inv);
    (u.uFill.value as THREE.Color).copy(around.fill.color).multiplyScalar(around.fill.intensity);
    (u.uSkyLight.value as THREE.Color).copy(around.sky.color).multiplyScalar(around.sky.intensity);
    (u.uGroundLight.value as THREE.Color).copy(around.sky.groundColor).multiplyScalar(around.sky.intensity);
    (u.uFogColor.value as THREE.Color).copy(around.fog.color);
    u.uFog.value = around.fog.density;
    u.uWindows.value = around.windows;
    u.uNight.value = around.night;

    const eye = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld).applyMatrix4(this.inv);
    const view = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, this.place), p = camera.projectionMatrix.elements, lens = new THREE.Vector2(1 / p[0], 1 / p[5]);
    const straight = new THREE.Matrix4().set(p[0], 0, 0, 0, 0, p[5], 0, 0, 0, 0, -(FAR + NEAR) / (FAR - NEAR), (-2 * FAR * NEAR) / (FAR - NEAR), 0, 0, -1, 0).multiply(view);
    const mainView: View = { clip: straight, eye, pixels: h / 2 / lens.y, slack: 0.9, ask: true };
    clusters.select(this.list.clear(), this.unhidden(behind), mainView);
    this.count.triangles = this.list.triangles;
    this.count.draws = this.list.n;
    if (!this.list.n) {
      // what it looked like before is of no use when it comes into view
      if (!mirror) {
        this.samples.reset();
        this.gKey = '';
        this.litKey = '';
        this.gStamps = null;
      }
      renderer.autoClear = auto;
      return;
    }
    const key = [behind?.key, this.shadeFor, around.night, around.windows, this.marble.bay.value, this.marble.amount.value, this.list.n, this.list.triangles].join();
    const { jitter, phase, fresh, moved, capture, settled } = this.samples.next(straight, key, mirror);
    const shift = new THREE.Vector2((2 * jitter.x) / w, (2 * jitter.y) / h);
    const clip = new THREE.Matrix4().set(1, 0, 0, shift.x, 0, 1, 0, shift.y, 0, 0, 1, 0, 0, 0, 0, 1).multiply(straight);
    (u.uLook.value as THREE.Matrix3).setFromMatrix4(view);
    u.uFrame.value = phase;

    const stampKey = this.stamps?.bufferKey ?? '';
    const gKey = `${m.key}|${key}|${clusters.version}|${stampKey}`;
    const gCached = !mirror && settled && this.gKey === gKey && this.gStamps === this.stamps;
    const veil = G.gVeil.value;
    let cloudKey = '1';
    if (veil.w > 0.5) {
      const at = veil.x + veil.y * this.center.x + veil.z * this.center.z;
      const span = 80 * Math.hypot(veil.y, veil.z);
      if (at - span >= 1) cloudKey = '1';
      else if (at + span <= 0.04) cloudKey = 'm';
      else {
        const s = Math.sqrt(THREE.MathUtils.clamp(at, 0.04, 1));
        const g = 2400 / s;
        cloudKey = `v${Math.round(s * 120)},${Math.round(veil.y * g)},${Math.round(veil.z * g)}`;
      }
    } else if (G.gClouds.value > 0.01) {
      cloudKey = `c${Math.round(G.gClouds.value * 200)},${Math.round(G.gDrift.value.x * 10)},${Math.round(G.gDrift.value.y * 10)}`;
    }
    const sunL = G.gSunLight.value, zen = G.gZenith.value, hor = G.gHorizon.value, ear = G.gEarth.value;
    const sol = G.gSolar.value, dome = G.gDome.value;
    const fillC = u.uFill.value as THREE.Color, fillTo = u.uFillTo.value as THREE.Vector3;
    const skyC = u.uSkyLight.value as THREE.Color, gndC = u.uGroundLight.value as THREE.Color;
    const marbleTex = this.marble.map.value, grainTex = u.uGrain.value as THREE.Texture | null;
    const litKey = `${gKey}|${this.fine.toFixed(4)}|${around.night.toFixed(4)}|${around.windows.toFixed(4)}|`
      + `${this.marble.bay.value}:${this.marble.amount.value.toFixed(4)}:${marbleTex ? marbleTex.id : 0}|`
      + `${this.count.casts}|${u.uLampsLit.value}|${this.lampShade?.depthTexture?.id ?? 0}|${cloudKey}|${grainTex ? grainTex.id : 0}|`
      + `${G.gSunBounceA.value?.id ?? 0},${G.gSunBounceB.value?.id ?? 0},${G.gSkyBounce.value?.id ?? 0},${G.gSky.value?.id ?? 0},${G.gGround.value?.id ?? 0},${G.gLamps.value?.id ?? 0},${G.gLampDir.value?.id ?? 0}|`
      + `${sunL.r.toFixed(3)},${sunL.g.toFixed(3)},${sunL.b.toFixed(3)}|${G.gSkyPower.value.toFixed(3)}|`
      + `${zen.r.toFixed(3)},${zen.g.toFixed(3)},${zen.b.toFixed(3)}|${hor.r.toFixed(3)},${hor.g.toFixed(3)},${hor.b.toFixed(3)}|${ear.r.toFixed(3)},${ear.g.toFixed(3)},${ear.b.toFixed(3)}|`
      + `${sol.x.toFixed(3)},${sol.y.toFixed(3)},${sol.z.toFixed(3)},${sol.w.toFixed(3)}|${dome.x.toFixed(3)},${dome.y.toFixed(3)},${dome.z.toFixed(3)},${dome.w.toFixed(3)}|`
      + `${G.gOn.value.toFixed(2)},${G.gLampOn.value.toFixed(2)},${G.gLampMix.value.toFixed(2)},${G.gSunMix.value.toFixed(2)},${G.gOpen.value.toFixed(2)},${G.gWet.value.toFixed(2)},${G.gSnow.value.toFixed(2)},${G.gFlood.value.toFixed(2)}|`
      + `${fillC.r.toFixed(3)},${fillC.g.toFixed(3)},${fillC.b.toFixed(3)}|${fillTo.x.toFixed(3)},${fillTo.y.toFixed(3)},${fillTo.z.toFixed(3)}|`
      + `${skyC.r.toFixed(3)},${skyC.g.toFixed(3)},${skyC.b.toFixed(3)}|${gndC.r.toFixed(3)},${gndC.g.toFixed(3)},${gndC.b.toFixed(3)}|`
      + `${around.fog.density.toFixed(5)},${around.fog.color.r.toFixed(3)},${around.fog.color.g.toFixed(3)},${around.fog.color.b.toFixed(3)}`;
    const litCached = gCached && this.litKey === litKey;
    const seen = gCached ? this.gSeen : this.spread(clip);
    // the other passes go over that part of the picture only; `bare`: nothing may be left around it from before
    const within = (to: THREE.WebGLRenderTarget, bare = false) => {
      if (bare) {
        renderer.setRenderTarget(to);
        renderer.clear(true, false, false);
      }
      const [x, y] = [Math.max(0, Math.floor(seen[0] * to.width) - 4), Math.max(0, Math.floor(seen[1] * to.height) - 4)];
      to.scissor.set(x, y, Math.min(to.width, Math.ceil(seen[2] * to.width) + 4) - x, Math.min(to.height, Math.ceil(seen[3] * to.height) + 4) - y);
      to.scissorTest = true;
    };

    [u.tBase.value, u.tNor.value] = m.g.textures;
    u.tDepth.value = m.g.depthTexture;
    const [now, old] = m.past;

    if (gCached) {
      this.count.triangles += this.gStampTriangles;
      this.count.draws += this.gStampDraws;
    }
    if (!litCached) {
      if (!gCached) {
        renderer.setRenderTarget(m.g);
        const gl = this.begin();
        gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
        gl.clearBufferuiv(gl.COLOR, 1, [32768, 32768, 32896, 65280]);
        gl.clearBufferfv(gl.DEPTH, 0, [1]);
        const s = this.programs.shape;
        gl.useProgram(s.program);
        s.matrix('uClip', clip);
        clusters.draw(this.list, (o) => { s.matrix('uPlace', o.place); gl.uniform4f(s.of('uTint'), o.tint.x, o.tint.y, o.tint.z, o.tint.w); });
        const st = this.stamps?.draw(mainView, this.programs.instShape, clip, 1);
        this.gStampTriangles = st ? st.triangles : 0;
        this.gStampDraws = st ? st.draws : 0;
        if (st) { this.count.triangles += st.triangles; this.count.draws += st.draws; }
        renderer.resetState();
      }

      (u.uClip.value as THREE.Matrix4).copy(clip);
      (u.uWorld.value as THREE.Matrix4).copy(clip).invert();
      (u.uEye.value as THREE.Vector3).copy(eye);
      (u.uPixels.value as THREE.Vector2).set(w, h);
      u.uWide.value = ((2 * lens.y) / h) * (0.55 + 0.45 * this.fine) * 0.8;
      const [a, b] = m.halves;
      if (!gCached) {
        const ao = passes.ao.uniforms;
        ao.uPixels.value.set(a.width, a.height);
        ao.uLens.value.copy(lens);
        ao.uShift.value.copy(shift);
        within(a);
        within(b);
        this.paint(passes.ao, a);
        for (const [from, to, x, y] of [[a, b, 1 / a.width, 0], [b, a, 0, 1 / a.height]] as const) {
          passes.blur.uniforms.tPicture.value = from.texture;
          passes.blur.uniforms.uWay.value.set(x, y);
          this.paint(passes.blur, to);
        }
      }
      m.lit.scissorTest = false;
      within(m.lit, true);
      u.uAo.value = a.texture;
      this.paint(passes.light, m.lit);

      const T = passes.gather.uniforms;
      T.tNow.value = m.lit.texture;
      T.tBefore.value = old.texture;
      T.uBefore.value.copy(straight).invert().premultiply(this.samples.before);
      T.uInner.value.set(w, h);
      T.uOuter.value.set(W, H);
      T.uJitter.value.copy(jitter);
      T.uFresh.value = fresh;
      T.uCorrection.value = capture ? -1 : settled ? 1 : 0;
      T.uLoose.value = moved ? 1.25 : 0;
      now.scissorTest = false;
      within(now, true);
      this.paint(passes.gather, now);
    }
    // The reflection borrows the scratch target. Keep the street's history
    // and previous view intact for the next camera pass.
    if (mirror) {
      this.gKey = '';
      this.litKey = '';
      this.gStamps = null;
    } else {
      if (!settled) m.past.reverse();
      this.samples.before.copy(straight);
      if (capture || settled) {
        this.gKey = gKey;
        this.gStamps = this.stamps;
        this.gSeen = seen;
        this.litKey = settled ? litKey : '';
      } else {
        this.gKey = '';
        this.litKey = '';
        this.gStamps = null;
      }
    }
    const hand = passes.hand.uniforms;
    hand.tPicture.value = capture ? old.texture : now.texture;
    hand.uCity.value.set(camera.near, camera.far);
    hand.uOuter.value.set(W, H);
    within(target);
    this.paint(passes.hand, target);
    target.scissorTest = false;
    renderer.autoClear = auto;
  }

  dispose(): void {
    this.disposed = true;
    this.release();
    this.clusters.dispose();
    this.stamps?.dispose();
    for (const p of Object.values(this.programs)) p.release();
    this.shade.dispose();
    this.lampShade?.dispose();
    (this.uniforms.uGrain.value as THREE.Texture | null)?.dispose();
    for (const m of Object.values(this.passes)) m.dispose();
    this.renderer.resetState();
  }
}

/** The outside of the cathedral as part of the city: fetched when somebody comes near on foot. */
export class Facade {
  private self: Outside | null = null;
  private readonly marble = new DomMarble();

  get earlyMarble() { return this.marble.preview; }
  private state: 'out' | 'coming' | 'warming' | 'ready' = 'out';
  private run = 0;
  private thrift = 1;
  private since = 0;
  private readonly inv: THREE.Matrix4;
  readonly center: THREE.Vector3;

  constructor(private readonly renderer: THREE.WebGLRenderer, private readonly place: THREE.Matrix4, private readonly target: () => THREE.WebGLRenderTarget) {
    this.inv = place.clone().invert();
    this.center = new THREE.Vector3(14, 40, 2).applyMatrix4(place);
  }
  get ready(): boolean { return this.state === 'ready'; }
  get count() { return this.self?.count; }

  private async fetch(): Promise<void> {
    const run = ++this.run, self = new Outside(this.renderer, this.place, this.marble);
    this.state = 'coming';
    try {
      const { saints } = await import('../geometry/dom/saints');
      await self.furnish(new URL('./data/', document.baseURI).href, (n) => saints(n, OUTSIDE.indexOf('stone')));
      await self.compile(this.target());
      if (run !== this.run) return self.dispose();
      this.self = self;
      this.state = 'warming';
    } catch (e) {
      console.error('the outside of the cathedral did not arrive', e);
      self.dispose();
      // another try in a while, if somebody is still there
      setTimeout(() => { if (run === this.run && this.state === 'coming') this.state = 'out'; }, 15000);
    }
  }
  /** `eye`: null on the map */
  update(eye: THREE.Vector3 | null, camera?: THREE.PerspectiveCamera | null, behind: Hiding | null = null, urgent = false): void {
    const p = eye && eye.clone().applyMatrix4(this.inv), far = p ? Math.hypot(p.x - 12, p.z - 1) : Infinity;
    // Decode the existing bay texture in parallel with the exterior, including
    // during a walking jump, before the first frame that can draw that exterior.
    if (p && far <= FORGET) this.marble.near(this.renderer, p, this.ready ? undefined : this.place);
    else if (this.active) this.marble.dispose();
    if (this.state === 'out') { if (far < FETCH) void this.fetch(); return; }
    if (far > FORGET) {
      this.run++;
      this.self?.dispose();
      this.self = null;
      this.state = 'out';
      return;
    }
    const t = this.target(), h = t.height || window.innerHeight * window.devicePixelRatio;
    if (this.self) {
      const fine = Math.min(1, Math.sqrt(MOST / Math.max(1, t.width * t.height))) * this.thrift;
      if (Math.abs(this.self.fine - fine) > 0.02) this.self.fine = fine;
    }
    if (this.state === 'warming' && this.self!.warm(urgent ? 16 : 8, camera, behind, h, urgent)) {
      this.marble.dropPreview();
      this.state = 'ready';
      this.since = performance.now();
    } else if (this.state === 'ready' && urgent && camera) {
      this.self!.warm(16, camera, behind, h, true);
    }
  }
  /** whether somebody who stands at `eye` is near enough for these walls to take the place of the map's */
  wanted(eye: THREE.Vector3): boolean {
    const p = eye.clone().applyMatrix4(this.inv);
    return Math.hypot(p.x - 12, p.z - 1) < FETCH;
  }
  /** True when outside cathedral range, or all in-frustum clusters within 80 m are resident at fine detail (no shards). */
  nearReady(camera: THREE.PerspectiveCamera, behind: Hiding | null = null): boolean {
    // behind the loading screen no picture brings it up to date, and a camera left at the origin is far from the cathedral
    camera.updateMatrixWorld();
    const p = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld).applyMatrix4(this.inv);
    if (Math.hypot(p.x - 12, p.z - 1) >= FETCH) return true;
    if (this.state !== 'ready' || !this.self) return false;
    const t = this.target(), h = t.height || window.innerHeight * window.devicePixelRatio;
    return this.marble.settled(p) && this.self.nearMissing(camera, behind, h, 80, 1.2, true) === 0;
  }
  /** True while fetching, warming or ready (used to skip redundant map saint near-meshes). */
  get active(): boolean { return this.state !== 'out'; }
  /** draws it with fewer dots, for slow devices; false if they are few already */
  coarser(): boolean {
    // while its shapes arrive pictures take longer than they will
    if (performance.now() - this.since < 9000) return true;
    if (!this.self || this.thrift < 0.75) return false;
    this.thrift *= 0.8;
    return true;
  }
  castSun(towards: THREE.Vector3, houses: () => THREE.Object3D[], houseVer = 0): void {
    this.self!.castSun(towards, G.gSunLight.value.g, houses, houseVer);
  }
  render(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, around: Surroundings, behind: Hiding | null, mirror = false): void {
    const self = this.self!, fine = Math.min(1, Math.sqrt(MOST / (target.width * target.height))) * this.thrift;
    if (Math.abs(self.fine - fine) > 0.02) self.fine = fine;
    self.render(target, camera, around, behind, mirror);
  }
}
