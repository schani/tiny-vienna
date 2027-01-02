import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { bead, curl, head, laurel, plate, spin } from './lean';

/**
 * Members of the order Semper and Hasenauer used on both court museums: rough drums and blocks below, smooth Ionic shafts built of
 * drums above, colonnettes beside the windows. Shapes from the photographs named in reference/landmarks/khm and nhm.
 */
export interface Style {
  key: 'khm' | 'nhm';
  /** smooth walls, single members, rough ground floor, carved work, its ground */
  wall: Mat;
  stone: Mat;
  tones: Mat[];
  rough: Mat;
  carved: Mat;
  ground: Mat;
  /** marble shafts, name tablets and gilding */
  marble: Mat;
  tablet: Mat;
  gold: Mat;
  wood: Mat;
  pane: Mat;
  slate: Mat;
  roof: Mat;
  lines: string[];
}

export const ZINC = '#93a59d';
export const ZINC_DARK = '#74877f';
export const PATINA = 'seam#a3bcae';
export const IRON = '#2b2d2c';
export const BRONZE = 'metal#46564c';
export const GRANITE = 'granite#a9a39a';

export const hash = (a: number, b: number) => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };
/** the same number for the same place on every front */
const tone = (s: Style, a: number, b: number) => s.tones[Math.floor(hash(a, b) * s.tones.length)];

/** the same thing in a mirror standing at x = 0 */
export function mirrored(p: Part): Part {
  const q = new Part();
  for (let i = 0; i < p.tint.length; i++) {
    const v = [0, 6, 3].map((k): V3 => [-p.pos[i * 9 + k], p.pos[i * 9 + k + 1], p.pos[i * 9 + k + 2]]);
    q.tri(p.tint[i], v[0], v[1], v[2], p.light[i]);
    q.like(p, i, true);
    const r = p.rooms[i];
    if (r) q.rooms[i] = [r[0], r[1], r[4], r[5], r[2], r[3]];
  }
  return q;
}

/** block with sloping edges and an uneven, bulging face */
export function boss(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, light = 1) {
  const e = Math.min(0.055, (x1 - x0) * 0.2);
  const [k, l] = [hash(x0 + z, y0), hash(y1, x1)];
  const o: V3[] = [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]];
  const f: V3[] = [[x0 + e, y0 + e, z + d], [x1 - e, y0 + e, z + d], [x1 - e, y1 - e, z + d], [x0 + e, y1 - e, z + d]];
  // dressed by hand: one corner of the face stands a little back
  const j = Math.floor(k * 4);
  f[j][2] -= 0.004 + 0.012 * l;
  for (let i = 0; i < 4; i++) p.quad(m, o[i], o[(i + 1) % 4], f[(i + 1) % 4], f[i], light);
  p.curve(() => { for (const i of [j, j + 2]) p.tri(m, f[(i + 1) % 4], f[(i + 2) % 4], f[(i + 3) % 4], light); });
}

/** the same for places seen from afar: face, soffit and one cheek */
export function slabFace(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, light = 1) {
  p.flat(m, x0, x1, y0, y1, z + d, light);
  p.quad(m, [x0, y1, z + d], [x1, y1, z + d], [x1, y1, z], [x0, y1, z], light * 1.05);
  p.quad(m, [x1, y0, z + d], [x1, y0, z], [x1, y1, z], [x1, y1, z + d], light * 0.92);
}

/** courses of rough blocks, left out at openings and wedge-shaped stones round them */
export function rustic(p: Part, s: Style, x0: number, x1: number, y0: number, y1: number, z: number, d: number, h: number, len: number, wins: Win[] = [], gap = 0.03) {
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const step = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * step + gap / 2, y0 + (r + 1) * step - gap / 2];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of wins) {
      if (b <= o.lo || a >= o.hi) continue;
      let w = o.w / 2;
      const c = o.hi - w;
      if (o.arch && a > c) w = Math.sqrt(Math.max(0, w * w - (a - c) ** 2));
      runs = runs.flatMap(([u, e]): Pt2[] => [[u, Math.min(e, o.x - w)], [Math.max(u, o.x + w), e]]).filter(([u, e]) => e - u > 0.08);
    }
    for (const [u, e] of runs) {
      const n = Math.max(1, Math.round((e - u) / len));
      const off = n > 1 && r % 2 ? 0.5 : 0;
      const cuts = [u, ...Array.from({ length: off ? n : n - 1 }, (_, i) => u + ((i + 1 - off) * (e - u)) / n), e];
      for (let i = 0; i + 1 < cuts.length; i++) boss(p, s.rough, cuts[i] + gap / 2, cuts[i + 1] - gap / 2, a, b, z, d, 0.93 + 0.13 * hash(r + y0 * 3, cuts[i] + z));
    }
  }
}

