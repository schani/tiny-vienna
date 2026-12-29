import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type V3, type Win } from '../heroes/iconicKit';
import { leaf, palmette, rosette } from '../heroes/ringOrnament';
import { archivolt, corbels, joints, spot } from './arkaden/kit';
import { arabesque, number, stack, turn } from './einzelhaus/kit';
import { snug } from './einzelhaus/snug';
import { bevel, bracket, clearStamps, stamp, teeth } from './palais-ephrussi/kit';
import { courses, wedges, type Ring } from './teinfaltstrasse-8/stone';
import * as survey from './teinfaltstrasse-8/survey';

/**
 * Teinfaltstrasse 8 with Löwelstrasse 20: bossed stone palace on a whole block.
 * Plan, eaves and roof planes: Vienna's building model; the head has no roof there, it follows the laser scan.
 * Head: "Löwelstraße 20 Vienna" on Wikimedia Commons, measured with a camera fitted to the corners of the plan. Long fronts: the same picture,
 * "Wien 01 Teinfaltstraße a" and "Wien 01 Oppolzergasse a". The middle of the Rosengasse front and the west of Teinfaltstrasse follow the opposite front.
 */
const ROUGH = '#bdb198';
const STONE = '#c6bba2';
const PALE = '#d2c9b2';
const WHITE = '#ddd6c4';
const JOINT = '#968b75';
const WOOD = '#3c2822';
const GLASS = '#34424c';
/** sill of the ground floor, belts, sills of the upper storeys, eaves of the block and of its head */
const [BAND, PARA, S1, BELT1, S2, BELT2, S3, TOP, HEAD] = [2.45, 8.55, 9.45, 14.95, 15.2, 20.25, 20.62, 26.3, 28.95];
/** a storey's arches: capital, springing and height over the sill */
const [CAPITAL, SPRING] = [2.12, 2.42];

type Low = 'wide' | 'arch' | 'hood' | 'tall' | 'gate' | 'pier' | 'none';
interface Axis { x: number; twin?: boolean; low: Low; top?: 'pair' | 'triple' | 'one' | 'none'; round?: boolean; half?: number }
const three = (x: number, low: Low, step = 1.95): Axis[] => [-1, 0, 1].map((k) => ({ x: x + k * step, low, half: step / 2 }));

/** wooden casement in a round-headed or straight light */
const light = (p: Part, w: Win, z = -0.26, cols = 1): void => stamp(p, `l${w.w}${(w.hi - w.lo).toFixed(2)}${w.arch ? 1 : 0}${cols}`, w.x, w.lo, z, (q) => {
  const h = w.hi - w.lo;
  q.pane({ x: 0, w: w.w, lo: 0, hi: h, arch: w.arch }, 0, WOOD, cols, 1, 0.07, GLASS);
  const t = w.arch ? h - w.w / 2 - 0.02 : h * 0.68;
  q.box(WOOD, -w.w / 2, w.w / 2, t - 0.05, t + 0.05, 0, 0.06);
});

/** leaf capital on a square pier or a small column */
function cap(q: Part, x: number, y0: number, y1: number, w: number, z: number): void {
  q.box(WHITE, x - w / 2 - 0.05, x + w / 2 + 0.05, y1 - 0.07, y1, z - 0.02, z + 0.12);
  q.box(WHITE, x - w / 2 - 0.02, x + w / 2 + 0.02, y0, y0 + 0.05, z - 0.02, z + 0.07);
  q.box(WHITE, x - w / 2, x + w / 2, y0, y1 - 0.06, z - 0.02, z + 0.04);
  q.detail(0.05, () => { for (const u of [-0.3, 0.3]) leaf(q, WHITE, [x + u * w, y0 + 0.05], [x + u * w * 1.5, y1 - 0.09], 0.5, z + 0.03, 0.06, 0, true); leaf(q, WHITE, [x, y0 + 0.05], [x, y1 - 0.08], 0.45, z + 0.04, 0.06, 0, true); });
}

/** double window: two round lights on a column under one arch, carved field between them; 0 is the sill */
const twin = (p: Part, x: number, y: number, kind: number): void => stamp(p, `twin${kind}`, x, y, 0, (q) => {
  const lights: Win[] = [-0.5, 0.5].map((u) => ({ x: u, w: 0.74, lo: 0, hi: SPRING + 0.49, arch: true }));
  q.wall(WHITE, -1.02, 1.02, 0, SPRING + 1.05, lights, -0.13, 0.16);
  lights.forEach((l) => { light(q, l, -0.27); q.arc(WHITE, l.x, SPRING + 0.12, 0.37, 0.44, -0.13, -0.09, 0, Math.PI, 12); });
  for (const s of [-1, 1]) {
    q.box(WHITE, Math.min(s * 0.93, s * 1.28), Math.max(s * 0.93, s * 1.28), 0, CAPITAL, -0.13, 0.05);
    q.box(WHITE, Math.min(s * 0.9, s * 1.31), Math.max(s * 0.9, s * 1.31), 0, 0.2, -0.13, 0.08);
    cap(q, s * 1.105, CAPITAL, SPRING, 0.36, 0.03);
  }
  // column in the middle
  q.lathe(WHITE, [[0.15, 0], [0.15, 0.1], [0.12, 0.16], [0.135, 0.22], [0.1, 0.28], [0.09, CAPITAL - 0.02], [0.12, CAPITAL + 0.02], [0.1, CAPITAL + 0.05], [0.17, SPRING - 0.08]], 0, -0.02, 10);
  q.box(WHITE, -0.19, 0.19, SPRING - 0.09, SPRING, -0.18, 0.15, true);
  archivolt(q, WHITE, 0, SPRING, [[0.93, 1.05, 0.03], [1.05, 1.2, 0.07], [1.2, 1.28, 0.1]], -0.02, 0, Math.PI, 20);
  q.detail(0.06, () => {
    if (kind === 1) { q.arc(WHITE, 0, SPRING + 0.62, 0.13, 0.19, -0.13, -0.07, 0, Math.PI * 2, 16); rosette(q, WHITE, 0, SPRING + 0.62, -0.12, 0.12); }
    else palmette(q, WHITE, 0, SPRING + 0.4, -0.12, 0.44, 0.44, 0.07, 7);
    for (const s of [-1, 1]) { leaf(q, WHITE, [s * 0.16, SPRING + 0.5], [s * 0.55, SPRING + 0.66], 0.4, -0.12, 0.06, s * 0.12); leaf(q, WHITE, [s * 0.05, SPRING + 0.42], [s * 0.03, SPRING + 0.14], 0.4, -0.12, 0.05, 0, true); }
  });
});

