import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { shrub } from '../heroes/palaceKit';
import { spot } from './arkaden/kit';
import { strokes, word } from './k47/type';
import { clearStamps, hash, stamp } from './palais-ephrussi/kit';

/**
 * k47, Franz-Josefs-Kai 47 (Henke Schreieck, 2003). Plan and heights: Vienna's building model; roof: orthophoto of 2025 (data.wien.gv.at). Fronts:
 * "Wien 01 k47 a" on Wikimedia Commons; which blades stand open, the posts and the panes of the box were measured there with a camera fitted to
 * the plan. Own frame: x from the corner along the Kai, z out to the Kai, both from the line in which the blades stand.
 */
const [C, A, B]: Pt2[] = [[171.2, -1022.75], [154.3, -1046.45], [153.42, -1005.4]];
const KAI = 29.1;
const GASSE = 24.84;
const TURN = Math.atan2(C[1] - A[1], A[0] - C[0]);
/** map point in the frame of the Kai front */
const own = ([x, z]: Pt2): Pt2 => { const [u, v] = [(A[0] - C[0]) / KAI, (A[1] - C[1]) / KAI]; return [(x - C[0]) * u + (z - C[1]) * v, -(x - C[0]) * v + (z - C[1]) * u]; };
/** top of the ground floor, one storey, roof terrace, underside and top of the box on the roof */
const [G, S, DECK, UNDER, TOP] = [3.5, 3.66, 24.75, 28.2, 32.55];
const level = (i: number): number => G + i * S;

const [STEEL, FRAME, EDGE]: Mat[] = ['metal#4a5052', 'metal#33393b', 'metal#8b9291'];
const POST: Mat = 'metal#8fc0a9';
const [ZINC, WHITE, GRAVEL]: Mat[] = ['metal#a3a8a8', '#dcdedb', 'rub#b3ab98'];
/** frosted glass, some of it a little greener or paler */
const FROST: Mat[] = ['sky#ccd9d5', 'sky#d3dedb', 'sky#c7d6d2', 'sky#d8e0de'];
const PALE: Mat[] = ['sky#eceff0', 'sky#f1f3f3'];

/** one blade: a sheet of glass between two thin steel shoes on a pivot; it stands in its line or square to it */
function blade(p: Part, m: Mat, x: number, y: number, w: number, open: boolean, lean: number): void {
  stamp(p, `blade${m}${w.toFixed(3)}`, x, y, 0, (q) => {
    const h = w / 2 - 0.012;
    q.box(m, -h, h, 0.1, S - 0.12, -0.014, 0.014, true);
    // the edge of the sheet catches the light
    for (const s of [-1, 1]) q.detail(0.03, () => q.box('#dfeae6', s * h - (s > 0 ? 0.009 : 0), s * h + (s > 0 ? 0 : 0.009), 0.1, S - 0.12, -0.0155, 0.0155, true));
    for (const [a, b] of [[0.045, 0.12], [S - 0.14, S - 0.08]]) q.box(EDGE, -h * 0.94, h * 0.94, a, b, -0.024, 0.024, true);
    for (const [a, b] of [[0, 0.05], [S - 0.09, S - 0.02]]) q.limb(STEEL, [0, a, 0], [0, b, 0], 0.028, 0.028, 6);
  }, (open ? Math.PI / 2 : 0) + lean);
}

