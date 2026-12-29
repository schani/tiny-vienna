import * as THREE from 'three';
import { mark } from '../../render/shading';
import { standingLift } from '../terrain';
import { reshape } from '../../render/programs';
import type { Area } from '../../render/detail';

/** Shared clock/night uniforms for every animated life mesh. */
export const lifeUniforms = {
  uTime: { value: 0 },
  uNight: { value: 0 },
};

/** Colour slots: 0-3 and 9 instance colours A-E, 4 fixed vertex colour, 5 headlight, 6 tail/brake, 7 hazard blink, 8 sign. */
export const SLOT = { A: 0, B: 1, C: 2, D: 3, FIXED: 4, HEAD: 5, TAIL: 6, BLINK: 7, SIGN: 8, E: 9 } as const;
/** Joint parts: 1/2 legs (opposite phase), 3/4 arms (counter-swing + raise), 5 raised arm, 6/7 plug-door leaves (open = iGait.z). */
export const PART = { NONE: 0, LEG_L: 1, LEG_R: 2, ARM_L: 3, ARM_R: 4, ARM_UP: 5, DOOR_F: 6, DOOR_B: 7 } as const;

interface BoxOpts {
  slot?: number;
  part?: number;
  pivot?: [number, number, number];
  color?: THREE.ColorRepresentation;
  rotY?: number;
  rotX?: number;
  rotZ?: number;
}

/** Collects boxes (and other primitives) into one geometry carrying slot/part/pivot attributes. */
export class PartBuilder {
  private geoms: THREE.BufferGeometry[] = [];

  box(w: number, h: number, d: number, x: number, y: number, z: number, o: BoxOpts = {}): this {
    return this.add(new THREE.BoxGeometry(w, h, d), x, y, z, o);
  }

  add(g: THREE.BufferGeometry, x: number, y: number, z: number, o: BoxOpts = {}): this {
    const geo = g.index ? g.toNonIndexed() : g;
    geo.deleteAttribute('uv');
    if (o.rotX) geo.rotateX(o.rotX);
    if (o.rotZ) geo.rotateZ(o.rotZ);
    if (o.rotY) geo.rotateY(o.rotY);
    geo.translate(x, y, z);
    const n = geo.getAttribute('position').count;
    const pivot = new Float32Array(n * 4);
    const fixed = new Float32Array(n * 4);
    const c = new THREE.Color(o.color ?? '#ffffff');
    const pv = o.pivot ?? [0, 0, 0];
    for (let i = 0; i < n; i++) {
      pivot.set([pv[0], pv[1], pv[2], o.slot ?? SLOT.FIXED], i * 4);
      fixed.set([c.r, c.g, c.b, o.part ?? PART.NONE], i * 4);
    }
    geo.setAttribute('aPivot', new THREE.BufferAttribute(pivot, 4));
    geo.setAttribute('aFixed', new THREE.BufferAttribute(fixed, 4));
    this.geoms.push(geo);
    return this;
  }

  build(): THREE.BufferGeometry {
    const out = joined(this.geoms);
    out.userData.far = joined(this.largest(5));
    return out;
  }

  /** what is left to see from afar */
  private largest(keep: number): THREE.BufferGeometry[] {
    const size = new THREE.Vector3();
    const bulk = new Map(this.geoms.map((g) => {
      g.computeBoundingBox();
      g.boundingBox!.getSize(size);
      return [g, size.x * size.y * size.z];
    }));
    return [...this.geoms].sort((p, q) => bulk.get(q)! - bulk.get(p)!).slice(0, keep);
  }
}

function joined(geoms: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let total = 0;
  for (const g of geoms) total += g.getAttribute('position').count;
  const out = new THREE.BufferGeometry();
  for (const name of ['position', 'normal', 'aPivot', 'aFixed']) {
    const size = geoms[0].getAttribute(name).itemSize;
    const arr = new Float32Array(total * size);
    let off = 0;
    for (const g of geoms) {
      const a = g.getAttribute(name).array as Float32Array;
      arr.set(a, off);
      off += a.length;
    }
    out.setAttribute(name, new THREE.BufferAttribute(arr, size));
  }
  out.computeBoundingSphere();
  return out;
}

let sharedMaterial: THREE.MeshStandardMaterial | null = null;

