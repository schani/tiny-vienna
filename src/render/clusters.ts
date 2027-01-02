import { need } from '../need';
import * as THREE from 'three';
import { load, MOST } from './meter';
import { MARK } from './pages';
import type { Answer, Ask, PageData, PageJob } from './pages.worker';

/**
 * Shapes of any fineness, drawn with triangles of about one pixel. Each shape is a web of clusters of some hundred triangles
 * (scripts/clusters/cluster.cpp): for a view one walks it from the coarsest and stops where a finer shape would look the same. What is
 * finer than anybody has looked at stays on the server.
 */

interface Page { part: number; at: number; bytes: number; corners: number; indices: number; clusters: number; first: number; groups: number }
interface Resident { spheres: Float32Array; parts: Int32Array; starts: Uint32Array; vertex: number; index: number }

export class Shape {
  readonly step: number;
  readonly triangles: number;
  readonly lo: number[];
  readonly hi: number[];
  /** centre, radius and error of each group, and its page */
  readonly groups: Float32Array;
  readonly pageOf: Uint32Array;
  readonly pages: Page[];
  readonly needs: number[][];
  readonly there: Array<Resident | null>;
  /** 0 not asked for, 1 on its way, 2 there */
  readonly state: Uint8Array;
  readonly used: Float64Array;
  /** pages there that need this one */
  readonly kids: Uint16Array;
  readonly seen: Uint32Array;
  /** where the groups without anything coarser begin and end */
  readonly roots: number;
  /** pages that stay for good: without the coarsest shape there would be a hole, and nothing would show that something is missing */
  readonly firm: Uint8Array;

  constructor(readonly base: string, head: ArrayBuffer) {
    const f = new Float32Array(head), u = new Uint32Array(head);
    this.step = f[2];
    const [ng, np] = [u[3], u[4]];
    this.triangles = u[5];
    this.lo = [...f.subarray(6, 9)];
    this.hi = [...f.subarray(9, 12)];
    this.groups = new Float32Array(ng * 5);
    this.pageOf = new Uint32Array(ng);
    let roots = 0;
    for (let g = 0; g < ng; g++) {
      for (let a = 0; a < 5; a++) this.groups[g * 5 + a] = f[12 + g * 6 + a];
      this.pageOf[g] = u[12 + g * 6 + 5];
      if (this.groups[g * 5 + 4] > 1e20) roots = g + 1;
    }
    this.roots = roots;
    const o = 12 + ng * 6;
    this.pages = Array.from({ length: np }, (_, i) => { const [part, at, bytes, corners, indices, clusters, first, groups] = u.subarray(o + i * 8, o + i * 8 + 8); return { part, at, bytes, corners, indices, clusters, first, groups }; });
    const n = o + np * 8, l = n + np + 1;
    this.needs = Array.from({ length: np }, (_, i) => [...u.subarray(l + u[n + i], l + u[n + i + 1])]);
    this.there = Array(np).fill(null);
    this.state = new Uint8Array(np);
    this.used = new Float64Array(np);
    this.kids = new Uint16Array(np);
    this.seen = new Uint32Array(ng);
    this.firm = new Uint8Array(np);
    const hold = (p: number) => { if (this.firm[p]) return; this.firm[p] = 1; for (const n of this.needs[p]) hold(n); };
    for (let g = 0; g < roots; g++) hold(this.pageOf[g]);
  }
}

/** a shape set up somewhere */
export interface Setup { shape: Shape; /** from its own axes to the room's; turned, moved and stretched evenly */ place: THREE.Matrix4; /** colour in linear light and stuff; stuff below 0: as it is painted */ tint: THREE.Vector4; back: THREE.Matrix4; scale: number; mid: THREE.Vector3; radius: number }
export function setup(shape: Shape, place = new THREE.Matrix4(), tint = new THREE.Vector4(0, 0, 0, -1)): Setup {
  const scale = Math.cbrt(Math.abs(place.determinant()));
  const [lo, hi] = [new THREE.Vector3(...shape.lo), new THREE.Vector3(...shape.hi)];
  return { shape, place, tint, back: place.clone().invert(), scale, mid: lo.clone().add(hi).multiplyScalar(0.5).applyMatrix4(place), radius: (hi.distanceTo(lo) / 2) * scale };
}

