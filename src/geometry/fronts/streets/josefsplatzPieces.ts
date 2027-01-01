import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { frame as panel, lattice, scroll, swag, volute } from '../../heroes/palaceKit';
import { statue } from '../../heroes/eastKit';
import { festoon, leaf, rosette } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { bevel, blocks, stamp, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import { hangingBoard } from '../cloth';
import type { Place } from '../plan';

/** Things that only the houses on Josefsplatz have. They stand on the plane z = 0 of their front, x0 metres from its left end. */

export const HOFBURG = { wall: '#dfdbcf', trim: '#e3e0d6', plinth: '#bfb7a7', door: 'sash#7b858f', sash: 'sash#e4e2da' } as const;
const { wall: WALL, trim: TRIM, plinth: STONE, door: DOOR, sash: SASH } = HOFBURG;
const IRON = 'iron#25272a', GLASS = '#33424a', DARK = '#24221f';

// ---------------------------------------------------------------- ground floor of the Hofburg wings

/** courses of the ground floor lie between these heights */
const FOOT = 0.9, BELT = 8.5, ROWS = 12, COURSE = (BELT - FOOT) / ROWS;
/** upper edge of the k-th course; arches spring from one */
const joint = (k: number): number => FOOT + k * COURSE;

interface Gate { x: number; r: number; spring: number; /** closed by a door, by a door that leaves a way open round `x`, or not at all */ door: 'shut' | { x: number; half: number; spring: number } | 'none'; ring?: number; glazed?: boolean; half?: number }
interface Ground {
  length: number;
  /** middles of the windows */
  wins: number[];
  gates: Gate[];
  /** low windows over a small arched door or passage */
  low?: Array<{ x: number; w: number; open: boolean }>;
  lamps?: number[];
}

/** wall that closes the corners of a square opening to a flat arch */
export function flatArch(p: Part, m: Mat, x: number, half: number, top: number, rise: number, z0: number, z1: number): void {
  const n = 10, r = (half * half + rise * rise) / (2 * rise), at = (i: number): Pt2 => { const u = -half + (2 * half * i) / n; return [x + u, top - r + Math.sqrt(r * r - u * u)]; };
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    p.quad(m, [a[0], a[1], z1], [b[0], b[1], z1], [b[0], top, z1], [a[0], top, z1]);
    p.quad(m, [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], 0.75);
  }
}

/** wedges over a flat arch that end on a level joint */
function fan(p: Part, m: Mat, x: number, half: number, y0: number, y1: number, spread: number): void {
  const n = 5;
  for (let i = 0; i < n; i++) {
    const [a, b] = [-1 + (2 * i) / n, -1 + (2 * (i + 1)) / n], g = 0.014;
    bevel(p, m, [[x + a * half + g, y0], [x + b * half - g, y0], [x + b * (half + spread) - g, y1], [x + a * (half + spread) + g, y1]], 0, i === 2 ? 0.1 : 0.06, 0.03);
  }
}

/** window with small panes and a heavier post where its casements meet; the head is a flat arch */
function smallPanes(p: Part, w: Win, z: number, cols: number, rows: number): void {
  p.pane(w, z, SASH, cols, rows, 0.045, GLASS);
  p.box(SASH, w.x - 0.055, w.x + 0.055, w.lo, w.hi, z, z + 0.075);
  p.box(SASH, w.x - w.w / 2, w.x + w.w / 2, w.lo + (w.hi - w.lo) * 0.62 - 0.05, w.lo + (w.hi - w.lo) * 0.62 + 0.05, z, z + 0.07);
}

/** round window in a door */
function bullseye(p: Part, x: number, y: number, r: number, z: number): void {
  p.arc(`glass${GLASS}`, x, y, 0, r, z, z + 0.01, 0, Math.PI * 2, 16);
  p.arc(DOOR, x, y, r - 0.02, r + 0.09, z, z + 0.07, 0, Math.PI * 2, 16);
  p.box(DOOR, x - 0.02, x + 0.02, y - r, y + r, z, z + 0.035);
}

/** two leaves with panels, over them a beam and a half round with two round windows; z: face of the wood */
function doors(p: Part, g: Gate, z: number): void {
  const { x, r, spring: s } = g, beam = s - 0.3;
  p.arc(DOOR, x, s, 0, r + 0.02, z - 0.02, z, 0, Math.PI, 20);
  for (const e of [-1, 1]) bullseye(p, x + e * r * 0.46, s + r * 0.4, r * 0.27, z);
  p.box(DOOR, x - 0.1, x + 0.1, s, s + r, z, z + 0.08);
  p.run([[x - r, z], [x + r, z]], [[0, beam], [0.08, beam + 0.02], [0.08, beam + 0.12], [0.16, beam + 0.2], [0.18, s], [0, s + 0.02]], DOOR);
  const open = typeof g.door === 'object' ? g.door : null;
  for (const e of [-1, 1]) {
    const [a, b] = e < 0 ? [x - r, x] : [x, x + r];
    // the leaf that stands open leaves a round-headed way
    if (open && open.x > a && open.x < b) { p.wall(DOOR, a, b, -1, beam + 0.02, [{ x: open.x, w: open.half * 2, lo: -1, hi: open.spring + open.half, arch: true }], z, 0.12); continue; }
    p.flat(DOOR, a, b, -1, beam + 0.02, z);
    const [c, d] = [a + (e < 0 ? 0.16 : 0.22), b - (e < 0 ? 0.22 : 0.16)], h = beam - 0.5;
    const cuts = [[0.32, 0.32 + h * 0.2], [0.44 + h * 0.2, 0.32 + h * 0.62], [0.44 + h * 0.62, 0.3 + h]];
    cuts.forEach(([l, u], i) => {
      if (g.glazed && i === 2) { p.pane({ x: (c + d) / 2, w: d - c - 0.1, lo: l, hi: u }, z + 0.01, DOOR, 3, 3, 0.045, GLASS); return; }
      panel(p, DOOR, c, d, l, u, z, 0.08, 0.045);
      p.box(DOOR, c + 0.2, d - 0.2, l + 0.2, u - 0.2, z, z + 0.03);
    });
  }
  if (!open) { p.box(DOOR, x - 0.1, x + 0.1, -1, beam, z, z + 0.09); p.box(DOOR, x - 0.14, x + 0.14, beam - 0.24, beam, z, z + 0.13); p.box(DOOR, x - r, x + r, -1, 0.26, z, z + 0.05); }
  p.detail(0.06, () => p.ball('metal#a8905a', [x + 0.2, 1.35, z + 0.1], 0.045, 6));
}

/** lantern on a wrought arm */
export function josefsplatzLamp(p: Part, { x0, y }: Place): void {
  stamp(p, 'jl', x0, y, 0, (q) => {
    q.box(IRON, -0.07, 0.07, -0.55, 0.05, 0, 0.05);
    q.limb(IRON, [0, -0.06, 0.03], [0, 0.0, 0.62], 0.022, 0.022, 5);
    const c = Array.from({ length: 9 }, (_, i): V3 => { const a = (i / 8) * Math.PI * 0.5; return [0, -0.5 + Math.sin(a) * 0.48, 0.04 + (1 - Math.cos(a)) * 0.5]; });
    for (let i = 0; i < 8; i++) q.limb(IRON, c[i], c[i + 1], 0.014, 0.014, 4);
    // four panes that widen upwards, roof and chimney
    q.lathe('glow#d9d6c6', [[0.13, 0.12], [0.235, 0.62]], 0, 0.62, 4, Math.PI / 4, Math.PI * 2.25);
    q.lathe(IRON, [[0.03, 0], [0.05, 0.05], [0.145, 0.1], [0.145, 0.13]], 0, 0.62, 4, Math.PI / 4, Math.PI * 2.25);
    q.lathe(IRON, [[0.27, 0.6], [0.27, 0.64], [0.09, 0.82], [0.09, 0.9], [0.13, 0.93], [0.03, 1.0], [0.03, 1.08], [0, 1.1]], 0, 0.62, 4, Math.PI / 4, Math.PI * 2.25);
    for (const i of [0, 1, 2, 3]) { const a = Math.PI / 4 + (i * Math.PI) / 2; q.limb(IRON, [Math.sin(a) * 0.135, 0.11, 0.62 + Math.cos(a) * 0.135], [Math.sin(a) * 0.245, 0.63, 0.62 + Math.cos(a) * 0.245], 0.013, 0.013, 4); }
  });
}

function ground(p: Part, o: Ground): void {
  const { length: L, wins, gates, low = [] } = o, W = 1.6, LO = 2.7, HI = 6.1;
  const list: Win[] = [...wins.map((x) => ({ x, w: W, lo: LO, hi: HI })), ...gates.map((g) => ({ x: g.x, w: g.r * 2, lo: -1, hi: g.spring + g.r, arch: true }))];
  // where two openings lie over each other the wall is made of two pieces
  const cuts = low.map(({ x, w }) => [x - w / 2 - 0.3, x + w / 2 + 0.3] as Pt2).sort((a, b) => a[0] - b[0]);
  let s = 0;
  const wall = (a: number, b: number) => p.wall(WALL, a, b, -1, BELT, list.filter((w) => w.x > a && w.x < b), 0, 0.4);
  for (const [a, b] of cuts) { wall(s, a); s = b; }
  wall(s, L);
  low.forEach(({ x, w, open }, i) => {
    const [a, b] = cuts[i], hi = joint(3) + 1.1, r = 0.95;
    p.wall(WALL, a, b, -1, 4.6, [{ x, w: r * 2, lo: -1, hi: joint(4) + r, arch: true }], 0, 0.4);
    p.wall(WALL, a, b, 4.6, BELT, [{ x, w, lo: 4.95, hi: HI }], 0, 0.4);
    smallPanes(p, { x, w, lo: 4.95, hi: HI }, -0.16, 4, 3);
    flatArch(p, WALL, x, w / 2, HI, 0.24, -0.16, 0);
    if (open) {
      // the way goes on into the dark
      for (const e of [-1, 1]) { const u = x + e * r; const q: V3[] = [[u, -1, -0.4], [u, -1, -6], [u, joint(4), -6], [u, joint(4), -0.4]]; p.quad('#8f897c', ...((e < 0 ? q : q.reverse()) as [V3, V3, V3, V3]), 0.6); }
      for (let k = 0; k < 10; k++) { const [f, t] = [(Math.PI * k) / 10, (Math.PI * (k + 1)) / 10].map((v): Pt2 => [x + Math.cos(v) * r, joint(4) + Math.sin(v) * r]); p.quad('#8f897c', [f[0], f[1], -6], [t[0], t[1], -6], [t[0], t[1], -0.4], [f[0], f[1], -0.4], 0.5); }
      p.flat(DARK, x - r, x + r, -1, hi + 1.6, -6);
    } else { p.arc(DOOR, x, joint(4), 0, r, -0.32, -0.3, 0, Math.PI, 14); p.flat(DOOR, x - r, x + r, -1, joint(4), -0.3); for (const e of [-1, 1]) for (const [c, d] of [[0.3, 1.2], [1.35, joint(4) - 0.2]]) panel(p, DOOR, x + e * 0.47 - 0.33, x + e * 0.47 + 0.33, c, d, -0.3, 0.07, 0.04); }
    p.arc(TRIM, x, joint(4), r, r + 0.13, 0, 0.09, 0, Math.PI, 14);
    for (const e of [-1, 1]) p.box(TRIM, x + (e < 0 ? -r - 0.13 : r), x + (e < 0 ? -r : r + 0.13), -1, joint(4), 0, 0.09);
    fan(p, WALL, x, w / 2, HI + 0.02, joint(10) - 0.012, 0.6);
  });
  for (const x of wins) {
    smallPanes(p, { x, w: W, lo: LO, hi: HI }, -0.16, 4, 6);
    flatArch(p, WALL, x, W / 2, HI, 0.22, -0.16, 0);
    fan(p, WALL, x, W / 2, HI + 0.02, joint(10) - 0.012, 0.6);
    p.box(TRIM, x - W / 2 - 0.06, x + W / 2 + 0.06, LO - 0.09, LO, -0.05, 0.09);
    p.box('iron#303234', x - 0.42, x + 0.42, 0.28, 0.72, 0, 0.125);
  }
  // courses, cut out where the arches and the wedges are
  for (let k = 0; k < ROWS; k++) {
    const [a, b] = [joint(k), joint(k + 1)], mid = (a + b) / 2;
    const holes: Win[] = [...wins.map((x) => ({ x, w: mid > HI ? W + 1.2 : W, lo: LO - 0.1, hi: joint(10) - 0.05 })), ...low.map(({ x, w }) => ({ x, w: mid > HI ? w + 1.2 : w, lo: 4.95, hi: joint(10) - 0.05 }))];
    const arches = [...gates.map((g) => ({ x: g.x, y: g.spring, r: mid > g.spring ? g.r + (g.ring ?? 0.85) : g.r + 0.17 })), ...low.map(({ x }) => ({ x, y: joint(4), r: 0.95 + 0.14 }))];
    blocks(p, WALL, 0.01, L - 0.01, a, b, COURSE, 0, 0.055, { wins: holes, arches, len: 99 });
  }
  for (const g of gates) {
    const ring = g.ring ?? 0.85, half = g.half ?? 99;
    p.arc(TRIM, g.x, g.spring, g.r, g.r + 0.16, 0, 0.1, 0, Math.PI, 24);
    for (const e of [-1, 1]) p.box(TRIM, g.x + (e < 0 ? -g.r - 0.16 : g.r), g.x + (e < 0 ? -g.r : g.r + 0.16), -1, g.spring, 0, 0.1);
    voussoirs(p, WALL, g.x, g.spring, g.r + 0.17, g.r + ring, g.r > 2 ? 6 : 4, 0, 0.06, half);
    const [u, v] = [0.17, g.r + ring + 0.12], q = (t: number, r: number): Pt2 => [g.x + Math.sin(t) * r, g.spring + Math.cos(t) * r];
    bevel(p, WALL, [q(-u, g.r + 0.17), q(u, g.r + 0.17), q(u, v), q(-u, v)], 0, 0.1, 0.03);
    if (g.door !== 'none') doors(p, g, -0.34);
  }
  // plinth of stone between the doors
  const gaps = [...gates.map((g) => [g.x - g.r - 0.16, g.x + g.r + 0.16]), ...low.map(({ x }) => [x - 1.08, x + 1.08]), [L, L]].sort((a, b) => a[0] - b[0]);
  s = 0;
  for (const [a, b] of gaps) {
    if (a - s > 0.05) { p.box(STONE, s, a, -1, FOOT - 0.12, 0, 0.12); p.run([[s, 0], [a, 0]], [[0.12, FOOT - 0.12], [0.12, FOOT - 0.06], [0.055, FOOT], [0, FOOT]], STONE); }
    s = b;
  }
  for (const x of o.lamps ?? []) josefsplatzLamp(p, { x0: x, x1: x, y: 3.7, h: 0, deep: 0, m: TRIM });
}

/** middles of n axes on a line between its margins */
const axes = (length: number, n: number, [a, b]: Pt2) => (k: number): number => a + ((length - a - b) * k) / (n - 1);
export const PADS: Record<'left' | 'right' | 'south', Pt2> = { left: [2.2, 2.5], right: [2.45, 3.1], south: [2.5, 2.2] };
const MID = [0.206, 0.5, 0.794];

/** Redoutensaaltrakt from the library to the projection; one leaf of the wide gate stands open to the way into the Burg */
export function josefsplatzGroundLeft(p: Part): void {
  const L = 33.79, X = axes(L, 9, PADS.left);
  ground(p, {
    length: L, wins: [2, 3, 5, 6, 7].map(X),
    gates: [{ x: 3.4, r: 2.72, spring: joint(5), door: 'none', ring: 0.8, half: 3.38 }, { x: X(4), r: 1.45, spring: joint(7), door: 'shut' }, { x: X(8), r: 1.6, spring: joint(7), door: 'shut', half: 2.45 }],
  });
  // the way itself comes out a little before the wall, so this door does too
  const q = new Part();
  doors(q, { x: 3.4, r: 2.72, spring: joint(5), door: { x: 1.95, half: 1.24, spring: 2.6 } }, 0.27);
  p.add(q, 0, 0, 0);
  p.arc(TRIM, 3.4, joint(5), 2.72, 2.9, 0, 0.34, 0, Math.PI, 28);
  for (const e of [-1, 1]) p.box(TRIM, 3.4 + (e < 0 ? -2.9 : 2.72), 3.4 + (e < 0 ? -2.72 : 2.9), -1, joint(5), 0, 0.34);
}

/** the projection in the middle: a gate between two windows, or between two small doors with windows over them */
function middle(p: Part, length: number, small: boolean): void {
  const X = (k: number) => MID[k] * length;
  ground(p, { length, wins: small ? [] : [X(0), X(2)], low: small ? [0, 2].map((k) => ({ x: X(k), w: 1.6, open: false })) : [], gates: [{ x: X(1), r: 1.5, spring: joint(7), door: 'shut', glazed: true }], lamps: small ? [] : [X(1) - 2.6] }); // the city has the others already
}
export const josefsplatzGroundMiddle = (p: Part): void => middle(p, 17.94, false);
export const josefsplatzGroundMiddleSouth = (p: Part): void => middle(p, 16.96, true);

/** Redoutensaaltrakt from the projection to the Stallburg, with the archway of the Reitschulgasse and a way for walkers beside it */
export function josefsplatzGroundRight(p: Part): void {
  const L = 33.49, X = axes(L, 9, PADS.right), road = { x: L - 3.72, r: 3.25, spring: joint(4) + 0.32 };
  ground(p, {
    length: L, wins: [1, 2, 3, 5].map(X), low: [{ x: X(6), w: 2, open: true }], lamps: [X(5.5)],
    gates: [{ x: X(0), r: 1.5, spring: joint(7), door: 'shut' }, { x: X(4), r: 1.5, spring: joint(7), door: 'shut' }, { ...road, door: 'none', ring: 0.95, half: 3.7 }],
  });
  // vault from this arch to the one at the Reitschulgasse, which is turned a little; heavy ribs cross it
  const n = 18;
  const at = (h: number, y: number, t: number): V3 => { const a = [road.x + h, -0.4], b = [34.34 + h * 0.966, -18.79 + 0.08 + h * 0.259]; return [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t]; };
  const arch = (k: number, r: number): Pt2 => { const a = (Math.PI * k) / n; return [Math.cos(a) * r, road.spring + Math.sin(a) * r]; };
  const lining = '#c9c4b7';
  const tube = (r: number, t0: number, t1: number, light: number) => {
    p.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [arch(k, r), arch(k + 1, r)]; p.quad(lining, at(a[0], a[1], t0), at(b[0], b[1], t0), at(b[0], b[1], t1), at(a[0], a[1], t1), light); } });
    p.quad(lining, at(r, -1, t0), at(r, road.spring, t0), at(r, road.spring, t1), at(r, -1, t1), light);
    p.quad(lining, at(-r, -1, t1), at(-r, road.spring, t1), at(-r, road.spring, t0), at(-r, -1, t0), light);
  };
  tube(3.25, 0, 1, 0.8);
  for (const t of [0.14, 0.32, 0.5, 0.68, 0.86]) {
    const [t0, t1, r] = [t - 0.03, t + 0.03, 3.05];
    tube(r, t0, t1, 0.88);
    for (const [u, front] of [[t0, true], [t1, false]] as const) {
      const face = (a: Pt2, b: Pt2, c: Pt2, d: Pt2) => { const v = [a, b, c, d].map(([h, y]) => at(h, y, u)) as [V3, V3, V3, V3]; p.quad(lining, ...((front ? v : v.reverse()) as [V3, V3, V3, V3]), front ? 0.9 : 0.8); };
      for (let k = 0; k < n; k++) face(arch(k, r), arch(k, 3.26), arch(k + 1, 3.26), arch(k + 1, r));
      face([r, -1], [3.26, -1], [3.26, road.spring], [r, road.spring]);
      face([-3.26, -1], [-r, -1], [-r, road.spring], [-3.26, road.spring]);
    }
  }
}

