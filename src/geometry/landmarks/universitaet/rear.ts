import type { Pt2 } from '../../../types';
import { band, disc, leafPilaster, steps } from './light';
import { pilaster, quoins } from '../../heroes/eastKit';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { frame, spiral } from '../../heroes/palaceKit';
import { drawnFigure, rounded, shape, stroke, type Paints } from '../../heroes/ringOrnament';
import { archOpening, flatIonic, HEAD, parapet, pedestal } from './front';
import { ashlarStorey, UP } from './sides';
import { BELT, C, CAP, EAVE, SILL, stamp } from './plan';

/** Back on Reichsratsstraße: the library behind blind arches with scratched drawings, brown risalits to either side. */

const [G, W, D] = [C.green, C.chalk, C.sgraffito];
const LINE = '#77766c';
const paint: Paints = { robe: W, cloak: '#d3d3ca', skin: '#efefe9', hair: '#c9c9bf', line: LINE };

const ring = (p: Part, m: Mat, x: number, y: number, r0: number, r1: number, z: number) => disc(p, m, x, y, r0, r1, z + 0.004, 14, 0, Math.PI * 2);
const flat = (p: Part, m: Mat, pts: Pt2[], z: number) => shape(p, m, pts, z);

/** seated figure in profile, drawn like the standing ones; s = 1 looks to the right */
function seated(p: Part, x: number, y: number, h: number, z: number, s: 1 | -1, arm: Pt2[]): void {
  const q = (pts: Pt2[]) => rounded(pts.map(([a, b]): Pt2 => [x + s * a * h, y + b * h]), true, 3);
  const line = (pts: Pt2[], w = 0.014) => stroke(p, LINE, pts.map(([a, b]): Pt2 => [x + s * a * h, y + b * h]), w * h, z + 0.016, 3);
  flat(p, paint.skin, q([[-0.2, 0.42], [-0.22, 0.62], [-0.14, 0.78], [0, 0.8], [0.1, 0.7], [0.08, 0.5], [0.06, 0.38], [-0.08, 0.34]]), z + 0.004);
  flat(p, paint.robe, q([[-0.24, 0.44], [-0.05, 0.5], [0.2, 0.46], [0.42, 0.42], [0.44, 0.34], [0.36, 0.26], [0.4, 0.02], [0.5, -0.12], [0.36, -0.16], [0.26, 0.02], [0.2, 0.24], [-0.04, 0.24], [-0.26, 0.24]]), z + 0.008);
  flat(p, paint.skin, q([[0.02, 0.76], [0.1, 0.72], ...arm, [0.02, 0.62]]), z + 0.012);
  flat(p, paint.hair, q([[-0.06, 0.88], [-0.07, 0.96], [0.01, 1.02], [0.09, 0.98], [0.1, 0.9], [0.05, 0.84]]), z + 0.008);
  flat(p, paint.skin, q([[-0.02, 0.9], [0.03, 0.96], [0.1, 0.94], [0.1, 0.86], [0.05, 0.8], [-0.02, 0.8]]), z + 0.012);
  line([[-0.16, 0.7], [-0.1, 0.56], [-0.12, 0.44]]);
  line([[0, 0.72], [0.02, 0.58], [-0.02, 0.46]]);
  line([[-0.1, 0.44], [0.1, 0.42], [0.36, 0.38]]);
  line([[0.2, 0.42], [0.28, 0.24], [0.32, 0.02]]);
  line([[-0.1, 0.36], [0.06, 0.3], [0.2, 0.3]]);
}

/** string of fruit and ribbons beside the painted arch */
function hanging(p: Part, x: number, y0: number, y1: number, z: number): void {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const y = y1 - ((i + 0.5) * (y1 - y0)) / n;
    disc(p, W, x, y - 0.08, 0, 0.11, z + 0.006, 8, 0, Math.PI * 2);
    for (const s of [-1, 1]) {
      stroke(p, W, [[x, y + 0.08], [x + s * 0.13, y + 0.2], [x + s * 0.1, y + 0.3], [x, y + 0.34]], 0.035, z, 3);
      disc(p, W, x + s * 0.08, y + 0.01, 0, 0.06, z + 0.006, 6, 0, Math.PI * 2);
    }
    stroke(p, W, [[x, y + 0.34], [x + 0.02, y + 0.48]], 0.03, z, 3);
  }
}

