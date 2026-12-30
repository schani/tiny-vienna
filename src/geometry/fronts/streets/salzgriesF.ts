import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { none, placed, plateOf } from './ringKit';

/**
 * Salzgries 8 with Gölsdorfgasse 2: six low storeys of the 1950s, cream and without any ornament, over the yellow base of an older house with round arches, windows in niches and a dark stone foot; terrace rail on the roof.
 */
const S = 'salzgriesF', TOP = 25.35, LED = 7.75, M = { up: '#c9c3b4', low: '#bfb193', lowTrim: '#b3a586', foot: '#3c3a38', edge: '#8f8b82', sash: 'sash#dbd9d3', dark: 'sash#2b2a2a', rail: 'iron#4b4d50', glass: '#444c50', blind: '#6e7a6c', slab: '#bdb7a9' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const H = (x: number, w: number, lo: number, hi: number, arch = false): Hole => ({ x, w, lo, hi, arch, as: 'none', open: true, ring: 0 });
const dice = (a: number, b: number): number => { const s = Math.sin(a * 63.1 + b * 157.3) * 43758.5453; return s - Math.floor(s); };
/** wall in one plane from a to b; niche: there the windows of the mezzanine stand back under bent heads */
interface Zone { a: number; b: number; z: number }
interface Low { x: number; as: 'arch' | 'niche' }
interface Door { x: number; w: number; as: 'shop' | 'door' | 'arch' | 'shut' | 'vent' | 'small'; hi?: number; lo?: number }
const face = (zones: Zone[], cols: { x: number; tall?: boolean }[], mezz: Low[], doors: Door[], seed: number) => (q: Part): void => {
  for (const { a, b, z } of zones) {
    const inside = (x: number): boolean => x > a && x < b;
    for (let k = 0; k < 6; k++) {
      const f = LED + k * 2.95, y1 = k === 5 ? TOP : f + 2.95, hs = cols.filter((c) => inside(c.x)).map(({ x, tall }) => H(x, 1.42, f + (tall ? 0.52 : 0.95), f + 2.38)); q.wall(M.up, a, b, f, y1, hs, z, 0.2);
      for (const h of hs) at(q, h.x, z, (t) => {
        const e = h.w / 2, tall = h.hi - h.lo > 1.6, d = dice(h.x + seed, k); t.pane({ x: 0, w: h.w, lo: h.lo, hi: h.hi }, -0.12, M.sash, 1, 1, 0.075, M.glass); t.box(M.sash, -e * 0.32 - 0.05, -e * 0.32 + 0.05, h.lo, h.hi, -0.12, -0.05); stamp(t, `gz frame ${tall}`, 0, f, 0, (u) => { const lo = h.lo - f, hi = h.hi - f; for (const s of [-1, 1]) u.box(M.sash, s * (e + 0.04) - 0.05, s * (e + 0.04) + 0.05, lo, hi + 0.09, 0, 0.03); u.box(M.sash, -e, e, hi, hi + 0.09, 0, 0.03); u.box('#7d7f80', -e - 0.1, e + 0.1, lo - 0.05, lo, -0.1, 0.07); });
        if (tall) { t.box(M.rail, -e, e, h.lo + 0.92, h.lo + 0.95, -0.03, 0); t.box(M.rail, -e, e, h.lo + 0.08, h.lo + 0.1, -0.03, 0); t.detail(0.03, () => { for (let i = 1; i < 11; i++) { const x = -e + (i * h.w) / 11; t.box(M.rail, x - 0.008, x + 0.008, h.lo + 0.1, h.lo + 0.92, -0.024, -0.008); } }); }
        if (d > 0.6) { const down = (h.hi - h.lo) * (d > 0.9 ? 0.97 : 0.25 + (d - 0.6)); t.box(d > 0.75 ? M.blind : '#bfbdb6', -e * 0.24, e - 0.08, h.hi - down, h.hi - 0.06, -0.115, -0.09); }
      });
    }
    // base: niches of the mezzanine, openings of the ground floor
    const up = mezz.filter((m) => inside(m.x)), g = doors.filter((d) => inside(d.x)), hiOf = (d: Door): number => d.hi ?? (d.as === 'arch' ? 4.2 : 3.55), mid = 4.55;
    q.wall(M.low, a, b, mid, LED, up.map((m) => (m.as === 'arch' ? H(m.x, 1.36, 5.22, 7.15, true) : H(m.x, 1.95, 4.95, 7.12))), z, 0.34); q.wall(M.low, a, b, -1.4, mid, g.map((d) => H(d.x, d.w, d.lo ?? -0.9, hiOf(d), d.as === 'arch' || d.as === 'small')), z, 0.42);
    for (const m of up) at(q, m.x, z, (t) => {
      if (m.as === 'arch') { t.pane({ x: 0, w: 1.36, lo: 5.22, hi: 7.15, arch: true }, -0.3, M.sash, 3, 1, 0.055, M.glass); t.box(M.sash, -0.68, 0.68, 6.05, 6.12, -0.3, -0.23); t.box(M.lowTrim, -0.76, 0.76, 5.12, 5.22, -0.3, 0.08); return; }
      for (const s of [-1, 1]) { const o: Pt2[] = [[s * 0.975, 7.13], [s * 0.6, 7.13], [s * 0.82, 7.06], [s * 0.94, 6.9], [s * 0.975, 6.66]]; t.prism(M.low, s > 0 ? o : [o[0], ...o.slice(1).reverse()], -0.34, 0); }
      t.box(M.low, -0.975, -0.7, 4.95, 7.1, -0.5, -0.34); t.box(M.low, 0.7, 0.975, 4.95, 7.1, -0.5, -0.34); t.box(M.low, -0.7, 0.7, 6.78, 7.12, -0.5, -0.34); t.box(M.low, -0.7, 0.7, 4.95, 5.15, -0.5, -0.34); t.pane({ x: 0, w: 1.4, lo: 5.15, hi: 6.78 }, -0.46, M.sash, 3, 1, 0.06, M.glass); t.box(M.sash, -0.7, 0.7, 5.95, 6.01, -0.46, -0.39); t.box(M.lowTrim, -1.05, 1.05, 4.84, 4.95, -0.34, 0.07);
    });
    g.forEach((d, i) => at(q, d.x, z, (t) => {
      const e = d.w / 2, hi = hiOf(d), lo = d.lo ?? -0.9, zb = -0.36; if (d.lo === undefined) t.box('#77746d', -e, e, -1.4, 0.03, zb, 0.02);
      if (d.as === 'shut') { t.box('#8b8d8c', -e, e, 0, hi, zb - 0.04, zb); t.detail(0.03, () => { for (let y = 0.2; y < hi - 0.1; y += 0.16) t.box('#7b7d7c', -e, e, y, y + 0.05, zb, zb + 0.02); }); return; }
      if (d.as === 'vent') { t.box(M.dark, -e, e, 2.45, hi, zb, -0.1); for (let k = 0; k < 7; k++) t.box('#8f9192', -0.2, 0.26, 2.6 + k * 0.11, 2.65 + k * 0.11, -0.1, -0.06); t.shop('generic', -e, e, 0.02, 2.45, zb, { frame: M.dark, seed: seed + i, door: true }); return; }
      if (d.as === 'arch' || d.as === 'small') { const top = d.as === 'small' ? hi - e : hi - 0.62, y0 = Math.max(lo, 0.02); t.shop(seed > 50 ? 'generic' : 'restaurant', -e, e, y0, Math.min(top, hi - e), zb, { frame: M.dark, seed: seed + i, door: d.as === 'arch' }); t.pane({ x: 0, w: d.w, lo: Math.min(top, hi - e), hi, arch: true }, zb, M.dark, 1, 1, 0.07, '#3a4042'); return; }
      t.shop('generic', -e, e, Math.max(lo, 0.02), hi - 0.72, zb, { frame: M.dark, seed: seed + i, door: d.as === 'door' }); t.box(M.dark, -e, e, hi - 0.72, hi - 0.62, zb, zb + 0.08); t.pane({ x: 0, w: d.w, lo: hi - 0.62, hi }, zb, M.dark, 1, 1, 0.07, '#3a4042');
    }));
    { const c = [a, ...g.flatMap((d) => (d.lo === undefined ? [d.x - d.w / 2, d.x + d.w / 2] : [])), b]; for (let i = 0; i < c.length; i += 2) if (c[i + 1] > c[i]) q.box(M.foot, c[i], c[i + 1], -1.4, 0.98, z - 0.1, z + 0.04); }
  }
  zones.forEach((o, i) => { const n = zones[i + 1]; if (!n) return; const [x, hi, lo] = [o.b, Math.max(o.z, n.z), Math.min(o.z, n.z)]; for (const [c, y0, y1] of [[M.low, -1.4, LED], [M.up, LED, TOP]] as [string, number, number][]) if (o.z > n.z) q.quad(c, [x, y0, hi], [x, y0, lo], [x, y1, lo], [x, y1, hi], 0.85); else q.quad(c, [x, y0, lo], [x, y0, hi], [x, y1, hi], [x, y1, lo], 0.85); });
  for (const { a, b, z } of zones) q.box(M.edge, a, b, LED - 0.07, LED + 0.02, z, z + 0.09);
};
/** flat slab of the roof and the rail of the terrace, round the corner */
const roof = (path: Pt2[]) => (q: Part): void => {
  q.run(path, [[0, 24.98], [0.5, 25.08], [0.55, 25.1], [0.55, 25.3], [0.5, 25.34], [-0.4, 25.4]], M.slab);
  for (let i = 0; i + 1 < path.length; i++) q.on(path[i], path[i + 1], (t, l) => { if (l < 0.5) return; for (const y of [25.55, 26.32]) t.box(M.rail, -0.4, l + 0.4, y - 0.02, y + 0.02, 0.4, 0.44); const n = Math.round(l / 1.9); for (let k = 0; k <= n; k++) t.box(M.rail, (k * l) / n - 0.025, (k * l) / n + 0.025, 25.3, 26.34, 0.395, 0.445); t.detail(0.03, () => { const c = Math.round(l / 0.14); for (let k = 1; k < c; k++) { const x = (k * l) / c; t.quad(M.rail, [x - 0.008, 25.55, 0.42], [x + 0.008, 25.55, 0.42], [x + 0.008, 26.32, 0.42], [x - 0.008, 26.32, 0.42]); t.quad(M.rail, [x + 0.008, 25.55, 0.417], [x - 0.008, 25.55, 0.417], [x - 0.008, 26.32, 0.417], [x + 0.008, 26.32, 0.417]); } }); });
};
// s runs along the whole street; the piece stands on the longer edge
const A = 5.86, LG = 26.57, LS = 15.14, LE = 20.95, STEP = 0.21, shift = (d: number, f: (q: Part) => void) => (q: Part): void => { const t = new Part(); f(t); q.add(t, -d, 0, 0); };
const goels = shift(A, (q) => {
  face([{ a: 0, b: A, z: STEP }, { a: A, b: 26.9, z: 0 }, { a: 26.9, b: A + LG, z: 0.002 }], [{ x: 2.95, tall: true }, { x: 6.85 }, { x: 10.7 }, { x: 14.55 }, { x: 18.45 }, { x: 22.25 }, { x: 26.0, tall: true }], [{ x: 3.15, as: 'arch' }, { x: 8.35, as: 'niche' }, { x: 11.25, as: 'arch' }, { x: 14.25, as: 'niche' }, { x: 17.0, as: 'niche' }, { x: 19.95, as: 'niche' }, { x: 22.7, as: 'arch' }, { x: 25.65, as: 'niche' }, { x: 29.7, as: 'arch' }],
    [{ x: 3.15, w: 2.1, as: 'arch' }, { x: 8.6, w: 1.2, as: 'door' }, { x: 11.25, w: 1.95, as: 'arch' }, { x: 14.45, w: 1.3, as: 'door' }, { x: 17.1, w: 1.45, as: 'vent' }, { x: 20.05, w: 1.55, as: 'vent' }, { x: 22.85, w: 1.85, as: 'shut' }, { x: 25.75, w: 1.5, as: 'door' }, { x: 29.65, w: 1.5, as: 'arch' }], 12)(q);
  // piers between the niches, a stone shield from the old house, the lettering of the wine shop on its glass
  for (const x of [6.55, 9.75, 12.75, 15.62, 18.5, 21.35, 24.2]) q.box(M.low, x - 0.42, x + 0.42, 0.98, LED - 0.08, 0, 0.07);
  // closed stall of the wine shop: grey boards, over them its long green awning
  at(q, 0, STEP, (t) => { const a = 0.25, b = 8.1, g = '#7f8455', g2 = '#6f744a', y0 = 3.3, y1 = 2.86, d = 1.25; t.box('#9b9d9b', a + 0.1, 5.8, -1.0, 2.9, 0, 0.3); t.detail(0.03, () => { for (let x = 1.1; x < 5.6; x += 0.92) t.box('#878a88', x - 0.012, x + 0.012, 0, 2.88, 0.3, 0.306); }); t.quad(g, [a, y1, d], [b, y1, d], [b, y0, 0], [a, y0, 0]); t.quad(g2, [a, y0 - 0.02, 0], [b, y0 - 0.02, 0], [b, y1 - 0.02, d], [a, y1 - 0.02, d], 0.6); t.box(g, a, b, y1 - 0.4, y1, d - 0.012, d + 0.012); t.text('#cdbb5e', 'UNGER UND KLEIN', (a + b) / 2, y1 - 0.33, 0.27, d + 0.012, 0.004, 7.4); for (const x of [a + 0.05, b - 0.05]) t.limb(M.rail, [x, 2.5, 0], [x, y1 - 0.02, d - 0.03], 0.018, 0.018, 4); });
  stamp(q, 'goelsdorf shield', 31.35, 3.0, 0, (t) => { const m = '#b5a98f'; t.prism(m, [[-0.3, -0.42], [0, -0.56], [0.3, -0.42], [0.34, 0.2], [0.24, 0.36], [-0.24, 0.36], [-0.34, 0.2]], 0, 0.08); t.ball(m, [0, -0.08, 0.08], [0.2, 0.28, 0.08], 9); mask(t, m, 0, 0.42, 0.06, 0.26); t.detail(0.06, () => { for (const s of [-1, 1]) { leaf(t, m, [s * 0.3, 0.3], [s * 0.46, 0.02], 0.14, 0.03, 0.06, 0, true); leaf(t, m, [s * 0.3, -0.36], [s * 0.42, -0.1], 0.13, 0.03, 0.06, 0, true); } }); });
});
const salz = (q: Part): void => {
  face([{ a: 0, b: 5.55, z: 0.002 }, { a: 5.55, b: LS, z: 0 }, { a: LS, b: LE, z: STEP }], [{ x: 2.05, tall: true }, { x: 5.15 }, { x: 8.3 }, { x: 11.45 }, { x: 14.5 }, { x: 17.9, tall: true }], [{ x: 2.68, as: 'arch' }, { x: 6.85, as: 'niche' }, { x: 9.85, as: 'niche' }, { x: 12.8, as: 'niche' }, { x: 17.95, as: 'arch' }], [{ x: 2.68, w: 1.5, as: 'arch' }, { x: 6.85, w: 1.5, as: 'shop' }, { x: 9.8, w: 1.5, as: 'shop' }, { x: 12.75, w: 1.45, as: 'shop' }, { x: 16.05, w: 0.95, as: 'small', lo: 0.8, hi: 2.9 }, { x: 17.95, w: 1.6, as: 'arch', hi: 4.0 }, { x: 19.85, w: 0.95, as: 'small', lo: 0.8, hi: 2.9 }], 60)(q);
  for (const x of [5.85, 8.35, 11.3, 14.3]) q.box(M.low, x - (x > 14 ? 0.6 : 0.36), x + (x > 14 ? 0.6 : 0.36), 0.98, LED - 0.08, 0, 0.07); plateOf(q, 0.72, 3.35, 0.02, '1., Salzgries', 0.85);
  // round canopy over the door at the right
  at(q, 17.95, STEP, (t) => { const m = 'metal#35383a', n = 8, r = 0.98; for (let k = 0; k < n; k++) { const p = (i: number, z: number): [number, number, number] => { const a = (Math.PI * i) / n; return [Math.cos(a) * r, 3.35 + Math.sin(a) * r * 0.92, z]; }; t.quad(m, p(k, 0), p(k, 0.6), p(k + 1, 0.6), p(k + 1, 0)); t.quad(m, p(k + 1, 0), p(k + 1, 0.6), p(k, 0.6), p(k, 0), 0.6); } });
};
const T = (Math.PI * 92) / 180;
export const frontsF: FrontPlan[] = [{ house: 'context-2202', photos: ['commons:Gölsdorfgasse 04.JPG', 'commons:Wien 01 Gölsdorfgasse a.jpg'], shop: -1, open: true, top: TOP, wall: M.up, trim: M.slab, sashes: M.sash, lines: [1, 2, 3, 4, 5, 6].map((e) => ({ edges: [e], at: [] })), rows: [none], members: placed(S, [['G', 2], ['Gr', 2], ['S', 3], ['Sr', 3]]) }];
export const salzgriesF: Pieces = { [`${S}G`]: goels, [`${S}Gr`]: roof([[-A, 0], [-A, STEP], [0, STEP], [0, 0], [LG, 0], [LG + Math.cos(T) * 0.02, -Math.sin(T) * 0.02]]), [`${S}S`]: salz, [`${S}Sr`]: roof([[-Math.cos(T) * 0.02, -Math.sin(T) * 0.02], [0, 0], [LS, 0], [LS, STEP], [LE, STEP], [LE, 0]]) };
