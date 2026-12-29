import type { Kit, Opening, Tint, V2, V3 } from './churchKit';
import { band, cornice, dormer, lean, outline, rect } from './churchKit';

const BLUE = 'joint:#c0c6d8';
const PAINT = '#a8afbe';
const WHITE = '#efede6';
const LIME = '#f1f0ea';
const GREY = '#9a9fa8';
const CREAM = '#e6dcc4';
/** the portal is a paler, greyer white than the gable (photographs beside the same wall) */
const PORTAL = '#dedbd2';
const TRIM = '#d3cec2';
const STATUE = '#d8cfbb';
const TILE = 'tile:#7c4a3a';
const TILE_RED = 'tile:#a8553c';
const SLATS = '#38302c';
const GLASS = 'glass:#39465c';
const BAR = '#2f3a4c';
const COPPER = 'sheet:#8cc0a8';
const RIB = '#76a892';
const GOLD = 'gilt:#e8b840';
const LEAD = '#8a939b';

/** scratched spiral of two and a half turns */
function spiral(k: Kit, x: number, y: number, r: number, a0: number) {
  const N = 40;
  const at = (i: number, e: number): V3 => { const u = i / N, a = a0 + u * 5 * Math.PI, q = r * (1 - 0.88 * u) + e * r * 0.055; return [x + Math.cos(a) * q, y + Math.sin(a) * q, 0.045]; };
  for (let i = 0; i < N; i++) k.quad(LIME, at(i, -1), at(i, 1), at(i + 1, 1), at(i + 1, -1));
}
/** painted scrollwork band around an opening, between b0 and b1 outside its edge */
function painted(k: Kit, o: Opening, b0: number, b1: number) {
  k.surround(PAINT, { ...o, x: o.x, y: o.y - (o.top === 'oval' ? 0 : b0) }, b1, 0, 0.03, true);
  const m = outline(o, (b0 + b1) / 2);
  const w = b1 - b0;
  const at = (p: V2, t: number, v: number, a: number): V2 => [p[0] + Math.cos(a) * t - Math.sin(a) * v, p[1] + Math.sin(a) * t + Math.cos(a) * v];
  let left = 0;
  m.forEach((p, i) => {
    const q = m[(i + 1) % m.length];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (; left < l; left += 0.62) {
      const [x, y] = [p[0] + ((q[0] - p[0]) * left) / l, p[1] + ((q[1] - p[1]) * left) / l];
      const a = Math.atan2(q[1] - p[1], q[0] - p[0]);
      spiral(k, x, y, w * 0.44, a);
      for (const s of [-1, 1]) for (const [u, h] of [[0.09, 0.2], [0.05, 0.32]]) k.sheet(LIME, ([[-u, 0.5 - h], [u, 0.5 - h], [u, 0.5], [-u, 0.5]] as V2[]).map(([c, v]): V2 => at(p, left + 0.31 + c, s * v * w, a)), [], 0.04);
    }
    left -= l;
  });
}
/** pointed window with a stone frame, trefoil head and painted border */
function lancet(k: Kit, x: number, y: number, w: number, h: number): Opening {
  const o: Opening = { x, y, w, h, top: 'gothic', fill: GLASS, bars: [2, Math.round(h / 0.85)], bar: BAR, deep: 0.4 };
  painted(k, o, 0.3, 0.8);
  k.surround(CREAM, o, 0.3, 0, 0.12, true);
  // tracery filling the head around a round-arched light with cusps
  const foot = y + h - w * 0.92;
  const arch = outline(o).slice(2).filter((p) => p[1] > foot);
  const light = outline({ x, y, w: w * 0.56, h: h - w * 0.26, top: 'round' }).slice(2).reverse();
  k.sheet(CREAM, [[x + w / 2, foot], ...arch, [x - w / 2, foot], [x - w * 0.28, foot], ...light, [x + w * 0.28, foot]], [], -0.22);
  for (const s of [-1, 1]) k.arc(CREAM, x + s * w * 0.29, foot + w * 0.22, 0, w * 0.1, -0.35, -0.2, 0, 2 * Math.PI, 8);
  return o;
}