/** single round window between white piers */
const single = (p: Part, x: number, y: number): void => stamp(p, 'single', x, y, 0, (q) => {
  const l: Win = { x: 0, w: 0.92, lo: 0, hi: SPRING + 0.46, arch: true };
  light(q, l, -0.24);
  for (const s of [-1, 1]) {
    q.box(WHITE, Math.min(s * 0.46, s * 0.72), Math.max(s * 0.46, s * 0.72), 0, CAPITAL, -0.26, 0.05);
    q.box(WHITE, Math.min(s * 0.45, s * 0.75), Math.max(s * 0.45, s * 0.75), 0, 0.18, -0.2, 0.08);
    cap(q, s * 0.59, CAPITAL, SPRING, 0.27, 0.03);
  }
  archivolt(q, WHITE, 0, SPRING, [[0.46, 0.56, 0.02], [0.56, 0.66, 0.06], [0.66, 0.72, 0.09]], -0.02, 0, Math.PI, 16);
  q.arc(WHITE, 0, SPRING, 0.46, 0.5, -0.26, 0, 0, Math.PI, 14);
});

/** windows under the cornice: 2 or 3 lights with small columns in one frame */
const attic = (p: Part, x: number, n: number, round: boolean): void => stamp(p, `attic${n}${round}`, x, S3, 0, (q) => {
  const [w, step, h] = [0.72, 0.98, round ? 1.86 : 1.72];
  const half = ((n - 1) * step) / 2 + w / 2;
  const list: Win[] = Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * step, w, lo: 0, hi: h, arch: round }));
  q.wall(PALE, -half - 0.02, half + 0.02, 0, h + 0.12, list, -0.08, 0.16);
  list.forEach((l) => { light(q, l, -0.22); if (round) q.arc(WHITE, l.x, h - w / 2, w / 2, w / 2 + 0.07, -0.08, -0.04, 0, Math.PI, 10); });
  for (let i = 0; i + 1 < n; i++) { const c = (i + 0.5 - (n - 1) / 2) * step; q.lathe(WHITE, [[0.12, 0], [0.12, 0.08], [0.08, 0.14], [0.075, h - w / 2 - 0.2], [0.13, h - w / 2 - 0.05]], c, 0, 8); q.box(WHITE, c - 0.14, c + 0.14, h - w / 2 - 0.05, h - w / 2 + 0.02, -0.1, 0.12); }
  for (const s of [-1, 1]) { q.box(PALE, Math.min(s * half, s * (half + 0.24)), Math.max(s * half, s * (half + 0.24)), 0, h + 0.36, -0.08, 0.05); q.box(PALE, Math.min(s * (half + 0.17), s * (half + 0.24)), Math.max(s * (half + 0.17), s * (half + 0.24)), 0, h + 0.36, 0.05, 0.09); }
  q.box(PALE, -half, half, h + 0.12, h + 0.36, -0.08, 0.05);
  q.box(PALE, -half - 0.24, half + 0.24, h + 0.29, h + 0.36, 0.05, 0.09);
});
const atticWidth = (n: number): number => (n - 1) * 0.98 + 0.72 + 0.48;

/** opening of a ground-floor window and what is taken out of the courses round it */
const LOW: Record<Low, { w: number; lo: number; hi: number; arch: boolean; edge: number; ring: number; up: number }> = {
  wide: { w: 2.1, lo: 3.72, hi: 6.35, arch: true, edge: 0.17, ring: 2.0, up: 0.1 },
  arch: { w: 0.98, lo: 3.72, hi: 6.35, arch: true, edge: 0.14, ring: 1.24, up: 0.16 },
  tall: { w: 1.67, lo: 4.7, hi: 7.4, arch: true, edge: 0, ring: 1.42, up: 0.06 },
  hood: { w: 1.12, lo: 3.72, hi: 6.3, arch: false, edge: 0.24, ring: 0, up: 0 },
  gate: { w: 2.18, lo: 0.2, hi: 6.8, arch: true, edge: 0.36, ring: 2.12, up: 0.12 },
  pier: { w: 1.9, lo: 0.2, hi: 7.0, arch: false, edge: 0.3, ring: 0, up: 0 },
  none: { w: 0, lo: 0, hi: 0, arch: false, edge: 0, ring: 0, up: 0 },
};