/** Augustinertrakt from the projection to the library */
export function josefsplatzGroundSouth(p: Part): void {
  const L = 32.43, X = axes(L, 9, PADS.south);
  ground(p, {
    length: L, wins: [1, 2, 3, 5, 6].map(X), lamps: [X(3.5)],
    gates: [{ x: X(0), r: 1.5, spring: joint(7), door: 'shut', half: 2.4 }, { x: X(4), r: 1.45, spring: joint(7), door: 'shut' }, { x: X(7.6), r: 2.6, spring: joint(5), door: 'shut', ring: 0.8, half: 3.4 }],
  });
}
/** its end at the Augustinerstraße, without openings */
export const josefsplatzGroundEnd = (p: Part): void => ground(p, { length: 17.01, wins: [], gates: [] });
export const josefsplatzGroundCheek = (p: Part, { x1 }: Place): void => ground(p, { length: x1 || 0.9, wins: [], gates: [] });

/** archway seen from the Reitschulgasse: grey and pale courses, wedges round the arch, two blank fields over it */
export function josefsplatzGateBack(p: Part): void {
  const L = 11.4, x = 3.43, r = 3.25, s = joint(4) + 0.32, pale = '#d3cfc2', grey = '#a9a59c';
  p.wall(pale, 0, L, -1, BELT, [{ x, w: r * 2, lo: -1, hi: s + r, arch: true }], 0, 0.4);
  p.arc(pale, x, s, r, r + 0.42, 0, 0.12, 0, Math.PI, 24);
  p.box(pale, 0, x - r, -1, s, 0, 0.12);
  p.box(pale, x + r, x + r + 0.42, -1, s, 0, 0.12);
  for (let k = 0; k < ROWS; k += 2) blocks(p, grey, 0.01, L - 0.01, joint(k), joint(k + 1), COURSE, 0, 0.09, { len: 99, arches: [{ x, y: s, r: r + 0.43 }] });
  for (const a of [-0.62, 0, 0.62]) { const q = (t: number, d: number): Pt2 => [x + Math.sin(t) * d, s + Math.cos(t) * d]; bevel(p, grey, [q(a - 0.12, r + 0.44), q(a + 0.12, r + 0.44), q(a + 0.1, 4.7 + (a ? 0.2 : 0)), q(a - 0.1, 4.7 + (a ? 0.2 : 0))], 0, 0.14, 0.03); }
  p.box(STONE, 0, x - r, -1, 0.7, 0, 0.18); p.box(STONE, x + r, 9.6, -1, 0.7, 0, 0.18);
  // dark door of the way for walkers
  p.box(DARK, 9.75, 10.95, -1, 2.5, 0, 0.1); p.box(pale, 9.6, 11.1, 2.5, 2.72, 0, 0.14);
  for (const [a, b] of [[0.95, 6.3], [8.0, 9.75]]) { p.flat(grey, a, b, 10.2, 21.8, 0.012); panel(p, pale, a - 0.12, b + 0.12, 10.08, 21.92, 0, 0.12, 0.07); }
  p.box(pale, 6.95, 7.35, 8.8, 22.5, 0, 0.08);
}

// ---------------------------------------------------------------- upper floors of the Hofburg wings

/** ribs of a shell in a half round of radius r */
function lowShell(q: Part, m: Mat, y: number, r: number): void {
  q.detail(0.14, () => {
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.06 + (0.88 * i) / 8), [u, v] = [Math.cos(a), Math.sin(a)]; leaf(q, m, [u * r * 0.2, y + 0.08 + v * r * 0.2], [u * r * 0.95, y + 0.04 + v * r * 0.93], r * 0.3, 0.06, 0.1, 0, true); }
    for (const s of [-1, 1] as const) volute(q, m, s * r * 0.3, y + r * 0.13, 0.06, r * 0.15, s, 0.08, 1.4);
    q.ball(m, [0, y + r * 0.14, 0.1], [r * 0.14, r * 0.15, 0.08], 7);
  });
}

/** all that stands round the two windows of an axis: a flat band up to the architrave, balusters, half round with a shell, blank field */
function bay(p: Part, x0: number, m: Mat, rich: boolean): void {
  stamp(p, `jbay${m}${rich}`, x0, 0, 0, (q) => {
    const [h, o, z] = [0.8, 1.2, 0.09];
    for (const s of [-1, 1]) {
      const [a, b] = s < 0 ? [-o, -h] : [h, o];
      q.box(m, a, b, 8.95, 13.95, 0, z); q.box(m, a, b, 16.0, 22.46, 0, z);
      q.run([[a - (s < 0 ? 0.06 : 0), z], [b + (s > 0 ? 0.06 : 0), z]], [[0, 13.62], [0.05, 13.68], [0.05, 13.78], [0.09, 13.86], [0.09, 13.93], [0, 13.95]], m);
    }
    // balusters in a low opening under the sill
    q.flat(m, -h, h, 8.95, 9.66, 0.058, 0.55);
    q.box(m, -h, h, 8.8, 8.98, 0, 0.13);
    for (let i = 0; i < 6; i++) q.baluster(m, -0.66 + i * 0.264, 0.13, 8.98, 9.52, 0.085);
    q.box(m, -h, h, 9.52, 9.64, 0, 0.2);
    q.run([[-1.12, 0], [1.12, 0]], [[0, 9.6], [0.14, 9.62], [0.22, 9.7], [0.22, 9.78], [0, 9.82]], m);
    // half round over the first window
    q.box(m, -h, h, 13.45, 13.68, 0, z);
    q.box(m, -o, o, 13.68, 13.95, 0, 0.07);
    q.arc(m, 0, 13.93, 0, 0.98, 0, 0.062, 0, Math.PI, 18);
    q.arc(m, 0, 13.95, 0.96, 1.08, 0, 0.1, 0, Math.PI, 18);
    q.arc(m, 0, 13.95, 1.08, 1.22, 0, 0.15, 0, Math.PI, 18);
    if (rich) { q.detail(0.14, () => { shield(q, m, 0, 14.38, 0.06, 0.62, 0.72); for (const s of [-1, 1] as const) { volute(q, m, s * 0.58, 14.14, 0.06, 0.17, s, 0.09, 1.5); leaf(q, m, [s * 0.25, 14.1], [s * 0.72, 14.5], 0.3, 0.06, 0.12, s * 0.12, true); leaf(q, m, [s * 0.12, 14.55], [s * 0.46, 14.76], 0.24, 0.06, 0.1, s * 0.1, true); } }); }
    else lowShell(q, m, 13.95, 0.94);
    // blank field over the second, a relief on the projection
    q.box(m, -h, h, 19.95, 20.3, 0, z);
    q.box(m, -h, h, 16.12, 16.3, 0, 0.16);
    q.flat(m, -h, h, 20.3, 21.95, 0.02);
    q.box(m, -h, h, 21.95, 22.46, 0, z);
    if (rich) q.detail(0.14, () => { shield(q, m, 0, 21.12, 0.02, 0.6, 0.95); for (const s of [-1, 1] as const) { festoon(q, m, s > 0 ? 0.24 : -0.7, s > 0 ? 0.7 : -0.24, 21.6, 0.05, 0.24, 0.07); leaf(q, m, [s * 0.2, 20.5], [s * 0.66, 21.05], 0.34, 0.02, 0.12, s * 0.14, true); volute(q, m, s * 0.56, 20.62, 0.02, 0.15, s, 0.09, 1.4); } });
  });
}
export const josefsplatzBay = (p: Part, { x0, m }: Place): void => bay(p, x0, m, false);
export const josefsplatzBayRich = (p: Part, { x0, m }: Place): void => bay(p, x0, m, true);

/** mouldings that end the courses of the piers beside the shells */
export function josefsplatzCaps(p: Part, { x1, m }: Place): void {
  const [pad, n, length] = x1 === 0 ? [PADS.left, 9, 33.79] : x1 === 1 ? [PADS.right, 9, 33.49] : [PADS.south, 9, 32.43], X = axes(length, n, pad);
  for (let k = -1; k < n; k++) {
    const [a, b] = [k < 0 ? 0.02 : X(k) + 1.27, k === n - 1 ? length - 0.02 : X(k + 1) - 1.27];
    if (b - a > 0.3) { p.box(m, a, b, 14.98, 15.12, 0, 0.085); p.run([[a, 0], [b, 0]], [[0, 15.2], [0.07, 15.22], [0.09, 15.32], [0.17, 15.42], [0.17, 15.5], [0, 15.54]], m); }
  }
}

/** pilaster over two storeys on a high foot, with a garland between the scrolls of its capital */
export function josefsplatzPilaster(p: Part, { x0, m }: Place): void {
  stamp(p, `jpil${m}`, x0, 0, 0, (q) => {
    const d = 0.32;
    q.box(m, -0.95, 0.95, 8.8, 9.95, 0, d + 0.14);
    q.run([[-0.95, 0], [0.95, 0]], [[d + 0.14, 9.95], [d + 0.22, 10.02], [d + 0.22, 10.14], [d + 0.06, 10.3], [0, 10.32]], m);
    q.run([[-0.75, 0], [0.75, 0]], [[d + 0.14, 10.3], [d + 0.17, 10.38], [d + 0.12, 10.47], [d + 0.05, 10.52], [d + 0.07, 10.58], [d, 10.66]], m);
    q.box(m, -0.75, 0.75, 10.3, 21.3, 0, d);
    q.box(m, -0.79, 0.79, 21.24, 21.32, 0, d + 0.05);
    q.box(m, -0.72, 0.72, 21.3, 22.2, 0, d + 0.02);
    for (const s of [-1, 1] as const) { volute(q, m, s * 0.66, 21.88, d - 0.02, 0.32, s, 0.16, 1.9); q.detail(0.1, () => leaf(q, m, [s * 0.66, 21.58], [s * 0.62, 21.12], 0.2, d, 0.08, 0, true)); }
    q.box(m, -0.9, 0.9, 22.18, 22.3, 0, d + 0.16);
    q.box(m, -0.98, 0.98, 22.3, 22.46, 0, d + 0.22);
    q.detail(0.12, () => { swag(q, m, -0.42, 0.42, 21.95, d + 0.03, 0.3, 0.075, 3); rosette(q, m, 0, 22.16, d + 0.2, 0.13); });
  });
}

/** panels of the attic, from left to right in metres, piers between them */
const attic = (p: Part, m: Mat, length: number, cuts: number[]): void => {
  cuts.forEach((c, i) => {
    p.box(m, c - 0.35, c + 0.35, 24.95, 27.7, 0, 0.09);
    if (i) panel(p, m, cuts[i - 1] + 0.85, c - 0.85, 25.35, 27.25, 0, 0.1, 0.05);
  });
  if (length) p.box(m, 0, length, 24.95, 25.12, 0, 0.1);
};
export const josefsplatzAttic = (p: Part, { x1, m }: Place): void => attic(p, m, x1, [0.36, x1 / 3, (x1 * 2) / 3, x1 - 0.36]);
export const josefsplatzAtticMiddle = (p: Part, { x1, m }: Place): void => { for (const x of [1.1, x1 - 1.1]) p.box(m, x - 1.05, x + 1.05, 24.95, 27.7, 0, 0.1); p.box(m, 0, x1, 24.95, 25.12, 0, 0.11); };

/** end of the attic over the Stallburg: it stops where the roof is hipped towards the Reitschulgasse */
export function josefsplatzAtticEnd(p: Part, { m }: Place): void {
  const end = 14.7, L = 18.7;
  p.flat(WALL, 0, end, 22.5, 28.1, 0);
  p.flat(WALL, end, L, 22.5, 25.1, 0);
  p.quad(WALL, [end, 24.9, 0], [end, 24.9, -1.6], [end, 28.1, -1.6], [end, 28.1, 0]);
  p.tri(WALL, [end, 25, 0], [L, 25, 0], [end, 29, 0]);
  p.run([[0, 0], [end, 0], [end, -1.6]], [[0, 27.54], [0.09, 27.6], [0.2, 27.9], [0.2, 28.1], [0, 28.12]], m);
  p.run([[0, 0], [end, 0], [end, -1.6]], [[0.24, 28.1], [0.24, 28.15], [0.18, 28.5], [0.06, 28.95], [-0.6, 29.2]], 'metal#6b6f70');
}

/** low vase with a garland on the attic */
export function josefsplatzVase(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jv${m}`, x0, y, -0.12, (q) => {
    q.box(m, -0.5, 0.5, 0, 0.95, -0.5, 0.42, true);
    q.box(m, -0.56, 0.56, 0.86, 0.98, -0.56, 0.48, true);
    q.lathe(m, [[0.36, 0.98], [0.36, 1.05], [0.17, 1.16], [0.17, 1.24], [0.42, 1.4], [0.62, 1.68], [0.66, 1.9], [0.52, 2.04], [0.52, 2.1], [0.6, 2.14], [0.5, 2.22], [0.24, 2.36], [0.12, 2.42], [0.16, 2.5], [0.09, 2.6], [0, 2.62]], 0, 0, 16);
    q.detail(0.14, () => { for (let i = 0; i < 4; i++) { const t = new Part(); festoon(t, m, -0.4, 0.4, 1.98, 0.5, 0.26, 0.085); q.add(t, 0, 0, 0, (i * Math.PI) / 2); } });
    for (const s of [-1, 1] as const) volute(q, m, s * 0.66, 1.95, -0.05, 0.16, s, 0.12, 1.3);
  });
}
/** tall one at the ends of the projection */
export function josefsplatzUrn(p: Part, { x0, y, m }: Place): void {
  stamp(p, `ju${m}`, x0, y, -0.12, (q) => {
    q.box(m, -0.56, 0.56, 0, 0.95, -0.56, 0.44, true);
    q.box(m, -0.62, 0.62, 0.86, 1.0, -0.62, 0.5, true);
    q.lathe(m, [[0.42, 1.0], [0.42, 1.1], [0.2, 1.24], [0.2, 1.36], [0.34, 1.5], [0.44, 1.86], [0.5, 2.3], [0.62, 2.62], [0.74, 2.78], [0.74, 2.88], [0.6, 2.96], [0.5, 3.12], [0.26, 3.28], [0.12, 3.36], [0.17, 3.48], [0.1, 3.62], [0, 3.65]], 0, 0, 16);
    q.detail(0.14, () => { for (let i = 0; i < 4; i++) { const t = new Part(); festoon(t, m, -0.34, 0.34, 2.45, 0.46, 0.3, 0.085); q.add(t, 0, 0, 0, (i * Math.PI) / 2); } });
    for (const s of [-1, 1] as const) volute(q, m, s * 0.68, 2.56, -0.06, 0.2, s, 0.14, 1.4);
  });
}

/** dormer with a round window between scrolls under a bowed hood; k: size */
function dormer(p: Part, x0: number, y: number, m: Mat, k: number, roof: Mat): void {
  const q = new Part(), r = 0.92, c = 2.2, w = 1.3, top = 3.05, n = 32;
  const rim = (a: number): Pt2 => {
    const [u, v] = [Math.cos(a), Math.sin(a)];
    const t = Math.min(Math.abs(u) > 1e-6 ? w / Math.abs(u) : 1e9, v < -1e-6 ? (c - 0.75) / -v : 1e9);
    if (c + v * t <= top || v <= 0) return [u * t, c + v * t];
    // the hood is an arc over the body
    const R = (w * w + 0.75 * 0.75) / 1.5, o = top + 0.75 - R - c, b = v * o, s = b + Math.sqrt(b * b - o * o + R * R);
    return [u * s, c + v * s];
  };
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * 2 * Math.PI) / n, ((i + 1) * 2 * Math.PI) / n], [A, B] = [rim(a), rim(b)], [C, D]: Pt2[] = [[Math.cos(a) * r, c + Math.sin(a) * r], [Math.cos(b) * r, c + Math.sin(b) * r]];
    q.quad(m, [...C, 0], [...A, 0], [...B, 0], [...D, 0]);
    q.quad(m, [...D, 0], [...D, -0.25], [...C, -0.25], [...C, 0], 0.8);
    // body behind, down into the roof
    q.quad(A[1] > top - 0.05 && B[1] > top - 0.05 ? roof : m, [...A, 0], [...A, -3], [...B, -3], [...B, 0], 0.9);
  }
  q.arc(`glass${GLASS}`, 0, c, 0, r, -0.22, -0.21, 0, Math.PI * 2, 24);
  q.arc(m, 0, c, r, r + 0.17, 0, 0.12, 0, Math.PI * 2, 24);
  q.detail(0.06, () => { for (const t of [-0.45, 0, 0.45]) { const h = Math.sqrt(r * r - t * t * 1) - 0.01; q.box(SASH, t - 0.03, t + 0.03, c - h, c + h, -0.21, -0.17); q.box(SASH, -h, h, c + t - 0.03, c + t + 0.03, -0.21, -0.17); } });
  // foot, scrolls at both sides, hood with a shell
  q.box(m, -2.05, 2.05, 0, 0.42, -0.6, 0.3, true); q.box(m, -1.7, 1.7, 0.42, 0.75, -0.5, 0.2, true);
  for (const s of [-1, 1] as const) {
    volute(q, m, s * 1.68, 0.86, 0, 0.42, s, 0.22, 1.7);
    volute(q, m, s * 1.36, 2.78, 0, 0.24, s, 0.18, 1.5);
    q.prism(m, s > 0 ? [[1.25, 0.75], [1.8, 0.75], [1.42, 1.6], [1.3, 2.7]] : [[-1.8, 0.75], [-1.25, 0.75], [-1.3, 2.7], [-1.42, 1.6]], -0.3, 0.06);
    q.box(m, s * 1.32 - 0.3, s * 1.32 + 0.3, 3.0, 3.14, -0.3, 0.26, true);
  }
  const R = (1.44 * 1.44 + 0.78 * 0.78) / 1.56, a = Math.asin(1.44 / R);
  for (const [i, o, d] of [[0, 0.12, 0.16], [0.12, 0.24, 0.28]]) q.arc(m, 0, 3.9 - R, R + i, R + o, -0.3, d, Math.PI / 2 - a, Math.PI / 2 + a, 18);
  lowShell(q, m, 3.72, 0.52);
  leaf(q, m, [0, 4.1], [0, 4.5], 0.6, 0.02, 0.1);
  p.add(q, x0, y, -0.2, 0, k);
}
export const josefsplatzDormer = (p: Part, { x0, y, m }: Place): void => dormer(p, x0, y, m, 1, 'metal#7d8481');
export const josefsplatzDormerSmall = (p: Part, { x0, y, m }: Place): void => dormer(p, x0, y, m, 0.64, 'metal#7d8481');

/** scrolls under the balcony over the gate, with leaves on their fronts */
export function josefsplatzConsoles(p: Part, { x0, y, m }: Place): void {
  for (const s of [-1, 1]) { scroll(p, m, x0 + s * 1.95, y - 1.35, y, 0, 1.0, 0.52); p.box(m, x0 + s * 1.95 - 0.34, x0 + s * 1.95 + 0.34, y - 0.1, y, 0, 1.08); }
}

// ---------------------------------------------------------------- Stallburg

const STONEGREY = '#8d8a84', FRAME = '#84817d', BROWN = 'sash#84664c';
export const STALLBURG = { wall: '#d1cdc4', frame: FRAME, quoin: '#7a7876', cornice: '#6e6b69', sash: BROWN } as const;

/** straight hood on a plain frieze; y: top of the frame */
export function josefsplatzStallHood(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jsh${m}`, x0, y, 0, (q) => {
    q.box(m, -0.92, 0.92, -0.02, 0.36, 0, 0.1);
    q.run([[-0.94, 0], [0.94, 0]], [[0.1, 0.34], [0.14, 0.38], [0.14, 0.42], [0.28, 0.48], [0.3, 0.58], [0.3, 0.63], [0, 0.72]], m);
  });
}

