import * as THREE from 'three';
import { POSE, REAL_POSE, type BodyMesh } from '../geometry/life/bodyMesh';
import { citizenLook, citizens, citizenVaryings, citizenShape, isHere, REAL_OFF } from '../geometry/life/citizens';
import type { BodyKind } from '../geometry/life/figures';
import { Walker, type GestureName } from '../geometry/life/walker';
import { FROM_CORNER } from './naveShader';

/**
 * People who visit a hall: the same real ones one meets in the streets (geometry/life/citizens.ts), drawn into the pictures of the hall's own renderer, so that its lamps and
 * windows light them. They stand before things for a while, speak in low voices, and stroll to the next.
 */

/** a place to look from: x and z, then what one looks at */
export type Spot = readonly [number, number, number, number];
export interface Party { /** man or woman, and which of them, 0..1 */ who: ReadonlyArray<readonly ['man' | 'woman', number]>; /** places they go to, in any order; the first is where they start */ spots: readonly number[]; /** seconds in one place, about */ long: number; holds?: GestureName }
export interface Visitors { spots: readonly Spot[]; parties: readonly Party[] }

const CELL = 0.4, SHOULDERS = 0.62, PACE = 0.72;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** ways between places, on a coarse raster of the floor */
class Paths {
  private readonly open: Uint8Array;
  private readonly w: number;
  private readonly h: number;
  constructor(private readonly x0: number, private readonly z0: number, x1: number, z1: number, private readonly free: (x: number, z: number) => boolean) {
    this.w = Math.ceil((x1 - x0) / CELL); this.h = Math.ceil((z1 - z0) / CELL);
    this.open = new Uint8Array(this.w * this.h);
    const r = 0.18;
    for (let j = 0; j < this.h; j++) for (let i = 0; i < this.w; i++) {
      const [x, z] = this.at(j * this.w + i);
      this.open[j * this.w + i] = [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].every(([a, b]) => free(x + a, z + b)) ? 1 : 0;
    }
  }
  private at(k: number): [number, number] { return [this.x0 + ((k % this.w) + 0.5) * CELL, this.z0 + (Math.floor(k / this.w) + 0.5) * CELL]; }
  private near(x: number, z: number): number {
    let best = -1, d = 9;
    const [i, j] = [Math.floor((x - this.x0) / CELL), Math.floor((z - this.z0) / CELL)];
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) {
      const k = (j + b) * this.w + i + a;
      if (i + a < 0 || i + a >= this.w || !this.open[k]) continue;
      const [u, v] = this.at(k), e = Math.hypot(u - x, v - z);
      if (e < d) { d = e; best = k; }
    }
    return best;
  }
  private clear(a: readonly number[], b: readonly number[]): boolean {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / 0.15), [px, pz] = [(-(b[1] - a[1]) / (l || 1)) * 0.16, ((b[0] - a[0]) / (l || 1)) * 0.16];
    for (let i = 0; i <= n; i++) { const [x, z] = [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]; if (!this.free(x + px, z + pz) || !this.free(x - px, z - pz)) return false; }
    return true;
  }
  /** corners of the way from a to b, b last; null if there is none */
  way(a: readonly [number, number], b: readonly [number, number]): Array<[number, number]> | null {
    const { w, h, open } = this, from = this.near(...a), to = this.near(...b);
    if (from < 0 || to < 0) return null;
    const before = new Int32Array(w * h).fill(-1), cost = new Float32Array(w * h).fill(1e9), queue: number[][] = [];
    const push = (k: number) => { const f = Math.floor((cost[k] + this.guess(k, to)) * 2); (queue[f] ??= []).push(k); };
    cost[from] = 0; push(from);
    for (let f = 0; f < queue.length; f++) for (let k; (k = queue[f]?.pop()) !== undefined; ) {
      if (k === to) { f = queue.length; break; }
      const i = k % w;
      for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) {
        const n = k + y * w + x;
        if ((!x && !y) || i + x < 0 || i + x >= w || n < 0 || n >= w * h || !open[n] || (x && y && (!open[k + x] || !open[k + y * w]))) continue;
        const c = cost[k] + Math.hypot(x, y);
        if (c < cost[n] - 1e-4) { cost[n] = c; before[n] = k; push(n); }
      }
    }
    if (before[to] < 0 && to !== from) return null;
    const cells: Array<[number, number]> = [];
    for (let k = to; k >= 0; k = before[k]) cells.push(this.at(k));
    cells.reverse();
    cells[0] = [...a]; cells[cells.length - 1] = [...b];
    // straight wherever nothing stands between
    const out: Array<[number, number]> = [];
    for (let i = 0; i < cells.length - 1; ) { let j = cells.length - 1; while (j > i + 1 && !this.clear(cells[i], cells[j])) j--; out.push(cells[j]); i = j; }
    return out;
  }
  private guess(k: number, to: number): number { const { w } = this; return Math.hypot((k % w) - (to % w), Math.floor(k / w) - Math.floor(to / w)); }
}

