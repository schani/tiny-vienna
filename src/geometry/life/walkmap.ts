import { plinth } from '../landmarks/museums/plinth';
import { groundHeight } from '../terrain';
import { driveGates, wayFloors, ways } from '../throughWays';
import { landmarkLamp, spanMasts, lampFoot } from '../lampFeet';
import { clippedCrown, lawnShrubs } from '../lawnShrubs';
import { BOOKSHOP_FOOTPRINT } from '../context';
import { outlines, raised, rimSeat } from '../michaelerplatzPlan';
import { markKerbs, type Markings } from './kerbs';
import khm from '../landmarks/khm.json';
import nhm from '../landmarks/nhm.json';
import { stairwell, approach, stopDividers, type Entrance } from '../stairwell';
import { NEUE_BURG_STEPS } from '../heroes/neueBurgSite';
import { gateLeaves, passable, RUNS } from '../railings';
import { OUTLINE, OUTLINE_BOX } from '../../outline';
import type { CityData, Pt2 } from '../../types';
import type { Ramp } from '../ramps';
import { FENCES, PAVING } from '../landmarks/hohe-bruecke/level';
import { BALCONY, CAFE, GATE_FLOOR, meetsWall, TERRACE_WALLS, terraceWay } from '../terrace';
import { BLOCK, GARDEN, GRASS, MARKET, PARKED, ROAD, TRACK, WATER, WalkGrid } from './grid';
import type { TrafficData } from './types';
import { HUTS, TABLES, UMBRELLAS } from '../christmas/sites';
import { gardenTables, kioskExtras, roundTable, streetUmbrellas, underUmbrella } from '../cafeLayout';
import type { StreetscapeData } from '../streetscape';
import solids from './solids.json';
import feet from './statueFeet.json';
import { FRONT_SOLIDS, PAVILION_WALLS } from './frontSolids';
import vestibules from './vestibules.json';

const statueFeet = feet as unknown as Record<string, Pt2[]>;

export interface StatueLite {
  id?: string;
  facing?: number;
  also?: Array<{ x: number; z: number; facing: number; y?: number; scale?: number }>;
  x: number;
  wall?: string;
  scale?: number;
  /** height of its feet */
  y?: number;
  z: number;
  clear?: number;
  lods: Array<{ lo: number[]; hi: number[] }>;
}

export interface StreetscapeLite {
  lamps?: StreetscapeData['lamps'];
  bins?: StreetscapeData['bins'];
  signals?: StreetscapeData['signals'];
  postBoxes?: StreetscapeData['postBoxes'];
  cityLights?: StreetscapeData['cityLights'];
  elevators?: StreetscapeData['elevators'];
  taxi?: StreetscapeData['taxi'];
  bollards?: Array<[number, number, number, string]>;
  benches?: Array<[number, number, number, string]>;
  kiosks?: Array<[number, number, number, number, string]>;
  columns?: Array<[number, number, number, string]>;
  shelters?: Array<[number, number, number, number, number]>;
  schanigarten?: StreetscapeData['schanigarten'];
  umbrellas?: StreetscapeData['umbrellas'];
  tables?: StreetscapeData['tables'];
  pavilions?: Array<[string, number, number[]]>;
  stairwells?: Array<{ x: number; z: number; r: number; len: number; w: number; pit?: Pt2[] }>;
  planters?: Array<Array<[number, number]>>;
  bikeRacks?: Array<[number, number, number, number]>;
  citybikes?: Array<[number, number, number, number]>;
  fountains?: Array<[number, number, number, string, number]>;
  info?: Array<[number, number, number, string]>;
  vending?: Array<[number, number, number, string, number]>;
  phones?: Array<[number, number, number]>;
  pots?: Array<[number, number, number]>;
  treeGrates?: Array<[number, number, number]>;
}

export interface RoadsDetailLite extends Markings {
  surfaces: Array<[string, string, number, number, ...number[][]]>;
  features: { michaelerExcavation?: number[]; ramps?: Ramp[] };
  /** massing blocks beyond the city model: [height, roof colour, x, z, x, z, …] */
  context?: Array<Array<number | string>>;
}

