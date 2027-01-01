/**
 * Shoots with their leaves, put together from scans of real leaves in the order the species has, and drawn from the side that looks to
 * the light: colour and gaps; which way the leaves face, how much light comes through them, how deep they lie.
 */
import { execFileSync } from 'node:child_process';
import { randomFrom, type V3 } from './grow.ts';

export interface Scan {
  file: string;
  /** where the stalk meets the blade and where the tip is, as shares of width and height */
  base: [number, number];
  tip: [number, number];
  /** part of the picture: x, y, width, height as shares; without it all but the ruler */
  part?: [number, number, number, number];
  /** only the leaf that lies half-way between foot and tip; `inPart`: these are shares of its own frame */
  pick?: boolean;
  inPart?: boolean;
  /** picture of what is leaf; without it whatever is not the white of the paper */
  mask?: string;
}
export interface Spray {
  scans: Scan[];
  /** width and height of the square that shows one shoot, metres */
  span: number;
  order: 'alternate' | 'opposite' | 'tuft' | 'candle' | 'panicle';
  /** side twigs, and metres between leaves */
  twigs: number;
  gap: number;
  /** length of a blade from … to, and of its stalk, metres */
  blade: [number, number];
  stalk: number;
  compound?: { kind: 'palm' | 'feather' | 'flower'; leaflets: number; /** length of the rib of a feathered leaf */ rib: number };
  /** needles: length, how many in a tuft */
  needles?: { length: number; many: number; each: 'tuft' | 'comb' | 'yew' };
  arils?: boolean;
  /** narrower than the scan, and widest nearer to the tip (under 1) */
  slim?: number;
  late?: number;
  /** how unevenly leaves lie (radians), how far they bend down along their length and fold along the midrib */
  tilt: number;
  droop: number;
  fold: number;
  /** mean colour of a lit leaf (sRGB), of the young wood */
  green: V3;
  /** Light transmitted through a blade, stored in the form atlas. */
  transmission?: number;
  wood: V3;
  /** thickness of the twig, metres */
  thick: number;
}
interface Leaf { w: number; h: number; rgb: Float32Array; a: Float32Array; base: [number, number]; tip: [number, number] }

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const toDisplay = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
const smooth = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

const pixels = (file: string, side: number): { w: number; h: number; d: Buffer } => {
  const size = execFileSync('magick', [file, '-resize', `${side}x${side}>`, '-format', '%w %h', 'info:']).toString().split(' ').map(Number);
  return { w: size[0], h: size[1], d: execFileSync('magick', [file, '-resize', `${side}x${side}>`, '-colorspace', 'sRGB', '-depth', '8', 'rgb:-'], { maxBuffer: 1 << 28 }) };
};
const cache = new Map<string, ReturnType<typeof pixels>>();
const picture = (file: string) => cache.get(file) ?? (cache.set(file, pixels(file, 1024)), cache.get(file)!);

