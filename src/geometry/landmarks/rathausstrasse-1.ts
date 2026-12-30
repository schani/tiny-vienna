import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { backs } from '../heroes/backs';
import { clearStamps } from './palais-ephrussi/kit';

/**
 * Rathausstraße 1, office building with folded eaves over an open ground floor, on the island between Auerspergstraße and Rathausstraße.
 * Outline and piers to the Rathausstraße: city survey (data.wien.gv.at). Fronts after "1010 Rathausstraße 1" and "Wien-01 Bürogebäude Rathausstraße 1"
 * on Wikimedia Commons, cameras fitted to the outline, axes and heights measured in them. No photograph shows the front to the Rathausstraße:
 * it repeats the others over its surveyed piers. The plant on the roof has its surveyed place; its height is a guess.
 */
type Side = 'n' | 'nw' | 'w' | 'sw' | 's' | 'e';
/** corners, seen from the street from left to right, and how far the street there lies over the foot of the model */
const RING: Pt2[] = [[-1060.24, -329.1], [-1077.15, -332.42], [-1083.67, -327.95], [-1091.33, -288.63], [-1086.95, -282.02], [-1070.04, -278.73]];
const GROUND = [-0.7, -0.28, -0.04, 0.5, 0.5, 0];
const SIDES: Side[] = ['n', 'nw', 'w', 'sw', 's', 'e'];
/** how far the glass at street level stands behind the piers */
const WALK = [4.4, 2.1, 2.3, 2.1, 3.7, 2.4];
const BEIGE = 'metal#b5aa9b', POST = 'metal#aca192', PIER = 'metal#a39888', SLOT = '#24221f', BLACK = 'metal#26282a', BLIND = '#666761', SPANDREL = '#878b8b';
const GLASS = ['sky#8e9da5', 'sky#87979f', 'sky#95a3aa', 'sky#7f9099', 'sky#8b9aa1'];
/** joints of the belts, soffit, underside of the lowest belt */
const BELTS = [8.77, 15.215, 21.65], SOFFIT = 4.8, BEAM = 8.34, HALF = 3.22;
/** eaves: place along the side and height */
const EAVES: Record<Side, Pt2[]> = {
  n: [[0, 27.8], [10.7, 26.15], [17.23, 28.3]], nw: [[0, 28.3], [7.9, 28.3]], w: [[0, 28.3], [17.3, 26.35], [40.06, 28.3]],
  sw: [[0, 28.3], [7.93, 28.3]], s: [[0, 28.3], [6.35, 25.95], [17.23, 27.8]], e: [[0, 27.8], [27.9, 26.2], [51.32, 27.8]],
};
/** bays of the high storeys, bays of the top storey before and after the fold */
const BAYS: Record<Side, [number, number, number]> = { n: [8, 8, 8], nw: [3, 3, 0], w: [18, 16, 20], sw: [2, 2, 0], s: [8, 8, 8], e: [18, 19, 17] };

const hash = (a: number, b: number): number => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };
const eave = (s: Side, x: number, l: number): number => {
  const e = EAVES[s], t = (x / l) * e[e.length - 1][0], i = t < e[1][0] || e.length < 3 ? 0 : 1, [a, b] = [e[i], e[i + 1]];
  return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]);
};
/**
 * Height in the model of a point that is to lie `up` over the street, where the street lies `d` over the foot: what is lower than 0.36 m sinks
 * with a street that lies below the foot, see buildingLift in terrain.ts, but nothing rises with one above it.
 */
const lay = (d: number, up: number): number => (d + up >= 0.36 ? d + up : d >= 0 ? d + up : (up - 2.25 * d) / (1 - 6.25 * d));
/** the outline moved inwards, each side by its own measure */
function inset(d: number[]): Pt2[] {
  const n = RING.length, lines = RING.map((a, i) => {
    const b = RING[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]), [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return { p: [a[0] + v * d[i], a[1] - u * d[i]] as Pt2, u: [u, v] as Pt2 };
  });
  return RING.map((_, i) => {
    const [f, g] = [lines[(i + n - 1) % n], lines[i]], c = f.u[0] * g.u[1] - f.u[1] * g.u[0];
    const t = ((g.p[0] - f.p[0]) * g.u[1] - (g.p[1] - f.p[1]) * g.u[0]) / c;
    return [f.p[0] + f.u[0] * t, f.p[1] + f.u[1] * t];
  });
}
/** depth of the glass behind the face of the posts */
const G = -0.17;