/** frame, sill, field below the sill and wedge over the cellar light */
const lowFrame = (p: Part, x: number, kind: Low): void => stamp(p, `low${kind}`, x, 0, 0, (q) => {
  const o = LOW[kind];
  const r = o.w / 2;
  if (kind === 'gate' || kind === 'pier' || kind === 'none') return;
  light(q, { x: 0, w: o.w, lo: o.lo, hi: o.hi, arch: o.arch }, -0.32, kind === 'arch' ? 1 : kind === 'hood' ? 2 : 3);
  if (o.edge) {
    if (o.arch) archivolt(q, STONE, 0, o.hi - r, [[r, r + o.edge * 0.7, 0.07], [r + o.edge * 0.7, r + o.edge, 0.1]], 0, 0, Math.PI, 18);
    const top = o.arch ? o.hi - r : o.hi + o.edge;
    for (const s of [-1, 1]) q.box(STONE, Math.min(s * r, s * (r + o.edge)), Math.max(s * r, s * (r + o.edge)), o.lo, top, 0, 0.08);
    if (!o.arch) {
      q.box(STONE, -r, r, o.hi, o.hi + o.edge, 0, 0.08);
      for (const s of [-1, 1]) q.box(STONE, Math.min(s * (r + 0.16), s * (r + 0.24)), Math.max(s * (r + 0.16), s * (r + 0.24)), o.lo, top, 0.08, 0.12);
      q.box(STONE, -r - 0.24, r + 0.24, top, top + 0.42, 0, 0.06);
      q.run([[-r - 0.36, 0], [r + 0.36, 0]], [[0.05, top + 0.38], [0.14, top + 0.42], [0.18, top + 0.5], [0.34, top + 0.56], [0.34, top + 0.66], [0.4, top + 0.74], [0, top + 0.8]], STONE);
    }
  }
  const h = r + Math.max(0.14, o.edge);
  // sill, field with carving or plain, small brackets beside it
  q.box(STONE, -h, h, o.lo - 1.05, o.lo - 0.1, 0, 0.07);
  q.run([[-h - 0.06, 0], [h + 0.06, 0]], [[0, o.lo - 0.2], [0.1, o.lo - 0.17], [0.2, o.lo - 0.08], [0.2, o.lo - 0.01], [0, o.lo + 0.02]], STONE);
  if (kind !== 'tall') {
    q.box(JOINT, -r * 0.86, r * 0.86, o.lo - 0.88, o.lo - 0.32, 0.07, 0.072);
    if (kind === 'arch') arabesque(q, STONE, 0, o.lo - 0.6, 0.07, r * 1.6, 0.46, 0.05);
    for (const s of [-1, 1]) if (kind === 'wide' || kind === 'hood') bracket(q, STONE, s * (h - 0.1), o.lo - 0.95, o.lo - 0.2, 0.05, 0.16, 0.2);
  }
  // wedge that carries the field
  if (kind === 'arch' || kind === 'tall') for (const [a, b, d] of [[-1, -0.36, 0.1], [-0.36, 0.36, 0.17], [0.36, 1, 0.1]]) { const f = (t: number, k: number): number => t * h * k; bevel(q, d > 0.12 ? STONE : ROUGH, [[f(a, 0.8), 2.05], [f(b, 0.8), 2.05], [f(b, 1.02), o.lo - 1.06], [f(a, 1.02), o.lo - 1.06]], 0, d, 0.03); }
});

