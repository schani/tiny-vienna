import type { Pt2 } from '../../../types';
import { type Part, type V3 } from '../../heroes/iconicKit';
import { roof, roofAt } from '../../heroes/palaceKit';
import { court, setBack } from '../../heroes/westKit';
import { P } from './centre';
import { COPPER, EAVE, FRAME, PATINA, SHEET } from './parts';
import { LEGS, long, RING } from './plan';
import { COURTS, FACES } from './survey';

/** weathered bronze of the mouldings */
const UMBER = '#586a5e';
const GREY = '#7d807c';
const PALE = '#cbc9c0';
const YARD = '#e4ddcb';

/** bull's eye under a rounded copper hood, centre at (0, y), standing out of the roof towards +z */
function eye(p: Part, x: number, y: number, z: number, back: number, r = 0.5) {
  const n = 12;
  p.curve(() => {
    // hood: barrel with straight cheeks
    const o: Pt2[] = [[-r - 0.2, -r - 0.25], ...Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = Math.PI - (Math.PI * i) / n; return [Math.cos(a) * (r + 0.2), Math.sin(a) * (r + 0.2)]; }), [r + 0.2, -r - 0.25]];
    for (let i = 0; i + 1 < o.length; i++) p.quad(PATINA, [x + o[i][0], y + o[i][1], z], [x + o[i + 1][0], y + o[i + 1][1], z], [x + o[i + 1][0], y + o[i + 1][1], z - back], [x + o[i][0], y + o[i][1], z - back]);
  });
  p.flat(PATINA, x - r - 0.2, x + r + 0.2, y - r - 0.25, y - r + 0.05, z - 0.03);
  p.arc(PATINA, x, y, r, r + 0.24, z - 0.1, z + 0.06, 0, Math.PI * 2, 20);
  p.arc('sky#46545c', x, y, 0, r + 0.02, z - 0.12, z - 0.08, 0, Math.PI * 2, 16);
  p.box(FRAME, x - 0.03, x + 0.03, y - r, y + r, z - 0.08, z - 0.03);
  p.box(FRAME, x - r, x + r, y - 0.03, y + 0.03, z - 0.08, z - 0.03);
}

/** cloth hanging from a pole in soft folds, red-white-red or blue with a ring of stars */
function flag(p: Part, x: number, y: number, z: number, home: boolean) {
  const n = 14;
  const at = (t: number, h: number): V3 => [x + 0.04 + t * 1.5, y - h - t * t * 1.25 - 0.1 * Math.sin(t * 5), z + Math.sin(t * 8 + h + (home ? 0 : 2)) * 0.13 * t];
  const bands: [number, number, string][] = home ? [[0, 0.55, '#c8202c'], [0.55, 1.1, '#f1efea'], [1.1, 1.65, '#c8202c']] : [[0, 1.65, '#1f3f94']];
  p.curve(() => {
    for (let i = 0; i < n; i++) for (const [h0, h1, m] of bands) {
      const [u, v] = [i / n, (i + 1) / n];
      p.quad(m, at(u, h1), at(v, h1), at(v, h0), at(u, h0));
      p.quad(m, at(v, h1), at(u, h1), at(u, h0), at(v, h0));
    }
  });
  if (!home) for (let i = 0; i < 12; i++) {
    const c = at(0.5 + 0.3 * Math.cos((i * Math.PI) / 6), 0.82 + 0.45 * Math.sin((i * Math.PI) / 6));
    p.ball('#e8c63a', c, [0.06, 0.06, 0.035], 6);
  }
}

/** corners of the middle block under the kink of its roof */
const crown: Pt2[] = [[964.4, -464.02], [951.45, -385.05], [1013.66, -374.85], [1026.6, -453.82]];
const crownGap = (x: number, z: number) => Math.min(...crown.map((a, i) => { const b = crown[(i + 1) % 4]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) / l; }));

