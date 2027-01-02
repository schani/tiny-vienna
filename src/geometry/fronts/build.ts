import { passageSurface } from '../passageLight';
import { teaSurface } from '../teaFloor';
import type { BuildingArchetype } from '../../palette';
import { frontPaint } from '../../palette';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CityData, Pt2 } from '../../types';
import { mark } from '../../render/shading';
import { free } from '../../render/free';
import { Greens } from '../greens';
import { pilaster, statue } from '../heroes/eastKit';
import { frontPart, litSkins, meshes, Part, type Mat, type Win } from '../heroes/iconicKit';
import { bands, caryatid, frame as panel, swag, waves } from '../heroes/palaceKit';
import { mask, rosette, wreath } from '../heroes/ringOrnament';
import { balcony, broken, post, shield } from '../landmarks/arkaden/house';
import { archivolt, fluted, frame, hooded, joints, keystone, lesene, lights, tendril } from '../landmarks/arkaden/kit';
import { along, bevel, blocks, bracket, clearStamps, hash, stamp, teeth } from '../landmarks/palais-ephrussi/kit';
import { FOOT, PLINTH } from '../terrain';
import { awning, banner, flag } from './cloth';
import type { FrontLine, FrontMember, FrontPlan, FrontRow, FrontWindow, Pieces } from './plan';
import { BASE_PIECES } from './basePieces';
import { hang } from './signs';
import { preserveProfiles } from './profiles';

let defaultPieces: Pieces = BASE_PIECES;
/** Registers the full piece table for offline tools that import pieces.ts directly. */
export function setDefaultPieces(pieces: Pieces): void {
  defaultPieces = pieces;
}

/**
 * Builds the front of a house from what photographs show of it (plan.ts): walls with openings as deep as they are, mouldings that run
 * round corners and projections, columns in the round. It stands over the shop zone in place of the wall of the city's roof model.
 */

/** a stretch of front in one plane, metres along its line and out of the wall */
interface Section { s0: number; s1: number; d: number }
export interface Line { a: Pt2; b: Pt2; length: number; axes: number[]; sections: Section[]; rows: FrontLine['rows']; joined: boolean }

const GLASS = '#33424a';
/** how far panes lie behind the wall; the frame stands 9 cm before them, so that it is flush with the wall in old houses and 11 cm behind it in later ones */
const REVEAL = 0.2, FLUSH = 0.1;
/** width of the rail where the casements meet, by the depth of the panes */
const meeting = (reveal: number) => (reveal < 0.15 ? 0.1 : 0.125);

/** where an axis lies, metres from the left end; see plan.ts */
export function place(l: Line, k: number): number {
  const { axes, length } = l;
  const n = axes.length;
  if (!n) return ((k + 1) / 2) * length;
  if (k <= -1) return 0;
  if (k < 0) return axes[0] * (1 + k);
  if (k >= n) return length;
  if (k > n - 1) return axes[n - 1] + (length - axes[n - 1]) * (k - n + 1);
  const i = Math.floor(k);
  return i === k ? axes[i] : axes[i] + (axes[i + 1] - axes[i]) * (k - i);
}

/** the lines of a plan on the outline, which runs so that the street lies on its left; `toRing`: number of an edge there */
export function layLines(plan: FrontPlan, ring: Pt2[], toRing: (e: number) => number): Line[] {
  const n = ring.length;
  const lines = plan.lines.map((l): Line => {
    const es = new Set(l.edges.map(toRing));
    const last = [...es].find((e) => !es.has((e + 1) % n))!, first = [...es].find((e) => !es.has((e + n - 1) % n))!;
    const [a, b] = [ring[(last + 1) % n], ring[first]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = l.at?.length ?? l.n ?? 0;
    const [p, q] = l.pad ?? [length / count / 2, length / count / 2];
    const axes = l.at?.map((t) => t * length) ?? Array.from({ length: count }, (_, i) => p + (count < 2 ? (length - p - q) / 2 : ((length - p - q) * i) / (count - 1)));
    return { a, b, length, axes, sections: [], rows: l.rows, joined: false };
  });
  lines.forEach((l, i) => {
    const cuts = (plan.lines[i].out ?? []).map(([f, t, d]) => [place(l, f), place(l, t), d]).sort((p, q) => p[0] - q[0]);
    let s = 0;
    for (const [f, t, d] of cuts) {
      if (f - s > 0.01) l.sections.push({ s0: s, s1: f, d: 0 });
      l.sections.push({ s0: f, s1: t, d });
      s = t;
    }
    if (l.length - s > 0.01) l.sections.push({ s0: s, s1: l.length, d: 0 });
  });
  // projections meet at corners
  for (let i = 0; i + 1 < lines.length; i++) {
    const [l, m] = [lines[i], lines[i + 1]];
    if (Math.hypot(l.b[0] - m.a[0], l.b[1] - m.a[1]) > 0.4) continue;
    m.joined = true;
    const [p, q] = [l.sections[l.sections.length - 1], m.sections[0]];
    const dir = (o: Line): Pt2 => [(o.b[0] - o.a[0]) / o.length, (o.b[1] - o.a[1]) / o.length];
    const [u, v] = [dir(l), dir(m)];
    const det = -u[1] * v[0] + u[0] * v[1];
    if (Math.abs(det) < 0.08 || (!p.d && !q.d)) continue;
    // the point that lies p.d out of the one and q.d out of the other
    const x: Pt2 = [(p.d * v[0] - q.d * u[0]) / det, (p.d * v[1] - q.d * u[1]) / det];
    p.s1 += x[0] * u[0] + x[1] * u[1];
    q.s0 += x[0] * v[0] + x[1] * v[1];
  }
  return lines;
}

/** the wall's face seen from above, one path for lines that meet */
export function paths(lines: Line[], of?: number | number[]): Pt2[][] {
  const wanted = of === undefined ? null : new Set([of].flat());
  const out: Pt2[][] = [];
  let before = -2;
  lines.forEach((l, i) => {
    if (wanted && !wanted.has(i)) return;
    const [u, v] = [(l.b[0] - l.a[0]) / l.length, (l.b[1] - l.a[1]) / l.length];
    if (before !== i - 1 || !l.joined) out.push([]);
    before = i;
    const path = out[out.length - 1];
    for (const { s0, s1, d } of l.sections) for (const s of [s0, s1]) {
      const p: Pt2 = [l.a[0] + u * s - v * d, l.a[1] + v * s + u * d], e = path[path.length - 1];
      if (!e || Math.hypot(p[0] - e[0], p[1] - e[1]) > 0.02) path.push(p);
    }
  });
  return out;
}

export const sectionAt = (l: Line, x: number): Section => l.sections.find((s) => x <= s.s1 + 1e-6) ?? l.sections[l.sections.length - 1];

/** colours of the house, or by their letter in the plan */
const tone = (plan: FrontPlan, m: string | undefined, usual: Mat): Mat => (m === undefined ? usual : m === 'wall' ? plan.wall : m === 'trim' ? plan.trim : m === 'rough' ? (plan.rough ?? plan.trim) : m);

// ---------------------------------------------------------------- windows

/** gable of an arc over a window: moulded rim, field with a shield */
function arced(q: Part, m: Mat, y: number, half: number, rise: number, out: number, carved: boolean): void {
  const h = half - 0.02, r = (h * h + rise * rise) / (2 * rise), a = Math.asin(Math.min(1, h / r)), c = y + rise - r;
  for (const [i, o, d] of [[0, 0.1, out * 0.8], [0.1, 0.17, out]]) q.arc(m, 0, c, r - 0.05 + i, r - 0.05 + o, 0, d, Math.PI / 2 - a, Math.PI / 2 + a, 14);
  if (carved) shield(q, m, 0, y + rise * 0.4, 0.05, half * 1.0, rise * 0.72);
}

/** baroque hood that swings up in the middle, over a carved field */
function swung(q: Part, m: Mat, y: number, half: number, rise: number, out: number, carved: boolean): void {
  const n = 16;
  const at = (i: number): Pt2 => { const t = (2 * i) / n - 1; return [t * half, y + rise * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(t) * 1.15))) ** 0.8]; };
  q.curve(() => {
    for (const [lo, hi, d] of [[0, 0.1, out * 0.7], [0.1, 0.19, out]]) for (let i = 0; i < n; i++) {
      const [a, b] = [at(i), at(i + 1)];
      q.quad(m, [a[0], a[1] + lo, d], [b[0], b[1] + lo, d], [b[0], b[1] + hi, d], [a[0], a[1] + hi, d]);
      q.quad(m, [a[0], a[1] + hi, d], [b[0], b[1] + hi, d], [b[0], b[1] + hi, 0], [a[0], a[1] + hi, 0]);
      q.quad(m, [a[0], a[1] + lo, 0], [b[0], b[1] + lo, 0], [b[0], b[1] + lo, d], [a[0], a[1] + lo, d], 0.85);
    }
  });
  for (const s of [-1, 1]) q.box(m, s * half - 0.02, s * half + 0.02, y, y + 0.19, 0, out);
  if (carved) shield(q, m, 0, y + rise * 0.34, 0.05, half * 1.1, rise * 0.75);
}

