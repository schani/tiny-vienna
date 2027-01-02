import * as THREE from 'three';
import { destination } from './destination';
import { Livery } from './livery';

/**
 * One picture for everything on wheels: car flanks, faces, displays, number plates. A second one says what each spot is made of:
 * red = share of the paint of the instance, white in the first picture; green 0 = matt, 0.35 = gloss, 0.47 = window of a lit room, 0.72 = lit display, 1 = lamp.
 */

const SIZE = 2048, TALL = 2620;
export const rideSize = new THREE.Vector2(SIZE, TALL);
/** all panels are drawn this much finer than they say */
const SHARP = 1.2;
/** pixels between panels, filled with their edge colour */
const PAD = 5;

export type Stuff = 'paint' | 'gloss' | 'pane' | 'matt' | 'lamp' | 'sign';
const STUFF: Record<Stuff, string> = { paint: '#ff5900', gloss: '#005900', pane: '#007800', matt: '#000000', lamp: '#00ff00', sign: '#00b800' };

type Pts = ReadonlyArray<readonly number[]>;

/** Draws in metres, x to the right, y up, on both pictures. */
export class Pen {
  detail?: Livery;
  constructor(private readonly a: CanvasRenderingContext2D, private readonly b: CanvasRenderingContext2D) {}

  private both(color: string, stuff: Stuff, fn: (c: CanvasRenderingContext2D, style: string) => void): this {
    fn(this.a, color);
    fn(this.b, STUFF[stuff]);
    return this;
  }

  fill(path: Path2D | Pts, color: string, stuff: Stuff = 'matt'): this {
    const p = path instanceof Path2D ? path : poly(path);
    return this.both(color, stuff, (c, s) => {
      c.fillStyle = s;
      c.fill(p);
    });
  }

  line(path: Path2D | Pts, width: number, color: string, stuff: Stuff = 'matt', closed = false): this {
    if (this.detail && !(path instanceof Path2D)) {
      const [[x, y], [a, b]] = path;
      if (path.length !== 2 || (x !== a && y !== b)) throw Error('Expected an axial strip');
      const r = width / 2;
      this.detail.rect(Math.min(x, a) - r, Math.min(y, b) - r, Math.abs(a - x) + width, Math.abs(b - y) + width, color, STUFF[stuff], r);
    }
    const p = path instanceof Path2D ? path : poly(path, closed);
    return this.both(color, stuff, (c, s) => {
      c.strokeStyle = s;
      c.lineWidth = width;
      c.lineJoin = c.lineCap = 'round';
      c.stroke(p);
    });
  }

  rect(x: number, y: number, w: number, h: number, color: string, stuff: Stuff = 'matt', r = 0): this {
    const p = new Path2D();
    this.detail?.rect(x, y, w, h, color, STUFF[stuff], r);
    p.roundRect(x, y, w, h, r);
    return this.fill(p, color, stuff);
  }

  band(a: number, b: number, y: number, top: number, left: number, right: number, r: number, color: string): this {
    this.detail?.rect(a, y, b - a, top - y, color, STUFF.gloss, r, left, right);
    return this.fill(round([[a, y], [b, y], [b - right, top], [a + left, top]], r), color, 'gloss');
  }

  disc(x: number, y: number, r: number, color: string, stuff: Stuff = 'matt'): this {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    // a lamp is a bright bowl round its bulb
    if (stuff === 'lamp' && r > 0.03) return this.fill(p, '#c4cbd0', 'gloss').disc(x, y, r * 0.9, '#23272b', 'gloss').disc(x, y, r * 0.78, color === '#dfe7ee' ? '#8d979e' : color, 'gloss').core(x, y, r * 0.5, color);
    return this.fill(p, color, stuff);
  }

  private core(x: number, y: number, r: number, color: string): this {
    const p = new Path2D();
    p.arc(x, y, r, 0, Math.PI * 2);
    return this.fill(p, color, 'lamp');
  }

  /** `size`: height of the capitals; x, y: middle left, or middle with `mid`; `flip`: to be seen from behind */
  text(s: string, x: number, y: number, size: number, color: string, stuff: Stuff = 'matt', o: { font?: string; mid?: boolean; wide?: number; flip?: boolean } = {}): this {
    return this.both(color, stuff, (c, style) => {
      c.save();
      c.translate(x, y);
      c.scale((o.flip ? -size : size) / 72, -size / 72);
      c.font = o.font ?? '700 100px "Helvetica Neue", Arial, sans-serif';
      c.textAlign = o.mid ? 'center' : 'left';
      c.fillStyle = style;
      c.fillText(s, 0, 36, o.wide && (o.wide * 72) / size);
      c.restore();
    });
  }

  /** draws with the origin at x, y */
  moved(x: number, y: number, fn: () => void): this {
    for (const c of [this.a, this.b]) {
      c.save();
      c.translate(x, y);
    }
    if (this.detail) { this.detail.dx += x; this.detail.dy += y; }
    fn();
    if (this.detail) { this.detail.dx -= x; this.detail.dy -= y; }
    for (const c of [this.a, this.b]) c.restore();
    return this;
  }

