import type { Pt2 } from '../../../types';
import { JOINT, type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { crest } from '../../heroes/edgeKit';
import { scroll, volute } from '../../heroes/palaceKit';
import { leaf, rosette, wreath } from '../../heroes/ringOrnament';
import { plate, sash } from '../altes-rathaus/parts';
import { letters } from '../judenplatz/letters';

/**
 * House front to Seitenstettengasse. Axes, widths and heights worked out from the perspective of "Stadttempel Seitenstettengasse 4 Eingang" and the oblique view of the
 * whole street front on Commons (names in reference/landmarks/stadttempel/meta.json). Zero is the pavement at the gate; the lane falls 2.6 m from there to the east end.
 */
export const DEEP = -3.4;
export const WHITE: Mat = '#dcdcd8';
const TRIM: Mat = '#c3c1b9';
const BASE: Mat = '#c9cbd0';
const GROOVE: Mat = '#7d7b75';
const WOOD: Mat = '#5b2f1f';
const DARK: Mat = '#3d2219';
const FRAME: Mat = '#ecebe6';
const LEAD: Mat = '#5f6163';
const GILT: Mat = 'metal#d9a62c';
const IRON: Mat = '#2b2422';
const BLIND: Mat = '#4c5f55';
/** underside and top of the string course, frieze, top of the cornice, eaves */
const [S0, S1, F0, F1, TOP] = [2.7, 2.86, 4.72, 5.1, 5.46];
export const EAVE = 21.15;

/** main front and the end that stands forward, left to right */
const [A, B, C, D]: Pt2[] = [[375.41, -618.05], [368.8, -618.21], [368.81, -617.98], [336.46, -619.21]];
const STEP = 3.09;
const LAST = 6;
/** height of the doorsills: they follow the lane */
const SILLS = [-1.34, -1.2, -1.02, -0.8, -0.6, -0.42, -0.24, -0.08, -0.06, 0.24];

export function front(p: Part) {
  p.on(C, D, (q, len) => {
    const xs = SILLS.map((_, i) => STEP * (i + 1) - 0.05);
    ground(q, len, xs);
    storeys(q, 0, len, xs, true);
    // the entrance bay stands a hand's breadth forward
    const j = xs[LAST] + STEP * 0.45;
    crown(q, [[0, 0], [j, 0], [j, 0.07], [len, 0.07]], len);
    lights(q, xs);
  });
  p.on(A, B, (q, len) => { east(q, len); storeys(q, 0, len, [1.75, 4.92], false); crown(q, [[-0.05, 0], [len, 0], [len, -0.23]], len); });
  // the little step between the two
  p.on(B, C, (q, len) => { q.flat(WHITE, 0, len, DEEP, EAVE, 0); });
}

/** cornice over the ground floor with its meander, the great cornice on blocks */
function crown(p: Part, path: Pt2[], len: number) {
  p.run(path, [[0, F0 - 0.06], [0.03, F0 - 0.05], [0.03, F0]], TRIM); p.run(path, [[0.03, F1], [0.05, F1 + 0.01], [0.08, F1 + 0.08], [0.1, F1 + 0.12], [0.26, F1 + 0.18], [0.3, F1 + 0.27], [0.34, F1 + 0.3]], TRIM); p.run(path, [[0.35, F1 + 0.29], [0.35, TOP - 0.03], [0, TOP + 0.07]], LEAD);
  p.run(path, [[0.012, F0 - 0.01], [0.012, F1 + 0.01]], TRIM);
  for (let i = 0; i + 1 < path.length; i++) { const [a, b] = [path[i], path[i + 1]]; if (b[0] - a[0] > 1) p.on(a, b, (q, l) => meander(q, l)); }
  const e = EAVE;
  p.run(path, [[0, e - 1.35], [0.05, e - 1.33], [0.07, e - 1.22], [0, e - 1.2]], TRIM); p.run(path, [[0, e - 0.72], [0.05, e - 0.7], [0.08, e - 0.62], [0.12, e - 0.6]], TRIM);
  p.run(path, [[0.12, e - 0.6], [0.12, e - 0.36], [0.5, e - 0.34], [0.52, e - 0.2], [0.58, e - 0.17], [0.66, e - 0.05], [0.68, e]], WHITE); p.run(path, [[0.7, e - 0.02], [0.8, e - 0.02], [0.84, e + 0.06], [0.8, e + 0.12], [0.2, e + 0.2]], '#8d9a98');
  for (const [a, b] of path.slice(1).map((q, i) => [path[i], q])) if (b[0] - a[0] > 1) { const n = Math.round((b[0] - a[0]) / 0.46); for (let i = 0; i < n; i++) { const x = a[0] + ((i + 0.5) * (b[0] - a[0])) / n; const z = a[1]; p.box(WHITE, x - 0.09, x + 0.09, e - 0.56, e - 0.36, z + 0.12, z + 0.45, true); p.box(WHITE, x - 0.11, x + 0.11, e - 0.4, e - 0.345, z + 0.12, z + 0.48, true); } }
  void len;
}

/** Greek key, raised from a sunk ground: every hook rolls in on itself */
function meander(p: Part, len: number) {
  const n = Math.round(len / 0.41);
  const [u, h, t, z] = [len / n, F1 - F0 - 0.05, 0.045, 0.014];
  const y = F0 + 0.025;
  p.detail(t, () => {
    for (let i = 0; i < n; i++) {
      const X = (k: number) => (i + k) * u;
      const bar = (a: number, b: number, c: number, d: number) => p.box(WHITE, X(a), X(b) + (a === b ? t : 0), y + c * h, y + d * h + (c === d ? t : 0), z, z + 0.026);
      bar(0.04, 0.04, 0, 0.87); bar(0.04, 0.84, 0.87, 0.87); bar(0.78, 0.78, 0.22, 0.87); bar(0.34, 0.8, 0.22, 0.22); bar(0.34, 0.34, 0.22, 0.6); bar(0.34, 0.6, 0.55, 0.55);
      bar(0.04, 1.04, 0, 0);
    }
  });
}

/** arch over an opening: smooth reveal, wedges with open joints, brown lunette */
function arch(p: Part, x: number, r: number, R: number, n: number, z: number) {
  for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI + 0.014 / R, ((i + 1) / n) * Math.PI - 0.014 / R]; p.arc(WHITE, x, S1 + 0.01, r + 0.02, R, z, z + 0.035, a, b, 1); }
  p.arc(GROOVE, x, S1 + 0.01, r, R - 0.02, z, z + 0.004, 0, Math.PI, n);
  const w: Win = { x, w: r * 2, lo: S1, hi: S1 + r, arch: true };
  p.pane(w, z - 0.36, WOOD, 2, 1, 0.07, '#3c423f');
  p.arc(WOOD, x, S1, r - 0.07, r, z - 0.36, z - 0.28, 0, Math.PI, 20); p.box(WOOD, x - r, x + r, S1, S1 + 0.07, z - 0.36, z - 0.28); p.box(LEAD, x - r - 0.05, x + r + 0.05, S1 - 0.01, S1 + 0.02, z - 0.3, z + 0.08);
}

