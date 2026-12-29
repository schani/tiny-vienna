import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { Tracery } from '../../heroes/domTracery';
import type { Pt2 } from '../../../types';
import { AXIS } from './frame';
import { carve, type Strand } from '../../heroes/hofburgOrnament';
import { bars, blossoms_, bud, CARVED, COPPER, corbels, crockets, DARK, finial, foilParapet, gablet, glaze, half, head, knob, ledge, mould, op, outline, PALE, parapet, pinnacle, round, rustic, SHADE, SHAFT, shaft, STONE, sweep, turn, vane, wall, type Op } from './gothic';

/**
 * The great tower and the four small ones. Widths and heights measured in "Wien Rathaus hochauflösend" (Commons),
 * checked against the city's height map: decks at 37, 58.5 and 68, 45.7 on the small towers.
 */
export const HALL: Mat = '#8d8069';

/** wall of an open lantern, seen from both sides, facing +z at z = r */
function pierced(p: Part, m: Mat, w: number, y0: number, y1: number, ops: Op[], r: number, t: number, n = 4) {
  wall(p, m, -w, w, y0, y1, ops, r, t, n, m);
  const q = new Part();
  const k = (w * (r - t)) / r;
  wall(q, SHADE, -k, k, y0, y1, ops.map((o) => ({ ...o, x: -o.x })), -(r - t), 0, n);
  p.add(q, 0, 0, 0, Math.PI);
}
const disc = (p: Part, m: Mat, x: number, z: number, y: number, r: number, n = 8, down = false) => {
  const at = (i: number): V3 => { const a = ((i + 0.5) / n) * Math.PI * 2; const R = r / Math.cos(Math.PI / n); return [x + Math.sin(a) * R, y, z + Math.cos(a) * R]; };
  for (let i = 1; i + 1 < n; i++) if (down) p.tri(m, at(0), at(i + 1), at(i)); else p.tri(m, at(0), at(i), at(i + 1));
};
/** ledge round a regular tower of n sides, [out, y] from the inner radius r */
const belt = (p: Part, m: Mat, x: number, z: number, r: number, prof: Pt2[], n = 8, a0 = Math.PI / 8) => {
  const k = 1 / Math.cos(Math.PI / n);
  turnFlat(p, m, prof.map(([o, y]): Pt2 => [(r + o) * k, y]), x, z, n, a0);
};
/** faceted ring */
function turnFlat(p: Part, m: Mat, prof: Pt2[], x: number, z: number, n: number, a0: number) {
  const q = ([r, y]: Pt2, k: number): V3 => { const a = a0 + (k / n) * Math.PI * 2; return [x + Math.sin(a) * r, y, z + Math.cos(a) * r]; };
  for (let j = 0; j + 1 < prof.length; j++) for (let i = 0; i < n; i++) p.quad(m, q(prof[j], i), q(prof[j], i + 1), q(prof[j + 1], i + 1), q(prof[j + 1], i));
}

/** open octagon with a gable over every opening and a pinnacle on every corner */
function lantern(p: Part, x: number, z: number, y0: number, y1: number, r: number, w: number, gable: number, o: { pin?: number; posts?: boolean; n?: number; t?: number; foot?: number } = {}) {
  const n = o.n ?? 8;
  const h = half(r, n);
  const f = new Part();
  const a = op(0, w, y0 + (o.foot ?? 0.25), y1 - 0.12, w * 0.85);
  const tiny = r < 1;
  pierced(f, CARVED, h, y0, y1 + 0.02, [a], r, o.t ?? 0.28, tiny ? 2 : 3);
  if (!tiny) sweep(f, CARVED, outline(a, 3), [[0, r], [w * 0.05, r + 0.07], [w * 0.18, r]]);
  gablet(f, CARVED, 0, y1 - w * 0.35, h * 1.7, gable, r - 0.12, 0.24, gable * (tiny ? 0.28 : 0.42), tiny ? 1 : 2);
  round(p, f, x, z, n);
  const c = r / Math.cos(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * Math.PI * 2;
    const [u, v] = [x + Math.sin(t) * c, z + Math.cos(t) * c];
    if (o.posts) shaft(p, CARVED, u, v, y0, y1 - 0.1, r * 0.1, false, r * 0.3);
    const s = o.pin ?? r * 0.18;
    pinnacle(p, CARVED, u, v, o.posts ? y1 - 0.1 : y0, s, o.posts ? s * 1.6 : y1 - y0 + s * 1.2, s * 4.6, t, false);
  }
  disc(p, SHADE, x, z, y0 + 0.02, r);
  disc(p, HALL, x, z, y1, r - 0.1, 8, true);
}
/** stone cone between two stages with crockets on its edges */
const cone = (p: Part, x: number, z: number, y0: number, y1: number, r0: number, r1: number) => belt(p, CARVED, x, z, 0, [[r0, y0], [r1, y1]]);

/** four-sided walls stepping round the corner buttresses, right front corner; repeated four times */
const cluster = (w: number, a: number, b: number, c: number, f: number): Pt2[] => {
  const m = (f + c) / 2;
  return [[a, w], [a, f], [b, f], [b, m], [c, m], [c, c], [m, c], [m, b], [f, b], [f, a], [w, a]];
};
function around(p: Part, x: number, z: number, ring: Pt2[], draw: (q: Part, len: number, i: number) => void) {
  const q = new Part();
  for (let i = 0; i + 1 < ring.length; i++) {
    const [s, t] = [ring[i], ring[i + 1]];
    q.on(s, t, (e, l) => draw(e, l, i));
  }
  round(p, q, x, z, 4);
}
/** moulding round the whole stepped plan, across the wall between the buttresses too */
function belted(p: Part, m: Mat, x: number, z: number, ring: Pt2[], prof: Pt2[]) {
  const all: Pt2[] = [];
  for (let i = 0; i < 4; i++) { const t = (i * Math.PI) / 2; const [c, s] = [Math.round(Math.cos(t)), Math.round(Math.sin(t))]; for (const [u, v] of ring) all.push([x + u * c + v * s, z - u * s + v * c]); }
  p.run(all, prof, m, true);
}

/** the same round the four corner clusters only, so that it stops at the openings between them */
function pierwise(p: Part, m: Mat, ring: Pt2[], prof: Pt2[]) {
  const q = new Part();
  q.run(ring, prof, m);
  round(p, q, 0, 0, 4);
}

/** tracery of the open arches of the first floor: two lights and a trefoil under an arch, three foiled circles over it */
export function openwork(p: Part, x: number, z: number, w: number, o: { cap: number; mid: number; top: number; rise: number }, light = 0, circles = true) {
  const t = new Tracery(0.15);
  const inner = (e: Op, s: number, n = 5) => { t.line(head(e, n), s); };
  inner(op(0, w, 0, o.mid, o.mid - o.cap), 1);
  for (const s of [-1, 1]) inner(op((s * w) / 4, w / 2, 0, o.cap + w * 0.44, w * 0.44), 0.8, 4);
  t.foils(0, o.mid - w * 0.29, w * 0.13, 3, Math.PI / 2, 0.55);
  if (!circles) { bars(p, CARVED, t.bars, x, 0, z, true); return; }
  const r = w * 0.225;
  const y = o.mid + r * 0.72;
  t.foiled(-w * 0.24, y, r, 4, Math.PI / 2, 0.8).foiled(w * 0.24, y, r, 4, Math.PI / 2, 0.8);
  t.foiled(0, y + r * 1.72, r * 1.06, light ? 5 : 4, Math.PI / 2, 0.8);
  for (const s of [-1, 1]) t.foiled(s * w * 0.41, o.mid - w * 0.13, w * 0.065, 3, Math.PI / 2, 0.5);
  bars(p, CARVED, t.bars, x, 0, z, true);
}

/** double door of glass and oak under a pointed head */
export function door(p: Part, x: number, y: number, z: number, w: number, h: number) {
  const o = op(x, w, y, y + h, w * 0.7);
  sweep(p, CARVED, outline(o, 4), [[0, z], [0, z + 0.14], [0.12, z + 0.18], [0.24, z + 0.1], [0.34, z + 0.16], [0.4, z]]);
  const n = p.tint.length;
  p.flat('warm#4a3a2c', x - w / 2, x + w / 2, y, o.sp, z + 0.01);
  p.rooms.length = Math.max(p.rooms.length, n);
  const h2 = head(o, 4);
  for (let i = 0; i + 1 < h2.length; i++) p.tri('warm#4a3a2c', [x, o.sp, z + 0.01], [...h2[i + 1], z + 0.01], [...h2[i], z + 0.01]);
  p.detail(0.12, () => {
    for (const s of [-1, 1]) for (const u of [0.05, 0.92]) p.box('#4c3022', x + s * w * 0.5 * u - 0.07, x + s * w * 0.5 * u + 0.07, y, o.sp, z, z + 0.07);
    for (const v of [0, 0.34, 0.97]) p.box('#4c3022', x - w / 2, x + w / 2, y + (o.sp - y) * v, y + (o.sp - y) * v + 0.14, z, z + 0.07);
    for (const s of [-1, 1]) { p.box('#573525', x + s * w * 0.25 - w * 0.2, x + s * w * 0.25 + w * 0.2, y + 0.14, y + (o.sp - y) * 0.34, z, z + 0.05); p.box('metal#c0a060', x + s * 0.16 - 0.02, x + s * 0.16 + 0.02, y + 1, y + 1.3, z + 0.06, z + 0.13); }
    for (const k of [-0.25, 0, 0.25]) p.box('#4c3022', x + k * w - 0.03, x + k * w + 0.03, o.sp, o.hi - w * Math.abs(k) * 1.1 - 0.06, z, z + 0.05);
  });
}

