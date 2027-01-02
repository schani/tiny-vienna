import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { cone } from '../heroes/palaceKit';
import { along, dormer, plainRows, roof, roofAt, shrub } from '../heroes/palaceKit';
import { FACES, RINGS } from './dominikanerhof/plan';
import { clearStamps, stamp } from './palais-ephrussi/kit';
import { done, hull, railing, skylight } from './sonder/kit';

/**
 * Dominikanerhof: Dr.-Karl-Lueger-Platz 4, Wollzeile 37, Postgasse 2. Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at);
 * the outlines there leave out the north end of the wing on the square, taken here from the roof model and the photograph. Fronts: photographs on Wikimedia
 * Commons ("Dr.-Karl-Lueger-Platz 17", "Haus-Postgasse 2-01") laid flat against the survey; authors in reference/landmarks/dominikanerhof/meta.json.
 * Guessed: the shops in the northern half of the Postgasse, the courtyard and the north end.
 */
const WALL = '#e4e2dd';
const STONE = '#b7ad9c';
const SASH = '#efeee9';
const TILE = 'tile#985e4d';
const OLD = 'tile#62564e';
const TEAL = '#6d8a8a';
const ROWS: Array<[number, number]> = [[6.0, 7.75], [9.2, 10.85], [12.35, 14.0], [15.45, 17.1], [18.65, 20.3], [21.8, 23.4]];
const EDGE = 5.05;
// corners: north end of the Postgasse, Wollzeile, square, north end of the wing on the square
const [N, W, S, E]: Pt2[] = [[643.09, -241.33], [631.47, -193.06], [661.46, -179.94], [686.12, -218.66]];
const BACK: Pt2[] = [E, [683.61, -220.22], [679.45, -222.88], [676.26, -224.92], [670.05, -215.17], [656.97, -194.65], [645.08, -199.79], [653.58, -235.8]];

/** one window in its flat stone border, `w` wide in the clear */
function opening(p: Part, o: Win, door = false): void {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  p.pane(o, -0.2, SASH, 2, 0, 0.1);
  p.detail(0.05, () => { for (const s of [l, o.x]) for (const k of [1, 2]) { const y = o.lo + ((o.hi - o.lo) * k) / 3; p.box(SASH, s + 0.04, s + o.w / 2 - 0.04, y - 0.014, y + 0.014, -0.17, -0.145); } });
  stamp(p, `border${o.w.toFixed(2)}${(o.hi - o.lo).toFixed(2)}${door}`, o.x, o.lo, 0, (q) => { const [a, h] = [o.w / 2, o.hi - o.lo]; for (const [x0, x1, y0, y1] of [[-a - 0.17, -a, door ? -0.35 : -0.2, h + 0.2], [a, a + 0.17, door ? -0.35 : -0.2, h + 0.2], [-a, a, h, h + 0.2], ...(door ? [] : [[-a, a, -0.2, 0]])]) q.box(STONE, x0, x1, y0, y1, 0, 0.03); if (!door) q.box('#a59b8a', -a - 0.02, a + 0.02, -0.05, 0.02, -0.16, 0.07); });
  // roller blinds: a box over every window, let down here and there
  const pick = Math.abs(Math.sin(o.x * 12.9 + o.lo * 7.7) * 43.7) % 1;
  if (pick > 0.3) p.box('#cfcac0', l, r, o.hi - 0.16, o.hi, -0.18, 0.0);
  if (pick > 0.86) p.box('#a59f93', l, r, o.lo + (pick - 0.86) * 5, o.hi - 0.12, -0.15, -0.09);
}
/** six floors of windows between the ledge over the shops and the eaves: middles and widths; `twins` are pairs under one border */
function floors(p: Part, l: number, xs: Array<[number, number]>, twins: number[], seams: number[], o: { foot?: number; terrace?: [number, number]; top?: number } = {}): void {
  const { foot = EDGE, terrace, top = 24.6 } = o;
  const list = ROWS.flatMap(([lo, hi], k) => [...xs, ...twins.flatMap((x): Array<[number, number]> => [[x - 0.72, 1.12], [x + 0.72, 1.12]])].map(([x, w]) => ({ door: !k && !!terrace && x > terrace[0] && x < terrace[1], w: { x, w, lo: !k && terrace && x > terrace[0] && x < terrace[1] ? 5.62 : lo, hi } })));
  ROWS.forEach(([, hi], k) => p.wall(WALL, 0, l, k ? ROWS[k - 1][1] + 0.6 : foot, k < 5 ? hi + 0.6 : top, list.filter((a) => a.w.hi === hi).map((a) => a.w), 0, 0.24));
  for (const a of list) opening(p, a.w, a.door);
  // small shutters of the blind boxes over the pairs
  for (const x of twins) for (const [, hi] of ROWS) for (const s of [-1, 1]) p.box('#c5bdae', x + s * 0.72 - 0.5, x + s * 0.72 + 0.5, hi + 0.24, hi + 0.46, 0, 0.03);
  for (const x of seams) p.box('#c9c6bf', x - 0.02, x + 0.02, foot, top - 0.4, 0, 0.012);
}
type Bay = [number, number, 'window' | 'door' | 'solid'];
/** shop: sign board, panes down to a low base, posts */
function shop(p: Part, a: number, b: number, o: { board: Mat; name?: string; gold?: Mat; lo?: number; y?: [number, number]; frame?: Mat; bays: Bay[]; out?: number }): void {
  const { board, name, gold = '#f0ece2', lo = 0.6, y = [2.95, 4.05], frame = '#26282a', bays, out = 0.08 } = o;
  p.box(board, a, b, y[0], y[1], 0, out, true);
  if (name) p.text(gold, name, (a + b) / 2, y[0] + (y[1] - y[0]) * 0.3, (y[1] - y[0]) * 0.42, out, 0.03);
  for (const [x0, x1, kind] of bays) {
    if (kind === 'solid') { p.box('#5a4037', x0, x1, 0.2, y[0], -0.02, 0.05); continue; }
    const from = kind === 'door' ? 0.22 : lo;
    p.pane({ x: (x0 + x1) / 2, w: x1 - x0, lo: from, hi: y[0] - 0.05 }, -0.12, frame, kind === 'door' ? 2 : Math.max(1, Math.round((x1 - x0) / 1.9)), 0, 0.07);
    if (kind === 'door') { p.box(frame, x0, x1, 2.3, 2.42, -0.12, -0.05); p.box('metal#c8c8c4', (x0 + x1) / 2 - 0.12, (x0 + x1) / 2 - 0.09, 0.95, 1.55, -0.06, 0.0); }
  }
}
const holes = (bays: Bay[], lo: number, hi: number): Win[] => bays.filter((b) => b[2] !== 'solid').map(([a, b, k]) => ({ x: (a + b) / 2, w: b - a, lo: k === 'door' ? 0.2 : lo, hi }));

