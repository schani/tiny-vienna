import { lawnShrubs } from './lawnShrubs';
import { shrubs } from './landmarks/water/shrubs';
import { michaelerplatzBeds } from './michaelerplatzBeds';
import { bedAt, trunks } from './michaelerplatzPlan';
import { bowlInsert, gardenBeds } from './elisabethPlan';
import { cutDetails, cutter } from './cutDetails';
import { approach, warningFields } from './stairwell';
import places from './pavingPlaces.json';
import { mark } from '../render/shading';
import { bend } from './life/path';
import * as THREE from 'three';
import { once } from '../render/recipes';
import { breath, due } from '../render/breath';
import { Corners } from './growing';
import earcut from 'earcut';
import type { CityData, Pt2 } from '../types';
import { onGround } from './flora/terraces';
import { buildFlowerBeds, straussGarden } from './flowerbeds';
import { buildGrime, type Verge } from './grime';
import { insideRoad } from './roadRepairs';
import { gardenPath } from './gardenPaths';
import { isPaving, pavingMaterial } from './paving';
import { buildRamps, rampAt, type Ramp } from './ramps';
import { buildRuins, excavationPanel, graniteRim, ribbedCover } from './ruins';
import { getStreetscapeData } from './streetscape';
import {
  bikeGreenTex,
  castIronAtlas,
  concreteSlabTex,
  concreteTex,
  gravelTex,
  grassTex,
  IRON_ROWS,
  shared,
  smooth,
  soilTex,
  tactileTex,
  type SurfaceTex,
} from './streetTextures';

// Real street surfaces from Stadt Wien SIS/FMZK data (see scripts/build_roads.py).

export interface RoadsDetail {
  roadY: number;
  surfaces: Array<[string, string, number, number, number[], ...number[][]]>;
  walls: number[];
  cuts: Array<[number, number, number]>;
  zebras: number[][];
  humps: number[][];
  laneLines: Array<{ pts: number[]; d: number }>;
  arrows: Array<[number, number, number, string]>;
  stopLines: number[][];
  edgeLines?: number[][];
  trams: number[][];
  bike: Array<{ k: string; pts: number[] }>;
  redBikeCrossings?: number[][];
  redBikeLanes?: number[][];
  shelters?: Array<[number, number, number, number, number?]>;
  bz: number[][];
  context?: Array<Array<number | string>>;
  /** what else was read off the photo by eye, scripts/ogd/seen-paint.json */
  seenPaint?: { bikes: number[][]; triangles: Array<Array<number | string>>; surfaces: Array<[string, number[]]>; cycleBlocks: number[][]; zebraRed: number[][]; zebraRainbow: number[][] };
  orthoPaint?: { white: number[][]; yellow: number[][]; words?: Array<[number, number, number, string, number, number, ('oval' | 'blue')?]> };
  features: {
    michaelerExcavation?: number[];
    virgil?: number[];
    magdalena?: number[];
    crosses?: number[][];
    pitCover?: number[];
    disc?: number[];
    ramps?: Ramp[];
    rampHoles?: number[][];
    /** the base of the map: ground without the holes, sides and ledge in pieces with the river they go along, or -1 (scripts/ramps.py) */
    plate?: { sheet: number[][][]; side: number[][]; rim: number[][]; rivers?: Array<{ axis: Pt2[]; edge: Pt2[][] }> };
  };
}

const CARRIAGEWAY = new Set(['FF', 'NN', 'TR', 'TS', 'PA', 'OG']);
const SOFT = new Set(['grass', 'soil']);
/** middle of the Haas-Haus */
const STEFFL: Pt2 = [222, -262];
const LIFT: Record<string, number> = { asphalt: 1.08, guss: 1.3, grass: 0.95, soil: 1.1, bikegreen: 1.0, josef: 1.0, gravel: 1.02 };

export function unflat(a: number[]): Pt2[] {
  const out: Pt2[] = [];
  for (let i = 0; i < a.length; i += 2) out.push([a[i], a[i + 1]]);
  return out;
}

export function pip(x: number, z: number, ring: Pt2[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i];
    const [xj, zj] = ring[j];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-12) + xi) inside = !inside;
  }
  return inside;
}

function hash(x: number, z: number): number {
  const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

interface Surf {
  t: string;
  m: string;
  y: number;
  ang: number;
  outer: Pt2[];
  holes: Pt2[][];
  bb: [number, number, number, number];
  key: string;
  /** its shade hangs on this point */
  shade: Pt2;
}

class SurfaceIndex {
  cells = new Map<number, number[]>();
  constructor(public surfs: Surf[], private cell = 8) {
    surfs.forEach((s, i) => {
      for (let gx = Math.floor(s.bb[0] / cell); gx <= Math.floor(s.bb[2] / cell); gx++)
        for (let gz = Math.floor(s.bb[1] / cell); gz <= Math.floor(s.bb[3] / cell); gz++) {
          const k = gx * 100003 + gz;
          let l = this.cells.get(k);
          if (!l) this.cells.set(k, (l = []));
          l.push(i);
        }
    });
  }
  at(x: number, z: number): Surf | null {
    const l = this.cells.get(Math.floor(x / this.cell) * 100003 + Math.floor(z / this.cell));
    if (!l) return null;
    let best: Surf | null = null;
    for (const i of l) {
      const s = this.surfs[i];
      if (x < s.bb[0] || x > s.bb[2] || z < s.bb[1] || z > s.bb[3]) continue;
      if (pip(x, z, s.outer) && !s.holes.some((h) => pip(x, z, h))) {
        if (!best || s.y > best.y) best = s;
      }
    }
    return best;
  }
}

const UP = [0, 1, 0];
class Bucket {
  private readonly corners = new Corners();
  tri(a: number[], b: number[], c: number[], uvs: number[], { r, g, b: blue }: THREE.Color, n = UP, n1 = n, n2 = n) {
    this.corners.add(a[0], a[1], a[2], n[0], n[1], n[2], uvs[0], uvs[1], r, g, blue);
    this.corners.add(b[0], b[1], b[2], n1[0], n1[1], n1[2], uvs[2], uvs[3], r, g, blue);
    this.corners.add(c[0], c[1], c[2], n2[0], n2[1], n2[2], uvs[4], uvs[5], r, g, blue);
  }
  mesh(mat: THREE.Material): THREE.Mesh | null {
    if (!this.corners.count) return null;
    const m = new THREE.Mesh(this.corners.geometry(false), mat);
    m.receiveShadow = true;
    return m;
  }
}

/** Where photographs show another paving than the city's survey, or a finer kind of it. `road`: also the carriageways; `seen`: in reference/streets. The first that fits counts. */
const PLACES: Array<{ at: number[]; within: number; road?: boolean; type?: string[]; belag: string[]; key: string }> = places;

function matKey(t: string, m: string, cx: number, cz: number): string {
  if (t === 'BL') return 'tactile';
  const road = CARRIAGEWAY.has(t);
  for (const p of PLACES) if (p.belag.includes(m) && (p.type ? p.type.includes(t) : p.road || !road) && Math.hypot(cx - p.at[0], cz - p.at[1]) < p.within) return p.key;
  switch (m) {
    case 'AB':
    case 'RA':
    case 'HA':
    case 'SM':
    case 'MO':
      return 'asphalt';
    case 'GA':
      return road ? 'asphalt' : 'guss';
    case 'GP':
    case 'SB':
      return 'granite';
    case 'GM':
    case 'GO':
      return 'sett';
    case 'KS':
      return 'gravel';
    case 'KL':
      return 'smallsett';
    case 'HS':
      return 'paver';
    case 'ZB':
      return road ? 'beton' : 'concrete';
    case 'ZP':
      return 'slab';
    case 'WI':
      return 'grass';
    case 'BL':
      return 'flower';
    case 'ST':
      return 'shrub';
    case 'KB':
      return 'soil';
    default:
      return road ? 'asphalt' : 'guss';
  }
}

/** Square of the map; the street builder makes one after the other, so that several workers can share the work. */
export type Tile = [x0: number, z0: number, x1: number, z1: number];
/** as far as anything looks beyond its own tile */
const AROUND = 45;

/** The surveyed surfaces with their paving, those around `tile` or all. */
async function survey(detail: RoadsDetail, data: CityData, tile: Tile | null) {
  const excavation = detail.features.michaelerExcavation ? unflat(detail.features.michaelerExcavation) : null;

  // Graben and Kärntner Straße have their own slab patterns (transverse courses)
  const axes: Array<[string, Pt2[]]> = [];
  for (const r of data.roads) {
    if (due()) await breath();
    if (r.name === 'Herrengasse') axes.push(['herren', r.pts]);
    if (r.kind !== 'pedestrian') continue;
    if (r.name === 'Graben') axes.push(['graben', r.pts]);
    else if (r.name === 'Kärntner Straße') axes.push(['kaerntner', r.pts]);
  }
  const segDist = (x: number, z: number, a: Pt2, b: Pt2) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
  };
  const namedStreetAt = (x: number, z: number): string | null => {
    for (const [k, pts] of axes)
      for (let i = 0; i < pts.length - 1; i++) if (segDist(x, z, pts[i], pts[i + 1]) < (k === 'graben' ? 16 : 9)) return k;
    return null;
  };
  // green-coated cycle paths, verified on Opernring and Kärntner Ring
  const ringAxes = data.roads.filter((r) => r.name === 'Opernring' || r.name === 'Kärntner Ring').map((r) => r.pts);
  const onRing = (x: number, z: number) => ringAxes.some((pts) => pts.some((p, i) => i > 0 && segDist(x, z, pts[i - 1], p) < 30));

  if (due()) await breath();
  // ---- surfaces
  const surfs: Surf[] = [];
  for (const rec of detail.surfaces) {
    if (due()) await breath();
    const [t, m, y, ang, outerFlat, ...holeFlats] = rec;
    let x0 = Infinity,
      z0 = Infinity,
      x1 = -Infinity,
      z1 = -Infinity;
    for (let i = 0; i < outerFlat.length; i += 2) {
      const x = outerFlat[i], z = outerFlat[i + 1];
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (z < z0) z0 = z;
      if (z > z1) z1 = z;
    }
    if (tile && (x1 < tile[0] - AROUND || z1 < tile[1] - AROUND || x0 > tile[2] + AROUND || z0 > tile[3] + AROUND)) continue;
    const outer = unflat(outerFlat);
    const cx = (x0 + x1) / 2;
    const cz = (z0 + z1) / 2;
    // The Mehrzweckkarte also records the pool floor as paving. Lower
    // just this slab and its two plinth inserts below the lily pond.
    const basin = (m === 'GA' && holeFlats.length === 2 && Math.hypot(cx + 596.88, cz + 355.405) < 0.2)
      || (m === 'GP' && bowlInsert(cx, cz, 0.2));
    let key = matKey(t, m, cx, cz);
    let a = ang;
    // The survey splits the clover into three raised flower polygons.
    // Retain their substrate, but plant the continuous bed just once.
    if (key === 'flower' && trunks.some(row => row.some(([x, z]) => Math.hypot(x - cx, z - cz) < 3.3))) key = 'soil';
    if (t === 'RW' && onRing(cx, cz)) key = 'bikegreen';
    if (key === 'granite') {
      const street = namedStreetAt(cx, cz);
      // Herrengasse was laid anew in 2016 with everything that belongs to it
      if (street && (street === 'herren' || t === 'FZ' || t === 'GG')) {
        key = street;
        a += Math.PI / 2;
      }
    }
    // the pedestrian streets are paved from wall to wall since 2009; what the survey still calls poured asphalt there is long gone
    if (key === 'guss') {
      const street = Math.hypot(cx - STEFFL[0], cz - STEFFL[1]) < 95 ? 'steffl' : namedStreetAt(cx, cz);
      if (street) key = street;
    }
    surfs.push({ t, m, y: basin ? 0.035 : y, ang: a, outer, holes: holeFlats.map(unflat), bb: [x0, z0, x1, z1], key, shade: (rec as { shade?: Pt2 }).shade ?? outer[0] });
  }
  const index = new SurfaceIndex(surfs);
  const ramps = detail.features.ramps ?? [];
  return {
    surfs, index, excavation,
    plate: detail.features.plate,
    covered: (x: number, z: number): boolean => index.at(x, z) !== null || rampAt(ramps, x, z) !== undefined,
  };
}
/** surfaces of which there are scans, see render/scans.ts */
const SCANNED = { grass: 'G_LAWN', gravel: 'G_PATH', soil: 'G_SOIL', concrete: 'G_CONCRETE', slab: 'G_CONCRETE' } as const;

