import { corinthian } from '../../heroes/eastKit';
import { festoon, visage } from '../../heroes/hofburgOrnament';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { carve } from './chisel';
import { EAST, FOOT, LIP, OVER, WEST, arc, round, type End } from './plan';
import { ATTIC, BELT, BELTED, CAP, CROWN, EAVE, FIRST, FRIEZE, LOW, RAIL, SECOND, SHEET, STONE, banded, framed, parapet, pierced, sash, window } from './walls';

/** The round ends of the Urania: six Corinthian columns before a stone wall, over a banded foot; an attic with the founder's inscription in the west, with windows in the east. */

const JOINT: Mat = '#cdc6b7';
const RED: Mat = '#7d2f2a';
/** top of the closed parapet over the inscription */
export const CREST = 22.1;

/** smooth stone wall between the columns with drawn joints */
function drawn(f: Part, x0: number, x1: number, y0: number, y1: number, wins: Win[], z = 0) {
  pierced(f, STONE, x0, x1, y0, y1, wins, z, 0.26);
  f.detail(0.05, () => {
    for (let y = y0 + 0.62; y < y1 - 0.2; y += 0.62) {
      let x = x0;
      for (const o of [...wins.filter((o) => y > o.lo - 0.05 && y < o.hi + 0.05).sort((a, b) => a.x - b.x), null]) {
        const e = o ? o.x - o.w / 2 : x1;
        if (e - x > 0.05) f.flat(JOINT, x, e, y - 0.012, y + 0.012, z + 0.005);
        if (o) x = o.x + o.w / 2;
      }
    }
  });
}

/** festoon with ribbons in a sunk panel under an upper window */
function garland(f: Part, x: number, w: number) {
  f.box('#e4dece', x - w / 2, x + w / 2, 11.5, 12.38, 0, 0.03);
  f.surround(STONE, { x, w: w - 0.12, lo: 11.56, hi: 12.32 }, 0.03, 0.06, 0.03, 0);
  f.detail(0.14, () => carve(f, STONE, festoon(x - w * 0.36, x + w * 0.36, 12.14, 0.09, 0.36, 0.11, 0.34)));
}

function columns(f: Part, h: number, pitch: number) {
  const z = 0.3;
  const r = 0.36;
  const mid = BELT + 0.56;
  for (let i = 0; i < 6; i++) corinthian(f, STONE, (i - 2.5) * pitch, z, mid, FRIEZE, r, false, 16);
  const bays = [-2, -1, 0, 1, 2].map((k) => k * pitch);
  const w = Math.min(1.35, pitch - 1.45);
  const wins = bays.flatMap((x) => [window(x, w, FIRST), window(x, w, SECOND)]);
  drawn(f, -h, h, mid - 0.1, FRIEZE + 0.1, wins);
  // the wall ends in the thickness of the fronts beside it
  f.quad(STONE, [-h, mid - 0.1, LIP], [-h, mid - 0.1, 0], [-h, FRIEZE, 0], [-h, FRIEZE, LIP], 0.9);
  f.quad(STONE, [h, mid - 0.1, 0], [h, mid - 0.1, LIP], [h, FRIEZE, LIP], [h, FRIEZE, 0], 0.9);
  for (const o of wins) {
    f.surround(STONE, o, 0, 0.13, 0.05, 0.12);
    sash(f, o, -0.24);
    f.box(SHEET, o.x - o.w / 2 - 0.1, o.x + o.w / 2 + 0.1, o.lo - 0.02, o.lo + 0.004, -0.2, 0.18);
  }
  for (const x of bays) {
    garland(f, x, w + 0.3);
    // low parapet between the columns
    const a = pitch / 2 - r * 1.36;
    f.box(STONE, x - a, x + a, mid - 0.05, mid + 0.13, 0, 0.5);
    f.box(STONE, x - a, x + a, mid + 0.13, mid + 0.78, 0, 0.42);
    f.box(STONE, x - a, x + a, mid + 0.78, mid + 0.92, 0, 0.52);
    f.surround(STONE, { x, w: a * 2 - 0.5, lo: mid + 0.27, hi: mid + 0.64 }, 0.42, 0.05, 0.025, 0);
  }
}

/** foot of the round end: bands of stone, openings `wins` */
function foot(f: Part, h: number, wins: Win[]) {
  pierced(f, '#d9d3c6', -h, h, 0.2, BELT, wins, FOOT, 0.32);
  banded(f, -h, h, 0.2, BELT, wins, FOOT);
  f.quad(STONE, [-h, 0.2, -0.1], [-h, 0.2, FOOT], [-h, BELT, FOOT], [-h, BELT, -0.1]);
  f.quad(STONE, [h, 0.2, FOOT], [h, 0.2, -0.1], [h, BELT, -0.1], [h, BELT, FOOT]);
  for (const o of wins) {
    if (o.lo < 0.5) continue;
    sash(f, o, FOOT - 0.3, o.hi - o.lo < 1.2 ? 0.98 : 0.7);
    f.box(STONE, o.x - o.w / 2 - 0.12, o.x + o.w / 2 + 0.12, o.lo - 0.14, o.lo, FOOT, FOOT + 0.2);
  }
}

