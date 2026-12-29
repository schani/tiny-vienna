import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Win } from '../heroes/iconicKit';
import { spot } from './arkaden/kit';
import { curtain, FOOT, TOP, X0, X1 } from './cobdengasse/curtain';
import { EAVES, gable, PLASTER, sign } from './cobdengasse/gable';
import { RING } from './cobdengasse/survey';
import { reveal } from './einzelhaus/kit';
import { clearStamps } from './palais-ephrussi/kit';

/**
 * Transformer station of the Vienna power company, Cobdengasse 4. Plan from Vienna's survey; heights of walls, frame, terrace and
 * roof ridges from its laser scan. The fronts to Cobdengasse and Liebenberggasse are measured in two photographs ("Cobdengasse 05"
 * and "06") whose cameras were fitted to the survey; the front to Stubenbastei follows "Wien 01 Stubenbastei a" and the scan.
 */
const [C, E, F, G] = RING;
const L = Math.hypot(E[0] - C[0], E[1] - C[1]);
const W = Math.hypot(G[0] - C[0], G[1] - C[1]);
const [METAL, SHADE] = ['seam#9ba1a0', '#8f8a88'];
/** terrace behind the open frame: floor, back wall */
const [FLOOR, BACK] = [20.82, -6.6];

/** concrete frame of six openings along the edge of the terrace */
function frame(p: Part): void {
  const post = 0.58;
  const step = (X1 - X0 - 5 * post) / 6;
  p.box(PLASTER, X0, X1, 24.58, EAVES - 0.04, -0.92, 0, true);
  p.quad(PLASTER, [X0, 24.58, -0.92], [X1, 24.58, -0.92], [X1, 24.58, 0], [X0, 24.58, 0], 0.7);
  for (let i = 1; i < 6; i++) { const x = X0 + i * step + (i - 1) * post; p.box(PLASTER, x, x + post, FLOOR, 24.58, -0.92, 0, true); }
  p.box('#55595b', X0, X1, EAVES - 0.05, EAVES + 0.08, -0.97, 0.05, true);
}

/** terrace and the walls around it, seen through the frame */
function terrace(p: Part): void {
  p.quad('#a7a49e', [X0, FLOOR, 0], [X1, FLOOR, 0], [X1, FLOOR, BACK], [X0, FLOOR, BACK]);
  // back of the metal front serves as parapet
  p.box('#b9bdb9', X0, X1, FLOOR, TOP, -0.06, 0.02, true);
  const doors: Win[] = [13, 24, 35].map((x) => ({ x, w: 1.9, lo: FLOOR + 0.1, hi: 23.1 }));
  p.wall(PLASTER, X0, X1, FLOOR, EAVES + 0.04, doors, BACK, 0.25);
  for (const d of doors) p.pane(d, BACK - 0.2, '#6d7475', 2, 1, 0.07);
  // cheeks: the far one has a clad upper part over a glazed recess
  p.quad(PLASTER, [X0, FLOOR, 0], [X0, FLOOR, BACK], [X0, EAVES + 0.04, BACK], [X0, EAVES + 0.04, 0]);
  const q = new Part();
  const w: Win = { x: 4.2, w: 3.6, lo: FLOOR + 0.12, hi: 23.2 };
  q.wall(PLASTER, 0, -BACK, FLOOR, 23.5, [w], 0, 0.3); q.pane(w, -0.25, '#5e6567', 3, 1, 0.07);
  q.flat('#e2e2dd', 0, -BACK, 23.5, EAVES + 0.04, 0); q.box('#cfc6b4', 1.6, -BACK, 23.24, 23.5, 0, 0.6);
  for (let x = 0.6; x < -BACK; x += 0.6) q.box('#c9cbc7', x - 0.012, x + 0.012, 23.5, EAVES, 0, 0.03);
  p.add(q, X1, 0, BACK, -Math.PI / 2);
}

/** blind base under the metal front with its row of small openings */
function base(p: Part): void {
  const wins = Array.from({ length: 20 }, (_, i): Win => ({ x: X0 + 0.62 + 1.62 * i, w: 1.08, lo: 3.3, hi: FOOT + 0.02 }));
  p.wall(PLASTER, X0, X1, -0.4, FOOT + 0.05, wins, 0, 0.4);
  for (const w of wins) { p.flat('#23272a', w.x - 0.54, w.x + 0.54, w.lo, w.hi, -0.4); for (let i = 1; i < 6; i++) p.box('#3b4144', w.x - 0.54, w.x + 0.54, w.lo + 0.16 * i - 0.05, w.lo + 0.16 * i - 0.03, -0.4, -0.33); p.box('#5a5b5b', w.x - 0.57, w.x + 0.57, w.lo - 0.03, w.lo + 0.015, -0.4, 0.04); }
}

