import type { Pt2 } from '../../../types';
import { crownedShield, trophy } from '../../heroes/edgeKit';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { bands, frame as panel, scroll, scrollwork, volute } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette, vase } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { bevel, eared, stamp } from '../../landmarks/palais-ephrussi/kit';
import { GOLD } from '../plan';
import { each, from, ground, leaves, letters, way, type Hole } from './herrengassePieces';

/** The palaces with baroque portals between Bankgasse and Freyung: Batthyány (no. 19) and Porcia (no. 23). */
const IRON = 'iron#25272a';
const both = [-1, 1] as const;
const mirror = (o: Pt2[], c: number, s: number): Pt2[] => (s > 0 ? o.map(([x, y]): Pt2 => [c + x, y]) : [...o].reverse().map(([x, y]): Pt2 => [c - x, y]));

// ---------------------------------------------------------------- Herrengasse 19, Palais Batthyány

export const BAT = { wall: '#cfcabd', trim: '#c4bcab', stone: '#b9b09f', foot: '#a8a190', sash: 'sash#a3b3b2', length: 23.68, axes: [1.95, 5.2, 8.55, 11.8, 14.85, 17.95, 21.1], side: 23.82, pad: 2.35 } as const;
const B = BAT, sideAxes = Array.from({ length: 6 }, (_, i) => B.pad + (i * (B.side - 2 * B.pad)) / 5);
/** what the ground floor, the corner and the upper windows have in common on both streets */
function batFront(q: Part, L: number, X: number[], round: (i: number) => boolean, gate: number | null, corner: 'left' | 'right'): void {
  const m = B.trim, shops = X.filter((x) => x !== gate);
  ground(q, {
    length: L, top: 4.9, wall: B.wall, trim: m, foot: [0.62, 0.09, B.foot], course: 0.47, len: 99, deep: 0.045, from: 0.66, to: 4.9,
    holes: [...shops.map((x): Hole => ({ x, w: 1.5, lo: 0.24, hi: 3.7, as: 'shop', kind: x < 7 || L === B.side ? 'fashion' : 'men', m: 'sash#26241f', ring: 0 })), ...(gate ? [{ x: gate, w: 2.62, lo: -1, hi: 4.82, as: 'none', ring: 0.9, open: true } as Hole] : [])],
  });
  // eared surrounds with a block on top
  each(q, 'bat shop', shops, (p) => {
    eared(p, m, { x: 0, w: 1.5, lo: 0.2, hi: 3.7 }, 0, 1.08, 4.06, 0.14, 0.11);
    bevel(p, m, [[-0.24, 3.66], [0.24, 3.66], [0.3, 4.28], [-0.3, 4.28]], 0.1, 0.1, 0.03);
    for (const s of both) p.run([[s < 0 ? -1.16 : 0.32, 0], [s < 0 ? -0.32 : 1.16, 0]], [[0, 4.06], [0.13, 4.08], [0.18, 4.16], [0, 4.2]], m);
    p.box(m, -0.85, 0.85, 0.1, 0.24, -0.1, 0.12);
  });
  each(q, 'bat mezz', shops, (p) => { p.box(m, -0.2, 0.2, 7.52, 7.72, 0, 0.1); p.run([[-0.92, 0], [0.92, 0]], [[0, 5.58], [0.1, 5.6], [0.16, 5.7], [0.16, 5.76], [0, 5.78]], m); });
  // fields under the windows of the first floor, those of the state rooms with scrolls of stucco
  X.forEach((x, i) => stamp(q, `bat apron${round(i)}`, x, 0, 0, (p) => {
    p.box(m, -0.92, 0.92, 8.14, 9.02, 0, 0.05); p.box(B.wall, -0.62, 0.62, 8.26, 8.9, 0.05, 0.06); panel(p, m, -0.64, 0.64, 8.24, 8.92, 0.05, 0.06, 0.04);
    if (round(i)) p.detail(0.06, () => { palmette(p, m, 0, 8.62, 0.06, 0.34, 0.3, 0.07, 5); for (const s of both) { for (const [a, b, c, e] of [[0.08, 8.6, 0.36, 8.74], [0.36, 8.74, 0.54, 8.6], [0.1, 8.56, 0.3, 8.44], [0.3, 8.44, 0.44, 8.34]]) leaf(p, m, [s * a, b], [s * c, e], 0.11, 0.06, 0.05, s * 0.04, true); } leaf(p, m, [0, 8.55], [0, 8.32], 0.12, 0.06, 0.06, 0, true); });
    p.run([[-0.98, 0], [0.98, 0]], [[0, 8.98], [0.12, 9.0], [0.2, 9.12], [0.2, 9.2], [0, 9.23]], m);
  }));
  // garlands over the windows of the second floor
  each(q, 'bat 2', X, (p) => { p.box(m, -0.8, 0.8, 17.26, 17.52, 0, 0.05); p.detail(0.06, () => { for (const [a, b] of [[-0.62, -0.02], [0.02, 0.62]]) festoon(p, m, a, b, 17.48, 0.05, 0.13, 0.035); }); p.run([[-0.92, 0], [0.92, 0]], [[0, 17.52], [0.1, 17.55], [0.18, 17.66], [0.18, 17.72], [0, 17.75]], m); });
  // the corner in smooth courses, with a cut stone at its foot
  const [a, b] = corner === 'left' ? [0, 0.72] : [L - 0.72, L];
  bands(q, B.wall, a, b, 9.24, 17.86, 0, 0.055, 0.56, [], 0.05); q.box(B.wall, a, b, 8.12, 9.2, 0, 0.05); bevel(q, m, [[a + 0.2, 8.3], [b - 0.2, 8.3], [b - 0.2, 9.0], [a + 0.2, 9.0]], 0.05, 0.08, 0.13);
}
const batSide = from((q) => batFront(q, B.side, sideAxes, () => false, null, 'right'));
const batMain = from((q) => {
  const m = B.trim, st = B.stone, C = B.axes[2];
  batFront(q, B.length, [...B.axes], (i) => i < 5, C, 'left');
  // strip where the state rooms end
  bands(q, B.wall, 16.18, 16.62, 9.24, 17.86, 0, 0.055, 0.56, [], 0.05);
  // ---- portal
  const p = new Part();
  way(p, 0, 2.62, 4.05, 0.02, -9, { rise: 0.35, m: '#a39a88' });
  p.flat('#2c2a27', -1.31, 1.31, 4.38, 4.86, -0.02);
  for (const s of both) {
    const f = (a: number, b: number): Pt2 => [Math.min(s * a, s * b), Math.max(s * a, s * b)], at = s * 1.86;
    // back slab, giant pillar on a stepped foot, slim pillar beside the gate
    p.box(st, ...f(1.31, 2.3), -1, 6.6, 0, 0.16); p.box(st, ...f(1.31, 1.6), -1, 4.6, 0, 0.3); bevel(p, st, [[f(1.2, 1.6)[0], -1], [f(1.2, 1.6)[1], -1], [f(1.27, 1.6)[1], 0.3], [f(1.27, 1.6)[0], 0.3]], 0, 0.5, 0.06);
    p.box(st, ...f(1.46, 2.28), -1, 0.62, 0, 0.72); p.box(st, ...f(1.5, 2.23), 0.62, 1.12, 0, 0.64); p.run([[at - 0.33, 0], [at - 0.33, 0.56], [at + 0.33, 0.56], [at + 0.33, 0]], [[0.04, 1.12], [0.08, 1.2], [0.04, 1.28], [0.06, 1.36], [0, 1.46]], st);
    p.box(st, at - 0.29, at + 0.29, 1.4, 6.12, 0, 0.5); p.box(st, at - 0.18, at + 0.18, 1.7, 5.5, 0.5, 0.525);
    p.box('#d9d6cc', at - 0.2, at + 0.2, 5.62, 5.92, 0.5, 0.53); p.detail(0.05, () => { panel(p, '#7d3a30', at - 0.2, at + 0.2, 5.62, 5.92, 0.53, 0.02, 0.004); p.text('#2a2826', s < 0 ? 'No' : '19', at, 5.7, 0.15, 0.531, 0, 6.4, true); });
    for (const e of both) volute(p, st, at + e * 0.29, 6.28, 0.42, 0.13, e, 0.16); p.box(st, at - 0.36, at + 0.36, 6.38, 6.52, 0, 0.62); p.detail(0.06, () => festoon(p, st, at - 0.2, at + 0.2, 6.26, 0.5, 0.12, 0.04));
    // its piece of entablature with a heavy ledge, the trophy on it
    p.run([[at - 0.33, 0], [at - 0.33, 0.54], [at + 0.33, 0.54], [at + 0.33, 0]], [[0, 6.5], [0.05, 6.52], [0.07, 6.68], [0, 6.72], [0, 7.02], [0.08, 7.08], [0.14, 7.2], [0.34, 7.32], [0.4, 7.46], [0.4, 7.54], [-0.3, 7.6]], st);
    p.detail(0.06, () => scrollwork(p, st, at - 0.26, at + 0.26, 6.76, 6.98, 0.55, 0.26));
    trophy(p, '#a9a396', at, 7.56, 0.36, 1.15); p.detail(0.05, () => { for (const [a, b] of [[-0.46, 0.5], [-0.3, 0.78], [0.34, 0.74], [0.5, 0.46]]) { p.limb('#a9a396', [at + a * 0.4, 7.9, 0.34], [at + a, 7.72 + b, 0.44], 0.018, 0.016, 5); p.ball(GOLD, [at + a, 7.74 + b, 0.44], [0.035, 0.07, 0.03], 5); } });
    // hollow curve from the pillar down to the window in the middle
    const curve = Array.from({ length: 9 }, (_, i): Pt2 => { const a = (Math.PI / 2) * (i / 8); return [0.86 + 0.72 * (1 - Math.cos(a)) * 1.0, 7.5 - 0.86 * (1 - Math.sin(a))]; });
    p.prism(st, mirror([[0.84, 5.0], [1.62, 5.0], [1.62, 7.5], ...curve.slice(0, 8).reverse()], 0, s), 0, 0.26);
    p.curve(() => { for (let i = 0; i < 8; i++) { const [a, b] = [curve[i], curve[i + 1]]; p.prism(st, mirror([[a[0], a[1] - 0.14], [b[0], b[1] - 0.14], [b[0], b[1] + 0.04], [a[0], a[1] + 0.04]], 0, s), 0, 0.44); } });
    // arch behind the balcony, console under it
    for (let i = 0; i < 6; i++) { const t = (k: number): Pt2 => { const a = (k / 6) * 1.25; return [1.62 - (1 - Math.cos(a)) * 0.9, 4.6 + Math.sin(a) * 1.5]; }, [a, b] = [t(i), t(i + 1)]; p.prism(st, mirror([[a[0] - 0.14, a[1]], [a[0] + 0.04, a[1]], [b[0] + 0.04, b[1]], [b[0] - 0.14, b[1]]], 0, s), 0.2, 0.36); }
    scroll(p, st, s * 1.12, 3.86, 4.72, 0.05, 0.95, 0.42); volute(p, st, s * 1.12, 4.46, 1.0, 0.2, s, 0.1);
    // window of the balcony between scrolls
    p.box(st, ...f(0.66, 0.9), 5.1, 7.2, 0, 0.34); scroll(p, st, s * 0.8, 6.86, 7.52, 0.2, 0.36, 0.2); leaf(p, st, [s * 0.96, 7.5], [s * 1.12, 7.1], 0.16, 0.3, 0.08, s * 0.05, true);
    // posts of the balcony with heads, gilt vases on them
    p.box(st, s * 1.2 - 0.22, s * 1.2 + 0.22, 5.12, 5.9, 0.36, 0.84); p.run([[s * 1.2 - 0.22, 0.3], [s * 1.2 - 0.22, 0.84], [s * 1.2 + 0.22, 0.84], [s * 1.2 + 0.22, 0.3]], [[0, 5.82], [0.05, 5.86], [0.07, 5.96], [-0.3, 5.98]], st);
    p.detail(0.06, () => mask(p, st, s * 1.2, 5.5, 0.84, 0.4)); vase(p, st, s * 1.2, 5.97, 0.6, 0.86);
    p.detail(0.05, () => { for (const e of both) { const g = Array.from({ length: 7 }, (_, i): V3 => { const a = (i / 6) * Math.PI * 1.1; return [s * 1.2 + e * (0.12 + Math.sin(a) * 0.17), 6.56 + (1 - Math.cos(a)) * 0.2, 0.6 + Math.sin(a) * 0.08]; }); for (let i = 0; i < 6; i++) p.limb(GOLD, g[i], g[i + 1], 0.035, 0.035, 5); } });
  }
  p.box(st, -0.9, 0.9, 7.1, 7.3, 0, 0.3); p.box(st, -0.86, 0.86, 5.0, 5.14, 0, 0.3);
  p.pane({ x: 0, w: 1.32, lo: 5.1, hi: 7.1 }, 0.1, 'sash#d5d2c6', 2, 3, 0.08, '#4c5a5a');
  p.run([[-0.98, 0], [-0.98, 0.42], [0.98, 0.42], [0.98, 0]], [[-0.2, 7.28], [0, 7.3], [0.02, 7.62], [0.1, 7.7], [0.16, 7.84], [0.26, 7.92], [0.26, 8.0], [-0.4, 8.06]], st);
  // broken round gable, the arms of the house with the prince's hat between its ends
  for (const s of both) p.curve(() => { for (let i = 0; i < 7; i++) { const t = (k: number): Pt2 => { const u = 1.28 - k * 0.125; return [u, 8.0 + 0.72 * Math.sqrt(Math.max(0, 1 - (u / 1.36) ** 2))]; }, [a, b] = [t(i), t(i + 1)]; p.prism(st, mirror([[b[0], b[1] - 0.02], [a[0], a[1] - 0.02], [a[0], a[1] + 0.14], [b[0], b[1] + 0.14]], 0, s), 0, 0.7); p.prism(st, mirror([[b[0], 7.98], [a[0], 7.98], [a[0], a[1]], [b[0], b[1]]], 0, s), 0, 0.36); } });
  shield(p, st, 0, 8.36, 0.42, 1.2, 1.3); crownedShield(p, GOLD, 0, 7.98, 0.62, 1.02, '#8f8a7c');
  // balcony bent forward, its rail of leaves
  const n = 14, bow = (r: number, y: number): V3[] => Array.from({ length: n + 1 }, (_, i): V3 => { const t = (2 * i) / n - 1; return [t * 1.0, y, 0.82 + r * (1 - t * t)]; }), rim = bow(0.36, 0);
  p.run([[-1.5, 0], [-1.5, 0.9], [-0.98, 0.9], ...rim.slice(1, n).map((v): Pt2 => [v[0], v[2] + 0.08]), [0.98, 0.9], [1.5, 0.9], [1.5, 0]], [[-0.7, 4.7], [-0.16, 4.72], [-0.1, 4.84], [0, 4.9], [0.03, 5.04], [0.03, 5.12], [-0.9, 5.16]], st);
  for (let i = 0; i < n; i++) p.quad(st, [rim[i][0], 5.14, rim[i][2] + 0.04], [rim[i + 1][0], 5.14, rim[i + 1][2] + 0.04], [rim[i + 1][0], 5.14, 0], [rim[i][0], 5.14, 0]);
  p.detail(0.025, () => { const g = bow(0.34, 5.18); for (let i = 0; i < n; i++) p.on([g[i][0], g[i][2] - 0.02], [g[i + 1][0], g[i + 1][2] - 0.02], (h, l) => { h.box(IRON, 0, l, 5.2, 5.225, -0.015, 0.015); h.box(IRON, 0, l, 5.86, 5.92, -0.03, 0.03); scrollwork(h, IRON, 0, l, 5.22, 5.86, 0, 0.17); if (i % 2) leaf(h, GOLD, [l / 2, 5.32], [l / 2 + 0.03, 5.62], 0.09, 0.02, 0.02, 0.04, true); }); });
  p.box('#232f55', -0.2, 0.2, 4.44, 4.7, 0.02, 0.06); p.text('#e9e8e2', '19', 0, 4.49, 0.16, 0.062, 0, 6.4, true);
  q.add(p, C, 0, 0.12);
  // wrought holders for flags beside the arms
  q.detail(0.04, () => { for (const s of both) { const x = C + s * 2.0; q.limb(IRON, [x, 8.55, 0.02], [x, 9.0, 0.34], 0.025, 0.025, 5); q.limb(IRON, [x, 8.95, 0.02], [x, 8.72, 0.2], 0.014, 0.014, 4); } });
  q.limb('metal#8a8c84', [B.length - 0.12, 0.2, 0.09], [B.length - 0.12, 18.2, 0.09], 0.055, 0.055, 7);
});

