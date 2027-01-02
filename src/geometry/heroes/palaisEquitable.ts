import interiors from '../interiors.json';
import type { BuildingRecord, Pt2 } from '../../types';
import { offset, Part, type Mat, type V3, type Win } from './iconicKit';
import { courtWall } from './looshaus';
import { leaf, mask, palmette, relief, rosette, stroke } from './ringOrnament';

/**
 * Palais Equitable, Stock-im-Eisen-Platz 3 (Andreas Streit, 1891).
 * Fronts from reference/streets/heroes/equitable, roof edges and heights from the city's LOD2.1 model,
 * chimneys, dormers and courtyard roofs from the 2025 orthophoto.
 */
const STONE = '#aca198';
const TRIM = '#b8ada2';
const BASE = '#9f8f7f';
const PLINTH = '#7a706a';
const GRANITE = 'granite#a08b85';
const IRON = '#2e3735';
const BRONZE = '#55665c';
const GREEN = '#2f6458';
const NAVY = '#20283a';
const GOLD = 'metal#c39a43';
const SLATE = 'tile#77747a';
const COPPER = 'metal#8dbca8';
const SHEET = 'seam#9ccbb6';
const SCALES = 'scale#82b39f';

const BALCONY = 12.6;
const BAND = 21.75;
const EAVES = 26.2;
const TOP = 30.9;

interface Bay {
  x: number;
  /** pavilion bay between granite pilasters */
  pav?: boolean;
  hw?: number;
}

function lamp(p: Part, x: number, y: number, z: number) {
  p.lathe(IRON, [[0.13, y], [0.13, y + 0.06], [0.05, y + 0.3], [0.035, y + 1.2], [0.08, y + 1.27]], x, z, 8);
  p.ball('glow#f2efe4', [x, y + 1.41, z], 0.17, 10);
}

/** railing of scrolls with gilt flowers */
function ironwork(p: Part, a: number, b: number, z: number) {
  for (const y of [0.06, 0.9]) p.box(IRON, a, b, BALCONY + y, BALCONY + y + 0.05, z - 0.03, z + 0.03, true);
  const n = Math.max(2, Math.round((b - a) / 0.62 / 2) * 2);
  const w = (b - a) / n;
  for (let i = 0; i <= n; i++) p.box(IRON, a + i * w - 0.015, a + i * w + 0.015, BALCONY + 0.1, BALCONY + 0.9, z - 0.015, z + 0.015);
  for (let i = 0; i < n; i++) {
    const s = i < n / 2 ? 1 : -1;
    const at = (u: number, v: number): Pt2 => [a + (i + 0.5 + s * u) * w, BALCONY + v];
    stroke(p, IRON, [at(-0.1, 0.42), at(-0.02, 0.32), at(-0.2, 0.2), at(-0.4, 0.38), at(-0.22, 0.62), at(0.1, 0.5), at(0.3, 0.36), at(0.42, 0.55), at(0.28, 0.74), at(0.1, 0.72)], 0.05, z, 2);
    if (i % 2) rosette(p, GOLD, a + (i + 0.5) * w, BALCONY + 0.5, z + 0.02, i === Math.floor(n / 2) ? 0.2 : 0.13);
  }
}

/** eagle with spread wings, w wide */
function eagle(p: Part, m: Mat, x: number, y: number, z: number, w: number) {
  const at = (u: number, v: number): Pt2 => [x + u * w, y + v * w];
  for (const s of [-1, 1]) {
    // long feathers, the short ones over their roots, the edge of the wing
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      leaf(p, m, at(s * (0.06 + 0.3 * t), 0.02 + 0.11 * t), at(s * (0.12 + 0.4 * t), -0.17 + 0.2 * t ** 1.5), 0.3, z, 0.05 * w, s * 0.08, true);
      leaf(p, m, at(s * (0.05 + 0.31 * t), 0.06 + 0.1 * t), at(s * (0.09 + 0.33 * t), -0.05 + 0.14 * t), 0.42, z + 0.03 * w, 0.04 * w, 0, true);
    }
    leaf(p, m, at(s * 0.02, 0.05), at(s * 0.44, 0.17), 0.16, z + 0.03 * w, 0.06 * w, s * 0.09);
  }
  for (const u of [-0.07, 0, 0.07]) leaf(p, m, at(u * 0.3, -0.1), at(u, -0.25), 0.4, z, 0.04 * w, 0, true);
  relief(p, m, x, y - 0.02 * w, z, 0.17 * w, 0.3 * w, 6, 8, (u, v) => 0.09 * w * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  relief(p, m, x + 0.012 * w, y + 0.15 * w, z + 0.02 * w, 0.11 * w, 0.11 * w, 6, 6, (u, v) => 0.09 * w * Math.sqrt(Math.max(0, 1 - u * u - v * v)));
  leaf(p, m, at(0.04, 0.16), at(0.1, 0.125), 0.6, z + 0.05 * w, 0.03 * w, 0, true);
}

/** leaves round a capital of radius r */
function leaves(p: Part, m: Mat, x: number, y: number, z: number, r: number, h: number) {
  const q = new Part();
  palmette(q, m, 0, 0, r, r * 1.1, h, r * 0.4, 3);
  for (let i = -2; i <= 2; i++) p.add(q, x, y, z, (i * Math.PI) / 4);
}

