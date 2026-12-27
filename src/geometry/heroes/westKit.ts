import { Part, type Mat, type V3, type Win } from './iconicKit';
import { roofAt } from './palaceKit';
import type { Pt2 } from '../../types';

/** roof faces with every corner on or beyond a front moved to `d` metres behind it; the front runs left to right seen from outside */
export function setBack(faces: V3[][], front: Pt2[], d: number, closed = false, reach = 1.5): V3[][] {
  const n = closed ? front.length : front.length - 1;
  return faces.map((f) => {
    const moved = f.map(([x, z]): Pt2 => {
      let [u, v] = [x, z];
      for (let i = 0; i < n; i++) {
        const [a, b] = [front[i], front[(i + 1) % front.length]];
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const [p, q] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
        const t = (u - a[0]) * p + (v - a[1]) * q;
        const out = (v - a[1]) * p - (u - a[0]) * q + d;
        if (t > -1 && t < l + 1 && out > 0 && out < d + reach) [u, v] = [u + q * out, v - p * out];
      }
      return [u, v];
    });
    // moved corners stay in one plane: heights follow the slope, lowered to the eaves together
    const m = [0, 0, 0];
    f.forEach((c, i) => {
      const e = f[(i + 1) % f.length];
      for (let k = 0; k < 3; k++) m[k] += (c[(k + 1) % 3] - e[(k + 1) % 3]) * (c[(k + 2) % 3] + e[(k + 2) % 3]);
    });
    const rise = moved.map(([u, v], i) => (Math.abs(m[2]) > 0.1 * Math.hypot(...m) ? -(m[0] * (u - f[i][0]) + m[1] * (v - f[i][1])) / m[2] : 0));
    const on = rise.map((_, i) => i).filter((i) => moved[i][0] !== f[i][0] || moved[i][1] !== f[i][1]);
    const mean = on.reduce((s, i) => s + rise[i], 0) / (on.length || 1);
    return f.map((c, i): V3 => [moved[i][0], moved[i][1], c[2] + (on.includes(i) ? rise[i] - mean : 0)]);
  });
}

/** walls round a courtyard up to the roof, with rows of plain windows [sill, head] */
export function court(p: Part, ring: Pt2[], faces: V3[][], wall: Mat, sash: Mat, rows: Pt2[], pitch = 3.6): void {
  const area = ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0);
  const walk = area > 0 ? ring : [...ring].reverse();
  walk.forEach((a, i) => {
    const b = walk[(i + 1) % walk.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    const eaves = [0.2, 0.5, 0.8].map((t) => roofAt(faces, a[0] + u * l * t + v * 0.4, a[1] + v * l * t - u * 0.4)).filter((h) => h > 0);
    if (!eaves.length) return;
    const top = Math.min(...eaves);
    const n = Math.floor((l - 1) / pitch);
    const storeys = rows.filter((r) => r[1] < top - 0.4);
    p.on(a, b, (q) => {
      if (!storeys.length) q.flat(wall, 0, l, 0.2, top, 0.12);
      storeys.forEach(([lo, hi], j) => {
        const wins = Array.from({ length: n }, (_, k): Win => ({ x: l / 2 + (k - (n - 1) / 2) * pitch, w: 1.15, lo, hi }));
        q.wall(wall, 0, l, j ? (storeys[j - 1][1] + lo) / 2 : 0.2, storeys[j + 1] ? (hi + storeys[j + 1][0]) / 2 : top, wins, 0.12, 0.1);
        for (const w of wins) {
          q.pane(w, 0.03, sash, 2, 2, 0.08);
          q.box(wall, w.x - 0.7, w.x + 0.7, w.lo - 0.12, w.lo, 0.1, 0.24);
        }
      });
    });
  });
}

/** Part for long fronts: leaves out faces that no view from above shows */
export class Lean extends Part {
  on(a: Pt2, b: Pt2, draw: (p: Part, length: number) => void) {
    const p = new Lean();
    draw(p, Math.hypot(b[0] - a[0], b[1] - a[1]));
    this.add(p, a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]));
  }
  box(m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, back = false, light = 1) {
    if (back) return super.box(m, x0, x1, y0, y1, z0, z1, back, light);
    const [w, h, d] = [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)];
    const girth = w + h + d - Math.max(w, h, d) - Math.min(w, h, d);
    this.detail(girth < 0.17 ? girth : 0, () => {
      this.flat(m, x0, x1, y0, y1, z1, light);
      if (d < 0.05) return;
      this.quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], light);
      if (d < 0.1) return;
      this.quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], light);
      this.quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], light);
    });
  }
  dentils(m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, step: number, w = step * 0.5) {
    const n = Math.max(1, Math.round((x1 - x0) / step));
    this.detail(Math.min(w, y1 - y0, 0.17), () => {
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
        this.flat(m, x - w / 2, x + w / 2, y0, y1, z1);
        this.quad(m, [x - w / 2, y1, z1], [x + w / 2, y1, z1], [x + w / 2, y1, z0], [x - w / 2, y1, z0]);
        this.quad(m, [x + w / 2, y0, z1], [x + w / 2, y0, z0], [x + w / 2, y1, z0], [x + w / 2, y1, z1], 0.92);
        this.quad(m, [x - w / 2, y0, z0], [x - w / 2, y0, z1], [x - w / 2, y1, z1], [x - w / 2, y1, z0], 0.92);
      }
    });
  }
  railing(m: Mat, x0: number, x1: number, y0: number, h: number, z: number, step = 0.2, bar = 0.04) {
    this.detail(0.06, () => {
      this.flat(m, x0, x1, y0 + h - 0.06, y0 + h, z);
      this.flat(m, x0, x1, y0, y0 + 0.05, z);
      const n = Math.max(1, Math.round((x1 - x0) / step));
      for (let i = 0; i <= n; i++) this.flat(m, x0 + ((x1 - x0) * i) / n - bar / 2, x0 + ((x1 - x0) * i) / n + bar / 2, y0, y0 + h, z);
    });
  }
}