/** Ground floor of a landmark that stands open to the street: rings [[x, z], …] on the map. */
export interface Walks {
  /** height of its paving */
  y: number;
  /** floor that somebody's middle may be over: up to 0.3 m from the walls, and out over the kerb of the building; a ring in a ring is a hole */
  open: Pt2[][];
  /** piers, columns and other things standing on it */
  piers: Pt2[][];
  /** stairs, ramps and terraces with the walls around them: another level than the street, see steps.ts */
  raised?: Pt2[][];
}

/** Stadt Wien SIS surface types (SISBELAGOGD TYPE); index + 1 is stored in WalkGrid.surf. */
export const SURF = ['FF', 'NN', 'TR', 'TS', 'PA', 'OG', 'GG', 'FZ', 'HH', 'UN', 'BL', 'IS', 'EE', 'ST', 'AS', 'RW', 'PH', 'FW'];
const CARRIAGEWAY = new Set(['FF', 'NN', 'TR', 'TS', 'PA', 'OG']);
/** Where a car may be parked: Fahrbahn, Nebenfahrbahn, Parkfläche Fahrbahn/Gehsteig. */
export const PARKABLE = new Set(['FF', 'NN', 'PA', 'PH'].map((t) => SURF.indexOf(t) + 1));

export const unflat = (f: number[]): Pt2[] => {
  const pts: Pt2[] = [];
  for (let k = 0; k + 1 < f.length; k += 2) pts.push([f[k], f[k + 1]]);
  return pts;
};

/** Oriented rectangle corners (three.js yaw convention). */
export const rectPts = (x: number, z: number, yaw: number, w: number, d: number): Pt2[] => {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const p = (a: number, b: number): Pt2 => [x + a * c + b * s, z - a * s + b * c];
  return [p(-w / 2, -d / 2), p(w / 2, -d / 2), p(w / 2, d / 2), p(-w / 2, d / 2)];
};

/** Kärntner Straße tree grates with hardwood seat decks (same rule as streetscape.ts). */
export const deckGrates = (ss: StreetscapeLite) =>
  (ss.treeGrates ?? []).filter(([x, z]) => (ss.benches ?? []).some(([bx, bz, , v]) => v === 'graben' && Math.hypot(bx - x, bz - z) < 1.6));

/** Masts with flags on the pavement of the Josefsplatz, drawn with the front of the Redoute, see fronts/streets/josefsplatz.ts. */
const MASTS: Pt2[] = [[-247.52, -55.46], [-244.21, -58.02], [-240.9, -60.58]];

