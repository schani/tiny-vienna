import type { Pt2 } from '../../../types';
import { offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf, palmette, rosette } from '../../heroes/ringOrnament';
import { box3, wrap, type Path } from '../musikverein/parts';
import { along, curl } from '../parlament/order';
import { boss, console_, face, garland, turned } from '../universitaet/light';

/**
 * Members common to the private palaces of the Ringstraße in the 1860s: rusticated blocks, eared window frames, hoods on consoles with a mask
 * between scrolls, bracketed cornices, banded columns, balustrades. Shapes read off the photographs of Palais Wertheim (Commons "Wien Palais
 * Wertheim", "Schwarzenbergplatz 17 Ansicht 1/2"); the Parkring palaces use the same members in their own measures and colours.
 */
export interface Look { wall: Mat; trim: Mat; line: Mat; sash: Mat; glass: string }

const stamps = new Map<string, Part>();
export const tally = new Map<string, [number, number]>();
/** a member drawn once at the origin and set down as often as it is needed */
export function stamp(p: Part, key: string, x: number, y: number, z: number, draw: (q: Part) => void, ry = 0, s = 1): void {
  let q = stamps.get(key);
  if (!q) {
    stamps.set(key, (q = new Part()));
    draw(q);
  }
  tally.set(key, [(tally.get(key)?.[0] ?? 0) + 1, q.tint.length]);
  p.add(q, x, y, z, ry, s);
}
export const hash = (a: number, b: number): number => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** moulding drawn on the wall along points [x, y]: profile [to the left of the walk, out of the wall] */
export function trace(p: Part, m: Mat, pts: Pt2[], prof: Pt2[], z = 0, closed = false): void {
  const rows = prof.map(([d, h]) => offset(pts, d, closed).map(([x, y]): V3 => [x, y, z + h]));
  const n = closed ? pts.length : pts.length - 1;
  for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) { const k = (i + 1) % pts.length; p.quad(m, rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]); }
}
/** ledge with its two returns */
export const ledge = (p: Part, m: Mat, x0: number, x1: number, z: number, prof: Pt2[]): void => wrap(p, [[x0, z - 0.02], [x0, z], [x1, z], [x1, z - 0.02]], prof, m);
/** points of a flat arch over the width w, rising by s */
export function bow(w: number, y: number, s: number, n = 8): Pt2[] {
  const r = (w * w) / 4 / s / 2 + s / 2;
  const a = Math.asin(w / 2 / r);
  return Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = -a + (2 * a * i) / n; return [Math.sin(t) * r, y + s - r + Math.cos(t) * r]; });
}

