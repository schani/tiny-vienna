import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { crest } from '../heroes/edgeKit';
import { roofAt, scrollwork, segHead, smooth, spiral, strip } from '../heroes/palaceKit';
import { leaf, mask, palmette, rosette, vase } from '../heroes/ringOrnament';
import { archivolt, fluted, frame, hooded, joints, spot } from './arkaden/kit';
import { arabesque, dir, escutcheon, headed, skylight, swung, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, bracket, clearStamps, hash, stamp } from './palais-ephrussi/kit';
import { gate, oriel, type Tones } from './palais-sturany/oriel';
import * as survey from './palais-sturany/survey';

/**
 * Palais Sturany, Schottenring 21, Fellner & Helmer, 1874-80.
 * Plan, eaves and roof planes: Vienna's building model; glass roof: orthophoto of 2025 (data.wien.gv.at). Front: the straight view
 * "Schottenring 21" on Wikimedia Commons, in which every axis and height was measured; how far the oriel stands out is judged by its
 * shadow. x runs along the Ring from the west.
 */
const STONE = '#d6cfbe';
const PALE = '#e0d9c9';
const LOW = '#cfc7b5';
const SHADE = '#b3aa97';
const SASH = '#7d6a5c';
const GLASS = '#3a4a56';
const IRON = '#232425';
const LEAD = 'metal#7c8184';
const T: Tones = { stone: STONE, pale: PALE, shade: SHADE, sash: SASH, glass: GLASS, iron: IRON, lead: LEAD };
const [A, B]: Pt2[] = [[-218.77, -1140.32], [-195.67, -1156.32]];
const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
const MID = L / 2;
const AXIS = 3.85;
const XS = [-3, -2, -1, 0, 1, 2, 3].map((k) => MID + k * AXIS);
const SIDES = XS.filter((_, i) => i !== 3);
const LINES = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((k) => MID + k * AXIS);

/** courses of long flat blocks between faceted ones, as they stand in the photograph */
function base(p: Part, wins: Win[]): void {
  const [y0, y1, h] = [1.5, 5.78, 0.39];
  const rows = Math.round((y1 - y0) / h);
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * h + 0.014, y0 + (r + 1) * h - 0.014];
    const holes = [...wins].filter((w) => a < w.hi && b > w.lo).sort((u, v) => u.x - v.x);
    let x = 0.02;
    for (const e of [...holes.map((w) => [w.x - w.w / 2, w.x + w.w / 2]), [L - 0.02, L]]) {
      const run = e[0] - x;
      if (run > 0.2) {
        // pointed cubes and flat stretchers take turns, shifted in every other course
        const n = Math.max(1, Math.round(run / 1.05));
        let at = x;
        for (let i = 0; i < n; i++) {
          const w = run / n;
          const parts = (i + r) % 2 ? [0.36, 0.64] : [0.64, 0.36];
          for (const [k, q] of parts.entries()) {
            const [l, u] = [at + (k ? parts[0] * w : 0) + 0.012, at + (k ? w : parts[0] * w) - 0.012];
            const cube = q < 0.5;
            const t = 0.95 + 0.1 * hash(l, r);
            if (cube) { const c: Pt2 = [(l + u) / 2, (a + b) / 2]; const o: Pt2[] = [[l, a], [u, a], [u, b], [l, b]]; o.forEach((v, j) => { const g = o[(j + 1) % 4]; p.quad(LOW, [...v, 0], [...g, 0], [...g, 0.05], [...v, 0.05], t); p.tri(LOW, [...v, 0.05], [...g, 0.05], [...c, 0.13], t); }); } else bevel(p, LOW, [[l, a], [u, a], [u, b], [l, b]], 0, 0.06, 0.03, t);
          }
          at += w;
        }
      }
      x = e[1];
    }
  }
}

