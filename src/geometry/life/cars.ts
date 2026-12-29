import { area, definePanel, PLATE_H, PLATE_W, round, spot, type Pen } from './rideAtlas';
import { shapes, type Shapes } from './ride';
import { curve, HUE, JOINT, Solid, type P3 } from './solid';

/**
 * Everyday cars and vans after photographs of a VW Golf, Škoda Octavia Combi, Mercedes E-Class, Hyundai Tucson, Fiat 500, VW Transporter and
 * Mercedes Sprinter. The shell is a skin over the outline seen from the side; glass, lamps and joints are drawn on it.
 * z runs forward, y up, x to the left; the origin lies on the road in the middle.
 */

type Z = readonly number[];
export interface CarSpec {
  id: string;
  /** half width */
  half: number;
  /** middle line from the lower front edge over nose, roof and tail to the lower rear edge: z, y, how far the edges lie below it */
  line: Z[];
  /** where the flanks end at the front and rear */
  ends: [number, number];
  /** z of the axles, wheel radius */
  axles: [number, number];
  wheel: number;
  /** foot of the windows: z, y */
  belt: Z[];
  roof: number;
  /** how far the flanks lean in from belt to roof */
  lean: number;
  sill?: number;
  /** half track at the outer face of the tyres */
  track?: number;
  flank: (pen: Pen, s: CarSpec) => void;
  strip: (pen: Pen, s: Strip) => void;
  mirror?: P3;
  plates?: { front: [number, number]; rear: [number, number]; tilt?: number };
  rims: string;
  rails?: [number, number];
}

const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** half width of the shell at z, y */
function halfAt(s: CarSpec, z: number, y: number): number {
  const [front, rear] = s.ends;
  const belt = curve(s.belt as number[][], z)[0];
  const full = Math.min(0.66, belt - 0.2);
  let k = y < full ? 1 - 0.05 * ((full - y) / (full - 0.2)) ** 2 : y < belt ? 1 - 0.025 * ((y - full) / (belt - full)) ** 2 : 0.975 - s.lean * (Math.max(0, (y - belt) / (s.roof - belt)) ** 1.15);
  const len = front - rear;
  k *= 1 - 0.09 * smooth((z - (front - len * 0.22)) / (len * 0.24)) - 0.06 * smooth((rear + len * 0.18 - z) / (len * 0.2));
  let x = s.half * k;
  const mid = smooth((front - 0.4 - z) / 0.5) * smooth((z - rear - 0.35) / 0.5);
  x += 0.011 * mid * Math.exp(-(((y - belt + 0.11) / 0.035) ** 2)) - 0.013 * mid * Math.exp(-(((y - 0.42) / 0.09) ** 2));
  for (const a of s.axles) x += 0.012 * Math.exp(-(((Math.hypot(z - a, y - s.wheel) - s.wheel - 0.05) / 0.06) ** 2));
  return x;
}

/** The middle line with its running length, for the skin and for drawing on it. */
export class Strip {
  readonly at: Array<{ z: number; y: number; drop: number; v: number }> = [];
  readonly length: number;
  constructor(readonly spec: CarSpec, sub: number) {
    const keys = spec.line.map((p, i) => [i, ...p]);
    let v = 0;
    for (let i = 0; i <= (keys.length - 1) * sub; i++) {
      const [z, y, drop] = curve(keys, i / sub);
      const last = this.at[this.at.length - 1];
      if (last) v += Math.hypot(z - last.z, y - last.y);
      this.at.push({ z, y, drop, v });
    }
    this.length = v;
  }
  /** running length at height y on the nose or the tail */
  front(y: number): number {
    return this.find((p, q) => p.y <= y && q.y >= y);
  }
  rear(y: number): number {
    let hit = this.length;
    for (let i = this.at.length - 1; i > 0; i--) if (this.at[i].y <= y && this.at[i - 1].y >= y) return between(this.at[i - 1], this.at[i], 'y', y);
    return hit;
  }
  /** running length at z on the upper side */
  top(z: number): number {
    return this.find((p, q) => p.y > 0.6 && p.z >= z && q.z <= z, 'z', z);
  }
  private find(hit: (p: Strip['at'][0], q: Strip['at'][0]) => boolean, key: 'y' | 'z' = 'y', value?: number): number {
    for (let i = 1; i < this.at.length; i++) if (hit(this.at[i - 1], this.at[i])) return value === undefined ? (this.at[i - 1].v + this.at[i].v) / 2 : between(this.at[i - 1], this.at[i], key, value);
    return 0;
  }
}
const between = (p: Strip['at'][0], q: Strip['at'][0], key: 'y' | 'z', at: number) => p.v + ((q.v - p.v) * (at - p[key])) / (q[key] - p[key] || 1);

const DARK = '#141517';

export function defineCar(s: CarSpec): CarSpec {
  const strip = new Strip(s, 12);
  const [front, rear] = [Math.max(...s.line.map((p) => p[0])), Math.min(...s.line.map((p) => p[0]))];
  definePanel(`${s.id}-flank`, front - rear, s.roof + 0.05, 100, (pen) => {
    pen.rect(-1, -1, 12, 12, '#ffffff', 'paint');
    pen.within(round([[-1, -1], [12, -1], [12, 12], [-1, 12]], 0), () => pen.moved(-rear, 0, () => s.flank(pen, s)));
  });
  definePanel(`${s.id}-strip`, s.half, strip.length, 90, (pen) => {
    pen.rect(-1, -1, 12, 20, '#ffffff', 'paint');
    s.strip(pen, strip);
  });
  return s;
}

const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

