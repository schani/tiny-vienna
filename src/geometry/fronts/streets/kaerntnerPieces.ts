import type { Pt2 } from '../../../types';
import { bend, pilaster, statue } from '../../heroes/eastKit';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { frame, scrollwork } from '../../heroes/palaceKit';
import { shield } from '../../landmarks/arkaden/house';
import { archivolt, tendril } from '../../landmarks/arkaden/kit';
import { along, bracket, stamp } from '../../landmarks/palais-ephrussi/kit';
import { GOLD, type Place } from '../plan';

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
    p.column(m, x, 0.28, 16.06, 18.86, 0.17, 14, 0.2);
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
    for (let k = 0; k < 150; k++) {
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
  bend(p, f, chord / 2, sag - r, r, 0, 0.6);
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
    for (let k = 1; k < n; k++) p.column(m, x + (k - n / 2) * v, 0.06, 20.95, 22.32, 0.09, 8, 0.16);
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
  bend(p, f, cx, cz, r, 0, 0.34);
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
  p.balustrade(m, a + 0.2, b - 0.2, 10.9, 0.86, 0.9, 0.24, 0.17);
  for (const s of [-1, 1]) { const u = c + s * 1.34; p.box(m, u - 0.14, u + 0.14, 10.9, 11.76, 0.78, 1.04); p.on(s > 0 ? [b - 0.1, 0.8] : [a + 0.1, 0], s > 0 ? [b - 0.1, 0] : [a + 0.1, 0.8], (q, l) => q.balustrade(m, 0, l, 10.9, 0.86, 0, 0.24, 0.17)); }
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
  for (let i = 1; i + 1 < rim.length - 1; i++) p.on(rim[i], rim[i + 1], (q, l) => q.balustrade(m, 0, l, 13.34, 0.86, -0.16, 0.22, 0.17));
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
  p.text('metal#33312f', 'TARDI S', c, 8.6, 0.75, 0.03, 0.12, 6.6, true); p.box('metal#33312f', c + 0.93, c + 1.01, 9.12, 9.35, 0.03, 0.15);
}

