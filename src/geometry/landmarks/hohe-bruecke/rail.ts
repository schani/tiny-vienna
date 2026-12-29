import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { smooth, spiral, strip, volute } from '../../heroes/palaceKit';
import { leaf, rosette } from '../../heroes/ringOrnament';
import { DULL, GOLD, IRON, MASTS, NORTH, rivet, SOUTH, Track } from './iron';
import { DECK, NE, RAIL_N, RAIL_S, SW, UNDER } from './plan';

/** Railings with their hanging rail and gilded buds, the ornate panels at the western corners, lamp masts, granite cubes. x along the railing, +z outwards. */

const BAYS = 7;
const TOP = DECK + 1.02;

/** strap bent in depth: [out, y, half width][] */
function strap(p: Part, m: Mat, path: V3[], x = 0, thick = 0.018) {
  p.curve(() => {
    for (let i = 0; i + 1 < path.length; i++) {
      const [[z0, y0, w0], [z1, y1, w1]] = [path[i], path[i + 1]];
      p.quad(m, [x - w1, y1, z1], [x + w1, y1, z1], [x + w0, y0, z0], [x - w0, y0, z0]);
      p.quad(m, [x + w1, y1, z1 - thick], [x - w1, y1, z1 - thick], [x - w0, y0, z0 - thick], [x + w0, y0, z0 - thick], 0.85);
      for (const s of [1, -1]) {
        const q: V3[] = [[x + s * w1, y1, z1], [x + s * w1, y1, z1 - thick], [x + s * w0, y0, z0 - thick], [x + s * w0, y0, z0]];
        if (s > 0) p.quad(m, q[0], q[1], q[2], q[3], 0.93);
        else p.quad(m, q[1], q[0], q[3], q[2], 0.93);
      }
    }
  });
}
const ease = (l: V3[], k = 4): V3[] => {
  const [a, b] = [smooth(l.map((q): Pt2 => [q[0], q[1]]), k), smooth(l.map((q): Pt2 => [q[2], q[1]]), k)];
  return a.map((q, i) => [q[0], q[1], b[i][0]]);
};

/** post: rolled head, ribbon that swells out over the girder, bud above the rail */
function post(): Part {
  const p = new Part();
  p.box(IRON, -0.028, 0.028, DECK, TOP - 0.05, -0.03, 0.02, true);
  for (const s of [-1, 1]) {
    // slotted flat bars beside it
    for (const e of [-0.018, 0.018]) p.box(IRON, s * 0.13 + e - 0.007, s * 0.13 + e + 0.007, DECK + 0.03, TOP - 0.2, -0.008, 0.008, true);
    p.box(IRON, s * 0.13 - 0.03, s * 0.13 + 0.03, TOP - 0.22, TOP - 0.03, -0.01, 0.01, true);
    p.box(IRON, s * 0.13 - 0.026, s * 0.13 + 0.026, DECK + 0.02, DECK + 0.05, -0.012, 0.012, true);
  }
  // roll along the rail with its spirals at both ends
  const ry = Math.PI / 2;
  p.limb(IRON, [-0.075, TOP - 0.1, 0.075], [0.075, TOP - 0.1, 0.075], 0.076, 0.076, 14);
  for (const s of [1, -1] as const) { const q = new Part(); volute(q, IRON, 0, 0, 0, 0.086, s, 0.022, 1.6); p.add(q, s * 0.075, TOP - 0.1, 0.075, s * ry); }
  p.box(IRON, -0.02, 0.02, TOP - 0.11, TOP - 0.08, 0.14, 0.156);
  strap(p, IRON, ease([[0.045, TOP - 0.12, 0.05], [0.05, TOP - 0.24, 0.036], [0.05, DECK + 0.6, 0.04]]));
  p.box(IRON, -0.045, 0.045, DECK + 0.58, DECK + 0.62, 0.02, 0.07);
  for (const s of [-1, 1]) strap(p, IRON, ease([[0.052, DECK + 0.6, 0.02], [0.075, DECK + 0.4, 0.027], [0.13, DECK + 0.16, 0.026], [0.19, DECK - 0.06, 0.024]]), s * 0.047);
  for (const s of [-1, 1]) p.ball(IRON, [s * 0.085, DECK - 0.03, 0.175], [0.045, 0.045, 0.03], 8);
  strap(p, IRON, ease([[0.185, DECK - 0.02, 0.085], [0.185, DECK - 0.14, 0.075], [0.14, DECK - 0.32, 0.05], [0.08, DECK - 0.48, 0.035], [0.066, UNDER + 0.13, 0.04]]));
  for (const s of [-1, 1]) rivet(p, IRON, s * 0.022, UNDER + 0.17, 0.066, 0.012);
  // neck and bud
  p.box(IRON, -0.022, 0.022, TOP, TOP + 0.07, -0.015, 0.03, true);
  p.lathe(GOLD, ([[0.014, 0], [0.05, 0.02], [0.062, 0.055], [0.064, 0.085], [0.078, 0.09], [0.08, 0.1], [0.06, 0.112], [0.056, 0.14], [0.04, 0.162], [0.02, 0.168], [0.02, 0.18], [0, 0.184]] as Pt2[]).map(([r, y]) => [r, TOP + 0.07 + y]), 0, 0.008, 12);
  return p;
}
/** hanging rail between two posts: height over the way from post to post */
const hang = (t: number) => TOP - 0.085 - 0.27 * (1 - (2 * t - 1) ** 2);

