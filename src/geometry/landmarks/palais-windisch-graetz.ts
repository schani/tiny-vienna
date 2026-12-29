import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type Win } from '../heroes/iconicKit';
import { husks, segHead, smooth, spiral, strip } from '../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette } from '../heroes/ringOrnament';
import { archivolt, joints, spot } from './arkaden/kit';
import { arabesque, number, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, bracket, clearStamps, stamp } from './palais-ephrussi/kit';
import * as survey from './palais-windisch-graetz/survey';

/**
 * Palais Windisch-Graetz, Renngasse 12.
 * Plan, eaves and roof planes: Vienna's building model. Front: "Renngasse 12" on Wikimedia Commons, rectified with a camera fitted to
 * the feet and capitals of the six pilasters. The foot of the wall and the right half of the ground floor stand behind a hoarding there and repeat the left half.
 */
const FIELD = '#eebb8b';
const CREAM = '#f3d1a6';
const GREY = '#cbc4bf';
const STONE = '#9b9083';
const DARK = '#6c665e';
const GREEN = '#22302a';
const WHITE = '#edebe5';
const GLASS = '#3b474d';
/** ends of the front, left to right */
const [A, B]: Pt2[] = [[-193.76, -744.86], [-204.79, -729.21]];
const LEN = Math.hypot(B[0] - A[0], B[1] - A[1]);
const MID = LEN / 2;
const PITCH = 3.49;
const AXES = [-2, -1, 0, 1, 2].map((i) => MID + i * PITCH);
const PIERS = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => MID + i * PITCH);
const [BELT, FOOT, SHAFT, CAP, HEAD, FRIEZE] = [6.2, 7.15, 7.6, 14.84, 15.4, 15.84];

/** moulding [out, up][] that follows a swinging line; closed at both ends */
function sweep(q: Part, m: Mat, line: Pt2[], prof: Pt2[], cover: Mat = m): void {
  prof.slice(1).forEach(([o1, h1], k) => {
    const [o0, h0] = prof[k];
    const mat = k === prof.length - 2 ? cover : m;
    for (let i = 0; i + 1 < line.length; i++) {
      const [a, b] = [line[i], line[i + 1]];
      q.quad(mat, [a[0], a[1] + h0, o0], [b[0], b[1] + h0, o0], [b[0], b[1] + h1, o1], [a[0], a[1] + h1, o1]);
    }
  });
  for (const [e, s] of [[line[0], -1], [line[line.length - 1], 1]] as Array<[Pt2, number]>) for (let k = 0; k + 1 < prof.length; k++) {
    const [u, v] = [prof[k], prof[k + 1]];
    const c: [number, number, number] = [e[0], e[1] + prof[0][1], 0];
    const [a, b]: Array<[number, number, number]> = [[e[0], e[1] + u[1], u[0]], [e[0], e[1] + v[1], v[0]]];
    if (s < 0) q.tri(m, c, a, b); else q.tri(m, c, b, a);
  }
}
const mirror = (l: Pt2[], k = 5): Pt2[] => smooth([...l, ...l.slice(0, -1).reverse().map(([u, v]): Pt2 => [-u, v])], k);
const curl = (q: Part, m: Mat, x: number, y: number, r: number, s: number, z: number, w: number, d: number, turns = 1.4): void =>
  strip(q, m, spiral(x, y, r, s > 0 ? 0.5 : 0, s * turns, 14), Array.from({ length: 15 }, (_, i) => w * (1 - i * 0.035)), z, d);

/** white casements: transom at two thirds, one thin bar below */
const casement = (p: Part, w: Win, z = -0.12): void => stamp(p, `cas${w.w}${(w.hi - w.lo).toFixed(2)}`, w.x, w.lo, z, (q) => {
  const h = w.hi - w.lo;
  q.pane({ x: 0, w: w.w, lo: 0, hi: h }, 0, WHITE, 2, 0, 0.075, GLASS);
  q.box(WHITE, -0.05, 0.05, 0, h, 0, 0.07);
  q.detail(0.03, () => { for (const s of [-1, 1]) q.box(WHITE, Math.min(s * 0.05, s * w.w / 2), Math.max(s * 0.05, s * w.w / 2), h * 0.32, h * 0.32 + 0.035, 0, 0.04); });
});

