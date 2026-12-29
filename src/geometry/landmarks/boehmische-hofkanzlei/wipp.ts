import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { crest, crownedShield, foliage } from '../../heroes/edgeKit';
import { leaf as blade, scroll, scrollwork, smooth, strip, swag, volute } from '../../heroes/palaceKit';
import { mask, rosette } from '../../heroes/ringOrnament';
import { architrave, BASE, banded, FOOT, GOLD, IRON, LEAD, lesene, low, PINK, pipe, sash, tall, top, TOP, TRIM, turnIn, UPPER } from './parts';
import { gable, parapet } from './fronts';
import { length, WIPP } from './plan';
import { eagle } from './portal';

/**
 * Main front towards Wipplingerstraße, Fischer von Erlach's projection and Gerl's copy of it. Measured with a solved camera in the photograph by corno.fulgur75
 * (Flickr, CC BY 2.0) that is titled "Wien - Altes Rathaus". Atlantes, statues on the pedestals and genii beside the arms are listed in sculptures.json.
 */
const ACROSS = 24.25;
const COPY = 59.45;
const SIDE = 3.75;
const FACE = '#ebe8e0';

/** straight-sided gable with level ends, or the angular one that rises in two steps */
function roofHood(p: Part, x: number, z: number, stepped: boolean) {
  const o: Pt2[] = stepped ? [[-1.16, 0], [-0.92, 0], [-0.52, 0.34], [-0.3, 0.34], [0, 0.58], [0.3, 0.34], [0.52, 0.34], [0.92, 0], [1.16, 0]] : [[-1.16, 0], [-0.94, 0], [0, 0.56], [0.94, 0], [1.16, 0]];
  crest(p, TRIM, x, 11.36, o, z, 0.22, 0.09, TRIM);
  crest(p, TRIM, x, 11.45, o, z, 0.34, 0.09);
  crest(p, LEAD, x, 11.54, o, z, 0.37, 0.025);
  p.box(TRIM, x - 0.94, x + 0.94, 11.3, 11.36, z, z + 0.16);
  p.box(TRIM, x - 0.82, x + 0.82, 10.84, 11.3, z, z + 0.06);
  if (stepped) p.detail(0.1, () => { p.ball(TRIM, [x, 11.62, z + 0.06], [0.14, 0.16, 0.06], 8); for (const s of [-1, 1] as const) volute(p, TRIM, x + s * 0.24, 11.55, z + 0.02, 0.09, s, 0.06, 1.4); });
}

/** office window of the mezzanine: moulded frame with small brackets, heavy sill on two consoles, a rolled scroll below */
function office(p: Part, x: number, z: number): Win {
  const w: Win = { x, w: 1.36, lo: 3.66, hi: 5.86 };
  p.surround(TRIM, w, z, 0.24, 0.09, 0);
  for (const s of [-1, 1]) { p.box(TRIM, x + s * 1.02 - 0.1, x + s * 1.02 + 0.1, 4.6, 5.98, z, z + 0.055); scroll(p, TRIM, x + s * 1.02, 4.9, 5.3, z, 0.12, 0.16); }
  p.box(TRIM, x - 1.22, x + 1.22, 3.5, 3.58, z, z + 0.26); p.box(LEAD, x - 1.25, x + 1.25, 3.58, 3.66, z - 0.02, z + 0.3);
  p.box(TRIM, x - 1.1, x + 1.1, 3.42, 3.5, z, z + 0.16);
  for (const s of [-1, 1]) { scroll(p, TRIM, x + s * 0.92, 3.0, 3.42, z, 0.2, 0.26); p.detail(0.06, () => { for (let i = 0; i < 3; i++) p.ball(TRIM, [x + s * 0.92, 2.94 - i * 0.07, z + 0.05], 0.035 - i * 0.006, 5); }); }
  p.box(TRIM, x - 0.75, x + 0.75, 2.56, 3.42, z, z + 0.05);
  // roll with its ends curled, lying over the ground-floor window
  p.curve(() => p.limb(TRIM, [x - 0.36, 2.74, z + 0.1], [x + 0.36, 2.74, z + 0.1], 0.1, 0.1, 10));
  for (const s of [-1, 1] as const) p.detail(0.1, () => { volute(p, TRIM, x + s * 0.42, 2.76, z + 0.05, 0.13, s, 0.09, 1.5); });
  p.detail(0.08, () => { for (const t of [-1, 1]) strip(p, TRIM, smooth([[t * 0.5, 2.7], [t * 0.72, 2.66], [t * 0.86, 2.8], [t * 0.95, 2.74]], 4).map(([u, v]): Pt2 => [x + u, v]), new Array(13).fill(0.07), z + 0.05, 0.05); });
  sash(p, w, z - 0.24, 4.78, 2);
  return w;
}