/** one blind arch: a figure in a triumphal arch on a high base, two more seated on its steps, medallion and ribbons above */
function drawing(p: Part, w: number, k: number, z: number): void {
  const y = SILL;
  // base with cartouche and scrolled cheeks, steps
  flat(p, W, [[-1.32, y], [1.32, y], [1.32, y + 0.24], [1.16, y + 0.3], [1.16, y + 0.9], [1.34, y + 0.98], [1.34, y + 1.08], [-1.34, y + 1.08], [-1.34, y + 0.98], [-1.16, y + 0.9], [-1.16, y + 0.3], [-1.32, y + 0.24]], z);
  p.flat(W, -1.1, 1.1, y + 1.08, y + 1.2, z);
  p.flat(W, -0.95, 0.95, y + 1.2, y + 1.31, z);
  p.detail(0.05, () => {
    for (const v of [0.24, 0.92, 1.07, 1.19, 1.3]) p.flat(LINE, -1.2 + v * 0.18, 1.2 - v * 0.18, y + v, y + v + 0.014, z + 0.004);
    for (const s of [-1, 1]) for (const [a, b] of [[0.62, 1.04]]) for (const x of [a, b]) p.flat(LINE, s * x - 0.007, s * x + 0.007, y + 0.34, y + 0.84, z + 0.004);
  });
  ring(p, LINE, 0, y + 0.58, 0.17, 0.2, z + 0.004);
  ring(p, D, 0, y + 0.58, 0, 0.13, z + 0.004);
  for (const s of [-1, 1] as const) {
    stroke(p, LINE, [[s * 0.12, y + 0.86], [s * 0.3, y + 0.8], [s * 0.26, y + 0.6], [s * 0.34, y + 0.4], [s * 0.14, y + 0.32]], 0.03, z + 0.006, 4);
    // child holding the cartouche
    drawnFigure(p, paint, s * 0.52, y + 0.26, z + 0.006, 0.62, s === 1 ? -1 : 1, (k + s) % 2 === 0);
    stroke(p, LINE, spiral(s * 1.22, y + 0.42, 0.1, 0.25, s * 1.4), 0.02, z + 0.006, 1);
  }
  // painted arch on paired columns
  const [spring, r] = [y + 3.0, 0.66];
  for (const s of [-1, 1]) {
    for (const x of [0.72, 0.98]) {
      p.flat(W, s * x - 0.055, s * x + 0.055, y + 1.75, y + 2.72, z);
      p.flat(W, s * x - 0.09, s * x + 0.09, y + 1.6, y + 1.75, z);
      p.flat(W, s * x - 0.09, s * x + 0.09, y + 2.72, y + 2.82, z);
      p.detail(0.03, () => p.flat(LINE, s * x + 0.015, s * x + 0.028, y + 1.76, y + 2.7, z + 0.004));
    }
    p.flat(W, Math.min(s * 0.62, s * 1.08), Math.max(s * 0.62, s * 1.08), y + 2.82, spring, z);
  }
  const n = 14;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((j): Pt2 => [-Math.cos((Math.PI * j) / n) * r, spring + Math.sin((Math.PI * j) / n) * r]);
    p.quad(W, [a[0], a[1], z], [b[0], b[1], z], [b[0], y + 3.86, z], [a[0], y + 3.86, z]);
  }
  for (const s of [-1, 1]) p.flat(W, s > 0 ? r : -1.02, s > 0 ? 1.02 : -r, spring, y + 3.86, z);
  disc(p, LINE, 0, spring, r + 0.18, r + 0.2, z + 0.004, 14, 0, Math.PI);
  p.flat(W, -1.12, 1.12, y + 3.86, y + 4, z);
  p.detail(0.03, () => { p.flat(LINE, -1.05, 1.05, y + 3.84, y + 3.86, z + 0.004); for (let i = 0; i < 26; i++) p.flat(LINE, -1.04 + i * 0.08, -1.01 + i * 0.08, y + 3.9, y + 3.96, z + 0.004); });
  // medallion between children, scrolls and ribbons
  ring(p, W, 0, y + 4.3, 0, 0.26, z);
  ring(p, LINE, 0, y + 4.3, 0.2, 0.215, z + 0.004);
  flat(p, '#cfcfc6', rounded([[-0.06, y + 4.18], [0.07, y + 4.2], [0.1, y + 4.32], [0.02, y + 4.43], [-0.08, y + 4.36]], true, 3), z + 0.006);
  for (const s of [-1, 1] as const) {
    seated(p, s * 0.48, y + 4.04, 0.36, z, s === 1 ? -1 : 1, [[0.22, 0.86], [0.3, 0.9]]);
    stroke(p, W, [[s * 0.4, y + 4.04], [s * 0.66, y + 4.12], [s * 0.86, y + 4.04], [s * 1.02, y + 4.12], [s * 0.98, y + 4.22], [s * 0.9, y + 4.17]], 0.07, z, 4);
    stroke(p, W, [[0, y + 4.92], [s * 0.3, y + 4.66], [s * 0.6, y + 4.76], [s * 0.66, y + 4.86]], 0.06, z, 4);
    stroke(p, W, [[s * 0.66, y + 4.82], [s * 0.8, y + 4.42], [s * 1.1, y + 4.28], [s * 1.2, y + 4.3]], 0.06, z, 4);
    for (const [a, b] of [[0.5, 4.92], [0.92, 4.62]]) stroke(p, W, spiral(s * a, y + b, 0.09, 0, s * 1.2), 0.03, z, 1);
    hanging(p, s * 1.2, y + 1.5, y + 4.1, z);
  }
  disc(p, W, 0, y + 4.78, 0, 0.1, z + 0.006, 8, 0, Math.PI * 2);
  // the science in the arch stands or sits by turns; two companions on the steps
  if (k % 2) drawnFigure(p, paint, 0, y + 1.31, z + 0.02, 1.95, k % 4 === 1 ? 1 : -1, true);
  else {
    p.flat(W, -0.36, 0.36, y + 1.31, y + 1.62, z + 0.004);
    seated(p, -0.02, y + 1.72, 1.35, z + 0.02, k % 4 ? 1 : -1, k % 8 ? [[0.24, 0.86], [0.3, 1.04], [0.24, 1.06]] : [[0.3, 0.7], [0.42, 0.78], [0.36, 0.62]]);
  }
  seated(p, -0.92, y + 1.02, 0.98, z + 0.03, 1, [[0.26, 0.6], [0.4, 0.66], [0.36, 0.56]]);
  seated(p, 0.92, y + 1.02, 0.98, z + 0.03, -1, [[0.3, 0.74], [0.38, 0.9], [0.32, 0.92]]);
}