export const surveyed = (detail: RoadsDetail, data: CityData) => survey(detail, data, null);

/** Everything on the ground of the streets whose place lies in `tile`. */
export async function buildStreets(detail: RoadsDetail, data: CityData, tile: Tile, backing = false): Promise<THREE.Group> {
  const group = new THREE.Group();
  group.name = 'streets';
  const roadY = detail.roadY;
  const { surfs, index, excavation } = await survey(detail, data, tile);
  const heightAt = (x: number, z: number) => index.at(x, z)?.y ?? null;
  const [tx0, tz0, tx1, tz1] = tile;
  const mine = (x: number, z: number) => x >= tx0 && z >= tz0 && x < tx1 && z < tz1;
  const near = (x: number, z: number) => x > tx0 - AROUND && z > tz0 - AROUND && x < tx1 + AROUND && z < tz1 + AROUND;
  const own = surfs.filter(({ bb }) => mine((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2));

  // curb cuts: lowered sidewalk surface around each SIS Gehsteigabsenkung point
  const cutCells = new Map<number, number[]>();
  detail.cuts.forEach((c, i) => {
    for (let gx = Math.floor((c[0] - 3) / 10); gx <= Math.floor((c[0] + 3) / 10); gx++)
      for (let gz = Math.floor((c[1] - 3) / 10); gz <= Math.floor((c[1] + 3) / 10); gz++) {
        const k = gx * 100003 + gz;
        let l = cutCells.get(k);
        if (!l) cutCells.set(k, (l = []));
        l.push(i);
      }
  });
  const lowered = (x: number, z: number, y: number): number => {
    if (y <= roadY + 0.001 || y > 0.33) return y;
    const l = cutCells.get(Math.floor(x / 10) * 100003 + Math.floor(z / 10));
    if (!l) return y;
    let out = y;
    for (const i of l) {
      const [cx, cz, depth] = detail.cuts[i];
      const d = Math.hypot(x - cx, z - cz);
      if (d > 2.4) continue;
      const base = roadY + depth;
      const t = THREE.MathUtils.smoothstep(d, 0.9, 2.4);
      out = Math.min(out, base + (y - base) * t);
    }
    return out;
  };

  const nearCut = (x: number, z: number) =>
    (cutCells.get(Math.floor(x / 10) * 100003 + Math.floor(z / 10)) ?? []).some(
      (i) => Math.hypot(x - detail.cuts[i][0], z - detail.cuts[i][1]) < 3.2
    );
  /** ring with more points where the kerb is lowered */
  const eased = (ring: Pt2[]): Pt2[] =>
    ring.flatMap((p, i) => {
      const q = ring[(i + 1) % ring.length];
      const k = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.6);
      const on = Array.from({ length: k }, (_, j): Pt2 => [p[0] + ((q[0] - p[0]) * j) / k, p[1] + ((q[1] - p[1]) * j) / k]);
      const low = on.map((o) => nearCut(...o));
      return on.filter((_, j) => !j || low[j - 1] || low[j] || low[j + 1]);
    });

  const texDefs: Record<string, () => SurfaceTex> = {
    bikegreen: bikeGreenTex,
    gravel: gravelTex,
    concrete: concreteTex,
    slab: concreteSlabTex,
    grass: grassTex,
    soil: soilTex,
    tactile: tactileTex,
  };
  const texCache = new Map<string, SurfaceTex>();
  const surfTex = (k: string) => {
    let t = texCache.get(k);
    if (!t) texCache.set(k, (t = shared(texDefs[k])));
    return t;
  };
  const buckets = new Map<string, Bucket>();
  const bucket = (k: string) => {
    let b = buckets.get(k);
    if (!b) buckets.set(k, (b = new Bucket()));
    return b;
  };

  if (mine(-590, -345)) group.add(buildFlowerBeds(gardenBeds(), surfTex('soil').tex));
  if (mine(678.7, 255)) group.add(straussGarden(surfTex('soil').tex));
  const crowns = lawnShrubs.flatMap((plant) => {
    if (!mine(plant.x, plant.z)) return [];
    const surface = index.at(plant.x, plant.z);
    return surface?.key === 'grass' ? [{ ...plant, y: surface.y - 0.04 }] : [];
  });
  for (const cluster of shrubs(crowns)) group.add(cluster);
  const beds = michaelerplatzBeds(group, mine);
  for (const s of own) if (s.key === 'flower' || s.key === 'shrub') beds.push({ outer: s.outer, holes: s.holes, y: s.y, shrubs: s.key === 'shrub' });
  group.add(buildFlowerBeds(beds, surfTex('soil').tex));

  const verges: Verge[] = [];
  const tmpC = new THREE.Color();
  // plants grow on it
  for (const s of surfs) if (s.key === 'flower' || s.key === 'shrub') s.key = 'soil';
  for (const s of own) {
    if (due()) await breath();
    const metres = isPaving(s.key) ? 1 : surfTex(s.key).metres;
    const ca = Math.cos(s.ang);
    const sa = Math.sin(s.ang);
    const flat: number[] = [];
    const holeIdx: number[] = [];
    for (const [x, z] of eased(s.outer)) flat.push(x, z);
    for (const h of s.holes) {
      holeIdx.push(flat.length / 2);
      for (const [x, z] of eased(h)) flat.push(x, z);
    }
    const idx = earcut(flat, holeIdx.length ? holeIdx : undefined, 2);
    // Survey boundaries often split continuous turf. Its colour already
    // varies with the soil and mowing passes in world space (gTurf).
    const h = s.key === 'grass' ? 0.5 : hash(...s.shade);
    let tint = (0.95 + h * 0.1) * (LIFT[s.key] ?? 1.04);
    if (s.m === 'RA') tint *= 1.04;
    if (s.key === 'asphalt' && s.t === 'TR') tint *= 0.97;
    tmpC.setRGB(tint, tint, tint * (0.99 + h * 0.02));
    const b = bucket(s.key);
    const gravel = gardenPath(s.m, s.y);
    // A few millimetres of settlement in loose aggregate. The shoulder runs
    // down to the park base, so there is no exposed side underneath the path.
    const level = (x: number, z: number) => gravel ? s.y - 0.011 * Math.pow(hash(x, z), 4) : lowered(x, z, s.y);
    if (gravel || SOFT.has(s.key)) {
      for (const ring of [s.outer, ...s.holes]) {
        const n = ring.length;
        const area = ring.reduce((a, [x, z], i) => a + x * ring[(i + 1) % n][1] - z * ring[(i + 1) % n][0], 0);
        // Into grass on a lawn, out of gravel on a path. Reverse on islands.
        const sign = (area > 0 ? 1 : -1) * (ring === s.outer ? 1 : -1) * (gravel ? -1 : 1);
        const side = ring.map(([x, z], i) => {
          const [u, v] = ring[(i + 1) % n], l = Math.hypot(u - x, v - z) || 1;
          return [sign * (z - v) / l, sign * (u - x) / l];
        });
        const edge = ring.map(([x, z], i) => {
          const [a, b] = side[(i + n - 1) % n], [c, d] = side[i];
          const wear = Math.min(1, 2.7 * Math.hypot(a - c, b - d));
          const w = (gravel ? 0.19 : 0.09) * (0.65 + 0.6 * hash(z, x) + wear);
          const scale = 1 / Math.max(1, Math.hypot(a + c, b + d));
          const offset = (r: number): Pt2 => [x + (a + c) * scale * r, z + (b + d) * scale * r];
          return { wear, lip: offset(gravel ? 0.035 + 0.046 * hash(x, z) : 0), end: offset(w) };
        });
        for (let i = 0; i < n; i++) {
          const j = (i + 1) % n, a = ring[i], next = ring[j], p = edge[i], q = edge[j];
          if (gravel) {
            const point = ([x, z]: Pt2, y: number) => [x, y, z];
            const A = point(a, level(...a)), B = point(next, level(...next)), C = point(q.lip, 0.098), D = point(p.lip, 0.098);
            const face = (u: number[], v: number[], w: number[]) => {
              const uv = ([x, , z]: number[]) => [x / metres, z / metres];
              b.tri(u, v, w, [...uv(u), ...uv(v), ...uv(w)], tmpC);
            };
            if (sign > 0) { face(A, C, B); face(A, D, C); }
            else { face(A, B, C); face(A, C, D); }
          } else {
            const x = (a[0] + next[0]) / 2, z = (a[1] + next[1]) / 2;
            const other = index.at(x - side[i][0] * 0.09, z - side[i][1] * 0.09);
            if (!other || SOFT.has(other.key) || CARRIAGEWAY.has(other.t) || nearCut(x, z)) continue;
          }
          verges.push({ corners: [p.lip, q.lip, q.end, p.end], y: gravel ? 0.104 : s.y + 0.004, wear: (p.wear + q.wear) / 2, gravel });
        }
      }
    }
    const vy: number[] = [];
    for (let i = 0; i < flat.length; i += 2) vy.push(level(flat[i], flat[i + 1]));
    for (let i = 0; i < idx.length; i += 3) {
      let i0 = idx[i],
        i1 = idx[i + 1],
        i2 = idx[i + 2];
      const ny =
        (flat[i1 * 2 + 1] - flat[i0 * 2 + 1]) * (flat[i2 * 2] - flat[i0 * 2]) -
        (flat[i1 * 2] - flat[i0 * 2]) * (flat[i2 * 2 + 1] - flat[i0 * 2 + 1]);
      if (ny < 0) [i1, i2] = [i2, i1];
      const P = (k: number) => [flat[k * 2], vy[k], flat[k * 2 + 1]];
      const U = (k: number) => {
        const x = flat[k * 2],
          z = flat[k * 2 + 1];
        return [(x * ca + z * sa) / metres, (-x * sa + z * ca) / metres];
      };
      b.tri(P(i0), P(i1), P(i2), [...U(i0), ...U(i1), ...U(i2)], tmpC);
    }
  }
  const stations = getStreetscapeData();
  const recess = cutter(stations?.stairwells.flatMap(s =>
    warningFields(s, approach(s, stations.pavilions)).map(field => [field.outline])) ?? []);
  for (const [k, b] of buckets) {
    if (due()) await breath();
    const mat = isPaving(k)
      ? pavingMaterial(k)
      : new THREE.MeshStandardMaterial({
          map: surfTex(k).tex,
          vertexColors: true,
          roughness: SOFT.has(k) ? 0.95 : 0.9,
        });
    if (['asphalt', 'guss', 'sett', 'beton'].includes(k)) mark(mat, 'G_ROAD');
    if (k in SCANNED) mark(mat, SCANNED[k as keyof typeof SCANNED]);
    const mesh = b.mesh(mat);
    if (mesh) {
      mesh.name = `surface-${k}`;
      recess(mesh);
      group.add(mesh);
    }
  }

  if (due()) await breath();
  // ---- curbs & steps between height levels
  // Keep both levels of one run in the same quarter even when the mitre
  // straddles its edge. The distant strip uses only the foot, crest and
  // inside edge. Its ends and ramps are the very same survey points.
  const curbs = new Map<number, { close: Bucket; far: Map<THREE.Color, Bucket> }>();
  const granite = new THREE.Color('#ffffff'), riser = granite.clone();
  const earth = new THREE.Color('#806441');
  const gutter = new THREE.Color('#c3c0b9');
  const firstDetail = group.children.length;
  const W = detail.walls;
  const gullyAt: Array<[number, number, number]> = [];
  let runDist = 0;
  let nextGully = 9;
  /** metres of kerb so far; counted over the whole city, or the joints would not go on from tile to tile */
  let stones = 0;
  /** the last number: `stones` where it begins */
  const wallList: number[][] = [];
  for (let i = 0; i < W.length; i += 7) {
    const [ax, az, bx, bz, lo, hi, kind] = [W[i], W[i + 1], W[i + 2], W[i + 3], W[i + 4], W[i + 5], W[i + 6]];
    const L = Math.hypot(bx - ax, bz - az), from = stones;
    if (L < 1e-3) continue;
    stones += L;
    if (kind === 0 && hi - lo > 0.08) {
      runDist += L;
      while (runDist > nextGully) {
        const t = 1 - (runDist - nextGully) / L;
        const gx = ax + (bx - ax) * t + ((bz - az) / L) * 0.32, gz = az + (bz - az) * t - ((bx - ax) / L) * 0.32;
        if (t >= 0 && t <= 1 && mine(gx, gz)) gullyAt.push([gx, gz, Math.atan2(bz - az, bx - ax)]);
        nextGully += 18 + hash(ax, az) * 14;
      }
    }
    if (!near((ax + bx) / 2, (az + bz) / 2)) continue;
    if (kind === 1 && ax > -602 && ax < -592 && bowlInsert(ax, az, 0.8) && bowlInsert(bx, bz, 0.8)) continue;
    const k = L > 0.6 && (nearCut(ax, az) || nearCut(bx, bz) || nearCut((ax + bx) / 2, (az + bz) / 2)) ? Math.ceil(L / 0.4) : 1;
    for (let j = 0; j < k; j++) {
      const [t0, t1] = [j / k, (j + 1) / k];
      wallList.push([ax + (bx - ax) * t0, az + (bz - az) * t0, ax + (bx - ax) * t1, az + (bz - az) * t1, lo, hi, kind, from + L * t0]);
    }
  }
  // inward normals of the walls that meet in a point, for mitred corners
  const corner = (x: number, z: number, kind: number) => `${Math.round(x * 50)}|${Math.round(z * 50)}|${kind}`;
  const meet = new Map<string, Pt2[]>();
  for (const [ax, az, bx, bz, , , kind] of wallList) {
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 1e-3) continue;
    for (const k of [corner(ax, az, kind), corner(bx, bz, kind)]) meet.set(k, [...(meet.get(k) ?? []), [-(bz - az) / L, (bx - ax) / L]]);
  }
  /** offset by `w` inward from the end of a wall with inward normal n */
  const mitre = (x: number, z: number, kind: number, n: Pt2, w: number): Pt2 => {
    const l = meet.get(corner(x, z, kind))!;
    if (l.length !== 2) return [n[0] * w, n[1] * w];
    const [sx, sz] = [l[0][0] + l[1][0], l[0][1] + l[1][1]];
    const q = sx * sx + sz * sz;
    return q < 0.7 ? [n[0] * w, n[1] * w] : [(sx * 2 * w) / q, (sz * 2 * w) / q];
  };
  /** the stones have moved out of line, and sunk, by up to a centimetre */
  const shoved = (x: number, z: number) => 0.016 * hash(x * 1.7, z * 1.3);
  const sunk = (x: number, z: number) => 0.012 * (hash(z * 2.1, x * 0.9) - 0.6);
  const strip = (curb: Bucket, p: number[][], q: number[][], n: number[][], v: number[], u0: number, u1: number, col: THREE.Color) => {
    for (let k = 1; k < p.length; k++) {
      const [a, b, c, d] = [p[k - 1], q[k - 1], q[k], p[k]];
      const m = [n[k - 1][0] + n[k][0], n[k - 1][1] + n[k][1], n[k - 1][2] + n[k][2]];
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const out = (e[1] * f[2] - e[2] * f[1]) * m[0] + (e[2] * f[0] - e[0] * f[2]) * m[1] + (e[0] * f[1] - e[1] * f[0]) * m[2] > 0;
      const [B, D] = out ? [b, d] : [d, b];
      const [ub, vb, ud, vd] = out ? [u1, v[k - 1], u0, v[k]] : [u0, v[k], u1, v[k - 1]];
      const [nb, nd] = out ? [n[k - 1], n[k]] : [n[k], n[k - 1]];
      curb.tri(a, B, c, [u0, v[k - 1], ub, vb, u1, v[k]], col, n[k - 1], nb, n[k]);
      curb.tri(a, c, D, [u0, v[k - 1], u1, v[k], ud, vd], col, n[k - 1], n[k], nd);
    }
  };
  for (const [ax, az, bx, bz, lo, hi, kind, stones] of wallList) {
    if (!mine((ax + bx) / 2, (az + bz) / 2)) continue;
    if (due()) await breath();
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 1e-3) continue;
    const dx = (bx - ax) / L,
      dz = (bz - az) / L;
    const inx = -dz,
      inz = dx;
    const top = kind === 0 || kind === 2, w = kind === 0 ? 0.18 : 0.3;
    const [ma, mb] = top ? [mitre(ax, az, kind, [inx, inz], 1), mitre(bx, bz, kind, [inx, inz], 1)] : [[inx, inz], [inx, inz]];
    // Individual joints in paving.ts average 1.02 m. The backing can span two
    // stones between changes of alignment, except at a curve or ramp.
    const pieces = kind === 0 ? Math.max(1, Math.round(L / 2.04)) : 1;
    const tint = kind === 2 ? gutter : kind === 1 && hi === 0.34 && lo >= 0.25 ? earth : granite;
    const cx = Math.max(0, Math.min(3, Math.floor(((ax + bx) * 2 - tx0 * 4) / (tx1 - tx0))));
    const cz = Math.max(0, Math.min(3, Math.floor(((az + bz) * 2 - tz0 * 4) / (tz1 - tz0))));
    const quarter = backing ? cx + 4 * cz : 0;
    let pair = curbs.get(quarter);
    if (!pair) curbs.set(quarter, pair = { close: new Bucket(), far: new Map() });
    let from: number[][] | null = null, first: number[][] | null = null, u = stones;
    for (let j = 0; j <= pieces; j++) {
      const t = j / pieces, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
      const m = j === 0 ? ma : j === pieces ? mb : [inx, inz];
      const low = lowered(x, z, hi), out = kind === 0 ? shoved(x, z) : 0;
      const h = low + 0.004 + (kind === 0 ? Math.min(0, Math.max(-(low - lo) * 0.3, sunk(x, z))) : 0);
      const at = (inset: number, y: number) => [x + m[0] * inset, y, z + m[1] * inset];
      // the worn edge
      const r = kind === 0 ? Math.min(0.024 + 0.013 * hash(x * 3, z), Math.max(0, h - lo) * 0.6) : 0;
      const profile = [at(-out, lo), at(-out, h - r)];
      // a quarter turn, as worn by a century of soles
      const turns = [1 / 3, 2 / 3, 1].map((t) => (t * Math.PI) / 2);
      if (kind === 0) for (const t of turns) profile.push(at(-out + r * (1 - Math.cos(t)), h - r + r * Math.sin(t)));
      if (top) {
        const [ix, , iz] = at(w, 0);
        profile.push([ix, lowered(ix, iz, hi) + (low < hi ? 0.014 : 0.004), iz]);
      }
      if (from) {
        const side = [-inx, 0, -inz], up = [0, 1, 0], turned = turns.map((t) => [-inx * Math.cos(t), Math.sin(t), -inz * Math.cos(t)]);
        const v = kind === 2 ? [0.99, 1, 1.3] : [-(h - r - lo) - r, -r, -r / 3, r / 3, r, w];
        const nor = kind === 0 ? [side, side, ...turned, up] : [side, side, up];
        strip(pair.close, from, profile, nor, v, u, stones + L * t, tint);
        if (backing && j === pieces) {
          // Retaining walls must still close the level change when
          // ordinary kerbs are smaller than a pixel in the overview.
          const band = hi - lo > 0.15 ? riser : tint;
          let far = pair.far.get(band);
          if (!far) pair.far.set(band, far = new Bucket());
          const simple = (points: number[][]) => [points[0], points[2], points[5]];
          if (kind === 0) strip(far, simple(first!), simple(profile), [side, turned[0], up], [v[0], 0, w], stones, stones + L, tint);
          else strip(far, first!, profile, nor, v, stones, stones + L, tint);
        }
      }
      u = stones + L * t;
      first ??= profile;
      from = profile;
    }
  }
  const kerb = pavingMaterial('kerb');
  for (const [quarter, { close, far }] of curbs) {
    for (const bucket of [close, ...far.values()]) {
      const cm = bucket.mesh(kerb);
      if (!cm) continue;
      cm.name = 'curbs';
      recess(cm);
      if (backing) {
        const block = 'kerb ' + quarter;
        cm.userData.lod = bucket === close ? { block, over: 0, upTo: 0.02 } : { block, over: 0.02 };
        if (bucket !== close && bucket !== far.get(riser)) cm.userData.fine = 0.14;
      }
      group.add(cm);
    }
  }

  if (due()) await breath();
  // ---- paint
  const white = new Bucket();
  const red = new Bucket();
  // Worn lane paint on the Ring reflects about 56% after the flaking and grime in G_WORN.
  const WHITE = new THREE.Color('#e2e0da');
  const RED = new THREE.Color('#b8503d');
  const BLUE = new THREE.Color('#3f6fb0');
  const quad = (b: Bucket, p: Pt2[], y: number, col = WHITE) => {
    const [a, bb, c, d] = p;
    const ny = (bb[1] - a[1]) * (c[0] - a[0]) - (bb[0] - a[0]) * (c[1] - a[1]);
    const A = [a[0], y, a[1]],
      B = [bb[0], y, bb[1]],
      C = [c[0], y, c[1]],
      D = [d[0], y, d[1]];
    if (ny >= 0) {
      b.tri(A, B, C, [0, 0, 0, 0, 0, 0], col);
      b.tri(A, C, D, [0, 0, 0, 0, 0, 0], col);
    } else {
      b.tri(A, C, B, [0, 0, 0, 0, 0, 0], col);
      b.tri(A, D, C, [0, 0, 0, 0, 0, 0], col);
    }
  };
  const poly = (b: Bucket, ring: Pt2[], y: number, col = WHITE) => {
    const flat: number[] = [];
    for (const [x, z] of ring) flat.push(x, z);
    const idx = earcut(flat, undefined, 2);
    for (let i = 0; i < idx.length; i += 3) {
      let i0 = idx[i],
        i1 = idx[i + 1],
        i2 = idx[i + 2];
      const ny =
        (flat[i1 * 2 + 1] - flat[i0 * 2 + 1]) * (flat[i2 * 2] - flat[i0 * 2]) -
        (flat[i1 * 2] - flat[i0 * 2]) * (flat[i2 * 2 + 1] - flat[i0 * 2 + 1]);
      if (ny < 0) [i1, i2] = [i2, i1];
      b.tri(
        [flat[i0 * 2], y, flat[i0 * 2 + 1]],
        [flat[i1 * 2], y, flat[i1 * 2 + 1]],
        [flat[i2 * 2], y, flat[i2 * 2 + 1]],
        [0, 0, 0, 0, 0, 0],
        col
      );
    }
  };
  const centroid = (r: Pt2[]): Pt2 => {
    let x = 0,
      z = 0;
    for (const p of r) {
      x += p[0];
      z += p[1];
    }
    return [x / r.length, z / r.length];
  };
  const paintY = (x: number, z: number) => (heightAt(x, z) ?? roadY) + 0.012;
  const stroke = (b: Bucket, a: Pt2, c: Pt2, w: number, y: number, col = WHITE) => {
    const dx = c[0] - a[0],
      dz = c[1] - a[1];
    const L = Math.hypot(dx, dz);
    if (L < 1e-4) return;
    const nx = (-dz / L) * w * 0.5,
      nz = (dx / L) * w * 0.5;
    quad(
      b,
      [
        [a[0] + nx, a[1] + nz],
        [c[0] + nx, c[1] + nz],
        [c[0] - nx, c[1] - nz],
        [a[0] - nx, a[1] - nz],
      ],
      y,
      col
    );
  };

  const RAINBOW = ['#c8352f', '#df7f2a', '#e3c12f', '#3f8c4a', '#2f62a8', '#75428f'].map((c) => new THREE.Color(c));
  /** crossings whose ground is coloured between the bars */
  const coloured = [...(detail.seenPaint?.zebraRed ?? []).map((p) => ({ p, rainbow: false })), ...(detail.seenPaint?.zebraRainbow ?? []).map((p) => ({ p, rainbow: true }))];
  const bars = new Map<number[], Pt2[][]>();
  for (const z of detail.zebras) {
    const r = unflat(z);
    const [cx, cz] = centroid(r);
    if (!mine(cx, cz)) continue;
    poly(white, r, paintY(cx, cz));
    const { p } = coloured.find(({ p }) => Math.hypot(p[0] - cx, p[1] - cz) < 9) ?? {};
    if (p) bars.set(p, [...(bars.get(p) ?? []), r]);
  }
  for (const { p, rainbow } of coloured) {
    // bars stand side by side: the ground between two of them is as long as they are
    const list = bars.get(p) ?? [];
    if (list.length < 3) continue;
    const mids = list.map(centroid), [ax, az] = mids[0];
    const [bx, bz] = mids.reduce((q, m) => (Math.hypot(m[0] - ax, m[1] - az) > Math.hypot(q[0] - ax, q[1] - az) ? m : q));
    const L = Math.hypot(bx - ax, bz - az), [dx, dz] = [(bx - ax) / L, (bz - az) / L];
    const along = (m: Pt2) => (m[0] - ax) * dx + (m[1] - az) * dz, across = (m: Pt2) => (m[1] - az) * dx - (m[0] - ax) * dz;
    const row = list.map((r) => ({ t: along(centroid(r)), lo: Math.min(...r.map(across)), hi: Math.max(...r.map(across)) })).sort((a, b) => a.t - b.t);
    row.slice(1).forEach((b, i) => {
      const a = row[i];
      if (b.t - a.t > 1.6 || b.t - a.t < 0.4) return;
      const t = (a.t + b.t) / 2, at = (v: number): Pt2 => [ax + dx * t - dz * v, az + dz * t + dx * v];
      stroke(red, at(Math.max(a.lo, b.lo)), at(Math.min(a.hi, b.hi)), b.t - a.t - 0.02, paintY(...at((a.lo + a.hi) / 2)) - 0.004, rainbow ? RAINBOW[i % 6] : RED);
    });
  }

  // dashed lane lines (3 m line / 3 m gap, as measured on the Ring)
  for (const ln of detail.laneLines) {
    const pts = unflat(ln.pts);
    let phase = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let t = 0;
      while (t < L) {
        const inDash = phase < 3;
        const rem = inDash ? 3 - phase : 6 - phase;
        const step = Math.min(rem, L - t);
        if (inDash) {
          const p0: Pt2 = [a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L];
          const p1: Pt2 = [a[0] + ((b[0] - a[0]) * (t + step)) / L, a[1] + ((b[1] - a[1]) * (t + step)) / L];
          if (mine(...p0)) stroke(white, p0, p1, 0.15, paintY(p0[0], p0[1]));
        }
        t += step;
        phase = (phase + step) % 6;
      }
    }
  }

  // turn arrows, 3 m long, shapes as on the orthophoto: [forward, left] outlines
  const ARROWS: Record<string, Array<Array<[number, number]>>> = {
    through: [
      [[-1.5, 0.1], [0.75, 0.1], [0.75, -0.1], [-1.5, -0.1]],
      [[0.65, 0.26], [1.5, 0], [0.65, -0.26]],
    ],
    left: [
      [[-1.5, 0.1], [0.45, 0.1], [0.45, -0.1], [-1.5, -0.1]],
      [[0.45, 0.1], [0.95, 0.42], [1.08, 0.26], [0.45, -0.1]],
      [[0.72, 0.68], [1.5, 0.62], [1.12, 0.02]],
    ],
  };
  ARROWS.right = ARROWS.left.map((p) => p.map(([u, v]): [number, number] => [u, -v]));
  ARROWS['through;right'] = [
    ...ARROWS.through,
    [[-0.75, 0], [-0.35, -0.3], [-0.45, -0.42], [-0.9, -0.1]],
    [[-0.8, -0.3], [-0.45, -0.85], [-0.1, -0.3]],
  ];
  const mirrored = (parts: Array<Array<[number, number]>>) => parts.map((p) => p.map(([u, v]): [number, number] => [u, -v]));
  ARROWS['through;left'] = mirrored(ARROWS['through;right']);
  ARROWS['left;right'] = [...ARROWS.left, ...ARROWS.right];
  ARROWS['through;left;right'] = [...ARROWS['through;left'], ...ARROWS['through;right']];
  // the lane ends: a long arrow that swings over to the next one
  ARROWS['merge-left'] = [
    [[-2.5, 0.1], [-0.9, 0.1], [-0.84, -0.1], [-2.5, -0.1]],
    [[-0.9, 0.1], [0.75, 0.86], [0.84, 0.68], [-0.84, -0.1]],
    [[0.62, 1.08], [1.75, 1.2], [0.95, 0.42]],
  ];
  ARROWS['merge-right'] = mirrored(ARROWS['merge-left']);
  for (const [x, z, a, kind] of detail.arrows) {
    if (!mine(x, z)) continue;
    const fx = Math.cos(a),
      fz = Math.sin(a);
    const lx = fz,
      lz = -fx;
    const y = paintY(x, z);
    for (const part of ARROWS[kind] ?? []) {
      const ring: Pt2[] = part.map(([u, v]) => [x + fx * u + lx * v, z + fz * u + lz * v]);
      if (ring.length === 4) quad(white, ring, y);
      else poly(white, ring, y);
    }
  }

  // words on the ground: lane destinations, BUS, E-TAXI, FEUERWEHR
  const GLYPHS: Record<string, number[][]> = {
    '-': [[0.15, 0.5, 0.85, 0.5]],
    0: [[0.2, 0, 0, 0.2, 0, 0.8, 0.2, 1, 0.8, 1, 1, 0.8, 1, 0.2, 0.8, 0, 0.2, 0]],
    1: [[0.2, 0.8, 0.55, 1, 0.55, 0]],
    3: [[0, 0.85, 0.2, 1, 0.8, 1, 1, 0.85, 1, 0.65, 0.8, 0.52, 0.35, 0.52], [0.8, 0.52, 1, 0.38, 1, 0.15, 0.8, 0, 0.2, 0, 0, 0.15]],
    5: [[1, 1, 0.1, 1, 0, 0.55, 0.75, 0.6, 1, 0.42, 1, 0.18, 0.8, 0, 0.2, 0, 0, 0.15]],
    A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.4, 0.8, 0.4]],
    B: [[0, 0, 0, 1, 0.8, 1, 1, 0.85, 1, 0.65, 0.8, 0.52, 0, 0.52], [0.8, 0.52, 1, 0.38, 1, 0.15, 0.8, 0, 0, 0]],
    E: [[1, 1, 0, 1, 0, 0, 1, 0], [0, 0.52, 0.8, 0.52]],
    F: [[1, 1, 0, 1, 0, 0], [0, 0.52, 0.8, 0.52]],
    G: [[1, 0.85, 0.8, 1, 0.2, 1, 0, 0.8, 0, 0.2, 0.2, 0, 0.8, 0, 1, 0.2, 1, 0.45, 0.55, 0.45]],
    H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 0.52, 1, 0.52]],
    I: [[0.5, 0, 0.5, 1]],
    L: [[0, 1, 0, 0, 1, 0]],
    N: [[0, 0, 0, 1, 1, 0, 1, 1]],
    O: [[0.2, 0, 0, 0.2, 0, 0.8, 0.2, 1, 0.8, 1, 1, 0.8, 1, 0.2, 0.8, 0, 0.2, 0]],
    P: [[0, 0, 0, 1, 0.8, 1, 1, 0.85, 1, 0.62, 0.8, 0.48, 0, 0.48]],
    R: [[0, 0, 0, 1, 0.8, 1, 1, 0.85, 1, 0.65, 0.8, 0.5, 0, 0.5], [0.4, 0.5, 1, 0]],
    S: [[1, 0.85, 0.8, 1, 0.2, 1, 0, 0.85, 0, 0.65, 0.2, 0.53, 0.8, 0.47, 1, 0.35, 1, 0.15, 0.8, 0, 0.2, 0, 0, 0.15]],
    T: [[0, 1, 1, 1], [0.5, 1, 0.5, 0]],
    U: [[0, 1, 0, 0.2, 0.2, 0, 0.8, 0, 1, 0.2, 1, 1]],
    W: [[0, 1, 0.25, 0, 0.5, 0.8, 0.75, 0, 1, 1]],
    X: [[0, 0, 1, 1], [0, 1, 1, 0]],
    Z: [[0, 1, 1, 1, 0, 0, 1, 0]],
  };
  for (const [x, z, a, text, w, h, sign] of detail.orthoPaint?.words ?? []) {
    if (!mine(x, z)) continue;
    const fx = Math.cos(a),
      fz = Math.sin(a);
    const rx = -fz,
      rz = fx;
    const y = paintY(x, z);
    if (sign === 'oval') {
      // a speed sign, stretched for the driver
      const oval = (k: number): Pt2[] => Array.from({ length: 32 }, (_, i) => [Math.cos(i * 0.19635) * (w / 2 + 0.55) * k, Math.sin(i * 0.19635) * (h / 2 + 0.75) * k]).map(([u, v]): Pt2 => [x + rx * u + fx * v, z + rz * u + fz * v]);
      poly(red, oval(1), y - 0.006, RED);
      poly(white, oval(0.82), y - 0.004);
    } else if (sign === 'blue') poly(red, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): Pt2 => [x + rx * u * (w / 2 + 0.3) + fx * v * (h / 2 + 0.3), z + rz * u * (w / 2 + 0.3) + fz * v * (h / 2 + 0.3)]), y - 0.004, BLUE);
    const ink = sign === 'oval' ? { to: red, col: new THREE.Color('#26282a') } : { to: white, col: WHITE };
    const cell = w / text.length;
    const pen = Math.min(0.16, h * 0.1);
    [...text].forEach((ch, i) => {
      const u0 = (i - text.length / 2 + 0.13) * cell;
      for (const line of GLYPHS[ch] ?? []) {
        const P = (k: number): Pt2 => {
          const u = u0 + line[k] * cell * 0.74,
            v = (line[k + 1] - 0.5) * (h - pen);
          return [x + rx * u + fx * v, z + rz * u + fz * v];
        };
        for (let k = 0; k + 3 < line.length; k += 2) stroke(ink.to, P(k), P(k + 2), pen, y, ink.col);
        // rounded corners
        for (let k = 0; k < line.length; k += 2) {
          const [cx, cz] = P(k);
          poly(ink.to, Array.from({ length: 8 }, (_, i): Pt2 => [cx + (Math.sin(i * 0.7854) * pen) / 2, cz + (Math.cos(i * 0.7854) * pen) / 2]), y, ink.col);
        }
      }
    });
  }

  for (const s of detail.edgeLines ?? []) {
    const a: Pt2 = [s[0], s[1]],
      b: Pt2 = [s[2], s[3]];
    if (!mine((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    const L = Math.hypot(dx, dz);
    const sh = 0.12 / L;
    stroke(white, [a[0] + dx * sh, a[1] + dz * sh], [b[0] - dx * sh, b[1] - dz * sh], 0.15, paintY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
  }
  // lines read off the orthophoto (scripts/build_paint.py): dashes, solid lines, hatched areas, give-way triangles
  const YELLOW = new THREE.Color('#dcae2e');
  for (const [key, b, col] of [
    ['white', white, WHITE],
    ['yellow', red, YELLOW],
  ] as const) {
    for (const s of detail.orthoPaint?.[key] ?? []) {
      const mx = (s[0] + s[2]) / 2,
        mz = (s[1] + s[3]) / 2;
      const sf = mine(mx, mz) && index.at(mx, mz);
      if (!sf || !(CARRIAGEWAY.has(sf.t) || sf.key === 'gravel')) continue;
      stroke(b, [s[0], s[1]], [s[2], s[3]], s[4], sf.y + 0.011, col);
    }
  }

  for (const s of detail.stopLines) if (mine((s[0] + s[2]) / 2, (s[1] + s[3]) / 2)) stroke(white, [s[0], s[1]], [s[2], s[3]], 0.5, paintY((s[0] + s[2]) / 2, (s[1] + s[3]) / 2));

  // bicycle markings
  const bikePicto = (x: number, z: number, a: number, y: number) => {
    const fx = Math.cos(a),
      fz = Math.sin(a);
    const lx = fz,
      lz = -fx;
    const P = (u: number, v: number): Pt2 => [x + fx * u + lx * v, z + fz * u + lz * v];
    for (const wu of [-0.5, 0.5]) {
      const seg = 24;
      for (let k = 0; k < seg; k++) {
        const a0 = (k / seg) * Math.PI * 2,
          a1 = ((k + 1) / seg) * Math.PI * 2;
        stroke(white, P(wu + Math.cos(a0) * 0.32, Math.sin(a0) * 0.32), P(wu + Math.cos(a1) * 0.32, Math.sin(a1) * 0.32), 0.09, y);
      }
    }
    stroke(white, P(-0.5, 0), P(-0.1, 0.35), 0.09, y);
    stroke(white, P(-0.1, 0.35), P(0.35, 0.35), 0.09, y);
    stroke(white, P(0.35, 0.35), P(0.5, 0), 0.09, y);
    stroke(white, P(-0.5, 0), P(0.05, 0), 0.09, y);
    stroke(white, P(0.05, 0), P(0.35, 0.35), 0.09, y);
    stroke(white, P(0.35, 0.35), P(0.42, 0.5), 0.09, y);
    stroke(white, P(-0.15, 0.48), P(0.0, 0.48), 0.09, y);
  };
  const seen = detail.seenPaint;
  const GREEN = new THREE.Color('#5d8a63');
  for (const [colour, flat] of seen?.surfaces ?? []) {
    const ring = unflat(flat), [cx, cz] = centroid(ring);
    if (mine(cx, cz)) poly(red, ring, paintY(cx, cz) - 0.004, colour === 'green' ? GREEN : RED);
  }
  for (const [x, z, a] of seen?.bikes ?? []) if (mine(x, z)) bikePicto(x, z, a, paintY(x, z));
  for (const t of seen?.triangles ?? []) {
    const ring = unflat(t.slice(0, 6) as number[]), [cx, cz] = centroid(ring);
    if (!mine(cx, cz)) continue;
    const y = paintY(cx, cz);
    if (t[6] === 'redborder') {
      poly(red, ring, y, RED);
      poly(white, ring.map(([x, z]): Pt2 => [cx + (x - cx) * 0.62, cz + (z - cz) * 0.62]), y + 0.002);
    } else poly(white, ring, y);
  }
  // two rows of blocks beside a cycle crossing
  for (const [x0, z0, x1, z1] of seen?.cycleBlocks ?? []) {
    if (!mine((x0 + x1) / 2, (z0 + z1) / 2)) continue;
    const L = Math.hypot(x1 - x0, z1 - z0), [dx, dz] = [(x1 - x0) / L, (z1 - z0) / L];
    for (let t = 0.25; t < L - 0.25; t += 1)
      for (const s of [-1, 1]) {
        const [x, z] = [x0 + dx * t - dz * s * 1.05, z0 + dz * t + dx * s * 1.05];
        stroke(white, [x - dx * 0.25, z - dz * 0.25], [x + dx * 0.25, z + dz * 0.25], 0.5, paintY(x, z));
      }
  }
  for (const lane of (detail.redBikeLanes ?? []).map(unflat))
    lane.slice(1).forEach((b, i) => {
      const a = lane[i];
      if (!mine((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) return;
      const y = paintY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      stroke(red, a, b, 1.9, y - 0.002, RED);
      if (i % 3 === 1) bikePicto(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), y + 0.002);
    });
  const redSet = detail.redBikeCrossings ?? [];
  for (const bk of detail.bike) {
    const pts = unflat(bk.pts);
    if (bk.k === 'x') {
      const [mx, mz] = centroid(pts);
      const isRed = redSet.some(([rx, rz]) => Math.hypot(mx - rx, mz - rz) < 3);
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i],
          b = pts[i + 1];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.2 || !mine((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)) continue;
        const dx = (b[0] - a[0]) / L,
          dz = (b[1] - a[1]) / L;
        const nx = -dz,
          nz = dx;
        const y = paintY((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        if (isRed) stroke(red, a, b, 1.9, y - 0.002, RED);
        for (let t = 0.25; t < L; t += 1.0) {
          for (const s of [-1, 1]) {
            const cx = a[0] + dx * t + nx * s * 1.05,
              cz = a[1] + dz * t + nz * s * 1.05;
            quad(
              white,
              [
                [cx - dx * 0.25 - nx * 0.25, cz - dz * 0.25 - nz * 0.25],
                [cx + dx * 0.25 - nx * 0.25, cz + dz * 0.25 - nz * 0.25],
                [cx + dx * 0.25 + nx * 0.25, cz + dz * 0.25 + nz * 0.25],
                [cx - dx * 0.25 + nx * 0.25, cz - dz * 0.25 + nz * 0.25],
              ],
              y
            );
          }
        }
      }
    } else {
      const every = bk.k === 'c' || bk.k === 'm' ? 28 : 36;
      let acc = every * 0.4;
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i],
          b = pts[i + 1];
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        while (acc < L) {
          const x = a[0] + ((b[0] - a[0]) * acc) / L,
            z = a[1] + ((b[1] - a[1]) * acc) / L;
          const s = mine(x, z) ? index.at(x, z) : null;
          if (s?.key === 'bikegreen') {
            const disc: Pt2[] = [];
            for (let k = 0; k < 40; k++) disc.push([x + Math.cos((k / 40) * Math.PI * 2) * 0.95, z + Math.sin((k / 40) * Math.PI * 2) * 0.95]);
            poly(red, disc, s.y + 0.01, BLUE);
          }
          if (s && !SOFT.has(s.key)) bikePicto(x, z, Math.atan2(b[1] - a[1], b[0] - a[0]), s.y + 0.012);
          acc += every;
        }
        acc -= L;
      }
    }
  }

  // Stephansplatz: Virgilkapelle (light stone) and Maria-Magdalena-Kapelle (dark stone) outlines
  const outline = (flatPts: number[] | undefined, col: THREE.Color, w: number) => {
    if (!flatPts) return;
    const r = unflat(flatPts);
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length];
      if (mine(...a)) stroke(white, a, b, w, paintY(a[0], a[1]) - 0.006, col);
    }
  };
  outline(detail.features.magdalena, new THREE.Color('#6f6b66'), 0.22);
  outline(detail.features.virgil, new THREE.Color('#ebe7de'), 0.26);

  // Stephansplatz: dark Latin crosses inlaid in the granite (former cemetery)
  const CROSS = new THREE.Color('#5c5955');
  for (const [x, z, a] of detail.features.crosses ?? []) {
    if (!mine(x, z)) continue;
    const fx = Math.cos(a),
      fz = Math.sin(a);
    const y = paintY(x, z) - 0.006;
    stroke(white, [x - fx * 1.1, z - fz * 1.1], [x + fx * 0.65, z + fz * 0.65], 0.13, y, CROSS);
    stroke(white, [x + fx * 0.15 - fz * 0.55, z + fz * 0.15 + fx * 0.55], [x + fx * 0.15 + fz * 0.55, z + fz * 0.15 - fx * 0.55], 0.13, y, CROSS);
  }

  // Michaelerplatz: elliptical granite disc with radial joints and a radially laid rim band
  if (detail.features.disc && mine(detail.features.disc[0], detail.features.disc[1])) {
    const [ex, ez, ea, eb] = detail.features.disc;
    const onDisc = (x: number, z: number) => {
      if (excavation && pip(x, z, excavation)) return false;
      return index.at(x, z) !== null;
    };
    const E = (t: number, k: number): Pt2 => [ex + Math.cos(t) * ea * k, ez + Math.sin(t) * eb * k];
    const JOINT = new THREE.Color('#9a968f');
    const rim = new Bucket();
    let run = 0;
    const n = 96;
    for (let i = 0; i < n; i++) {
      const t0 = (i / n) * Math.PI * 2,
        t1 = ((i + 1) / n) * Math.PI * 2;
      const a0 = E(t0, 1),
        a1 = E(t1, 1),
        b0 = E(t0, 1 - 1.1 / ((ea + eb) / 2)),
        b1 = E(t1, 1 - 1.1 / ((ea + eb) / 2));
      const m = E((t0 + t1) / 2, 0.97);
      const step = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), y = paintY(m[0], m[1]) - 0.007;
      if (onDisc(m[0], m[1])) {
        // slabs that point to the middle
        rim.tri([a0[0], y, a0[1]], [b0[0], y, b0[1]], [a1[0], y, a1[1]], [0, run, 1.1, run, 0, run + step], WHITE);
        rim.tri([a1[0], y, a1[1]], [b0[0], y, b0[1]], [b1[0], y, b1[1]], [0, run + step, 1.1, run, 1.1, run + step], WHITE);
      }
      run += step;
      if (i % 2 === 0) {
        for (let k = 0.08; k < 0.92; k += 0.12) {
          const p0 = E(t0, k),
            p1 = E(t0, k + 0.12);
          if (onDisc(p0[0], p0[1]) && onDisc(p1[0], p1[1])) stroke(white, p0, p1, 0.06, paintY(p0[0], p0[1]) - 0.008, JOINT);
        }
      }
    }
    const mesh = rim.mesh(pavingMaterial('burg'));
    if (mesh) group.add(Object.assign(mesh, { name: 'disc-rim' }));
  }

  if (due()) await breath();
  const paintMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 });
  mark(paintMat, 'G_WORN');
  for (const [b, name] of [
    [white, 'paint'],
    [red, 'paint-red'],
  ] as const) {
    const m = b.mesh(paintMat);
    if (m) {
      m.name = name;
      group.add(m);
    }
  }

  if (due()) await breath();
  // ---- tram rails: two grooved rails per OSM track, 1435 mm gauge
  const rails: [Pt2, Pt2][] = [];
  const steel = new Bucket();
  const groove = new Bucket();
  const STEEL = new THREE.Color('#a19f9a');
  const GROOVE = new THREE.Color('#3a3836');
  for (const tr of detail.trams) {
    if (due()) await breath();
    const pts = bend(unflat(tr)) as Pt2[];
    const offs = (o: number): Pt2[] =>
      pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b[0] - a[0],
          dz = b[1] - a[1];
        const L = Math.hypot(dx, dz) || 1;
        return [p[0] - (dz / L) * o, p[1] + (dx / L) * o];
      });
    for (const side of [-0.7175, 0.7175]) {
      const rail = offs(side);
      const gr = offs(side - Math.sign(side) * 0.06);
      for (let i = 0; i < rail.length - 1; i++) {
        if (near(...pts[i]) || near(...pts[i + 1])) rails.push([rail[i], rail[i + 1]]);
        if (!mine(...pts[i])) continue;
        const y = paintY(rail[i][0], rail[i][1]) - 0.002;
        stroke(steel, rail[i], rail[i + 1], 0.08, y, STEEL);
        stroke(groove, gr[i], gr[i + 1], 0.05, y + 0.001, GROOVE);
      }
    }
  }
  const sm = steel.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.6 }));
  if (sm) {
    sm.name = 'tram-rails';
    group.add(sm);
  }
  const gm = groove.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
  if (gm) {
    gm.name = 'tram-grooves';
    group.add(gm);
  }

  if (due()) await breath();
  // ---- speed thresholds (FMZK Fahrbahnschwelle): low granite-sett humps
  const humpTop = new Bucket();
  const humpSide = new Bucket();
  const HUMP = new THREE.Color('#ffffff');
  for (const hf of detail.humps) {
    const r = unflat(hf);
    const [cx, cz] = centroid(r);
    if (!mine(cx, cz)) continue;
    const base = heightAt(cx, cz) ?? roadY;
    const top = base + 0.05;
    const flat: number[] = [];
    for (const [x, z] of r) flat.push(x, z);
    const idx = earcut(flat, undefined, 2);
    for (let i = 0; i < idx.length; i += 3) {
      let i0 = idx[i],
        i1 = idx[i + 1],
        i2 = idx[i + 2];
      const ny =
        (flat[i1 * 2 + 1] - flat[i0 * 2 + 1]) * (flat[i2 * 2] - flat[i0 * 2]) -
        (flat[i1 * 2] - flat[i0 * 2]) * (flat[i2 * 2 + 1] - flat[i0 * 2 + 1]);
      if (ny < 0) [i1, i2] = [i2, i1];
      const P = (k: number) => [flat[k * 2], top, flat[k * 2 + 1]];
      const U = (k: number) => [flat[k * 2], flat[k * 2 + 1]];
      humpTop.tri(P(i0), P(i1), P(i2), [...U(i0), ...U(i1), ...U(i2)], HUMP);
    }
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length];
      humpSide.tri([a[0], base, a[1]], [b[0], base, b[1]], [b[0], top, b[1]], [0, 0, 0, 0, 0, 0], granite);
      humpSide.tri([a[0], base, a[1]], [b[0], top, b[1]], [a[0], top, a[1]], [0, 0, 0, 0, 0, 0], granite);
    }
  }
  const ht = humpTop.mesh(pavingMaterial('sett'));
  if (ht) group.add(ht);
  const hs = humpSide.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));
  if (hs) group.add(hs);

  if (due()) await breath();
  // ---- cast iron: gullies along curbs, manholes on carriageways, covers in pedestrian zones, tree grates
  const iron = new Bucket();
  const covers: [number, number, number, number][] = [];
  const IRON = new THREE.Color('#ffffff');
  const lid = (x: number, z: number, a: number, w: number, l: number, row: number, y: number, round = false) => {
    const fx = Math.cos(a),
      fz = Math.sin(a);
    const v0 = 1 - (row + 1) / IRON_ROWS,
      v1 = 1 - row / IRON_ROWS;
    if (round) {
      const n = 28;
      for (let k = 0; k < n; k++) {
        const a0 = (k / n) * Math.PI * 2,
          a1 = ((k + 1) / n) * Math.PI * 2;
        const c0 = [Math.cos(a0), Math.sin(a0)],
          c1 = [Math.cos(a1), Math.sin(a1)];
        iron.tri(
          [x, y, z],
          [x + c1[0] * w, y, z + c1[1] * w],
          [x + c0[0] * w, y, z + c0[1] * w],
          [0.5, (v0 + v1) / 2, 0.5 + c1[0] * 0.5, v0 + (v1 - v0) * (0.5 + c1[1] * 0.5), 0.5 + c0[0] * 0.5, v0 + (v1 - v0) * (0.5 + c0[1] * 0.5)],
          IRON
        );
      }
      return;
    }
    const lx = -fz,
      lz = fx;
    const p = (u: number, v: number) => [x + fx * u * l + lx * v * w, y, z + fz * u * l + lz * v * w];
    const A = p(-0.5, -0.5),
      B = p(0.5, -0.5),
      C = p(0.5, 0.5),
      D = p(-0.5, 0.5);
    const ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]);
    if (ny >= 0) {
      iron.tri(A, B, C, [0, v0, 1, v0, 1, v1], IRON);
      iron.tri(A, C, D, [0, v0, 1, v1, 0, v1], IRON);
    } else {
      iron.tri(A, C, B, [0, v0, 1, v1, 1, v0], IRON);
      iron.tri(A, D, C, [0, v0, 0, v1, 1, v1], IRON);
    }
  };
  for (const [x, z, a] of gullyAt) {
    const s = index.at(x, z);
    if (s && CARRIAGEWAY.has(s.t)) lid(x, z, a, 0.36, 0.62, 0, s.y + 0.008);
  }
  const carKinds = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service']);
  for (const r of data.roads) {
    if (due()) await breath();
    const ped = r.kind === 'pedestrian';
    if (!carKinds.has(r.kind) && !ped) continue;
    let acc = 6 + hash(r.pts[0][0], r.pts[0][1]) * 20;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i],
        b = r.pts[i + 1];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      while (acc < L) {
        const t = acc / L;
        const dx = (b[0] - a[0]) / L,
          dz = (b[1] - a[1]) / L;
        const side = (hash(a[0] + acc, a[1]) - 0.5) * 2.2;
        const x = a[0] + (b[0] - a[0]) * t - dz * side,
          z = a[1] + (b[1] - a[1]) * t + dx * side;
        const s = mine(x, z) ? index.at(x, z) : null;
        if (s && (CARRIAGEWAY.has(s.t) || s.t === 'FZ')) {
          if (ped || s.t === 'FZ') lid(x, z, Math.atan2(dz, dx), 0.62, 0.62, 2, s.y + 0.006);
          else {
            lid(x, z, 0, 0.33, 0, 1, s.y + 0.006, true);
            if (s.key === 'asphalt') covers.push([x, z, -dz, dx]);
          }
        }
        acc += ped ? 22 + hash(x, z) * 16 : 26 + hash(x, z) * 18;
      }
      acc -= L;
    }
  }
  for (const t of onGround(data.trees)) {
    if (bedAt(t.x, t.z) >= 0) continue;
    const s = mine(t.x, t.z) ? index.at(t.x, t.z) : null;
    if (s && !SOFT.has(s.key) && !gardenPath(s.m, s.y) && !CARRIAGEWAY.has(s.t)) lid(t.x, t.z, 0, 1.4, 1.4, 3, s.y + 0.007);
  }
  const ironMat = new THREE.MeshStandardMaterial({ map: once('cast-iron', castIronAtlas), roughness: 0.6, metalness: 0.3 });
  const im = iron.mesh(ironMat);
  if (im) {
    im.name = 'cast-iron';
    group.add(im);
  }

  if (due()) await breath();
  const flow = getStreetscapeData();
  /** whether a line gets into the tile */
  const passes = (pts: Pt2[]) => pts.some(([x, z], i) => { const [u, v] = pts[Math.max(0, i - 1)]; return Math.max(x, u) > tx0 && Math.min(x, u) < tx1 && Math.max(z, v) > tz0 && Math.min(z, v) < tz1; });
  group.add(
    buildGrime({
      verges, covers,
      repairFits(a, b, half) {
        if (!mine(...a) || !mine(...b)) return false;
        const s = index.at((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
        return !!s && s.key === 'asphalt' && s.t !== 'TR' && s.t !== 'TS' &&
          insideRoad(a, b, half, s.outer, s.holes, rails);
      },
      kerbs: wallList.filter(([, , , , lo, hi, kind]) => kind === 0 && hi > lo),
      roads: data.roads.filter((r) => carKinds.has(r.kind) && passes(r.pts)),
      houses: data.buildings.filter((b) => b.minH < 1 && b.outer.some(([x, z]) => near(x, z))).map((b) => b.outer),
      trees: onGround(data.trees).filter((t) => near(t.x, t.z)).map((t) => [t.x, t.z]),
      bins: (flow?.bins ?? []).map(([x, z]) => [x, z]),
      benches: (flow?.benches ?? []).map(([x, z]) => [x, z]),
      at: (x, z) => {
        const s = mine(x, z) ? index.at(x, z) : null;
        return s && { y: s.y, driven: CARRIAGEWAY.has(s.t), asphalt: s.key === 'asphalt', parking: s.t === 'PA', soft: SOFT.has(s.key) };
      },
    })
  );

  if (due()) await breath();
  // The Hohe Brücke also calls this builder for its own deck and lower street.
  if (detail.features.plate) for (const child of group.children.slice(firstDetail)) child.traverse(cutDetails);
  if (excavation && mine(...excavation[0])) group.add(buildExcavation(excavation, heightAt, detail.features));
  const ramps = (detail.features.ramps ?? []).filter((r) => mine(r.path[0], r.path[1]));
  if (ramps.length) group.add(buildRamps(ramps));
  return group;
}

// Michaelerplatz: open Roman and medieval excavation (Hans Hollein, 1991): granite-clad pit with a rounded
// granite coping, sedum floor, wall remains, a white corrugated half-pipe cover and a railing at the
// Michaelertor end (photos reference/streets/michaelerplatz/1-5.jpg, orthophoto 2025).
export function buildExcavation(
  ring: Pt2[],
  heightAt: (x: number, z: number) => number | null,
  f: RoadsDetail['features']
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'michaelerplatz-excavation';
  const floorY = -2.3;
  let cx = 0,
    cz = 0;
  for (const p of ring) {
    cx += p[0];
    cz += p[1];
  }
  cx /= ring.length;
  cz /= ring.length;
  let rim = 0.27;
  for (const [x, z] of ring) {
    const h = heightAt(x + (x - cx) * 0.08, z + (z - cz) * 0.08);
    if (h !== null) rim = Math.max(rim, h);
  }

  g.add(buildRuins(ring, floorY));

  const copeH = 0.6;
  g.add(graniteRim(ring, floorY, rim));

  // white corrugated half-pipe spanning the pit
  if (f.pitCover) {
    const [x0, z0, x1, z1] = f.pitCover;
    const L = Math.hypot(x1 - x0, z1 - z0);
    const pipe = ribbedCover(L + 0.5);
    pipe.rotation.order = 'YXZ';
    pipe.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set((x0 + x1) / 2, floorY - 0.015, (z0 + z1) / 2);
    pipe.castShadow = true;
    g.add(pipe);
  }

  // railing on the short end toward Michaelertor (southernmost edge)
  let south = 0;
  for (let i = 1; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const s0 = ring[south],
      s1 = ring[(south + 1) % ring.length];
    if (a[1] + b[1] > s0[1] + s1[1]) south = i;
  }
  const panel = excavationPanel(ring[south - 2], ring[south - 1], rim);
  g.add(panel);
  const railMat = new THREE.MeshStandardMaterial({ color: '#3b3d3c', roughness: 0.5, metalness: 0.5 });
  for (const offset of [-0.44, 0.44]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.225), railMat);
    const a = panel.rotation.y;
    brace.rotation.y = a;
    brace.position.set(panel.position.x + Math.cos(a) * offset - Math.sin(a) * 0.11, rim + 1.10, panel.position.z - Math.sin(a) * offset - Math.cos(a) * 0.11);
    g.add(brace);
  }
  for (const k of [south - 4, south - 3, south - 2, south - 1, south]) {
    const a = ring[(k + ring.length) % ring.length],
      b = ring[(k + 1 + ring.length) % ring.length];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.2) continue;
    const rail = new THREE.Mesh(new THREE.BoxGeometry(L, 0.06, 0.06), railMat);
    const dx = (b[1] - a[1]) * 0.09 / L, dz = (a[0] - b[0]) * 0.09 / L;
    rail.position.set((a[0] + b[0]) / 2 + dx, rim + copeH + 0.5, (a[1] + b[1]) / 2 + dz);
    rail.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    g.add(rail);
    for (let j = 0, count = Math.ceil(L / 1.2); j < count || (k === south && j === count); j++) {
      const t = j / count;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), railMat);
      post.position.set(a[0] + (b[0] - a[0]) * t + dx, rim + copeH + 0.25, a[1] + (b[1] - a[1]) * t + dz);
      g.add(post);
    }
  }
  return g;
}
