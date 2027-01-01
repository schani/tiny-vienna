import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { husks } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import { croucher, group, lying } from './carving';
import { bead, bow, bracket, curl, drape, head, laurel, plate, rail, spin, spray, surf } from './lean';
import { boss, colonnette, column, hash, pilaster, roughColumn, roughPier, roundel, rustic, tablet, wedges, IRON, type Style } from './parts';

/** Fronts of the wings, corner blocks and long sides: every storey is drawn from the axes of its columns and windows. */

/** heights: laser scan of the city, elevation of 1873 and the frontal photograph of the entrance side agree within a few decimetres */
export const Y = { plinth: 1.25, string: 4.55, sill: 5, spring: 9.4, crown: 10.8, ground: 11.55, terrace: 13.55, rail: 13.72, upper: 14.6, column: 16.35, bow: 18.4, top: 19.78, band: 20.55, high: 21.75, lintel: 23.35, beam: 24.2, roof: 26.5, attic: 28.3 };
export const ARCH = 2.76;
/** undersides of the beams: cooler than the walls, since the light from the ground is warm */
export const SOFFIT = '#c3c9d2';

export interface Member {
  x: number;
  /** column, flat pilaster, or free column in front of a pilaster */
  kind: 'column' | 'flat' | 'free';
  /** the beams run at this distance from the wall here */
  e: number;
  /** pedestal for a statue above */
  statue?: boolean;
}
export interface Spec {
  len: number;
  /** A single L-shaped stone from shell() occupies the ends that turn outwards. */
  returns?: [boolean, boolean];
  members: Member[];
  wins: number[];
  /** where a niche with a figure takes the place of a window */
  niches?: number[];
  /** corner blocks and middles are carved with figures, wings with wreaths */
  rich?: boolean;
  /** strips of rough blocks at the corners, from and to */
  rough?: Pt2[];
  /** windows with a free balustrade line in the attic: [from, to, distance] */
  rails: Array<[number, number, number]>;
  names?: string[];
  /** names over the niches, lines parted by a slash */
  tags?: string[];
  /** the back of the building: swags instead of a hood over the niche, figures over the ground floor arches */
  back?: boolean;
  /** where the ground floor has free rough columns */
  porch?: boolean;
}

const arch = (x: number, w: number, lo: number, hi: number): Win => ({ x, w, lo, hi, arch: true });
const at = (list: Member[], x: number, d: number) => list.find((m) => Math.abs(m.x - x) < d);

/** large window with three lights, two bars rising into the arch */
export function light(p: Part, s: Style, o: Win, z: number, rows: number, bar = 0.09) {
  const [top, r, f] = [o.arch ? o.hi - o.w / 2 : o.hi, o.w / 2, z + 0.05];
  // glass and rooms from the kit, whose middle bar in the arch these windows do not have
  const q = new Part();
  q.pane(o, z, s.wood, 1, 1, bar, s.pane);
  q.tint.forEach((m, i) => {
    if (m === s.wood) return;
    const v = [0, 3, 6].map((k): V3 => [q.pos[i * 9 + k], q.pos[i * 9 + k + 1], q.pos[i * 9 + k + 2]]);
    p.tri(m, v[0], v[1], v[2], q.light[i]);
    p.like(q, i);
  });
  p.detail(bar, () => {
    for (const k of [-1, 1]) {
      p.flat(s.wood, o.x + k * (r - bar / 2) - bar / 2, o.x + k * (r - bar / 2) + bar / 2, o.lo, top, f);
      const x = o.x + (k * o.w) / 6;
      const y = o.arch ? top + Math.sqrt(r * r - (o.w / 6) ** 2) - 0.03 : o.hi;
      p.flat(s.wood, x - bar / 2, x + bar / 2, o.lo, y, f + 0.02);
      p.quad(s.wood, [x + bar / 2, o.lo, f + 0.02], [x + bar / 2, o.lo, z], [x + bar / 2, y, z], [x + bar / 2, y, f + 0.02], 0.85);
      p.quad(s.wood, [x - bar / 2, o.lo, z], [x - bar / 2, o.lo, f + 0.02], [x - bar / 2, y, f + 0.02], [x - bar / 2, y, z], 0.85);
    }
    if (o.arch) bow(p, s.wood, o.x, top, [[r - bar, 0], [r - bar, 0.05], [r, 0.05]], z, 14);
    for (let i = 0; i <= rows; i++) {
      const y = o.lo + ((top - o.lo) * i) / rows;
      const [a, b] = [Math.max(o.lo, y - bar / 2), y + (i === rows && !o.arch ? 0 : bar / 2)];
      p.flat(s.wood, o.x - r, o.x + r, a, b, f);
      p.quad(s.wood, [o.x - r, b, f], [o.x + r, b, f], [o.x + r, b, z], [o.x - r, b, z]);
    }
  });
}