/** grey frame in three steps with a small outward kick at the head */
function surround(q: Part, w: number, lo: number, hi: number, b: number, kick = 0.07): void {
  for (const s of [-1, 1]) {
    const f = (a: number, c: number, y0: number, y1: number, z: number, d: number): void => q.box(GREY, Math.min(s * a, s * c), Math.max(s * a, s * c), y0, y1, z, d);
    f(w / 2, w / 2 + b, lo, hi + b, 0, 0.07);
    f(w / 2 + b * 0.62, w / 2 + b, lo, hi + b, 0.07, 0.105);
    f(w / 2 + b, w / 2 + b + kick, hi - 0.16, hi + b, 0, 0.09);
    q.detail(0.04, () => { for (const y of [0.1, 0.36]) q.ball(GREY, [s * (w / 2 + b + kick * 0.6), hi - 0.2 - y * 0.4, 0.05], [0.03, 0.045, 0.04], 6); });
  }
  q.box(GREY, -w / 2, w / 2, hi, hi + b, 0, 0.07);
  q.box(GREY, -w / 2 - b * 0.62, w / 2 + b * 0.62, hi + b * 0.62, hi + b, 0.07, 0.105);
}

const ROOF: Pt2[] = [[0, -0.02], [0.1, 0], [0.13, 0.07], [0.3, 0.12], [0.33, 0.2], [0.4, 0.26], [0, 0.42]];

/** crown over a window of the main floor: 0 shell under a round gable, 1 shield under a keel arch, 2 garlands under a swung gable */
const crown = (p: Part, x: number, kind: 0 | 1 | 2): void => stamp(p, `crown${kind}`, x, 0, 0, (q) => {
  if (kind === 0) {
    sweep(q, CREAM, mirror([[-1.08, 10.5], [-0.98, 10.5], [-0.66, 10.72], [-0.34, 10.86], [0, 10.92]]), ROOF, DARK);
    q.prism(GREY, mirror([[-0.86, 10.52], [-0.6, 10.7], [-0.3, 10.86], [0, 10.92]], 3).reverse().concat([[-0.86, 10.1], [0.86, 10.1]]), 0, 0.06);
    q.detail(0.08, () => {
      // broad shell with a scalloped rim
      const n = 11;
      q.curve(() => { for (let i = 0; i < n; i++) { const a = Math.PI * (0.06 + (0.88 * (i + 0.5)) / n); const r = 0.5 + 0.13 * Math.abs(Math.cos(a)); q.limb(GREY, [Math.cos(a) * 0.1, 10.2 + Math.sin(a) * 0.06, 0.09], [Math.cos(a) * r, 10.18 + Math.sin(a) * 0.58, 0.1], 0.025, 0.085, 7); q.ball(GREY, [Math.cos(a) * r, 10.18 + Math.sin(a) * 0.58, 0.1], 0.085, 6); } });
      for (const s of [-1, 1]) {
        curl(q, GREY, s * 0.42, 10.24, 0.11, -s, 0.08, 0.06, 0.12);
        curl(q, GREY, s * 0.82, 10.34, 0.14, s, 0.04, 0.07, 0.1);
        curl(q, GREY, s * 0.93, 10.04, 0.11, -s, 0.02, 0.055, 0.09);
        leaf(q, GREY, [s * 0.1, 10.17], [s * 0.4, 10.12], 0.4, 0.08, 0.06, s * 0.1);
      }
    });
    return;
  }
  if (kind === 1) {
    sweep(q, CREAM, mirror([[-1.12, 10.62], [-0.94, 10.61], [-0.62, 10.66], [-0.34, 10.76], [-0.14, 10.92], [0, 11.02]], 4), ROOF, DARK);
    q.prism(GREY, mirror([[-0.84, 10.62], [-0.62, 10.66], [-0.34, 10.76], [0, 11.0]], 2).reverse().concat([[-0.84, 10.1], [0.84, 10.1]]), 0, 0.05);
    q.detail(0.08, () => {
      // cream oval in a frame of scrolls, a head over it
      const oval = Array.from({ length: 21 }, (_, i): Pt2 => { const a = (i / 20) * Math.PI * 2; return [Math.cos(a) * 0.36, 10.4 + Math.sin(a) * 0.17]; });
      q.prism(FIELD, oval.slice(0, -1), 0.05, 0.09);
      strip(q, GREY, oval, Array(21).fill(0.07), 0.05, 0.12);
      mask(q, GREY, 0, 10.68, 0.1, 0.24);
      for (const s of [-1, 1]) {
        strip(q, GREY, smooth([[s * 0.1, 10.7], [s * 0.3, 10.64], [s * 0.5, 10.5], [s * 0.5, 10.32], [s * 0.36, 10.18]], 4), Array(17).fill(0.085), 0.06, 0.12);
        curl(q, GREY, s * 0.42, 10.17, 0.09, s, 0.06, 0.05, 0.1);
        leaf(q, GREY, [s * 0.05, 10.22], [s * 0.34, 10.14], 0.4, 0.07, 0.06);
      }
    });
    for (const s of [-1, 1]) { bracket(q, GREY, s * 0.76, 10.2, 10.62, 0.04, 0.24, 0.2); q.detail(0.06, () => { husks(q, GREY, s * 0.76, 10.2, 0.07, 0.3, 0.12); curl(q, GREY, s * 0.96, 10.18, 0.12, s, 0.01, 0.06, 0.09); curl(q, GREY, s * 0.98, 9.94, 0.08, -s, 0.01, 0.045, 0.08); }); }
    return;
  }
  sweep(q, CREAM, mirror([[-1.08, 10.56], [-0.72, 10.56], [-0.6, 10.6], [-0.5, 10.74], [-0.28, 10.94], [0, 11.0]], 4), ROOF, DARK);
  q.prism(GREY, mirror([[-0.84, 10.56], [-0.6, 10.62], [-0.46, 10.76], [0, 11.0]], 2).reverse().concat([[-0.84, 10.1], [0.84, 10.1]]), 0, 0.05);
  q.detail(0.08, () => {
    // bouquet in the arch, garlands to both sides, a drop in the middle
    for (const [u, v, r] of [[0, 10.72, 0.13], [-0.18, 10.66, 0.1], [0.18, 10.66, 0.1], [-0.09, 10.86, 0.09], [0.09, 10.86, 0.09], [0, 10.56, 0.09]]) rosette(q, GREY, u, v, 0.1, r);
    for (const s of [-1, 1]) {
      leaf(q, GREY, [s * 0.2, 10.7], [s * 0.42, 10.76], 0.45, 0.06, 0.07);
      festoon(q, GREY, Math.min(s * 0.14, s * 0.64), Math.max(s * 0.14, s * 0.64), 10.54, 0.12, 0.2, 0.055);
      bracket(q, GREY, s * 0.74, 10.2, 10.56, 0.04, 0.22, 0.2);
      husks(q, GREY, s * 0.74, 10.2, 0.07, 0.34, 0.14);
    }
    husks(q, GREY, 0, 10.46, 0.08, 0.34, 0.12);
  });
});