/** lod: 0 near, 1 middling, 2 from afar */
export function shell(b: Solid, s: CarSpec, lod: number): void {
  const strip = new Strip(s, [4, 1, 1][lod]);
  const rows = lod === 2 ? strip.at.filter((_, i, all) => i % 2 === 0 || i === all.length - 1) : strip.at;
  const exact = new Strip(s, 12);
  const [zf, zr] = s.ends;
  const sill = s.sill ?? 0.2;
  const edge = (p: (typeof rows)[0]) => [Math.min(zf, Math.max(zr, p.z)), p.y - p.drop];
  const rear = Math.min(...s.line.map((p) => p[0]));
  const flank = spot(`${s.id}-flank`), over = spot(`${s.id}-strip`);
  const across = [[-1, -0.94, -0.8, -0.5, 0, 0.5, 0.8, 0.94, 1], [-1, -0.85, -0.4, 0.4, 0.85, 1], [-1, -0.6, 0.6, 1]][lod];
  const nose = (p: (typeof rows)[0]) => p.z > zf + 0.02 || p.z < zr - 0.02;
  // running length is kept from the fine line so that all shapes show the same picture
  const total = rows[rows.length - 1].v;
  b.with({ hue: HUE.MAP }, () => {
    b.grid(
      across.length - 1,
      rows.length - 1,
      (i, j) => {
        const p = rows[j], u = across[i];
        const [ez, ey] = edge(p);
        const c = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** (nose(p) ? 2.8 : 3.6)));
        return [u * halfAt(s, ez, ey), ey + (p.y - ey) * c, ez + (p.z - ez) * c];
      },
      { uv: (i, j) => over(Math.abs(across[i]) * s.half, lod ? along(exact, rows[j]) : (rows[j].v / total) * exact.length) }
    );
    const split = Math.min(2 * s.wheel + 0.085, ...[(p: (typeof rows)[0]) => p.z >= zf - 0.01, (p: (typeof rows)[0]) => p.z <= zr + 0.01].map((end) => Math.max(...rows.filter(end).map((p) => p.y - p.drop))));
    const upper = rows.map(edge).filter(([z, y], i, all) => y >= split - 1e-6 && (i === 0 || z < all[i - 1][0] - 1e-6 || z === zf));
    const tops = upper.filter(([z], i) => i === upper.length - 1 || upper[i + 1][0] < z - 1e-6);
    // the last column runs down the tail
    const lift = s.wheel + 0.055;
    const lower: Array<[number, number]> = [];
    const n = [7, 4, 0][lod];
    const put = (z: number) => lower.push([z, sill]);
    put(zf);
    for (const a of s.axles) {
      if (!n) continue;
      const lo = Math.max(sill, 0);
      put(a + lift + 0.02);
      for (const t of steps(0, Math.PI, n)) {
        const y = s.wheel + Math.sin(t) * lift;
        lower.push([a + Math.cos(t) * lift, Math.max(lo, y)]);
      }
      put(a - lift - 0.02);
      if (a === s.axles[0]) put((s.axles[0] + s.axles[1]) / 2);
    }
    put(zr);
    const levels = [4, 2, 1][lod], ups = [5, 3, 2][lod];
    for (const sx of [1, -1]) {
      const wall = (cols: number, vs: number, at: (i: number, j: number) => [number, number]) =>
        b.grid(
          cols, vs,
          (i, j) => {
            const [z, y] = at(sx > 0 ? i : cols - i, j);
            return [sx * halfAt(s, z, y), y, z];
          },
          { uv: (i, j) => { const [z, y] = at(sx > 0 ? i : cols - i, j); return flank(z - rear, y); } }
        );
      wall(lower.length - 1, levels, (i, j) => [lower[i][0], lower[i][1] + ((split - lower[i][1]) * j) / levels]);
      wall(tops.length - 1, ups, (i, j) => [tops[i][0], split + ((tops[i][1] - split) * j) / ups]);
    }
  });
  b.with({ color: DARK, rough: 0.9 }, () => {
    const w = s.half * 0.9;
    b.face([[-w, sill, zr], [w, sill, zr], [w, sill, zf], [-w, sill, zf]]);
    if (lod < 2)
      for (const a of s.axles) {
        const lift = s.wheel + 0.055, n = lod ? 4 : 8;
        b.block((s.half - 0.32) * 2, lift, lift * 2, 0, s.wheel + lift / 2, a);
        for (const sx of [1, -1]) b.grid(n, 1, (i, j) => {
          const t = (i / n) * Math.PI, z = a - Math.cos(t) * lift * sx, y = Math.max(sill, s.wheel + Math.sin(t) * lift);
          return [sx * (j ? s.half - 0.35 : halfAt(s, z, y)), y, z];
        });
      }
  });
}

/** the picture is measured along the fine line */
function along(exact: Strip, p: { z: number; y: number }): number {
  let best = 0, d = Infinity;
  for (const q of exact.at) {
    const e = Math.hypot(q.z - p.z, q.y - p.y);
    if (e < d) [d, best] = [e, q.v];
  }
  return best;
}

/** Tyre and rim; x points outwards. */
export function wheel(b: Solid, x: number, r: number, z: number, side: number, lod: number, rim: string, o: { steered?: boolean; width?: number; y?: number; joint?: number } = {}): void {
  const w = o.width ?? 0.2, seg = [26, 12, 8][lod], y = o.y ?? r;
  const inner = r * 0.69;
  const at = (rr: number, dx: number): [number, number] => [rr, dx];
  b.with({ joint: o.joint ?? (o.steered ? JOINT.STEERED : JOINT.WHEEL), pivot: [x, y, z], color: '#1a1a1c', rough: 0.88 }, () => {
    const tread = lod ? [at(r * 0.96, -w), at(r, -w * 0.8), at(r, -w * 0.12), at(r * 0.95, 0), at(inner, -0.012)] : [at(inner, -w), at(r * 0.94, -w), at(r * 0.985, -w * 0.92), at(r, -w * 0.78), at(r, -w * 0.2), at(r * 0.985, -w * 0.07), at(r * 0.94, 0), at(r * 0.8, 0.004), at(inner, -0.012)];
    const list = side > 0 ? tread : [...tread].reverse().map(([a, d]) => at(a, -d));
    b.lathe(list, seg, [x, y, z]);
    b.with({ hue: HUE.MAP }, () => {
      const map = spot(`rim-${rim}`);
      const n = lod ? 1 : 2;
      b.grid(seg, n, (i, j) => {
        const t = (i / seg) * Math.PI * 2 * side, q = inner * (1 - j / n);
        return [x + side * (-0.012 - (n > 1 && j === 1 ? 0.035 : j ? 0.02 : 0)), y + Math.cos(t) * q, z + Math.sin(t) * q];
      }, { closed: true, uv: (i, j) => { const t = (i / seg) * Math.PI * 2, q = 0.5 * (1 - j / n) * 0.98; return map(0.5 + Math.sin(t) * q, 0.5 + Math.cos(t) * q); } });
    });
  });
}

export function plate(b: Solid, y: number, z: number, back = false, tilt = 0): void {
  const r = area('plates', 0, 3 * (PLATE_H + 0.01), PLATE_W, PLATE_H), s = back ? -1 : 1;
  b.with({ hue: HUE.PLATE }, () => b.decal([0, y, z], [(s * PLATE_W) / 2, 0, 0], [0, (PLATE_H / 2) * Math.cos(tilt), (-s * PLATE_H * Math.sin(tilt)) / 2], r));
}

