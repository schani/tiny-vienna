import { joints, quoins } from '../../heroes/eastKit';
import type { Mat, Part, Win } from '../../heroes/iconicKit';
import { frame, leaf as acanthusLeaf, scroll, volute } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { archOpening, attic, flatIonic, gableWindow, garlands, halfIonic, HEAD, parapet, pedestal } from './front';
import { console_, leafColumn, leafPilaster } from './light';
import { BELT, C, CAP, EAVE, FOOT, LEDGE, PIL, SILL, stamp } from './plan';

/** Quieter fronts on Universitätsstraße, Grillparzerstraße and Reichsratsstraße: pale ashlar below, two orders above. */

const LOW = { w: 1.6, lo: 5.62, hi: 8.5 };
/** lower storey of smooth blocks with open joints; windows under straight hoods, their sills on two brackets */
export function ashlarStorey(p: Part, len: number, reach: number, xs: number[], m: { stone?: Mat; field?: Mat; joint?: Mat } = {}): void {
  const { stone = C.side, field = C.side, joint = '#b9b09d' } = m;
  const wins = xs.map((x): Win => ({ x, ...LOW }));
  p.wall(joint, 0, len, LEDGE, PIL + 0.1, wins, 0, 0.34);
  p.courses(field, 0, len + (reach ? 0.09 : 0), LEDGE, PIL, 0, 0.09, 0.47, xs.map((x): Win => ({ x, w: 2.3, lo: 5.2, hi: 9.3 })), 1.45, 0.06);
  for (const v of wins) {
    p.pane(v, -0.3, C.sash, 2, 0, 0.1);
    p.box(C.sash, v.x - 0.8, v.x + 0.8, 7.42, 7.55, -0.26, -0.18);
    stamp(p, `ashlar${stone}`, v.x, 0, 0, (q) => {
      q.surround(stone, { ...v, x: 0 }, 0, 0.34, 0.17, 0);
      q.box(stone, -1.12, 1.12, 8.84, 9.06, 0, 0.13);
      q.run([[-1.18, 0], [1.18, 0]], [[0.15, 9.06], [0.19, 9.13], [0.3, 9.17], [0.4, 9.23], [0.4, 9.34], [0.46, 9.42], [0.46, 9.46], [0, 9.52]], stone);
      q.run([[-1.2, 0], [1.2, 0]], [[0.12, 5.26], [0.28, 5.32], [0.32, 5.42], [0.4, 5.46], [0.4, 5.58], [0, 5.62]], stone);
      for (const s of [-1, 1]) console_(q, stone, s * 0.9, 4.7, 5.26, 0.05, 0.34, 0.24);
    });
  }
}

/** low wing between a pavilion and a risalit: tall windows under straight hoods, small square ones above, flat pilasters between */
export function lowWing(p: Part, len: number, n: number, m: Mat = C.side): number[] {
  const step = len / n;
  const xs = Array.from({ length: n }, (_, i) => (i + 0.5) * step);
  const tall = xs.map((x): Win => ({ x, w: 1.45, lo: SILL, hi: 16.1 }));
  const small = xs.map((x): Win => ({ x, w: 1.12, lo: 17.75, hi: 18.85 }));
  p.wall(m, 0, len, BELT, 17.2, tall, 0, 0.38);
  p.wall(m, 0, len, 17.2, CAP + 0.1, small, 0, 0.3);
  joints(p, '#c3baa6', 0, len, SILL, CAP, 0.47, 0, xs.map((x) => ({ x, w: 2.2, lo: SILL, hi: 18.9 })), 0.022);
  for (const v of tall) {
    p.pane(v, -0.34, C.sash, 2, 0, 0.09);
    p.box(C.sash, v.x - 0.72, v.x + 0.72, 15.1, 15.22, -0.3, -0.22);
    parapet(p, m, v.x - 1.02, v.x + 1.02, BELT, SILL);
    gableWindow(p, m, v, 16.42, 0, 0);
  }
  for (const v of small) {
    p.pane(v, -0.26, C.sash, 2, 1, 0.09);
    p.surround(m, v, 0, 0.17, 0.09, 0.12);
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(len - 0.36, Math.max(0.36, i * step));
    pedestal(p, m, x, 0.86, 0.26);
    flatIonic(p, m, x, 0.7, SILL, CAP);
  }
  for (const x of xs) garlands(p, m, x - step / 2 + 0.08, x + step / 2 - 0.08, 20.18, 0.06);
  return xs;
}