/** grille of crossed bars, in diamonds a little higher than wide */
function diamonds(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, n: number): void {
  const k = Math.max(1, Math.round((y1 - y0) / (((x1 - x0) / n) * 1.25)));
  for (let i = 0; i < k; i++) lattice(p, IRON, x0, x1, y0 + ((y1 - y0) * i) / k, y0 + ((y1 - y0) * (i + 1)) / k, z, n);
}

type Opening = { x: number; w: number; lo: number; hi: number; is: 'grille' | 'sash' | 'door' | 'arcade'; rail?: boolean };
/** plain ground floor with openings under flat arches in frames of stone */
function stable(p: Part, length: number, top: number, list: Opening[], wall: Mat): void {
  p.wall(wall, 0, length, -1, top, list.map(({ x, w, lo, hi }) => ({ x, w, lo, hi })), 0, 0.42);
  for (const { x, w, lo, hi, is, rail } of list) {
    const half = w / 2, rise = Math.min(0.42, w * 0.2), n = 10, b = 0.19, d = 0.05;
    flatArch(p, wall, x, half, hi, rise, -0.42, 0);
    // frame of stone round it
    const R = (half * half + rise * rise) / (2 * rise), c = hi - R, a0 = Math.asin(half / R);
    p.arc(STONEGREY, x, c, R, R + b, 0, d, Math.PI / 2 - a0, Math.PI / 2 + a0, n);
    for (const s of [-1, 1]) { p.box(STONEGREY, x + (s < 0 ? -half - b : half), x + (s < 0 ? -half : half + b), Math.max(lo, -1), hi - rise + 0.02, 0, d); p.box(STONEGREY, x + s * (half + b / 2) - b / 2 - 0.05, x + s * (half + b / 2) + b / 2 + 0.05, hi - rise - 0.02, hi - rise + 0.13, 0, d + 0.03); }
    if (lo > 0) p.run([[x - half - b, 0], [x + half + b, 0]], [[0, lo - 0.2], [d + 0.03, lo - 0.18], [d + 0.09, lo - 0.05], [d + 0.09, lo], [0, lo + 0.03]], STONEGREY);
    if (is === 'grille') { p.pane({ x, w, lo, hi }, -0.36, 'sash#4d443b', 2, 3, 0.07, '#23292c'); diamonds(p, x - half, x + half, lo, hi, -0.16, Math.max(3, Math.round(w / 0.3))); }
    if (is === 'sash') p.pane({ x, w, lo, hi }, -0.2, BROWN, 3, 5, 0.05, GLASS);
    if (is === 'door') { p.flat('sash#5a4636', x - half, x + half, -1, hi - 0.9, -0.34); p.pane({ x, w, lo: hi - 0.9, hi }, -0.34, 'sash#5a4636', 2, 2, 0.05, GLASS); for (const s of [-1, 1]) for (const [u, v] of [[0.3, 1.0], [1.12, hi - 1.1]]) panel(p, 'sash#5a4636', x + s * half * 0.5 - half * 0.38, x + s * half * 0.5 + half * 0.38, u, v, -0.34, 0.06, 0.03); }
    if (is === 'door') thresholdAndPulls(p, x, w, -0.34);
    if (is === 'arcade') {
      // whitewashed way behind it
      const [u, v, y, t] = [x - half - 0.9, x + half + 0.9, hi + 0.3, -3.2], pale = '#c9c5bb';
      p.flat(pale, u, v, -1, y, t, 0.85);
      p.quad(pale, [u, -1, -0.42], [u, -1, t], [u, y, t], [u, y, -0.42], 0.75); p.quad(pale, [v, -1, t], [v, -1, -0.42], [v, y, -0.42], [v, y, t], 0.75);
      p.quad(pale, [u, y, t], [v, y, t], [v, y, -0.42], [u, y, -0.42], 0.6);
      p.quad('#8a857b', [u, 0.03, -0.1], [v, 0.03, -0.1], [v, 0.03, t], [u, 0.03, t], 0.9);
      p.pane({ x, w: w * 0.7, lo: 0.2, hi: 2.6 }, t + 0.02, 'sash#3b3531', 2, 1, 0.07, GLASS);
      if (rail) diamonds(p, x - half, x + half, 0.08, 1.05, -0.14, 9);
      if (rail) p.box(IRON, x - half, x + half, 1.03, 1.08, -0.16, -0.11, true);
    }
  }
  // worn foot of the wall
  const gaps = [...list.filter((o) => o.lo < 0).map((o): Pt2 => [o.x - o.w / 2 - 0.19, o.x + o.w / 2 + 0.19]), [length, length] as Pt2].sort((a, b) => a[0] - b[0]);
  let s = 0;
  for (const [a, b] of gaps) { if (a - s > 0.05) p.box('#aaa498', s, a, -1, 0.34, 0, 0.06); s = b; }
}

const opening = (x: number, is: Opening['is'], w = 1.35, lo = 0.95, hi = 3.4): Opening => ({ x, is, w, lo: is === 'door' || is === 'arcade' ? -1 : lo, hi });
export const STALLS = { platz: 13.22, braeuner: 58.96, gasse: 52.23, corner: 8.38, habsburger: 54.56, reit: 26.24 };
const { wall: LIME } = STALLBURG;
const PIPE = 'metal#6f716f';
const pipe = (p: Part, x: number): void => { p.limb(PIPE, [x, 0, 0.13], [x, 15, 0.13], 0.06, 0.06, 6); for (const y of [2, 5, 8, 12]) p.box(PIPE, x - 0.09, x + 0.09, y, y + 0.05, 0, 0.21); };

export const josefsplatzStallPlatz = (p: Part): void => stable(p, STALLS.platz, 5.9, [opening(1.28, 'grille', 0.95), { ...opening(7.84, 'arcade', 1.9), rail: true }], LIME);
export function josefsplatzStallBraeuner(p: Part): void {
  const L = STALLS.braeuner, X = axes(L, 15, [3, 3]);
  stable(p, L, 5.9, Array.from({ length: 15 }, (_, k) => (k === 0 ? opening(X(0), 'arcade', 2.5, -1, 3.45) : k === 1 ? opening(X(1), 'door', 1.05, -1, 3.6) : opening(X(k), 'grille', 1.2))), LIME);
  pipe(p, X(7.5));
}
export function josefsplatzStallGasse(p: Part): void {
  const L = STALLS.gasse, X = axes(L, 13, [3, 3]);
  stable(p, L, 5.9, Array.from({ length: 12 }, (_, k) => opening(X(k), 'sash', 1.25, 0.95, 3.8)), LIME);
}
export const josefsplatzStallCorner = (p: Part): void => stable(p, STALLS.corner, 5.9, [], LIME);
export function josefsplatzStallHabsburger(p: Part): void {
  const L = STALLS.habsburger, X = axes(L, 14, [3, 3]);
  stable(p, L, 5.9, Array.from({ length: 14 }, (_, k) => (k === 13 ? opening(X(13), 'arcade', 2.3, -1, 3.55) : k > 9 ? opening(X(k), 'grille', 1.45, 0.85) : k === 9 ? opening(X(9), 'door', 1.05, -1, 4.0) : opening(X(k), 'sash', 1.0, 0.95, 3.5))), LIME);
  shield(p, STONEGREY, X(13), 4.72, 0.02, 0.62, 0.86);
  pipe(p, L - 1.75); pipe(p, X(6.5));
}
export function josefsplatzStallReit(p: Part): void {
  const L = STALLS.reit;
  stable(p, L, 5.9, STALLREIT.map((t, k) => (k ? opening(t * L, 'grille', 1.0, 1.0) : { ...opening(t * L, 'arcade', 1.9), rail: true })), LIME);
}
export const STALLREIT = [0.25, 0.53, 0.66, 0.79, 0.91];

// ---------------------------------------------------------------- Kleines Michaelerhaus

/** hood on a frieze with a keystone; y: top of the frame */
export function josefsplatzHood(kind: 'flat' | 'gable' | 'bow' | 'shell') {
  return (p: Part, { x0, y, m }: Place): void => stamp(p, `jh${kind}${m}`, x0, y, 0, (q) => {
    const t = kind === 'shell' ? 0.42 : 0.26, e = 1.02;
    q.box(m, -0.78, 0.78, -0.02, t, 0, 0.09);
    for (const s of [-1, 1]) q.box(m, s * 0.86 - 0.1, s * 0.86 + 0.1, -0.3, t, 0, 0.13);
    if (kind !== 'shell') bevel(q, m, [[-0.09, -0.16], [0.09, -0.16], [0.14, t - 0.02], [-0.14, t - 0.02]], 0.08, 0.08, 0.02);
    const line: Pt2[] = [[0, 0], [0.12, 0.02], [0.14, 0.08], [0.28, 0.12], [0.3, 0.2], [0.3, 0.24], [0, 0.28]];
    if (kind === 'flat' || kind === 'gable') q.run([[-e, 0], [e, 0]], line.map(([d, v]): Pt2 => [d, t + v]), m);
    const raking = (o: Pt2[]) => { for (let i = 0; i + 1 < o.length; i++) for (const [a, b, d] of [[0, 0.1, 0.2], [0.1, 0.2, 0.32]]) { const [u, v] = [o[i], o[i + 1]]; q.quad(m, [u[0], u[1] + a, d], [v[0], v[1] + a, d], [v[0], v[1] + b, d], [u[0], u[1] + b, d]); q.quad(m, [u[0], u[1] + b, d], [v[0], v[1] + b, d], [v[0], v[1] + b, 0], [u[0], u[1] + b, 0]); q.quad(m, [u[0], u[1] + a, 0], [v[0], v[1] + a, 0], [v[0], v[1] + a, d], [u[0], u[1] + a, d], 0.8); } };
    if (kind === 'gable') { q.prism(m, [[-e, t + 0.24], [e, t + 0.24], [0, t + 0.68]], 0, 0.08); raking([[-e - 0.04, t + 0.2], [0, t + 0.64]]); raking([[0, t + 0.64], [e + 0.04, t + 0.2]]); }
    if (kind === 'bow') { const o = Array.from({ length: 13 }, (_, i): Pt2 => { const u = -1 + i / 6; return [u * e, t + 0.05 + 0.32 * Math.sqrt(1 - u * u * 0.96)]; }); q.prism(m, [[-e, t - 0.02], [e, t - 0.02], ...[...o].reverse()], 0, 0.08); raking(o); }
    if (kind === 'shell') {
      const o: Pt2[] = [[-e, t], [-0.56, t + 0.16], ...Array.from({ length: 9 }, (_, i): Pt2 => { const a = Math.PI * (0.9 - (0.8 * i) / 8); return [Math.cos(a) * 0.55, t + 0.06 + Math.sin(a) * 0.42]; }), [0.56, t + 0.16], [e, t]];
      q.prism(m, [[-e, t - 0.04], [e, t - 0.04], ...[...o].reverse()], 0, 0.08); raking(o); lowShell(q, m, 0.04, 0.44);
    }
  });
}
/** sill on a hanging panel */
export function josefsplatzSill(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jsill${m}`, x0, y, 0, (q) => {
    q.run([[-0.95, 0], [0.95, 0]], [[0, -0.16], [0.1, -0.14], [0.2, -0.06], [0.2, 0.0], [0, 0.03]], m);
    q.box(m, -0.8, 0.8, -0.36, -0.15, 0, 0.07); q.box(m, -0.68, 0.68, -0.52, -0.36, 0, 0.07);
  });
}
/** box with red geraniums on a sill */
export function josefsplatzFlowers(p: Part, { x0, y }: Place): void {
  stamp(p, 'jfl', x0, y, 0, (q) => {
    q.box('#4a3a30', -0.55, 0.55, 0, 0.17, 0.02, 0.2, true);
    q.detail(0.1, () => { for (let i = 0; i < 9; i++) { const u = -0.5 + i * 0.125, k = Math.sin(i * 7.3) * 0.5 + 0.5; q.ball('#3c5a30', [u, 0.2 + k * 0.05, 0.12 + k * 0.04], [0.09, 0.08, 0.08], 5); q.ball('#a52a30', [u + 0.03, 0.29 + k * 0.05, 0.12 + k * 0.05], [0.05, 0.045, 0.05], 5); } });
  });
}
/** joints of a corner strip */
export const josefsplatzStrip = (p: Part, { x0, m }: Place): void => blocks(p, m, x0, x0 + 1.35, 5.75, 19.7, 0.62, 0, 0.035, { len: 99 });

// ---------------------------------------------------------------- the two houses of Count Fries, Bräunerstraße 11 and 11a

export const FRIES = { wall: '#d1cabb', trim: '#a49c8a', low: '#c9c4b6', sash: 'sash#dcdad3' } as const;
const { low: LOW } = FRIES;
interface Fries { length: number; /** openings; a shop reaches to the pavement */ list: Array<{ x: number; is: 'shop' | 'way' | 'window' | 'blind' }>; gate?: number; /** sunken fields under the belt */ fields: Pt2[]; /** corner strips */ strips?: Pt2[]; wood?: Mat }
function fries(p: Part, { length: L, list, gate, fields, strips = [], wood = 'sash#4a372c' }: Fries): void {
  const TOP = 5.8, R = 1.36, S = 3.25, size = (is: string): [number, number, number] => (is === 'window' ? [1.2, 1.5, 3.55] : is === 'way' ? [1.25, -1, 3.35] : [1.45, 0.42, 3.55]);
  const wins: Win[] = list.filter((o) => o.is !== 'blind').map(({ x, is }) => { const [w, lo, hi] = size(is); return { x, w, lo, hi }; });
  if (gate !== undefined) wins.push({ x: gate, w: R * 2, lo: -1, hi: S + R, arch: true });
  p.wall(LOW, 0, L, -1, TOP, wins, 0, 0.34);
  for (const { x, is } of list) {
    const [w, lo, hi] = size(is), o: Win = { x, w, lo, hi };
    if (is === 'shop') {
      p.pane(o, -0.2, wood, 2, 0, 0.07, '#2c363a');
      p.box(wood, x - w / 2, x + w / 2, 2.72, 2.84, -0.2, -0.08); p.box(wood, x - w / 2, x + w / 2, lo, lo + 0.5, -0.2, -0.12);
      p.detail(0.1, () => { for (let i = 0; i < 9; i++) p.box('#8f8a7e', x - 0.24, x + 0.24, -0.42 + i * 0.08, -0.38 + i * 0.08, 0, 0.09); });
    }
    if (is === 'way') { p.flat(wood, x - w / 2, x + w / 2, -1, 2.55, -0.32); p.pane({ ...o, lo: 2.55 }, -0.32, wood, 2, 1, 0.06, GLASS); for (const s of [-1, 1]) for (const [a, b] of [[0.25, 1.05], [1.2, 2.35]]) panel(p, wood, x + s * 0.31 - 0.22, x + s * 0.31 + 0.22, a, b, -0.32, 0.06, 0.03); }
    if (is === 'way') thresholdAndPulls(p, x, w, -0.32);
    if (is === 'window') {
      p.pane(o, -0.17, FRIES.sash, 2, 3, 0.06, GLASS);
      p.surround(LOW, o, 0, 0.13, 0.05, 0);
      p.run([[x - 0.82, 0], [x + 0.82, 0]], [[0, 1.33], [0.1, 1.36], [0.15, 1.46], [0.15, 1.5], [0, 1.53]], LOW);
      // cellar window behind bars
      p.box('#2a2826', x - 0.42, x + 0.42, 0.12, 0.52, 0, 0.075); p.detail(0.08, () => { for (let i = 0; i < 6; i++) p.box(IRON, x - 0.36 + i * 0.144 - 0.012, x - 0.36 + i * 0.144 + 0.012, 0.12, 0.52, 0.07, 0.1); });
    }
  }
  if (gate !== undefined) {
    // deep passage with an oak gate far inside
    const d = -1.5, way = '#b9b3a4', n = 14;
    p.quad(way, [gate - R, -1, -0.34], [gate - R, -1, d], [gate - R, S, d], [gate - R, S, -0.34], 0.7); p.quad(way, [gate + R, -1, d], [gate + R, -1, -0.34], [gate + R, S, -0.34], [gate + R, S, d], 0.7);
    for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k): Pt2 => [gate + Math.cos((Math.PI * k) / n) * R, S + Math.sin((Math.PI * k) / n) * R]); p.quad(way, [a[0], a[1], d], [b[0], b[1], d], [b[0], b[1], -0.34], [a[0], a[1], -0.34], 0.6); }
    p.arc(wood, gate, S, 0, R, d - 0.02, d, 0, Math.PI, n); p.flat(wood, gate - R, gate + R, -1, S, d);
    p.box(wood, gate - R, gate + R, S - 0.1, S + 0.08, d, d + 0.1); p.box(wood, gate - 0.07, gate + 0.07, -1, S + R, d, d + 0.08);
    for (const s of [-1, 1]) for (const [a, b] of [[0.2, 1.1], [1.25, 3.0]]) panel(p, wood, gate + s * 0.7 - 0.48, gate + s * 0.7 + 0.48, a, b, d, 0.09, 0.05);
    // arch on imposts, with a wedge at its crown, and stones that keep wheels off
    p.arc(LOW, gate, S, R, R + 0.2, 0, 0.07, 0, Math.PI, 20); p.arc(LOW, gate, S, R + 0.2, R + 0.29, 0, 0.12, 0, Math.PI, 20);
    bevel(p, LOW, [[gate - 0.13, S + R - 0.04], [gate + 0.13, S + R - 0.04], [gate + 0.2, TOP - 0.42], [gate - 0.2, TOP - 0.42]], 0, 0.2, 0.03);
    for (const s of [-1, 1]) {
      const [a, b] = [gate + s * R, gate + s * (R + 0.46)].sort((u, v) => u - v);
      p.box(LOW, a, b, -1, S - 0.16, 0, 0.07);
      p.run([[a - 0.02, 0], [b + 0.02, 0]], [[0, S - 0.18], [0.09, S - 0.17], [0.1, S - 0.09], [0.17, S - 0.04], [0.17, S + 0.02], [0, S + 0.03]], LOW);
      p.lathe('#a9a396', [[0.23, -1], [0.22, 0.5], [0.17, 0.78], [0.07, 0.9], [0, 0.92]], gate + s * (R + 0.2), 0.2, 9);
    }
  }
  // sunken fields: their edge stands round them
  for (const [a, b] of fields) { panel(p, LOW, a, b, 4.0, 5.12, 0, 0.07, 0.035); panel(p, LOW, a + 0.12, b - 0.12, 4.12, 5.0, 0, 0.035, 0.018); }
  for (const [a, b] of strips) {
    p.box(LOW, a, b, -1, 5.42, 0, 0.09); p.box(LOW, a, b, -1, 0.62, 0, 0.14);
    for (const [u, v] of [[0.95, 3.5], [3.85, 5.05]]) panel(p, LOW, a + 0.18, b - 0.18, u, v, 0.09, 0.07, 0.035);
  }
  p.run([[0, 0], [L, 0]], [[0, 5.38], [0.1, 5.4], [0.1, 5.5], [0.16, 5.56], [0.16, 5.62], [0, 5.66]], LOW);
  const gaps = [...list.filter((o) => o.is === 'way').map(({ x }): Pt2 => [x - 0.63, x + 0.63]), ...(gate === undefined ? [] : [[gate - R - 0.46, gate + R + 0.46] as Pt2]), [L, L] as Pt2].sort((a, b) => a[0] - b[0]);
  let s = 0;
  for (const [a, b] of gaps) { if (a - s > 0.05) p.box('#aaa598', s, a, -1, 0.4, 0, 0.06); s = b; }
}
export const FRIESAT = { braeuner: [0.105, 0.243, 0.381, 0.519, 0.657, 0.795, 0.93], gasse: [0.18, 0.415, 0.57, 0.718, 0.866] };
const B11 = FRIESAT.braeuner.map((t) => t * 22.78), G11 = FRIESAT.gasse.map((t) => t * 20.94);
export const josefsplatzFries11 = (p: Part): void => fries(p, { length: 22.78, gate: B11[3], list: B11.flatMap((x, k) => (k === 3 ? [] : [{ x, is: k === 5 ? 'way' as const : 'shop' as const }])), fields: [[B11[0] - 0.8, B11[2] + 0.75], [B11[4] - 0.75, B11[6] + 0.8]], strips: [[0.05, 1.35]] });
export const josefsplatzFries3 = (p: Part): void => fries(p, { length: 20.94, list: G11.map((x, k) => ({ x, is: k === 3 ? 'way' as const : 'shop' as const })), fields: [[1.75, G11[4] + 0.8]], strips: [[20.94 - 1.35, 20.89], [0.05, 1.35]] });
const A11 = axes(21.8, 6, [1.97, 1.97]);
/** quieter: windows with sills over barred cellar lights */
export const josefsplatzFries11a = (p: Part): void => fries(p, { length: 21.8, gate: A11(2), list: [0, 1, 3, 4, 5].map((k) => ({ x: A11(k), is: 'window' as const })), fields: [0, 1, 3, 4, 5].map((k): Pt2 => [A11(k) - 0.72, A11(k) + 0.72]) });
/** round shop sign on an arm across the pavement */
export function josefsplatzRoundSign(p: Part, { x0: x, y }: Place): void {
  p.limb(IRON, [x, y + 0.72, 0], [x, y + 0.72, 1.25], 0.025, 0.025, 6);
  for (const s of [-1, 1]) for (const [r, d, m] of [[0.56, 0.05, '#e4e3dc'], [0.62, 0.04, IRON]] as Array<[number, number, Mat]>) for (let i = 0; i < 20; i++) {
    const [a, b] = [i, i + 1].map((k) => (k / 20) * Math.PI * 2), u = x + s * d, q: V3[] = [[u, y, 0.72], [u, y + Math.cos(a) * r, 0.72 + Math.sin(a) * r], [u, y + Math.cos(b) * r, 0.72 + Math.sin(b) * r]];
    if (s > 0) p.tri(m, q[0], q[1], q[2]); else p.tri(m, q[0], q[2], q[1]);
  }
}
/** sill on two small consoles */
export function josefsplatzFriesSill(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jfs${m}`, x0, y, 0, (q) => {
    q.run([[-0.92, 0], [0.92, 0]], [[0, -0.17], [0.1, -0.15], [0.19, -0.06], [0.19, 0], [0, 0.03]], m);
    for (const s of [-1, 1]) q.box(m, s * 0.76 - 0.09, s * 0.76 + 0.09, -0.42, -0.16, 0, 0.12);
  });
}

