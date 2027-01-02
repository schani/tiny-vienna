import type { Pt2 } from '../../types';
import { bays, corinthian, joints, lines, pilaster } from './eastKit';
import { offset, Part, type Mat, type V3, type Win } from './iconicKit';
import { rosette } from './ringOrnament';

/** Hotel Imperial, Kärntner Ring 16 */

const WHITE = '#eeece6';
const PLAIN = '#e9e6de';
const CREAM = '#ead9a4';
const PANEL = '#e0cb8c';
const LINE = '#cbc7bc';
const SOCLE = '#cfcabd';
const FRAME = '#f3f1ec';
const PANE = '#44525b';
const IRON = '#59615d';
const COPPER = '#8dbfae';
const ROOF = 'seam#aeb8bb';
const LEAD = '#9fa8aa';

/** heights over the pavement: string courses, main cornice with its balcony, eaves */
const FOOT = 0.2;
const A = 4.5;
const B = 9.4;
const C = 15.7;
const D = 21.5;
const E = 25.7;
const TOP = 34.6;

const NE: Pt2 = [257, 543.8];
const NW: Pt2 = [210.8, 528.1];
const SW: Pt2 = [206.6, 540.8];
const SE: Pt2 = [252.6, 556.1];
/** corners in the south */
const W1: Pt2 = [195.7, 572.9];
const E1: Pt2 = [242.1, 588.6];

const mix = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const dist = (a: Pt2, b: Pt2) => Math.hypot(b[0] - a[0], b[1] - a[1]);

interface Bays {
  /** windows that share a frame */
  groups: number[][];
  /** wide pilasters: middle and width */
  piers: Pt2[];
  wall: Mat;
  ground?: Win[];
  w?: number;
}

const cornice = (y: number): Pt2[] => [[0.04, D + 2.35], [0.14, D + 2.42], [0.14, D + 2.7], [0.26, D + 2.8], [0.26, D + 3.3], [1.05, D + 3.45], [1.1, y - 0.18], [1.25, y - 0.02], [0, y]];
const course = (y: number, d: number): Pt2[] => [[0.02, y - 0.55], [0.08, y - 0.5], [0.08, y - 0.34], [d * 0.6, y - 0.18], [d, y - 0.12], [d, y], [0, y + 0.04]];

function band(p: Part, x0: number, x1: number, y: number, z: number, d = 0.3, dentil = true) {
  p.run([[x0, z], [x1, z]], course(y, d), WHITE);
  if (dentil) p.dentils(WHITE, x0, x1, y - 0.33, y - 0.2, z, z + d * 0.6, 0.34, 0.18);
}

const panelOf = (o: Bays) => (o.wall === WHITE ? PLAIN : PANEL);

/** storey with tall windows between small pilasters under a common hood */
function noble(p: Part, x0: number, x1: number, z: number, y: number, o: Bays, crest: boolean) {
  const w = o.w ?? 1.4;
  const panel = panelOf(o);
  const wins = o.groups.flat().map((x): Win => ({ x, w, lo: y + 1.3, hi: y + 4.35 }));
  p.wall(o.wall, x0, x1, y, y + 5.8, wins, z);
  p.box(WHITE, x0, x1, y + 1.12, y + 1.3, z, z + 0.14);
  p.box(PLAIN, x0, x1, y, y + 0.3, z, z + 0.1);
  for (const q of wins) p.pane(q, z - 0.27, FRAME, 2, 3, 0.09, PANE);
  for (const g of o.groups) {
    const [a, b] = [g[0] - w / 2, g[g.length - 1] + w / 2];
    p.box(panel, a, b, y + 0.42, y + 1.02, z, z + 0.04);
    for (const c of [a - 0.2, ...g.slice(1).map((x, i) => (x + g[i]) / 2), b + 0.2]) {
      p.box(WHITE, c - 0.2, c + 0.2, y + 0.3, y + 1.12, z, z + 0.12);
      p.box(WHITE, c - 0.15, c + 0.15, y + 1.3, y + 4.05, z, z + 0.1);
      p.box(WHITE, c - 0.19, c + 0.19, y + 4.05, y + 4.35, z, z + 0.17);
    }
    p.box(WHITE, a - 0.4, b + 0.4, y + 4.35, y + 4.72, z, z + 0.14);
    p.hood(WHITE, (a + b) / 2, (b - a) / 2 + 0.45, y + 4.72, z, 0, 0.34);
    if (!crest) continue;
    const c = (a + b) / 2;
    p.arc(panel, c, y + 5, 0, 0.34, z, z + 0.16, 0, Math.PI, 5);
    for (const s of [-1, 1]) p.prism(panel, s > 0 ? [[c + 0.3, y + 4.95], [c + 1, y + 4.95], [c + 0.4, y + 5.2]] : [[c - 0.4, y + 5.2], [c - 1, y + 4.95], [c - 0.3, y + 4.95]], z, z + 0.1);
  }
  for (const [x, pw] of o.piers) {
    p.box(WHITE, x - pw * 0.6, x + pw * 0.6, y, y + 1.3, z, z + 0.26);
    pilaster(p, WHITE, x, pw, y + 1.3, y + 5.35, z, 0.2, 'corinthian');
    p.box('#dddad1', x - pw * 0.28, x + pw * 0.28, y + 1.9, y + 4.1, z + 0.2, z + 0.205);
  }
}

