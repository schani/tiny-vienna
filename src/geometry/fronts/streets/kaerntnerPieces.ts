import type { Pt2 } from '../../../types';
import { bend, pilaster, statue } from '../../heroes/eastKit';
import { Part, textWidth, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { frame, scrollwork } from '../../heroes/palaceKit';
import { shield } from '../../landmarks/arkaden/house';
import { archivolt, tendril } from '../../landmarks/arkaden/kit';
import { along, bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { GOLD, type Place } from '../plan';
import { shopPane, type Shop } from '../rooms';

/**
 * Things that only one house on Kärntner Straße has. A piece that stands at axis -1 and height 0 is drawn in metres of its front:
 * x from the left end, y above the pavement, the wall at z = 0.
 */

/** moulding along a stretch of front, returned to the wall at both ends; profile: [out, height] */
export function ledge(p: Part, m: Mat, x0: number, x1: number, z: number, profile: Pt2[]): void {
  p.run([[x0, 0], [x0, z], [x1, z], [x1, 0]], profile, m);
}
/** cornice of its own over a stretch that stands z out, d further at the top */
export function crown(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, sheet: Mat = 'metal#8b9290'): void {
  const h = y1 - y0;
  ledge(p, m, x0, x1, z, [[0, y0], [0.04, y0 + h * 0.04], [0.04, y0 + h * 0.3], [0.09, y0 + h * 0.34], [0.09, y0 + h * 0.5], [d * 0.7, y0 + h * 0.62], [d * 0.7, y0 + h * 0.76], [d * 0.84, y0 + h * 0.8], [d, y0 + h * 0.94], [d, y1]]);
  p.box(sheet, x0 - d - 0.03, x1 + d + 0.03, y1, y1 + 0.03, 0, z + d + 0.03);
}

/** woman who carries the cornice with both arms, h tall with the cushion on her head */
export function bearer(p: Part, m: Mat, x: number, y: number, z: number, h: number, lean: 1 | -1): void {
  stamp(p, `bearer${m}${h.toFixed(2)}${lean}`, x, y, z, (g) => {
    const q = new Part(), s = lean;
    // cloth from the hips down, narrower at the feet, its folds
    q.lathe(m, [[0.1, 0], [0.085, 0.05], [0.1, 0.2], [0.118, 0.34], [0.125, 0.43], [0.1, 0.5]], 0, 0, 12);
    for (let i = 0; i < 9; i++) { const a = -1.6 + i * 0.4, w = 0.02 + (i % 3) * 0.005; q.limb(m, [Math.sin(a) * 0.1 - s * 0.012 * (i % 2), 0.0, Math.cos(a) * 0.1], [Math.sin(a) * 0.115, 0.44, Math.cos(a) * 0.108], w, w * 0.8, 5); }
    q.limb(m, [s * 0.03, 0.02, 0.08], [s * 0.05, 0.42, 0.075], 0.05, 0.062, 8);
    // bunched cloth round the hips with a knot and a falling end
    for (const [a, b, r] of [[-0.13, 0.13, 0.036], [-0.12, 0.12, 0.03]]) q.limb(m, [a, 0.455 + s * 0.02, 0.055], [b, 0.455 - s * 0.03, 0.06], r, r * 0.9, 7);
    q.ball(m, [s * 0.02, 0.45, 0.115], [0.045, 0.034, 0.03], 7);
    for (const k of [-1, 0, 1]) q.limb(m, [s * 0.02 + k * 0.012, 0.44, 0.12], [s * 0.035 + k * 0.03, 0.17, 0.115], 0.018, 0.026, 5);
    // body
    q.lathe(m, [[0.1, 0.46], [0.088, 0.53], [0.076, 0.58], [0.09, 0.65], [0.1, 0.71], [0.085, 0.76], [0.04, 0.785], [0.03, 0.82]], 0, 0, 12);
    for (const k of [-1, 1]) q.ball(m, [k * 0.044, 0.68, 0.075], [0.036, 0.036, 0.034], 8);
    // head with full hair, turned a little
    q.ball(m, [s * 0.006, 0.865, 0.02], [0.044, 0.058, 0.05], 10);
    q.ball(m, [0, 0.885, -0.005], [0.06, 0.052, 0.055], 9);
    for (const k of [-1, 1]) q.ball(m, [k * 0.05, 0.85, 0.005], [0.022, 0.04, 0.03], 7);
    q.limb(m, [s * 0.008, 0.862, 0.066], [s * 0.008, 0.85, 0.075], 0.008, 0.01, 5);
    // both arms bent up to the cushion
    for (const k of [-1, 1]) {
      q.limb(m, [k * 0.085, 0.755, 0], [k * 0.19, 0.83, 0.03], 0.034, 0.029, 8);
      q.ball(m, [k * 0.19, 0.83, 0.03], 0.03, 7);
      q.limb(m, [k * 0.19, 0.83, 0.03], [k * 0.105, 0.95, 0.03], 0.029, 0.02, 8);
      q.ball(m, [k * 0.1, 0.955, 0.035], [0.022, 0.026, 0.022], 6);
      q.arc(m, k * 0.085, 0.95, 0.012, 0.04, 0, 0.07, 0, Math.PI * 2, 12);
    }
    q.box(m, -0.11, 0.11, 0.925, 0.955, -0.06, 0.08, true);
    q.box(m, -0.135, 0.135, 0.965, 1, -0.06, 0.1, true);
    g.add(q, 0, 0, 0, 0, h);
  });
}

/** eagle with spread wings, w from tip to tip */
export function eagle(p: Part, m: Mat, x: number, y: number, z: number, w: number): void {
  const q = new Part();
  q.limb(m, [0, 0.12, 0], [0, 0.34, 0.03], 0.075, 0.09, 8);
  q.limb(m, [0, 0.34, 0.03], [0, 0.46, 0.06], 0.07, 0.045, 8);
  q.ball(m, [0, 0.49, 0.075], [0.045, 0.045, 0.055], 8);
  q.limb(m, [0, 0.49, 0.12], [0, 0.465, 0.16], 0.02, 0.006, 5);
  for (const s of [-1, 1]) {
    q.limb(m, [s * 0.04, 0.14, 0.02], [s * 0.05, 0, 0.04], 0.04, 0.022, 6);
    q.limb(m, [s * 0.06, 0.36, 0], [s * 0.2, 0.43, -0.02], 0.05, 0.035, 6);
    q.limb(m, [s * 0.2, 0.43, -0.02], [s * 0.5, 0.52, -0.05], 0.035, 0.014, 6);
    for (let i = 0; i < 8; i++) q.limb(m, [s * (0.1 + i * 0.05), 0.4 + i * 0.014, -0.02], [s * (0.13 + i * 0.053), 0.2 + i * 0.034, -0.045], 0.024, 0.01, 5);
  }
  for (const k of [-1, 0, 1]) q.limb(m, [0, 0.16, -0.03], [k * 0.05, 0.0, -0.09], 0.03, 0.02, 5);
  p.add(q, x, y, z, 0, w);
}

/** dormer of sheet metal under a flat arch, its front at z */
export function arched(p: Part, m: Mat, x: number, w: number, y: number, h: number, rise: number, z: number, back: number, lights = 1): void {
  const half = w / 2, r = (half * half + rise * rise) / (2 * rise), a = Math.asin(half / r), c = y + h + rise - r, n = 12;
  const rim = (k: number, e = 0): Pt2 => { const t = -a + (2 * a * k) / n; return [x + Math.sin(t) * (r + e), c + Math.cos(t) * (r + e)]; };
  for (const s of [-1, 1]) p.box(m, x + s * half - (s > 0 ? 0.32 : 0), x + s * half + (s < 0 ? 0.32 : 0), y, y + h, z - back, z, true);
  p.box(m, x - half, x + half, y + h - 0.16, y + h, z - 0.4, z + 0.06, true);
  p.box(m, x - half, x + half, y, y + 0.12, z - 0.4, z + 0.03, true);
  p.flat('glass#2c353b', x - half + 0.3, x + half - 0.3, y + 0.1, y + h - 0.14, z - 0.3);
  for (let i = 1; i < lights; i++) { const u = x - half + 0.3 + ((w - 0.6) * i) / lights; p.box(m, u - 0.04, u + 0.04, y + 0.1, y + h - 0.14, z - 0.3, z - 0.2); }
  p.curve(() => {
    for (let k = 0; k < n; k++) {
      const [q0, q1, o0, o1] = [rim(k), rim(k + 1), rim(k, 0.22), rim(k + 1, 0.22)];
      p.quad(m, [q0[0], y + h, z - 0.12], [q1[0], y + h, z - 0.12], [q1[0], q1[1], z - 0.12], [q0[0], q0[1], z - 0.12], 0.92);
      p.quad(m, [q0[0], q0[1], z + 0.16], [q1[0], q1[1], z + 0.16], [o1[0], o1[1], z + 0.22], [o0[0], o0[1], z + 0.22]);
      p.quad(m, [q0[0], q0[1], z - 0.12], [q1[0], q1[1], z - 0.12], [q1[0], q1[1], z + 0.16], [q0[0], q0[1], z + 0.16], 0.7);
      p.quad(m, [o0[0], o0[1], z + 0.22], [o1[0], o1[1], z + 0.22], [o1[0], o1[1], z - back], [o0[0], o0[1], z - back]);
    }
  });
}

/** arched field of gold mosaic with a carved woman before it */
function shrine(p: Part, m: Mat, x: number, w: number, lo: number, hi: number, k: number): void {
  p.pane({ x, w, lo, hi, arch: true }, -0.1, 'metal#c9a24a', 1, 1, 0.03, '#33424a');
  const n = 14, r = w / 2, c = hi - r;
  p.box('metal#c9a24a', x - r, x + r, lo, c, -0.12, -0.05);
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [(Math.PI * i) / n, (Math.PI * (i + 1)) / n]; p.tri('metal#c9a24a', [x, c, -0.05], [x + Math.cos(a) * r, c + Math.sin(a) * r, -0.05], [x + Math.cos(b) * r, c + Math.sin(b) * r, -0.05]); } });
  statue(p, m, x, lo + 0.03, 0.08, (hi - lo) * 0.9, k);
  // wind in her cloth
  for (const [u, v, s, t] of [[0.02, 0.5, 0.3, 0.78], [-0.05, 0.42, -0.32, 0.2], [0.05, 0.3, 0.3, 0.1], [0, 0.62, -0.28, 0.72]]) p.limb(m, [x + u * w, lo + v * (hi - lo), 0.12], [x + s * w, lo + t * (hi - lo), 0.02], 0.09, 0.05, 7);
}

/** number 5: women carry the bay in the middle, gilt capitals and lions, an eagle over the broken arch */
export function house5(p: Part, { m }: Place): void {
  const L = 12.9, red: Mat = '#9c7a78', band: Mat = '#7d3a3c', lion: Mat = GOLD, sides = [1.72, 11.18], mid = [4.58, 6.45, 8.32], cols = [3.6, 5.52, 7.38, 9.3];
  for (const [y0, y1] of [[10.6, 15.0], [15.4, 20.0]]) for (const [a, b] of [[0, 0.5], [2.92, 3.2], [9.7, 9.98], [12.4, L]]) p.box(red, a, b, y0, y1, 0, 0.012);
  // first floor
  for (const x of sides) {
    for (const s of [-1, 1]) {
      const u = x + s * 0.99;
      p.box(m, u - 0.26, u + 0.26, 10.56, 11.35, 0, 0.26); ledge(p, m, u - 0.26, u + 0.26, 0.26, [[0, 11.28], [0.06, 11.32], [0.06, 11.42], [0, 11.46]]);
      p.box(m, u - 0.19, u + 0.19, 11.4, 14.2, 0, 0.18);
      p.box(lion, u - 0.22, u + 0.22, 14.2, 14.42, 0, 0.22);
      p.detail(0.08, () => { for (const k of [-1, 1]) p.arc(lion, u + k * 0.2, 14.3, 0.02, 0.09, 0, 0.25, 0, Math.PI * 2, 12); });
    }
    p.box(band, x - 0.78, x + 0.78, 14.22, 14.4, 0, 0.1);
    p.detail(0.05, () => tendril(p, '#8f4a49', x - 0.75, x + 0.75, 14.31, 0.15, 0.1));
    crown(p, m, x - 1.24, x + 1.24, 14.42, 15.22, 0.22, 0.32);
    // second floor: gilt leaves on the capitals, a lion under the window
    for (const s of [-1, 1]) {
      const u = x + s * 0.99;
      p.box(m, u - 0.24, u + 0.24, 15.25, 15.98, 0, 0.24); ledge(p, m, u - 0.24, u + 0.24, 0.24, [[0, 15.92], [0.06, 15.95], [0.06, 16.05], [0, 16.08]]);
      p.box(m, u - 0.18, u + 0.18, 16.02, 18.72, 0, 0.17);
      leaves(p, lion, u, 18.72, 0.42, 0.18, 0.4);
    }
    p.box(m, x - 0.78, x + 0.78, 15.3, 15.95, 0, 0.1);
    roundel(p, m, lion, x, 15.62, 0.1);
    p.box(band, x - 0.78, x + 0.78, 18.86, 19.04, 0, 0.1);
    crown(p, m, x - 1.22, x + 1.22, 19.12, 19.82, 0.2, 0.34);
  }
  // the bay of the women
  const [a, b] = [cols[0] - 0.36, cols[3] + 0.36];
  p.box(m, a - 0.12, b + 0.12, 10.34, 10.56, 0, 0.95, true);
  p.run([[a - 0.12, 0], [a - 0.12, 0.95], [b + 0.12, 0.95], [b + 0.12, 0]], [[-0.55, 9.75], [-0.5, 9.95], [-0.2, 10.2], [-0.02, 10.34], [0, 10.4], [0.08, 10.46], [0.08, 10.56], [0, 10.6]], m);
  p.detail(0.07, () => { for (let i = 0; i < 5; i++) { const u = a + 0.75 + i * 1.2; p.box(m, u - 0.45, u + 0.45, 9.98, 10.12, 0.3, 0.62); } });
  for (const [i, x] of cols.entries()) {
    const end = i === 0 || i === 3;
    p.box(m, x - (end ? 0.32 : 0.24), x + (end ? 0.32 : 0.24), 10.56, 11.42, 0, end ? 0.86 : 0.42); ledge(p, m, x - (end ? 0.32 : 0.24), x + (end ? 0.32 : 0.24), end ? 0.86 : 0.42, [[0, 11.36], [0.05, 11.4], [0.05, 11.48], [-0.1, 11.52]]);
    p.box(m, x - 0.24, x + 0.24, 11.42, 14.42, 0, 0.08);
    bearer(p, '#d3ccbd', x, 11.5, 0.3, 2.92, i % 2 ? 1 : -1);
  }
  p.railing('iron#22252a', cols[0] + 0.32, cols[3] - 0.32, 10.6, 0.92, 0.82, 0.62, 0.02);
  p.detail(0.04, () => { for (let i = 0; i < 9; i++) { const u = cols[0] + 0.66 + i * 0.555; p.arc('iron#22252a', u, 11.02, 0.2, 0.225, 0.81, 0.835, 0, Math.PI * 2, 18); p.arc('iron#22252a', u + 0.27, 11.05, 0.09, 0.11, 0.81, 0.835, 0, Math.PI * 2, 12); } });
  for (const x of mid) { p.box(band, x - 0.66, x + 0.66, 14.24, 14.4, 0, 0.12); p.detail(0.05, () => tendril(p, '#8f4a49', x - 0.64, x + 0.64, 14.32, 0.13, 0.12)); }
  crown(p, m, a, b, 14.42, 15.25, 0.52, 0.34);
  // over it columns with a carved foot
  for (const x of cols) {
    p.box(m, x - 0.27, x + 0.27, 15.28, 15.98, 0, 0.5); ledge(p, m, x - 0.27, x + 0.27, 0.5, [[0, 15.92], [0.06, 15.95], [0.06, 16.05], [0, 16.08]]);
    post(p, m, x, 0.28, 16.06, 18.86, 0.17, 14, 0.2);
    p.detail(0.05, () => { for (let k = 0; k < 9; k++) { const t = -1.35 + k * 0.34; p.limb(m, [x + Math.sin(t) * 0.165, 17.0, 0.28 + Math.cos(t) * 0.165], [x + Math.sin(t) * 0.15, 18.6, 0.28 + Math.cos(t) * 0.15], 0.012, 0.012, 4); } });
    p.lathe(m, [[0.2, 16.3], [0.215, 16.36], [0.2, 16.42], [0.2, 16.86], [0.215, 16.92], [0.19, 16.98]], x, 0.28, 14);
    leaves(p, lion, x, 18.66, 0.46, 0.44, 0.44);
  }
  for (const x of mid) { p.box(m, x - 0.66, x + 0.66, 15.3, 15.95, 0, 0.3); roundel(p, m, lion, x, 15.62, 0.3); p.box(band, x - 0.66, x + 0.66, 18.86, 19.04, 0, 0.14); }
  crown(p, m, a + 0.02, b - 0.02, 19.12, 19.86, 0.46, 0.36);
  // broken arch with the eagle
  for (const s of [-1, 1]) {
    bracket(p, m, 6.45 + s * 0.95, 19.2, 19.62, 0.46, 0.3, 0.2);
    for (let k = 0; k < 6; k++) { const at = (t: number, e: number): Pt2 => [6.45 + s * (1.3 - t * 1.05), 19.9 + Math.sin(t * 1.45) * 0.72 + e]; const [u, v] = [k / 6, (k + 1) / 6]; const o: Pt2[] = [at(u, -0.02), at(u, 0.17), at(v, 0.17), at(v, -0.02)]; p.prism(m, s < 0 ? o.reverse() : o, 0, 0.84); }
  }
  p.box(m, 6.2, 6.7, 19.86, 20.3, 0, 0.8);
  eagle(p, lion, 6.45, 20.28, 0.6, 1.35);
  // attic storey: flat pilasters, arches with gilt flowers, two shrines
  const step = 1.58, x0 = 6.45 - 3 * step;
  for (let i = 0; i <= 7; i++) { const x = x0 + (i - 0.5) * step; p.box(m, x - 0.2, x + 0.2, 20.62, 23.3, 0, 0.14); ledge(p, m, x - 0.2, x + 0.2, 0.14, [[0, 23.12], [0.05, 23.18], [0.05, 23.3], [0, 23.32]]); ledge(p, m, x - 0.2, x + 0.2, 0.14, [[0, 22.0], [0.03, 22.03], [0.03, 22.1], [0, 22.13]]); }
  for (let i = 0; i < 7; i++) {
    const x = x0 + i * step;
    p.box(m, x - 0.12, x + 0.12, 22.62, 23.3, 0, 0.18);
    for (const s of [-1, 1]) rosette(p, lion, x + s * 0.5, 22.98, 0.02, 0.1, 0.05);
    if (i === 1 || i === 5) { archivolt(p, m, x, 22.12, [[0.47, 0.56, 0.06], [0.56, 0.66, 0.12]]); shrine(p, '#b9b2a4', x, 0.94, 20.66, 22.58, i); }
  }
  // gutter over the consoles with a row of lions
  p.run([[0, 0], [L, 0]], [[0.8, 24.0], [0.9, 24.04], [0.9, 24.16], [0.96, 24.22], [1.0, 24.8], [1.08, 24.9], [1.14, 25.08], [1.14, 25.14], [-0.5, 25.2]], m);
  for (let i = 0; i < 9; i++) mask(p, lion, i === 0 ? 0.28 : i === 8 ? L - 0.28 : 1.32 + (i - 1) * 1.71, 24.52, 0.98, 0.44, true);
  // big dormers of zinc
  const zinc: Mat = 'metal#8e979a';
  arched(p, zinc, 1.55, 2.5, 25.1, 0.75, 0.55, -0.15, 3.2);
  arched(p, zinc, 6.45, 5.1, 25.1, 0.85, 0.85, -0.15, 3.6, 3);
  arched(p, zinc, 11.35, 2.5, 25.1, 0.75, 0.55, -0.15, 3.2);
}

/** head of a pilaster or column in two rows of leaves, w wide, from y up, at most z out */
export function leaves(p: Part, m: Mat, x: number, y: number, h: number, z: number, w: number): void {
  p.box(m, x - w * 0.42, x + w * 0.42, y, y + h * 0.8, 0, z - 0.05);
  p.box(m, x - w * 0.62, x + w * 0.62, y + h * 0.84, y + h, 0, z + 0.08);
  p.detail(0.09, () => {
    for (const [n, a, b] of [[4, 0, 0.45], [3, 0.3, 0.8]]) for (let i = 0; i < n; i++) { const u = x + (i / (n - 1) - 0.5) * w * 0.86; p.limb(m, [u, y + a * h, z - 0.06], [u + (u - x) * 0.18, y + b * h, z + 0.05], w * 0.13, w * 0.09, 5); }
    for (const s of [-1, 1]) p.arc(m, x + s * w * 0.5, y + h * 0.7, 0.01, h * 0.16, 0, z + 0.06, 0, Math.PI * 2, 10);
  });
}

/** gilt head in a ring between two cut stones */
function roundel(p: Part, m: Mat, gilt: Mat, x: number, y: number, z: number): void {
  p.arc(m, x, y, 0.19, 0.27, z, z + 0.05, 0, Math.PI * 2, 18);
  mask(p, gilt, x, y, z + 0.01, 0.36, true);
  for (const s of [-1, 1]) p.prism(m, s > 0 ? [[x + 0.33, y - 0.1], [x + 0.62, y - 0.1], [x + 0.62, y + 0.1], [x + 0.33, y + 0.1]] : [[x - 0.62, y - 0.1], [x - 0.33, y - 0.1], [x - 0.33, y + 0.1], [x - 0.62, y + 0.1]], z, z + 0.05);
}

/** number 7: consoles in pairs of sizes carry the eaves, heads over the windows, carved panels on the pilasters */
export function house7(p: Part, { m }: Place): void {
  const L = 16.35, n = 5, step = 3.2, x0 = (L - step * (n - 1)) / 2;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step;
    for (const [y, h] of [[19.62, 0.55], [23.42, 0.44]]) { p.box(m, x - 0.2, x + 0.2, y - h * 0.62, y + h * 0.62, 0, 0.14); mask(p, m, x, y, 0.14, h, i % 2 === 0); }
    // plants hang from the windows over the shops
    p.box('#3f3b36', x - 0.62, x + 0.62, 6.42, 6.62, 0.2, 0.48);
    // single leaves, thick at the box, few at the tips of the shoots
    const luck = (n: number) => { const v = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
    for (let k = 0; k < 118; k++) {
      const shoot = Math.floor(luck(k) * 17), long = 0.25 + luck(shoot + 500) * 0.75, t = luck(k + 900) ** 1.3, u = x - 0.64 + shoot * 0.08 + (luck(k + 50) - 0.5) * 0.14;
      const [v, z] = [6.74 - t * long * 0.95 + luck(k + 70) * 0.06, 0.5 + Math.sin(Math.min(1, t * 3) * 1.57) * 0.09 + (luck(k + 120) - 0.5) * 0.08], a = luck(k + 200) * 6.28, r = 0.035 + luck(k + 300) * 0.035, tilt = (luck(k + 400) - 0.5) * 0.08;
      const at = (e: number, q: number): V3 => [u + Math.cos(a + e) * r * q, v + Math.sin(a + e) * r * q, z + Math.sin(e) * tilt];
      p.quad(['#4b5d38', '#5d7044', '#3d4c30', '#6b7a4c', '#55683f'][k % 5], at(0, 1.3), at(1.57, 0.6), at(3.14, 1.3), at(4.71, 0.6), 0.8 + luck(k + 600) * 0.4);
    }
  }
  // the field round each arch, and carved panels on the pilasters beside it
  for (let i = 0; i < n; i++) { const x = x0 + i * step; for (const s of [-1, 1]) p.detail(0.1, () => { rosette(p, m, x + s * 0.72, 14.12, 0.02, 0.17); p.limb(m, [x + s * 0.5, 14.28, 0.03], [x + s * 0.86, 13.86, 0.03], 0.05, 0.03, 5); }); }
  for (let i = 0; i <= n; i++) {
    const x = Math.max(0.31, Math.min(L - 0.31, x0 + (i - 0.5) * step));
    stamp(p, `k7 panel${m}`, x, 0, 0, (q) => {
      for (const [a, b] of [[13.05, 13.45], [13.6, 14.95], [15.08, 15.4]]) { frame(q, m, -0.24, 0.24, a, b, 0.18, 0.05, 0.04); if (b - a < 0.6) q.detail(0.1, () => { for (const k of [-1, 1]) q.arc(m, k * 0.1, (a + b) / 2, 0.03, 0.08, 0.18, 0.23, 0, Math.PI * 2, 10); }); }
      q.detail(0.12, () => { shield(q, m, 0, 14.42, 0.18, 0.34, 0.4); rosette(q, m, 0, 13.92, 0.18, 0.13); q.limb(m, [0, 13.66, 0.2], [0, 14.9, 0.2], 0.03, 0.02, 5); for (const k of [-1, 1]) for (const y of [13.75, 14.05, 14.7]) q.limb(m, [0, y, 0.2], [k * 0.17, y + 0.14, 0.2], 0.035, 0.02, 5); });
      ledge(q, m, -0.31, 0.31, 0.18, [[0, 15.44], [0.06, 15.5], [0.06, 15.6], [0, 15.64]]);
    });
  }
  // running waves over the second storey
  p.detail(0.09, () => { const n = 54, w = L / n; for (let i = 0; i < n; i++) { const c = (i + 0.5) * w, at = (t: number, r: number): V3 => [c + 0.02 + Math.cos(t) * r, 16.27 + Math.sin(t) * r, 0.05]; for (let k = 0; k < 8; k++) { const [a, b] = [-2.6 + k * 0.72, -1.88 + k * 0.72], [u, v] = [0.125 - k * 0.011, 0.114 - k * 0.011], e = 0.042 - k * 0.002; p.quad(m, at(a, u - e), at(a, u), at(b, v), at(b, v - e)); } p.quad(m, [c - w * 0.6, 16.14, 0.05], [c + 0.05, 16.14, 0.05], [c + 0.0, 16.18, 0.05], [c - w * 0.5, 16.18, 0.05]); } p.box(m, 0, L, 16.12, 16.15, 0, 0.05); p.box(m, 0, L, 16.4, 16.43, 0, 0.05); });
  // large consoles stand over the pilasters
  for (let i = 0; i <= n; i++) { const x = Math.max(0.42, Math.min(L - 0.42, x0 + (i - 0.5) * step)); stamp(p, `k7 console${m}`, x, 0, 0, (q) => { bracket(q, m, 0, 23.75, 25.2, 0.02, 0.72, 0.36); ledge(q, m, -0.24, 0.24, 0.1, [[0, 23.5], [0.06, 23.56], [0.06, 23.68], [0, 23.74]]); }); }
  p.detail(0.09, () => along(p, [[0, 0], [L, 0]], 0.3, `k7 beads${m}`, 20.16, 0.02, (q) => q.ball(m, [0, 0, 0.03], 0.055, 5)));
}

// ---------------------------------------------------------------- numbers 3 to 17

const IRON: Mat = 'iron#22252a', SLATE: Mat = '#5d666e', PANE = '#33424a';

/** opening with panes: joins `wins` of a wall and draws what is in it */
const glaze = (p: Part, sash: Mat, wins: Win[], cols: number, rows: number, deep = 0.3): void => { for (const w of wins) p.pane(w, -deep, sash, cols, rows, 0.06, PANE); };

/** wall with windows one above the other */
function high(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], deep: number): void {
  const floors = [...new Set(wins.map((w) => w.lo))].sort((a, b) => a - b);
  let y = y0;
  floors.forEach((lo, i) => { const top = i + 1 < floors.length ? floors[i + 1] - 0.05 : y1; p.wall(m, x0, x1, y, top, wins.filter((w) => w.lo === lo), 0, deep); y = top; });
}

/** number 3: green rails before the tall windows over the shops */
export function rails3(p: Part, l: number, n: number, w = 1.5): void {
  for (let i = 0; i < n; i++) { const x = ((i + 0.5) * l) / n; p.railing('iron#2f5f50', x - w / 2, x + w / 2, 7.38, 0.95, 0.06, 0.13, 0.024); }
}

/** number 9: two oriels of three sides over three storeys, between them a balcony and a pane of its own width */
export function house9(p: Part, { m }: Place): void {
  const L = 22, sash: Mat = 'sash#2c2e30', wall: Mat = '#dcdad4';
  const [y0, y1] = [8.5, 20.9];
  for (const c of [0.25 * L, 0.75 * L]) {
    const foot: Pt2[] = [[c - 1.75, 0], [c - 1.05, 0.85], [c + 1.05, 0.85], [c + 1.75, 0]];
    for (let i = 0; i < 3; i++) p.on(foot[i], foot[i + 1], (q, l) => {
      const front = i === 1, [lo, hi] = [[8.8, 13.2, 17.2], [12.1, 15.75, 19.55]];
      const wins = lo.map((v, k): Win => ({ x: l / 2, w: k ? (front ? 1.15 : 0.62) : front ? 1.8 : 0.8, lo: v, hi: hi[k] }));
      high(q, wall, 0, l, y0, y1, wins, 0.2);
      wins.forEach((w, k) => { glaze(q, sash, [w], front && k ? 2 : 1, k ? 1 : 0, 0.16); if (k) frame(q, m, w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1, w.lo - 0.1, w.hi + 0.1, 0, 0.1, 0.05); });
      if (front) { q.railing(IRON, 0, l, 21.1, 0.9, -0.05, 0.13, 0.022); frame(q, m, 0.25, l - 0.25, 16.2, 16.95, 0, 0.05, 0.04); } else q.railing(IRON, 0, l, 21.1, 0.9, -0.05, 0.13, 0.022);
    });
    // foot like a shell, mouldings at each floor
    p.run(foot, [[-0.85, 7.95], [-0.7, 8.02], [-0.3, 8.2], [-0.02, 8.42], [0.1, 8.48], [0.1, 8.62], [0, 8.66]], m);
    for (const [a, b, d] of [[12.4, 12.95, 0.2], [16.0, 16.3, 0.08], [20.55, 21.1, 0.24]]) p.run(foot, [[0, a], [d * 0.4, a + 0.05], [d * 0.5, a + (b - a) * 0.5], [d, a + (b - a) * 0.65], [d, b], [-0.9, b + 0.03]], m);
  }
  // wide balcony between them on a moulded slab
  p.run([[7.35, 0], [7.35, 0.75], [14.65, 0.75], [14.65, 0]], [[-0.5, 12.3], [-0.2, 12.45], [0, 12.62], [0.08, 12.72], [0.08, 12.95], [-0.75, 12.97]], m);
  p.railing(IRON, 7.4, 14.6, 12.97, 0.95, 0.74, 0.13, 0.022);
  // Greek key under the cornice
  fret(p, m, 0.2, L - 0.2, 23.15, 0.24);
}
/** ribbon of right angles */
function fret(p: Part, m: Mat, x0: number, x1: number, y: number, h: number): void {
  const n = Math.round((x1 - x0) / (h * 1.5)), s = (x1 - x0) / n, t = h * 0.14;
  p.detail(0.08, () => { for (let i = 0; i < n; i++) { const x = x0 + i * s; p.box(m, x, x + s, y, y + t, 0, 0.03); p.box(m, x, x + t, y, y + h, 0, 0.03); p.box(m, x, x + s * 0.68, y + h - t, y + h, 0, 0.03); p.box(m, x + s * 0.68 - t, x + s * 0.68, y + h * 0.4, y + h, 0, 0.03); } });
}

/** number 9: the corner, slightly round, one window in each storey */
export function corner9(p: Part, { m }: Place): void {
  const chord = 3.86, sag = 0.34, r = (chord * chord / 4 + sag * sag) / (2 * sag), l = r * Math.asin(chord / 2 / r) * 2, h = l / 2;
  const f = new Part(), sash: Mat = 'sash#2c2e30';
  const low: Win[] = [{ x: 0, w: 3.0, lo: 5.1, hi: 7.7 }, { x: 0, w: 3.1, lo: 8.8, hi: 12.1 }];
  const upper: Win[] = [{ x: 0, w: 1.4, lo: 13.2, hi: 15.85 }, { x: 0, w: 1.5, lo: 17.2, hi: 19.6 }, { x: 0, w: 1.3, lo: 21.45, hi: 23.05 }];
  f.wall('#c9c8c4', -h, h, 4.9, 7.95, [low[0]], 0, 0.3);
  high(f, '#dcdad4', -h, h, 7.95, 24.4, [low[1], ...upper], 0.3);
  glaze(f, sash, low, 3, 0, 0.12); glaze(f, sash, upper, 2, 1, 0.24);
  frame(f, 'sash#2c2e30', -1.62, 1.62, 8.72, 12.18, 0, 0.08, 0.05);
  for (const w of upper) frame(f, m, w.x - w.w / 2 - 0.16, w.x + w.w / 2 + 0.16, w.lo - 0.16, w.hi + 0.16, 0, 0.16, 0.08);
  crown(f, m, -1.05, 1.05, 16.0, 16.3, 0, 0.2);
  crown(f, m, -1.1, 1.1, 19.85, 20.1, 0, 0.24);
  for (const s of [-1, 1]) f.prism(m, s > 0 ? [[1.3, 20.1], [1.3, 20.2], [0, 20.68], [0, 20.56]] : [[0, 20.56], [0, 20.68], [-1.3, 20.2], [-1.3, 20.1]], 0, 0.26);
  const band = (a: number, b: number, d: number) => f.run([[-h, 0], [h, 0]], [[0, a], [d * 0.3, a], [d * 0.5, a + (b - a) * 0.36], [d, a + (b - a) * 0.68], [d, a + (b - a) * 0.9], [0, b]], m);
  band(7.9, 8.5, 0.26); band(12.4, 12.95, 0.3); band(16.3, 16.6, 0.1); band(20.85, 21.25, 0.22);
  f.run([[-h, 0], [h, 0]], [[0, 23.29], [0.09, 23.35], [0.09, 23.45], [0.045, 23.48], [0.24, 24.0], [0.48, 24.08], [0.48, 24.27], [0.54, 24.4], [0.6, 24.52], [0.6, 24.6], [0.64, 24.63], [-1.2, 24.7]], m);
  f.detail(0.12, () => { for (let i = 0; i < 9; i++) f.box(m, -h + 0.12 + i * 0.42, -h + 0.32 + i * 0.42, 23.8, 24.02, 0.03, 0.22); });
  f.run([[-h, 0], [h, 0]], [[-0.6, 4.9], [0, 4.9]], '#c9c8c4');
  bend(p, f, chord / 2, sag - r, r, 0, 0.8);
}

/** number 11: carved piers in the attic storey, scrolls of iron before the panes, a steep slope of slate on top */
export function house11(p: Part, { m }: Place, l: number, axes: number[], piers: number[]): void {
  axes.forEach((x, i) => {
    const wide = i % 2 === 1, w = wide ? 4.25 : 2.05;
    for (const [y, h] of [[8.62, 0.62], [13.12, 0.72], [16.72, 0.72]]) { p.box(IRON, x - w / 2, x + w / 2, y + h, y + h + 0.05, 0.04, 0.1); scrollwork(p, IRON, x - w / 2, x + w / 2, y, y + h, 0.07, h * 0.86); }
    // field under the panes of the upper floor
    frame(p, m, x - w / 2 + 0.05, x + w / 2 - 0.05, 15.78, 16.45, 0, 0.07, 0.04);
    // small columns between the arches
    const n = wide ? 3 : 2, v = wide ? (3.3 + 0.24) / 3 : (2 + 0.24) / 2;
    for (let k = 1; k < n; k++) post(p, m, x + (k - n / 2) * v, 0.06, 20.95, 22.32, 0.09, 8, 0.16);
  });
  for (const x of [0.36, ...piers, l - 0.36]) stamp(p, `k11 pier${m}`, x, 0, 0, (q) => {
    q.box(m, -0.3, 0.3, 20.7, 23.5, 0, 0.12);
    frame(q, m, -0.23, 0.23, 20.95, 23.2, 0.12, 0.05, 0.04);
    q.detail(0.1, () => { rosette(q, m, 0, 22.8, 0.12, 0.14); q.limb(m, [0, 21.15, 0.13], [0, 22.6, 0.13], 0.03, 0.02, 5); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) q.limb(m, [0, 21.2 + k * 0.33, 0.13], [s * 0.15, 21.42 + k * 0.33, 0.14], 0.045, 0.02, 5); });
    ledge(q, m, -0.3, 0.3, 0.12, [[0, 23.36], [0.06, 23.42], [0.06, 23.55], [0, 23.6]]);
  });
  // parapet, slate slope and the dormers in it
  p.box(m, 0, l, 25.05, 25.75, 0.05, 0.3); p.box('metal#8b9290', 0, l, 25.75, 25.8, 0, 0.36);
  p.quad(SLATE, [0, 25.8, 0.34], [l, 25.8, 0.34], [l, 29.95, 0.07], [0, 29.95, 0.07]);
  p.detail(0.1, () => { for (let k = 1; k < 13; k++) { const y = 25.8 + k * 0.32, z = 0.345 - (k * 0.32 * 0.27) / 4.15; p.box('#4d565d', 0, l, y, y + 0.025, z - 0.02, z + 0.012); } });
  p.box('metal#8b9290', 0, l, 29.92, 30.05, -0.3, 0.16);
  if (l > 20) for (const x of [4.2, 11.2]) {
    for (const [a, b, d] of [[1.05, 1.4, 0.75], [0.9, 1.05, 0.68]]) p.arc(m, x, 27.2, a, b, 0, d, 0, Math.PI, 16);
    for (const s of [-1, 1]) p.box(m, x + s * 1.15 - 0.25, x + s * 1.15 + 0.25, 25.2, 27.2, 0, 0.7, true);
    p.pane({ x, w: 1.8, lo: 25.6, hi: 28.1, arch: true }, 0.4, 'sash#26282a', 2, 1, 0.06, PANE);
  }
  // strip of glass in the slope
  const at = l > 20 ? 18.5 : 6.4, w = l > 20 ? 5.2 : 3.2;
  p.box('metal#596066', at - w / 2 - 0.1, at + w / 2 + 0.1, 26.7, 28.75, 0, 0.42, true);
  p.flat('glass#2c353b', at - w / 2, at + w / 2, 26.85, 28.6, 0.43);
  for (let i = 0; i <= 5; i++) { const x = at - w / 2 + (i * w) / 5; p.box('metal#596066', x - 0.03, x + 0.03, 26.85, 28.6, 0.42, 0.46); }
}

/** number 11: the round tower on the corner */
export function tower11(p: Part, { m }: Place): void {
  const r = 2.4, cx = 2.3, cz = 0.25, wall: Mat = '#d3cec5', sash: Mat = 'sash#26282a', deg = (r * Math.PI) / 180, end = 100 * deg;
  const f = new Part();
  const at = [-52, 0, 52].map((a) => a * deg), wins: Win[] = [];
  for (const x of at) wins.push({ x, w: 1.02, lo: 9.35, hi: 11.75 }, { x, w: 1.02, lo: 13.3, hi: 15.6 }, { x, w: 1.02, lo: 16.75, hi: 18.95 }, { x, w: 0.86, lo: 20.95, hi: 22.7, arch: true });
  high(f, wall, -end, end, 8.1, 25.0, wins, 0.3);
  glaze(f, sash, wins, 1, 0, 0.26);
  for (const w of wins) {
    if (w.arch) { archivolt(f, m, w.x, w.hi - w.w / 2, [[w.w / 2, w.w / 2 + 0.1, 0.05], [w.w / 2 + 0.1, w.w / 2 + 0.18, 0.1]]); continue; }
    frame(f, m, w.x - 0.61, w.x + 0.61, w.lo - 0.1, w.hi + 0.1, 0, 0.1, 0.05);
    scrollwork(f, IRON, w.x - 0.5, w.x + 0.5, w.lo + 0.02, w.lo + 0.68, 0.06, 0.55);
  }
  for (const a of [-78, -26, 26, 78]) {
    const x = a * deg;
    f.box(m, x - 0.24, x + 0.24, 9.1, 12.1, 0, 0.09);
    pilaster(f, m, x, 0.46, 13.0, 19.7, 0, 0.15, 'corinthian');
    stamp(f, `k11 carved${m}`, x, 0, 0.15, (q) => { mask(q, m, 0, 18.4, 0, 0.46, true); q.detail(0.12, () => { for (let k = 0; k < 4; k++) for (const s of [-1, 1]) q.limb(m, [0, 17.95 - k * 0.26, 0.02], [s * 0.16, 18.12 - k * 0.26, 0.04], 0.06, 0.03, 5); q.limb(m, [0, 18.1, 0.02], [0, 16.8, 0.02], 0.05, 0.02, 5); }); });
    f.box(m, x - 0.26, x + 0.26, 20.7, 23.5, 0, 0.09); frame(f, m, x - 0.2, x + 0.2, 20.95, 23.2, 0.09, 0.05, 0.04);
    f.detail(0.1, () => { rosette(f, m, x, 22.75, 0.09, 0.13); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) f.limb(m, [x, 21.2 + k * 0.33, 0.1], [x + s * 0.13, 21.42 + k * 0.33, 0.11], 0.045, 0.02, 5); });
  }
  for (let i = -5; i <= 5; i++) { const x = i * 18.5 * deg; bracket(f, m, x, 23.7, 24.5, 0.03, 0.55, 0.2); f.box(m, x - 0.13, x + 0.13, 24.45, 24.5, 0.03, 0.6); }
  bend(p, f, cx, cz, r, 0, 0.8);
  const ring = (mat: Mat, prof: Pt2[]) => p.lathe(mat, prof.map(([d, y]): Pt2 => [r + d, y]), cx, cz, 30, -Math.PI * 0.56, Math.PI * 0.56);
  // it swells out of the wall over a ledge of grey metal
  ring('metal#8f9496', [[-0.9, 7.45], [-0.1, 7.6], [0.28, 7.75], [0.3, 8.05], [0.05, 8.15]]);
  ring(m, [[0.05, 8.12], [0.12, 8.2], [0.02, 8.5], [0, 9.0], [0.08, 9.06], [0.08, 9.16], [0, 9.2]]);
  ring(m, [[0, 12.2], [0.1, 12.25], [0.14, 12.5], [0.3, 12.66], [0.32, 12.86], [0, 13.0]]);
  ring(m, [[0, 19.65], [0.1, 19.7], [0.1, 20.05], [0.18, 20.12], [0.36, 20.3], [0.38, 20.5], [0, 20.68]]);
  ring(m, [[0, 23.5], [0.09, 23.56], [0.09, 23.66], [0.045, 23.7], [0.045, 24.5], [0.62, 24.51], [0.62, 24.7], [0.7, 24.78], [0.78, 24.94], [0.8, 25.0], [0.1, 25.1], [0.1, 26.15], [0.2, 26.2], [0.2, 26.32], [0.04, 26.36]]);
  ring(SLATE, [[0.12, 26.34], [0.1, 28.2], [0.07, 29.7]]);
  ring('metal#8b9290', [[0.07, 29.66], [0.2, 29.72], [0.2, 29.9], [0, 30.1], [-2.35, 30.5]]);
}

/** number 13-15: small pilasters in pairs beside the windows of the first floor */
export function house13(p: Part, { m }: Place): void {
  const xs = [...Array.from({ length: 5 }, (_, i) => 1.55 + i * 2.3), ...Array.from({ length: 5 }, (_, i) => 14.05 + i * 2.3)];
  xs.forEach((x, i) => {
    for (const s of [-1, 1]) stamp(p, `k13 pil${m}`, x + s * 0.86, 0, 0, (q) => {
      q.box(m, -0.15, 0.15, 8.98, 9.2, 0, 0.17); q.box(m, -0.115, 0.115, 9.2, 11.45, 0, 0.12);
      ledge(q, m, -0.115, 0.115, 0.12, [[0, 11.18], [0.03, 11.2], [0.03, 11.25], [0, 11.28]]); ledge(q, m, -0.13, 0.13, 0.12, [[0, 11.42], [0.07, 11.5], [0.07, 11.6], [0, 11.6]]);
      q.detail(0.05, () => { for (const k of [-0.055, 0, 0.055]) q.box(m, k - 0.012, k + 0.012, 9.3, 11.1, 0.12, 0.135); });
    });
    ledge(p, m, x - 1.02, x + 1.02, 0, [[0, 11.58], [0.17, 11.6], [0.17, 11.72], [0.24, 11.8], [0.24, 11.9], [0, 11.95]]);
    // sills of the two upper floors stand on small brackets
    for (const y of [16.98, 20.78]) for (const s of [-1, 1]) if (y < 20 || i % 1 === 0) p.box(m, x + s * 0.56 - 0.06, x + s * 0.56 + 0.06, y - 0.34, y - 0.02, 0, 0.13);
  });
  // where the two halves meet
  p.box('#8d877a', 12.385, 12.415, 8.98, 23.3, 0, 0.012);
}

const BLUE: Mat = '#5d6494', CHINA: Mat = '#d8d6d0', PLUM: Mat = '#7d565a', WINE: Mat = '#7e5a64';
/** strip of painted tiles: blue with white lozenges in a row, a white seam at both sides */
function tiles(p: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const [w, h] = [x1 - x0, y1 - y0], up = h > w, t = Math.min(w, h), n = Math.max(1, Math.round((up ? h : w) / (t * 0.9))), s = (up ? h : w) / n;
  p.flat(CHINA, x0, x1, y0, y1, z);
  p.flat(BLUE, x0 + (up ? t * 0.1 : 0), x1 - (up ? t * 0.1 : 0), y0 + (up ? 0 : t * 0.1), y1 - (up ? 0 : t * 0.1), z + 0.004);
  p.detail(0.09, () => {
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * s, [x, y] = up ? [(x0 + x1) / 2, y0 + c] : [x0 + c, (y0 + y1) / 2], a = t * 0.34, b = Math.min(s * 0.46, t * 0.42), [u, v] = up ? [a, b] : [b, a];
      p.quad(CHINA, [x, y - v, z + 0.01], [x + u, y, z + 0.01], [x, y + v, z + 0.01], [x - u, y, z + 0.01]);
      p.quad(i % 2 ? WINE : BLUE, [x, y - v * 0.45, z + 0.015], [x + u * 0.45, y, z + 0.015], [x, y + v * 0.45, z + 0.015], [x - u * 0.45, y, z + 0.015]);
    }
  });
}
/** pilaster faced with tiles, blue and white head */
function tiled(p: Part, m: Mat, x: number, y0: number, y1: number, w: number): void {
  stamp(p, `tiled${m}${w}${y0}${y1}`, x, 0, 0, (q) => {
    q.box(m, -w / 2, w / 2, y0, y1, 0, 0.13); q.box(m, -w / 2 - 0.05, w / 2 + 0.05, y0, y0 + 0.2, 0, 0.18);
    tiles(q, -w * 0.32, w * 0.32, y0 + 0.28, y1 - 0.56, 0.133);
    q.box(CHINA, -w / 2 - 0.02, w / 2 + 0.02, y1 - 0.42, y1 - 0.09, 0, 0.17);
    q.detail(0.08, () => { for (const s of [-1, 0, 1]) q.limb(BLUE, [s * w * 0.32, y1 - 0.4, 0.17], [s * w * 0.42, y1 - 0.14, 0.2], 0.045, 0.03, 5); for (const s of [-1, 1]) q.arc(m, s * w * 0.5, y1 - 0.17, 0.02, 0.08, 0, 0.22, 0, Math.PI * 2, 10); });
    q.box(m, -w / 2 - 0.07, w / 2 + 0.07, y1 - 0.09, y1, 0, 0.23);
    ledge(q, m, -w / 2, w / 2, 0.13, [[0, y1 - 0.5], [0.04, y1 - 0.47], [0.04, y1 - 0.43], [0, y1 - 0.4]]);
  });
}
/** beam over pilasters with a frieze of rosettes between blocks and a cornice with teeth */
function beam(p: Part, m: Mat, a: number, b: number, y0: number, y1: number, d: number): void {
  const f0 = y0 + (y1 - y0) * 0.12, f1 = y0 + (y1 - y0) * 0.48, n = Math.max(3, Math.round((b - a) / 0.46)), s = (b - a) / n;
  p.box(m, a, b, y0, f1, 0, 0.17); ledge(p, m, a, b, 0.17, [[0, f0 - 0.05], [0.04, f0 - 0.03], [0.04, f0 + 0.02], [0, f0 + 0.03]]);
    p.detail(0.1, () => { for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * s, y = (f0 + f1) / 2 + 0.01; const r = Math.min(0.13, (f1 - f0) * 0.4); if (i % 4 === 0) for (const k of [-1, 0, 1]) p.box(BLUE, x + 0.06 + k * 0.07 - 0.02, x + 0.06 + k * 0.07 + 0.02, y - r, y + r, 0.17, 0.2); else { p.arc(BLUE, x + 0.06, y, r * 0.72, r, 0.17, 0.2, 0, Math.PI * 2, 12); rosette(p, CHINA, x + 0.06, y, 0.175, r * 0.6); } } });
  crown(p, m, a, b, f1, y1, 0.17, d);
  p.detail(0.09, () => { const k = Math.round((b - a) / 0.17); for (let i = 0; i < k; i++) { const x = a + ((i + 0.5) * (b - a)) / k; p.box(m, x - 0.045, x + 0.045, f1 + (y1 - f1) * 0.34, f1 + (y1 - f1) * 0.56, 0.17, 0.33); } });
}
/** balusters in brown and blue between posts with a white head on blue */
function heads(p: Part, m: Mat, posts: number[], y0: number, y1: number, z: number): void {
  const h = y1 - y0;
  p.box(m, posts[0] - 0.24, posts[posts.length - 1] + 0.24, y0, y0 + 0.1, 0, z + 0.14); p.box(m, posts[0] - 0.26, posts[posts.length - 1] + 0.26, y1 - 0.1, y1, 0, z + 0.17);
  posts.forEach((x, i) => {
    p.box(m, x - 0.23, x + 0.23, y0 + 0.1, y1 - 0.1, 0, z + 0.1);
    p.box(CHINA, x - 0.19, x + 0.19, (y0 + y1) / 2 - 0.19, (y0 + y1) / 2 + 0.19, z + 0.1, z + 0.112); p.box(BLUE, x - 0.165, x + 0.165, (y0 + y1) / 2 - 0.165, (y0 + y1) / 2 + 0.165, z + 0.112, z + 0.12);
    mask(p, '#e6e4dc', x, (y0 + y1) / 2, z + 0.115, 0.26, false);
    if (!i) return;
    const a = posts[i - 1] + 0.23, b = x - 0.23, n = Math.max(1, Math.round((b - a) / 0.2));
    p.flat('#4a4540', a, b, y0 + 0.1, y1 - 0.1, Math.max(0.015, z - 0.14));
    for (let k = 0; k < n; k++) stamp(p, `china${h.toFixed(2)}${k % 2}`, a + ((k + 0.5) * (b - a)) / n, y0 + 0.1, z, (q) => q.lathe(k % 3 ? '#6d5a68' : '#8b8798', [[0.05, 0], [0.04, 0.05], [0.075, (h - 0.2) * 0.32], [0.035, (h - 0.2) * 0.62], [0.05, (h - 0.2) * 0.9], [0.05, h - 0.2]], 0, 0, 8));
  });
}

/** number 17: every window dressed in painted tiles, alone or in pairs under one beam */
export function house17(p: Part, { m }: Place): void {
  const L = 20.6, x = (i: number) => 1.72 + (i * (L - 3.44)) / 6, w = 0.32;
  const single = (c: number, y0: number, lo: number, hi: number, cap: number, top: number, half: number) => {
    for (const s of [-1, 1]) tiled(p, m, c + s * (half + 0.24), lo - 0.06, cap, w);
    p.box(m, c - half - 0.08, c + half + 0.08, hi, cap, 0, 0.07); tiles(p, c - half, c + half, hi + 0.12, cap - 0.14, 0.075);
    beam(p, m, c - half - 0.44, c + half + 0.44, cap, top, 0.34);
    ledge(p, m, c - half - 0.46, c + half + 0.46, 0, [[0, lo - 0.3], [0.2, lo - 0.24], [0.26, lo - 0.16], [0.26, lo - 0.07], [0, lo - 0.04]]);
    if (lo - y0 > 0.7) p.detail(0.06, () => tiles(p, c - half, c + half, y0 + 0.12, lo - 0.38, 0.012));
  };
  const pair = (a: number, b: number, lo: number, hi: number, cap: number, top: number, half: number) => {
    for (const c of [a, b]) { for (const s of [-1, 1]) tiled(p, m, c + s * (half + 0.24), lo - 0.06, cap, w); p.box(m, c - half - 0.08, c + half + 0.08, hi, cap, 0, 0.07); tiles(p, c - half, c + half, hi + 0.12, cap - 0.14, 0.075); }
    const [u, v] = [a + half + 0.42, b - half - 0.42];
    p.box(m, u, v, lo - 0.1, cap, 0, 0.05); frame(p, m, u + 0.05, v - 0.05, lo + 0.05, cap - 0.35, 0.05, 0.07, 0.05);
    const [e, g, c] = [u + 0.13, v - 0.13, (a + b) / 2];
    p.flat(CHINA, e, g, lo + 0.13, cap - 0.43, 0.055);
    p.detail(0.06, () => { tiles(p, c - 0.09, c + 0.09, lo + 0.2, cap - 0.5, 0.06); for (const [s, k] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) rosette(p, k ? WINE : BLUE, c + s * 0.17, lo + 0.5 + k * (cap - lo - 1.4), 0.056, 0.07); });
    rosette(p, WINE, c, (lo + cap) / 2 - 0.1, 0.07, 0.17);
    beam(p, m, a - half - 0.44, b + half + 0.44, cap, top, 0.36);
    ledge(p, m, a - half - 0.46, b + half + 0.46, 0, [[0, lo - 0.3], [0.2, lo - 0.24], [0.26, lo - 0.16], [0.26, lo - 0.07], [0, lo - 0.04]]);
  };
  // first floor
  for (const i of [0, 6]) { single(x(i), 10.9, 11.75, 14.05, 14.62, 15.35, 0.65); gable(p, m, x(i), 15.37, 1.3, 0.62); }
  single(x(3), 10.9, 11.75, 14.05, 14.62, 15.45, 0.65);
  for (const i of [1, 4]) { pair(x(i), x(i + 1), 11.75, 14.05, 14.68, 15.85, 0.65); heads(p, m, [x(i) - 0.85, (x(i) + x(i + 1)) / 2, x(i + 1) + 0.85], 10.92, 11.7, 0.18); }
  // balcony of stone before the middle
  const c = x(3), [a, b] = [c - 1.45, c + 1.45];
  p.run([[a, 0], [a, 1.0], [b, 1.0], [b, 0]], [[-0.7, 10.5], [-0.1, 10.56], [0, 10.6], [0.08, 10.7], [0.08, 10.88], [-1, 10.9]], m);
  for (const s of [-1, 1]) bracket(p, m, c + s * 1.0, 9.65, 10.52, 0, 0.8, 0.32);
  rails(p, m, a + 0.2, b - 0.2, 10.9, 0.86, 0.9, 0.24, 0.17);
  for (const s of [-1, 1]) { const u = c + s * 1.34; p.box(m, u - 0.14, u + 0.14, 10.9, 11.76, 0.78, 1.04); p.on(s > 0 ? [b - 0.1, 0.8] : [a + 0.1, 0], s > 0 ? [b - 0.1, 0] : [a + 0.1, 0.8], (q, l) => rails(q, m, 0, l, 10.9, 0.86, 0, 0.24, 0.17)); }
  // second floor
  for (const i of [0, 3, 6]) {
    single(x(i), 16.3, 16.72, 18.97, 19.5, 20.12, 0.62);
    const y = 20.14, h = 1.22, rise = 0.62, r = (h * h + rise * rise) / (2 * rise), t = Math.asin(h / r);
    for (const [k, o, d] of [[0, 0.1, 0.36], [0.1, 0.17, 0.46]]) p.arc(m, x(i), y + rise - r, r - 0.17 + k, r - 0.17 + o, 0, d, Math.PI / 2 - t, Math.PI / 2 + t, 14);
    p.prism(PLUM, Array.from({ length: 11 }, (_, k): Pt2 => { const e = -t + (2 * t * k) / 10; return [x(i) - Math.sin(e) * (r - 0.15), y + rise - r + Math.cos(e) * (r - 0.15)]; }), 0, 0.1);
    shield(p, m, x(i), y + 0.27, 0.1, 0.62, 0.46);
    for (let k = -2; k <= 2; k++) p.limb(m, [x(i) + k * 0.06, y + rise - 0.02, 0.32], [x(i) + k * 0.085, y + rise + 0.24 - Math.abs(k) * 0.03, 0.34], 0.03, 0.02, 5);
  }
  for (const i of [1, 4]) pair(x(i), x(i + 1), 16.72, 18.97, 19.6, 20.95, 0.62);
  // attic storey: a frame of tiles at both sides of each window, panels of tiles between them
  for (let i = 0; i < 7; i++) {
    for (const s of [-1, 1]) { p.box(m, x(i) + s * 0.79 - 0.12, x(i) + s * 0.79 + 0.12, 21.5, 23.45, 0, 0.1); tiles(p, x(i) + s * 0.79 - 0.07, x(i) + s * 0.79 + 0.07, 21.62, 23.3, 0.104); }
    ledge(p, m, x(i) - 0.92, x(i) + 0.92, 0, [[0, 23.28], [0.12, 23.32], [0.16, 23.42], [0.2, 23.52], [0, 23.55]]);
    tiles(p, x(i) - 0.72, x(i) + 0.72, 23.23, 23.31, 0.125);
    mask(p, m, x(i), 21.2, 0.24, 0.3, true);
    if (i === 6) break;
    const c = (x(i) + x(i + 1)) / 2;
    p.box(m, c - 0.42, c + 0.42, 21.5, 23.45, 0, 0.04); frame(p, m, c - 0.42, c + 0.42, 21.55, 23.4, 0.04, 0.07, 0.05); for (const k of [-1, 0, 1]) tiles(p, c + k * 0.2 - 0.1, c + k * 0.2 + 0.1, 21.7, 23.25, 0.045);
    p.box(m, c - 0.5, c + 0.5, 23.45, 23.55, 0, 0.14);
  }
  // frieze of tiles with a round picture every so often, teeth over it
  tiles(p, 0.05, L - 0.05, 23.68, 23.9, 0.05); tiles(p, 0.05, L - 0.05, 23.9, 24.14, 0.05); tiles(p, 0.05, L - 0.05, 24.14, 24.36, 0.05); p.box(m, 0, L, 23.58, 23.68, 0, 0.09); p.box(m, 0, L, 24.36, 24.46, 0, 0.09);
  for (let i = 0; i < 13; i++) { const u = 1.72 + (i * (L - 3.44)) / 12; p.arc(m, u, 24.02, 0.2, 0.26, 0.05, 0.1, 0, Math.PI * 2, 16); p.arc(WINE, u, 24.02, 0, 0.2, 0.05, 0.075, 0, Math.PI * 2, 16); mask(p, CHINA, u, 24.02, 0.07, 0.24, false); }
  p.detail(0.1, () => { const n = Math.round(L / 0.21); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n; p.box(m, u - 0.055, u + 0.055, 24.48, 24.64, 0, 0.13); } });
}
/** gable over a beam */
function gable(p: Part, m: Mat, x: number, y: number, half: number, rise: number): void {
  p.prism(PLUM, [[x - half + 0.2, y], [x + half - 0.2, y], [x, y + rise - 0.12]], 0, 0.1);
  rosette(p, m, x, y + rise * 0.36, 0.1, 0.15);
  for (const s of [-1, 1]) for (const [lift, thick, d] of [[0, 0.1, 0.4], [0.1, 0.08, 0.5]]) { const o: Pt2[] = [[x + s * half, y + lift - 0.02], [x + s * half, y + lift + thick], [x, y + rise + lift + thick], [x, y + rise + lift - 0.02]]; p.prism(m, s > 0 ? o : o.reverse(), 0, d); }
}

// ---------------------------------------------------------------- numbers 21 to 39

/** bay of three sides, `w` wide at the wall and `f` in front, `d` out; per storey [lo, hi]; its window fills the front, narrow ones the sides */
function oriel(p: Part, m: Mat, wall: Mat, sash: Mat, c: number, [w, f, d]: [number, number, number], y0: number, y1: number, floors: Pt2[], [wide, slim]: Pt2, trim = 0.12): Pt2[] {
  const foot: Pt2[] = [[c - w / 2, 0], [c - f / 2, d], [c + f / 2, d], [c + w / 2, 0]];
  for (let i = 0; i < 3; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const wins = floors.map(([lo, hi]): Win => ({ x: l / 2, w: i === 1 ? wide : slim, lo, hi }));
    high(q, wall, 0, l, y0, y1, wins, 0.2);
    for (const o of wins) { glaze(q, sash, [o], i === 1 ? 2 : 1, 0, 0.16); frame(q, m, o.x - o.w / 2 - trim, o.x + o.w / 2 + trim, o.lo - trim, o.hi + trim, 0, trim, 0.06); }
  });
  return foot;
}
/** slope of slate over the eaves from (y0, z0) to (y1, z1) */
function slope(p: Part, x0: number, x1: number, y0: number, z0: number, y1: number, z1: number, m: Mat = SLATE): void {
  p.quad(m, [x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1]);
  p.detail(0.1, () => { const n = Math.round((y1 - y0) / 0.32); for (let k = 1; k < n; k++) { const y = y0 + ((y1 - y0) * k) / n, z = z0 + ((z1 - z0) * k) / n; p.box('#4d565d', x0, x1, y, y + 0.025, z - 0.02, z + 0.012); } });
}

/** number 21-23: dark stone between the windows of each storey, a thin dark gutter */
export function house21(p: Part): void {
  const L = 29.7, n = 6, step = L / n, dark: Mat = '#53565a', rail: Mat = 'iron#2c2f33';
  for (const y of [12.45, 15.7, 18.95, 22.2]) for (let i = 0; i <= n; i++) {
    const a = i === 0 ? 0.35 : (i - 0.5) * step + 1.62, b = i === n ? L - 0.35 : (i + 0.5) * step - 1.62;
    p.box(dark, a, b, y, y + 2.15, 0, 0.03);
  }
  // storey set back behind an iron rail over the panes of the café
  p.box('#8b8d8d', 0, L, 8.05, 8.4, 0, 0.32, true);
  p.railing(rail, 0.05, L - 0.05, 8.4, 0.95, 0.27, 0.14, 0.022);
  for (let i = 0; i <= n * 2; i++) { const x = Math.min(L - 0.16, Math.max(0.16, (i * L) / (n * 2))); p.box('#3c3f43', x - 0.12, x + 0.12, 8.4, 11.5, 0, 0.22); }
  for (let i = 0; i <= 18; i++) { const x = Math.min(L - 0.05, Math.max(0.05, (i * L) / 18)); p.box('metal#a7a59c', x - 0.045, x + 0.045, 4.5, 8.05, 0, 0.12); }
  p.box('#a4a5a3', 0, L, 11.5, 11.72, 0, 0.42, true); p.box('#8b8d8d', 0, L, 11.72, 11.9, 0, 0.3, true);
  p.box('metal#3a3e43', 0, L, 25.12, 25.34, -0.4, 0.42, true); p.box('metal#4c5056', 0, L, 25.0, 25.12, 0, 0.12);
}

/** number 25: panels of light sheet with ribbons of glass that run round the corner */
export function house25(p: Part, l: number, shift: number): void {
  const seam: Mat = '#8f8e94', n = Math.round(l / 1.35);
  p.detail(0.14, () => { for (let i = 1; i < n; i++) for (const [a, b] of [[4.3, 5.35], [7.75, 8.8], [10.95, 12.05], [14.2, 15.3], [17.45, 18.55], [20.75, 21.4], [24.15, 24.6]]) p.box(seam, (i * l) / n - 0.012, (i * l) / n + 0.012, a, b, 0, 0.012); });
  for (const y of [7.72, 10.92, 14.17, 17.42, 20.72, 24.12]) p.box('metal#9b9aa1', shift, l, y, y + 0.08, 0, 0.14);
  p.box('metal#a5a4ab', 0, l, 24.6, 24.75, -0.4, 0.2, true);
}

/** stone front of Peek & Cloppenburg from x0 to x1: `n` openings a yard deep in each of four storeys */
function grid(p: Part, x0: number, x1: number, n: number): void {
  const stone: Mat = '#d3cec4', step = (x1 - x0) / n, sash: Mat = 'sash#3d3a36', deep = 1.05;
  const floors = [5.95, 10.95, 15.95, 20.95], w = Math.min(4.2, step - 1.6);
  const all: Win[] = [];
  floors.forEach((lo, k) => {
    const [a, b] = [k ? lo - 0.8 : 4.4, k < 3 ? lo + 4.2 : 25.85], wins = Array.from({ length: n }, (_, i): Win => ({ x: x0 + (i + 0.5) * step, w, lo, hi: lo + 3.45 }));
    p.wall(stone, x0, x1, a, b, wins, 0, deep); all.push(...wins);
    for (const o of wins) { p.pane({ ...o, lo: o.lo + 0.02 }, -deep + 0.05, sash, k === 3 ? 1 : 2, 0, 0.05, PANE); p.box('#5b564e', o.x - w / 2, o.x + w / 2, lo - 0.02, lo + 0.02, -deep, -0.02); }
  });
  // courses of different height, butt joints where they fall
  p.detail(0.12, () => {
    const line: Mat = '#b3aca0';
    for (let y = 4.75, k = 0; y < 25.6; y += [0.42, 0.3, 0.55, 0.36][k++ % 4]) {
      let x = x0;
      for (const o of all.filter((v) => v.lo < y && v.hi > y)) { p.flat(line, x, o.x - w / 2, y, y + 0.018, 0.006); x = o.x + w / 2; }
      p.flat(line, x, x1, y, y + 0.018, 0.006);
      for (let i = 0; i < n * 2; i++) { const u = x0 + ((i + ((k * 0.618) % 1)) * (x1 - x0)) / (n * 2); if (!all.some((v) => Math.abs(v.x - u) < w / 2 + 0.1 && v.lo - 0.4 < y && v.hi > y)) p.flat(line, u, u + 0.016, y, y + 0.36, 0.006); }
    }
  });
  p.box('metal#8d8b86', x0, x1, 25.85, 25.95, -1.0, 0.03, true);
}
/** a storey of the corner house: lights in groups between piers */
function lightsRow(p: Part, wall: Mat, m: Mat, x0: number, x1: number, y0: number, y1: number, lo: number, hi: number, groups: Array<[number, number[]]>, post: number): void {
  const wins: Win[] = [];
  for (const [c, ws] of groups) { const all = ws.reduce((a, b) => a + b, 0) + post * (ws.length - 1); let x = c - all / 2; for (const w of ws) { wins.push({ x: x + w / 2, w, lo, hi }); x += w + post; } }
  p.wall(wall, x0, x1, y0, y1, wins, 0, 0.26);
  for (const o of wins) p.pane(o, -0.22, 'sash#dcd9d0', o.w > 1 ? 2 : 1, 0, 0.055, PANE);
  for (const [c, ws] of groups) { const half = (ws.reduce((a, b) => a + b, 0) + post * (ws.length - 1)) / 2 + 0.1; ledge(p, m, c - half, c + half, 0, [[0, lo - 0.18], [0.12, lo - 0.14], [0.16, lo - 0.04], [0, lo]]); p.box(m, c - half, c + half, hi + 0.02, hi + 0.14, 0, 0.06); }
}
const STOREYS27: Array<[number, number, number, number]> = [[9.3, 13.2, 10.05, 12.2], [13.2, 17.05, 14.0, 16.2], [17.05, 21.2, 17.75, 19.9], [21.2, 24.6, 22.0, 23.75]];
/** number 27 to Himmelpfortgasse, the narrow house beside it and the stone front behind */
export function weltstadtSide(p: Part): void {
  const wall: Mat = '#cfc7b9', m: Mat = '#d5cec1', L = 54.48, a = 38.68, step = (L - a - 1.0) / 4;
  grid(p, 0, 32.7, 5);
  // narrow house: two lights in each storey
  const c = (32.7 + a) / 2, grey: Mat = '#c6c3bc';
  high(p, grey, 32.7, a, 4.4, 26.2, [5.2, 9.5, 13.4, 17.2, 21.0].flatMap((lo) => [-1, 1].map((s): Win => ({ x: c + s * 0.95, w: 1.05, lo, hi: lo + 2.1 }))), 0.26);
  for (const lo of [5.2, 9.5, 13.4, 17.2, 21.0]) for (const s of [-1, 1]) { glaze(p, 'sash#dcd9d0', [{ x: c + s * 0.95, w: 1.05, lo, hi: lo + 2.1 }], 2, 0, 0.22); frame(p, '#d3d0ca', c + s * 0.95 - 0.65, c + s * 0.95 + 0.65, lo - 0.12, lo + 2.22, 0, 0.12, 0.05); }
  p.run([[32.7, 0], [a, 0]], [[0, 24.1], [0.12, 24.2], [0.2, 24.5], [0.45, 24.62], [0.45, 24.8], [0, 24.9]], grey);
  // the house of offices on the corner
  p.box('#d6d0c4', a, L, 4.4, 4.75, 0, 0.03);
  const mid = (i: number) => a + 0.45 + (i + 0.5) * step;
  const groups = [0, 1, 2, 3].map((i): [number, number[]] => [mid(i), [0.62, 1.15, 0.62]]);
  shops27(p, a, L, [0, 1, 2, 3].map(mid), 2.6);
  STOREYS27.forEach(([y0, y1, lo, hi], k) => k === 3 ? lightsRow(p, wall, m, a, L, y0, y1, lo, hi, [0, 1, 2, 3].map((i): [number, number[]] => [mid(i), [0.62, 0.62, 0.62]]), 0.24) : lightsRow(p, wall, m, a, L, y0, y1, lo, hi, groups, 0.16));
  for (let i = 1; i < 4; i++) { const x = a + 0.45 + i * step; for (const [y0, y1] of [[9.35, 12.85], [13.5, 20.3], [21.9, 24.2]]) lesene27(p, m, x, 0.62, y0, y1); }
  for (const x of [a + 0.3, L - 0.45]) for (const [y0, y1] of [[9.35, 12.85], [13.5, 20.3], [21.9, 24.2]]) lesene27(p, m, x, 0.58, y0, y1);
  dormers27(p, a, L, [mid(0), mid(1), mid(2) + 0.6]);
}
function lesene27(p: Part, m: Mat, x: number, w: number, y0: number, y1: number): void {
  p.box(m, x - w / 2, x + w / 2, y0, y1, 0, 0.12);
  ledge(p, m, x - w / 2, x + w / 2, 0.12, [[0, y1 - 0.42], [0.05, y1 - 0.38], [0.05, y1 - 0.3], [0.02, y1 - 0.27], [0.09, y1 - 0.12], [0.09, y1], [0, y1]]);
}
/** two storeys of panes between piers of light stone, bands in white and brown over them */
function shops27(p: Part, x0: number, x1: number, at: number[], w: number): void {
  p.wall('#d6d0c4', x0, x1, 4.75, 8.55, at.map((x) => ({ x, w, lo: 5.0, hi: 8.2 })), 0, 0.3);
  for (const x of at) p.pane({ x, w, lo: 5.0, hi: 8.2 }, -0.26, 'sash#5a3c2c', w > 4 ? 4 : 2, 0, 0.08, PANE);
}
function dormers27(p: Part, x0: number, x1: number, at: number[]): void {
  slope(p, x0, x1, 26.3, 0.1, 28.85, 0.04, 'metal#8d959a');
  for (const x of at) {
    p.box('metal#8d959a', x - 1.15, x + 1.15, 26.3, 28.3, 0, 0.55, true);
    for (const s of [-1, 1]) p.pane({ x: x + s * 0.52, w: 0.86, lo: 26.75, hi: 28.0 }, 0.56, 'sash#dcd9d0', 2, 1, 0.05, PANE);
    p.box('metal#5f666c', x - 1.4, x + 1.4, 28.3, 28.42, 0, 0.85, true);
  }
}
/** number 27 and the front of Peek & Cloppenburg to Kärntner Straße; mouldings of 27 run round the corner */
export function weltstadt(p: Part): void {
  const wall: Mat = '#cfc7b9', m: Mat = '#d5cec1', w = 9.84;
  p.box('#d6d0c4', 0, w, 4.4, 4.75, 0, 0.03);
  shops27(p, 0, w, [w / 2], 7.2);
  for (const [k, [y0, y1, lo, hi]] of STOREYS27.entries()) lightsRow(p, wall, m, 0, w, y0, y1, lo, hi, [[w / 2, Array.from({ length: 8 }, () => (k === 3 ? 0.74 : 0.78))]], k === 3 ? 0.22 : 0.18);
  for (const x of [0.45, w - 0.42]) for (const [y0, y1] of [[9.35, 12.85], [13.5, 20.3], [21.9, 24.2]]) lesene27(p, m, x, 0.74, y0, y1);
  dormers27(p, 0, w, [w * 0.33]);
  const round: Pt2[] = [[-0.0248 * 15.8, -15.8], [0, 0], [w, 0]];
  p.run(round, [[0, 4.36], [0.12, 4.36], [0.12, 4.44], [0.09, 4.46], [0.09, 4.72], [0.12, 4.74], [0.12, 4.82], [0, 4.84]], ['#5a3c2c', '#5a3c2c', '#5a3c2c', '#dcd9d2', '#5a3c2c', '#5a3c2c', '#5a3c2c']);
  p.run(round, [[0, 8.5], [0.16, 8.5], [0.16, 8.6], [0.12, 8.62], [0.12, 9.12], [0.16, 9.14], [0.16, 9.26], [0, 9.32]], ['#5a3c2c', '#5a3c2c', '#5a3c2c', '#dcd9d2', '#5a3c2c', '#5a3c2c', '#5a3c2c']);
  p.run(round, [[0, 12.85], [0.1, 12.9], [0.14, 13.05], [0.36, 13.16], [0.36, 13.32], [0, 13.42]], m);
  p.run(round, [[0, 20.15], [0.1, 20.2], [0.1, 20.4], [0.2, 20.55], [0.24, 20.85], [0.62, 20.98], [0.62, 21.2], [0.7, 21.34], [0.7, 21.44], [0, 21.62]], m);
  p.run(round, [[0, 24.15], [0.1, 24.2], [0.1, 24.36], [0.22, 24.5], [0.55, 24.6], [0.55, 24.8], [0.64, 24.94], [0.64, 25.02], [0.06, 25.14], [0.06, 26.0], [0.18, 26.06], [0.22, 26.22], [-0.2, 26.32]], m);
  p.detail(0.1, () => { for (let i = 0; i < 9; i++) for (const k of [-1, 0, 1]) p.box(m, w / 2 + (i - 4) * 0.97 + k * 0.07 - 0.02, w / 2 + (i - 4) * 0.97 + k * 0.07 + 0.02, 25.25, 25.85, 0.06, 0.1); });
  grid(p, w, 65.58, 9);
  p.text('metal#5f5b55', 'PEEK CLOPPENBURG', w + 24.6, 5.0, 0.42, 0.02, 0.07, 5.8);
}

/** its front to Johannesgasse */
export const weltstadtSouth = (p: Part): void => grid(p, 0, 23.23, 4);

/** bust or cartouche of stucco over a window, w wide */
export function cartouche(p: Part, m: Mat, x: number, y: number, w: number, z = 0.05): void {
  stamp(p, `kcart${m}${w.toFixed(2)}`, x, y, z, (q) => {
    shield(q, m, 0, w * 0.24, 0, w * 0.5, w * 0.5); mask(q, m, 0, w * 0.4, 0.08, w * 0.2, false);
    for (const s of [-1, 1]) q.detail(0.09, () => { q.arc(m, s * w * 0.36, w * 0.13, w * 0.05, w * 0.11, 0, 0.12, 0, Math.PI * 2, 10); q.limb(m, [s * w * 0.18, w * 0.42, 0.06], [s * w * 0.48, w * 0.12, 0.05], w * 0.06, w * 0.035, 6); q.limb(m, [s * w * 0.1, w * 0.52, 0.05], [s * w * 0.3, w * 0.34, 0.06], w * 0.05, w * 0.03, 5); q.limb(m, [s * w * 0.3, w * 0.04, 0.05], [s * w * 0.12, -w * 0.06, 0.05], w * 0.045, w * 0.025, 5); });
  });
}
/** hood that swings up over a cartouche, dark sheet on it */
function swing(p: Part, m: Mat, x: number, y: number, half: number, rise: number, out: number): void {
  const n = 18, at = (i: number): Pt2 => { const t = (2 * i) / n - 1, k = Math.abs(t); return [x + t * half, y + (k < 0.62 ? rise * Math.cos((k / 0.62) * Math.PI * 0.5) ** 0.7 : 0)]; };
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; for (const [e, f, d] of [[-0.02, 0.1, out * 0.75], [0.1, 0.18, out]]) { p.quad(m, [a[0], a[1] + e, d], [b[0], b[1] + e, d], [b[0], b[1] + f, d], [a[0], a[1] + f, d]); p.quad(m, [a[0], a[1] + e, 0], [b[0], b[1] + e, 0], [b[0], b[1] + e, d], [a[0], a[1] + e, d], 0.8); } p.quad('metal#7d878c', [a[0], a[1] + 0.18, out], [b[0], b[1] + 0.18, out], [b[0], b[1] + 0.22, 0], [a[0], a[1] + 0.22, 0]); } });
  for (const s of [-1, 1]) p.box(m, x + s * half - 0.02, x + s * half + 0.02, y - 0.02, y + 0.18, 0, out);
}
/** outline of a gable as a slab of plaster from z0 to z1 with a moulded rim; points from right to left over the top */
function curved(p: Part, m: Mat, wall: Mat, pts: Pt2[], z0: number, z1: number, rim = 0.12): void {
  p.prism(wall, pts, z0, z1);
  for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]]; if (Math.abs(a[1] - b[1]) + Math.abs(a[0] - b[0]) > 0.02) p.limb(m, [a[0], a[1], z1], [b[0], b[1], z1], rim * 0.7, rim * 0.7, 5); }
}
/** points of an arc from angle a to b (degrees, 0 to the right) */
const bow = (x: number, y: number, r: number, a: number, b: number, n = 10, ry = r): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [x + Math.cos(t) * r, y + Math.sin(t) * ry]; });
/** round eye in a gable */
function eye(p: Part, m: Mat, x: number, y: number, r: number, z: number): void {
  p.arc('glass#2c353b', x, y, 0, r, z - 0.05, z + 0.01, 0, Math.PI * 2, 18); p.arc(m, x, y, r, r + 0.12, z, z + 0.1, 0, Math.PI * 2, 18); p.box('sash#dcd9d0', x - 0.02, x + 0.02, y - r, y + r, z, z + 0.03);
}

/** number 37: two men carry a curved balcony, cartouches over the windows, three gables on the eaves */
export function house37(p: Part, { m }: Place): void {
  const L = 15.7, X = [0.125, 0.285, 0.5, 0.715, 0.875].map((t) => t * L), c = X[2], wall: Mat = '#dedbd1';
  // men beside the pair in the middle, lion's head between
  for (const s of [-1, 1]) {
    const x = c + s * 2.02;
    p.box(m, x - 0.3, x + 0.3, 10.0, 11.05, 0, 0.42); ledge(p, m, x - 0.3, x + 0.3, 0.42, [[0, 10.95], [0.07, 11.0], [0.07, 11.1], [-0.2, 11.14]]);
    p.box(m, x - 0.22, x + 0.22, 11.05, 12.9, 0, 0.1); bearer(p, m, x, 11.08, 0.26, 1.85, s < 0 ? 1 : -1);
  }
  bracket(p, m, c, 11.75, 12.95, 0.02, 0.75, 0.42); mask(p, m, c, 12.45, 0.55, 0.42, true);
  // balcony swells out in the middle
  const rim: Pt2[] = [[c - 2.5, 0], [c - 2.5, 0.62], [c - 1.7, 0.7], [c - 0.9, 1.05], [c, 1.2], [c + 0.9, 1.05], [c + 1.7, 0.7], [c + 2.5, 0.62], [c + 2.5, 0]];
  p.run(rim, [[-0.6, 12.9], [-0.15, 12.95], [0, 13.05], [0.08, 13.18], [0.08, 13.34], [-1.1, 13.36]], m);
  for (let i = 1; i + 1 < rim.length - 1; i++) p.on(rim[i], rim[i + 1], (q, l) => rails(q, m, 0, l, 13.34, 0.86, -0.16, 0.22, 0.17));
  for (const s of [-1, 1]) p.box(m, c + s * 2.38 - 0.13, c + s * 2.38 + 0.13, 13.34, 14.24, 0, 0.6);
  X.forEach((x, i) => {
    const mid = i === 2;
    swing(p, m, x, 17.05, mid ? 1.95 : 1.12, mid ? 0.95 : 0.72, 0.42); cartouche(p, m, x, 16.95, mid ? 1.5 : 1.15);
    for (const s of [-1, 1]) bracket(p, m, x + s * (mid ? 1.7 : 0.9), 16.55, 17.05, 0, 0.3, 0.2);
    cartouche(p, m, x, 20.62, mid ? 1.1 : 0.85);
    if (!mid) { frame(p, m, x - 0.75, x + 0.75, 13.55, 14.15, 0, 0.05, 0.04); tendril(p, m, x - 0.65, x + 0.65, 13.85, 0.36, 0.03); }
    // hanging ornament under the consoles
    p.detail(0.12, () => { for (const s of [-1, 1]) { const u = x + s * (mid ? 1.7 : 1.05); p.box(m, u - 0.18, u + 0.18, 24.3, 25.3, 0, 0.09); for (const k of [-1, 1]) p.arc(m, u + k * 0.12, 24.5, 0.02, 0.1, 0, 0.16, 0, Math.PI * 2, 9); p.limb(m, [u, 24.35, 0.08], [u, 23.9, 0.05], 0.08, 0.02, 5); } });
  });
  // bust of a woman in a niche at both sides
  for (const x of [(X[0] + X[1]) / 2, (X[3] + X[4]) / 2]) {
    p.pane({ x, w: 0.62, lo: 22.0, hi: 23.95, arch: true }, 0.01, m, 1, 0, 0.02, '#b9b4a8'); archivolt(p, m, x, 23.64, [[0.31, 0.4, 0.06], [0.4, 0.48, 0.12]]);
    statue(p, m, x, 22.15, 0.14, 1.45, 1); bracket(p, m, x, 21.62, 22.1, 0, 0.3, 0.4); rosette(p, m, x, 24.25, 0.04, 0.2);
  }
  // cupids at the pair of arches
  for (const s of [-1, 1]) p.figure(m, c + s * 1.75, 21.95, 0.25, 0.95, { seated: true });
  crown(p, m, c - 1.75, c + 1.75, 21.5, 21.95, 0.06, 0.24);
  // gables on the eaves: high one in the middle, low ones with a round eye
  const y = 27.02;
  p.box(wall, 0, L, y, y + 0.42, -0.35, 0.02); p.box(m, 0, L, y + 0.42, y + 0.52, -0.38, 0.08);
  curved(p, m, wall, [[c + 2.5, y], [c + 2.35, y + 0.5], [c + 1.75, y + 0.72], [c + 1.42, y + 1.2], [c + 1.42, y + 2.05], [c + 1.16, y + 2.1], ...bow(c, y + 2.2, 1.1, 10, 170, 12, 0.95), [c - 1.16, y + 2.1], [c - 1.42, y + 2.05], [c - 1.42, y + 1.2], [c - 1.75, y + 0.72], [c - 2.35, y + 0.5], [c - 2.5, y]], -0.4, 0.03);
  p.pane({ x: c, w: 1.05, lo: y + 0.62, hi: y + 1.75, arch: true }, 0.05, 'sash#e6e2d8', 2, 0, 0.05, PANE); archivolt(p, m, c, y + 1.225, [[0.525, 0.64, 0.1]]);
  for (const s of [-1, 1]) { p.box(m, c + s * 1.02 - 0.12, c + s * 1.02 + 0.12, y + 0.5, y + 1.95, 0, 0.16); p.arc(m, c + s * 1.95, y + 0.75, 0.08, 0.24, -0.1, 0.12, 0, Math.PI * 2, 12); }
  crown(p, m, c - 1.3, c + 1.3, y + 1.92, y + 2.12, 0.05, 0.14); shield(p, m, c, y + 2.5, 0.05, 0.62, 0.5);
  for (const s of [-1, 1]) {
    const x = c + s * 5.35;
    curved(p, m, wall, [[x + 1.5, y + 0.45], [x + 1.15, y + 0.6], [x + 0.85, y + 1.0], ...bow(x, y + 1.1, 0.78, 0, 180, 10), [x - 0.85, y + 1.0], [x - 1.15, y + 0.6], [x - 1.5, y + 0.45]], -0.35, 0.03);
    eye(p, m, x, y + 1.05, 0.34, 0.05);
  }
  { const dark: Mat = 'metal#33312f', w = textWidth('TARDI', 0.75, 6.6), e = textWidth('S', 0.75, 6.6), a = c - (w + e + 0.26) / 2; p.text(dark, 'TARDI', a + w / 2, 8.6, 0.75, 0.03, 0.12, 6.6, true); p.box(dark, a + w + 0.09, a + w + 0.17, 9.12, 9.35, 0.03, 0.15); p.text(dark, 'S', a + w + 0.26 + e / 2, 8.6, 0.75, 0.03, 0.12, 6.6, true); }
}

/** number 39 to Kärntner Straße: bay under a loggia under a gable, balcony on heavy consoles, slate between obelisks */
export function house39(p: Part, { m }: Place): void {
  const L = 21.6, c = 10.8, wall: Mat = '#dfdedb', sash: Mat = 'sash#dedbd2', at = [1.7, 4.4, 7.4, 14.2, 17.2, 19.9];
  for (const x of [0.8, 2.75, 3.35, 5.4, 6.45, 8.4, 13.2, 15.15, 16.2, 18.25, 18.85, 20.8]) post(p, m, x, 0.15, 21.8, 25.05, 0.15);
  // long balcony over the shops
  p.run([[c - 5.0, 0], [c - 5.0, 1.0], [c + 5.0, 1.0], [c + 5.0, 0]], [[-1, 8.2], [-0.12, 8.24], [0, 8.34], [0.08, 8.44], [0.08, 8.6], [-1.02, 8.62]], m);
  for (const s of [-1, 1]) for (const u of [1.3, 4.3]) { bracket(p, m, c + s * u, 7.05, 8.24, 0, 0.95, 0.46); p.box(m, c + s * u - 0.26, c + s * u + 0.26, 8.12, 8.26, 0, 0.98); }
  const posts = [c - 4.85, c - 1.65, c + 1.65, c + 4.85];
  posts.forEach((x, i) => { p.box(m, x - 0.15, x + 0.15, 8.6, 9.5, 0.7, 1.0); if (i) rails(p, m, posts[i - 1] + 0.15, x - 0.15, 8.6, 0.88, 0.85, 0.24, 0.17); });
  for (const x of [posts[0], posts[3]]) p.box(m, x - 0.13, x + 0.13, 8.6, 9.42, 0, 0.75);
  // bay over two storeys on a balcony of its own
  p.run([[c - 2.1, 0], [c - 1.5, 1.05], [c + 1.5, 1.05], [c + 2.1, 0]], [[-1.05, 11.9], [-0.7, 12.1], [-0.25, 12.5], [0, 12.75], [0.1, 12.85], [0.1, 13.0], [-1.1, 13.02]], m);
  for (const s of [-1, 1]) { p.box(m, c + s * 1.5 - 0.15, c + s * 1.5 + 0.15, 13.0, 13.8, 0.75, 1.05); p.ball(m, [c + s * 1.5, 14.0, 0.9], 0.2, 12); bracket(p, m, c + s * 1.35, 11.2, 12.3, 0, 0.75, 0.36); }
  const foot = oriel(p, m, wall, sash, c, [3.5, 1.9, 0.85], 13.0, 21.3, [[14.2, 16.4], [18.1, 20.0]], [1.15, 0.62]);
  for (const [a, b, d] of [[16.75, 17.25, 0.24], [17.35, 17.75, 0.12], [21.0, 21.75, 0.42]]) p.run(foot, [[0, a], [d * 0.35, a + 0.06], [d * 0.45, a + (b - a) * 0.5], [d, a + (b - a) * 0.66], [d, b], [-0.9, b + 0.04]], m);
  // loggia with two columns, over it a balcony of iron
  const inner = foot.map(([x, z]): Pt2 => [x, z]);
  p.box('#8f8d88', c - 1.6, c + 1.6, 21.75, 24.7, 0, 0.02); p.pane({ x: c, w: 1.0, lo: 22.0, hi: 24.0, arch: true }, 0.03, sash, 2, 0, 0.05, PANE);
  for (const x of [c - 0.85, c + 0.85]) post(p, m, x, 0.62, 21.75, 24.7, 0.17, 14, 0.36);
  p.run(inner, [[-0.85, 24.7], [0, 24.72], [0.02, 25.0], [0.1, 25.05], [0.1, 25.5], [0.3, 25.72], [0.3, 25.95], [-0.9, 26.0]], m);
  p.railing(IRON, c - 0.85, c + 0.85, 25.98, 0.9, 0.95, 0.14, 0.022);
  for (const s of [-1, 1]) p.box(m, c + s * 1.0 - 0.16, c + s * 1.0 + 0.16, 25.98, 26.95, 0.3, 0.95);
  const q = new Part();
  // gable: storey with three arches, over it a narrow one under a flat arch with a jar on top
  q.wall(wall, c - 3.6, c + 3.6, 26.2, 29.3, [c - 2.5, c, c + 2.5].map((x) => ({ x, w: 0.95, lo: 26.6, hi: 28.5, arch: true })), 0.03, 0.25);
  for (const x of [c - 2.5, c, c + 2.5]) { q.pane({ x, w: 0.95, lo: 26.6, hi: 28.5, arch: true }, -0.18, sash, 2, 0, 0.05, PANE); archivolt(q, m, x, 28.025, [[0.475, 0.58, 0.08]]); }
  for (const s of [-1, 1]) { q.quad(wall, [c + s * 3.6, 26.2, s > 0 ? 0.03 : -1.2], [c + s * 3.6, 26.2, s > 0 ? -1.2 : 0.03], [c + s * 3.6, 29.3, s > 0 ? -1.2 : 0.03], [c + s * 3.6, 29.3, s > 0 ? 0.03 : -1.2]); post(q, m, c + s * 0.85, 0.42, 26.95, 29.0, 0.13, 12, 0.28); q.box(m, c + s * 3.4 - 0.2, c + s * 3.4 + 0.2, 26.2, 28.9, 0, 0.12); }
  crown(q, m, c - 3.6, c + 3.6, 28.85, 29.4, 0.05, 0.28); q.box(m, c - 1.2, c + 1.2, 28.95, 29.42, 0, 0.62);
  curved(q, m, wall, [[c + 2.6, 29.4], [c + 2.0, 29.55], [c + 1.55, 30.1], [c + 1.45, 31.3], [c + 1.25, 31.45], ...bow(c, 31.4, 1.2, 8, 172, 12, 1.0), [c - 1.25, 31.45], [c - 1.45, 31.3], [c - 1.55, 30.1], [c - 2.0, 29.55], [c - 2.6, 29.4]], -0.45, 0.03);
  q.pane({ x: c, w: 0.9, lo: 29.75, hi: 31.1, arch: true }, 0.05, sash, 2, 0, 0.05, PANE); archivolt(q, m, c, 30.65, [[0.45, 0.56, 0.1]]); crown(q, m, c - 1.4, c + 1.4, 31.3, 31.5, 0.05, 0.14); shield(q, m, c, 31.9, 0.05, 0.6, 0.5);
  q.urn('metal#4f5a58', c, 32.4, -0.15, 0.95);
  for (const s of [-1, 1]) { q.arc(m, c + s * 2.15, 29.8, 0.1, 0.32, -0.1, 0.12, 0, Math.PI * 2, 12); q.arc(m, c + s * 3.95, 26.75, 0.12, 0.42, -0.1, 0.12, 0, Math.PI * 2, 14); }
  p.add(q, 0, 0, 0.14);
  // heads and wreaths on the first floor
  for (const x of at) { mask(p, m, x, 12.42, 0.06, 0.5, true); p.detail(0.1, () => { p.arc(m, x, 13.5, 0.16, 0.24, 0, 0.05, 0, Math.PI * 2, 14); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) p.limb(m, [x + s * (0.2 + k * 0.1), 13.32 + k * 0.03, 0.03], [x + s * (0.3 + k * 0.12), 13.5 + k * 0.07, 0.03], 0.035, 0.015, 4); }); }
  roof39(p, m, L, [[2.4, 2.6], [L - 2.4, 2.6]], [0.3, 5.7, 7.0, L - 7.0, L - 5.7, L - 0.3], [c - 3.7, c + 3.7]);
  for (const x of [5.75, L - 5.75]) { p.arc('metal#56605f', x, 28.6, 0.34, 0.62, 0, 0.6, 0, Math.PI * 2, 14); p.arc('glass#2c353b', x, 28.6, 0, 0.34, 0, 0.5, 0, Math.PI * 2, 14); p.box('metal#56605f', x - 0.7, x + 0.7, 27.7, 28.05, 0, 0.6, true); }
}
/** balustrade with obelisks, a steep slope of slate behind it with large panes, a crest of iron on top */
function roof39(p: Part, m: Mat, L: number, panes: Pt2[], obelisks: number[], gap?: Pt2): void {
  for (const [a, b] of gap ? [[0, gap[0]], [gap[1], L]] : [[0, L]]) {
    if (b - a < 1) continue;
    const n = Math.max(1, Math.round((b - a) / 2.6)), s = (b - a) / n;
    for (let i = 0; i <= n; i++) { const x = Math.min(b - 0.18, Math.max(a + 0.18, a + i * s)); p.box(m, x - 0.18, x + 0.18, 26.25, 27.1, 0.12, 0.46); if (i < n) rails(p, m, a + i * s + 0.18, a + (i + 1) * s - 0.18, 26.25, 0.85, 0.29, 0.3, 0.17); }
  }
  for (const x of obelisks) { p.box(m, x - 0.24, x + 0.24, 27.1, 27.45, 0.05, 0.53, true); for (const s of [-1, 1]) p.arc(m, x + s * 0.2, 27.55, 0.03, 0.13, 0.1, 0.5, 0, Math.PI * 2, 7); const [y0, y1] = [27.45, 29.0], z = 0.29; const at = (k: number, y: number, r: number): [number, number, number] => [x + [-r, r, r, -r][k % 4], y, z + [r, r, -r, -r][k % 4]]; for (let k = 0; k < 4; k++) p.quad(m, at(k, y0, 0.18), at(k + 1, y0, 0.18), at(k + 1, y1, 0.05), at(k, y1, 0.05)); }
  slope(p, 0, L, 26.3, 0.1, 31.0, 0.05);
  for (const [x, w] of panes) { p.box('metal#343a3d', x - w / 2 - 0.12, x + w / 2 + 0.12, 26.6, 30.2, 0, 0.2, true); for (let k = 0; k < 3; k++) for (const [a, b] of [[26.75, 28.6], [28.68, 30.05]]) p.flat('glass#2c353b', x - w / 2 + (k * w) / 3 + 0.05, x - w / 2 + ((k + 1) * w) / 3 - 0.05, a, b, 0.21); }
  p.run([[0, 0], [L, 0]], [[0.05, 30.7], [0.3, 30.8], [0.34, 31.05], [0.1, 31.15], [-0.6, 31.2]], 'metal#56605f');
  p.detail(0.08, () => { const n = Math.round(L / 0.55); p.box(IRON, 0, L, 31.42, 31.45, 0.08, 0.11); for (let i = 0; i <= n; i++) { const x = (i * L) / n; p.limb(IRON, [x, 31.1, 0.1], [x, i % 3 ? 31.5 : 31.85, 0.1], 0.02, 0.012, 4); if (i < n) loop(p, IRON, x + L / n / 2, 31.3, 0.1, 0.125, 0.09, 0.11, 0, Math.PI * 2, 8); } });
}
/** number 39 to Annagasse */
export function side39(p: Part, { m }: Place): void {
  const L = 21.2, wall: Mat = '#dfdedb', c = 4.4;
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) post(p, m, 1.6 + i * 3 + s, 0.15, 21.8, 25.05, 0.15);
  // balcony on consoles, a smaller one over it
  for (const [y, a, b, d] of [[8.6, 0.7, 8.3, 1.0], [13.0, 3.0, 5.8, 0.85]]) {
    p.run([[a, 0], [a, d], [b, d], [b, 0]], [[-d, y - 0.4], [-0.1, y - 0.36], [0, y - 0.26], [0.08, y - 0.16], [0.08, y], [-d, y + 0.02]], m);
    for (const x of b - a > 4 ? [a + 0.6, (a + b) / 2, b - 0.6] : [a + 0.4, b - 0.4]) bracket(p, m, x, y - (b - a > 4 ? 1.5 : 1.1), y - 0.36, 0, d * 0.9, 0.42);
    const n = b - a > 4 ? 3 : 1;
    for (let i = 0; i <= n; i++) { const x = a + 0.15 + (i * (b - a - 0.3)) / n; p.box(m, x - 0.15, x + 0.15, y, y + 0.88, i % n ? d - 0.3 : 0, d); if (i) rails(p, m, a + 0.3 + ((i - 1) * (b - a - 0.3)) / n, x - 0.15, y, 0.86, d - 0.15, 0.24, 0.17); }
  }
  const q = new Part();
  curved(q, m, wall, [[c + 1.9, 26.3], [c + 1.5, 27.1], [c + 1.15, 27.4], [c + 1.1, 29.0], ...bow(c, 29.0, 1.0, 8, 172, 12, 0.85), [c - 1.1, 29.0], [c - 1.15, 27.4], [c - 1.5, 27.1], [c - 1.9, 26.3]], -0.45, 0.03);
  q.pane({ x: c, w: 0.9, lo: 27.0, hi: 28.7, arch: true }, 0.05, 'sash#dedbd2', 2, 0, 0.05, PANE); archivolt(q, m, c, 28.25, [[0.45, 0.56, 0.1]]); crown(q, m, c - 1.15, c + 1.15, 28.9, 29.1, 0.05, 0.14);
  p.add(q, 0, 0, 0.14);
  for (let i = 0; i < 7; i++) mask(p, m, 1.6 + i * 3, 12.42, 0.06, 0.5, true);
  roof39(p, m, 6.6, [], [0.3], [2.4, 6.4]);
  for (let i = 0; i < 6; i++) { const [a, b] = [6.6 + (i * 14.6) / 6, 6.6 + ((i + 1) * 14.6) / 6]; p.box(m, a - 0.18, a + 0.18, 26.25, 27.1, 0.12, 0.46); rails(p, m, a + 0.18, b - 0.18, 26.25, 0.85, 0.29, 0.3, 0.17); }
}

// ---------------------------------------------------------------- numbers 41 to 49

/** vase of stone with a lid */
const vase = (p: Part, m: Mat, x: number, y: number, z: number, h: number): void => stamp(p, `kvase${m}${h}`, x, y, z, (q) => q.lathe(m, ([[0.3, 0], [0.3, 0.1], [0.12, 0.14], [0.12, 0.3], [0.3, 0.42], [0.42, 0.62], [0.42, 0.72], [0.34, 0.76], [0.3, 0.86], [0.14, 0.96], [0, 1]] as Pt2[]).map(([r, v]): Pt2 => [r * h, v * h]), 0, 0, 14));

/** number 41, Palais Esterházy: a long balcony of blue and gilt iron over the gate, lanterns, a swung attic with the name of the casino */
export function house41(p: Part, { m }: Place): void {
  const L = 29, X = [2.6, 6.55, 10.4, 14.5, 18.6, 22.45, 26.4], iron: Mat = 'iron#8d9fa9', gilt: Mat = GOLD, wall: Mat = '#d9d6cc';
  // flat pilasters between the five windows in the middle, a pair of consoles as their head
  const piers = [(X[1] + X[2]) / 2, (X[2] + X[3]) / 2, (X[3] + X[4]) / 2, (X[4] + X[5]) / 2];
  for (const x of piers) {
    p.box(m, x - 0.72, x + 0.72, 4.25, 11.2, 0, 0.07); p.box(m, x - 0.56, x + 0.56, 4.6, 10.9, 0.07, 0.095); ledge(p, m, x - 0.72, x + 0.72, 0.07, [[0, 11.02], [0.06, 11.06], [0.06, 11.18], [0, 11.22]]);
    p.box(m, x - 0.66, x + 0.66, 11.2, 12.2, 0, 0.05);
    for (const s of [-1, 1]) { bracket(p, m, x + s * 0.42, 11.28, 12.18, 0.04, 0.32, 0.3); p.detail(0.08, () => { for (const k of [-1, 0, 1]) p.box(m, x + s * 0.42 + k * 0.08 - 0.02, x + s * 0.42 + k * 0.08 + 0.02, 11.05, 11.32, 0.05, 0.16 - Math.abs(k) * 0.02); }); }
  }
  dress41(p, m, X);
  // balcony: a slab that swells out at both ends and in the middle
  const [a, b] = [7.95, 21.05], rim: Pt2[] = [[a, 0], [a, 0.75], [a + 0.3, 1.05], [a + 0.9, 1.15], [X[3] - 1.6, 1.15], [X[3] - 1.0, 1.4], [X[3] + 1.0, 1.4], [X[3] + 1.6, 1.15], [b - 0.9, 1.15], [b - 0.3, 1.05], [b, 0.75], [b, 0]];
  p.run(rim, [[-0.7, 3.78], [-0.12, 3.8], [0, 3.88], [0.06, 3.98], [0.06, 4.1], [0, 4.14], [-1.3, 4.16]], m);
  for (let i = 0; i + 1 < rim.length; i++) p.on(rim[i], rim[i + 1], (q, l) => {
    q.box(iron, 0, l, 4.24, 4.27, -0.1, -0.07); q.box(iron, 0, l, 5.02, 5.05, -0.1, -0.07); q.box('metal#b59b62', -0.02, l + 0.02, 5.12, 5.17, -0.12, -0.05);
    const n = Math.max(1, Math.round(l / 0.62)), w = l / n;
    q.detail(0.03, () => {
      for (let k = 0; k < n; k++) {
        const c = (k + 0.5) * w, z0 = -0.095, z1 = -0.075;
        if ((k + i) % 3 === 1) {
          // sun of loops round a gilt flower
          for (let t = 0; t < 8; t++) { const e = (t * Math.PI) / 4; loop(q, iron, c + Math.cos(e) * 0.2, 4.65 + Math.sin(e) * 0.2, 0.075, 0.092, z0, z1, 0, Math.PI * 2, 7); }
          rosette(q, gilt, c, 4.65, z1, 0.07);
        } else for (const s of [-1, 1]) {
          loop(q, iron, c + s * 0.13, 4.86, 0.1, 0.12, z0, z1, 0, Math.PI, 6); loop(q, iron, c + s * 0.13, 4.42, 0.1, 0.12, z0, z1, Math.PI, Math.PI * 2, 6);
          q.box(iron, c + s * 0.24 - 0.01, c + s * 0.24 + 0.01, 4.42, 4.86, z0, z1); q.box(iron, c + s * 0.03 - 0.01, c + s * 0.03 + 0.01, 4.42, 4.86, z0, z1);
          q.ball(gilt, [c + s * 0.13, 4.64, z1], 0.028, 5);
        }
        q.box(iron, k * w - 0.012, k * w + 0.012, 4.16, 5.12, -0.1, -0.07);
      }
    });
  });
  for (const x of [a + 0.55, a + 1.15, X[3] - 2.1, X[3] - 1.5, X[3] + 1.5, X[3] + 2.1, b - 1.15, b - 0.55]) bracket(p, m, x, 3.05, 3.86, 0, 1.0, 0.34);
  // lanterns on curled arms
  for (const x of [...piers]) stamp(p, 'k41 lantern', x, 0, 0, (q) => {
    const at = (t: number): V3 => [0, 6.85 + Math.sin(t) * 0.34, 0.12 + 0.34 - Math.cos(t) * 0.34];
    q.limb(iron, [0, 5.7, 0.1], [0, 6.85, 0.12], 0.03, 0.026, 6);
    for (let k = 0; k < 8; k++) q.limb(iron, at((k * Math.PI) / 8), at(((k + 1) * Math.PI) / 8), 0.026, 0.024, 6);
    q.limb(iron, at(Math.PI), [0, 6.6, 0.8], 0.02, 0.02, 5);
    q.ball(gilt, [0, 5.66, 0.1], 0.055, 8); q.ball(gilt, [0, 6.86, 0.12], 0.045, 7); q.arc(gilt, 0, 5.9, 0.05, 0.08, 0.08, 0.12, 0, Math.PI * 2, 10);
    q.lathe(iron, [[0.02, 6.62], [0.06, 6.56], [0.15, 6.5], [0.17, 6.46], [0.15, 6.44]], 0, 0.8, 8);
    q.lathe('glass#d9d4c2', [[0.14, 6.44], [0.085, 6.12]], 0, 0.8, 6);
    for (let k = 0; k < 6; k++) { const e = (k * Math.PI) / 3; q.limb(iron, [Math.cos(e) * 0.145, 6.45, 0.8 + Math.sin(e) * 0.145], [Math.cos(e) * 0.09, 6.11, 0.8 + Math.sin(e) * 0.09], 0.01, 0.01, 4); q.ball(gilt, [Math.cos(e) * 0.16, 6.5, 0.8 + Math.sin(e) * 0.16], 0.022, 5); }
    q.lathe(iron, [[0.1, 6.12], [0.05, 6.04], [0.015, 5.95]], 0, 0.8, 8); q.ball(gilt, [0, 5.93, 0.8], 0.03, 6);
  });
  // attic, swung up in the middle between two curls
  const [u, v] = [piers[0] - 0.75, piers[3] + 0.75], [c0, c1] = [piers[1] - 0.1, piers[2] + 0.1], y = 12.8, z: Pt2 = [-0.62, -0.2];
  for (const [s, t] of [[u, c0], [c1, v]]) { p.box(wall, s, t, y, y + 0.72, ...z, true); p.box('metal#8d959a', s - 0.03, t + 0.03, y + 0.72, y + 0.78, z[0] - 0.05, z[1] + 0.07, true); frame(p, m, s + 0.25, t - 0.25, y + 0.14, y + 0.6, z[1], 0.05, 0.03); }
  const over: Pt2[] = [[c1, y], [c1, y + 1.0], ...bow(c1 - 0.2, y + 1.62, 0.62, 288, 198, 6), [c1 - 0.85, y + 1.62], [c1 - 1.6, y + 1.82], [X[3], y + 1.95], [c0 + 1.6, y + 1.82], [c0 + 0.85, y + 1.62], ...bow(c0 + 0.2, y + 1.62, 0.62, 342, 252, 6), [c0, y + 1.0], [c0, y]];
  curved(p, m, wall, over, z[0], z[1], 0.09);
  for (const s of [-1, 1]) p.arc(m, X[3] + s * ((c1 - c0) / 2 - 0.12), y + 1.02, 0.05, 0.24, z[0], z[1] + 0.07, 0, Math.PI * 2, 12);
  frame(p, m, c0 + 1.1, c1 - 1.1, y + 0.28, y + 1.45, z[1], 0.05, 0.03);
  p.text('#efece2', 'CASINO WIEN', X[3], y + 0.62, 0.52, z[1] + 0.05, 0.14, 6.4, true);
  for (const x of [u + 0.3, v - 0.3]) { p.box(m, x - 0.32, x + 0.32, y, y + 0.9, z[0] - 0.05, z[1] + 0.08, true); vase(p, m, x, y + 0.9, (z[0] + z[1]) / 2, 0.78); }
  roof41(p, L, [3.6, 6.3, 9.6, 12.2, 16.9, 19.6, 23.2, 26.4]);
}
/** what frames of the windows have on both sides of number 41: ears, small shelves, a rosette under the sill */
function dress41(p: Part, m: Mat, xs: number[]): void {
  for (const x of xs) stamp(p, `k41 dress${m}`, x, 0, 0, (q) => {
    for (const s of [-1, 1]) q.box(m, s * 0.86 - 0.1, s * 0.86 + 0.1, 10.55, 11.35, 0, 0.05);
    q.box(m, -0.5, 0.5, 11.62, 11.72, 0, 0.05); q.box(m, -0.3, 0.3, 11.5, 11.62, 0, 0.045); q.box(m, -0.62, 0.62, 9.05, 9.15, 0, 0.05); q.box(m, -0.4, 0.4, 8.95, 9.05, 0, 0.045);
    rosette(q, m, 0, 8.78, 0.0, 0.12); rosette(q, m, 0, 4.52, 0.02, 0.13);
    q.box(m, -0.78, 0.78, 4.28, 4.72, 0, 0.03);
  });
}
/** dormers of zinc under flat arches behind the eaves */
export function roof41(p: Part, L: number, at: number[], from = 0): void {
  p.box('metal#8d959a', 0, L, 12.8, 12.86, -0.7, 0.62, true);
  // strip of sheet metal over the gutter
  p.quad('metal#8d959a', [from, 12.86, 0.5], [L, 12.86, 0.5], [L, from ? 13.95 : 13.5, -0.62], [from, from ? 13.95 : 13.5, -0.62]);
  for (const x of at) arched(p, 'metal#7f888d', x, 1.7, from ? 13.3 : 13.1, 1.35, 0.32, -0.6, 2.4, 1);
}
/** the side to Annagasse */
export function side41(p: Part, { m }: Place): void {
  dress41(p, m, SIDE41);
  roof41(p, 44.25, [39.6, 36.2, 32.8, 29.4, 26.0], 19.5);
  // the back half has a storey more
  const end = 19.56, wall: Mat = '#d9d6cc';
  p.box(wall, 0, end, 12.86, 16.5, -0.4, 0.14, true); p.box(wall, end - 0.3, end, 12.86, 16.5, -6, 0.14);
  for (const x of SIDE41.filter((v) => v < end)) { p.pane({ x, w: 1.2, lo: 13.75, hi: 15.45 }, 0.16, 'sash#93a7b3', 2, 2, 0.05, PANE); frame(p, m, x - 0.74, x + 0.74, 13.61, 15.59, 0.14, 0.14, 0.07); ledge(p, m, x - 0.8, x + 0.8, 0.14, [[0, 13.45], [0.14, 13.5], [0.14, 13.6], [0, 13.63]]); }
  p.run([[0, 0.14], [end, 0.14], [end, -4]], [[0, 16.0], [0.1, 16.06], [0.14, 16.25], [0.42, 16.38], [0.42, 16.55], [-0.3, 16.6]], m);
}
/** axes along Annagasse, in metres from the left */
export const SIDE41 = [41.45, 38.3, 34.2, 31.8, 28.6, 26.0, 23.4, 20.6, 17.7, 14.8, 11.9, 9.0, 6.1, 3.2].reverse();

/** balcony of stone from x0 to x1 on a moulded slab with its top at y, d out; `under`: consoles at these places, `drop` high */
function stony(p: Part, m: Mat, x0: number, x1: number, y: number, d: number, under: number[], drop: number, h = 0.95, posts = 2): void {
  p.run([[x0, 0], [x0, d], [x1, d], [x1, 0]], [[-d, y - 0.38], [-0.12, y - 0.35], [0, y - 0.25], [0.08, y - 0.15], [0.08, y], [-d, y + 0.02]], m);
  for (const x of under) bracket(p, m, x, y - 0.36 - drop, y - 0.34, 0, d * 0.88, 0.36);
  const at = Array.from({ length: posts }, (_, i) => x0 + 0.13 + (i * (x1 - x0 - 0.26)) / (posts - 1));
  at.forEach((x, i) => { p.box(m, x - 0.13, x + 0.13, y, y + h, d - 0.26, d); if (i) rails(p, m, at[i - 1] + 0.13, x - 0.13, y, h - 0.03, d - 0.13, 0.25, 0.17); });
  for (const [a, b] of [[[x0 + 0.13, 0] as Pt2, [x0 + 0.13, d - 0.24] as Pt2], [[x1 - 0.13, d - 0.24] as Pt2, [x1 - 0.13, 0] as Pt2]]) p.on(a, b, (q, l) => rails(q, m, 0, l, y, h - 0.03, 0, 0.25, 0.17));
}
/** head with a fluted or leafy console over an opening */
const key = (p: Part, m: Mat, x: number, y: number, z = 0): void => { p.prism(m, [[x - 0.17, y - 0.42], [x + 0.17, y - 0.42], [x + 0.27, y + 0.42], [x - 0.27, y + 0.42]], 0, z + 0.12); mask(p, m, x, y + 0.02, z + 0.12, 0.5, true); };
/** entablature that steps out over the columns; stretches: from, to, how far out */
function steps(p: Part, m: Mat, spans: Array<[number, number, number]>, y0: number, y1: number, d: number, corner: Pt2[] = []): void {
  const path: Pt2[] = [...corner];
  for (const [a, b, z] of spans) path.push([a, z], [b, z]);
  const h = y1 - y0;
  p.run(path, [[0, y0], [0.03, y0 + 0.02], [0.03, y0 + h * 0.2], [0.07, y0 + h * 0.22], [0.07, y0 + h * 0.4], [0.02, y0 + h * 0.44], [0.02, y0 + h * 0.62], [d * 0.55, y0 + h * 0.76], [d * 0.6, y0 + h * 0.84], [d, y0 + h * 0.94], [d, y1], [-0.6, y1 + 0.03]], m);
  for (const [a, b, z] of spans) p.detail(0.1, () => { const n = Math.round((b - a) / 0.24); for (let i = 0; i < n; i++) { const x = a + ((i + 0.5) * (b - a)) / n; p.box(m, x - 0.06, x + 0.06, y0 + h * 0.62, y0 + h * 0.74, z, z + d * 0.42); } });
}
/** bust that ends in a tapering shaft, h high, before a pier */
const herm = (p: Part, m: Mat, x: number, y: number, h: number, z = 0): void => stamp(p, `kherm${m}${h.toFixed(2)}`, x, y, z, (q) => {
  q.prism(m, [[-0.09, 0], [0.09, 0], [0.16, h * 0.62], [-0.16, h * 0.62]], 0, 0.13); q.box(m, -0.19, 0.19, h * 0.86, h, 0, 0.24);
  q.ball(m, [0, h * 0.66, 0.12], [0.16, h * 0.08, 0.1], 7); mask(q, m, 0, h * 0.78, 0.08, h * 0.2, false);
  q.detail(0.08, () => { for (const s of [-1, 1]) q.arc(m, s * 0.16, h * 0.12, 0.02, 0.08, 0, 0.16, 0, Math.PI * 2, 9); });
});

/** obelisk on a carved foot over the balustrade */
function obelisk(p: Part, m: Mat, x: number, y: number, z: number, h: number): void {
  p.box(m, x - 0.36, x + 0.36, y, y + 0.16, z - 0.36, z + 0.36); p.box(m, x - 0.27, x + 0.27, y + 0.16, y + 0.72, z - 0.27, z + 0.27);
  p.detail(0.14, () => { for (const s of [-1, 1]) { p.arc(m, x + s * 0.28, y + 0.3, 0.05, 0.16, z - 0.3, z + 0.34, 0, Math.PI * 2, 9); p.arc(m, x + s * 0.24, y + 0.62, 0.04, 0.12, z - 0.28, z + 0.32, 0, Math.PI * 2, 9); } shield(p, m, x, y + 0.45, z + 0.27, 0.34, 0.4); });
  const [a, b] = [0.25, 0.13], y0 = y + 0.72, y1 = y + h - 0.22;
  for (const [i, j] of [[-1, 1], [1, 1], [1, -1], [-1, -1]].entries()) { const [u, v] = [j, [[1, 1], [1, -1], [-1, -1], [-1, 1]][i]]; p.quad(m, [x + u[0] * a, y0, z + u[1] * a], [x + v[0] * a, y0, z + v[1] * a], [x + v[0] * b, y1, z + v[1] * b], [x + u[0] * b, y1, z + u[1] * b]); p.tri(m, [x + u[0] * b, y1, z + u[1] * b], [x + v[0] * b, y1, z + v[1] * b], [x, y + h, z]); }
}
/** balustrade over the eaves with obelisks, behind it slate up to y1 with roof windows */
function mansard45(p: Part, m: Mat, L: number, posts: number[], tall: number[], gap: Pt2 | null, y1: number, lights: number[]): void {
  const y = 26.15, dark: Mat = '#4a474b';
  slope(p, 0, L, y, 0.12, y1, 0.06, dark);
  p.box(m, 0, L, y, y + 0.14, 0.12, 0.62);
  posts.forEach((x, i) => {
    p.box(m, x - 0.2, x + 0.2, y + 0.1, y + 1.1, 0.2, 0.6); if (i === 0 || (gap && x > gap[0] && posts[i - 1] < gap[1])) return;
    rails(p, m, posts[i - 1] + 0.2, x - 0.2, y + 0.12, 0.95, 0.4, 0.27, 0.18);
  });
  for (const x of tall) obelisk(p, m, x, y + 1.1, 0.4, 3.1);
  for (const x of lights) { p.box('metal#9aa3a8', x - 0.34, x + 0.34, 30.1, 31.0, 0, 0.16, true); p.flat('glass#8fa0ab', x - 0.27, x + 0.27, 30.17, 30.93, 0.17); }
  p.run([[0, 0], [L, 0]], [[0.04, y1 - 0.3], [0.2, y1 - 0.24], [0.3, y1 - 0.08], [0.3, y1 + 0.06], [-0.5, y1 + 0.14]], 'metal#6d7f86');
}
/** round window of zinc in the slate */
function oculus(p: Part, x: number, y: number): void { p.arc('metal#7d868b', x, y, 0.32, 0.56, 0, 0.55, 0, Math.PI * 2, 16); p.arc('glass#2c353b', x, y, 0, 0.32, 0, 0.42, 0, Math.PI * 2, 14); p.box('metal#7d868b', x - 0.62, x + 0.62, y - 0.78, y - 0.5, 0, 0.55, true); }

/** number 45: statues in niches, columns in pairs over two storeys, a balcony that swells out in the middle */
export function house45(p: Part, { m }: Place): void {
  const L = 17.5, X = [2.71, 8.75, 14.79], N = [5.36, 12.14], c = X[1], dim: Mat = '#a3a29f';
  for (const x of X) { stony(p, m, x - 1.9, x + 1.9, 8.8, 1.1, [x - 1.55, x + 1.55], 0.75); key(p, m, x, 12.2); }
  for (const x of N) {
    p.pane({ x, w: 0.96, lo: 9.35, hi: 11.95, arch: true }, 0.12, m, 1, 0, 0.02, dim); archivolt(p, m, x, 11.47, [[0.48, 0.6, 0.2], [0.6, 0.7, 0.26]]);
    for (const s of [-1, 1]) p.box(m, x + s * 0.6 - 0.11, x + s * 0.6 + 0.11, 9.35, 11.47, 0, 0.22);
    p.detail(0.1, () => { for (let k = 0; k < 7; k++) { const t = (k * Math.PI) / 6; p.limb(m, [x, 11.42, 0.13], [x + Math.cos(t) * 0.45, 11.44 + Math.sin(t) * 0.45, 0.15], 0.02, 0.04, 4); } });
    statue(p, m, x, 9.42, 0.36, 2.05, x > c ? 2 : 1); p.limb(GOLD, [x + 0.28, 9.95, 0.56], [x + 0.3, 10.6, 0.56], 0.05, 0.035, 6);
    p.run([[x - 0.75, 0], [x - 0.42, 0.52], [x + 0.42, 0.52], [x + 0.75, 0]], [[-0.4, 8.35], [-0.3, 8.7], [-0.1, 9.0], [0, 9.1], [0.07, 9.18], [0.07, 9.32], [-0.6, 9.36]], m); mask(p, m, x, 8.72, 0.26, 0.42, true);
    // columns in pairs over a pedestal
    p.box(m, x - 0.98, x + 0.98, 12.9, 14.9, 0, 0.5); ledge(p, m, x - 0.98, x + 0.98, 0.5, [[0, 14.82], [0.07, 14.88], [0.09, 15.02], [-0.5, 15.06]]); ledge(p, m, x - 0.98, x + 0.98, 0.5, [[0.08, 12.9], [0.08, 13.15], [0, 13.25]]);
    p.box(m, x - 0.95, x + 0.95, 15.06, 21.2, 0, 0.06);
    for (const s of [-1, 1]) {
      const u = x + s * 0.5; p.lathe(m, [[0.38, 15.06], [0.38, 15.16], [0.34, 15.2], [0.36, 15.28], [0.3, 15.34]], u, 0.12, 14, -Math.PI / 2, Math.PI / 2);
      p.lathe(m, [[0.29, 15.34], [0.29, 17.2], [0.255, 20.15]], u, 0.12, 16, -Math.PI / 2, Math.PI / 2);
      p.detail(0.06, () => { for (let k = 0; k < 9; k++) { const t = -1.4 + k * 0.35; p.limb(m, [u + Math.sin(t) * 0.29, 15.4, 0.12 + Math.cos(t) * 0.29], [u + Math.sin(t) * 0.255, 20.1, 0.12 + Math.cos(t) * 0.255], 0.02, 0.018, 4); } });
      leaves(p, m, u, 20.15, 1.05, 0.44, 0.72);
    }
  }
  // pilasters at both ends
  for (const x of [0.42, L - 0.42]) end45(p, m, x);
  steps(p, m, [[-0.24, 0.95, 0.24], [0.95, N[0] - 1.02, 0.06], [N[0] - 1.02, N[0] + 1.02, 0.5], [N[0] + 1.02, N[1] - 1.02, 0.06], [N[1] - 1.02, N[1] + 1.02, 0.5], [N[1] + 1.02, L - 0.95, 0.06], [L - 0.95, L, 0.24]], 21.2, 22.85, 0.5, [[-0.06, -0.95], [-0.24, -0.95]]);
  // the edge between the pilasters of both sides
  p.box(m, -0.24, 0.02, 12.9, 14.95, -0.1, 0.24); p.box(m, -0.17, 0.02, 14.95, 20.2, -0.1, 0.17); p.box(m, -0.26, 0.02, 20.2, 21.2, -0.1, 0.26);
  // balcony swells out before the three arches
  const rim: Pt2[] = [[c - 2.4, 0], [c - 2.4, 0.4], [c - 1.35, 0.4], [c - 1.0, 0.85], [c - 0.45, 1.12], [c + 0.45, 1.12], [c + 1.0, 0.85], [c + 1.35, 0.4], [c + 2.4, 0.4], [c + 2.4, 0]];
  p.run(rim, [[-0.4, 12.35], [-0.12, 12.5], [0, 12.62], [0.08, 12.75], [0.08, 12.92], [-0.85, 12.95]], m);
  for (let i = 1; i + 2 < rim.length; i++) p.on(rim[i], rim[i + 1], (q, l) => { rails(q, m, 0, l, 12.94, 0.88, -0.14, 0.22, 0.17); });
  for (const x of [c - 2.4 + 0.13, c - 1.35, c + 1.35, c + 2.4 - 0.13]) p.box(m, x - 0.13, x + 0.13, 12.94, 13.84, 0, 0.42);
  mask(p, m, c, 12.0, 0.3, 0.66, true);
  for (const x of [c - 2.15, c - 0.9, c + 0.9, c + 2.15]) { post(p, m, x, 0.12, 13.4, 16.0, 0.14, 10, 0.26); p.box(m, x - 0.2, x + 0.2, 16.0, 16.85, 0, 0.28); p.detail(0.1, () => shield(p, m, x, 16.45, 0.28, 0.26, 0.4)); }
  p.box(m, c - 2.35, c + 2.35, 16.02, 16.16, 0, 0.1);
  for (const [a, b] of [[c - 1.95, c - 1.1], [c - 0.7, c + 0.7], [c + 1.1, c + 1.95]]) p.detail(0.08, () => tendril(p, m, a, b, 16.68, 0.26, 0.02));
  crown(p, m, c - 2.4, c + 2.4, 16.86, 17.2, 0.14, 0.34);
  // flat arch with a bust between two children
  p.arc(m, c, 15.6, 2.15, 2.3, 0, 0.5, Math.PI * 0.255, Math.PI * 0.745, 14); mask(p, m, c, 17.9, 0.3, 0.72, false); p.ball(m, [c, 17.45, 0.25], [0.3, 0.22, 0.16], 8);
  for (const s of [-1, 1]) { p.ball(m, [c + s * 0.62, 17.5, 0.2], [0.18, 0.2, 0.14], 7); p.ball(m, [c + s * 0.8, 17.42, 0.2], [0.24, 0.12, 0.12], 7); }
  // over it the pair of windows with terms and a crest
  for (const x of [c - 1.13, c, c + 1.13]) herm(p, m, x, 18.35, 2.3, 0.02);
  crown(p, m, c - 1.4, c + 1.4, 20.6, 20.9, 0.18, 0.2); cartouche(p, m, c, 20.7, 0.9, 0.1);
  for (const x of [X[0], X[2]]) window45(p, m, x);
  // attic storey: terms, hoods over the pairs of arches
  for (const x of [X[0], X[2]]) { crown(p, m, x - 1.15, x + 1.15, 24.85, 25.1, 0.04, 0.2); cartouche(p, m, x, 24.85, 0.7, 0.05); post(p, m, x, 0.06, 23.0, 24.2, 0.08, 8, 0.14); }
  for (const x of [c - 0.725, c + 0.725]) post(p, m, x, 0.06, 23.0, 24.15, 0.09, 8, 0.16);
  for (const x of [0.34, c - 2.2, c + 2.2, L - 0.34]) herm(p, m, x, 22.95, 2.3, 0.02);
  // box of glass before the third window, down to the pavement
  const [g0, g1] = [12.45, 17.0], steel: Mat = 'metal#4c5553', half = (g1 - g0) / 2;
  p.box('glass#46574f', g0, g1, 0.05, 8.3, 0.02, 0.6); for (const x of [g0 + half / 2, g1 - half / 2]) for (const [lo, hi] of [[0.08, 3.57], [3.63, 5.87], [5.93, 8.26]]) { p.pane({ x, w: half - 0.06, lo, hi }, 0.62, steel, 1, 1, 0.03, '#3f4f49'); p.detail(0.05, () => { for (const u of [-1, 1]) for (const v of [lo + 0.2, hi - 0.2]) { const e = x + u * (half / 2 - 0.16); p.box('metal#b9bdbc', e - 0.03, e + 0.03, v - 0.03, v + 0.03, 0.62, 0.66); } }); } p.box(steel, g0 - 0.03, g1 + 0.03, 8.28, 8.36, 0, 0.66);
  for (const x of [g0, (g0 + g1) / 2, g1]) p.box(steel, x - 0.03, x + 0.03, 0, 8.3, 0.6, 0.67); for (const y of [0.05, 3.6, 5.9]) p.box(steel, g0, g1, y - 0.03, y + 0.03, 0.6, 0.67);
  p.text('#28489a', 'ERSTE', (g0 + g1) / 2 - 0.3, 4.25, 0.72, 0.68, 0.1, 6.6); p.box('#c8302c', g1 - 0.72, g1 - 0.25, 4.25, 4.9, 0.66, 0.78);
  // roof
  mansard45(p, m, L, [0.3, 1.8, 3.4, N[0], 7.0, 10.5, N[1], 14.1, 15.7, L - 0.3], [0.3, N[0], N[1], L - 0.3], [c - 1.7, c + 1.7], 32.9, [4.4, 6.5, 11.0, 13.0]);
  for (const x of [3.0, L - 3.0]) oculus(p, x, 28.6);
  const q = new Part();
  q.wall(m, c - 1.25, c + 1.25, 26.15, 30.1, [{ x: c, w: 1.5, lo: 27.0, hi: 29.35, arch: true }], 0.4, 0.3); for (const s of [-1, 1]) { q.box(m, c + s * 1.25 - 0.1, c + s * 1.25 + 0.1, 26.15, 30.1, -0.3, 0.4); q.box(m, c + s * 1.02 - 0.16, c + s * 1.02 + 0.16, 27.0, 29.9, 0.4, 0.62); }
  q.pane({ x: c, w: 1.5, lo: 27.0, hi: 29.35, arch: true }, 0.18, 'sash#4d3835', 2, 1, 0.07, PANE); archivolt(q, m, c, 28.6, [[0.75, 0.9, 0.48]]);
  crown(q, m, c - 1.35, c + 1.35, 29.85, 30.3, 0.55, 0.22); q.arc(m, c, 29.6, 1.15, 1.32, 0, 0.72, Math.PI * 0.2, Math.PI * 0.42, 6); q.arc(m, c, 29.6, 1.15, 1.32, 0, 0.72, Math.PI * 0.58, Math.PI * 0.8, 6); shield(q, m, c, 30.75, 0.4, 0.7, 0.8);
  for (const s of [-1, 1]) { q.arc(m, c + s * 1.62, 27.35, 0.12, 0.42, 0, 0.6, 0, Math.PI * 2, 14); q.arc(m, c + s * 1.48, 28.2, 0.05, 0.2, 0, 0.55, 0, Math.PI * 2, 10); q.box(m, c + s * 1.55 - 0.42, c + s * 1.55 + 0.42, 26.15, 27.05, 0, 0.6); }
  q.box('metal#6d7f86', c - 1.4, c + 1.4, 30.28, 30.4, -0.5, 0.85, true);
  p.add(q, 0, 0, 0);
}
/** broad fluted pilaster at the corner over the storeys with columns */
function end45(p: Part, m: Mat, x: number, w = 0.84): void {
  p.box(m, x - w / 2, x + w / 2, 12.9, 14.9, 0, 0.24); ledge(p, m, x - w / 2, x + w / 2, 0.24, [[0, 14.82], [0.06, 14.88], [0.08, 15.02], [-0.2, 15.06]]);
  p.box(m, x - w / 2 + 0.05, x + w / 2 - 0.05, 15.06, 20.2, 0, 0.17); p.detail(0.08, () => { for (let k = 0; k < 6; k++) { const u = x + (k - 2.5) * 0.115; p.box(m, u - 0.035, u + 0.035, 15.3, 20.05, 0.17, 0.2); } });
  leaves(p, m, x, 20.15, 1.05, 0.24, w);
}
/** arched window under a gable with festoons, over it the frame with a head */
function window45(p: Part, m: Mat, x: number): void {
  for (const s of [-1, 1]) { p.box(m, x + s * 0.88 - 0.17, x + s * 0.88 + 0.17, 13.7, 15.95, 0, 0.12); ledge(p, m, x + s * 0.88 - 0.17, x + s * 0.88 + 0.17, 0.12, [[0, 15.72], [0.05, 15.76], [0.05, 15.92], [0, 15.95]]); bracket(p, m, x + s * 0.95, 16.35, 17.25, 0, 0.34, 0.24); }
  archivolt(p, m, x, 15.875, [[0.625, 0.74, 0.08], [0.74, 0.84, 0.14]]); mask(p, m, x, 16.75, 0.08, 0.36, false);
  p.detail(0.1, () => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const t = k / 5; p.ball(m, [x + s * (0.2 + t * 0.55), 16.92 - Math.sin(t * Math.PI) * 0.2, 0.08], 0.065, 5); } });
  crown(p, m, x - 1.25, x + 1.25, 17.25, 17.5, 0.06, 0.36);
  p.prism(m, [[x - 1.25, 17.5], [x + 1.25, 17.5], [x, 18.06]], 0, 0.16); for (const s of [-1, 1]) p.prism(m, s > 0 ? [[x + 1.62, 17.5], [x + 1.62, 17.64], [x, 18.28], [x, 18.14]] : [[x, 18.14], [x, 18.28], [x - 1.62, 17.64], [x - 1.62, 17.5]], 0, 0.42);
  mask(p, m, x, 20.95, 0.06, 0.4, false); for (const s of [-1, 1]) p.detail(0.09, () => { p.arc(m, x + s * 0.42, 20.82, 0.03, 0.13, 0, 0.12, 0, Math.PI * 2, 10); p.limb(m, [x + s * 0.45, 20.9, 0.06], [x + s * 0.72, 20.72, 0.05], 0.06, 0.03, 5); });
}
/** the side of number 45 to Krugerstraße: one axis like those of the front, four plain ones */
export function side45(p: Part, { m }: Place): void {
  const L = 16.8, a = L - 2.71, xs = [2.1, 4.75, 7.35, 9.8];
  stony(p, m, a - 1.9, a + 1.9, 8.8, 1.1, [a - 1.55, a + 1.55], 0.75); key(p, m, a, 12.2);
  window45(p, m, a); crown(p, m, a - 1.15, a + 1.15, 24.85, 25.1, 0.04, 0.2); cartouche(p, m, a, 24.85, 0.7, 0.05); post(p, m, a, 0.06, 23.0, 24.2, 0.08, 8, 0.14);
  end45(p, m, L - 0.42); end45(p, m, a - 2.35, 1.0);
  steps(p, m, [[0, a - 3.0, 0.06], [a - 3.0, a - 1.7, 0.24], [a - 1.7, L - 0.95, 0.06]], 21.2, 22.85, 0.5);
  for (const x of xs) { mask(p, m, x, 20.95, 0.06, 0.4, false); archivolt(p, m, x, 24.2, [[0.45, 0.56, 0.08]]); p.box(m, x - 0.1, x + 0.1, 24.65, 25.1, 0, 0.14); }
  for (const x of [0.5, 3.42, 6.05, 8.57, 11.0, 12.5, L - 0.34]) herm(p, m, x, 22.95, 2.3, 0.02);
  mansard45(p, m, L, [0.3, 2.3, 4.3, 6.3, 8.2, 10.1, 11.75, 13.4, 15.0, L - 0.3], [11.75], null, 32.9, [1.5, 3.3, 5.1, 6.9, 8.7, 10.4, 13.2]);
  oculus(p, a, 28.6);
}

/** bay whose plan is any row of points from wall to wall; `floors`: per storey [lo, hi], `widths`: of the window in each side, 0 for none */
function bay(p: Part, m: Mat, wall: Mat, sash: Mat, foot: Pt2[], y0: number, y1: number, floors: Pt2[], widths: number[], arch = false): void {
  for (let i = 0; i + 1 < foot.length; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const wins = widths[i] ? floors.map(([lo, hi]): Win => ({ x: l / 2, w: widths[i], lo, hi, arch })) : [];
    if (!wins.length) { q.wall(wall, 0, l, y0, y1); return; }
    high(q, wall, 0, l, y0, y1, wins, 0.18);
    for (const o of wins) { glaze(q, sash, [o], o.w > 0.8 ? 2 : 1, 1, 0.14); if (!arch) frame(q, m, o.x - o.w / 2 - 0.09, o.x + o.w / 2 + 0.09, o.lo - 0.09, o.hi + 0.09, 0, 0.09, 0.04); }
  });
}
/** festoon between two points with fruit in the middle */
const festoon = (p: Part, m: Mat, a: number, b: number, y: number, sag: number, z: number): void => p.detail(0.1, () => { for (let k = 0; k < 9; k++) { const t = k / 8; p.ball(m, [a + (b - a) * t, y - Math.sin(t * Math.PI) * sag, z], 0.045 + 0.04 * Math.sin(t * Math.PI), 5); } });

/** number 47: rounded bay over two storeys with broken gables, festoons, small oval windows */
export function house47(p: Part, { m }: Place): void {
  const L = 12.2, X = [1.35, 3.57, 6.1, 8.63, 10.85], c = X[2], wall: Mat = '#d6c9a9', white: Mat = 'sash#dcdcd6';
  const foot: Pt2[] = [[c - 1.62, 0], [c - 1.58, 0.42], [c - 1.35, 0.78], [c - 0.88, 0.98], [c + 0.88, 0.98], [c + 1.35, 0.78], [c + 1.58, 0.42], [c + 1.62, 0]];
  const front: Pt2[] = [foot[0], [c - 1.56, 0.36], [c - 0.92, 0.97], [c + 0.92, 0.97], [c + 1.56, 0.36], foot[7]];
  bay(p, m, wall, white, front, 8.2, 17.9, [[9.65, 12.15], [14.4, 16.85]], [0, 0.56, 1.15, 0.56, 0]);
  // bowl with festoons under it
  p.run(foot, [[-0.98, 6.75], [-0.85, 7.1], [-0.6, 7.5], [-0.25, 7.8], [-0.02, 7.95], [0.1, 8.02], [0.1, 8.2], [0.22, 8.32], [0.22, 8.44], [0, 8.5]], m);
  mask(p, m, c, 7.62, 0.62, 0.42, true); for (const s of [-1, 1]) { festoon(p, m, c + s * 0.15, c + s * 0.95, 7.85, 0.22, 0.78); mask(p, m, c + s * 1.2, 7.7, 0.45, 0.3, false); }
  for (const [a, b, d] of [[9.32, 9.5, 0.12], [12.7, 13.42, 0.3], [14.15, 14.3, 0.08], [17.15, 18.0, 0.32]]) p.run(foot, [[0, a], [d * 0.35, a + 0.04], [d * 0.42, a + (b - a) * 0.5], [d, a + (b - a) * 0.66], [d, b], [-0.95, b + 0.04]], m);
  for (const [y0, y1] of [[9.5, 12.65], [14.3, 17.1]]) for (const s of [-1, 1]) { const q = new Part(); pilaster(q, m, c + s * 0.76, 0.27, y0, y1, 0, 0.07, 'corinthian'); p.add(q, 0, 0, 0.98); }
  for (const y of [13.42, 18.0]) {
    // two rolled ends of a flat arch and what stands between them
    const top = y > 15; for (const s of [-1, 1]) for (let k = 0; k < 5; k++) { const at = (t: number, e: number): Pt2 => [c + s * (1.25 - t * 0.85), y + Math.sin(t * 1.5) * 0.5 + e]; const o: Pt2[] = [at(k / 5, -0.02), at(k / 5, 0.13), at((k + 1) / 5, 0.13), at((k + 1) / 5, -0.02)]; p.prism(m, s < 0 ? o.reverse() : o, 0.3, 1.22); }
    for (const s of [-1, 1]) p.arc(m, c + s * 0.42, y + 0.48, 0.04, 0.17, 0.5, 1.24, 0, Math.PI * 2, 10);
    if (top) { p.lathe('#7e7a6e', [[0.3, y], [0.24, y + 0.18], [0.1, y + 0.34], [0.1, y + 0.42]], c, 0.95, 10); p.ball('#7e7a6e', [c, y + 0.62, 0.97], [0.15, 0.2, 0.17], 9); mask(p, '#7e7a6e', c, y + 0.6, 1.08, 0.3, false); } else { shield(p, m, c, y + 0.42, 1.05, 0.62, 0.62); }
  }
  tendril(p, m, c - 0.6, c + 0.6, 12.42, 0.22, 1.0);
  // aprons: festoons with a head, over them balusters
  for (const x of [X[0], X[1], X[3], X[4]]) {
    mask(p, m, x, 9.0, 0.04, 0.32, false); for (const s of [-1, 1]) { festoon(p, m, x + s * 0.12, x + s * 0.62, 9.15, 0.2, 0.05); p.detail(0.1, () => p.limb(m, [x + s * 0.64, 9.18, 0.04], [x + s * 0.64, 8.8, 0.04], 0.05, 0.03, 5)); }
  }
  for (const x of X) {
    // flat arch over the window, an oval over it
    p.arc(m, x, 20.35, 0.98, 1.08, 0, 0.2, Math.PI * 0.27, Math.PI * 0.73, 10); cartouche(p, m, x, 21.18, 0.42, 0.06);
    for (const s of [-1, 1]) { p.box(m, x + s * 0.68 - 0.06, x + s * 0.68 + 0.06, 19.1, 21.0, 0, 0.06); p.arc(m, x + s * 0.76, 19.0, 0.03, 0.12, 0, 0.1, 0, Math.PI * 2, 10); }
    const oval = Array.from({ length: 16 }, (_, k): Pt2 => { const t = (k * Math.PI) / 8; return [x + Math.cos(t) * 0.3, 22.2 + Math.sin(t) * 0.13]; });
    p.prism('#3a3632', oval, 0, 0.02); oval.forEach((a, k) => { const b = oval[(k + 1) % 16]; p.limb(m, [a[0], a[1], 0.03], [b[0], b[1], 0.03], 0.045, 0.045, 5); });
    p.detail(0.1, () => { for (const s of [-1, 1]) p.limb(m, [x + s * 0.36, 22.2, 0.03], [x + s * 0.56, 22.12, 0.03], 0.07, 0.02, 5); });
  }
  // green blinds and low rails of the storey over the shops
  for (const [x, w] of [[c - 0.62, 0.95], [c + 0.62, 0.95], [X[3], 1.4], [X[4], 1.4]]) { p.quad('#2f5446', [x - w / 2, 7.15, 0.04], [x - w / 2, 6.72, 0.36], [x + w / 2, 6.72, 0.36], [x + w / 2, 7.15, 0.04]); p.box('#2f5446', x - w / 2, x + w / 2, 6.6, 6.72, 0.34, 0.37); }
  for (const [x, w] of [[X[0], 1.45], [X[1], 1.45], [c - 0.62, 0.95], [c + 0.62, 0.95], [X[3], 1.4], [X[4], 1.4]]) scrollwork(p, IRON, x - w / 2, x + w / 2, 5.08, 5.5, 0.06, 0.4);
  p.text('#9c3138', 'OPERA SUITES', c, 8.85, 0.36, 1.12, 0.04, 6.0, true);
  // parapet set back, slate with large panes
  const q = new Part();
  q.box(wall, 0, L, 26.1, 27.0, -0.5, 0, true); q.box(m, 0, L, 27.0, 27.1, -0.55, 0.06, true); for (const x of [X[0], X[1], X[3], X[4]]) frame(q, m, x - 0.7, x + 0.7, 26.35, 26.85, 0, 0.06, 0.04);
  curved(q, m, wall, [[c + 0.9, 26.1], [c + 0.85, 27.0], ...bow(c, 26.95, 0.62, 12, 168, 8, 0.55), [c - 0.85, 27.0], [c - 0.9, 26.1]], -0.5, 0.06, 0.08); q.arc(m, c, 26.45, 0.36, 0.46, 0, 0.1, 0, Math.PI, 10);
  q.quad('#6d747b', [0, 27.1, -0.05], [L, 27.1, -0.05], [L, 28.9, -0.75], [0, 28.9, -0.75]);
  for (const [a, b] of [[0.9, 3.9], [5.3, 6.8], [8.1, 11.1]]) { const n = Math.round((b - a) / 1.0), at = (x: number, y: number, o: number): V3 => [x, y, -0.05 - ((y - 27.1) * 0.7) / 1.8 + o]; q.quad('metal#dfe2e2', at(a, 27.25, 0.03), at(b, 27.25, 0.03), at(b, 28.75, 0.03), at(a, 28.75, 0.03)); for (let i = 0; i < n; i++) { const [u, v] = [a + 0.05 + (i * (b - a)) / n, a - 0.05 + ((i + 1) * (b - a)) / n]; q.quad('glass#9fb0ba', at(u, 27.31, 0.05), at(v, 27.31, 0.05), at(v, 28.69, 0.05), at(u, 28.69, 0.05)); } }
  p.add(q, 0, 0, 0.1);
}

/** crown of the watchmaker, w wide */
const coronet = (p: Part, x: number, y: number, z: number, w: number): void => stamp(p, `kcrown${w}`, x, y, z, (q) => {
  q.box(GOLD, -w * 0.3, w * 0.3, 0, w * 0.1, -0.05, 0.07);
  for (let k = -2; k <= 2; k++) { q.limb(GOLD, [k * w * 0.12, w * 0.08, 0], [k * w * 0.23, w * (0.86 - Math.abs(k) * 0.09), 0], w * 0.055, w * 0.03, 5); q.ball(GOLD, [k * w * 0.235, w * (0.92 - Math.abs(k) * 0.09), 0], w * 0.06, 6); }
});
/** number 49: the bay on the corner, three windows round it, with columns below and a rail on top; a man leans out of its foot */
export function corner49(p: Part, { m }: Place): void {
  const r = 2.95, cx = 2.35, cz = -0.25, wall: Mat = '#d2cfc6', sash: Mat = 'sash#453a36', deg = (r * Math.PI) / 180, end = 92 * deg;
  const f = new Part(), at = [-49, 0, 49].map((a) => a * deg), wins: Win[] = [];
  at.forEach((x, i) => wins.push({ x, w: i === 1 ? 1.4 : 1.2, lo: 7.9, hi: 10.8, arch: true }, { x, w: i === 1 ? 1.4 : 1.2, lo: 13.0, hi: 15.8, arch: true }, { x, w: i === 1 ? 1.35 : 1.1, lo: 18.1, hi: 20.5 }));
  high(f, wall, -end, end, 6.6, 21.4, wins, 0.3); glaze(f, sash, wins, 2, 1, 0.24);
  for (const w of wins) if (w.arch) { archivolt(f, m, w.x, w.hi - w.w / 2, [[w.w / 2, w.w / 2 + 0.12, 0.05], [w.w / 2 + 0.12, w.w / 2 + 0.2, 0.1]]); mask(f, m, w.x, w.hi + 0.18, 0.06, 0.26, false); } else frame(f, m, w.x - w.w / 2 - 0.13, w.x + w.w / 2 + 0.13, w.lo - 0.1, w.hi + 0.13, 0, 0.13, 0.07);
  for (const a of [-75, -24, 24, 75]) {
    const x = a * deg;
    for (const [y0, y1] of [[7.75, 11.15], [12.95, 16.1]]) { f.box(m, x - 0.26, x + 0.26, y0 - 1.0, y0, 0, 0.42); ledge(f, m, x - 0.26, x + 0.26, 0.42, [[0, y0 - 0.1], [0.05, y0 - 0.05], [0.05, y0], [-0.2, y0 + 0.02]]); post(f, m, x, 0.2, y0, y1, 0.18, 8, 0.36); }
    f.box(m, x - 0.2, x + 0.2, 17.95, 20.95, 0, 0.1); ledge(f, m, x - 0.2, x + 0.2, 0.1, [[0, 20.4], [0.03, 20.43], [0.03, 20.5], [0.01, 20.54], [0.1, 20.8], [0.1, 20.95]]); f.box(m, x - 0.24, x + 0.24, 17.05, 17.95, 0, 0.34);
  }
  // rails between the storeys
  for (const y of [12.05, 17.1]) for (const [a, b] of [[-75, -24], [-24, 24], [24, 75]]) rails(f, m, a * deg + 0.26, b * deg - 0.26, y, 0.85, 0.24, 0.24, 0.17);
  for (const a of [-49, 49]) f.arc(m, a * deg, 7.15, 0.16, 0.26, 0, 0.05, 0, Math.PI * 2, 14);
  // the man at his window
  f.arc('#6f6b63', 0, 6.85, 0, 0.46, 0.02, 0.05, 0, Math.PI, 12); f.box(m, -0.95, -0.46, 6.72, 7.62, 0, 0.14); f.box(m, 0.46, 0.95, 6.72, 7.62, 0, 0.14); f.arc(m, 0, 6.85, 0.44, 0.58, 0, 0.18, 0, Math.PI, 12); f.box(m, -0.95, 0.95, 7.42, 7.62, 0, 0.16);
  f.ball('#a39e92', [0, 7.0, 0.16], [0.26, 0.16, 0.14], 8); f.ball('#a39e92', [0.03, 7.24, 0.24], [0.1, 0.13, 0.11], 9); f.ball('#a39e92', [0.03, 7.35, 0.22], [0.13, 0.05, 0.13], 8); f.limb('#a39e92', [-0.28, 6.96, 0.2], [0.1, 6.88, 0.32], 0.07, 0.05, 6); f.limb('#a39e92', [0.28, 6.96, 0.2], [-0.05, 6.86, 0.33], 0.07, 0.05, 6);
  for (const s of [-1, 1]) f.prism(m, s > 0 ? [[1.05, 7.64], [1.05, 7.76], [0.3, 8.06], [0.3, 7.94]] : [[-0.3, 7.94], [-0.3, 8.06], [-1.05, 7.76], [-1.05, 7.64]], 0, 0.32);
  bend(p, f, cx, cz, r, 0, 0.8);
  const ring = (prof: Pt2[], mat: Mat = m) => p.lathe(mat, prof.map(([d, y]): Pt2 => [r + d, y]), cx, cz, 26, -Math.PI * 0.52, Math.PI * 0.52);
  ring([[-2.2, 5.05], [-1.2, 5.3], [-0.45, 5.75], [-0.1, 6.2], [0.02, 6.3], [0.24, 6.42], [0.26, 6.6], [0.42, 6.72], [-0.1, 6.8]]);
  ring([[0, 11.1], [0.1, 11.14], [0.1, 11.4], [0.18, 11.46], [0.42, 11.75], [0.46, 11.98], [-0.1, 12.08]]);
  ring([[0, 16.0], [0.1, 16.05], [0.1, 16.35], [0.18, 16.42], [0.42, 16.75], [0.46, 17.0], [-0.1, 17.12]]);
  ring([[0, 20.9], [0.08, 20.95], [0.08, 21.2], [0.36, 21.45], [0.4, 21.65], [-2.9, 21.75]]);
  for (let i = 0; i < 5; i++) { const [a, b] = [-90 + i * 36, -54 + i * 36].map((v) => (v * Math.PI) / 180), q = (t: number): Pt2 => [cx + Math.sin(t) * (r + 0.1), cz + Math.cos(t) * (r + 0.1)]; p.on(q(a), q(b), (g, l) => { rails(g, m, 0.16, l - 0.16, 21.7, 0.85, -0.05, 0.25, 0.17); g.box(m, -0.16, 0.16, 21.7, 22.62, -0.2, 0.14); }); }
  // small window behind the rail, carved shield over it
  p.pane({ x: cx, w: 1.2, lo: 22.0, hi: 24.0 }, 0.02, sash, 2, 1, 0.06, PANE); frame(p, m, cx - 0.78, cx + 0.78, 21.9, 24.15, 0, 0.17, 0.08); cartouche(p, m, cx, 24.25, 0.9, 0.03);
  parapet49(p, m, 4.7);
}
/** parapet with balusters between piers over the eaves */
function parapet49(p: Part, m: Mat, L: number): void {
  const n = Math.max(1, Math.round(L / 2.75)), s = L / n;
  p.box(m, 0, L, 26.2, 26.42, -0.1, 0.34); p.box(m, 0, L, 27.18, 27.34, -0.1, 0.36);
  for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.3, Math.max(0.3, i * s)); p.box(m, x - 0.3, x + 0.3, 26.42, 27.18, -0.05, 0.3); if (i < n) rails(p, m, i * s + (i ? 0.3 : 0.6), (i + 1) * s - (i + 1 < n ? 0.3 : 0.6), 26.42, 0.76, 0.13, 0.42, 0.18); }
}
/** a straight side of number 49; `cols`: places of the columns, `flat` of pilasters */
export function side49(p: Part, { m }: Place, L: number, axes: number[], cols: number[], flat: number[], sign: [number, number] | null): void {
  for (const [y0, y1] of [[7.75, 11.15], [12.95, 16.1]]) for (const x of cols) { p.box(m, x - 0.27, x + 0.27, y0 - 1.0, y0, 0, 0.32); ledge(p, m, x - 0.27, x + 0.27, 0.32, [[0, y0 - 0.1], [0.05, y0 - 0.05], [0.05, y0], [-0.2, y0 + 0.02]]); post(p, m, x, 0.1, y0, y1, 0.18, 8, 0.36); }
  for (const [y0, y1] of [[7.75, 11.15], [12.95, 16.1]]) for (const x of flat) { p.box(m, x - 0.27, x + 0.27, y0 - 1.0, y0, 0, 0.16); pilaster(p, m, x, 0.42, y0, y1, 0, 0.12, 'ionic'); }
  for (const x of axes) for (const y of [9.8, 14.8]) { const c = y + 0.375; archivolt(p, m, x, c, [[0.625, 0.74, 0.05], [0.74, 0.82, 0.1]], 0, 0, Math.PI, 10); p.detail(0.1, () => { p.prism(m, [[x - 0.09, c + 0.58], [x + 0.09, c + 0.58], [x + 0.14, c + 0.95], [x - 0.14, c + 0.95]], 0, 0.16); p.ball(m, [x, c + 0.8, 0.16], [0.08, 0.1, 0.06], 6); for (const s of [-1, 1]) { p.box(m, x + s * 0.82 - 0.14, x + s * 0.82 + 0.14, y + 0.22, y + 0.38, 0, 0.1); for (const [u, v] of [[0.62, 0.72], [0.82, 0.55]]) p.limb(m, [x + s * (u - 0.1), c + v + 0.03, 0.02], [x + s * (u + 0.1), c + v - 0.03, 0.02], 0.07, 0.04, 4); } }); }
  for (const x of axes) p.arc(m, x, 7.2, 0.14, 0.23, 0, 0.05, 0, Math.PI * 2, 12);
  for (const x of cols) if (x > 0.3 && x < L - 0.3) { p.box(m, x - 0.2, x + 0.2, 17.95, 20.35, 0, 0.09); ledge(p, m, x - 0.2, x + 0.2, 0.09, [[0, 20.12], [0.03, 20.15], [0.03, 20.2], [0, 20.23]]); ledge(p, m, x - 0.2, x + 0.2, 0.09, [[0, 20.33], [0.08, 20.42], [0.08, 20.6], [-0.09, 20.62]]); }
  parapet49(p, m, L);
  if (!sign) return;
  const [a, b] = sign, green: Mat = '#3f7566';
  p.text(green, 'ROLEX', (a + b) / 2, 17.0, 0.85, 0.72, 0.14, 7.2, true); for (const x of [a - 0.7, b + 0.7]) coronet(p, x, 16.95, 0.75, 1.0);
}
/** the large sign on the roof over the corner */
export function sign49(p: Part): void {
  p.text('#3f7566', 'ROLEX', 4.4, 28.0, 1.7, -0.75, 0.22, 6.6, true); coronet(p, 4.5, 29.8, -0.65, 1.7);
  for (let x = 0.6; x < 8.4; x += 1.25) { p.limb(IRON, [x, 26.6, -0.95], [x, 29.5, -0.95], 0.035, 0.035, 4); p.limb(IRON, [x, 29.2, -0.95], [x, 26.6, -2.2], 0.03, 0.03, 4); } for (const y of [28.2, 29.3]) p.box(IRON, 0.5, 8.3, y - 0.03, y + 0.03, -0.98, -0.92);
}

/** number 43: columns under flat arches, gables over them, a bay over two storeys on heavy consoles, a turret of glass on the corner */
export function house43(p: Part, { m }: Place): void {
  const L = 18.37, X = [1.4, 4.0, 6.6, 9.2, 11.8], c = 15.1, wall: Mat = '#d0c8bb', white: Mat = 'sash#d9d7cf', blue: Mat = 'metal#6f8694';
  // long balcony over four windows
  const [a, b] = [0.45, 10.4];
  stony(p, m, a, b, 9.35, 1.15, [0.75, 2.2, 3.2, 4.8, 5.8, 7.4, 8.4, 10.1], 0.95, 0.92, 5);
  for (const x of X) {
    // flat pilasters beside the windows over the shops
    for (const s of [-1, 1]) { p.box(m, x + s * 0.9 - 0.2, x + s * 0.9 + 0.2, 4.75, 5.3, 0, 0.16); pilaster(p, m, x + s * 0.9, 0.34, 5.3, 8.15, 0, 0.1, 'plain'); }
    // columns with a carved foot, a flat arch on them
    for (const s of [-1, 1]) {
      const u = x + s * 0.88; p.box(m, u - 0.22, u + 0.22, 9.35, 10.2, 0, 0.36); post(p, m, u, 0.17, 10.2, 13.2, 0.155, 10, 0.3);
      p.lathe(m, [[0.17, 10.35], [0.2, 10.45], [0.19, 11.0], [0.2, 11.08], [0.16, 11.14]], u, 0.17, 10); p.box(m, u - 0.22, u + 0.22, 13.2, 13.6, 0, 0.34); leaves(p, m, u, 13.62, 0.3, 0.3, 0.32);
    }
    p.box(m, x - 1.1, x + 1.1, 13.62, 13.95, 0, 0.14); tendril(p, m, x - 0.6, x + 0.6, 13.75, 0.22, 0.14);
    crown(p, m, x - 1.14, x + 1.14, 13.95, 14.2, 0.24, 0.2); arch43(p, m, x, 14.2, 1.36, 0.52, 0.46); archivolt(p, m, x, 12.125, [[0.575, 0.68, 0.06], [0.68, 0.76, 0.12]]);
    // field and head in the gable of the next storey
    shield(p, m, x, 19.05, 0.2, 0.4, 0.46); for (const s of [-1, 1]) { p.box(m, x + s * 0.82 - 0.1, x + s * 0.82 + 0.1, 15.6, 18.2, 0, 0.09); rosette(p, m, x + s * 0.82, 16.6, 0.09, 0.09); bracket(p, m, x + s * 0.84, 18.2, 18.85, 0, 0.3, 0.2); }
  }
  for (const x of [...X, c]) {
    // ears of the frames under the eaves
    for (const s of [-1, 1]) p.box(m, x + s * 0.72 - 0.09, x + s * 0.72 + 0.09, 22.5, 23.5, 0, 0.07); p.box(m, x - 0.84, x + 0.84, 23.42, 23.58, 0, 0.2); p.prism(m, [[x - 0.16, 23.1], [x + 0.16, 23.1], [x + 0.22, 23.62], [x - 0.22, 23.62]], 0, 0.24);
  }
  rails(p, m, X[4] - 0.64, X[4] + 0.64, 9.1, 0.86, 0.16, 0.24, 0.17);
  // bay on consoles shaped like scrolls
  const [u, v, d] = [c - 1.72, c + 1.72, 0.62], pair = [c - 0.72, c + 0.72];
  p.run([[u - 0.18, 0], [u - 0.18, 1.2], [v + 0.18, 1.2], [v + 0.18, 0]], [[-1.2, 8.98], [-0.12, 9.0], [0, 9.1], [0.08, 9.2], [0.08, 9.35], [-1.2, 9.38]], m);
  for (const x of [u + 0.2, c, v - 0.2]) bracket(p, m, x, 7.4, 9.0, 0, 1.05, 0.44);
  for (const x of [u + 0.2, v - 0.2]) { mask(p, m, x, 7.35, 0.3, 0.5, true); pilaster(p, m, x, 0.44, 5.0, 7.1, 0, 0.16, 'plain'); }
  for (const [x0, x1] of [[u, c - 0.18], [c + 0.18, v]]) rails(p, m, x0 + 0.12, x1 - 0.12, 9.35, 0.86, 1.05, 0.25, 0.17); for (const x of [u, c, v]) p.box(m, x - 0.17, x + 0.17, 9.35, 10.24, 0.6, 1.2);
  const foot: Pt2[] = [[u, 0], [u, d], [v, d], [v, 0]];
  for (let i = 0; i < 3; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const mid = i === 1, wins = (mid ? [l / 2 - 0.72, l / 2 + 0.72] : []).flatMap((x): Win[] => [{ x, w: 0.98, lo: 9.9, hi: 12.7, arch: true }, { x, w: 0.96, lo: 15.75, hi: 18.1 }]);
    if (!mid) { q.wall(wall, 0, l, 9.35, 19.0); return; }
    high(q, wall, 0, l, 9.35, 19.0, wins, 0.22); glaze(q, white, wins, 2, 1, 0.18);
    for (const o of wins) if (o.arch) archivolt(q, m, o.x, o.hi - o.w / 2, [[o.w / 2, o.w / 2 + 0.1, 0.05]]); else frame(q, m, o.x - 0.56, o.x + 0.56, 15.68, 18.2, 0, 0.08, 0.05);
    for (const x of [0.17, l / 2, l - 0.17]) for (const [y0, y1] of [[10.24, 13.25], [15.7, 18.35]]) { post(q, m, x, 0.12, y0, y1, 0.14, 10, 0.3); q.lathe(m, [[0.155, y0 + 0.16], [0.18, y0 + 0.24], [0.17, y0 + 0.75], [0.18, y0 + 0.82], [0.145, y0 + 0.88]], x, 0.12, 10); q.box(m, x - 0.2, x + 0.2, y0 - 0.55, y0, 0, 0.32); }
  });
  crown(p, m, u, v, 13.25, 14.05, d + 0.12, 0.26); arch43(p, m, c, 14.05, 1.95, 0.72, d + 0.36); cartouche(p, m, c, 14.05, 0.9, d + 0.14);
  p.box(m, u, v, 14.9, 15.12, 0, d + 0.1, true);
  crown(p, m, u, v, 18.35, 19.05, d + 0.12, 0.26); p.box('metal#8b9290', u - 0.2, v + 0.2, 19.05, 19.12, 0, d + 0.3, true);
  for (const s of [-1, 1]) p.prism(m, s > 0 ? [[c + 1.95, 19.1], [c + 1.95, 19.24], [c + 0.45, 19.86], [c + 0.45, 19.72]] : [[c - 0.45, 19.72], [c - 0.45, 19.86], [c - 1.95, 19.24], [c - 1.95, 19.1]], 0.1, d + 0.34); shield(p, m, c, 19.75, d + 0.05, 0.8, 0.9);
  // sheet over the gutter, dormers with gables
  p.quad(blue, [0, 26.22, 0.4], [13.6, 26.22, 0.4], [13.6, 26.95, -0.2], [0, 26.95, -0.2]);
  p.quad(SLATE, [0, 26.9, 0.06], [4.0, 26.9, 0.06], [4.0, 28.45, 0.03], [0, 28.45, 0.03]);
  for (const x of X) stamp(p, 'k43 dormer', x, 0, 0.16, (q) => {
    q.box(blue, -0.72, 0.72, 26.6, 28.3, -2.4, -0.1, true); for (const s of [-1, 1]) q.pane({ x: s * 0.31, w: 0.56, lo: 26.95, hi: 28.15 }, -0.08, white, 1, 1, 0.05, PANE);
    q.prism(blue, [[-0.92, 28.3], [0.92, 28.3], [0, 28.95]], -2.6, 0.06); q.prism('metal#9fb0ba', [[-0.6, 28.38], [0.6, 28.38], [0, 28.8]], 0.06, 0.08);
  });
  // turret of glass
  const t0 = 13.75, e: V3[] = [[t0, 26.25, 0.42], [L, 26.25, 0.42], [L, 29.35, 0.12], [t0 + 0.35, 29.35, 0.12]];
  p.quad('glass#7f9dae', e[0], e[1], e[2], e[3]);
  for (let i = 0; i <= 4; i++) { const k = i / 4, x0 = t0 + (L - t0) * k, x1 = t0 + 0.35 + (L - t0 - 0.35) * k; p.limb(blue, [x0, 26.25, 0.44], [x1, 29.35, 0.14], 0.06, 0.06, 5); }
  for (const y of [26.3, 27.8, 29.3]) { const z = 0.46 - ((y - 26.25) * 0.3) / 3.1; p.box(blue, t0 + ((y - 26.25) * 0.35) / 3.1, L, y - 0.05, y + 0.05, z - 0.06, z + 0.03); }
  p.box(blue, t0 + 0.2, L + 0.1, 29.35, 29.5, -0.8, 0.3, true); p.railing(IRON, t0 + 0.35, L, 29.5, 0.5, 0.1, 0.22, 0.02);
}
/** balustrade like the shared one, its balusters with fewer sides and open behind */
const rails = (p: Part, m: Mat, x0: number, x1: number, y0: number, h: number, z: number, step = 0.34, d = 0.26): void => {
  const n = Math.max(2, Math.round((x1 - x0) / step)), r = Math.min(0.11, step * 0.34), a = y0 + h * 0.16, k = h * 0.66;
  p.box(m, x0, x1, y0, a, z - d / 2, z + d / 2, true); p.box(m, x0, x1, y0 + h * 0.82, y0 + h, z - d / 2 - 0.05, z + d / 2 + 0.05, true);
  const rings = [[0.72, 0], [0.62, 0.1], [1, 0.34], [0.76, 0.56], [0.42, 0.84], [0.72, 1]].map(([w, v]): Pt2 => [w * r, a + v * k]), turn = [-1.7, -0.6, 0.6, 1.7].map((t): Pt2 => [Math.sin(t), Math.cos(t)]);
  p.detail(0.16, () => p.curve(() => { for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; for (let j = 0; j < 5; j++) for (let t = 0; t < 3; t++) { const at = (g: number, u: number): V3 => [x + turn[u][0] * rings[g][0], rings[g][1], z + turn[u][1] * rings[g][0]]; p.quad(m, at(j, t), at(j, t + 1), at(j + 1, t + 1), at(j + 1, t)); } } }));
};
/** column before a wall: fewer mouldings than the shared one, and open behind, where nobody sees it */
const post = (p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, seg = 10, cap = r * 2): void => {
  p.lathe(m, [[r * 1.36, y0], [r * 1.36, y0 + r * 0.24], [r * 1.1, y0 + r * 0.5], [r, y0 + r * 0.82], [r * 0.87, y1 - cap], [r * 0.98, y1 - cap + r * 0.12], [r * 0.87, y1 - r * 0.85], [r * 1.26, y1 - r * 0.4]], x, z, Math.max(5, Math.round(seg * 0.62)), -Math.PI * 0.62, Math.PI * 0.62);
  p.box(m, x - r * 1.35, x + r * 1.35, y1 - r * 0.4, y1, z - r * 1.35, z + r * 1.35, true);
};
/** flat arch over a window, closed inside */
function arch43(p: Part, m: Mat, x: number, y: number, half: number, rise: number, d: number): void {
  const r = (half * half + rise * rise) / (2 * rise), t = Math.asin(half / r), c = y + rise - r;
  p.arc(m, x, c, r - 0.02, r + 0.1, 0, d * 0.8, Math.PI / 2 - t, Math.PI / 2 + t, 9); p.arc(m, x, c, r + 0.1, r + 0.18, 0, d, Math.PI / 2 - t, Math.PI / 2 + t, 9);
  p.prism(m, [[x + half, y], ...bow(x, c, r, 90 - (t * 180) / Math.PI, 90 + (t * 180) / Math.PI, 10)], 0, d * 0.3);
}

// ---------------------------------------------------------------- west side: numbers 12 to 4

const DARK12: Mat = '#55534d';
/** number 12, Thonet house: two storeys of glass between dark piers with a coat of arms; windows with half columns under gables */
export function house12(p: Part, { m }: Place, L: number, axes: number[], bays: Array<[number, number]>, long: boolean): void {
  const steel: Mat = 'metal#4c4f50';
  // piers of dark blocks, arms on each
  const piers: Array<[number, number]> = []; let from = 0;
  for (const [a, b] of bays) { piers.push([from, a]); from = b; } piers.push([from, L]);
  piers.forEach(([a, b]) => {
    for (let y = 4.4, k = 0; y < 11.1; y += 0.52, k++) p.box(k % 2 ? '#5b5952' : DARK12, a + 0.02, b - 0.02, y + 0.04, y + 0.48, 0, 0.17, true);
    p.box(DARK12, a, b, 4.4, 11.2, 0, 0.09, true);
    ledge(p, m, a - 0.04, b + 0.04, 0.12, [[0, 11.1], [0.06, 11.15], [0.1, 11.3], [0.1, 11.42], [0, 11.46]]);
    const x = (a + b) / 2; if (b - a > 0.7) { shield(p, '#3f3e3a', x, 9.35, 0.17, 0.62, 0.8); p.detail(0.09, () => { for (const s of [-1, 1]) { p.arc('#3f3e3a', x + s * 0.32, 9.65, 0.04, 0.15, 0.1, 0.24, 0, Math.PI * 2, 9); p.arc('#3f3e3a', x + s * 0.34, 9.15, 0.04, 0.14, 0.1, 0.24, 0, Math.PI * 2, 9); } p.arc('#3f3e3a', x, 9.86, 0.05, 0.17, 0.1, 0.26, 0, Math.PI, 8); }); }
    if (long) bracket(p, m, x, 10.9, 12.05, 0.1, 1.0, 0.5);
  });
  for (const [a, b] of bays) {
    p.box(steel, a, b, 7.2, 7.95, -0.1, 0.12); p.box('#a9a59b', a, b, 7.34, 7.82, 0.12, 0.15);
    // slim columns of cast iron before the panes
    if (long) for (const k of [1, 2]) { const x = a + ((b - a) * k) / 3; p.column('#8d897f', x, 0.02, 7.95, 11.1, 0.11, 8, 0.4); }
  }
  // windows of the first floor: half columns with a carved foot
  for (const x of axes) {
    for (const s of [-1, 1]) {
      const u = x + s * 0.86; p.box(m, u - 0.2, u + 0.2, 12.45, 13.3, 0, 0.26); p.lathe(m, [[0.2, 13.3], [0.2, 13.42], [0.15, 13.46], [0.19, 13.55], [0.17, 14.1], [0.19, 14.2], [0.14, 14.26], [0.13, 15.5], [0.17, 15.54], [0.17, 15.75]], u, 0.09, 8, -Math.PI / 2, Math.PI / 2); p.box(m, u - 0.18, u + 0.18, 15.75, 16.12, 0, 0.26);
    }
    p.box(m, x - 0.68, x + 0.68, 15.8, 16.12, 0, 0.1);
    crown(p, m, x - 1.06, x + 1.06, 16.12, 16.42, 0.24, 0.2);
    p.prism(m, [[x - 1.1, 16.42], [x + 1.1, 16.42], [x, 16.98]], 0, 0.2); for (const s of [-1, 1]) p.prism(m, s > 0 ? [[x + 1.3, 16.42], [x + 1.3, 16.55], [x, 17.18], [x, 17.05]] : [[x, 17.05], [x, 17.18], [x - 1.3, 16.55], [x - 1.3, 16.42]], 0, 0.44);
    // second floor: consoles carry a flat arch over a carved field
    for (const s of [-1, 1]) { bracket(p, m, x + s * 0.8, 20.55, 21.45, 0, 0.32, 0.22); p.detail(0.09, () => { p.limb(m, [x + s * 0.8, 20.55, 0.06], [x + s * 0.8, 20.08, 0.05], 0.08, 0.03, 5); }); }
    p.detail(0.09, () => tendril(p, m, x - 0.55, x + 0.55, 21.12, 0.34, 0.03)); crown(p, m, x - 1.0, x + 1.0, 21.4, 21.6, 0.1, 0.26); arch43(p, m, x, 21.6, 1.22, 0.42, 0.42);
    // third floor: frame with ears, a small head
    for (const s of [-1, 1]) { p.box(m, x + s * 0.76 - 0.1, x + s * 0.76 + 0.1, 24.05, 24.95, 0, 0.07); p.detail(0.06, () => { for (let k = 0; k < 6; k++) p.box(m, x + s * 0.66 - 0.03, x + s * 0.66 + 0.03, 23.12 + k * 0.14, 23.18 + k * 0.14, 0, 0.08); }); }
    p.arc(m, x, 23.95, 1.0, 1.14, 0, 0.16, Math.PI * 0.3, Math.PI * 0.7, 8); p.prism(m, [[x - 0.1, 24.85], [x + 0.1, 24.85], [x + 0.15, 25.25], [x - 0.15, 25.25]], 0, 0.22); p.ball(m, [x, 25.08, 0.24], [0.1, 0.12, 0.07], 6);
  }
  if (long) {
    // balcony over the whole front
    p.run([[0, 0], [0, 1.0], [L, 1.0], [L, 0]], [[-1.0, 12.02], [-0.1, 12.05], [0, 12.15], [0.08, 12.28], [0.08, 12.46], [-1.0, 12.5]], m);
    const n = 11, s = (L - 0.4) / n; for (let i = 0; i <= n; i++) { const x = 0.2 + i * s; p.box(m, x - 0.17, x + 0.17, 12.46, 13.42, 0.68, 1.0); if (i) rails(p, m, x - s + 0.17, x - 0.17, 12.46, 0.92, 0.84, 0.3, 0.17); }
    for (const x of [0.13, L - 0.13]) p.on([x, 0.05], [x, 0.7], (q, l) => rails(q, m, 0, l, 12.46, 0.92, 0, 0.3, 0.17));
  }
  // garlands in the frieze under the eaves
  p.detail(0.1, () => { const n = Math.round(L / 1.35); for (let i = 0; i < n; i++) { const x = ((i + 0.5) * L) / n; rosette(p, m, x, 25.55, 0.02, 0.12); } });
  // round eyes in dormers of stone
  const n = Math.round(L / 6.2); for (let i = 0; i < n; i++) stamp(p, `k12 eye${m}`, ((i + 0.5) * L) / n, 27.2, 0, (q) => {
    q.box('#8f8a7f', -1.0, 1.0, 0, 0.55, -1.2, 0.02, true); q.arc('#8f8a7f', 0, 0.72, 0.5, 0.86, -1.2, 0.08, 0, Math.PI, 12); q.arc('#a09a8e', 0, 0.72, 0.42, 0.56, 0, 0.14, 0, Math.PI * 2, 14); q.arc('glass#2c353b', 0, 0.72, 0, 0.44, -0.1, 0.03, 0, Math.PI * 2, 12);
    for (const s of [-1, 1]) q.arc('#8f8a7f', s * 1.0, 0.3, 0.05, 0.26, -0.3, 0.12, 0, Math.PI * 2, 10); q.box('#8f8a7f', -0.14, 0.14, 1.52, 1.72, -0.2, 0.14); q.ball('#8f8a7f', [0, 1.88, -0.03], 0.18, 9);
  });
}
/** pilasters between the pairs of windows on the side of number 12 */
export function side12(p: Part, o: Place, L: number, axes: number[], bays: Array<[number, number]>): void {
  house12(p, o, L, axes, bays, false);
  const m = o.m;
  for (const i of [1, 3, 5]) { const x = (axes[i] + axes[i + 1]) / 2; for (const [a, b] of [[12.5, 17.35], [17.65, 22.3], [22.45, 25.1]]) { p.box(m, x - 0.34, x + 0.34, a, b, 0, 0.12); frame(p, m, x - 0.25, x + 0.25, a + 0.25, b - 0.3, 0.12, 0.05, 0.03); ledge(p, m, x - 0.34, x + 0.34, 0.12, [[0, b - 0.18], [0.07, b - 0.12], [0.07, b], [0, b]]); } }
  for (const x of axes) rails(p, m, x - 0.64, x + 0.64, 12.46, 0.8, 0.14, 0.26, 0.17);
}

/** number 10: the round corner with three windows, a balcony of iron before the second floor, a drum of glass on the roof */
export function corner10(p: Part, { m }: Place): void {
  const chord = 5.62, sag = 1.08, r = (chord * chord / 4 + sag * sag) / (2 * sag), l = r * Math.asin(chord / 2 / r) * 2, h = l / 2, cx = chord / 2, cz = sag - r;
  const f = new Part(), wall: Mat = '#d6d4cd', sash: Mat = 'sash#d9d8d2', at = [-2.1, 0, 2.1];
  const floors: Array<[number, number, number]> = [[1.3, 6.15, 9.2], [1.2, 11.05, 13.3], [1.15, 15.0, 17.65], [1.15, 19.45, 21.4], [1.15, 23.35, 25.2]];
  const wins = floors.flatMap(([w, lo, hi]) => at.map((x): Win => ({ x, w, lo, hi })));
  high(f, wall, -h, h, 4.4, 27.3, wins, 0.26); wins.forEach((w, i) => glaze(f, i < 3 ? 'sash#b9b7ae' : sash, [w], i < 3 ? 3 : 2, 1, 0.2));
  for (const w of wins) frame(f, m, w.x - w.w / 2 - 0.1, w.x + w.w / 2 + 0.1, w.lo - 0.08, w.hi + 0.1, 0, 0.1, 0.05);
  for (const x of [-3.0, -1.05, 1.05, 3.0]) {
    // consoles under the balcony, slim strips with drops between the windows over it
    bracket(f, m, x, 13.1, 14.0, 0, 0.55, 0.3); f.box(m, x - 0.2, x + 0.2, 11.0, 13.1, 0, 0.05);
    for (const [y0, y1] of [[15.3, 18.0], [19.5, 21.9]]) { f.box(m, x - 0.17, x + 0.17, y0, y1, 0, 0.07); f.detail(0.09, () => { rosette(f, m, x, y1 - 0.3, 0.07, 0.14); f.limb(m, [x, y1 - 0.42, 0.09], [x, y1 - 1.5, 0.08], 0.07, 0.025, 5); }); }
    f.box(m, x - 0.25, x + 0.25, 23.3, 25.4, 0, 0.05);
  }
  f.box(m, -h, h, 18.2, 18.35, 0, 0.12); arch43(f, m, 0, 18.35, 1.2, 0.62, 0.36); cartouche(f, m, 0, 18.25, 0.95, 0.1);
  f.detail(0.09, () => { tendril(f, m, -2.8, 2.8, 22.45, 0.36, 0.03); });
  const band = (a: number, b: number, d: number) => f.run([[-h, 0], [h, 0]], [[0, a], [d * 0.3, a], [d * 0.5, a + (b - a) * 0.36], [d, a + (b - a) * 0.68], [d, a + (b - a) * 0.9], [0, b]], m);
  band(9.85, 10.35, 0.24); band(18.95, 19.3, 0.12); band(22.7, 23.2, 0.24); band(5.6, 5.95, 0.12);
  f.run([[-h, 0], [h, 0]], [[0, 25.75], [0.08, 25.8], [0.08, 26.0], [0.05, 26.05], [0.1, 26.75], [0.62, 26.85], [0.62, 27.05], [0.72, 27.15], [0.78, 27.3], [-1.2, 27.4]], m);
  for (let i = 0; i < 9; i++) f.box(m, -h + 0.2 + i * ((l - 0.4) / 8) - 0.1, -h + 0.2 + i * ((l - 0.4) / 8) + 0.1, 26.1, 26.85, 0.03, 0.42);
  // balcony: slab and a rail of scrolls between posts
  f.run([[-h + 0.05, 0], [-h + 0.05, 0.75], [h - 0.05, 0.75], [h - 0.05, 0]], [[-0.7, 13.95], [-0.12, 14.0], [0, 14.1], [0.07, 14.2], [0.07, 14.34], [-0.75, 14.37]], m);
  sole(p, wall, cx, cz, r, h, 4.41);
  bend(p, f, cx, cz, r, 0, 0.8);
  const R = r + 0.72, a0 = (h - 0.05) / r, n = 8;
  for (let i = 0; i < n; i++) { const e = (k: number): Pt2 => { const t = -a0 + (2 * a0 * k) / n; return [cx + Math.sin(t) * R, cz + Math.cos(t) * R]; }; p.on(e(i), e(i + 1), (q, w) => { scrollwork(q, IRON, 0, w, 14.37, 15.35, 0, 0.8); q.box(IRON, 0, w, 15.35, 15.4, -0.03, 0.03); q.box(IRON, -0.03, 0.03, 14.37, i % 2 ? 15.4 : 15.62, -0.03, 0.03); if (i % 2 === 0) q.arc(IRON, 0, 15.62, 0.05, 0.12, -0.015, 0.015, 0, Math.PI * 2, 8); }); }
  // drum of glass under a ring of sheet metal
  const ring = (mat: Mat, prof: Pt2[]) => p.lathe(mat, prof, cx, cz, 28, -Math.PI * 0.62, Math.PI * 0.62);
  ring('metal#d2d5d5', [[r - 0.75, 27.35], [r - 0.7, 27.6]]); ring('glass#6f94ad', [[r - 0.75, 27.6], [r - 0.75, 28.6]]); ring('metal#dcdedd', [[r - 0.8, 28.55], [r - 0.3, 28.6], [r - 0.22, 28.75], [r - 0.28, 30.0], [r - 0.4, 30.1], [0, 30.3]]);
  for (let i = 0; i <= 12; i++) { const t = -1.9 + (i * 3.8) / 12; p.limb('metal#d2d5d5', [cx + Math.sin(t) * (r - 0.72), 27.55, cz + Math.cos(t) * (r - 0.72)], [cx + Math.sin(t) * (r - 0.72), 28.6, cz + Math.cos(t) * (r - 0.72)], 0.05, 0.05, 4); }
}

// ---------------------------------------------------------------- west side: numbers 30 to 14

const BRONZE: Mat = '#4a382c';
/** two windows side by side, `gap` between them */
const twin = (x: number, w: number, gap: number, lo: number, hi: number, arch = false): Win[] => [-1, 1].map((s) => ({ x: x + (s * (w + gap)) / 2, w, lo, hi, arch }));
/** window front of cast iron from x0 to x1 over the shops, small columns at its ends */
function iron26(p: Part, x0: number, x1: number, y0: number, y1: number, m: Mat = BRONZE): void {
  p.box(m, x0, x1, y1 - 0.62, y1 - 0.12, 0, 0.2); p.box(m, x0 - 0.08, x1 + 0.08, y1 - 0.12, y1, 0, 0.42, true); p.box(m, x0, x1, y0 - 0.2, y0, 0, 0.22, true);
  for (const x of [x0 + 0.14, x1 - 0.14]) { p.lathe(m, [[0.12, y0], [0.12, y0 + 0.2], [0.075, y0 + 0.24], [0.075, y0 + 1.0], [0.09, y0 + 1.05], [0.065, y0 + 1.1], [0.065, y1 - 1.0], [0.14, y1 - 0.72], [0.14, y1 - 0.62]], x, 0.14, 8, -Math.PI / 2, Math.PI / 2); bracket(p, m, x, y1 - 0.6, y1 - 0.12, 0.2, 0.2, 0.18); }
}
/** number 26 along one street: axes of two windows, columns over two storeys between them, balconies with a shell under them */
export function house26(p: Part, { m }: Place, L: number, axes: number[], balconies: Array<number | Pt2>, cols: number[], dormers: number[], iron = true): void {
  for (const x of axes) {
    if (iron) iron26(p, x - 1.72, x + 1.72, 5.75, 9.25);
    post(p, m, x, 0.04, 13.7, 16.1, 0.12, 8, 0.24); post(p, m, x, 0.04, 18.25, 20.2, 0.11, 8, 0.22); post(p, m, x, 0.04, 21.95, 22.95, 0.09, 8, 0.18);
    for (const s of [-1, 1]) archivolt(p, m, x + s * 0.6, 22.8, [[0.48, 0.6, 0.08]]);
    p.prism(m, [[x - 0.14, 23.2], [x + 0.14, 23.2], [x + 0.2, 23.6], [x - 0.2, 23.6]], 0, 0.16);
  }
  for (const x of cols) {
    // pedestal with a cut stone, the column over two storeys, its strip in the attic
    p.box(m, x - 0.42, x + 0.42, 12.95, 14.5, 0, 0.42); ledge(p, m, x - 0.42, x + 0.42, 0.42, [[0, 14.4], [0.07, 14.46], [0.07, 14.6], [-0.3, 14.62]]); p.prism(m, [[x - 0.2, 13.75], [x, 13.4], [x + 0.2, 13.75], [x, 14.1]], 0.42, 0.48);
    p.lathe(m, [[0.38, 14.6], [0.38, 14.7], [0.32, 14.74], [0.34, 14.82], [0.29, 14.9], [0.29, 16.4], [0.25, 19.75]], x, 0.12, 14, -Math.PI / 2, Math.PI / 2); leaves(p, m, x, 19.75, 0.85, 0.42, 0.66);
    p.box(m, x - 0.27, x + 0.27, 21.7, 23.85, 0, 0.14); p.box(m, x - 0.17, x + 0.17, 21.95, 23.3, 0.14, 0.17); leaves(p, m, x, 23.35, 0.45, 0.16, 0.44);
  }
  const spans: Array<[number, number, number]> = []; let from = 0;
  for (const x of cols) { if (x - 0.48 > from) spans.push([from, x - 0.48, 0.05]); spans.push([Math.max(0, x - 0.48), Math.min(L, x + 0.48), 0.4]); from = Math.min(L, x + 0.48); } if (from < L - 0.02) spans.push([from, L, 0.05]);
  steps(p, m, spans, 20.55, 21.65, 0.38);
  for (const v of balconies) {
    const [x, half] = Array.isArray(v) ? v : [v, 1.95], [a, b] = [x - half, x + half];
    p.run([[a, 0], [a, 1.15], [b, 1.15], [b, 0]], [[-1.15, 12.5], [-0.12, 12.55], [0, 12.65], [0.08, 12.78], [0.08, 12.95], [-1.15, 12.98]], m);
    for (const s of [-1, 1]) { const u = x + s * (half - 0.33); bracket(p, m, u, 11.35, 12.55, 0, 1.0, 0.36); bracket(p, m, u, 10.2, 11.4, 0, 0.5, 0.32); mask(p, m, u, 10.75, 0.42, 0.32, false); p.box(m, x + s * (half - 0.15) - 0.17, x + s * (half - 0.15) + 0.17, 12.95, 13.85, 0.78, 1.15); p.box('#4d4a45', x + s * (half - 0.15) - 0.2, x + s * (half - 0.15) + 0.2, 13.85, 13.92, 0.74, 1.19, true); }
    if (half > 1.5) {
    // shell with a head between festoons under the slab
    p.lathe(m, [[0.05, 11.75], [0.45, 11.95], [0.85, 12.25], [1.05, 12.5]], x, 0, 16, -Math.PI / 2, Math.PI / 2);
    p.detail(0.1, () => { for (let k = 0; k < 9; k++) { const t = -1.35 + k * 0.34; p.limb(m, [x + Math.sin(t) * 0.12, 11.78, Math.cos(t) * 0.12], [x + Math.sin(t) * 1.02, 12.46, Math.cos(t) * 1.02], 0.03, 0.06, 4); } }); mask(p, m, x, 12.15, 0.85, 0.3, false);
    }
    scrollwork(p, IRON, a + 0.32, b - 0.32, 12.98, 13.75, 1.02, 0.7); p.box(IRON, a + 0.3, b - 0.3, 13.75, 13.8, 0.98, 1.06);
    for (const u of [a + 0.06, b - 0.06]) p.on(u < x ? [u, 0] : [u, 0.8], u < x ? [u, 0.8] : [u, 0], (q, l) => scrollwork(q, IRON, 0, l, 12.98, 13.75, 0, 0.7));
  }
  // steep slate behind a low wall over the eaves, dormers under gables
  slope(p, 0, L, 24.7, 0.3, 28.42, 0.06, '#5b626a'); p.run([[0, 0], [L, 0]], [[0.03, 28.25], [0.18, 28.3], [0.24, 28.45], [-0.4, 28.52]], 'metal#4c5458');
  p.box(m, 0, L, 24.7, 25.15, 0.2, 0.44, true); for (const x of cols) p.box(m, Math.max(0, x - 0.35), Math.min(L, x + 0.35), 24.7, 25.3, 0.2, 0.52, true);
  dormers.forEach((x, i) => {
    const big = i === 0, w = big ? 1.15 : 0.85, h = big ? 2.35 : 1.9, y = 24.72, f = 0.56, win: Win = { x, w: 1.0, lo: y + 0.45, hi: y + h - 0.25, arch: true };
    const q = new Part(); q.wall(m, x - w, x + w, y, y + h, [win], 0, 0.2); q.pane(win, -0.16, 'sash#4b3a34', 2, 1, 0.05, PANE); archivolt(q, m, x, y + h - 0.75, [[0.5, 0.62, 0.1]]); crown(q, m, x - w - 0.05, x + w + 0.05, y + h - 0.05, y + h + 0.25, 0.03, 0.2); p.add(q, 0, 0, f);
    for (const s of [-1, 1]) p.box(m, Math.min(x + s * w, x + s * (w - 0.1)), Math.max(x + s * w, x + s * (w - 0.1)), y, y + h, 0, f, true);
    p.prism(m, [[x - w - 0.2, y + h + 0.24], [x + w + 0.2, y + h + 0.24], [x, y + h + 0.95]], 0, f + 0.2);
    if (big) for (const s of [-1, 1]) { p.arc(m, x + s * (w + 0.35), y + 0.75, 0.1, 0.36, 0.2, f, 0, Math.PI * 2, 12); p.prism(m, s > 0 ? [[x + w, y], [x + w + 0.8, y], [x + w + 0.35, y + 0.6], [x + w, y + 1.5]] : [[x - w - 0.8, y], [x - w, y], [x - w, y + 1.5], [x - w - 0.35, y + 0.6]], 0.2, f - 0.05); }
  });
}
/** the glass shop of Lobmeyr: a front of cast iron in red and gold with two figures over its door */
export function lobmeyr(p: Part, x: number): void {
  const red: Mat = '#6f2f28', dark: Mat = '#3c3a38', [a, b] = [x - 2.05, x + 2.05];
  p.box(red, a, b, 4.4, 9.0, 0.05, 0.42, true); p.box(dark, x - 1.35, x + 1.35, 4.62, 5.2, 0.42, 0.45); p.text(GOLD, 'J. L. LOBMEYR', x, 4.72, 0.36, 0.45, 0.04, 6.2, true);
  for (const [y, d] of [[4.4, 0.55], [5.35, 0.66], [8.25, 0.55], [8.95, 0.78]]) { p.box(red, a - 0.05, b + 0.05, y, y + 0.1, 0, d, true); p.box(GOLD, a - 0.05, b + 0.05, y + 0.1, y + 0.125, 0, d - 0.02, true); }
  p.flat('glass#33424a', x - 1.22, x + 1.22, 5.65, 8.1, 0.43); frame(p, GOLD, x - 1.26, x + 1.26, 5.62, 8.13, 0.42, 0.04, 0.05);
  for (const s of [-1, 1]) {
    const u = x + s * 1.66;
    p.pane({ x: u, w: 0.52, lo: 5.6, hi: 7.95, arch: true }, 0.43, red, 1, 1, 0.02, '#4a221e'); archivolt(p, GOLD, u, 7.69, [[0.26, 0.31, 0.47]]);
    p.lathe(dark, [[0.24, 5.48], [0.2, 5.6], [0.16, 5.75], [0.18, 5.95]], u, 0.56, 10); statue(p, dark, u, 5.95, 0.56, 1.6, s > 0 ? 1 : 2);
    for (const k of [-1, 1]) { p.box(GOLD, u + k * 0.36 - 0.012, u + k * 0.36 + 0.012, 5.6, 8.1, 0.42, 0.44); p.arc(GOLD, x + s * 1.05, 5.85 + (k > 0 ? 2.0 : 0), 0.1, 0.14, 0.43, 0.47, 0, Math.PI * 2, 12); }
    // shields with the firm's letters on the cornice
    p.arc(dark, u, 9.45, 0, 0.24, 0.4, 0.5, 0, Math.PI * 2, 14); p.arc(GOLD, u, 9.45, 0.22, 0.29, 0.4, 0.54, 0, Math.PI * 2, 14); p.ball(GOLD, [u, 9.8, 0.48], [0.1, 0.08, 0.06], 6);
  }
  p.box(dark, x - 1.3, x - 0.42, 8.45, 8.78, 0.42, 0.46); p.box(dark, x + 0.42, x + 1.3, 8.45, 8.78, 0.42, 0.46); p.text(GOLD, 'K.K. HOF GLAS', x - 0.86, 8.54, 0.15, 0.46, 0.015, 6, true); p.text(GOLD, 'NIEDERLAGE', x + 0.86, 8.54, 0.15, 0.46, 0.015, 6, true);
  p.arc(red, x, 9.2, 0.34, 0.52, 0.3, 0.75, 0, Math.PI, 12); p.arc(GOLD, x, 9.2, 0.5, 0.54, 0.3, 0.78, 0, Math.PI, 12); eagle(p, dark, x, 8.6, 0.55, 0.85);
}
/** the corner of number 26 to Marco-d'Aviano-Gasse: a bay under a tower with a dome; x along the chord of the corner, the outline stands before it */
export function tower26(p: Part, { m }: Place): void {
  const wall: Mat = '#dbd9d3', sash: Mat = 'sash#4b3a34';
  const low: Pt2[] = [[0, 0], [1.24, 1.18], [4.17, 1.36], [4.25, 0]];
  const foot: Pt2[] = [[0.5, 0.25], [0.05, 1.1], [1.12, 1.78], [4.14, 1.94], [4.75, 0.86], [4.1, 0.3]];
  // below the bay
  for (let i = 0; i < 3; i++) p.on(low[i], low[i + 1], (q, l) => {
    const mid = i === 1, wins: Win[] = mid ? [{ x: l / 2, w: 1.75, lo: 5.8, hi: 8.6 }, { x: l / 2, w: 1.35, lo: 9.75, hi: 12.0 }] : [];
    if (mid) { high(q, wall, 0, l, 4.4, 13.2, wins, 0.25); glaze(q, sash, wins, 2, 1, 0.2); iron26(q, l / 2 - 1.05, l / 2 + 1.05, 5.75, 9.2); frame(q, m, l / 2 - 0.82, l / 2 + 0.82, 9.62, 12.13, 0, 0.13, 0.06); } else q.wall(wall, 0, l, 4.4, 13.2);
    if (mid) for (const s of [-1, 1]) { bracket(q, m, l / 2 + s * 1.2, 11.5, 12.75, 0, 0.55, 0.34); mask(q, m, l / 2 + s * 1.2, 11.2, 0.12, 0.42, true); q.detail(0.1, () => q.limb(m, [l / 2 + s * 1.2, 11.1, 0.08], [l / 2 + s * 1.2, 10.2, 0.05], 0.14, 0.04, 6)); }
    q.detail(0.08, () => { for (let y = 5.7; y < 9; y += 0.45) q.flat('#bdbab3', 0, mid ? l / 2 - 1.1 : l, y, y + 0.02, 0.006); });
  });
  const wrap = (path: Pt2[], a: number, b: number, d: number) => p.run(path, [[0, a], [d * 0.3, a + 0.02], [d * 0.45, a + (b - a) * 0.4], [d, a + (b - a) * 0.66], [d, b], [-1.2, b + 0.04]], m);
  wrap(low, 5.0, 5.5, 0.4); wrap(foot, 12.75, 13.15, 0.18);
  const floors: Array<[number, number, number, number]> = [[13.15, 17.95, 14.05, 16.45], [17.95, 21.5, 18.4, 20.25], [21.5, 24.7, 21.95, 23.35]];
  for (let i = 0; i < 5; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const mid = i === 2, side = i === 1 || i === 3, all: Win[] = [];
    floors.forEach(([y0, y1, lo, hi], k) => {
      const wins = mid ? twin(l / 2, k === 2 ? 0.95 : 1.05, 0.26, lo, hi, k === 2) : side ? [{ x: l / 2, w: 0.55, lo, hi, arch: k === 2 }] : [];
      q.wall(wall, 0, l, y0, y1, wins, 0, 0.24); all.push(...wins);
    });
    glaze(q, sash, all, 2, 1, 0.2); if (!mid && !side) return;
    for (const w of all) if (w.arch) archivolt(q, m, w.x, w.hi - w.w / 2, [[w.w / 2, w.w / 2 + 0.11, 0.08]]); else frame(q, m, w.x - w.w / 2 - 0.08, w.x + w.w / 2 + 0.08, w.lo - 0.08, w.hi + 0.08, 0, 0.08, 0.05);
    for (const x of [0.17, l - 0.17]) for (const [a, b] of [[13.9, 16.7], [18.2, 20.5], [21.75, 23.6]]) { q.box(m, x - 0.15, x + 0.15, a, b, 0, 0.1); ledge(q, m, x - 0.15, x + 0.15, 0.1, [[0, b - 0.25], [0.05, b - 0.2], [0.05, b - 0.05], [0, b]]); }
    if (mid) {
      for (const [a, b, r] of [[14.05, 16.5, 0.1], [18.4, 20.3, 0.1], [21.95, 22.9, 0.08]]) post(q, m, l / 2, 0.05, a, b, r, 8, 0.2);
      q.detail(0.1, () => { for (const s of [-1, 1]) tendril(q, m, l / 2 + s * 0.72 - 0.5, l / 2 + s * 0.72 + 0.5, 13.55, 0.36, 0.03); });
      q.prism(m, [[0.1, 17.2], [l - 0.1, 17.2], [l / 2, 17.85]], 0, 0.14); for (const s of [-1, 1]) q.prism(m, s > 0 ? [[l + 0.1, 17.2], [l + 0.1, 17.33], [l / 2, 18.03], [l / 2, 17.9]] : [[l / 2, 17.9], [l / 2, 18.03], [-0.1, 17.33], [-0.1, 17.2]], 0, 0.38);
      for (const x of [0.25, l / 2, l - 0.25]) bracket(q, m, x, 20.95, 21.4, 0, 0.26, 0.24);
    }
  });
  wrap(foot, 13.8, 13.95, 0.1); wrap(foot, 16.75, 17.2, 0.34); wrap(foot, 20.5, 20.7, 0.1); wrap(foot, 21.3, 21.65, 0.38); wrap(foot, 23.85, 24.72, 0.45);
  // top storey: eight sides, a dome of patterned slate with a lantern
  const c: Pt2 = [2.55, 0.15], R = 1.95, turn = 0.05, ring = (r: number): Pt2[] => Array.from({ length: 9 }, (_, i): Pt2 => { const t = Math.PI * (1.125 - i / 4) + turn; return [c[0] + Math.cos(t) * r, c[1] + Math.sin(t) * r]; });
  const o = ring(R);
  for (let i = 0; i < 8; i++) p.on(o[i], o[i + 1], (q, l) => {
    const w: Win[] = i < 5 ? [{ x: l / 2, w: 0.95, lo: 25.05, hi: 26.35, arch: true }] : [];
    q.wall(wall, 0, l, 24.7, 26.9, w, 0, 0.2); if (!w.length) return; glaze(q, sash, w, 2, 1, 0.16); archivolt(q, m, l / 2, 25.875, [[0.475, 0.6, 0.09]]); q.railing('iron#cfccc4', l / 2 - 0.46, l / 2 + 0.46, 25.05, 0.42, 0.05, 0.12, 0.02);
    q.box(m, 0, 0.14, 24.8, 26.5, 0, 0.06); q.box(m, l - 0.14, l, 24.8, 26.5, 0, 0.06);
  });
  p.run(o, [[0, 26.45], [0.08, 26.5], [0.1, 26.7], [0.28, 26.82], [0.28, 27.0], [-0.5, 27.05]], m);
  const slate: Mat = '#59626a', zinc: Mat = 'metal#4c5458';
  p.lathe(slate, [[1.62, 27.02], [1.86, 27.25], [1.95, 27.6], [1.84, 28.0], [1.5, 28.4], [0.95, 28.75], [0.62, 29.0]], c[0], c[1], 16);
  p.detail(0.1, () => { for (let k = 0; k < 16; k++) { const t = (k * Math.PI) / 8, at = (r: number, y: number): V3 => [c[0] + Math.cos(t) * r, y, c[1] + Math.sin(t) * r]; for (const [r0, y0, r1, y1] of [[1.88, 27.25, 1.97, 27.6], [1.97, 27.6, 1.86, 28.0], [1.86, 28.0, 1.52, 28.4], [1.52, 28.4, 0.96, 28.77]]) p.limb(zinc, at(r0, y0), at(r1, y1), 0.03, 0.03, 4); } });
  p.arc(zinc, c[0], 27.85, 0.24, 0.42, c[1] + 1.4, c[1] + 2.05, 0, Math.PI * 2, 14); p.arc('#20262a', c[0], 27.85, 0, 0.25, c[1] + 1.4, c[1] + 2.0, 0, Math.PI * 2, 12);
  p.lathe(zinc, [[0.75, 28.95], [0.78, 29.08], [0.6, 29.14], [0.5, 29.2]], c[0], c[1], 8); for (let k = 0; k < 8; k++) { const t = (k * Math.PI) / 4; p.limb(zinc, [c[0] + Math.cos(t) * 0.42, 29.2, c[1] + Math.sin(t) * 0.42], [c[0] + Math.cos(t) * 0.42, 30.0, c[1] + Math.sin(t) * 0.42], 0.06, 0.06, 5); }
  p.lathe('#20262a', [[0.3, 29.2], [0.3, 30.0]], c[0], c[1], 8); p.lathe(zinc, [[0.52, 29.98], [0.66, 30.1], [0.5, 30.2], [0.32, 30.45], [0.14, 30.8], [0.05, 31.4], [0.02, 32.2]], c[0], c[1], 8); p.ball(GOLD, [c[0], 32.2, c[1]], 0.07, 6);
}

/** small balcony that swells out before one window: a slab on two consoles, a rail of scrolls */
function basket(p: Part, m: Mat, x: number, y: number, w: number, d: number, drop = 0.9): void {
  const n = 6, at = (k: number): Pt2 => { const t = Math.PI * (1 - k / n); return [x + (Math.cos(t) * w) / 2, 0.06 + Math.sin(t) ** 0.6 * d]; }, rim = Array.from({ length: n + 1 }, (_, k) => at(k));
  p.run(rim, [[-d * 0.9, y - 0.34], [-0.2, y - 0.28], [-0.02, y - 0.16], [0.06, y - 0.08], [0.06, y], [-d, y + 0.02]], m);
  for (const s of [-1, 1]) bracket(p, m, x + s * w * 0.36, y - 0.3 - drop, y - 0.26, 0, d * 0.62, 0.24);
  for (let k = 0; k < n; k++) p.on(at(k), at(k + 1), (q, l) => { scrollwork(q, IRON, 0, l, y + 0.04, y + 0.92, 0, 0.8); q.box(IRON, 0, l, y + 0.92, y + 0.96, -0.025, 0.025); q.box(IRON, -0.02, 0.02, y, y + 0.96, -0.02, 0.02); });
}
/** quarter of a rounded gable over the eaves with small blocks under its rim; `s`: 1 rises to the right */
function wing20(p: Part, m: Mat, wall: Mat, x: number, s: 1 | -1): void {
  const at = (r: number, h: number): Pt2[] => bow(x + s * 2.75, 26.35, r, s > 0 ? 180 : 0, 90, 10, h), shut = (o: Pt2[]): Pt2[] => (s > 0 ? o.reverse() : o);
  const rise = at(2.75, 2.15), inner = at(2.25, 1.7);
  p.prism(wall, shut([...at(2.55, 1.95), [x + s * 2.75, 26.35]]), -0.45, 0.02);
  for (let i = 0; i + 1 < rise.length; i++) p.prism(m, shut([rise[i], rise[i + 1], inner[i + 1], inner[i]]), -0.45, 0.42);
  p.detail(0.14, () => { for (let k = 1; k < 5; k++) { const [u, v] = at(2.12, 1.58)[k * 2]; p.box(m, u - 0.11, u + 0.11, v - 0.13, v + 0.1, 0, 0.34); } });
}
/** number 20: the round corner of Kärntner Straße and Donnergasse with a bay over two storeys of wide windows */
export function corner20(p: Part, { m }: Place): void {
  const r = 3.54, cx = 2.975, cz = -1.92, h = 3.53, wall: Mat = '#d3ccbf', sash: Mat = 'sash#d9d7d0', grey: Mat = 'sash#8f8d86';
  const f = new Part(), low: Win[] = [{ x: 0, w: 2.7, lo: 5.15, hi: 7.5 }, { x: 0, w: 2.7, lo: 9.5, hi: 11.7 }];
  high(f, wall, -h, h, 4.4, 26.0, low, 0.3); low.forEach((w, i) => { f.pane(w, -0.22, i ? sash : grey, i ? 6 : 3, i ? 2 : 0, 0.05, PANE); for (const x of [-0.45, 0.45]) f.box(i ? sash : grey, x - 0.05, x + 0.05, w.lo, w.hi, -0.24, -0.14); });
  f.detail(0.08, () => { for (const y of [5.7, 6.25, 6.8, 7.35, 10.1, 10.65, 11.2]) for (const s of [-1, 1]) f.box('#bfb8aa', s > 0 ? 1.4 : -h, s > 0 ? h : -1.4, y, y + 0.025, 0, 0.004); });
  for (const s of [-1, 1]) bracket(f, m, s * 1.72, 10.9, 12.4, 0, 0.8, 0.36);
  for (const s of [-1, 1]) { pilaster(f, m, s * 3.12, 0.55, 12.5, 21.0, 0, 0.1, 'corinthian'); }
  sole(p, wall, cx, cz, r, h, 4.41);
  bend(p, f, cx, cz, r, 0, 0.8);
  const ring = (prof: Pt2[], mat: Mat = m) => p.lathe(mat, prof.map(([d, y]): Pt2 => [r + d, y]), cx, cz, 24, -0.998, 0.998);
  ring([[0, 7.95], [0.1, 8.0], [0.12, 8.3], [0.36, 8.5], [0.4, 8.7], [-0.1, 8.76]]); ring([[0, 12.0], [0.06, 12.04], [0.06, 12.2], [0.16, 12.3], [0.18, 12.45], [-0.1, 12.48]]);
  // the bay: a broad side and two narrow ones, its foot a shelf on consoles
  const foot: Pt2[] = [[0.38, 0.2], [0.45, 1.05], [1.42, 2.15], [4.53, 2.15], [5.5, 1.05], [5.57, 0.2]];
  const mid: Win[] = [{ x: 0, w: 1.4, lo: 12.5, hi: 16.25, arch: true }, { x: 0, w: 1.4, lo: 18.0, hi: 20.65 }, { x: 0, w: 1.35, lo: 22.2, hi: 24.35 }];
  const slim: Win[] = [{ x: 0, w: 0.52, lo: 13.4, hi: 15.8 }, { x: 0, w: 0.52, lo: 18.0, hi: 20.65 }, { x: 0, w: 0.52, lo: 22.2, hi: 24.35 }];
  for (let i = 0; i + 1 < foot.length; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const wins = (i === 2 ? mid : i === 1 || i === 3 ? slim : []).map((w) => ({ ...w, x: l / 2 }));
    if (!wins.length) { q.wall(wall, 0, l, 12.2, 25.6); return; }
    high(q, wall, 0, l, 12.2, 25.6, wins, 0.24); glaze(q, sash, wins, i === 2 ? 2 : 1, 1, 0.18);
    for (const w of wins) { const [a, b] = [w.x - w.w / 2, w.x + w.w / 2]; if (w.arch) archivolt(q, m, w.x, w.hi - w.w / 2, [[w.w / 2, w.w / 2 + 0.2, 0.06], [w.w / 2 + 0.2, w.w / 2 + 0.27, 0.1]]); else { frame(q, m, a - 0.13, b + 0.13, w.lo, w.hi + 0.13, 0, 0.13, 0.06); ledge(q, m, a - 0.2, b + 0.2, 0, [[0, w.lo - 0.28], [0.1, w.lo - 0.2], [0.14, w.lo - 0.02], [0, w.lo]]); } }
    q.detail(0.08, () => { for (let y = 12.9; y < 25; y += 0.52) for (const [a, b] of [[0, wins[0].x - wins[1].w / 2 - 0.35], [wins[0].x + wins[1].w / 2 + 0.35, l]]) if (b - a > 0.1) q.box('#bfb8aa', a, b, y, y + 0.025, 0, 0.004); });
  });
  const wrap = (prof: Pt2[]) => p.run(foot, prof, m);
  wrap([[-1.9, 11.95], [-0.25, 12.0], [-0.05, 12.12], [0.12, 12.2], [0.16, 12.4], [0, 12.46]]);
  wrap([[0, 20.95], [0.08, 21.0], [0.08, 21.25], [0.14, 21.3], [0.42, 21.55], [0.46, 21.8], [0, 21.88]]);
  wrap([[0, 25.0], [0.08, 25.05], [0.08, 25.3], [0.12, 25.75], [0.6, 25.85], [0.64, 26.1], [0.74, 26.3], [-2.2, 26.42]]);
  for (let i = 0; i + 1 < foot.length; i++) p.on(foot[i], foot[i + 1], (q, l) => { const n = Math.max(1, Math.round(l / 0.75)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * l) / n; bracket(q, m, x, 25.32, 25.86, 0.06, 0.5, 0.2); } });
  for (let i = 1; i < 4; i++) p.on(foot[i], foot[i + 1], (q, l) => { scrollwork(q, IRON, 0.02, l - 0.02, 26.42, 27.25, 0.42, 0.8); q.box(IRON, -0.15, l + 0.15, 27.25, 27.3, 0.39, 0.45); });
  // rail before the middle window
  p.on(foot[2], foot[3], (q, l) => { scrollwork(q, IRON, l / 2 - 0.95, l / 2 + 0.95, 12.5, 13.4, 0.3, 0.8); q.box(IRON, l / 2 - 0.97, l / 2 + 0.97, 13.4, 13.45, 0.27, 0.33); for (const s of [-1, 1]) q.box(IRON, l / 2 + s * 0.95 - 0.02, l / 2 + s * 0.95 + 0.02, 12.46, 13.45, 0, 0.32); q.box(m, l / 2 - 1.1, l / 2 + 1.1, 12.3, 12.48, 0.1, 0.4); });
  // round wall under the roof between the two quarter gables
  p.lathe(wall, [[2.75, 26.35], [2.75, 27.9], [2.95, 28.0], [2.95, 28.2], [2.5, 28.25]], cx, cz + 0.45, 18, -1.15, 1.15); p.lathe('#6a7077', [[2.6, 28.2], [0, 29.4]], cx, cz + 0.45, 18, -1.5, 1.5);
}
/** the sides of number 20: small balconies at these axes, quarter gable at the corner, windows framed over their arches */
export function side20(p: Part, { m }: Place, L: number, balconies: Array<[number, number]>, arches: number[], wing: 1 | -1 | 0): void {
  for (const [x, w] of balconies) basket(p, m, x, 12.45, w, 0.72);
  for (const x of arches) archivolt(p, m, x, 15.675, [[0.575, 0.76, 0.06], [0.76, 0.82, 0.1]]);
  if (wing) wing20(p, m, '#d3ccbf', wing > 0 ? L - 1.35 : 1.6, wing);
  if (wing > 0) p.box('#d3ccbf', 0, L - 1.3, 26.3, 27.9, -0.3, 0.05, true); if (wing < 0) { p.box('#d3ccbf', 1.5, 4.72, 26.3, 27.86, -0.3, 0.04, true); p.box(m, 1.5, 4.76, 27.82, 27.94, -0.35, 0.1, true); }
  if (wing) return;
  // Neuer Markt: three lights beside each other in the broad axis
  const c = balconies[0][0];
  for (const s of [-1, 1]) {
    for (const [lo, hi] of [[18.0, 20.65], [22.2, 24.35]]) p.box(m, c + s * 0.68 - 0.11, c + s * 0.68 + 0.11, lo, hi, -0.25, 0.03);
    const w: Win = { x: c + s * 1.18, w: 0.46, lo: 13.35, hi: 15.6 }; p.pane(w, 0.02, 'sash#d9d7d0', 1, 1, 0.05, PANE); frame(p, m, w.x - 0.33, w.x + 0.33, w.lo - 0.1, w.hi + 0.1, 0, 0.1, 0.07);
  }
}

/** number 22, Hotel Ambassador: gables on five axes with stone balconies, heads and shells between the top windows, slate with nine windows */
export function house22(p: Part, { m }: Place): void {
  const L = 32.48, G = [9.9, 13.35, 16.8, 20.25, 23.7], E = [2.4, 5.65, 27.35, 30.5], slate: Mat = '#666d75', z = 0.3;
  for (const x of G) { stony(p, m, x - 1.12, x + 1.12, 11.05, 1.0, [x - 0.8, x + 0.8], 0.75); }
  for (const x of [8.18, 11.62, 15.07, 18.52, 21.97, 25.42]) {
    // strips with capitals over two storeys, consoles in the frieze over them
    pilaster(p, m, x, 0.5, 11.2, 18.9, z, 0.1, 'corinthian'); bracket(p, m, x - 0.17, 19.1, 19.85, z, 0.42, 0.24); bracket(p, m, x + 0.17, 19.1, 19.85, z, 0.42, 0.24);
  }
  const relief = (x: number, d: number) => stamp(p, `k22relief${m}`, x, 21.9, d, (q) => q.detail(0.1, () => { shield(q, m, 0, 0.35, 0.02, 0.62, 0.8); mask(q, m, 0, 0.72, 0.08, 0.4, false); for (const s of [-1, 1]) { q.arc(m, s * 0.42, 0.75, 0.08, 0.19, 0, 0.09, 0, Math.PI * 2, 10); q.limb(m, [s * 0.36, 0.45, 0.05], [s * 0.24, -0.55, 0.04], 0.09, 0.04, 5); } q.box(m, -0.48, 0.48, 1.0, 1.1, 0, 0.14); q.ball(m, [0, -0.6, 0.05], [0.16, 0.12, 0.08], 6); }));
  for (const x of [11.62, 15.07, 18.52, 21.97]) relief(x, z); for (const x of [4.02, 28.92, 0.75, 32.48 - 0.65]) relief(x, 0);
  for (const [a, b] of [[0.2, 8.0], [25.7, L - 0.2]]) p.detail(0.09, () => { for (let x = a + 0.2; x < b; x += 0.42) p.box(m, x - 0.09, x + 0.09, 10.35, 10.62, 0, 0.3); });
  // name of the hotel on the stone band
  p.text('#3d3c3a', 'HOTEL AMBASSADOR', 16.8, 5.35, 0.62, z + 0.1, 0.1, 6.4, true);
  // slate roof, its windows in frames that widen upwards
  // the outline steps out in the middle, the slate goes before it
  slope(p, 0, 7.95, 26.35, 0.32, 31.15, 0.05, slate); slope(p, 25.68, L, 26.35, 0.32, 31.15, 0.05, slate); slope(p, 7.95, 25.68, 26.35, 0.78, 31.15, 0.62, slate);
  for (const s of [7.95, 25.68]) p.quad(slate, ...((s < 9 ? [[s, 26.35, 0], [s, 26.35, 0.78], [s, 31.15, 0.62], [s, 31.15, 0]] : [[s, 26.35, 0.78], [s, 26.35, 0], [s, 31.15, 0], [s, 31.15, 0.62]]) as [V3, V3, V3, V3]));
  p.run([[0, 0], [7.95, 0], [7.95, 0.57], [25.68, 0.57], [25.68, 0], [L, 0]], [[0.04, 30.85], [0.22, 30.9], [0.32, 31.05], [0.32, 31.2], [-0.4, 31.28]], 'metal#5d666d');
  for (const x of [...G, ...E]) stamp(p, 'k22dormer', x, 26.9, G.includes(x) ? 0.5 : 0, (q) => {
    const lead: Mat = 'metal#5d666d';
    for (const s of [-1, 1]) q.prism(lead, s > 0 ? [[0.56, 0], [0.72, 0], [0.94, 2.35], [0.62, 2.35]] : [[-0.72, 0], [-0.56, 0], [-0.62, 2.35], [-0.94, 2.35]], -0.1, 0.52);
    q.box(lead, -1.0, 1.0, 2.35, 2.52, -0.1, 0.66, true); q.box(lead, -0.72, 0.72, -0.1, 0.06, -0.1, 0.56, true); q.pane({ x: 0, w: 1.2, lo: 0.06, hi: 2.35 }, 0.42, 'sash#7f8a92', 2, 0, 0.05, '#4c5a63');
  });
}

// ---- number 16: the mosaic by Eduard Veith, the continents before Austria (1896), drawn as flat shapes of colour in the order they lie on each other

type Shape = [string, Pt2[]];
/** oval, strip and any outline; places as in a picture 5152 wide and 1316 high, in three leaves that begin at 0, 1720 and 3440 */
const oval = (c: string, x: number, y: number, a: number, b = a, n = 10): Shape => [c, Array.from({ length: n }, (_, i): Pt2 => [x + Math.cos((i * 2 * Math.PI) / n) * a, y + Math.sin((i * 2 * Math.PI) / n) * b])];
const strip = (c: string, x0: number, y0: number, x1: number, y1: number, w: number): Shape => { const l = Math.hypot(x1 - x0, y1 - y0) || 1, u = ((y1 - y0) / l) * (w / 2), v = ((x1 - x0) / l) * (w / 2); return [c, [[x0 - u, y0 + v], [x1 - u, y1 + v], [x1 + u, y1 - v], [x0 + u, y0 - v]]]; };
/** outline by its corners; those of more than six points are rounded, but for corners in level or upright lines */
const shape = (c: string, s: string): Shape => {
  const o = s.split(' ').map((q) => q.split(',').map(Number) as Pt2), n = o.length;
  if (n < 7) return [c, o];
  const mix = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  return [c, o.flatMap((q, i) => { const [u, v] = [o[(i + n - 1) % n], o[(i + 1) % n]]; return [mix(q, u, 0.28), mix(mix(u, v, 0.5), q, 0.86), mix(q, v, 0.28)]; })];
};
const leaf = (off: number, list: Shape[], s = 1): Shape[] => list.map(([c, o]): Shape => [c, o.map(([x, y]): Pt2 => [off + x * s, y * s])]);
const many = (n: number, f: (i: number) => Shape): Shape[] => Array.from({ length: n }, (_, i) => f(i));

const SKIN = { pale: '#b98a6c', warm: '#a0623f', brown: '#5b382b', dark: '#3b2622' };
/** America and Africa under the flag, with the rider */
const WEST16 = (): Shape[] => [
  shape('#1f2d30', '65,75 250,85 270,140 240,200 200,330 150,420 150,700 65,700'), ...[[95, 160], [190, 118], [128, 168], [150, 100]].map(([x, y]) => oval('#c0823a', x, y, 11, 11, 7)), ...many(9, (i) => oval('#3f5c4b', 90 + ((i * 37) % 60), 300 + i * 42, 15, 9, 6)),
  shape('#8f5f2c', '65,705 660,705 660,905 65,905'), ...many(16, (i) => oval('#bd8c3e', 95 + (i % 8) * 72, 745 + Math.floor(i / 8) * 62, 20, 20, 8)),
  shape('#a52f3e', '300,95 525,75 565,165 480,215 400,205 300,235 210,300 175,280 215,180 270,140'), shape('#b3abad', '375,112 430,80 455,150 400,140 340,165 305,230 290,200 330,140'), shape('#b3abad', '425,85 525,76 540,112 455,150'), shape('#7d2230', '215,180 270,145 300,160 230,250'),
  shape('#22232b', '645,365 1040,365 1040,1016 645,1016'),
  shape('#40261f', '670,265 720,215 780,190 840,183 900,190 960,215 1010,265 1010,365 670,365'), ...many(13, (i) => strip('#c0944a', 684 + i * 26, 362, 684 + i * 26, 262 - 72 * Math.sin((Math.PI * (i + 0.6)) / 13.2), 9)), ...many(6, (i) => { const w = [104, 138, 160, 168, 168, 168][i]; return strip('#c0944a', 840 - w, 212 + i * 27, 840 + w, 212 + i * 27, 8); }),
  ...many(10, (i) => { const a = [Math.PI * (1 + i / 10), Math.PI * (1 + (i + 1) / 10)]; return strip(i % 2 ? '#d5cba6' : '#c6b98c', 840 + Math.cos(a[0]) * 198, 262 + Math.sin(a[0]) * 92, 840 + Math.cos(a[1]) * 198, 262 + Math.sin(a[1]) * 92, 25); }),
  shape('#59636a', '604,270 670,270 670,470 604,470'), shape('#59636a', '1010,262 1078,262 1078,385 1010,385'), shape('#6b2f29', '1015,385 1075,385 1075,705 1015,705'), oval('#d7b45c', 1038, 298, 12, 24, 8), oval('#d7b45c', 1038, 370, 23, 12, 8),
  shape('#a43a33', '578,186 650,186 640,225 624,240 632,270 598,270 606,240 588,225'), shape('#a43a33', '1018,172 1100,172 1088,210 1066,226 1074,256 1042,256 1048,226 1030,210'),
  shape('#a9754f', '680,770 720,800 735,915 700,890'),
  shape('#a5a1a2', '640,610 690,595 780,600 860,575 890,540 940,505 950,480 965,500 990,480 1000,515 1040,560 1052,620 1030,645 990,612 955,602 930,640 912,700 900,750 880,790 875,850 860,930 880,1012 840,1015 835,930 845,800 825,790 820,900 805,960 815,1015 775,1015 790,930 785,780 700,770 650,720 640,660'),
  shape('#7b777c', '690,715 800,735 905,690 890,770 785,785 700,768'), shape('#cbc6c1', '880,560 935,505 945,560 910,640 868,645'), strip('#7a5334', 830, 640, 915, 702, 10), strip('#7a5334', 955, 530, 1030, 618, 8), strip('#7a5334', 945, 630, 1035, 625, 8), oval('#2a2022', 1000, 565, 7, 6, 6),
  strip('#a78e6e', 662, 425, 636, 305, 36), shape('#ae987a', '660,395 730,405 790,420 815,480 855,530 850,560 790,570 720,585 700,520 680,460'), shape('#ab312b', '700,510 795,498 795,522 705,537'), shape('#a08764', '700,560 795,560 780,640 760,660 765,790 725,800 730,780 705,650'), shape('#2f5a52', '780,590 830,560 862,572 800,640 775,650'), shape('#583f30', '720,770 772,775 775,830 725,828'),
  oval(SKIN.pale, 740, 368, 27, 34), shape('#9f342c', '685,385 690,345 720,315 755,310 787,330 782,362 755,342 715,348 702,378 696,400'), oval('#3a2a24', 729, 366, 4, 4, 5), oval('#3a2a24', 752, 366, 4, 4, 5), strip('#29232a', 527, 76, 780, 588, 11), oval('#8a5a44', 640, 300, 17, 17, 8),
  shape('#b2873a', '978,712 1668,712 1668,915 975,915'), ...many(12, (i) => oval('#d6b058', 1120 + i * 46, 728, 15, 13, 8)), oval('#d9b661', 1062, 770, 32, 38), oval('#8f6a2a', 1110, 790, 45, 50), oval('#d6b058', 1108, 792, 32, 36), oval('#8f6a2a', 1560, 790, 90, 60), oval('#d9b661', 1590, 805, 60, 48), oval('#d6b058', 1500, 768, 30, 28), strip('#d6b058', 1010, 780, 1000, 830, 20),
  shape('#37503f', '940,680 1010,672 1055,720 1040,782 960,772'), ...[[930, 690], [925, 770], [945, 800], [918, 715], [960, 705]].map(([x, y]) => oval('#c2c3be', x, y, 9, 9, 6)), oval('#3d5a3e', 1628, 690, 34, 48), oval('#3d5a3e', 1630, 760, 22, 40), oval('#b9682e', 1640, 722, 12, 12, 7),
  shape('#48382f', '85,705 125,740 180,720 188,760 150,800 210,870 165,900 90,1000 66,1050 66,860 110,790'),
  shape('#5d96a7', '198,895 285,855 270,900 330,950 470,905 460,935 380,975 290,990 200,985 165,960'), shape(SKIN.brown, '210,790 255,740 320,725 332,747 268,782 300,830 355,830 402,860 440,900 430,930 320,960 240,920'), oval('#1e1819', 392, 772, 50, 38), oval('#4c3128', 402, 795, 36, 36),
  oval('#8b4a29', 490, 835, 78, 80, 14), oval('#6b3520', 490, 835, 50, 52, 12), oval('#8b4a29', 490, 835, 24, 25, 9),
  shape(SKIN.brown, '530,840 570,810 640,810 665,870 650,930 600,960 560,1000 540,990 500,900'), oval(SKIN.brown, 612, 770, 29, 40), shape('#1c1719', '553,775 568,725 640,713 650,745 612,745 592,802 568,802'), strip('#d2c49c', 578, 830, 628, 838, 9),
  shape('#852f2d', '552,990 640,930 690,930 760,1010 790,1072 680,1165 620,1080 545,1005'), ...many(9, (i) => oval('#c07663', 610 + ((i * 53) % 130), 965 + i * 16, 8, 8, 6)), shape('#8a6a49', '770,1018 962,1018 930,1066 792,1066'), ...many(4, (i) => oval('#c2a067', 806 + i * 40, 1042, 14, 14, 7)),
  shape('#6c7277', '1010,940 1110,890 1230,930 1220,970 1130,1010 1080,1080 1010,1130 930,1080 908,1050'), shape('#8f949a', '1040,945 1110,900 1130,915 1050,1010 980,1070'), shape('#8f5036', '1120,940 1182,960 1100,1100 1030,1130 1010,1110 1060,1060'),
  shape(SKIN.warm, '948,838 1030,870 1130,830 1190,790 1272,790 1250,880 1222,935 1130,922 1112,890 1040,892'), oval(SKIN.warm, 1237, 778, 30, 34), shape('#b5ac88', '1160,762 1180,735 1262,718 1278,758 1200,792'), strip('#9f7547', 880, 790, 1168, 988, 10), oval('#ab865a', 885, 795, 40, 28),
  shape('#2d406b', '1560,950 1640,1030 1655,1235 1610,1235 1604,1020'), ...many(5, (i) => oval('#7f8db0', 1628, 1060 + i * 34, 5, 5, 5)), shape('#87593f', '1480,900 1530,832 1572,836 1562,920 1530,942'),
  shape('#9b5f45', '1250,920 1290,840 1360,820 1440,850 1530,822 1572,832 1480,880 1420,890 1480,930 1560,960 1600,1020 1612,1185 1560,1112 1530,1040 1400,1010 1290,965'), shape('#7f4a36', '1290,925 1400,940 1530,1010 1555,1090 1530,1040 1400,1010 1290,965'), oval('#a86b4e', 1352, 792, 33, 42), shape('#1b1517', '1303,835 1300,770 1340,733 1388,745 1382,772 1345,772 1342,820'), strip('#d8d0b6', 1318, 775, 1372, 752, 7),
];
/** Austria between a king, a knight and Europe's arts; over them the angel with the star */
const MIDDLE16 = (): Shape[] => [
  shape('#b4893a', '105,695 480,720 480,922 105,922'), oval('#8f6a2a', 290, 800, 62, 66), oval('#d6b058', 290, 800, 46, 50), oval('#8f6a2a', 390, 790, 34, 50), oval('#d6b058', 400, 800, 24, 40), ...many(6, (i) => oval('#d6b058', 330 + i * 27, 882, 13, 16, 7)),
  shape('#b4893a', '470,775 1365,775 1365,922 470,922'), ...many(8, (i) => oval('#d6b058', 520 + i * 105, 800 + (i % 2) * 60, 26, 16, 8)),
  shape('#b88d3a', '1345,720 1690,725 1690,870 1560,870 1440,917 1310,917 1310,790'), oval('#8f6a2a', 1410, 790, 52, 55), oval('#d6b058', 1405, 795, 36, 40), oval('#9c5c31', 1520, 775, 52, 52), oval('#c78e50', 1520, 778, 32, 38), ...many(5, (i) => oval('#d6b058', 1335 + i * 34, 890, 12, 14, 7)),
  ...[300, 1522].flatMap((x) => [...many(13, (i) => { const a = Math.PI * (1.03 + (0.94 * i) / 12); return oval(i % 2 ? '#d2a850' : '#a87c34', x + Math.cos(a) * 184, 402 + Math.sin(a) * 172, 17, 15, 7); }), oval('#c79c46', x + 3, 212, 16, 18, 8), oval('#d9b45c', x + 3, 186, 10, 20, 7), oval('#c79c46', x - 24, 222, 14, 9, 7), oval('#c79c46', x + 30, 222, 14, 9, 7)]),
  // wings and robe of the angel, the owl beside it
  shape('#a19c8f', '530,85 900,80 970,130 975,200 880,270 800,270 780,235 700,200 600,165 560,130'), ...[[560, 110, 880, 135], [600, 145, 880, 175], [690, 185, 880, 210], [780, 225, 880, 235]].map(([a, b, c, d]) => strip('#7f7a70', a, b, c, d, 6)),
  shape('#a19c8f', '1175,130 1230,85 1565,95 1520,140 1420,190 1390,230 1290,320 1225,320 1220,200'), ...[[1530, 108, 1240, 145], [1430, 165, 1240, 180], [1390, 215, 1245, 215], [1310, 295, 1240, 245]].map(([a, b, c, d]) => strip('#7f7a70', a, b, c, d, 6)),
  shape('#674938', '872,255 890,160 935,136 977,165 970,215 900,264'), oval('#a48a6e', 936, 180, 26, 34), oval('#2a2020', 926, 158, 5, 5, 5), oval('#2a2020', 948, 158, 5, 5, 5),
  shape('#bbae8f', '945,235 1050,200 1130,195 1240,190 1238,330 1215,480 1180,520 1150,600 1130,662 1078,640 1075,420 1050,320 1000,265'), ...[[1100, 240, 1092, 480], [1160, 230, 1128, 610], [1205, 230, 1192, 450], [1010, 240, 1070, 320]].map(([a, b, c, d]) => strip('#988a69', a, b, c, d, 11)), strip('#d6ccb2', 1130, 210, 1110, 560, 9), strip(SKIN.pale, 1105, 610, 1120, 658, 30),
  strip('#b98a68', 855, 165, 962, 242, 28), strip('#b98a68', 1230, 222, 1300, 160, 28), shape('#ad6d3a', '1035,172 1048,118 1112,116 1128,150 1160,182 1192,180 1120,202 1100,190 1050,196 988,182'), oval('#c2967a', 1080, 156, 26, 36), shape('#3f5a46', '1025,128 1045,102 1110,104 1122,128 1080,118'), ...many(4, (i) => oval('#d8d6cc', 1038 + i * 24, 114, 7, 7, 6)),
  ...many(12, (i) => strip('#e6e0c6', 1298, 130, 1298 + Math.cos((i * Math.PI) / 6 + 0.2) * (i % 2 ? 58 : 95), 130 + Math.sin((i * Math.PI) / 6 + 0.2) * (i % 2 ? 42 : 58), 8)), oval('#efe9d2', 1298, 130, 16, 14, 8), strip('#7e6246', 1290, 150, 1278, 236, 9),
  // throne and the woman with the scroll
  shape('#9b7432', '475,400 500,382 560,374 610,340 670,377 745,397 745,440 475,440'), shape('#1d2740', '470,438 745,438 745,672 470,672'), ...many(18, (i) => oval('#ae8a40', 592 + (i % 6) * 28, 462 + Math.floor(i / 6) * 48 + (i % 2) * 14, 10, 13, 6)), oval('#1d2740', 610, 372, 18, 14, 8),
  shape('#8a6830', '1215,362 1250,358 1365,400 1365,482 1215,445'), shape('#3a4a44', '730,640 1140,665 1140,776 730,776'),
  shape('#9b8457', '468,610 600,620 690,590 732,640 690,662 640,700 620,790 540,802 500,730 470,650'), shape('#7e693f', '500,660 640,640 610,720 560,790 520,740'), shape('#a5a097', '468,530 520,525 600,540 622,600 560,612 480,592'), shape('#231b1a', '510,470 577,470 577,535 555,500 522,545 503,522'), oval(SKIN.pale, 543, 494, 21, 30), shape('#8b978f', '508,462 540,424 577,440 580,472 545,458 512,478'), shape('#9d978b', '688,545 740,488 746,520 715,570 737,640 700,602'), strip(SKIN.pale, 600, 608, 688, 552, 22), strip(SKIN.pale, 690, 640, 700, 700, 28),
  // shield with the eagle
  shape('#8a8a87', '755,740 812,745 800,800 750,775'), shape('#8a8a87', '1010,735 1072,735 1045,835 1008,835'), shape('#2b2125', '813,723 860,742 905,727 960,742 1022,723 1006,800 1000,882 910,897 828,872'), oval('#c2963f', 880, 748, 15, 13, 8), oval('#c2963f', 946, 748, 15, 13, 8), oval('#d8b151', 912, 738, 14, 10, 8), shape('#c59c48', '876,802 948,802 946,850 912,878 878,850'), shape('#a83a35', '890,812 911,812 911,862 890,846'), shape('#ddd6c6', '911,812 934,812 934,846 911,862'),
  // youth with the green cloth
  shape('#69a894', '1330,518 1362,520 1362,790 1308,790 1332,650'), shape(SKIN.warm, '1078,500 1100,498 1150,545 1190,480 1250,455 1320,460 1352,500 1342,530 1320,590 1327,650 1302,700 1312,830 1292,870 1322,912 1285,917 1270,750 1220,700 1215,580 1200,562 1130,562 1084,532'), shape('#7e492f', '1255,560 1318,590 1322,650 1270,640'), shape(SKIN.warm, '1168,688 1232,688 1192,742 1162,742'), shape('#6fb09b', '1133,540 1180,525 1220,600 1300,640 1280,732 1180,700 1160,745 1138,702 1150,620'), shape('#4f8c7a', '1165,560 1215,620 1290,665 1280,690 1190,650'), oval(SKIN.warm, 1279, 397, 25, 34), shape('#211919', '1243,405 1258,360 1300,353 1317,382 1290,377 1264,414'), oval('#b9a08c', 1290, 535, 20, 22, 8), strip('#a8843c', 1310, 430, 1296, 520, 7),
  // lance, knight in armour with a red cloak
  strip('#241d1e', 930, 886, 1352, 654, 15), shape('#841f25', '1180,785 1250,795 1302,850 1292,890 1240,900 1287,1000 1272,1060 1213,1140 1235,1000 1225,890'), shape('#636970', '985,905 1040,900 1060,830 1110,800 1190,800 1220,880 1262,862 1268,886 1200,930 1232,1000 1222,1100 1204,1165 1130,1090 1080,1010 1095,930 1050,927 990,927'), oval('#949aa0', 1122, 852, 44, 42), oval('#6c7279', 1122, 878, 34, 24), shape('#494f57', '1085,955 1237,955 1242,1022 1160,1035 1088,1018'), ...many(6, (i) => oval('#a9adb0', 1100 + i * 24, 975 + (i % 2) * 22, 5, 5, 5)), strip('#8b9197', 1005, 912, 1052, 905, 16), oval('#767c83', 1122, 740, 36, 54), oval('#855747', 1122, 762, 22, 24), strip('#a6acb0', 1122, 688, 1122, 735, 8), strip('#a6acb0', 1088, 800, 1160, 800, 9),
  // Austria on her throne
  shape('#972127', '370,966 440,920 500,832 640,810 760,810 800,860 900,893 902,917 820,960 760,1000 700,1060 620,1145 595,1165 540,1080 450,1000'), shape('#661219', '500,850 540,900 480,1012 455,992'), shape('#661219', '800,880 862,910 760,972 790,920'), shape('#661219', '640,1050 740,985 700,1050 600,1140'), shape('#b53038', '560,840 620,830 590,930 540,1000'), shape('#6a7482', '620,935 700,955 640,1002 558,1055'), shape('#776031', '635,830 745,830 757,940 690,957 625,935'), oval('#a08345', 690, 868, 24, 26), strip('#cba54e', 645, 812, 612, 935, 11), strip('#cba54e', 748, 812, 764, 905, 11), strip('#cba54e', 700, 975, 552, 1075, 11),
  shape('#2a1e1c', '652,775 658,710 727,703 734,792 712,770 676,770'), oval('#c0917a', 693, 748, 25, 38), strip('#c0917a', 693, 780, 693, 815, 40), oval('#2a1e1c', 683, 740, 4, 4, 5), oval('#2a1e1c', 704, 740, 4, 4, 5), strip('#8f3a34', 685, 768, 702, 768, 5), shape('#ddb54a', '663,680 668,708 720,708 724,682 708,687 706,666 682,666 680,687'),
  strip('#b98a6c', 438, 792, 525, 838, 24), strip('#3a3334', 437, 805, 452, 1002, 11), strip('#b98a6c', 896, 906, 962, 906, 21),
  // the king with his robe of brocade
  shape('#3a3022', '1440,962 1500,870 1570,810 1650,830 1702,870 1702,930 1662,985 1540,965'), ...many(8, (i) => oval('#7d6a38', 1480 + ((i * 47) % 90), 885 + i * 9, 8, 8, 5)), strip('#9f7e3c', 1592, 828, 1490, 955, 24), oval('#d0a94c', 1614, 860, 17, 17, 8), shape('#211919', '1558,815 1568,760 1640,743 1654,800 1632,800 1600,812'), oval('#b68868', 1627, 787, 20, 30), shape('#c9983c', '1572,737 1588,712 1604,725 1620,708 1640,712 1647,747 1580,762'), strip('#22283a', 1690, 880, 1760, 1060, 40),
  // figures at the left: the woman with the red cap, girl and bearded man
  shape('#50212a', '-55,690 -10,640 60,605 132,668 132,702 102,706 106,812 82,902 0,952 -55,900'), shape('#d2c0b0', '-55,650 -20,615 10,625 0,660 -50,690'), strip('#a96c52', -20, 700, 85, 655, 24), strip('#a96c52', 118, 668, 85, 580, 20), oval('#b27a62', 28, 566, 25, 38), shape('#241a1a', '20,540 62,532 64,602 44,592 42,560'), shape('#b03a34', '-20,560 -22,520 0,502 30,506 62,534 30,545 0,552'), shape('#46382f', '45,484 80,494 112,484 100,522 60,522'), strip('#3a2f2a', 80, 500, 86, 812, 9),
  shape('#54301f', '170,850 240,810 290,870 325,950 332,968 230,978 100,1035 -20,1000 -10,915 90,930'), ...many(7, (i) => oval('#7c4c2c', 190 + ((i * 41) % 100), 870 + i * 12, 9, 9, 6)), oval('#a9762f', 205, 768, 37, 28), shape('#87919a', '165,790 205,790 162,892 146,860'), oval('#8a5a44', 190, 795, 18, 18, 8), shape('#7b5c43', '60,935 90,900 152,905 142,962 60,962'), oval('#bd9656', 115, 852, 43, 46), oval('#cda085', 118, 866, 23, 32), oval('#2a1e1c', 110, 862, 3, 4, 5), oval('#2a1e1c', 127, 862, 3, 4, 5), shape('#6c6534', '-40,1130 20,1010 62,988 30,1085 -30,1180'),
];
/** the viking, then Asia under the gate with the camel */
const EAST16 = (): Shape[] => [
  shape('#33211f', '748,75 1760,75 1760,716 748,716'), shape('#2f302d', '540,190 600,90 745,75 748,300 700,280 640,210'), ...[[560, 170, 650, 120], [590, 200, 680, 140], [650, 235, 720, 150], [700, 280, 735, 160]].map(([a, b, c, d]) => strip('#4a4a42', a, b, c, d, 7)),
  shape('#b4893a', '160,705 812,725 812,932 160,932'), ...many(11, (i) => oval(i % 2 ? '#d6b058' : '#8f6a2a', 285 + i * 45, 748, 17, 16, 8)), oval('#8f6a2a', 215, 750, 36, 38), oval('#d6b058', 215, 755, 24, 28), oval('#d6b058', 215, 850, 34, 50), oval('#d6b058', 740, 800, 34, 46), oval('#8f6a2a', 660, 800, 40, 34),
  ...many(13, (i) => { const a = Math.PI * (0.94 + (1.12 * i) / 12); return strip(i % 2 ? '#c0a468' : '#5e4636', 975 + Math.cos(a) * 158, 292 + Math.sin(a) * 150, 975 + Math.cos(a) * 216, 292 + Math.sin(a) * 208, 54); }), shape('#76583a', '762,330 822,330 822,932 790,932 762,740'), shape('#76583a', '1135,330 1192,330 1192,720 1150,720'),
  oval('#15161f', 975, 290, 158, 150, 18), shape('#15161f', '822,300 1132,300 1150,540 1000,1020 822,1000'), shape('#7a4f33', '915,570 930,470 980,400 1040,378 1100,420 1150,520 1160,600'), shape('#94663f', '950,520 985,420 1035,392 1020,470 990,560'),
  shape('#6c4636', '775,392 830,352 920,370 932,400 900,430 922,540 1000,560 960,612 880,602 850,480 800,430'), strip('#a8854a', 838, 352, 842, 560, 8), shape('#241a1b', '880,612 1010,640 1010,980 900,960'), ...[[905, 810], [972, 715], [975, 760], [970, 805], [903, 760]].map(([x, y]) => oval('#c39a48', x, y, 9, 10, 7)),
  shape('#b18a47', '1238,130 1400,142 1430,150 1480,145 1642,140 1610,190 1480,200 1390,200 1280,190'), strip('#6b4a2c', 1262, 160, 1400, 172, 5), strip('#6b4a2c', 1475, 172, 1622, 160, 5), oval('#e0bc62', 1438, 170, 26, 26),
  shape('#a4692f', '1225,716 1762,716 1762,980 1350,980 1225,800'), ...many(9, (i) => oval(i % 2 ? '#c28a44' : '#855022', 1310 + (i % 5) * 95, 770 + Math.floor(i / 5) * 90, 30, 26, 8)), shape('#26332c', '1600,560 1700,320 1762,340 1762,716 1672,716 1672,500'), shape('#26332c', '1420,860 1500,790 1762,840 1762,1240 1640,1200 1560,1010'), ...many(9, (i) => oval('#4d6a48', 1520 + ((i * 67) % 220), 860 + i * 34, 22, 12, 6)),
  shape('#b0a05c', '918,600 1020,550 1090,530 1160,550 1180,650 1150,700 1140,850 1060,960 1003,987 1015,650 940,667'), strip('#877a45', 1062, 620, 1040, 955, 11), strip('#877a45', 1112, 640, 1100, 880, 11), strip('#cbbd80', 1085, 620, 1068, 930, 9), shape('#cbbd80', '918,600 1000,568 1012,640 942,667'), shape(SKIN.dark, '1066,540 1112,538 1088,602'), oval(SKIN.dark, 1093, 494, 22, 38), shape('#cbc299', '1068,464 1078,432 1107,432 1118,462 1092,454'), strip('#8a8275', 788, 652, 1062, 530, 8), strip(SKIN.dark, 865, 616, 925, 610, 18),
  shape('#43251f', '960,1052 1080,920 1150,812 1260,790 1352,880 1332,930 1230,1002 1180,1062 1130,1135 1000,1078'), shape('#62392c', '1120,900 1200,850 1250,900 1140,1000 1060,1040'), oval('#2f1f1c', 1160, 778, 26, 36), oval('#8a8489', 1192, 750, 42, 38),
  shape('#36252a', '188,832 250,855 380,850 392,900 360,1002 290,1062 250,1000 268,900 200,862'), shape('#2d4a86', '380,850 440,830 460,900 540,860 572,912 500,972 400,985 345,1015'), shape('#1d3160', '400,890 440,860 450,960 390,985'), oval('#5e3b2d', 480, 806, 29, 26), shape('#a9a59d', '444,828 522,828 512,900 490,924 454,890'), oval('#caaa68', 478, 768, 51, 44), strip('#a5803f', 440, 752, 515, 780, 8), oval('#a4352e', 482, 745, 8, 8, 6),
  shape('#ab9c8c', '520,832 560,788 620,800 700,850 760,920 795,962 722,952 702,1032 650,1002 560,882'), shape('#8c7d70', '620,880 700,900 740,1000 690,1040 640,980'), oval('#8d5d45', 580, 832, 23, 32), shape('#201718', '553,812 566,792 610,798 606,830 580,806'), strip('#8d5d45', 690, 872, 792, 860, 20),
  oval('#84766a', 620, 940, 66, 46, 12), oval('#a99b8c', 600, 925, 30, 18, 8), oval('#84766a', 620, 884, 26, 22), oval('#c39a48', 560, 930, 12, 26, 8), oval('#c39a48', 684, 925, 12, 26, 8),
  shape('#9f5e6a', '738,960 820,970 880,990 950,1000 972,1062 860,1082 800,1145 758,1080'), shape('#7b414e', '790,990 850,1010 820,1090 780,1060'), shape('#74322a', '770,1092 860,1070 902,1082 790,1155'), oval('#9b654b', 890, 952, 30, 42), shape('#1d1517', '862,945 868,908 922,908 934,955 908,935'),
  // the viking and the fair youth
  strip('#2b2427', -17, 340, -20, 560, 11), shape('#292327', '-35,590 60,568 110,640 100,700 132,780 40,862 -45,832'), shape('#7b4c39', '60,560 155,563 152,700 120,862 82,882 70,800 108,700'), oval('#86594a', 72, 540, 32, 43), shape('#4a3a34', '45,520 60,498 105,500 108,560 90,540'), shape('#aca69c', '28,602 102,600 76,642'), shape('#8d9a93', '155,430 155,480 110,532 88,500'), oval('#c39c57', 25, 892, 42, 47), oval('#cd9f84', 13, 897, 20, 29), shape('#767b81', '-5,950 60,920 130,960 142,1012 60,1090 0,980'), oval('#9c3434', 95, 960, 38, 43), oval('#c3b59c', 98, 962, 14, 18, 7), strip('#a2863c', -5, 965, 107, 1210, 24),
];
/** fills the outlines row by row from the top shape down, so that nothing overlaps; `holes` stay open */
function mosaic(p: Part, list: Shape[], holes: Pt2[][], [y0, y1]: Pt2, step: number, put: (x: number, y: number) => V3): void {
  const all = [...list, ...holes.map((h): Shape => ['', h])].map(([c, o], z) => ({ c, z, o, lo: Math.min(...o.map((q) => q[1])), hi: Math.max(...o.map((q) => q[1])) }));
  for (let a = y0; a < y1 - 1e-6; a += step) {
    const b = Math.min(y1, a + step), mid = (a + b) / 2, cuts: Array<[number, number, number, number]> = [];
    for (const { z, o, lo, hi } of all) if (mid > lo && mid < hi) for (let i = 0; i < o.length; i++) {
      const [u, v] = [o[i], o[(i + 1) % o.length]]; if (u[1] > mid === v[1] > mid) continue;
      const at = (y: number) => { const t = Math.max(0, Math.min(1, (y - u[1]) / (v[1] - u[1]))); return u[0] + (v[0] - u[0]) * t; };
      cuts.push([at(mid), at(a), at(b), z]);
    }
    cuts.sort((q, r) => q[0] - r[0]);
    const on = new Set<number>(); let from: [number, number] | null = null, color = '';
    for (const [, s, t, z] of cuts) {
      if (on.has(z)) on.delete(z); else on.add(z);
      const now = on.size ? all[Math.max(...on)].c : '';
      if (now === color) continue;
      const here: [number, number] = from && color ? [Math.max(s, from[0]), Math.max(t, from[1])] : [s, t];
      if (color && from && here[0] + here[1] - from[0] - from[1] > 0.5) p.quad(color, put(from[1], b), put(here[1], b), put(here[0], a), put(from[0], a), 0.96 + 0.08 * Math.abs(Math.sin(from[0] * 12.9 + a * 78.2)));
      from = here; color = now;
    }
  }
}
/** number 16: white arcade over the shops, seven arched windows in the mosaic, plain wall over it */
export function house16(p: Part): void {
  const k = 0.0044, X = (x: number) => x * k, Y = (y: number) => 12.15 - (y - 50) * k, L = 22.9, white: Mat = '#d6d4cf', cream: Mat = '#d4cfbf';
  // arches below: middle, outer radius, inner radius; windows: middle, half width, top
  const low = [[384, 276, 200], [840, 172, 108], [1304, 286, 206], [1996, 314, 232], [2604, 304, 226], [3214, 304, 226], [3890, 284, 204], [4344, 168, 106], [4800, 280, 204]].map(([x, R, q]) => [x * 1.0093, R * 1.0093, q * 1.0093]), foot = 1246;
  const up = [[394, 242, 206], [1310, 248, 204], [2000, 162, 258], [2606, 160, 258], [3214, 160, 256], [3910, 244, 200], [4790, 242, 206]].map(([x, h, t]) => [x * 1.0093, h * 1.0093, t * 1.0093]), sill = 712;
  const wins = [...low.map(([x, , r]): Win => ({ x: X(x), w: r * 2 * k, lo: 4.45, hi: Y(foot) + r * k, arch: true })), ...up.map(([x, h, t]): Win => { const w = h > 200 ? h - 46 : h - 50; return { x: X(x), w: w * 2 * k, lo: Y(sill - 24), hi: Y(t + 52), arch: true }; })];
  high(p, white, 0, L, 4.2, 12.4, wins, 0.3);
  wins.forEach((w, i) => { p.pane(w, -0.24, i < 9 ? 'sash#4a4644' : 'sash#d8d9d8', i < 9 ? 1 : w.w > 1.5 ? 3 : 2, i < 9 ? 0 : 1, i < 9 ? 0.04 : 0.09, i < 9 ? '#2f2a28' : PANE); });
  for (const [x, R, r] of low) {
    const c = Y(foot), a = X(x); archivolt(p, white, a, c, [[r * k, r * k + 0.1, 0.06], [r * k + 0.1, R * k - 0.13, 0.12], [R * k - 0.13, R * k, 0.2]]);
    p.detail(0.09, () => { const n = Math.round((R * k * Math.PI) / 0.13); for (let i = 0; i <= n; i++) { const t = (Math.PI * i) / n; p.limb(white, [a + Math.cos(t) * (R * k - 0.2), c + Math.sin(t) * (R * k - 0.2), 0.12], [a + Math.cos(t) * (R * k - 0.12), c + Math.sin(t) * (R * k - 0.12), 0.15], 0.03, 0.03, 4); } });
    for (const s of [-1, 1]) p.box(white, Math.min(a + s * r * k, a + s * (r * k + 0.14)), Math.max(a + s * r * k, a + s * (r * k + 0.14)), 4.45, c, 0, 0.06);
  }
  for (const w of wins.slice(9)) { const r = w.w / 2, c = w.hi - r; archivolt(p, white, w.x, c, [[r, r + 0.24, 0.13]]); for (const s of [-1, 1]) p.box(white, Math.min(w.x + s * r, w.x + s * (r + 0.24)), Math.max(w.x + s * r, w.x + s * (r + 0.24)), w.lo - 0.12, c, 0, 0.13); p.box(white, w.x - r - 0.24, w.x + r + 0.24, w.lo - 0.13, w.lo, 0, 0.14, true); p.box('#5a5552', w.x - r - 0.05, w.x + r + 0.05, w.lo, w.lo + 0.03, -0.2, 0.17); }
  const ring = (x: number, y: number, r: number, n = 16): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => [x + Math.cos((Math.PI * i) / n) * r, y - Math.sin((Math.PI * i) / n) * r]);
  const holes = [...low.map(([x, R]): Pt2[] => [...ring(x, foot, R - 14), [x - R + 14, 1400], [x + R - 14, 1400]]), ...up.map(([x, h, t]): Pt2[] => [...ring(x, t + h, h - 14), [x - h + 14, sill - 8], [x + h - 14, sill - 8]])];
  const ground: Shape[] = [shape('#1c1b20', '64,690 5152,690 5152,1290 64,1290'), shape('#2f6a8b', '64,75 5152,75 5152,712 64,712')];
  mosaic(p, [...ground, ...WEST16(), ...leaf(3440, EAST16(), 0.978), ...leaf(1720, MIDDLE16())], holes, [75, 1240], 11, (x, y) => [X(Math.max(64, Math.min(5152, x))), Y(y), 0.03]);
  // frame of gold and a cornice over it
  p.box('#8a6730', X(64), X(5152), Y(75), Y(50), 0, 0.05); p.detail(0.08, () => { for (let x = X(64) + 0.08; x < X(5152); x += 0.17) p.box('#c39c4c', x - 0.045, x + 0.045, Y(72), Y(54), 0.05, 0.065); });
  for (const x of [X(40), X(5168)]) p.box(white, x - 0.1, x + 0.1, 6.4, 12.2, 0, 0.08);
  p.text('#d9c27c', 'ERNEUERT 1959', X(890), Y(938), 0.07, 0.034, 0.004, 6.2);
  ledge(p, cream, 0, L, 0, [[0, 12.12], [0.06, 12.16], [0.1, 12.3], [0.34, 12.42], [0.36, 12.6], [0, 12.7]]); p.box('#8c8b86', 0, L, 12.6, 12.64, 0, 0.37);
  // five plain storeys
  const X5 = [2.2, 4.3, 6.35, 9.05, 11.55, 14.05, 16.75, 18.8, 20.85], over = [0, 1, 2, 3, 4].flatMap((i) => X5.map((x): Win => ({ x, w: 1.02, lo: 13.2 + i * 3.05, hi: 15.1 + i * 3.05 })));
  high(p, cream, 0, L, 12.4, 27.4, over, 0.22); glaze(p, 'sash#d9dad7', over, 2, 1, 0.16);
  for (const w of over) { frame(p, '#c4c2ba', w.x - 0.65, w.x + 0.65, w.lo - 0.12, w.hi + 0.13, 0, 0.13, 0.035); p.box('metal#8b9290', w.x - 0.62, w.x + 0.62, w.lo - 0.05, w.lo, -0.1, 0.07, true); }
  for (const x of [6.35, 11.55, 16.75]) { p.box('#4a4b4a', x - 0.5, x + 0.5, 12.72, 13.0, 0, 0.05); }
}

const PINK18: Mat = '#a87f73', GREY18: Mat = '#8d9190', STEEL18: Mat = 'metal#a3a7a7';
/** number 18, Hotel Europa: windows as boxes of glass at these axes, small rails before the plain ones; 3 lights in every box */
export function side18(p: Part, { m }: Place, L: number, boxes: number[], plain: number[], terrace: boolean): void {
  for (let i = 0; i < 6; i++) {
    const y = 7.72 + i * 2.95;
    for (const x of boxes) stamp(p, 'k18box', x, y, 0, (q) => {
      q.box('#3f4a45', -1.25, 1.25, 0.05, 1.95, 0, 0.44); q.box(STEEL18, -1.32, 1.32, 1.95, 2.03, 0, 0.6, true); q.box(STEEL18, -1.32, 1.32, 0, 0.07, 0, 0.6, true);
      q.prism('#6d706f', [[-1.28, -0.14], [1.28, -0.14], [1.32, 0], [-1.32, 0]], 0, 0.5);
      q.flat('glass#53675c', -1.27, 1.27, 0.07, 1.95, 0.55); for (const s of [-1, 1]) q.on(s > 0 ? [1.28, 0.55] : [-1.28, 0], s > 0 ? [1.28, 0] : [-1.28, 0.55], (g, l) => g.flat('glass#53675c', 0, l, 0.07, 1.95, 0));
      for (const u of [-1.28, -0.43, 0.43, 1.28]) q.box(STEEL18, u - 0.035, u + 0.035, 0.05, 1.97, 0.5, 0.6); q.box(STEEL18, -1.28, 1.28, 0.6, 0.65, 0.53, 0.59);
      // folds of the curtains behind the glass
      q.detail(0.1, () => { for (let k = 0; k < 17; k++) if (k % 6 > 1) q.box('#74877b', -1.2 + k * 0.145, -1.14 + k * 0.145, 0.1, 1.9, 0.552, 0.556); });
    });
    for (const x of plain) { p.railing('metal#6f7574', x - 0.5, x + 0.5, y + 0.02, 0.42, 0.05, 0.5, 0.02); p.box('metal#6f7574', x - 0.5, x + 0.5, y + 0.2, y + 0.22, 0.04, 0.06); }
  }
  for (const x of [...boxes, ...plain]) for (const y of [4.62, 4.78, 4.94]) p.box(STEEL18, x - 1.25, x + 1.25, y, y + 0.03, 0.05, 0.08);
  // courses of the stone base
  p.detail(0.08, () => { for (const y of [4.88, 5.5, 6.12, 6.74]) p.box('#777b7a', 0, L, y, y + 0.02, 0, 0.004); });
  if (terrace) { p.box(m, 0, L, 24.85, 25.05, -0.4, 0.14, true); p.railing(STEEL18, 0.1, L - 0.1, 25.05, 0.95, 0.0, 0.9, 0.03); for (const y of [25.3, 25.55, 25.8]) p.box(STEEL18, 0.1, L - 0.1, y, y + 0.025, -0.02, 0.01); }
}
/** its corner to Donnergasse: a slanting strip of red granite with bands of grey below, before it the name of the hotel on a frame of steel */
export function corner18(p: Part): void {
  const l = 2.2, h = 0.62;
  for (let k = 0; k * h + 7.3 < 25; k++) { const a = 7.3 + k * h, b = Math.min(25, a + h); p.box(PINK18, 0, l, a + 0.012, b, -0.2, 0.01); }
  p.box('#8a665c', 0, l, 7.3, 25, -0.2, 0);
  for (let k = 0; k < 5; k++) { const a = 7.3 - (k + 1) * h; p.box(k % 2 ? GREY18 : PINK18, 0, l, Math.max(4.2, a) + 0.012, a + h, -0.2, 0.01); }
  p.box('#6f7372', 0, l, 4.2, 7.3, -0.2, 0);
  p.box('#8d9190', 0, l, 25, 25.2, -0.5, 0.1, true);
  const [y0, y1, z] = [10.7, 22.2, 0.75];
  for (const x of [0.2, l - 0.2]) { p.limb(STEEL18, [x, y0, z], [x, y1, z], 0.07, 0.07, 6); for (let y = y0 + 0.4; y < y1; y += 1.92) p.limb(STEEL18, [x, y, z], [x, y, 0], 0.035, 0.035, 5); }
  p.box('#5d4a48', 0.3, l - 0.3, y0 + 0.15, y1 - 0.15, z - 0.03, z + 0.03);
  for (let y = y0 + 0.4; y < y1; y += 1.92) p.box(STEEL18, 0.2, l - 0.2, y - 0.02, y + 0.02, z - 0.06, z + 0.05);
  const white: Mat = '#dedcd6', step = 0.86; [...'HOTEL'].forEach((c, i) => p.text(white, c, l / 2, y1 - 0.95 - i * step, 0.6, z + 0.04, 0.05, 6, true)); [...'EUROPA'].forEach((c, i) => p.text(white, c, l / 2, y1 - 0.95 - (i + 6.1) * step, 0.6, z + 0.04, 0.05, 6, true));
  p.prism(white, [[l / 2 - 0.42, y1 - 0.95 - 5 * step + 0.06], [l / 2 + 0.42, y1 - 0.95 - 5 * step + 0.06], [l / 2 + 0.05, y1 - 0.95 - 5 * step + 0.55]], z + 0.03, z + 0.08);
}

/** number 28: as 26 over it, with one narrow axis at each end; below piers of grey stone, over them broad windows between consoles */
export function house28(p: Part, o: Place): void {
  const m = o.m, L = 19.2, N = [2.1, 17.3], P28 = [5.35, 9.7, 14.05];
  house26(p, o, L, P28, [[2.1, 1.65], 9.7, [17.3, 1.6]], [0.32, 3.5, 7.5, 11.85, 15.9, L - 0.32], [2.1, 9.7, 17.3], false);
  for (const x of N) { archivolt(p, m, x, 22.79, [[0.49, 0.61, 0.08]]); p.arc(m, x, 11.45, 0.66, 0.86, 0, 0.42, Math.PI * 0.12, Math.PI * 0.88, 10); mask(p, m, x, 11.75, 0.04, 0.42, false); for (const s of [-1, 1]) p.box(m, x + s * 0.72 - 0.1, x + s * 0.72 + 0.1, 9.25, 11.7, 0, 0.12); }
  for (const x of P28) for (const s of [-1, 1]) { const u = x + s * 1.52; p.detail(0.1, () => { p.arc(m, u, 11.2, 0.05, 0.17, 0, 0.16, 0, Math.PI * 2, 10); p.limb(m, [u, 11.05, 0.08], [u + s * 0.12, 10.7, 0.05], 0.08, 0.03, 5); }); }
  // glass over two storeys between the piers, a dark band at its middle
  for (const [a, b] of [[1.0, 2.2], [3.55, 6.8], [8.05, 11.4], [12.65, 15.95], [17.3, 18.55]]) { p.box('#1d1c1c', a, b, 4.25, 5.35, -0.24, -0.1); p.box('metal#77797a', a, b, 5.35, 5.4, -0.24, -0.06); }
  for (const x of [0.5, 2.87, 7.42, 12.02, 16.62, 18.87]) p.lathe('metal#77797a', [[0.0, 4.5], [0.1, 4.5], [0.1, 5.15], [0, 5.15]], x, 0.14, 10);
}
/** number 30: heads over the windows of the first storey, consoles with drops under the hoods, reliefs between the windows under the eaves */
export function side30(p: Part, { m }: Place, L: number, axes: number[], ends: number[]): void {
  for (const x of axes) {
    p.detail(0.1, () => { for (const k of [-0.3, 0, 0.3]) p.prism(m, [[x + k - 0.08, 10.55], [x + k + 0.08, 10.55], [x + k * 1.25 + 0.11, 11.0], [x + k * 1.25 - 0.11, 11.0]], 0, k ? 0.1 : 0.17); });
    for (const s of [-1, 1]) { bracket(p, m, x + s * 0.86, 14.25, 14.98, 0, 0.3, 0.2); p.detail(0.09, () => { p.limb(m, [x + s * 0.86, 14.2, 0.1], [x + s * 0.86, 13.6, 0.05], 0.1, 0.035, 5); p.ball(m, [x + s * 0.86, 14.1, 0.11], [0.12, 0.1, 0.09], 6); }); }
    p.detail(0.1, () => { p.arc(m, x, 23.35, 0.06, 0.17, 0, 0.12, 0, Math.PI * 2, 10); for (const s of [-1, 1]) p.limb(m, [x + s * 0.2, 23.33, 0.05], [x + s * 0.5, 23.25, 0.04], 0.07, 0.03, 4); });
  }
  for (const x of ends) { mask(p, m, x, 15.42, 0.16, 0.36, false); for (const s of [-1, 1]) post(p, m, x + s * 1.02, 0.16, 12.05, 14.95, 0.13, 8, 0.24); }
}

// ---------------------------------------------------------------- numbers 4, 6 and 8

/** upright relief of leaves on a stem in a frame */
function spray(p: Part, m: Mat, x: number, y0: number, y1: number, w: number): void {
  const h = y1 - y0; frame(p, m, x - w / 2, x + w / 2, y0, y1, 0, 0.06, 0.05);
  stamp(p, `kspray${m}${h.toFixed(2)}${w}`, x, y0, 0, (q) => q.detail(0.1, () => {
    q.limb(m, [0, h * 0.1, 0.03], [0, h * 0.9, 0.03], 0.035, 0.02, 4); rosette(q, m, 0, h * 0.52, 0.04, w * 0.2);
    for (const [v, k] of [[0.12, 1], [0.24, 0.7], [0.36, 1], [0.66, 1], [0.77, 0.7], [0.88, 0.45]]) for (const s of [-1, 1]) { const u = s * w * 0.3 * k; q.limb(m, [0, h * v - 0.08, 0.03], [u, h * v, 0.05], 0.028, 0.045, 4); q.ball(m, [u, h * v + 0.05, 0.03], [0.075, 0.07, 0.04], 5); q.arc(m, s * w * 0.15, h * v + 0.08, 0.045, 0.085, 0, 0.035, 0, Math.PI * 1.6, 6); }
  }));
}
/** number 6: two storeys of glass between piers of granite, over them grey stone with columns before three windows in the middle */
export function house6(p: Part, { m }: Place): void {
  const L = 12.6, c = 6.5, ends = [1.9, 10.95], steel: Mat = 'metal#6f7274', dark: Mat = '#45423f';
  // band with the name, pale glass between the storeys with two red waves, bundles of steel posts
  p.box(dark, 1.6, 11.75, 7.2, 7.95, 0, 0.14); p.text('metal#c9cacb', 'OSTERREICHISCHE WERKSTÄTTEN', 6.68, 7.32, 0.5, 0.2, 0.05, 6.0); for (const u of [2.0, 2.15]) p.box('metal#c9cacb', u - 0.04, u + 0.04, 7.88, 7.96, 0.16, 0.25);
  p.box('metal#b4c1bc', 1.6, 11.75, 3.5, 5.2, 0, 0.05); for (const y of [3.5, 5.2, 7.16]) p.box(steel, 1.6, 11.75, y - 0.04, y + 0.04, 0, 0.12);
  p.detail(0.1, () => { for (const y of [4.25, 4.6]) for (let i = 0; i < 56; i++) { const at = (k: number): V3 => { const x = 1.65 + (k * 10.05) / 56; return [x, y + Math.sin(x * 4.6) * 0.09, 0.09]; }; p.limb('#8c3a35', at(i), at(i + 1), 0.022, 0.022, 4); } });
  for (const [x, w] of [[1.64, 0.1], [5.35, 0.34], [7.64, 0.06], [9.76, 0.34], [11.71, 0.1]]) { p.box(steel, x - w / 2, x + w / 2, 3.5, 7.2, 0, 0.1); if (w > 0.3) for (const k of [-0.12, 0, 0.12]) p.box(steel, x + k - 0.03, x + k + 0.03, 3.5, 7.2, 0.1, 0.2); }
  for (const x of [5.35, 7.64, 9.76]) for (const y of [3.6, 5.2]) for (const s of [-1, 1]) p.limb('metal#a9acad', [x - 0.13, y - s * 0.13, 0.2], [x + 0.13, y + s * 0.13, 0.2], 0.018, 0.018, 4);
  // white box with the mark of the shop, seen from both sides
  p.box('#e9e7e0', 9.62, 9.9, 3.75, 5.25, 0.3, 1.7); for (const s of [-1, 1]) p.on(s > 0 ? [9.91, 1.7] : [9.61, 0.3], s > 0 ? [9.91, 0.3] : [9.61, 1.7], (q) => {
    const ink: Mat = '#23211f'; q.arc(ink, 0.7, 0.75 + 3.85, 0.42, 0.46, 0, 0.012, 0, Math.PI * 2, 20);
    for (const [a, b] of [[[0.24, 5.05], [0.5, 4.3]], [[0.5, 4.3], [0.7, 4.62]], [[0.7, 4.62], [0.9, 4.3]], [[0.9, 4.3], [1.16, 5.05]]] as Array<[Pt2, Pt2]>) q.limb(ink, [a[0], a[1], 0.01], [b[0], b[1], 0.01], 0.022, 0.022, 4);
    for (const [a, b, u, v] of [[0.2, 1.2, 5.06, 5.09], [0.2, 1.2, 4.1, 4.13], [0.2, 0.23, 4.1, 5.09], [1.17, 1.2, 4.1, 5.09]]) q.box(ink, a, b, u, v, 0, 0.012); q.box(ink, 0.28, 1.12, 3.9, 3.95, 0, 0.012);
  });
  // two storeys with columns: four before the windows in the middle, pilasters at the ends
  const cols = [c - 2.05, c - 0.75, c + 0.75, c + 2.05];
  for (const [f0, y0, y1, top] of [[8.45, 9.15, 11.5, 12.35], [12.75, 13.65, 15.95, 16.65]]) {
    const second = f0 > 9;
    cols.forEach((x, i) => {
      p.box(m, x - 0.24, x + 0.24, f0 + 0.05, y0, 0, 0.36); p.box(m, x - 0.3, x + 0.3, y0 - 0.12, y0, 0, 0.42, true); post(p, m, x, 0.2, y0, y1, 0.16, 10, 0.34);
      if (!second) bracket(p, m, x, f0 - 0.42, f0 + 0.08, 0, 0.42, 0.34); if (second && i) rails(p, m, cols[i - 1] + 0.24, x - 0.24, f0 + 0.1, 0.68, 0.16, 0.26, 0.15);
    });
    crown(p, m, cols[0] - 0.26, cols[3] + 0.26, y1, top, 0.36, 0.26); for (const x of cols) p.box(m, x - 0.26, x + 0.26, y1, y1 + (top - y1) * 0.55, 0, 0.44);
    for (const e of ends) {
      for (const s of [-1, 1]) { const x = e + s * 0.82; p.box(m, x - 0.2, x + 0.2, f0 + 0.05, y0, 0, 0.2); pilaster(p, m, x, 0.32, y0, y1, 0, 0.14, 'plain'); }
      p.box(m, e - 1.08, e + 1.08, y0 - 0.12, y0, 0, 0.28, true); crown(p, m, e - 1.02, e + 1.02, y1, top - 0.1, 0.18, 0.24);
      if (second) { rails(p, m, e - 0.6, e + 0.6, f0 + 0.1, 0.68, 0.12, 0.26, 0.15); for (const s of [-1, 1]) { const o: Pt2[] = [[e + s * 1.3, top - 0.08], [e + s * 1.3, top + 0.06], [e, top + 0.62], [e, top + 0.48]]; p.prism(m, s > 0 ? o : o.reverse(), 0, 0.44); } p.prism(m, [[e - 1.1, top - 0.08], [e + 1.1, top - 0.08], [e, top + 0.44]], 0, 0.16); }
    }
  }
  arch43(p, m, c, 16.65, 1.12, 0.42, 0.62);
  // one long hood over the three windows of the third storey, reliefs beside them there and under the eaves
  crown(p, m, c - 2.2, c + 2.2, 20.1, 20.5, 0.06, 0.34); for (const x of [c - 2.05, c - 0.72, c + 0.72, c + 2.05]) bracket(p, m, x, 19.6, 20.15, 0, 0.28, 0.2);
  for (const x of [3.6, 9.4]) for (const [y0, y1] of [[17.7, 20.0], [21.3, 23.6]]) spray(p, m, x, y0, y1, 0.66);
  // eaves of dark wood far over the wall
  p.run([[0, 0], [L, 0]], [[0, 24.2], [0.08, 24.24], [0.08, 24.44], [0.2, 24.6], [0.2, 24.7]], m);
  p.quad('#3b3530', [0, 24.7, 0.1], [0, 25.0, 1.05], [L, 25.0, 1.05], [L, 24.7, 0.1]); p.run([[0, 0], [L, 0]], [[1.05, 24.96], [1.1, 25.0], [1.16, 25.2], [1.16, 25.28], [-0.3, 25.5]], 'metal#3f3d3b');
  for (const [x, s] of [[0, -1], [L, 1]]) { const o: V3[] = [[x, 24.7, 0], [x, 24.7, 0.1], [x, 25.0, 1.1], [x, 25.28, 1.16], [x, 25.4, 0]]; for (let i = 1; i + 1 < o.length; i++) p.tri('#3b3530', o[0], s < 0 ? o[i] : o[i + 1], s < 0 ? o[i + 1] : o[i]); }
  for (let x = 0.35; x < L; x += 0.85) p.limb('#2f2a26', [x, 24.68, 0.1], [x, 24.96, 1.02], 0.05, 0.05, 4);
}
/** number 4: warm plaster, flat strips in pairs up to small volutes, square reliefs and panels under the windows, the blue name of the firm */
export function house4(p: Part, { m }: Place, axes: number[]): void {
  const L = 18.1, half = (axes[1] - axes[0]) / 2, gaps = [axes[0] - half, ...axes.map((x) => x + half)];
  // slanting jambs and a thin edge over the windows of the lower storey, a rail before each
  axes.forEach((x) => { frame(p, '#c0ae96', x - 0.8, x + 0.8, 4.75, 7.3, 0, 0.17, 0.03); p.detail(0.05, () => { p.limb(IRON, [x - 0.78, 5.5, 0.16], [x + 0.78, 5.5, 0.16], 0.02, 0.02, 5); for (const s of [-1, 1]) p.limb(IRON, [x + s * 0.74, 5.5, 0], [x + s * 0.74, 5.5, 0.16], 0.018, 0.018, 4); }); });
  for (const x of gaps) if (x > 0.2 && x < L - 0.2) p.box(m, Math.max(0.02, x - 0.2), Math.min(L - 0.02, x + 0.2), 7.22, 7.27, 0, 0.03);
  p.run([[0, 0], [L, 0]], [[0, 8.4], [0.1, 8.45], [0.1, 8.52], [0, 8.6]], m);
  // strips with a hollow between them, volutes on top
  for (const x of gaps) {
    for (const s of [-1, 1]) { p.box(m, x + s * 0.21 - 0.09, x + s * 0.21 + 0.09, 8.6, 19.1, 0, 0.09); p.box(m, x + s * 0.34 - 0.03, x + s * 0.34 + 0.03, 8.6, 19.1, 0, 0.045); }
    p.box(m, x - 0.36, x + 0.36, 19.1, 19.22, 0, 0.14); p.detail(0.1, () => { for (const s of [-1, 1]) { p.arc(m, x + s * 0.24, 19.36, 0.03, 0.14, 0, 0.16, 0, Math.PI * 2, 9); p.ball(m, [x + s * 0.24, 19.36, 0.16], 0.04, 5); } p.box(m, x - 0.2, x + 0.2, 19.34, 19.5, 0, 0.13); }); p.box(m, x - 0.4, x + 0.4, 19.5, 19.6, 0, 0.18, true);
    pilaster(p, m, x, 0.5, 20.6, 24.3, 0, 0.09, 'plain');
  }
  for (const x of axes) {
    // square relief of acanthus
    frame(p, m, x - 0.5, x + 0.5, 11.3, 12.3, 0, 0.05, 0.05);
    stamp(p, `k4leaf${m}`, x, 11.8, 0, (q) => q.detail(0.1, () => { rosette(q, m, 0, 0.12, 0.04, 0.14); mask(q, m, 0, -0.14, 0.02, 0.24, false); for (const s of [-1, 1]) for (const [u, v, a, b] of [[0.06, -0.3, 0.3, -0.2], [0.12, -0.12, 0.36, 0.06], [0.1, 0.12, 0.34, 0.3], [0.03, 0.25, 0.14, 0.38]]) { q.limb(m, [s * u, v, 0.03], [s * a, b, 0.05], 0.035, 0.05, 4); q.ball(m, [s * a, b, 0.05], [0.07, 0.06, 0.05], 5); } }));
    // panel in two steps, a ledge under the window, beads round it
    frame(p, m, x - 0.55, x + 0.55, 15.3, 16.35, 0, 0.06, 0.05); frame(p, m, x - 0.44, x + 0.44, 15.42, 16.23, 0, 0.04, 0.03); ledge(p, m, x - 0.62, x + 0.62, 0.02, [[0, 16.45], [0.12, 16.55], [0.12, 16.62], [0.16, 16.68], [0, 16.74]]);
    p.detail(0.09, () => { for (let k = 0; k < 14; k++) for (const s of [-1, 1]) p.box(m, x + s * 0.72 - 0.035, x + s * 0.72 + 0.035, 16.85 + k * 0.17, 16.95 + k * 0.17, 0, 0.05); for (let k = -3; k <= 3; k++) p.ball(m, [x + k * 0.19, 19.3, 0.02], [0.075, 0.05, 0.05], 5); });
    archivolt(p, m, x, 23.425, [[0.575, 0.7, 0.06], [0.7, 0.78, 0.1]]); p.box(m, x - 0.78, x + 0.78, 23.3, 23.43, 0, 0.1);
  }
  // iron: a small balcony before the second window, beside it a bracket with a lantern shelf
  const b = axes[1]; p.box(IRON, b - 0.72, b + 0.72, 8.62, 8.68, 0, 0.5); for (const z of [0.48]) p.railing(IRON, b - 0.72, b + 0.72, 8.66, 0.95, z, 0.12, 0.03);
  for (const s of [-1, 1]) p.on(s > 0 ? [b + 0.72, 0.48] : [b - 0.72, 0], s > 0 ? [b + 0.72, 0] : [b - 0.72, 0.48], (q, l) => q.railing(IRON, 0, l, 8.66, 0.95, 0, 0.12, 0.03));
  const g = gaps[1]; p.limb(IRON, [g, 9.1, 0.14], [g, 10.9, 0.14], 0.04, 0.035, 6); p.limb(IRON, [g, 10.9, 0.14], [g, 11.35, 0.3], 0.035, 0.03, 6); p.limb(IRON, [g, 11.35, 0.3], [g, 11.5, 1.15], 0.03, 0.03, 6); p.box(IRON, g - 0.14, g + 0.14, 11.5, 11.62, 0.1, 1.2);
  p.ball(IRON, [g, 9.1, 0.14], 0.11, 7); p.on([g + 0.02, 1.2], [g + 0.02, 0.1], (q) => { for (const [x, y, r] of [[0.2, 11.2, 0.2], [0.2, 11.2, 0.11], [0.62, 10.95, 0.2]]) { q.arc(IRON, x, y, r - 0.025, r, -0.02, 0.02, 0, Math.PI * 1.75, 14); } });
  // the name in joined letters, standing out from the wall
  const blue: Mat = '#2458a0', pen = (pts: Pt2[], w = 0.075): void => { for (let i = 0; i + 1 < pts.length; i++) { const [u, v] = [pts[i], pts[i + 1]]; for (const k of [0, 1]) p.limb(k ? blue : '#4a4d52', [u[0], u[1], k ? 0.3 : 0.12], [v[0], v[1], k ? 0.3 : 0.12], w, w, 6); } };
  const X = 6.05, Y = 7.5, S = (pts: Pt2[]): Pt2[] => pts.map(([x, y]) => [X + x + y * 0.2, Y + y]);
  pen(S([[0.62, 0.8], [0.45, 0.9], [0.25, 0.85], [0.2, 0.66], [0.38, 0.54]]), 0.09); pen(S([[0.38, 0.54], [0.12, 0.44], [0.05, 0.2], [0.2, 0.03], [0.45, 0.04], [0.62, 0.18]]), 0.09);
  pen(S([[0.62, 0.18], [0.82, 0.5], [0.86, 0.82]])); pen(S([[0.84, 0.66], [0.78, 0.2], [0.88, 0.04], [1.05, 0.12]])); pen(S([[0.66, 0.56], [1.04, 0.56]]), 0.06);
  pen(S([[1.05, 0.12], [1.3, 0.3], [1.36, 0.48], [1.24, 0.56], [1.12, 0.42], [1.12, 0.16], [1.26, 0.03], [1.5, 0.16]]));
  pen(S([[1.5, 0.16], [1.62, 0.54], [1.64, 0.04]])); pen(S([[1.63, 0.34], [1.78, 0.52], [1.9, 0.5]]));
  pen(S([[1.98, 0.54], [1.98, 0.04]])); pen(S([[1.98, 0.32], [2.14, 0.54], [2.28, 0.48], [2.26, 0.14], [2.36, 0.04], [2.5, 0.14]]));
  pen(S([[2.5, 0.14], [2.6, 0.54], [2.6, 0.14], [2.7, 0.04], [2.84, 0.16]])); p.ball(blue, [X + 2.76, Y + 0.76, 0.3], [0.09, 0.09, 0.07], 7);
  pen(S([[2.84, 0.16], [2.96, 0.84]])); pen(S([[2.95, 0.7], [2.92, 0.16], [3.02, 0.04], [3.2, 0.14]])); pen(S([[2.76, 0.56], [3.16, 0.56]]), 0.06);
  p.ball(blue, [X + 3.5, Y + 0.86, 0.3], [0.11, 0.11, 0.06], 8);
}
/** underside of a round corner that stands over the straight walls of the shop */
function sole(p: Part, m: Mat, cx: number, cz: number, r: number, half: number, y: number): void {
  const n = 10, at = (k: number): V3 => { const t = ((-1 + (2 * k) / n) * half) / r; return [cx + Math.sin(t) * r, y, cz + Math.cos(t) * r]; }, c: V3 = [cx, y, Math.min(cz, -0.6)];
  for (let k = 0; k < n; k++) { p.tri(m, c, at(k + 1), at(k), 0.7); p.tri(m, c, at(k), at(k + 1)); }
}
/** number 8 on the street: glass over two storeys under a band of steel, hoods on consoles, heavy blocks under the eaves */
export function house8(p: Part, { m }: Place, axes: number[], alley = false): void {
  for (const x of axes) for (const [y, d] of alley ? [[8.55, 0.34]] : [[8.55, 0.34], [16.05, 0.3], [19.75, 0.26]]) { ledge(p, m, x - 0.82, x + 0.82, 0.05, [[0, y], [0.05, y + 0.05], [d * 0.8, y + 0.16], [d, y + 0.3], [0, y + 0.38]]); for (const s of [-1, 1]) bracket(p, m, x + s * 0.72, y - 0.75, y + 0.02, 0, d * 0.75, 0.17); }
}
/** its round corner */
export function corner8(p: Part, o: Place): void {
  const chord = 5.36, sag = 1.3, r = (chord * chord / 4 + sag * sag) / (2 * sag), l = r * Math.asin(chord / 2 / r) * 2, h = l / 2, cx = chord / 2, cz = sag - r, { m } = o;
  const f = new Part(), wall: Mat = '#bfbcb5', wins = ([[4.6, 4.61], [5.95, 8.2], [9.95, 12.1], [13.75, 15.85], [17.4, 19.5], [21.3, 23.3]] as Pt2[]).slice(1).map(([lo, hi]): Win => ({ x: 0, w: 1.1, lo, hi }));
  high(f, wall, -h, h, 4.2, 25.3, wins, 0.26); glaze(f, 'sash#d9d8d3', wins, 2, 1, 0.2); for (const w of wins) frame(f, m, -0.68, 0.68, w.lo - 0.1, w.hi + 0.13, 0, 0.13, 0.06);
  // joints of the ashlar as thin dark lines
  for (let y = 5.9; y < 16.8; y += 0.46) for (const [a, b] of [[-h, -0.7], [0.7, h]]) f.quad('#8f8c86', [a, y, 0.006], [b, y, 0.006], [b, y + 0.03, 0.006], [a, y + 0.03, 0.006]);
  house8(f, o, [0]); f.box('metal#74797c', -h, h, 4.2, 4.75, 0, 0.12);
  const band = (a: number, b: number, d: number) => f.run([[-h, 0], [h, 0]], [[0, a], [d * 0.3, a], [d * 0.45, a + (b - a) * 0.36], [d, a + (b - a) * 0.68], [d, a + (b - a) * 0.9], [0, b]], m);
  band(4.95, 5.55, 0.36); band(9.1, 9.5, 0.3); band(20.35, 20.75, 0.3); band(12.95, 13.2, 0.14);
  f.run([[-h, 0], [h, 0]], [[0, 24.0], [0.08, 24.05], [0.08, 24.5], [0.62, 24.95], [0.62, 25.1], [0.74, 25.2], [0.78, 25.4], [-1.2, 25.5]], m);
  for (let i = 0; i < 9; i++) { const x = -h + 0.35 + (i * (l - 0.7)) / 8; f.box(m, x - 0.12, x + 0.12, 24.45, 24.95, 0.05, 0.5); }
  sole(p, 'metal#74797c', cx, cz, r, h, 4.21);
  bend(p, f, cx, cz, r, 0, 0.8);
}

// ---------------------------------------------------------------- ground floors of 41, 7, 49 and 28, drawn from the pavement up

/** opening in a wall on the ground; `rise`: height of its arch, half its width makes it round */
interface Gap { x: number; w: number; lo: number; hi: number; rise?: number }
/** the arch from its left foot to its right one, e further out */
const vault = (o: Gap, e = 0, n = 12): Pt2[] => { const r = o.rise ?? 0; return Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = (i * Math.PI) / n; return [o.x - Math.cos(a) * (o.w / 2 + e), o.hi - r + Math.sin(a) * (r + e)]; }); };
/** wall with openings that may be round, flat or straight at the top */
function pierced(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, gaps: Gap[], deep: number): void {
  let x = x0;
  for (const o of [...gaps].sort((a, b) => a.x - b.x)) {
    const [l, r, foot] = [o.x - o.w / 2, o.x + o.w / 2, o.hi - (o.rise ?? 0)], lo = Math.max(o.lo, y0);
    p.flat(m, x, l, y0, y1, 0); if (lo > y0) { p.flat(m, l, r, y0, lo, 0); p.quad(m, [l, lo, 0], [r, lo, 0], [r, lo, -deep], [l, lo, -deep]); }
    p.quad(m, [l, lo, 0], [l, lo, -deep], [l, foot, -deep], [l, foot, 0], 0.8); p.quad(m, [r, lo, -deep], [r, lo, 0], [r, foot, 0], [r, foot, -deep], 0.8);
    if (o.rise) {
      const c = vault(o); for (let i = 0; i + 1 < c.length; i++) p.quad(m, [...c[i], 0], [...c[i + 1], 0], [c[i + 1][0], y1, 0], [c[i][0], y1, 0]);
      p.curve(() => { for (let i = 0; i + 1 < c.length; i++) p.quad(m, [...c[i], -deep], [...c[i + 1], -deep], [...c[i + 1], 0], [...c[i], 0], 0.72); });
    } else { p.flat(m, l, r, o.hi, y1, 0); p.quad(m, [l, o.hi, -deep], [r, o.hi, -deep], [r, o.hi, 0], [l, o.hi, 0], 0.72); }
    x = r;
  }
  p.flat(m, x, x1, y0, y1, 0);
}
/** moulding round an arch between the distances a and b from its edge, d thick */
function hem(p: Part, m: Mat, o: Gap, a: number, b: number, d: number): void {
  const [u, v] = [vault(o, a), vault(o, b)];
  for (let i = 0; i + 1 < u.length; i++) { p.quad(m, [...u[i], d], [...u[i + 1], d], [...v[i + 1], d], [...v[i], d]); p.quad(m, [...v[i], d], [...v[i + 1], d], [...v[i + 1], 0], [...v[i], 0]); if (a > 0.01) p.quad(m, [...u[i], 0], [...u[i + 1], 0], [...u[i + 1], d], [...u[i], d], 0.8); }
}
/** what fills an arch above the height y */
function lunette(p: Part, m: Mat, o: Gap, y: number, z: number): void {
  const foot = o.hi - (o.rise ?? 0), c = vault(o).filter(([, v]) => v >= y - 1e-6); if (y < foot) p.flat(m, o.x - o.w / 2, o.x + o.w / 2, y, foot, z);
  const base = Math.max(y, foot); for (let i = 0; i + 1 < c.length; i++) p.quad(m, [c[i][0], base, z], [c[i + 1][0], base, z], [...c[i + 1], z], [...c[i], z]);
}
/** what a shop window looks into: the kind of shop, its left end and width, a number of its own; null: a shallow box of the colour `back` */
type Room = [Shop['kind'], number, number, number] | null;
/** shop window behind an opening of any shape, `lights` panes side by side, thin bars where the glass is */
function vitrine(p: Part, o: Gap, deep: number, room: Room, back: Mat, bar: Mat = 'metal#2b2a29', lights = 1, d = 1.0): void {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2], y = Math.max(o.lo, 0.03), z = -deep - d, top = o.hi - (o.rise ?? 0);
  if (room) { const [kind, from, width, seed] = room, shop: Shop = { kind, from, width, seed }, w = o.w / lights; for (let i = 0; i < lights; i++) shopPane(p, shop, l + i * w, l + (i + 1) * w, y, o.hi, -deep, bar, [l, r]); }
  else {
    const side: Mat = 'sky#cfc4b0', floor = y + (o.lo < 0.3 ? 0 : 0.02); p.flat(back, l, r, y, o.hi, z, 1.1); p.quad(side, [l, y, -deep], [l, y, z], [l, o.hi, z], [l, o.hi, -deep]); p.quad(side, [r, y, z], [r, y, -deep], [r, o.hi, -deep], [r, o.hi, z]);
    p.quad('sky#8f7b62', [l, floor, -deep], [r, floor, -deep], [r, floor, z], [l, floor, z]); p.quad('sky#e2dccf', [l, o.hi, z], [r, o.hi, z], [r, o.hi, -deep], [l, o.hi, -deep]);
  }
  const bars = (x: number, w: number) => p.box(bar, x - w / 2, x + w / 2, y, top, -deep, -deep + 0.05);
  if (y < 0.06) p.flat(bar, l, r, -0.5, y + 0.02, -deep + 0.01);
  bars(l + 0.025, 0.05); bars(r - 0.025, 0.05); for (let i = 1; i < lights; i++) bars(l + (o.w * i) / lights, 0.04);
  p.box(bar, l, r, y, y + 0.06, -deep, -deep + 0.05); p.box(bar, l, r, top - 0.05, top, -deep, -deep + 0.05);
}
/** letters with the small o drawn as a low capital and the u as an n turned round, for the kit has neither */
function written(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, d: number): void {
  const parts = [...s], size = (c: string) => (c === 'o' ? textWidth('O', h * 0.76) : textWidth(c === 'u' ? 'n' : c, h)) + h * 0.13, all = parts.reduce((a, c) => a + size(c), 0);
  let at = x - all / 2;
  for (const c of parts) {
    const w = size(c), u = at + w / 2; at += w; if (c === ' ') continue;
    if (c !== 'u') { p.text(m, c === 'o' ? 'O' : c, u, y, c === 'o' ? h * 0.76 : h, z, d); continue; }
    const g = new Part(); g.text(m, 'n', 0, 0, h, z, d); for (let k = 0; k < g.pos.length; k += 3) [g.pos[k], g.pos[k + 1]] = [-g.pos[k], (h * 4.8) / 7 - g.pos[k + 1]]; p.add(g, u, y, 0);
  }
}
/** stone foot along the pavement, left open where a door is */
function plinth(p: Part, m: Mat, x0: number, x1: number, y: number, d: number, gaps: Gap[]): void {
  let x = x0; for (const o of [...gaps.filter((g) => g.lo < y - 0.05).sort((a, b) => a.x - b.x), { x: x1 + 1, w: 2, lo: 0, hi: 0 }]) { const e = Math.min(x1, o.x - o.w / 2); if (e - x > 0.02) { p.box(m, x, e, -0.5, y, 0, d); p.quad(m, [x, y, d], [e, y, d], [e, y + 0.04, 0], [x, y + 0.04, 0]); } x = o.x + o.w / 2; }
}
/** stone round a corner of the house in high courses, long and short in turn */
function corner41(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number): void {
  const n = Math.round((y1 - y0) / 0.42), h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const [a, b] = [y0 + i * h + 0.02, y0 + (i + 1) * h - 0.02]; p.box(m, x0, x1, a, b, 0, 0.07); p.box(m, x0 + 0.1, x1 - 0.1, a + 0.08, b - 0.08, 0.07, 0.1); }
}
/** thin flat ring or part of one, seen from both sides */
function loop(p: Part, m: Mat, x: number, y: number, r0: number, r1: number, z0: number, z1: number, a0: number, a1: number, n: number): void {
  const at = (i: number, r: number, z: number): V3 => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; };
  for (let i = 0; i < n; i++) { p.quad(m, at(i, r0, z1), at(i, r1, z1), at(i + 1, r1, z1), at(i + 1, r0, z1)); p.quad(m, at(i + 1, r0, z0), at(i + 1, r1, z0), at(i, r1, z0), at(i, r0, z0)); }
}
/** three steps of stone over a straight opening */
function key41(p: Part, m: Mat, o: Gap): void { p.box(m, o.x - o.w / 2 - 0.13, o.x + o.w / 2 + 0.13, o.hi + 0.02, o.hi + 0.24, 0, 0.05); p.box(m, o.x - 0.5, o.x + 0.5, o.hi + 0.24, o.hi + 0.42, 0, 0.055); p.prism(m, [[o.x - 0.2, o.hi + 0.02], [o.x + 0.2, o.hi + 0.02], [o.x + 0.28, o.hi + 0.6], [o.x - 0.28, o.hi + 0.6]], 0, 0.09); }

const WEMPE: Room = ['jewelry', 1.2, 6.6, 0.18];
/** number 41 on the ground: Wempe's openings at the left, three flat arches under the balcony with the casino in the middle, two doors at the right */
export function ground41(p: Part): void {
  const L = 29.1, wall: Mat = '#d9d6cc', key: Mat = '#c3c0b8', stone: Mat = '#aca79c', blue: Mat = 'sash#8d9fa9', paint: Mat = 'sky#8597a1', dark: Mat = '#1a1b1d', gold: Mat = 'metal#c9a65c';
  const shop: Gap[] = [{ x: 2.6, w: 1.5, lo: 0, hi: 3.0 }, { x: 6.55, w: 1.5, lo: 0, hi: 3.0 }], show: Gap = { x: 4.58, w: 0.95, lo: 0.66, hi: 2.62 }, doors: Gap[] = [{ x: 22.45, w: 1.3, lo: 0, hi: 2.95 }, { x: 26.4, w: 1.35, lo: 0, hi: 2.95 }], small: Gap = { x: 24.42, w: 0.85, lo: 0.8, hi: 2.5 };
  const [a, gate, c]: Gap[] = [{ x: 10.42, w: 2.85, lo: 0.6, hi: 3.36, rise: 0.8 }, { x: 14.5, w: 2.95, lo: 0, hi: 3.42, rise: 0.85 }, { x: 18.55, w: 2.75, lo: 0.42, hi: 3.36, rise: 0.8 }];
  const left = [...shop, show], right = [...doors, small];
  pierced(p, wall, 0, 7.95, -0.5, 3.8, left, 0.3); pierced(p, wall, 7.95, 21.05, -0.5, 3.8, [a, gate, c], 0.4); pierced(p, wall, 21.05, L, -0.5, 3.8, right, 0.3);
  p.courses(wall, 1.0, 7.95, 0.7, 3.72, 0, 0.035, 0.43, left.map((o) => ({ ...o, w: o.w + 0.02 })), 0, 0.05); p.courses(wall, 21.05, L - 1.05, 0.7, 3.72, 0, 0.035, 0.43, right.map((o) => ({ ...o, w: o.w + 0.02 })), 0, 0.05);
  corner41(p, wall, 0, 0.98, 0.7, 3.72); corner41(p, wall, L - 1.03, L, 0.7, 3.72); plinth(p, stone, 0, L, 0.62, 0.06, [...left, ...right, a, gate, c]);
  for (const o of [...shop, ...doors]) key41(p, key, o);
  // the jeweller's: two open doors, a dark show window between them, gilt letters
  for (const o of shop) { vitrine(p, { ...o, hi: 2.62 }, 0.3, WEMPE, '', gold, 2); p.box('sash#a3a9ab', o.x - 0.75, o.x + 0.75, 2.62, 3.0, -0.3, -0.16); p.text(gold, 'A. LANGE & SÖHNE', o.x, 2.76, 0.1, -0.15, 0); }
  p.box('#2a211d', show.x - 0.48, show.x + 0.48, 0.66, 2.62, -0.2, -0.12); frame(p, blue, show.x - 0.52, show.x + 0.52, 0.62, 2.66, -0.12, 0.07, 0.15); p.text('#e8e2d4', 'Cartier', show.x, 2.2, 0.12, -0.11, 0); p.box('sky#7f96ad', show.x - 0.22, show.x + 0.22, 1.2, 1.75, -0.12, -0.105);
  p.text(gold, 'WEMPE', show.x, 3.02, 0.36, 0.08, 0.07, 7.4);
  vitrine(p, { ...a, hi: 2.36, rise: 0 }, 0.4, ['jewelry', 8.6, 5.2, 0.42], '', gold, 3);
  lunette(p, dark, a, 2.36, -0.22); p.box(gold, a.x - 1.42, a.x + 1.42, 2.33, 2.38, -0.4, -0.2); p.text('glow#f2f2ee', 'WEMPE', a.x, 2.74, 0.25, -0.2, 0, 7.4); p.text(gold, 'FEINE UHREN & JUWELEN', a.x, 2.52, 0.075, -0.2, 0);
  // way into the casino: dark panels, glass doors far back
  const [l, r] = [gate.x - 1.475, gate.x + 1.475]; p.flat('sky#141516', l, r, 0, 3.4, -2.2); p.quad('sky#1b1c1d', [l, 0, -0.4], [l, 0, -2.2], [l, 3.4, -2.2], [l, 3.4, -0.4]); p.quad('sky#1b1c1d', [r, 0, -2.2], [r, 0, -0.4], [r, 3.4, -0.4], [r, 3.4, -2.2]); p.quad('#3a3936', [l, 0.03, 0], [r, 0.03, 0], [r, 0.03, -2.2], [l, 0.03, -2.2]); p.quad('#222120', [l, 2.52, -2.2], [r, 2.52, -2.2], [r, 2.52, -0.4], [l, 2.52, -0.4]);
  lunette(p, '#202122', gate, 2.52, -0.36); for (const y of [2.5, 2.62, 2.86, 3.06]) p.box('#2c2d2f', gate.x - (y > 2.9 ? 0.9 : 1.3), gate.x + (y > 2.9 ? 0.9 : 1.3), y, y + 0.035, -0.36, -0.31);
  for (let i = 0; i < 4; i++) { const x = l + 0.1 + ((i + 0.5) * (r - l - 0.2)) / 4; p.pane({ x, w: 0.66, lo: 0.06, hi: 2.44 }, -1.5, 'metal#4a4b4c', 1, 1, 0.035, '#54483a'); } for (const x of [l + 0.6, gate.x, r - 0.6]) p.lathe('lamp#ffe2b0', [[0, 2.49], [0.06, 2.49], [0.06, 2.52]], x, -0.9, 7); p.box('#262524', l + 0.3, r - 0.3, 0.03, 0.045, -1.2, 0.7);
  vitrine(p, { ...c, hi: 2.5, rise: 0 }, 0.4, null, '#23262b', '#2c2d2f', 2, 0.5); lunette(p, dark, c, 2.5, -0.22); p.text(gold, 'CASINO WIEN', c.x, 2.76, 0.17, -0.2, 0, 6.4); p.box('sky#a6242a', c.x - 1.1, c.x - 0.15, 0.8, 2.15, -0.8, -0.76); p.box('sky#d9cba6', c.x + 0.15, c.x + 1.1, 0.8, 2.15, -0.8, -0.76);
  for (const o of [a, gate, c]) { hem(p, wall, o, 0.0, 0.1, 0.05); hem(p, wall, o, 0.1, 0.2, 0.1); for (const s of [-1, 1]) { const x = o.x + s * (o.w / 2 + 0.1); p.box(wall, x - 0.1, x + 0.1, 0.62, o.hi - (o.rise ?? 0), 0, 0.075); } }
  // large letters on a bar under the balcony, small ones on the pier
  const bar: Mat = '#1b1b1d'; p.box(bar, gate.x - 1.95, gate.x + 1.95, 3.66, 3.71, 1.16, 1.21); for (const s of [-1, 0, 1]) p.box(bar, gate.x + s * 1.3 - 0.025, gate.x + s * 1.3 + 0.025, 3.68, 3.86, 1.16, 1.21); p.text('glow#fff0d2', 'CASINO WIEN', gate.x, 3.15, 0.5, 1.14, 0.1, 6.6, true);
  for (const [t, y] of [['CASINO', 2.18], ['WIEN', 1.92]] as Array<[string, number]>) { p.text('#2e2723', t, 12.455, y - 0.024, 0.18, 0.012, 0, 6.4); p.text('#f6f3ea', t, 12.43, y, 0.18, 0.04, 0, 6.4); }
  // gilt show cases
  for (const x of [1.42, 8.3, 20.62]) { p.box(gold, x - 0.31, x + 0.31, 1.05, 2.12, 0, 0.16); p.box('glow#efe1c0', x - 0.24, x + 0.24, 1.13, 2.04, 0.16, 0.165); p.box('#5b3f2d', x - 0.12, x + 0.12, 1.3, 1.75, 0.165, 0.17); p.box('#2f4038', x - 0.25, x + 0.25, 2.16, 2.32, 0, 0.12); for (const y of [1.02, 2.13]) p.lathe(gold, [[0.05, y - 0.03], [0.05, y + 0.03]], x, 0.12, 6); }
  // the two doors at the right
  for (const o of doors) { const z = -0.42; p.quad(wall, [o.x - o.w / 2, 0, -0.3], [o.x - o.w / 2, 0, z], [o.x - o.w / 2, o.hi, z], [o.x - o.w / 2, o.hi, -0.3], 0.8); p.quad(wall, [o.x + o.w / 2, 0, z], [o.x + o.w / 2, 0, -0.3], [o.x + o.w / 2, o.hi, -0.3], [o.x + o.w / 2, o.hi, z], 0.8); p.flat(paint, o.x - o.w / 2, o.x + o.w / 2, 0, o.hi, z); p.quad(wall, [o.x - o.w / 2, o.hi, z], [o.x + o.w / 2, o.hi, z], [o.x + o.w / 2, o.hi, -0.3], [o.x - o.w / 2, o.hi, -0.3], 0.7); p.pane({ x: o.x, w: o.w - 0.1, lo: 2.38, hi: 2.88 }, z + 0.01, blue, 3, 1, 0.04, PANE); p.box(blue, o.x - o.w / 2, o.x + o.w / 2, 2.24, 2.36, z, z + 0.08); for (const s of [-1, 1]) for (const [u, v] of [[0.12, 0.8], [0.92, 1.35], [1.47, 2.14]]) frame(p, paint, o.x + s * o.w * 0.25 - 0.25, o.x + s * o.w * 0.25 + 0.25, u, v, z, 0.05, 0.03); p.ball(gold, [o.x + 0.06, 1.05, z + 0.06], 0.035, 6); }
  vitrine(p, small, 0.3, null, '#30302f', '#5e2f2c', 1, 0.3); p.box('sky#8b99a3', small.x - 0.3, small.x + 0.3, 1.1, 2.1, -0.56, -0.54);
  // iron vases with box trees beside the way in
  for (const x of [13.0, 16.02]) stamp(p, 'k41 box', x, 0, 0.78, (q) => { const rust: Mat = '#4d3f37'; q.box(rust, -0.29, 0.29, 0, 0.1, -0.29, 0.29); q.box(rust, -0.23, 0.23, 0.1, 0.5, -0.23, 0.23); q.box(rust, -0.28, 0.28, 0.5, 0.57, -0.28, 0.28, true); q.lathe(rust, [[0.18, 0.57], [0.08, 0.66], [0.07, 0.72], [0.2, 0.8], [0.24, 1.02], [0.33, 1.12], [0.33, 1.15], [0.2, 1.15]], 0, 0, 12); for (let i = 0; i < 36; i++) { const t = i * 2.4, u = 1 - (1.6 * (i + 0.5)) / 36, w = Math.sqrt(1 - u * u) * 0.33, at: V3 = [Math.cos(t) * w, 1.36 + u * 0.3, Math.sin(t) * w]; q.ball(['#3c5230', '#486038', '#334728'][i % 3], at, 0.08, 4); } });
}
/** the same along Annagasse: shop windows with a board in their head as far as the photographs show, a door, plain ones behind */
export function groundSide41(p: Part): void {
  const L = 44.25, wall: Mat = '#d9d6cc', blue: Mat = 'sash#8d9fa9', stone: Mat = '#aca79c', key: Mat = '#c3c0b8', door = 9, gaps = SIDE41.map((x, i): Gap => (i === door ? { x, w: 1.1, lo: 0, hi: 2.75 } : { x, w: 1.15, lo: 0.78, hi: 2.75 }));
  pierced(p, wall, 0, L, -0.5, 3.8, gaps, 0.3); plinth(p, stone, 0, L, 0.7, 0.06, gaps);
  const bands = (a: number, b: number) => p.courses(wall, a, b, 0.76, 3.72, 0, 0.035, 0.43, gaps.map((o) => ({ ...o, w: o.w + 0.02 })), 0, 0.05); bands(0, 35.8); bands(36.7, L - 1.0); corner41(p, wall, 35.8, 36.7, 0.76, 3.72); corner41(p, wall, L - 0.98, L, 0.76, 3.72);
  gaps.forEach((o, i) => {
    key41(p, key, o); if (i !== door) p.detail(0.07, () => { p.box('#6f6d68', o.x - 0.35, o.x + 0.35, 0.2, 0.52, 0.06, 0.075); for (const y of [0.25, 0.32, 0.39, 0.46]) p.box('#8f8d88', o.x - 0.35, o.x + 0.35, y, y + 0.03, 0.075, 0.09); });
    if (i === door) { p.flat('#46505a', o.x - 0.55, o.x + 0.55, 0, 2.75, -0.3); p.pane({ x: o.x, w: 1.0, lo: 2.2, hi: 2.7 }, -0.29, blue, 2, 1, 0.04, PANE); for (const [u, v] of [[0.15, 1.0], [1.12, 2.08]]) for (const s of [-1, 1]) frame(p, '#3d4650', o.x + s * 0.27 - 0.22, o.x + s * 0.27 + 0.22, u, v, -0.3, 0.05, 0.03); return; }
    if (i < 7) { p.pane({ x: o.x, w: 1.15, lo: 0.78, hi: 2.75 }, -0.28, blue, 2, 1, 0.07, PANE); return; }
    vitrine(p, { ...o, hi: 2.34 }, 0.28, i > 10 ? ['jewelry', SIDE41[11] - 1.5, 44 - SIDE41[11], 0.18] : i < 9 ? ['fashion', SIDE41[7] - 1.2, 6.5, 0.66] : null, 'sky#6d6a66', blue, 1, 0.8); p.box(blue, o.x - 0.575, o.x + 0.575, 2.34, 2.75, -0.28, -0.14); if (i > 10) p.text('#e9ecec', 'WEMPE', o.x, 2.5, 0.12, -0.135, 0, 7.4);
  });
}

/** number 7 on the ground: five round arches between rough blocks */
export function ground7(p: Part, rough: Mat): void {
  const L = 16.35, gaps = Array.from({ length: 5 }, (_, i): Gap => ({ x: 1.775 + i * 3.2, w: 2.06, lo: 0, hi: 5.0, rise: 1.03 })), iron: Mat = '#2a2523';
  pierced(p, rough, 0, L, -0.5, 6.05, gaps, 0.5); plinth(p, rough, 0, L, 0.75, 0.13, gaps);
  p.courses(rough, 0, L, 0.8, 5.42, 0, 0.09, 0.42, gaps.map((o) => ({ x: o.x, w: o.w + 0.74, lo: 0, hi: o.hi + 0.37, arch: true })), 0.8, 0.045);
  gaps.forEach((o, i) => {
    // jambs of long and short blocks, wedges round the arch
    for (let k = 0; k < 8; k++) for (const s of [-1, 1]) { const w = k % 2 ? 0.37 : 0.3, y = 0.8 + k * 0.395; p.box(rough, s > 0 ? o.x + 1.03 : o.x - 1.03 - w, s > 0 ? o.x + 1.03 + w : o.x - 1.03, y, y + 0.35, 0, 0.11); }
    for (let k = 0; k < 11; k++) { const [a, b] = [k * Math.PI / 11 + 0.018, (k + 1) * Math.PI / 11 - 0.018], out = k === 5 ? 0.62 : k % 2 ? 0.42 : 0.36, at = (t: number, r: number): Pt2 => [o.x - Math.cos(t) * r, 3.97 + Math.sin(t) * r]; p.prism(rough, [at(b, 1.03), at(a, 1.03), at(a, 1.03 + out), at(b, 1.03 + out)].reverse(), 0, k === 5 ? 0.2 : 0.12); }
    if (i === 4) {
      p.flat('#1d1a18', o.x - 1.03, o.x + 1.03, 0, 5.0, -0.9); for (const s of [-1, 1]) p.box(iron, o.x + s * 1.0 - 0.03, o.x + s * 1.0 + 0.03, 0, 4.0, -0.45, -0.38);
      for (let k = 0; k <= 14; k++) { const x = o.x - 0.98 + k * 0.14; p.box(iron, x - 0.013, x + 0.013, 0.05, 3.97 + Math.sqrt(Math.max(0, 1.03 ** 2 - (x - o.x) ** 2)), -0.43, -0.4); } for (const y of [0.1, 1.0, 2.55, 3.97]) p.box(iron, o.x - 1.0, o.x + 1.0, y - 0.03, y + 0.03, -0.44, -0.39);
      p.detail(0.05, () => { for (let k = 0; k < 7; k++) for (const y of [1.25, 2.8]) p.arc(iron, o.x - 0.84 + k * 0.28, y, 0.09, 0.11, -0.42, -0.4, 0, Math.PI * 2, 8); }); return;
    }
    vitrine(p, o, 0.5, ['fashion', 0.5, 12.4, 0.29], '', iron, i === 2 ? 2 : 1); p.box(iron, o.x - 1.03, o.x + 1.03, 3.16, 3.24, -0.5, -0.43); p.box(iron, o.x - 1.03, o.x + 1.03, 3.94, 4.0, -0.5, -0.43);
  });
  written(p, 'glow#f4f1ea', '& Other Stories', 8.41, 5.55, 0.38, 0.03, 0); written(p, '#25221f', '& Other Stories', 8.38, 5.57, 0.38, 0.05, 0.05);
}

/** arcade of number 49: painted white, a moulding along the feet of its arches, a grey foot */
function arcade49(p: Part, x0: number, x1: number, y1: number, xs: number[], w: number, fill: (o: Gap, i: number) => void): void {
  const white: Mat = '#dfded9', gaps = xs.map((x): Gap => ({ x, w, lo: 0.0, hi: 4.02, rise: w / 2 })), foot = 4.02 - w / 2;
  pierced(p, white, x0, x1, -0.5, y1, gaps, 0.42); plinth(p, '#8f8c85', x0, x1, 0.62, 0.05, gaps);
  let x = x0; for (const o of [...gaps, { x: x1 + w / 2, w } as Gap]) { const e = o.x - w / 2; if (e > x + 0.02) p.run([[x, -0.4], [x, 0], [e, 0], [e, -0.4]], [[0, foot - 0.26], [0.03, foot - 0.24], [0.03, foot - 0.14], [0.09, foot - 0.08], [0.09, foot], [0, foot + 0.02]], white); x = o.x + w / 2; }
  gaps.forEach((o, i) => { hem(p, white, o, 0.03, 0.17, 0.045); hem(p, white, o, 0.17, 0.26, 0.09); p.prism(white, [[o.x - 0.1, 4.0], [o.x + 0.1, 4.0], [o.x + 0.15, 4.42], [o.x - 0.15, 4.42]], 0, 0.15); fill(o, i); });
}
const window49 = (p: Part, door: number) => (o: Gap, i: number): void => { vitrine(p, o, 0.42, ['home', 0.4, 16, 0.52], '', 'metal#3a3733', i === door ? 2 : 1); p.box('metal#3a3733', o.x - o.w / 2, o.x + o.w / 2, 3.02, 3.16, -0.42, -0.36); p.text('#dcd8cc', 'ZARA HOME', o.x, 3.05, 0.08, -0.355, 0); };
const NAME49 = (p: Part, x: number): void => p.text('metal#a08a45', 'ZARA HOME', x, 4.72, 0.34, 0.03, 0.05, 7.6);
/** Kärntner Straße; the ground floor runs on under the round bay to a sharp corner */
export function ground49(p: Part): void { arcade49(p, 0, 16.35, 6.2, [2.2, 4.95, 7.7, 10.45, 13.95], 1.84, window49(p, 3)); NAME49(p, 9.1); }
export function groundCorner49(p: Part): void {
  const tip: Pt2 = [2.15, 2.369];
  p.on([0, 0], tip, (q, l) => arcade49(q, 0, l, 6.25, [0.62], 1.84, window49(q, -1))); p.on(tip, [4.72, 0], (q, l) => arcade49(q, 0, l, 6.25, [2.55], 1.84, window49(q, -1)));
}
export function groundSide49(p: Part): void {
  const end = 17.3, L = 24.7, grey: Mat = '#8f8d87', trim: Mat = '#9c9992';
  arcade49(p, 0, end, 6.2, [2.35, 5.65, 8.95, 12.25, 15.55], 1.84, window49(p, 1)); NAME49(p, 5.2);
  const gaps: Gap[] = [{ x: 19.3, w: 2.2, lo: 0.35, hi: 4.5 }, { x: 22.3, w: 1.9, lo: 0, hi: 4.5 }]; pierced(p, grey, end, L, -0.5, 6.2, gaps, 0.3);
  vitrine(p, gaps[0], 0.3, ['jewelry', 17.8, 4, 0.73], '', 'metal#3a3b3c'); p.flat('#242526', 21.35, 23.25, 0, 4.5, -0.3); p.pane({ x: 22.3, w: 1.1, lo: 0.05, hi: 2.4 }, -0.28, 'metal#4a4b4c', 1, 1, 0.06, PANE);
  for (const x of [17.75, 20.85, 23.95]) p.box(trim, x - 0.3, x + 0.3, 0, 5.1, 0, 0.09); p.run([[end, 0], [L, 0]], [[0, 5.1], [0.1, 5.14], [0.1, 5.3], [0, 5.36]], trim);
}
/** the last stretch towards number 1a: older stone, one shop window and the door */
export function groundEnd49(p: Part, { m }: Place): void {
  const gaps: Gap[] = [{ x: 1.65, w: 2.3, lo: 0.6, hi: 3.7 }, { x: 3.85, w: 1.1, lo: 0, hi: 3.0 }]; pierced(p, '#cfccc3', 0, 4.7, -0.5, 6.2, gaps, 0.3); plinth(p, '#a5a198', 0, 4.7, 0.55, 0.06, gaps); p.courses('#cfccc3', 0, 4.7, 0.6, 5.1, 0, 0.035, 0.45, gaps, 0, 0.05);
  vitrine(p, gaps[0], 0.3, ['fashion2', 0.3, 3.6, 0.38], '', 'metal#3a3b3c', 2); p.flat('#4a3c32', 3.3, 4.4, 0, 3.0, -0.3); p.pane({ x: 3.85, w: 1.0, lo: 2.3, hi: 2.95 }, -0.28, 'sash#4a3c32', 2, 1, 0.04, PANE); for (const s of [-1, 1]) for (const [u, v] of [[0.15, 1.0], [1.12, 2.15]]) frame(p, '#5a4a3e', 3.85 + s * 0.27 - 0.22, 3.85 + s * 0.27 + 0.22, u, v, -0.3, 0.05, 0.03);
  ledge(p, m, 0, 4.7, 0, [[0, 5.1], [0.1, 5.14], [0.1, 5.3], [0, 5.36]]);
}
/** number 28 on the ground: the grey piers go down to the pavement, glass between them */
export function ground28(p: Part): void {
  const L = 19.2, stone: Mat = '#948f89', gaps: Gap[] = [[1.6, 1.2], [5.18, 3.3], [9.72, 3.3], [14.3, 3.3], [17.93, 1.25]].map(([x, w]) => ({ x, w, lo: 0, hi: 4.24 }));
  pierced(p, stone, 0, L, -0.5, 4.24, gaps, 0.24); plinth(p, '#827d77', 0, L, 0.12, 0.03, gaps);
  p.courses(stone, 0, L, 0.14, 4.24, 0, 0.03, 0.62, gaps.map((o) => ({ ...o, hi: 5 })), 0, 0.035);
  gaps.forEach((o, i) => { const steel: Mat = 'metal#77797a'; vitrine(p, i === 2 ? o : { ...o, lo: 0.42 }, 0.24, ['fashion', 0.6, 18, 0.57], '', steel, i === 2 ? 3 : 1); if (i !== 2) p.flat('#2b2a29', o.x - o.w / 2, o.x + o.w / 2, -0.5, 0.44, -0.235); if (i !== 2) for (const y of [0.04, 0.13, 0.22, 0.31]) p.box('#6f6d69', o.x - o.w / 2, o.x + o.w / 2, y, y + 0.06, -0.24, -0.2); p.box(steel, o.x - o.w / 2, o.x + o.w / 2, 2.72, 2.78, -0.24, -0.17); });
  p.text('#d3262c', 'H&M', 9.72, 4.34, 0.95, -0.1, 0.1, 6.2);
}

// ---------------------------------------------------------------- two signs that are no boards

/** a disc with something drawn on both its faces, r in radius, on two arms; `draw` works round (0, 0) */
function disc(p: Part, x: number, y: number, z: number, r: number, m: Mat, draw: (q: Part, side: 1 | -1) => void): void {
  const [a, b] = [z + 0.2, z + 0.2 + 2 * r];
  for (const s of [1, -1] as const) p.on(s > 0 ? [x + 0.05, b] : [x - 0.05, a], s > 0 ? [x + 0.05, a] : [x - 0.05, b], (q) => { const g = new Part(); g.arc(m, 0, 0, 0, r, -0.05, 0, 0, Math.PI * 2, 22); draw(g, s); q.add(g, r, y, 0); });
  for (const s of [-0.5, 0.5]) p.limb(IRON, [x, y + s * r, z - 0.2], [x, y + s * r, a + r * 0.2], 0.025, 0.025, 5);
}
/** letters on a circle from the angle a to b */
function round(p: Part, m: Mat, s: string, r: number, h: number, a: number, b: number, z: number): void {
  [...s].forEach((c, i) => { const g = new Part(), t = a + ((b - a) * (i + 0.5)) / s.length, foot = b < a ? r : -r - h, turn = b < a ? t - Math.PI / 2 : t + Math.PI / 2, [u, v] = [Math.cos(turn), Math.sin(turn)]; for (const k of [-0.03, 0.03]) g.text(m, c, k * h, foot, h, z, 0); for (let k = 0; k < g.pos.length; k += 3) [g.pos[k], g.pos[k + 1]] = [g.pos[k] * u - g.pos[k + 1] * v, g.pos[k] * v + g.pos[k + 1] * u]; p.add(g, 0, 0, 0); });
}
/** round sign of the souvenir shop at number 30 */
export function planet(p: Part, x: number, y: number, z: number, r: number): void {
  disc(p, x, y, z, r, '#bd4430', (q) => { const full = Math.PI * 2, dark: Mat = '#232c3b'; q.arc(dark, 0, 0, 0, r * 0.93, 0, 0.008, 0, full, 28); q.arc('#ece6d8', 0, 0, 0, r * 0.86, 0, 0.014, 0, full, 28); q.arc(dark, 0, 0, 0, r * 0.47, 0, 0.018, 0, full, 22); q.arc('#9db4c6', 0, 0, 0, r * 0.43, 0, 0.022, 0, full, 22); round(q, dark, 'PLANET', r * 0.56, r * 0.22, 2.75, 0.39, 0.018); round(q, dark, 'VIENNA', r * 0.56, r * 0.22, 3.5, 5.92, 0.018); });
}
/** sign of the bag shop at number 37: a yellow bolt, a red disc before it; the board with the whole name is the shop's own */
export function mayr(p: Part, x: number, y: number, z: number): void {
  const r = 0.55, red: Mat = '#c23b2a', white: Mat = '#efece4', yellow: Mat = '#d9b92c', out = z + 0.35;
  disc(p, x, y, out - 0.2, r, '#1f1f1f', (q, s) => {
    q.arc(red, 0, 0, 0, r * 0.95, 0, 0.012, 0, Math.PI * 2, 22); for (const k of [-0.02, 0, 0.02]) q.text(white, 'MF', k, -0.17, 0.34, 0.016, 0);
    const bolt = (pts: Pt2[]) => q.prism(yellow, s > 0 ? pts : pts.map(([a, b]): Pt2 => [-a, b]).reverse(), -0.045, -0.01); bolt([[-0.36, 0.3], [-0.1, 0.42], [-0.42, 1.3], [-0.64, 1.3]]); bolt([[-0.1, -0.45], [0.16, -1.5], [0.26, -0.42]]);
  });
}

/** number 6 on the ground: glass between piers of granite and bundles of steel, at the right the passage behind a sheet of glass */
export function ground6(p: Part): void {
  const L = 12.6, granite: Mat = '#9b9187', steel: Mat = 'metal#8b8f91', gaps: Gap[] = [{ x: 3.485, w: 3.73, lo: 0.3, hi: 3.5 }, { x: 6.58, w: 2.06, lo: 0.3, hi: 3.5 }, { x: 8.7, w: 2.06, lo: 0.3, hi: 3.5 }, { x: 10.8, w: 1.9, lo: 0, hi: 3.1 }];
  p.flat(granite, 0, 1.6, -0.5, 3.55, 0); p.flat(granite, 11.75, L, -0.5, 3.55, 0); for (const y of [0.9, 1.8, 2.7]) for (const [a, b] of [[0, 1.6], [11.75, L]]) p.flat('#7f766d', a, b, y - 0.008, y + 0.008, 0.004);
  p.quad(granite, [1.6, -0.5, 0], [1.6, -0.5, -0.3], [1.6, 3.55, -0.3], [1.6, 3.55, 0], 0.8); p.box('#8d857c', 1.6, 9.75, -0.5, 0.3, -0.3, 0.02); p.flat('metal#4b4e50', 5.3, 5.62, 0.3, 3.55, -0.062);
  gaps.slice(0, 3).forEach((o, i) => vitrine(p, o, 0.06, ['home', 1.6, 8.1, 0.16 + (i === 1 ? 0.5 : 0)], '', steel));
  for (const [x, w] of [[1.64, 0.1], [5.35, 0.34], [7.64, 0.06], [9.76, 0.3]]) { p.box(steel, x - w / 2, x + w / 2, 0, 3.55, -0.06, 0.06); if (w > 0.2) for (const k of [-0.12, 0, 0.12]) p.box(steel, x + k - 0.03, x + k + 0.03, 0, 3.55, 0.06, 0.2); }
  p.box(steel, 1.6, 9.7, 2.52, 2.56, -0.05, 0.03); for (const x of [5.35, 7.64]) for (const s of [-1, 1]) p.limb('metal#a9acad', [x - 0.13, 2.54 - s * 0.13, 0.2], [x + 0.13, 2.54 + s * 0.13, 0.2], 0.018, 0.018, 4);
  // the passage: granite walls, lamps in its ceiling, a dark end
  const [l, r, e, h] = [9.93, 11.75, -4.2, 3.1]; p.quad('#8a8178', [r, -0.1, e], [r, -0.1, 0], [r, h, 0], [r, h, e]); p.quad('#5f6a68', [l, -0.1, 0], [l, -0.1, e], [l, h, e], [l, h, 0]); p.flat('#2f2d2b', l, r, -0.1, h, e); p.quad('#8f8a80', [l, 0.03, 0], [r, 0.03, 0], [r, 0.03, e], [l, 0.03, e]); p.quad('#c9c6be', [l, h, e], [r, h, e], [r, h, 0], [l, h, 0]); p.box('metal#b4c1bc', l, r, h, 3.55, -0.02, 0.05);
  for (const z of [-0.7, -1.9, -3.1]) for (const x of [10.4, 11.3]) p.lathe('lamp#fff1d6', [[0, h - 0.02], [0.06, h - 0.02], [0.06, h]], x, z, 6); p.box('glow#d8c49c', 10.2, 10.9, 0.8, 2.2, e, e + 0.05); p.box('metal#b9cfca', 9.62, 9.9, 0, 2.95, 0.0, 0.42);
}

// ---------------------------------------------------------------- ground floors of 5, 30, 39, 43 and 47 with the glass and the rooms all shops have

/** glass from x0 to x1 in n panes with posts and rails of metal; `doors`: which of them are leaves of a door */
function glazed(p: Part, shop: Shop, x0: number, x1: number, y0: number, y1: number, z: number, bar: Mat, n = 1, doors: number[] = [], b = 0.05, empty = false): void {
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) shopPane(p, shop, x0 + i * w, x0 + (i + 1) * w, y0, y1, z, bar, [x0, x1], doors.includes(i), empty || doors.includes(i));
  for (let i = 0; i <= n; i++) { const x = Math.min(x1 - b / 2, Math.max(x0 + b / 2, x0 + i * w)); p.box(bar, x - b / 2, x + b / 2, y0, y1, z, z + 0.06); }
  if (y0 < 0.06) p.flat(bar, x0, x1, -0.5, y0 + 0.02, z + 0.01);
  for (const y of [y0 + b / 2, y1 - b / 2]) p.box(bar, x0, x1, y - b / 2, y + b / 2, z, z + 0.05);
}
/** the figures a house number needs, as strokes in a box 0.6 wide and 1 high */
const FIGURES: Record<string, Pt2[]> = { 1: [[0.15, 0.78], [0.38, 1], [0.38, 0]], 2: [[0.05, 0.75], [0.15, 0.95], [0.35, 1], [0.52, 0.9], [0.54, 0.7], [0.4, 0.45], [0.06, 0], [0.58, 0]], 3: [[0.05, 0.9], [0.3, 1], [0.52, 0.86], [0.48, 0.62], [0.25, 0.54], [0.5, 0.45], [0.56, 0.2], [0.32, 0], [0.04, 0.1]], 5: [[0.52, 1], [0.12, 1], [0.08, 0.55], [0.35, 0.62], [0.56, 0.42], [0.52, 0.12], [0.3, 0], [0.04, 0.1]], 9: [[0.12, 0], [0.42, 0.25], [0.55, 0.65], [0.45, 0.95], [0.2, 0.98], [0.06, 0.72], [0.2, 0.48], [0.52, 0.6]] };
function figures(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number): void {
  p.detail(h * 0.12, () => [...s].forEach((c, i) => { const pts = FIGURES[c] ?? [], u = x + (i - s.length / 2) * h * 0.78 + h * 0.09; for (let k = 0; k + 1 < pts.length; k++) { const [a, b] = [pts[k], pts[k + 1]].map(([v, w]): Pt2 => [u + v * h, y + w * h]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), [nx, ny] = [((b[1] - a[1]) / l) * h * 0.07, (-(b[0] - a[0]) / l) * h * 0.07]; p.quad(m, [a[0] + nx, a[1] + ny, z], [b[0] + nx, b[1] + ny, z], [b[0] - nx, b[1] - ny, z], [a[0] - nx, a[1] - ny, z]); p.quad(m, [a[0] - nx, a[1] - ny, z], [b[0] - nx, b[1] - ny, z], [b[0] + nx, b[1] + ny, z], [a[0] + nx, a[1] + ny, z]); } }));
}
/** walls, ceiling and floor of a way into the house, from the depth z0 back to z1 */
function throat(p: Part, m: Mat, floor: Mat, x0: number, x1: number, y1: number, z0: number, z1: number): void {
  p.quad(m, [x0, 0, z0], [x0, 0, z1], [x0, y1, z1], [x0, y1, z0], 0.85); p.quad(m, [x1, 0, z1], [x1, 0, z0], [x1, y1, z0], [x1, y1, z1], 0.85);
  p.quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0.75); p.quad(floor, [x0, 0.03, z0], [x1, 0.03, z0], [x1, 0.03, z1], [x0, 0.03, z1]);
}
/** letters that run up the wall, their feet to the right */
function upward(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number): void {
  const g = new Part(); written(g, m, s, 0, 0, h, z, 0.01); for (let k = 0; k < g.pos.length; k += 3) [g.pos[k], g.pos[k + 1]] = [-g.pos[k + 1], g.pos[k]]; p.add(g, x, y, 0);
}

/** number 43: six tall openings between piers in flat courses, the door in the fourth, a plain frieze with the green name, small black lamps under it */
export function ground43(p: Part): void {
  const L = 18.37, stone: Mat = '#cfc8bb', edge: Mat = '#d3ccc0', frieze: Mat = '#aca396', dark: Mat = 'metal#2b2a29', shop: Shop = { kind: 'fashion', from: 0.4, width: 17.4, seed: 0.37 };
  const gaps = [1.4, 4.0, 6.6, 9.2, 11.8, 15.7].map((x, i): Gap => ({ x, w: i === 3 ? 1.75 : 1.86, lo: i === 3 ? 0 : 0.2, hi: 3.72 }));
  pierced(p, stone, 0, L, -0.5, 4.3, gaps, 0.34); plinth(p, '#bcb5a8', 0, L, 0.18, 0.05, gaps);
  p.courses(stone, 0, L, 0.24, 3.7, 0, 0.045, 0.435, gaps.map((o) => ({ ...o, w: o.w + 0.02, hi: 5 })), 0, 0.045);
  p.run([[0, 0], [L, 0]], [[0, 3.82], [0.1, 3.86], [0.12, 3.95], [0.05, 4.0], [0.05, 4.5], [0, 4.5]], edge); p.flat(frieze, 0.02, L - 0.02, 4.01, 4.5, 0.055);
  p.text('#2ba24c', 'UNITED COLORS OF BENETTON.', 8.9, 4.09, 0.34, 0.06, 0.07, 6.1); p.text('#d9dcd4', 'UNITED COLORS OF BENETTON.', 8.9, 4.09, 0.34, 0.056, 0, 6.1);
  gaps.forEach((o, i) => {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
    if (i !== 3) { glazed(p, shop, l, r, 0.2, 3.72, -0.3, dark); p.box('#2c6e3e', l + 0.12, l + 0.62, 2.05, 2.32, -0.28, -0.26); p.text('#f0efe8', 'UNITED COLORS', l + 0.37, 2.2, 0.06, -0.255, 0, 6); p.text('#f0efe8', 'OF BENETTON.', l + 0.37, 2.11, 0.06, -0.255, 0, 6); return; }
    glazed(p, shop, l, r, 2.32, 3.72, -0.3, dark, 1, [], 0.05, true); p.box(dark, l, r, 2.24, 2.34, -0.34, -0.2); throat(p, 'sky#d8d2c6', '#6d6a65', l, r, 2.24, -0.3, -1.25); glazed(p, shop, l, r, 0.03, 2.24, -1.25, dark, 2, [0, 1]);
  });
  p.detail(0.1, () => { for (const x of [0.25, 2.7, 5.3, 7.9, 10.5, 13.4, 17.0]) { p.box('#1f1f20', x - 0.09, x + 0.09, 3.62, 3.74, 0.02, 0.3, true); p.box('lamp#ffe9c4', x - 0.06, x + 0.06, 3.612, 3.62, 0.08, 0.26, true); } });
}

/** number 5: slabs of sandstone, the house door at the left with a window over it, one wide opening for the shop and a narrow one at the right */
export function ground5(p: Part): void {
  const L = 12.9, stone: Mat = '#b1a69a', cream: Mat = '#d6cfc0', steel: Mat = 'metal#3a3b3d', shop: Shop = { kind: 'shoes', from: 3.6, width: 8.6, seed: 0.62 };
  const door: Gap = { x: 1.72, w: 1.55, lo: 0, hi: 2.92 }, over: Gap = { x: 1.72, w: 1.62, lo: 3.55, hi: 5.02 }, wide: Gap = { x: 6.45, w: 5.55, lo: 0, hi: 5.02 }, slim: Gap = { x: 11.2, w: 1.45, lo: 0, hi: 5.02 };
  pierced(p, stone, 0, 3.1, -0.5, 3.2, [door], 0.3); pierced(p, stone, 0, 3.1, 3.2, 5.9, [over], 0.22); pierced(p, stone, 3.1, L, -0.5, 5.9, [wide, slim], 0.26);
  for (const g of [[door], [over], [wide, slim]] as const) { const [a, b, u, v] = g[0] === door ? [0, 3.1, 0.1, 3.1] : g[0] === over ? [0, 3.1, 3.15, 5.0] : [3.1, L, 0.1, 5.0]; p.courses(stone, a, b, u, v, 0, 0.018, 0.98, g.map((o) => ({ ...o, w: o.w + 0.16 })), 0, 0.014); }
  p.run([[0, 0], [L, 0]], [[0.018, 5.06], [0.05, 5.1], [0.05, 5.62], [0.12, 5.7], [0.12, 5.78], [0, 5.8]], cream);
  for (const o of [door, over, wide, slim]) for (const s of [-1, 1]) p.box(cream, o.x + s * (o.w / 2 + 0.04) - 0.04, o.x + s * (o.w / 2 + 0.04) + 0.04, Math.max(0, o.lo), o.hi + 0.08, 0, 0.04);
  for (const o of [door, over]) p.box(cream, o.x - o.w / 2 - 0.08, o.x + o.w / 2 + 0.08, o.hi, o.hi + 0.08, 0, 0.04); p.box('metal#8f8a82', over.x - 0.92, over.x + 0.92, 3.48, 3.55, 0, 0.1);
  // the shop: high panes over a dark rail, doors in the middle
  const [l, r] = [wide.x - wide.w / 2, wide.x + wide.w / 2], cuts = [l, l + 2.1, l + 3.4, r]; for (let i = 0; i < 3; i++) glazed(p, shop, cuts[i], cuts[i + 1], 2.72, 5.02, -0.22, steel, 1, [], 0.05, true);
  glazed(p, shop, l, l + 1.85, 0.04, 2.6, -0.22, steel, 1); glazed(p, shop, l + 1.85, l + 3.7, 0.04, 2.6, -0.22, steel, 2, [0, 1]); glazed(p, shop, l + 3.7, r, 0.04, 2.6, -0.22, steel, 1); p.box('metal#26272a', l, r, 2.58, 2.74, -0.24, -0.08);
  glazed(p, shop, slim.x - slim.w / 2, slim.x + slim.w / 2, 0.04, 2.64, -0.22, steel); glazed(p, shop, slim.x - slim.w / 2, slim.x + slim.w / 2, 2.64, 5.02, -0.22, steel, 1, [], 0.05, true);
  p.text('#e7e4dc', 'HUMANIC', wide.x, 5.14, 0.42, 0.05, 0.09, 7);
  // house door: a glazed leaf in a painted frame, set back
  const [a, b] = [door.x - door.w / 2, door.x + door.w / 2], hall: Shop = { kind: 'hotel', from: 0.4, width: 2.7, seed: 0.21 }; throat(p, 'sky#cfc7b2', '#8b867d', a, b, 2.92, -0.3, -0.85); glazed(p, hall, a + 0.28, b - 0.2, 0.05, 2.34, -0.85, 'sash#d3ccb4', 1, [0], 0.09); glazed(p, hall, a + 0.28, b - 0.2, 2.34, 2.9, -0.85, 'sash#d3ccb4', 2, [], 0.06, true); p.box('sash#cfc8b2', a, a + 0.28, 0, 2.92, -0.88, -0.82); p.box('sash#cfc8b2', b - 0.2, b, 0, 2.92, -0.88, -0.82);
  glazed(p, hall, over.x - 0.81, over.x + 0.81, 3.55, 5.02, -0.2, 'sash#5a5048', 2, [], 0.06, true); p.box('#23305a', door.x - 0.17, door.x + 0.17, 3.12, 3.34, 0.02, 0.04); figures(p, '#efede6', '5', door.x, 3.17, 0.12, 0.045); p.box('metal#8b8d8e', 0.42, 0.62, 1.1, 1.65, 0.02, 0.05);
}

/** number 47: at the left a front in a brown metal frame, at the right a wide slab of green marble with rusty veins over a show window and the way to the hotel */
export function ground47(p: Part): void {
  const L = 12.2, brown: Mat = 'metal#3f3228', marble: Mat = 'sky#676b60', vein: Mat = 'sky#a07c54', cream: Mat = '#d9cda4', left: Shop = { kind: 'shoes', from: 0, width: 4.8, seed: 0.44 }, right: Shop = { kind: 'cafe', from: 4.9, width: 5.2, seed: 0.71 };
  p.flat(brown, 0, 4.86, -0.5, 4.76, 0); for (const [x, w] of [[0.07, 0.14], [1.86, 0.1], [2.8, 0.1], [4.1, 0.12], [4.8, 0.12]]) p.box(brown, x - w / 2, x + w / 2, 0, 4.7, 0, 0.13); for (const y of [0.42, 2.98, 3.16, 4.66]) p.box(brown, 0, 4.86, y - 0.05, y + 0.05, 0, 0.12); p.box(brown, 0, 4.1, 2.93, 3.21, 0, 0.12);
  glazed(p, left, 0.14, 1.81, 0.47, 2.93, 0.03, brown); glazed(p, left, 1.91, 2.75, 0.47, 2.93, 0.03, brown); glazed(p, left, 2.85, 4.04, 0.04, 2.93, 0.02, brown, 1, [0]);
  p.box('#dcd8cd', 0.14, 4.04, 3.21, 4.61, 0, 0.08); written(p, '#2a2826', 'ecco', 2.1, 3.62, 0.74, 0.08, 0.03); p.flat('sky#c9a663', 4.16, 4.74, 0.1, 4.6, 0.02); for (const x of [4.35, 4.55]) p.box(brown, x - 0.015, x + 0.015, 0.1, 4.6, 0.02, 0.05);
  // marble in three slabs; the veins open like tents
  p.box(marble, 4.86, L, 2.94, 4.76, 0, 0.1); for (const x of [7.3, 9.75]) p.box('sky#4f534a', x - 0.006, x + 0.006, 2.94, 4.76, 0.1, 0.104);
  for (const x of [7.92, 9.42]) for (const s of [-1, 1]) { const pts: Pt2[] = [[0, 4.66], [0.16, 4.2], [0.3, 3.75], [0.5, 3.35], [0.62, 2.96]], w = [0.03, 0.07, 0.1, 0.17, 0.24]; for (let i = 0; i + 1 < pts.length; i++) { const at = (k: number, q: number): V3 => [x + s * (pts[k][0] + Math.sin(k * 2.7 + x) * 0.05) + q * w[k], pts[k][1], 0.104]; p.quad(i % 2 ? vein : 'sky#ad8d66', at(i + 1, -1), at(i + 1, 1), at(i, 1), at(i, -1)); } }
  p.detail(0.05, () => { let q = 0; for (const [x, y] of [[5.2, 4.5], [5.9, 3.3], [6.7, 4.6], [10.6, 4.5], [11.3, 3.4], [8.6, 3.2]] as Pt2[]) { let [u, v] = [x, y]; for (let i = 0; i < 6; i++) { const [a, b] = [u + 0.16 + Math.sin(q * 3.1) * 0.12, v + Math.cos(q++ * 2.3) * 0.17]; if (b > 3 && b < 4.7 && a < L - 0.05) p.quad('sky#8d8f7c', [u, v - 0.008, 0.103], [a, b - 0.008, 0.103], [a, b + 0.008, 0.103], [u, v + 0.008, 0.103]); [u, v] = [a, Math.min(4.65, Math.max(3.05, b))]; } } });
  p.box(cream, 4.86, L, 2.66, 2.94, 0, 0.16, true);
  // under it all stands back: a show window on a marble foot, the open passage beside it
  const z = -0.45; p.quad('#4b4741', [4.86, 2.66, -3.2], [L, 2.66, -3.2], [L, 2.66, 0], [4.86, 2.66, 0], 0.8); p.quad(brown, [4.86, -0.5, 0], [4.86, -0.5, z], [4.86, 2.66, z], [4.86, 2.66, 0]);
  p.box('sky#6d5344', 4.86, 9.72, -0.5, 0.36, -0.6, z + 0.06); p.box('metal#c9cbc9', 4.9, 9.72, 0.36, 0.44, z, z + 0.1); glazed(p, right, 4.9, 9.72, 0.44, 2.42, z, 'metal#c9cbc9', 3); p.flat('#2d2a27', 4.86, 9.72, 2.42, 2.66, z); p.box('#e6e3da', 4.94, 9.68, 2.02, 2.38, z + 0.05, z + 0.07); p.text('#2a2826', 'HIIICH', 7.3, 2.1, 0.2, z + 0.072, 0, 7);
  p.quad('#3a3733', [9.72, -0.1, z], [9.72, -0.1, -3.2], [9.72, 2.66, -3.2], [9.72, 2.66, z]); p.quad('#57524b', [L, -0.1, -3.2], [L, -0.1, 0], [L, 2.66, 0], [L, 2.66, -3.2]); p.quad('#6f6b64', [4.86, 0.02, 0], [L, 0.02, 0], [L, 0.02, -3.2], [4.86, 0.02, -3.2]); p.flat('#383531', 4.86, L, -0.1, 2.66, -3.2);
  glazed(p, { kind: 'hotel', from: 9.8, width: 2.3, seed: 0.3 }, 9.85, 11.7, 0.04, 2.35, -3.15, 'metal#4a453e', 2, [1]); for (const [x, d] of [[10.5, -0.9], [11.2, -2.0], [10.5, -2.6]]) p.lathe('lamp#ffe6bd', [[0, 2.64], [0.06, 2.64], [0.06, 2.66]], x, d, 6);
  p.box('#8f2530', 10.25, 11.35, 2.24, 2.66, 0.02, 0.07, true); p.text('#f0e9dc', 'OPERA SUITES', 10.8, 2.38, 0.11, 0.075, 0); p.text('#f0e9dc', 'HOTEL PENSION', 10.8, 2.55, 0.05, 0.075, 0); p.text('#f0e9dc', 'VIENNA', 10.8, 2.29, 0.045, 0.075, 0, 7.4);
  p.box('metal#b9bbb9', 11.72, 12.16, 0.55, 2.5, -0.3, 0.0, true); p.box('sky#3f4a54', 11.77, 12.11, 0.62, 2.43, 0.0, 0.01);
}

/** number 39 on the street: two shops behind glass over two storeys with a black band between, a banded pier, a door set back; a stone band runs round the corner over dark frames */
export function ground39(p: Part): void {
  const L = 21.64, wall: Mat = '#dfdedb', steel: Mat = 'metal#a8abab', black: Mat = 'metal#1f1f21', band: Mat = '#bcb9b3';
  p.flat(wall, 0, 0.3, -0.5, 4.6, 0); pierced(p, wall, 14.75, L, -0.5, 4.6, [{ x: 17.75, w: 2.4, lo: 0, hi: 3.1 }], 0.3); p.flat(wall, 0.3, 14.75, -0.5, 0.1, 0.02); p.courses(wall, 14.8, 16.5, 0.3, 3.1, 0, 0.06, 0.45, [], 0, 0.07);
  for (const [a, b, name, seed, n, doors] of [[0.3, 6.33, 'CALZEDONIA', 0.18, 4, [2]], [6.33, 14.75, 'FALCONERI', 0.83, 5, [3]]] as Array<[number, number, string, number, number, number[]]>) {
    const low: Shop = { kind: 'fashion', from: a, width: b - a, seed }, high: Shop = { ...low, seed: 1 - seed, floor: 4.15 };
    glazed(p, low, a, b, 0.1, 3.7, 0.12, steel, n, doors, 0.03); glazed(p, high, a, b, 4.2, 6.6, 0.12, steel, Math.round(n / 2), [], 0.03); p.box(black, a, b, 3.7, 4.2, 0, 0.16); p.box(steel, a, b, 6.6, 6.68, 0, 0.18); p.box('#77736d', a, b, -0.5, 0.1, 0, 0.15);
    for (const [x, s] of [[a, -1], [b, 1]]) p.quad(steel, [x, 0, s < 0 ? 0 : 0.12], [x, 0, s < 0 ? 0.12 : 0], [x, 6.6, s < 0 ? 0.12 : 0], [x, 6.6, s < 0 ? 0 : 0.12]);
    p.text('lamp#f1efe8', name, (a + b) / 2 - 0.4, 3.79, 0.32, 0.16, 0.04, 6.2);
  }
  // the door between pier and corner
  const corner: Shop = { kind: 'generic2', from: 16.5, width: 12, seed: 0.55 }; throat(p, black, '#77736d', 16.55, 18.95, 3.1, -0.3, -0.95); glazed(p, corner, 16.55, 18.95, 0.03, 3.1, -0.95, black, 2, [1], 0.07);
  corner39(p, 18.95, L, [18.95, L - 0.06], corner); p.box(band, 14.76, L + 0.1, 3.1, 4.45, 0, 0.12); p.box(wall, 14.76, L + 0.12, 4.45, 4.53, 0, 0.16);
}
/** dark frames with glass down to the pavement */
function corner39(p: Part, x0: number, x1: number, posts: number[], shop: Shop): void {
  const black: Mat = 'metal#1f1f21', n = posts.length - 1; p.box('#2a2a2b', x0, x1, -0.5, 0.12, 0, 0.09); for (let i = 0; i < n; i++) glazed(p, shop, posts[i], posts[i + 1], 0.12, 3.1, 0.04, black, 1, [], 0.08); p.box(black, x0, x1, 3.0, 3.1, 0, 0.1);
}
/** the same along Annagasse: glass under the band as far as the photographs show, then plain windows between flat courses */
export function groundSide39(p: Part): void {
  const L = 21.23, wall: Mat = '#dfdedb', dark: Mat = 'sash#4a4d4f', at = (i: number) => 1.6 + (i * (L - 3.2)) / 6, gaps = [3, 4, 5, 6].map((i): Gap => ({ x: at(i), w: 1.5, lo: i === 5 ? 0 : 0.75, hi: 3.2 })), corner: Shop = { kind: 'generic2', from: -5, width: 12, seed: 0.55 }, inner: Shop = { kind: 'bank', from: 8, width: 13, seed: 0.4 };
  pierced(p, wall, 7.4, L, -0.5, 4.6, gaps, 0.28); p.flat(wall, 0, 7.4, 3.1, 4.6, 0); plinth(p, '#b9b6af', 7.5, L, 0.6, 0.06, gaps); p.courses(wall, 7.5, L, 0.66, 4.4, 0, 0.05, 0.45, gaps, 0, 0.07);
  corner39(p, 0, 7.4, [0.06, 1.5, 4.45, 7.4], corner); p.box('#bcb9b3', -0.1, 7.5, 3.1, 4.45, 0, 0.12); p.box(wall, -0.12, 7.52, 4.45, 4.53, 0, 0.16);
  gaps.forEach((o, i) => { const [l, r] = [o.x - 0.75, o.x + 0.75]; if (i === 2) { p.flat('sash#5a5049', l, r, 0, 3.2, -0.28); for (const s of [-1, 1]) for (const [u, v] of [[0.12, 0.95], [1.05, 2.3]]) frame(p, 'sash#665b53', o.x + s * 0.37 - 0.31, o.x + s * 0.37 + 0.31, u, v, -0.28, 0.05, 0.04); glazed(p, inner, l, r, 2.45, 3.2, -0.26, 'sash#5a5049', 2, [], 0.06, true); } else glazed(p, inner, l, r, 0.75, 3.2, -0.26, dark, 2, [], 0.06, true); });
}

/** wall of number 30 up to the first cornice: fat rounded courses with deep joints on a smooth foot, a string of eggs over them */
function banded30(p: Part, x0: number, x1: number, gaps: Gap[], joints = gaps): void {
  const m: Mat = '#cfcbc1'; pierced(p, m, x0, x1, -0.5, 7.4, gaps, 0.34); plinth(p, '#c3bfb5', x0, x1, 0.95, 0.12, gaps); const wide = joints.map((o) => ({ ...o, w: o.w + 0.04, lo: o.lo < 0.5 ? 0 : o.lo, hi: o.hi + 0.02 }));
  p.courses(m, x0, x1, 1.0, 6.62, 0, 0.1, 0.47, wide, 0, 0.11); p.courses(m, x0, x1, 1.05, 6.67, 0.1, 0.03, 0.47, wide.map((o) => ({ ...o, w: o.w + 0.06 })), 0, 0.2);
  let x = x0; for (const o of [...gaps.filter((g) => g.hi > 6.5), { x: x1 + 1, w: 2, lo: 0, hi: 0 }]) { const e = Math.min(x1, o.x - o.w / 2); if (e - x > 0.1) { p.box(m, x, e, 6.72, 6.92, 0, 0.12); p.detail(0.09, () => { const n = Math.round((e - x) / 0.15); for (let i = 0; i < n; i++) p.ball(m, [x + ((i + 0.5) * (e - x)) / n, 6.82, 0.12], [0.055, 0.08, 0.05], 5); }); } x = o.x + o.w / 2; }
}
const PURPLE: Mat = 'sky#4a2a5c', INK30: Mat = 'metal#262b30';
/** what is written on the boards of the perfumery: a tall slanting M */
function em(p: Part, x: number, y: number, h: number, z: number): void { const w = h * 0.075, pts: Pt2[] = [[-0.4, 0], [-0.02, 1], [-0.05, 0.3], [0.32, 0.86], [0.27, 0.2], [0.42, 0.12]]; for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]].map(([u, v]): Pt2 => [x + u * h, y + v * h]), l = Math.hypot(b[0] - a[0], b[1] - a[1]), [nx, ny] = [((b[1] - a[1]) / l) * w, (-(b[0] - a[0]) / l) * w]; p.quad('#efeaf2', [a[0] + nx, a[1] + ny, z], [b[0] + nx, b[1] + ny, z], [b[0] - nx, b[1] - ny, z], [a[0] - nx, a[1] - ny, z]); } }
/** box of dark metal over both storeys, 0.38 m before the wall: glass, a purple board, glass, a row of louvres and a small board */
function box30(p: Part, x: number, w: number, door: number): void {
  const [l, r, z] = [x - w / 2, x + w / 2, 0.38], shop: Shop = { kind: 'beauty', from: l, width: w, seed: 0.27 + (x % 1) * 0.3 }, t = w / 3;
  p.box(INK30, l, r, -0.5, 6.95, 0, z - 0.03); p.box(INK30, l - 0.05, r + 0.05, 6.85, 7.0, 0, z + 0.08);
  glazed(p, shop, l, r, 0.25, 2.55, z, INK30, 3, [door], 0.09); p.box(INK30, l, r, 0, 0.25, 0, z + 0.05); glazed(p, { ...shop, seed: 1 - shop.seed, floor: 3.4 }, l, r, 3.5, 5.75, z, INK30, 3, [], 0.09);
  p.box(PURPLE, l + 0.06, r - 0.06, 2.66, 3.4, z - 0.05, z + 0.03); written(p, '#efeaf2', 'Marionnaud', x + 0.02, 2.88, Math.min(0.34, w * 0.1), z + 0.032, 0); for (const y of [2.6, 3.45, 5.8]) p.box(INK30, l, r, y - 0.05, y + 0.05, z - 0.05, z + 0.08);
  for (const i of [0, 2]) { p.flat('#1a1c1e', l + i * t, l + (i + 1) * t, 5.8, 6.85, z); p.detail(0.05, () => { for (let k = 0; k < 13; k++) p.box('metal#34393d', l + i * t + 0.07, l + (i + 1) * t - 0.07, 5.9 + k * 0.07, 5.93 + k * 0.07, z, z + 0.02); }); } p.flat(PURPLE, l + t, l + 2 * t, 5.85, 6.85, z + 0.01); em(p, x - 0.02, 6.05, 0.58, z + 0.02); for (let i = 0; i <= 3; i++) { const u = Math.min(r - 0.05, Math.max(l + 0.05, l + i * t)); for (const [a, b] of [[0, 2.62], [3.42, 6.9]]) p.box(INK30, u - 0.05, u + 0.05, a, b, z - 0.05, z + 0.08); }
}
/** post of cast iron on a square foot: a bulb with leaves, a slender shaft, a scroll that leans out under the box above */
function iron30(p: Part, x: number, z: number, y1: number): void {
  const m: Mat = 'iron#2b2d2f'; p.box(m, x - 0.16, x + 0.16, 0, 0.75, z - 0.16, z + 0.16, true); p.lathe(m, [[0.15, 0.75], [0.17, 0.85], [0.11, 0.95], [0.12, 1.25], [0.19, 1.5], [0.15, 1.72], [0.1, 1.8], [0.13, 1.88], [0.1, 1.95], [0.1, y1 - 1.5], [0.14, y1 - 1.45], [0.11, y1 - 1.38], [0.12, y1 - 0.2], [0.18, y1 - 0.08], [0.18, y1]], x, z, 9);
  p.detail(0.08, () => { for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; p.limb(m, [x + Math.cos(a) * 0.12, 1.0, z + Math.sin(a) * 0.12], [x + Math.cos(a) * 0.19, 1.48, z + Math.sin(a) * 0.19], 0.02, 0.035, 4); } });
}
const LEDGE30 = (p: Part, l: number, r: number, z: number, y0: number, y1: number, glass: Mat, d = 0.36): void => { p.box(INK30, l, r, y0, y1, z, z + d, true); p.flat(glass, l + 0.1, r - 0.1, y0 + 0.12, y1 - 0.12, z + d + 0.004); };
/** opening over two storeys with one iron post before the glass */
function twin30(p: Part, o: Gap, shop: Shop, sign: 'M' | 'plain'): void {
  const [l, r, z] = [o.x - o.w / 2, o.x + o.w / 2, -0.32]; glazed(p, shop, l, r, 0.32, 2.75, z, INK30, 2, [], 0.07); p.box(INK30, l, r, 0, 0.32, z - 0.02, z + 0.08); glazed(p, { ...shop, seed: 1 - shop.seed, floor: 3.4 }, l, r, 3.55, 5.75, z, INK30, 2, [], 0.07);
  for (const [a, b] of [[2.75, 3.55], [5.75, o.hi]]) { p.flat(sign === 'M' ? PURPLE : 'metal#30363a', l, r, a, b, z); for (const y of [a, b]) p.box(INK30, l, r, y - 0.04, y + 0.04, z, z + 0.08); if (sign === 'M') for (const s of [-1, 1]) em(p, o.x + s * o.w * 0.24, a + 0.16, 0.46, z + 0.01); } iron30(p, o.x, z + 0.24, o.hi);
}
/** Führichgasse: the box of the perfumery, then openings with iron posts, the arched house door in the fifth axis */
export function groundSide30(p: Part): void {
  const L = 22.47, gaps = [1.6, 4.65, 7.7, 10.75, 13.8, 16.85, 20.35].map((x, i): Gap => (i === 4 ? { x, w: 1.6, lo: 0, hi: 4.4, rise: 0.8 } : { x, w: i === 6 ? 3.0 : 2.25, lo: 0, hi: 6.62 }));
  banded30(p, 0, L, gaps, gaps.map((o) => (o.rise ? { ...o, w: o.w + 0.5, hi: 4.65 } : o)));
  gaps.forEach((o, i) => { if (i < 4) twin30(p, o, i === 1 ? { kind: 'tech', from: 3.4, width: 2.5, seed: 0.35 } : { kind: (['gift', 'tech', 'generic', 'home'] as const)[i], from: o.x - 1.2, width: 2.4, seed: 0.13 + i * 0.21 }, 'plain'); if (i === 5) twin30(p, o, { kind: 'beauty', from: 15.6, width: 2.5, seed: 0.66 }, 'M'); });
  p.text('lamp#efeee9', 'GARMIN', 4.06, 3.07, 0.17, -0.3, 0.03, 6.4); box30(p, 20.35, 3.0, 1);
  const o = gaps[4], m: Mat = '#d5d1c8', wood: Mat = 'sash#4a3a30'; hem(p, m, o, 0.02, 0.2, 0.12); bracket(p, m, o.x, 4.35, 4.95, 0.05, 0.24, 0.3); p.box(m, o.x - 1.0, o.x + 1.0, 4.95, 5.12, 0, 0.26); for (const s of [-1, 1]) p.box(m, o.x + s * 0.92 - 0.11, o.x + s * 0.92 + 0.11, 0.95, 3.6, 0, 0.12);
  p.flat(wood, o.x - 0.8, o.x + 0.8, 0, 3.6, -0.34); lunette(p, 'sky#39424a', o, 3.6, -0.32); p.box(wood, o.x - 0.8, o.x + 0.8, 3.5, 3.66, -0.34, -0.24); p.box(wood, o.x - 0.03, o.x + 0.03, 0, 4.4, -0.34, -0.25); for (const s of [-1, 1]) for (const [u, v] of [[0.15, 1.0], [1.15, 2.3], [2.45, 3.4]]) frame(p, wood, o.x + s * 0.4 - 0.33, o.x + s * 0.4 + 0.33, u, v, -0.34, 0.06, 0.05);
}
/** the cut corner with the name on a sheet of glass, read upwards */
export function groundCorner30(p: Part): void { const L = 1.04; banded30(p, 0, L, []); p.box('sky#b9b6bd', L / 2 - 0.4, L / 2 + 0.4, 2.0, 5.9, 0.2, 0.22, true); for (const x of [-0.33, 0.33]) for (const y of [2.15, 5.75]) p.limb('metal#b9bbbb', [L / 2 + x, y, 0.1], [L / 2 + x, y, 0.25], 0.03, 0.03, 6); upward(p, '#4b2a63', 'Marionnaud', L / 2 + 0.22, 3.95, 0.5, 0.225); }
/** the stretch that stands forward on Kärntner Straße */
export function groundBay30(p: Part): void { const o: Gap = { x: 3.2, w: 3.3, lo: 0, hi: 6.62 }; banded30(p, 0, 5.82, [o]); box30(p, o.x, o.w, 1); }
export function groundStep30(p: Part): void { banded30(p, 0, 1.21, []); }
/** the front behind it: three bays of old iron under boxes of dark glass, a plain pier, the souvenir shop behind glass over two storeys */
export function ground30(p: Part): void {
  const L = 17.21, pale: Mat = '#c6c2b8', iron: Gap = { x: 4.95, w: 8.8, lo: 0, hi: 6.75 }, shop: Shop = { kind: 'gift', from: 0.55, width: 8.8, seed: 0.58 }, gifts: Shop = { kind: 'gift', from: 12, width: 4.9, seed: 0.09 }, glass: Gap = { x: 14.45, w: 4.9, lo: 0, hi: 6.9 };
  pierced(p, pale, 0, L, -0.5, 7.4, [iron, glass], 0.6); plinth(p, '#b5b1a7', 9.35, 12, 0.35, 0.05, []); const [l, r, z] = [0.55, 9.35, -0.58];
  p.flat('#2a2c2d', l, r, 0, 6.75, z - 0.02); for (let i = 0; i < 3; i++) { const a = l + (i * 8.8) / 3 + 0.1, b = a + 8.8 / 3 - 0.2; glazed(p, shop, a, b, i === 1 ? 0.04 : 0.45, 2.95, z, INK30, 2, i === 1 ? [0, 1] : [], 0.07); glazed(p, { ...shop, seed: 0.81, floor: 3.4 }, a, b, 3.9, 5.85, z, INK30, 2, [], 0.07); }
  // posts, scrolls, the two boxes; the upper one is parted in three and carries the name
  for (let i = 0; i <= 3; i++) { const x = l + 0.2 + (i * 8.4) / 3; iron30(p, x, -0.28, 5.95); bracket(p, 'iron#2b2d2f', x, 5.05, 5.95, -0.16, 0.42, 0.2); }
  LEDGE30(p, 0.4, 11.55, 0.0, 3.0, 3.85, 'sky#34504a'); p.box(INK30, 9.5, 9.62, 3.0, 3.85, 0, 0.42); for (const [a, b] of [[0.4, 3.2], [3.2, 9.2], [9.2, 11.55]]) LEDGE30(p, a, b, 0.0, 5.95, 6.85, a > 3 && b < 10 ? 'sky#3f5a50' : 'sky#4a625c', 0.38); for (const x of [0.4, 3.2, 9.2, 11.55]) p.box(INK30, x - 0.06, x + 0.06, 5.93, 6.9, 0, 0.44);
  p.text('#eef0ea', 'CANNABIS WORLD', 6.2, 6.15, 0.46, 0.39, 0.03, 6.3);
  // the souvenir shop: no wall, thin steel, the red board behind the upper glass, goods hung out below it
  const steel: Mat = 'metal#8d8f8f', [u, v] = [12, 16.9]; glazed(p, { ...gifts, seed: 0.74, floor: 3 }, u, v, 2.95, 6.9, -0.08, steel, 3, [], 0.04); glazed(p, gifts, u, v, 0.05, 2.8, -0.45, steel, 4, [1, 2], 0.05); p.box(steel, u, v, 2.8, 2.95, -0.5, -0.02); p.quad('#d9d5ca', [u, 2.8, -0.45], [v, 2.8, -0.45], [v, 2.8, 0], [u, 2.8, 0]); p.quad('#77736d', [u, 0.03, 0], [v, 0.03, 0], [v, 0.03, -0.45], [u, 0.03, -0.45]);
  const red: Mat = '#c23a2b'; p.box(red, u + 0.1, v - 0.1, 5.75, 6.8, -0.06, -0.02); p.text('#f3eee2', 'GIFTS', 14.45, 6.22, 0.44, -0.012, 0, 6.6, true); p.text('#f3eee2', '& SOUVENIRS', 14.45, 5.9, 0.2, -0.012, 0, 6.6, true); for (const x of [12.75, 16.15]) p.arc('#ece6d8', x, 6.28, 0, 0.42, -0.03, -0.015, 0, Math.PI * 2, 20);
}
/** tuft of yellow alyssum that has seeded itself on the balcony of number 5 */
export function alyssum5(p: Part): void {
  p.detail(0.08, () => { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.03 + (i % 7) * 0.03, x = 7.95 + Math.cos(a) * r * 1.5, z = 1.02 + Math.sin(a) * r * 0.6, y = 10.62 + 0.14 + ((i * 7) % 5) * 0.05; p.limb('#5c6b3c', [7.95 + Math.cos(a) * 0.03, 10.6, 1.02], [x, y, z], 0.008, 0.012, 3); p.ball(i % 4 ? '#d8b92a' : '#66753f', [x, y + 0.02, z], [0.045, 0.03, 0.04], 4); } });
}

/** number 35 along Johannesgasse: seven doors under arches with stone frames, the gate of the embassy, five more arches, glass round the corner */
export function groundSide35(p: Part): void {
  const L = 51.61, wall: Mat = '#d0ccc2', stone: Mat = '#8f8070', white: Mat = 'sash#dfdcd2', x = (i: number) => 3.2 + i * 3.0141, end = 40.75, gate = x(7);
  const arches = [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12].map((i): Gap => ({ x: x(i), w: 1.14, lo: 0.02, hi: 3.62, rise: 0.57 })), port: Gap = { x: gate, w: 2.86, lo: 0, hi: 4.62, rise: 1.43 };
  const inn: Shop = { kind: 'restaurant', from: 1, width: 21, seed: 0.33 }, soap: Shop = { kind: 'beauty', from: 25.5, width: 26, seed: 0.61 };
  pierced(p, wall, 0, end, -0.5, 5.5, [...arches, port], 0.3); plinth(p, stone, 0, end, 0.78, 0.05, [...arches, { ...port, w: 4.2 }]);
  arches.forEach((o, i) => {
    hem(p, stone, o, 0.0, 0.26, 0.07); for (const s of [-1, 1]) { const u = o.x + s * (o.w / 2 + 0.13); p.box(stone, u - 0.13, u + 0.13, 0, 2.92, 0, 0.07); p.box(stone, u - 0.18, u + 0.18, 2.92, 3.08, 0, 0.13); }
    const [l, r, z] = [o.x - 0.57, o.x + 0.57, -0.24]; if (i > 6) { glazed(p, soap, l, r, 0.3, 3.62, z, 'metal#5b5a55', 1, [], 0.05); p.box(stone, l, r, 0, 0.3, z - 0.1, z + 0.12); return; }
    // white leaves of a glazed door, four panes high, under a fan
    glazed(p, inn, l, r, 0.05, 3.62, z, white, 2, [], 0.09, true); p.box(white, l, r, 0.05, 0.5, z, z + 0.05); p.box(white, l, r, 2.92, 3.05, z, z + 0.07); p.detail(0.05, () => { for (const y of [1.1, 1.72, 2.34]) p.box(white, l, r, y - 0.02, y + 0.02, z, z + 0.05); for (const a of [0.6, 1.57, 2.54]) p.limb(white, [o.x, 3.05, z + 0.02], [o.x + Math.cos(a) * 0.55, 3.05 + Math.sin(a) * 0.55, z + 0.02], 0.022, 0.022, 4); });
  });
  p.detail(0.09, () => { for (const i of [0, 1, 2, 3, 4, 5, 8, 9, 10, 11]) { const u = x(i) + 1.507; p.box('#8c8980', u - 0.07, u + 0.07, 4.35, 4.55, 0, 0.16, true); p.box('lamp#ffe3b4', u - 0.05, u + 0.05, 4.34, 4.35, 0.03, 0.13, true); } });
  p.box('#2b2928', x(5) + 1.1, x(5) + 1.85, 1.0, 2.1, 0, 0.05); p.box('#d8d3c6', x(5) + 1.2, x(5) + 1.75, 1.25, 1.8, 0.05, 0.055);
  // the gate: a ring of wedges on posts of blocks, consoles under a ledge with sunk panels
  const pale: Mat = '#d8d4ca', green: Mat = 'sash#5d6354', r0 = 1.43, y0 = 3.19;
  for (let k = 0; k < 15; k++) { const [a, b] = [(k * Math.PI) / 15 + 0.022, ((k + 1) * Math.PI) / 15 - 0.022], at = (t: number, r: number): Pt2 => [gate - Math.cos(t) * r, y0 + Math.sin(t) * r]; p.prism(pale, [at(b, r0), at(a, r0), at(a, r0 + 0.52), at(b, r0 + 0.52)].reverse(), 0, 0.14); }
  for (const s of [-1, 1]) {
    const u = gate + s * 1.7; p.box(stone, u - 0.3, u + 0.3, 0, 0.8, 0, 0.16); for (let k = 0; k < 6; k++) p.box(pale, u - 0.26, u + 0.26, 0.84 + k * 0.36, 1.13 + k * 0.36, 0, 0.13); p.box(pale, u - 0.3, u + 0.3, 2.98, 3.08, 0, 0.2); p.box(pale, u - 0.35, u + 0.35, 3.08, 3.19, 0, 0.26);
    const v = gate + s * 2.28; p.box(pale, v - 0.14, v + 0.14, 3.3, 4.55, 0, 0.06); bracket(p, pale, v, 4.45, 5.1, 0, 0.5, 0.26);
  }
  ledge(p, pale, gate - 2.55, gate + 2.55, 0, [[0, 5.02], [0.5, 5.08], [0.56, 5.18], [0.62, 5.32], [0, 5.36]]);
  const [l, r, z] = [gate - r0, gate + r0, -0.3]; p.flat(green, l, r, 0, y0, z); p.box(green, l, r, 3.02, 3.24, z, z + 0.12); p.box(green, gate - 0.05, gate + 0.05, 0, 4.6, z, z + 0.09);
  shopPane(p, { kind: 'hotel', from: l - 1, width: 5, seed: 0.12, floor: 0 }, l, r, 3.24, 4.62, z + 0.01, green, [l, r], false, true); for (const s of [-1, 1]) for (const [u, v] of [[0.2, 1.0], [1.15, 1.95], [2.1, 2.88]]) frame(p, green, gate + s * 0.72 - 0.58, gate + s * 0.72 + 0.58, u, v, z, 0.1, 0.05);
  p.box('#23305a', gate - 0.2, gate + 0.2, 4.08, 4.42, -0.05, -0.02, true); figures(p, '#f1eee4', '2', gate, 4.18, 0.17, -0.016); p.box('#23262f', gate - 0.21, gate + 0.21, 4.42, 4.5, -0.08, 0.06, true);
  p.add(((): Part => { const g = new Part(); g.arc('#e9e6dc', 0, 0, 0, 0.27, 0, 0.03, 0, Math.PI * 2, 20); g.arc('#b83028', 0, -0.03, 0, 0.11, 0.03, 0.034, 0, Math.PI * 2, 14); g.box('#efece4', -0.02, 0.02, -0.12, 0.06, 0.034, 0.037); g.box('#efece4', -0.09, 0.09, -0.05, -0.01, 0.034, 0.037); g.box('#2c2a2b', -0.12, 0.12, 0.1, 0.15, 0.03, 0.034); return g; })(), gate, 3.55, z + 0.1);
  // glass before the old wall, round the corner
  corner35(p, end, L + 0.4, soap, 4); for (const s of [0]) p.quad('metal#6d706f', [end, -0.5, s], [end, -0.5, 0.4], [end, 4.85, 0.4], [end, 4.85, s]); p.flat(wall, end, L, 4.8, 5.5, 0);
}
/** big sheets of glass under a black band and a ledge of steel, 0.4 m before the wall */
function corner35(p: Part, x0: number, x1: number, shop: Shop, n: number, doors: number[] = []): void {
  const z = 0.4, steel: Mat = 'metal#6d706f'; p.box('#3a3a3b', x0, x1, -0.5, 0.14, 0, z + 0.02); glazed(p, shop, x0, x1, 0.14, 3.55, z, steel, n, doors, 0.03); glazed(p, shop, x0, x1, 3.6, 4.5, z, steel, n, [], 0.03, true); p.box('metal#8f9492', x0, x1, 3.52, 3.63, z, z + 0.05); p.box('#1c1c1d', x0, x1, 4.5, 4.85, 0, z + 0.02); p.box(steel, x0, x1 + 0.05, 4.85, 4.98, 0, z + 0.14, true);
  p.detail(0.06, () => { const w = (x1 - x0) / n; for (let i = 1; i < n; i++) for (const y of [0.9, 2.9, 4.1]) p.box('metal#c4c7c6', x0 + i * w - 0.09, x0 + i * w + 0.09, y, y + 0.05, z, z + 0.05); });
}
/** the same house on Kärntner Straße: glass of the corner shop, the confectioner under a cream board, the café under a glass roof */
export function ground35(p: Part): void {
  const L = 21.67, soap: Shop = { kind: 'beauty', from: -1, width: 10, seed: 0.61 }, sweets: Shop = { kind: 'chocolate', from: 8.4, width: 7.8, seed: 0.47 }, cafe: Shop = { kind: 'cafe', from: 16.3, width: 5.1, seed: 0.22 }, cream: Mat = 'sky#dcc89c', red: Mat = 'sky#a32638', steel: Mat = 'metal#6d706f';
  p.flat('#d9d7d0', 0, L, 4.6, 5.5, 0); corner35(p, -0.4, 8.35, soap, 5, [2]);
  // confectioner
  const z = 0.32; p.box(cream, 8.35, 16.2, 3.25, 4.85, 0, z); p.box(steel, 8.35, 16.25, 4.85, 4.98, 0, 0.54, true); p.box(cream, 8.35, 8.85, -0.5, 3.25, 0, z); p.box(red, 8.36, 8.84, 0.1, 0.75, z, z + 0.01); p.box(cream, 15.95, 16.2, -0.5, 3.25, 0, z); p.box('#cfc6ae', 8.85, 15.95, -0.5, 0.12, 0, z - 0.05);
  glazed(p, sweets, 8.85, 12.6, 0.12, 3.25, z - 0.1, steel, 3, [], 0.03); glazed(p, sweets, 12.6, 14.3, 0.12, 3.25, z - 0.1, steel, 2, [0, 1], 0.03); glazed(p, sweets, 14.3, 15.95, 0.12, 3.25, z - 0.1, steel, 1, [], 0.03);
  // red board with a white wave, pictures of sweets, the name
  const wave = (m: Mat, a: number, b: number, k: number): void => { for (let i = 0; i < 14; i++) { const at = (j: number, q: number): V3 => { const u = j / 14; return [8.87 + u * 3.7, 2.72 + q - Math.max(0, u - 0.55) ** 2 * 1.6 + Math.sin(u * 5.2) * 0.05, z - 0.09 + k]; }; p.quad(m, at(i, a), at(i + 1, a), at(i + 1, b), at(i, b)); } };
  p.flat(red, 8.87, 12.57, 2.83, 3.24, z - 0.088); wave('sky#c9302c', -0.14, 0.12, 0.004); wave('sky#ece8df', -0.05, 0.04, 0.007); p.text('#f1ece2', 'MADE IN VIENNA SINCE', 10.4, 2.96, 0.15, z - 0.08, 0, 7); figures(p, '#f1ece2', '1953', 11.95, 2.96, 0.15, z - 0.08);
  for (const [u, v, r, m, e] of [[9.72, 4.02, 0.37, '#c0912f', '#a8322c'], [10.35, 4.36, 0.25, '#b98f3e', '#ab2f35'], [10.8, 4.2, 0.28, '#c19a45', '#d9c39d'], [11.3, 3.82, 0.3, '#5f3422', '#8b5433']] as Array<[number, number, number, Mat, Mat]>) { p.arc(m, u, v, 0, r, z, z + 0.012, 0, Math.PI * 2, 18); p.arc(e, u, v, 0, r * 0.78, z, z + 0.018, 0, Math.PI * 2, 16); p.arc(m, u, v - r * 0.1, 0, r * 0.36, z, z + 0.022, 0, Math.PI * 2, 10); }
  p.box('#57301f', 10.28, 10.72, 3.45, 3.85, z, z + 0.02); p.arc('#57301f', 10.5, 3.85, 0, 0.22, z, z + 0.02, 0, Math.PI, 10); p.box('#e9ddc4', 10.34, 10.66, 3.62, 3.84, z + 0.02, z + 0.024);
  p.box('sky#c39b45', 13.7, 15.1, 3.46, 4.7, z, z + 0.03); p.box(red, 13.74, 15.06, 3.5, 4.66, z + 0.03, z + 0.05); p.text('#f3eee2', 'HEINDL', 14.4, 3.98, 0.25, z + 0.05, 0.01, 7); p.text('#d9b458', 'CONFISERIE', 14.4, 4.36, 0.12, z + 0.052, 0); p.text('#d9b458', 'WIEN', 14.4, 3.68, 0.13, z + 0.052, 0);
  // café: dark painted wood, a board with gilt letters under a bar of light, glass roof on rods
  const ink: Mat = 'sash#272a2c', q = 0.22; p.box(ink, 16.2, 21.45, 3.6, 4.6, 0, q); p.box(ink, 16.2, 21.5, 4.5, 4.66, 0, q + 0.12, true); p.box('lamp#ffdf9a', 16.4, 21.3, 4.42, 4.45, q, q + 0.03); written(p, GOLD, 'VITAVIEN', 18.85, 3.98, 0.32, q, 0.02); p.text(GOLD, 'EIS · WAFFEL · CROISSANT', 18.85, 3.76, 0.1, q + 0.005, 0, 6.6);
  glazed(p, cafe, 16.3, 21.35, 0.12, 3.6, 0.08, ink, 5, [2], 0.1); for (let i = 0; i <= 5; i++) { const u = 16.3 + i * 1.01; p.box(ink, u - 0.08, u + 0.08, -0.5, 3.6, 0, q); if (i < 5 && i !== 2) { p.box(ink, u + 0.08, u + 0.93, 0, 1.0, 0, 0.16); frame(p, ink, u + 0.18, u + 0.83, 0.25, 0.9, 0.16, 0.05, 0.03); } } p.flat('#d0ccc2', 21.43, L, -0.5, 4.6, 0);
  p.box('#4a4b4b', 16.2, 21.45, -0.5, 0.12, 0, 0.18);
  p.quad('sky#a9c4c0', [16.0, 4.72, 0.1], [16.0, 4.6, 1.5], [21.6, 4.6, 1.5], [21.6, 4.72, 0.1]); p.quad('sky#bcd2ce', [16.0, 4.58, 1.5], [16.0, 4.7, 0.1], [21.6, 4.7, 0.1], [21.6, 4.58, 1.5]); p.box('sky#bfd4d0', 16.0, 21.6, 4.58, 4.605, 1.49, 1.51, true); for (let i = 0; i < 5; i++) { const u = 16.4 + i * 1.2; p.limb('metal#a4a8a7', [u, 4.64, 1.3], [u, 5.95, 0.4], 0.014, 0.014, 4); p.limb('metal#8f9392', [u, 4.68, 0.1], [u, 4.57, 1.48], 0.016, 0.016, 4); }
  for (const u of [16.35, 21.5]) disc(p, u, 3.75, 0.2, 0.27, 'metal#d0a53e', (g) => { for (let k = 0; k < 5; k++) { const a = Math.PI * (0.18 + k * 0.16); g.ball('metal#efd078', [Math.cos(a) * 0.09, Math.sin(a) * 0.09 - 0.05, 0.005], [0.035, 0.06, 0.008], 5); } });
}