// ---------------------------------------------------------------- college of the Barnabites, Habsburgergasse 12 and 10a

export const BARNABITES = { wall: '#d1c8b6', trim: '#ab9e88', low: '#cbc1ac', stone: '#aca59b', sash: 'sash#c9cac6' } as const;
const { stone: PORTAL, low: CLAY } = BARNABITES;

/** mouldings swept along a line that rises, falls and steps forward */
export function sweep(p: Part, m: Mat, path: V3[], profile: Pt2[]): void {
  for (let i = 0; i + 1 < path.length; i++) for (let k = 0; k + 1 < profile.length; k++) {
    const at = (s: V3, [d, v]: Pt2): V3 => [s[0], s[1] + v, s[2] + d], [a, b] = [path[i], path[i + 1]];
    p.quad(m, at(a, profile[k]), at(b, profile[k]), at(b, profile[k + 1]), at(a, profile[k + 1]));
  }
  // cheeks at both ends
  for (const [s, e] of [[path[0], -1], [path[path.length - 1], 1]] as Array<[V3, number]>) for (let k = 0; k + 1 < profile.length; k++) {
    const c: V3 = [s[0], s[1] + profile[profile.length - 1][1], 0], u: V3 = [s[0], s[1] + profile[k][1], s[2] + profile[k][0]], v: V3 = [s[0], s[1] + profile[k + 1][1], s[2] + profile[k + 1][0]];
    if (e < 0) p.tri(m, c, u, v); else p.tri(m, c, v, u);
  }
}
/** child that sits on a scroll and looks to the middle; s: side it sits on */
function putto(p: Part, x: number, y: number, z: number, s: 1 | -1): void {
  const m = PORTAL;
  p.limb(m, [x, y + 0.14, z], [x - s * 0.03, y + 0.5, z + 0.02], 0.15, 0.125, 8); p.ball(m, [x - s * 0.05, y + 0.7, z + 0.05], [0.115, 0.13, 0.12], 8);
  p.limb(m, [x - s * 0.04, y + 0.52, z + 0.02], [x - s * 0.05, y + 0.62, z + 0.04], 0.06, 0.06, 6);
  for (const k of [-1, 1]) {
    const a = z + 0.04 + k * 0.08;
    p.limb(m, [x, y + 0.16, a], [x - s * 0.3, y + 0.2 + k * 0.05, a + 0.1], 0.095, 0.075, 7); p.limb(m, [x - s * 0.3, y + 0.2 + k * 0.05, a + 0.1], [x - s * 0.38, y - 0.12, a + 0.1], 0.07, 0.045, 6);
    p.limb(m, [x + k * 0.1, y + 0.48, z + 0.03], [x - s * 0.12 + k * 0.14, y + 0.3, z + 0.17], 0.05, 0.045, 6); p.limb(m, [x - s * 0.12 + k * 0.14, y + 0.3, z + 0.17], [x - s * 0.25, y + 0.42, z + 0.2], 0.043, 0.034, 6);
  }
  // wing
  p.limb(m, [x + s * 0.08, y + 0.5, z - 0.08], [x + s * 0.34, y + 0.62, z - 0.06], 0.07, 0.02, 5);
}
/** portal round the arch: pilasters, a cornice that swings up over the keystone, a saint between two children, window with gable. y: pavement */
function barnabitePortal(p: Part, x: number): void {
  stamp(p, 'barnabite', x, 0, 0, (q) => {
    const m = PORTAL;
    for (const s of [-1, 1]) {
      const bar = (a: number, b: number, y0: number, y1: number, d: number, z = 0) => q.box(m, Math.min(s * a, s * b), Math.max(s * a, s * b), y0, y1, z, z + d);
      bar(1.58, 2.02, -1, 5.1, 0.2); bar(1.7, 1.9, 1.5, 4.95, 0.05, 0.2); bar(1.42, 1.58, -1, 5.1, 0.1);
      bar(1.52, 2.08, -1, 1.15, 0.3); q.run([[s < 0 ? -2.1 : 1.5, 0], [s < 0 ? -1.5 : 2.1, 0]], [[0.3, 1.15], [0.33, 1.2], [0.33, 1.27], [0.2, 1.36], [0, 1.36]], m);
      // consoles that carry the arch
      scroll(q, m, s * 1.5, 2.95, 3.72, 0.06, 0.26, 0.2);
      // scroll that leans on the panel above, with an eye at its foot
      volute(q, m, s * 1.84, 6.16, 0.06, 0.26, s < 0 ? -1 : 1, 0.14);
      const o = Array.from({ length: 11 }, (_, i): Pt2 => { const t = i / 10; return [s * (1.5 + 0.52 * (1 - t) ** 2.2 - 0.05 * Math.sin(t * Math.PI)), 6.2 + t * 1.5]; });
      for (let i = 0; i < 10; i++) {
        const [a, b] = [o[i], o[i + 1]], c: V3[] = [[s * 1.36, a[1], 0.18], [a[0], a[1], 0.18], [b[0], b[1], 0.18], [s * 1.36, b[1], 0.18]];
        if (s > 0) q.quad(m, c[0], c[1], c[2], c[3]); else q.quad(m, c[1], c[0], c[3], c[2]);
        const e: V3[] = [[a[0], a[1], 0.18], [a[0], a[1], 0], [b[0], b[1], 0], [b[0], b[1], 0.18]];
        if (s > 0) q.quad(m, e[0], e[1], e[2], e[3]); else q.quad(m, e[1], e[0], e[3], e[2]);
      }
      // children on scrolls
      volute(q, m, s * 0.62, 6.44, 0.18, 0.2, s < 0 ? 1 : -1, 0.24);
      q.prism(m, s < 0 ? [[-1.42, 5.75], [-0.5, 6.1], [-0.52, 6.42], [-0.9, 6.36], [-1.4, 6.02]] : [[0.5, 6.1], [1.42, 5.75], [1.4, 6.02], [0.9, 6.36], [0.52, 6.42]], 0.1, 0.42);
      putto(q, s * 0.98, 6.32, 0.28, s as 1 | -1);
      // strips beside the window with hanging leaves
      bar(1.36, 1.66, 7.98, 10.05, 0.16); bar(1.42, 1.6, 8.1, 9.5, 0.04, 0.16);
      q.detail(0.08, () => { for (const k of [0, 1, 2]) leaf(q, m, [s * 1.51, 9.92 - k * 0.17], [s * 1.51, 9.66 - k * 0.17], 0.2 - k * 0.045, 0.2, 0.09, 0, true); });
      bar(1.3, 1.74, 10.05, 10.3, 0.24);
      // broken gable: level ends, then it climbs
      sweep(q, m, s < 0 ? [[-2.0, 10.3, 0.12], [-1.38, 10.3, 0.12], [-1.38, 10.46, 0.02], [0, 11.36, 0.02]] : [[0, 11.36, 0.02], [1.38, 10.46, 0.02], [1.38, 10.3, 0.12], [2.0, 10.3, 0.12]], [[0, 0], [0.12, 0.02], [0.14, 0.12], [0.3, 0.17], [0.38, 0.24], [0.38, 0.33], [0, 0.4]]);
    }
    q.prism(m, [[-1.38, 10.05], [1.38, 10.05], [1.38, 10.5], [0, 11.4], [-1.38, 10.5]], 0, 0.1);
    q.box(m, -1.4, 1.4, 10.02, 10.2, 0, 0.18); q.box(m, -0.1, 0.1, 7.98, 10.05, 0, 0.13);
    // arms with a cross, among scrolls
    shield(q, m, 0, 10.62, 0.16, 0.95, 1.1); q.box('metal#b79a56', -0.025, 0.025, 10.42, 10.9, 0.3, 0.34); q.box('metal#b79a56', -0.13, 0.13, 10.7, 10.75, 0.3, 0.34);
    q.detail(0.1, () => { for (const s of [-1, 1]) for (const [a, b, c, d, w] of [[0.36, 10.45, 0.72, 10.66, 0.2], [0.42, 10.3, 0.95, 10.36, 0.2], [0.3, 10.95, 0.55, 11.02, 0.16], [0.8, 10.28, 1.18, 10.24, 0.12]]) leaf(q, m, [s * a, b], [s * c, d], w, 0.16, 0.12, s * 0.06, true); });
    // arch
    q.arc(m, 0, 3.4, 1.35, 1.47, 0, 0.12, 0, Math.PI, 20); q.arc(m, 0, 3.4, 1.47, 1.6, 0, 0.17, 0, Math.PI, 20);
    q.wall(m, -1.58, 1.58, 3.4, 5.2, [{ x: 0, w: 2.7, lo: 2, hi: 4.75, arch: true }], 0.05, 0.1);
    // cornice: level at the ends, swinging up and out in the middle
    const line = (u: number): V3 => { const t = Math.min(1, Math.max(0, (1.75 - Math.abs(u)) / 1.2)), k = t * t * (3 - 2 * t); return [u, 5.06 + 0.62 * k, 0.14 + (Math.abs(u) < 0.56 ? 0.3 : 0.12 * k)]; };
    const path = [-2.12, -1.9, -1.75, -1.55, -1.35, -1.15, -0.95, -0.75, -0.561, -0.559, -0.3, 0, 0.3, 0.559, 0.561, 0.75, 0.95, 1.15, 1.35, 1.55, 1.75, 1.9, 2.12].map(line);
    sweep(q, m, path, [[-0.14, 0], [0.06, 0.02], [0.08, 0.14], [0.16, 0.18], [0.3, 0.28], [0.34, 0.34], [0.34, 0.43], [0.4, 0.47], [0.4, 0.53], [-0.14, 0.58]]);
    q.prism(m, [[-1.58, 5.19], [1.58, 5.19], ...path.filter((v) => Math.abs(v[0]) < 1.6 && Math.abs(v[0]) !== 0.559).map((v): Pt2 => [v[0], v[1] + 0.1]).reverse()], 0, 0.05);
    scroll(q, m, 0, 4.42, 5.72, 0.1, 0.42, 0.42);
    // panel behind the saint and the sill of the window
    q.box(m, -1.42, 1.42, 5.6, 7.72, 0, 0.1); panel(q, m, -1.3, 1.3, 6.35, 7.6, 0.1, 0.07, 0.04);
    q.run([[-1.86, 0], [-1.36, 0], [-1.36, -0.0801], [1.36, -0.0801], [1.36, 0], [1.86, 0]].map(([a, b]): Pt2 => [a, b]), [[0.08, 7.68], [0.2, 7.72], [0.22, 7.8], [0.36, 7.87], [0.36, 7.95], [0.08, 8.0]], m);
    q.box(m, -0.46, 0.46, 6.2, 6.58, 0.05, 0.62); q.run([[-0.46, -0.62], [0.46, -0.62]], [[0, 6.5], [0.06, 6.54], [0.06, 6.62], [-0.5, 6.64]], m);
    statue(q, '#b8b1a6', 0, 6.62, 0.36, 1.95, 0);
  });
}