function balcony(p: Part, x0: number, x1: number, posts: number[], z = 0, d = 1.15) {
  p.box(TRIM, x0, x1, BALCONY - 0.18, BALCONY, z, z + d + 0.08);
  p.box(STONE, x0 + 0.06, x1 - 0.06, BALCONY - 0.36, BALCONY - 0.18, z, z + d);
  p.dentils(TRIM, x0 + 0.1, x1 - 0.1, BALCONY - 0.95, BALCONY - 0.36, z, z + d * 0.66, 0.95, 0.3);
  for (const x of posts) {
    p.box(TRIM, x - 0.24, x + 0.24, BALCONY, BALCONY + 0.95, z + d - 0.42, z + d + 0.06, true);
    p.box(TRIM, x - 0.3, x + 0.3, BALCONY + 0.95, BALCONY + 1.07, z + d - 0.48, z + d + 0.12, true);
    lamp(p, x, BALCONY + 1.07, z + d - 0.18);
  }
  for (let i = 0; i + 1 < posts.length; i++) {
    const [a, b] = [posts[i] + 0.24, posts[i + 1] - 0.24];
    ironwork(p, a, b, z + d - 0.14);
  }
}

/** hood with scrolls and a crest */
function crest(p: Part, x: number, hw: number, y: number, z = 0, m = TRIM, bronze = false) {
  p.hood(m, x, hw, y, z, 2, 0.4, hw * 0.34);
  for (const s of [-1, 1]) p.box(m, x + s * (hw - 0.14) - 0.1, x + s * (hw - 0.14) + 0.1, y - 0.42, y, z, z + 0.26);
  if (!bronze) return mask(p, m, x, y + hw * 0.48, z + 0.16, hw * 0.7);
  eagle(p, IRON, x, y + hw * 0.62, z + 0.14, hw * 1.7);
  for (const s of [-1, 1]) p.arc(m, x + s * hw * 0.9, y + hw * 0.16, 0.1, 0.2, z, z + 0.32, 0, Math.PI * 2, 12);
}

interface WatchWindow {
  model: number;
  unit: Pt2;
}
function shop(p: Part, w: Win, display?: WatchWindow) {
  if (display) {
    p.shop('watches', w.x - w.w / 2, w.x + w.w / 2, w.lo, 4.3, -0.42, { ...display, frame: NAVY });
    p.box(NAVY, w.x - 0.06, w.x + 0.06, w.lo, 4.3, -0.42, -0.36);
  } else p.pane({ ...w, hi: 4.3 }, -0.42, NAVY, 2, 1, 0.12, '#5a6468');
  p.box(NAVY, w.x - w.w / 2, w.x + w.w / 2, 4.3, 5.05, -0.45, -0.24);
  p.pane({ ...w, lo: 5.05 }, -0.42, NAVY, 1, 1, 0.12, '#667277');
}

/** rusticated shop storey, fascia and mezzanine */
function lower(p: Part, len: number, bays: Bay[], w = 2.35, skip = -1, display?: WatchWindow) {
  const shops = bays.map((b): Win => ({ x: b.x, w, lo: 0.5, hi: 7.1 }));
  p.wall(BASE, 0, len, 0.2, 7.5, shops, 0, 0.45);
  p.courses(BASE, 0, len, 1.25, 7.1, 0, 0.09, 0.62, shops.map((s) => ({ ...s, w: s.w + 0.3 })), 1.4);
  p.courses(PLINTH, 0, len, 0.2, 1.2, 0, 0.17, 1, shops, 0, 0.02);
  shops.forEach((s, i) => i !== skip && shop(p, s, i === shops.length - 1 ? display : undefined));
  p.box(NAVY, 0, len, 7.52, 8.38, 0, 0.18);
  p.box(TRIM, 0, len, 8.38, 8.55, 0, 0.26);
  const mezz = bays.map((b): Win => ({ x: b.x, w, lo: 8.8, hi: 10.95 }));
  p.wall(STONE, 0, len, 7.5, BALCONY, mezz, 0, 0.3);
  p.courses(STONE, 0, len, 8.6, 11.6, 0, 0.06, 0.52, mezz.map((m) => ({ ...m, w: m.w + 1.1 })), 1.2);
  for (const m of mezz) {
    p.pane(m, -0.28, GREEN, 2, 1, 0.1, '#56696a');
    p.flat(GREEN, m.x - w / 2, m.x + w / 2, 9.3, 9.38, -0.23);
    for (const s of [-1, 1]) {
      const c = m.x + s * (w / 2 + 0.3);
      p.box(TRIM, c - 0.2, c + 0.2, 10.4, 11.4, 0, 0.34);
      p.box(TRIM, c - 0.15, c + 0.15, 8.75, 10.4, 0, 0.16);
    }
  }
}

/** bronze relief on the foot of a column or pilaster */
function drum(p: Part, x: number, z: number) {
  mask(p, BRONZE, x, 15.36, z, 0.42);
  for (const y of [14.45, 14.8]) palmette(p, BRONZE, x, y, z, 0.42, 0.42, 0.08, 5);
}

/** Bronze tendrils fixed straight into the rose granite, with granite
 * visible through the scrolls. The lower boss is a convex oval. */
