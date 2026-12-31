import interiors from '../interiors.json';
import type { BuildingRecord, Pt2 } from '../../types';
import { area, Part, type V3, type Win } from './iconicKit';
import { bands, plainRows, roof, roofAt, scroll, swag } from './palaceKit';
import { ANKER } from './palaceRoofs';
import { hang } from '../fronts/signs';
import type { DisplayTile } from '../shopRooms';

/**
 * Anker-Haus, Graben 10 (Otto Wagner, 1895), with the photographer's glass studio on the roof.
 * Graben front from reference/streets/graben/furn-3, furn-13, 11 and shop-1, Spiegelgasse front from Commons "Graben 10-Anker-Haus-IMG 9220a";
 * roof from the city's LOD2.1 model and the 2025 orthophoto.
 */
// wall, roof and sashes: medians of five photographs by day, a third of their colour taken away as for all painted walls
const WALL = '#dacfb5';
const BLOCK = '#e3d8bf';
const TRIM = '#e7dec8';
const IRON = '#6b6d6c';
const IRON_DARK = '#404243';
const RAIL = '#23272b';
const COPPER = 'seam#47796c';
const GREEN = '#4b7d6e';
const SASH = '#5f3d32';
const DECK = '#8f8a80';

const BALCONY = 8.75;
const TOP = 25;
const FLOORS: Pt2[] = [[9.75, 12.45], [13.9, 16.4], [17.75, 20.2], [21.4, 24]];

type Shop = [at: number, name: string, wares: Exclude<DisplayTile, 'vacant'>];

/** panes between iron bars, with the shop behind them */
function sheets(p: Part, a: number, b: number, lo: number, hi: number, z: number, cols: number, rows: number, kind: Shop[2], unit: Pt2, floor = 0, model = 0) {
  p.shop(kind, a, b, lo, hi, z, { frame: IRON_DARK, unit, floor, model, seed: ((unit[0] * 7.3 + floor) % 1 + 1) % 1 });
  p.detail(0.06, () => {
    for (let i = 0; i <= cols; i++) { const x = a + ((b - a) * i) / cols; p.box(IRON, Math.max(a, x - 0.035), Math.min(b, x + 0.035), lo, hi, z, z + 0.05); }
    for (let i = 0; i <= rows; i++) { const y = lo + ((hi - lo) * i) / rows; p.box(IRON, a, b, Math.max(lo, y - 0.035), Math.min(hi, y + 0.035), z, z + 0.05); }
  });
}

/** two glazed storeys in iron: every bay belongs to the shop whose name is nearest */
function ironFront(p: Part, len: number, bays: number, names: Shop[]) {
  p.flat('#24282c', 0, len, 0.2, BALCONY, -0.55);
  const w = len / bays;
  const owner = Array.from({ length: bays }, (_, i) => names.reduce((m, n) => (Math.abs(n[0] * bays - i - 0.5) < Math.abs(m[0] * bays - i - 0.5) ? n : m)));
  for (let i = 0; i < bays; i++) {
    const [a, b] = [i * w + 0.2, (i + 1) * w - 0.2], unit: Pt2 = [owner.indexOf(owner[i]) * w + 0.2, (owner.lastIndexOf(owner[i]) + 1) * w - 0.2];
    // upstairs up to three bays are one room
    const from = i - (i % 3), above: Pt2 = [from * w + 0.2, Math.min(bays, from + 3) * w - 0.2];
    // The buffet sign at 72% of the frontage is over the fifth bay.
    const model = owner[i][1] === 'TRZESNIEWSKI' && i === 4 ? 1 + interiors.findIndex((r) => r.slug === 'trzesniewski') : 0;
    sheets(p, a, b, 0.75, 4.15, -0.3, Math.max(2, Math.round((b - a) / 1.4)), 1, owner[i][2], model ? [a, b] : unit, 0, model);
    sheets(p, a, b, 5.05, 8.05, -0.2, Math.max(2, Math.round((b - a) / 0.95)), 3, 'loft', above, 4.75);
    p.box(IRON_DARK, a, b, 0.2, 0.75, -0.35, -0.22);
  }
  for (let i = 0; i <= bays; i++) {
    const x = Math.min(len - 0.2, Math.max(0.2, i * w));
    p.box(IRON, x - 0.2, x + 0.2, 0.2, 4.4, -0.35, 0.02);
    p.box(IRON, x - 0.16, x + 0.16, 4.8, 8.2, -0.3, 0);
    p.box(IRON_DARK, x - 0.24, x + 0.24, 0.2, 0.9, -0.3, 0.07);
    p.box(IRON, x - 0.22, x + 0.22, 4.1, 4.4, -0.3, 0.1);
  }
  p.box(IRON_DARK, 0, len, 4.2, 4.72, -0.3, 0.06);
  p.box(IRON, 0, len, 4.72, 4.92, -0.3, 0.28);
  p.box(IRON_DARK, 0, len, 8.05, 8.45, -0.3, 0.05);
  p.box(IRON, 0, len, 8.45, 8.62, -0.3, 0.75);
  p.box(IRON, 0, len, 8.62, BALCONY, -0.3, 0.95);
  for (const [t, s] of names) p.text('glow#f1eee6', s, t * len, 4.32, 0.28, 0.07, 0.02);
}

