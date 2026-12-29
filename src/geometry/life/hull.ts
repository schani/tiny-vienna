import { definePanel, spot, type Pen } from './rideAtlas';
import { curve, HUE, type P3, type Solid } from './solid';

/** Long bodies with upright walls: buses and tram modules. z runs forward, y up, x to the left; the origin lies on the road in the middle. */
export interface HullSpec {
  id: string;
  half: number;
  /** z where the straight sides end */
  front: number;
  rear: number;
  sill: number;
  /** foot of the rounded roof edge, and the roof itself */
  eaves: number;
  roof: number;
  /** half width at height y as a share of `half` */
  waist?: number[][];
  /** how far nose and tail bulge out at height y: [y, metres]; none: a flat end */
  nose?: number[][];
  tail?: number[][];
  /** picture of the nose if not its own */
  face?: string;
  /** squareness of the bulge seen from above */
  square?: number;
  /** wheel arches: z, radius */
  arches?: Array<[number, number]>;
  arch?: number;
  roofColor: string;
}

const wide = (s: HullSpec, y: number) => s.half * (s.waist ? curve(s.waist, y)[0] : 1);

/** Nose or tail unrolled: s in -1..1 from the right side to the left; returns x and how far out, as shares. */
const bow = (t: number, n: number): [number, number] => {
  const a = (t * Math.PI) / 2;
  return [Math.sign(a) * Math.abs(Math.sin(a)) ** (2 / n), Math.cos(a) ** (2 / n)];
};

/** noses and tails have small things on them: lamps, letters, wipers */
export const FACE = 2.2;
/** Pictures of the sides (z from the rear end, y) and the ends (metres from the middle, y); `sides` draws with z = 0 in the middle of the vehicle. */
export function hullPanels(s: HullSpec, ppm: number, draw: { left: (pen: Pen) => void; right?: (pen: Pen) => void; nose?: (pen: Pen) => void; tail?: (pen: Pen) => void }): void {
  const len = s.front - s.rear;
  definePanel(`${s.id}-left`, len, s.eaves, ppm, (pen) => pen.moved(-s.rear, 0, () => draw.left(pen)));
  if (draw.right) definePanel(`${s.id}-right`, len, s.eaves, ppm, (pen) => pen.moved(-s.rear, 0, () => draw.right!(pen)));
  if (draw.nose) definePanel(`${s.id}-nose`, s.half * 2, s.eaves, ppm * FACE, (pen) => pen.moved(s.half, 0, () => draw.nose!(pen)));
  if (draw.tail) definePanel(`${s.id}-tail`, s.half * 2, s.eaves, ppm * FACE, (pen) => pen.moved(s.half, 0, () => draw.tail!(pen)));
}

const steps = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);

