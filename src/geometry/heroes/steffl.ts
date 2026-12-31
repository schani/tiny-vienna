import type { BuildingRecord, Pt2 } from '../../types';
import { area, Part, type V3 } from './iconicKit';
import { shrub } from './palaceKit';

/**
 * Kaufhaus Steffl, Kärntner Straße 19, OSM 'w170277876'. Kärntner Straße front from
 * reference/streets/heroes/steffl/front-stef-44 (2012) and shop-1 (2014), Rauhensteingasse from front-stef-40,
 * roof from the city's LOD2.1 model and the 2025 orthophoto; light boxes and banner from a dusk photo of the 2020s.
 */
const WHITE = '#e4e5e1';
const BRONZE = '#4b4040';
const STEEL = 'metal#c3c6c6';
const BAR = '#d7dcda';
const TEAL = '#6f9c98';
const ROOF = 'seam#95a5a1';
const DECK = '#8b9690';
const TOP = 26.8;

const ROWS: Pt2[] = [[14.2, 16.3], [17.3, 19.4], [20.4, 22.5], [23.5, 25.6]];

const EDGE = 'metal#d3d6d8';
const INK = '#17181a';

/** a wordmark w wide around the middle, its letters stretched to h; `slant` leans them forward */
function word(text: string, w: number, h: number, { serif = false, slant = 0, pitch = 6.4, y = 0, ink = INK } = {}): Part {
  const p = new Part();
  p.text(ink, text, 0, 0, 1, 0, 0, pitch, serif);
  let half = 0;
  for (let i = 0; i < p.pos.length; i += 3) half = Math.max(half, Math.abs(p.pos[i]));
  const k = w / 2 / half;
  for (let i = 0; i < p.pos.length; i += 3) {
    p.pos[i] = p.pos[i] * k + (p.pos[i + 1] - 0.5) * h * slant;
    p.pos[i + 1] = y + (p.pos[i + 1] - 0.5) * h;
  }
  p.slim.fill(h / 7);
  return p;
}
const both = (...parts: Part[]): Part => {
  const p = new Part();
  for (const q of parts) p.add(q, 0, 0, 0);
  return p;
};
const ring = (r0: number, r1: number, y = 0, a0 = 0, a1 = Math.PI * 2, x = 0): Part => {
  const p = new Part();
  p.arc(INK, x, y, r0, r1, 0, 0.004, a0, a1, 28);
  return p;
};
const stripes = (): Part => {
  const p = new Part();
  for (let i = 0; i < 3; i++) {
    const [x, h] = [-0.25 + i * 0.18, 0.14 + i * 0.12];
    p.quad(INK, [x, -0.02, 0], [x + 0.14, -0.02, 0], [x + 0.14 - h * 0.55, -0.02 + h, 0], [x - h * 0.55, -0.02 + h, 0]);
  }
  return p;
};

/**
 * The cubes from the top down, those on the outer post first: street side, then the sides along the street.
 * After a photo from the 2020s; the names on the undersides, which the map never shows, have moved to a side.
 */
