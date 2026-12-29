import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type Win } from '../heroes/iconicKit';
import { along } from '../heroes/palaceKit';
import { clearStamps } from './palais-ephrussi/kit';
import { done, hull, railing } from './sonder/kit';
import { atticSkin, balustrade, bow, C, entrance, friedrich, HOLLOW, link, loggia, oriel, roofLine, star, starHole, upper, wing, wingBack, wingEnd, yard } from './verkehrsbuero/fronts';

/**
 * Former Österreichisches Verkehrsbüro, Friedrichstraße 7. Plan and heights: city survey, building model and orthophoto of 2025 (data.wien.gv.at).
 * Fronts: photographs on Wikimedia Commons laid flat against the survey (authors in reference/landmarks/verkehrsbuero/meta.json); the white coat of today
 * from street pictures of 2023 on Panoramax. Guessed: the rooms behind the porches and the floor of the terrace. The sign over the entrance is left out,
 * no picture shows the present one.
 */
// south corner of the main block, then round it left to right seen from outside
const [A, B]: Pt2[] = [[-273.91, 688.85], [-247.01, 665.46]];
const CITY: Pt2 = [-256.66, 653.69]; const [N1, N2, W1]: Pt2[] = [[-260.21, 656.59], [-261.7, 655.02], [-285.12, 674.94]];
const [M1, M2, M3, M4, M5]: Pt2[] = [[-283.77, 676.52], [-287.1, 679.4], [-279.0, 688.58], [-276.29, 686.18], [-274.32, 688.42]];
// low wings: towards the market and towards the city
const MARKET: Pt2[] = [[-281.73, 670.88], [-289.63, 677.94], [-277.74, 691.42], M5];
const EAST: Pt2[] = [[-247.22, 664.68], [-243.93, 662.03], [-254.58, 649.53], [-257.01, 651.64], [-258.06, 650.42], [-266.01, 657.19]];
const HALL: Pt2[] = [[-268.6, 658.81], [-269.61, 658.64], [-279.85, 667.49], [-279.8, 668.53], [-281.73, 670.88]];
const TOP: Pt2[] = [[-280.95, 679.16], [-273.25, 688.27], [-247.81, 666.16], [-255.49, 657.16]];