/** two posts with a dark slot between them; y1 on either side, for the slope under the eaves */
function post(q: Part, x: number, w: number, y0: number, y1: (x: number) => number): void {
  const t = (w - 0.07) / 2;
  for (const [a, b] of [[x - w / 2, x - w / 2 + t], [x + w / 2 - t, x + w / 2]]) {
    const [u, v] = [y1(a), y1(b)];
    q.quad(POST, [a, y0, 0], [b, y0, 0], [b, v, 0], [a, u, 0]);
    q.quad(POST, [b, y0, 0], [b, y0, G], [b, v, G], [b, v, 0], 0.92);
    q.quad(POST, [a, y0, G], [a, y0, 0], [a, u, 0], [a, u, G], 0.92);
  }
  q.flat(SLOT, x - 0.035, x + 0.035, y0, Math.min(y1(x - 0.035), y1(x + 0.035)), -0.12);
}
const strip = (q: Part, m: Mat, a: number, b: number, lo: (x: number) => number, hi: (x: number) => number, z: number, light = 1): void =>
  q.quad(m, [a, lo(a), z], [b, lo(b), z], [b, hi(b), z], [a, hi(a), z], light);

/** one sheet of glass over two floors, with the edge of the floor behind it and now and then a blind drawn half down */
function sheet(q: Part, s: Side, a: number, b: number, y0: number, y1: (x: number) => number, mid: (x: number) => number): void {
  const m = GLASS[Math.floor(hash(a * 1.7, y0 + 3) * GLASS.length)], floor = y0;
  if (s === 'nw' || s === 'sw') {
    // set back windows between wide posts
    const top = Math.min(y1(a), y1(b)), k = mid((a + b) / 2);
    if (s === 'nw') {
      for (const [lo, hi] of [[floor, k - 0.3], [k + 0.3, top]]) q.pane({ x: (a + b) / 2, w: b - a, lo, hi }, G - 0.12, '#80827e', 2, 1, 0.075, '#87979f');
      q.box(SPANDREL, a, b, k - 0.3, k + 0.3, G - 0.12, G - 0.02);
    } else {
      q.flat('sky#7c898b', a, b, floor, top, G);
      q.flat(SPANDREL, a, b, k - 0.12, k + 0.12, G + 0.006);
      q.detail(0.03, () => { for (let y = floor + 0.12; y < top; y += 0.16) if (Math.abs(y - k) > 0.2) q.flat('#6c7678', a, b, y, y + 0.02, G + 0.005); });
    }
    return;
  }
  strip(q, m, a, b, () => floor, y1, G);
  q.detail(0.03, () => strip(q, '#5d686d', a, b, (x) => mid(x) - 0.02, (x) => mid(x) + 0.02, G + 0.006));
  const pick = hash(a, y0 * 3 + 1);
  if (pick < 0.16) { const c = a + (b - a) * (0.2 + hash(b, y0) * 0.3); q.detail(0.1, () => q.flat('#a9b1b3', c, c + 0.13, floor + 0.1, mid(c) - 0.35, G + 0.005)); }
}

function storeys(q: Part, s: Side, l: number): void {
  const [n, t0, t1] = BAYS[s], edge = 0.5, corner = s === 'nw' || s === 'sw' ? 0.62 : edge;
  const top = (x: number) => eave(s, x, l) - 0.36;
  const bays = (xs: number[], w: number, y0: number, y1: (x: number) => number, mid: (x: number) => number) => {
    for (let i = 0; i + 1 < xs.length; i++) sheet(q, s, xs[i] + (i ? w / 2 : corner), xs[i + 1] - (i + 2 < xs.length ? w / 2 : corner), y0, y1, mid);
    for (const x of xs.slice(1, -1)) post(q, x, w, y0, y1);
    // ends: a broad sheet round the corner, slot, narrow post
    for (const [a, b, c, d] of [[0, corner - 0.2, corner - 0.13, corner], [l - corner + 0.2, l, l - corner, l - corner + 0.13]]) {
      strip(q, POST, a, b, () => y0, y1, 0); strip(q, POST, c, d, () => y0, y1, 0);
      const g = a < 1 ? [b, c] : [d, a]; strip(q, SLOT, g[0], g[1], () => y0, y1, -0.12);
      const e = a < 1 ? d : c;
      q.quad(POST, [e, y0, 0], [e, y0, G - 0.12], [e, y1(e), G - 0.12], [e, y1(e), 0], 0.92);
    }
  };
  const even = Array.from({ length: n + 1 }, (_, i) => (l * i) / n);
  for (const k of [0, 1]) { const y0 = BELTS[k] + 0.24, y1 = BELTS[k + 1] - 0.24; bays(even, 0.39, y0, () => y1, () => BELTS[k] + HALF); }
  const e = EAVES[s], fold = t1 ? (e[1][0] / e[2][0]) * l : l;
  const upper = [...Array.from({ length: t0 }, (_, i) => (fold * i) / t0), ...(t1 ? Array.from({ length: t1 }, (_, i) => fold + ((l - fold) * i) / t1) : []), l];
  bays(upper, t1 ? 0.27 : 0.39, BELTS[2] + 0.24, top, (x) => (BELTS[2] + eave(s, x, l)) / 2);
}