const cut = new Map<string, Leaf>();
function cutOut(scan: Scan, green: V3): Leaf {
  const key = JSON.stringify([scan, green]), leaf = cut.get(key) ?? cutAnew(scan, green);
  cut.set(key, leaf);
  return leaf;
}
function cutAnew(scan: Scan, green: V3): Leaf {
  if (scan.file === 'fan') return fan(green);
  if (scan.file === 'petal') return petal(green);
  const p = picture(scan.file), m = scan.mask ? picture(scan.mask) : null;
  const [fx, fy, fw, fh] = scan.part ?? [0.005, 0.005, 0.99, 0.965];
  const x0 = Math.round(fx * p.w), y0 = Math.round(fy * p.h), w = Math.round(fw * p.w), h = Math.round(fh * p.h);
  const rgb = new Float32Array(w * h * 3), a = new Float32Array(w * h), mean = [0, 0, 0];
  let n = 0, frame = [0, 0, w, h];
  const only = scan.pick ? new Uint8Array(w * h) : null;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = ((y + y0) * p.w + x + x0) * 3, o = y * w + x, c = [p.d[i], p.d[i + 1], p.d[i + 2]];
      const hi = Math.max(...c), lo = Math.min(...c);
      a[o] = m ? smooth(90, 165, m.d[(Math.min(m.h - 1, Math.round(((y + y0) / p.h) * m.h)) * m.w + Math.min(m.w - 1, Math.round(((x + x0) / p.w) * m.w))) * 3]) : smooth(0.2, 0.34, (hi - lo) / Math.max(40, hi));
      for (let k = 0; k < 3; k++) rgb[o * 3 + k] = toLinear(c[k] / 255);
    }
  if (only) {
    const mid = scan.inPart ? [0.5, 0.45] : [(scan.base[0] + scan.tip[0]) / 2, (scan.base[1] + scan.tip[1]) / 2];
    const start = Math.round((mid[1] - (scan.inPart ? 0 : fy)) * (scan.inPart ? h : p.h)) * w + Math.round((mid[0] - (scan.inPart ? 0 : fx)) * (scan.inPart ? w : p.w)), list = [start];
    only[start] = 1;
    frame = [w, h, 0, 0];
    for (let o; (o = list.pop()) !== undefined; ) {
      const x = o % w, y = (o - x) / w;
      frame = [Math.min(frame[0], x), Math.min(frame[1], y), Math.max(frame[2], x + 1), Math.max(frame[3], y + 1)];
      for (const [q, ok] of [[o - 1, x > 0], [o + 1, x + 1 < w], [o - w, y > 0], [o + w, y + 1 < h]] as const) if (ok && !only[q] && a[q] > 0.3) {
        only[q] = 1;
        list.push(q);
      }
    }
    for (let o = 0; o < w * h; o++) if (!only[o]) a[o] = 0;
    if (list.length === 0 && frame[2] - frame[0] < 20) throw new Error(`no leaf at the middle of ${scan.file} ${scan.base}`);
  }
  for (let o = 0; o < w * h; o++) if (a[o] > 0.9) {
    n++;
    for (let k = 0; k < 3; k++) mean[k] += rgb[o * 3 + k];
  }
  // the scan has its own light; the leaf gets the brightness and colour it has on the tree, and keeps its veins and blotches
  const want = green.map((v) => toLinear(v / 255)), gain = want.map((v, k) => v / Math.max(1e-4, mean[k] / Math.max(1, n)));
  for (let o = 0; o < w * h; o++) {
    const all = [0, 1, 2].map((k) => (rgb[o * 3 + k] * gain[k]) / want[k]), light = all[0] * 0.3 + all[1] * 0.6 + all[2] * 0.1;
    for (let k = 0; k < 3; k++) rgb[o * 3 + k] = Math.min(1, want[k] * Math.min(1.9, light) ** 1.1 * Math.max(0.6, Math.min(1.6, all[k] / Math.max(1e-4, light))) ** 0.45);
  }
  // the rim has some of the paper in it: it takes the colour of the leaf next to it, and the last dot goes
  let good = a.map((v) => (v > 0.97 ? 1 : 0));
  for (let k = 0; k < (scan.mask ? 3 : 6); k++) good = good.map((v, o) => (v && good[o - 1] && good[o + 1] && good[o - w] && good[o + w] ? 1 : 0));
  for (let k = 0; k < 13; k++) {
    const now = good.slice();
    for (let y = 1; y + 1 < h; y++) for (let x = 1; x + 1 < w; x++) {
      const o = y * w + x;
      if (good[o]) continue;
      let n = 0;
      const c = [0, 0, 0];
      for (const q of [o - 1, o + 1, o - w, o + w]) if (good[q]) { n++; for (let i = 0; i < 3; i++) c[i] += rgb[q * 3 + i]; }
      if (!n) continue;
      now[o] = 1;
      for (let i = 0; i < 3; i++) rgb[o * 3 + i] = c[i] / n;
    }
    good = now;
  }
  const inside = ([x, y]: [number, number]): [number, number] => {
    if (scan.inPart) return [x, y];
    return [((x - fx) * p.w - frame[0]) / (frame[2] - frame[0]), ((y - fy) * p.h - frame[1]) / (frame[3] - frame[1])];
  };
  // only its own frame
  const [W, H] = [frame[2] - frame[0], frame[3] - frame[1]], leaf: Leaf = { w: W, h: H, rgb: new Float32Array(W * H * 3), a: new Float32Array(W * H), base: inside(scan.base), tip: inside(scan.tip) };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const o = (y + frame[1]) * w + x + frame[0], q = y * W + x;
    leaf.a[q] = a[o];
    for (let k = 0; k < 3; k++) leaf.rgb[q * 3 + k] = rgb[o * 3 + k];
  }
  return leaf;
}

/** a petal, paler at its edge */
function petal(tone: V3): Leaf {
  const w = 120, h = 120, leaf: Leaf = { w, h, rgb: new Float32Array(w * h * 3), a: new Float32Array(w * h), base: [0.5, 0.98], tip: [0.5, 0.03] };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = 1 - y / h, wide = 0.47 * Math.sin(Math.PI * Math.min(1, v * 0.86 + 0.06)) ** 0.7, o = y * w + x;
    leaf.a[o] = Math.abs(x / w - 0.5) < wide && v < 0.97 - 0.05 * Math.cos((x / w - 0.5) * 20) ? 1 : 0;
    const t = 0.62 + 0.45 * v + 0.05 * Math.cos((x / w - 0.5) * 60);
    for (let k = 0; k < 3; k++) leaf.rgb[o * 3 + k] = toLinear(tone[k] / 255) * t;
  }
  return leaf;
}

/** the leaf of the ginkgo: ribs that fan out from the stalk, a notch in the middle */
function fan(green: V3): Leaf {
  const w = 300, h = 240, leaf: Leaf = { w, h, rgb: new Float32Array(w * h * 3), a: new Float32Array(w * h), base: [0.5, 0.98], tip: [0.5, 0.05] };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (x - w / 2) / (h * 0.93), dy = (h * 0.98 - y) / (h * 0.93), a = Math.atan2(dx, dy), r = Math.hypot(dx, dy), o = y * w + x;
    const edge = (0.86 + 0.05 * Math.sin(a * 9) + 0.02 * Math.sin(a * 31)) * (1 - 0.45 * Math.exp(-((a / 0.05) ** 2)));
    leaf.a[o] = r < edge && Math.abs(a) < 1.08 - 0.25 * r ? 1 : 0;
    const rib = 0.9 + 0.16 * Math.cos(a * 90) + 0.1 * (1 - r);
    for (let k = 0; k < 3; k++) leaf.rgb[o * 3 + k] = toLinear(green[k] / 255) * rib;
  }
  return leaf;
}

/** four times as many dots as in the picture */
const FINER = 2;

