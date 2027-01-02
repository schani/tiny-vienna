import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { plainRows } from '../../heroes/palaceKit';
import { carve, cartouche } from '../../heroes/hofburgOrnament';
import { COPPER, FIRE, STATION as S } from './plan';

/** Central fire station, Am Hof 9: white post-war building with coupled windows, wooden gates, green copper roof with gabled dormers, cooling plant on top. */
const TRIM = 'clean#e4e0d5';
const SASH = '#f3f1ea';
const WOOD = '#96562c';
const ROWS: Pt2[] = [[6.2, 8.1], [9.6, 11.55], [13.05, 15.0], [16.35, 18.15]];

function windows(q: Part, x: number, pair: boolean, seed: number) {
  const list = pair ? [x - 0.72, x + 0.72] : [x];
  for (const [r, [lo, hi]] of ROWS.entries()) {
    const wins = list.map((c): Win => ({ x: c, w: 1.12, lo, hi }));
    const h = (pair ? 1.28 : 0.56) + 0.14;
    for (const w of wins) { q.pane(w, -0.13, SASH, 2, 3, 0.07); q.box(TRIM, w.x - 0.65, w.x + 0.65, w.hi, w.hi + 0.09, 0, 0.05); }
    for (const c of pair ? [x - h, x, x + h] : [x - h, x + h]) q.box(TRIM, c - 0.08, c + 0.08, lo, hi + 0.09, 0, 0.05);
    q.box(TRIM, x - h - 0.14, x + h + 0.14, hi + 0.09, hi + 0.2, 0, 0.09);
    q.box(TRIM, x - h - 0.2, x + h + 0.2, hi + 0.2, hi + 0.28, 0, 0.17);
    q.box(TRIM, x - h - 0.16, x + h + 0.16, lo - 0.14, lo, 0, 0.18);
    q.box(TRIM, x - h - 0.02, x + h + 0.02, lo - 0.42, lo - 0.14, 0, 0.05);
    for (const s of [-1, 1]) q.box(TRIM, x + s * (h - 0.05) - 0.07, x + s * (h - 0.05) + 0.07, lo - 0.34, lo - 0.14, 0, 0.13);
    // awnings let down before some windows of the top floor
    if (r === 3 && (seed * 7) % 5 < 2) for (const w of wins) { const c = seed % 2 ? '#d9b341' : '#c9793a'; const k = 0.55 + 0.35 * ((seed * 3) % 4) / 4; q.quad(q.canvas(c), [w.x - 0.55, hi - 1.8 * k, 0.12], [w.x + 0.55, hi - 1.8 * k, 0.12], [w.x + 0.55, hi, 0.05], [w.x - 0.55, hi, 0.05]); q.limb('#d8d6ce', [w.x - 0.56, hi - 1.8 * k, 0.12], [w.x + 0.56, hi - 1.8 * k, 0.12], 0.02, 0.02, 5); }
  }
}
const holes = (axes: Array<[number, boolean]>, r: number): Win[] => axes.flatMap(([x, pair]) => (pair ? [x - 0.72, x + 0.72] : [x]).map((c): Win => ({ x: c, w: 1.12, lo: ROWS[r][0], hi: ROWS[r][1] })));

