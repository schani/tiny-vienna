import type { Pt2 } from '../../../types';
import { type Mat, Part, type Win } from '../../heroes/iconicKit';
import { GOLD, type Place } from '../plan';
import { sitting } from './stephansplatzFigures';
import { glazing } from './stephansplatzPieces';

/** Things that only houses on Hoher Markt have. They stand on the plane z = 0 of their front, x in metres from its left end. */
type Draw = (p: Part, at: Place) => void;
type Pt = [number, number];
const GLASS = 'sky#46545c', PANE = '#33424a';
/** the same few numbers for the same thing at each start */
const chance = (i: number, k = 1): number => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** ground floor of large slabs with openings: [middle, width, head]; it is the wall itself, for houses with `shop: -1`. `foot`: height of the plinth */
export const ground = (from: number, to: number, top: number, holes: Array<[number, number, number]>, m: Mat, foot = 0.5, course = 0.75): Draw => (p) => {
  const wins = holes.map(([x, w, hi]): Win => ({ x, w, lo: 0, hi }));
  p.wall(m, from, to, 0, top, wins, 0, 0.34);
  p.courses(m, from, to, foot, top - 0.05, 0, 0.012, course, wins, 1.5, 0.018);
  const cuts = [...holes.map(([x, w]): Pt => [x - w / 2, x + w / 2]).sort((a, b) => a[0] - b[0]), [to, to] as Pt];
  let s = from;
  for (const [a, b] of cuts) { if (a - s > 0.05) p.box(m, s, a, 0, foot, 0, 0.05); s = b; }
};

/** tall shop window in black frames over a granite sill, a band of dark red glass under its head, a curtain and a poster behind the pane */
export const redHeads = (list: Array<[number, number, number]>, poster: Mat): Draw => (p) => list.forEach(([x, w, hi], i) => {
  const [a, b, z] = [x - w / 2, x + w / 2, -0.2], black = 'metal#26262a';
  p.box('#3c3d40', a, b, 0, 0.85, z - 0.1, z + 0.06);
  p.flat('#7c7a74', a, b, 0.85, hi - 0.38, z - 0.5); for (const [u, c, e] of [[a, z, z - 0.5], [b, z - 0.5, z]]) p.quad('#8b8982', [u, 0.85, c], [u, 0.85, e], [u, hi, e], [u, hi, c]); p.box('glow#d8cdb8', a, b, hi - 0.46, hi - 0.4, z - 0.5, z - 0.1);
  for (let k = 0; k < 9; k++) p.box(k % 2 ? '#8f8d86' : '#a19e96', a + (k * w) / 9, a + ((k + 0.8) * w) / 9, 0.85, hi - 0.46, z - 0.49, z - 0.44);
  p.flat(poster, x - w * 0.42 + (i % 2) * 0.3, x + w * 0.12 + (i % 2) * 0.3, 0.95, 2.05, z - 0.06);
  p.flat('sash#5a2622', a, b, hi - 0.4, hi, z - 0.02);
  for (const u of [a + 0.05, a + w * 0.2, b - w * 0.2, b - 0.05]) p.box(black, u - 0.045, u + 0.045, 0.85, hi, z - 0.05, z + 0.05);
  for (const v of [0.87, hi - 0.4, hi - 0.05]) p.box(black, a, b, v - 0.04, v + 0.04, z - 0.05, z + 0.05);
});

/** wide openings of a restaurant in the shade of its awning: folding panes in dark wood, lamps and the bar behind */
export const tavern = (list: Array<[number, number, number]>, wood: Mat): Draw => (p) => list.forEach(([x, w, hi], i) => {
  const [a, b, z] = [x - w / 2, x + w / 2, -0.24];
  p.flat('#5b4836', a, b, 0.05, hi, z - 0.9); p.box('#3b2e24', a, b, 0, 0.05, z - 0.9, z); p.box('glow#e4b878', a + 0.2, b - 0.2, hi - 0.24, hi - 0.18, z - 0.6, z - 0.4);
  for (const [u, s] of [[a, 1], [b, -1]]) p.quad('#4c3c2e', [u, 0, s > 0 ? z : z - 0.9], [u, 0, s > 0 ? z - 0.9 : z], [u, hi, s > 0 ? z - 0.9 : z], [u, hi, s > 0 ? z : z - 0.9]);
  p.box('#6d5138', a, b, 1.05, 1.13, z - 0.88, z - 0.55, true);
  p.detail(0.1, () => { for (let k = 0; k < 11; k++) { const u = a + 0.15 + k * (w - 0.3) / 10, h = 0.16 + chance(k, i) * 0.2; p.box(['#7d8f6a', '#8a4a34', '#c9b98f', '#4f5f5a'][Math.floor(chance(k, i + 4) * 4)], u - 0.035, u + 0.035, 1.55, 1.55 + h, z - 0.86, z - 0.79); } p.box('#6d5138', a, b, 1.5, 1.55, z - 0.88, z - 0.7, true); });
  for (const u of [a + 0.05, a + w / 3, b - w / 3, b - 0.05]) p.box(wood, u - 0.05, u + 0.05, 0, hi, z - 0.04, z + 0.05);
  for (const v of [0.12, 2.65, hi - 0.06]) p.box(wood, a, b, v - 0.06, v + 0.06, z - 0.04, z + 0.05);
  for (const t of [1 / 6, 0.5, 5 / 6]) p.ball('glow#f1cd8f', [a + w * t, 2.3, z - 0.45], 0.09, 6);
});

/** half column with flutes before the wall, on a round base, under a head of two scrolls; `r` across the shaft */
export const flutedColumns = (xs: number[], r: number, y0: number, y1: number, m: Mat): Draw => (p) => {
  const n = 11, foot = y0 + 0.62, neck = y1 - 0.62;
  for (const x of xs) {
    p.box(m, x - r * 1.28, x + r * 1.28, y0, y0 + 0.16, 0, r * 1.3, true);
    for (const [y, w, h] of [[y0 + 0.27, 1.24, 0.11], [y0 + 0.5, 1.12, 0.07]]) p.lathe(m, [[r * w - h, y - h], [r * w - h * 0.3, y - h * 0.7], [r * w, y], [r * w - h * 0.3, y + h * 0.7], [r * w - h, y + h]], x, 0, 16);
    // flutes: a wide shallow hollow, a thin ridge
    const at = (a: number, d: number): Pt2 => [x - Math.cos(a) * d, Math.sin(a) * d], ring = (k: number): Pt2[] => Array.from({ length: n }, (_, i): Pt2[] => { const [s, e] = [(i / n) * Math.PI, ((i + 1) / n) * Math.PI], w = (e - s) * 0.13; return [at(s + w, r * k), at(s + w * 2.2, r * k - 0.05), at(e - w * 2.2, r * k - 0.05), at(e - w, r * k)]; }).flat();
    const [low, high] = [ring(1), ring(0.88)];
    for (let i = 0; i + 1 < low.length; i++) p.quad(m, [low[i][0], foot, low[i][1]], [low[i + 1][0], foot, low[i + 1][1]], [high[i + 1][0], neck, high[i + 1][1]], [high[i][0], neck, high[i][1]]);
    p.lathe(m, [[r * 0.92, neck - 0.02], [r * 0.99, neck + 0.05], [r * 0.92, neck + 0.12], [r * 1.12, neck + 0.32]], x, 0, 16);
    // scrolls with a bolster between them, a thin slab above
    const eye = neck + 0.18, z = r * 1.12;
    p.box(m, x - r * 1.1, x + r * 1.1, neck + 0.3, neck + 0.44, 0, z - 0.02);
    for (const s of [-1, 1]) {
      const u = x + s * r * 1.12;
      p.arc(m, u, eye, 0, 0.27, 0, z - 0.05, 0, Math.PI * 2, 14); p.arc(m, u, eye, 0.17, 0.26, z - 0.05, z, 0, Math.PI * 2, 14); p.ball(m, [u, eye, z - 0.03], [0.07, 0.07, 0.05], 6);
    }
    p.box(m, x - r * 1.34, x + r * 1.34, neck + 0.44, y1, 0, r * 1.32, true);
  }
};