/** all that frames a window, its middle at x = 0 */
function dressing(q: Part, m: Mat, w: Win, r: FrontRow, bevel: number): void {
  const b = r.frame ?? .2, half = w.w / 2;
  if (!b && !r.posts && !r.rail && !r.head) return elaborate(q, m, w, r);
  q.version(-1, () => elaborate(q, m, w, r));
  q.version(2, () => {
    const a = half + (r.posts ? Math.max(.2, b) : b), top = w.hi - (w.arch ? half : 0);
    if (bevel) {
      // A splayed reveal carries the surround right down to the glass.
      // Both edges are shared: outer with the wall, inner with the pane.
      const y = w.lo - (r.sill === false ? 0 : .17), h = w.hi + b;
      const l = -half, u = half, z = -bevel;
      q.quad(m, [-a, y, 0], [l, w.lo, z], [l, w.hi, z], [-a, h, 0]);
      q.quad(m, [u, w.lo, z], [a, y, 0], [a, h, 0], [u, w.hi, z]);
      q.quad(m, [l, w.hi, z], [u, w.hi, z], [a, h, 0], [-a, h, 0]);
      q.quad(m, [-a, y, 0], [a, y, 0], [u, w.lo, z], [l, w.lo, z]);
    } else if (a > half) {
      q.flat(m, -a, -half, w.lo, top, .09);
      q.flat(m, half, a, w.lo, top, .09);
      if (w.arch) q.ring(m, 0, top, half, a, .09);
      else q.flat(m, -a, a, top, top + a - half, .09);
      if (r.sill !== false) q.flat(m, -a - .05, a + .05, w.lo - .17, w.lo + .01, .22);
    }
    if (r.head && r.head !== 'none' && r.head !== 'key') {
      const y = w.hi + b + (r.frieze ?? 0), d = r.out ?? .32, width = a + .14;
      q.flat(m, -width, width, y, y + .27, d);
      if (r.head !== 'slab') {
        const rise = r.rise ?? .5;
        for (const side of [-1, 1]) {
          const x = side < 0 ? -width : 0, h = side < 0 ? y + .27 : y + .27 + rise;
          q.quad(m, [x, h, d], [x + width, h - side * rise, d], [x + width, h + .18 - side * rise, d], [x, h + .18, d]);
        }
      }
    }
    // A French balcony stands in front of glass. A screen averaged
    // against plaster hides the lower pane and turns pale. Keep the
    // handrail at its real height and leave the glazing visible below.
    if (r.rail) {
      const y = w.lo + .03 + Math.min(.95, (w.hi - w.lo) * .36);
      q.flat('iron#22252a', -half - .05, half + .05, y - .06, y, .14);
    }
  });
}
function elaborate(q: Part, m: Mat, w: Win, r: FrontRow): void {
  const { frame: b = 0.2, head = 'none', frieze = 0, rise = 0.5, out = 0.32, carved = false, sill = true, parts = 1, post: gap = 0.3 } = r;
  const half = w.w / 2;
  let top = w.hi + b, wide = half + b + 0.14;
  if (w.arch) {
    const y = w.hi - half;
    if (b) {
      archivolt(q, m, 0, y, [[half, half + b * 0.55, 0.06], [half + b * 0.55, half + b, 0.12]]);
      for (const s of [-1, 1]) {
        if (r.posts) post(q, m, s * (half + b * 0.55), b * 1.15, w.lo, y, r.posts === 'columns');
        else { const [l, u, c] = [half, half + b * 0.55, half + b]; q.box(m, Math.min(s * l, s * u), Math.max(s * l, s * u), w.lo, y, 0, 0.06); q.box(m, Math.min(s * u, s * c), Math.max(s * u, s * c), w.lo, y, 0, 0.12); }
      }
      if (sill) q.run([[-half - b - 0.05, 0], [half + b + 0.05, 0]], [[0, w.lo - 0.2], [0.08, w.lo - 0.18], [0.24, w.lo - 0.05], [0.24, w.lo + 0.01], [0, w.lo + 0.03]], m);
    }
    if (head === 'key') { keystone(q, m, 0, w.hi - 0.05, w.hi + b + 0.22, 0.2, 0.3, 0.02, 0.17); return; }
  } else if (r.posts) {
    const c = Math.max(0.2, Math.min(0.34, b || 0.28)), v = (w.w - gap * (parts - 1)) / parts;
    for (let k = 0; k <= parts; k++) post(q, m, k === 0 ? -half - c * 0.6 : k === parts ? half + c * 0.6 : -half + k * (v + gap) - gap / 2, c, w.lo - 0.02, w.hi + 0.08, r.posts === 'columns');
    q.run([[-half - c * 1.5, 0], [half + c * 1.5, 0]], [[0, w.hi + 0.06], [0.28, w.hi + 0.08], [0.28, w.hi + 0.18], [0.33, w.hi + 0.2], [0, w.hi + 0.28]], m);
    if (sill) q.run([[-half - c * 1.4, 0], [half + c * 1.4, 0]], [[0, w.lo - 0.24], [0.3, w.lo - 0.2], [0.34, w.lo - 0.08], [0.34, w.lo], [0, w.lo + 0.02]], m);
    top = w.hi + 0.26;
    wide = half + c * 1.5;
  } else if (b) frame(q, m, { ...w, x: 0 }, b, 0.12, 0, sill);
  const under = { frieze, drop: Math.max(0.42, Math.min(0.8, frieze + 0.36)), out };
  const deck = top + frieze + 0.27;
  if (carved && frieze > 0.18 && frieze <= 0.3) tendril(q, m, -half * 0.8, half * 0.8, top + frieze * 0.5, frieze * 0.7, 0.03);
  if (head === 'slab') hooded(q, m, 0, top, wide, half, under);
  if (head === 'gable') { hooded(q, m, 0, top, wide, half, { ...under, gable: rise }); if (carved) shield(q, m, 0, deck + rise * 0.34, 0.1, half * 0.9, rise * 0.55); }
  if (head === 'segment') { hooded(q, m, 0, top, wide, half, under); arced(q, m, deck, wide, rise, out, carved); }
  if (head === 'crest') { hooded(q, m, 0, top, wide, half, under); shield(q, m, 0, deck + rise * 0.42, 0.1, Math.min(1.1, half * 1.2), rise * 0.95); for (const s of [-1, 1]) q.arc(m, s * half * 0.72, deck + 0.1, 0.05, 0.13, 0, 0.12, 0, Math.PI * 2, 10); }
  if (head === 'broken') { hooded(q, m, 0, top, wide, half, under); broken(q, m, 0, deck, wide, rise, out + 0.05); }
  if (head === 'swung') { for (const s of [-1, 1]) stamp(q, `sb${m}`, s * (wide - 0.12), top + frieze - 0.4, 0, (t) => bracket(t, m, 0, 0, 0.42, 0, 0.2, 0.18)); swung(q, m, top + frieze, wide, rise, out, carved); }
  if (head === 'key') keystone(q, m, 0, w.hi - 0.04, w.hi + b + 0.28, 0.24, 0.36, 0, 0.2);
  if (r.apron && w.lo - r.y[0] > 0.45) {
    const [a, c] = [r.y[0] + 0.1, w.lo - 0.22];
    if (r.apron === 'balusters') { q.flat(m, -half, half, a, c, 0.02, 0.62); q.balustrade(m, -half - 0.06, half + 0.06, a, c - a, 0.14, 0.22, 0.2); for (const s of [-1, 1]) q.box(m, s * (half + 0.17) - 0.13, s * (half + 0.17) + 0.13, a, c, 0, 0.26); }
    else { panel(q, m, -half - b, half + b, a, c, 0, 0.06, 0.05); if (r.apron === 'carved') { if (c - a > 0.55) swag(q, m, -half * 0.8, half * 0.8, c - 0.14, 0.03, (c - a) * 0.45, 0.07, 2); else tendril(q, m, -half * 0.85, half * 0.85, (a + c) / 2, (c - a) * 0.6, 0.03); } }
  }
  if (r.rail) { q.railing('iron#22252a', -half - 0.05, half + 0.05, w.lo + 0.03, Math.min(0.95, (w.hi - w.lo) * 0.36), 0.1, 0.12, 0.022); }
}