function bay(w: number, mast: boolean): Part {
  const p = new Part();
  const n = 9;
  const step = (w - 0.4) / (n - 1);
  for (let i = 0; i < n; i++) {
    const x = 0.2 + i * step;
    if (mast && Math.abs(x - w / 2) < 0.14) continue;
    const y = hang(x / w);
    p.box(IRON, x - 0.011, x + 0.011, DECK + 0.02, y + 0.075, -0.011, 0.011, true);
    if (y < TOP - 0.15) {
      p.lathe(IRON, [[0.012, y + 0.05], [0.024, y + 0.055], [0.024, y + 0.066], [0.012, y + 0.072], [0.014, y + 0.09], [0.034, y + 0.108], [0.034, y + 0.12], [0.014, y + 0.14], [0, y + 0.145]], x, 0, 8);
    }
    p.box(IRON, x - 0.02, x + 0.02, DECK + 0.055, DECK + 0.075, -0.02, 0.02, true);
    p.box(IRON, x - 0.018, x + 0.018, DECK + 0.02, DECK + 0.035, -0.018, 0.018, true);
  }
  const k = 24;
  const at = (i: number): V3 => [(i / k) * w, hang(i / k), 0.03];
  p.curve(() => { for (let i = 0; i < k; i++) p.limb(IRON, at(i), at(i + 1), 0.03, 0.03, 9); });
  // scalloped valance under it
  p.detail(0.06, () => {
    for (let i = 1; i < 23; i++) {
      const t = i / 23;
      const [x, y] = [t * w, hang(t) - 0.022];
      p.prism(IRON, [[x - 0.034, y], [x - 0.026, y - 0.03], [x, y - 0.042], [x + 0.026, y - 0.03], [x + 0.034, y]], 0.022, 0.034);
      p.prism(IRON, [[x + 0.034, y], [x + 0.026, y - 0.03], [x, y - 0.042], [x - 0.026, y - 0.03], [x - 0.034, y]].map(([a, b]): Pt2 => [a, b]), 0.022, 0.021);
    }
  });
  return p;
}
/** rails that run through */
function rails(p: Part, t: Track, s0: number, s1: number) {
  const a = t.spot(s0);
  const b = t.spot(s1);
  p.on([a[0], a[1]], [b[0], b[1]], (q, l) => {
    q.box(IRON, 0, l, TOP - 0.028, TOP, -0.036, 0.036, true);
    q.box(IRON, 0, l, TOP - 0.05, TOP - 0.028, -0.014, 0.014, true);
    q.box(IRON, 0, l, DECK + 0.095, DECK + 0.125, -0.018, 0.018, true);
  });
}