/** broad leaf on the bell of a capital, r from the axis, its tip rolled over */
function leaf(p: Part, x: number, y: number, z: number, a: number, r: number, h: number, w: number) {
  const [s, c] = [Math.sin(a), Math.cos(a)];
  const rows = [[0.02, 0, 0.5], [0.05, 0.45, 0.95], [0.13, 0.82, 1], [0.27, 1, 0.7], [0.33, 0.84, 0.25]];
  const at = (i: number, k: number): V3 => { const [o, u, b] = rows[i]; const d = r + (o - Math.abs(k) * 0.045) * (h / 0.48); return [x + s * d + c * k * w * b * 0.5, y + u * h, z + c * d - s * k * w * b * 0.5]; };
  p.detail(0.16, () => p.curve(() => { for (let i = 0; i + 1 < rows.length; i++) for (const k of [-1, 0]) p.quad(CARVED, at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)); }));
}

/** column of the arcades: yellow stone shaft, moulded base, leaf capital */
export function pillar(p: Part, x: number, z: number, y0: number, sp: number, r = 0.42) {
  const m = '#cfae77';
  p.box(PALE, x - r * 1.5, x + r * 1.5, y0, y0 + 0.3, z - r * 1.5, z + r * 1.5, true);
  turn(p, PALE, [[r * 1.45, y0 + 0.3], [r * 1.5, y0 + 0.44], [r * 1.14, y0 + 0.62], [r * 1.24, y0 + 0.76], [r, y0 + 0.94]], x, z, 12);
  turn(p, m, [[r, y0 + 0.94], [r * 0.97, sp - 0.86]], x, z, 12);
  turn(p, CARVED, [[r * 0.97, sp - 0.86], [r * 1.12, sp - 0.79], [r * 0.97, sp - 0.7], [r * 1.35, sp - 0.16]], x, z, 12);
  // two rows of acanthus that curls over, octagonal abacus
  for (const [y, h, t] of [[sp - 0.74, 0.36, 0], [sp - 0.62, 0.48, 0.5]]) for (let i = 0; i < 8; i++) leaf(p, x, y, z, ((i + t) / 8) * Math.PI * 2, r * 0.98, h, r * 0.72);
  const k = 1 / Math.cos(Math.PI / 8);
  turnFlat(p, PALE, [[r * 1.2 * k, sp - 0.18], [r * 1.38 * k, sp - 0.12], [r * 1.38 * k, sp - 0.05], [r * 1.5 * k, sp], [0, sp]], x, z, 8, Math.PI / 8);
}

/** deep pointed arch of the ground floor: mouldings on the front, jamb shafts */
export function archway(p: Part, x: number, z: number, w: number, sp: number, hi: number, depth: number, y0 = 0.65): Op {
  const o = op(x, w, y0, hi, hi - sp);
  const h = head(o, 7);
  sweep(p, CARVED, h, [[0, z - 0.02], [0.02, z + 0.06], [0.14, z + 0.06], [0.2, z + 0.02], [0.3, z + 0.1], [0.42, z + 0.16], [0.52, z + 0.1], [0.56, z]]);
  sweep(p, CARVED, h, [[-0.16, z - depth], [-0.16, z - 0.42], [-0.08, z - 0.3], [-0.02, z - 0.16], [0, z - 0.02]]);
  return o;
}

/** half round balcony on a bracket with a shaft, floor at y */
export function bowBalcony(p: Part, x: number, y: number, z: number, r: number, flowers = true) {
  const n = 9;
  const prof: Pt2[] = [[r * 0.45, y - 0.85], [r * 0.7, y - 0.62], [r * 0.82, y - 0.5], [r * 0.88, y - 0.3], [r * 1.02, y - 0.22], [r * 1.02, y - 0.08], [r * 0.96, y]];
  turn(p, PALE, prof, x, z, n, -Math.PI / 2, Math.PI / 2);
  turn(p, SHADE, [[0, y - 0.86], [r * 0.45, y - 0.85]], x, z, n, -Math.PI / 2, Math.PI / 2);
  turn(p, PALE, [[r * 0.96, y], [0, y + 0.01]], x, z, n, -Math.PI / 2, Math.PI / 2);
  turn(p, CARVED, [[r * 0.96, y], [r * 0.96, y + 0.14], [r * 0.8, y + 0.14]], x, z, n, -Math.PI / 2, Math.PI / 2);
  turn(p, CARVED, [[r * 0.78, y + 0.98], [r * 0.78, y + 0.84], [r, y + 0.84], [r, y + 0.98], [r * 0.78, y + 1]], x, z, n, -Math.PI / 2, Math.PI / 2);
  p.detail(0.16, () => { for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + ((i + 0.5) / 13) * Math.PI; turn(p, CARVED, [[0.075, y + 0.14], [0.1, y + 0.4], [0.045, y + 0.7], [0.08, y + 0.84]], x + Math.sin(a) * r * 0.88, z + Math.cos(a) * r * 0.88, 5); } });
  if (flowers) blossoms_(p, x, y + 1.02, z, r);
}
/** two-headed eagle in relief, h high */
export function eagle(p: Part, x: number, y: number, z: number, h: number) {
  const s: Strand[] = [];
  const P = (u: number, v: number, d: number): [number, number, number] => [x + u * h, y + v * h, z + d * h];
  s.push({ pts: [P(0, 0.62, 0.02), P(0, 0.5, 0.06), P(0, 0.32, 0.05), P(0, 0.2, 0.02)], r: [0.05, 0.1, 0.08, 0.03].map((v) => v * h), n: 6 });
  for (const k of [-1, 1]) {
    s.push({ pts: [P(0.02 * k, 0.6, 0.03), P(0.07 * k, 0.76, 0.05), P(0.08 * k, 0.86, 0.06), P(0.14 * k, 0.9, 0.05), P(0.22 * k, 0.86, 0.03)], r: [0.05, 0.035, 0.035, 0.035, 0].map((v) => v * h), n: 5 });
    s.push({ pts: [P(0.05 * k, 0.6, 0.02), P(0.2 * k, 0.72, 0.05), P(0.32 * k, 0.86, 0.04), P(0.36 * k, 0.94, 0.01)], r: [0.05, 0.05, 0.035, 0].map((v) => v * h), n: 5 });
    for (let i = 0; i < 6; i++) { const t = i / 5; s.push({ pts: [P((0.12 + 0.2 * t) * k, 0.62 + 0.2 * t, 0.03), P((0.2 + 0.24 * t) * k, 0.42 + 0.24 * t, 0.05), P((0.2 + 0.3 * t) * k, 0.24 + 0.32 * t, 0.02)], r: [0.022, 0.03, 0].map((v) => v * h), n: 5 }); }
    s.push({ pts: [P(0.05 * k, 0.3, 0.04), P(0.14 * k, 0.2, 0.05), P(0.2 * k, 0.13, 0.03)], r: [0.035, 0.03, 0.01].map((v) => v * h), n: 5 });
    for (const i of [0, 1, 2]) s.push({ pts: [P(0.02 * i * k, 0.24, 0.03), P(0.05 * i * k, 0.12, 0.04), P(0.075 * i * k, 0, 0.02)], r: [0.02, 0.03, 0].map((v) => v * h), n: 5 });
  }
  carve(p, CARVED, s, 2);
}

// ---------------------------------------------------------------- the great tower

const [LOW, HIGH] = [cluster(4.9, 2.9, 4.3, 5.25, 6.25), cluster(4.35, 2.95, 3.95, 4.6, 5.3)];