/** courses of dressed plaster between the openings */
function courses(p: Part, x0: number, x1: number, y0: number, z: number) {
  const h = 0.302;
  for (let i = 0; S0 - i * h > y0 + 0.08; i++) {
    const [a, b] = [Math.max(y0, S0 - (i + 1) * h + 0.02), S0 - i * h - 0.018];
    p.box(WHITE, x0, x1, a, b, z, z + 0.032, true, 0.97 + ((i * 5) % 3) * 0.012, JOINT);
  }
}

function ground(p: Part, len: number, xs: number[]) {
  const gate = 8;
  const z = (x: number) => (x > xs[LAST] + STEP * 0.45 ? 0.07 : 0);
  const r = 0.61;
  const j = xs[LAST] + STEP * 0.45;
  const wide = 1.29;
  const low: Win[] = xs.map((x, i) => (i === gate ? { x, w: wide * 2, lo: SILLS[i], hi: 3.62 } : { x, w: r * 2, lo: SILLS[i], hi: S0 }));
  const high: Win[] = xs.flatMap((x, i) => (i === gate ? [] : [{ x, w: r * 2, lo: S1, hi: S1 + r, arch: true }]));
  for (const [a, b] of [[0, j], [j, len]]) {
    const on = (w: Win) => w.x > a && w.x < b;
    const [at, zz] = [low.filter(on), z((a + b) / 2)];
    p.wall(BASE, a, b, DEEP, S0, at.map((w) => ({ ...w, hi: Math.min(w.hi, S0 + 0.01) })), zz, 0.36);
    p.wall(WHITE, a, b, S0, F0, [...high.filter(on), ...at.filter((w) => w.hi > S0).map((w) => ({ ...w, lo: S0 - 0.01 }))], zz, 0.36);
  }
  p.box(WHITE, j - 0.02, j, DEEP, F0, 0, 0.07, true);
  // string course, broken only by the gate; bands and foot between the openings
  const cuts = [0, ...xs.flatMap((x, i) => { const w = i === gate ? wide + 0.36 : r; return i === 6 ? [x - w, x + w, j, j] : [x - w, x + w]; }), len];
  for (let i = 0; i + 1 < cuts.length; i += 2) {
    const [a, b] = [cuts[i], cuts[i + 1]]; if (b - a < 0.05) continue;
    const c = (a + b) / 2; const k = xs.findIndex((x) => x > c); const foot = 0.42 + (SILLS[Math.max(0, k < 0 ? 9 : k)] < -0.5 ? -0.15 : 0);
    courses(p, a, b, foot, z(c)); p.box(BASE, a, b, DEEP, foot, z(c), z(c) + 0.045, true);
  }
  for (const [a, b] of [[0, j], [j, xs[gate] - wide - 0.36], [xs[gate] + wide + 0.36, len]]) p.box(WHITE, a, b, S0, S1, z((a + b) / 2), z((a + b) / 2) + 0.06, true);
  xs.forEach((x, i) => {
    if (i === gate) return;
    arch(p, x, r, 0.97, 17, z(x));
    // tall window or door: wooden foot, panes in two rows of four
    const y = SILLS[i];
    const zz = z(x) - 0.36;
    if (i === 2) { door(p, x, y, r, zz); }
    else {
      const foot = i < 8 ? y + 0.75 : y;
      if (i < 8) { p.box(WOOD, x - r, x + r, y, foot, zz, zz + 0.06); for (const s of [-1, 1]) p.box(DARK, x + s * 0.3 - 0.21, x + s * 0.3 + 0.21, y + 0.12, foot - 0.1, zz + 0.06, zz + 0.065); }
      p.pane({ x, w: r * 2, lo: foot, hi: S0 }, zz, WOOD, 2, Math.round((S0 - foot) / 0.62), 0.075, BLIND);
      for (const s of [-1, 1]) p.box(WOOD, x + s * (r - 0.035) - 0.035, x + s * (r - 0.035) + 0.035, foot, S0, zz, zz + 0.07);
    }
    p.box('#b9b2a6', x - r - (i % 2 ? 0.14 : 0.02), x + r + (i % 2 ? 0.14 : 0.02), DEEP, y, -0.4, z(x) + (i % 2 || i === 9 ? 0.3 : 0.03), true);
    if (i < LAST) medallion(p, (x + xs[i + 1]) / 2, 3.98); 
    if (i > LAST) garland(p, x, 4.22, 0.07);
  });
  medallion(p, xs[0] - STEP / 2, 3.98);
  entrance(p, xs[gate], wide, 0.07);
}

