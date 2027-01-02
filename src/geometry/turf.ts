import { lawnTone } from './lawnColour';
import * as THREE from 'three';
import { G, LAWN, mark, SKY_NOISE } from '../render/shading';
import type { Season } from '../render/sky';
import { Lawns, type LawnSite } from './lawns';
import type { TreeRecord } from '../types';
import { rosePlan } from './scenes/roses';
import type { WalkGrid } from './life/grid';

/**
 * Blades, clover and daisies on the lawns around whoever is on foot or looks closely; from further off the lawn's own picture is
 * enough. A pool of the same size everywhere: a ring of squares that moves along, each filled from the lawns below it by its own
 * number, so that the same blade stands there next time. Mown short, but for the foot of trunks, walls and fences.
 */

/** side of a square and tufts in it at most */
const SQUARE = 2, MOST = 20;
/** blades are seen up to here; the last metres they are shorter and shorter */
const RING = 28;
/** squares along a side of the pool */
const SIDE = 2 * Math.ceil(RING / SQUARE) + 3;
/** beyond the first a tuft has fewer blades, beyond the second few and wide ones, beyond the third there is no clover */
const NEAR = 8, MID = 15, HERBS = 16;
/** blades of a tuft close by, and those that are left further off */
const BLADES = 364, SOME = 128, FEW = 32;
/** milliseconds a frame for new squares */
const PATIENCE = 0.5;

const enum Sprout { Grass, Clover, Daisy }
type P = [number, number, number];
const random = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const hash = (i: number, j: number, k: number): number => {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** corners on the middle line of a leaf, and how far beside it they lie: far leaves are drawn wider, or they would flicker */
class Leafage {
  readonly pos: number[] = [];
  readonly side: number[] = [];
  readonly col: number[] = [];
  private readonly c = new THREE.Color();
  tri(a: P, b: P, c: P, side: [number, number], low: string, high: string, light = 1, extra = 0): void {
    this.pos.push(...a, ...b, ...c);
    for (let k = 0; k < 3; k++) this.side.push(side[0], side[1], extra);
    for (const [t, l] of [[low, 0.9], [low, 0.9], [high, 1]] as const) {
      this.c.set(t).multiplyScalar(light * l);
      this.col.push(this.c.r, this.c.g, this.c.b);
    }
  }
  geometry(): THREE.InstancedBufferGeometry {
    const g = new THREE.InstancedBufferGeometry();
    for (const [name, list] of [['position', this.pos], ['aSide', this.side], ['color', this.col]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(list, 3));
    return g;
  }
}
const GREENS = ['#91ad38', '#aec84b', '#768e26', '#bcc655', '#56742d', '#9eaf35'], DRY = '#b3a873', FOOT = '#53682b';
const none: [number, number] = [0, 0];
/** a tuft one metre high */
function blades(n: number): Leafage {
  const o = new Leafage(), R = random(4711);
  for (let i = 0; i < n; i++) {
    const [a, q, turn] = [i * 2.4 + R(), Math.sqrt(R()) * 0.42, R() * 6.28];
    // the mower cuts them level, some have been trodden down
    const [x, z, up] = [Math.cos(a) * q, Math.sin(a) * q, 0.35 + 0.76 * R()];
    const [u, v, lean] = [Math.cos(turn), Math.sin(turn), 0.056 * up * (0.23 + 1.4 * R() * R())];
    o.tri([x, -0.1, z], [x, -0.1, z], [x - v * lean, up, z + u * lean], [u, v], FOOT, R() < 0.07 ? DRY : GREENS[i % GREENS.length], 0.62 + 0.8 * R(), i < FEW ? 0 : 0.02 + (0.98 * (i - FEW)) / (BLADES - FEW));
  }
  return o;
}
function head(o: Leafage, x: number, y: number, z: number, r: number, white: string, heart: string): void {
  const rim = (k: number): P => [x + Math.cos(k * 1.0472) * r, y, z + Math.sin(k * 1.0472) * r];
  for (let k = 0; k < 6; k++) o.tri(rim(k), rim(k + 1), [x, y + r * 0.7, z], none, white, heart);
  o.tri([x, 0, z], [x, 0, z], [x, y, z], [1, 0], FOOT, FOOT);
}
function clover(): Leafage {
  const o = new Leafage(), R = random(5467);
  for (let i = 0; i < 9; i++) {
    const [a, q, y] = [i * 2.4 + R(), Math.sqrt((i + 0.5) / 9) * 0.24, 0.032 + 0.022 * R()];
    const [x, z, turn, r] = [Math.cos(a) * q, Math.sin(a) * q, R() * 6.28, 0.017 + 0.011 * R()];
    const green = ['#5f8040', '#6c8c49', '#557538'][i % 3];
    for (let k = 0; k < 3; k++) {
      const to = (d: number, s: number): P => [x + Math.cos(turn + k * 2.094 + s) * d, y + d * 0.15, z + Math.sin(turn + k * 2.094 + s) * d];
      const base = to(0.001, 0), tip = to(r, 0);
      for (const side of [-1, 1]) o.tri(base, to(0.78 * r, 0.56 * side), tip, none, green, green, 0.72 + 0.22 * R());
    }
    if (i % 7 === 3) head(o, x + 0.02, y + 0.035, z, 0.011, '#e9e4dc', '#d9cfc8');
  }
  // Curled leaflet on the grass under deciduous crowns. Negative rank
  // distinguishes the litter from live foliage in the same herb batch.
  const rib: P[] = [[-0.072, 0.023, 0], [-0.022, 0.04, 0], [0.038, 0.032, 0], [0.074, 0.05, 0.008]];
  for (const side of [-1, 1]) {
    const a: P = [-0.027, 0.027, side * 0.026], b: P = [0.031, 0.018, side * 0.032];
    for (const [u, v, w] of [[rib[0], a, rib[1]], [a, b, rib[1]], [rib[1], b, rib[2]], [rib[2], b, rib[3]]])
      o.tri(u, v, w, none, '#926030', '#bd9441', side > 0 ? 1 : 0.7, -1);
  }
  return o;
}
function daisies(): Leafage {
  const o = new Leafage(), R = random(911);
  for (let i = 0; i < 4; i++) {
    const [a, q] = [i * 1.9, 0.05 + 0.13 * R()];
    head(o, Math.cos(a) * q, 0.06 + 0.036 * R(), Math.sin(a) * q, 0.012, '#f1efe8', '#d9b43a');
  }
  return o;
}

/** x, z: middle of the ring; metres to its edge; share of the full height */
const uRing = { value: new THREE.Vector4() };
/** width of a pixel: in metres, and in metres per metre of distance; share of dry blades */
const uLook = { value: new THREE.Vector3() };
function skin(tufts: boolean): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide });
  mark(mat, 'G_CLEAN', 'G_NO_SNOW', 'G_SPRIG');
  if (tufts) mat.defines = { ...mat.defines, TUFTS: '' };
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uRing, uLook });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec3 aAt, aSide;
/** turn, size, tone, local turf colour with the tall/litter flag in its high bit */
attribute vec4 aHow;
uniform vec4 uRing;
uniform vec3 uLook;
uniform vec3 gAir;
uniform float gTime, gSnow;
uniform float gClouds;
uniform vec4 gVeil;
varying float vTip;
${SKY_NOISE}${LAWN}`)
      // lit like the lawn they stand on
      .replace('#include <beginnormal_vertex>', `
  // The blade leans across its width. All three corners must agree
  // about the direction of its lit face, including the narrow tip.
  vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );
