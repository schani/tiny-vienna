import { DARK, DEEP, GLOOM, type StoneKit, TRIM, type V2, type V3, WALL } from './kit';
import { type Bar, Tracery } from '../../heroes/domTracery';

/**
 * Tower with seven unequal sides, begun about 1350, and its openwork helmet of 1419–1428. The corners are the survey's; the storeys, the outline of the helmet and
 * its tracery from "Wien Maria am Gestade Turm", "Wien Maria am Gestade 1" and "Wien-Stiegenkirche-2" (Commons), measured with solved cameras: belfry from 34.4 m, helmet from 41.3 m, cross up to 57 m.
 */
/** corners, running so that the outside is on the right */
export const SEVEN: V2[] = [[44.0, -748.1], [43.64, -745.4], [40.8, -743.8], [38.62, -744.8], [37.9, -747.6], [39.35, -749.8], [42.4, -750.0]];
const [X, Z] = [40.95, -747.2];
const grown = (d: number): V2[] => SEVEN.map(([x, z]) => { const l = Math.hypot(x - X, z - Z); return [x + ((x - X) / l) * d, z + ((z - Z) / l) * d]; });
const STEP = (2 * Math.PI) / 7;
/** turn of the regular helmet that follows the corners best: middle of its first side */
const TURN = 0.506;

export function tower(k: StoneKit) {
  const LEVELS = [-1.6, 12.6, 23.52, 28.75, 34.3, 40.2];
  // each storey draws in a little
  LEVELS.slice(0, -1).forEach((y0, n) => {
    const y1 = LEVELS[n + 1];
    const ring = grown(0.1 - n * 0.045);
    k.edges(ring, true, (len, i) => {
      const w = len / 2;
      const h = y1 - y0;
      const list = [];
      const wide = len > 2.4;
      // the side to the street has slits for the stair, the storey under the bells a window of two lights
      if (n === 1 && (i === 4 || i === 3)) list.push({ x: 0, y: 14.3, w: 0.42, h: 2.7, top: 'gothic' as const, lights: 1, splay: 0.24, deep: 0.42, hood: false });
      if (n === 1 && i === 4) list.push({ x: 0, y: 19.2, w: 0.42, h: 2.5, top: 'gothic' as const, lights: 1, splay: 0.24, deep: 0.42, hood: false });
      if (n === 3 && wide) list.push({ x: 0, y: 29.25, w: 0.98, h: 3.6, top: 'gothic' as const, lights: 2, head: 'one' as const, splay: 0.28, deep: 0.42, hood: false });
      if (n === 4) list.push({ x: 0, y: 34.75, w: Math.min(1.15, len * 0.42), h: 4.05, top: 'gothic' as const, lights: 2, head: 'one' as const, splay: 0.36, deep: 0.5, tint: '#2b2a29', hood: false });
      k.pierced(WALL, -w, w, y0, y1, 0, list);
      if (n === 4) louvres(k, list[0].w);
      // flat strips at the corners
      for (const s of [-1, 1]) {
        k.box(TRIM, s > 0 ? w - 0.2 : -w - 0.03, s > 0 ? w + 0.03 : -w + 0.2, y0, y1, -0.05, 0.06);
        if (n > 1) k.rod(s * (w - 0.24), y0, y1, 0.02, 0.035);
      }
      // hanging cusps under the courses above
      if (n >= 1 && n < 4) {
        const m = Math.max(3, Math.round(len / 0.42));
        const t = new Tracery(0.07);
        for (let j = 0; j < m; j++) { const c = -w + 0.2 + ((j + 0.5) * (len - 0.4)) / m; const r = (len - 0.4) / m / 2; t.light(c, r, y1 - r * 2.3, 0.9); }
        k.bars(TRIM, t.bars, 0, 0, 0);
        for (let j = 1; j < m; j++) k.bud(TRIM, -w + 0.2 + (j * (len - 0.4)) / m, y1 - 0.62, 0.03, 0.1);
      }
      if (n === 4) crown(k, w, list[0].w / 2 + 0.36, h);
    });
    if (n < 4) k.mould(TRIM, ring, [[0, y1 - 0.12], [0.08, y1 - 0.06], [0.2, y1 - 0.02], [0.24, y1 + 0.04], [0.22, y1 + 0.1], [-0.05, y1 + 0.34]], true);
  });
  k.mould(TRIM, grown(-0.08), [[0, 39.94], [0.1, 40.02], [0.1, 40.1], [0.28, 40.28], [0.38, 40.34], [0.38, 40.46], [0.05, 40.56]], true);
  k.deck(DARK, grown(0.05), 40.5);
  corners(k);
  helmet(k);
}