interface Guest { w: Walker; who: number; party: Group; nr: number; way: Array<[number, number]>; end: [number, number]; look: number; late: number; stuck: number }
interface Group { is: Party; at: number; until: number; word: number; next: number; members: Guest[] }

const VERTEX = /* glsl */ `
#define REAL
#define PI 3.14159265359
${REAL_POSE}
uniform mat4 uClip;
varying vec3 vN;
void main() {
  vec3 p, n;
  if ( folkCorner( p, n ) ) bPose( p, n ); else p = vec3( 0.0, -1e4, 0.0 );
  vN = n;
  gl_Position = uClip * vec4( p, 1.0 );
}`;
const FRAGMENT = /* glsl */ `
precision highp int;
precision highp sampler2DArray;
layout( location = 0 ) out vec4 oBase;
layout( location = 1 ) out uvec4 oNor;
varying vec3 vN;
${citizenVaryings}
${FROM_CORNER}
void main() {
  vec4 diffuseColor = vec4( 1.0 );
  ${citizenLook}
  vec3 n = normalize( vN );
  if ( vWho.y > 1.5 && ! gl_FrontFacing ) n = - n;
  // of no stuff the hall knows: dull, as it is
  oBase = vec4( sqrt( clamp( diffuseColor.rgb, 0.0, 1.0 ) ), 250.0 / 255.0 );
  oNor = uvec4( uvec2( ( fold( n ) * 0.5 + 0.5 ) * 65535.0 + 0.5 ), 32896u, 65280u );
}`;

export class Guests {
  private readonly scene = new THREE.Scene();
  private readonly poses: Float32Array;
  private readonly drawn: THREE.InstancedInterleavedBuffer;
  private readonly looks: THREE.InstancedInterleavedBuffer;
  private readonly meshes: Array<THREE.Mesh[]> = [];
  private readonly guests: Guest[] = [];
  private readonly groups: Group[] = [];
  private readonly material: THREE.ShaderMaterial;
  private readonly paths: Paths;
  private now = 0;
  private seed = 11;
  private readonly R = () => { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; };

