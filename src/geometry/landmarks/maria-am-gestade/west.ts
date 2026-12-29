import { porch } from './porch';
import { DEEP, GLOOM, type StoneKit, TRIM, type V2, WALL } from './kit';
import { Tracery } from '../../heroes/domTracery';

/**
 * West front, about 1398–1414. Heights and widths worked out from two photographs whose cameras were solved with the survey's corners: "Wien Maria am Gestade 1"
 * and "Wien - Kirche Maria am Gestade" (Commons), the south view from "Wien-Stiegenkirche-2". x from the north corner to the south one, z out to the west.
 */
export const NW: V2 = [11.8, -763.9];
export const SW: V2 = [10.2, -754.4];
export const LEN = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]);
const M = 4.79;
const EAVE = 19.9;
const UP = Math.PI / 2;
/**
 * The two cameras were solved with corners high above and an eye on level ground, so what lies low came out too high. Measured again from the eaves down in
 * "Wien Maria am Gestade 1", and set against the survey's yard: the porch stands 0.9 m lower, its canopy reaches up to where it was.
 */
export const LOWER = (y: number): number => (y < 6.32 ? -0.9 : y < 9.3 ? -0.9 + ((y - 6.32) / 2.98) * 0.65 : y < 12.75 ? -0.25 * ((12.75 - y) / 3.45) : 0);

export function west(k: StoneKit) {
  k.moved(LOWER, () => k.front(NW, SW, () => {
    wall(k);
    gallery(k);
    gable(k);
    for (const s of [-1, 1]) k.at(s < 0 ? 0.98 : LEN - 0.98, 0, -0.98, 0, () => pier(k, s));
    k.at(M, 0, 0, 0, () => porch(k));
  }));
}