/** white end by the corner, with steel door and signs */
function corner(p: Part): void {
  const door: Win = { x: 3.98, w: 2.3, lo: 0.36, hi: 3.06 };
  p.wall(PLASTER, 0, X0, -0.4, 5, [door], 0, 0); p.flat(PLASTER, 0, X0, 5, EAVES, 0);
  reveal(p, PLASTER, door, 0, 0.85);
  p.flat('#6f7577', door.x - 1.15, door.x + 1.15, door.lo, door.hi, -0.85);
  for (let i = 0; i < 16; i++) p.box('#8a9092', door.x - 1.13 + i * 0.142, door.x - 1.13 + i * 0.142 + 0.115, door.lo + 0.02, door.hi - 0.05, -0.85, -0.82);
  p.box('#2a2d2f', door.x + 0.1, door.x + 0.15, 1.42, 1.56, -0.82, -0.77);
  p.box('#8d8a85', door.x - 1.18, door.x + 1.18, 0.1, door.lo, -0.85, 0.08);
  sign(p, 0.78, 3.5, '1. COBDENGASSE');
  const [x, y] = [6.36, 3.36];
  p.box('#c04a20', x - 0.72, x + 0.72, y - 0.37, y + 0.37, 0, 0.03);
  p.text('#f4efe8', 'WIEN ENERGIE', x, y + 0.14, 0.13, 0.03, 0.006); p.text('#f4efe8', 'WIENSTROM', x, y + 0.02, 0.066, 0.03, 0.006);
  for (const s of [-1, 1]) p.box('#f4efe8', x + s * 0.5 - 0.11, x + s * 0.5 + 0.11, y + 0.048, y + 0.056, 0.03, 0.035);
  p.box('#f4efe8', x - 0.7, x + 0.7, y - 0.05, y - 0.042, 0.03, 0.035);
  p.text('#f4efe8', 'UMSPANNWERK', x, y - 0.17, 0.066, 0.03, 0.006); p.text('#f4efe8', 'ZEDLITZHALLE', x, y - 0.28, 0.066, 0.03, 0.006);
}

/** white end by the neighbour: long window, set back ground floor with a gate */
function far(p: Part): void {
  const win: Win = { x: 44.1, w: 4.7, lo: 5.95, hi: 7.4 };
  p.wall(PLASTER, X1, L, 4.42, EAVES, [win], 0, 0.55);
  p.pane(win, -0.5, '#575d5f', 4, 1, 0.06); p.box('#4c4f50', win.x - 2.4, win.x + 2.4, win.lo - 0.09, win.lo, -0.5, 0.06);
  p.quad(PLASTER, [X1, 4.42, -0.16], [L, 4.42, -0.16], [L, 4.42, 0], [X1, 4.42, 0], 0.6);
  p.quad(PLASTER, [X1, -0.4, 0], [X1, -0.4, -0.16], [X1, 4.42, -0.16], [X1, 4.42, 0]);
  const small: Win = { x: 41.9, w: 1.0, lo: 1.85, hi: 3.25 };
  const gate: Win = { x: 45.0, w: 2.6, lo: 0.1, hi: 3.05 };
  p.wall(SHADE, X1, L, -0.4, 4.42, [small, gate], -0.16, 0.3);
  p.pane(small, -0.4, '#d9dad5', 1, 1, 0.08);
  p.flat('#3c4143', gate.x - 1.3, gate.x + 1.3, gate.lo, gate.hi, -0.46);
  for (let i = 0; i < 18; i++) p.box('#4d5355', gate.x - 1.28 + i * 0.143, gate.x - 1.28 + i * 0.143 + 0.11, gate.lo, gate.hi - 0.04, -0.46, -0.43);
  p.box('#2b2f31', 44.4, 45.5, 3.45, 4.02, -0.16, -0.14); for (let i = 0; i < 6; i++) p.box('#6c7274', 44.38, 45.52, 3.48 + i * 0.09, 3.5 + i * 0.09, -0.14, -0.11);
}

