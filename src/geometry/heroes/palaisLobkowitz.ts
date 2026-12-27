import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type Win } from './iconicKit';
import { along, bands, court, frame, lattice, roof, scroll, segHead, shell, strut, swag } from './palaceKit';
import { LOBKOWITZ } from './palaceRoofs';
import { mask, rosette } from './ringOrnament';

/**
 * Palais Lobkowitz, Lobkowitzplatz 2 (Giovanni Pietro Tencalla 1687, portal Johann Bernhard Fischer von Erlach 1709).
 * Axes, hoods, brackets and attic from Commons "Palais Lobkowitz - 1", "- 2", "Palais Lobkowitz1" and "20231222.Wien.Lobkowitzplatz.-05";
 * court from "Palais Lobkowitz Vienna 09"; roof from the city's LOD2.1 model and the 2025 orthophoto.
 */
const WALL = '#cfccc2';
const TRIM = '#efede5';
const BLOCK = '#e4e2d9';
const FOOT = '#c8c5bb';
const WOOD = '#4a2a20';
const IRON = '#26282a';
const TILE = 'tile#b0573a';
const SHEET = 'seam#66736c';
const GOLD = 'metal#c79b3c';

const MEZZ: [number, number] = [11.6, 12.85];

type Kind = 'tri' | 'seg' | 'arch' | 'gate';

function mainWindow(p: Part, x: number, kind: Kind) {
  if (kind === 'gate') return;
  const arch = kind === 'arch';
  const w: Win = { x, w: arch ? 1.75 : 1.72, lo: 6.65, hi: arch ? 10.25 : 9.75, arch };
  p.pane(w, -0.26, WOOD, 4, arch ? 6 : 6, 0.055, '#4a565c');
  p.box(WOOD, x - 0.06, x + 0.06, w.lo, arch ? 9.4 : w.hi, -0.24, -0.16);
  p.box(WOOD, x - w.w / 2, x + w.w / 2, 8.55, 8.68, -0.24, -0.16);
  p.surround(TRIM, w, 0, 0.14, 0.07, 0.14);
  // sill on two blocks, crossed panel below
  for (const s of [-1, 1]) p.box(TRIM, x + s * 0.98 - 0.12, x + s * 0.98 + 0.12, 6.2, 6.5, 0, 0.16);
  frame(p, TRIM, x - 0.95, x + 0.95, 5.5, 6.25, 0, 0.07, 0.04);
  for (const s of [-1, 1]) strut(p, TRIM, [x - 0.9, s > 0 ? 5.55 : 6.2], [x + 0.9, s > 0 ? 6.2 : 5.55], 0.01);
  if (arch) {
    p.arc(TRIM, x, 9.55, 1, 1.24, 0, 0.36, 0.35, Math.PI - 0.35, 8);
    for (const s of [-1, 1]) {
      p.box(TRIM, x + s * 1.28 - 0.26, x + s * 1.28 + 0.26, 9.86, 10.04, 0, 0.36);
      p.arc(TRIM, x + s * 0.95, 10.62, 0.05, 0.13, 0.1, 0.34, 0, Math.PI * 2, 12);
    }
    shell(p, TRIM, x, 10.72, 0.16, 0.42);
  } else {
    p.box(TRIM, x - 1.02, x + 1.02, 9.92, 10.12, 0, 0.14);
    p.hood(TRIM, x, 1.12, 10.12, 0, kind === 'tri' ? 1 : 2, 0.4, 0.52);
    mask(p, TRIM, x, 10.5, 0.14, 0.42);
    for (const s of [-1, 1]) p.box(TRIM, x + s * 0.3 - 0.05, x + s * 0.3 + 0.05, 10.36, 10.58, 0.1, 0.2);
    for (const s of [-1, 1]) p.arc(TRIM, x + s * 0.8, kind === 'tri' ? 10.68 : 10.78, 0.04, 0.11, 0.1, 0.28, 0, Math.PI * 2, 12);
  }
}

/** two-tier bracket on a pier */
function pierBracket(p: Part, x: number, w = 0.52) {
  scroll(p, TRIM, x, 12, 13.2, 0, 0.46, w);
  scroll(p, TRIM, x, 13.22, 14.35, 0, 0.9, w * 1.15);
  p.prism(TRIM, [[x - 0.2, 11.95], [x, 11.72], [x + 0.2, 11.95]], 0, 0.08);
}