/** wrought balcony between posts */
function balcony(p: Part, len: number, posts: number[]) {
  p.railing(RAIL, 0, len, BALCONY, 1.05, 0.85, 0.32, 0.06);
  for (const x of posts) {
    p.box(RAIL, x - 0.07, x + 0.07, BALCONY, BALCONY + 1.7, 0.78, 0.92, true);
    p.lathe(RAIL, [[0.09, BALCONY + 1.7], [0.05, BALCONY + 1.78], [0.12, BALCONY + 1.9], [0.07, BALCONY + 2.06], [0, BALCONY + 2.12]], x, 0.85, 8);
  }
  for (let x = 0.8; x < len - 0.6; x += 2.4) {
    p.arc(RAIL, x, BALCONY + 0.5, 0.2, 0.27, 0.86, 0.88, 0, Math.PI * 2, 6);
  }
}

/** ring round a rosette of leaves */
function medallion(p: Part, x: number, y: number, z: number, r: number) {
  p.arc(TRIM, x, y, r * 0.8, r, z, z + 0.06, 0, Math.PI * 2);
  p.detail(r * 0.2, () => {
    for (let i = 0; i < 8; i++) {
      const [c, s, d] = [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4), r * 0.2];
      const at = (a: number, b: number, h: number): V3 => [x + c * a - s * b, y + s * a + c * b, z + h];
      p.quad(TRIM, at(r * 0.1, 0, 0.05), at(r * 0.45, -d, 0.02), at(r * 0.74, 0, 0.04), at(r * 0.45, d, 0.02), i % 2 ? 0.93 : 1);
    }
  });
  p.ball(TRIM, [x, y, z + 0.03], [r * 0.16, r * 0.16, 0.05], 6);
}

/** column of windows: middle, width; 1 pediment and hood, 2 relief panels, 3 middle of a triple window */
type Column = [number, number, (0 | 1 | 2 | 3)?];

