import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { Part, type Mat, type V3, type Win } from '../heroes/iconicKit';
import { plainRows, roof, roofAt, spiral, strip } from '../heroes/palaceKit';
import { shape } from '../heroes/ringOrnament';
import { clearStamps, hash } from './palais-ephrussi/kit';
import { FACES, RINGS } from './steyrerhof/plan';
import { cutWall, done, hull, parapets, skylight } from './sonder/kit';

/**
 * Steyrerhof, Griechengasse 4: a merchants' house whose front shows building phases from the Middle Ages on.
 * Plan and roofs: city survey, building model and orthophoto of 2025 (data.wien.gv.at). Front: photographs on Wikimedia Commons ("Griechengasse 4
 * Steyrerhof 1" and "3", "Griechengasse 4", "Steyrerhof1/2"), laid flat against the survey; authors in reference/landmarks/steyrerhof/meta.json.
 * The lane falls by two metres towards the west; y = 0.2 is the surveyed mean, so the gate stands above it and the cellar windows below.
 * The court and the tall modern wing behind are plain: no photograph.
 */
const A: Pt2 = [505.9, -560.77];
const B: Pt2 = [485.04, -572.31];
const C: Pt2 = [467.05, -581.88];
const D: Pt2 = [462.66, -585.37];
const FOOT = -3.2;
const WHITE = '#e0dccf';
const BARE = '#938a79';
const SAND = '#cdc2a8';
const DARK = '#5b5955';
const RED = '#8f4a3c';
const LIGHT = '#d8d3c5';
const OAK = '#26231f';
const HOLE = '#544c42';
const TOP = 16.6;

