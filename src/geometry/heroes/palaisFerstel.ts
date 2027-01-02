import { ways } from '../throughWays';
import { openLandmark } from '../throughHalls';
import type { Pt2 } from '../../types';
import { offset, Part, type Mat, type V3, type Win } from './iconicKit';
import { cone, passage, roof, scroll, swag } from './palaceKit';
import { foliage, underRoof } from './edgeKit';
import { court, Lean, setBack } from './westKit';
import { FERSTEL } from './westRoofs';

/**
 * Palais Ferstel with the Café Central, Herrengasse 14 (Heinrich von Ferstel, 1860). Fronts from reference/streets/west/ferstel,
 * piers and roof from the LOD2.1 model, passage dome and skylights from the 2025 orthophoto.
 * Front on Freyung from Commons photographs of 2018 and 2022.
 */
const STONE = '#d2cdb8';
const ASHLAR = 'ashlar#e0d4c0';
const TRIM = '#e2dccd';
const SHADE = '#a89f8b';
const PLINTH = '#cac3b2';
const PIER = '#dad5c7';
const FIGURE = '#efebe1';
const HOLLOW = '#6f6656';
const SASH = '#4b2f26';
const RED = '#6b2a24';
const WHITE = '#e6e2d8';
const BANNER = '#7a2540';
const IRON = '#2f3230';
const GOLD = 'metal#cda552';
const SLATE = 'tile#6e6869';
const SHEET = 'seam#828b88';
const WALL = '#d0cabd';
const BAR = '#76827d';

const BASE = 1.85;
const FIRST = 8.2;
/** projection of the corner balcony */
const DEPTH = 1.75;
const SECOND = 14.45;
const FRIEZE = 21.45;
const CORNICE = 22.4;
const TOP = 24;

/** window of many panes with a fan in its round head */
function fan(p: Part, o: Win, z: number, cols: number, rows: number, glass = '#46565f') {
  p.pane(o, z, SASH, cols, rows, 0.06, glass);
  const top = o.hi - o.w / 2;
  p.arc(SASH, o.x, top, o.w * 0.2, o.w * 0.2 + 0.05, z, z + 0.04, 0, Math.PI, 6);
  for (const k of [-1, 1]) {
    const [x0, x1, y0, y1] = [o.x + k * o.w * 0.15, o.x + k * o.w * 0.34, top + o.w * 0.15, top + o.w * 0.34];
    p.quad(SASH, [x0 - 0.04, y0, z + 0.03], [x0 + 0.04, y0, z + 0.03], [x1 + 0.04, y1, z + 0.03], [x1 - 0.04, y1, z + 0.03]);
  }
  p.box(SASH, o.x - o.w / 2, o.x + o.w / 2, o.lo + (top - o.lo) * 0.45, o.lo + (top - o.lo) * 0.45 + 0.13, z, z + 0.06);
}

function capital(p: Part, x: number, y0: number, y1: number, r: number, z: number, m: Mat = TRIM) {
  p.lathe(m, [[r * 0.85, y0], [r * 1.25, y0 + 0.06], [r * 1.05, y0 + 0.12], [r * 1.5, y1 - 0.12]], x, z, 8);
  p.box(m, x - r * 1.6, x + r * 1.6, y1 - 0.12, y1, z - r * 1.6, z + r * 1.6, true);
}

/** round arch with a toothed outer moulding */
function archivolt(p: Part, x: number, top: number, r: number, z: number) {
  p.arc(TRIM, x, top, r, r + 0.2, z, z + 0.14, 0, Math.PI, 10);
  p.arc(SHADE, x, top, r + 0.2, r + 0.3, z, z + 0.08, 0, Math.PI, 10);
  p.arc(TRIM, x, top, r + 0.3, r + 0.36, z, z + 0.18, 0, Math.PI, 10);
}

interface Bay {
  /** distance between arches; as many as fit */
  n: number;
  step: number;
  statues?: boolean;
  balcony?: boolean;
  /** two low storeys in place of the tall arches */
  split?: boolean;
  /** entrance in the middle arch */
  door?: 'cafe' | 'palace' | 'passage';
}

