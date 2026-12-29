import type { Pt2 } from '../../../types';
import { offset, type Mat, type Part, type V3, type Win } from '../../heroes/iconicKit';
import { eagle } from './eagle';
import { LEGS, RING, type Leg } from './plan';
import { bolt, CORNICE, CORNICES, EAVE, FLOORS, FOOT, GRANITE, granite, LEDGE, LIP, marble, OUT, ribs, row, ROLL, sash, STUD, W } from './wall';

const OAK = '#8d5b30';
export const DARK = '#24282b';

/** gate of the side streets: way to the court in the middle, a door on either side, one broad hood */
function portal(p: Part, x: number): { gaps: Win[]; clear: [number, number, number, number][] } {
  const D = 3.08;
  const gaps: Win[] = [
    { x: x - D, w: 1.15, lo: 0.42, hi: 3.15 }, { x: x - D, w: 1.15, lo: 4.15, hi: 6.2 },
    { x, w: 2.42, lo: 0.2, hi: 3.6 }, { x, w: 2.42, lo: 3.6, hi: 6.2 },
    { x: x + D, w: 1.15, lo: 0.42, hi: 3.15 }, { x: x + D, w: 1.15, lo: 4.15, hi: 6.2 },
  ];
  for (const s of [-1, 1]) {
    const u = x + s * D;
    // oak door with two narrow lights, window over it
    p.box(OAK, u - 0.58, u + 0.58, 0.42, 3.15, -0.5, -0.4);
    p.box(OAK, u - 0.58, u - 0.48, 0.42, 3.15, -0.4, -0.32);
    p.box(OAK, u + 0.48, u + 0.58, 0.42, 3.15, -0.4, -0.32);
    p.box(OAK, u - 0.58, u + 0.58, 3.03, 3.15, -0.4, -0.32);
    p.box('#7b4d27', u - 0.012, u + 0.012, 0.5, 3.03, -0.4, -0.385);
    for (const t of [-1, 1]) {
      p.box('#7b4d27', u + t * 0.24 - 0.17, u + t * 0.24 + 0.17, 0.55, 1.25, -0.4, -0.385);
      p.flat('glass#2b3034', u + t * 0.24 - 0.07, u + t * 0.24 + 0.07, 1.6, 2.35, -0.392);
      p.box(OAK, u + t * 0.24 - 0.1, u + t * 0.24 + 0.1, 1.54, 1.6, -0.4, -0.37);
      p.box('metal#8f9190', u + t * 0.06 - 0.02, u + t * 0.06 + 0.02, 1.15, 1.45, -0.4, -0.35);
    }
    p.pane({ x: u, w: 1.15, lo: 4.15, hi: 6.2 }, -0.36, OAK, 1, 1, 0.09, '#2f3a42');
    p.box(GRANITE, u - 0.72, u + 0.72, 0.2, 0.4, 0, 0.42);
  }
  // the way in: oak lintel, window over it, stones that keep the wheels off
  p.box(OAK, x - 1.21, x + 1.21, 3.72, 4.02, -0.42, -0.2);
  p.pane({ x, w: 2.42, lo: 4.02, hi: 6.2 }, -0.38, OAK, 2, 1, 0.1, '#2f3a42');
  for (const s of [-1, 1]) {
    p.box(OAK, x + s * 1.15 - 0.06, x + s * 1.15 + 0.06, 0.2, 3.72, -0.44, -0.3);
    p.lathe(GRANITE, [[0.24, 0.2], [0.2, 0.6], [0.14, 0.78], [0, 0.82]], x + s * 1.38, 0.18, 8);
  }
  p.box('#e9e9e4', x - 0.02, x + 0.3, 4.06, 4.28, -0.2, -0.17);
  // hood: thin slab with a drooping edge, low block over it
  const [l, r] = [x - 4.75, x + 4.75];
  const y = ROLL;
  const under: Pt2[] = [[0, y - 0.32], [0.16, y - 0.3], [0.2, y - 0.2], [0.42, y - 0.16], [0.46, y - 0.06], [1, y + 0.02], [1.08, y + 0.02], [1.1, y + 0.16], [1.02, y + 0.2], [0, y + 0.44]];
  p.run([[l, 0], [r, 0]], under, ['#beb49d', '#b9ae97', '#c2b8a1', '#b9ae97', '#c2b8a1', '#b5ab94', STUD, '#c9bea7', '#8b8c88']);
  // closed ends
  for (const [u, s] of [[l, -1], [r, 1]] as const) for (let j = 1; j + 1 < under.length; j++) {
    const q = [under[0], under[j], under[j + 1]].map(([d, h]): V3 => [u, h, d]);
    if (s > 0) p.tri('#beb49d', q[0], q[1], q[2]);
    else p.tri('#beb49d', q[0], q[2], q[1]);
  }
  p.box('#c9bea7', x - 4.1, x + 4.1, y + 0.3, y + 0.56, 0, 0.72);
  p.box('#77796f', x - 4.14, x + 4.14, y + 0.56, y + 0.6, 0, 0.78);
  // broad smooth architrave with bolts between openings and hood
  p.box('#c6bba4', x - 4.4, x + 4.4, 6.38, y - 0.3, 0, 0.09);
  for (let i = 0; i < 14; i++) bolt(p, x - 4.1 + i * 0.63, 6.66, 0.09, 0.036, 0.034);
  return { gaps, clear: [[x - 4.42, x + 4.42, 6.3, 7.3]] };
}