/** one stretch of front with its axes */
function front(p: Part, len: number, axes: Axis[], head = false): void {
  const lows = axes.filter((a) => a.low !== 'none');
  const open = lows.filter((a) => a.low === 'gate' || a.low === 'pier');
  const shut = lows.filter((a) => a.low !== 'gate' && a.low !== 'pier');
  const cellar: Win[] = shut.map((a) => ({ x: a.x, w: a.low === 'wide' ? 2.0 : a.low === 'tall' ? 1.2 : 0.86, lo: 0.98, hi: 2.02 }));
  const doors: Win[] = open.map((a) => ({ x: a.x, w: LOW[a.low].w, lo: 0.2, hi: LOW[a.low].hi, arch: LOW[a.low].arch }));
  const ground: Win[] = lows.map((a) => { const o = LOW[a.low]; return { x: a.x, w: o.w, lo: o.lo, hi: o.hi, arch: o.arch }; });
  // foot: dressed base, two rough courses, band
  p.wall(ROUGH, 0, len, 0.2, BAND, [...cellar, ...doors].map((w) => ({ ...w, arch: false })), 0, 0.3);
  p.wall(ROUGH, 0, len, BAND, PARA, ground, 0, 0.36);
  const free = (extra: number): Win[] => doors.map((d, i) => ({ ...d, arch: false, w: d.w + 2 * (LOW[open[i].low].edge + extra) }));
  let at = 0;
  for (const d of [...free(0).sort((a, b) => a.x - b.x), null]) {
    const e = d ? d.x - d.w / 2 : len;
    if (e > at + 0.05) {
      p.run([[at, 0], [e, 0]], [[0.16, 0.1], [0.16, 0.82], [0.1, 0.9], [0.1, 0.96], [0, 0.98]], STONE);
      if (!head) p.run([[at, 0], [e, 0]], [[0, BAND - 0.06], [0.12, BAND - 0.02], [0.14, BAND + 0.12], [0.06, BAND + 0.18], [0, BAND + 0.2]], STONE);
    }
    at = d ? d.x + d.w / 2 : len;
  }
  courses(p, ROUGH, 0, len, 0.99, BAND - 0.06, 0.48, 0.07, 0.06, [...cellar.map((w, i) => ({ ...w, w: shut[i].low === 'arch' || shut[i].low === 'tall' ? LOW[shut[i].low].w + 0.34 : w.w + 0.04 })), ...free(0.02)], [], 1.3);
  // courses of the ground floor round windows, fields and rings
  const wins: Win[] = lows.map((a) => {
    const o = LOW[a.low];
    if (a.low === 'gate' || a.low === 'pier') return { x: a.x, w: o.w + 2 * o.edge + 0.04, lo: 0, hi: o.arch ? o.hi - o.w / 2 : 8.1 };
    const w = o.w + 2 * Math.max(o.arch ? o.edge : 0.38, 0.14) + 0.04;
    return { x: a.x, w, lo: o.lo - 1.05, hi: o.arch ? o.hi - o.w / 2 : 7.4 };
  });
  // beside the glass the stones run up to the frame
  const rings: Ring[] = lows.filter((a) => LOW[a.low].arch).map((a) => { const o = LOW[a.low]; return { x: a.x, y: o.hi - o.w / 2 + o.up, r: o.ring }; });
  courses(p, ROUGH, 0, len, BAND + (head ? 0.02 : 0.2), 8.08, 0.46, 0.08, 0.075, wins, rings, 1.35);
  for (const a of lows) { const o = LOW[a.low]; if (o.arch) wedges(p, ROUGH, a.x, o.hi - o.w / 2, o.w / 2 + o.edge, o.ring, o.up, a.low === 'arch' ? 9 : 17, 0.1, 0.07, a.half); lowFrame(p, a.x, a.low); }
  cellar.forEach((w) => { p.pane(w, -0.26, '#2c2a28', 2, 0, 0.05, '#2a3136'); p.detail(0.03, () => { for (let u = -w.w / 2 + 0.1; u < w.w / 2; u += 0.13) p.box('metal#2b2b2b', w.x + u - 0.01, w.x + u + 0.01, w.lo, w.hi, -0.14, -0.12); }); });
  // two storeys of round windows
  for (const [k, sill, y1, h, d, t] of [[1, S1, BELT1, 0.385, 0.065, 0.045], [0, S2, BELT2, 0.325, 0.045, 0]]) {
    const holes: Win[] = axes.map((a) => ({ x: a.x, w: a.twin ? 2.56 : 1.44, lo: sill, hi: sill + SPRING + (a.twin ? 1.28 : 0.72), arch: true }));
    p.wall(STONE, 0, len, k ? PARA : BELT1, y1, holes, 0, 0.3);
    const m = k ? STONE : PALE;
    const flat: Win[] = holes.map((w) => ({ x: w.x, w: w.w + 0.02, lo: sill - 0.1, hi: sill + SPRING }));
    const round: Ring[] = axes.map((a) => ({ x: a.x, y: sill + SPRING + (a.twin ? 0.26 : 0.18), r: a.twin ? 1.93 : 1.3 }));
    const cut = sill + CAPITAL;
    courses(p, m, 0, len, sill, cut, h, d, t, flat, [], 1.3, 0.46);
    courses(p, m, 0, len, sill + SPRING, y1 - 0.03, h, d, t, [], round, 1.3, 0.46);
    // moulding that carries the capitals on from window to window
    let from = 0;
    for (const w of [...flat, null]) {
      const e = w ? w.x - w.w / 2 : len;
      if (e - from > 0.12) p.run([[from, 0], [e, 0]], [[0, cut + 0.02], [0.06, cut + 0.04], [0.06, cut + 0.14], [0.1, cut + 0.17], [0.1, cut + 0.25], [0, cut + 0.28]], m);
      from = w ? w.x + w.w / 2 : len;
    }
    axes.forEach((a) => {
      if (a.twin) { twin(p, a.x, sill, k); wedges(p, m, a.x, sill + SPRING, 1.29, 1.93, 0.26, 17, d + 0.02, t, a.half); } else { single(p, a.x, sill); wedges(p, m, a.x, sill + SPRING, 0.73, 1.3, 0.18, 11, d + 0.02, t, a.half); }
    });
  }
  // smooth storey under the cornice
  const tops = axes.filter((a) => a.top && a.top !== 'none');
  const n = (a: Axis): number => (a.top === 'triple' ? 3 : a.top === 'pair' ? 2 : 1);
  const frames: Win[] = tops.map((a) => ({ x: a.x, w: atticWidth(n(a)) + 0.04, lo: S3, hi: S3 + (a.round ? 2.22 : 2.08) }));
  if (head) return;
  p.wall(PALE, 0, len, BELT2, TOP - 1.9, frames.map((w) => ({ ...w, w: w.w - 0.4, hi: w.hi - 0.24 })), 0, 0.2);
  joints(p, JOINT, 0, len, S3, TOP - 2.0, 0.325, frames, 1.25);
  tops.forEach((a) => attic(p, a.x, n(a), !!a.round));
}

/** field with roses between the belt and the sills of the first floor */
function parapet(p: Part, len: number, axes: Axis[]): void {
  p.box(PALE, 0, len, PARA, S1 - 0.12, 0, 0.06);
  p.run([[0, 0], [len, 0]], [[0.05, S1 - 0.16], [0.13, S1 - 0.12], [0.18, S1 - 0.05], [0.18, S1], [0, S1 + 0.02]], PALE);
  for (const a of axes) {
    const h = a.twin ? 1.32 : 0.76;
    for (const s of [-1, 1]) p.box(PALE, a.x + s * (h - 0.16) - 0.16, a.x + s * (h - 0.16) + 0.16, PARA, S1 - 0.12, 0.06, 0.12);
    p.detail(0.06, () => { p.arc(PALE, a.x, (PARA + S1) / 2 - 0.04, 0.19, 0.25, 0.06, 0.11, 0, Math.PI * 2, 18); rosette(p, WHITE, a.x, (PARA + S1) / 2 - 0.04, 0.07, 0.15); });
  }
}

