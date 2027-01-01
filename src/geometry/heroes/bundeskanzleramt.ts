import type { Pt2 } from '../../types';
import { archPane, archSurround, archWall } from './hofburgArches';
import { carve, cartouche, leaf, letter, scroll as roll, visage } from './hofburgOrnament';
import { Part, type V3, type Win } from './iconicKit';
import { bands, frame, roof, roofAt, scroll } from './palaceKit';
import { court, Lean, setBack } from './westKit';
import { CHANCELLERY } from './westRoofs';

/**
 * Bundeskanzleramt, Ballhausplatz 2 (Johann Lucas von Hildebrandt, 1719; Nicolò Pacassi, 1766), with the state archive on
 * Minoritenplatz. Fronts from reference/streets/west/bundeskanzleramt, roof from the LOD2.1 model and the 2025 orthophoto.
 */
const LOWER = '#e9e3d6';
const YELLOW = '#f2dca8';
const PEACH = '#efdec4';
const TRIM = '#f1ede3';
const SHADE = '#d2cbbd';
const GOLD = 'metal#c78f35';
const WHITE = '#eeebe4';
const STONE = '#c9bba0';
const SLATE = 'tile#54545a';
const SASH = '#f0eee6';
const IRON = '#30302f';
const DOOR = '#3a2322';
const PIPE = '#4c5a49';
const TILES = 'tile#6d635a';
const TAN = 'sandstone#d8c49e';
const COPPER = 'seam#a3c09c';
const SHEET = 'seam#b7c2c6';

const BAND = 7.45;
const SILL = 8.95;
const EAVES = 20.05;

/** Lean with arcs as fine as asked for */
class Round extends Lean {
  on(a: Pt2, b: Pt2, draw: (p: Part, length: number) => void) {
    const p = new Round();
    draw(p, Math.hypot(b[0] - a[0], b[1] - a[1]));
    this.add(p, a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]));
  }
  arc(...args: Parameters<Part['arc']>) {
    Part.prototype.arc.apply(this, args);
  }
}
type Door = 'gable' | 'vases' | 'plain';
type Bay = { x: number; kind?: 'arch' | 'gate' | 'balcony' | 'curved'; peak?: boolean; door?: Door };
/** `tan`: sandstone frames with stepped keystones on the ground floor; `plain`: no baskets */
type Base = 'tan' | 'plain' | undefined;

/** wrought-iron basket in front of a window, wider at the foot */
function basket(p: Part, x: number, y0: number, y1: number) {
  const hw = 0.92;
  const n = 8;
  const prof: Pt2[] = [[0.28, y1], [0.28, y0 + 1.1], [0.62, y0 + 0.45], [0.5, y0]];
  for (let i = 0; i <= n; i++) {
    const u = x - hw + (i * 2 * hw) / n;
    for (let k = 0; k + 1 < prof.length; k++) {
      const [a, b] = [prof[k], prof[k + 1]];
      p.quad(IRON, [u - 0.03, b[1], b[0]], [u + 0.03, b[1], b[0]], [u + 0.03, a[1], a[0]], [u - 0.03, a[1], a[0]]);
    }
  }
  for (const [y, d] of [[y1, 0.28], [(y0 + y1) / 2 + 0.75, 0.28], [y0 + 1.1, 0.28], [y0 + 0.45, 0.62], [y0, 0.5]]) p.box(IRON, x - hw, x + hw, y - 0.04, y + 0.04, 0, d);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) p.box(IRON, x + s * hw - 0.03, x + s * hw + 0.03, y0, y1, 0.08 + k * 0.1, 0.11 + k * 0.1);
}

/** gold ornament of two leaves and a knot */
function leaves(p: Part, x: number, y: number, z: number) {
  carve(p, GOLD, [
    { pts: [[x, y - 0.13, z], [x, y, z + 0.05], [x, y + 0.13, z]], r: [0, 0.11, 0] },
    ...[-1, 1].flatMap((s) => [
      leaf([[x + s * 0.08, y, z], [x + s * 0.3, y + 0.08, z + 0.03], [x + s * 0.5, y + 0.02, z]], 0.08),
      roll(x + s * 0.54, y - 0.04, z, 0.1, s > 0 ? Math.PI / 2 : Math.PI / 2, -s * 1.1, 0.035),
    ]),
  ], 1);
}

function mask(p: Part, x: number, y: number, z: number) {
  carve(p, GOLD, visage(x, y, z, 0.32), 1);
}

/** side door: under a gable, or between two vases with lanterns */
function entrance(p: Part, x: number, kind: Door) {
  const m = kind === 'gable' ? STONE : TRIM;
  p.box(DOOR, x - 0.72, x + 0.72, 0.2, 2.75, 0, 0.1);
  frame(p, '#573633', x - 0.6, x - 0.06, 0.4, 2.1, 0.1, 0.07, 0.03);
  frame(p, '#573633', x + 0.06, x + 0.6, 0.4, 2.1, 0.1, 0.07, 0.03);
  p.flat('#2f3633', x - 0.6, x + 0.6, 2.25, 2.65, 0.11);
  for (const s of [-1, 1]) {
    p.box(m, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, 0.2, 2.75, 0, 0.28);
    if (kind === 'gable') p.lathe(m, [[0.16, 3.4], [0.2, 3.6], [0.08, 3.75], [0, 3.85]], x + s * 1.1, 0.25, 18);
    if (kind === 'vases') {
      p.lathe(m, [[0.2, 3.05], [0.1, 3.2], [0.27, 3.6], [0.2, 3.85], [0.24, 4.1], [0, 4.25]], x + s * 0.92, 0.4, 20);
      p.limb(IRON, [x + s * 1.3, 2.1, 0.05], [x + s * 1.3, 2.5, 0.8], 0.04, 0.04, 3);
      p.lathe('glow#efe2c2', [[0.12, 2.5], [0.2, 2.95]], x + s * 1.3, 0.85, 6);
      p.lathe(IRON, [[0.24, 2.95], [0.08, 3.15], [0, 3.35]], x + s * 1.3, 0.85, 6);
    }
  }
  p.box(m, x - 1.25, x + 1.25, 2.75, 3.05, 0, 0.42);
  if (kind === 'gable') {
    p.hood(m, x, 1.15, 3.05, 0, 1, 0.45, 0.4);
    p.box(m, x - 0.8, x + 0.8, 2.8, 3, 0.42, 0.45);
  }
}