/** smooth line through the points, four steps to a span */
const curve = (p: V2[]): V2[] => p.flatMap((b, i) => {
  if (i + 1 === p.length) return [b];
  const [a, c, d] = [p[Math.max(0, i - 1)], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
  return [0, 0.25, 0.5, 0.75].map((t): V2 => [0, 1].map((k) => b[k] + 0.5 * t * (c[k] - a[k] + t * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k] + t * (3 * (b[k] - c[k]) + d[k] - a[k])))) as V2);
});

/** raised border w wide along the inside of an outline running upward */
function rim(k: Kit, p: V2[], w: number) {
  const n = p.map((_, i): V2 => { const [a, b] = [p[Math.max(0, i - 1)], p[Math.min(p.length - 1, i + 1)]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, (a[0] - b[0]) / l]; });
  const at = (i: number, e: number, z: number): V3 => [p[i][0] + n[i][0] * e, p[i][1] + n[i][1] * e, z];
  k.smooth(() => {
    for (let i = 0; i + 1 < p.length; i++) {
      const j = i + 1;
      k.quad(CREAM, at(i, -w, 0.09), at(i, 0.03, 0.09), at(j, 0.03, 0.09), at(j, -w, 0.09));
      k.quad(CREAM, at(i, 0.03, 0.09), at(i, 0.03, -0.9), at(j, 0.03, -0.9), at(j, 0.03, 0.09));
      k.quad(CREAM, at(j, -w, 0.09), at(j, -w, 0), at(i, -w, 0), at(i, -w, 0.09));
    }
  });
}

function gable(k: Kit) {
  const low = curve([[7.6, 21.5], [7.5, 22], [7.05, 22.4], [6.4, 22.45], [6.05, 22.8], [6, 23.4], [5.1, 23.5], [5, 24], [4.6, 24.4], [4.15, 24.75], [4, 25.2], [4, 25.7]]);
  const top: V2[] = [...curve([[3.2, 26.05], [3.2, 26.3], [2.98, 26.62], [3.1, 26.98], [3.13, 27.25], [2.8, 27.36]]), ...curve([[2.76, 27.42], [2.77, 27.8], [2.52, 28.07], [2.1, 28.4], [1.88, 28.9]]), [1.88, 29.1], [1.2, 29.1], ...curve([[1.18, 29.3], [1.1, 29.65], [0.94, 30.05], [0.86, 30.35], [0.6, 30.5]]), [0.5, 30.6]];
  for (const p of [low, top]) k.slab(WHITE, [...p, ...[...p].reverse().map(([x, y]): V2 => [-x, y])], -0.9, 0, true);
  k.mould(CREAM, [[-4.3, -0.9], [-4.3, 0], [4.3, 0], [4.3, -0.9]], cornice(0.3, 25.65, 26.05));
  k.deck(LEAD, rect(-4.4, 4.4, -0.9, 0.2), 26.04);
  k.both(() => {
    rim(k, low, 0.2);
    rim(k, top, 0.14);
    for (const [x, y, r] of [[6.85, 21.95, 0.42], [5.4, 23, 0.3], [4.45, 23.9, 0.32], [2.78, 26.42, 0.34], [2.36, 27.68, 0.4], [0.78, 29.12, 0.4], [0.72, 30.36, 0.12]]) k.scroll(CREAM, x, y, r, -0.05, 0.12);
    k.box(CREAM, 5.1, 5.85, 23.4, 24, -0.6, 0.1);
    k.obelisk(STATUE, 5.47, 24, -0.25, 2, 0.4);
    // pedestals of the obelisks run down as strips with a knot of scrolls
    k.box(CREAM, 1.33, 1.87, 27.9, 28.95, -0.5, 0.08);
    k.box(CREAM, 1.25, 1.95, 28.95, 29.12, -0.6, 0.14);
    for (const [x, y] of [[1.52, 28], [1.7, 28.18], [1.6, 27.86]]) k.volute(CREAM, x, y, 0.11, 0, 0.14, 1, 1.5);
    k.obelisk(STATUE, 1.6, 29.12, -0.22, 1.95, 0.4);
    const o: Opening = { x: 1.5, y: 22.1, w: 1.15, h: 2.5, top: 'gothic', fill: SLATS, bars: [1, 7], bar: '#6a5d50', deep: 0.35 };
    k.surround(GREY, o, 0.62, 0, 0.03);
    k.surround(CREAM, o, 0.2, 0, 0.1);
    k.sheet(SLATS, outline(o), [], 0.02);
    for (let y = 22.3; y < 24.1; y += 0.32) k.box('#7a6c5e', 0.95, 2.05, y, y + 0.07, 0.02, 0.07);
  });
  k.arc(CREAM, 0, 27.55, 0.5, 0.66, 0, 0.12, 0, 2 * Math.PI);
  k.arc('#d9d3c4', 0, 27.55, 0, 0.5, 0, 0.03, 0, 2 * Math.PI);
  k.ball(CREAM, [0, 30.36, 0], [0.2, 0.2, 0.14], 14);
  // pedestals of the statues
  k.box(CREAM, -0.72, 0.72, 30.6, 30.95, -0.6, 0.15);
  for (const s of [-1, 1]) {
    k.box(CREAM, s * 3.55 - 0.3, s * 3.55 + 0.3, 26, 26.85, -0.65, -0.05);
    k.box(CREAM, s * 3.55 - 0.36, s * 3.55 + 0.36, 26.85, 26.96, -0.71, 0.01);
  }
  for (const s of [-1, 1]) {
    k.box(CREAM, s * 7.95 - 0.38, s * 7.95 + 0.38, 21.4, 22.1, -0.75, 0.05);
  }
}