// ---------------------------------------------------------------- a storey

function storey(p: Part, plan: FrontPlan, l: Line, r0: FrontRow, more: Partial<FrontRow> | null | undefined, shop: number, reveal: number): void {
  const r = { ...r0, ...more };
  const wall = tone(plan, r.wall, plan.wall), trim = tone(plan, r.trim, plan.trim), rough = tone(plan, r.rough, plan.rough ?? plan.wall), sash = r.sashes ?? plan.sashes ?? 'sash#e6e2d8';
  const [y0, y1] = [Math.max(shop, r.y[0]), r.y[1]];
  // where a ledge runs over the storey no rain washes the wall
  const ledge = plan.members.flatMap((o) => ((o.is === 'belt' || o.is === 'cornice') && Math.abs(o.y[0] - y1) < 0.5 ? [o.y[0]] : []))[0];
  l.sections.forEach((s, i) => {
    const cells = more === null ? [] : (r.at?.map((t) => t * l.length) ?? l.axes).flatMap((x, k) => {
      const own = r.bays?.[k];
      if (own === null || x < s.s0 || x > s.s1) return [];
      const c = { ...r, ...own } as FrontRow, n = c.parts ?? 1;
      if (!c.arch || n < 2) return [{ x, r: c }];
      const gap = c.post ?? 0.3, w = ((c.w ?? 1.2) - gap * (n - 1)) / n;
      return Array.from({ length: n }, (_, j) => ({ x: x + (j - (n - 1) / 2) * (w + gap), r: { ...c, w, parts: 1, frame: Math.min(c.frame ?? 0.2, gap / 2) } }));
    });
    const q = new Part();
    const wins = cells.map(({ x, r: c }): Win => ({ x, w: c.w ?? 1.2, lo: c.lo ?? y0 + 0.9, hi: c.hi ?? y1 - 0.8, arch: c.arch }));
    // each storey was painted from its own scaffold, on another day
    const plaster = shade(wall, 0.975 + 0.05 * hash(y0 * 3.1, l.length));
    const outer = wins.map((w, k) => {
      const c = cells[k].r, b = c.frame ?? .2;
      return { x: w.x, w: w.w + 2 * b, lo: w.lo - (c.sill === false ? 0 : .17), hi: w.hi + b };
    });
    const bevel = wins.length && outer.every((w, k) => {
      const c = cells[k].r;
      return !c.arch && !c.posts && (c.frame ?? .2) >= .14 && !c.face && w.lo >= y0 && w.hi <= y1 &&
        w.x - w.w / 2 >= (k ? outer[k - 1].x + outer[k - 1].w / 2 : s.s0) && w.x + w.w / 2 <= s.s1;
    }) ? reveal : 0;
    if (bevel) {
      q.version(-1, () => q.wall(plaster, s.s0, s.s1, y0, y1, wins, 0, reveal + .04));
      q.version(2, () => q.wall(plaster, s.s0, s.s1, y0, y1, outer, 0, 0));
    } else q.wall(plaster, s.s0, s.s1, y0, y1, wins, 0, reveal + .04);
    const clear = wins.map((w, k): Win => { const c = cells[k].r; const b = c.posts ? 0.5 : (c.frame ?? 0.2); return { x: w.x, w: w.w + 2 * b, lo: w.lo - 0.2, hi: w.hi + (w.arch ? 0 : b) }; });
    const h = r.course ?? 0.42, deep = r.deep ?? 0.05;
    if (r.face === 'rough') blocks(q, rough, s.s0 + 0.01, s.s1 - 0.01, y0, y1, h, 0, deep, { wins: clear, len: r.len ?? 0.95 });
    if (r.face === 'bands') bands(q, rough, s.s0, s.s1, y0, y1, 0, deep, h, clear, 0.035);
    if (r.face === 'stripes') bands(q, rough, s.s0, s.s1, y0, y1, 0, deep, h * 2, clear, h);
    if (r.face === 'joints') joints(q, r.rough ? rough : shade(wall, 0.72), s.s0, s.s1, y0, y1, h, clear, r.len ?? 1.3);
    const skin = (r.face === 'rough' || r.face === 'bands' || r.face === 'stripes' ? deep : 0) + 0.006;
    if (ledge !== undefined) {
      const down = Math.min(0.8, ledge - Math.max(y0, ...clear.map((w) => w.hi)) - 0.03);
      if (down > 0.15) q.stain(s.s0, s.s1, ledge - down, ledge, skin, false);
    }
    cells.forEach(({ x, r: c }, k) => {
      const half = (c.w ?? 1.2) / 2 + (c.posts ? 0.45 : (c.frame ?? 0.2)) + 0.05, foot = wins[k].lo - (c.sill === false ? 0.02 : 0.2), fall = Math.min(1.7, foot - y0);
      if (fall > 0.3 && !c.apron) {
        q.stain(x - half, x + half, foot - Math.min(0.7, fall), foot, skin, false);
        for (const e of [-1, 1]) { const luck = hash(x * 3.7 + e, y0 + l.length); if (luck > 0.25) q.stain(x + e * half - 0.17, x + e * half + 0.17, foot - fall * (0.35 + 0.65 * luck), foot + 0.03, skin + 0.002, true); }
      }
      const w = wins[k], parts = c.parts ?? 1, gap = c.post ?? 0.3;
      if (w.arch || c.sash) q.casement(w, -reveal, sash, c.sash?.[0] ?? 2, c.sash?.[1] ?? 0, GLASS, meeting(reveal));
      else {
        // two or more side by side with posts of stone between
        const v = (w.w - gap * (parts - 1)) / parts;
        for (let i = 0; i < parts; i++) {
          const m = w.x - w.w / 2 + v / 2 + i * (v + gap);
          q.casement({ x: m, w: v, lo: w.lo, hi: w.hi }, -reveal, sash, 2, 0, GLASS, meeting(reveal));
          if (i) q.box(trim, m - v / 2 - gap, m - v / 2, w.lo, w.hi, -reveal, 0);
        }
      }
      const { bays: _, ...spec } = c;
      stamp(q, `front ${trim}/${bevel}/${plan.wall}${JSON.stringify(spec)}`, x, 0, 0, (t) => dressing(t, trim, { ...w, x: 0 }, { ...c, y: [y0, y1] }, bevel));
    });
    p.add(q, 0, 0, s.d);
    // cheeks of what stands out
    const next = l.sections[i + 1];
    const cheek = (x: number, d0: number, d1: number) => { if (Math.abs(d0 - d1) > 0.005) p.quad(wall, [x, y0, d0], [x, y0, d1], [x, y1, d1], [x, y1, d0]); };
    if (next) cheek(s.s1, s.d, next.d);
    if (!i && s.d > 0 && !l.joined) cheek(s.s0, 0, s.d);
    if (!next && s.d > 0) cheek(s.s1, s.d, 0);
  });
}
const tones = new Map<string, Mat>();
/** the colour darker or lighter */
function shade(m: Mat, k: number): Mat {
  const key = `${m}${k}`;
  let t = tones.get(key);
  if (!t) { const at = m.indexOf('#'); tones.set(key, (t = `${m.slice(0, at)}#${new THREE.Color(m.slice(at)).multiplyScalar(k).getHexString()}`)); }
  return t;
}

