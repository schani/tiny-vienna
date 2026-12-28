import type { V2 } from './churchKit';

/** Window tracery as centre lines of moulded stone bars, composed after photographs of each group of windows. Metres; y counts from the springing of the window arch. */

export interface Bar { p: V2[]; w: number; /** how far it stands out of the glass */ d: number }

let finer = 1;
/** curves of so many times as many pieces from now on: for what is drawn by scripts and seen from near */
export const smooth = (n: number) => { finer = n; };
/** fewest straight pieces that still look curved close up */
const steps = (r: number, a: number) => Math.max(2, Math.ceil((Math.abs(a) / (Math.PI * 2)) * Math.max(7, 19 * Math.sqrt(r)) * finer));
const curve = (cx: number, cy: number, r: number, a0: number, a1: number): V2[] => {
  const n = steps(r, a1 - a0);
  return Array.from({ length: n + 1 }, (_, i): V2 => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
};
const TAU = Math.PI * 2;
const UP = Math.PI / 2;

export class Tracery {
  readonly bars: Bar[] = [];
  /** round openings: middle, radius, number of foils and where the first points */
  readonly eyes: Array<[number, number, number, number, number]> = [];
  /** @param w width of the main bars */
  constructor(private w: number) {}

  line(p: V2[], size = 1) {
    this.bars.push({ p, w: this.w * size, d: this.w * (0.35 + size * 0.75) });
    return this;
  }
  ring(cx: number, cy: number, r: number, size = 0.7) {
    return this.line(curve(cx, cy, r, 0, TAU), size);
  }
  /** cusped foils drawn into a circle */
  foils(cx: number, cy: number, r: number, n: number, turn = UP, size = 0.42) {
    const d = r * (n === 3 ? 0.47 : n === 4 ? 0.5 : 0.6);
    const q = r * (n === 3 ? 0.49 : n === 4 ? 0.44 : 0.36);
    const s = Math.sin(Math.PI / n) * d;
    const t = d * Math.cos(Math.PI / n) + Math.sqrt(Math.max(0, q * q - s * s));
    // angle of the cusp seen from the middle of a foil
    const a = Math.atan2(t * Math.sin(Math.PI / n), t * Math.cos(Math.PI / n) - d);
    for (let i = 0; i < n; i++) {
      const b = turn + (i / n) * TAU;
      this.line(curve(cx + Math.cos(b) * d, cy + Math.sin(b) * d, q, b - a, b + a), size);
    }
    return this;
  }
  foiled(cx: number, cy: number, r: number, n: number, turn = UP, size = 0.6) {
    this.eyes.push([cx, cy, r, n, turn]);
    return this.ring(cx, cy, r, size).foils(cx, cy, r * 0.96, n, turn, size * 0.72);
  }
  /** pointed arch on two centres */
  arch(cx: number, hw: number, y: number, size = 0.8) {
    const right = curve(cx - hw, y, 2 * hw, 0, Math.PI / 3);
    this.line([...right, ...right.slice(0, -1).reverse().map(([x, v]): V2 => [2 * cx - x, v])], size);
    return this;
  }
  /** round arch */
  round(cx: number, y: number, r: number, size = 1) {
    return this.line(curve(cx, y, r, 0, Math.PI), size);
  }
  /** pointed head of one light with a cusped trefoil in it */
  light(cx: number, hw: number, y: number, size = 0.75) {
    this.arch(cx, hw, y, size);
    const [e, q] = [hw * 0.36, hw * 0.55];
    // side foils from the jamb to the cusp, the upper one between the cusps
    for (const s of [-1, 1]) this.line(curve(cx + s * e, y + hw * 0.18, q, s > 0 ? -0.35 : Math.PI + 0.35, s > 0 ? 1.95 : Math.PI - 1.95), size * 0.6);
    this.line(curve(cx, y + hw * 0.92, q * 0.86, -0.72, Math.PI + 0.72), size * 0.6);
    return this;
  }
  /** foils packed into the corners between a pointed arch and the gable over it; `edge` gives the half width of the gable at a height */
  spandrels(hw: number, spring: number, from: number, to: number, edge: (y: number) => number, slope: number, least: number) {
    const put: Array<[number, number, number]> = [];
    const room = (x: number, y: number) =>
      Math.min((edge(y) - x) * slope, y > spring ? Math.hypot(x + hw, y - spring) - 2 * hw : x - hw, y - from, x > 0 ? x : 9, ...put.map(([a, b, r]) => Math.hypot(x - a, y - b) - r)) - this.w * 0.3;
    for (let k = 0; k < 7; k++) {
      let best: [number, number, number] = [0, 0, least];
      for (let j = 0; j < 48; j++) {
        const y = from + ((to - from) * j) / 48;
        for (let i = 0; i < 20; i++) {
          const x = (Math.max(0, edge(y)) * i) / 20;
          const r = room(x, y);
          if (r > best[2] * 1.02) best = [x, y, r];
        }
      }
      if (best[2] <= least) break;
      put.push(best);
      const [x, y, r] = best;
      for (const s of x ? [-1, 1] : [1]) this.foiled(s * x, y, r, r > least * 2 ? 4 : 3, UP, 0.62);
    }
    return this;
  }
  /** filling of a large circle */
  wheel(cx: number, cy: number, r: number, kind: Wheel) {
    this.ring(cx, cy, r, 0.85);
    const round = (n: number, d: number, q: number, f: number, turn = UP) => {
      for (let i = 0; i < n; i++) {
        const a = turn + (i / n) * TAU;
        this.foiled(cx + Math.cos(a) * d * r, cy + Math.sin(a) * d * r, q * r, f, f === 3 ? a : UP);
      }
    };
    if (kind === 'three') round(3, 0.53, 0.43, 3);
    if (kind === 'four') { round(4, 0.57, 0.38, 4); this.foils(cx, cy, r * 0.17, 4, UP, 0.3); }
    if (kind === 'five') { round(5, 0.63, 0.34, 4); this.foiled(cx, cy, r * 0.27, 4); }
    if (kind === 'six') { round(6, 0.645, 0.315, 4); this.foiled(cx, cy, r * 0.25, 4); }
    if (kind === 'seven') { round(6, 0.66, 0.31, 3); this.foiled(cx, cy, r * 0.32, 4); }
    if (kind === 'one') this.eyes.push([cx, cy, r, 4, Math.PI / 4]);
    if (kind === 'one') this.foils(cx, cy, r * 0.95, 4, Math.PI / 4, 0.6);
    if (kind === 'fish') {
      // four bladders chasing each other
      for (let i = 0; i < 4; i++) {
        const a = (i * TAU) / 4 + 0.3;
        const [x, y] = [cx + Math.cos(a) * r * 0.5, cy + Math.sin(a) * r * 0.5];
        this.line(curve(x, y, r * 0.5, a, a + Math.PI), 0.65);
        this.foils(x - Math.sin(a) * r * 0.02, y, r * 0.36, 3, a + 0.5, 0.42);
      }
    }
    return this;
  }
}
export type Wheel = 'one' | 'three' | 'four' | 'five' | 'six' | 'seven' | 'fish';
/** head of a window: name of the composition */
export type Head = Wheel | 'lozenge' | 'chapel' | 'chapel3' | 'upper' | 'porch';

/** where the lights of a head spring, in half widths above the springing of the window */
const FOOT: Partial<Record<Head, number>> = { chapel3: -0.36, upper: -0.12, porch: -0.3 };
export const lightFoot = (h: Head, n: number) => (n < 3 ? -0.1 : (FOOT[h] ?? -0.04));

/** tracery of a window w wide, h high to its point, with n lights */
export const windowTracery = (w: number, h: number, n: number, head: Head, open = false): Bar[] => windowHead(w, h, n, head, open).bars;
export function windowHead(w: number, h: number, n: number, head: Head, open = false): Tracery {
  const H = w / 2;
  const t = new Tracery(Math.max(0.075, 0.042 * Math.min(w, 3)));
  const spring = h - H * Math.sqrt(3);
  const foot = lightFoot(head, n) * H;
  const l = H / n;
  for (let i = 1; i < n; i++) t.line([[-H + 2 * l * i, -spring], [-H + 2 * l * i, foot + (n === 4 && i === 2 ? 0 : l * 0.2)]], 1);
  for (let i = 0; i < n; i++) t.light(-H + l * (2 * i + 1), l, foot);
  if (n === 1) t.foiled(0, foot + H * 1.02, H * 0.3, 3);
  if (n === 2) t.wheel(0, H * 1.09, H * 0.47, 'one');
  if (n === 3 && head === 'upper') for (const [x, y, r] of [[-0.33, 0.74, 0.31], [0.33, 0.74, 0.31], [0, 1.33, 0.32]]) t.foiled(x * H, y * H, r * H, 4, UP, 0.75);
  else if (head === 'chapel3' || head === 'porch') {
    for (const x of n === 4 ? [-0.66, -0.22, 0.22, 0.66] : [-0.62, 0, 0.62]) t.foiled(x * H, 0.34 * H, (n === 4 ? 0.19 : 0.21) * H, n === 3 && !x ? 4 : 3);
    for (const [x, y, r] of [[-0.36, 0.84, 0.33], [0.36, 0.84, 0.33], [0, 1.37, 0.31]]) t.wheel(x * H, y * H, r * H, 'three');
  } else if (n === 3) {
    t.wheel(0, 1.09 * H, 0.51 * H, head as Wheel);
    for (const s of [-1, 1]) t.foiled(s * 0.66 * H, 0.61 * H, 0.18 * H, 3, UP + s * 0.5);
    if (w > 2) t.foils(0, 1.65 * H, 0.09 * H, 3, UP, 0.35);
  }
  if (n === 4 && head !== 'porch') {
    for (const s of [-1, 1]) {
      t.arch(s * H * 0.5, H * 0.5, 0, 0.9);
      t.foiled(s * H * 0.5, H * 0.56, H * 0.235, 4);
    }
    if (head === 'lozenge') {
      const [a, b, c]: V2[] = [[0, 0.62], [0.58, 1.02], [0, 1.52]];
      for (const s of [-1, 1]) {
        const q = ([x, y]: V2): V2 => [s * x * H, y * H];
        t.line([q([0, a[1]]), q([0.32, 0.8]), q(b), q([0.36, 1.32]), q(c)], 0.85);
        t.line([q([0.29, 0.79]), q([0, 1.08]), q([-0.29, 1.27])], 0.75);
        t.foils(s * 0.3 * H, 1.04 * H, 0.2 * H, 4, 0, 0.45);
        t.foils(s * 0.64 * H, 0.98 * H, 0.09 * H, 3, UP, 0.35);
      }
      t.foils(0, 0.83 * H, 0.17 * H, 4, 0, 0.45);
      t.foils(0, 1.3 * H, 0.16 * H, 4, 0, 0.45);
    } else t.wheel(0, 1.118 * H, 0.485 * H, head as Wheel);
    if (!open) t.foils(0, 1.665 * H, 0.05 * H, 3, UP, 0.3);
  }
  return t;
}

/** great round window of the west chapels; "St. Stephen's Cathedral - Vienna - rose window", Commons. Centre at the origin. */
export function roseTracery(R: number): Bar[] {
  const t = new Tracery(R * 0.05);
  const at = (a: number, d: number): V2 => [Math.cos(a) * d * R, Math.sin(a) * d * R];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU;
    t.foiled(...at(a, 0.83), 0.155 * R, 4, UP, 0.8);
    t.foiled(...at(a, 0.225), 0.108 * R, 4, UP, 0.7);
    // half foils beside the outer circles
    for (const s of [-1, 1]) {
      const c = at(a + s * 0.33, 0.93);
      t.line(curve(c[0], c[1], 0.13 * R, a + Math.PI - s * 0.2 - 1.5, a + Math.PI - s * 0.2 + 1.5), 0.55);
    }
    const b = a + Math.PI / 4;
    const [x, y] = at(b, 0.58);
    t.ring(x, y, 0.405 * R, 1);
    t.foiled(x, y, 0.08 * R, 4, UP, 0.6);
    for (let k = 0; k < 10; k++) {
      const c = b + ((k + 0.5) / 10) * TAU;
      t.foiled(x + Math.cos(c) * 0.312 * R, y + Math.sin(c) * 0.312 * R, 0.082 * R, 3, c, 0.55);
      if (k % 2) t.foils(x + Math.cos(c + 0.31) * 0.175 * R, y + Math.sin(c + 0.31) * 0.175 * R, 0.07 * R, 3, c + 0.31, 0.45);
    }
    // concave lozenge round the middle cross
    t.line(curve(x, y, 0.405 * R + 0.02 * R, b + Math.PI - 0.72, b + Math.PI + 0.72), 0.9);
  }
  t.foiled(0, 0, 0.108 * R, 4, UP, 0.7);
  t.ring(0, 0, R * 0.985, 0.9);
  return t.bars;
}