/** cartouche with a crown of leaves, chained to its two neighbours */
const badge = (p: Part, x: number): void => stamp(p, 'badge', x, 16.17, 0, (q) => q.detail(0.08, () => {
  q.curve(() => q.ball(GREY, [0, -0.03, 0.03], [0.19, 0.2, 0.09], 10));
  palmette(q, GREY, 0, 0.1, 0.03, 0.4, 0.24, 0.1, 7);
  for (const s of [-1, 1]) {
    curl(q, GREY, s * 0.2, 0.1, 0.085, s, 0.01, 0.05, 0.11);
    curl(q, GREY, s * 0.17, -0.17, 0.085, -s, 0.01, 0.05, 0.11);
    leaf(q, GREY, [s * 0.06, -0.18], [s * 0.2, -0.3], 0.45, 0.02, 0.07);
    for (let k = 0; k < 7; k++) { const t = k / 6; q.ball(GREY, [s * (0.3 + t * 0.34), 0.02 - 0.1 * Math.sin(t * Math.PI) - t * 0.03, 0.05], 0.034, 6); }
  }
}));

/** console on the frieze: rolled head, three grooves, fringe of leaves */
const console_ = (p: Part, x: number, z: number): void => stamp(p, 'console', x, 0, z, (q) => {
  bracket(q, GREY, 0, 15.98, 16.46, 0, 0.24, 0.27);
  q.detail(0.04, () => { for (const u of [-0.075, 0.075]) q.box(DARK, u - 0.012, u + 0.012, 16.02, 16.28, 0.1, 0.125); for (const u of [-0.09, 0, 0.09]) leaf(q, GREY, [u, 16.02], [u, 15.86], 0.4, 0.02, 0.05); });
  q.box(CREAM, -0.2, 0.2, 16.48, 16.6, 0, 0.52);
});