function clock(p: Part, y: number, z: number) {
  const R = 1.83;
  p.box(CARVED, -2.06, 2.06, y - 2.1, y + 2.1, z - 0.3, z + 0.02);
  sweep(p, CARVED, [[-1.98, y - 2.02], [-1.98, y + 2.02], [1.98, y + 2.02], [1.98, y - 2.02]], [[-0.12, z + 0.02], [-0.08, z + 0.1], [0, z + 0.14], [0.08, z + 0.02]], true);
  for (const s of [-1, 1]) for (const t of [-1, 1]) bars(p, CARVED, new Tracery(0.06).foiled(0, 0, 0.3, 4).bars, s * 1.6, y + t * 1.62, z + 0.04);
  p.arc(CARVED, 0, y, R, R + 0.17, z, z + 0.14, 0, Math.PI * 2, 32);
  p.arc('lamp#f3f0e6', 0, y, 1.02, R, z, z + 0.05, 0, Math.PI * 2, 32);
  p.arc('#223a57', 0, y, 0, 1.02, z, z + 0.055, 0, Math.PI * 2, 32);
  const ink = '#1c1d20';
  const stroke = (r0: number, r1: number, t0: number, t1: number, a: number, w: number) => {
    // from radius r0, sideways t0 to r1, t1, turned clockwise by a
    const at = (r: number, t: number): V3 => [Math.sin(a) * r + Math.cos(a) * t, y + Math.cos(a) * r - Math.sin(a) * t, z + 0.066];
    p.quad(ink, at(r0, t0 - w / 2), at(r0, t0 + w / 2), at(r1, t1 + w / 2), at(r1, t1 - w / 2));
  };
  p.detail(0.08, () => {
    p.arc(ink, 0, y, R - 0.17, R - 0.14, z + 0.05, z + 0.06, 0, Math.PI * 2, 32);
    p.arc(ink, 0, y, 1.02, 1.06, z + 0.05, z + 0.06, 0, Math.PI * 2, 32);
    for (let i = 0; i < 60; i++) stroke(R - 0.14, R - 0.02, 0, 0, (i / 60) * Math.PI * 2, i % 5 ? 0.03 : 0.09);
    const N = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    N.forEach((s, i) => {
      const wide = { I: 0.1, V: 0.2, X: 0.2 } as Record<string, number>;
      let t = -[...s].reduce((q, c) => q + wide[c], 0) / 2;
      const a = (i / 12) * Math.PI * 2;
      for (const c of s) {
        const [m, w] = [t + wide[c] / 2, wide[c] / 2 - 0.03];
        if (c === 'I') stroke(1.12, 1.62, m, m, a, 0.055);
        else { stroke(1.12, 1.62, c === 'V' ? m : m - w, m + w, a, c === 'V' ? 0.035 : 0.06); stroke(1.12, 1.62, c === 'V' ? m : m + w, m - w, a, c === 'V' ? 0.06 : 0.035); }
        t += wide[c];
      }
    });
  });
  // star of thin rays behind the hands
  p.detail(0.08, () => { for (let i = 0; i < 16; i++) { const [a, r] = [(i / 16) * Math.PI * 2, i % 2 ? 0.6 : 0.85]; const at = (q: number, t: number): V3 => [Math.sin(a) * q + Math.cos(a) * t, y + Math.cos(a) * q - Math.sin(a) * t, z + 0.062]; p.tri('#a98b45', at(0, -0.045), at(0, 0.045), at(r, 0)); } });
  // gilt hands at half past ten, as in the photograph
  for (const [a, r, w, d] of [[-0.79, 1.12, 0.17, 0.12], [Math.PI * 1.03, 1.55, 0.13, 0.17]]) {
    const at = (q: number, t: number): Pt2 => [Math.sin(a) * q + Math.cos(a) * t, y + Math.cos(a) * q - Math.sin(a) * t];
    const o: Pt2[] = [at(-0.42, 0.05), at(-0.3, w * 0.6), at(r * 0.55, w * 0.35), at(r * 0.66, w * 0.95), at(r, 0), at(r * 0.66, -w * 0.95), at(r * 0.55, -w * 0.35), at(-0.3, -w * 0.6)];
    for (let i = 1; i + 1 < o.length; i++) { p.tri('metal#dba93c', [...o[0], z + d], [...o[i + 1], z + d], [...o[i], z + d]); p.tri('metal#dba93c', [...o[0], z + d], [...o[i], z + d], [...o[i + 1], z + d]); }
  }
  p.arc('metal#dba93c', 0, y, 0, 0.13, z, z + 0.2, 0, Math.PI * 2, 12);
}