// ---------------------------------------------------------------- members

/** how far mouldings reach back over a wall whose lower parts stand out */
const BACK = -0.5;
const SHEET = 'metal#8b9290';

function cornice(p: Part, m: Mat, path: Pt2[], o: Extract<FrontMember, { is: 'cornice' }>): void {
  const { y: [y0, y1], d, under = 'corbels', step = 0.72, roof = SHEET } = o;
  const h = y1 - y0, slab = Math.min(0.5, h * 0.46), t = y1 - slab;
  p.version(2, () => p.run(path, [[0, y0], [.045, y0], [.045, t], [d, t], [d, y1], [0, y1]], m));
  p.version(-1, () => {
    p.run(path, [[0, y0 - 0.16], [0.09, y0 - 0.1], [0.09, y0], [0.045, y0 + 0.03], [0.045, t]], m);
    if (under === 'corbels') along(p, path, step, `cc${m}${h}${d}`, 0, 0, (q) => { const w = Math.min(0.26, step * 0.38); bracket(q, m, 0, y0 + 0.02, t, 0.03, d * 0.7, w); q.box(m, -w / 2 - 0.03, w / 2 + 0.03, t - 0.05, t, 0.03, d * 0.7 + 0.06); });
    if (under === 'blocks') along(p, path, step, `cl${m}${h}${d}`, 0, 0, (q) => q.box(m, -step * 0.26, step * 0.26, t - Math.min(0.26, (t - y0) * 0.6), t, 0.03, d * 0.72));
    if (under === 'teeth') teeth(p, m, path, t - Math.min(0.2, (t - y0) * 0.55), t, 0.03, Math.min(0.2, d * 0.5), 0.2);
    const base = under === 'teeth' ? 0.24 : 0.045;
    p.run(path, [[0.045, t], [base, t + 0.01], [d * 0.8, t + 0.01], [d * 0.8, t + slab * 0.36], [d * 0.86, t + slab * 0.42], [d * 0.9, t + slab * 0.66], [d, t + slab * 0.84], [d, y1]], m);
  });
  p.run(path, [[d, y1 - 0.01], [d + 0.04, y1], [d + 0.04, y1 + 0.035], [BACK, y1 + 0.09]], roof);
  if (o.hood) p.run(path, [[d + 0.04, y1 + 0.03], [d * 0.9, y1 + o.hood * 0.34], [d * 0.3, y1 + o.hood * 0.66], [-0.6, y1 + o.hood * 0.9], [-1.9, y1 + o.hood]], roof);
}

