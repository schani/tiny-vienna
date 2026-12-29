import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { leaf } from '../../heroes/ringOrnament';
import { spot } from '../arkaden/kit';
import { stamp } from '../palais-ephrussi/kit';
import { BRICK, bricks, casement, COPPER, panel } from './storeys';
import { courses, DARK, PALE, pierced, pillar, rays, TRIM, type Ogive } from './stone';

/** The cut-back corner towards the City Hall: two steep arches on one painted column, a square storey, on it a polygonal bay with a copper spire. After "Felderstraße 04". */

const BLUE = '#2f4f93';
const RED = '#c23a44';
const SKY = '#a9cfd8';
const MILK = '#e2dcc4';
/** paint of the column in 2009, from the capital down */
const BANDS: Array<[number, Mat]> = [[0.16, SKY], [0.2, MILK], [0.17, BLUE], [0.17, RED], [0.62, MILK], [0.17, BLUE], [0.17, RED], [0.2, MILK], [0.2, SKY], [0.2, MILK], [0.17, BLUE], [0.17, RED], [0.62, MILK], [0.17, BLUE], [0.17, RED], [0.2, MILK], [0.2, SKY], [0.35, MILK]];

/** `k` = corner, `wa` → `k` and `k` → `sb` its two fronts */
export function corner(p: Part, wa: Pt2, k: Pt2, sb: Pt2): void {
  const lw = Math.hypot(k[0] - wa[0], k[1] - wa[1]);
  const ls = Math.hypot(sb[0] - k[0], sb[1] - k[1]);
  for (const [a, b, l, x] of [[wa, k, lw, lw - 2.72], [k, sb, ls, 2.72]] as const) p.on(a, b, (q) => {
    const o: Ogive = { x, r: 1.64, s: 7.0, h: 2.75 };
    const west = a === wa;
    pierced(q, DARK, 0, l, 7.0, 11.25, [o], 0, 1.1, TRIM, true, 10);
    q.quad(TRIM, west ? [x + 1.64, 7, -1.1] : [0, 7, -1.1], west ? [l, 7, -1.1] : [x - 1.64, 7, -1.1], west ? [l, 7, 0] : [x - 1.64, 7, 0], west ? [x + 1.64, 7, 0] : [0, 7, 0]);
    rays(q, o, 7, 1.4, 2.6, 11.1, false);
    courses(q, 0.02, l - 0.02, 7.05, 11.15, { worn: [west ? l : 0], arches: [{ ...o, ring: 1.1 }] });
    // impost on the side of the house
    const e = west ? 0 : l; q.box(TRIM, Math.min(e, west ? x - 1.64 : x + 1.64) , Math.max(e, west ? x - 1.64 : x + 1.64) + 0.001, 0.1, 7.0, -1.1, 0);
    q.box(PALE, west ? 0 : x + 1.64 - 0.14, west ? x - 1.64 + 0.14 : l, 6.8, 7.0, -1.1, 0.12, true);
    // square storey
    const w = { x, w: 1.35, lo: 12.25, hi: 15.3 };
    q.wall(DARK, 0, l, 11.2, 16.4, [w], 0, 0.34);
    courses(q, 0.02, l - 0.02, 12.15, 15.68, { wins: [{ ...w, w: 1.85, lo: 12, hi: 15.75 }], worn: [west ? l : 0], h: 0.44 });
    casement(q, x, 1.35, 12.25, 15.3);
    for (const t of [-1, 1]) q.box(TRIM, x + t * 0.8 - 0.12, x + t * 0.8 + 0.12, 12.1, 15.3, 0, 0.05);
    q.prism(TRIM, [[x - 0.92, 15.3], [x + 0.92, 15.3], [x + 1.04, 15.78], [x - 1.04, 15.78]], 0, 0.1); q.box(TRIM, x - 0.2, x + 0.2, 15.3, 15.86, 0, 0.14);
    // parapet: stone at the corner, three balusters, bricks, two balusters at the wall
    const at = (u: number): number => (west ? l - u : u);
    const seg = (u: number, v: number, f: (c: number, d: number) => void) => f(Math.min(at(u), at(v)), Math.max(at(u), at(v)));
    seg(0, 0.75, (c, d) => q.box(TRIM, c, d, 16.45, 17.25, -0.3, 0, true));
    seg(1.6, 3.3, (c, d) => { q.box(BRICK, c, d, 16.45, 17.25, -0.3, 0, true); });
    seg(3.95, l, (c, d) => q.box(TRIM, c, d, 16.45, 17.25, -0.3, 0, true));
    for (const u of [0.92, 1.18, 1.44, 3.47, 3.77]) stamp(q, 'corner baluster', at(u), 16.45, -0.15, (g) => g.lathe('#bdb3a0', [[0.11, 0], [0.11, 0.08], [0.06, 0.13], [0.1, 0.3], [0.09, 0.4], [0.05, 0.6], [0.09, 0.7], [0.1, 0.8]], 0, 0, 10));
    q.box(TRIM, 0, l, 17.25, 17.45, -0.36, 0.08, true);
  });
  const mid: Pt2 = [k[0] + ((wa[0] - k[0]) / lw) * 0.55 + ((sb[0] - k[0]) / ls) * 0.55, k[1] + ((wa[1] - k[1]) / lw) * 0.55 + ((sb[1] - k[1]) / ls) * 0.55];
  const ry = Math.atan2(k[1] - sb[1], sb[0] - k[0]);
  pillar(p, mid[0], mid[1], 7.0, ry, BANDS);
  // letters round the shaft, read from the corner
  const letters = new Part();
  for (const y of [4.69, 2.51]) [...'MUSA'].forEach((c, i) => { const g = new Part(); g.text('#20242c', c, 0, y, 0.4, 0.425, 0.012); letters.add(g, 0, 0, 0, (i - 1.5) * 0.6); });
  p.add(letters, mid[0], 0, mid[1], ry - Math.PI / 4);
  // terrace behind the parapet
  const back = spot(wa, k, 0, 0);
  const inner: Pt2 = [wa[0] + sb[0] - k[0], wa[1] + sb[1] - k[1]];
  p.up(PALE, [back[0], 16.46, back[1]], [k[0], 16.46, k[1]], [sb[0], 16.46, sb[1]]); p.up(PALE, [back[0], 16.46, back[1]], [sb[0], 16.46, sb[1]], [inner[0], 16.46, inner[1]]);
  bay(p, wa, k, sb, lw, ls);
}

