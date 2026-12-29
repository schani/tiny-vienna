import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import type { Pt2 } from '../../../types';
import { bud, clayCapital } from './sgraffito';
import { bricks, casement, fan, FOOT, pierced, SHEET, teeth, YELLOW } from './skin';
import { visage } from '../../heroes/hofburgOrnament';
import { carve } from './chisel';

/**
 * School of Applied Arts (Ferstel, 1877), yellow brick and terracotta. Heights worked out from the two photographs M.A.K._Vienna_June_2006
 * 001 and 002, which show one bay from the pavement to the eaves. The front towards the Ring has all its ornament; the others are taken to
 * be plainer, as the side towards the fountain is.
 */

const CLAY: Mat = '#c78e5a';
const DEEP: Mat = '#b06f45';
const PALE: Mat = '#d6c08c';
const SASH: Mat = '#64432f';
const BLUE: Mat = '#6e8791';

/** outline, walked with the building on the left hand; `rich` fronts look at the Ring */
const O: Pt2[] = [[923.33, -285.24], [910.02, -265.68], [909.16, -266.36], [898.83, -251.27], [899.81, -250.66], [886.47, -231.13], [912.38, -212.92], [925.78, -232.42], [926.68, -231.86], [937.23, -247.43], [936.36, -248.1], [949.26, -267.48]];
export const SCHOOL = O;

/** mouldings right round the house */
const RINGS: [Pt2[], Mat][] = [
  [[[0.05, 0.05], [0.05, 0.02]], FOOT],
  [[[0.16, 0.1], [0.16, 0.5], [0.12, 0.54]], FOOT],
  [[[0.12, 0.54], [0.15, 0.58], [0.13, 0.66], [0.06, 0.7]], DEEP],
  [[[0.06, 1.34], [0.1, 1.38], [0.17, 1.44], [0.17, 1.52], [0, 1.56]], CLAY],
  [[[0, 5.62], [0.05, 5.65], [0.1, 5.7], [0.1, 5.78], [0.05, 5.84], [0, 5.86]], DEEP],
  [[[0, 6.14], [0.06, 6.17], [0.06, 6.24], [0.12, 6.27], [0.12, 6.38], [0.34, 6.42], [0.34, 6.52], [0.42, 6.6], [0.42, 6.64]], CLAY],
  [[[0.42, 6.64], [0, 6.74]], SHEET],
  [[[0, 10.76], [0.05, 10.78], [0.05, 10.88], [0.08, 10.9], [0.08, 11], [0.13, 11.05], [0.02, 11.08]], CLAY],
  [[[0.02, 11.08], [0.02, 11.64]], DEEP],
  [[[0.02, 11.64], [0.1, 11.68], [0.12, 11.78], [0.3, 11.84], [0.3, 12.02], [0.4, 12.12], [0.4, 12.24]], CLAY],
  [[[0.4, 12.24], [0, 12.36]], SHEET],
  [[[0, 16.1], [0.06, 16.12], [0.06, 16.22], [0.1, 16.24], [0.1, 16.36], [0.16, 16.4], [0.05, 16.46]], CLAY],
  [[[0.05, 16.46], [0.05, 17.42]], '#a98d5a'],
  [[[0.05, 17.4], [0.86, 17.44], [0.86, 17.62], [0.94, 17.7], [1, 17.86], [1, 17.9]], CLAY],
  [[[1, 17.9], [1.06, 17.92], [1.1, 18.02], [1.1, 18.1], [0.9, 18.16], [0, 18.3]], SHEET],
];

const HALF = 0.31;
/** rosette of flutes in a ring */
function rosette(q: Part, x: number, y: number, r: number, z = 0) {
  q.arc(CLAY, x, y, r * 0.72, r, z, z + 0.06, 0, Math.PI * 2, 10);
  q.detail(0.05, () => { for (let i = 0; i < 7; i++) { const a = (i * Math.PI) / 3.5; leaf(q, DEEP, [x, y], [x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74], 0.36, z + 0.012, 0.03, 0, true); } });
  bud(q, CLAY, x, y, z + 0.02, r * 0.2, 0.06);
}

