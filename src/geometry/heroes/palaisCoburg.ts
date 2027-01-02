import type { Pt2 } from '../../types';
import { archWindow, bays, corinthian, entablature, hoodWindow, ionic, lines, pilaster, voussoirs } from './eastKit';
import { Part, type V3, type Win } from './iconicKit';
import { cone, shrub, volute } from './palaceKit';

/**
 * Palais Coburg (Karl Schleps, 1845; "MDCCCLXIV" on the attic) above the Coburgbastei, with the front of Seilerstätte 1.
 * Outline, terrace and roof planes from the city's LOD2.1 model, garden and roof terraces from the 2025 orthophoto,
 * fronts from photographs on Wikimedia Commons (category "Palais Coburg").
 */
const WHITE = '#e9e7e2';
const LILAC = '#dcd7d6';
const FRAME = '#8b8d90';
const GLASS = '#63737c';
const SLATE = 'tile#5d6066';
const ZINC = 'seam#8d9496';
const BRICK = 'clinker#a9806a';
const IRON = '#24332f';
const GREENGLASS = 'clear#2f8f70';
const LIFTGLASS = 'clear#7fb2ba';
const PAVING = '#c9bca4';
const BOX = '#3f6233';

const TERRACE = 5.7;
/** floors of the two main storeys, the balustrade over them and the street eaves */
const F1 = 10.6;
const F2 = 17.8;
const TOP = 24.4;
const EAVES = 27.7;

/** front line that steps forward by d at each support */
function stepped(x0: number, x1: number, at: number[], hw: number, d: number): Pt2[] {
  const o: Pt2[] = [];
  const put = (x: number, z: number) => o.push([Math.min(x1, Math.max(x0, x)), z]);
  if (!at.some((x) => x - hw <= x0)) put(x0, 0);
  for (const x of at) {
    if (x - hw > x0) put(x - hw, 0);
    put(x - hw, d);
    put(x + hw, d);
    if (x + hw < x1) put(x + hw, 0);
  }
  if (!at.some((x) => x + hw >= x1)) put(x1, 0);
  return o;
}

/** arched Ionic storey under a Corinthian one, with half columns; walls at z = 0 */
function gardenStoreys(p: Part, len: number, xs: number[], at: number[], door = false) {
  const low = xs.map((x): Win => ({ x, w: 1.4, lo: door ? F1 + 0.1 : 11.5, hi: 15.75, arch: true }));
  p.wall(WHITE, 0, len, F1, 16.8, low, 0, 0.32);
  for (const o of low) archWindow(p, WHITE, o, 0, 0.3, FRAME, GLASS, 0.3);
  const up = xs.map((x): Win => ({ x, w: 1.4, lo: 18.45, hi: 21 }));
  p.wall(WHITE, 0, len, F2 - 0.6, 23.2, up, 0, 0.3);
  for (const o of up) hoodWindow(p, WHITE, o, 0, 0.28, FRAME, 1, GLASS);
  p.box(WHITE, 0, len, F1 + 0.75, F1 + 0.9, 0, 0.1);
  for (const x of at) {
    p.box(WHITE, x - 0.44, x + 0.44, F1, 11.5, 0, 0.5);
    ionic(p, WHITE, x, 0.06, 11.5, 16.8, 0.3, true);
    p.box(WHITE, x - 0.42, x + 0.42, F2, 18.2, 0, 0.48);
    corinthian(p, WHITE, x, 0.06, 18.2, 23.2, 0.29, true);
  }
  if (door) return;
  entablature(p, WHITE, stepped(0, len, at, 0.44, 0.38), 16.8, F2, 0.42);
  entablature(p, WHITE, stepped(0, len, at, 0.44, 0.38), 23.2, TOP, 0.55);
}

/** balustrade with a post at every support */
function parapet(p: Part, at: number[], y: number, h: number, z: number, m = WHITE, hw = 0.33) {
  for (const x of at) {
    p.box(m, x - hw, x + hw, y, y + h, z - 0.24, z + 0.24, true);
    p.box(m, x - hw - 0.06, x + hw + 0.06, y + h, y + h + 0.12, z - 0.3, z + 0.3, true);
  }
  for (let i = 0; i + 1 < at.length; i++) if (at[i + 1] - at[i] > hw * 2 + 0.3) p.balustrade(m, at[i] + hw, at[i + 1] - hw, y, h, z, 0.46, 0.3);
}

/** garden wing: engaged columns, three round the free corner */
function wing(p: Part, len: number, n: number, corner: -1 | 0 | 1) {
  const [a, b] = [corner < 0 ? 0.95 : 0.1, corner > 0 ? len - 0.95 : len - 0.1];
  const xs = bays(a, b, n);
  const at = lines(a, b, n).slice(corner < 0 ? 0 : 1, corner > 0 ? undefined : -1);
  if (corner) at.push(corner < 0 ? 0.36 : len - 0.36);
  at.sort((u, v) => u - v);
  p.wall(WHITE, 0, len, TERRACE, F1, xs.map((x): Win => ({ x, w: 1.5, lo: 7.4, hi: 9.6 })), 0, 0.3);
  for (const x of xs) {
    p.pane({ x, w: 1.5, lo: 7.4, hi: 9.6 }, -0.28, FRAME, 2, 3, 0.09, GLASS);
    p.surround(WHITE, { x, w: 1.5, lo: 7.4, hi: 9.6 }, 0, 0.16, 0.07);
  }
  p.box(WHITE, 0, len, F1 - 0.3, F1, 0, 0.16);
  gardenStoreys(p, len, xs, at);
  parapet(p, at.filter((x, i) => !i || x - at[i - 1] > 1), TOP, 1.05, -0.05);
}

/** return wall of a wing with a single window */
function flank(p: Part, len: number, window = true) {
  p.flat(WHITE, 0, len, TERRACE, F1, 0);
  gardenStoreys(p, len, window && len > 3.2 ? [len / 2] : [], [0.36, len - 0.36]);
  parapet(p, [0.35, len - 0.35], TOP, 1.05, -0.05);
}