const DARKOAK = 'sash#2f2721';
/** x, half width and head of the entrances; `steps`: a small door behind a splayed niche, up four steps */
interface Entrance { x: number; steps: boolean }
interface College { length: number; grilles: number[]; shops: Array<{ x: number; w: number; hi: number; glass: boolean }>; portal: Entrance }
function college(p: Part, { length: L, grilles, shops, portal: { x, steps } }: College): void {
  const R = 1.35, S = 3.4, TOP = 6.15, low = grilles.map((g) => ({ x: g, w: 1.0, lo: 0.0, hi: 0.72 }));
  // openings lie over each other: two walls, one above the other
  p.wall(CLAY, 0, L, -1, 1.5, [...low, ...shops.map((o) => ({ x: o.x, w: o.w, lo: -1, hi: 1.5 })), { x, w: R * 2, lo: -1, hi: 1.5 }], 0, 0.36);
  p.wall(CLAY, 0, L, 1.5, TOP, [...grilles.map((g) => ({ x: g, w: 1.42, lo: 2.42, hi: 4.62 })), ...shops.map((o) => ({ x: o.x, w: o.w, lo: 1.5, hi: o.hi })), { x, w: R * 2, lo: 1.5, hi: S + R, arch: true }], 0, 0.36);
  for (const g of grilles) {
    p.pane({ x: g, w: 1.42, lo: 2.42, hi: 4.62 }, -0.3, 'sash#54483c', 2, 3, 0.06, '#23292c'); diamonds(p, g - 0.71, g + 0.71, 2.42, 4.62, -0.12, 5);
    p.surround(CLAY, { x: g, w: 1.42, lo: 2.42, hi: 4.62 }, 0, 0.2, 0.045, 0);
    p.run([[g - 1.0, 0], [g + 1.0, 0]], [[0, 2.24], [0.12, 2.27], [0.17, 2.36], [0.17, 2.41], [0, 2.44]], CLAY);
    p.flat('#1f1d1b', g - 0.5, g + 0.5, 0, 0.72, -0.34); p.detail(0.1, () => { for (let i = 0; i < 7; i++) p.box(IRON, g - 0.44 + i * 0.147 - 0.013, g - 0.44 + i * 0.147 + 0.013, 0, 0.72, -0.16, -0.13); });
  }
  for (const { x: a, w, hi, glass } of shops) {
    const h = w / 2, bar = hi - 1.0;
    p.pane({ x: a, w, lo: bar, hi }, -0.24, DARKOAK, 2, 1, 0.08, GLASS); p.box(DARKOAK, a - h, a + h, bar - 0.09, bar + 0.05, -0.24, -0.1);
    if (glass) { p.pane({ x: a, w, lo: 0.1, hi: bar }, -0.24, DARKOAK, 2, 0, 0.1, '#2c363a'); p.box(DARKOAK, a - h, a + h, -1, 0.45, -0.24, -0.17); }
    else { p.pane({ x: a, w, lo: -1, hi: bar }, -0.5, DARKOAK, 2, 0, 0.1, '#2c363a'); for (const s of [-1, 1]) p.box(DARKOAK, a + (s < 0 ? -h : h - 0.09), a + (s < 0 ? -h + 0.09 : h), -1, hi, -0.5, -0.04); }
    for (const s of [-1, 1]) p.box(DARKOAK, a + (s < 0 ? -h - 0.1 : h), a + (s < 0 ? -h : h + 0.1), -1, hi + 0.1, 0, 0.035); p.box(DARKOAK, a - h, a + h, hi, hi + 0.1, 0, 0.035);
  }
  const ring = (r: number, spring: number, foot: number, n = 16): Pt2[] => [[x + r, foot], ...Array.from({ length: n + 1 }, (_, i): Pt2 => [x + Math.cos((Math.PI * i) / n) * r, spring + Math.sin((Math.PI * i) / n) * r]), [x - r, foot]];
  const leaf2 = (r: number, foot: number, spring: number, z: number) => {
    p.flat(DARKOAK, x - r, x + r, foot, spring, z); p.arc(DARKOAK, x, spring, 0, r, z - 0.02, z, 0, Math.PI, 16);
    p.box(DARKOAK, x - 0.05, x + 0.05, foot, spring + r * 0.98, z, z + 0.05); p.box(DARKOAK, x - r, x + r, spring - 0.05, spring + 0.07, z, z + 0.08);
    const h = spring - foot;
    for (const s of [-1, 1]) for (const [a, b] of [[0.05, 0.34], [0.39, 0.62], [0.67, 0.95]]) { const c = x + s * r * 0.52; panel(p, DARKOAK, c - r * 0.38, c + r * 0.38, foot + a * h, foot + b * h, z, 0.07, 0.04); }
    p.detail(0.06, () => p.ball('metal#a8905a', [x + 0.14, foot + 1.05, z + 0.08], 0.045, 6));
  };
  if (steps) {
    // splayed niche, the small door at its back
    const r = 0.92, foot = 0.98, z0 = -0.3, z1 = -0.95, A = ring(R, S, 0.5), B = ring(r, 3.2, foot);
    for (let i = 0; i + 1 < A.length; i++) p.quad(PORTAL, [A[i][0], A[i][1], z0], [A[i + 1][0], A[i + 1][1], z0], [B[i + 1][0], B[i + 1][1], z1], [B[i][0], B[i][1], z1], 0.9);
    for (const s of [-1, 1]) { const [a, b, c] = [x + s * R, x + s * r, foot]; const o: V3[] = [[a, -1, z0], [b, -1, z1], [b, c, z1], [a, c, z0]]; if (s > 0) p.quad(PORTAL, o[1], o[0], o[3], o[2], 0.85); else p.quad(PORTAL, o[0], o[1], o[2], o[3], 0.85); }
    leaf2(r, foot, 3.2, z1);
    for (let k = 0; k < 4; k++) { const out = 0.98 - k * 0.34, half = k < 2 ? 1.72 - k * 0.12 : R, y = 0.245 * (k + 1); p.box('#aca08c', x - half, x + half, -1, y - 0.05, k < 2 ? 0 : -0.95, out, true); p.box('#b3a793', x - half - 0.03, x + half + 0.03, y - 0.05, y, k < 2 ? 0 : -0.95, out + 0.04, true); }
    for (const s of [-1, 1]) p.limb(IRON, [x + s * 1.22, 2.0, -0.42], [x + s * 1.42, 1.25, 0.62], 0.025, 0.025, 6);
    for (const [s, t] of [[-1, 'N'], [1, '1']] as Array<[number, string]>) { p.box('#2d2b2a', x + s * 1.28 - 0.17, x + s * 1.28 + 0.17, 4.72, 5.02, 0.05, 0.08); p.text('#cfcabd', t, x + s * 1.28 - (s > 0 ? 0.05 : 0), 4.79, 0.17, 0.08, 0.01, 6.4, true); }
    // the type has no 2
    p.detail(0.03, () => { const o: Pt2[] = [[0.02, 0.13], [0.05, 0.165], [0.09, 0.165], [0.11, 0.13], [0.1, 0.09], [0.02, 0.01], [0.12, 0.01]]; for (let i = 0; i + 1 < o.length; i++) p.limb('#cfcabd', [x + 1.28 + o[i][0], 4.79 + o[i][1], 0.085], [x + 1.28 + o[i + 1][0], 4.79 + o[i + 1][1], 0.085], 0.011, 0.011, 4); });
  } else leaf2(R, -1, S, -0.32);
  barnabitePortal(p, x);
  // smooth foot of the wall, a little proud
  const gaps = [...grilles.map((g): Pt2 => [g - 0.5, g + 0.5]), ...shops.map((o): Pt2 => [o.x - o.w / 2 - 0.1, o.x + o.w / 2 + 0.1]), [x - 2.08, x + 2.08] as Pt2, [L, L] as Pt2].sort((a, b) => a[0] - b[0]);
  let s = 0;
  for (const [a, b] of gaps) { if (a - s > 0.05) p.box(CLAY, s, a, -1, 0.95, 0, 0.035); s = b; }
}
const STEP = 4.507;
const col = (from: number) => (k: number): number => from + STEP * k;
const C12 = col(STEP / 2), C10 = col(7.5 * STEP - 31.3);
export const COLLEGE = { south: [0, 1, 2, 3, 4, 5, 6].map((k) => C12(k) / 31.3), north: [0, 1, 2, 3, 4, 5].map((k) => C10(k) / 27.3) };
export const josefsplatzCollege = (p: Part): void => college(p, { length: 31.3, grilles: [2, 3, 4, 5, 6].map(C12), shops: [{ x: C12(0), w: 1.9, hi: 4.45, glass: true }], portal: { x: C12(1), steps: true } });
export function josefsplatzCollegeNorth(p: Part): void {
  college(p, { length: 27.3, grilles: [0, 1, 2, 3].map(C10), shops: [{ x: C10(5) + 0.1, w: 1.75, hi: 4.9, glass: false }], portal: { x: C10(4), steps: false } });
  p.box('#2d2b2a', C10(4) + 2.32, C10(4) + 2.6, 3.35, 3.6, 0, 0.03); p.text('#cfcabd', '10A', C10(4) + 2.46, 3.42, 0.12, 0.03, 0.01, 6.4, true);
}
/** thin moulded shelf under a window */
export function josefsplatzShelf(p: Part, { x0, y, m }: Place): void { stamp(p, `jsh${m}`, x0, y, 0, (q) => q.run([[-0.98, 0], [0.98, 0]], [[0, -0.2], [0.07, -0.18], [0.15, -0.08], [0.15, -0.01], [0, 0.02]], m)); }
export function josefsplatzShelfWide(p: Part, { x0, y, m }: Place): void { stamp(p, `jshw${m}`, x0, y, 0, (q) => q.run([[-1.6, 0], [1.6, 0]], [[0, -0.2], [0.07, -0.18], [0.15, -0.08], [0.15, -0.01], [0, 0.02]], m)); }

// ---------------------------------------------------------------- Palais Attems-Gilleis, Stallburggasse 4

