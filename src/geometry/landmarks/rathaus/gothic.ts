import { offset, Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { Tracery, type Bar } from '../../heroes/domTracery';
import type { Pt2 } from '../../../types';

/**
 * Gothic members of the Rathaus for the landmark kit: pointed openings, tracery, crockets, pinnacles, parapets.
 * Fronts are drawn with x to the right, y up and z out of the wall.
 */
export const STONE: Mat = 'ashlar#d2c4a5';
export const BED: Mat = 'limestone#655b4d';
export const CARVED: Mat = '#d2c5a8';
export const PALE: Mat = '#dad0bd';
export const SHADE: Mat = '#b7a88a';
export const SHAFT: Mat = '#d6c6a4';
export const WOOD: Mat = '#74402a';
export const SLATE: Mat = 'tile#666a70';
export const ZINC: Mat = 'seam#8f9ea3';
export const LEAD: Mat = '#7d8d96';
export const IRON: Mat = '#2f3740';
export const COPPER: Mat = '#6ea38c';
export const DARK: Mat = '#2b2723';

export const noise = (a: number, b = 0) => {
  const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453;
  return k - Math.floor(k);
};
/** bays are drawn once and repeated; drawn anew with another seed they get other rooms and lit windows */
let seed = 0;
export const reseed = (n: number) => { seed = n; };

/** opening: middle, width, sill, springing, crown. Crown = springing: straight lintel; half a width above it: round; higher: pointed */
export interface Op { x: number; w: number; lo: number; sp: number; hi: number }
export const op = (x: number, w: number, lo: number, hi: number, rise = w * 0.62): Op => ({ x, w, lo, hi, sp: hi - rise });

/** head of an opening from the left springing to the right one, n pieces a side */
export function head(o: Op, n = 4): Pt2[] {
  const [h, r] = [o.w / 2, o.hi - o.sp];
  if (r < 1e-3) return [[o.x - h, o.sp], [o.x + h, o.sp]];
  if (r < h * 0.98) {
    const R = (h * h + r * r) / (2 * r);
    const a = Math.asin(h / R);
    return Array.from({ length: 2 * n + 1 }, (_, i): Pt2 => { const t = -a + (a * i) / n; return [o.x + Math.sin(t) * R, o.hi - R + Math.cos(t) * R]; });
  }
  const R = (h * h + r * r) / (2 * h);
  const a = Math.asin(Math.min(1, r / R));
  const left = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (a * i) / n; return [o.x - h + R - Math.cos(t) * R, o.sp + Math.sin(t) * R]; });
  return [...left, ...left.slice(0, -1).reverse().map(([x, y]): Pt2 => [2 * o.x - x, y])];
}
/** up the left jamb, over and down the right one */
export const outline = (o: Op, n = 4, lo = o.lo): Pt2[] => [[o.x - o.w / 2, lo], ...head(o, n), [o.x + o.w / 2, lo]];

/** moulding carried along a path in the plane of the wall; profile [away from the opening, z] from the inside out */
export function sweep(p: Part, m: Mat, path: Pt2[], prof: Pt2[], closed = false, width = 0) {
  const rows = prof.map(([d, z]) => offset(path, d, closed).map(([x, y]): V3 => [x, y, z]));
  const n = closed ? path.length : path.length - 1;
  const draw = () => p.curve(() => {
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < n; i++) {
        const k = (i + 1) % path.length;
        p.quad(m, rows[j][i], rows[j][k], rows[j + 1][k], rows[j + 1][i]);
      }
  });
  if (width) p.detail(width, draw);
  else draw();
}

/** wall with openings side by side and their reveals; `floor` leaves out sills below it */
export function wall(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, ops: Op[] = [], z = 0, depth = 0.3, n = 4, rev: Mat = CARVED) {
  let x = x0;
  for (const o of [...ops].sort((a, b) => a.x - b.x)) {
    const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
    p.flat(m, x, l, y0, y1, z);
    p.flat(m, l, r, y0, o.lo, z);
    const h = head(o, n);
    for (let i = 0; i + 1 < h.length; i++) if (Math.min(h[i][1], h[i + 1][1]) < y1) p.quad(m, [...h[i], z], [...h[i + 1], z], [h[i + 1][0], y1, z], [h[i][0], y1, z]);
    if (depth) {
      const b = z - depth;
      const lo = Math.max(o.lo, y0);
      p.quad(rev, [l, lo, z], [l, lo, b], [l, o.sp, b], [l, o.sp, z], 0.86);
      p.quad(rev, [r, lo, b], [r, lo, z], [r, o.sp, z], [r, o.sp, b], 0.86);
      if (o.lo > y0) p.quad(rev, [l, lo, z], [r, lo, z], [r, lo, b], [l, lo, b]);
      p.curve(() => { for (let i = 0; i + 1 < h.length; i++) p.quad(rev, [...h[i], b], [...h[i + 1], b], [...h[i + 1], z], [...h[i], z], 0.76); });
    }
    x = r;
  }
  p.flat(m, x, x1, y0, y1, z);
}