/** everything up to the balcony on the main cornice */
function lower(p: Part, x0: number, x1: number, z: number, o: Bays, eave = E) {
  const w = o.w ?? 1.4;
  const all = o.groups.flat();
  const ground = o.ground ?? o.groups.map((g): Win => ({ x: (g[0] + g[g.length - 1]) / 2, w: 1.4, lo: 1.35, hi: 3.85 }));
  p.wall(PLAIN, x0, x1, FOOT, A, ground, z);
  p.box(SOCLE, x0, x1, FOOT, 1.05, z, z + 0.1);
  joints(p, LINE, x0, x1, 1.05, A - 0.2, 0.55, z, ground);
  for (const q of ground) p.pane(q, z - 0.27, '#6d5b4e', 2, 0, 0.09, PANE);
  p.box(WHITE, x0, x1, A - 0.18, A + 0.06, z, z + 0.24);

  const mezz = (o.ground ? all : o.groups.map((g) => (g[0] + g[g.length - 1]) / 2)).map((x): Win => ({ x, w: 1.35, lo: A + 1.1, hi: A + 3.75 }));
  p.wall(PLAIN, x0, x1, A, B, mezz, z);
  p.courses(PLAIN, x0, x1, A + 0.15, B - 0.6, z, 0.09, 0.62, mezz.map((q) => ({ ...q, w: q.w + 0.44, hi: q.hi + 0.25, lo: q.lo - 0.15 })));
  for (const q of mezz) {
    p.pane(q, z - 0.27, FRAME, 2, 3, 0.08, PANE);
    p.surround(WHITE, q, z, 0.2, 0.12, 0.15);
  }
  band(p, x0, x1, B, z, 0.45);

  noble(p, x0, x1, z, B, o, true);
  band(p, x0, x1, C, z, 0.4, false);
  noble(p, x0, x1, z, C, o, false);
  band(p, x0, x1, D, z, 0.34);

  const low = all.map((x): Win => ({ x, w: w - 0.2, lo: D + 0.45, hi: D + 2.2 }));
  p.wall(PLAIN, x0, x1, D, E - 0.1, low, z);
  for (const q of low) {
    p.pane(q, z - 0.27, FRAME, 2, 0, 0.08, PANE);
    for (const s of [-1, 1]) p.box(WHITE, q.x + s * (w / 2 + 0.14) - 0.2, q.x + s * (w / 2 + 0.14) + 0.2, D + 0.1, D + 2.35, z, z + 0.1);
  }
  const stops = [x0, ...low.flatMap((q) => [q.x - w / 2 - 0.42, q.x + w / 2 + 0.42]), x1];
  for (let i = 0; i < stops.length; i += 2) if (stops[i + 1] - stops[i] > 0.5) p.box(panelOf(o), stops[i] + 0.12, stops[i + 1] - 0.12, D + 0.45, D + 2.15, z, z + 0.05);
  for (const [x, pw] of o.piers) p.box(WHITE, x - pw / 2, x + pw / 2, D + 0.05, D + 2.35, z, z + 0.16);
  // cornice on scrolled brackets
  p.run([[x0, z], [x1, z]], cornice(eave), WHITE);
  p.dentils(WHITE, x0, x1, D + 2.44, D + 2.62, z + 0.1, z + 0.24, 0.32, 0.18);
  for (const x of bays(x0, x1, Math.round((x1 - x0) / 0.78))) {
    p.box(WHITE, x - 0.13, x + 0.13, D + 3.1, D + 3.45, z + 0.2, z + 0.92);
    p.box(WHITE, x - 0.13, x + 0.13, D + 2.82, D + 3.1, z + 0.2, z + 0.5);
  }
}

