import type { BuildingRecord, Pt2 } from '../../types';
import { archHood, archWall } from './hofburgArches';
import { boss, brokenGable, carve, helmet, leaf, scroll as roll, swag, type Strand } from './hofburgOrnament';
import { Part, type V3, type Win } from './iconicKit';
import { along, bands, court, dormer, frame, lattice, meets, onEdge, passage, plainRows, roof, roofAt } from './palaceKit';
import { WINTERPALAIS } from './palaceRoofs';

/**
 * Winterpalais of Prince Eugene, Himmelpfortgasse 8 (Johann Bernhard Fischer von Erlach and Johann Lukas von Hildebrandt, 1697–1724).
 * Middle portal and window heads from Commons "Eugenrenoviertmitte", eastern one from "Eugenrenoviertlinks"; portals, base storeys and attic figures
 * from Wien Museum 228699/1 (CC0). Reliefs, arms, children and attic figures are the statues `winterpalais-*`.
 * Bays measured from the balustrade's pedestals in the 2025 orthophoto; roofs from the city's LOD2.1 model.
 */
const WALL = '#e6e5e0';
const TRIM = '#efeeea';
const STONE = '#dcdad3';
const WHITE = '#f3f1ea';
const PLASTER = 'plaster#e3dfd4';
const TILE = 'tile#a0604a';
const SHEET = 'seam#99a2a6';
const DECK = '#c4bdab';
const GLASS = '#414b54';
const OAK = '#8a4a26';

/** bay limits along the front, metres from the east end */
const EDGES = [0, 3.4, 6.8, 10.1, 14.6, 18.1, 21.6, 25, 28.5, 33.5, 37.1, 40.7, 44.3, 47.95, 53.1, 57.5, 61.6, 66];
const PORTALS = [3, 8, 13];
/** court behind the middle portal, missing in the map data */
const FORECOURT: Pt2[] = [[214, 66.7], [222, 69.1], [219.4, 77.8], [211.4, 75.4]];

/** giant pilaster with fluting left plain, volutes at the capital */
function giant(p: Part, x: number, y0: number, y1: number) {
  p.box(STONE, x - 0.6, x + 0.6, y0, y0 + 0.3, 0, 0.42);
  p.box(TRIM, x - 0.52, x + 0.52, y0 + 0.3, y0 + 0.55, 0, 0.36);
  p.box(TRIM, x - 0.44, x + 0.44, y0 + 0.55, y1 - 1.05, 0, 0.28);
  p.box(STONE, x - 0.46, x + 0.46, y1 - 1.05, y1 - 0.2, 0, 0.36);
  for (const s of [-1, 1]) {
    carve(p, STONE, [
      roll(x + s * 0.42, y1 - 0.38, 0.42, 0.17, s > 0 ? Math.PI : 0, -s * 1.1, 0.06, [[x + s * 0.06, y1 - 0.24, 0.36]]),
      leaf([[x + s * 0.12, y1 - 1.04, 0.34], [x + s * 0.2, y1 - 0.72, 0.44], [x + s * 0.34, y1 - 0.6, 0.5]], 0.12),
      leaf([[x + s * 0.34, y1 - 1.04, 0.34], [x + s * 0.44, y1 - 0.8, 0.44], [x + s * 0.54, y1 - 0.72, 0.46]], 0.11),
    ], 1);
  }
  p.box(TRIM, x - 0.62, x + 0.62, y1 - 0.2, y1, 0, 0.5);
}

/** S-shaped console w wide between y0 and y1, its upper roll d out from the wall, with three ribs down the front */
function corbel(p: Part, x: number, y0: number, y1: number, w: number, d: number) {
  const h = y1 - y0;
  const [R, r] = [h * 0.23, h * 0.1];
  const out = (t: number) => {
    const y = t * h;
    const top = y > h - 2 * R ? d - R + Math.sqrt(Math.max(0, R * R - (y - h + R) ** 2)) : 0;
    const foot = y < 2 * r ? d * 0.3 + Math.sqrt(Math.max(0, r * r - (y - r) ** 2)) : 0;
    return Math.max(top, foot, 0.22 + (d - R - 0.22) * Math.min(1, t / 0.66) ** 3);
  };
  const n = 28;
  for (let i = 0; i < n; i++) {
    const [a, b] = [i / n, (i + 1) / n];
    const [ya, yb, za, zb] = [y0 + a * h, y0 + b * h, out(a), out(b)];
    p.quad(TRIM, [x - w / 2, ya, za], [x + w / 2, ya, za], [x + w / 2, yb, zb], [x - w / 2, yb, zb]);
    p.quad(TRIM, [x + w / 2, ya, za], [x + w / 2, ya, 0], [x + w / 2, yb, 0], [x + w / 2, yb, zb]);
    p.quad(TRIM, [x - w / 2, ya, 0], [x - w / 2, ya, za], [x - w / 2, yb, zb], [x - w / 2, yb, 0]);
  }
  p.quad(TRIM, [x - w / 2, y0, 0], [x + w / 2, y0, 0], [x + w / 2, y0, out(0)], [x - w / 2, y0, out(0)]);
  carve(p, STONE, [-0.3, 0, 0.3].map((u) => ({ pts: Array.from({ length: 15 }, (_, i) => [x + u * w, y0 + (0.04 + 0.92 * (i / 14)) * h, out(0.04 + 0.92 * (i / 14))]), r: Array(15).fill(w * 0.09), n: 6 })), 1);
}

