import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { bend } from '../../heroes/eastKit';
import { festoon, leaf, mask, palmette } from '../../heroes/ringOrnament';
import { spiral, strip } from '../../heroes/palaceKit';
import { archivolt } from '../arkaden/kit';
import { blocks, bracket, hash, stamp } from '../palais-ephrussi/kit';
import { cornice, IRON, ledge, PLINTH, SASH, SHADE, SHOP, TRIM, wedges, WALL, ZINC } from './parts';

/**
 * Round corner of the Marc-Aurel-Hof: flower shop, two banded storeys, three axes between half columns with the niche of
 * Marcus Aurelius in the middle, attic, shingle dome and open lantern. Circle, dome and lantern heights from the survey and
 * the laser scan of the city, everything else measured in "Wien 01 Sterngasse 04 a" and seen close in "Marc Aurel-Nischenfigur".
 */
export const T: Pt2 = [229.92, -651.91];
export const R = 4.098;
/** middle of the corner, and half of its opening */
export const FACE = (-84.4 * Math.PI) / 180;
const HALF = (84.4 * Math.PI) / 180;
const ARC = R * HALF;
const SIDE = 3.14;
const PIERS = [-4.74, -1.68, 1.68, 4.74];

/** two windows with a pilaster between them, framed as one */
function pair(q: Part, x: number, lo: number, hi: number, w: number, gap: number, key: string): Win[] {
  const wins = [-1, 1].map((s): Win => ({ x: x + s * (w + gap) / 2, w, lo, hi }));
  for (const o of wins) q.pane(o, -0.2, SASH, 1, 0, 0.07);
  stamp(q, `pair${key}`, x, 0, 0, (c) => {
    const e = w + gap / 2;
    for (const s of [-1, 0, 1]) {
      const u = s * (e + 0.13); const b = s ? 0.12 : gap / 2 - 0.02;
      c.box(TRIM, u - b, u + b, lo, hi, 0, 0.07); c.box(TRIM, u - b - 0.03, u + b + 0.03, lo, lo + 0.22, 0, 0.1);
      c.box(TRIM, u - b - 0.03, u + b + 0.03, hi - 0.16, hi, 0, 0.11); c.box(TRIM, u - b - 0.015, u + b + 0.015, hi - 0.24, hi - 0.2, 0, 0.09);
      c.detail(0.05, () => { for (const v of [-1, 1]) c.box(TRIM, u + v * b * 0.55 - 0.01, u + v * b * 0.55 + 0.01, lo + 0.4, hi - 0.42, 0.07, 0.085); });
    }
    c.box(TRIM, -e - 0.27, e + 0.27, hi, hi + 0.14, 0, 0.1); c.box(TRIM, -e - 0.32, e + 0.32, hi + 0.14, hi + 0.2, 0, 0.15);
    c.box(TRIM, -e - 0.3, e + 0.3, lo - 0.14, lo, -0.18, 0.13);
  });
  return wins;
}