/** one stretch of front; `xs` the axes, `doors` ground-floor openings that are not windows */
function front(p: Part, len: number, xs: number[], kinds: Kind[], skip: number[] = [], shops: number[] = []) {
  const holes: Win[] = [];
  xs.forEach((x, i) => {
    if (kinds[i] === 'gate') {
      holes.push({ x, w: 3, lo: 0.2, hi: 5.3, arch: true }, { x, w: 2.7, lo: 6.7, hi: 10.2, arch: true }, { x, w: 2.5, lo: 11.95, hi: 13.25 });
      return;
    }
    holes.push({ x, w: kinds[i] === 'arch' ? 1.75 : 1.72, lo: 6.65, hi: kinds[i] === 'arch' ? 10.25 : 9.75, arch: kinds[i] === 'arch' }, { x, w: 1.35, lo: MEZZ[0], hi: MEZZ[1] });
    if (skip.includes(i)) holes.push({ x, w: 1.5, lo: 0.2, hi: 4.7 });
    else if (shops.includes(i)) holes.push({ x, w: 1.7, lo: 0.7, hi: 4.6, arch: true });
    else holes.push({ x, w: 1.5, lo: 3.1, hi: 4.85 }, { x, w: 1.25, lo: 0.42, hi: 1.55 });
  });
  const row = (a: number, b: number) => holes.filter((h) => h.lo >= a && h.lo < b);
  const gates = holes.filter((h) => h.hi - h.lo > 3.6 && h.lo < 1);
  const low = holes.filter((h) => h.hi <= 5.4 && !gates.includes(h));
  // storey by storey, the ground floor in two bands so that cellar lights fit
  p.wall(WALL, 0, len, 0.2, 2.4, [...gates, ...low.filter((h) => h.lo < 2.4)], 0, 0.28);
  p.wall(WALL, 0, len, 2.4, 5.4, [...gates, ...low.filter((h) => h.hi > 2.4)], 0, 0.28);
  p.wall(WALL, 0, len, 5.4, 10.6, row(6, 7), 0, 0.28);
  p.wall(WALL, 0, len, 10.6, 14.4, row(11, 12.5), 0, 0.28);
  bands(p, BLOCK, 0, len, 0.75, 5.15, 0, 0.11, 0.55, holes.filter((h) => h.lo < 5).map((h) => ({ ...h, w: h.w + 0.24, hi: h.hi + 0.12 })));
  p.box(FOOT, 0, xs.length && gates.length ? gates[0].x - 1.5 : len, 0.2, 0.75, 0, 0.12);
  if (gates.length) p.box(FOOT, gates[0].x + gates[0].w / 2, len, 0.2, 0.75, 0, 0.12);

  // blocks piled up between the windows
  const edges = [0, ...xs.slice(1).map((x, i) => (x + xs[i]) / 2), len];
  edges.forEach((c, i) => {
    const end = i === 0 || i === edges.length - 1;
    const hw = end ? 0.95 : Math.max(0.35, (xs[1] ? (xs[Math.min(i, xs.length - 1)] - xs[Math.min(i, xs.length - 1) - 1]) / 2 : 2) - 1.36);
    const [a, b] = end ? (i ? [len - hw, len] : [0, hw]) : [c - hw, c + hw];
    if (b - a > 0.3) bands(p, BLOCK, a, b, 5.3, 11.9, 0, 0.13, 0.66, [], 0.1);
    if (!end) pierBracket(p, c);
  });

  xs.forEach((x, i) => {
    mainWindow(p, x, kinds[i]);
    const m: Win = kinds[i] === 'gate' ? { x, w: 2.5, lo: 11.95, hi: 13.25 } : { x, w: 1.35, lo: MEZZ[0], hi: MEZZ[1] };
    p.pane(m, -0.24, WOOD, kinds[i] === 'gate' ? 6 : 4, 3, 0.05, '#4a565c');
    segHead(p, WALL, m, 0.16, 0);
    p.box(TRIM, x - m.w / 2 - 0.1, x + m.w / 2 + 0.1, m.lo - 0.14, m.lo, 0, 0.1);
    swag(p, TRIM, x - m.w / 2 + 0.1, x + m.w / 2 - 0.1, m.lo - 0.24, 0.02, 0.1, 0.07);
    // bracket over the window between swags
    const k = kinds[i] === 'gate' ? [-1.5, -0.75, 0, 0.75, 1.5] : [0];
    for (const o of k) scroll(p, TRIM, x + o, 13.38, 14.35, 0, 0.85, 0.52);
    for (const s of [-1, 1]) swag(p, TRIM, x + s * (kinds[i] === 'gate' ? 2 : 0.35), x + s * (kinds[i] === 'gate' ? 1.6 : 1.45), 13.95, 0.02, 0.26, 0.17);
    if (kinds[i] === 'gate') return;
    if (skip.includes(i)) {
      const d: Win = { x, w: 1.5, lo: 0.2, hi: 4.7 };
      p.pane({ ...d, lo: 3.4 }, -0.24, WOOD, 3, 1, 0.08);
      p.box('#5a3324', x - 0.75, x + 0.75, 0.2, 3.35, -0.26, -0.18);
      for (const s of [-1, 1]) frame(p, '#6b4030', x + s * 0.37 - 0.3, x + s * 0.37 + 0.3, 0.6, 3.1, -0.18, 0.06, 0.03);
      p.surround(TRIM, d, 0, 0.22, 0.14, 0);
      // little balcony over the door
      for (const s of [-1, 1]) scroll(p, TRIM, x + s * 0.8, 4.95, 5.75, 0, 0.8, 0.3);
      p.box(TRIM, x - 1.45, x + 1.45, 5.75, 5.95, 0, 1.05);
      p.balustrade(TRIM, x - 1.4, x + 1.4, 5.95, 0.85, 0.92, 0.3, 0.2);
      for (const s of [-1, 1]) {
        p.box(TRIM, x + s * 1.38 - 0.1, x + s * 1.38 + 0.1, 5.95, 6.8, 0, 1.02);
        p.ball(IRON, [x + s * 1.38, 7, 0.9], 0.17, 14);
      }
      return;
    }
    if (shops.includes(i)) {
      const d: Win = { x, w: 1.7, lo: 0.7, hi: 4.6, arch: true };
      p.pane(d, -0.2, WOOD, 2, 3, 0.09, '#59635f');
      p.surround(TRIM, d, 0, 0.12, 0.09, 0);
      p.box('#3a221b', x - 0.95, x + 0.95, 0.75, 1.15, 0.05, 0.22);
      p.box('#3a221b', x - 0.95, x + 0.95, 2.55, 2.72, 0.05, 0.25);
      return;
    }
    const g: Win = { x, w: 1.5, lo: 3.1, hi: 4.85 };
    p.pane(g, -0.24, WOOD, 2, 0, 0.08);
    p.surround(TRIM, g, 0, 0.14, 0.09, 0.12);
    p.box(TRIM, x - 1.15, x + 1.15, 5.12, 5.24, 0, 0.18);
    p.box(TRIM, x - 1.25, x + 1.25, 5.24, 5.36, 0, 0.3);
    p.flat('#1d2023', x - 0.62, x + 0.62, 0.42, 1.55, -0.2);
    lattice(p, IRON, x - 0.62, x + 0.62, 0.42, 1.55, -0.1);
    p.box(TRIM, x - 0.8, x + 0.8, 1.55, 1.7, 0, 0.1);
  });
}

