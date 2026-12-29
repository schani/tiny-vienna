import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type Win } from '../heroes/iconicKit';
import { along } from '../heroes/palaceKit';
import { arcade, bands, black, C, fifth, FLOORS, glassRail, hut, pillar, plates, TERRACE } from './akademiehof/parts';
import { clearStamps } from './palais-ephrussi/kit';
import { done, oeText } from './sonder/kit';

/**
 * Akademiehof between Getreidemarkt, Friedrichstraße and Makartgasse. Plan and heights: roof model, height image and orthophoto of the city
 * (data.wien.gv.at); the outlines of the records leave out the corner on the Friedrichstraße, the roof model has it. Fronts: photographs on Wikimedia
 * Commons laid flat against the survey (authors in reference/landmarks/akademiehof/meta.json).
 * Guessed: the court above its glass roof, the back of the arcades and the southern end of the front in the Makartgasse.
 */
const [NW, W, S, E]: Pt2[] = [[-293.32, 546.53], [-303.58, 577.29], [-254.15, 593.6], [-233.22, 564.41]];
const INNER: Pt2[] = [[-291.32, 546.81], [-300.68, 575.41], [-253.97, 590.75], [-235.54, 563.63]];
const COURT: Pt2[] = [[-280.51, 555.31], [-253.79, 564.09], [-258.93, 579.83], [-285.65, 571.05]];

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part(); const back = 9.78; const slot = 10.42;
  // Getreidemarkt: long stone wall, glazed room over the open corner
  p.on(W, S, (q, l) => {
    bands(q, 0, l, 32, 1);
    fifth(q, l, [['green', 0.3, 1.9], ['window', 2.0, 3.4], ['blind', 5.4, 9.4], ['blind', 10.0, 12.0], ['window', 12.7, 18.2], ['window', 19.7, 24.2], ['open', 24.9, 30.0], ['window', 30.6, 36.6], ['open', 37.8, 42.6], ['window', 43.8, 46.0], ['window', 47.5, 49.3], ['green', 49.4, 51.6]]);
    plates(q, 0.25, 36.4, 4.0, back, [{ x: 9.8, w: 16.4, lo: 5.75, hi: 6.95 }]); black(q, 1.6, 18, [5.75, 6.95], 9, -0.3); q.quad(C.stone, [0.25, 4.0, -4], [36.4, 4.0, -4], [36.4, 4.0, 0], [0.25, 4.0, 0]);
    q.box(C.black, 0.25, l - 0.4, back, slot + 0.1, -0.6, -0.4); q.quad(C.stone, [0.25, back, 0], [36.4, back, 0], [36.4, back, -0.5], [0.25, back, -0.5]); for (let x = 5; x < 36; x += 2.6) q.pane({ x, w: 2.3, lo: back + 0.03, hi: slot }, -0.38, C.black, 1, 0, 0.05);
    // corner room: green glass above, clear glass below, in black steel
    black(q, 36.5, l - 0.5, [4.05, 5.0, 7.45], 5, -0.35); black(q, 36.5, l - 0.5, [7.45, back + 0.1], 5, -0.3, '#5b7f7b'); q.box(C.black, 36.4, l - 0.3, 3.75, 4.1, -0.6, 0.02); for (let i = 0; i < 4; i++) q.box('#668f88', 37.0 + i * 2.95, 39.6 + i * 2.95, 7.6, 9.6, -0.24, -0.22);
    arcade(q, 0.3, l - 0.3, 4.0, 4.2, [[0.3, 2.0, 'wall'], [2.0, 14.5, 'glass'], [14.5, 16.5, 'wall'], [16.5, 25.0, 'glass'], [25.0, 27.0, 'wall'], [27.0, 35.0, 'glass'], [35.0, 41.5, 'open'], [41.5, l - 4.4, 'glass']]);
    for (const x of [1.0, 7.2, 13.4, 19.6, 26.2, 32.2, 37.0, 41.9, 46.7]) pillar(q, x, -0.75, 3.98);
  });
  // Friedrichstraße
  p.on(S, E, (q, l) => {
    const e = l - 0.95; bands(q, 0, e, 22, 4); q.box(C.stone, e, l, 0, TERRACE, -0.3, 0.02);
    fifth(q, l, [['white', 0.2, 2.9], ['blind', 3.1, 7.8], ['blind', 8.8, 11.1], ['blind', 12.1, 14.4], ['blind', 15.3, 21.3], ['window', 23.7, 27.9], ['blind', 28.0, 29.9], ['white', 30.3, 35.2]]);
    const w: Win[] = [{ x: 7.9, w: 5.2, lo: 4.95, hi: 6.55 }]; const u: Win[] = [{ x: 25.3, w: 2.5, lo: 8.0, hi: 9.45 }, { x: 30.3, w: 5.2, lo: 8.0, hi: 9.45 }];
    plates(q, 0.35, e, 4.0, 7.35, w); plates(q, 0.35, e, 7.35, back, u); black(q, 5.3, 10.5, [4.95, 6.55], 1, -0.12); q.box(C.black, 5.2, 10.6, 6.55, 6.66, -0.1, 0.05); q.box(C.black, 5.2, 10.6, 4.86, 4.95, -0.1, 0.05); black(q, 24.05, 26.55, [8.0, 9.0, 9.45], 2, -0.2); black(q, 27.7, 32.9, [8.0, 9.0, 9.45], 3, -0.2);
    q.box(C.black, 0.35, 20.7, back, slot + 0.1, -0.6, -0.4); q.quad(C.stone, [0.35, back, 0], [20.7, back, 0], [20.7, back, -0.5], [0.35, back, -0.5]); for (let x = 2; x < 20; x += 2.9) q.pane({ x, w: 2.5, lo: back + 0.03, hi: slot }, -0.38, C.black, 1, 0, 0.05); plates(q, 20.7, e, back, slot + 0.1);
    oeText(q, '#c8303a', 'ÖSTERREICH', 28.9, 4.55, 0.95, 0.03, 0.1, 7.6, true);
    arcade(q, 0.3, e, 4.0, 4.2, [[4.2, 11.2, 'glass'], [11.2, 12.2, 'wall'], [12.2, 19.2, 'open'], [19.2, 20.4, 'wall'], [20.4, 33.4, 'glass'], [33.4, e, 'wall']]); q.quad(C.stone, [e, 0, -4.2], [e, 0, 0], [e, 4, 0], [e, 4, -4.2]);
    for (const x of [0.75, 2.6, 12.6, 19.7]) pillar(q, x, -0.75, 3.98);
    q.box('#23356b', l - 0.72, l - 0.24, 2.6, 2.92, 0.02, 0.05); q.text('#f2f2ee', '10', l - 0.48, 2.68, 0.17, 0.05, 0.01);
  });
  // Makartgasse: gate, porch two floors high with a round column, black window wall over louvres
  p.on(NW, W, (q, l) => {
    bands(q, 0.9, l, 20, 9); q.box(C.stone, 0, 0.9, 0, TERRACE, -0.3, 0.02); fifth(q, l, [['window', 1.4, 5.9], ['blind', 7.0, 11.4], ['window', 12.4, 16.8], ['open', 17.8, 22.6], ['window', 23.6, 28.0], ['green', 29.6, 32.0]]);
    q.box(C.black, 1.2, 2.7, 0, slot, -0.6, -0.4); q.detail(0.06, () => { for (let y = 5.6; y < 10.2; y += 0.16) q.box('#34383a', 1.25, 2.65, y, y + 0.05, -0.4, -0.34); }); plates(q, 2.7, 6.6, 0.2, slot + 0.08);
    q.box('#ecebe6', 3.4, 5.4, 4.95, 5.35, 0, 0.06); q.text('#2a2c2e', 'AKADEMIE', 4.15, 5.05, 0.2, 0.06, 0.01); q.box('#c8303a', 4.72, 4.86, 5.05, 5.25, 0.06, 0.07); q.text('#2a2c2e', 'HOF', 5.1, 5.05, 0.2, 0.06, 0.01);
    // porch
    const [a, b, d] = [6.6, 14.8, 4.6]; q.flat(C.stone, a, b, 0, slot, -d); q.quad(C.stone, [a, 0, 0], [a, 0, -d], [a, slot, -d], [a, slot, 0]); q.quad(C.stone, [b, 0, -d], [b, 0, 0], [b, slot, 0], [b, slot, -d]); q.quad('#cfcbc1', [a, slot, -d], [b, slot, -d], [b, slot, 0], [a, slot, 0]); q.quad('#a7a39a', [a, 0.24, 0], [b, 0.24, 0], [b, 0.24, -d], [a, 0.24, -d]);
    black(q, 9.2, b - 0.2, [7.6, 8.7, 9.9], 4, -d + 0.05); black(q, 10.6, 13.0, [0.3, 2.5, 3.6], 2, -d + 0.05); q.lathe(C.stone, [[0.33, 1.5], [0.33, slot]], a + 1.2, -0.7, 16); q.lathe(C.black, [[0.34, 0.2], [0.34, 1.5]], a + 1.2, -0.7, 16);
    for (let i = 0; i < 7; i++) q.box('#b0aca2', 8.6 - i * 0.02, 10.2, 0.2, 0.36 + i * 0.16, -d + 0.1, -1.5 - i * 0.3, true); q.railing(C.rail, 8.5, b, 0.24, 1.05, -0.35, 0.14, 0.025);
    plates(q, b, 19.2, 0.2, slot + 0.08); black(q, 19.2, l - 0.5, [4.1, 5.6, 7.2, 8.8, slot], 4, -0.25); q.box(C.black, 19.2, l - 0.4, 3.85, 4.12, -0.4, 0.0); q.flat('#8d8a83', 19.2, l, 0, 3.86, -0.02);
    for (let i = 0; i < 4; i++) { const x = 19.6 + i * 3.1; q.box('#3b3f41', x, x + 2.7, 0.35, 2.35, -0.02, 0.0); q.detail(0.05, () => { for (let y = 0.4; y < 2.3; y += 0.13) q.box('#54595b', x + 0.04, x + 2.66, y, y + 0.05, 0, 0.04); }); q.pane({ x: x + 1.35, w: 2.6, lo: 2.5, hi: 3.75 }, 0.0, C.black, 1, 0, 0.06); }
    q.box(C.stone, l - 0.5, l, 0, slot, -0.4, 0);
  });
  // terrace, set-back top floor with its white slab, roof of gravel
  p.volume([NW, W, S, E, ...[...INNER].reverse()], TERRACE - 0.3, TERRACE + 0.02, 'slab#b5afa2', null);
  for (let i = 0; i < 3; i++) p.on(INNER[i], INNER[i + 1], (q, l) => { const n = Math.round(l / 2.9); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * l) / n; if (k % 4 === 3) { q.box(C.white, x - l / n / 2, x + l / n / 2, TERRACE, 29.3, -0.2, 0); continue; } q.pane({ x, w: l / n - 0.1, lo: TERRACE + 0.06, hi: 28.75 }, -0.05, '#c9cecd', 2, 0, 0.07); if (k % 3 === 1) { q.quad('#cdb894', [x - 1.3, 28.35, 1.5], [x + 1.3, 28.35, 1.5], [x + 1.3, 28.72, 0.05], [x - 1.3, 28.72, 0.05]); q.quad('#a9977a', [x - 1.3, 28.71, 0.05], [x + 1.3, 28.71, 0.05], [x + 1.3, 28.34, 1.5], [x - 1.3, 28.34, 1.5]); } } q.box(C.white, 0, l, 28.72, 29.32, -0.25, 0.02); });
  for (const [a, b, s] of [[W, S, [10, 26.3, 39.2]], [S, E, [11, 21]]] as Array<[Pt2, Pt2, number[]]>) p.on(a, b, (q) => { for (const x of s) { q.quad(C.glass, [x, TERRACE, -0.1], [x, TERRACE, -2.8], [x, TERRACE + 1.9, -2.8], [x, TERRACE + 1.9, -0.6]); q.quad(C.glass, [x + 0.02, TERRACE, -2.8], [x + 0.02, TERRACE, -0.1], [x + 0.02, TERRACE + 1.9, -0.6], [x + 0.02, TERRACE + 1.9, -2.8]); } });
  p.run(INNER, [[-0.2, 29.3], [0.62, 29.36], [0.66, 29.5], [0.66, 29.72], [-1.5, 29.82]], C.white);
  p.volume([[-291.32, 546.81], ...INNER.slice(1), [-235.54, 563.63]].slice(0, 5) as Pt2[], 29.4, 29.8, 'slab#b8ab95', C.white, [COURT]);
  // court: window bands down to its glass roof
  COURT.forEach((a, i) => { const b = COURT[(i + 1) % 4]; p.on(b, a, (q, l) => {
    // both windings: the side that looks into the court carries the windows
    q.flat(C.white, 0, l, 11.3, 29.6, 0); }); p.on(a, b, (q, l) => { const n = Math.round(l / 1.75); const w = l / n; for (let f = 0; f < 6; f++) { const y = 11.4 + f * 3.05; q.flat(C.panel, 0, l, y, y + 1.2, 0); q.flat(C.white, 0, l, y + 2.75, y + 3.05, 0); for (let k = 0; k < n; k++) q.pane({ x: (k + 0.5) * w, w: w - 0.05, lo: y + 1.2, hi: y + 2.75 }, -0.08, C.strip, 1, 0, 0.06); q.box(C.rail, 0, l, y + 1.18, y + 1.24, 0, 0.1); } q.flat(C.white, 0, l, 29.7, 29.8, 0); q.box(C.white, 0, l, 29.5, 30.0, -0.3, 0.12, true); }); });
  p.volume(COURT, 11.0, 11.35, 'slab#a59b88', null);
  p.on(COURT[0], COURT[1], (q, l) => { for (let k = 0; k < 6; k++) { const z = 4.4 + k * 1.7; q.box('#c9ccca', 2.0, l - 2.6, 11.35, 11.6, z, z + 1.5, true); for (let i = 0; i < 12; i++) { const [a, b] = [2.1 + i * ((l - 4.8) / 12), 2.0 + (i + 1) * ((l - 4.8) / 12)]; q.quad('glass#4f6b78', [a, 11.62, z + 1.45], [b, 11.62, z + 1.45], [b, 12.2, z + 0.05], [a, 12.2, z + 0.05]); } q.quad('#b9bdbb', [2.1, 12.2, z + 0.04], [l - 2.8, 12.2, z + 0.04], [l - 2.8, 11.5, z + 0.04], [2.1, 11.5, z + 0.04]); q.quad('#b9bdbb', [l - 2.8, 11.5, z + 0.03], [l - 2.8, 12.2, z + 0.03], [2.1, 12.2, z + 0.03], [2.1, 11.5, z + 0.03]); } });
  // huts, plant and the higher strip along the neighbour
  hut(p, [[-291.73, 565.32], [-293.82, 571.38], [-289.54, 572.86], [-287.44, 566.8]], 29.7, 32.7); hut(p, [[-251.81, 566.52], [-245.43, 568.6], [-244.64, 566.16], [-251.02, 564.08]], 29.7, 31.65); hut(p, [[-252.72, 561.92], [-248.67, 563.25], [-247.48, 559.61], [-251.52, 558.26]], 29.7, 32.89);
  hut(p, [[-287.78, 547.99], [-288.84, 551.15], [-282.14, 553.39], [-280.52, 548.51], [-287.2, 546.26]], 29.7, 31.65); p.volume([[-281.65, 551.9], [-256.52, 560.47], [-255.34, 556.97], [-280.52, 548.51]], 29.7, 30.75, 'slab#b8ab95', C.white); p.volume([[-257.01, 561.91], [-256.52, 560.47], [-281.65, 551.9], [-282.14, 553.39]], 29.7, 30.55, C.white, C.white);
  const [a, b]: Pt2[] = [[-280.9, 550.2], [-256.0, 558.7]]; const ry = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); for (const s of [3.4, 9.6, 15.8, 21.6]) { const [x, z] = along(a, b, s); p.plant(x, z, 30.75, 3.6, 1.6, ry, 4, 2, 1.1); }
  for (let k = 0; k < 3; k++) { const [x, z] = along(S, E, 8.6 + k * 5.4, -8.6); p.plant(x, z, 29.8, 4.9, 2.1, Math.atan2(29.19, 20.93), 4, 2, 1.3); }
  for (const [x, z] of [[-292.6, 556], [-295.2, 566], [-288, 576.6], [-274, 580], [-265, 583.4]]) p.box(C.rail, x - 0.35, x + 0.35, 29.8, 30.25, z - 0.35, z + 0.35, true);
  p.on(E, INNER[3], (q, l) => q.wall(C.white, 0, l, 0, TERRACE + 0.05, [], 0, 0)); p.on(INNER[0], NW, (q, l) => q.wall(C.white, 0, l, 0, TERRACE + 0.05, [], 0, 0)); p.on(INNER[3], INNER[0], (q, l) => q.wall('#cfccc4', 0, l, 0, 29.6, [], 0, 0));
  p.volume([NW, W, S, E], 22.6, FLOORS[3] + 3.04, 'slab#b5afa2', null); p.on(NW, W, (q, l) => glassRail(q, l - 0.05, l, TERRACE, -0.12));
  return done('akademiehof', p, data, 'context-37', 1);
};