/** rusticated ground floor and mezzanine */
function lower(p: Part, len: number, bays: Bay[], style?: Base) {
  const grey = LOWER;
  const low = bays.filter((b) => b.kind !== 'gate' && !b.door).map((b): Win => ({ x: b.x, w: 1.35, lo: 0.75, hi: 2.15 }));
  const mezz = bays.filter((b) => b.kind !== 'gate').map((b): Win => ({ x: b.x, w: 1.4, lo: 3.4, hi: 5.95 }));
  const gate = bays.filter((b) => b.kind === 'gate').map((b): Win => ({ x: b.x, w: 3.1, lo: 0.2, hi: 5.55, arch: true }));
  archWall(p, grey, 0, len, 0.2, 2.75, [...low, ...gate], 0, 0.3);
  archWall(p, grey, 0, len, 2.75, BAND, [...mezz, ...gate.map((g) => ({ ...g, lo: 2.75 }))], 0, 0.3);
  const cut = [...low.map((o) => ({ ...o, w: o.w + 0.5, lo: o.lo - 0.2, hi: o.hi + 0.25 })), ...mezz.map((o) => ({ ...o, w: o.w + 0.5, lo: o.lo - 0.7, hi: o.hi + 0.5 })), ...gate.map((g) => ({ ...g, w: 7.4, hi: BAND, arch: false }))];
  bands(p, grey, 0, len, 1.05, BAND - 0.3, 0, 0.06, 0.62, cut, 0.08);
  p.box(grey, 0, len, 0.2, 0.98, 0, 0.12);
  for (const o of low) {
    p.pane(o, -0.26, SASH, 2, 2, 0.09, '#2f3633');
    for (let i = 0; i < 6; i++) p.box(IRON, o.x - 0.6 + i * 0.24 - 0.015, o.x - 0.6 + i * 0.24 + 0.015, o.lo, o.hi, -0.1, -0.07);
    p.surround(style === 'tan' ? TAN : TRIM, o, 0, style === 'tan' ? 0.24 : 0.16, 0.09, 0.1);
    if (style !== 'tan') continue;
    p.box(TAN, o.x - 0.32, o.x + 0.32, o.hi + 0.2, o.hi + 0.42, 0, 0.13);
    p.box(TAN, o.x - 0.2, o.x + 0.2, o.hi + 0.42, o.hi + 0.68, 0, 0.13);
  }
  for (const b of bays) if (b.door) entrance(p, b.x, b.door);
  for (const o of mezz) {
    p.pane(o, -0.26, SASH, 2, 0, 0.1);
    p.surround(TRIM, o, 0, 0.17, 0.1, 0.12);
    frame(p, TRIM, o.x - 0.8, o.x + 0.8, 2.5, 3.1, 0, 0.09, 0.1);
    for (const s of [-1, 1]) {
      p.box(TRIM, o.x + s * 0.78 - 0.1, o.x + s * 0.78 + 0.1, 2.85, 3.3, 0, 0.2);
      carve(p, TRIM, [leaf([[o.x + s * 0.22, o.hi + 0.36, 0.06], [o.x + s * 0.45, o.hi + 0.4, 0.1], [o.x + s * 0.72, o.hi + 0.22, 0.05]], 0.1)], 1);
    }
    p.prism(TRIM, [[o.x - 0.16, o.hi], [o.x + 0.16, o.hi], [o.x + 0.24, o.hi + 0.6], [o.x - 0.24, o.hi + 0.6]], 0, 0.22);
    if (style !== 'plain') basket(p, o.x, o.lo - 0.05, o.hi + 0.05);
  }
}