class Canvas {
  readonly n: number;
  rgb: Float32Array;
  nrm: Float32Array;
  z: Float32Array;
  through: Float32Array;
  readonly side: number;
  readonly span: number;
  constructor(side: number, span: number) {
    this.side = side;
    this.span = span;
    this.n = side * FINER;
    const all = this.n * this.n;
    this.rgb = new Float32Array(all * 3);
    this.nrm = new Float32Array(all * 3);
    this.z = new Float32Array(all).fill(-1e9);
    this.through = new Float32Array(all).fill(1);
  }
  /** where the shoot that is being drawn sits on its bough: its foot, and its own x, y and z */
  seat: [V3, V3, V3, V3] | null = null;
  private seated(p: V3, way = false): V3 {
    if (!this.seat) return p;
    const [o, x, y, z] = this.seat;
    return [0, 1, 2].map((k) => (way ? 0 : o[k]) + x[k] * p[0] + y[k] * p[1] + z[k] * p[2]) as V3;
  }
  /** `shade` gives colour, gap and how much light gets through at u, v */
  triangle(p: V3[], nr: V3[], uv: Array<[number, number]>, shade: (u: number, v: number) => [number, number, number, number, number]): void {
    this.fill(p.map((q) => this.seated(q)), nr.map((q) => this.seated(q, true)), uv, shade);
  }
  private fill(p: V3[], nr: V3[], uv: Array<[number, number]>, shade: (u: number, v: number) => [number, number, number, number, number]): void {
    const { n, span } = this, s = n / span;
    const q = p.map(([x, y, z]) => [(x + span / 2) * s, n - y * s, z]);
    const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
    if (Math.abs(area) < 1e-6) return;
    const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]))), x1 = Math.min(n - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0])));
    const y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]))), y1 = Math.min(n - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1])));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const [px, py] = [x + 0.5, y + 0.5];
        const b = ((px - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (py - q[0][1])) / area;
        const c = ((q[1][0] - q[0][0]) * (py - q[0][1]) - (px - q[0][0]) * (q[1][1] - q[0][1])) / area, a = 1 - b - c;
        if (a < -1e-4 || b < -1e-4 || c < -1e-4) continue;
        const [r, g, bl, gap, th] = shade(a * uv[0][0] + b * uv[1][0] + c * uv[2][0], a * uv[0][1] + b * uv[1][1] + c * uv[2][1]);
        if (gap < 0.5) continue;
        const o = y * n + x, z = a * q[0][2] + b * q[1][2] + c * q[2][2];
        this.through[o] *= th;
        if (z <= this.z[o]) continue;
        this.z[o] = z;
        let m = unit([0, 1, 2].map((k) => a * nr[0][k] + b * nr[1][k] + c * nr[2][k]) as V3);
        if (m[2] < 0) m = [-m[0], -m[1], -m[2]];
        this.rgb.set([r, g, bl], o * 3);
        this.nrm.set(m, o * 3);
      }
  }
  stick(foot: V3, tip: V3, r0: number, r1: number, color: V3, needle = false): void {
    const from = this.seated(foot), to = this.seated(tip), d = unit([to[0] - from[0], to[1] - from[1], 0]), side: V3 = [-d[1], d[0], 0];
    // no thinner than a dot of the finished picture
    const least = (this.span / this.side) * (needle ? 0.35 : 0.62), [a, b] = [Math.max(r0, least), Math.max(r1, least)];
    const N = 4;
    for (let k = 0; k < N; k++) {
      const [s, t] = [k / N, (k + 1) / N].map((v) => v * 2 - 1);
      const n = (v: number): V3 => unit([side[0] * v, side[1] * v, Math.sqrt(Math.max(0.05, 1 - v * v))]);
      const P = [add(from, side, s * a), add(from, side, t * a), add(to, side, t * b), add(to, side, s * b)], M = [n(s), n(t), n(t), n(s)];
      const tone = (): [number, number, number, number, number] => [...color, 1, needle ? 0.085 : 0.02];
      this.fill([P[0], P[1], P[2]], [M[0], M[1], M[2]], [[0, 0], [0, 0], [0, 0]], tone);
      this.fill([P[0], P[2], P[3]], [M[0], M[2], M[3]], [[0, 0], [0, 0], [0, 0]], tone);
    }
  }
  /** colour with gaps; and light through, normal y, depth, normal x: `side`² dots of four bytes each */
  finish(): { look: Uint8Array; form: Uint8Array } {
    const { n, side, span } = this, look = new Uint8Array(side * side * 4), form = new Uint8Array(side * side * 4);
    // how much of the sky the leaves in front take away
    const open = new Float32Array(n * n);
    const reach = [0.012, 0.03, 0.06].map((m) => (m / span) * n * (span > 0.6 ? 1.4 : 1));
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const o = y * n + x;
        if (this.z[o] < -1e8) continue;
        let shut = 0;
        reach.forEach((r, k) => {
          for (let i = 0; i < 6; i++) {
            const a = i * 1.047 + k * 0.5, X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r);
            if (X < 0 || Y < 0 || X >= n || Y >= n) continue;
            const up = this.z[Y * n + X] - this.z[o];
            if (up > 0) shut += Math.min(1, up / (r * (span / n)) * 0.9);
          }
        });
        open[o] = 1 - 0.8 * (shut / 18);
      }
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const c = [0, 0, 0], m = [0, 0, 0];
        let have = 0, th = 0, op = 0;
        for (let j = 0; j < FINER; j++) for (let i = 0; i < FINER; i++) {
          const o = (y * FINER + j) * n + x * FINER + i;
          if (this.z[o] < -1e8) continue;
          have++;
          for (let k = 0; k < 3; k++) { c[k] += this.rgb[o * 3 + k]; m[k] += this.nrm[o * 3 + k]; }
          th += this.through[o];
          op += open[o];
        }
        const o = (y * side + x) * 4;
        if (!have) continue;
        const l = Math.hypot(...m) || 1;
        look.set([...c.map((v) => Math.min(255, Math.round(toDisplay(v / have) * 255))), Math.round((have / FINER ** 2) * 255)], o);
        form.set([Math.round(Math.sqrt(th / have) * 255), Math.round((m[1] / l) * 127 + 128), Math.round((op / have) * 255), Math.round((m[0] / l) * 127 + 128)], o);
      }
    return { look, form };
  }
}

