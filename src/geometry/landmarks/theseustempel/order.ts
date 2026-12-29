import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';

/** The Doric order of the temple. Heights are model metres; the front looks to +z, +x is its right-hand side seen from outside. */
export const W = 'clean#f3f1ea';
export const WALL = '#efe9dc';
export const STONE = '#d6d0bd';
/** half width and half length over the architrave */
export const [A, B] = [7.3, 12.665];
export const FLOOR = 1.22;
export const [ARCH, TAENIA, GEISON] = [6.96, 7.75, 8.62];
/** column axes: closer together at the corners */
export const AX = [-6.74, -4.19, -1.4, 1.4, 4.19, 6.74];
export const AZ = Array.from({ length: 10 }, (_, i) => (i ? (i === 9 ? 12.105 : -12.105 + 2.5 + (i - 1) * 2.744) : -12.105));

export const rnd = (a: number, b: number) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };

/** column with twenty sharp-edged flutes, a slight swelling, three rings under the cushion and the square slab */
export function column(p: Part, x: number, z: number) {
  const [r0, r1, y0] = [0.545, 0.42, FLOOR];
  const [slab, neck] = [ARCH - 0.27, ARCH - 0.27 - 0.33];
  const n = 20;
  // the shaft tapers, fullest a little over the middle of a straight line
  const radius = (t: number) => r0 + (r1 - r0) * t + 0.014 * Math.sin(Math.PI * t);
  const rows = [0, 0.18, 0.36, 0.54, 0.72, 0.88, 0.955];
  const point = (i: number, k: number, t: number): V3 => {
    // five points to a flute: edge, two on the hollow and the deepest one
    const u = k / 4;
    const deep = t > 0.95 ? 0.35 : 1;
    const a = ((i + u) / n) * Math.PI * 2;
    const r = radius(t) * (1 - (0.062 * deep * 4 * u * (1 - u)));
    return [x + Math.sin(a) * r, y0 + t * (neck - y0), z + Math.cos(a) * r];
  };
  for (let i = 0; i < n; i++) p.curve(() => {
    for (let j = 0; j + 1 < rows.length; j++) for (let k = 0; k < 4; k++) p.quad(W, point(i, k, rows[j]), point(i, k + 1, rows[j]), point(i, k + 1, rows[j + 1]), point(i, k, rows[j + 1]));
  });
  // the hollows die out under the neck in small rounded ends
  p.curve(() => {
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) {
      const [a, b] = [point(i, k, 0.955), point(i, k + 1, 0.955)];
      const top = (q: number): V3 => { const w = ((i + q / 4) / n) * Math.PI * 2; return [x + Math.sin(w) * r1 * 1.0, neck, z + Math.cos(w) * r1 * 1.0]; };
      p.quad(W, a, b, top(k + 1), top(k), 0.99);
    }
  });
  const h = slab - neck;
  p.lathe(W, [[r1, neck], [r1 + 0.012, neck + 0.004], [r1 + 0.02, neck + 0.03], [r1 + 0.012, neck + 0.034], [r1 + 0.032, neck + 0.062], [r1 + 0.024, neck + 0.066], [r1 + 0.046, neck + 0.096], [r1 + 0.09, neck + h * 0.48], [r1 + 0.155, neck + h * 0.75], [r1 + 0.175, neck + h * 0.88], [r1 + 0.16, neck + h * 0.97], [r1 + 0.13, slab]], x, z, 28);
  const s = 0.605;
  p.box(W, x - s, x + s, slab, ARCH, z - s, z + s, true);
}