/** wedge stones round an arch, keystone left out */
export function wedges(p: Part, s: Style, x: number, y: number, r0: number, r1: number, z: number, d: number, n = 10) {
  for (let i = 0; i < n; i++) {
    const g = 0.012;
    const [a, b] = [(i / n) * Math.PI + g, ((i + 1) / n) * Math.PI - g];
    const at = (r: number, t: number): Pt2 => [x + Math.cos(t) * r, y + Math.sin(t) * r];
    const e = 0.05;
    const o = [at(r0, a), at(r1, a), at(r1, b), at(r0, b)];
    const f = [at(r0 + e, a + e / r0), at(r1 - e, a + e / r1), at(r1 - e, b - e / r1), at(r0 + e, b - e / r0)];
    const l = 0.94 + 0.12 * hash(i, x);
    for (let k = 0; k < 4; k++) {
      const j = (k + 1) % 4;
      p.quad(s.rough, [...o[k], z], [...o[j], z], [...f[j], z + d], [...f[k], z + d], l);
    }
    p.quad(s.rough, [...f[0], z + d], [...f[1], z + d], [...f[2], z + d], [...f[3], z + d], l);
  }
}

/** rough pilaster of the ground floor with moulded cap */
export function roughPier(p: Part, s: Style, x: number, w: number, y0: number, y1: number, z: number, d: number, n = 0) {
  const cap = y1 - 0.62;
  const rows = n || Math.round((cap - y0) / 0.58);
  for (let i = 0; i < rows; i++) {
    const [a, b] = [y0 + ((cap - y0) * i) / rows, y0 + ((cap - y0) * (i + 1)) / rows];
    boss(p, s.rough, x - w / 2, x + w / 2, a + 0.02, b - 0.02, z + d - 0.07, 0.07, 0.94 + 0.12 * hash(i, x + z));
    for (const e of [-1, 1]) p.quad(s.rough, [x + (e * w) / 2, a + 0.03, e > 0 ? z + d - 0.07 : z], [x + (e * w) / 2, a + 0.03, e > 0 ? z : z + d - 0.07], [x + (e * w) / 2, b - 0.03, e > 0 ? z : z + d - 0.07], [x + (e * w) / 2, b - 0.03, e > 0 ? z + d - 0.07 : z], 0.95);
  }
  // dark ground in the joints
  p.box(s.rough, x - w / 2 + 0.03, x + w / 2 - 0.03, y0, cap, z, z + d - 0.07, false, 0.8);
  pierCap(p, s.stone, x, w, cap, y1, z, d);
}
export function pierCap(p: Part, m: Mat, x: number, w: number, y0: number, y1: number, z: number, d: number) {
  const h = y1 - y0;
  p.run([[x - w / 2, z], [x - w / 2, z + d], [x + w / 2, z + d], [x + w / 2, z]], [[0, y0], [0.05, y0 + 0.02], [0.05, y0 + h * 0.14], [0, y0 + h * 0.18], [0, y0 + h * 0.5], [0.05, y0 + h * 0.55], [0.13, y0 + h * 0.76], [0.13, y1], [-0.2, y1]], m);
}