const ROOMS = 256 / 272;
/** glass with a room behind it, wooden frame, transom and meeting stile */
export function glaze(p: Part, o: Op, z: number, frame: Mat = WOOD, s: { bar?: number; mull?: boolean; transom?: number; n?: number; box?: Op; lit?: number; glass?: string } = {}) {
  const bar = s.bar ?? 0.07;
  const box = s.box ?? o;
  const pick = noise(box.x * 3.1 + seed * 7.7, box.lo + z);
  const room = Math.floor(noise(box.x * 1.7 + seed * 3.3, box.lo + 5) * 16);
  const m = `${pick < (s.lit ?? 0.42) ? 'warm' : 'glass'}${s.glass ?? '#3a4a54'}`;
  const uv = ([x, y]: Pt2): number[] => [((room % 8) + 0.02 + 0.96 * Math.min(1, Math.max(0, (x - box.x) / box.w + 0.5))) / 8, ROOMS * (1 - ((room >> 3) + 0.98 - 0.96 * Math.min(1, Math.max(0, (y - box.lo) / (box.hi - box.lo)))) / 2) + 1 - ROOMS];
  const t = (a: Pt2, b: Pt2, c: Pt2) => {
    p.rooms[p.tint.length] = [...uv(a), ...uv(b), ...uv(c)];
    p.tri(m, [...a, z], [...b, z], [...c, z]);
  };
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  t([l, o.lo], [r, o.lo], [r, o.sp]);
  t([l, o.lo], [r, o.sp], [l, o.sp]);
  const h = head(o, s.n ?? 3);
  for (let i = 0; i + 1 < h.length; i++) if (o.hi > o.sp + 0.01) t([o.x, o.sp], h[i + 1], h[i]);
  const f = z + 0.05;
  p.detail(bar, () => {
    sweep(p, frame, outline(o, s.n ?? 3), bar < 0.075 ? [[-bar * 1.2, z], [0, f]] : [[-bar, z], [-bar, f], [0, f]], true);
    const level = (y: number, w: number) => {
      p.flat(frame, l + bar, r - bar, y - w / 2, y + w / 2, f);
    };
    const at = s.transom ?? (o.hi > o.sp + 0.01 ? o.sp : o.lo + (o.hi - o.lo) * 0.7);
    if (at > o.lo) level(at, bar * 1.2);
    if (s.mull !== false) p.flat(frame, o.x - bar * 0.6, o.x + bar * 0.6, o.lo + bar, at > o.lo ? at : o.hi - bar, f + 0.015);
  });
}

/** straight moulding [out, y] in front of the wall, no ends */
export function mould(p: Part, m: Mat, x0: number, x1: number, prof: Pt2[], z = 0) {
  for (let i = 0; i + 1 < prof.length; i++) {
    const [[a, y], [b, w]] = [prof[i], prof[i + 1]];
    p.quad(m, [x0, y, z + a], [x1, y, z + a], [x1, w, z + b], [x0, w, z + b]);
  }
}
/** the usual ledge: hollow below, face, sloped top */
export const ledge = (y: number, h: number, out: number): Pt2[] => [[0, y], [out * 0.3, y + h * 0.12], [out * 0.45, y + h * 0.35], [out * 0.9, y + h * 0.5], [out, y + h * 0.55], [out, y + h * 0.8], [0, y + h]];

/** stone bars after centre lines */
export function bars(p: Part, m: Mat, list: Bar[], x: number, y: number, z: number, both = false, k = 1) {
  // simple: two faces that meet in an edge, for tracery seen from one side only
  for (const b of list) {
    const pts = b.p.map(([u, v]): Pt2 => [x + u * k, y + v * k]);
    const [w, d] = [(b.w * k) / 2, (b.d * k) / 2];
    const shut = pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 1e-4;
    const path = shut ? pts.slice(0, -1) : pts;
    const prof: Pt2[] = w < 0.055 ? [[-w, z - d], [-w * 0.4, z + d], [w * 0.4, z + d], [w, z - d]] : [[-w, z - d], [-w, z + d * 0.4], [-w * 0.35, z + d], [w * 0.35, z + d], [w, z + d * 0.4], [w, z - d]];
    sweep(p, m, path, both ? [[-w, z - d], [-w * 0.3, z + d], [w, z - d]] : prof, shut, w * 2);
  }
}

