import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { smooth, strip } from '../heroes/palaceKit';
import { shape } from '../heroes/ringOrnament';
import info from './kornhaeuselturm.json';
import { backs } from '../heroes/backs';
import { buttress, column, hash, NEW, patch, ribs, stub, WALL } from './kornhaeuselturm/walls';

/**
 * Kornhäuselturm (Josef Kornhäusel, 1825-27). Outline and heights from the city's survey and laser model, roof terraces from the aerial photograph;
 * the two bare fronts after photographs of 2010 to 2020 named in reference/landmarks/kornhaeuselturm/meta.json.
 */
const LOW = -1.6;
/** heights of the two roofs, and of the neighbours leaning against the tower */
const [TOP, HIGH, SIDE, EAST] = [35.55, 37.07, 27.2, 25.4];
const RED: Mat = '#8c2f2a';
const TIN: Mat = '#8e9190';
const S: Pt2 = [317.0, -595.1];
const E: Pt2 = [321.9, -599.2];
const M: Pt2 = [316.5, -601.0];
const J: Pt2 = [312.7, -600.4];
const W: Pt2 = [310.9, -602.6];
const NW: Pt2 = [312.3, -606.8];
const N: Pt2 = [312.8, -607.1];
const NE: Pt2 = [317.6, -605.5];
const EE: Pt2 = [317.8, -605.0];