/** white field with a double dark border */
function field(p: Part, x0: number, x1: number, y0: number, y1: number, z = 0.012): void {
  if (x1 - x0 < 0.12) return;
  p.flat(W, x0, x1, y0, y1, z);
  p.detail(0.05, () => {
    const b = Math.min(0.07, (x1 - x0) * 0.2);
    for (const [a, c, d, e] of [[x0 + b, x1 - b, y0 + b, y0 + b + 0.025], [x0 + b, x1 - b, y1 - b - 0.025, y1 - b], [x0 + b, x0 + b + 0.025, y0 + b, y1 - b], [x1 - b - 0.025, x1 - b, y0 + b, y1 - b]]) p.flat(D, a, c, d, e, z + 0.004);
  });
}

/** frieze over one bay, dark ground: a disc on the axis, winged beasts and tendrils, a tablet over the pilaster */
function frieze(p: Part, x0: number, x1: number, z: number): void {
  const [y0, y1] = [19.93, 20.52];
  const [c, y] = [(x0 + x1) / 2, (y0 + y1) / 2];
  p.flat(D, x0, x1, y0, y1, z);
  ring(p, W, c, y, 0.17, 0.25, z + 0.003);
  ring(p, W, c, y, 0, 0.13, z + 0.003);
  for (const s of [-1, 1] as const) {
    // child riding on a tendril
    seated(p, c + s * 0.55, y - 0.16, 0.42, z + 0.003, s === 1 ? -1 : 1, [[0.26, 0.8], [0.34, 0.9]]);
    stroke(p, W, [[c + s * 0.42, y - 0.2], [c + s * 0.8, y - 0.17], [c + s * 1.0, y + 0.02], [c + s * 0.9, y + 0.17], [c + s * 0.8, y + 0.08]], 0.06, z + 0.003, 4);
    for (const d of [0, 1]) stroke(p, W, spiral(c + s * (1.18 + d * 0.13), y - 0.05 + d * 0.13, 0.11, d * 0.5, s * 1.3), 0.03, z + 0.003, 1);
    // griffin: body, wing, neck, tail
    const X = (a: number) => c + s * (1.42 + a);
    flat(p, W, rounded([[X(0), y - 0.2], [X(0.1), y - 0.02], [X(0.3), y - 0.02], [X(0.42), y + 0.12], [X(0.4), y + 0.22], [X(0.5), y + 0.16], [X(0.52), y + 0.05], [X(0.46), y - 0.12], [X(0.5), y - 0.24], [X(0.4), y - 0.22], [X(0.3), y - 0.14], [X(0.12), y - 0.24]], true, 2), z + 0.003);
    flat(p, W, [[X(0.24), y], [X(0.34), y + 0.02], [X(0.24), y + 0.2], [X(0.04), y + 0.24], [X(0.12), y + 0.1]], z + 0.004);
    p.flat(W, Math.min(s * 2.02, s * 2.4) + c, Math.max(s * 2.02, s * 2.4) + c, y - 0.2, y + 0.2, z + 0.003);
    p.flat(D, Math.min(s * 2.07, s * 2.4) + c, Math.max(s * 2.07, s * 2.4) + c, y - 0.15, y + 0.15, z + 0.005);
    p.flat('#b9b9b0', Math.min(s * 2.12, s * 2.4) + c, Math.max(s * 2.12, s * 2.4) + c, y - 0.1, y + 0.1, z + 0.007);
  }
  p.detail(0.06, () => { for (let i = 0, n = Math.round((x1 - x0) / 0.16); i < n; i++) disc(p, W, x0 + ((i + 0.5) * (x1 - x0)) / n, y0 + 0.01, 0.035, 0.06, z + 0.004, 5, 0, Math.PI); });
}

