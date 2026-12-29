import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { shrub } from '../heroes/palaceKit';
import { spot } from './arkaden/kit';
import { dir, number, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { rounded } from './juridicum/skin';
import { ALU, BRONZE, DARK, fin, GAP, type Item, layers, RAIL, RAILS, WOOD } from './neutorgasse-8/shutters';
import * as survey from './neutorgasse-8/survey';
import { backs } from '../heroes/backs';
import { clearStamps, hash } from './palais-ephrussi/kit';

/**
 * Neutorgasse 8. Plan and heights: Vienna's building model; terraces and roof: orthophoto of 2025 (data.wien.gv.at). Both street fronts:
 * "2022-10-19-Werdertorgasse-Neutorgasse" on Wikimedia Commons; every rail, shutter and window was read there in metres through a camera fitted to
 * the plan (4 px off on average). The side to the passage and the courts are not in any photo.
 */
const I: Pt2 = [-45.95, -942.98];
const E: Pt2 = [-30.75, -920.72];
const W: Pt2 = [-23.45, -959.53];
const SIDE: Pt2 = [-18.94, -923.5];
const [LN, LW, LS] = [I, I, E].map((a, i) => { const b = [E, W, SIDE][i]; return Math.hypot(b[0] - a[0], b[1] - a[1]); });
/** points on the three fronts, s from the corner, d outward */
const north = (s: number, d = 0): Pt2 => spot(I, E, s, d);
const west = (s: number, d = 0): Pt2 => spot(W, I, LW - s, d);
const R = 1.25;

/** shutters as they stood in October 2022, from the lowest storey up */
const NEU: Item[][] = [
  [['k', 3.4, 4.5], ['k', 5.7, 6.5], ['k', 8.2, 9], ['p', 10.5, 13.2], ['k', 13.2, 13.9], ['k', 15.5, 16.4], ['k', 18, 18.7], ['k', 20.5, 21.2], ['p', 22.6, 25.8]],
  [['k', 3.4, 4.5], ['p', 5.6, 13], ['k', 13, 13.8], ['p', 15.4, 20.6], ['k', 20.6, 21.2], ['k', 23.9, 24.9], ['p', 25.0, 25.8]],
  [['h', 1.6, 5.6], ['l', 5.6, 7.7], ['p', 7.7, 11.2], ['p', 12.3, 16], ['p', 17.2, 21], ['k', 24, 25.2]],
  [['k', 4, 5.1], ['l', 5.2, 10.5], ['k', 10.5, 11.6], ['p', 11.6, 15.7], ['l', 15.8, 19.3], ['k', 19.5, 20.8], ['k', 24.3, 25.4]],
  [['p', 1.4, 11], ['k', 15, 16.2], ['p', 16.2, 20.4], ['k', 24, 25.2]],
];
/** the photo's metres run a little short on this side */
const far = (s: number): number => 1.35 + (s - 2) * 1.055;
const WER: Item[][] = ([
  [['p', 2.2, 5.7], ['k', 7.4, 8.5], ['k', 9.8, 11], ['k', 12.6, 13.4], ['k', 14.9, 15.9], ['k', 16.3, 17]],
  [['k', 4.7, 5.7], ['k', 7.4, 8.4], ['k', 9.8, 11], ['k', 12.7, 13.4], ['p', 13.4, 16.3], ['k', 16.3, 17]],
  [['h', 3, 7.3], ['h', 8, 11], ['k', 13.9, 15.1], ['f', 16, 16.2]],
  [['k', 5.6, 7], ['k', 9.6, 11], ['f', 12, 12.2], ['k', 14.5, 15.2], ['f', 16, 16.2]],
  [['k', 5.6, 7], ['h', 8.6, 10.7], ['p', 10.7, 17]],
] as Item[][]).map((r) => r.map(([k, a, b]) => [k, far(a), far(b)]));
/** the narrow part beyond the notch, from its right end */
const NARROW: Item[][] = [
  [['p', 0.2, 1.6], ['k', 3.1, 4.0], ['k', 4.9, 5.6]], [['k', 1.0, 1.9], ['p', 1.9, 5.8]], [['f', 0.1, 0.3], ['k', 1.4, 2.1], ['k', 5.0, 5.7]], [['f', 0.1, 0.3], ['k', 1.4, 2.1], ['k', 5.0, 5.7]], [['p', 0.2, 5.8]],
];
/** the side to the passage; order invented in the manner of the fronts */
const PASS: Item[][] = [
  [['k', 3.6, 4.5], ['p', 5.6, 8.2], ['k', 9.6, 10.4]], [['p', 1.6, 4.0], ['k', 5.8, 6.7], ['p', 8.2, 10.8]], [['k', 2.8, 3.8], ['l', 4, 7.4], ['p', 7.5, 11]], [['p', 1.6, 5.2], ['k', 7, 8], ['p', 9.4, 11]], [['h', 1.6, 4.6], ['p', 6.6, 11]],
];

const [NIGHT, SHOP, FRAME, PLASTER, ZINC]: Mat[] = ['sky#161b26', '#36433f', 'metal#23272b', '#c9c7c1', 'metal#9fa5a5'];

/** showroom of two storeys under the shutters, along a path left to right: wooden band, windows, black glass, shop windows */
function base(p: Part, path: Pt2[], open: (s: number) => boolean): void {
  let s0 = 0;
  path.slice(0, -1).forEach((a, i) => p.on(a, path[i + 1], (q, l) => {
    const n = Math.max(1, Math.round(l / 1.18));
    const s = l / n;
    const c = [0.32, 2.42, 3.0, 4.86, 6.72, 7.62];
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5) * s;
      q.flat(WOOD[k % 3], k * s, (k + 1) * s, c[4], c[5], 0, 0.95 + 0.1 * hash(k + s0, 3));
      // every other window has a heavier sash of its own
      q.pane({ x, w: s, lo: c[3], hi: c[4] }, -0.03, FRAME, 1, 1, (k + i) % 2 ? 0.03 : 0.085, '#4f5a58');
      if (open(s0 + x)) continue;
      const [lo, hi] = [c[0], c[1]];
      if (l > 1 ? k % 2 === 0 : true) { const w = l > 1 ? Math.min(2, n - k) * s : s; q.pane({ x: k * s + w / 2, w, lo, hi }, -0.05, FRAME, 1, 1, 0.035, SHOP); q.pane({ x: k * s + w / 2, w, lo: hi, hi: c[2] }, -0.05, FRAME, 1, 1, 0.045, SHOP); }
      q.box(FRAME, k * s, (k + 1) * s, 0, c[0], -0.1, 0.02);
    }
    q.flat(NIGHT, 0, l, c[2], c[3], 0.02);
    q.quad(NIGHT, [0, c[2], -0.12], [l, c[2], -0.12], [l, c[2], 0.02], [0, c[2], 0.02]);
    q.detail(0.02, () => { for (let k = 1; k < n; k += 2) q.flat('#3a4150', k * s - 0.006, k * s + 0.006, c[2], c[3], 0.023); q.flat('#3a4150', 0, l, 3.92, 3.932, 0.023); });
    for (const y of [c[3], c[4]]) q.box(FRAME, 0, l, y - 0.04, y + 0.04, -0.04, 0.04);
    s0 += l;
  }));
}

