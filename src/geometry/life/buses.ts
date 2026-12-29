import type { Lamp } from './carShader';
import { hull, hullPanels, leaf, wipers, type HullSpec } from './hull';
import { logo } from './rail';
import { area, definePanel, DEST_H, DEST_W, PLATE_H, PLATE_W, round, type Pen } from './rideAtlas';
import { shapes, type Shapes } from './ride';
import { HUE, JOINT, Solid, type P3 } from './solid';

/** Buses after reference/streets/bus and opernring/5: Rampini (lines 1A-3A), Mercedes Citaro (59A), the sightseeing double-decker. */

type Span = [number, number];
const RED = '#c4242f', WHITE = '#edeeec', BLACK = '#111315', PANE = '#1c2126', /** the windscreen, see `rNose` */ BUS_CAB = '#300000';

const make = (fn: (b: Solid, lod: number) => void, lamps: Lamp[]): Shapes => shapes((lod) => { const b = new Solid(); fn(b, lod); return b.build(); }, lamps);

function glass(pen: Pen, list: Span[], y0: number, y1: number): void {
  list.forEach(([a, b]) => {
    const p = round([[a, y0], [b, y0], [b, y1], [a, y1]], 0.05);
    pen.fill(p, PANE, 'pane');
    pen.line(p, 0.022, '#2f3336', 'gloss');
  });
}
const doorway = (pen: Pen, z: number, w: number, y0: number, h: number) => pen.rect(z - w / 2, y0, w, h, PANE, 'pane').rect(z - w / 2, y0, w, 0.06, '#c9a227');
definePanel('bus-door', 0.62, 2.0, 70, (pen) => {
  pen.rect(-1, -1, 4, 5, BLACK, 'gloss').rect(0.05, 0.07, 0.52, 1.86, PANE, 'pane', 0.05).line([[0.52, 0.5], [0.52, 1.4]], 0.03, '#c9a227', 'gloss').rect(0.6, -1, 0.04, 5, '#08090a');
});
function doors(b: Solid, h: HullSpec, right: number[], y: number, lod: number): void {
  if (lod === 2) return;
  const r = area('bus-door');
  for (const z of right) {
    leaf(b, -1, h.half, z + 0.31, y, 0.62, 2.0, JOINT.DOOR_F, 0.58, r);
    leaf(b, -1, h.half, z - 0.31, y, 0.62, 2.0, JOINT.DOOR_B, -0.58, { ...r, u0: r.u1, u1: r.u0 });
  }
}
const board = (b: Solid, y: number, z: number, w: number, tilt: number, side = 1) => {
  const h = (w * DEST_H) / DEST_W;
  b.with({ hue: HUE.DEST }, () => b.decal([0, y, z], [(side * w) / 2, 0, 0], [0, (h / 2) * Math.cos(tilt), (-side * h * Math.sin(tilt)) / 2], area('dests', 0, 4 * (DEST_H + 0.02), DEST_W, DEST_H)));
};
const plates = (b: Solid, y: number, z: number, yb: number, zb: number, lod: number) => {
  if (lod) return;
  const r = area('plates', 0, 3 * (PLATE_H + 0.01), PLATE_W, PLATE_H);
  b.with({ hue: HUE.PLATE }, () => b.decal([0, y, z], [PLATE_W / 2, 0, 0], [0, PLATE_H / 2, 0], r).decal([0, yb, zb], [-PLATE_W / 2, 0, 0], [0, PLATE_H / 2, 0], r));
};
/** arms from the roof edge that carry the mirrors in front of the screen */
const mirrors = (b: Solid, x: number, y: number, z: number, lod: number, color: string, drop = 0.42) => {
  if (lod === 2) return;
  for (const s of [1, -1]) {
    b.with({ color: '#17181a', rough: 0.5 }, () => b.bar([[s * (x - 0.12), y, z - 0.1], [s * (x + 0.08), y + 0.04, z + 0.1], [s * (x + 0.1), y - 0.08, z + 0.16]], 0.03, lod ? 4 : 6));
    b.with({ color, rough: 0.35 }, () => b.block(0.17, drop, 0.13, s * (x + 0.1), y - 0.08 - drop / 2, z + 0.16, lod ? 0 : 0.05, 2));
    b.with({ color: '#8fa0ac', rough: 0.05 }, () => b.block(0.13, drop - 0.08, 0.01, s * (x + 0.1), y - 0.08 - drop / 2, z + 0.094));
  }
};
/** a wheel of a lorry: ten nuts round the hub, ten holes in the dish; the origin of x is its outer face */
function wheel(b: Solid, x: number, r: number, z: number, side: number, lod: number, steered: boolean): void {
  const w = 0.28, seg = [40, 14][lod] ?? 8, rim = r * 0.6;
  const part = (color: string, rough: number, p: Array<[number, number]>) => b.with({ color, rough }, () => b.lathe(side > 0 ? p : [...p].reverse().map(([a, d]) => [a, -d]), seg, [x, r, z]));
  b.with({ joint: steered ? JOINT.STEERED : JOINT.WHEEL, pivot: [x, r, z] }, () => {
    part('#19191b', 0.86, lod ? [[r * 0.95, -w], [r, -w * 0.85], [r, -w * 0.12], [r * 0.95, 0], [rim, -0.01]] : [[rim, -w], [r * 0.95, -w], [r * 0.99, -w * 0.94], [r, -w * 0.8], [r, -0.05], [r * 0.985, -0.02], [r * 0.95, 0], [r * 0.9, 0.006], [r * 0.8, 0.008], [r * 0.72, 0.002], [rim * 1.04, -0.012]]);
    // steered wheels bulge outwards, driven ones are deep
    const deep = steered ? -0.03 : -0.13;
    part('#7f8386', 0.5, [[rim * 1.05, -0.012], [rim * 1.02, 0.004], [rim * 0.97, 0.002], [rim * 0.93, -0.03], [rim * 0.9, deep - 0.05], [rim * 0.62, deep], [rim * 0.42, deep + 0.005]]);
    part('#6f7376', 0.55, [[rim * 0.42, deep + 0.004], [rim * 0.36, deep + 0.05], [rim * 0.3, deep + 0.075], [rim * 0.12, deep + 0.08], [0.001, deep + 0.08]]);
    if (lod) return;
    for (let k = 0; k < 10; k++) {
      const a = k * 0.6283, c = Math.cos(a), s = Math.sin(a);
      b.with({ color: '#c9ccce', rough: 0.35 }, () => b.ball([0.02, 0.014, 0.014], x + side * (deep + 0.012), r + c * rim * 0.52, z + s * rim * 0.52, 5));
      b.with({ color: '#121314', rough: 0.9 }, () => b.ball([0.006, 0.028, 0.028], x + side * (deep - 0.022), r + Math.cos(a + 0.314) * rim * 0.76, z + Math.sin(a + 0.314) * rim * 0.76, 7));
    }
  });
}
const axles = (b: Solid, h: HullSpec, r: number, lod: number) => (h.arches ?? []).forEach(([z], k) => {
  for (const s of [1, -1]) {
    if (lod < 2) wheel(b, s * (h.half - 0.05), r, z, s, lod, k === 0);
    else b.with({ color: '#1a1a1c', rough: 0.88 }, () => b.block(0.26, r * 1.8, r * 1.9, s * (h.half - 0.17), r * 0.92, z));
  }
});
const cap = (pen: Pen, s: HullSpec) => (s.arches ?? []).forEach(([z, r]) => {
  const p = new Path2D();
  p.arc(z, s.arch!, r + 0.03, 0, Math.PI);
  pen.line(p, 0.05, '#25272a');
});