function postgasse(p: Part, l: number): void {
  floors(p, l, [[1.8, 1.25], [5.7, 1.25], [8.0, 0.75], [10.5, 1.25], [14.1, 1.25], [17.6, 1.25], [21.5, 1.25], [23.9, 0.75], [26.5, 1.25], [30.3, 1.25], [34.2, 1.25], [38.2, 1.25], [40.7, 0.75], [43.4, 1.25], [47.2, 1.25]], [], [16, 32.4]);
  const list: Array<[number, number, Parameters<typeof shop>[3]]> = [
    [1.0, 6.6, { board: '#4d4a46', bays: [[1.1, 4.4, 'window'], [4.6, 6.5, 'door']] }],
    [11.4, 16.6, { board: '#6b3b34', bays: [[11.5, 14.4, 'window'], [14.7, 16.5, 'door']] }],
    [18.6, 25.6, { board: '#3c4a4c', bays: [[18.7, 21.4, 'window'], [21.7, 23.3, 'door'], [23.6, 25.5, 'window']] }],
    [27.6, 32.0, { board: '#2b2826', bays: [[27.7, 29.9, 'window'], [30.1, 31.9, 'door']] }],
    [33.4, 36.6, { board: '#55524e', bays: [[33.5, 35.2, 'window'], [35.4, 36.5, 'door']] }],
    [37.4, 40.4, { board: '#4b4845', bays: [[37.5, 38.8, 'door'], [38.9, 40.3, 'window']] }],
    [41.2, 48.4, { board: '#138464', name: 'PALMERS', gold: '#d9b04c', bays: [[41.3, 44.0, 'window'], [44.0, 45.4, 'solid'], [45.4, 48.3, 'window']], out: 0.16 }],
  ];
  const door: Win = { x: 9.0, w: 1.7, lo: 0.2, hi: 3.2 };
  p.wall('#dcd9d3', 0, l, 0, EDGE, [...list.flatMap(([, , o]) => holes(o.bays, 0.6, 2.9)), door], 0, 0.3);
  for (const [a, b, o] of list) shop(p, a, b, o);
  // house door
  p.pane({ ...door, lo: 0.22 }, -0.25, '#6a4a33', 2, 0, 0.12); p.box('#6a4a33', 8.15, 9.85, 2.4, 2.55, -0.25, -0.16); for (const s of [-1, 1]) p.box('#6a4a33', 9 + s * 0.42 - 0.3, 9 + s * 0.42 + 0.3, 0.25, 0.95, -0.24, -0.19); for (const [x0, x1, y0, y1] of [[7.95, 8.15, 0.2, 3.4], [9.85, 10.05, 0.2, 3.4], [8.15, 9.85, 3.2, 3.4]]) p.box(STONE, x0, x1, y0, y1, 0, 0.06);
  // awning of the café, lamps over the corner shop, street sign
  p.quad('cloth#33302e', [27.5, 2.9, 1.5], [32.1, 2.9, 1.5], [32.1, 3.6, 0.05], [27.5, 3.6, 0.05]); p.quad('cloth#282523', [27.5, 3.58, 0.05], [32.1, 3.58, 0.05], [32.1, 2.88, 1.5], [27.5, 2.88, 1.5]); p.box('#33302e', 27.5, 32.1, 2.7, 2.92, 1.46, 1.5);
  p.detail(0.05, () => { for (const x of [42.2, 43.8, 46.0, 47.4]) { p.limb('#4a4c4d', [x, 4.15, 0.05], [x, 4.3, 0.7], 0.012, 0.012, 4); p.box('#3b3d3e', x - 0.09, x + 0.09, 4.12, 4.32, 0.65, 0.85, true); } });
  p.box('#23356b', l - 1.35, l - 0.35, 4.35, 4.68, 0.01, 0.05); p.text('#f2f2ee', 'POSTGASSE', l - 0.85, 4.45, 0.12, 0.05, 0.01); p.box('#23356b', l - 1.08, l - 0.62, 4.02, 4.32, 0.01, 0.05); p.text('#f2f2ee', '2', l - 0.85, 4.09, 0.17, 0.05, 0.01);
}
function wollzeile(p: Part, l: number): void {
  floors(p, l, [[3.2, 1.25], [11.8, 1.25], [15.1, 1.25], [18.6, 1.25], [22.1, 1.25], [30.6, 1.25]], [7.6, 26.4], [17]);
  const list: Array<[number, number, Parameters<typeof shop>[3]]> = [
    [2.4, 16.6, { board: '#2f4540', bays: [[2.6, 5.4, 'window'], [5.7, 8.5, 'window'], [8.8, 11.0, 'door'], [11.3, 14.0, 'window'], [14.2, 16.4, 'window']], y: [3.15, 4.25] }],
    [18.0, 25.6, { board: '#3a3836', name: 'SPAR', gold: '#d8433a', bays: [[18.2, 20.6, 'window'], [20.9, 23.0, 'door'], [23.2, 25.4, 'window']], y: [3.1, 4.1] }],
    [26.0, l, { board: TEAL, bays: [[26.6, 28.8, 'window'], [29.5, 31.5, 'window']], y: [4.05, 4.85], lo: 1.0, frame: '#d9dad6' }],
  ];
  p.wall('#d5d2cc', 0, l, 0, EDGE, list.flatMap(([, , o]) => holes(o.bays, o.lo ?? 0.6, (o.y ?? [2.95])[0] - 0.05)), 0, 0.3);
  for (const [a, b, o] of list) shop(p, a, b, o);
  p.box('#3f8f63', 7.0, 9.4, 3.3, 4.1, 0.08, 0.14); p.box('#e9e7e0', 5.4, 6.8, 3.35, 4.05, 0.08, 0.13);
  p.box('#8f8c86', 26.0, l, 0.2, 1.0, 0, 0.04); p.quad('#2f2d2b', [18, 2.75, 1.1], [25.6, 2.75, 1.1], [25.6, 3.1, 0.05], [18, 3.1, 0.05]); p.quad('#2a2826', [18, 3.08, 0.05], [25.6, 3.08, 0.05], [25.6, 2.73, 1.1], [18, 2.73, 1.1]);
  p.box('#23356b', l - 1.0, l - 0.55, 4.9, 5.0, 0, 0.02);
}

