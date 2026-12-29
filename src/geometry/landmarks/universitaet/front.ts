import type { Pt2 } from '../../../types';
import { joints } from '../../heroes/eastKit';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { frame } from '../../heroes/palaceKit';
import { leaf, mask, rosette, wreath } from '../../heroes/ringOrnament';
import { band, boss, conch, console_, eye, face, garland, ionicColumn, slimColumn, steps, vase } from './light';
import { archBars, BELT, C, CAP, EAVE, hash, keystone, LEDGE, PIL, rail, roundel, SILL, stamp } from './plan';

/** Storeys of the fronts on the Ring: yellow plaster in courses between pale stone, round-headed windows between Ionic columns. */

/** pale pilaster of the lower storey */
export function lowPilaster(p: Part, x: number, w = 1.05, m: Mat = C.stone, d = 0.16): void {
  p.box(m, x - w / 2 - 0.1, x + w / 2 + 0.1, LEDGE, LEDGE + 0.16, 0, d + 0.12);
  p.box(m, x - w / 2 - 0.05, x + w / 2 + 0.05, LEDGE + 0.16, LEDGE + 0.32, 0, d + 0.06);
  p.box(m, x - w / 2, x + w / 2, LEDGE + 0.32, PIL - 0.42, 0, d);
  p.box(m, x - w / 2 - 0.03, x + w / 2 + 0.03, PIL - 0.62, PIL - 0.56, 0, d + 0.04);
  p.box(m, x - w / 2 - 0.04, x + w / 2 + 0.04, PIL - 0.42, PIL - 0.3, 0, d + 0.05);
  p.box(m, x - w / 2 - 0.11, x + w / 2 + 0.11, PIL - 0.3, PIL - 0.16, 0, d + 0.12);
  p.box(m, x - w / 2 - 0.17, x + w / 2 + 0.17, PIL - 0.16, PIL, 0, d + 0.18);
}

const LOW = { w: 1.62, lo: 5.62, hi: 8.5 };
/** window of the lower storey: moulded frame, straight hood, sill on scrolls round a panel with a head between garlands */
function lowWindow(p: Part, x: number, m: Mat): void {
  const v: Win = { x, ...LOW };
  p.pane(v, -0.3, C.sash, 2, 0, 0.1);
  p.box(C.sash, x - 0.8, x + 0.8, 7.42, 7.55, -0.26, -0.18);
  stamp(p, `low${m}`, x, 0, 0, (q) => {
    const o: Win = { ...v, x: 0 };
    q.surround(m, o, 0, 0.36, 0.17, 0);
    q.box(m, -1.17, 1.17, 8.86, 9.12, 0, 0.13);
    q.run([[-1.2, 0], [1.2, 0]], [[0.16, 9.12], [0.2, 9.2], [0.3, 9.24], [0.38, 9.3], [0.38, 9.4], [0.44, 9.47], [0.44, 9.52], [0, 9.58]], m);
    // sill, brackets and the panel between them
    q.run([[-1.24, 0], [1.24, 0]], [[0.16, 5.28], [0.3, 5.34], [0.34, 5.42], [0.42, 5.46], [0.42, 5.58], [0, 5.62]], m);
    q.box(m, -1.2, 1.2, LEDGE, 4.16, 0, 0.2);
    q.box(m, -0.92, 0.92, 4.16, 5.28, 0, 0.1);
    for (const s of [-1, 1]) console_(q, m, s * 0.98, 4.16, 5.28, 0.02, 0.4, 0.28);
    frame(q, m, -0.76, 0.76, 4.3, 5.16, 0.1, 0.07, 0.05);
    mask(q, m, 0, 4.86, 0.1, 0.42);
    for (const s of [-1, 1]) {
      garland(q, m, s > 0 ? 0.16 : -0.64, s > 0 ? 0.64 : -0.16, 4.96, 0.11, 0.24, 0.07, 6);
    }
  });
}

/** lower storey: courses of yellow plaster, pilasters at `pil`, windows at `xs` */
export function lowStorey(p: Part, len: number, reach: number, xs: number[], pil: Array<[number, number]>, m: { stone?: Mat; field?: Mat } = {}): void {
  const { stone = C.stone, field = C.ochre } = m;
  const wins = xs.map((x): Win => ({ x, ...LOW }));
  p.wall('#a8946c', 0, len, LEDGE, PIL + 0.1, wins, 0, 0.34);
  const holes: Win[] = xs.map((x): Win => ({ x, w: 2.36, lo: LEDGE, hi: 9.52 }));
  const cuts = [0, ...pil.flatMap(([x, w]) => [x - w / 2, x + w / 2]), len + reach].map((v) => Math.max(0, v));
  for (let i = 0; i + 1 < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 0.15) p.courses(field, cuts[i], cuts[i + 1], LEDGE, PIL, 0, 0.09, 0.41, holes.filter((h) => h.x > cuts[i] && h.x < cuts[i + 1]), 1.35, 0.055);
  for (const [x, w] of pil) lowPilaster(p, x, w, stone);
  for (const x of xs) lowWindow(p, x, stone);
}