// ---------- rims ----------
const RIM = '#b9bdc1';
function spokes(pen: Pen, n: number, width: number, color: string, pairs = 0): void {
  pen.rect(-1, -1, 3, 3, '#17181a').disc(0.5, 0.5, 0.5, color, 'gloss').disc(0.5, 0.5, 0.445, '#17181a');
  for (let k = 0; k < n; k++)
    for (const d of pairs ? [-pairs, pairs] : [0]) {
      const a = (k / n) * Math.PI * 2;
      const p = (t: number, r: number) => [0.5 + Math.sin(a + t) * r, 0.5 + Math.cos(a + t) * r];
      pen.fill([p(d - width, 0.46), p(d + width, 0.46), p(d * 0.5 + width * 2.4, 0.1), p(d * 0.5 - width * 2.4, 0.1)], color, 'gloss');
    }
  pen.disc(0.5, 0.5, 0.13, color, 'gloss').disc(0.5, 0.5, 0.07, '#2a2c2f', 'gloss');
  for (let k = 0; k < 5; k++) pen.disc(0.5 + Math.sin(k * 1.2566) * 0.1, 0.5 + Math.cos(k * 1.2566) * 0.1, 0.012, '#4c4f53');
}
definePanel('rim-five', 1, 1, 72, (pen) => spokes(pen, 5, 0.055, RIM, 0.2));
definePanel('rim-ten', 1, 1, 72, (pen) => spokes(pen, 10, 0.05, '#c9ccd0'));
definePanel('rim-black', 1, 1, 72, (pen) => spokes(pen, 5, 0.09, '#3a3c40', 0.16));
definePanel('rim-steel', 1, 1, 72, (pen) => {
  pen.rect(-1, -1, 3, 3, '#17181a').disc(0.5, 0.5, 0.5, '#8f9397', 'gloss').disc(0.5, 0.5, 0.42, '#7a7e82', 'gloss').disc(0.5, 0.5, 0.24, '#96999d', 'gloss').disc(0.5, 0.5, 0.12, '#55585c', 'gloss');
  for (let k = 0; k < 12; k++) pen.disc(0.5 + Math.sin(k * 0.5236) * 0.33, 0.5 + Math.cos(k * 0.5236) * 0.33, 0.035, '#1b1c1e');
});
definePanel('rim-bus', 1, 1, 72, (pen) => {
  pen.rect(-1, -1, 3, 3, '#17181a').disc(0.5, 0.5, 0.5, '#9ea2a6', 'gloss').disc(0.5, 0.5, 0.4, '#6d7175', 'gloss').disc(0.5, 0.5, 0.25, '#a9adb0', 'gloss').disc(0.5, 0.5, 0.16, '#5c6064', 'gloss');
  for (let k = 0; k < 10; k++) pen.disc(0.5 + Math.sin(k * 0.628) * 0.32, 0.5 + Math.cos(k * 0.628) * 0.32, 0.04, '#1b1c1e').disc(0.5 + Math.sin(k * 0.628) * 0.205, 0.5 + Math.cos(k * 0.628) * 0.205, 0.016, '#e1e3e5', 'gloss');
});

// ---------- drawing ----------
export const GLASS = '#1d242b';
const SEAM = '#5d5f62';
const TRIM = '#1a1b1d';
const LENS = '#dfe7ee';
const RED = '#c0140f';
const AMBER = '#ff8a12';

/** Side windows: one dark band in trim, divided by pillars. */
export function windows(pen: Pen, band: Z[], pillars: Array<[number, number, number]>, chrome = TRIM): void {
  const p = round(band, 0.04);
  pen.fill(p, GLASS, 'gloss').line(p, 0.022, chrome, 'gloss');
  pen.within(p, () => pillars.forEach(([z0, z1, w]) => pen.line([[z0, 0], [z1, 2.6]], w, '#0c0d0e', 'gloss')));
}
export const seam = (pen: Pen, pts: Z[], w = 0.011) => pen.line(pts, w, SEAM, 'paint');
const handle = (pen: Pen, z: number, y: number) => pen.rect(z - 0.1, y - 0.022, 0.2, 0.044, '#777a7e', 'paint', 0.02).rect(z - 0.095, y - 0.004, 0.19, 0.022, '#ffffff', 'paint', 0.01);
/** front and rear doors: hinge, B-pillar and rear edge, belt */
function doors(pen: Pen, s: CarSpec, hinge: number, mid: number, back: number | null, sill = 0.27): void {
  const belt = (z: number) => curve(s.belt as number[][], z)[0];
  seam(pen, [[hinge - 0.02, belt(hinge)], [hinge, 0.62], [hinge - 0.02, sill], [mid - 0.02, sill], [mid, belt(mid)]]);
  handle(pen, mid + 0.16, belt(mid) - 0.12);
  if (back === null) return;
  const a = s.axles[1], r = s.wheel + 0.1;
  seam(pen, [[mid - 0.02, sill], [a + r, sill], [a + r * 0.86, s.wheel + r * 0.5], [back, s.wheel + r + 0.06], [back - 0.02, belt(back)]]);
  handle(pen, back + 0.17, belt(back) - 0.12);
  pen.line([[hinge - 0.2, sill - 0.04], [a + r + 0.05, sill - 0.04]], 0.05, '#2a2b2d');
}
const arches = (pen: Pen, s: CarSpec, w = 0.03, color = '#26272a', stuff: 'matt' | 'paint' = 'matt') =>
  s.axles.forEach((a) => {
    const p = new Path2D();
    p.arc(a, s.wheel, s.wheel + 0.055 + w / 2, 0, Math.PI);
    pen.line(p, w, color, stuff);
  });