function cartouche(p: Part, x: number, side: number) {
  const z = 0.159;
  for (const y of [14.32, 15.94]) {
    p.box(TRIM, x - 0.34, x + 0.34, y - 0.035, y + 0.035, 0, 0.24, true);
    p.box(BRONZE, x - 0.31, x + 0.31, y + 0.035, y + 0.069, 0, 0.205);
  }
  mask(p, BRONZE, x, 15.63, z, 0.32, side < 0);
  relief(p, BRONZE, x, 14.86, z, 0.335, 0.42, 12, 14, (u, v) => {
    const r = Math.hypot(u, v);
    return r < 1 ? 0.108 * Math.sqrt(1 - r * r) + 0.043 * Math.exp(-((r - 0.82) ** 2) * 180) : 0;
  });
  for (const d of [-1, 1]) {
    const at = (u: number, v: number): Pt2 => [x + d * u, v];
    stroke(p, BRONZE, [at(0, 14.47), at(0.18, 14.58), at(0.24, 14.82), at(0.14, 15.06),
      at(0.07, 15.23), at(0.22, 15.43), at(0.19, 15.65), at(0.12, 15.69)], 0.036, z, 3);
    for (const [a, b, y, h] of [[0.11, 0.26, 14.55, 0.14], [0.18, 0.3, 14.99, 0.14],
      [0.08, 0.265, 15.2, 0.09], [0.15, 0.235, 15.4, 0.24], [0.09, 0, 15.25, 0.18]]) {
      leaf(p, BRONZE, at(a, y), at(b, y + h), 0.44, z, 0.062, d * 0.028, true);
    }
  }
  palmette(p, BRONZE, x, 14.46, z, 0.32, 0.2, 0.06, 5);
}

/** three storeys over the balcony */
function upper(p: Part, len: number, bays: Bay[]) {
  const one = bays.map((b): Win => (b.pav ? { x: b.x, w: 1.3, lo: BALCONY + 0.02, hi: 15.75, arch: true } : { x: b.x, w: 1.2, lo: BALCONY + 0.02, hi: 15.3 }));
  const two = bays.map((b): Win => ({ x: b.x, w: 1.15, lo: 17.6, hi: 19.6 }));
  const three = bays.map((b): Win => ({ x: b.x, w: 1.1, lo: 22.05, hi: 23.75 }));
  p.wall(STONE, 0, len, BALCONY, 17.3, one, 0, 0.32);
  p.wall(STONE, 0, len, 17.3, 21, two, 0, 0.32);
  p.wall(STONE, 0, len, BAND, 25.2, three, 0, 0.32);
  bays.forEach((b, i) => {
    for (const w of [one[i], two[i], three[i]]) p.pane(w, -0.3, GREEN, 2, 0, 0.1, '#5a6d72');
    p.surround(TRIM, one[i], 0, 0.2, 0.12, 0);
    p.surround(TRIM, two[i], 0, 0.18, 0.12);
    p.surround(TRIM, three[i], 0, 0.18, 0.1);
    p.box(TRIM, b.x - 0.95, b.x + 0.95, 24.05, 24.25, 0, 0.26);
    if (b.pav) {
      crest(p, b.x, 1.05, 16.25);
      const hw = b.hw ?? 1.75;
      p.box(TRIM, b.x - 1, b.x + 1, 19.95, 20.12, 0, 0.24);
      for (const s of [-1, 1]) {
        const x = b.x + s * hw;
        p.box(TRIM, x - 0.42, x + 0.42, BALCONY, 14.3, 0, 0.3);
        p.box(GRANITE, x - 0.3, x + 0.3, 14.3, 20.2, 0, 0.16);
        cartouche(p, x, s);
        p.box(BRONZE, x - 0.33, x + 0.33, 19.9, 20.32, 0, 0.2);
        for (const k of [-0.18, 0.18]) palmette(p, BRONZE, x + k, 19.9, 0.2, 0.34, 0.42, 0.08, 3);
        p.box(BRONZE, x - 0.38, x + 0.38, 20.32, 20.42, 0, 0.3);
        p.box(GRANITE, x - 0.3, x + 0.3, 22, 24.5, 0, 0.12);
        p.box(TRIM, x - 0.36, x + 0.36, 24.5, 24.75, 0, 0.18);
      }
    } else {
      p.hood(TRIM, b.x, 1.08, 15.62, 0, 1, 0.46, 0.55);
      for (const s of [-1, 1]) p.box(TRIM, b.x + s * 0.86 - 0.1, b.x + s * 0.86 + 0.1, 14.9, 15.62, 0, 0.3);
      crest(p, b.x, 0.95, 19.95);
    }
  });
}

const CORNICE_LOW: Pt2[] = [[0, 21], [0.08, 21.02], [0.08, 21.3], [0.3, 21.42], [0.5, 21.5], [0.52, 21.68], [0, BAND]];
const CORNICE: Pt2[] = [[0, 25.1], [0.1, 25.14], [0.1, 25.35], [0.3, 25.5], [0.34, 25.72], [0.95, 25.78], [1.02, 26.08], [1.08, EAVES], [0, EAVES + 0.08]];

function brackets(p: Part, len: number, y0: number, y1: number, d: number, step: number) {
  p.dentils(TRIM, 0.05, len - 0.05, y0, y1, 0, d, step, 0.2);
}

/** stone dormer with an arched window; its foot stands at y */
function dormer(p: Part, x: number, y: number, z: number, s: number, bird = false) {
  const q = new Part();
  const w: Win = { x: 0, w: 1.3, lo: 0.2, hi: 2.35, arch: true };
  q.wall(TRIM, -1.25, 1.25, 0, 2.75, [w], 0, 0.25);
  q.pane(w, -0.2, GREEN, 2, 1, 0.1, '#6d8b96');
  for (const k of [-1, 1]) {
    q.box(TRIM, k * 1.02 - 0.23, k * 1.02 + 0.23, 0, 2.6, 0, 0.16);
    q.quad(TRIM, [k * 1.25, 0, 0], [k * 1.25, 0, -2.4], [k * 1.25, 2.75, -2.4], [k * 1.25, 2.75, 0]);
    q.quad(TRIM, [k * 1.25, 0, -2.4], [k * 1.25, 0, 0], [k * 1.25, 2.75, 0], [k * 1.25, 2.75, -2.4]);
    q.prism(TRIM, k > 0 ? [[1.25, 0], [1.9, 0], [1.25, 1.1]] : [[-1.9, 0], [-1.25, 0], [-1.25, 1.1]], -0.3, 0);
    q.box(TRIM, k * 0.95 - 0.55, k * 0.95 + 0.55, 2.75, 3, -2, 0.34);
    q.prism(TRIM, k > 0 ? [[0.35, 3], [1.5, 3], [0.55, 3.7], [0.35, 3.65]] : [[-1.5, 3], [-0.35, 3], [-0.35, 3.65], [-0.55, 3.7]], -0.4, 0.3);
  }
  q.box(TRIM, -0.5, 0.5, 2.7, 3.35, -2, 0.12);
  if (!bird) palmette(q, TRIM, 0, 3.05, 0, 0.8, 0.75, 0.2);
  p.add(q, x, y, z, 0, s);
}