/** opening in the parapet under a tall window: two groups of balusters beside a middle post */
export function parapet(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z = 0.06): void {
  const c = (x0 + x1) / 2;
  p.box(m, x0, x1, y1 - 0.17, y1, z - 0.06, z + 0.26);
  p.box(m, x0, x1, y0, y0 + 0.24, z - 0.06, z + 0.2);
  p.box(m, c - 0.17, c + 0.17, y0 + 0.24, y1 - 0.17, z - 0.06, z + 0.16);
  for (const [a, b] of [[x0, c - 0.17], [c + 0.17, x1]]) {
    p.box(m, a, a + 0.12, y0 + 0.24, y1 - 0.17, z - 0.06, z + 0.16);
    p.box(m, b - 0.12, b, y0 + 0.24, y1 - 0.17, z - 0.06, z + 0.16);
    const n = Math.max(2, Math.round((b - a - 0.24) / 0.27));
    for (let i = 0; i < n; i++) vase(p, m, a + 0.12 + ((i + 0.5) * (b - a - 0.24)) / n, z + 0.06, y0 + 0.24, y1 - 0.17, 0.1);
  }
}

/** pedestal under a column of the main storey */
export function pedestal(p: Part, m: Mat, x: number, w: number, d: number, y0 = BELT, y1 = SILL): void {
  p.run([[x - w / 2, 0], [x + w / 2, 0]], [[d + 0.08, y0], [d + 0.08, y0 + 0.18], [d, y0 + 0.25], [d, y1 - 0.2], [d + 0.1, y1 - 0.11], [d + 0.1, y1], [0, y1]], m);
}
/** Ionic half column of the main storey */
export const halfIonic = (p: Part, m: Mat, x: number, z = 0.1, y0 = SILL, y1 = CAP, r = 0.36): void => stamp(p, `ionic${m}${y0}${y1}${r}`, x, 0, z, (q) => ionicColumn(q, m, 0, 0, y0, y1, r));

export const HEAD = 18.45;
/** round-headed window: jamb piers with imposts, stepped archivolt, a head on the keystone, bosses in the spandrels */
export function archOpening(p: Part, m: Mat, x: number, w: number, o: { lo?: number; hi?: number; z?: number; bars?: boolean; bosses?: boolean; pier?: number; head?: number; fine?: boolean } = {}): Win {
  const { lo = SILL, hi = HEAD, z = 0, bars = true, bosses = true, pier = 0.4, head = 0.5, fine = bosses } = o;
  const v: Win = { x, w, lo, hi, arch: true };
  p.pane(v, z - 0.42, C.sash, 4, 0, 0.09);
  if (bars) archBars(p, v, z - 0.42);
  stamp(p, `arch${m}${w}${lo}${hi}${pier}${head}${bosses}${fine}`, x, 0, z, (q) => {
    const top = hi - w / 2;
    const r = w / 2;
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [r, r + pier] : [-r - pier, -r];
      q.box(m, a, b, lo, lo + 0.22, 0, 0.19);
      q.box(m, a, b, lo + 0.22, top - 0.42, 0, 0.13);
      q.box(m, a, b, top - 0.42, top - 0.36, 0, 0.17);
      q.box(m, a, b, top - 0.36, top - 0.1, 0, 0.13);
      q.box(m, a - 0.09, b + 0.09, top - 0.1, top, 0, 0.27);
    }
    band(q, m, 0, top, steps(r, r + pier));
    keystone(q, m, 0, hi - 0.05, hi + 0.78, 0.05, 0.3, (k) => head && (fine ? mask : face)(k, m, 0, hi + 0.36, 0.34, head));
    if (bosses) for (const s of [-1, 1]) roundel(q, '#c0a274', s * (r + 0.3), hi + 0.2, 0.02, 0.27);
  });
  return v;
}

