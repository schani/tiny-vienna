import { Program } from './rawProgram';
import * as THREE from 'three';
import { free } from './free';
import type { Flame, Light } from '../geometry/dom/insideKit';
import { Clusters, List, setup, type Setup, type Shape, type View } from './clusters';
import { type Glimpse, Lamps } from './candles';
import { roughness } from './grain';
import { citizensReady } from '../geometry/life/citizens';
import { Guests } from './guests';
import type { Hall } from './hall';
import { DomDetail } from './domDetail';
import type { BookMesh } from './bookShape';
import { paper } from './paper';
import { ATLAS, DEPTH_FRAGMENT, glass, GLASS_VERTEX, light, PICTURE_FRAGMENT, PICTURE_VERTEX, SHAPE_FRAGMENT, SHAPE_VERTEX, through, withBooks } from './naveShader';
import { AO, BLUR, BRIGHT, dust, FLAME_FRAGMENT, FLAME_VERTEX, GATHER, HAND, MOTE_FRAGMENT, moteVertex, SETTLE, SPREAD, WHOLE_VERTEX, WRAP } from './navePasses';

/**
 * Draws the inside of a hall, of which hall.ts says what is its own. First what is seen, from clusters as fine as the screen can show (clusters.ts), into three
 * pictures: colour and stuff, direction, depth. Then every pixel is lit once: by each lamp near it, with its shadow; by the sun
 * through the coloured glass; by what the walls throw back, which is baked; and by a mirror image of the room. Dust and flames come
 * on top. Pictures that follow each other are shifted by parts of a pixel and gathered into one.
 */

/** light of the grid as it comes out of the file */
interface Field { light: Uint16Array; dir: Uint8Array }
export interface Baked { sky: Field; lamps: Field; /** one after the other for each direction of the sun */ suns: Uint8Array; towards: number[][] }
/** what the light is like outside */
export interface Moment { sun: THREE.Vector3; sunLight: THREE.Color; zenith: THREE.Color; horizon: THREE.Color; night: number; time: number }

const SHADE = [3072, 2048] as const;
const NEAR = 0.05, FAR = 160;
/** strays that are loaded before anybody comes in, metres */
const COARSE = 0.2;
const FACE = 128;
/** the kinds of pictures a program can look at, by their numbers in WebGL 2 */
export const SAMPLERS = new Set([0x8b5e, 0x8b5f, 0x8b60, 0x8b62, 0x8dc1, 0x8dc4, 0x8dc5, 0x8dca, 0x8dcb, 0x8dcc, 0x8dcf, 0x8dd2, 0x8dd3, 0x8dd4, 0x8dd7]);

type U = Record<string, { value: unknown }>;
const v = (x: unknown) => ({ value: x });

/** stretches a part of the picture, in pixels, over the whole of it */
export function partOf(p: THREE.Vector4, w: number, h: number): THREE.Matrix4 {
  const [sx, sy] = [w / p.z, h / p.w];
  return new THREE.Matrix4().set(sx, 0, 0, sx * (1 - (2 * p.x + p.z) / w), 0, sy, 0, sy * (1 - (2 * p.y + p.w) / h), 0, 0, 1, 0, 0, 0, 0, 1);
}

/** complains when a pass did not come out, or would not on a Mac */
export function heed(renderer: THREE.WebGLRenderer, name: string, m: THREE.Material): void {
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const p = (renderer.properties.get(m) as { currentProgram?: { program: WebGLProgram } }).currentProgram?.program;
  if (!p || !gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`the pass "${name}" cannot be had here: ${p ? gl.getProgramInfoLog(p) : ''}`);
  // some devices allow more, a Mac does not: better that it fails everywhere than only there
  let pictures = 0;
  const given = (m as THREE.RawShaderMaterial).uniforms;
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) - 1; i >= 0; i--) {
    const { type, size, name: wants } = gl.getActiveUniform(p, i)!;
    if (SAMPLERS.has(type)) pictures += size;
    // one that nobody sets is zero: the whole cathedral was black outside (1 January 2027)
    if (/^[ut][A-Z]/.test(wants) && !(wants.replace(/[[.].*/, '') in given)) console.error(`the pass "${name}" is never given ${wants}`);
  }
  if (pictures > 16) throw new Error(`the pass "${name}" looks at ${pictures} pictures, and 16 are allowed`);
}

const halton = (i: number, b: number) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / b)) { f /= b; r += f * (i % b); } return r; };

// Keep the fine detail from a finite set of samples when the eye stops.
// The two history buffers then hold (1) a correction to a centred sample,
// (2) the display, redrawn with today's lighting. No extra render target.
// A mirror only borrows the display buffer, never the correction.
export class Samples {
  readonly before = new THREE.Matrix4();
  private age = -1;
  private key = '';
  private frame = 0;

  get moving(): boolean { return this.age <= 0; }
  reset(): void { this.age = -1; }

  next(view: THREE.Matrix4, key: string, mirror = false) {
    const moved = this.before.elements.some((x, i) => Math.abs(x - view.elements[i]) > 1e-7 * Math.max(1, Math.abs(x)));
    const reset = this.age < 0 || (!moved && this.key !== key);
    const age = mirror || moved ? 0 : reset ? 1 : Math.min(this.age + 1, 18);
    const capture = age === 17, settled = age === 18;
    const phase = mirror || capture || settled ? 0 : moved ? this.frame % 24 + 1 : age;
    const jitter = phase ? new THREE.Vector2(halton(phase, 2) - 0.5, halton(phase, 3) - 0.5) : new THREE.Vector2();
    // Never interpret a signed correction as a colour or carry the last
    // moving frame into the fixed view.
    const fresh = mirror || reset || (moved && this.age > 0) ? 1 : moved ? 0.28 : 1 / age;
    if (!mirror) {
      this.frame++;
      this.age = age;
      this.key = key;
    }
    return { jitter, phase, moved, fresh, capture, settled };
  }
}

