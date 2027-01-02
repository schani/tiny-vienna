import { gardenTrees } from '../palmenhaus/exterior/garden';
import { INSIDE_IRON } from '../palmenhaus/finish';
import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import { tagMesh } from '../cutaway';
import { BANK, BANK_FOOT, CORNER, EAST, GOETHE, LANDING, LEVEL, ORIGIN, PALMENHAUS_ID, PAVING, RAISE, RAMPS, rampLevel, SLOPE, slopeLevel, STAIR, TOP, TURN, WEST } from '../terrace';
import { archPane, archSurround, archWall } from './hofburgArches';
import { carve, fruit, garland, leaf, letter, lion, scroll, swag } from './hofburgOrnament';
import { meshes, Part, type Mat, type V3, type Win } from './iconicKit';
import { hallAxis as HALL, lamps, masts, steps, tables, tubs, umbrellas, wingSection as WING } from '../palmenhaus/exterior/layout';
import { mark } from '../../render/shading';

/**
 * Palmenhaus in the Burggarten, Friedrich Ohmann, 1901.
 * Plan and heights from the city roof model and the 2025 orthophoto, fronts from the photographs in
 * reference/streets/burggarten/palmenhaus. Local x runs along the front from the Schmetterlinghaus to the
 * Goethegasse gate, z towards the garden, y up from the foot of the building, which stands RAISE above the map.
 * The grotto between the stairs is the statue `palmenhaus-brunnen`, the figures and the eagle are the statues `palmenhaus-*`.
 */
export { PALMENHAUS_ID };

const IRON = 'metal#54694c';
const IRON_DARK = 'metal#344936';
const STONE = 'limestone#eae9e5';
const ROUGH = 'limestone#dddcd6';
const PLASTER = 'plaster#f3f0e8';
const COPPER = 'slab#8cc0a9';
const COPPER_DARK = '#5d8f7c';
const SHEET = 'seam#5b6364';
const BLACK = '#2c302e';

/** centres and half-depth of the two pavilions */
const NORTH = -73.3;
const SOUTH = 39.5;
const PAV_Z = -2.1;
const PAV = 4.15;
/** the hall's arch: middle, springing, radius */
const ARCH_Z = -2.05;
const SPRING = 8.2;
const R = 7.1;
const LANTERN = 2.95;
const HALL_END = 15.85;
const RIBS = [-HALL_END, -11.2, -9.75, -5.85, -1.95, 1.95, 5.85, 9.75, 11.2, HALL_END];
const COLUMNS = [-9.4, -5.65, -1.88, 1.88, 5.65, 9.4];
/** back wall of the whole house */
const BACK = -9.8;

const at = (cx: number, cy: number, r: number, a: number): Pt2 => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Integer UVs mark the divisions between neighbouring panes. */
class Glass {
  pos: number[] = [];
  uv: number[] = [];
  quad(a: V3, b: V3, c: V3, d: V3, s0: number, t0: number, s1: number, t1: number) {
    this.pos.push(...a, ...b, ...c, ...a, ...c, ...d);
    this.uv.push(s0, t0, s1, t0, s1, t1, s0, t0, s1, t1, s0, t1);
  }
  flat(x0: number, x1: number, y0: number, y1: number, z: number, cols: number, rows: number) {
    this.quad([x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], 0, 0, cols, rows);
  }
  /** sheet between x0 and x1 along a section [z, y] */
  sheet(x0: number, x1: number, section: Pt2[], cols: number, row: number) {
    let t = 0;
    for (let i = 0; i + 1 < section.length; i++) {
      const [[z0, y0], [z1, y1]] = [section[i], section[i + 1]];
      const e = t + Math.hypot(z1 - z0, y1 - y0) / row;
      this.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z1], [x0, y1, z1], 0, t, cols, e);
      t = e;
    }
  }
  add(g: Glass, x: number, y: number, z: number, ry: number) {
    const [c, s] = [Math.cos(ry), Math.sin(ry)];
    for (let i = 0; i < g.pos.length; i += 3) this.pos.push(x + g.pos[i] * c + g.pos[i + 2] * s, y + g.pos[i + 1], z - g.pos[i] * s + g.pos[i + 2] * c);
    this.uv.push(...g.uv);
  }
}

/** iron strap from x0 to x1 standing d proud of a section [z, y] that runs up and back */
function strap(p: Part, m: Mat, x0: number, x1: number, section: Pt2[], d: number, lift = 0) {
  const n = section.length;
  const normal = (i: number): Pt2 => {
    const [a, b] = [section[Math.max(0, i - 1)], section[Math.min(n - 1, i + 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
  };
  const q = (x: number, i: number, k: number): V3 => [x, section[i][1] + normal(i)[1] * k, section[i][0] + normal(i)[0] * k];
  const [lo, hi] = [lift, lift + d];
  for (let i = 0; i + 1 < n; i++) {
    p.quad(m, q(x1, i, lo), q(x0, i, lo), q(x0, i + 1, lo), q(x1, i + 1, lo), 0.72);
    p.quad(m, q(x0, i, hi), q(x1, i, hi), q(x1, i + 1, hi), q(x0, i + 1, hi));
    p.quad(m, q(x1, i, hi), q(x1, i, lo), q(x1, i + 1, lo), q(x1, i + 1, hi), 0.85);
    p.quad(m, q(x0, i, lo), q(x0, i, hi), q(x0, i + 1, hi), q(x0, i + 1, lo), 0.85);
  }
}

/** drooping garland in the plane z */
function festoon(p: Part, m: Mat, x0: number, x1: number, y: number, drop: number, z: number, w: number, n = 9) {
  const y1 = (i: number) => y - drop * (1 - ((2 * i) / n - 1) ** 2);
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / n, x0 + ((x1 - x0) * (i + 1)) / n];
    p.quad(m, [a, y1(i) - w, z], [b, y1(i + 1) - w, z], [b, y1(i + 1), z], [a, y1(i), z]);
  }
}

/** ring of leaves facing +z */
const wreath = (p: Part, m: Mat, x: number, y: number, z: number, r: number, t: number, n = 18) =>
  p.arc(m, x, y, r - t, r + t, z - t, z + t, 0, 2 * Math.PI, n);

function ionic(p: Part, x: number, z: number, y0: number, y1: number, r: number) {
  p.column(STONE, x, z, y0, y1, r, 24, r * 1.6);
  // Bed joints follow the taper of the drums in Part.column.
  const h = y1 - y0;
  p.detail(0.012, () => {
    for (let i = 1; i < 6; i++) {
      const t = 0.065 + i * 0.137;
      const k = t < 0.35 ? 1 : t < 0.7 ? 1 - 0.05 * (t - 0.35) / 0.35
        : 0.95 - 0.09 * (t - 0.7) / (0.3 - 1.6 * r / h);
      const d = r * k + 0.003, y = y0 + h * t;
      p.lathe('#97958e', [[d, y - 0.006], [d, y + 0.006]], x, z, 24);
    }
  });
  for (let j = -4; j <= 4; j++) {
    const u = x + j * r * 0.26;
    p.box(ROUGH, u - 0.012, u + 0.012, y1 - r * 0.33, y1 - 0.02, z + r * 1.35, z + r * 1.38);
  }
  for (const s of [-1, 1]) {
    p.arc(STONE, x + s * r * 1.05, y1 - r * 0.85, 0, r * 0.48, z - r * 0.9, z + r * 1.05, 0, 2 * Math.PI, 18);
    carve(p, STONE, [scroll(x + s * r * 1.05, y1 - r * 0.85, z + r * 1.06, r * 0.44, Math.PI / 2, s * 1.4, r * 0.1)], 1);
  }
}

/** gadrooned vase with a heap of fruit */
function vase(p: Part, x: number, y: number, z: number, h: number, heap = true) {
  p.box(STONE, x - h * 0.2, x + h * 0.2, y, y + h * 0.08, z - h * 0.2, z + h * 0.2, true);
  p.lathe(STONE, [[0, 0.08], [0.17, 0.08], [0.17, 0.11], [0.1, 0.15], [0.07, 0.2], [0.08, 0.24], [0.13, 0.27], [0.19, 0.33], [0.24, 0.42], [0.27, 0.52], [0.28, 0.6], [0.26, 0.66], [0.21, 0.71], [0.2, 0.74], [0.26, 0.77], [0.27, 0.8], [0, 0.8]].map(([r, k]): Pt2 => [r * h, y + k * h]), x, z, h > 1.7 ? 48 : 32);
  p.curve(() => carve(p, STONE, range(12).map((i) => {
    const [c, s] = [Math.cos(i * 0.5236) * h, Math.sin(i * 0.5236) * h];
    return leaf([[x + c * 0.12, y + h * 0.26, z + s * 0.12], [x + c * 0.225, y + h * 0.38, z + s * 0.225], [x + c * 0.265, y + h * 0.5, z + s * 0.265]], h * 0.04);
  }), 2));
  if (heap) p.curve(() => carve(p, ROUGH, fruit(x, y + h * 0.78, z, h * 0.3), 1));
}

const lionHead = (p: Part, x: number, y: number, z: number, r: number) => carve(p, STONE, lion(x, y, z, r), 1);

/** rock-faced blocks on the front of [x0, x1] */
const rustic = (p: Part, x0: number, x1: number, y0: number, y1: number, z: number) => {
  p.flat(STONE, x0, x1, y0, y1, z);
  p.courses(ROUGH, x0 + 0.05, x1 - 0.05, y0, y1, z, 0.16, 0.66, [], 0, 0.16);
};

/** the four sides of a block, each drawn with x from 0 and +z outwards: front, right, back, left */
function sides(p: Part, x0: number, x1: number, z0: number, z1: number, draw: (q: Part, l: number, side: number) => void) {
  const c: Pt2[] = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
  c.forEach((a, i) => p.on(a, c[(i + 1) % 4], (q, l) => draw(q, l, i)));
}
const block = (x0: number, x1: number, z0: number, z1: number): Pt2[] => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];

// ---------------------------------------------------------------- the two pavilions

/** Rustication of the pavilion. A narrow tooled margin survives all the
 * way round the broken face, including in the shade of the entablature. */
function rockFace(p: Part, x0: number, x1: number, y0: number, y1: number, z: number) {
  const height = (y1 - y0) / 12;
  let seed = x0 > 1 ? 271 : 19;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  p.flat('#aaa497', x0, x1, y0, y1, z);
  for (let j = 0; j < 12; j++) {
    const a = y0 + j * height + 0.014, b = a + height - 0.027;
    const m = ['hewn#d7d2c8', 'hewn#ded9cf', 'hewn#d2cfc6'][Math.floor(noise() * 3)];
    const d = z + 0.072 + 0.025 * noise();
    p.box(STONE, x0, x1, a, b, z, d);
    const row = (v: number) => range(10).map((u): V3 => {
      const rim = u === 0 || u === 9 || v === 0 || v === 6;
      return [
        x0 + 0.032 + (x1 - x0 - 0.064) * u / 9 + (noise() - 0.5) * 0.036,
        a + 0.034 + (b - a - 0.068) * v / 6 + (noise() - 0.5) * 0.041,
        rim ? d - 0.002 : d + 0.014 + noise() * 0.089,
      ];
    });
    let prev = row(0);
    for (let v = 1; v <= 6; v++) {
      const now = row(v);
      for (let i = 0; i < 9; i++) {
        const shade = 0.87 + noise() * 0.13;
        if (noise() < 0.5) p.quad(m, prev[i], prev[i + 1], now[i + 1], now[i], shade);
        else p.quad(m, prev[i + 1], now[i + 1], now[i], prev[i], shade);
      }
      prev = now;
    }
  }
}

/** Five concentric mouldings spring from the projecting impost blocks.
 * Pairs are radius beyond the opening and projection from the wall. */
function archivolt(p: Part, door: Win) {
  const r = door.w / 2, y = door.hi - r;
  const profile: Pt2[] = [[0, 0], [0, 0.05], [0.018, 0.078], [0.05, 0.078], [0.065, 0.05],
    [0.09, 0.052], [0.12, 0.09], [0.14, 0.092], [0.16, 0.076], [0.265, 0.083], [0.29, 0.115],
    [0.32, 0.115], [0.335, 0.1], [0.37, 0.105], [0.402, 0.146], [0.428, 0.146], [0.44, 0.127], [0.44, 0]];
  const at = (i: number, j: number): V3 => {
    const [w, d] = profile[j], angle = i * Math.PI / 56;
    return [door.x + (r + w) * Math.cos(angle), y + (r + w) * Math.sin(angle), d];
  };
  for (let i = 0; i < 56; i++) for (let j = 1; j < profile.length; j++) {
    const joint = i % 4 === 0 && i > 0 ? 0.081 : 0;
    if (joint) p.quad('#8f8a7e', at(i, j - 1), at(i, j), at(i + joint, j), at(i + joint, j - 1));
    p.quad(STONE, at(i + joint, j - 1), at(i + joint, j), at(i + 1, j), at(i + 1, j - 1));
  }
  for (const s of [-1, 1]) {
    const x = door.x + s * (r + 0.24);
    p.box(STONE, x - 0.24, x + 0.24, 0, y, 0, 0.105);
    p.run([[x - 0.29, 0], [x - 0.29, 0.13], [x + 0.29, 0.13], [x + 0.29, 0]],
      [[0, y - 0.47], [0.015, y - 0.31], [0.054, y - 0.29], [0.054, y - 0.19], [0.116, y - 0.11], [0.13, y - 0.02], [0.114, y]], STONE);
    for (const i of range(7)) p.box(ROUGH, x - 0.24 + i * 0.073, x - 0.206 + i * 0.073, y - 0.25, y - 0.18, 0.177, 0.212);
  }
}

const PAV_DOOR: Win = { x: 0, w: 3.6, lo: 0, hi: 7.3, arch: true };

/** Paired doors held against the reveals, with brass pulls on both faces.
 * The hinge centres are outside the clear route used by the walk map. */
function doors(p: Part, g: Glass, x: number, z: number, y: number, width: number, height: number) {
  for (const s of [-1, 1]) {
    const q = new Part(), pane = new Glass(), w = width / 2;
    q.box(IRON, 0, w, 0, 0.48, -0.04, 0.04, true);
    for (const u of [0.04, w - 0.04]) q.box(IRON, u - 0.04, u + 0.04, 0.48, height, -0.045, 0.045, true);
    for (const h of [0.5, 1.04, height - 0.05]) q.box(IRON, 0, w, h - 0.035, h + 0.035, -0.045, 0.045, true);
    pane.flat(0.06, w - 0.06, 0.5, height - 0.04, 0, 3, 2);
    for (const side of [-1, 1]) {
      const x = w - 0.12;
      for (const h of [0.92, 1.26]) q.limb('metal#aa8a50', [x, h, 0], [x, h, side * 0.11], 0.025, 0.02, 8);
      q.limb('metal#c1a06c', [x, 0.91, side * 0.11], [x, 1.27, side * 0.11], 0.022, 0.022, 8);
    }
    if (x === HALL) {
      const ivory = 'metal#' + INSIDE_IRON.toString(16).padStart(6, '0');
      for (let i = 0; i < q.tint.length; i++) if (q.tint[i] === IRON) q.tint[i] = ivory;
      // Oval pull plates on the two sides of the open leaf.
      for (const face of [-1, 1]) {
        const point = (j: number): V3 => [w - 0.12 + 0.058 * Math.cos(j * Math.PI / 12),
          1.09 + 0.123 * Math.sin(j * Math.PI / 12), 0.049 * face];
        for (let j = 0; j < 24; j++) q.tri('metal#bd9258', [w - 0.12, 1.09, 0.064 * face], point(j), point(j + face));
      }
    }
    const angle = -Math.PI / 2;
    p.add(q, x + s * w, y, z, angle);
    g.add(pane, x + s * w, y, z, angle);
  }
}

/** Ohmann's square hip roof. The sheet widths stay constant up the pitch,
 * terminating at the hip rolls. Burggarten 033, above the plaque. */
function copperTent(p: Part) {
  const pitch: Pt2[] = [[3.87, 13.04], [3.53, 13.31], [2.77, 14.1], [2, 14.98], [1.24, 15.91], [0.48, 16.91]];
  const colors = ['#9cc3b2', '#a6c5ad', '#91b6ab', '#adbfad', '#98bbb0'];
  const seam = 'metal#597b6e';
  for (const j of range(4)) {
    const f = new Part();
    for (let i = 1; i < pitch.length; i++) {
      const [r, y] = pitch[i - 1], [s, h] = pitch[i];
      const clip = (x: number, d: number) => Math.min(d, Math.max(-d, x));
      for (let k = -5; k <= 5; k++) {
        const a = (k - 0.5) * 0.79, b = a + 0.79;
        const lo = clip(a, r), hi = clip(b, r), left = clip(a, s), right = clip(b, s);
        if (lo >= hi) continue;
        const m = colors[(3 * (k + 5) + i + j) % colors.length];
        // Clip the hip sheet at the fold so the standing seam stays vertical.
        const crossing = a > s ? a : b < -s ? b : null;
        const foot: V3 = [lo, y, r], end: V3 = [hi, y, r];
        if (crossing !== null) {
          const v = Math.abs(crossing);
          f.tri(m, foot, end, [crossing, y + (h - y) * (r - v) / (r - s), v]);
        } else {
          f.quad(m, foot, end, [right, h, s], [left, h, s]);
          for (const x of [a, b]) if (Math.abs(x) < r && Math.abs(x) > s) {
            const v = Math.abs(x), u = Math.sign(x) * s;
            const mid: V3 = [x, y + (h - y) * (r - v) / (r - s), v];
            if (x > 0) f.tri(m, end, mid, [u, h, s]);
            else f.tri(m, foot, [u, h, s], mid);
          }
        }
        if (Math.abs(a) < r) {
          const v = Math.max(s, Math.abs(a));
          f.limb(seam, [a, y + 0.009, r], [a, y + (h - y) * (r - v) / (r - s) + 0.009, v], 0.021, 0.021, 5);
        }
      }
      f.limb(seam, [-r, y, r], [r, y, r], 0.015, 0.015, 5);
      f.limb(seam, [r, y, r], [s, h, s], 0.036, 0.036, 7);
      if (i > 1) for (const x of [-0.086, 0.033, 0.125]) {
        const w = 0.003 * i + 0.006 * Math.sin(i + x * 24);
        f.quad('#9e9d82', [x - w, y, r + 0.004], [x + w, y, r + 0.004],
          [x + w, h, s + 0.004], [x - w, h, s + 0.004], 0.83);
      }
    }
    p.add(f, 0, 0, 0, j * Math.PI / 2);
  }
  p.lathe(COPPER_DARK, [[0.7, 16.85], [0.62, 17.03], [0.68, 17.07], [0.49, 17.18],
    [0.67, 17.36], [0.795, 17.61], [0.736, 17.91], [0.52, 18.13], [0.18, 18.32], [0, 18.41]], 0, 0, 32);
  // Split leaves fold down over the edge and turn back to the base.
  for (const i of range(14)) {
    const a = i * Math.PI / 7, drop = 0.12 * Math.sin(i * 4.8);
    const frond = (r: number, h: number, off = 0): V3 =>
      [r * Math.cos(a + off), h, r * Math.sin(a + off)];
    const spine = [frond(0.06, 18.35), frond(0.48, 18.23), frond(0.79, 18.01),
      frond(0.89, 17.68), frond(0.81, 17.32 + drop), frond(0.58, 17.04)];
    for (let j = 1; j < spine.length; j++) {
      p.limb(seam, spine[j - 1], spine[j], 0.038, 0.033, 6);
      for (const sign of [-1, 1]) {
        const r = Math.hypot(spine[j][0], spine[j][2]);
        const tip = frond(r + 0.079, spine[j][1] - 0.069, 0.17 * sign);
        p.limb(COPPER_DARK, spine[j - 1], tip, 0.061, 0.018, 6);
      }
    }
  }
}