function portal(p: Part, x: number) {
  const z = 0.35;
  // arch between two pairs of columns
  for (const s of [-1, 1]) {
    const c = x + s * 2.2;
    p.box(TRIM, c - 0.48, c + 0.48, 0.2, 1.3, 0, z + 1.3);
    p.box(TRIM, c - 0.55, c + 0.55, 1.3, 1.42, 0, z + 1.36);
    for (const d of [0.1, 0.95]) p.column(TRIM, c, z + d, 1.42, 5.15, 0.31, 12, 0.5);
    p.box(TRIM, c - 0.42, c + 0.42, 5.15, 5.75, 0, z + 1.3);
    p.box(TRIM, c - 0.62, c + 0.62, 5.75, 6.05, 0, z + 1.5);
    p.box(TRIM, c - 0.34, c + 0.34, 6.05, 6.95, z + 0.55, z + 1.25, true);
    p.box(TRIM, c - 0.34, c + 0.34, 6.05, 6.95, 0, z + 0.35, true);
    p.box(TRIM, c - 0.4, c + 0.4, 6.95, 7.05, z + 0.5, z + 1.3, true);
    // imposts with little scrolls beside the door
    p.box(TRIM, x + s * 1.62 - 0.16, x + s * 1.62 + 0.16, 0.2, 4.1, 0, z + 0.35);
    p.box(TRIM, x + s * 1.62 - 0.24, x + s * 1.62 + 0.24, 4.1, 4.4, 0, z + 0.5);
    scroll(p, TRIM, x + s * 1.44, 3.4, 4.1, z + 0.3, 0.2, 0.2);
    p.balustrade(TRIM, x + s * 1.5 - 0.42, x + s * 1.5 + 0.42, 6.05, 0.85, z + 1.05, 0.24, 0.2);
  }
  p.arc(TRIM, x, 4.4, 1.5, 1.95, 0, z + 0.7, 0, Math.PI, 14);
  p.arc(TRIM, x, 4.4, 1.95, 2.2, 0, z + 1.35, 0.1, Math.PI - 0.1, 14);
  p.box(TRIM, x - 1.7, x + 1.7, 6.35, 6.6, 0, z + 0.9);
  // door leaves with the wicket and the gilt grille above
  const [f, b] = ['#4e2618', -0.22];
  p.box(f, x - 1.5, x + 1.5, 0.2, 3.85, b - 0.1, b);
  p.prism(f, Array.from({ length: 11 }, (_, i): Pt2 => [x + Math.cos((Math.PI * i) / 10) * 1.5, 3.8 + Math.sin((Math.PI * i) / 10) * 1.5]), b - 0.1, b);
  p.pane({ x, w: 1.35, lo: 0.3, hi: 2.95, arch: true }, b + 0.02, '#6a3524', 2, 0, 0.09, '#6b5a40');
  for (const s of [-1, 1]) {
    frame(p, '#6a3524', x + s * 1.1 - 0.3, x + s * 1.1 + 0.3, 0.6, 2.5, b, 0.06, 0.05);
    rosette(p, '#6a3524', x + s * 0.72, 3.5, b, 0.36, 0.08);
  }
  p.lathe('#6a3524', [[0.08, 2.95], [0.05, 4.1]], x, b + 0.05, 5);
  for (const s of [-1, 1]) for (const [d, e, r] of [[0.3, 4.55, 0.22], [0.72, 4.36, 0.16], [0.24, 5.05, 0.16]]) p.arc(GOLD, x + s * d, e, r - 0.045, r, b, b + 0.05, 0, Math.PI * 2, 16);
  // great window, its curved hood and the arms held by two figures
  const g: Win = { x, w: 2.7, lo: 6.7, hi: 10.2, arch: true };
  p.pane(g, -0.24, WOOD, 6, 5, 0.055, '#4a565c');
  p.arc(TRIM, x, 8.85, 1.35, 1.5, 0, 0.12);
  p.arc(TRIM, x, 8.55, 1.95, 2.18, 0, 0.42, 0.62, Math.PI - 0.62, 10);
  for (const s of [-1, 1]) p.box(TRIM, x + s * 1.85 - 0.3, x + s * 1.85 + 0.3, 9.62, 9.84, 0, 0.42);
}