/** the word bene in fat round letters */
function bene(p: Part, m: Mat, x: number, y: number, h: number, z: number): void {
  const disc = (cx: number, a0: number, a1: number, r = 0.34): Pt2[] => [[cx, y + r * h], ...Array.from({ length: 9 }, (_, i): Pt2 => { const t = ((a0 + ((a1 - a0) * i) / 8) * Math.PI) / 180; return [cx + Math.cos(t) * r * h, y + r * h + Math.sin(t) * r * h]; })];
  const w = 0.22 * h;
  p.prism(m, [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], z, z + 0.05); p.prism(m, disc(x + w + 0.035 * h, -90, 90), z, z + 0.05);
  const e = (cx: number): void => { p.prism(m, disc(cx, 90, 270), z, z + 0.05); p.prism(m, disc(cx + 0.035 * h, 6, 90, 0.34), z, z + 0.05); p.prism(m, [[cx + 0.03 * h, y], [cx + 0.26 * h, y + 0.06 * h], [cx + 0.03 * h, y + 0.16 * h]], z, z + 0.05); };
  e(x + 1.0 * h);
  const n = x + 1.42 * h;
  p.prism(m, [[n, y], [n + w, y], [n + w, y + 0.68 * h], [n, y + 0.68 * h]], z, z + 0.05);
  p.prism(m, [[n + w + 0.035 * h, y], [n + 0.52 * h, y], [n + 0.52 * h, y + 0.45 * h], [n + 0.42 * h, y + 0.62 * h], [n + w + 0.035 * h, y + 0.68 * h]], z, z + 0.05);
  e(n + 0.93 * h);
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();

  // ---- shutters and wooden walls
  p.on(I, E, (q, l) => { layers(q, l, NEU, R, l - 1.1); for (let r = 0; r < 5; r++) for (const x of [R + 0.02, l - 1.12]) fin(q, x, RAILS[r] + 0.16, RAILS[r + 1] - 0.34); });
  const [N0, N1] = [17.2, 21.9];
  p.on(west(N0), I, (q, l) => { layers(q, l, WER, 0.03, l - R, true); for (let r = 0; r < 5; r++) fin(q, l - R - 0.02, RAILS[r] + 0.16, RAILS[r + 1] - 0.34); });
  p.on(W, west(N1), (q, l) => layers(q, l, NARROW, 0, l, true));
  p.on(E, SIDE, (q, l) => layers(q, l, PASS, 1.1, l));

  // ---- notch with loggias between the two parts of the Werdertorgasse
  const notch: Pt2[] = [west(N1), west(N1 - 0.5, -1.3), west(N0 + 1.5, -1.95), west(N0, -0.9)];
  for (let r = 0; r < 5; r++) {
    const [y0, y1] = [RAILS[r], RAILS[r + 1]];
    p.on(west(N1, -2.9), west(N0, -2.9), (q, l) => {
      const n = 3;
      for (let i = 0; i < n; i++) q.pane({ x: ((i + 0.5) * l) / n, w: l / n - 0.1, lo: y0 + (r === 0 ? 0.95 : 0.1), hi: y1 - 0.75 }, 0.01, ALU, 2, 1, 0.07, '#46545a');
      q.flat(WOOD[r % 3], 0, l, y0 - 0.1, y1 - 0.1, 0);
    });
    // side walls, floor and ceiling
    for (const [a, b] of [[west(N1), west(N1, -2.9)], [west(N0, -2.9), west(N0)], [west(N1, -2.9), west(N1)], [west(N0), west(N0, -2.9)]]) p.on(a, b, (q, l) => q.flat(WOOD[(r + 1) % 3], 0, l, y0 - 0.1, y1 - 0.1, 0, 0.9));
    const floor = [west(N1), west(N1, -2.9), west(N0, -2.9), west(N0)];
    const o = [west(N1), notch[1], notch[2], notch[3], west(N0, -2.9), west(N1, -2.9)];
    void floor;
    p.volume(o, y0 - 0.2, y0 + 0.02, '#8a7a66', RAIL);
    p.volume(o.map((v) => v).reverse(), y0 - 0.21, y0 - 0.2, '#6f706c', null);
    // glass rail, and on two storeys shutters drawn across
    notch.slice(0, -1).forEach((a, i) => p.on(a, notch[i + 1], (q, l) => { if (r === 1 || r === 4) { const n = Math.max(1, Math.round(l / 0.75)); for (let k = 0; k < n; k++) { q.box(BRONZE, (k * l) / n + 0.015, ((k + 1) * l) / n - 0.015, y0 + 0.16, y1 - 0.34, -0.12, -0.09, true); q.box(RAIL, (k * l) / n, (k * l) / n + 0.03, y0 + 0.16, y1 - 0.34, -0.13, -0.07, true); } } else q.box('sky#9db8af', 0.02, l - 0.02, y0 + 0.05, y0 + 1.1, -0.1, -0.075, true); }));
  }

  // ---- rails: steel channel with slots, dark grating behind
  const path = rounded([[...west(N0), 0], [...I, R], [...E, 1.1], [...SIDE, 0]], false, 0.25);
  const paths: Pt2[][] = [[W, west(N1), notch[1], notch[2], notch[3], west(N0), ...path.slice(1)]];
  RAILS.forEach((y, r) => paths.forEach((o) => {
    p.run(o, [[-0.16, y - 0.2], [0.05, y - 0.2], [0.05, y - 0.13], [0.02, y - 0.13], [0.02, y - 0.05], [0.07, y - 0.05], [0.07, y + 0.02], [-0.16, y + 0.02]], RAIL);
    // slots in pairs, bolts
    o.slice(0, -1).forEach((a, i) => p.on(a, o[i + 1], (q, l) => q.detail(0.07, () => { if (l > 1) for (let x = 0.4; x < l - 0.2; x += 0.86) q.flat('#1f2122', x, x + 0.13, y - 0.125, y - 0.055, 0.024); else if (i % 4 === 1) q.flat('#1f2122', l / 2 - 0.06, l / 2 + 0.06, y - 0.125, y - 0.055, 0.03); })));
    if (r === 5) return;
    p.run(o, [[-GAP, y - 0.12], [-0.16, y - 0.12]], DARK); p.run(o, [[-0.16, y - 0.03], [-GAP, y - 0.03]], 'metal#5d5a56');
  }));

  // ---- rounded corner: glass bent between wooden aprons; the end by the passage is closed the same way
  const bend = (a: Pt2, c: Pt2, b: Pt2, r: number, screens: boolean): void => {
    const [u, v] = [dir(c, a), dir(c, b)];
    const inner = 0.24;
    const start: Pt2 = [c[0] + u[0] * r, c[1] + u[1] * r];
    const end: Pt2 = [c[0] + v[0] * r, c[1] + v[1] * r];
    const m: Pt2 = [c[0] + (u[0] + v[0]) * r, c[1] + (u[1] + v[1]) * r];
    const n = 10;
    const [a0, a1] = [Math.atan2(start[1] - m[1], start[0] - m[0]), Math.atan2(end[1] - m[1], end[0] - m[0])];
    const sweep = ((a1 - a0 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    const ring = (k: number): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = a0 + (sweep * i) / n; return [m[0] + Math.cos(t) * k, m[1] + Math.sin(t) * k]; });
    const wall = ring(r - inner);
    const mesh = ring(r - 0.05);
    for (let j = 0; j < 5; j++) {
      const [y0, y1] = [RAILS[j] - 0.05, RAILS[j + 1] - 0.2];
      const [lo, hi] = [y0 + (j < 2 ? 1.05 : 0.6), y1 - 0.62];
      p.curve(() => { for (let i = 0; i < n; i++) {
        const [e, f] = [wall[i], wall[i + 1]];
        const q = (mat: Mat, s: number, t: number, l = 1): void => p.quad(mat, [e[0], s, e[1]], [f[0], s, f[1]], [f[0], t, f[1]], [e[0], t, e[1]], l);
        q(WOOD[0], y0, lo); q(`${(j * 7) % 3 === 1 ? 'warm' : 'glass'}#5b6a6c`, lo, hi); q(WOOD[0], hi, y1);
      } });
      for (const y of [lo, hi]) p.run(wall, [[0, y - 0.035], [0.035, y - 0.035], [0.035, y + 0.035], [0, y + 0.035]], ALU);
      for (const i of [0, 3, 7, n]) p.limb(ALU, [wall[i][0], lo, wall[i][1]], [wall[i][0], hi, wall[i][1]], 0.03, 0.03, 6);
      // blind let down inside
      const drop = hi - (hi - lo) * (0.12 + 0.2 * hash(j, r));
      p.curve(() => { for (let i = 0; i < n; i++) { const o = ring(r - inner + 0.006); p.quad('#5d6160', [o[i][0], drop, o[i][1]], [o[i + 1][0], drop, o[i + 1][1]], [o[i + 1][0], hi, o[i + 1][1]], [o[i][0], hi, o[i][1]]); } });
      // cheeks from the bent wall back to the straight ones
      for (const [e, s] of [[wall[0], u], [wall[n], v]] as Array<[Pt2, Pt2]>) for (const k of [1, -1]) { const g: Pt2 = [e[0] + (k > 0 ? 0 : 0) + s[0] * 0.02, e[1] + s[1] * 0.02]; const t = e === wall[0] ? v : u; const h: Pt2 = [g[0] + t[0] * 0.75, g[1] + t[1] * 0.75]; const [x, y] = k > 0 ? [g, h] : [h, g]; p.quad(WOOD[1], [x[0], y0, x[1]], [y[0], y0, y[1]], [y[0], y1, y[1]], [x[0], y1, x[1]], 0.8); }
      if (screens && j === 4) for (const [i0, i1] of [[0, 4], [6, n]]) for (let i = i0; i < i1; i++) { const [e, f] = [mesh[i], mesh[i + 1]]; for (const k of [1, -1]) { const [x, y] = k > 0 ? [e, f] : [f, e]; p.quad('metal#b89a72', [x[0], y0 + 0.2, x[1]], [y[0], y0 + 0.2, y[1]], [y[0], y1 - 0.1, y[1]], [x[0], y1 - 0.1, x[1]]); } if (i === i0 || i === i1 - 1) p.limb(RAIL, [(i === i0 ? e : f)[0], y0 + 0.2, (i === i0 ? e : f)[1]], [(i === i0 ? e : f)[0], y1 - 0.1, (i === i0 ? e : f)[1]], 0.025, 0.025, 6); }
    }
  };
  bend(west(N0), I, E, R, true);
  bend(I, E, SIDE, 1.1, false);

  // ---- showroom, set back under the shutters; entrance of the house under the black glass on the Werdertorgasse
  const back = 0.62;
  const [B0, B1] = [16.7, 24.4];
  const corner = ((): Pt2 => { const [a, b] = [west(0, -back), north(0, -back)]; const [u, v] = [dir(W, I), dir(I, E)]; const t = ((b[0] - a[0]) * v[1] - (b[1] - a[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]); return [a[0] + u[0] * t, a[1] + u[1] * t]; })();
  const inward = spot(E, SIDE, 6.5, -2.2);
  const foot = rounded([[...west(B0, -back), 0], [...corner, 0.95], [...north(B1, -back), 0]], false, 0.3);
  base(p, foot, (s) => s < 6.6);
  base(p, [north(B1, -back), inward, spot(E, SIDE, 12, -2.2)], () => false);
  // recess of the entrance
  p.on(west(B0, -back), west(B0 - 6.6, -back), (q, l) => {
    const d = -2.6;
    q.quad('#2c3032', [0, 0, 0], [0, 0, d], [0, 3, d], [0, 3, 0]); q.quad(SHOP, [l, 0, d], [l, 0, 0], [l, 3, 0], [l, 3, d]);
    q.quad('#d9d8d3', [0, 2.98, d], [l, 2.98, d], [l, 2.98, 0], [0, 2.98, 0]);
    q.quad('lamp#fff1d8', [l * 0.3, 2.97, -1.4], [l * 0.7, 2.97, -1.4], [l * 0.7, 2.97, -1.25], [l * 0.3, 2.97, -1.25]);
    for (const [x, w] of [[0.9, 1.8], [2.9, 2.2], [5.3, 2.6]]) { const m = Math.min(l - w / 2, x + 0.05); q.pane({ x: m, w, lo: 0.2, hi: 2.96 }, d, FRAME, w > 2 ? 2 : 1, 1, 0.06, '#5b6057'); }
    // letter boxes and bell plate
    for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) q.box(ALU, 0.35 + i * 0.36, 0.68 + i * 0.36, 0.75 + k * 0.17, 0.9 + k * 0.17, d + 0.03, d + 0.09);
    q.box('metal#8c8a5a', 2.0, 2.5, 1.1, 1.9, d + 0.05, d + 0.1);
    q.box('metal#c5c7c7', l - 0.42, l - 0.05, 0, 3, -0.55, -0.05, true);
  });
  // black box of glass that stands out over it, with the name on both faces
  p.on(west(B0, -back), west(0, -back), (q) => {
    const x = B0 - 10.6;
    q.box(NIGHT, x, x + 0.34, 3.02, 4.75, 0.02, 2.3, true);
    const s = new Part(); bene(s, '#eceded', 0.42, 0.4, 0.62, 0.005);
    q.add(s, x + 0.34, 3.0, 2.25, Math.PI / 2); const t = new Part(); bene(t, '#eceded', 0.25, 0.4, 0.62, 0.005); q.add(t, x, 3.0, 0.1, -Math.PI / 2);
  });
  p.on(north(0, -back), north(B1, -back), (q) => {
    bene(q, '#eceded', 0.98, 3.42, 1.0, 0.03);
    for (const x of [0.6, 2.4, 9.0, 13.2, 17.2]) q.text('#e9ebea', 'DAS KANN SPANNEND WERDEN', x + 0.6, 1.42, 0.08, 0.004, 0);
    // flaps tilted out for air
    for (const x of [8.2, 13.0, 17.5]) { const w = 1.7; q.quad('sky#cfc4b0', [x, 2.52, 0.42], [x + w, 2.52, 0.42], [x + w, 2.98, 0.0], [x, 2.98, 0.0]); q.quad('#6c6a64', [x + w, 2.51, 0.42], [x, 2.51, 0.42], [x, 2.97, 0.0], [x + w, 2.97, 0.0]); q.box(FRAME, x, x + w, 2.5, 2.54, 0.39, 0.44, true); }
  });
  // street sign at the corner
  p.on(west(B0, -back), west(0, -back), (q) => { q.box('#16264a', B0 - 3.2, B0 - 1.9, 2.62, 2.92, 0.03, 0.05); q.flat('#e9ebea', B0 - 3.17, B0 - 1.93, 2.65, 2.89, 0.051); q.flat('#16264a', B0 - 3.14, B0 - 1.96, 2.68, 2.86, 0.052); q.text('#e9ebea', '1. WERDERTORGASSE', B0 - 2.55, 2.72, 0.08, 0.053, 0); number(q, '#e9ebea', '2', B0 - 1.55, 2.66, 0.2, 0.03); });

  // ---- ground floor of the narrow part: windows above, garage below, further back
  const deep = -2.9;
  p.on(west(27.6, deep), west(B0, deep), (q, l) => {
    const n = 8;
    for (let k = 0; k < n; k++) { q.flat(WOOD[k % 3], (k * l) / n, ((k + 1) * l) / n, 6.72, 7.62, 0); q.pane({ x: ((k + 0.5) * l) / n, w: l / n, lo: 4.86, hi: 6.72 }, -0.03, FRAME, 1, 1, k % 2 ? 0.03 : 0.085, '#4f5a58'); }
    q.flat(NIGHT, 0, l, 3.0, 4.86, 0.02);
    q.box('#77787a', 0, 0.5, 0, 3, -0.3, 0); q.box('#77787a', l * 0.55, l, 0, 3, -0.3, 0);
    for (let i = 0; i < 14; i++) q.box('metal#8b8f90', 0.5, l * 0.55, 0.02 + i * 0.213, 0.215 + i * 0.213, -0.5, -0.45);
    q.quad('#5f6061', [0.5, 3, -0.5], [l * 0.55, 3, -0.5], [l * 0.55, 3, 0], [0.5, 3, 0]);
  });
  p.on(W, west(27.6, deep), (q, l) => { q.flat(PLASTER, 0, l, 0, 7.65, -0.02); });
  p.on(west(B0, deep), west(B0, -back), (q, l) => { q.flat(NIGHT, 0, l, 3, 4.86, 0); q.pane({ x: l / 2, w: l - 0.1, lo: 4.86, hi: 6.72 }, -0.01, FRAME, 2, 1, 0.06, '#4f5a58'); q.flat(WOOD[1], 0, l, 6.72, 7.62, 0); q.flat('#2c3032', 0, l, 0, 3, 0); });
  // underside of what stands out
  const under = (o: Pt2[]): void => { for (let i = 1; i + 1 < o.length; i++) { const [a, b, c] = [o[0], o[i], o[i + 1]].map((v): V3 => [v[0], RAILS[0] - 0.08, v[1]]); p.tri('#77736c', a, b, c); p.tri('#77736c', a, c, b); } };
  under([W, west(N1), west(N1, deep), west(27.6, deep)]); under([west(N0 + 0.1), west(B0), west(B0, deep), west(N0 + 0.1, deep)]); under([north(B1, -back), north(B1), E, spot(E, SIDE, 12), spot(E, SIDE, 12, -2.2), inward]);

  // ---- top: wall of the uppermost storey ends under the open rail; brackets and slats of glass reach across
  const cap = 25.12;
  const inner = (a: Pt2, b: Pt2, l0: number, l1: number, skip: Item[]): void => p.on(a, b, (q) => {
    q.box(ZINC, l0, l1, cap - 0.05, cap + 0.06, -GAP - 0.5, -GAP + 0.06, true);
    for (let x = l0 + 0.6; x < l1; x += 1.45) q.box(RAIL, x - 0.04, x + 0.04, cap + 0.02, cap + 0.18, -GAP, -0.1, true);
    let from = l0;
    for (const [, u, v] of [...skip, ['p', l1, l1] as Item]) { if (u - from > 0.6) for (const z of [-0.75, -0.45]) q.box('sky#dcdfdc', from + 0.05, u - 0.05, cap + 0.18, cap + 0.2, z, z + 0.24, true); from = v; }
  });
  inner(I, E, R, LN - 1.1, NEU[4]);
  inner(west(N0), I, 0.1, N0 - R, WER[4].map(([k, a, b]): Item => [k, N0 - b, N0 - a]).sort((a, b) => a[1] - b[1]));
  inner(W, west(N1), 0.1, LW - N1, [['p', 0.2, 5.8]]);
  inner(E, SIDE, 1.1, LS, PASS[4]);

  // ---- terraces: boards behind the parapet, glazed storey set back, planted ledge, slope of glass, plant deck
  const T = 24.6;
  const edge = -GAP - 0.3;
  const outer: Pt2[] = [spot(W, I, 0, edge), west(N1, edge), west(N1 - 0.5, -2.9), west(N0, -2.9), west(N0, edge), ...rounded([[...west(R + 0.3, edge), 0], [...((): Pt2 => { const c = corner; const [u, v] = [dir(W, I), dir(I, E)]; return [c[0] - (u[0] - v[0]) * 0.62, c[1] - (u[1] - v[1]) * 0.62]; })(), 0.6], [...north(R + 0.3, edge), 0]], false, 0.4), north(LN - 1.2, edge), spot(E, SIDE, 1.2, edge), spot(E, SIDE, LS, edge)];
  const attic: Pt2[] = [[-21.98, -957.38], [-26.82, -954.04], [-25.5, -952.11], [-31.2, -948.25], [-32.49, -950.13], [-42.14, -943.49], [-42.67, -942.65], [-42.59, -941.59], [-28.95, -921.7], [-28.3, -922.75], [-18.93, -925.0]];
  p.volume([...outer, ...[...attic].reverse()], T - 0.1, T, 'rub#b9a98d', null);
  const SHELF = 28.1;
  attic.slice(0, -1).forEach((a, i) => p.on(a, attic[i + 1], (q, l) => {
    const n = Math.max(1, Math.round(l / 1.25));
    for (let k = 0; k < n; k++) q.pane({ x: ((k + 0.5) * l) / n, w: l / n, lo: T, hi: SHELF - 0.42 }, 0, ALU, 1, 1, 0.05, '#46555a');
    q.box(ZINC, -0.05, l + 0.05, SHELF - 0.42, SHELF + 0.05, -0.3, 0.12);
  }));
  const core: Pt2[] = [[-20.14, -954.7], [-27.15, -949.88], [-32.47, -946.22], [-38.31, -942.2], [-26.31, -924.67], [-19.09, -926.67]];
  p.volume([...attic, [-19.09, -926.67], ...[...core.slice(0, 5)].reverse()], SHELF - 0.2, SHELF, 'rub#8b8275', null);
  // sloping glass with ribs up to the deck
  const HIGH = 31.7;
  core.slice(1, 4).forEach((a, i) => {
    const b = core[i + 2];
    p.on(a, b, (q, l) => {
      const [z0, z1] = [i ? 1.35 : 0.2, 0];
      const e0 = i === 1 ? 1.35 : 0;
      const e1 = i === 1 ? 0 : i === 0 ? 0 : 0;
      q.quad('glass#4d6066', [-e1, SHELF, z0], [l + e0, SHELF, z0], [l, HIGH, z1], [0, HIGH, z1]);
      if (i === 2) q.quad('glass#4d6066', [-1.35, SHELF, z0], [0, SHELF, z0], [0, HIGH, z1], [0, HIGH, z1]);
      const n = Math.round(l / 1.1);
      for (let k = 0; k <= n; k++) q.limb(ALU, [(k * l) / n, SHELF, z0], [(k * l) / n, HIGH, z1], 0.035, 0.035, 5);
      for (const t of [0.33, 0.66, 1]) q.limb(ALU, [0, SHELF + (HIGH - SHELF) * t, z0 + (z1 - z0) * t], [l, SHELF + (HIGH - SHELF) * t, z0 + (z1 - z0) * t], 0.03, 0.03, 5);
    });
  });
  p.volume(core, SHELF - 0.2, 31.35, 'rub#a39e93', ZINC);
  core.forEach((a, i) => { const b = core[(i + 1) % core.length]; p.limb(ZINC, [a[0], HIGH, a[1]], [b[0], HIGH, b[1]], 0.07, 0.07, 6); p.on(a, b, (q, l) => q.box(ZINC, 0, l, 31.3, HIGH, -0.14, 0, true)); });
  // coolers, housings and a round vent on the deck
  const ry = turn(I, E);
  p.plant(-28.6, -934.2, 31.35, 9.6, 2.0, ry, 6, 2, 1.4); p.plant(-32.4, -939.8, 31.35, 3.4, 2.2, ry, 2, 1, 1.9);
  for (const [x, z, w, d, h] of [[-30.4, -943.0, 2.2, 1.6, 1.8], [-25.6, -938.4, 1.8, 1.2, 1.5], [-24.0, -928.6, 2.6, 1.4, 1.1]]) { const o = new Part(); o.box('metal#c2c6c5', -w / 2, w / 2, 0, h, -d / 2, d / 2, true); for (let k = 0; k < 5; k++) o.box(DARK, -w / 2 + 0.15, w / 2 - 0.15, 0.25 + k * 0.18, 0.33 + k * 0.18, d / 2, d / 2 + 0.02); p.add(o, x, 31.35, z, ry); }

  // ---- the parts round the courts: walls and roofs as surveyed
  const skip = new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 33, 34, 35, 36, 37]);
  const floors: Pt2[] = [[1.1, 3.1], [5.0, 7.0], [8.8, 10.7], [12.6, 14.5], [16.1, 17.9], [19.3, 21.1], [22.6, 24.4]];
  const mine = new Set([0, 2, 6, 7, 8, 9]);
  // the survey lets the roof over the passage stand out 1.7 m; the orthophoto shows a planted ledge there, so the roof ends over the wall
  const jut = [[-18.83, -920.97], [-17.19, -919.29], [-16.36, -918.11], [-15.08, -919.02], [-7.95, -908.58], [-9.38, -907.61]].map(([x, z]): V3 => [x, z, 31.66]);
  const faces = survey.FACES.map((f, i) => (i === 10 ? [...f.slice(1, 6), f[6], ...jut] : f));
  // the glazed storey stands in for the planes left out
  const stand: V3[][] = [attic.map(([x, z]): V3 => [x, z, SHELF])];
  snug(p, { ...survey, FACES: faces.filter((_, i) => !mine.has(i)) }, [...skip], floors, { wall: PLASTER, trim: ZINC, sash: 'metal#50565a', tile: 'rub#a39e93', flat: 'rub#a39e93', side: '#b6b8b6' }, 24.4, stand);
  for (let k = 0; k < 7; k++) { const c = spot([-15.08, -919.02], [-7.95, -908.58], 0.9 + k * 1.8, 0.75); shrub(p, ['#77893d', '#5f7a36', '#8b8f45'][k % 3], [c[0], 28.45, c[1]], [0.55, 0.4 + 0.2 * hash(k, 5), 0.55]); }
  p.on([-15.08, -919.02], [-7.95, -908.58], (q, l) => { q.box(PLASTER, 0, l, 27.7, 28.2, 0, 1.4, true); q.box(ZINC, -0.02, l + 0.02, 28.2, 28.26, 1.25, 1.44, true); });
  // both street fronts end at the neighbours: a wall as thick as the shutters are deep, from both sides
  const close = (a: Pt2, b: Pt2, y: number): void => { for (const [c, d] of [[a, b], [b, a]]) p.on(c, d, (q, l) => q.flat(PLASTER, 0, l, 0, y, 0.01)); };
  close([-21.98, -957.38], spot(W, I, 0.02, 0.1), 25.1); close(spot(E, SIDE, LS, 0.1), spot(E, SIDE, LS, -2.4), 25.1);
  for (const [x, z, c, r] of [[-7.6, -921.6, 4, 2], [-5.0, -917.2, 4, 2]]) p.plant(x, z, 32.76, 5.4, 2.8, ry + Math.PI / 2, c, r, 1.5);

  // ---- plants on the terraces, two flagpoles held by wires
  const green: Mat[] = ['#77893d', '#5f7a36', '#8b8f45', '#9a7a3d'];
  for (const [s, r] of [[4.7, 0.62], [5.7, 0.7], [6.5, 0.5], [12.4, 0.4], [18.6, 0.45]]) { const c = north(s, -1.75); p.box('#6e6c68', c[0] - 0.35, c[0] + 0.35, T, T + 0.5, c[1] - 0.35, c[1] + 0.35, true); shrub(p, green[Math.round(s * 2) % 4], [c[0], T + 0.6 + r, c[1]], [r, r * 1.25, r]); }
  for (const s of [5.8, 9.0]) { const [a, b, c] = [north(s, -0.9), north(s, 0.6), north(s - 1.4, -0.9)]; p.limb(DARK, [a[0], cap, a[1]], [b[0], cap + 1.7, b[1]], 0.035, 0.03, 6); p.limb(DARK, [c[0], cap, c[1]], [b[0], cap + 1.65, b[1]], 0.008, 0.008, 4); }

  const group = new THREE.Group();
  group.name = 'neutorgasse-8';
  group.add(...backs(meshes(p, data, 'context-2262'), 0.7));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