function wall(k: StoneKit) {
  const great = { x: M, y: 9.6, w: 1.94, h: 8.62, top: 'gothic' as const, lights: 3, head: 'three' as const, splay: 1.2, deep: 0.72, apron: 3.15, hood: false };
  // the recess of the portal stays free
  const [l, r] = [M - 1.55, M + 1.55];
  k.pierced(WALL, 0, LEN, 9.35, EAVE, 0, [great]);
  const slit = (x: number) => ({ x, y: 4.2, w: 0.31, h: 1.42, top: 'gothic' as const, lights: 1, splay: 0.09, deep: 0.3, hood: false });
  for (const [x0, x1, s] of [[0, l, -1], [r, LEN, 1]]) {
    const x = M + s * 2.5;
    k.pierced(WALL, x0, x1, -1.6, 9.35, 0, [slit(x)]);
    // square frame round the cusped light, and the iron rods before its glass
    for (const [d, z] of [[0.27, 0.05], [0.33, 0.02]]) for (const e of [-1, 1]) k.box(TRIM, x + e * d - 0.025, x + e * d + 0.025, 4.2, 5.78, 0, z);
    k.box(TRIM, x - 0.36, x + 0.36, 5.76, 5.84, 0, 0.07);
    k.fine(() => { for (const y of [4.55, 4.95]) k.box('#2b2a2a', x - 0.2, x + 0.2, y, y + 0.03, -0.1, -0.07); });
  }
  // over the canopy the wall lies back between the two strips
  k.wall(WALL, l, r, 7.95, 9.2, -0.24);
  // and the hollow above the vault of the porch is closed
  k.quad(DEEP, [l, 5, -1.04], [r, 5, -1.04], [r, 7.97, -1.04], [l, 7.97, -1.04], 0.8);
  k.quad(DEEP, [l, 7.97, -1.04], [r, 7.97, -1.04], [r, 7.97, -0.24], [l, 7.97, -0.24], 0.8);
  k.quad(DEEP, [l, 5, 0], [l, 5, -1.04], [l, 7.97, -1.04], [l, 7.97, 0], 0.8);
  k.quad(DEEP, [r, 5, -1.04], [r, 5, 0], [r, 7.97, 0], [r, 7.97, -1.04], 0.8);
  // sloping sill of the great window
  k.quad(TRIM, [l, 9.16, 0.02], [r, 9.16, 0.02], [M + 1.05, 10.35, -0.6], [M - 1.05, 10.35, -0.6], 1.03);
  k.mould(TRIM, [[l, -0.24], [r, -0.24]], [[0, 8.94], [0.06, 8.98], [0.1, 9.08], [0.26, 9.12], [0.26, 9.17], [0, 9.2]]);
  // broad strips beside the porch under caps of their own, a sunk panel in each
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [M - 2.82, l] : [r, M + 2.82];
    k.box(TRIM, a, b, 5.98, 9.1, 0, 0.05);
    for (const [u, v] of [[a, a + 0.16], [b - 0.16, b]]) k.box(TRIM, u, v, -1.6, 9.1, 0, 0.11);
    k.box(TRIM, a, b, 8.9, 9.12, 0, 0.11);
    for (const d of [0.16, 0.21]) { k.box(TRIM, a + d, a + d + 0.03, -1.6, 8.9, 0, 0.08); k.box(TRIM, b - d - 0.03, b - d, -1.6, 8.9, 0, 0.08); }
    k.quad(TRIM, [s < 0 ? b : a, 7, s < 0 ? 0.1 : -0.24], [s < 0 ? b : a, 7, s < 0 ? -0.24 : 0.1], [s < 0 ? b : a, 9.2, s < 0 ? -0.24 : 0.1], [s < 0 ? b : a, 9.2, s < 0 ? 0.1 : -0.24]);
    const cap: V2[] = s < 0 ? [[a, -0.05], [a, 0.1], [b, 0.1], [b, -0.24]] : [[a, -0.24], [a, 0.1], [b, 0.1], [b, -0.05]];
    k.mould(TRIM, cap, [[0, 9.1], [0.05, 9.14], [0.08, 9.24], [0.18, 9.31], [0.18, 9.38], [-0.12, 9.66]]);
  }
  // blind panels between rods, their feet on a sloping sill
  const left = [0.62, 1.2, 1.86, 2.5];
  const right = left.map((x) => LEN - x).reverse();
  for (const xs of [left, right]) {
    k.panels(xs, 9.72, 19.42, 0);
    k.mould(TRIM, [[xs[0] - 0.12, 0], [xs[3] + 0.06, 0]], [[0, 9.52], [0.09, 9.58], [0.09, 9.62], [0, 9.74]]);
  }
  // rods of the arch and the arch moulding; cusped heads between it and the cornice
  const arch = new Tracery(0.13).arch(0, 2.24, 15.72, 1);
  k.bars(TRIM, arch.bars, M, 0, 0);
  for (const s of [-1, 1]) k.rod(M + s * 2.24, 9.6, 15.75, 0, 0.09);
  for (const s of [-1, 1]) for (const x of [1.95, 1.5, 1.08]) {
    const foot = 15.72 + Math.sqrt(4.48 ** 2 - (x + 2.24) ** 2);
    if (foot < 19) k.bars(TRIM, new Tracery(0.085).light(0, 0.21, 19.02, 0.9).line([[-0.21, foot], [-0.21, 19.02]], 0.9).bars, M + s * x, 0, 0);
  }
  k.box(TRIM, 0.6, LEN - 0.6, 19.4, 19.46, 0, 0.05);
  cornice(k, [[-0.02, -1.7], [-0.02, 0], [LEN + 0.02, 0], [LEN + 0.02, -1.7]]);
  for (const x of [1.98, LEN - 1.98]) k.gargoyle(x, 19.98, 0.3, 0, 0.62);
  k.gargoyle(-0.1, 19.95, 0.1, -Math.PI / 4, 0.85);
  k.gargoyle(LEN + 0.1, 19.95, 0.1, Math.PI / 4, 0.85);
}

function cornice(k: StoneKit, path: V2[]) {
  k.mould(TRIM, path, [[0, 19.56], [0.07, 19.62], [0.07, 19.7], [0.2, 19.84], [0.3, 19.9], [0.3, 20.0], [0.12, 20.14], [0, 20.16]]);
}