const BRANDS: Array<Array<[Part, Part]>> = [
  [
    [word('TOM FORD', 1.06, 0.15), word('CHLOE', 0.8, 0.2, { slant: 0.2 })],
    [both(ring(0.22, 0.27, 0.12), word('B', 0.17, 0.25, { y: 0.12 }), word('BOGNER', 0.72, 0.11, { y: -0.36 })), both(stripes(), word('adidas', 0.8, 0.24, { y: -0.22, pitch: 5.7 }))],
    [word('LIU·JO', 0.96, 0.2), word('PINKO', 0.98, 0.16, { pitch: 8.5 })],
    [word('MOSCHINO', 1.16, 0.26, { pitch: 6 }), word('POLO', 0.94, 0.22, { serif: true, pitch: 8 })],
    [word('TUMI', 0.98, 0.27, { pitch: 5.8 }), word('GIVENCHY', 1.14, 0.14, { pitch: 7.4 })],
  ],
  [
    [both(ring(0.17, 0.215, 0.2, -2.2, 2.4, -0.18), ring(0.17, 0.215, 0.1, 0.6, 5.4, 0.24), ring(0.17, 0.215, -0.26, 1.2, 6.6, 0.02)), both(ring(0.19, 0.235, 0.16, -1.6, 2.6, -0.16), ring(0.19, 0.235, -0.12, 0.8, 5.6, 0.18))],
    [word('KENZO', 0.94, 0.19), word('SANDRO', 1.02, 0.12, { pitch: 9, ink: '#5d6064' })],
    [word('JOOP!', 0.88, 0.22), word('CORNELIANI', 1.12, 0.12, { serif: true, ink: '#5d6064' })],
    [word('MSGM', 0.94, 0.2, { slant: 0.12 }), word('CALVIN KLEIN', 1.16, 0.13, { ink: '#5d6064' })],
    [word('LONGCHAMP', 1.14, 0.13, { serif: true, pitch: 7 }), word('SAMSONITE', 1.12, 0.17)],
  ],
];

/** tall block capitals STEFFL, h high, foot at y, readable from +z */
function steffl(h: number, w: number, gap: number): Part {
  const p = new Part();
  const t = w * 0.32;
  const M = 'glow#eceeed';
  [...'STEFFL'].forEach((ch, i) => {
    const x = (i - 2.5) * (w + gap) - w / 2;
    const bar = (y: number, x0 = 0, x1 = w) => p.box(M, x + x0, x + x1, y, y + t, 0, 0.16, true);
    const stem = (x0: number, y0 = 0, y1 = h) => p.box(M, x + x0, x + x0 + t, y0, y1, 0, 0.16, true);
    if (ch === 'T') {
      bar(h - t);
      stem((w - t) / 2);
    } else if (ch === 'S') {
      bar(h - t);
      bar(h * 0.5);
      bar(0);
      stem(0, h * 0.5, h);
      stem(w - t, 0, h * 0.5 + t);
    } else {
      stem(0);
      if (ch !== 'L') {
        bar(h - t);
        bar(h * 0.52, 0, w * 0.85);
      }
      if (ch !== 'F') bar(0);
    }
  });
  return p;
}