/** round plaque: moulded ring, a star of leaves within */
function medallion(p: Part, x: number, y: number) {
  p.arc(TRIM, x, y, 0.22, 0.28, 0, 0.05, 0, Math.PI * 2, 24); p.arc(WHITE, x, y, 0.19, 0.22, 0, 0.03, 0, Math.PI * 2, 24); p.arc('#aeaca4', x, y, 0, 0.19, 0, 0.012, 0, Math.PI * 2, 24);
  p.detail(0.05, () => { rosette(p, TRIM, x, y, 0.012, 0.1, 0.05); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; p.ball(TRIM, [x + Math.cos(a) * 0.17, y + Math.sin(a) * 0.17, 0.015], 0.014, 4); } });
}
/** laurel wreath tied with a ribbon */
function garland(p: Part, x: number, y: number, z: number) {
  const q = new Part();
  wreath(q, TRIM, 0, 0, 0.03, 0.21, 0.045);
  for (let k = 1; k < q.pos.length; k += 3) q.pos[k] *= 1.18;
  p.add(q, x, y, z);
  p.detail(0.04, () => { for (const s of [-1, 1]) { const o: V3[] = Array.from({ length: 9 }, (_, i): V3 => [x + s * (0.03 + i * 0.045), y - 0.27 - 0.045 * Math.sin(i * 1.5) - i * 0.008, z + 0.02 + 0.015 * Math.cos(i * 1.9)]); for (let i = 0; i < 8; i++) p.limb(TRIM, o[i], o[i + 1], 0.024, 0.026, 5); p.limb(TRIM, [x, y - 0.25, z + 0.03], [x + s * 0.09, y - 0.2, z + 0.03], 0.02, 0.035, 5); } p.ball(TRIM, [x, y - 0.25, z + 0.035], [0.035, 0.03, 0.025], 6); });
}

/** door of the community's offices */
function door(p: Part, x: number, y: number, r: number, z: number) {
  p.box(DARK, x - r, x + r, y, y + 2.55, z, z + 0.07); p.pane({ x, w: r * 2, lo: y + 2.62, hi: S0 }, z, WOOD, 2, 1, 0.07, BLIND); p.box(WOOD, x - r, x + r, y + 2.5, y + 2.64, z, z + 0.12);
  for (const s of [-1, 1]) for (const [a, b] of [[0.18, 0.7], [0.85, 1.65], [1.8, 2.38]]) { const [l, e] = [x + s * 0.3 - 0.22, x + s * 0.3 + 0.22]; p.box(WOOD, l, e, y + a, y + b, z + 0.07, z + 0.095); p.box(DARK, l + 0.05, e - 0.05, y + a + 0.05, y + b - 0.05, z + 0.095, z + 0.1); }
  p.box(WOOD, x - 0.03, x + 0.03, y, y + 2.5, z + 0.07, z + 0.11); p.ball(GILT, [x + 0.09, y + 1.05, z + 0.13], 0.03, 7);
}