/** iron balcony rail with scrollwork */
function rail(p: Part, x0: number, x1: number, y: number, z: number) {
  p.railing(IRON, x0, x1, y, 0.95, z, 0.42, 0.035);
  for (const x of bays(x0, x1, Math.round((x1 - x0) / 0.84))) p.arc(IRON, x, y + 0.45, 0.14, 0.19, z - 0.01, z + 0.01, 0, Math.PI * 2, 6);
}

/** the two storeys above the balcony: bays between giant pilasters; blind bays carry panels instead of glass */
function upper(p: Part, x0: number, x1: number, z: number, axes: number[], piers: Pt2[], blind: number[], round: Pt2[] = []) {
  const wins = axes.flatMap((x, i): Win[] => (blind.includes(i) ? [] : [{ x, w: 1.15, lo: E + 0.35, hi: E + 2.1 }, { x, w: 1.15, lo: E + 3.75, hi: E + 5.75 }]));
  p.wall(PLAIN, x0, x1, E - 0.1, E + 3, wins.filter((q) => q.lo < E + 3), z);
  p.wall(PLAIN, x0, x1, E + 3, E + 6.6, wins.filter((q) => q.lo > E + 3), z);
  for (const [i, x] of axes.entries()) {
    for (const [lo, hi] of [[E + 0.35, E + 2.1], [E + 3.75, E + 5.75]]) {
      const q: Win = { x, w: 1.15, lo, hi };
      if (blind.includes(i)) p.box(WHITE, x - 0.55, x + 0.55, lo, hi, z, z + 0.04);
      else p.pane(q, z - 0.27, FRAME, 2, 3, 0.08, PANE);
      p.surround(WHITE, q, z, 0.14, 0.08, lo > E + 3 ? 0.14 : 0);
    }
    p.hood(WHITE, x, 0.82, E + 2.4, z, 0, 0.3);
    p.box(WHITE, x - 0.72, x + 0.72, E + 2.85, E + 3.45, z, z + 0.06);
    p.box(LINE, x - 0.56, x + 0.56, E + 2.96, E + 3.34, z + 0.06, z + 0.065);
  }
  for (const [x, w] of piers) pilaster(p, WHITE, x, w, E, E + 6.6, z, 0.22, 'corinthian');
  for (const [x, r] of round) corinthian(p, WHITE, x, z + 0.42, E, E + 6.6, r, false, 9);
}

/** crowning cornice with a copper gutter */
function crown(p: Part, path: Pt2[]) {
  const y = E + 6.6;
  p.run(path, [[0.22, y], [0.22, y + 0.3], [0.28, y + 0.34], [0.28, y + 0.95], [0.42, y + 1.05], [0.42, y + 1.25], [0.85, y + 1.5], [0.95, y + 1.75], [1.3, y + 2], [1.36, y + 2.16]], WHITE);
  p.run(path, [[1.36, y + 2.16], [1.4, y + 2.3], [0, y + 2.42]], COPPER);
  const o = offset(path, 0, false);
  for (let i = 0; i + 1 < o.length; i++)
    p.on(o[i], o[i + 1], (q, l) => {
      if (l < 1) return;
      q.dentils(WHITE, 0, l, y + 1.06, y + 1.24, 0.4, 0.62, 0.36, 0.2);
      for (const x of bays(0, l, Math.round(l / 2.5))) q.box(COPPER, x - 0.07, x + 0.07, y + 2.3, y + 2.62, 1.2, 1.36);
    });
}