/** projecting centre: x from its left corner, +z to the square, 11 m deep */
function centre(p: Part, L: number) {
  const c = L / 2;
  const xs = [c - 3.6, c, c + 3.6];
  const cols = [-5.47, -1.82, 1.82, 5.47].map((d) => c + d);
  lower(p, L, xs.map((x) => ({ x })), 2.55, 1);
  portal(p, c);
  const lo = [0, 1, 2].map((i): Win => ({ x: xs[i], w: 1.35, lo: BALCONY + 0.02, hi: 15.7, arch: true }));
  const mid = xs.map((x): Win => ({ x, w: 1.2, lo: 17.55, hi: 19.55 }));
  p.wall(STONE, 0, L, BALCONY, 17.3, lo, 0, 0.32);
  p.wall(STONE, 0, L, 17.3, 21, mid, 0, 0.32);
  p.courses(STONE, 0, 1, BALCONY, 20.9, 0, 0.12, 0.8, [], 0, 0.04);
  p.courses(STONE, L - 1, L, BALCONY, 20.9, 0, 0.12, 0.8, [], 0, 0.04);
  xs.forEach((x, i) => {
    p.pane(lo[i], -0.3, GREEN, 2, 0, 0.1, '#5a6d72');
    p.pane(mid[i], -0.3, GREEN, 2, 0, 0.1, '#5a6d72');
    p.surround(TRIM, lo[i], 0, 0.22, 0.12, 0);
    p.surround(TRIM, mid[i], 0, 0.2, 0.12);
    crest(p, x, 1.15, 16.15, 0, TRIM, true);
    p.box(TRIM, x - 1.05, x + 1.05, 19.9, 20.1, 0, 0.25);
  });
  for (const x of cols) {
    p.box(TRIM, x - 0.48, x + 0.48, BALCONY, 14, 0, 0.85);
    p.lathe(BRONZE, [[0.4, 14], [0.4, 14.2], [0.36, 14.3], [0.36, 15.8], [0.4, 15.9]], x, 0.42, 14);
    drum(p, x, 0.78);
    p.lathe(GRANITE, [[0.33, 15.9], [0.29, 20.1]], x, 0.42, 14);
    p.lathe(BRONZE, [[0.33, 19.95], [0.33, 20.02], [0.29, 20.04], [0.31, 20.2], [0.42, 20.45]], x, 0.42, 14);
    leaves(p, BRONZE, x, 20.03, 0.42, 0.3, 0.42);
    p.box(BRONZE, x - 0.44, x + 0.44, 20.45, 20.6, 0, 0.86);
  }
  balcony(p, 0.95, L - 0.95, cols, 0, 1.35);
  // entablature and small balcony of the top storey
  p.box(STONE, 0.9, L - 0.9, 20.6, 21.75, 0, 0.75);
  p.run([[0, -1.4], [0, 0], [L, 0], [L, -1.4]], [[0.75, 21.75], [0.85, 21.8], [0.9, 22.05], [1.15, 22.1], [1.2, 22.32], [0, 22.4]], TRIM);
  brackets(p, L, 21.75, 22, 0.98, 0.5);
  p.box(STONE, 0, L, 20.95, 21.75, 0, 0.74);
  for (const x of xs) p.railing(IRON, x - 1.2, x + 1.2, 22.38, 0.35, 0.85, 0.16);

  // loggia: small arched windows, granite columns, three wide arches in front of half-round lights
  const top = xs.map((x): Win => ({ x, w: 1.2, lo: 22.45, hi: 24.45, arch: true }));
  p.wall(STONE, 0.9, L - 0.9, 21, 25.75, top, -0.55, 0.3);
  const lights = xs.map((x): Win => ({ x, w: 2.5, lo: 25.75, hi: 27.0, arch: true }));
  p.wall(STONE, 0.9, L - 0.9, 25.75, 28.4, lights, -0.55, 0.25);
  xs.forEach((x, i) => {
    p.pane(top[i], -0.83, GREEN, 2, 0, 0.1, '#6b8690');
    p.surround(TRIM, top[i], -0.55, 0.18, 0.12, 0);
    crest(p, x, 0.95, 24.75, -0.55);
    p.pane(lights[i], -0.78, GREEN, 4, 1, 0.1, '#5a6d72');
    p.arc(TRIM, x, 26.4, 1.46, 1.78, -0.55, 0.12, 0, Math.PI, 12);
  });
  const arches = xs.map((x): Win => ({ x, w: 2.92, lo: 26.3, hi: 27.86, arch: true }));
  p.wall(STONE, 0.9, L - 0.9, 26.3, 28.6, arches, 0, 0.55);
  for (const x of cols) {
    p.box(TRIM, x - 0.42, x + 0.42, 22.4, 22.75, -0.5, 0.26);
    p.lathe(GRANITE, [[0.32, 22.75], [0.27, 25.35]], x, -0.12, 14);
    p.lathe(TRIM, [[0.3, 25.3], [0.27, 25.36], [0.3, 25.5], [0.38, 25.72]], x, -0.12, 14);
    leaves(p, TRIM, x, 25.34, -0.12, 0.28, 0.38);
    p.box(TRIM, x - 0.36, x + 0.36, 25.7, 25.95, -0.5, 0.22);
    p.box(TRIM, x - 0.5, x + 0.5, 25.95, 26.3, -0.55, 0.3);
    for (const d of [-0.17, 0, 0.17]) p.box(GRANITE, x + d - 0.05, x + d + 0.05, 26.6, 28.1, 0, 0.09);
  }
  for (const x of [0, L - 1]) p.box(STONE, x, x + 1, 22.35, 30, -1.2, 0.06);
  p.run([[0, 0], [L, 0]], [[0, 28.4], [0.12, 28.44], [0.16, 28.62], [0, 28.7]], TRIM);
  p.wall(STONE, 0, L, 28.6, 30, [], 0);
  for (let i = 0; i < 27; i++) p.box(i % 4 === 2 ? GRANITE : TRIM, 0.35 + (i * (L - 0.7)) / 27, 0.35 + ((i + 0.6) * (L - 0.7)) / 27, 28.85, 29.75, 0, 0.1);

  // attic: cornice all round, balustrade, scaled dome, bracketed crown with its hipped cap
  const D = 11.2;
  const box: Pt2[] = [[0, 0], [L, 0], [L, -D], [0, -D]];
  p.on(box[1], box[2], (q, l) => q.flat(STONE, 0, l, 0.2, 30, 0));
  p.on(box[2], box[3], (q, l) => q.flat(STONE, 0, l, 26, 30, 0));
  p.on(box[3], box[0], (q, l) => q.flat(STONE, 0, l, 0.2, 30, 0));
  p.run(box, [[0, 29.9], [0.14, 29.94], [0.16, 30.15], [0.8, 30.35], [0.95, 30.7], [1.02, TOP], [-1.6, TOP + 0.08]], TRIM, true);
  brackets(p, L, 30.02, 30.3, 0.62, 0.62);
  for (const [a, b] of [[box[1], box[2]], [box[3], box[0]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => brackets(q, l, 30.02, 30.3, 0.62, 0.62));
  const rails: Array<[Pt2, Pt2, number[]]> = [
    [[0, 0], [L, 0], [0.55, 5.1, 9, L - 0.55]], [[L, 0], [L, -D], [0.55, 4, 7.4, D - 0.4]], [[0, -D], [0, 0], [0.4, D - 7.4, D - 4, D - 0.55]],
  ];
  for (const [a, b, posts] of rails)
    p.on(a, b, (q) => {
      posts.forEach((x) => q.box(TRIM, x - 0.42, x + 0.42, TOP, TOP + 1.12, -0.75, 0.05, true));
      for (let i = 0; i < 3; i++) q.balustrade(TRIM, posts[i] + 0.42, posts[i + 1] - 0.42, TOP, 1, -0.35, 0.36, 0.3);
    });
  for (const x of [0.55, L - 0.55]) p.lathe(IRON, [[0.3, 32], [0.3, 32.15], [0.16, 32.3], [0.24, 32.55], [0.12, 32.8], [0.16, 33.1], [0, 33.7]], x, -0.35, 7);
  const e = 1.35;
  const dome: Pt2[] = [[e, -e], [L - e, -e], [L - e, -D + 0.2], [e, -D + 0.2]];
  const prof: Pt2[] = [[0, 30.9], [0.05, 32], [-0.1, 33.1], [-0.42, 34.15], [-0.88, 35.05], [-1.45, 35.85], [-2.1, 36.5], [-2.5, 36.8]];
  p.run(dome, prof, SCALES, true);
  for (const [i, sx, sz] of [[0, 1, -1], [1, -1, -1], [2, -1, 1], [3, 1, 1]])
    for (let k = 0; k + 1 < prof.length; k++) {
      const at = ([d, y]: Pt2): V3 => [dome[i][0] - sx * d, y + 0.04, dome[i][1] - sz * d];
      p.limb(COPPER, at(prof[k]), at(prof[k + 1]), 0.17, 0.17, 5);
      if (k % 2) p.ball(COPPER, at(prof[k]), 0.27, 6);
    }
  p.run(dome, [[-2.4, 36.7], [-2.3, 36.9], [-2.5, 37], [-2.5, 37.65], [-2.05, 37.8], [-1.75, 38.1], [-1.65, 38.35], [-1.8, 38.45]], ['metal#7fae9b', COPPER, IRON, IRON, IRON, COPPER, COPPER], true);
  const crown = dome.map(([x, z], i): Pt2 => [x + [1.8, -1.8, -1.8, 1.8][i], z + [-1.8, -1.8, 1.8, 1.8][i]]);
  crown.forEach((a, i) => {
    const b = crown[(i + 1) % 4];
    p.on(a, b, (q, l) => q.dentils(GRANITE, -0.35, l + 0.35, 37.45, 37.85, -0.6, -0.1, 0.75, 0.2));
    p.up(SHEET, [a[0], 38.45, a[1]], [b[0], 38.45, b[1]], [c, 40.9, -5.7]);
  });
  p.lathe('metal#6f9f8b', [[0.55, 40.4], [0.3, 40.9], [0.16, 41.3], [0.5, 41.5], [0.85, 41.95], [0.9, 42.1], [0, 42]], c, -5.7, 8);
  for (const s of [-1, 1]) p.limb('metal#6f9f8b', [c + s * 0.75, 42, -5.7], [c + s * 1.35, 42.75, -5.7], 0.12, 0.05, 5);
  dormer(p, c, 31.55, -0.95, 1.12, true);
  p.on([L, 0], [L, -D], (q) => dormer(q, 5.7, 31.55, -0.95, 1.05, true));
  p.on([0, -D], [0, 0], (q) => dormer(q, D - 5.7, 31.55, -0.95, 1.05, true));
}

/** doorway between herms, with a seated group on its broken pediment */
function portal(p: Part, c: number) {
  const dark = '#5f564e';
  p.wall(dark, c - 1.75, c + 1.75, 0.2, 7.3, [{ x: c, w: 1.95, lo: 0.2, hi: 5.6, arch: true }], 0.35, 0.8);
  p.pane({ x: c, w: 1.95, lo: 0.25, hi: 3.7 }, -0.4, '#2a211b', 2, 3, 0.16, '#4a3d30');
  p.box(dark, c - 1, c + 1, 3.7, 4.2, -0.5, -0.1);
  p.flat(BRONZE, c - 1, c + 1, 4.2, 5.6, -0.38);
  mask(p, BRONZE, c, 4.75, -0.38, 0.85, true);
  for (const s of [-1, 1]) {
    const x = c + s * 1.42;
    p.box(PLINTH, x - 0.42, x + 0.42, 0.2, 1.5, 0.3, 0.95);
    p.box(dark, x - 0.44, x + 0.44, 5.05, 6.3, 0.3, 1);
    p.box(dark, x - 0.52, x + 0.52, 6.3, 6.5, 0.3, 1.12);
    p.arc(dark, c + s * 0.95, 6.5, 0.62, 0.86, 0.35, 1.05, s > 0 ? 0 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI, 5);
    p.arc(dark, c + s * 0.72, 7.2, 0.08, 0.26, 0.35, 1.1, 0, Math.PI * 2, 14);
  }
  p.box(dark, c - 1.9, c + 1.9, 5.75, 6.3, 0.3, 0.75);
  p.text(IRON, 'EQUITABLE', c, 5.86, 0.34, 0.75, 0.04);
  p.box(TRIM, c - 0.9, c + 0.9, 7.3, 7.7, 0, 0.9);
}

/** street wing between two pavilions; `pavs` give their extents along the front */
function side(p: Part, len: number, pavs: Array<[number, number]>, bays: Bay[], lastModel = 0) {
  const [[, m0], [m1]] = pavs;
  const parts: Array<[number, number, number]> = [[0, m0, 0], [m0, m1, -0.35], [m1, len, 0]];
  for (const [a, b, z] of parts) {
    const q = new Part();
    const list = bays.filter((k) => k.x > a && k.x < b).map((k) => ({ ...k, x: k.x - a }));
    // The last two windows on Kärntner Straße share the two vitrines.
    // Preserve the watches’ aspect ratio across the granite pier.
    const room = interiors[lastModel - 1];
    const scale = room ? room.projection[0] / room.w : 1;
    const centre = len - 2.75 - a - 1.425 * scale;
    const half = (room?.projection[0] ?? 0) * 0.5;
    const display: WatchWindow | undefined = lastModel && a >= m0
      ? { model: lastModel, unit: [centre - half, centre + half] }
      : undefined;
    lower(q, b - a, list, list[0].pav ? 2.35 : 2.05, -1, display);
    upper(q, b - a, list);
    if (list[0].pav) balcony(q, list[0].x - 1.95, list[0].x + 1.95, [list[0].x - 1.7, list[0].x + 1.7]);
    else balcony(q, 0.1, b - a - 0.1, [0.45, ...list.slice(1).map((k, i) => (k.x + list[i].x) / 2), b - a - 0.45], 0, 1.1);
    q.dentils(TRIM, 0.05, b - a - 0.05, 25.36, 25.74, 0, 0.88, 0.62, 0.2);
    q.dentils(TRIM, 0.05, b - a - 0.05, 21.2, 21.42, 0, 0.38, 0.42, 0.16);
    p.add(q, a, 0, z);
  }
  const path: Pt2[] = [[0, 0], [m0, 0], [m0, -0.35], [m1, -0.35], [m1, 0], [len, 0]];
  p.run(path, CORNICE_LOW, TRIM);
  p.run(path, CORNICE, [...Array(6).fill(TRIM), COPPER, COPPER]);
  for (const s of [m0, m1]) p.on(s === m0 ? [s, 0] : [s, -0.35], s === m0 ? [s, -0.35] : [s, 0], (q, l) => q.flat(STONE, 0, l, 0.2, 25.2, 0));
}

function wingFront(p: Part, len: number, x: number, hw: number) {
  lower(p, len, [{ x }]);
  upper(p, len, [{ x, pav: true, hw }]);
  balcony(p, x - 1.95, x + 1.95, [x - 1.7, x + 1.7]);
  p.run([[0, 0], [len, 0]], CORNICE_LOW, TRIM);
  p.run([[0, 0], [len, 0]], CORNICE, [...Array(6).fill(TRIM), COPPER, COPPER]);
  brackets(p, len, 25.36, 25.74, 0.88, 0.62);
}

/** plain dormer in the slate, copper framed */
function slateDormer(p: Part, x: number) {
  p.box(COPPER, x - 0.62, x + 0.62, 26.75, 28.45, -1.7, -0.32);
  p.box(COPPER, x - 0.75, x + 0.75, 28.45, 28.58, -1.8, -0.16);
  p.pane({ x, w: 0.95, lo: 26.95, hi: 28.35 }, -0.3, GREEN, 2, 1, 0.09, '#5a6d72');
}

export function buildEquitable(b: BuildingRecord): Part {
  const p = new Part();
  const r = b.outer;
  const [ne, nw] = [r[14], r[26]];
  p.on(r[16], r[24], centre);
  p.on(ne, r[15], (q, len) => wingFront(q, len, 2.5, 1.65));
  p.on(r[25], nw, (q, len) => wingFront(q, len, 2.45, 1.75));

  // Kärntner Straße, south to north
  const east = Math.hypot(ne[0] - r[11][0], ne[1] - r[11][1]);
  const mid = (a: number, n: number, step: number): Bay[] => Array.from({ length: n }, (_, i) => ({ x: a + i * step }));
  p.on(r[11], ne, (q, len) => side(q, len, [[0, 6.6], [east - 5.5, east]], [{ x: 3.4, pav: true }, ...mid(8.45, 9, 2.82), { x: east - 2.75, pav: true }], 1 + interiors.findIndex((r) => r.slug === 'bucherer')));
  // Seilergasse, north to south
  p.on(nw, r[27], (q, len) => side(q, len, [[0, 5.7], [len - 5.7, len]], [{ x: 2.85, pav: true }, ...mid(7.35, 9, 3.08), { x: len - 2.85, pav: true }]));

  // slate slopes under copper roofs
  const pe: Pt2[] = [r[11], ne, r[15]];
  const pw: Pt2[] = [r[25], nw, r[27]];
  const slope: Pt2[] = [[-0.05, 26.25], [-1.42, 30.3], [-1.25, 30.34], [-1.25, 30.6], [-1.6, 30.68]];
  p.run(pe, slope, [SLATE, COPPER, COPPER, COPPER]);
  p.run(pw, slope, [SLATE, COPPER, COPPER, COPPER]);
  p.on(r[11], ne, (q, len) => {
    for (const x of [3.4, ...Array.from({ length: 9 }, (_, i) => 8.45 + i * 2.82), len - 2.9]) slateDormer(q, x);
    for (const x of [0.25, 6.3, len - 6.1, len - 0.35]) q.quad(COPPER, [x - 0.24, 26.3, 0], [x + 0.24, 26.3, 0], [x + (x > len - 1 ? -1.1 : 0.24), 30.34, -1.36], [x + (x > len - 1 ? -1.6 : -0.24), 30.34, -1.36]);
  });
  p.on(ne, r[15], (q, len) => {
    slateDormer(q, len / 2 + 0.35);
    q.quad(COPPER, [0.02, 26.3, 0], [0.5, 26.3, 0], [1.75, 30.34, -1.36], [1.25, 30.34, -1.36]);
  });
  // Seilergasse side: low stone parapet with balls, stone dormers over the pavilions
  p.on(nw, r[27], (q, len) => {
    q.box(TRIM, 0, len, EAVES, 27, -0.5, 0.1, true);
    for (let x = 0.5; x < len; x += 3.08) if (Math.abs(x - 2.85) > 1.4 && Math.abs(x - len + 2.85) > 1.4) {
      q.box(TRIM, x - 0.3, x + 0.3, EAVES, 27.2, -0.55, 0.16, true);
      q.ball(TRIM, [x, 27.5, -0.2], 0.3, 7);
    }
    for (const x of [2.85, len - 2.85]) dormer(q, x, EAVES, 0.05, 0.82);
  });
  p.on(r[25], nw, (q, len) => {
    q.box(TRIM, 0, len, EAVES, 27, -0.5, 0.1, true);
    dormer(q, 2.45, EAVES, 0.05, 0.82);
    q.box(TRIM, len - 0.6, len + 0.05, EAVES, 27.3, -0.6, 0.12, true);
    q.lathe(IRON, [[0.26, 27.3], [0.26, 27.45], [0.14, 27.6], [0.22, 27.9], [0.1, 28.2], [0, 28.9]], len - 0.3, -0.25, 7);
  });
  const lift = ([x, z]: Pt2, y: number): V3 => [x, z, y];
  const [ie, iw] = [offset(pe, -1.55, false), offset(pw, -1.55, false)];
  const roofs: V3[][] = [
    [[115.58, -164.55, 30.65], lift(ie[0], 30.65), lift(ie[1], 30.65), [118.1, -199.9, 31.56], [113.47, -165.11, 31.56]],
    [[113.47, -165.11, 31.56], [118.1, -199.9, 31.56], [115.38, -195.85, 30.85], [114.42, -194.17, 30.62], [110.6, -165.88, 30.62]],
    [[118.1, -199.9, 31.56], lift(ie[1], 30.65), lift(ie[2], 30.65), [116.2, -199.3, 30.8], [115.38, -195.85, 30.85]],
    [[88.86, -169.18, 31.41], [102.6, -202.9, 31.41], lift(iw[1], 30.65), lift(iw[2], 30.65)],
    [[90.99, -168.29, 30.8], [91.8, -168.16, 30.77], [103.44, -196.73, 30.77], lift(iw[0], 30.65), [102.6, -202.9, 31.41], [88.86, -169.18, 31.41]],
    [[102.6, -202.9, 31.41], lift(iw[0], 30.65), lift(iw[1], 30.65)],
  ];
  p.faces(roofs, () => SHEET, 29, '#b9b4a8');

  // courtyard: flat decks, glazed hall roof with its ridge, metal light-well cover
  p.faces([
    [[94.1, -167.78, 28.03], [95.02, -170.97, 28.03], [97.05, -170.39, 28.03], [100.44, -181.9, 28.03], [101.62, -181.56, 28.03], [105.3, -194.21, 28.03], [105.87, -196.17, 28.03], [103.44, -196.73, 28.03], [91.8, -168.16, 28.03]],
    [[107.1, -166.83, 28.17], [110.6, -165.88, 28.17], [114.42, -194.17, 28.17], [112.83, -194.54, 28.17], [112.26, -192.58, 28.17], [108.47, -179.54, 28.17], [109.42, -179.26, 28.17], [106.59, -169.53, 28.17], [105.9, -167.14, 28.17]],
  ], () => '#7f8079', 20, '#d5d1c5');
  p.faces([[[105.3, -194.21, 26.48], [101.62, -181.56, 26.48], [108.47, -179.54, 26.48], [112.26, -192.58, 26.48]]], () => '#8b8a86', 20, '#d5d1c5');
  p.on([112.26, -192.58], [108.47, -179.54], (q) => {
    for (let i = 0; i < 6; i++) for (const [a, d] of [[0.8, 2.7], [4, 2.3]]) q.box('#dcdcd8', 1.2 + i * 1.95, 1.4 + i * 1.95, 26.48, 26.75, -a - d, -a, true);
  });
  p.faces([[[112.83, -194.54, 28.99], [105.87, -196.17, 28.99], [105.3, -194.21, 28.99], [112.26, -192.58, 28.99]]], () => 'seam#a7b9a0', 26, '#cfcbbf');
  const hall = (a: V3, c: V3, d: V3, e: V3, n: number, m: number) => {
    const at = (u: number, v: number): V3 => [0, 1, 2].map((k) => (a[k] * (1 - u) + c[k] * u) * (1 - v) + (e[k] * (1 - u) + d[k] * u) * v) as V3;
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const [f, g] = [0.05, 0.05];
      const [u0, u1, v0, v1] = [(i + f) / n, (i + 1 - f) / n, (j + g) / m, (j + 1 - g) / m];
      const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].map(([x, z, y]): V3 => [x, y + 0.05, z]);
      const glass = j / m < 0.76;
      p.up(glass ? 'warm#8a9698' : SHEET, q[0], q[1], q[2]);
      p.up(glass ? 'warm#8a9698' : SHEET, q[0], q[2], q[3]);
    }
  };
  p.faces([
    [[97.42, -167.23, 29.13], [100.93, -166.64, 30.57], [104.99, -180.57, 30.57], [100.44, -181.9, 28.64], [97.05, -170.39, 28.62], [96.23, -167.43, 28.64]],
    [[102.23, -166.43, 30.04], [105.9, -167.14, 28.68], [109.42, -179.26, 28.68], [104.99, -180.57, 30.57], [100.93, -166.64, 30.57]],
  ], () => '#d6d8d4', 20, '#d5d1c5');
  hall([100.44, -181.9, 28.64], [104.99, -180.57, 30.57], [101.2, -167.55, 30.57], [96.75, -168.9, 28.64], 4, 9);
  hall([104.99, -180.57, 30.57], [109.42, -179.26, 28.68], [105.95, -167.4, 28.68], [101.2, -167.55, 30.57], 4, 9);

  // chimneys, the tall one with its arcaded head
  const ryW = Math.atan2(r[27][0] - nw[0], r[27][1] - nw[1]);
  const ryE = Math.atan2(r[11][0] - ne[0], r[11][1] - ne[1]);
  for (const [x, z, l] of [[102.5, -197.3, 4.6], [100.7, -192.6, 3.8], [99.1, -188.8, 2.6], [97.3, -184.7, 1.1], [95.1, -178.9, 6.6], [91.4, -169.8, 2.2]]) p.chimney(x, z, 28, 32.2, 0.95, l, ryW, '#9d8573');
  for (const [x, z, l] of [[115.2, -190.6, 3.6], [114.3, -186, 2.6], [113.5, -180.2, 1.6], [112.9, -176.2, 2], [112.3, -172, 2.6], [111.8, -167, 1.8]]) p.chimney(x, z, 28, 32.1, 0.8, l, ryE, '#b09a86');
  const s = new Part();
  s.box('rub#9a7a64', -0.95, 0.95, 20, 34.6, -0.95, 0.95, true);
  s.box(TRIM, -1.15, 1.15, 34.6, 34.9, -1.15, 1.15, true);
  s.box('#4a443e', -0.8, 0.8, 34.9, 36.5, -0.8, 0.8, true);
  for (const x of [-0.95, -0.32, 0.32, 0.95]) for (const z of [-0.95, 0.95]) {
    s.box(TRIM, x - 0.15, x + 0.15, 34.9, 36.5, z - 0.15, z + 0.15, true);
    s.box(TRIM, z - 0.15, z + 0.15, 34.9, 36.5, x - 0.15, x + 0.15, true);
  }
  s.box(TRIM, -1.25, 1.25, 36.4, 36.8, -1.25, 1.25, true);
  p.add(s, 103.6, 0, -166.4, 0.14);

  // party walls
  const rear: Pt2[] = [r[27], r[0], r[1], r[2], r[3], r[4], r[5], r[6], r[7], r[8], r[9], r[10], r[11]];
  for (let i = 0; i + 1 < rear.length; i++) p.on(rear[i], rear[i + 1], (q, len) => (len > 4 ? courtWall(q, len, 0.2, 28, 4.3, '#d5d1c5') : q.flat('#d5d1c5', 0, len, 0.2, 28, 0)));
  return p;
}