/** ground floor: pilasters on pedestals, arched windows; one bay may have the portal */
function ground(q: Part, len: number, axes: number[], cols: number[], rich: boolean, door?: number) {
  const wins = axes.filter((x) => x !== door).map((x): Win => ({ x, w: 1.72, lo: 1.95, hi: 5.24, arch: true }));
  const d = door === undefined ? [] : [{ x: door, w: 1.56, lo: 0.2, hi: 5.23, arch: true }];
  q.wall(YELLOW, 0, len, 0, 6.2, [...wins, ...d], 0, 0.32);
  const skip = [...wins.map((w) => ({ ...w, w: w.w + 0.6, hi: w.hi + 0.3, lo: 1.7 })), ...d.map((w) => ({ ...w, w: 2.7, hi: 5.6, lo: 0, arch: false })), ...(rich ? cols.map((x): Win => ({ x, w: 0.62, lo: 1.5, hi: 5.7 })) : [])];
  bricks(q, 0, len, 0.7, 6.14, skip, 'yellow', rich ? 3.3 : 0);
  for (const w of wins) {
    casement(q, w, -0.3, 3, undefined, SASH, 2);
    arch(q, w, DEEP);
    q.box(CLAY, w.x - 1.12, w.x + 1.12, 1.76, 1.95, 0, 0.16);
    for (const s of [-1, 1]) if (rich) rosette(q, w.x + s * 1.36, 5.05, 0.2);
  }
  if (rich) for (const x of cols) {
    // pedestal, base, shaft of bricks, capital
    q.box(YELLOW, x - HALF - 0.06, x + HALF + 0.06, 0.7, 1.36, 0, 0.16);
    q.run([[x - HALF - 0.06, 0.1], [x + HALF + 0.06, 0.1]], [[0, 1.34], [0.1, 1.38], [0.17, 1.44], [0.17, 1.52], [0, 1.57]], CLAY);
    q.run([[x - HALF, 0.13], [x + HALF, 0.13]], [[0.1, 1.55], [0.1, 1.68], [0.04, 1.76], [0, 1.82]], CLAY);
    q.box(YELLOW, x - HALF, x + HALF, 1.6, 5.4, 0, 0.13);
    bricks(q, x - HALF, x + HALF, 1.82, 5.36, [], 'yellow', 3.3, 0.13);
    q.run([[x - HALF, 0.13], [x + HALF, 0.13]], [[0, 5.34], [0.04, 5.38], [0.04, 5.46], [0.12, 5.54], [0.12, 5.62], [0, 5.63]], CLAY);
  }
  if (rich) for (const [a, b] of pairs(cols)) q.run([[a + HALF, 0], [b - HALF, 0]], [[0, 4.34], [0.05, 4.38], [0.05, 4.44], [0.12, 4.5], [0.12, 4.56], [0, 4.6]], CLAY);
  if (door !== undefined) portal(q, door);
}
/** neighbouring pilasters that stand close */
const pairs = (cols: number[]) => cols.slice(1).map((c, i): Pt2 => [cols[i], c]).filter(([a, b]) => b - a < 2);

/** moulded arch on jambs with a keystone */
function arch(q: Part, w: Win, m: Mat) {
  const [r, c] = [w.w / 2, w.hi - w.w / 2];
  q.arc(m, w.x, c, r + 0.02, r + 0.13, 0, 0.06, 0, Math.PI, 16);
  q.arc(CLAY, w.x, c, r + 0.13, r + 0.27, 0, 0.11, 0, Math.PI, 16);
  for (const s of [-1, 1]) {
    q.box(PALE, w.x + s * (r + 0.14) - 0.12, w.x + s * (r + 0.14) + 0.12, w.lo, c - 0.14, 0, 0.05);
    q.detail(0.03, () => { for (let y = w.lo + 0.16; y < c - 0.2; y += 0.157) q.flat('#a78f5e', w.x + s * (r + 0.14) - 0.12, w.x + s * (r + 0.14) + 0.12, y - 0.006, y + 0.006, 0.053); });
    q.box(CLAY, w.x + s * (r + 0.15) - 0.17, w.x + s * (r + 0.15) + 0.17, c - 0.14, c, 0, 0.13);
  }
  q.prism(CLAY, [[w.x - 0.12, w.hi - 0.03], [w.x + 0.12, w.hi - 0.03], [w.x + 0.17, w.hi + 0.34], [w.x - 0.17, w.hi + 0.34]], 0, 0.2);
  q.box(CLAY, w.x - 0.21, w.x + 0.21, w.hi + 0.32, w.hi + 0.39, 0, 0.25);
  q.detail(0.06, () => { for (const s of [-1, 1]) leaf(q, DEEP, [w.x, w.hi + 0.28], [w.x + s * 0.09, w.hi + 0.04], 0.4, 0.2, 0.04, 0, true); });
}

