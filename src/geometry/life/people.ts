import { sit, type Footrest } from './roomSeat';
import * as THREE from 'three';
import { edgeDepth, GROWTH, OUTLINE_BOX } from '../../outline';
import { breath, due } from '../../render/breath';
import type { Pt2 } from '../../types';
import { belowAt, loadBelow, pits } from '../below';
import { groundHeight, standingLift } from '../terrain';
import { meetsWall, terraceWay } from '../terrace';
import { BodyMesh, P, POSE, setBodyClock, WEAR, wears } from './bodyMesh';
import { breeds } from './dogs';
import { makeLeads } from './leads';
import { bodyShapes, SKELETONS, type BodyKind } from './figures';
import { advance, aim, giveFeet, newFeet, newGlide, setFeet, stepFeet, stepLength, takeFeet, writeFeet, writeGlide, type Body, type Feet, type Glide, type Limbs } from './gait';
import { BLOCK, GRASS, KEEP_OUT, PARKED, ROAD, TRACK, WATER, polyline, sampleAt, type Polyline, type WalkGrid } from './grid';
import { lifeView, pick, rng } from './kit';
import type { Road } from './road';
import type { Mover, TrafficData } from './types';
import { Under } from './under';
import { choices, jointsOf, keepWarm } from './citizens';
import shoulderRise from './shoulderRise.json';
import { attendance, outings } from './attendance';
import { rotate } from './rotation';
import { Party } from './party';
import { PEOPLE } from '../christmas/sites';
import { hex, outfit, SCARVES, UMBRELLAS, type Role, type Season } from './wardrobe';
import { hands, TOP_SPEED, Walker, type GestureName } from './walker';

const WALK_Y = { sidewalk: 0.2, road: 0.21 };
/** what stops someone who crosses a road */
const SOLID = BLOCK | WATER | GRASS | PARKED;
const STEP = 3;
/** how far ahead on their way people look, metres */
const LOOK = 2.2;
/** so far over or under the street the ground of a model is no longer the street with a kerb */
const OPEN = 0.45;
/** seconds between two looks round of people close up, from afar, a pixel tall, and out of the picture */
const THINK = 0.1, GLANCE = 0.3;
/** the same for specks and for those out of the picture; the more there are, the more seldom each has its turn */
const SPECK = 0.5 * Math.min(2, GROWTH), UNSEEN = Math.min(2, GROWTH);

interface WEdge {
  a: number;
  b: number;
  road: boolean;
  dens: number;
  line: Polyline;
  bands: Float32Array;
  ns: number;
  weight: number;
  /** on a quay, through a subway or over a bastion, stairs included */
  low: boolean;
  /** and how far along one steps over from the street, and back to it */
  heads: [number, number];
}

const HALL: Pt2 = [-608, -876];
type Mode = 'route' | 'follow' | 'stand' | 'potter' | 'stroll';

interface Agent {
  w: Walker;
  mode: Mode;
  role: Role;
  seed: number;
  pace: number;
  mask: number;
  /** out at any hour, or while the share of the crowd is above `share` */
  night: boolean;
  atStop?: boolean;
  share: number;
  /** at a café table: at home when it rains and in winter */
  guest: boolean;
  room?: RoomGuest;
  /** at a Christmas market: with whom, their place among them, their mug and who they are, see Look */
  party: Party | null;
  place: number;
  mug: number;
  who: number;
  /** what the hands do when standing about */
  rest: GestureName;
  // on a route
  edge: number;
  dist: number;
  dir: number;
  /** off the level of the streets */
  low: boolean;
  /** place across the way, 0..1, and side of the road */
  u: number;
  side: number;
  pauseAt: number;
  /** where to and how fast until the next look round, and how far that way is clear */
  toYaw: number;
  want: number;
  clear: number;
  // next point to walk to
  tx: number;
  tz: number;
  cross: 0 | 1 | 2;
  waited: number;
  pause: number;
  faceYaw: number;
  // getting nowhere
  best: number;
  stuck: number;
  /** last way round an obstacle, and for how long to keep to it */
  bias: number;
  biasFor: number;
  companion: number;
  leader: number;
  rank: number;
  trail: Pt2[];
  talk: boolean;
  zone: number;
  ax: number;
  az: number;
  radius: number;
  dog: number;
}

interface Dog extends Body {
  collar: Pt2;
  mesh: BodyMesh;
  legs: Limbs;
  slot: number;
  size: number;
  feet: Feet;
  settled: boolean;
  /** while the shader walks it on */
  glides: boolean;
  glide: Glide;
  gaze: number;
  clock: number;
}

export type StaticKind = 'driver' | 'sitter' | 'musician' | 'person';

/** Coordinates and floor in world space. Indoor visitors share the city's
 * body and clothing pools, but a roof keeps the rain out. */
export interface RoomGuest {
  shoulder?: (locate: (point: THREE.Vector3) => boolean) => void;
  footrest?: Footrest;
  x: number; z: number; yaw: number; floor: number; seat: number;
  way?: [number, number][];
  outside: boolean; staff: boolean; present: (hour:number) => boolean;
}
export interface Crowd {
  addRoomGuest: (guest: RoomGuest) => void;
  group: THREE.Group;
  update: (dt: number) => void;
  /** share of the daytime crowd that is out; 0 leaves the night owls */
  setBusy: (share: number) => void;
  setHour: (hour: number) => void;
  setSeason: (season: Season) => void;
  setRain: (rain: boolean, snow?: boolean) => void;
  addStatic: (kind: StaticKind, x: number, z: number, yaw: number, opts?: { night?: boolean; /** height of the floor under a café chair, relief left out */ floor?: number }) => void;
  /** People who stand together at a Christmas market, each [x, z, yaw]; `floor` as above. Before the guests of the cafés. */
  addParty: (places: number[][], floor: number) => void;
  counts: () => Record<string, number>;
  dogs: () => ReadonlyArray<{ x: number; z: number; yaw: number; size: number }>;
  occupied: (x: number, z: number, r: number, t?: number) => boolean;
  /** may one stand there, on the street or off it? */
  open: (low: boolean, x: number, z: number, mask?: number) => boolean;
  /** everyone, for checks */
  people: () => ReadonlyArray<{ w: Walker; mode: Mode; low: boolean; grouped: boolean; companion: number; shown: boolean }>;
}

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** `movers` adds what drives at the moment to a list; `wheels` knows the ground vehicles are about to need. */
/** collars */
const LEATHER = ['#8e2f2a', '#26314a', '#2b2826', '#6b4a2c', '#3d5a45'];