/** Kärntner Straße: concave white wall with ribbon windows over a two-storey bronze show window */
function wall(p: Part, ring: Pt2[]) {
  const pts = ring.slice(1, 9);
  const run = pts.reduce((l, q, i) => (i ? [...l, l[i - 1] + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1])] : l), [0]);
  const N = 20;
  const at = (s: number): Pt2 => {
    const i = Math.min(run.length - 2, Math.max(0, run.findIndex((r) => r >= s) - 1));
    const k = (s - run[i]) / (run[i + 1] - run[i]);
    return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
  };
  const len = run[run.length - 1];
  for (let i = 0; i < N; i++)
    p.on(at((i * len) / N), at(((i + 1) * len) / N), (q, l) => {
      const pier = i === 0 || i === N - 1;
      const wins = pier ? [] : ROWS.map(([lo, hi]) => ({ x: l / 2, w: l, lo, hi }));
      let y = 13;
      for (const w of wins) {
        q.wall(WHITE, 0, l, y, w.hi, [w], 0, 0.22);
        q.pane(w, -0.2, BAR, 1, 0, 0.05, i % 5 === 3 ? '#93a5a6' : '#6c8086');
        y = w.hi;
      }
      q.flat(WHITE, 0, l, y, TOP, 0);
      q.box('#cfd3d1', 0, l, TOP - 0.06, TOP + 0.12, -0.35, 0.08, true);
      // bronze frame, dark glazing with a teal band between the storeys
      if (pier) q.box(BRONZE, 0, l, 4.4, 13.6, 0, 0.5, true);
      else {
        q.box(BRONZE, 0, l, 12.5, 13.6, 0, 0.5);
        q.box(BRONZE, 0, l, 4.4, 5.6, 0, 0.5);
        q.curtain('domwarm#4c3c2b', l, 5.6, 8.7, 0.12, i);
        q.flat(TEAL, 0, l, 8.7, 9.35, 0.14);
        q.curtain('domwarm#574531', l, 9.35, 12.5, 0.12, N + i, 0, 1.1);
        if (i % 3 === 1) q.box('#2f2b29', 0, 0.06, 5.6, 12.5, 0.12, 0.2);
        // drapes behind the panes
        q.box('#6d5843', l * 0.3, l * 0.42, 6 + (i % 4) * 0.2, 8.2, 0.12, 0.14);
        q.box('#6d5843', l * 0.62, l * 0.72, 9.8, 11.6 + (i % 3) * 0.25, 0.12, 0.14);
      }
      // recessed glazed ground floor under a lit soffit
      const door = i > 5 && i < 14;
      q.pane({ x: l / 2, w: l, lo: 0.2, hi: 4.4 }, -0.75, door ? '#8f9496' : '#54595b', 1, door ? 0 : 1, 0.05, i % 4 === 1 ? '#a79cae' : '#b9b0bb');
      q.quad('#5a5052', [0, 4.4, -0.75], [l, 4.4, -0.75], [l, 4.4, 0.5], [0, 4.4, 0.5]);
      if (i % 2) q.quad('glow#fff3df', [l * 0.3, 4.38, -0.35], [l * 0.7, 4.38, -0.35], [l * 0.7, 4.38, -0.05], [l * 0.3, 4.38, -0.05]);
      if (i === 5 || i === 14) q.lathe('metal#a9a4ae', [[0.36, 0.2], [0.36, 3.9], [0.5, 4.4]], l / 2, -0.1, 12);
      if (pier) q.box('#8d8f8f', 0, l, 0.2, 4.4, -0.75, 0, true);
    });
}