function pavilion(p: Part, g: Glass, butterflies: boolean) {
  const q = new Part();
  const h = new Glass();
  const zf = PAV;
  const half = butterflies ? 1.8 : 1.94;
  const transom = butterflies ? 3.55 : 3.86;
  sides(q, -PAV, PAV, -PAV, PAV, (f, l, side) => {
    const m = l / 2;
    if (butterflies && side === 1) {
      // The passage through the east wall leads to the tropical airlock.
      const gap = { x: m, w: 2.7, lo: 0.9, hi: 3.5 };
      f.wall(STONE, 0, l, 0, 8.6, [gap], 0, 0.28);
      for (const x of [0, l - 0.85]) rustic(f, x, x + 0.85, 0.95, 8.4, 0.02);
      return;
    }
    if (side === 0) {
      const door = { ...PAV_DOOR, x: m, w: half * 2, hi: 5.5 + half };
      archWall(f, STONE, 0, l, 0, 8.6, [door], 0, 0.7);
      if (butterflies) {
        archSurround(f, STONE, door, 0, 0.42, 0.14, 0);
        for (const s of [-1, 1]) f.box(STONE, m + s * 2.12 - 0.42, m + s * 2.12 + 0.42, 5.2, 5.55, 0, 0.26);
      } else archivolt(f, door);
      if (!butterflies) {
        f.stain(0.86, l - 0.86, 7.97, 8.46, 0.009, false);
        for (const u of [1.82, 2.65, 5.8, 6.9]) f.stain(u - 0.13, u + 0.13, 7.51, 8.41, 0.012, true);
      }
    } else if (side === 2) f.flat(PLASTER, 0, l, 0, 8.6, 0);
    else {
      f.flat(STONE, 0, l, 0, 8.6, 0);
      f.box(STONE, 2, l - 2, 0.9, 5.4, 0, 0.12);
      f.box(ROUGH, 2.35, l - 2.35, 1.4, 5.0, 0.12, 0.16);
      f.arc(STONE, m, 7, 0.55, 0.9, 0, 0.2, 0, 2 * Math.PI, 24);
      f.arc(BLACK, m, 7, 0, 0.55, 0, 0.04, 0, 2 * Math.PI, 24);
      festoon(f, ROUGH, m - 1.2, m + 1.2, 7.9, 0.35, 0.24, 0.24);
    }
    if (side !== 2) for (const x of [0, l - 0.85]) {
      if (!butterflies && side === 0) rockFace(f, x, x + 0.85, 0.95, 8.4, 0.02);
      else rustic(f, x, x + 0.85, 0.95, 8.4, 0.02);
    }
    f.box(STONE, side === 0 ? 0 : -0.1, side === 0 ? m - half : l + 0.1, 0, 0.95, 0, 0.16);
    if (side === 0) f.box(STONE, m + half, l, 0, 0.95, 0, 0.16);
  });

  // door of iron and glass
  const z = zf - 0.62;
  if (butterflies) {
    doors(q, h, 0, z, 0.14, 1.84, 3.36);
    for (const x of [-1.8, 0.92]) {
      h.flat(x, x + 0.88, 0.75, 3.55, z, 3, 2);
      q.box(IRON, x, x + 0.88, 0, 0.75, z - 0.05, z + 0.06, true);
    }
    h.flat(-half, half, 3.55, 5.5, z, 8, 2);
  } else h.flat(-half, half, 0.75, 5.5, z, 8, 4);
  for (const i of range(12)) {
    const [a, b] = [-half * Math.cos(i * Math.PI / 12), -half * Math.cos((i + 1) * Math.PI / 12)];
    const top = (x: number) => 5.5 + Math.sqrt(Math.max(0, half ** 2 - x * x));
    h.quad([a, 5.5, z], [b, 5.5, z], [b, top(b), z], [a, top(a), z], i / 2, 0, (i + 1) / 2, 2);
  }
  if (!butterflies) q.box(IRON, -half, half, 0, 0.75, z - 0.05, z + 0.06);
  if (!butterflies) for (const s of [-1, 1]) q.arc(IRON_DARK, s * 0.45, 0.4, 0.2, 0.26, z + 0.06, z + 0.09, 0, 2 * Math.PI, 24);
  for (const x of [0.04 - half, -0.92, 0, 0.92, half - 0.04]) q.box(IRON, x - 0.05, x + 0.05, butterflies && !x ? 3.55 : 0, x || butterflies ? 5.6 : transom, z, z + 0.12, true);
  for (const y of [transom, 4.7]) q.box(IRON, -half, half, y - 0.06, y + 0.06, z, z + 0.14);
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.45;
    q.box(IRON, x - 0.022, x + 0.022, 5.48, 5.5 + Math.sqrt((half - 0.05) ** 2 - x ** 2), z - 0.03, z + 0.05, true);
  }
  q.box(IRON, -1.54, 1.54, 6.27, 6.33, z - 0.03, z + 0.04, true);
  q.arc(IRON, 0, 5.5, half - 0.12, half, z, z + 0.12, 0, Math.PI, 24);
  for (const i of range(4)) festoon(q, IRON, half * (i / 2 - 1), half * (i / 2 - 0.5), 4.66, 0.22, z + 0.16, 0.07);
  if (butterflies) {
    q.flat('#26346f', -1.5, 1.5, 5.45, 6.5, z + 0.2);
    q.arc('#26346f', 0, 5.9, 0, 1.35, z + 0.14, z + 0.2, 0.3, Math.PI - 0.3, 24);
    for (const s of [-1, 1]) {
      const wing = (o: Pt2[]) => q.prism('#e8842c', s > 0 ? o : o.map(([a, b]): Pt2 => [-a, b]).reverse(), z + 0.2, z + 0.25);
      wing([[0.05, 6.1], [0.5, 6.15], [1.15, 6.5], [1.1, 6.85], [0.7, 6.8], [0.05, 6.3]]);
      wing([[0.05, 6.1], [0.35, 5.65], [0.75, 5.6], [0.95, 5.9], [0.5, 6.15]]);
    }
    q.box(BLACK, -0.06, 0.06, 5.75, 6.5, z + 0.25, z + 0.3);
    q.box('#f4f3ee', -1.8, 1.8, 4.3, 5.4, z + 0.12, z + 0.26);
    letter(q, '#26346f', 'SCHMETTERLING', 0, 4.95, 0.28, z + 0.27, 3.2);
    for (const x of [-1.8, 0.69]) q.box('#202957', x, x + 1.11, 4.41, 4.79, z + 0.26, z + 0.275);
    letter(q, '#26346f', 'HAUS', 0, 4.45, 0.28, z + 0.27);
  }

  // Inside faces of the entrance vestibule, visible through the glazed doors.
  if (butterflies) {
    q.on([-PAV, zf], [-PAV, -PAV], (f, l) => f.flat(PLASTER, 0, l, 0, 8.6, 0.01));
    q.on([PAV, -PAV], [PAV, zf], (f, l) => f.wall(PLASTER, 0, l, 0, 8.6, [{ x: PAV, w: 2.7, lo: 0.9, hi: 3.5 }], 0.28, 0));
    q.on([PAV, zf], [-PAV, zf], (f, l) => archWall(f, PLASTER, 0, l, 0, 8.6, [{ ...PAV_DOOR, x: PAV }], 0.7, 0));
  } else {
    for (const side of [-1, 1]) {
      q.on([side * PAV, -side * PAV], [side * PAV, side * PAV], (f, l) => f.flat(PLASTER, 0, l, 0, 8.6, 0.01));
    }
    q.box('#686453', -PAV, PAV, 0, 0.14, -PAV, zf, true);
    for (const s of [-1, 1]) palm(q, s * 1.6, 0.14, -1, 4.1 + s * 0.4, s * 3);
  }
  q.quad(PLASTER, [-PAV, 8.6, -PAV], [PAV, 8.6, -PAV], [PAV, 8.6, zf], [-PAV, 8.6, zf]);
  q.flat('#847f71', -PAV, PAV, 0, 8.6, -PAV + 0.12);
  // columns, entablature, keystone
  const ring = block(-PAV, PAV, -PAV, PAV);
  const mould: Pt2[] = [[0.05, 8.4], [0.12, 8.6], [0.12, 8.85], [0.5, 9.05], [0.62, 9.2], [0.66, 9.4]];
  q.run(ring, mould, STONE, true);
  q.volume(block(-PAV - 0.6, PAV + 0.6, -PAV - 0.6, PAV + 0.6), 9.3, 9.42, ROUGH, STONE);
  q.dentils(STONE, -PAV, PAV, 8.86, 9.04, zf + 0.1, zf + 0.42, 0.55);
  for (const s of [-1, 1]) {
    const x = s * (butterflies ? 2.95 : 3.04);
    q.box(STONE, x - 0.62, x + 0.62, 0, 0.98, zf, zf + 1.15);
    ionic(q, x, zf + 0.55, 0.98, butterflies ? 8 : 7.85, 0.42);
    if (!butterflies) {
      q.curve(() => carve(q, ROUGH, swag(x - 0.32, x + 0.32, 7.67, zf + 1.02, 0.105, 0.047, 0.19)));
      q.stain(x - 0.49, x + 0.49, 7.89, 8.44, zf + 0.953, false);
    }
    q.box(STONE, x - 0.5, x + 0.5, butterflies ? 8 : 7.85, 8.6, zf, zf + 0.95);
    q.run([[x - 0.6, zf], [x - 0.6, zf + 0.95], [x + 0.6, zf + 0.95], [x + 0.6, zf]], mould, STONE);
    q.box(ROUGH, x - 1.1, x + 1.1, 9.38, 9.44, zf, zf + 1.6);
    q.box(STONE, s > 0 ? 2.45 : -4.1, s > 0 ? 4.1 : -2.45, 9.4, 11.8, zf - 1.7, zf + 0.25, true);
    q.box(STONE, s > 0 ? 2.35 : -4.2, s > 0 ? 4.2 : -2.35, 11.65, 11.95, zf - 1.8, zf + 0.4, true);
    q.box(STONE, s * 1.62 - 0.14, s * 1.62 + 0.14, 9.9, 11.2, zf + 0.05, zf + 0.2);
  }
  q.box(STONE, -2.45, 2.45, 9.4, 11.35, zf - 0.6, zf + 0.05);
  if (!butterflies) q.detail(0.08, () => {
    for (let i = -10; i <= 10; i++) {
      const x = i * 0.392;
      q.box(ROUGH, x - 0.077, x + 0.077, 8.73, 8.99, zf + 0.12, zf + 0.44, true);
      q.limb(STONE, [x - 0.088, 8.828, zf + 0.433], [x + 0.088, 8.828, zf + 0.433], 0.066, 0.066, 8);
    }
    for (const s of [-1, 1]) {
      for (const i of range(8)) {
        const u = i / 7;
        const x = s * (1.42 + 0.62 * u), y = 10.95 - 1.29 * u, z = zf + 0.64 + 0.12 * Math.sin(u * Math.PI);
        q.ball(ROUGH, [x, y, z], 0.104 + 0.021 * Math.sin(i * 33), 8);
        carve(q, STONE, [leaf([[x, y, z], [x + s * 0.104, y - 0.012, z + 0.078],
          [x + s * 0.163, y - 0.126, z + 0.036]], 0.069)]);
      }
    }
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.16, h = 9.63 - 0.08 * x * x;
      for (const t of [-1, 1]) carve(q, STONE, [leaf([[x, h, zf + 0.072], [x + t * 0.071, h + 0.069, zf + 0.159],
        [x + t * 0.085, h + 0.136, zf + 0.115]], 0.045)]);
    }
  });
  // The bowed copper panel hangs between the garland figures (032).
  const plaque = butterflies ? 1.35 : 1.1;
  const edge = (x: number) => 0.16 * (1 - (x / plaque) ** 2);
  for (const i of range(12)) {
    const a = plaque * (i / 6 - 1), b = a + plaque / 6;
    const point = (x: number, y: number, d: number): V3 => [x, y + edge(x) - (butterflies ? 0 : 0.12), zf + d + edge(x) * 0.55];
    q.quad('#8c9c84', point(a, 9.83, 0.11), point(b, 9.83, 0.11), point(b, 10.98, 0.11), point(a, 10.98, 0.11));
    for (const y of [9.83, 10.98]) q.limb(ROUGH, point(a, y, 0.13), point(b, y, 0.13), 0.053, 0.053, 5);
  }
  for (const s of [-1, 1]) {
    const x = s * (plaque + 0.12);
    q.lathe(ROUGH, [[0.1, 9.78], [0.14, 10.03], [0.07, 10.31], [0.14, 10.42], [0.09, 10.82], [0.13, 11.04]], x, zf + 0.16, 10);
  }
  // The eastern keystone is a plumed helmet, seen from below in 032 and 033.
  if (butterflies) {
    lionHead(q, 0, 7.85, zf + 0.35, 0.42);
    carve(q, ROUGH, [-1, 1].flatMap((s) => range(4).map((i) => leaf([[s * 0.3, 7.7, zf + 0.12], [s * (0.8 - i * 0.05), 7.68 + i * 0.14, zf + 0.2], [s * (1.3 - i * 0.12), 7.5 + i * 0.27, zf + 0.1]], 0.12))));
  } else {
    q.prism(ROUGH, [[-0.24, 7.35], [0.24, 7.35], [0.46, 8.42], [-0.46, 8.42]], 0.02, 0.21);
  }

  // clerestory of copper and glass, tent roof, crown of laurel
  const [a, y0, y1] = [butterflies ? 3.35 : 3.57, 9.4, 12.75];
  sides(q, -a, a, -a, a, (f, l) => {
    const w = (l - 1.1) / 3;
    const wins = range(3).map((i): Win => ({ x: 0.55 + w * (i + 0.5), w: w - 0.36, lo: 11.0, hi: 12.5 }));
    f.wall(COPPER_DARK, 0, l, y0, y1, wins, 0, 0.14);
    for (const o of wins) f.pane(o, -0.12, IRON, 3, 1, 0.06, '#46565c');
    for (const i of range(4)) f.box(COPPER_DARK, 0.4 + i * w, 0.7 + i * w, 10.8, 12.7, 0, 0.12);
  });
  q.run(block(-a, a, -a, a), [[0, 12.6], [3.8 - a, 12.75], [3.85 - a, 12.95], [3.9 - a, 13.05]], COPPER_DARK, true);
  if (!butterflies) copperTent(q);
  else {
    const tent: Pt2[] = [[3.85, 13.05], [a - 0.1, 13.35], [2.1, 14.95], [0.9, 16.35], [0.42, 17.0]];
    for (let i = 0; i + 1 < tent.length; i++) {
      const [[r0, h0], [r1, h1]] = [tent[i], tent[i + 1]];
      for (const k of range(4)) q.on([0, 0], [Math.cos((k * Math.PI) / 2), Math.sin((k * Math.PI) / 2)], (f) => f.quad(COPPER, [-r0, h0, r0], [r0, h0, r0], [r1, h1, r1], [-r1, h1, r1]));
    }
    q.lathe('#6da58f', [[0.62, 16.85], [0.5, 17.1], [0.3, 17.25], [0.34, 17.6], [0.5, 18.0], [0.42, 18.3], [0, 18.45]], 0, 0, 20);
    carve(q, '#5d947f', range(8).map((i) => {
      const [c, s] = [Math.cos(i * 0.7854), Math.sin(i * 0.7854)];
      return leaf([[c * 0.3, 18.2, s * 0.3], [c * 0.72, 18.22, s * 0.72], [c * 0.94, 17.9, s * 0.94], [c * 0.8, 17.3, s * 0.8]], 0.22);
    }));
  }
  const x = butterflies ? NORTH : SOUTH;
  p.add(q, x, 0, PAV_Z);
  g.add(h, x, 0, PAV_Z, 0);
}

// ---------------------------------------------------------------- the low glass wings

const RIDGE = WING[WING.length - 1];
/** The panes in the bottom register pivot about their upper edge. At the
 * ventilator the brass stay bridges the gap between frame and sash. */
function ventBay(p: Part, g: Glass, x0: number, x1: number) {
  const width = (x1 - x0) / 6;
  for (let j = 0; j < 6; j++) {
    const a = x0 + width * j, b = a + width;
    const bottom = j === 2 || j === 3 ? 2.96 : 2.6;
    g.quad([a, 0.95, bottom], [b, 0.95, bottom], [b, 2.3, 2.6], [a, 2.3, 2.6], 0, 0, 1, 2);
    for (const x of [a, b]) {
      p.limb(IRON, [x, 0.98, bottom], [x, 2.3, 2.6], 0.033, 0.033, 4);
      if (bottom > 2.6) p.limb('metal#927653', [x, 1.06, 2.61], [x, 1.11, bottom - 0.04], 0.012, 0.014, 5);
    }
    p.box(IRON, a, b, 0.95, 1.02, bottom - 0.04, bottom + 0.04, true);
    // Whitewash is confined to the ventilating band above the clear lights.
    for (const u of [a, a + width / 2]) g.flat(u, u + width / 2, 2.3, 3.2, 2.6, 1, 1);
    for (const u of [a, a + width / 2]) p.box(IRON, u - 0.023, u + 0.023, 2.3, 3.2, 2.58, 2.66, true);
  }
}

/** Ribs of the end bay and the recessed bed below the return window. */
function returnBay(p: Part, x0: number, x1: number) {
  const green = '#607d5f';
  p.run([[x0, 2.67], [x1, 2.67]], [[0, 2.26], [0.14, 2.25], [0.16, 2.29], [0.16, 2.31], [0, 2.36]], green);
  for (let i = 1; i < 3; i++) {
    const x = x0 + i * (x1 - x0) / 3;
    p.arc(IRON_DARK, x, 3.15, 0.042, 0.079, 2.73, 2.766, 0, Math.PI * 2, 16);
    for (let j = 0; j < 8; j++) {
      const a = j * Math.PI / 4;
      p.limb(green, [x + 0.022 * Math.cos(a), 3.15 + 0.022 * Math.sin(a), 2.783],
        [x + 0.067 * Math.cos(a), 3.15 + 0.067 * Math.sin(a), 2.776], 0.016, 0.022, 5);
    }
    p.ball(green, [x, 3.15, 2.788], 0.029, 7);
  }
  for (const x of [32.15, 32.7]) {
    p.box(green, x - 0.107, x + 0.107, 2.37, 3.09, 2.84, 2.878);
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.04;
      p.limb(green, [u, 2.4, 2.881], [u, 3.01, 2.881], 0.013, 0.018, 5);
    }
    for (const h of [3.055, 3.19]) {
      p.limb(green, [x - 0.13, h, 2.895], [x + 0.13, h, 2.895], 0.068, 0.068, 12);
      p.limb(IRON_DARK, [x - 0.14, h, 2.895], [x + 0.14, h, 2.895], 0.04, 0.04, 10);
    }
  }
}

/** The plaster lining of the Schmetterlinghaus returns into the two end
 * walls. The bridge in tour view 6r passes within 12 cm of the long wall.
 * Sections are [z, y], from the cornice to the foot of the roof lantern. */
