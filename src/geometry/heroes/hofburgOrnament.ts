import * as THREE from 'three';
import { capitals } from './hofburgLetters';
import type { Mat, Part, V3 } from './iconicKit';

/** Stucco and stone ornament of round mouldings that swell and taper; the front looks to +z. */
type P3 = [number, number, number];
export interface Strand {
  pts: P3[];
  /** radius at each point */
  r: number[];
  /** sides */
  n?: number;
}

/** triangles of a strand with their smooth normals */
export function skin({ pts, r, n = 7 }: Strand): { pos: number[]; nor: number[] } {
  const P = pts.map((p) => new THREE.Vector3(...p));
  const front = new THREE.Vector3(0, 0, 1);
  const rows = P.map((c, k) => {
    const d = P[Math.min(k + 1, P.length - 1)].clone().sub(P[Math.max(k - 1, 0)]).normalize();
    const a = front.clone().addScaledVector(d, -front.dot(d));
    if (a.lengthSq() < 1e-4) a.set(1, 0, 0);
    a.normalize();
    const b = d.clone().cross(a);
    return Array.from({ length: n + 1 }, (_, i): [P3, P3] => {
      const e = a.clone().multiplyScalar(Math.cos((i / n) * 2 * Math.PI)).addScaledVector(b, Math.sin((i / n) * 2 * Math.PI));
      return [c.clone().addScaledVector(e, r[k]).toArray(), e.toArray()];
    });
  });
  const [pos, nor]: number[][] = [[], []];
  const tri = (...v: Array<[P3, P3]>) => { for (const [p, e] of v) { pos.push(...p); nor.push(...e); } };
  for (let k = 0; k + 1 < rows.length; k++)
    for (let i = 0; i < n; i++) {
      if (r[k]) tri(rows[k][i], rows[k][i + 1], rows[k + 1][i + 1]);
      if (r[k + 1]) tri(rows[k][i], rows[k + 1][i + 1], rows[k + 1][i]);
    }
  return { pos, nor };
}
export function strandGeometry(list: Strand[]): THREE.BufferGeometry {
  const all = list.map(skin);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(all.flatMap((s) => s.pos), 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(all.flatMap((s) => s.nor), 3));
  return geo;
}

/** leaves bound round a line: the thickness swells `beads` times */
function bound(at: (t: number) => P3, r: (t: number) => number, beads: number): Strand {
  const n = beads * 2;
  return { pts: Array.from({ length: n + 1 }, (_, i) => at(i / n)), r: Array.from({ length: n + 1 }, (_, i) => r(i / n) * (i % 2 ? 1 : 0.72)), n: 8 };
}
/** cloth or leaves hanging between two points at one height; `tail` lets an end fall at either side */
export function swag(x0: number, x1: number, y: number, z: number, sag: number, r: number, tail = 0): Strand[] {
  const out = [bound((t) => [x0 + (x1 - x0) * t, y - sag * 4 * t * (1 - t), z], (t) => r * (0.45 + 0.55 * Math.sin(t * Math.PI)), 5)];
  if (tail) for (const x of [x0, x1]) out.push({ pts: [[x, y + r * 0.4, z], [x, y - tail * 0.4, z], [x, y - tail * 0.85, z], [x, y - tail, z]], r: [r * 0.5, r * 0.6, r * 0.9, 0], n: 6 });
  return out;
}
/** garland along an arch, angles from the right */
export const garland = (cx: number, cy: number, R: number, z: number, r: number, a0 = 0, a1 = Math.PI, beads = 11): Strand[] =>
  [bound((t) => [cx + Math.cos(a0 + (a1 - a0) * t) * R, cy + Math.sin(a0 + (a1 - a0) * t) * R, z], () => r, beads)];
/** fan of ribs opening upward from (cx, y) */
export const shell = (cx: number, y: number, z: number, r: number, ribs = 7): Strand[] =>
  Array.from({ length: ribs }, (_, i) => {
    const a = Math.PI * (0.06 + (0.88 * (i + 0.5)) / ribs);
    const [c, s, w] = [Math.cos(a), Math.sin(a), (r * 1.5) / ribs];
    return { pts: [[cx, y, z + r * 0.16], [cx + c * r * 0.6, y + s * r * 0.6, z + r * 0.14], [cx + c * r * 0.93, y + s * r * 0.93, z + r * 0.06], [cx + c * r, y + s * r, z]], r: [w * 0.2, w * 0.72, w, 0], n: 6 };
  });