function wing(p: Part, x0: number, x1: number, z: number, xs: number[]) {
  const holes = xs.flatMap((x) => [low(p, x, z), office(p, x, z)]);
  banded(p, x0, x1, z, holes);
  p.wall(PINK, x0, x1, 6.1, 12.9, xs.map((x) => tall(p, x, z)), z, 0.3);
  p.wall(PINK, x0, x1, 12.9, 16.9, xs.map((x) => top(p, x, z, true)), z, 0.28);
  xs.forEach((x, i) => roofHood(p, x, z, i % 2 === 1));
  // sill line and swept feet of the aprons
  p.box(TRIM, x0, x1, 7.5, 7.57, z, z + 0.045);
  for (const x of xs) for (const s of [-1, 1]) p.prism(TRIM, (s > 0 ? [[1, 6.74], [1.3, 6.74], [1.1, 7.0], [1, 7.3]] : [[-1.3, 6.74], [-1, 6.74], [-1, 7.3], [-1.1, 7.0]]).map(([u, v]): Pt2 => [x + u, v]), z, z + 0.05);
  architrave(p, [[x0, z], [x1, z]]);
}

/** tapering pier behind an atlas, with the piece of entablature it carries */
function pier(p: Part, x: number, z: number) {
  p.box('#d3d0c7', x - 0.62, x + 0.62, FOOT, 0.7, z, z + 0.42);
  p.box(BASE, x - 0.56, x + 0.56, 0.7, 0.86, z, z + 0.36);
  const at = (y: number, w: number, d: number): V3[] => [[x - w, y, z], [x - w, y, z + d], [x + w, y, z + d], [x + w, y, z]];
  const r = [at(0.86, 0.42, 0.26), at(3.62, 0.55, 0.42)];
  for (let i = 0; i < 3; i++) p.quad(BASE, r[0][i], r[0][i + 1], r[1][i + 1], r[1][i]);
  p.box(BASE, x - 0.52, x + 0.52, 3.62, 5.82, z, z + 0.4);
  // impost at the height of the small cornice, broken by the drapery of the figure
  p.run([[x - 0.56, z], [x - 0.56, z + 0.42], [x + 0.56, z + 0.42], [x + 0.56, z]], [[0, 3.62], [0.05, 3.66], [0.08, 3.76], [0.16, 3.82], [0.16, 3.9], [0, 3.96]], TRIM);
  for (const s of [-1, 1] as const) volute(p, TRIM, x + s * 0.4, 5.72, z + 0.34, 0.17, s === 1 ? -1 : 1, 0.2, 1.7);
  p.detail(0.1, () => { for (const u of [-0.2, 0, 0.2]) p.ball(TRIM, [x + u, 5.7, z + 0.44], [0.08, 0.1, 0.06], 7); });
  p.box(TRIM, x - 0.6, x + 0.6, 5.86, 5.96, z, z + 0.56);
  // pedestal over it
  p.box(TRIM, x - 0.44, x + 0.44, 6.9, 7.62, z, z + 1.02);
  p.run([[x - 0.44, z], [x - 0.44, z + 1.02], [x + 0.44, z + 1.02], [x + 0.44, z]], [[0, 7.5], [0.05, 7.54], [0.1, 7.6], [0.1, 7.66], [0, 7.68]], TRIM);
  p.box(TRIM, x - 0.52, x + 0.52, 7.62, 7.67, z + 0.3, z + 1.08);
}