/** two open colonnades in front of the middle; x from its left corner, z = 0 at the cornice line, the wall 4.04 m behind */
function portico(p: Part, len: number) {
  const D = -4.04;
  const e = 0.36;
  const at = lines(0.7, len - 0.7, 7);
  const back = new Part();
  gardenStoreys(back, len - 2 * e, bays(0.34, len - 1.06, 7), at.map((x) => x - e), true);
  p.add(back, e, 0, D);

  // basement with its windows, floors and coffered ceilings
  const low = bays(0.7, len - 0.7, 7).map((x): Win => ({ x, w: 1.75, lo: 7.6, hi: 9.65 }));
  p.wall(WHITE, e, len - e, TERRACE, F1 - 0.35, low, -e, 0.3);
  for (const o of low) {
    p.pane(o, -e - 0.28, FRAME, 2, 3, 0.09, GLASS);
    p.surround(WHITE, o, -e, 0.17, 0.07);
  }
  for (const x of at) p.box(WHITE, x - 0.42, x + 0.42, TERRACE, F1 - 0.35, -e, -e + 0.12);
  p.box(WHITE, 0.1, len - 0.1, F1 - 0.35, F1, D, -0.1);
  for (const s of [0, 1]) {
    const [u, v]: Pt2[] = s ? [[len - e, 0], [len - e, D]] : [[e, D], [e, 0]];
    p.on(u, v, (q, l) => q.flat(WHITE, 0, l, TERRACE, F1 - 0.35, 0));
  }
  for (const [y, h] of [[16.8, 1], [23.2, 1.2]]) {
    p.box(WHITE, e + 0.05, len - e - 0.05, y + h - 0.2, y + h - 0.02, D, -e - 0.05);
    p.box(WHITE, e, len - e, y, y + h - 0.2, -1.03, -e);
    for (const x of [e, len - e - 0.67]) p.box(WHITE, x, x + 0.67, y, y + h - 0.2, D, -0.9);
    for (const x of at.slice(1, -1)) p.box(WHITE, x - 0.24, x + 0.24, y + 0.15, y + h - 0.2, D, -1);
    entablature(p, WHITE, [[e, D], [e, -e], [len - e, -e], [len - e, D]], y, y + h, y > 20 ? 0.62 : 0.46);
  }

  // columns in front and at the sides against the wall
  for (const x of at) {
    p.box(WHITE, x - 0.46, x + 0.46, F1, 11.5, -1.14, -0.24, true);
    p.box(WHITE, x - 0.52, x + 0.52, 11.38, 11.5, -1.2, -0.18, true);
    ionic(p, WHITE, x, -0.7, 11.5, 16.8, 0.36);
    p.box(WHITE, x - 0.46, x + 0.46, F2, 18.15, -1.14, -0.24, true);
    corinthian(p, WHITE, x, -0.7, 18.15, 23.2, 0.34);
  }
  for (const x of [at[0], at[7]]) {
    ionic(p, WHITE, x, D + 1.15, 11.5, 16.8, 0.31, false, 8);
    corinthian(p, WHITE, x, D + 1.15, 18.15, 23.2, 0.3, false, 8);
  }
  for (let i = 0; i < 7; i++) {
    const [a, b] = [at[i] + 0.46, at[i + 1] - 0.46];
    p.balustrade(WHITE, a, b, F1, 0.86, -0.7, 0.44, 0.3);
    // wrought iron scrolls
    p.railing(IRON, a, b, F2 + 0.02, 0.72, -0.62, 0.42, 0.04);
    for (let k = 0; k < 4; k++) {
      const c = a + ((k + 0.5) * (b - a)) / 4;
      p.arc(IRON, c, F2 + 0.38, 0.13, 0.18, -0.64, -0.61, k % 2 ? -0.4 : Math.PI - 0.4, (k % 2 ? 0 : Math.PI) + Math.PI + 0.9, 5);
    }
    const x = (at[i] + at[i + 1]) / 2;
    p.limb(IRON, [x, 16.6, -2], [x, 14.6, -2], 0.02, 0.02, 4);
    p.lathe(IRON, [[0.06, 13.75], [0.17, 14.3], [0.2, 14.32], [0.05, 14.6]], x, -2, 6);
    p.lathe('glow#efe6c8', [[0.09, 13.85], [0.15, 14.25]], x, -2, 6);
  }
  for (const s of [0, 1]) {
    const [u, v]: Pt2[] = s ? [[len - 0.7, -1.1], [len - 0.7, D + 1.5]] : [[0.7, D + 1.5], [0.7, -1.1]];
    p.on(u, v, (q, l) => {
      q.balustrade(WHITE, 0, l, F1, 0.86, 0, 0.44, 0.3);
      q.railing(IRON, 0, l, F2 + 0.02, 0.72, 0, 0.2);
    });
  }

  // attic: balustrades at the sides, year in the middle
  const z = -0.55;
  parapet(p, at.slice(0, 3), TOP, 1.1, z);
  parapet(p, at.slice(5), TOP, 1.1, z);
  p.on([at[7], z], [at[7], D], (q, l) => parapet(q, [0, l - 0.3], TOP, 1.1, 0));
  p.on([at[0], D], [at[0], z], (q, l) => parapet(q, [0.3, l], TOP, 1.1, 0));
  const mid = len / 2;
  for (const s of [-1, 1]) {
    const [a, b] = [mid + s * 2.05, at[s < 0 ? 2 : 5] - s * 0.33].sort((u, v) => u - v);
    p.box(WHITE, a, b, TOP, TOP + 1.1, z - 0.25, z + 0.15, true);
    p.box(WHITE, a, b, TOP + 1.1, TOP + 1.22, z - 0.3, z + 0.24, true);
    p.box('#cfcdc6', a + 0.4, b - 0.4, TOP + 0.3, TOP + 0.85, z + 0.15, z + 0.19);
    // sweep up to the middle
    const o: Pt2[] = [[0, 0], [2.9, 0], [2.1, 0.28], [1.2, 0.5], [0, 0.72]];
    p.prism(WHITE, s > 0 ? o.map(([x, y]): Pt2 => [mid + 2 + x, TOP + 1.22 + y]) : o.map(([x, y]): Pt2 => [mid - 2 - x, TOP + 1.22 + y]).reverse(), z - 0.2, z + 0.2);
  }
  p.box(WHITE, mid - 2.15, mid + 2.15, TOP, TOP + 1.95, z - 0.4, z + 0.32, true);
  for (const s of [-1, 1]) p.box(WHITE, mid + s * 1.9 - 0.28, mid + s * 1.9 + 0.28, TOP, TOP + 1.95, z + 0.32, z + 0.42);
  p.box(WHITE, mid - 2.3, mid + 2.3, TOP + 1.95, TOP + 2.2, z - 0.5, z + 0.5, true);
  p.box('#c9c7c0', mid - 1.5, mid + 1.5, TOP + 0.35, TOP + 1.25, z + 0.32, z + 0.38);
  p.text('#4b4a48', 'MDCCCLXIV', mid, TOP + 0.55, 0.5, z + 0.38, 0.04);
}

const PITCH = 3.98;

/** rusticated lower half of the street front: ground floor and mezzanine */
function streetBase(p: Part, len: number, xs: number[], portals: number[], doors: number[] = []) {
  const low = xs.map((x, i): Win => (portals.includes(i) ? { x, w: 2.8, lo: 0.2, hi: 6.2 } : doors.includes(i) ? { x, w: 1.35, lo: 0.2, hi: 4.4 } : { x, w: 1.4, lo: 2.1, hi: 5 }));
  const mez = xs.map((x, i): Win => (portals.includes(i) ? { x, w: 2.8, lo: 6.2, hi: 8, arch: true } : { x, w: 1.35, lo: 7.4, hi: 9.15 }));
  p.wall(LILAC, 0, len, 0.2, 6.2, low, 0, 0.4);
  p.wall(LILAC, 0, len, 6.2, 10.1, mez, 0, 0.4);
  p.courses(LILAC, 0, len, 0.95, 5.95, 0, 0.13, 0.62, low.map((w, i) => ({ ...w, w: w.w + (portals.includes(i) ? 1.3 : 0.2) })), 2, 0.06);
  p.box(LILAC, 0, len, 0.2, 0.9, 0, 0.17);
  p.courses(LILAC, 0, len, 6.5, 9.9, 0, 0.05, 0.56, mez.map((w, i) => ({ ...w, w: w.w + (portals.includes(i) ? 2.6 : 1.1) })), 0, 0.06);
  const cuts = [0, ...portals.flatMap((i) => [xs[i] - 2, xs[i] + 2]), len];
  for (let i = 0; i < cuts.length; i += 2) p.box(LILAC, cuts[i], cuts[i + 1], 5.95, 6.45, 0, 0.17);
  xs.forEach((x, i) => {
    if (portals.includes(i)) {
      p.pane({ x, w: 2.8, lo: 5.1, hi: 8, arch: true }, -0.38, '#8d8486', 5, 3, 0.07, GLASS);
      p.box('#8d8486', x - 1.4, x + 1.4, 4.8, 5.15, -0.5, -0.2);
      for (const s of [-1, 1]) {
        p.box('#8d8486', x + s * 0.7 - 0.68, x + s * 0.7 + 0.68, 0.2, 4.8, -0.5, -0.32);
        p.box('#7c7476', x + s * 0.7 - 0.5, x + s * 0.7 + 0.5, 0.5, 2.9, -0.32, -0.28);
        p.box('#7c7476', x + s * 0.7 - 0.5, x + s * 0.7 + 0.5, 3.3, 4.5, -0.32, -0.28);
        p.arc('#9a9294', x + s * 0.7, 3.9, 0.2, 0.3, -0.28, -0.22, 0, Math.PI * 2, 8);
      }
      // stones round the arch
      for (let k = 0; k < 9; k++) {
        const [a, b] = [k + 0.06, k + 0.94].map((t) => (Math.PI * t) / 9);
        const r = k === 4 ? 2.75 : 2.15 + (k % 2) * 0.35;
        const at = (t: number, d: number): Pt2 => [x + Math.cos(t) * d, 6.6 + Math.sin(t) * d];
        p.prism(LILAC, [at(a, 1.45), at(a, r), at(b, r), at(b, 1.45)], 0, k === 4 ? 0.34 : 0.17);
      }
      for (const s of [-1, 1]) p.box(LILAC, x + s * 1.72 - 0.27, x + s * 1.72 + 0.27, 0.2, 6.5, 0, 0.2);
      return;
    }
    if (doors.includes(i)) p.box('#6d6769', x - 0.68, x + 0.68, 0.2, 4.4, -0.45, -0.3);
    else {
      p.pane(low[i], -0.36, FRAME, 2, 3, 0.09, GLASS);
      for (let k = 1; k < 6; k++) p.box('#c8c4c2', x - 0.7 + k * 0.233 - 0.015, x - 0.7 + k * 0.233 + 0.015, 2.1, 5, -0.2, -0.17);
      p.box(LILAC, x - 0.95, x + 0.95, 1.85, 2.1, 0, 0.24);
    }
    voussoirs(p, LILAC, x, 1.4, doors.includes(i) ? 4.4 : 5, doors.includes(i) ? 0.75 : 0.9, 0.05, 0.13);
    p.pane(mez[i], -0.3, FRAME, 2, 3, 0.09, GLASS);
    p.box(LILAC, x - 1.15, x + 1.15, 7.12, 7.4, 0, 0.2);
    for (const s of [-1, 1]) {
      p.box(LILAC, x + s * 0.88 - 0.13, x + s * 0.88 + 0.13, 7.4, 9.7, 0, 0.12);
      p.box(LILAC, x + s * 0.88 - 0.19, x + s * 0.88 + 0.19, 9.72, 10.1, 0, 0.3);
    }
  });
  p.run([[0, 0], [len, 0]], [[0, 10.02], [0.12, 10.08], [0.34, 10.2], [0.42, 10.28], [0.46, 10.52], [0, F1]], LILAC);
}