/** three-sided brick bay, 0.8 m inside the parapet, and its spire */
function bay(p: Part, wa: Pt2, k: Pt2, sb: Pt2, lw: number, ls: number): void {
  const at = (e: number, n: number): Pt2 => [k[0] + ((sb[0] - k[0]) / ls) * e + ((wa[0] - k[0]) / lw) * n, k[1] + ((sb[1] - k[1]) / ls) * e + ((wa[1] - k[1]) / lw) * n];
  const [O, C] = [0.8, 1.85];
  const ring: Pt2[] = [at(O, lw), at(O, O + C), at(O + C, O), at(ls, O)];
  const wins = [1.12, 1.4, 1.12];
  for (let i = 0; i < 3; i++) p.on(ring[i], ring[i + 1], (q, l) => {
    const [x, w] = [i === 1 ? l / 2 : i ? l * 0.52 : l * 0.48, wins[i]];
    bricks(q, 0, l, 16.4, 25.7, [{ x, w, lo: 17.45, hi: 25.0 }], 0.24);
    q.box(BRICK, x - w / 2, x + w / 2, 20.3, 22.4, -0.4, -0.1);
    casement(q, x, w, 17.5, 20.35, -0.22); casement(q, x, w, 22.35, 25.0, -0.22); panel(q, x, w, 20.6, 22.2, true, -0.04);
    q.box(TRIM, x - w / 2 - 0.04, x + w / 2 + 0.04, 22.2, 22.36, -0.3, 0.07); q.box(TRIM, x - w / 2, x + w / 2, 20.35, 20.6, -0.3, 0);
    q.box(TRIM, x - w / 2 - 0.05, x + w / 2 + 0.05, 25.0, 25.25, -0.2, 0.04);
  });
  // leaf capitals on the edges carry the cornice
  ring.forEach((c, i) => stamp(p, `bay capital${i}`, c[0], 0, c[1], (q) => { q.lathe(TRIM, [[0.2, 24.75], [0.24, 24.8], [0.22, 24.9], [0.3, 25.35], [0.46, 25.6]], 0, 0, 10); q.detail(0.1, () => { for (let j = 0; j < 8; j++) { const g = new Part(); leaf(g, TRIM, [0, 24.9], [0, 25.4], 0.24, 0.26, 0.16); if (j % 2) leaf(g, TRIM, [0, 25.15], [0, 25.65], 0.22, 0.38, 0.16); q.add(g, 0, 0, 0, (j * Math.PI) / 4); } }); }));
  p.run(ring, [[0, 25.25], [0.1, 25.3], [0.1, 25.55], [0.2, 25.62], [0.3, 25.85], [0.46, 26.1], [0.46, 26.25], [0, 26.35]], TRIM);
  p.run(ring, [[0.05, 26.3], [0.05, 26.95]], BRICK);
  p.run(ring, [[0.05, 26.9], [0.3, 26.95], [0.32, 27.15], [0.2, 27.2], [-0.05, 27.45]], COPPER);
  // copper: battered box with slit windows, two smaller stages, needle, four blades
  const shell = (o: number, c: number): Pt2[] => [at(o, lw), at(o, o + c), at(o + c, o), at(ls, o)];
  const stage = (a: Pt2[], y0: number, b: Pt2[], y1: number) => { for (let i = 0; i < 3; i++) p.quad(COPPER, [a[i][0], y0, a[i][1]], [a[i + 1][0], y0, a[i + 1][1]], [b[i + 1][0], y1, b[i + 1][1]], [b[i][0], y1, b[i][1]]); };
  const [a, b] = [shell(O + 0.05, C), shell(O + 0.3, C - 0.15)];
  stage(a, 27.4, b, 29.0);
  const roof = at(ls, lw);
  const top = (r: Pt2[], y: number, m: Mat = COPPER) => { for (let i = 0; i < 3; i++) p.up(m, [r[i][0], y, r[i][1]], [r[i + 1][0], y, r[i + 1][1]], [roof[0], y, roof[1]]); };
  top(b, 29.0); top(ring, 26.9);
  p.on(at(O + 0.17, O + 0.17 + C - 0.1), at(O + 0.17 + C - 0.1, O + 0.17), (q, l) => { q.box(COPPER, l / 2 - 0.34, l / 2 + 0.34, 27.6, 28.95, -0.3, 0.1); q.pane({ x: l / 2, w: 0.42, lo: 27.75, hi: 28.8 }, 0.11, '#7c5a33', 1, 2, 0.05); });
  for (const [u, v] of [[at(O + 0.17, lw), at(O + 0.17, O + C)], [at(O + C, O + 0.17), at(ls, O + 0.17)]]) p.on(u, v, (q, l) => q.pane({ x: l / 2, w: 0.34, lo: 27.75, hi: 28.7 }, 0.06, '#7c5a33', 1, 2, 0.05));
  p.detail(0.05, () => { for (let i = 0; i < 4; i++) p.limb(COPPER, [a[i][0], 27.4, a[i][1]], [b[i][0], 29.0, b[i][1]], 0.04, 0.04, 5); });
  // upper stages on the axis of the corner
  const c = at(2.55, 2.55);
  const oct = (o: Pt2, r: number): Pt2[] => Array.from({ length: 8 }, (_, i): Pt2 => { const g = ((i + 0.5) * Math.PI) / 4; return [o[0] + Math.cos(g) * r, o[1] + Math.sin(g) * r]; });
  const drum = (o: Pt2, r0: number, y0: number, r1: number, y1: number) => { const [f, g] = [oct(o, r0), oct(o, r1)]; for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; const v = (q: Pt2, y: number): V3 => [q[0], y, q[1]]; p.quad(COPPER, v(f[j], y0), v(f[i], y0), v(g[i], y1), v(g[j], y1)); } };
  drum(c, 1.55, 28.95, 1.4, 30.3); drum(c, 1.4, 30.3, 0.95, 30.6); drum(c, 0.95, 30.6, 0.82, 32.2); drum(c, 0.82, 32.2, 0.3, 33.0); drum(c, 0.16, 32.8, 0.03, 35.0);
  p.detail(0.06, () => { for (const [e, y0, y1] of [[1.5, 29.0, 31.6], [1.0, 30.4, 32.7]]) for (const g of [0, 1, 2, 3]) { const t = ((g + 0.5) * Math.PI) / 2; p.limb(COPPER, [c[0] + Math.cos(t) * e, y0, c[1] + Math.sin(t) * e], [c[0] + Math.cos(t) * e * 0.97, y1, c[1] + Math.sin(t) * e * 0.97], 0.05, 0.03, 5); } });
}

