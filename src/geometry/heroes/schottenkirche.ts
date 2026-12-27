import type { Pt2 } from '../../types';
import { SCHOTTEN } from './edgeRoofs';
import { hoop, romanRing } from './hoop';
import { Part, type V3, type Win } from './iconicKit';
import { frame, roof, scroll } from './palaceKit';
import { Lean, setBack } from './westKit';

/**
 * Schottenkirche, Freyung: nave and choir, the sacristy and the bell tower beside it; the west front is in churchSchotten.ts, chapels and transept in churchSchottenSide.ts.
 * Bell tower from Commons "Wien Innere Stadt Schottenkirche … 031", sacristy from "Freyung Wien 2022-08-08 01". Plan from OpenStreetMap, roofs from the city's
 * LOD2.1 model. The north side is hidden by the abbey and kept plain.
 */
const YELLOW = '#efe0bb';
const FIELD = '#c2a680';
const TRIM = '#ebe7dc';
const SHADE = '#d8d3c6';
const COPPER = 'seam#86b79c';
const DARK = 'seam#4f7a68';
const TILE = 'tile#5f4840';
const SLATS = '#38332e';
const TIMBER = '#5d584f';
const GOLD = 'metal#dcab3c';
const GLASS = '#4a5863';

/** corners north-west, south-west, south-east, north-east */
const SOUTH: Pt2[] = [[-398.5, -650.6], [-398.1, -643.1], [-389.7, -643.5], [-390.1, -650.9]];
const NORTH: Pt2[] = [[-399.7, -670.9], [-399.3, -663.4], [-391.1, -663.7], [-391.5, -671.1]];
const BELL: Pt2[] = [[-340.7, -663.5], [-340.6, -655.1], [-332.3, -655.2], [-332.4, -663.6]];

const slats = (p: Part, w: Win, z: number) => {
  p.pane(w, z - 0.02, SLATS, 1, 0, 0.05, '#1f1d1b');
  for (let y = w.lo + 0.15; y < w.hi - (w.arch ? w.w * 0.2 : 0.1); y += 0.26) p.box(SLATS, w.x - w.w / 2, w.x + w.w / 2, y, y + 0.08, z, z + 0.1);
};

/** framed field of rough plaster */
const field = (p: Part, x0: number, x1: number, y0: number, y1: number, z: number, wins: Win[] = []) => {
  p.wall(FIELD, x0, x1, y0, y1, wins, z + 0.02, 0.05);
};

function dial(p: Part, x: number, y: number, z: number, r: number, plate: string) {
  p.box(plate, x - r * 1.1, x + r * 1.1, y - r * 1.1, y + r * 1.1, z, z + 0.08);
  hoop(p, '#f0eee8', x, y, r * 0.52, r, z + 0.08, z + 0.12, 48, true);
  hoop(p, '#31363a', x, y, r * 0.3, r * 0.52, z + 0.08, z + 0.1, 40, true);
  hoop(p, '#f0eee8', x, y, 0, r * 0.3, z + 0.08, z + 0.12, 32, true);
  romanRing(x, y, z + 0.13, r, (...q) => p.quad('#31363a', ...q));
  for (const [a, l, w] of [[0.35, 0.86, 0.045], [2, 0.56, 0.06]]) {
    const v = (d: number, u: number): V3 => [x + (Math.sin(a) * d + Math.cos(a) * u) * r, y + (Math.cos(a) * d - Math.sin(a) * u) * r, z + 0.18];
    p.quad(GOLD, v(-0.16, -w), v(-0.16, w), v(l * 0.7, w), v(l * 0.7, -w));
    p.tri(GOLD, v(l * 0.7, -w * 1.6), v(l * 0.7, w * 1.6), v(l, 0));
  }
}

/** half-round window in a wide frame */
function lunette(p: Part, x: number, y: number, r: number, z: number, m = TRIM) {
  hoop(p, `glass${GLASS}`, x, y, 0, r, z + 0.04, z + 0.04, 24);
  for (let i = 1; i < 4; i++) {
    const u = -r + (i * r) / 2;
    p.flat('#6b7278', x + u - 0.04, x + u + 0.04, y, y + Math.sqrt(r * r - u * u), z + 0.06);
  }
  p.flat('#6b7278', x - r * 0.86, x + r * 0.86, y + r * 0.48, y + r * 0.48 + 0.08, z + 0.06);
  hoop(p, m, x, y, r, r + 0.36, z, z + 0.16, 24);
  p.box(m, x - r - 0.4, x + r + 0.4, y - 0.3, y, z, z + 0.28);
}

const eaves = (p: Part, len: number, y: number) =>
  p.run([[0, 0], [len, 0]], [[0.04, y - 1], [0.14, y - 0.95], [0.14, y - 0.55], [0.4, y - 0.4], [0.65, y - 0.15], [0.7, y + 0.05], [-0.1, y + 0.1]], TRIM);