/** giant pilaster with a leafy capital under hanging garlands */
function giant(p: Part, x: number, z: number) {
  const w = 0.5;
  p.box(FACE, x - w - 0.1, x + w + 0.1, UPPER, 7.75, z, z + 0.2);
  p.box(FACE, x - w - 0.14, x + w + 0.14, 7.68, 7.78, z, z + 0.25);
  p.run([[x - w, z], [x - w, z + 0.16], [x + w, z + 0.16], [x + w, z]], [[0.1, 7.78], [0.11, 7.86], [0.07, 7.92], [0.04, 7.95], [0.08, 8.0], [0.06, 8.07], [0, 8.12]], FACE);
  p.box(FACE, x - w, x + w, 8.1, 15.0, z, z + 0.16);
  p.detail(0.04, () => { for (const s of [-1, 1]) p.box(FACE, x + s * 0.36 - 0.015, x + s * 0.36 + 0.015, 8.35, 14.8, z + 0.16, z + 0.18); });
  p.box(TRIM, x - w - 0.03, x + w + 0.03, 15.0, 15.07, z, z + 0.2);
  p.prism(TRIM, [[x - w, 15.07], [x + w, 15.07], [x + w + 0.08, 15.75], [x - w - 0.08, 15.75]], z, z + 0.18);
  p.detail(0.14, () => {
    for (const u of [-0.36, -0.12, 0.12, 0.36]) { const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.26, 0.36, 0.12); p.add(q, x + u, 15.08, z + 0.17); }
    for (const u of [-0.24, 0, 0.24]) { const q = new Part(); blade(q, TRIM, 0, 0, 0, 0.24, 0.34, 0.14); p.add(q, x + u, 15.32, z + 0.18); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ball(TRIM, [x + s * (0.5 - i * 0.02), 15.42 - i * 0.12, z + 0.24], 0.07 - i * 0.01, 6);
  });
  for (const s of [-1, 1] as const) volute(p, TRIM, x + s * 0.46, 15.66, z + 0.1, 0.19, s === 1 ? -1 : 1, 0.24, 1.8);
  p.ball(TRIM, [x, 15.72, z + 0.28], [0.1, 0.12, 0.08], 7);
  p.box(TRIM, x - 0.68, x + 0.68, 15.8, 15.92, z, z + 0.36);
}

/** tall window with a flat curved head */
function noble(p: Part, x: number, z: number): Win {
  const w: Win = { x, w: 1.46, lo: 7.72, hi: 11.1 };
  const n = 12;
  const arc = (r: number, y: number, h: number): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const u = -1 + (2 * i) / n; return [x + u * r, y + h * (1 - u * u)]; });
  const [a, b] = [arc(0.73, 10.8, 0.3), arc(1.0, 10.86, 0.52)];
  for (let i = 0; i < n; i++) {
    p.quad(PINK, [...a[i], z - 0.3], [...a[i + 1], z - 0.3], [a[i + 1][0], 11.1, z - 0.3 + 0.001], [a[i][0], 11.1, z - 0.3 + 0.001]);
    p.quad(TRIM, [...a[i], z + 0.06], [...a[i + 1], z + 0.06], [...b[i + 1], z + 0.06], [...b[i], z + 0.06]);
    p.quad(TRIM, [...a[i], z - 0.3], [...a[i + 1], z - 0.3], [...a[i + 1], z + 0.06], [...a[i], z + 0.06], 0.78);
    p.quad(TRIM, [...b[i], z + 0.06], [...b[i + 1], z + 0.06], [...b[i + 1], z], [...b[i], z]);
  }
  for (const s of [-1, 1]) { p.box(TRIM, x + s * 0.865 - 0.135, x + s * 0.865 + 0.135, 7.72, 10.87, z, z + 0.06); p.box(TRIM, x + s * 0.94 - 0.05, x + s * 0.94 + 0.05, 7.72, 10.87, z + 0.06, z + 0.11); }
  strip(p, TRIM, arc(0.95, 10.87, 0.5), new Array(n + 1).fill(0.1), z + 0.05, 0.07);
  p.box(LEAD, x - 1.12, x + 1.12, 7.6, 7.72, z - 0.02, z + 0.24); p.box(TRIM, x - 1.06, x + 1.06, 7.46, 7.6, z, z + 0.17);
  p.box(TRIM, x - 1, x + 1, UPPER, 7.46, z, z + 0.05);
  sash(p, { ...w, hi: 11.12 }, z - 0.28, 9.4, 2);
  // brackets that carry the hood
  for (const s of [-1, 1]) { scroll(p, TRIM, x + s * 1.18, 10.95, 11.55, z, 0.34, 0.24); p.detail(0.08, () => { for (let i = 0; i < 4; i++) p.ball(TRIM, [x + s * 1.18, 10.86 - i * 0.11, z + 0.06], [0.07 - i * 0.012, 0.07, 0.05], 5); }); }
  return w;
}