/** string course with a Greek key: [from, to], y, height, how far it stands out */
export const keyBelt = (from: number, to: number, y: number, h: number, d: number, m: Mat): Draw => (p) => {
  p.box(m, from, to, y, y + h, 0, d, true); p.box(m, from, to, y + h, y + h + 0.08, 0, d + 0.09, true); p.box(m, from, to, y - 0.07, y, 0, d + 0.05, true);
  const n = Math.round((to - from) / 0.62), s = (to - from) / n, e = h * 0.13, z = d + 0.03;
  p.detail(0.09, () => { for (let k = 0; k < n; k++) {
    const u = from + k * s, [lo, hi] = [y + h * 0.14, y + h * 0.86];
    for (const [a, b, c, f] of [[0.06, 0.86, hi - e, hi], [0.76, 0.86, lo + 0.18 * h, hi - e], [0.4, 0.86, lo + 0.14 * h, lo + 0.14 * h + e], [0.4, 0.5, lo + 0.14 * h + e, lo + 0.5 * h], [0.06, 0.16, lo, hi - e], [0.16, 1.06, lo - e * 0.4, lo + e * 0.6]]) p.box(m, u + a * s, u + b * s, c, f, d, z);
  } });
};

/** moulding of beads round a tall arch, a cartouche of leaves with drops on its crown: middles, half width inside, foot, spring */
export const beadArches = (xs: number[], r: number, y0: number, spring: number, m: Mat): Draw => (p) => {
  for (const x of xs) {
    p.arc(m, x, spring, r, r + 0.13, 0, 0.1, 0, Math.PI, 20); p.arc(m, x, spring, r - 0.18, r - 0.08, 0, 0.05, 0, Math.PI, 20);
    for (const s of [-1, 1]) { p.box(m, x + s * (r + 0.065) - 0.065, x + s * (r + 0.065) + 0.065, y0, spring, 0, 0.1); p.box(m, x + s * (r - 0.13) - 0.05, x + s * (r - 0.13) + 0.05, y0, spring, 0, 0.05); }
    p.detail(0.06, () => {
      for (let k = 0; k <= 11; k++) { const a = (k / 11) * Math.PI; p.ball(m, [x + Math.cos(a) * (r + 0.065), spring + Math.sin(a) * (r + 0.065), 0.1], 0.07, 4); }
      for (const s of [-1, 1]) for (let y = y0 + 0.1; y < spring - 0.05; y += 0.36) p.ball(m, [x + s * (r + 0.065), y, 0.1], 0.06, 4);
    });
    const c = spring + r;
    p.curve(() => {
      p.ball(m, [x, c + 0.28, 0.12], [0.34, 0.4, 0.22], 10); p.ball(m, [x, c + 0.32, 0.26], [0.18, 0.26, 0.14], 8);
      for (const s of [-1, 1]) { p.ball(m, [x + s * 0.42, c + 0.5, 0.16], [0.17, 0.15, 0.14], 8); p.ball(m, [x + s * 0.48, c + 0.24, 0.12], [0.1, 0.24, 0.1], 6); p.ball(m, [x + s * 0.24, c - 0.02, 0.14], [0.13, 0.12, 0.12], 6); }
    });
  }
};

/** panel with a basket of fruit between ribbons, in low relief: middles, half width, foot, head */
export const fruitPanels = (xs: number[], half: number, y0: number, y1: number, m: Mat): Draw => (p) => xs.forEach((x, i) => {
  const h = y1 - y0, c = (y0 + y1) / 2;
  for (const s of [-1, 1]) { p.box(m, x + s * half - 0.04, x + s * half + 0.04, y0, y1, 0, 0.07); p.box(m, x - half, x + half, c + (s * h) / 2 - 0.04, c + (s * h) / 2 + 0.04, 0, 0.07); }
  p.detail(0.1, () => p.curve(() => {
    p.ball(m, [x, c - h * 0.16, 0.02], [0.28, h * 0.24, 0.13], 8);
    for (let k = 0; k < 7; k++) p.ball(m, [x - 0.27 + k * 0.09, c + h * (0.1 + 0.14 * Math.sin((k / 6) * Math.PI)) + chance(k, i) * 0.04, 0.06], [0.085, 0.085, 0.08], 6);
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const t = k / 5; p.ball(m, [x + s * (0.34 + t * (half - 0.44)), c + h * (0.22 - Math.sin(t * Math.PI) * 0.42 + chance(k, i + 2) * 0.06), 0.02], [0.085, 0.075, 0.07 + chance(k, 7) * 0.03], 6); }
  }));
});

/** frames that stand a little before the wall between two storeys of windows: a sunk field with a moulded edge; middles, half width, [foot, head] */
export const sunkFields = (xs: number[], half: number, y0: number, y1: number, m: Mat): Draw => (p) => {
  for (const x of xs) for (const [k, d] of [[0, 0.06], [0.13, 0.035]]) {
    const [a, b, c, e] = [x - half + k, x + half - k, y0 + k, y1 - k];
    for (const [u0, u1, v0, v1] of [[a, b, c, c + 0.05], [a, b, e - 0.05, e], [a, a + 0.05, c, e], [b - 0.05, b, c, e]]) p.box(m, u0, u1, v0, v1, 0, d);
  }
};