/** what one view needs of one setup */
export interface Batch { setup: Setup; from: number; count: number }
/** draws found for a view, in arrays the graphics card takes as they are */
export class List {
  counts = new Int32Array(1 << 14);
  offsets = new Int32Array(1 << 14);
  batches: Batch[] = [];
  n = 0;
  triangles = 0;
  /** clusters that should be finer but are not there yet */
  missing = 0;
  clear(): this { this.n = this.triangles = this.missing = 0; this.batches = []; return this; }
  add(first: number, count: number, open: number): void {
    this.triangles += count / 3;
    // neighbours in the buffer become one draw
    if (this.n > open && this.offsets[this.n - 1] + this.counts[this.n - 1] * 4 === first * 4) { this.counts[this.n - 1] += count; return; }
    if (this.n === this.counts.length) {
      const grow = (a: Int32Array<ArrayBuffer>) => { const b = new Int32Array(a.length * 2); b.set(a); return b; };
      this.counts = grow(this.counts);
      this.offsets = grow(this.offsets);
    }
    this.counts[this.n] = count;
    this.offsets[this.n++] = first * 4;
  }
}
/** `eye` null: from infinitely far, `pixels` then counts per metre; else per unit of angle. `ask`: may fetch what is missing. */
export interface View { clip: THREE.Matrix4; eye: THREE.Vector3 | null; pixels: number; /** strays of so many pixels are not seen */ slack: number; ask?: boolean; /** how much it matters against other views */ worth?: number; near?: number }

/** free places in one long row */
class Row {
  private free: Array<[number, number]>;
  constructor(readonly size: number) { this.free = [[0, size]]; }
  /** how much of it is free */
  get share(): number { return this.free.reduce((s, [, l]) => s + l, 0) / this.size; }
  take(n: number): number {
    const i = this.free.findIndex(([, l]) => l >= n);
    if (i < 0) return -1;
    const [at, l] = this.free[i];
    if (l === n) this.free.splice(i, 1);
    else this.free[i] = [at + n, l - n];
    return at;
  }
  give(at: number, n: number): void {
    let i = this.free.findIndex(([a]) => a > at);
    if (i < 0) i = this.free.length;
    this.free.splice(i, 0, [at, n]);
    if (i + 1 < this.free.length && at + n === this.free[i + 1][0]) { this.free[i][1] += this.free[i + 1][1]; this.free.splice(i + 1, 1); }
    if (i > 0 && this.free[i - 1][0] + this.free[i - 1][1] === at) { this.free[i - 1][1] += this.free[i][1]; this.free.splice(i, 1); }
  }
}

const STRIDE = 16;
type Multi = { multiDrawElementsWEBGL(mode: number, counts: Int32Array, co: number, type: number, offsets: Int32Array, oo: number, n: number): void };

export class Clusters {
  readonly shapes: Shape[] = [];
  private readonly corners: Row;
  private readonly index: Row;
  private readonly vbo: WebGLBuffer;
  private readonly ibo: WebGLBuffer;
  private readonly vao: WebGLVertexArrayObject;
  private readonly multi: Multi | null;
  private readonly workers: Array<{ worker: Worker; asks: number }> = [];
  private wants = new Map<number, { shape: Shape; page: number; worth: number; /** for what one looks at; the rest gets only room that is free anyway */ first: boolean }>();
  private readonly jobs = new Map<number, { shape: Shape; page: number; vertex: number; index: number }>();
  private arrived: PageData[] = [];
  private busy = 0;
  private next = 0;
  private stamp = 0;
  /** rises when something has arrived or gone */
  version = 0;
  private gone = false;
  /** above 1 while there is no room for all that would be good to have: everything gets a little coarser then, instead of some things a lot */
  tight = 1;
  private calm = 0;