/** scroll on the keystone of an arch */
export const key = (p: Part, s: Style, x: number, y0: number, y1: number, z: number, d: number, w: number) => bracket(p, s.stone, x, y0, y1, z, d, w);

export const TOE: Pt2[] = [[0.3, -0.6], [0.26, 0.75], [0.2, 0.85], [0.2, Y.plinth - 0.08], [0.08, Y.plinth]];
export const BOND = 0.46;

/** One continuous skin around the return. The sweep keeps the radius independent
 * of the projection, including along the sloping beds. Only the curved strips
 * share normals. Ends meet the adjacent stones or disappear into the wall. */
export function dressed(p: Part, m: string, path: Pt2[], profile: Pt2[], radius: number, light = 1) {
  const row = (out: number, y: number) => {
    const [a, b, c, d] = path;
    const r = radius;
    const points: Pt2[] = d ? [[a[0] - out, a[1]], [b[0] - out, b[1] + out - r]] : [[a[0], a[1] + out]];
    const bend = (x: number, z: number, start: number) => {
      for (let i = 1; i <= 3; i++) {
        const angle = start + i * Math.PI / 6;
        points.push([x - r * Math.cos(angle), z + r * Math.sin(angle)]);
      }
    };
    if (d) bend(b[0] - out + r, b[1] + out - r, 0);
    const end = d ? c : b;
    points.push([end[0] + out - r, end[1] + out]);
    bend(end[0] + out - r, end[1] + out - r, Math.PI / 2);
    points.push([end[0] + out, (d ?? c)[1]]);
    return points.map(([x, z]): V3 => [x, y, z]);
  };
  const rows = profile.map(([d, y]) => row(d, y));
  for (let j = 1; j < rows.length; j++) {
    const a = rows[j - 1], b = rows[j];
    p.curve(() => {
      for (let i = 1; i < a.length; i++) p.quad(m, a[i - 1], a[i], b[i], b[i - 1], light);
    });
  }
}

export function courses(p: Part, s: Style, path: Pt2[], rows: number, depth: number, seed: number) {
  const h = (Y.string - Y.plinth) / rows;
  for (let i = 0; i < rows; i++) {
    const y = Y.plinth + i * h, v = hash(i, seed), d = depth - 0.009 * v;
    const light = 0.95 + 0.1 * v;
    dressed(p, s.rough, path, [[0, y + 0.015], [d, y + 0.07], [d, y + h - 0.07], [0, y + h - 0.015]], 0.026 + 0.014 * v, light);
    // The two ends of an L are visible within the vertical mortar joint.
    if (path.length === 3) {
      const [[x], , [, z]] = path;
      p.quad(s.rough, [x, y + 0.015, 0], [x, y + 0.07, d], [x, y + h - 0.07, d], [x, y + h - 0.015, 0], light);
      p.quad(s.rough, [d, y + 0.07, z], [0, y + 0.015, z], [0, y + h - 0.015, z], [d, y + h - 0.07, z], light);
    }
  }
}