/** ground floor window under a shallow arch, blocks up its sides, grille of the cellar below, head between scrolls above */
function low(p: Part, x: number): void {
  const w: Win = { x, w: 1.24, lo: 2.72, hi: 5.02 };
  p.pane(w, -0.34, SASH, 2, 0, 0.07, GLASS);
  if (hash(x, 2) < 0.6) p.flat('#dcd6c8', x - 0.55, x + 0.55, 2.78, 4.1, -0.325, 0.85);
  segHead(p, LOW, w, 0.2, 0);
  stamp(p, 'low', x, 0, 0, (q) => {
    const arc = (h: number): Pt2[] => Array.from({ length: 13 }, (_, i): Pt2 => { const t = (i / 12) * 2 - 1; return [t * 0.78, h - 0.24 * t * t]; });
    crest(q, PALE, 0, 0, arc(5.02), 0, 0.09, 0.12);
    crest(q, PALE, 0, 0, arc(5.14), 0, 0.15, 0.1);
    for (const s of [-1, 1]) {
      q.box(PALE, Math.min(s * 0.62, s * 0.86), Math.max(s * 0.62, s * 0.86), 2.7, 4.84, 0, 0.09);
      for (const y of [2.72, 3.48, 4.24]) q.box(PALE, Math.min(s * 0.62, s * 0.9), Math.max(s * 0.62, s * 0.9), y, y + 0.36, 0, 0.13);
      bracket(q, PALE, s * 0.74, 2.12, 2.5, 0, 0.2, 0.2);
      // scrolls that carry the balcony
      strip(q, PALE, [...smooth([[s * 0.2, 5.36], [s * 0.45, 5.62], [s * 0.7, 5.6]], 4), ...spiral(s * 0.98, 5.62, 0.24, s > 0 ? 0.5 : 0, s * 1.5, 18)], [...Array(9).fill(0.13), ...Array(19).fill(0).map((_, i) => 0.13 - i * 0.004)], 0.05, 0.3);
      strip(q, PALE, [...smooth([[s * 0.3, 5.3], [s * 0.55, 5.22], [s * 0.76, 5.3]], 4), ...spiral(s * 0.84, 5.18, 0.13, s > 0 ? 0.3 : 0.2, -s * 1.3, 12)], Array(22).fill(0.08), 0.05, 0.2);
      leaf(q, PALE, [s * 0.3, 5.44], [s * 0.86, 5.36], 0.4, 0.08, 0.16, s * 0.12);
      bracket(q, PALE, s * 1.02, 5.3, 5.84, 0, 0.72, 0.24);
    }
    mask(q, PALE, 0, 5.46, 0.16, 0.56);
    palmette(q, PALE, 0, 5.62, 0.24, 0.42, 0.22, 0.07, 5);
    q.run([[-0.92, 0], [0.92, 0]], [[0, 2.46], [0.1, 2.48], [0.2, 2.56], [0.24, 2.62], [0.24, 2.7], [0, 2.73]], PALE);
    // cellar light: grille with scrolls under a keystone
    q.box('#4a4e50', -0.67, 0.67, 0.5, 1.56, 0.04, 0.1);
    for (const s of [-1, 1]) { q.box(PALE, s * 0.75 - 0.08, s * 0.75 + 0.08, 0.42, 1.72, 0, 0.2); }
    q.box(PALE, -0.83, 0.83, 1.56, 1.72, 0, 0.2); q.box(PALE, -0.83, 0.83, 0.4, 0.5, 0, 0.22);
    scrollwork(q, IRON, -0.66, 0.66, 0.52, 1.54, 0.14, 0.42);
    for (const [u, v] of [[0, 1.66], [-0.24, 1.62], [0.24, 1.62]]) q.prism(PALE, [[u - 0.08, 1.52], [u + 0.08, 1.52], [u + 0.12, v + 0.34], [u - 0.12, v + 0.34]], 0, 0.25);
  });
}

/** iron railing of the small balconies, bellied like a basket */
const basket = (p: Part, x: number, half: number, y: number, h: number, d: number): void => stamp(p, `basket${half}${h}${d}`, x, 0, 0, (q) => {
  const side = (r: Part, l: number) => {
    scrollwork(r, IRON, 0.02, l - 0.02, y + 0.08, y + h - 0.06, 0, h * 0.62);
    for (const v of [y + 0.03, y + h - 0.04]) r.box(IRON, 0, l, v, v + 0.035, -0.02, 0.02, true);
  };
  for (const [a, b] of [[[-half, d], [half, d]], [[half, d], [-half, d]], [[half, d], [half, 0]], [[half, 0], [half, d]], [[-half, 0], [-half, d]], [[-half, d], [-half, 0]]] as Array<[Pt2, Pt2]>) q.on(a, b, side);
  for (const s of [-1, 1]) { q.limb(IRON, [s * half, y, d], [s * half, y + h, d], 0.026, 0.026, 6); q.ball(IRON, [s * half, y + h + 0.04, d], 0.045, 7); }
});