/** window in a stone frame that stands a little proud; `iron`: with a grille, `blind`: walled up behind a mullion */
interface Stone { x: number; w: number; lo: number; hi: number; m: Mat; kind?: 'iron' | 'blind' | 'yellow'; hood?: boolean; sill?: boolean }
function stone(p: Part, o: Stone, z = 0): Win {
  const { x, w, lo, hi, m, kind, hood, sill = true } = o;
  const b = 0.2;
  const [l, r] = [x - w / 2, x + w / 2];
  // splayed frame: a flat band and a sloping reveal
  for (const [a, c, y0, y1] of [[l - b, l, lo - (sill ? 0 : b), hi + b], [r, r + b, lo - (sill ? 0 : b), hi + b]]) p.box(m, a, c, y0, y1, z, z + 0.06);
  p.box(m, l, r, hi, hi + b, z, z + 0.06);
  if (sill) { p.box(m, l - b - 0.12, r + b + 0.12, lo - 0.1, lo, z, z + 0.24); p.box(m, l - b, r + b, lo - 0.2, lo - 0.1, z, z + 0.12); } else p.box(m, l, r, lo - b, lo, z, z + 0.06);
  if (hood) { p.box(m, l - b, r + b, hi + b, hi + b + 0.14, z, z + 0.1); p.box(m, l - b - 0.12, r + b + 0.12, hi + b + 0.14, hi + b + 0.26, z, z + 0.26); }
  const deep = -0.34;
  for (const s of [-1, 1]) { const [e, i] = [s < 0 ? l : r, s < 0 ? l + 0.07 : r - 0.07]; p.quad(m, ...(s < 0 ? [[e, lo, z + 0.06], [i, lo, deep], [i, hi, deep], [e, hi, z + 0.06]] : [[i, lo, deep], [e, lo, z + 0.06], [e, hi, z + 0.06], [i, hi, deep]]) as [V3, V3, V3, V3], 0.95); }
  if (kind === 'blind') {
    p.quad('#8f8778', [l, lo, deep + 0.05], [r, lo, deep + 0.05], [r, hi, deep + 0.05], [l, hi, deep + 0.05]);
    p.prism(m, [[x - 0.07, lo], [x + 0.07, lo], [x + 0.07, hi], [x - 0.07, hi]], deep, z - 0.04);
  } else if (kind === 'yellow') {
    p.pane({ x, w, lo, hi }, deep + 0.12, '#d1a93c', 2, 3, 0.07, '#8f7a34');
  } else p.pane({ x, w, lo, hi }, deep, OAK, 2, 3, 0.07, '#475562');
  if (kind === 'iron') {
    // grille of bars pushed through one another
    p.detail(0.04, () => {
      const [n, k] = [Math.round(w / 0.19), Math.round((hi - lo) / 0.2)];
      for (let i = 1; i < n; i++) p.box('#1d1b19', l + (i * w) / n - 0.013, l + (i * w) / n + 0.013, lo, hi, -0.1, -0.075);
      for (let i = 1; i < k; i++) p.box('#1d1b19', l, r, lo + (i * (hi - lo)) / k - 0.013, lo + (i * (hi - lo)) / k + 0.013, -0.075, -0.05);
    });
  }
  return { x, w, lo, hi };
}
/** painted band of red stones with white joints */
function red(p: Part, x0: number, x1: number, y: number): void {
  const n = Math.round((x1 - x0) / 0.95);
  for (let i = 0; i < n; i++) p.box(RED, x0 + (i * (x1 - x0)) / n + 0.012, x0 + ((i + 1) * (x1 - x0)) / n - 0.012, y, y + 0.32, 0, 0.012);
}
/** toothed red corner */
function teeth(p: Part, x: number, s: 1 | -1, y0: number, y1: number): void {
  let y = y0;
  for (let i = 0; y < y1; i++, y += 0.31) { const w = i % 2 ? 0.62 : 0.42; p.box(i % 5 === 3 ? '#a1685a' : RED, s > 0 ? x : x - w, s > 0 ? x + w : x, y, Math.min(y1, y + 0.3), 0, 0.014); }
}
/** masonry laid bare: single stones standing out of the render */
function rubble(p: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[], many = 9): void {
  const n = Math.round((x1 - x0) * (y1 - y0) * many);
  p.detail(0.12, () => {
    for (let i = 0; i < n; i++) {
      const [u, v] = [hash(i, x0 * 7 + 1), hash(i, y0 * 5 + 2)];
      const [x, y] = [x0 + u * (x1 - x0), y0 + v * (y1 - y0)];
      if (wins.some((w) => Math.abs(x - w.x) < w.w / 2 + 0.36 && y > w.lo - 0.4 && y < w.hi + 0.45)) continue;
      const [a, b] = [0.05 + 0.08 * hash(i, 3), 0.035 + 0.05 * hash(i, 4)];
      const c = ['#9b8f7b', '#897e6d', '#a89b85', '#8f7a66'][Math.floor(hash(i, 5) * 4)];
      const o = Array.from({ length: 6 }, (_, k): Pt2 => { const t = (k * Math.PI) / 3 + 0.4; const f = 0.8 + 0.35 * hash(i * 7 + k, 6); return [x + Math.cos(t) * a * f, y + Math.sin(t) * b * f]; });
      p.prism(c, o, 0, 0.04 + 0.04 * hash(i, 8));
    }
  });
}
/** wall of a stretch: white above, bare render below, all openings cut out */
function ground(p: Part, l: number, wins: Win[], edge: number, from = 0): void {
  cutWall(p, (y) => (y > edge ? WHITE : BARE), from, l, FOOT, TOP, wins, 0.36, 0, [edge]);
}