/** window in the steep copper roof: cheeks, frame, flat arched hood */
function dormer(p: Part, x: number, y: number, w: number, h: number, z: number, back: number) {
  const [l, r] = [x - w / 2 - 0.16, x + w / 2 + 0.16];
  const o = { x, w, lo: y, hi: y + h, arch: w < 1.05 };
  p.wall(PATINA, l, r, y - 0.15, y + h + 0.16, [o], z, 0.12);
  p.pane(o, z - 0.1, FRAME, 2, 0, 0.07, '#46545c');
  const n = 8;
  const top = (i: number): Pt2 => [l - 0.1 + ((r - l + 0.2) * i) / n, y + h + 0.14 + Math.sin((Math.PI * i) / n) * w * 0.17];
  p.curve(() => { for (let i = 0; i < n; i++) p.quad(UMBER, [...top(i), z + 0.14], [...top(i + 1), z + 0.14], [...top(i + 1), z - back], [...top(i), z - back]); });
  for (let i = 0; i < n; i++) p.quad(UMBER, [top(i)[0], y + h + 0.06, z + 0.14], [top(i + 1)[0], y + h + 0.06, z + 0.14], [...top(i + 1), z + 0.14], [...top(i), z + 0.14]);
  p.quad(PATINA, [l, y - 0.15, z - back], [l, y - 0.15, z], [l, y + h + 0.16, z], [l, y + h + 0.16, z - back], 0.9);
  p.quad(PATINA, [r, y - 0.15, z], [r, y - 0.15, z - back], [r, y + h + 0.16, z - back], [r, y + h + 0.16, z], 0.9);
  p.box(UMBER, l - 0.06, r + 0.06, y - 0.24, y - 0.15, z - back, z + 0.12);
}