/** giant pilaster: foot on a hollow console, jointed shaft on a wider strip, volutes bound by a garland */
const giant = (p: Part, x: number): void => stamp(p, 'giant', x, 0, 0, (q) => {
  q.box(CREAM, -0.74, 0.74, FOOT, HEAD, 0, 0.07);
  q.box(CREAM, -0.47, 0.47, SHAFT, CAP, 0.07, 0.17);
  q.detail(0.03, () => { for (let y = SHAFT + 0.45; y < CAP - 0.1; y += 0.47) q.box('#b89a70', -0.47, 0.47, y, y + 0.022, 0.17, 0.172); });
  // moulded foot
  q.run([[-0.47, 0.05], [-0.47, 0.17], [0.47, 0.17], [0.47, 0.05]], [[0.16, FOOT], [0.16, FOOT + 0.14], [0.12, FOOT + 0.2], [0.13, FOOT + 0.27], [0.06, FOOT + 0.33], [0.05, FOOT + 0.42], [0, SHAFT]], GREY);
  // console under it: three hollow lobes between two rolls
  q.box(CREAM, -0.62, 0.62, BELT + 0.3, FOOT, 0, 0.12);
  q.curve(() => {
    for (const [c, w] of [[-0.3, 0.17], [0, 0.15], [0.3, 0.17]]) {
      const prof: Pt2[] = [[0.12, 6.56], [0.2, 6.6], [0.19, 6.72], [0.24, 6.86], [0.34, 6.98], [0.36, FOOT]];
      for (let i = 0; i + 1 < prof.length; i++) for (let k = 0; k < 5; k++) {
        const f = (t: number, [o, y]: Pt2): [number, number, number] => [c + Math.cos(Math.PI * (1 - t)) * w * (0.8 + (y - 6.56) * 0.5), y, o + Math.sin(Math.PI * t) * 0.07];
        q.quad(GREY, f(k / 5, prof[i]), f((k + 1) / 5, prof[i]), f((k + 1) / 5, prof[i + 1]), f(k / 5, prof[i + 1]));
      }
    }
  });
  for (const s of [-1, 1]) q.detail(0.06, () => { curl(q, GREY, s * 0.56, 7.0, 0.13, -s, 0.12, 0.08, 0.2); q.ball(GREY, [s * 0.54, 6.66, 0.16], [0.07, 0.08, 0.07], 7); });
  q.box(GREY, -0.6, 0.6, 7.09, FOOT, 0.1, 0.36);
  // capital
  q.box(CREAM, -0.47, 0.47, CAP, HEAD, 0.07, 0.17);
  q.run([[-0.6, 0.07], [-0.52, 0.27], [0, 0.2], [0.52, 0.27], [0.6, 0.07]], [[0, 15.27], [0.05, 15.3], [0.06, 15.38], [0, HEAD]], GREY);
  for (const s of [-1, 1]) {
    const line = spiral(s * 0.47, 15.08, 0.21, 0.25, s * 1.9, 26);
    strip(q, GREY, line, Array.from({ length: 27 }, (_, i) => 0.1 - i * 0.002), 0.1, 0.2);
    q.ball(GREY, [s * 0.47, 15.08, 0.26], [0.055, 0.055, 0.07], 8);
    q.detail(0.06, () => {
      q.curve(() => { for (let k = 0; k < 6; k++) q.ball(GREY, [s * (0.05 + k * 0.055), 15.16 - 0.05 * Math.cos((k / 5) * 1.5) + 0.06 * (k / 5), 0.22], 0.05, 6); });
      husks(q, GREY, s * 0.47, 14.88, 0.18, 0.26, 0.17);
      leaf(q, GREY, [s * 0.62, 15.0], [s * 0.66, 14.78], 0.5, 0.08, 0.08);
    });
  }
  q.detail(0.06, () => rosette(q, GREY, 0, 15.2, 0.2, 0.09));
});

/** everything of the two upper storeys round one axis */
const upper = (p: Part, x: number, balcony: boolean): void => {
  stamp(p, `upper${balcony}`, x, 0, 0, (q) => {
    // top storey: frame, sill slab and the field below it with the carved plate
    q.box(CREAM, -0.98, 0.98, 11.02, 12.2, 0, 0.035);
    surround(q, 1.32, 12.41, 15.06, 0.25);
    q.run([[-0.98, 0], [0.98, 0]], [[0, 12.2], [0.1, 12.22], [0.15, 12.3], [0.24, 12.33], [0.24, 12.39], [0, 12.43]], [CREAM, CREAM, DARK, DARK, DARK]);
    const plate = mirror([[-0.62, 11.42], [-0.62, 11.78], [-0.5, 11.8], [-0.48, 11.92], [0, 11.92]], 1).reverse();
    q.prism(CREAM, [...plate, [-0.48, 11.42], [-0.44, 11.32], [0.44, 11.32], [0.48, 11.42]], 0.035, 0.06);
    arabesque(q, CREAM, 0, 11.62, 0.06, 1.1, 0.5, 0.045);
    surround(q, 1.32, balcony ? 6.52 : 7.2, 9.89, 0.24);
    if (balcony) return;
    // main storey: sill, hollow field with a row of leaves
    q.run([[-0.99, 0], [0.99, 0]], [[0, 7.02], [0.12, 7.04], [0.2, 7.12], [0.2, 7.18], [0, 7.22]], [CREAM, CREAM, DARK, DARK]);
    bevel(q, CREAM, [[-0.93, 6.56], [0.93, 6.56], [0.93, 6.99], [-0.93, 6.99]], 0, 0.12, 0.06);
    q.box(FIELD, -0.72, 0.72, 6.68, 6.89, 0.12, 0.125);
    q.detail(0.05, () => { for (let k = 0; k < 9; k++) palmette(q, CREAM, -0.62 + k * 0.155, 6.69, 0.125, 0.14, k % 2 ? 0.13 : 0.18, 0.035, 5); });
  });
  if (!balcony) casement(p, { x, w: 1.32, lo: 7.2, hi: 9.89 });
  casement(p, { x, w: 1.32, lo: 12.41, hi: 15.06 });
};