/** attic behind the eaves: piers with rounded caps, windows between slabs of black glass, pipe railing on top */
export function attic(p: Part, len: number, axes: number[], blank = false) {
  const [lo, z] = [25.8, 0];
  const top = 28.1;
  const wins = axes.map((x): Win => ({ x, w: 1.5, lo: 26.35, hi: 27.72 }));
  p.wall(DARK, 0, len, lo, top, wins, z, 0.2);
  for (const w of wins) {
    sash(p, w, z - 0.18, 0, 2);
    p.detail(0.07, () => { for (const s of [-1, 1]) for (let j = 0; j < 4; j++) bolt(p, w.x + s * 0.92, 26.2 + j * 0.5, z + 0.004, 0.022, 0.02, STUD, 4); });
  }
  // sheet-metal ledge with a scalloped edge and sloping apron
  p.run([[0, z], [len, z]], [[0, 27.8], [0.14, 27.84], [0.15, 27.96], [0.24, 27.98], [0.25, 28.08], [0.04, 28.12], [-0.12, 28.5], [-0.5, 28.5], [-0.5, 28.2]], ['#33302e', '#2d2b2a', '#33302e', '#2d2b2a', '#45403c', '#4c4541', '#6b4f43', '#4c4541']);
  const n = Math.round(len / 0.16);
  p.detail(0.09, () => { for (let i = 0; i < n; i++) p.box('#3a3735', ((i + 0.16) * len) / n, ((i + 0.84) * len) / n, 27.99, 28.06, 0.24, 0.27); });
  const at: number[] = [];
  for (let i = 0; i + 1 < axes.length; i++) at.push((axes[i] + axes[i + 1]) / 2);
  if (axes.length) at.unshift(axes[0] - 1.54), at.push(axes[axes.length - 1] + 1.54);
  const stone: Mat[] = ['#e1dfd8', '#d8d8d3', '#d9cfba', '#e3e1da'];
  const list = at.map((x) => Math.min(len - 0.4, Math.max(0.4, x)));
  list.forEach((x, i) => {
    const m = stone[(i * 7 + axes.length) % 4];
    p.box(m, x - 0.4, x + 0.4, lo, 28.2, z, z + 0.16);
    p.box('#d6d4cd', x - 0.4, x + 0.4, 27.02, 27.03, z + 0.16, z + 0.163);
    for (const y of [26.2, 26.9, 27.7]) bolt(p, x, y, z + 0.16);
    p.box('#4a433e', x - 0.46, x + 0.46, 28.2, 28.34, z - 0.5, z + 0.24, true);
    // cap rounded to front and back
    p.curve(() => {
      const o: Pt2[] = [[0.17, 28.34], [0.2, 28.44], [0.15, 28.6], [0.02, 28.68], [-0.3, 28.68], [-0.44, 28.6], [-0.48, 28.44], [-0.45, 28.34]];
      for (let j = 0; j + 1 < o.length; j++) p.quad('#b9b1a2', [x - 0.42, o[j][1], z + o[j][0]], [x + 0.42, o[j][1], z + o[j][0]], [x + 0.42, o[j + 1][1], z + o[j + 1][0]], [x - 0.42, o[j + 1][1], z + o[j + 1][0]]);
    });
    for (const s of [-1, 1]) {
      const o: V3[] = [[0.17, 28.34], [0.2, 28.44], [0.15, 28.6], [0.02, 28.68], [-0.3, 28.68], [-0.44, 28.6], [-0.48, 28.44], [-0.45, 28.34]].map(([d, y]): V3 => [x + s * 0.42, y, z + d]);
      for (let j = 1; j + 1 < o.length; j++) s > 0 ? p.tri('#b0a899', o[0], o[j + 1], o[j]) : p.tri('#b0a899', o[0], o[j], o[j + 1]);
    }
  });
  if (blank) return;
  const pipe = '#d9d8d2';
  const zz = z - 0.14;
  p.limb(pipe, [0.05, 28.62, zz], [len - 0.05, 28.62, zz], 0.026, 0.026, 6);
  p.limb(pipe, [0.05, 29.14, zz], [len - 0.05, 29.14, zz], 0.026, 0.026, 6);
  for (const x of list) p.limb(pipe, [x, 28.64, zz], [x, 29.14, zz], 0.026, 0.026, 6);
  for (const x of axes) {
    for (const s of [-1, 1]) p.limb(pipe, [x + s * 0.95, 28.5, zz], [x + s * 0.95, 29.14, zz], 0.022, 0.022, 5);
    // the pipe winds up and down like a comb
    for (let k = -5; k <= 5; k++) {
      const u = x + k * 0.105;
      const o: V3[] = [[u, 28.55, zz + 0.05], [u, 29.14, zz + 0.05], [u, 29.19, zz - 0.05], [u, 28.55, zz - 0.05]];
      for (let j = 0; j + 1 < o.length; j++) p.limb(pipe, o[j], o[j + 1], 0.021, 0.021, 4);
    }
  }
}

