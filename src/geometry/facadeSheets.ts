import * as THREE from 'three';
import { SHARP } from '../render/sharp';

/**
 * Drawings of the façades, read by facadeMaterial.ts. A sheet holds two or more window axes across and storeys upward, ground first.
 * Red: height of the relief; green: brightness; blue: glass within a window's opening, trim colour outside it.
 */

export interface Sheet {
  map: THREE.CanvasTexture;
  /** cells across and up the sheet, storeys per texture unit */
  grid: [number, number, number];
  /** opening of the window in each storey, as fractions of its cell */
  openings: THREE.Vector4[];
  /** rise of a round head, as a fraction of the cell's height */
  arch: number;
  /** from the wall to the outer sash, metres */
  recess: number;
  /** how far the mouldings stand out at most, metres */
  tall: number;
  frame: string;
  /** a place across the cell where only the wall and the mouldings that run on are seen */
  pier: number;
  /** the wall there, storey by storey: share of the height, metres out */
  profile: Array<Array<[number, number]>>;
}

/** the relief spans this many metres; walls lie at WALL_LEVEL */
export const RELIEF = 0.54;
export const WALL_LEVEL = 0.36;
/** mouldings stand out this much further than drawn below */
const BOLD = 1.5;

type Stop = [at: number, out: number, shade?: number];
interface Paint {
  /** metres out of the wall */
  out?: number;
  shade?: number;
  /** 0..1 */
  blue?: number;
}

const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
let tallest = 0;
const ink = ({ out = 0, shade = 0.945, blue = 0 }: Paint) => {
  const by = out > 0 ? out * BOLD : out;
  tallest = Math.max(tallest, by);
  return `rgb(${clamp((WALL_LEVEL + by / RELIEF) * 255)},${clamp(shade * 255)},${clamp(blue * 255)})`;
};

