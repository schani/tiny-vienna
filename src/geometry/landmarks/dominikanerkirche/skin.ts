import { type Mat, type Part, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';

/** Stone, plaster and windows of church and convent. All of it faces +z; heights are model heights, the street lies at 0.2. */

/** limestone of the front: warm beige with paler and more yellow blocks */
export const STONE: Mat = 'limestone#d5cab4';
const BLOCKS: Mat[] = ['limestone#d5cab4', 'limestone#d9cfbb', 'limestone#d2c5aa', 'limestone#d7ccb6', 'limestone#d1c6b0', 'limestone#dad2bf', 'limestone#d4c7ab', 'limestone#cec2aa'];
export const CARVED: Mat = 'limestone#cfc5b0';
export const SHADE: Mat = '#b3a78f';
export const PLASTER: Mat = 'plaster#e3dbca';
/** foot of the front, rain-worn */
export const FOOT: Mat = 'limestone#c4b89d';
const FOOTS: Mat[] = ['limestone#c6ba9f', 'limestone#beb196', 'limestone#cabfa7', 'limestone#c2b59b', 'limestone#bbae93'];
export const JOINT: Mat = '#aa9e86';
export const COPPER: Mat = 'metal#6f9c88';
export const GREEN: Mat = 'seam#8db3a0';
export const IRON: Mat = '#2f302e';
export const GOLD: Mat = 'metal#cda23c';
/** plastered sides and convent */
export const WHITE: Mat = '#e2dcce';
export const LIME: Mat = '#d9d3c4';
export const SASH: Mat = '#ebeae4';
export const GLASS = '#46525a';
export const TILE: Mat = 'tile#97604d';
export const OLD_TILE: Mat = 'tile#6d5145';
export const GUTTER: Mat = 'metal#5d6462';

export const pick = (a: number, b: number) => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };

/** wall with openings in several rows: cut into storeys, one for each row */
export function pierced(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, wins: Win[], z = 0, depth = 0.1) {
  const rows: { lo: number; hi: number; list: Win[] }[] = [];
  for (const o of [...wins].sort((a, b) => a.lo - b.lo)) {
    const r = rows[rows.length - 1];
    if (r && o.lo < r.hi + 0.02) { r.hi = Math.max(r.hi, o.hi); r.list.push(o); } else rows.push({ lo: o.lo, hi: o.hi, list: [o] });
  }
  if (!rows.length) return p.wall(m, x0, x1, y0, y1, [], z, depth);
  rows.forEach((r, i) => p.wall(m, x0, x1, i ? (rows[i - 1].hi + r.lo) / 2 : y0, i + 1 < rows.length ? (r.hi + rows[i + 1].lo) / 2 : y1, r.list, z, depth));
}

/** wall of hewn blocks, each a little different in tone, with fine joints between them */
export function hewn(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, tones: 'front' | 'foot' = 'front', h = 0.46, long = 1.0) {
  const list = tones === 'front' ? BLOCKS : FOOTS;
  const n = Math.max(1, Math.round((y1 - y0) / h));
  const w = x1 - x0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + ((y1 - y0) * i) / n, y0 + ((y1 - y0) * (i + 1)) / n];
    const k = Math.max(1, Math.round(w / long + (pick(i + x0, y0) - 0.5) * 0.8));
    const cuts = [x0];
    for (let j = 1; j < k; j++) cuts.push(x0 + (w * (j + (pick(i * 3.1 + x0, j + y0) - 0.5) * 0.5 + (i % 2 ? 0.2 : -0.2))) / k);
    cuts.push(x1);
    for (let j = 0; j + 1 < cuts.length; j++) p.flat(list[Math.floor(pick(cuts[j] * 2.3 + i, a + z) * list.length)], cuts[j], cuts[j + 1], a, b, z);
    p.detail(0.05, () => {
      if (i) p.flat(JOINT, x0, x1, a - 0.006, a + 0.006, z + 0.004);
      for (const c of cuts.slice(1, -1)) p.flat(JOINT, c - 0.005, c + 0.005, a + 0.006, b - 0.006, z + 0.004);
    });
  }
}

/** box without back whose front is hewn */
export function pier(p: Part, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tones: 'front' | 'foot' = 'front') {
  hewn(p, x0, x1, y0, y1, z1, tones);
  const m = tones === 'front' ? STONE : FOOT;
  p.quad(m, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], 0.95);
  p.quad(m, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 0.95);
  p.quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]);
}