/** upper panel: candelabrum with garlands about a dark tablet */
function candelabra(p: Part, w: number, y0: number, y1: number, z: number): void {
  const L = '#a3a297';
  field(p, -w / 2, w / 2, y0, y1, z);
  const y = (y0 + y1) / 2 + 0.06;
  p.flat(L, -0.62, 0.62, y - 0.17, y + 0.17, z + 0.004);
  p.flat(W, -0.57, 0.57, y - 0.13, y + 0.13, z + 0.006);
  p.flat(C.tablet, -0.46, 0.46, y - 0.08, y + 0.08, z + 0.008);
  flat(p, L, rounded([[-0.08, y + 0.18], [0.08, y + 0.18], [0.05, y + 0.32], [0.17, y + 0.46], [0.12, y + 0.66], [0, y + 0.8], [-0.12, y + 0.66], [-0.17, y + 0.46], [-0.05, y + 0.32]], true, 3), z + 0.004);
  for (const s of [-1, 1] as const) {
    drawnFigure(p, { ...paint, robe: '#d0d0c7', cloak: '#c0c0b6', line: L }, s * 0.42, y + 0.18, z + 0.006, 0.58, s === 1 ? -1 : 1, true);
    stroke(p, L, [[s * 0.06, y - 0.2], [s * 0.3, y - 0.62], [s * 0.66, y - 0.68], [s * 0.94, y - 0.3]], 0.1, z + 0.004, 5);
    for (const [a, b] of [[0.72, 0.02], [0.2, -0.42], [0.95, 0.5]]) stroke(p, L, spiral(s * a, y + b, 0.13, 0.25, s * 1.6), 0.028, z + 0.004, 1);
    stroke(p, L, [[s * 0.95, y - 0.34], [s * 1.02, y + 0.1], [s * 0.93, y + 0.42]], 0.035, z + 0.004, 4);
    ring(p, L, s * 0.94, y - 0.52, 0.03, 0.09, z + 0.004);
  }
  ring(p, L, 0, y - 0.72, 0.04, 0.1, z + 0.004);
}