/** twisted square bar */
function twisted(p: Part, x: number, y0: number, y1: number, r: number, turns: number) {
  const n = Math.round(turns * 10);
  const at = (i: number, k: number): V3 => { const a = (i / n) * turns * 2 * Math.PI + (k * Math.PI) / 2; return [x + Math.sin(a) * r, y0 + ((y1 - y0) * i) / n, Math.cos(a) * r]; };
  p.detail(r * 2, () => { for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) p.quad(IRON, at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k)); });
}
/** wrought and cast panel w wide between two posts: ovals with rosettes, sprigs, and a wheel in the wide ones */
function panel(w: number): Part {
  const p = new Part();
  const [lo, hi] = [DECK + 0.1, TOP - 0.17];
  p.box(IRON, 0, w, TOP - 0.03, TOP, -0.03, 0.03, true);
  for (const y of [lo, hi]) p.box(IRON, 0, w, y - 0.011, y + 0.011, -0.011, 0.011, true);
  // key-shaped links between the upper rails
  for (let x = 0.12; x < w - 0.05; x += Math.max(0.3, (w - 0.24) / Math.max(1, Math.round((w - 0.24) / 0.5)))) {
    p.box(IRON, x - 0.05, x + 0.05, hi + 0.09, hi + 0.105, -0.008, 0.008, true);
    for (const u of [-0.05, 0, 0.05]) p.box(IRON, x + u - 0.006, x + u + 0.006, hi, TOP - 0.03, -0.008, 0.008, true);
  }
  for (const x of [0, w]) {
    p.box(IRON, x - 0.026, x + 0.026, DECK, DECK + 0.2, -0.026, 0.026, true);
    twisted(p, x, DECK + 0.2, hi - 0.06, 0.032, 2.6);
    p.lathe(IRON, [[0.03, hi - 0.08], [0.042, hi - 0.06], [0.042, hi - 0.03], [0.026, hi], [0.026, TOP - 0.02]], x, 0, 8);
    p.lathe(IRON, [[0.03, DECK + 0.56], [0.044, DECK + 0.58], [0.044, DECK + 0.6], [0.03, DECK + 0.62]], x, 0, 8);
  }
  const mid = (lo + hi) / 2;
  /** pair of bars with small discs, an oval and sprigs between them */
  const field = (x: number, h = 0.085) => {
    for (const s of [-1, 1]) {
      p.box(IRON, x + s * h - 0.008, x + s * h + 0.008, lo - 0.03, hi + 0.03, -0.008, 0.008, true);
      p.ball(IRON, [x + s * h, hi + 0.045, 0], [0.016, 0.024, 0.016], 6);
      p.ball(IRON, [x + s * h, lo - 0.045, 0], [0.016, 0.022, 0.016], 6);
    }
    for (const f of [0, Math.PI]) {
      const q = new Part();
      for (const y of [hi - 0.075, lo + 0.075]) { q.arc(IRON, 0, y, 0.034, 0.052, 0, 0.01, 0, Math.PI * 2, 12); rosette(q, IRON, 0, y, 0.004, 0.032, 0.014); }
      q.arc(IRON, 0, mid, h * 0.62, h * 0.98, 0, 0.014, 0, Math.PI * 2, 16);
      rosette(q, IRON, 0, mid, 0.008, h * 0.6, 0.03);
      for (const v of [-1, 1]) {
        strip(q, IRON, smooth([[0, mid + v * 0.09], [0.02, mid + v * 0.16], [-0.012, mid + v * 0.24], [0, mid + v * 0.29]], 3), Array(10).fill(0.012), 0, 0.01);
        for (const [e, y] of [[1, 0.12], [-1, 0.15], [1, 0.2], [-1, 0.24]]) leaf(q, IRON, [0, mid + v * y], [e * 0.06, mid + v * (y + 0.055)], 0.42, 0.004, 0.014, e * 0.2, true);
      }
      p.add(q, x, 0, 0, f);
    }
  };
  if (w > 1.15) {
    const r = 0.235;
    for (const f of [0, Math.PI]) {
      const q = new Part();
      q.arc(IRON, 0, mid, r * 0.82, r, 0, 0.02, 0, Math.PI * 2, 26);
      q.arc(IRON, 0, mid, r * 0.5, r * 0.6, 0, 0.018, 0, Math.PI * 2, 20);
      for (let k = 0; k < 12; k++) { const a = (k / 6) * Math.PI; q.limb(IRON, [Math.cos(a) * r * 0.58, mid + Math.sin(a) * r * 0.58, 0.004], [Math.cos(a) * r * 0.84, mid + Math.sin(a) * r * 0.84, 0.004], 0.008, 0.008, 5); }
      // small shield in the middle
      q.prism(IRON, [[-0.06, mid - 0.06], [-0.03, mid - 0.09], [0.03, mid - 0.09], [0.06, mid - 0.06], [0.05, mid + 0.02], [0.075, mid + 0.075], [-0.075, mid + 0.075], [-0.05, mid + 0.02]], 0, 0.012);
      for (const [sx, sy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) q.arc(IRON, sx * 0.225, mid + sy * 0.245, 0.04, 0.062, 0, 0.012, 0, Math.PI * 2, 12);
      for (const v of [-1, 1]) for (const e of [-1, 1]) leaf(q, IRON, [0, mid + v * (r + 0.03)], [e * 0.15, mid + v * (r + 0.085)], 0.4, 0.002, 0.014, 0, true);
      p.add(q, w / 2, 0, 0, f);
    }
    const side = (w - 0.62) / 2;
    const n = Math.max(1, Math.round(side / 0.27));
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) field(w / 2 + s * (0.31 + ((i + 0.5) * side) / n), Math.min(0.085, side / n / 2 - 0.02));
  } else {
    const n = Math.max(1, Math.round((w - 0.1) / 0.27));
    for (let i = 0; i < n; i++) field(0.05 + ((i + 0.5) * (w - 0.1)) / n, Math.min(0.085, (w - 0.1) / n / 2 - 0.02));
  }
  return p;
}
/** ornate panels along a line, about `w` wide each; the far ends keep a plain post with a ball */
export function ornate(p: Part, t: Track, s0: number, s1: number, w = 1.3) {
  const n = Math.max(1, Math.round((s1 - s0) / w));
  for (let i = 0; i < n; i++) {
    const [a, b] = [i, i + 1].map((k) => t.spot(s0 + ((s1 - s0) * k) / n));
    p.add(panel(Math.hypot(b[0] - a[0], b[1] - a[1])), a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]));
  }
}