function portal(k: Kit) {
  const [w, d] = [3.05, 1.95];
  k.box('#b9b2a4', -w - 0.4, w + 0.4, 0.2, 0.36, 0, d + 0.9);
  const door: Opening = { x: 0, y: 0.35, w: 2.7, h: 4.4, top: 'round', fill: '#241f1a', deep: 1.1 };
  k.at(0, 0, d, 0, () => {
    k.wall(PORTAL, -w, w, 0.3, 5.5, 0, [door]);
    k.surround(TRIM, door, 0.36, 0, 0.16, true);
    k.box(TRIM, -1.8, -1.3, 3.1, 3.35, -0.2, 0.22);
    k.box(TRIM, 1.3, 1.8, 3.1, 3.35, -0.2, 0.22);
    k.slab(TRIM, [[-0.28, 4.6], [0.28, 4.6], [0.4, 5.5], [-0.4, 5.5]], 0, 0.42);
    for (const s of [-1, 1]) {
      k.box('#3a332c', s * 1.05 - 0.28, s * 1.05 + 0.28, 0.35, 3.3, -1.1, -0.4);
      k.pilaster(PORTAL, s * 2.5, 0.35, 5.2, 0.72, 0, 0.24, 'tuscan');
    }
  });
  const p: V2[] = [[-w, 0], [-w, d], [w, d], [w, 0]];
  for (const x of [-w, w]) k.at(x, 0, d / 2, x < 0 ? -Math.PI / 2 : Math.PI / 2, () => k.wall(PORTAL, -d / 2, d / 2, 0.3, 5.5, 0, []));
  k.mould(PORTAL, p, [[0.26, 5.2], [0.26, 5.4], [0.32, 5.45], [0.2, 5.5], [0.2, 5.85]]);
  k.edges(p, false, (l) => { for (let x = -l / 2 + 0.2; x < l / 2; x += 0.95) for (const e of [-0.1, 0.05]) k.box(PORTAL, x + e, x + e + 0.09, 5.48, 5.8, 0.2, 0.28); });
  k.mould(PORTAL, p, cornice(0.55, 5.85, 6.25));
  k.deck(COPPER, [[-w - 0.55, -0.1], [-w - 0.55, d + 0.55], [w + 0.55, d + 0.55], [w + 0.55, -0.1]], 6.27);
  k.pediment(PORTAL, PORTAL, -w - 0.5, w + 0.5, 6.25, 1.5, d + 0.05, d + 0.6, 0.2);
  for (const s of [-1, 1]) {
    k.roof(COPPER, [[s * (w + 0.7), 6.42, d + 0.68], [0, 7.98, d + 0.68], [0, 7.98, 0], [s * (w + 0.7), 6.42, 0]]);
    k.box(PORTAL, s * 2.75 - 0.24, s * 2.75 + 0.24, 6.3, 6.95, d - 0.4, d + 0.2);
  }
  k.box(PORTAL, -0.75, 0.75, 7.8, 8.25, d - 0.6, d + 0.35);
}

