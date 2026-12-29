import { bend } from '../../heroes/eastKit';
import { area, offset, Part, type Mat, type V3 } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { BALCONY, BLOCK, CAFE, CINEMA, HALL, ORIEL } from './plan';

/** What was added in 2002: the cinema with its round nose in the west and the café on the wall over the canal, both under a deep edge of sheet metal with louvres. */

const METAL: Mat = 'metal#c9cecf';
const PLATE: Mat = 'metal#a6acac';
const BAR: Mat = 'metal#8f9696';
const DARK: Mat = '#3a4042';
const IRON: Mat = '#30403b';
const RENDER: Mat = '#dedacb';
const QUAY: Mat = 'ashlar#bda680';
const SLAB: Mat = '#6e6c66';

/** points every `step` metres along a line, with the direction there */
function walk(line: Pt2[], step: number): { at: Pt2; n: Pt2 }[] {
  const len = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i][0], q[1] - line[i][1]));
  const sum = len.reduce((a, b) => a + b, 0);
  const n = Math.round(sum / step);
  const out: { at: Pt2; n: Pt2 }[] = [];
  for (let k = 0; k <= n; k++) {
    let s = (sum * k) / n;
    let i = 0;
    while (i < len.length - 1 && s > len[i]) s -= len[i++];
    const [a, b] = [line[i], line[i + 1]];
    const t = Math.min(1, s / len[i]);
    const [u, v] = [(b[0] - a[0]) / len[i], (b[1] - a[1]) / len[i]];
    out.push({ at: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], n: [-v, u] });
  }
  return out;
}
/** underside of a roof or balcony */
function under(p: Part, ring: Pt2[], y: number, m: Mat) {
  const t = new Part();
  t.volume(ring, y - 1, y, m, null);
  for (let i = 0; i < t.tint.length; i++) {
    const c = [0, 3, 6].map((k): V3 => [t.pos[i * 9 + k], y, t.pos[i * 9 + k + 2]]);
    p.tri(m, c[0], c[2], c[1], 0.85);
  }
}
const round = (line: Pt2[], n = 3): Pt2[] => {
  // Chaikin's corner cutting, ends kept
  let l = line;
  for (let k = 0; k < n; k++) l = [l[0], ...l.slice(0, -1).flatMap((a, i): Pt2[] => { const b = l[i + 1]; const long = Math.hypot(b[0] - a[0], b[1] - a[1]); const t = Math.min(0.25, 0.8 / long); return [[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [b[0] - (b[0] - a[0]) * t, b[1] - (b[1] - a[1]) * t]]; }).slice(1, -1), l[l.length - 1]];
  return l;
};

/** plated edge of a roof, the louvres hanging under it and the dark wall behind them */
function edge(p: Part, line: Pt2[], y0: number, y1: number, y2: number) {
  p.curve(() => p.run(line, [[-0.55, y1], [0, y1], [0, y2], [-0.5, y2], [-0.5, y2 - 0.35]], METAL));
  for (const { at, n } of walk(line, 2.3).slice(1, -1)) {
    const q = new Part();
    q.flat('#777d7d', -0.012, 0.012, y1 + 0.02, y2 - 0.04, 0.004);
    q.box(BAR, -0.03, 0.03, y0 - 0.02, y1, -0.3, -0.03);
    p.add(q, at[0], 0, at[1], Math.atan2(n[0], n[1]));
  }
  const count = Math.round((y1 - y0) / 0.155);
  for (let i = 0; i < count; i++) {
    const y = y0 + ((i + 0.3) * (y1 - y0)) / count;
    p.run(line, [[-0.17, y + 0.075], [-0.04, y], [-0.03, y + 0.02], [-0.16, y + 0.1]], BAR);
  }
  const back = offset(line, -0.46, false);
  p.run(back, [[0, y0 - 0.05], [0, y1 + 0.05]], DARK);
}
/** glass wall between mullions; every light is a pane of its own */
function glazing(p: Part, line: Pt2[], y0: number, y1: number, step: number, fins = false) {
  const spots = walk(line, step);
  spots.slice(0, -1).forEach((a, i) => p.on(a.at, spots[i + 1].at, (f, len) => {
    f.pane({ x: len / 2, w: len, lo: y0, hi: y1 }, 0, BAR, 1, 1, 0.05, '#4d5c62');
    f.box(BAR, -0.04, 0.04, y0, y1, -0.05, 0.12);
    if (!fins) return;
    for (const y of [y0 + (y1 - y0) * 0.33, y0 + (y1 - y0) * 0.66]) f.box(BAR, 0, len, y - 0.03, y + 0.03, 0, 0.07);
    // the curtain behind is drawn at the sides
    for (const s of [0, 1]) f.flat('#c3c5bf', s ? len - 0.42 : 0.05, s ? len - 0.05 : 0.42, y0 + 0.05, y1 - 0.05, 0.008, 0.8);
    f.box(METAL, -0.16, 0.16, y0, y1, -0.05, 0.05);
  }));
}
/** handrail and posts with panes of pale glass */
function glassRail(p: Part, line: Pt2[], y: number, h: number) {
  const spots = walk(line, 1.45);
  for (const { at, n } of spots) p.limb(METAL, [at[0] - n[0] * 0.02, y - 0.3, at[1] - n[1] * 0.02], [at[0], y + h, at[1]], 0.022, 0.022, 7);
  const l = spots.map((s) => s.at);
  p.curve(() => l.slice(1).forEach((b, i) => p.limb(METAL, [l[i][0], y + h, l[i][1]], [b[0], y + h, b[1]], 0.032, 0.032, 8)));
  l.slice(1).forEach((b, i) => p.on(l[i], b, (f, len) => {
    for (const z of [0.012, -0.012]) {
      const g = new Part();
      g.flat('sky#b4c3c4', -len / 2 + 0.05, len / 2 - 0.05, y + 0.06, y + h - 0.1, 0.012);
      f.add(g, len / 2, 0, 0, z > 0 ? 0 : Math.PI);
    }
  }));
}
/** iron railing after the old one on the quay: hooks of flat bar between three rails */
export function railing(p: Part, line: Pt2[], y: number) {
  const spots = walk(line, 2.05);
  spots.forEach(({ at }) => p.box(IRON, at[0] - 0.03, at[0] + 0.03, y, y + 1.06, at[1] - 0.03, at[1] + 0.03, true));
  spots.slice(1).forEach((b, i) => p.on(spots[i].at, b.at, (f, len) => {
    f.box(IRON, 0, len, y + 1.0, y + 1.05, -0.03, 0.03, true);
    f.box(IRON, 0, len, y + 0.8, y + 0.825, -0.014, 0.014, true);
    f.box(IRON, 0, len, y + 0.1, y + 0.13, -0.014, 0.014, true);
    f.detail(0.03, () => {
      const n = Math.round(len / 0.125);
      const at = (k: number) => (k * len) / n;
      for (let k = 1; k < n; k++) {
        const high = k % 4 < 2;
        f.box(IRON, at(k) - 0.009, at(k) + 0.009, y + 0.12, y + (high ? 0.72 : 0.58), -0.009, 0.009, true);
        if (k % 2 === 0 && k + 1 < n) f.box(IRON, at(k), at(k + 1), y + (high ? 0.705 : 0.565), y + (high ? 0.725 : 0.585), -0.009, 0.009, true);
      }
    });
  }));
}

/** light metal chair and round table of the roof terrace */
function seats(p: Part, x: number, z: number, y: number, turn: number) {
  p.detail(0.05, () => {
    p.lathe('#e9e9e4', [[0, y + 0.72], [0.36, y + 0.72], [0.36, y + 0.745], [0, y + 0.75]], x, z, 14);
    p.limb(BAR, [x, y, z], [x, y + 0.72, z], 0.03, 0.03, 7);
    p.lathe(BAR, [[0.22, y], [0.22, y + 0.03], [0.03, y + 0.05]], x, z, 12);
    for (let k = 0; k < 3; k++) {
      const c = new Part();
      const m = '#e6e6e1';
      c.box(m, -0.21, 0.21, y + 0.43, y + 0.455, 0.34, 0.76, true);
      c.box(m, -0.21, 0.21, y + 0.6, y + 0.84, 0.76, 0.785, true);
      for (const s of [-1, 1]) {
        c.limb(BAR, [s * 0.2, y, 0.36], [s * 0.2, y + 0.44, 0.36], 0.013, 0.013, 5);
        c.limb(BAR, [s * 0.2, y, 0.8], [s * 0.2, y + 0.84, 0.77], 0.013, 0.013, 5);
      }
      p.add(c, x, 0, z, turn + (k * 2 * Math.PI) / 3);
    }
  });
}

function cafe(p: Part) {
  const line = round(CAFE);
  edge(p, line, 5.55, 6.95, 7.78);
  const glass = offset(line, -0.5, false);
  glazing(p, glass, 2.98, 5.56, 1.75);
  // roof terrace, cut out round the block of rooms
  const wall = [...BLOCK.slice(0, 3), ...ORIEL.slice(0, 1), ...ORIEL.slice(3), ...BLOCK.slice(5)];
  p.volume([...offset(line, -0.5, false), ...[...wall].reverse(), [1050, -611]], 7, 7.32, '#a59d8f', null);
  under(p, [...offset(line, -0.05, false), [1016, -611], [1046, -608]], 6.96, DARK);
  glassRail(p, offset(line, -0.14, false), 7.78, 0.62);
  const spots: Pt2[] = [[1018.6, -616.6], [1020.4, -617.9], [1022.8, -618], [1025.1, -618.9], [1027.4, -619], [1030.2, -619.7], [1033.2, -620.1], [1036.6, -619.9], [1040, -619.4], [1042.9, -618.2], [1045.6, -616.6], [1020.2, -615.2]];
  spots.forEach(([x, z], i) => seats(p, x, z, 7.32, i * 1.7));
  // two closed parasols
  for (const [x, z] of [[1021.7, -616.6], [1031.6, -619.2]]) p.curve(() => p.lathe('#e8e4d8', [[0.03, 7.32], [0.03, 8.2], [0.12, 8.25], [0.14, 8.6], [0.09, 9.6], [0.03, 9.9], [0, 9.95]], x, z, 10));
  // wordmark on the plated edge
  p.on([1016.5, -616.9], [1018.5, -619.2], (f, len) => { f.text('metal#d3d7d7', 'KLYO', len / 2, 7.18, 0.32, 0.18, 0.04, 9); });

  // balcony on the old wall, with its iron railing
  const out = round(BALCONY, 2);
  p.volume([...out, [1015, -611.5], [1046, -608.5]], 2.6, 2.95, '#8f8a80', null);
  p.curve(() => p.run(out, [[-0.5, 2.42], [-0.06, 2.6], [0.06, 2.68], [0.06, 2.8], [0, 2.86], [0, 2.95], [-0.12, 2.96]], SLAB));
  under(p, [...offset(out, -0.45, false), [1015, -611.5], [1046, -608.5]], 2.43, SLAB);
  railing(p, offset(out, -0.12, false), 2.95);
  // rooms below: smooth sandstone with dark windows between piers
  const foot = offset(CAFE, -0.25, false).filter((_, i) => i !== 1);
  foot.slice(1).forEach((b, i) => p.on(foot[i], b, (f, len) => {
    const n = len > 3 ? Math.round(len / 2.6) : len > 1.7 ? 1 : 0;
    const wins = Array.from({ length: n }, (_, k) => ({ x: ((k + 0.5) * len) / n, w: 1.2, lo: 0.35, hi: 2.05 }));
    f.wall(QUAY, 0, len, -0.9, 2.45, wins, 0, 0.3);
    for (const o of wins) f.pane(o, -0.28, '#2b2f2f', 2, 1, 0.07, '#39464b');
  }));
  p.run(foot, [[0.12, -6.4], [0.12, -1.02]], QUAY);
  p.run(foot, [[0.12, -1.02], [0.2, -0.96], [0.2, -0.84], [0, -0.74]], '#b39d79');
}

/** letters set one by one round the nose of the cinema */
function name(p: Part, c: Pt2, r: number, a: number, y: number, h: number) {
  [...'URANIA'].forEach((ch, i) => {
    const f = new Part();
    f.text('metal#d9dcdc', ch, 0, y, h, 0.02, 0.05, 6.4);
    bend(p, f, c[0], c[1], r, a + ((i - 2.5) * 1.42) / r, 0.5);
  });
}

function cinema(p: Part) {
  const line = [...round(HALL.slice(0, 5), 1), ...round(HALL.slice(5, 18), 2), ...HALL.slice(18)];
  const near = (x: number, z: number) => line.reduce((b, q, i) => (Math.hypot(q[0] - x, q[1] - z) < Math.hypot(line[b][0] - x, line[b][1] - z) ? i : b), 0);
  const [i0, i1] = [near(986.1, -609), near(987, -598.05)];
  edge(p, line.slice(0, i0 + 1), 5.55, 6.6, 7.66);
  edge(p, line.slice(i1), 5.55, 6.6, 7.66);
  // no louvres over the entrance: plain plates and a pale ceiling
  const nose = line.slice(i0, i1 + 1);
  p.curve(() => p.run(nose, [[-0.4, 5.64], [0, 5.64], [0, 7.66], [-0.5, 7.66], [-0.5, 7.3]], METAL));
  for (const { at, n } of walk(nose, 1.75)) { const q = new Part(); q.flat('#777d7d', -0.012, 0.012, 5.68, 7.6, 0.004); p.add(q, at[0], 0, at[1], Math.atan2(n[0], n[1])); }
  const full: Pt2[] = [...line, [1012, -604]];
  under(p, offset(full, area(full) > 0 ? -0.1 : -0.1, true), 5.65, '#cdd3d7');
  p.volume(offset(line, -0.45, false).concat([[1012, -604]]), 7, 7.46, '#b2a794', null);
  name(p, [987.1, -603.9], 5.76, (268 * Math.PI) / 180, 6.32, 0.62);

  // walls: rendered round the entrance, glass along the sides
  const [C, y] = [CINEMA, 5.66];
  const wall = (l: Pt2[]) => p.curve(() => p.run(l, [[0, 0.1], [0, y]], RENDER));
  const west = round(C.slice(4, 8), 2);
  const south = round(C.slice(8, 13), 2);
  wall([...west]);
  wall([...south]);
  for (const l of [[C[3], C[4]], [C[12], C[13]]]) {
    glazing(p, l, 1.05, y - 0.06, 1.85, true);
    p.on(l[0], l[1], (f, len) => { f.box(RENDER, 0, len, 0.1, 1.0, -0.1, 0.06); f.box(PLATE, 0, len, 1.0, 1.06, -0.1, 0.12); });
  }
  wall([C[13], C[14]]);
  // second entrance beside the old building
  p.on(C[1], C[3], (f, len) => {
    f.flat(RENDER, 0, 0.5, 0.1, y, 0);
    f.flat(RENDER, len - 0.8, len, 0.1, y, 0);
    const [a, b] = [0.5, len - 0.8];
    leaves(f, a, b, 2);
  });
  wall([C[0], C[1]]);
  // glazed porch under the round nose
  const [x0, x1, z0, z1] = [984.3, 986.95, -605.9, -601.3];
  p.on([x0, z0], [x0, z1], (f, len) => {
    f.box(BAR, 0, 0.42, 0.2, 5.62, -0.03, 0.03);
    f.flat('sky#5f7076', 0.05, 0.38, 0.25, 5.57, 0.034);
    f.box(BAR, len - 0.42, len, 0.2, 5.62, -0.03, 0.03);
    f.flat('sky#5f7076', len - 0.38, len - 0.05, 0.25, 5.57, 0.034);
    for (const h of [1.75, 3.35]) for (const a of [0, len - 0.42]) f.box(BAR, a, a + 0.42, h - 0.03, h + 0.03, 0, 0.06);
    leaves(f, 0.42, len - 0.42, 4);
    f.text('#8d3a3c', 'KINO', len / 2, 4.2, 0.5, 0.05, 0.02, 8);
    f.text('#5a6163', 'VOLKSBILDUNGSHAUS', len / 2, 3.72, 0.15, 0.05, 0, 8.4);
  });
  for (const [a, b] of [[[x1, z0], [x0, z0]], [[x0, z1], [x1, z1]]] as [Pt2, Pt2][]) p.on(a, b, (f, len) => {
    f.pane({ x: len / 2, w: len, lo: 0.2, hi: 3.35 }, 0, BAR, 1, 1, 0.06, '#4d5c62');
    f.pane({ x: len / 2, w: len, lo: 3.35, hi: 5.62 }, 0, BAR, 1, 1, 0.06, '#4d5c62');
  });
  // slabs before the door, lights in the ceiling
  p.box('#b0aea6', 978.4, 984.3, 0.1, 0.225, z0 + 0.3, z1 - 0.3, true);
  for (const z of [-604.4, -602.8]) p.lathe('lamp#fff6e2', [[0, 5.6], [0.16, 5.6], [0.18, 5.64]].reverse() as Pt2[], 983, z, 14);

  skylights(p);
}
/** glazed doors with long handles between a and b, a fixed light over them */
function leaves(f: Part, a: number, b: number, n: number) {
  const w = (b - a) / n;
  f.pane({ x: (a + b) / 2, w: b - a, lo: 3.38, hi: 5.6 }, 0, BAR, 1, 1, 0.06, '#4d5c62');
  for (let i = 0; i < n; i++) {
    const x = a + (i + 0.5) * w;
    f.pane({ x, w: w - 0.03, lo: 0.22, hi: 3.3 }, 0, METAL, 1, 1, 0.1, '#46555b');
    const s = i % 2 ? -1 : 1;
    f.limb('metal#d5d8d8', [x + s * (w / 2 - 0.2), 0.45, 0.13], [x + s * (w / 2 - 0.2), 3.05, 0.13], 0.02, 0.02, 8);
    for (const y of [0.7, 2.8]) f.limb('metal#d5d8d8', [x + s * (w / 2 - 0.2), y, 0.04], [x + s * (w / 2 - 0.2), y, 0.13], 0.014, 0.014, 6);
  }
  f.box(METAL, a, b, 3.29, 3.4, -0.02, 0.09);
}

/** twelve-sided glass cone and three round lights in the gravel */
function skylights(p: Part) {
  const [x, z, r, n] = [995.9, -604.7, 2.85, 12];
  const at = (i: number, q: number, y: number): V3 => { const a = ((i + 0.05) / n) * 2 * Math.PI; return [x + Math.sin(a) * q, y, z + Math.cos(a) * q]; };
  for (let i = 0; i < n; i++) {
    p.quad(PLATE, at(i, r + 0.06, 7.4), at(i + 1, r + 0.06, 7.4), at(i + 1, r + 0.06, 8.1), at(i, r + 0.06, 8.1));
    p.tri('sky#8fa3a6', at(i, r, 8.1), at(i + 1, r, 8.1), at(i, 0, 8.86));
    p.limb('metal#c3c8c8', at(i, r, 8.12), at(i, 0.05, 8.88), 0.04, 0.03, 6);
    p.limb('metal#c3c8c8', at(i, r, 8.12), at(i + 1, r, 8.12), 0.05, 0.05, 6);
  }
  for (const [u, v] of [[1004.7, -604.95], [1004.8, -602.4], [1006.9, -598.1], [1005.2, -607.6]]) {
    p.lathe(PLATE, [[0.95, 7.4], [0.95, 7.72], [0.88, 7.76]], u, v, 28);
    p.curve(() => p.lathe('sky#7d9390', [[0.9, 7.72], [0.75, 7.86], [0.45, 7.95], [0, 7.98]], u, v, 28));
  }
}

export function modern(p: Part) {
  cafe(p);
  cinema(p);
}