export function ground(p: Part, s: Style, o: Spec) {
  const low = o.wins.map((x): Win => ({ x, w: 2.3, lo: 1.65, hi: 3.45 }));
  const big = o.wins.map((x) => arch(x, ARCH, Y.sill, Y.crown));
  p.wall(s.rough, 0, o.len, -0.6, Y.string + 0.1, low, 0, 0.55);
  p.wall(s.rough, 0, o.len, Y.string + 0.1, Y.ground, big, 0, 0.6);
  // battered foot, blocks above it
  const [left, right] = o.returns ?? [false, false];
  const start = left ? BOND : 0, end = o.len - (right ? BOND : 0);
  p.run([[start, 0], [end, 0]], TOE, s.stone, false, [!left, !right]);
  rustic(p, s, start + (left ? 0 : 0.02), end - (right ? 0 : 0.02), Y.plinth, Y.string, 0, 0.09, 0.66, 1.9, low.map((w) => ({ ...w, w: w.w + 0.1 })));
  const ring = big.map((w) => arch(w.x, 4.1, Y.spring, Y.spring + 2.05));
  rustic(p, s, 0.02, o.len - 0.02, Y.sill, Y.spring - 0.42, 0, 0.08, 0.6, 1.9, big.map((w) => ({ ...w, w: w.w + 0.08, arch: false })));
  rustic(p, s, 0.02, o.len - 0.02, Y.spring, Y.ground, 0, 0.08, 0.6, 1.9, ring);
  // string course over the basement and impost band, both broken by the windows
  p.run([[0, 0], [o.len, 0]], [[0.09, Y.string], [0.22, Y.string + 0.06], [0.22, Y.string + 0.26], [0.16, Y.string + 0.32], [0.05, Y.sill]], s.stone);
  let x = 0;
  for (const w of [...big, { x: o.len + ARCH / 2, w: ARCH }]) {
    if (w.x - ARCH / 2 - x > 0.1) p.run([[x, 0], [w.x - ARCH / 2, 0]], [[0.05, Y.spring - 0.42], [0.1, Y.spring - 0.4], [0.1, Y.spring - 0.2], [0.14, Y.spring - 0.17], [0.2, Y.spring - 0.05], [0.2, Y.spring], [0.04, Y.spring + 0.01]], s.stone);
    x = w.x + ARCH / 2;
  }
  for (const w of low) {
    p.pane(w, -0.45, s.wood, 4, 2, 0.07, s.pane);
    p.railing(IRON, w.x - w.w / 2, w.x + w.w / 2, w.lo, w.hi - w.lo, -0.2, 0.16, 0.025);
    // flat arch of five stones
    for (let i = -2; i <= 2; i++) {
      const f = (t: number, y: number) => w.x + (t * w.w) / 5 + (t * 0.09 * (y - w.hi)) / 0.5;
      p.prism(s.rough, [[f(i - 0.48, w.hi), w.hi], [f(i + 0.48, w.hi), w.hi], [f(i + 0.48, w.hi + 0.8), w.hi + 0.8], [f(i - 0.48, w.hi + 0.8), w.hi + 0.8]], 0.05, i ? 0.13 : 0.24);
    }
  }
  for (const w of big) {
    light(p, s, w, -0.5, 3, 0.1);
    wedges(p, s, w.x, Y.spring, ARCH / 2 + 0.03, 2.03, 0.02, 0.1, 11);
    if (o.back && !o.porch) {
      // winged half figures reach over the arch to a head on its keystone
      head(p, s.carved, w.x, Y.crown + 0.32, 0.08, 0.8);
      for (const k of [-1, 1] as const) lying(p, s.carved, w.x + k * 1.36, Y.crown + 0.16, 0.08, 0.78, k === 1 ? 1 : -1, 0.045);
    } else key(p, s, w.x, Y.crown - 0.12, Y.ground - 0.05, 0.05, 0.34, 0.42);
    p.box(s.stone, w.x - ARCH / 2 - 0.12, w.x + ARCH / 2 + 0.12, Y.sill - 0.02, Y.sill + 0.1, -0.5, 0.2);
    rail(p, s.stone, w.x - ARCH / 2 + 0.02, w.x + ARCH / 2 - 0.02, Y.sill + 0.1, 0.86, -0.06, 0.34, 0.2);
  }
  for (const m of o.members) {
    const w = 1.24;
    if (m.kind === 'free') {
      p.box(s.rough, m.x - 0.78, m.x + 0.78, -0.6, 3.4, 0, m.e + 0.02, false, 0.96);
      for (let i = 0; i < 4; i++) boss(p, s.rough, m.x - 0.76, m.x + 0.76, Y.plinth + i * 0.54, Y.plinth + (i + 1) * 0.54 - 0.03, m.e, 0.08);
      p.run([[m.x - 0.78, 0], [m.x - 0.78, m.e + 0.02], [m.x + 0.78, m.e + 0.02], [m.x + 0.78, 0]], [[0, 3.38], [0.1, 3.44], [0.1, 3.66], [0.02, 3.76], [-0.5, 3.78]], s.stone);
      roughColumn(p, s, m.x, m.e - 0.62, 3.78, Y.ground, 0.54);
      roughPier(p, s, m.x, 1.05, 3.78, Y.ground, 0, 0.3);
      continue;
    }
    const d = m.e - 0.06;
    // pedestal in the basement, shaft above
    p.box(s.rough, m.x - w / 2 - 0.1, m.x + w / 2 + 0.1, -0.6, Y.string, 0, d + 0.02, false, 0.96);
    const l = m.x - w / 2 - 0.1, r = m.x + w / 2 + 0.1;
    courses(p, s, [[l, 0.025], [l, d + 0.02], [r, d + 0.02], [r, 0.025]], 6, 0.07, m.x);
    const lap: Pt2[] = [[m.x - w / 2 - 0.1, 0], [m.x - w / 2 - 0.1, d + 0.04], [m.x + w / 2 + 0.1, d + 0.04], [m.x + w / 2 + 0.1, 0]];
    dressed(p, s.stone, lap, [[0.1, -0.6], [0.1, Y.plinth - 0.08], [0, Y.plinth]], 0.042);
    p.run(lap, [[0, Y.string], [0.12, Y.string + 0.06], [0.12, Y.string + 0.26], [0.02, Y.string + 0.34], [-0.1, Y.sill]], s.stone);
    roughPier(p, s, m.x, w, Y.sill, Y.ground, 0, d);
  }
}