/** lamp on its mast of bundled bars, with the console that hangs below the girder; `y` = underside */
export function mast(): Part {
  const p = new Part();
  const [z, H] = [0.07, DECK + 2.72];
  // case over the girder, rolled at the top, with the number of the lamp
  p.box(IRON, -0.17, 0.17, UNDER - 0.02, DECK + 0.06, 0, 0.17, true);
  strap(p, IRON, ease([[0.19, DECK + 0.05, 0.13], [0.215, DECK - 0.08, 0.125], [0.23, DECK - 0.3, 0.12], [0.2, DECK - 0.5, 0.13], [0.185, UNDER + 0.03, 0.14]]));
  p.limb(IRON, [-0.17, DECK + 0.1, 0.17], [0.17, DECK + 0.1, 0.17], 0.045, 0.045, 12);
  for (const x of [-0.17, -0.055, 0.055, 0.17]) p.limb(DULL, [x - 0.02, DECK + 0.1, 0.17], [x + 0.02, DECK + 0.1, 0.17], 0.053, 0.053, 12);
  strip(p, DULL, smooth([[-0.1, DECK - 0.06], [-0.1, DECK - 0.27], [0, DECK - 0.36], [0.1, DECK - 0.27], [0.1, DECK - 0.06]], 5), Array(21).fill(0.008), 0.225, 0.008);
  for (const [x, y] of [[0, 0.03], [-0.025, 0], [0.025, 0], [0, -0.03]]) p.ball(DULL, [x, DECK - 0.15 + y, 0.226], [0.014, 0.014, 0.01], 6);
  // curved gussets at its sides
  for (const s of [-1, 1]) strip(p, IRON, smooth([[s * 0.17, DECK + 0.02], [s * 0.26, DECK - 0.05], [s * 0.2, DECK - 0.24], [s * 0.3, DECK - 0.42], [s * 0.17, UNDER + 0.12]], 5), Array(21).fill(0.03), 0.055, 0.03);
  // foot below the girder: roll, flared shoe, gadrooned drop
  p.box(IRON, -0.18, 0.18, UNDER - 0.07, UNDER - 0.02, 0, 0.2, true);
  strap(p, IRON, ease([[0.17, UNDER - 0.06, 0.13], [0.14, UNDER - 0.2, 0.115], [0.13, UNDER - 0.38, 0.12], [0.19, UNDER - 0.52, 0.16]]));
  p.box(IRON, -0.12, 0.12, UNDER - 0.5, UNDER - 0.06, 0, 0.13, true);
  p.limb(IRON, [-0.12, UNDER - 0.27, 0.19], [0.12, UNDER - 0.27, 0.19], 0.055, 0.055, 12);
  for (const s of [-1, 1]) p.limb(IRON, [s * 0.12, UNDER - 0.27, 0.19], [s * 0.145, UNDER - 0.27, 0.19], 0.072, 0.072, 14);
  p.box(IRON, -0.17, 0.17, UNDER - 0.56, UNDER - 0.5, -0.02, 0.2, true);
  p.lathe(IRON, [[0, UNDER - 0.76], [0.028, UNDER - 0.75], [0.03, UNDER - 0.72], [0.018, UNDER - 0.7], [0.07, UNDER - 0.68], [0.12, UNDER - 0.63], [0.145, UNDER - 0.56]], 0, 0.09, 16);
  for (let k = 0; k < 14; k++) { const a = (k / 7) * Math.PI; p.limb(IRON, [Math.sin(a) * 0.05, UNDER - 0.69, 0.09 + Math.cos(a) * 0.05], [Math.sin(a) * 0.14, UNDER - 0.57, 0.09 + Math.cos(a) * 0.14], 0.01, 0.018, 5); }
  // shaft: two stout outer bars, three thin ones between, held by cross pieces with beads
  for (const s of [-1, 1]) { p.box(IRON, s * 0.115 - 0.02, s * 0.115 + 0.02, DECK + 0.05, H, z - 0.02, z + 0.02, true); p.box(IRON, s * 0.09 - 0.007, s * 0.09 + 0.007, DECK + 0.05, H, z - 0.045, z - 0.02, true); }
  for (const x of [-0.052, 0, 0.052]) p.box(IRON, x - 0.009, x + 0.009, DECK + 0.05, H + 0.1, z - 0.009, z + 0.009, true);
  for (const y of [DECK + 0.22, DECK + 1.1, DECK + 1.55, H - 0.5, H - 0.3]) {
    p.box(IRON, -0.15, 0.15, y, y + 0.03, z - 0.032, z + 0.032, true);
    for (const x of [-0.052, 0, 0.052]) p.ball(IRON, [x, y - 0.035, z], 0.02, 7);
  }
  p.box(IRON, -0.15, 0.15, H - 0.02, H + 0.12, z - 0.035, z + 0.035, true);
  for (const x of [-0.052, 0, 0.052]) for (const e of [0, 1]) p.arc(IRON, x, H + 0.14 + e * 0.01, 0, 0.018, z - 0.03, z + 0.03, 0, Math.PI * 2, 8);
  // ring: two flat hoops, open below the hood
  const [R, cy] = [0.37, H + 0.5];
  for (const f of [0, 1]) {
    const q = new Part();
    q.arc(IRON, 0, cy, R - 0.022, R + 0.022, 0.018, 0.034, 0, Math.PI * 2, 40);
    for (let k = 0; k < 10; k++) rivet(q, IRON, Math.cos((k + 0.5) * 0.628) * R, cy + Math.sin((k + 0.5) * 0.628) * R, 0.034, 0.012);
    // oak leaves at both sides of its foot
    for (const s of [-1, 1]) {
      q.arc(IRON, s * 0.17, H + 0.16, 0, 0.045, 0.01, 0.045, 0, Math.PI * 2, 12);
      strip(q, IRON, smooth([[s * 0.17, H + 0.16], [s * 0.3, H + 0.17], [s * 0.42, H + 0.25]], 4), Array(9).fill(0.022), 0.012, 0.02);
      strip(q, IRON, smooth([[s * 0.2, H + 0.12], [s * 0.24, H - 0.02], [s * 0.2, H - 0.1]], 4), Array(9).fill(0.035), 0.012, 0.02);
      for (const [a, b, c, d] of [[0.27, 0.18, 0.31, 0.32], [0.31, 0.2, 0.42, 0.35], [0.36, 0.22, 0.52, 0.27], [0.32, 0.16, 0.47, 0.13], [0.27, 0.14, 0.38, 0.03], [0.4, 0.25, 0.53, 0.39]]) leaf(q, IRON, [s * a, H + b], [s * c, H + d], 0.48, 0.014, 0.03, 0);
    }
    p.add(q, 0, 0, z, f * Math.PI);
  }
  for (const s of [-1, 1]) { p.limb(IRON, [s * (R - 0.03), cy + 0.02, z], [s * (R + 0.07), cy + 0.02, z], 0.012, 0.012, 7); p.ball(IRON, [s * (R + 0.08), cy + 0.02, z], 0.02, 7); }
  // hood with a scalloped edge, chimney, crown of bent bars
  const lathe = (m: Mat, l: Pt2[], n: number) => p.lathe(m, l.map(([r, y]) => [r, cy + y]), 0, z, n);
  lathe(IRON, [[0.29, 0.05], [0.285, 0.08], [0.24, 0.17], [0.15, 0.235], [0.1, 0.26], [0.1, 0.31], [0.075, 0.33], [0.075, 0.42], [0.085, 0.425], [0.085, 0.45], [0.04, 0.47], [0.02, 0.5], [0, 0.505]], 28);
  lathe('#efeee2', [[0.08, 0.235], [0.235, 0.16], [0.28, 0.075], [0.288, 0.05]].reverse() as Pt2[], 28);
  p.detail(0.06, () => {
    for (let k = 0; k < 20; k++) {
      const q = new Part();
      const o: Pt2[] = [[-0.044, 0], [-0.036, -0.035], [0, -0.055], [0.036, -0.035], [0.044, 0]];
      q.prism(IRON, o, -0.004, 0.004);
      q.prism(DULL, [...o].reverse().map(([a, b]): Pt2 => [a, b]), 0, -0.005);
      const a = (k / 10) * Math.PI;
      p.add(q, Math.sin(a) * 0.288, cy + 0.055, z + Math.cos(a) * 0.288, a);
      if (k % 2) p.ball(IRON, [Math.sin(a) * 0.112, cy + 0.262, z + Math.cos(a) * 0.112], [0.02, 0.026, 0.02], 6);
    }
  });
  for (let k = 0; k < 4; k++) {
    const q = new Part();
    strip(q, IRON, smooth([[0.075, 0.35], [0.12, 0.36], [0.135, 0.41], [0.1, 0.43], [0.09, 0.4]], 4), Array(17).fill(0.018), -0.006, 0.014);
    strip(q, IRON, smooth([[0.08, 0.44], [0.06, 0.51], [0.015, 0.55], [0, 0.62]], 4), Array(13).fill(0.016), -0.006, 0.014);
    p.add(q, 0, cy, z, (k * Math.PI) / 2 + 0.4);
  }
  p.lathe(IRON, [[0.008, cy + 0.6], [0.02, cy + 0.62], [0.012, cy + 0.64], [0, cy + 0.7]], 0, z, 8);
  // egg-shaped milk glass
  lathe('lamp#fff4dc', [[0, -0.235], [0.035, -0.225], [0.085, -0.17], [0.125, -0.08], [0.14, 0.01], [0.135, 0.09], [0.11, 0.17], [0.09, 0.2]], 20);
  return p;
}
/** spiral beside the first post, where the railing meets the stone */
const curl = (p: Part, x: number, s: 1 | -1) => strip(p, IRON, spiral(x, TOP - 0.2, 0.1, s > 0 ? 0.5 : 0, s * 1.3, 16), Array(17).fill(0.02), -0.01, 0.02);