/** arched gate of vertical boards with iron straps */
function gate(q: Part, w: Win) {
  const [r, s] = [w.w / 2, w.hi - w.w / 2];
  const z = -0.38;
  const n = Math.round(w.w / 0.2);
  for (let i = 0; i < n; i++) {
    const [a, b] = [w.x - r + (w.w * i) / n, w.x - r + (w.w * (i + 1)) / n];
    const top = (x: number) => s + Math.sqrt(Math.max(0, r * r - (x - w.x) ** 2));
    q.prism(i % 2 ? WOOD : '#8c4f27', [[a, 0.2], [b - 0.015, 0.2], [b - 0.015, top(b)], [a, top(a)]], z - 0.05, z);
  }
  for (const y of [0.7, s - 0.1]) q.box('#7d4522', w.x - r, w.x + r, y, y + 0.16, z, z + 0.05);
  q.box('#5d341b', w.x - 0.03, w.x + 0.03, 0.2, w.hi, z, z + 0.06);
  for (const k of [-1, 1]) { const o: Win = { x: w.x + k * r * 0.5, w: r * 0.62, lo: s - 0.05 + 0.2, hi: s + r * 0.55 }; q.pane(o, z + 0.02, '#7d4522', 2, 1, 0.05); q.ball('#cfc9b8', [w.x + k * 0.13, 1.25, z + 0.08], 0.04, 6); }
  q.surround(TRIM, w, 0, 0.3, 0.08, 0);
  q.prism(TRIM, [[w.x - 0.14, w.hi - 0.02], [w.x + 0.14, w.hi - 0.02], [w.x + 0.2, w.hi + 0.42], [w.x - 0.2, w.hi + 0.42]], 0, 0.16);
  for (const k of [-1, 1]) q.lathe('#c4beb0', [[0.2, 0.2], [0.19, 0.5], [0.1, 0.68], [0, 0.72]], w.x + k * (r + 0.22), 0.2, 9);
}
/** wall lantern on a bracket */
function lantern(q: Part, x: number, y: number) {
  q.limb('#2f4438', [x, y - 0.25, 0], [x, y - 0.2, 0.55], 0.025, 0.025, 5);
  q.limb('#2f4438', [x, y - 0.6, 0], [x, y - 0.22, 0.4], 0.018, 0.018, 5);
  q.lathe('lamp#fff0cf', [[0.09, y - 0.15], [0.16, y + 0.24]], x, 0.55, 6);
  q.lathe('#2f4438', [[0.2, y + 0.24], [0.1, y + 0.4], [0.03, y + 0.46], [0, y + 0.52]], x, 0.55, 6);
}

function face(p: Part, a: Pt2, b: Pt2, axes: Array<[number, boolean]>, gates: Win[], small: number[], from = 0) {
  p.on(a, b, (q, l) => {
    const low = [...gates, ...small.map((x): Win => ({ x, w: 0.8, lo: 2.7, hi: 3.6 }))].sort((u, v) => u.x - v.x);
    q.wall(FIRE, from, l, 0.2, S.base, low, 0, 0.4);
    ROWS.forEach((_, r) => q.wall(FIRE, r ? 0 : from, l, r ? (ROWS[r - 1][1] + ROWS[r][0]) / 2 : S.base, r < 3 ? (ROWS[r][1] + ROWS[r + 1][0]) / 2 : S.eaves + 0.1, holes(axes, r), 0, 0.18));
    axes.forEach(([x, pair], i) => windows(q, x, pair, i + Math.round(l)));
    for (const w of gates) gate(q, w);
    for (const x of small) { const w: Win = { x, w: 0.8, lo: 2.7, hi: 3.6 }; q.pane(w, -0.3, '#585d5f', 1, 1, 0.05); q.surround(TRIM, w, 0, 0.12, 0.04, 0.08); }
    // broad courses on the ground floor
    for (let y = 1.25; y < 5.3; y += 0.82) { let x = 0; for (const w of [...low.filter((o) => o.lo - 0.15 < y && o.hi + 0.4 > y), { x: l + 0.6, w: 1.2 - 0.7, lo: 0, hi: 9 }]) { const e = w.x - w.w / 2 - 0.36; if (e > x) q.flat('#c9c4b8', x, e, y - 0.014, y + 0.014, 0.008); x = w.x + w.w / 2 + 0.36; } }
    let x = 0;
    for (const w of [...gates, { x: l + 1, w: 2 }]) { q.box('#cfcabd', x, w.x - w.w / 2, 0.2, 0.75, 0, 0.09); x = w.x + w.w / 2; }
  });
}