/** ground-floor window: frame with side blocks and ears, tall wedge at the crown */
const low = (p: Part, x: number): void => stamp(p, 'low', x, 0, 0, (q) => {
  const [w, lo, hi] = [1.16, 2.76, 5.06];
  segHead(q, GREY, { x: 0, w, lo, hi }, 0.16, 0.094);
  for (const s of [-1, 1]) {
    const f = (a: number, b: number, y0: number, y1: number, d: number): void => q.box(GREY, Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, 0, d);
    f(w / 2, w / 2 + 0.17, lo, hi + 0.1, 0.09);
    for (let k = 0; k < 4; k++) f(w / 2 + 0.17, w / 2 + 0.3, lo + k * 0.6, lo + k * 0.6 + 0.3, 0.075);
    f(w / 2 + 0.12, w / 2 + 0.34, hi - 0.24, hi + 0.12, 0.1);
  }
  const top = mirror([[-0.92, hi + 0.1], [-0.72, hi + 0.12], [-0.6, hi + 0.28], [0, hi + 0.36]], 3);
  q.prism(GREY, [...top].reverse().concat([[-w / 2, hi], [w / 2, hi]]), 0, 0.095);
  bevel(q, GREY, [[-0.15, hi - 0.02], [0.15, hi - 0.02], [0.27, 5.74], [-0.27, 5.74]], 0, 0.2, 0.03);
  q.run([[-0.92, 0], [0.92, 0]], [[0, lo - 0.22], [0.1, lo - 0.18], [0.16, lo - 0.06], [0.16, lo], [0, lo + 0.03]], GREY);
});