/** hood that swings down in the middle under gilt arms; the great one has a crown and scrolls for its genii */
function armsHood(p: Part, x: number, z: number, great: boolean) {
  const k = great ? 1.22 : 1;
  const base = great ? 11.62 : 11.55;
  for (const s of [-1, 1] as const) {
    const o = smooth([[1.42, 0.12], [1.12, 0.12], [0.92, 0.02], [0.72, -0.2], [0.5, -0.3]], 4).map(([u, v]): Pt2 => [s * u * k, v]);
    const q = s > 0 ? [...o].reverse() : o;
    crest(p, TRIM, x, base, q, z, 0.42, 0.1); crest(p, TRIM, x, base + 0.1, q, z, 0.54, 0.09); crest(p, LEAD, x, base + 0.19, q, z, 0.57, 0.03);
    p.quad(LEAD, [x + s * 0.9 * k, base + 0.2, z + 0.5], [x + s * 1.42 * k, base + 0.34, z + 0.5], [x + s * 1.42 * k, base + 0.52, z], [x + s * 0.9 * k, base + 0.5, z]);
    volute(p, TRIM, x + s * 0.62 * k, base + 0.52, z + 0.1, 0.26 * k, s, 0.3, 1.8);
    volute(p, TRIM, x + s * 0.36 * k, base - 0.36, z + 0.2, 0.17 * k, s === 1 ? -1 : 1, 0.24, 1.6);
  }
  const h = great ? 2.0 : 1.75;
  crownedShield(p, TRIM, x, base - 0.55, z + 0.32, h, GOLD);
  p.ball(GOLD, [x, base - 0.55 + h * 0.37, z + 0.32 + h * 0.08], [h * 0.165, h * 0.25, h * 0.095], 16);
  // charges beaten in low relief
  p.detail(0.06, () => { const [c, y, f] = [x, base - 0.55 + h * 0.37, z + 0.32 + h * 0.175]; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.limb(GOLD, [c + s * 0.03 * h, y + 0.02 * h - i * 0.02 * h, f - 0.01], [c + s * 0.12 * h, y + (0.09 - i * 0.045) * h, f - 0.05], 0.018 * h, 0.006 * h, 5); p.ball(GOLD, [c, y, f], [0.035 * h, 0.09 * h, 0.03], 7); });
  if (!great) return;
  // the crown above, open hoops and pearls; scroll seats at both sides
  p.lathe(GOLD, [[0.32, base + 1.5], [0.36, base + 1.53], [0.36, base + 1.65], [0.33, base + 1.67]], x, z + 0.42, 18);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const at = (r: number, y: number): V3 => [x + Math.sin(a) * r, y, z + 0.42 + Math.cos(a) * r]; p.curve(() => { for (const [r0, y0, r1, y1] of [[0.34, 1.65, 0.42, 1.85], [0.42, 1.85, 0.3, 2.05], [0.3, 2.05, 0, 2.1]]) p.limb(GOLD, at(r0, base + y0), at(r1, base + y1), 0.035, 0.03, 6); }); p.ball(GOLD, at(0.36, base + 1.73), 0.045, 6); }
  p.ball(GOLD, [x, base + 2.18, z + 0.42], 0.09, 8); p.box(GOLD, x - 0.015, x + 0.015, base + 2.24, base + 2.42, z + 0.405, z + 0.435, true); p.box(GOLD, x - 0.06, x + 0.06, base + 2.33, base + 2.36, z + 0.405, z + 0.435, true);
  p.box(TRIM, x - 0.42, x + 0.42, base + 1.2, base + 1.5, z, z + 0.5);
  foliage(p, TRIM, x, base - 0.78, 1.3, 0.5, z + 0.3);
}