export function rail(p: Part) {
  const [k, lamp] = [post(), mast()];
  for (const [t, ends, edge, masts, dir] of [[SOUTH, RAIL_S, SW, MASTS.south, 1], [NORTH, RAIL_N, NE, MASTS.north, -1]] as Array<[Track, Pt2, number, number[], 1 | -1]>) {
    const [a, b] = dir > 0 ? ends : [ends[1], ends[0]];
    const s0 = arcAt(t, a, edge);
    const l = Math.abs(b - a);
    rails(p, t, s0, s0 + l);
    // the eastern end is stone
    for (let i = dir > 0 ? 0 : 1; i <= BAYS - (dir > 0 ? 1 : 0); i++) t.put(p, k, s0 + (l * i) / BAYS + (i === 0 ? 0.04 : i === BAYS ? -0.04 : 0));
    const lampAt = masts.map((x) => s0 + (x - a) * dir);
    for (let i = 0; i < BAYS; i++) {
      const from = s0 + (l * i) / BAYS;
      const lit = lampAt.some((s) => s > from && s < from + l / BAYS);
      t.put(p, bay(l / BAYS, lit), from);
    }
    for (const s of lampAt) t.put(p, lamp, s);
    const c = new Part();
    curl(c, 0.16, 1);
    t.put(p, c, s0);
  }
  // western corners: ornate railing round the curve to the house
  ornate(p, SOUTH, 0.05, arcAt(SOUTH, RAIL_S[0], SW) - 0.03, 1.0);
  const n0 = arcAt(NORTH, RAIL_N[0], NE);
  ornate(p, NORTH, n0 + 0.03, NORTH.length - 0.05, 0.85);
}
/** way along the track to a point on its straight part */
export function arcAt(t: Track, x: number, z: number): number {
  let [best, at] = [1e9, 0];
  for (let s = 0; s <= t.length; s += 0.01) {
    const [u, v] = t.spot(s);
    const d = Math.hypot(u - x, v - z);
    if (d < best) [best, at] = [d, s];
  }
  return at;
}