function front(k: Kit) {
  const [L, R, U] = [-8.65, 9.25, 8.45];
  const rose: Opening = { x: 0, y: 10.3, w: 2.6, h: 2.6, top: 'oval', fill: GLASS, deep: 0.4 };
  painted(k, rose, 0.32, 0.92);
  k.surround(CREAM, rose, 0.32, 0, 0.14);
  k.arc(BAR, 0, 11.6, 0.6, 0.68, -0.4, -0.32, 0, 2 * Math.PI, 14);
  for (let i = 0; i < 8; i++) { const a = (i / 8 + 1 / 16) * 2 * Math.PI; k.limb(BAR, [Math.cos(a) * 0.65, 11.6 + Math.sin(a) * 0.65, -0.36], [Math.cos(a) * 1.3, 11.6 + Math.sin(a) * 1.3, -0.36], 0.04, 0.04, 4); }
  const holes: Opening[] = [rose, lancet(k, 0, 14.75, 1.8, 4.2), lancet(k, -3.65, 10.15, 1.8, 4.4), lancet(k, 3.65, 10.15, 1.8, 4.4)];
  for (const s of [-1, 1]) {
    const x = s * 3.75;
    const n: Opening = { x, y: 7, w: 1.25, h: 2.6, top: 'round', fill: '#7d8494', deep: 0.5 };
    const w: Opening = { x: s * 3.95, y: 2.9, w: 1.3, h: 2.35, top: 'seg', fill: '#3a3a3c', bars: [4, 6], bar: '#6e6f70', deep: 0.3 };
    holes.push(n, w);
    k.surround(GREY, n, 0.22, 0, 0.03);
    k.surround(CREAM, w, 0.26, 0, 0.16, true);
    k.box(CREAM, w.x - 0.95, w.x + 0.95, 5.35, 5.5, 0, 0.26);
    for (let i = 0; i < 9; i++) { const a = (i / 8) * Math.PI; k.limb('#e9e3d3', [x, 8.95, -0.38], [x + Math.cos(a) * 0.6, 8.95 + Math.sin(a) * 0.62, -0.06], 0.03, 0.15, 10); }
    k.box(CREAM, x - 0.55, x + 0.55, 6.95, 7.16, -0.45, 0.3);
  }
  k.sheet(BLUE, [[-U, 0.2], [U, 0.2], [U, 21], [-U, 21]], holes.map((o) => outline(o)), 0);
  holes.forEach((o) => k.inset(GREY, o, 0));
  k.sheet(BLUE, [[U, 0.2], [R, 0.2], [R, 13.2], [U, 13.2]], [], 0);
  k.sheet(BLUE, [[L, 0.2], [-U, 0.2], [-U, 13.2], [L, 13.2]], [], 0);
  for (const [a, b] of [[L - 0.15, -5.7], [5.6, R + 0.3]]) k.mould(CREAM, [[a, 0], [b, 0]], cornice(0.45, 13.2, 13.75));
  k.box(CREAM, U, R, 13.2, 13.7, -1, 0);
  k.box(GREY, L, R, 6.7, 6.9, 0, 0.12);
  k.box('#8d8678', L, R, 0.2, 0.9, 0, 0.12);
  k.box('#dfe0de', 5.2, 8, 1, 2.5, 0, 0.12);
  for (const x of [5.4, 6.7]) for (let i = 0; i < 4; i++) k.box(['#c9b68a', '#8aa0b8', '#d9d4c6', '#b8785c'][i], x + (i % 2) * 0.55, x + (i % 2) * 0.55 + 0.45, i < 2 ? 1.15 : 1.8, i < 2 ? 1.7 : 2.35, 0.12, 0.14);
  // sides of the front block above the aisles
  for (const s of [-1, 1]) k.at(s * U, 0, -0.75, (s * Math.PI) / 2, () => k.wall(BLUE, -0.75, 0.75, 13, 21, 0, []));
  k.mould(CREAM, [[-U, -1.5], [-U, 0], [U, 0], [U, -1.5]], cornice(0.4, 21, 21.5));
  k.deck(LEAD, rect(-U, U, -1.5, 0), 21.45);
  k.at(0, 0, -1.5, Math.PI, () => k.wall(WHITE, -U, U, 13, 21.5, 0, []));
  gable(k);
  portal(k);
}