/** top window in a frame of shells and hanging fruit */
function crowned(p: Part, x: number, z: number): Win {
  const w: Win = { x, w: 1.3, lo: 14.0, hi: 15.36 };
  p.surround(TRIM, w, z, 0.2, 0.09, 0.1);
  for (const s of [-1, 1] as const) { volute(p, TRIM, x + s * 0.92, 15.3, z + 0.03, 0.14, s, 0.12, 1.6); p.detail(0.09, () => { for (let i = 0; i < 6; i++) p.ball(TRIM, [x + s * 0.95, 15.1 - i * 0.13, z + 0.06], [0.075 - i * 0.008, 0.08, 0.05], 5); }); }
  mask(p, TRIM, x, 15.6, z + 0.07, 0.36);
  p.detail(0.1, () => { for (const s of [-1, 1]) swag(p, TRIM, s > 0 ? x + 0.18 : x - 0.8, s > 0 ? x + 0.8 : x - 0.18, 15.64, z + 0.05, 0.12, 0.07, 3); });
  p.prism(TRIM, smooth([[-0.95, 13.86], [-0.7, 13.66], [-0.3, 13.62], [0, 13.52], [0.3, 13.62], [0.7, 13.66], [0.95, 13.86]], 3).map(([u, v]): Pt2 => [x + u, v]), z, z + 0.05);
  sash(p, w, z - 0.24, 14.9);
  return w;
}

/** wrought balcony: a grille that swells forward, scrolls with gilt leaves, a broad handrail */
function balcony(p: Part, x: number, z: number) {
  const [hw, d, y0, y1] = [1.42, 1.15, 6.98, 7.95];
  const path: Pt2[] = [[-hw, z], [-hw, z + d - 0.35], [-hw + 0.3, z + d], [hw - 0.3, z + d], [hw, z + d - 0.35], [hw, z]].map(([u, v]): Pt2 => [x + u, v]);
  for (const [y, h, o] of [[y0, 0.05, 0], [y0 + 0.16, 0.03, 0.03], [y1, 0.06, 0]]) p.run(path, [[o - 0.02, y], [o + 0.03, y], [o + 0.03, y + h], [o - 0.02, y + h]], IRON);
  p.detail(0.05, () => {
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]];
      p.on(a, b, (q, l) => {
        const n = Math.max(1, Math.round(l / 0.42));
        scrollwork(q, IRON, 0.02, l - 0.02, y0 + 0.2, y1 - 0.05, 0.03, 0.36);
        for (let k = 0; k <= n; k++) { const u = (k * l) / n; const o: V3[] = Array.from({ length: 8 }, (_, j): V3 => [u, y0 + 0.05 + (j / 7) * (y1 - y0 - 0.05), 0.13 * Math.sin(Math.min(1, j / 5) * Math.PI)]); q.curve(() => { for (let j = 0; j < 7; j++) q.limb(IRON, o[j], o[j + 1], 0.012, 0.012, 4); }); }
        for (let k = 0; k < n; k++) { const u = ((k + 0.5) * l) / n; for (const [v, s] of [[0.3, 0.16], [0.62, 0.13]]) { const g = new Part(); blade(g, GOLD, 0, 0, 0, s * 0.7, s, 0.05); q.add(g, u, y0 + v, 0.05); } }
      });
    }
  });
}