/** terracotta portal: ornamented frame with lions at its foot, cornice, fan light */
function portal(q: Part, x: number) {
  const w: Win = { x, w: 1.56, lo: 0.2, hi: 3.62 };
  // frame in three steps
  for (const [a, b, z, m] of [[0.78, 0.9, 0.12, CLAY], [0.9, 1.12, 0.17, DEEP], [1.12, 1.2, 0.23, CLAY]] as [number, number, number, Mat][]) {
    for (const s of [-1, 1]) q.box(m, x + s * (a + b) / 2 - (b - a) / 2, x + s * (a + b) / 2 + (b - a) / 2, 0.5, 3.62 + b - 0.78, 0, z);
    q.box(m, x - a, x + a, 3.62 + a - 0.78, 3.62 + b - 0.78, 0, z);
  }
  q.detail(0.08, () => {
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) leaf(q, CLAY, [x + s * 1.01, 1.15 + i * 0.1], [x + s * 1.01, 1.27 + i * 0.1], 0.62, 0.172, 0.025, 0, true);
    for (let i = 0; i < 17; i++) leaf(q, CLAY, [x - 0.85 + i * 0.1, 3.85], [x - 0.73 + i * 0.1, 3.85], 0.62, 0.172, 0.025, 0, true);
  });
  for (const s of [-1, 1]) {
    q.box(DEEP, x + s * 1.01 - 0.2, x + s * 1.01 + 0.2, 0.45, 1.05, 0, 0.24);
    carve(q, CLAY, visage(x + s * 1.01, 0.76, 0.26, 0.15), 1);
    q.detail(0.08, () => { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; leaf(q, CLAY, [x + s * 1.01 + Math.cos(a) * 0.09, 0.76 + Math.sin(a) * 0.1], [x + s * 1.01 + Math.cos(a) * 0.19, 0.76 + Math.sin(a) * 0.23], 0.5, 0.245, 0.05, 0, true); } });
  }
  // cornice over the door carries the fan light
  q.run([[x - 1.24, 0], [x + 1.24, 0]], [[0.12, 4.04], [0.18, 4.08], [0.18, 4.16], [0.26, 4.2], [0.3, 4.28], [0.42, 4.34], [0.42, 4.44], [0.48, 4.5], [0.48, 4.54]], CLAY);
  q.quad(SHEET, [x - 1.72, 4.54, 0.48], [x + 1.72, 4.54, 0.48], [x + 1.24, 4.6, 0], [x - 1.24, 4.6, 0]);
  teeth(q, CLAY, x - 1.3, x + 1.3, 4.21, 4.29, 0.18, 0.34, 0.14, 0.08);
  q.prism(CLAY, [[x - 0.1, 3.56], [x + 0.1, 3.56], [x + 0.17, 4.06], [x - 0.17, 4.06]], 0, 0.3);
  const o: Win = { x, w: 1.56, lo: 4.36, hi: 5.23, arch: true };
  q.pane({ ...o, lo: 4.4 }, -0.3, SASH, 2, 1, 0.07, '#3a4448');
  fan(q, o, -0.3, false, SASH);
  q.arc(DEEP, x, 4.45, 0.8, 0.96, 0, 0.07, 0, Math.PI, 18);
  q.arc(CLAY, x, 4.45, 0.96, 1.12, 0, 0.14, 0, Math.PI, 18);
  q.prism(CLAY, [[x - 0.12, 5.2], [x + 0.12, 5.2], [x + 0.18, 5.6], [x - 0.18, 5.6]], 0, 0.24);
  for (const s of [-1, 1]) rosette(q, x + s * 1.3, 5.2, 0.2);
  q.box(YELLOW, x - 0.8, x + 0.8, 3.62, 4.42, -0.32, -0.02);
  // glazed door with steel fittings, notices
  q.pane(w, -0.3, 'metal#23282a', 2, 1, 0.05, '#2c363b');
  for (const s of [-1, 1]) {
    q.box('metal#b9bdbb', x + s * 0.09 - 0.018, x + s * 0.09 + 0.018, 1.2, 2.1, -0.24, -0.2, true);
    q.box('metal#b9bdbb', x + s * 0.68 - 0.08, x + s * 0.68 + 0.08, 2.02, 2.1, -0.26, -0.22);
  }
  q.box('metal#b9bdbb', x - 0.72, x + 0.72, 1.12, 1.16, -0.25, -0.21);
  q.flat('#e8e8e2', x + 0.02, x + 0.38, 1.5, 1.76, -0.17);
  q.flat('#e8e8e2', x - 0.27, x - 0.03, 1.56, 1.74, -0.17);
  q.box('#c9c4b8', x - 1.3, x + 1.3, 0.05, 0.38, -0.3, 0.52);
  q.box('#c9c4b8', x - 1.62, x + 1.62, 0.05, 0.22, 0, 0.85);
  // brass plate of the university beside it, house number, bell
  const b = x + 2.16;
  q.box('metal#8b8568', b - 0.34, b + 0.34, 1.86, 2.64, 0, 0.03);
  for (const [i, t] of ['UNIVERSITÄT', 'FÜR', 'ANGEWANDTE', 'KUNST'].entries()) q.text('#3a3626', t, b, 2.32 - i * 0.11, 0.062, 0.032, 0.004, 6.6);
  q.arc('#3a3626', b, 2.5, 0.03, 0.06, 0.03, 0.036, 0, Math.PI * 2, 8);
  for (const s of [-1, 1]) q.box('#f0eee8', x + s * 2.16 - 0.17, x + s * 2.16 + 0.17, 4.68, 4.86, 0, 0.03);
  q.ball('#d98a35', [x + 1.48, 3.05, 0.1], [0.06, 0.08, 0.06], 8);
}