/** boards between the lights of the bells, their lower edges sawn into teeth */
function louvres(k: StoneKit, w: number) {
  for (let y = 34.95; y < 38.1; y += 0.44) {
    k.quad('#5c564e', [-w / 2, y, -0.455], [w / 2, y, -0.455], [w / 2, y + 0.3, -0.495], [-w / 2, y + 0.3, -0.495], 0.9);
    k.fine(() => { const n = Math.round(w / 0.09); for (let i = 0; i < n; i++) k.tri('#5c564e', [-w / 2 + (i * w) / n, y + 0.01, -0.454], [-w / 2 + ((i + 0.5) * w) / n, y - 0.07, -0.45], [-w / 2 + ((i + 1) * w) / n, y + 0.01, -0.454]); });
  }
  // stone bar across, a third up
  k.box(TRIM, -w / 2, w / 2, 35.72, 35.8, -0.5, -0.38);
}

/** crocketed hood over a bell window, and the frieze of hanging arches under the cornice */
function crown(k: StoneKit, w: number, a: number, _h: number) {
  // the hood follows the arch, then sweeps up into its flower
  const h = 1.7;
  const line = (s: number): V2[] => Array.from({ length: 13 }, (_, j): V2 => { const u = j / 12; return [s * a * (1 - u) ** 0.8 * (1 + 0.12 * Math.sin(u * Math.PI)), 37.35 + h * Math.sin((u * Math.PI) / 2.1) ** 1.05 + 0.32 * u ** 6]; });
  for (const s of [-1, 1]) {
    k.bars(TRIM, [{ p: line(s), w: 0.12, d: 0.15 }, { p: line(s).map(([x, y]): V2 => [x * 0.86, y - 0.09]), w: 0.06, d: 0.07 }], 0, 0, 0);
    for (const j of [2, 4, 6, 8, 10]) { const [x, y] = line(s)[j]; k.at(x + s * 0.05, y + 0.04, 0.1, (s * Math.PI) / 2, () => k.bud(TRIM, 0, 0, 0, 0.2)); }
    k.rod(s * a, 34.6, 37.4, 0, 0.045);
    k.lathe(TRIM, [[0.02, 37.1], [0.09, 37.2], [0.09, 37.32], [0.05, 37.38]], s * a, 0.02, 7);
  }
  k.lathe(TRIM, [[0.06, 39.2], [0.05, 39.42], [0.11, 39.46], [0.11, 39.51], [0.05, 39.55]], 0, 0.1, 7);
  k.finial(TRIM, 0, 39.42, 0.1, 0.62);
  const t = new Tracery(0.055);
  const r = 0.27;
  const n = Math.max(1, Math.floor((w - 0.3) / (2 * r)));
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
    const c = s * (w - 0.24 - (2 * i + 1) * r);
    if (Math.abs(c) < 0.2) continue;
    t.line(Array.from({ length: 9 }, (_, j): V2 => { const q = (j * Math.PI) / 8; return [c + Math.cos(q) * r, 39.5 + Math.sin(q) * r]; }), 1);
    k.bars(TRIM, new Tracery(0.04).light(c, r * 0.8, 39.5, 1).bars, 0, 0, 0);
    if (i < n - 1 || Math.abs(c) > 0.5) k.at(c - s * r, 39.36, 0.05, 0, () => { k.lathe(TRIM, [[0.02, -0.1], [0.05, -0.03], [0.03, 0.05], [0.05, 0.14]], 0, 0, 6); k.fine(() => k.ring(4, 0.02, () => k.bud(TRIM, 0, -0.08, 0, 0.08))); });
  }
  k.bars(TRIM, t.bars, 0, 0, 0);
}

/** shafts at the corners of the bell storey under small gables; from them crocketed rods climb to the water spouts */
function corners(k: StoneKit) {
  for (const [x, z] of grown(-0.06)) {
    const a = Math.atan2(x - X, z - Z);
    k.at(x, 0, z, a, () => {
      k.lathe(TRIM, [[0.27, 34.3], [0.27, 34.62], [0.2, 34.74], [0.2, 37.55]], 0, 0.02, 8, [1, 1], Math.PI / 8);
      for (const t of [-1, 0, 1]) k.at(0, 0, 0.02, t * 0.8, () => {
        k.bars(TRIM, [{ p: [[-0.13, 37.5], [0, 37.92], [0.13, 37.5]], w: 0.05, d: 0.06 }], 0, 0, 0.19);
        k.tri(TRIM, [-0.13, 37.5, 0.19], [0.13, 37.5, 0.19], [0, 37.9, 0.19]);
        k.fine(() => k.finial(TRIM, 0, 37.85, 0.2, 0.26));
      });
      k.lathe(TRIM, [[0.2, 37.55], [0.15, 38.0], [0.1, 40.1]], 0, 0.02, 6);
      for (const t of [-0.9, 0, 0.9]) k.at(0, 0, 0.02, t, () => { for (let y = 38.1; y < 40; y += 0.21) k.bud(TRIM, 0, y, 0.15 - (y - 38) * 0.02, 0.13); });
      k.gargoyle(0, 40.22, 0.2, 0, 0.85);
    });
  }
}