/** windscreen or rear window on the strip between two running lengths */
export function screen(pen: Pen, v0: number, v1: number, w0: number, w1: number, wiper = 0): void {
  const p = round([[-w0, v0], [w0, v0], [w1, v1], [-w1, v1]], 0.07);
  pen.fill(p, GLASS, 'gloss').line(p, 0.028, '#0e0f10', 'gloss');
  if (wiper) pen.line([[w0 * 0.86, v0 + 0.03 * wiper], [w0 * 0.1, v0 + 0.09 * wiper]], 0.016, '#0a0a0b');
}
export interface Face {
  /** height and half width of the grille */
  grille: Z[];
  grilleColor?: string;
  lamp: Z[];
  /** lower air intake */
  intake?: Z[];
  badge?: number;
}
function face(pen: Pen, s: Strip, f: Face): void {
  const at = (pts: Z[]) => pts.map(([x, y]) => [x, s.front(y)]);
  if (f.intake) pen.fill(round(at(f.intake), 0.03), '#17181a');
  pen.fill(round(at(f.grille), 0.03), f.grilleColor ?? '#17181a', 'gloss');
  const lamp = round(at(f.lamp), 0.03);
  pen.fill(lamp, '#30363c', 'gloss');
  pen.within(lamp, () => {
    const xs = f.lamp.map((p) => p[0]), ys = f.lamp.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const ym = s.front((y0 + y1) / 2);
    for (const t of [0.3, 0.68]) pen.disc(x0 + (x1 - x0) * t, ym, Math.min(0.055, (y1 - y0) * 0.36), LENS, 'lamp');
    pen.line([[x0, s.front(y0 + 0.015)], [x1, s.front(y0 + 0.03)]], 0.016, LENS, 'lamp');
    pen.rect(x1 - 0.05, s.front(y0), 0.06, 0.3, AMBER, 'lamp');
  });
  if (f.badge) pen.disc(0, s.front(f.badge), 0.052, '#cfd3d6', 'gloss').disc(0, s.front(f.badge), 0.036, '#23262a', 'gloss');
}
interface Tail {
  lamp: Z[];
  bar?: number;
  bumper?: [number, number];
  hatch?: number;
}
function tail(pen: Pen, s: Strip, t: Tail): void {
  const at = (pts: Z[]) => pts.map(([x, y]) => [x, s.rear(y)]);
  if (t.hatch) seam(pen, [[t.hatch, s.rear(1.02)], [t.hatch - 0.02, s.rear(0.64)], [0, s.rear(0.6)]]);
  const lamp = round(at(t.lamp), 0.025);
  pen.fill(lamp, '#4a0c0d', 'gloss');
  pen.within(lamp, () => {
    const xs = t.lamp.map((p) => p[0]), ys = t.lamp.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const h = Math.abs(s.rear(y1) - s.rear(y0)), v = Math.min(s.rear(y1), s.rear(y0));
    pen.rect(x0 + 0.02, v + h * 0.12, x1 - x0, h * 0.34, RED, 'lamp', 0.01);
    pen.rect(x0 + (x1 - x0) * 0.45, v + h * 0.56, x1 - x0, h * 0.28, AMBER, 'lamp', 0.01);
  });
  if (t.bar) pen.rect(-0.05, s.rear(t.bar) - 0.02, t.lamp[0][0] + 0.05, 0.035, RED, 'lamp');
  if (t.bumper) pen.fill([[-0.05, s.rear(t.bumper[0])], [2, s.rear(t.bumper[0])], [2, s.rear(t.bumper[1])], [-0.05, s.rear(t.bumper[1])]], '#26272a');
}
/** the corner of a lamp that reaches round to the flank */
const corner = (pen: Pen, pts: Z[], rear = false) => {
  const p = round(pts, 0.03);
  pen.fill(p, rear ? '#4a0c0d' : '#30363c', 'gloss');
  pen.within(p, () => {
    const zs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
    const [z0, z1, y0, y1] = [Math.min(...zs), Math.max(...zs), Math.min(...ys), Math.max(...ys)];
    if (rear) pen.rect(z0 - 0.1, y0 + (y1 - y0) * 0.5, z1 - z0 + 0.07, (y1 - y0) * 0.36, RED, 'lamp');
    else pen.disc(z1 - 0.06, (y0 + y1) / 2, (y1 - y0) * 0.3, LENS, 'lamp').rect(z0, y0 + 0.02, 0.09, y1 - y0 - 0.04, AMBER, 'lamp', 0.01);
  });
};
const skirt = (pen: Pen, s: Strip, y = 0.3) => pen.rect(-1, 0, 3, s.front(y), '#26272a').rect(-1, s.rear(y), 3, 9, '#26272a');
const bonnet = (pen: Pen, s: Strip, from: number, to: number, w: number) => seam(pen, [[0, s.top(from)], [w * 0.8, s.top(from)], [w, s.top(from - 0.15)], [w * 1.04, s.top(to)]]);

// ---------- the cars ----------
export const GOLF = defineCar({
  id: 'golf', half: 0.895, roof: 1.456, lean: 0.2, wheel: 0.316, axles: [1.27, -1.366], ends: [1.86, -1.9], rims: 'five',
  line: [[2.05, 0.2, 0], [2.11, 0.32, 0], [2.14, 0.46, 0], [2.13, 0.58, 0], [2.06, 0.7, 0.012], [1.9, 0.79, 0.03], [1.5, 0.9, 0.05], [1.1, 0.98, 0.055], [0.94, 1.01, 0.05], [0.55, 1.225, 0.06], [0.14, 1.39, 0.06], [-0.35, 1.456, 0.055], [-0.95, 1.44, 0.05], [-1.5, 1.375, 0.05], [-1.68, 1.33, 0.05], [-1.84, 1.14, 0.03], [-1.98, 0.95, 0.015], [-2.07, 0.8, 0], [-2.1, 0.64, 0], [-2.14, 0.5, 0], [-2.12, 0.34, 0], [-2.05, 0.21, 0]],
  belt: [[2, 0.86], [1, 0.93], [0, 0.95], [-1.2, 0.99], [-1.9, 1.02]],
  mirror: [0.93, 0.98, 0.62],
  plates: { front: [0.36, 2.155], rear: [0.74, -2.105], tilt: 0.12 },
  flank(pen, s) {
    windows(pen, [[0.86, 0.955], [0.58, 1.17], [0.2, 1.315], [-0.35, 1.375], [-1.0, 1.355], [-1.28, 1.29], [-1.18, 1.02, 0.02], [0.2, 0.965]], [[-0.2, -0.29, 0.1], [0.53, 0.55, 0.03], [-1.0, -0.98, 0.025]]);
    doors(pen, s, 0.83, -0.22, -1.12);
    corner(pen, [[1.9, 0.62], [1.9, 0.775], [1.56, 0.8], [1.62, 0.7]]);
    corner(pen, [[-2, 0.8], [-2, 0.95], [-1.62, 0.95], [-1.7, 0.83]], true);
    arches(pen, s, 0.014, '#8a8c8f', 'paint');
  },
  strip(pen, s) {
    skirt(pen, s, 0.27);
    face(pen, s, { grille: [[-0.1, 0.63], [0.45, 0.65], [0.45, 0.69], [-0.1, 0.685]], lamp: [[0.44, 0.63], [0.9, 0.655], [0.9, 0.77], [0.46, 0.725]], intake: [[-0.1, 0.27], [0.72, 0.27], [0.8, 0.44], [-0.1, 0.46]], badge: 0.68 });
    bonnet(pen, s, 1.93, 1.0, 0.68);
    screen(pen, s.top(0.97), s.top(0.16), 0.79, 0.72, 1);
    screen(pen, s.top(-1.69), s.rear(0.985), 0.72, 0.76);
    tail(pen, s, { lamp: [[0.5, 0.81], [0.9, 0.8], [0.9, 0.95], [0.52, 0.94]], bumper: [0.44, 0.2], hatch: 0.6 });
    pen.disc(0, s.rear(0.88), 0.05, '#cfd3d6', 'gloss');
  },
});