/** consoles with three flutes in the frieze over the ground floor, wider ones over the piers */
export function consoles(p: Part, s: Style, xs: Array<[number, number, number]>) {
  for (const [x, w, e] of xs) {
    const [y0, y1] = [11.98, 12.86];
    const side: Pt2[] = [[0.08, y0], [0.13, y0 + 0.3], [0.24, y0 + 0.66], [0.42, y1]];
    const n = w > 0.8 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const [a, b] = [x - w / 2 + (k * w) / n + 0.02, x - w / 2 + ((k + 1) * w) / n - 0.02];
      p.curve(() => { for (let i = 0; i + 1 < side.length; i++) p.quad(s.stone, [a, side[i][1], e + side[i][0]], [b, side[i][1], e + side[i][0]], [b, side[i + 1][1], e + side[i + 1][0]], [a, side[i + 1][1], e + side[i + 1][0]]); });
    }
    for (const k of [-1, 1]) for (let i = 0; i + 1 < side.length; i++) {
      const f = side.slice(i, i + 2);
      const X = x + (k * w) / 2 - k * 0.02;
      if (k > 0) p.quad(s.stone, [X, f[0][1], e + f[0][0]], [X, f[0][1], e], [X, f[1][1], e], [X, f[1][1], e + f[1][0]], 0.92);
      else p.quad(s.stone, [X, f[0][1], e], [X, f[0][1], e + f[0][0]], [X, f[1][1], e + f[1][0]], [X, f[1][1], e], 0.92);
    }
    p.detail(0.12, () => p.box(s.stone, x - w / 2 + 0.02, x + w / 2 - 0.02, y0, y1, e, e + 0.055, false, 0.84));
    for (let k = 0; k < n; k++) p.box(s.stone, x - w / 2 + ((k + 0.3) * w) / n, x - w / 2 + ((k + 0.7) * w) / n, y0 - 0.1, y0 - 0.03, e, e + 0.1);
  }
}