/** the two pilaster storeys and the attic storey of the street wings */
function streetUpper(p: Part, len: number, xs: number[], at: number[]) {
  const low = xs.map((x): Win => ({ x, w: 1.45, lo: 11.55, hi: 16.05, arch: true }));
  const rail = xs.map((x): Win => ({ x, w: 1.6, lo: 10.75, hi: 11.4 }));
  p.wall(LILAC, 0, len, F1, 11.5, rail, 0, 0.22);
  p.wall(LILAC, 0, len, 11.5, 17, low, 0, 0.32);
  p.run([[0, 0], [len, 0]], [[0, 11.4], [0.12, 11.42], [0.12, 11.54], [0, 11.56]], LILAC);
  const up = xs.map((x): Win => ({ x, w: 1.35, lo: 18.65, hi: 21.45 }));
  p.wall(LILAC, 0, len, 17, 23.3, up, 0, 0.3);
  const attic = xs.map((x): Win => ({ x, w: 1.3, lo: 24.75, hi: 26.5 }));
  p.wall(LILAC, 0, len, 23.3, EAVES, attic, 0, 0.28);
  xs.forEach((x, i) => {
    p.flat(LILAC, x - 0.8, x + 0.8, 10.75, 11.4, -0.22);
    for (let k = 0; k < 5; k++) p.lathe(LILAC, [[0.05, 10.75], [0.11, 10.98], [0.05, 11.4]], x - 0.64 + k * 0.32, -0.08, 5);
    archWindow(p, LILAC, low[i], 0, 0.3, FRAME, GLASS, 0.3);
    hoodWindow(p, LILAC, up[i], 0, 0.28, FRAME, 1, GLASS, 0.34);
    p.pane(attic[i], -0.26, FRAME, 2, 3, 0.08, GLASS);
    p.surround(LILAC, attic[i], 0, 0.14, 0.07, 0.12);
  });
  for (const x of at) {
    p.box(LILAC, x - 0.44, x + 0.44, F1, 11.5, 0, 0.2);
    pilaster(p, LILAC, x, 0.62, 11.5, 17, 0, 0.13, 'ionic');
    p.box(LILAC, x - 0.42, x + 0.42, F2, 18.5, 0, 0.2);
    pilaster(p, LILAC, x, 0.6, 18.5, 23.3, 0, 0.12, 'corinthian');
    pilaster(p, LILAC, x, 0.55, TOP + 0.1, 27.1, 0, 0.09, 'plain');
  }
  entablature(p, LILAC, stepped(0, len, at, 0.42, 0.18), 17, F2, 0.36);
  entablature(p, LILAC, stepped(0, len, at, 0.42, 0.16), 23.3, TOP, 0.36);
  p.run([[0, 0], [len, 0]], [[0, 27.05], [0.1, 27.1], [0.14, 27.3], [0.42, 27.42], [0.46, 27.62], [-0.2, EAVES]], LILAC);
}

/** middle of the street front with its open loggias */
function loggia(p: Part, len: number) {
  const xs = bays(0.95, len - 0.95, 5);
  const at = lines(0.95, len - 0.95, 5).slice(1, -1);
  streetBase(p, len, xs, [2], [3]);
  const B = -1.55;
  p.box(LILAC, 0, len, F1 - 0.2, F1, B, 0);
  const low = xs.map((x): Win => ({ x, w: 1.45, lo: F1 + 0.05, hi: 16.05, arch: true }));
  p.wall(LILAC, 0, len, F1, 17, low, B, 0.3);
  const up = xs.map((x): Win => ({ x, w: 1.35, lo: 18, hi: 21.45 }));
  p.wall(LILAC, 0, len, F2 - 0.3, 23.3, up, B, 0.3);
  const attic = xs.map((x): Win => ({ x, w: 1.3, lo: 24.5, hi: 26.5 }));
  p.wall(LILAC, 0, len, 24.2, 27.1, attic, B, 0.3);
  xs.forEach((x, i) => {
    archWindow(p, LILAC, low[i], B, 0.28, FRAME, GLASS, 0.3);
    hoodWindow(p, LILAC, up[i], B, 0.28, FRAME, 1, GLASS, 0.34);
    p.pane(attic[i], B - 0.28, FRAME, 2, 3, 0.08, GLASS);
  });
  for (const [y0, y1, d] of [[17, F2, 0.4], [23.3, TOP, 0.4], [27, 27.9, 0.45]]) {
    p.box(LILAC, 0, len, y0, y1 - 0.03, B, 0);
    entablature(p, LILAC, [[0, -0.36], [0, 0], [len, 0], [len, -0.36]], y0, y1, d);
  }
  const posts = [0.47, ...at, len - 0.47];
  for (const x of [posts[0], posts[5]]) {
    p.box(LILAC, x - 0.47, x + 0.47, F1, 27, B, -0.02);
    pilaster(p, LILAC, x, 0.76, 11.5, 17, -0.02, 0.08, 'ionic');
    pilaster(p, LILAC, x, 0.72, 18.5, 23.3, -0.02, 0.08, 'corinthian');
  }
  for (const x of at) {
    p.box(LILAC, x - 0.44, x + 0.44, F1, 11.5, -0.86, 0);
    ionic(p, LILAC, x, -0.42, 11.5, 17, 0.33);
    p.box(LILAC, x - 0.42, x + 0.42, F2, 18.2, -0.84, 0);
    corinthian(p, LILAC, x, -0.42, 18.2, 23.3, 0.32);
    p.box(LILAC, x - 0.3, x + 0.3, TOP, 27, -0.75, -0.1, true);
    p.box(LILAC, x - 0.36, x + 0.36, 26.75, 27, -0.8, -0.04, true);
  }
  for (let i = 0; i < 5; i++) {
    p.balustrade(LILAC, posts[i] + 0.44, posts[i + 1] - 0.44, F1, 0.88, -0.42, 0.34, 0.28);
    p.railing(IRON, posts[i] + 0.42, posts[i + 1] - 0.42, F2, 0.75, -0.35, 0.18);
    p.railing(IRON, posts[i] + 0.3, posts[i + 1] - 0.3, TOP, 0.9, -0.4, 0.18);
  }
  p.box(LILAC, 0.2, len - 0.2, 27.9, 28.7, -0.8, -0.1, true);
  p.box(LILAC, 1.4, len - 1.4, 28.7, 29.1, -0.8, -0.16, true);
  for (const s of [0, 1]) p.on(s ? [len, 0] : [0, -0.36], s ? [len, -0.36] : [0, 0], (q, l) => q.flat(LILAC, 0, l, 0.2, 28, 0));
}

/** wing from the outer end towards the middle; the portal is on the fourth axis from the middle */
function streetWing(p: Part, len: number, left: boolean) {
  const [a, b] = left ? [len - 0.15 - 7 * PITCH * 0.97, len - 0.15] : [0.15, 0.15 + 7 * PITCH * 0.99];
  const [x0, x1] = [Math.max(0.05, a), Math.min(len - 0.05, b)];
  const xs = bays(x0, x1, 7);
  streetBase(p, len, xs, [3]);
  streetUpper(p, len, xs, lines(x0, x1, 7).map((x) => Math.min(len - 0.4, Math.max(0.4, x))));
}