/** portal storey under the balcony: arch and tall side lights, four caryatids, glass roof */
/** upright oval window in a moulded frame */
function oval(p: Part, x: number, y: number, rx: number, ry: number, z: number) {
  const at = (a: number, k: number, d: number): V3 => [x + Math.cos(a) * (rx + k), y + Math.sin(a) * (ry + k), z + d];
  const ring = lines(0, 2 * Math.PI, 24);
  ring.slice(0, -1).forEach((a, i) => {
    const b = ring[i + 1];
    p.tri(PANE, [x, y, z + 0.02], at(a, 0, 0.02), at(b, 0, 0.02));
    for (const [k0, d0, k1, d1] of [[0, 0.02, 0, 0.1], [0, 0.1, 0.06, 0.13], [0.06, 0.13, 0.15, 0.1], [0.15, 0.1, 0.17, 0]]) p.quad(k0 || k1 ? WHITE : '#6d5b4e', at(a, k0, d0), at(a, k1, d1), at(b, k1, d1), at(b, k0, d0));
  });
}

function portal(p: Part, c: number, z: number) {
  const canopy = 5.0;
  for (const x of [-7, -3.25, 3.25, 7]) {
    p.box(WHITE, c + x - 0.5, c + x + 0.5, FOOT, canopy + 0.2, z, z + 0.42);
    p.box(WHITE, c + x - 0.5, c + x + 0.5, canopy + 0.2, 7.95, z, z + 0.12);
    p.box(WHITE, c + x - 0.42, c + x + 0.42, 7.85, 8.05, z, z + 0.75);
    p.prism(WHITE, [[c + x - 0.3, 8.05], [c + x + 0.3, 8.05], [c + x + 0.34, B - 0.25], [c + x - 0.34, B - 0.25]], z, z + 0.7);
    p.box(WHITE, c + x - 0.34, c + x + 0.34, 8.65, B - 0.25, z + 0.7, z + 1.5);
  }
  p.arc(WHITE, c, 6.35, 1.62, 1.85, z, z + 0.18, 0, Math.PI, 12);
  p.arc(PLAIN, c, 6.35, 1.85, 2.25, z, z + 0.08, 0, Math.PI, 12);
  for (const a of bays(0, Math.PI, 13)) rosette(p, WHITE, c + Math.cos(a) * 2.05, 6.35 + Math.sin(a) * 2.05, z + 0.08, 0.13);
  for (const s of [-1, 1]) {
    oval(p, c + s * 5.05, 6.75, 0.66, 0.95, z);
    p.box(WHITE, c + s * 5.1 - 1.35, c + s * 5.1 + 1.35, 8.25, 8.55, z, z + 0.14);
  }
  p.box(WHITE, c - 2.7, c + 2.7, 8.65, 8.9, z, z + 0.14);

  const [w, d] = [5.85, 5];
  p.box('glass#8b9797', c - w, c + w, canopy, canopy + 0.06, z + 0.4, z + d);
  p.box('#4b443a', c - w, c + w, canopy - 0.22, canopy - 0.16, z + 0.4, z + d);
  for (const [a, b, e, f] of [[c - w - 0.06, c + w + 0.06, z + d, z + d + 0.12], [c - w - 0.12, c - w, z + 0.3, z + d + 0.12], [c + w, c + w + 0.12, z + 0.3, z + d + 0.12]]) {
    p.box('glow#f1ecd8', a, b, canopy - 0.2, canopy + 0.3, e, f, true);
    p.box('metal#a98d4e', a - 0.02, b + 0.02, canopy + 0.3, canopy + 0.38, e - 0.02, f + 0.02, true);
    p.box('metal#a98d4e', a - 0.02, b + 0.02, canopy - 0.28, canopy - 0.2, e - 0.02, f + 0.02, true);
  }
  p.text('#5d3a34', 'HOTEL IMPERIAL', c, canopy - 0.08, 0.27, z + d + 0.12, 0.02);
  for (const x of lines(c - w, c + w, 6)) p.box('metal#8f7a49', x - 0.04, x + 0.04, canopy + 0.06, canopy + 0.12, z + 0.4, z + d);
  for (const s of [-1, 1]) {
    p.lathe('metal#a98d4e', [[0.16, FOOT], [0.1, 0.5], [0.09, canopy - 0.25]], c + s * (w - 0.35), z + d - 0.35, 8);
    p.ball('glow#efe2b4', [c + s * 2.9, canopy - 0.62, z + 3], [0.5, 0.4, 0.5], 16);
  }
  // revolving door
  p.lathe('glass#5a5040', [[1.25, FOOT], [1.25, 3.3]], c, z - 0.1, 10, -Math.PI / 2, Math.PI / 2);
  p.lathe('metal#a98d4e', [[1.32, 3.3], [1.32, 3.6], [0, 3.62]], c, z - 0.1, 10, -Math.PI / 2, Math.PI / 2);
  p.box('#8d2f34', c - 1.1, c + 1.1, FOOT, FOOT + 0.02, z + 0.9, z + d + 0.6);
}