/** great window of the main floor with colonnettes, archivolt, name tablet and the small window above */
export function upperBay(p: Part, s: Style, x: number, i: number, rich: boolean, name = '', scrolls = true) {
  const o = arch(x, ARCH, Y.upper, Y.top);
  const [r, c] = [ARCH / 2, s.carved];
  light(p, s, o, -0.52, 3, 0.1);
  // breast wall behind the balustrade
  p.box(s.stone, x - r, x + r, Y.terrace, Y.upper, -0.5, -0.28);
  p.box(s.stone, x - r, x + r, Y.upper - 0.1, Y.upper, -0.5, -0.02);
  rail(p, s.stone, x - r + 0.02, x + r - 0.02, Y.terrace + 0.04, 0.96, 0.06, 0.33, 0.24);
  for (const k of [-1, 1]) {
    const X = x + k * (r + 0.32);
    p.box(s.stone, X - 0.3, X + 0.3, Y.terrace, Y.upper, 0, 0.52);
    p.box(s.stone, X - 0.33, X + 0.33, Y.upper - 0.14, Y.upper, 0, 0.56);
    p.box(s.stone, X - 0.24, X + 0.24, Y.upper, Y.bow - 0.7, 0, 0.09);
    colonnette(p, s, rich ? s.marble : '#d8cbb4', X, 0.3, Y.upper, Y.bow - 0.68, 0.17);
    // beam over the colonnettes, turned back to the wall
    p.run([[X - 0.27, 0], [X - 0.27, 0.5], [X + 0.27, 0.5], [X + 0.27, 0]], [[0, Y.bow - 0.68], [0, Y.bow - 0.5], [0.03, Y.bow - 0.48], [0.03, Y.bow - 0.26], [0.08, Y.bow - 0.2], [0.15, Y.bow - 0.1], [0.15, Y.bow], [-0.2, Y.bow + 0.02]], s.stone);
  }
  bow(p, s.stone, x, Y.bow, [[r, 0], [r, 0.13], [r + 0.15, 0.13], [r + 0.16, 0.2], [r + 0.35, 0.22], [r + 0.42, 0.28], [r + 0.42, 0]], 0, 14);
  key(p, s, x, Y.top - 0.14, Y.band - 0.13, 0.1, 0.34, 0.44);
  tablet(p, s, x, Y.band + 0.16, 0.3, 2.5, 0.34, name);
  p.box(s.stone, x - 1.4, x + 1.4, Y.band - 0.09, Y.band + 0.41, 0, 0.3);
  for (const k of [-1, 1] as const) {
    curl(p, s.stone, x + k * 1.52, Y.band + 0.16, 0, 0.2, k, 0.24);
    if (rich) {
      group(p, c, x + k * 1.98, 19.46, 0.01, 2.06, k === 1 ? -1 : 1, i * 2 + (k > 0 ? 1 : 0));
    } else {
      roundel(p, s, x + k * 2.07, 19.62, 0.02, 0.5, (i + (k > 0 ? 1 : 0)) % 2 === 0);
      // ribbon curls beside the wreath
      drape(p, c, x + k * 1.95 - 0.5, x + k * 1.95 + 0.42, 20.4, 0.02, 0.2, 0.08);
      curl(p, c, x + k * 2.45, 18.98, 0, 0.16, k, 0.08);
    }
  }
  // small window: eared frame, sill on brackets, side scrolls, straight hood with a head
  const m: Win = { x, w: 2.1, lo: Y.high, hi: Y.lintel };
  p.pane(m, -0.42, s.wood, 3, 1, 0.09, s.pane);
  p.surround(s.stone, m, 0, 0.26, 0.14, 0);
  for (const k of [-1, 1]) {
    p.box(s.stone, x + k * 1.42 - 0.12, x + k * 1.42 + 0.12, Y.lintel - 0.12, Y.lintel + 0.26, 0, 0.14);
    p.prism(s.stone, [[x + k * 1.2 - 0.08, Y.high - 0.5], [x + k * 1.2 + 0.08, Y.high - 0.5], [x + k * 1.2 + 0.12, Y.high - 0.2], [x + k * 1.2 - 0.12, Y.high - 0.2]], 0, 0.15);
    if (rich && scrolls) {
      const o: Pt2[] = [[0, 0.02], [0.26, 0.06], [0.34, 0.3], [0.2, 0.62], [0.14, 0.95], [0.24, 1.2], [0.18, 1.36], [0, 1.36]];
      p.prism(s.stone, (k > 0 ? o : [...o].reverse()).map(([u, v]): Pt2 => [x + k * (1.36 + u), Y.high - 0.02 + v * 1.12]), 0, 0.12);
      curl(p, c, x + k * 1.58, Y.high + 0.18, 0.1, 0.17, k === 1 ? 1 : -1, 0.07);
    } else {
      // short baluster shaft on both sides
      spin(p, s.stone, [[0.12, Y.high - 0.02], [0.08, Y.high + 0.18], [0.14, Y.high + 0.6], [0.08, Y.high + 1.2], [0.13, Y.high + 1.48]], x + k * 1.6, 0.04, 4, 1.7);
    }
  }
  p.run([[x - 1.5, 0], [x + 1.5, 0]], [[0, Y.high - 0.22], [0.2, Y.high - 0.18], [0.24, Y.high - 0.06], [0.1, Y.high]], s.stone);
  p.run([[x - 1.62, 0], [x + 1.62, 0]], [[0.02, Y.lintel + 0.27], [0.06, Y.lintel + 0.3], [0.24, Y.lintel + 0.4], [0.28, Y.lintel + 0.52], [0, Y.lintel + 0.56]], s.stone);
  if (rich || i % 2) head(p, c, x, Y.lintel + 0.46, 0.22, 0.42); else spray(p, c, x, Y.lintel + 0.46, 0.8, 0.42, 0.24);
  drape(p, c, x - 1.05, x + 1.05, Y.high - 0.26, 0.05, 0.26, 0.09);
  if (rich) for (const k of [-1, 1]) {
    husks(p, c, x + k * 2.18, Y.lintel + 0.2, 0.03, 2.1, 0.3);
    bead(p, c, x + k * 2.18, Y.lintel + 0.3, 0.02, 0.15, 0.13, 0.12);
  }
}