/** openwork of lying quatrefoils before the walk at the foot of the gable */
function gallery(k: StoneKit) {
  const [a, b] = [1.95, LEN - 1.95];
  k.deck(DEEP, [[0, 0.1], [LEN, 0.1], [LEN, -2], [0, -2]], 20.14);
  k.at(0, 0, 0.12, 0, () => {
    k.box(TRIM, a, b, 20.14, 20.34, -0.16, 0.1);
    k.box(TRIM, a, b, 21.2, 21.32, -0.17, 0.12);
    k.box(TRIM, a, a + 0.24, 20.14, 21.2, -0.14, 0.08);
    k.box(TRIM, b - 0.24, b, 20.14, 21.2, -0.14, 0.08);
    const n = 5;
    const w = (b - a - 0.48) / n;
    const t = new Tracery(0.085);
    for (let i = 0; i < n; i++) {
      const c = a + 0.24 + (i + 0.5) * w;
      // four foils drawn wide, bladders in the corners
      t.foils(c, 20.77, 0.47, 4, 0, 1);
      for (const s of [-1, 1]) for (const e of [-1, 1]) t.line([[c + s * w * 0.5, 20.77 + e * 0.05], [c + s * w * 0.44, 20.77 + e * 0.27], [c + s * w * 0.27, 20.77 + e * 0.42]], 0.8);
    }
    for (const [turn, z] of [[0, 0], [Math.PI, 0.04]]) k.at(turn ? a + b : 0, 0, z, turn, () => k.bars(TRIM, t.bars, 0, 0, 0));
  });
}

function gable(k: StoneKit) {
  const [foot, top, hw] = [20.14, 29.55, 3.72];
  const z = -0.3;
  const eye = { x: M, y: 22.95, w: 1.12, h: 1.12, top: 'oval' as const, fill: null, deep: 0.5 };
  const door = { x: M, y: 20.2, w: 0.8, h: 2.05, fill: GLOOM, deep: 1.1 };
  k.wall(WALL, 0, 0, 0, 0, z, [eye, door], [[M - hw, foot], [M + hw, foot], [M, top]]);
  k.surround(TRIM, eye, 0.13, z, z + 0.05);
  k.sheet(GLOOM, [[M - 0.6, 22.9], [M + 0.6, 22.9], [M + 0.6, 24.1], [M - 0.6, 24.1]], [], z - 0.62);
  k.bars(TRIM, new Tracery(0.1).foils(0, 0, 0.55, 4, UP, 1.5).bars, M, 23.51, z - 0.46, 1.4);
  // the way out to the walk has cut-off corners
  for (const s of [-1, 1]) k.slab(TRIM, [[M + s * 0.4, 22.25], [M + s * 0.4, 21.95], [M + s * 0.14, 22.25]], z - 0.5, z);
  k.surround(TRIM, door, 0.1, z, z + 0.04);
  k.at(0, 0, 0, 0, () => {
    k.rake(M, foot, z + 0.16, hw, top - foot, 0.2, 0.62, TRIM, true, 99);
    // the copings sweep up into the stem of the flower
    k.lathe(TRIM, [[0.42, 28.95], [0.27, 29.75], [0.2, 30.3], [0.19, 30.5], [0.31, 30.56], [0.31, 30.62], [0.17, 30.72], [0.13, 31]], M, z - 0.15, 8, [1, 1], Math.PI / 8);
    k.finial(TRIM, M, 30.75, z - 0.15, 1.5);
  });
  // six niches, rising to the middle: rods, a cusped head, a flower on it, and a bracket for the saint
  for (const s of [-1, 1]) for (const [x, bracket, head] of [[0.44, 24.5, 26.45], [1.36, 22.95, 24.98], [2.2, 21.55, 23.5]]) {
    const c = M + s * x;
    const h = 0.38;
    k.ogee(c, head - h * 1.4, z, h, 1.05, 0.62, TRIM, 0.075);
    k.bars(TRIM, new Tracery(0.06).light(0, h - 0.05, 0, 0.9).bars, c, head - h * 1.4, z);
    for (const e of [-1, 1]) k.rod(c + e * h, Math.max(20.2, bracket - 1.6), head - h * 1.4, z, 0.035);
    k.lathe(TRIM, [[0.03, bracket - 0.62], [0.08, bracket - 0.55], [0.07, bracket - 0.46], [0.16, bracket - 0.3], [0.26, bracket - 0.22], [0.26, bracket - 0.05], [0.31, bracket - 0.03], [0.31, bracket], [0, bracket]], c, z + 0.2, 8, [1, 1], Math.PI / 8);
  }
}

