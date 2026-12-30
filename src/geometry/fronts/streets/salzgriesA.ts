import type { Pt2 } from '../../../types';
import { reclining } from '../../heroes/eastKit';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { blocks, stamp, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { base, bowed, none, placed, plateOf, share } from './ringKit';
import { deep, eaves, leafCap, onAxes, parapet, pier, round, window, type Dress } from './textilKit';
import { smoothRing } from './werdertorgasseA';

/**
 * Salzgries 6 with Salztorgasse 1: three storeys of light courses between courses of rough stone, over them smooth walls with gables and round hoods,
 * at the corner two bays with columns and white figures, in Salztorgasse a gate between dark columns. The survey cuts the house at a tile border: record 2037 holds its left end.
 */
const S = 'salzgries', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const M = { wall: '#c7c3b8', trim: '#cac6bb', low: '#c5c0b4', rough: '#a29b8f', shade: '#8f897d', ledge: '#aaa498', foot: '#b9b5ac', sash: 'sash#6a3a2b', wood: 'sash#6e4129', gate: 'sash#7a5031', dark: '#77767a', figure: '#d2d0c8' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const LA = 7.86, LB = 13.73, LC = 24.75, OUT = 0.2, TOP = 25.35, G = 4.9;
/** axes, the bay (its axis and its inner end) of the three stretches */
interface Side { L: number; X: number[]; bay?: { x: number; from: number; to: number } }
const A: Side = { L: LA, X: [2.84, 5.79] }, B: Side = { L: LB, X: [0.88, 3.78, 6.73], bay: { x: 11.1, from: 7.65, to: LB } }, C: Side = { L: LC, X: [7.7, 10.2, 12.7, 15.4, 18.05, 20.6, 23.15], bay: { x: 3.28, from: 0, to: 6.72 } };
const D3: Dress = { h: 0.55, lo: 12.86, hi: 15.0, f: [0.2, 0.06], con: 0.62, top: 16.12, out: 0.42, rise: 0.66, ap: { y: 12.24, as: 'bal', d: 0.13 } };
const D4: Dress = { h: 0.54, lo: 17.13, hi: 19.25, f: [0.2, 0.06], con: 0.56, top: 20.16, out: 0.42, rise: 0.62, round: true };
const ARCH = 3.76, RA = 0.63, RB = 0.83, GATE = 3;

/** courses: light flat ones and rough ones in turn, light one first */
const courses = (q: Part, a: number, b: number, y0: number, y1: number, n: number, z: number, wins: { x: number; w: number; lo: number; hi: number }[], arches: { x: number; y: number; r: number }[] = []): void => { const h = (y1 - y0) / n; for (let k = 0; k < n; k++) { const y = y0 + k * h, rough = k % 2 === 1; blocks(q, rough ? M.rough : M.low, a, b, y + (rough ? 0 : 0.03), y + h - (rough ? 0 : 0.03), h, z, rough ? 0.1 : 0.06, { len: rough ? 1.25 : 0.85, shift: rough ? 1 : 0, wins, arches: arches.filter((c) => y + h * 0.7 > c.y) }); } };

const arcade = (s: Side, street: 'left' | 'corner' | 'gate') => {
  const { L, X, bay } = s, arches = [...X.map((x, i) => ({ x, r: street === 'gate' && i === GATE ? 0.72 : RA })), ...(bay ? [{ x: bay.x, r: RB }] : [])], z0 = (x: number): number => (bay && x >= bay.from && x <= bay.to ? OUT : 0);
  const hole = ({ x, r }: { x: number; r: number }): Hole => ({ x, w: r * 2, lo: -0.6, hi: ARCH, arch: true, as: 'none', open: true, ring: 0 }), o = { top: G, wall: M.shade, trim: M.low, course: 0 };
  const parts = bay ? [{ a: bay.from, b: bay.to, z: OUT }, { a: bay.from ? 0 : bay.to, b: bay.from ? bay.from : L, z: 0 }].sort((p, r) => p.a - r.a) : [{ a: 0, b: L, z: 0 }];
  return base(parts.map((p) => ({ ...o, ...p, holes: arches.filter((c) => c.x > p.a && c.x < p.b).map(hole) })), (q) => {
    for (const p of parts) at(q, 0, p.z, (t) => { const own = arches.filter((c) => c.x > p.a && c.x < p.b); courses(t, p.a + 0.01, p.b - 0.01, 1.0, G, 10, 0, own.map((c) => ({ x: c.x, w: c.r * 2, lo: -1, hi: ARCH - c.r + 0.2 })), own.map((c) => ({ x: c.x, y: ARCH - c.r, r: c.r + 0.52 }))); for (const c of own) { voussoirs(t, M.low, c.x, ARCH - c.r, c.r + 0.02, c.r + 0.56, 5, 0, 0.1, 99, 0.15); const u = ARCH - c.r; t.prism(M.low, [[c.x - 0.13, ARCH], [c.x + 0.13, ARCH], [c.x + 0.24, G - 0.06], [c.x - 0.24, G - 0.06]], 0, 0.16); for (const e of [-1, 1]) t.box(M.low, c.x + e * (c.r + 0.27) - 0.25, c.x + e * (c.r + 0.27) + 0.25, 1.0, 1.0, 0, 0.02 * u); }
      // smooth white foot with a step
      const cut = [p.a, ...own.flatMap((c) => [c.x - c.r, c.x + c.r]).sort((m, n) => m - n), p.b]; for (let i = 0; i < cut.length; i += 2) { t.box(M.foot, cut[i], cut[i + 1], -1.4, 0.46, -0.28, 0.2); t.box(M.foot, cut[i], cut[i + 1], 0.46, 0.9, -0.28, 0.14); t.box(M.foot, cut[i], cut[i + 1], 0.9, 1.0, -0.28, 0.18); } });
    for (const [i, c] of arches.entries()) {
      const z = z0(c.x), r = c.r, u = ARCH - r, back = z - 0.34; if (street === 'gate' && i === GATE) { gate(q, c.x, r); continue; }
      const door = (street === 'gate' && (i === 0 || i === 2 || i === 5)) || (street === 'left' && i === 1), shop = street === 'gate' && i > GATE && !(bay && c.x === bay.x); at(q, c.x, back, (t) => {
        t.pane({ x: 0, w: r * 2, lo: u - (shop ? 0 : 0.1), hi: ARCH, arch: true }, 0, shop ? '#bdb9ae' : M.wood, shop ? 1 : 2, 0, 0.1, '#5a4c3b');
        if (shop) t.box(M.low, -r, r, u - 0.42, u + 0.04, -0.05, 0.2); else t.box(M.wood, -r, r, u - 0.34, u - 0.02, -0.05, 0.07);
        const top = shop ? u - 0.42 : u - 0.34; t.shop(shop ? (i === 5 ? 'generic' : 'home') : 'restaurant', -r, r, door ? 0.03 : 0.55, top, 0, { frame: shop && i !== 5 ? '#b5b1a7' : M.wood, door, seed: 40 + i }); if (!shop && !door) { t.box(M.wood, -r, r, 1.42, 1.62, -0.02, 0.06); t.box(M.wood, -0.035, 0.035, 1.62, top, -0.01, 0.05); } if (!door) { t.box(M.foot, -r, r, -0.8, 0.5, -0.1, 0.3); t.box(M.wood, -r, r, 0.5, 0.58, -0.05, 0.1); }
      });
    }
    deep(q, M.foot, 0, 0.02, 0.1); if (bay) { // globe lamps, boxes with plants, the sign at right angles to the wall
      for (const e of [-1, 1]) at(q, bay.x + e * 1.72, OUT + 0.1, (t) => { t.box('iron#3b3a38', -0.04, 0.04, 2.02, 2.1, 0, 0.12); t.ball('sash#e2dccb', [0, 2.2, 0.14], 0.11, 8); }); for (const e of [-0.42, 0.42]) at(q, bay.x + e, OUT + 0.32, (t) => { t.box('#a7a49d', -0.36, 0.36, 0, 0.42, -0.2, 0.2); t.detail(0.1, () => { for (let k = 0; k < 14; k++) { const a = k * 2.4, h = 0.35 + ((k * 7) % 5) * 0.09; leaf(t, k % 3 ? '#4d5a35' : '#5f6a3c', [Math.sin(a) * 0.16, 0.42], [Math.sin(a) * 0.36, 0.42 + h], 0.2, Math.cos(a) * 0.12, 0.05, 0.04, true); } }); });
      at(q, bay.from ? bay.x + 1.0 : bay.x - 1.75, OUT + 0.12, (t) => { t.box('iron#4a4a49', -0.02, 0.02, 4.92, 4.96, -0.1, 1.3); t.box('#d3d1ca', -0.07, 0.07, 4.44, 4.9, 0.1, 1.25); for (const e of [-1, 1] as const) t.on(e > 0 ? [0.072, 1.25] : [-0.072, 0.1], e > 0 ? [0.072, 0.1] : [-0.072, 1.25], (v) => { v.text('#55585a', 'TONI’S', 0.575, 4.61, 0.2, 0.004, 0.003, 7.4); v.text('#77797a', 'CAFÉ-RESTAURANT', 0.575, 4.5, 0.07, 0.004, 0.002, 6.6); }); });
      if (!bay.from) plateOf(q, 1.15, 3.92, OUT + 0.11, '1., Salztorgasse', 0.95); }
    if (street === 'gate') at(q, X[0], 0.02, (t) => { t.box('#d3d1ca', -0.62, 0.62, 2.98, 3.38, 0, 0.09); t.text('#55585a', 'TONI’S', 0, 3.14, 0.19, 0.094, 0.003, 7.4); t.text('#77797a', 'CAFÉ-RESTAURANT', 0, 3.03, 0.065, 0.094, 0.002, 6.6); });
  });
};
/** gate between two columns of grey stone on pedestals, with an entablature */
const gate = (q: Part, x: number, r: number): void => at(q, x, 0, (t) => {
  const d = M.dark, u = ARCH - 0.06 - r; t.box(d, -1.72, -r, -1.2, 4.05, 0, 0.16); t.box(d, r, 1.72, -1.2, 4.05, 0, 0.16); t.box(d, -r, r, ARCH, 4.05, 0, 0.16); smoothRing(t, d, 0, u, r, 0.2, 0, 0.22); t.prism(d, [[-0.12, ARCH - 0.08], [0.12, ARCH - 0.08], [0.18, 4.05], [-0.18, 4.05]], 0, 0.34); for (const s of [-1, 1]) { rosette(t, d, s * (r + 0.02), ARCH + 0.04, 0.17, 0.12); stamp(t, 'salztor column', s * 1.33, 0, 0.4, (c) => { c.box(d, -0.36, 0.36, -1.2, 0.95, -0.4, 0.34); c.box(d, -0.4, 0.4, 0.95, 1.05, -0.4, 0.38); c.curve(() => c.lathe(d, [[0.32, 1.05], [0.33, 1.13], [0.27, 1.18], [0.28, 1.25], [0.245, 1.3], [0.245, 1.9], [0.27, 1.92], [0.27, 2.02], [0.24, 2.04], [0.21, 3.72], [0.24, 3.76]], 0, 0, 12)); c.box(d, -0.29, 0.29, 3.94, 4.05, -0.29, 0.29); c.detail(0.09, () => { for (let k = 0; k < 6; k++) { const a = -1.25 + k * 0.5; c.limb(d, [Math.sin(a) * 0.22, 3.76, Math.cos(a) * 0.22], [Math.sin(a) * 0.3, 3.95, Math.cos(a) * 0.3], 0.06, 0.04, 4); } }); }); }
  t.run([[-1.72, 0], [-1.72, 0.66], [1.72, 0.66], [1.72, 0]], [[0, 4.05], [0.02, 4.07], [0.02, 4.2], [0.05, 4.22], [0.05, 4.44], [0.1, 4.48], [0.14, 4.62], [0.34, 4.68], [0.38, 4.8], [0.42, 4.9], [-0.7, 5.0]], d);
  t.pane({ x: 0, w: r * 2, lo: 2.86, hi: ARCH, arch: true }, -0.32, M.gate, 2, 0, 0.1, '#4a4036'); t.box(M.gate, -r, r, -0.8, 2.9, -0.38, -0.32); t.box(M.gate, -r, r, 2.72, 2.9, -0.32, -0.2); t.box(M.gate, -0.05, 0.05, 0, 2.72, -0.32, -0.24); for (const s of [-1, 1]) for (const [a, b] of [[0.12, 0.86], [0.98, 1.3], [1.42, 2.58]]) panel(t, M.gate, s * 0.38 - 0.28, s * 0.38 + 0.28, a, b, -0.32, 0.06, 0.05); t.box('metal#a8915a', 0.09, 0.12, 1.05, 1.3, -0.22, -0.16); t.box(M.foot, -r, r, -1.2, 0.02, -0.4, 0.5);
});

/** storeys over the ground floor */
const upper = (s: Side) => (q: Part): void => {
  const { L, X, bay } = s, m = M.trim, z0 = (x: number): number => (bay && x >= bay.from && x <= bay.to ? OUT : 0), all = [...X.map((x) => ({ x, h: 0.53 })), ...(bay ? [{ x: bay.x, h: 0.6 }] : [])];
  const parts = bay ? [{ a: bay.from, b: bay.to }, bay.from ? { a: 0, b: bay.from } : { a: bay.to, b: L }] : [{ a: 0, b: L }];
  for (const p of parts) at(q, 0, z0((p.a + p.b) / 2), (t) => { const own = all.filter((o) => o.x > p.a && o.x < p.b); courses(t, p.a + 0.01, p.b - 0.01, 5.12, 7.88, 8, 0, own.map((o) => ({ x: o.x, w: o.h * 2 + 0.44, lo: 0, hi: 7.18 }))); courses(t, p.a + 0.01, p.b - 0.01, 8.86, 11.5, 8, 0, own.map((o) => ({ x: o.x, w: o.h * 2 + 0.44, lo: 0, hi: 11.06 }))); });
  for (const { x, h } of all) at(q, x, z0(x), (t) => {
    const e = h + 0.22; bowed(t, m, h, 6.96, 0.13, -0.18, 0.02); panel(t, m, -e, e, 5.18, 7.18, 0, 0.2, 0.1); panel(t, m, -e, e, 5.18, 7.18, 0, 0.05, 0.14); t.prism(m, [[-0.12, 6.94], [0.12, 6.94], [0.17, 7.46], [-0.17, 7.46]], 0, 0.2); t.box(m, -e - 0.02, e + 0.02, 7.18, 7.27, 0, 0.17);
    t.box(M.ledge, -e - 0.12, e + 0.12, 5.02, 5.18, 0, 0.24); for (const u of [-1, 1]) scroll(t, M.ledge, u * (e - 0.08), 4.7, 5.02, 0, 0.2, 0.18);
    panel(t, m, -e, e, 8.9, 11.06, 0, 0.2, 0.1); panel(t, m, -e, e, 8.9, 11.06, 0, 0.05, 0.14); for (const u of [-1, 1]) scroll(t, M.ledge, u * (e - 0.1), 8.4, 8.74, 0, 0.2, 0.18);
    t.box(m, -0.72, 0.72, 21.22, 21.3, 0, 0.1); smoothRing(t, m, 0, 22.37, 0.5, 0.16, 21.3, 0.07); t.prism(m, [[-0.09, 22.84], [0.09, 22.84], [0.14, 23.24], [-0.14, 23.24]], 0, 0.16); for (const u of [-1, 1]) { t.box(m, u * 0.62 - 0.12, u * 0.62 + 0.12, 22.3, 22.4, 0, 0.12); pier(t, m, u * 0.9, 0.24, 21.26, 23.1, 0.08, 'plain', { foot: 0.14 }); }
  });
  for (const x of X) { window(q, m, x, D3); window(q, m, x, D4); }
  // sunk fields between the round-headed windows under the eaves
  const row = [...all].sort((a, b) => a.x - b.x).map((o) => o.x); for (let i = 0; i + 1 < row.length; i++) { let a = row[i] + 1.14, b = row[i + 1] - 1.14; if (bay && row[i + 1] === bay.x) b = bay.from - 0.12; else if (bay && row[i] === bay.x) a = bay.to + 0.12; if (b - a > 0.2) panel(q, m, a, b, 21.42, 22.96, 0, 0.05, 0.04); }
  if (bay) at(q, bay.x, OUT, (t) => {
    const lim: [number, number] = [bay.from - bay.x, bay.to - bay.x];
    // edges of rough stone up to the eaves
    for (const [a, b] of [[lim[0], lim[0] + 0.86], [lim[1] - 0.86, lim[1]]]) for (const [y0, y1, n] of [[12.36, 20.94, 25], [21.28, 23.1, 5]]) { const h = (y1 - y0) / n; for (let k = 0; k < n; k++) blocks(t, M.rough, a, b, y0 + k * h + 0.02, y0 + (k + 1) * h - 0.02, h, 0, 0.09, { len: 2 }); }
    for (const [a, b] of [[lim[0] + 0.98, -1.16], [1.16, lim[1] - 0.98]]) panel(t, m, a, b, 21.42, 22.96, 0, 0.05, 0.04);
    // window with an arch between two columns, frieze with roundels, twin window with balusters, gable with two figures
    t.box(m, -1.2, 1.2, 12.24, 12.36, 0, 0.3); for (const u of [-1, 1]) t.box(m, u * 0.95 - 0.24, u * 0.95 + 0.24, 12.3, 12.78, 0, 0.28); parapet(t, m, -0.7, 0.7, 12.3, 12.8, 0.22, 0.2); smoothRing(t, m, 0, 14.5, 0.64, 0.2, 12.8, 0.08); scroll(t, m, 0, 15.08, 15.52, 0.05, 0.2, 0.2);
    const col = (x: number, y0: number, y1: number): void => stamp(t, `salztor bay ${y0}`, x, 0, 0.13, (c) => { c.box(m, -0.2, 0.2, y0, y0 + 0.1, -0.13, 0.2); c.curve(() => c.lathe(m, [[0.18, y0 + 0.1], [0.19, y0 + 0.17], [0.145, y0 + 0.24], [0.14, y0 + 0.3], [0.12, y1 - 0.34]], 0, 0, 10, -Math.PI * 0.62, Math.PI * 0.62)); leafCap(c, m, 0, y1, 0.27, 0.13); });
    for (const u of [-0.96, 0.96]) { col(u, 12.78, 15.56); col(u, 17.26, 19.78); }
    t.box(m, -1.22, 1.22, 15.56, 15.7, 0, 0.32); t.box(m, -1.18, 1.18, 15.7, 16.14, 0, 0.27); t.detail(0.08, () => { for (let k = 0; k < 5; k++) rosette(t, m, -0.92 + k * 0.46, 15.92, 0.27, 0.15); }); round(t, m, [[-1.22, 0], [-1.22, 0.28], [1.22, 0.28], [1.22, 0]], 16.14, 16.5, 0.34, true); t.quad(m, [-1.22, 16.5, 0.6], [1.22, 16.5, 0.6], [1.22, 16.5, 0], [-1.22, 16.5, 0]);
    for (const u of [-1, 1]) { t.box(m, u * 0.97 - 0.25, u * 0.97 + 0.25, 16.5, 17.18, 0, 0.36); t.box(m, u * 0.97 - 0.29, u * 0.97 + 0.29, 17.18, 17.27, 0, 0.4); } t.box(m, -0.1, 0.1, 16.5, 17.18, 0, 0.3); parapet(t, m, -0.72, -0.1, 16.5, 17.2, 0.32, 0.2); parapet(t, m, 0.1, 0.72, 16.5, 17.2, 0.32, 0.2);
    for (const u of [-0.44, 0.44]) smoothRing(t, m, u, 18.98, 0.32, 0.12, 17.25, 0.07); t.box(m, -0.09, 0.09, 17.25, 19.0, 0, 0.12); leafCap(t, m, 0, 19.02, 0.18, 0.12); t.detail(0.08, () => rosette(t, m, 0, 19.46, 0.03, 0.14));
    t.box(m, -1.24, 1.24, 19.78, 20.06, 0, 0.32); t.run([[-1.24, 0], [-1.24, 0.3], [1.24, 0.3], [1.24, 0]], [[0, 20.06], [0.16, 20.1], [0.2, 20.18], [0.3, 20.22], [0.33, 20.32], [-0.3, 20.36]], m);
    for (const u of [-1, 1]) { const o: Pt2[] = [[u * 1.56, 20.32], [u * 1.56, 20.48], [0, 21.24], [0, 21.08]]; t.prism(m, u > 0 ? o : o.reverse(), 0, 0.62); } t.prism(M.wall, [[-1.4, 20.3], [1.4, 20.3], [0, 21.1]], 0, 0.3); t.detail(0.09, () => { rosette(t, m, 0, 20.6, 0.3, 0.17); for (const u of [-1, 1]) leaf(t, m, [u * 0.16, 20.46], [u * 0.9, 20.46], 0.22, 0.3, 0.06, 0, true); });
    for (const u of [-1, 1] as const) at(t, 0, 0.36, (c) => { const f = new Part(); reclining(f, M.figure, 0, 0, 0, 1.15, u); c.add(f, u * 0.72, 20.92, 0); });
  });
};
/** ledges and eaves: a straight run for the left piece, one that steps out over the bays and turns the corner for the rest */
const corner = (82 * Math.PI) / 180, along = (s: number, o: number): Pt2 => [LB + Math.cos(corner) * s + Math.sin(corner) * o, -Math.sin(corner) * s + Math.cos(corner) * o];
const LINE: Pt2[] = [[0, 0], [B.bay!.from, 0], [B.bay!.from, OUT], [LB + OUT * Math.tan(corner / 2), OUT], along(C.bay!.to, OUT), along(C.bay!.to, 0), along(LC, 0)];
const ledges = (line: Pt2[], ends: [boolean, boolean]) => (q: Part): void => {
  const m = M.trim, g = M.ledge; round(q, g, line, 7.9, 8.42, 0.34, true); q.run(line, [[0, 8.42], [0.06, 8.44], [0.06, 8.68], [0.12, 8.7], [0.16, 8.8], [0.14, 8.84], [0, 8.88]], g);
  q.run(line, [[0, 11.24], [0.05, 11.26], [0.05, 11.62], [0, 11.64]], m); round(q, g, line, 11.62, 12.24, 0.52, false); for (let i = 0; i + 1 < line.length; i++) q.on(line[i], line[i + 1], (t, l) => { if (l < 0.6) return; t.detail(0.1, () => { const n = Math.round(l / 0.42); for (let k = 0; k < n; k++) t.box(g, ((k + 0.3) * l) / n, ((k + 0.7) * l) / n, 11.72, 11.92, 0.02, 0.34); }); });
  round(q, m, line, 20.98, 21.24, 0.24, true); void ends; eaves(q, m, line, { teeth: [23.5, 23.74], con: [23.92, 24.5], top: 25.3 }, 1.05, 0.62);
};
const rowsOf = (s: Side): FrontPlan['rows'] => { const b = s.bay ? String([...s.X, s.bay.x].sort((a, c) => a - c).indexOf(s.bay.x)) : ''; const own = (w: object): object => (b ? { bays: { [b]: w } } : {}); return [none, { ...flat, y: [G, 8.1], lo: 5.18, hi: 6.96, w: 1.06, sash: two, wall: M.shade, ...own({ w: 1.2 }) }, { ...flat, y: [8.1, 11.64], lo: 8.9, hi: 10.84, w: 1.06, sash: two, wall: M.shade, ...own({ w: 1.2 }) }, { ...flat, y: [11.64, 16.5], lo: 12.86, hi: 15.0, w: 1.1, sash: two, face: 'joints', course: 0.34, len: 0.7, ...own({ w: 1.28, hi: 15.14, arch: true }) }, { ...flat, y: [16.5, 21.0], lo: 17.13, hi: 19.25, w: 1.08, sash: two, face: 'joints', course: 0.34, len: 0.7, ...own({ w: 1.52, lo: 17.25, hi: 19.3, parts: 2, post: 0.24, arch: true }) }, { ...flat, y: [21.0, TOP], lo: 21.3, hi: 22.87, w: 1.0, sash: two, arch: true }]; };
const every = (s: Side): number[] => [...s.X, ...(s.bay ? [s.bay.x] : [])].sort((a, b) => a - b), rB = rowsOf(B), rC = rowsOf(C);
const same = { photos: ['commons:Wohn- und Geschäftshaus Salzgries 6, Vienna.jpg', 'commons:Wien I, Salztorgasse 1 Ecke Salzgries 6 2024-07-31 JM 5D413345.jpg', 'commons:Salztorgasse 1, Vienna.jpg'], shop: -1, open: true, top: TOP, wall: M.wall, trim: M.trim, sashes: M.sash };
const XB = every(B), XC = every(C), noBays = (r: FrontPlan['rows']): FrontPlan['rows'] => r.map(({ bays: _, ...o }) => o);
export const frontsA: FrontPlan[] = [
  { ...same, house: 'context-2037', lines: [{ edges: [2], at: share(A.X, LA) }], rows: rowsOf(A), members: placed(S, [['CutLow', 0], ['CutUp', 0], ['CutRun', 0]]) },
  { ...same, house: 'context-2802', lines: [{ edges: [0], at: share(XB, LB), out: [[onAxes(XB, B.bay!.from, LB), 4, OUT]], rows: Object.fromEntries(rB.flatMap((r, i) => (r.bays ? [[String(i), { bays: r.bays }]] : []))) }, { edges: [1, 2, 3, 4, 5, 6, 7, 8, 9], at: share(XC, LC), out: [[-1, onAxes(XC, C.bay!.to, LC), OUT]], rows: Object.fromEntries(rC.flatMap((r, i) => (r.bays ? [[String(i), { bays: r.bays }]] : []))) }], rows: noBays(rB), members: placed(S, [['Low6', 0], ['Up6', 0], ['Run6', 0], ['LowTor', 1], ['UpTor', 1]]) },
];
export const salzgriesA: Pieces = { [`${S}CutLow`]: arcade(A, 'left'), [`${S}CutUp`]: upper(A), [`${S}CutRun`]: ledges([[0, 0], [LA, 0]], [true, false]), [`${S}Low6`]: arcade(B, 'corner'), [`${S}Up6`]: upper(B), [`${S}Run6`]: ledges(LINE, [false, true]), [`${S}LowTor`]: arcade(C, 'gate'), [`${S}UpTor`]: upper(C) };