export async function buildCrowd(T: TrafficData, grid: WalkGrid, total: number, movers: (out: Mover[]) => void, wheels?: Pick<Road, 'bars' | 'aside' | 'on'>): Promise<Crowd> {
  const group = new THREE.Group();
  group.name = 'crowd';
  const R = rng(20251221);
  const shapes = bodyShapes();
  const caps: Record<BodyKind, number> = { man: total * 0.62, woman: total * 0.62, child: total * 0.1, costume: 40, lady: 30 };
  const meshes = Object.fromEntries((Object.keys(caps) as BodyKind[]).map((k) => {
    const m = new BodyMesh(shapes[k], Math.ceil(caps[k]), `people-${k}`, undefined, k);
    group.add(m.mesh);
    return [k, m];
  })) as Record<BodyKind, BodyMesh>;
  // those at the markets apart from the others
  const revellers = Object.fromEntries((['man', 'woman'] as const).map((k) => {
    const m = new BodyMesh(shapes[k], Math.ceil(PEOPLE.length * 0.75), `guests-${k}`, undefined, k, true);
    group.add(m.mesh);
    return [k, m];
  })) as Partial<Record<BodyKind, BodyMesh>>;
  const dogMeshes = breeds().map((b) => {
    const mesh = new BodyMesh(b.shapes, 30, `dogs-${b.breed}`, b.kind);
    group.add(mesh.mesh);
    // their steps are shorter than those of people with legs as long
    return { mesh, breed: b.breed, collar: b.collar, legs: { hip: b.hip * 0.6, hipX: 0, knee: b.hip * 0.3, ankle: b.hip * 0.04 } };
  });

  // ---- ways ----
  await loadBelow();
  // stairwells, bastions and pits are no street: there one needs a way of their own
  for (const [x0, z0, x1, z1] of pits())
    for (let z = z0; z < z1; z += grid.res) {
      if (due()) await breath();
      for (let x = x0; x < x1; x += grid.res) {
        const i = grid.index(x, z), y = grid.height(x, z), at = i < 0 || grid.cells[i] & BLOCK || y > 1 ? null : belowAt(x, z);
        if (at && Math.abs(at.y - y - groundHeight(x, z)) > OPEN) grid.cells[i] |= BLOCK;
      }
    }
  const under = new Under(grid);
  type Ground = Pick<WalkGrid, 'get' | 'free'>;
  const on = (low: boolean): Ground => (low ? under : grid);
  const s = { x: 0, z: 0, fx: 0, fz: 0 };
  const march = (g: Ground, x: number, z: number, rx: number, rz: number, from: number, max: number): number => {
    let d = from;
    while (d < max && g.free(x + rx * d, z + rz * d)) d += 0.5;
    return d;
  };
  const roadEdge = (x: number, z: number, rx: number, rz: number): number => {
    let d = 0;
    while (d < 14 && grid.get(x + rx * d, z + rz * d) & (ROAD | TRACK)) d += 0.5;
    return d;
  };
  /** stairs, escalators and quays are narrow: is (x1, z1) on this side of their walls? A post on the middle line does not count. */
  const beside = (x: number, z: number, x1: number, z1: number): boolean => {
    const n = Math.ceil(Math.hypot(x1 - x, z1 - z) / 0.25);
    for (let k = 3; k < n; k++) if (!under.free(x + ((x1 - x) * k) / n, z + ((z1 - z) * k) / n, SOLID)) return false;
    return true;
  };
  /** not up or down a terrace wall */
  const level = (low: boolean, x: number, z: number, x1: number, z1: number) =>
    low ? Math.abs(under.floor(x, z) - under.floor(x1, z1)) < 0.5 && beside(x, z, x1, z1) : Math.abs(grid.height(x, z) - grid.height(x1, z1)) < 1;
  const firstFree = (low: boolean, x: number, z: number, rx: number, rz: number): number => {
    for (let d = 0; d < 12; d += 0.5) if (on(low).free(x + rx * d, z + rz * d) && level(low, x, z, x + rx * d, z + rz * d)) return d;
    return -1;
  };
  const edges: WEdge[] = [];
  const adj: Array<Array<[number, number]>> = T.walkNodes.map(() => []);
  for (const [a, b, kind, , dens, pts, off] of T.walkEdges) {
    const low = off === 1, g = on(low);
    if (due()) await breath();
    const line = polyline(pts as Pt2[]);
    if (line.len < 0.5 || meetsWall(pts as Pt2[])) continue;
    const raised = pts.some(([x, z]) => terraceWay(x, z) !== null);
    const ns = Math.max(2, Math.ceil(line.len / STEP) + 1);
    const bands = new Float32Array(ns * 4);
    let wsum = 0;
    for (let k = 0; k < ns; k++) {
      sampleAt(line, (k / (ns - 1)) * line.len, s);
      const rx = -s.fz, rz = s.fx;
      if (raised) {
        const w = terraceWay(s.x, s.z) ?? 0.8;
        bands.set([0, w, 0, w], k * 4);
        wsum += 2 * w;
      } else if (kind === 1) {
        const rs = roadEdge(s.x, s.z, rx, rz), ls = roadEdge(s.x, s.z, -rx, -rz);
        const rf = march(g, s.x, s.z, rx, rz, rs, rs + 4.5) - rs, lf = march(g, s.x, s.z, -rx, -rz, ls, ls + 4.5) - ls;
        bands[k * 4] = rf > 0.8 ? rs + 0.3 : NaN;
        bands[k * 4 + 1] = rf > 0.8 ? rs + rf - 0.35 : NaN;
        bands[k * 4 + 2] = lf > 0.8 ? ls + 0.3 : NaN;
        bands[k * 4 + 3] = lf > 0.8 ? ls + lf - 0.35 : NaN;
        wsum += (rf > 0.8 ? rf : 0) + (lf > 0.8 ? lf : 0);
      } else {
        // free run on each side, past any furniture or monument on the middle line
        const cap = dens >= 10 ? 32 : dens >= 4 ? 17 : 6;
        const rs = firstFree(low, s.x, s.z, rx, rz), ls = firstFree(low, s.x, s.z, -rx, -rz);
        const rf = rs < 0 ? 0 : march(g, s.x, s.z, rx, rz, rs, rs + cap) - rs, lf = ls < 0 ? 0 : march(g, s.x, s.z, -rx, -rz, ls, ls + cap) - ls;
        bands[k * 4] = rf > 0.7 ? rs + (rs > 0 ? 0.35 : 0) : NaN;
        bands[k * 4 + 1] = rf > 0.7 ? rs + rf - 0.4 : NaN;
        bands[k * 4 + 2] = lf > 0.7 ? ls + (ls > 0 ? 0.35 : 0) : NaN;
        bands[k * 4 + 3] = lf > 0.7 ? ls + lf - 0.4 : NaN;
        wsum += rf + lf;
      }
    }
    // a way through a building is closed: nobody walks into walls
    let shut = 0, worst = 0;
    if (!raised) {
      for (let d = 0; d <= line.len; d += 0.5) {
        sampleAt(line, d, s);
        const walled = g.get(s.x, s.z) & BLOCK && ![-4, -3, -2, -1, 1, 2, 3, 4].some((o) => g.free(s.x - s.fz * o, s.z + s.fx * o));
        shut = walled ? shut + 0.5 : 0;
        worst = Math.max(worst, shut);
      }
    }
    if (worst >= 2) continue;
    const idx = edges.length;
    // everybody changes trams in the hall of the Schottentor
    const rush = low && Math.hypot(pts[0][0] - HALL[0], pts[0][1] - HALL[1]) < 75 ? 3 : 1;
    // stairs begin some steps after the end of the way, and below that end there may be a hall
    const head = (from: number, by: number): number => {
      for (let d = 0; low && d <= Math.min(line.len, 6); d += 0.25) {
        sampleAt(line, from + by * d, s);
        // no hall below: it ends on a terrace, a quay or the pavement itself
        if (!d && under.floor(s.x, s.z) > under.paving(s.x, s.z) - 1.5) break;
        if (under.meets(s.x, s.z)) return from + by * d;
      }
      return from;
    };
    edges.push({ a, b, road: kind === 1 && !raised, dens, line, bands, ns, weight: rush * dens * Math.max(1.2, wsum / ns), low, heads: [head(0, 1), head(line.len, -1)] });
    adj[a].push([idx, 1]);
    adj[b].push([idx, -1]);
  }
  /** is a way off the streets at `d`? */
  const lowAt = (e: WEdge, d: number): boolean => e.low && d >= e.heads[0] && d <= e.heads[1];
  const nearBorder = (n: number) => edgeDepth(...T.walkNodes[n]) < 12;

  // people per metre go with density and width
  const sums = new Float64Array(edges.length);
  let sum = 0;
  edges.forEach((e, i) => (sums[i] = sum += e.weight * e.line.len));
  const sampleEdge = (minDens: number): number => {
    for (let tries = 0; tries < 40; tries++) {
      const t = R() * sum;
      let lo = 0, hi = edges.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (sums[mid] < t) lo = mid + 1;
        else hi = mid;
      }
      if (edges[lo].dens >= minDens) return lo;
    }
    return 0;
  };
  const bandAt = (e: WEdge, d: number, k: number): number => {
    const f = (d / (e.line.len || 1)) * (e.ns - 1);
    const i = Math.min(e.ns - 2, Math.max(0, Math.floor(f)));
    const v0 = e.bands[i * 4 + k], v1 = e.bands[(i + 1) * 4 + k];
    return Number.isNaN(v0) ? v1 : Number.isNaN(v1) ? v0 : v0 + (v1 - v0) * (f - i);
  };
  /** how far to the right of the middle line */
  const lateral = (ag: Agent, e: WEdge, d: number): number => {
    if (e.road) {
      let k = ag.side * ag.dir > 0 ? 0 : 2;
      if (Number.isNaN(bandAt(e, d, k))) k = 2 - k;
      const lo = bandAt(e, d, k), hi = bandAt(e, d, k + 1);
      return Number.isNaN(lo) ? 0 : (lo + (hi - lo) * ag.u) * (k ? -1 : 1);
    }
    // keeping right a little
    const r0 = bandAt(e, d, 0), r1 = bandAt(e, d, 1), l0 = bandAt(e, d, 2), l1 = bandAt(e, d, 3);
    const rw = Number.isNaN(r0) ? 0 : Math.max(0, r1 - r0), lw = Number.isNaN(l0) ? 0 : Math.max(0, l1 - l0);
    if (rw + lw <= 0) return 0;
    const pos = Math.min(0.99, Math.max(0.01, 0.5 + ag.dir * (ag.u - 0.38) * 0.85)) * (rw + lw);
    return pos < lw ? -(l1 - pos) : r0 + (pos - lw);
  };
  /** The point of the route at `ag.dist` into tx, tz; false in the middle of a road or where nobody can stand. */
  const place = (ag: Agent): boolean => {
    const e = edges[ag.edge], low = lowAt(e, ag.dist);
    sampleAt(e.line, ag.dist, s);
    const lat = lateral(ag, e, ag.dist);
    for (let k = 0; k <= 12; k++) {
      for (const sg of k ? [-1, 1] : [1]) {
        const l = lat + sg * k * 0.5;
        const x = s.x - s.fz * l, z = s.z + s.fx * l;
        if (on(low).free(x, z) && level(low, s.x, s.z, x, z)) {
          ag.tx = x;
          ag.tz = z;
          return true;
        }
      }
    }
    return false;
  };
  const chooseNext = (ag: Agent): void => {
    const node = ag.dir > 0 ? edges[ag.edge].b : edges[ag.edge].a;
    const opts = adj[node];
    if (opts.length <= 1) {
      ag.dir = -ag.dir;
      return;
    }
    // groups are led along the streets
    const weight = (i: number) => (ag.role === 'guide' && edges[i].low ? 0 : edges[i].weight ** (ag.role === 'guide' ? 2 : 1));
    let t = 0;
    for (const [i] of opts) if (i !== ag.edge) t += weight(i);
    t *= R();
    for (const [i, d] of opts) {
      if (i === ag.edge || (t -= weight(i)) > 0) continue;
      const e = edges[i];
      ag.edge = i;
      ag.dir = d;
      ag.dist = d > 0 ? 0 : e.line.len;
      if (e.road) {
        // stay on this side of the street
        sampleAt(e.line, ag.dist, s);
        ag.side = ((ag.w.x - s.x) * -s.fz + (ag.w.z - s.z) * s.fx >= 0 ? 1 : -1) * d;
      }
      ag.pauseAt = !e.road && e.dens >= 4 && R() < 0.12 ? R() * e.line.len : -1;
      return;
    }
  };

  // ---- pedestrian zones (FUSSGEHERZONEOGD / BEGEGNUNGSZONEOGD): people per 100 m² ----
  const ZONE_DENS: Record<string, number> = {
    Graben: 5, 'Kärntner Straße': 5, Stephansplatz: 5, 'Stock-im-Eisen-Platz': 5, Kohlmarkt: 4, Michaelerplatz: 2.6, 'Neuer Markt': 1.4,
    Tuchlauben: 1.8, Rotenturmstraße: 1.6, Petersplatz: 0.9, Herrengasse: 0.8, Goldschmiedgasse: 1.4, Naglergasse: 1.2, Bognergasse: 1.2,
    Spiegelgasse: 1.4, Seilergasse: 1.4, 'Kärntner Durchgang': 1, Führichgasse: 1, Maysedergasse: 1, Churhausgasse: 1.4, Jasomirgottstraße: 1.4,
  };
  const zones = T.zones
    .map((z) => {
      const name = z.name.replace(/^1\.,\s*/, '');
      const r = z.ring;
      let a = 0;
      for (let i = 0; i < r.length; i++) a += r[i][0] * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * r[i][1];
      const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]);
      return { name, ring: r, area: Math.abs(a) / 2, dens: ZONE_DENS[name] ?? 0.5, box: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)] };
    })
    .filter((z) => z.area > 60 && edgeDepth((z.box[0] + z.box[2]) / 2, (z.box[1] + z.box[3]) / 2) > 4);
  const inRing = (r: Pt2[], x: number, z: number) => {
    let c = false;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++)
      if (r[i][1] > z !== r[j][1] > z && x < ((r[j][0] - r[i][0]) * (z - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c;
    return c;
  };
  /** 0 free, 1 over a road, 2 blocked */
  const between = (ax: number, az: number, bx: number, bz: number, g: Ground = grid): 0 | 1 | 2 => {
    const n = Math.ceil(Math.hypot(bx - ax, bz - az) / 0.4);
    let seen: 0 | 1 | 2 = 0;
    for (let k = 1; k < n; k++) {
      const c = g.get(ax + ((bx - ax) * k) / n, az + ((bz - az) * k) / n);
      if (c & SOLID) return 2;
      if (c & (ROAD | TRACK)) seen = 1;
    }
    return seen;
  };
  const zoneGroups = new Map<string, number[]>();
  zones.forEach((z, i) => zoneGroups.set(z.name, [...(zoneGroups.get(z.name) ?? []), i]));
  /** somewhere in the zone, in sight of `from` */
  const zonePoint = (zone: number, from?: Walker): Pt2 | null => {
    const parts = zoneGroups.get(zones[zone].name)!;
    for (let t = 0; t < 14; t++) {
      const z = zones[from ? pick(R, parts) : zone];
      const [x0, z0, x1, z1] = z.box;
      let x = x0 + R() * (x1 - x0), y = z0 + R() * (z1 - z0);
      if (from) {
        const a = R() * 6.283, d = 5 + R() * 35;
        x = from.x + Math.sin(a) * d;
        y = from.z + Math.cos(a) * d;
      }
      if (!grid.clearDisc(x, y, 0.5)) continue;
      if (!parts.some((i) => x >= zones[i].box[0] && y >= zones[i].box[1] && x <= zones[i].box[2] && y <= zones[i].box[3] && inRing(zones[i].ring, x, y))) continue;
      if (!from || between(from.x, from.z, x, y) === 0) return [x, y];
    }
    return null;
  };

  // ---- people ----
  const agents: Agent[] = [];
  const counts: Record<string, number> = {};
  let season: Season = 'spring', rain = false, snow = false;
  let shades: ReturnType<typeof rotate>;
  const dress = (ag: Agent): void => {
    const look = outfit(rng(ag.seed), ag.w.kind, ag.role, ag.room && !ag.room.outside ? 'summer' : season);
    // An evening palette for night owls, without putting them all in
    // the same non-dyeable business suit or changing clothes in view.
    if (ag.night && ag.role === 'street' && ag.seed % 4 === 0) {
      look.top = look.coat = hex(SCARVES[ag.seed % SCARVES.length]);
    }
    const r = rng(ag.seed + 5);
    r();
    if (ag.party) {
      // both hands are needed, and who stands about for long wraps up
      if (!(look.mask & wears(WEAR.SCARF, WEAR.BEANIE)) && r() < 0.65) {
        look.mask |= 1 << WEAR.SCARF;
        look.scarf = hex(pick(r, SCARVES));
      }
      ag.mask = look.mask = (look.mask & ~wears(WEAR.CARRIER, WEAR.BACKPACK)) >>> 0;
      ag.w.mesh.dress(ag.w.slot, { ...look, mug: ag.mug, who: ag.who, warm: true });
      return;
    }
    const free = !(look.mask & ((1 << WEAR.FLAG) | (1 << WEAR.ACCORDION) | (1 << WEAR.MOZART)));
    if (free && ag.w.kind !== 'child' && !ag.w.seat) {
      if (!ag.room && rain && r() < 0.62) {
        look.mask = (look.mask & ~(1 << WEAR.CARRIER)) | (1 << WEAR.UMBRELLA);
        look.accent = hex(pick(r, UMBRELLAS));
      } else if (!(look.mask & (1 << WEAR.CARRIER)) && r() < 0.09) look.mask |= 1 << WEAR.PHONE;
    }
    if (ag.dog >= 0) look.mask &= ~wears(WEAR.PHONE, WEAR.UMBRELLA, WEAR.CARRIER);
    const photo = ag.rest === 'photo' && !(look.mask & (1 << WEAR.UMBRELLA));
    if (photo) look.mask = (look.mask & ~(1 << WEAR.CARRIER)) | (1 << WEAR.PHONE);
    if (ag.w.seat) look.mask &= ~wears(WEAR.SKIRT, WEAR.COAT, WEAR.BACKPACK, WEAR.CROSSBODY, WEAR.CARRIER);
    if (ag.role === 'tourist' && ag.mode === 'route' && (look.mask & (1 << WEAR.CARRIER)) && ag.seed % 2 === 0) {
      look.mask = (look.mask & ~(1 << WEAR.CARRIER)) | (1 << WEAR.CASE);
      look.accent = hex(pick(r, LEATHER));
    }
    ag.mask = look.mask >>> 0;
    look.mask = ag.mask;
    look.who = ag.who;
    ag.w.mesh.dress(ag.w.slot, look);
    const g = ag.mask & (1 << WEAR.CASE) ? 'carry' : hands(ag.mask);
    const x = r();
    ag.w.gesture = ag.dog >= 0 ? 'lead' : ag.guest ? (x < 0.45 ? 'eat' : x < 0.85 ? 'talk' : 'lap') : ag.w.seat ? (x < 0.3 ? 'phone' : 'lap') : photo ? 'photo' : g === 'free' ? ag.rest : g;
  };
  const add = (kind: BodyKind, mode: Mode, role: Role, x: number, z: number, size?: number, reveller = false): Agent | null => {
    const mesh = (reveller && revellers[kind]) || meshes[kind];
    const slot = mesh.alloc();
    if (slot < 0) return null;
    const w = new Walker(mesh, slot, kind, size ?? (kind === 'child' ? 0.985 + R() * 0.09 : 0.945 + R() * 0.1), R);
    w.x = x;
    w.z = z;
    w.yaw = R() * 6.283 - Math.PI;
    const ag: Agent = {
      w, mode, role, seed: 1 + Math.floor(R() * 2 ** 30), pace: 1.3, mask: 0, night: false, share: R(), guest: false, party: null, place: 0, mug: 0, who: 0, rest: 'free', edge: 0, dist: 0, dir: 1, low: false, u: R(), side: R() < 0.5 ? 1 : -1, pauseAt: -1,
      toYaw: 0, want: 0, clear: 9, tx: x, tz: z, cross: 0, waited: 0, pause: 0, faceYaw: 0, best: Infinity, stuck: 0, bias: 0, biasFor: 0, companion: -1, leader: -1, rank: 0, trail: [], talk: false, zone: -1, ax: x, az: z, radius: 0, dog: -1,
    };
    ag.faceYaw = ag.toYaw = w.yaw;
    dress(ag);
    agents.push(ag);
    counts[mode] = (counts[mode] ?? 0) + 1;
    return ag;
  };
  // Children go out with a guided group. Its guide picks the route and the whole
  // party comes and goes together, including at closing time (atHome).
  const adult = (): BodyKind => (R() < 0.52 ? 'woman' : 'man');
  const anyRole = (): Role => (R() < 0.35 ? 'tourist' : 'street');
  const paceOf = (kind: BodyKind, role: Role) => (kind === 'child' ? 0.95 + R() * 0.25 : role === 'tourist' ? 0.85 + R() * 0.35 : 1.05 + R() * 0.48);

  /** Somewhere on the network, `hidden`: where nobody is looking. */
  const drop = (ag: Agent, minDens = 0, hidden = false): boolean => {
    for (let t = 0; t < 12; t++) {
      ag.edge = sampleEdge(minDens);
      ag.dist = R() * edges[ag.edge].line.len;
      ag.dir = R() < 0.5 ? 1 : -1;
      if (!place(ag) || (hidden && lifeView.inside(ag.tx, ag.tz, 4))) continue;
      ag.w.x = ag.tx;
      ag.w.z = ag.tz;
      ag.low = lowAt(edges[ag.edge], ag.dist);
      ag.w.yaw = Math.atan2(s.fx * ag.dir, s.fz * ag.dir);
      ag.w.speed = ag.pace * 0.9;
      ag.w.forget();
      ag.cross = 0;
      ag.best = Infinity;
      ag.stuck = 0;
      return true;
    }
    return false;
  };

  const dogs: Dog[] = [];
  const nWalk = Math.floor(total * 0.55);
  for (let i = 0; i < nWalk; i++) {
    if (due()) await breath();
    const kind = adult(), role = anyRole();
    const ag = add(kind, 'route', role, 0, 0);
    if (!ag) continue;
    ag.pace = paceOf(kind, role);
    ag.night = R() < 0.16;

    drop(ag);
    if (R() >= 0.025 || !dogMeshes.length) continue;
    const { mesh, legs, breed, collar } = pick(R, dogMeshes), slot = mesh.alloc();
    if (slot < 0) continue;
    const dog: Dog = { mesh, legs, collar, slot, size: 0.86 + R() * 0.24, feet: newFeet(R), settled: false, glides: false, glide: newGlide(), gaze: 0, clock: R() * 60, x: ag.w.x, z: ag.w.z, yaw: ag.w.yaw, speed: ag.w.speed, turn: 0 };
    dog.feet.stance = [0.02, -0.02];
    dog.feet.out = 0;
    ag.dog = dogs.push(dog) - 1;
    // `top` decides on the coat, `accent` is the collar
    mesh.dress(slot, { top: breed === 'beagle' ? 0 : Math.floor(R() * 8), bottom: 0, skin: 0, hair: 0, accent: hex(pick(R, LEATHER)), shoes: 0, coat: 0, mask: 0, girth: 0.24, wide: 0 });
    counts.dogs = dogs.length;
  }

  for (const [zi, z] of zones.entries()) {
    if (due()) await breath();
    const n = Math.round((z.area * z.dens) / 200);
    for (let k = 0; k < n; k++) {
      const p = zonePoint(zi);
      if (!p) continue;
      const kind = adult(), role = anyRole();
      const ag = add(kind, 'stroll', role, p[0], p[1]);
      if (!ag) break;
      ag.zone = zi;
      ag.pace = paceOf(kind, role) * 0.93;
      ag.night = R() < 0.12;
      ag.pause = R() < 0.25 ? R() * 8 : 0;
    }
  }

  // ---- tour groups behind a raised umbrella (Graben, Kärntner Straße, Stephansplatz, Michaelerplatz) ----
  const nGroups = Math.max(2, Math.round(total / 260));
  for (let g = 0; g < nGroups; g++) {
    const lead = add(R() < 0.5 ? 'lady' : 'costume', 'route', 'guide', 0, 0);
    if (!lead) break;
    lead.pace = 0.85;
    drop(lead, 4);
    lead.u = 0.5;
    const li = agents.length - 1;
    const size = 4 + Math.floor(R() * 4), family = g % 2 === 1;
    for (let k = 0; k < size; k++) {
      const back = 1.4 + Math.floor(k / 3) * 0.9, side = ((k % 3) - 1) * 0.8;
      const fx = Math.sin(lead.w.yaw), fz = Math.cos(lead.w.yaw);
      let x = lead.w.x - fx * back + fz * side, z = lead.w.z - fz * back - fx * side;
      if (between(lead.w.x, lead.w.z, x, z) !== 0 || !grid.free(x, z)) [x, z] = [lead.w.x - fx * 0.1 * k, lead.w.z - fz * 0.1 * k];
      // In the middle of the first row, flanked by two adults.
      const f = add(family && k === 1 ? 'child' : adult(), 'follow', 'tourist', x, z);
      if (!f) break;
      f.leader = li;
      f.rank = k;
      f.w.yaw = lead.w.yaw;
    }
  }

  // ---- people who stay ----
  const stay = (kind: BodyKind, role: Role, x: number, z: number, yaw: number, night = false, reveller = false): Agent | null => {
    const ag = add(kind, 'stand', role, x, z, undefined, reveller);
    if (!ag) return null;
    ag.w.yaw = ag.faceYaw = wrap(yaw);
    ag.night = night;
    if (ag.w.gesture === 'free') ag.rest = ag.w.gesture = pick(R, ['free', 'pockets', 'folded', 'free', 'free'] as GestureName[]);
    return ag;
  };
  /** café guests come last */
  let firstGuest = Infinity;
  const addStatic: Crowd['addStatic'] = (kind, x, z, yaw, opts = {}) => {
    if (kind === 'driver') stay('man', 'driver', x, z, yaw, opts.night);
    else if (kind === 'musician') stay('costume', 'musician', x, z, yaw, opts.night);
    else {
      const ag = stay(adult(), 'street', x, z, yaw, opts.night);
      if (!ag || kind === 'person') return;
      ag.w.seat = 0.56;
      // a bench on a quay
      ag.low = opts.floor === undefined && Math.abs(under.floor(x, z) - 0.2 - groundHeight(x, z)) > 0.6 && !under.covered(x, z);
      ag.w.y = opts.floor === undefined ? 0 : opts.floor - 0.2;
      ag.w.legsOut = 0.4 + R() * 0.1;
      ag.guest = opts.floor !== undefined;
      if (ag.guest) firstGuest = Math.min(firstGuest, agents.length - 1);
      dress(ag);
    }
  };
  let firstIndoor = Infinity, hourOfDay = 12;
  const addRoomGuest = (guest: RoomGuest): void => {
    const ag = stay(adult(), guest.staff ? 'suit' : 'street', guest.x, guest.z, guest.yaw);
    if (!ag) return;
    firstIndoor = Math.min(firstIndoor, agents.length - 1);
    ag.room = guest;
    // Like the dog lead, follow the actual scan and the pose in the
    // instance buffer. The visitor may be absent or still fading in.
    guest.shoulder?.((point) => {
      const { w } = ag, { p, look } = w.mesh, o = w.slot * POSE;
      if (w.here < .98 || atHome(ag)) return false;
      const who = look[w.slot*8+2] >>> 24;
      const joint = jointsOf(who)?.shoulder, body = SKELETONS[w.kind];
      const side = (joint?.[0] ?? body.shoulderX) * .87;
      // The joint lies inside the sleeve. Use the measured garment
      // surface at this width (scripts/check_shoulder_landings.mjs).
      const height = (joint?.[1] ?? body.shoulder) + (shoulderRise[who - 1] ?? 50) * .001;
      const forward = joint?.[2] ?? 0;
      const twist = .16 * THREE.MathUtils.clamp(p[o+P.LZ] - p[o+P.RZ], -1, 1);
      const dx = side + forward*twist + p[o+P.SWAY];
      const dz = forward - side*twist + (height-body.hip)*p[o+P.LEAN];
      const s = p[o+P.SIN], c = p[o+P.COS];
      if (s*s+c*c < .9) return false;
      point.set(w.x+(dx*c+dz*s)*w.size, p[o+P.Y]+(height-forward*p[o+P.LEAN]-p[o+P.DROP])*w.size, w.z+(dz*c-dx*s)*w.size);
      return true;
    });
    ag.w.y = guest.floor - street(guest.x, guest.z);
    if (guest.seat) {
      sit(ag.w, guest.seat, guest.footrest, R());
      ag.guest = true;
    }
    dress(ag);
  };
  const addParty: Crowd['addParty'] = (places, floor) => {
    const share = R(), guests: Array<{ ag: Agent; w: Walker; holds: GestureName }> = [];
    for (const [x, z, yaw] of places) {
      // fewer of the women have a coat: more of them would meet their doubles
      const ag = stay(R() < 0.4 ? 'woman' : 'man', 'street', x, z, yaw, false, true);
      if (!ag) continue;
      const r = R(), holds: GestureName = r < 0.42 ? 'mug' : r < 0.74 ? 'warm' : r < 0.86 ? 'pockets' : r < 0.94 ? 'folded' : 'free';
      ag.w.y = floor - 0.2;
      ag.w.gesture = holds;
      ag.share = share;
      ag.mug = r < 0.74 ? 1 + Math.floor(R() * 3) : 0;
      guests.push({ ag, w: ag.w, holds });
    }
    const party = new Party(guests, R);
    guests.forEach(({ ag }, k) => Object.assign(ag, { party, place: k }));
  };
  /** Nobody at a market stands near their double: each is who is furthest from there. */
  const mingle = (): void => {
    const done: Agent[] = [];
    for (const ag of agents) {
      if (!ag.party) continue;
      const { x, z, kind } = ag.w, n = choices(kind), r = rng(ag.seed + 9), near = new Array<number>(n).fill(0), many = new Array<number>(n).fill(0);
      if (!n) return;
      for (const o of done) {
        const d = Math.hypot(o.w.x - x, o.w.z - z), k = Math.floor(o.who * n);
        if (o.w.kind !== kind || d > 20) continue;
        near[k] += 1 / (d * d);
        many[k]++;
      }
      let best = 0;
      near.forEach((v, k) => (near[k] = v + r() * 0.004));
      near.forEach((v, k) => v < near[best] && (best = k));
      // whoever is there more than once has bought other clothes
      ag.who = (best + [0.18, 0.86, 0.48, 0.66][many[best] % 4]) / n;
      done.push(ag);
    }
  };
  const findFree = (x: number, z: number, r: number, clearance: number): Pt2 | null => {
    for (let k = 0; k < 60; k++) {
      const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r;
      const px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d;
      if (grid.clearDisc(px, pz, clearance)) return [px, pz];
    }
    return null;
  };

  // costumed sellers of concert tickets: Stephansplatz, Stock-im-Eisen, Kärntner Straße, Staatsoper
  const mozarts: Pt2[] = [[188, -262], [168, -300], [205, -232], [140, -226], [112, -200], [80, -120], [60, 40], [35, 230], [-20, 300], [20, 340], [255, -236], [-10, -290]];
  for (const [x, z] of mozarts) {
    const p = findFree(x, z, 8, 0.7);
    const ag = p && add('costume', 'potter', 'mozart', p[0], p[1]);
    if (!ag) continue;
    ag.radius = 4;
    ag.pace = 0.8;
  }
  // photographers before the sights
  const sights: Array<[number, number, number]> = [
    [232, -266, 40], [-12, -284, 22], [-262, -205, 30], [-67, 320, 45], [4, -347, 26], [-5, 50, 20], [-133, 153, 40], [130, -225, 25],
  ];
  for (const [sx, sz, r] of sights) {
    for (let k = 0; k < 3; k++) {
      const p = findFree(sx, sz, r, 0.6);
      if (!p || Math.hypot(p[0] - sx, p[1] - sz) < r * 0.35) continue;
      const ag = stay(adult(), 'tourist', p[0], p[1], Math.atan2(sx - p[0], sz - p[1]));
      if (!ag) continue;
      ag.rest = 'photo';
      dress(ag);
    }
  }
  // Visitors at the excavation, facing the cellar and the garden wall.
  for (const [x, z, tx, tz] of [[-257.9, -218.6, -254, -217], [-243.5, -211.9, -249, -207], [-243.2, -211, -249, -206], [-251.9, -201, -247, -200]]) {
    if (grid.clearDisc(x, z, 0.29)) stay(adult(), 'tourist', x, z, Math.atan2(tx - x, tz - z));
  }
  // street musicians and a half circle of listeners (Graben, Kärntner Straße)
  for (const [bx, bz] of [[-40, -300], [70, -60], [50, 160]]) {
    const p = findFree(bx, bz, 10, 1.5);
    if (!p) continue;
    const yaw = R() * 6.28;
    addStatic('musician', p[0], p[1], yaw);
    for (let k = 0; k < 6; k++) {
      const a = yaw + (k / 5 - 0.5) * 2.2, d = 2.6 + R() * 1.2;
      const x = p[0] + Math.sin(a) * d, z = p[1] + Math.cos(a) * d;
      if (grid.clearDisc(x, z, 0.4)) stay(adult(), 'tourist', x, z, Math.atan2(p[0] - x, p[1] - z));
    }
  }
  // waiting at the stops (OEFFHALTESTOGD positions)
  for (const st of T.stops) {
    if (!st.lines.some((l) => /^(1|2|71|D|WLB|1A|2A|3A|59A)$/.test(l))) continue;
    const taken: Pt2[] = [];
    for (let k = 0, n = st.name.startsWith('Oper') ? 6 : 3; k < n; k++) {
      const p = findFree(st.x, st.z, 4, 0.4);
      if (!p || taken.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 0.7)) continue;
      taken.push(p);
      const passenger = stay(adult(), 'street', p[0], p[1], R() * 6.28);
      if (passenger) passenger.atStop = true;
    }
  }

  // The pedestrian-zone register misses parks and large parts of the
  // squares. Redistribute existing walkers without increasing mesh capacity.
  const firstOuting = zones.length;
  let source = 0;
  for (const [name,x,z,rx,rz,count] of outings) {
    const ring: Pt2[] = [[x-rx,z-rz],[x+rx,z-rz],[x+rx,z+rz],[x-rx,z+rz]];
    const zone = zones.length;
    zones.push({ name, ring, area: 4*rx*rz, dens: 0, box: [x-rx,z-rz,x+rx,z+rz] });
    zoneGroups.set(name, [...(zoneGroups.get(name) ?? []), zone]);
    for (let k = 0; k < count; k++) {
      const point = zonePoint(zone);
      if (!point) continue;
      while (source < nWalk) {
        const a = agents[source++], { w } = a;
        if (a.low || a.dog >= 0 || a.night || Math.hypot(w.x,w.z) < 630) continue;
        [w.x,w.z] = point;
        a.mode = 'stroll';
        a.zone = zone;
        a.pace *= .84;
        w.speed = 0;
        a.tx = w.x;
        a.tz = w.z;
        seekFirst(a);
        counts.route--;
        counts.stroll++;
        break;
      }
    }
  }
  function seekFirst(a: Agent) {
    const p = zonePoint(a.zone, a.w);
    if (!p) return;
    [a.tx,a.tz] = p;
    a.w.yaw = a.faceYaw = Math.atan2(a.tx-a.w.x,a.tz-a.w.z);
    a.w.speed = a.pace;
  }

  // The six street photographs counted in square_counts.mjs include
  // families as well as couples. A second row keeps a party of five from
  // occupying the full width of a pavement. Group members share an outing
  // and its schedule but keep their own stride and avoidance.
  function besidePartner(l: Walker, side: number, rank: number, ahead: number): Pt2 {
    const fx = Math.sin(l.yaw), fz = Math.cos(l.yaw);
    const offset = side * (rank < 2 ? .87 : .49);
    const step = ahead - (rank < 2 ? 0 : .96);
    return [l.x + fx * step + fz * offset, l.z + fz * step - fx * offset];
  }
  const makeGroups = () => {
    const waiting = new Map<number, { id: number; joined: number; size: number }>(), chance = rng(908);
    // Some children come with their families instead of a school party.
    const kids = agents.flatMap((a, i) => a.w.kind === 'child' && i % 2 === 0 ? [i] : []);
    agents.forEach((a, i) => {
      if (a.low || a.dog >= 0 || a.role === 'guide' || (a.mode !== 'route' && a.mode !== 'stroll')) return;
      const share = a.mode === 'route' ? .67 : a.zone >= firstOuting ? .68 : .88;
      if (chance() >= (a.night ? .09 : share)) return;
      const w = a.w;
      const key = a.zone >= 0 ? a.zone : -1 - ((Math.floor(w.x / 55) + 100) * 256 + Math.floor(w.z / 55) + 100);
      const group = waiting.get(key);
      if (!group) {
        const r = chance();
        waiting.set(key, { id: i, joined: 0, size: a.mode === 'route' || r < .68 ? 2 : r < .87 ? 3 : r < .96 ? 4 : 5 });
        return;
      }
      const lead = agents[group.id], l = lead.w;
      if (lead.mode === 'stroll' && lead.tx === l.x && lead.tz === l.z) seekFirst(lead);
      const join = (id: number, side: number) => {
        const sub = agents[id], partner = sub.w;
        const [x,z] = besidePartner(l, side, group.joined, 0);
        if (!grid.clearDisc(x, z, .32) || between(l.x, l.z, x, z)) return false;
        if (group.joined === 0) lead.companion = id;
        sub.companion = sub.leader = group.id;
        sub.rank = group.joined++;
        lead.pace = sub.pace = Math.min(sub.pace, lead.pace);
        counts[sub.mode]--;
        counts.follow++;
        sub.mode = 'follow';
        sub.side = side;
        partner.x = x;
        partner.z = z;
        partner.yaw = l.yaw;
        partner.speed = l.speed;
        return true;
      };
      const sign = group.joined ? agents[lead.companion].side * (group.joined % 2 ? -1 : 1) : a.side;
      if (!join(i, sign) && (group.joined || !join(i, -sign))) {
        waiting.delete(key);
        return;
      }
      if (group.joined === 1 && lead.mode === 'stroll' && kids.length && chance() < .09 && join(kids[kids.length - 1], -a.side)) kids.pop();
      if (group.joined + 1 >= group.size) waiting.delete(key);
    });
  };
  makeGroups();

  // WKW counts people walking past a frontage. Give all three measured
  // streets through trips on the existing route graph. Distribute them by length along both approaches, in both
  // directions. Leave the outing catchments, guide parties and dogs alone.
  const shoppingStreet = (x: number, z: number, angle: number, count: number, minDensity = 20) => {
    const fx = Math.sin(angle), fz = Math.cos(angle);
    const sections: {edge: number; start: number; end: number}[] = [];
    let length = 0;
    edges.forEach((e, edge) => {
      if (e.dens < minDensity || e.low || e.road) return;
      sampleAt(e.line, e.line.len / 2, s);
      const dx = s.x-x, dz = s.z-z;
      if (Math.abs(dx*fz - dz*fx) > 10 || Math.abs(dx*fx + dz*fz) > 82) return;
      if (Math.abs(s.fx*fx + s.fz*fz) < .91) return;
      sections.push({ edge, start: length, end: length += e.line.len });
    });
    if (!length) return;
    for (let k = 0; k < count && source < nWalk; ) {
      const a = agents[source++], { w } = a;
      if (a.mode !== 'route' || a.night || a.low || a.dog >= 0 || Math.hypot(w.x,w.z) < 630) continue;
      const distance = ((k * .61803398875 + .5) % 1) * length;
      const section = sections.find(e => e.end > distance)!;
      const edge = a.edge, dist = a.dist;
      a.edge = section.edge;
      a.dist = distance - section.start;
      if (!place(a)) {
        a.edge = edge;
        a.dist = dist;
        k++;
        continue;
      }
      // Through trips keep a purposeful walking pace, even for visitors.
      a.pace = Math.max(a.pace, 1.22 + .19 * a.u);
      w.x = a.tx;
      w.z = a.tz;
      w.yaw = Math.atan2(s.fx*a.dir, s.fz*a.dir);
      if (a.companion >= 0) {
        const friend = agents[a.companion];
        [friend.w.x,friend.w.z] = besidePartner(w, friend.side, 0, 0);
        friend.w.yaw = w.yaw;
        k++;
      }
      k++;
    }
  };
  // Graben, Kärntner Straße and Rotenturmstraße, respectively.
  shoppingStreet(-8, -278, .84, 126);
  shoppingStreet(109, -34, -.154, 194);
  shoppingStreet(356, -504, -.74, 125, 7);

  // Without a clock (geometry and gait checks), show every daytime actor.
  let time = { shopping: 1, visiting: 1, walking: 1, tours: 1, transit: 1 }, busy = 1;
  const cafesClosed = () => rain || season === 'winter';
  const atHome = (ag: Agent): boolean => {
    if (ag.leader >= 0) return atHome(agents[ag.leader]);
    if (ag.party) return season !== 'winter' || ag.share >= Math.min(busy, time.shopping) * 1.7;
    if (ag.room) {
      if (ag.room.outside && cafesClosed()) return true;
      return !ag.room.present(hourOfDay) || (!ag.room.staff && ag.share > Math.min(1, busy * 1.45));
    }
    if (ag.guest && cafesClosed()) return true;
    if (ag.w.seat && !ag.guest && (rain || snow)) return true;
    if (ag.atStop) return ag.share >= Math.min(busy, time.transit);
    if (ag.night) return false;
    const park = ag.zone >= firstOuting && /garten|park/.test(zones[ag.zone].name);
    const leisure = park || ag.w.seat;
    const share = leisure ? time.walking : ag.role === 'guide' ? time.tours : ag.zone >= 0 ? time.visiting : time.shopping;
    const cold = season === 'winter' ? (leisure ? .43 : .89) : season === 'autumn' ? .93 : 1;
    // Fewer social outings before the shops open and late at night.
    const social = ag.companion >= 0 ? Math.min(1, .22 + share * 1.18) : 1;
    return ag.share >= social * Math.min(busy, share) * cold * (rain ? leisure ? .32 : .72 : snow ? .8 : 1);
  };
  const visible = (ag: Agent) => ag.w.here > 0;

  // ---- who is near ----
  const CELL = 2.4;
  const HW = Math.ceil((OUTLINE_BOX.x1 - OUTLINE_BOX.x0 + 120) / CELL), HH = Math.ceil((OUTLINE_BOX.z1 - OUTLINE_BOX.z0 + 120) / CELL);
  const head = new Int32Array(HW * HH).fill(-1);
  /** the drivers and those on the benches are still to come */
  const most = [...Object.values(meshes), ...Object.values(revellers)].reduce((n, m) => n + m.capacity, 0);
  const next = new Int32Array(most);
  /** where everyone was at their last look round, when that was, and who is in the picture */
  const px = new Float32Array(most), pz = new Float32Array(most), last = new Float64Array(most), seen = new Uint8Array(most);
  /** from afar: who moves in a way the shader does not know */
  const busyFeet = new Uint8Array(most), acted = new Float64Array(most), steps = new Float64Array(most).fill(-1);
  const cellOf = (x: number, z: number) => {
    const i = Math.floor((x - OUTLINE_BOX.x0 + 60) / CELL), j = Math.floor((z - OUTLINE_BOX.z0 + 60) / CELL);
    return i < 1 || j < 1 || i >= HW - 1 || j >= HH - 1 ? -1 : j * HW + i;
  };
  // Independent routes and tour groups can start on the same paving stone.
  // Reserve places before the first footfall, even if the clock is paused.
  // Fixed positions (benches, market tables) take precedence.
  const spaceStarts = () => {
    const clear = (x: number, z: number, low: boolean, party: number, gap: number) => {
      const c = cellOf(x, z);
      if (c < 0) return true;
      for (let row = c - HW; row <= c + HW; row += HW)
        for (let col = row - 1; col <= row + 1; col++)
          for (let j = head[col]; j >= 0; j = next[j]) {
            const other = agents[j];
            if (other.low !== low) continue;
            const same = j === party || other.leader === party;
            if (Math.hypot(other.w.x - x, other.w.z - z) < (same ? ELBOWS : gap)) return false;
          }
      return true;
    };
    // First reserve immovable furniture, then the trip leaders, then
    // their companions. Leave passing space between unrelated parties.
    for (let pass = 0; pass < 3; pass++) agents.forEach(({ w, mode, low, leader, party, role }, i) => {
      const fixed = w.seat || party || role === 'driver';
      if ((fixed ? 0 : leader < 0 ? 1 : 2) !== pass) return;
      const id = leader < 0 ? i : leader;
      const g = on(low);
      const gap = mode === 'stand' ? ELBOWS : 1.34;
      if (!fixed && (!clear(w.x, w.z, low, id, gap) || (leader >= 0 && !g.free(w.x, w.z, SOLID)))) {
        const from = agents[id].w;
        search: for (const space of [gap, ELBOWS])
          for (let d = space + .01; d <= 6; d += .55)
            for (let k = 0; k < 16; k++) {
              const a = w.yaw + Math.PI * (k / 8 + 0.5);
              const x = from.x + d * Math.sin(a), z = from.z + d * Math.cos(a);
              if (!clear(x, z, low, id, space) || !g.free(x, z) || (low && !flat(w.x, w.z, x, z))) continue;
              if (run(from.x, from.z, a, SOLID, d, g) < d) continue;
              w.x = x;
              w.z = z;
              break search;
            }
      }
      const c = cellOf(w.x, w.z);
      if (c < 0) return;
      next[i] = head[c];
      head[c] = i;
    });
  };
  const locate = () => {
    head.fill(-1);
    for (let i = 0; i < agents.length; i++) {
      if (!seen[i]) continue;
      const c = cellOf(px[i], pz[i]);
      if (c < 0) continue;
      next[i] = head[c];
      head[c] = i;
    }
  };

  const driving: Mover[] = [];
  let now = 0, sinceLook = 1;
  /** nothing comes while someone crosses from a to b */
  const roadClear = (ax: number, az: number, bx: number, bz: number): boolean => {
    const len = Math.hypot(bx - ax, bz - az), time = len / 1.2 + 1;
    for (const m of driving) {
      if (Math.abs(m.x - ax) + Math.abs(m.z - az) > 90) continue;
      for (let t = 0; t <= time; t += 0.5) {
        const x = m.x + m.fx * m.speed * t, z = m.z + m.fz * m.speed * t;
        const k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / (len * len || 1)));
        if (Math.hypot(ax + (bx - ax) * k - x, az + (bz - az) * k - z) < (m.kind === 'car' ? 2.6 : 4.5)) return false;
        if (m.speed < 0.3) break;
      }
    }
    return true;
  };

  /** metres of free ground from (x, z) towards `yaw`, up to `max` */
  const run = (x: number, z: number, yaw: number, mask: number, max: number, g: Ground = grid): number => {
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (let d = 0.3; d <= max; d += 0.3) if (!g.free(x + fx * d, z + fz * d, mask)) return d - 0.3;
    return max;
  };
  /** the nearest place to stand for someone who is in the midst of something */
  const wayOut = (x: number, z: number, g: Ground): Pt2 | null => {
    for (let r = 0.5; r <= 4; r += 0.5)
      for (let k = 0; k < 16; k++) {
        const a = (k * Math.PI) / 8, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
        if (g.free(px, pz, SOLID)) return [px + Math.sin(a) * 0.4, pz + Math.cos(a) * 0.4];
      }
    return null;
  };
  /** off the streets: no step off the side of a flight of stairs */
  const flat = (x: number, z: number, x1: number, z1: number) => Math.abs(under.floor(x, z) - under.floor(x1, z1)) < 0.6;
  /** a step; whatever is solid stops it, or lets it slide along */
  const move = (ag: Agent, dt: number): void => {
    const { w } = ag, { x, z } = w, g = on(ag.low), road = ag.low ? undefined : wheels;
    w.move(ag.toYaw, ag.want, ag.clear, dt);
    if (ag.room) {
      if (ag.room.way) w.y = ag.room.floor - street(w.x,w.z);
      return;
    }
    if (road?.on(x, z)) {
      // the tail of something long has swung out to here: quickly out of its way
      const away = road.aside(x, z);
      if (away === null) return;
      const m = 2.4 * dt, ox = x + Math.sin(away) * m, oz = z + Math.cos(away) * m;
      if (grid.free(ox, oz, SOLID)) [w.x, w.z] = [ox, oz];
      return;
    }
    const open = (px: number, pz: number) => g.free(px, pz, SOLID) && !road?.on(px, pz) && (!ag.low || flat(x, z, px, pz));
    if (open(w.x, w.z) || !g.free(x, z, SOLID)) return;
    if (open(w.x, z)) w.z = z;
    else if (open(x, w.z)) w.x = x;
    else [w.x, w.z] = [x, z];
    w.speed = Math.min(w.speed, Math.hypot(w.x - x, w.z - z) / Math.max(dt, 1e-3));
  };
  /** nobody stands inside somebody else: a small step away from each other */
  const apart = (i: number, dt: number): void => {
    if (agents[i].room) return;
    const { w, low } = agents[i], c0 = cellOf(w.x, w.z);
    if (c0 < 0) return;
    let mx = 0, mz = 0;
    for (let dj = -HW; dj <= HW; dj += HW)
      for (let di = -1; di <= 1; di++)
        for (let j = head[c0 + dj + di]; j >= 0; j = next[j]) {
          if (j === i) continue;
          const o = agents[j].w, dx = w.x - o.x, dz = w.z - o.z, d = Math.hypot(dx, dz);
          if (d >= ELBOWS || o.here <= 0 || agents[j].low !== low) continue;
          // exactly in one place: each their own way
          const [ux, uz] = d > 0.02 ? [dx / d, dz / d] : [Math.sin(i), Math.cos(i)], k = o.seat ? 1 : 0.5;
          mx += ux * (ELBOWS - d) * k;
          mz += uz * (ELBOWS - d) * k;
        }
    const m = Math.hypot(mx, mz);
    if (m < 0.01) return;
    const k = Math.min(1, (0.9 * dt) / m), x = w.x + mx * k, z = w.z + mz * k;
    if (on(low).free(x, z, SOLID) && (low ? flat(w.x, w.z, x, z) : !wheels?.on(x, z))) [w.x, w.z] = [x, z];
  };
  /** metres between the middles of two people side by side */
  const ELBOWS = 0.56;
  const DETOURS = [0.35, 0.7, 1.1, 1.55, 2.1, 2.7];

  /** Sets out towards (tx, tz): round people and furniture, no faster than `pace`. `stop`: come to rest there. */
  const steer = (i: number, tx: number, tz: number, pace: number, stop: boolean, mask: number, dt: number): void => {
    const ag = agents[i], { w } = ag, g = on(ag.low);
    // on a carriageway already: whatever stands there is in the way all the same
    if (mask !== SOLID && !g.free(w.x, w.z, mask)) mask = SOLID;
    if (!g.free(w.x, w.z, SOLID)) {
      const out = wayOut(w.x, w.z, g);
      if (out) {
        [tx, tz] = out;
        stop = false;
      }
    }
    const dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz);
    let yaw = d > 0.05 ? Math.atan2(dx, dz) : w.yaw;
    let want = stop ? Math.min(pace, Math.sqrt(1.1 * Math.max(0, d - 0.12))) : pace;
    const inside = !g.free(w.x, w.z, mask);
    let clear = 9;
    if (!inside) {
      const need = Math.min(1.5, d);
      let best = run(w.x, w.z, yaw, mask, need, g);
      if (best < need - 0.31) {
        let to = yaw;
        const first = ag.bias || (i & 1 ? 1 : -1);
        search: for (const o of DETOURS) {
          for (const sg of [first, -first]) {
            const free = run(w.x, w.z, yaw + o * sg, mask, 1.2, g);
            if (free > best + 0.2) {
              best = free;
              to = yaw + o * sg;
              if (free >= 1.1) {
                ag.bias = sg;
                ag.biasFor = 1.5;
                break search;
              }
            }
          }
        }
        yaw = to;
      }
      if ((ag.biasFor -= dt) < 0) ag.bias = 0;
    }
    // people on a collision course
    const c0 = cellOf(w.x, w.z);
    if (c0 >= 0 && want > 0.05) {
      const vx = Math.sin(yaw) * want, vz = Math.cos(yaw) * want;
      const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw);
      let aside = 0;
      for (let dj = -HW; dj <= HW; dj += HW) {
        for (let di = -1; di <= 1; di++) {
          for (let j = head[c0 + dj + di]; j >= 0; j = next[j]) {
            if (j === i || agents[j].low !== ag.low) continue;
            const o = agents[j].w;
            const ovx = o.speed && Math.sin(o.yaw) * o.speed, ovz = o.speed && Math.cos(o.yaw) * o.speed;
            const late = lifeView.lod === 2 ? now - last[j] : 0;
            const rx = o.x + ovx * late - w.x, rz = o.z + ovz * late - w.z, near = rx * rx + rz * rz;
            if (near > 6.5 || near < 1e-6) continue;
            const ux = ovx - vx, uz = ovz - vz;
            const t = Math.max(0, Math.min(2.4, -(rx * ux + rz * uz) / (ux * ux + uz * uz + 1e-4)));
            const miss = Math.hypot(rx + ux * t, rz + uz * t);
            const ahead = rx * fx + rz * fz, lat = rx * fz - rz * fx;
            if (miss < 0.62 && rx * vx + rz * vz > 0) {
              // round them on the nearer side, to the right when in doubt
              const across = rx * vz - rz * vx;
              aside += (across > 0.06 * want ? -1 : 1) * ((0.62 - miss) / 0.62) * (1.15 - t / 2.6) * 1.5;
            }
            if (ahead > 0 && Math.abs(lat) < 0.46 && ahead < 1.6) want = Math.min(want, Math.max(0, ovx * fx + ovz * fz) + Math.max(0, ahead - 0.62) * 1.3);
          }
        }
      }
      if (aside) {
        const to = yaw + Math.max(-1.1, Math.min(1.1, aside));
        if (inside || run(w.x, w.z, to, mask, 0.9, g) >= 0.6) yaw = to;
      }
    }
    if (!inside) {
      const free = run(w.x, w.z, w.yaw, mask, 0.9, g);
      if (free < 0.9) clear = free;
    }
    if (!ag.low && want > 0.05 && [0.5, 0.9].some((m) => wheels?.bars(w.x, w.z, w.x + Math.sin(yaw) * m, w.z + Math.cos(yaw) * m))) want = clear = 0;
    ag.toYaw = yaw;
    ag.want = want;
    ag.clear = clear;
  };
  const stand = (ag: Agent, yaw: number) => {
    const { w } = ag;
    // small differences are left to the head
    const off = Math.abs(wrap(yaw - w.yaw));
    ag.toYaw = off > 0.35 || Math.abs(w.turn) > 0.05 ? yaw : w.yaw;
    ag.want = 0;
    ag.clear = 9;
  };

  /** On along the route by `m` metres; false where someone has begun anew elsewhere. */
  const onward = (ag: Agent, m: number): boolean => {
    const { w } = ag, e = edges[ag.edge], was = ag.dist;
    ag.dist += m * ag.dir;
    if (ag.pauseAt >= 0 && (was - ag.pauseAt) * (ag.dist - ag.pauseAt) <= 0) {
      ag.pauseAt = -1;
      ag.pause = ag.role === 'guide' ? 10 + R() * 12 : 3 + R() * 7;
      ag.talk = ag.role === 'guide';
      ag.faceYaw = ag.talk ? w.yaw + Math.PI : w.yaw + (R() < 0.5 ? 1 : -1) * (0.7 + R());
    }
    if (ag.dist > e.line.len || ag.dist < 0) {
      const node = ag.dir > 0 ? e.b : e.a;
      if (adj[node].length <= 1 && nearBorder(node) && !lifeView.inside(w.x, w.z, 4) && drop(ag, 0, true)) return false;
      chooseNext(ag);
    }
    return true;
  };

  /** true while on the way */
  const route = (i: number, dt: number): boolean => {
    const ag = agents[i], { w } = ag;
    // from one level to the other where the stairs end, but not in the wall beside them
    if (lowAt(edges[ag.edge], ag.dist) !== ag.low && under.meets(w.x, w.z) && on(!ag.low).free(w.x, w.z, SOLID)) ag.low = !ag.low;
    const g = on(ag.low);
    if (ag.pause > 0 && ag.cross === 0) {
      ag.pause -= dt;
      stand(ag, ag.faceYaw);
      if (ag.pause <= 0) ag.talk = false;
      return false;
    }
    let gap = Math.hypot(ag.tx - w.x, ag.tz - w.z);
    if (ag.cross === 0) {
      for (let k = 0; gap < LOOK && k < 160; k++) {
        if (!onward(ag, 0.3)) return true;
        if (!place(ag)) continue;
        gap = Math.hypot(ag.tx - w.x, ag.tz - w.z);
        // the next bit of the way: that is headway
        ag.stuck = 0;
        ag.best = Infinity;
      }
      if (between(w.x, w.z, ag.tx, ag.tz, g) === 1) {
        ag.cross = 1;
        ag.waited = 0;
      }
    }
    if (!ag.low && lowAt(edges[ag.edge], ag.dist)) {
      // first of all to the top of the stairs
      const { heads, line } = edges[ag.edge];
      sampleAt(line, heads[ag.dist < line.len / 2 ? 0 : 1], s);
      [ag.tx, ag.tz] = [s.x, s.z];
      gap = Math.hypot(ag.tx - w.x, ag.tz - w.z);
    }
    // to the kerb, a look, across
    let mask = KEEP_OUT, pace = ag.pace;
    // step by step on stairs
    if (ag.low && Math.abs(under.floor(w.x + Math.sin(w.yaw) * 0.6, w.z + Math.cos(w.yaw) * 0.6) - under.floor(w.x, w.z)) > 0.12) pace *= 0.55;
    if (ag.cross) {
      const ahead = Math.atan2(ag.tx - w.x, ag.tz - w.z);
      const kerb = g.free(w.x, w.z) && run(w.x, w.z, ahead, KEEP_OUT, 0.9, g) < 0.6;
      if (ag.cross === 1) {
        if (kerb) {
          ag.waited += dt;
          if (roadClear(w.x, w.z, ag.tx, ag.tz)) ag.cross = 2;
          else {
            stand(ag, ahead);
            return false;
          }
        } else if (!g.free(w.x, w.z)) ag.cross = 2;
      }
      if (ag.cross === 2) {
        mask = SOLID;
        pace = Math.max(pace, 1.25);
        if (gap < 0.6 || (g.free(w.x, w.z) && between(w.x, w.z, ag.tx, ag.tz, g) === 0)) ag.cross = 0;
      }
    }
    steer(i, ag.tx, ag.tz, pace, false, mask, dt);
    // no headway: turn round, or begin anew where nobody looks
    ag.stuck += dt;
    if (gap < ag.best - 0.25 || gap > ag.best + 3) {
      ag.best = gap;
      ag.stuck = 0;
    }
    if (ag.stuck > 7) {
      ag.stuck = 0;
      ag.best = Infinity;
      ag.cross = 0;
      if (lifeView.inside(w.x, w.z, 4) || !drop(ag, 0, true)) {
        ag.dir = -ag.dir;
        ag.u = R();
        ag.tx = w.x;
        ag.tz = w.z;
      }
    }
    return true;
  };

  /** the place of someone in a group */
  const spot = (ag: Agent): Pt2 => {
    const L = agents[ag.leader], lw = L.w;
    let x: number, z: number;
    if (ag.companion >= 0) {
      // Aim a fraction of a stride ahead to avoid chasing a moving point.
      // Fall into single file where there is no room at the shoulder.
      const fx = Math.sin(lw.yaw), fz = Math.cos(lw.yaw), ahead = .58 * lw.speed;
      [x,z] = besidePartner(lw, ag.side, ag.rank, ahead);
      const g = on(L.low);
      if (g.free(x, z) && g.free(x + fx * .45, z + fz * .45)) return [x, z];
      x = lw.x - .91 * (ag.rank + 1) * fx;
      z = lw.z - .91 * (ag.rank + 1) * fz;
      return g.free(x, z, SOLID) ? [x, z] : [lw.x, lw.z];
    }
    if (L.talk) {
      // a half circle, two deep, before the guide
      const a = L.faceYaw + ((ag.rank % 9) / 8 - 0.5) * 2.4, d = 1.9 + Math.floor(ag.rank / 9) * 0.95;
      x = lw.x + Math.sin(a) * d;
      z = lw.z + Math.cos(a) * d;
    } else {
      const back = 1.4 + Math.floor(ag.rank / 3) * 0.95, side = ((ag.rank % 3) - 1) * 0.8;
      const at = L.trail.length ? L.trail[Math.max(0, L.trail.length - 1 - Math.round(back / 0.5))] : [lw.x, lw.z];
      const after = L.trail.length ? L.trail[Math.max(0, L.trail.length - Math.round(back / 0.5))] ?? at : at;
      const a = Math.atan2(after[0] - at[0], after[1] - at[1]);
      x = at[0] + Math.cos(a) * side;
      z = at[1] - Math.sin(a) * side;
      if (!grid.free(x, z)) [x, z] = at;
    }
    return [x, z];
  };

  const follow = (i: number, dt: number): void => {
    const ag = agents[i], { w } = ag, L = agents[ag.leader], lw = L.w;
    if (Math.hypot(lw.x - w.x, lw.z - w.z) > (ag.companion >= 0 ? 5 : 18) && !lifeView.inside(w.x, w.z, 4) && !lifeView.inside(lw.x, lw.z, 12)) {
      w.x = lw.x - Math.sin(lw.yaw) * (1 + ag.rank * 0.3);
      w.z = lw.z - Math.cos(lw.yaw) * (1 + ag.rank * 0.3);
      if (ag.companion >= 0) ag.low = L.low;
      if (!on(ag.low).free(w.x, w.z)) [w.x, w.z] = [lw.x, lw.z];
      w.forget();
    }
    if (ag.companion >= 0 && ag.low !== L.low && under.meets(w.x, w.z) && on(L.low).free(w.x, w.z, SOLID)) ag.low = L.low;
    const [x, z] = spot(ag);
    const d = Math.hypot(x - w.x, z - w.z);
    const blocked = between(w.x, w.z, x, z);
    if (ag.companion >= 0 && lw.speed > .1 && d > .18) {
      const pace = lw.speed + 1.2 * (d - .58 * lw.speed);
      steer(i, x, z, Math.min(TOP_SPEED - .1, pace), false, L.cross === 2 || blocked === 1 ? SOLID : KEEP_OUT, dt);
      return;
    }
    // standing about until the group has moved on a little
    if (d < (w.speed > 0.1 ? 0.3 : 0.8) || (L.talk && d < 0.5)) {
      stand(ag, L.talk ? Math.atan2(lw.x - w.x, lw.z - w.z) : lw.yaw);
      return;
    }
    steer(i, x, z, Math.min(TOP_SPEED - 0.1, lw.speed * 0.9 + 0.25 + d * 0.3), true, blocked === 1 || !grid.free(w.x, w.z) ? SOLID : KEEP_OUT, dt);
  };

  const seekZone = (ag: Agent, rests: boolean): void => {
    const q = zonePoint(ag.zone, ag.w);
    if (q) [ag.tx, ag.tz] = q;
    ag.best = Infinity;
    ag.stuck = 0;
    if (!rests && q) return;
    ag.pause = 2 + R() * 9;
    ag.faceYaw = ag.w.yaw + (R() - 0.5) * 2.4;
  };
  // Short stops at the actual monuments in public/data/statues.json.
  // Only people already holding a phone raise it for the picture.
  const landmarks: Pt2[] = [
    [-15.5, -290.4], [-319.8, -616.5], [-502.3, -64.4], [-422.7, 25],
    [-388.7, 223.9], [678.7, 255], [-604.6, -368.7], [232, -266],
  ];
  const stroll = (i: number, dt: number): boolean => {
    const ag = agents[i], { w } = ag;
    if (ag.pause > 0) {
      ag.pause -= dt;
      if (w.gesture === 'phone' && ag.pause > 1.5) {
        for (const [x,z] of landmarks) {
          const d = Math.hypot(w.x-x, w.z-z);
          if (d < 5 || d > 35) continue;
          // The last metres are the monument's own occupied footprint.
          if (between(w.x,w.z,x+(w.x-x)*3/d,z+(w.z-z)*3/d)) continue;
          ag.faceYaw = Math.atan2(x-w.x,z-w.z);
          w.gesture = 'photo';
          break;
        }
      }
      stand(ag, ag.faceYaw);
      return false;
    }
    if (w.gesture === 'photo') w.gesture = 'phone';
    const d = Math.hypot(ag.tx - w.x, ag.tz - w.z);
    ag.stuck += dt;
    if (d < ag.best - 0.25) {
      ag.best = d;
      ag.stuck = 0;
    }
    // already looking for the next place before this one is reached
    if (d < 0.9 || ag.stuck > 5) {
      seekZone(ag, R() < 0.3 || ag.stuck > 5);
    }
    steer(i, ag.tx, ag.tz, ag.pace, false, KEEP_OUT, dt);
    return true;
  };

  const seekNearby = (ag: Agent): void => {
    ag.pause = 4 + R() * 12;
    ag.stuck = 0;
    ag.faceYaw = R() * 6.28;
    for (let k = 0; k < 8; k++) {
      const a = R() * 6.28, d = R() * ag.radius;
      const x = ag.ax + Math.cos(a) * d, z = ag.az + Math.sin(a) * d;
      if (!grid.clearDisc(x, z, 0.4) || between(ag.w.x, ag.w.z, x, z) !== 0) continue;
      ag.tx = x;
      ag.tz = z;
      break;
    }
  };
  const potter = (i: number, dt: number): boolean => {
    const ag = agents[i], { w } = ag;
    if (ag.pause > 0) {
      ag.pause -= dt;
      stand(ag, ag.faceYaw);
      return false;
    }
    if (Math.hypot(ag.tx - w.x, ag.tz - w.z) < 0.35 || (ag.stuck += dt) > 9) {
      seekNearby(ag);
    }
    steer(i, ag.tx, ag.tz, ag.pace, true, KEEP_OUT, dt);
    return true;
  };

  /** height of the paving, relief included */
  const ground = (x: number, z: number) => {
    const y = grid.height(x, z, grid.get(x, z) & (ROAD | TRACK) ? WALK_Y.road : WALK_Y.sidewalk);
    return y + standingLift(x, y, z);
  };
  const street = (x: number, z: number) => 0.2 + groundHeight(x, z);
  /** a foot beside a flight of stairs stays on the flight */
  const lower = (b: { x: number; z: number }) => {
    const about = under.floor(b.x, b.z);
    return (x: number, z: number) => {
      const y = under.floor(x, z);
      return Math.abs(y - about) < 0.6 ? y : about;
    };
  };

  /** `dt` seconds have passed; from `afar` the shader does the walking for about as long again */
  const leads = dogs.length ? makeLeads(group, dogs.length) : null;
  const walkDog = (dog: Dog, { w, low }: Agent, dt: number, afar: boolean): void => {
    const underfoot = low ? lower(w) : ground;
    const { mesh, legs } = dog, { p } = mesh, o = dog.slot * POSE;
    if (dog.glides) {
      advance(dog, dog.glide, 0);
      if (!afar) {
        giveFeet(dog, dog.glide, dog.feet, legs, dog.size, underfoot);
        dog.glides = false;
      }
    }
    // at heel on the left, a little ahead
    const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw);
    let x = w.x - fz * 0.62 + fx * 0.35, z = w.z + fx * 0.62 + fz * 0.35;
    if (!on(low).free(x, z, SOLID)) [x, z] = [w.x - fx * 0.7, w.z - fz * 0.7];
    const dx = x - dog.x, dz = z - dog.z, d = Math.hypot(dx, dz);
    if (d > 4) Object.assign(dog, { x, z, yaw: w.yaw, speed: w.speed, turn: 0, settled: false, glides: false });
    else {
      const idle = w.speed < 0.1 && d < 0.45;
      const off = idle ? 0 : wrap(Math.atan2(dx + fx * 0.5, dz + fz * 0.5) - dog.yaw);
      const want = idle ? 0 : Math.max(0, Math.min(TOP_SPEED, w.speed + (dx * Math.sin(dog.yaw) + dz * Math.cos(dog.yaw)) * 0.9)) * (Math.abs(off) > 1.2 ? 0.3 : 1);
      dog.speed += Math.max(-2 * dt, Math.min(1.2 * dt, want - dog.speed));
      const turn = Math.max(-2, Math.min(2, off * (afar ? 2 : 3)));
      dog.turn = afar ? turn : dog.turn + Math.max(-9 * dt, Math.min(9 * dt, turn - dog.turn));
      if (!afar) {
        dog.x += Math.sin(dog.yaw + (dog.turn * dt) / 2) * dog.speed * dt;
        dog.z += Math.cos(dog.yaw + (dog.turn * dt) / 2) * dog.speed * dt;
        dog.yaw = wrap(dog.yaw + dog.turn * dt);
      }
    }
    const glides = afar && dog.speed > 0.1;
    if (glides) {
      const step = stepLength(dog.speed, legs.hip * dog.size);
      if (!dog.glides) takeFeet(dog, dog.glide, dog.settled ? dog.feet : null, step, 0);
      aim(dog, dog.glide, step, 0);
    } else if (dog.glides) giveFeet(dog, dog.glide, dog.feet, legs, dog.size, underfoot);
    else if (!dog.settled) setFeet(dog.feet, dog, legs, dog.size, underfoot, 0.1);
    if (!glides) stepFeet(dog.feet, dog, legs, dog.size, dt, underfoot);
    dog.settled = true;
    dog.glides = glides;
    dog.clock += dt;
    p[o] = dog.x;
    p[o + 1] = glides ? underfoot(dog.x, dog.z) : dog.feet.ground;
    p[o + 2] = dog.z;
    p[o + P.SCALE] = dog.size;
    p[o + P.SIN] = Math.sin(dog.yaw);
    p[o + P.COS] = Math.cos(dog.yaw);
    p[o + P.FADE] = 1 - w.here;
    dog.gaze += ((Math.sin(dog.clock * 0.7) + Math.sin(dog.clock * 0.41)) * 0.35 - dog.gaze) * Math.min(1, dt * 3);
    p[o + P.HEAD_YAW] = dog.gaze;
    p[o + P.HEAD_PITCH] = Math.max(0, Math.sin(dog.clock * 0.29) - 0.4) * 0.7;
    if (glides) writeGlide(p, o, dog, dog.glide, legs, 0, 0, 0);
    else {
      p[o + P.SWAY] = 0;
      writeFeet(p, o, dog.feet, dog, legs, dog.size, dt);
    }
    if (!afar && leads) {
      const [along, up] = dog.collar, reach = along * dog.size;
      leads.connect(w, dog.x + p[o+P.SIN]*reach, p[o+P.Y] + up*dog.size, dog.z + p[o+P.COS]*reach);
    }
    mesh.put(dog.slot);
  };

  /** Out of the picture people go straight on, without regard to each other. False where they would step into it. */
  const unseen = (ag: Agent, dt: number): boolean => {
    const { w } = ag;
    let x = w.x, z = w.z;
    if (ag.mode === 'follow') {
      [x, z] = spot(ag);
      if (ag.companion >= 0 && !lifeView.inside(x, z, 3)) ag.low = agents[ag.leader].low;
    }
    else if (ag.mode !== 'stand') {
      w.speed = 0;
      if (ag.pause > 0) {
        if ((ag.pause -= dt) <= 0) ag.talk = false;
        return true;
      }
      if (ag.mode === 'route') {
        if (!onward(ag, ag.pace * dt)) return true;
        if (place(ag)) [x, z] = [ag.tx, ag.tz];
      } else {
        const d = Math.hypot(ag.tx - x, ag.tz - z), m = ag.pace * dt;
        if (d > m) {
          x += ((ag.tx - x) / d) * m;
          z += ((ag.tz - z) / d) * m;
        }
        if (d <= m || !grid.free(x, z)) {
          if (ag.mode === 'stroll') seekZone(ag, R() < 0.3);
          else seekNearby(ag);
          return true;
        }
      }
    }
    const dx = x - w.x, dz = z - w.z;
    if (dx * dx + dz * dz < 1e-4) return true;
    if (lifeView.inside(x, z, 3)) return false;
    if (ag.mode === 'route') ag.low = lowAt(edges[ag.edge], ag.dist);
    w.x = x;
    w.z = z;
    w.yaw = Math.atan2(dx, dz);
    w.speed = ag.mode === 'follow' ? 0 : ag.pace * 0.9;
    ag.cross = 0;
    ag.stuck = 0;
    ag.best = Infinity;
    return true;
  };

  // ---- a frame ----
  const everyone = [...Object.values(meshes), ...Object.values(revellers)];
  /** who a figure of a mesh is */
  const owners = everyone.map((m) => new Int32Array(m.capacity));
  const cursors = everyone.map(() => 0), credits = everyone.map(() => 0);
  let known = 0, nextLocate = -Infinity, asAfar = false;

  /** Looks round and decides, `dt` seconds after the last time. */
  const think = (i: number, dt: number): void => {
    const ag = agents[i], { w } = ag;
    let going = false;
    if (ag.room) {
      const way = ag.room.way;
      if (!way?.length || ag.pause > 0) {
        ag.pause = Math.max(0,ag.pause-dt);
        stand(ag,ag.faceYaw);
        return;
      }
      const [x,z] = way[ag.place];
      const d = Math.hypot(x-w.x,z-w.z);
      if (d < .14) {
        ag.place = (ag.place+1) % way.length;
        ag.pause = 1.5 + R()*4;
        stand(ag,ag.faceYaw);
      } else {
        ag.toYaw = Math.atan2(x-w.x,z-w.z);
        ag.clear = d;
        ag.want = Math.abs(wrap(ag.toYaw-w.yaw)) > .48 ? 0 : Math.min(1.08, d*2);
      }
      return;
    }
    if (ag.mode === 'route') going = route(i, dt);
    else if (ag.mode === 'follow') follow(i, dt);
    else if (ag.mode === 'stroll') going = stroll(i, dt);
    else if (ag.mode === 'potter') going = potter(i, dt);
    else if (ag.party) {
      ag.party.attend(ag.place, now);
      stand(ag, ag.faceYaw);
    } else if (!w.seat) {
      // now and then those who stand turn a little
      if (ag.rest !== 'photo' && R() < dt * 0.03) ag.faceYaw = wrap(ag.faceYaw + (R() - 0.5) * 1.2);
      stand(ag, ag.faceYaw);
    }
    if (ag.companion >= 0) {
      const friend = agents[ag.companion].w;
      const distance = Math.hypot(friend.x - w.x, friend.z - w.z);
      if (ag.leader < 0 && distance > 1.6 && distance < 6 && grid.free(w.x, w.z)) ag.want *= .64;
      // Alternate short remarks. Keep eyes on the road at a crossing.
      const turn = (now + (ag.leader < 0 ? i : ag.leader) * .73 - ag.rank * 1.52) % 8;
      const speaking = distance < 1.65 && !ag.cross && (ag.leader < 0 ? turn < 1.55 : turn > 2 && turn < 3.35);
      if (speaking) w.heed(friend.x, friend.z, .32);
      if (w.gesture === 'free' || w.gesture === 'tell') w.gesture = speaking ? 'tell' : 'free';
    }
    const away = (ag.cross === 2 && ag.want > 0.05) || w.seat || ag.party || ag.low ? null : wheels?.aside(w.x, w.z) ?? null;
    // where a wall is behind one: slantwise, or along it
    if (away !== null) for (const o of [0, 0.8, -0.8, 1.5, -1.5]) {
      const yaw = away + o;
      if (run(w.x, w.z, yaw, SOLID, 0.6) < 0.5 || wheels!.bars(w.x, w.z, w.x + Math.sin(yaw) * 0.9, w.z + Math.cos(yaw) * 0.9)) continue;
      ag.toYaw = wrap(yaw);
      ag.want = 1;
      ag.clear = 9;
      break;
    }
    if (ag.role === 'guide') w.gesture = !going && ag.talk ? 'talk' : 'flag';
  };
  /** a guide's way so far, for those behind */
  const leave = (ag: Agent): void => {
    const { trail, w } = ag;
    for (let k = 0; k < 8; k++) {
      const last = trail[trail.length - 1];
      const d = last ? Math.hypot(w.x - last[0], w.z - last[1]) : 9;
      if (d < 0.5) return;
      trail.push(d < 4 ? [last[0] + ((w.x - last[0]) / d) * 0.5, last[1] + ((w.z - last[1]) / d) * 0.5] : [w.x, w.z]);
      if (trail.length > 20) trail.shift();
    }
  };
  const vanish = (i: number): void => {
    const { w, dog } = agents[i];
    seen[i] = 0;
    w.forget();
    w.mesh.take(w.slot);
    if (dog < 0) return;
    dogs[dog].mesh.take(dogs[dog].slot);
    dogs[dog].settled = dogs[dog].glides = false;
  };
  /** People go home, or come out, by fading. False once they are gone. */
  const fade = (i: number, dt: number): boolean => {
    const ag = agents[i], { w } = ag;
    w.here = Math.max(0, Math.min(1, w.here + (atHome(ag) ? -dt : dt) / 1.6));
    if (w.here > 0) return true;
    vanish(i);
    return false;
  };
  const heightFor = ({ w, low }: Agent) => (low ? lower(w) : w.y === null ? ground : street);
  /** a step that `move` would let one take */
  const openStreet = (_x: number, _z: number, x1: number, z1: number) => grid.free(x1, z1, SOLID);
  const openBelow = (x: number, z: number, x1: number, z1: number) => under.free(x1, z1, SOLID) && flat(x, z, x1, z1);

  /** The shader's way may touch the corner of a wall by a finger's breadth: back out of it. (x, z): where one came from. */
  const besideWall = (ag: Agent, x: number, z: number): void => {
    const { w } = ag, g = on(ag.low);
    if (ag.room || w.seat || g.free(w.x, w.z, SOLID) || !g.free(x, z, SOLID)) return;
    for (const d of [0.02, 0.05, 0.1])
      for (let k = 0; k < 8; k++) {
        const x1 = w.x + Math.sin((k * Math.PI) / 4) * d, z1 = w.z + Math.cos((k * Math.PI) / 4) * d;
        if (!g.free(x1, z1, SOLID) || (ag.low && !flat(x, z, x1, z1))) continue;
        [w.x, w.z] = [x1, z1];
        return;
      }
  };

  /** From afar: catches up with the picture, looks round and leaves the next `ahead` seconds to the shader. */
  const step = (i: number, ahead: number): void => {
    const ag = agents[i], { w } = ag;
    if (steps[i] === now) return;
    const dt = Math.min(2, now - last[i]);
    last[i] = steps[i] = now;
    const { x, z } = w;
    w.catchUp();
    besideWall(ag, x, z);
    think(i, dt);
    px[i] = w.x;
    pz[i] = w.z;
    if (ag.role === 'guide') leave(ag);
    if (!fade(i, dt)) return;
    const walks = w.walkOn(ag.toYaw, ag.want, ag.clear, ahead, heightFor(ag), ag.low ? openBelow : openStreet);
    busyFeet[i] = walks ? 0 : 1;
    acted[i] = now;
    if (!walks) {
      w.land(heightFor(ag));
      w.show(0, heightFor(ag));
    }
    w.mesh.put(w.slot);
    w.mesh.liven(w.slot, !walks);
    if (ag.dog >= 0) walkDog(dogs[ag.dog], ag, dt, true);
  };

  const update = (dt: number): void => {
    // the first frame may begin before the clock does
    const frame = Math.max(0, dt);
    now += frame;
    setBodyClock(now);
    if (!known) {
      spaceStarts();
      shades = rotate(agents, season, dress);
    }
    shades(now);
    for (; known < agents.length; known++) {
      const { w } = agents[known];
      owners[everyone.indexOf(w.mesh)][w.slot] = known;
      px[known] = w.x;
      pz[known] = w.z;
      last[known] = now - R() * UNSEEN;
    }
    if (now >= nextLocate) {
      nextLocate = now + (lifeView.lod === 2 ? GLANCE : THINK * 0.7);
      locate();
    }
    if ((sinceLook += frame) > 0.3) {
      sinceLook = 0;
      driving.length = 0;
      movers(driving);
    }
    const { inside } = lifeView, afar = lifeView.lod === 2;
    // so long the shader walks people alone
    const every = lifeView.far ? SPECK : GLANCE;
    const wasAfar = asAfar;
    asAfar = afar;
    const cafesEmpty = cafesClosed() && !seen.subarray(Math.min(firstGuest, known), Math.min(firstIndoor, known)).includes(1);
    for (let i = 0; i < known; i++) {
      if (cafesEmpty && i === firstGuest && i < firstIndoor) {
        i = firstIndoor;
        if (i >= known) break;
      }
      if (!inside(px[i], pz[i], 3)) {
        if (seen[i]) {
          agents[i].w.catchUp();
          vanish(i);
          last[i] = now - R() * UNSEEN;
        } else if (now - last[i] >= UNSEEN) {
          const ag = agents[i], { w } = ag;
          const dt = Math.min(2, now - last[i]);
          last[i] = now;
          if (atHome(ag)) w.here = 0;
          else {
            w.here = 1;
            if (!unseen(ag, dt)) {
              for (let k = 0; k < 5; k++) {
                think(i, dt / 5);
                move(ag, dt / 5);
              }
            }
            if (ag.role === 'guide') leave(ag);
          }
          px[i] = w.x;
          pz[i] = w.z;
        }
        continue;
      }
      // far off, a step this short is a fraction of a pixel
      const idle = afar && wasAfar && seen[i] && now - last[i] <= every + 0.02 && (!busyFeet[i] || now - acted[i] < (lifeView.far ? 0.06 : 1e-6));
      if (idle) continue;
      const ag = agents[i], { w } = ag;
      if (!seen[i]) {
        if (atHome(ag)) {
          w.here = 0;
          continue;
        }
        seen[i] = 1;
        w.here = Math.max(0.01, w.here);
        last[i] = now;
        if (afar) step(i, every);
        else think(i, 0);
      }
      if (afar) {
        // whoever misses a turn, because places in the mesh moved, would outrun their feet
        if (!wasAfar || now - last[i] > every + 0.02) step(i, every);
        const dt = now - acted[i];
        if (!busyFeet[i] || dt < 1e-6) continue;
        acted[i] = now;
        move(ag, dt);
        if (ag.clear < 9) ag.clear = Math.max(0, ag.clear - w.speed * dt);
        w.show(dt, heightFor(ag));
        w.mesh.put(w.slot);
        if (!w.rests) continue;
        busyFeet[i] = 0;
        w.mesh.liven(w.slot, false);
        continue;
      }
      const moved = w.land(heightFor(ag));
      const since = now - last[i];
      if (since >= THINK) {
        think(i, since);
        // a crowd that has just come into view does not look round all at once
        last[i] = since > 2 * THINK ? now - R() * THINK : now;
        if (ag.role === 'guide') leave(ag);
      }
      if (!w.seat) {
        if (!moved) move(ag, frame);
        if (!ag.party) apart(i, frame);
        if (ag.clear < 9) ag.clear = Math.max(0, ag.clear - w.speed * frame);
        px[i] = w.x;
        pz[i] = w.z;
      }
      if (!fade(i, frame)) continue;
      w.show(moved ? 0 : frame, heightFor(ag));
      w.mesh.put(w.slot);
      if (ag.dog >= 0) walkDog(dogs[ag.dog], ag, moved ? 0 : frame, false);
    }
    if (afar) {
      // figure after figure, so that their poses lie side by side for the graphics card
      everyone.forEach((mesh, m) => {
        credits[m] = Math.min(mesh.shown, credits[m] + (mesh.shown * frame) / every);
        for (; credits[m] >= 1; credits[m]--) {
          if (cursors[m] >= mesh.shown) cursors[m] = 0;
          if (!mesh.shown) break;
          step(owners[m][mesh.who(cursors[m]++)], every);
        }
      });
    }
    for (const m of everyone) m.send();
    for (const d of dogMeshes) d.mesh.send();
    leads?.send();
  };

  return {
    group,
    update,
    setHour: (hour) => { hourOfDay = hour; time = attendance(hour); },
    setBusy: (share) => {
      busy = share;
    },
    setSeason: (to) => {
      if (to === season) return;
      season = to;
      keepWarm(to, rain || snow);
      if (to === 'winter') mingle();
      agents.forEach(dress);
      if (known) shades = rotate(agents, season, dress);
    },
    setRain: (to, snowy = false) => {
      if (to === rain && snowy === snow) return;
      rain = to;
      snow = snowy;
      keepWarm(season, rain || snow);
      if (season === 'winter') mingle();
      agents.forEach(dress);
      if (known) shades = rotate(agents, season, dress);
    },
    addRoomGuest,
    addStatic,
    addParty,
    open: (low, x, z, mask) => on(low).free(x, z, mask),
    counts: () => ({ ...counts, total: agents.length }),
    dogs: () => dogs,
    people: () => agents.map((a) => ({ w: a.w, mode: a.mode, low: a.low, grouped: a.role === 'guide' || a.mode === 'follow' || a.companion >= 0, companion: a.companion, shown: visible(a) })),
    occupied: (x, z, r, t = 0) => {
      const c0 = cellOf(x, z), reach = t > 1 ? 2 : 1;
      if (c0 < 0) return false;
      for (let dj = -reach; dj <= reach; dj++)
        for (let di = -reach; di <= reach; di++)
          for (let j = head[c0 + dj * HW + di] ?? -1; j >= 0; j = next[j]) {
            const o = agents[j].w, dx = o.x - x, dz = o.z - z;
            if (agents[j].low) continue;
            if (t ? Math.hypot(dx, dz) < r : Math.abs(dx) < r && Math.abs(dz) < r) return true;
            if (!t || Math.hypot(dx, dz) > r + 0.25 + o.speed * t || (agents[j].cross !== 2 && grid.free(o.x, o.z) && (wheels?.aside(o.x, o.z) ?? null) === null)) continue;
            // those who stand on the road, or where somebody is about to drive, have shoulders too
            if (Math.hypot(dx, dz) < r + 0.25) return true;
            if (o.speed < 0.2) continue;
            const vx = Math.sin(o.yaw) * o.speed, vz = Math.cos(o.yaw) * o.speed;
            const k = Math.max(0, Math.min(t, -(dx * vx + dz * vz) / (o.speed * o.speed)));
            if (Math.hypot(dx + vx * k, dz + vz * k) < r + 0.25) return true;
          }
      return false;
    },
  };
}