/** a front of six storeys of blades, l long: `runs` lists for every storey from which to which blade they stand open; gratings to walk on and the glazed wall lie behind */
function front(p: Part, l: number, n: number, runs: Pt2[][], o: { from?: number[]; pale?: (r: number, i: number) => boolean }, flip = false): void {
  const w = l / n;
  for (let r = 0; r < 6; r++) {
    const y = level(r);
    const x0 = o.from?.[r] ?? 0;
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * w;
      if (x < x0) continue;
      const k = flip ? n - 1 - i : i;
      const open = runs[r].some(([a, b]) => k >= a && k < b);
      const t = hash(k + 0.7, r * 3.3 + l);
      // no two sheets are set quite alike
      blade(p, o.pale?.(r, k) ? PALE[t < 0.5 ? 0 : 1] : FROST[Math.floor(t * 4)], x, y, w, open, open ? (t - 0.5) * 0.07 + (flip ? 0.05 : -0.05) : 0);
    }
    // glazed wall: tall lights between posts, a rail before those that open
    const bays = Math.round((l - 0.85 - x0) / 2.4);
    p.on([flip ? x0 : 0.85, -0.85], [flip ? l - 0.85 : l, -0.85], (q, len) => {
      const e = len / bays;
      for (let i = 0; i < bays; i++) {
        q.pane({ x: (i + 0.5) * e, w: e, lo: y + 0.12, hi: y + S - 0.32 }, 0, FRAME, 2, 1, 0.06, '#4c5b5c');
        q.box('metal#5a6366', (i + 0.5) * e + 0.05, (i + 1) * e - 0.05, y + 1.05, y + 1.1, 0.06, 0.1);
      }
      q.box('#777d7d', 0, len, y + S - 0.32, y + S + 0.12, -0.05, 0.05);
    });
    // grating: two rails, bars across, brackets to the wall
    p.box(STEEL, x0, l, y - 0.075, y + 0.03, -0.045, 0.05, true);
    p.box(EDGE, x0, l, y - 0.095, y - 0.075, -0.03, 0.075, true);
    p.box(STEEL, x0, l, y - 0.03, y + 0.02, -0.82, -0.05, true);
    p.detail(0.04, () => { for (let i = 0; i < (l - x0) / 0.24; i++) { const x = x0 + 0.12 + i * 0.24; if (x < l) p.box('metal#6c7373', x - 0.012, x + 0.012, y + 0.02, y + 0.035, -0.8, -0.05); } });
    for (let i = 0; i <= Math.round((l - x0) / 2.4); i++) { const x = Math.min(l - 0.04, x0 + 0.04 + i * 2.4); p.box(FRAME, x - 0.03, x + 0.03, y - 0.2, y - 0.03, -0.82, -0.05, true); }
  }
  // top rail with zinc sheet back to the edge of the roof
  const y = level(6);
  p.box(STEEL, 0, l, y - 0.075, y + 0.03, -0.045, 0.06, true);
  p.box(EDGE, 0, l, y + 0.03, y + 0.05, -0.06, 0.08, true);
}

/** showroom glass between y 0.2 and the ceiling: tall panes with thin dark joints on a low steel sill */
function showroom(p: Part, l: number, pitch: number, z: number): void {
  const n = Math.max(1, Math.round(l / pitch));
  for (let i = 0; i < n; i++) p.pane({ x: ((i + 0.5) * l) / n, w: l / n, lo: 0.32, hi: G - 0.12 }, z, FRAME, 1, 1, 0.03, '#46524f');
  for (let i = 0; i <= n; i++) p.box(FRAME, (i * l) / n - 0.022, (i * l) / n + 0.022, 0.32, G - 0.12, z, z + 0.05);
  p.box(FRAME, 0, l, 0, 0.32, z - 0.06, z + 0.06);
  p.box(FRAME, 0, l, G - 0.12, G, z - 0.06, z + 0.05);
}
const post = (p: Part, x: number, z: number): void => { p.box(POST, x - 0.13, x + 0.13, 0, G, z - 0.13, z + 0.13, true); p.box(FRAME, x - 0.17, x + 0.17, 0, 0.24, z - 0.17, z + 0.17, true); };
/** the name of the shop and its line below */
function sign(p: Part, x: number, y: number, z: number): void {
  const end = word(p, '#f1f2ef', 'Poliform', x, y, 0.62, z);
  const mid = (x + end) / 2;
  for (const h of [y - 0.1, y - 0.36]) p.flat('#f1f2ef', x + 0.35, end - 0.1, h - 0.008, h + 0.008, z);
  p.text('#f1f2ef', '- MY LIFE DESIGN STORIES -', mid + 0.1, y - 0.3, 0.13, z, 0);
}

