import * as THREE from 'three';
import type { ColorRepresentation } from 'three';
import { edgeDepth, GROWTH } from '../../outline';
import { breath, due } from '../../render/breath';
import type { Pt2 } from '../../types';
import { covered, laneFloor, runsUnder } from '../landmarks/hohe-bruecke/level';
import { rampAt, rampFloor } from '../ramps';
import { standingLift } from '../terrain';
import { terraceWay } from '../terrace';
import { Driver, STEP } from './drive';
import { Crew, type Ridden } from './crew';
import { COACH_BASE, coachShapes, PAIR, POLE } from './fiaker';
import { BLOCK, PARKED, ROAD, TRACK, WATER, WalkGrid, polyline, sampleAt, type Polyline } from './grid';
import { free } from '../../render/free';
import { lifeView, unseen, pick, rng } from './kit';
import { NO_PARK, CROSSING, markingGrid } from './kerbs';
import { Herd } from './horses';
import { Path, smoothAt, Trail, type Halt, type PathStyle } from './path';
import { DESTS } from './rideAtlas';
import { buildAhead, rideView, RideMesh, type Fleet } from './ride';
import { cover, MARGIN, road, sunk } from './road';
import type { Mover, TrafficData } from './types';
import type { Season } from './wardrobe';
import { BONNETS, COACHES, FIAKER, FIAKER_LEN, fleetOf, HORSES, lengthOf, VEHICLES, type VehicleKind } from './vehicles';
import { PARKABLE, SURF } from './walkmap';
import { standingBikes } from '../streetscape';

export const ROAD_Y = 0.21;

interface Edge {
  i: number;
  from: number;
  to: number;
  car: boolean;
  bus: boolean;
  carr: boolean;
  oneway: boolean;
  lanes: number;
  laneW: number;
  laneBase: number;
  kind: string;
  name: string;
  line: Polyline;
  vmax: number;
  signal: boolean;
  /** metres from its start to where tracks cross it, and how far to both sides they are in the way */
  tracks: Array<[number, number]>;
  headIn: number;
  headOut: number;
  /** metres from its start to the stop line */
  stop: number;
  /** too narrow to pass the Fiakers that wait here */
  tight: boolean;
}

type Way = 'car' | 'bus' | 'carr';

/** anything that drives */
interface Ride {
  kind: VehicleKind | 'fiaker';
  way: Way;
  d: Driver;
  path: Path;
  trails: Trail[];
  /** place in the mesh of its kind; for a Fiaker both horses and the coach */
  slots: number[];
  looks: ColorRepresentation[];
  route: number[];
  /** streets of the route already laid */
  leg: number;
  /** goes wherever it likes until it leaves the map */
  roams: boolean;
  /** stops along the route: street of the route, metres */
  stops: Array<[number, number]>;
  /** streets of the route from which the next destination shows */
  signs: Array<[number, number]>;
  dest: number;
  lane: number;
  /** metres to the right of the middle */
  lat: number;
  /** samples of the last lights and the last halt laid */
  lastLight: number;
  lastHalt: number;
  /** strides of the left and the right horse, now and a step ago */
  gait: [number, number, number, number];
  /** 0 walk .. 1 trot */
  trot: number;
  /** stand it is bound for or waits at, and the street of the route that is on */
  stand: number;
  standLeg: number;
  guests: number;
  x: number;
  z: number;
  yaw: number;
}

interface Stand {
  edge: number;
  /** metres along the street, and to the right of its middle, of the first pair of horses */
  head: number;
  lat: number;
  cap: number;
  /** waiting here or on the way */
  booked: number;
  timer: number;
}

function parseHours(h: string): [number, number] | null {
  const m = h.match(/(\d{1,2})(?:\.(\d{2}))?\s*-\s*(\d{1,2})(?:\.(\d{2}))?\s*h/);
  if (!m) return null;
  return [Number(m[1]) + (m[2] ? Number(m[2]) / 60 : 0), Number(m[3]) + (m[4] ? Number(m[4]) / 60 : 0)];
}
export function activeAt(h: string, hour: number): boolean {
  const r = parseHours(h);
  if (!r) return true;
  const [a, b] = r;
  return a < b ? hour >= a && hour < b : hour >= a || hour < b;
}

export interface Traffic {
  group: THREE.Group;
  update: (dt: number) => void;
  setNight: (night: boolean) => void;
  setSeason: (season: Season) => void;
  fiakerFollow: () => Mover | null;
  movers: (out: Mover[]) => void;
  counts: () => Record<string, number>;
  drivers: Array<{ x: number; z: number; yaw: number }>;
  debug: () => unknown[];
  parked: Array<{ kind: string; x: number; z: number; yaw: number }>;
  /** marks the ground under them, and room for a shoulder around, as closed to people */
  fence: (grid: WalkGrid) => void;
  /** what stands still, painted with the city */
  still: THREE.Group;
  /** chooses shapes for a view of it */
  settle: (zoom: number, x: number, z: number) => boolean;
  /** shapes of cars have come */
  reshape: () => void;
  /** for tests */
  rides: () => ReadonlyArray<Ride>;
  horses: Fleet;
  coaches: RideMesh;
}

/** where those who turn need the kerb */
const NARROW: Pt2[] = [[20, 303], [477, -84], [483, -95], [353, 91], [307, 89], [408, 251], [441, 89], [486, 81], [332, 120], [-429, 38], [-436, 30], [492, 78], [390, 293], [215, 523], [389, 64], [248, -384], [-978, -350]];