/** openwork of a steep gable hw wide each way and h high above its rail, over an arch springing at y = `spring`; y counts from the foot */
export function gableTracery(hw: number, spring: number, h: number, lights: number, kind: Head, rail = 0): Bar[] {
  const t = new Tracery(Math.min(0.13, 0.05 + hw * 0.035));
  const bars = windowTracery(hw * 2, spring + hw * Math.sqrt(3), lights, kind, true);
  t.bars.push(...bars.map((b) => ({ ...b, p: b.p.map(([x, y]): V2 => [x, y + spring]) })));
  t.arch(0, hw, spring, 1);
  const top = spring + hw * Math.sqrt(3);
  // foils between the arch and the point of the gable
  const r = Math.min(hw * 0.26, (h - top) * 0.24);
  if (r > 0.09) t.foiled(0, top + r * 1.25, r, 3, UP, 0.7);
  if (r > 0.16) t.foils(0, top + r * 2.75, r * 0.45, 3, UP, 0.5);
  if (rail) {
    t.line([[-hw, rail], [hw, rail]], 1.1);
    const s = (hw * 2) / lights;
    const r = Math.min(s * 0.48, rail * 0.3);
    for (let i = 0; i < lights; i++) t.foiled(-hw + (i + 0.5) * s, rail - r * 1.15, r, 4, UP, 0.62).light(-hw + (i + 0.5) * s, s * 0.46, rail - r * 3.3);
  }
  return t.bars;
}
