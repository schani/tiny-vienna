import type { Pt2 } from '../../../types';
import { Part, textWidth, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { bands, frame as panel, scroll } from '../../heroes/palaceKit';
import { blocks, stamp, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import type { DisplayTile } from '../../shopRooms';
import type { Place } from '../plan';
import { flatArch } from './josefsplatzPieces';

/** Ground floors, portals and roofs of the palaces in the Herrengasse and on the Freyung. They stand on the plane z = 0 of their front, x0 metres from its left end. */

type Kind = Exclude<DisplayTile, 'vacant'>;
export const IRON = 'iron#25272a', DARK = '#24221f', WOOD = 'sash#3a2f28', GLASS = '#33424a';

// ---------------------------------------------------------------- ground floor with courses of stone

export interface Hole extends Win {
  /** window, shop window, glazed door of a shop, door of wood, open way into the yard, slot of a cellar, nothing */
  as: 'sash' | 'shop' | 'glazed' | 'door' | 'way' | 'slot' | 'none';
  /** colour of its wood */
  m?: Mat;
  kind?: Kind;
  /** width of the moulded frame (0.18), 0: none; how far it stands out */
  ring?: number;
  out?: number;
  /** length of the wedges round an arch, 0: none */
  wedge?: number;
  /** half the width that wedges may take */
  half?: number;
  /** rise of a flat arch in a square opening */
  rise?: number;
  /** a ledge under it */
  sill?: boolean;
  cols?: number;
  rows?: number;
  /** iron bars before the glass */
  bars?: boolean;
  /** the arch over a door or a way is closed with wood or glass above this height */
  light?: 'wood' | 'glass';
  deep?: number;
  /** shop windows of one shop look into one room: from and to of the whole shop in metres, and its dice; without it every opening has a room of its own */
  unit?: [number, number];
  seed?: number;
  /** with `none`: the wall is cut open there all the same, a piece fills it */
  open?: boolean;
}
export interface Ground {
  length: number;
  top: number;
  wall: Mat;
  rough?: Mat;
  trim: Mat;
  /** height, projection and stone of the plinth */
  foot?: [number, number, Mat];
  /** height of a course and length of its blocks; 0: smooth wall */
  course?: number;
  len?: number;
  deep?: number;
  /** courses begin and end here */
  from?: number;
  to?: number;
  holes: Hole[];
}

/** the same paint lighter or darker */
const tone = (m: Mat, k: number): Mat => m.replace(/#([0-9a-f]{6})$/i, (_, h: string) => '#' + [0, 2, 4].map((i) => Math.min(255, Math.round(parseInt(h.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('')) as Mat;
/** what oak looks like after a century: oiled, varnished, bleached, stained; one of them for every gate, by its place and size */
const OLD_OAK: Mat[] = ['sash#4a3a2d', 'sash#5b4733', 'sash#3f352c', 'sash#665340', 'sash#4d3427', 'sash#38332d'];
/** leaves of wood: stiles and rails before dark joints, raised fields between them, face at z; `lo` to `hi`, two leaves from 1.5 m on */
export function leaves(q: Part, m0: Mat, x: number, w: number, lo: number, hi: number, z: number, glazed = false): void {
  const n = w > 1.35 ? 2 : 1, v = w / n, pick = Math.abs(Math.round(x * 37 + w * 113 + hi * 71)), m = m0 === 'sash#4a3426' ? OLD_OAK[pick % OLD_OAK.length] : m0, joint = tone(m, 0.42), field = tone(m, 1.12), four = pick % 3 === 0, st = 0.1, d = 0.035;
  q.flat(joint, x - w / 2, x + w / 2, lo, hi, z);
  const y0 = 0.22, h = hi - 0.1 - y0, cuts = four ? [0, 0.17, 0.5, 0.82, 1] : [0, 0.24, 0.68, 1];
  for (let i = 0; i < n; i++) {
    const a = x - w / 2 + i * v, b = a + v; for (const [l, r] of [[a, a + st], [b - st, b]]) q.box(m, l + 0.004, r - 0.004, lo, hi, z, z + d);
    q.box(m, a + st, b - st, lo, y0, z, z + d); q.box(tone(m, 0.85), a + 0.02, b - 0.02, lo, 0.16, z + d, z + d + 0.02);
    for (let k = 1; k < cuts.length; k++) {
      const l = y0 + h * cuts[k - 1], u = y0 + h * cuts[k] - 0.1; q.box(m, a + st, b - st, u, u + 0.1, z, z + d);
      if (glazed && k === cuts.length - 1) { q.pane({ x: (a + b) / 2, w: b - a - 2 * st, lo: l, hi: u }, z + 0.01, m, 2, 2, 0.045, GLASS); continue; }
      const g = Math.min(0.035, (u - l) * 0.15); q.box(m, a + st + g, b - st - g, l + g, u - g, z, z + 0.014); q.detail(0.06, () => q.box(field, a + st + g + 0.07, b - st - g - 0.07, l + g + 0.07, u - g - 0.07, z + 0.014, z + 0.034));
    }
  }
  if (n === 2) { q.box(m, x - 0.045, x + 0.045, lo, hi, z, z + 0.07); q.detail(0.06, () => { q.box(field, x - 0.06, x + 0.06, y0 + h * 0.62, y0 + h * 0.66, z, z + 0.085); q.box(field, x - 0.06, x + 0.06, hi - 0.12, hi - 0.05, z, z + 0.085); }); }
  q.detail(0.05, () => { const k = x + (n === 2 ? 0.13 : w * 0.38); q.box('metal#8f7a4c', k - 0.03, k + 0.03, 0.95, 1.25, z + d, z + d + 0.008); q.ball('metal#a8905a', [k, 1.1, z + 0.08], 0.035, 6); });
}

export const PASSAGE_PAVING = '#8d8779';

/** way through the house: vault, side walls, floor, and at its end the light of the yard behind a glazed door; from z0 back to z1 */
export function way(q: Part, x: number, w: number, spring: number, z0: number, z1: number, o: { m?: Mat; rise?: number; lamp?: boolean; yard?: boolean } = {}): void {
  const { m = '#b9ad97', rise = w / 2, lamp = true, yard = true } = o, half = w / 2, n = 12;
  const at = (k: number): Pt2 => { const a = (Math.PI * k) / n; return [x - Math.cos(a) * half, spring + Math.sin(a) * rise]; };
  q.quad(PASSAGE_PAVING, [x - half, 0.04, z0], [x + half, 0.04, z0], [x + half, 0.04, z1], [x - half, 0.04, z1], 0.75);
  q.quad(m, [x - half, -1, z0], [x - half, -1, z1], [x - half, spring, z1], [x - half, spring, z0], 0.62);
  q.quad(m, [x + half, -1, z1], [x + half, -1, z0], [x + half, spring, z0], [x + half, spring, z1], 0.62);
  q.curve(() => { for (let k = 0; k < n; k++) { const [a, b] = [at(k), at(k + 1)]; q.quad(m, [a[0], a[1], z0], [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], 0.5); } });
  // The vault is a single skin. Close the space above its haunches so
  // subpixel cracks between independently packed strips cannot see the sky.
  q.quad(m, [x-half,spring+rise+0.04,z0], [x-half,spring+rise+0.04,z1],
    [x+half,spring+rise+0.04,z1], [x+half,spring+rise+0.04,z0], 0.4);
  for (const s of [-1,1]) {
    const u = x + s*half;
    const a = s > 0 ? z1 : z0, b = s > 0 ? z0 : z1;
    q.quad(m, [u,spring,a], [u,spring,b], [u,spring+rise+0.04,b], [u,spring+rise+0.04,a], 0.4);
  }
  // ribs
  for (const t of [0.3, 0.62]) {
    const z = z0 + (z1 - z0) * t, d = 0.14;
    // The rib can be seen from either end of the passage, and from below.
    // Keep the same twelve spring points as the vault, even for a flat arch.
    const inner = ([u, v]: Pt2, depth: number): V3 => [x + (u - x) * (1 - d / half), v - Math.min(d, rise * 0.8) * (v - spring) / rise, depth];
    const rear = z - 0.4;
    for (let k = 0; k < n; k++) {
      const [a, b] = [at(k), at(k + 1)];
      q.quad(m, [...a, z], inner(a, z), inner(b, z), [...b, z], 0.6);
      q.quad(m, [...b, rear], inner(b, rear), inner(a, rear), [...a, rear], 0.6);
      q.quad(m, inner(a, z), inner(a, rear), inner(b, rear), inner(b, z), 0.5);
    }
    for (const e of [-1, 1]) q.box(m, Math.min(x + e * half, x + e * (half - d)), Math.max(x + e * half, x + e * (half - d)), 0.04, spring, rear, z, true, 0.62);
  }
  // Low garage portals cannot take a full suspended lantern.
  const crown = spring + rise, flush = crown < 3.45;
  const lightY = crown - (flush ? .105 : .89);
  if (!yard) q.flat(m, x - half, x + half, -1, spring + rise, z1, 0.45);
  if (yard) {
    const h = Math.min(spring + rise * 0.55, 3.4), v = Math.min(1.05, half * 0.62);
    const opening = { x, w: v * 2, lo: 0.06, hi: h, arch: true };
    q.wall(m, x-half, x+half, -1, spring+rise, [opening], z1, 0.1);
    for (const s of [-1, 1]) {
      const u = x+s*0.09;
      for (const y of [1.03, 1.33]) q.box(IRON, u-0.015, u+0.015, y, y+0.03, z1+0.03, z1+0.13);
      q.box('metal#967148', u-0.018, u+0.018, 1.03, 1.36, z1+0.13, z1+0.16);
    }
    q.vestibule(opening, z1+0.03, 'sash#2c2a28', 0, lamp ? [x, lightY, z0+(z1-z0)*0.4] : undefined);
  }
  if (lamp) q.detail(0.12, () => {
    const y = spring + rise - 0.95, z = z0 + (z1 - z0) * 0.4;
    if (flush) {
      q.lathe(IRON, [[.16,crown-.09],[.19,crown-.085],[.19,crown+.01]], x,z,12);
      q.lathe('glow#ffedcd', [[0,crown-.12],[.15,crown-.115],[.17,crown-.085]], x,z,12);
      return;
    }
    q.limb(IRON, [x, y + 0.34, z], [x, spring + rise, z], 0.012, 0.012, 4);
    q.lathe('glow#ffdca0', [[0.1, y - 0.08], [0.15, y + 0.2]], x, z, 6); q.lathe(IRON, [[0.14, y + 0.197], [0.17, y + 0.197], [0.17, y + 0.21], [0.05, y + 0.34], [0, y + 0.34]], x, z, 6); q.lathe(IRON, [[0, y - 0.16], [0.11, y - 0.08], [0.095, y - 0.075]], x, z, 6);
  });
}

/** iron bars before a window */
function grille(q: Part, w: Win, z: number): void {
  const half = w.w / 2, top = (x: number) => (w.arch ? w.hi - half + Math.sqrt(Math.max(0, half * half - (x - w.x) ** 2)) : w.hi);
  q.detail(0.035, () => {
    const n = Math.max(3, Math.round(w.w / 0.2));
    for (let i = 1; i < n; i++) { const x = w.x - half + (w.w * i) / n; q.box(IRON, x - 0.012, x + 0.012, w.lo, top(x), z, z + 0.024); }
    const rows = Math.max(2, Math.round((w.hi - w.lo) / 0.5));
    for (let i = 1; i < rows; i++) { const y = w.lo + ((w.hi - w.lo) * i) / rows, c = w.arch && y > w.hi - half ? Math.sqrt(Math.max(0, half * half - (y - w.hi + half) ** 2)) : half; q.box(IRON, w.x - c, w.x + c, y - 0.014, y + 0.014, z + 0.02, z + 0.04); }
  });
}

/** what closes an opening, and the mouldings round it */
export function opening(q: Part, o: Hole, trim: Mat, z = 0): void {
  const { x, w, lo, hi, as, arch, m = WOOD, rise = 0 } = o, half = w / 2, spring = arch ? hi - half : hi, ring = o.ring ?? 0.18, d = o.out ?? 0.09;
  if (as === 'slot') { q.flat(DARK, x - half, x + half, lo, hi, z - 0.2); q.detail(0.04, () => { for (let i = 1; i < 6; i++) q.box(IRON, x - half + (w * i) / 6 - 0.012, x - half + (w * i) / 6 + 0.012, lo, hi, z - 0.06, z - 0.03); }); return; }
  if (as === 'sash') { q.casement({ x, w, lo, hi, arch }, z - 0.24, m, o.cols ?? 2, o.rows ?? 0, GLASS); if (arch && o.rows) { const c = hi - half, n = o.cols ?? 2; q.box(m, x - half, x + half, c - 0.065, c + 0.065, z - 0.24, z - 0.14); for (let k = 1; k < n; k++) { const u = -half + (k * w) / n; q.box(m, x + u - 0.04, x + u + 0.04, c, c + Math.sqrt(half * half - u * u) - 0.05, z - 0.24, z - 0.17); } } if (o.bars) grille(q, o, z - 0.09); }
  if (as === 'shop' || as === 'glazed') q.shop(o.kind ?? 'fashion', x - half, x + half, lo, hi, z - 0.2, { frame: m, door: as === 'glazed', unit: o.unit ?? [x - half, x + half], seed: o.seed, arch: arch ? half : 0 });
  if (as === 'door' || as === 'way') {
    const beam = arch ? spring : hi - Math.max(rise, 0) - (o.light ? 0.75 : 0), closed = arch || o.light;
    if (as === 'door') leaves(q, m, x, w, -0.05, closed ? beam - 0.1 : hi, z - 0.28);
    if (closed) {
      q.box(m, x - half, x + half, beam - 0.14, beam + 0.06, z - 0.34, z - 0.18, as === 'way');
      if (o.light === 'glass') q.pane(arch ? { x, w, lo: beam, hi, arch } : { x, w, lo: beam, hi }, z - 0.28, m, arch ? 3 : 3, 0, 0.06, GLASS);
      else if (o.light === 'wood' || as === 'door') { if (arch) q.arc(m, x, spring, 0, half, z - 0.3, z - 0.28, 0, Math.PI, 16); else q.flat(m, x - half, x + half, beam, hi, z - 0.28); }
    }
    if (as === 'way') way(q, x, w, arch ? spring : hi - rise, z - 0.3, z - (o.deep ?? 7), { rise: arch ? half : Math.max(rise, 0.05) });
  }
  if (rise) flatArch(q, trim, x, half, hi, rise, z - 0.2, z + (ring ? d : 0));
  if (ring) {
    if (arch) { q.arc(trim, x, spring, half, half + ring * 0.6, z, z + d * 0.55, 0, Math.PI, 18); q.arc(trim, x, spring, half + ring * 0.6, half + ring, z, z + d, 0, Math.PI, 18); }
    else { q.box(trim, x - half - ring, x + half + ring, hi, hi + ring, z, z + d); }
    for (const e of [-1, 1]) for (const [a, b, t] of [[half, half + ring * 0.6, d * 0.55], [half + ring * 0.6, half + ring, d]]) q.box(trim, e < 0 ? x - b : x + a, e < 0 ? x - a : x + b, lo, arch ? spring : hi, z, z + t);
  }
  if (o.sill) q.run([[x - half - ring - 0.07, z], [x + half + ring + 0.07, z]], [[0, lo - 0.17], [0.1, lo - 0.15], [0.17, lo - 0.06], [0.17, lo], [0, lo + 0.02]], trim);
}

/** the whole ground floor: wall with its openings, courses cut out round them, plinth */
export function ground(q: Part, o: Ground): void {
  const { length: L, top, wall, trim, holes, rough = wall, foot, course = 0.45, len = 0.95, deep = 0.05 } = o, solid = holes.filter((h) => h.as !== 'none');
  // slots lie under other openings: a strip of their own
  const low = solid.filter((h) => h.as === 'slot'), rest = holes.filter((h) => h.as !== 'slot' && (h.as !== 'none' || h.open)), cut = low.length ? Math.max(...low.map((h) => h.hi)) + 0.04 : -1;
  const parts = rest.map((h): Win => ({ x: h.x, w: h.w, lo: h.lo, hi: h.hi, arch: h.arch }));
  if (low.length) q.wall(wall, 0, L, -1, cut, [...low, ...parts.filter((h) => h.lo < cut).map((h) => ({ ...h, hi: 9, arch: false }))], 0, 0.34);
  q.wall(wall, 0, L, cut, top, parts, 0, 0.34);
  if (course) {
    const a0 = o.from ?? foot?.[0] ?? 0, b0 = o.to ?? top;
    const wins = holes.filter((h) => !h.arch && h.as !== 'slot').map((h): Win => { const r = (h.ring ?? 0.18) + 0.01; return { x: h.x, w: h.w + 2 * r, lo: h.lo - (h.sill ? 0.17 : 0), hi: h.hi + r }; });
    const arches = holes.filter((h) => h.arch).map((h) => ({ x: h.x, y: h.hi - h.w / 2, r: h.w / 2 + (h.ring ?? 0.18) + 0.01, lo: h.lo - (h.sill ? 0.17 : 0), h }));
    // under the sill of an arched window the courses go on
    for (const c of arches) if (c.lo > a0 + 0.2) wins.push({ x: c.x, w: c.r * 2, lo: c.lo, hi: c.y });
    const rows = Math.max(1, Math.round((b0 - a0) / course)), s = (b0 - a0) / rows;
    for (let i = 0; i < rows; i++) {
      const [y0, y1] = [a0 + i * s, a0 + (i + 1) * s], mid = (y0 + y1) / 2;
      blocks(q, rough, 0.01, L - 0.01, y0, y1, s, 0, deep, { wins, len, shift: i % 2, arches: arches.filter((c) => mid > c.y - s * 0.5 || c.lo <= a0 + 0.2).map((c) => ({ x: c.x, y: c.y, r: c.r + (mid > c.y ? (c.h.wedge ?? 0) : 0) })) });
    }
    for (const c of arches) if (c.h.wedge) { voussoirs(q, rough, c.x, c.y, c.r, c.r + c.h.wedge, c.h.w > 2.2 ? 6 : 4, 0, deep, c.h.half ?? 99, 0.13); const t = (a: number, r: number): Pt2 => [c.x + Math.sin(a) * r, c.y + Math.cos(a) * r]; q.prism(trim, [t(-0.12, c.r - 0.03), t(0.12, c.r - 0.03), t(0.16, c.r + c.h.wedge + 0.06), t(-0.16, c.r + c.h.wedge + 0.06)], 0, deep + 0.07); }
  }
  if (foot) {
    const [h, d, m] = foot, gaps = [...holes.filter((c) => c.lo < h - 0.05 && c.as !== 'slot').map((c): Pt2 => [c.x - c.w / 2 - (c.ring ?? 0.18), c.x + c.w / 2 + (c.ring ?? 0.18)]), [L, L] as Pt2].sort((a, b) => a[0] - b[0]);
    let x = 0;
    for (const [a, b] of gaps) {
      if (a - x > 0.04) {
        let s = x;
        for (const c of [...low.filter((v) => v.x > x && v.x < a).sort((u, v) => u.x - v.x), null]) { const e = c ? c.x - c.w / 2 : a; q.box(m, s, e, -1, h - 0.06, 0, d); if (c) { q.box(m, e, e + c.w, -1, c.lo, 0, d); q.box(m, e, e + c.w, c.hi, h - 0.06, 0, d); s = e + c.w; } }
        q.run([[x, 0], [a, 0]], [[d, h - 0.06], [d, h - 0.02], [d * 0.4, h + 0.02], [0, h + 0.02]], m);
      }
      x = Math.max(x, b);
    }
  }
  for (const h of solid) opening(q, h, trim);
}

// ---------------------------------------------------------------- mouldings that several palaces share

/** straight hood on two scrolled brackets over a window with half width `half`: frieze from y0, slab up to y1 */
export function hood(q: Part, m: Mat, half: number, y0: number, y1: number, o: { out?: number; gable?: number; scrolls?: boolean; w?: number } = {}): void {
  const { out = 0.34, gable = 0, scrolls = true, w = 0.2 } = o, slab = Math.min(0.26, (y1 - y0) * 0.45), t = y1 - slab, e = half + 0.24;
  q.box(m, -half - 0.02, half + 0.02, y0, t, 0, 0.05);
  if (scrolls) for (const s of [-1, 1]) scroll(q, m, s * (half + 0.02), y0 - 0.24, t, 0.03, out * 0.75, w);
  const p: Pt2[] = [[0, t], [out * 0.5, t + 0.01], [out * 0.62, t + slab * 0.3], [out * 0.9, t + slab * 0.45], [out, t + slab * 0.75], [out, y1 - 0.02], [0, y1 + 0.03]];
  q.run([[-e, 0], [e, 0]], p, m);
  if (gable) for (const s of [-1, 1]) q.prism(m, ((o: Pt2[]) => (s > 0 ? o : o.reverse()))([[s * (e + 0.02), y1 - 0.02], [s * (e + 0.02), y1 + 0.13], [0, y1 + gable + 0.13], [0, y1 + gable - 0.02]]), 0, out + 0.03);
  if (gable) q.prism(m, [[-e, y1 - 0.02], [e, y1 - 0.02], [0, y1 + gable]], 0, 0.06);
}
/** sill on two small brackets */
export function sill(q: Part, m: Mat, half: number, y: number, h = 0.42, w = 0.2): void {
  q.run([[-half - 0.3, 0], [half + 0.3, 0]], [[0, y - 0.16], [0.16, y - 0.15], [0.24, y - 0.06], [0.24, y], [0, y + 0.02]], m);
  for (const s of [-1, 1]) scroll(q, m, s * (half + 0.06), y - 0.14 - h, y - 0.15, 0, 0.17, w);
  q.box(m, -half + 0.1, half - 0.1, y - 0.36, y - 0.16, 0, 0.05);
}
/** dormer with a gable of stone or sheet, front at z = 0, its foot at y = 0 */
export function dormer(q: Part, o: { w: number; h: number; back: number; wall: Mat; roof: Mat; sash: Mat; gable?: number; rows?: number }): void {
  const { w, h, back, wall, roof, sash, gable = w * 0.26 } = o, half = w / 2, e = half + 0.1;
  q.box(wall, -half, half, -0.6, h, -back, 0);
  q.pane({ x: 0, w: w - 0.44, lo: 0.24, hi: h - 0.12 }, 0.015, sash, 2, o.rows ?? 3, 0.06, GLASS);
  q.run([[-half, -back], [-half, 0], [half, 0], [half, -back]], [[0, h - 0.02], [0.1, h + 0.04], [0.12, h + 0.12], [0, h + 0.12]], wall);
  q.prism(wall, [[-half, h + 0.1], [half, h + 0.1], [0, h + 0.1 + gable]], -0.2, 0);
  for (const s of [-1, 1]) {
    const [a, b]: Pt2[] = [[s * (e + 0.04), h + 0.1], [0, h + 0.14 + gable]], c: V3[] = [[a[0], a[1], 0.14], [a[0], a[1], -back], [b[0], b[1], -back], [b[0], b[1], 0.14]];
    q.quad(roof, ...((s > 0 ? c : c.reverse()) as [V3, V3, V3, V3]));
    const f: V3[] = [[a[0], a[1] - 0.09, 0.14], [a[0], a[1], 0.14], [b[0], b[1], 0.14], [b[0], b[1] - 0.09, 0.14]];
    q.quad(wall, ...((s > 0 ? f : f.reverse()) as [V3, V3, V3, V3]));
  }
}
/** letters around x, as large as `h` or as wide as the place allows; y is their middle */
export const letters = (q: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, wide = 99, d = 0.03, serif = true): void => { const k = h * Math.min(1, wide / textWidth(s, h, 6.4)); q.text(m, s, x, y - k / 2, k, z, d, 6.4, serif); };
/** lantern of the city on a wrought arm */
export function lantern(q: Part, x: number, y: number, z = 0): void {
  stamp(q, 'hg lantern', x, y, z, (p) => {
    p.box(IRON, -0.06, 0.06, -0.3, 0.1, 0, 0.04); p.limb(IRON, [0, 0, 0.02], [0, 0.02, 0.62], 0.02, 0.02, 5);
    const c = Array.from({ length: 8 }, (_, i): V3 => { const a = (i / 7) * Math.PI; return [0, -0.14 + Math.cos(a) * 0.13, 0.2 + Math.sin(a) * 0.2 + i * 0.018]; });
    for (let i = 0; i < 7; i++) p.limb(IRON, c[i], c[i + 1], 0.014, 0.014, 4);
    p.lathe('glow#e6dcc0', [[0.1, 0.12], [0.19, 0.56]], 0, 0.62, 6); p.lathe(IRON, [[0.02, 0], [0.05, 0.05], [0.12, 0.12]], 0, 0.62, 6);
    p.lathe(IRON, [[0.23, 0.55], [0.22, 0.6], [0.1, 0.72], [0.1, 0.78], [0.02, 0.88], [0, 0.98]], 0, 0.62, 8);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.limb(IRON, [Math.sin(a) * 0.1, 0.12, 0.62 + Math.cos(a) * 0.1], [Math.sin(a) * 0.19, 0.56, 0.62 + Math.cos(a) * 0.19], 0.01, 0.01, 4); }
  });
}
/** a strip of the front with several things, drawn from its left end */
export const from = (draw: (q: Part) => void) => (p: Part, { x0 }: Place): void => { const q = new Part(); draw(q); p.add(q, x0, 0, 0); };
/** one thing at each place, drawn once */
export const each = (p: Part, key: string, at: number[], draw: (q: Part) => void): void => { for (const x of at) stamp(p, `hg ${key}`, x, 0, 0, draw); };

// ---------------------------------------------------------------- Herrengasse 21, Palais Trauttmansdorff

export const TRAUT = { wall: '#d8d3ca', trim: '#d5cfc4', rough: '#cdc6b9', foot: '#b9b1a3', sash: 'sash#a9b9c4', left: [0.266, 0.526, 0.796], right: [0.214, 0.505, 0.785] } as const;
const T = TRAUT, TW = 1.46;
const trautSide = (length: number, at: readonly number[], shops: Array<{ as: Hole['as']; kind: Kind }>, end: Pt2) => from((q) => {
  bands(q, T.wall, end[0], end[1], 5.4, 14.3, 0, 0.045, 0.31, [], 0.035);
  const X = at.map((t) => t * length);
  ground(q, {
    length, top: 4.8, wall: T.wall, rough: T.rough, trim: T.trim, foot: [0.92, 0.07, T.foot], course: 0.385, len: 0.72, deep: 0.045,
    holes: X.flatMap((x, i): Hole[] => [{ x, w: 1.42, lo: shops[i].as === 'glazed' ? 0.05 : 0.95, hi: 3.55, as: shops[i].as, kind: shops[i].kind, m: 'sash#26211e', ring: 0.17, sill: shops[i].as !== 'glazed' }, ...(shops[i].as === 'glazed' ? [] : [{ x: x + 0.1, w: 0.95, lo: 0.24, hi: 0.66, as: 'slot' } as Hole])]),
  });
  each(q, 'traut low', X, (p) => { hood(p, T.trim, 0.86, 3.74, 4.24, { out: 0.36, scrolls: false }); p.run([[-1.1, 0], [1.1, 0]], [[0.36, 4.21], [0.4, 4.22], [0.4, 4.25], [0, 4.34]], 'metal#8d9296'); });
  each(q, 'traut 1', X, (p) => { hood(p, T.trim, TW / 2 + 0.17, 9.2, 9.98, { w: 0.24 }); });
  each(q, 'traut 2', X, (p) => { hood(p, T.trim, TW / 2 + 0.14, 13.72, 14.4, { out: 0.3, w: 0.2 }); sill(p, T.trim, TW / 2 + 0.1, 11.5, 0.42, 0.2); });
});
/** the middle: a gate under a flat round arch between pilasters, which carry a ledge */
const trautMiddle = from((q) => {
  const L = 4.78, x = L / 2, half = 1.6, spring = 3.95, m = T.trim;
  q.wall(T.wall, 0, L, -1, 5.7, [{ x, w: half * 2, lo: -1, hi: 4.78 }], 0, 0.34);
  flatArch(q, m, x, half, 4.78, 0.83, -0.34, 0.06);
  way(q, x, half * 2, spring, -0.3, -9, { rise: 0.83, m: '#c4b89f' });
  // the wood that fills the arch, with the number on it
  const c = 'sash#2b2523'; q.box(c, x - half, x + half, 3.74, 4.0, -0.3, -0.16); q.box(c, x - half, x + half, 3.9, 4.78, -0.32, -0.24);
  panel(q, c, x - 0.95, x - 0.3, 4.08, 4.5, -0.24, 0.05, 0.03); panel(q, c, x + 0.3, x + 0.95, 4.08, 4.5, -0.24, 0.05, 0.03);
  q.box('#f0ede4', x - 0.17, x + 0.17, 4.14, 4.42, -0.24, -0.2); q.text('#2a2826', '21', x, 4.19, 0.19, -0.198, 0, 6.4, true);
  // the two leaves stand open against the walls
  for (const e of [-1, 1]) { q.box(c, Math.min(x + e * half, x + e * (half - 0.09)), Math.max(x + e * half, x + e * (half - 0.09)), 0.04, 3.74, -1.75, -0.3); }
  // inner posts with caps, archivolt, keystone
  const r = (half * half + 0.83 * 0.83) / (2 * 0.83), a = Math.asin(half / r);
  q.arc(m, x, 4.78 - r, r, r + 0.13, 0, 0.1, Math.PI / 2 - a, Math.PI / 2 + a, 18); q.arc(m, x, 4.78 - r, r + 0.13, r + 0.26, 0, 0.16, Math.PI / 2 - a, Math.PI / 2 + a, 18);
  q.prism(m, [[x - 0.13, 4.72], [x + 0.13, 4.72], [x + 0.2, 5.24], [x - 0.2, 5.24]], 0, 0.26);
  for (const e of [-1, 1]) {
    const f = (u: number, v: number): Pt2 => (e < 0 ? [x - v, x - u] : [x + u, x + v]);
    q.box(m, ...f(half, half + 0.27), 0.9, 3.8, 0, 0.12); q.run([f(half - 0.03, half + 0.3)].map(([u, v]): Pt2[] => [[u, 0], [v, 0]])[0], [[0, 3.74], [0.14, 3.76], [0.2, 3.86], [0.2, 3.94], [0, 3.97]], m);
    // pilaster on a high block
    const [u, v] = f(half + 0.27, half + 0.79);
    q.box(T.foot, ...f(half, half + 0.82), -1, 1.36, 0, 0.36); q.run([[u - 0.03, 0], [v + 0.03, 0]], [[0.36, 1.3], [0.4, 1.32], [0.4, 1.4], [0.3, 1.46], [0.3, 1.56], [0, 1.58]], m);
    q.box(m, u, v, 1.5, 5.3, 0, 0.26); q.box(m, u + 0.09, v - 0.09, 1.7, 4.7, 0.26, 0.285);
    q.run([[u - 0.02, 0], [v + 0.02, 0]], [[0.26, 4.78], [0.3, 4.8], [0.3, 4.92], [0.36, 5.02], [0.42, 5.1], [0.42, 5.18], [0.28, 5.24], [0.28, 5.74], [0, 5.76]], m);
  }
  // ledge, broken forward over the pilasters
  const p: Pt2[] = [[0, 0], [0, 0.3], [0.72, 0.3], [0.72, 0.1], [L - 0.72, 0.1], [L - 0.72, 0.3], [L, 0.3], [L, 0]];
  q.run(p, [[0, 5.7], [0.06, 5.72], [0.1, 5.84], [0.22, 5.92], [0.3, 6.04], [0.3, 6.14], [0, 6.2]], m); q.run(p, [[0.3, 6.13], [0.33, 6.14], [0.33, 6.17], [0, 6.24]], 'metal#7f8488');
  stamp(q, 'traut gable', x, 0, 0, (g) => {
    hood(g, m, TW / 2 + 0.17, 9.2, 9.82, { gable: 0.5, w: 0.24, out: 0.4 });
    // arms in gilt before the gable: two shields under a crown, a cloak that falls beside them
    const gold = 'metal#c79a3a', z = 0.44;
    for (const s of [-1, 1]) { g.ball(gold, [s * 0.13, 9.72, z], [0.15, 0.22, 0.07], 8); g.detail(0.08, () => { for (let i = 0; i < 6; i++) g.ball(gold, [s * (0.34 + 0.05 * Math.sin(i * 1.3)), 10.04 - i * 0.13, z - 0.02], [0.09, 0.1, 0.07], 6); }); }
    g.arc(gold, 0, 9.72, 0.33, 0.41, z - 0.06, z + 0.02, 0, Math.PI, 14); g.box(gold, -0.2, 0.2, 10.1, 10.17, z - 0.04, z + 0.06); g.detail(0.08, () => { for (let i = -2; i < 3; i++) g.ball(gold, [i * 0.09, 10.26 - Math.abs(i) * 0.02, z], 0.05, 6); }); g.ball(gold, [0, 10.36, z], 0.05, 6);
  });
  stamp(q, 'traut top', x, 0, 0, (g) => { hood(g, m, TW / 2 + 0.14, 13.72, 14.4, { out: 0.3 }); sill(g, m, TW / 2 + 0.1, 11.5); });
});
export const trauttmansdorff = {
  herrengasseTrautCheek: (p: Part): void => p.flat(T.wall, 0, 0.35, -1, 5.75, 0),
  herrengasseTrautLeft: trautSide(11.45, T.left, [{ as: 'glazed', kind: 'optician' }, { as: 'shop', kind: 'optician' }, { as: 'shop', kind: 'optician' }], [0, 0.85]),
  herrengasseTrautMiddle: trautMiddle,
  herrengasseTrautRight: trautSide(11.34, T.right, [{ as: 'shop', kind: 'fashion' }, { as: 'glazed', kind: 'fashion' }, { as: 'shop', kind: 'fashion' }], [10.49, 11.34]),
  herrengasseTrautLantern: (p: Part, { x0, y }: Place): void => lantern(p, x0, y),
  herrengasseTrautDormer: (p: Part, { x0, y }: Place): void => stamp(p, 'traut dormer', x0, y, -0.2, (q) => dormer(q, { w: 1.55, h: 1.5, back: 2.6, wall: T.wall, roof: 'metal#6e7274', sash: T.sash })),
};