/** niche for a standing figure between two columns, its name and a wreath with a child above it */
export function niche(p: Part, s: Style, x: number, z: number, y0 = Y.column - 0.05, console_ = false) {
  const [w, spring] = [1.36, y0 + 2.35];
  const r = w / 2;
  // hollow in the wall
  p.curve(() => {
    const n = 10;
    const q = (i: number, y: number): [number, number, number] => [x - Math.cos((i / n) * Math.PI) * r, y, z - Math.sin((i / n) * Math.PI) * r * 0.85];
    for (let i = 0; i < n; i++) p.quad(s.stone, q(i, y0), q(i + 1, y0), q(i + 1, spring), q(i, spring), 0.72);
  });
  // the vault is a shell whose flutes fan out from its hinge low at the back
  const N = 22;
  const f = (i: number, j: number): V3 => {
    const [a, b] = [(i / N) * Math.PI, (j / 4) * (Math.PI / 2)];
    const e = r * (1 - (i % 2 ? 0.1 : 0) * Math.sin(2 * b));
    return [x - Math.cos(a) * e * Math.sin(b), spring + Math.sin(a) * e * Math.sin(b), z - r * 0.85 * Math.cos(b)];
  };
  for (let j = 0; j < 4; j++) for (let i = 0; i < N; i++) p.quad(s.stone, f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1), i % 2 ? 0.6 : 0.74);
  p.quad(s.stone, [x - r, y0, z], [x + r, y0, z], [x + r, y0, z - r], [x - r, y0, z - r]);
  for (const k of [-1, 1]) p.box(s.stone, x + k * (r + 0.08) - 0.08, x + k * (r + 0.08) + 0.08, y0, spring, z, z + 0.07);
  for (const k of [-1, 1]) p.box(s.stone, x + k * (r + 0.09) - 0.13, x + k * (r + 0.09) + 0.13, spring - 0.16, spring, z, z + 0.13);
  p.arc(s.stone, x, spring, r, r + 0.17, z, z + 0.08);
  mask(p, s.carved, x, spring + r + 0.18, z + 0.04, 0.42);
  if (console_) {
    p.lathe(s.carved, [[0.02, y0 - 1.15], [0.12, y0 - 1.05], [0.16, y0 - 0.92], [0.42, y0 - 0.62], [0.66, y0 - 0.38], [0.7, y0 - 0.3]], x, z, 16, -Math.PI / 2, Math.PI / 2);
    p.lathe(s.stone, [[0.72, y0 - 0.3], [0.86, y0 - 0.22], [0.86, y0 - 0.06], [0.8, y0], [0, y0]], x, z, 18, -Math.PI / 2, Math.PI / 2);
  }
}
/** opening the niche needs in the wall */
export const hollow = (x: number, y0 = Y.column - 0.05): Win => ({ x, w: 1.36, lo: y0, hi: y0 + 2.35 + 0.68, arch: true });