/** main floor and the low storey under the cornice */
function upper(p: Part, len: number, bays: Bay[], wall: string) {
  const main = bays.map((b): Win => (b.kind === 'arch' || b.kind === 'gate' ? { x: b.x, w: 1.9, lo: SILL, hi: 13.35, arch: true } : { x: b.x, w: 1.4, lo: SILL, hi: 12.2 }));
  const top = bays.map((b): Win => ({ x: b.x, w: 1.45, lo: 15.45, hi: 17.25 }));
  archWall(p, wall, 0, len, BAND, 14.6, main, 0, 0.3);
  p.wall(wall, 0, len, 14.6, 18.6, top, 0, 0.3);
  bays.forEach((b, i) => {
    const [o, t] = [main[i], top[i]];
    archPane(p, o, -0.26, SASH, 2, o.arch ? 4 : 4, 0.09, '#54706a');
    p.box(SASH, o.x - o.w / 2, o.x + o.w / 2, 10.45, 10.62, -0.26, -0.18);
    p.pane(t, -0.26, SASH, 2, 2, 0.09);
    p.surround(TRIM, t, 0, 0.2, 0.09, 0.14);
    archSurround(p, TRIM, o, 0, o.arch ? 0.26 : 0.24, 0.12, 0);
    if (o.arch) {
      for (const s of [-1, 1]) {
        p.box(TRIM, o.x + s * 1.28 - 0.17, o.x + s * 1.28 + 0.17, SILL, 12.4, 0, 0.13);
        p.box(TRIM, o.x + s * 1.28 - 0.22, o.x + s * 1.28 + 0.22, 12.4, 12.55, 0, 0.2);
        scroll(p, TRIM, o.x + s * 1.28, 12.55, 13.95, 0, 0.3, 0.3);
        p.box(TRIM, o.x + s * 1.45 - 0.42, o.x + s * 1.45 + 0.42, 13.95, 14.15, 0, 0.5);
      }
      p.prism(TRIM, [[o.x - 1.1, 13.0], [o.x - 0.95, 12.6], [o.x, 13.55], [o.x + 0.95, 12.6], [o.x + 1.1, 13.0], [o.x + 1.1, 14.1], [o.x, 14.6], [o.x - 1.1, 14.1]], 0, 0.07);
      if (b.peak) for (const s of [-1, 1]) {
        const q: Pt2[] = [[o.x + s * 1.1, 13.95], [o.x + s * 1.1, 14.17], [o.x, 15.15], [o.x, 14.93]];
        p.prism(TRIM, s > 0 ? q : q.reverse(), 0, 0.5);
      } else p.arc(TRIM, o.x, 13.95, 1.0, 1.2, 0, 0.5, 0, Math.PI, 18);
      mask(p, o.x, 14.1, 0.1);
      p.box(TRIM, o.x - 0.2, o.x + 0.2, 13.35, 13.8, 0, 0.24);
    } else {
      p.box(TRIM, o.x - 0.98, o.x + 0.98, 12.2, 12.62, 0, 0.14);
      p.box(TRIM, o.x - 0.8, o.x + 0.8, 12.62, 13.2, 0, 0.1);
      leaves(p, o.x, 12.94, 0.14);
      for (const s of [-1, 1]) p.box(TRIM, o.x + s * 0.88 - 0.1, o.x + s * 0.88 + 0.1, 12.6, 13.2, 0, 0.26);
      p.hood(TRIM, o.x, 1.12, 13.2, 0, 0, 0.42);
      p.quad('#a9adab', [o.x - 1.18, 13.42, 0.4], [o.x + 1.18, 13.42, 0.4], [o.x + 0.95, 13.8, 0], [o.x - 0.95, 13.8, 0]);
      if (b.kind === 'curved') {
        p.arc(TRIM, o.x, 13.35, 0.86, 1.08, 0, 0.42, 0.25, Math.PI - 0.25, 18);
        p.prism(TRIM, [[o.x - 0.9, 13.42], [o.x + 0.9, 13.42], [o.x + 0.6, 14], [o.x, 14.2], [o.x - 0.6, 14]], 0, 0.1);
        mask(p, o.x, 13.8, 0.12);
      }
      for (const s of [-1, 1]) for (const y of [10.2, 11.8]) p.box(TRIM, o.x + s * 1.0 - 0.07, o.x + s * 1.0 + 0.07, y, y + 0.3, 0, 0.18);
      if (b.kind !== 'balcony' && b.kind !== 'curved') {
        p.box(TRIM, o.x - 1.1, o.x + 1.1, SILL - 0.18, SILL, 0, 0.26);
        p.box(TRIM, o.x - 0.95, o.x + 0.95, 8.1, SILL - 0.18, 0, 0.09);
        for (const s of [-1, 1]) scroll(p, TRIM, o.x + s * 0.84, 8.15, SILL - 0.18, 0.05, 0.16, 0.2);
        p.ball(TRIM, [o.x, 8.5, 0.12], [0.16, 0.12, 0.08], 12);
      }
    }
  });
  // architrave runs from window frame to window frame
  const stops = [0, ...bays.flatMap((b) => [b.x - 0.93, b.x + 0.93]), len];
  for (let i = 0; i + 1 < stops.length; i += 2) {
    p.box(TRIM, stops[i], stops[i + 1], 17.0, 17.35, 0, 0.08);
    p.box(TRIM, stops[i], stops[i + 1], 17.35, 17.5, 0, 0.18);
  }
  p.flat(TRIM, 0, len, 17.5, 18.6, 0.03);
}

const CORNICE: Pt2[] = [[0, 18.35], [0.14, 18.4], [0.2, 18.62], [0.42, 18.7], [0.95, 19.05], [1.05, 19.4], [1.18, 19.75], [1.22, 19.95], [0, EAVES]];
const COURSE: Pt2[] = [[0, BAND - 0.15], [0.1, BAND - 0.12], [0.14, BAND + 0.1], [0.36, BAND + 0.22], [0.4, BAND + 0.42], [0, BAND + 0.52]];

function balcony(p: Part, x: number, hw = 2, fields = 2) {
  const [a, b, d] = [x - hw, x + hw, 1.35];
  p.box(TRIM, a, b, 7.72, 8.0, 0, d);
  p.box(SHADE, a + 0.15, b - 0.15, 7.5, 7.72, 0, d - 0.15, true);
  for (let i = 0; i < fields; i++) scroll(p, TRIM, a + 0.65 + (i * (2 * hw - 1.3)) / (fields - 1), 6.2, 7.5, 0, 1.15, 0.5);
  for (let i = 0; i <= fields; i++) {
    const u = a + 0.18 + (i * (2 * hw - 0.36)) / fields;
    p.box(TRIM, u - 0.18, u + 0.18, 8, 9.05, d - 0.36, d, true);
    if (i < fields) p.balustrade(TRIM, u + 0.18, u - 0.18 + (2 * hw - 0.36) / fields, 8, 1, d - 0.18, 0.28);
  }
  for (const u of [a + 0.13, b - 0.13]) p.on([u, 0.05], [u, d - 0.2], (q, l) => {
    q.box(TRIM, 0, l, 8.8, 9, -0.1, 0.1, true);
    for (let i = 0; i < 3; i++) q.lathe(TRIM, [[0.06, 8.1], [0.11, 8.4], [0.05, 8.8]], (i + 0.5) * (l / 3), 0, 4);
  });
}