/** front to the lawn in the south-west: windows of the studio, four ovals of the stairs */
function southWest(p: Part, l: number) {
  const j = Math.hypot(J[0] - W[0], J[1] - W[1]);
  column(p, 0, j, LOW, HIGH, [
    { x: 1.25, y: 29.1, w: 1.05, h: 1.75 }, { x: 2.3, y: 20.9, w: 0.3, h: 0.55, kind: 'a' },
    ...[17.2, 13.7, 10.2].map((y) => ({ x: 2.15, y, w: 0.72, h: 0.98, kind: 'o' as const })), { x: 2.15, y: 6.6, w: 0.86, h: 1.2, kind: 'o' },
  ]);
  column(p, j, l, LOW, TOP, [
    { x: 5.7, y: 31.1, w: 1.1, h: 1.9 }, { x: 5.7, y: 27.7, w: 1.1, h: 1.9 }, { x: 5.65, y: 25.2, w: 0.7, h: 0.8 }, { x: 5.2, y: 22.35, w: 0.72, h: 0.7 },
    { x: 5.2, y: 20.35, w: 0.6, h: 0.55 }, { x: 7.4, y: 16.4, w: 0.85, h: 1.6 },
  ]);
  // patches of newer plaster, more of them lower down
  for (const [x, y, a, b] of [[0.7, 35.6, 0.8, 1.3], [2.1, 35.9, 0.7, 0.8], [5.6, 23.9, 0.5, 0.3], [7.3, 24.4, 0.6, 0.95], [3.6, 19.4, 0.5, 0.35], [6.7, 19.2, 1.4, 0.6], [6.2, 18.3, 0.9, 0.5], [8.7, 18.9, 0.9, 1.1], [6.4, 15.3, 0.8, 0.6], [8.2, 14.6, 1.0, 0.8], [1.2, 15.4, 0.8, 1.0], [0.8, 12.4, 0.6, 1.4], [1.5, 8.5, 0.9, 0.7], [4.9, 11.6, 0.8, 0.6], [5.6, 13.0, 0.5, 0.4], [6.6, 9.4, 0.7, 0.5], [9.1, 9.8, 0.4, 0.9], [2.6, 4.4, 1.2, 0.7], [4.6, 7.6, 0.4, 0.5]] as number[][]) patch(p, NEW, x, y, a, b, x * 7 + y);
  for (let i = 0; i < 16; i++) patch(p, '#ab9f85', 0.6 + hash(i, 1) * 8.4, 2 + hash(i, 2) * 31, 0.4 + hash(i, 3) * 0.6, 0.12 + hash(i, 4) * 0.2, i + 50, 0.004);
  // row of cut-off beams, a pipe across, lightning conductor at the corner
  for (let i = 0; i < 7; i++) stub(p, 0.35 + i * 0.44, 8.05 + i * 0.045, 0.13);
  p.limb('#6b665b', [0.9, 14.55, 0.06], [3.7, 14.95, 0.06], 0.035, 0.035, 6);
  p.limb('#5f5c54', [l - 0.12, 0, 0.05], [l - 0.12, TOP, 0.05], 0.014, 0.014, 5);
  for (let y = 1; y < TOP; y += 1.6) p.box('#5f5c54', l - 0.15, l - 0.09, y, y + 0.05, 0, 0.07, true);
  // tablet with a flag over it
  p.box('#cfcabd', 5.0, 5.9, 5.0, 5.75, 0, 0.05);
  p.box('#8a857a', 5.06, 5.84, 5.06, 5.69, 0.05, 0.056);
  const pole: V3 = [4.75, 6.2, 0.02];
  p.limb('#d9d6cc', pole, [4.95, 6.75, 1.0], 0.022, 0.018, 7);
  const cloth = (u: number, v: number): V3 => [4.78 + u * 0.16 + 0.1 * Math.sin(v * 6 + u * 4) * (0.3 + v), 6.3 + u * 0.42 - v * 1.5 + 0.25 * u * v, 0.12 + u * 0.78 - v * 0.42 * u + 0.06 * Math.sin(u * 17)];
  for (const f of [0, 1]) p.curve(() => {
    for (let i = 0; i < 12; i++) for (let k = 0; k < 9; k++) {
      const q = [cloth(i / 12, k / 9), cloth((i + 1) / 12, k / 9), cloth((i + 1) / 12, (k + 1) / 9), cloth(i / 12, (k + 1) / 9)];
      const m: Mat = k < 3 || k > 5 ? 'clean#c22a30' : 'clean#efece6';
      if (f) p.quad(m, q[0], q[1], q[2], q[3]);
      else p.quad(m, q[3], q[2], q[1], q[0]);
    }
  });
}
/** blind front to the Fleischmarkt: slits, brick buttress, timber props, and the neighbour's wall coming down to it in a curve */
function southEast(p: Part, l: number) {
  const x = 2.65;
  column(p, 0, l, LOW, TOP, [[32.6, 1.0], [29.6, 0.36], [26.7, 0.8], [23.95, 0.85]].map(([y, h]) => ({ x, y, w: 0.17, h, kind: 's' as const })));
  p.box('#2f2c28', 2.2, 2.46, 22.5, 23.1, 0, 0.004);
  p.box('#a89c82', 2.16, 2.5, 22.42, 22.5, 0, 0.05);
  for (const [u, y, a, b] of [[4.5, 21.6, 0.3, 0.5], [5.2, 21.2, 0.25, 0.4], [5.9, 17.8, 0.5, 0.8], [0.6, 15.8, 0.7, 0.4], [1.2, 11.6, 0.6, 0.5], [3.6, 24.2, 0.7, 0.35], [3.2, 7.7, 0.5, 0.35]] as number[][]) patch(p, NEW, u, y, a, b, u * 9 + y);
  for (let i = 0; i < 14; i++) patch(p, '#b0a58b', 0.4 + hash(i, 5) * 5.6, 7 + hash(i, 6) * 27, 0.5 + hash(i, 7) * 0.7, 0.1 + hash(i, 8) * 0.15, i + 80, 0.004);
  patch(p, '#97644c', 0.35, 16.6, 0.36, 0.5, 4, 0.007);
  // props of timber left from the house that stood here
  p.box('#7a5b3c', 0.98, 1.12, 11.9, 16.2, 0.02, 0.2, true);
  for (const y of [12.6, 13.5, 14.35]) { p.limb('#5a4634', [0.0, y + 0.12, 0.1], [2.1, y - 0.06, 0.1], 0.05, 0.05, 7); p.box('#6e6455', 1.95, 2.15, y - 0.14, y + 0.02, 0, 0.16, true); }
  buttress(p, 0.72, 1.12, [[2.75, LOW], [2.6, 0], [1.75, 4.5], [0.75, 11.1]]);
}
/** what adjoins the tower: end wall of the house in the Judengasse, and the wall to the east */
function neighbours(p: Part) {
  p.on([306.3, -601.88], [309.42, -604.5], (q, l) => {
    q.wall(WALL, 0, l, LOW, 20.4, [], 0.05);
    q.tri(WALL, [0, 20.4, 0.05], [l, 20.4, 0.05], [l, 25.3, 0.05]);
    for (const [x, y] of [[0.55, 14.6], [1.3, 14.9], [2.1, 15], [2.9, 14.4], [0.95, 14.0], [1.75, 13.9], [2.5, 14.0], [2.7, 11.2], [0.5, 10.2], [0.75, 9.5], [1.75, 9.7], [0.6, 7.9], [1.0, 7.6], [1.6, 7.55]]) { const r = new Part(); stub(r, 0, 0); q.add(r, x, y, 0.05); }
    for (const [x, y, a, b, m] of [[2.2, 21.2, 1.0, 0.5, '#97705a'], [1.0, 19.5, 0.8, 0.5, '#a07c66'], [2.4, 18.2, 1.1, 0.4, NEW], [1.6, 12.6, 0.9, 0.6, NEW], [2.6, 8.6, 0.8, 0.9, NEW], [0.8, 5.0, 0.7, 0.9, NEW]] as Array<[number, number, number, number, Mat]>) patch(q, m, x, y, a, b, x * 5 + y, 0.057);
    // edge of the tiles
    q.limb('#7d4a38', [-0.1, 20.45, 0.02], [l, 25.36, 0.02], 0.09, 0.09, 6);
  });
  // slab between that house and the tower
  p.volume([[309.4, -604.52], [310.92, -602.58], [312.3, -606.8], [312.72, -607.7]], 20, SIDE, TIN, WALL);
  p.on([309.4, -604.5], W, (q, l) => {
    q.wall(WALL, 0, l, LOW, SIDE, [], -0.1);
    q.box(TIN, -0.05, l, SIDE, SIDE + 0.05, -0.5, -0.04, true);
    patch(q, NEW, 1.2, 25.6, 0.8, 1.2, 3, -0.094); patch(q, NEW, 1.5, 22.6, 0.6, 1.6, 8, -0.094);
    q.limb('#5a5a56', [0.2, 24.8, 0], [-0.7, 25.1, 0.7], 0.02, 0.02, 5); q.limb('#5a5a56', [0.2, 24.0, 0], [-0.7, 25.1, 0.7], 0.02, 0.02, 5);
  });
  p.on(E, [324.52, -601.38], (q, l) => {
    // its top runs down in a hollow curve
    const top = (x: number) => EAST + 3.2 * Math.pow(1 - x / l, 2.2);
    for (let i = 0; i < 16; i++) {
      const [a, b] = [(l * i) / 16, (l * (i + 1)) / 16];
      q.quad(WALL, [a, LOW, 0.03], [b, LOW, 0.03], [b, top(b), 0.03], [a, top(a), 0.03]);
      q.quad(WALL, [b, 20, -0.35], [a, 20, -0.35], [a, top(a), -0.35], [b, top(b), -0.35]);
      q.quad(TIN, [a, top(a) + 0.02, 0.08], [b, top(b) + 0.02, 0.08], [b, top(b) + 0.02, -0.4], [a, top(a) + 0.02, -0.4]);
      q.quad(TIN, [a, top(a) - 0.05, 0.08], [b, top(b) - 0.05, 0.08], [b, top(b) + 0.02, 0.08], [a, top(a) + 0.02, 0.08]);
    }
    // its thin end
    q.quad(WALL, [l, LOW, 0.03], [l, LOW, -0.35], [l, top(l), -0.35], [l, top(l), 0.03]);
    q.box('#2f2c28', l - 0.75, l - 0.4, 15, 15.65, 0.03, 0.034);
    q.box('#2f2c28', l - 0.6, l - 0.42, 23.6, 24.5, 0.03, 0.034);
    patch(q, NEW, l - 0.8, 20.6, 0.6, 0.9, 6, 0.036);
  });
}
/** studio below, its roof a terrace under a frame of red iron and glass */
function roofs(p: Part) {
  // lower part: parapet with red coping, floor, glazed lantern that fills it
  const ring: Pt2[] = [J, S, E, M];
  p.volume(ring, TOP - 1.0, TOP - 0.5, '#7f7a70', null);
  const mid: Pt2 = [316.75, -598.6];
  const inner = ring.map(([x, z]): Pt2 => [x + (mid[0] - x) * 0.11, z + (mid[1] - z) * 0.11]);
  const glass = ring.map(([x, z]): Pt2 => [x + (mid[0] - x) * 0.3, z + (mid[1] - z) * 0.3]);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 4];
    const [c, d, e, f] = [inner[(i + 1) % 4], inner[i], glass[i], glass[(i + 1) % 4]];
    const v = (q: Pt2, y: number): V3 => [q[0], y, q[1]];
    p.up(RED, v(a, TOP + 0.05), v(b, TOP + 0.05), v(c, TOP + 0.05));
    p.up(RED, v(a, TOP + 0.05), v(c, TOP + 0.05), v(d, TOP + 0.05));
    p.quad(RED, v(a, TOP - 0.02), v(b, TOP - 0.02), v(b, TOP + 0.05), v(a, TOP + 0.05));
    p.quad(WALL, v(c, TOP - 0.5), v(d, TOP - 0.5), v(d, TOP + 0.05), v(c, TOP + 0.05), 0.85);
    // glass faces rising to the middle, held by ribs
    const peak: V3 = [mid[0], TOP + 0.75, mid[1]];
    p.quad(RED, v(e, TOP - 0.5), v(f, TOP - 0.5), v(f, TOP - 0.05), v(e, TOP - 0.05));
    p.tri('glass#6a6f6c', v(e, TOP - 0.05), v(f, TOP - 0.05), peak);
    p.limb(RED, v(e, TOP - 0.05), peak, 0.05, 0.05, 6);
    p.limb(RED, v(e, TOP - 0.05), v(f, TOP - 0.05), 0.05, 0.05, 6);
    for (const t of [0.25, 0.5, 0.75]) {
      const g: V3 = [e[0] + (f[0] - e[0]) * t, TOP - 0.04, e[1] + (f[1] - e[1]) * t];
      const k = 1 - Math.abs(t - 0.5) * 2 * 0.5;
      p.limb(RED, g, [g[0] + (peak[0] - g[0]) * k, g[1] + (peak[1] - g[1]) * k, g[2] + (peak[2] - g[2]) * k], 0.025, 0.025, 5);
    }
  });
  // higher part: sunk terrace behind a broad parapet, stair head, chimney
  const high: Pt2[] = [W, J, M, EE, NE, N, NW];
  const c: Pt2 = [314.4, -603.6];
  const sunk = high.map(([x, z]): Pt2 => [x + (c[0] - x) * 0.19, z + (c[1] - z) * 0.19]);
  p.volume(sunk, HIGH - 1.2, HIGH - 0.95, '#8d8b85', null);
  high.forEach((a, i) => {
    const k = (i + 1) % high.length;
    const v = (q: Pt2, y: number): V3 => [q[0], y, q[1]];
    p.up('#c9c6be', v(a, HIGH + 0.04), v(high[k], HIGH + 0.04), v(sunk[k], HIGH + 0.04));
    p.up('#c9c6be', v(a, HIGH + 0.04), v(sunk[k], HIGH + 0.04), v(sunk[i], HIGH + 0.04));
    p.quad(TIN, v(a, HIGH - 0.04), v(high[k], HIGH - 0.04), v(high[k], HIGH + 0.04), v(a, HIGH + 0.04));
    p.quad(NEW, v(sunk[k], HIGH - 1), v(sunk[i], HIGH - 1), v(sunk[i], HIGH + 0.04), v(sunk[k], HIGH + 0.04), 0.88);
  });
  const hut = new Part();
  hut.box('#b3a998', -0.75, 0.75, 0, 1.55, -0.6, 0.6, true);
  hut.box('#7a4d38', -0.85, 0.85, 1.55, 1.64, -0.7, 0.7, true);
  hut.box('#5c4a3b', -0.35, 0.35, 0, 1.4, 0.6, 0.63);
  p.add(hut, 313.6, HIGH - 0.95, -602.0, -0.9);
  p.box(NEW, 312.55, 313.25, HIGH - 1, HIGH + 0.75, -601.2, -600.75, true);
  for (const x of [312.72, 313.05]) p.lathe('#7d4a38', [[0.11, HIGH + 0.75], [0.1, HIGH + 1.05], [0.08, HIGH + 1.06], [0.08, HIGH + 0.8]], x, -600.97, 10);
  p.limb('#77787a', [315.4, HIGH - 0.95, -604.6], [315.4, HIGH + 2.2, -604.6], 0.025, 0.018, 6);
  for (const y of [1.2, 1.6, 2.0]) p.limb('#77787a', [315.0, HIGH + y, -604.8], [315.8, HIGH + y, -604.4], 0.01, 0.01, 4);
  p.ball('#d8d6cf', [317.3, TOP + 0.3, -596.1], [0.12, 0.2, 0.12], 8);
}
/** low plant room clad in cream sheeting on a base of concrete */
function annex(p: Part) {
  const [a, b, c]: Pt2[] = [[318.72, -596.52], [320.49, -594.38], [325.06, -598.17]];
  const H = 6.52;
  p.volume([a, b, c, [326.19, -596.79], [328.0, -599.29], [326.03, -600.72], [324.52, -601.38], E], H - 0.3, H - 0.08, '#b8b4a6', null);
  for (const [u, v] of [[a, b], [b, c]] as Array<[Pt2, Pt2]>) p.on(u, v, (q, l) => {
    q.wall('#a09c93', 0, l, LOW, 2.55, [], -0.18);
    for (let x = 0.9; x < l; x += 1.2) q.box('#8f8b83', x - 0.008, x + 0.008, LOW, 2.4, -0.18, -0.174);
    ribs(q, '#cbbf9f', 0, l, 2.45, H, 0);
    q.box('#b5ab90', 0, l, 2.4, 2.47, -0.18, 0.045, true);
    q.box('#d6ccb0', -0.03, l + 0.03, H - 0.02, H + 0.05, -0.2, 0.06, true);
    if (l < 4) return;
    q.box('#5d625f', 3.6, 4.55, LOW, 2.05, -0.18, -0.15);
    for (let y = 0.2; y < 1.9; y += 0.1) q.box('#4f5451', 3.7, 4.45, y, y + 0.03, -0.15, -0.135);
    // a scrawl, as walls like this have
    strip(q, '#3e4a78', smooth([[1.0, 0.7], [1.25, 1.35], [1.45, 0.75], [1.7, 1.3], [1.95, 0.8], [2.3, 1.2], [2.1, 0.7]], 4), Array(25).fill(0.05), -0.178, 0.004);
  });
  p.on(c, [326.19, -596.79], (q, l) => { q.wall('#a09c93', 0, l, LOW, H, []); });
  p.on([326.19, -596.79], [328.0, -599.29], (q, l) => { q.wall('#a09c93', 0, l, LOW, H, []); });
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  p.on(W, S, southWest);
  p.on(S, E, southEast);
  // walls over the neighbours' roofs; their windows are not visible on any photograph
  p.on(E, M, (q, l) => { column(q, 0, l, EAST - 5, TOP, [{ x: l * 0.4, y: 31.2, w: 1.05, h: 1.75 }, { x: l * 0.4, y: 28, w: 1.05, h: 1.75 }]); });
  p.on(M, EE, (q, l) => { column(q, 0, l, EAST - 5, HIGH, [{ x: l * 0.5, y: 32.2, w: 1.05, h: 1.75 }, { x: l * 0.5, y: 28.6, w: 1.05, h: 1.75 }]); });
  p.on(EE, NE, (q, l) => q.wall(WALL, 0, l, EAST - 5, HIGH));
  p.on(NE, N, (q, l) => { column(q, 0, l, EAST - 5, HIGH, [{ x: l * 0.6, y: 33, w: 1.05, h: 1.75 }, { x: l * 0.6, y: 29.4, w: 1.05, h: 1.75 }, { x: l * 0.6, y: 26.6, w: 0.7, h: 0.8 }]); });
  p.on(N, NW, (q, l) => q.wall(WALL, 0, l, EAST - 5, HIGH));
  p.on(NW, W, (q, l) => { column(q, 0, l, SIDE - 1, HIGH, [{ x: l * 0.45, y: 32.4, w: 0.7, h: 0.8 }]); });
  // the higher part over the terrace of the lower one
  p.on(J, M, (q, l) => { column(q, 0, l, TOP - 0.6, HIGH, []); q.box('#5c4a3b', 1.4, 2.2, TOP - 0.5, HIGH - 0.35, 0, 0.03); });
  // narrow fillets where walls of different houses meet
  for (const [[x, z], y] of [[W, SIDE], [[309.42, -604.45], 25.2], [E, 28.2], [[324.5, -601.36], EAST]] as Array<[Pt2, number]>) p.lathe(WALL, [[0.07, LOW], [0.07, y], [0, y + 0.02]], x, z, 8);
  neighbours(p);
  roofs(p);
  annex(p);
  // low remainder of the buttress along the lawn
  p.on(W, S, (q, l) => {
    const r = new Part();
    buttress(r, 0, 1.5, [[1.0, LOW], [0.95, 2.6], [0.8, 3.0]]);
    q.add(r, l - 0.95, 0, 0);
    shape(q, '#6b6a5d', [[l - 1.8, 3.1], [l - 0.2, 3.1], [l - 0.4, 3.5], [l - 1.2, 3.35]], 0.01);
  });
  const group = new THREE.Group();
  group.name = 'kornhaeuselturm';
  group.add(...backs(meshes(p, data, info.replaces[0]), 0.12));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