export const COMBI = defineCar({
  id: 'combi', half: 0.915, roof: 1.468, lean: 0.2, wheel: 0.32, axles: [1.43, -1.256], ends: [2.05, -2.1], rims: 'ten', rails: [0.05, -1.75],
  line: [[2.25, 0.2, 0], [2.31, 0.32, 0], [2.34, 0.46, 0], [2.33, 0.6, 0], [2.27, 0.73, 0.012], [2.1, 0.82, 0.03], [1.7, 0.91, 0.05], [1.27, 0.985, 0.055], [1.1, 1.01, 0.05], [0.68, 1.235, 0.06], [0.25, 1.4, 0.06], [-0.3, 1.468, 0.055], [-1.0, 1.455, 0.05], [-1.7, 1.395, 0.05], [-1.92, 1.35, 0.05], [-2.1, 1.13, 0.03], [-2.2, 0.97, 0.015], [-2.28, 0.82, 0], [-2.3, 0.66, 0], [-2.34, 0.5, 0], [-2.32, 0.34, 0], [-2.26, 0.21, 0]],
  belt: [[2.2, 0.86], [1.1, 0.93], [0, 0.95], [-1.4, 0.98], [-2.1, 1.0]],
  mirror: [0.95, 0.98, 0.76],
  plates: { front: [0.38, 2.352], rear: [0.76, -2.31], tilt: 0.1 },
  flank(pen, s) {
    windows(pen, [[1.0, 0.955], [0.7, 1.18], [0.3, 1.32], [-0.3, 1.385], [-1.1, 1.37], [-1.72, 1.3], [-1.93, 1.06, 0.02], [0.2, 0.965]], [[-0.08, -0.17, 0.1], [-1.02, -1.07, 0.09], [0.66, 0.68, 0.03]], '#a9adb1');
    doors(pen, s, 0.97, -0.1, -1.03);
    corner(pen, [[2.1, 0.66], [2.1, 0.8], [1.72, 0.83], [1.78, 0.74]]);
    corner(pen, [[-2.2, 0.82], [-2.2, 0.96], [-1.8, 0.975], [-1.86, 0.87]], true);
    arches(pen, s, 0.014, '#8a8c8f', 'paint');
  },
  strip(pen, s) {
    skirt(pen, s, 0.27);
    face(pen, s, { grille: [[-0.1, 0.56], [0.46, 0.58], [0.52, 0.735], [-0.1, 0.755]], lamp: [[0.53, 0.68], [0.92, 0.7], [0.92, 0.8], [0.54, 0.775]], intake: [[-0.1, 0.28], [0.75, 0.28], [0.72, 0.44], [-0.1, 0.44]] });
    pen.line([[-0.1, s.front(0.755)], [0.52, s.front(0.735)], [0.46, s.front(0.58)], [-0.1, s.front(0.56)]], 0.02, '#c9cdd1', 'gloss');
    for (let k = 0; k < 9; k++) pen.line([[k * 0.055, s.front(0.58)], [k * 0.057, s.front(0.735)]], 0.012, '#85898d', 'gloss');
    bonnet(pen, s, 2.14, 1.15, 0.7);
    screen(pen, s.top(1.13), s.top(0.27), 0.81, 0.74, 1);
    screen(pen, s.top(-1.94), s.rear(1.02), 0.74, 0.77);
    tail(pen, s, { lamp: [[0.5, 0.83], [0.92, 0.82], [0.92, 0.96], [0.46, 0.965]], bumper: [0.42, 0.2], hatch: 0.62 });
    // both halves of the tail share one drawing, so the round sign and no lettering
    pen.disc(0, s.rear(0.93), 0.05, '#c9cdd1', 'gloss').disc(0, s.rear(0.93), 0.036, '#1f4a33', 'gloss');
  },
});

export const SEDAN = defineCar({
  id: 'sedan', half: 0.926, roof: 1.468, lean: 0.21, wheel: 0.335, axles: [1.6, -1.339], ends: [2.13, -2.2], rims: 'ten',
  line: [[2.36, 0.2, 0], [2.42, 0.32, 0], [2.46, 0.46, 0], [2.45, 0.6, 0], [2.39, 0.73, 0.012], [2.22, 0.82, 0.03], [1.8, 0.92, 0.05], [1.3, 1.0, 0.055], [1.12, 1.02, 0.05], [0.68, 1.245, 0.06], [0.22, 1.405, 0.06], [-0.3, 1.468, 0.055], [-0.85, 1.44, 0.055], [-1.25, 1.34, 0.055], [-1.66, 1.15, 0.05], [-1.86, 1.08, 0.04], [-2.2, 1.055, 0.03], [-2.36, 1.02, 0.012], [-2.42, 0.86, 0], [-2.45, 0.68, 0], [-2.46, 0.5, 0], [-2.43, 0.34, 0], [-2.37, 0.21, 0]],
  belt: [[2.3, 0.88], [1.1, 0.94], [0, 0.96], [-1.4, 0.99], [-2.2, 0.98]],
  mirror: [0.96, 0.99, 0.78],
  plates: { front: [0.4, 2.472], rear: [0.79, -2.445], tilt: 0.05 },
  flank(pen, s) {
    windows(pen, [[1.02, 0.965], [0.7, 1.19], [0.3, 1.325], [-0.3, 1.385], [-0.85, 1.36], [-1.22, 1.24], [-1.5, 1.05, 0.02], [0.2, 0.975]], [[-0.06, -0.15, 0.09], [-1.04, -1.02, 0.025], [0.66, 0.68, 0.03]], '#a9adb1');
    doors(pen, s, 0.98, -0.08, -1.13);
    corner(pen, [[2.2, 0.66], [2.2, 0.815], [1.84, 0.85], [1.9, 0.74]]);
    corner(pen, [[-2.3, 0.82], [-2.3, 0.96], [-1.96, 0.97], [-2.02, 0.86]], true);
    pen.line([[1.0, 0.33], [-0.86, 0.33]], 0.018, '#b9bdc1', 'gloss');
    arches(pen, s, 0.014, '#8a8c8f', 'paint');
  },
  strip(pen, s) {
    skirt(pen, s, 0.26);
    face(pen, s, { grille: [[-0.1, 0.55], [0.38, 0.55], [0.42, 0.69], [0.38, 0.765], [-0.1, 0.77]], lamp: [[0.5, 0.655], [0.93, 0.68], [0.93, 0.83], [0.54, 0.785]], intake: [[-0.1, 0.28], [0.78, 0.28], [0.8, 0.45], [0.5, 0.47], [-0.1, 0.45]], badge: 0.665 });
    pen.line([[0, s.front(0.665)], [0.4, s.front(0.665)]], 0.022, '#c9cdd1', 'gloss');
    bonnet(pen, s, 2.27, 1.2, 0.7);
    screen(pen, s.top(1.15), s.top(0.24), 0.82, 0.75, 1);
    screen(pen, s.top(-1.26), s.top(-1.7), 0.75, 0.8);
    seam(pen, [[0, s.top(-1.78)], [0.72, s.top(-1.78)], [0.74, s.rear(0.95)], [0.6, s.rear(0.66)], [0, s.rear(0.64)]]);
    tail(pen, s, { lamp: [[0.46, 0.81], [0.93, 0.79], [0.93, 0.95], [0.5, 0.955]], bumper: [0.34, 0.2] });
    pen.line([[0, s.rear(0.9)], [0.44, s.rear(0.9)]], 0.02, '#c9cdd1', 'gloss').disc(0, s.rear(0.97), 0.04, '#c9cdd1', 'gloss');
  },
});