/** what is left of the stretch x0..x1 beside openings that reach into the row a..b */
function runs(x0: number, x1: number, a: number, b: number, wins: Win[], gap = 0): Pt2[] {
  let out: Pt2[] = [[x0, x1]];
  for (const o of wins) if (b > o.lo + 0.02 && a < o.hi - 0.02) out = out.flatMap(([u, v]): Pt2[] => [[u, Math.min(v, o.x - o.w / 2 - gap)], [Math.max(u, o.x + o.w / 2 + gap), v]]).filter(([u, v]) => v - u > 0.09);
  return out;
}
/** bevelled blocks standing out of the wall at z; every other row is roughened when `rough` is given */
export function rustic(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[] = [], o: { h?: number; len?: number; d?: number; rough?: Mat; whole?: boolean } = {}): void {
  const { h = 0.4, len = 1.05, d = 0.07 } = o;
  const n = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / n;
  const e = 0.045;
  for (let r = 0; r < n; r++) {
    const [a, b] = [y0 + r * s + 0.012, y0 + (r + 1) * s - 0.012];
    for (const [u, v] of runs(x0, x1, a, b, wins)) {
      const k = o.whole ? 1 : Math.max(1, Math.round((v - u) / len));
      const off = r % 2 && k > 1 ? 0.5 : 0;
      const cuts = [u, ...Array.from({ length: k - 1 + (off ? 1 : 0) }, (_, i) => u + ((i + (off || 1)) * (v - u)) / k), v];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [l, q] = [cuts[i] + (i ? 0.01 : 0), cuts[i + 1] - (i + 2 < cuts.length ? 0.01 : 0)];
        const g = o.rough && r % 2 ? o.rough : m;
        const f = 0.985 + 0.03 * hash(l * 1.7 + r, y0 + i);
        p.flat(g, l + e, q - e, a + e, b - e, z + d, f);
        p.detail(0.12, () => {
          p.quad(g, [l, a, z], [q, a, z], [q - e, a + e, z + d], [l + e, a + e, z + d], 0.8);
          p.quad(g, [l + e, b - e, z + d], [q - e, b - e, z + d], [q, b, z], [l, b, z], 1.05);
          p.quad(g, [l, a, z], [l + e, a + e, z + d], [l + e, b - e, z + d], [l, b, z], 0.92);
          p.quad(g, [q - e, a + e, z + d], [q, a, z], [q, b, z], [q - e, b - e, z + d], 0.92);
        });
      }
    }
  }
}
/** thin joints of dressed blocks over a smooth wall */
export function ashlar(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[] = [], h = 0.42, len = 1.25): void {
  const n = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / n;
  p.detail(0.08, () => { for (let r = 0; r < n; r++) {
    const [a, b] = [y0 + r * s, y0 + (r + 1) * s];
    for (const [u, v] of runs(x0, x1, a, b, wins, 0.25)) {
      if (r) p.flat(m, u, v, a - 0.011, a + 0.011, z + 0.005);
      const k = Math.max(0, Math.round((v - u) / len));
      for (let i = 0; i < k; i++) { const x = u + ((i + (r % 2 ? 0.75 : 0.25)) * (v - u)) / k; p.flat(m, x - 0.009, x + 0.009, a, b, z + 0.005); }
    }
  } });
}
/** corner stones, long and short in turn, round a path from `corner` or on a flat end; s = 1 runs to the right of x */
export function quoins(p: Part, m: Mat, x: number, s: 1 | -1, y0: number, y1: number, z = 0, long = 0.9, short = 0.6, h = 0.42): void {
  const n = Math.round((y1 - y0) / h);
  const t = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const w = i % 2 ? short : long;
    const [a, b] = [y0 + i * t + 0.02, y0 + (i + 1) * t - 0.02];
    const [l, r] = s > 0 ? [x, x + w] : [x - w, x];
    p.flat(m, l + (s > 0 ? 0 : 0.03), r - (s > 0 ? 0.03 : 0), a + 0.03, b - 0.03, z + 0.07, 0.98 + 0.04 * hash(i, x));
    p.quad(m, [l, a, z], [r, a, z], [r, a + 0.03, z + 0.07], [l, a + 0.03, z + 0.07], 0.78);
    p.quad(m, [l, b - 0.03, z + 0.07], [r, b - 0.03, z + 0.07], [r, b, z], [l, b, z], 1.05);
    if (s > 0) p.quad(m, [r - 0.03, a + 0.03, z + 0.07], [r, a, z], [r, b, z], [r - 0.03, b - 0.03, z + 0.07], 0.9);
    else p.quad(m, [l, a, z], [l + 0.03, a + 0.03, z + 0.07], [l + 0.03, b - 0.03, z + 0.07], [l, b, z], 0.9);
  }
}

// ---------------------------------------------------------------- windows

/** moulded frame round an opening w wide between lo and hi; ears, a flat arch, and feet on the sill */
export function frame(p: Part, m: Mat, w: number, lo: number, hi: number, o: { b?: number; d?: number; ears?: number; rise?: number } = {}): void {
  const { b = 0.23, d = 0.11, ears = 0, rise = 0 } = o;
  const top: Pt2[] = rise ? bow(w, hi - rise, rise) : [[-w / 2, hi], [w / 2, hi]];
  trace(p, m, [[-w / 2, lo], ...top, [w / 2, lo]], [[0, -0.12], [0, d * 0.5], [b * 0.4, d * 0.55], [b * 0.44, d * 0.78], [b * 0.74, d * 0.82], [b * 0.8, d], [b, d], [b, 0]]);
  if (rise) for (const s of [0, 1]) { const g = top.slice(s ? 4 : 0, s ? 9 : 5); const c: Pt2 = [s ? w / 2 : -w / 2, hi]; for (let i = 0; i + 1 < g.length; i++) p.tri(m, [c[0], c[1], -0.1], [...g[i], -0.1] as V3, [...g[i + 1], -0.1] as V3, 0.8); }
  if (ears) for (const s of [-1, 1]) { const x = s * (w / 2 + b); p.box(m, Math.min(x, x + s * ears), Math.max(x, x + s * ears), hi + b - 0.4, hi + b, 0, d); p.box(m, Math.min(x, x + s * ears * 0.6), Math.max(x, x + s * ears * 0.6), hi + b - 0.52, hi + b - 0.4, 0, d * 0.7); }
}
/** sashes behind a frame: panes with rooms, a stout bar at two thirds */
export function glaze(p: Part, k: Look, x: number, w: number, lo: number, hi: number, z = -0.22, cols = 2, i = 0): void {
  p.pane({ x, w, lo, hi }, z - 0.002 * (i % 5), k.sash, cols, 0, 0.075, k.glass);
}