/** stone balcony on pairs of brackets: piers with shields, balusters between */
function balcony(p: Part, x0: number, x1: number, d: number, feet: number[], posts: number[], open: [boolean, boolean] = [true, true]): void {
  const y = 8.5;
  p.box(WHITE, x0, x1, y - 0.24, y, 0, d, true);
  const line: Pt2[] = [[x0, 0], [x0, d], [x1, d], [x1, 0]];
  p.run(line, [[0, y - 0.26], [0.05, y - 0.22], [0.08, y - 0.1], [0.14, y - 0.04], [0.14, y + 0.03], [0, y + 0.05]], WHITE);
  p.run([[x0 + 0.05, 0], [x1 - 0.05, 0]], [[0, y - 0.62], [0.08, y - 0.58], [0.12, y - 0.4], [0.2, y - 0.3], [0.2, y - 0.24], [0, y - 0.24]], STONE);
  for (const x of feet) stamp(p, `foot${d}`, x, 0, 0, (q) => {
    bracket(q, STONE, 0, y - 1.3, y - 0.24, 0, d * 0.84, 0.4);
    q.box(STONE, -0.24, 0.24, y - 0.32, y - 0.24, 0, d * 0.92);
    q.box(STONE, -0.2, 0.2, y - 1.45, y - 1.3, 0, 0.14);
    q.detail(0.05, () => { for (const s of [-1, 1]) rosette(q, STONE, s * 0.02, y - 1.38, 0.14, 0.07); for (const u of [-0.12, 0, 0.12]) q.box(JOINT, u - 0.012, u + 0.012, y - 1.05, y - 0.55, d * 0.36, d * 0.42); });
  });
  const [a, b] = [y + 0.04, 9.52];
  const rail = (q: Part, u0: number, u1: number, z: number): void => {
    q.box(WHITE, u0, u1, a, a + 0.14, z - 0.13, z + 0.13, true);
    q.box(WHITE, u0, u1, b - 0.15, b, z - 0.15, z + 0.15, true);
    const n = Math.max(1, Math.round((u1 - u0) / 0.27));
    for (let i = 0; i < n; i++) q.baluster(WHITE, u0 + ((i + 0.5) * (u1 - u0)) / n, z, a + 0.14, b - 0.15, 0.085);
  };
  const post = (x: number, w: number): void => {
    p.box(WHITE, x - w / 2, x + w / 2, a, b + 0.03, d - 0.34, d + 0.02, true);
    if (w > 0.4) stamp(p, 'crest', x, (a + b) / 2, d + 0.02, (q) => { q.detail(0.06, () => { q.curve(() => q.ball(WHITE, [0, 0, 0], [0.19, 0.24, 0.07], 8)); q.arc(WHITE, 0, 0, 0.23, 0.28, 0, 0.05, 0, Math.PI * 2, 12); palmette(q, WHITE, 0, 0.2, 0.01, 0.34, 0.2, 0.05, 5); for (const v of [-1, 1]) leaf(q, WHITE, [v * 0.05, -0.22], [v * 0.24, -0.34], 0.45, 0.01, 0.05, 0, true); }); for (const s of [-1, 1]) q.box(WHITE, s * 0.36 - 0.06, s * 0.36 + 0.06, -0.46, 0.46, 0, 0.05); });
  };
  const sorted = [...posts].sort((u, v) => u - v);
  const width = (x: number): number => (feet.some((f) => Math.abs(f - x) < 0.6) ? 0.86 : 0.3);
  sorted.forEach((x, i) => { post(x, width(x)); if (i + 1 < sorted.length) rail(p, x + width(x) / 2, sorted[i + 1] - width(sorted[i + 1]) / 2, d - 0.16); });
  // ends back to the wall
  ([[x0 + 0.16, open[0]], [x1 - 0.16, open[1]]] as Array<[number, boolean]>).forEach(([x, yes]) => { if (yes) p.on([x, 0.05], [x, d - 0.34], (q, l) => { const r = new Part(); rail(r, 0, l, 0); q.add(r, 0, 0, 0); }); });
}

/** doors of the head and of the great portal */
function leaves(p: Part, x: number, w: number, hi: number, arch: boolean, z = -0.62): void {
  const r = w / 2;
  const spring = arch ? hi - r : hi;
  p.quad(STONE, [x - r, 0.2, 0], [x - r, 0.2, z], [x - r, spring, z], [x - r, spring, 0], 0.85);
  p.quad(STONE, [x + r, 0.2, z], [x + r, 0.2, 0], [x + r, spring, 0], [x + r, spring, z], 0.85);
  if (arch) p.arc(STONE, x, spring, r, r + 0.05, z, 0, 0, Math.PI, 18); else p.quad(STONE, [x - r, hi, z], [x + r, hi, z], [x + r, hi, 0], [x - r, hi, 0], 0.7);
  p.flat(WOOD, x - r, x + r, 0.2, hi, z);
  const t = arch ? spring - 0.45 : hi - 1.5;
  if (arch) p.pane({ x, w: w - 0.2, lo: t + 0.14, hi: hi - 0.1, arch: true }, z + 0.02, WOOD, 3, 1, 0.07, '#28323a'); else p.pane({ x, w: w - 0.2, lo: t + 0.14, hi: hi - 0.1 }, z + 0.02, WOOD, 3, 1, 0.07, '#28323a');
  p.box('#4a3028', x - r, x + r, t - 0.08, t + 0.12, z, z + 0.12);
  for (const s of [-1, 1]) for (const [a, b] of [[0.4, 1.15], [1.3, 2.6], [2.75, t - 0.25]]) if (b - a > 0.3) { const c = x + (s * r) / 2; const h = r / 2 - 0.1; bevel(p, '#4a3028', [[c - h, a], [c + h, a], [c + h, b], [c - h, b]], z, 0.05, 0.05); bevel(p, WOOD, [[c - h + 0.1, a + 0.1], [c + h - 0.1, a + 0.1], [c + h - 0.1, b - 0.1], [c - h + 0.1, b - 0.1]], z + 0.05, 0.03, 0.05); }
  p.box('#4a3028', x - 0.05, x + 0.05, 0.24, t - 0.08, z, z + 0.1);
  p.detail(0.04, () => p.ball('metal#a98a4c', [x + 0.14, 1.3, z + 0.1], 0.045, 8));
  p.box(STONE, x - r, x + r, 0.08, 0.28, z, 0.24);
}