/** gate with the verse over it, half capitals in its corners */
function entrance(p: Part, x: number, half: number, z: number) {
  const top = 3.62;
  for (const s of [-1, 1]) {
    const X = (a: number, b: number): [number, number] => (s > 0 ? [x + a, x + b] : [x - b, x - a]);
    p.box(TRIM, ...X(half, half + 0.36), DEEP, top + 0.02, z, z + 0.05, true); p.box(WHITE, ...X(half + 0.06, half + 0.3), 0.5, top - 0.1, z + 0.05, z + 0.065);
    // fluted pilaster set back in the corner of the opening
    p.box(TRIM, ...X(half - 0.17, half), 2.9, top, z - 0.36, z - 0.06, true); for (let i = 0; i < 4; i++) p.box(GROOVE, ...X(half - 0.145 + i * 0.04, half - 0.13 + i * 0.04), 2.95, 3.3, z - 0.06, z - 0.058);
    volute(p, TRIM, x + s * (half - 0.1), 3.47, z - 0.06, 0.12, s === 1 ? -1 : 1, 0.1, 1.8); p.box(TRIM, ...X(half - 0.22, half), 3.56, 3.62, z - 0.36, z + 0.02, true); p.box(TRIM, ...X(half - 0.19, half), 2.84, 2.9, z - 0.36, z - 0.04, true);
    // guard stone
    p.lathe('#b7ab9b', [[0.24, DEEP], [0.24, 0.1], [0.2, 0.75], [0.14, 0.86], [0.12, 0.95], [0, 1.02]], x + s * (half - 0.06), z + 0.16, 10);
  }
  // lintel and board
  p.run([[x - half - 0.36, z], [x + half + 0.36, z]], [[0, top], [0.05, top + 0.01], [0.05, top + 0.09], [0.1, top + 0.12], [0.13, top + 0.17], [0, top + 0.19]], TRIM);
  p.box('#3f7f83', x - half - 0.34, x + half + 0.34, top + 0.2, F0 - 0.04, z, z + 0.03); 
  const say = (t: string, y: number, h: number, cx = 0) => { for (const [d, m] of [[0.032, '#a87f22'], [0.05, GILT]] as const) letters(p, m, [...t].reverse().join(''), h, (u, v): V3 => [x + cx + u, y + v, z + d], 0.17, 0.17); };
  // Psalm 100, 4
  say('באו שעריו בתודה', 4.31, 0.265); say('חצרותיו בתהלה', 3.92, 0.265);
  // leaves with lozenges, transom with an iron grating
  const w = z - 0.36;
  const [y0, y1] = [-0.06, 2.92];
  p.box(DARK, x - half, x + half, y0, y1, w, w + 0.08); p.box(DARK, x - half, x + half, y1, y1 + 0.16, w, w + 0.2); p.box('#8f8b84', x - half, x + half, y1 + 0.16, y1 + 0.2, w, w + 0.22);
  p.pane({ x, w: half * 2 - 0.34, lo: y1 + 0.22, hi: top }, w, DARK, 1, 1, 0.09, '#2c2f31');
  p.detail(0.03, () => { const [a, b, l] = [y1 + 0.28, top - 0.06, x - half + 0.26]; const n = 6; const u = (half * 2 - 0.52) / n; for (let i = 0; i <= n; i++) p.box(IRON, l + i * u - 0.012, l + i * u + 0.012, a, b, w + 0.08, w + 0.1); for (const v of [a, b]) p.box(IRON, l, l + n * u, v - 0.012, v + 0.012, w + 0.08, w + 0.1); for (let i = 0; i < n; i++) { const c = l + (i + 0.5) * u; for (const s of [-1, 1]) p.limb(IRON, [c - u / 2, s > 0 ? a : b, w + 0.09], [c + u / 2, s > 0 ? b : a, w + 0.09], 0.01, 0.01, 4); p.arc(IRON, c, (a + b) / 2, 0.06, 0.08, w + 0.08, w + 0.105, 0, Math.PI * 2, 12); } });
  for (const s of [-1, 1]) {
    const c = x + s * half * 0.5; const g = half * 0.5 - 0.1; const [b0, b1, k] = [0.95, 2.78, w + 0.08];
    // boards slant to the middle, a smooth lozenge lies on them
    p.detail(0.03, () => { for (let i = 0; i < 9; i++) p.box(WOOD, c - g + (i * 2 * g) / 9 + 0.006, c - g + ((i + 1) * 2 * g) / 9 - 0.006, b0, b1, k, k + 0.014); });
    for (const [a, b, e, f] of [[-g - 0.05, -g, b0 - 0.05, b1 + 0.05], [g, g + 0.05, b0 - 0.05, b1 + 0.05], [-g, g, b0 - 0.05, b0], [-g, g, b1, b1 + 0.05]]) p.box(DARK, c + a, c + b, e, f, k, k + 0.05);
    const m = (b0 + b1) / 2;
    plate(p, '#4a281c', [[c, b0 + 0.05], [c + g - 0.04, m], [c, b1 - 0.05], [c - g + 0.04, m]], k + 0.014, k + 0.04);
    plate(p, WOOD, [[c, b0 + 0.22], [c + g - 0.12, m], [c, b1 - 0.22], [c - g + 0.12, m]], k + 0.04, k + 0.055);
    p.detail(0.05, () => { for (const [u, v] of [[-g, b0], [g, b0], [-g, m], [g, m], [-g, b1], [g, b1]]) { p.arc(DARK, c + u, v, 0.025, 0.05, k + 0.04, k + 0.075, 0, Math.PI * 2, 12); p.ball(WOOD, [c + u, v, k + 0.05], 0.022, 6); } });
    p.box('#4a281c', c - g - 0.05, c + g + 0.05, y0 + 0.06, 0.8, k, k + 0.02); p.box('#7c6a5d', c - g - 0.1, c + g + 0.1, 0.8, 0.86, k, k + 0.05);
  }
  p.box(WOOD, x - 0.035, x + 0.035, y0, y1, w + 0.08, w + 0.125); p.ball(GILT, [x + 0.08, 1.25, w + 0.15], 0.035, 7); p.box(GILT, x + 0.055, x + 0.105, 1.0, 1.3, w + 0.08, w + 0.1);
  p.ball('#b3322a', [x - half + 0.02, 2.98, z + 0.1], [0.06, 0.06, 0.05], 8); p.box('#4d7b86', x - half - 0.1, x - half, 2.92, 3.04, z, z + 0.12, true);
}