/** the row of shops before the front on the square and the terrace on it; from the south corner to the north, open below towards the end */
function pavilion(p: Part): void {
  const [A, B, C]: Pt2[] = [RINGS['2637'][2], RINGS['2637'][3], [687.77, -215.13]];
  const bays: Bay[] = [[1.8, 4.0, 'window'], [4.0, 6.3, 'window'], [6.3, 8.7, 'window'], [12.3, 15.1, 'window'], [16.4, 19.2, 'window'], [20.6, 23.4, 'window'], [24.6, 27.5, 'window'], [28.7, 31.5, 'window']];
  p.on(A, B, (q, l) => {
    q.wall('#b9b8b4', 0, l, 0, 5.3, holes(bays, 1.0, 3.75), 0, 0.3);
    for (const [a, b] of bays) { q.pane({ x: (a + b) / 2, w: b - a, lo: 1.0, hi: 3.75 }, -0.16, '#e3e4e0', a > 10 ? 2 : 1, a > 10 ? 2 : 0, 0.07); }
    q.box(TEAL, 0, l, 4.0, 4.72, 0, 0.14); q.box('#93a7a6', 0, l, 4.68, 4.74, 0.14, 0.17);
    for (const x of [5.2, 16.3, 25.6]) { q.text('#1f2f63', 'DM', x, 4.18, 0.42, 0.14, 0.05); q.box('#d9722c', x - 0.4, x + 0.42, 4.08, 4.14, 0.14, 0.18); }
    q.box('#8d8b87', 0, l, 0.2, 0.95, 0, 0.05); q.box(WALL, -0.05, l + 0.1, 4.95, 5.4, -0.3, 0.22, true); q.box('#a9a69f', -0.05, l + 0.1, 5.38, 5.46, -0.3, 0.27, true);
  });
  p.on(S, A, (q, l) => {
    q.wall('#b9b8b4', 0, l, 0, 5.3, [{ x: 1.75, w: 2.0, lo: 0.2, hi: 3.3 }], 0, 0.5); q.pane({ x: 1.75, w: 2.0, lo: 0.4, hi: 3.3 }, -0.42, '#d9dad6', 2, 0, 0.07); q.box('#c4c1ba', 0.5, 3.0, 0.2, 0.4, -0.4, 0.5); q.box('#aeaba4', 0.3, 3.2, 0.2, 0.3, 0.5, 0.85);
    q.box(TEAL, 0, l, 4.0, 4.72, 0, 0.14); q.box(WALL, -0.05, l + 0.05, 4.95, 5.4, -0.3, 0.22, true); q.box('#a9a69f', -0.05, l + 0.05, 5.38, 5.46, -0.3, 0.27, true);
    // thin canopy that swings up at its end
    q.curve(() => { for (let i = 0; i < 10; i++) { const y = (t: number): number => 3.72 + 0.35 * (2 * t - 1) ** 2; const [a, b] = [i / 10, (i + 1) / 10]; const at = (t: number, z: number, d: number): V3 => [0.1 + t * 3.5, y(t) + d, z]; q.quad('#e9e8e3', at(a, 1.3, 0.05), at(b, 1.3, 0.05), at(b, 0, 0.05), at(a, 0, 0.05)); q.quad('#d2d1cb', at(a, 0, 0), at(b, 0, 0), at(b, 1.3, 0), at(a, 1.3, 0)); q.quad('#e9e8e3', at(a, 1.3, 0), at(b, 1.3, 0), at(b, 1.3, 0.05), at(a, 1.3, 0.05)); } });
    q.railing('#c7c9c7', 0.4, 1.0, 0.35, 0.8, 0.75, 0.3, 0.025);
  });
  // open part: beam on two piers
  p.on(B, C, (q, l) => { q.box(WALL, 0, l, 4.2, 5.4, -3.2, 0.0, true); q.quad('#8f8c86', [0, 4.2, -3.2], [l, 4.2, -3.2], [l, 4.2, 0], [0, 4.2, 0]); q.box('#a9a69f', 0, l, 5.38, 5.46, -0.3, 0.07, true); for (const x of [0.25, l - 0.3]) q.box('#a9a49a', x - 0.25, x + 0.25, 0, 4.2, -0.5, 0, true); });
  p.on(C, E, (q, l) => q.box(WALL, 0, l, 4.2, 5.4, -0.2, 0, true));
  const deck: Pt2[] = [S, A, B, C, E]; p.volume(deck, 5.2, 5.5, 'slab#aaa69c', null);
  railing(p, '#b9bbb8', [along(S, A, 0.1, -0.05), along(A, B, 0.02, -0.12), along(B, C, 11.1, -0.12)], 5.46, 0.95, 0.13, 0.024);
  p.on(A, B, (q, l) => {
    q.box('#c3a270', 21.8, 25.4, 5.55, 6.4, -0.22, -0.16, true); q.box('#8f9190', 25.4, l, 5.55, 6.4, -0.22, -0.16, true);
    for (let i = 0; i < 12; i++) { const x = 0.6 + i * 0.93; const h = 1.05 + 0.35 * Math.abs(Math.sin(i * 2.3)); q.lathe('#6b5c50', [[0.17, 5.5], [0.2, 5.75]], x, -0.5, 7); cone(q, '#2e4429', [x, 5.72, -0.5], 0.23, h * 1.25); }
    for (const [x, y, r] of [[12.6, 6.4, 0.75], [13.6, 6.7, 0.9], [15.8, 6.2, 0.5], [16.9, 6.1, 0.45], [19.8, 6.6, 0.8], [20.8, 6.7, 0.85], [27.5, 6.2, 0.4], [30.2, 6.2, 0.45]]) shrub(q, x > 15 && x < 18 ? '#6f7f3e' : '#2f4a2c', [x, y - 0.2, -0.75], [r, r * 1.05, r * 0.7]);
    // striped awning over the first two doors
    const n = 26; for (let i = 0; i < n; i++) { const [a, b] = [1.2 + (i * 4.9) / n, 1.2 + ((i + 1) * 4.9) / n]; q.quad(i % 2 ? '#e8e6df' : '#56738c', [a, 8.05, -1.9], [b, 8.05, -1.9], [b, 8.35, -3.35], [a, 8.35, -3.35]); q.quad('#98a4a8', [a, 8.34, -3.35], [b, 8.34, -3.35], [b, 8.04, -1.9], [a, 8.04, -1.9]); }
  });
  p.parasol(672.6, -195.5, 5.5, 2.4, 2.4, 0.5, '#f0efe9');
}