/** surface of revolution with exactly so many sides: for slender things that come by the thousand */
export function turn(p: Part, m: Mat, prof: Pt2[], x: number, z: number, seg: number, a0 = 0, a1 = Math.PI * 2) {
  const q = ([r, y]: Pt2, k: number): V3 => { const a = a0 + ((a1 - a0) * k) / seg; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
  p.curve(() => {
    for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < seg; i++) {
      if (prof[j][0] > 0) p.tri(m, q(prof[j], i), q(prof[j], i + 1), q(prof[j + 1], i + 1));
      if (prof[j + 1][0] > 0) p.tri(m, q(prof[j], i), q(prof[j + 1], i + 1), q(prof[j + 1], i));
    }
  });
}

/** rounded lump: carved head, knob, boss */
export function knob(p: Part, m: Mat, [x, y, z]: V3, [a, b, c]: V3, seg = 7, rows = 4) {
  const q = (i: number, j: number): V3 => { const [v, u] = [(j / rows) * Math.PI, (i / seg) * 2 * Math.PI]; return [x + Math.sin(v) * Math.sin(u) * a, y - Math.cos(v) * b, z + Math.sin(v) * Math.cos(u) * c]; };
  p.curve(() => { for (let j = 0; j < rows; j++) for (let i = 0; i < seg; i++) {
    if (j) p.tri(m, q(i, j), q(i + 1, j), q(i + 1, j + 1));
    if (j < rows - 1) p.tri(m, q(i, j), q(i + 1, j + 1), q(i, j + 1));
  } });
}

/** engaged or free shaft with moulded base and leaf capital; `half` leaves out the back */
export function shaft(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number, half = true, cap = r * 2.6) {
  const c = y1 - cap;
  const fine = r > 0.16;
  const prof: Pt2[] = fine
    ? [[r * 1.6, y0], [r * 1.6, y0 + r * 0.6], [r * 1.15, y0 + r * 1.1], [r * 1.3, y0 + r * 1.4], [r, y0 + r * 1.8], [r, c], [r * 1.25, c + r * 0.15], [r * 0.98, c + r * 0.35], [r * 1.1, c + cap * 0.5], [r * 1.7, c + cap * 0.82]]
    : [[r * 1.6, y0 + r * 0.3], [r, y0 + r * 1.5], [r, c + r * 0.3], [r * 1.65, c + cap * 0.84]];
  const a = half ? Math.PI * 0.56 : Math.PI;
  turn(p, m, prof, x, z, half ? (fine ? 6 : r < 0.095 ? 3 : 4) : fine ? 10 : 6, -a, a);
  const n = half ? (fine ? 3 : 2) : fine ? 6 : 4;
  // leaves that curl out from the bell
  p.detail(r, () => { for (let i = 0; i < n; i++) {
    const t = half ? (i - (n - 1) / 2) * (fine ? 0.95 : 1.3) : (i / n) * Math.PI * 2;
    bud(p, m, [x + Math.sin(t) * r * 1.1, c + cap * 0.35, z + Math.cos(t) * r * 1.1], [Math.sin(t), 0, Math.cos(t)], r * 1.15);
  } });
  p.box(m, x - r * 1.8, x + r * 1.8, y1 - cap * 0.18, y1, z - (half ? 0 : r * 1.8), z + r * 1.8, !half);
}

/** crocket: a bud leaning out along d and up */
export function bud(p: Part, m: Mat, a: V3, d: V3, s: number) {
  const side: V3 = [d[2], 0, -d[0]];
  const at = (o: number, u: number, w: number): V3 => [a[0] + d[0] * o * s + side[0] * w * s, a[1] + d[1] * o * s + u * s, a[2] + d[2] * o * s + side[2] * w * s];
  const ring = [at(0.62, 0, 0), at(0.32, 0.42, 0.44), at(0.32, 0.42, -0.44)];
  const tip = at(1.05, 0.72, 0);
  p.curve(() => { for (let i = 0; i < 3; i++) p.tri(m, tip, ring[i], ring[(i + 1) % 3]); });
  p.tri(m, ring[0], ring[2], ring[1]);
}