/** spiral that rolls up at (cx, cy) from radius r and angle a over `turns` (+ is counter-clockwise), after the points of `lead` */
export function scroll(cx: number, cy: number, z: number, r: number, a: number, turns: number, w: number, lead: P3[] = []): Strand {
  const n = Math.ceil(Math.abs(turns) * 14);
  const roll = Array.from({ length: n + 1 }, (_, i): P3 => {
    const t = a + (turns * 2 * Math.PI * i) / n;
    const q = r * (1 - 0.74 * (i / n));
    return [cx + Math.cos(t) * q, cy + Math.sin(t) * q, z];
  });
  const pts = [...lead, ...roll];
  return { pts, r: pts.map((_, i) => w * (i < lead.length ? 0.5 + (0.5 * (i + 1)) / (lead.length + 1) : 1 - (0.35 * (i - lead.length)) / n)), n: 6 };
}
/** leaf along the points, w at its broadest */
export const leaf = (pts: P3[], w: number): Strand => ({ pts, r: pts.map((_, i) => (i === pts.length - 1 ? 0 : w * (0.55 + 0.45 * Math.sin((i / (pts.length - 1)) * Math.PI)))), n: 6 });

/** the strand with its points and radii eased `per` times finer */
const eased = ({ pts, r, n = 7 }: Strand, per: number): Strand => {
  const line = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const k = (pts.length - 1) * per;
  const mix = (t: number) => {
    const i = Math.min(pts.length - 2, Math.floor(t));
    const f = t - i;
    return r[i] + (r[i + 1] - r[i]) * f * f * (3 - 2 * f);
  };
  return { pts: Array.from({ length: k + 1 }, (_, i) => line.getPoint(i / k).toArray()), r: Array.from({ length: k + 1 }, (_, i) => mix(i / per)), n };
};
/** ornament in a part whose faces are shaded flat: facets of a few centimetres */
export function carve(p: Part, m: Mat, list: Strand[], per = 2) {
  for (const s of list) {
    const { pos } = skin(eased({ ...s, n: Math.max(9, s.n ?? 0) }, per));
    for (let i = 0; i < pos.length; i += 9) p.tri(m, pos.slice(i, i + 3) as V3, pos.slice(i + 3, i + 6) as V3, pos.slice(i + 6, i + 9) as V3);
  }
}
/** lettering of flat capitals, its middle at x and its foot at y */
export function letter(p: Part, m: Mat, line: string, x: number, y: number, h: number, z: number, fit?: number) {
  for (const [a, b, c, d] of capitals(line, x, y, h, 0.12, fit)) p.quad(m, [...a, z], [...b, z], [...c, z], [...d, z]);
}