export const SUV = defineCar({
  id: 'suv', half: 0.932, roof: 1.65, lean: 0.18, wheel: 0.355, axles: [1.36, -1.32], ends: [1.95, -1.98], sill: 0.24, rims: 'black', rails: [0.0, -1.5],
  line: [[2.16, 0.24, 0], [2.22, 0.36, 0], [2.25, 0.52, 0], [2.24, 0.7, 0], [2.18, 0.86, 0.012], [2.0, 0.96, 0.03], [1.6, 1.06, 0.05], [1.2, 1.12, 0.055], [1.04, 1.15, 0.05], [0.66, 1.39, 0.06], [0.24, 1.575, 0.06], [-0.3, 1.65, 0.055], [-0.95, 1.63, 0.05], [-1.55, 1.56, 0.05], [-1.76, 1.51, 0.05], [-1.94, 1.27, 0.03], [-2.07, 1.08, 0.015], [-2.16, 0.92, 0], [-2.19, 0.74, 0], [-2.25, 0.58, 0], [-2.23, 0.4, 0], [-2.16, 0.25, 0]],
  belt: [[2.1, 0.99], [1, 1.06], [0, 1.08], [-1.3, 1.13], [-2, 1.17]],
  mirror: [0.97, 1.12, 0.7],
  plates: { front: [0.46, 2.262], rear: [0.86, -2.19], tilt: 0.1 },
  flank(pen, s) {
    pen.rect(-3, -0.1, 6, 0.46, '#2a2b2d');
    windows(pen, [[0.94, 1.085], [0.66, 1.33], [0.26, 1.48], [-0.3, 1.55], [-0.95, 1.53], [-1.42, 1.44], [-1.34, 1.18, 0.02], [0.2, 1.1]], [[-0.12, -0.2, 0.1], [-1.05, -1.0, 0.06], [0.62, 0.63, 0.03]], '#a9adb1');
    doors(pen, s, 0.92, -0.14, -1.1, 0.33);
    corner(pen, [[2.05, 0.84], [2.05, 0.95], [1.72, 0.99], [1.76, 0.91]]);
    corner(pen, [[-2.1, 0.92], [-2.1, 1.08], [-1.72, 1.1], [-1.8, 0.98]], true);
    arches(pen, s, 0.075, '#2a2b2d');
  },
  strip(pen, s) {
    skirt(pen, s, 0.4);
    face(pen, s, { grille: [[-0.1, 0.56], [0.66, 0.6], [0.78, 0.84], [-0.1, 0.86]], lamp: [[0.52, 0.8], [0.93, 0.83], [0.93, 0.95], [0.54, 0.9]], badge: 0.8 });
    for (let r = 0; r < 4; r++) for (let k = 0; k < 10; k++) pen.disc(0.03 + k * 0.062 + (r % 2) * 0.031, s.front(0.62 + r * 0.055), 0.014, '#787c80', 'gloss');
    bonnet(pen, s, 2.03, 1.1, 0.72);
    screen(pen, s.top(1.07), s.top(0.26), 0.82, 0.76, 1);
    screen(pen, s.top(-1.78), s.rear(1.14), 0.74, 0.79);
    tail(pen, s, { lamp: [[0.6, 0.93], [0.93, 0.92], [0.93, 1.09], [0.62, 1.07]], bar: 1.05, bumper: [0.56, 0.2], hatch: 0.66 });
  },
});

export const FIAT = defineCar({
  id: 'fiat', half: 0.814, roof: 1.488, lean: 0.24, wheel: 0.29, axles: [1.1, -1.2], ends: [1.44, -1.5], rims: 'five',
  line: [[1.68, 0.2, 0], [1.74, 0.32, 0], [1.77, 0.46, 0], [1.76, 0.6, 0], [1.69, 0.75, 0.015], [1.54, 0.86, 0.035], [1.25, 0.955, 0.06], [0.98, 1.015, 0.065], [0.82, 1.05, 0.06], [0.5, 1.27, 0.07], [0.12, 1.43, 0.07], [-0.35, 1.488, 0.065], [-0.85, 1.46, 0.06], [-1.2, 1.37, 0.06], [-1.45, 1.17, 0.045], [-1.6, 0.98, 0.02], [-1.69, 0.82, 0], [-1.73, 0.66, 0], [-1.77, 0.5, 0], [-1.75, 0.34, 0], [-1.68, 0.21, 0]],
  belt: [[1.6, 0.86], [0.8, 0.92], [0, 0.95], [-1, 1.0], [-1.5, 1.02]],
  mirror: [0.86, 0.98, 0.56],
  plates: { front: [0.36, 1.785], rear: [0.5, -1.79] },
  flank(pen, s) {
    windows(pen, [[0.78, 0.945], [0.5, 1.2], [0.16, 1.345], [-0.35, 1.405], [-0.8, 1.375], [-1.1, 1.25], [-1.12, 1.05, 0.03], [0.1, 0.965]], [[-0.36, -0.42, 0.09]], '#a9adb1');
    doors(pen, s, 0.74, -0.38, null);
    pen.line([[0.7, 0.62], [-0.3, 0.62]], 0.03, '#c9cdd1', 'gloss');
    corner(pen, [[-1.66, 0.68], [-1.66, 0.98], [-1.46, 0.98], [-1.46, 0.68]], true);
    arches(pen, s, 0.014, '#8a8c8f', 'paint');
  },
  strip(pen, s) {
    skirt(pen, s, 0.25);
    pen.fill(round([[-0.1, s.front(0.28)], [0.5, s.front(0.28)], [0.44, s.front(0.42)], [-0.1, s.front(0.42)]], 0.03), '#17181a');
    for (const [y, r] of [[0.75, 0.105], [0.5, 0.06]] as const) pen.disc(0.55, s.front(y), r + 0.012, '#c9cdd1', 'gloss').disc(0.55, s.front(y), r, '#aab3ba', 'gloss').disc(0.55, s.front(y), r * 0.55, LENS, 'lamp');
    pen.rect(-0.2, s.front(0.63), 0.42, 0.018, '#c9cdd1', 'gloss').disc(0, s.front(0.635), 0.05, '#9c1f26', 'gloss');
    bonnet(pen, s, 1.62, 0.95, 0.6);
    screen(pen, s.top(0.85), s.top(0.14), 0.72, 0.64, 1);
    screen(pen, s.top(-1.22), s.rear(1.05), 0.62, 0.68);
    tail(pen, s, { lamp: [[0.58, 0.66], [0.78, 0.66], [0.78, 1.0], [0.6, 1.0]], bumper: [0.3, 0.2], hatch: 0.52 });
    pen.disc(0, s.rear(0.9), 0.05, '#9c1f26', 'gloss').rect(-0.1, s.rear(0.8), 0.4, 0.02, '#c9cdd1', 'gloss');
  },
});

