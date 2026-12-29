import type { Pt2 } from '../../../types';
import { type Part, type V3 } from '../../heroes/iconicKit';
import { hash, stamp } from '../palais-ephrussi/kit';
import { DARK, DECK, rows, skin, TERRACE, tube } from './skin';

/** Plant floor of the Juridicum and what rides over it. Own frame as in juridicum.ts: x along the house, z across, both from its middle. */

const [PANEL, PIPE, GRAVEL]: string[] = ['#4b586c', '#dcdedb', '#8e8a82'];
/** half length and half width of the plant floor */
export const [PU, PV] = [33.35, 9.8];

/** clad end of the plant floor: metal sheets in a grid, and the hood that leans out in its middle */
function end(p: Part, l: number): void {
  const [y0, y1] = [TERRACE, DECK + 0.1];
  const [nx, ny] = [16, 5];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const [a, b, c, d] = [(i * l) / nx, ((i + 1) * l) / nx, y0 + (j * (y1 - y0)) / ny, y0 + ((j + 1) * (y1 - y0)) / ny];
    p.flat(DARK, a, b, c, d, 0);
    p.box(PANEL, a + 0.012, b - 0.012, c + 0.012, d - 0.012, 0, 0.03, false, 0.92 + 0.14 * hash(i + l, j));
  }
  // hood: slopes down, turns under in a round nose and runs back to the wall
  const c = l / 2 + 0.1;
  const nose = (r: number): Pt2[] => Array.from({ length: 11 }, (_, i): Pt2 => { const a = 0.94 - (i / 10) * (0.94 + 1.9); return [2.4 + Math.cos(a) * r, TERRACE + 5.6 + Math.sin(a) * r]; });
  const line: Pt2[] = [[0, DECK + 0.1], ...nose(0.72), [0, TERRACE + 3.7]];
  const h = 4.8;
  p.curve(() => { for (let i = 0; i + 1 < line.length; i++) { const [[z0, a], [z1, b]] = [line[i], line[i + 1]]; p.quad('metal#4a5a74', [c + h, a, z0], [c - h, a, z0], [c - h, b, z1], [c + h, b, z1]); } });
  for (const s of [-1, 1]) for (let i = 1; i + 1 < line.length; i++) { const [a, b, d] = [line[0], line[i], line[i + 1]].map(([z, y]): V3 => [c + s * h, y, z]); if (s < 0) p.tri(PANEL, a, b, d); else p.tri(PANEL, a, d, b); }
  // standing seams of the sheets
  for (let i = 0; i <= 8; i++) { const x = c - h + (i * 2 * h) / 8; for (let k = 0; k + 1 < line.length; k++) p.limb('metal#56667f', [x, line[k][1], line[k][0]], [x, line[k + 1][1], line[k + 1][0]], 0.02, 0.02, 4); }
  p.box(DARK, c - h + 0.2, c + h - 0.2, TERRACE + 0.6, TERRACE + 3.6, 0.01, 0.06);
  for (let i = 0; i < 9; i++) p.box('#39424f', c - h + 0.3, c + h - 0.3, TERRACE + 0.8 + i * 0.3, TERRACE + 0.88 + i * 0.3, 0.05, 0.14);
}