/** solid of revolution about an upright axis, half axes a wide and b high */
export const boss = ([x, y, z]: P3, a: number, b: number): Strand => {
  const n = 6;
  return { pts: Array.from({ length: n + 1 }, (_, i) => [x, y - b * Math.cos((i / n) * Math.PI), z]), r: Array.from({ length: n + 1 }, (_, i) => (i % n ? a * Math.sin((i / n) * Math.PI) : 0)), n: 10 };
};
/** face with rolled hair on a wall, r = half its height */
export function visage(x: number, y: number, z: number, r: number): Strand[] {
  const P = (a: number, b: number, c: number): P3 => [x + a * r, y + b * r, z + c * r];
  const out: Strand[] = [
    { pts: [P(0, -1, 0.25), P(0, -0.75, 0.25), P(0, -0.2, 0.15), P(0, 0.4, 0.12), P(0, 0.85, 0.05), P(0, 1, 0)], r: [0, 0.34, 0.6, 0.66, 0.42, 0].map((q) => q * r), n: 12 },
    { pts: [P(0, 0.32, 0.72), P(0, 0.02, 0.84), P(0, -0.14, 0.86), P(0, -0.2, 0.7)], r: [0.05, 0.09, 0.13, 0.05].map((q) => q * r) },
    { pts: [P(-0.2, -0.42, 0.68), P(0, -0.4, 0.8), P(0.2, -0.42, 0.68)], r: [0.02, 0.07, 0.02].map((q) => q * r) },
  ];
  for (const s of [-1, 1]) {
    out.push({ pts: [P(s * 0.08, 0.34, 0.76), P(s * 0.28, 0.42, 0.7), P(s * 0.5, 0.28, 0.48)], r: [0.05, 0.08, 0.04].map((q) => q * r) }, boss(P(s * 0.27, 0.18, 0.64), 0.11 * r, 0.07 * r));
    for (let i = 0; i < 4; i++) out.push(scroll(x + s * r * (0.24 + 0.24 * i), y + r * (1.02 - i * i * 0.13), z + r * (0.32 - 0.05 * i), 0.24 * r, s > 0 ? 0 : Math.PI, s, 0.1 * r));
  }
  return out;
}
/** lion's head with its mane, looking to +z */
export function lion(x: number, y: number, z: number, r: number): Strand[] {
  const P = (a: number, b: number, c: number): P3 => [x + a * r, y + b * r, z + c * r];
  const out: Strand[] = [
    { pts: [P(0, 0.12, -0.51), P(0, 0.12, -0.5), P(0, 0.12, 0), P(0, 0.06, 0.45), P(0, -0.1, 0.8), P(0, -0.12, 0.98)], r: [0, 0.7, 0.72, 0.56, 0.34, 0].map((q) => q * r), n: 12 },
    { pts: [P(0, 0.42, 0.45), P(0, 0.16, 0.86), P(0, 0.02, 1.04), P(0, -0.08, 0.96)], r: [0.1, 0.13, 0.16, 0.04].map((q) => q * r) },
    { pts: [P(-0.2, -0.48, 0.55), P(0, -0.52, 0.72), P(0.2, -0.48, 0.55)], r: [0.1, 0.17, 0.1].map((q) => q * r) },
  ];
  for (const s of [-1, 1]) out.push(boss(P(s * 0.2, -0.18, 0.84), 0.22 * r, 0.19 * r), { pts: [P(s * 0.12, 0.42, 0.62), P(s * 0.34, 0.46, 0.52), P(s * 0.5, 0.26, 0.34)], r: [0.06, 0.11, 0.05].map((q) => q * r) }, boss(P(s * 0.56, 0.62, 0.12), 0.17 * r, 0.2 * r));
  for (const [n, a, b, c, w] of [[15, 0.66, 1.16, -0.1, 0.24], [13, 0.52, 0.92, 0.16, 0.2]]) for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * 2 * Math.PI;
    const [k, u] = [Math.sin(t), Math.cos(t)];
    const l = i % 2 ? 1 : 0.86;
    out.push({ pts: [P(k * a * 0.8, u * a * 0.8, c + 0.12), P(k * b * 0.82, u * b * 0.82, c + 0.16), P(k * b * l, u * b * l - 0.2, c + 0.02), P(k * b * l * 0.94, u * b * l - 0.46, c - 0.14)], r: [w * 0.8, w, w * 0.7, 0].map((q) => q * r) });
  }
  return out;
}
/** laurel branches bound with a ribbon, h high */
export const bundle = (x: number, y: number, z: number, h: number): Strand[] => [
  ...Array.from({ length: 11 }, (_, i) => {
    const a = (i - 5) / 5;
    const l = 0.62 - 0.14 * Math.abs(a);
    const at = (t: number): P3 => [x + a * t * 0.36 * h, y + h * (0.34 + t * l), z + 0.05 * h * Math.sin(t * 3)];
    return leaf([at(0), at(0.4), at(0.75), at(1)], 0.05 * h);
  }),
  ...[-1, 0, 1].map((s) => leaf([[x, y + 0.34 * h, z], [x + s * 0.1 * h, y + 0.16 * h, z + 0.02], [x + s * 0.17 * h, y, z]], 0.045 * h)),
  { pts: [[x - 0.15 * h, y + 0.35 * h, z], [x, y + 0.33 * h, z + 0.08 * h], [x + 0.15 * h, y + 0.35 * h, z]], r: [0.03 * h, 0.05 * h, 0.03 * h] },
];
/** heap of fruit h high on the rim of a vase */
export const fruit = (x: number, y: number, z: number, h: number): Strand[] =>
  ([[9, 0.62, 0.16], [7, 0.4, 0.46], [4, 0.17, 0.72]] as P3[]).flatMap(([n, q, v]) => Array.from({ length: n }, (_, i) => {
    const a = ((i + v) / n) * 2 * Math.PI;
    return boss([x + Math.cos(a) * q * h, y + v * h, z + Math.sin(a) * q * h], h * 0.25, h * 0.25);
  }));