/** one side of the great tower between its buttresses up to the belfry */
function side(front: boolean): Part {
  const p = new Part();
  const [w, z] = [2.9, 4.9];
  // ground floor: deep arch between bands of rustication
  const arch = archway(p, 0, z, 3.5, 5.7, 8.9, 1.2);
  wall(p, STONE, -w, w, 0.65, 11, [arch], z, 1.2, 7);
  for (const s of [-1, 1]) for (const [d, e] of [[0.08, 0], [0.28, 0.35]]) shaft(p, CARVED, s * (1.75 - d), z - e, 1.35, 5.75, 0.13, true, 0.6);
  for (const s of [-1, 1]) p.box(PALE, s * 1.75 - 0.32, s * 1.75 + 0.32, 0.65, 1.35, z - 1.2, z + 0.2);
  mould(p, PALE, -w, w, [[0, 10.75], [0.12, 10.82], [0.12, 11], [0.26, 11.12], [0.26, 11.25], [0, 11.4]], z);
  // panel of the mounted warrior (the relief is one of the listed sculptures)
  wall(p, STONE, -w, w, 11.3, 15.2, [op(0, 4.3, 11.75, 14.6, 0)], z, 0.35);
  p.flat(CARVED, -2.15, 2.15, 11.75, 14.6, z - 0.35);
  sweep(p, CARVED, [[-2.15, 11.75], [-2.15, 14.6], [2.15, 14.6], [2.15, 11.75]], [[-0.12, z - 0.3], [-0.02, z - 0.1], [0, z + 0.08], [0.12, z + 0.1], [0.16, z]], true);
  mould(p, PALE, -w, w, [[0, 14.9], [0.14, 15], [0.14, 15.15], [0.3, 15.3], [0.38, 15.5], [0.38, 15.66], [0, 15.85]], z);
  // first floor: great traceried window
  const T = { cap: 20.9, mid: 23.7, top: 27.55, rise: 4.1 };
  const big = op(0, 3.5, 15.85, T.top, T.rise);
  wall(p, STONE, -w, w, 15.8, 30.9, [big], z, 0.9, 7);
  const h = head(big, 7);
  sweep(p, CARVED, h, [[0, z - 0.02], [0.02, z + 0.07], [0.18, z + 0.07], [0.26, z + 0.02], [0.42, z + 0.13], [0.62, z + 0.2], [0.78, z + 0.12], [0.82, z]]);
  p.detail(0.1, () => { for (let i = 1; i < h.length * 3 - 3; i++) { const [k, t] = [Math.floor(i / 3), (i % 3) / 3]; if (k + 1 >= h.length) break; const [u, v] = [h[k][0] + (h[k + 1][0] - h[k][0]) * t, h[k][1] + (h[k + 1][1] - h[k][1]) * t]; knob(p, CARVED, [u * 1.075, v + 0.1, z + 0.09], [0.07, 0.07, 0.06], 5, 3); } });
  sweep(p, CARVED, outline(big, 7), [[-0.2, z - 0.9], [-0.2, z - 0.55], [-0.08, z - 0.4], [0, z - 0.36]]);
  openwork(p, 0, z - 0.55, 3.1, T);
  shaft(p, SHAFT, 0, z - 0.55, 15.85, T.cap + 0.05, 0.13, false, 0.5);
  for (const s of [-1, 1]) for (const [d, e, y] of [[0.24, 0.55, T.cap], [0.06, 0.12, big.sp], [-0.16, -0.06, big.sp]]) shaft(p, CARVED, s * (1.75 - d), z - e, 15.85, y, 0.1, true, 0.4);
  // the halls behind are open on three sides, so that one looks through to the other arches; inner faces of the walls
  const room = new Part();
  wall(room, HALL, -3.75, 3.75, 0.6, 10.6, [arch], -(z - 1.2), 0, 7);
  wall(room, HALL, -4.05, 4.05, 15.8, 28.6, [big], -(z - 0.9), 0, 7);
  p.add(room, 0, 0, 0, Math.PI);
  if (front) { bowBalcony(p, 0, 16.05, z + 0.02, 1.95); }
  else {
    // straight balcony between the buttresses ("Rathaus & Votivkirche from Palace of Justice 01", Commons)
    p.box(PALE, -w, w, 15.6, 15.86, z, z + 0.62);
    parapet(p, CARVED, -w, w, 15.85, 1.1, z + 0.42, 0.31, false, 0.2);
  }
  // flowers and the ledge below the statues
  mould(p, CARVED, -w, w, [[0, 29.3], [0.08, 29.34], [0.08, 29.42], [0.02, 29.46]], z);
  for (let i = 0; i < 7; i++) p.add(petals(), (i - 3) * 0.78, 29.8, z + 0.01, 0, 0.3);
  mould(p, PALE, -w, w, [[0, 30.3], [0.16, 30.4], [0.16, 30.55], [0.36, 30.75], [0.5, 30.95], [0.5, 31.12], [0, 31.7]], z);
  // tier of statues: three niches with gabled canopies on shafts
  p.flat(STONE, -w, w, 30.9, 38.6, z);
  mould(p, PALE, -w, w, [[0.5, 31.5], [0.5, 31.8], [0.42, 31.9], [0, 31.95]], z);
  for (const s of [-1, 0, 1]) {
    const x = s * 1.63;
    pedestal(p, x, z + 0.05, 31.9, 33.1, 0.78, 0.6);
    const q = op(x, 1.26, 31.9, 36.95, 0.95);
    sweep(p, CARVED, head(q, 4), [[0, z], [0, z + 0.5], [0.09, z + 0.56], [0.17, z + 0.5], [0.17, z]]);
    gablet(p, CARVED, x, 36.35, 1.5, 1.55, z + 0.3, 0.34, 0.75, 4);
    p.quad(SHADE, [x - 0.63, 36.2, z], [x + 0.63, 36.2, z], [x + 0.63, 36.2, z + 0.5], [x - 0.63, 36.2, z + 0.5]);
  }
  for (const s of [-1.5, -0.5, 0.5, 1.5]) { shaft(p, SHAFT, s * 1.63, z + 0.36, 31.95, 36.05, 0.1, false, 0.38); pinnacle(p, CARVED, s * 1.63, z + 0.36, 36.1, 0.26, 0.9, 1.2, 0, false); }
  corbels(p, CARVED, -w, w, 38.45, 39.35, z, 0.5, 0.42);
  mould(p, PALE, -w, w, [[0, 38.35], [0, 39.35], [0.52, 39.35], [0.52, 39.5], [0.66, 39.62], [0.66, 39.85], [0, 39.95]], z);
  // belfry parapet, sill, twin opening
  parapet(p, CARVED, -2.35, 2.35, 39.9, 1.15, z + 0.35, 0.38);
  const zb = 4.35;
  p.quad(PALE, [-2.95, 40, z + 0.1], [2.95, 40, z + 0.1], [2.95, 40.02, zb], [-2.95, 40.02, zb]);
  p.flat(STONE, -2.95, 2.95, 39.9, 41.3, zb);
  const pair = [-1, 1].map((s) => op(s * 0.98, 1.16, 42.9, 55.1, 2));
  wall(p, STONE, -2.95, 2.95, 41.2, 57.4, pair, zb, 0.85, 5);
  const inner = new Part();
  wall(inner, HALL, -3.5, 3.5, 42.5, 57, pair, -(zb - 0.85), 0, 5);
  p.add(inner, 0, 0, 0, Math.PI);
  // sloped sills between buttress and mullion
  for (const s of [-1, 1]) p.quad(PALE, [s * 0.98 - 0.62, 41.4, zb + 0.5], [s * 0.98 + 0.62, 41.4, zb + 0.5], [s * 0.98 + 0.58, 42.9, zb - 0.02], [s * 0.98 - 0.58, 42.9, zb - 0.02]);
  p.box(STONE, -2.6, 2.6, 40.9, 41.4, zb, zb + 0.5);
  for (const [x, d] of [[0, 0.16], [-1.74, 0.05], [1.74, 0.05], [-2.02, 0.16], [2.02, 0.16]]) shaft(p, SHAFT, x, zb + d, 41.7, 53.1, x ? 0.1 : 0.19, true, 0.55);
  mould(p, CARVED, -2.95, -1.6, [[0, 52.75], [0.08, 52.8], [0.14, 53.05], [0, 53.2]], zb); mould(p, CARVED, 1.6, 2.95, [[0, 52.75], [0.08, 52.8], [0.14, 53.05], [0, 53.2]], zb);
  for (const o of pair) sweep(p, CARVED, head({ ...o, w: 1.3, hi: 55.25 }, 5), [[0, zb], [0, zb + 0.1], [0.12, zb + 0.16], [0.26, zb + 0.12], [0.3, zb]]);
  const R = op(0, 5.0, 53.15, 55.95, 2.5);
  sweep(p, CARVED, head(R, 8), [[-0.12, zb], [-0.05, zb + 0.2], [0.1, zb + 0.26], [0.24, zb + 0.2], [0.3, zb]]);
  p.detail(0.12, () => { for (let i = 0; i < 30; i++) { const a = ((i + 0.5) / 30) * Math.PI; knob(p, CARVED, [Math.cos(a) * 2.42, 53.45 + Math.sin(a) * 2.42, zb + 0.16], [0.09, 0.09, 0.1], 5, 3); } });
  p.add(petals(), 0, 55.05, zb + 0.02, 0, 0.42);
  // cornice and lower gallery
  corbels(p, CARVED, -2.95, 2.95, 57, 57.8, zb, 0.62, 0.42);
  mould(p, PALE, -2.95, 2.95, [[0, 56.95], [0, 57.8], [0.66, 57.8], [0.66, 57.95], [0.8, 58.05], [0.8, 58.35], [0, 58.5]], zb);
  foilParapet(p, CARVED, -2.9, 2.9, 58.5, 1.3, zb + 0.5);
  // clock storey
  const zc = 3.72;
  const hatch = op(0, 0.85, 59.3, 60.9, 0.42);
  wall(p, STONE, -2.6, 2.6, 58.4, 67.2, [hatch], zc, 0.3, 4);
  p.flat(DARK, -0.45, 0.45, 59.2, 61, zc - 0.29);
  sweep(p, CARVED, outline(hatch, 4), [[0, zc], [0, zc + 0.05], [0.12, zc + 0.06], [0.16, zc]]);
  mould(p, PALE, -2.6, 2.6, ledge(61.55, 0.24, 0.16), zc);
  clock(p, 64, zc);
  corbels(p, CARVED, -2.4, 2.4, 66.6, 67.3, zc, 0.55, 0.42);
  mould(p, PALE, -2.4, 2.4, [[0, 66.55], [0, 67.3], [0.58, 67.3], [0.58, 67.45], [0.72, 67.55], [0.72, 67.85], [0, 68]], zc);
  foilParapet(p, CARVED, -2.1, 2.1, 68, 1.2, zc + 0.45);
  return p;
}
/** open flower of four petals, unit size */
let flower: Part | undefined;
export function petals(): Part {
  if (flower) return flower;
  const p = (flower = new Part());
  p.detail(0.16, () => {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const at = (t: number, q: number, o: number): V3 => [Math.cos(t) * q, Math.sin(t) * q, o];
      const [i, l, t, r] = [at(a, 0.15, 0.12), at(a - 0.5, 0.8, 0.42), at(a, 1.05, 0.3), at(a + 0.5, 0.8, 0.42)];
      p.tri(CARVED, i, l, r); p.tri(CARVED, l, t, r);
      p.quad(SHADE, l, at(a - 0.5, 0.86, 0), at(a, 1.12, 0), t);
      p.quad(SHADE, t, at(a, 1.12, 0), at(a + 0.5, 0.86, 0), r);
    }
    knob(p, PALE, [0, 0, 0.2], [0.26, 0.26, 0.26], 6, 3);
  });
  return p;
}
/** plinth of a statue */
export function pedestal(p: Part, x: number, z: number, y0: number, y1: number, w: number, d: number) {
  p.box(PALE, x - w * 0.6, x + w * 0.6, y0, y0 + 0.16, z, z + d * 1.12, true);
  p.box(CARVED, x - w / 2, x + w / 2, y0 + 0.16, y1 - 0.2, z, z + d, true);
  p.box(PALE, x - w * 0.56, x + w * 0.56, y1 - 0.2, y1 - 0.09, z, z + d * 1.08, true);
  p.box(PALE, x - w * 0.62, x + w * 0.62, y1 - 0.09, y1, z, z + d * 1.15, true);
}

/**
 * The tower was measured at one scale over the whole photograph, but its lower stages stand nearer to the camera.
 * Corrected with the surveyed heights: balcony 15.3, decks 37.2 and 73.9, foot of the lantern 79.4, top of the figure 96.6.
 */
const FIT: Pt2[] = [[0, 0], [9, 8.8], [10.75, 9.65], [11.4, 10.4], [11.75, 10.65], [14.6, 13.35], [14.9, 13.7], [15.85, 14.6], [17, 15.55], [20.9, 19.5], [23.7, 22], [28.4, 26.6], [30.3, 28.05], [31.7, 29.2], [33.4, 31.2], [36.3, 33.9], [38.45, 35.7], [39.9, 37.1], [41.05, 38.2], [42.9, 40.1], [55.1, 51.5], [58.5, 54.8], [64, 60.3], [68, 64.1], [79.1, 74.6], [82.3, 79], [88.2, 84.6], [95.9, 92.9], [120, 117]];
export const fit = (y: number) => { let i = 1; while (y > FIT[i][0]) i++; const [[a, b], [c, d]] = [FIT[i - 1], FIT[i]]; return y <= 0 ? y : b + ((d - b) * (y - a)) / (c - a); };