export const ATTEMS = { wall: '#cdc7be', trim: '#d3cec5', rough: '#c7c1b7', sash: 'sash#33292a', iron: 'iron#3c5348' } as const;
/** scrolled consoles beside a window of the first floor and shell work between them. y: top of the window */
export function josefsplatzAttemsHead(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jah${m}`, x0, y, 0, (q) => {
    for (const s of [-1, 1]) { scroll(q, m, s * 0.93, 0.1, 0.92, 0, 0.3, 0.19); q.box(m, s * 0.93 - 0.08, s * 0.93 + 0.08, -0.35, 0.1, 0, 0.09); }
    q.box(m, -0.83, 0.83, 0.2, 0.26, 0, 0.09); q.box(m, -0.83, 0.83, 0.8, 0.9, 0, 0.14);
    q.detail(0.1, () => { shield(q, m, 0, 0.52, 0.03, 0.42, 0.46); for (const s of [-1, 1]) { leaf(q, m, [s * 0.2, 0.5], [s * 0.7, 0.62], 0.2, 0.03, 0.08, s * 0.08, true); } });
  });
}
/** hood that swings up in the middle over an arched window, with a keystone. y: crown of the window */
export function josefsplatzAttemsHood(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jaho${m}`, x0, y, 0, (q) => {
    const at = (u: number): V3 => { const t = Math.max(0, 1 - Math.abs(u) / 0.78); return [u, 0.22 + 0.36 * Math.sin((t * Math.PI) / 2), 0]; };
    sweep(q, m, [-1.02, -0.8, -0.65, -0.5, -0.35, -0.2, 0, 0.2, 0.35, 0.5, 0.65, 0.8, 1.02].map(at), [[0, 0], [0.08, 0.01], [0.1, 0.09], [0.26, 0.16], [0.3, 0.24], [0.34, 0.3], [0, 0.36]]);
    bevel(q, m, [[-0.11, -0.06], [0.11, -0.06], [0.18, 0.56], [-0.18, 0.56]], 0, 0.2, 0.03);
    q.detail(0.1, () => { for (const s of [-1, 1]) leaf(q, m, [s * 0.22, 0.24], [s * 0.72, 0.14], 0.22, 0.02, 0.09, -s * 0.05, true); });
  });
}
/** sill of the third floor on a curved apron */
export function josefsplatzAttemsSill(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jas${m}`, x0, y, 0, (q) => {
    q.run([[-0.92, 0], [0.92, 0]], [[0, -0.2], [0.1, -0.17], [0.24, -0.07], [0.24, 0], [0, 0.03]], m);
    q.prism(m, [[-0.72, -0.2], [-0.55, -0.44], [0, -0.52], [0.55, -0.44], [0.72, -0.2]], 0, 0.07);
  });
}
/** carved leaves over a window of the top floor, and the panel beside it. y: top of the window */
export const josefsplatzAttemsTop = (p: Part, at: Place): void => topLeaves(p, at, 0), josefsplatzAttemsTopOut = (p: Part, at: Place): void => topLeaves(p, at, 0.14);
function topLeaves(p: Part, { x0, y, m }: Place, z: number): void {
  stamp(p, `jat${m}`, x0, y, z, (q) => q.detail(0.12, () => {
    shield(q, m, 0, 0.36, 0.02, 0.4, 0.42); for (const s of [-1, 1]) { leaf(q, m, [s * 0.2, 0.3], [s * 0.8, 0.4], 0.26, 0.02, 0.1, s * 0.1, true); }
  }));
}
export function josefsplatzAttemsPanel(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jap${m}`, x0, y, 0, (q) => { panel(q, m, -0.42, 0.42, -1.9, 0.55, 0, 0.07, 0.04); q.detail(0.12, () => { rosette(q, m, 0, 0.2, 0.02, 0.2); leaf(q, m, [0, 0.05], [0, -0.6], 0.3, 0.02, 0.09, 0, true); }); });
}
/** arch with rich shell work over the wide window of a corner pavilion. y: top of the window */
export function josefsplatzAttemsArch(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jaa${m}`, x0, y, 0.14, (q) => {
    const n = 14, path = Array.from({ length: n + 1 }, (_, i): V3 => { const a = Math.PI * (1 - i / n); return [Math.cos(a) * 1.2, 0.62 + Math.sin(a) * 0.72, 0.36]; });
    sweep(q, m, path, [[-0.3, 0], [0.08, 0.02], [0.1, 0.12], [0.18, 0.2], [0.24, 0.3], [0.24, 0.38], [-0.36, 0.44]]);
    q.prism(m, [[-1.2, 0.3], [1.2, 0.3], ...path.map(([u, v]): Pt2 => [u, v + 0.05]).reverse()], 0, 0.42);
    for (const s of [-1, 1]) scroll(q, m, s * 1.2, -0.3, 0.62, 0, 0.5, 0.24);
    shield(q, m, 0, 0.74, 0.43, 0.72, 0.8);
    q.detail(0.1, () => { for (const s of [-1, 1]) { leaf(q, m, [s * 0.32, 0.62], [s * 0.96, 0.78], 0.32, 0.42, 0.12, s * 0.12); leaf(q, m, [s * 0.3, 0.5], [s * 0.9, 0.42], 0.24, 0.42, 0.1, 0); } });
  });
}
/** gable of two scrolls round a cartouche, on the eaves; half width w */
const crownOf = (w: number, h: number) => (p: Part, { x0, y, m }: Place): void => stamp(p, `jac${w}${m}`, x0, y, 0.05, (q) => {
  const up = (u: number): number => 0.55 + h * Math.max(0, 1 - Math.abs(u) / (w * 0.86)) ** 1.7, us = Array.from({ length: 21 }, (_, i) => -w + (2 * w * i) / 20);
  q.prism(m, [[-w, -0.2], [w, -0.2], ...us.map((u): Pt2 => [u, up(u)]).reverse()], -0.4, 0);
  sweep(q, m, us.map((u): V3 => [u, up(u) - 0.05, 0]), [[-0.45, 0], [0.14, 0.02], [0.2, 0.12], [0.2, 0.22], [-0.5, 0.27]]);
  for (const s of [-1, 1]) { q.box(m, s * w - 0.28, s * w + 0.28, -0.2, 0.95, -0.45, 0.12, true); volute(q, m, s * w * 0.42, 0.62, 0.02, 0.3, s < 0 ? -1 : 1, 0.12); }
  q.box(m, -0.62, 0.62, 0.5, h + 0.75, -0.4, 0.06, true); q.arc(m, 0, h + 0.75, 0, 0.62, -0.4, 0.06, 0, Math.PI, 12); q.arc(m, 0, h + 0.75, 0.6, 0.76, -0.42, 0.16, 0, Math.PI, 12);
  shield(q, m, 0, h * 0.62 + 0.45, 0.06, 1.1, Math.min(1.7, h));
});
export const josefsplatzAttemsCrown = crownOf(5.2, 1.5);
/** oriel through three storeys on a deep corbel, a balcony on its roof. y: pavement */
export function josefsplatzAttemsBay(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jab${m}`, x0, y, 0, (q) => {
    const { wall, rough, sash, iron } = ATTEMS, h = 1.32, d = 0.92, path: Pt2[] = [[-h, 0], [-h, d], [h, d], [h, 0]];
    q.run(path, [[-d, 7.85], [-0.6, 7.95], [-0.5, 8.2], [-0.12, 8.5], [0, 8.6], [0, 8.75], [0.14, 8.8], [0.2, 8.95], [0.2, 9.05], [0, 9.12]], m);
    q.detail(0.12, () => { shield(q, m, 0, 8.32, 0.5, 0.75, 0.6); for (const s of [-1, 1]) leaf(q, m, [s * 0.4, 8.3], [s * 1.1, 8.42], 0.3, 0.5, 0.16, s * 0.1); });
    const wins: Array<[number, number, boolean]> = [[9.6, 11.8, false], [13.65, 15.66, true], [17.5, 19.3, false]];
    for (const [i, [u, v]] of ([[path[0], path[1]], [path[1], path[2]], [path[2], path[3]]] as Array<[Pt2, Pt2]>).entries()) q.on(u, v, (t, L) => {
      const w = i === 1 ? 1.22 : 0.42, all = wins.map(([lo, hi, arch]): Win => ({ x: L / 2, w, lo, hi, arch: arch && i === 1 }));
      [[9.05, 12.9], [12.9, 16.6], [16.6, 19.8]].forEach(([a, b], k) => t.wall(wall, 0, L, a, b, [all[k]], 0, 0.22));
      for (const o of all) { t.pane(o, -0.2, sash, i === 1 ? 2 : 1, 2, 0.06, GLASS); if (i === 1) { t.surround(m, o, 0, 0.15, 0.08, 0.12); } }
      for (const [a, b] of [[9.5, 12.6], [13.4, 19.6]]) blocks(t, rough, 0.01, L - 0.01, a, b, 0.47, 0, 0.04, { wins: all.map((o) => ({ ...o, arch: false, w: o.w + (i === 1 ? 0.4 : 0.1), lo: o.lo - 0.2, hi: o.hi + 0.2 })), len: 99 });
      if (i !== 1) return;
      const n = 12, arch = Array.from({ length: n + 1 }, (_, k): V3 => { const a = Math.PI * (1 - k / n); return [L / 2 + Math.cos(a) * 0.95, 12.62 + Math.sin(a) * 0.62, 0.02]; });
      sweep(t, m, arch, [[0, 0], [0.12, 0.02], [0.14, 0.12], [0.32, 0.2], [0.38, 0.3], [0.38, 0.38], [0, 0.44]]);
      t.prism(m, [[L / 2 - 0.95, 12.3], [L / 2 + 0.95, 12.3], ...arch.map(([a, b]): Pt2 => [a, b + 0.05]).reverse()], 0, 0.06);
      shield(t, m, L / 2, 12.62, 0.07, 0.62, 0.72); shield(t, m, L / 2, 16.7, 0.03, 0.74, 0.79);
      t.detail(0.12, () => { for (const s of [-1, 1]) { leaf(t, m, [L / 2 + s * 0.3, 16.5], [L / 2 + s * 0.85, 16.85], 0.28, 0.02, 0.1, s * 0.1); leaf(t, m, [L / 2 + s * 0.3, 16.35], [L / 2 + s * 0.8, 16.15], 0.22, 0.02, 0.08); } });
    });
    q.run(path, [[0, 9.28], [0.12, 9.32], [0.18, 9.42], [0.18, 9.5], [0, 9.52]], m);
    q.run([path[0], path[1], [-0.96, d]], [[0, 12.68], [0.14, 12.72], [0.16, 12.9], [0.34, 13.1], [0.4, 13.2], [0.4, 13.28], [0, 13.34]], m); q.run([[0.96, d], path[2], path[3]], [[0, 12.68], [0.14, 12.72], [0.16, 12.9], [0.34, 13.1], [0.4, 13.2], [0.4, 13.28], [0, 13.34]], m);
    q.run(path, [[0, 19.6], [0.1, 19.66], [0.12, 19.95], [0.34, 20.1], [0.44, 20.3], [0.48, 20.42], [0.48, 20.5], [0, 20.56]], m);
    q.quad(m, [-h - 0.4, 20.55, d + 0.4], [h + 0.4, 20.55, d + 0.4], [h + 0.4, 20.55, 0], [-h - 0.4, 20.55, 0]);
    for (const [u, v] of [[[-h - 0.2, 0], [-h - 0.2, d + 0.2]], [[-h - 0.2, d + 0.2], [h + 0.2, d + 0.2]], [[h + 0.2, d + 0.2], [h + 0.2, 0]]] as Array<[Pt2, Pt2]>) q.on(u, v, (t, L) => t.railing(iron, 0, L, 20.56, 0.95, 0, 0.12, 0.024));
  });
}
/** convex outline drawn in by d */
function inset(o: Pt2[], d: number): Pt2[] {
  const n = o.length, side = (i: number) => { const [a, b] = [o[i], o[(i + 1) % n]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), u: Pt2 = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: [a[0] + u[1] * d, a[1] - u[0] * d] as Pt2, u }; };
  return o.map((_, i) => { const [a, b] = [side((i + n - 1) % n), side(i)], det = a.u[0] * b.u[1] - a.u[1] * b.u[0], t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / det; return [a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]; });
}
/** corner roof: parapet with round-headed dormers, curved sheet metal, balustrade round its flat top. o: outline from the left as seen from the street, `open`: how many of its sides look to it */
const turretOf = (o: Pt2[], open: number) => (p: Part, { y, m }: Place): void => {
  const tin = 'metal#c5c7c3', n = o.length;
  const band = (a: Pt2[], ya: number, b: Pt2[], yb: number, mat: Mat) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; p.quad(mat, [a[i][0], ya, a[i][1]], [a[j][0], ya, a[j][1]], [b[j][0], yb, b[j][1]], [b[i][0], yb, b[i][1]]); } };
  const foot = inset(o, 0.12), F = y + 1.45; band(foot, y, foot, F - 0.13, m); band(inset(o, 0.02), F - 0.13, inset(o, 0.02), F, m); band(foot, F - 0.13, inset(o, 0.02), F - 0.13, m); band(inset(o, 0.02), F, inset(o, 0.4), F + 0.02, m);
  p.curve(() => { const k = 7, c = (i: number): [Pt2[], number] => { const t = i / k; return [inset(o, 0.32 + 0.95 * Math.sin((t * Math.PI) / 2) ** 0.9), F + 2.35 * (1 - Math.cos((t * Math.PI) / 2) ** 0.75)]; }; for (let i = 0; i < k; i++) { const [[a, ya], [b, yb]] = [c(i), c(i + 1)]; band(a, ya, b, yb, tin); } });
  const top = inset(o, 1.12), T = F + 2.35; band(top, T, top, T + 0.3, m); band(inset(o, 1.28), T, top, T, m); band(top, T + 0.3, inset(o, 1.7), T + 0.31, m);
  p.volume(inset(o, 1.6), T + 0.3, T + 0.3, tin, null);
  for (let i = 0; i < n; i++) {
    const a = inset(o, 1.28)[i], b = inset(o, 1.28)[(i + 1) % n];
    p.on(a, b, (t, L) => { t.box(m, 0, L, T + 1.0, T + 1.16, -0.12, 0.1, true); t.detail(0.1, () => { const c = Math.max(2, Math.round(L / 0.7)); for (let k = 0; k < c; k++) t.arc(m, ((k + 0.5) * L) / c, T + 0.65, 0.23, 0.33, -0.04, 0.04, 0, Math.PI * 2, 10); }); });
    p.box(m, a[0] - 0.24, a[0] + 0.24, T + 0.3, T + 1.24, a[1] - 0.24, a[1] + 0.24, true); p.ball(m, [a[0], T + 1.44, a[1]], 0.26, 8);
    if (i >= open) continue;
    p.on(o[i], o[(i + 1) % n], (t, L) => {
      if (L < 2.6) return;
      const w: Win = { x: L / 2, w: 1.1, lo: y + 0.55, hi: y + 1.95, arch: true };
      t.wall(m, L / 2 - 0.86, L / 2 + 0.86, y, y + 2.0, [{ ...w, hi: y + 1.95 }], 0.02, 0.3); t.pane(w, -0.2, 'sash#7a3a30', 2, 2, 0.08, GLASS);
      t.arc(m, L / 2, y + 1.4, 0.55, 0.86, 0, 0.14, 0, Math.PI, 14); t.arc(m, L / 2, y + 1.4, 0.8, 0.95, -0.9, 0.2, 0, Math.PI, 14); keyed(t, m, L / 2, y + 2.0);
      for (const s of [-1, 1]) { t.box(m, L / 2 + s * 0.71 - 0.15, L / 2 + s * 0.71 + 0.15, y, y + 1.4, 0, 0.14); volute(t, m, L / 2 + s * 1.12, y + 1.02, 0.02, 0.24, s < 0 ? -1 : 1, 0.14); }
    });
  }
};
const keyed = (p: Part, m: Mat, x: number, y: number): void => { bevel(p, m, [[x - 0.12, y], [x + 0.12, y], [x + 0.19, y + 0.42], [x - 0.19, y + 0.42]], 0, 0.26, 0.03); };
export const josefsplatzAttemsTurretLeft = turretOf([[-1.27, -5.56], [0, 0], [5.3, 0], [4.2, -5.6]], 2);
export const josefsplatzAttemsTurretRight = turretOf([[36.9, 0], [42.65, 0], [44.94, -2.81], [43.8, -7.7], [37.6, -7.0]], 3);
/** carved group beside a window of the top floor in a pavilion */
export function josefsplatzAttemsGroup(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jag${m}`, x0, y, 0.14, (q) => q.detail(0.15, () => { shield(q, m, 0, 0.85, 0.04, 0.72, 0.78); q.box(m, -0.62, 0.62, 0, 0.16, 0, 0.2); for (const s of [-1, 1]) { q.arc(m, s * 0.42, 0.36, 0.05, 0.2, 0, 0.18, 0, Math.PI * 2, 10); leaf(q, m, [s * 0.2, 1.3], [s * 0.55, 1.62], 0.24, 0.03, 0.12, s * 0.08); } }));
}
/** corbels under a balcony; half width w */
const undersideOf = (w: number, n: number) => (p: Part, { x0, y, m }: Place): void => { for (let i = 0; i < n; i++) scroll(p, m, x0 - w + 0.4 + ((2 * w - 0.8) * i) / (n - 1), y - 0.85, y, 0, 0.95, 0.3); };
export const josefsplatzAttemsUnder = undersideOf(5.3, 5), josefsplatzAttemsUnderSmall = undersideOf(2.7, 3);

// ---------------------------------------------------------------- convent of the Augustinians, Augustinerstraße 3

export const CONVENT = { wall: '#cdc6b9', trim: '#a69d8f', band: '#d6d0c4', stone: '#aaa294', sash: 'sash#dcdbd4', blue: 'sash#94a1a9' } as const;
/** middles of the fifteen axes on 60 m, three rain pipes between them */
export const CONVENTAT = [2.26, 6.52, 10.82, 14.84, 18.97, 22.8, 26.76, 30.85, 34.62, 38.4, 42.3, 46.19, 50.02, 53.7, 57.3];
export function josefsplatzConvent(p: Part): void {
  const { wall, stone } = CONVENT, L = 60, TOP = 5.9, doors: Array<[number, number, number, number]> = [[CONVENTAT[0], 1.56, 2.95, 4.4], [CONVENTAT[11], 1.3, 2.7, 4.2]];
  const wins: Win[] = CONVENTAT.map((x, k) => { const d = doors.find((o) => o[0] === x); return d ? { x, w: d[1], lo: -1, hi: d[3] } : { x, w: 1.12, lo: 2.3, hi: 4.48 + (k > 11 ? -0.1 : 0) }; });
  p.wall(wall, 0, L, -1, TOP, wins, 0, 0.4);
  for (const [k, o] of wins.entries()) {
    const d = doors.find((e) => e[0] === o.x);
    if (d) {
      const [x, w, head, top] = d, h = w / 2;
      for (const [a, b] of [[x - h - 0.27, x - h], [x + h, x + h + 0.27]]) { p.box(stone, a, b, -1, top + 0.24, -0.05, 0.09); p.box(stone, a, b, -1, 0.35, 0.09, 0.15); }
      p.box(stone, x - h, x + h, head, head + 0.34, -0.34, 0.09); p.run([[x - h - 0.3, 0], [x + h + 0.3, 0]], [[0, head + 0.24], [0.13, head + 0.27], [0.19, head + 0.36], [0.19, head + 0.42], [0, head + 0.44]], stone);
      p.box(stone, x - h, x + h, top, top + 0.24, -0.05, 0.09); p.run([[x - h - 0.33, 0], [x + h + 0.33, 0]], [[0, top + 0.22], [0.13, top + 0.25], [0.24, top + 0.36], [0.24, top + 0.43], [0, top + 0.47]], stone);
      p.pane({ x, w, lo: head + 0.34, hi: top }, -0.32, 'sash#4d4138', 2, 0, 0.07, '#23292c'); diamonds(p, x - h, x + h, head + 0.4, top, -0.12, 5);
      p.flat('sash#5b3a26', x - h, x + h, -1, head, -0.34); p.box('sash#5b3a26', x - 0.04, x + 0.04, -1, head, -0.34, -0.28);
      for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.85], [0.98, 1.72], [1.85, head - 0.18]]) panel(p, 'sash#5b3a26', x + s * h * 0.52 - h * 0.38, x + s * h * 0.52 + h * 0.38, a, b, -0.34, 0.07, 0.045);
      p.box(stone, x - h - 0.1, x + h + 0.1, -1, 0.14, -0.3, 0.32, true);
      continue;
    }
    p.surround(stone, o, 0, 0.13, 0.05, 0.14); p.pane(o, -0.26, CONVENT.sash, 2, 3, 0.06, GLASS);
    // iron cages, the three last windows have none
    if (k > 11) continue;
    stamp(p, 'conventcage', o.x, 2.3, 0, (q) => {
      for (const y of [-0.05, 0.42, 0.98, 1.54, 2.1]) { q.box(IRON, -0.68, 0.68, y, y + 0.035, 0.17, 0.2); for (const s of [-1, 1]) q.box(IRON, s * 0.68 - 0.015, s * 0.68 + 0.015, y, y + 0.035, 0, 0.18); }
      q.detail(0.06, () => { for (let i = 0; i < 9; i++) q.box(IRON, -0.68 + i * 0.17 - 0.013, -0.68 + i * 0.17 + 0.013, -0.1, 2.2, 0.175, 0.2); });
    });
  }
  let s = 0;
  for (const [a, b] of [...doors.map(([x, w]): Pt2 => [x - w / 2 - 0.3, x + w / 2 + 0.3]), [L, L] as Pt2]) { p.box('#b5aea1', s, a, -1, 0.5, 0, 0.09); s = b; }
  for (const x of [17.05, 33, 48.5]) { p.limb('metal#4b4641', [x, -0.4, 0.13], [x, 17.3, 0.13], 0.065, 0.065, 7); p.box('metal#4b4641', x - 0.15, x + 0.15, 17.05, 17.4, 0.02, 0.28); for (const y of [2.4, 5.6, 9.6, 13.6]) p.box('metal#4b4641', x - 0.09, x + 0.09, y, y + 0.06, 0, 0.21); }
}

// ---------------------------------------------------------------- Hungarian house, Augustinerstraße 12

export const HUNGARIAN = { wall: '#c1beb4', trim: '#99948a', base: '#a3a8a4', stone: '#8c877c', sash: 'sash#e3e4e0' } as const;
/** portal between two bent pilasters under the halves of a broken gable. y: pavement */
export function josefsplatzHungarianGate(p: Part, { x0 }: Place): void {
  stamp(p, 'hungarian', x0, 0, 0.01, (q) => {
    const m = HUNGARIAN.stone, R = 1.05, S = 2.55, wood = 'sash#3b332b';
    q.wall(HUNGARIAN.base, -1.85, 1.85, -1, 4.76, [{ x: 0, w: R * 2, lo: -1, hi: S + R, arch: true }], 0.2, 0.2);
    for (const s of [-1, 1]) q.quad(HUNGARIAN.base, ...(s > 0 ? [[1.85, -1, 0.2], [1.85, -1, -0.25], [1.85, 4.76, -0.25], [1.85, 4.76, 0.2]] : [[-1.85, -1, -0.25], [-1.85, -1, 0.2], [-1.85, 4.76, 0.2], [-1.85, 4.76, -0.25]]) as [V3, V3, V3, V3]);
    q.flat(wood, -R, R, -1, S, 0.03); q.arc(wood, 0, S, 0, R, 0.01, 0.03, 0, Math.PI, 16); q.box(wood, -0.05, 0.05, -1, S + R, 0.03, 0.08); q.box(wood, -R, R, S - 0.05, S + 0.08, 0.03, 0.1);
    for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.9], [1.05, 2.35]]) panel(q, wood, s * 0.55 - 0.38, s * 0.55 + 0.38, a, b, 0.03, 0.08, 0.05);
    q.arc(m, 0, S, R, R + 0.26, 0.2, 0.3, 0, Math.PI, 20); voussoirs(q, m, 0, S, R + 0.02, R + 0.24, 0.3, 9, 0.03);
    for (const s of [-1, 1]) {
      q.box(m, s * 1.55 - 0.27, s * 1.55 + 0.27, -1, 0.75, 0.2, 0.62); q.box(m, s * 1.55 - 0.2, s * 1.55 + 0.2, 0.75, 3.05, 0.2, 0.42);
      // the pilaster turns into a console with a hanging cloth
      scroll(q, m, s * 1.55, 2.9, 4.25, 0.3, 0.42, 0.44); q.detail(0.1, () => { for (const k of [0, 1, 2]) leaf(q, m, [s * 1.55, 2.85 - k * 0.3], [s * 1.55, 2.4 - k * 0.3], 0.34 - k * 0.07, 0.42, 0.11, 0, true); });
      q.box(m, s * 1.2 - 0.13, s * 1.2 + 0.13, -1, S - 0.1, 0.2, 0.34); q.run([[Math.min(s * 1.02, s * 1.42), 0.2], [Math.max(s * 1.02, s * 1.42), 0.2]], [[0, S - 0.12], [0.18, S - 0.1], [0.22, S], [0, S + 0.02]], m);
      // half a gable, climbing inwards and curling
      const path: V3[] = [[1.98, 4.62, 0.36], [1.45, 4.62, 0.36], [1.2, 4.78, 0.36], [0.95, 5.05, 0.36], [0.78, 5.38, 0.36]].map(([a, b, c]): V3 => [s * a, b, c]);
      sweep(q, m, s < 0 ? path : path.reverse(), [[-0.36, 0], [0.1, 0.02], [0.14, 0.12], [0.3, 0.2], [0.36, 0.28], [0.36, 0.36], [-0.36, 0.42]]);
      volute(q, m, s * 0.8, 5.5, 0.3, 0.2, s < 0 ? 1 : -1, 0.34);
    }
    q.run([[-1.9, 0.36], [1.9, 0.36]], [[-0.36, 4.2], [0.04, 4.24], [0.08, 4.36], [0.22, 4.46], [0.26, 4.6], [-0.36, 4.64]], m);
    scroll(q, m, 0, S + R - 0.1, 4.3, 0.2, 0.36, 0.42); shield(q, m, 0, 4.98, 0.34, 0.62, 0.7);
  });
}

// ---------------------------------------------------------------- Bräuner-Hof, Stallburggasse 2, by Arnold Heymann 1911

export const BRAEUNER = { wall: '#d8d3c7', trim: '#dad6cb', strip: '#beb8ab', black: '#2a3035', frame: 'metal#262b2f', sash: 'sash#e6e5df', tin: 'metal#7f9a72', rail: 'iron#25292a' } as const;
const { strip: STRIP, rail: RAIL } = BRAEUNER;
/** columns of strung beads on both sides of a window of the first floor. y: ledge under the storey */
export function josefsplatzBeads(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jbe${m}`, x0, y, 0, (q) => {
    for (const s of [-1, 1]) {
      const x = s * 0.83; q.box(m, x - 0.13, x + 0.13, 0, 2.72, 0, 0.05);
      q.detail(0.12, () => { for (let k = 0; k < 6; k++) { q.ball(m, [x, 0.24 + k * 0.45, 0.07], [0.115, 0.15, 0.09], 6); q.box(m, x - 0.12, x + 0.12, 0.42 + k * 0.45, 0.5 + k * 0.45, 0.05, 0.13); } });
    }
  });
}
/** field under a window of the second floor. y: sill */
export function josefsplatzField(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jfi${m}`, x0, y, 0, (q) => { panel(q, m, -0.56, 0.56, -0.92, -0.2, 0, 0.07, 0.035); q.run([[-0.72, 0], [0.72, 0]], [[0, -0.12], [0.08, -0.1], [0.14, -0.03], [0.14, 0.01], [0, 0.03]], m); });
}
const bow = (w: number, d: number, n = 8): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const u = -1 + (2 * i) / n; return [u * w, d * (1 - u * u) + 0.02]; });
/** bellied apron under a window of the third floor, with a carved child on some. y: sill */
const bellied = (child: boolean) => (p: Part, { x0, y, m }: Place): void => stamp(p, `jbo${child}${m}`, x0, y, 0, (q) => {
  q.run([[-0.68, 0], ...bow(0.68, 0.2), [0.68, 0]], [[0, -1.34], [0.03, -1.3], [0.03, -1.22], [0, -1.18], [0, -0.16], [0.05, -0.13], [0.09, -0.04], [0.09, 0.01], [-0.3, 0.04]], m);
  if (child) { q.box(m, -0.42, 0.42, -1.12, -0.24, 0.1, 0.25); q.detail(0.12, () => putto(q, -0.05, -1.08, 0.26, 1)); shield(q, m, 0.2, -0.7, 0.25, 0.4, 0.5); }
  else q.detail(0.08, () => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) q.ball(m, [s * 0.6, -0.32 - k * 0.16, 0.07], [0.04, 0.06, 0.04], 5); });
});
export const josefsplatzBellied = bellied(false), josefsplatzBelliedChild = bellied(true);
/** fluted basket under a window of the fourth floor, a hanging shell below. y: sill */
export function josefsplatzBasket(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jba${m}`, x0, y, 0, (q) => {
    const o = bow(0.76, 0.3, 8); q.run([[-0.76, 0], ...o, [0.76, 0]], [[-0.3, -0.62], [-0.04, -0.6], [0, -0.55], [0, -0.14], [0.06, -0.11], [0.09, -0.02], [0.09, 0.02], [-0.4, 0.05]], m);
    q.detail(0.08, () => { for (let i = 0; i < 8; i++) { const x = (o[i][0] + o[i + 1][0]) / 2, z = (o[i][1] + o[i + 1][1]) / 2; q.box(m, x - 0.035, x + 0.035, -0.5, -0.18, z - 0.03, z + 0.035); } });
    q.detail(0.12, () => { q.ball(m, [0, -0.92, 0.05], [0.17, 0.27, 0.1], 7); for (const s of [-1, 1]) { leaf(q, m, [s * 0.1, -0.68], [s * 0.42, -0.74], 0.16, 0.03, 0.08, s * 0.05); leaf(q, m, [s * 0.16, -0.95], [s * 0.1, -1.3], 0.14, 0.02, 0.07); } });
  });
}
/** carved upright field between windows of the fourth floor; two kinds. y: its foot */
const carvedField = (tall: boolean) => (p: Part, { x0, y, m }: Place): void => stamp(p, `jcf${tall}${m}`, x0, y, 0, (q) => {
  panel(q, m, -0.27, 0.27, 0.12, 2.35, 0.06, 0.05, 0.05); q.box(m, -0.34, 0.34, 0, 0.1, 0.05, 0.18); q.detail(0.1, () => { for (let i = 0; i < 4; i++) q.box(m, -0.3 + i * 0.17, -0.21 + i * 0.17, -0.14, 0, 0.05, 0.15); });
  q.detail(0.12, () => {
    if (tall) { q.arc(m, 0, 1.8, 0.13, 0.2, 0.06, 0.14, 0, Math.PI, 9); q.arc(m, 0, 0.75, 0.13, 0.2, 0.06, 0.14, Math.PI, Math.PI * 2, 9); for (const s of [-1, 1]) q.box(m, s * 0.165 - 0.035, s * 0.165 + 0.035, 0.75, 1.8, 0.06, 0.14); q.ball(m, [0, 2.14, 0.09], [0.15, 0.1, 0.07], 6); q.ball(m, [0, 0.38, 0.09], [0.15, 0.1, 0.07], 6); }
    else for (const v of [0.72, 1.74]) { q.arc(m, 0, v, 0.1, 0.19, 0.06, 0.15, 0, Math.PI * 2, 10); for (const s of [-1, 1]) leaf(q, m, [0, v + s * 0.2], [s * 0.16, v + s * 0.44], 0.17, 0.06, 0.08, s * 0.05, true); }
  });
});
export const josefsplatzCarvedTall = carvedField(true), josefsplatzCarvedRings = carvedField(false);
/** ribbed strip of darker plaster from the ledge to the frieze, and beside the window of the first floor. y: 0 */
const ribbed = (half: number, gap: number) => (p: Part, { x0 }: Place): void => {
  const parts: Pt2[] = gap ? [[-half, -gap], [gap, half]] : [[-half, half]];
  stamp(p, `jri${half}${gap}`, x0, 0, 0, (q) => { for (const [a, b] of parts) for (const [y0, y1] of [[7.72, 10.28], [10.78, 22.35]]) {
    q.box(STRIP, a, b, y0, y1, 0, 0.05); q.detail(0.03, () => { const n = Math.round((y1 - y0) / 0.32); for (let i = 0; i < n; i++) q.box(STRIP, a + 0.02, b - 0.02, y0 + ((i + 0.2) * (y1 - y0)) / n, y0 + ((i + 0.7) * (y1 - y0)) / n, 0.05, 0.062); });
  } });
};
export const josefsplatzRibs = ribbed(0.55, 0), josefsplatzRibsBeside = ribbed(1.2, 0.72);
/** balcony of the second floor between stone posts on two consoles; `porch`: columns, a lintel and two children with a shield over it. y: its floor */
const seat = (porch: boolean) => (p: Part, { x0, y, m }: Place): void => stamp(p, `jse${porch}${m}`, x0, y, 0, (q) => {
  const w = 1.42, d = 0.98;
  q.run([[-w, 0], [-w, d], [w, d], [w, 0]], [[-d, -0.3], [-0.12, -0.28], [-0.04, -0.2], [0.05, -0.12], [0.1, -0.02], [0.1, 0.02], [-d, 0.04]], m);
  for (const s of [-1, 1]) { const x = s * (w - 0.2); q.box(m, x - 0.2, x + 0.2, 0, 1.12, d - 0.44, d - 0.02); q.box(m, x - 0.25, x + 0.25, 1.12, 1.22, d - 0.49, d + 0.03, true); q.ball(m, [x, 1.28, d - 0.23], [0.2, 0.12, 0.2], 7); q.detail(0.1, () => { for (let k = 0; k < 4; k++) q.ball(m, [x, 0.22 + k * 0.23, d - 0.01], [0.07, 0.09, 0.04], 5); }); scroll(q, m, s * 0.92, -1.0, -0.28, 0, 0.7, 0.26); q.box(m, x - 0.07, x + 0.07, 0, 1.05, 0, d - 0.4); }
  shield(q, m, 0, -0.62, 0.04, 1.0, 0.56); q.detail(0.1, () => { for (const s of [-1, 1]) leaf(q, m, [s * 0.36, -0.6], [s * 0.76, -0.5], 0.28, 0.04, 0.12, s * 0.06, true); });
  q.railing(RAIL, -w + 0.4, w - 0.4, 0.04, 0.98, d - 0.2, 0.13, 0.026);
  if (!porch) return;
  for (const s of [-1, 1]) q.column(m, s * 0.92, 0.3, 0.04, 3.02, 0.16, 10, 0.3);
  q.run([[-1.16, 0], [-1.16, 0.44], [1.16, 0.44], [1.16, 0]], [[-0.44, 3.02], [0, 3.02], [0.02, 3.14], [0.1, 3.2], [0.14, 3.3], [-0.44, 3.34]], m);
  shield(q, m, 0, 3.86, 0.2, 0.66, 0.79); q.box(m, -0.3, 0.3, 3.32, 3.52, 0.1, 0.4);
  putto(q, -0.66, 3.34, 0.26, 1); putto(q, 0.66, 3.34, 0.26, -1);
  q.detail(0.12, () => festoon(q, m, -0.5, 0.5, 4.42, 0.2, 0.14, 0.1));
});
export const josefsplatzSeat = seat(false), josefsplatzPorch = seat(true);
/** balcony of the second floor round a corner. o: wall from left to right, first and last point are where it ends */
const around = (o: Pt2[]) => (p: Part, { y, m }: Place): void => {
  const d = 1.05, n = o.length;
  p.run(o, [[0, y - 0.32], [d - 0.14, y - 0.28], [d - 0.04, y - 0.2], [d + 0.05, y - 0.12], [d + 0.1, y - 0.02], [d + 0.1, y + 0.02], [0, y + 0.04]], m);
  const dir = (i: number): Pt2 => { const [a, b] = [o[i], o[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const outer = o.map((q, i): Pt2 => { const a = dir(Math.max(0, i - 1)), b = dir(Math.min(n - 2, i)), k = 0.9 / (1 + a[0] * b[0] + a[1] * b[1]); return [q[0] - (a[1] + b[1]) * k, q[1] + (a[0] + b[0]) * k]; });
  const post = (c: Pt2, u: Pt2) => p.on([c[0] - u[0] * 0.2, c[1] - u[1] * 0.2], [c[0] + u[0] * 0.2, c[1] + u[1] * 0.2], (t) => { t.box(m, 0, 0.4, y, y + 1.12, -0.3, 0.06); t.box(m, -0.05, 0.45, y + 1.12, y + 1.22, -0.35, 0.11, true); t.ball(m, [0.2, y + 1.28, -0.12], [0.2, 0.12, 0.2], 7); t.detail(0.1, () => { for (let k = 0; k < 4; k++) t.ball(m, [0.2, y + 0.22 + k * 0.23, 0.07], [0.07, 0.09, 0.04], 5); }); });
  for (let i = 0; i + 1 < n; i++) p.on(outer[i], outer[i + 1], (t, L) => t.railing(RAIL, 0, L, y + 0.04, 0.98, 0, 0.13, 0.026));
  for (const [i, e] of [[0, 0], [n - 1, n - 2]]) p.on(...(i === 0 ? [o[0], outer[0]] : [outer[i], o[i]]) as [Pt2, Pt2], (t, L) => t.railing(RAIL, 0, L, y + 0.04, 0.98, 0, 0.13, 0.026)), post(outer[i], dir(e));
  post(outer[1], dir(0)); post(outer[n - 2], dir(n - 2));
  // consoles and carved work under it
  for (let i = 0; i + 1 < n; i++) p.on(o[i], o[i + 1], (t, L) => {
    if (L < 1.4) return;
    for (const x of [0.3, L - 0.3]) scroll(t, m, x, y - 1.0, y - 0.3, 0, 0.7, 0.24);
    shield(t, m, L / 2, y - 0.62, 0.04, 0.9, 0.5); t.detail(0.1, () => { for (const s of [-1, 1]) leaf(t, m, [L / 2 + s * 0.34, y - 0.6], [L / 2 + s * 0.72, y - 0.5], 0.26, 0.04, 0.12, s * 0.06, true); });
  });
};
/** outline along the Stallburggasse from the Bräunerstraße to the Dorotheergasse, as [along, before the wall] on the line of its long side */
const BR: Pt2[] = [[-3.53, -14.71], [-2.87, -2.13], [-2.46, -1.46], [-1.89, -0.81], [-1.09, -0.3], [0, 0], [21.43, 0.28], [37.28, 0.27], [44.07, 0], [45.26, -0.42], [46.17, -1.07], [46.79, -1.9], [47, -2.91], [44.62, -22.04]];
const toward = (a: Pt2, b: Pt2, s: number): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l]; };
export const josefsplatzAroundLeft = around([toward(BR[1], BR[0], 2.2), BR[1], BR[2], BR[4], BR[5], toward(BR[5], BR[6], 2.2)]);
export const josefsplatzAroundRight = around([toward(BR[8], BR[7], 2.2), BR[8], BR[9], BR[11], BR[12], toward(BR[12], BR[13], 2.2)]);
/** storey of green sheet metal under a barrel roof with a crest, behind a parapet; the name of the house on a low gable in the middle. y: eaves */
export function josefsplatzBraeunerRoof(p: Part, { y, m }: Place): void {
  const tin = BRAEUNER.tin, way = BR, back = 1.25, wide = 7.6, mid = 22.04;
  p.run(way, [[0.6, y - 0.02], [-back, y + 0.02]], 'metal#6d7673');
  p.run(way, [[-back, y], [-back, y + 2.0], [-back + 0.22, y + 2.06], [-back + 0.22, y + 2.2], [-back + 0.02, y + 2.24]], tin);
  p.curve(() => p.run(way, Array.from({ length: 7 }, (_, i): Pt2 => { const a = (i / 6) * (Math.PI / 2); return [-back + 0.02 - 1.9 * (1 - Math.cos(a)), y + 2.24 + 1.75 * Math.sin(a)]; }), tin));
  p.run(way, [[-back - 1.88, y + 3.99], [-back - 1.88, y + 4.1], [-back - 2.6, y + 4.12]], tin);
  for (let i = 0; i + 1 < BR.length; i++) p.on(BR[i], BR[i + 1], (t, L) => {
    const seams = Math.max(1, Math.round(L / 1.1));
    // seams of the barrel, dark lights between pilasters under it
    t.detail(0.08, () => { for (let k = 0; k < seams; k++) { const x = ((k + 0.5) * L) / seams; for (let j = 0; j < 4; j++) { const [a, b] = [j, j + 1].map((g) => { const r = (g / 4) * (Math.PI / 2); return [y + 2.26 + 1.77 * Math.sin(r), -back + 0.03 - 1.9 * (1 - Math.cos(r))]; }); t.limb(tin, [x, a[0], a[1]], [x, b[0], b[1]], 0.03, 0.03, 4); } } });
    if (L < 3) return;
    const c = Math.round(L / 2.45), g = L / c;
    for (let k = 0; k < c; k++) { const x = (k + 0.5) * g; t.flat('#2b3436', x - 0.62, x + 0.62, y + 0.25, y + 1.85, -back + 0.02); t.box(tin, x - 0.03, x + 0.03, y + 0.25, y + 1.85, -back + 0.02, -back + 0.07); t.box(tin, x + g / 2 - 0.22, x + g / 2 + 0.22, y, y + 2.0, -back, -back + 0.12); }
    // parapet: stone posts, green rails between them
    const along = i === 5 ? 0 : i === 6 ? BR[6][0] : i === 7 ? BR[7][0] : -99;
    for (let k = 0; k < c; k++) {
      const x = k * g, f = along + x + g / 2;
      if (along > -9 && Math.abs(f - mid) < wide) continue;
      t.box(m, x, x + 0.5, y, y + 0.95, -0.1, 0.25, true); t.railing(tin, x + 0.5, x + g, y, 0.85, 0.08, 0.16, 0.03);
    }
    t.detail(0.05, () => t.railing(RAIL, 0, L, y + 4.1, 0.75, -back - 1.95, 0.3, 0.025));
  });
  // low gable
  const z = 0.55;
  p.box(m, mid - wide, mid + wide, y, y + 1.1, 0.1, z, true); p.prism(m, [[mid - wide + 1.1, y + 1.1], [mid + wide - 1.1, y + 1.1], [mid + wide - 1.1, y + 1.3], [mid + 1.6, y + 2.0], [mid - 1.6, y + 2.0], [mid - wide + 1.1, y + 1.3]], 0.1, z);
  for (const s of [-1, 1]) { p.box(m, mid + s * (wide - 0.4) - 0.45, mid + s * (wide - 0.4) + 0.45, y, y + 1.32, 0.05, z + 0.1, true); }
  sweep(p, m, [[mid - wide + 0.85, y + 1.24, z], [mid - 1.6, y + 1.94, z], [mid + 1.6, y + 1.94, z], [mid + wide - 0.85, y + 1.24, z]], [[-0.45, 0], [0.08, 0.02], [0.12, 0.12], [-0.45, 0.16]]);
  p.text('sash#5f7f62', 'BRAUNER HOF', mid, y + 0.42, 0.82, z, 0.06, 6.4, true);
  // the type has no umlaut
  for (const s of [-1, 1]) p.box('sash#5f7f62', mid - 1.81 + s * 0.13 - 0.055, mid - 1.81 + s * 0.13 + 0.055, y + 1.29, y + 1.4, z, z + 0.06);
}

// ---------------------------------------------------------------- Bräunerstraße 7

export const SEVEN = { wall: '#d2cdc1', field: '#d3a385', trim: '#cbc5b8', stone: '#cfc9bc', sash: 'sash#3a2b28', base: '#cfcabe' } as const;
/** middles of the ten axes on 35 m */
export const SEVENAT = [1.95, 5.3, 8.75, 12.15, 15.5, 18.84, 22.1, 25.4, 28.7, 32.35];
/** coloured fields with rounded ends between the light strips of the windows */
export function josefsplatzSevenFields(p: Part): void {
  for (let k = 0; k + 1 < SEVENAT.length; k++) {
    const [a, b] = [SEVENAT[k] + 0.98, SEVENAT[k + 1] - 0.98], last = k === SEVENAT.length - 2, [y0, y1] = [last ? 5.25 : 4.15, 16.2], r = 0.22, o: Pt2[] = [];
    for (const [cx, cy, t] of [[b - r, y0 + r, -0.5], [b - r, y1 - r, 0], [a + r, y1 - r, 0.5], [a + r, y0 + r, 1]]) for (let i = 0; i <= 3; i++) { const g = (t + i / 6) * Math.PI; o.push([cx + Math.cos(g) * r, cy + Math.sin(g) * r]); }
    p.prism(SEVEN.field, o, 0, 0.018);
  }
}
/** field under a window with a cloth in two hanging bows. y: sill */
export function josefsplatzCloth(p: Part, { x0, y, m }: Place): void {
  stamp(p, `jcl${m}`, x0, y, 0, (q) => {
    panel(q, m, -0.62, 0.62, -0.82, -0.2, 0, 0.05, 0.025);
    q.detail(0.06, () => { for (const s of [-1, 1]) { q.arc(m, s * 0.21, -0.36, 0.14, 0.2, 0, 0.045, Math.PI, Math.PI * 2, 8); q.box(m, s * 0.41 - 0.05, s * 0.41 + 0.05, -0.62, -0.34, 0, 0.05); q.ball(m, [s * 0.21, -0.63, 0.02], [0.06, 0.05, 0.035], 5); } });
  });
}
/** gateway under a gable that hangs like a cloth between two pilasters; on them children with vases, in the middle the arms. y: pavement */
export function josefsplatzSevenGate(p: Part, { x0 }: Place): void {
  // clear of the shop zone's own frames, which stand out 0.3 m
  stamp(p, 'seven', x0, 0, 0.27, (q) => {
    const m = SEVEN.stone, H = 1.33, S = 2.5, top = 3.25, wood = 'sash#3b2721';
    const dip = (u: number): number => 4.62 + 0.8 * (Math.abs(u) / 1.8) ** 2;
    q.wall(m, -2.45, 2.45, -1, 3.72, [{ x: 0, w: H * 2, lo: -1, hi: top }], 0.2, 0.2); flatArch(q, m, 0, H, top, top - S, 0.0, 0.2);
    // the wall above hangs down in the middle
    const us = Array.from({ length: 17 }, (_, i) => -1.8 + (3.6 * i) / 16);
    q.prism(m, [[-1.8, 3.72], [1.8, 3.72], ...us.map((u): Pt2 => [u, dip(u)]).reverse()], -0.27, 0.2);
    sweep(q, m, us.map((u): V3 => [u, dip(u), 0.2]), [[-0.2, -0.04], [0.05, -0.02], [0.08, 0.06], [0.18, 0.12], [0.22, 0.2], [0.22, 0.27], [-0.2, 0.31]]);
    q.flat(wood, -H, H, -1, top, 0.03); q.box(wood, -0.05, 0.05, -1, top, 0.03, 0.08); q.box(wood, -H, H, S - 0.06, S + 0.06, 0.03, 0.1);
    for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.95], [1.1, 2.3]]) panel(q, wood, s * 0.68 - 0.48, s * 0.68 + 0.48, a, b, 0.03, 0.08, 0.05);
    for (const s of [-1, 1]) {
      // impost of the arch, border of the field over it
      const [a, b] = [s * H, s * 1.72].sort((u, v) => u - v);
      q.box(m, a, b, -1, S - 0.14, 0.2, 0.25); q.run([[a, 0.2], [b, 0.2]], [[0, S - 0.16], [0.08, S - 0.14], [0.1, S - 0.02], [0.14, S + 0.02], [0.14, S + 0.08], [0, S + 0.1]], m);
      q.detail(0.05, () => { for (const [c, d] of [[[0.55, 3.72], [1.6, 3.3]], [[1.6, 3.3], [1.6, 4.62]], [[1.6, 4.62], [0.6, 4.2]]] as Array<[Pt2, Pt2]>) q.limb(m, [s * c[0], c[1], 0.21], [s * d[0], d[1], 0.21], 0.03, 0.03, 4); });
      // pilaster: foot, shaft, a waist of mouldings, a deep head
      const box = (w: number, y0: number, y1: number, z: number) => q.box(m, s * 2.12 - w, s * 2.12 + w, y0, y1, -0.27, z), band = (w: number, z: number, prof: Pt2[]) => q.run([[s * 2.12 - w, 0], [s * 2.12 - w, z], [s * 2.12 + w, z], [s * 2.12 + w, 0]], prof, m);
      box(0.36, -1, 0.5, 0.48); box(0.3, 0.5, 5.3, 0.42);
      band(0.3, 0.42, [[0, 3.95], [0.04, 3.98], [0.05, 4.1], [0.11, 4.16], [0.11, 4.26], [0, 4.32]]); band(0.3, 0.42, [[0, 5.0], [0.05, 5.06], [0.09, 5.2], [0.2, 5.3], [0.24, 5.42], [0.24, 5.5], [-0.3, 5.54]]);
      // vase and child
      q.lathe(m, [[0.17, 5.52], [0.17, 5.6], [0.08, 5.68], [0.1, 5.75], [0.24, 5.95], [0.28, 6.2], [0.2, 6.38], [0.14, 6.44], [0.21, 6.5], [0.12, 6.6], [0.04, 6.68], [0.05, 6.75], [0, 6.78]], s * 2.2, 0.2, 10);
      for (const e of [-1, 1]) q.limb(m, [s * 2.2 + e * 0.27, 6.1, 0.2], [s * 2.2 + e * 0.3, 6.42, 0.2], 0.035, 0.03, 5);
      putto(q, s * 1.78, 5.48, 0.26, s < 0 ? 1 : -1);
    }
    shield(q, m, 0, 3.95, 0.22, 1.05, 1.2);
    // number and lamps
    q.box('#26315c', -0.17, 0.17, 3.02, 3.24, 0.2, 0.225);
  });
}
/** hanging sign of the bag maker beside the gate. y: pavement */
export function josefsplatzHorn(p: Part, { x0 }: Place): void {
  p.limb(IRON, [x0, 4.75, 0.1], [x0, 4.75, 1.35], 0.03, 0.03, 6);
  hangingBoard(p, 4.75, () => {
    for (const z of [0.56, 1.14]) p.limb(IRON, [x0, 4.75, z], [x0, 4.66, z], 0.011, 0.011, 6);
    p.box('#e6e6e1', x0 - 0.03, x0 + 0.03, 3.75, 4.65, 0.42, 1.28, true);
    p.box(IRON, x0 - 0.04, x0 + 0.04, 3.72, 3.76, 0.4, 1.3, true);
    p.box(IRON, x0 - 0.04, x0 + 0.04, 4.64, 4.68, 0.4, 1.3, true);
  });
}