export function roofs(p: Part) {
  const top = (f: V3[]) => Math.max(...f.map((v) => v[2]));
  // The survey took the eagle for a piece of roof and the two chimneys for turrets: the terrace runs on under the eagle.
  const real = FACES.filter((f) => !(top(f) > 43 && f.length > 20)).map((f) => (Math.abs(top(f) - 38.41) < 0.02 ? f.map((v): V3 => [v[0], v[1], 34.32]) : f));
  const terrace = real.filter((f) => f.every((v) => v[2] === 34.32 && v[0] < 965.5 && v[1] > -468 && v[1] < -382));
  const faces = setBack(real.filter((f) => !terrace.includes(f)), RING, 0.5, true, 1.6);
  const high = faces.filter((f) => top(f) > 38.2);
  const rest = faces.filter((f) => top(f) <= 38.2);
  roof(p, setBack(terrace, RING, 1.35, true, 1.9), EAVE + 0.4, GREY, GREY, COPPER, COURTS);
  // the slopes towards the street stand on the front block, the others on the walls of the courts
  const outer = high.filter((f) => f.some((v) => v[2] > 42) && f.filter((v) => v[2] < 40.5 && crownGap(v[0], v[1]) < 1).length > 1);
  for (const [set, foot] of [[outer, 30.6], [high.filter((f) => !outer.includes(f)), 0.24]] as const) roof(p, set, foot, (_f, s) => (s > 0.04 ? COPPER : undefined), PATINA, YARD, COURTS);
  roof(p, rest, 0.24, (f, s) => (s > 0.35 ? COPPER : s > 0.02 ? PALE : top(f) < 31.9 && top(f) > 30.8 ? SHEET : top(f) < 13 ? '#a9b0ad' : undefined), GREY, YARD, COURTS);
  for (const ring of COURTS) {
    court(p, ring, FACES, YARD, FRAME, [[1.2, 3.4], [5, 7.4], [9.05, 11.3], [13.2, 16], [18.2, 20.8], [22.6, 24.9], [26.9, 28.6], [31.4, 33.6], [35.2, 37.3]], 3.9);
    p.volume(ring, 0.18, 0.22, '#a7a298', null);
  }

  // round lights along the wings, each where its foot meets the slope
  const all = [...high, ...rest];
  for (const l of LEGS) if (l.kind === 'wing') {
    const len = long(l);
    const [u, v] = [(l.b[0] - l.a[0]) / len, (l.b[1] - l.a[1]) / len];
    const n = Math.max(1, Math.round(len / 8.1));
    p.on(l.a, l.b, (q) => {
      for (let i = 0; i < n; i++) {
        const t = ((i + 0.5) * len) / n;
        for (let d = 0.6; d < 6; d += 0.1) {
          const y = roofAt(all, l.a[0] + u * t - v * d, l.a[1] + v * t + u * d);
          if (y > 32.75) { eye(q, t, 33.65, -d, 1.5); break; }
        }
      }
    });
  }
  // dark moulding round the top of the middle block, swinging up over a round light in every bay
  p.run(crown, [[0.36, 34.2], [0.08, 38.86]], COPPER, true);
  p.run(crown, [[0, 38.85], [0.08, 38.9], [0.08, 39.05], [0.2, 39.12], [0.24, 39.4], [0.42, 39.5], [0.46, 39.85], [0.1, 39.98], [-0.5, 40.02]], UMBER, true);
  for (let k = 0; k < 4; k++) p.on(crown[k], crown[(k + 1) % 4], (q, len) => {
    const c = len / 2;
    if (k === 2) {
      // towards the river two rows of windows
      for (let i = 0; i < 13; i++) { const x = 3 + (i * (len - 6)) / 12; dormer(q, x, 35, 1.25, 1.5, 0.75, 0.9); dormer(q, x, 37.55, 0.95, 1.1, 0.5, 0.6); }
      return;
    }
    const n = 11;
    const at = k ? Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n) : [-3, -2, 2, 3, -5.35, 5.35, -6.9, 6.9].map((i) => c + i * P);
    for (const x of at) {
      eye(q, x, 39.15, 0.34, 0.9, 0.5);
      q.arc(UMBER, x, 39.15, 0.72, 0.98, -0.3, 0.52, 0.12, Math.PI - 0.12, 14);
    }
    if (k) return;
    // poles on the roof with the flags of Austria and the Union
    for (const e of [-1, 1]) {
      const x = c + e * 5.1;
      const z = -4.6;
      q.box(SHEET, x - 0.5, x + 0.5, 41, 42.3, z - 0.5, z + 0.5, true);
      q.limb('#c9ccc9', [x, 42.2, z], [x, 48, z], 0.06, 0.035, 8);
      q.ball('metal#c9a54e', [x, 48.05, z], 0.09, 8);
      flag(q, x, 47.8, z, e < 0);
    }
  });

  // panels for sunlight on the flat cross wings, chimneys of the boiler house, cooling plant
  const panels = (a: Pt2, b: Pt2, y: number, count: number) => p.on(a, b, (q, len) => {
    for (let i = 0; i < count; i++) {
      const [x0, x1] = [(i * len) / count + 0.3, ((i + 1) * len) / count - 0.3];
      q.box('#2b3a4c', x0, x1, y, y + 0.1, -2.1, 0, true);
      for (let j = 1; j < 8; j++) q.box('#9aa3aa', x0 + ((x1 - x0) * j) / 8 - 0.015, x0 + ((x1 - x0) * j) / 8 + 0.015, y + 0.1, y + 0.115, -2.1, 0);
      q.box('#9aa3aa', x0, x1, y + 0.1, y + 0.115, -1.07, -1.03);
    }
  });
  panels([981, -482.6], [1011.5, -477.2], 37.35, 3);
  panels([951.8, -359.2], [998.5, -350.6], 37.35, 5);
  panels([958.5, -331.7], [983.5, -327.2], 37.4, 3);
  for (const [x, z] of [[1009, -407.85], [1011.6, -423.25]]) {
    p.lathe('#c9b391', [[1.15, 38], [1.15, 43.2], [1.3, 43.25], [1.3, 43.7], [1.18, 43.8], [0.72, 43.8], [0.7, 41], [0, 41]], x, z, 8);
    p.lathe('#c9b391', [[1.22, 41.2], [1.25, 41.3], [1.22, 41.4]], x, z, 8);
  }
  p.plant(1004, -390.6, 40.1, 6, 2.4, 1.4, 3, 1, 1.5);
  p.plant(961.5, -322.5, 34.3, 7, 2, -1.4, 4, 1, 1.4);
  p.plant(985.5, -506.6, 34.4, 4, 2.2, 0.5, 2, 1, 1.5);
  p.plant(990.6, -509.5, 34.4, 3, 2, 0.5, 2, 1, 1.3);
}