function ground(p: Part, len: number, bay: Bay) {
  const c = len / 2;
  const xs = Array.from({ length: bay.n }, (_, i) => c + (i - (bay.n - 1) / 2) * (bay.door === 'cafe' ? 3.2 : bay.step));
  const wins = xs.map((x, i): Win => (bay.door && i === (bay.n - 1) / 2 ? { x, w: bay.door === 'cafe' ? 2.7 : 1.9, lo: bay.door === 'passage' ? 0.2 : 0.75, hi: { cafe: 7.05, palace: 7, passage: 6.6 }[bay.door], arch: true } : { x, w: 1.7, lo: 2.05, hi: 6.5, arch: true }));
  p.wall(PLINTH, 0, len, 0.2, BASE, wins.filter((w) => w.lo < BASE), 0.1, 0.8);
  /** moulding broken by the openings it meets */
  const band = (y0: number, y1: number, d: number, pad: number) => {
    let x = 0;
    for (const w of wins.filter((o) => o.lo < y0)) {
      p.box(TRIM, x, w.x - w.w / 2 - pad, y0, y1, 0, d);
      x = w.x + w.w / 2 + pad;
    }
    p.box(TRIM, x, len, y0, y1, 0, d);
  };
  band(BASE - 0.12, BASE + 0.02, 0.2, 0);
  p.wall(STONE, 0, len, BASE, FIRST, wins.map((w) => ({ ...w, w: w.w + 0.5, hi: w.hi + 0.25 })), 0, 0.3);
  p.wall(STONE, 0, len, BASE, FIRST, wins, -0.3, 0.35);
  band(5.2, 5.4, 0.06, 0.25);
  wins.forEach((w) => {
    const top = w.hi - w.w / 2;
    archivolt(p, w.x, top, w.w / 2 + 0.25, 0);
    for (const s of [-1, 1]) {
      const x = w.x + s * (w.w / 2 + 0.12);
      p.lathe(TRIM, [[0.14, BASE], [0.14, BASE + 0.12], [0.1, BASE + 0.25], [0.09, top - 0.35]], x, -0.08, 7);
      capital(p, x, top - 0.35, top, 0.1, -0.08);
    }
    if (w.lo > 1) {
      fan(p, w, -0.62, 3, 5, '#5c5344');
      if (bay.door === 'palace' && w.x > c) return p.pane({ x: w.x, w: 0.8, lo: 0.7, hi: 1.75 }, 0.1, '#5f4534', 1, 1, 0.07, '#8d9b94');
      if (bay.door === 'palace') {
        p.box('#5f4534', w.x - 0.75, w.x + 0.75, 0.3, 1.8, 0.1, 0.14);
        return p.box('#3f2c20', w.x - 0.02, w.x + 0.02, 0.3, 1.8, 0.14, 0.16);
      }
      p.box(SHADE, w.x - 0.3, w.x + 0.3, 0.8, 1.3, 0.1, 0.13);
      p.box('#2a2622', w.x - 0.24, w.x + 0.24, 0.85, 1.25, 0.13, 0.14);
    } else if (bay.door === 'cafe') {
      fan(p, { ...w, lo: 4.3 }, -0.62, 4, 2, '#5c5344');
      p.box('#2b2019', w.x - 1.35, w.x + 1.35, 3.7, 4.3, -0.62, -0.3);
      p.text(GOLD, 'CAFE CENTRAL', w.x, 3.87, 0.27, -0.3, 0.04);
      p.pane({ x: w.x, w: 2.7, lo: 0.75, hi: 3.7 }, -0.6, RED, 4, 1, 0.12, '#6a5a40');
      for (let i = 0; i < 3; i++) p.box(PLINTH, w.x - 2.1 - i * 0.05, w.x + 2.1 + i * 0.05, 0.2, 0.75 - i * 0.18, -0.6, 0.5 + i * 0.36);
      for (const s of [-1, 1]) {
        p.box(RED, w.x + s * 1.75 - 0.2, w.x + s * 1.75 + 0.2, 2.6, 4.9, 0, 0.12);
        p.box('glow#f3e8c8', w.x + s * 1.75 - 0.18, w.x + s * 1.75 + 0.18, 2.15, 2.55, 0, 0.14);
        [...(s < 0 ? 'WIENER KÜCHE' : 'RESTAURANT')].forEach((ch, i, o) => ch !== ' ' && p.text(GOLD, ch, w.x + s * 1.75, 4.86 - ((i + 1) * 2.22) / o.length, 0.15, 0.12, 0.015));
        p.box(IRON, w.x + s * 1.9 - 0.03, w.x + s * 1.9 + 0.03, 0.4, 1.7, 0.75, 0.8, true);
      }
    } else if (bay.door === 'passage') {
      // open way into the arcade between red banners
      // The pendant belongs inside the vaulted passage. Recess the glazed
      // doors beyond two bays, leaving the lamp and the reveals in front.
      passage(p, [w.x, -0.65], [w.x, -7.2], w.w, w.hi, '#d6c6ac', 'slab#968c7d');
      for (const z of [-2.8, -5.6]) {
        p.arc(TRIM, w.x, top, 0.85, 0.95, z-0.18, z, 0, Math.PI, 16);
        for (const s of [-1,1]) p.pilaster(TRIM, w.x+s*0.9, 0.1, 0.23, top, z-0.18, 0.18);
      }
      p.vestibule(w, -7.19, 'metal#594837', 2, [w.x, 4.5, -1.6]);
      p.box(TRIM, w.x-0.95, w.x+0.95, 0.18, 0.25, -7.2, -6.94);
      for (const s of [-1,1]) p.limb('metal#a88449', [w.x+s*0.13,1.1,-7.06], [w.x+s*0.13,1.48,-7.06], 0.019, 0.019, 6);
      p.lathe('glow#f1e6c4', [[0, 4.2], [0.16, 4.3], [0.2, 4.55], [0.12, 4.8], [0, 4.82]], w.x, -1.6, 10);
      p.limb(IRON, [w.x, 4.8, -1.6], [w.x, 6.6, -1.6], 0.015, 0.015, 4);
      for (const s of [-1, 1]) p.box(BANNER, w.x + s * (bay.step / 2) - 0.2, w.x + s * (bay.step / 2) + 0.2, 2.1, 4.8, 0.12, 0.14);
    } else {
      p.pane({ ...w, lo: 0.75 }, -0.62, '#7a5c43', 2, 3, 0.1, '#241f1b');
      p.railing(IRON, w.x - 0.9, w.x + 0.9, 4.75, 1.6, -0.5, 0.2);
      p.box('#1d1b1a', w.x - 0.95, w.x + 0.95, 4.2, 4.75, -0.66, -0.4);
      p.text(WHITE, 'PALAIS FERSTEL', w.x, 4.4, 0.165, -0.4, 0.03);
      for (let i = 0; i < 3; i++) p.box(PLINTH, w.x - 1.2, w.x + 1.2, 0.2, 0.75 - i * 0.18, -0.6, 0.5 + i * 0.36);
      for (const s of [-1, 1]) {
        p.box('#3d2f33', w.x + s * 1.6 - 0.28, w.x + s * 1.6 + 0.28, 0.2, 1.2, 0.5, 1.05, true);
        cone(p, '#3e5c33', [w.x + s * 1.6, 1.2, 0.78], 0.36, 1.2);
      }
      for (const x of [w.x, w.x + bay.step]) {
        p.limb('#b9b6ae', [x, 6.1, 0.1], [x, 7.4, 1.5], 0.05, 0.05, 4);
        const [a, b]: V3[] = [[x, 7.3, 1.45], [x, 6.2, 0.35]];
        const [c, d]: V3[] = [[x, 3.9, 0.35], [x, 4.1, 1.45]];
        p.quad(BANNER, a, b, c, d);
        p.quad(BANNER, a, d, c, b);
      }
      lantern(p, 0.75, 5);
      lantern(p, len - 0.75, 5);
    }
  });
  // small brackets under the string course
  const arches = Math.round(len / 0.62);
  for (let i = 0; i < arches; i++) p.arc(TRIM, ((i + 0.5) * len) / arches, FIRST - 0.75, 0.2, 0.31, 0, 0.12, 0, Math.PI, 4);
  p.box(TRIM, 0, len, FIRST - 0.35, FIRST - 0.05, 0, 0.3);
}