/** cross flower on a stalk */
export function finial(p: Part, m: Mat, x: number, y: number, z: number, h: number) {
  const r = h * 0.1;
  if (h < 0.8) {
    turn(p, m, [[r, y], [r * 0.6, y + h * 0.35], [r * 2.2, y + h * 0.6], [r * 0.7, y + h * 0.75], [0, y + h]], x, z, 4);
    if (h > 0.4) p.detail(h * 0.2, () => { for (const s of [-1, 1]) bud(p, m, [x, y + h * 0.5, z], [s, 0, 0], h * 0.28); });
    return;
  }
  turn(p, m, [[r * 0.8, y], [r * 0.6, y + h * 0.3], [r * 1.35, y + h * 0.36], [r * 0.6, y + h * 0.46], [r * 1.1, y + h * 0.84], [0, y + h]], x, z, 5);
  p.detail(h * 0.2, () => { for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    bud(p, m, [x + Math.sin(a) * r * 0.5, y + h * 0.5, z + Math.cos(a) * r * 0.5], [Math.sin(a), 0, Math.cos(a)], h * 0.24);
  } });
}

/** crockets along an edge from a to b, leaning along d */
export function crockets(p: Part, m: Mat, a: V3, b: V3, d: V3, s: number, n: number) {
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / n;
    bud(p, m, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], d, s * (1 - t * 0.25));
  }
}

/** small steep gable in front of the plane z: coping, sunk trefoil, crockets, finial */
export function gablet(p: Part, m: Mat, x: number, y: number, w: number, h: number, z: number, d: number, crown = h * 0.4, per = h > 1.6 ? 4 : 3) {
  const c = Math.min(0.14, w * 0.13);
  if (per < 2) {
    // tiny ones on the lanterns: a wedge with two crockets and a bud
    const [f, b, e] = [z + d, z, w / 2 + c];
    p.tri(m, [x - e, y, f], [x + e, y, f], [x, y + h, f]);
    p.tri(SHADE, [x - e + c * 2.4, y + c, f + 0.004], [x + e - c * 2.4, y + c, f + 0.004], [x, y + h - c * 3, f + 0.004]);
    p.quad(m, [x + e, y, f], [x + e, y, b], [x, y + h, b], [x, y + h, f]);
    p.quad(m, [x - e, y, b], [x - e, y, f], [x, y + h, f], [x, y + h, b]);
    for (const s of [-1, 1]) bud(p, m, [x + s * e * 0.5, y + h * 0.5, z + d * 0.6], [s, 0, 0], w * 0.2);
    if (crown) bud(p, m, [x, y + h, z + d * 0.6], [0, 0.4, 0.2], crown);
    return;
  }
  p.prism(m, [[x - w / 2, y], [x + w / 2, y], [x, y + h]], z, z + d * 0.55);
  for (const s of [-1, 1]) {
    const o: Pt2[] = [[x + s * (w / 2 + c * 0.6), y - c * 0.4], [x, y + h + c], [x, y + h - c * 1.6], [x + s * (w / 2 - c), y - c * 0.4]];
    p.prism(m, s > 0 ? o : [...o].reverse(), z, z + d);
    crockets(p, m, [x + s * (w / 2 + c * 0.5), y, z + d * 0.6], [x + s * c * 0.4, y + h + c * 0.4, z + d * 0.6], [s, 0, 0], Math.min(0.24, w * 0.16), per);
  }
  if (w > 1.3) bars(p, m, new Tracery(w * 0.045).foiled(0, h * 0.34, w * 0.17, 3).bars, x, y, z + d * 0.55);
  if (crown > 0.3) finial(p, m, x, y + h, z + d * 0.6, crown);
  else if (crown) bud(p, m, [x, y + h, z + d * 0.6], [0, 0.4, 0.2], crown);
}

