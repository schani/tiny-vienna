import type { Pt2 } from '../../../types';
import { bend, pilaster, statue } from '../../heroes/eastKit';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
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
  const plant: Mat = '#4b5d38';
  for (let i = 0; i < n; i++) {
    const x = x0 + i * step;
    for (const [y, h] of [[19.62, 0.55], [23.42, 0.44]]) { p.box(m, x - 0.2, x + 0.2, y - h * 0.62, y + h * 0.62, 0, 0.14); mask(p, m, x, y, 0.14, h, i % 2 === 0); }
    // plants hang from the windows over the shops
    p.box('#3f3b36', x - 0.62, x + 0.62, 6.42, 6.62, 0.2, 0.48);
    p.detail(0.16, () => { for (let k = 0; k < 26; k++) { const a = (k * 0.618) % 1, b = (k * 0.383) % 1, u = x - 0.6 + a * 1.2, d = 0.25 + b * 0.75 * (1 - Math.abs(a - 0.5)); p.limb(plant, [u, 6.68, 0.42], [u + (b - 0.5) * 0.2, 6.62 - d, 0.52 + b * 0.05], 0.075, 0.05, 5); } });
    for (let k = 0; k < 9; k++) p.ball(k % 2 ? plant : '#5d7044', [x - 0.55 + k * 0.137, 6.7 + (k % 3) * 0.03, 0.38], [0.12, 0.1, 0.13], 6);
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

const BLUE: Mat = '#4d6a9a', CHINA: Mat = '#dedcd4';
/** strip of painted tiles: blue with white lozenges in a row, a white seam at both sides */
function tiles(p: Part, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const [w, h] = [x1 - x0, y1 - y0], up = h > w, t = Math.min(w, h), n = Math.max(1, Math.round((up ? h : w) / (t * 0.9))), s = (up ? h : w) / n;
  p.flat(CHINA, x0, x1, y0, y1, z);
  p.flat(BLUE, x0 + (up ? t * 0.1 : 0), x1 - (up ? t * 0.1 : 0), y0 + (up ? 0 : t * 0.1), y1 - (up ? 0 : t * 0.1), z + 0.004);
  p.detail(0.09, () => {
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * s, [x, y] = up ? [(x0 + x1) / 2, y0 + c] : [x0 + c, (y0 + y1) / 2], a = t * 0.34, b = Math.min(s * 0.46, t * 0.42), [u, v] = up ? [a, b] : [b, a];
      p.quad(CHINA, [x, y - v, z + 0.01], [x + u, y, z + 0.01], [x, y + v, z + 0.01], [x - u, y, z + 0.01]);
      p.quad(i % 2 ? '#8a3f36' : BLUE, [x, y - v * 0.45, z + 0.015], [x + u * 0.45, y, z + 0.015], [x, y + v * 0.45, z + 0.015], [x - u * 0.45, y, z + 0.015]);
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
  p.flat('#84504c', a + 0.05, b - 0.05, f0 + 0.04, f1 - 0.02, 0.173);
  p.detail(0.1, () => { for (let i = 0; i < n; i++) { const x = a + (i + 0.5) * s, y = (f0 + f1) / 2 + 0.01; p.box(m, x - s / 2, x - s / 2 + 0.12, f0 + 0.03, f1, 0.17, 0.2); rosette(p, i % 2 ? CHINA : m, x + 0.06, y, 0.175, Math.min(0.13, (f1 - f0) * 0.4)); } });
  crown(p, m, a, b, f1, y1, 0.17, d);
  p.detail(0.09, () => { const k = Math.round((b - a) / 0.17); for (let i = 0; i < k; i++) { const x = a + ((i + 0.5) * (b - a)) / k; p.box(m, x - 0.045, x + 0.045, f1 + (y1 - f1) * 0.34, f1 + (y1 - f1) * 0.56, 0.17, 0.33); } });
}
/** balusters in brown and blue between posts with a white head on blue */
function heads(p: Part, m: Mat, posts: number[], y0: number, y1: number, z: number): void {
  const h = y1 - y0;
  p.box(m, posts[0] - 0.24, posts[posts.length - 1] + 0.24, y0, y0 + 0.1, 0, z + 0.14); p.box(m, posts[0] - 0.26, posts[posts.length - 1] + 0.26, y1 - 0.1, y1, 0, z + 0.17);
  posts.forEach((x, i) => {
    p.box(m, x - 0.23, x + 0.23, y0 + 0.1, y1 - 0.1, 0, z + 0.1);
    p.arc(CHINA, x, (y0 + y1) / 2, 0, 0.2, z + 0.1, z + 0.115, 0, Math.PI * 2, 16); p.arc(BLUE, x, (y0 + y1) / 2, 0, 0.17, z + 0.115, z + 0.125, 0, Math.PI * 2, 16);
    mask(p, '#e6e4dc', x, (y0 + y1) / 2, z + 0.115, 0.26, false);
    if (!i) return;
    const a = posts[i - 1] + 0.23, b = x - 0.23, n = Math.max(1, Math.round((b - a) / 0.2));
    p.flat('#5d3a2e', a, b, y0 + 0.1, y1 - 0.1, Math.max(0.015, z - 0.14));
    for (let k = 0; k < n; k++) stamp(p, `china${h.toFixed(2)}${k % 2}`, a + ((k + 0.5) * (b - a)) / n, y0 + 0.1, z, (q) => q.lathe(k % 2 ? '#53658a' : '#7a4a36', [[0.05, 0], [0.04, 0.05], [0.075, (h - 0.2) * 0.32], [0.035, (h - 0.2) * 0.62], [0.05, (h - 0.2) * 0.9], [0.05, h - 0.2]], 0, 0, 8));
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
    p.detail(0.06, () => { tiles(p, c - 0.09, c + 0.09, lo + 0.2, cap - 0.5, 0.06); for (const [s, k] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) rosette(p, k ? '#8a3f36' : BLUE, c + s * 0.17, lo + 0.5 + k * (cap - lo - 1.4), 0.056, 0.07); });
    rosette(p, '#8a3f36', c, (lo + cap) / 2 - 0.1, 0.07, 0.17);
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
    p.prism('#84504c', Array.from({ length: 11 }, (_, k): Pt2 => { const e = -t + (2 * t * k) / 10; return [x(i) - Math.sin(e) * (r - 0.15), y + rise - r + Math.cos(e) * (r - 0.15)]; }), 0, 0.1);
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
  for (let i = 0; i < 13; i++) { const u = 1.72 + (i * (L - 3.44)) / 12; p.arc(m, u, 24.02, 0.2, 0.26, 0.05, 0.1, 0, Math.PI * 2, 16); p.arc('#8a3f36', u, 24.02, 0, 0.2, 0.05, 0.075, 0, Math.PI * 2, 16); mask(p, CHINA, u, 24.02, 0.07, 0.24, false); }
  p.detail(0.1, () => { const n = Math.round(L / 0.21); for (let i = 0; i < n; i++) { const u = ((i + 0.5) * L) / n; p.box(m, u - 0.055, u + 0.055, 24.48, 24.64, 0, 0.13); } });
}
/** gable over a beam */
function gable(p: Part, m: Mat, x: number, y: number, half: number, rise: number): void {
  p.prism('#84504c', [[x - half + 0.2, y], [x + half - 0.2, y], [x, y + rise - 0.12]], 0, 0.1);
  rosette(p, m, x, y + rise * 0.36, 0.1, 0.15);
  for (const s of [-1, 1]) for (const [lift, thick, d] of [[0, 0.1, 0.4], [0.1, 0.08, 0.5]]) { const o: Pt2[] = [[x + s * half, y + lift - 0.02], [x + s * half, y + lift + thick], [x, y + rise + lift + thick], [x, y + rise + lift - 0.02]]; p.prism(m, s > 0 ? o : o.reverse(), 0, d); }
}