/** x from the middle of the axis, y up from the floor, both in metres */
class Cell {
  constructor(
    readonly c: CanvasRenderingContext2D,
    readonly w: number,
    readonly h: number
  ) {}
  rect(x0: number, y0: number, x1: number, y1: number, p: Paint) {
    this.c.fillStyle = ink(p);
    this.c.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  shape(points: Array<[number, number]>, p: Paint) {
    this.c.fillStyle = ink(p);
    this.path(points);
    this.c.fill();
  }
  private path(points: Array<[number, number]>) {
    this.c.beginPath();
    points.forEach(([x, y], i) => (i ? this.c.lineTo(x, y) : this.c.moveTo(x, y)));
    this.c.closePath();
  }
  disc(x: number, y: number, r: number, p: Paint) {
    this.c.fillStyle = ink(p);
    this.c.beginPath();
    this.c.arc(x, y, r, 0, Math.PI * 2);
    this.c.fill();
  }
  private blend(x0: number, y0: number, x1: number, y1: number, stops: Stop[], blue: number) {
    const g = this.c.createLinearGradient(x0, y0, x1, y1);
    for (const [at, out, shade = 1] of stops) g.addColorStop(at, ink({ out, shade, blue }));
    return g;
  }
  /** moulding along x; stops run upward */
  mould(x0: number, y0: number, x1: number, y1: number, stops: Stop[], blue = 1) {
    this.c.fillStyle = this.blend(0, y0, 0, y1, stops, blue);
    this.c.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  /** moulding along y; stops run from x0 to x1 */
  post(x0: number, y0: number, x1: number, y1: number, stops: Stop[], blue = 1) {
    this.c.fillStyle = this.blend(x0, 0, x1, 0, stops, blue);
    this.c.fillRect(x0, y0, x1 - x0, y1 - y0);
  }
  /** soft shade that runs out downward */
  below(x0: number, x1: number, y: number, depth: number, dark = 0.16) {
    const c = this.c;
    c.globalCompositeOperation = 'multiply';
    const g = c.createLinearGradient(0, y, 0, y - depth);
    const v = clamp((1 - dark) * 255);
    g.addColorStop(0, `rgb(255,${v},255)`);
    g.addColorStop(1, 'rgb(255,255,255)');
    c.fillStyle = g;
    c.fillRect(x0, y - depth, x1 - x0, depth);
    c.globalCompositeOperation = 'source-over';
  }
}

export interface Opening {
  /** half width, sill and head, metres */
  half: number;
  y0: number;
  y1: number;
}

const HOOD: Stop[] = [[0, 0.05, 0.9], [0.3, 0.08, 0.95], [0.34, 0.13, 0.9], [0.62, 0.17, 1], [0.68, 0.2, 1], [1, 0.2, 1]];
const SILL: Stop[] = [[0, 0.05, 0.86], [0.35, 0.1, 0.94], [0.42, 0.14, 1], [1, 0.14, 1]];

/** Two casements under a transom light; `bars` are the glazing bars across each lower pane. */
function sash(k: Cell, o: Opening, { transom = 0.66, bars = [] as number[], leaves = 2, bar = 0.028, crown = 0 } = {}) {
  const { half: a, y0, y1 } = o;
  const [edge, stile, meet, rail] = [0.055, 0.062, 0.13, 0.1];
  k.rect(-a, y0, a, y1, { out: -0.07, shade: 0.93 });
  const inner = 2 * a - 2 * edge;
  const leaf = inner / leaves;
  const split = transom ? y0 + (y1 - y0) * transom : y1 - edge + rail / 2;
  const pane = (x0: number, py0: number, x1: number, py1: number) => {
    k.rect(x0 - 0.016, py0 - 0.016, x1 + 0.016, py1 + 0.016, { out: -0.085, shade: 0.76 });
    k.rect(x0, py0, x1, py1, { out: -0.11, shade: 0.5, blue: 1 });
  };
  for (let i = 0; i < leaves; i++) {
    const x0 = -a + edge + leaf * i + (i ? meet / 2 : stile);
    const x1 = -a + edge + leaf * (i + 1) - (i < leaves - 1 ? meet / 2 : stile);
    const low = [y0 + edge + stile + 0.03, ...bars.map((t) => y0 + (split - y0) * t), split - rail / 2 - 0.02];
    for (let b = 0; b + 1 < low.length; b++) pane(x0, low[b] + (b ? bar / 2 : 0), x1, low[b + 1] - (b + 2 < low.length ? bar / 2 : 0));
    if (!transom) continue;
    const [top0, top1] = [split + rail / 2 + 0.02, y1 - edge - stile * 0.8];
    const cols = crown || 1;
    for (let j = 0; j < cols; j++) {
      const w = (x1 - x0) / cols;
      pane(x0 + w * j + (j ? bar / 2 : 0), top0, x0 + w * (j + 1) - (j + 1 < cols ? bar / 2 : 0), top1);
    }
  }
  if (leaves > 1) k.post(-0.03, y0 + edge, 0.03, split - rail / 2, [[0, -0.06, 0.9], [0.3, -0.03, 1], [0.7, -0.03, 1], [1, -0.06, 0.9]], 0);
  if (transom) k.mould(-a + edge, split - 0.03, a - edge, split + 0.035, [[0, -0.06, 0.84], [0.5, -0.03, 1], [1, -0.03, 1]], 0);
}

/** moulded frame around an opening, with ears if `ear` */
function surround(k: Cell, o: Opening, width: number, out = 0.05, ear = 0) {
  const { half: a, y0, y1 } = o;
  const side: Stop[] = [[0, 0.01, 0.86], [0.12, out, 1], [0.55, out, 1], [0.62, out * 0.6, 0.9], [1, out * 0.6, 0.97]];
  k.post(-a - width, y0, -a, y1 + width, side);
  k.post(a, y0, a + width, y1 + width, side.map(([t, h, s]): Stop => [1 - t, h, s]).reverse());
  k.mould(-a - width - ear, y1, a + width + ear, y1 + width, side.map(([t, h, s]): Stop => [1 - t, h, s]).reverse());
  if (ear) for (const s of [-1, 1]) k.rect(Math.min(s * (a + width), s * (a + width + ear)), y1 - 0.24, Math.max(s * (a + width), s * (a + width + ear)), y1 + 0.01, { out, shade: 1, blue: 1 });
}

function sill(k: Cell, o: Opening, over: number, height = 0.13) {
  k.below(-o.half - over, o.half + over, o.y0 - height, 0.34);
  // rain runs off both ends
  for (const s of [-1, 1]) k.below(s * (o.half + over) - 0.07, s * (o.half + over) + 0.07, o.y0 - height, 0.8, 0.07);
  k.mould(-o.half - over, o.y0 - height, o.half + over, o.y0, SILL);
}

function hood(k: Cell, o: Opening, y: number, over: number, height = 0.2) {
  k.below(-o.half - over, o.half + over, y, 0.26, 0.2);
  k.mould(-o.half - over, y, o.half + over, y + height, HOOD);
}

function console_(k: Cell, x: number, y0: number, y1: number, w = 0.13) {
  k.post(x - w / 2, y0, x + w / 2, y1, [[0, 0.06, 0.88], [0.3, 0.13, 1], [0.5, 0.1, 0.92], [0.7, 0.13, 1], [1, 0.06, 0.88]]);
  k.disc(x, y0 + w * 0.45, w * 0.46, { out: 0.09, shade: 0.95, blue: 1 });
}

/** triangular or segmental gable over a hood */
function pediment(k: Cell, o: Opening, y: number, over: number, rise: number, round: boolean) {
  const c = k.c;
  const W = o.half + over;
  const line = (inset: number): Array<[number, number]> => {
    if (!round) return [[-W + inset * 2.4, y], [0, y + rise - inset], [W - inset * 2.4, y]];
    const r = (W * W + rise * rise) / (2 * rise);
    const a = Math.asin(Math.min(1, W / r));
    return Array.from({ length: 25 }, (_, i): [number, number] => {
      const t = -a + (2 * a * i) / 24;
      return [Math.sin(t) * (r - inset) * (1 - inset * 0.4), Math.max(y, y + rise - r + Math.cos(t) * (r - inset))];
    });
  };
  k.shape(line(0), { out: 0.2, shade: 1, blue: 1 });
  k.shape(line(0.05), { out: 0.14, shade: 0.95, blue: 1 });
  k.shape(line(0.1), { out: 0.1, shade: 0.88, blue: 1 });
  k.shape(line(0.13), { out: 0.03, shade: 0.93, blue: 0.4 });
  k.mould(-W, y - 0.005, W, y + 0.05, [[0, 0.17], [1, 0.2]]);
  const g = c.createRadialGradient(0, y + rise * 0.36, 0, 0, y + rise * 0.36, rise * 0.3);
  g.addColorStop(0, ink({ out: 0.1, shade: 1, blue: 1 }));
  g.addColorStop(0.75, ink({ out: 0.07, shade: 0.95, blue: 1 }));
  g.addColorStop(1, ink({ out: 0.03, shade: 0.9, blue: 0.4 }));
  c.fillStyle = g;
  c.beginPath();
  c.arc(0, y + rise * 0.36, rise * 0.3, 0, Math.PI * 2);
  c.fill();
}

/** string course over the whole width, its top at `y` */
function course(k: Cell, y: number, height: number, out = 0.1) {
  k.below(-k.w / 2, k.w / 2, y - height, 0.3, 0.14);
  k.mould(-k.w / 2, y - height, k.w / 2, y, [[0, out * 0.3, 0.88], [0.25, out * 0.45, 0.95], [0.32, out * 0.8, 0.9], [0.7, out, 1], [1, out, 1]]);
}

/** half the width of a baluster, from its foot to its head */
const TURNED = [[0, 0.056], [0.09, 0.056], [0.1, 0.036], [0.14, 0.036], [0.2, 0.05], [0.27, 0.062], [0.35, 0.067], [0.44, 0.063], [0.54, 0.051], [0.64, 0.038], [0.74, 0.03], [0.82, 0.028], [0.83, 0.042], [0.88, 0.042], [0.89, 0.034], [0.91, 0.052], [1, 0.052]];

function balusters(k: Cell, o: Opening, y0: number, y1: number) {
  const a = o.half + 0.06;
  k.rect(-a, y0, a, y1, { out: -0.01, shade: 0.78, blue: 1 });
  const n = Math.round((2 * a) / 0.2);
  for (let i = 0; i < n; i++) {
    const x = -a + ((i + 0.5) * 2 * a) / n;
    // turned: rounder and brighter towards its middle
    for (const r of [1, 0.93, 0.82, 0.68, 0.5, 0.28]) {
      const side = TURNED.map(([t, w]): [number, number] => [w * r, y0 + (y1 - y0) * t]);
      const up = Math.sqrt(1 - r * r);
      k.shape([...side.map(([w, y]): [number, number] => [x - w, y]), ...side.reverse().map(([w, y]): [number, number] => [x + w, y])], { out: 0.02 + 0.07 * up, shade: 0.86 + 0.14 * up, blue: 1 });
    }
  }
}

/** joints of banded ashlar */
function bands(k: Cell, y0: number, y1: number, step: number, joint = 0.045, blocks = 0) {
  const n = Math.max(1, Math.round((y1 - y0) / step));
  const s = (y1 - y0) / n;
  for (let i = 0; i <= n; i++) {
    const y = y0 + i * s;
    if (i < n && blocks) {
      for (let x = -k.w / 2 + (i % 2 ? blocks / 2 : 0); x < k.w / 2 + 0.01; x += blocks) k.post(x - joint / 2, y, x + joint / 2, y + s, [[0, 0, 0.93], [0.5, -0.045, 0.74], [1, 0, 0.97]], 0);
    }
    k.mould(-k.w / 2, y - joint / 2, k.w / 2, y + joint / 2, [[0, 0, 1], [0.5, -0.045, 0.72], [1, 0, 0.93]], 0);
  }
}

interface Spec {
  /** width of an axis and height of a storey, metres */
  axis: number;
  storey: number;
  across: number;
  size: [number, number];
  perUnit?: number;
  arch?: number;
  recess?: number;
  frame?: string;
  /** storeys from the bottom of the sheet */
  rows: Array<{ window: Opening; draw: (k: Cell, o: Opening, col: number) => void }>;
}

/** points of a line that stray more than `off` from it */
function simpler(p: Array<[number, number]>, off: number, tall: number): Array<[number, number]> {
  if (p.length < 3) return p;
  const [[y0, x0], [y1, x1]] = [p[0], p[p.length - 1]];
  let far = off, at = 0;
  for (let i = 1; i < p.length - 1; i++) {
    const l = Math.hypot((y1 - y0) * tall, x1 - x0) || 1;
    const d = Math.abs((p[i][0] - y0) * tall * (x1 - x0) - (p[i][1] - x0) * (y1 - y0) * tall) / l;
    if (d > far) [far, at] = [d, i];
  }
  return at ? [...simpler(p.slice(0, at + 1), off, tall), ...simpler(p.slice(at), off, tall).slice(1)] : [p[0], p[p.length - 1]];
}

/** Looks for the plainest place between two windows and reads off the mouldings there. */
function readPier(c: CanvasRenderingContext2D, cw: number, ch: number, rows: number, openings: THREE.Vector4[], storey: number): Pick<Sheet, 'pier' | 'profile'> {
  const { data, width, height } = c.getImageData(0, 0, Math.round(cw), Math.round(ch * rows));
  const out = (x: number, y: number) => (data[(y * width + x) * 4] / 255 - WALL_LEVEL) * RELIEF;
  let [pier, least] = [0.02, Infinity];
  const inner = Math.min(...openings.map((o) => o.x));
  for (let k = 0; k < 24; k++) {
    const at = 0.012 + (inner * 0.8 * k) / 24, x = Math.min(width - 1, Math.round(at * width));
    let sum = 0;
    for (let y = 0; y < height; y += 2) sum += Math.abs(out(x, y));
    if (sum < least * 0.93) [pier, least] = [at, sum];
  }
  const x = Math.min(width - 1, Math.round(pier * width));
  const profile = Array.from({ length: rows }, (_, r) => {
    const line = Array.from({ length: Math.round(ch) }, (_, i): [number, number] => {
      const o = out(x, Math.min(height - 1, height - 1 - Math.round(r * ch) - i));
      return [(i + 0.5) / ch, Math.abs(o) < 0.006 ? 0 : o];
    });
    line[0][0] = 0;
    line[line.length - 1][0] = 1;
    return simpler(line, 0.011, storey);
  });
  return { pier, profile };
}

function sheet({ axis, storey, across, size: units, rows, perUnit = 2, arch = 0, recess = 0.2, frame = '#efebe2' }: Spec): Sheet {
  const canvas = document.createElement('canvas');
  const size = units.map((n) => n * SHARP);
  [canvas.width, canvas.height] = size;
  const c = canvas.getContext('2d', { willReadFrequently: true })!;
  tallest = 0;
  c.fillStyle = ink({});
  c.fillRect(0, 0, size[0], size[1]);
  const [cw, ch] = [size[0] / across, size[1] / rows.length];
  rows.forEach(({ window, draw }, r) => {
    for (let col = 0; col < across; col++) {
      c.save();
      c.beginPath();
      c.rect(col * cw, size[1] - (r + 1) * ch, cw, ch);
      c.clip();
      c.setTransform(cw / axis, 0, 0, -ch / storey, (col + 0.5) * cw, size[1] - r * ch);
      draw(new Cell(c, axis, storey), window, col);
      c.restore();
    }
  });
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  const openings = Array.from({ length: 4 }, (_, i) => {
    const o = rows[Math.min(i, rows.length - 1)].window;
    return new THREE.Vector4(0.5 - o.half / axis, o.y0 / storey, 0.5 + o.half / axis, o.y1 / storey);
  });
  return { map, grid: [across, rows.length, perUnit], openings, arch: arch / storey, recess, tall: tallest, frame, ...readPier(c, cw, ch, rows.length, openings, storey) };
}

const TALL: [number, number] = [512, 1024];
const SQUARE: [number, number] = [512, 512];

/** Ringstraße blocks: gables over the main floor, plainer towards the eaves */
export const gruenderzeitSheet = (): Sheet => {
  const at = (y0: number, h: number, half = 0.6): Opening => ({ half, y0, y1: y0 + h });
  return sheet({
    axis: 2.7, storey: 3.8, across: 2, size: TALL,
    rows: [
      { window: at(0.78, 2.16), draw: (k, o, col) => {
        course(k, 0.2, 0.2, 0.13);
        balusters(k, o, 0.24, o.y0 - 0.14);
        surround(k, o, 0.15);
        sash(k, o);
        sill(k, o, 0.2);
        for (const s of [-1, 1]) console_(k, s * (o.half + 0.2), o.y1 - 0.12, o.y1 + 0.24);
        hood(k, o, o.y1 + 0.22, 0.33, 0.16);
        pediment(k, o, o.y1 + 0.38, 0.33, 0.4, col === 1);
      } },
      { window: at(0.75, 2.08), draw: (k, o) => {
        course(k, 0.12, 0.12, 0.06);
        surround(k, o, 0.15, 0.05, 0.06);
        sash(k, o);
        k.rect(-o.half, 0.24, o.half, o.y0 - 0.16, { out: 0.03, shade: 0.99, blue: 0.5 });
        sill(k, o, 0.18);
        k.shape([[-0.1, o.y1], [-0.15, o.y1 + 0.3], [0.15, o.y1 + 0.3], [0.1, o.y1]], { out: 0.12, shade: 1, blue: 1 });
        hood(k, o, o.y1 + 0.26, 0.3);
      } },
      { window: at(0.74, 2.0), draw: (k, o) => {
        course(k, 0.1, 0.1, 0.05);
        surround(k, o, 0.14, 0.045);
        sash(k, o);
        sill(k, o, 0.16);
        hood(k, o, o.y1 + 0.16, 0.2, 0.14);
      } },
      { window: at(0.74, 1.96), draw: (k, o) => {
        surround(k, o, 0.12, 0.03);
        sash(k, o);
        sill(k, o, 0.13, 0.1);
      } },
    ],
  });
};

export const palaisSheet = (): Sheet => {
  const pilaster = (k: Cell, capital: boolean) => {
    for (const s of [-1, 1]) {
      const [x0, x1] = s < 0 ? [-k.w / 2 - 0.2, -k.w / 2 + 0.2] : [k.w / 2 - 0.2, k.w / 2 + 0.2];
      k.post(x0, 0, x1, k.h, [[0, 0, 0.88], [0.06, 0.07, 1], [0.94, 0.07, 1], [1, 0, 0.88]]);
      if (capital) k.mould(x0 - 0.05, k.h - 0.62, x1 + 0.05, k.h - 0.2, [[0, 0.06, 0.9], [0.1, 0.11, 1], [0.2, 0.08, 0.9], [0.7, 0.12, 0.98], [0.78, 0.15, 1], [1, 0.15, 1]]);
    }
  };
  return sheet({
    axis: 3, storey: 4.1, across: 2, size: TALL, recess: 0.25,
    rows: [
      { window: { half: 0.68, y0: 0.72, y1: 3.02 }, draw: (k, o, col) => {
        course(k, 0.22, 0.22, 0.12);
        pilaster(k, false);
        k.rect(-o.half - 0.1, 0.28, o.half + 0.1, o.y0 - 0.14, { out: 0.03, shade: 0.97, blue: 1 });
        k.rect(-o.half + 0.06, 0.35, o.half - 0.06, o.y0 - 0.2, { out: 0.0, shade: 0.9, blue: 0.5 });
        surround(k, o, 0.17, 0.06, 0.05);
        sash(k, o, { transom: 0.68 });
        sill(k, o, 0.2);
        for (const s of [-1, 1]) console_(k, s * (o.half + 0.24), o.y1 - 0.2, o.y1 + 0.2);
        hood(k, o, o.y1 + 0.19, 0.4, 0.15);
        pediment(k, o, o.y1 + 0.34, 0.4, 0.46, col === 0);
      } },
      { window: { half: 0.6, y0: 1.1, y1: 2.55 }, draw: (k, o) => {
        pilaster(k, true);
        course(k, k.h, 0.18, 0.12);
        surround(k, o, 0.16, 0.05, 0.08);
        sash(k, o, { transom: 0.6 });
        sill(k, o, 0.18);
        k.shape([[-0.09, o.y1], [-0.13, o.y1 + 0.27], [0.13, o.y1 + 0.27], [0.09, o.y1]], { out: 0.11, shade: 1, blue: 1 });
      } },
      { window: { half: 0.62, y0: 0.8, y1: 2.9 }, draw: (k, o) => {
        course(k, 0.12, 0.12, 0.06);
        surround(k, o, 0.15, 0.05, 0.06);
        sash(k, o);
        sill(k, o, 0.18);
        hood(k, o, o.y1 + 0.2, 0.24, 0.16);
      } },
      { window: { half: 0.6, y0: 0.9, y1: 2.8 }, draw: (k, o) => {
        surround(k, o, 0.12, 0.03);
        sash(k, o);
        sill(k, o, 0.13, 0.1);
      } },
    ],
  });
};

/** Old town houses: smooth plaster, flush windows with glazing bars */
export const biedermeierSheet = (shutters = false): Sheet => {
  const o: Opening = { half: 0.53, y0: 0.78, y1: 2.68 };
  const leaf = (k: Cell, s: number) => {
    const [x0, x1] = s < 0 ? [-o.half - 0.56, -o.half - 0.03] : [o.half + 0.03, o.half + 0.56];
    k.rect(x0, o.y0, x1, o.y1, { out: 0.06, shade: 0.95, blue: 1 });
    for (const [a, b] of [[o.y0 + 0.09, (o.y0 + o.y1) / 2 - 0.05], [(o.y0 + o.y1) / 2 + 0.05, o.y1 - 0.09]])
      for (let y = a; y < b - 0.03; y += 0.062) k.mould(x0 + 0.07, y, x1 - 0.07, y + 0.062, [[0, 0.055, 1], [0.7, 0.03, 0.72], [0.75, 0.02, 0.45], [1, 0.02, 0.45]]);
  };
  const row = (kind: number) => (k: Cell) => {
    if (kind < 2 && !shutters) course(k, 0.12, 0.12, kind ? 0.04 : 0.07);
    if (!shutters) surround(k, o, kind === 3 ? 0.1 : 0.13, kind === 3 ? 0.02 : 0.03);
    sash(k, o, { bars: [0.5], transom: 0.68 });
    k.below(-o.half - 0.1, o.half + 0.1, o.y0 - 0.09, 0.3);
    k.mould(-o.half - 0.1, o.y0 - 0.09, o.half + 0.1, o.y0, SILL, shutters ? 0 : 1);
    if (kind === 0 && !shutters) hood(k, o, o.y1 + 0.2, 0.22, 0.14);
    if (kind === 1 && !shutters) hood(k, o, o.y1 + 0.13, 0.13, 0.09);
    if (shutters) for (const s of [-1, 1]) leaf(k, s);
  };
  return sheet({ axis: 2.6, storey: 3.5, across: 2, size: shutters ? SQUARE : TALL, recess: 0.11, rows: (shutters ? [3, 3] : [0, 1, 2, 3]).map((kind) => ({ window: o, draw: row(kind) })) });
};

/** Around 1900: flat ribbons between the axes, a frieze under each storey, small panes above */
export const jugendstilSheet = (): Sheet => {
  const o: Opening = { half: 0.56, y0: 0.62, y1: 2.98 };
  const wreath = (k: Cell, x: number, y: number, r: number) => {
    k.disc(x, y, r, { out: 0.07, shade: 0.98, blue: 1 });
    k.disc(x, y, r * 0.62, { out: 0.01, shade: 0.9, blue: 1 });
    k.disc(x, y, r * 0.3, { out: 0.06, shade: 1, blue: 1 });
  };
  const draw = (kind: number) => (k: Cell) => {
    for (const s of [-1, 1]) {
      const x = (s * k.w) / 2;
      for (const d of [-0.17, 0, 0.17]) if (kind < 3) k.post(x + d - 0.05, 0, x + d + 0.05, k.h, [[0, 0, 0.92], [0.2, 0.035, 1], [0.8, 0.035, 1], [1, 0, 0.92]]);
      if (kind === 0) wreath(k, x, k.h - 0.42, 0.24);
    }
    if (kind < 2) {
      course(k, 0.09, 0.09, 0.05);
      k.rect(-o.half, 0.17, o.half, o.y0 - 0.16, { out: 0.015, shade: 0.94, blue: 0.7 });
      for (let i = 0; i < 6; i++) {
        const x = -o.half + ((i + 0.5) * 2 * o.half) / 6;
        k.rect(x - 0.065, 0.24, x + 0.065, 0.37, { out: 0.05, shade: 1, blue: 1 });
        k.rect(x - 0.028, 0.28, x + 0.028, 0.33, { out: 0.0, shade: 0.8, blue: 1 });
      }
    }
    surround(k, o, 0.09, 0.03);
    sash(k, o, { transom: 0.7, crown: 3, bar: 0.024 });
    sill(k, o, 0.12, 0.09);
    if (kind === 0) hood(k, o, o.y1 + 0.12, 0.12, 0.11);
    if (kind === 1) for (const x of [-0.36, 0, 0.36]) k.post(x - 0.05, o.y1 + 0.1, x + 0.05, o.y1 + 0.42, [[0, 0.02, 0.9], [0.5, 0.06, 1], [1, 0.02, 0.9]]);
  };
  return sheet({ axis: 2.3, storey: 3.7, across: 2, size: TALL, recess: 0.18, rows: [0, 1, 2, 3].map((kind) => ({ window: o, draw: draw(kind) })) });
};

/** Post-war fronts: smooth render or slabs, no mouldings */
export const modernSheet = (): Sheet => {
  const o: Opening = { half: 0.7, y0: 0.9, y1: 2.55 };
  return sheet({
    axis: 2.7, storey: 3.3, across: 2, size: SQUARE, recess: 0.17, frame: '#e4e3de',
    rows: [0, 1].map(() => ({ window: o, draw: (k: Cell) => {
      k.mould(-k.w / 2, 0, k.w / 2, 0.025, [[0, -0.02, 0.8], [1, 0, 0.94]], 0);
      k.post(-o.half - 0.05, o.y0, -o.half, o.y1 + 0.05, [[0, 0, 0.9], [0.3, 0.02, 1], [1, 0.02, 1]]);
      k.post(o.half, o.y0, o.half + 0.05, o.y1 + 0.05, [[0, 0.02, 1], [0.7, 0.02, 1], [1, 0, 0.9]]);
      k.mould(-o.half - 0.05, o.y1, o.half + 0.05, o.y1 + 0.05, [[0, 0.02, 1], [1, 0.02, 1]]);
      sash(k, o, { transom: 0, leaves: 2 });
      sill(k, o, 0.08, 0.06);
    } })),
  });
};

/** Stone grid with bands of windows; an axis is one light */
export const ribbonSheet = (): Sheet => {
  const o: Opening = { half: 0.61, y0: 0.88, y1: 2.45 };
  return sheet({
    axis: 1.3, storey: 3.4, across: 4, size: SQUARE, recess: 0.2, frame: '#3a4046',
    rows: [0, 1].map(() => ({ window: o, draw: (k: Cell) => {
      bands(k, 0.04, 0.8, 0.76, 0.02);
      bands(k, 2.55, 3.4, 0.85, 0.02);
      k.post(-k.w / 2 - 0.01, 0, -k.w / 2 + 0.01, k.h, [[0, -0.02, 0.82], [1, -0.02, 0.82]], 0);
      sash(k, o, { transom: 0.76, leaves: 1 });
      k.mould(-k.w / 2, o.y0 - 0.06, k.w / 2, o.y0, SILL, 0);
    } })),
  });
};

/** Smooth render with French windows behind thin railings (Hochhaus Herrengasse, 1932) */
export const frenchSheet = (): Sheet => {
  const o: Opening = { half: 0.74, y0: 0.1, y1: 2.6 };
  return sheet({
    axis: 3.3, storey: 3.5, across: 2, size: SQUARE, recess: 0.18, frame: '#e6e4dd',
    rows: [0, 1].map(() => ({ window: o, draw: (k: Cell) => {
      surround(k, o, 0.05, 0.015);
      sash(k, o, { transom: 0, leaves: 2 });
      const iron: Paint = { out: -0.03, shade: 0.13 };
      for (const y of [0.16, 1.0, 1.08]) k.rect(-o.half, y, o.half, y + 0.035, iron);
      for (let i = 0; i <= 12; i++) k.rect(-o.half + (i * 2 * o.half) / 12 - 0.009, 0.16, -o.half + (i * 2 * o.half) / 12 + 0.009, 1.08, iron);
    } })),
  });
};

/** Churches and monasteries: ashlar and round-headed windows with leaded panes */
export const monumentalSheet = (): Sheet => {
  const o: Opening = { half: 0.8, y0: 0.7, y1: 3.7 };
  return sheet({
    axis: 4.6, storey: 4.4, across: 2, size: SQUARE, arch: 0.8, recess: 0.3, frame: '#7d7a74',
    rows: [0, 1].map(() => ({ window: o, draw: (k: Cell) => {
      bands(k, 0, k.h, 0.55, 0.02, 1.15);
      const c = k.c;
      for (const [r, p] of [[0.2, { out: 0.05, shade: 1, blue: 1 }], [0.09, { out: 0.02, shade: 0.9, blue: 1 }]] as Array<[number, Paint]>) {
        c.fillStyle = ink(p);
        c.beginPath();
        c.moveTo(-o.half - r, o.y0);
        c.lineTo(-o.half - r, o.y1 - 0.8);
        c.arc(0, o.y1 - 0.8, o.half + r, Math.PI, 0, true);
        c.lineTo(o.half + r, o.y0);
        c.fill();
      }
      k.rect(-o.half, o.y0, o.half, o.y1, { out: -0.07, shade: 0.9 });
      for (let x = 0; x < 4; x++)
        for (let y = 0; y < 8; y++) k.rect(-o.half + x * 0.4 + 0.02, o.y0 + y * 0.375 + 0.02, -o.half + x * 0.4 + 0.38, o.y0 + y * 0.375 + 0.355, { out: -0.1, shade: 0.5, blue: 1 });
      sill(k, o, 0.2, 0.16);
    } })),
  });
};

export type PlinthStyle = 'commercial' | 'palais' | 'modern';
export const PLINTH_TEX_HEIGHT = 6.4;

/** One shop axis of the ground floor: granite foot, banded ashlar, belt course at 4.3 m and a mezzanine window above */
export const plinthSheet = (style: PlinthStyle): Sheet => {
  const o: Opening = style === 'modern' ? { half: 1.25, y0: 4.62, y1: 5.8 } : { half: 0.56, y0: 4.68, y1: 5.86 };
  return sheet({
    axis: 3.2, storey: PLINTH_TEX_HEIGHT, across: 1, size: [256, 512], perUnit: 1, recess: 0.2,
    rows: [{ window: o, draw: (k: Cell) => {
      if (style === 'modern') bands(k, 0.5, 4.05, 1.18, 0.02, 1.07);
      else bands(k, 0.5, 4.05, style === 'palais' ? 0.59 : 0.44, style === 'palais' ? 0.055 : 0.04, style === 'palais' ? 1.6 : 0);
      k.mould(-k.w / 2, 0, k.w / 2, 0.5, [[0, 0.05, 0.6], [0.88, 0.05, 0.66], [1, 0.01, 0.72]], 0);
      course(k, 4.3, 0.24, 0.12);
      if (style !== 'modern') surround(k, o, 0.12, 0.04);
      sash(k, o, { transom: 0, leaves: style === 'modern' ? 3 : 2, bars: style === 'modern' ? [] : [0.52] });
      sill(k, o, 0.12, 0.09);
      course(k, 6.4, 0.22, 0.1);
    } }],
  });
};

/** Ground floors beyond the edge of the map, where no shops are built: one axis of a shop, a shop with its door, a window in rusticated render and a house door, storey by storey */
export const streetSheet = (): Sheet => {
  const wall = (k: Cell, o: Opening, courses: boolean) => {
    if (courses) bands(k, 0.62, 4.1, 0.5, 0.05);
    k.mould(-k.w / 2, 0, k.w / 2, 0.62, [[0, 0.05, 0.6], [0.9, 0.05, 0.68], [1, 0.01, 0.74]], 0);
    course(k, 4.6, 0.3, 0.13);
    if (!courses) for (const s of [-1, 1]) k.post(s * 1.42 - 0.09, 0.62, s * 1.42 + 0.09, 4.05, [[0, 0.01, 0.9], [0.2, 0.05, 1], [0.8, 0.05, 1], [1, 0.01, 0.9]]);
  };
  const board = (k: Cell, o: Opening) => {
    k.mould(-o.half - 0.1, o.y1 + 0.08, o.half + 0.1, o.y1 + 0.62, [[0, 0.05, 0.86], [0.1, 0.07, 1], [0.86, 0.07, 1], [0.9, 0.11, 1], [1, 0.11, 1]], 0.6);
    k.below(-o.half - 0.1, o.half + 0.1, o.y1 + 0.08, 0.2, 0.2);
  };
  const pane = (k: Cell, x0: number, y0: number, x1: number, y1: number) => {
    k.rect(x0 - 0.02, y0 - 0.02, x1 + 0.02, y1 + 0.02, { out: -0.09, shade: 0.7 });
    k.rect(x0, y0, x1, y1, { out: -0.11, shade: 0.5, blue: 1 });
  };
  const leaf = (k: Cell, x0: number, x1: number, low: number, high: number) => {
    k.rect(x0, low, x1, high, { out: -0.05, shade: 1 });
    for (const [a, b] of [[0.12, 0.72], [0.86, 1.2], [1.34, high - low - 0.14]]) {
      k.rect(x0 + 0.11, low + a, x1 - 0.11, low + b, { out: -0.075, shade: 0.66 });
      k.rect(x0 + 0.15, low + a + 0.05, x1 - 0.15, low + b - 0.03, { out: -0.055, shade: 0.94 });
    }
  };
  const shop: Opening = { half: 1.2, y0: 0.34, y1: 3.42 }, entry: Opening = { half: 1.2, y0: 0.04, y1: 3.42 }, window: Opening = { half: 0.62, y0: 1.3, y1: 3.42 }, door: Opening = { half: 0.98, y0: 0.02, y1: 3.62 };
  return sheet({
    axis: 3, storey: 4.6, across: 1, size: [256, 1024], perUnit: 4, recess: 0.24, frame: '#4b443b',
    rows: [
      { window: shop, draw: (k, o) => {
        wall(k, o, false);
        k.rect(-o.half, o.y0, o.half, o.y1, { out: -0.06, shade: 0.94 });
        pane(k, -o.half + 0.07, o.y0 + 0.3, o.half - 0.07, 2.66);
        for (const s of [-1, 1]) pane(k, s < 0 ? -o.half + 0.07 : 0.035, 2.76, s < 0 ? -0.035 : o.half - 0.07, o.y1 - 0.07);
        board(k, o);
      } },
      { window: entry, draw: (k, o) => {
        wall(k, o, false);
        k.rect(-o.half, o.y0, o.half, o.y1, { out: -0.06, shade: 0.94 });
        pane(k, -o.half + 0.07, 0.62, -0.02, 2.66);
        pane(k, 0.16, 0.36, o.half - 0.16, 2.5);
        for (const s of [-1, 1]) pane(k, s < 0 ? -o.half + 0.07 : 0.1, 2.76, s < 0 ? -0.02 : o.half - 0.07, o.y1 - 0.07);
        board(k, o);
      } },
      { window, draw: (k, o) => {
        wall(k, o, true);
        surround(k, o, 0.16, 0.05);
        sash(k, o, { transom: 0.68 });
        sill(k, o, 0.18);
        k.shape([[-0.12, o.y1 - 0.02], [-0.19, o.y1 + 0.46], [0.19, o.y1 + 0.46], [0.12, o.y1 - 0.02]], { out: 0.1, shade: 1, blue: 1 });
      } },
      { window: door, draw: (k, o) => {
        wall(k, o, true);
        for (const s of [-1, 1]) k.post(s * 1.17 - 0.15, 0, s * 1.17 + 0.15, 3.78, [[0, 0.02, 0.88], [0.15, 0.1, 1], [0.85, 0.1, 1], [1, 0.02, 0.88]]);
        leaf(k, -o.half + 0.05, -0.02, o.y0, 2.68);
        leaf(k, 0.02, o.half - 0.05, o.y0, 2.68);
        k.mould(-o.half, 2.68, o.half, 2.86, [[0, -0.05, 0.85], [0.4, 0.01, 1], [1, 0.01, 1]], 0);
        for (const s of [-1, 0, 1]) pane(k, s * 0.62 - 0.27, 2.94, s * 0.62 + 0.27, o.y1 - 0.08);
        hood(k, o, 3.74, 0.42, 0.24);
      } },
    ],
  });
};

/** What stands behind the glass: sixteen rooms with curtains, blinds or nothing at the window */
export function roomsTexture(): THREE.CanvasTexture {
  const [W, H] = [128, 256];
  const canvas = document.createElement('canvas');
  canvas.width = W * 8 * SHARP;
  canvas.height = H * 2 * SHARP;
  const c = canvas.getContext('2d')!;
  c.scale(SHARP, SHARP);
  const chance = (n: number) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
  const cloth = (x0: number, x1: number, y0: number, y1: number, tone: number, alpha: number, folds: number, seed: number) => {
    const g = c.createLinearGradient(x0, 0, x1, 0);
    for (let i = 0; i <= folds * 2; i++) {
      const t = Math.min(1, Math.max(0, (i + (i % (folds * 2) ? (chance(seed + i) - 0.5) * 0.7 : 0)) / (folds * 2)));
      const v = Math.round(tone * (i % 2 ? 1 : 0.76 + 0.1 * chance(seed + i * 3)));
      g.addColorStop(t, `rgba(${v},${Math.round(v * 0.975)},${Math.round(v * 0.92)},${alpha})`);
    }
    c.fillStyle = g;
    c.fillRect(x0, y0, x1 - x0, y1 - y0);
  };
  for (let i = 0; i < 16; i++) {
    c.save();
    c.translate((i % 8) * W, i < 8 ? 0 : H);
    c.beginPath();
    c.rect(0, 0, W, H);
    c.clip();
    const back = c.createLinearGradient(0, 0, W * (chance(i) - 0.2), H);
    back.addColorStop(0, i % 3 ? '#2a3037' : '#343535');
    back.addColorStop(0.55, '#1b2025');
    back.addColorStop(1, '#101418');
    c.fillStyle = back;
    c.fillRect(0, 0, W, H);
    // floor, a door or a picture deep in the room
    c.fillStyle = 'rgba(120,96,70,0.22)';
    c.fillRect(0, H * 0.86, W, H * 0.14);
    c.fillStyle = `rgba(170,160,140,${0.05 + 0.1 * chance(i + 50)})`;
    c.fillRect(W * (0.15 + 0.5 * chance(i + 20)), H * 0.38, W * 0.2, H * (0.2 + 0.28 * chance(i + 30)));
    const style = [0, 1, 2, 3, 0, 4, 1, 5, 2, 0, 1, 6, 3, 1, 0, 4][i];
    if (style === 1) {
      const w = W * (0.16 + 0.14 * chance(i + 7));
      cloth(0, w, 0, H, 214, 0.93, 4, i);
      cloth(W - w * (0.7 + 0.5 * chance(i + 8)), W, 0, H, 214, 0.93, 4, i + 40);
    } else if (style === 2) cloth(0, W, 0, H, 205, 0.66, 10, i);
    else if (style === 3) cloth(0, W, H * 0.5, H, 220, 0.8, 11, i);
    else if (style === 4) {
      const y = H * (0.22 + 0.3 * chance(i + 9));
      const g = c.createLinearGradient(0, 0, 0, y);
      g.addColorStop(0, '#b9b2a3');
      g.addColorStop(1, '#d3ccbd');
      c.fillStyle = g;
      c.fillRect(0, 0, W, y);
      c.fillStyle = '#8f897c';
      c.fillRect(0, y - 3, W, 3);
    } else if (style === 5) {
      for (let y = 0; y < H * 0.8; y += 7) {
        const g = c.createLinearGradient(0, y, 0, y + 7);
        g.addColorStop(0, '#c6c4bd');
        g.addColorStop(0.7, '#918f89');
        g.addColorStop(1, '#3a3b3b');
        c.fillStyle = g;
        c.fillRect(0, y, W, 7);
      }
    } else if (style === 6) {
      cloth(0, W * 0.2, 0, H, 150, 0.95, 4, i);
      for (let n = 0; n < 26; n++) {
        c.fillStyle = `rgb(${50 + 30 * chance(n)},${84 + 40 * chance(n + 4)},${46 + 20 * chance(n + 8)})`;
        c.beginPath();
        c.ellipse(W * (0.6 + 0.24 * (chance(n + 60) - 0.5)), H * (0.78 + 0.16 * (chance(n + 70) - 0.5)), 8, 3.5, chance(n + 80) * 3, 0, 7);
        c.fill();
      }
    }
    c.restore();
  }
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** front of a dormer, one axis wide */
export const dormerSheet = (): Sheet => {
  const o: Opening = { half: 0.5, y0: 0.22, y1: 1.5 };
  return sheet({
    axis: 1.4, storey: 1.7, across: 1, size: [256, 256], perUnit: 1, recess: 0.05,
    rows: [{ window: o, draw: (k: Cell) => {
      surround(k, o, 0.09, 0.03);
      sash(k, o, { transom: 0.7 });
      sill(k, o, 0.12, 0.07);
    } }],
  });
};