/** one side of the entablature, l metres long over the architrave, `n` spaces between the triglyphs; its plane is z = 0 */
export function entablature(p: Part, l: number, n: number) {
  p.flat(W, 0, l, ARCH, TAENIA, 0);
  // the taenia keeps to its own plane so that the corners meet
  const w = 0.53;
  const step = (l - w) / n;
  const [t0, t1] = [TAENIA + 0.085, GEISON];
  p.flat(W, 0, l, t0, t1, -0.075, 0.985);
  for (let i = 0; i <= n; i++) {
    const a = i * step;
    const b = a + w;
    // three shanks, two whole grooves and two half ones at the edges
    const g = w / 6;
    const cuts: Array<[number, number]> = [[a, -0.05], [a + g * 0.5, 0], [a + g * 1.45, 0], [a + g * 2, -0.055], [a + g * 2.0, -0.055], [a + g * 2.45 + 0.01, 0], [a + g * 3.55 - 0.01, 0], [a + g * 4, -0.055], [a + g * 4.55, 0], [a + g * 5.5, 0], [b, -0.05]];
    const top = t1 - 0.12;
    for (let k = 0; k + 1 < cuts.length; k++) {
      const [[u, d], [v, e]] = [cuts[k], cuts[k + 1]];
      if (v - u < 1e-4) continue;
      p.quad(W, [u, t0, d], [v, t0, e], [v, top, e], [u, top, d]);
      if (d < 0 || e < 0) p.tri(W, [u, top, d], [v, top, e], [d < e ? u : v, top + 0.015, 0], 0.9);
    }
    for (const [u, s] of [[a, -1], [b, 1]]) p.quad(W, ...((s < 0 ? [[u, t0, -0.075], [u, t0, -0.05], [u, top, -0.05], [u, top, -0.075]] : [[u, t0, -0.05], [u, t0, -0.075], [u, top, -0.075], [u, top, -0.05]]) as [V3, V3, V3, V3]));
    p.box(W, a - (i ? 0.012 : 0), b + (i < n ? 0.012 : 0), top, t1, -0.075, 0.022);
    // regula with its six drops under the taenia
    const [c, d] = [a - (i ? 0.01 : 0), b + (i < n ? 0.01 : 0)];
    p.box(W, c, d, TAENIA - 0.065, TAENIA, 0, 0.05);
    p.detail(0.05, () => { for (let k = 0; k < 6; k++) p.lathe(W, [[0, TAENIA - 0.105], [0.026, TAENIA - 0.105], [0.02, TAENIA - 0.065]], c + ((k + 0.5) * (d - c)) / 6, 0.026, 7); });
    // plain band that heads the field between two triglyphs
    if (i < n) p.box(W, b + 0.012, a + step - 0.012, t1 - 0.075, t1, -0.075, -0.05);
  }
  p.box(W, 0, l, TAENIA, TAENIA + 0.085, -0.075, 0.055);
}

/** outward and up from the frieze: bed, slanting soffit, face, crown; the gutter moulding over it follows on the long sides and on the gables' slopes */
export const SOFFIT = GEISON + 0.24;
export const CROWN = 9.06;
export const EAVE = 9.33;
export const BED: Pt2[] = [[-0.075, GEISON - 0.01], [0.02, GEISON], [0.02, SOFFIT], [0.47, SOFFIT - 0.075], [0.47, SOFFIT - 0.095], [0.5, SOFFIT - 0.095], [0.5, SOFFIT + 0.12], [0.475, SOFFIT + 0.13], [0.475, SOFFIT + 0.15], [0.515, SOFFIT + 0.17], [0.515, CROWN]];
export const GUTTER: Pt2[] = [[0.47, CROWN], [0.49, CROWN + 0.02], [0.495, CROWN + 0.07], [0.515, CROWN + 0.12], [0.55, CROWN + 0.165], [0.6, CROWN + 0.2], [0.6, EAVE - 0.05]];

/** the plates with three rows of drops under the slanting soffit, one over every triglyph and every field */
export function mutules(p: Part, l: number, n: number) {
  const w = 0.53;
  const step = (l - w) / n;
  for (let i = 0; i <= 2 * n; i++) {
    const c = w / 2 + (i * step) / 2;
    const h = i === 0 || i === 2 * n ? 0.265 : step / 4 - 0.045;
    const at = (x: number, t: number, d: number): V3 => [x, SOFFIT - 0.07 * t - d, 0.05 + 0.4 * t];
    const [a, b] = [c - h, c + h];
    p.quad(W, at(a, 0, 0.045), at(b, 0, 0.045), at(b, 1, 0.045), at(a, 1, 0.045), 0.9);
    p.detail(0.09, () => {
      p.quad(W, at(a, 1, 0.045), at(b, 1, 0.045), at(b, 1, -0.02), at(a, 1, -0.02));
      p.quad(W, at(b, 1, 0.045), at(b, 0, 0.045), at(b, 0, -0.02), at(b, 1, -0.02), 0.95);
      p.quad(W, at(a, 0, 0.045), at(a, 1, 0.045), at(a, 1, -0.02), at(a, 0, -0.02), 0.95);
    });
    p.detail(0.05, () => {
      for (const t of [0.17, 0.5, 0.83]) for (let k = 0; k < 6; k++) {
        const [x, y, z] = at(a + ((k + 0.5) * 2 * h) / 6, t, 0.045);
        p.lathe(W, [[0, y - 0.034], [0.024, y - 0.034], [0.02, y + 0.004]], x, z, 6);
      }
    });
  }
}
