import type { Pt2 } from '../../types';
import { pilaster } from './eastKit';
import { block, type Plan } from './edgeKit';
import { MODENA, MODENA_COURTS, MODENA_RING } from './edgeRoofs';
import type { Part, Win } from './iconicKit';
import { frame, scroll } from './palaceKit';
import { Lean } from './westKit';

/**
 * Palais Modena, Herrengasse 7 (front by Ludwig Pichl, 1811), Ministry of the Interior.
 * Front from reference/streets/heroes/palais-modena/pal-4, pal-5, pal-7 and reference/streets/herrengasse/3, heights scaled from the length
 * of the front; outline from OpenStreetMap, roofs from the city's LOD2.1 model. Assumed: the second gate, seen only from afar, and all
 * sides away from the Herrengasse.
 */
const WALL = '#f1f0ec';
const BASE = '#efe9db';
const TRIM = '#e8dfc9';
const KEY = '#b9aa84';
const PLINTH = '#cbb998';
const IRON = '#232d34';
const SASH = '#eef0ec';
const OAK = '#5b2c1b';
const OAK_DARK = '#3f1c11';
const BRASS = 'metal#b08a45';
const TILE = 'tile#8a6a55';
const LEAD = 'seam#8f979b';

const STRING = 5.3;
const CAPS = 12.95;
const CORNICE = 14.5;
const AXES = 19;
const GATES = [3, 15];

/** meander between two fillets */
function greekKey(p: Part, x0: number, x1: number, y: number) {
  p.box(TRIM, x0, x1, y, y + 0.46, 0, 0.04);
  p.box(TRIM, x0, x1, y + 0.46, y + 0.54, 0, 0.09);
  const n = Math.max(1, Math.round((x1 - x0 - 0.1) / 0.48));
  const w = (x1 - x0 - 0.1) / n;
  p.detail(0.05, () => {
    for (let i = 0; i < n; i++) {
      const at = (a: number, b: number, c: number, d: number) => p.flat(KEY, x0 + 0.05 + (i + a) * w, x0 + 0.05 + (i + b) * w, y + c, y + d, 0.045);
      at(0, 1, 0.07, 0.11);
      at(0, 0.11, 0.11, 0.39);
      at(0.11, 0.78, 0.35, 0.39);
      at(0.67, 0.78, 0.19, 0.35);
      at(0.34, 0.67, 0.19, 0.23);
    }
  });
}

/** barred window of the ground floor; the bars belly out under the lintel */
function cage(p: Part, x: number) {
  const [y0, y1, w] = [1.72, 4.02, 1.62];
  const side: Pt2[] = [[0.14, y0], [0.14, 3.05], [0.24, 3.2], [0.36, 3.42], [0.37, 3.6], [0.28, 3.76], [0.14, 3.86], [0.14, y1]];
  p.box(IRON, x - w / 2 - 0.05, x + w / 2 + 0.05, y0 - 0.1, y0, 0.02, 0.2);
  p.box(IRON, x - w / 2 - 0.05, x + w / 2 + 0.05, y1 - 0.06, y1, 0.02, 0.18);
  p.box(IRON, x - w / 2, x + w / 2, 3.02, 3.07, 0.11, 0.17);
  for (const s of [-1, 1]) p.box(IRON, x + s * (w / 2 + 0.02) - 0.035, x + s * (w / 2 + 0.02) + 0.035, y0, y1, 0.02, 0.16);
  for (let i = 0; i <= 8; i++) {
    const u = x - w / 2 + 0.06 + (i * (w - 0.12)) / 8;
    for (let k = 0; k + 1 < side.length; k++) p.limb(IRON, [u, side[k][1], side[k][0]], [u, side[k + 1][1], side[k + 1][0]], 0.018, 0.018, 4);
  }
  p.box(IRON, x - w / 2, x + w / 2, 3.49, 3.53, 0.34, 0.4);
}