/** wall lanterns, plaques, flags, cameras and boxes */
function lights(p: Part, xs: number[]) {
  const z = 0.07;
  for (const [x, d] of [[xs[8] - 1.83, z], [xs[8] + 1.83, z], [xs[2] - 0.95, 0], [xs[2] + 0.98, 0]]) lantern(p, x, 3.02, d);
  const granite = (x: number, y: number, d: number, he?: boolean) => {
    p.box('#4a3f38', x - 0.3, x + 0.3, y, y + 0.98, d + 0.03, d + 0.07, true); for (const s of [-1, 1]) for (const v of [y + 0.06, y + 0.92]) p.ball(GILT, [x + s * 0.25, v, d + 0.075], 0.014, 5);
    const say = (t: string, v: number, h: number) => letters(p, GILT, t, h, (a, b): V3 => [x + a, y + v + b, d + 0.0725], 0.13);
    if (he) { say([...'הקהילה היהודית'].reverse().join(''), 0.76, 0.055); say([...'בוינה'].reverse().join(''), 0.66, 0.055); say([...'בית הכנסת הראשי'].reverse().join(''), 0.12, 0.05); plate(p, GILT, [[-0.02, 0.36], [0.015, 0.36], [0.03, 0.4], [0.005, 0.48], [-0.025, 0.4]].map(([a, b]): Pt2 => [x + a, y + b]), d + 0.07, d + 0.08); } else if (he === false) { say('ISRAELITISCHE', 0.8, 0.045); say('KULTUSGEMEINDE', 0.72, 0.045); say('WIEN', 0.64, 0.045); }
  };
  granite(xs[8] - 1.95, 0.85, z, false); granite(xs[8] + 1.95, 0.85, z, true); granite(xs[2] - 0.98, 0.35, 0); granite(xs[2] + 1.02, 0.35, 0);
  p.box('#e9ecea', xs[2] - 1.22, xs[2] - 0.76, -0.45, 0.2, 0.04, 0.09, true); p.box('#7ec4b4', xs[2] - 1.12, xs[2] - 0.98, -0.3, 0.06, 0.09, 0.095);
  // austrian flags on slanting staffs
  for (const [x, s] of [[xs[5] - 1.5, -1], [xs[5] - 1.5, 1]]) flag(p, x + s * 0.06, 2.55, s);
  p.box('#dfe0dd', xs[4] + 1.35, xs[4] + 1.6, 1.0, 1.7, 0.035, 0.12, true);
  for (const [x, y, d, s] of [[xs[9] + 1.1, 4.1, z, -1], [xs[3] - 0.86, 3.1, 0, 1]]) { p.box('#cfcfc9', x - 0.05, x + 0.05, y - 0.2, y - 0.06, d, d + 0.08, true); p.limb('#cfcfc9', [x, y - 0.12, d + 0.06], [x - s * 0.02, y + 0.05, d + 0.2], 0.02, 0.02, 6); const q = new Part(); q.box('#e6e6e2', -0.05, 0.05, -0.04, 0.06, -0.12, 0.2, true); q.box('#22262a', -0.04, 0.04, -0.03, 0.045, 0.2, 0.205); q.box('#e6e6e2', -0.06, 0.06, 0.06, 0.075, -0.13, 0.25, true); p.add(q, x - s * 0.02, y + 0.08, d + 0.24, s * 1.0); }
  p.box('#b9bcbc', xs[9] + 0.9, xs[9] + 1.12, 1.0, 1.7, z + 0.02, z + 0.05, true); p.ball('#4a4c4d', [xs[9] + 0.94, 1.35, z + 0.055], 0.012, 5);
  // downpipes at the ends and beside the entrance bay
  for (const x of [0.16, xs[LAST] + STEP * 0.45 - 0.14, 32.2]) { const d = x > 31 ? z : 0; p.curve(() => { p.lathe('#c6c6c0', [[0.05, 5.6], [0.05, 20]], x, d + 0.12, 8); p.limb('#c6c6c0', [x, 20, d + 0.12], [x, 20.95, d + 0.62], 0.05, 0.05, 7); }); for (let y = 6.4; y < 20; y += 2.6) p.lathe('#a9a9a3', [[0.052, y], [0.068, y + 0.01], [0.068, y + 0.06], [0.052, y + 0.07]], x, d + 0.12, 8); }
}