export class Nave {
  readonly uniforms: U;
  readonly clusters: Clusters;
  readonly setups: Setup[] = [];
  /** only drawn from within: the open leaves of the door */
  private readonly leaves: Setup[] = [];
  private readonly panes: Setup[] = [];
  /** the outer face of walls and vaults, which only the sun meets */
  private readonly shell: Setup[] = [];
  private readonly cuts = new Map<Setup, number>();
  private books: BookMesh | null = null;
  private bookCount = { triangles: 0, draws: 0 };
  private lamps: Lamps | null = null;
  private waiting: Glimpse[] = [];
  private rough: Glimpse[] = [];
  private tries = 0;
  readonly gl: WebGL2RenderingContext;
  private readonly programs: Record<'shape' | 'cut' | 'depth' | 'glass' | 'picture' | 'through', Program>;
  private readonly eye = new THREE.PerspectiveCamera();
  private readonly quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  private readonly flat = new THREE.Scene();
  private readonly air = new THREE.Scene();
  private readonly shade: THREE.WebGLRenderTarget;
  private readonly atlas: { frame: WebGLFramebuffer; depth: WebGLTexture };
  private made: { g: THREE.WebGLRenderTarget; lit: THREE.WebGLRenderTarget; halves: THREE.WebGLRenderTarget[]; quarters: THREE.WebGLRenderTarget[]; glare: THREE.WebGLRenderTarget[]; past: THREE.WebGLRenderTarget[]; low: THREE.WebGLRenderTarget; under: THREE.WebGLRenderTarget; key: string } | null = null;
  private readonly look: { g: THREE.WebGLRenderTarget; lit: THREE.WebGLRenderTarget; room: THREE.WebGLRenderTarget; done: number };
  private readonly detail?: DomDetail;
  private pictures: { vao: WebGLVertexArrayObject; buffer: WebGLBuffer; count: number; sheet: THREE.Texture } | null = null;
  private shadeFor = '';
  private towards: THREE.Vector3[] = [];
  private readonly passes: Record<'light' | 'mirror' | 'ao' | 'blur' | 'dust' | 'settle' | 'gather' | 'bright' | 'spread' | 'hand' | 'wrap' | 'flame' | 'mote', THREE.RawShaderMaterial>;
  private readonly inv = new THREE.Matrix4();
  private readonly list = new List();
  private readonly other = new List();
  private readonly samples = new Samples();
  /** pixels of the finished picture for each one that is lit, along one side */
  fine = 1;
  /** how much the eyes have opened */
  exposure = 1;
  /** size of the finished picture */
  grid: () => { w: number; h: number } = () => ({ w: 0, h: 0 });
  readonly count = { triangles: 0, draws: 0 };

