import type { Pt2 } from '../../../types';
import { Part, type V3 } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { festoon, leaf, mask, rosette } from '../../heroes/ringOrnament';
import { blocks, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { base, bowed, carve, none, placed, plateOf, share } from './ringKit';
import { deep, eaves, round, stoneBalcony, window, type Dress } from './textilKit';

/**
 * Bärringer Hof, Salzgries 11–13 on Fischerstiege: cream house with a cut corner, on it the arms of the town of Bärringen over two dolphins; gates between ornate small windows with a balcony over each.
 * Its right half has the same two lower storeys and a plain brown wall over them.
 */
const S = 'baerringer', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2], TOP = 28.86, G = 8.05;
const M = { wall: '#bdb9aa', trim: '#c1bdaf', low: '#b7b3a4', shade: '#8f8b7e', crest: '#78766f', foot: '#8e8a83', brown: '#716b65', brownTrim: '#7c766f', clad: '#434143', sash: 'sash#cfcec8', dark: 'sash#2e2b2a', teal: '#3f5f5c', iron: 'iron#2b2c2d' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const shut = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), null]));

/** kinds of windows in the mezzanine: arched, three lights wide, small and ornate over a gate, at the corner */
interface Low { x: number; as: 'arch' | 'wide' | 'gate' | 'corner'; way?: 'gate' | 'shop' | 'door' }
const W = { arch: 1.42, wide: 3.36, gate: 0.92, corner: 1.95 }, B = { arch: 1.7, wide: 3.5, gate: 1.62, corner: 2.1 };
const lower = (L: number, list: readonly Low[], clad: number, seed: number) => base([{ a: 0, b: L, top: G, split: 4.95, wall: M.low, trim: M.trim, course: 0, holes: list.flatMap(({ x, as }): Hole[] => [{ x, w: B[as], lo: -0.5, hi: 3.98, arch: false, as: 'none', open: true, ring: 0 }, { x, w: W[as], lo: as === 'gate' ? 5.85 : 5.13, hi: as === 'gate' ? 7.5 : 7.76, arch: false, as: 'none', open: true, ring: 0 }]) }], (q) => {
  const m = M.trim, n = 17, h = (G - 0.98) / n; for (let k = 0; k < n; k++) { const y = 0.98 + k * h, to = y < 4.8 && clad < L ? clad : L; if (to > 0.05) blocks(q, M.low, 0.01, to - 0.01, y + 0.02, y + h - 0.02, h, 0, 0.09, { len: 4, wins: list.flatMap(({ x, as }) => [{ x, w: B[as] + 0.2, lo: -1, hi: 4.92 }, { x, w: as === 'gate' ? 2.9 : W[as] + 0.24, lo: 4.9, hi: as === 'gate' ? 8.2 : 7.95 }]) }); }
  { const cut = [0, ...list.flatMap(({ x, as }) => [x - B[as] / 2, x + B[as] / 2]), L]; for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] - cut[i] > 0.02) { const c = cut[i] >= clad - 0.01; q.box(c ? M.clad : M.foot, cut[i], cut[i + 1], -1.4, 0.94, -0.28, 0.13); if (c) { q.box(M.clad, cut[i], cut[i + 1], 0.94, 4.0, -0.28, 0.1); if (i / 2 >= list.length - 1) for (let y = 0.6; y < 3.9; y += 0.48) q.box('#4b494b', cut[i] + 0.02, cut[i + 1] - 0.02, y, y + 0.4, 0, 0.16); } } }
  if (clad < L) { q.box(M.clad, clad, L, 3.98, 4.74, 0, 0.1); q.run([[clad, 0], [clad, 0.02], [L, 0.02], [L, 0]], [[0.08, 4.68], [0.14, 4.7], [0.18, 4.8], [0.02, 4.88]], M.clad); }
  list.forEach(({ x, as, way }, i) => {
    const w = B[as] / 2, u = W[as] / 2, z = -0.26, dark = x > clad;
    // ground floor: shops with a bar and coloured glass over it, gates
    if (way === 'gate') { q.box(M.dark, x - w, x + w, -0.8, 3.98, z - 0.1, z); at(q, x, z, (t) => { t.box(M.dark, -w, w, 2.9, 3.05, 0, 0.1); t.box(M.dark, -0.05, 0.05, 0, 2.9, 0, 0.08); for (const s of [-1, 1]) for (const [a, b] of [[0.12, 0.8], [0.95, 2.75]]) panel(t, M.dark, s * w * 0.5 - w * 0.4, s * w * 0.5 + w * 0.4, a, b, 0, 0.07, 0.05);
      for (const side of [-1, 1]) {
        const c = side * 0.093;
        t.box('metal#735334', c - 0.029, c + 0.029, 0.95, 1.23, -0.26, -0.235);
        t.box('metal#9f7c47', c - 0.016, c + 0.016, 1.05, 1.09, -0.235, -0.150);
        t.box('metal#bd9858', c - 0.055, c + 0.055, 1.05, 1.09, -0.150, -0.125);
      }
      t.pane({ x: 0, w: 2 * w - 0.2, lo: 3.15, hi: 3.9 }, 0.02, M.dark, 2, 1, 0.07, '#39403f'); }); q.box(M.foot, x - w, x + w, -1.2, 0.02, z - 0.1, 0.05); }
    else { const door = way === 'door', y0 = door ? 0.03 : 0.5; q.box(M.foot, x - w, x + w, -1.2, y0 - 0.02, z - 0.1, door ? 0.02 : 0.06); q.shop('home', x - w, x + w, y0, 2.22, z, { frame: M.dark, seed: seed + i, door }); q.box(M.dark, x - w, x + w, 2.22, 2.3, z - 0.05, z + 0.08); q.box(dark ? '#38393a' : M.teal, x - w, x + w, 2.3, 2.7, z - 0.02, z + 0.03); q.box(M.dark, x - w, x + w, 2.7, 2.8, z - 0.05, z + 0.1); q.pane({ x, w: 2 * w, lo: 2.8, hi: 3.98 }, z, M.dark, as === 'wide' ? 4 : 3, 1, 0.07, dark ? '#39403f' : '#3d5b58'); if (as === 'wide') for (const s of [-1, 1]) q.box(M.dark, x + s * w * 0.42 - 0.04, x + s * w * 0.42 + 0.04, y0, 2.25, z - 0.02, z + 0.07); }
    if (as !== 'gate') {
      if (!dark) for (const s of [-1, 1]) { const o: Pt2[] = [[s * w, 3.62], [s * w, 4.0], [s * (w - 0.24), 4.0], [s * (w - 0.18), 3.76]]; at(q, x, 0, (t) => t.prism(m, s < 0 ? o : o.reverse(), -0.2, 0.04)); }
      q.pane({ x, w: 2 * u, lo: 5.13, hi: 7.76 }, -0.22, M.sash, as === 'wide' ? 4 : 2, 0, 0.09, '#454b4c'); q.box(M.sash, x - 0.07, x + 0.07, 5.13, 7.7, -0.2, -0.08); at(q, x, 0, (t) => bowed(t, M.low, u, 7.77, as === 'wide' ? 0.62 : 0.52, -0.24, 0.02)); q.box(M.iron, x - u, x + u, 5.72, 5.75, -0.1, -0.07);
      { const p = (r: number): Pt2[] => [[-u - r, 7.18], [-u * 0.86 - r * 0.8, 7.54 + r * 0.5], [-u * 0.5 - r * 0.3, 7.72 + r], [0, 7.77 + r], [u * 0.5 + r * 0.3, 7.72 + r], [u * 0.86 + r * 0.8, 7.54 + r * 0.5], [u + r, 7.18]]; const a = p(0.02), b = p(0.18); at(q, x, 0, (t) => { for (let k = 0; k + 1 < a.length; k++) t.prism(m, [b[k], b[k + 1], a[k + 1], a[k]].reverse(), 0, 0.07); for (const s of [-1, 1]) t.box(m, s * (u + 0.1) - 0.08, s * (u + 0.1) + 0.08, 5.13, 7.18, 0, 0.07); }); }
      q.box(m, x - u - 0.2, x + u + 0.2, 5.0, 5.13, 0, 0.17); if (!dark) { q.box(M.low, x - w, x + w, 4.0, 4.98, 0, 0.03); panel(q, m, x - u - 0.02, x + u + 0.02, 4.26, 4.84, 0.03, 0.06, 0.04); }
      if (as === 'wide') for (const s of [-1, 1]) stamp(q, 'baerringer bracket', x + s * 2.26, 0, 0.05, (t) => { scroll(t, m, 0, 7.2, 7.95, 0, 0.26, 0.34); mask(t, m, 0, 7.34, 0.2, 0.3); t.detail(0.09, () => leaf(t, m, [0, 7.2], [0, 6.7], 0.26, 0.05, 0.1, 0, true)); });
    } else at(q, x, 0, (t) => {
      // small window with a round hood on brackets, a pendant with a shield on each side, over the ledge of the gate
      t.box(m, -1.42, 1.42, 4.0, 4.6, 0, 0.1); panel(t, m, -1.0, 1.0, 4.14, 4.5, 0.1, 0.05, 0.04); t.run([[-1.5, 0], [-1.5, 0.12], [1.5, 0.12], [1.5, 0]], [[0, 4.56], [0.06, 4.6], [0.1, 4.7], [0.24, 4.76], [0.28, 4.88], [-0.1, 4.96]], m);
      t.pane({ x: 0, w: 0.92, lo: 5.85, hi: 7.5 }, -0.22, M.sash, 2, 1, 0.08, '#454b4c'); panel(t, m, -0.68, 0.68, 5.72, 7.72, 0, 0.2, 0.08); t.box(m, -0.8, 0.8, 5.58, 5.72, 0, 0.16); t.box(m, -0.72, 0.72, 4.96, 5.58, 0, 0.05);
      for (const s of [-1, 1]) { scroll(t, m, s * 0.82, 7.2, 7.86, 0, 0.32, 0.2); stamp(t, 'baerringer pendant', s * 1.22, 0, 0.02, (c) => { c.box(m, -0.16, 0.16, 7.36, 7.44, 0, 0.16); c.detail(0.09, () => { leaf(c, m, [0, 7.0], [0, 7.4], 0.2, 0.04, 0.1, 0, true); leaf(c, m, [-0.02, 6.2], [-0.2, 5.84], 0.18, 0.02, 0.08, 0, true); leaf(c, m, [0.02, 6.2], [0.2, 5.84], 0.18, 0.02, 0.08, 0, true); }); c.ball(m, [0, 6.52, 0.02], [0.21, 0.34, 0.13], 9); mask(c, m, 0, 6.98, 0.04, 0.22); c.box(m, -0.24, 0.24, 6.84, 6.9, 0, 0.12); }); }
      const e = 1.1, arc = (r: number): Pt2[] => Array.from({ length: 7 }, (_, k): Pt2 => { const v = -1 + (k * 2) / 6; return [v * (e + r * 0.4), 7.86 + r + 0.5 * (1 - v * v)]; }); const a = arc(0), b = arc(0.17); for (let k = 0; k < 6; k++) t.prism(m, [a[k], a[k + 1], b[k + 1], b[k]], 0, 0.42); t.prism(m, [[-e, 7.84], [e, 7.84], ...a.slice().reverse()], 0, 0.1); t.box(m, -e - 0.06, e + 0.06, 7.76, 7.88, 0, 0.36); t.detail(0.09, () => { mask(t, m, 0, 8.08, 0.12, 0.34); for (const s of [-1, 1]) leaf(t, m, [s * 0.16, 7.98], [s * 0.72, 8.0], 0.24, 0.1, 0.08, 0.04, true); });
    });
  });
  if (clad >= L) deep(q, M.foot, 0, 0.02, 0.1);
});