function bracketForFigure(p: Part, x: number) {
  p.lathe(TRIM, [[0, 10.4], [0.14, 10.6], [0.16, 10.95], [0.34, 11.35], [0.3, 11.5], [0.46, 11.75], [0, 11.75]], x, 0.42, 7);
  swag(p, SHADE, x - 0.27, x + 0.27, 11.3, 0.7, 0.12, 0.07);
}

function first(p: Part, len: number, bay: Bay) {
  const c = len / 2;
  const xs = Array.from({ length: bay.n }, (_, i) => c + (i - (bay.n - 1) / 2) * bay.step);
  const wins = xs.map((x): Win => ({ x, w: 1.8, lo: FIRST + 0.75, hi: 13, arch: true }));
  p.wall(STONE, 0, len, FIRST, SECOND, wins, 0, 0.45);
  p.box(TRIM, 0, len, FIRST + 0.5, FIRST + 0.7, 0, 0.12);
  for (const w of wins) {
    fan(p, w, -0.42, 4, 6);
    archivolt(p, w.x, w.hi - w.w / 2, w.w / 2, 0);
  }
  const between = [xs[0] - bay.step / 2, ...xs.map((x) => x + bay.step / 2)];
  between.forEach((x) => {
    p.box(TRIM, x - 0.3, x + 0.3, FIRST + 0.7, 11.75, 0, 0.1);
    p.box(TRIM, x - 0.38, x + 0.38, 11.75, 12.05, 0, 0.2);
    if (bay.statues) bracketForFigure(p, x);
  });
  p.box(SHADE, 0, len, SECOND - 0.62, SECOND - 0.3, 0, 0.12);
  p.dentils(TRIM, 0.05, len - 0.05, SECOND - 0.58, SECOND - 0.32, 0.12, 0.2, 0.26, 0.14);
  p.box(TRIM, 0, len, SECOND - 0.3, SECOND, 0, 0.32);
  if (bay.balcony) return;
  for (const w of wins) {
    p.box(SHADE, w.x - 0.95, w.x + 0.95, FIRST + 0.02, FIRST + 0.62, 0, 0.05);
    for (let i = 0; i < 3; i++) p.arc(TRIM, w.x + (i - 1) * 0.62, FIRST + 0.32, 0.12, 0.26, 0, 0.07, 0, Math.PI * 2, 6);
  }
  for (const w of wins) p.box(TRIM, w.x - 1, w.x + 1, w.lo - 0.14, w.lo, 0, 0.2);
}

/** arched windows with paired rectangular ones above */
function twoStoreys(p: Part, len: number, xs: number[], joined: boolean) {
  const low = xs.map((x): Win => ({ x, w: 1.5, lo: SECOND + 0.75, hi: 17.95, arch: true }));
  const high = xs.flatMap((x) => [-0.55, 0.55].map((d): Win => ({ x: x + d, w: 0.8, lo: 19.2, hi: 20.75 })));
  p.wall(STONE, 0, len, SECOND, 18.6, low, 0, 0.4);
  p.wall(STONE, 0, len, 18.6, FRIEZE, high, 0, 0.35);
  for (const w of low) {
    fan(p, w, -0.38, 3, 4);
    archivolt(p, w.x, w.hi - w.w / 2, w.w / 2, 0);
    p.box(TRIM, w.x - 0.95, w.x + 0.95, w.lo - 0.14, w.lo, 0, 0.18);
    for (const s of [-1, 1]) {
      const x = w.x + s * (joined ? 0.98 : 0.95);
      p.lathe(TRIM, [[0.14, SECOND + 0.75], [0.1, SECOND + 0.9], [0.09, 16.85]], x, 0.06, 7);
      capital(p, x, 16.85, 17.2, 0.1, 0.06);
    }
  }
  for (const w of high) p.pane(w, -0.32, SASH, 2, 3, 0.06, '#46565f');
  for (const x of xs) {
    p.box(TRIM, x - 1.1, x + 1.1, 19.02, 19.2, 0, 0.18);
    p.box(TRIM, x - 0.15, x + 0.15, 19.2, 20.75, 0, 0.08);
  }
}

function tallArches(p: Part, len: number, bay: Bay, xs: number[]) {
  const r = bay.step / 2 - 0.14;
  const wins = xs.map((x): Win => ({ x, w: r * 2, lo: SECOND + 0.35, hi: 19.55, arch: true }));
  p.wall(STONE, 0, len, SECOND, FRIEZE, wins, 0, 0.55);
  const top = 19.55 - r;
  for (const w of wins) {
    const o: Win = { x: w.x, w: 1.75, lo: SECOND + 1.35, hi: 19.2, arch: true };
    p.wall(TRIM, w.x - r, w.x + r, SECOND + 0.35, 19.55, [o], -0.45, 0.15);
    fan(p, o, -0.58, 4, 6);
    p.arc(TRIM, w.x, top, r, r + 0.12, 0, 0.12, 0, Math.PI, 10);
    p.dentils(SHADE, w.x - 0.95, w.x + 0.95, SECOND + 0.45, SECOND + 1.15, -0.45, -0.32, 0.62, 0.42);
    p.box(TRIM, w.x - r, w.x + r, SECOND + 1.15, SECOND + 1.3, -0.45, -0.25);
  }
  for (const x of [xs[0] - bay.step / 2, ...xs.map((v) => v + bay.step / 2)]) {
    p.box(TRIM, x - 0.3, x + 0.3, SECOND, SECOND + 1.35, -0.45, 0.14);
    p.lathe(TRIM, [[0.24, SECOND + 1.35], [0.24, SECOND + 1.5], [0.17, SECOND + 1.65], [0.15, top - 0.5]], x, -0.12, 9);
    capital(p, x, top - 0.5, top + 0.02, 0.17, -0.12);
  }
  p.box(TRIM, 0, xs[0] - bay.step / 2 - 0.3, top - 0.05, top + 0.12, 0, 0.1);
  p.box(TRIM, xs[bay.n - 1] + bay.step / 2 + 0.3, len, top - 0.05, top + 0.12, 0, 0.1);
}

