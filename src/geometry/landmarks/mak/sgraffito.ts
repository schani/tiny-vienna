import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { drawnFigure, leaf, rounded, shape, stroke } from '../../heroes/ringOrnament';
import type { Pt2 } from '../../../types';
import { CLAY, pick } from './skin';

/** Sgraffito: pale plaster scratched away to a dark brown ground, and the glazed medallions with portraits of artists set into it. */

export const DARK: Mat = '#62564b';
export const PALE: Mat = '#d6ccb6';
const SHADE: Mat = '#7d7060';

/** leaf scratched in the plaster, two bent triangles */
function blade(p: Part, a: Pt2, b: Pt2, w: number, z: number, bow = 0) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const at = (s: number): V3 => { const k = bow * 0.96 + s * w * 0.5; return [a[0] + dx * 0.55 - dy * k, a[1] + dy * 0.55 + dx * k, z]; };
  p.tri(PALE, [...a, z], at(-1), at(1));
  p.tri(PALE, at(-1), [...b, z], at(1));
}

/** curl that rolls up at (x, y), its tail running to `from` */
function curl(p: Part, x: number, y: number, r: number, z: number, from: Pt2, s: 1 | -1, w = 0.045) {
  const a0 = Math.atan2(from[1] - y, from[0] - x);
  const pts: Pt2[] = [from, ...Array.from({ length: 9 }, (_, i): Pt2 => {
    const a = a0 + s * (0.5 + i * 0.72);
    const q = r * (1 - i * 0.085);
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  })];
  stroke(p, PALE, pts, w * 1.9, z, 2);
  // flower in the eye, leaves on the back of the stem
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + x;
    p.tri(PALE, [x + Math.cos(a - 0.28) * r * 0.1, y + Math.sin(a - 0.28) * r * 0.1, z], [x + Math.cos(a) * r * 0.34, y + Math.sin(a) * r * 0.34, z], [x + Math.cos(a + 0.28) * r * 0.1, y + Math.sin(a + 0.28) * r * 0.1, z]);
  }
  for (let i = 0; i < 5; i++) {
    const a = a0 + s * (0.9 + i * 0.95);
    const [u, v] = [Math.cos(a), Math.sin(a)];
    const q = r * (1 - i * 0.06);
    blade(p, [x + u * q, y + v * q], [x + u * q * 1.6 - v * s * r * 0.4, y + v * q * 1.6 + u * s * r * 0.4], 0.62, z, 0.2 * s);
  }
}

/** half figure with spread wings that ends in leaves; looks and reaches towards s */
function genius(p: Part, x: number, y: number, h: number, s: 1 | -1, z: number) {
  const at = (l: Pt2[]) => l.map(([u, v]): Pt2 => [x + s * u * h, y + v * h]);
  const fill = (l: Pt2[], k = 0, m = PALE) => shape(p, m, rounded(at(l), true, 2), z + k * 0.003);
  const line = (l: Pt2[], w = 0.014, m = DARK) => stroke(p, m, at(l), w * h, z + 0.01, 2);
  // wings
  fill([[-0.04, 0.62], [-0.2, 0.84], [-0.44, 0.86], [-0.72, 0.68], [-0.5, 0.62], [-0.3, 0.52], [-0.08, 0.5]]);
  fill([[0.05, 0.66], [0.2, 0.8], [0.44, 0.97], [0.36, 0.78], [0.2, 0.62]]);
  for (const l of [[[-0.1, 0.62], [-0.3, 0.72], [-0.6, 0.69]], [[-0.1, 0.58], [-0.28, 0.63], [-0.5, 0.63]], [[0.1, 0.66], [0.25, 0.77], [0.38, 0.9]]] as Pt2[][]) line(l, 0.018);
  // skirt of leaves
  for (const [u, v] of [[-0.3, 0.02], [-0.16, 0], [0, 0.03], [0.14, 0], [0.28, 0.06], [-0.4, 0.14]]) blade(p, [x, y + 0.4 * h], [x + s * u * h, y + v * h], 0.4, z + 0.003, 0.12 * Math.sign(u || 1));
  // body, arms, head
  fill([[-0.1, 0.7], [0.1, 0.72], [0.11, 0.55], [0.06, 0.36], [-0.09, 0.36], [-0.1, 0.52]], 1);
  stroke(p, PALE, at([[0.07, 0.68], [0.25, 0.7], [0.4, 0.86], [0.52, 0.9]]), 0.085 * h, z + 0.006, 2);
  stroke(p, PALE, at([[-0.06, 0.66], [-0.05, 0.42], [0.14, 0.32], [0.32, 0.22]]), 0.075 * h, z + 0.009, 2);
  fill([[-0.07, 0.82], [-0.05, 0.97], [0.06, 1], [0.12, 0.88], [0.08, 0.76], [-0.02, 0.74]], 2);
  line([[-0.08, 0.86], [-0.03, 0.96], [0.05, 0.97], [0.1, 0.93]], 0.03, SHADE);
  line([[0.05, 0.87], [0.1, 0.87]]);
  line([[0.05, 0.79], [0.09, 0.8]]);
  line([[-0.02, 0.6], [0.02, 0.5], [0, 0.4]]);
}