// ---------- Rampini, 8 m ----------
const rampini: HullSpec = {
  id: 'rampini', half: 1.1, front: 3.62, rear: -3.88, sill: 0.28, eaves: 2.72, roof: 2.95, roofColor: WHITE, square: 3.6, arch: 0.4,
  arches: [[2.02, 0.47], [-2.35, 0.47]], waist: [[0.2, 0.97], [0.6, 1], [1.6, 1], [2.75, 0.955]],
  nose: [[0.25, 0.32], [0.5, 0.42], [1.0, 0.42], [1.6, 0.34], [2.4, 0.2], [2.75, 0.12]], tail: [[0.25, 0.1], [0.6, 0.16], [2.75, 0.1]],
};
function rampiniSide(pen: Pen, right: boolean): void {
  pen.rect(-9, -1, 18, 6, WHITE, 'gloss').rect(-9, -1, 18, 2.06, RED, 'gloss').rect(-3.35, 1.06, 6.6, 1.3, BLACK, 'gloss');
  // cab: black down to the wheel
  pen.fill(round([[2.55, 0.86], [3.7, 0.86], [3.7, 2.36], [2.55, 2.36]], 0.05), BLACK, 'gloss');
  // dark louvres at the rear
  pen.fill([[-3.35, 1.06], [-3.35, 2.36], [-3.9, 2.36], [-3.9, 0.8], [-3.72, 0.8]], '#2c2f33');
  for (let k = 0; k < 9; k++) pen.line([[-3.86, 0.95 + k * 0.15], [-3.4, 1.15 + k * 0.15]], 0.02, '#4b4f54');
  if (right) {
    glass(pen, [[-3.2, -2.1], [-2.0, -1.05], [0.45, 1.6]], 1.2, 2.26);
    for (const z of [3.05, -0.3]) doorway(pen, z, 1.24, 0.32, 2.0);
  } else {
    glass(pen, [[-3.2, -2.35], [-2.2, -0.75], [-0.6, 0.85], [0.95, 1.7], [2.62, 3.62]], 1.2, 2.26);
    pen.rect(1.78, 1.06, 0.68, 1.3, WHITE, 'gloss');
    for (let k = 0; k < 6; k++) pen.line([[1.92, 1.86 + k * 0.06], [2.32, 2.0 + k * 0.06]], 0.02, '#9ea2a5');
    pen.text('8360', 3.05, 1.0, 0.12, '#f4f4f2', 'gloss', { mid: true, flip: true, font: '600 100px "Helvetica Neue", Arial, sans-serif' });
  }
  pen.text('Fährt mit Grünstrom und Wasserstoff', 0.55, 2.52, 0.13, '#2c2f33', 'gloss', { mid: true, flip: !right, wide: 2.5, font: '600 100px "Helvetica Neue", Arial, sans-serif' });
  pen.rect(-2.6, 2.46, 0.66, 0.13, RED, 'gloss').text('WIENER LINIEN', -2.27, 2.525, 0.06, '#ffffff', 'gloss', { mid: true, flip: !right, wide: 0.56 });
  // white wisp over the arches
  for (const z of [2.02, -2.35]) pen.fill([[z + 0.5, 0.62], [z + 0.3, 0.98], [z - 0.3, 1.04], [z - 0.7, 1.06], [z - 0.25, 0.94], [z + 0.2, 0.86]], WHITE, 'gloss');
  cap(pen, rampini);
  for (const z of [0.95, -1.35]) pen.line([[z, 0.3], [z, 1.04]], 0.012, '#8d141d', 'gloss');
}
hullPanels(rampini, 74, {
  left: (p) => rampiniSide(p, false),
  right: (p) => rampiniSide(p, true),
  nose(pen) {
    pen.rect(-3, -1, 6, 6, WHITE, 'gloss').rect(-3, -1, 6, 1.98, RED, 'gloss');
    pen.fill(round([[-0.98, 0.98], [-0.6, 0.62, 0.2], [0.6, 0.62, 0.2], [0.98, 0.98], [0.98, 1.1], [-0.98, 1.1]], 0.04), WHITE, 'gloss');
    pen.fill(round([[-1.0, 0.96], [-0.5, 0.88, 0.3], [0.5, 0.88, 0.3], [1.0, 0.96], [1.0, 2.34], [-1.0, 2.34]], 0.08), BLACK, 'gloss').fill(round([[-0.94, 1.12], [0.94, 1.12], [0.94, 2.28], [-0.94, 2.28]], 0.06), BUS_CAB, 'pane');
    pen.fill([[-0.74, 2.42], [0.74, 2.42], [0.66, 2.68], [-0.66, 2.68]], BLACK, 'gloss');
    logo(pen, 0, 0.75, 0.14);
    pen.disc(0, 0.94, 0.06, '#f4f4f2', 'gloss').disc(0, 0.94, 0.035, '#1b1c1e', 'gloss');
    for (const s of [-1, 1]) {
      pen.disc(s * 0.9, 0.72, 0.055, '#dfe7ee', 'lamp').disc(s * 0.86, 0.58, 0.05, '#dfe7ee', 'lamp').disc(s * 0.97, 0.86, 0.035, '#ff8a12', 'lamp').disc(s * 0.72, 0.4, 0.045, '#dfe7ee', 'lamp');
    }
  },
  tail(pen) {
    pen.rect(-3, -1, 6, 6, WHITE, 'gloss').rect(-3, -1, 6, 2.0, RED, 'gloss').fill(round([[-0.85, 1.5], [0.85, 1.5], [0.82, 2.34], [-0.82, 2.34]], 0.1), PANE, 'pane');
    for (let k = 0; k < 6; k++) pen.line([[-0.7, 0.62 + k * 0.05], [0.7, 0.62 + k * 0.05]], 0.018, '#6d1118');
    for (const s of [-1, 1]) pen.disc(s * 0.96, 1.1, 0.06, '#c0140f', 'lamp').disc(s * 0.96, 0.94, 0.06, '#ff8a12', 'lamp').disc(s * 0.96, 0.78, 0.05, '#dfe7ee', 'gloss');
  },
});
export const RAMPINI = () => make((b, lod) => {
  hull(b, rampini, lod, { right: true, nose: true, tail: true });
  if (!lod) wipers(b, rampini, [[-0.05, 1.08, -0.78, 1.3], [0.05, 1.08, 0.78, 1.3]]);
  axles(b, rampini, 0.4, lod);
  doors(b, rampini, [3.05, -0.3], 0.32, lod);
  plates(b, 0.44, 4.05, 0.42, -4.03, lod);
  if (lod < 2) board(b, 2.55, 3.81, 1.24, 0.24);
  mirrors(b, 1.05, 2.48, 3.72, lod, '#1b1c1e', 0.3);
  // roof pods over tanks and batteries
  const ring = (z: number, y: number, w: number) => ({ at: [0, 2.9 + y / 2, z] as P3, rx: w, ry: y / 2 + 0.04, n: 5 });
  b.with({ color: WHITE, rough: 0.45 }, () => {
    b.loft([ring(3.3, 0.04, 0.6), ring(3.0, 0.24, 0.72), ring(2.6, 0.36, 0.78), ring(0.1, 0.36, 0.8), ring(-0.25, 0.18, 0.74)], lod ? 8 : 20);
    b.loft([ring(-0.35, 0.14, 0.7), ring(-0.8, 0.32, 0.8), ring(-2.9, 0.32, 0.8), ring(-3.4, 0.1, 0.7)], lod ? 8 : 20);
  });
}, [{ at: [0.88, 0.65, 3.98] }, { at: [0.96, 1.1, -4.0], tail: true }]);