/** alternating grey corner stones at x, on faces meeting there */
const quoins = (k: Kit, x: number, y0: number, y1: number, z = 0) => {
  for (let y = y0, i = 0; y < y1 - 0.3; y += 0.62, i++) k.box(GREY, x < 0 ? x : x - (i % 2 ? 0.75 : 0.48), x < 0 ? x + (i % 2 ? 0.75 : 0.48) : x, y, y + 0.56, z, z + 0.04);
};

function turret(k: Kit, x: number, z: number, low: number) {
  k.at(x, 0, z, 0, () => {
    const a = 2.05;
    k.edges(rect(-a, a, -a, a), true, () => {
      const o: Opening = { x: 0, y: 22.7, w: 1, h: 1.95, top: 'round', fill: SLATS, deep: 0.35 };
      k.wall(WHITE, -a, a, low, 25.4, 0, [o]);
      k.surround(GREY, o, 0.2, 0, 0.05);
      quoins(k, -a, low, 21.2);
      quoins(k, a, low, 21.2);
      quoins(k, -a, 21.8, 25.2);
      quoins(k, a, 21.8, 25.2);
      for (let y = low + 1; y < 20.6; y += 1.9) if (y > 14) {
        k.box(GREY, -0.42, 0.42, y - 0.12, y + 0.95, 0, 0.05);
        k.box(SLATS, -0.24, 0.24, y + 0.08, y + 0.72, 0.05, 0.07);
      }
    });
    k.mould(GREY, rect(-a, a, -a, a), cornice(0.28, 21.2, 21.7), true);
    k.mould('#5e5148', rect(-a, a, -a, a), cornice(0.5, 25.2, 25.75), true);
    const e = 2.6;
    const P: V2[] = [[e, 25.7], [1.75, 27.2], [0.95, 30.2], [0.06, 33.4]];
    for (let j = 0; j < 3; j++) k.ring(4, 0, (i) => {
      const [[r, y], [q, v]] = [P[j], P[j + 1]];
      k.quad(i % 2 ? TILE : TILE_RED, [-r, y, r], [r, y, r], [q, v, q], [-q, v, q]);
      k.limb('#b5604a', [r, y, r], [q, v, q], 0.09, 0.08, 4);
    });
    k.limb(RIB, [0, 33.2, 0], [0, 34.4, 0], 0.06, 0.05, 5);
    k.ball(RIB, [0, 34.5, 0], 0.22, 7);
  });
}