/** clerestory: rough fields between strips, a half-round window in each */
function clerestory(p: Part, len: number, n: number, y0: number, y1: number, r: number, sill: number) {
  const w = len / n;
  p.flat(YELLOW, 0, len, y0, y1, 0.02);
  for (let i = 0; i < n; i++) {
    field(p, i * w + 0.45, (i + 1) * w - 0.45, y0, y1 - 1.25, 0.02);
    lunette(p, (i + 0.5) * w, sill, r, 0.06);
  }
  eaves(p, len, y1);
}

function sacristy(p: Part, len: number) {
  const wall = '#efdcb0';
  const xs = [2.6, 6.6, 10.4, 14.6, 20];
  const gate: Win = { x: 14.6, w: 2.7, lo: 0.2, hi: 4.4, arch: true };
  const low = xs.filter((x) => x !== gate.x).map((x): Win => ({ x, w: 1.2, lo: 2.1, hi: 3.9 }));
  const high = xs.flatMap((x): Win[] => (x === gate.x ? [-0.75, 0.75].map((d) => ({ x: x + d, w: 1.1, lo: 6.6, hi: 8.5 })) : [{ x, w: 1.2, lo: 6.6, hi: 8.5 }]));
  p.wall(wall, 0, len, 0.2, 5.3, [...low, gate], 0, 0.35);
  p.wall(wall, 0, len, 5.3, 10.8, high, 0, 0.25);
  p.box(TRIM, 0, len, 5.2, 5.45, 0, 0.12);
  low.forEach((w) => {
    p.pane(w, -0.2, '#e9e4d6', 2, 3, 0.07);
    p.surround(SHADE, w, 0, 0.18, 0.08, 0.14);
    for (let i = 0; i < 5; i++) p.box('#33312d', w.x - 0.5 + i * 0.25 - 0.02, w.x - 0.5 + i * 0.25 + 0.02, w.lo, w.hi, 0.02, 0.05);
  });
  high.forEach((w) => {
    p.pane(w, -0.2, '#e9e4d6', 2, 3, 0.07);
    p.surround(SHADE, w, 0, 0.18, 0.08, 0.14);
    if (Math.abs(w.x - gate.x) > 1) p.hood(SHADE, w.x, 0.95, 8.85, 0, w.x === 10.4 ? 2 : 0, 0.34, 0.35);
  });
  p.pane(gate, -0.3, '#3c332a', 2, 3, 0.1, '#2f2a25');
  p.arc(SHADE, gate.x, gate.hi - gate.w / 2, gate.w / 2, gate.w / 2 + 0.3, 0, 0.16, 0, Math.PI, 10);
  for (const s of [-1, 1]) p.box(SHADE, gate.x + s * 1.85 - 0.3, gate.x + s * 1.85 + 0.3, 0.2, 10.2, 0, 0.12);
  eaves(p, len, 10.9);
  // small gable over the gate
  p.box(wall, gate.x - 1.2, gate.x + 1.2, 10.9, 12.8, -1.2, 0.05);
  p.hood(TRIM, gate.x, 1.35, 12.7, 0.05, 1, 0.4, 0.7);
  for (const s of [-1, 1]) scroll(p, TRIM, gate.x + s * 1.5, 10.95, 12.3, -0.2, 0.3, 0.6);
}