/** letters of the inscription; the 9 is not among the kit's figures */
function nine(f: Part, m: Mat, x: number, y: number, h: number, z: number, d: number) {
  const c = h / 7;
  f.detail(c, () => {
    f.arc(m, x, y + 5 * c, 1.15 * c, 2 * c, z, z + d, 0, 2 * Math.PI, 16);
    f.arc(m, x - 1.2 * c, y + 4.6 * c, 2.35 * c, 3.2 * c, z, z + d, -1.35, 0.1, 8);
  });
}

function inscription(f: Part, half: number) {
  const z = OVER;
  const [lo, hi] = [17.5, 21.2];
  const [w, k] = [half - 1.45, 0.55];
  // sunk field, framed by a flat border
  f.box(STONE, -half, half, EAVE, lo - 0.12, z, z + 0.12);
  f.box(STONE, -half, half, 21.36, 21.5, z, z + 0.14);
  for (const s of [-1, 1]) f.box(STONE, Math.min(s * half, s * (half - 0.14)), Math.max(s * half, s * (half - 0.14)), lo - 0.12, 21.36, z, z + 0.12);
  // tablet with hollowed corners and a raised middle
  const quarter = (cx: number, cy: number, a0: number): Pt2[] => Array.from({ length: 6 }, (_, i): Pt2 => { const a = ((a0 - 18 * i) * Math.PI) / 180; return [cx + Math.cos(a) * k, cy + Math.sin(a) * k]; });
  const shape = (o: number): Pt2[] => {
    const [a, b, c] = [w + o, lo + 0.02 - o, hi - 0.35 + o];
    return [...quarter(a, b, 180), ...quarter(a, c, 270), [1.3 + o, c], [1.05 + o, c + 0.12], [0.85 + o, c + 0.32], [-0.85 - o, c + 0.32], [-1.05 - o, c + 0.12], [-1.3 - o, c], ...quarter(-a, c, 360), ...quarter(-a, b, 90)];
  };
  const ring = (o: number) => {
    const s = shape(o);
    let sum = 0;
    s.forEach(([x, y], i) => { const [u, v] = s[(i + 1) % s.length]; sum += x * v - u * y; });
    return sum > 0 ? s : s.reverse();
  };
  const [outer, inner] = [ring(0.13), ring(0)];
  // the field in upright strips, so that it bends evenly
  const foot = (x: number) => lo + 0.02 + (Math.abs(x) > w - k ? Math.sqrt(Math.max(0, k * k - (w - Math.abs(x)) ** 2)) : 0);
  const head = (x: number) => {
    const u = Math.abs(x);
    const c = hi - 0.35;
    if (u > w - k) return c - Math.sqrt(Math.max(0, k * k - (w - u) ** 2));
    return u < 0.85 ? c + 0.32 : u < 1.05 ? c + 0.12 + (1.05 - u) : u < 1.3 ? c + (0.12 * (1.3 - u)) / 0.25 : c;
  };
  const cuts = [0, 0.45, 0.85, 1.05, 1.3, 1.8, 2.3, w - k - 0.4, ...Array.from({ length: 7 }, (_, i) => w - k * Math.cos((i / 6) * (Math.PI / 2)))].sort((a, b) => a - b);
  for (const s of [-1, 1]) cuts.slice(1).forEach((b, i) => {
    const [x0, x1] = s > 0 ? [cuts[i], b] : [-b, -cuts[i]];
    f.quad('#e9e4d6', [x0, foot(x0), z + 0.1], [x1, foot(x1), z + 0.1], [x1, head(x1), z + 0.1], [x0, head(x0), z + 0.1]);
  });
  outer.forEach((a, i) => {
    const j = (i + 1) % outer.length;
    const [b, c, d] = [outer[j], inner[j], inner[i]];
    f.quad(STONE, [...a, z + 0.16], [...b, z + 0.16], [...c, z + 0.16], [...d, z + 0.16]);
    f.quad(STONE, [...a, z], [...b, z], [...b, z + 0.16], [...a, z + 0.16], 0.9);
    f.quad(STONE, [...d, z + 0.16], [...c, z + 0.16], [...c, z + 0.1], [...d, z + 0.1], 0.85);
  });
  const t = z + 0.1;
  f.text(RED, 'ERRICHTET UNTER DER', 0, 20.05, 0.31, t, 0.012, 6.5);
  f.text(RED, 'REGIERUNG DES KAISERS', 0, 19.52, 0.31, t, 0.012, 6.5);
  f.text(RED, 'FRANZ JOSEPH I.', 0, 18.86, 0.42, t, 0.012, 6.7);
  f.text(RED, 'IM JAHRE 1', -0.2, 18.33, 0.31, t, 0.012, 6.5);
  nine(f, RED, 0.92, 18.33, 0.31, t, 0.012);
  f.text(RED, '10', 1.24, 18.33, 0.31, t, 0.012, 6.5);
  f.detail(0.16, () => carve(f, STONE, visage(0, 21.12, z + 0.12, 0.3)));
}