/** portal: arch between piers with relief panels, paired consoles, balcony; `arms`: framed balcony door with a lintel for the arms */
function portal(p: Part, x: number, arms: boolean) {
  for (const s of [-1, 1]) {
    const c = x + s * 2.5;
    p.box(TRIM, c - 0.74, c + 0.74, 0.2, 1.1, 0, 0.66);
    p.box(TRIM, c - 0.64, c + 0.64, 1.1, 3.85, 0, 0.5);
    frame(p, STONE, c - 0.56, c + 0.56, 1.25, 3.77, 0.5, 0.05, 0.05);
    p.box(TRIM, c - 0.8, c + 0.8, 3.85, 4.2, 0, 0.78);
    for (const d of [-0.36, 0.36]) corbel(p, c + d, 4.25, 5.55, 0.46, 1);
    p.box(TRIM, c - 0.82, c + 0.76, 5.55, 5.9, 0, 1.15);
    p.box(TRIM, c - 0.65, c + 0.6, 6.25, 7.05, 0.75, 1.4, true);
  }
  p.box(TRIM, x - 3.4, x + 3.4, 5.85, 6.25, 0, 1.6);
  p.balustrade(TRIM, x - 1.85, x + 1.85, 6.25, 0.95, 1.3, 0.42, 0.34);
  p.arc(TRIM, x, 4.05, 1.62, 1.88, 0, 0.34, 0, Math.PI, 28);
  // trophies in the spandrels, helmet on the keystone
  const trophies: Strand[] = [];
  for (const s of [-1, 1]) {
    const P = (a: number, b: number, z: number): [number, number, number] => [x + s * a, b, z];
    // pikes and flags rising outward, a drum with its hoops before them, sword and quiver below
    for (let i = 0; i < 4; i++) trophies.push({ pts: [P(0.55 + i * 0.12, 5.56 - i * 0.12, 0.06), P(1.2 + i * 0.13, 5.72 - i * 0.2, 0.08), P(1.36 + i * 0.13, 5.76 - i * 0.22, 0.07), P(1.46 + i * 0.1, 5.79 - i * 0.24, 0.06)], r: [0.018, 0.018, 0.035, 0], n: 8 });
    for (const [a, b] of [[0.62, 5.72], [0.9, 5.7]]) trophies.push(leaf([P(a, b, 0.08), P(a + 0.12, b - 0.02, 0.14), P(a + 0.24, b - 0.1, 0.1), P(a + 0.36, b - 0.1, 0.13), P(a + 0.44, b - 0.2, 0.08)], 0.09));
    trophies.push(boss([x + s * 1.3, 5.28, 0.06], 0.2, 0.17), ...[-0.12, 0.12].map((d): Strand => ({ pts: [-1, -0.5, 0, 0.5, 1].map((t) => [x + s * 1.3 + t * 0.2, 5.28 + d, 0.06 + 0.18 * Math.sqrt(1 - t * t)]), r: [0.02, 0.025, 0.025, 0.025, 0.02], n: 8 })));
    trophies.push({ pts: [P(1.56, 5.2, 0.06), P(1.6, 4.9, 0.1), P(1.66, 4.62, 0.08), P(1.68, 4.42, 0.05)], r: [0.05, 0.09, 0.07, 0], n: 9 }, leaf([P(1.5, 5.02, 0.06), P(1.6, 5.1, 0.12), P(1.74, 5.04, 0.06)], 0.05));
  }
  carve(p, STONE, [...trophies, ...helmet(x, 5.42, 0.3, 0.42)]);
  // fanlight in wrought iron over the oak door
  for (let i = 1; i < 12; i++) {
    const a = (Math.PI * i) / 12;
    p.limb('#26282a', [x + Math.cos(a) * 0.6, 4.05 + Math.sin(a) * 0.6, -0.2], [x + Math.cos(a) * 1.6, 4.05 + Math.sin(a) * 1.6, -0.2], 0.03, 0.03, 3);
  }
  for (const k of [0.6, 1.15]) p.arc('#26282a', x, 4.05, k - 0.03, k + 0.03, -0.24, -0.18, 0, Math.PI, 24);
  p.box(OAK, x - 1.65, x + 1.65, 3.85, 4.1, -0.4, -0.12);
  if (arms) {
    for (const s of [-1, 1]) p.pilaster(TRIM, x + s * 1.15, 0.45, 6.25, 11, 0, 0.3, 0.5);
    p.box(TRIM, x - 1.9, x + 1.9, 11, 11.5, 0, 0.4);
    p.box(TRIM, x - 2.1, x + 2.1, 11.5, 11.75, 0, 0.85);
  }
}