function second(p: Part, len: number, bay: Bay) {
  const xs = Array.from({ length: bay.n }, (_, i) => len / 2 + (i - (bay.n - 1) / 2) * bay.step);
  if (bay.split) twoStoreys(p, len, xs, bay.step < 2.8);
  else tallArches(p, len, bay, xs);
  // pierced frieze with roundels, bracketed cornice, white balustrade
  p.box(TRIM, 0, len, FRIEZE - 0.16, FRIEZE, 0, 0.14);
  p.flat(SHADE, 0, len, FRIEZE, CORNICE, -0.04);
  const cells = Math.round(len / 0.72);
  for (let i = 0; i < cells; i++) {
    const x = ((i + 0.5) * len) / cells;
    for (const s of [0, 1]) p.arc(TRIM, x, FRIEZE + 0.24 + s * 0.46, 0.12, 0.25, -0.04, 0.02, 0, Math.PI * 2, 5);
  }
  for (const x of xs) {
    p.arc(TRIM, x, (FRIEZE + CORNICE) / 2, 0.36, 0.5, 0, 0.1, 0, Math.PI * 2, 10);
  }
  p.box(TRIM, 0, len, CORNICE, CORNICE + 0.18, 0, 0.16);
  const n = Math.round(len / 0.83);
  for (let i = 0; i < n; i++) scroll(p, TRIM, ((i + 0.5) * len) / n, CORNICE + 0.05, CORNICE + 0.85, 0.05, 0.75, 0.22);
  p.box(STONE, 0, len, CORNICE + 0.18, TOP - 0.7, -0.2, 0.05);
  p.run([[0, 0], [len, 0]], [[0.05, TOP - 0.72], [0.95, TOP - 0.7], [1, TOP - 0.45], [1.15, TOP - 0.25], [1.2, TOP], [-0.3, TOP + 0.02]], [TRIM, TRIM, TRIM, WHITE, WHITE]);
  const posts = Math.max(2, Math.round(len / 1.75));
  p.balustrade(WHITE, 0, len, TOP, 1.1, 0.7, 0.26, 0.32);
  for (let i = 0; i < posts; i++) p.box(WHITE, (i * len) / posts - 0.16, (i * len) / posts + 0.16, TOP + 0.18, TOP + 0.92, 0.56, 0.84, true);
}

/** eight-sided pier from the pavement to a small crown over the cornice */
function pier(p: Part, [x, z]: Pt2, ry: number, r = 0.8) {
  const q = new Lean();
  const R = r * 1.08;
  const turn = Math.PI / 8;
  q.lathe(PLINTH, [[R + 0.22, 0.2], [R + 0.22, BASE - 0.2], [R + 0.28, BASE - 0.1], [R + 0.06, BASE + 0.12]], 0, 0, 8);
  q.lathe(PIER, [[R + 0.02, BASE], [R, 5.2], [R + 0.09, 5.25], [R + 0.09, 5.4], [R - 0.01, 5.45], [R - 0.02, FIRST - 0.4], [R + 0.24, FIRST - 0.2], [R + 0.26, FIRST], [R - 0.02, FIRST + 0.1]], 0, 0, 8);
  q.lathe(PIER, [[R - 0.02, FIRST], [R - 0.04, 11.7], [R + 0.08, 11.75], [R + 0.08, 12], [R - 0.06, 12.1], [R - 0.06, SECOND - 0.62], [R + 0.12, SECOND - 0.45], [R + 0.28, SECOND - 0.12], [R + 0.28, SECOND], [R - 0.08, SECOND + 0.1]], 0, 0, 8);
  q.lathe(PIER, [[R - 0.08, SECOND], [R - 0.1, SECOND + 1.3], [R - 0.02, SECOND + 1.35], [R - 0.02, SECOND + 1.45], [R - 0.12, SECOND + 1.55], [R - 0.12, 18.1], [R - 0.02, 18.15], [R - 0.02, 18.35], [R - 0.14, 18.45], [R - 0.14, FRIEZE - 0.2], [R - 0.02, FRIEZE - 0.12], [R - 0.02, FRIEZE], [R - 0.1, FRIEZE + 0.02], [R - 0.1, CORNICE]], 0, 0, 8);
  q.lathe(TRIM, [[R - 0.08, CORNICE], [R + 0.02, CORNICE + 0.15], [R + 0.45, TOP - 0.7], [R + 0.75, TOP - 0.66], [R + 0.82, TOP - 0.4], [R + 0.95, TOP - 0.25], [R + 0.98, TOP], [0, TOP + 0.02]], 0, 0, 8);
  for (let i = 0; i < 8; i++) {
    const a = turn + (i / 8) * Math.PI * 2;
    const [u, v] = [Math.sin(a), Math.cos(a)];
    q.limb(TRIM, [u * (R - 0.02), CORNICE + 0.05, v * (R - 0.02)], [u * (R + 0.5), TOP - 0.75, v * (R + 0.5)], 0.1, 0.17, 3);
    for (const k of [-0.3, 0.3]) {
      const [c, s] = [Math.sin(a + k), Math.cos(a + k)];
      q.limb(WHITE, [c * (R + 0.38), TOP, s * (R + 0.38)], [c * (R + 0.38), TOP + 1.2, s * (R + 0.38)], 0.11, 0.1, 8);
    }
    // lobed slab over the posts
    q.lathe(WHITE, [[0.22, TOP + 1.12], [0.28, TOP + 1.17], [0.28, TOP + 1.3], [0.23, TOP + 1.36], [0, TOP + 1.37]], u * (R + 0.36), v * (R + 0.36), 12);
  }
  q.lathe(WHITE, [[R + 0.5, TOP + 1.15], [R + 0.5, TOP + 1.32], [0, TOP + 1.34]], 0, 0, 8);
  p.add(q, x, 0, z, ry);
}