const D2: Dress = { h: 0.52, lo: 13.8, hi: 16.15, f: [0.17, 0.06], con: 0.66, top: 17.46, out: 0.42, rise: 0.7 };
/** hood that swings up in the middle, over a carved field with a scroll */
const swung = (q: Part, x: number, y: number, wide = 1, field = true): void => stamp(q, `baerringer swung ${y}${wide}${field}`, x, 0, 0, (t) => {
  const m = M.trim, p = (r: number): Pt2[] => [[-1.0, 0], [-0.72, 0], [-0.5, 0.26], [-0.36, 0.42], [0, 0.5], [0.36, 0.42], [0.5, 0.26], [0.72, 0], [1.0, 0]].map(([a, b]): Pt2 => [a * wide, y + b * wide + r]), a = p(0), b = p(0.1), c = p(0.2);
  for (let k = 0; k + 1 < a.length; k++) { t.prism(m, [a[k], a[k + 1], b[k + 1], b[k]], 0, 0.24); t.prism(m, [b[k], b[k + 1], c[k + 1], c[k]], 0, 0.36); } t.prism(M.wall, [[-0.7 * wide, y - 0.62], [0.7 * wide, y - 0.62], ...a.slice(1, -1).reverse()], 0, 0.06);
  scroll(t, m, 0, y - 0.55 * wide, y + 0.42 * wide, 0.06, 0.24, 0.24 * wide); if (field) t.detail(0.09, () => { for (const s of [-1, 1]) { leaf(t, m, [s * 0.14, y - 0.28], [s * 0.66 * wide, y - 0.34], 0.26, 0.05, 0.08, s * 0.06, true); leaf(t, m, [s * 0.14, y - 0.05], [s * 0.46 * wide, y + 0.12], 0.22, 0.05, 0.08, s * 0.05, true); } });
});
const rings = (q: Part, x: number): void => stamp(q, 'baerringer rings', x, 0, 0, (t) => { const m = M.trim; t.box(m, -0.74, 0.74, 13.18, 13.72, 0, 0.1); panel(t, m, -0.6, 0.6, 13.24, 13.66, 0.1, 0.04, 0.03); t.detail(0.07, () => { for (let k = 0; k < 4; k++) t.arc(m, -0.375 + k * 0.25, 13.45, 0.1, 0.15, 0.1, 0.13, 0, Math.PI * 2, 10); }); t.box(m, -0.8, 0.8, 13.72, 13.82, 0, 0.17); });
/** storeys over the belt; `X`: axes, `flatHead`: windows of the first storey that are square, `balcony`: axis with one */
const upper = (L: number, X: readonly number[], flatHead: readonly number[], balcony?: number, brown: readonly number[] = []) => (q: Part): void => {
  const m = M.trim; X.forEach((x, i) => {
    window(q, m, x, D2); at(q, x, 0, (t) => { t.detail(0.09, () => { mask(t, m, 0, 16.76, 0.05, 0.34); for (const s of [-1, 1]) { leaf(t, m, [s * 0.16, 16.6], [s * 0.6, 16.82], 0.26, 0.04, 0.08, s * 0.06, true); leaf(t, m, [s * 0.14, 16.9], [s * 0.44, 17.12], 0.2, 0.04, 0.07, 0, true); } leaf(t, m, [0, 17.45], [0, 17.95], 0.34, 0.14, 0.08, 0, true); }); }); if (i !== balcony) rings(q, x);
    stamp(q, 'baerringer third', x, 0, 0, (t) => { panel(t, m, -0.68, 0.68, 18.2, 20.66, 0, 0.17, 0.05); t.box(m, -0.86, 0.86, 18.08, 18.24, 0, 0.18); for (const s of [-1, 1]) t.box(m, s * 0.8 - 0.1, s * 0.8 + 0.1, 20.4, 21.5, 0, 0.09); }); swung(q, x, 21.5);
    stamp(q, 'baerringer fourth', x, 0, 0, (t) => { panel(t, m, -0.66, 0.66, 23.0, 25.22, 0, 0.17, 0.05); t.box(m, -0.74, 0.74, 22.88, 23.0, 0, 0.12); t.prism(m, [[-0.12, 25.05], [0.12, 25.05], [0.2, 25.6], [-0.2, 25.6]], 0, 0.13); t.box(m, -0.84, 0.84, 25.22, 25.34, 0, 0.13); carve(t, m, 0, 26.5, 0.56, 0.5, 0.05, true); for (const s of [-1, 1]) { scroll(t, m, s * 0.82, 26.05, 27.1, 0.04, 0.46, 0.26); t.box(m, s * 0.82 - 0.18, s * 0.82 + 0.18, 25.92, 26.05, 0, 0.12); } });
    if (flatHead.includes(i)) stamp(q, 'baerringer square', x, 0, 0, (t) => { panel(t, m, -0.7, 0.7, 9.72, 11.86, 0, 0.18, 0.06); t.prism(m, [[-0.14, 11.66], [0.14, 11.66], [0.24, 12.42], [-0.24, 12.42]], 0, 0.2); t.box(m, -0.86, 0.86, 12.0, 12.1, 0, 0.12); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, m, [s * 0.24, 12.24], [s * 0.78, 12.26], 0.24, 0.02, 0.08, s * 0.05, true); }); });
  });
  // round-headed windows of the first storey between flat piers of blocks
  const arched = [...X.filter((_, i) => !flatHead.includes(i)), ...brown]; for (const x of arched) { const c = brown.includes(x) ? M.brownTrim : m; stamp(q, `baerringer first ${c}`, x, 0, 0, (t) => { bowed(t, c, 0.62, 11.94, 0.46, -0.2, 0.02); const a: Pt2[] = [[-0.66, 11.42], [-0.54, 11.74], [-0.3, 11.92], [0, 11.98], [0.3, 11.92], [0.54, 11.74], [0.66, 11.42]], b = a.map(([u, v]): Pt2 => [u * 1.26, v + 0.15 + (0.05 * (v - 11.42)) / 0.5]); for (let k = 0; k < 6; k++) t.prism(c, [b[k], b[k + 1], a[k + 1], a[k]].reverse(), 0, 0.09); for (const s of [-1, 1]) { t.box(c, s * 0.74 - 0.09, s * 0.74 + 0.09, 9.72, 11.42, 0, 0.09); t.box(c, s * 0.76 - 0.13, s * 0.76 + 0.13, 11.4, 11.52, 0, 0.13); } t.box(c, -0.84, 0.84, 9.6, 9.74, 0, 0.15); }); }
  arched.forEach((x, i) => { if (!i) return; const p = arched[i - 1], c = (x + p) / 2, col = brown.includes(x) ? M.brownTrim : m; if (x - p < 3.4) { for (let k = 0; k < 5; k++) q.box(col, c - 0.36, c + 0.36, 9.78 + k * 0.36, 9.78 + k * 0.36 + 0.3, 0, 0.08); q.box(col, c - 0.42, c + 0.42, 11.62, 11.72, 0, 0.13); } });
  void L; if (balcony !== undefined) { const x = X[balcony]; stoneBalcony(q, m, x - 1.95, x + 1.95, 13.24, 1.0, [x - 1.5, x + 1.5], { h: 0.88, con: 1.0, shade: M.shade }); }
};
/** mouldings of one line; at an end that meets another wall at an angle they are mitred */
const run = (L: number, a: number, b: number, o: { brownFrom?: number } = {}) => (q: Part): void => {
  const m = M.trim, turn = (d: number, s: 1 | -1): Pt2[] => { if (d === 0) return []; const t = (Math.abs(d) * Math.PI) / 180; return s < 0 ? [[-Math.cos(t) * 0.02, -Math.sin(t) * 0.02]] : [[L + Math.cos(t) * 0.02, -Math.sin(t) * 0.02]]; }, cut = o.brownFrom ?? L;
  const line: Pt2[] = [...turn(a, -1), [0, 0], [L, 0], ...turn(b, 1)], cream: Pt2[] = o.brownFrom ? [...turn(a, -1), [0, 0], [cut, 0], [cut, -0.3]] : line;
  q.box(m, 0, L, 8.05, 8.2, 0, 0.12); q.box(m, 0, L, 8.2, 9.02, 0, 0.05); round(q, m, line, 9.0, 9.62, 0.42); round(q, m, cream, 12.6, 13.2, 0.4);
  round(q, m, cream, 22.36, 22.8, 0.24); q.run(cream, [[0, 25.7], [0.05, 25.72], [0.07, 25.84], [0, 25.9]], m); eaves(q, m, cream, { teeth: [26.9, 26.98], con: [27.3, 27.5], top: 28.8 }, 1.0, 40);
  if (o.brownFrom) { const b1: Pt2[] = [[cut, 0], [L, 0]]; round(q, M.brownTrim, b1, 12.7, 13.12, 0.22); round(q, M.brownTrim, b1, 26.5, 27.3, 0.62); q.box(M.brown, cut, L, 27.3, TOP, -0.4, 0); }
  q.detail(0.1, () => { const n = Math.max(1, Math.round(L / 2.7)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * L) / n, w = L / n; panel(q, m, x - w / 2 + 0.36, x + w / 2 - 0.36, 8.36, 8.88, 0.05, 0.05, 0.04); q.box(m, x + w / 2 - 0.2, x + w / 2 + 0.2, 8.4, 8.84, 0.05, 0.1); } });
};
/** more points on a curve through the given ones */
const smooth = (l: V3[]): V3[] => l.flatMap((p, i): V3[] => { if (i + 1 === l.length) return [p]; const a = l[Math.max(0, i - 1)], b = l[i + 1], c = l[Math.min(l.length - 1, i + 2)]; return [p, [0, 1, 2].map((k) => (9 * (p[k] + b[k]) - a[k] - c[k]) / 16) as V3]; });
/** pleated tail fin of two lobes */
const fan = (t: Part, m: string, x: number, y: number, s: number, r: number): void => {
  const n = 18, rim = Array.from({ length: n + 1 }, (_, k): V3 => { const a = -2.15 + (k / n) * 4.0, dip = 1 - 0.42 * Math.exp(-(((a + 0.25) / 0.28) ** 2)), v = r * dip * (k % 2 ? 0.88 : 1) * (a < -1.7 ? 0.8 : 1); return [x + s * Math.sin(a + 0.35) * v, y + Math.cos(a + 0.35) * v, k % 2 ? 0.12 : 0.27]; }), c: V3 = [x, y, 0.24];
  for (let k = 0; k < n; k++) { const [a, b] = s > 0 ? [rim[k + 1], rim[k]] : [rim[k], rim[k + 1]], back = (p: V3): V3 => [p[0], p[1], 0]; t.quad(m, c, a, b, c); t.quad(m, a, back(a), back(b), b); }
};
/** the cut corner: name in a panel, arms, head with winged hat over a staff with snakes, two dolphins */
const LC = 3.35, crest = (q: Part): void => at(q, LC / 2, 0, (t) => {
  const m = M.trim, g = M.crest; panel(t, m, -1.36, 1.36, 19.2, 21.1, 0, 0.1, 0.05); panel(t, m, -1.2, 1.2, 19.3, 21.0, 0, 0.04, 0.03);
  [...'BÄRRINGER'].forEach((c, i) => { const v = i - 4; at(t, v * 0.235, 0, (u) => { const y = 20.36 - v * v * 0.013; if (c === 'Ä') { u.text(g, 'A', 0, y, 0.24, 0.02, 0.05, 6.4, true); for (const s of [-1, 1]) u.box(g, s * 0.05 - 0.018, s * 0.05 + 0.018, y + 0.28, y + 0.315, 0.02, 0.06); } else u.text(g, c, 0, y, 0.24, 0.02, 0.05, 6.4, true); }); }); [...'HOF'].forEach((c, i) => t.text(g, c, (i - 1) * 0.4, 19.82, 0.24, 0.02, 0.05, 6.4, true));
  swung(t, 0, 21.62, 1.22); for (const s of [-1, 1]) t.box(m, s * 1.36 - 0.3, s * 1.36 + 0.3, 21.12, 21.22, 0, 0.1);
  // shield
  t.box(g, -0.8, 0.8, 18.86, 19.02, 0, 0.2); t.box(g, -0.72, 0.72, 18.0, 18.86, 0, 0.1); t.box(g, -0.5, 0.5, 17.4, 18.0, 0, 0.1); const e: Pt2[] = [[0, 17.34], [0.32, 17.56], [0.5, 17.95], [0.52, 18.4], [0.4, 18.72], [0, 18.8]]; t.prism('#8a2f33', [[0, 17.34], ...e.slice(1, -1).map(([x, y]): Pt2 => [-x, y]), [0, 18.8]].reverse() as Pt2[], 0.1, 0.24); t.prism('#2b4a86', e, 0.1, 0.24);
  const w = '#c9c8c2'; t.prism(w, [[-0.3, 17.72], [0, 17.46], [0.3, 17.72]], 0.24, 0.3); t.box(w, -0.17, 0.17, 17.72, 17.84, 0.24, 0.32); t.prism(w, [[-0.13, 17.84], [0.13, 17.84], [0.09, 18.48], [-0.09, 18.48]], 0.24, 0.33); t.box(w, -0.14, 0.14, 18.48, 18.6, 0.24, 0.35); t.detail(0.05, () => { for (const y of [18.38, 18.08]) for (const s of [-1, 1]) t.limb(w, [-0.32 - s * 0.08, y - 0.07, 0.26], [-0.32 + s * 0.08, y + 0.07, 0.26], 0.018, 0.018, 4); t.ball('#57412f', [0.26, 18.2, 0.26], [0.07, 0.17, 0.05], 6); for (const y of [18.0, 18.3]) t.box(M.shade, -0.025, 0.025, y, y + 0.09, 0.33, 0.336); });
  for (const s of [-1, 1] as const) { const c = (x: number, y: number, r: number, turns: number): void => { let p: V3 | null = null; for (let k = 0; k <= 10; k++) { const a = (k / 10) * turns * Math.PI * 2, v = r * (1 - 0.8 * (k / 10)), n: V3 = [x + s * Math.cos(a) * v, y + Math.sin(a) * v, 0.24]; if (p) t.limb(g, p, n, 0.06 - k * 0.003, 0.057 - k * 0.003, 5); p = n; } }; c(s * 0.32, 18.98, 0.19, 1.1); c(s * 0.68, 17.98, 0.18, 1.1); t.limb(g, [s * 0.84, 17.96, 0.2], [s * 0.6, 17.36, 0.2], 0.08, 0.1, 6); t.limb(g, [s * 0.6, 17.36, 0.2], [s * 0.1, 17.2, 0.2], 0.1, 0.07, 6); t.detail(0.09, () => { for (const [a, b, d, f] of [[0.84, 17.3, 1.0, 18.1], [0.86, 17.28, 1.16, 17.85], [0.8, 17.22, 1.16, 17.5]]) leaf(t, g, [s * a, b], [s * d, f], 0.36, 0.06, 0.1, 0.02, true); }); }
  t.detail(0.09, () => { for (let k = -2; k <= 2; k++) leaf(t, g, [0, 18.98], [Math.sin(k * 0.5) * 0.26, 18.98 + Math.cos(k * 0.5) * 0.36], 0.14, 0.24, 0.06, 0, true); });
  // lion heads on brackets
  for (const s of [-1, 1]) stamp(t, 'baerringer lion', s * 1.32, 0, 0, (c) => { c.box(g, -0.28, 0.28, 18.66, 18.8, 0, 0.36); c.box(g, -0.21, 0.21, 18.2, 18.66, 0, 0.26); c.ball(g, [0, 18.46, 0.26], [0.09, 0.09, 0.05], 7); c.ball(g, [0, 18.02, 0.16], [0.2, 0.22, 0.2], 8); mask(c, g, 0, 18.0, 0.32, 0.34); c.detail(0.08, () => { for (let k = 0; k < 7; k++) { const a = -1.9 + (k * 3.8) / 6; leaf(c, g, [Math.sin(a) * 0.12, 18.02 + Math.cos(a) * 0.12], [Math.sin(a) * 0.27, 18.02 + Math.cos(a) * 0.27], 0.15, 0.2, 0.08, 0, true); } }); c.arc(g, 0, 17.72, 0.07, 0.11, 0.1, 0.16, 0, Math.PI * 2, 9); c.ball(g, [0, 17.1, 0.08], [0.08, 0.17, 0.08], 7); c.detail(0.09, () => { for (const u of [-1, 1]) { leaf(c, g, [u * 0.02, 17.55], [u * 0.24, 17.35], 0.16, 0.06, 0.08, 0, true); leaf(c, g, [u * 0.03, 17.4], [u * 0.2, 17.12], 0.13, 0.05, 0.07, 0, true); } }); });
  t.box(m, -1.0, 1.0, 16.92, 17.12, 0, 0.1); t.detail(0.06, () => { for (let k = 0; k < 14; k++) if (Math.abs(k - 6.5) > 1.6) t.box(m, -0.95 + k * 0.146 - 0.04, -0.95 + k * 0.146 + 0.04, 16.95, 17.08, 0.1, 0.13); });
  // head, vase, staff and snakes
  t.ball(g, [0, 16.98, 0.24], [0.17, 0.23, 0.18], 9); mask(t, g, 0, 16.96, 0.36, 0.38); t.ball(g, [0, 17.2, 0.22], [0.22, 0.07, 0.22], 9); t.detail(0.09, () => { for (const s of [-1, 1]) leaf(t, g, [s * 0.12, 17.2], [s * 0.42, 17.3], 0.16, 0.24, 0.06, 0.03, true); }); t.curve(() => t.lathe(g, [[0.03, 16.02], [0.12, 16.05], [0.09, 16.2], [0.2, 16.42], [0.24, 16.62], [0.15, 16.68], [0.17, 16.78]], 0, 0.16, 10)); t.limb(g, [0, 14.2, 0.14], [0, 16.05, 0.14], 0.045, 0.06, 6);
  for (const s of [-1, 1]) { const line = (l: V3[], r0: number, r1: number): void => { for (let k = 0; k + 1 < l.length; k++) { const f = (j: number): number => r0 + ((r1 - r0) * j) / (l.length - 1); t.limb(g, [l[k][0] * s, l[k][1], l[k][2]], [l[k + 1][0] * s, l[k + 1][1], l[k + 1][2]], f(k), f(k + 1), 7); } };
    line([[0.34, 16.38, 0.24], [0.5, 16.3, 0.2], [0.54, 16.05, 0.18], [0.36, 15.86, 0.2], [0, 15.74, 0.26], [-0.22, 15.5, 0.2], [-0.2, 15.2, 0.18], [0, 15.02, 0.24], [0.16, 14.82, 0.18], [0.02, 14.6, 0.2]], 0.075, 0.04); t.ball(g, [s * 0.32, 16.4, 0.25], [0.1, 0.07, 0.08], 6);
    line(smooth([[0.92, 14.5, 0.2], [0.5, 14.55, 0.16], [0.24, 14.82, 0.14], [0.25, 15.3, 0.14], [0.5, 15.52, 0.16], [0.75, 15.42, 0.18], [0.78, 15.2, 0.2], [0.66, 15.1, 0.22]]), 0.26, 0.07); line(smooth([[0.76, 16.0, 0.16], [0.57, 15.72, 0.14], [0.82, 15.52, 0.14], [1.03, 15.24, 0.16], [0.94, 14.95, 0.18], [0.7, 14.82, 0.22], [0.42, 14.94, 0.24], [0.37, 15.18, 0.26], [0.52, 15.31, 0.28], [0.68, 15.22, 0.28]]), 0.07, 0.15);
    t.ball(g, [s * 0.93, 14.52, 0.24], [0.27, 0.27, 0.22], 9); t.ball(g, [s * 1.08, 14.36, 0.28], [0.17, 0.08, 0.16], 7); t.ball(g, [s * 1.05, 14.47, 0.28], [0.14, 0.06, 0.15], 7); t.ball(g, [s * 0.98, 14.66, 0.42], [0.08, 0.05, 0.05], 5);
    fan(t, g, s * 0.77, 16.02, s, 0.52);
    t.detail(0.1, () => { for (const [x, y, u, v, w] of [[1.12, 15.35, 0.98, 15.75, 0.2], [1.16, 15.0, 1.16, 15.4, 0.18], [1.02, 14.74, 1.1, 15.02, 0.2], [0.72, 14.66, 0.56, 14.9, 0.2], [0.72, 14.42, 0.2, 14.56, 0.28], [0.78, 14.32, 0.14, 14.3, 0.26], [0.85, 14.26, 0.42, 14.2, 0.18], [0.2, 15.5, 0.56, 15.68, 0.16]]) leaf(t, g, [s * x, y], [s * u, v], w, 0.18, 0.1, 0.05, true); }); }
  rings(t, 0); t.box(m, -1.2, 1.2, 14.06, 14.18, 0, 0.14);
});
const cornerUp = (q: Part): void => at(q, LC / 2, 0, (t) => {
  const m = M.trim; panel(t, m, -0.76, 0.76, 9.72, 11.86, 0, 0.18, 0.06); t.prism(m, [[-0.16, 11.66], [0.16, 11.66], [0.26, 12.46], [-0.26, 12.46]], 0, 0.24); t.box(m, -1.0, 1.0, 12.02, 12.12, 0, 0.14); t.detail(0.09, () => { for (const s of [-1, 1]) festoon(t, m, s * 0.7 - 0.36, s * 0.7 + 0.36, 12.42, 0.16, 0.1); });
  panel(t, m, -0.74, 0.74, 23.0, 25.22, 0, 0.17, 0.05); t.box(m, -0.82, 0.82, 22.88, 23.0, 0, 0.12); t.prism(m, [[-0.12, 25.05], [0.12, 25.05], [0.2, 25.6], [-0.2, 25.6]], 0, 0.13); carve(t, m, 0, 26.5, 0.56, 0.5, 0.05, true); for (const s of [-1, 1]) scroll(t, m, s * 0.86, 26.05, 27.1, 0.04, 0.46, 0.26); rosette(t, m, 0, 28.0, 0.9, 0.12);
});