/** folded edge of the roof: two strips with a dark joint, capped, down to the flat roof behind */
function eaves(p: Part, roof: number): void {
  const [out, back] = [inset(SIDES.map(() => -0.04)), inset(SIDES.map(() => 0.5))];
  SIDES.forEach((s, i) => {
    const j = (i + 1) % 6, l = Math.hypot(RING[j][0] - RING[i][0], RING[j][1] - RING[i][1]), e = EAVES[s], whole = e[e.length - 1][0];
    const at = (r: Pt2[], t: number): Pt2 => [r[i][0] + (r[j][0] - r[i][0]) * t, r[i][1] + (r[j][1] - r[i][1]) * t];
    for (let k = 0; k + 1 < e.length; k++) {
      const [t, u] = [e[k][0] / whole, e[k + 1][0] / whole], [y, z] = [e[k][1], e[k + 1][1]];
      const face = (m: Mat, r: Pt2[], a: number, b: number, flip = false, light = 1) => {
        const [c, d] = [at(r, t), at(r, u)], v: V3[] = [[c[0], y + a, c[1]], [d[0], z + a, d[1]], [d[0], z + b, d[1]], [c[0], y + b, c[1]]];
        if (flip) p.quad(m, v[1], v[0], v[3], v[2], light); else p.quad(m, v[0], v[1], v[2], v[3], light);
      };
      face(BEIGE, out, -0.4, -0.24); face(SLOT, RING, -0.25, -0.17); face(BEIGE, out, -0.18, 0);
      const [a, b, c, d] = [at(out, t), at(out, u), at(back, u), at(back, t)];
      p.quad(BEIGE, [a[0], y, a[1]], [b[0], z, b[1]], [c[0], z - 0.03, c[1]], [d[0], y - 0.03, d[1]]);
      // under side of the strips over the glass
      const g = inset(SIDES.map(() => -G)), [f, h] = [at(g, u), at(g, t)];
      p.quad(SLOT, [h[0], y - 0.38, h[1]], [f[0], z - 0.38, f[1]], [b[0], z - 0.4, b[1]], [a[0], y - 0.4, a[1]]);
      p.quad('#8d8a83', [c[0], roof, c[1]], [d[0], roof, d[1]], [d[0], y - 0.03, d[1]], [c[0], z - 0.03, c[1]]);
    }
    if (l < 1) throw new Error('side too short');
  });
  p.volume(back, roof, roof, '#8f8c86', null);
}

/** middle and width of the piers of a side; those at the corners lie half beyond its ends */
function piers(s: Side, l: number): Pt2[] {
  if (s === 'nw' || s === 'sw') return [[0.55, 1.1], [l - 0.55, 1.1]];
  if (s === 'e') return Array.from({ length: 10 }, (_, k): Pt2 => [0.375 + 5.6 * k, 0.75]).map(([x, w], k, a) => (k === a.length - 1 ? [l - 0.375, w] : [x, w]));
  const n = s === 'w' ? 9 : 4;
  return Array.from({ length: n + 1 }, (_, k): Pt2 => (k === 0 ? [0.42, 0.84] : k === n ? [l - 0.42, 0.84] : [(l * k) / n, 0.95]));
}

