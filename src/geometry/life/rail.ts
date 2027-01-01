import type { Lamp } from './carShader';
import { FACE, hull, hullPanels, leaf, wipers, type HullSpec } from './hull';
import { area, definePanel, DEST_H, DEST_W, round, type Pen } from './rideAtlas';
import { shapes, type Shapes } from './ride';
import { HUE, JOINT, Solid, type P3 } from './solid';

/**
 * Trams after photographs in reference/streets/tram: Flexity Wien (type D), ULF (type B1) and type 500 of the Badner Bahn.
 * A train is a row of modules; the ones that run on rails are placed on the track, the others hang between their neighbours.
 */

export interface Module {
  shapes: () => Shapes;
  /** length between its joints */
  len: number;
  /** follows the track itself */
  onRails: boolean;
}
export interface TrainSpec {
  name: string;
  modules: Module[];
  bellows: (() => Shapes) | null;
  /** from the front end to the end */
  len: number;
}

type Span = [number, number];
const PANE = '#1b2025';
/** the windscreen, see `rNose` */
const TRAM_CAB = '#000030';
const FRAME = '#0d0e10';
const RED = '#c8202a';
const WHITE = '#eeefec';

/** Wiener Linien: two arrows, red over blue */
export function logo(pen: Pen, x: number, y: number, s: number): void {
  const at = (pts: Span[]) => pts.map(([a, b]) => [x + a * s, y + b * s]);
  pen.fill(at([[-0.62, 0.02], [-0.2, 0.4], [0.62, 0.4], [0.4, 0.2], [0.72, 0.2], [0.5, 0.02]]), '#ffffff', 'gloss');
  pen.fill(at([[-0.72, -0.2], [-0.5, -0.02], [0.62, -0.02], [0.2, -0.4], [-0.62, -0.4], [-0.4, -0.2]]), '#ffffff', 'gloss');
  pen.fill(at([[-0.5, 0.05], [-0.17, 0.34], [0.46, 0.34], [0.26, 0.15], [0.56, 0.15], [0.46, 0.05]]), '#d2232a', 'gloss');
  pen.fill(at([[-0.56, -0.15], [-0.46, -0.05], [0.5, -0.05], [0.17, -0.34], [-0.46, -0.34], [-0.26, -0.15]]), '#27408b', 'gloss');
  pen.fill(at([[-0.05, 0.16], [0, 0.04], [0.05, 0.16], [0.05, -0.16], [0, -0.04], [-0.05, -0.16]]), '#ffffff', 'gloss');
}

/** panes in a dark band */
function panes(pen: Pen, list: Span[], y0: number, y1: number, flap = true): void {
  list.forEach(([a, b]) => {
    const r = 0.0125;
    pen.rect(a - r, y0 - r, b - a + 2*r, y1 - y0 + 2*r, '#33373b', 'gloss', 0.05 + r);
    pen.rect(a + r, y0 + r, b - a - 2*r, y1 - y0 - 2*r, PANE, 'pane', 0.05 - r);
    if (flap && b - a > 1) pen.line([[a, y1 - 0.34], [b, y1 - 0.34]], 0.02, '#33373b', 'gloss');
  });
}

/** doorway seen when the leaves are open */
function doorway(pen: Pen, z: number, w: number, y0: number, y1: number): void {
  pen.rect(z - w / 2, y0, w, y1 - y0, PANE, 'pane').rect(z - w / 2, y0, w, 0.06, '#c9a227');
}

interface Livery {
  door?: string;
  doorW: number;
  doorH: number;
  doorY: number;
}

function doors(b: Solid, h: HullSpec, l: Livery, right: number[], left: number[], lod: number): void {
  if (!l.door || lod === 2) return;
  const r = area(l.door), w = l.doorW / 2;
  for (const [side, list] of [[-1, right], [1, left]] as const)
    for (const z of list) {
      leaf(b, side, h.half, z + w / 2, l.doorY, w, l.doorH, JOINT.DOOR_F, w * 0.95, r);
      leaf(b, side, h.half, z - w / 2, l.doorY, w, l.doorH, JOINT.DOOR_B, -w * 0.95, { ...r, u0: r.u1, u1: r.u0 });
    }
}

const sign = (b: Solid, y: number, z: number, w: number, tilt: number) => {
  const h = (w * DEST_H) / DEST_W;
  b.with({ hue: HUE.DEST }, () => b.decal([0, y, z], [w / 2, 0, 0], [0, (h / 2) * Math.cos(tilt), (-h / 2) * Math.sin(tilt)], area('dests', 0, 4 * (DEST_H + 0.02), DEST_W, DEST_H)));
};