/** round-arched door between the inner piers, eagle in its fanlight, console with a head as keystone */
const GATE: Win = { x: 0, w: 2.5, lo: FOOT, hi: 5.1, arch: true };
function gate(p: Part, x: number, z: number) {
  const g = { ...GATE, x };
  p.surround(TRIM, { ...g, lo: 0.8 }, z, 0.3, 0.14, 0);
  for (const s of [-1, 1]) { p.box('#d3d0c7', x + s * 1.42 - 0.18, x + s * 1.42 + 0.18, FOOT, 0.8, z, z + 0.2); p.box(TRIM, x + s * 1.42 - 0.22, x + s * 1.42 + 0.22, 3.72, 3.92, z, z + 0.24); }
  const [w, d] = [1.25, z - 0.5];
  const WOOD = '#46301f', DARK = '#332217';
  p.box(DARK, x - w, x + w, FOOT, 3.7, d - 0.1, d);
  for (const s of [-1, 1]) for (const [a, b, c, e, t, m] of [[0.03, 1.2, 0.05, 0.75, 0.06, WOOD], [0.14, 1.08, 0.16, 0.64, 0.1, WOOD], [0.03, 1.2, 0.85, 2.6, 0.06, WOOD], [0.16, 1.06, 1.0, 2.44, 0.1, WOOD], [0.28, 0.94, 1.14, 2.3, 0.125, DARK], [0.03, 1.2, 2.7, 3.62, 0.06, WOOD], [0.16, 1.06, 2.82, 3.5, 0.1, WOOD]] as Array<[number, number, number, number, number, string]>) p.box(m, x + (s > 0 ? a : -b), x + (s > 0 ? b : -a), c, e, d, d + t);
  p.ball(GOLD, [x + 0.12, 1.25, d + 0.12], 0.045, 8);
  p.box(WOOD, x - w, x + w, 3.7, 3.88, d - 0.1, d + 0.14);
  const n = 18;
  for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k): Pt2 => [x - Math.cos((Math.PI * k) / n) * w, 3.86 + Math.sin((Math.PI * k) / n) * 1.24]); p.quad('#1c2123', [a[0], 3.86, d - 0.1], [b[0], 3.86, d - 0.1], [...b, d - 0.1], [...a, d - 0.1]); }
  p.detail(0.05, () => { for (let i = 1; i < 8; i++) { const a = (Math.PI * i) / 8; p.limb(IRON, [x + Math.cos(a) * 0.3, 3.9 + Math.sin(a) * 0.3, d], [x + Math.cos(a) * 1.2, 3.88 + Math.sin(a) * 1.18, d], 0.014, 0.014, 4); } for (const r of [0.32, 0.8]) p.arc(IRON, x, 3.88, r, r + 0.03, d - 0.01, d + 0.015, 0, Math.PI, 16); });
  const q = new Part(); eagle(q, 0, 0, 1.2); p.add(q, x, 3.88, d + 0.06);
  scroll(p, TRIM, x, 4.95, 5.85, z, 0.62, 0.6);
  mask(p, TRIM, x, 5.5, z + 0.5, 0.5);
  for (const s of [-1, 1]) { foliage(p, TRIM, x + s * 0.92, 5.42, 0.95, 0.55, z + 0.02); }
}

/** window beside the door: small one over a keystone between two scrolls, garlands with a mask above */
function flank(p: Part, x: number, z: number): Win[] {
  const a: Win = { x, w: 1.5, lo: 0.95, hi: 2.62 };
  const b: Win = { x, w: 1.42, lo: 4.12, hi: 5.42 };
  p.surround(TRIM, a, z, 0.22, 0.08, 0.14); p.pane(a, z - 0.24, '#e7e5de', 2, 3, 0.07);
  p.detail(0.035, () => { for (let i = 0; i < 8; i++) p.box(IRON, x - 0.7 + i * 0.2 - 0.011, x - 0.7 + i * 0.2 + 0.011, 0.97, 2.6, z - 0.1, z - 0.078); for (const y of [1.3, 1.75, 2.2]) p.box(IRON, x - 0.75, x + 0.75, y - 0.011, y + 0.011, z - 0.09, z - 0.07); });
  p.prism(TRIM, [[x - 0.26, 2.7], [x + 0.26, 2.7], [x + 0.36, 3.6], [x - 0.36, 3.6]], z, z + 0.18);
  for (const s of [-1, 1] as const) { volute(p, TRIM, x + s * 0.62, 3.34, z, 0.2, s, 0.12, 1.6); strip(p, TRIM, smooth([[0.62, 3.14], [0.9, 3.1], [1.02, 2.96], [0.96, 2.84]], 4).map(([u, v]): Pt2 => [x + s * u, v]), new Array(13).fill(0.1), z, 0.1); }
  p.surround(TRIM, b, z, 0.2, 0.08, 0); sash(p, b, z - 0.24, 4.95, 2);
  mask(p, TRIM, x, 5.72, z + 0.06, 0.36);
  for (const s of [-1, 1]) { swag(p, TRIM, s > 0 ? x + 0.18 : x - 0.92, s > 0 ? x + 0.92 : x - 0.18, 5.8, z + 0.05, 0.16, 0.09, 4); p.detail(0.1, () => { for (let i = 0; i < 5; i++) rosette(p, TRIM, x + s * 0.95, 5.66 - i * 0.14, z + 0.05, 0.1 - i * 0.01, 0.07); }); }
  return [a, b];
}