/** glass lift, steel frame, light boxes, banner and letters, drawn on the chord of the front */
function frame(p: Part, len: number) {
  const [Z0, Z1] = [1.5, 1.86];
  const posts = [1, 5.8, 9.2, len - 1.1];
  // lift shaft
  const [a, b, d, h] = [6.1, 8.9, 1.3, 29.4];
  const back = -1.2;
  p.box('dom#a3bfba', a, b, 0.2, h, back, d);
  for (let y = 0.2, k = 0; y < h; y += 3.1, k++) {
    p.box(STEEL, a - 0.04, b + 0.04, y, y + 0.1, back, d + 0.05);
    if (k % 2) p.box('dom#b3cbc6', a + 0.12, (a + b) / 2 - 0.06, y + 0.1, Math.min(h, y + 3.1), 0, d + 0.02);
    else p.box('dom#8fada8', (a + b) / 2 + 0.06, b - 0.12, y + 0.1, Math.min(h, y + 3.1), 0, d + 0.02);
  }
  for (const x of [a, (a + b) / 2, b]) p.box(STEEL, x - 0.06, x + 0.06, 0.2, h + 0.1, d - 0.02, d + 0.08);
  for (const x of [a - 0.05, b - 0.05]) for (const z of [-0.3, 0.5]) p.box(STEEL, x, x + 0.1, 0.2, h, z, z + 0.1);
  p.box('domwarm#b9c7c1', a + 0.25, b - 0.25, 15.8, 18.2, 0, d + 0.04);
  p.box(STEEL, a + 0.15, b - 0.15, 15.4, 15.8, 0, d + 0.06);

  const [lo, hi] = [5.4, 31.6];
  for (const x of posts) p.box(STEEL, x - 0.2, x + 0.2, lo, hi, Z0, Z1, true);
  for (const y of [lo, hi - 0.36]) p.box(STEEL, posts[0] - 0.2, posts[3] + 0.2, y, y + 0.36, Z0, Z1, true);
  p.box(STEEL, posts[1] + 0.95, posts[1] + 1.2, lo, hi, Z0 + 0.05, Z1 - 0.05, true);
  const arm = (x: number, y: number, to: V3, r = 0.09) => p.limb(STEEL, [x, y, Z0 + 0.1], to, r, r, 5);
  for (const [x, s] of [[posts[0], 1], [posts[3], -1]]) {
    arm(x, 31.2, [x, 27, -0.6]);
    arm(x, 31.2, [x + s * 0.9, 27, -0.9]);
    arm(x + s * 3, 31.3, [x + s * 1.4, 27, -0.9]);
    arm(x + s * 3, 31.3, [x + s * 1.9, 27, -1]);
  }
  for (const y of [13.2, 19.9, 26])
    for (const x of [posts[0], posts[2], posts[3]]) for (const s of [-0.7, 0.4]) arm(x, y, [x + s, y, -0.9], 0.04);

  // light boxes of the brands: upright cubes on struts that come through from the front
  const H = 0.68;
  BRANDS.forEach((column, c) => {
    const [x, dx, ys] = c ? [posts[1], -1.05, [23.2, 20.4, 17.3, 14.2, 10.6]] : [posts[0], 1.15, [24.1, 21.2, 18.2, 15, 11.2]];
    column.forEach(([front, side], i) => {
      const [cx, y, cz] = [x + dx, ys[i], 2.75];
      p.box('lamp#fbfbf9', cx - H, cx + H, y - H, y + H, cz - H, cz + H, true);
      // slim aluminium angles hold the panes together
      for (const s of [-1, 1]) for (const t of [-1, 1]) {
        const at = (v: number, k: number): [number, number] => [v + k * H - 0.014, v + k * H + 0.014];
        p.box(EDGE, ...at(cx, s), y - H, y + H, ...at(cz, t), true);
        p.box(EDGE, cx - H, cx + H, ...at(y, s), ...at(cz, t), true);
        p.box(EDGE, ...at(cx, s), ...at(y, t), cz - H, cz + H, true);
      }
      p.add(side, cx - H - 0.008, y, cz, -Math.PI / 2);
      p.add(front, cx, y, cz - H - 0.008, Math.PI);
      p.add(front, cx, y, cz + H + 0.008);
      p.add(side, cx + H + 0.008, y, cz, Math.PI / 2);
      const back = -0.75;
      p.limb('#e9ebec', [cx - Math.sign(dx) * 0.25, y - 0.75, back], [cx, y - 0.2, cz - H], 0.075, 0.075, 6);
      p.box('#e9ebec', cx - Math.sign(dx) * 0.25 - 0.16, cx - Math.sign(dx) * 0.25 + 0.16, y - 0.91, y - 0.59, back - 0.05, back + 0.03, true);
      p.limb(STEEL, [x, y - 0.35, Z1 - 0.1], [cx - (Math.sign(dx) * H) / 2, y - 0.35, cz - H], 0.05, 0.05, 5);
    });
  });

  // sky bar banner: a lit box with a cocktail glass on both sides
  const [bx, y0, y1] = [posts[2], 19.6, 26.4];
  p.box('lamp#fafaf8', bx - 0.14, bx + 0.14, y0, y1, Z1, Z1 + 1.6, true);
  for (const [a, b, c, d] of [[y0 - 0.05, y0 + 0.03, Z1, Z1 + 1.6], [y1 - 0.03, y1 + 0.05, Z1, Z1 + 1.6], [y0, y1, Z1 - 0.03, Z1 + 0.03], [y0, y1, Z1 + 1.57, Z1 + 1.63]]) p.box(STEEL, bx - 0.17, bx + 0.17, a, b, c, d, true);
  for (const s of [-1, 1]) {
    const q = new Part();
    q.text(INK, 'SKY', 0, y0 + 5.65, 0.46, 0, 0);
    q.text(INK, 'BAR', 0, y0 + 5, 0.36, 0, 0);
    const [rim, tip, foot] = [y0 + 3.6, y0 + 1.75, y0 + 0.4];
    const rib = (k: number): [number, number] => [0.62 * (1 - k), rim + (tip - rim) * k];
    // the drink: stripes of light and dark towards the stem
    for (let k = 0; k < 9; k++) {
      const [[w, a], [v, b]] = [rib(0.12 + k * 0.095), rib(0.12 + (k + 1) * 0.095)];
      q.quad(['#24272a', '#6d7276', '#17191b'][k % 3], [-v, b, 0], [v, b, 0], [w, a, 0], [-w, a, 0]);
    }
    for (const t of [-1, 1]) q.quad(INK, [t * 0.62 - 0.02, rim, 0.002], [-0.02, tip, 0.002], [0.02, tip, 0.002], [t * 0.62 + 0.02, rim, 0.002]);
    for (const t of [-1, 1]) q.quad(INK, [-0.02, tip, 0.002], [t * 0.62 - 0.02, rim, 0.002], [t * 0.62 + 0.02, rim, 0.002], [0.02, tip, 0.002]);
    q.flat(INK, -0.64, 0.64, rim - 0.015, rim + 0.015, 0.002);
    q.flat(INK, -0.03, 0.03, foot, tip, 0.002);
    q.flat(INK, -0.4, 0.4, foot - 0.05, foot, 0.002);
    p.add(q, bx + s * 0.15, 0, Z1 + 0.8, (s * Math.PI) / 2);
  }

  // STEFFL twice, across the street, legible from both sides
  const word = steffl(2.1, 0.4, 0.12);
  for (const y of [6.3, 17.2]) {
    for (const s of [-1, 1]) p.add(word, posts[3] + s * 0.02, y, Z1 + 1.75, (s * Math.PI) / 2);
    for (const k of [0.45, 1.35]) p.box(STEEL, posts[3] - 0.04, posts[3] + 0.04, y + k, y + k + 0.08, Z1, Z1 + 3.2, true);
  }
}