/** small bump, light on top */
export function bud(p: Part, m: Mat, x: number, y: number, z: number, r: number, d: number, n = 5) {
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i / n) * 2 * Math.PI, ((i + 1) / n) * 2 * Math.PI];
    p.tri(m, [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z], [x, y, z + d]);
  }
}

/** portrait on blue ground in a wreath of glazed fruit; four different heads */
export function medallion(p: Part, x: number, y: number, r: number, kind: number, z = 0) {
  p.arc('#b3a78f', x, y, r * 0.6, r * 1.02, z, z + 0.05, 0, Math.PI * 2, 18);
  p.arc('#41618f', x, y, 0, r * 0.66, z, z + 0.035, 0, Math.PI * 2, 20);
  p.arc('#ded9cb', x, y, r * 0.64, r * 0.72, z, z + 0.085, 0, Math.PI * 2, 20);
  p.detail(0.12, () => {
    const c = ['#6d8a4a', '#87954f', '#54764a', '#b98a45', '#7c6277', '#5f8a72'];
    const n = 26;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI;
      const k = pick(i + kind, x);
      const q = r * (0.76 + 0.12 * (i % 2));
      bud(p, i % 13 === 6 ? '#d3a044' : c[Math.floor(k * 6)], x + Math.cos(a) * q, y + Math.sin(a) * q, z + 0.05, r * 0.1, 0.05 + 0.03 * k);
    }
    const s = kind % 2 ? 1 : -1;
    const at = (l: Pt2[]) => l.map(([u, v]): Pt2 => [x + s * u * r, y + v * r]);
    const cut = (m: Mat, l: Pt2[], d: number) => { const o = rounded(at(l), true, 2); p.prism(m, s > 0 ? o : o.reverse(), z + 0.03, z + d); };
    const [skin, hair] = ['#e6dfd0', ['#d8d0bf', '#cfc6b3', '#e0d8c8', '#c9bfab'][kind % 4]];
    cut(skin, [[-0.34, -0.5], [0.24, -0.5], [0.12, -0.3], [0.13, -0.16], [0.27, -0.13], [0.26, -0.02], [0.34, 0.03], [0.25, 0.2], [0.24, 0.36], [-0.05, 0.44], [-0.2, 0.1], [-0.2, -0.24]], 0.095);
    if (kind % 4 === 0) cut(hair, [[-0.26, 0.14], [0.27, 0.24], [0.24, 0.5], [-0.1, 0.56], [-0.3, 0.4]], 0.125);
    else if (kind % 4 === 1) cut(hair, [[-0.32, -0.28], [-0.1, -0.2], [0.02, 0.1], [0.2, 0.32], [0.05, 0.5], [-0.24, 0.42], [-0.36, 0.1]], 0.12);
    else if (kind % 4 === 2) { cut(hair, [[-0.3, 0], [-0.04, 0.06], [0.12, 0.3], [0.24, 0.36], [0.02, 0.5], [-0.26, 0.38]], 0.12); cut(hair, [[0, -0.12], [0.26, -0.14], [0.22, -0.44], [0.06, -0.4]], 0.115); }
    else { cut(hair, [[-0.34, 0.2], [0.34, 0.22], [0.2, 0.36], [0.16, 0.52], [-0.16, 0.54], [-0.24, 0.34]], 0.13); cut(hair, [[-0.32, -0.2], [-0.08, -0.16], [-0.06, 0.2], [-0.3, 0.2]], 0.11); }
  });
}

/** vase with flowers, drawn */
function vase(p: Part, x: number, y: number, h: number, z: number) {
  const at = (l: Pt2[]) => [...l, ...[...l].reverse().map(([u, v]): Pt2 => [-u, v])].map(([u, v]): Pt2 => [x + u * h, y + v * h]);
  shape(p, PALE, at([[0.14, 0], [0.05, 0.08], [0.2, 0.28], [0.22, 0.46], [0.1, 0.55], [0.17, 0.62]]), z);
  for (const u of [-0.28, -0.14, 0, 0.14, 0.28]) blade(p, [x, y + 0.62 * h], [x + u * h, y + (1 - Math.abs(u) * 0.6) * h], 0.3, z, u * 0.5);
  stroke(p, DARK, [[x - 0.18 * h, y + 0.36 * h], [x, y + 0.31 * h], [x + 0.18 * h, y + 0.36 * h]], 0.03 * h, z + 0.004, 2);
}