  /** the same within an outline */
  within(path: Path2D | Pts, fn: () => void): this {
    const p = path instanceof Path2D ? path : poly(path);
    for (const c of [this.a, this.b]) {
      c.save();
      c.clip(p);
    }
    fn();
    for (const c of [this.a, this.b]) c.restore();
    return this;
  }
}

export function poly(pts: Pts, closed = true): Path2D {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (closed) p.closePath();
  return p;
}

/** Outline through points whose corners are rounded by `r`, or by a third number of their own. */
export function round(pts: Pts, r: number): Path2D {
  const p = new Path2D();
  const n = pts.length;
  pts.forEach((b, i) => {
    const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const q = Math.min(b[2] ?? r, la / 2, lc / 2);
    const s = [b[0] + ((a[0] - b[0]) * q) / la, b[1] + ((a[1] - b[1]) * q) / la];
    const e = [b[0] + ((c[0] - b[0]) * q) / lc, b[1] + ((c[1] - b[1]) * q) / lc];
    if (i) p.lineTo(s[0], s[1]);
    else p.moveTo(s[0], s[1]);
    p.quadraticCurveTo(b[0], b[1], e[0], e[1]);
  });
  p.closePath();
  return p;
}

interface Panel {
  row: number;
  w: number;
  h: number;
  ppm: number;
  draw: (pen: Pen) => void;
  x: number;
  y: number;
}
const panels = new Map<string, Panel>();
let packed = false, rows = 0;

/** `w`, `h` in metres, `ppm` pixels per metre */
export function definePanel(id: string, w: number, h: number, ppm: number, draw: (pen: Pen) => void): string {
  const row = /^(?:flex|ulf|wlb)[A-Z]?-(?:left|right|door)$/.test(id) ? ++rows : 0;
  panels.set(id, { row, w, h, ppm: ppm * SHARP * (row ? 0.55 : 1), draw, x: 0, y: 0 });
  packed = false;
  return id;
}

function pack(): void {
  if (packed) return;
  packed = true;
  const size = (p: Panel) => [Math.ceil(p.w * p.ppm) + 2 * PAD, Math.ceil(p.h * p.ppm) + 2 * PAD];
  // skyline: each panel goes where it lies lowest
  let sky = [{ x: 0, y: 0, w: SIZE }];
  for (const [id, p] of [...panels].sort((a, b) => size(b[1])[1] - size(a[1])[1] || size(b[1])[0] - size(a[1])[0])) {
    const [w, h] = size(p);
    let best = { x: 0, y: Infinity };
    sky.forEach(({ x }, k) => {
      if (x + w > SIZE) return;
      let y = 0;
      for (let i = k; i < sky.length && sky[i].x < x + w; i++) y = Math.max(y, sky[i].y);
      if (y < best.y) best = { x, y };
    });
    if (best.y + h > TALL) throw new Error(`no room for ${id} in the vehicle atlas`);
    [p.x, p.y] = [best.x + PAD, best.y + PAD];
    const end = best.x + w;
    sky = [...sky.flatMap((s) => {
      const left = { ...s, w: Math.min(s.x + s.w, best.x) - s.x }, from = Math.max(s.x, end);
      return [left, { x: from, y: s.y, w: s.x + s.w - from }].filter((q) => q.w > 0);
    }), { x: best.x, y: best.y + h, w }].sort((a, b) => a.x - b.x);
  }
}

/** place of a point of a panel, in metres from its lower left, in the atlas */
export function spot(id: string): (x: number, y: number) => [number, number] {
  pack();
  const { row, x: px, y: py, h, ppm } = panels.get(id)!;
  return (x, y) => [row + (px + x * ppm) / SIZE, 1 - (py + (h - y) * ppm) / TALL];
}
export function area(id: string, x = 0, y = 0, w = panels.get(id)!.w, h = panels.get(id)!.h): { u0: number; v0: number; u1: number; v1: number } {
  const at = spot(id);
  const [[u0, v0], [u1, v1]] = [at(x, y), at(x + w, y + h)];
  return { u0, v0, u1, v1 };
}