/** niche of the angel near the corner; the front from the corner to STRIP is drawn together with it */
const NICHE = { x: 2.6, w: 1.44, lo: S.base, hi: 8.78, arch: true, deep: 0.62 };
const STRIP = 3.4;
/** hollow for the figure, running down round its carved console to a point; both stand in sculptures.json */
function niche(q: Part) {
  const { x, hi, deep } = NICHE;
  const r = NICHE.w / 2;
  // half width by height, from the point below the console up to the cornice
  const bowl: Pt2[] = [[0.01, 4.8], [0.07, 4.85], [0.25, 4.98], [0.5, 5.13], [0.64, 5.3], [0.7, 5.45], [r, S.base]];
  const dome = Array.from({ length: 9 }, (_, i): Pt2 => { const a = (i / 8) * (Math.PI / 2); return [Math.max(0.001, Math.cos(a) * r), hi - r + Math.sin(a) * r]; });
  const rows = [...bowl, ...dome];
  const n = 18;
  const at = ([h, y]: Pt2, i: number, k: number): V3 => { const a = Math.PI * (1 - i / n); return [x + Math.cos(a) * h, y, (-Math.sin(a) * h * deep * k) / r]; };
  q.curve(() => { for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) q.quad(FIRE, at(rows[j], i, 1), at(rows[j], i + 1, 1), at(rows[j + 1], i + 1, 1), at(rows[j + 1], i, 1), 0.78 + 0.16 * Math.abs((i + 0.5) / n - 0.5) * 2); });
  // the front around it
  const seam = (ROWS[0][1] + ROWS[1][0]) / 2;
  q.wall(FIRE, 0, STRIP, S.base, seam, [NICHE], 0, 0.01);
  q.flat(FIRE, 0, STRIP, 0.2, bowl[0][1], 0);
  for (let j = 0; j + 1 < bowl.length; j++) {
    const [[a, y0], [b, y1]] = [bowl[j], bowl[j + 1]];
    q.quad(FIRE, [0, y0, 0], [x - a, y0, 0], [x - b, y1, 0], [0, y1, 0]);
    q.quad(FIRE, [x + a, y0, 0], [STRIP, y0, 0], [STRIP, y1, 0], [x + b, y1, 0]);
  }
  q.surround(TRIM, { ...NICHE, lo: S.base + 0.05 }, 0, 0.18, 0.09, 0);
  q.arc('#7c837f', x, hi - r, r + 0.18, r + 0.2, 0, 0.12, 0, Math.PI, 14);
  // stone that ties the console to the wall
  q.box('#cbbba5', x - 0.2, x + 0.2, 5.12, 5.6, -0.6, -0.2, true);
}