/** moulded band, sheet metal on top */
function belt(p: Part, m: Mat, path: Pt2[], [y0, y1]: [number, number], d: number, dents = false): void {
  const h = y1 - y0;
  p.run(path, [[0, y0], [d * 0.3, y0], [d * 0.34, y0 + h * 0.3], [d * 0.5, y0 + h * 0.36], [d * 0.8, y0 + h * 0.62], [d, y0 + h * 0.68], [d, y0 + h * 0.9], [d * 0.92, y0 + h * 0.95], [0, y1]], m);
  if (dents) teeth(p, m, path, y0 + h * 0.34, y0 + h * 0.62, 0, d * 0.72, 0.2);
}

/** triangle over the cornice, solid */
function pediment(q: Part, m: Mat, field: Mat, x0: number, x1: number, y: number, h: number, d: number, dents: boolean, z: number): void {
  const [x, half] = [(x0 + x1) / 2, (x1 - x0) / 2];
  q.prism(field, [[x0, y], [x1, y], [x, y + h - 0.1]], z - 1.2, z + 0.04);
  for (const s of [-1, 1]) for (const [lift, thick, e] of [[-0.3, 0.12, 0.14], [-0.18, 0.2, d * 0.72], [0.02, 0.14, d]]) {
    const o: Pt2[] = [[x + s * (half + 0.1), y + lift], [x + s * (half + 0.1), y + lift + thick], [x, y + h + lift + thick], [x, y + h + lift]];
    q.prism(m, s > 0 ? o : o.reverse(), z - (lift > 0 ? 1.25 : 0), z + e);
  }
  if (dents) for (const s of [-1, 1]) { const n = Math.round(half / 0.36); q.detail(0.12, () => { for (let i = 1; i < n; i++) { const t = i / n; const [u, v] = [x + s * half * (1 - t), y + h * t - 0.27]; q.box(m, u - 0.07, u + 0.07, v - 0.09, v + 0.08, z, z + d * 0.5); } }); }
}

/** person with spread wings */
function winged(p: Part, m: Mat, x: number, y: number, z: number, h: number): void {
  const q = new Part();
  q.figure(m, 0, 0, 0, 1, { reach: [0.24, 1.02, 0.06] });
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = 0.35 + i * 0.27; q.limb(m, [s * 0.05, 0.74, -0.07], [s * (0.05 + Math.sin(a) * (0.55 - i * 0.045)), 0.74 + Math.cos(a) * (0.55 - i * 0.045), -0.12], 0.045, 0.012, 5); }
  p.add(q, x, y, z, 0, h);
}

function member(p: Part, plan: FrontPlan, lines: Line[], o: FrontMember, pieces: Pieces): void {
  const m = tone(plan, o.m, plan.trim);
  if (o.is === 'belt') { for (const path of paths(lines, o.line)) belt(p, m, path, o.y, o.d, o.teeth); return; }
  if (o.is === 'cornice') { for (const path of paths(lines, o.line)) cornice(p, m, path, o); return; }
  if (o.is === 'canopy' && o.seams) {
    const [y0, y1] = o.y, d = o.d;
    for (const path of paths(lines, o.line)) {
      p.run(path, [[0, y0], [d - 0.12, y0], [d - 0.1, y0 - 0.06], [d, y0 - 0.06], [d, y0 + 0.1], [d * 0.1, y1], [0, y1 + 0.05]], m);
      along(p, path, o.seams, `sm${m}${d}${y1 - y0}`, 0, 0, (q) => q.limb(m, [0, y0 + 0.13, d - 0.02], [0, y1 + 0.03, d * 0.1], 0.03, 0.03, 4));
    }
    return;
  }
  if (o.is === 'canopy') { for (const path of paths(lines, o.line)) p.run(path, [[0, o.y[0]], [o.d, o.y[0] + 0.05], [o.d, o.y[1] - 0.04], [o.d + 0.03, o.y[1]], [o.d - 0.05, o.y[1] + 0.03], [0, o.y[1] + 0.12]], m); return; }
  const few = o.is === 'balustrade' || o.is === 'frieze';
  for (const i of o.line === undefined ? (few && !o.over ? lines.keys() : [0]) : [o.line].flat()) {
    const l = lines[i];
    p.on(l.a, l.b, (q) => onLine(q, plan, l, o, m, pieces));
  }
}

/** the points between n even parts of a to b */
const evenly = (a: number, b: number, n: number): number[] => Array.from({ length: Math.max(0, n - 1) }, (_, i) => a + ((b - a) * (i + 1)) / n);