/** the library front: nine axes between two half ones */
export function library(p: Part, len: number): void {
  const n = 9;
  const [end, step] = [1.68, (len - 3.36) / n];
  const xs = Array.from({ length: n }, (_, i) => end + (i + 0.5) * step);
  ashlarStorey(p, len, 0, xs, { stone: G, field: G, joint: '#7f7c6b' });
  // main storey: the plaster between the openings, the drawings set a hand's breadth back
  const wins = xs.map((x): Win => ({ x, w: 2.8, lo: SILL, hi: HEAD, arch: true }));
  p.wall(G, 0, len, BELT, CAP + 0.1, wins, 0, 0.2);
  p.box(G, 0, len, SILL - 0.16, SILL, 0, 0.16);
  xs.forEach((x, k) => {
    // the dark ground of the arch
    p.flat(D, x - 1.4, x + 1.4, SILL, HEAD - 1.4, -0.2);
    disc(p, D, x, HEAD - 1.4, 0, 1.4, -0.2, 20, 0, Math.PI);
    stamp(p, `drawing${k}`, x, 0, 0, (q) => drawing(q, 2.8, k, -0.192));
    archFrame(p, x, 2.8, SILL, HEAD);
    const half = step / 2 - 0.4;
    // white fields between pilaster, pier and arch
    for (const s of [-1, 1]) {
      const [a, b] = [x + s * 1.86, x + s * half].sort((u, v) => u - v);
      field(p, a, b, SILL + 0.06, 16.35);
      spandrelField(p, x, s, 1.4 + 0.46, HEAD - 1.4, half, CAP - 0.04);
    }
    stamp(p, 'griffins', x, 0, 0, (q) => frieze(q, -step / 2, step / 2, 0.075));
  });
  for (let i = 0; i <= n; i++) {
    pedestal(p, G, end + i * step, 1.1, 0.24);
    flatIonic(p, G, end + i * step, 0.78, SILL, CAP, 0.18);
  }
  for (const [a, b] of [[0.1, end - 0.5], [len - end + 0.5, len - 0.1]]) {
    field(p, a, b, SILL + 0.06, 16.35);
    field(p, a, b, 17.0, CAP - 0.06);
    p.flat(D, a - 0.1, b + 0.1, 19.93, 20.52, 0.07);
  }
  // upper storey: half-round windows over white panels
  const top = xs.map((x): Win => ({ x, w: 2.6, lo: 24.55, hi: 25.85, arch: true }));
  p.wall(G, 0, len, EAVE, UP.cap + 0.1, top, 0, 0.3);
  p.box(G, 0, len, EAVE, EAVE + 0.34, 0, 0.12);
  xs.forEach((x, k) => {
    p.pane(top[k], -0.26, C.sash, 4, 1, 0.09);
    p.box(G, x - 1.32, x + 1.32, 24.42, 24.56, 0, 0.12);
    stamp(p, 'candelabra', x, 0, 0, (q) => candelabra(q, 2.6, EAVE + 0.4, 24.3, 0.012));
    archFrame(p, x, 2.6, EAVE + 0.34, 25.85, 24.55);
    const half = step / 2 - 0.36;
    for (const s of [-1, 1] as const) {
      const [a, b] = [x + s * 1.76, x + s * half].sort((u, v) => u - v);
      field(p, a, b, EAVE + 0.4, 24.2);
      spandrelField(p, x, s, 1.72, 24.55, half, UP.cap - 0.04, D);
      stamp(p, `genius${s}`, x + s * 1.86, 0, 0, (q) => drawnFigure(q, paint, 0, 24.75, 0.02, 1.25, s, true));
    }
  });
  for (let i = 0; i <= n; i++) stamp(p, 'cor-green', end + i * step, 0, 0, (q) => leafPilaster(q, G, 0, 0.66, EAVE + 0.34, UP.cap, 0.16));
  for (const [a, b] of [[0.1, end - 0.42], [len - end + 0.42, len - 0.1]]) {
    field(p, a, b, EAVE + 0.4, 24.2);
    field(p, a, b, 24.6, UP.cap - 0.06);
  }
}
/** piers, imposts and archivolt round a blind arch or a half-round light; `at` is the spring when it is not half the width below the crown */
function archFrame(p: Part, x: number, w: number, lo: number, hi: number, at = hi - w / 2): void {
  stamp(p, `blind${w}${lo}${hi}`, x, 0, 0, (q) => {
    const r = w / 2;
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [r, r + 0.42] : [-r - 0.42, -r];
      q.box(G, a, b, lo, lo + 0.2, 0, 0.14);
      q.box(G, a, b, lo + 0.2, at - 0.5, 0, 0.1);
      for (const [y, h, d] of [[at - 0.86, 0.08, 0.14], [at - 0.5, 0.34, 0.12], [at - 0.16, 0.08, 0.2], [at - 0.08, 0.08, 0.26]]) q.box(G, a - (d > 0.18 ? 0.06 : 0), b + (d > 0.18 ? 0.06 : 0), y, y + h, 0, d);
    }
    band(q, G, 0, at, steps(r, r + 0.42));
    q.prism(G, [[-0.17, hi - 0.04], [0.17, hi - 0.04], [0.22, hi + 0.5], [-0.22, hi + 0.5]], 0, 0.24);
    q.box(G, -0.28, 0.28, hi + 0.5, hi + 0.6, 0, 0.3);
    for (const s of [-1, 1]) q.arc(G, s * 0.1, hi + 0.4, 0.02, 0.09, 0.24, 0.3, 0, Math.PI * 2, 8);
  });
}
/** field over the shoulder of an arch, following its curve */
function spandrelField(p: Part, x: number, s: number, r: number, y: number, half: number, top: number, m: Mat = W): void {
  const n = 10;
  const pts: Pt2[] = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * (Math.PI / 2) * 0.93;
    const q: Pt2 = [Math.cos(a) * r, Math.sin(a) * r];
    if (q[0] <= half && y + q[1] < top) pts.push([x + s * q[0], y + q[1]]);
  }
  if (pts.length < 2) return;
  pts.push([pts[pts.length - 1][0], top], [x + s * half, top], [x + s * half, pts[0][1]]);
  shape(p, m, pts, 0.012);
  if (m !== W) return;
  const c: Pt2 = [x + s * (half - 0.32), top - 0.4];
  disc(p, '#a3a297', c[0], c[1], 0.13, 0.21, 0.018, 12, 0, Math.PI * 2);
  stroke(p, '#a3a297', [[c[0], c[1] - 0.24], [c[0] + s * 0.06, c[1] - 0.5], [c[0] - s * 0.02, c[1] - 0.75]], 0.03, 0.018, 4);
}