/** strips beside the windows of the mezzanine that carry a shallow bent hood: middles, half width of the window, foot, head */
export const earedHoods = (xs: number[], half: number, y0: number, y1: number, m: Mat): Draw => (p) => {
  for (const x of xs) {
    for (const s of [-1, 1]) { const u = x + s * (half + 0.42); p.box(m, u - 0.17, u + 0.17, y0 + 0.2, y1, 0, 0.1); p.box(m, u - 0.12, u + 0.12, y0, y0 + 0.2, 0, 0.07); }
    // the hood swells towards its middle
    const e = half + 0.68, plan: Pt2[] = [[x - e, 0], [x - e, 0.13], [x - half * 0.75, 0.17], [x, 0.24], [x + half * 0.75, 0.17], [x + e, 0.13], [x + e, 0]];
    p.run(plan, [[0, y1], [0, y1 + 0.13], [0.07, y1 + 0.17], [0.07, y1 + 0.24], [-0.12, y1 + 0.3]], m);
  }
};

/** the way into the Ankerhof: a block of brown stone before the wall, its pillars of sunk squares, a lattice of iron with a gilt anchor, two children on a balcony of stone; `d`: how far it stands out */
export const anchorGate = (half: number, d: number, m: Mat, iron: Mat, pale: Mat): Draw => (p, { x0: x }) => {
  const [a, head, slab] = [1.52, 8.8, 9.45], w = half - a;
  for (const s of [-1, 1]) {
    const c = x + s * (a + w / 2);
    p.box(m, c - w / 2, c + w / 2, 0, head, -0.3, d, true); p.box(m, c - w / 2 - 0.06, c + w / 2 + 0.06, 0, 0.75, 0, d + 0.06);
    for (let k = 0; k < 7; k++) {
      const [lo, hi] = [0.98 + k * 1.1, 1.92 + k * 1.1], e = w / 2 - 0.17;
      for (const [u0, u1, v0, v1] of [[-e, e, lo, lo + 0.08], [-e, e, hi - 0.08, hi], [-e, -e + 0.08, lo, hi], [e - 0.08, e, lo, hi]]) p.box(m, c + u0, c + u1, v0, v1, d, d + 0.05);
      p.box(m, c - e + 0.2, c + e - 0.2, lo + 0.2, hi - 0.2, d, d + 0.03);
    }
    // number of the house in red on white enamel
    p.box('sash#ece8e0', c - 0.17, c + 0.17, 5.52, 5.8, d + 0.03, d + 0.07); p.text('sash#8f3a34', s < 0 ? '10' : '11', c, 5.58, 0.15, d + 0.07, 0.008, 6.4);
    p.box(m, x + s * (a - 0.13) - 0.13, x + s * (a - 0.13) + 0.13, 0, head, d - 0.75, d - 0.45);
  }
  p.box(m, x - a, x + a, 8.35, head, -0.1, d, true); p.box(m, x - a, x + a, 5.35, 6.0, d - 1.0, d - 0.5, true);
  p.detail(0.1, () => { for (let k = 0; k < 7; k++) p.ball(m, [x - 1.14 + k * 0.38, 5.68, d - 0.5], [0.11, 0.11, 0.05], 7); });
  // window over the gate, its blind half down
  p.flat(GLASS, x - a, x + a, 6.0, 8.35, d - 0.72); p.flat('sash#8f8d89', x - 1.25, x + 1.25, 6.75, 8.35, d - 0.7);
  for (const u of [-1.26, 0, 1.26]) p.box('sash#55504a', x + u - 0.05, x + u + 0.05, 6.0, 8.35, d - 0.72, d - 0.66);
  // two leaves of iron before dark glass
  const g = d - 0.78, [lo, hi] = [0.12, 5.35], e = 1.26;
  p.flat('sky#23282a', x - e, x + e, 0, hi, g); p.box('#6f6a61', x - a, x + a, 0, 0.12, -0.2, d - 0.1, true);
  for (const u of [-e, -0.04, 0.04, e]) p.box(iron, x + u - 0.05, x + u + 0.05, lo, hi, g, g + 0.1);
  for (const v of [lo, 0.95, 2.2, 3.0, 4.75, hi - 0.06]) p.box(iron, x - e, x + e, v - 0.05, v + 0.05, g, g + 0.09);
  p.detail(0.06, () => {
    for (const s of [-1, 1]) for (const [v0, v1, rows] of [[1.0, 2.15, 3], [3.05, 4.7, 4]]) for (let i = 0; i < 3; i++) for (let j = 0; j < rows; j++) {
      const [u0, u1, t0, t1] = [x + s * 0.66 - 0.55 + (i * 1.1) / 3, x + s * 0.66 - 0.55 + ((i + 1) * 1.1) / 3, v0 + ((v1 - v0) * j) / rows, v0 + ((v1 - v0) * (j + 1)) / rows];
      p.limb(iron, [u0, t0, g + 0.05], [u1, t1, g + 0.05], 0.018, 0.018, 4); p.limb(iron, [u1, t0, g + 0.05], [u0, t1, g + 0.05], 0.018, 0.018, 4);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.ball(iron, [x + s * 0.66 - 0.45 + i * 0.3, 2.6, g + 0.06], [0.1, 0.1, 0.05], 6);
  });
  const y = 3.35, z = g + 0.14;
  p.arc(iron, x, y + 0.45, 0.78, 0.86, g, z - 0.02, 0, Math.PI * 2, 24);
  p.limb(GOLD, [x, y, z], [x, y + 1.0, z], 0.045, 0.045, 6); p.box(GOLD, x - 0.24, x + 0.24, y + 0.8, y + 0.88, z - 0.03, z + 0.03); p.arc(GOLD, x, y + 1.08, 0.05, 0.11, z - 0.03, z + 0.03, 0, Math.PI * 2, 10); p.arc(GOLD, x, y + 0.42, 0.4, 0.49, z - 0.03, z + 0.03, Math.PI * 1.08, Math.PI * 1.92, 12);
  for (const s of [-1, 1]) p.limb(GOLD, [x + s * 0.42, y + 0.2, z], [x + s * 0.5, y + 0.42, z], 0.07, 0.01, 5);
  // slab, balcony, children
  p.run([[x - half, 0], [x - half, d], [x + half, d], [x + half, 0]], [[0, head], [0.08, head + 0.08], [0.1, head + 0.3], [0.2, head + 0.36], [0.24, slab - 0.08], [0.24, slab], [-0.5, slab + 0.02]], pale);
  p.box(pale, x - half + 0.1, x + half - 0.1, slab - 0.2, slab + 0.01, 0, d + 0.1, true);
  p.balustrade(pale, x - half + 0.95, x + half - 0.95, slab, 1.02, d - 0.05, 0.3, 0.3);
  for (const s of [-1, 1]) { p.box(pale, x + s * (half - 0.88) - 0.2, x + s * (half - 0.88) + 0.2, slab, slab + 1.1, d - 0.28, d + 0.14, true); p.box(pale, x + s * (half - 0.88) - 0.12, x + s * (half - 0.88) + 0.12, slab, slab + 0.95, 0, d - 0.28, true); p.box(m, x + s * (half - 0.35) - 0.3, x + s * (half - 0.35) + 0.3, slab, slab + 0.32, d - 0.5, d + 0.12, true); }
  sitting(p, 'child', m, x - half + 0.34, slab + 0.5, d - 0.16, 1.18, -0.75); sitting(p, 'childTurned', m, x + half - 0.34, slab + 0.5, d - 0.16, 1.18, 0.75);
};

/** name of the insurance over its shops: dark letters and a folded letter A in violet, red and green */
export const helvetia: Draw = (p, { x0: x, y }) => {
  const [m, h, z] = ['metal#5b5b5e', 0.62, 0.16];
  p.box('metal#6b6b6e', x - 1.7, x + 2.2, y + 0.22, y + 0.28, 0.03, z);
  p.text(m, 'hel', x - 1.05, y, h, z, 0.1, 6.0); p.text(m, 'etia', x + 0.62, y, h, z, 0.1, 6.0);
  for (const s of [-1, 1]) p.limb(m, [x - 0.27, y + 0.04, z + 0.05], [x - 0.27 + s * 0.16, y + 0.42, z + 0.05], 0.05, 0.05, 4);
  const u = x + 1.45;
  p.quad('sash#7a5aa8', [u, y, z + 0.1], [u + 0.2, y, z + 0.1], [u + 0.5, y + 0.95, z + 0.1], [u + 0.3, y + 0.72, z + 0.1]); p.quad('sash#c23a45', [u + 0.5, y + 0.95, z + 0.1], [u + 0.42, y + 0.45, z + 0.1], [u + 0.62, y, z + 0.1], [u + 0.86, y, z + 0.1]); p.quad('sash#3f9d97', [u, y, z + 0.11], [u + 0.6, y, z + 0.11], [u + 0.46, y + 0.26, z + 0.11], [u + 0.14, y + 0.26, z + 0.11]);
};

/** arched dormers in green sheet metal, scrolls at their feet and a leaf on the crown: [middle, foot], fronts `front` behind the wall */
export const bellDormers = (list: Pt[], front: number, back: number, m: Mat): Draw => (p) => {
  const [r, spring] = [0.72, 1.35];
  for (const [x, y] of list) {
    const q = new Part(), o: Win = { x: 0, w: r * 2, lo: 0.42, hi: spring + r, arch: true };
    // front with its opening, then the round roof
    const ring = Array.from({ length: 15 }, (_, i): Pt => { const a = Math.PI * (1 - i / 14); return [Math.cos(a) * 1.02, spring + Math.sin(a) * 1.02]; });
    const outer: Pt[] = [[-1.02, 0], ...ring, [1.02, 0]];
    for (let i = 0; i + 1 < outer.length; i++) q.quad(m, [outer[i][0], outer[i][1], 0], [outer[i + 1][0], outer[i + 1][1], 0], [outer[i + 1][0], outer[i + 1][1], -back], [outer[i][0], outer[i][1], -back]);
    q.arc(m, 0, spring, r, 1.02, -0.2, 0, 0, Math.PI, 16); q.arc(m, 0, spring, r + 0.12, r + 0.24, 0, 0.09, 0, Math.PI, 16); q.arc(m, 0, spring, 0.98, 1.1, -0.1, 0.13, 0, Math.PI, 16);
    for (const s of [-1, 1]) {
      q.box(m, s * 0.87 - 0.15, s * 0.87 + 0.15, 0, spring, -0.2, 0); q.box(m, s * (r + 0.18) - 0.06, s * (r + 0.18) + 0.06, 0.42, spring, 0, 0.09); q.box(m, s * 1.04 - 0.06, s * 1.04 + 0.06, 0.3, spring, -0.1, 0.13);
      q.arc(m, s * 1.3, 0.5, 0.08, 0.26, -0.1, 0.12, 0, Math.PI * 2, 12); q.box(m, s * 1.2 - 0.1, s * 1.2 + 0.1, 0.5, 1.05, -0.1, 0.1); q.arc(m, s * 1.22, 1.12, 0.04, 0.15, -0.1, 0.12, 0, Math.PI * 2, 10);
    }
    q.box(m, -1.5, 1.5, 0, 0.26, -0.6, 0.2, true); q.box(m, -r, r, 0.26, 0.42, -0.2, 0.14, true);
    q.curve(() => { q.ball(m, [0, spring + 1.1, 0.12], [0.22, 0.26, 0.16], 8); for (const s of [-1, 1]) q.ball(m, [s * 0.24, spring + 1.06, 0.08], [0.16, 0.13, 0.1], 6); });
    q.pane({ ...o }, -0.12, 'sash#e6e4de', 2, 2, 0.07, PANE);
    p.add(q, x, y, -front);
  }
};

/** dormers with a flat front that leans back with the slate, cheeks of green metal: [middle, foot] */
export const slantDormers = (list: Pt[], front: number, m: Mat): Draw => (p) => {
  for (const [x, y] of list) {
    const q = new Part(), h = 1.75, w = 0.62;
    q.quad(m, [-w - 0.12, 0, 0.1], [w + 0.12, 0, 0.1], [w + 0.12, h, -0.22], [-w - 0.12, h, -0.22]);
    q.quad('sky#8b9aa0', [-w, 0.14, 0.12], [w, 0.14, 0.12], [w, h - 0.14, -0.15], [-w, h - 0.14, -0.15]);
    for (const s of [-1, 1]) { const [u, a, b] = [s * (w + 0.12), s > 0 ? 0.1 : -1.3, s > 0 ? -1.3 : 0.1]; q.quad(m, [u, 0, a], [u, 0, b], [u, h, s > 0 ? -1.3 : -0.22], [u, h, s > 0 ? -0.22 : -1.3]); }
    q.quad(m, [-w - 0.18, h, -0.16], [w + 0.18, h, -0.16], [w + 0.18, h + 0.16, -1.3], [-w - 0.18, h + 0.16, -1.3]);
    p.add(q, x, y, -front);
  }
};

/** steep roof of slate behind the eaves, flat on top, with strips of sheet metal along its hips and its upper edge. `path`: the wall seen from above, from left to right; `lean`: how far it goes back on its height */
export const mansard = (path: Pt2[], y0: number, y1: number, lean: number, cap: number, m: Mat, sheet: Mat, y2 = y1 + 0.2): Draw => (p) => {
  p.run(path, [[0.1, y0], [-0.04, y0 + 0.12], [-lean * 0.86, y1 - 0.5], [-lean, y1], [-lean - 0.25, y1 + 0.12], [-cap, y2]], [sheet, m, m, sheet, y2 > y1 + 1 ? m : sheet]);
  const at = (i: number, d: number): Pt2 => { const [a, b, c] = [path[i - 1], path[i], path[i + 1]], n = (s: Pt2, t: Pt2): Pt2 => { const l = Math.hypot(t[0] - s[0], t[1] - s[1]); return [-(t[1] - s[1]) / l, (t[0] - s[0]) / l]; }, [u, v] = [n(a, b), n(b, c)], k = 1 + u[0] * v[0] + u[1] * v[1]; return [b[0] + ((u[0] + v[0]) * d) / k, b[1] + ((u[1] + v[1]) * d) / k]; };
  for (let i = 1; i + 1 < path.length; i++) {
    const [a, b, c] = [at(i, -0.02), at(i, -lean * 0.86 + 0.02), at(i, -lean + 0.02)];
    const turn = (path[i][0] - path[i - 1][0]) * (path[i + 1][1] - path[i][1]) - (path[i][1] - path[i - 1][1]) * (path[i + 1][0] - path[i][0]);
    if (Math.abs(turn) / (Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]) * Math.hypot(path[i + 1][0] - path[i][0], path[i + 1][1] - path[i][1])) < 0.3) continue;
    p.limb(sheet, [a[0], y0 + 0.12, a[1]], [b[0], y1 - 0.5, b[1]], 0.09, 0.09, 5); p.limb(sheet, [b[0], y1 - 0.5, b[1]], [c[0], y1, c[1]], 0.09, 0.09, 5);
  }
};