function butterflyCove(p: Part, g: Glass, a: number, b: number, ribs: number[]) {
  const base = BACK + 0.35;
  const profile: Pt2[] = [[base, 7.08], [-9.39, 7.46], [-9.21, 7.98], [-8.88, 8.5],
    [-8.4, 9.05], [-7.75, 9.59], [-6.96, 10.07], [-5.97, 10.52], [RIDGE[0], RIDGE[1] - 0.15]];
  // The mitred ends are shaded by the transverse wall. Build a narrow
  // strip on each side of every rib to keep the plaster shadows local.
  const stations = [a, ...ribs, b];
  for (let i = 1; i < stations.length; i++) {
    const l = stations[i - 1], r = stations[i], inset = i === 1 || i === stations.length - 1 ? 0.24 : 0.14;
    const stops = [l, l + inset, r - inset, r];
    for (let k = 1; k < profile.length; k++) {
      const [z, y] = profile[k - 1], [v, h] = profile[k];
      for (let j = 1; j <= 3; j++) {
        const x = stops[j - 1], u = stops[j], dust = (j === 2 ? 1 : 0.82) * (k === 1 || k === 8 ? 0.83 : 1);
        p.quad(PLASTER, [x, y, z], [u, y, z], [u, h, v], [x, h, v], dust);
      }
    }
  }
  p.run([[a, base], [b, base]], [[0, 6.861], [0.036, 6.88], [0.047, 6.913], [0.069, 6.929],
    [0.073, 6.96], [0.06, 6.972], [0.066, 6.99], [0.103, 7.016], [0.108, 7.062], [0.082, 7.09], [0.04, 7.13]], '#e4dfd3');
  p.flat('#8d887f', a, b, 6.848, 6.868, base + 0.004);
  p.box(PLASTER, a, b, 7.015, 7.105, base, base + 0.091, true);
  p.box(PLASTER, a, b, 6.957, 7.019, base, base + 0.047, true);
  const trim = '#ece7dd';
  for (const x of ribs) {
    strap(p, trim, x - 0.085, x + 0.085, profile, 0.048);
    p.box(trim, x - 0.138, x + 0.138, 6.87, 6.97, base, base + 0.085, true);
    // 6r: the rib bears on a small mascaron below the cornice.
    p.box('#c3b6a4',x-.118,x+.118,6.51,6.85,base,base+.023,true);
    p.box(trim,x-.112,x+.112,6.53,6.85,base+.021,base+.033,true);
    p.ball(trim,[x,6.689,base+.066],[.075,.106,.058],10);
    p.limb(trim,[x,6.7,base+.115],[x,6.666,base+.14],.008,.016,6);
    p.limb('#b2a693',[x-.021,6.643,base+.119],[x+.021,6.643,base+.119],.004,.005,5);
    for (const side of [-1,1]) {
      p.ball('#ad9f8e',[x+side*.031,6.7,base+.115],[.022,.008,.006],6);
      for(let k=0;k<6;k++) {
        const a = k*.41;
        p.ball('#d9cdbc',[x+side*.081*Math.sin(a),6.697+.108*Math.cos(a),base+.078],[.027,.034,.036],6);
      }
      p.limb(trim,[x+side*.122,6.87,base+.072],[x+side*.033,6.797,base+.036],.056,.025,8);
    }
  }
  p.detail(0.075, () => {
    for (let i = 1; i < stations.length; i++) {
      const l = stations[i - 1], r = stations[i];
      // Recessed coffers. The moulding steps out from the soffit to
      // a pale arris, with a dark, narrow return at the inner edge.
      const frame = (x:number,u:number,y:number,h:number,z:number,v:number) => {
        const len=Math.hypot(h-y,v-z);
        const corner = (a:number,k:number,d:number):V3 => [
          k===0||k===3?x+a:u-a,
          y+(h-y)*(k<2?a/len:1-a/len)-(v-z)*d/len,
          z+(v-z)*(k<2?a/len:1-a/len)+(h-y)*d/len,
        ];
        for(let k=0;k<4;k++){
          const next=(k+1)%4;
          p.quad(trim,corner(.003,k,.004),corner(.003,next,.004),corner(.029,next,.047),corner(.029,k,.047), k===2?.67:.93);
          p.quad(trim,corner(.029,k,.047),corner(.029,next,.047),corner(.053,next,.006),corner(.053,k,.006), k===0?.58:.74);
        }
      };
      const n = Math.max(1, Math.round((r - l) / 0.72));
      for (let j=0;j<3;j++) {
        const x=l+.12+j*(r-l-.24)/3,u=x+(r-l-.24)/3;
        for(let k=3;k<profile.length;k++) {
          const [z,y]=profile[k-1],[v,h]=profile[k];
          frame(x,u,y,h,z,v);
        }
      }
      for (let j = 0; j < n; j++) {
        const x = l + (j + 0.5) * (r - l) / n;
        const half=(r-l)/n*.47;
        frame(x-half,x+half,7.465,7.974,-9.387,-9.212);
        const rim = (k: number, rad: number, depth: number): V3 => {
          const angle = k * Math.PI / 8, dy = 1.16*rad * Math.sin(angle);
          return [x + rad * Math.cos(angle), 7.727 + dy, -9.296 + 0.346 * dy + depth];
        };
        for (let k = 0; k < 16; k++) {
          p.quad(trim,rim(k,.17,.005),rim(k+1,.17,.005),rim(k+1,.145,.038),rim(k,.145,.038),.61);
          p.tri(trim,rim(k,.145,.038),rim(k+1,.145,.038),rim(0,0,.063),.84+.13*Math.sin(k*Math.PI/8));
        }
      }
      for (const h of [2, 4, 7]) {
        const [z, y] = profile[h];
        p.limb(trim, [l + 0.12, y, z], [r - 0.12, y, z], 0.025, 0.025, 5);
      }
      for (const x of [l + 0.14, (l + r) / 2, r - 0.14]) strap(p, trim, x - 0.019, x + 0.019, profile.slice(2, 8), 0.025);
    }
  });
  // Tour 6b and 7l. The dark, narrow arched lights look into the masonry
  // returns, above the path. Each has two vertical bars and a fanlight.
  for (const side of [-1, 1]) {
    const x = side < 0 ? a + 0.056 : b - 0.056;
    const q = new Part(), pane = new Glass();
    const r = 0.88, y = 6.94, sill = 4.71;
    // Close the triangular spandrel all the way to the curved plaster
    // lining, rather than stopping at the level of the window head.
    for (let k = 1; k < profile.length; k++) {
      const [z, y] = profile[k - 1], [v, h] = profile[k];
      const l = (z + 7.86) * side, r = (v + 7.86) * side;
      const y0 = k <= 5 ? sill - 0.13 : 8.35;
      const ring: V3[] = [[l, y0, 0], [r, y0, 0], [r, h, 0], [l, y, 0]];
      if (side < 0) ring.reverse();
      q.quad(PLASTER, ring[0], ring[1], ring[2], ring[3], 0.81);
    }
    q.flat('#3e3b36', -r, r, sill, y, 0.015);
    q.arc('#3e3b36', 0, y, 0, r, 0.012, 0.015, 0, Math.PI, 18);
    q.arc(trim, 0, y, r, r + 0.105, 0, 0.12, 0, Math.PI, 18);
    pane.flat(-r, r, sill, y, 0.038, 3, 1);
    for (const t of [-1, 1]) {
      const u = t * r;
      q.box(trim, u - 0.05, u + 0.05, sill, y, 0, 0.12, true);
      q.box(trim, u / 3 - 0.026, u / 3 + 0.026, sill, y + 0.83, 0.036, 0.09, true);
    }
    q.box(trim, -r, r, y - 0.035, y + 0.035, 0.032, 0.11, true);
    q.box(trim, -1.04, 1.04, sill - 0.11, sill, 0, 0.18, true);
    p.add(q, x, 0, -7.86, -side * Math.PI / 2);
    g.add(pane, x, 0, -7.86, -side * Math.PI / 2);
  }
}

/** One pane grid on both faces of the roof. The UV unit is the spacing of
 * the laps. Negative v distinguishes the vaulted lights from flat windows.
 * A single curved sheet carries the small changes of normal at the edges. */
function lappedLights(p: Part, g: Glass, a: number, b: number, section: Pt2[], cols: number) {
  const grid = 2 * cols;
  let row = 16;
  const offset = Math.round(a * 4);
  for (let i = 0; i + 1 < section.length; i++) {
    const [z, y] = section[i], [v, h] = section[i + 1];
    const d = Math.hypot(v - z, h - y);
    const next = row + d / 0.3;
    g.quad([a, y, z], [b, y, z], [b, h, v], [a, h, v], offset, -row, offset + grid, -next);
    // The glazing rests on top of the bars. Centre the steel below
    // the glass so the reflective face cannot cut through the section.
    const inset = b < -32.8 ? 0.041 : 0;
    const dy = inset * (v - z) / d, dz = inset * (y - h) / d;
    if (inset) p.limb(IRON_DARK, [a, y + dy, z + dz], [b, y + dy, z + dz], 0.029, 0.029, 5);
    row = next;
    for (let j = 1; j < cols; j++) {
      const x = a + (b - a) * j / cols;
      const radius = b < -32.8 ? .035 : .022;
      p.limb(IRON, [x, y + dy, z + dz], [x, h + dy, v + dz], radius, radius, 4);
    }
  }
  // Continuous rolled purlins on the inside of the vault. A web with
  // flanges at both edges leaves the lower arris in shadow.
  for (const t of [0.24, 0.52, 0.79]) {
    const i = Math.round(t * (section.length - 1));
    const [z, y] = section[i], [v, h] = section[i + 1], d = Math.hypot(v - z, h - y);
    const at = (x: number, out: number, along: number): V3 =>
      [x, y + (out * (v - z) + along * (h - y)) / d, z + (out * (y - h) + along * (v - z)) / d];
    const course = (w: number, lo: number, hi: number) => {
      const corners: Pt2[] = [[lo, -w], [lo, w], [hi, w], [hi, -w]];
      for (let j = 0; j < 4; j++) {
        const c = corners[j], f = corners[(j + 1) % 4];
        p.quad(IRON, at(a, ...c), at(b, ...c), at(b, ...f), at(a, ...f), j === 2 ? 0.52 : 0.83);
      }
    };
    course(0.067, 0.015, 0.04);
    course(0.018, 0.04, 0.16);
    course(0.059, 0.16, 0.188);
  }
}

/** x0 is the end at the pavilion's side of the double rib, the bays run towards the hall */
function wing(p: Part, g: Glass, lamp: Part, dir: 1 | -1) {
  // built for the wing beside the Schmetterlinghaus, mirrored on the hall for the other
  const X = (u: number) => (dir > 0 ? u : 2 * HALL - u);
  const span = (a: number, b: number): [number, number] => (dir > 0 ? [X(a), X(b)] : [X(b), X(a)]);
  const ribs = range(8).map((i) => -66.05 + i * 4.33);
  const bays: Pt2[] = ribs.map((u, i): Pt2 => [u, ribs[i + 1] ?? HALL - HALL_END]);
  for (const [a, b] of bays) {
    const [x0, x1] = span(a, b);
    const w = b - a;
    const porch = Math.abs((a + b) / 2 + 50.9) < 1;
    if (x0 > 27) {
      returnBay(p, x0, x1);
      ventBay(p, g, x0, x1);
    } else if (!porch) {
      g.sheet(x0, x1, WING.slice(0, 2), Math.round(w / 0.7), 0.7);
      g.sheet(x0, x1, WING.slice(1, 3), Math.round(w / 0.36), 0.9);
    }
    lappedLights(p, g, x0, x1, WING.slice(2), Math.round(w / 0.48));
    for (const y of porch ? [3.2] : [1.02, 2.3, 3.2]) p.box(IRON, x0, x1, y - 0.07, y + 0.07, 2.6, 2.74);
    if (!porch) for (const i of range(3)) festoon(p, IRON, x0 + (w * i) / 3, x0 + (w * (i + 1)) / 3, 3.1, 0.24, 2.72, 0.09);
  }
  g.sheet(...span(-66.6, -66.05), WING, 1, 0.62);
  // Rolled flanges and a narrow web, also seen from below (031, 035).
  for (const u of [-66.6, ...ribs]) {
    const x = X(u);
    strap(p, IRON_DARK, x - 0.04, x + 0.04, WING, 0.37, -0.15);
    strap(p, IRON, x - 0.13, x + 0.13, WING, 0.045, 0.215);
    strap(p, IRON, x - 0.105, x + 0.105, WING, 0.038, -0.18);
    if (dir > 0) {
      strap(p, IRON, x - 0.057, x + 0.057, WING.slice(2), 0.14, -0.31);
      strap(p, IRON, x - 0.14, x + 0.14, WING.slice(2), 0.047, -0.355);
    }
    if (x > 32) continue; // domed instanced fasteners in exterior/fasteners.ts
    for (let k = 1; k < WING.length; k++) {
      const [z, y] = WING[k], [v, h] = WING[k - 1], l = Math.hypot(z - v, y - h);
      for (const side of [-1, 1]) {
        const pin = (d: number): V3 => [x + side * 0.084, (y + h) / 2 - (z - v) * d / l, (z + v) / 2 + (y - h) * d / l];
        p.limb(IRON_DARK, pin(0.258), pin(0.283), 0.024, 0.016, 5);
      }
    }
  }

  // Recessed bay beside each pavilion (Burggarten photographs 014 and 035).
  // Cut the last sheet at the transom and carry its exact polyline back to the jamb.
  const pavilionEdge = dir > 0 ? NORTH + PAV : 2 * HALL - (SOUTH - PAV);
  const [e0, e1] = span(pavilionEdge, -66.6);
  const jamb = X(-66.6);
  const head = 7.1;
  const k = WING.findIndex(([, y]) => y > head);
  const [za, ya] = WING[k - 1], [zb, yb] = WING[k];
  const face = za + (zb - za) * (head - ya) / (yb - ya);
  const joint: Pt2 = [face, head];
  g.flat(e0, e1, 0.96, head, face, 0, 0);
  g.sheet(e0, e1, [joint, ...WING.slice(k)], 5, 0.62);
  p.box(IRON, e0, e1, 6.7, head + 0.03, face - 0.09, face + 0.15, true);
  if (dir < 0) {
    p.box(STONE, e0, e1, 1, 1.15, -0.5, face + 0.2, true);
    const x = e0 + 1.56, z = face + 0.16;
    p.flat('#292b25', x - 0.55, x + 0.55, 0.4, 0.94, z);
    for (const j of range(8)) p.box(IRON_DARK, x - 0.55, x + 0.55, 0.4 + 0.07 * j, 0.421 + 0.07 * j, z, z + 0.045);
    for (const u of [-0.61, 0.61]) p.box(STONE, x + u - 0.06, x + u + 0.06, 0.37, 0.99, z - 0.04, z + 0.058);
    for (const h of [0.35, 0.96]) p.box(STONE, x - 0.68, x + 0.68, h, h + 0.07, z - 0.04, z + 0.06);
    for (const u of range(5)) {
      const v = e0 + (e1 - e0) * (u + 0.5) / 5;
      p.box(IRON, v - 0.022, v + 0.022, 2.3, 3.32, face - 0.03, face + 0.03, true);
    }
    for (const [a, b] of [[e0, e1], [e1, e0]]) p.limb('metal#999c8b', [a, 1.13, face - 0.23], [b, 3.27, face - 0.23], 0.024, 0.024, 4);
    p.box(IRON, e0, e1, 5.55, 5.8, face - 0.06, face + 0.09, true);
  }
  for (const y of dir < 0 ? [1.18, 2.3, 3.32, 4.25] : [1, 2.3, 3.2, 5.05]) p.box(IRON, e0, e1, y - 0.05, y + 0.05, face - 0.05, face + 0.09, true);
  for (const i of range(6)) {
    const x = e0 + (e1 - e0) * i / 5;
    p.box(IRON, x - 0.034, x + 0.034, 0.95, 6.73, face - 0.05, face + 0.06, true);
  }
  p.box(STONE, e0, e1, 0, 1, -0.5, face + 0.15, true);
  p.box(IRON_DARK, jamb - 0.09, jamb + 0.09, 0.94, head, face - 0.06, face + 0.08, true);
  const edge = [...WING.slice(0, k), joint];
  for (let j = 1; j < edge.length; j++) {
    const [z, y] = edge[j - 1], [zz, yy] = edge[j];
    const side = (v: number, h: number): V3 => [jamb, h, v];
    const row = (h: number, v: number): [V3, V3] => dir > 0 ? [side(face, h), side(v, h)] : [side(v, h), side(face, h)];
    const [a, b] = row(y, z), [c, d] = row(yy, zz);
    g.quad(a, b, d, c, 0, y, 3, yy);
    if (j <= 3) p.box(IRON, jamb - 0.06, jamb + 0.06, y - 0.05, y + 0.05, face, z, true);
  }
  p.box(STONE, jamb - 0.14, jamb + 0.14, 0, 0.98, face, 2.65, true);

  // the porch in the middle bay
  const [d0, d1] = span(-52.6, -49.2);
  p.box(IRON_DARK, d0 - 0.15, d1 + 0.15, 3.35, 3.6, 2.6, 4.15, true);
  g.flat(d0, d1, 0.7, 3.35, 3.9, 6, 3);
  p.box(IRON, d0, d1, 0, 0.7, 3.8, 3.94);
  for (const i of range(4)) p.box(IRON, d0 + ((d1 - d0) * i) / 3 - 0.06, d0 + ((d1 - d0) * i) / 3 + 0.06, 0, 3.4, 3.86, 4);
  for (const [x, s] of [[d0, -1], [d1, 1]]) p.on(s > 0 ? [x, 3.9] : [x, 2.6], s > 0 ? [x, 2.6] : [x, 3.9], (q, l) => q.railing(IRON, 0, l, 0, 3.35, 0, 0.42, 0.06));
  for (const [a, b] of [span(ribs[3], -52.6), span(-49.2, ribs[4])]) {
    g.flat(a, b, 0.95, 3.2, 2.6, 1, 3);
    p.box(STONE, a, b, 0, 0.95, 2.4, 2.7);
  }
  const hood: Pt2[] = [[4.1, 3.6], [3.7, 4.6], [2.9, 5.6], [1.6, 6.45]];
  g.sheet(d0, d1, hood, 6, 0.6);
  for (const x of [d0, d1]) strap(p, IRON, x - 0.06, x + 0.06, hood, 0.1);
  // its two sides, up to the curve of the wing
  const cheek: [Pt2, number][] = [[[3.9, 0.1], 2.6], [[3.9, 3.5], 2.5], ...hood.map(([z, y]): [Pt2, number] => [[z, y], Math.sqrt(9.15 ** 2 - (y - 2) ** 2) - 6.55])];
  for (let i = 0; i + 1 < cheek.length; i++) {
    const [[[z0, y0], b0], [[z1, y1], b1]] = [cheek[i], cheek[i + 1]];
    const k = (y1 - y0) / 0.9;
    g.quad([d0, y0, b0], [d0, y0, z0], [d0, y1, z1], [d0, y1, b1], 0, 0, 3, k);
    g.quad([d1, y0, z0], [d1, y0, b0], [d1, y1, b1], [d1, y1, z1], 0, 0, 3, k);
  }

  // stone plinth, a scrolled pier before every rib, the big vase at the pavilion
  const [w0, w1] = span(pavilionEdge, HALL - HALL_END);
  // The darker compact stone underneath the clear lights also forms
  // the draughts around the cellar vents and the bed for the coping.
  const baseStone = 'limestone#c5bfb1', coping = 'limestone#d7d1c5';
  for (const [a, b] of [span(-66.9, -52.6), span(-49.2, HALL - HALL_END)]) {
    p.box(baseStone, a, b, 0, 0.85, 2.4, 3.35);
    p.box(coping, a, b, 0.85, 0.97, 2.4, 3.45);
    for (let x = a + 1.8; x < b - 0.65; x += 4.33) {
      p.flat(BLACK, x - 0.38, x + 0.38, 0.38, 0.77, 3.36);
      for (const j of range(6)) p.box(IRON_DARK, x - 0.38, x + 0.38, 0.39 + 0.065 * j, 0.415 + 0.065 * j, 3.36, 3.4);
    }
    p.box(baseStone, a, b, 0, 0.32, 3.35, 3.75);
  }
  for (const u of ribs.slice(1)) {
    const x = X(u);
    p.box(baseStone, x - 0.42, x + 0.42, 0, 1.15, 3.3, 4.0);
    p.box(coping, x - 0.52, x + 0.52, 1.15, 1.35, 3.2, 4.1);
    for (const s of [-1, 1]) {
      const o: Pt2[] = [[x + s * 0.42, 0], [x + s * 1.3, 0], [x + s * 1.2, 0.3], [x + s * 0.8, 0.5], [x + s * 0.55, 0.8], [x + s * 0.42, 1.15]];
      p.prism(baseStone, s > 0 ? o : o.reverse(), 3.4, 3.85);
    }
  }
  const vx = X(-66.2);
  if (dir < 0) eastUrn(p, vx);
  else oldUrn(p, vx);

  // ridge: ventilators, walkway and railing; metal roof behind
  const [r0, r1] = span(pavilionEdge, HALL - HALL_END - 0.1);
  const [zr, yr] = RIDGE;
  p.box(IRON_DARK, r0, r1, yr - 0.1, yr + 0.45, zr - 1.5, zr, true);
  p.box(IRON, r0, r1, yr + 0.45, yr + 0.55, zr - 1.6, zr + 0.12, true);
  const lights = Math.round((r1 - r0) / 0.86);
  for (const i of range(lights)) p.flat('glass#4a5a5c', r0 + ((r1 - r0) * (i + 0.08)) / lights, r0 + ((r1 - r0) * (i + 0.92)) / lights, yr + 0.02, yr + 0.36, zr + 0.03);
  for (const z of [zr - 1.5, zr + 0.05]) p.railing(IRON, r0, r1, yr + 0.55, 0.95, z, 1.08, 0.05);
  for (const u of ribs) for (const s of [-1, 1]) p.arc(IRON, X(u) + s * 0.22, yr + 0.85, 0.12, 0.24, zr + 0.05, zr + 0.13, 0, 2 * Math.PI, 24);
  const slope: Pt2[] = [[zr - 1.5, yr], [BACK + 0.35, 8.35]];
  const [b0, b1] = span(pavilionEdge, HALL - HALL_END);
  strap(p, SHEET, b0, b1, slope, 0.01);
  // Close the eaves against the rear masonry.
  p.box(IRON_DARK, b0, b1, 8.21, 8.39, BACK + 0.1, BACK + 0.5, true);
  p.box(IRON_DARK, b0, b1, yr - 0.13, yr, zr - 1.5, zr, true);
  for (const u of ribs.slice(1)) if (X(u) > b0 && X(u) < b1) strap(p, IRON, X(u) - 0.1, X(u) + 0.1, slope, 0.14);
  for (const u of [-55, -46.6, -42.3, -38]) p.box(BLACK, X(u) - 0.35, X(u) + 0.35, 9.28, 9.92, -8.9, -8.3, true);

  // Fit the upper return to the same curved edge as the last roof sheet.
  // Below this the pavilion wall encloses the vestibule and airlock.
  const end = X(pavilionEdge);
  const outline: Pt2[] = [joint, ...WING.slice(k), ...slope];
  for (let j = 1; j < outline.length; j++) {
    const [za, ya] = outline[j - 1], [zb, yb] = outline[j];
    const base = 8.35;
    if (yb <= base && ya <= base) continue;
    const start = ya < base ? za + (zb - za) * (base - ya) / (yb - ya) : za;
    g.quad([end, base, start], [end, base, zb], [end, yb, zb], [end, Math.max(ya, base), start], 0, 0, 1, 1);
    if (yb > base) p.limb(IRON, [end, base, zb], [end, yb, zb], 0.029, 0.029, 4);
  }
  // The public greenhouse and entrance have independent walkable floors.
  if (dir > 0) {
    const lining = p.tint.length;
    butterflyCove(p, g, w0, w1, ribs);
    p.on([w0, 1], [w0, BACK + 0.35], (q, l) => q.flat(PLASTER, 7.25, l, 0, 8.35, 0.05));
    for (let i = lining; i < p.tint.length; i++) p.tint[i] = 'house' + p.tint[i].slice(p.tint[i].indexOf('#'));
    p.flat('gardenLining#efece6', w0, w1, 0, 8.35, BACK + 0.35);
    return;
  }
  // The stone pavilion stops short of the back wall. Close that last
  // return from inside, visible obliquely through the recessed lights.
  // Plaster the full return, covering the backs of the rough corner blocks.
  // The stone keys project 16 cm into the greenhouse.
  p.on([w1 - 0.19, BACK + 0.35], [w1 - 0.19, face], (q, len) => {
    q.flat('plaster#abaea0', 0, len, 0, 8.35, 0);
    q.box(IRON_DARK, 0, len, 6.73, 6.89, 0, 0.075, true);
  });
  p.box(IRON_DARK, w1 - 0.203, w1, 1.11, 7.09, face - 0.04, face + 0.056, true);
  // Two palms stand just inside the return. The smaller one fans out
  // below the cross-brace, distinct from the taller wintering trees.
  for (const [cx, cz, height] of [[33.93, -1.2, 2.32], [31.01, -0.9, 1.36]]) {
    p.limb('#63523a', [cx, 0.9, cz], [cx, height, cz], 0.077, 0.04, 8);
    for (let j = 0; j < 12; j++) {
      const a = j * 2.4, c = Math.cos(a), s = Math.sin(a), l = 1.12 + 0.55 * Math.cos(j * 13);
      const at = (t: number, w: number): V3 => [cx + c * t * l - s * w,
        height + 1.18 * t - (0.89 + 0.56 * Math.sin(49 * j)) * t * t - 0.82 * Math.abs(w), cz + s * t * l + c * w];
      for (let i = 0; i < 10; i++) {
        const t = i / 10;
        p.limb('#4d6634', at(t, 0), at(t + 0.1, 0), 0.013, 0.011, 4);
        if (i < 1) continue;
        for (const side of [-1, 1]) {
          const m = ['#29482d', '#325536', '#475f32'][j % 3];
          const a = at(t, 0), b = at(t + 0.114, 0), c = at(t + 0.21, side * 0.28 * Math.sin(t * Math.PI));
          p.tri(m, a, b, c); p.tri(m, b, a, c, 0.78);
        }
      }
    }
  }
  // rooms: floor and lit back wall
  lamp.volume([
    [w0, 2.5], [jamb, 2.5], [jamb, face - 0.01], [w1, face - 0.01],
    [w1, BACK + 0.4], [w0, BACK + 0.4],
  ], 0.8, 0.9, '#8b8272', null);
  lamp.flat('#8b8d84', w0, w1, 0.9, 8.3, BACK + 0.45);
  for (const u of ribs.slice(0, 7)) palm(p, X(u + 2.1), 0.9, -3 + 1.1 * Math.sin(u * 2.3), 4.2 + 1.5 * Math.abs(Math.sin(u)), u);
}