/** frieze between two axes: garlands under small rosettes, a dark tablet with a gilt name in the middle */
export function garlands(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, name = '', tablet = 1.3, ground?: Mat): void {
  const c = (x0 + x1) / 2;
  const t = name ? tablet / 2 : 0;
  if (ground) p.flat(ground, x0 - 0.12, x1 + 0.12, 19.82, 20.46, z - 0.004);
  if (name) {
    p.box(C.tablet, c - t, c + t, y - 0.2, y + 0.2, z, z + 0.05);
    frame(p, m, c - t - 0.06, c + t + 0.06, y - 0.26, y + 0.26, z, 0.06, 0.09);
    p.text('#d8cfb4', name, c, y - 0.09, 0.18, z + 0.05, 0.012, name.length > 9 ? 4.9 : 6, true);
  }
  for (const [a, b] of name ? [[x0, c - t - 0.1], [c + t + 0.1, x1]] : [[x0, x1]]) {
    const n = Math.max(1, Math.round((b - a) / 1.05));
    for (let i = 0; i < n; i++) {
      const [l, r] = [a + (i * (b - a)) / n + 0.09, a + ((i + 1) * (b - a)) / n - 0.09];
      stamp(p, `garland${m}${((r - l) * 20) | 0}`, (l + r) / 2, y, z, (q) => {
        const h = (((r - l) * 20) | 0) / 40;
        garland(q, m, -h, h, 0.17, 0.01, 0.3, 0.095);
        face(q, m, 0, 0.13, 0, 0.24);
      });
    }
  }
}

/** one front of n arched bays between half columns (the wings beside the portico and the corners next to the pavilions) */
export function archFront(p: Part, len: number, reach: number, n: number, x0: number, pitch: number, names: string[] = [], m: { stone?: Mat; field?: Mat } = {}): void {
  const { stone = C.stone, field = C.plaster } = m;
  const xs = Array.from({ length: n }, (_, i) => x0 + (i + 0.5) * pitch);
  const wins = xs.map((x): Win => ({ x, w: 2.6, lo: SILL, hi: HEAD, arch: true }));
  p.wall(field, 0, len, BELT, CAP + 0.1, wins, 0, 0.46);
  joints(p, '#b8ab8a', 0, len, SILL, CAP, 0.44, 0, xs.map((x) => ({ x, w: 3.4, lo: SILL, hi: HEAD + 0.3 })), 0.025);
  for (const x of xs) {
    archOpening(p, stone, x, 2.6);
    parapet(p, stone, x - 1.42, x + 1.42, BELT, SILL);
  }
  for (let i = 0; i <= n; i++) {
    const x = x0 + i * pitch;
    if (n < 2) continue;
    pedestal(p, stone, x, 1.12, 0.56);
    halfIonic(p, stone, x);
  }
  if (n < 2) p.box(stone, 0, len + reach, BELT, SILL - 0.17, 0, 0.04);
  names.forEach((name, i) => garlands(p, stone, xs[i] - pitch / 2 + 0.1, xs[i] + pitch / 2 - 0.1, 20.18, 0.06, name, 1.3, C.frieze));
}

/** niche with a shell under a small gable, shelf and base for a figure */
function niche(p: Part, m: Mat, x: number): void {
  stamp(p, `niche${m}`, x, 0, 0, (q) => {
    const [r, lo, hi] = [0.5, 14.2, 16.6];
    const top = hi - r;
    const n = 10;
    // half-round back wall and its quarter dome
    q.curve(() => {
      for (let i = 0; i < n; i++) {
        const [a, b] = [Math.PI - (Math.PI * i) / n, Math.PI - (Math.PI * (i + 1)) / n].map((t): Pt2 => [Math.cos(t) * r, -Math.sin(t) * r]);
        q.quad(m, [a[0], lo, a[1]], [b[0], lo, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], 0.8);
      }
    });
    conch(q, m, 0, top, r);
    q.quad(m, [-r, lo, 0], [r, lo, 0], [r, lo, -r], [-r, lo, -r], 0.9);
    q.box(m, -0.3, 0.3, lo, lo + 0.18, -0.36, 0.04);
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [r, r + 0.2] : [-r - 0.2, -r];
      q.box(m, a, b, lo, top - 0.14, 0, 0.09);
      q.box(m, a - 0.04, b + 0.04, top - 0.14, top, 0, 0.16);
    }
    band(q, m, 0, top, [[r, 0], [r, 0.1], [r + 0.2, 0.1], [r + 0.2, 0]], 0, Math.PI, 10);
    q.box(m, -0.88, 0.88, lo - 0.16, lo, 0, 0.2);
    q.hood(m, 0, 0.88, 17.02, 0, 1, 0.26, 0.42);
    // medallion in a gilt wreath under a crown of leaves
    q.arc(C.blue, 0, 18.18, 0, 0.27, 0, 0.03, 0, Math.PI * 2, 16);
    mask(q, m, 0, 18.18, 0.03, 0.36);
    q.arc(C.gold, 0, 18.18, 0.27, 0.32, 0, 0.06, 0, Math.PI * 2, 16);
    band(q, '#c9b48a', 0, 18.18, [[0.33, 0], [0.36, 0.08], [0.43, 0.08], [0.46, 0]], 0, Math.PI * 2, 14);
    for (let i = -2; i < 3; i++) leaf(q, m, [i * 0.04, 18.6], [i * 0.17, 18.62 + 0.26 * Math.cos(i * 0.5)], 0.12, 0.03, 0.06);
    rosette(q, m, 0, 18.76, 0.04, 0.13);
  });
}