// ---------------------------------------------------------------- the row of 1950 on the north side
/** loggias one over the other: a slab with a round end before a recess, a rail of white bars, a pane that parts two flats. `a`, `b`: the recess, `ys`: the floors; `open`: [left, right], whether the recess goes on beyond this house */
export const loggias = (a: number, b: number, ys: number[], open: [boolean, boolean], pane: number, m: Mat, white: Mat): Draw => (p) => {
  const [d, r] = [1.05, 0.55];
  const path: Pt2[] = [...(open[0] ? [[a, d] as Pt2] : [[a - 0.12, 0] as Pt2, [a - 0.12, d - 0.05] as Pt2, [a - 0.05, d] as Pt2]), ...(open[1] ? [[b, d] as Pt2] : [...Array.from({ length: 6 }, (_, i): Pt2 => { const t = (i / 5) * (Math.PI / 2); return [b - 0.2 + Math.sin(t) * r, d - r + Math.cos(t) * r]; }), [b + 0.35, 0] as Pt2])];
  for (const [k, y] of ys.entries()) {
    p.run(path, [[-0.9, y - 0.16], [0, y - 0.16], [0, y + 0.02], [-0.9, y + 0.02]], m);
    p.box(m, a, b, y - 0.15, y + 0.02, -1.1, d - 0.8, true);
    // rail: bars at even steps along the whole path
    for (const [v, w] of [[y + 0.95, 0.035], [y + 0.12, 0.022]]) for (let i = 0; i + 1 < path.length; i++) p.limb(white, [path[i][0], v, path[i][1]], [path[i + 1][0], v, path[i + 1][1]], w, w, 4);
    let rest = 0;
    for (let i = 0; i + 1 < path.length; i++) {
      const [s, t] = [path[i], path[i + 1]], long = Math.hypot(t[0] - s[0], t[1] - s[1]);
      for (; rest < long; rest += 0.125) { const f = rest / long, [x, z] = [s[0] + (t[0] - s[0]) * f, s[1] + (t[1] - s[1]) * f]; p.detail(0.1, () => p.box(white, x - 0.011, x + 0.011, y + 0.12, y + 0.95, z - 0.011, z + 0.011)); }
      rest -= long;
    }
    // some have cloth behind the bars
    if (chance(k, Math.round(a)) < 0.28) p.box(['#c6c0b0', '#b4afa4', '#cfc8b4'][k % 3], a + 0.05, open[1] ? b : b - 0.3, y + 0.14, y + 0.9, d - 0.05, d - 0.035, true);
    if (pane) { const x = pane; for (const [u, v] of [[-1.0, -0.96], [0.0, 0.04], [0.82, 0.86]]) p.box(white, x - 0.02, x + 0.02, y + 0.02, y + 2.05, u, v, true); p.box(white, x - 0.02, x + 0.02, y + 2.0, y + 2.05, -1, 0.86, true); p.box(white, x - 0.02, x + 0.02, y + 1.0, y + 1.04, -1, 0.86, true); p.box('#b7bfbd', x - 0.008, x + 0.008, y + 0.05, y + 2.0, -0.97, 0.83, true); }
  }
};