export function station(p: Part) {
  const [A, B, C, D]: Pt2[] = [[S.w, S.s], [S.e, S.s + 0.05], [S.e, S.n], [S.w, S.n]];
  const long: Array<[number, boolean]> = [30.8, 26.4, 22.05, 17.7, 13.35, 9.0].map((z) => [S.s - z, true]);
  face(p, B, C, [...long, [S.s - 3.6, false]], long.slice(0, 5).map(([x]): Win => ({ x, w: 2.5, lo: 0.2, hi: 4.5, arch: true })), [S.s - 9, S.s - 3.6], STRIP);
  face(p, A, B, [[4.2, true], [10.6, false]], [{ x: 4.2, w: 3.1, lo: 0.2, hi: 4.75, arch: true }], [8.4, 10.8, 13.1]);
  p.on(C, D, (q, l) => q.flat(FIRE, 0, l, 12, S.eaves + 0.1, 0));
  p.on(D, A, (q, l) => plainRows(q, l, { wall: FIRE, sash: SASH, rows: [[2, 3.6, 1.1], [6.2, 8.1, 1.1], [9.6, 11.55, 1.1], [13.05, 15, 1.1], [16.35, 18.15, 1.1]], top: S.eaves, bay: 3.6 }));
  // the cornice stops at both sides of the angel's console
  for (const line of [[A, B, [S.e, B[1] - NICHE.x + 0.6]], [[S.e, B[1] - NICHE.x - 0.6], C]] as Pt2[][]) p.run(line, [[0, S.base - 0.34], [0.05, S.base - 0.3], [0.07, S.base - 0.14], [0.16, S.base - 0.08], [0.18, S.base], [0, S.base + 0.05]], TRIM);
  p.run([A, B, C, D], [[0, S.eaves - 1.0], [0.06, S.eaves - 0.95], [0.06, S.eaves - 0.75], [0.12, S.eaves - 0.7], [0.12, S.eaves - 0.42], [0.5, S.eaves - 0.38], [0.54, S.eaves - 0.18], [0.64, S.eaves - 0.08], [0.66, S.eaves], [0, S.eaves + 0.04]], TRIM);
  for (const [a, b] of [[A, B], [B, C]]) p.on(a, b, (q, l) => { const n = Math.round(l / 0.95); for (let i = 0; i < n; i++) q.box(TRIM, ((i + 0.5) * l) / n - 0.13, ((i + 0.5) * l) / n + 0.13, S.eaves - 0.66, S.eaves - 0.4, 0.12, 0.44); q.limb('#8fb39c', [-0.6, S.eaves + 0.06, 0.66], [l + 0.6, S.eaves + 0.06, 0.66], 0.09, 0.09, 7); });
  p.on(B, C, (q) => {
    niche(q);
    q.curve(() => carve(q, '#c3b79e', cartouche(2.6, 14.2, 0.04, 0.85, 1.25), 2));
    q.box('#7d4a3a', 2.1, 3.0, 2.55, 3.35, 0, 0.05);
    lantern(q, 1.3, 4.6);
    for (const x of [16.0, 24.7, 33.6]) lantern(q, x, 4.3);
  });
  p.on(A, B, (q, l) => { lantern(q, 6.7, 4.6); q.limb('#8fb39c', [l - 3.6, 0.3, 0.12], [l - 3.6, S.eaves - 1, 0.12], 0.07, 0.07, 7); q.limb('#8fb39c', [l - 3.6, S.eaves - 1, 0.12], [l - 3.6, S.eaves - 0.05, 0.62], 0.07, 0.07, 7); });
  roof(p);
}