/** columns of a pavilion front 10.8 wide, from its left corner */
export const PAV = [0.6, 3.2, 7.6, 10.2];
export const pavJut = (len: number): Array<[number, number, number]> => { const k = len / 10.8; return [[0, 1.12 * k, 0.34], [2.68 * k, 8.12 * k, 0.34], [9.68 * k, len, 0.34]]; };
/** upper storey of a corner pavilion: great window between columns under a gable, a niche to each side */
export function pavilion(p: Part, len: number, m: { stone?: Mat; field?: Mat; name?: string } = {}): void {
  const { stone = C.pale, name = '' } = m;
  const k = len / 10.8;
  const c = len / 2;
  const cols = PAV.map((x) => x * k);
  const v: Win = { x: c, w: 2.75, lo: SILL, hi: HEAD, arch: true };
  const side = [(cols[0] + cols[1]) / 2, (cols[2] + cols[3]) / 2];
  p.wall(stone, 0, len, BELT, CAP + 0.1, [v, ...side.map((x): Win => ({ x, w: 1, lo: 14.2, hi: 16.6, arch: true }))], 0, 0.02);
  // reveals of the great window alone
  p.wall(stone, c - 1.6, c + 1.6, SILL - 0.01, HEAD + 0.2, [v], 0.004, 0.46);
  archOpening(p, stone, c, 2.75, { bosses: false });
  parapet(p, stone, c - 1.5, c + 1.5, BELT, SILL, 0.14);
  for (const x of side) {
    niche(p, stone, x);
    p.box(stone, x - 0.86, x + 0.86, BELT, SILL - 0.1, 0, 0.12);
    p.box(stone, x - 0.86, x + 0.86, SILL - 0.1, SILL, 0, 0.2);
  }
  for (const x of cols) {
    pedestal(p, stone, x, 1.1, 0.66);
    halfIonic(p, stone, x, 0.2);
    p.box(stone, x - 0.3, x + 0.3, SILL, CAP, 0, 0.16);
  }
  garlands(p, C.stone, 2.8 * k, 8 * k, 20.18, 0.4, name, 1.3, '#d6c8aa');
  for (const x of side) garlands(p, C.stone, x - 0.72, x + 0.72, 20.18, 0.06);
  for (const x of [cols[0], cols[3]]) wreath(p, C.stone, x, 20.18, 0.42, 0.18, 0.045);
}
/** low gable over the middle of a pavilion */
export function pavilionGable(p: Part, len: number, m: Mat = C.pale): void {
  const [c, h] = [len / 2, 2.72 * (len / 10.8)];
  const [y, r, d] = [EAVE, 1.28, 1.22];
  p.prism(C.ochre, [[c - h, y], [c + h, y], [c, y + r]], -0.6, 0.42);
  for (const s of [-1, 1]) {
    const [a, b] = [c + s * (h + 0.95), c];
    for (const [lo, hi, z] of [[0, 0.16, 0.8], [0.16, 0.34, d]]) {
      const o: Pt2[] = [[a, y + lo], [a, y + hi], [b, y + r + 0.12 + hi], [b, y + r + 0.12 + lo]];
      p.prism(m, s > 0 ? o : o.reverse(), -0.6, z);
    }
    // toothed bed of the raking moulding
    for (let i = 1; i < 12; i++) {
      const x = c + (s * (h * i)) / 12;
      p.box(m, x - 0.07, x + 0.07, y + r * (1 - i / 12) - 0.16, y + r * (1 - i / 12), 0.42, 0.56);
    }
  }
}