/** hood: 0 straight, 1 triangular, 2 bowed gable over a ledge whose underside is y */
export function gable(p: Part, m: Mat, hw: number, y: number, kind: 0 | 1 | 2, d = 0.36, rise = 0.52): void {
  ledge(p, m, -hw, hw, 0, [[0, y], [0.06, y + 0.03], [0.09, y + 0.08], [d - 0.1, y + 0.1], [d - 0.1, y + 0.18], [d - 0.05, y + 0.2], ...(kind ? [[d - 0.05, y + 0.205], [0, y + 0.22]] : [[d, y + 0.27], [d, y + 0.3], [0, y + 0.36]]) as Pt2[]]);
  if (!kind) return;
  const e = hw + d - 0.05;
  const b = y + 0.2;
  const pts: Pt2[] = kind === 1 ? [[-e, b], [0, b + rise], [e, b]] : bow(e * 2, b, rise, 12);
  trace(p, m, pts, [[-0.16, 0.02], [-0.16, 0.12], [-0.1, 0.16], [-0.08, d - 0.1], [0.0, d - 0.08], [0.04, d - 0.03], [0.1, d], [0.1, 0]]);
  const g = kind === 1 ? pts : pts.filter((_, i) => i % 2 === 0);
  for (let i = 0; i + 1 < g.length; i++) p.tri(m, [0, b, 0.02], [g[i + 1][0], g[i + 1][1], 0.02], [g[i][0], g[i][1], 0.02], 0.9);
}

/** scroll bracket with a leaf on its front and a string of husks hanging from it */
export function bracket(p: Part, m: Mat, x: number, y1: number, h: number, w: number, d: number, drop = 0): void {
  stamp(p, `br${m}${h}${w}${d}${drop}`, x, y1, 0, (q) => {
    console_(q, m, 0, -h, 0, 0, d, w);
    q.box(m, -w * 0.62, w * 0.62, -0.05, 0, 0, d + 0.03);
    q.detail(0.09, () => {
      const f = new Part();
      leaf(f, m, [0, -h * 0.12], [0, -h * 0.62], w * 0.95, 0, 0.05);
      q.add(f, 0, 0, d * 0.78);
      for (let i = 0; i < Math.round(drop / 0.1); i++) boss(q, m, 0, -h - 0.04 - i * 0.1, 0, w * (0.42 - 0.04 * i), 0.07, 0.07, 6);
    });
  });
}

/** mask in a cartouche between scrolls of acanthus, hw to each side */
export function scrollwork(p: Part, m: Mat, hw: number, y: number, h: number, z = 0): void {
  q3(p, `scroll${m}${hw}${h}`, 0, y, z, (q) => {
    trace(q, m, [[-0.17, -h * 0.4], [-0.2, h * 0.3], [0, h * 0.52], [0.2, h * 0.3], [0.17, -h * 0.4], [0, -h * 0.62]], [[-0.05, 0.06], [0, 0.1], [0.04, 0.05], [0.05, 0]], 0, true);
    face(q, m, 0, 0, 0.02, h * 0.72);
    for (const s of [-1, 1] as const) {
      curl(q, m, s * hw * 0.44, h * 0.02, 0, h * 0.4, s === 1 ? -1 : 1, 0.06, 1.4, 11);
      curl(q, m, s * hw * 0.8, -h * 0.06, 0, h * 0.3, s, 0.06, 1.3, 9);
      for (const [a, b, c, e, w] of [[0.24, 0.1, 0.36, 0.42, 0.16], [0.26, -0.1, 0.4, -0.4, 0.15], [0.6, 0.12, 0.7, 0.42, 0.15], [0.62, -0.12, 0.62, -0.42, 0.14], [0.9, 0.16, 1.0, 0.34, 0.12]]) leaf(q, m, [s * a * hw, b * h], [s * c * hw, e * h], w, 0, 0.07);
    }
  });
}
const q3 = stamp;