function front(p: Part, len: number, mids: number[]) {
  const doors = PORTALS.map((i): Win => ({ x: mids[i], w: 3.24, lo: 0.2, hi: 5.67, arch: true }));
  const rest = mids.filter((_, i) => !PORTALS.includes(i));
  const cellar = rest.map((x): Win => ({ x, w: 1.4, lo: 0.65, hi: 1.35 }));
  const ground = rest.map((x): Win => ({ x, w: 1.4, lo: 1.9, hi: 2.95 }));
  const low = rest.map((x): Win => ({ x, w: 1.4, lo: 3.55, hi: 5.15 }));
  const main = mids.map((x): Win => ({ x, w: 1.45, lo: 7.6, hi: 11.3 }));
  const top = mids.map((x): Win => ({ x, w: 1.35, lo: 14.1, hi: 15.9 }));
  archWall(p, WALL, 0, len, 0.2, 1.6, [...doors, ...cellar], 0, 0.3);
  archWall(p, WALL, 0, len, 1.6, 3.2, [...doors, ...ground], 0, 0.3);
  archWall(p, WALL, 0, len, 3.2, 6.4, [...doors, ...low], 0, 0.3);
  p.wall(WALL, 0, len, 6.4, 13, main, 0, 0.24);
  p.wall(WALL, 0, len, 13, 18.6, top, 0, 0.24);
  bands(p, WALL, 0, len, 6.9, 14, 0, 0.05, 0.62, main.map((w) => ({ ...w, w: 2, hi: 12.9 })), 0.05);
  bands(p, WALL, 0, len, 0.3, 6.2, 0, 0.12, 0.54, [...doors.map((w) => ({ ...w, w: 6.3, hi: 6.3, arch: false })), ...cellar, ...[...ground, ...low].map((w) => ({ ...w, w: 1.8, lo: w.lo - 0.16, hi: w.hi + 0.2 }))], 0.09);
  p.box(TRIM, 0, len, 6.2, 6.5, 0, 0.3);
  cellar.forEach((w) => {
    p.pane(w, -0.3, '#8d8a80', 2, 0, 0.07, '#363c40');
    lattice(p, '#4b4b47', w.x - w.w / 2, w.x + w.w / 2, w.lo, w.hi, -0.05, 4);
  });
  ground.forEach((w) => {
    p.pane(w, -0.26, '#c3c8c1', 2, 2, 0.08, GLASS);
    p.surround(TRIM, w, 0, 0.2, 0.14, 0.14);
  });
  low.forEach((w) => {
    p.pane(w, -0.26, '#c3c8c1', 2, 0, 0.08, GLASS);
    p.surround(TRIM, w, 0, 0.2, 0.18, 0.18);
    p.prism(TRIM, [[w.x - 0.22, 5.2], [w.x + 0.22, 5.2], [w.x + 0.4, 6.05], [w.x - 0.4, 6.05]], 0, 0.34);
  });
  main.forEach((w, i) => {
    p.pane(w, -0.22, WHITE, 2, 5, 0.08, GLASS);
    p.surround(TRIM, w, 0, 0.2, 0.12, PORTALS.includes(i) ? 0 : 0.2);
    if (i === PORTALS[1]) return;
    // straight or curved heads in turn, a cartouche of shells and leaves on each
    p.box(TRIM, w.x - 0.95, w.x + 0.95, 11.5, 11.8, 0, 0.14);
    if (i % 2) archHood(p, TRIM, w.x, 1.12, 11.75, 0, 0.42, 0.28);
    else p.hood(TRIM, w.x, 1.12, 11.75, 0, 0);
    const y = i % 2 ? 12.3 : 12;
    carve(p, STONE, brokenGable(w.x, y - 0.02, 0.1, 2, 1.05));
    if (!PORTALS.includes(i)) carve(p, STONE, swag(w.x - 0.7, w.x + 0.7, 7.3, 0.08, 0.2, 0.1, 0.24));
  });
  top.forEach((w) => {
    p.pane(w, -0.22, WHITE, 2, 3, 0.08, GLASS);
    p.surround(TRIM, w, 0, 0.18, 0.1, 0.16);
  });
  EDGES.forEach((x) => giant(p, Math.min(len - 0.62, Math.max(0.62, x)), 6.5, 16.6));
  doors.forEach((w, i) => {
    if (i !== 1) p.flat('#2b2c2d', w.x - 1.62, w.x + 1.62, 3.9, 5.67, -0.38);
    portal(p, w.x, i < 2);
    for (const s of [-1, 1]) {
      p.box(OAK, w.x + s * 1.52 - 0.05, w.x + s * 1.52 + 0.05, 0.25, 3.85, -1.8, -0.3, true);
      if (i !== 1) {
        p.box(OAK, s < 0 ? w.x - 1.62 : w.x + 0.02, s < 0 ? w.x - 0.02 : w.x + 1.62, 0.25, 3.9, -0.42, -0.34);
        for (const [y0, y1] of [[0.5, 1.7], [2, 3.5]]) p.box('#9a5630', w.x + s * 0.82 - 0.55, w.x + s * 0.82 + 0.55, y0, y1, -0.34, -0.28);
      }
    }
  });
  p.run([[0, 0], [len, 0]], [[0.3, 16.6], [0.36, 16.65], [0.36, 17], [0.42, 17.05], [0.42, 17.75], [0.75, 17.95], [1, 18.3], [1.05, 18.6], [-0.4, 18.75]], TRIM);
  p.dentils(STONE, 0, len, 17.45, 17.75, 0.42, 0.7, 0.62, 0.3);
  // balustrade with a pedestal over every pilaster
  EDGES.slice(1).forEach((e, i) => p.balustrade(TRIM, EDGES[i] + (i ? 0.45 : 0.9), e - (i < 16 ? 0.45 : 0.9), 18.75, 1.25, 0.1, 0.42, 0.3));
  EDGES.forEach((e) => {
    const x = Math.min(len - 0.45, Math.max(0.45, e));
    p.box(TRIM, x - 0.45, x + 0.45, 18.7, 20.05, -0.15, 0.4, true);
    p.box(STONE, x - 0.52, x + 0.52, 20.05, 20.2, -0.22, 0.47, true);
  });
}