/** main floor: high arched windows between Ionic pilasters, portraits on the panels between them */
function main(q: Part, len: number, axes: number[], cols: number[], rich: boolean) {
  const wins = axes.map((x): Win => ({ x, w: 1.78, lo: 7.36, hi: 10.17, arch: true }));
  q.wall(YELLOW, 0, len, 6.6, 11.2, wins, 0, 0.32);
  const skip = [...wins.map((w) => ({ ...w, w: w.w + 0.6, hi: w.hi + 0.3, lo: 7.2 })), ...(rich ? cols.map((x): Win => ({ x, w: 0.62, lo: 6.6, hi: 10.8 })) : [])];
  bricks(q, 0, len, 6.76, 10.76, skip, 'yellow');
  for (const w of wins) {
    casement(q, w, -0.3, 4, undefined, SASH, 2);
    arch(q, w, CLAY);
    q.box(CLAY, w.x - 1.34, w.x + 1.34, 7.2, 7.34, 0, 0.14);
    q.box(SHEET, w.x - 1.36, w.x + 1.36, 7.34, 7.37, 0, 0.16);
    for (const s of [-1, 1]) if (rich) rosette(q, w.x + s * 1.36, 9.98, 0.2);
  }
  if (!rich) return;
  for (const x of cols) {
    q.run([[x - HALF, 0.13], [x + HALF, 0.13]], [[0.12, 6.72], [0.12, 6.84], [0.04, 6.92], [0.07, 6.98], [0, 7.04]], CLAY);
    q.box(YELLOW, x - HALF, x + HALF, 6.8, 10.42, 0, 0.13);
    bricks(q, x - HALF, x + HALF, 7.04, 10.4, [], 'yellow', 0, 0.13);
    q.box(CLAY, x - HALF, x + HALF, 10.4, 10.62, 0, 0.17);
    q.box(CLAY, x - HALF - 0.1, x + HALF + 0.1, 10.66, 10.76, 0, 0.26);
    for (const s of [-1, 1]) {
      q.arc(CLAY, x + s * (HALF + 0.01), 10.56, 0.045, 0.12, 0.1, 0.23, 0, Math.PI * 2, 10);
      bud(q, DEEP, x + s * (HALF + 0.01), 10.56, 0.2, 0.05, 0.05);
    }
    q.box(CLAY, x - HALF, x + HALF, 10.6, 10.67, 0, 0.22);
  }
  pairs(cols).forEach(([a, b], i) => {
    const x = (a + b) / 2;
    q.run([[a + HALF, 0], [b - HALF, 0]], [[0, 9.18], [0.06, 9.22], [0.06, 9.28], [0.13, 9.34], [0.13, 9.38], [0, 9.42]], CLAY);
    // tablet with rolled edges, a head in a blue round
    q.box(CLAY, x - 0.33, x + 0.33, 9.5, 10.56, 0, 0.06);
    q.box(PALE, x - 0.24, x + 0.24, 10.42, 10.52, 0, 0.085);
    q.arc(DEEP, x, 9.98, 0.25, 0.32, 0.05, 0.12, 0, Math.PI * 2, 14);
    q.arc(BLUE, x, 9.98, 0, 0.25, 0.05, 0.07, 0, Math.PI * 2, 14);
    q.detail(0.07, () => {
      const s = i % 2 ? 1 : -1;
      const f: Pt2[] = [[-0.12, -0.2], [0.1, -0.2], [0.07, -0.1], [0.13, -0.06], [0.16, 0.02], [0.12, 0.1], [0.04, 0.17], [-0.1, 0.15], [-0.15, 0.03], [-0.1, -0.08]];
      const o = f.map(([u, v]): Pt2 => [x + s * u, 9.98 + v]);
      q.prism(CLAY, s > 0 ? o : o.reverse(), 0.06, 0.12);
      for (const e of [-1, 1]) for (const y of [9.56, 10.38]) q.arc(DEEP, x + e * 0.27, y, 0.03, 0.08, 0.05, 0.1, 0, Math.PI * 2, 8);
    });
  });
}