/** square pinnacle: shaft with sunk panels, four gablets, crocketed spirelet, cross flower */
export function pinnacle(p: Part, m: Mat, x: number, z: number, y0: number, w: number, hs: number, hp: number, rot = 0, panel = true) {
  const q = new Part();
  const h = w / 2;
  if (w < 0.56) {
    const o = [[-h, h], [h, h], [h, -h], [-h, -h]] as Pt2[];
    const tiny = w < 0.3;
    q.run(o, tiny ? [[0, 0], [0, hs], [w * 0.14, hs + w * 0.2]] : [[0, 0], [0, hs], [w * 0.12, hs + w * 0.1], [w * 0.12, hs + w * 0.25], [-w * 0.1, hs + w * 0.3]], m, true);
    for (let i = 0; i < 4; i++) {
      const f = new Part();
      f.tri(m, [-h * 0.8, hs + w * 0.2, h * 0.8], [h * 0.8, hs + w * 0.2, h * 0.8], [0, hs + hp * 0.88, 0]);
      if (!tiny) f.prism(m, [[-h, hs + w * 0.2], [h, hs + w * 0.2], [0, hs + w * 1.15]], h * 0.7, h * 1.1);
      crockets(f, m, [h * 0.8, hs + w * 0.6, h * 0.8], [0, hs + hp * 0.85, 0], [0.7071, 0, 0.7071], w * 0.3, w > 0.3 ? 4 : w > 0.21 ? 3 : 2);
      q.add(f, 0, 0, 0, (i * Math.PI) / 2);
    }
    if (tiny) turn(q, m, [[w * 0.12, hs + hp * 0.8], [w * 0.42, hs + hp * 0.92], [0, hs + hp * 1.08]], 0, 0, 4);
    else finial(q, m, 0, hs + hp * 0.82, 0, Math.min(0.6, hp * 0.26));
    p.add(q, x, y0, z, rot);
    return;
  }
  for (let i = 0; i < 4; i++) {
    const f = new Part();
    f.box(m, -h - w * 0.08, h + w * 0.08, 0, w * 0.22, h, h + w * 0.08);
    if (panel && hs > w * 1.4) {
      const o = op(0, w * 0.5, w * 0.45, hs - w * 0.1);
      wall(f, m, -h, h, 0, hs, [o], h, w * 0.1, 2, m);
      f.flat(m, -w * 0.25, w * 0.25, o.lo, o.hi, h - w * 0.1, 0.8);
    } else f.flat(m, -h, h, 0, hs, h);
    mould(f, m, -h - w * 0.06, h + w * 0.06, ledge(hs - w * 0.05, w * 0.2, w * 0.1), h);
    gablet(f, m, 0, hs + w * 0.1, w * 0.86, w * 1.05, h - w * 0.02, w * 0.14, w * 0.3, w > 0.8 ? 3 : 1);
    // spirelet: one face and the crockets of one edge
    const b = h * 0.74;
    f.tri(m, [-b, hs, b], [b, hs, b], [0, hs + hp * 0.84, 0]);
    crockets(f, m, [b, hs, b], [0, hs + hp * 0.84, 0], [0.7071, 0, 0.7071], w * 0.24, Math.max(3, Math.round(hp / (w * 0.95))));
    q.add(f, 0, 0, 0, (i * Math.PI) / 2);
  }
  finial(q, m, 0, hs + hp * 0.8, 0, hp * 0.24);
  p.add(q, x, y0, z, rot);
}

/** corbel table: brackets with rounded undersides under a plate */
export function corbels(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, out: number, step = 0.55, w = step * 0.45) {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const h = y1 - y0;
  const side: Pt2[] = [[0, y0], [out * 0.72, y0 + h * 0.45], [out, y1]];
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    const [l, r] = [x - w / 2, x + w / 2];
    p.detail(0.16, () => {
      for (let j = 0; j + 1 < side.length; j++) {
        const [[a, y], [b, v]] = [side[j], side[j + 1]];
        p.quad(m, [l, y, z + a], [r, y, z + a], [r, v, z + b], [l, v, z + b]);
        p.quad(m, [r, y, z + a], [r, y, z], [r, v, z], [r, v, z + b], 0.85);
        p.quad(m, [l, y, z], [l, y, z + a], [l, v, z + b], [l, v, z], 0.85);
      }
    });
  }
}

/** parapet of turned balusters under small pointed arches, seen from both sides */
export function parapet(p: Part, m: Mat, x0: number, x1: number, y0: number, h: number, z: number, step = 0.36, arched = true, d = 0.24) {
  const n = Math.max(2, Math.round((x1 - x0) / step));
  const s = (x1 - x0) / n;
  p.box(m, x0, x1, y0, y0 + h * 0.14, z - d / 2 - 0.03, z + d / 2 + 0.03, true);
  p.box(m, x0, x1, y0 + h * 0.86, y0 + h, z - d / 2 - 0.05, z + d / 2 + 0.05, true);
  const top = y0 + h * (arched ? 0.62 : 0.86);
  const r = Math.min(0.085, s * 0.27);
  p.detail(0.165, () => {
    for (let i = 0; i < n; i++) {
      const x = x0 + (i + 0.5) * s;
      const [a, b] = [y0 + h * 0.14, top];
      const g = b - a;
      turn(p, m, [[r, a + g * 0.1], [r * 1.05, a + g * 0.38], [r * 0.5, b]], x, z, 4, Math.PI / 4, Math.PI * 2.25);
      if (!arched) continue;
      // half an arch each side of the baluster
      const [e, y1] = [d * 0.32, y0 + h * 0.86];
      for (const k of [-1, 1]) {
        const c: Pt2[] = [[x + k * r, top], [x + k * (s / 2), y1], [x, y1], [x, top]];
        if (k < 0) c.reverse();
        for (let t = 1; t + 1 < c.length; t++) {
          p.tri(m, [...c[0], z + e], [...c[t], z + e], [...c[t + 1], z + e]);
          p.tri(m, [...c[0], z - e], [...c[t + 1], z - e], [...c[t], z - e]);
        }
      }
    }
  });
}