function projection(p: Part, x0: number, x1: number, c: number, z: number) {
  const xs = [c - SIDE, c, c + SIDE];
  const piers = [c - SIDE - 2.4, c - 1.85, c + 1.85, c + SIDE + 2.4];
  const [l, r] = [flank(p, xs[0], z), flank(p, xs[2], z)];
  // the lower storey is smooth here
  const g = { ...GATE, x: c };
  p.wall(BASE, x0, x1, FOOT, 3.4, [l[0], { ...g, hi: 3.4, arch: false }, r[0]], z, 0.3);
  p.wall(BASE, x0, x1, 3.4, 6.1, [l[1], { ...g, lo: 3.4 }, r[1]], z, 0.3);
  for (const s of [-1, 1]) for (const k of [0, 1]) if (k) p.quad(BASE, ...((s > 0 ? [[c + 1.25, FOOT, z - 0.6], [c + 1.25, FOOT, z - 0.28], [c + 1.25, 3.86, z - 0.28], [c + 1.25, 3.86, z - 0.6]] : [[c - 1.25, FOOT, z - 0.28], [c - 1.25, FOOT, z - 0.6], [c - 1.25, 3.86, z - 0.6], [c - 1.25, 3.86, z - 0.28]]) as [V3, V3, V3, V3]), 0.8);
  p.curve(() => { const n = 18; const at = (k: number, d: number): V3 => [c - Math.cos((Math.PI * k) / n) * 1.25, 3.85 + Math.sin((Math.PI * k) / n) * 1.25, d]; for (let i = 0; i < n; i++) p.quad(BASE, at(i, z - 0.6), at(i + 1, z - 0.6), at(i + 1, z - 0.28), at(i, z - 0.28), 0.72); });
  p.box('#d3d0c7', x0, c - 1.6, FOOT, 0.7, z, z + 0.1); p.box('#d3d0c7', c + 1.6, x1, FOOT, 0.7, z, z + 0.1);
  for (const [a, b] of [[x0, xs[0] - 0.95], [xs[2] + 0.95, x1], [xs[0] + 0.95, c - 1.55], [c + 1.55, xs[2] - 0.95]]) p.run([[a, z], [b, z]], [[0, 3.62], [0.05, 3.66], [0.08, 3.76], [0.16, 3.82], [0.16, 3.9], [0, 3.96]], TRIM);
  for (const x of [xs[0], xs[2]]) p.run([[x - 0.95, z], [x + 0.95, z]], [[0, 3.66], [0.1, 3.72], [0.12, 3.86], [0.22, 3.92], [0.22, 4.02], [0, 4.1]], TRIM);
  for (const x of piers) pier(p, x, z);
  gate(p, c, z);
  // entablature that steps out over each pier and carries the balcony between the inner two
  const path: Pt2[] = [[x0, z]];
  for (const [i, x] of piers.entries()) {
    if (i === 2) { path.push([x + 0.62, z + 1.0], [x + 0.62, z + 0.1]); continue; }
    path.push([x - 0.62, z + 0.1], [x - 0.62, i === 1 ? z + 1.0 : z + 0.62]);
    if (i !== 1) path.push([x + 0.62, z + 0.62], [x + 0.62, z + 0.1]);
  }
  path.push([x1, z]);
  path[0] = [x0, z + 0.1]; path[path.length - 1] = [x1, z + 0.1];
  p.run(path, [[-0.1, 5.96], [0, 5.98], [0.03, 6.1], [0.03, 6.26], [0.09, 6.32], [0.12, 6.4], [0.3, 6.46], [0.32, 6.6], [0.4, 6.7], [0.42, 6.8]], TRIM);
  p.run(path, [[0.44, 6.8], [0.44, 6.84], [-0.1, 6.95]], LEAD);
  p.box(TRIM, piers[1] - 0.55, piers[2] + 0.55, 6.0, 6.92, z, z + 1.0);
  for (const x of [piers[0], piers[3]]) p.box(TRIM, x - 0.55, x + 0.55, 6.0, 6.92, z, z + 0.62);
  p.box('#a9a69d', c - 1.4, c + 1.4, 6.92, 6.96, z, z + 1.3);
  balcony(p, c, z + 0.14);
  // storeys behind the giant pilasters
  p.wall(PINK, x0, x1, 6.1, 12.9, xs.map((x) => noble(p, x, z)), z, 0.3);
  p.wall(PINK, x0, x1, 12.9, 16.9, xs.map((x) => crowned(p, x, z)), z, 0.28);
  xs.forEach((x, i) => armsHood(p, x, z, i === 1));
  for (const x of piers) giant(p, x, z);
  p.run([[x0, z], [x1, z]], [[0, 15.9], [0.36, 15.92], [0.36, 16.04], [0.4, 16.06], [0.4, 16.18], [0.46, 16.26], [0.46, 16.32], [0.18, 16.36], [0.18, 16.66]], TRIM);
  // gable with rays of gold round a shield, a pedestal on its top
  gable(p, x0, x1, z, 2.5);
  const y = TOP + 0.95;
  p.detail(0.1, () => { for (let i = 0; i < 26; i++) { const a = (Math.PI * (i + 0.5)) / 26; const l = Math.min((i % 2 ? 1.5 : 2.1), 1.35 / Math.max(0.35, Math.sin(a)) * 0.95); const e: V3 = [c + Math.cos(a) * l * 1.6, y - 0.35 + Math.sin(a) * l * 0.72, z + 0.06]; const lim = TOP + 2.2 - (Math.abs(e[0] - c) / ((x1 - x0) / 2)) * 2.3; if (e[1] < lim) p.limb(GOLD, [c + Math.cos(a) * 0.45, y - 0.35 + Math.sin(a) * 0.4, z + 0.06], e, 0.05, 0.012, 4); } });
  crownedShield(p, TRIM, c, y - 0.75, z + 0.08, 1.3, GOLD); p.ball(GOLD, [c, y - 0.26, z + 0.18], [0.22, 0.32, 0.13], 12);
  for (const s of [-1, 1]) { foliage(p, TRIM, c + s * 1.5, y - 0.45, 1.5, 0.75, z + 0.05); foliage(p, TRIM, c + s * 3.1, y - 0.62, 1.4, 0.5, z + 0.05); }
  p.box(TRIM, c - 0.4, c + 0.4, TOP + 2.3, TOP + 3.0, z - 0.1, z + 0.7, true); p.box(LEAD, c - 0.46, c + 0.46, TOP + 2.95, TOP + 3.03, z - 0.16, z + 0.76, true);
}