function onLine(q: Part, plan: FrontPlan, l: Line, o: FrontMember, m: Mat, pieces: Pieces): void {
  const X = (k: number) => place(l, k), D = (x: number) => sectionAt(l, x).d;
  /** stretches in one plane from axis to axis */
  const each = (over: [number, number] | undefined, draw: (a: number, b: number, t: Part) => void) => {
    const [f, e] = over ? over.map(X) : [-9, 1e4];
    for (const s of l.sections) { const [a, b] = [Math.max(f, s.s0), Math.min(e, s.s1)]; if (b - a < 0.1) continue; const t = new Part(); draw(a, b, t); q.add(t, 0, 0, s.d); }
  };
  switch (o.is) {
    case 'balustrade':
      each(o.over, (a, b, t) => {
        const z = o.z ?? 0.12, posts = [a + 0.24, ...(o.posts ? o.posts.map(X).filter((x) => x > a + 0.6 && x < b - 0.6) : evenly(a, b, Math.round((b - a) / 3.2))), b - 0.24];
        posts.forEach((x, i) => {
          t.box(m, x - 0.24, x + 0.24, o.y, o.y + o.h - 0.1, z - 0.2, z + 0.2, true);
          t.box(m, x - 0.29, x + 0.29, o.y + o.h - 0.1, o.y + o.h + 0.03, z - 0.25, z + 0.25, true);
          if (i) t.balustrade(m, posts[i - 1] + 0.24, x - 0.24, o.y, o.h, z, 0.3, 0.2);
        });
      });
      return;
    case 'pilaster':
      for (const k of o.at) {
        const x = X(k), t = new Part(), key = `${o.order}${m}${o.w}${o.y}${o.d}`;
        stamp(t, `front pil ${key}`, 0, 0, 0, (g) => {
          const [y0, y1] = o.y;
          if (o.order === 'fluted') fluted(g, m, 0, o.w, y0, y1, o.d);
          else if (o.order === 'ionic' || o.order === 'corinthian') pilaster(g, m, 0, o.w, y0, y1, 0, o.d, o.order);
          else if (o.order === 'panel') { lesene(g, m, 0, o.w, y0, y1, o.d); panel(g, m, -o.w * 0.36, o.w * 0.36, y0 + 0.5, y1 - 0.55, o.d, 0.045, 0.03); }
          else if (o.order === 'banded') {
            const n = Math.round((y1 - y0 - 0.9) / 0.52), h = (y1 - y0 - 0.9) / n;
            g.box(plan.wall, -o.w * 0.46, o.w * 0.46, y0, y1, 0, o.d);
            for (let i = 0; i < n; i += 2) bevel(g, m, [[-o.w / 2, y0 + 0.4 + i * h], [o.w / 2, y0 + 0.4 + i * h], [o.w / 2, y0 + 0.4 + (i + 1) * h], [-o.w / 2, y0 + 0.4 + (i + 1) * h]], 0, o.d + 0.06, 0.03);
            g.run([[-o.w / 2, 0], [o.w / 2, 0]], [[0, y0], [o.d + 0.12, y0], [o.d + 0.12, y0 + 0.28], [o.d, y0 + 0.4]], m);
            g.run([[-o.w / 2, 0], [o.w / 2, 0]], [[0, y1 - 0.42], [o.d + 0.05, y1 - 0.4], [o.d + 0.05, y1 - 0.24], [o.d + 0.18, y1 - 0.08], [o.d + 0.18, y1], [0, y1]], m);
          } else if (o.order === 'gilt') { lesene(g, m, 0, o.w, y0, y1 - 0.5, o.d); g.box('metal#d3a637', -o.w * 0.54, o.w * 0.54, y1 - 0.5, y1, 0, o.d + 0.07); g.detail(0.08, () => { for (const s of [-1, 0, 1]) rosette(g, 'metal#e2b94a', s * o.w * 0.32, y1 - 0.24, o.d + 0.07, o.w * 0.15);
              // gilded leaves climb the whole shaft
              const n = Math.round((y1 - y0 - 1.1) / 0.34);
              for (let i = 0; i < n; i++) { const y = y0 + 0.4 + ((y1 - y0 - 1.1) * i) / (n - 1); if (i % 3 === 1) rosette(g, 'metal#d8ab3c', 0, y, o.d + 0.01, o.w * 0.2); else for (const s of [-1, 1]) g.limb('metal#d8ab3c', [0, y - 0.13, o.d + 0.02], [s * o.w * 0.24, y + 0.1, o.d + 0.03], 0.035, 0.012, 4); }
            }); }
          else lesene(g, m, 0, o.w, y0, y1, o.d);
        });
        q.add(t, x, 0, D(x));
      }
      return;
    case 'column':
      for (const k of o.at) { const x = X(k), z = D(x) + (o.out ?? o.r * 1.1); q.column(m, x, z, o.y[0], o.y[1], o.r, 14, o.order === 'corinthian' ? o.r * 2.4 : o.r * 1.6); if (o.order === 'corinthian') { const c = o.y[1] - o.r * 2.4; q.detail(0.1, () => { for (let i = 0; i < 7; i++) { const a = -1.4 + i * 0.47; q.limb(m, [x + Math.sin(a) * o.r * 0.9, c, z + Math.cos(a) * o.r * 0.9], [x + Math.sin(a) * o.r * 1.4, c + o.r * (i % 2 ? 1.9 : 1.2), z + Math.cos(a) * o.r * 1.4], o.r * 0.24, o.r * 0.14, 5); } }); } }
      return;
    case 'quoins':
      for (const k of o.at) {
        const x = X(k), side = k <= -1 || l.sections.some((s) => s.s0 >= x - 0.02 && s.s0 <= x + 0.02 && s.d > D(x - 0.1)) ? 1 : -1;
        const h = o.h ?? 0.44, n = Math.round((o.y[1] - o.y[0]) / h), s = (o.y[1] - o.y[0]) / n, z = D(x + side * 0.1);
        for (let i = 0; i < n; i++) { const w = i % 2 ? o.w : o.w * 0.68; const [a, b] = side > 0 ? [x, x + w] : [x - w, x]; bevel(q, m, [[a, o.y[0] + i * s + 0.012], [b, o.y[0] + i * s + 0.012], [b, o.y[0] + (i + 1) * s - 0.012], [a, o.y[0] + (i + 1) * s - 0.012]], z, o.d ?? 0.07, 0.025); }
      }
      return;
    case 'balcony': {
      const one = (x0: number, x1: number) => {
        const t = new Part();
        t.version(-1, () => balcony(t, { x0, x1, y: o.y, d: o.d, m, iron: 'iron#22252a', rail: o.rail, drop: o.drop, step: o.step }));
        t.version(2, () => {
          t.box(m, x0, x1, o.y - .24, o.y, 0, o.d, true);
          t.screen(o.rail === 'stone' ? m : 'iron#22252a', x0 + .08, x1 - .08, o.y, .95, o.d - .1);
        });
        q.add(t, 0, 0, D((x0 + x1) / 2));
      };
      if (o.over) one(X(o.over[0]), X(o.over[1]));
      for (const k of o.at ?? []) one(X(k) - (o.w ?? 2) / 2, X(k) + (o.w ?? 2) / 2);
      return;
    }
    case 'pediment': { const [a, b] = o.over.map(X); pediment(q, m, plan.wall, a, b, o.y, o.h, o.d, !!o.teeth, D((a + b) / 2)); return; }
    case 'wall': each(o.over, (a, b, t) => t.box(m, a, b, o.y[0], o.y[1], -(o.back ?? 0.4), o.d, true)); return;
    case 'statue': o.at.forEach((k, i) => { const x = X(k); statue(q, m, x, o.y, D(x) + (o.z ?? 0.1), o.h, i + Math.round(o.y)); }); return;
    case 'urn': for (const k of o.at) { const x = X(k); q.urn(m, x, o.y, D(x) + (o.z ?? 0.1), o.h); } return;
    case 'winged': for (const k of o.at) { const x = X(k); winged(q, m, x, o.y, D(x) + (o.z ?? 0.1), o.h); } return;
    case 'seated': for (const k of o.at) { const x = X(k); q.figure(m, x, o.y, D(x) + (o.z ?? 0.1), o.h, { seated: true }); } return;
    case 'text': {
      const x = X(o.at), z = D(x) + (o.z ?? 0.02);
      if (o.plate) { const w = o.s.length * o.h * 0.42 + o.h; q.box(o.plate, x - w, x + w, o.y - o.h * 0.4, o.y + o.h * 1.4, z, z + 0.06); }
      q.text(o.m ?? 'metal#d8ab3c', o.s, x, o.y, o.h, z + (o.plate ? 0.06 : 0), 0.05, 6.4, true);
      return;
    }
    case 'sign': { const x = X(o.at); hang(q, o.sign, x, o.y, D(x) + (o.z ?? 0)); return; }
    case 'awning': {
      const one = (x0: number, x1: number) => awning(q, o.awning, x0, x1, o.y, D((x0 + x1) / 2) + (o.z ?? 0));
      if (o.over) one(X(o.over[0]), X(o.over[1]));
      for (const k of o.at ?? []) one(X(k) - (o.w ?? 2) / 2, X(k) + (o.w ?? 2) / 2);
      return;
    }
    case 'flag': for (const k of o.at) { const x = X(k); flag(q, o.flag, x, o.y, D(x) + (o.z ?? 0)); } return;
    case 'banner': for (const k of o.at) { const x = X(k); banner(q, o.banner, x, o.y, D(x) + (o.z ?? 0)); } return;
    case 'shield': case 'rosette': case 'mask': case 'wreath':
      for (const k of o.at) {
        const x = X(k), z = D(x) + (o.z ?? 0.02);
        if (o.is === 'shield') shield(q, m, x, o.y, z, o.w, o.h);
        else if (o.is === 'rosette') rosette(q, m, x, o.y, z, o.w / 2);
        else if (o.is === 'mask') mask(q, m, x, o.y, z, o.h);
        else wreath(q, m, x, o.y, z, o.w / 2);
      }
      return;
    case 'frieze':
      each(o.over, (a, b, t) => {
        const [y0, y1] = o.y, h = y1 - y0, y = (y0 + y1) / 2, step = o.step ?? h * 1.7, n = Math.max(1, Math.round((b - a) / step)), z = o.z ?? 0;
        const at = (i: number) => a + ((i + 0.5) * (b - a)) / n;
        if (o.motif === 'tendril') tendril(t, m, a + 0.15, b - 0.15, y, h * 0.85, z);
        if (o.motif === 'waves') t.detail(h * 0.4, () => waves(t, m, a + 0.1, b - 0.1, y0, y1, z, 0.04));
        if (o.motif === 'rosettes') for (let i = 0; i < n; i++) stamp(t, `fr${m}${h}`, at(i), y, z, (g) => g.detail(0.1, () => rosette(g, m, 0, 0, 0, h * 0.4)));
        if (o.motif === 'panels') for (let i = 0; i < n; i++) panel(t, m, at(i) - ((b - a) / n) * 0.42, at(i) + ((b - a) / n) * 0.42, y0 + 0.04, y1 - 0.04, z, 0.06, 0.05);
        if (o.motif === 'triglyphs') for (let i = 0; i < n; i++) { stamp(t, `tg${m}${h}`, at(i), y0, z, (g) => { for (const s of [-1, 0, 1]) g.box(m, s * h * 0.23 - h * 0.085, s * h * 0.23 + h * 0.085, 0, h, 0, 0.07); g.box(m, -h * 0.36, h * 0.36, h * 0.9, h, 0, 0.1); }); if (i + 1 < n) stamp(t, `fr${m}${h * 0.7}`, (at(i) + at(i + 1)) / 2, y, z, (g) => g.detail(0.1, () => rosette(g, m, 0, 0, 0, h * 0.28))); }
        if (o.motif === 'flutes') t.detail(0.08, () => { for (let i = 0; i < n; i++) t.box(m, at(i) - step * 0.3, at(i) + step * 0.3, y0, y1, z, z + 0.05); });
      });
      return;
    case 'panel': for (const k of o.at) { const x = X(k); const t = new Part(); panel(t, m, x - o.w / 2, x + o.w / 2, o.y[0], o.y[1], 0, 0.07, o.d ?? 0.06); q.add(t, 0, 0, D(x)); } return;
    case 'atlantes':
      for (const [i, k] of o.at.entries()) {
        const x = X(k), z = D(x), h = o.y[1] - o.y[0];
        q.box(m, x - o.w / 2, x + o.w / 2, o.y[0], o.y[0] + h * 0.3, z, z + 0.42);
        q.run([[x - o.w / 2, z + 0.42], [x + o.w / 2, z + 0.42]], [[0, o.y[0]], [0.07, o.y[0]], [0.07, o.y[0] + 0.12], [0, o.y[0] + 0.2]], m);
        q.box(m, x - o.w * 0.4, x + o.w * 0.4, o.y[0] + h * 0.3, o.y[1], z, z + 0.1);
        caryatid(q, m, x, o.y[0] + h * 0.3, z + 0.24, h * 0.68, 0, i % 2 ? 1 : -1);
        q.box(m, x - o.w * 0.55, x + o.w * 0.55, o.y[1] - 0.1, o.y[1], z, z + 0.5);
      }
      return;
    case 'crystal': { const [a, b] = o.over.map(X); pieces[o.cage ? 'cage' : 'crystal'](q, { x0: a, x1: b, y: o.y, h: o.h, deep: o.deep, m }); return; }
    case 'shop': { const [a, b] = o.over.map(X), unit = o.unit?.map(X) as Pt2 | undefined; q.shop(o.kind, a, b, ...o.y, D((a + b) / 2) + (o.z ?? 0.03), { ...o, unit }); return; }
    case 'piece': pieces[o.name](q, { length: l.length, x0: X(o.at), x1: X(o.at), y: o.y, h: 0, deep: 0, m }); return;
  }
}