/** one-armed pantograph on the roof at height y */
function pantograph(b: Solid, y: number, z: number, lod: number): void {
  if (lod === 2) return;
  const seg = lod ? 4 : 8;
  b.with({ color: '#8c9093', rough: 0.6 }, () => {
    b.block(1.1, 0.1, 1.5, 0, y + 0.12, z, 0.03);
    for (const x of [-0.5, 0.5]) for (const d of [-0.6, 0.6]) b.with({ color: '#5a2f20' }, () => b.post([[0.05, y - 0.05], [0.07, y], [0.05, y + 0.03], [0.07, y + 0.06], [0.04, y + 0.1]], seg, x, z + d));
  });
  const knee: P3 = [0, y + 0.95, z - 1.05], head: P3 = [0, y + 1.75, z + 0.35];
  b.with({ color: '#3a3d40', rough: 0.55 }, () => {
    b.bar([[0, y + 0.2, z + 0.5], knee], 0.045, seg);
    b.bar([[0.12, y + 0.16, z + 0.25], [0.12, knee[1] - 0.08, knee[2] + 0.1]], 0.018, seg);
    for (const s of [-1, 1]) b.bar([[s * 0.05, knee[1], knee[2]], [s * 0.38, head[1], head[2]]], 0.022, seg);
    for (const d of [-0.16, 0.16]) b.bar([[-0.86, head[1] - 0.12, head[2] + d], [-0.62, head[1] + 0.05, head[2] + d], [0.62, head[1] + 0.05, head[2] + d], [0.86, head[1] - 0.12, head[2] + d]], 0.025, seg);
    b.bar([[-0.38, head[1], head[2] - 0.16], [-0.38, head[1], head[2] + 0.16]], 0.02, seg).bar([[0.38, head[1], head[2] - 0.16], [0.38, head[1], head[2] + 0.16]], 0.02, seg);
  });
}

/** Mirrorless trams carry small camera arms, the older ones mirrors. */
const mirrors = (b: Solid, x: number, y: number, z: number, lod: number, size: P3 = [0.05, 0.05, 0.14]) => {
  if (lod === 0) b.with({ color: '#1b1c1e', rough: 0.5 }, () => { for (const s of [1, -1]) b.bar([[s * (x - 0.06), y, z], [s * (x + 0.1), y + 0.03, z + 0.05]], 0.02, 6).ball(size, s * (x + 0.13), y - 0.02, z + 0.06, 8); });
};

const both = (make: (b: Solid, lod: number) => void, lamps?: Lamp[]) => () => shapes((lod) => { const b = new Solid(); make(b, lod); return b.build(); }, lamps);

const under = (b: Solid, half: number, z0: number, z1: number) => b.with({ color: '#1c1d1f', rough: 0.9 }, () => b.block((half - 0.12) * 2, 0.24, z1 - z0, 0, 0.18, (z0 + z1) / 2));
function wheels(b: Solid, zs: number[], lod: number): void {
  if (lod) return;
  for (const z of zs) for (const s of [1, -1]) b.with({ joint: JOINT.WHEEL, pivot: [s * 0.72, 0.3, z], color: '#5a5d60', rough: 0.5 }, () => b.lathe(s > 0 ? [[0.1, 0], [0.3, 0.02], [0.3, 0.1], [0.25, 0.12], [0.08, 0.1]] : [[0.08, -0.1], [0.25, -0.12], [0.3, -0.1], [0.3, -0.02], [0.1, 0]], 18, [s * 0.72, 0.3, z]));
}

const folds = (half: number, y0: number, y1: number, len: number, color: string) => both((b, lod) => {
  const n = lod === 0 ? 14 : lod === 1 ? 4 : 1;
  const shape = (d: number): Array<[number, number]> => [[half - d, y0], [half - d, y1 - 0.25], [half - 0.08 - d, y1 - 0.08 - d], [half - 0.3, y1 - d], [-half + 0.3, y1 - d], [-half + 0.08 + d, y1 - 0.08 - d], [-half + d, y1 - 0.25], [-half + d, y0]];
  b.with({ color, rough: 0.8 }, () => b.grid(7, n * (lod ? 1 : 2), (i, j) => {
    const t = j / (n * (lod ? 1 : 2));
    const [x, y] = shape(!lod && j % 2 ? 0.045 : 0)[i];
    return [x, y, len / 2 - len * t];
  }));
});

