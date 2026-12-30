import type { V3 } from '../heroes/churchKit';
import SPINES from './spines.json';

/**
 * Books on their shelves. Every spine is one of a few hundred cut out of photographs of these very shelves (scripts/prunksaal/spines.py), so
 * a book is little more than a rounded back with a head; the lighting pass takes titles, bands and gilding off the sheet of spines.
 * Colour of a corner: number of the spine, place across it, place up it.
 */

/** width over height of each spine, the row of the photograph it stood in, what most of it looks like in linear light, how tall such a book is */
export interface Spine { wide: number; set: number; color: V3; tall?: [number, number] }
export const SHEET = SPINES as unknown as { across: number; down: number; spines: Spine[] };

interface Part { finish: string; pos: Float32Array; nor: Float32Array; col: Float32Array; uv: Float32Array }
class Heap {
  readonly pos: number[] = [];
  readonly nor: number[] = [];
  readonly col: number[] = [];
  corner(p: V3, n: V3, c: V3) { this.pos.push(...p); this.nor.push(...n); this.col.push(c[0] * c[0], c[1] * c[1], c[2] * c[2]); }
  part(finish: string): Part { return { finish, pos: Float32Array.from(this.pos), nor: Float32Array.from(this.nor), col: Float32Array.from(this.col), uv: new Float32Array((this.pos.length / 3) * 2) }; }
}

/** where a shelf stands: `at(u, y, d)` is a place u metres along it, y above its board and d behind its front edge; `n` turns a direction the same way */
export interface Board { long: number; high: number; deep: number; at(u: number, y: number, d: number): V3; turn(u: number, x: number, y: number, z: number): V3 }

export class Books {
  private readonly backs = new Heap();
  private readonly rest = new Heap();
  count = 0;
  private seed: number;
  constructor(seed = 1) { this.seed = seed; }
  private random(): number { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed / 4294967296; }

  private book(b: Board, u: number, w: number, h: number, back: number, kind: number, lean: number) {
    const { backs, rest } = this, S = 4, round = Math.min(0.32 * w, 0.014), tilt = Math.tan(lean);
    // across the back it is a flat arch; the joints lie a little deeper
    const x = (i: number) => (i / S) * w, z = (i: number) => { const e = (2 * i) / S - 1; return back - round * Math.sqrt(Math.max(0, 1 - e * e * 0.98)); };
    const p = (i: number, y: number, d = z(i)): V3 => b.at(u + x(i) + y * tilt, y * (1 - Math.abs(tilt) * 0.12), d);
    const n = (i: number): V3 => { const e = ((2 * i) / S - 1) * 0.82, l = Math.sqrt(1 - e * e); return b.turn(u, e, 0, l); };
    const k = kind / 255;
    for (let i = 0; i < S; i++) {
      const [a, c] = [i / S, (i + 1) / S];
      for (const [q, y, v, m] of [[i, 0, 0, a], [i + 1, 0, 0, c], [i + 1, h, 1, c], [i, 0, 0, a], [i + 1, h, 1, c], [i, h, 1, a]]) backs.corner(p(q, y), n(q), [k, m, v]);
    }
    // boards stand a finger over the leaves; the top edge is what one sees from the gallery
    const deep = Math.min(b.deep - 0.02, h * 0.72), up = b.turn(u, 0, 1, 0), t = SHEET.spines[kind].color.map(Math.sqrt) as V3, leaf: V3 = this.random() < 0.3 ? [0.55, 0.2, 0.14] : [0.62, 0.52, 0.38];
    const quad = (c: V3, m: V3, ...q: V3[]) => { for (const i of [0, 1, 2, 0, 2, 3]) rest.corner(q[i], m, c); };
    quad(leaf, up, p(0, h - 0.004, back), p(S, h - 0.004, back), p(S, h - 0.004, deep), p(0, h - 0.004, deep));
    for (let i = 1; i + 1 <= S; i++) for (const [q, d] of [[0, z(0)], [i, z(i)], [i + 1 > S ? S : i + 1, z(Math.min(S, i + 1))]] as const) rest.corner(p(q, h, d), up, t);
    quad(t, b.turn(u, -1, 0, 0), p(0, 0, deep), p(0, 0, back), p(0, h, back), p(0, h, deep));
    quad(t, b.turn(u, 1, 0, 0), p(S, 0, back), p(S, 0, deep), p(S, h, deep), p(S, h, back));
    this.count++;
  }

  /** Fills a board from end to end with sets of volumes, a few loose ones, and now and then a gap somebody left, where the next ones lean. `red`: only what is bound in red morocco. */
  fill(b: Board, only?: (s: Spine) => boolean) {
    const all = SHEET.spines.map((s, i) => ({ s, i })).filter(({ s }) => !only || only(s)), high = b.high - 0.012;
    let u = 0.004;
    // books of one shelf are of about one size, or there would be other shelves
    const usual = high * (0.80 + 0.13 * this.random());
    while (u < b.long - 0.012) {
      const from = Math.floor(this.random() * all.length), set = all[from].s.set, many = 1 + Math.floor(this.random() ** 2 * 9), h0 = Math.min(high, usual * (0.86 + 0.2 * this.random())), back = 0.012 + 0.03 * this.random() ** 2;
      for (let j = 0; j < many && u < b.long - 0.012; j++) {
        const { s, i } = all[(from + j) % all.length];
        if (s.set !== set) break;
        const h = Math.min(high, h0 * (0.985 + 0.02 * this.random())), w = Math.max(0.011, Math.min(0.115, s.wide * h * (0.94 + 0.12 * this.random())));
        if (u + w > b.long - 0.004) { u = b.long; break; }
        this.book(b, u, w, h, back + 0.006 * this.random(), i, 0);
        u += w + 0.0008 + 0.0012 * this.random();
      }
      if (this.random() < 0.035 && b.long - u > 0.25) u = this.leaning(b, u, all, usual);
    }
  }
  private leaning(b: Board, u: number, all: Array<{ s: Spine; i: number }>, h0: number): number {
    const gap = 0.03 + 0.05 * this.random(), lean = -Math.min(0.24, gap / h0), from = Math.floor(this.random() * all.length);
    u += gap;
    for (let j = 0; j < 2 + this.random() * 3; j++) {
      const { s, i } = all[(from + j) % all.length], h = h0 * 0.95, w = Math.max(0.014, Math.min(0.07, s.wide * h));
      if (u + w > b.long - 0.01) break;
      this.book(b, u, w, h, 0.02, i, lean);
      u += w / Math.cos(lean) + 0.002;
    }
    return u + 0.004;
  }
  parts(): Part[] {
    return [this.backs.part('book'), this.rest.part('leather')];
  }
}