function lantern(p: Part, x: number, y: number) {
  p.limb(IRON, [x, y - 1.3, 0.1], [x, y - 0.4, 0.75], 0.05, 0.05, 4);
  p.limb(IRON, [x, y - 0.4, 0.1], [x, y - 0.4, 0.95], 0.05, 0.05, 4);
  p.lathe('glow#f1e6c4', [[0.16, y - 0.3], [0.24, y + 0.45]], x, 0.85, 6);
  p.lathe(IRON, [[0.3, y + 0.45], [0.22, y + 0.65], [0.08, y + 0.8], [0.04, y + 1.05], [0, y + 1.1]], x, 0.85, 6);
}

/** pierced parapet along the outer edge of the balcony, arched brackets back to the wall */
function parapet(p: Part, len: number, brackets: boolean) {
  const n = Math.max(1, Math.round(len / 0.98));
  if (brackets) for (let i = 0; i <= n; i++) scroll(p, TRIM, 0.2 + (i * (len - 0.4)) / n, FIRST - 1.6, FIRST - 0.35, -DEPTH, DEPTH - 0.2, 0.26);
  p.box(TRIM, 0, len, FIRST, FIRST + 0.14, -0.22, 0.04, true);
  p.flat(HOLLOW, 0, len, FIRST + 0.14, FIRST + 1.02, -0.1);
  p.quad(HOLLOW, [len, FIRST + 0.14, -0.12], [0, FIRST + 0.14, -0.12], [0, FIRST + 1.02, -0.12], [len, FIRST + 1.02, -0.12]);
  p.box(FIGURE, 0, len, FIRST + 1.02, FIRST + 1.2, -0.28, 0.08, true);
  for (let i = 0; i < n; i++) {
    const [x, c] = [(i * len) / n, ((i + 0.5) * len) / n];
    p.box(TRIM, x - 0.08, x + 0.08, FIRST + 0.14, FIRST + 1.02, -0.1, 0.02);
    p.arc(TRIM, c, FIRST + 0.58, 0.25, 0.37, -0.1, -0.02, 0, Math.PI * 2, 8);
    p.box(TRIM, c - 0.3, c + 0.3, FIRST + 0.55, FIRST + 0.61, -0.1, -0.04);
    p.box(TRIM, c - 0.03, c + 0.03, FIRST + 0.14, FIRST + 1.02, -0.1, -0.04);
  }
  p.box(TRIM, len - 0.08, len + 0.08, FIRST + 0.14, FIRST + 1.02, -0.1, 0.02);
}

/** balcony from the last bay of Herrengasse round the canted corner to the first of Strauchgasse, clear of the two piers */
function balcony(p: Part, wall: Pt2[]) {
  const o = offset(wall, DEPTH, false);
  const to = (a: Pt2, b: Pt2, d: number): Pt2 => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + ((b[0] - a[0]) * d) / l, a[1] + ((b[1] - a[1]) * d) / l];
  };
  const edge = [to(wall[0], wall[1], 1.2), to(o[0], o[1], 1.2), to(o[1], o[0], 0.6), to(o[1], o[2], 0.6), to(o[2], o[1], 0.6), to(o[2], o[3], 0.6), to(o[3], o[2], 1.2), to(wall[3], wall[2], 1.2)];
  p.volume([...edge, wall[2], wall[1]], FIRST - 0.35, FIRST, SHADE, null);
  p.run(edge, [[-0.14, FIRST - 0.38], [-0.14, FIRST - 0.2], [0.06, FIRST - 0.16], [0.06, FIRST]], [SHADE, TRIM, TRIM]);
  edge.slice(1).forEach((b, i) => p.on(edge[i], b, (q, len) => parapet(q, len, i % 2 === 1)));
  for (const [x, z] of wall.slice(1, 3)) p.lathe(TRIM, [[1, FIRST - 1.7], [1.15, FIRST - 1.3], [1.5, FIRST - 0.7], [1.75, FIRST - 0.4], [1.75, FIRST - 0.2]], x, z, 8);
}

/** one side of the six-sided passage court, seen from inside: arch, trefoils, two storeys of paired round-topped windows */
function courtSide(p: Part, len: number, open: boolean) {
  const yellow = '#dfcf9c';
  const c = len / 2;
  const arch: Win = { x: c, w: Math.min(3.7, len - 2), lo: 0.2, hi: 6.5, arch: true };
  p.wall(TRIM, 0, len, 0.2, 4.3, [{ ...arch, hi: 4.3, arch: false }], 0.12, 0.3);
  p.wall(yellow, 0, len, 4.3, 8, [{ ...arch, lo: 4.3 }], 0.12, 0.3);
  p.arc(RED, c, arch.hi - arch.w / 2, arch.w / 2, arch.w / 2 + 0.32, 0.12, 0.2, 0, Math.PI, 12);
  if (open) p.pane(arch, -0.1, '#8c5a34', 1, 1, 0.05, '#5d3d25');
  else fan(p, arch, -0.02, 4, 4);
  for (const x of [0.55, len - 0.55]) p.arc(WHITE, x, 7.2, 0.24, 0.32, 0.12, 0.16, 0, Math.PI * 2, 8);
  p.box(SHADE, 0, len, 8, 8.4, 0, 0.3);
  for (const [lo, hi, y0, y1] of [[8.9, 13.2, 8.4, 14], [14.9, 18.4, 14.4, 19.2]]) {
    const pair = [-1, 1].map((q): Win => ({ x: c + q * 1.15, w: 1.75, lo, hi, arch: true }));
    p.wall(yellow, 0, len, y0, y1, pair, 0.12, 0.22);
    pair.forEach((w) => fan(p, w, -0.04, 3, 4));
    p.lathe(TRIM, [[0.17, lo], [0.13, lo + 0.2], [0.12, hi - 1.2], [0.2, hi - 0.85]], c, 0.2, 8);
    for (const x of [0.2, len - 0.2]) p.box(TRIM, x - 0.2, x + 0.2, y0, y1, 0, 0.26);
    p.box(TRIM, 0, len, y1, y1 + 0.4, 0, 0.32);
  }
  p.flat(yellow, 0, len, 19.6, 22, 0.12);
}

