import type { Pt2 } from '../../../types';
import { letters } from '../judenplatz/letters';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { husks, scroll, smooth, strip, volute } from '../../heroes/palaceKit';
import { festoon, mask, rosette, stroke } from '../../heroes/ringOrnament';
import { FOOT, GOLD, GREY, IRON, LEAD, PALE, plate, sprig, whole, YELLOW } from './parts';

/**
 * The two portals to Wipplingerstraße, number 6 and number 8, alike in every photo. Measured in "20250503 Altes Rathaus Vienna 01" (Flocci Nivis, CC BY-SA 4.0),
 * details from "Wien-Innenstadt, Portal zum Alten Rathaus" (Dguendel, CC BY 4.0). The seated women on the entablatures and the boys beside the arms are listed in sculptures.json.
 */
const WOOD: Mat = '#48301f';
const DARK: Mat = '#362317';
const SLAB: Mat = '#cbc4b8';

/** head of the opening from right to left: a flat arch whose ends drop into scrolls */
const HEAD: Pt2[] = smooth([[1.38, 3.98], [1.3, 4.2], [1.08, 4.42], [0.72, 4.56], [0, 4.62], [-0.72, 4.56], [-1.08, 4.42], [-1.3, 4.2], [-1.38, 3.98]], 4);