/** eastern stretch with the arcade and the gate */
function east(p: Part, l: number): void {
  const wins: Win[] = [];
  const put = (o: Stone): void => { wins.push(stone(p, o)); };
  for (const x of [2.4, 5.2, 8.35, 12.0, 16.0, 19.25, 23.0]) put({ x, w: 1.0, lo: 13.65, hi: 15.7, m: SAND });
  for (const x of [2.1, 4.9, 8.0, 11.5, 15.5]) put({ x, w: 1.15, lo: 9.85, hi: 11.6, m: DARK });
  put({ x: 19.0, w: 1.5, lo: 9.85, hi: 11.55, m: DARK });
  for (const x of [1.4, 4.6, 8.0, 11.7]) put({ x, w: 1.4, lo: 5.45, hi: 7.55, m: DARK });
  // the older mullioned windows, half covered by the sills above
  for (const x of [7.3, 10.0, 13.2, 15.75]) put({ x, w: 1.1, lo: 8.55, hi: 9.62, m: LIGHT, kind: 'blind', sill: false });
  for (const x of [1.2, 5.7, 8.9, 12.0, 15.9, 18.3]) put({ x, w: 1.1, lo: 0.95, hi: 2.75, m: SAND, kind: 'iron' });
  put({ x: 13.9, w: 0.85, lo: 1.1, hi: 2.45, m: LIGHT, kind: 'blind', sill: false });
  // the gate: a flat arch before a round one, oak doors behind
  const gate: Win = { x: 21.75, w: 2.9, lo: 0.75, hi: 4.55 };
  const arcade: Win = { x: 16.4, w: 6.3, lo: 3.3, hi: 7.25 };
  // the white render reaches further down in the east
  const all = [...wins, gate, arcade];
  cutWall(p, (y) => (y > 2.92 ? WHITE : BARE), 0, 6.5, FOOT, TOP, all, 0.36, 0, [2.92]);
  cutWall(p, (y) => (y > 8.3 || (y > 2.92 && y < 4.75) ? WHITE : BARE), 6.5, 9.7, FOOT, TOP, all, 0.36, 0, [2.92, 4.75, 8.3]);
  ground(p, l, all, 8.3, 9.7);
  red(p, 0.5, l, 12.1); red(p, 0.5, 6.4, 8.62); red(p, 16.65, l, 8.62);
  teeth(p, 0, 1, 3.4, 12.1);
  // ghost of an arched doorway beside the fourth window
  p.arc(LIGHT, 11.35, 2.1, 0.95, 1.13, 0, 0.05, Math.PI / 2, Math.PI, 10); p.box(LIGHT, 10.22, 10.4, 0.8, 2.1, 0, 0.05);
  painting(p, 9.75, 10.95);
  arcadeOf(p, arcade);
  // gate
  const [gx, z] = [gate.x, -0.42];
  for (const s of [-1, 1]) shape(p, BARE, [[gx + s * 1.45, 4.56], [gx, 4.56], ...Array.from({ length: 7 }, (_, i): Pt2 => { const t = (i / 6) * 1.45; return [gx + s * t, 4.5 - 0.95 * (t / 1.45) ** 2.2]; })], -0.02);
  p.wall(SAND, gx - 1.45, gx + 1.45, 0.75, 4.55, [{ x: gx, w: 2.3, lo: 0.75, hi: 3.95, arch: true }], z, 0.35);
  p.arc(LIGHT, gx, 2.8, 1.15, 1.32, z, z + 0.05, 0, Math.PI, 18);
  door(p, gx, 2.3, 0.8, 2.8, z - 0.3);
  p.box('#8f897d', gx - 1.6, gx + 1.6, FOOT, 0.78, -1.0, 0.1);
  for (const s of [-1, 1]) p.lathe('#a8a090', [[0.34, FOOT], [0.33, 1.1], [0.26, 1.35], [0.12, 1.46], [0, 1.48]], gx + s * 1.55, 0.22, 12);
  // the year above the second floor window: stones showing through beside the arcade
  rubble(p, 9.7, 12.9, 3.0, 8.4, [...wins], 2.2); rubble(p, 19.9, l, 4.7, 8.2, wins, 1.6); rubble(p, 6.6, 20, 0.35, 0.75, wins, 5);
}
/** oak doors with panels, `r` half the width at the round head */
function door(p: Part, x: number, w: number, y0: number, y1: number, z: number): void {
  p.arc(OAK, x, y1, 0.005, w / 2, z - 0.02, z, 0, Math.PI, 18); p.box(OAK, x - w / 2, x + w / 2, y0, y1, z - 0.05, z);
  p.box('#1c1916', x - 0.03, x + 0.03, y0, y1 + w / 2 - 0.05, z, z + 0.05); p.box('#39332b', x - w / 2, x + w / 2, y1 - 0.08, y1 + 0.08, z, z + 0.08);
  for (const s of [-1, 1]) { const c = (x + s * w) - s * w * 0.75; p.box('#39332b', c - w * 0.18, c + w * 0.18, y0 + 1.25, y1 - 0.2, z, z + 0.04); p.box(OAK, c - w * 0.13, c + w * 0.13, y0 + 1.33, y1 - 0.28, z + 0.04, z + 0.06); p.arc('#4a4238', c, y0 + 0.78, 0.14, 0.24, z, z + 0.07, 0, Math.PI * 2, 14); p.ball('#4a4238', [c, y0 + 0.78, z + 0.04], 0.07, 7); p.box('#39332b', c - w * 0.18, c + w * 0.18, y0 + 0.1, y0 + 0.36, z, z + 0.05); }
}
/** faded painting of 1611: a frame of scrolls */
function painting(p: Part, x0: number, x1: number): void {
  const [y0, y1, m] = [9.85, 11.35, '#9a5f55'];
  p.box('#c9c4b6', x0 - 0.02, x1 + 0.02, y0, y1, 0, 0.012);
  const x = (x0 + x1) / 2;
  for (const [a, b, c, d] of [[x0 + 0.2, y0 + 0.4, x0 + 0.25, y1 - 0.45], [x1 - 0.25, y0 + 0.4, x1 - 0.2, y1 - 0.45], [x0 + 0.15, y1 - 0.45, x1 - 0.15, y1 - 0.39], [x0 + 0.15, y0 + 0.34, x1 - 0.15, y0 + 0.4]]) p.box(m, a, c, b, d, 0.012, 0.016);
  for (const s of [-1, 1]) { const o = spiral(x + s * 0.4, y1 - 0.26, 0.1, 0.25, s * 1.2); strip(p, m, o, o.map(() => 0.03), 0.012, 0.004); const u = spiral(x + s * 0.4, y0 + 0.22, 0.1, 0.75, -s * 1.2); strip(p, m, u, u.map(() => 0.03), 0.012, 0.004); }
  p.quad(m, [x - 0.35, y1 - 0.39, 0.016], [x + 0.35, y1 - 0.39, 0.016], [x + 0.02, y1 - 0.14, 0.016], [x - 0.02, y1 - 0.14, 0.016]);
  p.text(m, '1611', x, y0 + 0.62, 0.22, 0.012, 0.004);
}
/** Gothic arcade: three arches on pendants before a deep white niche with round and pointed lights */
function arcadeOf(p: Part, o: Win): void {
  const m = '#e4e0d4';
  const [l, r, back] = [o.x - o.w / 2, o.x + o.w / 2, -0.75];
  const spring = 6.2;
  const w = o.w / 3;
  // the wall above the opening, cut by the three arches
  for (let i = 0; i < 3; i++) {
    const c = l + (i + 0.5) * w;
    const arc = Array.from({ length: 13 }, (_, k): Pt2 => { const t = Math.PI * (1 - k / 12); return [c + Math.cos(t) * (w / 2 - 0.06), spring + Math.sin(t) * (w / 2 - 0.06)]; });
    shape(p, BARE, [[c - w / 2, spring], ...arc, [c + w / 2, spring], [c + w / 2, 7.25], [c - w / 2, 7.25]], 0.012);
    p.arc(m, c, spring, w / 2 - 0.06, w / 2 + 0.16, 0, 0.05, i ? 0.2 : 0, i < 2 ? Math.PI - (i ? 0.2 : 0) : Math.PI, 16);
    p.arc('#d5d0c2', c, spring, w / 2 - 0.06, w / 2 - 0.02, back, 0.012, 0, Math.PI, 16);
    // round light in a wide hollow
    const k = c + (i === 1 ? 0 : (1 - i) * 0.12);
    p.arc('#c9c4b6', k, 5.85, 0.33, 0.62, back - 0.02, back + 0.05, 0, Math.PI * 2, 24); p.arc(m, k, 5.85, 0.62, 0.7, back, back + 0.08, 0, Math.PI * 2, 24);
    p.arc('sky#2b2f33', k, 5.85, 0.005, 0.33, back - 0.02, back + 0.02, 0, Math.PI * 2, 20);
  }
  p.flat(m, l, r, o.lo, spring + w / 2, back);
  p.quad(m, [l, o.lo, 0], [r, o.lo, 0], [r, o.lo, back], [l, o.lo, back]);
  p.on([l, 0], [l, back], (q, n) => q.flat('#d5d0c2', 0, n, o.lo, spring, 0)); p.on([r, back], [r, 0], (q, n) => q.flat('#d5d0c2', 0, n, o.lo, spring, 0));
  for (const x of [l + w, l + 2 * w]) p.lathe('#cfc8b6', [[0.02, spring - 0.5], [0.2, spring - 0.12], [0.24, spring - 0.08], [0.24, spring + 0.02], [0.1, spring + 0.04]], x, -0.12, 6);
  for (const x of [l + 0.75, l + 2.35, l + 4.0, l + 5.55]) {
    p.arc('#b9b3a4', x, 4.5, 0.005, 0.34, back, back + 0.012, 0, Math.PI, 10); p.flat('#b9b3a4', x - 0.34, x + 0.34, o.lo + 0.02, 4.5, back + 0.012);
    p.arc(m, x, 4.5, 0.34, 0.52, back, back + 0.1, 0, Math.PI, 12); for (const s of [-1, 1]) p.box(m, x + s * 0.43 - 0.09, x + s * 0.43 + 0.09, o.lo, 4.5, back, back + 0.1);
  }
  p.box(m, l - 0.22, l, 2.92, spring + 0.1, 0, 0.05); p.box(m, r, r + 0.22, 2.92, spring + 0.1, 0, 0.05); p.box(m, l, r, 2.92, o.lo, 0, 0.05);
  // comb against pigeons
  p.detail(0.03, () => { for (let x = l + 0.05; x < r; x += 0.07) p.tri('#6d6a64', [x, o.lo, -0.06], [x + 0.03, o.lo, -0.06], [x + 0.015, o.lo + 0.13, -0.06]); });
}