/** VW Transporter as a bus with windows all round, also used by taxi firms and hotels */
export const BUSSY = defineCar({
  id: 'bussy', half: 0.952, roof: 1.97, lean: 0.15, wheel: 0.34, axles: [1.5, -1.5], ends: [2.12, -2.3], sill: 0.24, rims: 'five',
  line: [[2.38, 0.22, 0], [2.43, 0.34, 0], [2.45, 0.5, 0], [2.43, 0.68, 0], [2.36, 0.86, 0.012], [2.2, 1.0, 0.03], [1.95, 1.1, 0.045], [1.78, 1.17, 0.05], [1.5, 1.44, 0.06], [1.16, 1.74, 0.06], [0.86, 1.9, 0.06], [0.3, 1.965, 0.05], [-0.8, 1.97, 0.045], [-1.8, 1.95, 0.045], [-2.2, 1.9, 0.05], [-2.31, 1.7, 0.02], [-2.36, 1.4, 0.01], [-2.41, 1.1, 0], [-2.43, 0.8, 0], [-2.46, 0.54, 0], [-2.44, 0.36, 0], [-2.38, 0.23, 0]],
  belt: [[2.3, 1.0], [1.5, 1.08], [0, 1.12], [-2.3, 1.14]],
  mirror: [1.03, 1.2, 1.42],
  plates: { front: [0.4, 2.465], rear: [0.72, -2.45] },
  flank(pen, s) {
    windows(pen, [[1.68, 1.12], [1.4, 1.45], [1.05, 1.71], [0.72, 1.77], [0.5, 1.77], [0.5, 1.13], [1.2, 1.1]], [[1.3, 1.32, 0.03]]);
    windows(pen, [[0.4, 1.14], [0.4, 1.77], [-0.68, 1.79], [-0.68, 1.15]], []);
    windows(pen, [[-0.82, 1.15], [-0.82, 1.79], [-2.1, 1.77], [-2.18, 1.17]], []);
    seam(pen, [[1.64, 1.1], [1.62, 0.8], [1.12, 0.34], [0.46, 0.34], [0.46, 1.8], [0.9, 1.84]]);
    seam(pen, [[0.46, 0.34], [-0.75, 0.34], [-0.75, 1.84], [0.44, 1.84]]);
    seam(pen, [[-0.78, 1.02], [-2.2, 1.02]], 0.02);
    handle(pen, 0.62, 0.98).rect(0.22, 0.955, 0.16, 0.045, '#777a7e', 'paint', 0.02);
    corner(pen, [[2.2, 0.72], [2.2, 0.94], [1.9, 0.99], [1.96, 0.78]]);
    corner(pen, [[-2.4, 0.95], [-2.4, 1.5], [-2.22, 1.5], [-2.22, 0.95]], true);
    arches(pen, s, 0.014, '#8a8c8f', 'paint');
  },
  strip(pen, s) {
    skirt(pen, s, 0.3);
    face(pen, s, { grille: [[-0.1, 0.72], [0.5, 0.72], [0.5, 0.86], [-0.1, 0.87]], lamp: [[0.52, 0.7], [0.94, 0.72], [0.94, 0.95], [0.54, 0.89]], intake: [[-0.1, 0.32], [0.72, 0.32], [0.76, 0.56], [-0.1, 0.58]], badge: 0.8 });
    pen.line([[0, s.front(0.8)], [0.5, s.front(0.8)]], 0.016, '#c9cdd1', 'gloss');
    bonnet(pen, s, 2.24, 1.84, 0.76);
    screen(pen, s.top(1.8), s.top(0.9), 0.87, 0.82, 1);
    const [a, b] = [s.rear(1.74), s.rear(1.16)];
    screen(pen, b, a, 0.78, 0.76);
    tail(pen, s, { lamp: [[0.82, 0.96], [0.95, 0.96], [0.95, 1.5], [0.82, 1.5]], bumper: [0.5, 0.2] });
    seam(pen, [[0.8, s.rear(1.88)], [0.8, s.rear(0.54)], [0, s.rear(0.54)]]);
  },
});

export const SPRINTER = defineCar({
  id: 'sprinter', half: 1.01, roof: 2.62, lean: 0.09, wheel: 0.345, axles: [1.96, -1.705], ends: [2.66, -2.88], sill: 0.26, rims: 'steel',
  line: [[2.9, 0.24, 0], [2.95, 0.38, 0], [2.97, 0.56, 0], [2.95, 0.78, 0], [2.88, 0.98, 0.012], [2.72, 1.12, 0.03], [2.45, 1.24, 0.045], [2.27, 1.32, 0.05], [1.98, 1.66, 0.06], [1.64, 2.06, 0.06], [1.36, 2.36, 0.07], [1.05, 2.54, 0.07], [0.6, 2.61, 0.06], [-0.8, 2.625, 0.05], [-2.6, 2.61, 0.05], [-2.88, 2.56, 0.05], [-2.95, 2.3, 0.02], [-2.96, 1.7, 0], [-2.96, 1.1, 0], [-2.97, 0.6, 0], [-2.96, 0.4, 0], [-2.92, 0.25, 0]],
  belt: [[2.8, 1.12], [2, 1.22], [0, 1.3], [-2.9, 1.3]],
  mirror: [1.12, 1.42, 1.86],
  plates: { front: [0.42, 2.985], rear: [0.62, -2.985] },
  flank(pen, s) {
    pen.rect(-4, -0.1, 8, 0.42, '#2a2b2d');
    windows(pen, [[2.14, 1.26], [1.86, 1.62], [1.52, 1.98], [1.02, 1.99], [1.02, 1.24], [1.5, 1.2]], [[1.72, 1.74, 0.03]]);
    seam(pen, [[2.1, 1.2], [2.08, 0.9], [1.5, 0.4], [0.96, 0.4], [0.96, 2.08], [1.5, 2.08]]);
    seam(pen, [[0.9, 0.4], [0.9, 2.4], [-0.42, 2.4], [-0.42, 0.4]]);
    seam(pen, [[-0.46, 1.34], [-2.86, 1.34]], 0.024);
    pen.rect(-2.8, 0.56, 3.6, 0.07, '#2a2b2d');
    handle(pen, 1.14, 1.08);
    pen.rect(0.66, 1.0, 0.16, 0.05, '#777a7e', 'paint', 0.02);
    corner(pen, [[2.74, 0.8], [2.74, 1.05], [2.44, 1.12], [2.5, 0.86]]);
    arches(pen, s, 0.05, '#2a2b2d');
  },
  strip(pen, s) {
    skirt(pen, s, 0.5);
    face(pen, s, { grille: [[-0.1, 0.72], [0.56, 0.72], [0.6, 0.97], [-0.1, 1.0]], lamp: [[0.62, 0.76], [1.0, 0.8], [1.0, 1.06], [0.64, 1.0]], badge: 0.86 });
    bonnet(pen, s, 2.76, 2.34, 0.82);
    screen(pen, s.top(2.29), s.top(1.4), 0.93, 0.86, 1);
    seam(pen, [[0, s.rear(2.5)], [0, s.rear(0.5)]], 0.024);
    seam(pen, [[0.9, s.rear(2.5)], [0.9, s.rear(0.5)], [0, s.rear(0.5)]]);
    tail(pen, s, { lamp: [[0.9, 0.86], [1.0, 0.86], [1.0, 1.36], [0.9, 1.36]], bumper: [0.48, 0.2] });
    pen.rect(-0.1, s.rear(1.0), 0.24, 0.05, '#26272a');
  },
});