/** main window: eared frame, scrollwork, consoles, gable. The measures come from Palais Wertheim's first floor */
export function piano(p: Part, m: Mat, x: number, w: number, lo: number, hi: number, kind: 0 | 1 | 2, o: { rise?: number; frieze?: number } = {}): void {
  const { rise = 0.52, frieze: f = 0.56 } = o;
  stamp(p, `piano${m}${w}/${(hi - lo).toFixed(2)}/${kind}${rise}${f}`, x, lo, 0, (q) => {
    const h = hi - lo;
    frame(q, m, w, 0, h, { b: 0.24 });
    const y = h + 0.3 + f;
    const c = w / 2 + 0.36;
    q.box(m, -c - 0.12, c + 0.12, h + 0.24, y, 0, 0.03);
    scrollwork(q, m, c - 0.16, h + 0.3 + f / 2, f * 0.86, 0.03);
    for (const s of [-1, 1]) bracket(q, m, s * c, y, 0.72, 0.17, 0.24, 0.42);
    gable(q, m, c + 0.12, y, kind, 0.38, rise);
  });
}
/** window of the second floor: eared frame with a shell in its lintel, a sill on two consoles, `hood` for a straight ledge */
export function upper(p: Part, m: Mat, x: number, w: number, lo: number, hi: number, hood: boolean): void {
  stamp(p, `upper${m}${w}/${(hi - lo).toFixed(2)}${hood}`, x, lo, 0, (q) => {
    const h = hi - lo;
    frame(q, m, w, 0, h, { b: 0.24, ears: 0.09 });
    ledge(q, m, -w / 2 - 0.4, w / 2 + 0.4, 0, [[0, -0.18], [0.05, -0.16], [0.09, -0.12], [0.2, -0.1], [0.22, -0.04], [0.22, 0], [0, 0.01]]);
    for (const s of [-1, 1]) bracket(q, m, s * (w / 2 + 0.17), -0.16, 0.34, 0.19, 0.16);
    trace(q, m, bow(0.62, h + 0.06, 0.26, 8), [[-0.05, 0.1], [0, 0.15], [0.05, 0.15], [0.06, 0]]);
    palmette(q, m, 0, h + 0.07, 0.1, 0.4, 0.22, 0.06, 5);
    if (!hood) return;
    q.box(m, -w / 2 - 0.3, w / 2 + 0.3, h + 0.24, h + 0.6, 0, 0.03);
    gable(q, m, w / 2 + 0.34, h + 0.56, 0, 0.32);
  });
}
/** window of the top floor under a flat arch: frame, raised brow, keystone */
export function attic(p: Part, m: Mat, x: number, w: number, lo: number, hi: number, wall: Mat = m): void {
  stamp(p, `attic${m}${wall}${w}/${(hi - lo).toFixed(2)}`, x, lo, 0, (q) => {
    const h = hi - lo;
    const s = 0.12;
    frame(q, m, w, 0, h, { b: 0.19, d: 0.09, rise: s });
    const e = w / 2 + 0.24;
    trace(q, m, [[-e - 0.16, h - 0.18], [-e - 0.16, h + 0.16], ...bow(w * 1.06, h + 0.2, 0.15, 8).map(([a, b]): Pt2 => [a, b]), [e + 0.16, h + 0.16], [e + 0.16, h - 0.18]], [[-0.07, 0], [-0.07, 0.05], [0, 0.08], [0.02, 0.12], [0.05, 0.12], [0.05, 0]]);
    q.prism(m, [[-0.11, h - 0.05], [0.11, h - 0.05], [0.16, h + 0.46], [-0.16, h + 0.46]], 0, 0.17);
    q.box(m, -0.19, 0.19, h + 0.46, h + 0.52, 0, 0.2);
  });
}
/** window of the mezzanine: flat frame, blocks up its sides, three wedge stones over it */
export function mezz(p: Part, m: Mat, x: number, w: number, lo: number, hi: number, up: number): void {
  stamp(p, `mezz${m}${w}/${(hi - lo).toFixed(2)}/${up}`, x, lo, 0, (q) => {
    const h = hi - lo;
    trace(q, m, [[-w / 2, 0], [-w / 2, h], [w / 2, h], [w / 2, 0]], [[0, -0.12], [0, 0.06], [0.17, 0.06], [0.17, 0.1], [0.24, 0.1], [0.24, 0]]);
    const n = 5;
    for (let i = 0; i < n; i += 2) for (const s of [-1, 1]) { const [a, b] = [(i * h) / n, ((i + 1) * h) / n]; const c = s * (w / 2 + 0.2); q.box(m, c - 0.17, c + 0.17, a + 0.01, b - 0.01, 0, 0.16); }
    for (const [a, b, t] of [[-0.14, 0.14, 0], [-0.5, -0.24, -0.1], [0.24, 0.5, 0.1]]) q.prism(m, [[a, h + 0.02], [b, h + 0.02], [b + t + (t ? 0 : 0.05), h + up], [a + t - (t ? 0 : 0.05), h + up]], 0, t ? 0.15 : 0.19);
    ledge(q, m, -w / 2 - 0.3, w / 2 + 0.3, 0, [[0, -0.14], [0.08, -0.12], [0.14, -0.06], [0.14, 0], [0, 0.01]]);
  });
}

// ---------------------------------------------------------------- mouldings along a front