// ---------- Mercedes Citaro, 12 m ----------
const citaro: HullSpec = {
  id: 'citaro', half: 1.275, front: 5.68, rear: -5.92, sill: 0.3, eaves: 2.82, roof: 3.02, roofColor: '#e4e6e5', square: 4.2, arch: 0.46,
  arches: [[3.38, 0.53], [-2.52, 0.53]], waist: [[0.2, 0.975], [0.6, 1], [1.6, 1], [2.85, 0.965]],
  nose: [[0.25, 0.24], [0.5, 0.34], [1.0, 0.36], [1.6, 0.3], [2.4, 0.18], [2.85, 0.12]], tail: [[0.25, 0.08], [0.6, 0.12], [2.85, 0.06]],
};
function citaroSide(pen: Pen, right: boolean): void {
  pen.rect(-9, -1, 18, 6, '#e8eae9', 'gloss').rect(-9, -1, 18, 2.02, RED, 'gloss').rect(-5.7, 1.02, 11.6, 1.52, BLACK, 'gloss').rect(4.1, 0.9, 2, 1.64, BLACK, 'gloss');
  if (right) {
    glass(pen, [[-5.5, -4.95], [-3.55, -2.1], [-2.0, -0.55], [1.0, 2.4], [2.5, 3.95]], 1.16, 2.42);
    for (const z of [4.72, 0.25, -4.25]) doorway(pen, z, 1.24, 0.34, 2.0);
  } else {
    glass(pen, [[-5.5, -4.1], [-4.0, -2.55], [-2.45, -1.0], [-0.9, 0.55], [0.65, 2.1], [2.2, 3.95], [4.2, 5.55]], 1.16, 2.42);
    pen.text('8680', 4.75, 0.72, 0.12, '#f4f4f2', 'gloss', { mid: true, flip: true, font: '600 100px "Helvetica Neue", Arial, sans-serif' });
  }
  pen.text('WIENER LINIEN', -1.5, 2.68, 0.12, RED, 'gloss', { mid: true, flip: !right });
  for (const z of [2.4, 1.0, -0.6, -3.5, -5.0]) pen.line([[z, 0.32], [z, 1.0]], 0.012, '#8d141d', 'gloss');
  cap(pen, citaro);
}
hullPanels(citaro, 58, {
  left: (p) => citaroSide(p, false),
  right: (p) => citaroSide(p, true),
  nose(pen) {
    pen.rect(-3, -1, 6, 6, '#e8eae9', 'gloss').rect(-3, -1, 6, 2.05, RED, 'gloss');
    pen.fill(round([[-0.92, 0.94], [-0.6, 0.62, 0.15], [0.6, 0.62, 0.15], [0.92, 0.94], [0.98, 1.06], [-0.98, 1.06]], 0.04), WHITE, 'gloss');
    pen.fill(round([[-1.12, 1.06], [-0.5, 0.98, 0.3], [0.5, 0.98, 0.3], [1.12, 1.06], [1.12, 2.84], [-1.12, 2.84]], 0.08), BLACK, 'gloss').fill(round([[-1.06, 1.18], [1.06, 1.18], [1.06, 2.38], [-1.06, 2.38]], 0.05), BUS_CAB, 'pane');
    logo(pen, 0, 0.9, 0.14);
    pen.disc(0, 0.68, 0.09, '#c9cdd0', 'gloss').disc(0, 0.68, 0.07, '#1b1c1e', 'gloss').line([[0, 0.68], [0, 0.75]], 0.012, '#c9cdd0', 'gloss').line([[0, 0.68], [0.06, 0.64]], 0.012, '#c9cdd0', 'gloss').line([[0, 0.68], [-0.06, 0.64]], 0.012, '#c9cdd0', 'gloss');
    for (const s of [-1, 1]) {
      pen.fill(round([[s * 0.76, 0.6], [s * 1.2, 0.64], [s * 1.24, 0.86], [s * 0.8, 0.76]], 0.06), '#aeb6bc', 'gloss').disc(s * 0.94, 0.69, 0.06, '#dfe7ee', 'lamp').disc(s * 1.08, 0.73, 0.05, '#dfe7ee', 'lamp').disc(s * 1.19, 0.75, 0.035, '#ff8a12', 'lamp');
    }
  },
  tail(pen) {
    pen.rect(-3, -1, 6, 6, '#e8eae9', 'gloss').rect(-3, -1, 6, 2.6, RED, 'gloss').fill(round([[-1.0, 1.72], [1.0, 1.72], [0.98, 2.5], [-0.98, 2.5]], 0.1), PANE, 'pane');
    for (let k = 0; k < 9; k++) pen.line([[-0.75, 0.66 + k * 0.055], [0.75, 0.66 + k * 0.055]], 0.02, '#6d1118');
    for (const s of [-1, 1]) pen.disc(s * 1.12, 1.34, 0.065, '#c0140f', 'lamp').disc(s * 1.12, 1.17, 0.065, '#ff8a12', 'lamp').disc(s * 1.12, 1.0, 0.055, '#dfe7ee', 'gloss');
  },
});
export const CITARO = () => make((b, lod) => {
  hull(b, citaro, lod, { right: true, nose: true, tail: true });
  if (!lod) wipers(b, citaro, [[-0.1, 1.14, -0.92, 1.34], [0.8, 1.14, 0.02, 1.34]]);
  axles(b, citaro, 0.47, lod);
  doors(b, citaro, [4.72, 0.25, -4.25], 0.34, lod);
  plates(b, 0.46, 6.02, 0.5, -6.05, lod);
  if (lod < 2) board(b, 2.6, 5.855, 1.75, 0.18);
  mirrors(b, 1.22, 2.6, 5.72, lod, '#e8eae9');
  if (lod < 2) b.with({ color: '#d5d8d7', rough: 0.6 }, () => { b.block(1.7, 0.24, 2.3, 0, 3.1, 1.6, lod ? 0 : 0.08).block(1.6, 0.2, 1.6, 0, 3.08, -3.9, lod ? 0 : 0.08); });
}, [{ at: [0.98, 0.7, 5.98] }, { at: [1.12, 1.34, -6.0], tail: true }]);