function bellSide(p: Part, len: number) {
  const c = len / 2;
  const pair = (lo: number, hi: number): Win[] => [-0.62, 0.62].map((d) => ({ x: c + d, w: 0.95, lo, hi }));
  const [first, second] = [pair(12.4, 14.4), pair(18.6, 20.8)];
  const high = pair(27.3, 29.4);
  const bell: Win = { x: c, w: 2, lo: 31.7, hi: 35.3, arch: true };
  p.wall(YELLOW, 0, len, 0.2, 16.5, first, 0, 0.25);
  p.wall(YELLOW, 0, len, 16.5, 24.2, second, 0, 0.25);
  p.wall(YELLOW, 0, len, 24.2, 30.5, high, -0.12, 0.35);
  p.wall(YELLOW, 0, len, 30.5, 39.2, [bell], -0.12, 0.35);
  [...first, ...second].forEach((w) => p.pane(w, -0.2, '#6b4a34', 2, 2, 0.06));
  high.forEach((w) => slats(p, w, -0.3));
  for (const [lo, hi] of [[12.4, 14.4], [18.6, 20.8], [27.3, 29.4]]) frame(p, TRIM, c - 1.4, c + 1.4, lo - 0.25, hi + 0.25, lo > 25 ? -0.12 : 0, 0.24, 0.09);
  for (const [y0, y1, z] of [[11.6, 16, 0], [17, 23, 0], [25.6, 30.2, -0.12], [30.9, 37.9, -0.12]]) {
    p.box(SHADE, 1.75, len - 1.75, y1, y1 + 0.12, z, z + 0.14);
    p.box(SHADE, 1.75, len - 1.75, y0, y0 + 0.12, z, z + 0.1);
  }
  for (const x of [0.85, len - 0.85]) {
    p.box(TRIM, x - 0.85, x + 0.85, 0.2, 23.7, 0, 0.18);
    p.box(TRIM, x - 0.95, x + 0.95, 23.3, 23.8, 0, 0.32);
    p.box(TRIM, x - 0.78, x + 0.78, 24.9, 36.9, -0.12, 0.08);
    p.box(TRIM, x - 0.88, x + 0.88, 36.9, 38.3, -0.12, 0.2);
  }
  // louvres under a boarded head, behind the balusters
  slats(p, { ...bell, hi: 34.35, arch: false }, -0.44);
  hoop(p, '#6b4a34', c, 34.3, 0, 1, -0.4, -0.4, 24);
  hoop(p, TRIM, c, 34.3, 0.98, 1.24, -0.12, 0.04, 28);
  for (const s of [-1, 1]) {
    p.box(TRIM, c + s * 1.11 - 0.13, c + s * 1.11 + 0.13, 31.7, 34.3, -0.12, 0.04);
    p.box(TRIM, c + s * 1.18 - 0.22, c + s * 1.18 + 0.22, 34.2, 34.42, -0.12, 0.1);
  }
  p.box(TRIM, c - 0.16, c + 0.16, 35.2, 35.62, -0.12, 0.12);
  p.box(TRIM, c - 1.3, c + 1.3, 31.5, 31.7, -0.12, 0.12);
  p.box(TRIM, c - 1, c + 1, 31.7, 31.84, -0.3, 0.04);
  p.box(TRIM, c - 1, c + 1, 32.44, 32.6, -0.3, 0.06);
  for (let i = 0; i < 6; i++) p.lathe(TRIM, [[0.07, 31.84], [0.05, 31.92], [0.12, 32.1], [0.05, 32.34], [0.07, 32.44]], c + (i - 2.5) * 0.32, -0.12, 10);
  dial(p, c, 36.88, 0.03, 1.17, '#565c5e');
}