/** row of teeth [y0, y1] standing d out of a path */
export function teeth(p: Part, m: Mat, path: Pt2[], y0: number, y1: number, d0: number, d: number, step = 0.17, closed = false): void {
  along(p, closed ? [...path, path[0]] : path, (q, l) => {
    const n = Math.round(l / step);
    if (n) q.detail(0.1, () => { for (let i = 0; i < n; i++) {
      const [a, b] = [((i + 0.22) * l) / n, ((i + 0.78) * l) / n];
      q.quad(m, [a, y0, d], [b, y0, d], [b, y1, d], [a, y1, d]);
      q.quad(m, [b, y0, d], [b, y0, d0], [b, y1, d0], [b, y1, d], 0.86);
      q.quad(m, [a, y0, d0], [a, y0, d], [a, y1, d], [a, y1, d0], 0.86);
    } });
  });
}
/** blocks or scrolls carrying a gutter; `skip` leaves out places where something else stands */
export function blocks(p: Part, m: Mat, path: Pt2[], y0: number, y1: number, d0: number, d: number, step: number, w: number, o: { closed?: boolean; scroll?: boolean; skip?: (x: number, i: number) => boolean } = {}): void {
  along(p, o.closed ? [...path, path[0]] : path, (q, l, i) => {
    const n = Math.max(l > w * 1.2 ? 1 : 0, Math.round(l / step));
    for (let k = 0; k < n; k++) {
      const x = ((k + 0.5) * l) / n;
      if (o.skip?.(x, i)) continue;
      stamp(q, `block${m}${(y1 - y0).toFixed(2)}${d0}${d}${w}${!!o.scroll}`, x, y0, d0, (r) => {
        const [h, e] = [y1 - y0, d - d0];
        if (o.scroll) {
          console_(r, m, 0, 0, h - 0.05, 0, e * 0.92, w);
          r.box(m, -w * 0.6, w * 0.6, h - 0.06, h, 0, e);
          r.detail(0.08, () => leaf(r, m, [0, h * 0.7], [0, h * 0.1], w * 0.8, e * 0.62, 0.05));
          return;
        }
        r.box(m, -w / 2, w / 2, 0, h - 0.07, 0, e - 0.04);
        r.quad(m, [-w / 2, 0, 0], [w / 2, 0, 0], [w / 2, 0, e - 0.04], [-w / 2, 0, e - 0.04], 0.7);
        r.box(m, -w / 2 - 0.03, w / 2 + 0.03, h - 0.07, h, 0, e);
      });
    }
  });
}
/** meander between two fillets */
export function meander(p: Part, m: Mat, dark: Mat, x0: number, x1: number, y0: number, y1: number, z: number): void {
  p.box(m, x0, x1, y1 - 0.05, y1, z, z + 0.09);
  p.box(m, x0, x1, y0, y0 + 0.04, z, z + 0.06);
  const [a, b] = [y0 + 0.055, y1 - 0.06];
  p.flat(dark, x0, x1, a, b, z + 0.012, 0.9);
  const h = b - a;
  const n = Math.max(1, Math.round((x1 - x0) / (h * 1.25)));
  const w = (x1 - x0) / n;
  const t = h * 0.17;
  p.detail(0.05, () => { for (let i = 0; i < n; i++) {
    const x = x0 + i * w;
    for (const [u, v, r, s] of [[0, w * 0.16, a, b], [0, w * 0.84, b - t, b], [w * 0.68, w * 0.84, a + h * 0.3, b], [w * 0.36, w * 0.84, a + h * 0.3, a + h * 0.3 + t], [w * 0.36, w * 0.5, a + h * 0.3, a + h * 0.68], [w * 0.16, w, a, a + t]]) p.flat(m, x + u, x + v, r, s, z + 0.03);
  } });
}
/** running scroll with leaves in a frieze */
export function rinceau(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const h = y1 - y0;
  const n = Math.max(1, Math.round((x1 - x0) / (h * 1.35)));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) stamp(p, `rinc${m}${h.toFixed(2)}${i % 2}`, x0 + (i + 0.5) * w, (y0 + y1) / 2, z, (q) => {
    const s = i % 2 ? 1 : -1;
    curl(q, m, 0, 0, 0, h * 0.42, s as 1 | -1, 0.035, 1.3, 8);
    leaf(q, m, [h * 0.35, s * h * 0.1], [h * 0.74, -s * h * 0.34], h * 0.34, 0, 0.04, 0, true);
    leaf(q, m, [-h * 0.2, -s * h * 0.3], [-h * 0.62, s * h * 0.3], h * 0.3, 0, 0.04, 0, true);
  });
}