/** the glass box on the roof, in its own frame: x 20.6 along the Kai, z 13.3 deep */
function box(p: Part): void {
  const [L, D] = [20.6, 13.3];
  const GLASS = '#3b5f60';
  const walls: Array<[Pt2, Pt2, number]> = [[[0, 0], [L, 0], 12], [[0, -D], [0, 0], 8], [[L, 0], [L, -D], 8], [[L, -D], [0, -D], 12]];
  walls.forEach(([a, b, n], k) => p.on(a, b, (q, l) => {
    const s = l / n;
    for (let i = 0; i < n; i++) {
      // coated glass: from outside one even dark green, only a few panes glow at night
      q.flat(`${hash(i * 1.9, k + 0.3) < 0.4 ? 'warm' : 'glass'}${GLASS}`, i * s, (i + 1) * s, UNDER + 0.72, TOP - 0.16, 0, 0.94 + 0.12 * hash(i, k + 4));
      // floor and its edge show dark through the glass
      q.flat('sky#28333f', i * s, (i + 1) * s, UNDER + 0.12, UNDER + 0.72, 0, 0.92 + 0.1 * hash(i, k));
      if (i) q.box(FRAME, i * s - 0.022, i * s + 0.022, UNDER + 0.12, TOP - 0.16, 0, 0.035);
    }
    q.box(FRAME, -0.02, l + 0.02, UNDER + 0.7, UNDER + 0.73, 0, 0.02);
    q.box(ZINC, -0.05, l + 0.05, UNDER, UNDER + 0.12, -0.1, 0.05);
    q.box(ZINC, -0.12, l + 0.12, TOP - 0.16, TOP, -0.4, 0.12, true);
    for (const x of [0, l]) q.box(FRAME, x - 0.03, x + 0.03, UNDER + 0.1, TOP - 0.16, -0.03, 0.04);
    if (k) return;
    // k47 in red letters that stand off the glass
    const red: Mat = '#e03524';
    const y = UNDER + 0.72;
    strokes(q, red, [[[4.42, y], [4.42, y + 1.95]], [[5.12, y + 1.42], [4.5, y + 0.72]], [[4.68, y + 0.86], [5.18, y]]], 0.21, 0.1, 0.09);
    strokes(q, red, [[[6.02, y], [6.02, y + 1.62], [5.42, y + 0.46], [6.3, y + 0.46]]], 0.2, 0.1, 0.09);
    strokes(q, red, [[[6.5, y + 1.52], [7.34, y + 1.52], [6.84, y]]], 0.21, 0.1, 0.09);
    for (const [x, h] of [[4.42, 0.4], [4.42, 1.6], [6.02, 0.3], [6.02, 1.2], [6.7, 1.52], [6.95, 0.35]]) q.limb(FRAME, [x, y + h, 0], [x, y + h, 0.11], 0.02, 0.02, 5);
  }));
  // underside: pale panels with joints and long lights
  const u = UNDER;
  p.quad('#c4c6c3', [0, u, -D], [L, u, -D], [L, u, 0], [0, u, 0]);
  p.detail(0.03, () => {
    for (let i = 1; i < 17; i++) p.quad('#8d908d', [(i * L) / 17 - 0.012, u - 0.004, -D], [(i * L) / 17 + 0.012, u - 0.004, -D], [(i * L) / 17 + 0.012, u - 0.004, 0], [(i * L) / 17 - 0.012, u - 0.004, 0]);
    for (let i = 1; i < 11; i++) p.quad('#8d908d', [0, u - 0.004, (-i * D) / 11 - 0.012], [L, u - 0.004, (-i * D) / 11 - 0.012], [L, u - 0.004, (-i * D) / 11 + 0.012], [0, u - 0.004, (-i * D) / 11 + 0.012]);
  });
  for (const x of [1.0, 8.5, 15.5]) for (const z of [-1.0, -12.2]) p.quad('lamp#f0eee4', [x - 0.35, u - 0.008, z - 0.1], [x + 0.35, u - 0.008, z - 0.1], [x + 0.35, u - 0.008, z + 0.1], [x - 0.35, u - 0.008, z + 0.1]);
  // roof: gravel inside a zinc edge, two hatches, small vents
  p.volume([[0.4, -0.4], [L - 0.4, -0.4], [L - 0.4, -D + 0.4], [0.4, -D + 0.4]], TOP - 0.3, TOP - 0.04, GRAVEL, null);
  p.box('#e8e9e6', 9.6, 11.1, TOP - 0.1, TOP + 0.55, -9.4, -8.0, true);
  p.box(ZINC, 7.0, 9.4, TOP - 0.1, TOP + 0.3, -8.9, -7.7, true);
  p.limb(FRAME, [9.2, TOP, -8.4], [9.2, TOP + 1.4, -8.4], 0.05, 0.05, 6);
  for (const [x, z] of [[14.6, -3.2], [17.4, -10.6], [3.2, -4.4]]) p.lathe(ZINC, [[0.09, TOP - 0.1], [0.09, TOP + 0.28], [0.15, TOP + 0.3], [0.13, TOP + 0.36], [0, TOP + 0.38]], x, z, 10);
}