function quoins(p: Part, x0: number, x1: number, flip: boolean) {
  p.courses(TRIM, x0, x1, BAND + 0.55, 17.1, 0, 0.14, 0.78, [], 0, 0.06);
  for (let y = BAND + 0.55, i = 0; y < 16.6; y += 0.78, i++) if (i % 2) p.box(TRIM, flip ? x0 - 0.2 : x1, flip ? x0 : x1 + 0.2, y, y + 0.72, 0, 0.14);
}

function pipe(p: Part, x: number) {
  p.box(PIPE, x - 0.07, x + 0.07, 0.4, 18.4, 0.16, 0.3);
}

/** small half-round window in the tiles */
function eye(p: Part, x: number) {
  const [y, z] = [21.1, -0.75];
  p.box('#5f6c66', x - 0.8, x + 0.8, y - 0.1, y + 0.8, -2.4, z);
  p.prism('#5f6c66', [[x - 1, y + 0.8], [x + 1, y + 0.8], [x, y + 1.2]], -2.4, z + 0.12);
  p.box(TRIM, x - 0.62, x + 0.62, y - 0.02, y + 0.14, z, z + 0.05);
  p.arc(TRIM, x, y + 0.12, 0.42, 0.62, z, z + 0.05, 0, Math.PI, 18);
  p.arc('warm#4b5b60', x, y + 0.12, 0, 0.42, z, z + 0.02, 0, Math.PI, 18);
}

function lantern(p: Part, x: number) {
  p.limb(IRON, [x, 3.1, 0.1], [x, 3.7, 0.55], 0.05, 0.04, 4);
  p.lathe('glow#efe2c2', [[0.12, 3.55], [0.2, 4.1]], x, 0.6, 6);
  p.lathe(IRON, [[0.05, 3.35], [0.13, 3.55]], x, 0.6, 6);
  p.lathe(IRON, [[0.24, 4.1], [0.1, 4.35], [0.04, 4.55], [0, 4.75]], x, 0.6, 6);
}

/** gate with fluted piers under a bowed balcony, giant pilasters and attic above */
function ballhausplatz(p: Part, len: number) {
  const c = 16.05;
  const bays: Bay[] = [{ x: 2.95 }, { x: 7 }, { x: 11.3, kind: 'arch' }, { x: c, kind: 'gate', peak: true }, { x: 20.8, kind: 'arch' }, { x: 25.2 }, { x: 29.3 }];
  lower(p, len, bays);
  upper(p, len, bays, YELLOW);
  quoins(p, 0, 0.95, false);
  quoins(p, len - 0.95, len, true);

  // giant pilasters with gilt capitals and brackets
  for (const x of [9.05, 13.65, 18.45, 23.1]) {
    p.box(TRIM, x - 0.65, x + 0.65, BAND + 0.5, SILL + 0.35, 0, 0.3);
    p.box(GOLD, x - 0.52, x + 0.52, SILL + 0.42, SILL + 0.52, 0, 0.26);
    p.box(TRIM, x - 0.45, x + 0.45, SILL + 0.5, 15.95, 0, 0.2);
    p.box(GOLD, x - 0.46, x + 0.46, 15.95, 16.75, 0, 0.26);
    carve(p, GOLD, [-1, 1].flatMap((s) => [
      roll(x + s * 0.44, 16.64, 0.3, 0.17, s > 0 ? Math.PI : 0, -s * 1.1, 0.055, [[x + s * 0.06, 16.78, 0.28]]),
      leaf([[x + s * 0.12, 15.98, 0.24], [x + s * 0.18, 16.3, 0.34], [x + s * 0.3, 16.4, 0.38]], 0.12),
      leaf([[x + s * 0.36, 15.98, 0.24], [x + s * 0.44, 16.2, 0.32], [x + s * 0.54, 16.28, 0.34]], 0.1),
    ]), 1);
    p.box(TRIM, x - 0.7, x + 0.7, 16.9, 17.5, 0, 0.32);
    for (const s of [-1, 1]) scroll(p, GOLD, x + s * 0.27, 17.5, 18.35, 0.04, 0.4, 0.26);
    p.box(TRIM, x - 0.7, x + 0.7, 18.35, 18.75, 0, 0.55);
  }

  // gate
  const g: Win = { x: c, w: 3.1, lo: 0.2, hi: 5.55, arch: true };
  p.box('#17130f', c - 1.55, c + 1.55, 0.2, 5.6, -4, -3.9);
  for (const s of [-1, 1]) p.box(DOOR, c + s * 1.45 - 0.08, c + s * 1.45 + 0.08, 0.2, 4, -1.7, -0.3, true);
  p.box(DOOR, c + 0.1, c + 1.5, 0.2, 3.95, -0.45, -0.35);
  frame(p, '#573633', c + 0.25, c + 1.35, 0.9, 3.6, -0.35, 0.12, 0.07);
  p.railing(IRON, c - 1.5, c + 1.5, 4, 1.5, -0.4, 0.22);
  p.quad(SHADE, [c - 1.55, 0.21, -4], [c + 1.55, 0.21, -4], [c + 1.55, 0.21, 0], [c - 1.55, 0.21, 0]);
  archSurround(p, TRIM, g, 0, 0.32, 0.16, 0);
  p.box(TRIM, c - 0.28, c + 0.28, 5.4, 6.3, 0, 0.42);
  for (const s of [-1, 1]) {
    lantern(p, c + s * 2.1);
    const x = c + s * 2.95;
    p.box(TRIM, x - 0.85, x + 0.85, 0.2, 1.2, 0, 1.0);
    p.box(TRIM, x - 0.68, x + 0.68, 1.2, 5.95, 0, 0.72);
    for (let i = 0; i < 6; i++) p.box(SHADE, x - 0.52 + i * 0.21 - 0.045, x - 0.52 + i * 0.21 + 0.045, 2.9, 5.7, 0.72, 0.745);
    p.lathe(TRIM, [[0.36, 0.3], [0.36, 1.3], [0.27, 1.45], [0.25, 5.8], [0.34, 5.95]], x - s * 0.95, 0.42, 24);
    p.box(TRIM, x - 1.15, x + 0.95, 5.95, 6.25, 0, 0.95);
    p.box(TRIM, x - 1.05, x + 0.85, 6.25, 7.0, 0, 0.82);
    for (const k of [-0.25, 0.05, 0.35]) p.box(SHADE, x + k - 0.05, x + k + 0.05, 6.35, 6.95, 0.82, 0.86);
  }
  const bow = (r: number): Pt2[] => Array.from({ length: 13 }, (_, i) => {
    const t = -1 + i / 6;
    return [c + t * (4.35 + r), 0.95 + r + Math.max(0, 1 - Math.abs(t) * 1.45) ** 0.8 * 1.0];
  });
  const slab = bow(0);
  p.run([[c - 4.35, 0], ...slab, [c + 4.35, 0]], [[-0.25, 7], [-0.05, 7.12], [0.1, 7.35], [0.22, 7.45], [0.24, 7.75], [-0.1, 7.85]], TRIM);
  p.volume([[c - 4.35, -0.1], ...slab, [c + 4.35, -0.1]], 7.6, 7.86, SHADE, null);
  p.quad(SHADE, [c - 4.3, 7, 0], [c + 4.3, 7, 0], [c + 4.3, 7.0, 1], [c - 4.3, 7.0, 1]);
  for (let i = 0; i + 1 < slab.length; i++) p.on(slab[i], slab[i + 1], (q, l) => q.balustrade(TRIM, 0, l, 7.86, 1.05, -0.2, 0.28, 0.28));
  for (const i of [0, 3, 9, 12]) p.box(TRIM, slab[i][0] - 0.22, slab[i][0] + 0.22, 7.86, 9, slab[i][1] - 0.42, slab[i][1] + 0.02, true);
  for (const x of [11.3, 20.8]) p.balustrade(TRIM, x - 1.2, x + 1.2, 7.9, 1, 0.2, 0.3, 0.28);

  // attic over the middle with its oval window
  const [l, r] = [8.4, 23.75];
  p.box(TRIM, l, r, EAVES, 22.7, -1.1, 0.12);
  p.box(TRIM, l - 0.1, r + 0.1, 22.7, 22.95, -1.2, 0.26, true);
  for (const s of [-1, 1]) {
    frame(p, SHADE, c + s * 4.7 - 2.1, c + s * 4.7 + 2.1, 20.75, 22.25, 0.12, 0.1, 0.05);
    const o: Pt2[] = [[-0.95, 21.5], [-0.45, 21.15], [0.45, 21.15], [0.95, 21.5], [0.45, 21.85], [-0.45, 21.85]];
    p.prism(SHADE, o.map(([x, y]) => [c + s * 4.7 + x, y]), 0.12, 0.17);
    for (const x of [2.15, 7.2]) frame(p, SHADE, c + s * x - 0.24, c + s * x + 0.24, 20.75, 22.25, 0.12, 0.08, 0.05);
    scroll(p, TRIM, c + s * 1.72, 20.9, 22.4, 0.1, 0.4, 0.3);
  }
  const oval = (rx: number, ry: number): Pt2[] => Array.from({ length: 32 }, (_, i) => [c + Math.cos((i / 16) * Math.PI) * rx, 22.05 + Math.sin((i / 16) * Math.PI) * ry]);
  p.prism(TRIM, oval(1.65, 1.6), -1.1, 0.42);
  p.prism(SHADE, oval(1.2, 1.0), 0.42, 0.5);
  p.prism('warm#48565c', oval(1.0, 0.8), 0.5, 0.52);
  p.box(SASH, c - 0.05, c + 0.05, 21.3, 22.8, 0.52, 0.55);
  for (const x of [6.2, 26.0]) eye(p, x);
}