/** storey of the head above the block: five round windows on columns, side walls, cornice, low wall on top */
function crownOfHead(p: Part, a: Pt2, b: Pt2): void {
  const back = 6.4;
  p.on(a, b, (q, l) => {
    const xs = [-2, -1, 0, 1, 2].map((k) => l / 2 + k * 2.48);
    const [spring, r] = [S3 + 2.5, 0.65];
    const holes: Win[] = xs.map((x) => ({ x, w: 2.1, lo: S3, hi: spring + 1.05, arch: true }));
    q.wall(PALE, 0, l, BELT2, HEAD - 1.95, holes, 0, 0.12);
    const half = 1.24;
    courses(q, PALE, 0, l, S3, spring - 0.02, 0.32, 0.03, 0, [{ x: l / 2, w: 5 * 2.48 + 0.42, lo: S3 - 0.2, hi: spring }], [], 1.25);
    courses(q, PALE, 0, l, spring, HEAD - 2.02, 0.32, 0.03, 0, [], xs.map((x) => ({ x, y: spring + 0.3, r: 1.9 })), 1.25);
    xs.forEach((x, i) => {
      wedges(q, PALE, x, spring, 1.2, 1.9, 0.3, 17, 0.05, 0, i === 0 || i === 4 ? 99 : half);
      stamp(q, 'arcade', x, 0, 0, (o) => {
        const w: Win = { x: 0, w: 2 * r, lo: S3, hi: spring + r + 0.05, arch: true };
        o.wall(WHITE, -1.06, 1.06, S3, spring + 1.06, [w], -0.12, 0.2);
        light(o, w, -0.3, 2);
        archivolt(o, WHITE, 0, spring, [[0.98, 1.08, 0.04], [1.08, 1.22, 0.08]], -0.01, 0, Math.PI, 20);
        archivolt(o, WHITE, 0, spring + 0.05, [[r, r + 0.08, 0.03]], -0.12, 0, Math.PI, 16);
      });
      if (i < 4) stamp(q, 'shaft', x + half, 0, 0, (o) => {
        o.box(WHITE, -0.26, 0.26, S3, S3 + 0.12, -0.1, 0.2);
        o.lathe(WHITE, [[0.22, S3 + 0.12], [0.22, S3 + 0.18], [0.17, S3 + 0.24], [0.16, spring - 0.34], [0.19, spring - 0.31], [0.17, spring - 0.28], [0.25, spring - 0.08]], 0, 0.02, 12);
        o.box(WHITE, -0.27, 0.27, spring - 0.09, spring, -0.12, 0.27, true);
        o.detail(0.05, () => { for (const s of [-1, 1]) { o.arc(WHITE, s * 0.2, spring - 0.15, 0, 0.075, 0.02, 0.24, 0, Math.PI * 2, 10); leaf(o, WHITE, [s * 0.08, spring - 0.32], [s * 0.15, spring - 0.14], 0.5, 0.16, 0.07, 0, true); } });
      });
    });
    for (const s of [-1, 1]) { const c = l / 2 + s * (2.5 * 2.48 - 0.03); q.box(WHITE, c - 0.2, c + 0.2, S3, spring - 0.26, 0, 0.09); q.box(WHITE, c - 0.23, c + 0.23, S3, S3 + 0.2, 0, 0.12); cap(q, c, spring - 0.26, spring, 0.38, 0.07); }
  });
  // returns over the roof of the block
  const [bl, br] = [spot(a, b, 0, -back), spot(a, b, Math.hypot(b[0] - a[0], b[1] - a[1]), -back)];
  for (const [u, v] of [[bl, a], [b, br]] as Array<[Pt2, Pt2]>) p.on(u, v, (q, l) => { q.flat(PALE, 0, l, BELT2, HEAD - 1.9, 0); courses(q, PALE, 0, l, S3, HEAD - 2.02, 0.32, 0.03, 0, [], [], 1.25); });
  p.on(br, bl, (q, l) => q.flat(PALE, 0, l, TOP, HEAD, 0));
  cornice(p, [bl, a, b, br], HEAD);
  const inner = (d: number): Pt2[] => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]); return [spot(a, b, d, -back), spot(a, b, d, -d), spot(a, b, len - d, -d), spot(a, b, len - d, -back)]; };
  const wall = inner(0.25);
  p.run(wall, [[0, HEAD - 0.1], [0, HEAD + 0.72], [0.05, HEAD + 0.74], [0.05, HEAD + 0.84], [-0.4, HEAD + 0.86], [-0.4, HEAD]], WHITE);
  const o = inner(0.3);
  p.quad('seam#7f8b90', [o[1][0], HEAD + 0.05, o[1][1]], [o[2][0], HEAD + 0.05, o[2][1]], [o[3][0], HEAD + 0.05, o[3][1]], [o[0][0], HEAD + 0.05, o[0][1]]);
}

/** main cornice along a line in plan: two rows of teeth, brackets, slab */
function cornice(p: Part, line: Pt2[], y: number): void {
  p.run(line, [[0, y - 2.0], [0.06, y - 1.97], [0.06, y - 1.82], [0.1, y - 1.8], [0.1, y - 1.5], [0.24, y - 1.5], [0.26, y - 1.42], [0.16, y - 1.4], [0.16, y - 1.18], [0.32, y - 1.18], [0.34, y - 1.12], [0.12, y - 1.1], [0.12, y - 0.62], [0.98, y - 0.62], [0.98, y - 0.38], [1.04, y - 0.34], [1.1, y - 0.2], [1.2, y - 0.08], [1.2, y], [0, y + 0.06]], [PALE, PALE, PALE, STONE, STONE, PALE, PALE, STONE, STONE, PALE, PALE, STONE, STONE, PALE, PALE, PALE, PALE, PALE, PALE]);
  teeth(p, PALE, line, y - 1.78, y - 1.5, 0.08, 0.22, 0.32);
  teeth(p, PALE, line, y - 1.4, y - 1.18, 0.14, 0.3, 0.25);
  for (let i = 0; i + 1 < line.length; i++) p.on(line[i], line[i + 1], (q, l) => { if (l > 0.7) { const o = new Part(); corbels(o, PALE, -0.08, l + 0.08, y - 1.08, y - 0.62, 0.72, 0.84, 0.26); q.add(o, 0, 0, 0.12); } });
}

const W = survey.WALLS;
const P = (i: number): Pt2 => [W[i][0], W[i][1]];
const Q = (i: number): Pt2 => [W[i][2], W[i][3]];

