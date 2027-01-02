import { type Opening, outline, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { arcOf, BROWN, DEEP, GOLD, type HallKit, LIME, ROSE, unit, WALNUT, WALNUT_DARK, WALNUT_LIGHT, Way } from './kit';
import { ARCH, BAY, BLOCK, DOME, EYES, FOOT, GALLERY, onDome, onOval, ORDER, OVAL, section, SPLIT, UPPER } from './plan';
import { acanthus, base, bracket, broadCapital, cartouche, cavity, corner, frame, facing, garland, husks, lambrequin, mouth, pier, post, rail, shell, shelves, swing } from './pieces';
import { entablature, panes, spot } from './wing';

/** The oval under the dome, drawn for the quarter with x and z above nought and mirrored to the others. */

const DEG = Math.PI / 180;
/** the wall from the pier to the window, told by its length */
const WALL_WAY = new Way(Array.from({ length: 141 }, (_, i): V2 => onOval(20 + (i / 140) * 70)));
/** length along that way at an angle of the plan */
const along = (() => {
  const at: number[] = [0];
  for (let i = 1; i <= 1400; i++) { const [a, b] = [onOval(20 + (i - 1) / 20), onOval(20 + i / 20)]; at.push(at[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  return (deg: number) => { const q = Math.max(0, Math.min(1399, (deg - 20) * 20)), i = Math.floor(q); return at[i] + (at[i + 1] - at[i]) * (q - i); };
})();
/** boards of the lower cases: the tall volumes below; Eugene of Savoy's in red, blue and yellow morocco */
const LOW = [0.52, 0.47, 0.42, 0.40, 0.37, 0.35, 0.32, 0.30, 0.28, 0.27, 0.25], HIGH = [0.46, 0.44, 0.42, 0.4, 0.38, 0.37, 0.35, 0.33, 0.32, 0.30, 0.29, 0.28];

/** gilt console at the head of a flat pilaster, with leaves falling from it; top at 0 */
function console(k: HallKit, w = 0.24, long = 0.95) {
  k.slab(GOLD, [[-w / 2, 0], [-w * 0.3, -0.34], [w * 0.3, -0.34], [w / 2, 0]], 0, 0.05);
  k.box(GOLD, -w * 0.56, w * 0.56, -0.045, 0, -0.01, 0.12);
  for (const s of [-1, 0, 1]) k.at(s * w * 0.24, -0.33, 0.055, 0, () => acanthus(k, GOLD, w * 0.42, 0.28, 0.07, 0.7));
  k.at(0, -0.36, 0.03, 0, () => husks(k, GOLD, long, 0.13));
}
/** Free pillar of walnut that widens upward, gilt foot and capital, a shell with husks on its faces; `sides` the faces that carry them */
function herm(k: HallKit, w: number, top: number, sides: number[]) {
  k.again(`prunk:herm:${w}:${top}:${sides.join(',')}`, () => {
    const y = { ped: 0.92, base: 1.12, neck: top - 0.66 }, a = w * 0.33, b = w * 0.43;
    k.box(BROWN, -b, b, 0, 0.12, -b, b);
    k.box(WALNUT, -b + 0.02, b - 0.02, 0.12, y.ped, -b + 0.02, b - 0.02);
    k.at(0, y.ped, 0, 0, () => base(k, a * 1.05, y.base - y.ped, [a * 1.05, a * 1.05]));
    const r = (v: number) => a + (b - a) * v;
    for (const e of [0, 1, 2, 3]) k.at(0, 0, 0, (e * Math.PI) / 2, () => {
      const n = 10;
      k.net(WALNUT, 1, n, (i, j) => { const v = j / n, q = r(v); return [(i ? 1 : -1) * q, y.base + (y.neck - y.base) * v, q]; });
      // sunk field with a light edge
      const lean = (u: number, v: number, o: number): V3 => { const q = r((v - y.base) / (y.neck - y.base)); return [u * (q - 0.055), v, q + o]; };
      k.rib(WALNUT_LIGHT, [[-1, y.base + 0.12], [1, y.base + 0.12], [1, y.neck - 0.1], [-1, y.neck - 0.1], [-1, y.base + 0.12]], lean, 0.022, 0.011);
      if (!sides.includes(e)) return;
      k.at(0, y.neck - 0.12, b + 0.004, 0, () => { shell(k, GOLD, b * 0.52, 0.06, 9); husks(k, GOLD, 0.62, 0.15); });
      k.at(0, y.base + 0.16, a + 0.012, 0, () => { acanthus(k, GOLD, 0.1, 0.2, 0.03, 0.6); });
    });
    k.at(0, y.neck, 0, 0, () => broadCapital(k, b, 0.66));
  });
}
/** wooden front between s0 and s1 with an opening whose corners are bitten out round, gilt scrolls over them, a plate over its middle */
function scrollCase(k: HallKit, w: number, y0: number, y1: number, head: number, text: string, rows: number[], books?: Parameters<HallKit['shelf']>[6]) {
  const stile = 0.16, W = w - stile * 2, { o, arch } = mouth(W, y0 + 0.08, head, 0.10, 0.42);
  facing(k, [[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]], o, 0.05);
  k.at(0, 0, -0.05, 0, () => cavity(k, W, y0 + 0.05, head + 0.02, 0.42));
  const drop = head - 0.66, sum = rows.reduce((s, h) => s + h + 0.028, 0), f = (drop + 0.08 - y0 - 0.08) / sum;
  shelves(k, -W / 2, W / 2, y0 + 0.08, rows.map((h) => (h + 0.028) * f - 0.028), -0.055, 0.34, () => 99, true, books);
  const big = y0 > 3 ? 1.6 : 1; // up there everything is carved larger
  k.at(0, drop, -0.03, 0, () => lambrequin(k, 0, (W / 2 - 0.02) / big, (x) => (arch(x * big) - drop) / big), [big, big, 1.3]);
  for (const s of [-1, 1]) k.at(s * (W / 2), head, 0.03, 0, () => corner(k, 0.42), [s, 1, 1]);
  k.at(0, head - (big > 1 ? 0.06 : 0.2), 0.035, 0, () => cartouche(k, text, big > 1 ? 1.0 : 0.74, big > 1 ? 0.54 : 0.40, 0.9));
}
/** wide case with a flat head: dark board with a gilt edge, plates between garlands above it */
function wideCase(k: HallKit, w: number, y0: number, y1: number, head: number, texts: string[], rows: number[], fringe: boolean) {
  const stile = 0.15, W = w - stile * 2, o: V2[] = [[W / 2, y0 + 0.08], [W / 2, head], [-W / 2, head], [-W / 2, y0 + 0.08]];
  facing(k, [[-w / 2, y0], [w / 2, y0], [w / 2, y1], [-w / 2, y1]], o, 0.05);
  k.at(0, 0, -0.05, 0, () => cavity(k, W, y0 + 0.05, head + 0.02, 0.42));
  const drop = fringe ? head - 0.32 : head, sum = rows.reduce((s, h) => s + h + 0.028, 0), f = (drop - y0 - 0.08) / sum;
  for (const s of [-1, 1]) shelves(k, s < 0 ? -W / 2 : 0.025, s < 0 ? -0.025 : W / 2, y0 + 0.08, rows.map((h) => (h + 0.028) * f - 0.028), -0.055, 0.34, () => 99, true);
  k.box(WALNUT, -0.03, 0.03, y0 + 0.08, head, -0.4, -0.03);
  if (fringe) k.at(0, drop, -0.03, 0, () => lambrequin(k, 0, (W / 2 - 0.01) / 1.6, () => 0.21), [1.6, 1.6, 1.3]);
  const m = (head + y1) / 2, n = texts.length, cell = W / n;
  texts.forEach((t, i) => k.at((i - (n - 1) / 2) * cell, m, 0.02, 0, () => {
    cartouche(k, t, n > 1 ? 0.92 : 0.8, n > 1 ? 0.52 : 0.42, 0);
    const a = n > 1 ? 0.62 : 0.55, b = cell / 2 - 0.06;
    for (const s of [-1, 1]) garland(k, swing([[s * a, 0.02, 0.02], [s * (a * 0.55 + b * 0.45), -0.07, 0.035], [s * (b - 0.06), 0.12, 0.02], [s * b, 0.02, 0.02], [s * b, -0.2, 0.02]], 8), n > 1 ? 0.1 : 0.06);
  }));
}
/** cornice of the walnut cases, projecting from its path */
const cornice = (k: HallKit, path: V2[], y1 = ORDER.crown) => { const y = y1 - 0.72; k.mould(WALNUT_LIGHT, path, [[0, y], [0.03, y], [0.03, y + 0.1], [0.05, y + 0.13], [0.06, y + 0.28], [0.11, y + 0.32], [0.14, y + 0.4], [0.3, y + 0.45], [0.32, y + 0.53], [0.4, y + 0.58], [0.44, y + 0.66], [0.44, y + 0.71], [-0.35, y + 0.73]]); };

export interface OvalNumbers { low: [string, string, string]; high: [string, string, string, string] }
/** cases of both storeys */
function cases(k: HallKit, no: OvalNumbers) {
  const m = WALL_WAY.map(0), S = SPLIT, half = 0.2, y1 = ORDER.crown - 0.7;
  k.bent(m, 0.24, () => {
    const cut = [along(S.from), along(S.first), along(S.second), along(S.to) - 0.34], low = [along(S.from), along(37.8), along(56.3), along(S.to) - 0.34];
    const put = (a: number, b: number, draw: (w: number) => void) => k.at((a + b) / 2, 0, 0, 0, () => draw(b - a));
    // below, under the gallery
    k.one('case', () => put(low[0] + 0.25, low[1] - 0.16, (w) => scrollCase(k, w, 0.55, GALLERY.soffit, 5.3, no.low[0], LOW)));
    k.one('case', () => put(low[1] + 0.16, low[2] - 0.16, (w) => wideCase(k, w, 0.55, GALLERY.soffit, 5.02, [no.low[1]], LOW, false)));
    k.one('case', () => put(low[2] + 0.16, low[3], (w) => scrollCase(k, w, 0.55, GALLERY.soffit, 5.3, no.low[2], LOW)));
    for (const x of [low[1], low[2]]) { k.box(WALNUT, x - 0.16, x + 0.16, 0.55, GALLERY.soffit, -0.05, 0.05); k.at(x, 0, 0.05, 0, () => frame(k, 0.2, 0.75, 5.6, WALNUT_LIGHT, 0.016)); }
    k.mould(WALNUT, [[low[0], 0], [low[3] + 0.02, 0]], [[0, 0], [0.11, 0], [0.11, 0.1], [0.095, 0.13], [0.07, 0.15], [0.07, 0.40], [0.085, 0.42], [0.1, 0.45], [0.1, 0.475], [0.05, 0.5], [0, 0.56]]);
    // above
    const f = GALLERY.floor;
    k.one('high case', () => put(cut[0], cut[1] - half, (w) => scrollCase(k, w, f + 0.12, y1, 12.2, no.high[0], HIGH)));
    k.one('high case', () => put(cut[1] + half, cut[2] - half, (w) => wideCase(k, w, f + 0.12, y1, 11.86, [no.high[1], no.high[2]], HIGH, true)));
    k.one('high case', () => put(cut[2] + half, cut[3], (w) => scrollCase(k, w, f + 0.12, y1, 12.2, no.high[3], HIGH)));
    k.box(WALNUT_DARK, cut[0], cut[3], f, f + 0.13, -0.1, 0.03);
    k.box(WALNUT, cut[0] - 0.03, cut[0] + 0.005, f, y1, -0.6, 0.02); k.box(WALNUT, cut[3] - 0.005, cut[3] + 0.03, f, y1, -0.5, 0.02);
    for (const x of [cut[1], cut[2]]) { k.box(WALNUT, x - half, x + half, f + 0.1, y1, -0.05, 0.06); k.at(x, 0, 0.06, 0, () => { frame(k, half * 2 - 0.12, f + 0.3, y1 - 0.1, WALNUT_LIGHT, 0.016); k.at(0, y1, 0, 0, () => console(k)); }); }
    k.at(cut[3] - 0.09, y1, 0.02, 0, () => console(k, 0.17, 0.7)); k.at(cut[0] + 0.09, y1, 0.02, 0, () => console(k, 0.17, 0.7));
    cornice(k, [[cut[0], -0.3], [cut[0], 0], [cut[1] - half - 0.05, 0], [cut[1] - half - 0.05, 0.07], [cut[1] + half + 0.05, 0.07], [cut[1] + half + 0.05, 0], [cut[2] - half - 0.05, 0], [cut[2] - half - 0.05, 0.07], [cut[2] + half + 0.05, 0.07], [cut[2] + half + 0.05, 0], [cut[3], 0], [cut[3], -0.3]]);
    // marble round the window of the end, below and above
    const g = along(S.to) - 0.34, h = along(90) + 0.02;
    k.mould(BROWN, [[g, 0], [h - BAY.half, 0]], [[0, 0], [0.05, 0], [0.05, 0.56], [0, FOOT]]);
  });
}
/** the deep bay of the tall window: marble arch on the oval's wall, a painted reveal in two steps, the glass far outside; below the gallery the same with a flat arch */
function bay(k: HallKit) {
  const { half: h, spring, low, z: Z } = BAY, wallZ = (x: number) => OVAL.b * Math.sqrt(1 - (x / OVAL.a) ** 2), out = 0.62;
  const ring = (r: number, e: number, y: number, rise: number): V2 => [Math.cos(e) * r, y + Math.sin(e) * rise];
  for (const [y, rise, y0] of [[spring, h, GALLERY.floor], [low, 0.62, 0]] as V3[]) {
    const E = Math.PI / 2, n = 20, top = y0 ? 99 : GALLERY.soffit;
    // face of the marble frame, upright part and arch, following the wall
    const f = (r: number, g: number, o: number): V3 => { const [x, v] = g <= 0 ? [r, y + g * (y - y0)] : ring(r, g * E, y, rise + (r - h) * (y0 ? 1 : 0.8)); return [x, Math.min(top, v), wallZ(Math.min(8, x)) - o]; };
    const R = [[h, -0.06], [h, 0.05], [h + 0.1, 0.05], [h + 0.12, 0.025], [h + 0.42, 0.025], [h + 0.45, 0.07], [h + out, 0.07], [h + out, -0.02]];
    k.smooth(() => { for (let i = -6; i < n; i++) for (let j = 0; j + 1 < R.length; j++) { const [a, b] = [i < 0 ? i / 6 : i / n, i + 1 <= 0 ? (i + 1) / 6 : (i + 1) / n], [p, q] = [R[j], R[j + 1]]; k.quad(j === 3 ? BROWN : DEEP, f(p[0], a, p[1]), f(p[0], b, p[1]), f(q[0], b, q[1]), f(q[0], a, q[1])); } }, 20);
    // reveal: to a second, narrower arch, then to the window
    const z1 = 15.75, r1 = y0 ? 1.52 : 1.6, t: Tint = 'plaster:#c9cbbf';
    const g = (r: number, u: number, ri: number, zz: number): V3 => { const [x, v] = u <= 0 ? [r, y + u * (y - y0)] : ring(r, u * E, y, ri); return [x, v, zz]; };
    const strip = (a: (u: number) => V3, b: (u: number) => V3, tt: Tint) => k.net(tt, 30, 5, (i, j) => { const u = i < 8 ? i / 8 - 1 : (i - 8) / 22, [p, q] = [a(u), b(u)], f = j / 5; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f]; }, true);
    strip((u) => { const p = g(h, u, rise, 0); return [p[0], p[1], wallZ(p[0]) + 0.05]; }, (u) => g(h, u, rise, z1), t);
    strip((u) => g(h, u, rise, z1), (u) => g(r1, u, rise * 0.86, z1), 'marble:#b7b1a1');
    strip((u) => g(r1, u, rise * 0.86, z1), (u) => g(r1 - 0.08, u, rise * 0.84, Z), t);
  }
}
function bayMiddle(k: HallKit) {
  const { half: h, spring, z: Z } = BAY;
  // drawn once for both halves of an end
  k.at(0, 0, Z, Math.PI, () => {
    const up: Opening = { x: 0, y: 7.42, w: 2.7, h: 5.9, top: 'round', fill: null, deep: 0.3 }, lo: Opening = { x: 0, y: 1.0, w: 2.5, h: 4.0, top: 'seg', fill: null, deep: 0.3 };
    k.wall(LIME, -1.6, 1.6, GALLERY.floor, 13.4, 0, [up]);
    k.wall(LIME, -1.6, 1.6, 0, GALLERY.soffit, 0, [lo]);
    panes(k, up, -0.28, 6, 11, 'wood:#4a3a33'); panes(k, lo, -0.28, 6, 7, 'wood:#4a3a33');
    k.box(WALNUT, -1.5, 1.5, 0, 0.9, 0, 0.3); k.box(WALNUT_LIGHT, -1.54, 1.54, 0.9, 0.95, 0, 0.34);
  });
  void spring;
  k.again('prunk:bay-ornament', () => {
    // broken pediment of dark wood with gilt members over the marble arch
    for (const s of [-1, 1]) k.at(0, 0, 0, 0, () => {
      const line = Array.from({ length: 21 }, (_, i): V2 => { const e = (0.17 + (i / 20) * 0.27) * Math.PI; return [Math.cos(e) * 3.0, 11.35 + Math.sin(e) * 3.35]; });
      const at = (u: number, v: number, o: number): V3 => [u, v, OVAL.b * Math.sqrt(1 - (u / OVAL.a) ** 2) - 0.16 - o];
      for (const [d, w, t, o] of [[0, 0.2, 'walnut:#3a241a', 0.18], [0.14, 0.07, GOLD, 0.24], [-0.13, 0.06, GOLD, 0.2], [0.23, 0.12, 'walnut:#3a241a', 0.3], [0.31, 0.04, GOLD, 0.32]] as Array<[number, number, Tint, number]>) k.rib(t, line.map(([x, y]) => { const l = Math.hypot(x, y - 11.35); return [x * (1 + d / l), y + ((y - 11.35) / l) * d]; }), (u, v, q) => at(u, v, o - 0.1 + q), w, w * 0.6);
      for (const [i, turn] of [[0, 1], [20, -1]]) { const [x, y] = line[i]; k.at(x, y, OVAL.b * Math.sqrt(1 - (x / OVAL.a) ** 2) - 0.35, Math.PI, () => { k.arc('walnut:#3a241a', 0, 0, 0, 0.2, 0, 0.22, 0, Math.PI * 2, 24); k.arc(GOLD, 0, 0, 0.13, 0.165, 0.2, 0.26, 0, Math.PI * 2, 24); k.arc(GOLD, 0, 0, 0, 0.06, 0.2, 0.27, 0, Math.PI * 2, 16); }); void turn; }
    }, [s, 1, 1]);
    // the globe between two books of cloud, a closed crown on it
    k.at(0, 15.1, OVAL.b - 0.55, Math.PI, () => {
      k.ball(GOLD, [0, 0, 0], [0.48, 0.48, 0.48], 28);
      k.arc(GOLD, 0, 0, 0.46, 0.53, -0.05, 0.05, 0, Math.PI * 2, 40);
      for (const s of [-1, 1]) for (const [x, y, r] of [[0.6, -0.2, 0.3], [0.78, 0.1, 0.22], [0.45, -0.5, 0.28], [0.9, -0.34, 0.2]]) k.ball(GOLD, [s * x, y, 0], [r, r * 0.8, r * 0.7], 14);
      k.at(0, 0.46, 0, 0, () => { k.lathe(GOLD, [[0.2, 0], [0.22, 0.05], [0.2, 0.1], [0.26, 0.24], [0.2, 0.38], [0.05, 0.44], [0.05, 0.5], [0, 0.52]], 0, 0, 20); k.box(GOLD, -0.015, 0.015, 0.5, 0.72, -0.015, 0.015); k.box(GOLD, -0.07, 0.07, 0.6, 0.63, -0.015, 0.015); });
    });
    // garland under the gallery, tied up in the middle
    k.at(0, 0, 10.75, Math.PI, () => {
      for (const s of [-1, 1]) garland(k, swing([[0, 5.6, 0.03], [s * 0.2, 5.25, 0.06], [s * 0.75, 5.02, 0.1], [s * 1.2, 5.2, 0.08], [s * 1.42, 5.62, 0.03]], 12), 0.12);
      garland(k, swing([[0, 5.55, 0.05], [0, 5.2, 0.08], [0, 4.86, 0.06]], 6), 0.09);
      for (const s of [-1, 1]) k.tube(GOLD, swing([[0, 5.5, 0.08], [s * 0.18, 5.72, 0.1], [s * 0.3, 5.6, 0.1], [s * 0.12, 5.45, 0.1], [0, 5.5, 0.08]], 6), 0.025, 7);
    });
  });
  void h;
}
/** edge of the gallery from the wing's to the middle of the window: a swing to a sharp corner on the pillars, then along the oval */
const EDGE: V2[] = [...swing([[8.5, 3.7, 0], [7.85, 4.15, 0], [7.0, 4.75, 0], [5.9, 5.14, 0], [5.05, 5.18, 0], [4.42, 5.06, 0]], 7).map(([x, z]): V2 => [x, z]), ...swing([[4.42, 5.06, 0], [4.08, 6.2, 0], [3.72, 7.2, 0], [3.2, 8.2, 0], [2.52, 9.08, 0], [1.9, 9.78, 0], [1.25, 10.34, 0], [0.62, 10.68, 0], [0, 10.8, 0]], 6).slice(1).map(([x, z]): V2 => [x, z])];
function gallery(k: HallKit) {
  const { floor: y, soffit: u } = GALLERY, way = new Way(EDGE), at = (x: number) => { let a = 0, b = way.long; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (way.go(m).x > x) a = m; else b = m; } return a; };
  k.mould(WALNUT, EDGE, [[-0.03, u], [0.02, u], [0.025, u + 0.05], [0.05, u + 0.07], [0.055, u + 0.14], [0.085, u + 0.16], [0.10, u + 0.22], [0.15, u + 0.25], [0.155, u + 0.32], [0.12, u + 0.35], [0.05, u + 0.36], [-0.12, u + 0.36]]);
  const wall = arcOf(0, 0, OVAL.a + 0.02, OVAL.b + 0.02, 19.4 * DEG, 78.3 * DEG, 40), plan: V2[] = [...EDGE, [0, BAY.z + 0.02], [BAY.half, BAY.z + 0.02], ...[...wall].reverse(), [8.5, BLOCK.z + 0.1]];
  k.deck(WALNUT_DARK, plan, y);
  k.at(0, 0, 0, 0, () => k.deck(WALNUT, plan, -u), [1, -1, 1]);
  // mouldings underneath, drawn after the edge and after the wall
  const under = (p: V2[]) => k.rib(WALNUT_LIGHT, p, (a, b, o) => [a, u - o, b], 0.05, 0.024);
  const field = (a: number, b: number, k0: number, k1: number) => { const p = [...arcOf(0, 0, OVAL.a * k0, OVAL.b * k0, a * DEG, b * DEG, 16), ...arcOf(0, 0, OVAL.a * k1, OVAL.b * k1, b * DEG, a * DEG, 16)]; under([...p, p[0]]); };
  for (const [a, b] of [[36, 47], [48, 58]]) { field(a, b, 0.76, 0.96); field(a + 1.2, b - 1.2, 0.79, 0.93); }
  field(61, 77, 0.8, 0.96); field(25, 34, 0.78, 0.96);
  // rail: panelled posts stand over the pillars, open scrolls between them
  const wide = (a: number, b: number) => k.bent(([x, h, z]) => { const p = way.go((a + b) / 2 + x); return [p.x + p.nx * (z - 0.03), h, p.z + p.nz * (z - 0.03)]; }, 0.15, () => {
    const l = b - a; k.box(WALNUT, -l / 2, l / 2, 0, 0.94, -0.09, 0.09); k.box(WALNUT, -l / 2 - 0.02, l / 2 + 0.02, 0, 0.12, -0.12, 0.12); k.at(0, 0, 0.09, 0, () => frame(k, l - 0.2, 0.2, 0.82, WALNUT_LIGHT, 0.022));
    k.mould(WALNUT, [[-l / 2, -0.09], [-l / 2, 0.09], [l / 2, 0.09], [l / 2, -0.09]], [[0, 0.82], [0.02, 0.84], [0.03, 0.88], [0.05, 0.9], [0.055, 0.95], [0.03, 0.985], [-0.09, 0.99]]);
  });
  const run = (a: number, b: number, plain = false) => k.bent(([x, h, z]) => { const p = way.go((a + b) / 2 + x); return [p.x + p.nx * (z - 0.03), h, p.z + p.nz * (z - 0.03)]; }, 0.12, () => rail(k, b - a, plain));
  const c = at(4.42);
  k.at(0, y + 0.02, 0, 0, () => k.one('gallery', () => {
    const [q0, q1, q2, q3] = [c - 1.0, c + 1.15, at(2.62), at(1.3)];
    k.at(way.go(0.12).x, 0, way.go(0.12).z, Math.atan2(way.go(0.12).nx, way.go(0.12).nz), () => post(k, 0.24, 0.11));
    run(0.24, q0, true); wide(q0, c); wide(c, q1); run(q1, q2); wide(q2, q3); run(q3, way.long, true);
  }));
  // two pillars under each corner
  for (const [x, z, t] of [[4.74, 5.56, 0.34], [4.44, 6.36, 0.40], [2.5, 9.83, 0.66], [1.87, 10.4, 0.80]]) k.at(x, 0, z, 0, () => k.one('pillar', () => k.at(0, 0, 0, Math.PI + Math.atan2(Math.cos(t), Math.sin(t)), () => herm(k, 0.68, u, [0, 1, 3]))));
  k.at(7.72, 0, 5.36, Math.PI + Math.atan2(Math.cos(0.36), Math.sin(0.36)), () => k.one('pillar', () => herm(k, 0.8, u, [0, 1, 3])));
  spot(k, 5.55, 9.0, [6.4, 3.4, 10.1]); spot(k, 6.4, 6.5, [7.6, 3.4, 7.2]); spot(k, 3.0, 11.6, [3.6, 3.4, 13.0]);
}
/** the pier between oval and wing: two shafts side by side toward the passage, brackets that carry the gallery */
function block(k: HallKit) {
  const { x0, x1, z } = BLOCK, y = ORDER, t: Tint = 'marble:#b0a797';
  k.box(t, x0 + 0.12, x1 - 0.12, 0, y.top, z + 0.14, 5.12);
  k.box(t, 8.35, x1 - 0.12, 0, y.top, 5.0, UPPER + 0.4);
  for (const x of [x0 + 0.66, x1 - 0.66]) k.at(x, 0, z + 0.36, 0, () => k.one('pier', () => pier(k, t, ORDER, 0.62, 0.36)));
  entablature(k, [[12.8, UPPER + 0.25], [x1, UPPER + 0.25], [x1, z], [x0, z], [x0, 5.45], [7.95, 5.6]]);
  k.at(0, 0, 0, 0, () => k.deck(ROSE, [[x0, z], [x1, z], [x1, UPPER + 0.3], [8.3, UPPER + 0.3], [x0, 5.4]], -y.top), [1, -1, 1]);
  k.deck(ROSE, [[x0 - 0.2, z - 0.3], [x1 + 0.3, z - 0.3], [x1 + 0.3, 7.2], [7.6, 7.2]], y.crown + 0.02);
  for (const x of [x0 + 0.66, x1 - 0.66]) k.at(x, GALLERY.soffit, z, Math.PI, () => k.one('bracket', () => bracket(k, 0.95, 1.35)));
}
/** what is between the painted wall of the oval and the wing's vault, drawn from side to side */
export function arch(k: HallKit, t: Tint = 'fresco:#ffffff') {
  const N = 72, [A1, B1] = section(9.3);
  k.net(t, 5, N, (i, j) => {
    const f = i / 5, e = (j / N) * Math.PI, A = ARCH.half + (A1 - ARCH.half) * f, B = ARCH.rise + (B1 - ARCH.rise) * f, z = -Math.cos(e) * A, y = ORDER.crown + Math.sin(e) * B, x = onDome(Math.asin(Math.min(1, Math.abs(z) / OVAL.b)) / DEG, y)[0];
    return [x + (9.3 - x) * f, y, z];
  });
}
/** painted wall and dome of a quarter, with holes for its windows and their splayed reveals */
export function dome(k: HallKit, t: Tint = 'fresco:#ffffff') {
  const hA = Math.asin(ARCH.half / OVAL.b) / DEG, Y2 = 24.6, foot = ORDER.crown + 0.0;
  const y0 = (d: number) => (d >= hA ? foot : ORDER.crown + ARCH.rise * Math.sqrt(Math.max(0, 1 - ((Math.sin(d * DEG) * OVAL.b) / ARCH.half) ** 2)));
  const y1 = (d: number) => (d <= 10.5 ? 20.1 : d >= hA + 0.4 ? 18.6 : 20.1 - ((d - 10.5) / (hA + 0.4 - 10.5)) * 1.5);
  const nor = (d: number, y: number): V3 => { const e = 1e-3, p = onDome(d, y), q = onDome(d + e, y), r = onDome(d, y + e), u: V3 = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v: V3 = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; const n = unit([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]), s = n[0] * p[0] + n[2] * p[2] > 0 ? -1 : 1; return [n[0] * s, n[1] * s, n[2] * s]; };
  const quad = (a: V2, b: V2, c: V2, d: V2) => { const P = [a, b, c, d].map(([u, y]) => onDome(u, y)), n = [a, b, c, d].map(([u, y]) => nor(u, y)), turn = (() => { const [p, q, r] = P, g: V3 = [(q[1] - p[1]) * (r[2] - p[2]) - (q[2] - p[2]) * (r[1] - p[1]), (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]), (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])]; return g[0] * n[0][0] + g[1] * n[0][1] + g[2] * n[0][2] < 0; })(); for (const [i, j, l] of [[0, 1, 2], [0, 2, 3]]) { const o = turn ? [i, l, j] : [i, j, l]; k.tri(t, P[o[0]], P[o[1]], P[o[2]], 1, undefined, [n[o[0]], n[o[1]], n[o[2]]]); } };
  const grid = (d: number[], lo: (d: number) => number, hi: (d: number) => number, n: number) => { for (let i = 0; i + 1 < d.length; i++) for (let j = 0; j < n; j++) { const at = (u: number, v: number): V2 => [u, lo(u) + ((hi(u) - lo(u)) * v) / n]; quad(at(d[i], j), at(d[i + 1], j), at(d[i + 1], j + 1), at(d[i], j + 1)); } };
  const cols = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n), C = [cols(0, 10.5, 6), cols(10.5, hA + 0.4, 10), cols(hA + 0.4, 50, 12), cols(50, 74.5, 13), cols(74.5, 90, 9)], ROWS = 22;
  for (const c of C) grid(c, y0, y1, 16);
  grid(C[1], y1, () => Y2, ROWS); grid(C[3], y1, () => Y2, ROWS);
  // round a window: from its rim to the rectangle that holds it
  [0, 2, 4].forEach((c, w) => {
    const d = C[c], lo = y1(d[1]), eye = EYES[w], edge: V2[] = [], n = d.length - 1, y = (j: number) => lo + ((Y2 - lo) * j) / ROWS;
    const left = w !== 0, right = w !== 2;
    // rim of the rectangle, beginning in the lower left corner; a half window has no side in the mirror plane
    for (let i = 0; i < n; i++) edge.push([d[i], lo]);
    if (right) for (let j = 0; j < ROWS; j++) edge.push([d[n], y(j)]); else edge.push([d[n], lo]);
    if (!right) edge.push([NaN, NaN]);
    for (let i = n; i > 0; i--) edge.push([d[i], Y2]);
    if (left) for (let j = ROWS; j > 0; j--) edge.push([d[0], y(j)]); else edge.push([d[0], Y2], [NaN, NaN]);
    const rim = ([u, v]: V2): V2 => { const a = Math.atan2((v - eye.y) / eye.h, (u - eye.at) / eye.w); return [eye.at + Math.cos(a) * eye.w, eye.y + Math.sin(a) * eye.h]; };
    const R = 5;
    edge.forEach((p, i) => { const q = edge[(i + 1) % edge.length]; if (Number.isNaN(p[0]) || Number.isNaN(q[0])) return; const [a, b] = [rim(p), rim(q)], mix = (u: V2, v: V2, f: number): V2 => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f]; for (let r = 0; r < R; r++) quad(mix(a, p, r / R), mix(b, q, r / R), mix(b, q, (r + 1) / R), mix(a, p, (r + 1) / R)); });
    // reveal: outward to the window in the drum
    const [cx, cz] = onOval(eye.at), l = Math.hypot(cx / OVAL.a ** 2, cz / OVAL.b ** 2), [nx, nz] = [cx / OVAL.a ** 2 / l, cz / OVAL.b ** 2 / l], from = Math.PI * (w === 0 ? -0.5 : w === 2 ? 0.5 : 0), to = from + Math.PI * (w === 1 ? 2 : 1), mid = onDome(eye.at, eye.y), out = 1.0, W = w === 1 ? 1.42 : 1.5, H = 1.52;
    const far = (a: number): V3 => { const s = Math.cos(a) * W; return [mid[0] + nx * out - nz * s * -1 * (w === 2 ? 1 : 1) * -1, eye.y + 0.22 + Math.sin(a) * H, mid[2] + nz * out + nx * s * (w === 2 ? 1 : 1)]; };
    k.net('plaster:#a3acb3', w === 1 ? 48 : 24, 8, (i, j) => { const a = from + ((to - from) * i) / (w === 1 ? 48 : 24), p = onDome(eye.at + Math.cos(a) * eye.w, eye.y + Math.sin(a) * eye.h), q = far(a), f = j / 8, g = Math.sin(f * Math.PI) * 0.12; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f + g * Math.sin(a), p[2] + (q[2] - p[2]) * f]; }, false);
    const o = Array.from({ length: 25 }, (_, i) => far(from + ((to - from) * i) / 24)), m = far(Math.PI / 2 * 0), c0: V3 = [mid[0] + nx * out, eye.y + 0.22, mid[2] + nz * out]; void m;
    for (let i = 0; i < 24; i++) k.tri('glass:#f3f1ea', c0, o[i + 1], o[i], 1);
    // iron bars and a gallery's rail with leaves before the glass
    const cell = (s: number, v: number, o2 = 0.1): V3 => [c0[0] - nx * o2 - nz * s, c0[1] + v, c0[2] - nz * o2 + nx * s];
    for (let i = w === 0 ? 0 : -4; i <= (w === 2 ? 0 : 4); i++) { const s = i * 0.31, h = H * Math.sqrt(Math.max(0, 1 - (s / W) ** 2)); if (h > 0.05) k.limb('iron:#2a2725', cell(w === 2 ? s : s, -h), cell(s, h), 0.014, 0.014, 5); }
    for (let j = -4; j <= 4; j++) { const v = j * 0.32, h = W * Math.sqrt(Math.max(0, 1 - (v / H) ** 2)); if (h > 0.05) k.limb('iron:#2a2725', cell(w === 0 ? 0 : -h, v), cell(w === 2 ? 0 : h, v), 0.014, 0.014, 5); }
  });
  // where the wall steps back the cornice has a top
  const ledge = Array.from({ length: 15 }, (_, i) => 18 + i * 2);
  k.deck(WALNUT_DARK, [...ledge.map((d): V2 => onOval(d, 0.985)), ...[...ledge].reverse().map((d): V2 => { const [x, , z] = onDome(d, foot); return [x + 0.05, z + 0.05]; })], foot + 0.01);
  // crown of the dome
  const rY = Math.max(0, 1 - ((Y2 - DOME.y) / DOME.rise) ** DOME.e) ** (1 / DOME.e), all = C.flatMap((c, i) => (i ? c.slice(1) : c)), M = 26, h = (r: number) => DOME.y + DOME.rise * Math.max(0, 1 - r ** DOME.e) ** (1 / DOME.e);
  const p = (d: number, r: number): V3 => { const [x, z] = onOval(d, r); return [x, h(r), z]; }, n = (d: number, r: number): V3 => { if (r < 1e-4) return [0, -1, 0]; return nor(d, h(r)); };
  for (let i = 0; i + 1 < all.length; i++) for (let j = 0; j < M; j++) { const [r0, r1] = [rY * (1 - j / M), rY * (1 - (j + 1) / M)], P = [p(all[i], r0), p(all[i], r1), p(all[i + 1], r1), p(all[i + 1], r0)], Q = [n(all[i], r0), n(all[i], r1), n(all[i + 1], r1), n(all[i + 1], r0)]; k.tri(t, P[0], P[2], P[1], 1, undefined, [Q[0], Q[2], Q[1]]); if (j < M) k.tri(t, P[0], P[3], P[2], 1, undefined, [Q[0], Q[3], Q[2]]); }
}

/** all of the oval; numbers by the signs of x and z */
export function oval(k: HallKit, no: Record<'--' | '-+' | '+-' | '++', OvalNumbers>) {
  for (const x of [-1, 1]) for (const z of [-1, 1]) k.at(0, 0, 0, 0, () => quarter(k, no[`${x < 0 ? '-' : '+'}${z < 0 ? '-' : '+'}`]), [x, 1, z]);
  middle(k);
}
export function quarter(k: HallKit, no: OvalNumbers) { cases(k, no); bay(k); gallery(k); block(k); dome(k); }
export function middle(k: HallKit) {
  for (const x of [-1, 1]) k.at(0, 0, 0, 0, () => arch(k), [x, 1, 1]);
  for (const z of [-1, 1]) k.at(0, 0, 0, 0, () => bayMiddle(k), [1, 1, z]);
}