/** front on Freyung: porch of three arches under a balcony, five round-headed windows on each floor */
function freyung(p: Part, len: number) {
  const c = len / 2;
  const [floor, mid, frieze, cornice, top] = [7.7, 13.85, 19.5, 20.3, 21.5];
  const [depth, back] = [1.1, -3.8];
  const arches = [-1, 0, 1].map((k): Win => ({ x: c + k * 4.72, w: 3.44, lo: 0.2, hi: 6.3, arch: true }));
  const spring = 6.3 - 1.72;
  p.wall(ASHLAR, 0, len, 0.2, floor, arches, 0, depth);
  // porch
  const inner = arches.map((w, k): Win => (k === 1 ? { ...w, w: 3, hi: 5.9 } : { x: w.x, w: 2.5, lo: 1.1, hi: 5.4, arch: true }));
  p.wall(ASHLAR, 0.6, len - 0.6, 0.2, 6.9, inner, back, 0.35);
  p.quad(TRIM, [0.6, 6.9, back], [len - 0.6, 6.9, back], [len - 0.6, 6.9, -depth], [0.6, 6.9, -depth]);
  p.quad(ASHLAR, [0.6, 0.2, -depth], [0.6, 0.2, back], [0.6, 6.9, back], [0.6, 6.9, -depth]);
  p.quad(ASHLAR, [len - 0.6, 0.2, back], [len - 0.6, 0.2, -depth], [len - 0.6, 6.9, -depth], [len - 0.6, 6.9, back]);
  for (const x of [5.05, 9.71]) p.box(ASHLAR, x - 0.4, x + 0.4, 4.7, 6.9, back, -depth, true);
  for (const k of [0, 2]) {
    const w = inner[k];
    p.pane({ ...w, lo: 3.95 }, back - 0.3, SASH, 4, 1, 0.08, '#3a332c');
    p.box(RED, w.x - 1.25, w.x + 1.25, 3.5, 3.95, back - 0.3, back + 0.04);
    p.pane({ x: w.x, w: 2.5, lo: 1.1, hi: 3.5 }, back - 0.3, SASH, 1, 1, 0.09, 'warm#d9c49a');
    archivolt(p, w.x, w.hi - w.w / 2, w.w / 2, back);
  }
  archivolt(p, c, inner[1].hi - 1.5, 1.5, back);
  p.box(PLINTH, 0.6, arches[0].x + 1.72, 0.2, 0.42, back, -0.5);
  p.box(PLINTH, arches[2].x - 1.72, len - 0.6, 0.2, 0.42, back, -0.5);
  // piers
  const piers: Pt2[] = [[0, arches[0].x - 1.72], [arches[0].x + 1.72, c - 1.72], [c + 1.72, arches[2].x - 1.72], [arches[2].x + 1.72, len]];
  piers.forEach(([a, b], k) => {
    p.box(PLINTH, a - 0.1, b + 0.1, 0.2, 1.05, -depth - 0.1, 0.32, true);
    p.box(TRIM, a - 0.05, b + 0.05, 1.05, 1.25, -depth - 0.05, 0.24, true);
    p.box(TRIM, a - 0.06, b + 0.06, spring - 0.2, spring, -depth, 0.24, true);
    const m = (a + b) / 2;
    p.box(ASHLAR, a + 0.22, b - 0.22, 1.25, spring - 0.8, 0, 0.12);
    for (let i = 0; i < 3; i++) foliage(p, TRIM, m + (i - 1) * (b - a) * 0.32, spring - 0.5, (b - a) * 0.36, 0.5, 0.12);
    for (const x of [a + 0.12, b - 0.12]) {
      p.lathe(TRIM, [[0.14, 1.25], [0.1, 1.45], [0.09, spring - 0.75]], x, 0.06, 7);
      capital(p, x, spring - 0.75, spring - 0.2, 0.09, 0.06);
    }
    if (k === 1 || k === 2) {
      p.box('#a8323a', m - 0.2, m + 0.2, 1.4, 3.8, 0.12, 0.17);
      p.box(WHITE, m - 0.13, m + 0.13, 4.75, 4.98, 0.02, 0.06);
      p.arc(TRIM, m, 6.55, 0.36, 0.52, 0, 0.1, 0, Math.PI * 2, 12);
    }
  });
  for (const w of arches) {
    p.arc(TRIM, w.x, spring, 1.72, 1.9, 0, 0.16, 0, Math.PI, 16);
    p.arc(ASHLAR, w.x, spring, 1.9, 2.12, 0, 0.08, 0, Math.PI, 16);
    p.arc(TRIM, w.x, spring, 2.12, 2.28, 0, 0.2, 0, Math.PI, 16);
    scroll(p, TRIM, w.x, 6.2, 7, 0.08, 0.25, 0.26);
  }
  // lantern sign at the right
  p.limb(IRON, [len - 0.6, 4, 0.1], [len - 0.6, 4, 0.8], 0.04, 0.04, 4);
  p.ball('#a8323a', [len - 0.6, 3.4, 0.7], [0.2, 0.42, 0.06], 8);

  // balcony
  const out = 1.15;
  p.box(SHADE, 0, len, floor - 0.35, floor, 0, out, true);
  for (let i = 0; i < 13; i++) scroll(p, TRIM, 0.35 + (i * (len - 0.7)) / 12, floor - 1.05, floor - 0.35, 0, out - 0.15, 0.24);
  const rail = new Part();
  parapet(rail, len, false);
  p.add(rail, 0, floor - FIRST, out);
  for (const x of [0, len]) p.box(TRIM, x - 0.08, x + 0.08, floor, floor + 1.2, 0, out, true);
  p.box('#a8323a', c - 1.25, c + 1.25, 4.05, floor + 1.22, out + 0.06, out + 0.11, true);
  p.text(WHITE, 'FERSTEL', c, 5, 0.27, out + 0.11, 0.02);
  p.text(WHITE, 'PASSAGE', c, 4.62, 0.27, out + 0.11, 0.02);
  p.arc(WHITE, c - 0.1, 5.95, 0.4, 0.45, out + 0.11, out + 0.13, Math.PI * 0.6, Math.PI * 1.7, 10);
  p.limb(WHITE, [c - 0.1, 5.5, out + 0.12], [c + 0.25, 6.45, out + 0.12], 0.03, 0.03, 4);
  p.limb(WHITE, [c + 0.3, 5.55, out + 0.12], [c + 0.4, 6.3, out + 0.12], 0.03, 0.03, 4);
  p.arc(WHITE, c + 0.55, 6.1, 0.18, 0.23, out + 0.11, out + 0.13, -Math.PI / 2, Math.PI / 2, 6);

  // upper floors
  const xs = [-4.82, -1.68, 0, 1.68, 4.82].map((d) => c + d);
  for (const [y0, y1, lo, hi] of [[floor, mid, floor + 0.1, 11.55], [mid, frieze, mid + 0.6, 17]]) {
    const wins = xs.map((x): Win => ({ x, w: 1.2, lo, hi, arch: true }));
    const [s, upper] = [hi - 0.6, y0 === mid];
    p.wall(ASHLAR, 0, len, y0, y1, wins, 0, 0.42);
    for (const w of wins) {
      fan(p, w, -0.38, 3, 5);
      archivolt(p, w.x, s, 0.6, 0);
      if (upper) p.arc(TRIM, w.x, s, 0.98, 1.1, 0, 0.16, w.x > c + 1 && w.x < c + 2 ? 0 : w.x === c ? 1.05 : 0, w.x < c - 1 && w.x > c - 2 ? Math.PI : w.x === c ? 2.09 : Math.PI, 8);
    }
    for (const x of [xs[0] - 0.84, xs[0] + 0.84, xs[1] - 0.84, c - 0.84, c + 0.84, xs[3] + 0.84, xs[4] - 0.84, xs[4] + 0.84]) {
      p.lathe(TRIM, [[0.16, lo], [0.12, lo + 0.2], [0.1, s - 0.4]], x, 0.06, 7);
      capital(p, x, s - 0.4, s, 0.1, 0.06);
    }
    for (const [a, b] of [[0, xs[0] - 1], [xs[0] + 1, xs[1] - 1], [xs[3] + 1, xs[4] - 1], [xs[4] + 1, len]]) p.box(TRIM, a, b, s - 0.12, s, 0, 0.1);
  }
  // reliefs under the string course
  p.box(TRIM, 0, len, 12.1, 12.24, 0, 0.12);
  p.box(TRIM, 0, len, 13.1, 13.24, 0, 0.12);
  for (const x of [0.95, (xs[0] + xs[1]) / 2, (xs[3] + xs[4]) / 2, len - 0.95]) {
    p.box(TRIM, x - 0.46, x + 0.46, 11.2, 13.1, 0, 0.08);
    p.flat(SHADE, x - 0.36, x + 0.36, 11.35, 13, 0.09);
    for (const y of [11.8, 12.55]) foliage(p, TRIM, x, y, 0.62, 0.7, 0.09);
  }
  p.box(TRIM, 0, len, mid - 0.3, mid, 0, 0.3);
  p.dentils(TRIM, 0.05, len - 0.05, mid - 0.46, mid - 0.3, 0, 0.16, 0.26, 0.14);
  p.box(TRIM, 0, len, mid + 0.42, mid + 0.58, 0, 0.18);
  xs.forEach((x) => {
    for (const d of [-0.42, 0, 0.42]) foliage(p, TRIM, x + d, mid + 0.25, 0.36, 0.32, 0.01);
  });
  p.box(TRIM, 0, len, frieze - 0.14, frieze, 0, 0.14);
  p.wall(ASHLAR, 0, len, frieze, top - 0.5, [], 0, 0);
  for (let i = 0; i < 4; i++) p.arc(TRIM, c + (i - 1.5) * 3.02, frieze + 0.4, 0.26, 0.38, 0, 0.08, 0, Math.PI * 2, 10);
  p.box(TRIM, 0, len, cornice, cornice + 0.15, 0, 0.16);
  for (let i = 0; i < 20; i++) scroll(p, TRIM, ((i + 0.5) * len) / 20, cornice + 0.1, cornice + 0.75, 0.05, 0.6, 0.2);
  p.run([[0, 0], [len, 0]], [[0.05, top - 0.5], [0.75, top - 0.48], [0.8, top - 0.25], [0.95, top], [-0.8, top + 0.02]], [TRIM, TRIM, WHITE, WHITE]);
  p.balustrade(WHITE, 0, len, top, 1, 0.45, 0.26, 0.32);
  for (let i = 0; i <= 5; i++) p.box(WHITE, 0.16 + (i * (len - 0.32)) / 5 - 0.16, 0.32 + (i * (len - 0.32)) / 5, top, top + 1, 0.28, 0.62, true);
}