/** five windows of the wing between two pavilions on the Ring: pilasters, gables on small columns, garlands with names */
export function ringWing(p: Part, len: number, names: string[]): void {
  const n = 5;
  const step = len / n;
  const xs = Array.from({ length: n }, (_, i) => (i + 0.5) * step);
  const wins = xs.map((x): Win => ({ x, w: 1.6, lo: SILL, hi: 16.55 }));
  p.wall(C.plaster, 0, len, BELT, CAP + 0.1, wins, 0, 0.4);
  joints(p, '#b8ab8a', 0, len, SILL, CAP, 0.44, 0, xs.map((x) => ({ x, w: 2.4, lo: SILL, hi: 18.2 })), 0.025);
  for (const v of wins) {
    p.pane(v, -0.36, C.sash, 2, 3, 0.09);
    p.box(C.sash, v.x - 0.8, v.x + 0.8, 15.42, 15.55, -0.32, -0.24);
    parapet(p, C.stone, v.x - 1.1, v.x + 1.1, BELT, SILL);
    gableWindow(p, C.stone, v, 17.0, 0.62);
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(len - 0.4, Math.max(0.4, i * step));
    pedestal(p, C.stone, x, i % n ? 0.95 : 0.8, 0.3);
    flatIonic(p, C.stone, x, i % n ? 0.8 : 0.66, SILL, CAP);
  }
  xs.forEach((x, i) => garlands(p, C.stone, x - step / 2 + 0.1, x + step / 2 - 0.1, 20.18, 0.06, names[i], 1.3, C.frieze));
}

/** flat Ionic pilaster */
export function flatIonic(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, d = 0.18): void {
  stamp(p, `flat${m}${w}${y0}${y1}`, x, 0, 0, (q) => {
    q.run([[-w / 2, 0], [w / 2, 0]], [[d + 0.12, y0], [d + 0.12, y0 + 0.16], [d + 0.1, y0 + 0.2], [d + 0.12, y0 + 0.28], [d + 0.03, y0 + 0.34], [d + 0.07, y0 + 0.42], [d, y0 + 0.48]], m);
    q.box(m, -w / 2, w / 2, y0 + 0.4, y1 - 0.5, 0, d);
    ionicHead(q, m, w, y1, d);
  });
}
function ionicHead(q: Part, m: Mat, w: number, y1: number, d: number): void {
  q.box(m, -w / 2 - 0.02, w / 2 + 0.02, y1 - 0.5, y1 - 0.44, 0, d + 0.03);
  q.box(m, -w / 2, w / 2, y1 - 0.44, y1 - 0.12, 0, d + 0.05);
  q.box(m, -w / 2 - 0.14, w / 2 + 0.14, y1 - 0.12, y1, 0, d + 0.18);
  for (const s of [-1, 1]) {
    eye(q, m, s * (w / 2 + 0.01), y1 - 0.3, 0, 0.17, d + 0.12);
  }
  for (let i = -1; i < 2; i++) boss(q, m, i * w * 0.18, y1 - 0.28, d + 0.05, 0.06, 0.09, 0.05);
}

/** window between two small columns that carry a gable (kind 1), an arched (2) or a straight hood (0) */
export function gableWindow(p: Part, m: Mat, v: Win, beam: number, rise: number, kind: 0 | 1 | 2 = 1, base = v.lo): void {
  stamp(p, `gable${m}${v.w}${v.lo}${v.hi}${beam}${kind}${rise}`, v.x, 0, 0, (q) => {
    const h = v.w / 2;
    q.surround(m, { ...v, x: 0 }, 0, 0.16, 0.08, 0);
    for (const s of [-1, 1]) {
      const x = s * (h + 0.34);
      q.box(m, x - 0.17, x + 0.17, base, beam, 0, 0.06);
      slimColumn(q, m, x, 0.2, base + 0.12, beam, 0.13);
      q.box(m, x - 0.2, x + 0.2, base, base + 0.12, 0, 0.4);
    }
    q.box(m, -h - 0.5, h + 0.5, beam, beam + 0.3, 0, 0.32);
    q.hood(m, 0, h + 0.56, beam + 0.3, 0, kind, 0.52, rise);
  });
}

/** attic parapet over a front of n bays: a base for a figure on every axis */
export function attic(p: Part, x0: number, x1: number, posts: number[], y: number, h: number, m: Mat = C.pale, w = 0.82, z = -0.12, step = 0.38): void {
  rail(p, m, x0, x1, y, h, z, posts, w, step);
}

/** weathered little stone block a figure stands on */
export const plinthOf = (p: Part, m: Mat, x: number, y: number, z: number): void => p.box(m, x - 0.36, x + 0.36, y, y + 0.16, z - 0.3, z + 0.3, true);
export const speck = (k: number): number => 0.96 + 0.08 * hash(k, 3);