function upper(p: Part, len: number, columns: Column[]) {
  FLOORS.forEach(([lo, hi], r) => {
    const wins = columns.map(([x, w]): Win => ({ x, w, lo, hi }));
    const y0 = r ? (FLOORS[r - 1][1] + lo) / 2 : BALCONY;
    const y1 = r < 3 ? (hi + FLOORS[r + 1][0]) / 2 : TOP;
    p.wall(WALL, 0, len, y0, y1, wins, 0, 0.26);
    bands(p, BLOCK, 0, len, y0 + 0.02, y1, 0, 0.07, 0.5, wins.map((v) => ({ ...v, w: v.w + 0.34, lo: v.lo - 0.2, hi: v.hi + 0.3 })), 0.09);
    wins.forEach((v, i) => {
      const [w, kind = 0] = [v.w, columns[i][2]];
      p.pane(v, -0.22, SASH, 2, 0, 0.08, '#48545a');
      p.box(TRIM, v.x - w / 2 - 0.15, v.x + w / 2 + 0.15, lo - 0.2, lo, 0, 0.18);
      p.box(TRIM, v.x - w / 2 - 0.12, v.x + w / 2 + 0.12, hi, hi + 0.3, 0, 0.1);
      if (!kind && w > 1 && r < 3) {
        // relief panel: rosette between garlands
        const y = (hi + 0.1 + FLOORS[r + 1][0]) / 2;
        p.box(BLOCK, v.x - 0.72, v.x + 0.72, y - 0.36, y + 0.36, 0, 0.1);
        medallion(p, v.x, y, 0.1, 0.27);
        for (const s of [-1, 1]) swag(p, TRIM, v.x + s * 0.48 - 0.2, v.x + s * 0.48 + 0.2, y + 0.16, 0.08, 0.2, 0.1);
      }
      if (kind === 2 && r && r < 3) {
        p.box(TRIM, v.x - 0.6, v.x + 0.6, hi + 0.4, hi + 1.05, 0, 0.09);
        medallion(p, v.x, hi + 0.72, 0.09, 0.25);
      }
      if (kind === 1 && r === 1) p.hood(TRIM, v.x, 0.9, hi + 0.3, 0, 1, 0.34, 0.42);
      if ((kind === 1 && r === 2) || (kind === 3 && (r === 1 || r === 2))) p.hood(TRIM, v.x, kind === 3 ? 1.75 : 0.9, hi + 0.42, 0, 0, 0.42);
    });
  });
  const n = Math.round(len / 1.5);
  for (let i = 0; i < n; i++) scroll(p, TRIM, ((i + 0.5) * len) / n, 24.45, 25.15, 0, 0.75, 0.24);
}

/** glazed wall in green iron */
function glazing(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, cols: number, rows: number) {
  p.flat('sky#a9c8d6', x0, x1, y0, y1, z);
  for (let i = 0; i <= cols; i++) {
    const x = x0 + ((x1 - x0) * i) / cols;
    p.box(GREEN, x - 0.05, x + 0.05, y0, y1, z, z + 0.07);
  }
  for (let i = 0; i <= rows; i++) p.box(GREEN, x0, x1, y0 + ((y1 - y0) * i) / rows - 0.05, y0 + ((y1 - y0) * i) / rows + 0.05, z, z + 0.08);
}

/** barrel of glass, rounding off at the top */
function rotunda(p: Part, x: number, z: number, y: number, r: number) {
  const prof: Pt2[] = [[r, y], [r, y + 1.4], [r * 0.95, y + 2.3], [r * 0.8, y + 3.1], [r * 0.58, y + 3.6]];
  p.lathe('sky#a3c3d2', prof, x, z, 16);
  p.lathe(GREEN, [[r * 1.05, y - 0.1], [r * 1.05, y + 0.18], [r, y + 0.2]], x, z, 16);
  p.lathe(GREEN, [[r * 0.62, y + 3.5], [r * 0.62, y + 3.75], [r * 0.5, y + 3.9], [0, y + 3.95]], x, z, 16);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    for (let j = 0; j + 1 < prof.length; j++)
      p.limb(GREEN, [x + Math.sin(a) * (prof[j][0] + 0.02), prof[j][1], z + Math.cos(a) * (prof[j][0] + 0.02)], [x + Math.sin(a) * (prof[j + 1][0] + 0.02), prof[j + 1][1], z + Math.cos(a) * (prof[j + 1][0] + 0.02)], 0.04, 0.04, 3);
  }
  for (const h of [1.4, 2.3]) p.lathe(GREEN, [[r * (h > 2 ? 0.97 : 1.02), y + h - 0.04], [r * (h > 2 ? 0.97 : 1.02), y + h + 0.05]], x, z, 16);
}

