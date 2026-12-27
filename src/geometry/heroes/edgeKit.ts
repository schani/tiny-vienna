import type { Pt2 } from '../../types';
import { Part, type Mat, type V3 } from './iconicKit';
import { court, leaf, onEdge, passage, plainRows, roof, roofAt, volute, type Rows } from './palaceKit';
import { setBack } from './westKit';

/** Parts shared by the landmarks along the edge of the map. */

export type Plan = Omit<Rows, 'top'>;

/** plain rows between a and b, no higher than the roof 0.8 m behind them; the wall is split where that height jumps */
export function underRoof(p: Part, faces: V3[][], a: Pt2, b: Pt2, plan: Plan, top = 99) {
  p.on(a, b, (q, len) => {
    const n = Math.max(1, Math.round(len));
    const [ux, uz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
    const height = (i: number) => {
      const s = ((i + 0.5) * len) / n;
      const y = roofAt(faces, a[0] + ux * s + uz * 0.8, a[1] + uz * s - ux * 0.8);
      return y < 0 ? Math.min(top, 14) : Math.min(top, y);
    };
    for (let i = 0; i < n;) {
      const y = height(i);
      let j = i + 1;
      while (j < n && Math.abs(height(j) - y) < 1.2) j++;
      const [x, w] = [(i * len) / n, ((j - i) * len) / n];
      const part = new Part();
      const gate = plan.gate && plan.gate[0] > x && plan.gate[0] < x + w ? ([plan.gate[0] - x, plan.gate[1], plan.gate[2]] as [number, number, number]) : undefined;
      const rows = plan.rows.filter((r) => r[1] < y - 0.4);
      if (rows.length) plainRows(part, w, { ...plan, gate, top: y, rows });
      else part.flat(plan.wall, 0, w, 0.2, y, 0);
      q.add(part, x, 0, 0);
      i = j;
    }
  });
}

export interface Block {
  ring: Pt2[];
  courts?: Pt2[][];
  faces: V3[][];
  tile: Mat | ((f: V3[], slope: number) => Mat | undefined);
  flat: Mat;
  wall: Mat;
  /** edges of the ring that have their own front */
  fronts: number[];
  /** edges against a neighbour */
  blank?: number[];
  street: Plan;
  yard: Plan;
  /** way from the middle of the front into a court: start, end, width, crown */
  way?: [Pt2, Pt2, number, number];
  /** walls between roofs of different height go down to here */
  base: number;
  /** the roof starts this far behind a front, to leave room for its parapet */
  parapet?: Array<[Pt2[], number]>;
}

/** roof, courts and quiet sides of a block; the fronts are drawn by the caller */
export function block(p: Part, o: Block) {
  const courts = o.courts ?? [];
  const faces = (o.parapet ?? []).reduce((f, [front, d]) => setBack(f, front, d, false, 3), o.faces);
  roof(p, faces, o.base, o.tile, o.flat, o.wall, [o.ring, ...courts]);
  o.ring.forEach((a, i) => {
    if (o.fronts.includes(i)) return;
    const b = o.ring[(i + 1) % o.ring.length];
    underRoof(p, o.faces, a, b, o.blank?.includes(i) ? { ...o.street, rows: [] } : o.street);
  });
  for (const h of courts) {
    court(p, h, (q, len, a, b) => {
      const s = o.way ? onEdge(a, b, o.way[1]) : -1;
      const local = new Part();
      underRoof(local, o.faces, a, b, s > 0 ? { ...o.yard, gate: [s, o.way![2], o.way![3]] } : o.yard);
      p.add(local, 0, 0, 0);
      q.flat(o.wall, 0, len, 0.2, 0.21, 0);
    });
    p.volume(h, 0, 0.24, '#b3aea2', null);
  }
  if (o.way) passage(p, o.way[0], o.way[1], o.way[2], o.way[3], '#ddd6c8');
}

/** moulding of thickness t along points relative to (x, y), left to right; the space under it is filled when `fill` is set */
export function crest(p: Part, m: Mat, x: number, y: number, o: Pt2[], z: number, d: number, t = 0.16, fill?: Mat) {
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, b] = [o[i], o[i + 1]].map(([u, v]): Pt2 => [x + u, y + v]);
    p.quad(m, [...a, z + d], [...b, z + d], [b[0], b[1] + t, z + d], [a[0], a[1] + t, z + d]);
    if (!i) p.quad(m, [...a, z], [...a, z + d], [a[0], a[1] + t, z + d], [a[0], a[1] + t, z]);
    if (i + 2 === o.length) p.quad(m, [...b, z + d], [...b, z], [b[0], b[1] + t, z], [b[0], b[1] + t, z + d]);
    if (fill && (a[1] > y || b[1] > y)) p.quad(fill, [a[0], y, z + d * 0.25], [b[0], y, z + d * 0.25], [...b, z + d * 0.25], [...a, z + d * 0.25]);
  }
  for (const k of [t, 0]) p.curve(() => {
    for (let i = 0; i + 1 < o.length; i++) {
      const [a, b] = [o[i], o[i + 1]].map(([u, v]): Pt2 => [x + u, y + v + k]);
      if (k) p.quad(m, [...a, z + d], [...b, z + d], [...b, z], [...a, z]);
      else p.quad(m, [...a, z], [...b, z], [...b, z + d], [...a, z + d]);
    }
  });
}