/** Dressed limestone, small rounds on the exposed arrises. The radius
 * varies along the top edge where chips take more of the corner away. */
function dressed(p: Part, x: number, z: number, w: number, d: number, lo: number, hi: number) {
  const edge = (y: number, inset: number, worn: boolean): V3[] => {
    const ring: V3[] = [];
    for (const [i, [u, v]] of [[-1, 1], [1, 1], [1, -1], [-1, -1]].entries()) {
      const r = 0.018 - inset;
      for (let k = 0; k <= 3; k++) {
        const a = (-1 + i + k / 3) * Math.PI / 2;
        ring.push([x + u * (w - 0.018) + r * Math.sin(a), y, z + v * (d - 0.018) + r * Math.cos(a)]);
      }
    }
    if (worn) for (const a of [2, 7, 11]) ring[a][1] -= 0.006 * (1 + Math.sin(13 * x + a));
    return ring;
  };
  const layers = [edge(lo, 0.012, false), edge(lo + 0.012, 0, false), edge(hi - 0.016, 0, true),
    edge(hi - 0.004, 0.006, true), edge(hi, 0.016, false)];
  for (let j = 1; j < layers.length; j++) {
    const a = layers[j - 1], b = layers[j];
    for (let k = 0; k < a.length; k++) {
      const u = (k + 1) % a.length;
      p.quad('limestone#e8e8e4', a[k], a[u], b[u], b[k]);
    }
  }
  const top = layers[4];
  for (let i = 0; i < top.length; i++) {
    const j = (i + 1) % top.length;
    p.tri('limestone#d1d0c5', top[i], top[j], [x, hi, z]);
    p.tri(ROUGH, layers[0][j], layers[0][i], [x, lo, z]);
  }
}

/** Garden end of the double rib, measurements from Geolina163, Burggarten 8.
 * The face of the die lies behind its two sunk side panels. */
function eastUrn(p: Part, x: number) {
  const z = 3.5;
  // The coping sweeps down to the plinth in four voussoirs. Its garden
  // face is just proud of the vented foundation wall.
  const curve = (t: number): Pt2 => [x - 2.2 + t * 1.61, 0.41 + 0.72 * t * t * t];
  for (let i = 0; i < 4; i++) {
    const [u, h] = curve(i / 4), [v, k] = curve((i + 1) / 4 - 0.005);
    p.prism(ROUGH, [[u, 0.21], [v, 0.21], [v, k], [u, h]], 3.54, 3.96);
    p.limb(STONE, [u, h, 3.95], [v, k, 3.95], 0.021, 0.021, 7);
  }
  // Gravel and a low segmental kerb in front of the louvred return.
  const kerb = (t: number, d: number): Pt2 => [x + 0.9 + 2.15 * t, 4.36 - 1.51 * t * t - d];
  const edge = range(9).map(i => kerb(i / 8, 0.09));
  p.volume([...edge, [x + 3.05, 1.4], [x + 0.9, 1.4]], 0.11, 0.162, 'shingle#b8aa93', null);
  for (let i = 0; i < 8; i++) {
    const a = i / 8, b = a + 0.122;
    p.volume([kerb(a, 0), kerb(b, 0), kerb(b, 0.18), kerb(a, 0.18)], 0.11, 0.26, ROUGH, STONE);
  }
  p.detail(0.04, () => {
    const hues = ['#d2c6aa', '#6b6254', '#b7ac96', '#948977', '#ded6c8'];
    for (let j = 0; j < 370; j++) {
      const t = (j * 0.618034) % 1, [u, v] = kerb(t, 0.21);
      const h = 1.45 + (v - 1.45) * ((Math.sin(j * 58.21) * 567.2 + 568) % 1);
      // A compacted walk to the louvre. Loose stones collect at the sides.
      const track = Math.abs(u - (x + 1.92 + .14 * Math.sin(h * 1.6)));
      if (track < .24 + .09 * Math.sin(j)) continue;
      const w = .007 + .016 * ((Math.sin(j * 49.6) + 1) * .5) ** 2;
      const tip: V3 = [u + w * .22, 0.162 + w * .63, h];
      const a: V3 = [u - w, 0.16, h + w], b: V3 = [u + w, 0.16, h], c: V3 = [u - w, 0.16, h - w];
      p.tri(hues[j % 5], a, b, tip);
      p.tri(hues[j % 5], b, c, tip);
      p.tri(hues[j % 5], c, a, tip);
    }
  });
  dressed(p, x, 3.46, 0.91, 0.96, 0, 0.2);
  for (let j = 0; j < 6; j++) {
    const u = x - 0.75 + j * 0.29;
    p.stain(u, u + 0.089, 0.025 + 0.033 * Math.cos(j), 0.186, 4.422, false);
  }
  for (const u of [-0.46, 0, 0.46]) p.flat('#655f55', x + u - 0.004, x + u + 0.004, 0.025, 0.189, 4.424);
  const ring = block(x - 0.59, x + 0.59, 2.9, 4.1);
  p.run(ring, [[0.15, 0.19], [0.15, 0.32], [0.132, 0.33], [0.132, 0.36], [0.07, 0.41], [0.05, 0.45], [0.01, 0.47]], STONE, true);
  dressed(p, x, z, 0.59, 0.6, 0.46, 1.67);
  dressed(p, x, 4.12, 0.45, 0.025, 0.47, 1.67);
  p.stain(x - 0.44, x + 0.44, 1.19, 1.66, 4.148, false);
  for (const s of [-1, 1]) {
    const c = x + s * 0.565;
    p.box(STONE, c - 0.026, c + 0.026, 0.47, 1.67, 4.1, 4.145);
    const mid = x + s * 0.49;
    for (const y of [0.47, 1.58]) p.box(STONE, mid - 0.054, mid + 0.054, y, y + 0.09, 4.1, 4.146);
    p.stain(mid - 0.042, mid + 0.042, 0.56, 1.58, 4.102, false);
  }
  dressed(p, x, z, 0.56, 0.56, 1.67, 1.84);
  p.run(block(x - 0.31, x + 0.31, z - 0.31, z + 0.31),
    [[0.18, 1.84], [0.18, 1.88], [0.105, 1.89], [0.05, 1.92], [0.02, 1.96], [0.012, 2], [-0.31, 2]], STONE, true);
  p.lathe(STONE, [[0.24, 1.99], [0.24, 2.09], [0.2, 2.1], [0.15, 2.15], [0.14, 2.18]], x, z, 32);
  // Gadroons twist up from the foot and end in individual round-headed cuts.
  const bowl: Pt2[] = [[0.14, 2.18], [0.215, 2.23], [0.29, 2.33], [0.39, 2.55], [0.46, 2.8], [0.505, 3.04], [0.515, 3.22], [0.512, 3.3], [0.51, 3.33], [0.495, 3.38], [0.45, 3.46], [0.34, 3.54]];
  const point = (i: number, j: number): V3 => {
    const [r, y] = bowl[j], a = i * Math.PI / 72 + 0.47 * Math.min(0, y - 3.16);
    const t = (i % 6 - 3) / 2.6;
    const cut = Math.sqrt(Math.max(0, 1 - t * t));
    const radius = r - cut * Math.min(0.039, (y - 2.18) * 0.25) * (j >= 8 ? 0 : 1);
    return [x + radius * Math.sin(a), y + (j === 7 || j === 8 ? 0.053 * cut : 0), z + radius * Math.cos(a)];
  };
  p.curve(() => {
    for (let i = 0; i < 144; i++) for (let j = 1; j < bowl.length; j++)
      {
        const groove = i % 6 === 2 || i % 6 === 3;
        const streak = 0.5 + 0.5 * Math.sin(13 * Math.floor(i / 6) + 1.7);
        const run = groove && j < 8 && j > 1 + 3 * streak;
        const stain = run ? 0.19 + 0.58 * streak : j === 8 ? 0.37 : j < 4 ? 0.79 : 1;
        p.quad(run ? 'limestone#ada99e' : STONE, point(i, j - 1), point(i + 1, j - 1),
          point(i + 1, j), point(i, j), stain);
      }
  });
  // Narrow bead above the round ends of the individual channels.
  p.lathe(STONE, [[0.493, 3.382], [0.508, 3.392], [0.51, 3.405], [0.492, 3.421]], x, z, 48);
  p.lathe(STONE, [[0.34, 3.54], [0.29, 3.57], [0.3, 3.61], [0.32, 3.68], [0.32, 3.71], [0.29, 3.72], [0.22, 3.77], [0.12, 3.79], [0, 3.79]], x, z, 36);
}

function oldUrn(p: Part, vx: number) {
  p.box(STONE, vx - 0.8, vx + 0.8, 0, 0.4, 2.7, 4.3, true);
  p.box(STONE, vx - 0.6, vx + 0.6, 0.4, 1.75, 2.9, 4.1, true);
  p.box(STONE, vx - 0.72, vx + 0.72, 1.75, 1.95, 2.78, 4.22, true);
  lionHead(p, vx, 1.12, 4.15, 0.34);
  // The tall, spirally fluted urn has a narrower foot than the roof vases.
  const bowl: Pt2[] = [[0.14, 2.23], [0.23, 2.29], [0.32, 2.41], [0.42, 2.65], [0.5, 2.94], [0.54, 3.22], [0.54, 3.4], [0.52, 3.49]];
  p.lathe(ROUGH, [[0.31, 1.95], [0.31, 2.03], [0.24, 2.06], [0.22, 2.13], [0.13, 2.18], [0.14, 2.23]], vx, 3.5, 40);
  const flute = (i: number, j: number): V3 => {
    const [r, y] = bowl[j], a = i * Math.PI / 48 + (y - 2.23) * 0.47;
    const radius = r - (j && j < bowl.length - 1 ? [0, 0.012, 0.029, 0.012][i % 4] : 0);
    return [vx + radius * Math.sin(a), y, 3.5 + radius * Math.cos(a)];
  };
  p.curve(() => {
    for (let i = 0; i < 96; i++) for (let j = 1; j < bowl.length; j++)
      p.quad(STONE, flute(i, j - 1), flute(i + 1, j - 1), flute(i + 1, j), flute(i, j));
  });
  p.lathe(STONE, [[0.52, 3.49], [0.49, 3.54], [0.39, 3.59], [0.34, 3.66], [0.4, 3.69], [0.41, 3.73], [0.39, 3.76], [0.29, 3.78], [0.26, 3.87], [0.2, 3.94], [0.1, 3.99], [0, 4.01]], vx, 3.5, 48);
  for (const s of [-1, 1]) p.arc(ROUGH, vx + s * 0.49, 3.59, 0.07, 0.14, 3.4, 3.6, 0, Math.PI * 2, 24);
}

// ---------------------------------------------------------------- plants

function palm(p: Part, x: number, y: number, z: number, h: number, seed: number) {
  const lean = Math.sin(seed * 3.7) * 0.35;
  p.limb('#7d6347', [x, y, z], [x + lean, y + h, z], 0.19, 0.12, 12);
  for (const i of range(11)) {
    const a = i * 2.4 + seed;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const rise = 0.95 - (i % 4) * 0.42;
    const l = 1.5 + (i % 3) * 0.3;
    const q = (t: number, w: number): V3 => [x + lean + c * l * t - s * w, y + h + rise * t * 1.3 - t * t * 1.15, z + s * l * t + c * w];
    const m = ['#4c7f45', '#3a6b3a', '#64914f'][i % 3];
    for (const [t0, t1, w0, w1] of [[0, 0.45, 0.06, 0.26], [0.45, 1, 0.26, 0.03]]) {
      p.quad(m, q(t0, -w0), q(t0, w0), q(t1, w1), q(t1, -w1));
      p.quad(m, q(t1, -w1), q(t1, w1), q(t0, w0), q(t0, -w0), 0.8);
    }
  }
}

function tubPalm(p: Part, x: number, z: number, seed: number) {
  p.lathe('#8a5b41', [[0.3, 0], [0.42, 0.6], [0.36, 0.6], [0, 0.55]], x, z, 20);
  // A feather palm at the portal. Individual leaflets leave the panes
  // of the open door clear when seen from the mezzanine.
  p.limb('#66523e', [x, 0.51, z], [x, 1.39, z], 0.092, 0.056, 9);
  for (const i of range(10)) {
    const angle = seed + i * 2.4, c = Math.cos(angle), s = Math.sin(angle);
    const at = (t: number, d: number): V3 => [x + c * 0.96 * t - s * d,
      1.39 + t * (1.39 - 0.18 * (i % 4)) - 1.1 * t * t - Math.abs(d) * 0.65, z + s * 0.96 * t + c * d];
    const m = i % 2 ? '#516636' : '#354c2b';
    for (let j = 0; j < 8; j++) {
      const t = j / 8, u = at(t, 0), v = at(t + 0.125, 0);
      p.limb(m, u, v, 0.011, 0.008, 3);
      if (j) for (const side of [-1, 1]) {
        const w = at(t + 0.22, side * 0.22 * Math.sin(t * Math.PI));
        p.tri(m, u, v, w); p.tri(m, v, u, w, 0.72);
      }
    }
  }
}

// ---------------------------------------------------------------- the hall

/** section of the vault from y up to the lantern, garden side */
const vault = (from: number, n = 18): Pt2[] => {
  const a1 = Math.acos(LANTERN / R);
  const a0 = from > SPRING ? Math.asin((from - SPRING) / R) : 0;
  return [...(from < SPRING ? [[ARCH_Z + R, from] as Pt2] : []), ...range(n + 1).map((i) => at(ARCH_Z, SPRING, R, a0 + ((a1 - a0) * i) / n))];
};
const flip = (s: Pt2[]): Pt2[] => s.map(([z, y]): Pt2 => [2 * ARCH_Z - z, y]).reverse();
const CROWN = SPRING + Math.sqrt(R * R - LANTERN * LANTERN);
const lanternTop = (x: number) => CROWN + 0.45 + 2.05 * Math.sqrt(Math.max(0, 1 - (x / LANTERN) ** 2));
const LANTERN_SECTION: Pt2[] = [[ARCH_Z + LANTERN, CROWN], ...range(7).map((i): Pt2 => {
  const x = LANTERN * Math.cos((i / 6) * Math.PI);
  return [ARCH_Z + x, lanternTop(x)];
}), [ARCH_Z - LANTERN, CROWN]];

/** glazed end wall, x across, middle at 0 */
function gable(p: Part, g: Glass) {
  const inner = 5.35;
  const n = 20;
  g.flat(-inner, inner, 0.95, SPRING, 0, 0, 0);
  for (const i of range(n)) {
    const [a, b] = [-inner * Math.cos(Math.PI * i / n), -inner * Math.cos(Math.PI * (i + 1) / n)];
    const top = (x: number) => Math.sqrt(Math.max(0, inner * inner - x * x));
    g.quad([a, SPRING, 0], [b, SPRING, 0], [b, SPRING + top(b), 0], [a, SPRING + top(a), 0], (i * 12) / n, 0, ((i + 1) * 12) / n, 4);
  }
  for (const i of range(20)) {
    const [a, b] = [(i / 20) * Math.PI, ((i + 1) / 20) * Math.PI];
    const q = (r: number, t: number): V3 => [...at(0, SPRING, r, t), 0];
    g.quad(q(inner, b), q(inner, a), q(R, a), q(R, b), i + 1, 0, i, 2);
  }
  for (const s of [-1, 1]) g.flat(s > 0 ? inner : -R, s > 0 ? R : -inner, 0.95, SPRING, 0, 2, 7);
  p.arc(IRON, 0, SPRING, R - 0.22, R + 0.22, -0.05, 0.3, 0, Math.PI, 22);
  p.arc(IRON, 0, SPRING, inner - 0.16, inner + 0.16, 0, 0.22, 0, Math.PI, 20);
  p.arc(IRON, 0, SPRING, inner + 0.38, inner + 0.44, -0.04, 0.075, 0, Math.PI, 40);
  for (let j = -7; j <= 7; j++) {
    if (j % 4 === 0) continue;
    const x = j * inner / 8;
    p.box(IRON, x - 0.025, x + 0.025, 0.95, SPRING + Math.sqrt(inner ** 2 - x ** 2), -0.03, 0.04, true);
  }
  for (const y of [2.3, 3.75, 6.6, 9.9, 11.65, 13.15]) {
    const w = y < SPRING ? R : Math.sqrt(inner ** 2 - (y - SPRING) ** 2);
    p.box(IRON, -w, w, y - 0.024, y + 0.024, -0.035, 0.05, true);
  }
  for (const i of range(19)) {
    const a = ((i + 1) / 20) * Math.PI;
    const r = i % 2 ? 0.07 : 0.033;
    p.limb(IRON, [...at(0, SPRING, inner, a), 0.04], [...at(0, SPRING, R, a), 0.04], r, r, 4);
  }
  for (const s of [-1, 1]) {
    p.box(IRON, s * inner - 0.16, s * inner + 0.16, 0.95, SPRING, 0, 0.22);
    p.box(IRON, s * R - 0.22, s * R + 0.22, 0.95, SPRING, -0.05, 0.3);
  }
  for (const x of [-2.67, 0, 2.67]) p.box(IRON, x - 0.1, x + 0.1, 0.95, SPRING + Math.sqrt(inner * inner - x * x), 0, 0.18);
  for (const y of [5.1, SPRING]) p.box(IRON, -R, R, y - 0.13, y + 0.13, 0, 0.2);
  // end of the lantern
  for (const i of range(8)) {
    const [a, b] = [-LANTERN + (i * LANTERN) / 4, -LANTERN + ((i + 1) * LANTERN) / 4];
    const base = (x: number) => SPRING + Math.sqrt(R * R - x * x);
    const t = (x: number) => (Math.abs(x) >= LANTERN ? CROWN + 0.45 : lanternTop(x));
    g.quad([a, base(a), 0], [b, base(b), 0], [b, t(b), 0], [a, t(a), 0], i * 0.75, 0, (i + 1) * 0.75, 1);
    p.quad(IRON, [a, t(a) - 0.3, 0.25], [b, t(b) - 0.3, 0.25], [b, t(b) + 0.05, 0.25], [a, t(a) + 0.05, 0.25]);
  }
}

