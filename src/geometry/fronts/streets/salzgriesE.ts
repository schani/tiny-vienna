import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel, scroll } from '../../heroes/palaceKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { blocks, stamp, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { carve, none, placed, plateOf } from './ringKit';
import { eaves, leafCap, round } from './textilKit';

/**
 * Palais Wickenburg on Morzinplatz and along Gonzagagasse 1: fourteen arches between rough blocks, over them five storeys; the ends stand out and have joints, the middle is smooth.
 * Its corner is sharp, the record cuts it off: both walls are carried on to where they meet. The side on Salzgries has no photograph.
 */
const S = 'wickenburg', M = { wall: '#b6aa95', low: '#aca08c', trim: '#c3baa8', pale: '#cac5b9', joint: '#8f846f', foot: '#99907f', sash: 'sash#d6d4cd', dark: 'sash#4b4d4c', glass: '#46504f', shade: '#7d7362', red: '#a8352c', iron: 'iron#4a4a48', pink: '#c4adb4', pink2: '#bba2ab' };
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const H = (x: number, w: number, lo: number, hi: number, arch = false): Hole => ({ x, w, lo, hi, arch, as: 'none', open: true, ring: 0 });
const TOP = 27.1, W: [number, number, number, number][] = [[6.4, 12.1, 7.4, 9.7], [12.1, 15.6, 12.26, 14.62], [15.6, 20.5, 16.78, 18.95], [20.5, 23.7, 20.98, 22.86], [23.7, TOP, 24.5, 26.08]], WIDE = 1.24;
/** joints of large blocks drawn on a wall */
const joints = (q: Part, a: number, b: number, y0: number, y1: number, holes: readonly Hole[], z: number): void => q.detail(0.03, () => { const n = Math.round((y1 - y0) / 0.42), h = (y1 - y0) / n; for (let k = 0; k <= n; k++) { const y = y0 + k * h, hs = holes.filter((o) => y > o.lo - 0.1 && y < o.hi + 0.2).sort((p, r) => p.x - r.x), cut = [a, ...hs.flatMap((o) => [o.x - o.w / 2 - 0.2, o.x + o.w / 2 + 0.2]), b]; for (let i = 0; i < cut.length; i += 2) if (cut[i + 1] > cut[i] + 0.05) q.flat(M.joint, cut[i], cut[i + 1], y - 0.013, y + 0.013, z + 0.004); if (k < n) for (let x = a + (k % 2 ? 0.9 : 1.75); x < b - 0.3; x += 1.72) if (holes.every((o) => y + h < o.lo - 0.1 || y > o.hi + 0.2 || Math.abs(x - o.x) > o.w / 2 + 0.3)) q.flat(M.joint, x - 0.011, x + 0.011, y, y + h, z + 0.004); } });
const sash = (t: Part, lo: number, hi: number, k: number): void => { const bar = lo + (hi - lo) * 0.62; t.pane({ x: 0, w: WIDE, lo, hi }, -0.2, M.sash, 2, 1, 0.08, M.glass); t.box(M.sash, -WIDE / 2, WIDE / 2, bar - 0.05, bar + 0.05, -0.2, -0.11); if (k > 1) t.box(M.sash, -WIDE / 2 + 0.06, WIDE / 2 - 0.06, lo + (bar - lo) * 0.5 - 0.018, lo + (bar - lo) * 0.5 + 0.018, -0.2, -0.14); };
/** what stands round the window of one storey */
const dress = (t: Part, k: number): void => {
  const m = M.trim, e = WIDE / 2, [, , lo, hi] = W[k];
  if (k === 0) { panel(t, m, -e - 0.42, e + 0.42, 7.2, hi + 0.42, 0, 0.24, 0.07); panel(t, m, -e - 0.2, e + 0.2, 7.3, hi + 0.2, 0, 0.2, 0.12); t.box(m, -e - 0.42, e + 0.42, 10.1, 10.46, 0, 0.09); carve(t, m, 0, 10.28, 0.7, 0.32, 0.09, true); for (const s of [-1, 1]) { scroll(t, m, s * (e + 0.52), 9.72, 10.44, 0, 0.3, 0.2); t.detail(0.09, () => leaf(t, m, [s * (e + 0.52), 9.72], [s * (e + 0.52), 9.4], 0.2, 0.04, 0.08, 0, true)); } t.run([[-e - 0.68, 0], [-e - 0.68, 0.04], [e + 0.68, 0.04], [e + 0.68, 0]], [[0.02, 10.44], [0.06, 10.5], [0.24, 10.54], [0.3, 10.66], [0.34, 10.82], [-0.02, 10.92]], m); }
  if (k === 1) { for (const s of [-1, 1]) { t.box(M.pale, s * (e + 0.24) - 0.18, s * (e + 0.24) + 0.18, 12.26, 14.6, 0, 0.09); leafCap(t, M.pale, s * (e + 0.24), 14.62, 0.32, 0.09); } panel(t, M.pale, -e - 0.06, e + 0.06, 12.24, hi + 0.04, 0, 0.06, 0.12); }
  if (k === 2) { panel(t, m, -e - 0.26, e + 0.26, 16.6, hi + 0.28, 0, 0.2, 0.07); t.box(m, -e - 0.32, e + 0.32, 19.23, 19.32, 0, 0.1); rosette(t, m, 0, 16.05, 0.42, 0.05); }
  if (k === 3) { panel(t, m, -e - 0.2, e + 0.2, 20.8, hi + 0.18, 0, 0.18, 0.06); t.box(m, -e - 0.27, e + 0.27, 22.9, 23.08, 0, 0.08); }
  if (k === 4) { t.box(m, -e - 0.08, e + 0.08, lo - 0.14, lo, 0, 0.12); panel(t, m, -e - 0.08, e + 0.08, lo, hi + 0.08, 0, 0.08, 0.04); }
};
/** hood with a round middle over a head in a medallion, over one window or a pair of them */
const hood = (t: Part, half: number): void => {
  const m = M.trim, a = half + 0.56, p = (r: number): Pt2[] => [[-a - r * 0.3, 19.72], [-0.6, 19.72], ...Array.from({ length: 7 }, (_, i): Pt2 => { const v = Math.PI * (1 - (i + 0.6) / 7.2); return [Math.cos(v) * 0.56, 19.8 + Math.sin(v) * 0.5]; }), [0.6, 19.72], [a + r * 0.3, 19.72]].map(([x, y], i, l): Pt2 => { const w = i > 1 && i < l.length - 2 ? 1 : 0; return [x * (1 + w * r * 1.6), y + r]; });
  for (const [r0, r1, d] of [[0, 0.1, 0.32], [0.1, 0.2, 0.44]]) { const u = p(r0), v = p(r1); for (let i = 0; i + 1 < u.length; i++) t.prism(m, [u[i], u[i + 1], v[i + 1], v[i]], 0, d); }
  t.box(M.wall, -0.55, 0.55, 19.4, 20.0, 0, 0.05); t.curve(() => t.arc(m, 0, 19.78, 0.3, 0.38, 0.05, 0.13, 0, Math.PI * 2, 14)); mask(t, m, 0, 19.78, 0.07, 0.42); for (const s of [-1, 1]) { scroll(t, m, s * (a - 0.18), 19.2, 19.72, 0, 0.36, 0.24); t.detail(0.09, () => { leaf(t, m, [s * (a - 0.18), 19.2], [s * (a - 0.18), 18.9], 0.18, 0.04, 0.08, 0, true); leaf(t, m, [s * 0.42, 19.62], [s * 0.72, 19.46], 0.18, 0.05, 0.07, 0, true); }); }
};
const lion = (q: Part, x: number, z: number): void => stamp(q, 'wickenburg lion', x, 0, z, (t) => { t.box(M.pale, -0.1, 0.1, 5.98, 6.24, 0, 0.26); mask(t, M.pale, 0, 6.08, 0.26, 0.26); });