/** porch in the corner of a low wing: floor, back walls with a door, ceiling; c is the outer corner, u and v the unit ways along both fronts */
function porch(p: Part, c: Pt2, a: Pt2, b: Pt2): void {
  const un = (q: Pt2): Pt2 => { const [x, z] = [q[0] - c[0], q[1] - c[1]]; const l = Math.hypot(x, z); return [x / l, z / l]; };
  const [u, v] = [un(a), un(b)]; const at = (s: number, t: number): Pt2 => [c[0] + u[0] * s + v[0] * t, c[1] + u[1] * s + v[1] * t]; const d = 2.9;
  const ring: Pt2[] = [at(0.3, 0.3), at(d, 0.3), at(d, d), at(0.3, d)]; p.volume(ring, 1.5, 1.8, 'slab#b6b1a6', null);
  // walls seen from within: turned so that they face the middle of the porch
  const mid = at(d / 2, d / 2); const face = (g: Pt2, h: Pt2, draw: (q: Part, l: number) => void): void => { const out = (mid[0] - g[0]) * (g[1] - h[1]) + (mid[1] - g[1]) * (h[0] - g[0]) > 0; p.on(out ? g : h, out ? h : g, draw); };
  face(at(0.4, d), at(d, d), (q, l) => { q.wall('#dedbd2', 0, l, 1.8, 4.7, [{ x: l / 2, w: 1.1, lo: 1.8, hi: 4.0 }], 0, 0.15); q.box('#8a8780', l / 2 - 0.55, l / 2 + 0.55, 1.8, 4.0, -0.14, -0.08); q.box('#6f6c66', l / 2 - 0.015, l / 2 + 0.015, 1.85, 3.95, -0.08, -0.06); });
  face(at(d, d), at(d, 0.4), (q, l) => { q.wall('#dedbd2', 0, l, 1.8, 4.7, [], 0, 0); star(q, l / 2, 3.3, 0.6); });
  face(at(0.45, 0.45), at(0.45, d), (q, l) => q.quad('#dedbd2', [0, 4.1, 0], [l, 4.1, 0], [l, 4.7, 0], [0, 4.7, 0])); p.volume([at(0.3, 0.3), at(d, 0.3), at(d, d), at(0.3, d)], 4.7, 4.75, 'slab#b6b1a6', null);
  const o = ring.map(([x, z]): [number, number, number] => [x, 4.7, z]); p.quad('#cfccc3', o[0], o[1], o[2], o[3]); p.quad('#cfccc3', o[3], o[2], o[1], o[0]);
}
/** stone landing with a parapet before the porch and the flight that comes up beside the wing's front from `s1` to `s0` */
function stairs(p: Part, a: Pt2, b: Pt2, end: 1 | -1): void {
  p.on(a, b, (q, l) => {
    const x = (d: number): number => (end > 0 ? d : l - d); const box = (m: string, d0: number, d1: number, y0: number, y1: number, z0: number, z1: number): void => q.box(m as `#${string}`, Math.min(x(d0), x(d1)), Math.max(x(d0), x(d1)), y0, y1, z0, z1, true);
    box(C.stone, -1.2, 2.6, 0, 1.6, 0.1, 1.5); box('#dcd2bf', -1.25, 2.6, 1.6, 1.72, 1.2, 1.55); box(C.stone, -1.2, 2.6, 0, 1.62, 1.22, 1.5);
    for (let i = 0; i < 9; i++) box(C.stone, 2.6 + i * 0.29, 2.6 + (i + 1) * 0.29, 0, 1.45 - i * 0.165, 0.12, 1.25);
    // sloping cheek and rail
    const z = 1.5; const o: Pt2[] = [[x(2.6), 0.1], [x(5.2), 0.1], [x(5.2), 0.75], [x(2.6), 1.72]]; q.prism(C.stone, end > 0 ? o : [...o].reverse(), 1.25, z); box(C.stone, 5.2, 5.75, 0, 1.05, 1.15, 1.6); box('#dcd2bf', 5.15, 5.8, 1.05, 1.15, 1.1, 1.65);
    q.limb('metal#8b8d8c', [x(2.4), 2.55, 1.38], [x(5.3), 1.55, 1.38], 0.025, 0.025, 6); for (const d of [2.5, 4.0, 5.3]) { const y = 2.55 - ((d - 2.4) / 2.9); q.limb('metal#8b8d8c', [x(d), y - 0.95, 1.38], [x(d), y, 1.38], 0.018, 0.018, 5); }
  });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(A, B, friedrich);
  // block over the market wing and its short sides
  p.on(M2, M3, (q, l) => upper(q, l, [2.45, 4.95, 7.45, 9.95]));
  p.on(M3, M4, (q, l) => q.wall(C.wall, 0, l, 8.8, 12.3, [], 0, 0)); p.on(M1, M2, (q, l) => q.wall(C.wall, 0, l, 8.8, 12.3, [], 0, 0));
  p.on(M4, M5, (q, l) => { const s = [0.5, 1.45, 2.4]; q.wall(C.wall, 0, l, 8.8, 12.3, s.map((x) => starHole(x, 10.75)), 0, 0.3); for (const x of s) star(q, x, 10.75); }); p.on(M5, A, (q, l) => q.wall(C.wall, 0, l, 0, 12.3, [], 0, 0));
  p.on(W1, M1, (q, l) => q.wall(C.wall, 0, l, 8.8, 12.3, [], 0, 0));
  p.on(B, CITY, (q, l) => loggia(q, l, 6)); p.on(B, EAST[0], (q, l) => { q.wall(C.wall, 0, l, 0, 8.8, [], 0, 0); q.box(C.stone, 0, l, -0.4, 1.75, 0, 0.08); }); p.on(CITY, N1, (q, l) => q.wall(C.wall, 0, l, 8.8, 12.3, [], 0, 0)); p.on(N1, N2, (q, l) => q.wall(C.wall, 0, l, 8.8, 12.3, [], 0, 0));
  p.on(N2, W1, (q, l) => yard(q, l, 0, l));
  // the hollow cornice goes round three sides, the yard has the balustrade
  p.run([W1, M1, M2, M3, M4, M5, A, B, CITY, N1, N2], HOLLOW(12.45), C.wall); p.run([W1, M1, M2, M3, M4, M5, A, B, CITY, N1, N2], [[0.56, 13.24], [0.62, 13.26], [0.62, 13.32], [0.3, 13.38]], C.lead);
  p.on(M2, M3, (q) => { for (const x of [2.45, 4.95, 7.45, 9.95]) bow(q, x, 12.72); }); p.on(B, CITY, (q, l) => { for (let i = 0; i < 6; i++) bow(q, 1.9 + (i * (l - 3.8)) / 5, 12.72); });

  // low wings with their corner porches
  p.on(MARKET[0], MARKET[1], (q, l) => wingBack(q, l, [2.05, 4.95, 7.85])); p.on(MARKET[1], MARKET[2], (q, l) => wing(q, l, -1)); p.on(MARKET[2], MARKET[3], (q, l) => wingEnd(q, l, -1));
  p.on(EAST[0], EAST[1], (q, l) => wingEnd(q, l, 1)); p.on(EAST[1], EAST[2], (q, l) => wing(q, l, 1)); p.on(EAST[2], EAST[3], (q, l) => { q.wall(C.wall, 0, l, 0, 8.3, [], 0, 0); q.box(C.stone, 0, l, -0.4, 1.75, 0, 0.12); }); p.on(EAST[3], EAST[4], (q, l) => q.wall(C.wall, 0, l, 0, 8.3, [], 0, 0)); p.on(EAST[4], EAST[5], (q, l) => wingBack(q, l, [2.05, 4.95, 7.85]));
  for (const w of [MARKET, EAST]) { p.run(w, HOLLOW(8.32), C.wall); p.run(w, [[0.56, 9.1], [0.62, 9.12], [0.62, 9.18], [0.3, 9.24]], C.lead); }
  porch(p, MARKET[2], MARKET[1], MARKET[3]); porch(p, EAST[1], EAST[0], EAST[2]);
  stairs(p, EAST[1], EAST[2], 1); stairs(p, MARKET[1], MARKET[2], -1);

  // entrance block with the two joints to the wings
  p.on(HALL[1], HALL[2], entrance); p.on([-266.01, 657.19], HALL[0], (q, l) => link(q, l, l * 0.5)); p.on(HALL[0], HALL[1], (q, l) => { q.wall(C.wall, 0, l, 0, 6.05, [], 0, 0); }); p.on(HALL[2], HALL[3], (q, l) => q.wall(C.wall, 0, l, 0, 6.05, [], 0, 0)); p.on(HALL[3], HALL[4], (q, l) => link(q, l, l * 0.45));
  p.volume([HALL[0], HALL[1], HALL[2], HALL[3], HALL[4], W1, N2, [-266.01, 657.19]], 5.3, 5.6, 'slab#a9a69d', null);
  // roofs of the wings, floor of the terrace
  p.volume([...MARKET, M4, M3, M2, M1, W1], 8.8, 9.18, 'seam#8f9693', null); p.volume([...EAST, N2, N1, CITY], 8.8, 9.18, 'seam#8f9693', null);
  p.volume([W1, M1, M2, M3, M4, M5, A, B, CITY, N1, N2], 12.7, 13.12, 'slab#d3cec3', null);
  p.on(CITY, N1, (q, l) => { q.box(C.wall, 0, l, 13.1, 14.0, -0.3, 0, true); q.box(C.trim, 0, l, 14.0, 14.12, -0.36, 0.06, true); }); p.on(N1, N2, (q, l) => { q.box(C.wall, 0, l, 13.1, 14.0, -0.3, 0, true); q.box(C.trim, 0, l, 14.0, 14.12, -0.36, 0.06, true); });
  p.on(W1, M1, (q, l) => balustrade(q, 0, l, [])); railing(p, C.iron, [along(M1, M2, 0, -0.3), along(M1, M2, 4.2, -0.3), along(M2, M3, 12, -0.4)], 13.12, 0.95, 0.13, 0.02);

  // top floor
  const pairs = (l: number): Win[] => [...Array.from({ length: 7 }, (_, i) => [-0.54, 0.54].map((s): Win => ({ x: l / 2 + (i - 3) * 3.2 + s, w: 0.62, lo: 13.62, hi: 14.6 }))).flat(), ...[-14.3, 14.3].map((s): Win => ({ x: l / 2 + s, w: 0.62, lo: 13.6, hi: 14.16 }))];
  p.on(TOP[1], TOP[2], (q, l) => atticSkin(q, l, pairs(l)));
  p.on(TOP[2], TOP[3], (q, l) => { atticSkin(q, l, []); for (const x of [2.7, l / 2, l - 2.7]) oriel(q, x); });
  p.on(TOP[3], TOP[0], (q, l) => { atticSkin(q, l, Array.from({ length: 10 }, (_, i): Win => ({ x: 2.0 + i * ((l - 4) / 9), w: 0.9, lo: 13.15, hi: 15.0 }))); for (let i = 0; i < 11; i++) q.box(C.trim, 0.8 + i * ((l - 1.6) / 10) - 0.08, 0.8 + i * ((l - 1.6) / 10) + 0.08, 15.2, 15.5, 0, 0.5); q.box(C.trim, 0, l, 15.5, 15.62, 0, 0.62, true); });
  p.on(TOP[0], TOP[1], (q, l) => { atticSkin(q, l, [{ x: 7.6, w: 0.72, lo: 13.75, hi: 14.65 }, { x: 10.4, w: 0.72, lo: 13.75, hi: 14.65 }]); for (const x of [3.4, 5.95, 8.4]) { q.prism('#33373a', [[x - 0.32, 15.95], [x - 0.2, 15.8], [x + 0.2, 15.8], [x + 0.32, 15.95], [x + 0.2, 16.1], [x - 0.2, 16.1]], 0, 0.02); } });
  roofLine(p, TOP, true); p.volume(TOP, 16.2, 16.46, 'seam#8d9693', null);
  // on the roof: chimneys along the street side, plant behind its fence, lantern, three boxes and the terrace fence
  p.on(TOP[1], TOP[2], (q, l) => { for (let i = 0; i < 8; i++) { const x = l / 2 + (i - 3.5) * 3.2; q.box(C.wall, x - 0.72, x + 0.72, 16.4, 16.85, -1.55, -0.95, true); q.box(C.trim, x - 0.86, x + 0.86, 16.85, 16.95, -1.7, -0.8, true); } });
  const [e, f] = [TOP[3], TOP[0]];
  p.on(e, f, (q, l) => {
    for (const [a, b] of [[4.4, 6.2], [l - 5.8, l - 4.0]]) { q.box(C.wall, a, b, 16.4, 17.3, -1.7, -0.1, true); q.box(C.trim, a - 0.06, b + 0.06, 17.3, 17.4, -1.76, -0.04, true); }
    // glass lantern
    const [x0, x1, z0, z1, y] = [16.6, 19.0, -5.6, -3.4, 16.45]; const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2]; q.box('#dfe1dd', x0, x1, y, y + 0.35, z0, z1, true); const r: Array<[number, number, number]> = [[x0, y + 0.35, z1], [x1, y + 0.35, z1], [x1, y + 0.35, z0], [x0, y + 0.35, z0]]; r.forEach((g, i) => { const h = r[(i + 1) % 4]; q.tri('glass#6f8b94', g, h, [cx, y + 1.25, cz]); q.limb('#e4e6e2', g, [cx, y + 1.27, cz], 0.04, 0.04, 4); q.limb('#e4e6e2', g, h, 0.04, 0.04, 4); });
    // machines in their enclosure
    q.box('#a9adab', 6.0, 13.8, 16.45, 16.6, -8.6, -4.2, true); for (let i = 0; i < 6; i++) for (const z of [-7.6, -5.4]) { q.box('#c3c6c3', 6.4 + i * 1.22, 7.4 + i * 1.22, 16.6, 17.35, z - 0.6, z + 0.6, true); q.lathe('#3a3f41', [[0.36, 17.36], [0, 17.36]], 6.9 + i * 1.22, z, 10); }
  });
  hull(p, [[-262.4, 659.9], [-255.3, 666.1], [-261.9, 673.2], [-268.9, 667.0]], (q, l) => { q.box('#b4b8b5', 0, l, 17.4, 17.46, -0.03, 0.03, true); q.railing('#aab0ad', 0, l, 16.46, 1.0, 0, 0.12, 0.03); });
  railing(p, '#8d9391', [along(e, f, 6.4, -0.4), along(e, f, 27.6, -0.4)], 16.46, 1.0, 0.13, 0.022);
  for (const [x, z] of [[-277.9, 680.9], [-276.6, 682.3], [-275.2, 684], [-274.3, 685.2]]) p.lathe('metal#9a9d9b', [[0.09, 16.4], [0.09, 16.75], [0.17, 16.78], [0.17, 16.86], [0.02, 16.95]], x, z, 8);
  p.limb('#8b8e8d', [-279.9, 16.4, 679.6], [-279.9, 19.4, 679.6], 0.03, 0.02, 5);
  // palms on the terrace
  for (let i = 0; i < 9; i++) { const [x, z] = along(N2, W1, 5.3 + i * 2.7, -0.95); p.lathe('#6a6660', [[0.2, 13.12], [0.26, 13.5], [0.22, 13.5]], x, z, 8); p.limb('#6b5a45', [x, 13.5, z], [x, 14.2, z], 0.05, 0.04, 5); p.detail(0.08, () => { for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 + i; const g: [number, number, number] = [x + Math.cos(a) * 0.32, 14.5, z + Math.sin(a) * 0.32]; p.limb('#4d6b3a', [x, 14.2, z], g, 0.035, 0.03, 4); p.limb('#4d6b3a', g, [x + Math.cos(a) * 0.62, 14.28, z + Math.sin(a) * 0.62], 0.03, 0.006, 4); } }); }
  return done('verkehrsbuero', p, data, 'context-1658', 0.35);
};