export function wipplinger(p: Part) {
  p.on(WIPP.a, WIPP.b, (q) => {
    const st = WIPP.steps;
    const five = (a: number, dir: number) => [15.6, 12.35, 9.05, 5.8, 2.5].map((u) => a + dir * u).sort((m, n) => m - n);
    wing(q, 0, st[0].to, st[0].z, five(0, 1));
    projection(q, st[1].from, st[1].to, ACROSS, st[1].z);
    wing(q, st[2].from, st[2].to, st[2].z, [32.95, 36.5, 40.05, 43.65, 47.2, 50.75]);
    projection(q, st[3].from, st[3].to, COPY, st[3].z);
    wing(q, st[4].from, length(WIPP), st[4].z, five(83.7, -1));
    for (const [x, i] of [[17.15, 0], [31.35, 2], [52.35, 2], [66.55, 4]] as const) pipe(q, x, st[i].z);
    for (const [x, i] of [[0.25, 0], [81.95, 4]] as const) lesene(q, x, 0.5, st[i].z, 16.6);
    // low attic between and beside the gables
    parapet(q, 6.2, 16.6, -0.15, 18.75, 4);
    parapet(q, 32.4, 51.4, -0.1, 18.75, 6, [33, 50.8]);
    parapet(q, 67.4, 78.4, -0.15, 18.75, 4);
  });
}