// ---------- Flexity Wien ----------
const F: Livery = { door: 'flex-door', doorW: 1.3, doorH: 2.16, doorY: 0.3 };
definePanel('flex-door', 0.65, 2.16, 75, (pen) => {
  // Car 315 in reference/streets/tram/1.jpg: black rubber around
  // the two leaves, a narrow white reveal, and the continuous waist.
  pen.rect(-1, -1, 4, 5, FRAME, 'gloss').rect(.016, .045, .62, 2.09, WHITE, 'gloss');
  pen.rect(.023, .078, .606, .782, RED, 'gloss').rect(.023, .96, .606, 1.14, FRAME, 'gloss');
  pen.rect(.052, .995, .548, 1.07, PANE, 'pane', .024);
  pen.rect(.54, .94, .045, .19, '#edab18', 'gloss', .011);
  pen.rect(.544, 1.037, .037, .071, '#1f4163', 'gloss', .008);

});
function flexSide(pen: Pen, z0: number, z1: number, win: Span[], door: number[], cab = 0): void {
  pen.rect(-9, -1, 18, 6, WHITE, 'gloss').rect(-9, -1, 18, 2.16, RED, 'gloss');
  // dark window band, rounded towards the cab
  const [a, b] = [cab < 0 ? z0 + 0.5 : z0 - 1, cab > 0 ? z1 - 0.42 : z1 + 1];
  pen.band(a, b, 1.26, 2.91, cab < 0 ? 0.05 : 0, cab > 0 ? 0.05 : 0, 0.11, FRAME);
  panes(pen, win, 1.31, 2.55);
  for (const z of door) doorway(pen, z, F.doorW, F.doorY, F.doorY + F.doorH);
  for (let z = Math.ceil(z0) + 0.45; z < z1 - 0.3; z += 1.6) if (!door.some((d) => Math.abs(d - z) < 0.8)) pen.line([[z, 0.2], [z, 1.1]], 0.012, '#8d141d', 'gloss').rect(z + 0.3, 0.42, 0.06, 0.05, '#e88b1a', 'gloss');
  pen.line([[z0, 0.3], [z1, 0.3]], 0.012, '#8d141d', 'gloss').line([[z0, 2.93], [z1, 2.93]], 0.012, '#b9bcba', 'gloss');
}
function flexNose(pen: Pen, rear: boolean): void {
  pen.rect(-3, -1, 6, 6, WHITE, 'gloss');
  pen.fill([[-1.6, -1], [1.6, -1], [1.6, 0.66], [0.86, 0.68], [0.8, 1.17], [-0.8, 1.17], [-0.86, 0.68], [-1.6, 0.66]], RED, 'gloss');
  const mask = round([[-0.81, 1.12], [0.81, 1.12], [1.03, 1.55, 0.2], [1.0, 3.045], [-1.0, 3.045], [-1.03, 1.55, 0.2]], 0.12);
  pen.fill(mask, FRAME, 'gloss').fill(round([[-0.64, 1.235], [0.64, 1.235], [0.88, 1.62, 0.2], [0.895, 2.535], [-0.895, 2.535], [-0.88, 1.62, 0.2]], 0.1), rear ? PANE : TRAM_CAB, 'pane');
  for (const s of [-1, 1]) {
    const m = (p: Span[]) => p.map(([x, y]) => [x * s, y]);
    pen.fill(round(m([[0.59, 1.14], [0.974, 1.427], [1.255, 1.39], [1.2, 0.78], [0.78, 0.64]]), 0.052), WHITE, 'gloss');
    const lamp = round(m([[0.63, 1.159], [0.823, 1.405], [1.243, 1.36], [1.12, 0.84], [0.808, 0.698]]), 0.045);
    pen.fill(lamp, '#10141a', 'gloss');
    if (rear) pen.disc(s * 1.06, 1.12, 0.07, '#c0140f', 'lamp').disc(s * 1.08, 0.93, 0.07, '#c0140f', 'lamp').disc(s * 1.1, 0.8, 0.04, '#ff8a12', 'lamp');
    else {
      pen.disc(s * 0.835, 1.145, 0.06, '#dfe7ee', 'lamp').disc(s * 0.895, 0.947, 0.06, '#dfe7ee', 'lamp');
      for (let k = 0; k < 6; k++) pen.disc(s * (0.699 + k * 0.03), 1.149 - k * 0.07, 0.016, '#dfe7ee', 'lamp');
      pen.rect(s * 1.0 - 0.03, 0.85, 0.05, 0.34, '#ff8a12', 'lamp', 0.02);
    }
  }
  logo(pen, 0, 0.98, 0.24);
  // The condensed running number below the arrows, drawn in metres.
  const number = new Path2D();
  number.moveTo(-0.123, 0.822);
  number.bezierCurveTo(-0.114, 0.862, -0.043, 0.839, -0.075, 0.794);
  number.lineTo(-0.098, 0.786);
  number.bezierCurveTo(-0.041, 0.792, -0.057, 0.706, -0.103, 0.721);
  number.lineTo(-0.124, 0.737);
  number.moveTo(-0.026, 0.818);
  number.lineTo(0.0, 0.839);
  number.lineTo(0.0, 0.724);
  number.moveTo(0.112, 0.837);
  number.lineTo(0.059, 0.837);
  number.lineTo(0.055, 0.783);
  number.bezierCurveTo(0.137, 0.824, 0.143, 0.683, 0.054, 0.733);
  pen.line(number, 0.021, '#f4f4f2', 'gloss');
  pen.line([[-1.3, 0.66], [1.3, 0.66]], 0.012, '#8d141d', 'gloss').line([[-0.5, 0.1], [-0.52, 0.66]], 0.012, '#8d141d', 'gloss').line([[0.5, 0.1], [0.52, 0.66]], 0.012, '#8d141d', 'gloss');
  pen.rect(-0.27, 0.38, 0.54, 0.18, '#1c1d20', 'gloss', 0.03);
  for (let k = 0; k < 4; k++) pen.line([[-0.25, 0.41 + k * 0.04], [0.25, 0.41 + k * 0.04]], 0.008, '#3d3f43');
}
const NOSE = [[0.1, 0.42], [0.35, 0.56], [0.75, 0.6], [1.15, 0.58], [1.9, 0.545], [2.7, 0.48], [3.1, 0.435]];
const flexBase = { half: 1.2, sill: 0.17, eaves: 3.08, roof: 3.42, square: 4.2, roofColor: '#e6e8e6', waist: [[0.1, 0.965], [0.5, 1], [1.3, 1], [2.4, 0.985], [3.1, 0.93]] };
const FLEX_CAB = 8.2, FLEX_MID = 6.3, FLEX_BOGIE = 4.7, GAP = 0.36;
const flexA: HullSpec = { ...flexBase, id: 'flexA', front: FLEX_CAB / 2 - 0.6, rear: -FLEX_CAB / 2 + GAP / 2, nose: NOSE };
const flexB: HullSpec = { ...flexBase, id: 'flexB', front: (FLEX_MID - GAP) / 2, rear: -(FLEX_MID - GAP) / 2 };
const flexC: HullSpec = { ...flexBase, id: 'flexC', front: (FLEX_BOGIE - GAP) / 2, rear: -(FLEX_BOGIE - GAP) / 2 };
const flexE: HullSpec = { ...flexBase, id: 'flexE', front: FLEX_CAB / 2 - GAP / 2, rear: -FLEX_CAB / 2 + 0.6, tail: NOSE };
const cabDoor = 1.35, midDoors = [1.55, -1.55];
hullPanels(flexA, 62, {
  left: (p) => flexSide(p, flexA.rear, flexA.front, [[-3.7, -2.05], [-1.95, -0.25], [-0.15, 1.45], [1.75, 2.9]], [], 1),
  right: (p) => flexSide(p, flexA.rear, flexA.front, [[-3.7, -2.05], [-1.95, -0.2], [-0.1, 0.55], [2.12, 2.92]], [cabDoor], 1),
  nose: (p) => flexNose(p, false),
});
hullPanels(flexB, 62, {
  left: (p) => flexSide(p, flexB.rear, flexB.front, [[-2.8, -1.0], [-0.9, 0.9], [1.0, 2.8]], []),
  right: (p) => flexSide(p, flexB.rear, flexB.front, [[-2.86, -2.3], [-0.8, 0.8], [2.3, 2.86]], midDoors),
});
hullPanels(flexC, 62, { left: (p) => flexSide(p, flexC.rear, flexC.front, [[-2.0, -0.05], [0.05, 2.0]], []) });
hullPanels(flexE, 62, {
  left: (p) => flexSide(p, flexE.rear, flexE.front, [[-2.9, -1.8], [-1.5, 0.15], [0.25, 1.95], [2.05, 3.7]], [], -1),
  right: (p) => flexSide(p, flexE.rear, flexE.front, [[-2.92, -2.12], [-0.55, 0.1], [0.2, 1.95], [2.05, 3.7]], [-cabDoor], -1),
  tail: (p) => flexNose(p, true),
});
/** long roof boxes over the modules */
const boxes = (b: Solid, y: number, list: Array<[number, number]>, lod: number, w = 1.5, color = '#d5d8d7') => {
  if (lod < 2) b.with({ color, rough: 0.6 }, () => list.forEach(([z, d]) => b.block(w, 0.24, d, 0, y + 0.1, z, lod ? 0 : 0.07, 2)));
};
export const FLEXITY: TrainSpec = {
  name: 'Flexity',
  len: FLEX_CAB * 2 + FLEX_MID * 2 + FLEX_BOGIE,
  bellows: folds(1.1, 0.35, 3.22, 1.1, '#3c3f42'),
  modules: [
    { len: FLEX_CAB, onRails: true, shapes: both((b, lod) => {
      hull(b, flexA, lod, { right: true, nose: true });
      if (!lod) wipers(b, flexA, [[0.42, 1.2, 0.66, 2.05]]);
      doors(b, flexA, F, [cabDoor], [], lod);
      under(b, 1.2, flexA.rear, flexA.front);
      wheels(b, [-0.2, 1.65], lod);
      sign(b, 2.78, flexA.front + 0.502, 1.53, 0.1);
      boxes(b, 3.42, [[1.2, 1.6]], lod);
      pantograph(b, 3.48, -1.6, lod);
      mirrors(b, 1.15, 2.6, flexA.front - 0.3, lod);
    }, [{ at: [1.075, 1.145, flexA.front + 0.465] }]) },
    { len: FLEX_MID, onRails: false, shapes: both((b, lod) => { hull(b, flexB, lod, { right: true }); doors(b, flexB, F, midDoors, [], lod); under(b, 1.2, flexB.rear, flexB.front); boxes(b, 3.42, [[0, 3.8]], lod); }) },
    { len: FLEX_BOGIE, onRails: true, shapes: both((b, lod) => { hull(b, flexC, lod, {}); under(b, 1.2, flexC.rear, flexC.front); wheels(b, [-0.92, 0.92], lod); boxes(b, 3.42, [[0, 2.6]], lod); }) },
    { len: FLEX_MID, onRails: false, shapes: both((b, lod) => { hull(b, flexB, lod, { right: true }); doors(b, flexB, F, midDoors, [], lod); under(b, 1.2, flexB.rear, flexB.front); boxes(b, 3.42, [[0, 3.8]], lod); }) },
    { len: FLEX_CAB, onRails: true, shapes: both((b, lod) => {
      hull(b, flexE, lod, { right: true, tail: true });
      doors(b, flexE, F, [-cabDoor], [], lod);
      under(b, 1.2, flexE.rear, flexE.front);
      wheels(b, [0.2, -1.65], lod);
      boxes(b, 3.42, [[1.4, 3]], lod);
    }, [{ at: [1.07, 1.02, flexE.rear - 0.3], tail: true }]) },
  ],
};