/** plain wall with windows in the depth of a recess, one storey high, before which nothing stands: [middle, width, sill, head] */
export const flushWall = (a: number, b: number, y0: number, y1: number, holes: Array<[number, number, number, number]>, m: Mat, sash: Mat): Draw => (p) => {
  const wins = holes.map(([x, w, lo, hi]): Win => ({ x, w, lo, hi }));
  p.wall(m, a, b, y0, y1, wins, 0, 0.26);
  p.box(m, a, b, y1 - 0.02, y1, -1.1, 0, true);
  for (const o of wins) { glazing(p, sash, GLASS, o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, -0.2, [o.x], [], 0.08); p.box('#a9a498', o.x - o.w / 2 - 0.04, o.x + o.w / 2 + 0.04, o.lo - 0.05, o.lo, -0.02, 0.07); }
};

/** low white grilles across the foot of tall windows: [middle, width, sill] */
export const grilles = (list: Array<[number, number, number]>, m: Mat): Draw => (p) => p.detail(0.05, () => { for (const [x, w, y] of list) p.railing(m, x - w / 2 + 0.02, x + w / 2 - 0.02, y + 0.03, 0.32, 0.0, 0.1, 0.016); });

/** eave of a flat slab that carries a terrace, a white storey behind it, a second terrace and a second storey further back. `rails`: colours of the two parapets; `z`: how far back the two storeys stand; `y`: slab, second slab, top */
export const terraces = (from: number, to: number, y: Pt, high: number, z: Pt, rails: [Mat, Mat], slab: Mat, step: number, ends: [number, number], corner: [boolean, boolean] = [false, false]): Draw => (p) => {
  const [y0, y1] = y, white = 'sash#e4e2dc', plaster = '#d6d2c8';
  p.box(slab, from - ends[0], to + ends[1], y0, y0 + 0.24, -0.5, 1.25, true); p.box('metal#8c8f8a', from - ends[0], to + ends[1], y0 + 0.24, y0 + 0.3, -0.5, 1.28, true);
  const whole = [from, to];
  [[y0 + 0.3, y1, z[0], 1.17, rails[0]] as const, [y1 + 0.2, high, z[1], z[0] + 0.55, rails[1]] as const].forEach(([a, b, back, rim, rail], level) => {
    // round a corner the storeys stand back from both streets
    const [from, to] = [whole[0] - (corner[0] ? back : 0), whole[1] + (corner[1] ? back : 0)], n = Math.max(1, Math.round((to - from) / step)), w = (to - from) / n, [l, r] = [level ? (corner[0] ? 1.95 : 0) : ends[0] - (corner[0] ? back : 0), level ? (corner[1] ? 1.95 : 0) : ends[1] - (corner[1] ? back : 0)];
    p.box(plaster, from, to, a - 0.1, b, back - 0.3, back + 0.05);
    for (let i = 0; i < n; i++) {
      const x = from + (i + 0.5) * w, wide = chance(i, level + 3) > 0.45, u = wide ? w * 0.4 : w * 0.24, lo = wide ? a + 0.05 : a + 0.75;
      glazing(p, white, GLASS, x - u, x + u, lo, b - 0.32, back + 0.06, wide ? [x - u / 3, x + u / 3] : [x], [], 0.06);
      // awnings of the flats, more of them out than in
      if (chance(i, level + 11) > 0.62) { const m = ['#e6e1d3', '#d9cfae', '#dedbd2'][Math.floor(chance(i, level + 5) * 3)], q = w * 0.46; p.quad(m, [x - q, b - 0.62, back + 1.25], [x + q, b - 0.62, back + 1.25], [x + q, b - 0.12, back + 0.12], [x - q, b - 0.12, back + 0.12]); p.quad(m, [x - q, b - 0.12, back + 0.12], [x + q, b - 0.12, back + 0.12], [x + q, b - 0.62, back + 1.25], [x - q, b - 0.62, back + 1.25]); p.box(m, x - q, x + q, b - 0.78, b - 0.62, back + 1.24, back + 1.26, true); }
      if (chance(i, level + 21) > 0.55) p.detail(0.12, () => { const c = x + (chance(i, 31) - 0.5) * w * 0.5; p.box('#8d8a82', c - 0.45, c + 0.45, a, a + 0.4, rim - 0.5, rim - 0.12, true); for (let k = 0; k < 14; k++) { const s = c - 0.42 + chance(k, i) * 0.84, t = 0.3 + chance(k, i + 9) * 0.75; p.limb(k % 3 ? '#587043' : '#7c8f52', [s, a + 0.36, rim - 0.3], [s + (chance(k, 3) - 0.5) * 0.5, a + 0.36 + t, rim - 0.3 + (chance(k, 4) - 0.5) * 0.5], 0.08, 0.02, 4); } });
      // panes between the flats
      if (i && i % 3 === 0) p.box('sash#c9d0cd', x - w / 2 - 0.015, x - w / 2 + 0.015, a, a + 1.7, back, rim - 0.05, true);
    }
    p.box(level ? 'metal#7d817f' : plaster, from - 0.1, to + 0.1, b, b + 0.2, back - 0.6, level ? back + 0.75 : z[0] + 0.65, true);
    p.railing(rail, from - l + 0.05, to + r - 0.05, a, 0.92, rim, 0.13, 0.02);
    p.box(rail, from - l, to + r, a + 0.9, a + 0.96, rim - 0.03, rim + 0.03, true);
    if (level) p.box(rail, from - l, to + r, a + 0.08, a + 0.82, rim - 0.03, rim - 0.015, true);
  });
};