/** axes of every wall of the plan, left to right */
const AXES: Record<number, Axis[]> = {
  0: [{ x: 4.65, twin: true, low: 'wide', top: 'pair' }],
  2: [{ x: 1.9, low: 'arch', half: 0.9, top: 'one' }, ...three(5.6, 'arch', 1.85).map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' })), { x: 9.55, low: 'arch', top: 'one' }, ...three(13.7, 'arch', 1.85).map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' })), { x: 18, low: 'arch', top: 'one' }],
  4: [2.15, 5.32, 8.5, 11.68].map((x): Axis => ({ x, low: 'hood', top: 'one' })),
  7: [{ x: 2.5, twin: true, low: 'arch', top: 'pair' }, ...three(9.1, 'arch').map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' })), { x: 15.2, twin: true, low: 'arch', top: 'pair' }, ...three(22.75, 'arch').map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' }))],
  9: [{ x: 3.6, twin: true, low: 'wide', top: 'pair' }],
  16: [{ x: 3.75, twin: true, low: 'wide', top: 'pair' }],
  18: [{ x: 2.4, twin: true, low: 'arch', top: 'pair' }, ...three(7.1, 'arch').map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' }))],
  21: [{ x: 3.2, twin: true, low: 'arch', top: 'pair' }, ...three(8.75, 'arch').map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' })), { x: 14.3, twin: true, low: 'arch', top: 'pair' }],
  22: [...three(4.2, 'arch').map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' })), { x: 10.2, twin: true, low: 'arch', top: 'pair' }, ...three(16, 'arch').map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none' })), { x: 21.9, twin: true, low: 'arch', top: 'pair' }],
  24: [1.75, 4.58, 7.33, 10.08, 12.9].map((x, i): Axis => ({ x, low: i === 0 || i === 4 ? 'arch' : 'pier', top: 'pair', round: true })),
  26: [2.3, 6.85, 11.35, 15.9, 21].map((x): Axis => ({ x, twin: true, low: 'hood', top: 'pair', round: true })),
  27: [{ x: 3.44, twin: true, low: 'wide', top: 'triple', round: true }],
  28: [{ x: 3.6, twin: true, low: 'hood', top: 'pair', round: true }, ...three(10.7, 'arch', 2.15).map((a, i): Axis => ({ ...a, top: i === 1 ? 'triple' : 'none', round: true }))],
  30: [2.6, 7, 11.4, 15.8].map((x): Axis => ({ x, twin: true, low: 'hood', top: 'pair', round: true })),
};