export function mainTower(w: Part) {
  const p = new Part();
  p.add(side(true), 0, 0, 0);
  const flank = side(false);
  for (const s of [1, -1]) p.add(flank, 0, 0, 0, (s * Math.PI) / 2);
  // the back shows only above the roof of the hall
  const back = side(false);
  const keep = new Part();
  for (let i = 0; i < back.tint.length; i++) {
    const k = i * 9;
    if (Math.max(back.pos[k + 1], back.pos[k + 4], back.pos[k + 7]) < 41) continue;
    keep.tri(back.tint[i], [back.pos[k], back.pos[k + 1], back.pos[k + 2]], [back.pos[k + 3], back.pos[k + 4], back.pos[k + 5]], [back.pos[k + 6], back.pos[k + 7], back.pos[k + 8]], back.light[i]);
    keep.like(back, i);
  }
  p.add(keep, 0, 0, 0, Math.PI);
  // corner buttresses: rusticated below, smooth above
  around(p, 0, 0, LOW, (q, l) => {
    q.flat(STONE, 0, l, 0.2, 39.9, 0);
    q.box(PALE, -0.12, l + 0.12, 0.2, 1.15, 0, 0.14);
    rustic(q, STONE, 0, l, 2.05, 10.7, 0.02, 0.1, 0.56, 3, [], 0.02, 0.09);
    rustic(q, STONE, 0, l, 11.5, 14.85, 0.02, 0.1, 0.56, 3, [], 0.02, 0.09);
  });
  const lines: Array<[Pt2[], Mat]> = [
    [[[0.14, 1.15], [0.24, 1.3], [0.24, 1.45], [0.12, 1.65], [0.12, 1.9], [0, 2.05]], PALE],
    [[[0, 10.75], [0.12, 10.82], [0.12, 11], [0.26, 11.12], [0.26, 11.25], [0, 11.4]], PALE],
    [[[0, 14.9], [0.14, 15], [0.14, 15.15], [0.3, 15.3], [0.38, 15.5], [0.38, 15.66], [0.16, 15.85], [0.16, 16.5], [0, 16.75]], PALE],
    [[[0, 23.6], [0.14, 23.72], [0.14, 23.9], [0, 24.3]], PALE],
    [[[0, 30.3], [0.16, 30.4], [0.16, 30.55], [0.36, 30.75], [0.5, 30.95], [0.5, 31.12], [0.2, 31.5], [0.2, 31.9], [0, 32]], PALE],
    [[[0, 38.35], [0.1, 38.45], [0.1, 39.3], [0.52, 39.35], [0.52, 39.5], [0.66, 39.62], [0.66, 39.85], [-0.8, 39.95]], PALE],
  ];
  lines.forEach(([prof, m], i) => { if (i === 0 || i === 2 || i === 3) pierwise(p, m, LOW, prof); else belted(p, m, 0, 0, LOW, prof); });
  around(p, 0, 0, LOW, (q, l, i) => {
    corbels(q, CARVED, 0, l, 38.5, 39.35, 0.08, 0.46, 0.42);
    if (l > 0.6 && i > 0 && i < 9) parapet(q, CARVED, -0.35, l + 0.35, 39.9, 1.15, 0.42, 0.38);
  });
  // statues on the buttresses under gabled canopies, on the three open sides
  for (const a of [0, Math.PI / 2, -Math.PI / 2]) {
    const q = new Part();
    for (const s of [-1, 1]) {
      pedestal(q, s * 3.6, 6.2, 31.4, 33.4, 0.95, 0.75);
      gablet(q, CARVED, s * 3.6, 36.6, 1.35, 1.45, 6.22, 0.42, 0.7, 4);
      for (const k of [-1, 1]) p_corbel(q, s * 3.6 + k * 0.55, 36.6, 6.25);
      q.box(CARVED, s * 3.6 - 0.62, s * 3.6 + 0.62, 36.45, 36.62, 6.22, 6.72, true);
      finial(q, CARVED, s * 4.4, 41.05, 6.55, 0.8);
    }
    p.add(q, 0, 0, 0, a);
  }
  // belfry corners
  around(p, 0, 0, HIGH, (q, l) => q.flat(STONE, 0, l, 39.9, 58.4, 0));
  for (const prof of [[[0, 40], [0.2, 40.1], [0.2, 40.9], [0, 41.3]], [[0, 56.95], [0.08, 57], [0.08, 57.75], [0.62, 57.8], [0.62, 57.95], [0.76, 58.05], [0.76, 58.35], [-0.9, 58.5]]] as Pt2[][]) belted(p, PALE, 0, 0, HIGH, prof);
  pierwise(p, PALE, HIGH, [[0, 53.2], [0.12, 53.32], [0.12, 53.5], [0, 53.8]]);
  around(p, 0, 0, HIGH, (q, l, i) => {
    corbels(q, CARVED, 0, l, 57.05, 57.8, 0.06, 0.5, 0.42);
    if (i === 3 || i === 5) foilParapet(q, CARVED, -0.3, l + 0.35, 58.5, 1.3, 0.42, 1.1);
  });
  disc(p, SHADE, 0, 0, 58.45, 4.3, 4);
  disc(p, HALL, 0, 0, 57, 3.6, 4, true);
  disc(p, SHADE, 0, 0, 42.6, 3.6, 4);
  p.volume([[-6, -5], [6, -5], [6, 6], [-6, 6]], 30.5, 30.9, SHADE, SHADE);
  // back wall towards the great hall with the doors, floor and ceilings of the two open storeys
  for (const [y0, y1, r] of [[0.65, 10.6, 3.75], [15.86, 28.6, 4.05]]) {
    p.flat(HALL, -r, r, y0, y1, -r, 0.85);
    p.quad(HALL, [-r, y1, -r], [r, y1, -r], [r, y1, r], [-r, y1, r], 0.8);
    if (y0 > 9) p.quad('slab#b9b3a8', [-r, y0, r], [r, y0, r], [r, y0, -r], [-r, y0, -r]);
    door(p, 0, y0, -r + 0.02, y0 > 9 ? 1.9 : 2.4, y0 > 9 ? 4.6 : 5);
  }
  corners(p);
  crownWork(p);
  for (let i = 1; i < p.pos.length; i += 3) p.pos[i] = fit(p.pos[i]);
  // stair turrets at the back
  for (const s of [-1, 1]) {
    const [x, z, r] = [s * 4.25, -6.5, 1.35];
    belt(p, STONE, x, z, r, [[0, 28], [0, 53.6]]);
    for (const y of [37.5, 44, 50]) belt(p, PALE, x, z, r, [[0, y], [0.12, y + 0.1], [0.12, y + 0.25], [0, y + 0.45]]);
    for (const [y, a] of [[40, s * 1.9], [43, s * 2.7], [47, s * 1.9], [52, s * 2.7]]) { const q = new Part(); q.flat(DARK, -0.13, 0.13, y, y + 1.3, r / Math.cos(Math.PI / 8) * 0.93); q.box(CARVED, -0.22, 0.22, y - 0.14, y, r * 0.98, r * 1.04); p.add(q, x, 0, z, Math.round(a / (Math.PI / 4)) * (Math.PI / 4)); }
    belt(p, PALE, x, z, r, [[0, 53.3], [0.1, 53.35], [0.26, 53.6], [0.26, 53.8], [-0.1, 54]]);
    lantern(p, x, z, 54, 56.8, 1.1, 0.42, 1.0, { pin: 0.26 });
    cone(p, x, z, 56.7, 60.8, 0.85, 0.12);
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; const d: V3 = [Math.sin(a), 0, Math.cos(a)]; crockets(p, CARVED, [x + d[0] * 0.92, 56.8, z + d[2] * 0.92], [x + d[0] * 0.13, 60.7, z + d[2] * 0.13], d, 0.24, 6); }
    finial(p, CARVED, x, 60.6, z, 1.3);
  }
  w.add(p, AXIS, 0, 0);
}
const p_corbel = (p: Part, x: number, y: number, z: number) => { p.prism(CARVED, [[x - 0.06, y - 0.4], [x + 0.06, y - 0.4], [x + 0.12, y], [x - 0.12, y]], z, z + 0.4); };