/** half balcony with bellied iron basket on a console with leaves, full of ivy */
function basket(q: Part, x: number, seed: number): void {
  const [a, b] = [0.98, 0.72];
  const at = (i: number, n: number, k = 0): Pt2 => { const t = Math.PI - (i * Math.PI) / n; return [x + Math.cos(t) * (a + k), Math.sin(t) * (b + k) + 0.02]; };
  const n = 12;
  const rim = Array.from({ length: n + 1 }, (_, i) => at(i, n));
  // moulded slab: rim, lid and a bowl that draws in towards the console
  q.run(rim, [[-0.3, 17.0], [-0.14, 17.05], [-0.06, 17.16], [0, 17.2], [0, 17.32], [-0.06, 17.34]], TRIM);
  for (let i = 0; i < n; i++) {
    const [c, d, e, f] = [at(i, n), at(i + 1, n), at(i, n, -0.3), at(i + 1, n, -0.3)];
    q.tri(TRIM, [x, 17.33, 0], [c[0], 17.33, c[1]], [d[0], 17.33, d[1]]);
    q.quad(TRIM, [x + (e[0] - x) * 0.3, 16.72, e[1] * 0.3], [x + (f[0] - x) * 0.3, 16.72, f[1] * 0.3], [f[0], 17.0, f[1]], [e[0], 17.0, e[1]], 0.85);
  }
  bracket(q, TRIM, x, 16.3, 17.02, 0, 0.42, 0.3);
  q.detail(0.05, () => {
    for (const s of [-1, 1]) { leaf(q, TRIM, [x + s * 0.12, 16.9], [x + s * 0.62, 16.62], 0.2, 0.06, 0.08, s * 0.06); bracket(q, TRIM, x + s * 0.82, 16.62, 17.05, 0, 0.2, 0.12); }
    festoon(q, TRIM, x - 0.3, x + 0.3, 16.42, 0.08, 0.3, 0.05); leaf(q, TRIM, [x, 16.3], [x, 15.6], 0.16, 0.06, 0.07);
  });
  const m = 20;
  const bow = (i: number, y: number): V3 => { const t = (y - 17.36) / 0.86; const [u, v] = at(i, m, -0.06 + 0.16 * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (1 - t * 0.4)); return [u, y, Math.max(0.03, v)]; };
  for (let i = 0; i <= m; i++) q.curve(() => { const ys = [17.36, 17.55, 17.75, 17.98, 18.22]; for (let k = 0; k + 1 < ys.length; k++) q.limb(IRON, bow(i, ys[k]), bow(i, ys[k + 1]), 0.012, 0.012, 4); });
  for (let i = 0; i < m; i++) { q.limb(IRON, bow(i, 18.22), bow(i + 1, 18.22), 0.026, 0.026, 5); q.limb(IRON, bow(i, 17.42), bow(i + 1, 17.42), 0.016, 0.016, 4); }
  // wrought scrolls between the bars
  q.detail(0.03, () => { for (let i = 1; i < m; i += 2) for (let k = 0; k < 7; k++) { const p = (j: number): V3 => { const t = j * 0.9; const r = 0.13 - j * 0.014; const c = bow(i, 17.8 + Math.sin(t) * r); const d = bow(Math.min(m, i + 1), 17.8); const f = 0.5 + Math.cos(t) * r * 5; return [c[0] + (d[0] - c[0]) * f, c[1], c[2] + (d[2] - c[2]) * f + 0.015]; }; q.limb(IRON, p(k), p(k + 1), 0.009, 0.009, 4); } });
  // ivy: small tufts thick on the rail, thinner below
  for (let i = 0; i < 120; i++) { const t = Math.min(m, Math.floor(hash(i, seed) * (m + 1))); const c = bow(t, 17.5 + Math.sqrt(hash(i, seed + 1)) * 0.86); q.ball(['#48602f', '#5b7638', '#3d5229', '#6b8440'][i % 4], [c[0] + (hash(i, seed + 2) - 0.5) * 0.14, c[1], c[2] + (hash(i, seed + 3) - 0.35) * 0.14], [0.05 + hash(i, seed + 7) * 0.05, 0.04 + hash(i, seed + 5) * 0.03, 0.05], 4); }
}