/** palm branches and a rosette in the corner beside an arch */
function spandrel(p: Part, m: Mat, x: number, y: number, r: number, reach: number): void {
  stamp(p, `spandrel${m}${r}${reach}`, x, y, 0, (q) => {
    for (const s of [-1, 1]) {
      rosette(q, m, s * (r + reach * 0.42), r * 0.86, 0.02, 0.24);
      for (const [a, l] of [[0.1, 1], [0.32, 0.92], [-0.12, 0.86]]) leaf(q, m, [s * (r + reach * 0.3), r * 0.72], [s * (r + reach * 0.3 + (s ? a * 0.5 : 0)), r * 0.72 - l * 0.95], 0.3, 0.02, 0.1, s * 0.16);
      for (const [a, l] of [[0.1, 0.8], [0.34, 0.7]]) leaf(q, m, [s * (r + reach * 0.3), r * 0.95], [s * (r + reach * 0.3 - l * 0.9), r * 0.95 + a * 0.45], 0.3, 0.02, 0.1, -s * 0.16);
    }
  });
}

export const UP = { ped: 22.55, cap: 26.15 };
/** second storey of the long fronts: windows under gables between Corinthian pilasters */
export function upperStorey(p: Part, len: number, n: number, m: Mat = C.side, kind: 0 | 1 = 1): void {
  const step = len / n;
  const xs = Array.from({ length: n }, (_, i) => (i + 0.5) * step);
  const wins = xs.map((x): Win => ({ x, w: 1.45, lo: UP.ped, hi: 24.75 }));
  p.wall(m, 0, len, EAVE, UP.cap + 0.1, wins, 0, 0.36);
  joints(p, '#c3baa6', 0, len, UP.ped, UP.cap, 0.45, 0, xs.map((x) => ({ x, w: 2.3, lo: UP.ped, hi: 26 })), 0.022);
  for (const v of wins) {
    p.pane(v, -0.32, C.sash, 2, 2, 0.09);
    parapet(p, m, v.x - 1.08, v.x + 1.08, EAVE, UP.ped);
    gableWindow(p, m, v, 24.9, 0.52, kind);
  }
  p.box(m, 0, len, UP.ped - 0.14, UP.ped, 0, 0.1);
  for (let i = 0; i <= n; i++) {
    const x = Math.min(len - 0.4, Math.max(0.4, i * step));
    pedestal(p, m, x, 0.92, 0.28, EAVE, UP.ped);
    stamp(p, `corp${m}`, x, 0, 0, (q) => leafPilaster(q, m, 0, 0.68, UP.ped, UP.cap, 0.18));
  }
}

/** main storeys of the long front: an order of half columns between arches, the upper storey, the attic rail */
export function longFront(p: Part, len: number, n: number, m: Mat = C.side, inner = false): void {
  const step = len / n;
  const xs = Array.from({ length: n }, (_, i) => (i + 0.5) * step);
  const W = 2.45;
  p.wall(m, 0, len, BELT, CAP + 0.1, xs.map((x): Win => ({ x, w: W, lo: SILL, hi: HEAD, arch: true })), 0, 0.46);
  for (const x of xs) {
    archOpening(p, m, x, W, { bosses: false });
    if (!inner) spandrel(p, m, x, HEAD - W / 2, W / 2 + 0.42, step / 2 - W / 2 - 0.62);
    parapet(p, m, x - 1.36, x + 1.36, BELT, SILL);
    if (!inner) garlands(p, m, x - step / 2 + 0.08, x + step / 2 - 0.08, 20.18, 0.06);
  }
  for (let i = 0; i <= n; i++) {
    const x = Math.min(len - 0.42, Math.max(0.42, i * step));
    pedestal(p, m, x, 1.08, 0.56);
    halfIonic(p, m, x);
  }
  upperStorey(p, len, n, m, inner ? 0 : 1);
}