/** middle stretch: bare masonry between frames of all ages */
function middle(p: Part, l: number): void {
  const wins: Win[] = [];
  const put = (o: Stone): void => { wins.push(stone(p, o)); };
  for (const x of [2.1, 5.2, 8.75, 11.5, 15.6, 18.1]) put({ x, w: 1.0, lo: 13.65, hi: 15.7, m: SAND });
  put({ x: 1.0, w: 1.15, lo: 9.85, hi: 11.6, m: DARK }); put({ x: 1.0, w: 1.4, lo: 5.5, hi: 7.6, m: DARK });
  for (const x of [4.9, 8.35, 12.6, 16.4, 18.5]) put({ x, w: 1.0, lo: 9.72, hi: 11.4, m: SAND });
  put({ x: 4.35, w: 1.15, lo: 5.55, hi: 7.55, m: SAND }); put({ x: 7.65, w: 1.15, lo: 5.55, hi: 7.55, m: SAND });
  for (const x of [10.0, 12.2]) put({ x, w: 1.35, lo: 5.65, hi: 7.55, m: LIGHT, kind: 'yellow', sill: false });
  for (const x of [15.95, 18.2]) put({ x, w: 1.0, lo: 5.6, hi: 7.4, m: SAND, hood: true });
  for (const [x, w, lo, hi, s] of [[2.9, 0.75, 1.55, 3.1, 0], [6.9, 0.8, 1.95, 3.6, 0], [10.05, 0.8, 1.95, 3.6, 0], [12.05, 0.8, 2.1, 3.7, 1], [15.3, 0.9, 2.1, 3.7, 1], [15.4, 0.95, -0.35, 1.1, 0], [18.65, 1.0, -0.35, 1.1, 0]]) put({ x, w, lo, hi, m: SAND, kind: 'iron', sill: !!s });
  for (const [x, lo, hi] of [[5.45, 3.35, 4.5], [5.4, 1.65, 2.55]]) put({ x, w: 0.75, lo, hi, m: LIGHT, kind: 'blind', sill: false });
  const side: Win = { x: 1.25, w: 1.35, lo: 0.75, hi: 3.95, arch: true };
  ground(p, l, [...wins, side], 8.3);
  door(p, side.x, 1.35, 0.8, 3.27, -0.3);
  p.arc(SAND, side.x, 3.27, 0.68, 0.86, 0, 0.05, 0, Math.PI, 14); for (const s of [-1, 1]) p.box(SAND, side.x + s * 0.77 - 0.09, side.x + s * 0.77 + 0.09, 0.75, 3.27, 0, 0.05);
  p.box('#8f897d', 0.4, 2.1, FOOT, 0.78, -0.5, 0.12);
  red(p, 0, 3.5, 12.1); red(p, 0, 3.4, 8.62); teeth(p, 3.55, -1, 7.7, 12.4);
  // remains of a cross-shaped window and of yellow corner stones
  for (const [a, b, c, d] of [[5.4, 7.0, 8.45, 8.7], [5.4, 5.65, 7.95, 8.45], [6.75, 7.0, 7.7, 8.45], [7.0, 7.5, 7.7, 7.95], [4.95, 5.4, 7.95, 8.2]]) p.box(LIGHT, a, b, c, d, 0, 0.05);
  for (const [x, y0, y1] of [[2.55, 5.0, 8.0], [13.5, 4.8, 9.3]]) for (let y = y0, i = 0; y < y1; y += 0.42, i++) p.box(i % 3 ? '#b89f6b' : '#c4ae7c', x - (i % 2 ? 0.26 : 0.16), x + (i % 2 ? 0.16 : 0.26), y, y + 0.38, 0, 0.03);
  p.box(SAND, 13.4, 17.6, 4.72, 4.86, 0, 0.12);
  // small walled-up niche
  p.arc(HOLE, 8.8, 3.1, 0.005, 0.3, 0, 0.01, 0, Math.PI, 8); p.flat(HOLE, 8.5, 9.1, 2.3, 3.1, 0.01);
  rubble(p, 3.8, 9.2, 7.6, 9.2, wins, 7); rubble(p, 8.9, 13.2, 7.7, 9.1, wins, 14); rubble(p, 13.8, 20.2, 7.4, 9.2, wins, 12); rubble(p, 8.4, 13.2, 3.7, 5.3, wins, 12); rubble(p, 13.6, 14.6, 0.2, 7.5, wins, 14); rubble(p, 2.1, 4.2, 3.2, 5.1, wins, 9); rubble(p, 17.0, 20.2, 2.6, 5.2, wins, 6); rubble(p, 6.0, 13.0, 0.4, 1.6, wins, 5);
}
/** last stretch round the bend */
function west(p: Part, l: number): void {
  const wins: Win[] = [];
  for (const x of [1.25, 3.55]) {
    wins.push(stone(p, { x, w: 1.0, lo: 13.65, hi: 15.7, m: SAND }), stone(p, { x, w: 1.0, lo: 9.6, hi: 11.2, m: SAND }), stone(p, { x, w: 1.05, lo: 5.6, hi: 7.5, m: SAND }), stone(p, { x, w: 0.95, lo: 2.15, hi: 3.85, m: SAND, kind: 'iron' }), stone(p, { x, w: 1.0, lo: -1.0, hi: 0.95, m: SAND, kind: 'iron', sill: false }));
  }
  ground(p, l, wins, 12.6);
  p.arc('#b89f6b', 2.4, 6.9, 0.005, 0.2, 0, 0.012, 0, Math.PI, 8); p.flat('#b89f6b', 2.2, 2.6, 5.7, 6.9, 0.012);
  p.box('#77736b', 2.2, 2.5, 1.7, 1.95, 0, 0.02);
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  p.on(A, B, east);
  p.on(B, C, middle);
  p.on(C, D, west);
  // cornice and gutter all along
  p.run([A, B, C, D], [[0, 15.95], [0.06, 16.0], [0.1, 16.15], [0.24, 16.3], [0.32, 16.55], [0.5, 16.68], [0.62, 16.72], [0.62, 16.86], [0, 16.95]], '#cfc7b4');
  p.run([A, B, C, D], [[0.55, 16.78], [0.76, 16.8], [0.78, 16.92], [0.55, 16.92]], 'metal#6f7d79');
  // roofs: grey sheet with rows of skylights, terraces of the modern wings
  // the last corner of the eaves is brought level, the survey cuts it off
  const list = (FACES as V3[][]).map((f) => f.map((v): V3 => (Math.hypot(v[0] - D[0], v[1] - D[1]) < 0.1 ? [v[0], v[1], 17.7] : v)));
  const on = (x: number, z: number): number => roofAt(list, x, z);
  const main = RINGS['132'];
  const others = ['128', '129', '130'].map((k) => RINGS[k]);
  roof(p, list, 5.6, (_, k) => (k > 0.05 ? 'seam#a3b1ac' : undefined), 'slab#b1aca2', '#d3cfc5', [[...main]]);
  parapets(p, list, on, '#d5d1c7', { from: 20, w: 0.3, h: 0.25, least: 1.6 });
  for (const [a, b, at, d] of [[A, B, [1.6, 4.4, 20.4], 1.8], [B, C, [0.4, 4.6, 7.8, 10.3, 13.0, 16.2], 1.9]] as Array<[Pt2, Pt2, number[], number]>) for (const s of at) skylight(p, on, a, b, s, s + 0.95, d, d + 1.1);
  skylight(p, on, C, D, 0.6, 1.5, 1.7, 2.7); skylight(p, on, C, D, 3.2, 4.1, 1.7, 2.7);
  for (const [x, z] of [[458.9, -575.2], [458.4, -573.8], [454.2, -570.6], [456.6, -570.2], [456.2, -568.9]]) p.chimney(x, z, on(x, z) - 0.2, on(x, z) + 1.1, 0.7, 0.6, 0.5, '#c9c4b8');
  p.plant(489.3, -557.8, 21.88, 1.6, 7.6, -0.5, 1, 6, 1.4);
  p.volume([[491.4, -562.6], [494.6, -560.6], [492.8, -557.7], [489.6, -559.7]], 21.8, 23.9, 'seam#a3b1ac', '#cfcabf');
  // courts, neighbours and the tall wing behind
  const rows = { wall: '#d6d2c6', sash: '#e8e6df', bay: 2.9 };
  const level = (n: number, from = 1.2): Array<[number, number, number]> => Array.from({ length: n }, (_, i) => [from + i * 3.3, from + 1.75 + i * 3.3, 1.25]);
  hull(p, main, (q, l, i) => {
    // the court sides show windows, the party walls do not
    if ([8, 9].includes(i)) plainRows(q, l, { ...rows, rows: level(4, 6.4), top: 21.8 });
    // the long side of the court stands under the steep roof of the south wing
    else if (i === 7) { plainRows(q, l, { ...rows, rows: [[6.6, 8.35, 1.25]], top: 10 }); }
    else if (i === 1 || i === 0 || i === 2) q.wall('#cbc5b8', 0, l, FOOT, 17.5, [], 0, 0);
    else q.wall('#cfcabd', 0, l, 0, 21.8, [], 0, 0);
  }, [0, 1, 2, 3, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  others.forEach((ring, k) => hull(p, ring, (q, l) => {
    const top = [28.3, 25.8, 24.2][k];
    if (l > 4) plainRows(q, l, { ...rows, rows: level([8, 7, 5][k], k === 2 ? 6.6 : 1.4), top });
    else q.wall('#d6d2c6', 0, l, 0, top, [], 0, 0);
  }));
  return done('steyrerhof', p, data, 'context-132', 0.12);
};