/** pierced parapet of ringed quatrefoils */
export function foilParapet(p: Part, m: Mat, x0: number, x1: number, y0: number, h: number, z: number, step = h * 0.95) {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  const s = (x1 - x0) / n;
  p.box(m, x0, x1, y0, y0 + h * 0.14, z - 0.14, z + 0.14, true);
  p.box(m, x0, x1, y0 + h * 0.86, y0 + h, z - 0.16, z + 0.16, true);
  const r = Math.min(s / 2, h * 0.36);
  for (let i = 0; i < n; i++) {
    quatrefoil(p, m, x0 + (i + 0.5) * s, y0 + h / 2, z - 0.05, r, 0.12, 0.11, true);
    if (i) p.box(m, x0 + i * s - 0.03, x0 + i * s + 0.03, y0 + h * 0.14, y0 + h * 0.86, z - 0.04, z + 0.05, true);
  }
}

/** pillar of a parapet with a cap and a small bud finial */
export function post(p: Part, m: Mat, x: number, z: number, y0: number, h: number, w = 0.42, knob = 0.75) {
  p.box(m, x - w / 2, x + w / 2, y0, y0 + h, z - w / 2, z + w / 2, true);
  p.box(m, x - w * 0.62, x + w * 0.62, y0 + h, y0 + h + 0.12, z - w * 0.62, z + w * 0.62, true);
  if (knob) finial(p, m, x, y0 + h + 0.12, z, knob);
}

/** blocks with rough, slightly uneven faces between sunk joints, cut out at openings */
export function rustic(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, d: number, h: number, len: number, ops: Op[] = [], rough = 0.05, gap = 0.05, margin = 0) {
  // Wiener_Rathaus_2007_Detail_b.jpg, left of the figure. Two mid-face
  // samples average Lab 58.6, 1.5, 14. The courses here are modelled:
  // do not run the flat wall's second grid straight across the bosses.
  const face = m === STONE ? 'hewn#b7a789' : m;
  const dressed = m === STONE && d < .11;
  if (dressed) {
    d = Math.min(.045, d);
    rough = Math.min(.009, rough);
    gap = .018;
  }
  const rows = Math.max(1, Math.round((y1 - y0) / h));
  const s = (y1 - y0) / rows;
  for (let r = 0; r < rows; r++) {
    const [a, b] = [y0 + r * s + gap / 2, y0 + (r + 1) * s - gap / 2];
    let runs: Pt2[] = [[x0, x1]];
    for (const o of ops) {
      if (b <= o.lo - margin || a >= o.hi + margin) continue;
      let w = o.w / 2 + margin;
      // blocks beside the head follow it in steps
      if (a > o.sp) w = Math.max(0, ...head({ ...o, w: o.w + 2 * margin, hi: o.hi + margin }, 5).filter(([, y]) => y >= a).map(([x]) => Math.abs(x - o.x)));
      runs = runs.flatMap(([e, f]): Pt2[] => [[e, Math.min(f, o.x - w)], [Math.max(e, o.x + w), f]]).filter(([e, f]) => f - e > 0.08);
    }
    for (const [e, f] of runs) {
      const n = Math.max(1, Math.round((f - e) / len));
      const w = (f - e) / n;
      const off = r % 2 && n > 1 ? w / 2 : 0;
      const cuts = [e, ...Array.from({ length: n - 1 + (off ? 1 : 0) }, (_, i) => e + (i + (off ? 0 : 1)) * w + off), f];
      for (let i = 0; i + 1 < cuts.length; i++) {
        const [l, t] = [cuts[i] + (i || e > x0 ? gap / 2 : 0), cuts[i + 1] - (i + 2 < cuts.length || f < x1 ? gap / 2 : 0)];
        const tone = 0.93 + noise(cuts[i] * 3 + seed, r + y0) * 0.12;
        const c = Math.min(dressed ? .042 : .08, (b - a) * .22, (t - l) * .24);
        const out = z + d + rough * (noise(cuts[i], r * 3 + y0) - .3);
        const ring = (inset: number, height: number): V3[] => [
          [l + inset, a + inset, height], [t - inset, a + inset, height],
          [t - inset, b - inset, height], [l + inset, b - inset, height],
        ];
        const o = ring(0, z);
        const q = ring(c, dressed ? out : z + d);
        const band = (from: V3[], to: V3[], value: number) => {
          for (let k = 0; k < 4; k++) p.quad(face, from[k], from[(k + 1) % 4], to[(k + 1) % 4], to[k], value);
        };
        if (dressed && a < 6) {
          // Roll the four arrises into clipped corners. The varying
          // radii are shared by the wall return and both shoulder rings.
          const radii = [0, 1, 2, 3].map(k => Math.min((t-l)*.17, .01 + .01*noise(l+k*23,a)));
          const rim = (step: number, back: number): V3[] => {
            const points: V3[] = [];
            for (const [k, radius] of radii.entries()) {
              const u = k === 0 || k === 3 ? 1 : -1, v = k < 2 ? 1 : -1;
              const x = u === 1 ? l : t, y = v === 1 ? a : b;
              const h = back < 0 ? z : out - back*radius;
              const s = step*radius, w = s + radius*(.64-.38*step);
              const first: V3 = [x+u*s,y+v*w,h], last: V3 = [x+u*w,y+v*s,h];
              if (k%2) points.push(last, first);
              else points.push(first, last);
            }
            return points;
          };
          const base = rim(0,-1), shoulder = rim(.12,.48), top = rim(1,0);
          const start = p.tint.length;
          p.curve(() => {
            for (let k=0;k<8;k++) {
              const j = (k+1)%8;
              p.quad(face,base[k],base[j],shoulder[j],shoulder[k],tone*.65);
              p.quad(face,shoulder[k],shoulder[j],top[j],top[k],tone);
              p.tri(face,top[k],top[j],[(l+t)/2,(a+b)/2,out+.003],tone);
            }
          });
          // Store the original course height before placing the bay in
          // the city. Wash and rain follow its actual joints, not a repeat.
          const pos = p.pos;
          for (let j=start;j<p.tint.length;j++) {
            const v = (k: number) => (pos[j*9+k]-a)/(b-a);
            p.rooms[j] = [0,v(1),0,v(4),0,v(7)];
          }
          continue;
        } else band(o, q, tone * .84);
        if (rough < .02) { p.quad(face, q[0], q[1], q[2], q[3], tone); continue; }
        // hewn face: a few planes meeting off the middle
        const mid: V3 = [l + (t - l) * (0.35 + 0.3 * noise(l, r)), a + (b - a) * (0.35 + 0.3 * noise(r, t)), out + rough * 0.3];
        for (let k = 0; k < 4; k++) p.tri(face, q[k], q[(k + 1) % 4], mid, tone);
      }
    }
  }
}