  constructor(private readonly gl: WebGL2RenderingContext, corners = 5e6, index = 15e6) {
    this.corners = new Row(corners);
    this.index = new Row(index);
    this.multi = gl.getExtension('WEBGL_multi_draw') as Multi | null;
    this.vao = gl.createVertexArray()!;
    this.vbo = gl.createBuffer()!;
    this.ibo = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, corners * STRIDE, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index * 4, gl.STATIC_DRAW);
    gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_SHORT, STRIDE, 0);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, STRIDE, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, STRIDE, 12);
    for (const i of [0, 1, 2]) gl.enableVertexAttribArray(i);
    gl.bindVertexArray(null);
    // unpacking keeps one of them busy at about six megabytes a second
    for (let i = Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 4) >> 1)); i > 0; i--) {
      const w = { worker: new Worker(new URL('./pages.worker.ts', import.meta.url), { type: 'module' }), asks: 0 };
      w.worker.onmessage = ({ data }: MessageEvent<Answer>) => {
        if ('page' in data) { this.arrived.push(data.page); return; }
        this.busy--;
        w.asks--;
        for (const id of data.failed) { const j = this.jobs.get(id)!; this.drop(j.shape.pages[j.page], j); j.shape.state[j.page] = 0; for (const n of j.shape.needs[j.page]) j.shape.kids[n]--; this.jobs.delete(id); }
      };
      this.workers.push(w);
    }
  }
  private drop(p: Page, at: { vertex: number; index: number }): void {
    this.corners.give(at.vertex, p.corners);
    this.index.give(at.index, p.indices);
  }

  async load(url: string, priority?: RequestPriority): Promise<Shape> {
    // one that the browser has kept from before may speak of pages that are gone
    const head = await need(url, async (r) => { const b = await r.arrayBuffer(); if (new Uint32Array(b, 0, 1)[0] !== MARK) throw new Error('an outdated shape'); return b; }, priority ? { priority } : undefined);
    const s = new Shape(url.replace(/\.twg$/, ''), head);
    this.shapes.push(s);
    return s;
  }
  /** asks for all that strays more than `error` from the true shape, in the shape's own measure */
  want(s: Shape, error: number): void {
    for (let g = 0; g < s.pageOf.length; g++) if (s.groups[g * 5 + 4] > error) this.ask(s, s.pageOf[g], 1e6 + s.groups[g * 5 + 4]);
  }
  /** whether all of that is there */
  has(s: Shape, error: number): boolean {
    for (let g = 0; g < s.pageOf.length; g++) if (s.groups[g * 5 + 4] > error && s.state[s.pageOf[g]] !== 2) return false;
    return true;
  }
  private ask(s: Shape, page: number, worth: number, first = true): void {
    if (s.state[page] === 2) return;
    // what it refines comes first, also if it is itself on its way
    for (const n of s.needs[page]) if (s.state[n] !== 2) this.ask(s, n, worth * 1.01, first);
    if (s.state[page]) return;
    const key = this.shapes.indexOf(s) * 65536 + page, had = this.wants.get(key);
    if (!had) this.wants.set(key, { shape: s, page, worth, first });
    else { had.worth = Math.max(had.worth, worth); had.first ||= first; }
  }

  /** Requests every in-frustum page within `maxDist` metres in one parallel wave (no level-by-level wait), returning how many are not yet resident. */
  prefetchView(setups: Iterable<Setup>, view: View, maxDist = 80): number {
    const planes = Array.from({ length: 6 }, () => new THREE.Vector4());
    const m = view.clip.elements;
    for (let i = 0; i < 6; i++) {
      const r = i >> 1, s = i & 1 ? -1 : 1;
      planes[i].set(m[3] + s * m[r], m[7] + s * m[4 + r], m[11] + s * m[8 + r], m[15] + s * m[12 + r]);
      planes[i].divideScalar(Math.hypot(planes[i].x, planes[i].y, planes[i].z) || 1);
    }
    const eye = new THREE.Vector3(), least = view.near ?? 0.12, worth = view.worth ?? 1;
    const P = new Float64Array(24), missing = new Set<number>();
    for (const it of setups) {
      if (planes.some((p) => p.x * it.mid.x + p.y * it.mid.y + p.z * it.mid.z + p.w < -it.radius)) continue;
      if (view.eye && view.eye.distanceTo(it.mid) - it.radius > maxDist) continue;
      const { shape: s, scale } = it, { groups: G, pageOf, state } = s;
      const si = this.shapes.indexOf(s);
      if (view.eye) eye.copy(view.eye).applyMatrix4(it.back);
      const e = it.place.elements;
      planes.forEach((p, i) => {
        P[i * 4] = p.x * e[0] + p.y * e[1] + p.z * e[2]; P[i * 4 + 1] = p.x * e[4] + p.y * e[5] + p.z * e[6]; P[i * 4 + 2] = p.x * e[8] + p.y * e[9] + p.z * e[10]; P[i * 4 + 3] = p.x * e[12] + p.y * e[13] + p.z * e[14] + p.w;
        for (let a = 0; a < 4; a++) P[i * 4 + a] /= scale;
      });
      const [ex, ey, ez] = [eye.x, eye.y, eye.z], near = least / scale, farLimit = maxDist / scale;
      const limit = (view.slack * this.tight) / view.pixels;
      const out = (x: number, y: number, z: number, r: number) => {
        for (let i = 0; i < 24; i += 4) if (P[i] * x + P[i + 1] * y + P[i + 2] * z + P[i + 3] < -r) return true;
        return false;
      };
      for (let g = 0; g < pageOf.length; g++) {
        const o = g * 5;
        if (out(G[o], G[o + 1], G[o + 2], G[o + 3])) continue;
        const d = Math.max(near, Math.hypot(G[o] - ex, G[o + 1] - ey, G[o + 2] - ez) - G[o + 3]);
        if (d > farLimit) continue;
        const q = G[o + 4] / d;
        if (q <= limit) continue;
        const p = pageOf[g];
        if (state[p] !== 2) {
          missing.add(si * 65536 + p);
          if (view.ask) this.ask(s, p, 1e8 + (q / limit) * worth, true);
        }
      }
    }
    return missing.size;
  }

  /** the clusters that a view needs */
  select(list: List, setups: Iterable<Setup>, view: View): List {
    const planes = Array.from({ length: 6 }, () => new THREE.Vector4());
    const m = view.clip.elements;
    for (let i = 0; i < 6; i++) {
      const r = i >> 1, s = i & 1 ? -1 : 1;
      planes[i].set(m[3] + s * m[r], m[7] + s * m[4 + r], m[11] + s * m[8 + r], m[15] + s * m[12 + r]);
      planes[i].divideScalar(Math.hypot(planes[i].x, planes[i].y, planes[i].z) || 1);
    }
    const now = performance.now(), eye = new THREE.Vector3(), least = view.near ?? 0.12, worth = view.worth ?? 1;
    // lamps and mirror images look everywhere all the time: what only they see need not stay
    const first = !!view.ask && worth >= 0.3;
    const P = new Float64Array(24), stack: number[] = [];
    for (const it of setups) {
      if (planes.some((p) => p.x * it.mid.x + p.y * it.mid.y + p.z * it.mid.z + p.w < -it.radius)) continue;
      const { shape: s, scale } = it, { groups: G, pageOf, there, seen } = s;
      // everything in the shape's own axes
      if (view.eye) eye.copy(view.eye).applyMatrix4(it.back);
      const e = it.place.elements;
      planes.forEach((p, i) => {
        P[i * 4] = p.x * e[0] + p.y * e[1] + p.z * e[2]; P[i * 4 + 1] = p.x * e[4] + p.y * e[5] + p.z * e[6]; P[i * 4 + 2] = p.x * e[8] + p.y * e[9] + p.z * e[10]; P[i * 4 + 3] = p.x * e[12] + p.y * e[13] + p.z * e[14] + p.w;
        for (let a = 0; a < 4; a++) P[i * 4 + a] /= scale;
      });
      const [ex, ey, ez] = [eye.x, eye.y, eye.z], near = least / scale, flat = !view.eye;
      const limit = (view.slack * this.tight) / view.pixels / (flat ? scale : 1);
      const out = (x: number, y: number, z: number, r: number) => {
        for (let i = 0; i < 24; i += 4) if (P[i] * x + P[i + 1] * y + P[i + 2] * z + P[i + 3] < -r) return true;
        return false;
      };
      const stamp = (this.stamp += 2);
      const from = list.n;
      stack.length = 0;
      for (let g = 0; g < s.roots; g++) if (there[pageOf[g]]) stack.push(g); else { list.missing++; this.ask(s, pageOf[g], 1e9); }
      while (stack.length) {
        const g = stack.pop()!, page = pageOf[g], r = there[page]!, k = g - s.pages[page].first;
        if (first) s.used[page] = now;
        const { spheres: S, parts: Q } = r;
        for (let c = r.starts[k]; c < r.starts[k + 1]; c++) {
          const f = Q[c * 3];
          if (f >= 0) {
            // stamp: finer shape is drawn, stamp + 1: it is not
            if (seen[f] !== stamp && seen[f] !== stamp + 1) {
              const o = f * 5;
              seen[f] = stamp + 1;
              if (out(G[o], G[o + 1], G[o + 2], G[o + 3])) { /* not in view: neither of the two is */ } else {
                const d = flat ? 1 : Math.max(near, Math.hypot(G[o] - ex, G[o + 1] - ey, G[o + 2] - ez) - G[o + 3]);
                const q = G[o + 4] / d;
                if (q > limit) {
                  const p = pageOf[f];
                  if (there[p]) { seen[f] = stamp; stack.push(f); } else { list.missing++; if (view.ask) this.ask(s, p, (d * scale < 80 ? 10 : 1) * (q / limit) * worth, first); }
                }
              }
            }
            if (seen[f] === stamp) continue;
          }
          if (!out(S[c * 4], S[c * 4 + 1], S[c * 4 + 2], S[c * 4 + 3])) list.add(r.index + Q[c * 3 + 1], Q[c * 3 + 2], from);
        }
      }
      if (list.n > from) list.batches.push({ setup: it, from, count: list.n - from });
    }
    return list;
  }

  /** draws with the program in use; `before` sets what differs between setups */
  draw(list: List, before: (s: Setup) => void): void {
    const { gl } = this;
    gl.bindVertexArray(this.vao);
    for (const b of list.batches) {
      before(b.setup);
      if (this.multi)
        for (let from = b.from, i = from, n = 0; i < b.from + b.count; ) {
          n += list.counts[i++];
          if (n < MOST / 2 && i < b.from + b.count) continue;
          load(n);
          this.multi.multiDrawElementsWEBGL(gl.TRIANGLES, list.counts, from, gl.UNSIGNED_INT, list.offsets, from, i - from);
          from = i;
          n = 0;
        }
      else for (let i = b.from; i < b.from + b.count; i++) gl.drawElements(gl.TRIANGLES, list.counts[i], gl.UNSIGNED_INT, list.offsets[i]);
    }
    gl.bindVertexArray(null);
  }

  private room(p: Page, now: number): { vertex: number; index: number } | null {
    for (;;) {
      const vertex = this.corners.take(p.corners), index = vertex < 0 ? -1 : this.index.take(p.indices);
      if (index >= 0) return { vertex, index };
      if (vertex >= 0) this.corners.give(vertex, p.corners);
      // the page not looked at for the longest time goes, unless finer ones build on it
      let old = now - 700, who: [Shape, number] | null = null;
      for (const s of this.shapes) for (let i = 0; i < s.pages.length; i++) if (s.there[i] && !s.firm[i] && !s.kids[i] && s.used[i] < old) { old = s.used[i]; who = [s, i]; }
      if (!who) return null;
      const [s, i] = who;
      this.drop(s.pages[i], s.there[i]!);
      s.there[i] = null;
      s.state[i] = 0;
      for (const n of s.needs[i]) s.kids[n]--;
      this.version++;
    }
  }
  /** Sends for what views have asked for and takes in what has come, up to so many megabytes. True when nothing is under way. */
  step(megabytes: number, recover = true, urgent = false): boolean {
    const { gl } = this, now = performance.now();
    let left = megabytes * 1e6;
    if (this.arrived.length) {
      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
      // element buffers belong to the vertex array, so this one goes in by another door
      gl.bindBuffer(gl.COPY_WRITE_BUFFER, this.ibo);
      this.arrived = this.arrived.filter((d) => {
        const j = this.jobs.get(d.id)!;
        // coarse before fine
        if (left <= 0 || j.shape.needs[j.page].some((n) => !j.shape.there[n])) return true;
        left -= d.corners.byteLength + d.index.byteLength;
        gl.bufferSubData(gl.ARRAY_BUFFER, j.vertex * STRIDE, new Uint8Array(d.corners));
        gl.bufferSubData(gl.COPY_WRITE_BUFFER, j.index * 4, new Uint32Array(d.index));
        j.shape.there[j.page] = { spheres: new Float32Array(d.spheres), parts: new Int32Array(d.parts), starts: new Uint32Array(d.starts), vertex: j.vertex, index: j.index };
        j.shape.state[j.page] = 2;
        j.shape.used[j.page] = now;
        this.jobs.delete(d.id);
        this.version++;
        return false;
      });
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
    }
    const maxBusy = urgent ? 14 : 10, maxSent = urgent ? 80 : 40;
    if (this.wants.size && this.busy < maxBusy) {
      const list = [...this.wants.values()].sort((a, b) => Number(b.first) - Number(a.first) || b.worth - a.worth);
      let sent = 0, full = false;
      while (list.length && this.busy < maxBusy && sent < maxSent) {
        const { shape: s, page, first } = list.shift()!;
        if (s.state[page]) continue;
        if (!first && (this.index.share < 0.15 || this.corners.share < 0.15)) break;
        // its neighbours in the file come along when they are wanted, too
        const run = [page];
        const wanted = (i: number) => i >= 0 && i < s.pages.length && !s.state[i] && s.pages[i].part === s.pages[page].part && this.wants.has(this.shapes.indexOf(s) * 65536 + i);
        while (run.length < 12 && wanted(run[run.length - 1] + 1)) run.push(run[run.length - 1] + 1);
        while (run.length < 12 && wanted(run[0] - 1)) run.unshift(run[0] - 1);
        const pages: PageJob[] = [];
        for (const i of run) {
          const p = s.pages[i], at = this.room(p, now);
          // all in use
          if (!at) { full = true; break; }
          const id = this.next++;
          this.jobs.set(id, { shape: s, page: i, ...at });
          s.state[i] = 1;
          // from now on, or what it refines could go before it is here, and it would wait for ever
          for (const n of s.needs[i]) s.kids[n]++;
          pages.push({ id, at: p.at, bytes: p.bytes, corners: p.corners, indices: p.indices, clusters: p.clusters, groups: p.groups, base: at.vertex });
          sent++;
        }
        if (!pages.length) break;
        this.busy++;
        const w = this.workers.reduce((a, b) => (b.asks < a.asks ? b : a));
        w.asks++;
        w.worker.postMessage({ url: `${s.base}.${s.pages[page].part}.pages`, step: s.step, pages, priority: first ? 'high' : 'low' } satisfies Ask);
      }
      if (full) { this.tight = Math.min(5, this.tight * 1.03); this.calm = now + 3000; }
    }
    // Reclaim detail as the eye moves and pages leave the view. Under pressure
    // retrying every frame at a fixed eye cycles through the same LODs forever,
    // invalidating the entire accumulated picture even with no missing pages.
    if (recover && this.tight > 1 && now > this.calm) this.tight = Math.max(1, this.tight * 0.997);
    this.wants.clear();
    return !this.busy && !this.arrived.length;
  }
  get idle(): boolean { return !this.busy && !this.arrived.length; }

  dispose(): void {
    if (this.gone) return;
    this.gone = true;
    for (const w of this.workers) w.worker.terminate();
    this.gl.deleteBuffer(this.vbo);
    this.gl.deleteBuffer(this.ibo);
    this.gl.deleteVertexArray(this.vao);
  }
}