/** piers, windows over the walk with the black band below them */
function lower(q: Part, s: Side, l: number): void {
  const list = piers(s, l), deep = s === 'e' ? -0.75 : -1.45, z = s === 'e' ? -0.6 : -0.8;
  q.box(BEIGE, 0, l, BEAM, BELTS[0] - 0.24, z, 0);
  for (const [x, w] of list) {
    const [a, b] = [x - w / 2, x + w / 2], y = -0.3;
    q.box(PIER, a, b, y, BEAM, deep, 0, true);
    // sheets of the cladding
    q.detail(0.012, () => { for (const h of [2.55, 5.45]) q.flat('#5e574d', a, b, h, h + 0.012, 0.003); });
  }
  for (let k = 0; k + 1 < list.length; k++) {
    const [a, b] = [list[k][0] + list[k][1] / 2, list[k + 1][0] - list[k + 1][1] / 2];
    q.box(BLACK, a, b, SOFFIT, 5.55, z - 0.3, z + 0.12, true);
    q.flat(BLACK, a, b, BEAM - 0.14, BEAM, z + 0.05);
    const blinds = s === 's' || (s === 'e' && k % 3 !== 1);
    if (blinds) {
      q.flat(BLIND, a, b, 5.55, BEAM, z);
      q.detail(0.045, () => { for (let y = 5.62; y < BEAM - 0.14; y += 0.09) q.quad('#8b8b83', [a, y, z + 0.035], [b, y, z + 0.035], [b, y + 0.045, z + 0.004], [a, y + 0.045, z + 0.004]); });
      for (const t of [1, 2]) { const c = a + ((b - a) * t) / 3; q.box(BLACK, c - 0.015, c + 0.015, 5.55, BEAM, z, z + 0.05); }
    } else {
      const cuts = s === 'nw' || s === 'sw' ? [a, a + (b - a) * 0.17, a + (b - a) * 0.8, b] : [a, a + (b - a) * 0.62, b];
      for (let i = 0; i + 1 < cuts.length; i++) q.pane({ x: (cuts[i] + cuts[i + 1]) / 2, w: cuts[i + 1] - cuts[i], lo: 5.55, hi: BEAM }, z, '#26282a', 1, 1, 0.07, '#5d6a6e');
      for (const c of cuts.slice(1, -1)) q.box(BLACK, c - 0.06, c + 0.06, 5.55, BEAM, z, z + 0.14);
    }
  }
}