// ---------------------------------------------------------------- Habsburgergasse 14, the low yellow house

export const YELLOW = { wall: '#d2b26a', low: '#cda64f', stone: '#c3bdae', sash: 'sash#e9e8e2', length: 27.88, wins: [0.78, 2.62, 5.36, 8.13, 10.06, 12.36, 14.47, 17.08, 19.92, 21.98, 24.14, 26.12] } as const;

/** band of stone along a flat arch, from its opening outwards */
function archBand(p: Part, m: Mat, x: number, half: number, top: number, rise: number, w: number, z0: number, z1: number): void {
  const n = 10, r = (half * half + rise * rise) / (2 * rise), c = top - r, t = Math.asin(half / r), at = (i: number, R: number): Pt2 => { const a = -t + (2 * t * i) / n; return [x + Math.sin(a) * R, c + Math.cos(a) * R]; };
  for (let i = 0; i < n; i++) {
    const [a, b, e, f] = [at(i, r), at(i + 1, r), at(i + 1, r + w), at(i, r + w)];
    p.quad(m, [...a, z1], [...b, z1], [...e, z1], [...f, z1]); p.quad(m, [...f, z1], [...e, z1], [...e, z0], [...f, z0]); p.quad(m, [...a, z0], [...b, z0], [...b, z1], [...a, z1], 0.75);
  }
}