function hall(p: Part, g: Glass) {
  const X = (u: number) => HALL + u;
  p.box(IRON_DARK, X(-HALL_END), X(HALL_END), SPRING - 0.1, 9.19, BACK + 0.25, ARCH_Z - R + 0.09, true);
  const roof = 8.95;
  // vault over the hall, bay by bay
  RIBS.slice(0, -1).forEach((a, i) => {
    const b = RIBS[i + 1];
    const cols = Math.max(2, Math.round((b - a) / 0.55));
    const end = i === 0 || i === RIBS.length - 2;
    const front = vault(end ? 0.95 : roof);
    if (end) g.sheet(X(a), X(b), front.slice(0, 2), cols, 0.62);
    lappedLights(p, g, X(a), X(b), front.slice(end ? 1 : 0), cols);
    g.sheet(X(a), X(b), flip(vault(SPRING)), cols, 0.62);
    g.sheet(X(a), X(b), LANTERN_SECTION, cols, 0.75);
  });
  for (const u of RIBS) {
    strap(p, IRON, X(u) - 0.14, X(u) + 0.14, vault(Math.abs(u) > 12 ? 1 : roof, 36), 0.24);
    strap(p, IRON, X(u) - 0.14, X(u) + 0.14, flip(vault(SPRING, 36)), 0.24);
    strap(p, IRON, X(u) - 0.09, X(u) + 0.09, LANTERN_SECTION, 0.14);
  }
  for (const s of [-1, 1]) {
    const q = new Part();
    const h = new Glass();
    gable(q, h);
    p.add(q, X(s * HALL_END), 0, ARCH_Z, (s * Math.PI) / 2);
    g.add(h, X(s * HALL_END), 0, ARCH_Z, (s * Math.PI) / 2);
    // transoms of the end bays
    const [a, b] = s < 0 ? [-HALL_END, -11.2] : [11.2, HALL_END];
    for (const y of [5.1, SPRING - 0.05]) p.box(IRON, X(a), X(b), y - 0.12, y + 0.12, ARCH_Z + R, ARCH_Z + R + 0.14);
  }
  // service stairs up both sides of the vault
  for (const s of [-1, 1])
    for (const path of [vault(roof, 9), flip(vault(SPRING, 9))]) {
      const [a, b] = [X(s * 10.47 - 0.5), X(s * 10.47 + 0.5)];
      for (const x of [a, b]) strap(p, IRON_DARK, x - 0.04, x + 0.04, path, 0.12, 0.35);
      for (let i = 0; i + 1 < path.length; i++)
        for (const k of [1 / 6, 0.5, 5 / 6]) {
          const [z, y] = [0, 1].map((j) => path[i][j] + (path[i + 1][j] - path[i][j]) * k);
          const [dz, dy] = [(z - ARCH_Z) / R, Math.max(0, y - SPRING) / R];
          const [t, n] = [y + dy * 0.45 + 0.05, z + dz * 0.45];
          p.quad(IRON_DARK, [a, t, n + 0.14], [b, t, n + 0.14], [b, t, n - 0.14], [a, t, n - 0.14]);
        }
    }
  // walkways beside the lantern and along its ridge, with wreaths on the rail
  for (const s of [-1, 1]) {
    const z = ARCH_Z + s * (LANTERN + 0.35);
    p.box(IRON_DARK, X(-HALL_END - 0.5), X(HALL_END + 0.5), CROWN + 0.02, CROWN + 0.14, z - 0.42, z + 0.42, true);
    p.railing(IRON, X(-HALL_END - 0.5), X(-9.6), CROWN + 0.14, 0.95, z + s * 0.4, 0.8, 0.05);
    p.railing(IRON, X(9.6), X(HALL_END + 0.5), CROWN + 0.14, 0.95, z + s * 0.4, 0.8, 0.05);
  }
  const top = lanternTop(0);
  p.box(IRON_DARK, X(-HALL_END - 0.1), X(HALL_END + 0.1), top + 0.02, top + 0.14, ARCH_Z - 0.5, ARCH_Z + 0.5, true);
  for (const z of [ARCH_Z - 0.48, ARCH_Z + 0.48]) {
    p.railing(IRON_DARK, X(-HALL_END + 0.6), X(HALL_END - 0.6), top + 0.14, 0.95, z, 0.47, 0.065);
    for (const h of [0.25, 0.64, 1.09]) p.box(IRON_DARK, X(-HALL_END + 0.6), X(HALL_END - 0.6),
      top + h - 0.041, top + h + 0.041, z - 0.045, z + 0.045, true);
    for (const u of RIBS.slice(1, -1)) {
      const x = X(u);
      p.box(IRON, x - 0.2, x + 0.2, top + 0.14, top + 0.37, z - 0.08, z + 0.08, true);
      wreath(p, IRON, x, top + 0.72, z, 0.313, 0.068);
      for (const s of [-1, 1]) {
        const post = x + s * 0.405;
        p.limb(IRON, [post, top + 0.12, z], [post, top + 1.42, z], 0.037, 0.021, 6);
        p.limb(IRON, [x, top + 0.22, z], [post, top + 0.63, z], 0.036, 0.031, 5);
        p.arc(IRON, x + s * 0.296, top + 1.17, 0.086, 0.126, z - 0.026, z + 0.026, 0, 2 * Math.PI, 12);
        p.ball(IRON, [post, top + 1.437, z], 0.047, 6);
      }
    }
  }

  // portico: two rock-faced pylons and six columns
  const [z0, zf] = [ARCH_Z + R, 6.55];
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [X(-11.75), X(-10)] : [X(10), X(11.75)];
    const m = (a + b) / 2;
    p.box(STONE, a - 0.1, b + 0.1, 0, 0.95, z0 - 0.6, zf + 0.2, true);
    sides(p, a, b, z0 - 0.5, zf, (q, l) => rustic(q, 0, l, 0.95, 8.45, 0));
    p.box(STONE, a - 0.25, b + 0.25, 8.45, 8.95, z0 - 0.75, zf + 0.25, true);
    p.volume(block(a + 0.05, b - 0.05, z0 - 0.4, zf), 8.95, 10.5, STONE, STONE);
    p.volume(block(a - 0.05, b + 0.05, z0 - 0.5, zf + 0.1), 10.5, 10.68, STONE, STONE);
    festoon(p, ROUGH, a + 0.2, b - 0.2, 10.4, 0.5, zf + 0.03, 0.22);
    // pedestal of the statue `palmenhaus-gruppe`
    const y = 10.68;
    const z = (z0 + zf) / 2 - 0.1;
    p.box(STONE, m - 0.8, m + 0.8, y, y + 0.85, z - 0.75, z + 0.75, true);
    p.box(STONE, m - 0.55, m + 0.55, y + 0.85, y + 1.6, z - 0.6, z + 0.45, true);
    carve(p, ROUGH, [-1, 1].flatMap((e) => swag(m + e * 0.42 - 0.24, m + e * 0.42 + 0.24, y + 0.72, z + 0.8, 0.28, 0.1, 0.4)));
    lionHead(p, s < 0 ? b + 0.05 : a - 0.05, 9.55, zf - 0.25, 0.5);
  }
  p.box(STONE, X(-10), X(10), 0, 0.95, z0 + 0.04, zf + 0.15);
  p.volume(block(X(-10), X(10), z0 - 0.4, zf + 0.35), 7.35, roof, COPPER_DARK, STONE);
  // The entablature projects over the café. Its soffit is visible between the columns.
  p.quad(STONE, [X(-10), 7.35, z0 - 0.4], [X(10), 7.35, z0 - 0.4], [X(10), 7.35, zf + 0.35], [X(-10), 7.35, zf + 0.35], 0.84);
  p.run([[X(-10), zf + 0.05], [X(10), zf + 0.05]], [[0.02, 7.35], [0.02, 7.75], [0.1, 7.8], [0.1, 8.3], [0.32, 8.45], [0.62, 8.62], [0.68, 8.95], [0.2, 8.96]], STONE);
  p.dentils(STONE, X(-10), X(10), 8.32, 8.52, zf + 0.12, zf + 0.5, 0.55);
  const zw = z0 + 0.1;
  p.box(STONE, X(-10), X(10), 7.0, 7.36, zw - 0.2, zw + 0.12);
  for (const u of COLUMNS) {
    ionic(p, X(u), zf - 0.42, 0.95, 7.36, 0.38);
    p.box(STONE, X(u) - 0.42, X(u) + 0.42, 0.95, 7.1, zw - 0.2, zw + 0.12);
    p.box(STONE, X(u) - 0.42, X(u) + 0.42, roof, roof + 0.35, zf - 0.15, zf + 0.6, true);
    lionHead(p, X(u), roof + 0.78, zf + 0.25, 0.42);
  }
  COLUMNS.slice(0, -1).forEach((a, i) => {
    const [x0, x1] = [X(a) + 0.42, X(COLUMNS[i + 1]) - 0.42];
    const w = x1 - x0;
    const entrance = i === 2;
    g.flat(x0, x1, entrance ? 3.1 : 0.95, 7.0, zw - 0.06, 6, entrance ? 4 : 6);
    if (entrance) doors(p, g, HALL, zw - 0.06, 0.95, 2.92, 2.09);
    for (const k of range(5)) p.box(IRON, x0 + (w * k) / 4 - 0.05, x0 + (w * k) / 4 + 0.05, entrance && k > 0 && k < 4 ? 3.1 : 0.95, 7, zw - 0.05, zw + 0.04, true);
    for (const y of [1.0, 3.1, 4.9, 5.25, 6.95]) if (!entrance || y > 1) p.box(IRON, x0, x1, y - 0.06, y + 0.06, zw - 0.05, zw + 0.07);
    for (const k of range(4)) festoon(p, IRON, x0 + (w * k) / 4, x0 + (w * (k + 1)) / 4, 4.86, 0.22, zw + 0.08, 0.07);
    p.railing(IRON, X(a) + 0.5, X(COLUMNS[i + 1]) - 0.5, roof, 0.85, zf + 0.25, 0.36, 0.07);
  });
  // entrance: sign and steps
  letter(p, 'glow#e23a34', 'PALMENHAUS', X(0), 5.42, 0.32, zw + 0.12, 2.7);
  for (const { half, y, front } of steps) p.box(STONE, X(-half), X(half), 0, y, zf, front);

  // glazed boxes in the corners between pylon and wing
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [X(-HALL_END), X(-11.85)] : [X(11.85), X(HALL_END)];
    const [z1, y1] = [z0 + 1.05, 4.5];
    p.box(STONE, a - 0.1, b + 0.1, 0, 0.95, z0 - 0.5, z1 + 0.1, true);
    g.flat(a, b, 0.95, y1, z1, 6, 4);
    const side = s < 0 ? a : b;
    const [near, far] = s < 0 ? [z0, z1] : [z1, z0];
    g.quad([side, 0.95, near], [side, 0.95, far], [side, y1, far], [side, y1, near], 0, 0, 2, 4);
    for (const k of range(4)) p.box(IRON, a + ((b - a) * k) / 3 - 0.07, a + ((b - a) * k) / 3 + 0.07, 0.95, y1, z1 - 0.05, z1 + 0.08);
    p.on(s < 0 ? [a, z0] : [b, z1], s < 0 ? [a, z1] : [b, z0], (q, l) => q.railing(IRON, 0, l, 0.95, y1 - 0.95, 0, 0.34, 0.08));
    p.volume(block(a - 0.3, b + 0.3, z0, z1 + 0.35), y1, y1 + 0.12, IRON_DARK, IRON_DARK);
    const ridge: V3[] = [[a + 0.5, y1 + 0.95, z0], [b - 0.5, y1 + 0.95, z0]];
    p.quad(SHEET, [a - 0.3, y1 + 0.12, z1 + 0.35], [b + 0.3, y1 + 0.12, z1 + 0.35], ridge[1], ridge[0]);
    p.tri(SHEET, [a - 0.3, y1 + 0.12, z0], [a - 0.3, y1 + 0.12, z1 + 0.35], ridge[0]);
    p.tri(SHEET, [b + 0.3, y1 + 0.12, z1 + 0.35], [b + 0.3, y1 + 0.12, z0], ridge[1]);
  }

  p.flat('house#f3f0e8', X(-HALL_END), X(HALL_END), 0, 9.15, BACK + 0.35);
}

// ---------------------------------------------------------------- the low south wing and the gate

/** plastered wall to the Hanuschgasse with sunk panels under a stone cornice; x from the right end to the left, seen from behind */
function backWall(p: Part, x0: number, x1: number, top: number, z = BACK) {
  p.on([x1, z], [x0, z], (q, l) => {
    q.flat(PLASTER, 0, l, 0, top, 0);
    q.box(ROUGH, 0, l, 0, 0.7, 0, 0.08);
    const n = Math.max(1, Math.round(l / 4.6));
    for (const i of range(n)) {
      const [a, b] = [(l * i) / n + 0.45, (l * (i + 1)) / n - 0.45];
      for (const y of [1.4, top - 1.5]) q.flat('#dfdacd', a, b, y - 0.05, y + 0.05, 0.04);
      for (const x of [a, b]) q.flat('#dfdacd', x - 0.05, x + 0.05, 1.4, top - 1.5, 0.04);
    }
    q.box(ROUGH, 0, l, top - 0.55, top - 0.3, 0, 0.16);
    q.box(ROUGH, 0, l, top - 0.3, top, 0, 0.34);
  });
  p.box(ROUGH, x0, x1, top - 0.1, top, z, z + 0.45, true);
}

function southWing(p: Part, g: Glass, lamp: Part) {
  const [x0, x1] = [SOUTH + PAV, 70.6];
  // The last pair of columns stops short of the Goethegasse corner.
  p.box(PLASTER, 69.08, x1, 0, 8.3, -0.48, 0.3, true);
  p.courses(ROUGH, 69.1, x1, 0.75, 7.45, 0.3, 0.09, 0.82, [], 0, 0.07);
  p.box(STONE, 69.08, x1, 0, 0.75, 0.3, 0.44, true);
  const [zr, yr] = [-3.2, 11.0];
  const eave = 7.85;
  // glass towards the terrace, walkway, metal roof with raised ventilators behind
  const front: Pt2[] = [[0.45, eave], [-2.3, 10.3]];
  g.sheet(x0, x1 - 0.5, front, 48, 0.62);
  for (const i of range(9)) strap(p, IRON, x0 + 0.2 + i * 3.1, x0 + 0.38 + i * 3.1, front, 0.14);
  p.box(IRON, x0, x1 - 0.5, 10.3, yr, zr - 0.3, -2.3, true);
  p.railing(IRON, x0, x1 - 0.6, yr, 0.9, -2.35, 1, 0.05);
  strap(p, SHEET, x0, x1 - 0.5, [[zr - 0.3, yr - 0.05], [BACK + 0.3, 8.45]], 0.02);
  for (const i of range(6)) {
    const x = x0 + 2.4 + i * 4.1;
    p.quad(SHEET, [x + 1.6, 10.25, -5.4], [x - 1.6, 10.25, -5.4], [x - 1.6, 11.0, -3.6], [x + 1.6, 11.0, -3.6]);
    p.quad(BLACK, [x + 1.6, 9.95, -5.4], [x - 1.6, 9.95, -5.4], [x - 1.6, 10.25, -5.4], [x + 1.6, 10.25, -5.4]);
  }

  // iron front with the arched door in its middle
  const [i0, i1, zi] = [49.3, 63.5, 0.3];
  const m = (i0 + i1) / 2;
  for (const x of [i0, i1]) p.box(STONE, x - 0.08, x + 0.08, 0, eave, 0.1, 1, true);
  p.box(IRON_DARK, x0, x1 - 0.5, eave - 0.11, eave, 0.18, 1, true);
  p.box(STONE, i0, m - 1.6, 0, 0.75, -0.3, 0.6);
  p.box(STONE, m + 1.6, i1, 0, 0.75, -0.3, 0.6);
  p.box(STONE, m - 2, m + 2, 0, 0.18, 0.2, 1.9);
  for (const [a, b] of [[i0, m - 1.6], [m + 1.6, i1]]) {
    g.flat(a, b, 0.75, 6.3, zi, 9, 6);
    for (const k of range(4)) p.box(IRON, a + ((b - a) * k) / 3 - 0.12, a + ((b - a) * k) / 3 + 0.12, 0.75, 6.4, zi, zi + 0.16);
    for (const y of [0.8, 2.6, 4.9]) p.box(IRON, a, b, y - 0.07, y + 0.07, zi, zi + 0.12);
  }
  const door: Win = { x: m, w: 2.6, lo: 0, hi: 5.8, arch: true };
  archWall(p, IRON, m - 1.6, m + 1.6, 0, 6.3, [door], zi + 0.1, 0.12);
  archPane(p, door, zi, IRON, 4, 4, 0.1);
  p.box(IRON, i0, i1, 6.3, 7.1, 0, zi + 0.2);
  for (const k of range(16)) festoon(p, IRON_DARK, i0 + ((i1 - i0) * k) / 16, i0 + ((i1 - i0) * (k + 1)) / 16, 6.95, 0.35, zi + 0.23, 0.1);
  p.box(IRON, i0, i1, 7.1, eave, 0, zi + 0.45);

  // stone bays at both ends: tall window and coupled columns under a pair of vases
  for (const s of [-1, 1]) {
    const q = new Part();
    const h = new Glass();
    const w = 5.6;
    const win: Win = { x: 1.65, w: 2.4, lo: 1.35, hi: 6.2 };
    q.wall(STONE, 0, w, 0, 6.9, [win], 0, 0.3);
    h.flat(0.45, 2.85, 1.35, 6.2, -0.25, 4, 6);
    for (const y of [1.4, 2.7, 3.4, 6.15]) q.box(IRON, 0.45, 2.85, y - 0.06, y + 0.06, -0.25, -0.12);
    q.box(STONE, 0, w, 0, 0.7, 0, 0.15);
    q.run([[0, 0], [w, 0]], [[0.02, 6.6], [0.1, 6.9], [0.1, 7.3], [0.4, 7.5], [0.48, 7.9]], STONE);
    q.box(COPPER_DARK, 0, w, 7.82, 7.92, -0.4, 0.45);
    q.box(STONE, 3.15, 5.15, 0, 0.85, 0, 1.05);
    for (const x of [3.6, 4.7]) q.column(STONE, x, 0.52, 0.85, 6.6, 0.36, 24, 0.5);
    q.box(STONE, 3.1, 5.2, 6.6, 7.4, 0, 0.98);
    q.box(STONE, 2.95, 5.35, 7.4, 7.95, 0, 1.2);
    q.box(STONE, 3.2, 5.1, 7.95, 8.25, 0.1, 1.0, true);
    for (const x of [3.68, 4.62]) vase(q, x, 8.25, 0.55, 1.75, false);
    for (const x of [3.68, 4.62]) q.lathe(ROUGH, [[0.47, 9.65], [0.44, 9.72], [0.3, 9.86], [0.14, 9.96], [0.1, 10.04], [0.13, 10.12], [0, 10.24]], x, 0.55, 20);
    if (s > 0) {
      // mirrored: the columns stand next to the iron front on both sides
      for (const o of [q.pos, h.pos])
        for (let i = 0; i < o.length; i += 9) {
          const t = o.slice(i, i + 9);
          [6, 7, 8, 3, 4, 5, 0, 1, 2].forEach((k, j) => (o[i + j] = k % 3 ? t[k] : w - t[k]));
        }
      for (let i = 0; i < h.uv.length; i += 6) [h.uv[i], h.uv[i + 1], h.uv[i + 4], h.uv[i + 5]] = [h.uv[i + 4], h.uv[i + 5], h.uv[i], h.uv[i + 1]];
    }
    p.add(q, s < 0 ? x0 : i1, 0, 1);
    g.add(h, s < 0 ? x0 : i1, 0, 1, 0);
  }

  lamp.volume(block(x0, x1 - 0.4, BACK + 0.4, 0), 0.1, 0.18, '#8b8272', null);
  lamp.flat('#8b8d84', x0, x1 - 0.4, 0.2, 8.2, BACK + 0.45);
  for (const i of range(6)) palm(p, 46.5 + i * 4.1, 0.2, -2 - (i % 2) * 2.4, 4.4 + (i % 3) * 0.8, i * 1.7);

  // end wall to the Goethegasse: three windows under a scrolled gable
  const [zb, za] = [BACK, 0.3];
  p.on([x1, za], [x1, zb], (q, l) => {
    const c = 5.3;
    const wins: Win[] = [{ x: c - 2.75, w: 1.15, lo: 5, hi: 7.1 }, { x: c, w: 2.3, lo: 4.8, hi: 7.1 }, { x: c + 2.75, w: 1.15, lo: 5, hi: 7.1 }];
    q.wall(PLASTER, 0, l, 0, 8.3, wins, 0, 0.3);
    for (const o of wins) {
      q.pane(o, -0.2, IRON, o.w > 2 ? 6 : 3, 1, 0.06, '#33403a');
      q.box(PLASTER, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.lo - 0.5, o.lo - 0.08, 0, 0.06);
    }
    q.box(ROUGH, 0, l, 0, 0.75, 0, 0.1);
    q.courses(PLASTER, l - 1.4, l + 0.02, 0.8, 7.4, 0, 0.08, 0.82, [], 0, 0.07);
    q.box(PLASTER, 0, l, 7.4, 7.6, 0, 0.1);
    q.run([[0, 0], [l, 0]], [[0.05, 8.2], [0.18, 8.35], [0.45, 8.5], [0.5, 8.7]], STONE);
    q.box(ROUGH, 0, l, 8.6, 8.72, -0.6, 0.48, true);
    q.box(PLASTER, 0.9, l - 1, 8.7, 9.35, -0.5, 0.05, true);
    // gable, the same on both faces
    const f = new Part();
    f.box(PLASTER, -2.0, 2.0, 9.35, 11.6, 0, 0.27);
    f.box(STONE, -1.05, 1.05, 9.5, 11.4, 0.27, 0.32);
    for (const s of [-1, 1]) {
      f.pilaster(STONE, s * 1.62, 0.7, 9.35, 11.6, 0.27, 0.12, 0.7);
      const o: Pt2[] = [[2.0, 9.35], [3.75, 9.35], [3.7, 9.75], [3.2, 9.8], [2.65, 10.3], [2.35, 11.1], [2.0, 11.2]];
      f.prism(PLASTER, s > 0 ? o : o.map(([x, y]): Pt2 => [-x, y]).reverse(), 0, 0.2);
      f.arc(STONE, s * 3.45, 9.75, 0.12, 0.42, 0, 0.32, 0, 2 * Math.PI, 24);
      f.arc(STONE, s * 2.3, 11.1, 0.08, 0.28, 0, 0.32, 0, 2 * Math.PI, 24);
    }
    const [half, rise] = [2.35, 0.95];
    const r = (half * half + rise * rise) / (2 * rise);
    const a = Math.asin(half / r);
    f.arc(STONE, 0, 11.6 + rise - r, r - 0.28, r + 0.06, 0, 0.6, Math.PI / 2 - a, Math.PI / 2 + a, 24);
    f.prism(PLASTER, range(9).map((i) => at(0, 11.6 + rise - r, r - 0.25, Math.PI / 2 - a + (2 * a * i) / 8)), 0, 0.27);
    for (const turn of [0, Math.PI]) q.add(f, c, 0, -0.22, turn);
    q.box(STONE, l - 1.25, l + 0.05, 8.7, 9.5, -1.0, 0.2, true);
    vase(q, l - 0.6, 9.5, -0.4, 2.3);
    q.box(STONE, -0.2, 0.9, 8.7, 9.3, -0.9, 0.2, true);
    vase(q, 0.35, 9.3, -0.35, 2.3);
  });
}