/** glass wall behind the walk: shop, offices, doors */
function inner(q: Part, s: Side, l: number, foot: (x: number) => number): void {
  const n = Math.max(1, Math.round(l / 4.4)), y1 = SOFFIT;
  for (let k = 0; k < n; k++) {
    const [a, b] = [(l * k) / n, (l * (k + 1)) / n], sill = lay(Math.max(foot(a), foot(b)), 0.36);
    const shut = (s === 'w' && (k === 1 || k === 4)) || (s === 'n' && k === n - 2) || (s === 's' && k === 0) || (s === 'e' && k % 3 === 2);
    q.box(BLACK, a, b, -0.4, sill, -0.1, 0.03);
    if (shut) {
      q.flat('#2a2c2d', a, b, sill, y1, 0);
      const c = (a + b) / 2;
      q.box(BLACK, c - 1.0, c + 1.0, sill, sill + 2.7, 0, 0.05);
      q.pane({ x: c, w: 1.8, lo: sill, hi: sill + 2.6 }, 0.06, '#1f2122', 2, 1, 0.07, '#39464b');
    } else if (s === 'nw') {
      for (const [u, v, door] of [[0, 0.36, 0], [0.36, 0.64, 1], [0.64, 1, 0]]) q.shop('supermarket', a + (b - a) * u, a + (b - a) * v, sill, 3.75, 0, { frame: '#26282a', unit: [0, l], seed: 0.31, door: !!door, floor: sill });
      q.shop('supermarket', a, b, 3.83, y1, 0, { frame: '#26282a', unit: [0, l], seed: 0.31, floor: sill });
      q.box(BLACK, a, b, 3.75, 3.83, -0.02, 0.06);
    } else {
      const kind = s === 'n' || (s === 'w' && k === 0) ? 'supermarket' : 'bank';
      q.shop(kind, a, b, sill, y1, 0, { frame: '#26282a', unit: kind === 'bank' && s === 'w' ? [(l * 2) / n, l] : [0, l], seed: s === 'w' ? 0.62 : 0.47, floor: sill });
      q.box(BLACK, a, b, 3.72, 3.8, -0.02, 0.05);
    }
    q.box(BLACK, a - 0.05, a + 0.05, sill, y1, -0.02, 0.09);
  }
}

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part(), core = inset(WALK), n = RING.length;
  const between = (i: number, l: number) => (x: number): number => GROUND[i] + ((GROUND[(i + 1) % n] - GROUND[i]) * x) / l;
  SIDES.forEach((s, i) => {
    p.on(RING[i], RING[(i + 1) % n], (q, l) => {
      storeys(q, s, l);
      lower(q, s, l);
      if (s === 'nw') {
        for (const x of [l / 2]) q.text('#e9e8e4', 'BUWOG', x, 22.35, 1.1, 0.12, 0.2, 7);
        q.box('#77756f', l / 2 - 2.3, l / 2 + 2.3, 22.2, 22.27, 0, 0.3);
        q.text('#f1f0ec', 'BILLA', l / 2, 4.93, 0.52, -0.66, 0.05, 6.6);
      }
      if (s === 'n') { q.text('#e9e8e4', 'BUWOG', 4.1, 22.12, 0.98, 0.12, 0.2, 7); q.box('#77756f', 2, 6.2, 21.98, 22.05, 0, 0.3); }
      if (s === 'sw') { q.text('#d8bf86', 'BUWOG', l / 2, 7.0, 0.42, -0.79, 0.01, 7); q.flat('#d8bf86', l / 2 - 0.95, l / 2 + 0.95, 6.78, 6.81, -0.785); }
    });
    p.on(core[i], core[(i + 1) % n], (q, l) => inner(q, s, l, between(i, l)));
  });
  // belts: two strips with a dark joint, round every corner
  const ring = [...RING];
  for (const y of BELTS) p.run(ring, [[G - 0.12, y - 0.24], [0.04, y - 0.24], [0.04, y - 0.045], [-0.05, y - 0.045], [-0.05, y + 0.045], [0.04, y + 0.045], [0.04, y + 0.24], [G - 0.12, y + 0.24]], [BEIGE, BEIGE, SLOT, SLOT, SLOT, BEIGE, BEIGE], true);
  // walk: paving that follows the street, ceiling
  const kerb = inset(SIDES.map(() => 0.02));
  RING.forEach((_, i) => {
    const j = (i + 1) % n, parts = Math.max(1, Math.round(Math.hypot(RING[j][0] - RING[i][0], RING[j][1] - RING[i][1]) / 2.5));
    const at = (r: Pt2[], t: number): V3 => [r[i][0] + (r[j][0] - r[i][0]) * t, lay(GROUND[i] + (GROUND[j] - GROUND[i]) * t, 0.3), r[i][1] + (r[j][1] - r[i][1]) * t];
    for (let k = 0; k < parts; k++) {
      const [t, u] = [k / parts, (k + 1) / parts], [a, b, c, d] = [at(kerb, t), at(kerb, u), at(core, u), at(core, t)];
      p.up('#a7a39b', a, b, c); p.up('#a7a39b', a, c, d);
    }
    const c = inset(SIDES.map(() => 0.8));
    p.quad('#4a4a48', [c[j][0], SOFFIT, c[j][1]], [c[i][0], SOFFIT, c[i][1]], [core[i][0], SOFFIT, core[i][1]], [core[j][0], SOFFIT, core[j][1]], 0.9);
    p.on(core[i], core[j], (q, l) => { for (let x = 1.5; x < l - 0.8; x += 3) q.box('lamp#efe6d2', x - 0.12, x + 0.12, SOFFIT - 0.03, SOFFIT, 1.0, 1.24, true); });
  });
  const ROOF = 25.5;
  eaves(p, ROOF);
  // plant behind the eaves, two lift heads
  p.volume([[-1081.24, -317.17], [-1085.02, -297.79], [-1076.89, -296.2], [-1073.1, -315.61]], ROOF, 28.6, '#9a9893', 'metal#8f9291');
  p.volume([[-1079.67, -328.12], [-1080.58, -323.46], [-1071.23, -321.62], [-1070.32, -326.28]], ROOF, 28.0, '#9a9893', 'metal#8f9291');
  const group = new THREE.Group();
  group.name = 'rathausstrasse-1';
  group.add(...backs(meshes(p, data, 'context-1238')));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
