import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type V3, type Win } from '../heroes/iconicKit';
import { bend } from '../heroes/eastKit';
import { plainRows, roof, roofAt, spiral, strip } from '../heroes/palaceKit';
import { carve, cartouche } from '../heroes/hofburgOrnament';
import { shape } from '../heroes/ringOrnament';
import { spot } from './arkaden/kit';
import { segment } from './arkaden/house';
import { clearStamps, stamp } from './palais-ephrussi/kit';
import { FACES } from './rotenturmstrasse-29/plan';
import { balconies, eaves, G, horseshoe, IRON, LIGHT, oriel, oriWins, portal, reliefs, S, sash, SHEET, smallGable, stoneBalcony, wall } from './rotenturmstrasse-29/front';
import { bowl, curls } from './sonder/bow';
import { done, fields, glazing, hull, railing, skylight } from './sonder/kit';

/**
 * Apartment house Rotenturmstraße 29, corner of Franz-Josefs-Kai, about 1900.
 * Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Fronts: photographs on Wikimedia Commons, the corner
 * view laid flat against the survey for all sizes; authors in reference/landmarks/rotenturmstrasse-29/meta.json. The outer half of the front to
 * the quay is hidden by trees and repeats the inner one; the walls to the court are plain.
 */
const A: Pt2 = [432.66, -608.95];
const B: Pt2 = [445.75, -631.42];
const C: Pt2 = [444.88, -634.33];
const D: Pt2 = [424.1, -643.86];
/** measured heights to the survey's */
const UP = 1.02;
const BASE = '#8d8380';
const GREY = '#4c4a4a';
const SHOP = '#5a6466';

interface Shops { panes: Array<[number, number, number, number]>; signs: (p: Part) => void }
/** street front of length l; everything is symmetrical about c but for the shops */
function street(p: Part, l: number, c: number, k: { relief: number; balcony: number; mezz: number; wide: number }, shops: Shops): void {
  const wins: Win[] = [];
  for (const s of [-1, 1]) {
    wins.push(...balconies(p, c + s * k.balcony, k.mezz, k.wide));
    wins.push(...reliefs(p, c + s * k.relief));
    stamp(p, 'small gable', c + s * k.relief, 0, 0, (q) => smallGable(q, 2.4));
    stamp(p, 'stone balcony', c + s * k.relief, 0, 0, stoneBalcony);
    const [e0, e1] = [c + s * 4.1, c + s * (k.relief - 1.42)];
    eaves(p, Math.min(e0, e1), Math.max(e0, e1));
  }
  const arch: Win = { x: c, w: 1.9, lo: 4.7, hi: 7.15, arch: true };
  wins.push(arch, ...oriWins.map((w) => ({ ...w, x: c + w.x })));
  sash(p, arch);
  // the wall stops at 23 where the gables stand
  const up = new Part();
  wall(up, 0, l, wins);
  p.add(up, 0, 0, 0);
  stamp(p, 'oriel', c, 0, 0, oriel);
  stamp(p, 'horseshoe', c, 0, 0, (q) => horseshoe(q, 3.0));
  stamp(p, 'portal', c, 0, 0, portal);
  // ledge under the first floor, broken at the oriel
  for (const [a, b] of [[0, c - 2.45], [c + 2.45, l]]) p.run([[a, 0], [b, 0]], [[0, 7.42], [0.05, 7.44], [0.05, 7.52], [0, 7.54], [0, 7.7], [0.04, 7.7], [0.06, 7.85], [0.2, 7.92], [0.26, 8.08], [0.34, 8.12], [0.34, 8.2], [0, 8.3]], S);
  // ground floor in grey render
  const holes: Win[] = shops.panes.map(([a, b, lo, hi]) => ({ x: (a + b) / 2, w: b - a, lo, hi }));
  const door: Win = { x: c, w: 1.7, lo: 0.2, hi: 3.45 };
  p.wall(BASE, 0, l, -0.6, 4.5, [...holes, door], 0.06, 0.5);
  p.box(BASE, 0, c - 1.4, 4.42, 4.56, 0, 0.2); p.box(BASE, c + 1.4, l, 4.42, 4.56, 0, 0.2);
  for (const w of holes) {
    const n = Math.max(1, Math.round(w.w / 1.7));
    glazing(p, GREY, fields(w.x - w.w / 2 + 0.03, w.x + w.w / 2 - 0.03, n), w.hi - w.lo > 2.6 ? [w.lo + 0.04, 2.55, w.hi - 0.04] : [w.lo + 0.04, w.hi - 0.04], -0.3, { glass: SHOP, post: 0.08 });
  }
  for (const s of [-1, 1]) { p.box('#4e2c26', c + (s < 0 ? -0.85 : 0.02), c + (s < 0 ? -0.02 : 0.85), 0.2, 1.0, -0.4, -0.3); p.pane({ x: c + s * 0.43, w: 0.82, lo: 1.0, hi: 2.7 }, -0.38, '#4e2c26', 1, 1, 0.12, '#46504e'); p.box('metal#b79a5d', c + s * 0.1 - 0.02, c + s * 0.1 + 0.02, 1.05, 1.4, -0.3, -0.24); }
  p.pane({ x: c, w: 1.7, lo: 2.7, hi: 3.45 }, -0.38, '#4e2c26', 4, 1, 0.08, '#46504e');
  for (let y = 0.4; y < 4.2; y += 0.42) for (const s of [-1, 1]) p.box(S, c + s * 1.1 - 0.22, c + s * 1.1 + 0.22, y, y + 0.38, 0.06, 0.13);
  shops.signs(p);
}