/** row of small carved flowers on a ledge */
export function flowers(p: Part, m: Mat, x0: number, x1: number, y: number, z: number, step: number, r: number) {
  const n = Math.max(1, Math.round((x1 - x0) / step));
  p.detail(r, () => {
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + Math.PI / 4;
        const at = (t: number, q: number, o: number): V3 => [x + Math.cos(t) * q * r, y + Math.sin(t) * q * r, z + o * r];
        p.tri(m, at(a, 0.15, 0.25), at(a - 0.6, 0.85, 0.1), at(a, 1.1, 0.75));
        p.tri(m, at(a, 0.15, 0.25), at(a, 1.1, 0.75), at(a + 0.6, 0.85, 0.1));
      }
    }
  });
}

/** wrought iron crest on a ridge, both sides */
export function crest(p: Part, x0: number, x1: number, y: number, h: number, z = 0, m: Mat = IRON) {
  const n = Math.max(1, Math.round((x1 - x0) / 1.15));
  const s = (x1 - x0) / n;
  const line = (pts: Pt2[], w: number) => {
    const [a, b] = [offset(pts, w / 2, false), offset(pts, -w / 2, false)];
    for (let i = 0; i + 1 < pts.length; i++) {
      p.quad(m, [...b[i], z], [...b[i + 1], z], [...a[i + 1], z], [...a[i], z]);
      p.quad(m, [...a[i], z], [...a[i + 1], z], [...b[i + 1], z], [...b[i], z]);
    }
  };
  p.detail(0.06, () => {
    for (const t of [0.08, 0.92]) line([[x0, y + h * t], [x1, y + h * t]], 0.045);
    for (let i = 0; i <= n; i++) line([[x0 + i * s, y], [x0 + i * s, y + h * 1.14]], 0.04);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * s;
      for (const k of [-1, 1]) {
        const spiral = Array.from({ length: 5 }, (_, j): Pt2 => { const t = -Math.PI / 2 + j * 1.25; const r = h * 0.25 * (1 - j / 8); return [c + k * (s * 0.24 - Math.cos(t) * r), y + h * 0.62 + Math.sin(t) * r]; });
        line([[c + k * s * 0.46, y + h * 0.1], ...spiral], 0.04);
        line([[c, y + h * 0.1], [c + k * s * 0.22, y + h * 0.36]], 0.035);
      }
    }
  });
}