/** plain zinc-clad dormer in the street roof, on the front line at x */
function dormer(p: Part, x: number) {
  p.box(ZINC, x - 0.95, x + 0.95, 27.9, 30.1, -4.6, -2);
  p.box(ZINC, x - 1.05, x + 1.05, 30.1, 30.22, -4.7, -1.85);
  p.pane({ x, w: 1.4, lo: 28.5, hi: 29.95 }, -1.97, '#6f7577', 2, 1, 0.1, GLASS);
}

const ROOF: V3[][] = [
  [[483.98, 31.08, 27.67], [481.64, 33.08, 27.67], [485.62, 37.68, 27.67], [487.94, 35.68, 27.67]],
  [[498.66, 18.83, 27.67], [496.36, 20.81, 27.67], [500.21, 25.28, 27.67], [502.49, 23.30, 27.67]],
  [[459.74, 39.74, 28.57], [454.86, 43.69, 28.57], [456.52, 45.75, 28.57], [461.40, 41.80, 28.57]],
  [[516.40, 3.13, 23.53], [519.40, 6.63, 23.53], [523.90, 2.87, 23.53], [520.91, -0.61, 23.53]],
  [[481.44, 36.66, 26.42], [480.17, 35.13, 26.42], [469.99, 43.42, 26.42], [471.27, 45.18, 26.42]],
  [[502.13, 19.45, 26.45], [512.78, 10.60, 26.45], [511.16, 8.64, 26.45], [500.40, 17.50, 26.45]],
  [[455.35, 55.68, 25.81], [457.42, 58.18, 24.40], [468.53, 48.89, 24.40], [466.13, 46.50, 25.87]],
  [[462.68, 42.47, 26.13], [453.73, 50.86, 26.13], [449.95, 45.80, 26.13], [448.22, 47.11, 26.13], [455.35, 55.68, 26.13], [466.13, 46.50, 26.13]],
  [[490.51, 47.57, 24.13], [511.29, 30.21, 24.13], [508.70, 27.08, 24.13], [487.92, 44.45, 24.13]],
  [[502.13, 19.45, 24.16], [505.95, 23.77, 24.16], [519.63, 12.35, 24.16], [514.20, 6.14, 24.16], [511.16, 8.64, 24.16], [512.78, 10.60, 24.16]],
  [[468.53, 48.89, 24.16], [471.55, 52.52, 24.16], [485.17, 41.14, 24.16], [481.44, 36.66, 24.16], [471.27, 45.18, 24.16], [469.99, 43.42, 24.16], [466.16, 46.53, 24.16]],
  [[501.27, 0.41, 27.85], [483.01, 12.81, 27.84], [482.78, 12.41, 27.62], [469.12, 21.70, 27.62], [489.43, 17.33, 31.34]],
  [[480.21, 35.17, 28.31], [481.60, 23.88, 31.34], [475.24, 29.19, 31.34]],
  [[482.12, 33.64, 29.20], [481.64, 33.08, 29.19], [483.98, 31.08, 30.31], [484.48, 31.67, 30.31], [486.21, 30.23, 31.13], [481.61, 24.69, 31.15], [485.92, 21.09, 33.19], [485.51, 20.61, 33.19], [481.60, 23.88, 31.34], [480.21, 35.17, 28.31]],
  [[480.24, 35.21, 28.31], [487.92, 44.45, 28.31], [490.59, 30.96, 32.18], [488.36, 32.82, 31.12], [486.21, 30.23, 31.13], [484.48, 31.67, 30.31], [487.94, 35.68, 30.35], [485.62, 37.68, 29.23], [482.12, 33.64, 29.20]],
  [[490.35, 17.38, 31.09], [489.43, 17.33, 31.34], [485.51, 20.61, 33.19], [485.92, 21.09, 33.19]],
  [[508.66, 27.04, 28.34], [494.92, 27.34, 32.18], [490.59, 30.96, 32.18], [487.92, 44.45, 28.31]],
  [[489.43, 17.33, 31.34], [490.41, 17.38, 31.08], [500.76, 17.90, 28.34], [500.40, 17.50, 28.55], [495.82, 11.99, 31.34]],
  [[496.83, 21.35, 30.23], [496.36, 20.81, 30.24], [498.66, 18.83, 29.14], [499.16, 19.41, 29.14], [500.84, 18.00, 28.34], [490.41, 17.38, 31.08], [494.98, 22.89, 31.11]],
  [[508.66, 27.04, 28.34], [500.84, 18.00, 28.34], [499.16, 19.41, 29.14], [502.49, 23.30, 29.14], [500.21, 25.28, 30.24], [496.83, 21.35, 30.23], [494.98, 22.89, 31.11], [497.14, 25.49, 31.13], [494.92, 27.34, 32.18]],
  [[505.79, 3.66, 31.34], [506.19, -2.52, 28.17], [504.98, -2.11, 27.95], [502.47, -0.40, 27.94]],
  [[475.24, 29.19, 31.34], [489.43, 17.33, 31.34], [469.06, 21.74, 27.62]],
  [[505.79, 3.66, 31.34], [502.47, -0.40, 27.94], [501.27, 0.41, 27.85], [489.43, 17.33, 31.34]],
  [[514.20, 6.14, 27.64], [506.78, -2.93, 27.64], [506.19, -2.52, 28.17], [505.79, 3.66, 31.34], [513.97, 6.32, 27.86]],
  [[500.51, 17.41, 27.92], [513.97, 6.32, 27.86], [505.79, 3.66, 31.34], [495.82, 11.99, 31.34]],
  [[515.84, 5.20, 27.04], [514.60, 6.57, 27.04], [516.20, 8.29, 25.84], [516.79, 6.21, 26.33]],
  [[517.04, 3.88, 27.04], [515.84, 5.20, 27.03], [516.79, 6.21, 26.34], [518.55, 5.64, 25.89]],
  [[522.26, -1.86, 27.04], [521.01, -0.49, 27.04], [522.56, 1.31, 25.90], [523.41, -0.94, 26.33]],
  [[459.42, 37.96, 30.48], [454.79, 31.56, 26.61], [442.58, 39.38, 26.60], [442.32, 39.99, 26.79], [447.15, 45.82, 30.48]],
  [[449.95, 45.80, 30.09], [453.31, 50.30, 28.62], [455.94, 45.02, 29.41], [454.86, 43.69, 29.86], [457.77, 41.33, 29.97], [459.42, 37.96, 30.48], [447.15, 45.82, 30.48], [448.22, 47.11, 30.04]],
  [[462.68, 42.47, 28.35], [459.44, 37.99, 30.47], [457.77, 41.33, 29.97], [459.74, 39.74, 29.90], [461.40, 41.80, 28.88], [456.52, 45.75, 29.05], [455.94, 45.02, 29.41], [453.31, 50.30, 28.61], [453.73, 50.86, 28.35]],
  [[462.68, 42.47, 26.26], [466.16, 46.53, 26.56], [466.40, 46.34, 26.86], [464.93, 36.59, 31.39], [455.50, 32.53, 26.53]],
  [[466.40, 46.34, 26.86], [480.17, 35.13, 26.86], [474.75, 28.60, 31.39], [464.93, 36.59, 31.39]],
  [[455.50, 32.53, 26.53], [464.93, 36.59, 31.39], [474.75, 28.60, 31.39], [469.06, 21.74, 26.63], [466.11, 23.75, 26.47], [466.36, 24.15, 26.72], [454.79, 31.56, 25.89]],
  [[514.20, 6.14, 27.04], [514.60, 6.57, 27.04], [515.84, 5.20, 27.04], [517.04, 3.88, 27.04], [516.40, 3.13, 27.04], [520.91, -0.61, 27.04], [521.01, -0.49, 27.04], [522.26, -1.86, 27.04], [524.21, -4.00, 27.04], [525.74, -5.68, 27.04], [520.47, -9.88, 27.04], [508.11, -1.29, 27.04]],
  [[527.48, -14.75, 27.75], [520.47, -9.88, 27.75], [526.24, -10.51, 29.05]],
  [[526.24, -10.51, 29.05], [520.47, -9.88, 27.75], [525.74, -5.68, 27.75]],
  [[526.17, -2.27, 25.81], [526.23, -2.39, 25.83], [524.21, -4.00, 27.04], [522.26, -1.86, 27.04], [523.41, -0.94, 26.33]],
  [[526.21, -2.24, 25.81], [523.41, -0.94, 26.33], [524.32, -0.22, 26.34]],
  [[527.63, -0.52, 25.90], [524.32, -0.22, 26.34], [524.08, 2.72, 25.87], [527.76, -0.37, 25.85]],
  [[525.74, -5.68, 27.04], [524.21, -4.00, 27.04], [526.23, -2.39, 25.86]],
  [[526.21, -2.24, 25.81], [524.32, -0.22, 26.34], [527.63, -0.52, 25.90]],
  [[526.24, -10.51, 29.05], [525.74, -5.68, 27.75], [531.25, -11.74, 27.75]],
  [[532.72, -10.56, 26.22], [531.25, -11.74, 27.08], [525.74, -5.68, 27.04], [531.30, -8.77, 26.14]],
  [[531.30, -8.77, 26.14], [525.74, -5.68, 27.04], [526.27, -2.44, 25.87]],
  [[527.48, -14.75, 27.75], [526.24, -10.51, 29.05], [531.25, -11.74, 27.75]],
  [[533.74, -11.85, 26.27], [531.25, -11.74, 27.04], [532.72, -10.56, 26.22]],
  [[508.11, -1.29, 27.04], [520.47, -9.88, 27.04], [527.48, -14.75, 27.04], [527.97, -17.55, 25.86], [506.78, -2.93, 25.82]],
  [[533.74, -11.85, 26.27], [534.24, -12.48, 25.89], [534.06, -12.70, 25.86], [528.17, -17.53, 25.81], [527.97, -17.55, 25.86], [527.48, -14.75, 27.04], [531.25, -11.74, 27.04]],
];