function nave(k: Kit) {
  const [zf, zb, E, T] = [26.6, -23.6, 20.8, 31.8];
  const X = 7.1;
  const beams = [22, 15.2, 8.9, -2, -9.4, -19.2];
  for (const s of [-1, 1]) {
    const x = s > 0 ? X : 6.3;
    k.at(s * x, 0, 0, (s * Math.PI) / 2, () => {
      const u = (z: number) => -s * z;
      const [a, b] = [u(zf), u(zb)].sort((p, q) => p - q);
      const holes = [18.5, 12, -5.6, -14.3].map((z): Opening => ({ x: u(z), y: 15.2, w: 3.2, h: 1.9, top: 'round', fill: GLASS, bars: [4, 3], bar: BAR }));
      k.wall(WHITE, a, b, 13.8, E, 0, holes);
      for (const o of holes) k.surround(GREY, o, 0.32, 0, 0.05, true);
      for (const z of [22, 8.5, 1, -10, -21.5]) k.arc(GREY, u(z), 19.4, 0.2, 0.4, 0, 0.05, 0, 2 * Math.PI, 10);
      k.mould(GREY, [[a, 0], [b, 0]], cornice(0.5, E - 0.5, E + 0.05));
      for (const z of beams) if (Math.abs(z - 4) > 3) {
        k.at(u(z), 0, 0, Math.PI / 2, () => k.slab(WHITE, [[-1.9, 14], [0, 14], [0, 20.3], [-1.9, 17.2]], -0.45, 0.45, true));
        k.quad(TILE, [u(z) - 0.6, 17.15, 2.05], [u(z) + 0.6, 17.15, 2.05], [u(z) + 0.6, 20.5, 0], [u(z) - 0.6, 20.5, 0]);
        k.pediment(GREY, WHITE, u(z) - 0.6, u(z) + 0.6, 17, 0.9, 1.9, 2.05, 0.1);
      }
    });
  }
  // choir end
  const apse: V2[] = [[X, zb], [2.6, -28.2], [-1.9, -28.2], [-6.3, zb]];
  k.edges(apse, false, (l) => k.wall(WHITE, -l / 2, l / 2, 0.2, E, 0, [lancet(k, 0, 9.4, 1.5, 7)]));
  k.mould(GREY, apse, cornice(0.5, E - 0.5, E + 0.05));
  const ridge: V3 = [0.6, T, -22.4];
  k.roof(TILE, [[X + 0.5, E, zf], [X + 0.5, E, zb - 0.2], ridge, [0.6, T, zf]]);
  k.roof(TILE, [[-6.8, E, zf], [-6.8, E, zb - 0.2], ridge, [0.6, T, zf]]);
  const e: V2[] = [[X + 0.5, zb - 0.2], [2.8, -28.7], [-2.1, -28.7], [-6.8, zb - 0.2]];
  e.forEach((p, i) => {
    if (i < 3) k.roof(TILE, [[p[0], E, p[1]], [e[i + 1][0], E, e[i + 1][1]], ridge]);
    k.ridge('#a0573f', [p[0], E, p[1]], ridge, 0.13);
  });
  k.ridge('#a0573f', [0.6, T, zf], ridge, 0.17);
  k.at(0.6, 0, zf, 0, () => k.sheet(WHITE, [[-7.3, E], [6.9, E], [0, T - 0.05]], [], 0));
  for (const s of [-1, 1]) for (const [z, y] of [[20, 24], [11, 27], [-4, 24], [-12, 27], [-18, 24]]) k.at(0.6 + s * ((T - y) * (s > 0 ? 0.635 : 0.67)), y, z, (s * Math.PI) / 2, () => dormer(k, '#8d6a5c', TILE, 0.6, 0.5, 0.8));
}