/** straight way through the house: tiled walls, flat ceiling between iron beams, stone kerbs */
function way(p: Part, a: Pt2, b: Pt2, w: number, h: number) {
  // drawn as two long walls that face each other
  for (const [from, to, s] of [[a, b, -1], [b, a, 1]] as const) {
    const k = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, nz] = [(-(b[1] - a[1]) / k) * (w / 2), ((b[0] - a[0]) / k) * (w / 2)];
    p.on([from[0] + s * nx, from[1] + s * nz], [to[0] + s * nx, to[1] + s * nz], (q, len) => {
      q.flat('#dfe0da', 0, len, 0.2, h, 0, 0.8);
      q.box('#a79f8d', 0, len, 0.2, 0.38, 0, 0.2);
      q.box('#6d716e', 0, len, 1.5, 1.54, 0, 0.012);
      q.quad('#cfcfc8', [0, h, w / 2], [0, h, 0], [len, h, 0], [len, h, w / 2], 0.62);
      q.quad('#9b978d', [0, 0.22, 0], [0, 0.22, w / 2], [len, 0.22, w / 2], [len, 0.22, 0], 0.8);
      for (let x = 1.4; x < len; x += 2.4) q.box('#b9bab3', x - 0.09, x + 0.09, h - 0.24, h, 0, w / 2, true, 0.7);
      for (let x = 2.6; x < len; x += 4.8) q.box('lamp#f3ead2', x - 0.12, x + 0.12, h - 1.0, h - 0.7, 0, 0.1);
    });
  }
}