#ifdef TUFTS
  vec2 tFace = tRotate * vec2( aSide.y, -aSide.x );
  objectNormal = normalize( vec3( tFace.x, 1.16, tFace.y ) );
#endif`)
      .replace('#include <color_vertex>', `#include <color_vertex>
  vec2 tTurn = vec2( cos( aHow.x * 6.2832 ), sin( aHow.x * 6.2832 ) );
  mat2 tRotate = mat2( tTurn.x, tTurn.y, - tTurn.y, tTurn.x );
  float tTall = step( 0.5, aHow.w );
  float tDry = ( floor( aHow.w * 255.0 + 0.5 ) - 128.0 * tTall - 64.0 ) / 8.0;
  float tSpread = aHow.y;
#ifdef TUFTS
  tSpread *= mix( 1.0, 0.53, tTall );
#endif
  vec4 tTurf = gTurf( aAt.xz + tRotate * position.xz * tSpread );
  vColor.rgb *= tTurf.rgb * ( 0.78 + 0.44 * aHow.z );
  vTip = step( 0.0, position.y );
  // from afar nobody sees between them
  vColor.rgb *= 1.0 + 0.55 * ( 1.0 - vTip ) * smoothstep( 5.0, 13.0, distance( aAt, cameraPosition ) );
#ifdef TUFTS
  vColor.rgb = mix( vColor.rgb, vec3( 0.42, 0.37, 0.2 ) * ( 0.7 + 0.5 * aHow.z ), smoothstep( 1.0 - uLook.z, 1.15 - uLook.z, fract( aHow.z * 13.0 + position.x * 9.0 ) ) );
  // Neighbouring blades screen the light in the fragment shader. A
  // second attenuation of the already darker roots made black spikes.
  vColor.rgb *= 0.72 + vec3( 0.036, 0.022, 0.009 ) * tDry;
#endif`)
      .replace('#include <begin_vertex>', `
  float tAway = distance( aAt, cameraPosition ), tSize = aHow.y * uRing.w * ( 1.0 - smoothstep( uRing.z - 8.0, uRing.z, distance( aAt.xz, uRing.xy ) ) );
  // snow hides what is mown and leaves the tips of the rest
  tSize *= 1.0 - gSnow * ( 1.0 - 0.55 * tTall );
  vec3 transformed = position;
#ifdef TUFTS
  float tHigh = mix( 0.071, 0.17, tTall ) * ( 0.8 + 0.4 * aHow.z );
  transformed.xz *= tSpread;
  // thinner and thinner with distance, and where the earth is worn bare
  float tGone = mix( 15.0, 4.0, sqrt( aSide.z ) );
  if ( aSide.z > 0.0 ) tSize *= 1.0 - smoothstep( tGone, tGone * 1.35, tAway );
  tSize *= 1.0 - ( 1.0 - tTall ) * smoothstep( 0.3, 0.62, tTurf.a + 0.3 * ( fract( position.x * 37.0 ) - 0.5 ) );
  transformed.y *= tHigh * tSize;
#else
  if ( aSide.z < 0.0 && tTall < 0.5 ) tSize = 0.0;
  transformed *= tSize;
#endif
  // Each blade is a non-indexed triangle, its two roots then its tip.
  float tSide = gl_VertexID % 3 == 0 ? -1.0 : ( gl_VertexID % 3 == 1 ? 1.0 : 0.0 );
  transformed.xz += tSide * aSide.xy * max( 0.0021, 0.56 * ( uLook.x + uLook.y * tAway ) );
  transformed.xz = tRotate * transformed.xz;
#ifdef TUFTS
  transformed.xz += gAir.xy * max( 0.0, transformed.y ) * ( 0.29 + 0.07 * sin( gTime * ( 3.0 + aHow.z ) + aHow.x * 31.0 ) );
#endif
  // nothing is left to draw of what is too short to see
  transformed = tSize < 0.06 ? aAt : aAt + transformed;`);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTip;');
  };
  return mat;
}