/** round oriel on the cut corner */
function corner(p: Part, l: number): void {
  const m = l / 2;
  const [r, z] = [1.4, -0.28];
  const mezz: Win = { x: m, w: 1.5, lo: 4.9, hi: 7.35 };
  p.wall(BASE, 0, l, -0.6, 4.5, [{ x: m, w: 1.75, lo: 0.2, hi: 3.7 }], 0.06, 0.5); p.box(BASE, 0, l, 4.42, 4.56, 0, 0.2);
  glazing(p, GREY, [m - 0.85, m, m + 0.85], [0.24, 2.5, 3.68], -0.3, { glass: SHOP, post: 0.08 });
  for (const s of [-1, 1]) p.box('metal#c9c7c0', m + s * 0.12 - 0.02, m + s * 0.12 + 0.02, 0.95, 1.7, -0.22, -0.18);
  p.wall(G, 0, l, 4.5, 8.0, [mezz], 0, 0.3); sash(p, mezz);
  p.box('#1f3a6b', l - 0.72, l - 0.22, 5.35, 5.62, 0, 0.02); p.box('#1f3a6b', l - 0.62, l - 0.4, 4.95, 5.15, 0, 0.02);
  // upper wall with the balcony door and a small sloped window under a curl of gable
  const [door, eye]: Win[] = [{ x: m, w: 1.1, lo: 19.95, hi: 22.35 }, { x: m, w: 1.0, lo: 23.3, hi: 23.95 }];
  p.flat(G, 0, l, 8.0, 19.9, 0); p.wall(G, 0, l, 19.9, 23.0, [door], 0, 0.28); p.wall(G, 0, l, 23.0, 24.1, [eye], 0, 0.28); sash(p, door);
  p.pane(eye, -0.24, '#5d332c', 2, 1, 0.08, '#50616a');
  shape(p, G, [[0, 24.1], [l, 24.1], [l - 0.05, 24.3], [l - 0.45, 24.25], [l - 0.62, 24.55], [m + 0.55, 24.85], [m, 24.98], [m - 0.55, 24.85], [0.62, 24.55], [0.45, 24.25], [0.05, 24.3]], 0);
  const top: Pt2[] = [[0.5, 24.35], [0.66, 24.62], [m - 0.5, 24.9], [m, 25.02], [m + 0.5, 24.9], [l - 0.66, 24.62], [l - 0.5, 24.35]];
  strip(p, S, top, top.map(() => 0.16), 0, 0.3); segment(p, G, m, 23.98, 0.66, 0.22, 0.14); carve(p, S, cartouche(m, 24.72, 0.08, 0.5, 0.42));
  for (const s of [-1, 1]) p.box('metal#6e7a80', m + s * 0.98 - 0.2, m + s * 0.98 + 0.2, 21.0, 21.75, 0, 0.12);
  // corbel
  const at = new Part();
  bowl(at, S, [[0.55, 0.5, 7.3], [0.75, 0.8, 7.62], [1.25, 1.1, 7.85], [1.62, 1.36, 8.05], [1.66, 1.4, 8.22], [1.5, 1.24, 8.3]], 20);
  // storeys of the drum, drawn flat
  const q = new Part();
  const w = r * 1.86;
  const wins = (lo: number, hi: number): Win[] => [{ x: 0, w: 0.76, lo, hi }, { x: -1.02, w: 0.56, lo, hi }, { x: 1.02, w: 0.56, lo, hi }];
  const rows = [wins(9.25, 11.3), wins(13.1, 15.15), wins(17.1, 19.05)];
  [8.2, 12.2, 16.2, 19.8].forEach((y, i, a) => { if (i < 3) { q.wall(G, -w, w, y, a[i + 1], rows[i], 0, 0.22); rows[i].forEach((o) => { q.pane(o, -0.2, '#5d332c', 1, 1, 0.075, '#50616a'); q.box('#5d332c', o.x - o.w / 2, o.x + o.w / 2, o.hi - 0.55, o.hi - 0.47, -0.2, -0.12); for (const e of [-0.25, 0, 0.25]) q.box('#5d332c', o.x + e * o.w - 0.015, o.x + e * o.w + 0.015, o.hi - 0.5, o.hi, -0.2, -0.15); }); } });
  // bands with sunk ornaments
  const band = (y0: number, y1: number, d: number): void => q.box(S, -w, w, y0, y1, 0, d);
  for (const [y0, y1, d] of [[8.25, 8.42, 0.16], [8.42, 9.02, 0.06], [9.02, 9.12, 0.18], [11.72, 11.8, 0.05], [12.02, 12.2, 0.2], [12.2, 12.82, 0.05], [12.82, 12.94, 0.2], [16.86, 16.96, 0.14], [19.55, 19.66, 0.12], [19.66, 19.86, 0.24]]) band(y0, y1, d);
  for (const y of [8.72, 12.5]) for (const x of [-1.02, 0, 1.02]) { const h = x ? 0.27 : 0.4; for (const s of [-1, 1]) strip(q, S, spiral(x + s * h * 0.45, y, 0.13, s > 0 ? 0 : 0.5, s * 1.3), Array(24).fill(0.06), 0.06, 0.07); q.box(S, x - h, x + h, y - 0.2, y - 0.17, 0.06, 0.1); q.box(S, x - h, x + h, y + 0.17, y + 0.2, 0.06, 0.1); }
  for (const x of [-1.02, 0, 1.02]) { const h = x ? 0.3 : 0.44; q.arc(S, x, 15.72, h - 0.1, h, 0, 0.22, 0, Math.PI, 12); for (const s of [-1, 1]) q.ball(S, [x + s * h * 0.95, 15.72, 0.08], 0.1, 7); for (let i = 0; i < 6; i++) q.box(S, x - h * 0.75 + i * h * 0.3 - 0.025, x - h * 0.75 + i * h * 0.3 + 0.025, 15.6, 15.95, 0, 0.08); q.box(LIGHT, x - h, x + h, 16.25, 16.84, 0, 0.05); }
  bend(at, q, 0, z, r, 0, 0.45);
  // platform with its iron rail between two curved walls
  at.lathe(S, [[1.64, 19.66], [1.64, 19.86], [0, 19.9]], 0, z, 24, -Math.PI / 2, Math.PI / 2);
  for (const s of [-1, 1]) { const o = Array.from({ length: 6 }, (_, i): Pt2 => { const a = s * (1.5 - i * 0.16); return [Math.sin(a) * 1.5, z + Math.cos(a) * 1.5]; }); const e = s < 0 ? o : o.reverse(); at.run(e, [[0, 19.86], [0, 20.95], [0.06, 21.0], [0.06, 21.08], [-0.16, 21.08], [-0.16, 19.86]], G); }
  const rail = new Part(); curls(rail, IRON, 1.0, 0.75, 19.9, 0.95, 5); at.add(rail, 0, 0, 0.42);
  p.add(at, m, 0, 0);
}