export function upper(p: Part, s: Style, o: Spec) {
  const wins = o.wins.map((x) => arch(x, ARCH, Y.terrace, Y.top));
  // the hollow of a niche brings its own back, so its stretch of wall is only skin deep
  let from = 0;
  for (const n of [...(o.niches ?? []), o.len + 0.8]) {
    p.wall(s.wall, from, n - 0.8, Y.terrace - 0.05, 20.2, wins.filter((w) => w.x > from && w.x < n), 0, 0.55);
    if (n < o.len) p.wall(s.wall, n - 0.8, n + 0.8, Y.terrace - 0.05, 20.2, [hollow(n)], 0, 0.02);
    from = n + 0.8;
  }
  p.wall(s.wall, 0, o.len, 20.2, Y.beam + 0.1, o.wins.map((x) => ({ x, w: 2.1, lo: Y.high, hi: Y.lintel })), 0, 0.45);
  o.wins.forEach((x, i) => upperBay(p, s, x, i, !!o.rich, o.names?.[i], o.len > 15));
  const edges = [...o.members].sort((a, b) => a.x - b.x).map((m) => m.x);
  // running scrolls and the band at the height of the arches, between columns and windows
  const cut = (half: number, draw: (a: number, b: number) => void) => {
    const walls: Pt2[] = [];
    let a = 0;
    for (const e of [...edges.map((x): Pt2 => [x - 0.5, x + 0.5]), ...o.wins.map((x): Pt2 => [x - half, x + half]), ...(o.niches ?? []).map((x): Pt2 => [x - 0.95, x + 0.95]), ...(o.rough ?? []), [o.len, o.len] as Pt2].sort((u, v) => u[0] - v[0])) {
      if (e[0] - a > 0.12) walls.push([a, e[0]]);
      a = Math.max(a, e[1]);
    }
    for (const [u, v] of walls) draw(u, v);
  };
  cut(1.72, (a, b) => {
    p.box(s.stone, a, b, Y.band - 0.08, Y.band, 0, 0.1);
    p.box(s.stone, a, b, Y.band + 0.3, Y.band + 0.38, 0, 0.13);
    if (b - a > 0.4) surf(p, s.carved, a, b, Y.band + 0.02, Y.band + 0.28, 0.01, 0.05);
  });
  cut(ARCH / 2 + 0.6, (a, b) => p.run([[a, 0], [b, 0]], [[0, Y.bow - 0.5], [0.05, Y.bow - 0.48], [0.05, Y.bow - 0.26], [0.1, Y.bow - 0.2], [0.15, Y.bow - 0.1], [0.15, Y.bow], [0, Y.bow + 0.02]], s.stone));
  (o.niches ?? []).forEach((x, i) => {
    const y0 = Y.column - 0.05;
    const [c, name] = [s.carved, o.tags?.[i]];
    niche(p, s, x, 0, y0, o.porch);
    if (o.porch && o.back) {
      // lion's head with two swags, a small tablet hanging from them, vases on ribbons
      tablet(p, s, x, 20.1, 0.02, 1.1, 0.3, name);
      mask(p, c, x, 21.5, 0.03, 0.42);
      for (const k of [-1, 1] as const) {
        drape(p, c, x + k * 0.52 - 0.44, x + k * 0.52 + 0.44, 21.42, 0.04, 0.4, 0.13);
        curl(p, c, x + k * 1.02, 21.5, 0, 0.13, k, 0.07);
        spin(p, c, [[0.03, 19.3], [0.12, 19.45], [0.16, 19.7], [0.07, 19.9], [0.1, 20]], x + k * 1.02, 0.04, 6, 1.1);
        husks(p, c, x + k * 1.02, 21.2, 0.02, 1.1, 0.2);
      }
    } else {
      if (o.porch) {
        p.hood(s.stone, x, 0.78, 21.5, 0, 1, 0.3, 0.42);
        // broad frame of the tablet with drops below, resting on the keystone
        p.run([[x - 0.86, 0], [x - 0.86, 0.06], [x + 0.86, 0.06], [x + 0.86, 0]], [[0, 20.12], [0.03, 20.14], [0.03, 20.2], [0, 20.22], [0, 21.44]], s.stone);
        p.box(s.stone, x - 0.86, x + 0.86, 20.1, 20.13, 0, 0.09);
        for (const k of [-1, 1]) for (let j = 0; j < 4; j++) p.box(s.stone, x + k * (0.42 + j * 0.13) - 0.035, x + k * (0.42 + j * 0.13) + 0.035, 20.02, 20.1, 0, 0.06);
        p.box(s.stone, x - 0.16, x + 0.16, 19.74, 20.12, 0, 0.1);
      }
      else {
        p.box(s.stone, x - 0.84, x + 0.84, Y.terrace, y0 - 0.02, 0, 0.12);
        spray(p, c, x, y0 + 3.32, 1.3, 0.34, 0.04);
      }
      tablet(p, s, x, 20.88, o.porch ? 0.06 : 0.02, 1.2, 0.72, name);
    }
    // round relief of a seated child in a wreath, scrolls and ribbons about it
    plate(p, s.stone, x, 23, 0.84, 0.05);
    plate(p, s.ground, x, 23, 0.7, 0.07);
    laurel(p, c, x, 23, 0.03, 0.78, 0.09);
    croucher(p, c, x, 22.98, 0.07, 1.16, i % 2 ? 1 : -1, i);
    mask(p, c, x, 23.92, 0.03, 0.26);
    for (const k of [-1, 1] as const) {
      for (const [u, v, r] of [[0.5, 23.86, 0.13], [0.72, 22.16, 0.17], [0.34, 21.98, 0.13]]) curl(p, c, x + k * u, v, 0, r, u > 0.6 ? k : (-k as 1 | -1), 0.07);
    }
  });
  for (const [a, b] of o.rough ?? []) rustic(p, s, a, b, Y.terrace, Y.beam, 0, 0.09, 0.58, b - a > 1 ? 1.1 : 2);
  for (const m of o.members) {
    const [w, z] = [m.kind === 'flat' ? 0.55 : 0.62, m.kind === 'flat' ? 0.42 : m.kind === 'free' ? m.e + 0.08 : m.e + 0.12];
    // pedestal
    const lap: Pt2[] = [[m.x - w, 0], [m.x - w, z], [m.x + w, z], [m.x + w, 0]];
    p.box(s.stone, m.x - w, m.x + w, Y.terrace, Y.column - 0.1, 0, z);
    p.run(lap, [[0.1, Y.terrace], [0.1, Y.terrace + 0.3], [0.03, Y.terrace + 0.4], [0, Y.terrace + 0.44]], s.stone);
    p.run(lap, [[0, Y.column - 0.34], [0.05, Y.column - 0.3], [0.11, Y.column - 0.16], [0.11, Y.column - 0.05], [0.02, Y.column], [-0.45, Y.column]], s.stone);
    if (m.kind === 'flat') pilaster(p, s, m.x, 0.94, Y.column, Y.beam, 0, 0.26);
    else {
      column(p, s, m.x, m.e - 0.5, Y.column, Y.beam, 0.46, m.kind === 'free');
      if (m.kind === 'free') pilaster(p, s, m.x, 0.9, Y.column, Y.beam, 0, 0.16);
    }
  }
}