/** cornice height; the fronts are drawn for a cornice at EAVES and stretched to it */
const LEVEL = 21.7;

/** state archive: rusticated base, ten Ionic pilasters, gables round and pointed in turn, attic with the statue `staatsarchiv-genien` */
function archive(p: Part, len: number) {
  const step = (len - 1.8) / 9;
  const piers = Array.from({ length: 10 }, (_, i) => 0.9 + i * step);
  const xs = Array.from({ length: 9 }, (_, i) => 0.9 + (i + 0.5) * step);
  const ground = xs.map((x): Win => ({ x, w: 1.3, lo: 1.6, hi: 3.45 }));
  const mezz = xs.map((x): Win => ({ x, w: 1.45, lo: 4.95, hi: 7.4 }));
  const main = xs.map((x): Win => ({ x, w: 1.9, lo: 9.95, hi: 14.15, arch: true }));
  const top = xs.map((x): Win => ({ x, w: 1.5, lo: 15.95, hi: 17.85 }));
  p.wall(WHITE, 0, len, 0.2, 4.2, ground, 0, 0.3);
  p.wall(WHITE, 0, len, 4.2, 8.8, mezz, 0, 0.3);
  archWall(p, WHITE, 0, len, 8.8, 15.4, main, 0, 0.35);
  p.wall(WHITE, 0, len, 15.4, 18.4, top, 0, 0.3);
  bands(p, WHITE, 0, len, 1, 8.65, 0, 0.06, 0.47, [...ground, ...mezz].map((o) => ({ ...o, w: o.w + 0.6, lo: o.lo - 0.25, hi: o.hi + 0.65 })), 0.06);
  p.box(WHITE, 0, len, 0.2, 1, 0, 0.12);
  for (const x of xs) {
    p.box('#2b2c2c', x - 0.6, x + 0.6, 0.35, 0.8, 0.12, 0.13);
    for (let i = 0; i < 5; i++) p.box(IRON, x - 0.5 + i * 0.25 - 0.02, x - 0.5 + i * 0.25 + 0.02, 0.35, 0.8, 0.13, 0.16);
  }
  for (const o of ground) {
    p.pane(o, -0.26, SASH, 2, 2, 0.09, '#2f3633');
    p.surround(STONE, o, 0, 0.17, 0.1, 0.12);
    p.box(STONE, o.x - 0.8, o.x + 0.8, o.hi + 0.15, 4.75, 0, 0.09);
    for (let i = 0; i < 6; i++) p.box(IRON, o.x - 0.55 + i * 0.22 - 0.015, o.x - 0.55 + i * 0.22 + 0.015, o.lo, o.hi, -0.08, -0.05);
  }
  for (const o of mezz) {
    p.pane(o, -0.26, SASH, 2, 2, 0.09);
    p.surround(STONE, o, 0, 0.24, 0.1, 0.2);
    p.box(STONE, o.x - 0.24, o.x + 0.24, o.hi + 0.05, o.hi + 0.85, 0, 0.24);
    p.box(STONE, o.x - 0.32, o.x + 0.32, o.hi + 0.85, o.hi + 0.95, 0, 0.3);
    carve(p, STONE, [-1, 1].map((s) => roll(o.x + s * 0.5, o.hi + 0.44, 0.1, 0.17, s > 0 ? Math.PI : 0, -s * 1.1, 0.06, [[o.x + s * 0.8, o.hi + 0.2, 0.08], [o.x + s * 0.6, o.hi + 0.24, 0.08]])), 1);
  }
  // string course, balustrade zone and pedestals
  p.box(STONE, 0, len, 8.8, 9.95, 0, 0.12);
  p.run([[0, 0], [len, 0]], [[0, 8.55], [0.12, 8.6], [0.2, 8.72], [0.42, 8.85], [0.45, 9.0], [0.12, 9.08]], STONE);
  for (const o of main) p.balustrade(STONE, o.x - 1.05, o.x + 1.05, 9.1, 0.72, 0.22, 0.2, 0.2);
  for (const x of piers) {
    p.box(STONE, x - 0.75, x + 0.75, 9.08, 9.95, 0, 0.3);
    p.box(STONE, x - 0.68, x + 0.68, 9.95, 10.3, 0, 0.34);
    p.box(STONE, x - 0.6, x + 0.6, 10.3, 10.5, 0, 0.28);
    p.box(WHITE, x - 0.5, x + 0.5, 10.5, 17.05, 0, 0.2);
    p.box(STONE, x - 0.52, x + 0.52, 17.05, 17.75, 0, 0.26);
    carve(p, STONE, [-1, 1].flatMap((s) => [
      roll(x + s * 0.48, 17.54, 0.32, 0.2, s > 0 ? Math.PI : 0, -s * 1.25, 0.06, [[x + s * 0.1, 17.72, 0.28]]),
      leaf([[x, 17.5, 0.28], [x + s * 0.2, 17.36, 0.34], [x + s * 0.42, 17.3, 0.26]], 0.09),
    ]), 1);
    p.box(STONE, x - 0.7, x + 0.7, 17.8, 17.95, 0, 0.4);
    p.box(WHITE, x - 0.6, x + 0.6, 17.95, 18.45, 0, 0.3);
    for (const s of [-1, 1]) scroll(p, STONE, x + s * 0.3, 18.05, 19.1, 0.2, 0.62, 0.28);
  }
  main.forEach((o, i) => {
    archPane(p, o, -0.3, SASH, 3, 0, 0.09, '#4d5b5c');
    for (const y of [10.9, 11.85, 12.75]) p.box(SASH, o.x - 0.95, o.x + 0.95, y, y + 0.07, -0.3, -0.24);
    p.box(SASH, o.x - 0.95, o.x + 0.95, 13.05, 13.4, -0.3, -0.14);
    archSurround(p, STONE, o, 0, 0.26, 0.14, 0);
    for (const s of [-1, 1]) {
      p.box(STONE, o.x + s * 1.24 - 0.14, o.x + s * 1.24 + 0.14, 9.95, 13.6, 0, 0.12);
      scroll(p, STONE, o.x + s * 1.24, 13.6, 14.4, 0, 0.36, 0.26);
      p.box(STONE, o.x + s * 1.24 - 0.32, o.x + s * 1.24 + 0.32, 14.4, 14.58, 0, 0.5);
    }
    p.prism(STONE, [[o.x - 1.15, 13.4], [o.x - 0.8, 13.95], [o.x, 14.25], [o.x + 0.8, 13.95], [o.x + 1.15, 13.4], [o.x + 1.15, 14.5], [o.x, 15.2], [o.x - 1.15, 14.5]], 0, 0.08);
    if (i % 2) for (const s of [-1, 1]) {
      const q: Pt2[] = [[o.x + s * 1.0, 14.42], [o.x + s * 1.0, 14.62], [o.x, 15.5], [o.x, 15.28]];
      p.prism(STONE, s > 0 ? q : q.reverse(), 0, 0.5);
    } else p.arc(STONE, o.x, 14.42, 0.88, 1.08, 0, 0.5, 0, Math.PI, 20);
    carve(p, STONE, [...visage(o.x, 14.72, 0.12, 0.27), ...[-1, 1].map((s) => leaf([[o.x + s * 0.25, 14.5, 0.12], [o.x + s * 0.5, 14.62, 0.16], [o.x + s * 0.78, 14.45, 0.1]], 0.1))], 1);
  });
  for (const o of top) {
    p.pane(o, -0.26, SASH, 2, 2, 0.09);
    p.surround(STONE, o, 0, 0.24, 0.1, 0.14);
    for (let i = 0; i <= 8; i++) p.box(IRON, o.x - 0.7 + i * 0.175 - 0.02, o.x - 0.7 + i * 0.175 + 0.02, o.lo, o.lo + 0.8, -0.05, -0.02);
    for (let i = 0; i < 4; i++) p.arc(IRON, o.x - 0.52 + i * 0.35, o.lo + 0.4, 0.1, 0.15, -0.05, 0, 0, Math.PI * 2, 6);
    p.box(IRON, o.x - 0.75, o.x + 0.75, o.lo + 0.78, o.lo + 0.84, -0.06, 0.01);
    for (const d of [-0.55, 0.55]) p.box(STONE, o.x + d - 0.22, o.x + d + 0.22, 18.75, 19.05, 0, 0.5);
  }
  p.box(WHITE, 0, len, 18.4, 19.1, 0, 0.06);
  p.box(STONE, 0, len, 19.05, 19.15, 0, 0.55);
  // attic
  const c = len / 2;
  const [l, r] = [piers[3], piers[6]];
  const y0 = EAVES + 0.05;
  p.box(STONE, l - 0.3, r + 0.3, y0 - 0.1, 21.95, -1, 0.25);
  p.box(STONE, l - 0.5, r + 0.5, y0 - 0.1, y0 + 0.25, -1, 0.42);
  p.box(STONE, l - 0.4, r + 0.4, 21.95, 22.15, -1.05, 0.4);
  p.prism(STONE, [[c - 2.4, y0], [c + 2.4, y0], [c + 2.4, 22.3], [c + 1.4, 22.75], [c, 22.95], [c - 1.4, 22.75], [c - 2.4, 22.3]], -1, 0.5);
  for (const s of [-1, 1]) {
    const x = s < 0 ? l : r;
    frame(p, SHADE, c + s * 4.05 - 1.1, c + s * 4.05 + 1.1, 20.6, 21.65, 0.25, 0.1, 0.05);
    scroll(p, STONE, x - s * 0.02 + s * 0.65, y0, 21.4, -0.6, 0.35, 0.5);
    p.box(STONE, x - 0.5, x + 0.5, y0, 22.2, -0.9, 0.42);
    carve(p, SHADE, [cartouche(x, 21.6, 0.42, 0.5, 0.5), [leaf([[x, 21.4, 0.44], [x, 21, 0.48], [x, 20.6, 0.44]], 0.13)]].flat(), 1);
    p.lathe(STONE, [[0.5, 22.15], [0.5, 22.3], [0.28, 22.45], [0.42, 22.75], [0.46, 23.05], [0.28, 23.2], [0.36, 23.4], [0.26, 23.75], [0.14, 24], [0, 24.2]], x, -0.25, 24);
    carve(p, STONE, Array.from({ length: 8 }, (_, i) => {
      const [u, w] = [Math.sin(i * 0.7854), Math.cos(i * 0.7854)];
      return leaf([[x + u * 0.4, 23.05, -0.25 + w * 0.4], [x + u * 0.5, 22.8, -0.25 + w * 0.5], [x + u * 0.4, 22.5, -0.25 + w * 0.4]], 0.12);
    }), 1);
  }
  letter(p, GOLD, 'HAUS- HOF- UND STAATS-', c, 21.35, 0.3, 0.52);
  letter(p, GOLD, 'ARCHIV', c, 20.85, 0.3, 0.52);
  carve(p, GOLD, [cartouche(c, 22.2, 0.54, 0.8, 0.55), [-1, 1].flatMap((s) => [
    leaf([[c + s * 0.3, 22.05, 0.52], [c + s * 0.7, 22.16, 0.56], [c + s * 1.15, 21.92, 0.52]], 0.07),
    roll(c + s * 0.95, 22.2, 0.52, 0.1, s > 0 ? Math.PI : 0, -s, 0.03),
  ])].flat(), 1);
}

