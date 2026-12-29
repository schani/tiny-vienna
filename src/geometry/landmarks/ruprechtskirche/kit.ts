import { outline } from '../../heroes/churchKit';
import { StoneKit, type Tint, type V2, type V3 } from '../maria-am-gestade/kit';

export type { Tint, V2, V3 };
/** hole in a wall: opening at the wall front, and the smaller light at its bottom */
export interface Light { x: number; y: number; w: number; h: number; top?: 'gothic' | 'round' | 'flat'; /** light: width, sill, height */ in?: [number, number, number]; deep?: number; fill?: Tint | null; bars?: number }

export const MORTAR: Tint = '#a39781';
export const RENDER: Tint = '#a89c86';
export const MARGIN: Tint = '#b0a48c';
const STONES: Tint[] = ['#a4977f', '#978a73', '#ada089', '#8d8169', '#a4906f', '#9b8f7b', '#b2a68f', '#93836b'];
const LEAVES: Tint[] = ['#4f6b32', '#5f7d3a', '#6d8a45', '#435c2c', '#7a934f'];
const PANES: Tint[] = ['glass:#3b2226', 'glass:#22304a', 'glass:#4a3a22', 'glass:#2a3a34', 'glass:#2b2830'];

/** Old masonry: rough stones laid by hand, windows with plain sloping sides, creepers. */
export class RubbleKit extends StoneKit {
  /** wall with openings; `outer` for a gable */
  front2(t: Tint, x0: number, x1: number, y0: number, y1: number, holes: Light[], outer?: V2[]) {
    const line = (o: Light) => outline({ x: o.x, y: o.y, w: o.w, h: o.h, top: o.top ?? 'flat' });
    this.sheet(t, outer ?? [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], holes.map(line), 0);
    for (const o of holes) {
      const deep = o.deep ?? 0.35;
      const [w, y, h] = o.in ?? [o.w, o.y, o.h];
      const a = line(o);
      const b = outline({ x: o.x, y, w, h, top: o.top ?? 'flat' });
      this.smooth(() => a.forEach((_, i) => {
        const j = (i + 1) % a.length;
        this.quad(MARGIN, [...b[i], -deep], [...a[i], 0], [...a[j], 0], [...b[j], -deep], i ? 0.88 : 1.04);
      }));
      if (o.fill === null) continue;
      this.sheet(o.fill ?? 'glass:#2b2c31', b, [], -deep);
      if (o.fill) continue;
      // coloured glass looks dark from outside; here and there a piece shows its colour
      this.fine(() => {
        for (let i = 0; i < w * h * 26; i++) {
          const [cx, cy, r] = [o.x + (this.rnd() - 0.5) * (w - 0.16), y + 0.08 + this.rnd() * (h - w * 0.8 - 0.1), 0.05 + 0.05 * this.rnd()];
          const n = 5;
          const turn = this.rnd() * 6;
          const p = Array.from({ length: n }, (_, k): V2 => { const q = turn + (k * 2 * Math.PI) / n; return [Math.max(o.x - w / 2 + 0.01, Math.min(o.x + w / 2 - 0.01, cx + Math.cos(q) * r * (0.7 + 0.5 * this.rnd()))), cy + Math.sin(q) * r * 1.3]; });
          this.sheet(PANES[Math.floor(this.rnd() * PANES.length)], p, [], -deep + 0.004);
        }
        const n = Math.max(1, Math.round(w / 0.24));
        for (let i = 1; i < n; i++) { const x = o.x - w / 2 + (i * w) / n; this.box('#2a2624', x - 0.007, x + 0.007, y, y + h - Math.abs(x - o.x) * 1.8, -deep + 0.02, -deep + 0.034); }
        for (let v = y + 0.3; v < y + h - w * 0.55; v += 0.3) this.box('#2a2624', o.x - w / 2, o.x + w / 2, v, v + 0.014, -deep + 0.02, -deep + 0.036);
      });
    }
  }
  /** smooth margin of render round an opening */
  margin(o: Light, b = 0.17, sill = true) {
    this.surround(MARGIN, { x: o.x, y: o.y, w: o.w, h: o.h, top: o.top ?? 'flat' }, b, 0, 0.022, sill);
  }
  /** rough stones that stand out of the mortar, laid in uneven courses; `free` tells where the wall is bare */
  rubble(x0: number, x1: number, y0: number, y1: number, holes: Light[], free: (x: number, y: number) => boolean = () => true, size = 1) {
    const hit = (x: number, y: number, r: number) => holes.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.13 + r && y > o.y - 0.24 && y < o.y + o.h + 0.22 && !(o.top === 'gothic' && y > o.y + o.h - o.w * 0.7 && Math.abs(x - o.x) - r > 0.2 + (o.y + o.h - y) * 0.62));
    this.fine(() => {
      let y = y0;
      while (y < y1) {
        const h = (0.11 + 0.13 * this.rnd() ** 1.4) * size;
        let x = x0 + 0.05 + 0.2 * this.rnd();
        while (x < x1 - 0.12) {
          const w = h * (1.05 + 1.5 * this.rnd() ** 1.6);
          const [cx, cy] = [x + w / 2, y + h / 2 + (this.rnd() - 0.5) * 0.05];
          x += w + 0.008 + 0.022 * this.rnd();
          if (this.rnd() < 0.07 || cx + w / 2 > x1 - 0.02 || cy + h / 2 > y1 || !free(cx, cy) || hit(cx, cy, w / 2)) continue;
          const d = 0.008 + 0.018 * this.rnd();
          const n = 6;
          const turn = this.rnd();
          const rim = Array.from({ length: n }, (_, i): V2 => { const a = turn + (i * 2 * Math.PI) / n; const r = 0.9 + 0.22 * this.rnd(); const [c, s] = [Math.cos(a), Math.sin(a)]; const k = r / Math.max(Math.abs(c) ** 0.6, Math.abs(s) ** 0.6, 0.82); return [cx + (c * w * k) / 2, cy + (s * h * k) / 2]; });
          const top = rim.map(([a, b]): V2 => [cx + (a - cx) * 0.8, cy + (b - cy) * 0.8]);
          const t = STONES[Math.floor(this.rnd() * STONES.length)];
          const l = 0.9 + 0.2 * this.rnd();
          const bow = d * (0.7 + 0.6 * this.rnd());
          this.smooth(() => rim.forEach((a, i) => { const j = (i + 1) % n; this.quad(t, [...a, 0], [...rim[j], 0], [...top[j], bow], [...top[i], bow], l * 0.92); }), 70);
          this.sheet(t, top, [], bow, l);
        }
        y += h + 0.008 + 0.014 * this.rnd();
      }
    });
  }
  /** creeper without and with leaves: stems start at the foot and branch upward */
  creeper(x0: number, x1: number, y0: number, reach: (x: number) => number, stems: number, leaves: number, holes: Light[] = []) {
    const inside = (x: number, y: number) => holes.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.05 && y > o.y - 0.05 && y < o.y + o.h);
    const twigs: V2[] = [];
    this.fine(() => {
      for (let n = 0; n < stems; n++) {
        let [x, y] = [x0 + (x1 - x0) * this.rnd(), y0 + (n % 3 ? this.rnd() * 3 : 0)];
        let lean = (this.rnd() - 0.5) * 1.2;
        const r = n % 6 ? 0.008 + 0.006 * this.rnd() : 0.02 + 0.018 * this.rnd();
        const p: V3[] = [];
        const kept = twigs.length;
        for (let i = 0; i < 26 && y < reach(x); i++) {
          p.push([x, y, 0.03 + 0.02 * this.rnd()]);
          twigs.push([x, y]);
          lean = lean * 0.72 + (this.rnd() - 0.5) * 1.1;
          x = Math.max(x0 + 0.05, Math.min(x1 - 0.05, x + lean * 0.3));
          y += 0.12 + 0.3 * this.rnd();
          if (inside(x, y)) break;
        }
        // a short piece hanging in the middle of the wall is no plant
        if (p.length < 7) { twigs.length = kept; continue; }
        for (let i = 0; i + 1 < p.length; i++) this.limb(n % 4 ? '#6b6051' : '#57493b', p[i], p[i + 1], r * (1 - (0.7 * i) / p.length), r * (1 - (0.7 * (i + 1)) / p.length), 4);
      }
      for (let n = 0; n < leaves && twigs.length; n++) {
        const [a, b] = twigs[Math.floor(this.rnd() ** 0.7 * twigs.length)];
        const [x, y] = [a + (this.rnd() - 0.5) * 0.45, b + (this.rnd() - 0.5) * 0.4];
        if (x < x0 || x > x1 || y > reach(x) || inside(x, y)) continue;
        const [s, z, t, q] = [0.05 + 0.06 * this.rnd(), 0.05 + 0.08 * this.rnd(), (this.rnd() - 0.5) * 1.6, this.rnd() * 0.05];
        const [c, e] = [Math.cos(t) * s, Math.sin(t) * s];
        const m = LEAVES[Math.floor(this.rnd() * LEAVES.length)];
        // three-lobed leaf folded along its middle
        this.tri(m, [x, y, z], [x + e * 0.4, y - s * 1.3, z + 0.03], [x + c - e * 0.3, y - s * 0.2 + e, z + q], 0.9 + 0.2 * this.rnd());
        this.tri(m, [x, y, z], [x - c - e * 0.3, y - s * 0.2 - e, z + q], [x + e * 0.4, y - s * 1.3, z + 0.03], 0.85 + 0.2 * this.rnd());
      }
    });
  }
  /** thick mats of leaves that lap over one another like shingles and hang out from the wall; each patch [x, y, half width, half height], ragged at its rim */
  mats(patches: Array<[number, number, number, number]>, x0: number, x1: number, top: number, holes: Light[] = [], thick = 150) {
    const hidden = (x: number, y: number) => holes.some((o) => Math.abs(x - o.x) < o.w / 2 + 0.04 && y > o.y - 0.02 && y < o.y + o.h + 0.02);
    const [a, b] = [this.rnd() * 9, this.rnd() * 9];
    this.fine(() => {
      for (const [px, py, rx, ry] of patches) for (let n = Math.round(4 * rx * ry * thick); n > 0; n--) {
        const [u, v] = [2 * this.rnd() - 1, 2 * this.rnd() - 1];
        const [x, y] = [px + u * rx, py + v * ry];
        const rim = 1 + 0.22 * Math.sin(x * 5.3 + a) + 0.16 * Math.sin(y * 7.1 + b) + 0.14 * Math.sin(x * 13 - y * 4);
        const far = Math.abs(u) ** 3 + Math.abs(v) ** 3;
        if (far > rim * (0.55 + 0.45 * this.rnd()) || x < x0 || x > x1 || y > top || hidden(x, y)) continue;
        const s = 0.055 + 0.05 * this.rnd();
        const z = 0.05 + (0.05 + 0.13 * this.rnd()) * Math.max(0.2, 1 - far);
        const t = (this.rnd() - 0.5) * 1.1;
        const [c, e] = [Math.cos(t) * s, Math.sin(t) * s];
        // u across, v down along the leaf; it leans outward at its tip
        const q = (i: number, j: number, d: number): V3 => [x + i * c + j * e, y + i * e - j * c, z + d];
        const m = LEAVES[Math.floor(this.rnd() * LEAVES.length)];
        const l = (0.72 + 0.35 * this.rnd()) * (0.75 + z * 1.6);
        const tip = 0.02 + 0.05 * this.rnd();
        const [stem, end] = [q(0, 0, 0.012), q(0, 1.7, tip)];
        for (const w of [-1, 1]) {
          const [lobe, notch] = [q(w * 0.95, 0.62, tip * 0.3), q(w * 0.5, 0.95, tip * 0.6)];
          const f = w < 0 ? 1 : 0.88;
          if (w < 0) { this.tri(m, stem, lobe, notch, l * f); this.tri(m, stem, notch, end, l * f); } else { this.tri(m, stem, notch, lobe, l * f); this.tri(m, stem, end, notch, l * f); }
        }
      }
    });
  }
}
