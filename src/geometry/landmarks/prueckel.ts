import type { CityData, Pt2 } from '../../types';
import { plug, risers } from './einzelhaus/snug';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type V3, type Win } from '../heroes/iconicKit';
import { roof, roofAt, plainRows } from '../heroes/palaceKit';
import { clearStamps } from './palais-ephrussi/kit';
import { attic, axes, CORNICE, corner, dome, gable, middle, neon, pier, pillar, shop, STONE, towerBay, VERDIGRIS, WALL } from './prueckel/parts';
import { COURTS, FACES, RINGS } from './prueckel/plan';
import { rounded, crowned, console_, ringRail } from './sonder/corner';
import { done, hull, parapets } from './sonder/kit';

/**
 * Dr.-Karl-Lueger-Platz 6 with the Café Prückel in the ground floor, corner of Stubenring and Biberstraße.
 * Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Fronts: photographs on Wikimedia Commons ("Café Prückel 01", "02",
 * "Dr.-Karl-Lueger-Platz 22"), the one to the square laid flat against the survey; authors in reference/landmarks/prueckel/meta.json.
 * Roofs behind the parapets: heights of the building model, shape after the photographs. Biberstraße: only its first axis is on a photograph, the others repeat it; the round gable there is taken from the orthophoto. The court is plain.
 */