/** where the four free columns of a risalit 14 m wide stand */
export const RIS = [2.05, 5.35, 8.7, 12];
/** the wall behind the columns */
const DEEP = 1.0;
export function risalit(p: Part, len: number, reach: number, m: Mat = C.side): void {
  const [l, r] = [1.25, len - 1.25];
  const mids = [0, 1, 2].map((i) => (RIS[i] + RIS[i + 1]) / 2);
  const side = [mids[0], mids[2]];
  for (const [y0, y1, top, sill] of [[BELT, CAP, 0, SILL], [EAVE, UP.cap, 1, UP.ped]] as const) {
    // quoined corners, a little behind the columns, and the cheeks of the recess
    for (const [a, b] of [[0, l], [r, len]]) {
      p.wall(m, a, b, y0, y1 + 0.1, [], -0.35, 0);
      p.courses(m, a, b + (b === len && reach ? 0.08 : 0), sill, y1, -0.35, 0.08, 0.48, [], 1.25, 0.06);
      p.box(m, a, b, y0, sill, -0.35, -0.05);
    }
    p.quad(m, [l, y0, -0.35], [l, y0, -DEEP], [l, y1, -DEEP], [l, y1, -0.35]);
    p.quad(m, [r, y0, -DEEP], [r, y0, -0.35], [r, y1, -0.35], [r, y1, -DEEP]);
    p.box(m, l, r, y1, y1 + 0.12, -DEEP, 0);
    p.quad(m, [l, sill, 0], [r, sill, 0], [r, sill, -DEEP], [l, sill, -DEEP]);
    const wins = side.map((x): Win => (top ? { x, w: 1.35, lo: sill, hi: 24.75 } : { x, w: 1.4, lo: sill, hi: 16.2 }));
    const arch: Win = top ? { x: mids[1], w: 1.9, lo: sill, hi: 25.55, arch: true } : { x: mids[1], w: 2.3, lo: sill, hi: HEAD, arch: true };
    const q = p.constructor as typeof Part;
    const back = new q();
    back.wall(m, l, r, sill, y1 + 0.1, [...wins, arch], 0, 0.36);
    joints(back, '#c3baa6', l, r, sill, y1, 0.47, 0, [...wins, arch].map((v) => ({ ...v, w: v.w + 1, hi: v.hi + 1.3, arch: false })), 0.022);
    for (const v of wins) {
      back.pane(v, -0.32, C.sash, 2, top ? 2 : 3, 0.09);
      if (top) gableWindow(back, m, v, 24.85, 0.42, 2);
      else {
        gableWindow(back, m, v, 16.4, 0.55, 1);
        // tablet between scrolls over the gable
        back.box(C.tablet, v.x - 0.5, v.x + 0.5, 17.95, 18.45, 0, 0.05);
        frame(back, m, v.x - 0.6, v.x + 0.6, 17.85, 18.55, 0, 0.1, 0.1);
        for (const s of [-1, 1] as const) volute(back, m, v.x + s * 0.72, 18.2, 0, 0.2, s, 0.09);
      }
    }
    archOpening(back, m, arch.x, arch.w, { lo: arch.lo, hi: arch.hi, bosses: false, pier: top ? 0.26 : 0.36, head: top ? 0 : 0.5 });
    p.add(back, 0, 0, -DEEP);
    for (let i = 0; i < 3; i++) parapet(p, m, RIS[i] + 0.55, RIS[i + 1] - 0.55, y0, sill, -0.24);
    for (const x of RIS) {
      p.box(m, x - 0.62, x + 0.62, y0, y0 + 0.2, -0.95, 0.12);
      p.box(m, x - 0.54, x + 0.54, y0 + 0.2, sill - 0.14, -0.95, 0.04);
      p.box(m, x - 0.64, x + 0.64, sill - 0.14, sill, -0.95, 0.14);
      if (top) stamp(p, `freeCor${m}`, x, 0, -0.42, (c) => leafColumn(c, m, 0, 0, UP.ped, UP.cap, 0.29));
      else halfIonic(p, m, x, -0.42, SILL, CAP, 0.37);
      p.box(m, x - 0.34, x + 0.34, sill, y1, -DEEP, -DEEP + 0.16);
    }
  }
  for (const [a, b] of [[l, RIS[0] + 1.6], [RIS[0] + 1.65, RIS[3] - 1.65], [RIS[3] - 1.6, r]]) garlands(p, m, a + 0.1, b - 0.1, 20.18, 0.06);
}

