import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { shrub } from '../heroes/palaceKit';
import { plainRows, roof, roofAt } from '../heroes/palaceKit';
import { clearStamps } from './palais-ephrussi/kit';
import { done, hull, parapets, railing } from './sonder/kit';
import { FACES } from './wollzeile-35/plan';
import { RELIEF } from './wollzeile-35/relief';

/**
 * Wollzeile 35 and Postgasse 1-3 with the relief of the wool weavers. Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at).
 * Relief, windows and floors: photographs on Wikimedia Commons ("Wien kamienica Wollzeile 35", "Wien die Straße Wollzeile", "Dr.-Karl-Lueger-Platz 17"),
 * the relief laid flat and traced colour by colour; authors in reference/landmarks/wollzeile-35/meta.json.
 * Guessed: the shops of the Postgasse, the top floor behind its terrace and the sides to the court.
 */
const WALL = '#bda592';
const SASH = '#eceae4';
const DARK = '#2c2826';
const SILLS = [5.8, 8.95, 12.1, 15.25, 18.4, 21.55];
const FOOT = 4.4;
// from the party wall in the Wollzeile round the corner to the end in the Postgasse
const FRONT: Pt2[] = [[605.77, -200.39], [614, -196.87], [616.99, -196.08], [619.8, -197.48], [620.18, -198.03], [622.25, -205.69], [627.56, -227.58]];
const BACK: Pt2[] = [[627.56, -227.58], [621.63, -229.03], [619.83, -229.48], [616.07, -230.39], [613.57, -223.1], [617.92, -221.93], [617.3, -219.37], [616.09, -219.5], [615.28, -218.75], [613.65, -211.91], [614.03, -211], [615.16, -210.56], [614.75, -208.8], [609.43, -211.07], [606.65, -202.94], [605.77, -200.39]];

/** the panel: raised shapes in coloured plaster on a green ground; the origin is the lower left corner of the windows beside it */
function weavers(p: Part): void {
  p.box('#4f3a30', -2.7, 0, -0.03, 7.9, 0, 0.012);
  for (const [a, b, c, d] of [[-2.66, 0, 0.8, 7.87], [0, 1.95, 1.56, 3.12], [0, 1.95, 4.71, 6.27]]) p.box('#7b8864', a, b, c, d, 0, 0.02);
  p.box('#e2dbcc', -2.67, -0.01, 0, 0.8, 0, 0.024);
  p.detail(0.05, () => {
    for (const { m, z, o } of RELIEF) for (const shape of o) {
      const rings = shape.map((r) => Array.from({ length: r.length / 2 }, (_, i) => new THREE.Vector2(r[2 * i] / 200, r[2 * i + 1] / 200)));
      const all = rings.flat();
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(rings[0], rings.slice(1))) {
        const [u, v, w] = [all[a], all[b], all[c]];
        const turned = (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x) < 0;
        p.tri(m as Mat, [u.x, u.y, z], ...(turned ? [w, v] : [v, w]).map((q): V3 => [q.x, q.y, z]) as [V3, V3]);
      }
      // edges only where the layer stands clear of the one below
      if (z < 0.052) for (const [k, r] of rings.entries()) {
        const s = THREE.ShapeUtils.area(r) > 0 === (k === 0);
        r.forEach((a, i) => { const b = r[(i + 1) % r.length]; const [e, f] = s ? [a, b] : [b, a]; p.quad(m as Mat, [e.x, e.y, 0.015], [f.x, f.y, 0.015], [f.x, f.y, z], [e.x, e.y, z], 0.8); });
      }
    }
  });
}