/** flat roof over the pavement before the shops: boards below, a dark edge, small lamps */
export const canopy = (from: number, to: number, y: number, d: number, under: Mat, edge: Mat): Draw => (p) => {
  p.quad(under, [from, y, 0], [to, y, 0], [to, y, d], [from, y, d]); p.quad(edge, [from, y + 0.26, d], [to, y + 0.26, d], [to, y + 0.3, 0], [from, y + 0.3, 0]);
  p.run([[from, 0], [from, d], [to, d], [to, 0]], [[0, y], [0, y + 0.26], [0.04, y + 0.27], [0.04, y + 0.33], [-0.1, y + 0.33]], [under, edge, edge, edge]);
  p.detail(0.06, () => { for (let z = 0.3; z < d; z += 0.3) p.box('#a79c88', from, to, y - 0.012, y, z - 0.012, z + 0.012, true); });
  for (let x = from + 0.9; x < to; x += 1.75) { p.box('metal#4b4b4a', x - 0.09, x + 0.09, y - 0.05, y, d - 0.75, d - 0.57, true); p.quad('glow#f3e2bd', [x - 0.06, y - 0.052, d - 0.72], [x + 0.06, y - 0.052, d - 0.72], [x + 0.06, y - 0.052, d - 0.6], [x - 0.06, y - 0.052, d - 0.6]); }
};

// ---------------------------------------------------------------- Hoher Markt 3
/** frame of pale concrete round fields of veined marble, square windows in brass: `axes`, `half` of a field, `ys` feet of the storeys, `h` of a storey */
export const stoneGrid = (long: number, axes: number[], half: number, ys: number[], h: number, m: Mat): Draw => (p) => {
  const edges = [0, ...axes.flatMap((x) => [x - half, x + half]), long];
  for (const [k, y] of ys.entries()) {
    p.box(m, 0, long, y + h - 0.36, y + h, 0, 0.07, true);
    for (let i = 0; i < edges.length; i += 2) p.box(m, edges[i], edges[i + 1], y, y + h - 0.36, 0, 0.07);
    axes.forEach((x, i) => {
      // slabs of marble, each with its own tint, matched in pairs beside the window
      const tone = (n: number) => ['#a5a99c', '#9da296', '#adaf9f', '#a2a08f', '#98a096'][Math.floor(chance(i * 7 + n, k + 1) * 5)], [lo, hi, w] = [y + 0.77, y + 2.82, 0.86];
      p.flat(tone(1), x - half, x - w, y, y + h - 0.36, 0.012); p.flat(tone(2), x + w, x + half, y, y + h - 0.36, 0.012); p.flat(tone(3), x - w, x + w, y, lo, 0.012); p.flat(tone(4), x - w, x + w, hi, y + h - 0.36, 0.012);
      p.detail(0.08, () => { for (let v = 0; v < 6; v++) { const u = x - w + 0.1 + chance(v, i + k) * 1.5, t = 0.15 + chance(v, i + 40) * 0.45; p.flat('#837f6c', u, u + 0.03, lo - 0.02 - t, lo - 0.02, 0.016); } });
      const brass = 'metal#a9975c';
      for (const [a, b, c, d] of [[-w, w, lo, lo + 0.09], [-w, w, hi - 0.09, hi], [-w, -w + 0.09, lo, hi], [w - 0.09, w, lo, hi]]) p.box(brass, x + a, x + b, c, d, -0.02, 0.09);
    });
  }
};