function balcony(p: Part, c: number, w: number, y: number, z: number, d: number, stone: boolean) {
  p.box(WHITE, c - w, c + w, y - 0.22, y + 0.06, z, z + d);
  p.box(WHITE, c - w - 0.1, c + w + 0.1, y - 0.06, y + 0.06, z, z + d + 0.1);
  const m = stone ? WHITE : IRON;
  const h = 0.95;
  if (stone) p.balustrade(m, c - w, c + w, y + 0.06, h, z + d - 0.14, 0.34, 0.2);
  else rail(p, c - w, c + w, y + 0.06, z + d - 0.08);
  for (const s of [-1, 1]) p.box(m, c + s * (w - 0.1) - 0.08, c + s * (w - 0.1) + 0.08, y + 0.06, y + h, z, z + d - 0.1);
}

function pediment(p: Part, c: number, z: number) {
  const [w, y, h] = [8.9, TOP + 0.1, 4.2];
  p.prism(WHITE, [[c - w, y], [c + w, y], [c, y + h]], z - 1.2, z - 0.6);
  for (const s of [-1, 1]) {
    const o = (a: number, b: number): Pt2[] => {
      const r: Pt2[] = [[c + s * (w + 0.4), y + a - 0.1], [c + s * (w + 0.4), y + b - 0.1], [c, y + h + b + 0.1], [c, y + h + a + 0.1]];
      return s > 0 ? r : r.reverse();
    };
    p.prism(WHITE, o(0, 0.55), z - 1.2, z + 0.45);
    p.prism(WHITE, o(-0.35, 0.02), z - 1.2, z - 0.1);
  }
  p.limb('#6b6e6d', [c, y + h, z - 1.5], [c, y + h + 5.2, z - 1.5], 0.07, 0.04, 5);
}