/** six floors of windows in three parts; `framed`: with a flat raised border */
function floors(p: Part, l: number, top: number, xs: number[], w: number, framed = false): void {
  const wins = SILLS.flatMap((lo) => xs.map((x): Win => ({ x, w, lo, hi: lo + 1.52 })));
  SILLS.forEach((lo, k) => p.wall(WALL, 0, l, k ? lo - 0.8 : FOOT, k < 5 ? SILLS[k + 1] - 0.8 : top, wins.filter((o) => o.lo === lo), 0, 0.24));
  for (const o of wins) {
    p.pane(o, -0.2, SASH, 3, 0, 0.075);
    p.box(SASH, o.x - w / 2, o.x + w / 2, o.lo, o.lo + 0.07, -0.2, -0.12); p.box(SASH, o.x - w / 2, o.x + w / 2, o.hi - 0.07, o.hi, -0.2, -0.12);
    // roller blind boxes on some
    if (Math.sin(o.x * 7.3 + o.lo * 3.1) > 0.45) p.box('#e8e6e0', o.x - w / 2, o.x + w / 2, o.hi - 0.24, o.hi, -0.19, 0.0);
    p.box('#5b4a40', o.x - w / 2 - 0.03, o.x + w / 2 + 0.05, o.lo - 0.05, o.lo, -0.05, 0.05);
    if (framed) for (const [a, b, c, d] of [[-0.22, 0, -0.22, 1.74], [w, w + 0.22, -0.22, 1.74], [0, w, 1.52, 1.74], [0, w, -0.22, -0.05]]) p.box('#ab9280', o.x - w / 2 + a, o.x - w / 2 + b, o.lo + c, o.lo + d, 0, 0.035);
  }
  p.box('#a28a78', 0, l, FOOT - 0.05, FOOT + 0.1, -0.02, 0.012);
  p.box('#c9c3b7', -0.02, l + 0.02, top - 0.02, top + 0.09, -0.25, 0.07, true);
}
/** shops set back under the floors above: glass in dark frames between a and b */
function shop(p: Part, l: number, parts: Array<[number, number, 'glass' | 'door' | 'wall']>): void {
  p.box('#a08a7a', 0, l, FOOT - 0.12, FOOT, -0.75, 0); p.box(DARK, 0, l, 3.75, FOOT - 0.12, -0.75, -0.6); p.box('#4a4340', 0, l, 0.2, 0.55, -0.75, -0.6);
  let at = 0;
  for (const [a, b, kind] of [...parts, [l, l, 'wall'] as [number, number, 'wall']]) {
    if (a > at + 0.01) p.box('#6d5a4e', at, a, 0.2, 3.75, -0.8, -0.58);
    at = b; if (b - a < 0.1 || kind === 'wall') { if (b - a > 0.1) p.box('#6d5a4e', a, b, 0.2, 3.75, -0.8, -0.58); continue; }
    const n = Math.max(1, Math.round((b - a) / 1.3));
    p.pane({ x: (a + b) / 2, w: b - a, lo: kind === 'door' ? 0.22 : 0.55, hi: 3.75 }, -0.68, DARK, n, 0, 0.07);
    if (kind === 'door') { p.box(DARK, a, b, 2.55, 2.68, -0.68, -0.58); p.box(DARK, a, b, 0.2, 0.42, -0.68, -0.6); for (let i = 1; i < n + 1; i++) p.box('metal#c9c9c5', a + (i * (b - a)) / n - 0.16, a + (i * (b - a)) / n - 0.13, 0.95, 1.6, -0.6, -0.54); }
  }
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  const side = (i: number, draw: (q: Part, l: number) => void): void => p.on(FRONT[i], FRONT[i + 1], draw);
  side(0, (q, l) => { floors(q, l, 25.43, [1.95, 5.6], 1.95); shop(q, l, [[0.4, 3.6, 'glass'], [3.7, 5.2, 'door'], [5.3, 8.7, 'glass']]); q.box('#16181a', 0.4, 5.2, 3.62, 4.25, -0.6, -0.52); q.quad('#2f8a6c', [5.4, 2.75, 0.75], [8.7, 2.75, 0.75], [8.7, 3.7, -0.55], [5.4, 3.7, -0.55]); q.quad('#256f57', [5.4, 3.68, -0.55], [8.7, 3.68, -0.55], [8.7, 2.73, 0.75], [5.4, 2.73, 0.75]); q.box('#2f8a6c', 5.4, 8.7, 2.55, 2.76, 0.72, 0.76); });
  side(1, (q, l) => { floors(q, l, 25.43, [1.5], 1.2); shop(q, l, [[0.2, 2.9, 'glass']]); });
  side(2, (q, l) => { floors(q, l, 25.43, [1.6], 1.8, true); shop(q, l, [[0.3, 2.9, 'door']]); });
  side(3, (q, l) => { q.wall(WALL, 0, l, FOOT, 25.43, [], 0, 0); q.box('#c9c3b7', 0, l, 25.41, 25.52, -0.2, 0.07, true); q.box('#6d5a4e', 0, l, 0.2, FOOT, -0.8, -0.58); q.box('#a08a7a', 0, l, FOOT - 0.12, FOOT, -0.75, 0); });
  side(4, (q, l) => {
    const x = 5.475; floors(q, l, 25.43, [x], 1.95); shop(q, l, [[0.5, 3.4, 'glass'], [3.6, 7.6, 'glass']]);
    const r = new Part(); weavers(r); q.add(r, x - 0.975, SILLS[0], 0.004);
    // seam between the two houses, long name board over the shops
    q.box('#7d6656', l - 0.02, l + 0.02, FOOT, 25.4, 0, 0.012);
  });
  side(5, (q, l) => { floors(q, l, 25.86, Array.from({ length: 6 }, (_, i) => 1.2 + i * 3.65), 1.95); shop(q, l, [[0.4, 4.4, 'glass'], [4.8, 6.4, 'door'], [6.8, 11.2, 'glass'], [11.6, 15.6, 'glass'], [16.1, 17.6, 'door'], [18.2, 22.0, 'glass']]); });
  // the floor above the shops hangs over: its underside
  for (let i = 0; i < 6; i++) side(i, (q, l) => q.quad('#a08a7a', [0, FOOT - 0.12, -0.75], [l, FOOT - 0.12, -0.75], [l, FOOT - 0.12, 0], [0, FOOT - 0.12, 0]));
  // clock on its pole before the corner
  { const [x, z] = [618.9, -195.9]; p.lathe('#25272a', [[0.09, 0.2], [0.09, 0.5], [0.045, 0.6], [0.045, 3.1]], x, z, 8); const q = new Part(); q.arc('#2c2e30', 0, 3.45, 0, 0.42, -0.1, 0.1, 0, Math.PI * 2, 24); for (const s of [0, Math.PI]) { const f = new Part(); f.arc('lamp#f1ead8', 0, 3.45, 0, 0.38, 0.1, 0.115, 0, Math.PI * 2, 24); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; f.box('#2c2e30', Math.cos(a) * 0.32 - 0.013, Math.cos(a) * 0.32 + 0.013, 3.45 + Math.sin(a) * 0.32 - 0.013, 3.45 + Math.sin(a) * 0.32 + 0.013, 0.115, 0.12); } f.box('#2c2e30', -0.012, 0.012, 3.45, 3.72, 0.115, 0.122); f.box('#2c2e30', 0, 0.18, 3.438, 3.462, 0.115, 0.122); q.add(f, 0, 0, 0, s); } p.add(q, x, 0, z, 0.9); }

  // roofs: grey sheet with green copper gutters, a terrace round the corner before the set-back top floor
  const list = FACES as V3[][]; const on = (x: number, z: number): number => roofAt(list, x, z); const ring = [...FRONT, ...BACK.slice(1, -1)];
  roof(p, list, 25.1, (_, k) => (k > 0.08 ? 'seam#7f8280' : undefined), 'slab#b5afa3', '#bda592', [ring]);
  const inner: Pt2[] = [[606.45, -202.36], [609.73, -201.18], [617.89, -198.23], [620.02, -206.75]];
  p.on(inner[1], inner[2], (q, l) => { for (let x = 0.9; x < l - 0.7; x += 2.05) q.pane({ x, w: 1.6, lo: 25.5, hi: 26.8 }, 0.02, '#5d4f46', 2, 0, 0.07); q.box('metal#6f9a86', -0.1, l + 0.3, 26.98, 27.12, -0.1, 0.38, true); });
  p.on(inner[2], inner[3], (q, l) => { for (let x = 1.1; x < l - 0.7; x += 2.05) q.pane({ x, w: 1.6, lo: 25.5, hi: 26.8 }, 0.02, '#5d4f46', 2, 0, 0.07); q.box('metal#6f9a86', -0.3, l + 0.1, 26.98, 27.12, -0.1, 0.38, true); });
  p.on(FRONT[5], FRONT[6], (q, l) => q.box('metal#6f9a86', 0, l, 25.78, 25.95, -0.1, 0.3, true));
  railing(p, '#d8d6cf', [[605.9, -200.6], [613.96, -197.15], [616.95, -196.38], [619.6, -197.7], [619.9, -198.15], [621.95, -205.75]], 25.5, 0.75, 0.14, 0.022);
  for (const [x, z, r] of [[608.6, -200.2, 0.4], [610.9, -199.4, 0.45], [613, -198.4, 0.35], [616.6, -197.1, 0.5], [618.9, -198.2, 0.45], [620.3, -202, 0.35], [620.9, -204.3, 0.4]]) { p.lathe('#a3684c', [[0.24, 25.45], [0.32, 25.9], [0.27, 25.88]], x, z, 9); shrub(p, '#4b6b3a', [x, 26.0 + r * 0.7, z], [r, r * 0.9, r]); }
  parapets(p, list, on, '#b8b3a8', { from: 28, w: 0.2, h: 0.2, least: 1.4 });
  p.plant(618.6, -224.6, 28.61, 1.4, 2.4, -0.25, 2, 3, 1.1);
  for (const [x, z, w, d] of [[611.9, -204.9, 1.6, 0.55], [618.6, -212.4, 0.55, 2.0], [620.4, -221, 0.55, 2.2]]) p.chimney(x, z, on(x, z) - 0.5, 31.9, w, d, -0.22, '#c3baa9');
  for (const [a, b, s] of [[FRONT[5], FRONT[6], [3.2, 8.4, 13.4, 18.4]]] as Array<[Pt2, Pt2, number[]]>) p.on(a, b, (q) => { for (const x of s) { q.box('seam#7f8280', x - 0.9, x + 0.9, 26.2, 28.2, -4.2, -1.9, true); q.pane({ x, w: 1.55, lo: 26.95, hi: 28.05 }, -1.88, '#dcd9d1', 2, 0, 0.07); } });
  // court
  const rows = { wall: '#cbbcab', sash: SASH, bay: 3.0, rows: SILLS.map((y, i): [number, number, number] => [i ? y : 5.0, (i ? y : 5.0) + 1.5, 1.2]), top: 25.4 };
  for (let i = 0; i + 1 < BACK.length; i++) p.on(BACK[i], BACK[i + 1], (q, l) => { if (l > 3 && ![0, 2, 14].includes(i)) plainRows(q, l, rows); else q.wall('#cbbcab', 0, l, 0, 25.4, [], 0, 0); });
  const low: Pt2[] = [[610.34, -228.12], [605.58, -213.79], [609.86, -212.31], [614.78, -226.64]];
  hull(p, low, (q, l) => plainRows(q, l, { wall: '#cfc4b4', sash: SASH, bay: 3, rows: [[1.1, 3.0, 1.4], [4.6, 6.6, 1.4]], top: 8.9 })); p.volume(low, 8.8, 8.95, 'slab#9a978f', '#bdb6aa');
  return done('wollzeile-35', p, data, 'context-2573', 0.35);
};