/** street lantern of old form on a scrolled arm */
function lantern(p: Part, x: number, y: number, z: number) {
  p.box(IRON, x - 0.045, x + 0.045, y - 0.42, y + 0.02, z, z + 0.03, true); p.limb(IRON, [x, y - 0.05, z + 0.02], [x, y - 0.05, z + 0.62], 0.018, 0.018, 6);
  p.detail(0.05, () => { for (const [c, r, t] of [[0.17, 0.12, 1], [0.38, 0.09, -1]]) for (let i = 0; i < 14; i++) { const f = (k: number): V3 => { const a = (k / 14) * Math.PI * 3.2; const e = r * (1 - (k / 14) * 0.75); return [x, y - 0.19 + Math.sin(a) * e, z + c + t * Math.cos(a) * e]; }; p.limb(IRON, f(i), f(i + 1), 0.01, 0.01, 4); } });
  const c = z + 0.62;
  p.lathe(IRON, [[0.02, y - 0.12], [0.05, y - 0.05], [0.03, y], [0.05, y + 0.05], [0.1, y + 0.09], [0.11, y + 0.13]], x, c, 8);
  p.lathe('lamp#f4eccb', [[0.1, y + 0.13], [0.175, y + 0.52]], x, c, 6); for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; p.limb(IRON, [x + Math.sin(a) * 0.102, y + 0.13, c + Math.cos(a) * 0.102], [x + Math.sin(a) * 0.178, y + 0.52, c + Math.cos(a) * 0.178], 0.009, 0.009, 4); }
  p.lathe('metal#4a2f33', [[0.22, y + 0.51], [0.22, y + 0.54], [0.16, y + 0.63], [0.09, y + 0.7], [0.075, y + 0.72], [0.075, y + 0.84], [0.1, y + 0.86], [0.05, y + 0.9], [0.02, y + 0.93], [0.03, y + 0.97], [0, y + 1.05]], x, c, 12);
}
function flag(p: Part, x: number, y: number, s: number) {
  const [a, b]: V3[] = [[x, y, 0.03], [x + s * 0.35, y + 0.35, 1.15]];
  p.limb('#d8d4c8', a, b, 0.016, 0.012, 6); p.box(IRON, x - 0.05, x + 0.05, y - 0.08, y + 0.08, 0, 0.06);
  const at = (u: number, v: number): V3 => { const t = 0.25 + 0.73 * u; const w = Math.sin(u * 8 + v * 3 + s) * 0.05 * v; return [a[0] + (b[0] - a[0]) * t + w, a[1] + (b[1] - a[1]) * t - v * 0.95, a[2] + (b[2] - a[2]) * t - v * 0.12 + w * 0.6]; };
  p.curve(() => { for (let j = 0; j < 8; j++) for (let i = 0; i < 6; i++) { const m = i < 2 || i > 3 ? '#c0282d' : '#f0eeea'; const o = [at(i / 6, j / 8), at((i + 1) / 6, j / 8), at((i + 1) / 6, (j + 1) / 8), at(i / 6, (j + 1) / 8)]; p.quad(m, o[0], o[1], o[2], o[3]); p.quad(m, o[1], o[0], o[3], o[2], 0.93); } });
}