export function buildFerstel(): Part {
  const all = new Lean();
  /** pier centres along Herrengasse from the north, round the café, up Strauchgasse */
  const H: Pt2[] = [[-374.6, -534.2], [-370.0, -522.7], [-365.9, -513.6], [-359.7, -499.5], [-355.7, -490.4], [-350.7, -479.3], [-346.6, -470.4]];
  const K: Pt2[] = [[-336.2, -470.7], [-331.0, -479.1], [-325.8, -487.4], [-320.5, -495.8], [-315.4, -504.2]];
  const span = (a: Pt2, b: Pt2, bay: Bay) =>
    all.on(a, b, (p, len) => {
      ground(p, len, bay);
      first(p, len, bay);
      second(p, len, bay);
    });
  const three: Bay = { n: 3, step: 2.62 };
  const herrengasse: Bay[] = [{ n: 3, step: 3.55, split: true }, { n: 3, step: 2.62, split: true, door: 'passage' }, { n: 4, step: 3.2, split: true }, { n: 3, step: 2.62, split: true }, { n: 3, step: 3.4, split: true }, { ...three, statues: true, balcony: true }];
  herrengasse.forEach((bay, i) => span(H[i], H[i + 1], bay));
  span(H[6], K[0], { n: 3, step: 2.62, statues: true, balcony: true, door: 'cafe' });
  const strauchgasse: Bay[] = [{ ...three, statues: true, balcony: true }, three, three, { ...three, door: 'palace' }];
  strauchgasse.forEach((bay, i) => span(K[i], K[i + 1], bay));
  const street = [...H, ...K];
  street.forEach((c, i) => {
    const [a, b] = [street[Math.max(0, i - 1)], street[Math.min(street.length - 1, i + 1)]];
    pier(all, c, Math.atan2(a[1] - b[1], b[0] - a[0]) + Math.PI / 8, i === 6 || i === 7 ? 0.9 : 0.72);
  });

  balcony(all, [H[5], H[6], K[0], K[1]]);
  all.on(H[6], K[0], (p, len) => {
    lantern(p, 0.55, 5);
    lantern(p, len - 0.55, 5);
  });

  // roofs end behind the balustrades
  const north: Pt2[] = [[-313, -573.1], [-325.2, -581.6]];
  const inside = setBack(setBack(FERSTEL, street, 0.6), north, 0.6);
  const skin = (faces: V3[][], base: number) => roof(all, faces, base, (_f, s) => (s > 0.2 ? SLATE : undefined), SHEET, WALL, [north]);
  const pick = (from: number, to: number) => inside.slice(from, to);
  skin(pick(29, 31), 22.5);
  skin(pick(34, 37), 21);
  skin([...pick(23, 29), ...pick(31, 34), ...pick(43, 49), ...pick(50, 52)], 0.2);
  skin([...pick(37, 43), ...pick(49, 50)], 18);
  // glazed hall and stair
  roof(all, pick(0, 2), 17, SHEET, SHEET, WALL);
  roof(all, pick(2, 3), 17, 'seam#c3c8c0', SHEET, WALL);
  roof(all, pick(21, 23), 22, SHEET, 'seam#93a39c', WALL);
  court(all, [[-352, -536.1], [-348, -541.5], [-343.7, -538.3], [-347.6, -532.9]], FERSTEL, WALL, SASH, [[4.5, 6.6], [8.6, 10.8], [13, 15.2], [17, 18.8]], 2.6);
  // party wall at the end of the Herrengasse wing
  all.quad(WALL, [-369.4, 0.2, -540.7], [-374.6, 0.2, -534.9], [-374.6, 24.2, -534.9], [-369.4, 24.2, -540.7]);
  all.tri(WALL, [-369.4, 24.2, -540.7], [-374.6, 24.2, -534.9], [-369.4, 29, -540.7]);

  // six-sided glass dome over the passage court; its panes are left out, so that the fountain shows between the bars
  const ring6 = [
    [[-357.4, -519.6], [-359.7, -525.3], [-355.9, -530.1], [-349.9, -529.3], [-347.6, -523.6], [-351.4, -518.8]],
    [[-356.9, -520.3], [-358.9, -525.2], [-355.6, -529.4], [-350.4, -528.6], [-348.5, -523.7], [-351.7, -519.5]],
    [[-355.6, -522], [-356.7, -524.9], [-354.8, -527.3], [-351.8, -526.8], [-350.7, -524], [-352.6, -521.6]],
  ] as Pt2[][];
  const [levels, eye]: [number[], V3] = [[25.7, 28, 29.6], [-353.7, 30.2, -524.4]];
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    all.on(ring6[0][i], ring6[0][j], (p, len) => {
      p.box(WALL, 0, len, 22, 25.7, -0.3, 0);
      p.box(SHEET, -0.1, len + 0.1, 25.55, 25.75, -0.3, 0.15);
    });
    all.on(ring6[0][j], ring6[0][i], (p, len) => courtSide(p, len, i === 0 || i === 2));
    all.up('#a3a19b', [ring6[0][i][0], 0.21, ring6[0][i][1]], [ring6[0][j][0], 0.21, ring6[0][j][1]], [eye[0], 0.21, eye[2]]);
    for (let k = 0; k < 3; k++) {
      const at = (t: number, u: number): V3 => {
        const side = (n: number): V3 => (n < 3 ? [ring6[n][i][0] + (ring6[n][j][0] - ring6[n][i][0]) * t, levels[n], ring6[n][i][1] + (ring6[n][j][1] - ring6[n][i][1]) * t] : eye);
        const [a, b] = [side(k), side(k + 1)];
        return a.map((v, n) => v + (b[n] - v) * u) as V3;
      };
      const [cols, rows] = [6 - k * 2, 2];
      for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
        const [t0, t1, u0, u1] = [c / cols, (c + 1) / cols, r / rows, (r + 1) / rows];
        const [g, w] = [0.05 / cols + 0.008, 0.035];
        const out = ([[t0, u0], [t1, u0], [t1, u1], [t0, u1]] as Pt2[]).map(([t, u]) => at(t, u));
        const hole = ([[t0 + g, u0 + w], [t1 - g, u0 + w], [t1 - g, u1 - w], [t0 + g, u1 - w]] as Pt2[]).map(([t, u]) => at(t, u));
        out.forEach((o, n) => {
          const m = (n + 1) % 4;
          all.up(BAR, o, out[m], hole[m]);
          all.up(BAR, o, hole[m], hole[n]);
        });
      }
    }
  }
  all.lathe(BAR, [[0.5, 30], [0.55, 30.5], [0.2, 30.8], [0, 31.2]], eye[0], eye[2], 6);

  all.on(north[0], north[1], freyung);
  const plain = { wall: WALL, sash: SASH, bay: 3.4, rows: [[4.5, 6.6, 1.2], [8.6, 10.8, 1.2], [13, 15.2, 1.2], [17, 18.8, 1.2]] as Array<[number, number, number]> };
  underRoof(all, FERSTEL, [-345.3, -525.1], north[0], plain);
  underRoof(all, FERSTEL, north[1], [-350.2, -543.9], plain);
  if (ways.some((way) => way.osm === '184553838' && way.path[0][0] > -330)) return openLandmark(all, 'west/Palais Ferstel');
  // Original short porch and closed inner door until the northern arm is approved.
  passage(all, [-321.27, -574.23], [-328.1, -564.4], 3, 5.9, TRIM);
  all.on([-329.33, -565.26], [-326.87, -563.54], (p, len) => p.flat('#3a2f26', 0, len, 0.2, 5.9, 0));
  return openLandmark(all, 'west/Palais Ferstel');
}