/** niche with shell of plain plaster, side pieces, broken scroll gable with mask, and the bowl on which the figure stands */
function niche(q: Part): void {
  const [r, y0, y1] = [0.6, 14.32, 16.28];
  const n = 12;
  const m = '#efece4';
  const at = (i: number): Pt2 => { const a = Math.PI - (i * Math.PI) / n; return [Math.cos(a) * r, -Math.sin(a) * r * 0.9]; };
  q.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [at(i), at(i + 1)];
      const light = 0.72 + 0.2 * Math.abs(i / n - 0.5);
      q.quad(m, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], light);
      // quarter dome
      for (let k = 0; k < 6; k++) {
        const [c, d] = [k, k + 1].map((j) => (j * Math.PI) / 12);
        const v = (p: Pt2, t: number): V3 => [p[0] * Math.cos(t), y1 + Math.sin(t) * r, p[1] * Math.cos(t)];
        q.quad(m, v(a, c), v(b, c), v(b, d), v(a, d), light);
      }
      q.tri(m, [0, y0, 0], [b[0], y0, b[1]], [a[0], y0, a[1]]);
    }
  });
  archivolt(q, TRIM, 0, y1, [[r, r + 0.09, 0.06], [r + 0.09, r + 0.15, 0.1]]);
  for (const s of [-1, 1]) {
    q.box(TRIM, s * (r + 0.075) - 0.075, s * (r + 0.075) + 0.075, y0, y1, 0, 0.07);
    // side piece: block with scroll below, panelled strip with capital, console head, eared ledge
    q.box(TRIM, s * 0.98 - 0.23, s * 0.98 + 0.23, 13.72, 14.3, 0, 0.16); q.box(TRIM, s * 0.98 - 0.27, s * 0.98 + 0.27, 14.3, 14.38, 0, 0.22);
    q.box(TRIM, s * 0.98 - 0.17, s * 0.98 + 0.17, 14.38, 16.3, 0, 0.11);
    q.box(TRIM, s * 0.98 - 0.2, s * 0.98 + 0.2, 14.98, 15.16, 0, 0.14); q.box(TRIM, s * 0.98 - 0.21, s * 0.98 + 0.21, 16.3, 16.38, 0, 0.17);
    q.box(TRIM, s * 0.98 - 0.17, s * 0.98 + 0.17, 16.38, 16.95, 0, 0.1); bracket(q, TRIM, s * 0.98, 16.42, 16.95, 0.08, 0.2, 0.2);
    q.detail(0.05, () => {
      leaf(q, TRIM, [s * 0.98, 16.4], [s * 0.98, 16.02], 0.24, 0.11, 0.08); leaf(q, TRIM, [s * 0.86, 14.24], [s * 1.12, 13.82], 0.2, 0.16, 0.07, s * 0.06); leaf(q, TRIM, [s * 1.1, 14.24], [s * 0.86, 13.8], 0.14, 0.17, 0.06, s * -0.05);
      for (const [a, b] of [[15.26, 15.95], [14.48, 14.9]]) { for (const v of [-0.1, 0.1]) q.box(TRIM, s * 0.98 + v - 0.012, s * 0.98 + v + 0.012, a, b, 0.11, 0.13); for (const v of [a, b]) q.box(TRIM, s * 0.98 - 0.11, s * 0.98 + 0.11, v - 0.012, v + 0.012, 0.11, 0.13); }
      festoon(q, TRIM, Math.min(s * 0.2, s * 0.74), Math.max(s * 0.2, s * 0.74), 14.12, 0.1, 0.2, 0.05);
    });
    const [e0, e1] = s < 0 ? [-1.3, -0.68] : [0.68, 1.3];
    q.run([[e0, 0], [e1, 0]], [[0.04, 16.95], [0.18, 17.0], [0.24, 17.06], [0.34, 17.12], [0.34, 17.2], [0.04, 17.24]], TRIM);
    q.box(TRIM, e0, e1, 16.95, 17.2, 0, 0.32);
    // rising arm of the gable, curled in at its end
    const [t0, t1] = s < 0 ? [Math.PI * 0.5, Math.PI] : [0, Math.PI * 0.5];
    q.arc(TRIM, s * 0.5, 17.22, 0.52, 0.66, 0, 0.22, t0, t1, 10); q.arc(TRIM, s * 0.5, 17.22, 0.66, 0.74, 0, 0.3, t0, t1, 10);
    const curl = spiral(s * 0.5, 17.62, 0.24, 0.25, s * 1.35); strip(q, TRIM, curl, curl.map((_, k) => 0.13 - (0.06 * k) / curl.length), 0.08, 0.18);
  }
  // mask with shell behind and leaves at its cheeks
  palmette(q, TRIM, 0, 17.3, 0.04, 0.95, 0.62, 0.1, 9);
  mask(q, TRIM, 0, 17.28, 0.14, 0.42, true);
  q.detail(0.05, () => { for (const s of [-1, 1]) { leaf(q, TRIM, [s * 0.16, 17.2], [s * 0.62, 17.02], 0.2, 0.1, 0.1, s * 0.07); leaf(q, TRIM, [s * 0.18, 17.34], [s * 0.6, 17.44], 0.18, 0.08, 0.09, -s * 0.08); leaf(q, TRIM, [s * 0.08, 17.08], [s * 0.2, 16.74], 0.12, 0.1, 0.07); } });
  // bowl under the feet
  q.lathe(TRIM, [[0.08, 13.62], [0.2, 13.72], [0.5, 13.98], [0.64, 14.12], [0.72, 14.16], [0.74, 14.3], [0, 14.33]], 0, 0.02, 20);
}