/** ramped planes of the head and its surroundings, which the building model leaves out: [x, z, height] */
const RIDGE: V3[] = [[-603.6, -582.6, 32.2], [-599.4, -575.4, 32.2], [-587.35, -582, 31.9]];
const ROOF: V3[][] = [
  [[-612.9, -580.2, 26.4], [-604.9, -566.1, 26.4], RIDGE[1], RIDGE[0]],
  [[-604.9, -566.1, 26.3], [-601.94, -563.49, 26.3], RIDGE[1]],
  [[-601.94, -563.49, 26.3], [-595.8, -567.7, 26.3], RIDGE[1]],
  [[-595.8, -567.7, 26.3], [-587.31, -573.39, 26.3], RIDGE[2], RIDGE[1]],
  [[-613.41, -583.27, 26.3], [-612.9, -580.2, 26.3], RIDGE[0]],
  [RIDGE[0], RIDGE[1], [-595.79, -578.55, 30.2], [-599.92, -585.48, 30.4]],
  [RIDGE[1], RIDGE[2], [-587.57, -583.46, 31.2], [-595.79, -578.55, 30.2]],
];

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const group = new THREE.Group();
  group.name = 'teinfaltstrasse-8';
  const p = new Part();
  // head towards the Burgtheater: two walls of the plan in one line
  const [HA, HB] = [P(12), Q(13)];
  for (let i = 0; i <= 30; i++) {
    if (i === 12 || i === 13) continue;
    const axes = AXES[i] ?? [];
    p.on(P(i), Q(i), (q, l) => {
      front(q, l, axes);
      if ([9, 27, 24, 0, 16].includes(i)) q.box(STONE, 0, l, PARA, S1 - 0.02, 0, 0.04); else parapet(q, l, axes);
    });
  }
  p.on(HA, HB, (q, l) => {
    const xs = [3.53, l / 2, l - 3.53];
    front(q, l, xs.map((x, i): Axis => ({ x, twin: true, low: i === 1 ? 'gate' : 'tall' })), true);
    q.box(STONE, 0, l, PARA, S1 - 0.02, 0, 0.04);
    const o = LOW.gate;
    const [r, sp] = [o.w / 2, o.hi - o.w / 2];
    archivolt(q, WHITE, xs[1], sp, [[r, r + 0.26, 0.1], [r + 0.26, r + 0.36, 0.15]], 0, 0, Math.PI, 24);
    for (const s of [-1, 1]) { q.box(WHITE, Math.min(xs[1] + s * r, xs[1] + s * (r + 0.36)), Math.max(xs[1] + s * r, xs[1] + s * (r + 0.36)), 0.2, sp, 0, 0.11); }
    leaves(q, xs[1], o.w, o.hi, true);
    balcony(q, 0.3, l - 0.3, 1.15, [0.68, 1.53, 5.58, 6.45, 10.57, 11.44, 15.49, 16.34], [0.9, 2.3, 3.55, 4.8, 6.02, 7.3, l / 2, 9.75, 11.0, 12.25, l - 3.55, l - 2.3, l - 0.9]);
    // boards of the firms beside the door, number, memorial tablet
    q.box('#a5abb0', 5.55, 6.85, 1.2, 3.1, 0.15, 0.19);
    q.box('#b3222a', 5.55, 6.85, 3.12, 3.95, 0.15, 0.2);
    q.detail(0.05, () => { q.text('#f3f1ec', 'TMF', 6.2, 3.55, 0.25, 0.202, 0.006); q.text('#f3f1ec', 'GROUP', 6.2, 3.27, 0.16, 0.202, 0.006); for (const y of [1.45, 1.95, 2.45]) q.flat('#3f6f9a', 5.75, 6.4, y, y + 0.12, 0.193); });
    q.box('#a5abb0', 10.25, 11.5, 2.4, 3.1, 0.15, 0.18);
    q.box('#e9e8e2', 10.1, 10.42, 4.5, 4.72, 0.17, 0.19);
    q.detail(0.03, () => number(q, '#2a3340', '20', 10.26, 4.55, 0.12, 0.192));
    q.box('#24406e', 15.55, 16.35, 3.65, 3.85, 0.17, 0.19);
  });
  p.on(P(15), Q(15), (q) => { q.box('#d9d5ca', 0.9, 1.75, 1.7, 3.5, 0.1, 0.18); q.box('#4b4a48', 1.0, 1.65, 2.75, 3.38, 0.18, 0.19); q.detail(0.03, () => { for (let k = 0; k < 6; k++) q.box('#77736a', 1.06 + (k % 2) * 0.05, 1.59 - (k % 3) * 0.05, 1.85 + k * 0.13, 1.89 + k * 0.13, 0.18, 0.184); }); });
  // balconies of the corner pavilions and over the portal
  p.on(P(9), Q(9), (q, l) => balcony(q, -2.4, l - 0.5, 1.2, [-1.9, 0.9, 2.1, 5.1, 6.3], [-2.1, -0.6, 0.9, 2.3, 3.6, 4.9, 6.3, l - 0.75]));
  p.on(P(16), Q(16), (q, l) => balcony(q, 0.5, l - 0.4, 1.2, [1.1, 2.3, 5.2, 6.4], [0.75, 1.1, 2.4, 3.75, 5.1, 6.4, l - 0.65].filter((x) => x !== 0.75 && x !== l - 0.65)));
  p.on(P(0), Q(0), (q) => balcony(q, 1.9, 7.4, 1.2, [2.4, 3.3, 6, 6.9], [2.35, 3.6, 4.65, 5.7, 6.95]));
  p.on(P(27), Q(27), (q) => balcony(q, 0.95, 5.95, 1.15, [1.3, 2.75, 4.15, 5.6], [1.2, 2.45, 4.45, 5.7]));
  p.on(P(24), Q(24), (q, l) => {
    // portal of three tall doors between smooth piers
    for (const x of [4.58, 7.33, 10.08]) leaves(q, x, 1.9, 7.0, false);
    for (const x of [3.2, 5.955, 8.705, 11.46]) {
      const w = x < 4 || x > 11 ? 0.3 : 0.42;
      q.box(PALE, x - w, x + w, 0.2, 6.7, 0, 0.26);
      q.box(PALE, x - w - 0.06, x + w + 0.06, 0.2, 1.1, 0.0, 0.34);
      q.detail(0.05, () => { for (const u of [-0.2, 0, 0.2]) if (Math.abs(u) < w - 0.05) q.box(JOINT, x + u - 0.03, x + u + 0.03, 1.4, 6.4, 0.26, 0.262); });
      cap(q, x, 6.4, 6.85, w * 2, 0.24);
    }
    q.box(PALE, 2.9, 11.76, 7.0, 7.9, 0, 0.12);
    q.box(PALE, 2.86, 11.8, 6.82, 7.04, 0, 0.3);
    for (const x of [4.58, 7.33, 10.08]) arabesque(q, PALE, x, 7.45, 0.12, 1.7, 0.5, 0.05);
    balcony(q, 0.8, l - 0.6, 1.35, [1.3, 3.2, 5.955, 8.705, 11.46, 13.4], [1.3, 3.2, 4.58, 5.955, 7.33, 8.705, 10.08, 11.46, 13.4]);
    q.detail(0.04, () => { q.box('#24406e', l - 0.9, l - 0.2, 3.3, 3.5, 0.17, 0.19); });
  });
  // belts all round, main cornice up to the head on both sides
  const ring = Array.from({ length: 32 }, (_, i) => P(i));
  p.run(ring, [[0, 7.98], [0.1, 8.0], [0.1, 8.1], [0.16, 8.12], [0.16, 8.26], [0.3, 8.3], [0.3, 8.4], [0.36, 8.46], [0.36, 8.52], [0, 8.58]], STONE);
  teeth(p, STONE, ring, 8.1, 8.24, 0.14, 0.24, 0.34);
  for (const [y, s] of [[BELT1, S2], [BELT2, S3]]) {
    p.run(ring, [[0, y - 0.05], [0.07, y - 0.03], [0.08, y + 0.03], [0.08, y + 0.13], [0.16, y + 0.14], [0.22, y + 0.2], [0.22, s - 0.04], [0, s]], PALE);
    teeth(p, PALE, ring, y + 0.02, y + 0.13, 0.07, 0.15, 0.25);
  }
  cornice(p, ring.slice(0, 13), TOP);
  cornice(p, ring.slice(14, 32), TOP);
  crownOfHead(p, HA, HB);
  snug(p, { ...survey, FACES: [...survey.FACES, ...ROOF] }, Array.from({ length: 31 }, (_, i) => i), [[3.8, 6.2], [9.5, 12], [15.3, 17.8], [20.7, 22.5]], { wall: '#d8d0bc', trim: '#e2dccb', sash: '#e6e2d8', tile: 'seam#6c777d', flat: 'seam#8d918c', side: '#cfc8b6' }, 26.0);
  // chimney heads along the ridges
  for (const [a, b, list] of [[P(22), Q(22), [[4, 7], [14, 7.4], [22, 7]]], [P(26), Q(26), [[5, 7], [16, 7]]], [P(7), Q(7), [[5, 7], [15, 7], [24, 7]]], [P(2), Q(2), [[5, 7], [15, 7]]], [P(30), Q(30), [[8, 6.5]]]] as Array<[Pt2, Pt2, number[][]]>) for (const [s, d] of list) { const [x, z] = spot(a, b, s, -d); stack(p, survey, x, z, 1.5, 4, turn(a, b)); }
  group.add(...meshes(p, data, 'context-1450'));
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