/** main floor window: round arch between slender pilasters with hanging flowers, segment hood with vases */
const main = (p: Part, x: number): void => stamp(p, 'main', x, 0, 0, (q) => {
  const c = 9.2;
  archivolt(q, PALE, 0, c, [[0.63, 0.7, 0.05], [0.7, 0.8, 0.09], [0.8, 0.87, 0.13]], 0, 0, Math.PI, 18);
  for (const s of [-1, 1]) {
    for (const [a, b, d] of [[0.63, 0.7, 0.05], [0.7, 0.8, 0.09], [0.8, 0.87, 0.13]]) q.box(PALE, Math.min(s * a, s * b), Math.max(s * a, s * b), 6.2, c, 0, d);
    q.box(PALE, s * 1.08 - 0.15, s * 1.08 + 0.15, 6.9, 10.36, 0, 0.12);
    q.run([[s * 1.08 - 0.15, 0], [s * 1.08 + 0.15, 0]], [[0.18, 6.9], [0.18, 7.1], [0.12, 7.2]], PALE);
    // capital with a drop of flowers
    q.run([[s * 1.08 - 0.15, 0], [s * 1.08 + 0.15, 0]], [[0.12, 9.9], [0.17, 9.95], [0.17, 10.02], [0.12, 10.05]], PALE);
    palmette(q, PALE, s * 1.08, 10.04, 0.12, 0.34, 0.32, 0.08, 5);
    q.detail(0.08, () => { for (let i = 0; i < 9; i++) q.ball(PALE, [s * 1.08 + (i % 2 ? 0.03 : -0.03), 9.78 - i * 0.13, 0.13], [0.09 - i * 0.006, 0.075, 0.06], 6); });
    vase(q, PALE, s * 1.12, 10.76, 0.2, 0.52);
    // broken ends of the entablature
    q.run([[s * 1.12 - 0.26, 0], [s * 1.12 - 0.26, 0.14], [s * 1.12 + 0.26, 0.14], [s * 1.12 + 0.26, 0]], [[0, 10.34], [0.06, 10.4], [0.06, 10.5], [0.18, 10.6], [0.2, 10.72], [0.2, 10.76], [-0.1, 10.8]], PALE);
    q.box(PALE, s * 1.12 - 0.3, s * 1.12 + 0.3, 10.52, 10.78, 0, 0.32, true);
  }
  // segment hood that springs from the ends, shield and scrolls in its field
  const line = Array.from({ length: 17 }, (_, i): Pt2 => { const t = (i / 16) * 2 - 1; return [t * 1.0, 0.62 * Math.sqrt(1 - (t * 0.94) ** 2) - 0.2]; });
  crest(q, PALE, 0, 10.68, line, 0, 0.2, 0.1);
  crest(q, PALE, 0, 10.78, line, 0, 0.36, 0.11);
  escutcheon(q, PALE, 0, 10.38, 0.05, 0.72, 0.86);
  for (const s of [-1, 1]) { leaf(q, PALE, [s * 0.24, 10.1], [s * 0.72, 9.96], 0.42, 0.1, 0.14, s * 0.14); leaf(q, PALE, [s * 0.26, 10.4], [s * 0.7, 10.3], 0.46, 0.06, 0.13, -s * 0.12); q.ball(PALE, [s * 0.46, 10.4, 0.12], [0.14, 0.17, 0.11], 9); q.ball(PALE, [s * 0.4, 10.64, 0.14], [0.085, 0.095, 0.09], 9); }
});