/** A pine brush has three planes through a common stem. In the near picture
 * each is a separate sprig. For a distant bough, project the three together. */
function conifer(c: Canvas, s: Spray, needles: NonNullable<Spray['needles']>, random: () => number, bough: number) {
  const pine = needles.each === 'tuft', yew = needles.each === 'yew', spread = () => 2 * random() - 1;
  const wood = s.wood.map((v) => toLinear(v / 255) * 0.26) as V3, green = s.green.map((v) => toLinear(v / 255)) as V3;
  const shoot = (root: V3, angle: number, size: number, open: number) => {
    const axis: V3 = [Math.sin(angle), Math.cos(angle), 0], across: V3 = [axis[1], -axis[0], 0];
    const bend = spread() * (pine ? 0.016 : 0.032);
    const at = (u: number) => add(add(root, axis, size * u), across, bend * u * u);
    const woodEnd = pine ? 0.65 : 0.91;
    for (let k = 0; k < 5; k++) c.stick(at(k * woodEnd / 5), at((k + 1) * woodEnd / 5), s.thick * (1 - 0.15 * k), s.thick * (0.85 - 0.15 * k), wood);
    const rows = pine ? needles.many : Math.ceil(size * 0.77 / s.gap) * 2, planes = pine && bough > 1 ? 3 : 1;
    const phase = spread() * 0.45, old = spread() * 0.18;
    if (pine && random() < 0.28) {
      const bud = at(woodEnd);
      c.stick(bud, add(bud, axis, 0.027 + random() * 0.037), 0.0034, 0.0013, [0.29, 0.17, 0.055]);
    }
    for (let plane = 0; plane < planes; plane++) {
      const phi = planes > 1 ? phase + plane * Math.PI / 3 : 0;
      for (let j = 0; j < rows; j++) {
        if (yew && random() < 0.09) continue;
        const u = (j + random()) / rows, hand = j % 2 ? 1 : -1;
        const foot = at(pine ? 0.19 + 0.45 * u : 0.16 + 0.74 * u);
        const a = (pine ? 0.8 + old + 1.05 * Math.max(0, 1 - u * 4.8) - 0.48 * u ** 4 : 1.18 - 0.49 * u) + spread() * (pine ? 0.23 : 0.16);
        const roll = phi + spread() * (pine ? 0.78 : 0.34);
        const side: V3 = [across[0] * Math.cos(roll), across[1] * Math.cos(roll), Math.sin(roll)];
        const brightness = open * (0.45 + 1.15 * random()) * (0.39 + 1.34 * u ** 2) * (pine ? 1 : yew ? 0.91 : 0.53);
        const dry = pine && u < 0.13 && random() < 0.46;
        const tone = (light: number) => (dry ? wood : green).map((v, i) => v * brightness * light * (yew && i === 0 ? 1 + 0.21 * u : 1)) as V3;
        for (let k = 0; k < (pine ? 2 : 1); k++) {
          const slope = a + k * (0.05 + 0.09 * random()), length = needles.length * (0.79 + 0.28 * random()) * (pine ? 1 : 1 - 0.34 * u ** 4);
          const r = pine ? 0.00078 : length * (yew ? 0.048 : 0.061);
          const tip = add(add(foot, side, hand * length * Math.sin(slope)), axis, length * Math.cos(slope));
          const mid = add(add(foot, add(tip, foot, -1), 0.52), axis, length * (pine ? -0.044 + 0.053 * spread() : 0.085 + spread() * 0.035));
          c.stick(foot, mid, r, r, tone(0.52), true);
          c.stick(mid, tip, r, r * (pine ? 0.2 : 0.57), tone(1.28), true);
        }
      }
    }
  };
  const tip = (root: V3, angle: number, size: number, open: number) => {
    shoot(root, angle, size, open);
    const axis: V3 = [Math.sin(angle), Math.cos(angle), 0];
    if (s.arils && (bough === 1 || random() < 0.08)) {
      const p = add(root, axis, size * (0.24 + 0.32 * random()));
      p[2] += 0.012;
      c.stick(p, add(p, axis, 0.005), 0.0047, 0.0042, [0.64, 0.008, 0.003]);
    }
    if (pine || (yew && bough === 1)) return;
    // Older yew twigs carry a second, shorter comb on one side.
    if (yew) {
      const a = angle + spread() * 0.57;
      shoot(add(root, axis, size * 0.19), a, size * 0.63, open * 0.72);
      return;
    }
    // Short spruce needles leave room for a second set of side shoots.
    for (let i = 0; i < 6; i++) {
      const p = add(root, axis, size * (0.06 + 0.14 * i)), a = angle + (i % 2 ? -1 : 1) * (0.3 + random() * 0.44);
      const q = add(p, [Math.sin(a), Math.cos(a), spread() * 0.42], 0.018);
      c.stick(p, q, s.thick, s.thick * 0.75, wood);
      shoot(q, a, size * (0.68 - i * 0.07 + spread() * 0.11), open * (0.6 + 0.2 * i));
    }
  };
  if (bough === 1) {
    tip([0, 0, 0], 0, pine ? 0.255 + spread() * 0.012 : 0.215, pine ? 1.09 : 1);
  } else {
    // A woody leader, bare between forks. Each side branch turns up into
    // its own brush. Comb sprays follow the more horizontal yew branch.
    const W = s.span * bough, count = bough === 2 ? (pine ? 8 : yew ? 20 : 8) : (pine ? 21 : yew ? 47 : 20);
    const bias = spread() * 0.09;
    let last: V3 = [0, 0, 0];
    for (let j = 0; j <= count; j++) {
      const leading = j === count, side = j % 2 ? -1 : 1;
      const t = leading ? 1 : (j + 0.35 * random()) / count;
      const p: V3 = [W * (bias * t + spread() * 0.011), (0.09 + (0.79 - 0.24 / W) * t) * W, spread() * 0.012];
      const thick = s.thick * (2.2 - 1.28 * t);
      c.stick(last, p, thick + 0.0006, thick, wood);
      last = p;
      const angle = leading ? spread() * 0.23 : side * ((pine ? 0.43 : yew ? 0.85 : 1.02) - t * 0.23 + spread() * (pine ? 0.27 : yew ? 0.25 : 0.4));
      const reach = leading ? 0 : Math.min(W * (0.35 - 0.23 * t) * (1 + spread() * 0.37), W * 0.46 - 0.25 * Math.abs(Math.sin(angle)) - (pine ? 0.052 : 0.027) - side * p[0]);
      const end: V3 = [p[0] + side * reach, p[1] + reach * (0.47 + 0.29 * spread()) + (leading ? 0 : W * 0.048), p[2] + spread() * 0.065];
      if (!leading) {
        let start = p;
        for (let k = 1; k <= 4; k++) {
          const v = k / 4, q = add(p, add(end, p, -1), v);
          q[1] -= reach * (0.14 + spread() * 0.04) * Math.sin(v * Math.PI);
          c.stick(start, q, thick * (0.76 - 0.09 * (k - 1)), thick * (0.76 - 0.09 * k), wood);
          start = q;
        }
      }
      tip(end, angle, (pine ? 0.232 : 0.19) + spread() * 0.035, (pine ? 0.21 + 0.41 * t ** 2 : 0.41 + 0.54 * t ** 2) + 0.08 * spread());
    }
  }
  return c.finish();
}