// ---------- number plates and destinations, picked per instance ----------
export const PLATE_W = 0.52, PLATE_H = 0.12;
const PLATES = ['W 38214 K', 'W 91772 A', 'W 5091 LO', 'W 64380 T', 'W 27519 E', 'W 80443 M', 'W 16205 X', 'W 73961 C', 'W 42817 P', 'MD 384 FK', 'W 55026 B', 'WU 719 GN', 'W 30698 S', 'W 9124 TX', 'W 68153 D', 'W 4716 LO'];
definePanel('plates', PLATE_W * 4 + 0.04, PLATE_H * 4 + 0.04, 170, (pen) =>
  PLATES.forEach((s, k) => {
    const x = (k % 4) * (PLATE_W + 0.01), y = (3 - Math.floor(k / 4)) * (PLATE_H + 0.01);
    pen.rect(x, y, PLATE_W, PLATE_H, '#f4f4f1', 'gloss');
    pen.rect(x, y, PLATE_W, 0.008, '#b5202b').rect(x, y + PLATE_H - 0.008, PLATE_W, 0.008, '#b5202b');
    pen.rect(x, y, 0.04, PLATE_H, '#1f4aa0', 'gloss').text('A', x + 0.02, y + 0.03, 0.03, '#ffffff', 'gloss', { mid: true });
    pen.text(s, x + 0.055 + (PLATE_W - 0.06) / 2, y + PLATE_H / 2, 0.072, '#16171a', 'gloss', { mid: true, wide: PLATE_W - 0.08 });
  })
);
export const DEST_W = 1.7, DEST_H = 0.26;
export const DESTS = [
  '1A Stephansplatz', '1A Schottentor', '2A Stephansplatz', '2A O. Augartenstr.', '3A Oper, Karlsplatz', '3A Schottenring', '59A Oper, Karlsplatz', '59A Bhf. Meidling', '57A Burgring', '57A Anschützg.',
  '1 Prater Hauptallee', '1 Stefan-Fadinger-Pl.', '2 Dornbach', '2 Friedr.-Engels-Pl.', 'D Nussdorf', 'D Absberggasse', '71 Kaiserebersdorf', '71 Schottenring', 'Baden Josefsplatz', 'Wien Oper',
];
definePanel('dests', DEST_W * 4 + 0.06, DEST_H * 5 + 0.08, 120, (pen) =>
  DESTS.forEach((s, k) => {
    const x = (k % 4) * (DEST_W + 0.02), y = (4 - Math.floor(k / 4)) * (DEST_H + 0.02);
    pen.rect(x, y, DEST_W, DEST_H, '#121315', 'gloss');
    // Snap the lamp centres to the 2 × 2 texel grid sampled by rLivery.
    // Stretch each diode row to two pitches, like the narrow Vienna signs.
    const { x: px, y: py, ppm, h } = panels.get('dests')!;
    const dots = destination(s), step = 2 / ppm, origin = TALL - py - h * ppm;
    const left = (2 * Math.round((px + (x + DEST_W / 2) * ppm - dots.length) / 2) - px) / ppm;
    const base = (2 * Math.round((origin + (y + DEST_H / 2) * ppm) / 2) - origin) / ppm;
    const lights = new Path2D();
    dots.forEach((column, i) => {
      for (let row = 0; row < 8; row++) if (column & (1 << row)) {
        lights.rect(left + i * step, base + (5 - 2 * row) * step, step, 2 * step);
      }
    });
    pen.fill(lights, '#ff9a1f', 'sign');
  })
);

export interface Atlas {
  color: THREE.Texture | null;
  kind: THREE.Texture | null;
  detail: THREE.Texture | null;
  /** steps from plate to plate and from destination to destination */
  plate: [number, number];
  dest: [number, number];
}

export function rideAtlas(): Atlas {
  pack();
  const step = (id: string, w: number, h: number): [number, number] => {
    const { ppm } = panels.get(id)!;
    return [(w * ppm) / SIZE, (h * ppm) / TALL];
  };
  const steps = { plate: step('plates', PLATE_W + 0.01, PLATE_H + 0.01), dest: step('dests', DEST_W + 0.02, DEST_H + 0.02) };
  if (typeof Path2D === 'undefined') return { color: null, kind: null, detail: null, ...steps };
  const [a, b] = [0, 1].map(() => {
    const c = document.createElement('canvas');
    c.width = SIZE;
    c.height = TALL;
    return c.getContext('2d')!;
  });
  const pen = new Pen(a, b);
  const detail = new Livery();
  for (const { row, x, y, w, h, ppm, draw } of panels.values()) {
    pen.detail = row ? detail : undefined;
    if (row) detail.begin(row, x, TALL - y - h * ppm, ppm, w, h);
    for (const c of [a, b]) {
      c.save();
      c.beginPath();
      c.rect(x - PAD, y - PAD, w * ppm + 2 * PAD, h * ppm + 2 * PAD);
      c.clip();
      c.translate(x, y + h * ppm);
      c.scale(ppm, -ppm);
    }
    draw(pen);
    for (const c of [a, b]) c.restore();
  }
  const texture = (c: CanvasRenderingContext2D, srgb: boolean) => {
    const t = new THREE.CanvasTexture(c.canvas);
    // The panels are painted once. Changing a destination selects another panel.
    t.onUpdate = () => { c.canvas.width = c.canvas.height = 0; };
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    if (!srgb) t.format = THREE.RGFormat;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.anisotropy = 8;
    return t;
  };
  return { color: texture(a, true), kind: texture(b, false), detail: detail.texture(), ...steps };
}
