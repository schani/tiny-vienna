import * as THREE from 'three';
import { free } from '../render/free';

export type Kind = Float32ArrayConstructor | Int8ArrayConstructor | Uint16ArrayConstructor;

/** Room for 3 * 2^k numbers, so that pairs and triples never straddle two blocks. */
const FIRST = 3 << 6, LARGEST = 3 << 18;

/** A list of numbers that grows without copying itself; plain lists take eight bytes for each number, and half as much again to spare. */
export class Growing {
  private readonly full: THREE.TypedArray[] = [];
  private now: THREE.TypedArray;
  private at = 0;
  constructor(private readonly kind: Kind) {
    this.now = new kind(FIRST);
  }
  private more(): void {
    this.full.push(this.now);
    this.now = new this.kind(Math.min(LARGEST, this.now.length * 2));
    this.at = 0;
  }
  one(a: number): void {
    if (this.at === this.now.length) this.more();
    this.now[this.at++] = a;
  }
  two(a: number, b: number): void {
    if (this.at === this.now.length) this.more();
    const { now } = this;
    now[this.at] = a;
    now[this.at + 1] = b;
    this.at += 2;
  }
  three(a: number, b: number, c: number): void {
    if (this.at === this.now.length) this.more();
    const { now } = this;
    now[this.at] = a;
    now[this.at + 1] = b;
    now[this.at + 2] = c;
    this.at += 3;
  }
  four(a: number, b: number, c: number, d: number): void {
    this.two(a, b);
    this.two(c, d);
  }
  get length(): number {
    return this.full.reduce((n, f) => n + f.length, this.at);
  }
  /** changes one of the last numbers */
  putBack(fromEnd: number, v: number): void {
    const i = this.at - fromEnd;
    if (i >= 0) this.now[i] = v;
    else {
      const last = this.full[this.full.length - 1];
      last[last.length + i] = v;
    }
  }
  /** everything in one array; the list is empty afterwards */
  take(): THREE.TypedArray {
    const out = new this.kind(this.length);
    let to = 0;
    for (const f of this.full) {
      out.set(f, to);
      to += f.length;
      free(f);
    }
    out.set(this.now.subarray(0, this.at), to);
    free(this.now);
    this.full.length = 0;
    this.now = new this.kind(FIRST);
    this.at = 0;
    return out;
  }
}

/** What the façade shader has to know about a wall: size of a cell in metres (width 0: solid stone, whose mouldings are no picture), and the line from which distances are taken. */
export interface Frame { w: number; h: number; x: number; z: number; dx: number; dz: number; /** windows stand between these metres along the wall */ lo: number; hi: number }
/** distances are stored in steps of 3 mm from here on */
export const AWAY = 20, NOTCH = 0.003;
const short = (v: number) => Math.max(0, Math.min(65535, Math.round(v)));

const to16 = (v: number) => (v >= 1 ? 65535 : v * 65535 + 0.5);

/** Corners of triangles, kept as small as the graphics card gets them. */
export class Corners {
  private readonly at = new Growing(Float32Array);
  private readonly nrm = new Growing(Int8Array);
  private readonly tex = new Growing(Float32Array);
  private readonly col = new Growing(Uint16Array);
  private readonly bld = new Growing(Uint16Array);
  private readonly wall: Growing | null;
  /** of the wall being built */
  frame: Frame | null = null;
  count = 0;
  /** `framed`: walls with drawn façades */
  constructor(framed = false) {
    this.wall = framed ? new Growing(Uint16Array) : null;
  }

  /** `building`: its number + 1 */
  add(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, r: number, g: number, b: number, building = 0): void {
    this.at.three(x, y, z);
    this.nrm.four(Math.round(nx * 127), Math.round(ny * 127), Math.round(nz * 127), 0);
    this.tex.two(u, v);
    this.col.three(to16(r), to16(g), to16(b));
    this.bld.one(building);
    if (this.wall) {
      const f = this.frame;
      if (!f) this.wall.four(0, 0, 0, 0);
      else {
        const s = (x - f.x) * f.dx + (z - f.z) * f.dz;
        this.wall.four(short(f.w * 1000), short(f.h * 1000), short((s - f.lo + AWAY) / NOTCH), short((f.hi - s + AWAY) / NOTCH));
      }
    }
    this.count++;
  }
  /** another colour for one of the last corners */
  tint(fromEnd: number, { r, g, b }: THREE.Color): void {
    this.col.putBack(fromEnd * 3, to16(r));
    this.col.putBack(fromEnd * 3 - 1, to16(g));
    this.col.putBack(fromEnd * 3 - 2, to16(b));
  }
  /** Empties the list. */
  geometry(tagged = true): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.at.take(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nrm.take(), 4, true));
    g.setAttribute('uv', new THREE.BufferAttribute(this.tex.take(), 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.take(), 3, true));
    const ids = this.bld.take();
    if (tagged) g.setAttribute('aBld', new THREE.BufferAttribute(ids, 1));
    if (this.wall) g.setAttribute('aWall', new THREE.BufferAttribute(this.wall.take(), 4));
    this.count = 0;
    return g;
  }
}

/** A list for one more attribute. */
export class Extra {
  private readonly list = new Growing(Float32Array);
  two(a: number, b: number): void {
    this.list.two(a, b);
  }
  four(a: number, b: number, c: number, d: number): void {
    this.list.four(a, b, c, d);
  }
  get length(): number {
    return this.list.length;
  }
  take(size: number): THREE.BufferAttribute {
    return new THREE.BufferAttribute(this.list.take(), size);
  }
}