/** attic of a risalit: posts over the columns, obelisks on the outer two */
export function risalitAttic(p: Part, len: number, m: Mat, y: number): void {
  attic(p, 0.1, len - 0.1, RIS, y, 1.2, m, 0.95, -0.3);
  for (const x of [RIS[0], RIS[3]]) stamp(p, `obelisk${m}`, x, y + 1.24, -0.3, (q) => {
    q.box(m, -0.4, 0.4, 0, 0.3, -0.4, 0.4, true);
    q.box(m, -0.33, 0.33, 0.3, 0.42, -0.33, 0.33, true);
    const [a, b, h] = [0.29, 0.11, 3];
    for (let i = 0; i < 4; i++) {
      const at = (k: number, d: number, v: number): [number, number, number] => { const t = ((k + 0.5) * Math.PI) / 2; return [Math.cos(t) * d * Math.SQRT2, v, Math.sin(t) * d * Math.SQRT2]; };
      q.quad(m, at(i + 1, a, 0.42), at(i, a, 0.42), at(i, b, h), at(i + 1, b, h));
      q.tri(m, at(i + 1, b, h), at(i, b, h), [0, h + 0.22, 0]);
    }
  });
}

/** street door in the middle of a risalit: dark red leaves, moulded frame, broken round gable about a cartouche */
export function streetDoor(p: Part, x: number, m: Mat = C.side): Win {
  const v: Win = { x, w: 1.95, lo: FOOT, hi: 2.75 };
  const wood = '#542c22';
  p.quad(wood, [x - 0.98, FOOT, -0.36], [x + 0.98, FOOT, -0.36], [x + 0.98, 2.75, -0.36], [x - 0.98, 2.75, -0.36], 0.8);
  for (const s of [-1, 1]) {
    const c = x + s * 0.49;
    p.box(wood, c - 0.46, c + 0.46, FOOT + 0.3, 2.1, -0.36, -0.29);
    for (const [a, b] of [[-0.7, 0.1], [0.3, 1.9]]) {
      frame(p, wood, c - 0.34, c + 0.34, a, b, -0.29, 0.07, 0.04);
      p.box('#60352a', c - 0.2, c + 0.2, a + 0.14, b - 0.14, -0.29, -0.26);
    }
    p.ball('metal#b3903f', [x + s * 0.1, 0.05, -0.22], 0.045, 8);
  }
  p.box(m, x - 0.98, x + 0.98, 2.1, 2.24, -0.36, -0.2);
  p.pane({ x, w: 1.95, lo: 2.24, hi: 2.75 }, -0.34, C.sash, 4, 1, 0.06);
  p.box(m, x - 1.2, x + 1.2, FOOT, FOOT + 0.16, -0.3, 0.6);
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [x + 0.98, x + 1.42] : [x - 1.42, x - 0.98];
    p.box(m, a, b, FOOT, 2.75, 0, 0.36);
    p.box(m, a + 0.1, b - 0.1, FOOT + 0.7, 2.6, 0.36, 0.42);
    scroll(p, m, x + s * 1.2, 2.9, 3.95, 0.3, 0.5, 0.36);
  }
  p.box(m, x - 1.42, x + 1.42, 2.75, 3.2, 0, 0.4);
  p.run([[x - 1.72, 0.1], [x + 1.72, 0.1]], [[0.3, 3.9], [0.36, 3.98], [0.5, 4.04], [0.72, 4.1], [0.72, 4.24], [0.8, 4.32], [0, 4.38]], m);
  // the round gable is open in the middle; both ends roll in
  for (const s of [-1, 1] as const) {
    const [a0, a1] = s > 0 ? [0.02, 1.05] : [Math.PI - 1.05, Math.PI - 0.02];
    p.arc(m, x + s * 0.5, 4.36, 0.86, 1.1, 0, 0.62, a0, a1, 10);
    volute(p, m, x + s * 0.92, 5.1, 0.3, 0.2, s === 1 ? -1 : 1, 0.2);
    acanthusLeaf(p, m, x + s * 0.55, 4.4, 0.3, 0.3, 0.5, 0.2);
  }
  p.lathe(m, [[0.1, 4.36], [0.3, 4.5], [0.36, 4.85], [0.3, 5.15], [0.12, 5.35], [0, 5.4]], x, 0.22, 12, -Math.PI / 2, Math.PI / 2);
  frame(p, m, x - 0.3, x + 0.3, 4.62, 5.02, 0.5, 0.05, 0.08);
  return v;
}

/** plain plastered end wall of the high block over the low wings, quoins at the corners */
export function endWall(p: Part, len: number, y0: number, m: Mat = C.side, q0 = true, q1 = true): void {
  p.wall(m, 0, len, y0, UP.cap + 0.1, [], 0, 0);
  if (q0) quoins(p, m, 0, 1, y0, UP.cap, 0, 1.25, 0.85, 0.48, 0.08);
  if (q1) quoins(p, m, len, -1, y0, UP.cap, 0, 1.25, 0.85, 0.48, 0.08);
}
