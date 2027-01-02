import * as THREE from 'three';
import { free } from '../../render/free';
import type { Area, DetailView, Ring } from '../../render/detail';
import { WIDE } from './format';
import type { Grown, Lists } from './flora.worker';
import { Torn } from './torn';
import { G } from '../../render/shading';
import { Wind, wind } from './wind';
import { request } from '../../render/programs';
import { AMBIENT_FRAGMENT, coarse, FEW, FEW_SHADED, flora, needleLayers, share, type Skin } from './materials';

/**
 * All grown trees as one: their shoots and branches lie in textures, once for every model, and the shaders fetch them by their number. For every
 * picture a list is made of what each tree in sight needs at its size, in portions of a few hundred shoots or pieces of branches; portions of
 * about the same length are drawn in one go, whatever the tree, the nearest first.
 */

/** corners and triangles that repeat for every shoot or piece of a branch, and how many of those are drawn at once at most */
interface Pattern { corners: number; index: number[]; most: number; from: number; sizes: number[]; /** how many sides and rings it has, for the shader */ form: [number, number]; /** close by a shoot is so many sprigs */ kids?: number; /** has no depth drawn before it: it spares dots where leaves lie deep, and costs corners */ cuts?: boolean }
const grid = (across: number, up: number, most: number, steps: number, ratio: number): Pattern => {
  const index: number[] = [], w = across + 1;
  // the diagonals of a leaf meet in its middle, so that both halves bend alike
  for (let y = 0; y < up; y++) for (let x = 0; x < across; x++) {
    const a = y * w + x, b = a + 1, c = a + w, d = c + 1;
    index.push(...((x + y) % 2 ? [a, b, c, b, d, c] : [a, b, d, a, d, c]));
  }
  return { corners: w * (up + 1), index, most, from: 0, sizes: Array.from({ length: steps }, (_, i) => Math.round(most * ratio ** i)), form: [across, up] };
};
const FLAT = grid(1, 1, 1024, 13, 0.7), BENT = grid(2, 2, 512, 5, 0.5), RIBBON = FLAT, LIMB = grid(5, 2, 192, 4, 0.5), TRUNK = grid(12, 3, 32, 1, 1);
/** sprigs to a shoot */
const KIDS = 5;
const SPRIG: Pattern = { ...BENT, kids: KIDS, cuts: true }, SPRIG_FLAT: Pattern = { ...FLAT, kids: KIDS, cuts: true };
/** crowns of a few dots, seen on foot */
const FAR: Pattern = { ...FLAT, cuts: true };
const PATTERNS = [FLAT, BENT, SPRIG, SPRIG_FLAT, FAR, LIMB, TRUNK];
let indices: THREE.BufferAttribute | undefined;
const indexOf = (): THREE.BufferAttribute => {
  if (indices) return indices;
  const all: number[] = [];
  for (const p of PATTERNS) {
    if (p.cuts) {
      p.from = (p === SPRIG ? BENT : FLAT).from;
      continue;
    }
    p.from = all.length;
    for (let i = 0; i < p.most; i++) for (const c of p.index) all.push(i * p.corners + c);
  }
  return (indices = new THREE.BufferAttribute(Uint16Array.from(all), 1));
};

/** corners in one draw at most; see render/meter.ts */
const LOT = 1.5e6;
/** drawn width of a shoot in pixels from which it is drawn as its sprigs, and from which those are bent: every triangle costs, seen or not */
const NEAR = 60, CURL = 260;
/** drawn thickness from which a bough and a trunk are round; thinner ones are ribbons that face the eye */
const ROUND = 7, STOUT = 16;
const LEAVES = 40, WOOD = 28;
/** on foot: metres within which trees learn at once whether houses hide them, and how many of the others may ask for one picture */
const ASK_NEAR = 150, ASKS = 250;
/** crowns that hide what lies behind them on foot: the picture in so many fields across and down, and how many crowns have to lie one behind the other there */
const ACROSS = 72, DOWN = 40, LAYERS = 3;