/** Rauhensteingasse: curtain wall over a glazed entrance with a canopy */
function rear(p: Part, a: Pt2, b: Pt2, main: boolean) {
  p.on(a, b, (q, l) => {
    const n = Math.max(1, Math.round(l / 1.75));
    const w = l / n;
    q.flat('#9a9d9b', 0, l, 4.2, 5, 0);
    for (let y = 5, k = 0; y < TOP - 0.4; y += 3.6, k++) {
      const hi = Math.min(TOP - 0.3, y + 3.6);
      for (let i = 0; i < n; i++) q.pane({ x: (i + 0.5) * w, w, lo: y, hi }, 0.02, BAR, 1, 1, 0.08, (i + k) % 3 ? '#8ba09c' : '#7c918e');
    }
    q.flat(BAR, 0, l, TOP - 0.3, TOP, 0.02);
    for (let i = 0; i <= n; i++) q.box(BAR, Math.max(0, i * w - 0.05), Math.min(l, i * w + 0.05), 5, TOP, 0.02, 0.14);
    for (let i = 0; i < n; i++) q.pane({ x: (i + 0.5) * w, w, lo: 0.2, hi: 4.2 }, 0.01, '#8b8f8f', 2, 0, 0.07, '#4d5250');
    if (main) {
      q.box('#b9bdbc', 0, l, 4.3, 4.75, 0, 1.3, true);
      const word = steffl(2, 0.36, 0.1);
      q.add(word, l - 3.2, 5, 0.7);
      for (const x of [l - 4.4, l - 2]) q.box(BAR, x, x + 0.06, 5.9, 5.96, 0.1, 0.75);
    }
  });
}