interface Long {
  n: number;
  first: number;
  /** windows behind a balcony each */
  balconies?: number[];
  /** down pipes after these windows, -1 at the left corner */
  pipes?: number[];
  wall?: string;
  base?: Base;
  /** five windows under curved gables behind one balcony, starting at this one */
  curved?: number;
  doors?: Record<number, Door>;
}

/** the long fronts */
function side(p: Part, len: number, o: Long) {
  const step = (len - o.first * 2) / (o.n - 1);
  const c = o.curved ?? -9;
  const bays = Array.from({ length: o.n }, (_, i): Bay => ({ x: o.first + i * step, kind: o.balconies?.includes(i) ? 'balcony' : i >= c && i < c + 5 ? 'curved' : undefined, door: o.doors?.[i] }));
  lower(p, len, bays, o.base);
  upper(p, len, bays, o.wall ?? PEACH);
  for (const i of o.balconies ?? []) balcony(p, bays[i].x);
  if (c >= 0) balcony(p, bays[c + 2].x, step * 2 + 1.4, 6);
  for (const i of o.pipes ?? []) pipe(p, i < 0 ? 1.15 : bays[0].x + (i + 0.5) * step);
  for (let i = 0; i + 1 < o.n; i += 2) eye(p, bays[i].x + step * 0.7);
}