/** column of rough drums on a square block: Tuscan order of the porch */
export function roughColumn(p: Part, s: Style, x: number, z: number, y0: number, y1: number, r: number) {
  p.box(s.stone, x - r * 1.35, x + r * 1.35, y0, y0 + r * 0.4, z - r * 1.35, z + r * 1.35, true);
  spin(p, s.stone, [[r * 1.3, y0 + r * 0.4], [r * 1.34, y0 + r * 0.55], [r * 1.24, y0 + r * 0.72], [r * 1.05, y0 + r * 0.78]], x, z, 16);
  const [a, b] = [y0 + r * 0.78, y1 - r * 1.35];
  const n = Math.round((b - a) / 0.62);
  const seg = 16;
  // dark ground in the joints of the drums
  spin(p, s.rough, [[r * 0.98, a], [r * 0.98, a + (b - a) / 3], [r * 0.86, b]], x, z, seg);
  for (let i = 0; i < n; i++) {
    const [u, v] = [a + ((b - a) * i) / n + 0.02, a + ((b - a) * (i + 1)) / n - 0.02];
    const R = r * (1.05 - 0.13 * Math.max(0, (i / n - 0.33) / 0.67));
    // hammered surface: every corner stands out a little differently
    const at = (k: number, j: number): V3 => {
      const [t, e] = [(k / seg) * 2 * Math.PI, [0.95, 1, 1.01, 0.95][j] + (j % 3 ? (hash((k % seg) + i * 31, j + x) - 0.5) * 0.045 : 0)];
      return [x + Math.sin(t) * R * e, u + (v - u) * [0, 0.12, 0.88, 1][j], z + Math.cos(t) * R * e];
    };
    const l = 0.95 + 0.1 * hash(i, x);
    p.curve(() => { for (let k = 0; k < seg; k++) for (let j = 0; j < 3; j++) p.quad(s.rough, at(k, j), at(k + 1, j), at(k + 1, j + 1), at(k, j + 1), l); });
  }
  spin(p, s.stone, [[r * 0.9, b], [r, b + r * 0.08], [r, b + r * 0.16], [r * 0.9, b + r * 0.2], [r * 0.9, b + r * 0.6], [r * 1.02, b + r * 0.68], [r * 1.22, b + r * 0.98]], x, z, 16);
  p.box(s.stone, x - r * 1.34, x + r * 1.34, b + r * 0.98, y1, z - r * 1.34, z + r * 1.34, true);
}

/** Ionic capital for a shaft of radius 1 at the neck, foot at 0, 1.25 high; its back is only closed */
const caps = new Map<Mat, Part>();
function ionicCap(m: Mat): Part {
  let q = caps.get(m);
  if (q) return q;
  caps.set(m, (q = new Part()));
  spin(q, m, [[1, -0.1], [1.1, -0.04], [1, 0.05], [1.3, 0.52]], 0, 0, 12);
  for (const s of [-1, 1] as const) {
    curl(q, m, s * 1.24, 0.44, 1.08, 0.5, s, 0.16, 1.7);
    // rolled cushion with a belt
    q.curve(() => {
      const n = 6;
      const ring = (z: number, r: number) => Array.from({ length: n + 1 }, (_, i): V3 => [s * 1.24 + Math.cos((i / n) * 2 * Math.PI) * r, 0.44 + Math.sin((i / n) * 2 * Math.PI) * r, z]);
      const rows = [[1.1, 0.49], [0, 0.35], [-1.1, 0.49]].map(([z, r]) => ring(z, r));
      for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) q!.quad(m, rows[j][i], rows[j + 1][i], rows[j + 1][i + 1], rows[j][i + 1]);
    });
  }
  q.box(m, -1.24, 1.24, 0.62, 0.94, -1.1, 1.14, true);
  for (let i = -1; i < 2; i++) bead(q, m, i * 0.42, 0.5, 1.08, 0.17, 0.19, 0.14);
  // garland under the eyes, slab with moulded edge
  q.run([[-1.42, 1.3], [1.42, 1.3], [1.42, -1.3], [-1.42, -1.3]], [[0, 0.94], [0.1, 1.12], [0.1, 1.25]], m, true);
  q.box(m, -1.5, 1.5, 1.2, 1.25, -1.36, 1.38);
  bead(q, m, 0, 1.06, 1.34, 0.2, 0.18, 0.14);
  return q;
}

/** smooth Ionic column built of drums whose stones differ a little */
export function column(p: Part, s: Style, x: number, z: number, y0: number, y1: number, r: number, back = true) {
  const k = r * 0.87;
  const top = y1 - k * 1.25;
  p.box(s.stone, x - r * 1.4, x + r * 1.4, y0, y0 + r * 0.36, back ? z - r * 1.4 : z, z + r * 1.4, back);
  const half = back ? 0 : 2;
  const seg = back ? 16 : 11;
  spin(p, s.stone, [[r * 1.28, y0 + r * 0.36], [r * 1.38, y0 + r * 0.5], [r * 1.26, y0 + r * 0.68], [r * 1.13, y0 + r * 0.78], [r * 1.22, y0 + r * 0.94], [r * 1.04, y0 + r * 1.1], [r, y0 + r * 1.3]], x, z, seg, half);
  const a = y0 + r * 1.3;
  const n = 6;
  const R = (t: number) => r * (t < 0.33 ? 1 : 1 - 0.13 * ((t - 0.33) / 0.67) ** 1.5);
  for (let i = 0; i < n; i++) {
    const [u, v] = [i / n, (i + 1) / n];
    const [f, g] = [a + (top - a) * u, a + (top - a) * v];
    spin(p, tone(s, i + 0.5, x * 1.7 + z), [[R(u), f], [R(v), g]], x, z, seg, half);
  }
  p.add(ionicCap(s.stone), x, top, z, 0, k);
}