export function top(p: Part): void {
  const wide = 2 * PU;
  // glazed long sides, with the panes of the offices below
  const list = rows(TERRACE + 0.05, DECK - 0.35);
  for (const [a, b] of [[[-PU, PV], [PU, PV]], [[PU, -PV], [-PU, -PV]]] as Pt2[][]) p.on(a, b, (q) => {
    for (let i = 0; i < 10; i++) stamp(q, `plant${i % 3}`, 0.35 + i * 6.665, 0, 0, (o) => skin(o, 6.665, 11, list, (k) => k % 4 === 1 && i % 3 === 0));
    for (const x of [0, wide - 0.35]) q.box(PANEL, x, x + 0.35, TERRACE, DECK, -0.05, 0.05);
    q.box(PANEL, 0, wide, DECK - 0.35, DECK + 0.12, -0.3, 0.08);
    // low glazed strip at the foot that lights the storey below
    const foot = 52.6;
    const [x0, x1] = [PU - foot / 2, PU + foot / 2];
    q.quad('glass#5d6f78', [x0, TERRACE + 1.0, 1.75], [x1, TERRACE + 1.0, 1.75], [x1, TERRACE + 1.65, 0.05], [x0, TERRACE + 1.65, 0.05]);
    q.box('#8c8f90', x0, x1, TERRACE, TERRACE + 1.0, 1.6, 1.75);
    for (let i = 0; i <= 88; i++) { const x = x0 + (i * foot) / 88; q.limb('metal#8b98a4', [x, TERRACE + 1.02, 1.76], [x, TERRACE + 1.68, 0.05], 0.03, 0.03, 4); }
    q.limb('metal#8b98a4', [x0, TERRACE + 1.34, 0.9], [x1, TERRACE + 1.34, 0.9], 0.03, 0.03, 4);
    for (const x of [x0, x1]) q.quad('#8c8f90', [x, TERRACE, 0], [x, TERRACE, 1.75], [x, TERRACE + 1.0, 1.75], [x, TERRACE + 1.65, 0]);
  });
  p.on([PU, PV], [PU, -PV], (q, l) => end(q, l));
  p.on([-PU, -PV], [-PU, PV], (q, l) => end(q, l));

  // deck: gravel, a raised middle, upstand all round
  const ring = (u: number, v: number): Pt2[] => [[-u, -v], [u, -v], [u, v], [-u, v]];
  p.volume(ring(PU, PV), DECK - 0.4, DECK, `rub${GRAVEL}`, null);
  for (const s of [-1, 1]) { p.box('#6b7280', -PU, PU, DECK, DECK + 0.14, s * PV - 0.14, s * PV + 0.14, true); p.box('#6b7280', s * PU - 0.14, s * PU + 0.14, DECK, DECK + 0.14, -PV, PV, true); }
  const wells: Array<[number, number, number, number]> = [[-12.4, -7.4, -2.7, -1.2], [-5.6, 5.8, -2.0, -0.7], [-5.6, -0.3, 1.35, 2.85], [0.6, 5.6, 1.35, 2.85], [-12.2, -8.3, 1.2, 3.1]];
  p.volume([[-PU + 0.3, -4.9], [PU - 0.3, -4.9], [PU - 0.3, 4.5], [-PU + 0.3, 4.5]], DECK, DECK + 0.42, `rub${GRAVEL}`, '#8b8577', wells.map(([a, b, c, d]): Pt2[] => [[a, c], [a, d], [b, d], [b, c]]));
  for (const [a, b, c, d] of wells) {
    p.box('#2a2f36', a, b, DECK + 0.02, DECK + 0.06, c, d, true);
    for (const z of [c, d]) p.box('#5a6f96', a - 0.08, b + 0.08, DECK + 0.3, DECK + 0.62, z - 0.07, z + 0.07, true);
    for (const x of [a, b]) p.box('#5a6f96', x - 0.07, x + 0.07, DECK + 0.3, DECK + 0.62, c, d, true);
  }
  // upper chords of the trusses lie across the deck in pairs
  for (let k = -5; k <= 5; k++) {
    const u = k * 6.6;
    const cut = [[-19.4, -13.7], [13.5, 19.3], [-2.9, 2.3]].some(([a, b]) => u > a - 0.3 && u < b + 0.3);
    for (const [z0, z1] of cut ? [[-PV, -4.6], [4.2, PV]] : [[-PV, PV]]) for (const e of [-0.2, 0.2]) p.box('#a3a196', u + e - 0.09, u + e + 0.09, DECK, DECK + 0.78, z0, z1, true);
    for (const v of [-9, -7.4, -5.8, 5.4, 7, 8.6]) p.box('#8d8b82', u - 0.3, u + 0.3, DECK + 0.3, DECK + 0.5, v - 0.08, v + 0.08, true);
  }
  // heads of the lifts and stairs
  for (const [a, b, c, d, h, m] of [[-19.27, -13.9, -3.98, 3.66, 3.15, '#a9b2bd'], [13.7, 19.17, -4.52, 3.28, 3.15, '#a9b2bd'], [-2.78, 2.12, -4.2, -0.2, 3.12, '#c3bda9'], [1.3, 2.6, 1.0, 2.2, 4.4, '#9ea3a4']] as Array<[number, number, number, number, number, string]>) {
    p.box('#c2bdae', a, b, DECK, DECK + h, c, d, true);
    p.box(m, a - 0.12, b + 0.12, DECK + h, DECK + h + 0.14, c - 0.12, d + 0.12, true);
    for (let x = a + 0.6; x < b; x += 0.62) p.box(m, x - 0.015, x + 0.015, DECK + h + 0.14, DECK + h + 0.18, c - 0.1, d + 0.1, true);
    if (b - a > 4) for (const z of [c - 0.02, d + 0.02]) { const s = z > 0 ? 1 : -1; p.box('#5e676c', a + 0.8, a + 1.8, DECK + 0.4, DECK + 2.5, Math.min(z, z + s * 0.05), Math.max(z, z + s * 0.05), true); }
  }
  for (const [x, z] of [[-17.8, -2.3], [-17.6, 1.1], [17.4, -2.6]]) p.box('#cfd3d4', x - 0.45, x + 0.45, DECK + 3.25, DECK + 3.6, z - 0.35, z + 0.35, true);
  // air ducts, pale and square, from the lift heads round to the ends
  const duct = (line: Pt2[]): void => { for (let i = 0; i + 1 < line.length; i++) { const [[x0, z0], [x1, z1]] = [line[i], line[i + 1]]; p.box(PIPE, Math.min(x0, x1) - 0.16, Math.max(x0, x1) + 0.16, DECK + 0.62, DECK + 0.98, Math.min(z0, z1) - 0.16, Math.max(z0, z1) + 0.16, true); } };
  for (const s of [-1, 1]) { const e = s < 0 ? 0 : -0.55; const w = s < 0 ? 19.3 : 19.2; duct([[s * w, -0.75 + e], [s * 25.4, -0.75 + e], [s * 25.4, -6.7]]); duct([[s * w, 0.2 + e], [s * 25.4, 0.2 + e], [s * 25.4, 5.2]]); p.box(PIPE, s * 25.4 - 0.4, s * 25.4 + 0.4, DECK + 0.3, DECK + 1.3, -7.1, -6.4, true); p.box(PIPE, s * 25.4 - 0.4, s * 25.4 + 0.4, DECK, DECK + 1.2, 5.0, 5.7, true); }
  // roof lights
  for (const [x, z, w, d, m] of [[-23.1, 2.0, 3, 2.3, '#c2b9a3'], [22.9, 1.5, 3, 2.7, '#b59b60'], [-30.8, -6.0, 3.1, 2.4, '#c8b98f'], [30.7, -6.5, 3.2, 2.5, '#cfc9ba']] as Array<[number, number, number, number, string]>) {
    p.box('#c9c4b6', x - w / 2, x + w / 2, DECK, DECK + 0.85, z - d / 2, z + d / 2, true);
    p.box(`glass${m}`, x - w / 2 + 0.2, x + w / 2 - 0.2, DECK + 0.85, DECK + 0.89, z - d / 2 + 0.2, z + d / 2 - 0.2, true);
    for (let i = 1; i < 4; i++) p.box('#b9b5aa', x - w / 2 + (i * w) / 4 - 0.03, x - w / 2 + (i * w) / 4 + 0.03, DECK + 0.85, DECK + 0.93, z - d / 2, z + d / 2, true);
  }
  // cooling plant, hatches and small vents
  p.plant(-10.0, 0.05, DECK + 0.42, 3.0, 1.1, 0, 3, 1, 1.5);
  p.plant(10.2, 1.4, DECK + 0.42, 3.2, 3.2, 0, 2, 2, 1.7);
  p.plant(9.0, -3.6, DECK + 0.42, 1.8, 1.6, 0, 1, 1, 1.8);
  p.box('#8f9697', -14.0 + 3.6, -6.8, DECK + 0.6, DECK + 1.1, -4.3, -3.8, true);
  tube(p, 'metal#7e95a8', [[-4, DECK + 0.5, -2.9], [-4, DECK + 1.0, -5.9], [8.9, DECK + 1.0, -5.9], [8.9, DECK + 0.5, -4.6]], 0.13);
  for (const [x, z, h] of [[-32, -8.7, 1], [-31.6, -1.8, 1.4], [-31.9, 2.6, 0.8], [-30.6, 7.4, 0.9], [-28.1, 8.1, 0.5], [-1.4, -9.4, 0.6], [-1.6, 8.3, 0.6], [20.7, -9.9 + 0.7, 1.2], [21.4, -9.2, 1.0], [23.0, 7.6, 1.5], [22.2, 8.2, 1.2], [23.6, 8.1, 1.2], [28.2, 7.3, 0.5], [30.4, 7.0, 0.9], [31.2, 4.2, 0.9], [31.5, -9.0, 1.2], [29.9, -9.4, 0.8]]) {
    if (hash(x, z) < 0.5) { p.box('#c9cac6', x - 0.35, x + 0.35, DECK, DECK + h, z - 0.35, z + 0.35, true); p.box('#7f8586', x - 0.42, x + 0.42, DECK + h, DECK + h + 0.08, z - 0.42, z + 0.42, true); }
    else { p.lathe('#c4c6c4', [[0.24, DECK], [0.24, DECK + h * 0.8], [0.4, DECK + h * 0.8], [0.4, DECK + h], [0.1, DECK + h + 0.14], [0, DECK + h + 0.14]], x, z, 14); }
  }
  // railing round the plant, aerials
  for (const s of [-1, 1]) p.railing('metal#8f9698', -PU + 0.4, PU - 0.4, DECK + 0.14, 0.95, s * (PV - 0.25), 1.65, 0.03);
  for (const [x, z, h] of [[33.0, 8.9, 4.2], [-32.9, -9.2, 3.2]]) { p.limb('metal#9aa0a2', [x, DECK, z], [x, DECK + h, z], 0.05, 0.03, 8); for (const a of [0, 2.1, 4.2]) p.box('#d5d7d5', x + Math.cos(a) * 0.22 - 0.08, x + Math.cos(a) * 0.22 + 0.08, DECK + h - 1.7, DECK + h - 0.1, z + Math.sin(a) * 0.22 - 0.06, z + Math.sin(a) * 0.22 + 0.06, true); }
}