/** portal: jointed pilasters, moulded arch, scroll at its crown, bowed balcony */
function portal(q: Part): void {
  const [r, spring, front] = [1.32, 4.0, 0.3];
  // stone wall round the arch
  const gate: Win = { x: MID, w: r * 2, lo: 0.2, hi: spring + r, arch: true };
  q.wall(STONE, MID - 1.55, MID + 1.55, 0.2, 6.0, [gate], 0.16, 0.7);
  archivolt(q, STONE, MID, spring, [[r, r + 0.1, 0.05], [r + 0.1, r + 0.2, 0.09], [r + 0.2, r + 0.28, 0.14]], 0.16, 0, Math.PI, 22);
  for (const s of [-1, 1]) {
    const c = MID + s * 1.87;
    q.box(STONE, Math.min(MID + s * r, MID + s * (r + 0.22)), Math.max(MID + s * r, MID + s * (r + 0.22)), 0.2, spring, 0.16, 0.25);
    q.box(STONE, c - 0.35, c + 0.35, 0.2, 5.3, 0, front);
    // every other course stands out
    for (let y = 1.05; y < 5.1; y += 0.62) bevel(q, STONE, [[c - 0.37, y], [c + 0.37, y], [c + 0.37, Math.min(5.25, y + 0.5)], [c - 0.37, Math.min(5.25, y + 0.5)]], front, 0.06, 0.03, y % 1.24 < 0.62 ? 0.97 : 1.03);
    q.box(STONE, c - 0.42, c + 0.42, 0.2, 0.92, 0, front + 0.12);
    const ring: Pt2[] = [[c - 0.37, 0], [c - 0.37, front + 0.04], [c + 0.37, front + 0.04], [c + 0.37, 0]];
    q.run(ring, [[0, 5.22], [0.05, 5.25], [0.05, 5.32], [0.02, 5.36], [0.02, 5.44], [0.07, 5.5], [0.12, 5.62], [0.17, 5.68], [0.17, 5.78], [0, 5.8]], STONE);
    q.box(STONE, c - 0.39, c + 0.39, 5.78, 6.06, 0, front + 0.06);
    q.run(ring, [[0.02, 6.02], [0.08, 6.08], [0.2, 6.18], [0.26, 6.22], [0.26, 6.34], [0, 6.38]], STONE);
  }
  // scroll that carries the balcony
  q.box(STONE, MID - 0.26, MID + 0.26, 5.36, 6.1, 0.16, 0.3);
  bracket(q, STONE, MID, 5.4, 6.12, 0.28, 0.66, 0.44);
  q.detail(0.06, () => { for (const u of [-0.12, 0, 0.12]) q.box(DARK, MID + u - 0.015, MID + u + 0.015, 5.6, 5.95, 0.5, 0.53); });
  // slab: straight at the sides, bowed between
  const bow = Array.from({ length: 17 }, (_, i): Pt2 => { const t = -1 + i / 8; return [MID + t * 1.58, 0.62 + 0.86 * Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 2.4))]; });
  const plan: Pt2[] = [[MID - 2.34, 0], [MID - 2.34, 0.52], [MID - 1.62, 0.52], ...bow, [MID + 1.62, 0.52], [MID + 2.34, 0.52], [MID + 2.34, 0]];
  q.run(plan, [[-0.3, 6.08], [-0.12, 6.12], [-0.06, 6.2], [0.04, 6.24], [0.06, 6.34], [0.12, 6.4], [0.12, 6.47], [0, 6.5]], STONE);
  // floor and underside as fans between plan and wall
  for (let i = 0; i + 1 < plan.length; i++) {
    const [a, b] = [plan[i], plan[i + 1]];
    if (Math.abs(a[0] - b[0]) < 1e-3) continue;
    q.quad(STONE, [a[0], 6.5, a[1]], [b[0], 6.5, b[1]], [b[0], 6.5, 0], [a[0], 6.5, 0]);
    const k = (z: number): number => Math.max(0, z - 0.3);
    q.quad(STONE, [a[0], 6.08, 0], [b[0], 6.08, 0], [b[0], 6.08, k(b[1])], [a[0], 6.08, k(a[1])], 0.7);
  }
  // parapet: panelled piers at the sides, balusters on the bow
  for (const s of [-1, 1]) {
    const c = MID + s * 1.97;
    q.box(STONE, c - 0.34, c + 0.34, 6.5, 7.2, 0, 0.5, true);
    q.detail(0.05, () => q.box(DARK, c - 0.2, c + 0.2, 6.68, 7.04, 0.5, 0.503));
    q.run([[c - 0.34, 0], [c - 0.34, 0.5], [c + 0.34, 0.5], [c + 0.34, 0]], [[0, 6.5], [0.05, 6.52], [0.05, 6.6], [0, 6.64]], STONE);
    q.run([[c - 0.34, 0], [c - 0.34, 0.5], [c + 0.34, 0.5], [c + 0.34, 0]], [[0, 7.13], [0.07, 7.19], [0.1, 7.25], [0.1, 7.31], [0, 7.34]], STONE);
    q.quad(STONE, [c - 0.34, 7.335, 0.5], [c + 0.34, 7.335, 0.5], [c + 0.34, 7.335, 0], [c - 0.34, 7.335, 0]);
  }
  const inner = bow.map(([x, z]): Pt2 => [MID + (x - MID) * 0.955, z - 0.2]);
  for (const [y0, y1, o] of [[6.5, 6.62, 0.02], [7.16, 7.32, 0.05]]) {
    const back = inner.map(([x, z]): Pt2 => [MID + (x - MID) * 0.99, z - 0.12]);
    q.run(inner, [[0.02 + o * 0.5, y0], [0.05 + o, y0 + 0.03], [0.05 + o, y1 - 0.03], [0, y1]], STONE);
    q.run([...back].reverse(), [[0, y0], [0, y1]], STONE);
    for (let i = 0; i + 1 < inner.length; i++) { const [a, b, c, d] = [inner[i], inner[i + 1], back[i + 1], back[i]]; q.quad(STONE, [a[0], y1, a[1]], [b[0], y1, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]]); q.quad(STONE, [d[0], y0, d[1]], [c[0], y0, c[1]], [b[0], y0, b[1]], [a[0], y0, a[1]], 0.75); }
  }
  // stations at even steps along the bow
  const acc = inner.reduce<number[]>((l, c, i) => [...l, i ? l[i - 1] + Math.hypot(c[0] - inner[i - 1][0], c[1] - inner[i - 1][1]) : 0], []);
  const total = acc[acc.length - 1];
  const n = 19;
  for (let k = 0; k < n; k++) {
    const d = ((k + 0.5) * total) / n;
    const i = Math.max(0, acc.findIndex((v) => v >= d) - 1);
    const t = (d - acc[i]) / (acc[i + 1] - acc[i]);
    const [x, z] = [inner[i][0] + (inner[i + 1][0] - inner[i][0]) * t, inner[i][1] + (inner[i + 1][1] - inner[i][1]) * t - 0.06];
    if (k === 5 || k === 13) { const o = new Part(); o.box(STONE, -0.13, 0.13, 6.58, 7.18, -0.09, 0.09, true); q.add(o, x, 0, z, Math.atan2(inner[i][1] - inner[i + 1][1], inner[i + 1][0] - inner[i][0])); } else q.baluster(STONE, x, z, 6.62, 7.17, 0.085);
  }
  door(q, r, spring);
  // plates: number twice, brass sign
  q.box('#eeece4', MID - 1.62 - 0.02, MID - 1.38, 5.32, 5.6, 0.16, 0.18);
  q.box('#26303a', MID - 0.15, MID + 0.15, 4.72, 5.0, -0.42, -0.4);
  q.detail(0.03, () => { number(q, '#2a3340', '12', MID - 1.51, 5.39, 0.13, 0.182); number(q, '#eeeae0', '12', MID, 4.78, 0.16, -0.398); });
  q.box('metal#b08d4a', MID - 2.13, MID - 1.72, 2.35, 2.8, front + 0.06, front + 0.09);
}