/** walls either side of the archive */
const link = (door: boolean) => (p: Part, len: number) => {
  const bays: Bay[] = [{ x: len / 2 - 2.1 }, { x: len / 2 + 2.2, door: door ? 'gable' : undefined }];
  lower(p, len, bays, 'plain');
  upper(p, len, bays, YELLOW);
  if (door) quoins(p, 0, 0.95, false);
  for (const b of bays) p.railing(IRON, b.x - 0.72, b.x + 0.72, 15.45, 0.8, -0.05, 0.16, 0.05);
};

const COURTS: Pt2[][] = [
  [[-452.3, -311.9], [-481.4, -323.8], [-478.8, -330], [-454, -319.8], [-454.5, -318.5], [-453, -317.9], [-452.5, -318.9], [-445.1, -315.8], [-446, -313.7], [-443.4, -312.7], [-445.5, -307.9], [-442.4, -306.6], [-444.6, -300.9], [-455.7, -303.8]],
  [[-477, -268.8], [-483.3, -275], [-472.1, -286.1], [-468.9, -286.4], [-466.3, -287.7], [-450.6, -283.6], [-452.7, -275.2]],
  [[-485.5, -296.5], [-490.1, -300.2], [-491.2, -298.3], [-495.1, -300.9], [-497.5, -297.6], [-503.3, -307.9], [-496.8, -313.6], [-475.1, -305.2], [-480.4, -292.3], [-485.3, -297]],
];