/** The whole wall. Its lowest storey is lower than the shop zone of the house it belongs to, so it stands a little before that zone. */
export function josefsplatzYellow(p: Part, { x0 }: Place): void {
  const { wall, low, stone, sash, wins, length: L } = YELLOW, Z = 0.24, wood = 'sash#7b513a', q = new Part();
  // shop windows and doors under flat arches: middle, half its width, foot, kind
  const doors: Array<[number, number, number, 'show' | 'door']> = [[0.88, 0.58, 0.55, 'show'], [2.72, 0.55, 0.55, 'show'], [7.65, 0.5, 0.4, 'show'], [9.65, 0.52, -1, 'door'], [12.0, 0.5, 0.4, 'show'], [14.2, 0.5, 0.4, 'show'], [17.0, 0.5, -1, 'door'], [19.45, 0.5, 0.4, 'show']];
  const top = 2.72, rise = 0.42, gx = 5.22, R = 1.15, spring = 2.45;
  const holes: Win[] = [...doors.map(([x, h, lo]): Win => ({ x, w: h * 2, lo, hi: top })), { x: gx, w: R * 2, lo: -1, hi: spring + R, arch: true }];
  q.wall(low, 0, L, -1, 3.72, holes, Z, 0.2);
  for (const s of [0, L]) { const a: V3 = [s, -1, s ? Z : -0.55], b: V3 = [s, -1, s ? -0.55 : Z]; q.quad(low, a, b, [s, 3.72, b[2]], [s, 3.72, a[2]]); q.quad(wall, [s, 3.72, a[2]], [s, 3.72, b[2]], [s, 7.4, b[2]], [s, 7.4, a[2]]); }
  for (const [x, h, lo, kind] of doors) {
    flatArch(q, low, x, h, top, rise, Z - 0.2, Z);
    if (kind === 'show') q.pane({ x, w: h * 2, lo, hi: top }, 0.05, 'sash#3a342d', 1, 1, 0.06, GLASS);
    else {
      q.pane({ x, w: h * 2, lo: 0.75, hi: top }, 0.05, 'sash#6a3326', 1, 1, 0.12, GLASS); q.box('sash#6a3326', x - h, x + h, -1, 0.78, 0.03, 0.1);
      panel(q, 'sash#6a3326', x - h + 0.12, x + h - 0.12, 0.12, 0.66, 0.1, 0.06, 0.03); q.ball('metal#b08d45', [x + h - 0.1, 1.05, 0.14], 0.035, 6);
    }
    // iron lattice in the arch
    q.box('iron#2b2724', x - h, x + h, top - rise - 0.1, top - rise - 0.02, 0.07, 0.13);
    const k = 7, w = (h * 2) / k;
    q.detail(0.05, () => { for (let i = -3; i < k; i++) for (const s of [1, -1]) {
      const a0 = Math.max(0, i), a1 = Math.min(k, i + 3), y = (a: number): number => top - rise + ((a - i) / 3) * rise, X = (a: number): number => x + s * (-h + a * w);
      if (a1 > a0) q.limb('iron#2b2724', [X(a0), y(a0), 0.1], [X(a1), y(a1), 0.1], 0.01, 0.01, 4);
    } });
    // stone frame with ears where the arch springs
    for (const s of [-1, 1]) {
      const box = (a: number, b: number, y0: number, y1: number, z: number) => q.box(stone, Math.min(x + s * a, x + s * b), Math.max(x + s * a, x + s * b), y0, y1, Z - 0.02, Z + z, true);
      box(h, h + 0.13, -1, top - rise, 0.05); box(h + 0.13, h + 0.2, -1, top - rise - 0.16, 0.08); box(h + 0.02, h + 0.28, top - rise - 0.16, top - rise + 0.04, 0.08);
    }
    archBand(q, stone, x, h, top, rise, 0.13, Z, Z + 0.05); archBand(q, stone, x, h + 0.1, top + 0.13, rise + 0.02, 0.08, Z, Z + 0.08);
    if (kind === 'show') q.run([[x - h - 0.24, Z], [x + h + 0.24, Z]], [[0, lo - 0.16], [0.1, lo - 0.14], [0.13, lo - 0.02], [0, lo + 0.01]], stone);
  }
  // gate (its back lies before the street sign that hangs on every wall): ring of cut stones, a dark way through the house, iron scrolls in its head
  q.flat('#1d1a17', gx - R, gx + R, -1, spring + R, 0.13); q.flat('#7d6330', gx - R, gx - R * 0.42, -1, spring, 0.135);
  voussoirs(q, stone, gx, spring, R, R + 0.42, 5, Z, 0.07); q.prism(stone, [[gx - 0.2, spring + R - 0.03], [gx + 0.2, spring + R - 0.03], [gx + 0.24, spring + R + 0.48], [gx - 0.24, spring + R + 0.48]], Z, Z + 0.12);
  for (const s of [-1, 1]) { const y = [-1, 0.42, 1.08, 1.72, 2.2]; for (let i = 0; i + 1 < y.length; i++) { const [a, b] = [gx + s * R, gx + s * (R + 0.42)].sort((u, v) => u - v); bevel(q, stone, [[a, y[i] + 0.01], [b, y[i] + 0.01], [b, y[i + 1] - 0.01], [a, y[i + 1] - 0.01]], Z, 0.07, 0.02); } const [a, b] = [gx + s * (R - 0.04), gx + s * (R + 0.46)].sort((u, v) => u - v); q.box(stone, a, b, 2.2, spring, Z - 0.1, Z + 0.11, true); }
  q.box(IRON, gx - R, gx + R, spring - 0.03, spring + 0.03, 0.15, 0.19);
  q.detail(0.05, () => { for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9, r1 = R * 0.97; q.limb(IRON, [gx + Math.cos(a) * 0.3, spring + Math.sin(a) * 0.3, 0.16], [gx + Math.cos(a) * r1, spring + Math.sin(a) * r1, 0.16], 0.012, 0.012, 4); q.arc(IRON, gx + Math.cos(a) * 0.8, spring + Math.sin(a) * 0.8, 0.09, 0.115, 0.15, 0.17, 0, Math.PI * 2, 10); } });
  q.box('#26315c', gx - 0.14, gx + 0.14, spring + 0.62, spring + 0.86, 0.17, 0.2); q.box('#e8e6de', gx + 1.42, gx + 1.98, 4.32, 4.68, Z, Z + 0.02); q.box('#e8e6de', gx + 1.6, gx + 1.86, 3.98, 4.2, Z, Z + 0.02);
  // foot of the wall between the openings
  const cut = [...holes.map((o) => [o.x - o.w / 2 - 0.2, o.x + o.w / 2 + 0.2]), [21.05, 27.55]].sort((a, b) => a[0] - b[0]); let s = 0;
  for (const [a, b] of [...cut, [L, L]]) { if (a - s > 0.06) q.box('#a9a08e', s, a, -1, 0.42, Z - 0.02, Z + 0.05, true); s = b; }
  // upper storey
  q.wall(wall, 0, L, 3.72, 7.2, wins.map((x) => ({ x, w: 0.96, lo: 4.6, hi: 6.24 })), Z, 0.16);
  for (const x of wins) stamp(q, 'yellow win', x, 0, 0, (g) => {
    g.pane({ x: 0, w: 0.96, lo: 4.6, hi: 6.24 }, 0.12, sash, 2, 3, 0.05, GLASS); g.box(sash, -0.05, 0.05, 4.6, 6.24, 0.12, 0.2); g.box(sash, -0.48, 0.48, 5.62, 5.71, 0.12, 0.21); panel(g, sash, -0.48, 0.48, 4.6, 6.24, 0.12, 0.07, 0.07);
    panel(g, stone, -0.64, 0.64, 4.5, 6.4, Z - 0.02, 0.155, 0.055); g.run([[-0.72, Z], [0.72, Z]], [[0, 4.4], [0.09, 4.42], [0.14, 4.5], [0.14, 4.56], [0, 4.6]], stone);
  });
  // hollow cornice, tiles over its edge and the gutter
  const round: Pt2[] = [[0, -0.55], [0, Z], [L, Z], [L, -0.55]];
  q.run(round, [[0, 6.72], [0.05, 6.74], [0.07, 6.82], [0.11, 6.95], [0.2, 7.1], [0.36, 7.22], [0.42, 7.23], [0.42, 7.3]], low); q.run(round, [[0.42, 7.3], [0.47, 7.31], [0.47, 7.36], [-0.4, 7.66]], '#5d4a40');
  q.limb('metal#76838a', [0, 7.4, Z + 0.47], [L, 7.4, Z + 0.47], 0.065, 0.065, 8);
  q.limb('metal#76838a', [27.72, 7.3, Z + 0.1], [27.72, -1, Z + 0.1], 0.05, 0.05, 8); q.limb('metal#76838a', [27.72, 7.4, Z + 0.45], [27.72, 7.0, Z + 0.1], 0.05, 0.05, 8);
  // shop of the antiquary: a case of brown wood before the wall
  const [a, b] = [21.12, 27.48], post = (x: number, w = 0.12) => q.box(wood, x - w, x + w, -1, 3.1, Z, Z + 0.24, true);
  q.box(wood, a, b, -1, 0.55, Z, Z + 0.18, true); q.box(wood, a, b, 3.02, 3.95, Z, Z + 0.16, true); q.run([[a, Z + 0.16], [b, Z + 0.16]], [[0, 3.8], [0.05, 3.82], [0.1, 3.92], [0.16, 3.96], [0.16, 4.02], [-0.16, 4.08]], wood);
  q.box('#26332b', a + 0.3, b - 0.3, 3.16, 3.72, Z + 0.16, Z + 0.19); q.text('metal#c9a24a', 'ANTIQUITÄTEN', (a + b) / 2, 3.3, 0.28, Z + 0.19, 0.02, 7.4, true);
  const bays = [a + 0.12, a + 1.42, a + 2.62, a + 3.74, a + 4.94, b - 0.12];
  bays.forEach((x) => post(x)); bays.slice(1).forEach((x1, i) => { const x = (bays[i] + x1) / 2, w = x1 - bays[i] - 0.24; q.pane({ x, w, lo: 0.55, hi: 2.45 }, Z + 0.05, wood, 1, 1, 0.07, GLASS); q.pane({ x, w, lo: 2.45, hi: 3.02 }, Z + 0.05, wood, 3, 1, 0.05, GLASS);
    panel(q, wood, x - w / 2 + 0.06, x + w / 2 - 0.06, 0.02, 0.46, Z + 0.18, 0.05, 0.03); });
  // names, and the lantern on its arm of scrolls
  const name = (t: string, x: number, y: number, h: number) => { const g = new Part(); g.text('#33291c', t, 0, 0, h, 0, 0.025, 6.6); for (let k = 0; k < g.pos.length; k += 3) g.pos[k] += g.pos[k + 1] * 0.32; q.add(g, x, y, Z + 0.01); };
  name('K.U.K. SOUVENIR', 2.0, 4.02, 0.2); name('WÄSCHE', 2.2, 3.72, 0.2);
const arm = new Part();
  arm.box(IRON, 0, 0.05, -0.75, 0.12, -0.03, 0.03); arm.box(IRON, 0, 1.42, -0.02, 0.02, -0.02, 0.02); arm.box('#3a3a30', 0.12, 1.2, 0.04, 0.2, -0.012, 0.012, true);
  arm.detail(0.04, () => { for (const [u, v, r, a, b] of [[0.3, -0.3, 0.26, -1.2, 3.6], [0.24, -0.27, 0.13, 0, 5.2], [0.66, -0.17, 0.15, -2.6, 3.2], [0.62, -0.15, 0.07, 0, 5.5], [0.95, -0.12, 0.1, -3, 3], [0.17, -0.6, 0.12, -2.2, 3.1], [0.45, -0.52, 0.09, -1, 4.4]]) arm.arc(IRON, u, v, r - 0.013, r + 0.013, -0.012, 0.012, a, b, 12); });
  q.add(arm, gx + 0.12, 4.98, Z, -Math.PI / 2);
  const lamp = new Part(), four = [4, Math.PI / 4, Math.PI * 2.25] as const;
  lamp.limb(IRON, [0, 0, 0], [0, -0.16, 0], 0.012, 0.012, 4); lamp.lathe(IRON, [[0.24, -0.4], [0.25, -0.36], [0.1, -0.24], [0.1, -0.19], [0.02, -0.14]], 0, 0, ...four); lamp.lathe('glow#c98f3e', [[0.1, -0.9], [0.21, -0.4]], 0, 0, ...four); lamp.lathe(IRON, [[0.01, -1.02], [0.05, -0.96], [0.115, -0.93], [0.115, -0.89]], 0, 0, ...four);
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2; lamp.limb(IRON, [Math.sin(a) * 0.105, -0.9, Math.cos(a) * 0.105], [Math.sin(a) * 0.22, -0.39, Math.cos(a) * 0.22], 0.012, 0.012, 4); }
  q.add(lamp, gx + 0.12, 4.96, Z + 1.34);
  p.add(q, x0, 0, 0);
}

// ---------------------------------------------------------------- the three masts before the left wing of the square

/** Free-standing mast of 12.6 m with a flag that hangs down without wind; `bands` from the top edge down. */
const mast = (bands: Mat[], stars = false, turn = 0.4) => (p: Part, { x0 }: Place): void => {
  const z = 2.5, H = 12.6, steel = 'metal#b4b7b8', q = new Part();
  q.lathe('#b9b2a5', [[0.3, -0.1], [0.3, 0.06], [0.26, 0.09], [0, 0.1]], 0, 0, 14); q.lathe(steel, [[0.1, 0.08], [0.1, 0.3], [0.075, 0.34], [0.07, 4], [0.052, 9], [0.036, H], [0, H]], 0, 0, 10); q.ball(steel, [0, H + 0.05, 0], 0.06, 7);
  // the free end sinks, its folds grow outwards
  const at = (u: number, v: number): V3 => {
    const out = 0.05 + 0.95 * v ** 0.8, fall = 1.75 * v ** 1.25, fold = 0.15 * Math.sin(v * 8.5 + u * 1.7) * Math.min(1, v * 2.2);
    return [out * Math.cos(turn) - fold * Math.sin(turn), H - 0.25 - u * (1.75 - 0.15 * v) - fall, out * Math.sin(turn) + fold * Math.cos(turn)];
  };
  const U = 6, V = 12;
  for (const side of [1, -1]) q.curve(() => { for (let i = 0; i < U; i++) for (let k = 0; k < V; k++) {
    const m = bands[Math.floor((i / U) * bands.length)], [a, b, c, d] = [at((i + 1) / U, k / V), at((i + 1) / U, (k + 1) / V), at(i / U, (k + 1) / V), at(i / U, k / V)];
    if (side > 0) q.quad(m, a, b, c, d); else q.quad(m, b, a, d, c);
  } });
  if (stars) q.detail(0.05, () => { for (let k = 0; k < 12; k++) { const t = (k * Math.PI) / 6; q.ball('#e8c62f', at(0.5 + 0.3 * Math.cos(t), 0.5 + 0.2 * Math.sin(t)), 0.05, 5); } });
  p.add(q, x0, 0, z);
};
export const mastHouse = mast(['#e9e8e4'], false, 2.3), mastAustria = mast(['#b5202c', '#ece9e3', '#b5202c'], false, 2.65), mastEurope = mast(['#1f3a86'], true, 2.45);


/** Handles on the meeting stiles, clear of the raised fields. */
function thresholdAndPulls(p: Part, x: number, w: number, z: number): void {
  p.box(STONEGREY, x-w/2, x+w/2, -0.3, 0.08, z, 0.04);
  p.box('#251e19', x-0.012, x+0.012, 0.08, 2.47, z, z+0.023);
  p.detail(0.06, () => {
    for (const s of [-1, 1]) {
      const u = x + s*0.042;
      p.box('metal#624831', u-0.016, u+0.016, 0.98, 1.23, z, z+0.018);
      for (const y of [1.0,1.18]) p.box('metal#927042', u-0.013, u+0.013, y, y+0.025, z+0.018, z+0.09);
      p.box('metal#b9955c', u-0.014, u+0.014, 1.0, 1.205, z+0.09, z+0.116);
    }
  });
}