/** glazed octagon on a drum of sheet, y1 the height of its rim */
function lantern(p: Part, c: Pt2, y0: number, y1: number, y2: number, turn: number): void {
  const n = 8;
  const at = (r: number, y: number, i: number): V3 => { const a = turn + ((i + 0.5) * 2 * Math.PI) / n; return [c[0] + Math.sin(a) * r, y, c[1] + Math.cos(a) * r]; };
  const rings: Pt2[] = [[2.2, y0], [2.3, y1 - 0.6], [2.8, y1 - 0.06], [2.8, y1 + 0.06], [2.55, y1 + 0.08], [2.35, y1 + (y2 - y1) * 0.5], [1.4, y1 + (y2 - y1) * 0.88], [0, y2]];
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < rings.length; k++) {
    const [r, y] = rings[k]; const [u, v] = rings[k + 1];
    p.quad(k < 4 ? 'seam#5a6064' : 'glass#8ea6b2', at(r, y, i), at(r, y, i + 1), at(u, v, i + 1), at(u, v, i));
    if (k >= 4) { p.limb('metal#d3d8da', at(r, y, i), at(u, v, i), 0.045, 0.04, 5); p.limb('metal#d3d8da', at(r, y, i), at(r, y, i + 1), 0.04, 0.04, 5); }
  }
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const f = new Part();
  f.on(A, B, (q, l) => street(q, l, 13.05, { relief: 10.6, balcony: 6.3, mezz: 1.2, wide: 1.55 }, {
    panes: [[0.45, 11.2, 0.35, 3.3], [14.5, 18.6, 0.35, 3.3], [19.5, 21.5, 0.75, 3.5], [22.75, 25.1, 0.75, 3.5]],
    signs: (s) => {
      s.box('#d4562a', 0.4, 11.3, 3.38, 4.25, 0.06, 0.16); s.text('#f3efe6', 'ING', 5.6, 3.62, 0.42, 0.16, 0.04); s.box('#d8c0ab', 14.4, 18.7, 3.36, 4.38, 0.06, 0.18); s.text('#8a2f26', 'UHREN', 16.5, 3.7, 0.5, 0.18, 0.04);
      s.text('#efece6', 'MCDONALDS', 23.75, 3.78, 0.36, 0.06, 0.1);
      // awning of the watchmaker
      s.quad('#ece7dc', [14.45, 3.3, 0.12], [14.45, 2.65, 1.7], [18.65, 2.65, 1.7], [18.65, 3.3, 0.12]); s.quad('#d9d3c6', [14.45, 3.28, 0.12], [18.65, 3.28, 0.12], [18.65, 2.63, 1.7], [14.45, 2.63, 1.7]); s.box('#ece7dc', 14.45, 18.65, 2.45, 2.66, 1.69, 1.71, true);
    },
  }));
  f.on(C, D, (q, l) => street(q, l, l / 2, { relief: 9.0, balcony: 4.75, mezz: 0.98, wide: 1.3 }, {
    panes: [[1.0, 3.4, 0.75, 3.5], [4.8, 8.0, 0.75, 3.5], [14.2, 15.5, 1.0, 3.2], [16.2, 17.6, 1.0, 3.2], [19.0, 21.2, 1.0, 3.2]],
    signs: (s) => {
      s.text('#efece6', 'MCDONALDS', 4.9, 3.72, 0.5, 0.06, 0.1);
      for (const [a, b] of [[14.2, 15.5], [16.2, 17.6], [19.0, 21.2]]) for (let y = 1.06; y < 3.15; y += 0.13) s.quad('metal#8f8c8a', [a + 0.02, y, -0.1], [b - 0.02, y, -0.1], [b - 0.02, y + 0.12, -0.2], [a + 0.02, y + 0.12, -0.2]);
    },
  }));
  f.on(B, C, corner);
  // measured heights to the survey's
  for (let i = 1; i < f.pos.length; i += 3) if (f.pos[i] > 0) f.pos[i] *= UP;
  const p = new Part();
  p.add(f, 0, 0, 0);
  // the steep roof starts behind the gables
  const behind = ([x, z, y]: V3): V3 => {
    if (y > 27) return [x, z, y];
    for (const [a, b] of [[A, B], [C, D]]) {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      const d = Math.max(0, 0.62 - Math.abs((x - a[0]) * v - (z - a[1]) * u));
      x += v * d; z -= u * d;
    }
    return [x, z, y];
  };
  const list = (FACES as V3[][]).map((o) => o.map(behind));
  const ring: Pt2[] = [A, B, C, D, [420.83, -638.3], [417.82, -633.2], [422.5, -630.63], [418.62, -623.98], [424.39, -620.6], [421.41, -615.47]];
  const on = (x: number, z: number): number => roofAt(list, x, z);
  // the lanterns are built up from their own outlines
  const low = list.filter((o) => Math.max(...o.map((v) => v[2])) < 34);
  const steep = (o: V3[]): boolean => o.some((v) => v[2] < 27);
  roof(p, low, 24.6, (o, k) => (steep(o) ? 'tile#8d6355' : k > 0.1 ? 'seam#6f7a78' : undefined), 'slab#a7a198', 'rub#c9c4b6', [ring]);
  lantern(p, [432.72, -635.6], 29.3, 31.6, 34.6, 0.42); lantern(p, [435.45, -622.2], 29.3, 32.5, 35.5, 0.52);
  // sheet band along the break of the roof, dormer windows in the tiles
  for (const [a, b, l, c, r] of [[A, B, 26.0, 13.05, 10.6], [C, D, 22.86, 11.43, 9.0]] as Array<[Pt2, Pt2, number, number, number]>) {
    p.on(spot(a, b, 1.0, -1.75), spot(a, b, l - 1.0, -1.75), (q, n) => { q.box('metal#5b6063', 0, n, 29.3, 29.5, -0.5, 0.12); });
    for (const s of [-1, 1]) for (const x of [4.6, 6.0]) if (x < r - 2) skylight(p, on, a, b, c + s * x - 0.45, c + s * x + 0.45, 0.95, 1.6);
    // gutter
    for (const s of [-1, 1]) { const [x0, x1] = s < 0 ? [c - r + 1.42, c - 4.1] : [c + 4.1, c + r - 1.42]; p.on(spot(a, b, x0), spot(a, b, x1), (q, n) => q.box(SHEET, 0, n, 24.5, 24.98, -0.75, 0.1)); }
  }
  // roof garden over the inner wings, after the orthophoto
  const deck = 30.99;
  for (const o of [[[426.4, -636.6], [430.2, -634.9], [428.0, -630.6], [424.2, -632.4]], [[423.4, -631.4], [427.0, -629.6], [425.2, -626.2], [421.6, -628.0]]] as Pt2[][]) p.volume(o, deck, deck + 0.14, '#7d8a55', '#8b8478');
  p.parasol(421.3, -634.0, deck, 2.8, 2.8, 0.4); p.parasol(424.6, -624.3, deck, 3.6, 1.8, 0.5);
  for (const [x, z, w, d] of [[430.6, -629.6, 2.4, 1.4], [421.8, -636.7, 2.2, 0.9], [434.3, -630.4, 1.6, 1.0], [424.6, -622.6, 1.5, 0.8]]) p.plant(x, z, deck, w, d, 0.5, 2, 1, 1.3);
  railing(p, 'metal#7d8285', [[417.95, -633.0], [422.4, -630.55], [418.75, -624.05], [424.3, -620.8], [421.6, -615.6]], deck, 1.0, 0.16, 0.025);
  for (const [x, z] of [[428.2, -619.0], [426.2, -616.6], [431.4, -624.8]]) p.chimney(x, z, deck - 0.2, deck + 1.7, 1.2, 0.7, 0.52);
  // plain walls to courts and neighbours
  const back = { wall: '#c9c4b6', sash: '#e6e3da', rows: [[1.2, 3.2, 1.1], [5.2, 7.2, 1.1], [9.1, 11.2, 1.1], [12.9, 15.0, 1.1], [16.6, 18.7, 1.1], [20.3, 22.4, 1.1], [26.6, 28.6, 1.1]] as Array<[number, number, number]>, top: 30.99, bay: 2.6 };
  hull(p, ring, (q, l, i) => { if ([5, 6, 7, 8].includes(i)) plainRows(q, l, back); else q.wall('#c2bcae', 0, l, -0.6, i === 3 ? 29.4 : 30.9, [], 0, 0); }, [3, 4, 5, 6, 7, 8, 9]);
  return done('rotenturmstrasse-29', p, data, 'context-2597', 0.35);
};