// ---------- hop-on hop-off ----------
const sight: HullSpec = {
  id: 'sight', half: 1.25, front: 5.2, rear: -5.4, sill: 0.28, eaves: 3.98, roof: 4.12, roofColor: '#d7b91c', square: 4, arch: 0.48,
  arches: [[2.9, 0.55], [-2.5, 0.55]], waist: [[0.2, 0.98], [0.6, 1], [2.4, 1], [4.0, 0.97]],
  nose: [[0.25, 0.2], [0.6, 0.32], [1.6, 0.34], [2.6, 0.24], [4.0, 0.02]], tail: [[0.25, 0.06], [0.8, 0.1], [4.0, 0.02]],
};
const YELLOW = '#f0d21c', GREEN = '#6cb33a';
function sightSide(pen: Pen, right: boolean): void {
  pen.rect(-9, -1, 18, 6, YELLOW, 'gloss');
  glass(pen, [[-5.0, -4.0], [-3.9, -2.2], [-2.1, -0.4], [-0.3, 1.4], [1.5, 3.2], [3.5, 5.0]], 3.0, 3.84);
  const band = round([[-4.6, 1.2], [2.0, 1.2], [2.4, 1.6], [2.1, 2.1], [-4.6, 2.1]], 0.08);
  pen.fill(band, BLACK, 'gloss');
  glass(pen, right ? [[-4.5, -3.2], [-1.2, 0.2], [0.3, 1.7]] : [[-4.5, -3.0], [-2.9, -1.4], [-1.3, 0.2], [0.3, 1.8]], 1.26, 2.05);
  if (!right) glass(pen, [[4.0, 5.15]], 1.25, 2.2);
  // skyline: palace, church dome, wheel, spire
  pen.rect(-9, -1, 18, 1.72, GREEN, 'gloss');
  const block = (z: number, w: number, h: number) => pen.rect(z - w / 2, 0.7, w, h, GREEN, 'gloss');
  block(0.9, 1.9, 0.36);
  block(0.9, 0.5, 0.52);
  block(-1.1, 0.9, 0.42);
  pen.disc(-1.1, 1.2, 0.24, GREEN, 'gloss').rect(-1.13, 1.3, 0.06, 0.34, GREEN, 'gloss');
  const ring = new Path2D();
  ring.arc(-2.75, 1.32, 0.5, 0, Math.PI * 2);
  pen.line(ring, 0.05, GREEN, 'gloss');
  for (let k = 0; k < 8; k++) pen.line([[-2.75, 1.32], [-2.75 + Math.cos(k * 0.785) * 0.5, 1.32 + Math.sin(k * 0.785) * 0.5]], 0.018, GREEN, 'gloss');
  pen.fill([[-4.95, 0.7], [-4.72, 2.7], [-4.49, 0.7]], GREEN, 'gloss').fill([[-4.4, 0.7], [-4.1, 1.15], [-3.8, 0.7]], GREEN, 'gloss').fill([[-3.9, 0.7], [-3.6, 1.05], [-3.3, 0.7]], GREEN, 'gloss');
  const o = { mid: true, flip: !right };
  const s = right ? 1 : -1;
  pen.rect(-0.35 - s * 0.95 - 0.78, 2.4, 1.56, 0.42, '#c22a26', 'gloss').text('VIENNA', -0.35 - s * 0.95, 2.61, 0.28, '#ffffff', 'gloss', { ...o, wide: 1.4 }).text('SIGHTSEEING', -0.35 + s * 1.0, 2.61, 0.28, '#1c1d1f', 'gloss', { ...o, wide: 2.2 });
  pen.rect(2.5, 1.3, 1.2, 1.1, '#e3dc7d', 'gloss', 0.08).text('HOP ON HOP OFF', 3.1, 2.24, 0.1, '#2f7a34', 'gloss', { ...o, wide: 1.05 });
  for (const y of [2.02, 1.84, 1.66]) pen.rect(2.62, y - 0.025, 0.9, 0.05, '#7f8a3b', 'gloss');
  if (right) for (const z of [4.45, -2.2]) doorway(pen, z, 1.24, 0.32, 2.0);
  cap(pen, sight);
}
hullPanels(sight, 48, {
  left: (p) => sightSide(p, false),
  right: (p) => sightSide(p, true),
  nose(pen) {
    pen.rect(-3, -1, 6, 6, YELLOW, 'gloss').rect(-3, -1, 6, 1.6, GREEN, 'gloss');
    pen.fill(round([[-1.1, 1.06], [1.1, 1.06], [1.1, 2.4], [-1.1, 2.4]], 0.12), BLACK, 'gloss').fill(round([[-1.04, 1.14], [1.04, 1.14], [1.04, 2.34], [-1.04, 2.34]], 0.1), BUS_CAB, 'pane').fill(round([[-1.1, 3.0], [1.1, 3.0], [1.08, 3.86], [-1.08, 3.86]], 0.1), PANE, 'pane');
    pen.text('VIENNA SIGHTSEEING', 0, 2.72, 0.15, '#c22a26', 'gloss', { mid: true, wide: 1.9 });
    for (const s of [-1, 1]) pen.rect(s * 0.98 - 0.16, 0.66, 0.32, 0.22, '#aeb6bc', 'gloss', 0.05).disc(s * 0.93, 0.77, 0.07, '#dfe7ee', 'lamp').disc(s * 1.08, 0.77, 0.045, '#ff8a12', 'lamp');
  },
  tail(pen) {
    pen.rect(-3, -1, 6, 6, YELLOW, 'gloss').rect(-3, -1, 6, 1.7, GREEN, 'gloss').fill(round([[-1.0, 3.0], [1.0, 3.0], [1.0, 3.8], [-1.0, 3.8]], 0.1), PANE, 'pane').text('VIENNA', 0, 2.5, 0.26, '#c22a26', 'gloss', { mid: true }).text('SIGHTSEEING', 0, 2.12, 0.2, '#1c1d1f', 'gloss', { mid: true, wide: 1.9 });
    for (const s of [-1, 1]) pen.disc(s * 1.1, 1.2, 0.07, '#c0140f', 'lamp').disc(s * 1.1, 1.02, 0.07, '#ff8a12', 'lamp');
  },
});
export const SIGHTSEEING = () => make((b, lod) => {
  hull(b, sight, lod, { right: true, nose: true, tail: true });
  if (!lod) wipers(b, sight, [[-0.1, 1.12, -0.9, 1.34], [0.8, 1.12, 0.02, 1.34]]);
  axles(b, sight, 0.48, lod);
  doors(b, sight, [4.45, -2.2], 0.32, lod);
  plates(b, 0.46, 5.51, 0.5, -5.51, lod);
  mirrors(b, 1.2, 2.5, 5.3, lod, '#1b1c1e');
}, [{ at: [0.94, 0.77, 5.46] }, { at: [1.1, 1.2, -5.5], tail: true }]);