/** turned baluster with square foot and head, standing between y0 and y1 */
export function baluster(p: Part, m: Mat, x: number, y0: number, y1: number, z: number, r = 0.095): void {
  const h = y1 - y0;
  stamp(p, `bal${m}${h.toFixed(2)}${r}`, x, y0, z, (q) => {
    q.detail(0.16, () => {
      q.box(m, -r, r, 0, h * 0.09, -r, r, true);
      turned(q, m, [[r * 0.75, h * 0.09], [r * 0.5, h * 0.16], [r * 0.6, h * 0.2], [r * 1.02, h * 0.36], [r * 0.9, h * 0.47], [r * 0.45, h * 0.72], [r * 0.42, h * 0.78], [r * 0.72, h * 0.83], [r * 0.5, h * 0.87], [r * 0.8, h * 0.92]], 0, 0, 7, Math.PI * 2);
      q.box(m, -r, r, h * 0.92, h, -r, r, true);
    });
  });
}
/** stone balustrade between x0 and x1 */
export function rail(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, posts: number[] = [], step = 0.27): void {
  p.box(m, x0, x1, y0, y0 + 0.13, z - 0.13, z + 0.13, true);
  p.box(m, x0, x1, y1 - 0.13, y1 - 0.03, z - 0.13, z + 0.13, true);
  p.box(m, x0, x1, y1 - 0.03, y1, z - 0.16, z + 0.16, true);
  const at = [x0 - 0.18, ...posts, x1 + 0.18];
  for (const x of posts) { p.box(m, x - 0.18, x + 0.18, y0, y1 - 0.02, z - 0.17, z + 0.17, true); p.box(m, x - 0.21, x + 0.21, y1 - 0.13, y1 + 0.01, z - 0.2, z + 0.2, true); }
  for (let i = 0; i + 1 < at.length; i++) {
    const [a, b] = [at[i] + 0.2, at[i + 1] - 0.2];
    const n = Math.round((b - a) / step);
    for (let k = 0; k < n; k++) baluster(p, m, a + ((k + 0.5) * (b - a)) / n, y0 + 0.13, y1 - 0.13, z);
  }
}

/** column cut into drums, smooth and rough in turn, with a cap of eggs */
export function drums(p: Part, m: Mat, dark: Mat, x: number, z: number, y0: number, y1: number, r: number, n = 9): void {
  stamp(p, `drum${m}${(y1 - y0).toFixed(2)}${r}`, x, y0, z, (q) => {
    const h = y1 - y0;
    q.box(m, -r * 1.42, r * 1.42, 0, r * 0.34, -r * 1.42, r * 1.42, true);
    turned(q, m, [[r * 1.32, r * 0.34], [r * 1.4, r * 0.48], [r * 1.32, r * 0.64], [r * 1.12, r * 0.7], [r * 1.16, r * 0.84], [r, r * 0.95]], 0, 0, 20, Math.PI * 2);
    const [a, b] = [r * 0.95, h - r * 1.0];
    const s = (b - a) / n;
    for (let i = 0; i < n; i++) {
      const k = 1 - 0.1 * (i / n);
      const [u, v, t] = [a + i * s, a + (i + 1) * s, i % 2 ? r * 1.13 * k : r * 0.97 * k];
      const e = i % 2 ? 0.03 : 0.012;
      for (const line of [[[t - e, u], [t, u + e]], [[t, u + e], [t, v - e]], [[t, v - e], [t - e, v]]] as Pt2[][]) turned(q, i % 2 ? dark : m, line, 0, 0, 20, Math.PI * 2);
    }
    const c = h - r;
    turned(q, m, [[r * 0.88, c], [r * 0.98, c + r * 0.06], [r * 0.88, c + r * 0.14], [r * 0.88, c + r * 0.42], [r * 0.98, c + r * 0.46], [r * 1.2, c + r * 0.68]], 0, 0, 20, Math.PI * 2);
    q.detail(0.09, () => { for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2; const g = new Part(); boss(g, m, 0, 0, 0, r * 0.15, r * 0.17, r * 0.12, 6); q.add(g, Math.sin(t) * r * 1.02, c + r * 0.56, Math.cos(t) * r * 1.02, t); } });
    q.box(m, -r * 1.26, r * 1.26, h - r * 0.32, h - r * 0.12, -r * 1.26, r * 1.26, true);
    q.box(m, -r * 1.36, r * 1.36, h - r * 0.12, h, -r * 1.36, r * 1.36, true);
  });
}