/** wall of the memorial in the corner: fluted pilasters, dark tablet with gilt lettering, block with oak leaves; the armoured man himself is left out */
export function memorial(p: Part, x: number): void {
  const bronze = '#4a4338';
  for (const s of [-1, 1]) {
    p.box(PALE, x + s * 1.0 - 0.36, x + s * 1.0 + 0.36, 1.45, 4.95, 0, 0.12);
    p.detail(0.05, () => { for (const e of [-0.18, 0, 0.18]) p.box('#8f8672', x + s * 1.0 + e - 0.045, x + s * 1.0 + e + 0.045, 1.65, 4.75, 0.115, 0.125); });
    stamp(p, 'memorial capital', x + s * 1.0, 4.95, 0, (q) => { q.box(PALE, -0.42, 0.42, 0.52, 0.66, 0, 0.3); q.box(TRIM, -0.36, 0.36, 0, 0.54, 0, 0.13); q.detail(0.08, () => { for (const e of [-0.27, -0.09, 0.09, 0.27]) leaf(q, TRIM, [e, 0.02], [e * 1.15, 0.36], 0.2, 0.12, 0.12); for (const e of [-0.18, 0.18]) leaf(q, TRIM, [e, 0.2], [e * 1.4, 0.54], 0.22, 0.15, 0.13); }); });
  }
  p.box('#3f3b36', x - 1.66, x + 1.66, 5.7, 7.2, 0, 0.12); p.box('#5c5850', x - 1.48, x + 1.48, 5.92, 7.0, 0.12, 0.15);
  p.detail(0.06, () => { p.dentils('#2f2c28', x - 1.58, x + 1.58, 7.02, 7.12, 0.12, 0.19, 0.16); p.dentils('#2f2c28', x - 1.58, x + 1.58, 5.8, 5.9, 0.12, 0.19, 0.16); });
  ['DER WEHRMANN WIENS GEMAHNE AN DIE ZEIT', 'DA UNERSCHOEPFLICH WIE DES KRIEGES LEID', 'DIE LIEBE WAR UND DIE BARMHERZIGKEIT'].forEach((t, i) => p.text('metal#c9a452', t, x, 6.74 - i * 0.32, 0.136, 0.15, 0.012, 5.6, true));
  // block with oak leaves
  p.box(PALE, x - 0.68, x + 0.68, 0.2, 0.36, 0, 1.1, true); p.box(bronze, x - 0.58, x + 0.58, 0.36, 1.42, 0, 0.98, true); p.box(bronze, x - 0.62, x + 0.62, 1.36, 1.46, 0, 1.02, true);
  p.detail(0.08, () => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const y = 0.44 + i * 0.23; leaf(p, '#5d5547', [x + s * 0.03, y], [x + s * (0.5 - (i % 2) * 0.05), y + 0.16], 0.34, 0.98, 0.05, s * 0.12); leaf(p, '#5d5547', [x + s * 0.08, y - 0.03], [x + s * 0.36, y - 0.07 + 0.02 * i], 0.24, 0.98, 0.04, -s * 0.1); } p.limb('#5d5547', [x, 0.4, 0.99], [x, 1.35, 0.99], 0.025, 0.018, 6); });
}
