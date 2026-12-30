import type { Pt2 } from '../../../types';
import { Part } from '../../heroes/iconicKit';
import { frame as panel } from '../../heroes/palaceKit';
import { stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontPlan, Pieces } from '../plan';
import type { Hole } from './herrengassePieces';
import { base, bowed, none, pil, placed, plateOf, share } from './ringKit';
import { cornerBlocks, deep, eaves, onAxes, round, window, type Dress } from './textilKit';

/** Concordiaplatz 2 with Neutorgasse 1–3, a grid of white marble over a dark ground floor, and Concordiaplatz 1 with Börsegasse 2–4, the white house of the 1870s beside it */
const S = 'concordia', flat = { frame: 0, sill: false } as const, two: [number, number] = [2, 2];
const at = (q: Part, x: number, z: number, draw: (t: Part) => void): void => { const t = new Part(); draw(t); q.add(t, x, 0, z); };
const shut = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [String(i + 1), null]));
/** always the same number between 0 and 1 for one window */
const dice = (a: number, b: number): number => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- Concordiaplatz 2, Neutorgasse 1–3
const M = { wall: '#c6c3bb', trim: '#cbc9c1', seam: '#a5a29a', sash: 'sash#4a4a47', dark: 'metal#4b4d4e', stone: '#6d6a66', slab: '#a9a89f', blind: '#8f8e89' };
const LA = 21.14, LB = 6.86, LC = 21.5, PITCH = 3.02, GROUND = 4.2, STEP = 0.32;
const bays = (L: number, first: number): number[] => Array.from({ length: 7 }, (_, k) => first + k * PITCH).filter((x) => x < L);
const BA = bays(LA, LA - 1.5 - 6 * PITCH), BC = bays(LC, 1.66), pair = (b: readonly number[]): number[] => b.flatMap((x) => [x - 0.66, x + 0.66]);
const FLOOR = Array.from({ length: 7 }, (_, k): [number, number] => [4.97 + k * 2.93, 6.68 + k * 2.9]);
/** flat piers between the pairs of windows, thin ones inside them, sunk fields under them, slatted blinds */
const grid = (L: number, B: readonly number[], seed: number) => (q: Part): void => {
  for (const x of [B[0] - PITCH / 2, ...B.map((b) => b + PITCH / 2)]) { const a = Math.max(0, x - 0.18), b = Math.min(L, x + 0.18); if (b > a) q.box(M.trim, a, b, GROUND, 24.2, 0, 0.17); }
  for (const x of B) q.box(M.trim, x - 0.13, x + 0.13, GROUND, 24.2, 0, 0.08);
  B.forEach((c, i) => FLOOR.forEach(([lo, hi], k) => { const below = k ? FLOOR[k - 1][1] : GROUND; for (const s of [-1, 1]) { const x = c + s * 0.66, d = dice(i * 2 + s + seed, k * 3 + 1);
    q.box(M.dark, x - 0.51, x + 0.51, lo - 0.04, lo + 0.02, -0.1, 0.05);
    q.detail(0.02, () => { const y0 = below + 0.16, y1 = lo - 0.16; if (y1 - y0 < 0.4) return; q.flat(M.seam, x - 0.42, x + 0.42, y0, y0 + 0.016, 0.004); q.flat(M.seam, x - 0.42, x + 0.42, y1 - 0.016, y1, 0.004); q.flat(M.seam, x - 0.42, x - 0.404, y0, y1, 0.004); q.flat(M.seam, x + 0.404, x + 0.42, y0, y1, 0.004); });
    q.box(M.dark, x - 0.5, x + 0.5, lo + 0.42, lo + 0.48, -0.2, -0.11);
    if (d > 0.36) { const down = d > 0.78 ? hi - lo : (hi - lo) * (0.35 + d * 0.5), m = dice(i + seed, k) > 0.5 ? '#77756f' : M.blind; q.box(m, x - 0.5, x + 0.5, hi - down, hi, -0.13, -0.095); q.detail(0.03, () => { const n = Math.round(down / 0.13); for (let j = 1; j < n; j++) q.flat('#5b5a56', x - 0.5, x + 0.5, hi - down + (j * down) / n - 0.012, hi - down + (j * down) / n + 0.012, -0.093); }); } } }));
};
/** shops behind pillars of dark stone; no names, the photographs show none that can be read */
const under = (L: number, posts: readonly number[], doors: readonly number[], seed: number, foot = true) => {
  const w = 0.56, gaps = posts.slice(0, -1).map((p, i): [number, number] => [p + w / 2, posts[i + 1] - w / 2]);
  return base([{ a: 0, b: L, top: GROUND, wall: M.stone, trim: M.stone, course: 0, holes: gaps.map(([a, b]): Hole => ({ x: (a + b) / 2, w: b - a, lo: -0.6, hi: 3.62, arch: false, as: 'none', open: true, ring: 0 })) }], (q) => {
    if (foot) deep(q, M.stone, 0, w / 2, 0.02); for (const p of posts) { const a = Math.max(0, p - w / 2), b = Math.min(L, p + w / 2); q.detail(0.02, () => { for (let y = 0.7; y < 3.5; y += 0.92) q.flat('#53504c', a, b, y, y + 0.014, 0.004); }); }
    gaps.forEach(([a, b], i) => { const door = doors.includes(i); q.box('#4c4a47', a, b, -0.6, 0.3, -0.75, door ? -0.62 : -0.5); q.shop(i % 3 === 1 ? 'bank' : 'generic', a, b, door ? 0.04 : 0.3, 2.86, -0.6, { frame: M.dark, seed: seed + i, door }); q.box(M.dark, a, b, 2.86, 2.94, -0.66, -0.5); q.pane({ x: (a + b) / 2, w: b - a, lo: 2.94, hi: 3.62 }, -0.58, M.dark, 2, 1, 0.05, '#39403f'); for (const [x, s] of [[a, 1], [b, -1]] as const) q.quad(M.stone, ...((s > 0 ? [[x, -0.6, -0.3], [x, -0.6, -0.75], [x, 3.62, -0.75], [x, 3.62, -0.3]] : [[x, -0.6, -0.75], [x, -0.6, -0.3], [x, 3.62, -0.3], [x, 3.62, -0.75]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]), 0.7); q.quad(M.slab, [a, 3.62, -0.3], [b, 3.62, -0.3], [b, 3.62, -0.75], [a, 3.62, -0.75], 0.5); });
  });
};
const PA = [0.16, ...BA.map((b) => b + PITCH / 2)].filter((p) => p < LA + 0.1).map((p) => Math.min(p, LA - 0.28)), PB = [0.28, 3.5, LB - 0.28], PC = [0.2, ...BC.map((b) => b + PITCH / 2)].map((p) => Math.min(p, LC - 0.28));
/** canopy and roof slab go round the corner, drawn from the side of the square */
const wrap = (q: Part): void => {
  const line: Pt2[] = [[0, 0], [LA, 0], [LA, -LB], [LA - STEP, -LB], [LA - STEP, -LB - LC]];
  q.run(line, [[0, 3.66], [1.02, 3.72], [1.05, 3.74], [1.05, 3.9], [1.0, 3.93], [0, 4.02]], M.dark); q.run(line, [[0.9, 4.0], [0.93, 4.0], [0.93, 4.04], [0.9, 4.04]], M.dark);
  q.run(line, [[0, 24.12], [0.94, 24.22], [0.98, 24.26], [1.0, 24.6], [0.94, 24.66], [-0.5, 24.8]], M.slab);
  // set back above it: the low upper roof
  q.run([[2.2, -0.2], [LA - 0.4, -0.2]], [[0, 25.2], [0.35, 25.24], [0.38, 25.42], [-0.4, 25.5]], M.slab);
};
const blind = (q: Part): void => { q.detail(0.03, () => { for (let k = 0, y = GROUND + 0.5; y < 24; y += 0.98, k++) { q.flat(M.seam, 0, LB, y, y + 0.012, 0.004); for (let x = k % 2 ? 0.55 : 1.1; x < LB; x += 1.12) q.flat(M.seam, x, x + 0.012, y - 0.98, y, 0.004); } }); };
const row2 = FLOOR.map(([lo, hi], k): FrontPlan['rows'][number] => ({ ...flat, y: [k ? FLOOR[k - 1][1] + 0.1 : GROUND, k === 6 ? 25.6 : hi + 0.1], lo, hi, w: 1.02, sash: [1, 1] }));
const N2: FrontPlan = {
  house: 'context-2096', photos: ['commons:Concordiaplatz 07.JPG', 'commons:Concordiaplatz 08.JPG', 'commons:Concordiaplatz 02.JPG', 'commons:Concordiaplatz 03.JPG'], shop: -1, open: true, top: 25.6, wall: M.wall, trim: M.trim, sashes: M.sash,
  lines: [{ edges: [4], at: share(pair(BA), LA) }, { edges: [5], at: [0.5], rows: shut(7) }, { edges: [6], at: [0.5], rows: shut(7) }, { edges: [7], at: share(pair(BC), LC) }],
  rows: [none, ...row2], members: [...placed(S, [['MarbleA', 0], ['GridA', 0], ['Wrap', 0], ['MarbleB', 1], ['Blind', 1], ['MarbleS', 2], ['MarbleC', 3], ['GridC', 3]])],
};

// ---------------------------------------------------------------- Concordiaplatz 1, Börsegasse 2–4
const W = { wall: '#cfcec8', trim: '#d3d2cc', shade: '#a3a29b', foot: '#98958e', sash: 'sash#d0cfc9', glass: '#465350', roof: '#7c7d7b' };
const L5 = 28.67, L6 = 21.13, J5 = L5 - 5.3, J6 = 7.15, OUT = 0.15;
const X5 = [...Array.from({ length: 8 }, (_, k) => 1.86 + k * 2.86), L5 - 2.5], X6 = [3.55, 8.5, 11.25, 14, 16.75, 19.5], TOP = 9.44;
const middle = (X: readonly number[], c: number): number[] => X.filter((_, i) => i !== c);
const F3c: Dress = { h: 0.56, lo: 13.9, hi: 16.05, f: [0.13, 0.05], pier: { w: 0.27, d: 0.2, cap: 'leaves', foot: 0.22 }, ap: { y: 13.12, as: 'bal', d: 0.16 }, top: 17.3, out: 0.5 };
const F3: Dress = { h: 0.55, lo: 13.9, hi: 16.0, f: [0.12, 0.05], pier: { w: 0.26, d: 0.19, cap: 'ionic', foot: 0.2 }, ap: { y: 13.12, as: 'bal', d: 0.15 }, top: 16.94, out: 0.46, rise: 0.74, round: true };
const F4c: Dress = { h: 0.54, lo: 18.2, hi: 20.15, f: [0.13, 0.05], pier: { w: 0.26, d: 0.18, cap: 'leaves', foot: 0.2 }, top: 21.26, out: 0.46, rise: 0.74 };
const F4: Dress = { h: 0.5, lo: 18.2, hi: 20.1, f: [0.2, 0.06], con: 0.5, top: 20.96, out: 0.42, rise: 0.74 };
const small = (q: Part, x: number, z: number): void => stamp(q, 'concordia small', x, 0, z, (t) => {
  const m = W.trim, h = 0.5; bowed(t, m, h, 23.52, 0.16, -0.18, 0.02); panel(t, m, -0.68, 0.68, 22.1, 23.7, 0, 0.18, 0.05); t.box(m, -0.74, 0.74, 21.98, 22.1, 0, 0.13);
  const p = (d: number): Pt2[] => [[-0.76, 23.6 + d], [-0.42, 23.77 + d], [0, 23.83 + d], [0.42, 23.77 + d], [0.76, 23.6 + d]]; t.prism(m, [...p(0).reverse().map((v): Pt2 => v), ...p(0.12)].reverse(), 0, 0.17); t.prism(m, [[-0.1, 23.42], [0.1, 23.42], [0.17, 24.05], [-0.17, 24.05]], 0, 0.22);
});
const lower = (L: number, X: readonly number[], c: number, doors: readonly number[]) => {
  const left = c === 0, J = left ? J6 : J5, rest = middle(X, c), big = { x: X[c], w: left ? 2.3 : 1.9 };
  const plain: Hole[] = rest.flatMap((x, i): Hole[] => [{ x, w: doors.includes(i) ? 1.36 : 1.56, lo: doors.includes(i) ? -0.3 : 1.12, hi: 4.37, arch: false, as: 'none', open: true, ring: 0 }, { x, w: 1.52, lo: 5.86, hi: 7.72, arch: false, as: 'none', open: true, ring: 0 }]);
  const fine: Hole[] = [{ x: big.x, w: big.w - 0.2, lo: 1.12, hi: 4.37, arch: false, as: 'none', open: true, ring: 0 }, { x: big.x, w: big.w, lo: 5.86, hi: 7.76, arch: false, as: 'none', open: true, ring: 0 }];
  const o = { top: TOP, wall: W.wall, trim: W.trim, course: 0, split: 5.2 }, bay = { ...o, a: left ? 0 : J, b: left ? J : L, z: OUT, holes: fine }, side = { ...o, a: left ? J : 0, b: left ? L : J, holes: plain };
  return base(left ? [bay, side] : [side, bay], (q) => {
    const m = W.trim, z = -0.2, glazed = (x: number, w: number, lo: number, hi: number, n: number, dz = 0): void => q.pane({ x, w, lo, hi }, z + dz, W.sash, n, lo < 5 ? 1 : 0, 0.07, W.glass);
    rest.forEach((x, i) => {
      if (doors.includes(i)) at(q, x, -0.3, (t) => { t.box(W.sash, -0.68, 0.68, -0.6, 3.1, -0.06, 0); for (const s of [-1, 1]) for (const [a, b] of [[0.15, 1.0], [1.12, 2.9]]) panel(t, W.sash, s * 0.33 - 0.28, s * 0.33 + 0.28, a, b, 0, 0.05, 0.04); t.box(W.sash, -0.68, 0.68, 3.1, 3.2, 0, 0.08); t.pane({ x: 0, w: 1.36, lo: 3.2, hi: 4.37 }, 0, W.sash, 1, 5, 0.04, '#5c625f'); });
      else { q.shop('generic', x - 0.78, x + 0.78, 1.12, 3.2, z, { frame: W.sash, seed: 70 + i }); q.box(W.sash, x - 0.78, x + 0.78, 3.2, 3.29, z - 0.04, z + 0.06); q.pane({ x, w: 1.56, lo: 3.29, hi: 4.37 }, z, W.sash, 1, 1, 0.06, W.glass); q.box(m, x - 0.86, x + 0.86, 1.0, 1.12, 0, 0.1); q.box('#3a3d3c', x - 0.62, x + 0.62, 0.2, 0.78, 0, 0.105); panel(q, W.sash, x - 0.62, x + 0.62, 0.2, 0.78, 0.09, 0.05, 0.03); }
      glazed(x, 1.52, 5.86, 7.72, 2); q.box(m, x - 0.84, x + 0.84, 5.74, 5.86, 0, 0.12);
    });
    // broad flat piers over both storeys, a drain pipe beside some of them
    const P = rest.slice(0, -1).map((x, i) => (x + rest[i + 1]) / 2), end = left ? L - 0.24 : 0.24; for (const [i, x] of [...P, end].entries()) { const w = x === end ? 0.24 : 0.48; q.box(m, x - w, x + w, 0.96, 7.62, 0, 0.1); q.box(m, x - w - 0.03, x + w + 0.03, 7.62, 7.72, 0, 0.14); q.box(m, x - w, x + w, 7.72, 7.84, 0, 0.12); q.box(m, x - w - 0.07, x + w + 0.07, 7.84, 7.96, 0, 0.2); if (i === 1) q.limb('metal#b7b6b0', [x - w - 0.12, 0.3, 0.08], [x - w - 0.12, 9.0, 0.08], 0.05, 0.05, 6); }
    // the bay at the corner: double piers of blocks, a wide window over a wide window
    const x = big.x, w = big.w / 2; q.shop('generic', x - w + 0.1, x + w - 0.1, 1.12, 3.2, z + OUT, { frame: W.sash, seed: 90 }); q.box(W.sash, x - w + 0.1, x + w - 0.1, 3.2, 3.29, z + OUT - 0.04, z + OUT + 0.06); q.pane({ x, w: 2 * w - 0.2, lo: 3.29, hi: 4.37 }, z + OUT, W.sash, 1, 1, 0.06, W.glass); q.pane({ x, w: 2 * w, lo: 5.86, hi: 7.76 }, z + OUT, W.sash, 3, 0, 0.08, W.glass);
    at(q, x, OUT, (t) => { panel(t, m, -w - 0.14, w + 0.14, 1.0, 4.6, 0, 0.16, 0.05); t.box(m, -w - 0.16, w + 0.16, 5.2, 5.4, 0, 0.12); t.box(m, -w - 0.12, w + 0.12, 4.74, 5.2, 0, 0.03); panel(t, m, -w + 0.02, w - 0.02, 4.8, 5.14, 0.03, 0.04, 0.03); t.box(m, -w - 0.1, w + 0.1, 5.74, 5.86, 0, 0.12); t.box('#3a3d3c', -w + 0.3, w - 0.3, 0.2, 0.78, 0, 0.105); panel(t, W.sash, -w + 0.3, w - 0.3, 0.2, 0.78, 0.09, 0.05, 0.03);
      const lim: [number, number] = left ? [-x, J - x] : [J - x, L - x]; for (const [a, b] of [[lim[0], -w - 0.18], [w + 0.18, lim[1]]]) { const c1 = (a + b) / 2; for (const [u, v] of [[a, c1 - 0.03], [c1 + 0.03, b]]) { for (let k = 0; k < 15; k++) t.box(m, u, v, 1.0 + k * 0.44, 1.0 + k * 0.44 + 0.36, 0, 0.09); t.box(m, u, v, 7.6, 7.7, 0, 0.13); t.box(m, u, v, 7.82, 7.96, 0, 0.2); } } });
    const foot = (a: number, b: number, zz: number): void => { q.box(W.foot, a, b, -1.4, 0.92, 0, zz + 0.09); q.box(W.foot, a, b, 0.92, 0.98, 0, zz + 0.05); }; foot(left ? 0 : J, left ? J : L, OUT);
    { const cut = [left ? J : 0, ...doors.map((i) => rest[i]).flatMap((x) => [x - 0.68, x + 0.68]), left ? L : J]; for (let i = 0; i < cut.length; i += 2) foot(cut[i], cut[i + 1], 0); for (const i of doors) q.box(W.foot, rest[i] - 0.68, rest[i] + 0.68, -1.4, -0.02, -0.4, 0.05); }
    if (left) plateOf(q, 1.3, 3.5, OUT + 0.1, '1., Concordiaplatz', 0.95); else plateOf(q, L - 0.75, 3.5, OUT + 0.1, '1., Börsegasse', 0.95);
  });
};
/** dresses of the upper windows and the flat blocks at the edges of the corner bay */
const upperOf = (L: number, X: readonly number[], c: number) => (q: Part): void => {
  const m = W.trim, left = c === 0, J = left ? J6 : J5; middle(X, c).forEach((x) => { window(q, m, x, F3); window(q, m, x, F4); small(q, x, 0); for (const s of [-1, 1]) q.box(m, x + s * 0.5 - 0.1, x + s * 0.5 + 0.1, 17.84, 18.06, 0, 0.12); });
  window(q, m, X[c], F3c, OUT); window(q, m, X[c], F4c, OUT); small(q, X[c], OUT); at(q, X[c], OUT, (t) => { t.box(m, -0.98, 0.98, 18.0, 18.2, 0, 0.24); for (const s of [-1, 1]) t.box(m, s * 0.82 - 0.17, s * 0.82 + 0.17, 17.76, 18.0, 0, 0.18); });
  X.forEach((x, i) => at(q, x, i === c ? OUT : 0, (t) => { panel(t, m, -0.73, 0.73, 9.72, 11.96, 0, 0.18, 0.06); t.prism(m, [[-0.14, 11.76], [0.14, 11.76], [0.24, 12.5], [-0.24, 12.5]], 0, 0.2); for (const s of [-1, 1]) t.prism(m, (s > 0 ? [[0.62, 11.8], [0.9, 11.8], [0.9, 12.3], [0.72, 12.3]] : [[-0.9, 11.8], [-0.62, 11.8], [-0.72, 12.3], [-0.9, 12.3]]) as Pt2[], 0, 0.13); t.box(m, -0.8, 0.8, 9.62, 9.76, 0, 0.13); }));
  const e = left ? [0, J] : [J, L]; for (const [x, d] of [[e[0], 1], [e[1], -1]] as const) cornerBlocks(q, m, x, d, OUT, 12.72, 24.1, { h: 0.46, long: 1.02, short: 0.86, d: 0.08 });
  // narrow band with rings between the small windows
  const all = [...X].sort((a, b) => a - b), cut = [0, ...all.flatMap((x) => [x - 0.76, x + 0.76]), L]; for (let i = 0; i < cut.length; i += 2) { const mid = (cut[i] + cut[i + 1]) / 2, z = left ? (mid < J ? OUT : 0) : mid > J ? OUT : 0; let a = cut[i], b = cut[i + 1]; const parts: [number, number, number][] = a < J && b > J ? [[a, J, left ? OUT : 0], [J, b, left ? 0 : OUT]] : [[a, b, z]]; for ([a, b] of parts) { const v = parts.find((p) => p[0] === a)![2]; q.box(m, a, b, 21.84, 21.92, v, v + 0.07); q.box(m, a, b, 22.18, 22.28, v, v + 0.12); q.detail(0.07, () => { const n = Math.max(1, Math.round((b - a) / 0.24)); for (let k = 0; k < n; k++) q.box(m, a + ((k + 0.2) * (b - a)) / n, a + ((k + 0.8) * (b - a)) / n, 21.95, 22.15, v, v + 0.05); }); } }
};
/** ledges and eaves round the corner, drawn from Börsegasse */
const ring1 = (q: Part): void => {
  const m = W.trim, p: Pt2[] = [[0, 0], [J5, 0], [J5, OUT], [L5 + OUT, OUT], [L5 + OUT, -J6], [L5, -J6], [L5, -L6]];
  round(q, m, p, 7.96, 8.16, 0.12); q.run(p, [[0, 8.16], [0.05, 8.2], [0.05, 8.78], [0, 8.8]], m); round(q, m, p, 8.76, 9.44, 0.5, true); round(q, m, p, 12.24, 12.66, 0.34); q.run(p, [[0, 12.62], [0.12, 12.66], [0.12, 13.02], [0.16, 13.06], [0.16, 13.14], [0, 13.18]], m);
  eaves(q, m, p, { teeth: [24.1, 24.36], con: [24.5, 25.08], top: 25.8 }, 0.95, 0.62);
};
const N1: FrontPlan = {
  house: 'context-2091', photos: ['commons:Concordiaplatz 06.JPG', 'commons:Concordiaplatz 04.JPG'], shop: -1, open: true, top: 25.82, wall: W.wall, trim: W.trim, sashes: W.sash,
  lines: [{ edges: [5], at: share(X5, L5), out: [[onAxes(X5, J5, L5), 9, OUT]] }, { edges: [6], at: share(X6, L6), out: [[-1, onAxes(X6, J6, L6), OUT]] }],
  rows: [none, { ...flat, y: [TOP, 12.66], lo: 9.8, hi: 11.78, w: 1.1, sash: two, face: 'rough', course: 0.4, len: 1.05, deep: 0.06 }, { ...flat, y: [12.66, 17.6], lo: 13.9, hi: 16.0, w: 1.1, sash: two }, { ...flat, y: [17.6, 21.84], lo: 18.2, hi: 20.12, w: 1.02, sash: two }, { ...flat, y: [21.84, 25.82], lo: 22.1, hi: 23.52, w: 1.0, sash: two }],
  members: [...placed(S, [['White5', 0], ['Up5', 0], ['Ring5', 0], ['White6', 1], ['Up6', 1]])],
};
export const frontsA: FrontPlan[] = [N1, N2];
export const concordiaA: Pieces = {
  [`${S}MarbleA`]: under(LA, PA, [3], 10), [`${S}GridA`]: grid(LA, BA, 1), [`${S}Wrap`]: wrap, [`${S}MarbleB`]: under(LB, PB, [], 20), [`${S}Blind`]: blind, [`${S}MarbleS`]: base([{ a: 0, b: STEP, top: GROUND, wall: M.stone, trim: M.stone, course: 0, holes: [] }]), [`${S}MarbleC`]: under(LC, PC, [2], 30), [`${S}GridC`]: grid(LC, BC, 40),
  [`${S}White5`]: lower(L5, X5, 8, [1]), [`${S}Up5`]: upperOf(L5, X5, 8), [`${S}Ring5`]: ring1, [`${S}White6`]: lower(L6, X6, 0, [4]), [`${S}Up6`]: upperOf(L6, X6, 0),
};