/** second floor window: console brackets, frieze with a head, slab with a lead cap, small railing on a carved sill */
const second = (p: Part, w: Win): void => stamp(p, 'second', w.x, 0, 0, (q) => {
  const o: Win = { ...w, x: 0 };
  frame(q, PALE, o, 0.24, 0.11, 0, false);
  for (const s of [-1, 1]) q.box(PALE, s * 1.0 - 0.1, s * 1.0 + 0.1, 12.5, 15.4, 0, 0.07);
  hooded(q, PALE, 0, 15.12, 1.24, 0.86, { frieze: 0.62, drop: 0.98, out: 0.46 });
  mask(q, PALE, 0, 15.42, 0.05, 0.36);
  q.quad(LEAD, [-1.28, 16.02, 0.48], [1.28, 16.02, 0.48], [1.02, 16.34, 0.02], [-1.02, 16.34, 0.02]);
  for (const s of [-1, 1]) q.tri(LEAD, ...(s < 0 ? [[-1.28, 16.02, 0.02], [-1.28, 16.02, 0.48], [-1.02, 16.34, 0.02]] : [[1.28, 16.02, 0.48], [1.28, 16.02, 0.02], [1.02, 16.34, 0.02]]) as [[number, number, number], [number, number, number], [number, number, number]]);
  q.run([[-1.1, 0], [-1.1, 0.36], [1.1, 0.36], [1.1, 0]], [[0, 12.18], [0.04, 12.2], [0.04, 12.3], [0.1, 12.36], [0.1, 12.44], [0, 12.46]], PALE);
  q.box(PALE, -1.12, 1.12, 12.24, 12.45, 0, 0.4, true);
  for (const s of [-1, 1]) { bracket(q, PALE, s * 0.86, 11.62, 12.24, 0, 0.34, 0.28); q.detail(0.05, () => { for (const e of [-0.08, 0, 0.08]) q.box(PALE, s * 0.86 + e - 0.02, s * 0.86 + e + 0.02, 11.5, 11.66, 0, 0.1); }); }
  palmette(q, PALE, 0, 11.86, 0.02, 0.6, 0.34, 0.09, 7);
  for (const s of [-1, 1]) leaf(q, PALE, [s * 0.2, 11.98], [s * 0.6, 12.1], 0.4, 0.02, 0.08, s * 0.14);
});

/** third floor window under a swung gable */
const third = (p: Part, w: Win): void => stamp(p, 'third', w.x, 0, 0, (q) => {
  frame(q, PALE, { ...w, x: 0 }, 0.22, 0.1, 0, false);
  for (const s of [-1, 1]) {
    q.box(PALE, s * 0.95 - 0.09, s * 0.95 + 0.09, 17.62, 20.6, 0, 0.06);
    q.box(PALE, s * 0.95 - 0.13, s * 0.95 + 0.13, 20.5, 20.92, 0, 0.18);
    rosette(q, PALE, s * 0.95, 20.7, 0.18, 0.13);
    q.detail(0.08, () => { for (let i = 0; i < 7; i++) q.ball(PALE, [s * 0.95, 19.9 - i * 0.12, 0.08], [0.08 - i * 0.006, 0.065, 0.05], 6); });
  }
  q.box(PALE, -0.55, 0.55, 20.32, 20.48, 0, 0.05);
  swung(q, PALE, 0, 20.9, 1.2, 0.72, 0.36);
});

/** small eight-sided window in the frieze */
function eight(p: Part, x: number): void {
  const [w, h, c] = [0.42, 0.32, 23.24];
  const ring = (a: number, b: number): Pt2[] => { const k = 0.13; return [[-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k]]; };
  const [i, o] = [ring(w, h), ring(w + 0.16, h + 0.16)];
  const m = hash(x, 4) < 0.4 ? 'warm#3a4a56' : 'glass#3a4a56';
  p.flat(m, x - w, x + w, c - h, c + h, 0.052);
  for (let k = 0; k < 8; k++) {
    const n = (k + 1) % 8;
    const v = ([a, b]: Pt2, z: number): [number, number, number] => [x + a, c + b, z];
    p.quad(PALE, v(i[k], 0.1), v(o[k], 0.1), v(o[n], 0.1), v(i[n], 0.1));
    p.quad(PALE, v(o[k], 0.1), v(o[k], 0), v(o[n], 0), v(o[n], 0.1), 0.92);
    p.quad(PALE, v(i[n], 0.1), v(i[n], 0.05), v(i[k], 0.05), v(i[k], 0.1), 0.8);
  }
  for (const [s, t] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) p.box(PALE, x + s * w - (s > 0 ? 0.1 : 0), x + s * w + (s > 0 ? 0 : 0.1), c + t * h - (t > 0 ? 0.1 : 0), c + t * h + (t > 0 ? 0 : 0.1), 0, 0.09);
  p.box(SASH, x - 0.03, x + 0.03, c - h, c + h, 0.05, 0.08);
}