// ---------------------------------------------------------------- the whole

/** front of a house on its outline `ring`, clockwise on the map; `kind`: what facades.json calls the house */
export function drawFront(plan: FrontPlan, ring: Pt2[], toRing: (e: number) => number, kind?: BuildingArchetype, pieces: Pieces = defaultPieces): Part {
  return frontPart(plan.wall, () => drawLevels(plan, ring, toRing, kind, pieces));
}
function drawLevels(plan: FrontPlan, ring: Pt2[], toRing: (e: number) => number, kind: BuildingArchetype | undefined, pieces: Pieces): Part {
  const reveal = plan.reveal ?? (kind === 'palais' || kind === 'biedermeier' ? FLUSH : REVEAL);
  const p = new Part();
  const lines = layLines(plan, ring, toRing);
  const base = plan.rows.reduce((y, r) => Math.min(y, r.y[0]), Infinity);
  lines.forEach((l, i) => p.on(l.a, l.b, (q) => {
    plan.rows.forEach((r, k) => { const more = l.rows?.[k]; if (r.y[1] > plan.shop && (!r.lines || r.lines.includes(i))) storey(q, plan, l, r, more, r.y[0] === base ? plan.shop : r.y[0], reveal); });
  }));
  // underside where the front stands out over the shops
  for (const path of paths(lines)) if (lines.some((l) => l.sections.some((s) => s.d > 0.02))) p.run(path, [[-1.6, plan.shop], [0, plan.shop]], plan.wall);
  // where the attic stands free above the house it has a thickness and a back
  if (plan.back) for (const path of paths(lines, plan.back.line)) p.run(path, [[0, plan.top], [-0.45, plan.top], [-0.45, plan.top - plan.back.down]], plan.wall);
  for (const o of plan.members) member(p, plan, lines, o, pieces);
  plan.finish?.(p, lines);
  if (plan.drop) reachDown(p, ...plan.drop);
  preserveProfiles(p, plan.house);
  return p;
}