/** frieze from x0 to x1 with an ornament at each axis: `head` a medallion there, else a shield between two genii */
export function frieze(p: Part, x0: number, x1: number, y0: number, y1: number, axes: number[], head: boolean, seed = 0, z = 0, lean = false) {
  p.flat(DARK, x0, x1, y0, y1, z);
  const h = y1 - y0;
  // `lean`: fronts nobody stands close to have scrolls only
  p.detail(0.07, () => {
    for (const y of [y0 + 0.02, y1 - 0.035]) p.flat(PALE, x0, x1, y, y + 0.015, z + 0.004);
    const c = y0 + h / 2;
    axes.forEach((x, i) => {
      const r = head ? h * 0.52 : h * 0.34;
      if (!head) {
        const o: Pt2[] = [[-0.3, 0.42], [-0.12, 0.36], [0, 0.46], [0.12, 0.36], [0.3, 0.42], [0.32, 0], [0.18, -0.3], [0, -0.44], [-0.18, -0.3], [-0.32, 0]];
        shape(p, PALE, rounded(o.map(([u, v]): Pt2 => [x + u * h, c + v * h]), true, 2), z + 0.004);
        shape(p, SHADE, rounded(o.map(([u, v]): Pt2 => [x + u * h * 0.72, c + v * h * 0.72]), true, 2), z + 0.007);
        for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3; blade(p, [x, c], [x + Math.cos(a) * h * 0.2, c + Math.sin(a) * h * 0.24], 0.5, z + 0.01, 0); }
      }
      const room = Math.min(x - x0, x1 - x, axes[i + 1] ? (axes[i + 1] - x) / 2 : 99, i ? (x - axes[i - 1]) / 2 : 99);
      for (const s of [-1, 1] as const) {
        const edge = s < 0 ? (i ? (axes[i - 1] + x) / 2 : x0) : i + 1 < axes.length ? (axes[i + 1] + x) / 2 : x1;
        const g = x + s * (r + h * 0.52);
        if (room > r + h && !lean) genius(p, g, y0 + 0.05 * h, h * 0.86, -s as 1 | -1, z + 0.004);
        // scrolls fill the rest as far as the middle between two axes
        const start = lean ? x + s * r * 0.9 : g + s * h * 0.42;
        const left = Math.abs(edge - start) - h * 0.03;
        const n = Math.max(0, Math.round(left / (h * (lean ? 1.15 : 0.95))));
        for (let k = 0; k < n; k++) {
          const w = left / n;
          const cx = start + s * (k + 0.5) * w;
          const up = (k + (s > 0 ? 0 : 1)) % 2 ? 1 : -1;
          curl(p, cx, c - up * h * 0.04, h * 0.31, z + 0.004, [cx - s * w * 0.55, c + up * h * 0.36], (s * up * -1) as 1 | -1);
        }
        if (n && s > 0 && i + 1 < axes.length) vase(p, edge, y0 + 0.08 * h, h * 0.84, z + 0.004);
      }
    });
  });
  if (head) axes.forEach((x, i) => medallion(p, x, y0 + h / 2, h * 0.5, i + seed, z));
}