export function corner(p: Part): void {
  const round = (r: number, a: number, draw: (q: Part) => void, step = 0.42): void => { const q = new Part(); draw(q); bend(p, q, T[0], T[1], r, a, step); };
  round(R, FACE, (q) => {
    // flower shop: white smooth wall, blue-grey blind in the upper half of the panes, grey foot
    const shops = [-3.24, 0, 3.24].map((x): Win => ({ x, w: x ? 1.8 : 2.05, lo: 0.38, hi: 4.88 }));
    q.wall('#efeee9', -ARC, ARC, -0.3, 5.0, shops, 0, 0.36);
    for (const o of shops) {
      q.pane({ ...o, hi: 2.86 }, -0.28, SHOP, o.x ? 2 : 1, 1, 0.09, '#46545a'); q.box(SHOP, o.x - o.w / 2, o.x + o.w / 2, 2.82, 2.98, -0.32, -0.2);
      q.pane({ ...o, lo: 2.98 }, -0.28, SHOP, 1, 1, 0.09, '#46545a'); q.box('#8a989d', o.x - o.w / 2 + 0.09, o.x + o.w / 2 - 0.09, 3.0, 4.8, -0.285, -0.25);
      q.detail(0.04, () => { for (let y = 3.1; y < 4.8; y += 0.12) q.box('#7d8b90', o.x - o.w / 2 + 0.09, o.x + o.w / 2 - 0.09, y, y + 0.012, -0.25, -0.246); });
      q.box(SHOP, o.x - o.w / 2, o.x + o.w / 2, 0.2, 0.4, -0.34, -0.1);
      for (const s of [-1, 1]) for (let y = 1.5; y < 4.8; y += 0.42) q.box('#e4e2dc', o.x + s * (o.w / 2 + 0.1) - 0.1, o.x + s * (o.w / 2 + 0.1) + 0.1, y, y + 0.36, 0, 0.035);
    }
    for (const [a, b] of [[-ARC, -4.14], [-2.34, -1.03], [1.03, 2.34], [4.14, ARC]]) { q.box(PLINTH, a, b, -0.3, 1.38, 0, 0.05); q.box(PLINTH, a, b, 1.38, 1.44, 0, 0.03); }
    // board of the shop, the two street names, planters with climbing green
    q.box('#d9d7ce', -2.1, -1.24, 2.02, 4.12, 0, 0.09); q.text('#4a4a46', 'BLUMEN', -1.67, 3.7, 0.15, 0.09, 0.012); q.text('#4a4a46', 'WERK.', -1.74, 3.42, 0.15, 0.09, 0.012);
    q.detail(0.03, () => { for (let i = 0; i < 6; i++) q.limb('#3c3c38', [-1.95 + i * 0.09, 2.12, 0.095], [-1.62 + i * 0.05 + (i % 2 ? 0.2 : -0.12), 2.75 + (i % 3) * 0.13, 0.095], 0.016, 0.004, 4); });
    q.box('#20294a', -2.12, -1.22, 4.28, 4.56, 0, 0.03); q.text('#eceae0', '1., MARC-AUREL-', -1.67, 4.44, 0.072, 0.03, 0.006); q.text('#eceae0', 'STRASSE', -1.67, 4.32, 0.072, 0.03, 0.006);
    q.box('#20294a', 1.2, 2.18, 4.0, 4.24, 0, 0.03); q.text('#eceae0', '1., STERNGASSE', 1.69, 4.08, 0.076, 0.03, 0.006);
    for (const s of [-1, 1]) { q.box('#6d7275', s * 1.28 - 0.21, s * 1.28 + 0.21, 0.2, 1.36, 0.1, 0.5); for (let i = 0; i < 150; i++) q.ball(['#5d7a35', '#6f8d3f', '#4c672c', '#7f9a4a'][i % 4], [s * 1.28 + (hash(i, 11 + s) - 0.5) * (0.42 - (i / 150) * 0.12), 1.34 + (i / 150) * 1.72, 0.27 + (hash(i, 15) - 0.5) * 0.26], [0.05 + hash(i, 19) * 0.04, 0.045, 0.05], 4); }

    // two banded storeys, paired windows between rusticated piers
    const holes: Win[] = [];
    const first = [-SIDE, 0, SIDE].flatMap((x) => pair(q, x, 6.52, 8.72, 0.64, 0.42, 'a'));
    const second = [-SIDE, 0, SIDE].flatMap((x) => pair(q, x, 10.75, 12.42, 0.7, 0.36, 'b'));
    q.wall(WALL, -ARC, ARC, 5.0, 10.5, first, 0, 0.24); q.wall(WALL, -ARC, ARC, 10.5, 13.8, second, 0, 0.24);
    for (const x of [-SIDE, 0, SIDE]) holes.push({ x, w: 2.24, lo: 6.35, hi: 8.95 });
    for (const x of PIERS) holes.push({ x, w: 0.96, lo: 4.9, hi: 9.3 });
    blocks(q, WALL, -ARC, ARC, 5.02, 9.22, 0.42, 0, 0.05, { wins: holes, len: 40 });
    for (const x of [-SIDE, 0, SIDE]) wedges(q, x, 12.68, 13.5, 1.75, 7);
    for (const x of PIERS) {
      const [a, b] = [x - 0.48, x + 0.48];
      q.box(WALL, a, b, 5.0, 9.3, 0, 0.17); blocks(q, WALL, a, b, 5.02, 9.22, 0.42, 0.17, 0.06, { len: 40 });
      q.box(WALL, a, b, 9.3, 10.2, 0, 0.14);
      q.box(WALL, a - 0.02, b + 0.02, 10.6, 13.62, 0, 0.24); blocks(q, WALL, a - 0.02, b + 0.02, 10.62, 13.56, 0.42, 0.24, 0.06, { len: 40 });
      q.box(TRIM, a - 0.06, b + 0.06, 13.62, 13.72, 0, 0.34); q.box(TRIM, a - 0.02, b + 0.02, 13.72, 13.86, 0, 0.36);
    }
    ledge(q, -ARC, ARC, 0.56);

    // third and fourth floor behind half columns
    const doors = [-SIDE, SIDE].map((x): Win => ({ x, w: 0.98, lo: 17.4, hi: 20.12, arch: true }));
    const mid: Win = { x: 0, w: 1.26, lo: 18.1, hi: 20.32, arch: true };
    const twins = [-SIDE, SIDE].flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * 0.44, w: 0.58, lo: 14.2, hi: 16.34, arch: true })));
    q.wall(WALL, -ARC, ARC, 13.8, 17.0, [...twins, { x: 0, w: 1.2, lo: 14.32, hi: 16.88, arch: true }], 0, 0.24);
    q.wall(WALL, -ARC, ARC, 17.0, 22.0, [...doors, mid], 0, 0.26);
    for (const o of [...doors, mid]) {
      const [r, y] = [o.w / 2, o.hi - o.w / 2];
      q.pane({ x: o.x, w: o.w, lo: o.lo, hi: y - 0.04 }, -0.2, SASH, 2, 1, 0.075); q.pane({ ...o, lo: y - 0.04 }, -0.2, SASH, 1, 1, 0.075); q.box(SASH, o.x - r, o.x + r, y - 0.08, y + 0.03, -0.22, -0.13);
      archivolt(q, TRIM, o.x, y, [[r + 0.04, r + 0.2, 0.05], [r + 0.2, r + 0.27, 0.09]]);
      for (const s of [-1, 1]) { const [a, b] = s < 0 ? [o.x - 1.12, o.x - r] : [o.x + r, o.x + 1.12]; q.box(TRIM, a, b, y - 0.16, y - 0.03, 0, 0.09); q.box(TRIM, a, b, y - 0.03, y + 0.03, 0, 0.14); q.box(TRIM, o.x + s * (r + 0.12) - 0.08, o.x + s * (r + 0.12) + 0.08, o.lo, y - 0.16, 0, 0.05); }
      q.detail(0.05, () => { q.prism(TRIM, [[o.x - 0.11, o.hi + 0.02], [o.x + 0.11, o.hi + 0.02], [o.x + 0.17, o.hi + 0.52], [o.x - 0.17, o.hi + 0.52]], 0, 0.17); q.box(TRIM, o.x - 0.2, o.x + 0.2, o.hi + 0.52, o.hi + 0.58, 0, 0.2); for (const s of [-1, 1]) { leaf(q, TRIM, [o.x + s * 0.14, o.hi + 0.46], [o.x + s * 0.68, o.hi + 0.02], 0.17, 0.05, 0.08, s * 0.1); leaf(q, TRIM, [o.x + s * 0.14, o.hi + 0.3], [o.x + s * 0.44, o.hi + 0.1], 0.12, 0.06, 0.07, s * 0.05); } });
    }
    q.box(TRIM, -0.86, 0.86, 17.96, 18.1, -0.2, 0.14);
    for (const o of twins) { q.pane(o, -0.2, SASH, 1, 0, 0.07); archivolt(q, TRIM, o.x, o.hi - o.w / 2, [[o.w / 2, o.w / 2 + 0.09, 0.06]]); for (const s of [-1, 1]) q.box(TRIM, o.x + s * (o.w / 2 + 0.045) - 0.045, o.x + s * (o.w / 2 + 0.045) + 0.045, o.lo, o.hi - o.w / 2, 0, 0.06); }
    for (const x of [-SIDE, SIDE]) {
      q.box(TRIM, x - 1.06, x + 1.06, 14.08, 14.2, -0.2, 0.16); q.box(TRIM, x - 1.1, x + 1.1, 13.62, 13.72, 0, 0.12);
      q.detail(0.04, () => { for (const s of [-1, 1]) for (let i = 0; i < 3; i++) q.arc(TRIM, x + s * 0.44 + (i - 1) * 0.2, 13.9, 0.09, 0.135, 0, 0.05, 0, Math.PI * 2, 12); });
      basket(q, x, x > 0 ? 5 : 2);
    }
    niche(q);
    for (const x of PIERS) {
      q.lathe(TRIM, [[0.46, 13.86], [0.46, 13.96], [0.43, 14.02], [0.4, 14.08], [0.39, 14.14], [0.385, 16], [0.36, 21.0], [0.4, 21.04], [0.4, 21.12], [0.42, 21.2]], x, 0.03, 20);
    }
    // heavy smooth belt that the columns carry
    q.run([[-ARC, 0], [ARC, 0]], [[0, 21.16], [0.4, 21.18], [0.46, 21.3], [0.47, 21.6], [0.43, 21.84], [0.52, 21.9], [0.54, 22.02], [0, 22.12]], TRIM);

    // attic storey with paired windows between panelled piers
    const top = [-SIDE, 0, SIDE].flatMap((x) => [-1, 1].map((s): Win => ({ x: x + s * 0.47, w: 0.68, lo: 22.16, hi: 23.64 })));
    q.wall(WALL, -ARC, ARC, 22.0, 24.7, top, 0, 0.22);
    for (const o of top) q.pane(o, -0.18, SASH, 1, 0, 0.07);
    for (const x of [-SIDE, 0, SIDE]) {
      for (const u of [-0.96, 0, 0.96]) { q.box(TRIM, x + u - 0.11, x + u + 0.11, 22.12, 23.64, 0, 0.08); q.box(TRIM, x + u - 0.14, x + u + 0.14, 23.54, 23.64, 0, 0.12); q.box(TRIM, x + u - 0.13, x + u + 0.13, 22.12, 22.26, 0, 0.1); }
      q.box(TRIM, x - 1.12, x + 1.12, 23.64, 23.76, 0, 0.1); q.box(TRIM, x - 1.16, x + 1.16, 23.76, 23.82, 0, 0.14);
    }
    for (const x of PIERS) { q.box(WALL, x - 0.45, x + 0.45, 22.1, 24.06, 0, 0.2); for (const [a, b, c, d] of [[-0.3, 0.3, 22.36, 22.41], [-0.3, 0.3, 23.8, 23.85], [-0.3, -0.25, 22.36, 23.85], [0.25, 0.3, 22.36, 23.85]]) q.box(TRIM, x + a, x + b, c, d, 0.2, 0.235); }
    cornice(q, -ARC, ARC);
  });

  dome(p);
}