const F1 = 13.54, F2 = 4.01, F3 = 4.16, S1 = 4.13, S2 = 33.37, X1 = [3.05, 6.05, 9.1, 12.1], XS = [2.07, 5.2, 8.1, 11.0, 13.85], XB = [16.75, 19.6, 22.4, 25.2, 28.0, 30.95], CUT = 15.3;
const brownDress = (q: Part): void => { const m = M.brownTrim; for (const x of XB) for (const [lo, hi] of [[13.75, 16.2], [18.2, 20.5], [22.6, 24.95]]) { panel(q, m, x - 0.7, x + 0.7, lo, hi + 0.17, 0, 0.17, 0.04); q.box(m, x - 0.76, x + 0.76, lo - 0.13, lo, 0, 0.13); } 
  // the brown coat: strips between the windows, over and under them, with round heads in the first storey
  const c = M.brown, z = 0.03, w = 0.6, cuts = [CUT, ...XB.flatMap((x) => [x - w, x + w]), S2]; for (let i = 0; i < cuts.length; i += 2) q.box(c, cuts[i], cuts[i + 1], 9.6, 27.3, -0.02, z);
  for (const x of XB) { for (const [lo, hi] of [[12.0, 13.7], [16.25, 18.15], [20.55, 22.55], [25.0, 27.3]]) q.box(c, x - w, x + w, lo, hi, -0.02, z); const h: Pt2[] = [[-w, 11.55], [-0.54, 11.76], [-0.3, 11.94], [0, 12.0]]; for (const s of [-1, 1]) { const o = [...h.map(([u, v]): Pt2 => [-s * u + x, v]), [x + s * w, 12.0] as Pt2]; q.prism(c, s < 0 ? o.reverse() : o, -0.02, z); } }
};
const r = (y: [number, number], lo: number, hi: number, w: number, more: object = {}): FrontPlan['rows'][number] => ({ ...flat, y, lo, hi, w, sash: two, face: 'joints', course: 0.42, len: 1.5, ...more });
const all = [...XS, ...XB], own = (w: object): Record<string, object> => Object.fromEntries(XB.map((_, i) => [String(XS.length + i), w]));
const front: FrontPlan = {
  house: 'context-2042', photos: ['commons:Fischerstiege 13.JPG', 'commons:Fischerstiege 14.JPG', 'commons:Fischerstiege 15.JPG', 'commons:Miethaus Salzgries 15, Vienna.jpg'], shop: -1, open: true, top: TOP, wall: M.wall, trim: M.trim, sashes: M.sash,
  lines: [{ edges: [13], at: share(X1, F1) }, { edges: [14], at: [0.5], rows: shut(4) }, { edges: [15, 16], at: [0.5], rows: { 1: { w: 1.05, hi: 11.68 } } }, { edges: [17], at: [0.5], rows: shut(4) }, { edges: [18], at: [0.5], rows: { 1: { w: 1.05, hi: 11.68 } } }, { edges: [19], at: [0.5], rows: { 1: { w: 1.16, hi: 11.68 }, 2: null, 3: null, 4: { w: 1.14 } } }, { edges: [20], at: [0.5], rows: { 1: { w: 1.05, hi: 11.68 } } }, { edges: [21], at: [0.5], rows: shut(4) },
    { edges: [0], at: share(all, S2), rows: { 1: { bays: { 0: { w: 1.05, hi: 11.68 } } }, 2: { bays: own({ lo: 13.75, hi: 16.2, w: 1.06 }) }, 3: { bays: own({ lo: 18.2, hi: 20.5, w: 1.06 }) }, 4: { bays: own({ lo: 22.6, hi: 24.95, w: 1.06 }) } } }],
  rows: [none, r([G, 13.18], 9.72, 11.94, 1.24, { face: 'plain' }), r([13.18, 17.9], 13.8, 16.15, 1.04), r([17.9, 22.5], 18.2, 20.5, 1.02), r([22.5, TOP], 23.0, 25.07, 1.0)],
  members: placed(S, [['F1', 0], ['F1u', 0], ['F1r', 0], ['F2', 2], ['F2u', 2], ['F2r', 2], ['F3', 4], ['F3u', 4], ['F3r', 4], ['C', 5], ['Cu', 5], ['Cr', 5], ['Crest', 5], ['S1', 6], ['S1u', 6], ['S1r', 6], ['S2', 8], ['S2u', 8], ['S2r', 8], ['Brown', 8]]),
};
export const frontsB: FrontPlan[] = [front];
const mid = (L: number, as: Low['as'], way: Low['way'], seed: number) => lower(L, [{ x: L / 2, as, way }], L, seed);
export const salzgriesB: Pieces = {
  [`${S}F1`]: lower(F1, X1.map((x, i): Low => ({ x, as: 'arch', way: i === 1 ? 'door' : 'shop' })), F1, 10), [`${S}F1u`]: upper(F1, X1, []), [`${S}F1r`]: run(F1, 0, 0),
  [`${S}F2`]: mid(F2, 'gate', 'gate', 20), [`${S}F2u`]: upper(F2, [F2 / 2], [0], 0), [`${S}F2r`]: run(F2, 90, 90), [`${S}F3`]: mid(F3, 'arch', 'shop', 30), [`${S}F3u`]: upper(F3, [F3 / 2], [0]), [`${S}F3r`]: (p) => { run(F3, 0, 39)(p); at(p, F3 - 0.55, 0, (t) => plateOf(t, 0, 3.1, 0.1, '1., Fischerstiege', 0.85)); },
  [`${S}C`]: mid(LC, 'corner', 'door', 40), [`${S}Cu`]: cornerUp, [`${S}Cr`]: run(LC, 39, 40), [`${S}Crest`]: crest,
  [`${S}S1`]: mid(S1, 'arch', 'shop', 50), [`${S}S1u`]: upper(S1, [S1 / 2], [0]), [`${S}S1r`]: (p) => { run(S1, 40, 0)(p); at(p, 0.55, 0, (t) => plateOf(t, 0, 3.1, 0.1, '1., Salzgries', 0.85)); },
  [`${S}S2`]: lower(S2, [{ x: 2.07, as: 'gate', way: 'gate' }, ...[6.65, 12.3, 18.0, 23.7, 29.4].map((x, i): Low => ({ x, as: 'wide', way: i === 2 ? 'door' : 'shop' }))], 4.55, 60), [`${S}S2u`]: upper(S2, XS, [0], 0, XB), [`${S}S2r`]: run(S2, 90, 0, { brownFrom: CUT }), [`${S}Brown`]: brownDress,
};