/** sheet metal hips that rise behind the edge of the roof; `s` runs along Cobdengasse, `d` into the house */
function roof(p: Part): void {
  const [Y, T] = [EAVES + 0.04, 27.78];
  const at = (s: number, d: number): Pt2 => spot(C, E, s, d);
  p.volume([at(0, 0), at(X0, 0), at(X0, BACK), at(X1, BACK), at(X1, 0), at(L, 0), at(L, -W), at(0, -W)], Y - 0.6, Y, '#a5a6a3', null);
  const face = (m: string, ...q: Array<[number, number, number]>): void => { const v = q.map(([s, d, y]): [number, number, number] => { const [x, z] = at(s, d); return [x, y, z]; }); for (let i = 1; i + 1 < v.length; i++) p.tri(m, v[0], v[i], v[i + 1]); };
  const M = METAL;
  // over the two ends
  face(M, [0, 0, Y], [X0, 0, Y], [6, -1.6, T], [1.75, -1.6, T]); face(M, [X0, 0, Y], [X0, -7.6, Y], [6, -6, T], [6, -1.6, T]); face(M, [X0, -7.6, Y], [0, -7.6, Y], [1.75, -6, T], [6, -6, T]); face(M, [0, -7.6, Y], [0, 0, Y], [1.75, -1.6, T], [1.75, -6, T]); face(M, [1.75, -1.6, T], [6, -1.6, T], [6, -6, T], [1.75, -6, T]);
  face(M, [X1, 0, Y], [L, 0, Y], [L, -1.6, T], [42, -1.6, T]); face(M, [L, -7.6, Y], [X1, -7.6, Y], [42, -6, T], [L, -6, T]); face(M, [X1, -7.6, Y], [X1, 0, Y], [42, -1.6, T], [42, -6, T]); face(M, [42, -1.6, T], [L, -1.6, T], [L, -6, T], [42, -6, T]);
  // ridge along Liebenberggasse, the back and the neighbour
  const [r, i] = [1.75, 3.1];
  face(M, [0, -W, Y], [0, -6, Y], [r, -6, T], [r, r - W, T]); face(M, [i, -6, Y], [i, i - W, Y], [r, r - W, T], [r, -6, T]);
  face(M, [L, -W, Y], [0, -W, Y], [r, r - W, T], [L, r - W, T]); face(M, [i, i - W, Y], [L, i - W, Y], [L, r - W, T], [r, r - W, T]);
  face(M, [L - 1.1, r - W, Y], [L - 1.1, -6, Y], [L, -6, T], [L, r - W, T]);
  // the neighbour's side
  p.on(E, F, (q, l) => q.flat(PLASTER, 0, l, -0.4, Y, 0));
  face(PLASTER, [L, 0, Y], [L, -W, Y], [L, r - W, T], [L, -1.6, T]);
}

/** front to Stubenbastei: the same metal front one bay longer, over a base without openings */
function rear(p: Part, l: number): void {
  const [x0, x1] = [5.4, 5.4 + (8 * (X1 - X0)) / 7];
  const win: Win = { x: 3.1, w: 3.7, lo: 5.9, hi: 7.4 };
  p.flat(PLASTER, 0, l, -0.4, FOOT + 0.05, 0); p.flat(PLASTER, x0, x1, TOP - 0.05, EAVES, 0); p.flat(PLASTER, x1, l, FOOT + 0.05, EAVES, 0);
  p.wall(PLASTER, 0, x0, FOOT + 0.05, EAVES, [win], 0, 0.45);
  p.pane(win, -0.4, '#575d5f', 3, 1, 0.06); p.box('#4c4f50', win.x - 1.9, win.x + 1.9, win.lo - 0.09, win.lo, -0.4, 0.06);
  curtain(p, x0, 8);
  p.box('#55595b', 0, l, EAVES - 0.02, EAVES + 0.08, -0.4, 0.05, true);
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'cobdengasse';
  const p = new Part();
  p.on(C, E, (q) => { corner(q); base(q); curtain(q, X0, 7); far(q); frame(q); terrace(q); for (const [a, b] of [[0, X0], [X1, L]]) q.box('#55595b', a, b, EAVES - 0.02, EAVES + 0.08, -0.4, 0.05, true); });
  p.on(G, C, gable);
  p.on(F, G, rear);
  roof(p);
  group.add(...meshes(p, data, 'context-2539'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