export function portal(p: Part, open: boolean, number: string) {
  // wall over the opening, between it and the window
  for (let i = 0; i + 1 < HEAD.length; i++) {
    const [a, b] = [HEAD[i], HEAD[i + 1]];
    p.quad(PALE, [...b, 0.04], [...a, 0.04], [a[0], 5.02, 0.04], [b[0], 5.02, 0.04]);
    p.quad(PALE, [...a, 0.04], [...b, 0.04], [...b, -0.75], [...a, -0.75], 0.75);
  }
  for (const s of [-1, 1] as const) half(p, s);
  // band of the arch with its rolled ends
  for (const [w, d, k] of [[0.3, 0.13, 0.17], [0.2, 0.19, 0.17], [0.07, 0.24, 0.06], [0.05, 0.23, 0.27]]) {
    const o = HEAD.map(([u, v], i): Pt2 => { const [a, b] = [HEAD[Math.max(0, i - 1)], HEAD[Math.min(HEAD.length - 1, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [u + ((b[1] - a[1]) / l) * k, v - ((b[0] - a[0]) / l) * k]; });
    strip(p, PALE, o, o.map(() => w), 0.04, d);
  }
  // keystone in the shape of a lyre with a small face
  for (const s of [-1, 1] as const) { const o = smooth([[0.1, 4.6], [0.2, 4.72], [0.14, 4.86], [0.24, 5.0]], 4).map(([u, v]): Pt2 => [s * u, v]); strip(p, GREY, o, o.map(() => 0.08), 0.1, 0.24); volute(p, GREY, s * 0.24, 4.95, 0.12, 0.1, s, 0.24, 1.6); }
  plate(p, GREY, [[-0.12, 4.58], [0.12, 4.58], [0.17, 4.98], [-0.17, 4.98]], 0.1, 0.27);
  p.detail(0.1, () => { mask(p, GREY, 0, 4.86, 0.27, 0.2); sprig(p, GREY, 0, 4.72, 0.28, 0.16, 0.2, 0.06, Math.PI); });
  doors(p, open);
  // enamel plate with the house number on the left jamb
  p.box('#23305e', -1.62, -1.4, 2.5, 2.78, 0.02, 0.05); letters(p, '#eef0f4', number, 0.13, (u, v): V3 => [-1.51 + u, 2.6 + v, 0.052], 0.15); p.detail(0.02, () => p.text('#eef0f4', 'WIPPLINGERSTR.', -1.51, 2.53, 0.022, 0.051, 0));
  arms(p);
}

/** column on its pedestal with everything that belongs to one side */
function half(p: Part, s: 1 | -1) {
  const x = s * 2.14;
  const X = (a: number, b: number): [number, number] => (s > 0 ? [a, b] : [-b, -a]);
  // wall of the bay behind the column and beside the arch
  p.box(PALE, ...X(1.38, 2.98), FOOT, 6.2, -0.75, 0.04);
  p.box(PALE, ...X(1.3, 1.42), FOOT, 3.98, -0.75, 0.02);
  // jamb, impost and the scroll under it that reaches into the opening
  p.box(PALE, ...X(1.44, 1.8), 1.16, 3.74, 0.04, 0.12);
  p.run(s > 0 ? [[1.2, 0.02], [1.2, 0.12], [1.84, 0.12], [1.84, 0.04]] : [[-1.84, 0.04], [-1.84, 0.12], [-1.2, 0.12], [-1.2, 0.02]], [[0, 3.72], [0.03, 3.74], [0.04, 3.8], [0.08, 3.83], [0.09, 3.9], [0.13, 3.93], [0.13, 3.99], [0, 4.01]], PALE);
  p.box(PALE, ...X(1.2, 1.84), 3.72, 3.99, -0.7, 0.12, true);
  volute(p, PALE, s * 1.27, 4.16, 0, 0.15, s === 1 ? -1 : 1, 0.3, 1.9);
  volute(p, PALE, s * 1.33, 3.58, 0, 0.13, s === 1 ? -1 : 1, 0.22, 1.8);
  volute(p, PALE, s * 1.38, 3.24, 0, 0.085, s, 0.2, 1.6);
  { const o = smooth([[1.24, 3.5], [1.3, 3.38], [1.42, 3.32]], 4).map(([u, v]): Pt2 => [s * u, v]); strip(p, PALE, o, o.map(() => 0.09), 0, 0.2); }
  // guard stone beside the gate
  const guard: Array<[Pt2[], number, number]> = [[[[1.12, -0.3], [1.12, 0.3], [1.3, 0.42], [1.72, 0.42]], FOOT, 0.52], [[[1.36, -0.3], [1.36, 0.16], [1.42, 0.2], [1.72, 0.2]], 1.0, 1.0]];
  const [lo, hi] = [guard[0][0], guard[1][0]].map((o) => o.map(([u, v]): Pt2 => [s * u, v]));
  for (let i = 0; i < 3; i++) for (const [a, b, c, d] of [[lo[i], lo[i + 1], FOOT, 0.52]] as Array<[Pt2, Pt2, number, number]>) { const q: V3[] = [[a[0], c, a[1]], [b[0], c, b[1]], [b[0], d, b[1]], [a[0], d, a[1]]]; if (s > 0) p.quad(SLAB, q[0], q[1], q[2], q[3]); else p.quad(SLAB, q[1], q[0], q[3], q[2]); }
  for (let i = 0; i < 3; i++) { const q: V3[] = [[lo[i][0], 0.52, lo[i][1]], [lo[i + 1][0], 0.52, lo[i + 1][1]], [hi[i + 1][0], 1.0, hi[i + 1][1]], [hi[i][0], 1.0, hi[i][1]]]; if (s > 0) p.quad(SLAB, q[0], q[1], q[2], q[3]); else p.quad(SLAB, q[1], q[0], q[3], q[2]); }
  p.box(SLAB, ...X(1.36, 1.72), 0.98, 1.0, -0.3, 0.2);
  // pedestal with cut corners in two stages, column, half pilasters behind it
  const oct = (w: number, f: number, c: number): Pt2[] => ([[-w, 0.02], [-w, f - c], [-w + c, f], [w - c, f], [w, f - c], [w, 0.02]] as Pt2[]).map(([u, v]): Pt2 => [x + u, v]);
  p.run(oct(0.56, 0.98, 0.2), [[0.03, FOOT], [0.03, 0.8], [0, 0.84], [0, 1.2], [0.03, 1.22], [0.03, 1.27], [-0.2, 1.28]], SLAB);
  { const o = oct(0.56, 0.98, 0.2); for (let i = 1; i + 1 < o.length; i++) p.tri(SLAB, [o[0][0], 1.275, o[0][1]], [o[i][0], 1.275, o[i][1]], [o[i + 1][0], 1.275, o[i + 1][1]]); }
  const z = 0.56;
  p.box(PALE, x - 0.33, x + 0.33, 1.27, 1.34, z - 0.33, z + 0.33, true);
  p.lathe(PALE, [[0.33, 1.34], [0.35, 1.38], [0.33, 1.43], [0.27, 1.45], [0.265, 1.49], [0.3, 1.52], [0.29, 1.56], [0.235, 1.6], [0.235, 2.9], [0.231, 3.6], [0.222, 4.3], [0.205, 5.02], [0.225, 5.05], [0.225, 5.09], [0.2, 5.1], [0.215, 5.2]], x, z, 28);
  p.detail(0.015, () => p.lathe('#a9a59c', [[0.2325, 3.246], [0.2335, 3.25], [0.2325, 3.254]], x, z, 28));
  for (const k of [-1, 1]) { const u = x + k * 0.3; p.box(PALE, u - 0.12, u + 0.12, 1.36, 5.12, 0.04, 0.17); p.box(PALE, u - 0.15, u + 0.15, 1.28, 1.36, 0.04, 0.21); p.box(PALE, u - 0.14, u + 0.14, 1.36, 1.46, 0.04, 0.19); }
  capital(p, x, z);
  // block of entablature over the column, drawn back to the wall in hollow sides
  const wing = (h: number, f: number): Pt2[] => {
    const n = 7;
    const l = Array.from({ length: n }, (_, i): Pt2 => { const t = i / n; const a = (t * Math.PI) / 2; return [x - h - (1 - t) * (0.62 - h * 0.35) * (1 - Math.sin(a) * 0.35), 0.04 + (f - 0.04) * (1 - Math.cos(a)) * 0.86]; });
    return [...l, [x - h, f * 0.9], [x - h * 0.62, f], [x + h * 0.62, f], [x + h, f * 0.9], ...[...l].reverse().map(([u, v]): Pt2 => [2 * x - u, v])];
  };
  p.box(PALE, x - 0.34, x + 0.34, 5.52, 6.24, 0.04, z + 0.3, true);
  p.run([[x - 0.34, 0.04], [x - 0.34, z + 0.3], [x + 0.34, z + 0.3], [x + 0.34, 0.04]], [[0, 5.5], [0.02, 5.52], [0.02, 5.59], [0.05, 5.61], [0.05, 5.68], [0.11, 5.74], [0.12, 5.78], [0, 5.82]], PALE);
  p.run([[s > 0 ? 0.98 : -2.98, 0.04], [s > 0 ? 2.98 : -0.98, 0.04]], [[0.02, 5.46], [0.04, 5.48], [0.04, 5.6], [0.07, 5.62], [0.07, 5.7], [0.12, 5.75], [0.12, 5.79], [0, 5.83]], PALE);
  const o = wing(0.4, 0.96);
  p.run(o, [[-0.04, 6.16], [-0.02, 6.2], [0.02, 6.22], [0.05, 6.3], [0.14, 6.34], [0.15, 6.42], [0.2, 6.47], [0.22, 6.52]], PALE);
  p.run(o, [[0.24, 6.52], [0.24, 6.545], [-0.1, 6.56]], LEAD);
  // underside and top of the slab
  for (let i = 0; i + 1 < o.length; i++) { const [a, b] = [o[i], o[i + 1]]; const m: Pt2 = [x, 0.04]; p.tri(LEAD, [m[0], 6.55, m[1]], [a[0], 6.55, a[1]], [b[0], 6.55, b[1]]); p.tri(PALE, [m[0], 6.17, m[1]], [b[0], 6.17, b[1]], [a[0], 6.17, a[1]], 0.75); }
  p.box(GREY, x - 0.42, x + 0.42, 6.55, 6.64, 0.12, 0.92);
  // two hollow strips that close the bay towards the yellow wall
  p.box(PALE, ...X(2.72, 2.9), 1.2, 5.46, 0.04, 0.09);
}

/** capital with four diagonal scrolls and a garland between them */
function capital(p: Part, x: number, z: number) {
  p.lathe(PALE, [[0.21, 5.18], [0.22, 5.3], [0.27, 5.38], [0.25, 5.42]], x, z, 20);
  p.box(PALE, x - 0.33, x + 0.33, 5.43, 5.52, z - 0.33, z + 0.33, true);
  for (let k = 0; k < 4; k++) {
    const q = new Part();
    for (const s of [-1, 1] as const) volute(q, PALE, s * 0.3, 5.32, 0.17, 0.14, s, 0.12, 1.8);
    q.detail(0.08, () => { festoon(q, PALE, -0.19, 0.19, 5.3, 0.29, 0.14, 0.05); rosette(q, PALE, 0, 5.44, 0.31, 0.08, 0.07); });
    if (k < 3) p.add(q, x, 0, z, (k - 1) * (Math.PI / 2));
  }
}

/** oak doors: a carved post in the middle, three panels in each leaf, a fixed head */
function doors(p: Part, open: boolean) {
  const z = -0.62;
  const inner = HEAD.map(([u, v]): Pt2 => [u * 0.99, v]);
  plate(p, WOOD, [[1.37, 3.42], ...inner, [-1.37, 3.42]], z - 0.08, z);
  // cornice over the leaves with a console in the middle
  p.run([[-1.38, z], [1.38, z]], [[0, 3.4], [0.05, 3.42], [0.06, 3.52], [0.1, 3.56], [0.1, 3.62], [0.17, 3.68], [0.2, 3.74], [0, 3.78]], WOOD);
  p.detail(0.05, () => { for (let i = 0; i < 26; i++) p.ball(DARK, [-1.28 + i * 0.1024, 3.47, z + 0.06], [0.04, 0.025, 0.02], 5); });
  p.box(WOOD, -0.16, 0.16, 3.4, 4.6, z, z + 0.07); scroll(p, WOOD, 0, 3.02, 3.42, z + 0.02, 0.2, 0.26); p.run([[-0.18, z + 0.04], [0.18, z + 0.04]], [[0, 3.72], [0.12, 3.76], [0.17, 3.84], [0, 3.88]], WOOD);
  for (const s of [-1, 1]) { const f = [[0.28, 3.95], [1.16, 3.95], [1.0, 4.28], [0.6, 4.42], [0.28, 4.45]].map(([u, v]): Pt2 => [s * u, v]); plate(p, DARK, s > 0 ? f : f.reverse(), z, z + 0.02); }
  const leafOf = (): Part => {
    // one leaf, hinged at x = 0, 1.2 wide
    const q = new Part();
    q.box(WOOD, 0, 1.2, 0.02, 3.4, -0.08, 0, true);
    for (const [a, b] of [[0, 0.09], [1.02, 1.2]]) q.box(WOOD, a, b, 0.02, 3.4, 0, 0.03);
    q.run([[0, 0], [1.2, 0]], [[0, 0.94], [0.05, 0.96], [0.06, 1.0], [0.03, 1.04], [0, 1.06]], WOOD);
    q.run([[0, 0], [1.2, 0]], [[0, 0.02], [0.05, 0.04], [0.05, 0.14], [0, 0.18]], WOOD);
    q.detail(0.05, () => {
      const cut = (x0: number, x1: number, y0: number, y1: number, c: number): Pt2[] => [[x0 + c, y0], [x1 - c, y0], [x1 - c, y0 + c * 0.6], [x1, y0 + c], [x1, y1 - c], [x1 - c, y1 - c * 0.6], [x1 - c, y1], [x0 + c, y1], [x0 + c, y1 - c * 0.6], [x0, y1 - c], [x0, y0 + c], [x0 + c, y0 + c * 0.6]];
      const low: Pt2[] = [[0.2, 0.5], [0.28, 0.4], [0.86, 0.4], [0.94, 0.5], [0.94, 0.62], [0.86, 0.72], [0.28, 0.72], [0.2, 0.62]];
      for (const [o, d, m] of [[cut(0.17, 0.97, 1.2, 2.5, 0.12), 0.03, WOOD], [cut(0.24, 0.9, 1.3, 2.4, 0.1), 0.045, DARK], [cut(0.3, 0.84, 1.38, 2.32, 0.09), 0.07, WOOD], [cut(0.17, 0.97, 2.62, 3.28, 0.14), 0.03, WOOD], [cut(0.26, 0.88, 2.72, 3.18, 0.12), 0.05, DARK], [cut(0.32, 0.82, 2.79, 3.11, 0.09), 0.07, WOOD], [low, 0.035, DARK], [low.map(([u, v]): Pt2 => [0.57 + (u - 0.57) * 0.82, 0.56 + (v - 0.56) * 0.66]), 0.06, WOOD]] as Array<[Pt2[], number, Mat]>) plate(q, m, o, 0, d);
      q.run([[0.12, 0], [1.02, 0]], [[0, 2.52], [0.05, 2.54], [0.05, 2.58], [0, 2.6]], WOOD);
    });
    return q;
  };
  if (open) {
    // both leaves stand open against the walls of the passage
    for (const s of [-1, 1]) { const q = leafOf(); p.add(s < 0 ? q : mirror(q), s * 1.27, 0, z - 0.1, -s * (Math.PI / 2 + 0.04)); }
    return;
  }
  p.add(leafOf(), -1.22, 0, z);
  p.add(mirror(leafOf()), 1.22, 0, z);
  // carved post that covers the joint, handle, letter slot
  p.box(WOOD, -0.11, 0.11, 0.02, 3.05, z, z + 0.09); p.box(WOOD, -0.14, 0.14, 0.02, 0.98, z, z + 0.11);
  p.detail(0.06, () => { for (let i = 0; i < 17; i++) p.ball(DARK, [0, 1.12 + i * 0.11, z + 0.095], [0.05, 0.045, 0.018], 6); for (let i = 0; i < 6; i++) p.ball(DARK, [0, 0.2 + i * 0.13, z + 0.115], [0.06, 0.05, 0.018], 6); });
  p.box(IRON, -0.2, -0.13, 1.32, 1.5, z + 0.02, z + 0.05); p.limb(IRON, [-0.165, 1.44, z + 0.05], [-0.165, 1.44, z + 0.11], 0.014, 0.014, 6); p.limb(IRON, [-0.165, 1.44, z + 0.11], [-0.3, 1.43, z + 0.11], 0.016, 0.012, 6);
}
/** mirror image: faces are turned so that they still look outwards */
function mirror(q: Part): Part {
  const r = new Part();
  q.tint.forEach((m, i) => {
    const [a, b, c] = [0, 3, 6].map((k): V3 => [-q.pos[i * 9 + k], q.pos[i * 9 + k + 1], q.pos[i * 9 + k + 2]]);
    r.tri(m, a, c, b, q.light[i]);
    r.like(q, i);
  });
  return r;
}

/** arms over the middle window: shield with the double eagle between scrolls, crown, bells of flowers beside the window */
function arms(p: Part) {
  const z = 0.02;
  // sagging hood with rolled ends
  const o: Pt2[] = smooth([[-1.16, 0.3], [-0.86, 0.3], [-0.6, 0.18], [-0.3, 0.02], [0, -0.03], [0.3, 0.02], [0.6, 0.18], [0.86, 0.3], [1.16, 0.3]], 3);
  crest(p, YELLOW, 0, 8.62, o, z, 0.2, 0.09, YELLOW); crest(p, YELLOW, 0, 8.71, o, z, 0.32, 0.09); crest(p, YELLOW, 0, 8.79, o, z, 0.38, 0.05); crest(p, LEAD, 0, 8.84, o, z, 0.4, 0.02);
  for (const s of [-1, 1] as const) {
    volute(p, GREY, s * 1.28, 8.92, z, 0.21, s, 0.3, 2);
    { const c = smooth([[1.24, 9.1], [1.02, 9.12], [0.9, 9.3]], 4).map(([u, v]): Pt2 => [s * u, v]); strip(p, GREY, c, c.map(() => 0.1), z, 0.22); }
    husks(p, GREY, s * 1.24, 8.68, z + 0.12, 0.86, 0.17);
    p.detail(0.08, () => { for (let i = 0; i < 6; i++) for (const k of [-1, 1]) p.ball(GREY, [s * 1.24 + k * 0.045, 8.58 - i * 0.14, z + 0.13], [0.06 - i * 0.004, 0.065, 0.05], 6); });
    // scroll blocks on which the boys sit
    scroll(p, GREY, s * 0.88, 8.95, 9.62, z, 0.5, 0.3);
    p.box(GREY, s * 0.88 - 0.18, s * 0.88 + 0.18, 9.6, 9.68, z, z + 0.56);
    p.detail(0.06, () => { for (const k of [-0.08, 0, 0.08]) p.box(GREY, s * 0.88 + k - 0.02, s * 0.88 + k + 0.02, 9.02, 9.32, z + 0.2, z + 0.34); });
    // frame of the shield
    const f = smooth([[0.1, 8.62], [0.34, 8.72], [0.5, 8.98], [0.54, 9.3], [0.44, 9.58], [0.54, 9.8], [0.42, 9.94], [0.24, 9.86]], 5).map(([u, v]): Pt2 => [s * u, v]);
    strip(p, GREY, f, f.map((_, i) => 0.16 - 0.06 * (i / f.length)), z + 0.16, 0.24);
    volute(p, GREY, s * 0.36, 9.84, z + 0.16, 0.12, s, 0.26, 1.7); volute(p, GREY, s * 0.24, 8.7, z + 0.2, 0.11, s === 1 ? -1 : 1, 0.24, 1.6);
    p.detail(0.1, () => { sprig(p, GREY, s * 0.56, 9.1, z + 0.22, 0.18, 0.34, 0.1, -s * 0.6); sprig(p, GREY, s * 0.5, 9.55, z + 0.22, 0.16, 0.3, 0.1, -s * 0.9); sprig(p, GREY, s * 0.12, 8.62, z + 0.26, 0.16, 0.26, 0.08, Math.PI - s * 0.4); });
  }
  plate(p, GREY, whole(smooth([[0, 8.68], [0.26, 8.82], [0.42, 9.1], [0.44, 9.4], [0.34, 9.62], [0, 9.66]], 3)), z, z + 0.3);
  p.ball(GREY, [0, 9.2, z + 0.26], [0.4, 0.44, 0.1], 14);
  // cloth-like cartouche head under the crown
  plate(p, GREY, whole(smooth([[0, 9.6], [0.3, 9.62], [0.34, 9.78], [0.24, 9.96], [0.28, 10.12], [0, 10.16]], 3)), z + 0.05, z + 0.34);
  p.detail(0.06, () => { rosette(p, GREY, 0, 9.88, z + 0.34, 0.1, 0.06); stroke(p, GREY, [[-0.2, 9.7], [0, 9.76], [0.2, 9.7]], 0.06, z + 0.36); });
  doubleEagle(p, 8.8, z + 0.33, 0.78);
  crown(p, 0, 10.16, z + 0.24, 0.36);
}

/** gilt double eagle in relief, small shield on its breast */
function doubleEagle(p: Part, y: number, z: number, h: number) {
  const q = new Part();
  q.ball(GOLD, [0, 0.44, 0], [0.13, 0.2, 0.06], 10);
  plate(q, GOLD, whole([[0, 0.34], [0.09, 0.4], [0.1, 0.55], [0, 0.56]]), 0.05, 0.085);
  for (const s of [-1, 1]) {
    const neck: V3[] = [[0.05, 0.6], [0.09, 0.72], [0.17, 0.8], [0.25, 0.78], [0.25, 0.7]].map(([u, v]): V3 => [s * u, v, 0.03]);
    for (let i = 0; i < 4; i++) q.limb(GOLD, neck[i], neck[i + 1], 0.05 - i * 0.005, 0.045 - i * 0.005, 6);
    q.limb(GOLD, [s * 0.25, 0.73, 0.04], [s * 0.34, 0.69, 0.04], 0.02, 0.005, 5);
    q.detail(0.05, () => { for (let i = 0; i < 8; i++) { const t = i / 7; const a = 1.25 - t * 2.3; q.limb(GOLD, [s * (0.1 + 0.05 * Math.sin(t * 3)), 0.5 - t * 0.12, 0.02], [s * (0.14 + Math.cos(a) * 0.37), 0.48 - t * 0.1 + Math.sin(a) * 0.36, 0.01], 0.032, 0.014, 5); } });
    q.limb(GOLD, [s * 0.08, 0.3, 0.02], [s * 0.2, 0.16, 0.03], 0.04, 0.016, 6);
  }
  for (let i = -3; i <= 3; i++) q.limb(GOLD, [i * 0.018, 0.24, 0.02], [i * 0.05, Math.abs(i) * 0.02, 0.01], 0.03, 0.014, 5);
  p.add(q, 0, y, z, 0, h);
}

/** gilt crown with a mitre-like cap, pearls on its ribs and a cross */
function crown(p: Part, x: number, y: number, z: number, r: number) {
  p.lathe(GOLD, [[r * 0.8, y], [r * 0.86, y + 0.02], [r * 0.86, y + 0.1], [r * 0.8, y + 0.12], [r, y + 0.2], [r * 1.02, y + 0.3], [r * 0.9, y + 0.42], [r * 0.55, y + 0.5], [0, y + 0.52]], x, z, 20);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const at = (k: number, v: number): V3 => [x + Math.sin(a) * r * k, y + v, z + Math.cos(a) * r * k];
    p.detail(0.05, () => { p.ball(GOLD, at(0.92, 0.18), [0.055, 0.075, 0.055], 6); for (const [k, v] of [[1.04, 0.3], [0.97, 0.39], [0.78, 0.46], [0.5, 0.51]]) p.ball(GOLD, at(k, v), 0.028, 5); });
  }
  p.ball(GOLD, [x, y + 0.57, z], 0.055, 8); p.box(GOLD, x - 0.013, x + 0.013, y + 0.61, y + 0.77, z - 0.01, z + 0.01, true); p.box(GOLD, x - 0.05, x + 0.05, y + 0.68, y + 0.705, z - 0.01, z + 0.01, true);
}