export function lifeMaterial(): THREE.MeshStandardMaterial {
  if (sharedMaterial) return sharedMaterial;
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.78, metalness: 0.0 });
  mark(m, 'G_CLEAN', 'G_NO_SNOW');
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = lifeUniforms.uTime;
    shader.uniforms.uNight = lifeUniforms.uNight;
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
attribute vec4 aPivot;
attribute vec4 aFixed;
attribute vec4 iC0;
attribute vec4 iC1;
attribute vec4 iC2;
attribute vec4 iC3;
attribute vec4 iGait;
uniform float uTime;
uniform float uNight;
varying vec3 vGlow;
varying vec3 vLife;`
      )
      .replace(
        '#include <color_vertex>',
        `vGlow = vec3(0.0);
float aSlot = aPivot.w;
vec3 fixedCol = aFixed.rgb;
if (aSlot < 0.5) vLife = iC0.rgb;
else if (aSlot < 1.5) vLife = vec3(iC0.a, iC1.rg);
else if (aSlot < 2.5) vLife = vec3(iC1.ba, iC2.r);
else if (aSlot < 3.5) vLife = iC2.gba;
else if (aSlot > 8.5) vLife = iC3.rgb;
else {
  vLife = fixedCol;
  if (aSlot > 4.5 && aSlot < 5.5) vGlow = fixedCol * uNight * 1.6;
  else if (aSlot > 5.5 && aSlot < 6.5) vGlow = fixedCol * (uNight * 0.9 + iGait.w * 1.4);
  else if (aSlot > 6.5 && aSlot < 7.5) vGlow = fixedCol * step(0.5, fract(uTime * 1.4)) * iGait.z * 1.6;
  else if (aSlot > 7.5 && aSlot < 8.5) vGlow = fixedCol * (0.15 + uNight * 1.3);
}`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
float aPart = aFixed.a;
if (aPart > 5.5) {
  float o = iGait.z;
  transformed.x += sign(transformed.x) * 0.12 * o;
  transformed.z += (aPart < 6.5 ? 1.0 : -1.0) * 0.6 * o;
} else if (aPart > 0.5) {
  float sw = sin(uTime * iGait.x + iGait.y) * iGait.z;
  float ang = 0.0;
  if (aPart < 1.5) ang = sw;
  else if (aPart < 2.5) ang = -sw;
  else if (aPart < 3.5) ang = -sw * 0.8 - iGait.w;
  else if (aPart < 4.5) ang = sw * 0.8 - iGait.w;
  else ang = -2.6;
  vec3 p = transformed - aPivot.xyz;
  float c = cos(ang);
  float s = sin(ang);
  transformed = aPivot.xyz + vec3(p.x, p.y * c - p.z * s, p.y * s + p.z * c);
}`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGlow;\nvarying vec3 vLife;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= vLife;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow;');
  };
  m.customProgramCacheKey = () => 'tiny-wien-life-v5';
  sharedMaterial = m;
  return m;
}

const lifeDepth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });

const all: LifeMesh[] = [];
/** What the camera sees: only that is drawn, and moved in every frame. */
export const lifeView = { inside: (() => true) as Area, far: false, lod: 0 as 0 | 1 | 2 };
const lodChanges: Array<(lod: 0 | 1 | 2) => void> = [];
/** May something that has stood in a jam for `wait` seconds be taken away? Only where nobody looks, or from so far up that it is a dot. */
export const unseen = (x: number, z: number, r: number, wait: number): boolean =>
  (wait > 30 && !lifeView.inside(x, z, r)) || (wait > 75 && lifeView.far);

/** calls back when people change between their close (0), middle (1) and far (2) shapes */
export const onLifeView = (change: (lod: 0 | 1 | 2) => void) => void lodChanges.push(change);
/** zooms from which people show their close and their middle shape */
const CLOSE_ZOOM = 13, SMALL_ZOOM = 4.5;
/** `far`: few-boxed figures and vehicles for the view from afar */
export function setLifeView(inside: Area, far: boolean, zoom = CLOSE_ZOOM): void {
  if (far !== lifeView.far) for (const l of all) reshape(l.mesh, far ? l.far : l.near);
  const lod = far || zoom < SMALL_ZOOM ? 2 : zoom < CLOSE_ZOOM ? 1 : 0;
  if (lod !== lifeView.lod) for (const change of lodChanges) change(lod);
  Object.assign(lifeView, { inside, far, lod });
}