/** hollow of a round-headed niche behind an opening in the wall at z; r of its plan follows from the width, d is its depth */
export function hollow(p: Part, m: Mat, o: Win, z: number, d: number, n = 14) {
  const r = o.w / 2;
  const top = o.hi - r;
  const at = (i: number): Pt2 => { const a = Math.PI * (1 - i / n); return [o.x + Math.cos(a) * r, z - Math.sin(a) * d]; };
  p.curve(() => {
    for (let i = 0; i < n; i++) {
      const [a, b] = [at(i), at(i + 1)];
      const f = 0.72 + 0.2 * Math.abs((i + 0.5) / n - 0.5);
      p.quad(m, [a[0], o.lo, a[1]], [b[0], o.lo, b[1]], [b[0], top, b[1]], [a[0], top, a[1]], f);
      p.tri(m, [o.x, o.lo, z], [b[0], o.lo, b[1]], [a[0], o.lo, a[1]], 0.95);
    }
  });
  // quarter of a dome: rings from the springing line up to the arch
  const k = 7;
  const q = (i: number, j: number): [number, number, number] => {
    const [a, b] = [Math.PI * (1 - i / n), (j / k) * (Math.PI / 2)];
    const [c, s] = [Math.cos(a) * r, Math.sin(a)];
    return [o.x + c, top + Math.sin(b) * s * r, z - Math.cos(b) * s * d];
  };
  p.curve(() => { for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) p.quad(m, q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1), 0.74); });
}

/** curved outline cut out of a slab: front, edge all round and back */
export function slab(p: Part, m: Mat, o: Pt2[], z0: number, z1: number, face: (z: number) => void) {
  face(z1);
  p.curve(() => o.forEach((a, i) => { const b = o[(i + 1) % o.length]; p.quad(m, [...a, z1], [...a, z0], [...b, z0], [...b, z1], 0.95); }));
}

/** moulding [z, height] carried along a sloping line from a to b, with ends closed as far back as `back` */
export function rake(p: Part, m: Mat, a: Pt2, b: Pt2, prof: Pt2[], back?: number) {
  const s = b[0] > a[0] ? 1 : -1;
  for (let i = 0; i + 1 < prof.length; i++) {
    const [[z0, h0], [z1, h1]] = [prof[i], prof[i + 1]];
    const q: [number, number, number][] = [[a[0], a[1] + h0, z0], [b[0], b[1] + h0, z0], [b[0], b[1] + h1, z1], [a[0], a[1] + h1, z1]];
    if (s > 0) p.quad(m, q[0], q[1], q[2], q[3]); else p.quad(m, q[1], q[0], q[3], q[2]);
  }
  const end: Pt2[] = back === undefined ? prof : [...prof, [back, prof[prof.length - 1][1]], [back, prof[0][1]]];
  for (const [c, k] of [[a, -s], [b, s]] as [Pt2, number][]) for (let i = 1; i + 1 < end.length; i++) {
    const v = [end[0], end[i], end[i + 1]].map(([z, h]): [number, number, number] => [c[0], c[1] + h, z]);
    if (k < 0) p.tri(m, v[0], v[1], v[2]); else p.tri(m, v[0], v[2], v[1]);
  }
}

/** white casement of the convent: two wings of three panes each, rebated frame, plastered surround and sill */
export function sash(p: Part, o: Win, z: number, rows = 3, room = true) {
  p.pane(o, z, SASH, 1, 1, 0.07, GLASS);
  p.box(SASH, o.x - 0.045, o.x + 0.045, o.lo + 0.05, o.hi - 0.05, z, z + 0.09);
  p.detail(0.045, () => {
    for (let i = 1; i < rows; i++) {
      const y = o.lo + ((o.hi - o.lo) * i) / rows;
      const t = i === rows - 1 ? 0.035 : 0.018;
      p.box(SASH, o.x - o.w / 2 + 0.06, o.x + o.w / 2 - 0.06, y - t, y + t, z, z + (i === rows - 1 ? 0.08 : 0.055));
    }
  });
  // curtains behind some of them
  if (room && pick(o.x * 1.3 + o.lo, o.w) < 0.3) for (const s of [-1, 1]) {
    const [a, b] = [o.x + s * (o.w / 2 - 0.07), o.x + s * (o.w * 0.18)];
    p.flat('#dcdad2', Math.min(a, b), Math.max(a, b), o.lo + 0.08, o.hi - 0.08, z + 0.01, 0.9);
  }
}

/** flat plaster band round an opening and its stone sill */
export function trim(p: Part, m: Mat, o: Win, z: number, w = 0.14, d = 0.03, sill: Mat | null = SHADE) {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  p.box(m, l - w, l, o.lo, o.hi + w, z, z + d + 0.001);
  p.box(m, r, r + w, o.lo, o.hi + w, z, z + d + 0.001);
  p.box(m, l, r, o.hi, o.hi + w, z, z + d + 0.001);
  if (sill) p.box(sill, l - w - 0.05, r + w + 0.05, o.lo - 0.1, o.lo, z, z + 0.14);
}

/** pipe from the gutter to the ground with its brackets */
export function pipe(p: Part, x: number, y0: number, y1: number, z: number, m: Mat = GUTTER, r = 0.06) {
  p.limb(m, [x, y0, z + r + 0.04], [x, y1, z + r + 0.04], r, r, 8);
  p.detail(0.06, () => { for (let y = y0 + 1; y < y1; y += 2.1) p.box(m, x - r - 0.02, x + r + 0.02, y, y + 0.05, z, z + r * 2 + 0.06); });
}