function aisles(k: Kit) {
  const [z0, z1] = [-25.8, 26.6];
  // Weihburggasse: windows and blind niches over a string course, side door under the turret
  const street: V2[] = [[9.8, z1], [9.8, z0], [6.8, -28.6]];
  k.at(9.8, 0, 0, Math.PI / 2, () => {
    const holes: Opening[] = [];
    const niche = (z: number, h = 2.7, fill: Tint = '#c3c6c9') => {
      const o: Opening = { x: -z, y: 7.4, w: 1.05, h, top: 'round', fill, deep: 0.35 };
      holes.push(o);
      k.surround(GREY, o, 0.24, 0, 0.04, true);
    };
    for (const z of [22.4, 14.4, 6.9, -4, -12.5, -20]) niche(z);
    for (const [z, w, h] of [[10.6, 1.35, 4.2], [0.6, 1.6, 4.7], [-8.2, 1.8, 5], [-16.3, 1.8, 5], [-23.4, 1.4, 4.6]]) holes.push(lancet(k, -z, 7.6, w, h));
    const lune: Opening = { x: -18.4, y: 8.6, w: 2.6, h: 1.4, top: 'round', fill: GLASS, bars: [4, 2], bar: BAR };
    k.surround(GREY, lune, 0.26, 0, 0.04, true);
    holes.push(lune);
    const door: Opening = { x: 1.2, y: 0.3, w: 1.6, h: 3.1, top: 'round', fill: '#3a2c22', deep: 0.5 };
    holes.push(door);
    k.wall(WHITE, -z1, -z0, 0.2, 13.7, 0, holes);
    k.surround('#8f8777', door, 0.3, 0, 0.2, true);
    for (const s of [-1, 1]) k.pilaster('#8f8777', 1.2 + s * 1.35, 0.3, 4, 0.4, 0, 0.26);
    k.box('#8f8777', -0.55, 2.95, 4, 4.4, 0, 0.36);
    k.pediment('#8f8777', '#a59c8a', -0.7, 3.1, 4.4, 0.95, 0.05, 0.5, 0.16);
    k.box(GREY, -z1, -z0, 0.2, 0.9, 0, 0.1);
    k.mould(GREY, [[-z1, 0], [-z0, 0]], band(0.12, 6.7, 6.95));
    for (let y = 1.6; y < 13; y += 1.95) {
      k.box(GREY, -4.6, -3.7, y - 0.14, y + 0.95, 0, 0.04);
      k.box(SLATS, -4.4, -3.9, y + 0.06, y + 0.72, 0.04, 0.06);
    }
    quoins(k, -z0, 0.9, 13.4);
    k.limb('#6d6a66', [-8.8, 0.3, 0.1], [-8.8, 13.6, 0.1], 0.07, 0.07, 5);
  });
  k.edges([[9.8, z0], [6.8, -28.6], [2.6, -28.6]], false, (l) => {
    k.wall(WHITE, -l / 2, l / 2, 0.2, 13.7, 0, [{ x: 0, y: 7.4, w: 1.05, h: 2.7, top: 'round', fill: '#c3c6c9', deep: 0.35 }]);
    k.box(GREY, -l / 2, l / 2, 6.7, 6.95, 0, 0.12);
    quoins(k, -l / 2, 0.9, 13.4);
    quoins(k, l / 2, 0.9, 13.4);
  });
  k.mould('#6a6663', [...street, [2.6, -28.6]], cornice(0.6, 13.4, 14.1));
  k.deck('sheet:#c9ccca', [[6.8, z1], [10.2, z1], [10.2, -26], [6.9, -28.9], [-3.6, -28.9], [-7.6, -24.6], [-7.6, -20], [0, -20], [6.8, -20]], 14.08);
  // cloister side
  k.at(-8.2, 0, 0, -Math.PI / 2, () => {
    const holes = [-20, -12, -4, 11, 19].map((x): Opening => ({ x, y: 8, w: 1.4, h: 3.6, top: 'round', fill: GLASS, bars: [2, 4], bar: BAR }));
    k.wall(WHITE, z0, z1, 0.2, 13.8, 0, holes);
    for (const o of holes) k.surround(GREY, o, 0.24, 0, 0.05, true);
    k.mould(GREY, [[z0, 0], [z1, 0]], cornice(0.35, 13.5, 14));
  });
  k.deck('sheet:#7f8c99', [[-8.5, z1], [-6.2, z1], [-6.2, -24], [-8.5, -25.8]], 14.02);
  k.edges([[-3, -28.6], [-8.2, -25.8]], false, (l) => k.wall(WHITE, -l / 2, l / 2, 0.2, 14, 0, []));
}