/** plain rows between a and b, no higher than the roof 0.8 m behind them; the wall is split where that height jumps */
function underRoof(p: Part, len: number, a: Pt2, b: Pt2, top: number, plan: Omit<Parameters<typeof plainRows>[2], 'top'>) {
  const n = Math.max(1, Math.round(len));
  const [ux, uz] = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const height = (i: number) => {
    const s = ((i + 0.5) * len) / n;
    const y = roofAt(WINTERPALAIS, a[0] + ux * s + uz * 0.8, a[1] + uz * s - ux * 0.8);
    return y < 0 ? top : Math.min(top, y);
  };
  for (let i = 0; i < n;) {
    const y = height(i);
    let j = i + 1;
    while (j < n && Math.abs(height(j) - y) < 1) j++;
    const [x, w] = [(i * len) / n, ((j - i) * len) / n];
    const q = new Part();
    const gate = plan.gate && plan.gate[0] > x && plan.gate[0] < x + w ? [plan.gate[0] - x, plan.gate[1], plan.gate[2]] as [number, number, number] : undefined;
    plainRows(q, w, { ...plan, gate, top: y, rows: plan.rows.filter((r) => r[1] < y - 0.4) });
    p.add(q, x, 0, 0);
    i = j;
  }
}

export function buildWinterpalais(b: BuildingRecord): Part {
  const p = new Part();
  const o = b.outer;
  const [west, east] = [o[0], o[4]];
  const l = Math.hypot(east[0] - west[0], east[1] - west[1]);
  const mids = EDGES.slice(1).map((e, i) => (e + EDGES[i]) / 2);
  const yards = [...b.holes, FORECOURT];
  p.on(east, west, (q, len) => front(q, len, mids));

  for (let i = 4; i < 21; i++) p.on(o[i + 1], o[i], (q, len) => underRoof(q, len, o[i + 1], o[i], 19.6,
    { wall: PLASTER, sash: WHITE, rows: [[1.6, 4, 1.2], [8, 10.8, 1.25], [13.2, 15.2, 1.15]], bay: 3.8 }));
  p.on(o[0], o[21], (q, len) => q.flat(PLASTER, 0, len, 0.2, 20, 0));

  roof(p, WINTERPALAIS, 17.5, (f: V3[], s) => {
    const x = f.reduce((a, v) => a + v[0], 0) / f.length;
    const z = f.reduce((a, v) => a + v[1], 0) / f.length;
    if (x < 195 && z > 54) return s < 0.1 && f[0][2] > 26 ? SHEET : DECK;
    if (x < 208 && x > 197 && z > 58 && z < 74) return SHEET;
    return s < 0.06 ? undefined : TILE;
  }, SHEET, PLASTER, [o, ...yards]);

  // glazed yard behind the western bays
  p.volume([[180.5, 68.2], [188.9, 71], [197.4, 73.8], [196.4, 80.2], [178.8, 73.2]], 17, 19, 'sky#6d9b97', PLASTER);

  // the orthophoto's grid
  const px = (u: number, v: number): Pt2 => [174 + u / 12.19, 42 + v / 12.19];
  const ry = Math.atan2(-(east[1] - west[1]), east[0] - west[0]);
  for (const [u, v, w, d] of [[397, 188, 1, 0.8], [376, 208, 0.8, 1.5], [360, 230, 2.2, 0.9], [367, 305, 1.1, 1.4], [482, 300, 1, 0.8], [575, 310, 1.9, 1], [589, 337, 1.1, 1.9], [705, 303, 1, 1.6], [731, 335, 1.1, 1], [686, 357, 1, 2.1], [806, 360, 1.1, 0.9], [854, 379, 1.1, 1], [807, 397, 1.1, 1.4], [905, 369, 1.1, 1], [894, 402, 1.2, 2.2], [545, 439, 1.1, 1.3], [614, 458, 1.1, 1.3], [524, 516, 1.1, 1.8], [622, 540, 1.1, 1.3], [592, 587, 1.1, 1.1], [680, 686, 1.7, 1.2], [785, 632, 1, 1.5], [628, 634, 1, 3.4], [598, 715, 1, 3.6], [749, 750, 0.9, 1.3]]) {
    const [x, z] = px(u, v);
    const y = roofAt(WINTERPALAIS, x, z);
    if (y > 0) p.chimney(x, z, y - 0.8, y + 1.9, w, d, ry, '#e9e4d8');
  }
  // roof lights over the western bays
  for (const [u, v] of [[184, 80], [197, 85], [235, 98], [246, 102], [281, 113], [292, 117], [326, 129], [337, 133], [254, 190], [267, 194], [300, 207], [313, 211]]) {
    const [x, z] = px(u, v);
    const y = roofAt(WINTERPALAIS, x, z);
    const back = v > 185 ? -1 : 1;
    const q = new Part();
    q.quad('glass#5d6d75', [-0.4, -0.25, 0.55 * back], [0.4, -0.25, 0.55 * back], [0.4, 0.45, -0.55 * back], [-0.4, 0.45, -0.55 * back]);
    q.quad('glass#5d6d75', [0.4, -0.25, 0.55 * back], [-0.4, -0.25, 0.55 * back], [-0.4, 0.45, -0.55 * back], [0.4, 0.45, -0.55 * back]);
    p.add(q, x, y + 0.15, z, ry + Math.PI);
  }
  const [gx, gz] = px(722, 440);
  dormer(p, gx, roofAt(WINTERPALAIS, gx, gz), gz, ry, 2.2, 1.4, 3, PLASTER, TILE, 1, WHITE);

  const mid = l - mids[8];
  const gate = along(west, east, mid, 0.35);
  const inner = meets(gate, along(west, east, mid, 9), FORECOURT);
  if (Number.isFinite(inner[0])) passage(p, gate, inner, 3.24, 5.67, '#dcd5c6');
  for (const h of yards) {
    court(p, h, (q, len, a, c) => {
      const s = onEdge(a, c, inner);
      underRoof(q, len, a, c, 19, { wall: PLASTER, sash: WHITE, rows: [[1.6, 4, 1.25], [7.6, 10.6, 1.25], [13, 15, 1.15]], bay: 3.4, trim: TRIM, gate: s > 0 ? [s, 3.24, 5.67] : undefined });
    });
    p.volume(h, 0, 0.24, '#b5afa2', null);
  }
  return p;
}