/** woman's bust growing out of a fluted post that narrows downwards; stands h high, 0 is its foot */
export function herm(p: Part, m: Mat, x: number, y: number, z: number, h: number, flip = false): void {
  stamp(p, `herm${m}${flip}`, x, y, z, (q) => {
    // all in shares of the height, later scaled
    q.box(m, -0.1, 0.1, 0, 0.1, 0, 0.13);
    q.box(m, -0.082, 0.082, 0.1, 0.125, 0, 0.11);
    // post with three flutes
    const w = (t: number): number => 0.058 + 0.05 * t;
    const [a, b] = [0.125, 0.46];
    for (let i = 0; i < 3; i++) for (const [u, v, l, d] of [[-1, -0.55, 1, 0], [-0.55, 0.55, 0.78, 0.02], [0.55, 1, 1, 0]]) {
      const f = (t: number, e: number, o: number): V3 => [((i - 1) * 2 + e) * (w(t) / 3), a + (b - a) * t, 0.075 + 0.045 * t - o];
      q.quad(m, f(0, u, d ? d : 0), f(0, v, d ? d : 0), f(1, v, d ? d : 0), f(1, u, d ? d : 0), l);
    }
    for (const s of [-1, 1]) { const e: V3[] = [[s * w(0), a, 0], [s * w(0), a, 0.075], [s * w(1), b, 0.12], [s * w(1), b, 0]]; q.quad(m, ...(s > 0 ? [e[1], e[0], e[3], e[2]] : e) as [V3, V3, V3, V3], 0.88); }
    // bust in the round: rows [height, half width, depth]; the cloak's folds run across it
    const g = flip ? -1 : 1;
    const n = 14;
    const loft = (rows: V3[], z0: number, fold: number): void => {
      const at = ([y0, u, d]: V3, k: number): V3 => { const t = -Math.PI / 2 + (Math.PI * k) / n; const c = 1 + fold * Math.sin(t * 9 * g + y0 * 95); return [Math.sin(t) * u * c, y0 + (fold ? Math.sin(t) * g * 0.012 : 0), z0 + Math.cos(t) * d * c]; };
      q.curve(() => { for (let i = 0; i + 1 < rows.length; i++) for (let k = 0; k < n; k++) q.quad(m, at(rows[i], k), at(rows[i], k + 1), at(rows[i + 1], k + 1), at(rows[i + 1], k)); });
    };
    loft([[0.44, 0.088, 0.03], [0.47, 0.1, 0.062], [0.51, 0.096, 0.068], [0.55, 0.099, 0.078], [0.59, 0.108, 0.1], [0.62, 0.115, 0.098], [0.655, 0.117, 0.078], [0.675, 0.1, 0.062], [0.69, 0.06, 0.048]], 0.06, 0.055);
    loft([[0.68, 0.042, 0.04], [0.7, 0.032, 0.034], [0.728, 0.03, 0.034]], 0.065, 0);
    // head with parted hair, plaits down to the shoulders
    loft([[0.716, 0.012, 0.05], [0.724, 0.03, 0.068], [0.75, 0.044, 0.078], [0.775, 0.049, 0.08], [0.8, 0.05, 0.078], [0.83, 0.046, 0.068], [0.86, 0.03, 0.045]], 0.065, 0);
    q.tri(m, [-0.009, 0.757, 0.141], [0.009, 0.757, 0.141], [0, 0.76, 0.162]);
    q.tri(m, [-0.009, 0.757, 0.141], [0, 0.76, 0.162], [0, 0.795, 0.143]); q.tri(m, [0, 0.76, 0.162], [0.009, 0.757, 0.141], [0, 0.795, 0.143]);
    q.quad(m, [-0.015, 0.74, 0.1425], [0.015, 0.74, 0.1425], [0.015, 0.745, 0.1435], [-0.015, 0.745, 0.1435], 0.5);
    for (const s of [-1, 1]) {
      q.quad(m, [s * 0.019 - 0.009, 0.783, 0.1415], [s * 0.019 + 0.009, 0.783, 0.1415], [s * 0.019 + 0.009, 0.79, 0.1425], [s * 0.019 - 0.009, 0.79, 0.1425], 0.5);
      q.limb(m, [0, 0.832, 0.133], [s * 0.046, 0.8, 0.105], 0.013, 0.016, 6);
      q.limb(m, [s * 0.047, 0.805, 0.1], [s * 0.056, 0.725, 0.1], 0.017, 0.015, 6);
      q.limb(m, [s * 0.056, 0.725, 0.1], [s * 0.066, 0.65, 0.128], 0.015, 0.01, 6);
      // string of fruit across the hips
      for (let i = 0; i < 4; i++) q.ball(m, [s * (0.095 - i * 0.026), 0.505 - i * 0.012, 0.108 + i * 0.012], 0.021 + 0.004 * (i % 2), 6);
    }
    for (let i = 0; i < 4; i++) q.ball(m, [0, 0.462 - i * 0.03, 0.148 - i * 0.004], 0.024 - i * 0.004, 6);
    q.box(m, -0.1, 0.1, b, 0.66, 0, 0.07);
    q.box(m, -0.05, 0.05, 0.66, 0.87, 0, 0.075);
    // cushion and slab carried on the head
    turned(q, m, [[0.055, 0.85], [0.075, 0.875], [0.06, 0.89], [0.09, 0.925], [0.115, 0.94]], 0, 0.085, 10, Math.PI * 1.3);
    q.box(m, -0.125, 0.125, 0.94, 0.965, 0, 0.215);
    q.box(m, -0.14, 0.14, 0.965, 1, 0, 0.235);
  }, 0, h);
}