function ringFront(p: Part, l: number) {
  // seen from the Ring the front runs from the Canovagasse corner on the left to the right
  const [m0, m1] = [15.3, 33.6];
  const c = (m0 + m1) / 2;
  for (const [a, b, flip] of [[0, m0, false], [m1, l, true]] as Array<[number, number, boolean]>) {
    const at = (t: number) => (flip ? b - t : a + t);
    const groups = [3, 5.55, 9.65, 12.2].map((t) => [at(t)]).sort((u, v) => u[0] - v[0]);
    lower(p, a, b, 0, { groups, piers: [[at(0.42), 0.62], [at(1.2), 0.62], [at(7.35), 0.5], [at(7.95), 0.5], [at(14.4), 0.6]], wall: WHITE });
    const axes = Array.from({ length: 6 }, (_, i) => at(1.95 + i * 2.42));
    upper(p, a, b, 0, axes, [[at(0.5), 0.95], ...Array.from({ length: 5 }, (_, i): Pt2 => [at(3.16 + i * 2.42), 0.66])], [0]);
    // awning over the pavement café
    const [s0, s1] = [Math.min(at(1), at(14)), Math.max(at(1), at(14))];
    const v: V3[] = [[s0, 3.1, 2.6], [s1, 3.1, 2.6], [s1, 4.2, 0.1], [s0, 4.2, 0.1]];
    p.quad('cloth#6a5248', v[0], v[1], v[2], v[3]);
    p.quad('cloth#6a5248', v[1], v[0], v[3], v[2], 0.7);
    p.box('cloth#6a5248', s0, s1, 2.8, 3.1, 2.58, 2.6, true);
  }
  const z = 0.6;
  const side = [-1, 1].map((s): Win => ({ x: c + s * 5.05, w: 1.5, lo: FOOT, hi: 4.1 }));
  const arch: Win = { x: c, w: 3.2, lo: FOOT, hi: 7.95, arch: true };
  const groups = [[c - 7.2], [c - 4.2], [c - 0.95, c + 0.95], [c + 4.2], [c + 7.2]];
  lower(p, m0, m1, z, { groups, piers: [[m0 + 0.5, 0.9], [c - 5.7, 0.62], [c - 2.55, 0.62], [c + 2.55, 0.62], [c + 5.7, 0.62], [m1 - 0.5, 0.9]], wall: WHITE, ground: [] });
  // the portal replaces the two lowest storeys of the middle
  const q = new Part();
  q.wall(WHITE, m0, m1, FOOT, B - 0.5, [side[0], arch, side[1]], 0, 0.3);
  for (const o of [...side, arch]) q.pane(o, -0.12, '#6d5b4e', o === arch ? 4 : 2, 4, 0.08, '#57564e');
  p.add(q, 0, 0, z + 0.3);
  portal(p, c, z + 0.3);
  balcony(p, c, 7.5, B, z, 2, true);
  balcony(p, c, 6.2, C, z, 1.5, false);
  for (const x of [-5.6, -2.5, 2.5, 5.6]) p.box(WHITE, c + x - 0.2, c + x + 0.2, C - 0.95, C - 0.22, z, z + 1.1);
  const step = (m1 - m0 - 2) / 7;
  const cols = Array.from({ length: 6 }, (_, i): Pt2 => [m0 + 1 + step * (i + 1), 0.4]);
  upper(p, m0, m1, z - 0.35, bays(m0 + 1, m1 - 1, 7), [[m0 + 0.55, 1], [m1 - 0.55, 1]], [], cols);
  for (const [x] of cols) pilaster(p, WHITE, x, 0.6, E, E + 6.6, z - 0.35, 0.08, 'plain');
  p.box(WHITE, m0, m1, E + 6.6, TOP - 0.1, -0.5, z + 0.1);
  pediment(p, c, z);
  p.text('glow#5b6166', 'HOTEL IMPERIAL', c, E + 0.25, 0.95, z + 1.35, 0.12, 6.8);
  p.box(IRON, c - 6.8, c + 6.8, E + 0.12, E + 0.2, z + 1.3, z + 1.36);
  for (const [a, b, d] of [[0, m0, 0], [m0, m1, z], [m1, l, 0]]) rail(p, a, b, E, d + 1.12);
}

/** short sides of the main block under a gable with a half-round window */
function gableFront(p: Part, l: number) {
  const axes = bays(1.9, l - 1.9, 3);
  lower(p, 0, l, 0, { groups: axes.map((x) => [x]), piers: [[0.42, 0.62], [1.2, 0.62], [l - 1.2, 0.62], [l - 0.42, 0.62]], wall: WHITE });
  const s = (l - 3.8) / 3;
  upper(p, 0, l, 0, axes, [[0.45, 0.85], ...lines(1.9, l - 1.9, 3).map((x): Pt2 => [x, 0.66]), [l - 0.45, 0.85]], [s < 0 ? 0 : 3]);
  rail(p, -1.1, l + 0.3, E, 1.12);
  const [m, y, h] = [l / 2, TOP - 0.1, 2.75];
  p.prism(WHITE, [[0, y], [l, y], [m, y + h]], -0.4, 0);
  for (const k of [-1, 1]) {
    const o: Pt2[] = [[m + k * (l / 2 + 0.2), y], [m + k * (l / 2 + 0.2), y + 0.25], [m, y + h + 0.3], [m, y + h]];
    p.prism(WHITE, k > 0 ? o : o.reverse(), -0.45, 0.15);
  }
  p.arc(WHITE, m, y + 0.25, 0.9, 1.2, 0, 0.12, 0, Math.PI, 12);
  p.arc('glass#4c5a62', m, y + 0.25, 0, 0.9, 0, 0.03, 0, Math.PI, 12);
  for (const a of lines(0, Math.PI, 6)) p.limb(WHITE, [m, y + 0.25, 0.05], [m + Math.cos(a) * 0.88, y + 0.25 + Math.sin(a) * 0.88, 0.05], 0.03, 0.03, 4);
  p.arc(WHITE, m, y + 0.25, 0.4, 0.47, 0, 0.06, 0, Math.PI, 8);
}