/** storey of white plaster over the eaves, set back by `back`, with square windows in brass; a thin dark roof over it */
export const whiteTop = (from: number, to: number, y0: number, y1: number, back: number, axes: number[], half: number): Draw => (p) => {
  const z = -back + 0.06;
  p.box('#d9d8d2', from, to, y0, y1, z - 0.3, z);
  for (const x of axes) { p.box('metal#a9975c', x - half - 0.07, x + half + 0.07, y0 + 0.42, y1 - 0.38, z, z + 0.06); p.flat(GLASS, x - half, x + half, y0 + 0.49, y1 - 0.45, z + 0.065); p.flat('sash#c9c6bc', x - half, x - half + 0.35, y0 + 0.49, y1 - 0.45, z + 0.068); }
  p.box('metal#4e5450', from - 0.05, to + 0.05, y1, y1 + 0.12, z - 1, z + 0.5, true); p.detail(0.05, () => p.railing('metal#4e5450', from, to, y1 + 0.12, 0.3, z + 0.35, 0.5, 0.02));
};

/** gate of the museum in the first bay: panels of grey sheet metal in a frame of stone, its name in white and dark letters */
export const museumGate = (x0: number, x1: number, top: number): Draw => (p) => {
  const z = 0.42, m = 'metal#8f9294', seams = [0, 0.9, 1.5, 2.35, 3.1, 4.05, 4.7, top - 0.25];
  p.box('#b9b8b2', x0 - 0.2, x1 + 0.2, 0, top, 0, z - 0.06, true); p.flat('#5d6062', x0, x1, 0.02, top - 0.2, z - 0.055);
  for (let j = 0; j + 1 < seams.length; j++) {
    const cuts = [x0, ...(j % 2 ? [x0 + (x1 - x0) * (0.3 + chance(j) * 0.4)] : [x0 + (x1 - x0) * 0.28, x0 + (x1 - x0) * (0.55 + chance(j) * 0.2)]), x1], whole = j > 5;
    const list = whole ? [x0, x1] : cuts;
    for (let i = 0; i + 1 < list.length; i++) p.box(m, list[i] + 0.012, list[i + 1] - 0.012, seams[j] + 0.012, seams[j + 1] - 0.012, z - 0.05, z);
  }
  const c = (x0 + x1) / 2;
  p.text('sash#eceae5', 'WIEN MUSEUM', c, 5.72, 0.27, z, 0.02, 6.1); p.text('sash#3a3c3e', 'RÖMERMUSEUM', c, 5.3, 0.27, z, 0.02, 6.1);
};

/** wide windows of the storey over the shops: steel bars before pale curtains, a low rail of brass across the middle; [middle, width, sill, head] */
export const bandWindows = (list: Array<[number, number, number, number]>, m: Mat, rail: Mat): Draw => (p) => {
  for (const [x, w, lo, hi] of list) {
    glazing(p, m, GLASS, x - w / 2, x + w / 2, lo, hi, -0.2, [-0.3, -0.1, 0.1, 0.3].map((t) => x + t * w), [hi - 0.55], 0.055);
    p.detail(0.08, () => { for (let k = 0; k < 14; k++) { const u = x - w / 2 + 0.05 + (k / 14) * (w - 0.1); if (chance(k, Math.round(x * 3)) > 0.3) p.flat(k % 2 ? 'sash#b9b8b0' : 'sash#a9a8a1', u, u + w / 16, lo + 0.05, hi - 0.6, -0.195); } });
    p.detail(0.1, () => { for (let u = x - w * 0.3; u <= x + w * 0.3; u += 0.11) p.box(rail, u - 0.012, u + 0.012, lo + 0.05, lo + 0.95, -0.1, -0.08); });
    p.box(rail, x - w * 0.31, x + w * 0.31, lo + 0.93, lo + 0.99, -0.11, -0.07);
  }
};

// ---------------------------------------------------------------- Bauernmarkt 20-24
/** sheet of gilt metal with leaf-shaped holes; four corners from the lower left, seen from both sides */
const leafSheet = (p: Part, c: [Pt3, Pt3, Pt3, Pt3], cols: number, rows: number, m: Mat, seed: number): void => {
  const at = (u: number, v: number): Pt3 => [0, 1, 2].map((k) => (c[0][k] * (1 - u) + c[1][k] * u) * (1 - v) + (c[3][k] * (1 - u) + c[2][k] * u) * v) as Pt3;
  const [a, b, d] = [c[0], c[1], c[3]], n = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])], l = Math.hypot(...n), up = (q: Pt3, h: number): Pt3 => [q[0] + (n[0] / l) * h, q[1] + (n[1] / l) * h, q[2] + (n[2] / l) * h];
  p.quad(m, c[0], c[1], c[2], c[3]); p.quad('metal#4a4538', c[3], c[2], c[1], c[0]);
  p.detail(0.16, () => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const u = (i + 0.5 + (j % 2 ? 0.22 : -0.22)) / cols, v = (j + 0.5) / rows, t = (chance(i * 9 + j, seed) - 0.5) * 2.2, [e, f] = [0.40 / cols, 0.42 / rows], tip = (r: number, s: number): Pt3 => at(u + (Math.cos(t) * s - Math.sin(t) * r) * e, v + (Math.sin(t) * s + Math.cos(t) * r) * f);
    for (const h of [0.008, -0.008]) { const q = [tip(-1, 0), tip(0, 0.5), tip(1, 0), tip(0, -0.5)].map((w) => up(w, h)); if (h > 0) p.quad('metal#34322c', q[0], q[1], q[2], q[3]); else p.quad('metal#cdbf92', q[3], q[2], q[1], q[0]); }
  } });
};
type Pt3 = [number, number, number];
/** black windows of two storeys behind awnings of gilt sheet metal on arms: the upper ones stand out like roofs, the lower ones hang before the shops. `axes`, half width of a window */
export const giltAwnings = (axes: number[], half: number): Draw => (p) => axes.forEach((x, i) => {
  const black = 'metal#232426', gilt = 'metal#a8965a', out = 1.25 + chance(i) * 0.3, y = 7.55 - chance(i, 2) * 0.25;
  glazing(p, black, GLASS, x - half, x + half, 5.75, 8.05, 0.02, [x - half / 2, x, x + half / 2], [6.9], 0.1);
  leafSheet(p, [[x - half - 0.15, y, out], [x + half + 0.15, y, out], [x + half + 0.15, 8.5, 0.12], [x - half - 0.15, 8.5, 0.12]], 9, 5, gilt, i);
  for (const s of [-1, 1]) { p.limb(black, [x + s * (half + 0.12), 7.0, 0], [x + s * (half + 0.12), y, out], 0.035, 0.035, 5); p.limb(black, [x + s * (half + 0.15), 8.48, 0.1], [x + s * (half + 0.15), y - 0.02, out], 0.03, 0.03, 4); }
  if (i % 4 === 3) return;
  leafSheet(p, [[x - half - 0.05, 2.95, 0.62], [x + half + 0.05, 2.95, 0.62], [x + half + 0.05, 4.95, 0.34], [x - half - 0.05, 4.95, 0.34]], 8, 6, gilt, i + 20);
  for (const s of [-1, 1]) p.limb(black, [x + s * half, 4.75, 0.02], [x + s * half, 3.0, 0.6], 0.03, 0.03, 4);
});
/** dark shopfronts set into deep openings: [middle, width, head] */
export const darkShops = (list: Array<[number, number, number]>): Draw => (p) => list.forEach(([x, w, hi], i) => {
  const [a, b, z] = [x - w / 2, x + w / 2, -0.28], m = 'metal#2b2c2e', door = i % 3 === 1;
  p.flat('#4d4a45', a, b, 0.05, hi, z - 0.7); p.box('glow#e0d3b8', a + 0.1, b - 0.1, hi - 0.14, hi - 0.09, z - 0.5, z - 0.35);
  for (const [u, s, e] of [[a, z, z - 0.7], [b, z - 0.7, z]]) p.quad('#3c3a37', [u, 0, s], [u, 0, e], [u, hi, e], [u, hi, s]);
  p.box('#55524c', a, b, 0, 0.06, z - 0.7, z, true);
  p.detail(0.1, () => { for (let k = 0; k < 8; k++) { const u = a + 0.3 + (k * (w - 0.6)) / 7, h = 0.5 + chance(k, i) * 0.9; p.box(['#8b7f6c', '#a39a88', '#5f6a6c', '#77604f'][Math.floor(chance(k, i + 5) * 4)], u - 0.11, u + 0.11, 0.35, 0.35 + h, z - 0.6, z - 0.4); } });
  if (!door) p.box(m, a, b, 0, 0.34, z - 0.04, z + 0.04);
  for (const u of [a + 0.04, ...(door ? [x - 0.55, x + 0.55] : [x]), b - 0.04]) p.box(m, u - 0.04, u + 0.04, 0, hi, z - 0.04, z + 0.05);
  for (const v of [2.75, hi - 0.05]) p.box(m, a, b, v - 0.05, v + 0.05, z - 0.04, z + 0.05);
});