/** shell between two volutes, for the edge of a roof */
export function acroter(p: Part, m: Mat, x: number, y: number, z: number, s: number): void {
  stamp(p, `acro${m}`, x, y, z, (q) => {
    q.box(m, -0.5, 0.5, 0, 0.12, -0.14, 0.14, true);
    palmette(q, m, 0, 0.12, 0.1, 0.72, 0.62, 0.1, 9);
    for (const k of [0, 1]) { const r = new Part(); for (const t of [-1, 1] as const) { curl(r, m, t * 0.36, 0.3, 0.02, 0.2, t === 1 ? -1 : 1, 0.12, 1.4, 10); curl(r, m, t * 0.42, 0.55, 0.0, 0.1, t, 0.1, 1.2, 7); } boss(r, m, 0, 0.28, 0.1, 0.17, 0.2, 0.13, 9); r.prism(m, [[-0.4, 0.1], [0.4, 0.1], [0.42, 0.4], [0.22, 0.66], [0, 0.78], [-0.22, 0.66], [-0.42, 0.4]], -0.02, 0.09); q.add(r, 0, 0, 0, k * Math.PI); }
  }, 0, s);
}
/** low strip of scrollwork on the edge of the roof */
export function crest(p: Part, m: Mat, x0: number, x1: number, y0: number, h: number, z: number): void {
  p.box(m, x0, x1, y0, y0 + h, z - 0.06, z + 0.02, true);
  p.box(m, x0, x1, y0 + h, y0 + h + 0.05, z - 0.09, z + 0.06, true);
  p.box(m, x0, x1, y0, y0 + 0.07, z - 0.09, z + 0.07, true);
  const n = Math.max(1, Math.round((x1 - x0) / 0.62));
  for (let i = 0; i < n; i++) stamp(p, `crest${m}${h}${i % 2}`, x0 + ((i + 0.5) * (x1 - x0)) / n, y0 + h * 0.55, z + 0.02, (q) => {
    if (i % 2) palmette(q, m, 0, -h * 0.34, 0, h * 1.1, h * 0.72, 0.05, 7);
    else for (const s of [-1, 1] as const) curl(q, m, s * h * 0.28, 0, 0, h * 0.3, s, 0.05, 1.3, 9);
  });
}
/** wrought-iron cresting between two points */
export function ironCrest(p: Part, m: Mat, gold: Mat, a: V3, b: V3, h: number): void {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
  p.on([a[0], a[2]], [b[0], b[2]], (q) => {
    const y = a[1];
    for (const v of [0.04, h * 0.42]) q.limb(m, [0, y + v, 0], [l, y + v, 0], 0.016, 0.016, 4);
    const n = Math.max(1, Math.round(l / 0.82));
    for (let i = 0; i <= n; i++) {
      const x = (i * l) / n;
      q.limb(m, [x, y, 0], [x, y + h * 0.82, 0], 0.016, 0.01, 4);
      q.detail(0.1, () => { q.box(gold, x - 0.05, x + 0.05, y + h * 0.7, y + h * 0.74, -0.012, 0.012, true); q.box(gold, x - 0.018, x + 0.018, y + h * 0.8, y + h, -0.012, 0.012, true); });
    }
    for (let i = 0; i < n; i++) stamp(q, `iron${h}${m}`, ((i + 0.5) * l) / n, y, 0, (r) => {
      r.detail(0.05, () => { for (const s of [-1, 1]) { r.arc(m, s * 0.2, h * 0.5, h * 0.13, h * 0.13 + 0.022, -0.008, 0.008, 0, Math.PI * 2, 9); r.arc(m, s * 0.13, h * 0.2, h * 0.1, h * 0.1 + 0.02, -0.008, 0.008, 0, Math.PI * 2, 8); r.arc(m, s * 0.31, h * 0.2, h * 0.08, h * 0.08 + 0.02, -0.008, 0.008, 0, Math.PI * 2, 8); } });
    });
  });
}
export { along, boss, box3, console_, curl, garland, leaf, palmette, rosette, turned, wrap, type Path };