export function buildLobkowitz(b: BuildingRecord, east: BuildingRecord): Part {
  const p = new Part();
  const o = b.outer;
  const [corner, step, east0, far] = [o[0], o[1], o[7], east.outer[4]];
  const r0 = along(o[2], east0, 0, 0.35);
  const r1 = along(o[2], east0, Math.hypot(east0[0] - o[2][0], east0[1] - o[2][1]), 0.35);

  p.on(corner, step, (q, len) => front(q, len, [2.7, 6.75, 10.8, 14.85, 18.75], ['seg', 'tri', 'seg', 'tri', 'seg'], [2]));
  p.on(r0, r1, (q, len) => {
    const c = len / 2;
    front(q, len, [-13.6, -9.4, -5.05, 0, 5.05, 9.4, 13.6].map((x) => c + x), ['tri', 'seg', 'arch', 'gate', 'arch', 'seg', 'tri']);
    portal(q, c);
  });
  p.on(east0, far, (q, len) => front(q, len, [2.3, 6.2, 10.1, 14, 17.9], ['seg', 'tri', 'seg', 'tri', 'seg']));
  for (const [a, c] of [[step, r0], [r1, east0]]) p.on(a, c, (q, len) => q.flat(WALL, 0, len, 0.2, 14.4, 0));

  // Augustinerstrasse bends twice
  p.on(o[16], corner, (q, len) => front(q, len, [len - 6.9, len - 2.8], ['tri', 'seg']));
  p.on(o[15], o[16], (q, len) => front(q, len, [2, 5.8, 9.6, 13.4], ['tri', 'seg', 'tri', 'seg'], [], [0, 1, 2]));
  p.on(o[14], o[15], (q, len) => front(q, len, [len / 2], ['seg'], [], [0]));

  // the corner carries a cluster of brackets and the bookseller's name
  for (const [d, a] of [[0, 0], [0.55, 1], [1.05, 1], [0.55, -1], [1.05, -1]] as const) {
    const q = new Part();
    pierBracket(q, 0, 0.4);
    const at = a > 0 ? along(corner, step, d) : a < 0 ? along(o[16], corner, Math.hypot(corner[0] - o[16][0], corner[1] - o[16][1]) - d) : corner;
    const [n0, n1] = [Math.atan2(corner[1] - step[1], step[0] - corner[0]), Math.atan2(o[16][1] - corner[1], corner[0] - o[16][0])];
    p.add(q, at[0], 0, at[1], a > 0 ? n0 : a < 0 ? n1 : (n0 + n1) / 2);
  }
  p.on(corner, step, (q) => {
    q.box('#17150f', 0.05, 1.75, 2.35, 2.75, 0.07, 0.14);
    q.text(GOLD, 'WOLFRUM', 0.9, 2.45, 0.2, 0.14, 0.02);
  });
  p.lathe(FOOT, [[0.62, 0.2], [0.62, 0.42], [0.36, 0.6], [0.42, 0.8], [0.4, 1.15], [0.24, 1.3], [0, 1.3]], corner[0] + 0.15, corner[1] + 0.45, 9);

  // cornice over everything, breaking forward with the middle
  const street: Pt2[] = [o[14], o[15], o[16], corner, step, r0, r1, east0, far];
  p.run(street, [[0, 14.3], [0.62, 14.36], [0.66, 14.62], [0.8, 14.7], [0.86, 14.95], [1.06, 15.12], [1.1, 15.3], [1.18, 15.3], [1.18, 15.42], [-0.9, 15.55]],
    [...Array(7).fill(TRIM), 'metal#4f544f', TILE]);

  // attic screen with balustrade; the figures stand over the piers
  const back = along(r0, r1, 0.5, -0.2);
  const side: Pt2 = [back[0] - 8, back[1] - 6.6];
  const end = along(r0, r1, Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) - 0.5, -0.2);
  const side1: Pt2 = [end[0] - 3.4, end[1] - 2.6];
  const attic = (a: Pt2, c: Pt2, n: number, figures: number[]) => p.on(a, c, (q, len) => {
    q.box(TRIM, 0, len, 15.2, 18.25, -0.45, 0, true);
    q.box(FOOT, 0, len, 15.2, 15.85, 0, 0.08);
    q.box(TRIM, -0.1, len + 0.1, 18.25, 18.42, -0.55, 0.16, true);
    for (let i = 0; i < n; i++) {
      const [s, e] = [(i * len) / n, ((i + 1) * len) / n];
      frame(q, FOOT, s + 0.5, e - 0.5, 16.1, 17.95, 0, 0.09, 0.03);
      q.balustrade(TRIM, s + 0.22, e - 0.22, 18.42, 0.95, -0.2, 0.33, 0.24);
    }
    for (let i = 0; i <= n; i++) {
      const s = Math.min(len - 0.25, Math.max(0.25, (i * len) / n));
      q.box(TRIM, s - 0.26, s + 0.26, 18.42, 19.42, -0.46, 0.06, true);
      if (figures.includes(i)) {
        q.box(TRIM, s - 0.3, s + 0.3, 19.42, 19.55, -0.5, 0.1, true);
      }
    }
  });
  attic(back, end, 7, [0, 1, 2, 3, 4, 5, 6, 7]);
  attic(side, back, 2, [0]);
  attic(end, side1, 1, []);
  roof(p, LOBKOWITZ, 15.2, (f, s) => {
    const x = f.reduce((a, v) => a + v[0], 0) / f.length;
    const z = f.reduce((a, v) => a + v[1], 0) / f.length;
    // sheet metal over the hall and on the flat ridge of the corner wing
    if (s < 0.14) return SHEET;
    return x < -138 && z < 58 && s < 0.4 ? SHEET : TILE;
  }, SHEET, '#d9d6cc');

  // courtyard: panelled walls over an arcade at the back of the gate
  const wall = (q: Part, len: number, arcade: boolean, y1 = 15.3) => {
    const n = Math.max(1, Math.round(len / 3.9));
    const xs = Array.from({ length: n }, (_, k) => ((k + 0.5) * len) / n);
    const low = arcade ? xs.map((x): Win => ({ x, w: 2.7, lo: 0.2, hi: 4.4, arch: true })) : xs.map((x): Win => ({ x, w: 1.4, lo: 1.4, hi: 3.7 }));
    const main = xs.map((x): Win => ({ x, w: 1.6, lo: 6.4, hi: 9.3 }));
    const top = xs.map((x): Win => ({ x, w: 1.4, lo: 11.3, hi: 12.5 }));
    q.wall(WALL, 0, len, 0.2, 5.3, low, 0, 0.3);
    q.wall(WALL, 0, len, 5.3, 10.4, main, 0, 0.25);
    q.wall(WALL, 0, len, 10.4, y1, top, 0, 0.25);
    low.forEach((w) => (w.arch ? q.flat('#2a2926', w.x - 1.35, w.x + 1.35, 0.2, 4.4, -0.29) : q.pane(w, -0.24, WOOD)));
    main.forEach((w) => { q.pane(w, -0.22, WOOD, 2, 4, 0.06); q.surround(TRIM, w, 0, 0.14, 0.07); q.box(TRIM, w.x - 1.05, w.x + 1.05, 9.55, 9.75, 0, 0.18); });
    top.forEach((w) => { q.pane(w, -0.22, WOOD, 2, 2, 0.06); q.surround(TRIM, w, 0, 0.1, 0.05); });
    q.box(TRIM, 0, len, 5.2, 5.42, 0, 0.14);
    q.box(TRIM, 0, len, 10.45, 10.65, 0, 0.12);
    for (let k = 0; k + 1 < n; k++) {
      const c = (xs[k] + xs[k + 1]) / 2;
      frame(q, TRIM, c - 0.4, c + 0.4, 6.4, 9.3, 0, 0.1, 0.05);
      q.arc(TRIM, c, 11.6, 0.36, 0.46, 0, 0.06, 0, Math.PI * 2, 20);
    }
    q.box(TRIM, 0, len, y1 - 0.5, y1, 0, 0.4);
  };
  for (const h of b.holes) {
    court(p, h, (q, len, a) => wall(q, len, len > 12 && a[0] < -120 && a[1] > 60));
    p.volume(h, 0, 0.24, '#a9a59a', null);
  }

  // party walls
  const plain = (a: Pt2, c: Pt2) => p.on(a, c, (q, len) => q.flat('#cfcbc0', 0, len, 0.2, 15.7, 0));
  const e = east.outer;
  for (const [a, c] of [[far, e[3]], [e[3], e[2]], [e[2], e[1]], [e[1], e[0]], [e[0], e[8]], [o[10], o[11]], [o[11], o[12]], [o[12], o[13]], [o[13], o[14]]]) plain(a, c);

  const ry = Math.atan2(corner[1] - step[1], step[0] - corner[0]);
  const stacks: Array<[number, number, number, number, number]> = [[-134.6, 76.5, 22, 1.5, 1.1], [-113.4, 58.2, 21, 1, 0.7], [-123.6, 53.4, 20.5, 0.9, 0.7]];
  for (const [x, z, y, w, d] of stacks) p.chimney(x, z, 15.5, y, w, d, ry, '#dcd9cf');
  return p;
}