const B = C.brown;
/** axes of a brown risalit 11.3 wide */
const BAY = [2.6, 5.65, 8.7];
const PIL_AT = [1.3, 3.84, 7.46, 10];
/** brown risalit: window, arch, window; coloured lozenges over the upper windows, painted panels in the attic */
export function brownRisalit(p: Part, len: number): void {
  const side = [BAY[0], BAY[2]];
  ashlarStorey(p, len, 0.09, BAY, { stone: B, field: B, joint: C.brownDark });
  const main: Win[] = [...side.map((x): Win => ({ x, w: 1.3, lo: SILL, hi: 16.1 })), { x: BAY[1], w: 2.2, lo: SILL, hi: HEAD, arch: true }];
  const mezz: Win[] = side.map((x): Win => ({ x, w: 1.1, lo: 17.55, hi: 18.75 }));
  // the arch belongs to the upper piece of wall; below it the opening is a plain shaft
  p.wall(B, 0, len, BELT, 17, [main[0], main[1], { ...main[2], hi: 17.01, arch: false }], 0, 0.36);
  p.wall(B, 0, len, 17, CAP + 0.1, [...mezz, { ...main[2], lo: 16.9 }], 0, 0.36);
  for (const v of main.slice(0, 2)) {
    p.pane(v, -0.32, C.sash, 2, 0, 0.09);
    p.surround(B, v, 0, 0.2, 0.12, 0);
    p.hood(B, v.x, 0.98, 16.5, 0, 0, 0.36);
    parapet(p, B, v.x - 0.95, v.x + 0.95, BELT, SILL);
  }
  for (const v of mezz) {
    p.pane(v, -0.32, C.sash, 2, 1, 0.09);
    p.surround(B, v, 0, 0.18, 0.09, 0.12);
  }
  archOpening(p, B, BAY[1], 2.2, { bosses: false, head: 0 });
  parapet(p, B, BAY[1] - 1.3, BAY[1] + 1.3, BELT, SILL);
  const upper = BAY.map((x): Win => ({ x, w: 1.4, lo: EAVE + 0.95, hi: 24.3 }));
  p.wall(B, 0, len, EAVE, UP.cap + 0.1, upper, 0, 0.32);
  for (const v of upper) {
    p.pane(v, -0.28, C.sash, 2, 2, 0.09);
    p.surround(B, v, 0, 0.26, 0.13, 0.16);
    p.box(B, v.x - 1.05, v.x + 1.05, 24.6, 24.78, 0, 0.18);
    lozenge(p, v.x, 24.86, UP.cap - 0.1);
  }
  for (const [y0, y1] of [[SILL, CAP], [EAVE + 0.34, UP.cap]]) for (const s of [0, 1]) quoins(p, B, s ? len : 0, s ? -1 : 1, y0, y1, 0, 0.92, 0.62, 0.46, 0.1);
  p.box(B, 0, len, EAVE, EAVE + 0.34, 0, 0.12);
  for (const x of PIL_AT) {
    pedestal(p, B, x, 0.96, 0.2);
    flatIonic(p, B, x, 0.68, SILL, CAP, 0.16);
    stamp(p, 'cor-brown', x, 0, 0, (q) => leafPilaster(q, B, 0, 0.62, EAVE + 0.34, UP.cap, 0.16));
  }
  // discs on the frieze
  for (const x of BAY) { p.arc('#c6a87c', x, 20.2, 0.13, 0.2, 0.05, 0.1, 0, Math.PI * 2, 14); p.arc('#8a7a5e', x, 20.2, 0, 0.13, 0.05, 0.08, 0, Math.PI * 2, 14); }
  brownAttic(p, len, true);
}
/** lozenge with a winged beast in a yellow field */
function lozenge(p: Part, x: number, y0: number, y1: number): void {
  const [c, h] = [(y0 + y1) / 2, (y1 - y0) / 2];
  p.flat('#c9a873', x - 1, x + 1, y0, y1, 0.02);
  for (const [k, m, z] of [[1, '#a5824f', 0.026], [0.88, '#6d6a5c', 0.032]] as const) shape(p, m, [[x - 0.92 * k, c], [x, c - h * 0.94 * k], [x + 0.92 * k, c], [x, c + h * 0.94 * k]], z);
  shape(p, '#d8b672', rounded([[x - 0.3, c - 0.2], [x - 0.12, c - 0.02], [x + 0.1, c - 0.02], [x + 0.22, c + 0.18], [x + 0.34, c + 0.12], [x + 0.26, c - 0.06], [x + 0.3, c - 0.24], [x, c - 0.2]], true, 3), 0.038);
  shape(p, '#d8b672', [[x - 0.05, c], [x + 0.08, c], [x + 0.02, c + 0.3], [x - 0.26, c + 0.28], [x - 0.12, c + 0.14]], 0.04);
  for (const s of [-1, 1]) for (const t of [-1, 1]) p.arc('#a5824f', x + s * 0.8, c + t * h * 0.72, 0.05, 0.11, 0.02, 0.026, 0, Math.PI * 2, 10);
  frame(p, C.brownDark, x - 1.03, x + 1.03, y0 - 0.03, y1 + 0.03, 0, 0.05, 0.05);
}
/** attic storey over the brown risalits: red panels with tendrils, small windows, posts */
export function brownAttic(p: Part, len: number, front: boolean): void {
  const [y0, y1] = [27.65, 32.2];
  const step = front ? 0 : len / Math.max(2, Math.round(len / 3.9));
  const xs = front ? BAY : Array.from({ length: Math.round(len / step) }, (_, i) => (i + 0.5) * step);
  const wins: Win[] = front ? [{ x: BAY[1], w: 1.0, lo: 29.7, hi: 30.9 }] : xs.map((x): Win => ({ x, w: 1.1, lo: 29.7, hi: 31 }));
  p.wall(B, 0, len, y0, y1, wins, 0, 0.3);
  p.box(B, 0, len, y0, y0 + 0.6, 0, 0.14);
  for (const v of wins) {
    p.pane(v, -0.26, C.sash, 2, 1, 0.08);
    p.surround(B, v, 0, 0.16, 0.08, 0.1);
  }
  if (front) for (const x of xs) {
    const mid = x === BAY[1];
    const [w, a, b] = [1.05, y0 + 1.0, 31.5];
    for (const [l, r, c, d] of mid ? [[x - w, x - 0.66, a, b], [x + 0.66, x + w, a, b], [x - 0.66, x + 0.66, a, 29.6], [x - 0.66, x + 0.66, 31.06, b]] : [[x - w, x + w, a, b]]) p.flat('#8a5a4c', l, r, c, d, 0.015);
    if (!mid) for (const s of [-1, 1]) {
      const y = (a + b) / 2;
      for (const [u, v, q] of [[0.62, 0.62, 0.24], [0.62, -0.5, 0.26], [0.3, 0.98, 0.16], [0.32, -0.95, 0.16]]) stroke(p, '#cdb38b', spiral(x + s * u, y + v, q, 0.25, s * 1.7), 0.05, 0.022, 1);
      disc(p, '#c9a35e', x, y, 0, 0.36, 0.024, 14, 0, Math.PI * 2);
      disc(p, '#e0c58d', x, y + 0.08, 0, 0.17, 0.03, 10, 0, Math.PI * 2);
      for (const t of [-1, 1]) stroke(p, '#cdb38b', [[x + s * 0.05, y + t * 0.4], [x + s * 0.34, y + t * 0.62], [x + s * 0.2, y + t * 1.05]], 0.06, 0.022, 4);
    }
    frame(p, B, x - w - 0.05, x + w + 0.05, a - 0.05, b + 0.05, 0, 0.08, 0.06);
  }
  for (const x of front ? PIL_AT : Array.from({ length: xs.length + 1 }, (_, i) => Math.min(len - 0.4, Math.max(0.4, i * step)))) {
    p.box(B, x - 0.34, x + 0.34, y0 + 0.6, y1 - 0.24, 0, 0.12);
    p.box(B, x - 0.42, x + 0.42, y1 - 0.24, y1, 0, 0.2);
  }
  if (front) for (const s of [0, 1]) quoins(p, B, s ? len : 0, s ? -1 : 1, y0 + 0.6, y1, 0, 0.92, 0.62, 0.46, 0.1);
}