/** inner side of the terrace wall, from the west round to the shops on Liebenberggasse */
const WALL: Pt2[] = [[457.4, 58.2], [460.6, 62], [468.6, 71.7], [472.7, 71.1], [478, 70], [482.5, 68.5], [487, 66.7], [491, 64.6], [494.8, 62.4], [505.2, 53.8]];
const WALL2: Pt2[] = [[516, 44.9], [520.3, 41.3], [524.1, 37.8], [527.6, 34], [531.2, 28.9], [534.3, 23.6], [537.1, 18.2], [538.7, 12.9]];

function fence(p: Part, len: number, first: boolean) {
  const n = Math.max(1, Math.round(len / 3.4));
  for (let i = first ? 0 : 1; i <= n; i++) {
    const x = (i * len) / n;
    p.lathe(IRON, [[0.13, TERRACE + 0.3], [0.1, TERRACE + 0.55], [0.075, TERRACE + 0.65], [0.075, TERRACE + 2.3], [0.12, TERRACE + 2.38], [0.06, TERRACE + 2.5], [0, TERRACE + 2.75]], x, -0.3, 6);
  }
  p.railing(IRON, 0, len, TERRACE + 0.38, 1.75, -0.3, 0.21, 0.035);
  p.railing(IRON, 0, len, TERRACE + 1.72, 0.18, -0.3, 0.8, 0.03);
}

/** old brickwork of the bastion under slabs of stone, after "Wien 01 Coburgbastei a.jpg": patched for centuries, blocks of stone under the posts of the fence */
function bastion(p: Part, len: number, first: boolean, opening?: Win) {
  const top = TERRACE - 0.35, n = Math.max(1, Math.round(len / 3.4)), rnd = (k: number, m: number) => { const v = Math.sin(k * 12.9898 + m * 78.233 + len * 7.1) * 43758.5453; return v - Math.floor(v); };
  p.wall(BRICK, 0, len, 0.2, top, opening ? [opening] : [], 0, 0.9);
  const clear = (x0: number, x1: number, y0: number) => x0 > 0.05 && x1 < len - 0.05 && !(opening && x1 > opening.x - opening.w / 2 - 0.5 && x0 < opening.x + opening.w / 2 + 0.5 && y0 < opening.hi + 0.6);
  // courses laid again with other bricks, and stones of the old wall between them; each in the grid of the bricks
  const COURSE = 1 / 13;
  p.detail(0.1, () => {
    for (let k = 0; k < len * 9; k++) {
      const w = 0.25 * (1 + Math.floor(rnd(k, 1) ** 3 * 7)), h = COURSE * (1 + Math.floor(rnd(k, 2) ** 4 * 3)), x = Math.round(rnd(k, 3) * len * 8) / 8, y = 0.35 + Math.round((rnd(k, 4) * (top - 0.6)) / COURSE) * COURSE;
      if (clear(x, x + w, y)) p.flat(`clinker#${['8a5a48', 'bf957b', '9a6a55', 'c9ab90', 'a4705a', '7d5a4c'][Math.floor(rnd(k, 5) * 6)]}`, x, x + w, y, y + h, 0.002 + 0.003 * rnd(k, 6));
    }
    for (let k = 0; k < len / 4; k++) {
      const x = rnd(k, 11) * len, y = 0.6 + rnd(k, 12) * 3.4, w = 0.22 + 0.3 * rnd(k, 13), h = 0.14 + 0.16 * rnd(k, 14);
      if (clear(x, x + w, y)) p.prism('#b7a88f', [[x, y + h * 0.2], [x + w * 0.3, y], [x + w * 0.9, y + h * 0.1], [x + w, y + h * 0.7], [x + w * 0.6, y + h], [x + w * 0.1, y + h * 0.85]], -0.05, 0.03);
    }
  });
  if (opening) {
    const { x, w, hi } = opening, r = w / 2, m = 34, cy = hi - r;
    p.flat('#2b2521', x - r, x + r, 0.2, hi, -0.88);
    p.pane(opening, -0.8, '#3a3d3c', 4, 2, 0.07, '#39434a');
    // bricks on edge round the arch
    for (let k = 0; k < m; k++) {
      const [a, b] = [(Math.PI * k) / m + 0.004, (Math.PI * (k + 1)) / m - 0.004], at = (t: number, q: number): Pt2 => [x - Math.cos(t) * q, cy + Math.sin(t) * q];
      p.prism(['#a8745c', '#b98c72', '#99644f'][Math.floor(rnd(k, 21) * 3)], [at(a, r + 0.48), at(b, r + 0.48), at(b, r + 0.01), at(a, r + 0.01)], -0.02, 0.025);
    }
  }
  // slabs of the coping between the posts, two or three to a bay
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * len) / n, ((i + 1) * len) / n], c = 2 + Math.floor(rnd(i, 31) * 2);
    for (let k = 0; k < c; k++) p.box(['#c4bba9', '#cfc7b6', '#bab09d'][Math.floor(rnd(i * 5 + k, 32) * 3)], a + ((b - a) * k) / c + 0.006, a + ((b - a) * (k + 1)) / c - 0.006, top, TERRACE + 0.3, -0.75, 0.1 + 0.012 * rnd(i * 5 + k, 33), true);
  }
  p.box('#8f8674', 0, len, top, TERRACE + 0.28, -0.7, 0.07);
  for (let i = first ? 0 : 1; i <= n; i++) {
    const x = Math.min(len - 0.27, Math.max(0.27, (i * len) / n));
    if (opening && Math.abs(x - opening.x) < 0.6) continue;
    p.box('#b3a994', x - 0.25, x + 0.25, top - 0.42, top - 0.02, 0, 0.2, true);
    p.prism('#aaa08b', [[x - 0.25, top - 0.42], [x - 0.2, top - 0.68], [x + 0.2, top - 0.68], [x + 0.25, top - 0.42]], 0, 0.15);
  }
  fence(p, len, first);
}

/** The lawn under the large trees in the west: there the ground of the city, of asphalt, comes up to the terrace and hides its floor. It lies on that ground. */
export function coburgLawn(): Part {
  const p = new Part();
  p.volume([[459.5, 59.8], [466.5, 57], [472.5, 56.5], [483, 51.5], [487.5, 54.6], [493, 56.5], [494, 61.5], [487, 65.9], [478, 69.2], [472.6, 70.3], [468.9, 70.8], [461.2, 61.6]], 0, 0.33, '#5b7a3c', null);
  return p;
}