interface Zone { a: number; b: number; z: number; joints: boolean; X: number[]; pair?: boolean }
const storeys = (L: number, zones: Zone[], cut: { left: number; right: number }) => (q: Part): void => {
  for (const { a, b, z, joints: j, X, pair } of zones) {
    W.forEach(([y0, y1, lo, hi], k) => { const top = k === 4 && L < 20 ? [2.2, 6.75, 9.1] : X, hs = top.map((x) => H(x, WIDE, lo, hi)); q.wall(M.wall, a, b, y0, y1, hs, z, 0.24); if (j && k < 4) joints(q, a, b, [7.24, 12.2, 16.66, 20.68][k], [11.5, 14.52, 20.36, 23.4][k], hs, z); });
    for (const k of [0, 1, 2, 3, 4]) for (const x of k === 4 && L < 20 ? [2.2, 6.75, 9.1] : X) at(q, x, z, (t) => { sash(t, W[k][2], W[k][3], k); stamp(t, `wickenburg dress ${k}`, 0, 0, 0, (u) => dress(u, k)); if (k === 0) stamp(t, 'wickenburg apron', 0, 6.82, 0.02, (u) => { carve(u, M.trim, 0, 0, 0.5, 0.3, 0.02, false); }); });
    if (pair) at(q, (X[0] + X[1]) / 2, z, (t) => hood(t, (X[1] - X[0]) / 2 + WIDE / 2)); else for (const x of X) stamp(q, 'wickenburg hood', x, 0, z, (t) => hood(t, WIDE / 2));
    if (j) { const e = L < 20 ? [0.3, 1.24, 3.16, 5.62, 7.88, 10.24, L - 0.32] : [a + 0.3, ...X.flatMap((x, i) => (i ? [(x + X[i - 1]) / 2] : [])), X[0] - 1.0, X[X.length - 1] + 1.0, b - 0.3]; for (const x of e) { q.box(M.trim, x - 0.2, x + 0.2, 23.9, 26.12, z, z + 0.07); q.box(M.trim, x - 0.24, x + 0.24, 26.0, 26.12, z, z + 0.11); } if (L < 20) { q.box(M.shade, 3.7, 5.08, 24.5, 26.0, z, z + 0.01); panel(q, M.trim, 3.62, 5.16, 24.42, 26.08, z, 0.08, 0.04); } }
  }
  // the ends stand out: their cheeks, and the ledges that go round them
  zones.forEach((o, i) => { const n = zones[i + 1]; if (!n) return; if (n.z < o.z) q.quad(M.wall, [o.b, -1, o.z], [o.b, -1, n.z], [o.b, TOP, n.z], [o.b, TOP, o.z], 0.85); else q.quad(M.wall, [n.a, -1, o.z], [n.a, -1, n.z], [n.a, TOP, n.z], [n.a, TOP, o.z], 0.85); });
  const line: Pt2[] = [...(cut.left ? [[zones[0].a - Math.cos(cut.left) * 0.02, zones[0].z - Math.sin(cut.left) * 0.02] as Pt2] : [[0, -0.4] as Pt2]), ...zones.flatMap((o): Pt2[] => [[o.a, o.z], [o.b, o.z]]), ...(cut.right ? [[zones[zones.length - 1].b + Math.cos(cut.right) * 0.02, zones[zones.length - 1].z - Math.sin(cut.right) * 0.02] as Pt2] : [[L, -0.4] as Pt2])], m = M.trim;
  const run = (p: Pt2[], c = m): void => { q.run(line, p, c); };
  round(q, m, line, 6.12, 6.58, 0.4); run([[0, 6.98], [0.08, 7.0], [0.12, 7.1], [0.17, 7.13], [0.17, 7.2], [0, 7.25]]); run([[0, 11.48], [0.05, 11.5], [0.05, 11.54], [0.02, 11.56], [0.02, 11.94], [0.1, 11.97], [0.16, 12.04], [0.17, 12.12], [0, 12.2]]); run([[0, 14.6], [0.05, 14.62], [0.05, 14.74], [0.08, 14.75], [0.08, 14.9], [0.13, 14.94], [0, 14.98]], M.pale); round(q, m, line, 15.28, 15.74, 0.4); run([[0, 16.34], [0.07, 16.36], [0.1, 16.48], [0.16, 16.5], [0.16, 16.58], [0, 16.62]]); run([[0, 20.38], [0.06, 20.4], [0.1, 20.52], [0.2, 20.56], [0.2, 20.63], [0, 20.68]]); round(q, m, line, 23.42, 23.84, 0.24);
  q.run(line, [[0, 26.12], [0.05, 26.14], [0.07, 26.24], [0, 26.28]], m); eaves(q, m, line, { teeth: [26.4, 26.5], con: [26.56, 26.62], top: TOP }, 0.74, 60);
  if (L < 20) q.quad(M.wall, [zones[0].a, 6.4, -0.6], [zones[0].a, 6.4, zones[0].z], [zones[0].a, TOP, zones[0].z], [zones[0].a, TOP, -0.6], 0.85);
  // carved strip of leaves under the second row of windows
  q.detail(0.09, () => { for (const { a, b, z } of zones) { const n = Math.round((b - a) / 0.62); for (let i = 0; i < n; i++) stamp(q, `wickenburg strip ${i % 2}`, a + ((i + 0.5) * (b - a)) / n, 11.75, z + 0.02, (t) => { const s = i % 2 ? 1 : -1; leaf(t, m, [-0.28, -0.12 * s], [0.02, 0.13 * s], 0.14, 0.02, 0.06, 0.05 * s, true); leaf(t, m, [0, 0.12 * s], [0.3, -0.1 * s], 0.14, 0.02, 0.06, -0.05 * s, true); }); } });
};