/** dark green gate: fan with rays in the arch, two wings of panels */
function door(q: Part, r: number, spring: number): void {
  const z = -0.54;
  const L = '#2c3d35';
  q.flat(GREEN, MID - r, MID + r, 0.2, spring + r, z);
  q.box(L, MID - r, MID + r, spring - 0.12, spring + 0.06, z, z + 0.12);
  for (const [a, b] of [[0.22, 0.32], [r - 0.12, r]]) q.arc(L, MID, spring + 0.06, a, b, z, z + 0.08, 0, Math.PI, 20);
  for (let k = 0; k < 11; k++) { const a = (Math.PI * (k + 0.5)) / 11; const [c, s] = [Math.cos(a), Math.sin(a)]; const w = 0.09; q.prism(L, [[MID + c * 0.34 + s * 0.02, spring + 0.06 + s * 0.34 - c * 0.02], [MID + c * (r - 0.16) + s * w, spring + 0.06 + s * (r - 0.16) - c * w], [MID + c * (r - 0.16) - s * w, spring + 0.06 + s * (r - 0.16) + c * w], [MID + c * 0.34 - s * 0.02, spring + 0.06 + s * 0.34 + c * 0.02]], z, z + 0.05); }
  for (const s of [-1, 1]) {
    const c = MID + (s * r) / 2;
    q.box(L, c - r / 2 + 0.02, c + r / 2 - 0.02, 0.24, spring - 0.12, z, z + 0.05);
    for (const [a, b] of [[0.4, 1.2], [1.36, 2.7], [2.86, 3.7]]) { bevel(q, GREEN, [[c - 0.46, a], [c + 0.46, a], [c + 0.46, b], [c - 0.46, b]], z + 0.05, 0.03, 0.05); bevel(q, L, [[c - 0.34, a + 0.12], [c + 0.34, a + 0.12], [c + 0.34, b - 0.12], [c - 0.34, b - 0.12]], z + 0.08, 0.03, 0.05); }
  }
  q.box(L, MID - 0.06, MID + 0.06, 0.24, spring - 0.12, z + 0.05, z + 0.12);
  q.detail(0.04, () => q.ball('metal#b08d4a', [MID + 0.17, 1.3, z + 0.12], 0.045, 8));
  q.box(STONE, MID - r, MID + r, 0.1, 0.27, z, 0.2);
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'palais-windisch-graetz';
  const p = new Part();
  p.on(A, B, (q) => {
    const side = AXES.filter((_, i) => i !== 2);
    const wins: Win[] = side.map((x) => ({ x, w: 1.16, lo: 2.76, hi: 5.06 }));
    q.wall(FIELD, 0, MID - 1.5, 0.2, 6.3, wins.slice(0, 2), 0, 0.2);
    q.wall(FIELD, MID + 1.5, LEN, 0.2, 6.3, wins.slice(2), 0, 0.2);
    const main: Win[] = AXES.map((x, i) => ({ x, w: 1.32, lo: i === 2 ? 6.52 : 7.2, hi: 9.89 }));
    const top: Win[] = AXES.map((x) => ({ x, w: 1.32, lo: 12.41, hi: 15.06 }));
    q.wall(FIELD, 0, LEN, 6.3, 11, main, 0, 0.2);
    q.wall(FIELD, 0, LEN, 11, 16.8, top, 0, 0.2);
    // courses of the ground floor, foot of stone
    joints(q, '#c79a68', 0, LEN, 1.15, 6.1, 0.52, [...wins.map((w) => ({ ...w, w: 1.9, lo: 1.1, hi: 5.76 })), { x: MID, w: 4.5, lo: 0, hi: 6.2 }], 60);
    for (const [a, b] of [[0, MID - 2.29], [MID + 2.29, LEN]]) {
      q.run([[a, 0], [b, 0]], [[0.1, 0.1], [0.1, 0.86], [0.05, 0.95], [0, 0.97]], STONE);
      q.run([[a, 0], [b, 0]], [[0, BELT - 0.06], [0.07, BELT - 0.03], [0.09, BELT + 0.06], [0.26, BELT + 0.14], [0.28, BELT + 0.22], [0.24, BELT + 0.28], [0.16, BELT + 0.3], [0.16, BELT + 0.36], [0, BELT + 0.38]], [CREAM, CREAM, CREAM, CREAM, GREY, GREY, GREY, GREY]);
    }
    wins.forEach((w) => { low(q, w.x); casement(q, w, -0.14); });
    q.pane(main[2], -0.12, WHITE, 2, 0, 0.075, GLASS);
    q.box(WHITE, MID - 0.05, MID + 0.05, 6.52, 9.89, -0.12, -0.05);
    AXES.forEach((x, i) => { upper(q, x, i === 2); crown(q, x, ([0, 1, 2, 1, 0] as const)[i]); badge(q, x); for (const s of [-1, 1]) console_(q, x + s * 0.83, 0.03); });
    PIERS.forEach((x) => { giant(q, x); });
    // architrave and frieze break forward over the pilasters, the slab runs through
    const line: Pt2[] = [[0, 0]];
    for (const x of PIERS) line.push([x - 0.56, 0], [x - 0.56, 0.15], [x + 0.56, 0.15], [x + 0.56, 0]);
    line.push([LEN, 0]);
    q.run(line, [[0.02, HEAD - 0.02], [0.05, HEAD], [0.05, HEAD + 0.13], [0.08, HEAD + 0.15], [0.08, HEAD + 0.28], [0.14, HEAD + 0.36], [0.16, FRIEZE - 0.04], [0, FRIEZE]], CREAM);
    for (const x of PIERS) { q.box(CREAM, x - 0.56, x + 0.56, HEAD - 0.02, 16.62, 0, 0.15); console_(q, x, 0.15); }
    q.run(line, [[0, 16.42], [0.05, 16.45], [0.07, 16.52], [0, 16.53]], CREAM);
    q.run([[0, 0], [LEN, 0]], [[0.02, 16.6], [0.62, 16.6], [0.62, 16.7], [0.66, 16.72], [0.68, 16.78], [0.76, 16.86], [0.82, 16.94], [0.82, 17.0], [0, 17.06]], CREAM);
    for (const x of [0, LEN]) for (const [y0, y1, z] of [[16.6, 16.72, 0.62], [16.72, 16.86, 0.7], [16.86, 17.0, 0.8]]) q.quad(CREAM, [x, y0, x ? z : 0], [x, y0, x ? 0 : z], [x, y1, x ? 0 : z], [x, y1, x ? z : 0]);
    // red gutter and snow guard
    q.run([[0, 0], [LEN, 0]], [[0.78, 16.98], [0.9, 17.0], [0.93, 17.08], [0.88, 17.13], [0.3, 17.16], [-0.05, 17.2]], 'metal#8d4a38');
    q.detail(0.03, () => { for (let x = 0.4; x < LEN; x += 1.2) q.box('metal#4a4744', x - 0.012, x + 0.012, 17.1, 17.5, 0.2, 0.22); for (const y of [17.32, 17.47]) q.box('metal#4a4744', 0.3, LEN - 0.3, y, y + 0.02, 0.2, 0.22); });
    portal(q);
  });
  snug(p, survey, [0, 1, 2, 3, 4], [[1.4, 3.6], [7.2, 9.6], [12.4, 14.7]], { wall: '#e6d3b0', trim: '#e9ddc6', sash: WHITE, tile: 'tile#9a5140', flat: 'seam#8d918c', side: '#d9cdb6' }, 16.4);
  const ry = turn(A, B);
  for (const [s, d, h, n] of [[1.2, 6.2, 1.6, 3], [LEN - 1.4, 6.4, 1.6, 3], [6, 9, 1.4, 2]]) { const [x, z] = spot(A, B, s, -d); stack(p, survey, x, z, h, n, ry); }
  group.add(...meshes(p, data, 'context-1718'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