function garden(p: Part) {
  const ground: Pt2[] = [...WALL, ...WALL2, [527.8, -0.4], [515, 4], [503, 18], [488, 38], [460, 52]];
  p.volume(ground, TERRACE - 0.2, TERRACE, PAVING, null);
  // planting in the west, round the gazebo in the east and along the pool
  const grass: Pt2[][] = [
    [[458.6, 58.6], [469, 70.6], [478, 69], [487, 65.6], [494, 61.5], [493, 56.5], [487.5, 54.6], [483, 49], [472, 54], [468.5, 50.2]],
    [[519.6, 14], [527.5, 10.5], [531.5, 13], [532, 19], [529, 24], [525, 25], [522, 23], [518.5, 20.6]],
    [[520.5, 32.5], [527, 28.5], [530, 29], [526.6, 34.2], [522.8, 38]],
  ];
  for (const g of grass) p.volume(g, TERRACE, TERRACE + 0.14, '#5b7a3c', '#7b7358');
  for (const part of [WALL, WALL2])
    for (let i = 0; i + 1 < part.length; i++)
      p.on(part[i], part[i + 1], (q, l) => {
        const last = part === WALL && i === WALL.length - 2;
        bastion(q, l, !i, last || (part === WALL2 && i === 2) ? { x: last ? 2.1 : 1.9, w: 2.9, lo: 0.2, hi: 3.5, arch: true } : undefined);
        if (last) {
          q.text('hall#b08a5c', 'PALAIS COBURG', l - 3.6, 3.3, 0.5, 0.02, 0.07);
          q.text('hall#b08a5c', 'R E S I D E N Z', l - 3.6, 2.95, 0.2, 0.02, 0.05);
        }
      });

  // entrance hall behind green glass in the gap of the wall and the lift tower beside it (after "Wien-Palais-Coburg.jpg" on Commons)
  p.on(WALL[WALL.length - 1], WALL2[0], (q, l) => {
    const hi = TERRACE + 1.15, deep = -8.5, roof = TERRACE - 0.4;
    q.box('hall#a9a69c', 0, l, 0.2, 0.3, deep, 0.3);
    // the room: pale plaster, a lit vault on the left, the desk with a wooden wall behind it
    q.box('hall#ddd6c6', 0, l, 0.3, roof, deep - 0.1, deep);
    for (const x of [0, l - 0.12]) q.box('hall#d3ccbc', x, x + 0.12, 0.3, roof, deep, -0.75);
    q.box('hall#e6e2d8', 0, l, roof, roof + 0.12, deep, -0.2);
    const arch = (x: number, r: number, top: number, out: number): Pt2[] => [[x - r, 0.3], [x + r, 0.3], ...Array.from({ length: 17 }, (_, k): Pt2 => [x + r * Math.cos((Math.PI * k) / 16), top - r + r * Math.sin((Math.PI * k) / 16)])].map(([u, v]) => [u, v + out] as Pt2);
    q.prism('hall#c4b698', arch(2.7, 1.62, 3.5, 0), deep, deep + 0.1);
    q.prism('hall#fff0cc', arch(2.7, 1.45, 3.33, 0), deep + 0.1, deep + 0.12);
    q.box('hall#6e4a30', 5.4, l - 1, 0.3, 2.7, deep, deep + 0.08);
    for (let x = 5.8; x < l - 1.2; x += 0.8) q.box('hall#5b3c26', x, x + 0.03, 0.3, 2.7, deep + 0.08, deep + 0.1);
    q.box('hall#7d5636', 6, l - 1.8, 0.3, 1.35, deep + 1.5, deep + 2.1, true);
    q.box('#2f2c2a', 5.9, l - 1.7, 1.35, 1.41, deep + 1.4, deep + 2.2, true);
    for (const x of [6.7, l - 2.6]) { q.limb('#b79a5e', [x, 1.41, deep + 1.8], [x, 1.75, deep + 1.8], 0.02, 0.02, 6); q.lathe('glow#f2e2ba', [[0.15, 1.72], [0.09, 1.98]], x, deep + 1.8, 14); }
    for (const x of [l * 0.33, l * 0.67]) q.limb('hall#d8d3c8', [x, 0.3, -4.4], [x, roof, -4.4], 0.16, 0.16, 20);
    for (let i = 0; i < 6; i++) for (const z of [-2, -4.4, -6.8]) q.box('lamp#f4ecd8', ((i + 0.5) * l) / 6 - 0.09, ((i + 0.5) * l) / 6 + 0.09, roof - 0.02, roof, z - 0.09, z + 0.09);
    // trees in tubs behind the glass
    for (const x of [1.7, l - 1.7]) {
      q.lathe('#4a4744', [[0.3, 0.3], [0.38, 0.95], [0.33, 0.95], [0.32, 0.88], [0, 0.88]], x, -1.9, 20);
      q.limb('#77654f', [x, 0.88, -1.9], [x + 0.06, 3.5, -1.86], 0.05, 0.035, 8);
      for (const [u, y, r] of [[0, 3.9, 0.75], [-0.4, 3.6, 0.5], [0.42, 3.7, 0.52], [0.05, 4.4, 0.5]]) shrub(q, '#3f6234', [x + u, y, -1.9 + u * 0.4], [r, r * 0.8, r]);
    }
    // sheets of glass with open joints, held by small round fittings; the leaves of the door in the middle
    const n = 7;
    for (let i = 0; i < n; i++) {
      const [a, b] = [(i * l) / n + 0.008, ((i + 1) * l) / n - 0.008];
      if (i !== 3) q.flat(GREENGLASS, a, b, 0.3, 3.3, 0);
      q.flat(GREENGLASS, a, b, 3.46, hi, 0);
      q.box('#5fae93', a, b, hi, hi + 0.015, -0.015, 0);
      for (const x of [a + 0.12, b - 0.12]) for (const y of [0.6, 3, 3.75, hi - 1.5]) if (i !== 3 || y > 3.3) q.limb('metal#b9bfbd', [x, y, -0.05], [x, y, 0.025], 0.028, 0.028, 10);
    }
    for (let i = 1; i < n; i++) q.box('#4f957c', (i * l) / n - 0.007, (i * l) / n + 0.007, 0.3, hi, -0.012, 0);
    q.box('metal#8d9491', 0, l, 3.31, 3.45, -0.2, 0.05, true);
    const [d0, d1] = [(3 * l) / n, (4 * l) / n];
    q.flat(GREENGLASS, d0 - 0.45, d0 + 0.3, 0.32, 3.2, -0.12);
    q.flat(GREENGLASS, d1 - 0.3, d1 + 0.45, 0.32, 3.2, -0.12);
    for (const x of [d0 + 0.3, d1 - 0.33]) q.box('metal#8d9491', x, x + 0.03, 0.32, 3.2, -0.14, -0.1);
    for (const x of [0, l]) q.quad(GREENGLASS, [x, TERRACE, x ? 0 : -3], [x, TERRACE, x ? -3 : 0], [x, hi, x ? -3 : 0], [x, hi, x ? 0 : -3]);
    // clipped box in tubs of slate
    for (const [x, h] of [[1.5, 1.9], [2.3, 1.2], [l - 3.6, 2.1], [l - 2.8, 1.1]]) {
      q.box('#54524f', x - 0.32, x + 0.32, 0.2, 0.85, 0.4, 1.04, true);
      q.box('#3b3026', x - 0.28, x + 0.28, 0.85, 0.86, 0.44, 1);
      cone(q, BOX, [x, 0.86, 0.72], 0.34, h);
    }
    const c = l + 1.85;
    for (const [z, y0, y1] of [[-0.9, TERRACE, 9.7], [-4.3, TERRACE, 9.7]]) q.flat(LIFTGLASS, c - 1.75, c + 1.75, y0, y1, z);
    for (const x of [c - 1.75, c + 1.75]) q.quad(LIFTGLASS, [x, TERRACE, -0.9], [x, TERRACE, -4.3], [x, 9.7, -4.3], [x, 9.7, -0.9]);
    q.quad(LIFTGLASS, [c - 1.75, 9.7, -0.9], [c + 1.75, 9.7, -0.9], [c + 1.75, 9.7, -4.3], [c - 1.75, 9.7, -4.3]);
    for (const x of [c - 1.75, c, c + 1.75]) for (const z of [-4.3, -0.9]) q.box('metal#8fa3a4', x - 0.035, x + 0.035, TERRACE, 9.75, z - 0.035, z + 0.035, true);
    for (const y of [TERRACE + 1.9, 9.65]) for (const z of [-4.3, -0.9]) q.box('metal#8fa3a4', c - 1.8, c + 1.8, y, y + 0.08, z - 0.05, z + 0.05, true);
    for (const y of [TERRACE + 1.9, 9.65]) for (const x of [c - 1.75, c + 1.75]) q.box('metal#8fa3a4', x - 0.05, x + 0.05, y, y + 0.08, -4.25, -0.95, true);
    // the cabin and its rails
    q.box('metal#a7adac', c - 0.8, c + 0.8, TERRACE, TERRACE + 2.3, -3.5, -1.9, true);
    for (const z of [-3.6, -1.8]) q.box('#5a6263', c + 0.85, c + 0.93, TERRACE, 9.6, z - 0.04, z + 0.04);
  });

  // its trees are in flora/terraces.ts

  // long pool with stone rims
  p.on([494.4, 56.4], [514.4, 39.6], (q, l) => {
    q.box('#d9d2c3', 0, l, TERRACE, TERRACE + 0.28, -2, 0, true);
    q.box('sky#4f9fb3', 0.4, l - 0.4, TERRACE + 0.28, TERRACE + 0.3, -1.55, -0.45);
  });
  // glass roofs in front of the basement, an awning in the middle
  const canopy = (a: Pt2, b: Pt2, m: string, d: number, y = 9.9) =>
    p.on(a, b, (q, l) => {
      const n = Math.round(l / 1.1);
      for (let i = 0; i < n; i++) {
        const [u, v] = [(i * l) / n + 0.04, ((i + 1) * l) / n - 0.04];
        q.quad(m, [u, y - 1.2, d], [v, y - 1.2, d], [v, y, 0.1], [u, y, 0.1]);
        if (i) q.box('#6c7a7c', u - 0.07, u - 0.01, y - 1.3, y - 1.2, 0.2, d);
      }
      q.box('#6c7a7c', 0, l, y - 1.32, y - 1.2, d - 0.06, d + 0.06, true);
      for (let i = 0; i <= n; i += 3) q.limb('#6c7a7c', [(i * l) / n, TERRACE, d], [(i * l) / n, y - 1.2, d], 0.05, 0.05, 5);
    });
  const face = (t: number, off = 0): Pt2 => [490.5 + 0.767 * t + 0.642 * off, 47.6 - 0.642 * t + 0.767 * off];
  canopy(face(1.5), face(10.4), 'clear#6d949c', 2.7);
  canopy(face(10.6), face(18.4), 'cloth#e4e1d8', 3.1);
  canopy(face(18.6), face(26.6), 'clear#6d949c', 2.7);
  canopy([476.4, 48.7], [485, 41.5], 'clear#6d949c', 4.6);
  canopy([508.2, 22], [519.2, 12.8], 'clear#6d949c', 4.6);

  // stairs curving down from the ends of the colonnade
  for (const [path, turn] of [[[[488.9, 45.4], [487.2, 45.9], [486.1, 47.3], [485.5, 49.2], [485.4, 51.2], [485.8, 53.2], [486.6, 54.6]], 1], [[[509.6, 27.9], [510.4, 26.4], [512.3, 25.6], [514.4, 25.5], [516.4, 26.1], [518, 27.2], [518.8, 28.6]], -1]] as Array<[Pt2[], number]>) {
    const at = (t: number): Pt2 => {
      const i = Math.min(path.length - 2, Math.floor(t));
      return [0, 1].map((k) => path[i][k] + (path[i + 1][k] - path[i][k]) * (t - i)) as Pt2;
    };
    const n = 22;
    for (let i = 0; i < n; i++) {
      const [a, b] = [at((i * 6) / n), at(((i + 1) * 6) / n)];
      const y = F1 - ((i + 1) * (F1 - TERRACE)) / (n + 1);
      const [u, v] = turn > 0 ? [a, b] : [b, a];
      p.on(u, v, (q, l) => {
        q.box('#cfc8b8', -0.1, l + 0.1, TERRACE, y, -0.8, 0.8, true);
        for (const z of [-0.85, 0.75]) q.box(WHITE, -0.12, l + 0.12, y, y + 0.55, z, z + 0.12, true);
      });
    }
  }
  // clipped box round the terrace, parasols
  for (const [x, z, r] of [[489.3, 51.6, 1.3], [492.2, 51.7, 1.1], [494.8, 50, 1.1], [496.3, 47.8, 0.9], [499, 46.6, 0.9], [502, 43.2, 0.9], [507.6, 38.6, 0.9], [510.1, 36.4, 0.8], [512.7, 33.4, 1.2], [515.1, 32.7, 1.1], [512.6, 35.2, 0.9], [514.2, 28.8, 1.4], [516.6, 28.9, 1.1], [488.2, 49, 1.2]])
    shrub(p, BOX, [x, TERRACE + r * 0.8, z], [r, r * 0.9, r]);
  for (let t = 5; t < 16; t += 1.15) shrub(p, '#466b38', [494.6 + 0.767 * t, TERRACE + 0.4, 49.9 - 0.642 * t - 1.6], 0.55);
  for (const [x, z, w] of [[518.9, 29.2, 2.6], [519.8, 32.2, 2.3], [519.9, 37.8, 3.1]]) p.parasol(x, z, TERRACE, w, w, 0.7, '#ece7db');
}