/** distance of the helmet's sides from its axis at a height */
const PROFILE: V2[] = [[41.3, 2.12], [44.6, 2.06], [46.4, 1.99], [48.3, 1.86], [49.4, 1.71], [50.3, 1.44], [51.1, 1.02], [51.7, 0.6], [52.15, 0.26]];
const reach = (y: number): number => {
  let i = 0;
  while (i < PROFILE.length - 2 && y > PROFILE[i + 1][0]) i++;
  const [[a, r], [b, q]] = [PROFILE[i], PROFILE[i + 1]];
  return r + ((q - r) * Math.max(0, Math.min(1.2, (y - a) / (b - a))));
};
const HALF = Math.tan(STEP / 2);
const FULL = 2.06 * HALF;

/** openwork of one side, drawn on a strip of even width; it narrows with the helmet */
function web(): Bar[] {
  const t = new Tracery(0.15);
  const F = FULL;
  // shaft in the middle and margins along the ribs
  t.line([[0, 41.3], [0, 47.9]], 1.15);
  for (const s of [-1, 1]) {
    t.line([[s * F * 0.93, 41.3], [s * F * 0.93, 48.2]], 0.9);
    // below: an arch to each half, a tall cusped light over it, a foil in the corner under the strut
    t.arch(s * F * 0.47, F * 0.4, 41.75, 0.9);
    t.light(s * F * 0.47, F * 0.4, 43.35, 0.95).line([[s * F * 0.47, 42.55], [s * F * 0.47, 43.3]], 0.6);
    t.foiled(s * F * 0.62, 44.55, 0.27, 4, 0, 0.8).foiled(s * F * 0.76, 45.25, 0.17, 3, Math.PI / 2, 0.65);
    t.line([[s * F * 0.93, 44.1], [s * F * 0.5, 44.2]], 0.7);
    // struts from the ribs down to the shaft
    t.line([[s * F * 0.95, 46.95], [s * F * 0.5, 45.6], [0, 44.2]], 1.5);
    // between them: foils, then two lights under the band
    t.foiled(s * F * 0.3, 45.75, 0.21, 3, -Math.PI / 2, 0.7).foiled(s * F * 0.42, 46.4, 0.25, 4, 0, 0.75);
    t.light(s * F * 0.27, F * 0.24, 47.25, 0.8).light(s * F * 0.7, F * 0.2, 47.45, 0.8);
    t.line([[s * F * 0.5, 46.7], [s * F * 0.5, 48.2]], 0.8);
  }
  // the vault above the band: one tall arch, two curved lights in it that lean together, foils above
  t.arch(0, F * 0.9, 48.95, 1.1);
  for (const s of [-1, 1]) {
    t.line([[s * F * 0.9, 48.3], [s * F * 0.9, 48.95]], 1.1).light(s * F * 0.44, F * 0.4, 48.85, 0.9);
    t.line([[0, 49.2], [s * F * 0.22, 49.75], [s * F * 0.5, 50.05]], 0.8);
  }
  t.foiled(0, 50.2, 0.3, 4, 0, 0.85).foiled(0, 50.95, 0.22, 3, Math.PI / 2, 0.7);
  return t.bars;
}