/** tower over the ridge: roof with a dormer, globe and ear of corn */
function crown(p: Part, on: (x: number, z: number) => number): void {
  hull(p, RINGS['2632'], (q, l) => {
    const xs = l > 7 ? [2.1, 6.0] : [l / 2]; const w = xs.map((x): Win => ({ x, w: 1.05, lo: 31.1, hi: 32.35 })); q.wall(WALL, 0, l, 24, 33.4, w, 0, 0.2);
    for (const o of w) opening(q, o);
    q.box(WALL, -0.1, l + 0.1, 33.0, 33.2, 0, 0.12); q.box('#cfccc5', -0.2, l + 0.2, 33.2, 33.36, 0, 0.26); q.box('metal#8c7a6a', -0.35, l + 0.35, 33.32, 33.44, 0, 0.36, true);
  });
  const [x, z] = [666.32, -203.78]; const G = 'metal#b29a55'; const D = 'metal#5b5a44';
  dormer(p, 668.6, on(668.6, -202.3) + 0.55, -202.3, Math.PI / 2 - 0.567, 1.0, 0.95, 1.6, TILE, TILE, 1, SASH);
  p.lathe('metal#8a6b55', [[0.32, 36.5], [0.3, 36.85], [0.09, 37.05], [0.07, 37.95]], x, z, 10); p.ball(G, [x, 38.4, z], 0.46, 14);
  p.curve(() => p.limb(D, [x, 38.8, z], [x, 41.5, z], 0.05, 0.02, 6));
  p.detail(0.08, () => { for (let i = 0; i < 9; i++) for (const s of [0, 1, 2, 3]) { const a = (s * Math.PI) / 2 + 0.5 + (i % 2) * 0.4; const y = 39.1 + i * 0.25; const r = 0.16 + 0.3 * Math.sin(((i + 1.2) / 10.5) * Math.PI); p.limb(D, [x, y, z], [x + Math.cos(a) * r, y + 0.42, z + Math.sin(a) * r], 0.05, 0.012, 4); } });
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(N, W, postgasse);
  p.on(W, S, wollzeile);
  // front on the square: solid behind the shops, open under the end of the terrace
  p.on(S, E, (q, l) => { floors(q, l, [2.95, 6.8, 10.7, 14.55, 18.5, 22.4, 26.4, 30.3, 34.3, 38.2, 42.1].map((x): [number, number] => [x, 1.25]), [], [12.5, 32.6], { terrace: [0, 60] }); q.wall('#a9a59c', 32, l, 0, EDGE, [{ x: 38.41, w: 6.4, lo: 0, hi: 4.2 }], 0, 0); });
  // ledge over the shops, eaves with their gutter
  p.run([N, W, S], [[0, 4.93], [0.07, 4.95], [0.09, 5.03], [0.09, 5.1], [0, 5.16]], '#8d8a85');
  p.run([N, W, S, E, BACK[1], BACK[2], BACK[3]], [[0, 24.05], [0.08, 24.1], [0.12, 24.28], [0.34, 24.42], [0.38, 24.55], [0, 24.62]], '#dddad3');
  p.run([N, W, S, E, BACK[1], BACK[2], BACK[3]], [[0.34, 24.5], [0.52, 24.52], [0.54, 24.66], [0.3, 24.7]], 'metal#9c8f82');
  pavilion(p);

  const list = FACES as V3[][];
  const flat = list.filter((f) => f.every((v) => v[2] < 6)); const roofs = list.filter((f) => !flat.includes(f) && f.some((v) => v[2] > 25));
  const on = (x: number, z: number): number => roofAt(roofs, x, z);
  const ring: Pt2[] = [N, W, S, ...BACK]; const dark = roofs.slice(-3);
  roof(p, roofs, 24.0, (f, k) => (k > 0.1 ? (dark.includes(f) ? OLD : TILE) : undefined), 'slab#a7a59f', '#d9d6cf', [ring]);
  crown(p, on);
  // dormers in two rows; ry turns them to the fronts
  const ry = (a: Pt2, b: Pt2): number => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  const set = (a: Pt2, b: Pt2, s: number, d: number, m: Mat, w = 0.95): void => { const [x, z] = along(a, b, s, -d); dormer(p, x, on(x, z) + 0.35, z, ry(a, b), w, 0.95, 1.5, m, m, 1, SASH); };
  [7.6, 13, 18.4, 23.8, 29.2, 35.2, 41].forEach((s, i) => set(S, E, s, 1.5, i > 4 ? OLD : TILE)); [10.3, 15.8, 24.6, 32, 38].forEach((s, i) => set(S, E, s, 3.6, i > 2 ? OLD : TILE));
  for (const [s, d] of [[19.6, 1.6], [26.3, 1.6], [22.8, 3.5]]) set(W, S, s, d, TILE);
  for (const s of [19, 22.7, 27.2]) skylight(p, on, S, E, s, s + 1.2, 2.2, 3.1);
  for (const s of [6.6, 9.6, 11.9, 13.8]) skylight(p, on, W, S, s, s + 0.75, 2.8, 3.8); for (const s of [6.0, 10.8]) for (const k of [0, 1, 2]) skylight(p, on, W, S, s + k * 0.95, s + 0.88 + k * 0.95, 0.9, 2.1);
  // long bands of studio windows over the Postgasse
  for (const [a, b] of [[6, 13], [15.4, 29], [31.6, 43.4]]) for (let s = a; s < b - 0.9; s += 1.02) skylight(p, on, N, W, s, s + 0.94, 0.5, 2.3, 'metal#a4a9a8');
  for (const s of [8, 12.5, 18, 22.4, 26.8, 34, 38.4, 42]) skylight(p, on, N, W, s, s + 0.7, 3.4, 4.3);
  // flat-topped dormers and glass on the side to the court
  p.on([645.08, -199.79], [653.58, -235.8], (q) => { for (const [a, b] of [[5.5, 14.2], [23.4, 31.6]]) { q.box('seam#9aa09e', a, b, 26, 29.1, -4.6, -1.5, true); for (let x = a + 0.9; x < b - 0.5; x += 1.7) q.pane({ x, w: 1.4, lo: 27.1, hi: 28.7 }, -1.48, SASH, 2, 0, 0.07); } });
  // chimneys: long low walls along the ridges
  const rows: Array<[number, number, number, number, [Pt2, Pt2]]> = [[638.6, -198, 4.3, 0.55, [N, W]], [642.6, -212, 5.2, 0.55, [N, W]], [643.9, -219.5, 3.5, 0.55, [N, W]], [645.8, -229.5, 4, 0.55, [N, W]], [642.8, -195, 2.6, 0.6, [W, S]], [649, -192.4, 4.8, 0.6, [W, S]], [655.4, -189.4, 4.2, 0.6, [W, S]], [659.6, -188.8, 1.6, 0.8, [S, E]], [663.9, -195.6, 7.4, 0.55, [S, E]], [673.6, -209.4, 4.6, 0.55, [S, E]], [677.6, -217, 1.8, 0.9, [S, E]]];
  for (const [x, z, w, d, [a, b]] of rows) p.chimney(x, z, on(x, z) - 0.6, 31.9, w, d, ry(a, b), '#dcd8cf');

  // north end, courtyard, the lower house towards the convent and the low buildings in the court
  const plain = { wall: '#dcd9d2', sash: SASH, bay: 3.4, rows: ROWS.map(([a, b], i): [number, number, number] => [i ? a : 5.9, b, 1.15]), top: 24.6, trim: undefined };
  for (let i = 0; i + 1 < BACK.length; i++) p.on(BACK[i], BACK[i + 1], (q, l) => {
    if (i === 3) {
      // Bäckerstraße crosses both walls below the first floor. The
      // carriageway and pavement already run through in the street mesh.
      q.wall(plain.wall, 0, l, 0, EDGE, [{ x: 7.59, w: 6.4, lo: 0, hi: 4.2 }], 0, 0);
      floors(q, l, [[1.9, 1.15], [5.7, 1.15], [9.6, 1.15]], [], []);
    } else if (l > 3) plainRows(q, l, { ...plain, rows: [[1.0, 3.2, 1.4], ...plain.rows] });
    else q.wall(plain.wall, 0, l, 0, 24.6, [], 0, 0);
  });
  const jamb = (d: number): [Pt2, Pt2] => [along(S, E, 38.41 + d, 0), along(BACK[3], BACK[4], 7.59 - d, 0)];
  const [a, b] = jamb(-3.2), [c, d] = jamb(3.2);
  for (const [start, end] of [[a, b], [d, c]]) p.on(start, end, (q, l) => {
    q.flat('#918d85', 0, l, -0.25, 0.9, 0);
    q.flat('#c8c6bc', 0, l, 0.9, 4.2, 0);
    q.box('#99978d', 0, l, 0.87, 0.95, 0, 0.055);
  });
  const soffit = ([x, z]: Pt2): V3 => [x, 4.2, z];
  p.quad('#aaa8a0', soffit(a), soffit(b), soffit(d), soffit(c));
  const end: Pt2[] = [[644.02, -245.11], [643.09, -241.33], [653.58, -235.8], [655.03, -241.27]];
  const small: V3[][] = [[[648.45, -238.49, 29.73], [649.14, -241.08, 29.73], [645.3, -244.66, 26.29], [644.02, -245.11, 25.28], [643.09, -241.33, 25.33]], [[649.14, -241.08, 29.73], [654.72, -241.37, 25.77], [645.3, -244.66, 26.29]], [[653.58, -235.8, 25.53], [655.03, -241.27, 25.53], [654.72, -241.37, 25.77], [649.14, -241.08, 29.73], [648.45, -238.49, 29.73]]];
  hull(p, end, (q, l, i) => { if (i === 1) return; plainRows(q, l, { ...plain, rows: [[1.0, 3.2, 1.2], ...plain.rows], bay: 3.9, top: 25.2 }); }); roof(p, small, 25.0, () => TILE, 'slab#a7a59f', '#d9d6cf', [end]);
  for (const [id, y] of [['2638', 4.75]] as const) { hull(p, RINGS[id], (q, l) => plainRows(q, l, { wall: '#c9c5bb', sash: SASH, bay: 3, rows: [[1.0, 3.0, 1.6]], top: y - 0.1 })); p.volume(RINGS[id], y - 0.2, y, 'seam#87908f', '#bdb9b0'); }
  const shed: Pt2[] = [[656.39, -246.41], [653.58, -235.8], [664.95, -229.37], [671.23, -238.38]]; hull(p, shed, (q, l) => q.wall('#c9c5bb', 0, l, 0, 4.6, [], 0, 0)); p.volume(shed, 4.5, 4.65, 'slab#a29f96', '#bdb9b0');
  return done('dominikanerhof', p, data, 'context-2636', 0.35);
};