/** hanging festoon of overlapping leaves with fruit in the middle, a knot and a falling spray at either end */
export function festoon(x0: number, x1: number, y: number, z: number, sag: number, r: number, tail: number): Strand[] {
  const c = (x0 + x1) / 2;
  const at = (t: number, up: number, out: number): P3 => [x0 + (x1 - x0) * t, y - sag * 4 * t * (1 - t) + up, z + out];
  const thick = (t: number) => r * (0.4 + 0.6 * Math.sin(t * Math.PI));
  const n = 9;
  const out: Strand[] = [{ pts: Array.from({ length: 13 }, (_, i) => at(i / 12, 0, 0)), r: Array.from({ length: 13 }, (_, i) => thick(i / 12) * 0.62), n: 8 }];
  for (const s of [0, 1])
    for (let i = 0; i < n; i++)
      for (const [side, lift] of [[-1, 0.35], [1, 0.35], [0, 0.72]]) {
        const t = ((i + (side ? 0 : 0.5)) / n) * 0.46;
        const w = thick(t);
        const on = (d: number, k: number) => at(s ? 1 - t - d : t + d, side * w * k, w * lift * (k + 0.2));
        out.push(leaf([on(0, 0.5), on(0.035, 0.85), on(0.07, 1), on(0.1, 1.2)], w * 0.3));
      }
  for (const [u, v, k] of [[0, 0, 0.42], [-0.62, 0.22, 0.32], [0.62, 0.22, 0.32], [-0.34, -0.5, 0.3], [0.34, -0.5, 0.3], [0, 0.62, 0.28]])
    out.push(boss([c + u * r, y - sag + v * r, z + r * 0.62], k * r, k * r));
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    out.push(boss([x, y, z + r * 0.2], r * 0.3, r * 0.3));
    for (const e of [-1, 1]) out.push(leaf([[x, y, z + r * 0.2], [x + e * r * 0.55, y + r * 0.55, z + r * 0.3], [x + e * r * 0.95, y + r * 0.2, z + r * 0.2], [x + e * r * 0.5, y - r * 0.05, z + r * 0.15]], r * 0.17));
    for (let i = 0; i < 6; i++) {
      const [q, w] = [i / 6, r * (0.5 + 0.5 * Math.sin(((i + 1) / 6) * 2.4))];
      for (const e of [-1, 0, 1]) {
        const top = y - tail * (0.08 + q * 0.72);
        out.push(leaf([[x + s * r * 0.1, top, z], [x + e * w * 0.45, top - tail * 0.08, z + w * (e ? 0.2 : 0.4)], [x + e * w * 0.62, top - tail * 0.2, z + w * 0.1]], w * 0.26));
      }
    }
  }
  return out;
}
/** visored helmet h high under a bush of plumes, looking to +z */
export function helmet(x: number, y: number, z: number, h: number): Strand[] {
  const P = (a: number, b: number, c: number): P3 => [x + a * h, y + b * h, z + c * h];
  const out: Strand[] = [
    { pts: [P(0, 0, 0), P(0, 0.08, 0), P(0, 0.2, 0.02), P(0, 0.42, 0.06), P(0, 0.56, 0.04), P(0, 0.64, 0)], r: [0.24, 0.2, 0.19, 0.23, 0.16, 0].map((q) => q * h), n: 14 },
    { pts: [P(-0.24, 0.4, 0.04), P(-0.15, 0.36, 0.24), P(0, 0.35, 0.33), P(0.15, 0.36, 0.24), P(0.24, 0.4, 0.04)], r: [0.03, 0.05, 0.06, 0.05, 0.03].map((q) => q * h) },
    ...[0.12, 0.2].map((v): Strand => ({ pts: [P(-0.2, v, 0.04), P(0, v - 0.02, 0.24), P(0.2, v, 0.04)], r: [0.02, 0.035, 0.02].map((q) => q * h) })),
  ];
  for (let i = 0; i < 7; i++) {
    const a = (i - 3) / 3;
    const l = 1 - 0.25 * Math.abs(a);
    out.push({ pts: [P(0, 0.6, 0), P(a * 0.2, 0.6 + 0.3 * l, 0.04), P(a * 0.42, 0.6 + 0.38 * l, 0.1), P(a * 0.6, 0.6 + 0.2 * l, 0.14)], r: [0.05, 0.1, 0.12, 0.03].map((q) => q * h) });
  }
  return out;
}
/** broken gable of two arms rolled inward, a plumed helmet between them, leaves at the feet; w wide, h high */
export function brokenGable(x: number, y: number, z: number, w: number, h: number): Strand[] {
  const out = helmet(x, y + h * 0.42, z + 0.04, h * 0.62);
  for (const s of [-1, 1]) {
    const P = (a: number, b: number, c = 0): P3 => [x + s * a * w, y + b * h, z + c];
    out.push(
      scroll(x + s * w * 0.21, y + h * 0.36, z + 0.1, h * 0.17, s > 0 ? Math.PI * 0.45 : Math.PI * 0.55, s * 1.3, h * 0.07, [P(0.47, 0.12, 0.03), P(0.44, 0.34, 0.06), P(0.36, 0.5, 0.08), P(0.28, 0.55, 0.1)]),
      scroll(x + s * w * 0.46, y + h * 0.13, z + 0.04, h * 0.12, s > 0 ? Math.PI : 0, -s * 1.1, h * 0.045),
      leaf([P(0.36, 0.06), P(0.35, 0.2, 0.05), P(0.41, 0.32, 0.08)], h * 0.07),
      leaf([P(0.33, 0.04), P(0.27, 0.12, 0.03), P(0.3, 0.22, 0.05)], h * 0.05),
      leaf([P(0.25, 0.04), P(0.14, 0.1, 0.03), P(0.08, 0.04, 0.03)], h * 0.035),
    );
  }
  return out;
}