/** glass lantern and balustraded platform on top of the roof */
function belvedere(p: Part) {
  const o: Pt2[] = [[488.36, 32.82], [497.14, 25.49], [490.38, 17.35], [481.61, 24.69]];
  p.volume(o, 28, 32.73, '#d4cfc2', WHITE);
  p.run(o, [[0, 31.9], [0.12, 32], [0.18, 32.6], [0, 32.75]], WHITE, true);
  o.forEach((a, i) => p.on(a, o[(i + 1) % 4], (q, l) => {
    q.box(WHITE, 0.02, 1.5, 32.73, 34.1, -1.5, -0.05, true);
    q.box(WHITE, -0.06, 1.6, 34.1, 34.28, -1.6, 0.05, true);
    q.balustrade(WHITE, 1.5, l - 1.5, 32.73, 1.05, -0.35, 0.36, 0.3);
  }));
  const g: Pt2[] = [[488.73, 30.3], [494.7, 25.26], [490.1, 19.8], [484.14, 24.84]];
  g.forEach((a, i) => {
    const b = g[(i + 1) % 4];
    p.on(a, b, (q, l) => {
      const n = 5;
      for (let k = 0; k < n; k++) q.flat('sky#5f8f88', (k * l) / n + 0.05, ((k + 1) * l) / n - 0.05, 32.73, 34.65, 0);
      for (let k = 0; k <= n; k++) q.box('#4d6e68', (k * l) / n - 0.05, (k * l) / n + 0.05, 32.73, 34.65, -0.1, 0.05);
      q.box('#4d6e68', -0.35, l + 0.35, 34.6, 34.78, -0.4, 0.4, true);
    });
    const c: V3 = [489.4, 36.4, 25.05];
    for (let k = 0; k < 5; k++) {
      const at = (t: number): V3 => [a[0] + (b[0] - a[0]) * t, 34.75, a[1] + (b[1] - a[1]) * t];
      p.up(k % 2 ? 'sky#7fa39b' : 'sky#729990', at(k / 5), at((k + 1) / 5), c);
      p.limb('#b9c6c0', at(k / 5), c, 0.05, 0.03, 4);
    }
  });
}