/** corner pier: eight-sided storey with places for angels, gablets, square stage and spire */
function pier(k: StoneKit, s: number) {
  const R = 1.02;
  const y = [20.14, 22.72, 24.35, 26.4];
  k.ring(8, R * Math.cos(Math.PI / 8), (i) => {
    const w = R * Math.sin(Math.PI / 8);
    const niche = i === 0 ? false : i === (s < 0 ? 7 : 1) || i === (s < 0 ? 1 : 7);
    if (niche) {
      k.sheet(TRIM, [[-w, y[0]], [w, y[0]], [w, y[1]], [-w, y[1]]], [[[-w * 0.78, 20.9], [w * 0.78, 20.9], [w * 0.78, 22.1], [w * 0.45, 22.45], [0, 22.6], [-w * 0.45, 22.45], [-w * 0.78, 22.1]]], 0);
      k.sheet(DEEP, [[-w, 20.8], [w, 20.8], [w, 22.7], [-w, 22.7]], [], -0.22);
      k.bars(TRIM, new Tracery(0.05).light(0, w * 0.8, 21.98, 0.9).bars, 0, 0, 0);
      k.lathe(TRIM, [[0.03, 20.2], [0.09, 20.3], [0.2, 20.55], [0.29, 20.62], [0.29, 20.82], [0.33, 20.84], [0.33, 20.9], [0, 20.9]], 0, 0.02, 8, [1, 1], Math.PI / 8);
    } else {
      k.quad(TRIM, [-w, y[0], 0], [w, y[0], 0], [w, y[1], 0], [-w, y[1], 0]);
      k.bars(TRIM, new Tracery(0.05).light(0, w * 0.9, 21.95, 0.9).line([[-w * 0.9, 20.3], [-w * 0.9, 21.95]], 0.9).line([[w * 0.9, 20.3], [w * 0.9, 21.95]], 0.9).bars, 0, 0, 0);
    }
    k.quad(TRIM, [-w, y[1], 0], [w, y[1], 0], [w, y[2], 0], [-w, y[2], 0]);
    k.bars(TRIM, new Tracery(0.05).light(0, w * 0.86, 23.9, 0.8).bars, 0, 0, 0);
    if (i % 2 === 0) {
      // gablet with a flower over every straight side
      k.gable(0, y[2] - 0.1, 0.06, w * 1.12, 1.15, { fill: 'none', cope: 0.07, thick: 0.18, step: 0.22, finial: 0.62, back: true });
      k.tri(TRIM, [-w, y[2] - 0.1, 0], [w, y[2] - 0.1, 0], [0, y[2] + 1, 0]);
      k.tri(DEEP, [w, y[2] - 0.1, 0], [w * 0.4, y[2], -0.6], [0, y[2] + 1, 0]);
      k.tri(DEEP, [-w * 0.4, y[2], -0.6], [-w, y[2] - 0.1, 0], [0, y[2] + 1, 0]);
    }
  }, 0);
  const around = Array.from({ length: 8 }, (_, i): V2 => { const a = ((i + 0.5) * Math.PI) / 4; return [Math.sin(a) * R, Math.cos(a) * R]; });
  k.mould(TRIM, around, [[0, y[1] - 0.08], [0.07, y[1]], [0.07, y[1] + 0.05], [0, y[1] + 0.12]], true);
  k.lathe(DEEP, [[R, y[2]], [0.72, y[2] + 0.62]], 0, 0, 8, [1, 1], Math.PI / 8);
  // square stage with two sunk lights to a side
  k.ring(4, 0.5, () => {
    k.blind(-0.5, 0.5, y[2] + 0.3, y[3], 0, 2);
    k.gable(0, y[3] - 0.12, 0.05, 0.56, 1.05, { fill: 'none', cope: 0.07, thick: 0.16, step: 0.2, finial: 0.66 });
    k.tri(TRIM, [-0.5, y[3] - 0.1, 0], [0.5, y[3] - 0.1, 0], [0, y[3] + 0.9, 0]);
    k.tri(DEEP, [0.5, y[3] - 0.1, 0], [0.2, y[3], -0.35], [0, y[3] + 0.9, 0]);
    k.tri(DEEP, [-0.2, y[3], -0.35], [-0.5, y[3] - 0.1, 0], [0, y[3] + 0.9, 0]);
  });
  k.lathe(TRIM, [[0.5, y[3]], [0.1, 30]], 0, 0, 8, [1, 1], Math.PI / 8);
  k.ring(4, 0, () => { for (let i = 0; i < 6; i++) k.bud(TRIM, 0, 27.2 + i * 0.44, 0.42 - i * 0.056, 0.2); }, Math.PI / 4);
  k.lathe(TRIM, [[0.1, 29.95], [0.19, 30.02], [0.19, 30.08], [0.09, 30.15]], 0, 0, 8);
  k.finial(TRIM, 0, 30, 0, 0.95);
}