  /** `floor`: its height; `free`: whether one can stand somewhere; `spots`: where each stands, w 0 for nobody */
  constructor(private readonly is: Visitors, private readonly floor: number, free: (x: number, z: number) => boolean, readonly spots: THREE.Vector4[]) {
    const xs = is.spots.map((s) => s[0]), zs = is.spots.map((s) => s[1]);
    this.paths = new Paths(Math.min(...xs) - 3, Math.min(...zs) - 3, Math.max(...xs) + 3, Math.max(...zs) + 3, free);
    const n = is.parties.reduce((s, p) => s + p.who.length, 0);
    this.poses = new Float32Array(n * POSE);
    this.drawn = new THREE.InstancedInterleavedBuffer(new Float32Array(n * POSE), POSE, 1);
    this.drawn.setUsage(THREE.DynamicDrawUsage);
    const look = new Uint32Array(n * 8);
    this.looks = new THREE.InstancedInterleavedBuffer(look, 8, 1);
    this.material = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, name: 'guests', side: THREE.DoubleSide, uniforms: { ...citizens.uniforms, uNow: { value: 0 }, uClip: { value: new THREE.Matrix4() } }, vertexShader: VERTEX, fragmentShader: FRAGMENT });
    this.scene.matrixWorldAutoUpdate = false;
    const mesh = { p: this.poses, hide: () => {} } as unknown as BodyMesh;
    for (const party of is.parties) {
      const g: Group = { is: party, at: party.spots[0], until: this.R() * party.long, word: 0, next: 0, members: [] };
      party.who.forEach(([kind, r], nr) => {
        const slot = this.guests.length, who = citizens.dress(kind, r, look, slot * 8, this.R);
        const w = new Walker(mesh, slot, kind as BodyKind, (kind === 'man' ? 0.97 : 0.96) + 0.06 * this.R(), this.R);
        const [end, yaw] = this.stance(g, nr);
        w.x = end[0]; w.z = end[1]; w.yaw = yaw; w.gesture = party.holds ?? 'free';
        const one: Guest = { w, who, party: g, nr, way: [], end, look: yaw, late: 0, stuck: 0 };
        g.members.push(one); this.guests.push(one); this.meshes.push([]);
      });
      this.groups.push(g);
    }
  }
  /** where the n-th of a group stands at its place, and which way */
  private stance(g: Group, nr: number): [[number, number], number] {
    const [x, z, lx, lz] = this.is.spots[g.at], n = g.is.who.length, yaw = Math.atan2(lx - x, lz - z), off = (nr - (n - 1) / 2) * 0.72, back = n > 2 && nr % 2 ? 0.34 : 0;
    const p: [number, number] = [x + Math.cos(yaw) * off - Math.sin(yaw) * back, z - Math.sin(yaw) * off - Math.cos(yaw) * back];
    return [p, Math.atan2(lx - p[0], lz - p[1]) + (n > 1 ? (this.R() - 0.5) * 0.3 : 0)];
  }

  /** `eye`: whom to make way for, in the hall's axes */
  step(dt: number, eye: THREE.Vector3): void {
    dt = Math.min(dt, 0.1);
    this.now += dt;
    const { now, R } = this;
    for (const g of this.groups) {
      const all = g.members.every((m) => !m.way.length);
      if (all && now > g.until && g.is.spots.length > 1) {
        const taken = this.groups.map((o) => o.at), choice = g.is.spots.filter((s) => !taken.includes(s));
        g.until = now + 6;
        if (!choice.length) continue;
        g.at = choice[Math.floor(R() * choice.length)];
        g.members.forEach((m, i) => {
          const [end, look] = this.stance(g, m.nr), way = this.paths.way([m.w.x, m.w.z], end);
          if (!way) return;
          Object.assign(m, { way, end, look, late: now + 0.3 + i * (0.7 + R()), stuck: 0 });
        });
        g.until = now + g.is.long * (0.6 + 0.9 * R());
      } else if (all && g.members.length > 1 && now > g.next) {
        // one says something to the others
        g.word = Math.floor(R() * (g.members.length + 1));
        g.next = now + 2.5 + R() * 6;
        g.members.forEach((m, i) => {
          m.w.gesture = i === g.word ? 'talk' : (g.is.holds ?? 'free');
          const to = g.members[i === g.word ? (i + 1) % g.members.length : g.word];
          if (to && R() < 0.8) m.w.heed(to.w.x, to.w.z, 1 + R() * 3);
        });
      }
    }
    for (const m of this.guests) {
      const { w } = m;
      if (m.way.length && now > m.late) {
        w.gesture = 'free';
        while (m.way.length > 1 && Math.hypot(m.way[0][0] - w.x, m.way[0][1] - w.z) < 0.45) m.way.shift();
        const [tx, tz] = m.way[0], left = Math.hypot(tx - w.x, tz - w.z), yaw = Math.atan2(tx - w.x, tz - w.z);
        let clear = m.way.length > 1 ? 9 : left + 0.12;
        const ahead = (x: number, z: number, r: number) => { const dx = x - w.x, dz = z - w.z, f = dx * Math.sin(w.yaw) + dz * Math.cos(w.yaw), s = Math.abs(dx * Math.cos(w.yaw) - dz * Math.sin(w.yaw)); if (f > 0 && f < 2.2 && s < r) clear = Math.min(clear, Math.max(0, f - r)); };
        for (const o of this.guests) if (o !== m) ahead(o.w.x, o.w.z, SHOULDERS * (o.party === m.party ? 0.7 : 1));
        ahead(eye.x, eye.z, 0.75);
        m.stuck = w.speed < 0.05 ? m.stuck + dt : 0;
        w.move(yaw, PACE * (0.92 + 0.16 * ((m.who * 0.37) % 1)), clear, dt);
        if (m.way.length === 1 && left < 0.16) m.way = [];
        else if (m.stuck > 4) { const way = this.paths.way([w.x, w.z], m.end); m.stuck = 0; if (way) m.way = way; if (left < 0.8 && m.way.length === 1) m.way = []; }
      } else w.move(Math.abs(wrap(m.look - w.yaw)) > 0.05 ? m.look : w.yaw, 0, 9, dt);
      w.show(dt, () => this.floor);
      this.spots[w.slot]?.set(w.x, this.floor, w.z, w.size);
    }
    (this.drawn.array as Float32Array).set(this.poses);
    this.drawn.needsUpdate = true;
    this.material.uniforms.uNow.value = now;
  }

  /** into colour, direction and depth, which are bound already */
  draw(renderer: THREE.WebGLRenderer, camera: THREE.Camera, clip: THREE.Matrix4, eye: THREE.Vector3): void {
    this.scene.children = [];
    for (const { w, who } of this.guests) {
      if (!isHere(who)) continue;
      const d = Math.hypot(w.x - eye.x, w.z - eye.z), fine = REAL_OFF.findIndex((far) => d < far);
      if (fine < 0 || d < 0.35) continue;
      this.scene.children.push(this.meshes[w.slot][fine] ??= this.shape(w.slot, who, fine));
    }
    if (!this.scene.children.length) return;
    (this.material.uniforms.uClip.value as THREE.Matrix4).copy(clip);
    this.material.uniformsNeedUpdate = true;
    renderer.render(this.scene, camera);
  }
  private shape(slot: number, who: number, fine: number): THREE.Mesh {
    const from = citizenShape(who, fine), g = new THREE.InstancedBufferGeometry();
    g.index = from.index;
    g.setDrawRange(from.drawRange.start, from.drawRange.count);
    g.setAttribute('position', from.getAttribute('position'));
    ['iPlace', 'iTurn', 'iFootL', 'iFootR', 'iArmL', 'iArmR', 'iBody'].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(this.drawn, 4, slot * POSE + i * 4)));
    g.setAttribute('iLookA', new THREE.InterleavedBufferAttribute(this.looks, 4, slot * 8));
    g.setAttribute('iLookB', new THREE.InterleavedBufferAttribute(this.looks, 4, slot * 8 + 4));
    g.instanceCount = 1;
    const m = new THREE.Mesh(g, this.material);
    m.frustumCulled = m.matrixAutoUpdate = false;
    return m;
  }
  dispose(): void {
    this.material.dispose();
    for (const m of this.meshes.flat()) if (m) { const g = m.geometry; g.index = null; for (const n of Object.keys(g.attributes)) if (n === 'position') g.deleteAttribute(n); g.dispose(); }
  }
}