/** floor under the box: glass wall set far back, steel columns */
function lounge(p: Part): void {
  const o: Pt2[] = [[6.2, -4.2], [21.4, -4.2], [21.4, -14.4], [6.2, -14.4]];
  o.forEach((a, i) => p.on(a, o[(i + 1) % 4], (q, l) => {
    const n = Math.round(l / 1.7);
    for (let k = 0; k < n; k++) q.pane({ x: ((k + 0.5) * l) / n, w: l / n, lo: DECK + 0.1, hi: UNDER }, 0, FRAME, 1, 1, 0.05, '#3f5452');
  }));
  for (const [x, z] of [[4.4, -3.0], [12.6, -3.0], [20.6, -3.0], [4.4, -12.6]]) p.limb('metal#8f9696', [x, DECK, z], [x, UNDER, z], 0.11, 0.11, 12);
}

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  // ---- blades: runs that stand open are counted from the corner
  front(p, KAI, 38, [[], [[0, 12], [16, 21], [30, 33]], [[1, 12]], [[6, 23]], [[0, 1], [7, 14], [35, 37]], [[6, 36]]], { pale: (r, i) => (r === 2 && i > 11 && i < 26) || (r === 5 && i > 24) });
  const q = new Part();
  front(q, GASSE, 32, [[], [[0, 7], [15, 32]], [], [[20, 29]], [], [[1, 8], [11, 16], [20, 22], [27, 31]]], { from: [0, 0, 2.3, 2.3, 0, 0], pale: (r, i) => r === 5 && i > 7 }, true);
  const [bx, bz] = own(B);
  const lane = Math.atan2(bz, -bx);
  p.add(q, bx, 0, bz, lane);
  // corner post behind the blades
  p.box(FRAME, 0.0, 0.07, G, level(6), -0.07, 0.0, true);
  p.box(FRAME, 0.6, 0.92, G, level(6), -1.05, -0.8, true);

  const c: Pt2 = [0, 0];
  const b: Pt2 = [bx, bz];
  // white slot beside the neighbour where two storeys of blades stop short
  p.on(b, c, (s) => {
    const [y0, y1] = [level(2), level(4)];
    s.box(WHITE, 0, 2.28, y0 + 0.03, y1 - 0.1, -1.1, -0.86);
    s.box(WHITE, 0, 0.12, y0 + 0.03, y1 - 0.1, -1.0, 0.0, true);
    for (let k = 0; k < 2; k++) s.pane({ x: 1.5, w: 0.9, lo: y0 + k * S + 0.5, hi: y0 + k * S + S - 0.4 }, -0.85, FRAME, 1, 2, 0.05, '#5d6c70');
    s.box(STEEL, 0, 2.3, y0 - 0.075, y0 + 0.03, -0.9, 0.05, true);
  });

  // ---- ground floor: posts in the line of the blades, glass behind them, a recess with the entrance at the corner
  const [k1, k2, g2] = [own([165.87, -1029.56]), own([162.03, -1026.75]), own([167.37, -1019.25])];
  const inner = -0.62;
  const kai: Pt2 = [k1[0], inner];
  const back: Pt2 = [k1[0], Math.min(k2[1], -4.9)];
  const gate = spot(b, c, GASSE - 5.0, inner);
  const turnIn: Pt2 = [g2[0], back[1]];
  p.on(kai, [KAI, inner], (s, l) => {
    showroom(s, l, 2.9, 0);
    sign(s, 1.15, 1.95, 0.012);
    word(s, '#f1f2ef', 'Varenna', 9.9, 1.9, 0.62, 0.012);
    // things in the shop window
    s.box('#7fc0a6', 2.6, 5.2, 0.34, 1.15, 0.004, 0.012);
  });
  p.on(back, kai, (s, l) => showroom(s, l, 2.4, 0));
  // entrance: revolving door between two leaves, screens over it
  p.on(turnIn, back, (s, l) => {
    showroom(s, l, 1.62, 0);
    const m = l * 0.55;
    s.box(FRAME, m - 1.25, m + 1.25, 2.42, 2.62, 0, 0.12);
    for (const x of [m - 1.2, m, m + 1.2]) s.box(FRAME, x - 0.04, x + 0.04, 0.2, 2.45, 0, 0.1);
    for (const x of [m - 0.12, m + 0.12]) s.limb('metal#c8cccc', [x, 0.75, 0.13], [x, 1.75, 0.13], 0.018, 0.018, 6);
    for (let i = 0; i < 3; i++) s.box('#20262a', m - 1.5 + i * 1.05, m - 0.6 + i * 1.05, 2.72, 3.12, 0.02, 0.06, true);
    // bill board beside the door
    for (const [x, y, w, h, t] of [[1.0, 1.2, 0.5, 0.7, '#e8e6df'], [1.62, 1.35, 0.42, 0.55, '#d9d3c6'], [1.05, 2.05, 0.35, 0.35, '#b94238']] as Array<[number, number, number, number, Mat]>) s.flat(t, x, x + w, y, y + h, 0.012);
  });
  p.on(gate, turnIn, (s, l) => showroom(s, l, 1.9, 0));
  p.on(b, c, (s) => {
    // way down to the garage, glass from there to the entrance
    const r = 6.1;
    const o = new Part();
    showroom(o, GASSE - 5.0 - r, 2.6, 0);
    sign(o, 3.1, 1.95, 0.012);
    s.add(o, r, 0, inner);
    s.box('#4c4f50', 0, 0.35, 0, G, -5, -0.1, true); s.box('#55595a', r - 0.2, r, 0, G, -5, inner, true);
    s.box('#3a3e40', 0.35, r - 0.2, 0, G, -5.2, -5);
    for (let i = 0; i < 16; i++) s.box('metal#6a6f70', 0.4, r - 0.25, 0.2 + i * 0.2, 0.37 + i * 0.2, -5, -4.95);
    s.quad('#5b5e5f', [0.35, G - 0.02, -5], [r - 0.2, G - 0.02, -5], [r - 0.2, G - 0.02, inner], [0.35, G - 0.02, inner]);
    post(s, 0.5, -0.2);
    post(s, GASSE - 4.8, -0.2);
  });
  for (const x of [8.5, 17.65, 27.3]) post(p, x, -0.2);
  // white ceiling of the recess, and along both fronts behind the blades
  const lay = (o: Pt2[], y: number, m: Mat): void => { for (let i = 1; i + 1 < o.length; i++) p.tri(m, [o[0][0], y, o[0][1]], [o[i + 1][0], y, o[i + 1][1]], [o[i][0], y, o[i][1]]); };
  const ceil = (o: Pt2[]): void => { lay(o, G - 0.08, WHITE); lay([...o].reverse(), G - 0.08, WHITE); };
  ceil([[0, 0], [k1[0], 0], back, turnIn]); ceil([[0, 0], turnIn, gate, spot(b, c, GASSE - 5.0, 0)]);
  ceil([[k1[0], 0], [KAI, 0], [KAI, inner], kai]); ceil([b, spot(b, c, GASSE - 5.0, 0), gate, spot(b, c, 0, inner)]);
  p.detail(0.1, () => { for (let i = 0; i < 9; i++) { const [x, z] = [0.9 + (i % 3) * 2.2, -0.9 - Math.floor(i / 3) * 1.25]; p.quad('lamp#fff4dc', [x - 0.07, G - 0.09, z - 0.07], [x + 0.07, G - 0.09, z - 0.07], [x + 0.07, G - 0.09, z + 0.07], [x - 0.07, G - 0.09, z + 0.07]); } });

  // ---- walls to the neighbours and the roof
  const rear = [[147.22, -1012.02], [144.56, -1014.75], [137.25, -1022.26], [130.35, -1029.38]].map((o) => own(o as Pt2));
  const path: Pt2[] = [[KAI, 0], ...[...rear].reverse(), b];
  path.slice(0, -1).forEach((a, i) => p.on(a, path[i + 1], (s, l) => { s.flat('#c7c5bd', 0, l, 0, DECK + 0.75, 0); s.box(ZINC, -0.05, l + 0.05, DECK + 0.72, DECK + 0.78, -0.4, 0.05, true); s.box('#c7c5bd', 0, l, DECK, DECK + 0.74, -0.35, -0.02, true); }));
  const deck: Pt2[] = [c, b, ...rear, [KAI, 0]];
  p.volume(deck, DECK - 0.3, DECK, 'rub#7f807c', null);
  // zinc behind the blades along both streets
  p.box(ZINC, 0, KAI, DECK, level(6) - 0.02, -1.05, -0.06, true);
  p.on(b, c, (s, l) => s.box(ZINC, 0, l, DECK, level(6) - 0.02, -1.05, -0.06, true));
  // paving of the terrace and bed with shrubs in the south
  const bed = [[147.0, -1014.6], [153.3, -1008.3], [157.2, -1012.4], [153.4, -1018.6]].map((o) => own(o as Pt2));
  p.volume(bed, DECK - 0.1, DECK + 0.42, 'rub#6a5b49', '#b9b2a4');
  const pave = [[154.5, -1018.9], [153.9, -1017.9], [157.9, -1012.0], [168.9, -1022.4], [168.0, -1023.6], [157.3, -1015.9]].map((o) => own(o as Pt2));
  p.volume(pave, DECK - 0.1, DECK + 0.03, '#c3b9a6', null);
  const green: Mat[] = ['#5d7a3c', '#6f8f43', '#7f9a4a', '#4f6a38'];
  for (const [x, z, r, h] of [[153.4, -1010.9, 1.15, 1.2], [151.0, -1012.4, 0.6, 0.6], [155.0, -1013.6, 0.7, 0.75], [152.2, -1014.6, 0.45, 0.5]]) { const [u, v] = own([x, z]); shrub(p, green[Math.round(x * 3) % 4], [u, DECK + 0.4 + h * 0.9, v], [r, h, r]); }
  for (const [x, z] of [[157.6, -1013.4], [159.4, -1015.0]]) { const [u, v] = own([x, z]); shrub(p, green[1], [u, DECK + 0.95, v], [0.7, 0.85, 0.7]); }
  // tufts that lean over the top rail
  for (const x of [5.6, 13.2, 17.2]) { p.box('#6d6f6c', x - 0.35, x + 0.35, level(6) - 0.1, level(6) + 0.18, -0.75, -0.4, true); shrub(p, green[x > 14 ? 1 : 2], [x, level(6) + 0.38, -0.5], [0.42, 0.3, 0.32]); }

  // glass roof over the court, two degrees off level
  const glass = [[145.13, -1032.9], [143.98, -1034.51], [138.15, -1030.33], [141.66, -1025.42], [137.25, -1022.26], [144.2, -1015.12], [153.21, -1021.59]].map((o) => own(o as Pt2));
  const high = 26.3;
  p.volume(glass, DECK, high, 'glass#33504e', 'metal#7f8786');
  const ring = glass;
  const cut = (at: number, axis: 0 | 1): number[] => ring.flatMap((o, i) => { const e = ring[(i + 1) % ring.length]; const [s, t] = [o[axis], e[axis]]; return s < at !== t < at ? [o[1 - axis] + ((e[1 - axis] - o[1 - axis]) * (at - s)) / (t - s)] : []; }).sort((m, n) => m - n);
  const lo = (a: 0 | 1): number => Math.min(...ring.map((o) => o[a]));
  const hi = (a: 0 | 1): number => Math.max(...ring.map((o) => o[a]));
  for (let z = lo(1) + 2.1; z < hi(1); z += 2.1) { const t = cut(z, 1); for (let i = 0; i + 1 < t.length; i += 2) p.box('metal#c4cac8', t[i], t[i + 1], high, high + 0.07, z - 0.05, z + 0.05, true); }
  for (let x = lo(0) + 1.75; x < hi(0); x += 1.75) { const t = cut(x, 0); for (let i = 0; i + 1 < t.length; i += 2) p.box('metal#aeb6b4', x - 0.03, x + 0.03, high, high + 0.05, t[i], t[i + 1], true); }
  ring.forEach((o, i) => { const e = ring[(i + 1) % ring.length]; p.limb(ZINC, [o[0], high + 0.03, o[1]], [e[0], high + 0.03, e[1]], 0.08, 0.08, 6); });

  // coolers in a row by the party wall, glazed housing of the stairs, white vent on a patch of dry lawn
  const north = (x: number, z: number): V3 => { const [u, v] = own([x, z]); return [u, 0, v]; };
  const [f, h] = [north(137.6, -1033.0), north(145.4, -1038.7)];
  p.plant(f[0], f[2], DECK, 2.2, 10.6, 0, 2, 5, 1.7);
  p.box('metal#b9c4c6', h[0] - 1.1, h[0] + 0.9, DECK, DECK + 2.3, h[2] - 3.6, h[2] + 3.2, true);
  p.box('glass#5b7480', h[0] - 0.9, h[0] + 0.7, DECK + 2.3, DECK + 2.36, h[2] - 3.3, h[2] + 0.2, true);
  for (let i = 0; i < 7; i++) p.box(FRAME, h[0] - 1.13, h[0] - 1.1, DECK + 0.3 + i * 0.27, DECK + 0.44 + i * 0.27, h[2] - 3, h[2] + 2.6, true);
  const lawn = [[138.0, -1030.0], [133.6, -1026.7], [137.0, -1023.0], [140.9, -1025.8]].map((o) => own(o as Pt2));
  p.volume(lawn, DECK, DECK + 0.12, 'rub#7a6a4e', ZINC);
  const vent = north(135.4, -1028.0);
  p.box('#e6e7e4', vent[0] - 0.3, vent[0] + 0.3, DECK, DECK + 1.1, vent[2] - 0.35, vent[2] + 0.35, true);

  lounge(p);
  const top = new Part();
  box(top);
  p.add(top, 2.75, 0, -1.52, -0.008);

  const house = new Part();
  house.add(p, C[0], 0, C[1], TURN);
  const group = new THREE.Group();
  group.name = 'k47';
  group.add(...meshes(house, data, 'context-2221'));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