// ---------------------------------------------------------------- Morzinplatz
const LM = 11.79, AM = 0.754, TURN = (77 * Math.PI) / 180, XM = [2.2, 5.6, 9.0], moved = (d: number, f: (q: Part) => void) => (q: Part): void => { const t = new Part(); f(t); q.add(t, -d, 0, 0); };
const OUT = 0.14, /** both walls of the corner stand out, so that they meet a little further on */ EXT = OUT * Math.tan(TURN / 2);
const morzin = (whole: Part): void => at(whole, 0, OUT, (q) => {
  const open = [[2.1, 1.5], [5.72, 1.42], [9.05, 1.62]].map(([x, w], i) => H(x, w, i === 1 ? -0.4 : 0.1, 5.02)); q.wall(M.low, -EXT, LM + EXT, -1.4, 6.4, open, 0, 0.42);
  blocks(q, M.low, -EXT, LM + EXT, 0.5, 6.0, 0.5, 0, 0.07, { len: 1.45, wins: open.map((h) => ({ x: h.x, w: h.w + 0.78, lo: -1, hi: 5.44 })) });
  open.forEach((h, i) => at(q, h.x, 0, (t) => { const e = h.w / 2, c = i === 1 ? '#aaa79f' : M.pale; for (const s of [-1, 1]) t.box(c, s * (e + 0.18) - 0.18, s * (e + 0.18) + 0.18, -1.2, 5.4, 0, 0.1); t.box(c, -e, e, 5.02, 5.4, 0, 0.1);
    if (i === 1) { t.box('#77736b', -e, e, -1.3, 0.0, -0.9, 0.04); t.quad('#a19d95', [-e, 5.02, -0.9], [-e, 5.02, 0], [-e, 0, 0], [-e, 0, -0.9], 0.8); t.quad('#a19d95', [e, 5.02, 0], [e, 5.02, -0.9], [e, 0, -0.9], [e, 0, 0], 0.8); t.quad('#a19d95', [-e, 5.02, 0], [-e, 5.02, -0.9], [e, 5.02, -0.9], [e, 5.02, 0], 0.6); t.shop('home', -e, e, 0.02, 2.35, -0.88, { frame: M.dark, seed: 12, door: true }); t.box(M.pale, -e, e, 2.35, 2.45, -0.9, -0.82); t.pane({ x: 0, w: h.w, lo: 2.45, hi: 5.02 }, -0.88, M.dark, 1, 1, 0.07, '#4c5a55'); }
    else { t.box(M.foot, -e, e, -1.3, 0.1, -0.42, 0.06); t.box('#93b3a6', -e, e, 0.1, 0.62, -0.36, -0.32); t.shop('home', -e, e, 0.62, 3.76, -0.34, { frame: M.dark, seed: 10 + i }); t.box(M.sash, -e, e, 3.76, 3.9, -0.36, -0.22); t.pane({ x: 0, w: h.w, lo: 3.9, hi: 5.02 }, -0.34, M.sash, 4, 1, 0.06, M.glass); t.box(M.sash, -e, e, 4.42, 4.47, -0.34, -0.27); if (i === 2) t.text(M.red, 'ARTEMIDE', 0, 3.42, 0.2, -0.32, 0.015, 6.3); }
  }));
  q.box(M.foot, -EXT, 0.98, -1.4, 0.5, 0, 0.1); q.box(M.foot, 3.2, 4.65, -1.4, 0.5, 0, 0.1); q.box(M.foot, 6.8, 7.86, -1.4, 0.5, 0, 0.1); q.box(M.foot, 10.22, LM + EXT + 0.05, -1.4, 0.5, 0, 0.1); plateOf(q, 3.95, 3.35, 0.1, '1., Morzinplatz', 0.95);
  // glass case on the corner, spouts under the ledge
  q.box('#b8b9b6', 10.95, 11.4, 2.2, 4.72, 0.05, 0.16); q.box('#6f7a78', 11.0, 11.35, 2.27, 4.65, 0.16, 0.17); for (const x of [2.1, 9.0]) lion(q, x, 0);
  q.quad(M.low, [-EXT, -1.4, -0.6], [-EXT, -1.4, 0], [-EXT, 6.4, 0], [-EXT, 6.4, -0.6], 0.8);
});