export function buildSchottenkirche(): Part {
  const p = new Lean();
  const fronts: Array<[Pt2, Pt2, number]> = [[NORTH[0], SOUTH[1], 0.8], [[-368.9, -645.7], [-356.2, -646.3], 0.1]];
  const main = fronts.reduce((f, [a, b, d]) => setBack(f, [a, b], d, false, 3), SCHOTTEN).filter((f) => f.every((v) => v[2] < 34) && f.some((v) => v[2] < 30) && !f.some((v) => v[2] < 11));
  roof(p, main, 14, (_f, s) => (s > 0.15 ? TILE : undefined), COPPER, YELLOW);

  p.on(SOUTH[2], [-389.9, -645.1], (q, len) => q.flat(YELLOW, 0, len, 0.2, 15, 0));

  // south side
  for (const x of [-382.85, -375.2]) {
    const [z0, z1] = [-645.4, -649.6];
    for (const s of [-1, 1]) {
      const o: V3[] = [[x + s * 0.55, 14, z0], [x + s * 0.55, 14, z1], [x + s * 0.55, 20.3, z1], [x + s * 0.55, 15.9, z0]];
      p.quad(YELLOW, ...((s > 0 ? o : [...o].reverse()) as [V3, V3, V3, V3]));
    }
    p.quad(COPPER, [x - 0.65, 15.95, z0], [x + 0.65, 15.95, z0], [x + 0.65, 20.4, z1], [x - 0.65, 20.4, z1]);
  }
  p.on([-389.9, -648.95], [-369, -649.9], (q, len) => clerestory(q, len, 3, 14.2, 22.4, 1.75, 16.2));
  p.on([-369.1, -649.9], [-368.7, -645.6], (q, len) => {
    q.flat(YELLOW, 0, len, 14, 22.3, 0);
    field(q, 0.7, len - 1, 15, 20.6, 0);
    eaves(q, len, 22.3);
  });
  p.on([-356.1, -646.3], [-356, -653.3], (q, len) => {
    q.flat(YELLOW, 0, len, 10, 22.2, 0);
    field(q, 1.2, len - 0.6, 15.2, 20.4, 0);
    eaves(q, len, 22.3);
  });
  p.on([-356, -653.25], [-343.5, -653.35], (q, len) => clerestory(q, len, 2, 14.6, 20.1, 1.6, 15.9));
  p.on([-343.6, -653.3], [-344.2, -665.2], (q, len) => {
    q.flat(YELLOW, 0, len, 10, 20.1, 0.02);
    field(q, 1.2, len - 1.2, 15.5, 18.6, 0.02);
    eaves(q, len, 20.1);
  });
  p.on([-391.2, -671.2], [-391.4, -669.9], (q, len) => q.flat(YELLOW, 0, len, 0.2, 15, 0));
  p.on([-343.9, -665.1], [-356.9, -664.7], (q, len) => clerestory(q, len, 2, 14.5, 20, 1.6, 15.9));
  p.on([-356.9, -672], [-399.5, -670.9], (q, len) => q.flat(YELLOW, 0, len - 8, 0.2, 14.4, 0));
  p.on([-344.6, -672], [-357, -671.6], (q, len) => q.flat(YELLOW, 0, len, 0.2, 13.9, 0));

  // sacristy with the way into the abbey
  const [a, b]: Pt2[] = [[-356.2, -647], [-334, -647.4]];
  p.on(a, b, sacristy);
  p.up(TILE, [-356.2, 10.95, -646.7], [-334, 10.95, -647.1], [-334, 16.2, -655.2]);
  p.up(TILE, [-356.2, 10.95, -646.7], [-334, 16.2, -655.2], [-343.6, 15.3, -653.4]);
  p.up(TILE, [-356.2, 10.95, -646.7], [-343.6, 15.3, -653.4], [-356.1, 15.3, -653.3]);
  p.up(TILE, [-343.6, 15.3, -653.4], [-334, 16.2, -655.2], [-343.8, 16.2, -663.4]);
  p.up(TILE, [-334, 16.2, -655.2], [-340.6, 16.2, -663.5], [-343.8, 16.2, -663.4]);
  p.on(b, [-334.1, -655.2], (q, len) => q.quad(YELLOW, [0, 0.2, 0], [len, 0.2, 0], [len, 16.1, 0], [0, 10.9, 0]));
  p.chimney(-343.2, -652.6, 14, 17.4, 0.8, 0.8, 0, TRIM);

  // bell tower
  BELL.forEach((u, i) => p.on(u, BELL[(i + 1) % 4], bellSide));
  p.run(BELL, [[0.05, 23.8], [0.3, 23.95], [0.55, 24.35], [0.55, 24.6], [-0.1, 24.95]], TRIM, true);
  p.run(BELL, [[0, 38.2], [0.25, 38.35], [0.35, 38.8], [0.85, 39.1], [0.9, 39.3], [-0.6, 39.5]], [TRIM, TRIM, TRIM, TRIM, DARK], true);
  const [cx, cz] = [-336.5, -659.35];
  const eight = (m: string, o: Pt2[]) => p.lathe(m, o, cx, cz, 8, Math.PI / 8, Math.PI * 2.125);
  p.volume([...BELL], 39.3, 39.45, DARK, null);
  eight(COPPER, [[3.75, 39.4], [4.1, 39.62], [4.35, 40.1], [4.42, 40.65], [4.3, 41.25], [3.95, 41.8], [3.4, 42.25], [2.75, 42.55]]);
  eight(DARK, [[2.9, 42.5], [2.85, 42.75], [2.35, 42.85]]);
  eight(TIMBER, [[2.3, 42.8], [2.3, 44.75], [3.2, 45.05]]);
  eight(COPPER, [[3.25, 45.02], [3.25, 45.14], [2.55, 45.5], [2.1, 45.95]]);
  eight(COPPER, [[2, 45.9], [2.2, 46.15], [2.3, 46.55], [2.22, 47], [1.95, 47.4], [1.45, 47.75], [0.7, 47.95], [0.34, 48.05]]);
  p.lathe(DARK, [[0.34, 48], [0.5, 48.1], [0.5, 48.22], [0.2, 48.32], [0.14, 48.75]], cx, cz, 12);
  for (let i = 0; i < 8; i++) {
    const corner = (k: number): Pt2 => [cx + Math.sin((k * Math.PI) / 4 - Math.PI / 8) * 2.3, cz + Math.cos((k * Math.PI) / 4 - Math.PI / 8) * 2.3];
    p.on(corner(i), corner(i + 1), (q, len) => {
      hoop(q, '#191816', len / 2, 43.95, 0, 0.36, 0.03, 0.03, 24, true);
      hoop(q, SLATS, len / 2, 43.95, 0.36, 0.44, 0, 0.06, 24, true);
      q.box(DARK, 0, len, 43.1, 43.22, 0, 0.1);
    });
  }
  Part.prototype.ball.call(p, GOLD, [cx, 49.4, cz], 0.68, 18);
  p.box(GOLD, cx - 0.09, cx + 0.09, 50, 53.6, cz - 0.09, cz + 0.09, true);
  for (const [y, w] of [[52.4, 0.75], [51.5, 1.05]]) p.box(GOLD, cx - w, cx + w, y, y + 0.17, cz - 0.08, cz + 0.08, true);
  return p;
}