/** beams over the main floor from below, frieze ornament and the balustrade against the sky */
export function crown(p: Part, s: Style, o: Spec, rails = true) {
  for (const [a, b, e] of o.rails) {
    p.quad(SOFFIT, [a, Y.beam, 0], [b, Y.beam, 0], [b, Y.beam, e], [a, Y.beam, e], 1.25);
    p.quad(SOFFIT, [a, Y.ground, 0], [b, Y.ground, 0], [b, Y.ground, e], [a, Y.ground, e], 1.25);
  }
  // the corner blocks have crowned laurel over the niches and the window, the others over each column
  const corner = o.niches && !o.porch;
  for (const x of corner ? [...o.niches!, ...o.wins] : o.members.map((m) => m.x)) {
    const e = o.members.find((m) => m.x === x)?.e ?? o.rails[0][2];
    spray(p, s.carved, x, 25.27, corner ? 1.9 : 1.25, corner ? 0.62 : 0.56, e + 0.02);
  }
  if (o.rich && !corner) for (const [a, b, e] of o.rails) {
    const n = Math.round((b - a) / 2.1);
    if (n > 1) for (let i = 0; i < n; i++) {
      const x = a + ((i + 0.5) * (b - a)) / n;
      if (!at(o.members, x, 1.2)) drape(p, s.carved, x - 0.85, x + 0.85, 25.52, e + 0.05, 0.24, 0.1);
    }
  }
  if (!rails) return;
  for (const [a, b, e] of o.rails) {
    const z = e - 0.28;
    p.run([[a, z], [b, z]], [[0.24, Y.roof], [0.24, Y.roof + 0.42], [0.18, Y.roof + 0.5], [-0.3, Y.roof + 0.5]], s.stone);
    const posts = o.members.filter((m) => m.x > a - 0.1 && m.x < b + 0.1);
    let x = a;
    for (const m of [...posts, { x: b + 0.62, statue: false }]) {
      const w = 0.62;
      if (m.x - w - x > 0.35) rail(p, s.stone, x, m.x - w, Y.roof + 0.5, 1.22, z, 0.44, 0.32);
      if (m.x < b + 0.2) {
        p.box(s.stone, m.x - w, m.x + w, Y.roof + 0.3, Y.attic - 0.1, z - 0.36, z + 0.34, true);
        p.run([[m.x - w, z - 0.36], [m.x - w, z + 0.34], [m.x + w, z + 0.34], [m.x + w, z - 0.36]], [[0, Y.attic - 0.24], [0.08, Y.attic - 0.16], [0.08, Y.attic - 0.02], [0, Y.attic]], s.stone, true);
        p.box(s.stone, m.x - w, m.x + w, Y.attic - 0.1, Y.attic, z - 0.36, z + 0.34);
        if (m.statue) p.box(s.stone, m.x - 0.5, m.x + 0.5, Y.attic, Y.attic + 0.16, z - 0.42, z + 0.4, true);
      }
      x = Math.max(x, m.x + w);
    }
  }
}