// ---------------------------------------------------------------- Herrengasse 23, Palais Porcia

export const POR = { stone: '#cbc7c0', yellow: '#dccfb0', ochre: '#c29f63', trim: '#cfcbc4', field: '#c8c4bd', foot: '#bcb5a9', sash: 'sash#46352c', length: 25.45, axes: [1.9, 6.15, 10.5, 14.95, 19.15, 23.0] } as const;
const P = POR;
/** double eagle with crown and shield, gilded; h: height from tail to cross */
function doubleEagle(p: Part, x: number, y: number, z: number, h: number): void {
  stamp(p, 'por eagle', x, y, z, (q) => {
    const g = GOLD, k = (v: number) => v * h;
    q.ball(g, [0, k(0.4), 0.08], [k(0.15), k(0.25), 0.16], 14);
    for (const s of both) {
      // wing: arm bent upward, long feathers hanging from it, short ones over their roots
      const arm: V3[] = [[0.09, 0.52, 0.12], [0.2, 0.62, 0.14], [0.32, 0.66, 0.14], [0.4, 0.76, 0.1]].map(([u, v, w]): V3 => [s * k(u), k(v), w]);
      for (let i = 0; i < 3; i++) q.limb(g, arm[i], arm[i + 1], k(0.042 - i * 0.008), k(0.036 - i * 0.008), 7);
      for (let i = 0; i < 9; i++) { const t = i / 8, x = 0.1 + t * 0.31, y = 0.54 + 0.23 * t ** 0.8, len = 0.34 - t * 0.12; leaf(q, g, [s * k(x), k(y)], [s * k(x + 0.02 + t * 0.075), k(y - len)], k(0.075), 0.05 + (i % 2) * 0.02, 0.07, s * k(0.012)); leaf(q, g, [s * k(x), k(y + 0.01)], [s * k(x + 0.01 + t * 0.04), k(y - len * 0.48)], k(0.07), 0.12, 0.06, s * k(0.01)); }
      q.limb(g, [s * k(0.05), k(0.58), 0.14], [s * k(0.1), k(0.68), 0.24], k(0.05), k(0.038), 8); q.limb(g, [s * k(0.1), k(0.68), 0.24], [s * k(0.115), k(0.745), 0.26], k(0.038), k(0.034), 8); q.ball(g, [s * k(0.13), k(0.76), 0.27], [k(0.045), k(0.036), 0.08], 8); q.limb(g, [s * k(0.16), k(0.762), 0.28], [s * k(0.225), k(0.735), 0.28], k(0.02), 0.004, 5);
      leaf(q, g, [s * k(0.16), k(0.3)], [s * k(0.1), k(0.07)], k(0.1), 0.05, 0.09, s * k(0.02));
    }
    for (let i = -2; i <= 2; i++) leaf(q, g, [i * k(0.02), k(0.22)], [i * k(0.045), k(Math.abs(i) * 0.02)], k(0.075), 0.1, 0.08, 0);
    // shield, quartered
    q.prism(g, [[-k(0.105), k(0.56)], [-k(0.115), k(0.36)], [-k(0.07), k(0.27)], [0, k(0.225)], [k(0.07), k(0.27)], [k(0.115), k(0.36)], [k(0.105), k(0.56)], [0, k(0.575)]].map(([x, y]): Pt2 => [x, y]), 0.16, 0.3); q.box(g, -k(0.006), k(0.006), k(0.25), k(0.56), 0.3, 0.325); q.box(g, -k(0.1), k(0.1), k(0.4), k(0.415), 0.3, 0.325); for (const [x, y] of [[-0.055, 0.49], [0.055, 0.34], [0.055, 0.49], [-0.05, 0.34]]) q.ball(g, [k(x), k(y), 0.31], [k(0.03), k(0.038), 0.03], 7);
    // crown: ring, bows, ball and cross
    q.lathe(g, [[k(0.085), k(0.78)], [k(0.1), k(0.83)], [k(0.13), k(0.88)], [k(0.115), k(0.925)], [k(0.06), k(0.955)], [0, k(0.965)]], 0, 0.32, 12);
    q.lathe(g, [[k(0.092), k(0.775)], [k(0.105), k(0.785)], [k(0.105), k(0.81)], [k(0.09), k(0.82)]], 0, 0.32, 12);
    q.ball(g, [0, k(0.985), 0.32], k(0.022), 8); q.box(g, -k(0.006), k(0.006), k(1.0), k(1.06), 0.3, 0.34); q.box(g, -k(0.022), k(0.022), k(1.03), k(1.042), 0.3, 0.34);
  });
}
const porcia = from((q) => {
  const L = P.length, X = [...P.axes], C = X[3], wins = X.filter((x) => x !== C), t = P.trim;
  ground(q, {
    length: L, top: 4.0, wall: P.stone, trim: t, foot: [0.42, 0.1, P.foot], course: 0.42, len: 1.55, deep: 0.035, from: 0.44, to: 3.98,
    holes: [...wins.flatMap((x): Hole[] => [{ x: x - 0.4, w: 0.7, lo: 1.55, hi: 3.25, as: 'sash', m: P.sash, rows: 3, ring: 0 }, { x: x + 0.4, w: 0.7, lo: 1.55, hi: 3.25, as: 'sash', m: P.sash, rows: 3, ring: 0 }, { x, w: 1.96, lo: 1.38, hi: 3.5, as: 'none', ring: 0 }]), { x: C, w: 2.34, lo: -1, hi: 3.67, arch: true, as: 'none', ring: 0.75, open: true }],
  });
  each(q, 'por low', wins, (p) => {
    for (const s of both) p.box(t, Math.min(s * 0.75, s * 0.97), Math.max(s * 0.75, s * 0.97), 1.55, 3.45, 0, 0.09); p.box(t, -0.05, 0.05, 1.55, 3.25, -0.2, 0.04); p.box(t, -0.97, 0.97, 3.25, 3.47, 0, 0.09); p.box(t, -0.92, 0.92, 3.47, 3.72, 0, 0.05);
    p.run([[-1.16, 0], [1.16, 0]], [[0, 3.7], [0.1, 3.72], [0.16, 3.8], [0.3, 3.88], [0.32, 3.97], [0, 4.03]], t);
    p.run([[-1.14, 0], [1.14, 0]], [[0, 1.38], [0.13, 1.4], [0.17, 1.48], [0.17, 1.54], [-0.2, 1.57]], t);
    // boxed vent under the window
    p.box(P.stone, -0.82, 0.82, -1, 0.98, 0, 0.2); p.run([[-0.82, 0], [-0.82, 0.2], [0.82, 0.2], [0.82, 0]], [[0, 0.94], [0.05, 0.98], [0.05, 1.05], [-0.2, 1.1]], P.stone);
    p.box('metal#7b7a78', -0.46, 0.46, 0.18, 0.72, 0.2, 0.22); p.detail(0.03, () => { for (let i = 0; i < 9; i++) for (const y of [0.32, 0.5]) p.box('#2c2c2c', -0.38 + i * 0.09, -0.34 + i * 0.09, y, y + 0.1, 0.22, 0.223); });
  });
  // ---- rows of cut stones in ochre between two pale bands
  const cut = (x: number, w: number, y0: number, y1: number): void => { q.box(P.ochre, x - w / 2, x + w / 2, y0, y1, 0, 0.03); bevel(q, P.ochre, [[x - w / 2 + 0.04, y0 + 0.04], [x + w / 2 - 0.04, y0 + 0.04], [x + w / 2 - 0.04, y1 - 0.04], [x - w / 2 + 0.04, y1 - 0.04]], 0.03, 0.07, 0.1, 0.97); q.box(P.field, x - w / 2 + 0.15, x + w / 2 - 0.15, y0 + 0.14, y1 - 0.14, 0.09, 0.105); };
  const row = (y0: number, y1: number): void => {
    q.box(t, 0, L, y0, y1, 0, 0.02);
    for (const x of X) if (x !== C || y0 > 8) for (const s of both) cut(x + s * 0.44, 0.74, y0 + 0.05, y1 - 0.05);
    X.slice(1).forEach((x, i) => { const a = X[i] + 1.02, b = x - 1.02, w = (b - a) / 2; for (const k of [0.5, 1.5]) { const c = a + k * w; if (Math.abs(c - C) > 1.95 || y0 > 8) cut(c, w - 0.1, y0 + 0.05, y1 - 0.05); } });
    cut(0.5, 0.74, y0 + 0.05, y1 - 0.05); for (const c of [24.42, 25.1]) cut(c, 0.6, y0 + 0.05, y1 - 0.05);
  };
  row(4.04, 4.72); row(8.62, 9.12);
  q.run([[0, 0], [L, 0]], [[0, 4.72], [0.08, 4.74], [0.12, 4.84], [0.12, 4.93], [0, 4.96]], t); q.run([[0, 0], [L, 0]], [[0, 9.12], [0.08, 9.14], [0.12, 9.22], [0.12, 9.3], [0, 9.33]], t);
  // pale fields between the windows, notched at the top
  X.slice(1).forEach((x, i) => { const a = X[i], [u, v] = [a + 1.22, x - 1.22]; for (const [y0, y1] of [[5.0, 7.5], [9.36, 11.55]]) { const w0 = u, w1 = v; if (a === C || x === C) { if (y0 < 8) { const [l, r] = x === C ? [w0, C - 1.98] : [C + 1.98, w1]; q.box(P.field, l, r, y0, y1, 0, 0.025); continue; } } q.prism(P.field, [[w0, y0], [w1, y0], [w1, y1 - 0.2], [w1 - 0.1, y1 - 0.2], [w1 - 0.1, y1], [w0 + 0.1, y1], [w0 + 0.1, y1 - 0.2], [w0, y1 - 0.2]], 0, 0.025); } });
  for (const s of both) { const c = s < 0 ? 0 : L; for (let i = 0; i < 17; i++) { const y = 4.98 + i * 0.44; if (y > 8.2 && y < 9.3) continue; if (y > 12) break; const w = i % 2 ? 0.52 : 0.86; bevel(q, P.stone, s < 0 ? [[0.01, y], [w, y], [w, y + 0.42], [0.01, y + 0.42]] : [[c - w, y], [c - 0.01, y], [c - 0.01, y + 0.42], [c - w, y + 0.42]], 0, 0.06, 0.02); } }
  // ---- painted frieze under the eaves: ochre squares with a disc between pale strips
  q.box(t, 0, L, 12.32, 12.4, 0, 0.05); q.box(t, 0, L, 12.4, 13.05, 0, 0.02);
  const f = Math.round(L / 0.86); for (let i = 0; i < f; i++) stamp(q, 'por frieze', ((i + 0.5) * L) / f, 0, 0.02, (p) => { p.box(P.ochre, -0.25, 0.25, 12.45, 12.98, 0, 0.012); p.arc(P.field, 0, 12.715, 0.07, 0.15, 0.012, 0.022, 0, Math.PI * 2, 14); p.arc(P.field, 0, 12.715, 0, 0.035, 0.012, 0.022, 0, Math.PI * 2, 8); for (const s of both) p.box(P.field, s * 0.35 - 0.035, s * 0.35 + 0.035, 12.44, 13.0, 0, 0.03); });
  // ---- portal
  const p = new Part(), W = 1.17, spring = 2.5;
  // front of the gate, with the opening cut out
  p.wall(t, -1.98, 1.98, -1, 4.42, [{ x: 0, w: W * 2, lo: -1, hi: spring + W, arch: true }], 0.26, 0.5); p.box(t, -1.98, -1.96, -1, 4.42, 0, 0.26); p.box(t, 1.96, 1.98, -1, 4.42, 0, 0.26);
  leaves(p, 'sash#4a3027', 0, W * 2, -0.05, 2.52, -0.12); p.box('sash#4a3027', -W, W, 2.44, 2.66, -0.16, 0.0);
  p.arc('#2a2826', 0, spring, 0, W, -0.16, -0.14, 0, Math.PI, 18); p.detail(0.03, () => { for (const s of both) for (const [x, y, r] of [[0.62, 2.95, 0.24], [0.28, 3.2, 0.2], [0.2, 2.84, 0.13]]) p.arc(IRON, s * x, y, r - 0.03, r, -0.1, -0.07, 0, Math.PI * 2, 14); for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; p.limb(IRON, [Math.cos(a) * 0.3, spring + Math.sin(a) * 0.3, -0.09], [Math.cos(a) * W, spring + Math.sin(a) * W, -0.09], 0.012, 0.012, 4); } });
  p.detail(0.05, () => { for (const s of both) rosette(p, 'sash#4a3027', s * 0.58, 1.18, -0.08, 0.2, 0.05); });
  p.box('#26345c', -0.2, 0.2, 3.12, 3.42, -0.04, 0.0); p.text('#e9e8e2', '23', 0, 3.2, 0.15, 0.003, 0, 6.4, true);
  p.arc(t, 0, spring, W, W + 0.17, 0.26, 0.36, 0, Math.PI, 20); p.arc(t, 0, spring, W + 0.13, W + 0.19, 0.26, 0.39, 0, Math.PI, 20);
  bevel(p, t, [[-0.2, spring + W - 0.05], [0.2, spring + W - 0.05], [0.36, 4.36], [-0.36, 4.36]], 0.26, 0.2, 0.03);
  for (const s of both) {
    const at = s * 1.66, g = (a: number, b: number): Pt2 => [Math.min(s * a, s * b), Math.max(s * a, s * b)];
    p.box(t, ...g(W, W + 0.17), 0.3, spring, 0.0, 0.36); p.run([[g(W - 0.03, W + 0.2)[0], 0.2], [g(W - 0.03, W + 0.2)[0], 0.36], [g(W - 0.03, W + 0.2)[1], 0.36], [g(W - 0.03, W + 0.2)[1], 0.2]], [[0, spring - 0.12], [0.05, spring - 0.08], [0.06, spring], [-0.1, spring + 0.02]], t);
    // worn stones that keep the wheels away
    bevel(p, P.foot, [[at - 0.5, -1], [at + 0.5, -1], [at + 0.46, 0.3], [at - 0.46, 0.3]], 0, 0.86, 0.16); p.run([[at - 0.3, 0.2], [at - 0.3, 0.5], [at + 0.3, 0.5], [at + 0.3, 0.2]], [[0.09, 0.28], [0.09, 0.36], [0.04, 0.4], [0.05, 0.48], [0, 0.54]], t);
    p.box(t, at - 0.27, at + 0.27, 0.3, 3.5, 0.2, 0.5); p.box(t, at - 0.3, at + 0.3, 3.5, 4.4, 0.2, 0.48);
    p.run([[at - 0.27, 0.2], [at - 0.27, 0.5], [at + 0.27, 0.5], [at + 0.27, 0.2]], [[0, 3.4], [0.05, 3.44], [0.05, 3.52], [0.12, 3.62], [0.16, 3.7], [0.16, 3.78], [-0.1, 3.8]], t);
    p.box('metal#b3924a', at - 0.23, at + 0.23, 1.02, s < 0 ? 1.76 : 1.66, 0.5, 0.52);
    if (s < 0) { p.box('#e8e8e4', at - 0.23, at + 0.23, 0.72, 0.96, 0.5, 0.52); p.text('#2d2d2b', 'ARE', at - 0.02, 0.78, 0.12, 0.522, 0, 6.6); } else { letters(p, '#2b2925', 'PALAIS', at, 1.45, 0.075, 0.522, 0.4, 0, false); letters(p, '#2b2925', 'PORCIA', at, 1.32, 0.075, 0.522, 0.4, 0, false); }
    // bunches of fruit on ribbons beside the arch
    p.detail(0.06, () => { for (const [x, y, k] of [[0.72, 3.86, 1], [1.24, 3.42, 0.8]]) { for (let i = 0; i < 9; i++) p.ball(t, [s * x + Math.cos(i * 2.4) * 0.085 * k * Math.sqrt(i * 0.5), y + Math.sin(i * 2.4) * 0.075 * k * Math.sqrt(i * 0.5) - 0.03, 0.31], [0.055 * k, 0.055 * k, 0.06], 6); } rosette(p, t, s * 0.5, 4.24, 0.27, 0.07, 0.04); rosette(p, t, s * 1.24, 4.24, 0.27, 0.07, 0.04); for (const [a, b] of [[[0.5, 4.2], [0.62, 3.96]], [[1.24, 4.2], [1.0, 3.96]], [[1.24, 4.18], [1.24, 3.56]], [[0.5, 4.2], [0.46, 3.8]]] as [Pt2, Pt2][]) leaf(p, t, [s * a[0], a[1]], [s * b[0], b[1]], 0.08, 0.27, 0.05, s * 0.04, true); });
  }
  // ledge, broken forward over the pillars
  p.run([[-1.98, 0], [-1.98, 0.5], [-1.34, 0.5], [-1.34, 0.4], [1.34, 0.4], [1.34, 0.5], [1.98, 0.5], [1.98, 0]], [[0, 4.32], [0.06, 4.36], [0.08, 4.46], [0.2, 4.56], [0.26, 4.7], [0.34, 4.74], [0.34, 4.82], [-0.5, 4.9]], t); p.run([[-1.98, 0], [-1.98, 0.5], [-1.34, 0.5], [-1.34, 0.4], [1.34, 0.4], [1.34, 0.5], [1.98, 0.5], [1.98, 0]], [[0.34, 4.81], [0.37, 4.82], [0.37, 4.85], [-0.5, 4.93]], 'metal#86988f');
  // frame of the window over it: scrolls at the feet, a swinging hood, the arms
  p.wall(t, -1.42, 1.42, 4.88, 9.3, [{ x: 0, w: 1.62, lo: 5.2, hi: 7.35 }], 0.2, 0.36);
  for (const s of both) {
    p.casement({ x: s * 0.42, w: 0.74, lo: 5.2, hi: 7.35 }, 0.02, P.sash, 2, 3, '#3a454c');
    p.box(t, s < 0 ? -1.45 : 1.42, s < 0 ? -1.42 : 1.45, 4.88, 9.3, 0, 0.2); p.box(t, s < 0 ? -1.02 : 0.81, s < 0 ? -0.81 : 1.02, 5.06, 7.56, 0.2, 0.27);
    // strip that ends in a rolled foot
    p.prism(t, mirror([[1.42, 5.0], [1.62, 5.0], [1.72, 5.9], [1.56, 6.2], [1.47, 6.6], [1.44, 7.2], [1.42, 7.2]], 0, s), 0, 0.3); p.box(t, s < 0 ? -1.42 : 1.2, s < 0 ? -1.2 : 1.42, 6.4, 9.24, 0.2, 0.26); p.arc(t, s * 1.66, 5.52, 0, 0.4, 0, 0.24, 0, Math.PI * 2, 20); volute(p, t, s * 1.66, 5.52, 0.24, 0.4, s, 0.12, 1.7); p.box(t, s * 1.62 - 0.32, s * 1.62 + 0.32, 4.88, 5.14, 0, 0.36);
  }
  p.box(t, -1.02, 1.02, 7.35, 7.56, 0.2, 0.27); p.box(t, -0.05, 0.05, 5.2, 7.35, -0.05, 0.22); p.box(t, -1.1, 1.1, 5.04, 5.2, 0.2, 0.34);
  const n = 20, hoodAt = (i: number): Pt2 => { const u = (2 * i) / n - 1, a = Math.abs(u); return [u * 1.86, 9.02 + 0.78 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, a * 1.12)))]; };
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [hoodAt(i), hoodAt(i + 1)]; for (const [lo, hi, z] of [[0, 0.12, 0.44], [0.12, 0.26, 0.6]]) { p.prism(t, [[a[0], a[1] + lo], [b[0], b[1] + lo], [b[0], b[1] + hi], [a[0], a[1] + hi]], 0, z); } if (Math.abs(a[0]) < 1.4) p.prism(t, [[a[0], 8.9], [b[0], 8.9], [b[0], b[1]], [a[0], a[1]]], 0, 0.3); } });
  doubleEagle(p, 0, 7.45, 0.36, 2.3);
  q.add(p, C, 0, 0.1);
  q.limb('metal#8b8d8b', [L - 0.1, 0.3, 0.1], [L - 0.1, 12.6, 0.1], 0.05, 0.05, 7);
});

export const barock = { herrengasseBatSide: batSide, herrengasseBatMain: batMain, herrengassePorcia: porcia };