// ---------------------------------------------------------------- Gonzagagasse
const LG = 48.82, AG = 0.7, J1 = 8.0, J2 = 37.8, R = 0.82, HI = 4.57, XG = [2.7, 5.65, 10.1, 13.0, 15.9, 18.85, 22.8, 26.75, 29.75, 32.75, 35.75, 40.25, 43.3, 46.4], PORTAL = 6;
const zones: Zone[] = [{ a: -EXT, b: J1, z: OUT, joints: true, X: [3.15, 5.2], pair: true }, { a: J1, b: J2, z: 0, joints: false, X: XG.slice(2, 11) }, { a: J2, b: LG, z: OUT, joints: true, X: XG.slice(11) }];
const arches = (q: Part): void => {
  for (const { a, b, z } of zones) {
    const xs = XG.map((x, i) => ({ x, i })).filter(({ x }) => x > a && x < b), hs = xs.map(({ x, i }) => H(x, i === PORTAL ? 2.1 : 2 * R, -0.6, i === PORTAL ? 4.95 : HI, true)); q.wall(M.low, a, b, -1.4, 6.4, hs, z, 0.4);
    const spring = 3.78; for (const [c, u, v] of (b === LG ? [[M.low, a, 41.72], [M.pink, 41.72, b]] : [[M.low, a, b]]) as [string, number, number][]) { blocks(q, c, u, v, 0.42, spring, 0.48, z, 0.09, { len: 5, wins: hs.map((h) => ({ x: h.x, w: h.w + 0.34, lo: -1, hi: 6 })) }); blocks(q, c === M.pink ? M.low : c, u, v, spring, 6.06, 0.456, z, 0.09, { len: 1.5, arches: hs.map((h) => ({ ...H(h.x, 2.96, -1, spring + 1.48, true), y: h.hi - h.w / 2, r: 1.5 })) }); }
    xs.forEach(({ x, i }, n) => { const h = hs[n], r = h.w / 2, y = h.hi - r, pink = i > 11, c = i === PORTAL ? M.pale : pink ? M.pink2 : '#bdb4a2', white = i >= 6;
      at(q, x, z, (t) => {
        voussoirs(t, pink ? M.pink : M.low, 0, y, r + 0.19, r + 0.66, 4, 0, 0.1, 1.47); { const k = [r + 0.19, r + 0.66]; t.prism(pink ? M.pink : M.low, [[-0.17 * k[0] + 0.012, y + k[0]], [0.17 * k[0] - 0.012, y + k[0]], [0.17 * k[1] - 0.012, y + k[1]], [-0.17 * k[1] + 0.012, y + k[1]]], 0, 0.13); } t.arc(c, 0, y, r, r + 0.17, 0, 0.06, 0, Math.PI, 14); for (const s of [-1, 1]) t.box(c, s * (r + 0.085) - 0.085, s * (r + 0.085) + 0.085, -0.6, y, 0, 0.06); t.box(M.foot, -r, r, -1.4, 0.05, -0.4, 0.05);
        // white wood with a fan light at the right, plain glass at the left
        const f = white ? M.sash : M.dark; if (white) { const door = [6, 9, 10, 12].includes(i); t.pane({ x: 0, w: 2 * r, lo: 0.06, hi: h.hi, arch: true }, -0.36, f, 1, 1, 0.11, M.glass); t.box(f, -r, r, 0.06, door ? 0.35 : 0.85, -0.38, -0.27); t.box(f, -r, r, 2.72, 3.3, -0.38, -0.27); for (const u of [-0.5, 0, 0.5]) t.box(f, u * r - 0.045, u * r + 0.045, 0.3, 3.0, -0.36, -0.28); t.detail(0.03, () => { for (const v of [1.45, 2.05]) t.box(f, -r, r, v - 0.02, v + 0.02, -0.35, -0.3); for (let k = 1; k < 6; k++) { const w = (Math.PI * k) / 6; t.limb(f, [Math.cos(w) * r * 0.35, y + Math.sin(w) * r * 0.35, -0.31], [Math.cos(w) * r * 0.95, y + Math.sin(w) * r * 0.95, -0.31], 0.025, 0.025, 4); } t.arc(f, 0, y, r * 0.32, r * 0.38, -0.34, -0.29, 0, Math.PI, 9); t.arc(f, 0, y, r * 0.64, r * 0.69, -0.34, -0.29, 0, Math.PI, 11); }); t.box(f, -r, r, y - 0.05, y + 0.04, -0.36, -0.27); }
        else { t.box('#93b3a6', -r, r, 0.06, 0.6, -0.38, -0.34); t.shop('home', -r, r, 0.6, 3.5, -0.36, { frame: f, seed: 40 + i }); t.box(M.pale, -r, r, 3.5, 3.6, -0.38, -0.28); t.pane({ x: 0, w: 2 * r, lo: 3.6, hi: h.hi, arch: true }, -0.36, f, 1, 1, 0.05, '#6f8a80'); }
      });
    });
    for (let k = 0; k < xs.length; k++) { const x = k + 1 < xs.length ? (xs[k].x + xs[k + 1].x) / 2 : xs[k].x + 1.5; if (x < b - 0.2) { lion(q, x, z); } }
    { const c = [a, ...hs.flatMap((h) => [h.x - h.w / 2 - 0.17, h.x + h.w / 2 + 0.17]), b]; for (let k = 0; k < c.length; k += 2) q.box(M.foot, c[k], c[k + 1], -1.4, 0.42, z, z + 0.12); }
  }
  plateOf(q, 0.75, 3.05, OUT + 0.1, '1., Gonzagagasse', 1.0);
  // sign of the hairdresser across the pavement
  at(q, 38.95, OUT, (t) => { t.box('#d3d2ce', -0.04, 0.04, 3.95, 4.38, 0.14, 1.5); t.box(M.iron, -0.02, 0.02, 4.38, 4.42, 0, 1.4); for (const s of [-1, 1]) t.on(s > 0 ? [0.04, 1.48] : [-0.04, 0.16], s > 0 ? [0.04, 0.16] : [-0.04, 1.48], (l, w) => l.text('#4a4b4c', 'ICHBIN', w / 2, 4.05, 0.24, 0.0, 0.008, 6.4)); });
};
const palace: FrontPlan = { house: 'context-2751', photos: ['commons:Palais Wickenburg-Gonzagagasse 1.JPG', 'commons:Wien - Gonzagagasse 01 - 01.JPG', 'commons:AT-76475-Gonzagagasse 01 - 03-ShiftN.jpg', 'commons:Gonzagagasse 02.JPG'], shop: -1, open: true, top: TOP, wall: M.wall, trim: M.trim, sashes: M.sash, lines: [{ edges: [4], at: [] }, { edges: [6, 7], at: [] }], rows: [none], members: placed(S, [['M', 0], ['Mg', 0], ['G', 1], ['Gg', 1]]) };
export const frontsE: FrontPlan[] = [palace];
export const salzgriesE: Pieces = { [`${S}M`]: moved(AM, storeys(LM, [{ a: -EXT, b: LM + EXT, z: OUT, joints: true, X: XM }], { left: TURN, right: TURN })), [`${S}Mg`]: moved(AM, morzin), [`${S}G`]: moved(AG, storeys(LG, zones, { left: TURN, right: 0 })), [`${S}Gg`]: moved(AG, arches) };