/** small framed field: a bearded mask or a vase between scrolls */
export function field(p: Part, x0: number, x1: number, y0: number, y1: number, z = 0) {
  p.flat(DARK, x0, x1, y0, y1, z);
  p.detail(0.05, () => {
    const [w, h, c, x] = [x1 - x0, y1 - y0, (y0 + y1) / 2, (x0 + x1) / 2];
    for (const y of [y0 + 0.03, y1 - 0.045]) p.flat(PALE, x0 + 0.03, x1 - 0.03, y, y + 0.015, z + 0.004);
    for (const u of [x0 + 0.03, x1 - 0.045]) p.flat(PALE, u, u + 0.015, y0 + 0.03, y1 - 0.03, z + 0.004);
    if (w > h * 2.6) vase(p, x, y0 + 0.1 * h, h * 0.8, z + 0.005);
    else {
      const at = (l: Pt2[]) => rounded(l.map(([u, v]): Pt2 => [x + u * h, c + v * h]), true, 2);
      shape(p, PALE, at([[-0.16, 0.3], [0, 0.4], [0.16, 0.3], [0.17, 0.02], [0.08, -0.2], [0, -0.42], [-0.08, -0.2], [-0.17, 0.02]]), z + 0.004);
      for (const s of [-1, 1]) {
        shape(p, PALE, at([[s * 0.14, 0.28], [s * 0.34, 0.4], [s * 0.2, 0.16]]), z + 0.004);
        p.flat(DARK, x + s * 0.07 * h - 0.022, x + s * 0.07 * h + 0.022, c + 0.09 * h, c + 0.13 * h, z + 0.008);
      }
      p.flat(DARK, x - 0.05 * h, x + 0.05 * h, c - 0.12 * h, c - 0.09 * h, z + 0.008);
    }
    const r = h * 0.24;
    const n = Math.max(0, Math.floor((w / 2 - h * 0.26) / (r * 2.2)));
    for (let i = 0; i < n; i++) for (const s of [-1, 1] as const) curl(p, x + s * (h * 0.26 + r * 1.15 + i * r * 2.3), c, r, z + 0.004, [x + s * (h * 0.16 + i * r * 2.3), c - r * 1.1], (-s) as 1 | -1, 0.03);
  });
}

/** one of the arts, drawn life-size on a dark field; `kind` says what is held */
export function art(p: Part, x0: number, x1: number, y0: number, y1: number, kind: number, z = 0) {
  const [x, w, h] = [(x0 + x1) / 2, x1 - x0, y1 - y0];
  p.flat('#5b4433', x0, x1, y0, y1, z);
  p.flat(PALE, x0, x1, y0, y0 + 0.09, z + 0.004);
  p.detail(0.08, () => {
    const s = kind % 2 ? -1 : 1;
    const f = z + 0.004;
    drawnFigure(p, { robe: PALE, cloak: '#c6bba3', skin: '#dcd3bd', hair: '#b9ab90', line: '#5b4c3e' }, x - s * w * 0.06, y0 + 0.08, f, h * 0.9, s, kind % 3 === 1);
    const at = (l: Pt2[]) => l.map(([u, v]): Pt2 => [x + s * u * w, y0 + v * h]);
    const fill = (l: Pt2[], m = PALE, k = 0.03) => shape(p, m, at(l), z + k);
    const urn: Pt2[] = [[0.3, 0.08], [0.24, 0.12], [0.18, 0.24], [0.26, 0.34], [0.27, 0.4], [0.41, 0.4], [0.42, 0.34], [0.48, 0.24], [0.42, 0.12], [0.38, 0.08]];
    if (kind === 0) for (const u of [0.26, 0.4]) fill([[u - 0.06, 0.55], [u - 0.06, 0.66], [u, 0.76], [u + 0.06, 0.66], [u + 0.06, 0.55]]);
    else if (kind === 1) { fill([[0.3, 0.06], [0.27, 0.1], [0.34, 0.16], [0.34, 0.6], [0.24, 0.68], [0.48, 0.68], [0.4, 0.6], [0.4, 0.16], [0.46, 0.1], [0.44, 0.06]]); }
    else if (kind === 2) { fill(urn); stroke(p, '#5b4c3e', at([[0.2, 0.25], [0.33, 0.2], [0.46, 0.25]]), 0.02, z + 0.034, 2); }
    else if (kind === 3) { fill([[0.2, 0.52], [0.3, 0.6], [0.46, 0.58], [0.48, 0.48], [0.34, 0.44], [0.24, 0.46]]); stroke(p, PALE, at([[0.3, 0.56], [0.4, 0.72], [0.46, 0.86]]), 0.025, z + 0.034, 2); }
    else if (kind === 4) { fill([[0.24, 0.06], [0.24, 0.3], [0.48, 0.3], [0.48, 0.06]], '#b9ab90'); fill([[0.28, 0.3], [0.32, 0.38], [0.29, 0.46], [0.36, 0.52], [0.43, 0.46], [0.41, 0.38], [0.46, 0.3]]); }
    else { for (const u of [0.26, 0.36, 0.46]) stroke(p, PALE, at([[0.36, 0.46], [u, 0.24], [u, 0.05]]), 0.03, z + 0.03, 2); fill([[0.24, 0.46], [0.28, 0.54], [0.46, 0.54], [0.48, 0.46]]); }
    // twigs in the corner behind
    for (let i = 0; i < 7; i++) leaf(p, '#b5a88f', [x - s * w * 0.46, y0 + (0.1 + i * 0.075) * h], [x - s * w * (0.3 + 0.05 * (i % 2)), y0 + (0.17 + i * 0.08) * h], 0.35, f, 0.002, 0.1, true);
  });
}