function west(p: Part) {
  const e = WEST;
  round(p, e, (f, h, pitch) => {
    f.curve(() => foot(f, h, [window(-h + 1.5, 1.3, LOW), window(-h + 1.5, 1.3, [2.3, 3.2]), window(-h + 4.6, 1.3, LOW)]));
    columns(f, h, pitch);
    // attic: closed parapet, a window over each outer bay
    const x = 2 * pitch;
    const wins = [-x, x].map((c) => window(c, 1.05, ATTIC));
    f.wall(STONE, -h, h, EAVE, CREST - 0.5, wins, OVER, 0.28);
    for (const o of wins) {
      framed(f, o, { z: OVER, long: 0.2, short: 0.2, sill: false, head: 0.3 });
      f.surround(STONE, { x: o.x, w: 1.3, lo: 19.95, hi: 20.85 }, OVER, 0.09, 0.05, 0);
      f.detail(0.12, () => carve(f, STONE, visage(o.x, 20.42, OVER + 0.02, 0.2)));
      for (const s of [-1, 1]) banded(f, ...(([a, b]) => [Math.min(a, b), Math.max(a, b)] as Pt2)([o.x + s * 0.8, o.x + s * (s * o.x > 0 ? h - x : pitch / 2 - 0.05)]), EAVE, CREST - 0.5, [], OVER, 0.09);
    }
    inscription(f, 1.5 * pitch);
    // name on the frieze
    f.box(STONE, -1.75, 1.75, FRIEZE + 0.02, FRIEZE + 1.02, LIP, LIP + 0.13);
    f.box('#e4dece', -1.66, 1.66, FRIEZE + 0.1, FRIEZE + 0.94, LIP + 0.13, LIP + 0.14);
    f.text(RED, 'URANIA', 0, FRIEZE + 0.24, 0.56, LIP + 0.14, 0.03, 8);
  });
  const crest: Pt2[] = [[0, CREST - 0.55], [0.07, CREST - 0.5], [0.07, CREST - 0.32], [0.22, CREST - 0.18], [0.22, CREST - 0.08], [0.1, CREST], [-0.36, CREST], [-0.36, 20.3]];
  const line = arc(e, OVER, 36);
  p.curve(() => p.run(line, crest, [STONE, STONE, STONE, STONE, STONE, SHEET, STONE]));
}

function east(p: Part) {
  const e = EAST;
  round(p, e, (f, h, pitch) => {
    const low = [-2, -1, 0, 1, 2].map((k) => window(k * pitch, 1.15, LOW));
    const gate = window(-pitch, 1.6, [0.2, 3.1]);
    f.curve(() => foot(f, h, [...low, gate, ...[0, 1, 2].map((k) => window(k * pitch, 1.15, [1.6, 3.1]))]));
    const z = FOOT - 0.3;
    f.pane({ ...gate, lo: 0.25 }, z, '#2f4a40', 2, 1, 0.1, '#4a565c');
    // canopy over the side door
    f.box('metal#8d9493', gate.x - 1.25, gate.x + 1.25, 3.3, 3.44, FOOT, FOOT + 1.35);
    f.box('#d6d4cb', gate.x - 1.15, gate.x + 1.15, 3.27, 3.3, FOOT, FOOT + 1.25);
    columns(f, h, pitch);
    const wins = [-2, -1, 0, 1, 2].map((k) => window(k * pitch, 1.15, ATTIC));
    f.wall(STONE, -h, h, EAVE, CAP + 0.05, wins, OVER, 0.28);
    for (const o of wins) framed(f, o, { z: OVER, long: 0.2, short: 0.2, sill: false, head: 0.3 });
    for (let k = -2.5; k < 3; k++) {
      const [a, b] = [k * pitch - pitch / 2 + 0.78, k * pitch + pitch / 2 - 0.78];
      banded(f, Math.max(-h, a), Math.min(h, b), EAVE, CAP, [], OVER, 0.09);
    }
    parapet(f, -h, h, CAP + 0.5, RAIL, OVER - 0.15);
  });
  p.curve(() => p.run(arc(e, OVER, 34), CROWN, STONE));
}

export function ends(p: Part) {
  west(p);
  east(p);
  const ledge: Pt2[] = [...BELTED, [-FOOT - 0.02, BELT + 0.6]];
  for (const e of [WEST, EAST]) p.curve(() => p.run(arc(e, FOOT, 34), ledge, STONE));
}