/** oak gate under a balcony on two pairs of consoles, iron posts beside it */
function gate(p: Part, x: number) {
  p.box(BASE, x - 1.75, x + 1.75, 4.3, 4.95, 0, 0.08);
  p.flat(OAK_DARK, x - 1.4, x + 1.4, 0.2, 4.3, -0.32);
  for (const s of [-1, 1]) {
    const c = x + s * 0.7;
    p.box(OAK, c - 0.66, c + 0.66, 0.25, 4.25, -0.32, -0.24);
    for (const [a, b] of [[0.45, 1.2], [1.4, 3.35], [3.55, 4.1]]) {
      p.box(OAK_DARK, c - 0.5, c + 0.5, a, b, -0.24, -0.22);
      p.box(OAK, c - 0.43, c + 0.43, a + 0.07, b - 0.07, -0.24, -0.19);
    }
    // round panel with a knocker, studs
    p.arc(OAK_DARK, c, 2.5, 0, 0.33, -0.19, -0.17, 0, Math.PI * 2);
    p.arc(BRASS, c, 2.5, 0.24, 0.3, -0.17, -0.11, 0, Math.PI * 2);
    p.ball(BRASS, [c, 2.52, -0.15], [0.12, 0.14, 0.07], 8);
    for (const u of [-0.58, 0.58]) for (const y of [0.35, 1.3, 3.45, 4.17]) p.ball(BRASS, [c + u, y, -0.24], [0.045, 0.045, 0.03], 6);
    // consoles in pairs, two steps each
    for (const d of [1.72, 2.36]) {
      p.box(BASE, x + s * d - 0.22, x + s * d + 0.22, 4.62, 5, 0, 1.1);
      p.box(BASE, x + s * d - 0.22, x + s * d + 0.22, 4.25, 4.62, 0, 0.62);
    }
    const q = x + s * 1.62;
    p.lathe('#8f877a', [[0.27, 0.2], [0.27, 0.42], [0.2, 0.55], [0.12, 0.62]], q, 0.24, 12);
    p.lathe(IRON, [[0.12, 0.55], [0.12, 0.7], [0.075, 0.78], [0.065, 2.55], [0.1, 2.6], [0.1, 2.7], [0.05, 2.76], [0.07, 2.9], [0, 3.05]], q, 0.24, 10);
    for (const y of [1.5, 2.35]) {
      p.limb(IRON, [q - 0.24, y, 0.24], [q + 0.24, y, 0.24], 0.03, 0.03, 6);
      for (const e of [-1, 1]) p.ball(IRON, [q + e * 0.27, y, 0.24], 0.055, 6);
    }
  }
  p.box(TRIM, x - 2.85, x + 2.85, 5, 5.12, 0, 1.24);
  p.box(TRIM, x - 2.95, x + 2.95, 5.12, 5.36, 0, 1.36);
  for (const s of [-1, 1]) {
    p.box(BASE, x + s * 2.25 - 0.55, x + s * 2.25 + 0.55, 5.36, 6.3, 0.9, 1.22, true);
    p.on(s > 0 ? [x + 2.68, 0.9] : [x - 2.68, 0], s > 0 ? [x + 2.68, 0] : [x - 2.68, 0.9], (q, l) => q.balustrade(BASE, 0, l, 5.36, 0.94, 0, 0.3));
  }
  p.balustrade(BASE, x - 1.7, x + 1.7, 5.36, 0.94, 1.06, 0.3);
  p.box(TRIM, x - 2.88, x + 2.88, 6.3, 6.4, 0.84, 1.28, true);
}