/** Goethegasse gate: x along the wall, +z to the city */
function gate(p: Part) {
  const q = new Part();
  const [w, d, top] = [4.05, GOETHE.depth, 9.1];
  const arch: Win = { x: 0, w: GOETHE.width, lo: 0, hi: 6.75, arch: true };
  for (const back of [false, true]) {
    const f = new Part();
    archWall(f, STONE, -w, w, 0, 8.2, [arch], 0, d / 2);
    archSurround(f, STONE, arch, 0, 0.36, 0.12, 0);
    f.box(STONE, -2.12, -1.62, 4.85, 5.12, 0, 0.2);
    f.box(STONE, 1.62, 2.12, 4.85, 5.12, 0, 0.2);
    f.prism(ROUGH, [[-0.22, 6.6], [0.22, 6.6], [0.36, 7.5], [-0.36, 7.5]], 0, 0.34);
    for (const s of [-1, 1]) {
      f.box(STONE, s * 2.85 - 0.6, s * 2.85 + 0.6, 0, 0.95, 0, 0.95);
      f.column(STONE, s * 2.85, 0.42, 0.95, 7.0, 0.42, 56, 0.55);
      f.box(STONE, s * 2.85 - 0.55, s * 2.85 + 0.55, 7.0, 8.2, 0, 0.85);
      f.box(STONE, s * (w - 0.35) - 0.35, s * (w - 0.35) + 0.35, 0, 8.2, 0, 0.14);
      f.box(STONE, s * 2.85 - 0.75, s * 2.85 + 0.75, 8.2, top - 0.05, 0, 1.15);
    }
    f.run([[-w, 0], [w, 0]], [[0.02, 7.2], [0.08, 7.25], [0.08, 7.75], [0.16, 7.8], [0.16, 8.2], [0.6, 8.6], [0.68, top - 0.1]], STONE);
    q.add(f, 0, 0, back ? -d : 0, back ? Math.PI : 0);
  }
  q.volume(block(-w - 0.3, w + 0.3, -d - 0.75, 0.75), top - 0.12, top, '#93b7a4', STONE);
  for (const s of [-1, 1]) q.on(s > 0 ? [w, 0] : [-w, -d], s > 0 ? [w, -d] : [-w, 0], (f, l) => f.flat(STONE, 0, l, 0, top - 0.1, 0));
  // wrought iron: tracery in the arch, both leaves standing open
  const z = -d / 2;
  for (const r of [0.5, 1.0, 1.55]) q.arc(BLACK, 0, 5.1, r - 0.04, r + 0.04, z - 0.04, z + 0.04, 0, Math.PI, 24);
  for (const i of range(9)) q.limb(BLACK, [...at(0, 5.1, 0.3, (i / 8) * Math.PI), z], [...at(0, 5.1, 1.6, (i / 8) * Math.PI), z], 0.035, 0.035, 4);
  for (const i of range(4)) for (const s of [-1, 1]) q.arc(BLACK, s * (0.3 + i * 0.36), 5.35 + (3 - i) * 0.24, 0.1, 0.16, z - 0.03, z + 0.03, 0, 2 * Math.PI, 24);
  q.box(BLACK, -1.65, 1.65, 4.75, 5.1, z - 0.08, z + 0.08, true);
  for (const s of [-1, 1]) q.on([s * GOETHE.hinge, z], [s * GOETHE.hinge, z - GOETHE.width / 2], (f) => {
    // The leaves are seen almost edge-on. Closed sections give the stiles,
    // rails and kick plates a back and a reveal from either approach.
    const iron = 'metal#303430';
    f.box(iron, 0.08, 1.52, 0.15, 0.86, -0.016, 0.016, true);
    for (const x of [0.04, 1.56]) f.box(iron, x - 0.04, x + 0.04, 0.14, 4.6, -0.05, 0.05, true);
    for (const y of [0.18, 0.86, 1.22, 4.19, 4.56]) f.box(iron, 0.08, 1.52, y - 0.04, y + 0.04, -0.038, 0.038, true);
    for (let i = 1; i < 10; i++) {
      const x = 0.08 + 0.144 * i;
      for (const [lo, hi] of [[0.9, 1.18], [1.26, 4.15], [4.23, 4.52]]) f.box(iron, x - 0.019, x + 0.019, lo, hi, -0.019, 0.019, true);
    }
    for (const y of [1.04, 4.375]) for (let i = 0; i < 10; i++)
      f.arc(iron, 0.152 + i * 0.144, y, 0.041, 0.057, -0.013, 0.013, 0, 2 * Math.PI, 12);
  });
  // on top: base of the eagle, two medallions, two vases with fruit
  q.box(STONE, -1.9, 1.9, top, top + 0.35, -d / 2 - 0.55, -d / 2 + 0.55, true);
  for (const s of [-1, 1]) {
    q.box(STONE, s * 2.85 - 0.42, s * 2.85 + 0.42, top, top + 0.3, -d / 2 - 0.3, -d / 2 + 0.3, true);
    const f = new Part();
    f.arc(STONE, 0, 0.78, 0, 0.52, 0, 0.12, 0, 2 * Math.PI, 28);
    carve(f, ROUGH, garland(0, 0.78, 0.4, 0.14, 0.06, 0, 2 * Math.PI, 14));
    for (const turn of [0, Math.PI]) q.add(f, s * 2.85, top, -d / 2, turn);
  }
  q.box(STONE, -w - 0.1, -w + 1.0, top, top + 0.45, -d / 2 - 0.55, -d / 2 + 0.55, true);
  vase(q, -w + 0.45, top + 0.45, -d / 2, 2.3);
  // the wall runs north-east to south-west
  q.volume(block(-w - 0.2, w + 0.2, -d - 1, 1), -RAISE - 0.1, 0.1, STONE, 'slab#cfc9ba');
  p.add(q, GOETHE.x, 0, GOETHE.z, GOETHE.yaw);

  // colonnade beside it, open to the garden, with coupled columns at its end
  p.volume([[74.0, 6.2], [74.85, 7.6], [76.9, 7.6], [77.5, 7.1], [77.6, 4.7], [76.2, 4.5]], -RAISE - 0.1, top - 0.6, STONE, STONE);
  const [x0, x1, z0, z1] = [74.85, 76.75, 5.4, 12];
  p.volume(block(x0, x1, z0, z1), 7.2, 8.2, STONE, STONE, [], STONE);
  p.run([[x0, z0], [x0, z1], [x1, z1], [x1, z0]], [[0.03, 7.2], [0.1, 7.7], [0.14, 8.2], [0.55, 8.6], [0.62, top - 0.05]], STONE);
  p.volume(block(x0 - 0.6, x1 + 0.6, z0, z1 + 0.6), top - 0.12, top, '#93b7a4', STONE);
  p.volume(block(x0 - 0.7, x1 + 0.7, z0, z1 + 0.7), -RAISE - 0.1, 0.02, STONE, 'slab#cfc9ba');
  const m = (x0 + x1) / 2;
  p.box(STONE, m - 0.65, m + 0.65, 0, 0.95, 9.5, 11.9, true);
  for (const v of [10.05, 11.3]) {
    p.column(STONE, m, v, 0.95, 7.2, 0.42, 56, 0.55);
    p.box(STONE, m - 0.4, m + 0.4, top, top + 0.5, v - 0.4, v + 0.4, true);
    vase(p, m, top + 0.5, v, 1.8, false);
    p.lathe(ROUGH, [[0.48, top + 1.94], [0.45, top + 2.02], [0.3, top + 2.16], [0.14, top + 2.26], [0.1, top + 2.34], [0.13, top + 2.42], [0, top + 2.54]], m, v, 20);
  }
  p.box(ROUGH, m - 0.25, m + 0.25, 0, 0.5, 7.6, 9.5, true);
  p.on([m, 9.5], [m, 7.6], (f, l) => f.railing(BLACK, 0, l, 0.5, 1.9, 0, 0.17, 0.05));
}

// ---------------------------------------------------------------- the back

function backside(p: Part) {
  backWall(p, -61, HALL - HALL_END, 8.4);
  backWall(p, HALL - HALL_END, HALL + HALL_END, 9.15);
  backWall(p, HALL + HALL_END, 36.1, 8.4);
  backWall(p, 42.9, 70.6, 8.55);
  // pedimented bay behind the south pavilion
  const [a, b, top, z] = [36.1, 42.9, 8.5, BACK - 0.12];
  const m = (a + b) / 2;
  p.on([b, z], [a, z], (q, l) => {
    const c = l / 2;
    q.flat(PLASTER, 0, l, 0, top, 0);
    q.prism(PLASTER, [[0, top], [l, top], [c, top + 2.4]], -0.2, 0);
    for (const x of [0, l - 0.95]) q.courses(PLASTER, x, x + 0.95, 0.75, top - 0.35, 0, 0.09, 0.56, [], 0, 0.06);
    q.box(ROUGH, 0, l, 0, 0.75, 0, 0.12);
    q.box(PLASTER, 0.95, l - 0.95, 5.9, 6.0, 0, 0.05);
    q.arc('#e4dfd2', c, 8.0, 0.95, 1.2, 0, 0.1, 0, 2 * Math.PI, 16);
    q.prism(STONE, [[c - 0.2, 9.05], [c + 0.2, 9.05], [c + 0.3, 9.7], [c - 0.3, 9.7]], 0, 0.18);
    for (const s of [-1, 1]) {
      const o: Pt2[] = [[c + s * (c + 0.45), top - 0.1], [c + s * (c + 0.45), top + 0.25], [c, top + 2.85], [c, top + 2.4]];
      q.prism(ROUGH, s > 0 ? o : o.reverse(), 0, 0.32);
      const e: Pt2[] = [[c + s * (c + 0.5), top + 0.25], [c + s * (c + 0.5), top + 0.35], [c, top + 2.97], [c, top + 2.85]];
      q.prism(COPPER_DARK, s > 0 ? e : e.reverse(), -0.2, 0.4);
      q.box(ROUGH, s > 0 ? l - 1.05 : -0.1, s > 0 ? l + 0.1 : 1.05, top - 0.35, top - 0.1, 0, 0.3);
    }
  });
  for (const s of [-1, 1]) {
    const e = m + s * 3.45;
    const roof: V3[] = [[e, top + 0.2, z], [e, top + 0.2, -6.1], [m, top + 2.7, -6.1], [m, top + 2.7, z]];
    p.quad(COPPER, ...((s > 0 ? [...roof].reverse() : [...roof]) as [V3, V3, V3, V3]));
    p.box(STONE, m + s * 3.1 - 0.35, m + s * 3.1 + 0.35, 9.3, 10.35, -6.75, -6.1, true);
    p.ball(STONE, [m + s * 3.1, 10.62, -6.4], 0.28, 16);
  }
  // copper roof falling away behind the Schmetterlinghaus, and the slate gable of the link to the court
  const [n0, n1, zb] = [NORTH - 3.4, -70.2, -12.6];
  p.quad(COPPER, [n1, 6.4, zb], [n0, 6.4, zb], [n0, 10.6, -6.2], [n1, 10.6, -6.2]);
  p.on([n0, zb], [n0, -6.2], (q, l) => {
    q.flat(PLASTER, 0, l, 0, 6.3, 0);
    q.tri(PLASTER, [0, 6.3, 0], [l, 6.3, 0], [l, 10.5, 0]);
  });
  // Stop the slate roofs outside the greenhouse. The old gable crossed
  // the entire plaster cove and showed its underside over the end window.
  p.quad(SHEET, [n1, 6.4, zb], [n1, 6.4, BACK], [-65.6, 10.8, BACK], [-65.6, 10.8, zb]);
  p.quad(SHEET, [-61, 6.4, BACK], [-61, 6.4, zb], [-65.6, 10.8, zb], [-65.6, 10.8, BACK]);
  p.tri(SHEET, [n1, 6.4, BACK], [-61, 6.4, BACK], [-65.6, 10.8, BACK]);
  p.on([-61, zb], [n0, zb], (q, l) => {
    q.flat(PLASTER, 0, l, 0, 6.3, 0);
    q.tri(PLASTER, [0, 6.3, 0], [l - (n1 - n0), 6.3, 0], [4.6, 10.7, 0]);
  });
  p.on([-61, BACK], [-61, zb], (q, l) => q.flat(PLASTER, 0, l, 0, 6.4, 0));
}

/** The five linked shades along the portico hang from cantilever arms.
 * Smaller free-standing umbrellas continue along both wings. The canvas
 * dips between ribs and the doubled hem follows the dip down each edge. */
function canvas(p: Part, x: number, z: number, w: number, d: number, eave: number, rake = 0) {
  const fabric = 'cotton#e6d8bc', seam = 'cotton#c9b896', arm = 'metal#756e60';
  const peak: V3 = [x, eave + 0.54 + rake * .5, z];
  const corners: Pt2[] = [[-w, d], [w, d], [w, -d], [-w, -d]];
  for (let i = 0; i < 4; i++) {
    const [a, b] = corners[i], [c, f] = corners[(i + 1) % 4];
    const edge = (t: number, drop = 0): V3 => {
      const fold = Math.sin(Math.PI * 2 * t) ** 2;
      const v = (b + (f - b) * t) / 2;
      return [x + (a + (c - a) * t) / 2, eave + rake * (.5 - v / d) - 0.061 * fold - drop, z + v];
    };
    for (let j = 0; j < 12; j++) {
      const u = j / 12, v = (j + 1) / 12;
      const shade = [0.86, 0.96, 1, 0.98, 0.96, 0.89][j % 6];
      p.tri(fabric, edge(u), edge(v), peak, shade);
      p.quad(fabric, edge(u, 0.121), edge(v, 0.121), edge(v), edge(u), shade);
      p.quad(seam, edge(u, 0.134), edge(v, 0.134), edge(v, 0.121), edge(u, 0.121));
    }
    for (const t of [0, 0.5]) {
      const [u, h, v] = edge(t);
      p.limb(arm, [x, peak[1] - 0.036, z], [u, h - 0.015, v], 0.018, 0.011, 6);
      p.limb(seam, peak, [u, h, v], 0.008, 0.007, 4);
    }
  }
  p.lathe(arm, [[0.065, peak[1] - 0.075], [0.065, peak[1] + 0.015], [0, peak[1] + 0.047]], x, z, 10);
}