/** flat Ionic pilaster of blocks */
export function pilaster(p: Part, s: Style, x: number, w: number, y0: number, y1: number, z: number, d: number) {
  const k = w / 2.15;
  p.run([[x - w / 2, z], [x - w / 2, z + d], [x + w / 2, z + d], [x + w / 2, z]], [[0.12, y0], [0.12, y0 + 0.16], [0.08, y0 + 0.17], [0.11, y0 + 0.24], [0.07, y0 + 0.31], [0.04, y0 + 0.36], [0.06, y0 + 0.43], [0, y0 + 0.5]], s.stone);
  const [a, b] = [y0 + 0.5, y1 - k * 1.2];
  for (let i = 0; i < 6; i++) p.box(tone(s, i, x + 9), x - w / 2, x + w / 2, a + ((b - a) * i) / 6 + 0.006, a + ((b - a) * (i + 1)) / 6 - 0.006, z, z + d);
  p.box(s.stone, x - w * 0.52, x + w * 0.52, b - 0.02, b + 0.07, z, z + d + 0.04);
  p.box(s.stone, x - w * 0.5, x + w * 0.5, b, y1 - 0.1, z, z + d + 0.02);
  for (const e of [-1, 1] as const) curl(p, s.stone, x + e * w * 0.5, b + k * 0.44, z + d * 0.6, k * 0.46, e, d * 0.4 + 0.07, 1.6);
  p.box(s.stone, x - w * 0.5, x + w * 0.5, b + k * 0.6, b + k * 0.9, z, z + d + 0.08);
  for (let i = -1; i < 2; i++) bead(p, s.stone, x + i * w * 0.18, b + k * 0.46, z + d + 0.03, 0.06, 0.09, 0.05);
  p.box(s.stone, x - w * 0.66, x + w * 0.66, y1 - k * 0.3, y1, z, z + d + 0.12);
}

/** slim shaft with a leaf capital beside a window */
export function colonnette(p: Part, s: Style, m: Mat, x: number, z: number, y0: number, y1: number, r: number) {
  p.box(s.stone, x - r * 1.5, x + r * 1.5, y0, y0 + 0.07, z - r * 1.5, z + r * 1.5);
  const c = y1 - r * 2.4;
  spin(p, s.stone, [[r * 1.4, y0 + 0.07], [r * 1.35, y0 + 0.16], [r, y0 + 0.27]], x, z, 7, 1.9);
  spin(p, m, [[r, y0 + 0.27], [r * 0.88, c]], x, z, 7, 1.9);
  spin(p, s.carved, [[r * 1.08, c], [r * 0.95, c + r * 1.1], [r * 1.3, c + r * 1.95]], x, z, 7, 1.9);
  for (const [n, h, o, t] of [[3, 1.5, 0.75, 0.5]]) for (let i = 0; i < n; i++) {
    const a = ((i + t) / n - 0.5) * Math.PI * 1.3;
    leaf(p, s.carved, x, c + r * 0.2, z + r * 0.86, r * 0.8, r * h, r * o, a, x, z);
  }
  p.box(s.stone, x - r * 1.45, x + r * 1.45, y1 - r * 0.42, y1, z - r * 1.4, z + r * 1.45);
}

/** round shield with a head or a flower in a laurel ring */
export function roundel(p: Part, s: Style, x: number, y: number, z: number, r: number, face = true) {
  plate(p, s.ground, x, y, r * 0.88, z + 0.03);
  laurel(p, s.carved, x, y, z, r * 0.9, r * 0.14);
  if (face) head(p, s.carved, x, y, z + 0.03, r * 1.3);
  else rosette(p, s.carved, x, y, z + 0.03, r * 0.66, 0.1);
}