/** draws out all that lies below `top` so that what stood at 0 comes to `drop` metres below it */
function reachDown(p: Part, drop: number, top: number): void {
  // terrain.ts lets the foot of a house go down with the pavement by itself: all of it up to FOOT, less and less up to PLINTH
  const foot = PLINTH, bend = PLINTH - FOOT, k = drop / bend;
  for (let i = 1; i < p.pos.length; i += 3) {
    const y = p.pos[i];
    if (y >= top) continue;
    const to = y > 0 ? y * (1 + drop / top) - drop : y - drop;
    p.pos[i] = to >= foot ? to : to > foot - bend - drop ? (to + k * foot) / (1 + k) : to + drop;
  }
}

const skins = new Map<string, THREE.MeshStandardMaterial>();
/** wall and stone weather like the houses next door, paint and iron do not; panes mirror the house across the street */
function dress(kind: string, usual: () => THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  let m = skins.get(kind);
  if (m) return m;
  if (kind === '') mark((m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 })), 'G_PLASTER');
  else if (kind === 'dado' || kind.startsWith('dado-')) m = passageSurface(kind.slice(5), true);
  else if (kind.startsWith('passage-')) m = passageSurface(kind.slice(8));
  else if (kind === 'pendant') {
    m = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ffdd9e', emissiveIntensity: 1.35, roughness: 0.42 });
    mark(m, 'G_CLEAN', 'G_NO_SNOW');
  }
  else if (kind === 'terrazzo' || kind === 'teavault' || kind === 'teaglass' || kind === 'teastock') m = teaSurface(kind);
  else if (kind === 'sash') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  else if (kind === 'stain') {
    m = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    m.defines = { ...m.defines, USE_UV: '' };
    mark(m, 'G_CLEAN', 'G_NO_SNOW', 'G_STAIN');
  } else if (kind === 'clear') {
    // panes of a glass roof, seen from below and from above
    m = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.08, side: THREE.DoubleSide });
    mark(m, 'G_CLEAN');
  } else if (kind === 'iron') m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.25 });
  else m = usual();
  skins.set(kind, m);
  return m;
}

/** meshes of many fronts, one for each surface; `index`: number of the building */
export function frontMeshes(parts: Array<{ part: Part; index: number }>): { list: THREE.Mesh[]; lit: THREE.MeshStandardMaterial[] } {
  const none = { buildings: [] } as unknown as CityData;
  const lots = new Map<string, { mat: THREE.Material; fine: number; shadow: boolean; geos: THREE.BufferGeometry[] }>();
  const greens = new Greens();
  for (const { part, index } of parts) {
    for (const mesh of meshes(part, none, '', dress, { greens, index, front: true, paint: frontPaint })) {
      const g = mesh.geometry, fine = (mesh.userData.fine as number | undefined) ?? 0, mat = mesh.material as THREE.Material;
      if (mat.defines?.DADO !== undefined || mat.defines?.PASSAGE_LIGHT !== undefined || mat.defines?.TEA_GLASS !== undefined || mat.defines?.TEA_STOCK !== undefined) {
        const pos = g.getAttribute('position'), uv = new Float32Array(pos.count * 2);
        for (let i = 0; i < pos.count; i++) uv[2 * i + 1] = pos.getY(i);
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      }
      g.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(g.getAttribute('position').count).fill(index + 1), 1));
      const key = `${mat.uuid} ${fine}`;
      if (mat === skins.get('teaglass') || mat === skins.get('stain') || mat === skins.get('clear')) mesh.castShadow = false;
      const lot = lots.get(key);
      if (lot) lot.geos.push(g);
      else lots.set(key, { mat, fine, shadow: mesh.castShadow, geos: [g] });
    }
  }
  clearStamps();
  const list = [...lots.values()].map(({ mat, fine, shadow, geos }) => {
    const geo = geos.length > 1 ? mergeGeometries(geos) : geos[0];
    if (geos.length > 1) for (const g of geos) for (const a of Object.values(g.attributes)) free(a.array);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = 'front';
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    if (fine) mesh.userData.fine = fine;
    return mesh;
  });
  list.push(...greens.meshes(true));
  const shown = new Set(list.map((m) => m.material));
  return { list, lit: litSkins().filter((m) => shown.has(m)) };
}