export function buildSteffl(b: BuildingRecord): Part {
  const p = new Part();
  const o: Pt2[] = b.outer;
  wall(p, o);
  p.on(o[1], o[8], frame);
  for (let i = 17; i < 29; i++) rear(p, o[i], o[i + 1], i === 24);
  const plain = [...Array.from({ length: 9 }, (_, i) => i + 8), 29, 30, 31, 32, 33, 0];
  for (const i of plain) p.on(o[i], o[(i + 1) % o.length], (q, l) => q.flat('#cfcfc8', 0, l, 0.2, TOP, 0));

  p.volume(o, TOP - 1, TOP, DECK, null);
  // penthouse with its ribbed metal roof
  const roofs: V3[][] = [
    [[129.2, -34.6, 34], [134.7, -34.1, 34], [134.8, -36.2, 33.4], [141.4, -35.8, 33.3], [141.2, -33.4, 34], [157.9, -31.6, 34], [159.3, -36, 32.8], [157.5, -36.9, 32.6], [156, -38.3, 32.2], [154.9, -39.9, 31.9], [154.3, -40.1, 31.8], [152.2, -39.3, 32.1], [145.5, -39.4, 32.2], [127.7, -39.7, 32.7], [125.8, -39.7, 32.7]],
    [[173.4, -27.9, 33.6], [174, -32.1, 33.1], [180.6, -31.2, 33.1], [188.9, -36.5, 32.3], [185, -37.4, 32.3], [181.6, -37.7, 32.3], [178.3, -37.5, 32.4], [174.9, -36.9, 32.6], [171.7, -35.9, 32.7], [168.6, -34.4, 33], [167.4, -37.2, 32.8], [165.7, -36.2, 32.8], [163.9, -35.6, 32.9], [162, -35.4, 33], [160.2, -35.7, 33], [159.3, -36, 32.8], [157.9, -31.4, 33.5]],
    [[159.3, -24.5, 32.7], [161.9, -23.7, 32.7], [171.2, -20.7, 32.6], [170.8, -19.6, 32.5], [176.4, -17.7, 32.5], [176.6, -18.5, 32.6], [179.7, -17.6, 32.6], [174.9, -27.4, 33.5], [173.4, -27.9, 33.5], [157.9, -31.4, 33.4], [156, -25.6, 32.7]],
    [[141.3, -28.5, 32.7], [156, -25.6, 32.3], [157.9, -31.6, 34], [141.2, -33.4, 34], [129.2, -34.6, 34], [124.7, -30.3, 32.7]],
    [[179.7, -17.6, 32.6], [183.3, -16.6, 32.2], [185, -21.7, 32.2], [189.7, -36.1, 32.2], [188.9, -36.5, 32.3], [180.6, -31.2, 33], [180.9, -26.6, 32.8], [174.9, -27.4, 33.5]],
    [[141.3, -28.5, 32.3], [141, -26.2, 32.3], [147.2, -25.4, 32.3], [146.6, -23.2, 32.3], [154.2, -20.6, 32.3], [154.6, -20.5, 32.3], [156, -25.6, 32.3]],
    [[124.7, -30.3, 32.7], [129.2, -34.6, 34], [125.8, -39.7, 32.7], [123, -39.8, 31.8], [122, -30.6, 31.8]],
  ];
  p.faces(roofs, () => ROOF, TOP, '#aab4b0');
  const glazed = (ring: Pt2[], lo: number, hi: number, glass = '#5f7a80') =>
    ring.slice(0, -1).forEach((a, i) => p.on(a, ring[i + 1], (q, l) => q.pane({ x: l / 2, w: l - 0.1, lo, hi }, 0.06, BAR, Math.max(1, Math.round(l / 1.6)), 1, 0.07, glass)));
  glazed([[123, -39.8], [122, -30.6]], 27, 31.4);
  glazed([[122, -30.6], [124.7, -30.3], [141.3, -28.5]], 29, 31.6);
  glazed([[145.5, -39.4], [127.7, -39.7], [123, -39.8]], 29.6, 31.7);

  // roof lights over the shop floors
  const light = (ring: Pt2[], y: number, n: number, m = 'warm#5f7d92') => {
    p.volume(ring, y - 1.6, y, m, '#c9cecb');
    const [a, b1, c, d] = ring;
    for (let i = 0; i <= n; i++) {
      const at = (u: Pt2, v: Pt2): V3 => [u[0] + ((v[0] - u[0]) * i) / n, y + 0.05, u[1] + ((v[1] - u[1]) * i) / n];
      p.limb('#dfe3e1', at(a, b1), at(d, c), 0.07, 0.07, 4);
    }
    for (const [u, v] of [[a, b1], [d, c]]) p.limb('#dfe3e1', [u[0], y + 0.05, u[1]], [v[0], y + 0.05, v[1]], 0.09, 0.09, 4);
  };
  light([[134.8, -36.2], [141.4, -35.8], [141.2, -31.9], [134.6, -32.3]], 34.7, 6);
  light([[174, -32.1], [181.5, -31.1], [180.9, -26.6], [173.4, -27.6]], 33.9, 8);

  // round stair hall: half a storey-high glass drum, half a low one
  const [cx, cz, r] = [162.2, -41.8, 6.35];
  const arc = (a0: number, a1: number): Pt2[] => Array.from({ length: 13 }, (_, i): Pt2 => [cx + Math.cos(a0 + ((a1 - a0) * i) / 12) * r, cz + Math.sin(a0 + ((a1 - a0) * i) / 12) * r]);
  const cut = 2.72;
  const drum = (ring: Pt2[], y: number) => {
    p.volume(ring, TOP, y, 'warm#3f5a72', '#c4cbc8');
    ring.forEach((a, i) => {
      const e = ring[(i + 1) % ring.length];
      p.limb('#d9ddda', [a[0], y + 0.05, a[1]], [e[0], y + 0.05, e[1]], 0.13, 0.13, 4);
    });
    const [u, v] = [Math.cos(cut), Math.sin(cut)];
    for (let t = -5; t <= 5; t += 1.25) {
      const h = Math.sqrt(r * r - t * t);
      const s = y > 30 ? 1 : -1;
      const f: Pt2 = [cx + u * t, cz + v * t];
      p.limb('#d9ddda', [f[0], y + 0.04, f[1]], [f[0] + v * h * s, y + 0.04, f[1] - u * h * s], 0.05, 0.05, 4);
    }
  };
  drum(arc(cut - Math.PI, cut), 33.1);
  drum(arc(cut, cut + Math.PI), 28);

  // sky bar terrace: canvas pavilion, parasols, planters
  const tilt = -0.284;
  const [A, B, C, D]: Pt2[] = [[173.7, -47.8], [191.6, -42.6], [189.7, -36.4], [169.6, -35.2]];
  const mid = (u: Pt2, v: Pt2, k: number): Pt2 => [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k];
  const [M, N2] = [mid(A, D, 0.42), mid(B, C, 0.55)];
  p.faces([[[...A, 30], [...B, 30], [...N2, 31], [...M, 31]]], () => '#efece2', 29.9, '#dedbd0');
  p.faces([[[...M, 31], [...N2, 31], [...C, 30.7], [...D, 30.7]]], () => '#fbf9f2', 29.9, '#dedbd0');
  for (let i = 0; i <= 5; i++) {
    const [u, v] = [mid(A, B, i / 5), mid(M, N2, i / 5)];
    p.limb('#cfccc2', [u[0], 30.05, u[1]], [v[0], 31.05, v[1]], 0.05, 0.05, 4);
    p.limb('#8f9592', [u[0], TOP, u[1]], [u[0], 30, u[1]], 0.07, 0.07, 5);
  }
  glazed([C, B, A, D], 27, 29.8, '#6f8a8c');
  for (const k of [0.02, 0.42]) {
    const [u, v, w, x] = [mid(M, N2, k), mid(M, N2, k + 0.18), mid(D, C, k + 0.18), mid(D, C, k)];
    const [e, f] = k < 0.1 ? [mid(u, x, 0.5), mid(v, w, 0.5)] : [u, v];
    p.up('glass#5f7d92', [e[0], 31.02, e[1]], [f[0], 31.02, f[1]], [w[0], 30.85, w[1]]);
    p.up('glass#5f7d92', [e[0], 31.02, e[1]], [w[0], 30.85, w[1]], [x[0], 30.85, x[1]]);
  }
  for (const [x, z] of [[177, -49.6], [180, -48.8], [183, -47.4], [187, -46.6], [190.6, -44.6]]) p.parasol(x, z, TOP, 3.1, 3.1, tilt, '#f1eee4');
  for (const [x, z, w] of [[173.4, -50.6, 3], [172, -46, 1.6], [171, -43, 1.4], [169.6, -39.6, 1.4], [181.6, -51.3, 2.6], [186.4, -49.6, 2.4], [191.6, -46.8, 1.4]]) {
    const q = new Part();
    q.box('#6b625a', -w / 2, w / 2, 0, 0.5, -0.3, 0.3, true);
    for (let k = 0; k < w * 2; k++) shrub(q, k % 2 ? '#4f6b3c' : '#5e7c46', [-w / 2 + 0.3 + k * 0.48, 0.72, 0], [0.34, 0.4, 0.32]);
    p.add(q, x, TOP, z, tilt);
  }

  // plant, ducts and the eastern roof strip
  p.plant(136.4, -27.5, TOP, 9.3, 3, -0.1, 4, 2, 1.7);
  const along = Math.atan2(-(o[20][1] - o[18][1]), o[20][0] - o[18][0]);
  p.plant(188.7, -21.4, TOP, 5.4, 1.3, along, 4, 1, 1.4);
  p.plant(186.8, -15.3, TOP, 5.4, 1.3, along, 4, 1, 1.4);
  p.plant(187.5, -26, TOP, 5.8, 1.3, along, 4, 1, 1.1);
  const duct = (x: number, z: number, w: number, d: number, y0: number, y1: number, ry: number, m = 'metal#b7c1be') => {
    const q = new Part();
    q.box(m, -w / 2, w / 2, y0, y1, -d / 2, d / 2, true);
    p.add(q, x, 0, z, ry);
  };
  duct(161.6, -27.9, 1.5, 6.4, 31, 34.1, -0.3);
  duct(162.6, -31, 1.9, 1.9, 31, 34.5, -0.3);
  duct(179.8, -21.4, 2.5, 5.2, 31, 33.9, -0.3);
  duct(182.2, -21.4, 1, 6.6, 31, 33.6, -0.3);
  duct(168.7, -18.4, 3.6, 2.7, TOP, 29.2, tilt, '#6f8790');
  duct(163.4, -22, 2, 2.4, TOP, 28.6, tilt, '#b3aa98');
  const strip: Pt2[] = [[195.4, -44.6], [198.3, -43.9], [193.3, -28.6], [190.9, -29.2]];
  p.volume(strip, TOP, TOP + 0.5, 'seam#a3b1ae', '#a3b1ae');
  const sy = Math.atan2(-(strip[1][1] - strip[2][1]), strip[1][0] - strip[2][0]);
  for (const k of [0.1, 0.24, 0.4, 0.52, 0.64, 0.86]) {
    const c = mid(mid(strip[0], strip[1], 0.55), mid(strip[3], strip[2], 0.55), k);
    duct(c[0], c[1], 1.6, 1.2, TOP + 0.5, TOP + 0.6, sy, '#39454b');
  }
  // glass balustrade round the terrace
  for (const [a, e] of [[o[29], o[30]], [o[30], o[31]]] as Array<[Pt2, Pt2]>) p.on(a, e, (q, l) => q.railing('#8f9794', 0.2, l - 0.2, TOP, 1.05, -0.3, 1.5));
  if (area(o) < 0) throw new Error('steffl ring runs the wrong way');
  return p;
}