const R = RINGS['2999'];
const SE: Pt2 = [770.65, -166.9]; const SW: Pt2 = [749.44, -180.58]; const RAD = 3.58;

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  // square
  p.on(R[4], R[5], (q, l) => {
    const c = l / 2; const e = c - 5.75;
    axes(q, 0, e, [{ x: c - 9.7 }, { x: c - 7.1 }]); axes(q, c + 5.75, l, [{ x: c + 7.1 }, { x: c + 9.7 }]);
    middle(q, c); gable(q, c, 5.95, 4.5);
    q.run([[0, 0], [e + 0.3, 0]], CORNICE, STONE); q.run([[c + 5.45, 0], [l, 0]], CORNICE, STONE); attic(q, 0, e - 0.4, [2.4]); attic(q, c + 6.2, l, [l - 2.4]); for (const s of [-1, 1]) { pillar(q, c + s * 6.45, 27.0, -0.1, 1.6, 0.42); }
    shop(q, 0, l, [{ x: 3.0, w: 3.4 }, { x: 6.7, w: 1.0 }, { x: 9.5, w: 2.4 }, { x: 12.6, w: 1.0 }, { x: 15.7, w: 2.4 }, { x: 18.5, w: 1.0 }, { x: 22.0, w: 3.4 }], { awning: [[0.2, l - 0.2]], hedge: true });
  });
  // Ring: 32 m, two tower bays, six axes between them
  p.on(R[8], R[19], (q, l) => {
    const c = l / 2; const T = 8.4;
    axes(q, 0, c - T - 2, [{ x: c - 14.4 }, { x: c - 11.9 }]); axes(q, c + T + 2, l, [{ x: c + 11.9 }, { x: c + 14.4 }]);
    axes(q, c - T + 2, c + T - 2, [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5].map((k) => ({ x: c + k })), { hoods: false }); for (const s of [-1, 1]) towerBay(q, c + s * T);
    for (const k of [-5.5, -3.3, -1.1, 1.1, 3.3, 5.5]) crowned(q, STONE, c + k, 0.78, 19.5, 2); for (const s of [-1, 1]) pier(q, c + s * 6.3);
    // long balcony of the second floor, bowed one above it
    q.run([[c - 5.7, 0], [c - 5.7, 1.0], [c + 5.7, 1.0], [c + 5.7, 0]], [[-0.1, 10.75], [0.05, 10.85], [0.14, 11.0], [0.14, 11.15], [-0.3, 11.17]], STONE); q.box(STONE, c - 5.6, c + 5.6, 10.8, 11.12, 0, 0.98, true); for (const k of [-5.2, -2.6, 0, 2.6, 5.2]) { console_(q, STONE, c + k, 9.2, 10.75, 0.85); pillar(q, c + k, 11.15, 0.82, 1.35, 0.27); if (k < 5) ringRail(q, VERDIGRIS, c + k + 0.3, c + k + 2.3, 11.15, 0.9, 0.85); }
    const bow: Pt2[] = [[-3.7, 0], [-3.3, 0.7], [-1.8, 1.15], [0, 1.25], [1.8, 1.15], [3.3, 0.7], [3.7, 0]].map(([x, z]): Pt2 => [c + x, z]);
    q.run(bow, [[-0.35, 15.5], [-0.1, 15.9], [0.02, 16.05], [0.1, 16.2], [-0.4, 16.22]], STONE); for (let i = 0; i < 6; i++) { const [a, b] = [bow[i], bow[i + 1]]; q.tri(STONE, [c, 16.2, 0], [a[0], 16.2, a[1]], [b[0], 16.2, b[1]]); q.tri(STONE, [c, 15.55, 0], [b[0], 15.6, b[1] * 0.75], [a[0], 15.6, a[1] * 0.75], 0.7); q.on(a, b, (k, m) => ringRail(k, VERDIGRIS, 0.05, m - 0.05, 16.2, 0.92, -0.08)); } for (const s of [-1, 1]) console_(q, STONE, c + s * 2.4, 14.5, 15.7, 0.7, 0.3);
    gable(q, c, 6.2, 4.5); q.run([[0, 0], [c - 5.8, 0]], CORNICE, STONE); q.run([[c + 5.8, 0], [l, 0]], CORNICE, STONE); attic(q, 0, c - 6.4, [2.4, 6.2]); attic(q, c + 6.4, l, [l - 2.4, l - 6.2]); for (const s of [-1, 1]) pillar(q, c + s * 6.75, 27.0, -0.1, 1.6, 0.42);
    // house door under a gable
    const d: Win = { x: c, w: 1.9, lo: 0.25, hi: 4.3 };
    shop(q, 0, c - 1.9, [{ x: 2.2, w: 2.2 }, { x: 5.4, w: 2.2 }, { x: 8.6, w: 2.2 }, { x: 11.8, w: 2.2 }], { awning: [[0.5, 13.0]] }); shop(q, c + 1.9, l, [{ x: c + 4.0, w: 2.6 }, { x: c + 7.4, w: 2.6 }, { x: c + 10.8, w: 2.6 }, { x: c + 14.0, w: 2.2 }], { frame: '#3b2b22' });
    q.wall(WALL, c - 1.9, c + 1.9, -0.4, 5.6, [d], 0, 0.5); q.pane({ ...d, lo: 3.0 }, -0.45, '#4b3527', 3, 0, 0.1); q.pane({ ...d, lo: 1.1, hi: 2.9 }, -0.45, '#4b3527', 2, 2, 0.12); q.box('#4b3527', c - 0.95, c + 0.95, 0.25, 1.1, -0.47, -0.38); for (const s of [-1, 1]) { q.box(STONE, c + s * 1.4 - 0.32, c + s * 1.4 + 0.32, 0.2, 4.7, 0, 0.5); q.box(STONE, c + s * 1.4 - 0.4, c + s * 1.4 + 0.4, 4.7, 5.1, 0, 0.6); } crowned(q, STONE, c, 1.7, 5.15, 1, { face: true, rise: 1.0, d: 0.7 }); q.box(STONE, c - 1.05, c + 1.05, 4.35, 5.1, 0, 0.3);
    q.box('#1d1a18', c + 5.6, c + 9.2, 5.2, 6.0, 0.1, 0.3); q.text('glow#f2d22c', 'CAFE', c + 7.4, 5.35, 0.5, 0.3, 0.05);
  });
  // Biberstraße
  p.on(R[0], R[1], (q, l) => {
    const xs = [-14.7, -11.6, -8.5, -5.4, -2.7, 0, 2.7, 5.4, 8.5, 11.2].map((k) => ({ x: 19.7 + k }));
    axes(q, 0, l, xs); q.run([[0, 0], [l, 0]], CORNICE, STONE); gable(q, 19.7, 9.0, 4.2); attic(q, 0, 10.4, [2.2, 7.0]); attic(q, 29.0, l, [31.0]);
    shop(q, 0, l, xs.map((x, i) => ({ x: x.x, w: i % 3 === 1 ? 1.5 : 2.2 })));
  });
  // round corners with their domes, the entrance of the café in the eastern one
  rounded(p, SE, RAD, 0.21, (q, h) => { corner(q, h, true); neon(q, 1.05); });
  rounded(p, SW, RAD, -1.342, (q, h) => corner(q, h, false));
  p.volume([[768.9, -163.4], [770.3, -162.7], [772.4, -163.1], [773.6, -164.3], [771.5, -166]], 0.1, 0.25, '#b9b5ab', '#a9a59b');
  for (const [c, r] of [[SE, 3.5], [SW, 3.4]] as Array<[Pt2, number]>) { p.lathe(STONE, [[r + 0.1, 27.0], [r + 0.1, 27.9], [r - 0.3, 27.95]], c[0], c[1], 40); dome(p, c, r, 27.8); }
  // roofs with copper along the hips
  const at = (a: Pt2, b: Pt2, k: number, d: number, y: number): V3 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u * k + v * d, a[1] + v * k - u * d, y]; };
  const S = (k: number, d: number, y: number): V3 => at(R[4], R[5], k, d, y); const E = (k: number, d: number, y: number): V3 => at(R[8], R[19], k, d, y);
  // steep front, ridge walk, back slope of one stretch
  const mansard = (f: typeof S, a: number, b: number, a1: number, b1: number, top: number, back = 7.4): V3[][] => [[f(a, 0.5, 27.2), f(b, 0.5, 27.2), f(b1, 2.9, top), f(a1, 2.9, top)], [f(a1, 2.9, top), f(b1, 2.9, top), f(b1, 4.0, top), f(a1, 4.0, top)], [f(a1, 4.0, top), f(b1, 4.0, top), f(b, back, 27.4), f(a, back, 27.4)]];
  const list: V3[][] = [...(FACES as V3[][]), ...mansard(S, 1.0, 24.4, 3.6, 22.6, 31.6, 6.4), ...mansard(E, 0.4, 12.0, 2.4, 12.0, 31.6), ...mansard(E, 12.0, 20.4, 13.6, 18.8, 33.9), ...mansard(E, 20.4, 32.05, 20.4, 32.05, 31.6)];
  const on = (x: number, z: number): number => roofAt(list, x, z);
  roof(p, list, 27.0, (_, k) => (k > 0.05 ? 'slab#7d736b' : undefined), 'slab#a8a49b', '#8d847b', [[...R], ...COURTS]);
  // steps between the roofs, and the strips along the walls that the survey leaves open
  risers(p, list, list, [R, ...COURTS], '#cfcbc1', 27.0); plug(p, [R, ...COURTS], 27.1, 'slab#a8a49b');
  for (const f of list) if (Math.max(...f.map((v) => v[2])) > 31.5 && Math.min(...f.map((v) => v[2])) < 27.3) f.forEach((a, i) => { const b = f[(i + 1) % f.length]; if (Math.abs(a[2] - b[2]) > 3 && Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.8) p.limb('metal#b98c66', [a[0], a[2] + 0.05, a[1]], [b[0], b[2] + 0.05, b[1]], 0.17, 0.17, 5); });
  parapets(p, list, on, '#cfcbc1', { from: 27, w: 0.28, h: 0.25, least: 1.8 });
  for (const [x, z, w, d, h] of [[758.2, -193.6, 0.9, 2.4, 1.6], [759.9, -192.6, 0.9, 2.4, 1.6], [765.2, -209.0, 1.4, 0.8, 1.4], [762.6, -178.6, 1.8, 1.4, 1.5], [768.6, -178.0, 1.5, 1.1, 1.5], [764.9, -172.8, 1.6, 1.0, 1.4], [781.0, -182.6, 1.4, 1.8, 1.6]]) p.chimney(x, z, on(x, z) - 0.4, on(x, z) + h, w, d, 0.57, '#d6d2c7');
  for (const c of COURTS) hull(p, c, (q, l) => (l > 3 ? plainRows(q, l, { wall: '#dcd8cd', sash: '#e8e6df', bay: 3, rows: [2, 7.3, 12, 16.9, 21.4].map((y): [number, number, number] => [y, y + 2, 1.05]), top: 27.4 }) : q.wall('#dcd8cd', 0, l, 0, 27.4, [], 0, 0)), undefined, true);
  for (const [id, y] of [['2998', 31.5], ['3000', 24.0]] as Array<[string, number]>) p.volume(RINGS[id], 0, y, id === '2998' ? 'sky#8a9aa2' : 'slab#a8a49b', '#dcd8cd');
  hull(p, R, (q, l) => q.wall('#cfcbc1', 0, l, 0, 28, [], 0, 0), [19]);
  return done('prueckel', p, data, 'context-2999', 0.35);
};