function front(p: Part, len: number) {
  const step = len / AXES;
  const xs = Array.from({ length: AXES }, (_, i) => (i + 0.5) * step);
  const wing = 2 * step;
  const gates = xs.filter((_, i) => GATES.includes(i));
  const low = xs.map((x): Win => (gates.includes(x) ? { x, w: 2.8, lo: 0.2, hi: 4.3 } : { x, w: 1.4, lo: 1.8, hi: 3.95 }));
  const main = xs.map((x): Win => ({ x, w: 1.36, lo: STRING + 0.2, hi: 8.1 }));
  const top = xs.map((x): Win => ({ x, w: 1.3, lo: 11.1, hi: 12.45 }));
  p.wall(BASE, 0, len, 0.2, STRING, low, 0, 0.32);
  p.wall(WALL, 0, len, STRING, 10.2, main, 0, 0.24);
  p.wall(WALL, 0, len, 10.2, CORNICE, top, 0, 0.2);
  p.courses(BASE, 0, len, 1.52, 5, 0, 0.06, 0.435, low.map((w) => ({ ...w, w: w.w + 0.1, hi: w.hi + 0.06 })), 1.25, 0.035);
  const cuts = [0, ...gates.flatMap((x) => [x - 1.4, x + 1.4]), len];
  for (let i = 0; i < cuts.length; i += 2) p.box(PLINTH, cuts[i], cuts[i + 1], 0.2, 1.5, 0, 0.12);
  p.run([[0, 0], [len, 0]], [[0.06, 5], [0.14, 5.05], [0.18, 5.18], [0.26, 5.22], [0.26, STRING], [0, STRING + 0.05]], TRIM);
  xs.forEach((x, i) => {
    if (!gates.includes(x)) {
      p.pane(low[i], -0.26, SASH, 2, 2, 0.08, '#3c4a4c');
      cage(p, x);
      scroll(p, TRIM, x, 4.05, 4.72, 0.05, 0.26, 0.46);
      if (i % 2) p.box(IRON, x + step / 2 - 0.3, x + step / 2 + 0.3, 0.42, 0.95, 0.12, 0.14);
    }
    p.pane(main[i], -0.18, SASH, 2, 0, 0.08, '#7d9793');
    p.box(SASH, x - 0.68, x + 0.68, 7.2, 7.3, -0.18, -0.08);
    p.surround(TRIM, main[i], 0, 0.27, 0.1, 0);
    for (const s of [-1, 1]) scroll(p, TRIM, x + s * 1.02, 7.95, 8.86, 0, 0.34, 0.17);
    p.box(TRIM, x - 0.95, x + 0.95, 8.4, 8.86, 0, 0.07);
    p.hood(TRIM, x, 1.2, 8.86, 0, 1, 0.42, 0.44);
    p.pane(top[i], -0.15, SASH, 2, 0, 0.09, '#596466');
    frame(p, TRIM, x - 0.88, x + 0.88, 10.87, 12.68, 0, 0.2, 0.05);
  });
  for (let i = 2; i <= AXES - 2; i++) pilaster(p, TRIM, i * step, 0.88, STRING + 0.05, CAPS, 0, 0.2, 'corinthian');
  greekKey(p, 0, wing - 0.44, 10.2);
  greekKey(p, len - wing + 0.44, len, 10.2);
  for (let i = 2; i < AXES - 2; i++) greekKey(p, i * step + 0.44, (i + 1) * step - 0.44, 10.2);

  // architrave, dentils and brackets under the cornice, which steps forward at the ends
  const path: Pt2[] = [[0, 0.14], [wing, 0.14], [wing, 0], [len - wing, 0], [len - wing, 0.14], [len, 0.14]];
  p.run(path, [[0.2, CAPS], [0.2, CAPS + 0.16], [0.25, CAPS + 0.18], [0.25, CAPS + 0.36], [0.32, CAPS + 0.44], [0.32, CAPS + 0.48], [0.1, CAPS + 0.5], [0.1, CAPS + 0.78]], [TRIM, TRIM, TRIM, TRIM, TRIM, TRIM, WALL]);
  p.run(path, [[0.12, CAPS + 0.76], [0.28, CAPS + 0.84], [0.28, CAPS + 0.96], [0.4, CAPS + 1.02], [0.42, CAPS + 1.24], [0.98, CAPS + 1.26], [1, CAPS + 1.38], [1.12, CORNICE - 0.06], [1.12, CORNICE], [-0.3, CORNICE + 0.12]], [...Array(8).fill(TRIM), LEAD]);
  for (const [a, b, z] of [[0, wing, 0.14], [wing, len - wing, 0], [len - wing, len, 0.14]]) {
    p.dentils(TRIM, a, b, CAPS + 0.84, CAPS + 0.96, z + 0.28, z + 0.36, 0.24, 0.13);
    p.dentils(TRIM, a, b, CAPS + 1.03, CAPS + 1.24, z + 0.4, z + 0.92, 0.62, 0.26);
  }
  // gables over the ends in front of a plain attic, balustrade between them
  const rise = 1.5;
  for (const x of [wing / 2, len - wing / 2]) {
    p.prism(WALL, [[x - wing / 2, CORNICE], [x + wing / 2, CORNICE], [x, CORNICE + rise]], -0.3, 0.24);
    for (const s of [-1, 1]) {
      const e = x + s * (wing / 2 + 1.05);
      const slope = (d: number, t: number): Pt2[] => {
        const o: Pt2[] = [[e, CORNICE + d], [e, CORNICE + d + t], [x, CORNICE + rise + d + t + 0.36], [x, CORNICE + rise + d + 0.36]];
        return s > 0 ? o : o.reverse();
      };
      p.prism(TRIM, slope(-0.12, 0.16), -0.3, 0.6);
      p.prism(TRIM, slope(0.04, 0.2), -0.3, 1.26);
      for (let i = 0; i < 9; i++) {
        const t = (i + 0.7) / 9.4;
        const [u, v] = [e + (x - e) * t, CORNICE - 0.12 + (rise + 0.36) * t];
        p.box(TRIM, u - 0.13, u + 0.13, v - 0.06, v + 0.12, 0.6, 1.1);
      }
    }
    p.box(WALL, x - wing / 2, x + wing / 2, CORNICE, 16.1, -1.2, -0.7, true);
    p.box(TRIM, x - wing / 2 - 0.05, x + wing / 2 + 0.05, 16.1, 16.25, -1.28, -0.62, true);
  }
  p.box(WALL, wing, len - wing, CORNICE, 15.05, -1.1, -0.74, true);
  for (let i = 2; i < AXES - 2; i++) p.balustrade(WALL, i * step + 0.42, (i + 1) * step - 0.42, 15.05, 1.15, -0.9, 0.34, 0.3);
  for (let i = 2; i <= AXES - 2; i++) p.box(WALL, i * step - 0.42, i * step + 0.42, 15.05, 16.2, -1.08, -0.72, true);
  gates.forEach((x) => gate(p, x));
}

export function buildPalaisModena(): Part {
  const p = new Lean();
  const r = MODENA_RING;
  const plan: Plan = { wall: '#e9e4d6', sash: SASH, rows: [[1.8, 3.9, 1.3], [5.7, 8.1, 1.3], [11, 12.4, 1.2]], bay: 3.7 };
  block(p, { ring: r, courts: MODENA_COURTS, faces: MODENA, tile: (_f, s) => (s > 0.15 ? TILE : undefined), flat: LEAD, wall: '#e9e4d6', base: 11, fronts: [14, 15, 16], blank: [9, 10, 11, 12, 13, 17, 18, 21, 22, 23], street: plan, yard: plan, parapet: [[[r[14], r[17]], 1.2]] });
  // drawn 14.5 m to the cornice, raised so that the balustrade ends at the 17.2 m of the city's roof model
  p.on(r[14], r[17], (q, l) => {
    front(q, l);
    for (let i = 1; i < q.pos.length; i += 3) q.pos[i] = 0.2 + (q.pos[i] - 0.2) * 1.065;
  });
  return p;
}