function cafe(p: Part) {
  const steel = 'metal#99978e';
  const furniture = new Part();
  for (const { x, z, k, chairs } of tables) {
    const chair = ['oak#c48d58', 'oak#ba7f4b', 'oak#d1a06a'][k % 3];
    furniture.lathe('oak#cb955d', [[0, 0.714], [0.452, 0.714], [0.452, 0.76], [0, 0.76]], x, z, 24);
    furniture.lathe('metal#bca989', [[0.45, 0.714], [0.461, 0.722], [0.461, 0.754], [0.451, 0.76]], x, z, 24);
    furniture.lathe(steel, [[0.28, 0], [0.28, 0.03], [0.055, 0.08], [0.044, 0.72]], x, z, 10);
    for (const seat of chairs) {
      const q = new Part();
      for (let n = 0; n < 4; n++) {
        const start = -0.22 + n * 0.106;
        q.box(chair, -0.22, 0.22, 0.433, 0.46, start, start + 0.098, true);
      }
      for (const s of [-1, 1]) {
        const u = s * 0.222;
        q.limb(steel, [u, 0, 0.25], [u, 0.45, 0.15], 0.018, 0.018, 5);
        q.limb(steel, [u, 0, -0.24], [u, 0.65, -0.14], 0.018, 0.018, 5);
        q.limb(steel, [u, 0.65, -0.15], [u, 0.65, 0.195], 0.016, 0.016, 6);
        q.box(chair, u - 0.022, u + 0.022, 0.657, 0.674, -0.15, 0.172, true);
        q.limb(steel, [u, 0.44, 0.15], [u, 0.88, 0.24], 0.018, 0.018, 5);
      }
      for (const y of [0.56, 0.67, 0.78]) {
        const v = 0.15 + (y - 0.44) * 0.2;
        q.box(chair, -0.22, 0.22, y, y + 0.095, v - 0.012, v + 0.012, true);
      }
      furniture.add(q, seat.x, 0, seat.z, seat.a);
    }
  }
  for (const { x, z } of umbrellas) {
    canvas(furniture, x, z, 4.7, 3.55, 2.45);
    furniture.limb(steel, [x, 0, z], [x, 2.95, z], 0.037, 0.033, 10);
  }
  for (const [i, { x, z }] of masts.entries()) {
    const finish = 'metal#625f57';
    const front = 12.85, centre = (front + z) / 2;
    furniture.lathe(finish, [[0.094, 0], [0.094, 0.027], [0.065, 0.04], [0.06, 0.21],
      [0.044, 0.23], [0.04, 3.06], [0.052, 3.08], [0.052, 3.17], [0, 3.18]], x, z, 12);
    furniture.limb(finish, [x, 3.09, z], [x, 2.52, front], 0.036, 0.028, 10);
    furniture.limb(finish, [x, 2.38, z], [x, 2.97, z + 1.24], 0.019, 0.019, 8);
    const next = masts[i + 1];
    if (!next) continue;
    const mid = (x + next.x) / 2;
    furniture.limb(finish, [x, 2.805, centre], [next.x, 2.805, centre], 0.029, 0.029, 8);
    furniture.limb(finish, [mid, 2.805, centre], [mid, 3.37, centre], 0.033, 0.03, 8);
    canvas(furniture, mid, centre, next.x - x - 0.11, front - z, 2.59, 0.57);
  }
  tubs.forEach(({ x, z }, i) => tubPalm(furniture, x, z, i * 1.9));
  p.add(furniture, 0, PAVING, 0);

  // Tapered, square lanterns on the balustrade side of the promenade.
  for (const { x, z } of lamps) {
    const black = 'metal#333434';
    p.lathe(black, [[0.18, 0.145], [0.18, 0.23], [0.12, 0.28], [0.1, 0.79], [0.13, 0.83], [0.055, 0.92], [0.046, 2.94], [0.11, 3.04], [0.08, 3.15]], x, z, 10);
    p.lathe('glow#e6dcbf', [[0.19, 3.15], [0.32, 3.95]], x, z, 4, Math.PI / 4, Math.PI * 2.25);
    p.lathe(black, [[0.09, 3.1], [0.22, 3.13], [0.22, 3.17], [0, 3.17]], x, z, 4, Math.PI / 4, Math.PI * 2.25);
    p.lathe(black, [[0, 3.93], [0.36, 3.93], [0.36, 3.98], [0.045, 4.1], [0, 4.22]], x, z, 4, Math.PI / 4, Math.PI * 2.25);
    for (const s of [-1, 1]) for (const t of [-1, 1])
      p.limb(black, [x + s * 0.13, 3.13, z + t * 0.13], [x + s * 0.25, 4.05, z + t * 0.25], 0.021, 0.018, 5);
  }
}

// ---------------------------------------------------------------- the terrace

/** the street below the terrace */
const G = -RAISE;
const local = (world: number) => world - TOP + PAVING;
const SAND = 'slab#b3a689';
const SAND_ROUGH = 'sandstone#a8956e';
const BRICK = 'slab#8f5646';
const GRANITE = 'granite#a7a59e';
const FLAG = '#b9b5a9';
const TURF = '#697f45';
const STAIR_X = (s: number, u: number) => HALL + s * u;

/** wall between two sloping lines, t thick, all sides and the top */
function leaning(p: Part, m: Mat, a: Pt2, b: Pt2, lo: Pt2, hi: Pt2, t: number) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, nz] = [(-(b[1] - a[1]) / l) * (t / 2), ((b[0] - a[0]) / l) * (t / 2)];
  const v = (c: Pt2, s: number, y: number): V3 => [c[0] + s * nx, y, c[1] + s * nz];
  p.quad(m, v(a, 1, lo[0]), v(b, 1, lo[1]), v(b, 1, hi[1]), v(a, 1, hi[0]));
  p.quad(m, v(b, -1, lo[1]), v(a, -1, lo[0]), v(a, -1, hi[0]), v(b, -1, hi[1]));
  p.quad(m, v(a, 1, hi[0]), v(b, 1, hi[1]), v(b, -1, hi[1]), v(a, -1, hi[0]));
  p.quad(m, v(b, 1, lo[1]), v(b, -1, lo[1]), v(b, -1, hi[1]), v(b, 1, hi[1]));
  p.quad(m, v(a, -1, lo[0]), v(a, 1, lo[0]), v(a, 1, hi[0]), v(a, -1, hi[0]));
}

/** balustrade; `level` is the height of the ground at each point */
function rail(p: Part, pts: Pt2[], level = pts.map(() => 0.1)) {
  for (let i = 0; i + 1 < pts.length; i++) {
    const q = new Part();
    const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
    const n = Math.max(2, Math.round(l / 0.46));
    q.box(STONE, 0, l, 0, 0.16, -0.14, 0.14, true);
    q.box(STONE, 0, l, 0.8, 0.98, -0.19, 0.19, true);
    for (const k of range(n)) q.lathe(STONE, [[0.13, 0.16], [0.07, 0.8]], ((k + 0.5) * l) / n, 0, 4);
    for (let k = 0; k < q.pos.length; k += 3) q.pos[k + 1] += level[i] + ((level[i + 1] - level[i]) * q.pos[k]) / l;
    p.on(pts[i], pts[i + 1], (o) => o.add(q, 0, 0, 0));
  }
}

/** broad pier with scrolls and a basket of fruit */
function pier(p: Part, x: number, z: number) {
  p.box(STONE, x - 0.75, x + 0.75, 0, 1.15, z - 0.35, z + 0.5, true);
  p.box(STONE, x - 0.88, x + 0.88, 1.15, 1.32, z - 0.45, z + 0.6, true);
  for (const s of [-1, 1]) {
    p.box(STONE, x + s * 1.25 - 0.5, x + s * 1.25 + 0.5, 0, 1.08, z - 0.2, z + 0.4, true);
    p.arc(STONE, x + s * 1.12, 1.3, 0.1, 0.3, z - 0.2, z + 0.4, 0, 2 * Math.PI, 24);
  }
  p.lathe(STONE, [[0.22, 1.32], [0.18, 1.5], [0.42, 1.75], [0.46, 1.95]], x, z + 0.05, 20);
  carve(p, ROUGH, fruit(x, 1.9, z + 0.05, 0.56), 1);
}
function post(p: Part, x: number, z: number, y: number, h = 1.18) {
  p.box(STONE, x - 0.38, x + 0.38, y, y + h, z - 0.38, z + 0.38, true);
  p.box(STONE, x - 0.46, x + 0.46, y + h, y + h + 0.14, z - 0.46, z + 0.46, true);
}

type Panel = 'brick' | 'windows' | 'door';
/** garden wall from a to b: granite foot, brick between sandstone pilasters, stone cornice */
function gardenWall(p: Part, a: Pt2, b: Pt2, panels: Panel[]) {
  p.on(a, b, (q, l) => {
    const [z, foot, top] = [0.22, G + 0.42, -0.3];
    q.box(GRANITE, 0, l, G - 0.1, foot, 0, 0.34);
    q.flat(SAND, 0, l, foot, top, z);
    q.box(STONE, 0, l, top, -0.12, 0, 0.3);
    q.box(STONE, 0, l, -0.12, 0.1, 0, 0.42);
    const w = l / panels.length;
    panels.forEach((kind, i) => {
      const [x0, x1] = [w * i + 0.32, w * (i + 1) - 0.32];
      q.flat(BRICK, x0, x1, foot, top - 0.12, z + 0.02);
      q.courses(SAND_ROUGH, w * i - (i ? 0.32 : 0), x0, foot, top, z, 0.1, 0.5, [], 0, 0.12);
      if (kind === 'windows') for (const k of range(3)) {
        const o = (x1 - x0 - 0.35) / 3;
        const c = x0 + 0.35 + o * k;
        q.flat('#2f2e2b', c, c + o - 0.35, foot + 0.12, top - 0.42, z + 0.04);
        q.flat('#59524a', c + (o - 0.35) / 2 - 0.04, c + (o - 0.35) / 2 + 0.04, foot + 0.12, top - 0.42, z + 0.05);
      }
      if (kind === 'door') {
        const c = (x0 + x1) / 2;
        q.flat('#33312d', c - 0.85, c + 0.85, G, G + 2.05, z + 0.13);
        q.box(SAND_ROUGH, c - 1.05, c + 1.05, G + 2.05, G + 2.25, 0, z + 0.12);
      }
    });
  });
}

/** rock-faced bay under a pier, a vase in its niche */
function nicheBay(p: Part, x: number) {
  p.on([x - 1.75, 18.7], [x + 1.75, 18.7], (q) => {
    const [foot, top] = [G + 0.42, -0.3];
    q.box(GRANITE, 0, 3.5, G - 0.1, foot, 0, 0.62);
    archWall(q, SAND, 0, 3.5, foot, top, [{ x: 1.75, w: 1.3, lo: foot, hi: top - 0.2, arch: true }], 0.5, 0.26);
    q.flat('#8d7c60', 1.0, 2.5, foot, top, 0.245);
    for (const s of [0, 2.5]) q.courses(SAND_ROUGH, s, s + 1, foot, top, 0.5, 0.13, 0.46, [], 0, 0.16);
    q.box(STONE, 0, 3.5, top, 0.1, 0, 0.66);
    q.box(STONE, 1.42, 2.08, G, foot + 0.3, 0.3, 0.98);
    vase(q, 1.75, foot + 0.3, 0.64, 1.25, false);
  });
  for (const s of [-1, 1]) p.on([x + s * 1.75, s > 0 ? 19.2 : 18.7], [x + s * 1.75, s > 0 ? 18.7 : 19.2], (q, l) => q.flat(SAND, 0, l, G, 0, 0));
}

/** Burggarten 028. Ashlar courses end against the white inclined string in
 * horizontal steps. Work in a local frame with the garden on the +z side. */
function fountainCheek(p: Part, len: number, left: number, right: number) {
  const fromLeft = left > right, sign = fromLeft ? 1 : -1;
  const x = (d: number) => fromLeft ? d : len - d;
  const upper = Math.max(left, right), fall = Math.abs(left - right) / len;
  const colors = ['#978871', '#a4947f', '#a49b87', '#867760', '#967f6b', '#928674'];
  const height = 0.243;
  let previous = len;
  for (let j = 0; j < 13; j++) {
    const y = G + 0.404 + j * height;
    const stop = Math.max(0, Math.min(len, (upper - 0.335 - y) / fall));
    // Horizontal skewbacks carry the pitched string. The pale stepped
    // returns sit just behind the faces of the ochre blocks.
    if (previous - stop > 0.002) {
      const l = Math.min(x(stop), x(previous)), r = Math.max(x(stop), x(previous));
      p.box(STONE, l, r, y, y + height * 2.3, 0.185, 0.234, true);
      p.box('#938878', l, r, y - 0.015, y, 0.191, 0.239);
    }
    previous = stop;
    if (stop <= 0.085) break;
    for (let a = 0, i = 0; a < stop; i++) {
      const seed = (i * 31 + j * 23 + sign * 7) * 0.89;
      const w = (i === 0 && j % 2 ? 0.38 : 0.78) + 0.169 * Math.sin(seed);
      const b = a + w > stop - 0.25 ? stop : a + w;
      const lo = Math.min(x(a), x(b)), hi = Math.max(x(a), x(b));
      const z = 0.231 + 0.006 * Math.cos(seed);
      const material = 'limestone' + colors[(i * 5 + j * 7 + Math.floor(2 + Math.sin(seed))) % colors.length];
      const l = lo + 0.007, r = hi - 0.007;
      p.box('#6d6254', l, r, y + 0.006, y + height - 0.005, 0.172, z - 0.012, true);
      const point = (i: number, k: number): V3 => [l + (r - l) * i / 4,
        y + 0.006 + (height - 0.011) * k / 2 + 0.003 * Math.cos(i * 31 + seed),
        z + 0.003 * Math.sin(167.7 * Math.sin(21 * i + k * 47 + seed))];
      for (let n = 0; n < 4; n++) for (let v = 0; v < 2; v++)
        p.quad(material, point(n, v), point(n + 1, v), point(n + 1, v + 1), point(n, v + 1),
          0.72 + 0.27 * Math.min(1, j * 0.4) + 0.019 * Math.sin(seed + n * 51 + v));
      a = b;
    }
  }
  // Small tufts rooted in damp joints at the granite foot.
  p.detail(0.06, () => {
    for (const u of [0.24, 1.56, 2.21, 4.75, 5.13]) for (let k = 0; k < 13; k++) {
      const a = 4.81 * k + u, dx = Math.cos(a) * 0.116;
      const y = G + 0.019, z = 0.295 + 0.04 * Math.sin(a);
      const root: V3 = [x(u) + dx * 0.31, y, z];
      const tip: V3 = [x(u) + dx, y + 0.085 + 0.054 * Math.sin(a * 3), z + 0.07];
      const mid: V3 = [root[0] + dx * 0.46, y + 0.058, z + 0.043];
      const m = k % 2 ? '#61723a' : '#445335';
      p.limb(m, root, mid, 0.005, 0.016, 4);
      p.limb(m, mid, tip, 0.016, 0.001, 4);
    }
  });
  // A beaded sill and pairs of opposed volutes. Each scroll has a recessed
  // eye, a growing roll and a tail following the rake of the coping.
  const edge = (d: number, h: number, z: number): V3 => [x(d), upper - d * fall + h, z];
  for (const h of [0.154, 0.79]) p.limb(STONE, edge(0, h, 0.238), edge(len, h, 0.238), 0.038, 0.038, 8);
  const count = 4;
  for (let j = 0; j < count; j++) {
    const d = (j + 0.5) * len / count;
    const coil = (t: number): V3 => {
      const a = Math.PI * (0.55 + 2 * t), r = 0.05 + 0.226 * t;
      return [x(d + r * Math.cos(a)), upper - fall * d + 1.12 + r * Math.sin(a), 0.218];
    };
    const end = coil(1);
    const draw = (u: V3, v: V3, t: number) => {
      const shift = (a: V3, z: number, dy = 0): V3 => [a[0], a[1] + dy, z];
      p.quad(STONE, shift(u, -0.17), shift(v, -0.17), shift(v, 0.21), shift(u, 0.21));
      const foot = (a: V3) => edge((a[0] - x(0)) * sign, 0.89, 0.21);
      if (t > 1) {
        if (sign < 0) p.quad(STONE, foot(u), foot(v), shift(v, 0.21), shift(u, 0.21));
        else p.quad(STONE, foot(v), foot(u), shift(u, 0.21), shift(v, 0.21));
      }
      const r = 0.024 + Math.min(t, 1) * 0.024;
      p.limb(STONE, u, v, r, r, 6);
    };
    p.arc(ROUGH, x(d), upper - fall * d + 1.12, 0, 0.239, -0.17, 0.208, 0, 2 * Math.PI, 26, true);
    for (let k = 0; k < 32; k++) draw(coil(k / 32), coil((k + 1) / 32), k / 32);
    let previous = end;
    for (let k = 1; k <= 12; k++) {
      const t = k / 12;
      const q = edge(d + (end[0] - x(d)) * sign - 0.7 * t,
        1.383 - 0.29 * t - 0.08 * Math.sin(t * Math.PI), 0.218);
      draw(previous, q, 1 + t);
      previous = q;
    }
    p.limb(STONE, previous, [previous[0], previous[1], -0.17], 0.099, 0.099, 12);
  }
}

/** one of the two stairs beside the fountain: down along the wall, round the corner landing, on to the garden */
function stair(p: Part, s: -1 | 1) {
  const S = STAIR;
  const rise = (PAVING + RAISE) / (S.steps[0] + S.steps[1]);
  const land = local(LANDING);
  const X = (u: number) => STAIR_X(s, u);
  const face = (m: Mat, a: V3, b: V3, c: V3, d: V3) => (s > 0 ? p.quad(m, a, b, c, d) : p.quad(m, b, a, d, c));
  const [run0, run1] = [(S.corner - S.start) / S.steps[0], (S.foot - S.wall) / S.steps[1]];
  for (const k of range(S.steps[0])) {
    const [y, u] = [PAVING - k * rise, S.start + k * run0];
    face('#c2bdb0', [X(u), y - rise, S.wall], [X(u), y - rise, S.front], [X(u), y, S.front], [X(u), y, S.wall]);
    face('#dcd8cd', [X(u), y - rise, S.wall], [X(u + run0), y - rise, S.wall], [X(u + run0), y - rise, S.front], [X(u), y - rise, S.front]);
  }
  const [in0, out0] = [Math.min(X(S.corner), X(S.outer)), Math.max(X(S.corner), X(S.outer))];
  p.volume(block(in0, out0, S.front, S.wall), G - 0.1, land, FLAG, SAND);
  for (const k of range(S.steps[1])) {
    const [y, z] = [land - k * rise, S.wall + k * run1];
    p.flat('#c2bdb0', in0, out0, y - rise, y, z);
    if (k < S.steps[1] - 1) p.quad('#dcd8cd', [in0, y - rise, z + run1], [out0, y - rise, z + run1], [out0, y - rise, z], [in0, y - rise, z]);
  }

  // walls beside the flights: masonry below, white string and parapet above, scrolls on the coping
  const cheek = (a: Pt2, b: Pt2, ya: number, yb: number, below: Mat) => {
    leaning(p, below, a, b, [G - 0.1, G - 0.1], [Math.max(G, ya - 0.3), Math.max(G, yb - 0.3)], 0.36);
    leaning(p, GRANITE, a, b, [G - 0.1, G - 0.1], [G + 0.4, G + 0.4], 0.5);
    leaning(p, STONE, a, b, [Math.max(G, ya - 0.3), Math.max(G, yb - 0.3)], [ya + 0.82, yb + 0.82], 0.42);
    leaning(p, STONE, a, b, [ya + 0.82, yb + 0.82], [ya + 0.96, yb + 0.96], 0.56);
    if (ya === yb) return;
    const horizontal = Math.abs(b[0] - a[0]) > 0.1;
    const forward = horizontal ? b[0] > a[0] : a[0] > HALL;
    const [l, r] = forward ? [a, b] : [b, a];
    p.on(l, r, (q, len) => {
      if (horizontal) fountainCheek(q, len, forward ? ya : yb, forward ? yb : ya);
      else {
        for (const k of [0.12, 0.45, 0.78]) {
          const t = forward ? k : 1 - k;
          const y = ya + (yb - ya) * k + 1.0;
          q.arc(STONE, len * t, y, 0.08, 0.3, -0.24, 0.24, 0, 2 * Math.PI, 24);
          q.prism(STONE, tail(len * t, y, forward ? 1 : -1), -0.2, 0.2);
        }
      }
    });
  };
  cheek([X(3.09), S.wall], [X(S.corner), S.wall], PAVING, land, SAND);
  cheek([X(S.corner), S.wall], [X(S.corner), S.foot], land, G, SAND);
  cheek([X(S.outer), S.front + 0.2], [X(S.outer), S.wall], land, land, '#c9c3b4');
  cheek([X(S.outer), S.wall], [X(S.outer), S.foot], land, G, '#c9c3b4');
  post(p, X(S.corner), S.wall, land, 1.0);
  for (const u of [S.corner, S.outer]) post(p, X(u), S.foot, G, 0.95);
}
/** tail of a scroll running up the coping from (x, y), towards -x or +x */
const tail = (x: number, y: number, s: number): Pt2[] => {
  const o: Pt2[] = [[0, -0.1], [0, 0.3], [-0.5, 0.42], [-1.0, 0.5], [-1.0, 0.1]].map(([a, b]) => [x + s * a, y + b]);
  return s > 0 ? o : o.reverse();
};