function front(p: Part): void {
  p.box(LOW, 0, MID - 1.7, 0.0, 0.46, -0.1, 0.14);
  p.box(LOW, MID + 1.7, L, 0.0, 0.46, -0.1, 0.14);
  // ground floor
  const g = new Part();
  const door = gate(g, T);
  p.add(g, MID, 0, 0);
  const lows: Win[] = SIDES.map((x) => ({ x, w: 1.24, lo: 2.72, hi: 5.02 }));
  p.wall(LOW, 0, L, 0.1, 5.95, [...lows, { ...door, x: MID }], 0, 0.62);
  p.run([[0, 0], [MID - 1.7, 0]], [[0.08, 0.4], [0.08, 1.34], [0.03, 1.42], [0, 1.44]], LOW);
  p.run([[MID + 1.7, 0], [L, 0]], [[0.08, 0.4], [0.08, 1.34], [0.03, 1.42], [0, 1.44]], LOW);
  base(p, [...lows.map((w) => ({ ...w, w: w.w + 0.58, lo: 2.4, hi: 5.4 })), { x: MID, w: 4.7, lo: 0, hi: 6 }, ...lows.map((w) => ({ x: w.x, w: 1.78, lo: 0, hi: 2.2 }))]);
  p.box(LOW, MID - 2.35, MID + 2.35, 4.9, 5.9, 0, 0.06);
  SIDES.forEach((x) => low(p, x));
  // smooth band between two string courses
  p.wall(STONE, 0, L, 5.9, 7.1, SIDES.map((x) => ({ x, w: 1.26, lo: 6.2, hi: 9.9 })), 0, 0.3);
  p.run([[0, 0], [L, 0]], [[0, 5.78], [0.08, 5.8], [0.14, 5.9], [0.14, 6.0], [0, 6.04]], PALE);
  const mains: Win[] = SIDES.map((x) => ({ x, w: 1.26, lo: 6.2, hi: 9.83, arch: true }));
  p.wall(STONE, 0, L, 7.1, 11.7, mains, 0, 0.3);
  for (const [a, b] of [0, ...SIDES.flatMap((x) => [x - 0.88, x + 0.88]), L].reduce<Pt2[]>((r, _, i, o) => (i % 2 ? r : [...r, [o[i], o[i + 1]]]), [])) p.run([[a, 0], [b, 0]], [[0, 6.86], [0.07, 6.9], [0.1, 7.0], [0.1, 7.08], [0, 7.12]], PALE);
  for (const w of mains) {
    p.pane(w, -0.28, SASH, 1, 0, 0.065, GLASS);
    p.box(SASH, w.x - 0.63, w.x + 0.63, 8.34, 8.46, -0.28, -0.16);
    if (hash(w.x, 7) < 0.6) for (const s of [-1, 1]) p.flat('#e6e1d4', Math.min(w.x + s * 0.55, w.x + s * 0.3), Math.max(w.x + s * 0.55, w.x + s * 0.3), 6.3, 9.0, -0.265, 0.86);
    main(p, w.x);
    p.box(PALE, w.x - 1.36, w.x + 1.36, 5.96, 6.14, 0, 0.74, true);
    p.run([[w.x - 1.36, 0], [w.x - 1.36, 0.74], [w.x + 1.36, 0.74], [w.x + 1.36, 0]], [[0, 5.92], [0.04, 5.96], [0.04, 6.02], [0.1, 6.08], [0.1, 6.16], [-0.1, 6.17]], PALE);
    basket(p, w.x, 1.34, 6.16, 0.74, 0.72);
  }
  // second floor
  const twos: Win[] = SIDES.map((x) => ({ x, w: 1.26, lo: 12.5, hi: 14.86 }));
  p.wall(STONE, 0, L, 11.7, 17.0, twos, 0, 0.3);
  for (const w of twos) {
    p.pane(w, -0.28, SASH, 2, 0, 0.065, GLASS);
    second(p, w);
    basket(p, w.x, 1.1, 12.46, 0.3, 0.4);
  }
  joints(p, SHADE, 0, L, 7.3, 16.8, 1.58, [{ x: MID, w: 4.9, lo: 0, hi: 20 }, ...SIDES.map((x) => ({ x, w: 2.5, lo: 6.8, hi: 11.4 })), ...SIDES.map((x) => ({ x, w: 2.5, lo: 11.5, hi: 16.4 }))], 0);
  const o = new Part();
  oriel(o, T);
  p.add(o, MID, 0, 0);
  // belt of tendrils with shields under the pilasters
  p.wall(PALE, 0, L, 16.95, 17.62, [], 0.04, 0);
  p.run([[0, 0], [L, 0]], [[0.04, 17.3], [0.1, 17.34], [0.16, 17.46], [0.24, 17.5], [0.24, 17.58], [0.04, 17.64]], PALE);
  p.run([[0, 0], [L, 0]], [[0, 16.88], [0.08, 16.9], [0.08, 16.97], [0.04, 17.0]], PALE);
  const cuts = [0, ...LINES, L];
  cuts.slice(0, -1).forEach((a, i) => { const [u, v] = [a + (i ? 0.5 : 0.1), cuts[i + 1] - (i + 2 < cuts.length ? 0.5 : 0.1)]; if (Math.abs((u + v) / 2 - MID) < 1) return; arabesque(p, PALE, (u + v) / 2, 17.14, 0.04, v - u, 0.24, 0.04); });
  for (const x of LINES) stamp(p, 'belt shield', x, 16.92, 0, (q) => { q.box(PALE, -0.28, 0.28, -0.4, 0.6, 0, 0.12); escutcheon(q, PALE, 0, 0.02, 0.1, 0.92, 1.24); q.box(PALE, -0.42, 0.42, 0.58, 0.7, 0, 0.32); });
  // third floor with a fluted order between the windows
  const threes: Win[] = XS.map((x) => ({ x, w: 1.25, lo: 17.68, hi: 20.06 }));
  p.wall(STONE, 0, L, 17.6, 22.3, threes, 0, 0.3);
  for (const w of threes) {
    p.pane(w, -0.28, SASH, 2, 0, 0.065, GLASS);
    if (hash(w.x, 17) < 0.7) p.flat('#e8e4da', w.x - 0.56, w.x + 0.56, 18.75 + hash(w.x, 3) * 0.5, 19.98, -0.265, 0.88);
    third(p, w);
  }
  for (const x of [0.32, ...LINES, L - 0.32]) { p.box(PALE, x - 0.36, x + 0.36, 17.6, 17.86, 0, 0.2); fluted(p, PALE, x, 0.58, 17.86, 22.22, 0.13, 0.62); }
  // architrave, frieze of heads, shields and small windows
  p.run([[0, 0], [L, 0]], [[0, 22.2], [0.2, 22.22], [0.2, 22.34], [0.26, 22.36], [0.26, 22.46], [0.4, 22.56], [0.4, 22.62], [0.04, 22.68]], PALE);
  p.wall(STONE, 0, L, 22.6, 24.1, [], 0.04, 0);
  for (const x of XS) {
    eight(p, x);
    for (const s of [-1, 1]) if (x + s * 0.86 > 0.2 && x + s * 0.86 < L - 0.2) headed(p, PALE, x + s * 0.86, 22.7, 24.06, 0.56, 0.42, s > 0);
  }
  for (const x of [0.32, ...LINES, L - 0.32]) headed(p, PALE, x, 22.7, 24.06, 0.56, 0.42, true);
  for (const x of XS) for (const s of [-1, 1]) if (x + s * 1.39 > 0.6 && x + s * 1.39 < L - 0.6) stamp(p, 'frieze shield', x + s * 1.39, 23.34, 0.05, (q) => { q.box(PALE, -0.24, 0.24, -0.52, 0.52, 0, 0.03); escutcheon(q, PALE, 0, 0, 0.03, 0.6, 1.0); });
  // cornice on blocks, smooth gutter wall with palmettes standing on it
  p.run([[0, 0], [L, 0]], [[0.04, 24.0], [0.5, 24.04], [0.5, 24.14], [0.42, 24.2]], PALE);
  p.box(PALE, 0, L, 24.12, 24.8, 0, 0.34);
  p.dentils(PALE, 0, L, 24.26, 24.68, 0.3, 0.72, 0.556, 0.24);
  p.box(PALE, 0, L, 24.68, 24.82, 0, 0.8, true);
  p.run([[0, 0], [0, 0.8], [L, 0.8], [L, 0]], [[0, 24.7], [0.03, 24.74], [0.03, 24.9], [0.1, 24.96], [0.2, 25.14], [0.2, 25.22], [-0.05, 25.26]], PALE);
  p.box(PALE, 0, L, 25.2, 25.64, 0.3, 0.72, true);
  p.run([[0, 0.72], [L, 0.72]], [[0, 25.54], [0.05, 25.58], [0.05, 25.66], [-0.4, 25.68]], PALE);
  p.quad('metal#8d9396', [0, 25.62, 0.4], [L, 25.62, 0.4], [L, 25.3, -0.6], [0, 25.3, -0.6]);
  for (const x of LINES) stamp(p, 'antefix', x, 25.66, 0.5, (q) => { q.box(PALE, -0.2, 0.2, 0, 0.1, -0.12, 0.14, true); palmette(q, PALE, 0, 0.06, 0.02, 0.62, 0.72, 0.1, 9); const b = new Part(); palmette(b, PALE, 0, 0.06, 0.02, 0.62, 0.72, 0.04, 9); q.add(b, 0, 0, 0, Math.PI); });
  for (const x of XS) for (const s of [-1, 1]) stamp(p, 'spout', x + s * 0.66, 25.4, 0.72, (q) => { mask(q, PALE, 0, 0.03, 0.02, 0.3); for (const e of [-1, 1]) leaf(q, PALE, [e * 0.08, 0], [e * 0.34, -0.08], 0.4, 0.01, 0.07, e * 0.1, true); });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(A, B, front);
  snug(p, survey, [4, 5, 6, 7, 8], [[1.4, 3.6], [6.2, 9.2], [12.2, 14.6], [17.6, 20.0], [22.4, 23.8]], { wall: '#d5cfc2', trim: '#e0dacd', sash: '#7d6a5c', tile: 'seam#9ea5a6', flat: '#a8a195', side: '#cfc9bc' }, 25.3);
  // glass between broad sheets on the street side, vents that stand open
  const u = dir(A, B);
  for (const [a, b, n] of [[2.2, 8.4, 4], [9.6, 18.5, 6], [19.7, 25.9, 4]]) for (let i = 0; i < n; i++) for (const [d, h] of [[2.3, 1.7], [4.25, 1.9]]) skylight(p, survey, spot(A, B, a + ((i + 0.5) * (b - a)) / n, -d), u, (b - a) / n - 0.12, h, hash(i, a + d) < 0.4);
  // the long row of clay pots behind the ridge
  const [e, f] = [spot(A, B, 0.5, -7.75), spot(A, B, L - 0.5, -7.75)];
  p.on(e, f, (q, l) => {
    q.box('#a49c8f', 0, l, 29.4, 31.2, -0.34, 0.02, true);
    const n = Math.round(l / 0.52);
    for (let i = 0; i < n; i++) stamp(q, 'pot', ((i + 0.5) * l) / n, 31.2, -0.16, (s) => { s.box('#3d3835', -0.13, 0.13, 0, 0.12, -0.13, 0.13, true); s.lathe('#4a413c', [[0.12, 0.12], [0.1, 0.22], [0.13, 0.42], [0.16, 0.5], [0.12, 0.56], [0.15, 0.62], [0.1, 0.66], [0, 0.56]], 0, 0, 9); });
  });
  void roofAt; void turn;
  const group = new THREE.Group();
  group.name = 'palais-sturany';
  group.add(...meshes(p, data, 'context-2379'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