/** cartouche on a wall: an oval between scrolls and leaves, w wide and h high */
export function cartouche(x: number, y: number, z: number, w: number, h: number): Strand[] {
  const out = [boss([x, y, z], w * 0.24, h * 0.42)];
  for (const s of [-1, 1]) out.push(
    scroll(x + s * w * 0.3, y + h * 0.32, z + 0.04, h * 0.17, s > 0 ? Math.PI : 0, -s * 1.1, h * 0.06),
    scroll(x + s * w * 0.26, y - h * 0.34, z + 0.04, h * 0.14, s > 0 ? Math.PI : 0, s * 1.1, h * 0.05),
    leaf([[x + s * w * 0.3, y + h * 0.1, z], [x + s * w * 0.42, y - h * 0.04, z + 0.05], [x + s * w * 0.5, y - h * 0.3, z]], h * 0.1),
  );
  out.push(...shell(x, y + h * 0.36, z, h * 0.26, 5));
  return out;
}

/** acanthus leaves and volutes of a Corinthian capital round a bell of radius r, those at the back left out */
export function acanthus(x: number, z: number, y0: number, y1: number, r: number): Strand[] {
  const h = y1 - y0;
  const out: Strand[] = [];
  for (const [turn, top, w] of [[0, 0.42, 0.24], [0.5, 0.7, 0.23]]) for (let i = 0; i < 8; i++) {
    const a = ((i + turn) / 8) * 2 * Math.PI;
    const [s, c] = [Math.sin(a), Math.cos(a)];
    if (c < -0.1) continue;
    const at = (q: number, t: number): P3 => [x + s * q * r, y0 + t * h, z + c * q * r];
    out.push({ pts: [at(0.88, 0), at(0.98, top * 0.55), at(1.14, top * 0.92), at(1.36, top), at(1.38, top * 0.84)], r: [0.8, 1, 0.9, 0.6, 0].map((q) => q * w * r), n: 5 });
  }
  for (const s of [-1, 1]) {
    out.push(scroll(x + s * r * 1.08, y0 + h * 0.76, z + r * 1.08, r * 0.25, s > 0 ? Math.PI * 0.8 : Math.PI * 0.2, -s * 1.15, r * 0.075, [[x + s * r * 0.4, y0 + h * 0.62, z + r * 0.95]]));
  }
  out.push(boss([x, y0 + h * 0.9, z + r * 1.34], r * 0.2, h * 0.09));
  return out;
}
/** the same on a pilaster w wide with its face at z */
export function acanthusFlat(x: number, z: number, y0: number, y1: number, w: number): Strand[] {
  const h = y1 - y0;
  const out: Strand[] = [];
  for (const [n, top] of [[3, 0.42], [2, 0.7]]) for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) / n - 0.5) * w * 1.04;
    out.push({ pts: [[u, y0, z], [u, y0 + h * top * 0.55, z + w * 0.05], [u, y0 + h * top * 0.95, z + w * 0.12], [u, y0 + h * top, z + w * 0.24], [u, y0 + h * top * 0.85, z + w * 0.24]], r: [0.13, 0.16, 0.14, 0.09, 0].map((q) => q * w), n: 6 });
  }
  for (const s of [-1, 1]) out.push(scroll(x + s * w * 0.5, y0 + h * 0.8, z + w * 0.14, w * 0.14, s > 0 ? Math.PI * 0.8 : Math.PI * 0.2, -s * 1.15, w * 0.04, [[x + s * w * 0.16, y0 + h * 0.66, z + w * 0.08]]));
  return out;
}