/** narrow hanging: mask, ribbon with the name of a city, portrait, festoon and twigs */
export function hanging(p: Part, x: number, w: number, y0: number, y1: number, name: string, z = 0) {
  const h = y1 - y0;
  p.flat(DARK, x - w / 2, x + w / 2, y0, y1, z);
  p.detail(0.05, () => {
    const at = (l: Pt2[]) => l.map(([u, v]): Pt2 => [x + u * w, y0 + v * h]);
    const f = z + 0.004;
    for (const s of [-1, 1]) p.flat(PALE, x + s * (w / 2 - 0.03) - 0.006, x + s * (w / 2 - 0.03) + 0.006, y0 + 0.03, y1 - 0.03, f);
    shape(p, PALE, rounded(at([[-0.26, 0.97], [-0.1, 0.93], [0.1, 0.93], [0.26, 0.97], [0.16, 0.84], [0, 0.79], [-0.16, 0.84]]), true, 2), f);
    shape(p, PALE, at([[-0.42, 0.66], [0.42, 0.66], [0.42, 0.72], [-0.42, 0.72]]), f);
    p.text(DARK, name, x, y0 + 0.673 * h, 0.034 * h, f + 0.004, 0, 6.2);
    p.arc(PALE, x, y0 + 0.43 * h, 0, w * 0.22, z, f, 0, Math.PI * 2, 14);
    p.arc(SHADE, x, y0 + 0.43 * h, 0, w * 0.17, z, f + 0.004, 0, Math.PI * 2, 14);
    shape(p, PALE, rounded(at([[-0.07, 0.4], [0.07, 0.4], [0.06, 0.44], [0.08, 0.455], [0.02, 0.475], [-0.08, 0.46]]), true, 2), f + 0.008);
    for (const s of [-1, 1] as const) {
      stroke(p, PALE, at([[s * 0.05, 0.79], [s * 0.3, 0.76], [s * 0.36, 0.66], [s * 0.3, 0.57], [0, 0.52]]), 0.035, f, 2);
      stroke(p, PALE, at([[s * 0.08, 0.34], [s * 0.36, 0.3], [s * 0.1, 0.2], [s * 0.34, 0.12]]), 0.03, f, 2);
      for (const v of [0.05, 0.1, 0.16]) blade(p, [x, y0 + (v + 0.05) * h], [x + s * w * 0.26, y0 + (v - 0.02) * h], 0.4, f, 0);
      for (const v of [0.56, 0.6]) blade(p, [x, y0 + (v + 0.04) * h], [x + s * w * 0.18, y0 + v * h], 0.5, f, 0);
    }
    stroke(p, PALE, at([[0, 0.34], [0, 0.2], [0, 0.04]]), 0.03, f, 2);
  });
}

/** clay capital of a flat pilaster: two rows of leaves, scrolls and a flower */
export function clayCapital(p: Part, x: number, w: number, y0: number, y1: number, z: number, m: Mat = CLAY) {
  const h = y1 - y0;
  p.box(m, x - w * 0.5, x + w * 0.5, y0, y0 + h * 0.12, z, z + 0.05);
  p.prism(m, [[x - w * 0.42, y0 + h * 0.1], [x + w * 0.42, y0 + h * 0.1], [x + w * 0.58, y1 - h * 0.14], [x - w * 0.58, y1 - h * 0.14]], z, z + 0.03);
  p.box(m, x - w * 0.66, x + w * 0.66, y1 - h * 0.15, y1, z, z + 0.11);
  p.detail(0.09, () => {
    for (const u of [-0.32, 0, 0.32]) leaf(p, m, [x + u * w, y0 + h * 0.1], [x + u * w * 1.15, y0 + h * 0.56], 0.42, z + 0.03, 0.07, 0, true);
    for (const u of [-0.17, 0.17]) leaf(p, m, [x + u * w, y0 + h * 0.4], [x + u * w * 1.6, y0 + h * 0.86], 0.34, z + 0.03, 0.05, 0, true);
    for (const s of [-1, 1]) {
      p.arc(m, x + s * w * 0.52, y1 - h * 0.28, w * 0.05, w * 0.15, z + 0.02, z + 0.1, 0, Math.PI * 2, 8);
      bud(p, m, x + s * w * 0.52, y1 - h * 0.28, z + 0.08, w * 0.06, 0.05);
    }
    bud(p, m, x, y1 - h * 0.12, z + 0.11, w * 0.1, 0.05);
  });
}