definePanel('taxi', 0.62, 0.17, 190, (pen) => {
  pen.rect(-1, -1, 3, 3, '#ffd21c', 'sign').rect(0.05, 0.03, 0.52, 0.11, '#17171a', 'gloss', 0.012).text('TAXI', 0.31, 0.085, 0.074, '#ffffff', 'sign', { mid: true });
});
// Austrian post: yellow with the black horn
definePanel('post', 1.5, 0.5, 90, (pen) => {
  pen.rect(-1, -1, 5, 5, '#ffffff', 'paint').text('Post', 0.55, 0.25, 0.27, '#1a1a1a', 'gloss');
  const p = new Path2D();
  p.arc(0.25, 0.24, 0.11, 0, Math.PI * 2);
  pen.line(p, 0.035, '#1a1a1a', 'gloss').fill([[0.24, 0.33], [0.46, 0.42], [0.46, 0.28]], '#1a1a1a', 'gloss').line([[0.25, 0.35], [0.06, 0.36]], 0.03, '#1a1a1a', 'gloss');
});

export type Extra = (b: Solid, lod: number) => void;

function car(s: CarSpec, lod: number, extra?: Extra): Solid {
  const b = new Solid();
  shell(b, s, lod);
  const x = (s.track ?? s.half) - 0.035;
  if (lod < 2) for (const sx of [1, -1]) s.axles.forEach((z, k) => wheel(b, sx * x, s.wheel, z, sx, lod, s.rims, { steered: k === 0 }));
  else b.with({ color: '#1a1a1c', rough: 0.88 }, () => { for (const sx of [1, -1]) for (const z of s.axles) b.block(0.2, s.wheel * 1.7, s.wheel * 1.8, sx * (x - 0.09), s.wheel * 0.86, z); });
  if (s.mirror && lod < 2)
    for (const sx of [1, -1]) {
      const [mx, my, mz] = s.mirror;
      const tall = s.roof > 1.8 ? 1.7 : 1;
      b.with({ hue: HUE.A, rough: 0.3 }, () => b.ball([0.105, 0.07 * tall, 0.075], sx * mx, my, mz, lod ? 5 : 10));
      b.with({ color: '#141517', rough: 0.5 }, () => b.bar([[sx * (mx - 0.16), my - 0.05, mz + 0.03], [sx * (mx - 0.03), my - 0.035, mz]], 0.022, 4));
      b.with({ color: '#8fa0ac', rough: 0.05 }, () => b.face([[mx * sx - 0.085, my - 0.05 * tall, mz - 0.062], [mx * sx - 0.085, my + 0.05 * tall, mz - 0.062], [mx * sx + 0.085, my + 0.05 * tall, mz - 0.062], [mx * sx + 0.085, my - 0.05 * tall, mz - 0.062]]));
    }
  if (lod === 0) {
    if (s.plates) {
      plate(b, s.plates.front[0], s.plates.front[1]);
      plate(b, s.plates.rear[0], s.plates.rear[1], true, s.plates.tilt);
    }
    if (s.rails)
      b.with({ color: '#a9adb1', rough: 0.35 }, () => {
        for (const sx of [1, -1]) b.bar(steps(0, 1, 8).map((t) => {
          const z = s.rails![0] + (s.rails![1] - s.rails![0]) * t, y = topAt(s, z);
          return [sx * s.half * 0.72, y - 0.035 + 0.055 * Math.min(1, 8 * Math.min(t, 1 - t)), z] as P3;
        }), 0.014, 5);
      });
    if (s.roof < 1.7) b.with({ hue: HUE.A, rough: 0.4 }, () => { const z = s.line[s.line.length - 9][0] + 0.12; b.loft([{ at: [0, topAt(s, z + 0.09) + 0.004, z + 0.09], rx: 0.02, ry: 0.004 }, { at: [0, topAt(s, z) + 0.03, z], rx: 0.02, ry: 0.035 }, { at: [0, topAt(s, z - 0.05) + 0.045, z - 0.05], rx: 0.008, ry: 0.04 }], 6); });
  }
  extra?.(b, lod);
  return b;
}

export function topAt(s: CarSpec, z: number): number {
  const all = new Strip(s, 4).at;
  for (let i = 1; i < all.length; i++) if (all[i].y > 0.6 && all[i - 1].z >= z && all[i].z <= z) return all[i].y;
  return s.roof;
}

export const shapesOf = (s: CarSpec, extra?: Extra): Shapes => shapes((lod) => car(s, lod, extra).build());

export const taxiSign = (s: CarSpec): Extra => (b, lod) => {
  const z = -0.15, y = topAt(s, z);
  const r = area('taxi');
  b.with({ color: '#ffd21c', hue: HUE.SIGN, rough: 0.4 }, () => b.block(0.6, 0.15, 0.13, 0, y + 0.1, z, lod ? 0 : 0.03));
  if (lod) return;
  b.with({ color: '#202124' }, () => b.block(0.5, 0.05, 0.16, 0, y + 0.012, z, 0.015));
  b.with({ hue: HUE.MAP }, () => {
    b.decal([0, y + 0.1, z + 0.067], [0.28, 0, 0], [0, 0.065, 0], r);
    b.decal([0, y + 0.1, z - 0.067], [-0.28, 0, 0], [0, 0.065, 0], r);
  });
};

export const postHorn: Extra = (b, lod) => {
  if (lod === 2) return;
  const r = area('post'), y = 1.75, z = -1.6;
  b.with({ hue: HUE.MAP }, () => {
    const x = halfAt(SPRINTER, z, y) + 0.012;
    b.decal([x, y, z], [0, 0, -0.75], [-0.03, 0.25, 0], r);
    b.decal([-x, y, z], [0, 0, 0.75], [0.03, 0.25, 0], r);
  });
};