function dome(p: Part): void {
  const at = (a: number, r: number, y: number): V3 => [T[0] + Math.sin(a) * r, y, T[1] + Math.cos(a) * r];
  // flat ring behind the gutter, plain attic with short piers
  p.lathe(ZINC, [[R + 0.7, 25.1], [3.8, 25.3]], T[0], T[1], 56);
  p.lathe(WALL, [[3.86, 25.0], [3.86, 26.46], [3.9, 26.5], [3.9, 26.62], [3.7, 26.66]], T[0], T[1], 56);
  for (let i = 0; i < 12; i++) { const q = new Part(); q.box(WALL, -0.28, 0.28, 25.0, 26.62, 0, 0.12); q.box(TRIM, -0.31, 0.31, 26.62, 26.7, -0.1, 0.15); bend(p, q, T[0], T[1], 3.86, FACE + ((i - 0.5) * Math.PI) / 6, 0.4); }
  // shingles: tall parabola, browner towards the top where the iron of the lantern has run down
  p.curve(() => {
    p.lathe('scale#c3c6bb', [[3.92, 26.58], [3.98, 27.3], [3.93, 28.1], [3.78, 28.95], [3.55, 29.7], [3.22, 30.4]], T[0], T[1], 64);
    p.lathe('scale#c1b196', [[3.22, 30.4], [2.92, 30.85], [2.55, 31.25], [2.18, 31.58]], T[0], T[1], 64);
    // seamed cap and flared foot of the lantern
    p.lathe('metal#a9b6ae', [[2.24, 31.54], [2.24, 31.6], [1.9, 31.84], [1.5, 32.06], [1.34, 32.14]], T[0], T[1], 48);
    p.lathe('metal#a3b1a8', [[1.4, 32.12], [1.4, 32.2], [1.24, 32.36], [1.06, 32.66], [0.95, 33.0], [0.98, 33.1], [0.98, 33.18], [0, 33.2]], T[0], T[1], 32);
  });
  for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; p.detail(0.04, () => { p.limb('metal#94a39a', at(a, 2.22, 31.62), at(a, 1.88, 31.87), 0.022, 0.022, 4); p.limb('metal#94a39a', at(a, 1.88, 31.87), at(a, 1.38, 32.13), 0.022, 0.022, 4); if (i % 2) { p.limb('metal#94a39a', at(a, 1.26, 32.36), at(a, 1.08, 32.66), 0.018, 0.018, 4); p.limb('metal#94a39a', at(a, 1.08, 32.66), at(a, 0.97, 33.0), 0.018, 0.018, 4); } }); }
  // lantern: thin rail, eight columns whose heads burst into leaves, ring, shingle cap, rod
  const STONE = '#b4beb4';
  for (let i = 0; i < 24; i++) { const [a, b] = [i, i + 1].map((k) => (k / 24) * Math.PI * 2); p.limb(IRON, at(a, 0.92, 33.5), at(b, 0.92, 33.5), 0.014, 0.014, 4); p.limb(IRON, at(a, 0.92, 33.18), at(a, 0.92, 33.5), 0.009, 0.009, 4); }
  for (let i = 0; i < 8; i++) {
    const a = FACE + ((i + 0.5) / 8) * Math.PI * 2;
    const [x, , z] = at(a, 0.68, 0);
    p.lathe(STONE, [[0.1, 33.18], [0.1, 33.3], [0.075, 33.36], [0.065, 34.55], [0.09, 34.6], [0.07, 34.66], [0.12, 34.95], [0.14, 35.0]], x, z, 9);
    stamp(p, 'head', x, 0, z, (q) => {
      q.curve(() => { const o: Pt2[] = [[0.02, 34.6], [0.1, 34.72], [0.17, 34.9], [0.2, 35.08], [0.15, 35.2], [0.08, 35.16]]; for (let k = 0; k + 1 < o.length; k++) q.limb(STONE, [0, o[k][1], o[k][0]], [0, o[k + 1][1], o[k + 1][0]], 0.055 - k * 0.004, 0.051 - k * 0.004, 6); });
      for (const s of [-1, 1]) { leaf(q, STONE, [s * 0.03, 34.98], [s * 0.2, 34.62], 0.13, 0.06, 0.07, s * 0.04); q.limb(STONE, [s * 0.06, 34.86, 0], [s * 0.24, 35.06, -0.04], 0.04, 0.05, 6); }
      q.ball(STONE, [0, 34.82, 0.17], 0.055, 7);
    }, a);
  }
  p.lathe(STONE, [[0.56, 35.0], [0.74, 35.0], [0.78, 35.08], [0.78, 35.2], [0.68, 35.26], [0.66, 35.36], [0.72, 35.42], [0.7, 35.48]], T[0], T[1], 32);
  p.lathe(STONE, [[0.56, 35.4], [0.56, 35.0]], T[0], T[1], 32);
  p.curve(() => p.lathe('scale#c0c4b9', [[0.7, 35.46], [0.71, 35.62], [0.66, 35.86], [0.54, 36.12], [0.36, 36.34], [0.14, 36.46], [0, 36.48]], T[0], T[1], 24));
  p.lathe(ZINC, [[0.12, 36.44], [0.09, 36.54], [0.05, 36.58], [0.05, 36.88], [0, 36.92]], T[0], T[1], 8);
}