/** tablet of red marble in a moulded frame; `line` in gilt letters when the name is known */
export function tablet(p: Part, s: Style, x: number, y: number, z: number, w: number, h: number, line = '') {
  p.box(s.stone, x - w / 2 - 0.09, x + w / 2 + 0.09, y - h / 2 - 0.08, y + h / 2 + 0.08, z, z + 0.05);
  p.box(s.tablet, x - w / 2, x + w / 2, y - h / 2, y + h / 2, z + 0.05, z + 0.07);
  for (const e of [-1, 1]) {
    p.box(s.stone, x + e * (w / 2 + 0.06) - 0.03, x + e * (w / 2 + 0.06) + 0.03, y - h / 2 - 0.08, y + h / 2 + 0.08, z + 0.05, z + 0.1);
    p.box(s.stone, x - w / 2 - 0.09, x + w / 2 + 0.09, y + e * (h / 2 + 0.05) - 0.03, y + e * (h / 2 + 0.05) + 0.03, z + 0.05, z + 0.1);
  }
  const rows = line ? line.split('/') : [];
  const k = rows.length > 1 ? h / rows.length : h;
  const t = rows.length > 1 ? Math.min(0.6 * k, 0.2) : Math.min(0.52 * h, 0.22);
  rows.forEach((l, i) => fitted(p, s.gold, l, x, y + h / 2 - (i + 0.5) * k - t / 2, t, z + 0.07, 0.015, w * 0.9));
}

/** raised capitals the kit's alphabet lacks, put together from those it has */
function glyph(m: Mat, c: string, h: number, d: number): Part {
  const q = new Part();
  const dots = (w: number) => { for (const s of [-1, 1]) q.box(m, s * w - h * 0.055, s * w + h * 0.055, h * 1.1, h * 1.22, 0, d); };
  if (c === 'Ö' || c === 'Ü') { q.text(m, c === 'Ö' ? 'O' : 'U', 0, 0, h, 0, d, 6.4, true); dots(h * 0.16); }
  else if (c === '8') { q.text(m, 'O', 0, 0, h * 0.56, 0, d, 5.4, true); q.text(m, 'O', 0, h * 0.5, h * 0.5, 0, d, 5.4, true); }
  else if (c === 'Æ') {
    // the A leans into the upright of the E
    const [a, e] = [spread('A', h), spread('E', h)];
    q.text(m, 'A', -e * 0.36, 0, h, 0, d, 6.4, true);
    q.text(m, 'E', a * 0.36, 0, h, 0, d, 6.4, true);
  } else q.text(m, c, 0, 0, h, 0, d, 6.4, true);
  return q;
}
/** single letter of any kind, centred on x */
export const letter = (p: Part, m: Mat, c: string, x: number, y: number, h: number, z: number, d: number) => p.add(glyph(m, c, h, d), x, y, z);

/** width of a line of raised capitals */
const spread = (line: string, h: number): number => { const q = new Part(); q.text('#000000', line, 0, 0, h, 0, 0); return width(q); };
const width = (q: Part): number => { let r = 0; for (let i = 0; i < q.pos.length; i += 3) r = Math.max(r, q.pos[i]); return 2 * r; };
/** capitals centred on x, narrower where `fit` asks for it */
export function fitted(p: Part, m: Mat, line: string, x: number, y: number, h: number, z: number, d: number, fit = 1e9) {
  const q = new Part();
  const gap = h * 0.17;
  let at = 0;
  const put = (one: Part) => { const w = width(one); q.add(one, at + w / 2, 0, 0); at += w + gap; };
  for (const bit of line.split(/([ÖÜÆ8])/)) {
    if (!bit) continue;
    if (/[ÖÜÆ8]/.test(bit)) { put(glyph(m, bit, h, d)); continue; }
    // blanks at the joints with a composed letter would be lost
    at += (bit.length - bit.trimStart().length) * h * 0.4;
    if (!bit.trim()) continue;
    const one = new Part();
    one.text(m, bit.trim(), 0, 0, h, 0, d, 6.4, true);
    put(one);
    at += (bit.length - bit.trimEnd().length) * h * 0.4;
  }
  at -= gap;
  const k = Math.min(1, fit / at);
  for (let i = 0; i < q.pos.length; i += 3) q.pos[i] = (q.pos[i] - at / 2) * k;
  p.add(q, x, y, z);
}