export function buildBundeskanzleramt(): Part {
  const p = new Round();
  const S: Pt2 = [-475.08, -248.55];
  const E: Pt2 = [-443.9, -257.02];
  const W: Pt2 = [-509.63, -283.08];
  const N: Pt2 = [-524.32, -307.85];
  const NW: Pt2 = [-480.63, -344.37];
  const NE: Pt2 = [-427.18, -322.25];
  const y = (x: number, z: number) => roofAt(CHANCELLERY, x, z);

  const walls = new Round();
  walls.on(S, E, ballhausplatz);
  walls.on(W, S, (q, len) => {
    side(q, len, { n: 13, first: 2.35, balconies: [3, 11], pipes: [0, 5] });
    quoins(q, len - 0.95, len, true);
  });
  walls.on(N, W, (q, len) => side(q, len, { n: 8, first: 2, balconies: [1], pipes: [0] }));
  walls.on(E, NE, (q, len) => {
    side(q, len, { n: 19, first: 2.6, pipes: [-1, 6, 11, 18], wall: YELLOW, base: 'tan', curved: 7 });
    quoins(q, 0, 0.95, false);
    quoins(q, len - 0.95, len, true);
  });
  walls.on(NW, N, (q, len) => side(q, len, { n: 15, first: 2.2, pipes: [5, 12], doors: { 0: 'plain', 8: 'vases' } }));
  const [A, B, C, D]: Pt2[] = [[-436.29, -326.02], [-435.2, -328.87], [-470.32, -343.4], [-471.62, -340.69]];
  walls.on(NE, A, link(true));
  walls.on(D, NW, link(false));
  walls.on(B, C, archive);
  for (const [a, b] of [[A, B], [C, D]]) walls.on(a, b, (q, len) => q.wall(WHITE, 0, len, 0.2, EAVES, [], 0));
  const rim: Pt2[] = [NW, N, W, S, E, NE, A, B, C, D];
  walls.run(rim.slice(0, 6), COURSE, TRIM);
  walls.run(rim, CORNICE, TRIM, true);
  walls.run(rim, [[1.2, 19.95], [1.26, 20.06], [0.9, 20.16], [0, 20.18]], 'metal#6f7f78', true);
  for (let i = 1; i < walls.pos.length; i += 3) walls.pos[i] = 0.2 + ((walls.pos[i] - 0.2) * (LEVEL - 0.2)) / (EAVES - 0.2);
  p.add(walls, 0, 0, 0);

  // slate roof of the archive with its chimneys
  p.on(B, C, (q, len) => {
    const [y0, y1, z0, z1, z2] = [LEVEL + 0.1, 27.95, -0.3, -0.95, -1.75];
    const [l, r] = [1.5, len - 2.6];
    q.quad(SLATE, [0.2, y0, z0], [len - 0.2, y0, z0], [r, y1, z2], [l, y1, z1]);
    q.tri(SLATE, [0.2, y0, -4], [0.2, y0, z0], [l, y1, z1]);
    q.quad(SLATE, [l, y1, -5], [0.2, y0, -5], [0.2, y0, -4], [l, y1, z1]);
    q.tri(SLATE, [len - 0.2, y0, z0], [len - 0.2, y0, -4], [r, y1, z2]);
    q.quad(SLATE, [len - 0.2, y0, -4], [len - 0.2, y0, -5], [r, y1, -5], [r, y1, z2]);
    q.quad('#8f9594', [l, y1 + 0.02, z1 + 0.05], [r, y1 + 0.02, z2 + 0.05], [r, y1 + 0.2, z2 - 0.4], [l, y1 + 0.2, z1 - 0.4]);
    for (const [x, d, h] of [[-1, -5, 29.6], [3, -7, 31], [15.5, -6, 30.6]]) {
      q.box(WHITE, x - 0.7, x + 0.7, 24, h, d - 0.45, d + 0.45, true);
      q.box(SHADE, x - 0.8, x + 0.8, h, h + 0.18, d - 0.55, d + 0.55, true);
    }
  });

  const rows: Pt2[] = [[1.3, 3], [4.6, 6.7], [9.2, 12], [15.4, 17.2], [20.4, 21.9]];
  for (const ring of COURTS) court(p, ring, CHANCELLERY, '#e6dcc3', SASH, rows);

  // steep tiles between the cornice and the raised edge along Metastasiogasse
  for (const [a, b, m] of [[NW, N, TILES], [D, NW, SLATE]] as Array<[Pt2, Pt2, string]>)
    p.on(a, b, (q, len) => q.quad(m, [0, LEVEL + 0.1, 0.1], [len, LEVEL + 0.1, 0.1], [len, 24.5, -0.6], [0, 24.5, -0.6]));
  roof(p, setBack(CHANCELLERY, rim, 0.6, true), 19, (f, s) => {
    const [x, z, h] = [0, 1, 2].map((k) => f.reduce((sum, v) => sum + v[k], 0) / f.length);
    const grey = z < -296 + (x + 440) * -0.9 && x > -500 && (z < -326 || x > -452);
    if (s > 0.5 && h < 24.2) return grey ? SLATE : TILES;
    return grey ? SHEET : COPPER;
  }, COPPER, '#d9d3c4');
  for (const [x, z, h] of [[-470.2, -254, 5.5], [-449.6, -259.6, 5.5], [-459.8, -256.8, 6]]) {
    const b = y(x, z);
    p.limb('#d8d8d4', [x, b, z], [x, b + h, z], 0.07, 0.05, 4);
  }
  return p;
}