/** the meshes that draw one list */
class Pass {
  readonly leaves: THREE.Mesh[] = [];
  readonly wood: THREE.Mesh[] = [];
  /** the leaves once more, drawn before all else and into the depth only: of leaves and houses behind them nothing is then lit, and the picture itself needs to cut nothing out */
  readonly veils: THREE.Mesh[] = [];
  /** what is thinner than a dot, in winter: twigs of the shoots, thin boughs */
  readonly hazeLeaves: THREE.Mesh[] = [];
  readonly hazeWood: THREE.Mesh[] = [];
  private rows = 0;
  private data = new Float32Array(0);
  private readonly lots = new Map<Pattern, number[][]>();
  private readonly boughs = new Map<Pattern, number[][]>();
  private readonly twigs = new Map<Pattern, number[][]>();
  private readonly thin = new Map<Pattern, number[][]>();
  private readonly all: Array<[Map<Pattern, number[][]>, THREE.Mesh[]]> = [[this.lots, this.leaves], [this.boughs, this.wood], [this.twigs, this.hazeLeaves], [this.thin, this.hazeWood]];

  constructor(private readonly leaf: Skin, wood: Skin, private few: number, private readonly list: { value: THREE.DataTexture | null }) {
    for (const p of [SPRIG, SPRIG_FLAT, FLAT, FAR]) this.lots.set(p, p.sizes.map(() => []));
    for (const p of [TRUNK, LIMB, RIBBON]) this.boughs.set(p, p.sizes.map(() => []));
    this.twigs.set(FLAT, FLAT.sizes.map(() => []));
    this.twigs.set(FAR, FAR.sizes.map(() => []));
    this.twigs.set(SPRIG, SPRIG.sizes.map(() => []));
    this.twigs.set(SPRIG_FLAT, SPRIG_FLAT.sizes.map(() => []));
    this.thin.set(RIBBON, RIBBON.sizes.map(() => []));
    const mesh = (mat: THREE.Material, shadow: THREE.Material, name: string) => {
      const g = new THREE.InstancedBufferGeometry();
      g.setIndex(indexOf());
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Infinity);
      g.boundingBox = new THREE.Box3();
      g.instanceCount = 0;
      const m = new THREE.Mesh(g, mat);
      Object.assign(m, { name, frustumCulled: false, castShadow: true, receiveShadow: true, visible: false, customDepthMaterial: shadow, matrixAutoUpdate: false, matrixWorldAutoUpdate: false });
      return m;
    };
    for (let i = 0; i < LEAVES; i++) this.leaves.push(mesh(leaf.mat, leaf.shadow, 'leaves'));
    for (let i = 0; i < WOOD; i++) this.wood.push(mesh(wood.mat, wood.shadow, 'boughs'));
    if (few !== FEW) return;
    // so that its program is there before one comes close
    this.leaves[0].material = leaf.cuts;
    for (const m of this.leaves) {
      const veil = mesh(leaf.veil, leaf.shadow, 'depth of leaves');
      Object.assign(veil, { geometry: m.geometry, matrixWorld: m.matrixWorld, renderOrder: -1, castShadow: false });
      m.renderOrder = 1;
      this.veils.push(veil);
    }
    for (let i = 0; i < LEAVES; i++) this.hazeLeaves.push(mesh(leaf.haze, leaf.shadow, 'twigs'));
    for (let i = 0; i < WOOD; i++) this.hazeWood.push(mesh(wood.haze, wood.shadow, 'thin boughs'));
  }

  clear(): void {
    for (const [lots] of this.all) for (const sizes of lots.values()) for (const l of sizes) l.length = 0;
  }

  /** `count` pieces of a tree from number `first` on */
  add(pattern: Pattern, wood: boolean, tree: number, slot: number, first: number, count: number, haze = false, needles = false): void {
    const sizes = (haze ? (wood ? this.thin : this.twigs) : wood ? this.boughs : this.lots).get(pattern)!;
    // Needle shoots share the same batches and indices. The sign tells
    // the vertex shader that this instance has three cards per shoot.
    const sign = needles ? -1 : 1;
    for (; count >= pattern.most; count -= pattern.most, first += pattern.most) sizes[0].push(tree, first, sign * pattern.most, slot);
    if (count <= 0) return;
    let k = pattern.sizes.length - 1;
    while (pattern.sizes[k] < count) k--;
    sizes[k].push(tree, first, sign * count, slot);
  }

  /** the drawn width of shoots, on a screen of fine dots more of these */
  fine(few: number): void {
    this.few = few;
  }

  /** `tall`: height of the picture in pixels, `texels`: or dots of a shadow map per metre */
  finish(tall: number, texels = 0): void {
    let n = 0;
    for (const [lots] of this.all) for (const sizes of lots.values()) for (const l of sizes) n += l.length / 4;
    if (n > this.rows * WIDE) {
      this.rows = Math.ceil((n * 1.3) / WIDE);
      this.data = new Float32Array(this.rows * WIDE * 4);
      this.list.value?.dispose();
      const t = new THREE.DataTexture(this.data, WIDE, this.rows, THREE.RGBAFormat, THREE.FloatType);
      this.list.value = t;
    }
    let at = 0;
    for (const [lots, meshes] of this.all) {
      if (!meshes.length) continue;
      // should there be more portions than meshes, they grow
      let lot = LOT, k = 0;
      const count = () => [...lots].reduce((sum, [p, sizes]) => sum + sizes.reduce((s, l, i) => s + Math.ceil(l.length / 4 / Math.max(1, Math.floor(lot / (p.sizes[i] * p.index.length)))), 0), 0);
      while (count() > meshes.length) lot *= 1.5;
      for (const [p, sizes] of lots) sizes.forEach((l, i) => {
        const all = l.length / 4, each = Math.max(1, Math.floor(lot / (p.sizes[i] * p.index.length)));
        for (let from = 0; from < all; from += each) {
          const m = meshes[k++], g = m.geometry as THREE.InstancedBufferGeometry, e = m.matrixWorld.elements;
          g.instanceCount = Math.min(each, all - from);
          g.setDrawRange(p.from, p.sizes[i] * p.index.length);
          m.visible = true;
          if (meshes === this.leaves) m.material = p.cuts ? this.leaf.cuts : this.leaf.mat;
          // what differs from draw to draw travels in the place of the matrix, which they do not need
          [e[0], e[1], e[2], e[3]] = [at + from, p.form[0], p.form[1], tall];
          [e[4], e[5], e[6]] = [this.few, texels, p.kids ?? 0];
        }
        for (let q = 0; q < all; q++, at++) for (let c = 0; c < 4; c++) this.data[at * 4 + c] = l[q * 4 + c];
      });
      for (; k < meshes.length; k++) {
        meshes[k].visible = false;
        (meshes[k].geometry as THREE.InstancedBufferGeometry).instanceCount = 0;
      }
    }
    this.veils.forEach((v, i) => (v.visible = this.leaves[i].visible && this.leaves[i].material === this.leaf.mat));
    if (n) this.list.value!.needsUpdate = true;
  }
}