/** octagonal corner turrets beside the clocks with their open lanterns */
function corners(p: Part) {
  const c = 3.42;
  const q = new Part();
  const r = 1.13;
  const f = new Part();
  const slit = op(0, 0.36, 59.6, 62.6, 0.4);
  wall(f, STONE, -half(r), half(r), 58.4, 67, [slit], r, 0.25, 3);
  f.flat(DARK, -0.2, 0.2, 59.5, 62.7, r - 0.24);
  gablet(f, CARVED, 0, 62.3, 0.75, 0.95, r, 0.14, 0.4, 2);
  round(q, f, 0, 0, 8);
  belt(q, PALE, 0, 0, r, [[0, 66.1], [0.1, 66.2], [0.1, 66.32], [0.02, 66.4], [0.02, 66.7], [0.32, 67.15], [0.32, 67.35], [0.42, 67.45], [0.42, 67.72], [0.1, 67.9]]);
  const g = new Part();
  g.flat(CARVED, -half(1.32), half(1.32), 67.85, 69.1, 1.32);
  bars(g, PALE, new Tracery(0.06).foiled(0, 0, 0.36, 4).bars, 0, 68.5, 1.34);
  round(q, g, 0, 0, 8);
  belt(q, PALE, 0, 0, 1.32, [[0, 69.05], [0.07, 69.1], [0.07, 69.24], [-0.3, 69.35]]);
  lantern(q, 0, 0, 69.3, 73.1, 1.08, 0.44, 1.15, { pin: 0.27 });
  belt(q, CARVED, 0, 0, 0.78, [[0, 73.1], [0, 73.9]]);
  lantern(q, 0, 0, 73.9, 75.4, 0.7, 0.28, 0.75, { pin: 0.17, foot: 0.1, t: 0.16 });
  cone(q, 0, 0, 75.3, 77.6, 0.5, 0.07);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; const d: V3 = [Math.sin(a), 0, Math.cos(a)]; crockets(q, CARVED, [d[0] * 0.54, 75.4, d[2] * 0.54], [d[0] * 0.08, 77.5, d[2] * 0.08], d, 0.17, 5); }
  finial(q, CARVED, 0, 77.4, 0, 1);
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) p.add(q, sx * c, 0, sz * c);
  // slender buttresses in front of the turrets, over the ones of the belfry
  const b = new Part();
  for (const s of [-1, 1]) {
    pinnacle(b, CARVED, s * 3.45, 4.95, 58.4, 0.78, 4, 4.3, 0);
    for (const k of [-1, 1]) pinnacle(b, CARVED, s * 3.45 + k * 0.42, 5.2, 62.2, 0.2, 1.1, 1.1, 0, false);
  }
  for (let i = 0; i < 4; i++) p.add(b, 0, 0, 0, (i * Math.PI) / 2);
}

/** octagon, openwork stages and the tip */
function crownWork(p: Part) {
  const r = 3.3;
  const h = half(r);
  const f = new Part();
  const tall = op(0, 0.92, 70.4, 78.1, 0.95);
  const low = op(0, 0.8, 68.3, 69.75, 0.4);
  wall(f, STONE, -h, h, 68, 70, [low], r, 0.4, 3);
  f.flat(DARK, -0.45, 0.45, 68.2, 69.9, r - 0.38);
  sweep(f, CARVED, outline(low, 3), [[0, r], [0, r + 0.06], [0.1, r + 0.06], [0.12, r]]);
  mould(f, PALE, -h, h, ledge(69.9, 0.3, 0.14), r);
  pierced(f, STONE, h, 70, 79, [tall], r, 0.6, 4);
  for (const s of [-1, 1]) { shaft(f, SHAFT, s * 0.54, r + 0.02, 70.45, 77.15, 0.08); f.box(STONE, s * h - (s > 0 ? 0.42 : 0), s * h + (s > 0 ? 0 : 0.42), 70, 77, r, r + 0.12); }
  mould(f, CARVED, -h, -0.46, ledge(76.95, 0.3, 0.14), r); mould(f, CARVED, 0.46, h, ledge(76.95, 0.3, 0.14), r);
  sweep(f, CARVED, head(tall, 4), [[0, r], [0.02, r + 0.1], [0.14, r + 0.14], [0.26, r + 0.2], [0.38, r + 0.12], [0.42, r]]);
  mould(f, PALE, -h - 0.1, h + 0.1, [[0, 78.55], [0.1, 78.6], [0.1, 78.72], [0.3, 78.9], [0.3, 79.08], [-1.1, 79.3]], r);
  f.dentils(CARVED, -h, h, 78.72, 78.84, r + 0.08, r + 0.2, 0.2);
  // iron stays across the openings
  for (const y of [72.4, 75.2]) f.box('#5b5f5c', -0.46, 0.46, y, y + 0.08, r - 0.35, r - 0.27);
  round(p, f, 0, 0, 8);
  disc(p, SHADE, 0, 0, 70.02, r); disc(p, HALL, 0, 0, 78.9, r - 0.4, 8, true);
  // second stage: twin gabled openings between free pinnacles
  const s = 2.25;
  const k = half(s);
  const g = new Part();
  const two = [-1, 1].map((q) => op(q * 0.42, 0.6, 79.6, 81.55, 0.42));
  pierced(g, CARVED, k, 79.2, 82.2, two, s, 0.35, 3);
  for (const o of two) gablet(g, CARVED, o.x, 81.35, 0.84, 1.15, s - 0.1, 0.24, 0.5, 2);
  shaft(g, SHAFT, 0, s + 0.05, 79.4, 81.2, 0.07);
  mould(g, PALE, -k, k, ledge(82.1, 0.3, 0.14), s);
  // third stage: tall openings
  const long = op(0, 0.7, 82.75, 87.1, 0.75);
  pierced(g, CARVED, k, 82.3, 87.6, [long], s, 0.4, 4);
  sweep(g, CARVED, outline(long, 4), [[0, s], [0, s + 0.08], [0.1, s + 0.08], [0.16, s]]);
  gablet(g, CARVED, 0, 86.6, k * 1.75, 1.95, s - 0.12, 0.26, 0.8, 4);
  for (const y of [84.4, 85.9]) g.box('#5b5f5c', -0.35, 0.35, y, y + 0.07, s - 0.2, s - 0.13);
  round(p, g, 0, 0, 8);
  const [R, S] = [3.05 / Math.cos(Math.PI / 8), s / Math.cos(Math.PI / 8)];
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * Math.PI * 2;
    const [u, v] = [Math.sin(a), Math.cos(a)];
    pinnacle(p, CARVED, u * R, v * R, 79.1, 0.4, 2.1, 2.2, a);
    pinnacle(p, CARVED, u * S, v * S, 82.3, 0.4, 5.1, 1.9, a, false);
    // little flying bars between stage and pinnacle, and gargoyles
    p.limb(CARVED, [u * S, 81.7, v * S], [u * R, 80.8, v * R], 0.09, 0.09, 5);
    p.limb(CARVED, [u * S, 85.35, v * S], [u * (S + 0.75), 85.5, v * (S + 0.75)], 0.13, 0.08, 5);
    knob(p, CARVED, [u * (S + 0.8), 85.55, v * (S + 0.8)], [0.13, 0.11, 0.13], 6, 4);
  }
  disc(p, SHADE, 0, 0, 79.22, s); disc(p, SHADE, 0, 0, 87.5, s - 0.1);
  cone(p, 0, 0, 87.4, 88.3, 1.9, 1.3);
  lantern(p, 0, 0, 88.2, 91.4, 1.12, 0.5, 1.05, { posts: true, pin: 0.22, foot: 0.05, t: 0.2 });
  // drum, crown of small gables, lead cap that carries the Rathausmann
  belt(p, CARVED, 0, 0, 0, [[1.05, 91.4], [0.62, 92.6], [0.6, 94.2], [0.72, 94.35], [0.72, 94.5], [0.5, 94.6]]);
  const t = new Part();
  gablet(t, CARVED, 0, 93.9, 0.5, 0.62, 0.6, 0.12, 0.32, 2);
  round(p, t, 0, 0, 8);
  p.lathe(COPPER, [[0.5, 94.55], [0.44, 94.95], [0.3, 95.25], [0.36, 95.35], [0.36, 95.45], [0.2, 95.62], [0.4, 95.78], [0.42, 95.9], [0, 95.92]], 0, 0, 14);
}

// ---------------------------------------------------------------- the four small towers