/** ground that falls from the terrace to the level of the map */
function slopes(p: Part) {
  const at = (x: number, z: number): V3 => [x, local(slopeLevel(x, z)), z];
  const road = FLAG;
  // to the Heldenplatz: straight before the terrace's end, fanning out at both corners
  const [cx, z0] = CORNER;
  const z1 = STAIR.front;
  const far = SLOPE;
  p.quad(road, at(cx - far, z1), at(cx, z1), at(cx, z0), at(cx - far, z0));
  for (const i of range(8)) {
    const [a, b] = [(i / 8) * (Math.PI / 2), ((i + 1) / 8) * (Math.PI / 2)];
    const rim = (z: number, s: number, t: number) => at(cx - Math.cos(t) * far, z + s * Math.sin(t) * far);
    for (const [z, s] of [[z1, 1], [z0, -1]]) p.up(road, at(cx, z), rim(z, s, a), rim(z, s, b));
  }
  const line: Pt2[] = [[WEST[0][0], z1 + far], ...WEST];
  line.slice(1).forEach(([x, z], i) => p.quad(road, at(cx, line[i][1]), at(...line[i]), at(x, z), at(cx, z)));
  WEST.slice(1).forEach((b, i) => {
    const a = WEST[i];
    p.on(a, b, (q, l) => {
      const [ya, yb] = [at(...a)[1], at(...b)[1]];
      q.quad(SAND, [0, G - 0.1, 0.2], [l, G - 0.1, 0.2], [l, yb - 0.2, 0.2], [0, ya - 0.2, 0.2]);
      q.quad(STONE, [0, ya - 0.2, 0.3], [l, yb - 0.2, 0.3], [l, yb + 0.02, 0.3], [0, ya + 0.02, 0.3]);
      q.quad(STONE, [0, ya + 0.02, 0.3], [l, yb + 0.02, 0.3], [l, yb + 0.02, 0], [0, ya + 0.02, 0]);
    });
  });
  rail(p, WEST, WEST.map((c) => at(...c)[1]));
  for (const c of [WEST[0], WEST[1], WEST[3]]) post(p, c[0], c[1], at(...c)[1] - 0.1);

  // grass bank at the south-east end
  BANK.slice(1).forEach((b, i) => p.quad(TURF, [BANK_FOOT[i][0], G - 0.1, BANK_FOOT[i][1]], [BANK_FOOT[i + 1][0], G - 0.1, BANK_FOOT[i + 1][1]], [b[0], PAVING, b[1]], [BANK[i][0], PAVING, BANK[i][1]]));

  RAMPS.forEach((r, which) => {
    const [dx, dz] = [r.to[0] - r.from[0], r.to[1] - r.from[1]];
    const l = Math.hypot(dx, dz);
    const edge = (t: number, d: number): Pt2 => [r.from[0] + dx * t - (dz / l) * d, r.from[1] + dz * t + (dx / l) * d];
    const n = 8;
    const w = r.half + 0.3;
    for (const i of range(n)) {
      const [t0, t1] = [i / n, (i + 1) / n];
      const [y0, y1] = [local(rampLevel(t0)), local(rampLevel(t1))];
      const v = (t: number, d: number, y: number): V3 => [edge(t, d)[0], y, edge(t, d)[1]];
      p.quad(which ? road : '#cdbb97', v(t0, -w, y0), v(t0, w, y0), v(t1, w, y1), v(t1, -w, y1));
      if (which) continue;
      for (const s of [-1, 1]) {
        const o = [v(t0, s * w, y0), v(t1, s * w, y1), v(t1, s * (w + (y1 - G) * 1.15 + 0.1), G - 0.1), v(t0, s * (w + (y0 - G) * 1.15 + 0.1), G - 0.1)] as [V3, V3, V3, V3];
        if (s > 0) o.reverse();
        p.quad(TURF, ...o);
      }
    }
    if (which) for (const s of [-1, 1]) {
      const [a, b] = [edge(0, s * w), edge(0.88, s * w)];
      const [ya, yb] = [local(rampLevel(0)), local(rampLevel(0.88))];
      leaning(p, 'slab#cfc9ba', a, b, [G - 0.1, G - 0.1], [ya + 0.3, yb + 0.3], 0.34);
      leaning(p, STONE, a, b, [ya + 0.3, yb + 0.3], [ya + 0.44, yb + 0.44], 0.48);
    }
  });
}

/** masonry under the building, down to the streets behind it and beside it */
function base(p: Part) {
  const ring: Pt2[] = [[-77.55, 1], [70.75, 1], [70.75, -9.95], [43.05, -9.95], [43.05, -10.08], [35.95, -10.08], [35.95, -9.95], [-60.85, -9.95], [-60.85, -12.7], [-76.8, -12.7], [-76.8, -6.2], [-77.55, -6.2]];
  p.volume(ring, G - 0.1, -0.02, STONE, 'slab#cfc9ba');
  const back = ring.slice(1, 9);
  p.run(back, [[0, G - 0.1], [0.14, G - 0.1], [0.14, G + 0.5], [0, G + 0.6]], ROUGH);
  p.run(back, [[0, -0.26], [0.12, -0.2], [0.12, 0], [0, 0.03]], STONE);
}

/** Burggarten 028. The projection of the four vermiculated courses is
 * already in the surveyed fountain. The broken lower lips are thin enough
 * to disappear in the scan, so give each one its own relief strip here. */
function grotto(p: Part) {
  const z = 21.8243;
  const q = new Part();
  for (const s of [-1, 1]) {
    for (const y of [0.64, 1.22, 1.8, 2.38]) {
      const w = 1.736;
      const edge = (i: number): [V3, V3, V3] => {
        const u = i / 64, x = s * (1.705 + u * w);
        const grain = Math.sin(59.31 * Math.sin(i * 95 + 73 * y + s));
        const h = 0.088 + 0.057 * grain + 0.029 * Math.cos(i * 22.5);
        const d = 0.098 + 0.025 * grain;
        return [[x, y + 0.177, 0.052], [x, y + 0.115, d], [x, y + 0.08 - h, d - 0.011]];
      };
      let last = edge(0);
      for (const i of range(64)) {
        const next = edge(i + 1), [a, b] = s > 0 ? [last, next] : [next, last];
        for (let j = 1; j <= 2; j++) q.quad(j === 1 ? 'limestone#9f927d' : 'limestone#786c5c', a[j], b[j], b[j - 1], a[j - 1], 0.91 + 0.09 * Math.sin(i * 8 + y));
        last = next;
      }
    }
    // Ribbed scallops radiate from the springing of the arch.
    for (const i of range(3)) {
      const a = 0.115 + i * 0.274;
      const root: V3 = [s * 1.29 * Math.cos(a), 0.88 + 1.29 * Math.sin(a), 0.086];
      for (let j = -3; j <= 3; j++) {
        const t = a + j * 0.024, r = 1.55 - 0.007 * j * j;
        q.limb('#cbb996', root, [s * r * Math.cos(t), 0.88 + r * Math.sin(t), 0.131], 0.008, 0.021, 6);
      }
    }
  }
  // Angular river stones heaped behind the spillway, leaving the lip clear.
  for (let i = 0; i < 39; i++) {
    const a = Math.sin(i * 43.27), b = Math.cos(i * 9.81), k = Math.sin(i * 7.14);
    const x = a * 1.05, y = 1.112 + 0.088 * (1 - a * a) + 0.027 * k;
    const r = 0.06 + 0.036 * b;
    q.limb(['#776757', '#9c8a6d', '#b3a99e', '#837464'][i % 4], [x, y - 0.073, 0.31 + 0.26 * b],
      [x + 0.047 * k, y + 0.039, 0.33 + 0.26 * b], r * 1.28, r * 0.73, 6);
  }
  // Rolled inner lip of the pool, just above the water plane at 20 cm.
  const edge = range(65).map((i): Pt2 => [2.69 * Math.cos(i * Math.PI / 64), 0.15 + 2.50 * Math.sin(i * Math.PI / 64)]);
  q.run(edge, [[-0.073, 0.234], [-0.055, 0.263], [-0.025, 0.277], [0.035, 0.277], [0.067, 0.259], [0.087, 0.229]], '#bab8ac');
  p.add(q, HALL, G, z, 0);
}

function terrace(p: Part) {
  grotto(p);
  const S = STAIR;
  p.volume(LEVEL, G - 0.1, PAVING, FLAG, SAND);
  // the landing reaches the slab of the fountain's balcony
  p.volume([[STAIR_X(-1, S.start), S.front], [STAIR_X(-1, S.start), S.wall], [STAIR_X(-1, 3.09), S.wall], [STAIR_X(-1, 3.09), 20.97], [STAIR_X(1, 3.09), 20.97], [STAIR_X(1, 3.09), S.wall], [STAIR_X(1, S.start), S.wall], [STAIR_X(1, S.start), S.front]], G - 0.1, PAVING, FLAG, SAND);
  p.volume([[-62, 16.3], [-62, 18.6], [47.2, 18.6], [47.2, 16.3]], 0.12, 0.145, 'slab#c9c5b8', null);
  // Patched asphalt in the court round the pool.
  p.volume([[STAIR_X(-1, S.corner), S.wall], [STAIR_X(-1, S.corner), S.foot - 0.6], [STAIR_X(-1, S.outer), S.foot - 0.6], [STAIR_X(-1, S.outer), 31.4], [STAIR_X(1, S.outer), 31.4], [STAIR_X(1, S.outer), S.foot - 0.6], [STAIR_X(1, S.corner), S.foot - 0.6], [STAIR_X(1, S.corner), S.wall]], G - 0.1, G + 0.015, '#868784', null);

  for (let j = 0; j < 11; j++) {
    const a = j * 0.263 + 0.16;
    const x = HALL + 4.14 * Math.cos(a), z = 21.84 + 3.78 * Math.sin(a);
    const patch = range(9).map((i): Pt2 => {
      const theta = (-i * 2 * Math.PI) / 9, r = 0.38 + 0.093 * Math.cos(i * 11 + j * 19);
      return [x + r * Math.cos(theta), z + 0.72 * r * Math.sin(theta)];
    });
    p.volume(patch, G + 0.014, G + 0.018, j % 2 ? '#7d7d79' : '#91908c', null);
  }
  const [west, east] = [STAIR_X(-1, S.outer), STAIR_X(1, S.outer)];
  gardenWall(p, [-62, S.front], [-50.8, S.front], ['brick', 'windows']);
  gardenWall(p, [-50.8, S.front], [-35, S.front], ['windows', 'windows', 'windows']);
  gardenWall(p, [-35, S.front], [west, S.front], ['door']);
  gardenWall(p, [east, S.front], [0.7, S.front], ['brick']);
  gardenWall(p, [0.7, S.front], [16.9, S.front], ['door', 'windows', 'windows']);
  gardenWall(p, [16.9, S.front], [32.7, S.front], ['brick', 'brick', 'brick']);
  gardenWall(p, [32.7, S.front], [47.2, S.front], ['brick', 'brick', 'brick']);
  EAST.slice(1).forEach((b, i) => gardenWall(p, EAST[i], b, ['brick']));
  for (const x of [-50.8, -35, 0.7, 16.9, 32.7]) nicheBay(p, x);
  // cornice over the stairs
  for (const s of [-1, 1]) {
    const [a, b] = [STAIR_X(s, S.start), STAIR_X(s, S.outer)].sort((m, n) => m - n);
    p.box(STONE, a, b, -0.2, 0.1, S.front, S.front + 0.3);
  }

  rail(p, [[-62, S.front], [STAIR_X(-1, S.start), S.front]]);
  rail(p, [[STAIR_X(1, S.start), S.front], [47.2, S.front]]);
  rail(p, EAST);
  for (const x of [-61.5, -50.8, -35, 0.7, 16.9, 32.7]) pier(p, x, S.front);
  for (const [x, z] of [[STAIR_X(-1, S.start), S.front], [STAIR_X(1, S.start), S.front], EAST[0], EAST[5]]) post(p, x, z, 0);
  for (const s of [-1, 1] as const) stair(p, s);
  slopes(p);
}

// ---------------------------------------------------------------- surfaces

/** The glazing bars follow each sheet, including at roof pitch changes. The
 * horizontal joints continue across the bay without resetting at each bend.
 * Radial fanlights and entrance arches have their own ironwork. */
function glazingBars(p: Part, g: Glass) {
  for (let i = 0; i < g.pos.length; i += 18) {
    const point = (j: number): V3 => [g.pos[i + j], g.pos[i + j + 1], g.pos[i + j + 2]];
    const a = point(0), b = point(3), c = point(6), d = point(15);
    const j = i / 3 * 2, start = g.uv[j + 1], end = g.uv[j + 5], cols = g.uv[j + 2] - g.uv[j];
    if (cols < 1 || end <= start || Math.abs(a[1] - b[1]) > 0.001 || Math.abs(c[1] - d[1]) > 0.001) continue;
    const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    for (let k = 1; k < cols; k++) p.limb(IRON, mix(a, b, k / cols), mix(d, c, k / cols), 0.029, 0.029, 4);
    for (let k = Math.floor(start) + 1; k <= end; k++) {
      const t = (k - start) / (end - start);
      p.limb(IRON, mix(a, d, t), mix(b, c, t), 0.021, 0.021, 4);
    }
  }
}

/** The frame is painted cream on the brasserie side (interior views 4,
 * 7 and 11). Split the finish by face normal, keeping one physical rib. */
function enamel(p: Part) {
  const paint = 'metal#' + INSIDE_IRON.toString(16).padStart(6, '0');
  const ivory = paint.replace('metal', 'house');
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const v = p.pos;
  for (let i = 0; i < p.tint.length; i++) {
    if (p.tint[i] !== IRON && p.tint[i] !== IRON_DARK) continue;
    a.fromArray(v, i * 9);
    b.fromArray(v, i * 9 + 3);
    c.fromArray(v, i * 9 + 6);
    const x = (a.x + b.x + c.x) / 3 - HALL;
    const y = (a.y + b.y + c.y) / 3;
    const z = (a.z + b.z + c.z) / 3 - ARCH_Z;
    if (x + HALL > NORTH + PAV && x < -HALL_END - 0.06 && y > 0.89) {
      // On the room side the cheeks of the rolled bars are ivory too.
      const dz = z + ARCH_Z;
      const up = Math.max(0, y - 2);
      const n = b.sub(a).cross(c.sub(a));
      if (dz > -5 && Math.hypot(dz + 6.55, up) < 9.32 &&
          n.z * (dz + 6.55) + n.y * up < 0.25 * n.length()) {
        p.tint[i] = ivory;
        if (y > 3.2) p.light[i] *= 0.49;
      }
      continue;
    }
    if (x + HALL > 27.8 && x + HALL < 43.65 && y > 0.7 && z > BACK - ARCH_Z) {
      p.tint[i] = p.tint[i] === IRON_DARK ? 'metal#40573f' : '#597558';
      continue;
    }
    if (Math.abs(x) > HALL_END + 0.06 || y < 0.94 || z < -R - 0.08 || z > R + 1.5) continue;
    const n = b.sub(a).cross(c.sub(a));
    const end = Math.abs(x) > HALL_END - 0.09;
    const leaf = Math.abs(x) < 1.56 && y < 3.1 && z > R;
    const up = Math.max(0, y - SPRING);
    const outer = end ? n.x * x : leaf ? n.x * -x : n.z * z + n.y * up;
    // Keep the external maintenance walks, ridge railings and gutters green.
    if (!end && !leaf && (Math.hypot(z, up) > R + 0.28 && (Math.abs(z) > LANTERN + 0.1 || y > lanternTop(Math.min(Math.abs(z), LANTERN)) + 0.07))) continue;
    if (outer < 0.1 * n.length()) p.tint[i] = paint;
  }
}

export function buildPalmenhaus(data: CityData, emissiveMaterials: THREE.MeshStandardMaterial[]): THREE.Group {
  const p = new Part();
  const lamp = new Part();
  const g = new Glass();
  hall(p, g);
  wing(p, g, lamp, 1);
  wing(p, g, lamp, -1);
  southWing(p, g, lamp);
  pavilion(p, g, true);
  pavilion(p, g, false);
  gate(p);
  backside(p);
  base(p);
  terrace(p);
  cafe(p);

  glazingBars(p, g);
  enamel(p);

  // Preserve the shaded curves and undersides when viewed from the terrace.
  const place = (o: Part) => {
    const q = new Part();
    q.add(o, ORIGIN[0], 0.2 + RAISE, ORIGIN[1], TURN);
    return meshes(q, data, PALMENHAUS_ID, (kind, usual) => {
      if (kind === 'shingle') {
        const bed = usual();
        bed.defines = { ...bed.defines, G_SHINGLE: '' };
        return bed;
      }
      if (kind === 'cotton') {
        const cloth = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.94 });
        mark(cloth, 'G_CLEAN', 'G_CLOTH', 'G_NO_SNOW');
        return cloth;
      }
      if (kind === 'limestone') {
        const stone = usual();
        stone.defines = { ...stone.defines, G_GARDEN_STONE: '' };
        return stone;
      }
      if (kind === 'house' || kind === 'gardenLining') {
        const lining = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.77 });
        mark(lining, 'G_CLEAN', 'G_NO_SNOW');
        lining.defines = { ...lining.defines, G_GLASSHOUSE: '' };
        if (kind === 'gardenLining') lining.defines.G_HOTHOUSE_WALL = '';
        return lining;
      }
      if (kind !== 'stain') return usual();
      const wash = new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false,
        roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
      wash.defines = { ...wash.defines, USE_UV: '' };
      mark(wash, 'G_CLEAN', 'G_NO_SNOW', 'G_STAIN');
      return wash;
    });
  };
  const group = new THREE.Group();
  group.name = 'hofburg-palmenhaus';
  group.add(...place(p));

  const roomMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, emissive: '#8a6c44', emissiveIntensity: 0 });
  for (const mesh of place(lamp)) {
    mesh.material = roomMat;
    group.add(mesh);
  }

  // Let the city reflection probe cover the room at grazing angles.
  // The iron is opaque geometry, so the glass need not write over the interior.
  const glassMat = new THREE.MeshStandardMaterial({
    map: gardenTrees(data.trees ?? []), vertexColors: true, roughness: 0.12, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  });
  glassMat.forceSinglePass = true;
  mark(glassMat, 'G_CLEAN', 'G_GLAZING');
  glassMat.defines = { ...glassMat.defines, G_CONSERVATORY: '', USE_UV: '' };
  const placed = new Glass();
  placed.add(g, ORIGIN[0], 0.2 + RAISE, ORIGIN[1], TURN);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(placed.pos, 3));
  // The east return has modelled bars in front of an undivided light.
  // Supply its reflection grid after glazingBars so it adds no second frame.
  for (let i = 0; i < g.pos.length; i += 18) {
    const u = i / 3 * 2;
    if (placed.uv[u + 2] === 0 && placed.uv[u + 5] === 0 && g.pos[i] > 32 && g.pos[i] < 33)
      placed.uv.splice(u, 12, 0, 0, 5, 0, 5, 6, 0, 0, 5, 6, 0, 6);
  }
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(placed.uv, 2));
  // The fixative in the summer lime wash diffuses more light. Share the
  // reflection shader with the clear panes and keep a single glass mesh.
  const tones = new Float32Array(g.pos.length / 3 * 4);
  const clear = new THREE.Color('#809199'), lime = new THREE.Color('#d2d4c5'), sky = new THREE.Color('#b2c6d0');
  for (let i = 0; i < g.pos.length; i += 18) {
    const x = g.pos[i], y = g.pos[i + 1], z = g.pos[i + 2];
    const tropical = x >= -66.6 && x < HALL - HALL_END && z > RIDGE[0];
    const lap = g.uv[i / 3 * 2 + 1] <= -16;
    const washed = (tropical || (x > -1.1 && x < 32.15)) && y === 2.3 && z === 2.6;
    const chalk = tropical && lap && Math.sin(x*4.73+y*3.7)>.55;
    const rgb = chalk ? lime : lap ? sky : washed ? lime : clear;
    const k = lap ? 0.87 : 0.96 + 0.04 * Math.sin(23 * x + 7 * y);
    for (let j = 0; j < 6; j++) {
      const t = (i / 3 + j) * 4;
      tones[t] = rgb.r * k;
      tones[t + 1] = rgb.g * k;
      tones[t + 2] = rgb.b * k;
      tones[t + 3] = chalk ? .72 : washed ? 0.62 : lap ? 0.51 : 0.32;
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(tones, 4));
  geo.computeVertexNormals();
  const panes = new THREE.Mesh(geo, glassMat);
  panes.receiveShadow = true;
  const index = data.buildings.findIndex((b) => b.id === PALMENHAUS_ID);
  tagMesh(panes, () => index);
  group.add(panes);

  emissiveMaterials.push(roomMat);
  return group;
}