/** What a mesh draws of the pool: packed anew when the view has changed. */
class Batch {
  readonly mesh: THREE.Mesh<THREE.InstancedBufferGeometry>;
  private readonly at: THREE.InstancedBufferAttribute;
  private readonly how: THREE.InstancedBufferAttribute;
  n = 0;
  constructor(name: string, leaves: Leafage, mat: THREE.Material, private readonly most: number) {
    const g = leaves.geometry();
    g.instanceCount = 0;
    g.setAttribute('aAt', (this.at = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3)));
    g.setAttribute('aHow', (this.how = new THREE.InstancedBufferAttribute(new Uint8Array(most * 4), 4, true)));
    for (const a of [this.at, this.how]) a.setUsage(THREE.DynamicDrawUsage);
    this.mesh = new THREE.Mesh(g, mat);
    this.mesh.name = `turf-${name}`;
    this.mesh.frustumCulled = this.mesh.castShadow = false;
    this.mesh.receiveShadow = true;
    this.mesh.matrixAutoUpdate = false;
  }
  take(at: Float32Array, how: Uint8Array, from: number, count: number): void {
    const n = Math.min(count, this.most - this.n);
    if (n <= 0) return;
    this.at.array.set(at.subarray(from * 3, (from + n) * 3), this.n * 3);
    this.how.array.set(how.subarray(from * 4, (from + n) * 4), this.n * 4);
    this.n += n;
  }
  done(): void {
    this.mesh.geometry.instanceCount = this.n;
    if (this.n) for (const a of [this.at, this.how]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.n * a.itemSize);
      a.needsUpdate = true;
    }
  }
}

export interface Gaze {
  /** middle of the ring */
  x: number;
  z: number;
  /** unit vector ahead for those on foot; the map shows all round */
  ahead?: [x: number, z: number];
  /** width of a pixel in metres, and per metre of distance */
  pixel: [number, number];
  /** 0..1 of the full height */
  high: number;
  season: Season;
}

const DRYNESS: Record<Season, number> = { spring: 0, summer: 0.1, autumn: 0.28, winter: 0.45 };