/** `bare`: without what scripts/build_solids.mjs found, for itself. Rasterise everything a pedestrian must not walk through, plus surface types, heights and the carriageway. */
export function buildWalkMap(data: CityData, T: TrafficData, statues: StatueLite[], ss: StreetscapeLite | null, rd: RoadsDetailLite | null, walks: Walks[] = [], bare = false, clear: (x: number, z: number) => boolean = () => true): WalkGrid {
  const { x0, z0, x1, z1 } = OUTLINE_BOX;
  const grid = new WalkGrid({ x0, z0, x1, z1 });
  // nothing walks beyond the map edge
  grid.fillRings([[[x0, z0], [x1, z0], [x1, z1], [x0, z1]], OUTLINE], (i) => (grid.cells[i] |= BLOCK));
  // solid footprint plus a 0.4 m margin so a body centre never grazes a wall at raster resolution
  const solid = (poly: Pt2[], holes: Pt2[][] = [], flag = BLOCK) => {
    const rings = [poly, ...holes.filter((h) => h.length >= 3)];
    grid.fillRings(rings, (i) => (grid.cells[i] |= flag));
    for (const ring of rings) grid.stampLine([...ring, ring[0]], 0.8, flag);
  };
  // The Albertina stair is mapped as a building. Its actual outline and
  // side walls come from the raised walk below, without a solid threshold.
  for (const b of data.buildings) if (b.minH < 2.6 && b.id !== 'w1039289518') solid(b.outer, b.holes);
  solid(BOOKSHOP_FOOTPRINT);
  for (const w of data.water) grid.fillPoly(w.outer, WATER);
  for (const p of data.parks) if (p.kind === 'grass') grid.fillPoly(p.outer, GRASS);
  if (rd) {
    // largest first so islands and kerbs inside win
    const surfs = rd.surfaces.map(([t, m, y, , ...rings]) => {
      const rs = rings.map(unflat);
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const [x, z] of rs[0] ?? []) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z);
      }
      return { road: CARRIAGEWAY.has(t), bed: m === 'BL' || m === 'ST', code: SURF.indexOf(t) + 1, h: Math.round(y * 100), rs, area: (x1 - x0) * (z1 - z0) };
    });
    surfs.sort((a, b) => b.area - a.area);
    for (const sf of surfs) {
      grid.fillRings(sf.rs, (i) => {
        grid.heights[i] = sf.h;
        grid.surf[i] = sf.code;
        grid.cells[i] = sf.road ? grid.cells[i] | ROAD : grid.cells[i] & ~ROAD;
        // nobody treads on flowers
        if (sf.bed) grid.cells[i] |= GRASS;
      });
    }
    // both streets of the Hohe Brücke, which are not in the survey's; its railings stop only people
    for (const [t, y, ring] of PAVING) grid.fillRings([ring], (i) => {
      grid.heights[i] = Math.round(y * 100);
      grid.surf[i] = SURF.indexOf(t) + 1;
      grid.cells[i] = t === 'FF' ? grid.cells[i] | ROAD : grid.cells[i] & ~ROAD;
    });
    for (const ring of FENCES) grid.fillPoly(ring, PARKED);
    for (const c of rd.context ?? []) if (c[0]) solid(unflat(c.slice(2) as number[]));
    if (rd.features.michaelerExcavation) solid(unflat(rd.features.michaelerExcavation));
    for (const r of rd.features.ramps ?? []) {
      const ring = unflat(r.ring);
      grid.fillPoly(ring, ROAD);
      grid.ramps.push(r);
    }
  } else {
    const carKinds = new Set(['primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'service']);
    for (const r of data.roads) if (carKinds.has(r.kind)) grid.stampLine(r.pts, r.width, ROAD);
  }
  markKerbs(grid, T, rd);
  const floors = new Set<number>();
  // The paving of way() in photo fronts, from scripts/fronts/run.mjs
  // passages. Extend through the reveal and footprint margin at the street
  // end only. Leave the rear door, the side ribs and all later stamps solid.
  for (const [x, z, u, v, width] of vestibules as number[][]) {
    const depth = Math.hypot(u - x, v - z), dx = (u - x) / depth, dz = (v - z) / depth;
    const floor = rectPts((x + u) / 2 - dx * 0.95, (z + v) / 2 - dz * 0.95, Math.atan2(dx, dz), width - 0.24, depth + 1.3);
    grid.fillRings([floor], (i) => (floors.add(i), (grid.cells[i] &= ~BLOCK)));
  }
  // Only remove the mapped shell. Furniture, posts and piers are
  // stamped afterwards and must still stop the walker.
  for (const floor of wayFloors) grid.fillRings([floor], i => {
    floors.add(i);
    grid.cells[i] &= ~BLOCK;
    grid.heights[i] = 23;
  });
  // OSM footprints also cover the open end of each Oper pavilion. The
  // stair itself is reserved for the camera below, the vestibules are public.
  // Use the same open edge as glaze() and retain the three real glass walls.
  if (ss) {
    const open = (r: Pt2[]) => grid.fillRings([r], i => { grid.cells[i] &= ~BLOCK; });
    for (const [kind, door, flat] of ss.pavilions ?? []) {
      if (kind === 'barrel') { open(unflat(flat)); continue; }
      if (kind !== 'glass' || door < 0) continue;
      const corners = unflat(flat);
      const a = corners[door], b = corners[(door+1)%corners.length];
      const c = corners[(door+2)%corners.length];
      const extend = (p: Pt2): Pt2 => [p[0]+(b[0]-c[0])*.17,p[1]+(b[1]-c[1])*.17];
      open([extend(a),extend(b),c,corners[(door+3)%corners.length]]);
      for (let i=0; i<corners.length; i++) if (i!==door)
        grid.stampLine([corners[i],corners[(i+1)%corners.length]], .65, BLOCK);
    }
    for (const s of ss.stairwells ?? []) {
      const {at,w} = stairwell(s, ss.pavilions);
      const vestibule = (a: number, b: number, l: number, r: number) => open([at(a,l),at(a,r),at(b,r),at(b,l)]);
      // The street ways 411263934 and 411272269 turn at right angles
      // through the west wall of the Bristol and the east wall of no. 57.
      if (Math.hypot(s.x-1.14,s.z-391.58)<.1) {
        vestibule(-3.3,0,-2.45,w/2-.15);
        vestibule(-3,-.75,-4.8,-2);
      } else if (Math.hypot(s.x+20.59,s.z-455.5)<.1) {
        vestibule(-3.31,0,-w/2,1.65);
        vestibule(-3.22,-1.13,1,3.75);
      } else if (Math.hypot(s.x+8.33,s.z-435.57)<.1) {
        // 351206448 enters the open side of the barrel roof from the Ring.
        vestibule(-5.9,-1.55,-4.6,3.7);
      }
    }
  }
  // arcades and passages: first all floors, as those of neighbours run into one another, then what stands on them
  walks = [...walks, GATE_FLOOR];
  for (const { open, y } of walks) grid.fillRings(open, (i) => (floors.add(i), (grid.cells[i] &= ~BLOCK), (grid.heights[i] = Math.round(y * 100))));
  for (const ring of walks.flatMap((w) => w.piers)) {
    grid.fillPoly(ring, BLOCK);
    grid.stampLine([...ring, ring[0]], 0.6, BLOCK);
  }
  for (const { raised } of walks) if (raised) grid.fillRings(raised, (i) => (grid.cells[i] |= BLOCK));
  grid.fillPoly(plinth, BLOCK);
  for (const ring of NEUE_BURG_STEPS) solid(ring);
  for (const ring of FRONT_SOLIDS) solid(ring);
  for (const ring of PAVILION_WALLS) solid(ring);
  for (const well of [...khm.cuts, ...nhm.cuts]) solid(well as Pt2[]);
  for (const t of data.tramLines) grid.stampLine(t, 2.8, TRACK);
  for (const t of data.trees) if (!clippedCrown(t.x, t.z)) grid.stampCircle(t.x, t.z, 0.45, BLOCK);
  for (const { x, z, r } of lawnShrubs) grid.stampCircle(x, z, r * 0.9, BLOCK);
  for (const [x, z] of MASTS) grid.stampCircle(x, z, 0.6, BLOCK);
  outlines.forEach((ring, i) => { if (raised(i)) solid(ring); });
  for (const s of statues) {
    // Stamp the part between shin and head height. A relief high
    // above a stair has no plinth. A circle enclosing the whole of the
    // Stadtpark fountain used to seal both stairs around the basin.
    const scale = s.scale ?? 1;
    const { lo, hi } = s.lods[0] ?? { lo: [-1, 0, -1], hi: [1, 0, 1] };
    const profile = s.id && statueFeet[s.id];
    for (const place of [s, ...(s.also ?? [])]) {
      const y = place.y ?? 0.2, size = place.scale ?? 1;
      if (y + lo[1] * size > 2.05 || y + hi[1] * size < 0.55) continue;
      if (profile && size === scale && y === (s.y ?? 0.2) && place.facing !== undefined) {
        const yaw = (180 - place.facing) * Math.PI / 180;
        const c = Math.cos(yaw) * size, t = Math.sin(yaw) * size;
        const ring = profile.map(([x,z]): Pt2 => [place.x + c*x + t*z, place.z - t*x + c*z]);
        grid.fillPoly(ring, BLOCK);
        grid.stampLine([...ring, ring[0]], 0.5, BLOCK);
      } else {
        grid.stampCircle(place.x, place.z, size * Math.max(Math.abs(lo[0]), hi[0], Math.abs(lo[2]), hi[2]) + 0.3, BLOCK);
      }
    }
  }
  // terrace of the Palmenhaus: the way over the fountain, the café, balustrades and cheeks
  grid.clear(BLOCK, BALCONY, 2);
  for (const [, , , , , pts] of T.walkEdges) {
    if (pts.some(([x, z]) => terraceWay(x, z) !== null) && !meetsWall(pts as Pt2[])) grid.clear(ROAD | GRASS, pts as Pt2[], 3);
  }
  for (const r of CAFE) grid.fillPoly(r, BLOCK);
  for (const l of TERRACE_WALLS) grid.stampLine(l, 0.8, BLOCK);
  if (ss) {
    // Foot radii of buildBollardsAndBikes in streetscape.ts.
    grid.parts.posts = ss.bollards?.map(([x, z, , kind]) => [x, z, kind === 'stone' ? 0.24 : kind === 'rising' ? 0.17 : kind === 'fixed' ? 0.115 : 0.09]);
    const rect = (x: number, z: number, yaw: number, w: number, d: number) => solid(rectPts(x, z, yaw, w, d));
    const posts = grid.parts.posts ??= [];
    for (const entry of ss.stairwells ?? []) {
      if (!('lanes' in entry)) continue;
      const s=entry as Entrance, {top,lanes}=approach(s,ss.pavilions);
      for (const o of stopDividers(s,lanes)) for (const a of [-.07,-.4,-.72,-1.04]) {
        const [x,z]=top.point(a,o);
        posts.push([x,z,.071,groundHeight(x,z)+.2,a===-.07?2:.99]);
      }
    }
    for (const [x, z] of spanMasts(ss.lamps ?? [], clear)) posts.push([x, z, lampFoot.mast]);
    for (const [kind, x, z] of ss.lamps ?? []) {
      if (lampFoot[kind] && !landmarkLamp(x, z) && clear(x, z)) posts.push([x, z, lampFoot[kind]]);
    }
    for (const [x, z] of ss.taxi ?? []) if (clear(x, z)) posts.push([x, z, 0.09]);
    const pavement = (x: number, z: number) => groundHeight(x, z) + grid.height(x, z);
    for (const [x, z] of ss.signals ?? []) if (clear(x, z)) posts.push([x, z, 0.075, pavement(x, z), 3.47]);
    for (const [x, z, yaw, kind] of ss.postBoxes ?? []) {
      if (kind !== 'wall' && !clear(x, z)) continue;
      const offset = kind === 'wall' ? 0.135 : 0;
      posts.push([x + Math.sin(yaw) * offset, z + Math.cos(yaw) * offset, 0.22, pavement(x, z), 1.6]);
    }
    // The centre of a suspended MA 48 bin is in front of its support.
    // A half-metre cell would close the alley beside a wall-mounted bin.
    for (const [x, z, yaw, kind] of ss.bins ?? []) {
      if ((kind === 'post' || kind === 'steel') && !clear(x, z)) continue;
      const offset = kind === 'post' ? 0.202 : kind === 'wall' ? 0.235 : kind === 'lamp' ? 0.3 : 0;
      posts.push([x + Math.sin(yaw) * offset, z + Math.cos(yaw) * offset, 0.21, pavement(x, z)]);
    }
    for (const [x, z, yaw] of ss.elevators ?? []) if (clear(x, z)) rect(x, z, yaw, 1.9, 1.9);
    // Dimensions of the backlit poster cases in buildAdvertising.
    for (const [x, z, yaw] of ss.cityLights ?? []) if (clear(x, z)) rect(x, z, yaw, 1.36, 0.206);
    const decks = deckGrates(ss);
    for (const [x, z, yaw, style] of ss.benches ?? []) {
      if (rimSeat(x, z) || !clear(x, z)) continue;
      if (style === 'graben' && decks.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 1.6)) continue;
      rect(x, z, yaw, 2.2, 0.8);
    }
    // Only stands present in the building data have a body. The survey also lists counters without one.
    kioskExtras(ss.kiosks ?? [], clear,
      (x, z, yaw) => rect(x + 0.1 * Math.sin(yaw), z + 0.1 * Math.cos(yaw), yaw, 2.2, 0.5),
      (x, z) => grid.stampCircle(x, z, 0.57, BLOCK));
    for (const [x, z] of ss.columns ?? []) if (clear(x, z)) grid.stampCircle(x, z, 0.75, BLOCK);
    // buildTransit runs along local z. The canopy itself is overhead.
    for (const [x, z, yaw, len, d] of ss.shelters ?? []) if (clear(x, z)) {
      const l = Math.min(12, len), c = Math.cos(yaw), s = Math.sin(yaw);
      const back = -d / 2 + 0.1, seat = -d / 2 + 0.45;
      rect(x + c * back, z - s * back, yaw, 0.1, l);
      rect(x + c * seat, z - s * seat, yaw, 0.4, l * 0.6);
      rect(x + s * (l / 2 + 0.05), z + c * (l / 2 + 0.05), yaw, d - 0.2, 0.2);
    }
    const chair = (x: number, z: number) => grid.stampCircle(x, z, 0.43, GARDEN);
    const table = (x: number, z: number) => grid.stampCircle(x, z, 0.54, GARDEN);
    for (const umbrella of streetUmbrellas(ss)) {
      grid.stampCircle(umbrella.x, umbrella.z, 0.38, GARDEN);
      underUmbrella(umbrella, clear, table, chair);
    }
    for (const { x, z, r } of ss.tables ?? []) {
      grid.stampCircle(x, z, 0.64, GARDEN);
      roundTable(x, z, r, chair);
    }
    for (const g of ss.schanigarten ?? []) if (!g.seen && clear(g.x, g.z)) {
      gardenTables(g, clear, table, chair, (x, z) => grid.stampCircle(x, z, 0.38, GARDEN));
      // Windscreens or planter troughs on three sides. The fourth opens to the pavement.
      if (g.k === 'glass' || g.k === 'walk' || g.k === 'park') {
        const glass = g.k === 'glass', inset = glass ? 0 : 0.2, half = g.w / 2 - inset, end = g.d * (glass ? 0.5 : 0.4);
        const [a, b, c, d] = rectPts(g.x, g.z, g.r, 2 * half, 2 * end);
        const [, , e, f] = rectPts(g.x, g.z, g.r, 2 * half, g.d - 2 * inset);
        for (const line of [[a, d], [b, c], [e, f]]) grid.stampLine(line, glass ? 0.7 : 0.94, GARDEN);
      }
    }
    for (const s of ss.stairwells ?? []) {
      const { at, len, w } = stairwell(s, ss.pavilions);
      if (s.pit) solid(s.pit.map(p => at(...p)));
      else rect(...at((len + 0.8) / 2), s.r, w + 0.3, len + 1);
    }
    for (const p of ss.planters ?? []) solid(p);
    // Ordinary racks are survey locations only. The furniture worker emits
    // no hoop instances, and only the WienMobil docks are drawn.
    for (const [x, z, yaw, n] of ss.citybikes ?? []) if (clear(x, z)) {
      rect(x + Math.cos(yaw) * 0.7, z - Math.sin(yaw) * 0.7, yaw, 0.4, n * 0.6);
      grid.stampCircle(x - Math.sin(yaw) * (n * 0.3 + 0.8), z - Math.cos(yaw) * (n * 0.3 + 0.8), 0.5, BLOCK);
    }
    for (const [x, z] of ss.fountains ?? []) if (clear(x, z)) grid.stampCircle(x, z, 0.5, BLOCK);
    for (const [x, z] of [...(ss.info ?? []), ...(ss.phones ?? [])]) if (clear(x, z)) grid.stampCircle(x, z, 0.5, BLOCK);
    for (const [x, z, , , wall] of ss.vending ?? []) if (wall || clear(x, z)) grid.stampCircle(x, z, 0.5, BLOCK);
    for (const [x, z] of ss.pots ?? []) grid.stampCircle(x, z, 0.5, BLOCK);
    for (const [x, z, yaw] of decks) rect(x, z, yaw, 2.0, 4.4);
    for (const run of RUNS) for (const g of run.gates) {
      for (const leaf of gateLeaves(g)) grid.stampLine(leaf, 0.72, BLOCK);
    }
    // railings, open at their gates
    for (const run of RUNS) for (let i = 0; i + 1 < run.pts.length; i++) {
      const [ax, az] = run.pts[i], [bx, bz] = run.pts[i + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4);
      for (let k = 0; k <= n; k++) {
        const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n;
        if (!passable(run, x, z, -0.4)) grid.stampCircle(x, z, 0.5, BLOCK);
      }
    }
  }
  // A half-metre raster would seal the open half of the door at 5a.
  for (const way of ways) if (way.finish === 'domherren') {
    const [[x, z], [u, v]] = way.path, l = Math.hypot(u - x, v - z);
    const dx = (u - x) / l, dz = (v - z) / l;
    const posts = grid.parts.posts ??= [];
    const steps = Math.ceil(l / 0.21);
    for (let k = 0; k <= steps; k++) for (const s of [-1, 1]) {
      const w = (way.width / 2 + 0.065) * s, t = l * k / steps;
      posts.push([x + dx * t - dz * w, z + dz * t + dx * w, 0.08]);
    }
    for (let k = 0; k <= 9; k++) {
      const w = 0.1 * k;
      posts.push([x + dx * 0.11 + dz * w, z + dz * 0.11 - dx * w, 0.062]);
      posts.push([x + dx * (w + 0.15) - dz * 0.9, z + dz * (w + 0.15) + dx * 0.9, 0.062]);
    }
  }
  // The Singerstraße wheel guards project beyond the rasterised wall.
  for (const way of ways) if (way.finish === 'singer') {
    const [[x, z], [u, v]] = way.path, l = Math.hypot(u - x, v - z);
    const dx = (u - x) / l, dz = (v - z) / l;
    const posts = grid.parts.posts ??= [];
    for (const s of [-1, 1]) {
      const w = (way.width / 2 + 0.267) * s;
      posts.push([x - dx * 0.331 - dz * w, z - dz * 0.331 + dx * w, 0.41]);
    }
  }
  // Planters and wheel guards at the turn into Blutgasse 3.
  for (const way of ways) if (way.osm === '137878462') {
    const [[x, z], [u, v]] = way.path, l = Math.hypot(u - x, v - z);
    const dx = (u - x) / l, dz = (v - z) / l;
    const posts = grid.parts.posts ??= [];
    for (const [w, d, r] of [[1.111, 0.112, 0.236], [-1.111, 0.112, 0.236], [1.93, 0.36, 0.222], [2.371, 0.36, 0.135], [-1.454, 0.36, 0.123]])
      posts.push([x - dx * d - dz * w, z - dz * d + dx * w, r]);
  }
  for (const line of driveGates) grid.stampLine(line, 0.8, BLOCK);
  // pedestals, balustrades and garden walls of the landmarks
  if (!bare) for (let k = 0; k < solids.length; k += 3) for (let i = 0; i < solids[k + 2]; i++) grid.cells[solids[k] * grid.w + solids[k + 1] + i] |= BLOCK;
  // Christmas huts, kept clear all year so that nobody has to be moved when they open
  for (const huts of Object.values(HUTS)) for (const [x, z, yaw, w, d] of huts) solid(rectPts(x, z, yaw, w, d), [], MARKET);
  for (const [x, z] of TABLES) grid.stampCircle(x, z, 0.68, MARKET);
  for (const [x, z] of UMBRELLAS) grid.stampCircle(x, z, 0.48, MARKET);
  return grid;
}