/** `cushion`: so many leaves in a round tuft instead of along a twig, seen from outside a bush; `lying`: so many scattered on the ground; `bough`: a bough with shoots, so many times as wide as one of them */
export function drawSpray(s: Spray, side: number, seed: number, bare: boolean, cushion = 0, lying = 0, bough = 1): { look: Uint8Array; form: Uint8Array } {
  const R = randomFrom(seed), spread = () => R() * 2 - 1, gauss = () => (R() + R() + R() - 1.5) / 0.75;
  const c = new Canvas(side, s.span * bough), S = s.span;
  if (s.needles) return conifer(c, s, s.needles, R, bough);
  const leaves = s.scans.map((q) => cutOut(q, s.green));
  const wood = s.wood.map((v) => toLinear(v / 255)) as V3;

  /** a blade whose foot is at `at`, lying along `along`, its face towards `face` */
  const blade = (at: V3, along: V3, face: V3, length: number, tone: number, warm: number) => {
    const leaf = leaves[Math.floor(R() * leaves.length)];
    const ax = leaf.tip[0] - leaf.base[0], ay = (leaf.tip[1] - leaf.base[1]) * (leaf.h / leaf.w), l = Math.hypot(ax, ay);
    // the picture's x and y as steps along and across the leaf
    const scale = length / l, flip = R() < 0.5 ? -1 : 1;
    const f = unit(add(face, along, -dot(face, along))), across = cross(along, f);
    const W = 8, H = 10, corners: Array<{ p: V3; uv: [number, number] }> = [];
    const bend = s.droop * (0.4 + 1.5 * R() ** 1.5), fold = s.fold * (0.5 + 1.7 * R()), curl = spread() * 0.9 * s.fold;
    for (let j = 0; j <= H; j++)
      for (let i = 0; i <= W; i++) {
        const u = i / W, v = j / H, dx = (u - leaf.base[0]) * scale, dy = (v - leaf.base[1]) * (leaf.h / leaf.w) * scale;
        const t0 = (dx * ax + dy * ay) / l, q = ((-dx * ay + dy * ax) / l) * flip * (s.slim ?? 1);
        const t = s.late && t0 > 0 && t0 < length ? length * (t0 / length) ** s.late : t0;
        const k = t / length;
        const lift = Math.abs(q) * fold - bend * length * k * Math.abs(k) + curl * q * k;
        const p = add(add(add(at, along, t * (1 - 0.12 * bend * bend * k * k)), across, q * (1 - fold * fold * 0.4)), f, lift);
        corners.push({ p, uv: [u, v] });
      }
    const at_ = (i: number, j: number) => corners[j * (W + 1) + i].p;
    const normal = (i: number, j: number): V3 => {
      const a = at_(Math.min(W, i + 1), j), b = at_(Math.max(0, i - 1), j), d = at_(i, Math.min(H, j + 1)), e = at_(i, Math.max(0, j - 1));
      return unit(cross([a[0] - b[0], a[1] - b[1], a[2] - b[2]], [d[0] - e[0], d[1] - e[1], d[2] - e[2]]));
    };
    const shade = (u: number, v: number): [number, number, number, number, number] => {
      const x = Math.min(leaf.w - 1, Math.max(0, Math.round(u * leaf.w))), y = Math.min(leaf.h - 1, Math.max(0, Math.round(v * leaf.h))), o = y * leaf.w + x;
      const [r, g, b] = [leaf.rgb[o * 3], leaf.rgb[o * 3 + 1], leaf.rgb[o * 3 + 2]];
      return [r * tone * (1 + warm), g * tone, b * tone * (1 - warm), leaf.a[o], s.transmission ?? 0.5];
    };
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]] as const, P = q.map(([a, b]) => at_(a, b)), M = q.map(([a, b]) => normal(a, b)), U = q.map(([a, b]) => corners[b * (W + 1) + a].uv);
        c.triangle([P[0], P[1], P[2]], [M[0], M[1], M[2]], [U[0], U[1], U[2]], shade);
        c.triangle([P[0], P[2], P[3]], [M[0], M[2], M[3]], [U[0], U[2], U[3]], shade);
      }
  };

  const stalkColor = s.green.map((v, k) => toLinear((v * (k === 0 ? 1.25 : 1.05)) / 255)) as V3;
  /** a leaf, or what stands for one, from `at` on the twig */
  const leaf = (at: V3, way: V3, share = 1) => {
    if (bare) return;
    const size = (s.blade[0] + (s.blade[1] - s.blade[0]) * R() ** 1.3) * share;
    const tone = lying ? 0.4 + 0.95 * R() : 0.74 + 0.5 * R(), warm = gauss() * (lying ? 0.12 : 0.08);
    // what would be cut off by the edge of the picture is left out
    if (!cushion && !lying && (Math.abs(at[0] + way[0] * (s.stalk + size)) > S * 0.5 || at[1] + way[1] * (s.stalk + size) > S || Math.abs(at[0]) > S * 0.46)) return;
    // on the twig hardly two lie the same way: some hang on edge, some show their back
    const turn = cushion || lying ? 0.6 : 1.5, face = unit([gauss() * s.tilt * turn, gauss() * s.tilt * turn, 1]);
    const out = unit(add(way, [spread() * 0.25, spread() * 0.25, 0.2 + spread() * 0.3]));
    const foot = add(at, out, s.stalk * (0.7 + 0.6 * R()) * share);
    if (s.stalk > 0.008) c.stick(at, foot, 0.0011, 0.0009, stalkColor);
    const lie = unit([way[0] + spread() * 0.45, way[1] + spread() * 0.45, -0.12 + gauss() * s.tilt * (cushion || lying ? 0.4 : 1)]);
    if (!s.compound) return blade(foot, lie, face, size, tone, warm);
    const f = unit(add(face, lie, -dot(face, lie))), across = cross(lie, f);
    if (s.compound.kind === 'flower') {
      const n = s.compound.leaflets, turn = R() * 6.283;
      for (let i = 0; i < n; i++) {
        const a = turn + (i / n) * 6.283;
        blade(foot, unit(add([lie[0] * Math.cos(a) + across[0] * Math.sin(a), lie[1] * Math.cos(a) + across[1] * Math.sin(a), lie[2] * Math.cos(a) + across[2] * Math.sin(a)], f, 0.35)), f, size, tone * (0.92 + 0.16 * R()), 0);
      }
    } else if (s.compound.kind === 'palm') {
      const n = s.compound.leaflets;
      for (let i = 0; i < n; i++) {
        const a = ((i - (n - 1) / 2) / ((n - 1) / 2)) * 1.95, small = 1 - 0.42 * (Math.abs(a) / 1.95) ** 1.4;
        blade(foot, unit(add([lie[0] * Math.cos(a) + across[0] * Math.sin(a), lie[1] * Math.cos(a) + across[1] * Math.sin(a), lie[2] * Math.cos(a) + across[2] * Math.sin(a)], f, -0.25)), unit(add(f, [spread() * 0.25, spread() * 0.25, 0])), size * small, tone * (0.94 + 0.12 * R()), warm);
      }
    } else {
      const pairs = (s.compound.leaflets - 1) / 2, rib = s.compound.rib * (0.75 + 0.5 * R()) * share, bow = 0.5 * s.droop;
      const on = (t: number): V3 => add(add(foot, lie, rib * t), f, -bow * rib * t * t);
      for (let i = 0; i < 6; i++) c.stick(on(i / 6), on((i + 1) / 6), 0.0009, 0.0007, stalkColor);
      for (let i = 0; i < pairs; i++)
        for (const hand of [-1, 1]) {
          const t = (i + 0.6 + 0.12 * hand * R()) / pairs, a = hand * (1.15 + 0.2 * R()), small = 0.75 + 0.45 * Math.sin(Math.PI * Math.min(1, t * 0.8 + 0.15));
          blade(on(t), unit([lie[0] * Math.cos(a) + across[0] * Math.sin(a), lie[1] * Math.cos(a) + across[1] * Math.sin(a), lie[2] * Math.cos(a) + across[2] * Math.sin(a) + spread() * 0.2]), unit(add(f, [gauss() * 0.3, gauss() * 0.3, 0])), size * small, tone * (0.92 + 0.16 * R()), warm);
        }
      blade(on(1), lie, f, size, tone, warm);
    }
  };
  const room = Math.max(0.04, s.compound?.kind === 'feather' ? s.compound.rib * 0.8 : s.stalk + s.blade[1] * 0.8);

  /** a twig from `at` along `way`; its side twigs share its plane */
  const twig = (at: V3, way: V3, length: number, thick: number, level: number) => {
    const n = Math.max(2, Math.round(length / s.gap));
    let p = at, d = way, made = R() < 0.5 ? 1 : 0;
    const sides = level > 1 ? 0 : level ? (bare && s.twigs > 3 ? 4 : 0) : s.twigs + (bare ? 2 : 0);
    for (let i = 1; i <= n; i++) {
      const u = i / n;
      // buds sit on the outside of every kink
      const kink = s.order === 'alternate' ? (i % 2 ? 1 : -1) * 0.14 : 0;
      d = unit([d[0] + kink * d[1] + spread() * 0.09, d[1] - kink * d[0] + spread() * 0.06, spread() * 0.15 - 0.05 * u]);
      const q = add(p, d, length / n);
      c.stick(p, q, thick * (1 - 0.75 * (u - 1 / n)), thick * (1 - 0.75 * u), wood);
      const hands = s.order === 'opposite' ? [-1, 1] : [i % 2 ? 1 : -1];
      for (const hand of hands) {
        const a = hand * (0.7 + 0.35 * R()), w: V3 = unit([d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a), 0]);
        const side = made % 2 ? 1 : -1, w2 = Math.abs(a);
        const branch = sides && i < n && ((i * sides) / n) % 1 < sides / n;
        if (branch) made++;
        if (branch) {
          const go = s.order === 'opposite' ? w : unit([d[0] * Math.cos(side * w2) - d[1] * Math.sin(side * w2), d[0] * Math.sin(side * w2) + d[1] * Math.cos(side * w2), 0]);
          const free = (S * 0.5 - (bare ? 0.02 : room * 0.75) - q[0] * Math.sign(go[0])) / Math.max(0.05, Math.abs(go[0]));
          twig(q, go, Math.max(s.gap * 1.5, Math.min(free, length * (0.62 - 0.36 * u) * (0.8 + 0.4 * R()))), thick * 0.55, level + 1);
        }
        else leaf(q, w, i === 1 && !level ? 0.7 : 1);
        if (bare) c.stick(q, add(q, w, Math.min(0.009, S * 0.014)), 0.0022, 0.0012, wood);
      }
      p = q;
    }
    leaf(p, d);
    if (s.compound || s.order === 'opposite') { leaf(p, unit([d[1], -d[0], 0.2]), 0.9); leaf(p, unit([-d[1], d[0], 0.2]), 0.9); }
  };
  if (lying) {
    const free = 1 - (s.stalk * 1.3 + s.blade[1]) / S;
    for (let i = 0; i < lying; i++) {
      // turned about their middle, so that none is cut off
      const a = (i * 2.4 + R()) % 6.283, way: V3 = [Math.cos(a), Math.sin(a), 0], half = (s.stalk + s.blade[1]) / 2;
      // spread evenly, not in heaps
      leaf([(((i * 0.7549 + 0.4 * R()) % 1) - 0.5) * free * S - way[0] * half, S / 2 + (((i * 0.5698 + 0.4 * R()) % 1) - 0.5) * free * S - way[1] * half, i * 0.004], way);
    }
    return c.finish();
  }
  if (cushion) {
    const reach = Math.max(0.1, 0.49 - (s.stalk + s.blade[1] * (s.compound?.kind === 'flower' ? 1 : 0.95) + (s.compound?.kind === 'feather' ? s.compound.rib : 0)) / S);
    for (let i = 0; i < cushion; i++) {
      const a = R() * 6.283, q = Math.sqrt(R()) * reach * S, b = a + gauss() * 0.8;
      // those in the middle lie across it
      const back = Math.max(0, 1 - q / (reach * S)) * s.blade[1] * 0.8;
      leaf([Math.cos(a) * q - Math.cos(b) * back, S / 2 + Math.sin(a) * q - Math.sin(b) * back, (i / cushion) * 0.12 * S - (q * q) / S], unit([Math.cos(b), Math.sin(b), spread() * 0.3]));
    }
    return c.finish();
  }
  if (s.order === 'panicle') {
    // The lowest racemes fan out from the stalk. Towards the tip
    // the stalks shorten and only a few flowers have opened.
    c.stick([0, 0, 0], [0, S * 0.93, 0], s.thick, 0.0008, wood);
    for (let i = 0; i < s.twigs; i++) {
      const t = i / s.twigs, a = i * 2.4 + spread() * 0.26, reach = S * (0.08 + 0.28 * (1 - t)) * (0.85 + 0.15 * R());
      const axis: V3 = [Math.cos(a), 0.66 + 0.25 * R(), Math.sin(a)], at: V3 = [0, S * (0.14 + 0.75 * t), 0];
      c.stick(at, add(at, axis, reach), 0.0014, 0.0006, wood);
      for (let j = 0; j < reach / s.gap; j++) {
        const base = add(at, axis, (0.15 + 0.8 * (j * s.gap) / reach) * reach);
        const dir = unit([spread(), 0.85 + spread() * 0.35, spread()]), tip = add(base, dir, S * (0.05 + R() * 0.075));
        c.stick(base, tip, 0.0008, 0.0005, wood);
        for (let k = 0; k < 3; k++) {
          const side = unit([spread(), spread(), 0.2 + R()]);
          const foot = add(tip, side, 0.01);
          c.stick(tip, foot, 0.0005, 0.0004, wood);
          leaf(foot, side, 1 - t * 0.25);
        }
      }
    }
    return c.finish();
  }
  if (s.order === 'candle') {
    // a spike of flowers all round its stem, the lowest the longest open
    const n = Math.round((S * 0.86) / s.gap);
    c.stick([0, 0, 0], [0, S * 0.93, 0], s.thick, s.thick * 0.4, wood);
    for (let i = 0; i < n * 4; i++) {
      const t = ((i + R()) / (n * 4)) ** 1.1, a = i * 2.39996, wide = S * (0.05 + 0.17 * (1 - t) ** 0.75) * (0.55 + 0.6 * R()), out: V3 = [Math.cos(a), 0.3, Math.sin(a)];
      if (out[2] < -0.35) continue;
      const at: V3 = [out[0] * wide, S * (0.12 + 0.82 * t) + spread() * 0.006, out[2] * wide];
      // buds at the top, open flowers below, with a spot in the middle
      const f = unit(add(out, [gauss() * 0.6, gauss() * 0.6 + 0.2, gauss() * 0.6])), x = unit(cross(f, [0.01, 1, 0])), y = cross(f, x), size = (s.blade[0] + (s.blade[1] - s.blade[0]) * R()) * (1.2 - 0.75 * t), k0 = R() * 6.283, tone = 0.72 + 0.4 * R();
      for (let k = 0; k < 5; k++) {
        const b = k0 + k * 1.2566;
        blade(at, unit(add([x[0] * Math.cos(b) + y[0] * Math.sin(b), x[1] * Math.cos(b) + y[1] * Math.sin(b), x[2] * Math.cos(b) + y[2] * Math.sin(b)], f, 0.45)), f, size * (0.8 + 0.4 * R()), tone, 0.02);
      }
      c.stick(add(at, f, 0.002), add(at, f, 0.004), 0.0014, 0.0014, [0.55, 0.32, 0.12]);
    }
    return c.finish();
  }
  const shoot = () => {
    const d = unit([spread() * 0.12, 1, 0]);
    twig([0, 0, 0], d, Math.max(S * 0.5, S * 0.97 - room), s.thick, 0);
  };
  if (bough === 1) {
    shoot();
    return c.finish();
  }
  const W = S * bough;
  /** a limb from `at` with shoots on both sides and one at its end */
  const limb = (at: V3, way: V3, length: number, many: number, thick: number) => {
    c.seat = null;
    let p = at, d = way;
    for (let i = 1; i <= many; i++) {
      d = unit(add(d, [spread() * 0.16, spread() * 0.12, spread() * 0.2]));
      const q = add(p, d, length / many);
      c.seat = null;
      c.stick(p, q, thick * (1 - (0.6 * (i - 1)) / many), thick * (1 - (0.6 * i) / many), wood);
      p = q;
      const a = i === many ? spread() * 0.2 : (i % 2 ? 1 : -1) * (0.55 + 0.5 * R());
      // each a little out of the plane, and turned about itself
      const y = unit([d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a), spread() * 0.75]), f = unit([gauss() * 0.7, gauss() * 0.7, 1]);
      const x = unit(cross(y, f)), reach = S * 0.94;
      // what would stick out over the edge of the picture moves in
      const end = add(p, y, reach), o: V3 = [p[0] - Math.sign(end[0]) * Math.max(0, Math.abs(end[0]) - W * 0.41), p[1] - Math.max(0, end[1] - W * 0.94), p[2]];
      c.seat = [o, x, y, cross(x, y)];
      shoot();
      c.seat = null;
    }
  };
  if (bough < 3) {
    limb([0, 0, 0], [0, 1, 0], W * 0.52, 4, s.thick * 1.6);
    limb([0, W * 0.12, 0], unit([-0.8, 0.6, 0.1]), W * 0.22, 1, s.thick);
  } else {
    const n = 7;
    let p: V3 = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const q: V3 = [p[0] + spread() * 0.02 * W, W * (0.1 + (0.62 * (i + 1)) / n), p[2]], a = (i % 2 ? 1 : -1) * (1.15 - (0.75 * i) / n) + spread() * 0.15;
      c.stick(p, q, s.thick * (3 - (1.8 * i) / n), s.thick * (3 - (1.8 * (i + 1)) / n), wood);
      p = q;
      limb(q, unit([Math.sin(a), Math.cos(a), spread() * 0.6]), W * (0.27 - (0.1 * i) / n), 2, s.thick * 1.4);
    }
  }
  return c.finish();
}