const S = 3.2;
/** one side of a small tower below its gallery; x from its middle, z = 0 its outermost plane */
export function smallSide(o: { below?: boolean; arms?: boolean; flowers?: boolean; skip?: number } = {}): Part {
  const p = new Part();
  const z = -0.65;
  const w = 2.05;
  if (o.below ?? true) {
    const arch = archway(p, 0, z, 3.1, 5.6, 8.35, 0.8);
    wall(p, STONE, -w, w, 0.65, 9.7, [arch], z, 0.8, 7);
    for (const s of [-1, 1]) { shaft(p, CARVED, s * 1.5, z - 0.05, 1.5, 5.65, 0.14, true, 0.6); shaft(p, CARVED, s * 1.36, z - 0.4, 1.5, 5.65, 0.14, true, 0.6); p.box(PALE, s * 1.5 - 0.3, s * 1.5 + 0.3, 0.65, 1.5, z - 0.8, z + 0.16); }
    mould(p, PALE, -w, w, [[0, 9.65], [0.12, 9.7], [0.12, 9.78], [0.05, 9.8], [0.05, 10.1], [0.22, 10.22], [0.22, 10.32], [0, 10.46]], z);
    const ops = [-1, 1].map((s) => op(s * 0.95, 1.02, 10.75, 13.2, 0));
    wall(p, STONE, -w, w, 10.3, 15.2, ops, z, 0.28);
    for (const q of ops) { glazeLow(p, q, z - 0.26); sweep(p, CARVED, outline(q), [[0, z], [0, z + 0.06], [0.09, z + 0.06], [0.1, z]], false, 0.09); }
    // shaft under the balcony on a carved foot
    p.prism(CARVED, [[-0.1, 10.65], [0.1, 10.65], [0.2, 11.25], [-0.2, 11.25]], z, z + 0.4); knob(p, CARVED, [0, 10.95, z + 0.32], [0.17, 0.26, 0.18]);
    shaft(p, SHAFT, 0, z + 0.26, 11.25, 13.4, 0.14, false);
    mould(p, PALE, -w, w, [[0, 13.8], [0.14, 13.9], [0.14, 14.1], [0.34, 14.3], [0.34, 14.5], [0, 14.75]], z);
    bowBalcony(p, 0, 14.5, z + 0.02, 1.7, o.flowers ?? true);
    // open arch of the first floor with its tracery
    const T = o.arms ? { cap: 18.2, mid: 20.6, top: 22.7, rise: 2.7 } : { cap: 19.4, mid: 21.95, top: 25.6, rise: 3.5 };
    const big = op(0, 3.2, 14.6, T.top, T.rise);
    wall(p, STONE, -w, w, 14.6, 27.4, [big], z, 0.7, 7);
    sweep(p, CARVED, head(big, 7), [[0, z - 0.02], [0.02, z + 0.07], [0.16, z + 0.07], [0.24, z + 0.02], [0.36, z + 0.15], [0.46, z + 0.1], [0.5, z]]);
    openwork(p, 0, z - 0.4, 2.95, T, 0, !o.arms);
    shaft(p, SHAFT, 0, z - 0.4, 14.6, T.cap, 0.12, false, 0.5);
    for (const s of [-1, 1]) for (const [d, e, y] of [[0.18, 0.4, T.cap], [0.04, 0.08, big.sp]]) shaft(p, CARVED, s * (1.6 - d), z - e, 14.6, y, 0.1, true, 0.4);
    if (o.arms) {
      // the double eagle in a quatrefoil with buds in its corners
      eagle(p, 0, 23.98, z + 0.02, 2.3);
      bars(p, CARVED, new Tracery(0.2).foils(0, 0, 1.55, 4, Math.PI / 2, 1).bars, 0, 25.08, z + 0.02);
      for (const u of [-1, 1]) for (const v of [-1, 1]) for (const [d, k] of [[0.98, 0.3], [1.22, 0.36]]) bud(p, CARVED, [u * d, 25.08 + v * d, z + 0.06], [u * 0.7, v * 0.7, 0.15], k);
      // this window is glazed
      glaze(p, big, z - 0.62, '#3a3733', { mull: false, bar: 0.05, n: 7, transom: 18, lit: 0.3, glass: '#39404b' });
      p.quad(HALL, [2.8, 14.5, z - 0.75], [-2.8, 14.5, z - 0.75], [-2.8, 28.5, z - 0.75], [2.8, 28.5, z - 0.75], 0.8);
    }
    for (let i = 0; i < 5; i++) p.add(petals(), (i - 2) * 0.72, 26.95, z + 0.01, 0, 0.27);
    mould(p, PALE, -w, w, [[0, 27.35], [0.14, 27.45], [0.14, 27.6], [0.4, 27.85], [0.46, 28.1], [0.46, 28.25], [0, 28.7]], z);
    // corner piers
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [w, S] : [-S, -w];
      if (s === o.skip) {
        // towards the wing the wall runs on without a pier
        p.flat(STONE, a, b, 0.2, 29, z);
        for (const prof of [[[0, 9.65], [0.12, 9.75], [0.22, 10.22], [0.22, 10.32], [0, 10.46]], [[0, 13.8], [0.14, 13.9], [0.14, 14.1], [0.34, 14.3], [0.34, 14.5], [0, 14.75]], [[0, 27.35], [0.14, 27.45], [0.14, 27.6], [0.4, 27.85], [0.46, 28.1], [0.46, 28.25], [0, 28.7]]] as Pt2[][]) mould(p, PALE, a, b, prof, z);
        continue;
      }
      p.flat(STONE, a, b, 0.2, 29, 0);
      const side = (s > 0 ? [[S, 0.2, 0], [S, 0.2, -1.4], [S, 29, -1.4], [S, 29, 0]] : [[-S, 0.2, -1.4], [-S, 0.2, 0], [-S, 29, 0], [-S, 29, -1.4]]) as V3[];
      p.quad(STONE, side[0], side[1], side[2], side[3]);
      const e = s > 0 ? w : -w;
      if (s > 0) p.quad(STONE, [e, 0.2, z], [e, 0.2, 0], [e, 29, 0], [e, 29, z]); else p.quad(STONE, [e, 0.2, 0], [e, 0.2, z], [e, 29, z], [e, 29, 0]);
      rustic(p, STONE, a, b, 1.75, 9.5, 0.01, 0.1, 0.56, 3, [], 0.02, 0.09);
      rustic(p, STONE, a, b, 10.55, 13.7, 0.01, 0.1, 0.56, 3, [], 0.02, 0.09);
      const q = new Part();
      const ring: Pt2[] = s > 0 ? [[a, z], [a, 0], [b, 0]] : [[a, 0], [b, 0], [b, z]];
      for (const prof of [[[0, 0.2], [0.24, 0.2], [0.24, 1.2], [0.12, 1.45], [0.12, 1.6], [0, 1.75]], [[0, 9.6], [0.12, 9.7], [0.12, 10.05], [0.24, 10.2], [0.24, 10.34], [0, 10.52]], [[0, 13.75], [0.14, 13.85], [0.14, 14.05], [0.34, 14.25], [0.34, 14.5], [0.16, 14.65], [0.16, 15.4], [0, 15.6]], [[0, 22.1], [0.12, 22.2], [0.12, 22.38], [0, 22.7]], [[0, 27.35], [0.14, 27.45], [0.14, 27.6], [0.4, 27.85], [0.46, 28.1], [0.46, 28.25], [0.1, 28.7], [0.1, 29], [-0.3, 29.05]]] as Pt2[][]) q.run(ring, prof, PALE);
      p.add(q, 0, 0, 0);
    }
  }
  return p;
}
function glazeLow(p: Part, o: Op, z: number) {
  p.flat('glass#3a4a54', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, z);
  p.detail(0.08, () => { sweep(p, '#74402a', outline(o), [[-0.07, z], [-0.07, z + 0.05], [0, z + 0.05]], true); p.box('#74402a', o.x - 0.04, o.x + 0.04, o.lo, o.hi, z, z + 0.06); p.box('#74402a', o.x - o.w / 2, o.x + o.w / 2, o.lo + 1.5, o.lo + 1.58, z, z + 0.06); });
}