/** ground floor of the end that stands forward: two broad windows, others half under the pavement */
function east(p: Part, len: number) {
  const xs = [1.75, 4.92];
  const r = 0.98;
  const wins = xs.map((x): Win => ({ x, w: r * 2, lo: 0.62, hi: S0 }));
  const low = xs.map((x): Win => ({ x, w: r * 2 - 0.1, lo: -2.3, hi: -1.0 }));
  p.wall(BASE, 0, len, DEEP, -0.4, low, 0, 0.36); p.wall(BASE, 0, len, -0.4, 0, [], 0, 0.1); p.wall(WHITE, 0, len, 0, S0, wins, 0, 0.36); p.wall(WHITE, 0, len, S0, F0, xs.map((x) => ({ x, w: r * 2, lo: S1, hi: S1 + r, arch: true })), 0, 0.36);
  for (const x of xs) { arch(p, x, r, 1.46, 25, 0); p.pane({ x, w: r * 2, lo: 0.62, hi: S0 }, -0.36, WOOD, 4, 3, 0.08, BLIND); p.box(LEAD, x - r - 0.05, x + r + 0.05, 0.58, 0.62, -0.3, 0.09); p.pane({ x, w: r * 2 - 0.1, lo: -2.3, hi: -1.0 }, -0.36, WOOD, 3, 2, 0.08, '#39423e'); }
  const cuts = [0, xs[0] - r, xs[0] + r, xs[1] - r, xs[1] + r, len];
  for (let i = 0; i < 6; i += 2) { courses(p, cuts[i], cuts[i + 1], 0.02, 0); p.box(BASE, cuts[i], cuts[i + 1], DEEP, 0, 0, 0.045, true); }
  p.box(WHITE, 0, len, S0, S1, 0, 0.06, true); p.box(GROOVE, 0, len, -0.02, 0.012, 0, 0.012);
  p.box('#e4e4df', xs[0] + 0.3, xs[0] + 0.66, S1 + 0.1, S1 + 0.42, -0.3, -0.12, true); p.arc('#2a2c2d', xs[0] + 0.48, S1 + 0.26, 0.03, 0.13, -0.12, -0.115, 0, Math.PI * 2, 18);
}