export async function buildTraffic(T: TrafficData, street: WalkGrid): Promise<Traffic> {
  // Parking searches mark and tow candidate cars and reserve entire Fiaker
  // ranks. None of these provisional markings belongs to the walking map.
  let grid = new WalkGrid({ ...street.parts, cells: street.cells.slice() });
  const group = new THREE.Group();
  group.name = 'traffic';
  const R = rng(4242);
  road.reset();
  const paintGrid = markingGrid(grid);
  road.crossing = (x, z) => street.crossing(x, z);
  const still = new THREE.Group();
  still.name = 'parked';
  const paving = (x: number, z: number) => grid.paving(x, z) + ROAD_Y - 0.2;
  const parkedMeshes = {} as Record<VehicleKind, Fleet>;
  const parkedOf = (k: VehicleKind): Fleet => {
    if (!parkedMeshes[k]) still.add((parkedMeshes[k] = fleetOf(k, k === 'bike' ? standingBikes.length : Math.round(1100 * GROWTH), `parked-${k}`, paving, false)).mesh);
    return parkedMeshes[k];
  };
  const counts: Record<string, number> = {};
  const bump = (k: string) => (counts[k] = (counts[k] ?? 0) + 1);

  // ---------- graph ----------
  const sigSet = new Set(T.signals);
  const vmaxFor = (k: string) =>
    ({ secondary: 12.5, primary: 13.9, secondary_link: 8, tertiary: 10, residential: 7.5, unclassified: 7, living_street: 4.5, service: 4, pedestrian: 3 })[k] ?? 6;
  const edges: Edge[] = T.edges.map((e, i) => {
    const [from, to, flags, lanes, width, ki, ni, pts] = e;
    const oneway = !!(flags & 8);
    const half = oneway ? width / 2 : width / 2;
    const laneW = oneway ? Math.min(3.1, width / lanes) : Math.min(3.0, half / lanes);
    const line = polyline(pts as Pt2[]);
    const n = pts.length;
    const driven = terraceWay(...(pts[0] as Pt2)) === null && terraceWay(...(pts[n - 1] as Pt2)) === null;
    const headOut = Math.atan2(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]);
    const headIn = Math.atan2(pts[n - 1][0] - pts[n - 2][0], pts[n - 1][1] - pts[n - 2][1]);
    return {
      i, from, to, car: driven && !!(flags & 1), bus: driven && !!(flags & 2), carr: driven && !!(flags & 4), oneway, lanes, laneW,
      laneBase: oneway ? -((lanes - 1) / 2) * laneW : laneW * 0.5 + 0.1,
      kind: T.kinds[ki], name: T.names[ni], line, vmax: vmaxFor(T.kinds[ki]), signal: sigSet.has(to), headIn, headOut, tracks: [], stop: line.len - 3, tight: false,
    };
  });
  if (due()) await breath();
  const outE: number[][] = T.nodes.map(() => []);
  const inE: number[][] = T.nodes.map(() => []);
  for (const e of edges) {
    outE[e.from].push(e.i);
    inE[e.to].push(e.i);
  }
  // buses and carriages may drive against some one-way streets
  for (const e of edges) if (e.oneway && e.lanes === 1 && outE[e.to].some((j) => edges[j].to === e.from && Math.abs(edges[j].line.len - e.line.len) < 1)) e.laneBase = e.laneW * 0.5 + 0.1;
  // Ring-parallel approaches share one green phase, cross streets the other
  road.axis = (() => {
    let sx = 0, sz = 0;
    for (const e of edges) if (e.name === 'Opernring' && e.kind === 'secondary') {
      sx += Math.cos(2 * e.headIn) * e.line.len;
      sz += Math.sin(2 * e.headIn) * e.line.len;
    }
    return Math.atan2(sz, sx) / 2;
  })();
  const atBorder = (n: number) => edgeDepth(...T.nodes[n]) < 79;

  if (due()) await breath();
  // ---------- parked vehicles from OSM parking:* lanes ----------
  const st = { x: 0, z: 0, fx: 0, fz: 0 };
  const avoid: Pt2[] = [
    ...T.crossings,
    ...T.stops.map((s) => [s.x, s.z] as Pt2),
    ...T.fiakerStands.map((f) => [f.x, f.z] as Pt2),
    ...T.taxiRanks.flatMap((t) => t.pts),
    ...T.loadingZones.map((l) => [l.x, l.z] as Pt2),
  ].sort((a, b) => a[0] - b[0]);
  /** Whole footprint on Fahrbahn/Nebenfahrbahn/Parkfläche (never cycle path, pavement, tram bed or island). */
  const parkable = (x: number, z: number, yaw: number, hl: number, hw: number) => {
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    // Test all raster cells touched by the rotated body. Sampling the wheels alone
    // misses clipped corners, particularly where the kerb runs diagonally.
    const dx = Math.abs(fx) * hl + Math.abs(fz) * hw, dz = Math.abs(fz) * hl + Math.abs(fx) * hw;
    const pad = grid.res * (Math.abs(fx) + Math.abs(fz)) / 2;
    const x0 = grid.ox + (Math.floor((x - dx - grid.ox) / grid.res) + 0.5) * grid.res;
    const z0 = grid.oz + (Math.floor((z - dz - grid.oz) / grid.res) + 0.5) * grid.res;
    for (let u = x0; u <= x + dx + grid.res / 2; u += grid.res)
      for (let v = z0; v <= z + dz + grid.res / 2; v += grid.res) {
        if (!(paintGrid.get(u, v) & NO_PARK) && !(grid.get(u, v) & (TRACK | WATER))) continue;
        if (Math.abs((u - x) * fx + (v - z) * fz) <= hl + pad && Math.abs((u - x) * fz - (v - z) * fx) <= hw + pad) return false;
      }
    // Tyres must be on a parkable surface. Bumpers may overhang a low kerb.
    hl -= 0.28;
    hw -= 0.14;
    for (let a = -hl; a <= hl + 1e-6; a += hl / Math.ceil(hl / 0.4)) {
      for (const b of [-hw, -hw / 2, 0, hw / 2, hw]) {
        const px = x + fx * a + fz * b, pz = z + fz * a - fx * b;
        const sf = grid.surfAt(px, pz);
        if (sf ? !PARKABLE.has(sf) : !(grid.get(px, pz) & ROAD)) return false;
      }
    }
    return true;
  };
  const parkedSpots: Array<{ kind: string; x: number; z: number; yaw: number }> = [];
  const slotsOf = new Map<(typeof parkedSpots)[number], number>();
  /** Slide a footprint along its normal (preferring side `pref`) until it is on a parking surface and clear. */
  const fit = (x: number, z: number, yaw: number, hl: number, hw: number, pref: number, mask: number, steps = 8): Pt2 | null => {
    const nx = Math.cos(yaw), nz = -Math.sin(yaw);
    for (let k = 0; k <= steps; k++) {
      for (const sg of k ? [pref, -pref] : [1]) {
        const px = x + nx * k * 0.3 * sg, pz = z + nz * k * 0.3 * sg;
        if (parkable(px, pz, yaw, hl, hw) && grid.clearRect(px, pz, yaw, hl, hw, mask)) return [px, pz];
      }
    }
    return null;
  };
  const nearAvoid = (x: number, z: number, r: number) => {
    let lo = 0, hi = avoid.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (avoid[mid][0] <= x - r) lo = mid + 1;
      else hi = mid;
    }
    for (; lo < avoid.length && avoid[lo][0] < x + r; lo++) if (Math.abs(avoid[lo][1] - z) < r) return true;
    return false;
  };
  const occupy = (kind: VehicleKind, x: number, z: number, yaw: number) => {
    const hl = lengthOf(kind) / 2 + 0.2;
    const hw = kind === 'motoParked' ? 0.5 : 1.05;
    for (let a = -hl; a <= hl; a += 0.5) for (const b of [-hw, 0, hw]) {
      const px = x + Math.sin(yaw) * a + Math.cos(yaw) * b, pz = z + Math.cos(yaw) * a - Math.sin(yaw) * b;
      grid.stampCircle(px, pz, 0.3, BLOCK);
    }
  };
  const placeStatic = (kind: VehicleKind, x: number, z: number, yaw: number, blink = 0, paint?: string) => {
    const m = parkedOf(kind);
    const i = m.take();
    if (i < 0) return -1;
    m.dress(i, paint ? [paint] : pick(R, VEHICLES[kind].colors), Math.floor(R() * 16));
    m.pose(i, x, ROAD_Y, z, yaw);
    m.move(i, R() * 2, R() < 0.3 ? (R() - 0.5) * 0.5 : 0, blink * 2, 0);
    parkedSpots.push({ kind, x, z, yaw });
    slotsOf.set(parkedSpots[parkedSpots.length - 1], i);
    occupy(kind, x, z, yaw);
    return i;
  };
  standingBikes.forEach(({ x, z, yaw, color }, k) => {
    const m = parkedOf('bike'), i = m.take();
    m.dress(i, [color]);
    m.pose(i, x, ROAD_Y, z, yaw);
    m.move(i, k * 0.37, ((k * 0.618) % 1 - 0.5) * 0.5, 0, 0);
  });
  const extents = edges.map(({ line: { pts } }) => {
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)];
  });
  const nearestCarEdge = (x: number, z: number, m = 1) => {
    let best: { e: number; d: number; dist: number; yaw: number } | null = null;
    for (const e of edges) {
      if (!(m === 1 ? e.car : e.carr)) continue;
      const [x0, z0, x1, z1] = extents[e.i];
      const reach = best?.d ?? Infinity;
      if (x < x0 - reach || x > x1 + reach || z < z0 - reach || z > z1 + reach) continue;
      const pts = e.line.pts;
      for (let k = 0; k + 1 < pts.length; k++) {
        const [x1, z1] = pts[k], [x2, z2] = pts[k + 1];
        const dx = x2 - x1, dz = z2 - z1, L2 = dx * dx + dz * dz || 1;
        const u = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L2));
        const d = Math.hypot(x1 + u * dx - x, z1 + u * dz - z);
        if (!best || d < best.d) best = { e: e.i, d, dist: e.line.cum[k] + u * Math.sqrt(L2), yaw: Math.atan2(dx, dz) };
      }
    }
    return best;
  };
  /** Positive lateral displacement is to the right in x-east, z-south coordinates. */
  const direction = (x: number, z: number, yaw: number) => {
    const ne = nearestCarEdge(x, z);
    if (!ne || ne.d > 11) return yaw;
    const e = edges[ne.e];
    sampleAt(e.line, ne.dist, st);
    const left = (x - st.x) * st.fz - (z - st.z) * st.fx > 0;
    const heading = ne.yaw + (!e.oneway && left ? Math.PI : 0);
    return Math.cos(yaw - heading) < -0.9 ? yaw + Math.PI : yaw;
  };
  // where the surface model and the orthophoto show them (scripts/build_parking.py); bikes and huts of today go first
  for (const [x, z, yaw, tall = 15, paint] of T.parkedCars ?? []) {
    if (due()) await breath();
    // the same car whatever stands elsewhere
    const own = rng(Math.abs(Math.round(x * 97 + z * 7919)) + 1);
    if (nearAvoid(x, z, 3)) {
      bump('parked: kept free');
      continue;
    }
    const kinds: VehicleKind[] = tall >= 21 ? ['van'] : tall >= 19 ? ['bussy'] : tall >= 16 ? ['suv', 'suv', 'suv', 'combi'] : tall >= 14 ? ['golf', 'leon', 'small', 'combi', 'combi', 'electric', 'suv'] : ['golf', 'leon', 'sedan', 'sedan', 'coupe', 'electric', 'combi', 'fiat'];
    let kind = pick(own, kinds);
    // The survey gives the gaps. Small local variations are applied before testing the body.
    const way = yaw + (own() - 0.5) * 0.055;
    const dx = (own() - 0.5) * 0.12, dz = (own() - 0.5) * 0.12;
    let stands = false;
    for (let tries = 0; tries < 2 && !stands; tries++, kind = 'golf') {
      const v = VEHICLES[kind];
      const at = fit(x + dx, z + dz, way, Math.max(v.front, v.rear), v.half, 1, BLOCK, 2);
      if (!at) continue;
      if (placeStatic(kind, at[0], at[1], direction(...at, way), 0, paint) >= 0) bump('parked');
      stands = true;
    }
    if (!stands) bump('parked: no room');
  }

  // ---------- taxi ranks (TAXIOGD, with their hours; 15:00 by day, 22:00 at night) ----------
  const taxiSlots: Array<{ x: number; z: number; yaw: number; day: boolean; night: boolean }> = [];
  for (const rank of T.taxiRanks) {
    if (due()) await breath();
    const line = polyline(rank.pts);
    const ne = nearestCarEdge(rank.pts[0][0], rank.pts[0][1]);
    const n = Math.min(rank.n, Math.floor(line.len / 5.3) + 1);
    for (let k = 0; k < n; k++) {
      sampleAt(line, Math.min(line.len, 2.6 + k * 5.3), st);
      let yaw = Math.atan2(st.fx, st.fz);
      if (ne && Math.cos(yaw - ne.yaw) < 0) yaw += Math.PI;
      taxiSlots.push({ x: st.x, z: st.z, yaw, day: activeAt(rank.hours, 15) && R() < 0.45, night: activeAt(rank.hours, 22) && R() < 0.6 });
    }
  }
  const taxis: Array<{ slot: number; x: number; z: number; yaw: number; day: boolean; night: boolean }> = [];
  for (const t of taxiSlots) {
    if (due()) await breath();
    if ((!t.day && !t.night) || NARROW.some(([x, z]) => Math.hypot(t.x - x, t.z - z) < 3)) continue;
    const ne = nearestCarEdge(t.x, t.z);
    let pref = 1;
    if (ne) {
      sampleAt(edges[ne.e].line, ne.dist, st);
      pref = (st.x - t.x) * Math.cos(t.yaw) - (st.z - t.z) * Math.sin(t.yaw) >= 0 ? 1 : -1;
    }
    const at = fit(t.x, t.z, t.yaw, 2.47, 0.95, pref, BLOCK | WATER);
    if (!at) continue;
    // the city lists some ranks twice, for day and night hours
    const sin = Math.sin(t.yaw), cos = Math.cos(t.yaw);
    if (taxis.some((o) => Math.abs((o.x - at[0]) * sin + (o.z - at[1]) * cos) < 4.9 && Math.abs((o.x - at[0]) * cos - (o.z - at[1]) * sin) < 1.8)) continue;
    [t.x, t.z] = at;
    t.yaw = direction(t.x, t.z, t.yaw);
    const m = parkedOf('taxi');
    const slot = m.take();
    if (slot < 0) break;
    parkedSpots.push({ kind: 'taxi', x: t.x, z: t.z, yaw: t.yaw });
    m.dress(slot, pick(R, VEHICLES.taxi.colors), Math.floor(R() * 16));
    m.move(slot, R() * 2, 0, 0, 0);
    taxis.push({ slot, ...t });
    occupy('taxi', t.x, t.z, t.yaw);
    bump('taxiRank');
  }

  // ---------- loading zones: delivery vans by day ----------
  const vansDay: Array<{ kind: VehicleKind; slot: number; x: number; z: number; yaw: number }> = [];
  for (const lz of T.loadingZones) {
    if (due()) await breath();
    if (R() > 0.45) continue;
    const ne = nearestCarEdge(lz.x, lz.z);
    if (!ne) continue;
    sampleAt(edges[ne.e].line, ne.dist, st);
    const kind: VehicleKind = R() < 0.25 ? 'post' : 'van';
    const yaw = Math.atan2(st.fx, st.fz);
    // start at the OGD zone (kerbside) and slide towards the carriageway
    const pref = (st.x - lz.x) * Math.cos(yaw) - (st.z - lz.z) * Math.sin(yaw) >= 0 ? 1 : -1;
    const at = fit(lz.x, lz.z, yaw, Math.max(VEHICLES[kind].front, VEHICLES[kind].rear), VEHICLES[kind].half, pref, BLOCK | WATER | TRACK);
    if (!at) continue;
    const [x, z] = at;
    const facing = direction(x, z, yaw);
    const slot = placeStatic(kind, x, z, facing, R() < 0.5 ? 3 : 0);
    if (slot < 0) continue;
    vansDay.push({ kind, slot, x, z, yaw: facing });
    bump('loadingVan');
  }

  // ---------- a lane stays open between those who park ----------
  const tow = (k: number) => {
    const [p] = parkedSpots.splice(k, 1), kind = p.kind as VehicleKind, hl = lengthOf(kind) / 2;
    parkedOf(kind).drop(slotsOf.get(p)!);
    const van = vansDay.findIndex((v) => v.x === p.x && v.z === p.z);
    if (van >= 0) vansDay.splice(van, 1);
    const fx = Math.sin(p.yaw) * hl, fz = Math.cos(p.yaw) * hl;
    grid.clear(BLOCK, [[p.x - fx, p.z - fz], [p.x + fx, p.z + fz]], 2.5);
    for (const o of parkedSpots) if (Math.abs(o.x - p.x) < 9 && Math.abs(o.z - p.z) < 9) occupy(o.kind as VehicleKind, o.x, o.z, o.yaw);
    bump('towed');
  };
  for (const [x, z] of NARROW) {
    const k = parkedSpots.findIndex((p) => slotsOf.has(p) && Math.hypot(p.x - x, p.z - z) < 1.5);
    if (k >= 0) tow(k);
  }
  for (const e of edges) {
    if (!e.car && !e.bus) continue;
    if (due()) await breath();
    const N = 20, rows: Uint8Array[] = [];
    for (let d = 1; d < e.line.len; d += 1.5) {
      sampleAt(e.line, d, st);
      const row = new Uint8Array(N * 2 + 1);
      if (edgeDepth(st.x, st.z) > 6) for (let k = -N; k <= N; k++) if (grid.get(st.x - st.fz * k * 0.3, st.z + st.fx * k * 0.3) & BLOCK) row[k + N] = 1;
      rows.push(row);
    }
    rows.forEach((_, i) => {
      const beside = rows.slice(Math.max(0, i - 2), i + 3).filter((r) => r.includes(1));
      let run = 0, free = 0;
      for (let k = 0; k <= N * 2; k++) {
        run = beside.some((r) => r[k]) ? 0 : run + 0.3;
        free = Math.max(free, run);
      }
      // parked cars are stamped a good hand wider than they are
      if (free >= 1.9) return;
      sampleAt(e.line, 1 + i * 1.5, st);
      let worst = -1, least = 3.4;
      parkedSpots.forEach((p, k) => {
        const dx = p.x - st.x, dz = p.z - st.z, along = Math.abs(dx * st.fx + dz * st.fz), off = Math.abs(dz * st.fx - dx * st.fz);
        if (along < 6 && off < least && slotsOf.has(p)) (least = off), (worst = k);
      });
      if (worst < 0) return;
      tow(worst);
      for (let j = Math.max(0, i - 6); j < Math.min(rows.length, i + 7); j++) {
        sampleAt(e.line, 1 + j * 1.5, st);
        for (let k = -N; k <= N; k++) rows[j][k + N] = grid.get(st.x - st.fz * k * 0.3, st.z + st.fx * k * 0.3) & BLOCK ? 1 : 0;
      }
    });
  }

  if (due()) await breath();
  // ---------- rental e-scooters left on the pavement next to the kerb ----------
  const gg = SURF.indexOf('GG') + 1;
  const roadWalks = T.walkEdges.filter((w) => w[2] === 1 && w[4] >= 1);
  for (let n = 0, tries = 0; n < 45 && tries < 900 && roadWalks.length; tries++) {
    const w = pick(R, roadWalks);
    const line = polyline(w[5]);
    sampleAt(line, R() * line.len, st);
    const side = R() < 0.5 ? 1 : -1;
    const rx = -st.fz * side, rz = st.fx * side;
    let d = 1;
    while (d < 14 && grid.surfAt(st.x + rx * d, st.z + rz * d) !== gg) d += 0.25;
    d += 0.45;
    const x = st.x + rx * d, z = st.z + rz * d;
    if (grid.surfAt(x, z) !== gg || !grid.clearDisc(x, z, 0.7)) continue;
    const yaw = Math.atan2(st.fx, st.fz) + (R() - 0.5) * 0.8 + (R() < 0.5 ? Math.PI : 0);
    const m = parkedOf('scooterParked');
    const i = m.take();
    if (i < 0) break;
    m.dress(i, pick(R, VEHICLES.scooterParked.colors));
    m.pose(i, x, grid.height(x, z), z, yaw);
    m.move(i, 0, (R() - 0.5) * 0.8, 0, 0);
    grid.stampCircle(x, z, 0.5, BLOCK);
    street.stampCircle(x, z, 0.5, BLOCK);
    bump('scooterParked');
    n++;
  }

  if (due()) await breath();
  // ---------- stop lines and tracks ----------
  for (const r of T.tramRoutes) for (let k = 0; k + 1 < r.pts.length; k++) road.tracks.push({ a: r.pts[k], b: r.pts[k + 1] });
  const near = new Map<number, Array<{ a: Pt2; b: Pt2 }>>();
  const cell = (x: number, z: number) => (Math.floor(x / 20) + 500) * 1000 + Math.floor(z / 20) + 500;
  for (const t of road.tracks) {
    const n = Math.ceil(Math.hypot(t.b[0] - t.a[0], t.b[1] - t.a[1]) / 10) + 1;
    const seen = new Set<number>();
    for (let k = 0; k <= n; k++) seen.add(cell(t.a[0] + ((t.b[0] - t.a[0]) * k) / n, t.a[1] + ((t.b[1] - t.a[1]) * k) / n));
    for (const c of seen) near.set(c, [...(near.get(c) ?? []), t]);
  }
  for (const e of edges) {
    if (due()) await breath();
    const { pts, cum, len } = e.line;
    for (let k = 0; k + 1 < pts.length; k++) {
      const [ax, az] = pts[k], dx = pts[k + 1][0] - ax, dz = pts[k + 1][1] - az, l = Math.hypot(dx, dz) || 1;
      const around = new Set<{ a: Pt2; b: Pt2 }>();
      for (let d = 0; d <= l + 10; d += 10) for (const t of near.get(cell(ax + (dx * Math.min(d, l)) / l, az + (dz * Math.min(d, l)) / l)) ?? []) around.add(t);
      for (const { a, b } of around) {
        const ux = b[0] - a[0], uz = b[1] - a[1], det = dx * uz - dz * ux;
        const slant = Math.abs(det) / (l * Math.hypot(ux, uz) || 1);
        if (slant < 0.15) continue;
        const t = ((a[0] - ax) * uz - (a[1] - az) * ux) / det, u = ((a[0] - ax) * dz - (a[1] - az) * dx) / det;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1) e.tracks.push([cum[k] + t * l, 1.5 + 1.6 / slant]);
      }
      if (e.car || e.bus || e.carr) road.streets.push({ a: pts[k], b: pts[k + 1], lights: e.signal });
    }
    if (!e.signal) continue;
    const [endX, endZ] = pts[pts.length - 1], ahead = T.crossings.filter(([x, z]) => Math.hypot(x - endX, z - endZ) < 25);
    for (let d = Math.max(0, len - 22); ahead.length && d < len; d += 1) {
      sampleAt(e.line, d, st);
      if (!ahead.some(([x, z]) => Math.hypot(st.x - x, st.z - z) < 1.8)) continue;
      e.stop = Math.min(e.stop, d - 2.6);
      break;
    }
    // nobody waits on the tracks
    for (const [m, w] of [...e.tracks].sort((a, b) => b[0] - a[0])) if (e.stop > m - w && e.stop < m + w + 6 && m > w + 5) e.stop = m - w;
  }

  // ---------- Fiaker stands (FIAKEROGD) ----------
  const stands: Stand[] = [];
  const PITCH = FIAKER_LEN + 0.9;
  const standCap = (addr: string) => (addr.includes('Stephansplatz') ? 6 : addr.includes('Michaelerplatz') ? 4 : addr.includes('Schaufler') ? 4 : 3);
  const middle = (FIAKER.front - FIAKER.tail) / 2;
  const drivers: Array<{ x: number; z: number; yaw: number }> = [];
  for (const fs of T.fiakerStands) {
    if (due()) await breath();
    const ne = nearestCarEdge(fs.x, fs.z, 4);
    if (!ne) continue;
    const e = edges[ne.e];
    sampleAt(e.line, ne.dist, st);
    const lat0 = (fs.x - st.x) * -st.fz + (fs.z - st.z) * st.fx;
    const fits = (d: number, lat: number) => {
      if (d - FIAKER.tail < -3 || d + FIAKER.front > e.line.len) return false;
      sampleAt(e.line, d + middle, st);
      const x = st.x - st.fz * lat, z = st.z + st.fx * lat;
      const ramp = [-0.5, 0, 0.5].some((o) => rampAt(grid.ramps, x + st.fx * o * FIAKER_LEN, z + st.fz * o * FIAKER_LEN));
      const yaw = Math.atan2(st.fx, st.fz);
      return !ramp && grid.clearRect(x, z, yaw, FIAKER_LEN / 2, 0.9, BLOCK | WATER | TRACK)
        && paintGrid.clearRect(x, z, yaw, FIAKER_LEN / 2, 0.9, CROSSING);
    };
    let best = { cap: 0, head: 0, lat: 0 };
    for (const o of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2])
      for (const shift of [0, 2, -2, 4, -4]) {
        const head = ne.dist - middle + shift, most = standCap(fs.address);
        if (!fits(head, lat0 + o)) continue;
        let ahead = 0, back = 0;
        while (back + 1 < most && fits(head - (back + 1) * PITCH, lat0 + o)) back++;
        while (back + ahead + 1 < most && fits(head + (ahead + 1) * PITCH, lat0 + o)) ahead++;
        if (back + ahead + 1 > best.cap) best = { cap: back + ahead + 1, head: head + ahead * PITCH, lat: lat0 + o };
      }
    if (!best.cap || stands.some((s) => s.edge === e.i && Math.abs(s.head - best.head) < PITCH * 2)) continue;
    stands.push({ edge: e.i, ...best, booked: 0, timer: 15 + R() * 60 });
  }
  for (const s of stands) {
    if (due()) await breath();
    const e = edges[s.edge];
    for (let k = 0; k < s.cap; k++) {
      const d = s.head - k * PITCH;
      sampleAt(e.line, d - 3, st);
      if (k < 2) {
        const x = st.x - st.fz * (s.lat - 1.6), z = st.z + st.fx * (s.lat - 1.6);
        if (grid.free(x, z)) drivers.push({ x, z, yaw: Math.atan2(st.fx, st.fz) + Math.PI / 2 });
      }
    }
    // is there room beside them?
    for (let d = Math.max(1, s.head - s.cap * PITCH); d < s.head + 2; d += 2) {
      sampleAt(e.line, d, st);
      let free = 0;
      for (const o of [-1, 1])
        for (let lat = s.lat + o * (FIAKER.half + 0.5), run = 0; Math.abs(lat - s.lat) < 9; lat += o * 0.25) {
          const x = st.x - st.fz * lat, z = st.z + st.fx * lat;
          run = grid.get(x, z) & ROAD && !(grid.get(x, z) & BLOCK) ? run + 0.25 : 0;
          free = Math.max(free, run);
        }
      if (free < 2.9) e.tight = true;
    }
  }
  for (const s of stands)
    for (let d = s.head - (s.cap - 1) * PITCH - FIAKER.tail; d <= s.head + FIAKER.front; d += 0.5) {
      sampleAt(edges[s.edge].line, Math.max(0, d), st);
      grid.stampCircle(st.x - st.fz * s.lat, st.z + st.fx * s.lat, 0.95, BLOCK);
    }

  if (due()) await breath();
  // ---------- where to ----------
  const wayOf = (way: Way) => (e: Edge) => (way === 'car' ? e.car : way === 'bus' ? e.bus : e.carr);
  // Keep the layout for the traffic solver, release its temporary cell
  // array once road widths and stands have been computed.
  free(grid.cells);
  grid = street;
  const mouths = new Set(grid.ramps.map((r) => r.path.slice(-2)).flatMap(([x, z]) => T.nodes.flatMap((n, i) => (Math.hypot(n[0] - x, n[1] - z) < 1.8 ? [i] : []))));
  const onRamp = new Set(edges.filter((e) => mouths.has(e.from) || mouths.has(e.to)).map((e) => e.i));
  /** streets that lead through below a bridge */
  const lowWay = new Set(edges.filter((e) => runsUnder(e.line.pts)).map((e) => e.i));
  const forCars = (e: Edge) => e.car && !e.tight;
  const turnAt = (a: Edge, b: Edge) => Math.atan2(Math.sin(b.headOut - a.headIn), Math.cos(b.headOut - a.headIn));
  const allowed = (a: Edge, b: Edge, goes: (e: Edge) => boolean) =>
    b.to !== a.from && (goes !== forCars || (Math.abs(turnAt(a, b)) < 2.55 && !T.noTurns?.[a.i]?.includes(b.i)));
  const after = (e: Edge, goes: (e: Edge) => boolean) => outE[e.to].filter((j) => goes(edges[j]) && allowed(e, edges[j], goes));
  const before = (e: Edge, goes: (e: Edge) => boolean) => inE[e.from].filter((j) => goes(edges[j]) && allowed(edges[j], e, goes));
  const atRim = (n: number) => atBorder(n) || mouths.has(n);
  const exitsOf = (goes: (e: Edge) => boolean) => edges.filter((e) => goes(e) && atRim(e.to) && !after(e, goes).length);
  const entriesOf = (goes: (e: Edge) => boolean) => edges.filter((e) => goes(e) && atRim(e.from) && !before(e, goes).length);
  /** streets that lead out of the map without turning round */
  const leadsOut = (() => {
    const ok = new Set<number>(exitsOf(forCars).map((e) => e.i));
    const open = [...ok];
    while (open.length) for (const j of before(edges[open.pop()!], forCars)) if (!ok.has(j)) ok.add(j), open.push(j);
    return ok;
  })();
  const light = (k: string) => k === 'bike' || k === 'scooter';
  const chooseNext = (kind: string, e: Edge): number => {
    const cands = after(e, forCars).filter((j) => leadsOut.has(j));
    let tot = 0;
    const w = cands.map((j) => {
      const ne = edges[j], turn = Math.abs(turnAt(e, ne));
      const big = ne.kind === 'secondary' || ne.kind === 'primary';
      const cls = big ? (light(kind) ? 0.2 : 6) : ne.kind === 'residential' || ne.kind === 'secondary_link' ? 1.4 : ne.kind === 'living_street' ? 0.6 : 0.25;
      const x = cls * (turn < 0.5 ? 1 : turn < 1.9 ? 0.45 : turn < 2.5 ? 0.12 : 0.001);
      tot += x;
      return x;
    });
    let t = R() * tot;
    for (let k = 0; k < cands.length; k++) if ((t -= w[k]) <= 0) return cands[k];
    return cands[cands.length - 1] ?? -1;
  };
  /** cheapest way from the end of a street onto one of `goals`, never turning round */
  const wayTo = (from: number, goals: Set<number>, cost: (e: Edge) => number): number[] | null => {
    const dist = new Float64Array(edges.length).fill(Infinity), prev = new Int32Array(edges.length), done = new Uint8Array(edges.length);
    /** a heap, the nearest first */
    const open: Array<[number, number]> = [[0, from]];
    dist[from] = 0;
    const add = (it: [number, number]) => {
      let k = open.push(it) - 1;
      for (let up; k && open[(up = (k - 1) >> 1)][0] > it[0]; k = up) [open[up], open[k]] = [it, open[up]];
    };
    const next = (): number => {
      const [, u] = open[0], it = open.pop()!;
      if (!open.length) return u;
      let k = 0;
      for (let c = 1; c < open.length; k = c, c = 2 * k + 1) {
        if (c + 1 < open.length && open[c + 1][0] < open[c][0]) c++;
        if (open[c][0] >= it[0]) break;
        open[k] = open[c];
      }
      open[k] = it;
      return u;
    };
    while (open.length) {
      const u = next();
      if (done[u]) continue;
      done[u] = 1;
      if (goals.has(u) && u !== from) {
        const way = [u];
        while (prev[way[0]] !== from) way.unshift(prev[way[0]]);
        return way;
      }
      for (const j of outE[edges[u].to]) {
        const e = edges[j];
        if (e.to === edges[u].from || T.noTurns?.[u]?.includes(j)) continue;
        const c = dist[u] + (goals.has(j) ? 1 : cost(e)) + (Math.abs(turnAt(edges[u], e)) > 2.4 ? 400 : 0);
        if (c >= dist[j]) continue;
        dist[j] = c;
        prev[j] = u;
        add([c, j]);
      }
    }
    return null;
  };
  const carriageCost = (e: Edge) => (e.carr && !e.tight ? e.line.len * (e.kind === 'secondary' ? 4 : 1) : Infinity);

  // ---------- laying the way ----------
  const AHEAD = 90;
  const styleOf = (kind: VehicleKind | 'fiaker', v: { half: number; tail: number }): PathStyle => {
    const long = kind === 'bus12' || kind === 'sight', slow = kind === 'fiaker';
    return {
      round: long ? 4.6 : slow ? 4 : light(kind) ? 2.6 : kind === 'bus' ? 4 : 3.4,
      side: slow ? 0.8 : kind.startsWith('bus') || long ? 1.2 : 2,
      brake: slow ? 0.7 : 1.4,
      turn: slow || long || kind === 'bus' ? 0.45 : light(kind) ? 1.1 : 0.75,
      half: v.half,
      tail: v.tail,
      blocked: (x, z) => (grid.get(x, z) & BLOCK) > 0 && edgeDepth(x, z) > 6,
    };
  };
  const merges = (a: Edge, b: Edge) => inE[a.to].some((j) => j !== a.i && edges[j].from !== b.to && (edges[j].car || edges[j].bus || edges[j].carr));
  /** adds the next street of the route; false if there is none */
  const lay = (r: Ride): boolean => {
    if (r.leg >= r.route.length) return false;
    const { path, d } = r, { front } = d.frame;
    const e = edges[r.route[r.leg]], prev = r.leg ? edges[r.route[r.leg - 1]] : null;
    // the lane that suits the next turn
    let side = 0;
    for (let k = r.leg, far = 0; k + 1 < r.route.length && far < 70 && !side; k++) {
      const t = turnAt(edges[r.route[k]], edges[r.route[k + 1]]);
      if (Math.abs(t) > 0.6) side = Math.sign(t);
      far += edges[r.route[k + 1]].line.len;
    }
    const keepsRight = r.way !== 'car' || light(r.kind) || r.kind === 'sight';
    r.lane = keepsRight || side < 0 ? e.lanes - 1 : side > 0 ? 0 : Math.min(r.lane, e.lanes - 1);
    // On a marked approach use the lane for the upcoming movement. A designated
    // bus lane has mask zero. Unmarked continuations inherit the nearest open lane.
    if (prev && !keepsRight && Math.abs(turnAt(prev, e)) > 0.6)
      r.lane = turnAt(prev, e) < 0 ? e.lanes - 1 : 0;
    const masks = r.way === 'car' && T.laneTurns?.[e.i];
    if (masks && masks.some(Boolean)) {
      const movement = side < 0 ? 4 : side > 0 ? 1 : 2;
      const use = masks.some((m) => m & movement) ? movement : 7;
      const want = r.lane;
      let distance = Infinity;
      masks.forEach((m, k) => {
        const gap = Math.abs(k - want);
        if ((m & use) && gap < distance) {
          distance = gap;
          r.lane = k;
        }
      });
    }
    const lat = e.laneBase + r.lane * e.laneW + (light(r.kind) ? Math.max(0, e.laneW / 2 - 0.75) : 0);
    const sd = r.leg === r.standLeg ? stands[r.stand] : null;
    const zero = path.length ? path.length - 1 : 0;
    const waits = { lat: sd?.lat ?? 0, pinned: true };
    // changes lanes gently, unless it turns anyway
    const by = prev && Math.abs(turnAt(prev, e)) < 0.5 ? lat - r.lat : 0, over = Math.abs(by) * 9;
    // A signal can split a street into several two-metre edges. Carry the
    // unfinished change through them instead of swerving a full lane on each.
    r.lat = e.line.len < over ? lat - by * (1 - soft(0, over, e.line.len)) : lat;
    const rolls = (d: number) => ({ lat: d < over ? lat - by * (1 - soft(0, over, d)) : lat });
    path.add(e.line.pts, (d) => (sd && d > sd.head - sd.cap * PITCH && d < sd.head + 3 ? waits : rolls(d)), r.kind === 'fiaker' && (e.kind === 'pedestrian' || e.kind === 'living_street') ? 1.6 : e.vmax, e.i);
    const halts: Halt[] = [];
    const at = (d: number) => Math.max(r.lastHalt + 1, Math.round(zero + d));
    if (sd) halts.push({ at: at(sd.head), kind: 'stand' });
    for (const [leg, m] of r.stops) if (leg === r.leg) halts.push({ at: at(Math.max(1, m - front)), kind: 'stop', dwell: 13 + R() * 8 });
    if (e.signal && zero + e.stop - r.lastLight > 35) {
      r.lastLight = zero + e.stop;
      halts.push({ at: at(e.stop - front), kind: 'signal', group: road.groupOf(e.headIn) });
    }
    halts.sort((a, b) => a.at - b.at);
    for (const halt of halts) path.mark({ halt });
    const waited = [r.lastHalt, ...halts.map((h) => h.at)];
    r.lastHalt = waited[waited.length - 1];
    const box = (a: number, b: number) => {
      const held = waited.filter((h) => h > 0 && h <= b && h >= a - 14).pop();
      path.mark({ box: [held ? held + 1 : Math.ceil(a), Math.floor(b)] });
    };
    if (prev) {
      if (merges(prev, e)) box(zero - 6 - front, zero + 5);
      const t = turnAt(prev, e);
      if (Math.abs(t) > 0.5) {
        path.mark({ bend: [zero, Math.sign(t)] });
        // A signal on a short outgoing connector may refer to this junction.
        // Keep the entire turn clear, even when that halt was already laid.
        path.mark({ box: [Math.floor(zero - 6 - front), zero + 6] });
      }
    }
    for (const [m, w] of e.tracks) box(zero + m - w - front, zero + m + w);
    for (const [leg, dest] of r.signs) if (leg === r.leg) path.mark({ sign: [zero, dest] });
    r.leg++;
    return true;
  };
  const extend = (r: Ride) => {
    const { path, d } = r;
    if (path.closed || path.n - d.i > AHEAD) return;
    const start = path.n;
    while (path.n - d.i < AHEAD + 30 && !path.closed) {
      while (r.roams && r.route.length < r.leg + 5) {
        const j = chooseNext(r.kind, edges[r.route[r.route.length - 1]]);
        if (j < 0) r.roams = false;
        else r.route.push(j);
      }
      if (!lay(r)) {
        if (r.stand >= 0 && !carriageOut.has(r.route[r.route.length - 1])) break;
        path.closed = true;
      }
      path.settle();
    }
    path.keepClear(start, d.frame.front, d.frame.half, d.frame.tail, road.crossing);
    for (const t of r.trails) t.grow();
  };

  // ---------- on the road ----------
  const rides: Ride[] = [];
  const meshes = {} as Record<VehicleKind, Fleet>;
  const meshOf = (k: VehicleKind): Fleet => {
    if (!meshes[k]) group.add((meshes[k] = fleetOf(k, manyOf(k), k, paving)).mesh);
    return meshes[k];
  };
  const manyOf = (k: VehicleKind) => Math.ceil(VEHICLES[k].many * GROWTH);
  const FLEET = Math.round(40 * Math.min(1.5, GROWTH));
  const horses = new Herd(FLEET * 2, 'horses', paving), coaches = new RideMesh(coachShapes(), FLEET, 'coaches', paving, [COACH_BASE, 0]), crew = new Crew(FLEET, { bike: manyOf('bike'), scooter: manyOf('scooter'), moto: manyOf('moto') });
  group.add(horses.mesh, coaches.mesh, crew.group);

  interface Start {
    route: number[];
    /** metres along the route of the leading axle */
    at: number;
    v?: number;
    roams?: boolean;
    stops?: Array<[number, number]>;
    signs?: Array<[number, number]>;
    stand?: number;
    standLeg?: number;
    /** goes to the end of the queue */
    lead?: number;
  }
  const set = (kind: VehicleKind | 'fiaker', way: Way, o: Start): Ride | null => {
    const isFiaker = kind === 'fiaker';
    const spec = isFiaker ? null : VEHICLES[kind];
    if (isFiaker ? rides.filter((r) => r.kind === 'fiaker').length >= FLEET : rides.filter((r) => r.kind === kind).length >= manyOf(kind)) return null;
    const half = isFiaker ? FIAKER.half : spec!.half;
    const frame = isFiaker ? { half, front: FIAKER.front, tail: FIAKER.tail } : { half, front: spec!.front - spec!.axle, tail: spec!.axle + spec!.rear };
    const path = new Path(styleOf(kind, frame));
    path.low = (j) => lowWay.has(path.edge[j]);
    const tail = (base: number): Pt2 => [path.x[0] - path.fx[0] * base, path.z[0] - path.fz[0] * base];
    const trails = isFiaker ? [new Trail(path, POLE, () => tail(POLE))] : [new Trail(path, spec!.base, () => tail(spec!.base))];
    if (isFiaker) trails.push(new Trail(trails[0], COACH_BASE, () => tail(POLE + COACH_BASE)));
    const need = (i: number, margin = MARGIN) => (path.low!(i) ? squares(i, margin).map(sunk) : squares(i, margin));
    const squares = (i: number, margin: number) => {
      const cells: number[] = [];
      if (isFiaker) {
        const [t, r] = trails;
        cover(cells, path.x[i], path.z[i], path.fx[i], path.fz[i], FIAKER.front + margin, 1.1 + margin, half + margin);
        const cx = (t.x[i] - r.x[i]) / COACH_BASE, cz = (t.z[i] - r.z[i]) / COACH_BASE;
        cover(cells, r.x[i], r.z[i], cx, cz, COACH_BASE + 1 + margin, FIAKER.tail - POLE - COACH_BASE + margin, FIAKER.coach + margin);
        return cells;
      }
      const dx = path.x[i] - trails[0].x[i], dz = path.z[i] - trails[0].z[i], l = Math.hypot(dx, dz) || 1;
      cover(cells, path.x[i], path.z[i], dx / l, dz / l, frame.front + margin, frame.tail + margin, half + margin);
      return cells;
    };
    const top = isFiaker ? 3.1 : spec!.top * (way === 'car' ? 0.85 + R() * 0.2 : 1);
    const calm = isFiaker || way === 'bus' || kind === 'sight';
    const d = new Driver(road, path, isFiaker ? { top, accel: 0.55, brake: 0.8, jerk: 0.8, time: 1.2, gap: 1.6 } : { top, accel: spec!.accel, brake: calm ? 1.2 : 2, jerk: calm ? 1.2 : 2.6, time: 1.1 + R() * 0.4, gap: 1.6 + R() * 0.8 }, frame, need);
    const r: Ride = {
      kind, way, d, path, trails, slots: [], looks: [], route: o.route, leg: 0, roams: !!o.roams, stops: o.stops ?? [], signs: o.signs ?? [], dest: 0,
      lane: Math.floor(R() * 3), lat: 0, lastLight: -99, lastHalt: 0, gait: [R(), R(), 0, 0], trot: 0, stand: o.stand ?? -1, standLeg: o.standLeg ?? -1, guests: o.v === 0 ? 1 : 0, x: 0, z: 0, yaw: 0,
    };
    r.gait[2] = r.gait[0];
    r.gait[3] = r.gait[1];
    d.i = Math.round(o.at);
    extend(r);
    let start = Math.round(o.at);
    if (o.v !== 0 && path.box[start]) {
      // A scheduled bus can start inside a long junction at the map boundary.
      // Find its first clear starting point. Never seed a queue across a crossing.
      if (way === 'bus') while (start < path.n && path.box[start]) start++;
      else return null;
    }
    if (start >= path.n - 6 || !d.place(start, o.v ?? 99)) return null;
    if (isFiaker) {
      r.trot = soft(2, 2.6, d.v);
      const [a, b] = pick(R, HORSES), bonnet = pick(R, BONNETS), g = coaches.take();
      r.slots = [horses.take(), horses.take(), g];
      horses.dress(r.slots[0], [...a, bonnet]);
      horses.dress(r.slots[1], [...b, bonnet]);
      coaches.dress(g, pick(R, COACHES), Math.floor(R() * 16));
    } else {
      r.slots = [meshOf(kind).take()];
      r.looks = pick(R, spec!.colors);
      r.dest = r.signs[0]?.[1] ?? 0;
      meshOf(kind).dress(r.slots[0], r.looks, r.slots[0] % 16, r.dest);
    }
    rides.push(r);
    return r;
  };
  const retire = (r: Ride) => {
    r.d.remove();
    if (r.kind === 'fiaker') {
      horses.drop(r.slots[0]);
      horses.drop(r.slots[1]);
      coaches.drop(r.slots[2]);
      crew.leave(r.slots[2]);
      if (r.stand >= 0) stands[r.stand].booked--;
    } else {
      meshes[r.kind].drop(r.slots[0]);
      if (ridden(r.kind)) crew.dismount(r.kind, r.slots[0]);
      if (VEHICLES[r.kind].seat) crew.getOut(r.d.id);
    }
    rides.splice(rides.indexOf(r), 1);
  };

  // ---------- cars ----------
  const entries = entriesOf(forCars).filter((e) => leadsOut.has(e.i));
  const weighted = (list: Edge[], w: (e: Edge) => number) => {
    const ws = list.map(w), tot = ws.reduce((a, b) => a + b, 0);
    return () => {
      let t = R() * tot;
      for (let k = 0; k < list.length; k++) if ((t -= ws[k]) <= 0) return list[k];
      return list[0];
    };
  };
  const big = (e: Edge) => e.kind === 'secondary' || e.kind === 'primary';
  const pickEntry = weighted(entries, (e) => (big(e) ? e.lanes : e.kind === 'residential' || mouths.has(e.from) ? 0.18 : 0.06));
  const pickStreet = weighted(edges.filter((e) => forCars(e) && leadsOut.has(e.i) && !onRamp.has(e.i)), (e) => e.line.len * (big(e) ? e.lanes * 1.2 : e.kind === 'residential' ? 0.5 : 0.12));
  const carMix: VehicleKind[] = ['golf', 'leon', 'small', 'combi', 'combi', 'combi', 'sedan', 'coupe', 'electric', 'suv', 'suv', 'suv', 'fiat', 'taxi', 'taxi', 'taxi', 'bussy', 'van', 'van', 'moto'];
  const carKind = (e: Edge): VehicleKind => {
    const t = R();
    if (!big(e) && t < 0.4) return t < 0.18 ? 'bike' : t < 0.26 ? 'scooter' : t < 0.35 ? 'taxi' : t < 0.38 ? 'van' : 'post';
    return pick(R, carMix);
  };
  /** streets that lead to e, `len` metres of them */
  const runIn = (e: Edge, len: number, goes: (e: Edge) => boolean): [number[], number] => {
    const route = [e.i];
    let far = 0;
    while (far < len) {
      const b = before(edges[route[0]], goes);
      if (!b.length) break;
      const j = b.find((j) => Math.abs(turnAt(edges[j], edges[route[0]])) < 0.5) ?? b[0];
      if (route.includes(j)) break;
      route.unshift(j);
      far += edges[j].line.len;
    }
    return [route, far];
  };
  const tailOf = (k: VehicleKind) => VEHICLES[k].axle + VEHICLES[k].rear;
  const driveIn = () => {
    const e = pickEntry(), kind = carKind(e);
    set(kind, 'car', { route: [e.i], at: Math.ceil(tailOf(kind)) + 1, roams: true });
  };
  const scatter = () => {
    const e = pickStreet(), kind = carKind(e);
    const [route, far] = runIn(e, 14, forCars);
    const at = far + R() * e.line.len;
    if (at > tailOf(kind) + 10) set(kind, 'car', { route, at, roams: true });
  };

  // ---------- buses on their OSM routes ----------
  const inner = (n: number) => !atBorder(n);
  // regional coaches share one short bit of road at the edge of the map
  const city = T.busRoutes.filter((r) => /^\d?\dA$/.test(r.ref));
  const stopsOf = (r: (typeof city)[number]): Array<[number, number]> => {
    const cum: number[] = [];
    let acc = 0;
    for (const ei of r.edges) {
      cum.push(acc);
      acc += edges[ei].line.len;
    }
    // A stop beyond the clipped route can project onto its last point, e.g.
    // Akademietheater on 4A. Do not open the doors in the preceding junction.
    const [x, z] = T.nodes[edges[r.edges[r.edges.length - 1]].to];
    return r.stops.filter((d) => d < acc - 0.1 ||
      T.stops.some((s) => s.lines.includes(r.ref) && Math.hypot(x - s.x, z - s.z) < 8)).map((d) => {
      let k = 0;
      while (k + 1 < cum.length && cum[k + 1] <= d) k++;
      return [k, d - cum[k]];
    });
  };
  const DEST: Record<string, [string, string]> = { '1A': ['Schottentor', 'Stephansplatz'], '2A': ['Stephansplatz', 'O. Augartenstr.'], '3A': ['Oper, Karlsplatz', 'Schottenring'], '59A': ['Oper, Karlsplatz', 'Bhf. Meidling'], '57A': ['Burgring', 'Anschützg.'] };
  const signOf = (r: (typeof city)[number]) => {
    const to = r.name.split('=>').pop()!.trim().replace('Obere ', 'O. ');
    const name = DEST[r.ref]?.find((d) => to.slice(0, 6) === d.slice(0, 6)) ?? DEST[r.ref]?.[0];
    return Math.max(0, DESTS.indexOf(`${r.ref} ${name}`));
  };
  if (due()) await breath();
  const busLines = city.flatMap((r) => {
    if (inner(edges[r.edges[0]].from)) return [];
    const route = [...r.edges], stops = stopsOf(r), signs: Array<[number, number]> = [[0, signOf(r)]];
    if (inner(edges[route[route.length - 1]].to)) {
      const back = city.find((b) => b.ref === r.ref && b !== r && inner(edges[b.edges[0]].from) && !b.name.includes('Stephansplatz => Oper'));
      if (!back) return [];
      const last = route[route.length - 1];
      let way = outE[edges[last].to].includes(back.edges[0]) && edges[back.edges[0]].to !== edges[last].from ? [back.edges[0]] : wayTo(last, new Set([back.edges[0]]), (e) => (e.bus ? e.line.len : e.car ? e.line.len * 3 : Infinity));
      if (!way) return [];
      const start = route.length + way.length - 1;
      if (!stops.some(([k]) => k === route.length - 1)) stops.push([route.length - 1, edges[last].line.len - 2]);
      route.push(...way, ...back.edges.slice(1));
      signs.push([start, signOf(back)]);
      stops.push(...stopsOf(back).filter(([k, m]) => k > 0 || m > 12).map(([k, m]) => [k + start, m] as [number, number]));
    }
    const headway = r.ref === '59A' ? 150 : r.ref === '3A' ? 110 : 95;
    return [{ ref: r.ref, route, stops, signs, headway, timer: R() * headway }];
  });
  const sendBus = (l: (typeof busLines)[number], at = 0, v?: number) => {
    const kind: VehicleKind = l.ref.startsWith('5') ? 'bus12' : 'bus';
    return !!set(kind, 'bus', { route: l.route, at: Math.max(at, Math.ceil(tailOf(kind)) + 1), v, stops: l.stops, signs: l.signs });
  };

  // hop-on-hop-off buses follow the Ring's main carriageway from edge to edge
  if (due()) await breath();
  const ringRoute = (() => {
    const main = edges.filter((e) => e.kind === 'secondary' && /ring$/i.test(e.name));
    const first = main.find((e) => !before(e, (b) => b.car).length);
    const outs = new Set(exitsOf((e) => e.car && big(e)).map((e) => e.i));
    const last = main.reduce((a, b) => (T.nodes[b.to][0] < T.nodes[a.to][0] ? b : a));
    const cost = (e: Edge) => (e.car ? e.line.len * (main.includes(e) ? 1 : 20) : Infinity);
    const there = first && wayTo(first.i, new Set([last.i]), cost);
    if (!there) return null;
    const on = outs.has(last.i) ? [] : wayTo(last.i, outs, cost);
    return on && [first.i, ...there, ...on];
  })();

  // ---------- Fiakers ----------
  const carriageIn = entriesOf((e) => e.carr && !e.tight), carriageOut = new Set(exitsOf((e) => e.carr && !e.tight).map((e) => e.i));
  /** a tour from the end of the route: to another stand, with a bit of the street behind it, or out of the map */
  const tour = (route: number[], but: number): { route: number[]; stand: number; standLeg: number } | null => {
    const from = route[route.length - 1];
    const order = stands.map((s, k) => [k, R() - 0.4 * (s.cap - s.booked)]).sort((a, b) => a[1] - b[1]).map(([k]) => k);
    for (const k of order) {
      const s = stands[k];
      if (k === but || s.booked >= s.cap) continue;
      const way = from === s.edge ? null : wayTo(from, new Set([s.edge]), carriageCost);
      const on = way && beyond(s);
      if (way && on) return { route: [...route, ...way, ...on], stand: k, standLeg: route.length + way.length - 1 };
    }
    const way = carriageOut.has(from) ? [] : wayTo(from, carriageOut, carriageCost);
    return way && { route: [...route, ...way], stand: -1, standLeg: -1 };
  };
  /** the first streets behind a stand, as far as a waiting Fiaker has to know them */
  const beyond = (s: Stand): number[] | null => {
    const way = wayTo(s.edge, carriageOut, carriageCost);
    if (!way) return null;
    let far = edges[s.edge].line.len - s.head, k = 0;
    while (far < 80 && k < way.length) far += edges[way[k++]].line.len;
    return way.slice(0, k);
  };
  const setOut = (r: Ride): boolean => {
    const t = tour(r.route, r.stand);
    if (!t) return false;
    stands[r.stand].booked--;
    Object.assign(r, t);
    if (t.stand >= 0) stands[t.stand].booked++;
    return true;
  };
  const arrive = () => {
    if (!carriageIn.length) return;
    const t = tour([pick(R, carriageIn).i], -1);
    if (t && set('fiaker', 'carr', { ...t, at: Math.ceil(FIAKER.tail) + 1 }) && t.stand >= 0) stands[t.stand].booked++;
  };
  for (const [k, s] of stands.entries()) {
    if (due()) await breath();
    const on = beyond(s);
    if (!on) continue;
    const [run, far] = runIn(edges[s.edge], 12, (e) => e.carr);
    const n = Math.max(1, Math.round(s.cap * (0.5 + R() * 0.3)));
    for (let q = 0; q < n; q++) {
      const at = Math.floor(far + s.head - q * PITCH) - 1;
      if (at > FIAKER.tail + 1 && set('fiaker', 'carr', { route: [...run, ...on], stand: k, standLeg: run.length - 1, at, v: 0 })) s.booked++;
    }
  }

  let night = false;
  let spawnAcc = 0, carriageTimer = 20, sightTimer = 40;

  /** cars on the move by day: one to so many metres of street */
  const FULL = Math.round(edges.reduce((sum, e) => sum + e.line.len, 0) / 325);
  const step = () => {
    const dt = STEP;
    road.time += dt;
    const cars = rides.filter((r) => r.way === 'car').length;
    spawnAcc += dt * (cars < FULL * (night ? 0.47 : 1) ? 2.5 : 0.1);
    if (spawnAcc > 1) {
      spawnAcc = 0;
      driveIn();
    }
    sightTimer -= dt;
    if (sightTimer <= 0 && ringRoute) {
      sightTimer = (night ? 600 : 140) * (0.8 + R() * 0.4);
      set('sight', 'car', { route: ringRoute, at: 10 });
    }
    for (const l of busLines) {
      l.timer -= dt;
      if (l.timer <= 0) l.timer = sendBus(l) ? l.headway * (night ? 2 : 1) * (0.85 + R() * 0.3) : 5;
    }
    carriageTimer -= dt;
    if (carriageTimer <= 0) {
      carriageTimer = 35 + R() * 40;
      arrive();
    }
    for (const s of stands) s.timer -= dt;
    for (let k = rides.length - 1; k >= 0; k--) {
      const r = rides[k], { d, path } = r;
      extend(r);
      if (r.stand >= 0) {
        const s = stands[r.stand], h = d.next();
        if (h?.kind === 'stand' && d.wait > 3 && path.cum[h.at] - d.s < 1.5) {
          if (s.timer < 0) {
            s.timer = 55 + R() * 70;
            if (setOut(r)) d.leave();
          }
        }
      }
      d.step();
      if (r.kind === 'fiaker') {
        const waits = d.wait > 0 && d.next()?.kind === 'stand';
        r.guests = Math.max(0, Math.min(1, r.guests + (waits ? dt : -dt) / 1.5));
        const i = d.i, n = Math.min(path.n - 1, i + 1);
        const bend = (path.fz[i] * path.fx[n] - path.fx[i] * path.fz[n]) / Math.max(0.3, path.cum[n] - path.cum[i]);
        r.trot += Math.max(-dt / 3, Math.min(dt / 3, soft(2, 2.6, d.v) - r.trot));
        const S = stride(d.v, r.trot), on = d.s - d.was;
        r.gait[2] = r.gait[0];
        r.gait[3] = r.gait[1];
        r.gait[0] += (on * (1 - bend * PAIR)) / S;
        r.gait[1] += (on * (1 + bend * PAIR)) / S;
      }
      if (path.closed && d.s > path.cum[path.n - 1] - 0.6) retire(r);
      else if (r.stand < 0 && unseen(r.x, r.z, 20, d.wait)) retire(r);
    }
  };

  const at = { x: 0, z: 0, fx: 0, fz: 0 };
  /** horses and their coach, on the street or on that below a bridge */
  const onStreet = (m: Fleet, slot: number, x: number, z: number, yaw: number, low: boolean) =>
    low && [3, 0, -3].some((o) => covered(x + Math.sin(yaw) * o, z + Math.cos(yaw) * o))
      ? m.pose(slot, x, covered(x, z) ? laneFloor(x, z) + ROAD_Y - 0.2 : ROAD_Y + standingLift(x, ROAD_Y, z), z, yaw, 1, false)
      : m.pose(slot, x, ROAD_Y, z, yaw);
  const render = (part: number) => {
    for (const r of rides) {
      const { d, path, trails } = r;
      if (!lifeView.inside(d.x, d.z, 22)) {
        const back = r.kind === 'fiaker' ? POLE + COACH_BASE / 2 : VEHICLES[r.kind].axle;
        r.x = d.x - d.fx * back;
        r.z = d.z - d.fz * back;
        r.yaw = Math.atan2(d.fx, d.fz);
        if (r.kind !== 'fiaker') meshes[r.kind].hide(r.slots[0]);
        else {
          for (const k of [0, 1]) horses.hide(r.slots[k]);
          coaches.hide(r.slots[2]);
          crew.leave(r.slots[2]);
        }
        if (ridden(r.kind)) crew.dismount(r.kind, r.slots[0]);
        if (r.kind !== 'fiaker' && VEHICLES[r.kind].seat) crew.getOut(r.d.id);
        continue;
      }
      const s = d.was + (d.s - d.was) * part;
      let i = d.i;
      while (i > 0 && path.cum[i] > s) i--;
      const t = path.share(s, i);
      at.x = smoothAt(path.x, i, t);
      at.z = smoothAt(path.z, i, t);
      at.fx = smoothAt(path.fx, i, t);
      at.fz = smoothAt(path.fz, i, t);
      const ahead = Math.atan2(at.fx, at.fz);
      const { tail } = d.frame, low = lowWay.has(path.edge[i]);
      const hidden = Math.max(0, Math.min(1, Math.max(1 - (s - tail - 1) / 8, path.closed ? 1 - (path.cum[path.n - 1] - s - 1) / 8 : 0)));
      while (path.signs.length && path.signs[0][0] <= i) {
        const dest = path.signs.shift()![1];
        if (dest !== r.dest) meshes[r.kind as VehicleKind].dress(r.slots[0], r.looks, r.slots[0] % 16, (r.dest = dest));
      }
      if (r.kind === 'fiaker') {
        const [T1, T2] = trails;
        const tx = smoothAt(T1.x, i, t), tz = smoothAt(T1.z, i, t), rx = smoothAt(T2.x, i, t), rz = smoothAt(T2.z, i, t);
        const yaw = Math.atan2(tx - rx, tz - rz), pole = Math.atan2(at.x - tx, at.z - tz);
        // The pair straddles the pole even in a bend. Using the
        // tangent of the centre line twisted the traces through a flank.
        const c = Math.cos(pole) * PAIR, n = Math.sin(pole) * PAIR;
        const S = stride(d.v, r.trot), pace = soft(0, 0.35, d.v);
        for (const k of [0, 1]) {
          const o = k ? -1 : 1;
          onStreet(horses, r.slots[k], at.x + c * o, at.z - n * o, pole, low);
          horses.move(r.slots[k], r.gait[2 + k] + (r.gait[k] - r.gait[2 + k]) * part, S, r.trot, pace, hidden);
        }
        const turn = Math.atan2(Math.sin(pole - yaw), Math.cos(pole - yaw));
        onStreet(coaches, r.slots[2], rx, rz, yaw, low);
        coaches.move(r.slots[2], s, turn, 0, 0, hidden);
        crew.drive(r.slots[2], coaches, yaw, hidden, r.guests);
        r.x = (at.x + rx) / 2;
        r.z = (at.z + rz) / 2;
        r.yaw = yaw;
        continue;
      }
      const spec = VEHICLES[r.kind];
      const bx = smoothAt(trails[0].x, i, t), bz = smoothAt(trails[0].z, i, t);
      const yaw = Math.atan2(at.x - bx, at.z - bz), n = Math.sin(yaw), c = Math.cos(yaw);
      r.x = at.x - n * spec.axle;
      r.z = at.z - c * spec.axle;
      r.yaw = yaw;
      const steer = Math.atan2(Math.sin(ahead - yaw), Math.cos(ahead - yaw));
      let blink = 0;
      for (const [b, side] of path.bends) if (b > i - 5 && b < i + 32) {
        blink = side > 0 ? 1 : 2;
        break;
      }
      const m = meshes[r.kind];
      const ramp = onRamp.has(path.edge[i]) || onRamp.has(path.edge[Math.max(0, i - 6)]);
      const floor = (o: number) => {
        const x = r.x + n * o, z = r.z + c * o, q = rampAt(grid.ramps, x, z);
        if (low && covered(x, z)) return laneFloor(x, z) + ROAD_Y - 0.2;
        return q ? rampFloor(q, x, z) : ROAD_Y + standingLift(x, ROAD_Y, z);
      };
      if (ramp || (low && [spec.front, 0, -spec.rear].some((o) => covered(r.x + n * o, r.z + c * o)))) {
        const f = floor(spec.axle), b = floor(spec.axle - spec.base);
        m.pose(r.slots[0], r.x, (f + b) / 2, r.z, yaw, 1, false, (f - b) / spec.base);
      } else m.pose(r.slots[0], r.x, ROAD_Y, r.z, yaw);
      m.move(r.slots[0], s, steer, d.doors * 0.99 + 2 * blink, d.a < -0.35 || d.v < 0.1 ? 1 : 0, hidden);
      if (spec.seat) crew.steer(d.id, m, r.slots[0], spec.seat, yaw, hidden, Math.hypot(r.x - rideView.near.x, r.z - rideView.near.z) < rideView.near.r);
      if (ridden(r.kind)) crew.ride(r.kind, r.slots[0], m, yaw, hidden, s);
    }
    for (const m of Object.values(meshes)) m.commit();
    horses.commit();
    coaches.commit();
    crew.commit();
  };

  /** who is on the road at first; set out over the first frames, as working out their ways takes a while */
  const first: Array<() => void> = [];
  for (const l of busLines) {
    const len = l.route.reduce((a, j) => a + edges[j].line.len, 0);
    for (let at = R() * 300; at < len - 40; at += 350 + R() * 200) first.push(() => sendBus(l, at));
  }
  if (ringRoute) first.push(() => set('sight', 'car', { route: ringRoute, at: 300 }));
  for (let k = 0; k < 9; k++) first.push(() => {
    const t = carriageIn.length ? tour([pick(R, carriageIn).i], -1) : null;
    const len = t ? t.route.slice(0, t.stand < 0 ? undefined : t.standLeg).reduce((a, j) => a + edges[j].line.len, 0) : 0;
    if (t && len > 40 && set('fiaker', 'carr', { ...t, at: 12 + R() * (len - 24) }) && t.stand >= 0) stands[t.stand].booked++;
  });
  for (let k = 0; k < FULL * 1.8; k++) first.push(() => {
    if (rides.filter((r) => r.way === 'car').length < FULL) scatter();
  });
  render(0);

  let fenced: WalkGrid | undefined;
  const conditional: number[] = [];
  const park = (g: WalkGrid, kind: string, x: number, z: number, yaw: number, added?: number[]) => {
    const v = VEHICLES[kind as VehicleKind], on = (v.front - v.rear) / 2;
    g.stampBox(x + Math.sin(yaw) * on, z + Math.cos(yaw) * on, yaw, (v.front + v.rear) / 2 + 0.2, v.half + 0.2, PARKED, added);
  };
  const applyNightStatics = () => {
    // Only erase cells we added. A permanent car or bridge fence may
    // already occupy a cell shared with the edge of a taxi.
    if (fenced) for (const i of conditional) fenced.clearBit(i, PARKED);
    conditional.length = 0;
    for (const t of taxis) {
      if (night ? t.night : t.day) {
        parkedOf('taxi').pose(t.slot, t.x, ROAD_Y, t.z, t.yaw);
        if (fenced) park(fenced, 'taxi', t.x, t.z, t.yaw, conditional);
      }
      else parkedOf('taxi').hide(t.slot);
    }
    for (const v of vansDay) {
      if (night) parkedOf(v.kind).hide(v.slot);
      else {
        parkedOf(v.kind).pose(v.slot, v.x, ROAD_Y, v.z, v.yaw);
        if (fenced) park(fenced, v.kind, v.x, v.z, v.yaw, conditional);
      }
    }
    settled = '';
  };
  let settled = '';
  applyNightStatics();

  let since = 0, frame = 0, stepped = true;
  const asMover = (r: Ride, kind: Mover['kind']): Mover => ({ kind, x: r.x, z: r.z, fx: Math.sin(r.yaw), fz: Math.cos(r.yaw), speed: r.d.v, id: r.d.id });
  const moverKind = (r: Ride): Mover['kind'] => (r.kind === 'fiaker' ? 'fiaker' : r.way === 'bus' ? 'bus' : 'car');

  return {
    group,
    update: (dt: number) => {
      // once it is known where everybody on foot stands
      if (frame > 12) for (let k = 0; k < 2 && first.length; k++) first.shift()!();
      since += dt;
      if (++frame % 6 === 0) buildAhead();
      while (since >= STEP) {
        since -= STEP;
        step();
        stepped = true;
      }
      // from afar a step is less than a pixel
      if (lifeView.far && !stepped) return;
      stepped = false;
      render(since / STEP);
    },
    setNight: (n: boolean) => {
      night = n;
      applyNightStatics();
    },
    setSeason: (season) => crew.setSeason(season),
    fiakerFollow: () => {
      const r = rides.find((r) => r.kind === 'fiaker' && r.d.v > 0.5) ?? rides.find((r) => r.kind === 'fiaker');
      return r ? asMover(r, 'fiaker') : null;
    },
    movers: (out) => {
      for (const r of rides) if ((r.d.next()?.kind !== 'stand' || r.d.v > 0.05) && !(r.path.low!(r.d.i) && covered(r.x, r.z))) out.push(asMover(r, moverKind(r)));
    },
    counts: () => {
      const c: Record<string, number> = { ...counts };
      for (const r of rides) c[`moving ${r.kind}`] = (c[`moving ${r.kind}`] ?? 0) + 1;
      c.fiakerParkedNow = rides.filter((r) => r.d.wait > 3 && r.d.next()?.kind === 'stand').length;
      return c;
    },
    drivers,
    parked: parkedSpots,
    fence: (g) => {
      const timed = new Set(vansDay.map(v => v.x + ',' + v.z));
      for (const { kind, x, z, yaw } of parkedSpots) {
        if (kind !== 'taxi' && !timed.has(x + ',' + z)) park(g, kind, x, z, yaw);
      }
      fenced = g;
      applyNightStatics();
    },
    still,
    settle: (zoom, x, z) => {
      const reach = zoom < 4 ? Infinity : Math.ceil(1650 / zoom / 50) * 50 + 60;
      const cx = reach === Infinity ? 0 : Math.round(x / 40) * 40, cz = reach === Infinity ? 0 : Math.round(z / 40) * 40;
      const eye = rideView.eye && { x, z };
      const key = `${zoom < 3.2 ? 0 : zoom < 7 ? 1 : zoom < 22 ? 2 : 3} ${reach} ${cx} ${cz} ${eye ? `${x} ${z}` : ''}`;
      if (key === settled) return false;
      settled = key;
      for (const m of Object.values(parkedMeshes)) m.commit(zoom, (px, pz, r) => Math.abs(px - cx) < reach + r + 20 && Math.abs(pz - cz) < reach + r + 20, eye);
      return true;
    },
    reshape: () => {
      settled = '';
    },
    rides: () => rides,
    horses,
    coaches,
    debug: () => rides.map((r) => ({ id: r.d.id, t: r.kind, x: +r.x.toFixed(2), z: +r.z.toFixed(2), v: +r.d.v.toFixed(1), why: r.d.why, wait: Math.round(r.d.wait), e: edges[r.path.edge[r.d.i]]?.name, box: r.path.box[r.d.i] })),
  };
}

const ridden = (k: string): k is Ridden => k === 'bike' || k === 'scooter' || k === 'moto';
const soft = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
/** metres from one print of a hoof to its next at v m/s */
const stride = (v: number, trot: number) => (1 - trot) * Math.max(1, Math.min(1.75, 0.9 + 0.45 * v)) + trot * Math.max(1.7, Math.min(2.4, 0.9 + 0.42 * v));