// ---------- ULF ----------
const GREY = '#b4b8bb', DARK = '#4c5155', ULF_RED = '#d8252b';
const U: Livery = { door: 'ulf-door', doorW: 1.24, doorH: 2.1, doorY: 0.197 };
definePanel('ulf-door', 0.62, 2.1, 70, (pen) => {
  pen.rect(-1, -1, 4, 5, DARK, 'gloss').rect(-1, 0.46, 4, 0.42, ULF_RED, 'gloss').rect(0.05, 0.3, 0.52, 1.72, FRAME, 'gloss', 0.05).rect(0.08, 0.34, 0.46, 1.64, PANE, 'pane', 0.04).rect(0.6, -1, 0.04, 5, '#15161a').rect(0.44, 0.95, 0.05, 0.2, '#e4b400', 'gloss', 0.02);
});
function ulfSide(pen: Pen, win: Span[], door: number[]): void {
  pen.rect(-9, -1, 18, 6, GREY, 'gloss').rect(-9, -1, 18, 1.68, DARK, 'gloss').rect(-9, 0.68, 18, 0.43, ULF_RED, 'gloss').rect(-9, 1.11, 18, 1.62, '#2a2e32', 'gloss');
  panes(pen, win, 1.2, 2.6);
  for (const [a, b] of win) pen.line([[(a + b) / 2, 0.1], [(a + b) / 2, 1.1]], 0.012, '#34383b', 'gloss');
  for (const z of door) doorway(pen, z, U.doorW, U.doorY, U.doorY + U.doorH);
  pen.line([[-9, 2.78], [9, 2.78]], 0.02, '#8d9194', 'gloss');
}
function ulfNose(pen: Pen, rear: boolean): void {
  pen.rect(-3, -1, 6, 6, GREY, 'gloss').rect(-3, 0.66, 6, 0.3, ULF_RED, 'gloss').rect(-3, -1, 6, 1.66, DARK, 'gloss');
  pen.fill(round([[-1.0, 1.34], [1.0, 1.34], [0.93, 2.967], [-0.93, 2.967]], 0.12), FRAME, 'gloss').fill(round([[-0.94, 1.4], [0.94, 1.4], [0.864, 2.52], [-0.864, 2.52]], 0.1), rear ? PANE : TRAM_CAB, 'pane');
  for (const s of [-1, 1]) {
    pen.rect(s * 0.82 - 0.24, 0.96, 0.48, 0.2, '#17191b', 'gloss', 0.05);
    pen.disc(s * 0.93, 1.06, 0.08, rear ? '#c0140f' : '#dfe7ee', 'lamp').disc(s * 0.71, 1.06, 0.06, '#ff8a12', 'lamp');
  }
  logo(pen, 0, 1.12, 0.24);
  pen.rect(-0.3, 0.42, 0.6, 0.12, '#202326', 'gloss', 0.03).line([[-1.3, 0.3], [1.3, 0.3]], 0.012, '#2f3336');
}
const ULF_NOSE = [[0.1, 0.3], [0.5, 0.42], [1.2, 0.4], [2, 0.3], [2.7, 0.18], [3.05, 0.1]];
const ulfBase = { half: 1.17, sill: 0.13, eaves: 3.0, roof: 3.3, square: 4.6, roofColor: '#9ea3a7', waist: [[0.1, 0.98], [0.6, 1], [2, 1], [3, 0.95]] };
const PORTAL = 0.9, ULF_CAB = 4.6, ULF_BODY = 4.18;
/** cab and portal turn as one; the origin is the portal */
const ulfA: HullSpec = { ...ulfBase, id: 'ulfA', front: PORTAL / 2 + ULF_CAB - 0.42, rear: 0.2, nose: ULF_NOSE };
const ulfB: HullSpec = { ...ulfBase, id: 'ulfB', front: ULF_BODY / 2 + 0.2, rear: -ULF_BODY / 2 - 0.2 };
const ulfE: HullSpec = { ...ulfBase, id: 'ulfE', front: -0.2, rear: -PORTAL / 2 - ULF_CAB + 0.42, tail: ULF_NOSE };
const ulfP: HullSpec = { ...ulfBase, id: 'ulfP', half: 1.215, eaves: 3.1, roof: 3.42, sill: 0.1, front: PORTAL / 2, rear: -PORTAL / 2, roofColor: GREY };
hullPanels(ulfA, 62, { left: (p) => ulfSide(p, [[0.55, 1.85], [1.95, 3.3], [3.42, 4.15]], []), right: (p) => ulfSide(p, [[0.55, 1.3], [2.75, 3.3], [3.42, 4.15]], [2.02]), nose: (p) => ulfNose(p, false) });
hullPanels(ulfB, 62, { left: (p) => ulfSide(p, [[-2.0, -0.72], [-0.62, 0.62], [0.72, 2.0]], []), right: (p) => ulfSide(p, [[-2.0, -0.75], [0.75, 2.0]], [0]) });
hullPanels(ulfE, 62, { left: (p) => ulfSide(p, [[-4.3, -3.2], [-3.1, -1.85], [-1.75, -0.55]], []), right: (p) => ulfSide(p, [[-4.3, -3.2], [-1.25, -0.55]], [-2.02]), tail: (p) => ulfNose(p, true) });
hullPanels(ulfP, 62, { left: (pen) => {
  pen.rect(-3, -1, 6, 6, '#c3c7ca', 'gloss');
  for (const y of [0.75, 1.75, 2.6]) pen.line([[-0.4, y], [0.4, y]], 0.012, '#8d9194', 'gloss');
  pen.line([[-0.36, 0.15], [-0.36, 3]], 0.012, '#8d9194', 'gloss').line([[0.36, 0.15], [0.36, 3]], 0.012, '#8d9194', 'gloss').rect(-0.05, 0.92, 0.1, 0.16, '#e8641a', 'gloss', 0.02).rect(-0.04, 2.3, 0.08, 0.1, '#e8641a', 'gloss', 0.02);
} });
const portal = (b: Solid, lod: number) => { hull(b, ulfP, lod, {}); wheels(b, [0], lod); };
const ulfBody: Module = { len: ULF_BODY + PORTAL, onRails: false, shapes: both((b, lod) => { hull(b, ulfB, lod, { right: true }); doors(b, ulfB, U, [0], [], lod); boxes(b, 3.3, [[0, 2.9]], lod, 1.7, '#7d8286'); }) };
const ulfPortal: Module = { len: 0, onRails: true, shapes: both(portal) };
export const ULF: TrainSpec = {
  name: 'ULF',
  len: ULF_CAB * 2 + PORTAL * 6 + ULF_BODY * 5,
  bellows: null,
  modules: [
    { len: ULF_CAB + PORTAL / 2, onRails: true, shapes: both((b, lod) => {
      hull(b, ulfA, lod, { right: true, nose: true });
      if (!lod) wipers(b, ulfA, [[-0.1, 1.38, 0.62, 1.86]]);
      doors(b, ulfA, U, [2.02], [], lod);
      portal(b, lod);
      sign(b, 2.74, ulfA.front + 0.19, 1.35, 0.17);
      pantograph(b, 3.42, 1.9, lod);
      mirrors(b, 1.17, 2.5, ulfA.front - 0.1, lod, [0.06, 0.18, 0.05]);
    }, [{ at: [1.115, 1.06, ulfA.front + 0.295] }]) },
    ulfBody, ulfPortal, ulfBody, ulfPortal, ulfBody, ulfPortal, ulfBody, ulfPortal, ulfBody,
    { len: ULF_CAB + PORTAL / 2, onRails: true, shapes: both((b, lod) => { hull(b, ulfE, lod, { right: true, tail: true }); doors(b, ulfE, U, [-2.02], [], lod); portal(b, lod); }, [{ at: [0.93, 1.06, ulfE.rear - 0.3], tail: true }]) },
  ],
};