function helmet(k: StoneKit) {
  const bars = web().map((b): Bar => ({ ...b, p: b.p.map(([x, y]): V2 => [(x * reach(y)) / 2.06, y]) }));
  k.at(X, 0, Z, TURN, () => {
    k.ring(7, 0, () => {
      k.bars(TRIM, bars, 0, 0, -0.03, 1.7, reach);
      // the same from within, seen through the opposite side
      k.at(0, 0, 0, Math.PI, () => k.bars('#c4b89f', bars, 0, 0, 0.13, 0.6, (y) => -reach(y)));
      // band between the shaft and the vault
      const b = reach(48.25);
      k.box(TRIM, -b * HALF - 0.05, b * HALF + 0.05, 48.17, 48.32, b - 0.14, b + 0.12);
      // openwork parapet on the cornice, and the flower on the ogee before it
      const c = 2.93;
      k.parapet(-c * HALF, c * HALF, 40.5, 1.02, c, TRIM, 0.95);
    });
    // ribs at the corners with crockets all the way up
    k.ring(7, 0, () => {
      const out = (y: number) => reach(y) / Math.cos(STEP / 2);
      const p: V3[] = [];
      for (let y = 40.5; y < 52.2; y += y < 48 ? 1.2 : 0.36) p.push([0, y, out(Math.max(41.3, y)) - 0.02]);
      p.push([0, 52.25, 0.24]);
      k.rib(TRIM, p, 0.11, 6);
      for (let y = 42.2; y < 52; y += y < 48.5 ? 0.5 : 0.36) k.bud(TRIM, 0, y, out(y) + 0.06, 0.3);
      // slim pinnacles at the corners of the parapet, tied to the ribs with iron, and two more before each rib, one over the other
      k.pinnacle(TRIM, 0, 40.5, 3.12, 2.9, 0.34, 0, 5, 0.5);
      k.pinnacle(TRIM, 0, 41.2, 2.5, 3.2, 0.22, 0, 6, 0.5);
      k.pinnacle(TRIM, 0, 44.4, 2.3, 3.1, 0.2, 0, 6, 0.42);
      k.limb('#4a4a48', [0, 42.3, 2.3], [0, 42.3, 3.1], 0.014, 0.014, 4);
    }, STEP / 2);
    // the shafts in the middle of the sides carry pinnacles too
    k.ring(7, 0, () => {
      k.pinnacle(TRIM, 0, 41.3, 2.26, 2.85, 0.24, 0, 5, 0.46);
      k.pinnacle(TRIM, 0, 44.3, 2.2, 3.3, 0.22, 0, 6, 0.4);
      for (const s of [-1, 1]) for (const [u, y] of [[0.7, 45.98], [0.35, 45.05]]) k.at(s * FULL * u, y + 0.1, 2.12, 0, () => k.bud(TRIM, 0, 0, 0, 0.16));
    });
    k.lathe(DEEP, [[2.0, 40.55], [0, 40.6]], 0, 0, 7, [1, 1], STEP / 2);
    k.lathe(GLOOM, [[0.03, 52.1], [0.02, 52.1]], 0, 0, 5);
    // stem, crown of leaves, gilt ball and cross
    k.lathe(TRIM, [[0.3, 51.95], [0.24, 52.35], [0.2, 52.62], [0.36, 52.74], [0.37, 52.84], [0.2, 52.95], [0.15, 53.4], [0.17, 53.62], [0.3, 53.8], [0.3, 53.9], [0.12, 54.05], [0.1, 54.4]], 0, 0, 10);
    k.ring(8, 0.08, (i) => { k.bud(TRIM, 0, 53.52 + (i % 2) * 0.08, 0.1, 0.5); k.bud(TRIM, 0, 53.72, 0.05, 0.4); });
    k.ring(7, 0, () => k.bud(TRIM, 0, 51.75, 0.42, 0.24));
  });
  k.at(X, 0, Z, -0.55, () => {
    k.ball('gilt:#e8b83c', [0, 54.68, 0], 0.27, 12);
    k.fine(() => k.ring(8, 0, () => k.rib('gilt:#d9a730', Array.from({ length: 7 }, (_, i): V3 => { const a = -1.4 + i * 0.467; return [0, 54.68 + Math.sin(a) * 0.275, Math.cos(a) * 0.275]; }), 0.018, 4)));
    const G = 'gilt:#d9ab3a';
    k.limb(G, [0, 54.9, 0], [0, 57.0, 0], 0.04, 0.032, 6);
    k.limb(G, [-0.58, 56.25, 0], [0.58, 56.25, 0], 0.032, 0.032, 6);
    for (const [x, y] of [[-0.6, 56.25], [0.6, 56.25], [0, 57.05]]) for (const [a, b] of [[0, 0.05], [0.05, 0], [-0.05, 0], [0, -0.05]]) k.ball(G, [x + a, y + b, 0], [0.045, 0.045, 0.03], 6);
    k.fine(() => { for (const s of [-1, 1]) for (const e of [-1, 1]) k.limb(G, [s * 0.05, 56.25 + e * 0.2, 0], [s * 0.2, 56.25 + e * 0.05, 0], 0.013, 0.013, 4); });
  });
}