/** four storeys over the cornice */
function storeys(p: Part, x0: number, x1: number, xs: number[], main: boolean) {
  const w = main ? 1.08 : 1.75;
  const z = (x: number) => (main && x > xs[LAST] + STEP * 0.45 ? 0.07 : 0);
  const j = main ? xs[LAST] + STEP * 0.45 : x1;
  const rows: Win[][] = [[5.66, 7.86], [9.46, 11.56], [13.1, 15.05], [16.95, 18.55]].map(([lo, hi]) => xs.map((x) => ({ x, w, lo, hi })));
  const spans = main ? [[x0, j], [j, x1]] : [[x0, x1]];
  for (const [a, b] of spans) for (const [k, [y0, y1]] of [[TOP, 8.9], [8.9, 12.6], [12.6, 16.4], [16.4, EAVE]].entries()) p.wall(WHITE, a, b, y0, y1, rows[k].filter((o) => o.x > a && o.x < b), z((a + b) / 2), 0.2);
  if (main) p.box(WHITE, j - 0.02, j, TOP, EAVE - 0.4, 0, 0.07, true);
  xs.forEach((x, i) => {
    const d = z(x);
    const all = rows.map((r) => r[i]);
    all.forEach((o, k) => { if (main) sash(p, o, d - 0.17, o.lo + (o.hi - o.lo) * 0.66, k === 3 ? [1, 1] : [2, 1], FRAME); else { for (const s of [-1, 1]) sash(p, { ...o, x: x + s * w * 0.25, w: w / 2 }, d - 0.17, o.lo + (o.hi - o.lo) * 0.66, k === 3 ? [1, 1] : [2, 1], FRAME); p.box(FRAME, x - 0.05, x + 0.05, o.lo, o.hi, d - 0.17, d - 0.02); } });
    const [l, r] = [x - w / 2, x + w / 2];
    const band = (o: Win, t: number) => { for (const [a, b, e, f] of [[l - t, l, o.lo, o.hi + t], [r, r + t, o.lo, o.hi + t], [l, r, o.hi, o.hi + t]]) p.box(TRIM, a, b, e, f, d, d + 0.04); for (const [a, b, e, f] of [[l - t, l - t + 0.05, o.lo, o.hi + t], [r + t - 0.05, r + t, o.lo, o.hi + t], [l - t, r + t, o.hi + t - 0.05, o.hi + t]]) p.box(TRIM, a, b, e, f, d + 0.04, d + 0.07); };
    const sill = (o: Win, out: number, e: number) => { p.run([[l - e, d], [r + e, d]], [[0, o.lo - 0.16], [out * 0.5, o.lo - 0.14], [out * 0.8, o.lo - 0.08], [out, o.lo - 0.05], [out, o.lo - 0.02]], TRIM); p.box(LEAD, l - e - out, r + e + out, o.lo - 0.02, o.lo + 0.005, d - 0.05, d + out + 0.03); };
    // first storey: gable over a frieze
    const [a, b, c, e] = all;
    band(a, 0.17); p.box(LEAD, l - 0.05, r + 0.05, a.lo - 0.03, a.lo, d - 0.05, d + 0.08);
    const g = w / 2 + 0.26;
    p.box(TRIM, x - g + 0.04, x + g - 0.04, a.hi + 0.17, a.hi + 0.42, d, d + 0.05);
    p.run([[x - g, d], [x + g, d]], [[0.05, a.hi + 0.4], [0.1, a.hi + 0.42], [0.14, a.hi + 0.48], [0.26, a.hi + 0.5], [0.28, a.hi + 0.57]], TRIM);
    if (main) {
      const h = 0.36; const y = a.hi + 0.57;
      p.tri('#a9a79f', [x - g, y, d + 0.08], [x + g, y, d + 0.08], [x, y + h, d + 0.08]);
      const o: Pt2[] = [[-g - 0.28, 0], [0, h + 0.05], [g + 0.28, 0]];
      crest(p, TRIM, x, y - 0.03, o, d, 0.26, 0.09); crest(p, LEAD, x, y + 0.06, o, d, 0.3, 0.025);
    } else p.box(LEAD, x - g - 0.3, x + g + 0.3, a.hi + 0.57, a.hi + 0.6, d, d + 0.31);
    // second storey: sill on two small brackets, straight hood
    sill(b, 0.22, 0.2); band(b, 0.16);
    for (const s of [-1, 1]) scroll(p, TRIM, x + s * (w / 2 + 0.02), b.lo - 0.58, b.lo - 0.15, d, 0.17, 0.1);
    p.box(TRIM, x - g + 0.04, x + g - 0.04, b.hi + 0.16, b.hi + 0.34, d, d + 0.05);
    p.run([[x - g, d], [x + g, d]], [[0.05, b.hi + 0.32], [0.09, b.hi + 0.35], [0.12, b.hi + 0.42], [0.25, b.hi + 0.45], [0.28, b.hi + 0.54]], TRIM); p.box(LEAD, x - g - 0.3, x + g + 0.3, b.hi + 0.54, b.hi + 0.57, d, d + 0.31);
    // third storey: blind arch with leaves over the window
    p.box(LEAD, l - 0.12, r + 0.12, c.lo - 0.04, c.lo, d - 0.05, d + 0.12);
    const R = w / 2;
    const n = 14;
    const f = main ? 1 : 0.55;
    for (let k = 0; k < n; k++) { const [u, v] = [k, k + 1].map((t): Pt2 => [x + Math.cos((Math.PI * t) / n) * (R + 0.06), c.hi + 0.06 + Math.sin((Math.PI * t) / n) * (R + 0.06) * f]); p.quad('#a3a19a', [x, c.hi + 0.06, d + 0.006], [...u, d + 0.006], [...v, d + 0.006], [x, c.hi + 0.06, d + 0.006]); p.limb(TRIM, [...u, d + 0.01], [...v, d + 0.01], 0.03, 0.03, 5); }
    p.box(TRIM, l - 0.06, r + 0.06, c.hi, c.hi + 0.07, d, d + 0.05);
    p.detail(0.06, () => { for (let k = 0; k < 7; k++) { const t = ((k - 3) / 3) * 1.25; const l = R * 0.88 * (1 - Math.abs(t) * 0.06); leaf(p, TRIM, [x + Math.sin(t) * R * 0.16, c.hi + 0.1], [x + Math.sin(t) * l, c.hi + 0.1 + Math.cos(t) * l * f], R * 0.12, d + 0.01, 0.045); } rosette(p, TRIM, x, c.hi + 0.14, d + 0.02, 0.08, 0.05); });
    // top storey: narrow frame and sill
    for (const [m, o, s, t] of [[l - 0.09, l, e.lo, e.hi + 0.09], [r, r + 0.09, e.lo, e.hi + 0.09], [l, r, e.hi, e.hi + 0.09]]) p.box(TRIM, m, o, s, t, d, d + 0.03);
    p.box(LEAD, l - 0.14, r + 0.14, e.lo - 0.04, e.lo, d - 0.05, d + 0.12);
  });
}