function roof(p: Part) {
  const [y, t] = [S.eaves + 0.05, S.ridge];
  const [e, w, n, s] = [S.e + 0.62, S.w - 0.2, S.n - 0.1, S.s + 0.62];
  const [re, rw, rn, rs] = [-15.2, -24.2, 6.2, 27.6];
  const v = (x: number, z: number, h: number): V3 => [x, z, h];
  p.faces([
    [v(e, n, y), v(e, s, y), v(re, rs, t), v(re, rn, t)],
    [v(e, s, y), v(w, s, y), v(rw, rs, t), v(re, rs, t)],
    [v(w, n, y), v(e, n, y), v(re, rn, t), v(rw, rn, t)],
    [v(w, s, y), v(w, n, y), v(rw, rn, t), v(rw, rs, t)],
  ], () => COPPER, Infinity, '#8fa99a');
  // sunk deck with a walkway and the fans of the cooling plant
  const deck: Pt2[] = [[re, rs], [re, rn], [rw, rn], [rw, rs]];
  p.volume(deck, t - 0.1, t, 'seam#9fb3a6', null);
  for (const [a, b] of [[deck[0], deck[1]], [deck[1], deck[2]], [deck[2], deck[3]], [deck[3], deck[0]]]) p.on(a, b, (q, l) => q.railing('#aeb6b2', 0.2, l - 0.2, t, 1.0, -0.15, 0.9, 0.03));
  for (let k = 0; k < 3; k++) {
    const z = 8.4 + k * 6.6;
    p.box('#c9cdca', -23.6, -20.9, t + 0.4, t + 2.1, z - 2.9, z + 2.9, true);
    p.box('#7d8482', -23.4, -21.1, t, t + 0.4, z - 2.7, z + 2.7, true);
    for (let i = 0; i < 4; i++) for (const x of [-22.9, -21.6]) { const c = z - 2.15 + i * 1.43; p.lathe('#aab0ad', [[0.6, t + 2.1], [0.6, t + 2.28], [0.52, t + 2.28]], x, c, 16); p.lathe('#2b2f30', [[0.53, t + 2.2], [0, t + 2.2]], x, c, 16); for (let j = 0; j < 5; j++) { const a = (j / 5) * Math.PI * 2; p.limb('#5b6163', [x, t + 2.22, c], [x + Math.cos(a) * 0.5, t + 2.22, c + Math.sin(a) * 0.5], 0.03, 0.05, 4); } }
  }
  p.box('seam#9cbba7', -20.2, -17.2, t, t + 1.5, 9.4, 26.4, true);
  p.box('seam#9cbba7', -23.9, -17.4, t, t + 2.7, rs - 3.3, rs - 0.2, true);
  // aerial mast
  p.limb('#b9bfbd', [-16.4, t, 12], [-16.4, t + 14.5, 12], 0.16, 0.06, 8);
  for (const [h, r] of [[9, 0.5], [10.5, 0.7], [12, 0.5]]) for (const a of [0, 1.6, 3.1, 4.7]) { p.limb('#d8dcda', [-16.4, t + h, 12], [-16.4 + Math.cos(a) * r, t + h + 0.1, 12 + Math.sin(a) * r], 0.025, 0.02, 5); p.limb('#eceeec', [-16.4 + Math.cos(a) * r, t + h - 0.5, 12 + Math.sin(a) * r], [-16.4 + Math.cos(a) * r, t + h + 0.8, 12 + Math.sin(a) * r], 0.04, 0.04, 6); }
  for (const a of [0.6, 2.7, 4.8]) p.limb('#8b9190', [-16.4, t + 8.6, 12], [-16.4 + Math.cos(a) * 4.5, t, 12 + Math.sin(a) * 5], 0.012, 0.012, 4);
  // gabled dormers
  const dormer = (x: number, z: number, ry: number) => {
    const q = new Part();
    const [h, g] = [y + 2.35, y + 3.85];
    const wins = [-0.75, 0.75].map((c): Win => ({ x: c, w: 0.95, lo: y + 0.75, hi: y + 2.15 }));
    q.wall(FIRE, -1.95, 1.95, y - 0.2, h, wins, 0, 0.14);
    for (const o of wins) { q.pane(o, -0.1, SASH, 2, 2, 0.06); q.surround(TRIM, o, 0, 0.09, 0.04, 0.08); }
    q.tri(FIRE, [-1.95, h, 0], [1.95, h, 0], [0, g - 0.06, 0]);
    for (const k of [-1, 1]) {
      q.on(k > 0 ? [1.95, 0] : [-1.95, -4.4], k > 0 ? [1.95, -4.4] : [-1.95, 0], (r, l) => r.flat(COPPER, 0, l, y - 0.2, h, 0));
      const c: V3[] = [[k * 2.2, h - 0.16, 0.3], [k * 2.2, h - 0.16, -4.6], [0, g, -5.6], [0, g, 0.3]];
      q.up(COPPER, c[0], c[1], c[2]); q.up(COPPER, c[0], c[2], c[3]);
      q.prism(TRIM, k > 0 ? [[2.2, h - 0.34], [2.2, h - 0.17], [0, g - 0.02], [0, g - 0.24]] : [[-2.2, h - 0.17], [-2.2, h - 0.34], [0, g - 0.24], [0, g - 0.02]], 0, 0.28);
    }
    p.add(q, x, 0, z, ry);
  };
  for (const z of [30.8, 26.4, 22.05, 17.7, 13.35, 9.0]) dormer(S.e - 0.15, z, Math.PI / 2);
  dormer(S.w + 4.2, S.s - 0.15, 0);
}