/** garlands of fruit hung along the frieze over the main floor */
function garlands(q: Part, len: number, axes: number[]) {
  const n = Math.round(len / 1.1);
  q.detail(0.1, () => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i * len) / n, ((i + 1) * len) / n];
      if (axes.some((x) => Math.abs(x - (a + b) / 2) < 0.5)) continue;
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        const r = 0.06 + 0.07 * Math.sin(Math.PI * t);
        bud(q, k % 3 ? CLAY : '#d3a46c', a + (b - a) * t, 11.5 - 0.22 * Math.sin(Math.PI * t), 0.03, r + 0.02, r, 5);
      }
      bud(q, '#d3a46c', a, 11.42, 0.03, 0.09, 0.09, 6);
    }
    for (const x of axes) q.box(BLUE, x - 0.4, x + 0.4, 11.22, 11.5, 0.02, 0.06);
  });
}

/** top floor: twin square-headed windows with a portrait over the ledge */
function top(q: Part, len: number, axes: number[], cols: number[], rich: boolean) {
  const wins = axes.map((x): Win => ({ x, w: 1.62, lo: 12.42, hi: 14.36 }));
  pierced(q, YELLOW, 0, len, 12.2, 16.2, wins, 0, 0.3);
  bricks(q, 0, len, 12.38, 16.08, [...wins.map((w) => ({ ...w, w: 2.2, hi: 15.05 })), ...(rich ? cols.map((x): Win => ({ x, w: 0.56, lo: 12, hi: 16.2 })) : [])], 'yellow');
  for (const w of wins) {
    const x = w.x;
    q.pane(w, -0.28, SASH, 1, 1, 0.07, '#46525a');
    q.box('#a7a69c', x - 0.1, x + 0.1, 12.42, 14.36, -0.28, -0.06);
    q.detail(0.045, () => {
      for (const s of [-1, 1]) { q.box(SASH, x + s * 0.45 - 0.03, x + s * 0.45 + 0.03, 12.42, 14.36, -0.28, -0.2); q.box(SASH, x + s * 0.13 - 0.03, x + s * 0.13 + 0.03, 12.42, 14.36, -0.28, -0.2); }
      for (const y of [12.9, 13.38, 13.86]) q.flat(SASH, x - 0.8, x + 0.8, y - 0.02, y + 0.02, -0.225);
    });
    for (const [a, b, z, m] of [[0.81, 0.92, 0.05, DEEP], [0.92, 1.06, 0.1, CLAY]] as [number, number, number, Mat][]) {
      for (const s of [-1, 1]) q.box(m, x + s * (a + b) / 2 - (b - a) / 2, x + s * (a + b) / 2 + (b - a) / 2, 12.38, 14.36 + b - 0.81, 0, z);
      q.box(m, x - a, x + a, 14.36 + a - 0.81, 14.36 + b - 0.81, 0, z);
    }
    q.hood(CLAY, x, 1.12, 14.68, 0, 0, 0.36);
    q.quad(SHEET, [x - 1.19, 14.905, 0.36], [x + 1.19, 14.905, 0.36], [x + 1.12, 14.96, 0], [x - 1.12, 14.96, 0]);
    if (!rich) continue;
    // round portrait between two little genii of leaves
    q.arc(CLAY, x, 15.3, 0.24, 0.34, 0, 0.12, 0, Math.PI * 2, 12);
    q.arc(BLUE, x, 15.3, 0, 0.24, 0, 0.03, 0, Math.PI * 2, 12);
    q.detail(0.1, () => {
      q.ball(CLAY, [x, 15.34, 0.05], [0.1, 0.14, 0.08], 6);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) leaf(q, i % 2 ? CLAY : DEEP, [x + s * (0.3 + i * 0.13), 14.98], [x + s * (0.42 + i * 0.16), 15.44 - i * 0.12], 0.45, 0.02, 0.08, 0.15 * s, true);
    });
  }
  if (!rich) return;
  for (const x of cols) {
    q.box(YELLOW, x - 0.27, x + 0.27, 12.4, 15.66, 0, 0.1);
    bricks(q, x - 0.27, x + 0.27, 12.6, 15.64, [], 'yellow', 0, 0.1);
    q.box(CLAY, x - 0.32, x + 0.32, 12.36, 12.56, 0, 0.16);
    clayCapital(q, x, 0.54, 15.64, 16.1, 0.08, CLAY);
  }
  for (const [a, b] of pairs(cols)) {
    // trophy of leaves over a tablet
    const x = (a + b) / 2;
    q.box(DEEP, x - 0.27, x + 0.27, 14.12, 14.4, 0, 0.07);
    q.box(BLUE, x - 0.2, x + 0.2, 14.18, 14.33, 0, 0.085);
    q.detail(0.1, () => {
      for (const s of [-1, 1]) for (const [y0, u, y1] of [[14.42, 0.28, 14.72], [14.6, 0.3, 14.98], [14.8, 0.24, 15.2], [15, 0.16, 15.42]]) leaf(q, CLAY, [x + s * 0.03, y0], [x + s * u, y1], 0.42, 0.02, 0.08, -0.12 * s, true);
      q.ball(DEEP, [x, 14.95, 0.06], [0.11, 0.2, 0.09], 6);
      for (const s of [-1, 1]) q.arc(DEEP, x + s * 0.3, 14.26, 0.03, 0.08, 0, 0.06, 0, Math.PI * 2, 8);
    });
  }
}