/** square storey with two arches and statues on the corners, 29–37 */
export function statueStorey(w: number, o: { y0?: number; open?: boolean; plain?: Pt2; at?: number } = {}): Part {
  // `plain`: 1 leaves out the corner statue at that end; `at` moves the windows; drawn for one side; x from the middle, z = 0 at the plane of the wall
  const p = new Part();
  const y = o.y0 ?? 29;
  const h = w / 2;
  const c = o.at ?? 0;
  const ops = [-1, 1].map((s) => op(c + s * 0.72, 1.02, y + 1.9, y + 5.7, 0.85));
  // two small slots below each window
  const slots = ops.flatMap((q) => [-1, 1].map((s) => op(q.x + s * 0.23, 0.26, y + 0.85, y + 1.45, 0.2)));
  wall(p, STONE, -h, h, y - 0.05, y + 1.6, slots, 0, 0.3, 3);
  for (const q of slots) p.flat(DARK, q.x - 0.14, q.x + 0.14, q.lo, q.hi, -0.28);
  wall(p, STONE, -h, h, y + 1.6, y + 6.4, ops, 0, 0.5, 4);
  for (const q of ops) {
    if (o.open) { p.flat(DARK, q.x - 0.6, q.x + 0.6, q.lo, q.hi + 0.1, -0.49, 0.9); }
    else {
      p.rooms.length = Math.max(p.rooms.length, 0);
      glassy(p, q, -0.4);
    }
    sweep(p, CARVED, head(q, 4), [[0, -0.02], [0.02, 0.07], [0.12, 0.08], [0.2, 0.14], [0.3, 0.1], [0.33, 0]]);
  }
  for (const x of [-1.32, 0, 1.32]) shaft(p, SHAFT, c + x, 0.05, y + 0.75, y + 4.85, 0.1, true, 0.4);
  mould(p, PALE, -h, h, ledge(y + 0.45, 0.3, 0.16), 0);
  mould(p, PALE, -h - 0.02, h + 0.02, [[0, y + 5.9], [0.1, y + 5.95], [0.1, y + 6.05], [0, y + 6.1]], 0);
  corbels(p, CARVED, -h - 0.3, h + 0.3, y + 6.1, y + 6.95, 0, 0.55, 0.42);
  p.flat(STONE, -h, h, y + 6.3, y + 7.1, 0);
  // gabled canopies over the corner statues
  for (const s of [-1, 1]) {
    if (o.plain?.[s > 0 ? 1 : 0]) continue;
    const x = s * (h - 0.62);
    pedestal(p, x, 0.02, y - 0.1, y + 1.85, 0.92, 0.72);
    gablet(p, CARVED, x, y + 4.75, 1.2, 1.35, 0.02, 0.42, 0.6, 4);
    p.box(CARVED, x - 0.55, x + 0.55, y + 4.6, y + 4.77, 0.02, 0.48, true);
    for (const k of [-1, 1]) p_corbel(p, x + k * 0.48, y + 4.62, 0.03);
  }
  return p;
}
function glassy(p: Part, o: Op, z: number) {
  const h = head(o, 4);
  p.flat('glass#46545c', o.x - o.w / 2, o.x + o.w / 2, o.lo, o.sp, z);
  for (let i = 0; i + 1 < h.length; i++) p.tri('glass#46545c', [o.x, o.sp, z], [...h[i + 1], z], [...h[i], z]);
  p.detail(0.08, () => {
    sweep(p, '#74402a', outline(o, 4), [[-0.07, z], [-0.07, z + 0.05], [0, z + 0.05]], true);
    p.box('#74402a', o.x - 0.045, o.x + 0.045, o.lo, o.hi - 0.05, z, z + 0.06);
    for (const y of [o.lo + 1.2, o.sp]) p.box('#74402a', o.x - o.w / 2, o.x + o.w / 2, y, y + 0.08, z, z + 0.055);
  });
}
/** deck with cornice and parapet over a square storey of half width h */
export function gallery(p: Part, h: number, y: number) {
  const ring: Pt2[] = [[-h, h], [h, h], [h, -h], [-h, -h]];
  p.run(ring, [[0.02, y - 0.15], [0.56, y - 0.12], [0.56, y + 0.02], [0.7, y + 0.12], [0.76, y + 0.28], [0.76, y + 0.42], [0.2, y + 0.55]], PALE, true);
  p.volume(ring.map(([a, b]): Pt2 => [a * 1.12, b * 1.12]), y + 0.5, y + 0.52, SHADE, SHADE);
  const r = h + 0.5;
  for (let i = 0; i < 4; i++) {
    const q = new Part();
    for (const [a, b] of [[-r + 0.2, -r * 0.42], [-r * 0.42 + 0.36, r * 0.42 - 0.36], [r * 0.42, r - 0.2]]) parapet(q, CARVED, a, b, y + 0.52, 1.1, r - 0.12, 0.36);
    for (const x of [-r * 0.42 + 0.18, r * 0.42 - 0.18]) { q.box(CARVED, x - 0.19, x + 0.19, y + 0.5, y + 1.66, r - 0.32, r + 0.08, true); finial(q, CARVED, x, y + 1.66, r - 0.12, 0.7); }
    q.box(CARVED, r - 0.36, r + 0.1, y + 0.5, y + 1.7, r - 0.36, r + 0.1, true);
    finial(q, CARVED, r - 0.13, y + 1.7, r - 0.13, 0.9);
    p.add(q, 0, 0, 0, (i * Math.PI) / 2);
  }
}

/** everything of a small tower above the square storey, from its gallery at 36 */
export function smallTop(): Part {
  const p = new Part();
  gallery(p, 2.75, 35.95);
  // octagon with long openings between corner pinnacles
  const r = 2.4;
  const h = half(r);
  belt(p, PALE, 0, 0, r, [[0.55, 36.4], [0.55, 38.4], [0.42, 38.55], [0.42, 38.7], [0, 39.3]]);
  for (let i = 0; i < 4; i++) {
    const q = new Part();
    const o = op(0, 0.95, 36.5, 38.55, 0.48);
    q.box(CARVED, -0.75, 0.75, 36.4, 39.05, r + 0.3, r + 0.62);
    q.flat(DARK, -0.45, 0.45, 36.5, 38.05, r + 0.63);
    for (let k = 0, e = head(o, 4); k + 1 < e.length; k++) q.tri(DARK, [0, 38.05, r + 0.63], [...e[k + 1], r + 0.63], [...e[k], r + 0.63]);
    sweep(q, CARVED, outline(o, 4), [[0, r + 0.62], [0, r + 0.7], [0.12, r + 0.7], [0.16, r + 0.62]]);
    p.add(q, 0, 0, 0, (i * Math.PI) / 2);
  }
  const f = new Part();
  const o = op(0, 0.62, 39.9, 44.05, 0.62);
  pierced(f, STONE, h, 39.2, 45, [o], r, 0.5, 4);
  sweep(f, CARVED, head(o, 4), [[0, r], [0.02, r + 0.07], [0.12, r + 0.08], [0.22, r + 0.16], [0.32, r + 0.12], [0.35, r]]);
  for (const s of [-1, 1]) shaft(f, SHAFT, s * 0.4, r + 0.02, 39.85, 43.45, 0.07);
  mould(f, CARVED, -h, -0.32, ledge(43.3, 0.24, 0.12), r); mould(f, CARVED, 0.32, h, ledge(43.3, 0.24, 0.12), r);
  corbels(f, CARVED, -h - 0.05, h + 0.05, 44.5, 45.15, r, 0.42, 0.36);
  round(p, f, 0, 0, 8);
  belt(p, PALE, 0, 0, r, [[0, 44.4], [0.06, 44.45], [0.06, 45.1], [0.44, 45.15], [0.44, 45.3], [0.58, 45.4], [0.58, 45.62], [-0.9, 45.75]]);
  disc(p, HALL, 0, 0, 44.6, r - 0.4, 8, true); disc(p, SHADE, 0, 0, 39.3, r - 0.4);
  // pierced gallery
  const R = 2.72;
  const g = new Part();
  foilParapet(g, CARVED, -half(R) + 0.14, half(R) - 0.14, 45.72, 1.15, R - 0.1);
  round(p, g, 0, 0, 8);
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * Math.PI * 2; const q = new Part(); q.box(CARVED, -0.17, 0.17, 45.7, 47, -0.17, 0.17, true); finial(q, CARVED, 0, 47, 0, 0.7); const c = (R - 0.1) / Math.cos(Math.PI / 8); p.add(q, Math.sin(a) * c, 0, Math.cos(a) * c, a); }
  // corner pinnacles
  for (const [x, z] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) pinnacle(p, CARVED, x * 2.42, z * 2.42, 36.4, 0.92, 4.6, 3.6);
  // lantern of two storeys, drum, cap and vane
  belt(p, CARVED, 0, 0, 0, [[1.98, 45.7], [1.98, 47.9], [2.08, 48], [2.08, 48.12], [1.8, 48.35]]);
  const door = new Part();
  door.flat(DARK, -0.26, 0.26, 46.6, 47.4, 1.99); sweep(door, CARVED, outline(op(0, 0.52, 46.6, 47.65, 0.26), 3), [[0, 1.98], [0, 2.04], [0.09, 2.04], [0.1, 1.98]]);
  round(p, door, 0, 0, 8);
  lantern(p, 0, 0, 48.3, 51.1, 1.75, 0.52, 1.25, { pin: 0.32, foot: 0.4 });
  cone(p, 0, 0, 51.1, 52.3, 1.55, 1.02);
  belt(p, PALE, 0, 0, 1.0, [[0, 52.2], [0.14, 52.3], [0.14, 52.42], [0, 52.55]]);
  lantern(p, 0, 0, 52.5, 54.5, 0.95, 0.4, 0.8, { posts: true, pin: 0.18, foot: 0.05, t: 0.18 });
  belt(p, CARVED, 0, 0, 0, [[0.9, 54.5], [0.52, 55.3], [0.52, 56.2], [0.62, 56.3], [0.62, 56.45], [0.5, 56.6], [0.42, 57], [0.24, 57.3], [0.2, 57.5]]);
  const t = new Part();
  gablet(t, CARVED, 0, 56.05, 0.42, 0.42, 0.52, 0.1, 0.2, 1);
  round(p, t, 0, 0, 8);
  vane(p, 0, 57.4, 0, 3.7);
  return p;
}