// ---------- Badner Bahn, type 500 ----------
const BLUE = '#1f4fa3';
const W: Livery = { door: 'wlb-door', doorW: 1.3, doorH: 2.1, doorY: 0.36 };
definePanel('wlb-door', 0.65, 2.1, 70, (pen) => {
  pen.rect(-1, -1, 4, 5, FRAME, 'gloss').rect(.016, .03, .614, 2.045, '#e9ecef', 'gloss');
  pen.rect(.035, .925, .577, 1.13, FRAME, 'gloss', .038).rect(.068, .964, .515, 1.046, PANE, 'pane', .032);
  pen.rect(.036, .058, .577, .79, '#dfe3e7', 'gloss', .026).rect(.472, .966, .083, .149, '#121a24', 'gloss', .032);
  pen.rect(.487, 1.017, .053, .053, '#e4b400', 'gloss', .026);
});
function wlbSide(pen: Pen, z0: number, z1: number, win: Span[], door: number[], cab = false): void {
  pen.rect(-9, -1, 18, 6, WHITE, 'gloss');
  if (cab) pen.rect(-9, -1, 18, 1.2, BLUE, 'gloss').band(z0 - 1, z1 - 0.1, 0.2, 1.18, 0, 1.65, 0, BLUE);
  else pen.rect(-9, -1, 18, 2.18, BLUE, 'gloss');
  // TW527 (reference/streets/tram/6.jpg). Keep one dark surround
  // through the cab. Even the narrow top must clear the last gasket.
  const end = cab ? win[win.length - 1][1] + 0.13 : z1 + 1;
  pen.band(z0 - 1, end, 1.32, 2.82, 0, cab ? 0.03 : 0, cab ? 0.1 : 0, '#1d2836');
  panes(pen, win, 1.42, 2.42);
  for (const z of door) doorway(pen, z, W.doorW, W.doorY, W.doorY + W.doorH);
  pen.line([[z0, 0.42], [z1, 0.42]], 0.012, '#163b7d', 'gloss');
}
const wlbNose = (pen: Pen, rear = false) => {
  const LAMP = rear ? '#c0140f' : '#dfe7ee';
  pen.rect(-3, -1, 6, 6, WHITE, 'gloss').rect(-3, 3.0, 6, 1, '#22262c', 'gloss');
  pen.fill([[-1.6, -1], [1.6, -1], [1.6, 0.42], [1.1, 0.5], [0.9, 0.2], [-0.9, 0.2], [-1.1, 0.5], [-1.6, 0.42]], BLUE, 'gloss');
  pen.fill(round([[-0.98, 0.12], [0.98, 0.12], [0.7, 0.62], [-0.7, 0.62]], 0.05), '#2b2e33', 'gloss').rect(-0.2, 0.52, 0.4, 0.05, '#0f1012', 'gloss', 0.02);
  pen.fill(round([[-0.98, 1.5, 0.2], [-0.5, 1.16, 0.3], [0.5, 1.16, 0.3], [0.98, 1.5, 0.2], [0.92, 3.07], [-0.92, 3.07]], 0.1), FRAME, 'gloss').fill(round([[-0.93, 1.54, 0.2], [-0.5, 1.21, 0.3], [0.5, 1.21, 0.3], [0.93, 1.54, 0.2], [0.86, 2.53], [-0.86, 2.53]], 0.08), rear ? PANE : TRAM_CAB, 'pane');
  for (const s of [-1, 1]) {
    pen.fill(round([[s * 0.66, 0.84], [s * 0.98, 0.76], [s * 1.12, 1.24], [s * 0.94, 1.14]], 0.05), '#15171a', 'gloss');
    pen.disc(s * 0.83, 0.9, 0.055, LAMP, 'lamp').disc(s * 0.95, 0.96, 0.055, LAMP, 'lamp').disc(s * 1.04, 1.12, 0.03, '#ff8a12', 'lamp');
    for (let k = 0; k < 4; k++) pen.disc(s * (0.8 + k * 0.05), 1.0 + k * 0.035, 0.014, LAMP, 'lamp');
  }
  pen.line([[-0.02, 0.84], [-0.14, 0.92], [0.02, 1.0]], 0.045, BLUE, 'gloss').line([[0.02, 0.8], [0.14, 0.88], [-0.02, 0.96]], 0.045, BLUE, 'gloss').line([[-1.3, 0.68], [1.3, 0.68]], 0.012, '#8d9194', 'gloss');
};
const wlbBase = { ...flexBase, roofColor: '#8b9096', square: 4.6 };
const WLB_NOSE = [[0.1, 0.42], [0.4, 0.6], [0.9, 0.6], [1.4, 0.52], [2.7, 0.26], [3.1, 0.16]];
const wlbA: HullSpec = { ...wlbBase, id: 'wlbA', front: flexA.front, rear: flexA.rear, nose: WLB_NOSE };
const wlbB: HullSpec = { ...wlbBase, id: 'wlbB', front: flexB.front, rear: flexB.rear };
const wlbC: HullSpec = { ...wlbBase, id: 'wlbC', front: flexC.front, rear: flexC.rear };
hullPanels(wlbA, 56, { left: (p) => wlbSide(p, wlbA.rear, wlbA.front, [[-3.7, -2.1], [-2.0, -0.4], [-0.3, 1.67], [1.79, 3.1]], [], true), nose: (p) => wlbNose(p) });
definePanel('wlb-rear', wlbA.half * 2, wlbA.eaves, 56 * FACE, (pen) => pen.moved(wlbA.half, 0, () => wlbNose(pen, true)));
hullPanels(wlbB, 56, { left: (p) => wlbSide(p, wlbB.rear, wlbB.front, [[-2.86, -2.3], [-0.8, 0.8], [2.3, 2.86]], midDoors) });
hullPanels(wlbC, 56, { left: (p) => wlbSide(p, wlbC.rear, wlbC.front, [[-2.0, -0.05], [0.05, 2.0]], []) });
const wlbCab = (rear: boolean) => both((b, lod) => {
  const half = () => {
    hull(b, rear ? { ...wlbA, face: 'wlb-rear' } : wlbA, lod, { nose: true });
    if (!lod && !rear) wipers(b, wlbA, [[-0.05, 1.22, 0.66, 1.8]]);
    under(b, 1.2, wlbA.rear, wlbA.front);
    wheels(b, [-0.2, 1.65], lod);
    boxes(b, 3.42, [[1.2, 2]], lod, 1.6, '#767b81');
  };
  if (!rear) {
    half();
    sign(b, 2.78, wlbA.front + 0.27, 1.3, 0.17);
    pantograph(b, 3.48, -1.6, lod);
  } else b.turned(half);
}, [{ at: [1.125, 0.93, (wlbA.front + 0.435) * (rear ? -1 : 1)], tail: rear }]);
const wlbMid: Module = { len: FLEX_MID, onRails: false, shapes: both((b, lod) => { hull(b, wlbB, lod, {}); doors(b, wlbB, W, midDoors, midDoors, lod); under(b, 1.2, wlbB.rear, wlbB.front); boxes(b, 3.42, [[0, 3.8]], lod, 1.6, '#767b81'); }) };
export const WLB500: TrainSpec = {
  name: 'Type500',
  len: FLEXITY.len,
  bellows: folds(1.1, 0.35, 3.22, 1.1, '#26282b'),
  modules: [
    { len: FLEX_CAB, onRails: true, shapes: wlbCab(false) },
    wlbMid,
    { len: FLEX_BOGIE, onRails: true, shapes: both((b, lod) => { hull(b, wlbC, lod, {}); under(b, 1.2, wlbC.rear, wlbC.front); wheels(b, [-0.92, 0.92], lod); boxes(b, 3.42, [[0, 2.6]], lod, 1.6, '#767b81'); }) },
    wlbMid,
    { len: FLEX_CAB, onRails: true, shapes: wlbCab(true) },
  ],
};

/** Door centres encoded on the spare paint channel. Zero means none,
 * 4 + z a single door, 8 or 9 the paired portals of the D or TW500. */
export function doorLayout(spec: TrainSpec, section: number): number {
  if (spec === ULF) return section === 0 ? 6.02 : section === 10 ? 1.98 : section % 2 ? 4 : 0;
  if (section === 1 || section === 3) return spec === WLB500 ? 9 : 8;
  if (spec !== FLEXITY) return 0;
  return section === 0 ? 4 + cabDoor : section === 4 ? 4 - cabDoor : 0;
}