export function school(p: Part) {
  const f = (i: number): [Pt2, Pt2] => [O[i], O[(i + 1) % O.length]];
  const layout = (len: number, n: number, pitch: number, twin: boolean): [number[], number[]] => {
    const x = Array.from({ length: n }, (_, i) => len / 2 + (i - (n - 1) / 2) * pitch);
    const edge = [x[0] - pitch / 2, ...x.map((v) => v + pitch / 2)];
    const c = edge.flatMap((e) => [e - 0.55, e + 0.55]).filter((v) => v > 0.33 && v < len - 0.33);
    return [x, twin ? c : []];
  };
  O.forEach((_, i) => p.on(...f(i), (q, len) => {
    if (len < 2) {
      // short returns of the middle part
      q.flat(YELLOW, 0, len, 0, 17.5, 0);
      for (const [a, b] of [[0.7, 6.1], [6.76, 10.7], [12.38, 16]]) bricks(q, 0, len, a, b, [], 'yellow');
      return;
    }
    const rich = i < 5;
    const middle = i === 2 || i === 8;
    const [n, pitch] = middle ? [3, 4.45] : len > 28 ? [7, 4.3] : [5, 4.4];
    const [x, c] = layout(len, n, pitch, rich);
    // the corners of the middle part have a third pilaster
    if (rich && middle) c.push(0.42, len - 0.42);
    c.sort((a, b) => a - b);
    ground(q, len, x, c, rich, i === 2 ? x[1] : undefined);
    main(q, len, x, c, rich);
    garlands(q, len, x);
    top(q, len, x, c, rich);
    teeth(q, CLAY, 0, len, 6.28, 6.4, 0.06, 0.3, 0.3, 0.15);
    teeth(q, CLAY, 0, len, 11.7, 11.8, 0.05, 0.26, 0.2, 0.11);
    const k = Math.round(len / 0.62);
    for (let j = 0; j < k; j++) scroll(q, CLAY, ((j + 0.5) * len) / k, 16.62, 17.42, 0.05, 0.6, 0.19);
  }));
  for (const [r, m] of RINGS) p.run(O, r, m, true);
}