export function hull(b: Solid, s: HullSpec, lod: number, panels: { right?: boolean; nose?: boolean; tail?: boolean }): void {
  const rows = steps(0, 1, [6, 2, 1][lod]);
  const across = steps(-1, 1, [14, 6, 2][lod]);
  const n = s.square ?? 3;
  const arch = s.arch ?? s.sill;
  const outline: Array<[number, number]> = [[s.front, s.sill]];
  if (lod < 2)
    for (const [z, r] of s.arches ?? []) {
      const k = lod ? 4 : 10;
      outline.push([z + r + 0.01, s.sill]);
      for (const t of steps(0, Math.PI, k)) outline.push([z + Math.cos(t) * r, Math.max(s.sill, arch + Math.sin(t) * r)]);
      outline.push([z - r - 0.01, s.sill]);
    }
  outline.push([s.rear, s.sill]);
  const level = Math.max(s.sill, ...outline.map((p) => p[1])) + 0.04;
  b.with({ hue: HUE.MAP }, () => {
    for (const sx of [1, -1]) {
      const map = spot(`${s.id}-${sx < 0 && panels.right ? 'right' : 'left'}`);
      const wall = (cols: number, vs: number, at: (i: number, j: number) => [number, number]) => {
        const f = (i: number, j: number) => at(sx > 0 ? i : cols - i, j);
        b.grid(cols, vs, (i, j) => { const [z, y] = f(i, j); return [sx * wide(s, y), y, z]; }, { uv: (i, j) => { const [z, y] = f(i, j); return map(z - s.rear, Math.min(y, s.eaves - 0.01)); } });
      };
      if (level > s.sill + 0.05) wall(outline.length - 1, 1, (i, j) => [outline[i][0], j ? level : outline[i][1]]);
      const from = level > s.sill + 0.05 ? level : s.sill;
      wall(1, rows.length - 1, (i, j) => [i ? s.rear : s.front, from + (s.eaves - from) * rows[j]]);
    }
    for (const [end, prof, own] of [[1, s.nose, panels.nose], [-1, s.tail, panels.tail]] as const) {
      if (!own) continue;
      const map = spot(end > 0 ? s.face ?? `${s.id}-nose` : `${s.id}-tail`);
      const ys = steps(s.sill, s.eaves, [9, 4, 2][lod]);
      const long = unrolled(s, prof, n);
      b.grid(across.length - 1, ys.length - 1, (i, j) => {
        const [u, w] = bow(across[i], n);
        return [end * u * wide(s, ys[j]), ys[j], (end > 0 ? s.front : s.rear) + end * w * (prof ? curve(prof as number[][], ys[j])[0] : 0)];
      }, { uv: (i, j) => map(s.half * (1 + long(across[i])), Math.min(ys[j], s.eaves - 0.01)) });
    }
  });
  // roof: edges rounded all round
  const plan: Array<[number, number, number, number]> = [];
  const ringOf = (end: 1 | -1, prof?: number[][]) => {
    const list = prof ? steps(-1, 1, [10, 4, 2][lod]) : [-1, 1];
    for (const t of list) {
      const [u, w] = prof ? bow(t, n) : [t, 0];
      const bulge = prof ? curve(prof, s.eaves)[0] : 0;
      plan.push([-end * u * wide(s, s.eaves), (end > 0 ? s.front : s.rear) + end * w * bulge, -end * u, prof ? end * w : 0]);
    }
  };
  ringOf(1, s.nose);
  ringOf(-1, s.tail);
  plan.reverse();
  const rise = s.roof - s.eaves, inset = Math.min(0.42, rise * 1.6);
  const bends = lod === 2 ? [0, 1] : steps(0, 1, lod ? 2 : 5);
  b.with({ color: s.roofColor, rough: 0.45 }, () =>
    b.grid(plan.length, bends.length, (i, j) => {
      const p = plan[i % plan.length];
      if (j === bends.length) return [0, s.roof + 0.012, Math.max(s.rear + 0.6, Math.min(s.front - 0.6, p[1]))];
      const a = (bends[j] * Math.PI) / 2;
      const d = (1 - Math.cos(a)) * inset;
      return [p[0] - p[2] * d, s.eaves + Math.sin(a) * rise, p[1] - p[3] * d];
    }, { closed: true })
  );
  b.with({ color: '#17181a', rough: 0.92 }, () => {
    const w = s.half * 0.96;
    b.face([[-w, s.sill + 0.01, s.rear], [w, s.sill + 0.01, s.rear], [w, s.sill + 0.01, s.front], [-w, s.sill + 0.01, s.front]]);
    if (lod === 2) return;
    if (!panels.nose) b.face([[-w, s.sill, s.front - 0.002], [w, s.sill, s.front - 0.002], [w, s.eaves, s.front - 0.002], [-w, s.eaves, s.front - 0.002]]);
    if (!panels.tail) b.face([[w, s.sill, s.rear + 0.002], [-w, s.sill, s.rear + 0.002], [-w, s.eaves, s.rear + 0.002], [w, s.eaves, s.rear + 0.002]]);
    for (const [z, r] of s.arches ?? []) b.block((s.half - 0.36) * 2, r, r * 2, 0, arch + r / 2, z);
    for (const [z, r] of s.arches ?? [])
      for (const sx of [1, -1]) b.grid(lod ? 4 : 10, 1, (i, j) => {
        const t = (i / (lod ? 4 : 10)) * Math.PI;
        const y = Math.max(s.sill, arch + Math.sin(t) * r);
        return [sx * (j ? s.half - 0.38 : wide(s, y)), y, z - Math.cos(t) * r * sx] as P3;
      });
  });
}

/** Share of the way from the middle to the side along the bow, so that pictures are not stretched. */
function unrolled(s: HullSpec, prof: number[][] | undefined, n: number): (t: number) => number {
  const bulge = prof ? Math.max(...prof.map((p) => p[1])) : 0;
  const at = (t: number) => { const [u, w] = bow(t, n); return [u * s.half, w * bulge]; };
  const cum = [0];
  for (let k = 1; k <= 40; k++) {
    const [p, q] = [at((k - 1) / 40), at(k / 40)];
    cum.push(cum[k - 1] + Math.hypot(p[0] - q[0], p[1] - q[1]));
  }
  return (t) => {
    const k = Math.min(39, Math.floor(Math.abs(t) * 40)), f = Math.abs(t) * 40 - k;
    return (Math.sign(t) * (cum[k] + (cum[k + 1] - cum[k]) * f)) / cum[40];
  };
}

/** One leaf of a sliding door with its picture, just outside the wall. */
export function leaf(b: Solid, side: number, x: number, z: number, y0: number, w: number, h: number, joint: number, slide: number, uv: { u0: number; v0: number; u1: number; v1: number }): void {
  b.with({ hue: HUE.MAP, joint, pivot: [slide, side * 0.05, 0] }, () => {
    b.decal([side * (x + 0.02), y0 + h / 2, z], [0, 0, (-side * w) / 2], [0, h / 2, 0], uv);
  });
}

/** Wipers on the windscreen, each from its pivot to its tip: x, y on the nose. */
export function wipers(b: Solid, s: HullSpec, arms: Array<[number, number, number, number]>): void {
  const n = s.square ?? 3;
  const on = (x: number, y: number, off: number): P3 => {
    // how far the bow has fallen back at x
    const u = Math.min(1, Math.abs(x) / wide(s, y)), w = Math.max(0, 1 - u ** n) ** (1 / n);
    return [x, y, s.front + w * curve(s.nose!, y)[0] + off];
  };
  b.with({ color: '#0b0b0c', rough: 0.6 }, () => {
    for (const [x0, y0, x1, y1] of arms) {
      const mix = (t: number, off: number) => on(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, off);
      b.ball([0.028, 0.028, 0.03], ...mix(0, 0.01), 8);
      b.bar([mix(0, 0.03), mix(0.35, 0.045), mix(0.66, 0.035)], [0.013, 0.01, 0.007], 5);
      b.bar([mix(0.3, 0.012), mix(0.65, 0.012), mix(1, 0.012)], 0.009, 5);
    }
  });
}