function leg(p: Part, l: Leg, before: Leg, after: Leg) {
  p.on(l.a, l.b, (q, len) => {
    let axes = l.axes;
    let gate: ReturnType<typeof portal> = { gaps: [], clear: [] };
    let low = axes;
    if (l.portal !== undefined) {
      gate = portal(q, l.portal);
      low = axes.filter((a) => Math.abs(a.x - l.portal!) > 4);
    }
    if (l.kind !== 'centre') granite(q, 0, len, low, gate.clear, gate.gaps);
    marble(q, 0, len, axes, l.style);
    for (const a of axes) FLOORS.forEach(([lo, hi], f) => sash(q, { x: a.x, w: a.w ?? W, lo: row(lo), hi: row(hi) }, -0.37, f === 3 ? 0.72 : 0.62));
    if (l.kind === 'return') return;
    // the eaves of a stretch that stands forward run past its ends
    const past = (o: Leg) => (o.kind === 'return' ? 0 : -0.05);
    ribs(q, len, past(before), past(after));
    if (l.kind === 'flank') eagle(q, axes[0].x > 3 ? 1.38 : len - 1.38, 5.35, 0.02);
  });
}

export function fronts(p: Part) {
  const n = LEGS.length;
  LEGS.forEach((l, i) => leg(p, l, LEGS[(i + n - 1) % n], LEGS[(i + 1) % n]));
  p.run(RING, LEDGE, GRANITE, true);
  p.run(RING, CORNICE, CORNICES, true);
  // iron beams along the mitres of the eaves
  const lip = offset(RING, OUT - 0.02, true);
  RING.forEach(([x, z], i) => {
    const [a, c] = [RING[(i + n - 1) % n], RING[(i + 1) % n]];
    const [u, v] = [Math.atan2(z - a[1], x - a[0]), Math.atan2(c[1] - z, c[0] - x)];
    if (Math.abs(Math.sin(v - u)) < 0.35 || Math.min(Math.hypot(x - a[0], z - a[1]), Math.hypot(x - c[0], z - c[1])) < 0.2) return;
    p.limb(STUD, [x, FOOT + 0.02, z], [lip[i][0], EAVE - LIP - 0.03, lip[i][1]], 0.06, 0.05, 4);
  });
  // the way to the courts behind the two gates
  for (const l of LEGS) if (l.portal !== undefined) {
    const [x, z] = l.a;
    const k = Math.hypot(l.b[0] - x, l.b[1] - z);
    const [ux, uz] = [(l.b[0] - x) / k, (l.b[1] - z) / k];
    const at = (d: number): Pt2 => [x + ux * l.portal! + uz * d, z + uz * l.portal! - ux * d];
    way(p, at(0.35), at(12.45), 2.42, 3.74);
  }
  // attic 0.85 m behind the wall
  const inner = offset(RING, -0.85, true);
  LEGS.forEach((l, i) => {
    if (l.kind === 'flank' || l.kind === 'centre' || l.kind === 'return') return;
    const [a, b] = [inner[i], inner[(i + 1) % n]];
    const k = Math.hypot(l.b[0] - l.a[0], l.b[1] - l.a[1]);
    const s = ((a[0] - l.a[0]) * (l.b[0] - l.a[0]) + (a[1] - l.a[1]) * (l.b[1] - l.a[1])) / k;
    p.on(a, b, (q, len) => attic(q, len, l.axes.map((o) => o.x - s), l.kind !== 'wing'));
  });
}