/** Instanced mesh with per-instance colours A-D and a gait vector, driven by raw array writes. */
export class LifeMesh {
  readonly mesh: THREE.InstancedMesh;
  readonly near: THREE.BufferGeometry;
  readonly far: THREE.BufferGeometry;
  readonly m: Float32Array;
  readonly a: Float32Array;
  readonly b: Float32Array;
  readonly c: Float32Array;
  readonly d: Float32Array;
  readonly e: Float32Array;
  readonly g: Float32Array;
  private packed: Float32Array[];
  private attrs: THREE.InstancedBufferAttribute[];
  private gaitAttr: THREE.InstancedBufferAttribute;
  /** the instances drawn, in order */
  private drawn: Int32Array;
  private recolored = true;
  private readonly size: number;
  count = 0;
  /** half the length of a vehicle, whose axles both stand on the slope; 0 for short ones */
  private readonly reach: number;

  constructor(geo: THREE.BufferGeometry, readonly capacity: number, name: string, castShadow = true) {
    const cap = Math.max(1, capacity);
    const g = geo.clone();
    g.computeBoundingBox();
    this.reach = g.boundingBox!.max.z > 0.7 ? g.boundingBox!.max.z * 0.7 : 0;
    this.a = new Float32Array(cap * 3).fill(1);
    this.b = new Float32Array(cap * 3).fill(1);
    this.c = new Float32Array(cap * 3).fill(1);
    this.d = new Float32Array(cap * 3).fill(1);
    this.e = new Float32Array(cap * 3).fill(1);
    this.g = new Float32Array(cap * 4);
    this.packed = [0, 1, 2, 3].map(() => new Float32Array(cap * 4));
    this.attrs = this.packed.map((arr) => new THREE.InstancedBufferAttribute(arr.slice(), 4));
    this.gaitAttr = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4);
    this.drawn = new Int32Array(cap);
    this.size = g.boundingBox!.min.distanceTo(g.boundingBox!.max);
    this.near = g;
    this.far = (geo.userData.far as THREE.BufferGeometry).clone();
    for (const shape of [this.near, this.far]) {
      ['iC0', 'iC1', 'iC2', 'iC3'].forEach((n, i) => shape.setAttribute(n, this.attrs[i]));
      shape.setAttribute('iGait', this.gaitAttr);
    }
    all.push(this);
    this.mesh = new THREE.InstancedMesh(g, lifeMaterial(), cap);
    this.mesh.name = name;
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = castShadow;
    this.mesh.customDepthMaterial = lifeDepth;
    this.mesh.receiveShadow = false;
    this.mesh.count = 0;
    this.m = new Float32Array(cap * 16);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.gaitAttr.setUsage(THREE.DynamicDrawUsage);
  }

  alloc(): number {
    if (this.count >= this.capacity) return -1;
    const i = this.count++;
    this.hide(i);
    return i;
  }

  pose(i: number, x: number, y: number, z: number, yaw: number, s = 1): void {
    const o = i * 16;
    const c = Math.cos(yaw) * s;
    const n = Math.sin(yaw) * s;
    const m = this.m;
    m[o] = c; m[o + 1] = 0; m[o + 2] = -n; m[o + 3] = 0;
    m[o + 4] = 0; m[o + 5] = s; m[o + 6] = 0; m[o + 7] = 0;
    m[o + 8] = n; m[o + 9] = 0; m[o + 10] = c; m[o + 11] = 0;
    m[o + 12] = x; m[o + 14] = z; m[o + 15] = 1;
    const r = this.reach;
    if (!r) {
      m[o + 13] = y + standingLift(x, y, z);
      return;
    }
    const front = standingLift(x + n * r, y, z + c * r), back = standingLift(x - n * r, y, z - c * r);
    m[o + 9] = (front - back) / (2 * r);
    m[o + 1] = (standingLift(x + c * 0.8, y, z - n * 0.8) - standingLift(x - c * 0.8, y, z + n * 0.8)) / 1.6;
    m[o + 13] = y + (front + back) / 2;
  }

  /** Pose with an extra pitch about the local X axis (heads-down pecking, leaning). */
  posePitch(i: number, x: number, y: number, z: number, yaw: number, pitch: number, s = 1): void {
    const o = i * 16;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const m = this.m;
    m[o] = cy * s; m[o + 1] = 0; m[o + 2] = -sy * s; m[o + 3] = 0;
    m[o + 4] = sy * sp * s; m[o + 5] = cp * s; m[o + 6] = cy * sp * s; m[o + 7] = 0;
    m[o + 8] = sy * cp * s; m[o + 9] = -sp * s; m[o + 10] = cy * cp * s; m[o + 11] = 0;
    m[o + 12] = x; m[o + 13] = y + standingLift(x, y, z); m[o + 14] = z; m[o + 15] = 1;
  }

  hide(i: number): void {
    this.m.fill(0, i * 16, i * 16 + 16);
  }

  colors(i: number, a: THREE.Color, b?: THREE.Color, c?: THREE.Color, d?: THREE.Color, e?: THREE.Color): void {
    a.toArray(this.a, i * 3);
    if (b) b.toArray(this.b, i * 3);
    if (c) c.toArray(this.c, i * 3);
    if (d) d.toArray(this.d, i * 3);
    if (e) e.toArray(this.e, i * 3);
  }

  gait(i: number, freq: number, phase: number, amp: number, w: number): void {
    const o = i * 4;
    this.g[o] = freq;
    this.g[o + 1] = phase;
    this.g[o + 2] = amp;
    this.g[o + 3] = w;
  }

  commitColors(): void {
    const [p0, p1, p2, p3] = this.packed;
    const { a, b, c, d, e } = this;
    for (let i = 0, n = Math.max(1, this.capacity); i < n; i++) {
      const o3 = i * 3, o4 = i * 4;
      p0[o4] = a[o3]; p0[o4 + 1] = a[o3 + 1]; p0[o4 + 2] = a[o3 + 2]; p0[o4 + 3] = b[o3];
      p1[o4] = b[o3 + 1]; p1[o4 + 1] = b[o3 + 2]; p1[o4 + 2] = c[o3]; p1[o4 + 3] = c[o3 + 1];
      p2[o4] = c[o3 + 2]; p2[o4 + 1] = d[o3]; p2[o4 + 2] = d[o3 + 1]; p2[o4 + 3] = d[o3 + 2];
      p3[o4] = e[o3]; p3[o4 + 1] = e[o3 + 1]; p3[o4 + 2] = e[o3 + 2];
    }
    this.recolored = true;
  }

  /** hands what is in view to the graphics card */
  commit(): void {
    const { m, g, drawn, size, count } = this;
    const { inside } = lifeView;
    const to = this.mesh.instanceMatrix.array as Float32Array, gaits = this.gaitAttr.array as Float32Array;
    let n = 0, same = !this.recolored;
    for (let i = 0; i < count; i++) {
      const o = i * 16;
      if (m[o + 15] === 0 || !inside(m[o + 12], m[o + 14], size)) continue;
      if (drawn[n] !== i) {
        drawn[n] = i;
        same = false;
      }
      const at = n * 16;
      for (let k = 0; k < 16; k++) to[at + k] = m[o + k];
      for (let k = 0; k < 4; k++) gaits[n * 4 + k] = g[i * 4 + k];
      n++;
    }
    this.mesh.count = n;
    this.mesh.visible = n > 0;
    if (!n) return;
    const send = (a: THREE.InstancedBufferAttribute) => {
      a.clearUpdateRanges();
      a.addUpdateRange(0, n * a.itemSize);
      a.needsUpdate = true;
    };
    send(this.mesh.instanceMatrix);
    send(this.gaitAttr);
    if (same) return;
    this.recolored = false;
    this.attrs.forEach((a, c) => {
      const from = this.packed[c], into = a.array as Float32Array;
      for (let i = 0; i < n; i++) for (let k = 0, o = drawn[i] * 4; k < 4; k++) into[i * 4 + k] = from[o + k];
      send(a);
    });
  }
}

/** Deterministic PRNG so the city looks the same on every load. */
export function rng(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 1_000_000) / 1_000_000;
  };
}

export const pick = <T,>(r: () => number, arr: readonly T[]): T => arr[Math.floor(r() * arr.length) % arr.length];

/** Cyclist: z, y of hip and crank, crank length, metres per turn of the crank; the left pedal is ahead at first. As scripts/vehicles/bake.py measures the bicycle. */
export const RIDER = { hip: [-0.27, 1.0], crank: [-0.0915, 0.297], arm: 0.178, turn: 4.6 } as const;