/** the same part n times round a centre */
export function round(p: Part, q: Part, x: number, z: number, n: number, y = 0, turn = 0) {
  for (let i = 0; i < n; i++) p.add(q, x, y, z, turn + (i / n) * Math.PI * 2);
}
/** half the side of a regular n-gon with inner radius r */
export const half = (r: number, n = 8) => r * Math.tan(Math.PI / n);

/** wind vane on a rod with balls and a small flag */
export function vane(p: Part, x: number, y: number, z: number, h: number, m: Mat = COPPER) {
  p.lathe(m, [[h * 0.075, y], [h * 0.04, y + h * 0.12], [h * 0.075, y + h * 0.17], [h * 0.03, y + h * 0.23], [0.022, y + h * 0.3], [0.018, y + h]], x, z, 6);
  p.detail(0.1, () => {
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; bud(p, m, [x + Math.sin(a) * 0.03, y + h * 0.2, z + Math.cos(a) * 0.03], [Math.sin(a), 0, Math.cos(a)], h * 0.1); }
    knob(p, m, [x, y + h * 0.55, z], [0.05, 0.05, 0.05], 5);
    const [a, b] = [y + h * 0.7, y + h * 0.9];
    for (const s of [1, -1]) {
      const pts: V3[] = [[x, a, z], [x + h * 0.17, a + 0.03, z], [x + h * 0.27, (a + b) / 2, z], [x + h * 0.17, (a + b) / 2 + 0.02, z], [x + h * 0.2, b, z], [x, b - 0.03, z]];
      for (let i = 1; i + 1 < pts.length; i++) if (s > 0) p.tri(m, pts[0], pts[i], pts[i + 1]); else p.tri(m, pts[0], pts[i + 1], pts[i]);
    }
  });
}

/** geraniums over the rim of a round balcony */
export function blossoms_(p: Part, x: number, y: number, z: number, r: number) {
  p.detail(0.16, () => {
    for (let i = 0; i < 44; i++) {
      const a = -Math.PI / 2 + ((i + 0.5) / 44) * Math.PI;
      const [e, c] = [noise(i, x), noise(i + 30, y)];
      const d: V3 = [Math.sin(a), 0, Math.cos(a)];
      const at = (q: number, h: number): V3 => [x + d[0] * (r * 0.95 + q), y + h, z + d[2] * (r * 0.95 + q)];
      bud(p, ['#b8322c', '#c8423a', '#a92a2b'][i % 3], at(0.06 + 0.12 * e, 0.16 - 0.35 * c), d, 0.17 + 0.08 * e);
      bud(p, i % 3 ? '#a62d28' : '#4b7439', at(0.02 + 0.1 * c, 0.02 - 0.3 * e), d, 0.23);
    }
  });
}

/** ringed quatrefoil in relief: what the big windows, parapets and gables carry by the hundred */
export function quatrefoil(p: Part, m: Mat, x: number, y: number, z: number, r: number, w: number, d: number, open = false) {
  const back: Pt2[] = open ? [[-w * 0.5, z]] : [];
  const ring = Array.from({ length: 10 }, (_, i): Pt2 => { const a = -(i / 10) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
  if (!open) sweep(p, m, ring, [[-w * 0.5, z], [-w * 0.1, z + d], [w * 0.5, z], ...back], true, w);
  for (let k = 0; k < 4; k++) {
    const b = (k * Math.PI) / 2;
    // pierced ones fill the parapet with four full lobes, sunk ones sit in a ring
    const [o, q, k0, n] = open ? [0.58, 0.5, 2.3, 6] : [0.46, 0.42, 2.05, 3];
    const [cx, cy] = [x + Math.cos(b) * r * o, y + Math.sin(b) * r * o];
    const arc = Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = b + k0 - (i / n) * 2 * k0; return [cx + Math.cos(a) * r * q, cy + Math.sin(a) * r * q]; });
    sweep(p, m, arc, [[-w * (open ? 0.6 : 0.35), z], [0, z + d * 0.8], [w * (open ? 0.6 : 0.35), z], ...(open ? [[-w * 0.6, z] as Pt2] : [])], false, w * 0.7);
  }
}