/** front of Seilerstätte 1: grooved arches, round-headed windows, three plain storeys and a low one over the cornice */
function house(p: Part, len: number, n = 8) {
  const m = '#cdc4b4';
  const t = '#c1b7a5';
  const frame = '#eceae4';
  const xs = bays(0.3, len - (n > 3 ? 1.6 : 0.3), n);
  const row = (w: number, lo: number, hi: number, arch = false) => xs.map((x): Win => ({ x, w, lo, hi, arch }));
  const low = row(1.7, 0.2, 4, true);
  p.wall(m, 0, len, 0.2, 5.6, low, 0, 0.45);
  p.courses(m, 0, len, 0.9, 5.1, 0, 0.1, 0.6, low.map((o) => ({ ...o, w: 2.6, hi: 4.55 })), 1.6, 0.05);
  for (const o of low) {
    p.pane(o, -0.4, '#4a4d4a', 2, 3, 0.09, GLASS);
    for (let k = 0; k < 7; k++) {
      const at = (a: number, r: number): Pt2 => [o.x + Math.cos(a) * r, 3.15 + Math.sin(a) * r];
      const [a, b] = [((k + 0.05) * Math.PI) / 7, ((k + 0.95) * Math.PI) / 7];
      p.prism(m, [at(a, 0.86), at(a, k === 3 ? 1.75 : 1.4), at(b, k === 3 ? 1.75 : 1.4), at(b, 0.86)], 0, 0.13);
    }
  }
  p.run([[0, 0], [len, 0]], [[0, 5.2], [0.14, 5.25], [0.2, 5.5], [0.34, 5.56], [0.34, 5.68], [0, 5.74]], t);
  const arched = row(1.25, 6.5, 9.5, true);
  p.wall(m, 0, len, 5.6, 10.4, arched, 0, 0.25);
  for (const o of arched) {
    p.pane(o, -0.2, frame, 2, 3, 0.09, GLASS);
    p.surround(t, o, 0, 0.12, 0.06, 0.12);
    // relief in the spandrels
    for (const s of [-1, 1] as const) for (const [a, b, r] of [[0.62, 9.72, 0.17], [0.7, 9.38, 0.11], [0.3, 9.84, 0.1]]) volute(p, t, o.x + s * a, b, 0, r, s, 0.07, 1.4);
  }
  p.run([[0, 0], [len, 0]], [[0, 9.95], [0.08, 10], [0.1, 10.2], [0.3, 10.3], [0.34, 10.46], [0, 10.52]], t);
  p.dentils(t, 0, len, 10.05, 10.2, 0.05, 0.2, 0.26, 0.14);
  for (const [y0, lo, hi, top, hood] of [[10.4, 11.4, 13.4, 14.6, 1], [14.6, 15.3, 17.2, 18.4, 1], [18.4, 19, 20.7, 22, 0]]) {
    const o = row(1.2, lo, hi);
    p.wall(m, 0, len, y0, top, o, 0, 0.22);
    for (const w of o) {
      p.pane(w, -0.18, frame, 2, 3, 0.08, GLASS);
      p.surround(t, w, 0, 0.12, 0.05, 0.12);
      if (hood) {
        p.hood(t, w.x, 0.92, hi + 0.32, 0, 0, 0.3, 0.3);
        for (const s of [-1, 1]) p.box(t, w.x + s * 0.76 - 0.08, w.x + s * 0.76 + 0.08, hi + 0.04, hi + 0.32, 0, 0.2);
      }
    }
    if (hood) p.box(t, 0, len, lo - 0.42, lo - 0.28, 0, 0.12);
  }
  p.run([[0, 0], [len, 0]], [[0, 21.85], [0.08, 21.9], [0.1, 22.1], [0.42, 22.25], [0.46, 22.42], [0, 22.5]], t);
  p.dentils(t, 0, len, 21.94, 22.12, 0.05, 0.28, 0.3, 0.16);
  const top = row(1.15, 23.2, 24.6);
  p.wall(m, 0, len, 22, 25.9, top, 0, 0.22);
  for (const w of top) {
    p.pane(w, -0.18, frame, 2, 2, 0.08, GLASS);
    p.surround(t, w, 0, 0.1, 0.04, 0.08);
  }
  p.run([[0, 0], [len, 0]], [[0, 25.1], [0.1, 25.15], [0.14, 25.4], [0.5, 25.6], [0.55, 25.86], [-0.1, 25.95]], t);
}

export function buildPalaisCoburg(): Part {
  const p = new Part();
  // garden side, west to east
  p.on([457.4, 58.2], [468.53, 48.89], (q, l) => wing(q, l, 4, -1));
  p.on([468.53, 48.89], [471.55, 52.52], (q, l) => flank(q, l));
  p.on([471.55, 52.52], [485.17, 41.14], (q, l) => wing(q, l, 5, -1));
  p.on([485.17, 41.14], [487.92, 44.45], (q, l) => flank(q, l, false));
  p.on([490.51, 47.57], [511.29, 30.21], portico);
  p.on([508.7, 27.08], [505.95, 23.77], (q, l) => flank(q, l, false));
  p.on([505.95, 23.77], [519.63, 12.35], (q, l) => wing(q, l, 5, 1));
  p.on([519.63, 12.35], [516.6, 8.75], (q, l) => flank(q, l));
  p.on([516.6, 8.75], [527.8, -0.4], (q, l) => wing(q, l, 4, 0));
  p.on([527.8, -0.4], [526.2, -2.3], (q, l) => q.flat(WHITE, 0, l, 0.2, TOP, 0));
  p.on([526.2, -2.3], [534.2, -12.5], (q, l) => q.flat(WHITE, 0, l, 0.2, 25.9, 0));
  p.on([534.2, -12.5], [528.1, -17.6], (q, l) => house(q, l, 3));

  // Seilerstätte, east to west
  p.on([528, -17.65], [505.6, -2.4], (q, l) => house(q, l));
  p.on([505.35, -2.35], [483.01, 12.81], (q, l) => streetWing(q, l, true));
  p.on([482.8, 12.4], [466.1, 23.8], loggia);
  p.on([466.4, 24.1], [442.32, 39.6], (q, l) => streetWing(q, l, false));
  p.on([442.32, 39.6], [457.4, 58.2], (q, l) => q.flat(WHITE, 0, l, 0.2, 26.5, 0));

  // the roof over the street front starts behind its top storey
  const street = (f: V3[]) => f.some(([x, z]) => (505.35 - x) * 0.554 - (z + 2.35) * 0.832 > -1.2);
  for (const front of [true, false]) p.faces(ROOF.filter((f) => street(f) === front), (_, slope) => (slope < 0.06 ? '#cfc4b0' : SLATE), front ? 27.6 : 24, WHITE);
  // doors of the set-back storey to the roof terraces
  p.on([487.92, 44.45], [508.7, 27.08], (q, l) => {
    for (const x of bays(1, l - 1, 7)) q.pane({ x, w: 2, lo: 24.4, hi: 26.7 }, 0.03, FRAME, 2, 1, 0.1, GLASS);
    q.run([[0, 0], [l, 0]], [[0, 27.6], [0.1, 27.7], [0.3, 28], [0.34, 28.3], [-0.2, 28.4]], WHITE);
  });
  p.on([469.99, 43.42], [480.17, 35.13], (q, l) => {
    for (const x of bays(0.3, l - 0.3, 5)) q.quad('sky#4f6f86', [x - 1.1, 26.5, 1.9], [x + 1.1, 26.5, 1.9], [x + 1.1, 27, 0.05], [x - 1.1, 27, 0.05]);
  });
  p.on([500.4, 17.5], [511.16, 8.64], (q, l) => {
    for (const x of bays(0.3, l - 0.3, 5)) q.quad('sky#4f6f86', [x - 1.2, 26.5, 1.9], [x + 1.2, 26.5, 1.9], [x + 1.2, 27.5, 0.05], [x - 1.2, 27.5, 0.05]);
  });
  for (const [x, z] of [[447.5, 41.1], [450.5, 39.1], [453.6, 36.8], [456.4, 35], [459.3, 33], [462.1, 31.4], [464.8, 29.7], [467.5, 28], [470.2, 26.4], [473.2, 24.5], [479.1, 21.8], [489.4, 14.1], [494.5, 7.5], [498, 6.1], [500.7, 4.1]])
    p.on([505.35, -2.35], [442.32, 39.6], (q) => dormer(q, (505.35 - x) * 0.832 + (z + 2.35) * 0.554));
  belvedere(p);
  garden(p);
  // planting on the roof terraces
  for (const [a, b] of [[[471.9, 51.2], [484, 41.1]], [[507.2, 22.6], [518.6, 13.1]]] as Array<[Pt2, Pt2]>)
    p.on(a, b, (q, l) => {
      for (let x = 0.8; x < l; x += 1.3) if (Math.sin(x * 2.3) > -0.4) shrub(q, '#5d7f43', [x, TOP + 0.45, -0.7], [0.6, 0.55, 0.45]);
    });
  return p;
}