  /** `place`: from the hall's axes to the world */
  constructor(private readonly renderer: THREE.WebGLRenderer, readonly place: THREE.Matrix4, readonly hall: Hall) {
    if (hall.key === 'dom' || hall.key === 'prunksaal') this.detail = new DomDetail(renderer, hall.key === 'prunksaal');
    this.inv.copy(place).invert();
    const gl = (this.gl = renderer.getContext() as WebGL2RenderingContext);
    this.clusters = new Clusters(gl);
    const books = (code: string) => (hall.paint ? withBooks(code, hall) : code);
    const plain = SHAPE_FRAGMENT.replace('if ( vHigh < uCut ) discard;', '');
    this.programs = {
      shape: Program.acquire(gl, books(SHAPE_VERTEX), books(plain)),
      cut: Program.acquire(gl, books(SHAPE_VERTEX), books(SHAPE_FRAGMENT)),
      depth: Program.acquire(gl, SHAPE_VERTEX, DEPTH_FRAGMENT),
      glass: Program.acquire(gl, GLASS_VERTEX, glass(hall)),
      picture: Program.acquire(gl, PICTURE_VERTEX, PICTURE_FRAGMENT),
      through: Program.acquire(gl, PICTURE_VERTEX, through(hall)),
    };
    const blank = (r: number) => { const t = new THREE.Data3DTexture(new Uint8Array([r, r, r, 128]), 1, 1, 1); t.needsUpdate = true; return t; };
    const [red, green, blue] = hall.glsl.white ?? [1, 1, 1];
    const balance = new THREE.Matrix3().set(red, 0, 0, 0, green, 0, 0, 0, blue);
    const white = new THREE.DataTexture(new Uint8Array([255, 128, 128, 128]), 1, 1);
    white.needsUpdate = true;
    this.shade = new THREE.WebGLRenderTarget(SHADE[0], SHADE[1], { type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
    const depth = new THREE.DepthTexture(SHADE[0], SHADE[1], THREE.UnsignedIntType);
    depth.compareFunction = THREE.LessEqualCompare;
    depth.minFilter = depth.magFilter = THREE.LinearFilter;
    this.shade.depthTexture = depth;

    // the shadows of the lamps: depths only, which three.js would not give without a picture beside them
    const raw = gl.createTexture()!, frame = gl.createFramebuffer()!;
    gl.bindTexture(gl.TEXTURE_2D, raw);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT16, ATLAS, ATLAS);
    for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, raw, 0);
    gl.drawBuffers([gl.NONE]);
    gl.clearDepth(1);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    this.atlas = { frame, depth: raw };
    const lampShade = new THREE.DepthTexture(ATLAS, ATLAS);
    lampShade.compareFunction = THREE.LessEqualCompare;
    Object.assign(renderer.properties.get(lampShade) as object, { __webglTexture: raw, __webglInit: true, __version: 0 });
    renderer.resetState();

    this.uniforms = {
      tBase: v(null), tNor: v(null), tDepth: v(null), uWorld: v(new THREE.Matrix4()),
      uClip: v(new THREE.Matrix4()), uLook: v(new THREE.Matrix3()), uEye: v(new THREE.Vector3()), uPixels: v(new THREE.Vector2(1, 1)), uWide: v(0.001), uFrame: v(0),
      uBath: v(blank(80)), uSuns: v(blank(128)), uSunAt: v(new THREE.Vector3(0, 0, 1)), uSunMix: v(0), uDust: v(null), uBaked: v(0),
      uGrain: v(roughness()), uGlow: v(this.shade.texture), uShade: v(depth), uShadeAt: v(new THREE.Matrix4()), uAo: v(white), uUnder: v(white),
      uLights: v(null), uReach: v(null), uLampShade: v(lampShade), uRoom: v(white), uRooms: v(0),
      uSun: v(new THREE.Vector3(0, 1, 0)), uSunLight: v(new THREE.Color()), uZenith: v(new THREE.Color()), uHorizon: v(new THREE.Color()),
      uLamps: v(1), uTime: v(0), uDay: v(1), uGain: v(1),
    };
    if (hall.paint) this.uniforms.uPaint = v(white);
    if (hall.visitors) this.uniforms.uGuests = v(Array.from({ length: hall.visitors.parties.reduce((n, p) => n + p.who.length, 0) }, () => new THREE.Vector4()));
    const u = this.uniforms, LIGHT = light(hall);
    const pass = (fragmentShader: string, own: U = {}, more: THREE.ShaderMaterialParameters = {}) =>
      new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: WHOLE_VERTEX, fragmentShader, depthTest: false, depthWrite: false, uniforms: own as THREE.ShaderMaterialParameters['uniforms'], ...more });
    const { tNor, tDepth, uWorld, uLook, uFrame, uTime, uLamps, uEye, uShade, uGlow, uShadeAt, uSun, uSunLight, uGrain, uBath, uClip, uPixels } = u;
    const uReach = v(new THREE.Vector2(NEAR, FAR)), vec2 = () => v(new THREE.Vector2());
    const add: THREE.ShaderMaterialParameters = { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, transparent: true, side: THREE.DoubleSide };
    this.passes = {
      light: pass(LIGHT, u, { defines: { TAPS: 6, SOFT: 2 } }),
      mirror: pass(LIGHT, { ...u, uAo: v(null), uDust: v(null), uUnder: v(null), uRoom: v(null), uRooms: v(0) }, { defines: { TAPS: 2, SOFT: 1, MIRROR: 1 } }),
      ao: pass(AO, { tDepth, tNor, uLook, uFrame, uReach, uPixels: vec2(), uLens: vec2(), uShift: vec2() }),
      blur: pass(BLUR, { tPicture: v(null), tDepth, uWay: vec2(), uReach }),
      dust: pass(dust(hall), { tDepth, uWorld, uShadeAt, uShade, uGlow, uGrain, uBath, uEye, uSun, uSunLight, uDaylight: v(new THREE.Color()), uTime, uFrame, uLamps }),
      settle: pass(SETTLE, { tPicture: v(null), uWay: vec2() }),
      gather: pass(GATHER, { tNow: v(null), tBefore: v(null), tDepth, uBefore: v(new THREE.Matrix4()), uInner: vec2(), uOuter: vec2(), uJitter: vec2(), uFresh: v(1), uCorrection: v(0), uExposure: v(1), uLoose: v(1.2) }),
      bright: pass(BRIGHT, { tPicture: v(null), uPixels: vec2(), uExposure: v(1) }),
      spread: pass(SPREAD, { tPicture: v(null), uWay: vec2() }),
      hand: pass(HAND, { uBalance: v(balance), tPicture: v(null), tMore: v(null), tDepth, tNor, uLook, uCity: vec2(), uOuter: vec2(), uMore: v(0.16), uGain: u.uGain, uSharp: v(0.3), uExposure: v(1), uReach }, { depthTest: true, depthWrite: true, depthFunc: THREE.LessEqualDepth, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }),
      wrap: pass(WRAP, { tPicture: v(null) }),
      flame: pass(FLAME_FRAGMENT, { uClip, uEye, uTime, tDepth, uPixels, uReach, uBright: v(9), uChandeliers: v(1) }, { ...add, vertexShader: FLAME_VERTEX }),
      mote: pass(MOTE_FRAGMENT, { uClip, uEye, uTime, tDepth, uPixels, uReach, uShadeAt, uShade, uGlow, uSun, uSunLight, uBath, uLamps, uFar: v(1) }, { ...add, vertexShader: moteVertex(hall) }),
    };
    const g = this.canvases(FACE * 3, FACE * 2);
    this.look = {
      g, lit: this.canvas(FACE * 3, FACE * 2),
      room: this.canvas(512, 512, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }),
      done: 0,
    };
    this.quad.frustumCulled = false;
    this.flat.add(this.quad);
    this.eye.matrixAutoUpdate = this.eye.matrixWorldAutoUpdate = false;
    this.flat.matrixWorldAutoUpdate = this.air.matrixWorldAutoUpdate = false;
  }

  private canvas(w: number, h: number, more: THREE.RenderTargetOptions = {}): THREE.WebGLRenderTarget {
    return new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...more });
  }
  /** colour with stuff, direction with relief, depth */
  private canvases(w: number, h: number): THREE.WebGLRenderTarget {
    const g = new THREE.WebGLRenderTarget(w, h, { count: 2, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const t = g.textures[1];
    t.format = THREE.RGBAIntegerFormat;
    t.type = THREE.UnsignedShortType;
    t.internalFormat = 'RGBA16UI';
    g.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    g.depthTexture.minFilter = g.depthTexture.magFilter = THREE.NearestFilter;
    return g;
  }

  // ------------------------------------------------------------ what stands in it

  /** `room`: all that never moves; `door`: leaves of the door, which the city draws by itself for somebody outside */
  furnish(room: { stone: Array<{ shape: Shape; place?: THREE.Matrix4 }>; panes: Shape; door: Shape; shell: Shape; books?: BookMesh | null }, lights: Light[], flames: Flame[], pictures: Float32Array, sheet: THREE.Texture): void {
    this.setups.push(...room.stone.map((s) => setup(s.shape, s.place)));
    this.books = room.books ?? null;
    this.panes.push(setup(room.panes));
    this.leaves.push(setup(room.door));
    this.shell.push(setup(room.shell));
    this.lamps = new Lamps(lights, this.hall);
    this.uniforms.uLights.value = this.lamps.texture;
    this.uniforms.uReach.value = this.lamps.reach;
    const { gl } = this;
    const vao = gl.createVertexArray()!, buffer = gl.createBuffer()!;
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, pictures, gl.STATIC_DRAW);
    [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 2, 32]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o); });
    gl.bindVertexArray(null);
    this.renderer.initTexture(sheet);
    this.renderer.resetState();
    this.pictures = { vao, buffer, count: pictures.length / 10, sheet };

    const cloud = (name: string, data: Float32Array, m: THREE.Material) => {
      const g = new THREE.InstancedBufferGeometry(), q = this.quad.geometry;
      g.setAttribute('position', q.getAttribute('position'));
      g.setIndex(q.index);
      g.setAttribute(name, new THREE.InstancedBufferAttribute(data, 4));
      g.instanceCount = data.length / 4;
      const mesh = new THREE.Mesh(g, m);
      mesh.frustumCulled = mesh.matrixAutoUpdate = false;
      this.air.add(mesh);
    };
    cloud('aFlame', new Float32Array(flames.flatMap((f) => [...f.at, f.h])), this.passes.flame);
    let s = 5;
    const random = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    cloud('aMote', Float32Array.from({ length: 4 * 2600 }, random), this.passes.mote);
  }
  /** fetches the hall's own picture and puts it together, a strip at a time */
  async paper(base: string): Promise<void> {
    const t = await paper(this.renderer, base, this.hall.paint!, () => this.gone);
    if (t && !this.gone) this.uniforms.uPaint.value = t; else t?.dispose();
  }
  private gone = false;
  /** a statue; `cut`: what lies below, in its own measure, is not there */
  stand(shape: Shape, place: THREE.Matrix4, tint: THREE.Vector4, cut = -Infinity): void {
    const s = setup(shape, place, tint);
    this.setups.push(s);
    if (cut > -1e9) this.cuts.set(s, cut);
  }
  private guests: Guests | null = null;
  /** `free`: whether one can stand somewhere on the hall's floor */
  invite(free: (x: number, z: number) => boolean): void {
    const { visitors } = this.hall;
    if (visitors && citizensReady()) this.guests = new Guests(visitors, visitors.floor, free, this.uniforms.uGuests.value as THREE.Vector4[]);
  }
  /** `eye`: whom the visitors make way for */
  stroll(dt: number, eye: THREE.Vector3): void { this.guests?.step(dt, eye); }
  light(b: Baked): void {
    const grid = (data: Uint8Array | Uint16Array, [w, h, d]: readonly number[]) => {
      const t = new THREE.Data3DTexture(data as Uint8Array<ArrayBuffer>, w, h, d);
      t.format = THREE.RGBAFormat;
      if (data instanceof Uint16Array) t.type = THREE.HalfFloatType;
      t.minFilter = t.magFilter = THREE.LinearFilter;
      t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping;
      t.unpackAlignment = 1;
      t.needsUpdate = true;
      t.onUpdate = () => {
        free(data);
        (t.image as { data: unknown }).data = null;
      };
      return t;
    };
    const u = this.uniforms;
    const half = Uint16Array.from({ length: 256 }, (_, i) => THREE.DataUtils.toHalfFloat(i / 255));
    const all = [b.sky.light, b.lamps.light, b.sky.dir, b.lamps.dir], n = b.sky.light.length, bath = new Uint16Array(4 * n);
    all.forEach((a, k) => { if (a instanceof Uint16Array) bath.set(a, k * n); else for (let i = 0; i < n; i++) bath[k * n + i] = half[a[i]]; });
    const [w, h, d] = this.hall.box.cells, [cw, ch, cd] = this.hall.box.coarse;
    (u.uBath.value as THREE.Texture).dispose();
    (u.uSuns.value as THREE.Texture).dispose();
    u.uBath.value = grid(bath, [w, h, 4 * d]);
    u.uSuns.value = grid(b.suns, [cw, ch, cd * b.towards.length]);
    this.towards = b.towards.map((d) => new THREE.Vector3().fromArray(d));
    u.uBaked.value = 1;
  }

  /** where somebody stands, in the hall's axes */
  local(p: THREE.Vector3): THREE.Vector3 {
    return p.clone().applyMatrix4(this.inv);
  }

  /** `lamps`: 0 off .. 1 */
  setMoment(m: Moment, lamps: number): void {
    const u = this.uniforms;
    const sun = (u.uSun.value as THREE.Vector3).copy(m.sun).transformDirection(this.inv);
    // seen from inside, sky and sun are what they are outside
    (u.uSunLight.value as THREE.Color).copy(m.sunLight).multiplyScalar(1 - m.night);
    (u.uZenith.value as THREE.Color).copy(m.zenith);
    (u.uHorizon.value as THREE.Color).copy(m.horizon);
    u.uTime.value = m.time % 3600;
    // Light from the glass follows the baked visibility and direction.
    // Keep the recesses in shadow when the nave is bright.
    const day = 1 - THREE.MathUtils.smoothstep(m.night, 0, 0.8);
    u.uDay.value = (1 - 0.75 * m.night) * THREE.MathUtils.lerp(1, this.hall.windowGain ?? 1, day);
    u.uLamps.value = lamps;
    // A single white for the whole hall, independent of what fills the frame.
    const balance = this.hall.glsl.balance;
    if (balance) {
      const [day, night] = balance, to = (this.passes.hand.uniforms.uBalance.value as THREE.Matrix3).elements;
      for (let i = 0; i < 9; i++) to[i] = THREE.MathUtils.lerp(day.elements[i], night.elements[i], m.night);
    }
    // The hanging LED candles have a separate dimmer. The altar and votive
    // candles stay lit, as do the spots which pick out the carvings by day.
    const chandeliers = THREE.MathUtils.lerp(this.hall.dayChandeliers ?? 1, 1, m.night);
    this.lamps?.flicker(m.time % 3600, chandeliers);
    this.passes.flame.uniforms.uChandeliers.value = chandeliers * chandeliers;
    (this.passes.dust.uniforms.uDaylight.value as THREE.Color).copy(m.zenith).lerp(m.horizon, 0.55).multiplyScalar(u.uDay.value as number);
    if (this.towards.length) {
      // the two baked directions closest to the sun
      const near = this.towards.map((d, i): [number, number] => [Math.acos(Math.min(1, d.dot(sun))), i]).sort((a, b) => a[0] - b[0]);
      const [a, b] = near[0][1] < near[1][1] ? [near[0], near[1]] : [near[1], near[0]];
      (u.uSunAt.value as THREE.Vector3).set(a[1], b[1], this.towards.length);
      u.uSunMix.value = a[0] / Math.max(1e-4, a[0] + b[0]);
    }
  }

  // ------------------------------------------------------------ passes

  private paint(m: THREE.RawShaderMaterial, to: THREE.WebGLRenderTarget | null): void {
    this.quad.material = m;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.flat, this.eye);
  }
  /** what all drawing past three.js needs; `renderer.resetState()` ends it */
  private begin(): WebGL2RenderingContext {
    const { gl } = this;
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.STENCIL_TEST);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.colorMask(true, true, true, true);
    return gl;
  }
  /** shapes into colour, direction and depth. `floor`: only what stands higher */
  private shapes(list: List, clip: THREE.Matrix4, floor = -Infinity): void {
    const { gl, programs: P } = this;
    let now: Program | null = null;
    this.clusters.draw(list, (s) => {
      const cut = Math.max(this.cuts.get(s) ?? -Infinity, s.tint.w < 0 ? floor : -Infinity);
      const p = cut > -1e9 ? P.cut : P.shape;
      if (now !== p) { gl.useProgram(p.program); p.matrix('uClip', clip); now = p; }
      p.matrix('uPlace', s.place);
      gl.uniform4f(p.of('uTint'), s.tint.x, s.tint.y, s.tint.z, s.tint.w);
      if (p === P.cut) gl.uniform1f(p.of('uCut'), cut);
    });
    if (this.books) this.bookCount = this.books.draw(floor > -1e9 ? P.cut : P.shape, clip, floor);
    else this.bookCount = { triangles: 0, draws: 0 };
    this.hang(P.picture, clip);
    this.count.draws++;
  }
  /** all that comes off the sheet of pictures */
  private hang(p: Program, clip: THREE.Matrix4): void {
    const { gl, pictures } = this;
    if (!pictures) return;
    gl.useProgram(p.program);
    p.matrix('uClip', clip);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, (this.renderer.properties.get(pictures.sheet) as { __webglTexture: WebGLTexture }).__webglTexture);
    gl.uniform1i(p.of('uSheet'), 0);
    if (p === this.programs.picture) this.detail?.bind(gl, p);
    gl.bindVertexArray(pictures.vao);
    gl.drawArrays(gl.TRIANGLES, 0, pictures.count);
    gl.bindVertexArray(null);
  }
  private depths(list: List, clip: THREE.Matrix4): void {
    const { gl } = this, p = this.programs.depth;
    gl.useProgram(p.program);
    p.matrix('uClip', clip);
    this.clusters.draw(list, (s) => p.matrix('uPlace', s.place));
    this.books?.drawDepth(p, clip);
  }
  private wipe(): void {
    const { gl } = this;
    gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]);
    gl.clearBufferuiv(gl.COLOR, 1, [32768, 32768, 32896, 65280]);
    gl.clearBufferfv(gl.DEPTH, 0, [1]);
  }

  /** shadows and colours that the sun throws through the windows; drawn again when it has moved */
  private castSun(): void {
    const u = this.uniforms;
    const sun = u.uSun.value as THREE.Vector3;
    if ((u.uSunLight.value as THREE.Color).g < 0.003 && this.shadeFor) return;
    const key = `${sun.x.toFixed(3)} ${sun.y.toFixed(3)} ${sun.z.toFixed(3)} ${this.setups.length}`;
    if (key === this.shadeFor) return;
    this.shadeFor = key;
    // the longer side of the picture along the hall
    const mid = new THREE.Vector3(...this.hall.sun.mid);
    const along = new THREE.Vector3(1, 0, 0).addScaledVector(sun, -sun.x).normalize();
    const up = new THREE.Vector3().crossVectors(sun, along);
    const view = new THREE.Matrix4().makeBasis(along, up, sun).setPosition(mid).invert();
    const lo = new THREE.Vector3(1e9, 1e9, 1e9), hi = lo.clone().negate();
    const q = new THREE.Vector3();
    for (const c of this.hall.sun.corners) {
      q.set(...c).applyMatrix4(view);
      lo.min(q);
      hi.max(q);
    }
    const clip = new THREE.Matrix4().makeOrthographic(lo.x - 1, hi.x + 1, hi.y + 1, lo.y - 1, -hi.z - 1, -lo.z + 1).multiply(view);
    (u.uShadeAt.value as THREE.Matrix4).set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(clip);
    this.renderer.setRenderTarget(this.shade);
    const gl = this.begin();
    gl.clearColor(1, 1, 1, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.2, 2);
    gl.colorMask(false, false, false, false);
    const look: View = { clip, eye: null, pixels: SHADE[0] / (hi.x - lo.x + 2), slack: 0.8 };
    this.depths(this.clusters.select(this.other.clear(), [...this.setups, ...this.shell], look), clip);
    gl.colorMask(true, true, true, true);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.depthMask(false);
    const p = this.programs.glass;
    gl.useProgram(p.program);
    p.matrix('uClip', clip);
    this.clusters.draw(this.clusters.select(this.other.clear(), this.panes, look), (s) => { p.matrix('uPlace', s.place); gl.uniform4f(p.of('uTint'), 0, 0, 0, -1); });
    this.hang(this.programs.through, clip);
    this.renderer.resetState();
  }
  /** some of the views from lamps that are still missing; afterwards each again, as fine as its picture can show */
  private castLamps(many: number, eye: THREE.Vector3 | null = null): void {
    let next = this.waiting.splice(0, many);
    if (!next.length && eye && this.rough.length) {
      if (!this.tries) this.rough.sort((a, b) => b.eye.distanceToSquared(eye) - a.eye.distanceToSquared(eye));
      const g = this.rough[this.rough.length - 1];
      this.clusters.select(this.other.clear(), this.setups, { clip: g.clip, eye: g.eye, pixels: g.pixels, slack: 0.8, near: g.near, ask: true, worth: 0.05 });
      if (this.other.missing && ++this.tries < 120) return;
      this.tries = 0;
      this.rough.pop();
      next = [g];
    }
    if (!next.length) return;
    const gl = this.begin();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.atlas.frame);
    gl.enable(gl.SCISSOR_TEST);
    gl.enable(gl.POLYGON_OFFSET_FILL);
    gl.polygonOffset(1.5, 1);
    gl.clearDepth(1);
    for (const g of next) {
      gl.viewport(g.x, g.y, g.side, g.side);
      gl.scissor(g.x, g.y, g.side, g.side);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      this.depths(this.clusters.select(this.other.clear(), this.setups, { clip: g.clip, eye: g.eye, pixels: g.pixels, slack: 0.8, near: g.near }), g.clip);
    }
    gl.disable(gl.POLYGON_OFFSET_FILL);
    this.renderer.resetState();
  }
  /** One look of one of the places mirror images are taken from; after all of them it starts again, as light changes. */
  private capture(): void {
    const { look, lamps, uniforms: u } = this;
    if (!lamps) return;
    const n = lamps.places.length, i = look.done % (n * 6), at = lamps.places[Math.floor(i / 6)], face = i % 6;
    const g = CUBE[face], x = (face % 3) * FACE, y = Math.floor(face / 3) * FACE;
    const a = (FAR + NEAR) / (FAR - NEAR), b = (-2 * FAR * NEAR) / (FAR - NEAR);
    const [r, up, f] = g;
    const row = (w: number[]) => -(w[0] * at.x + w[1] * at.y + w[2] * at.z);
    const clip = new THREE.Matrix4().set(...(r as [number, number, number]), row(r), ...(up as [number, number, number]), row(up), a * f[0], a * f[1], a * f[2], a * row(f) + b, f[0], f[1], f[2], row(f));
    look.g.viewport.set(x, y, FACE, FACE);
    look.g.scissor.set(x, y, FACE, FACE);
    look.g.scissorTest = true;
    this.renderer.setRenderTarget(look.g);
    this.begin();
    this.wipe();
    this.shapes(this.clusters.select(this.other.clear(), this.everything(at), { clip, eye: at, pixels: FACE / 2, slack: 1, ask: true, worth: 0.02 }), clip);
    this.renderer.resetState();
    look.lit.viewport.set(x, y, FACE, FACE);
    this.lightInto(this.passes.mirror, look.g, look.lit, clip, at, FACE, FACE, 2 / FACE);
    if (face === 5) {
      const k = Math.floor(i / 6);
      this.passes.wrap.uniforms.tPicture.value = look.lit.texture;
      look.room.viewport.set((k % 4) * FACE, Math.floor(k / 4) * FACE, FACE, FACE);
      this.paint(this.passes.wrap, look.room);
    }
    look.done++;
    if (look.done === n * 6) { u.uRoom.value = look.room.texture; u.uRooms.value = n; }
  }
  private everything(eye: THREE.Vector3): Setup[] {
    return [...this.setups, ...this.panes, ...(this.hall.leaves(eye) ? this.leaves : [])];
  }
  private lightInto(m: THREE.RawShaderMaterial, g: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, clip: THREE.Matrix4, eye: THREE.Vector3, w: number, h: number, wide: number): void {
    const u = this.uniforms;
    [u.tBase.value, u.tNor.value] = g.textures;
    u.tDepth.value = g.depthTexture;
    (u.uWorld.value as THREE.Matrix4).copy(clip).invert();
    (u.uEye.value as THREE.Vector3).copy(eye);
    (u.uPixels.value as THREE.Vector2).set(w, h);
    u.uWide.value = wide;
    this.paint(m, to);
  }

  private fit(w: number, h: number, W: number, H: number): NonNullable<Nave['made']> {
    const key = `${w} ${h} ${W} ${H}`;
    if (this.made?.key === key) return this.made;
    this.release();
    const [a, b] = [Math.ceil(w / 2), Math.ceil(h / 2)], [c, d] = [Math.ceil(w / 4), Math.ceil(h / 4)], [e, f] = [Math.ceil(W / 4), Math.ceil(H / 4)];
    const ao = { type: THREE.UnsignedByteType };
    this.samples.reset();
    this.shadeFor ||= '';
    return (this.made = {
      key, g: this.canvases(w, h), lit: this.canvas(w, h),
      halves: [this.canvas(a, b, ao), this.canvas(a, b, ao)], quarters: [this.canvas(c, d), this.canvas(c, d)], glare: [this.canvas(e, f), this.canvas(e, f)],
      past: [this.canvas(W, H), this.canvas(W, H)],
      low: this.canvases(a, b), under: this.canvas(a, b, { generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }),
    });
  }
  /** Fetches what must be there from the start and draws the shadows of the lamps, a little in each frame; true when that is done. */
  warm(megabytes: number): boolean {
    const all = [...this.setups, ...this.panes, ...this.leaves, ...this.shell];
    if (!this.based) {
      let there = true;
      for (const s of new Set(all.map((x) => x.shape))) {
        const error = COARSE / Math.max(...all.filter((x) => x.shape === s).map((x) => x.scale));
        this.clusters.want(s, error);
        there &&= this.clusters.has(s, error);
      }
      this.clusters.step(megabytes);
      this.renderer.resetState();
      if (!there) return false;
      this.based = true;
      this.waiting = [...(this.lamps?.glimpses ?? [])];
      this.rough = [...this.waiting];
    }
    const auto = this.renderer.autoClear;
    this.renderer.autoClear = false;
    this.castLamps(10);
    this.renderer.setRenderTarget(null);
    this.renderer.autoClear = auto;
    return !this.waiting.length;
  }
  private based = false;
  private cameraView(camera: THREE.PerspectiveCamera, targetHeight: number, slack: number, ask: boolean): { eye: THREE.Vector3; view: View } {
    const eye = this.local(new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld));
    const mat = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, this.place), p = camera.projectionMatrix.elements, lensY = 1 / p[5];
    const straight = new THREE.Matrix4().set(p[0], 0, 0, 0, 0, p[5], 0, 0, 0, 0, -(FAR + NEAR) / (FAR - NEAR), (-2 * FAR * NEAR) / (FAR - NEAR), 0, 0, -1, 0).multiply(mat);
    return { eye, view: { clip: straight, eye, pixels: (targetHeight * this.fine) / 2 / lensY, slack, ask, near: NEAR } };
  }
  /** How many in-frustum interior pages within `maxDist` m are still missing at `slack`; asks for them in one parallel wave when `ask` is true. */
  nearMissing(camera: THREE.PerspectiveCamera, targetHeight: number, maxDist = 80, slack = 0.9, ask = true): number {
    const { eye, view } = this.cameraView(camera, targetHeight, slack, ask);
    return this.clusters.prefetchView(this.everything(eye), view, maxDist);
  }
  /** Aggressively fetches and uploads in-frustum fine interior pages (such as the pulpit) behind the loading veil. */
  warmView(megabytes: number, camera: THREE.PerspectiveCamera, targetHeight: number): void {
    this.nearMissing(camera, targetHeight, 80, 0.9, true);
    this.clusters.step(megabytes, false, true);
    this.renderer.resetState();
  }
  /** asks for the shader programs; they are ready when it is done */
  async compile(target: THREE.WebGLRenderTarget): Promise<void> {
    const keep = this.renderer.getRenderTarget();
    const jobs: Array<Promise<unknown>> = [];
    for (const [name, m] of Object.entries(this.passes)) {
      const s = new THREE.Scene(), one = this.quad.clone();
      one.material = m;
      s.add(one);
      this.renderer.setRenderTarget(name === 'hand' ? target : this.look.lit);
      jobs.push(this.renderer.compileAsync(s, this.eye));
    }
    this.renderer.setRenderTarget(keep);
    await Promise.all(jobs);
    await Promise.all(Object.values(this.programs).map(p => p.check()));
    // three.js only grumbles where a program did not come out, and draws nothing with it
    for (const [name, m] of Object.entries(this.passes)) {
      heed(this.renderer, name, m);
    }
  }
  dispose(): void {
    this.gone = true;
    this.guests?.dispose();
    this.release();
    this.detail?.dispose();
    this.books?.dispose();
    this.clusters.dispose();
    this.lamps?.dispose();
    const { gl } = this;
    for (const p of Object.values(this.programs)) p.release();
    gl.deleteFramebuffer(this.atlas.frame);
    gl.deleteTexture(this.atlas.depth);
    if (this.pictures) { gl.deleteVertexArray(this.pictures.vao); gl.deleteBuffer(this.pictures.buffer); this.pictures.sheet.dispose(); }
    for (const t of [this.shade, this.look.g, this.look.lit, this.look.room]) { t.depthTexture?.dispose(); t.dispose(); }
    for (const k of ['uBath', 'uSuns', 'uGrain', 'uPaint']) (this.uniforms[k]?.value as THREE.Texture | null)?.dispose();
    for (const m of Object.values(this.passes)) m.dispose();
    for (const m of this.air.children) (m as THREE.Mesh).geometry.dispose();
    this.renderer.resetState();
  }
  /** the pictures between, while nobody is near */
  release(): void {
    const m = this.made;
    if (!m) return;
    for (const t of [m.g, m.lit, ...m.halves, ...m.quarters, ...m.glare, ...m.past, m.low, m.under]) { t.depthTexture?.dispose(); t.dispose(); }
    this.made = null;
  }

  /**
   * Into `target`, over what is there already, in front of or behind it by its depths. `door`: only this part of the picture,
   * in pixels, as when one looks in from the square.
   */
  render(target: THREE.WebGLRenderTarget, camera: THREE.PerspectiveCamera, door: THREE.Vector4 | null = null): void {
    const { renderer, uniforms: u, passes, clusters } = this;
    const grid = this.grid(), W = grid.w || target.width, H = grid.h || target.height;
    const [w, h] = [Math.round(W * this.fine), Math.round(H * this.fine)];
    const m = this.fit(w, h, W, H);
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    clusters.step(2.5, this.samples.moving);
    renderer.resetState();
    this.castSun();
    const eye = this.local(new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld));
    this.detail?.near(eye);
    this.castLamps(4, eye);
    if (!door || this.look.done < this.hall.places.length * 6) this.capture();

    const view = new THREE.Matrix4().multiplyMatrices(camera.matrixWorldInverse, this.place);
    const p = camera.projectionMatrix.elements;
    const lens = new THREE.Vector2(1 / p[0], 1 / p[5]);
    const straight = new THREE.Matrix4().set(p[0], 0, 0, 0, 0, p[5], 0, 0, 0, 0, -(FAR + NEAR) / (FAR - NEAR), (-2 * FAR * NEAR) / (FAR - NEAR), 0, 0, -1, 0).multiply(view);
    const pixels = h / 2 / lens.y;
    // Select from the true frustum. Neither subpixel offsets nor pages arriving
    // for a lamp or mirror should restart a settled picture.
    const frustum = door ? partOf(door, target.width, target.height).multiply(straight) : straight;
    clusters.select(this.list.clear(), this.everything(eye), { clip: frustum, eye, pixels, slack: 0.9, ask: true });
    const key = [!!door, this.shadeFor, u.uDay.value, u.uLamps.value, u.uRooms.value, this.list.n, this.list.triangles].join();
    const { jitter, phase, fresh, moved, capture, settled } = this.samples.next(straight, key);
    const shift = new THREE.Vector2((2 * jitter.x) / w, (2 * jitter.y) / h);
    const clip = new THREE.Matrix4().set(1, 0, 0, shift.x, 0, 1, 0, shift.y, 0, 0, 1, 0, 0, 0, 0, 1).multiply(straight);
    (u.uLook.value as THREE.Matrix3).setFromMatrix4(view);
    u.uFrame.value = phase;

    // through a door only what lies behind it
    const cut = (t: THREE.WebGLRenderTarget) => {
      t.scissorTest = !!door;
      if (door) t.scissor.set(Math.floor((door.x / target.width) * t.width) - 2, Math.floor((door.y / target.height) * t.height) - 2, Math.ceil((door.z / target.width) * t.width) + 4, Math.ceil((door.w / target.height) * t.height) + 4);
    };
    // the room upside down under the floor
    const level = this.hall.mirror(eye);
    const { low, under } = m;
    for (const t of [low, under]) cut(t);
    if (eye.y > level) {
      const down = straight.clone().multiply(new THREE.Matrix4().set(1, 0, 0, 0, 0, -1, 0, 2 * level, 0, 0, 1, 0, 0, 0, 0, 1)), from = new THREE.Vector3(eye.x, 2 * level - eye.y, eye.z);
      renderer.setRenderTarget(low);
      this.begin();
      this.wipe();
      this.shapes(clusters.select(this.other.clear(), this.everything(from), { clip: door ? partOf(door, target.width, target.height).multiply(down) : down, eye: from, pixels: low.height / 2 / lens.y, slack: 1.5, ask: true, worth: 0.3 }), down, level + 0.03);
      if (this.guests) { renderer.resetState(); renderer.setRenderTarget(low); this.guests.draw(renderer, this.eye, down, from); }
      renderer.resetState();
      this.lightInto(passes.mirror, low, under, down, from, low.width, low.height, (2 * lens.y) / low.height);
    }

    // what is seen
    for (const t of [m.g, m.lit, ...m.halves, ...m.quarters, ...m.past]) cut(t);
    renderer.setRenderTarget(m.g);
    this.begin();
    this.wipe();
    this.shapes(this.list, clip);
    this.count.triangles = this.list.triangles + this.bookCount.triangles;
    this.count.draws = this.list.n + this.bookCount.draws;
    renderer.resetState();
    if (this.guests) { renderer.setRenderTarget(m.g); this.guests.draw(renderer, this.eye, clip, eye); renderer.resetState(); }

    // near things shade each other
    u.tNor.value = m.g.textures[1];
    u.tDepth.value = m.g.depthTexture;
    (u.uWorld.value as THREE.Matrix4).copy(clip).invert();
    (u.uEye.value as THREE.Vector3).copy(eye);
    (u.uClip.value as THREE.Matrix4).copy(clip);
    const [a, b] = m.halves;
    const ao = passes.ao.uniforms;
    ao.uPixels.value.set(a.width, a.height);
    ao.uLens.value.copy(lens);
    ao.uShift.value.copy(shift);
    this.paint(passes.ao, a);
    const smooth = (pass: THREE.RawShaderMaterial, one: THREE.WebGLRenderTarget, two: THREE.WebGLRenderTarget, by = 1) => {
      for (const [from, to, x, y] of [[one, two, by / one.width, 0], [two, one, 0, by / one.height]] as const) {
        pass.uniforms.tPicture.value = from.texture;
        pass.uniforms.uWay.value.set(x, y);
        this.paint(pass, to);
      }
    };
    smooth(passes.blur, a, b);
    // beams in the dust
    const [d0, d1] = m.quarters;
    this.paint(passes.dust, d0);
    smooth(passes.settle, d0, d1);
    u.uDust.value = d0.texture;
    u.uAo.value = a.texture;
    u.uUnder.value = under.texture;
    this.lightInto(passes.light, m.g, m.lit, clip, eye, w, h, ((2 * lens.y) / h) * (0.55 + 0.45 * this.fine) * 0.8);

    // flames and dust
    passes.mote.uniforms.uFar.value = 0.5 / lens.y;
    renderer.setRenderTarget(m.lit);
    renderer.render(this.air, this.eye);

    // the pictures before this one help to make it
    const G = passes.gather.uniforms, [now, old] = m.past;
    G.tNow.value = m.lit.texture;
    G.tBefore.value = old.texture;
    G.uBefore.value.copy(straight).invert().premultiply(this.samples.before);
    G.uInner.value.set(w, h);
    G.uOuter.value.set(W, H);
    G.uJitter.value.copy(jitter);
    G.uFresh.value = fresh;
    G.uCorrection.value = capture ? -1 : settled ? 1 : 0;
    G.uLoose.value = moved ? 1.25 : 0;
    G.uExposure.value = this.exposure;
    this.paint(passes.gather, now);
    if (!settled) m.past.reverse();
    this.samples.before.copy(straight);

    // the glare of windows and flames
    const [g0, g1] = m.glare;
    passes.bright.uniforms.tPicture.value = capture ? old.texture : now.texture;
    passes.bright.uniforms.uPixels.value.set(W, H);
    passes.bright.uniforms.uExposure.value = this.exposure;
    this.paint(passes.bright, g0);
    const px = Math.max(1, g0.height / 420);
    smooth(passes.spread, g0, g1, px);
    smooth(passes.spread, g0, g1, px * 2.7);
    const hand = passes.hand.uniforms;
    hand.tPicture.value = capture ? old.texture : now.texture;
    hand.tMore.value = g0.texture;
    hand.uCity.value.set(camera.near, camera.far);
    hand.uOuter.value.set(W, H);
    hand.uExposure.value = this.exposure;
    target.scissorTest = !!door;
    if (door) target.scissor.copy(door);
    this.paint(passes.hand, target);
    target.scissorTest = false;
    renderer.setRenderTarget(target);
    renderer.autoClear = auto;
  }
}

/** right, up and ahead of the six looks, in the order the shaders know */
const CUBE: number[][][] = [
  [[0, 0, -1], [0, 1, 0], [1, 0, 0]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]],
  [[1, 0, 0], [0, 0, -1], [0, 1, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]],
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 1, 0], [0, 0, -1]],
];