function sideWing(p: Part, l: number, n = 5) {
  const groups = bays(0, l, n).map((x) => [x - 0.62, x + 0.62]);
  lower(p, 0, l, 0, { groups, piers: [], wall: CREAM, w: 0.95 }, E - 0.5);
}

export function buildHotelImperial(): Part {
  const p = new Part();
  p.on(NE, NW, ringFront);
  p.on(NW, SW, gableFront);
  p.on(SE, NE, gableFront);
  p.on(SW, W1, (q, l) => sideWing(q, l));
  p.on(W1, E1, (q, l) => sideWing(q, l, 7));
  p.on(E1, SE, (q, l) => sideWing(q, l));
  p.run([SW, W1, E1, SE], cornice(E - 0.5), WHITE);
  const k = dist(NE, NW);
  const at = (t: number, d: number): Pt2 => {
    const [ux, uz] = [(NW[0] - NE[0]) / k, (NW[1] - NE[1]) / k];
    return [NE[0] + ux * t + uz * d, NE[1] + uz * t - ux * d];
  };
  crown(p, [SE, NE, at(15.3, 0), at(15.3, -0.6), at(33.6, -0.6), at(33.6, 0), NW, SW]);
  crown(p, [SW, SE]);
  for (const [a, c, b] of [[SE, NE, NW], [NE, NW, SW]]) {
    const path = [mix(c, a, 0.004), c, mix(c, b, 0.001)];
    for (const o of [cornice(E), course(B, 0.45), course(C, 0.4), course(D, 0.34)]) p.run(path, o, WHITE);
  }

  // solid bodies behind the fronts, court between the wings
  const main = offset([NE, NW, SW, SE], -0.35, true);
  p.volume(main, FOOT, TOP - 0.1, LEAD, PLAIN);
  const court: Pt2[] = [[223, 552.6], [233.2, 556], [227.6, 570.4], [218.5, 567.3]];
  const back: Pt2[] = [SW, W1, E1, SE];
  p.volume(offset(back, -0.35, true), FOOT, E - 0.6, LEAD, PLAIN, [court]);

  // roof of the main block: ridge along the Ring, cross gable behind the pediment
  const roof = (a: V3, b: V3, c: V3, d: V3, m: Mat = ROOF) => {
    p.up(m, a, b, c);
    p.up(m, a, c, d);
  };
  const v = (q: Pt2, y: number): V3 => [q[0], y, q[1]];
  const [rw, re] = [mix(NW, SW, 0.5), mix(NE, SE, 0.5)];
  roof(v(NW, TOP), v(NE, TOP), v(re, 37.2), v(rw, 37.2));
  roof(v(SW, TOP), v(SE, TOP), v(re, 37.2), v(rw, 37.2));
  const mid = (15.3 + 33.6) / 2;
  roof(v(at(mid - 9.3, -0.6), TOP + 0.4), v(at(mid, -0.6), 39.4), v(at(mid, 19.5), 39.4), v(at(mid - 9.3, 19.5), TOP + 0.4));
  roof(v(at(mid + 9.3, -0.6), TOP + 0.4), v(at(mid, -0.6), 39.4), v(at(mid, 19.5), 39.4), v(at(mid + 9.3, 19.5), TOP + 0.4));
  p.volume([at(mid - 9.2, 12), at(mid + 9.2, 12), at(mid + 9.2, 19.4), at(mid - 9.2, 19.4)], E - 1, TOP + 0.4, ROOF, PLAIN);
  // two blocks for lifts and plant beside the cross roof
  for (const r of [[[220.8, 539.7], [226.1, 541.5], [222.1, 553.6], [216.7, 551.8]], [[236.9, 545.1], [242.3, 546.9], [238.2, 559], [232.9, 557.2]]] as Pt2[][]) {
    p.volume(r, E, 37.9, ROOF, '#c6cbca');
    const [a, b] = [mix(r[0], r[1], 0.5), mix(r[2], r[3], 0.5)];
    const [e, f] = [mix(a, b, 0.25), mix(a, b, 0.75)];
    roof(v(r[0], 37.9), v(r[3], 37.9), v(f, 38.3), v(e, 38.3));
    roof(v(r[1], 37.9), v(r[2], 37.9), v(f, 38.3), v(e, 38.3));
    roof(v(r[0], 37.9), v(r[1], 37.9), v(e, 38.3), v(e, 38.3));
    roof(v(r[2], 37.9), v(r[3], 37.9), v(f, 38.3), v(f, 38.3));
    p.plant(mix(a, b, 0.55)[0], mix(a, b, 0.55)[1], 38.2, 1.8, 1, -0.32, 2, 1, 0.9);
  }
  // skylights along the Ring slope and its back
  for (const t of [3.4, 7.2, 11, 37.6, 41.8, 45.5]) for (const d of [3.4]) {
    const f = [at(t - 0.75, d - 0.5), at(t + 0.75, d - 0.5), at(t + 0.75, d + 0.5), at(t - 0.75, d + 0.5)];
    const h = (q: number) => TOP + 0.16 + (q * 2.6) / 6.6;
    roof(v(f[0], h(d - 0.5)), v(f[1], h(d - 0.5)), v(f[2], h(d + 0.5)), v(f[3], h(d + 0.5)), 'glass#4b5a61');
  }

  // steep zinc skirts with windows, then the flatter slope to the court side
  const [cw, ce]: Pt2[] = [[210.5, 570.3], [232.2, 577.8]];
  const inner: Array<[Pt2, Pt2, Pt2, Pt2, number]> = [[SW, W1, cw, [219.4, 543.6], 6], [W1, E1, ce, cw, 8], [E1, SE, [241, 550.9], ce, 6]];
  const [low, high] = [0.2, -1.5].map((d) => offset([SW, W1, E1, SE], d, false));
  for (const [i, [a, b, c, d, n]] of inner.entries()) {
    const [a1, b1] = [high[i], high[i + 1]];
    const [y0, y1, y2] = [E - 0.5, 28.8, 35.6];
    roof(v(low[i], y0), v(low[i + 1], y0), v(b1, y1), v(a1, y1));
    roof(v(a1, y1), v(b1, y1), v(c, y2), v(d, y2));
    p.on(a, b, (q, l) => {
      for (const x of bays(0, l, n)) {
        const s: V3[] = [[x - 0.45, 26.1, -0.18], [x + 0.45, 26.1, -0.18], [x + 0.45, 27.6, -0.88], [x - 0.45, 27.6, -0.88]];
        q.quad('glass#48565d', s[0], s[1], s[2], s[3]);
        q.box(LEAD, x - 0.75, x + 0.75, 28.6, 30.2, -4.2, -1.7, true);
        q.flat('glass#48565d', x - 0.62, x + 0.62, 28.85, 30.05, -1.69);
      }
    });
  }
  p.volume([[219.4, 543.6], cw, [218.5, 567.3], [223, 552.6], [222.1, 553.6], [216.7, 551.8]], E - 1, 35.6, ROOF, PLAIN);
  p.volume([[238.2, 559], [232.9, 557.2], [233.2, 556], [227.6, 570.4], ce, [241, 550.9]], E - 1, 35.6, ROOF, PLAIN);
  p.volume([[218.5, 567.3], [227.6, 570.4], ce, cw], E - 1, 35.6, ROOF, PLAIN);
  p.on(court[3], court[0], (q, l) => courtWall(q, l));
  p.on(court[1], court[2], (q, l) => courtWall(q, l));
  p.on(court[2], court[3], (q, l) => courtWall(q, l));
  p.on(court[0], court[1], (q, l) => courtWall(q, l));
  return p;
}

function courtWall(p: Part, l: number) {
  const n = Math.max(2, Math.round(l / 2.8));
  for (const [i, y] of [FOOT, 4.9, 9.6, 15, 20.4, 25.4, 30.4].entries()) {
    const y1 = [4.9, 9.6, 15, 20.4, 25.4, 30.4, 35.4][i];
    const wins = bays(0, l, n).map((x): Win => ({ x, w: 1.1, lo: y + 1.1, hi: y + 3.4 }));
    p.wall(PLAIN, 0, l, y, y1, wins, 0.05, 0.2);
    for (const o of wins) p.pane(o, -0.12, FRAME, 2, 0, 0.08, PANE);
  }
}