function tower(k: Kit) {
  k.at(0, 0, -33.9, 0, () => {
    const [a, d] = [3.35, 3.2];
    const sq = rect(-a, a, -d, d);
    k.edges(sq, true, (l) => {
      const h = l / 2;
      const twin = [-0.72, 0.72].map((x): Opening => ({ x, y: 38.6, w: 0.95, h: 3, top: 'round', fill: SLATS, deep: 0.5 }));
      const tall: Opening = { x: 0, y: 21, w: 1.1, h: 3.4, top: 'round', fill: '#c3c6c9', deep: 0.3 };
      k.wall(WHITE, -h, h, 0.2, 44.4, 0, [...twin, tall]);
      k.surround(GREY, tall, 0.26, 0, 0.05);
      k.arc(GREY, 0, 40.6, 1.72, 2.05, 0, 0.05, 0, Math.PI, 14);
      for (const s of [-1, 1]) k.box(GREY, s * 1.885 - 0.165, s * 1.885 + 0.165, 38.3, 40.6, 0, 0.05);
      k.arc(CREAM, 0, 40.6, 1.3, 1.72, 0, 0.07, 0, Math.PI, 14);
      k.sheet(CREAM, [[-1.3, 41.62], [1.3, 41.62], [0.9, 41.65], [0, 41.95], [-0.9, 41.65]], [], 0.05);
      for (const s of [-1, 1]) k.box(CREAM, s * 1.46 - 0.26, s * 1.46 + 0.26, 38.4, 40.6, 0, 0.07);
      for (const o of twin) {
        k.surround(CREAM, o, 0.24, 0, 0.08);
        for (let y = 38.8; y < 41; y += 0.36) k.box('#6f6256', o.x - 0.47, o.x + 0.47, y, y + 0.08, -0.45, -0.3);
      }
      // quatrefoil lights
      for (const y of [29.6, 34.6]) {
        k.slab(CREAM, [[0, y - 0.95], [0.75, y], [0, y + 0.95], [-0.75, y]], 0, 0.05);
        for (const [x, v] of [[0.2, 0], [-0.2, 0], [0, 0.24], [0, -0.24]]) k.arc(SLATS, x, y + v, 0, 0.2, 0.05, 0.07, 0, 2 * Math.PI, 7);
      }
      quoins(k, -h, 1.4, 14);
      quoins(k, h, 1.4, 14);
    });
    k.mould(GREY, sq, [[0.25, 0.2], [0.25, 1.2], [0, 1.4]], true);
    for (const y of [14, 26.6, 37.2]) k.mould('#8a857e', sq, cornice(0.42, y, y + 0.7), true);
    k.mould('#8a857e', sq, cornice(0.95, 43.7, 45), true);
    // copper helmet: skirt, bulb, long neck and ball
    const s4: V2[] = [[4.35, 44.95], [3.7, 45.7], [2.95, 46.7], [2.35, 47.5]];
    for (let j = 0; j < 3; j++) k.ring(4, 0, () => k.quad(COPPER, [-s4[j][0], s4[j][1], s4[j][0]], [s4[j][0], s4[j][1], s4[j][0]], [s4[j + 1][0], s4[j + 1][1], s4[j + 1][0]], [-s4[j + 1][0], s4[j + 1][1], s4[j + 1][0]]));
    k.lathe(COPPER, [[2.4, 47.3], [2.6, 47.6], [2.35, 47.8], [2.55, 48.1], [2.95, 48.6], [3, 49.1], [2.7, 49.7], [2.2, 50.2], [1.95, 50.8], [2.15, 51.1], [2.15, 51.5], [1.75, 51.7], [1.3, 52.5], [1.05, 53.5], [0.95, 54.4], [1.05, 54.5], [1.05, 54.8], [0.55, 55], [0.42, 55.9], [0.38, 57], [0.55, 57.1], [0.36, 57.3]], 0, 0, 8, [1, 1], Math.PI / 8);
    for (let i = 0; i < 8; i++) {
      const g = Math.PI / 8 + (i * Math.PI) / 4;
      const P: V2[] = [[2.55, 48.1], [2.97, 48.6], [3.02, 49.1], [2.72, 49.7], [2.22, 50.2], [1.97, 50.8]];
      for (let j = 0; j + 1 < P.length; j++) k.limb(RIB, [Math.sin(g) * P[j][0], P[j][1], Math.cos(g) * P[j][0]], [Math.sin(g) * P[j + 1][0], P[j + 1][1], Math.cos(g) * P[j + 1][0]], 0.07, 0.07, 4);
    }
    k.lathe(RIB, [[0.36, 57.3], [0.66, 57.7], [0.6, 58.1], [0.2, 58.25]], 0, 0, 10);
    k.ball(GOLD, [0, 58.25, 0], [0.45, 0.4, 0.45], 9);
    k.box('#4e6f64', -0.06, 0.06, 58.5, 61.5, -0.06, 0.06);
    k.box('#4e6f64', -0.7, 0.7, 60.4, 60.52, -0.06, 0.06);
  });
  // low sacristy between tower and cloister
  lean(k, WHITE, TILE_RED, [[-3.3, -30.6, 11.9], [-7.6, -25.6, 13.4], [-8.8, -20.6, 12.2], [-14.2, -36.2, 9.5], [-3.3, -36.5, 9.5]].reverse() as V3[], [], (l, _, y) => {
    for (let x = -l / 2 + 1.4; x < l / 2 - 0.9; x += 2.6) for (const v of [2.2, 5.8]) if (v + 2 < y) {
      k.box(GREY, x - 0.6, x + 0.6, v - 0.15, v + 1.8, 0, 0.05);
      k.box(GLASS, x - 0.42, x + 0.42, v, v + 1.6, 0.05, 0.07);
    }
  });
}

/** Franziskanerkirche; +z to the Franziskanerplatz front, +x to the Weihburggasse. */
export function buildFranziskanerkirche(k: Kit) {
  k.at(0.5, 0, 27.9, 0, () => front(k));
  nave(k);
  aisles(k);
  turret(k, 7.35, 4.1, 13.8);
  turret(k, -7.1, 4.1, 13.8);
  tower(k);
}