/** the light around every tree, see `AMBIENT_FRAGMENT` */
class Ambient {
  private readonly target: THREE.WebGLRenderTarget;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private readonly material = new THREE.ShaderMaterial({ name: 'light around the trees', vertexShader: 'void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }', fragmentShader: AMBIENT_FRAGMENT, depthTest: false, depthWrite: false, uniforms: { uTrees: flora.uTrees, uAbove: { value: new THREE.Color() }, uBelow: { value: new THREE.Color() } } });
  constructor(trees: number) {
    this.target = new THREE.WebGLRenderTarget(WIDE, Math.max(1, Math.ceil(trees / (WIDE / 4))), { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false, generateMipmaps: false });
    flora.uAmbient.value = this.target.texture;
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.material);
    quad.frustumCulled = false;
    this.scene.add(quad);
    this.scene.matrixWorldAutoUpdate = false;
  }
  /** precompiles the ambient pass shader so the first draw never stalls */
  prepare(renderer: THREE.WebGLRenderer): void {
    request(renderer, this.scene, this.camera, this.target);
  }
  /** where the sun stood in the last picture */
  readonly sun = new THREE.Vector3(0, 1, 0);
  private sky?: THREE.HemisphereLight;
  private lamp?: THREE.DirectionalLight;
  /** Learns what lights the picture that is being drawn. What casts shadows asks before that, when there is no lamp in the scene yet: then it is those of the last picture, which have moved on since. */
  meet(scene: THREE.Object3D): void {
    this.sky = (scene.children.find((o) => (o as THREE.HemisphereLight).isHemisphereLight) as THREE.HemisphereLight | undefined) ?? this.sky;
    this.lamp = (scene.children.find((o) => (o as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight | undefined) ?? this.lamp;
  }
  /** false: nobody knows the lights yet */
  update(renderer: THREE.WebGLRenderer): boolean {
    const { sky, lamp } = this;
    if (!sky) return false;
    this.material.uniforms.uAbove.value.copy(sky.color).multiplyScalar(sky.intensity);
    this.material.uniforms.uBelow.value.copy(sky.groundColor).multiplyScalar(sky.intensity);
    if (lamp) this.sun.copy(lamp.position).sub(lamp.target.position).normalize();
    const old = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    renderer.render(this.scene, this.camera);
    renderer.setRenderTarget(old);
    return true;
  }
}

const scaleOf = (m: ArrayLike<number>): number => Math.hypot(m[4], m[5], m[6]);

/** Where a tree stands. `reach`: metres its crown goes out from there, `scale`: how much it is stretched, up and across */
export interface Stand { model: number; matrix: THREE.Matrix4; reach: number; top: number; scale: number; falls: boolean; bark: number; barkTone: number; /** of its trunk, against the model */ girth: number; /** height of the lowest limbs, metres of the model */ clear: number; /** no gust bends it: it is held by ropes */ still?: boolean }

/** The trees stand in this; three asks it before it draws (as it asks a `LOD`), and it chooses what they need. */
export class Field extends THREE.LOD {
  /** what casts the shadows into the still picture */
  readonly shades = new THREE.Group();
  private readonly live: Pass;
  private readonly torn: Torn;
  private readonly shade: Pass;
  private readonly trees: THREE.DataTexture;
  private readonly data: Float32Array;
  private readonly hidden: Uint8Array;
  private models: Grown[] | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private version = 0;
  private drawn = '';
  private cast = '';
  private readonly ambient: Ambient;
  private readonly wind = new Wind(flora.uTrees);
  /** the place of every tree among those that bend, or -1, and how often they have changed places */
  private readonly slots: Int16Array;
  private moves = 0;
  private stale = false;
  private fresh = false;
  private readonly frustum = new THREE.Frustum();
  private readonly looks = new THREE.Matrix4();
  private readonly ball = new THREE.Sphere();
  private readonly order: Uint32Array;
  private readonly bins: Uint16Array;
  private readonly away: Float32Array;

  constructor(private readonly stands: Stand[], private readonly measures: Array<{ h: number; r: number; size: number; clear: number }>, leaf: Skin, wood: Skin, private readonly bare: { value: number }, turn: { value: number }, /** room for others that `join` later */ spare = 0) {
    super();
    this.name = 'grown trees';
    const n = stands.length + spare, rows = Math.ceil(n / Math.floor(WIDE / 7));
    this.data = new Float32Array(Math.max(1, rows) * WIDE * 4);
    this.trees = new THREE.DataTexture(this.data, WIDE, Math.max(1, rows), THREE.RGBAFormat, THREE.FloatType);
    flora.uTrees.value = this.trees;
    this.hidden = new Uint8Array(n);
    this.shown = new Uint8Array(n);
    this.asked = new Uint8Array(n);
    this.slots = new Int16Array(n).fill(-1);
    this.order = new Uint32Array(n);
    this.bins = new Uint16Array(n);
    this.away = new Float32Array(n);
    this.live = new Pass(leaf, wood, FEW, leaf.live);
    this.shade = new Pass(leaf, wood, FEW_SHADED, leaf.cast);
    this.ambient = new Ambient(n);
    this.add(...this.live.veils, ...this.live.leaves, ...this.live.wood);
    this.torn = new Torn(turn);
    this.add(this.torn);
    // whichever is drawn first sees to it, as a mirror would
    for (const m of [...this.live.veils, ...this.live.leaves, ...this.live.wood, ...this.live.hazeLeaves, ...this.live.hazeWood]) m.onBeforeRender = (r, scene) => {
      if (!this.met) this.ambient.meet(scene);
      this.met = true;
      this.settle(r);
    };
    this.shades.add(...this.shade.leaves, ...this.shade.wood);
    stands.forEach((s, i) => this.enter(s, i));
  }
  private enter({ matrix: { elements: e }, model, falls, bark, barkTone, girth, clear }: Stand, i: number): void {
    const at = this.placeOf(i), { h, r, size, clear: low } = this.measures[model];
    for (let k = 0; k < 3; k++) this.data.set([e[k], e[k + 4], e[k + 8], e[k + 12]], at + k * 4);
    this.data.set([0, 0, r, size], at + 16);
    this.data.set([0, bark + (falls ? 32 : 0) + Math.min(0.99, barkTone / 2), girth, 0, low, clear, h, 0], at + 20);
  }
  /** Others stand here too from now on, as many as there is room for. */
  join(more: Stand[]): void {
    const from = this.stands.length;
    this.stands.push(...more);
    more.forEach((s, k) => this.enter(s, from + k));
    if (this.models) for (let i = from; i < this.stands.length; i++) this.shape(i);
    this.trees.needsUpdate = true;
    this.version++;
  }
  /** where its shoots and boughs lie in the lists */
  private shape(i: number): void {
    const at = this.placeOf(i), { shoots: s, points: p, joints: j } = this.models![this.stands[i].model];
    this.data[at + 27] = j.from;
    this.data[at + 16] = s.from;
    this.data[at + 17] = s.count;
    this.data[at + 20] = p.from;
  }
  private placeOf(i: number): number {
    const each = Math.floor(WIDE / 7);
    return (Math.floor(i / each) * WIDE + (i % each) * 7) * 4;
  }

  /** precompiles the tree ambient pass shader in parallel while flora loads */
  prepare(renderer: THREE.WebGLRenderer): void {
    this.ambient.prepare(renderer);
  }
  /** `gone`: leaves it has lost, 0 to 1; `candles`: 1 white, 2 red, 3 goldenrain, -1 yew arils */
  paint(i: number, c: THREE.Color, leaf: number, gone: number, candles = 0): void {
    const at = this.placeOf(i);
    this.data.set([c.r, c.g, c.b, leaf + Math.min(0.99, gone)], at + 12);
    this.data[at + 23] = candles;
    this.trees.needsUpdate = true;
  }
  hide(i: number, yes: boolean): void {
    this.hidden[i] = yes ? 1 : 0;
    this.version++;
  }
  /** what only winter needs is only then there, and costs no programs before */
  winter(yes: boolean): void {
    const more = [...this.live.hazeLeaves, ...this.live.hazeWood];
    if (yes) this.add(...more);
    else this.remove(...more);
    this.version++;
  }
  /** see `Grove.behold` */
  behold(see: Area | null): void {
    if (!see && !this.see) return;
    // whoever has just begun to walk asks all; later each tree keeps its last answer until its turn comes
    if (!this.see || !see) this.shown.fill(0);
    this.asked.fill(0);
    this.see = see;
    // the picture is chosen anew; the shadows stay as they are, for what is hidden still casts its own
    this.drawn = '';
  }
  private see: Area | null = null;
  /** what `see` has said of every tree: 0 not asked yet, 1 it shows, 2 it does not */
  private readonly shown: Uint8Array;
  /** whether that was said of the place where one stands now */
  private readonly asked: Uint8Array;
  /** how many may still be asked for this picture, as to look past the houses takes a while */
  private asks = 0;
  private covered(i: number, away: number): boolean {
    if (!this.see) return false;
    if (!this.asked[i] && (away < ASK_NEAR || !this.shown[i] || this.asks-- > 0)) {
      const { matrix: { elements: m }, reach, top } = this.stands[i];
      // the wind lifts a crown, and from afar its shoots are drawn larger than they are
      this.shown[i] = this.see(m[12], m[14], reach + 1, top + 1.5) ? 1 : 2;
      this.asked[i] = 1;
    }
    return this.shown[i] === 2;
  }

  private readonly crowns = new Float32Array(ACROSS * DOWN);
  private readonly spot = new THREE.Vector3();
  /** Whether the crown of a tree lies behind those of several others; they come one after the other from near to far, and each adds its own. */
  private buried(i: number, camera: THREE.Camera): boolean {
    const { matrix: { elements: m }, reach, top, clear } = this.stands[i], { spot, crowns } = this, p = camera.projectionMatrix.elements;
    const foot = m[13] + clear * scaleOf(m);
    spot.set(m[12], (foot + top) / 2, m[14]).applyMatrix4(camera.matrixWorldInverse);
    const deep = -spot.z;
    if (deep < reach * 1.5) return false;
    // in fields of the picture
    const x = ((spot.x * p[0]) / deep + 1) * 0.5 * ACROSS, y = ((spot.y * p[5]) / deep + 1) * 0.5 * DOWN, rx = ((reach * p[0]) / deep) * 0.5 * ACROSS, ry = (((top - foot) * p[5]) / deep) * 0.25 * DOWN;
    const [x0, x1, y0, y1] = [Math.max(0, Math.floor(x - rx * 1.1)), Math.min(ACROSS - 1, Math.floor(x + rx * 1.1)), Math.max(0, Math.floor(y - ry * 1.2)), Math.min(DOWN - 1, Math.floor(y + ry * 1.2))];
    let under = deep > 40 && x1 >= x0 && y1 >= y0;
    const lost = this.data[this.placeOf(i) + 15] % 1;
    for (let v = y0; v <= y1; v++) for (let u = x0; u <= x1; u++) {
      const at = v * ACROSS + u;
      if (crowns[at] < LAYERS) under = false;
      // the field that lies wholly within the crown, off its ragged edge
      const dx = (Math.max(Math.abs(u - x), Math.abs(u + 1 - x))) / (rx * 0.62), dy = (Math.max(Math.abs(v - y), Math.abs(v + 1 - y))) / (ry * 0.75);
      if (dx * dx + dy * dy < 1) crowns[at] += 1 - lost;
    }
    return under;
  }

  /** everything has to be chosen anew */
  stir(): void {
    this.version++;
  }

  grown(renderer: THREE.WebGLRenderer, { shoots, points, joints, models }: Lists): void {
    const texture = (data: Uint32Array) => {
      const t = new THREE.DataTexture(data, WIDE, data.length / 4 / WIDE, THREE.RGBAIntegerFormat, THREE.UnsignedIntType);
      t.internalFormat = 'RGBA32UI';
      t.needsUpdate = true;
      // the graphics card has them now
      t.onUpdate = () => {
        free(data);
        t.image = { data: null as unknown as Uint32Array, width: t.image.width, height: t.image.height };
      };
      renderer.initTexture(t);
      return t;
    };
    flora.uShoots.value = texture(shoots);
    flora.uPoints.value = texture(points);
    const jointsTex = new THREE.DataTexture(joints, WIDE, joints.length / 4 / WIDE, THREE.RGBAFormat, THREE.FloatType);
    jointsTex.needsUpdate = true;
    jointsTex.onUpdate = () => {
      free(joints);
      (jointsTex.image as { data: unknown }).data = null;
    };
    renderer.initTexture(jointsTex);
    wind.uJoints.value = jointsTex;
    this.models = models;
    this.stands.forEach((_, i) => this.shape(i));
    this.trees.needsUpdate = true;
    this.renderer = renderer;
    this.version++;
  }

  /** what a tree needs where a metre has `dense` pixels */
  private need(pass: Pass, i: number, dense: number, few: number, least: number, fine = 0, slot = -1, onFoot = false, buried = false): void {
    const { model, scale, girth, falls } = this.stands[i], haze = fine > 0 && falls && this.bare.value > 0, { r, size } = this.measures[model], { shoots, points } = this.models![model];
    const n = Math.ceil(Math.min(1, share(dense * scale, size, r, few) * 1.25) * shoots.count);
    const wide_ = fine > 0 ? (dense * scale * size) / fine : 0;
    if (buried) {
      // its trunk may still be seen below the crowns
    } else if (onFoot && (this.away[i] < 16 || wide_ > NEAR / 1.5) && needleLayers[Math.floor(this.data[this.placeOf(i) + 15])]) {
      // A band in reciprocal screen size is a stretch of the walk, even
      // right next to the tree. Bend a few more sprays at a time there.
      const curl = 1 - THREE.MathUtils.smoothstep(CURL / wide_, 0.4, 1.6);
      const bent = Math.round(n * curl);
      // The spatial order mixes terminal shoots with woody, multi-tip boughs.
      // Move this boundary gradually rather than thinning the entire crown.
      const near = 1 - THREE.MathUtils.smoothstep(this.away[i] + this.stands[i].reach, 6, 16);
      const full = 1 - THREE.MathUtils.smoothstep(NEAR / wide_, 0.75, 1.5);
      const sprays = Math.max(bent, Math.round(n * Math.max(near * 0.32, full * 0.58)));
      if (bent) pass.add(SPRIG, false, i, slot, 0, bent * 3, haze, true);
      if (sprays > bent) pass.add(SPRIG_FLAT, false, i, slot, bent * 3, (sprays - bent) * 3, haze, true);
      if (sprays < n) pass.add(FLAT, false, i, slot, sprays, n - sprays, haze);
    } else if (wide_ > NEAR) {
      // Grow individual sprigs on progressively more shoots. The order
      // samples the whole crown so there is no moving seam. Start above
      // each old threshold to stay within the previous triangle budget.
      const sprigs = Math.round(n * THREE.MathUtils.smoothstep(wide_, NEAR, NEAR * 1.4));
      const bent = Math.round(n * THREE.MathUtils.smoothstep(wide_, CURL, CURL * 1.4));
      if (bent) pass.add(SPRIG, false, i, slot, 0, bent * KIDS, haze);
      if (sprigs > bent) pass.add(SPRIG_FLAT, false, i, slot, bent * KIDS, (sprigs - bent) * KIDS, haze);
      if (sprigs < n) pass.add(FLAT, false, i, slot, sprigs, n - sprigs, haze);
    } else pass.add(onFoot && dense < 6 * fine ? FAR : FLAT, false, i, slot, 0, n, haze);
    // boughs that are too thin to be seen are left out, sooner where leaves hide them
    const { steps, trunks } = points, wide = 2 * dense * scale * Math.max(1, girth), upTo = (px: number) => {
      let lo = 0, hi = steps.length / 2;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (steps[mid * 2] * wide > px) lo = mid + 1;
        else hi = mid;
      }
      return lo ? steps[lo * 2 - 1] : 0;
    };
    const all = onFoot && steps[0] * wide < 0.8 * fine ? 0 : Math.max(trunks, upTo(least)), stout = steps[0] * wide > STOUT * (fine || 1) ? trunks : 0, round = Math.max(stout, upTo(ROUND * (fine || 1)));
    if (stout) pass.add(TRUNK, true, i, slot, 0, stout);
    if (round > stout) pass.add(LIMB, true, i, slot, stout, round - stout);
    const solid = haze ? Math.max(round, Math.min(all, upTo(1.6))) : all;
    if (solid > round) pass.add(RIBBON, true, i, slot, round, solid - round);
    if (all > solid) pass.add(RIBBON, true, i, slot, solid, all - solid, true);
  }

  /** whether the lights of this picture are known */
  private met = false;
  /** light and wind for this picture, if nobody has seen to them yet */
  private settle(renderer: THREE.WebGLRenderer): void {
    if (!this.stale || !this.ambient.update(renderer)) return;
    this.stale = false;
    this.wind.update(renderer);
  }

  /** before a picture of the living trees */
  override update(camera: THREE.Camera): void {
    const { renderer, live, stands, order, bins, away } = this;
    if (!renderer || !this.models) return;
    this.torn.visible = this.torn.geometry.instanceCount > 0 && G.gWind.value > 0.5;
    // on foot the shadows have asked for them already, before the picture was begun: to leave a picture half drawn is dear
    this.stale = !this.fresh;
    this.fresh = false;
    this.met = false;
    const tall = renderer.getRenderTarget()?.height ?? renderer.domElement.height;
    this.looks.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const key = `${this.version} ${tall} ${this.bare.value} ${this.looks.elements.join()}`;
    if (key === this.drawn && this.asks >= 0) return;
    this.drawn = key;
    this.asks = ASKS;
    this.frustum.setFromProjectionMatrix(this.looks);
    const { elements: e } = camera.matrixWorld, flat = !(camera as THREE.PerspectiveCamera).isPerspectiveCamera, across = (camera.projectionMatrix.elements[5] * tall) / 2;
    // sorted roughly by their distance: what is near hides what is behind it
    let n = 0;
    const unseen: number[] = [], starts = new Uint32Array(130), found = new Uint32Array(stands.length);
    for (let i = 0; i < stands.length; i++) {
      const { matrix: { elements: m }, top, reach } = stands[i], half = (top - m[13]) / 2;
      if (this.hidden[i]) continue;
      this.ball.center.set(m[12], m[13] + half, m[14]);
      this.ball.radius = Math.hypot(half, reach) * 1.05 + 0.5;
      const [x, y, z] = [m[12] - e[12], m[13] + half - e[13], m[14] - e[14]];
      if (!this.frustum.intersectsSphere(this.ball) || this.covered(i, Math.hypot(x, z))) {
        // behind one's back and behind houses they still move their shadows
        if (!flat && Math.hypot(x, z) < 45) unseen.push(i);
        continue;
      }
      // on foot to its lowest leaves, not to the trunk
      away[i] = flat ? -(x * e[8] + y * e[9] + z * e[10]) : Math.max(0.5, Math.hypot(Math.max(0, Math.hypot(x, z) - reach), Math.max(0, m[13] + stands[i].clear * scaleOf(m) - 0.8 - e[13])));
      bins[i] = flat ? Math.max(0, Math.min(127, Math.floor((away[i] - 1000) / 8))) : Math.min(127, Math.floor(Math.log2(1 + away[i]) * 12.8));
      starts[bins[i] + 1]++;
      found[n++] = i;
    }
    for (let k = 1; k < 129; k++) starts[k] += starts[k - 1];
    for (let k = 0; k < n; k++) order[starts[bins[found[k]]]++] = found[k];
    // dots half as large are not worth twice the leaves
    const fine = Math.min(3, Math.max(1, tall / Math.max(1, window.innerHeight))) ** 0.6;
    live.fine(FEW * fine);
    live.clear();
    this.wind.clear();
    // from high up nobody sees a limb bend
    const bends = !flat || across > 9 * fine, before = this.slots.slice();
    this.slots.fill(-1);
    this.crowns.fill(0);
    const thick = !flat && !this.bare.value;
    for (let k = 0; k < n; k++) {
      const i = order[k], buried = thick && this.buried(i, camera), slot = bends && !stands[i].still ? this.wind.take(i, this.models[stands[i].model].joints.count, flat ? 0 : away[i]) : -1;
      this.slots[i] = slot;
      this.need(live, i, across / (flat ? 1 : away[i]), FEW * fine * (flat ? 1 : coarse(away[i])), (this.bare.value ? 0.2 : 1.3) * fine, fine, slot, !flat, buried);
    }
    if (!flat) for (const i of unseen) if (!stands[i].still) this.slots[i] = this.wind.take(i, this.models[stands[i].model].joints.count, Math.hypot(stands[i].matrix.elements[12] - e[12], stands[i].matrix.elements[14] - e[14]));
    live.finish(tall);
    this.torn.from(flat || this.bare.value ? [] : [...order.subarray(0, Math.min(n, Torn.TREES))].filter((i) => away[i] < 45 && stands[i].falls && stands[i].reach > 2), (i) => {
      const { matrix: { elements: m }, top, reach } = stands[i], foot = m[13] + this.stands[i].clear * scaleOf(m), at = this.placeOf(i);
      return { crown: [m[12], (top + foot) / 2, m[14], reach / 1.15], tint: [this.data[at + 12], this.data[at + 13], this.data[at + 14], (top - foot) / 2] };
    });
    if (before.some((s, i) => s !== this.slots[i])) {
      this.moves++;
      this.stale = true;
    }
  }

  /** what casts the shadows of the trees in the ring, as they bend at this moment */
  sway({ x, z, r }: Ring, texels: number): THREE.Mesh[] {
    if (!this.models) return [];
    this.stale = true;
    this.settle(this.renderer!);
    this.fresh = !this.stale;
    // only those whose shadow can be seen, or can be after a quick turn
    const { ball, frustum, stands } = this, { x: sx, y: sy, z: sz } = this.ambient.sun, long = 1 / Math.max(0.12, sy), seen: number[] = [];
    stands.forEach(({ matrix: { elements: m }, reach, top }, i) => {
      if (this.hidden[i] || Math.hypot(m[12] - x, m[14] - z) >= r) return;
      // all the air between the tree and the end of its shadow: walls and other crowns stand in there
      const h = top - m[13];
      ball.center.set(m[12] - (sx * h * long) / 2, m[13] + h / 2, m[14] - (sz * h * long) / 2);
      ball.radius = (Math.hypot(Math.hypot(sx, sz) * long, 1) * h) / 2 + reach + 3;
      if (frustum.intersectsSphere(ball)) seen.push(i);
    });
    const those = new Set(seen);
    this.select({ zoom: 12, sharpness: 12, shade: true, texels, key: `sway ${seen.join()}`, inside: () => true }, those);
    return [...this.shade.leaves, ...this.shade.wood].filter((m) => m.visible);
  }

  /** the trees that cast shadows into a map of so many dots per metre */
  select(v: DetailView, only?: Set<number>): void {
    if (!this.models) return;
    // what stands in for shadows has no place in the picture
    const shown = [...this.shade.leaves, ...this.shade.wood];
    if (!v.shade) return void shown.forEach((m) => (m.visible = false));
    shown.forEach((m) => (m.visible = (m.geometry as THREE.InstancedBufferGeometry).instanceCount > 0));
    const ring = v.swaying, key = `${this.version} ${this.moves} ${this.bare.value} ${v.key} ${v.texels} ${ring?.r}`;
    if (key === this.cast) return;
    this.cast = key;
    this.shade.clear();
    this.stands.forEach(({ matrix: { elements: m }, reach }, i) => {
      if (only ? only.has(i) : !this.hidden[i] && !(ring && Math.hypot(m[12] - ring.x, m[14] - ring.z) < ring.r) && v.inside(m[12], m[14], reach)) this.need(this.shade, i, v.texels ?? 12, FEW_SHADED, 0.6, 0, this.slots[i]);
    });
    this.shade.finish(0, v.texels ?? 12);
  }
}