/** the studio over the Graben front: great window between piers, a rotunda on either side, a glass house on top */
function studio(p: Part, len: number) {
  const c = len / 2;
  const y = 26.5;
  const f = -1.1;
  p.box(WALL, c - 3.1, c + 3.1, y, y + 0.7, f - 5.5, f, true);
  glazing(p, c - 2.2, c + 2.2, y + 0.7, y + 4.3, f, 6, 3);
  for (const s of [-1, 1]) {
    const x = c + s * 2.7;
    p.box(WALL, x - 0.48, x + 0.48, y - 0.2, y + 4.9, f - 0.9, f + 0.14, true);
    p.box(TRIM, x - 0.62, x + 0.62, y + 4.9, y + 5.25, f - 1.04, f + 0.28, true);
    p.box(TRIM, x - 0.4, x + 0.4, y + 5.25, y + 5.6, f - 0.8, f + 0.05, true);
    p.on([c + s * (s > 0 ? 3.1 : 3.1), s > 0 ? f : f - 5.5], [c + s * 3.1, s > 0 ? f - 5.5 : f], (q, l) => glazing(q, 0, l, y + 0.7, y + 4.3, 0, 6, 3));
    rotunda(p, c + s * 4.2, f - 2.6, y, 2.25);
  }
  p.box(GREEN, c - 3.2, c + 3.2, y + 4.3, y + 4.6, f - 5.6, f + 0.1, true);
  p.railing(GREEN, c - 2.2, c + 2.2, y + 4.6, 0.7, f, 0.2, 0.05);
  // upper glass house with hipped glass roof
  const [h0, h1, b0, b1] = [y + 4.6, y + 6.1, f - 5.2, f - 1.2];
  for (const [a, b] of [[[c - 2.5, b1], [c + 2.5, b1]], [[c + 2.5, b1], [c + 2.5, b0]], [[c + 2.5, b0], [c - 2.5, b0]], [[c - 2.5, b0], [c - 2.5, b1]]] as Array<[Pt2, Pt2]>)
    p.on(a, b, (q, l) => {
      glazing(q, 0, l, h0, h1, 0, Math.round(l / 0.6), 1);
      q.box(GREEN, -0.2, l + 0.2, h1, h1 + 0.18, -0.1, 0.35);
      const g = l / 2;
      const top: V3 = [g, h1 + 1.6, l > 4.5 ? -2 : -2.5];
      q.tri('sky#b7d0d8', [-0.2, h1 + 0.18, 0.3], [l + 0.2, h1 + 0.18, 0.3], top);
      const n = 6;
      for (let i = 0; i <= n; i++) q.limb(GREEN, [-0.2 + ((l + 0.4) * i) / n, h1 + 0.2, 0.3], top, 0.05, 0.035, 3);
    });
  p.ball(GREEN, [c, h1 + 1.7, (b0 + b1) / 2], 0.16, 5);
}