/** number 39 to Kärntner Straße: bay under a loggia under a gable, balcony on heavy consoles, slate between obelisks */
export function house39(p: Part, { m }: Place): void {
  const L = 21.6, c = 10.8, wall: Mat = '#dfdedb', sash: Mat = 'sash#dedbd2', at = [1.7, 4.4, 7.4, 14.2, 17.2, 19.9];
  // long balcony over the shops
  p.run([[c - 5.0, 0], [c - 5.0, 1.0], [c + 5.0, 1.0], [c + 5.0, 0]], [[-1, 8.2], [-0.12, 8.24], [0, 8.34], [0.08, 8.44], [0.08, 8.6], [-1.02, 8.62]], m);
  for (const s of [-1, 1]) for (const u of [1.3, 4.3]) { bracket(p, m, c + s * u, 7.05, 8.24, 0, 0.95, 0.46); p.box(m, c + s * u - 0.26, c + s * u + 0.26, 8.12, 8.26, 0, 0.98); }
  const posts = [c - 4.85, c - 1.65, c + 1.65, c + 4.85];
  posts.forEach((x, i) => { p.box(m, x - 0.15, x + 0.15, 8.6, 9.5, 0.7, 1.0); if (i) p.balustrade(m, posts[i - 1] + 0.15, x - 0.15, 8.6, 0.88, 0.85, 0.24, 0.17); });
  for (const x of [posts[0], posts[3]]) p.box(m, x - 0.13, x + 0.13, 8.6, 9.42, 0, 0.75);
  // bay over two storeys on a balcony of its own
  p.run([[c - 2.1, 0], [c - 1.5, 1.05], [c + 1.5, 1.05], [c + 2.1, 0]], [[-1.05, 11.9], [-0.7, 12.1], [-0.25, 12.5], [0, 12.75], [0.1, 12.85], [0.1, 13.0], [-1.1, 13.02]], m);
  for (const s of [-1, 1]) { p.box(m, c + s * 1.5 - 0.15, c + s * 1.5 + 0.15, 13.0, 13.8, 0.75, 1.05); p.ball(m, [c + s * 1.5, 14.0, 0.9], 0.2, 12); bracket(p, m, c + s * 1.35, 11.2, 12.3, 0, 0.75, 0.36); }
  const foot = oriel(p, m, wall, sash, c, [3.5, 1.9, 0.85], 13.0, 21.3, [[14.2, 16.4], [18.1, 20.0]], [1.15, 0.62]);
  for (const [a, b, d] of [[16.75, 17.25, 0.24], [17.35, 17.75, 0.12], [21.0, 21.75, 0.42]]) p.run(foot, [[0, a], [d * 0.35, a + 0.06], [d * 0.45, a + (b - a) * 0.5], [d, a + (b - a) * 0.66], [d, b], [-0.9, b + 0.04]], m);
  // loggia with two columns, over it a balcony of iron
  const inner = foot.map(([x, z]): Pt2 => [x, z]);
  p.box('#8f8d88', c - 1.6, c + 1.6, 21.75, 24.7, 0, 0.02); p.pane({ x: c, w: 1.0, lo: 22.0, hi: 24.0, arch: true }, 0.03, sash, 2, 0, 0.05, PANE);
  for (const x of [c - 0.85, c + 0.85]) p.column(m, x, 0.62, 21.75, 24.7, 0.17, 14, 0.36);
  p.run(inner, [[-0.85, 24.7], [0, 24.72], [0.02, 25.0], [0.1, 25.05], [0.1, 25.5], [0.3, 25.72], [0.3, 25.95], [-0.9, 26.0]], m);
  p.railing(IRON, c - 0.85, c + 0.85, 25.98, 0.9, 0.95, 0.14, 0.022);
  for (const s of [-1, 1]) p.box(m, c + s * 1.0 - 0.16, c + s * 1.0 + 0.16, 25.98, 26.95, 0.3, 0.95);
  const q = new Part();
  // gable: storey with three arches, over it a narrow one under a flat arch with a jar on top
  q.wall(wall, c - 3.6, c + 3.6, 26.2, 29.3, [c - 2.5, c, c + 2.5].map((x) => ({ x, w: 0.95, lo: 26.6, hi: 28.5, arch: true })), 0.03, 0.25);
  for (const x of [c - 2.5, c, c + 2.5]) { q.pane({ x, w: 0.95, lo: 26.6, hi: 28.5, arch: true }, -0.18, sash, 2, 0, 0.05, PANE); archivolt(q, m, x, 28.025, [[0.475, 0.58, 0.08]]); }
  for (const s of [-1, 1]) { q.quad(wall, [c + s * 3.6, 26.2, s > 0 ? 0.03 : -1.2], [c + s * 3.6, 26.2, s > 0 ? -1.2 : 0.03], [c + s * 3.6, 29.3, s > 0 ? -1.2 : 0.03], [c + s * 3.6, 29.3, s > 0 ? 0.03 : -1.2]); q.column(m, c + s * 0.85, 0.42, 26.95, 29.0, 0.13, 12, 0.28); q.box(m, c + s * 3.4 - 0.2, c + s * 3.4 + 0.2, 26.2, 28.9, 0, 0.12); }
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
    for (let i = 0; i <= n; i++) { const x = Math.min(b - 0.18, Math.max(a + 0.18, a + i * s)); p.box(m, x - 0.18, x + 0.18, 26.25, 27.1, 0.12, 0.46); if (i < n) p.balustrade(m, a + i * s + 0.18, a + (i + 1) * s - 0.18, 26.25, 0.85, 0.29, 0.3, 0.17); }
  }
  for (const x of obelisks) { p.box(m, x - 0.24, x + 0.24, 27.1, 27.45, 0.05, 0.53, true); for (const s of [-1, 1]) p.arc(m, x + s * 0.2, 27.55, 0.03, 0.13, 0.1, 0.5, 0, Math.PI * 2, 9); const [y0, y1] = [27.45, 29.0], z = 0.29; const at = (k: number, y: number, r: number): [number, number, number] => [x + [-r, r, r, -r][k % 4], y, z + [r, r, -r, -r][k % 4]]; for (let k = 0; k < 4; k++) p.quad(m, at(k, y0, 0.18), at(k + 1, y0, 0.18), at(k + 1, y1, 0.05), at(k, y1, 0.05)); }
  slope(p, 0, L, 26.3, 0.1, 31.0, 0.05);
  for (const [x, w] of panes) { p.box('metal#343a3d', x - w / 2 - 0.12, x + w / 2 + 0.12, 26.6, 30.2, 0, 0.2, true); for (let k = 0; k < 3; k++) for (const [a, b] of [[26.75, 28.6], [28.68, 30.05]]) p.flat('glass#2c353b', x - w / 2 + (k * w) / 3 + 0.05, x - w / 2 + ((k + 1) * w) / 3 - 0.05, a, b, 0.21); }
  p.run([[0, 0], [L, 0]], [[0.05, 30.7], [0.3, 30.8], [0.34, 31.05], [0.1, 31.15], [-0.6, 31.2]], 'metal#56605f');
  p.detail(0.08, () => { const n = Math.round(L / 0.55); p.box(IRON, 0, L, 31.42, 31.45, 0.08, 0.11); for (let i = 0; i <= n; i++) { const x = (i * L) / n; p.limb(IRON, [x, 31.1, 0.1], [x, i % 3 ? 31.5 : 31.85, 0.1], 0.02, 0.012, 4); if (i < n) p.arc(IRON, x + L / n / 2, 31.3, 0.1, 0.125, 0.09, 0.11, 0, Math.PI * 2, 10); } });
}
/** number 39 to Annagasse */
export function side39(p: Part, { m }: Place): void {
  const L = 21.2, wall: Mat = '#dfdedb', c = 4.4;
  // balcony on consoles, a smaller one over it
  for (const [y, a, b, d] of [[8.6, 0.7, 8.3, 1.0], [13.0, 3.0, 5.8, 0.85]]) {
    p.run([[a, 0], [a, d], [b, d], [b, 0]], [[-d, y - 0.4], [-0.1, y - 0.36], [0, y - 0.26], [0.08, y - 0.16], [0.08, y], [-d, y + 0.02]], m);
    for (const x of b - a > 4 ? [a + 0.6, (a + b) / 2, b - 0.6] : [a + 0.4, b - 0.4]) bracket(p, m, x, y - (b - a > 4 ? 1.5 : 1.1), y - 0.36, 0, d * 0.9, 0.42);
    const n = b - a > 4 ? 3 : 1;
    for (let i = 0; i <= n; i++) { const x = a + 0.15 + (i * (b - a - 0.3)) / n; p.box(m, x - 0.15, x + 0.15, y, y + 0.88, i % n ? d - 0.3 : 0, d); if (i) p.balustrade(m, a + 0.3 + ((i - 1) * (b - a - 0.3)) / n, x - 0.15, y, 0.86, d - 0.15, 0.24, 0.17); }
  }
  const q = new Part();
  curved(q, m, wall, [[c + 1.9, 26.3], [c + 1.5, 27.1], [c + 1.15, 27.4], [c + 1.1, 29.0], ...bow(c, 29.0, 1.0, 8, 172, 12, 0.85), [c - 1.1, 29.0], [c - 1.15, 27.4], [c - 1.5, 27.1], [c - 1.9, 26.3]], -0.45, 0.03);
  q.pane({ x: c, w: 0.9, lo: 27.0, hi: 28.7, arch: true }, 0.05, 'sash#dedbd2', 2, 0, 0.05, PANE); archivolt(q, m, c, 28.25, [[0.45, 0.56, 0.1]]); crown(q, m, c - 1.15, c + 1.15, 28.9, 29.1, 0.05, 0.14);
  p.add(q, 0, 0, 0.14);
  for (let i = 0; i < 7; i++) mask(p, m, 1.6 + i * 3, 12.42, 0.06, 0.5, true);
  roof39(p, m, 6.6, [], [0.3], [2.4, 6.4]);
  for (let i = 0; i < 6; i++) { const [a, b] = [6.6 + (i * 14.6) / 6, 6.6 + ((i + 1) * 14.6) / 6]; p.box(m, a - 0.18, a + 0.18, 26.25, 27.1, 0.12, 0.46); p.balustrade(m, a + 0.18, b - 0.18, 26.25, 0.85, 0.29, 0.3, 0.17); }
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
          for (let t = 0; t < 8; t++) { const e = (t * Math.PI) / 4; q.arc(iron, c + Math.cos(e) * 0.2, 4.65 + Math.sin(e) * 0.2, 0.075, 0.092, z0, z1, 0, Math.PI * 2, 9); }
          rosette(q, gilt, c, 4.65, z1, 0.07);
        } else for (const s of [-1, 1]) {
          q.arc(iron, c + s * 0.13, 4.86, 0.1, 0.12, z0, z1, 0, Math.PI, 8); q.arc(iron, c + s * 0.13, 4.42, 0.1, 0.12, z0, z1, Math.PI, Math.PI * 2, 8);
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
  at.forEach((x, i) => { p.box(m, x - 0.13, x + 0.13, y, y + h, d - 0.26, d); if (i) p.balustrade(m, at[i - 1] + 0.13, x - 0.13, y, h - 0.03, d - 0.13, 0.25, 0.17); });
  for (const [a, b] of [[[x0 + 0.13, 0] as Pt2, [x0 + 0.13, d - 0.24] as Pt2], [[x1 - 0.13, d - 0.24] as Pt2, [x1 - 0.13, 0] as Pt2]]) p.on(a, b, (q, l) => q.balustrade(m, 0, l, y, h - 0.03, 0, 0.25, 0.17));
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
    p.balustrade(m, posts[i - 1] + 0.2, x - 0.2, y + 0.12, 0.95, 0.4, 0.27, 0.18);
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
  for (let i = 1; i + 2 < rim.length; i++) p.on(rim[i], rim[i + 1], (q, l) => { q.balustrade(m, 0, l, 12.94, 0.88, -0.14, 0.22, 0.17); });
  for (const x of [c - 2.4 + 0.13, c - 1.35, c + 1.35, c + 2.4 - 0.13]) p.box(m, x - 0.13, x + 0.13, 12.94, 13.84, 0, 0.42);
  mask(p, m, c, 12.0, 0.3, 0.66, true);
  for (const x of [c - 2.15, c - 0.9, c + 0.9, c + 2.15]) { p.column(m, x, 0.12, 13.4, 16.0, 0.14, 10, 0.26); p.box(m, x - 0.2, x + 0.2, 16.0, 16.85, 0, 0.28); p.detail(0.1, () => shield(p, m, x, 16.45, 0.28, 0.26, 0.4)); }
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
  for (const x of [X[0], X[2]]) { crown(p, m, x - 1.15, x + 1.15, 24.85, 25.1, 0.04, 0.2); cartouche(p, m, x, 24.85, 0.7, 0.05); p.column(m, x, 0.06, 23.0, 24.2, 0.08, 8, 0.14); }
  for (const x of [c - 0.725, c + 0.725]) p.column(m, x, 0.06, 23.0, 24.15, 0.09, 8, 0.16);
  for (const x of [0.34, c - 2.2, c + 2.2, L - 0.34]) herm(p, m, x, 22.95, 2.3, 0.02);
  // box of glass before the third window, down to the pavement
  const [g0, g1] = [12.45, 17.0], steel: Mat = 'metal#6f7b80';
  p.box('glass#7f9598', g0, g1, 0.05, 8.3, 0.02, 0.62); p.box(steel, g0 - 0.03, g1 + 0.03, 8.28, 8.36, 0, 0.66);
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
  window45(p, m, a); crown(p, m, a - 1.15, a + 1.15, 24.85, 25.1, 0.04, 0.2); cartouche(p, m, a, 24.85, 0.7, 0.05); p.column(m, a, 0.06, 23.0, 24.2, 0.08, 8, 0.14);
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
    for (const [y0, y1] of [[7.75, 11.15], [12.95, 16.1]]) { f.box(m, x - 0.26, x + 0.26, y0 - 1.0, y0, 0, 0.42); ledge(f, m, x - 0.26, x + 0.26, 0.42, [[0, y0 - 0.1], [0.05, y0 - 0.05], [0.05, y0], [-0.2, y0 + 0.02]]); f.column(m, x, 0.2, y0, y1, 0.18, 8, 0.36); }
    pilaster(f, m, x, 0.4, 17.95, 20.95, 0, 0.12, 'corinthian'); f.box(m, x - 0.24, x + 0.24, 17.05, 17.95, 0, 0.34);
  }
  // rails between the storeys
  for (const y of [12.05, 17.1]) for (const [a, b] of [[-75, -24], [-24, 24], [24, 75]]) f.balustrade(m, a * deg + 0.26, b * deg - 0.26, y, 0.85, 0.24, 0.24, 0.17);
  for (const a of [-49, 49]) f.arc(m, a * deg, 7.15, 0.16, 0.26, 0, 0.05, 0, Math.PI * 2, 14);
  // the man at his window
  f.arc('#6f6b63', 0, 6.85, 0, 0.46, 0.02, 0.05, 0, Math.PI, 12); f.box(m, -0.95, -0.46, 6.72, 7.62, 0, 0.14); f.box(m, 0.46, 0.95, 6.72, 7.62, 0, 0.14); f.arc(m, 0, 6.85, 0.44, 0.58, 0, 0.18, 0, Math.PI, 12); f.box(m, -0.95, 0.95, 7.42, 7.62, 0, 0.16);
  f.ball('#a39e92', [0, 7.0, 0.16], [0.26, 0.16, 0.14], 8); f.ball('#a39e92', [0.03, 7.24, 0.24], [0.1, 0.13, 0.11], 9); f.ball('#a39e92', [0.03, 7.35, 0.22], [0.13, 0.05, 0.13], 8); f.limb('#a39e92', [-0.28, 6.96, 0.2], [0.1, 6.88, 0.32], 0.07, 0.05, 6); f.limb('#a39e92', [0.28, 6.96, 0.2], [-0.05, 6.86, 0.33], 0.07, 0.05, 6);
  for (const s of [-1, 1]) f.prism(m, s > 0 ? [[1.05, 7.64], [1.05, 7.76], [0.3, 8.06], [0.3, 7.94]] : [[-0.3, 7.94], [-0.3, 8.06], [-1.05, 7.76], [-1.05, 7.64]], 0, 0.32);
  bend(p, f, cx, cz, r, 0, 0.4);
  const ring = (prof: Pt2[], mat: Mat = m) => p.lathe(mat, prof.map(([d, y]): Pt2 => [r + d, y]), cx, cz, 26, -Math.PI * 0.52, Math.PI * 0.52);
  ring([[-2.2, 5.05], [-1.2, 5.3], [-0.45, 5.75], [-0.1, 6.2], [0.02, 6.3], [0.24, 6.42], [0.26, 6.6], [0.42, 6.72], [-0.1, 6.8]]);
  ring([[0, 11.1], [0.1, 11.14], [0.1, 11.4], [0.18, 11.46], [0.42, 11.75], [0.46, 11.98], [-0.1, 12.08]]);
  ring([[0, 16.0], [0.1, 16.05], [0.1, 16.35], [0.18, 16.42], [0.42, 16.75], [0.46, 17.0], [-0.1, 17.12]]);
  ring([[0, 20.9], [0.08, 20.95], [0.08, 21.2], [0.36, 21.45], [0.4, 21.65], [-2.9, 21.75]]);
  for (let i = 0; i < 5; i++) { const [a, b] = [-90 + i * 36, -54 + i * 36].map((v) => (v * Math.PI) / 180), q = (t: number): Pt2 => [cx + Math.sin(t) * (r + 0.1), cz + Math.cos(t) * (r + 0.1)]; p.on(q(a), q(b), (g, l) => { g.balustrade(m, 0.16, l - 0.16, 21.7, 0.85, -0.05, 0.25, 0.17); g.box(m, -0.16, 0.16, 21.7, 22.62, -0.2, 0.14); }); }
  // small window behind the rail, carved shield over it
  p.pane({ x: cx, w: 1.2, lo: 22.0, hi: 24.0 }, 0.02, sash, 2, 1, 0.06, PANE); frame(p, m, cx - 0.78, cx + 0.78, 21.9, 24.15, 0, 0.17, 0.08); cartouche(p, m, cx, 24.25, 0.9, 0.03);
  parapet49(p, m, 4.7);
}
/** parapet with balusters between piers over the eaves */
function parapet49(p: Part, m: Mat, L: number): void {
  const n = Math.max(1, Math.round(L / 2.75)), s = L / n;
  p.box(m, 0, L, 26.2, 26.42, -0.1, 0.34); p.box(m, 0, L, 27.18, 27.34, -0.1, 0.36);
  for (let i = 0; i <= n; i++) { const x = Math.min(L - 0.3, Math.max(0.3, i * s)); p.box(m, x - 0.3, x + 0.3, 26.42, 27.18, -0.05, 0.3); if (i < n) p.balustrade(m, i * s + (i ? 0.3 : 0.6), (i + 1) * s - (i + 1 < n ? 0.3 : 0.6), 26.42, 0.76, 0.13, 0.38, 0.18); }
}
/** a straight side of number 49; `cols`: places of the columns, `flat` of pilasters */
export function side49(p: Part, { m }: Place, L: number, axes: number[], cols: number[], flat: number[], sign: [number, number] | null): void {
  for (const [y0, y1] of [[7.75, 11.15], [12.95, 16.1]]) for (const x of cols) { p.box(m, x - 0.27, x + 0.27, y0 - 1.0, y0, 0, 0.32); ledge(p, m, x - 0.27, x + 0.27, 0.32, [[0, y0 - 0.1], [0.05, y0 - 0.05], [0.05, y0], [-0.2, y0 + 0.02]]); p.column(m, x, 0.1, y0, y1, 0.18, 8, 0.36); }
  for (const [y0, y1] of [[7.75, 11.15], [12.95, 16.1]]) for (const x of flat) { p.box(m, x - 0.27, x + 0.27, y0 - 1.0, y0, 0, 0.16); pilaster(p, m, x, 0.42, y0, y1, 0, 0.12, 'ionic'); }
  for (const x of axes) for (const y of [9.8, 14.8]) { const c = y + 0.375; archivolt(p, m, x, c, [[0.625, 0.74, 0.05], [0.74, 0.82, 0.1]]); p.detail(0.1, () => { p.prism(m, [[x - 0.09, c + 0.58], [x + 0.09, c + 0.58], [x + 0.14, c + 0.95], [x - 0.14, c + 0.95]], 0, 0.16); p.ball(m, [x, c + 0.8, 0.16], [0.08, 0.1, 0.06], 6); for (const s of [-1, 1]) { p.box(m, x + s * 0.82 - 0.14, x + s * 0.82 + 0.14, y + 0.22, y + 0.38, 0, 0.1); for (const [u, v] of [[0.62, 0.72], [0.82, 0.55]]) p.limb(m, [x + s * (u - 0.1), c + v + 0.03, 0.02], [x + s * (u + 0.1), c + v - 0.03, 0.02], 0.07, 0.04, 4); } }); }
  for (const x of axes) p.arc(m, x, 7.2, 0.14, 0.23, 0, 0.05, 0, Math.PI * 2, 12);
  for (const x of cols) if (x > 0.3 && x < L - 0.3) pilaster(p, m, x, 0.4, 17.95, 20.6, 0, 0.1, 'ionic');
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
      const u = x + s * 0.88; p.box(m, u - 0.22, u + 0.22, 9.35, 10.2, 0, 0.36); p.column(m, u, 0.17, 10.2, 13.2, 0.155, 10, 0.3);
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
  p.balustrade(m, X[4] - 0.64, X[4] + 0.64, 9.1, 0.86, 0.16, 0.24, 0.17);
  // bay on consoles shaped like scrolls
  const [u, v, d] = [c - 1.72, c + 1.72, 0.62], pair = [c - 0.72, c + 0.72];
  p.run([[u - 0.18, 0], [u - 0.18, 1.2], [v + 0.18, 1.2], [v + 0.18, 0]], [[-1.2, 8.98], [-0.12, 9.0], [0, 9.1], [0.08, 9.2], [0.08, 9.35], [-1.2, 9.38]], m);
  for (const x of [u + 0.2, c, v - 0.2]) bracket(p, m, x, 7.4, 9.0, 0, 1.05, 0.44);
  for (const x of [u + 0.2, v - 0.2]) { mask(p, m, x, 7.35, 0.3, 0.5, true); pilaster(p, m, x, 0.44, 5.0, 7.1, 0, 0.16, 'plain'); }
  for (const [x0, x1] of [[u, c - 0.18], [c + 0.18, v]]) p.balustrade(m, x0 + 0.12, x1 - 0.12, 9.35, 0.86, 1.05, 0.25, 0.17); for (const x of [u, c, v]) p.box(m, x - 0.17, x + 0.17, 9.35, 10.24, 0.6, 1.2);
  const foot: Pt2[] = [[u, 0], [u, d], [v, d], [v, 0]];
  for (let i = 0; i < 3; i++) p.on(foot[i], foot[i + 1], (q, l) => {
    const mid = i === 1, wins = (mid ? [l / 2 - 0.72, l / 2 + 0.72] : []).flatMap((x): Win[] => [{ x, w: 0.98, lo: 9.9, hi: 12.7, arch: true }, { x, w: 0.96, lo: 15.75, hi: 18.1 }]);
    if (!mid) { q.wall(wall, 0, l, 9.35, 19.0); return; }
    high(q, wall, 0, l, 9.35, 19.0, wins, 0.22); glaze(q, white, wins, 2, 1, 0.18);
    for (const o of wins) if (o.arch) archivolt(q, m, o.x, o.hi - o.w / 2, [[o.w / 2, o.w / 2 + 0.1, 0.05]]); else frame(q, m, o.x - 0.56, o.x + 0.56, 15.68, 18.2, 0, 0.08, 0.05);
    for (const x of [0.17, l / 2, l - 0.17]) for (const [y0, y1] of [[10.24, 13.25], [15.7, 18.35]]) { q.column(m, x, 0.12, y0, y1, 0.14, 10, 0.3); q.lathe(m, [[0.155, y0 + 0.16], [0.18, y0 + 0.24], [0.17, y0 + 0.75], [0.18, y0 + 0.82], [0.145, y0 + 0.88]], x, 0.12, 10); q.box(m, x - 0.2, x + 0.2, y0 - 0.55, y0, 0, 0.32); }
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
/** flat arch over a window, closed inside */
function arch43(p: Part, m: Mat, x: number, y: number, half: number, rise: number, d: number): void {
  const r = (half * half + rise * rise) / (2 * rise), t = Math.asin(half / r), c = y + rise - r;
  p.arc(m, x, c, r - 0.02, r + 0.1, 0, d * 0.8, Math.PI / 2 - t, Math.PI / 2 + t, 12); p.arc(m, x, c, r + 0.1, r + 0.18, 0, d, Math.PI / 2 - t, Math.PI / 2 + t, 12);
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
    const n = 11, s = (L - 0.4) / n; for (let i = 0; i <= n; i++) { const x = 0.2 + i * s; p.box(m, x - 0.17, x + 0.17, 12.46, 13.42, 0.68, 1.0); if (i) p.balustrade(m, x - s + 0.17, x - 0.17, 12.46, 0.92, 0.84, 0.3, 0.17); }
    for (const x of [0.13, L - 0.13]) p.on([x, 0.05], [x, 0.7], (q, l) => q.balustrade(m, 0, l, 12.46, 0.92, 0, 0.3, 0.17));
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
  for (const x of axes) p.balustrade(m, x - 0.64, x + 0.64, 12.46, 0.8, 0.14, 0.26, 0.17);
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
  f.detail(0.09, () => { tendril(f, m, -2.8, 2.8, 22.45, 0.36, 0.03); for (const x of [-2.1, 2.1]) tendril(f, m, x - 0.6, x + 0.6, 18.0, 0.3, 0.02); });
  const band = (a: number, b: number, d: number) => f.run([[-h, 0], [h, 0]], [[0, a], [d * 0.3, a], [d * 0.5, a + (b - a) * 0.36], [d, a + (b - a) * 0.68], [d, a + (b - a) * 0.9], [0, b]], m);
  band(9.85, 10.35, 0.24); band(18.95, 19.3, 0.12); band(22.7, 23.2, 0.24); band(5.6, 5.95, 0.12);
  f.run([[-h, 0], [h, 0]], [[0, 25.75], [0.08, 25.8], [0.08, 26.0], [0.05, 26.05], [0.1, 26.75], [0.62, 26.85], [0.62, 27.05], [0.72, 27.15], [0.78, 27.3], [-1.2, 27.4]], m);
  for (let i = 0; i < 9; i++) f.box(m, -h + 0.2 + i * ((l - 0.4) / 8) - 0.1, -h + 0.2 + i * ((l - 0.4) / 8) + 0.1, 26.1, 26.85, 0.03, 0.42);
  // balcony: slab and a rail of scrolls between posts
  f.run([[-h + 0.05, 0], [-h + 0.05, 0.75], [h - 0.05, 0.75], [h - 0.05, 0]], [[-0.7, 13.95], [-0.12, 14.0], [0, 14.1], [0.07, 14.2], [0.07, 14.34], [-0.75, 14.37]], m);
  bend(p, f, cx, cz, r, 0, 0.5);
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
export function house26(p: Part, { m }: Place, L: number, axes: number[], balconies: number[], cols: number[], dormers: number[]): void {
  for (const x of axes) {
    iron26(p, x - 1.72, x + 1.72, 5.75, 9.25);
    p.column(m, x, 0.04, 13.7, 16.1, 0.12, 8, 0.24); p.column(m, x, 0.04, 18.25, 20.2, 0.11, 8, 0.22); p.column(m, x, 0.04, 21.95, 22.95, 0.09, 8, 0.18);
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
  for (const x of balconies) {
    const [a, b] = [x - 1.95, x + 1.95];
    p.run([[a, 0], [a, 1.15], [b, 1.15], [b, 0]], [[-1.15, 12.5], [-0.12, 12.55], [0, 12.65], [0.08, 12.78], [0.08, 12.95], [-1.15, 12.98]], m);
    for (const s of [-1, 1]) { const u = x + s * 1.62; bracket(p, m, u, 11.35, 12.55, 0, 1.0, 0.36); bracket(p, m, u, 10.2, 11.4, 0, 0.5, 0.32); mask(p, m, u, 10.75, 0.42, 0.32, false); p.box(m, x + s * 1.8 - 0.17, x + s * 1.8 + 0.17, 12.95, 13.85, 0.78, 1.15); p.box('#4d4a45', x + s * 1.8 - 0.2, x + s * 1.8 + 0.2, 13.85, 13.92, 0.74, 1.19, true); }
    // shell with a head between festoons under the slab
    p.lathe(m, [[0.05, 11.75], [0.45, 11.95], [0.85, 12.25], [1.05, 12.5]], x, 0, 16, -Math.PI / 2, Math.PI / 2);
    p.detail(0.1, () => { for (let k = 0; k < 9; k++) { const t = -1.35 + k * 0.34; p.limb(m, [x + Math.sin(t) * 0.12, 11.78, Math.cos(t) * 0.12], [x + Math.sin(t) * 1.02, 12.46, Math.cos(t) * 1.02], 0.03, 0.06, 4); } }); mask(p, m, x, 12.15, 0.85, 0.3, false);
    scrollwork(p, IRON, a + 0.32, b - 0.32, 12.98, 13.75, 1.02, 0.7); p.box(IRON, a + 0.3, b - 0.3, 13.75, 13.8, 0.98, 1.06);
    for (const u of [a + 0.06, b - 0.06]) p.on(u < x ? [u, 0] : [u, 0.8], u < x ? [u, 0.8] : [u, 0], (q, l) => scrollwork(q, IRON, 0, l, 12.98, 13.75, 0, 0.7));
  }
  // low wall over the eaves with dormers under gables
  p.box(m, 0, L, 24.7, 25.15, -0.5, -0.05, true); for (const x of cols) p.box(m, Math.max(0, x - 0.35), Math.min(L, x + 0.35), 24.7, 25.3, -0.5, 0.05, true);
  dormers.forEach((x, i) => {
    const big = i === 0, w = big ? 1.15 : 0.85, h = big ? 2.35 : 1.9, y = 24.72;
    p.wall(m, x - w, x + w, y, y + h, [{ x, w: 1.0, lo: y + 0.45, hi: y + h - 0.25, arch: true }], 0.02, 0.25); p.pane({ x, w: 1.0, lo: y + 0.45, hi: y + h - 0.25, arch: true }, -0.2, 'sash#4b3a34', 2, 1, 0.05, PANE); archivolt(p, m, x, y + h - 0.75, [[0.5, 0.62, 0.1]]);
    p.box(m, x - w, x - w + 0.1, y, y + h, -2.6, 0.02, true); p.box(m, x + w - 0.1, x + w, y, y + h, -2.6, 0.02, true);
    crown(p, m, x - w - 0.05, x + w + 0.05, y + h - 0.05, y + h + 0.25, 0.05, 0.2); p.prism(m, [[x - w - 0.2, y + h + 0.24], [x + w + 0.2, y + h + 0.24], [x, y + h + 0.95]], -2.6, 0.2);
    if (big) for (const s of [-1, 1]) { p.arc(m, x + s * (w + 0.35), y + 0.75, 0.1, 0.36, -0.3, 0.06, 0, Math.PI * 2, 12); p.prism(m, s > 0 ? [[x + w, y], [x + w + 0.8, y], [x + w + 0.35, y + 0.6], [x + w, y + 1.5]] : [[x - w - 0.8, y], [x - w, y], [x - w, y + 1.5], [x - w - 0.35, y + 0.6]], -0.3, 0); }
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
      for (const [a, b, r] of [[14.05, 16.5, 0.1], [18.4, 20.3, 0.1], [21.95, 22.9, 0.08]]) q.column(m, l / 2, 0.05, a, b, r, 8, 0.2);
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