// ---------------------------------------------------------------- Hoher Markt 5
export interface PlainStorey { lo: number; hi: number; hood?: number; panel?: [number, number] }
/** round corner in facets, a window in each, with all storeys of the house. `path`: its corners, y0 to y1 the wall, `belts`: [foot, head, how far out] */
export const facets = (path: Pt2[], y0: number, y1: number, w: number, storeys: PlainStorey[], belts: Array<[number, number, number]>, wall: Mat, seam: Mat, trim: Mat, sash: Mat): Draw => (p) => {
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]], long = Math.hypot(b[0] - a[0], b[1] - a[1]), q = new Part(), x = long / 2, wins = storeys.map((s): Win => ({ x, w, lo: s.lo, hi: s.hi }));
    // one storey after the other: a wall takes windows side by side, not one over the other
    wins.forEach((o, k) => q.wall(wall, 0, long, k ? (wins[k - 1].hi + o.lo) / 2 : y0, k + 1 < wins.length ? (o.hi + wins[k + 1].lo) / 2 : y1, [o], 0, 0.24));
    q.detail(0.05, () => { for (let v = y0 + 0.45, k = 0; v < y1 - 0.2; v += 0.45, k++) { const o = wins.find((s) => v > s.lo - 0.2 && v < s.hi + 0.2); for (const [s, t] of o ? [[0, x - w / 2 - 0.18], [x + w / 2 + 0.18, long]] : [[0, long]]) q.box(seam, s, t, v - 0.009, v + 0.009, 0, 0.004); if (!o) q.box(seam, x + (k % 2 ? 0.7 : -0.5), x + (k % 2 ? 0.715 : -0.485), v, v + 0.45, 0, 0.004); } });
    storeys.forEach((s, k) => {
      q.casement(wins[k], -0.17, sash, 2, s.hi - s.lo > 1.9 ? 3 : 2, PANE); q.surround(trim, wins[k], 0, 0.16, 0.06, 0.12);
      if (s.hood) { q.box(trim, x - w / 2 - 0.2, x + w / 2 + 0.2, s.hi + 0.16, s.hood - 0.16, 0, 0.05); q.box(trim, x - w / 2 - 0.32, x + w / 2 + 0.32, s.hood - 0.16, s.hood, 0, 0.24, true); }
      if (s.panel) for (const [u, v] of [[0.06, x - w / 2 - 0.28], [x - w / 2 - 0.12, x + w / 2 + 0.12], [x + w / 2 + 0.28, long - 0.06]]) { q.box(trim, u, v, s.panel[0], s.panel[1], 0, 0.035); q.box(wall, u + 0.1, v - 0.1, s.panel[0] + 0.12, s.panel[1] - 0.12, 0.035, 0.04); }
    });
    p.add(q, a[0], 0, a[1], Math.atan2(-(b[1] - a[1]), b[0] - a[0]));
  }
  for (const [lo, hi, d] of belts) p.run(path, [[0, lo], [d * 0.45, lo + (hi - lo) * 0.2], [d * 0.6, lo + (hi - lo) * 0.55], [d, lo + (hi - lo) * 0.7], [d, hi], [-0.3, hi + d * 0.12]], trim);
};
/** flat strips of trim with a sunk field, one over the other between belts: middles, width, [foot, head] of each */
export const lisenes = (xs: number[], w: number, spans: Pt[], trim: Mat, field: Mat): Draw => (p) => { for (const x of xs) for (const [a, b] of spans) { p.box(trim, x - w / 2, x + w / 2, a, b, 0, 0.07); p.box(field, x - w / 2 + 0.13, x + w / 2 - 0.13, a + 0.16, b - 0.16, 0.07, 0.075); } };

// ---------------------------------------------------------------- Hoher Markt 4
/** flat front of plaster in large fields: thin sunk joints, upright and level */
export const plasterFields = (long: number, ups: number[], levels: number[], y0: number, y1: number, m: Mat): Draw => (p) => p.detail(0.08, () => {
  for (const x of ups) p.box(m, x - 0.012, x + 0.012, y0, y1, 0, 0.006); for (const y of levels) p.box(m, 0, long, y - 0.012, y + 0.012, 0, 0.006);
});
/** roller shutters let down before some of the windows: [middle, width, sill, head, share] */
export const shutters = (list: Array<[number, number, number, number, number]>, m: Mat): Draw => (p) => { for (const [x, w, lo, hi, t] of list) { const y = hi - (hi - lo) * t; p.box(m, x - w / 2, x + w / 2, y, hi, -0.16, -0.12); p.detail(0.05, () => { for (let v = y + 0.09; v < hi; v += 0.09) p.box('#4f3f34', x - w / 2, x + w / 2, v - 0.008, v + 0.008, -0.12, -0.117); }); } };