/** palmette between two rolled-up tendrils in low relief about (x, y), w wide and h high */
export function foliage(p: Part, m: Mat, x: number, y: number, w: number, h: number, z: number) {
  const q = new Part();
  for (const a of [-0.95, -0.48, 0, 0.48, 0.95]) {
    const blade = new Part();
    leaf(blade, m, 0, 0, 0, h * 0.3, h * (0.9 - Math.abs(a) * 0.28), 0.07);
    // turned about the foot, in the plane of the wall
    for (let i = 0; i < blade.pos.length; i += 3) {
      const [u, v] = [blade.pos[i], blade.pos[i + 1]];
      blade.pos[i] = u * Math.cos(a) + v * Math.sin(a);
      blade.pos[i + 1] = v * Math.cos(a) - u * Math.sin(a);
    }
    q.add(blade, 0, -h * 0.42, 0.01);
  }
  for (const s of [-1, 1] as const) {
    const o: V3[] = [];
    const [c, e, r] = [w * 0.31, -h * 0.05, Math.min(h * 0.36, w * 0.17)];
    for (let i = 0; i <= 14; i++) {
      const [a, k] = [Math.PI * 1.25 + (i / 14) * Math.PI * 2.7, 1 - (i / 14) * 0.72];
      o.push([s * (c + Math.cos(a) * r * k), e + Math.sin(a) * r * k, 0.02]);
    }
    q.curve(() => {
      q.limb(m, [s * w * 0.06, -h * 0.38, 0.02], o[0], r * 0.16, r * 0.17, 6);
      for (let i = 0; i < 14; i++) q.limb(m, o[i], o[i + 1], r * (0.17 - i * 0.006), r * (0.164 - i * 0.006), 6);
    });
    q.ball(m, o[14], [r * 0.2, r * 0.2, 0.05], 6);
    q.limb(m, [s * (c + r * 0.6), e - r * 0.7, 0.02], [s * w * 0.49, -h * 0.4, 0.01], r * 0.18, r * 0.05, 6);
    q.limb(m, [s * (c - r * 0.2), e + r, 0.02], [s * (c + r * 0.7), h * 0.46, 0.01], r * 0.14, r * 0.05, 6);
  }
  p.add(q, x, y, z);
}

/** heap of arms and banners with a cuirass in the middle, about 1.2 h wide */
export function trophy(p: Part, m: Mat, x: number, y: number, z: number, h: number) {
  const q = new Part();
  q.lathe(m, [[0.2, 0], [0.13, 0.3], [0.17, 0.5], [0.07, 0.62]], 0, 0, 7);
  q.ball(m, [0, 0.74, 0], [0.09, 0.12, 0.1], 6);
  q.limb(m, [0, 0.82, -0.03], [0, 0.98, -0.06], 0.05, 0.02, 4);
  for (const s of [-1, 1]) {
    q.ball(m, [s * 0.3, 0.17, 0.06], [0.19, 0.2, 0.1], 7);
    q.limb(m, [s * 0.1, 0.1, -0.06], [s * 0.5, 0.72, -0.08], 0.03, 0.02, 4);
    q.limb(m, [s * 0.1, 0.2, -0.04], [s * 0.62, 0.42, -0.05], 0.03, 0.05, 4);
    q.limb(m, [s * 0.36, 0.55, -0.06], [s * 0.3, 0.8, -0.04], 0.09, 0.04, 5);
    q.ball(m, [s * 0.52, 0.08, 0.02], [0.1, 0.1, 0.12], 5);
  }
  p.add(q, x, y, z, 0, h);
}

/** shield under a crown between scrolls, about 0.9 h wide */
export function crownedShield(p: Part, m: Mat, x: number, y: number, z: number, h: number, crown: Mat = m) {
  const q = new Part();
  q.ball(m, [0, 0.36, 0], [0.24, 0.35, 0.1], 16);
  q.ball(m, [0, 0.37, 0.05], [0.17, 0.26, 0.09], 16);
  for (const s of [-1, 1] as const) {
    volute(q, m, s * 0.27, 0.64, 0, 0.1, s, 0.1, 1.7);
    volute(q, m, s * 0.19, 0.05, 0, 0.08, s === 1 ? -1 : 1, 0.09, 1.6);
    const o: V3[] = [[0.24, 0.08, 0.04], [0.33, 0.2, 0.05], [0.35, 0.34, 0.05], [0.31, 0.46, 0.05], [0.33, 0.56, 0.04]];
    q.curve(() => { for (let i = 0; i < 4; i++) q.limb(m, [s * o[i][0], o[i][1], o[i][2]], [s * o[i + 1][0], o[i + 1][1], o[i + 1][2]], 0.045 + i * 0.004, 0.049 + i * 0.004, 7); });
    const b = new Part();
    leaf(b, m, 0, 0, 0, 0.12, 0.3, 0.12, s * 1.2);
    q.add(b, s * 0.36, 0.12, 0);
  }
  // hoop crown: circlet, leaves, arches under an orb
  q.lathe(crown, [[0.15, 0.72], [0.17, 0.725], [0.17, 0.775], [0.155, 0.78]], 0, 0.02, 14);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    leaf(q, crown, 0, 0.77, 0.02 + 0.15, 0.07, 0.1, 0.03, a, 0, 0.02);
    if (i % 2) continue;
    const at = (r: number, v: number): V3 => [Math.sin(a) * r, v, 0.02 + Math.cos(a) * r];
    q.curve(() => { for (const [r0, y0, r1, y1] of [[0.15, 0.78, 0.17, 0.86], [0.17, 0.86, 0.11, 0.93], [0.11, 0.93, 0, 0.945]]) q.limb(crown, at(r0, y0), at(r1, y1), 0.017, 0.016, 5); });
  }
  q.ball(crown, [0, 0.965, 0.02], 0.03, 7);
  p.add(q, x, y, z, 0, h);
}