export class Turf {
  /** for each square of the pool: its number, how many tufts of each kind, and these one after the other */
  private readonly keys = new Float64Array(SIDE * SIDE).fill(NaN);
  private readonly counts = new Uint8Array(SIDE * SIDE * 3);
  private readonly at = new Float32Array(SIDE * SIDE * MOST * 3);
  private readonly how = new Uint8Array(SIDE * SIDE * MOST * 4);
  /** squares of the ring, the nearest first */
  private readonly order: Array<[i: number, j: number]> = [];
  private readonly lawns: Lawns;
  private readonly near: Batch;
  private readonly mid: Batch;
  private readonly far: Batch;
  private readonly clover: Batch;
  private readonly daisies: Batch;
  private middle = [NaN, NaN];
  private next = 0;
  private packed = { x: NaN, z: NaN, u: 0, v: 0, whole: false };
  private readonly buds: Array<{ x: number; y: number; z: number; size: number; tall: boolean; kind: Sprout; turn: number; tone: number }> = [];

  private stems?: Map<number, number[][]>;
  private readonly trees: TreeRecord[];
  private nearby: TreeRecord[] = [];
  private centre = [Infinity, Infinity];

  constructor(group: THREE.Group, site: LawnSite & { trees: TreeRecord[] }, grid: WalkGrid) {
    this.trees = site.trees;
    this.lawns = new Lawns(site, grid);
    const n = Math.ceil(RING / SQUARE) + 1;
    for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * SQUARE < RING + SQUARE) this.order.push([i, j]);
    this.order.sort((a, b) => Math.hypot(...a) - Math.hypot(...b));
    const within = (r: number) => this.order.filter(([i, j]) => Math.hypot(i, j) * SQUARE < r + 2 * SQUARE).length;
    const [grass, herbs] = [skin(true), skin(false)];
    this.near = new Batch('near', blades(BLADES), grass, within(NEAR) * MOST);
    this.mid = new Batch('mid', blades(SOME), grass, within(MID) * MOST);
    this.far = new Batch('far', blades(FEW), grass, this.order.length * MOST);
    this.clover = new Batch('clover', clover(), herbs, within(HERBS) * MOST);
    this.daisies = new Batch('daisies', daisies(), herbs, within(HERBS) * 3);
    group.add(...[this.near, this.mid, this.far, this.clover, this.daisies].map((b) => b.mesh));
  }

  /** tufts of one square, into its place in the pool */
  private sow(i: number, j: number, slot: number): void {
    const { counts, at, how, buds } = this;
    counts.fill(0, slot * 3, slot * 3 + 3);
    const [x0, z0] = [i * SQUARE, j * SQUARE];
    const grows = this.lawns.square(x0, z0, SQUARE);
    if (!grows) return;
    buds.length = 0;
    // Keep the tuft budget fixed. Reserve a tuft at each standard before
    // distributing the remainder across the square.
    if (Math.abs(x0 + 670) < 65 && Math.abs(z0 + 245) < 125) {
      if (!this.stems) {
        this.stems = new Map();
        for (const [x, , z] of rosePlan(this.trees).standards) {
          const key = Math.floor(x / SQUARE) * 65536 + Math.floor(z / SQUARE);
          const row = this.stems.get(key) ?? [];
          row.push([x, z]);
          this.stems.set(key, row);
        }
      }
      for (const [x, z] of this.stems.get(i * 65536 + j) ?? []) {
        const sod = grows(x, z);
        if (!sod || sod.room < 0.6) continue;
        buds.push({ x, y: sod.y, z, size: 0.74, tall: true, kind: Sprout.Grass, turn: hash(i, j, buds.length), tone: hash(j, i, buds.length) });
      }
    }
    const shade = this.nearby.some(t => (x0 + 1 - t.x) ** 2 + (z0 + 1 - t.z) ** 2 < (t.r + 1) ** 2);
    for (let k = 0; k < MOST && buds.length < MOST; k++) {
      // spread evenly, four by five
      const x = x0 + ((k % 4) + hash(i, j, k)) * (SQUARE / 4), z = z0 + (Math.floor(k / 4) + hash(j, i, k + 40)) * (SQUARE / 5);
      const sod = grows(x, z);
      if (!sod || sod.room < 0.3) continue;
      const luck = hash(i, k, j), damp = 0.5 + 0.25 * Math.sin(x * 0.83 + 1.9 * Math.sin(z * 0.41)) + 0.25 * Math.sin(z * 0.97 + 1.3 * Math.sin(x * 0.53));
      const litter = shade && luck < 0.08;
      let kind = Sprout.Grass;
      if (!sod.tall && sod.room === 1) {
        if (litter || (damp > 0.69 && luck < 0.66)) kind = Sprout.Clover;
        else if (!shade && luck > 0.99 - 0.14 * Math.max(0, damp - 0.52)) kind = Sprout.Daisy;
      }
      const tall = sod.tall || (kind === Sprout.Clover ? litter : sod.room < 0.92 && sod.room > 0.62);
      buds.push({ x, y: sod.y, z, size: Math.min(1, sod.room) * (0.8 + 0.2 * hash(k, i, j)), tall, kind, turn: hash(k, j, i), tone: hash(i, j, k + 80) });
    }
    let n = slot * MOST;
    for (const kind of [Sprout.Grass, Sprout.Clover, Sprout.Daisy]) for (const b of buds) {
      if (b.kind !== kind) continue;
      at.set([b.x, b.y, b.z], n * 3);
      const dry = 64 + Math.round(8 * lawnTone(b.x, b.z));
      how.set([b.turn * 255, b.size * 255, b.tone * 255, dry + (b.tall ? 128 : 0)], n * 4);
      counts[slot * 3 + kind]++;
      n++;
    }
  }
  private slot(i: number, j: number): number {
    return (((i % SIDE) + SIDE) % SIDE) * SIDE + (((j % SIDE) + SIDE) % SIDE);
  }

  /** Once a frame while somebody is near enough. */
  update({ x, z, ahead, pixel, high, season }: Gaze): void {
    uRing.value.set(x, z, RING, high);
    uLook.value.set(...pixel, DRYNESS[season]);
    if (this.lawns.advent !== (season === 'winter')) {
      this.lawns.advent = season === 'winter';
      this.keys.fill(NaN);
      this.next = 0;
    }
    const [ci, cj] = [Math.floor(x / SQUARE), Math.floor(z / SQUARE)];
    if (Math.hypot(x - this.centre[0], z - this.centre[1]) > 22) {
      this.centre = [x, z];
      this.nearby = this.trees.filter(t => !t.conifer && Math.abs(x - t.x) < 56 + t.r && Math.abs(z - t.z) < 56 + t.r);
    }
    if (ci !== this.middle[0] || cj !== this.middle[1]) {
      this.middle = [ci, cj];
      this.next = 0;
    }
    let sown = false;
    for (const end = performance.now() + PATIENCE; this.next < this.order.length; this.next++) {
      const [i, j] = [ci + this.order[this.next][0], cj + this.order[this.next][1]];
      const slot = this.slot(i, j), key = i * 65536 + j;
      if (this.keys[slot] === key) continue;
      if (performance.now() > end) break;
      this.keys[slot] = key;
      this.sow(i, j, slot);
      sown = true;
    }
    const { packed: p } = this;
    const [u, v] = ahead ?? [0, 0];
    if (sown || p.whole !== !ahead || Math.hypot(x - p.x, z - p.z) > 1 || (ahead && u * p.u + v * p.v < 0.995)) {
      this.packed = { x, z, u, v, whole: !ahead };
      this.pack();
    }
    const flowers = season !== 'winter' && G.gSnow.value < 0.9;
    this.clover.mesh.visible = flowers && this.clover.n > 0;
    this.daisies.mesh.visible = flowers && season !== 'autumn' && this.daisies.n > 0;
    this.near.mesh.visible = this.near.n > 0;
    this.mid.mesh.visible = this.mid.n > 0;
    this.far.mesh.visible = this.far.n > 0;
  }
  private pack(): void {
    const { near, mid, far, clover, daisies, counts, at, how } = this, { x, z, u, v, whole } = this.packed;
    const all = [near, mid, far, clover, daisies];
    for (const b of all) b.n = 0;
    for (const [di, dj] of this.order) {
      const [i, j] = [this.middle[0] + di, this.middle[1] + dj], slot = this.slot(i, j), n = counts[slot * 3], c = counts[slot * 3 + 1], d = counts[slot * 3 + 2];
      if (!(n + c + d) || this.keys[slot] !== i * 65536 + j) continue;
      const [dx, dz] = [(i + 0.5) * SQUARE - x, (j + 0.5) * SQUARE - z], away = Math.hypot(dx, dz);
      // as wide as the widest screen sees, and a little more for the next steps
      if (!whole && away > 4 && dx * u + dz * v < 0.42 * away - 2.6) continue;
      const from = slot * MOST;
      (whole || away >= MID ? far : away < NEAR ? near : mid).take(at, how, from, n);
      if (away > HERBS) continue;
      clover.take(at, how, from + n, c);
      daisies.take(at, how, from + n + c, d);
    }
    for (const b of all) b.done();
  }
}