export function buildAnkerHaus(b: BuildingRecord): Part {
  const p = new Part();
  const o = b.outer;
  // left to right seen from the street: Spiegelgasse, Graben, Dorotheergasse
  const [far, east, west, end] = [o[3], o[2], o[1], o[0]];

  const side = (q: Part, len: number, bays: number, names: Shop[]) => {
    ironFront(q, len, bays, names);
    const bay = len / bays;
    const columns = Array.from({ length: bays }, (_, i): Column[] => {
      const x = (i + 0.5) * bay;
      if (i === 0 || i === bays - 1) return [[x - 1.3, 0.6, 0], [x, 1.2, 3], [x + 1.3, 0.6, 0]];
      return [[x - 0.25 * bay, 1.15, 1], [x + 0.25 * bay, 1.15, 2]];
    }).flat();
    upper(q, len, columns);
    balcony(q, len, Array.from({ length: bays + 1 }, (_, i) => Math.min(len - 0.1, Math.max(0.1, (i * len) / bays))));
  };
  p.on(far, east, (q, len) => side(q, len, 11, [[0.95, 'NESPRESSO', 'tins'], [0.62, 'BELL ROSS', 'watches'], [0.27, 'ARSI', 'bags']]));
  p.on(west, end, (q, len) => side(q, len, 6, [[0.72, 'TRZESNIEWSKI', 'cafe']]));
  p.on(east, west, (q, len) => {
    const c = len / 2;
    ironFront(q, len, 3, [[0.5, 'NESPRESSO', 'tins']]);
    upper(q, len, [-4.55, -1.85, 0, 1.85, 4.55].map((d): Column => [c + d, 1.15]));
    balcony(q, len, [0.15, 2.4, len - 2.4, len - 0.15]);
    studio(q, len);
    // what one finds round the corner, read off a photograph of 2024
    hang(q, { w: 2.5, h: 3.1, s: ['DISCOTHEQUE', 'FLEDERMAUS', 'BAR'], m: '#2b1f22', ink: 'glow#e0525c', shape: 'bolt', gap: 0.2 }, 2.4, 12.2, 0.85);
    hang(q, { w: 2.7, h: 1.9, s: ['TRZEŚNIEWSKI', 'BUFFET'], m: '#2c3336', ink: '#e9e8e2', shape: 'arch', arrow: -1, gap: 0.15 }, len - 0.4, 12.75, 0.85);
    hang(q, { w: 2.1, h: 1.35, s: ['KÖÖ'], m: '#1c2742', ink: 'glow#e8606c', shape: 'neon', gap: 0.15 }, len - 0.4, 11.0, 0.85);
    hang(q, { w: 1.5, h: 1.0, s: ['HANNELORE', 'BAR & LIVING ROOM'], m: '#2b2d2c', ink: '#dedcd4', fill: 0.4, gap: 0.3 }, len - 0.4, 9.75, 0.85);
  });

  p.run([far, east, west, end], [[0, 25], [0.75, 25.12], [0.8, 25.4], [1.15, 25.55], [1.25, 25.95], [1.3, 26], [1.3, 26.12], [-0.4, 26.55]],
    [...Array(5).fill(TRIM), GREEN, COPPER]);

  roof(p, ANKER.filter((f) => f.length < 60), 25.5, (f, s) => {
    const x = f.reduce((a, v) => a + v[0], 0) / f.length;
    const z = f.reduce((a, v) => a + v[1], 0) / f.length;
    if (z < -218 && x > 20) return undefined;
    return s > 0.25 && z < -204 ? COPPER : s > 0.05 && z > -190 ? 'sky#9fb7ba' : DECK;
  }, DECK, '#ddd5bd');

  // five roof lights towards Dorotheergasse
  const [ex, ez] = [(end[0] - west[0]) / Math.hypot(end[0] - west[0], end[1] - west[1]), (end[1] - west[1]) / Math.hypot(end[0] - west[0], end[1] - west[1])];
  for (const s of [9, 12.8, 16.2, 19.8, 25]) {
    const at = (a: number, d: number): V3 => {
      const [x, z] = [west[0] + ex * a + ez * d, west[1] + ez * a - ex * d];
      return [x, roofAt(ANKER, x, z) + 0.12, z];
    };
    p.quad('glass#48565c', at(s - 0.85, 2.2), at(s + 0.85, 2.2), at(s + 0.85, 4.4), at(s - 0.85, 4.4));
  }

  // courtyard side
  const back = area(o) < 0 ? o : [...o].reverse();
  const plan = { wall: '#d8d1be', sash: '#ece8dc', rows: [[1.2, 3.4, 1.3], [5.2, 7.4, 1.3], [9.75, 12.2, 1.15], [13.9, 16.2, 1.15], [17.75, 20, 1.15], [21.4, 23.6, 1.15]] as Array<[number, number, number]>, top: 26.4, bay: 3.4 };
  back.forEach((u, i) => {
    const v = back[(i + 1) % back.length];
    if ([far, east, west, end].includes(u) && [far, east, west, end].includes(v) && !(u === end && v === far) && !(u === far && v === end)) return;
    p.on(v, u, (q, len) => plainRows(q, len, plan));
  });
  return p;
}
