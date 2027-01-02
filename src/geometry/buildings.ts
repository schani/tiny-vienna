import { copyMaterial } from '../render/copyMaterial';
import * as THREE from 'three';
import earcut from 'earcut';
import { fitBays, straightRuns } from './bays';
import { aboveFront, frontHeight, recessedAttic } from './fronts/roofJoin';
import { drawFront, frontMeshes } from './fronts/build';
import { BASE_PIECES } from './fronts/basePieces';
import type { LoadedFronts } from './fronts/load';
import type { FrontPlan } from './fronts/plan';
import { lanterns, type Lantern } from './fronts/lanterns';
import type { BuildingRecord, FacadeFeature, FacadeRecord, Pt2 } from '../types';
import { furnishTerraces } from './terraces';
import { buildDeckItems, furnishDeck, type DeckItem } from './roofDeck';
import { biedermeierSheet, frenchSheet, gruenderzeitSheet, jugendstilSheet, modernSheet, monumentalSheet, palaisSheet, PLINTH_TEX_HEIGHT, plinthSheet, ribbonSheet, type Sheet, dormerSheet } from './facadeSheets';
import { BLANK_STOREY, COLUMN_AXES, facadeMaterial, PLAIN_STOREY } from './facadeMaterial';
import { addEaves, addRidges, addSnowGuard, addVerges, findRidges, isLevel, type Quad } from './roofEdges';
import { covered, coverColor, coverKind, Ground } from './cover';
import { brickTexture, gravelTexture, laidByHand, ROOF_SPAN, seamTexture, slateTexture, strewn, tileTexture } from './roofSheets';
import { buildRoofPieces, type Cover, deckItems, type PlacedPiece } from './roofPieces';
import {
  type BuildingArchetype,
  classifyBuildingArchetype,
  frontPaint,
  hashString,
  resolveRoofColor,
  resolveWallColor,
} from '../palette';
import { indexFootprints } from './footprints';
import { Corners } from './growing';
import { ensureWinding, pointInRing, signedAreaXZ } from './rings';
import { addRound as drawRound, type Bend, bendsOf, type Screen, frameOf, reachOf, type Zone } from './corners';
import { buildWallClutter, type ClutterWall } from './wallClutter';
import { once, stocked } from '../render/recipes';
import { mark } from '../render/shading';
import { PLINTH } from './terrain';
import { BLUT_HOUSE, drawBlutYard } from './blutYard';
import { Part } from './heroes/iconicKit';
import { hallsByHouse, portalFixtures, openings as passageCuts } from './throughWays';
import { blutEntry, lanePlants } from './blutEntry';
import { courtIvy } from './orderCourt';
import { openFront, throughHall } from './throughHalls';
import { holesOf, inHole, pierce, stretches } from './openings';
import type { Hole } from './heroes/hofburgWays';
import { type OutlineEdge, PieceKind, type RoofFace, type RoofModel, type RoofPiece, RoofMaterial, type Roofs, reverseOutline, roofKeys } from './roofModel';
import { RIBBON_BASE, type ShopData, type ShopPoi, type StreetEdgeJob, axisLayout, buildShopfronts } from './shopfronts';

/** textures of the upper storeys: one per archetype, and the kinds of window a photo shows instead */
type UpperStyle = BuildingArchetype | NonNullable<FacadeRecord['win']>;

type MeshBuilder = Corners;
const createBuilder = () => new Corners();
/** for walls with drawn façades */
const createFront = () => new Corners(true);

/**
 * Inward or outward miter-offset of a clockwise XZ polygon along edge normals.
 * Positive dist = inward; negative dist = outward (used for 3D eaves cornice moldings!).
 */
function offsetPolygon(ring: Pt2[], dist: number, validateInside = true): Pt2[] | null {
  const n = ring.length;
  const out: Pt2[] = [];
  for (let i = 0; i < n; i++) {
    const prev = ring[(i - 1 + n) % n];
    const curr = ring[i];
    const next = ring[(i + 1) % n];

    const e1x = curr[0] - prev[0],
      e1z = curr[1] - prev[1];
    const l1 = Math.hypot(e1x, e1z) || 1;
    const n1x = -e1z / l1,
      n1z = e1x / l1;

    const e2x = next[0] - curr[0],
      e2z = next[1] - curr[1];
    const l2 = Math.hypot(e2x, e2z) || 1;
    const n2x = -e2z / l2,
      n2z = e2x / l2;

    let bx = n1x + n2x;
    let bz = n1z + n2z;
    const bl = Math.hypot(bx, bz);
    if (bl < 0.05) {
      bx = n1x;
      bz = n1z;
    } else {
      bx /= bl;
      bz /= bl;
    }
    const dot = Math.max(0.38, bx * n1x + bz * n1z);
    const miter = Math.sign(dist) * Math.min(Math.abs(dist) * 1.65, Math.abs(dist) / dot);
    out.push([curr[0] + bx * miter, curr[1] + bz * miter]);
  }
  if (validateInside) {
    if (signedAreaXZ(out) <= 2.0) return null;
    for (const [px, pz] of out) {
      if (!pointInRing(px, pz, ring)) return null;
    }
  }
  return out;
}

/** like offsetPolygon inwards, but notches shallower than 0.7 m don't cross over */
function insetEaves(ring: Pt2[], dist: number): Pt2[] | null {
  const n = ring.length;
  const off = (i: number, a: number, b: number) => {
    const [[x, z], [ax, az], [bx, bz]] = [ring[i % n], ring[a % n], ring[b % n]];
    const [ex, ez] = [bx - ax, bz - az];
    const t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
    return { t, d: Math.hypot(x - ax - ex * t, z - az - ez * t) };
  };
  const farthest = (a: number, b: number) => {
    let best = a;
    let most = 0;
    for (let i = a + 1; i < b; i++) {
      const { d } = off(i, a, b);
      if (d > most) [best, most] = [i, d];
    }
    return { best, most };
  };
  const between = (a: number, b: number): number[] => {
    const { best, most } = farthest(a, b);
    return most < 0.7 ? [] : [...between(a, best), best, ...between(best, b)];
  };
  let first = 0;
  for (let i = 1; i < n; i++) if (ring[i][0] < ring[first][0]) first = i;
  const { best: opposite } = farthest(first, first + n);
  const corners = [first, ...between(first, opposite), opposite, ...between(opposite, first + n)];
  const inset = offsetPolygon(corners.map((i) => ring[i % n]), dist);
  if (!inset) return null;
  const out: Pt2[] = [];
  corners.forEach((a, k) => {
    const b = corners[k + 1] ?? first + n;
    const [p, q] = [inset[k], inset[(k + 1) % corners.length]];
    for (let i = a; i < b; i++) {
      const { t } = off(i, a, b);
      out[i % n] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    }
  });
  return out;
}

/** what the walls of the building in hand leave open */
let gaps: Hole[] | null = null;
// A corner has its own vertex writer, outside pushTri. A hall sometimes
// cuts straight through a corner (the octagon in the Van-Swieten-Hof).
function addRound(b: Bend, zone: Zone, idx: number, tongue = false) {
  if (gaps) for (const h of gaps) {
    if (!inHole(h, b.c[0], b.c[1], zone.y0, 0)) continue;
    zone = { ...zone, v0: zone.v0 + (h.top - zone.y0) / zone.vScale, y0: h.top };
  }
  drawRound(b, zone, idx, tongue);
}

function pushTri(
  mb: MeshBuilder,
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  uvA: [number, number],
  uvB: [number, number],
  uvC: [number, number],
  col: THREE.Color,
  bIdx: number
) {
  if (gaps) {
    const left = pierce([[...a, ...uvA], [...b, ...uvB], [...c, ...uvC]], gaps);
    if (left) {
      const all = gaps;
      gaps = null;
      for (const [p, q, r] of left) pushTri(mb, [p[0], p[1], p[2]], [q[0], q[1], q[2]], [r[0], r[1], r[2]], [p[3], p[4]], [q[3], q[4]], [r[3], r[4]], col, bIdx);
      gaps = all;
      return;
    }
  }
  const ux = b[0] - a[0],
    uy = b[1] - a[1],
    uz = b[2] - a[2];
  const vx = c[0] - a[0],
    vy = c[1] - a[1],
    vz = c[2] - a[2];
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const len = Math.hypot(nx, ny, nz) || 1;
  nx /= len;
  ny /= len;
  nz /= len;

  mb.add(a[0], a[1], a[2], nx, ny, nz, uvA[0], uvA[1], col.r, col.g, col.b, bIdx + 1);
  mb.add(b[0], b[1], b[2], nx, ny, nz, uvB[0], uvB[1], col.r, col.g, col.b, bIdx + 1);
  mb.add(c[0], c[1], c[2], nx, ny, nz, uvC[0], uvC[1], col.r, col.g, col.b, bIdx + 1);
}

function pushUpwardTri(
  mb: MeshBuilder,
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  uvA: [number, number],
  uvB: [number, number],
  uvC: [number, number],
  col: THREE.Color,
  bIdx: number
) {
  const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (ny >= 0) {
    pushTri(mb, a, b, c, uvA, uvB, uvC, col, bIdx);
  } else {
    pushTri(mb, a, c, b, uvA, uvC, uvB, col, bIdx);
  }
}

function pushDownwardTri(
  mb: MeshBuilder,
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  uvA: [number, number],
  uvB: [number, number],
  uvC: [number, number],
  col: THREE.Color,
  bIdx: number
) {
  const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (ny <= 0) {
    pushTri(mb, a, b, c, uvA, uvB, uvC, col, bIdx);
  } else {
    pushTri(mb, a, c, b, uvA, uvC, uvB, col, bIdx);
  }
}

function addWallRing(
  mb: MeshBuilder,
  ring: Pt2[],
  y0: number,
  y1: number,
  col: THREE.Color,
  bIdx: number,
  uScale: number,
  vScale: number,
  bays?: Array<[number, number]>,
  edgeMask?: (edge: number) => boolean,
  vStart = 0,
  /** what is drawn on it, for fronts; their corners are round */
  sheet?: Sheet
) {
  if (y1 - y0 < 0.05) return;
  let uAcc = 0;
  const n = ring.length;
  const bends = sheet ? bendsOf(ring, (e) => !edgeMask || edgeMask(e)) : null;
  const reach = sheet ? reachOf(ring) : null;
  for (let i = 0; i < n; i++) {
    const [cx1, cz1] = ring[i];
    const [cx2, cz2] = ring[(i + 1) % n];
    const segLen = Math.hypot(cx2 - cx1, cz2 - cz1);
    if (segLen < 0.02) continue;
    const [c0, c1] = [bends?.[i]?.cut ?? 0, bends?.[(i + 1) % n]?.cut ?? 0];
    const [ex, ez] = [(cx2 - cx1) / segLen, (cz2 - cz1) / segLen];
    const [x1, z1, x2, z2] = [cx1 + ex * c0, cz1 + ez * c0, cx2 - ex * c1, cz2 - ez * c1];
    const perMetre = bays ? bays[i][1] : 1 / uScale;
    const uAt = bays ? bays[i][0] : uAcc / uScale;
    const u0 = uAt + c0 * perMetre;
    const u1 = uAt + (segLen - c1) * perMetre;
    const v0 = vStart;
    const v1 = v0 + (y1 - y0) / vScale;
    uAcc += segLen;
    if (edgeMask && !edgeMask(i)) continue;

    const dx = (x2 - x1) / segLen;
    const dz = (z2 - z1) / segLen;
    const nx = dz;
    const nz = -dx;
    const shade = 0.92 + 0.08 * (nx * 0.55 - nz * 0.83);
    const faceCol = col.clone().multiplyScalar(shade);
    if (sheet && reach) {
      const [cols, , perUnit] = sheet.grid;
      mb.frame = perMetre ? frameOf([cx1, cz1], [cx2, cz2], 1 / (perMetre * cols), vScale / perUnit, -reach[i][0], segLen + reach[i][1]) : frameOf([cx1, cz1], [cx2, cz2], 3, vScale / perUnit, 0, -9);
      const bend = bends![(i + 1) % n];
      if (bend) {
        const { frame } = mb;
        addRound(bend, { mb, sheet, y0, y1, v0, vScale, u: u1, col }, bIdx);
        mb.frame = frame;
      }
    }

    for (const [a, b] of storeysOf(y0, y1)) {
      const [va, vb] = [v0 + ((a - y0) / (y1 - y0)) * (v1 - v0), v0 + ((b - y0) / (y1 - y0)) * (v1 - v0)];
      pushTri(mb, [x1, a, z1], [x1, b, z1], [x2, b, z2], [u0, va], [u0, vb], [u1, vb], faceCol, bIdx);
      pushTri(mb, [x1, a, z1], [x2, b, z2], [x2, a, z2], [u0, va], [u1, vb], [u1, va], faceCol, bIdx);
    }
    mb.frame = null;
  }
}

/** A wall from the pavement up in two parts: its foot takes up the slope of the street, the rest stays level. */
const storeysOf = (y0: number, y1: number): Array<[number, number]> => (y0 < PLINTH - 0.3 && y1 > PLINTH + 0.3 ? [[y0, PLINTH], [PLINTH, y1]] : [[y0, y1]]);

/** Twice the height of a storey on each edge: a run much higher than whole storeys has one more, all a little lower. */
function fitStoreys(ring: Pt2[], outline: OutlineEdge[], foot: number, vScale: number): number[] {
  const out: number[] = new Array(ring.length).fill(vScale);
  for (const run of straightRuns(ring)) {
    const tops = run.flatMap((e) => {
      const [p, q] = [ring[e], ring[(e + 1) % ring.length]];
      return outline[e].spans.map((s) => ({ h: Math.min(s.ya, s.yb) - foot, w: (s.b - s.a) * Math.hypot(q[0] - p[0], q[1] - p[1]) }));
    });
    const h = tops.reduce((best, t) => (t.w > best.w ? t : best), { h: 0, w: 0 }).h;
    const storeys = (h / vScale) * 2;
    const whole = Math.floor(storeys + 0.14);
    if (whole > 2 && storeys - whole > 0.4) for (const e of run) out[e] = (h * 2) / (whole + 1);
  }
  return out;
}

interface FeatureSite {
  /** clockwise */
  ring: Pt2[];
  idx: number;
  wallCol: THREE.Color;
  /** bottom of a storey, the pavement being 1 */
  yStorey: (storey: number) => number;
  yWallTop: number;
  /** top of the wall on one edge */
  yEaves: (edge: number) => number;
  foot: number;
  style: UpperStyle;
  /** window bay in metres, bays across the texture, height of the texture */
  grid: (style: UpperStyle) => [number, number, number];
  walls: Record<UpperStyle, MeshBuilder>;
  sheets: Record<UpperStyle, Sheet>;
  trim: MeshBuilder;
  roof: MeshBuilder;
  dome: MeshBuilder;
  finials: RoofPropPlacement[];
}

/** What bay windows and the like hide of the walls behind them: by edge, from storey to storey. */
function coversOf(site: Pick<FeatureSite, 'ring' | 'yStorey'>, f: FacadeFeature): Array<[number, Screen]> {
  if (f.type === 'gable' || f.type === 'balcony') return [];
  const { ring } = site;
  return ring.flatMap(([ax, az], e): Array<[number, Screen]> => {
    const [bx, bz] = ring[(e + 1) % ring.length], L = Math.hypot(bx - ax, bz - az);
    if (L < 0.5) return [];
    const s = ((f.at[0] - ax) * (bx - ax) + (f.at[1] - az) * (bz - az)) / L;
    const off = Math.abs((f.at[0] - ax) * (bz - az) - (f.at[1] - az) * (bx - ax)) / L;
    if (off > 2.5 || s < -f.w / 2 || s > L + f.w / 2) return [];
    return [[e, { a: s - f.w / 2, b: s + f.w / 2, y0: site.yStorey(f.from), y1: site.yStorey(f.to + 1) }]];
  });
}

/** Bay windows and corner turrets, gables and balconies named in facades.json. */
function addFacadeFeature(site: FeatureSite, f: FacadeFeature) {
  const { ring, idx, wallCol, yWallTop } = site;
  const n = ring.length;
  const [px, pz] = f.at;
  let edge = 0;
  let along = 0;
  let nearest = Infinity;
  ring.forEach(([ax, az], e) => {
    const [bx, bz] = ring[(e + 1) % n];
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 0.5) return;
    const s = Math.min(L, Math.max(0, ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / L));
    const d = Math.hypot(ax + ((bx - ax) * s) / L - px, az + ((bz - az) * s) / L - pz);
    if (d < nearest) [nearest, edge, along] = [d, e, s];
  });
  const [ax, az] = ring[edge];
  const [bx, bz] = ring[(edge + 1) % n];
  const L = Math.hypot(bx - ax, bz - az);
  const [dx, dz] = [(bx - ax) / L, (bz - az) / L];
  /** metres along the edge and out of the wall */
  const at = (s: number, out: number): Pt2 => [ax + dx * s + dz * out, az + dz * s - dx * out];
  const box = (s0: number, s1: number, o0: number, o1: number, y0: number, y1: number, col: THREE.Color) => {
    const r = [at(s0, o0), at(s0, o1), at(s1, o1), at(s1, o0)];
    addWallRing(site.trim, r, y0, y1, col, idx, 8, 8);
    triangulateFlatPolygon(site.trim, r, [], y1, col, idx);
    // The slab and the rail are seen from below. The posts bear on the slab.
    if (f.type === 'balcony' && (o0 === 0 || s1 - s0 > 0.08 + 1e-6)) {
      const bottom = ([x, z]: Pt2): [number, number, number] => [x, y0, z];
      const uv = ([x, z]: Pt2): Pt2 => [x / 6, z / 6];
      for (const i of [1, 2]) pushTri(site.trim, bottom(r[0]), bottom(r[i]), bottom(r[i + 1]), uv(r[0]), uv(r[i]), uv(r[i + 1]), col, idx);
    }
  };
  const s0 = along - f.w / 2;
  const s1 = along + f.w / 2;

  if (f.type === 'blank') {
    box(s0, s1, 0, 0.06, site.yStorey(f.from), Math.min(yWallTop, site.yStorey(f.to + 1)), wallCol);
    return;
  }
  if (f.type === 'balcony') {
    const iron = new THREE.Color('#4a4d4f');
    for (let storey = f.from; storey <= f.to; storey++) {
      const y = site.yStorey(storey);
      box(s0, s1, 0, 1.05, y - 0.1, y + 0.12, wallCol);
      box(s0, s1, 0.95, 1.03, y + 1.02, y + 1.12, iron);
      const posts = Math.max(2, Math.round(f.w / 0.5));
      for (let k = 0; k <= posts; k++) {
        const s = s0 + 0.04 + ((f.w - 0.08) * k) / posts;
        box(s - 0.04, s + 0.04, 0.95, 1.03, y + 0.12, y + 1.02, iron);
      }
      for (const s of [s0, s1 - 0.08]) box(s, s + 0.08, 0, 0.95, y + 1.02, y + 1.12, iron);
    }
    return;
  }

  if (f.type === 'gable') {
    const yEaves = site.yEaves(edge);
    const profile: Array<[number, number]> =
      f.shape === 'pointed'
        ? [[0, 0], [0.5, 1], [1, 0]]
        : f.shape === 'stepped'
          ? [[0, 0], [0, 0.34], [0.16, 0.34], [0.16, 0.67], [0.32, 0.67], [0.32, 1], [0.68, 1], [0.68, 0.67], [0.84, 0.67], [0.84, 0.34], [1, 0.34], [1, 0]]
          : [[0, 0], [0, 0.3], [0.12, 0.36], [0.2, 0.62], [0.32, 0.68], [0.38, 0.9], [0.5, 1], [0.62, 0.9], [0.68, 0.68], [0.8, 0.62], [0.88, 0.36], [1, 0.3], [1, 0]];
    const pt = ([u, v]: [number, number], out: number): [number, number, number] => {
      const [x, z] = at(s0 + u * f.w, out);
      return [x, yEaves + v * f.h, z];
    };
    const uv: [number, number] = [0, 0];
    const flat = earcut(profile.flat(), undefined, 2);
    for (let i = 0; i < flat.length; i += 3) {
      // clockwise as seen from the street
      const tri = [profile[flat[i]], profile[flat[i + 1]], profile[flat[i + 2]]];
      const [p, q, r] = tri;
      if ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0) tri.reverse();
      pushTri(site.trim, pt(tri[0], 0.12), pt(tri[1], 0.12), pt(tri[2], 0.12), uv, uv, uv, wallCol, idx);
      pushTri(site.trim, pt(tri[2], -0.5), pt(tri[1], -0.5), pt(tri[0], -0.5), uv, uv, uv, wallCol, idx);
    }
    const coping = wallCol.clone().multiplyScalar(1.07);
    for (let i = 0; i + 1 < profile.length; i++) {
      const [p, q] = [profile[i], profile[i + 1]];
      pushTri(site.trim, pt(p, 0.12), pt(p, -0.5), pt(q, -0.5), uv, uv, uv, coping, idx);
      pushTri(site.trim, pt(p, 0.12), pt(q, -0.5), pt(q, 0.12), uv, uv, uv, coping, idx);
    }
    if (f.h > 2.6) box(along - 0.55, along + 0.55, 0, 0.15, yEaves + f.h * 0.22, yEaves + f.h * 0.22 + 1.5, new THREE.Color('#4b5560'));
    return;
  }

  const corner = [edge, (edge + 1) % n].find((i) => Math.hypot(ring[i][0] - px, ring[i][1] - pz) < 2.5);
  let plan: Pt2[];
  if (corner !== undefined) {
    const [cx, cz] = ring[corner];
    const out = [corner, (corner + n - 1) % n].map((e) => {
      const [ex, ez] = [ring[(e + 1) % n][0] - ring[e][0], ring[(e + 1) % n][1] - ring[e][1]];
      const l = Math.hypot(ex, ez) || 1;
      return [ez / l, -ex / l];
    });
    const facing = Math.atan2(out[0][1] + out[1][1], out[0][0] + out[1][0]);
    const sides = f.square ? 4 : f.round ? 16 : 8;
    const r = f.square ? f.w * Math.SQRT1_2 : f.w / 2;
    const inward = f.square ? r - 0.2 : f.round ? r - 0.15 : r * 0.45;
    const [mx, mz] = [cx - Math.cos(facing) * inward, cz - Math.sin(facing) * inward];
    plan = ensureWinding(
      Array.from({ length: sides }, (_, k): Pt2 => {
        const a = facing + ((k + (f.square ? 0 : 0.5)) * 2 * Math.PI) / sides;
        return [mx + Math.cos(a) * r, mz + Math.sin(a) * r];
      }),
      true
    );
  } else {
    const depth = f.depth ?? 1.1;
    const splay = Math.min(depth * 0.6, f.w * 0.2);
    plan = [at(s0, -0.1), at(s0 + (depth > 0.5 ? splay : 0), depth), at(s1 - (depth > 0.5 ? splay : 0), depth), at(s1, -0.1)];
  }
  const style = f.win ?? site.style;
  const col = f.wall ? new THREE.Color(f.wall) : wallCol;
  const [bay, cols, height] = site.grid(style);
  const y0 = site.yStorey(f.from);
  const y1 = Math.abs(site.yStorey(f.to + 1) - yWallTop) < 0.2 ? yWallTop - 0.05 : site.yStorey(f.to + 1);
  const bays = plan.map((p, i): [number, number] => {
    const q = plan[(i + 1) % plan.length];
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    // a face too narrow for a window shows the pier between two of them
    return [0, l < 0.9 ? 0 : Math.max(1, Math.round(l / bay)) / l / cols];
  });
  addWallRing(site.walls[style], plan, y0, y1, col, idx, bay * cols, height, bays, corner === undefined ? (e) => e < 3 : undefined, (y0 - site.foot) / height, site.sheets[style]);
  if (f.depth !== undefined && f.depth <= 0.5) {
    triangulateFlatPolygon(site.trim, plan, [], y1, col, idx);
    return;
  }
  addCorniceRim(site.trim, plan, y0 + 0.1, col, idx, 0.18, 0.4);
  addCorniceRim(site.trim, plan, y1, col, idx, 0.25, 0.4);
  const roofCol = new THREE.Color(f.roof ?? '#7d858b');
  if (f.cap === 'cone') addPyramidalRoof(site.roof, plan, y1, y1 + f.w * 1.25, roofCol, idx, site.finials);
  else if (f.cap) addDomeOrOnionRoof(site.dome, plan, y1, f.w * (f.cap === 'onion' ? 1.1 : 0.62), f.cap === 'onion', roofCol, idx, site.finials);
  else triangulateFlatPolygon(site.roof, plan, [], y1, roofCol, idx);
}

/** Street-facing plinth zone of one edge, its texture axes aligned with the storefront grid. */
function addPlinthEdge(mb: MeshBuilder, ring: Pt2[], i: number, y0: number, y1: number, col: THREE.Color, bIdx: number, [c0, c1]: [number, number] = [0, 0], blind = false) {
  const [px1, pz1] = ring[i];
  const [px2, pz2] = ring[(i + 1) % ring.length];
  const L = Math.hypot(px2 - px1, pz2 - pz1);
  if (L < 0.02 || y1 - y0 < 0.05) return;
  const grid = axisLayout(L);
  const w = grid?.w ?? 3.2;
  const u0 = (grid ? (L - grid.margin) / grid.w : L / 3.2) - c0 / w;
  const u1 = (grid ? -grid.margin / grid.w : 0) + c1 / w;
  const [ex, ez] = [(px2 - px1) / L, (pz2 - pz1) / L];
  const [x1, z1, x2, z2] = [px1 + ex * c0, pz1 + ez * c0, px2 - ex * c1, pz2 - ez * c1];
  mb.frame = blind ? null : frameOf([px1, pz1], [px2, pz2], w, PLINTH_TEX_HEIGHT, 0, L);
  const nx = (z2 - z1) / L;
  const nz = -(x2 - x1) / L;
  const faceCol = col.clone().multiplyScalar(0.92 + 0.08 * (nx * 0.55 - nz * 0.83));
  /** without the windows above the shops the courses of the ashlar go on to the top */
  const [courses, repeat] = [4.02, 3.54];
  const parts = storeysOf(y0, y1).flatMap(([a, b]): Array<[number, number, number]> => {
    if (!blind || b <= courses) return [[a, b, 0]];
    const cuts = [a, ...[courses, courses + repeat].filter((y) => y > a && y < b), b];
    return cuts.slice(1).map((y, k) => [cuts[k], y, Math.max(0, Math.ceil((y - courses) / repeat - 1e-6)) * repeat]);
  });
  for (const [a, b, down] of parts) {
    const [v0, v1] = [(a - down) / PLINTH_TEX_HEIGHT, (b - down) / PLINTH_TEX_HEIGHT];
    pushTri(mb, [x1, a, z1], [x1, b, z1], [x2, b, z2], [u0, v0], [u0, v1], [u1, v1], faceCol, bIdx);
    pushTri(mb, [x1, a, z1], [x2, b, z2], [x2, a, z2], [u0, v0], [u1, v1], [u1, v0], faceCol, bIdx);
  }
  // behind the joint with the storeys above, whose edge is cut and so bends a hair's breadth differently
  const [bx1, bz1, bx2, bz2] = [x1 - nx * 0.012, z1 - nz * 0.012, x2 - nx * 0.012, z2 - nz * 0.012];
  const [low, high, v] = [y1 - 0.05, y1 + 0.05, (blind ? 0.7 : y1 - 0.02) / PLINTH_TEX_HEIGHT];
  pushTri(mb, [bx1, low, bz1], [bx1, high, bz1], [bx2, high, bz2], [u0, v], [u0, v], [u1, v], faceCol, bIdx);
  pushTri(mb, [bx1, low, bz1], [bx2, high, bz2], [bx2, low, bz2], [u0, v], [u1, v], [u1, v], faceCol, bIdx);
  mb.frame = null;
}

/**
 * Adds a sculpted 3D projecting eaves cornice rim around the top of a building's walls,
 * casting crisp shadow lines beneath the roof just like real Viennese Ringstraße & Altbau facades!
 */
function addCorniceRim(
  mb: MeshBuilder,
  outer: Pt2[],
  yTop: number,
  col: THREE.Color,
  bIdx: number,
  outset = 0.36,
  height = 0.64
) {
  const expanded = offsetPolygon(outer, -outset, false);
  if (!expanded) return;
  const yBot = yTop - height;
  const rimCol = col.clone().multiplyScalar(1.07);
  const underCol = col.clone().multiplyScalar(0.76);

  // Outer vertical fascia of the cornice
  addWallRing(mb, expanded, yBot, yTop, rimCol, bIdx, 10, 10);

  // Top horizontal ledge + underside soffit connecting expanded -> outer
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const [ox1, oz1] = outer[i];
    const [ox2, oz2] = outer[j];
    const [ex1, ez1] = expanded[i];
    const [ex2, ez2] = expanded[j];
    pushUpwardTri(mb, [ex1, yTop, ez1], [ex2, yTop, ez2], [ox2, yTop, oz2], [0, 0], [1, 0], [1, 1], rimCol, bIdx);
    pushUpwardTri(mb, [ex1, yTop, ez1], [ox2, yTop, oz2], [ox1, yTop, oz1], [0, 0], [1, 1], [0, 1], rimCol, bIdx);
    pushDownwardTri(mb, [ox1, yBot, oz1], [ox2, yBot, oz2], [ex2, yBot, ez2], [0, 0], [1, 0], [1, 1], underCol, bIdx);
    pushDownwardTri(mb, [ox1, yBot, oz1], [ex2, yBot, ez2], [ex1, yBot, ez1], [0, 0], [1, 1], [0, 1], underCol, bIdx);
  }
}

function triangulateFlatPolygon(
  mb: MeshBuilder,
  outer: Pt2[],
  holes: Pt2[][],
  y: number,
  col: THREE.Color,
  bIdx: number,
  uvScale = 6.0,
  underside = false
) {
  const flat: number[] = [];
  const holeIndices: number[] = [];
  for (const [x, z] of outer) flat.push(x, z);
  for (const h of holes) {
    holeIndices.push(flat.length / 2);
    for (const [x, z] of h) flat.push(x, z);
  }
  const indices = earcut(flat, holeIndices.length ? holeIndices : undefined, 2);
  const emit = underside ? pushDownwardTri : pushUpwardTri;
  for (let i = 0; i < indices.length; i += 3) {
    const i0 = indices[i] * 2;
    const i1 = indices[i + 1] * 2;
    const i2 = indices[i + 2] * 2;
    const x0 = flat[i0],
      z0 = flat[i0 + 1];
    const x1 = flat[i1],
      z1 = flat[i1 + 1];
    const x2 = flat[i2],
      z2 = flat[i2 + 1];
    emit(
      mb,
      [x0, y, z0],
      [x1, y, z1],
      [x2, y, z2],
      [x0 / uvScale, z0 / uvScale],
      [x1 / uvScale, z1 / uvScale],
      [x2 / uvScale, z2 / uvScale],
      col,
      bIdx
    );
  }
}

function computeOBB(ring: Pt2[]) {
  let bestAngle = 0;
  let bestEdgeLen = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, z1] = ring[i];
    const [x2, z2] = ring[(i + 1) % ring.length];
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len > bestEdgeLen) {
      bestEdgeLen = len;
      bestAngle = Math.atan2(z2 - z1, x2 - x1);
    }
  }
  const cos = Math.cos(bestAngle);
  const sin = Math.sin(bestAngle);
  let minU = Infinity,
    maxU = -Infinity,
    minV = Infinity,
    maxV = -Infinity;
  for (const [x, z] of ring) {
    const u = x * cos + z * sin;
    const v = -x * sin + z * cos;
    if (u < minU) minU = u;
    if (u > maxU) maxU = u;
    if (v < minV) minV = v;
    if (v > maxV) maxV = v;
  }
  const spanU = maxU - minU;
  const spanV = maxV - minV;
  const midU = (minU + maxU) * 0.5;
  const midV = (minV + maxV) * 0.5;
  const cx = midU * cos - midV * sin;
  const cz = midU * sin + midV * cos;

  if (spanV > spanU) {
    const angle2 = bestAngle + Math.PI * 0.5;
    return {
      angle: angle2,
      cos: Math.cos(angle2),
      sin: Math.sin(angle2),
      halfLong: spanV * 0.5,
      halfShort: spanU * 0.5,
      cx,
      cz,
    };
  }
  return { angle: bestAngle, cos, sin, halfLong: spanU * 0.5, halfShort: spanV * 0.5, cx, cz };
}

interface RoofPropPlacement {
  x: number;
  y: number;
  z: number;
  angle: number;
  scale: number;
  pitch?: number;
  /** of the roof it stands on */
  color?: THREE.Color;
}

function addPyramidalRoof(
  mb: MeshBuilder,
  outer: Pt2[],
  yBase: number,
  yApex: number,
  col: THREE.Color,
  bIdx: number,
  finials: RoofPropPlacement[]
) {
  let cx = 0,
    cz = 0;
  for (const [x, z] of outer) {
    cx += x;
    cz += z;
  }
  cx /= outer.length;
  cz /= outer.length;
  const apex: [number, number, number] = [cx, yApex, cz];

  for (let i = 0; i < outer.length; i++) {
    const [x1, z1] = outer[i];
    const [x2, z2] = outer[(i + 1) % outer.length];
    const segLen = Math.hypot(x2 - x1, z2 - z1);
    pushUpwardTri(
      mb,
      [x1, yBase, z1],
      [x2, yBase, z2],
      apex,
      [0, 0],
      [segLen / 5, 0],
      [segLen / 10, (yApex - yBase) / 5],
      col,
      bIdx
    );
  }
  if (yApex - yBase >= 12) {
    finials.push({ x: cx, y: yApex, z: cz, angle: 0, scale: Math.min(2.2, (yApex - yBase) / 22) });
  }
}

function addDomeOrOnionRoof(
  mb: MeshBuilder,
  outer: Pt2[],
  yBase: number,
  roofH: number,
  isOnion: boolean,
  col: THREE.Color,
  bIdx: number,
  finials: RoofPropPlacement[]
) {
  const obb = computeOBB(outer);
  const rx = Math.max(1.5, obb.halfLong * 0.96);
  const rz = Math.max(1.5, obb.halfShort * 0.96);
  const rings = isOnion ? 20 : 14;
  const segs = 40;
  // whole sheets around the rim
  const across = Math.max(1, Math.round((Math.PI * (rx + rz)) / ROOF_SPAN.seam)) / segs;
  const up = (Math.max(rx, roofH) * 1.4) / rings / ROOF_SPAN.seam;

  triangulateFlatPolygon(mb, outer, [], yBase, col.clone().multiplyScalar(0.84), bIdx);

  const profile: Array<{ r: number; y: number }> = [];
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    if (isOnion) {
      const bulge =
        t < 0.45 ? Math.sin((t / 0.45) * Math.PI * 0.55) * 1.08 : Math.pow(1 - (t - 0.45) / 0.55, 1.8) * 1.02;
      profile.push({ r: Math.max(0.01, t === 0 ? 0.92 : bulge), y: yBase + t * roofH });
    } else {
      const ang = t * Math.PI * 0.5;
      profile.push({ r: Math.cos(ang), y: yBase + Math.sin(ang) * roofH });
    }
  }

  for (let j = 0; j < rings; j++) {
    const p0 = profile[j];
    const p1 = profile[j + 1];
    for (let s = 0; s < segs; s++) {
      const a0 = (s / segs) * Math.PI * 2;
      const a1 = ((s + 1) / segs) * Math.PI * 2;
      const toWorld = (rFrac: number, ang: number, y: number): [number, number, number] => {
        const lu = Math.cos(ang) * rx * rFrac;
        const lv = Math.sin(ang) * rz * rFrac;
        return [obb.cx + lu * obb.cos - lv * obb.sin, y, obb.cz + lu * obb.sin + lv * obb.cos];
      };
      const v00 = toWorld(p0.r, a0, p0.y);
      const v10 = toWorld(p0.r, a1, p0.y);
      const v11 = toWorld(p1.r, a1, p1.y);
      const v01 = toWorld(p1.r, a0, p1.y);

      const ringCol = col.clone().multiplyScalar(0.91 + 0.14 * (j / rings));
      pushTri(
        mb,
        v00,
        v01,
        v11,
        [s * across, j * up],
        [s * across, (j + 1) * up],
        [(s + 1) * across, (j + 1) * up],
        ringCol,
        bIdx
      );
      pushTri(
        mb,
        v00,
        v11,
        v10,
        [s * across, j * up],
        [(s + 1) * across, (j + 1) * up],
        [(s + 1) * across, j * up],
        ringCol,
        bIdx
      );
    }
  }

  finials.push({
    x: obb.cx,
    y: yBase + roofH,
    z: obb.cz,
    angle: 0,
    scale: Math.min(1.6, Math.max(0.7, Math.min(rx, rz) / 7)),
  });
}

/**
 * Sutherland-Hodgman clip of a 2D polygon against half-plane:
 *   keepPositive=true  -> keeps points where (x*nx + z*nz - offset) >= 0
 *   keepPositive=false -> keeps points where (x*nx + z*nz - offset) <= 0
 */
function clipPolygonHalfPlane(
  poly: Pt2[],
  nx: number,
  nz: number,
  offset: number,
  keepPositive: boolean
): Pt2[] {
  const out: Pt2[] = [];
  const n = poly.length;
  if (n < 3) return out;
  const sign = keepPositive ? 1 : -1;
  const evalPt = (p: Pt2) => (p[0] * nx + p[1] * nz - offset) * sign;

  for (let i = 0; i < n; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % n];
    const da = evalPt(a);
    const db = evalPt(b);
    const inA = da >= -1e-6;
    const inB = db >= -1e-6;

    if (inA && inB) {
      out.push(b);
    } else if (inA && !inB) {
      const t = da / (da - db || 1e-12);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    } else if (!inA && inB) {
      const t = da / (da - db || 1e-12);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      out.push(b);
    }
  }
  const cleaned: Pt2[] = [];
  for (const p of out) {
    const prev = cleaned[cleaned.length - 1];
    if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.02) {
      cleaned.push(p);
    }
  }
  if (
    cleaned.length >= 2 &&
    Math.hypot(cleaned[0][0] - cleaned[cleaned.length - 1][0], cleaned[0][1] - cleaned[cleaned.length - 1][1]) < 0.02
  ) {
    cleaned.pop();
  }
  return cleaned;
}

/**
 * Emits an outward-facing variable-height wall strip along a clockwise XZ edge (p1 -> p2),
 * cleanly handling triangular gable wedges where one endpoint has height 0!
 */
function addSlopedWallEdge(
  wallMb: MeshBuilder,
  p1: Pt2,
  p2: Pt2,
  yBase: number,
  y1: number,
  y2: number,
  wallCol: THREE.Color,
  bIdx: number
) {
  const h1 = y1 - yBase;
  const h2 = y2 - yBase;
  if (h1 < 0.04 && h2 < 0.04) return;
  const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  if (segLen < 0.02) return;

  const dx = (p2[0] - p1[0]) / segLen;
  const dz = (p2[1] - p1[1]) / segLen;
  const shade = 0.92 + 0.08 * (dz * 0.55 + dx * 0.83);
  const col = wallCol.clone().multiplyScalar(shade);

  const a0: [number, number, number] = [p1[0], yBase, p1[1]];
  const a1: [number, number, number] = [p1[0], y1, p1[1]];
  const b1: [number, number, number] = [p2[0], y2, p2[1]];
  const b0: [number, number, number] = [p2[0], yBase, p2[1]];

  const u1 = segLen / 9.2;
  const v1 = h1 / 8.8;
  const v2 = h2 / 8.8;

  if (h1 >= 0.04) {
    pushTri(wallMb, a0, a1, b1, [0, 0], [0, v1], [u1, v2], col, bIdx);
  }
  if (h2 >= 0.04) {
    pushTri(wallMb, a0, b1, b0, [0, 0], [u1, v2], [u1, 0], col, bIdx);
  }
}

/**
 * True 2-Tier French/Viennese Mansard Roof:
 * - Steep lower slate/copper skirt with crisp standing-seam texture + dormer windows
 * - Mid-mansard horizontal cornice molding
 * - Gentle upper crown converging to top deck + rooftop chimneys & skylights
 */
function addTwoTierMansardRoof(
  mansardSkirtMb: MeshBuilder,
  corniceMb: MeshBuilder,
  outer: Pt2[],
  holes: Pt2[][],
  yBase: number,
  roofH: number,
  mansardCol: THREE.Color,
  trimCol: THREE.Color,
  bIdx: number,
  chimneys: RoofPropPlacement[],
  dormers: RoofPropPlacement[],
  skylights: RoofPropPlacement[],
  allowProps: boolean
): boolean {
  const inset1 = Math.min(1.05, Math.max(0.45, roofH * 0.22));
  const midRing = insetEaves(outer, inset1);
  if (!midRing) return false;

  const yMid = yBase + roofH * 0.66;
  const yTop = yBase + roofH;
  const inset2 = Math.min(2.8, Math.max(1.1, roofH * 0.45));
  const topRing = holes.length === 0 ? offsetPolygon(midRing, inset2, true) : offsetPolygon(midRing, Math.min(1.5, inset2), true);

  const uvScale = ROOF_SPAN.seam;

  // Tier 1: Steep standing-seam slate/copper lower mansard skirt!
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const [x1, z1] = outer[i];
    const [x2, z2] = outer[j];
    const [mx1, mz1] = midRing[i];
    const [mx2, mz2] = midRing[j];
    const len = Math.hypot(x2 - x1, z2 - z1);

    const dx = (x2 - x1) / (len || 1);
    const dz = (z2 - z1) / (len || 1);
    const pan = (x: number, z: number): Pt2 => [
      ((x - x1) * dx + (z - z1) * dz) / uvScale,
      Math.hypot((x - x1) * dz - (z - z1) * dx, yMid - yBase) / uvScale,
    ];
    const nx = dz;
    const nz = -dx;
    const shade = 0.89 + 0.11 * (nx * 0.55 - nz * 0.83);
    const sCol = mansardCol.clone().multiplyScalar(shade);

    pushUpwardTri(
      mansardSkirtMb,
      [x1, yBase, z1],
      [x2, yBase, z2],
      [mx2, yMid, mz2],
      [0, 0],
      [len / uvScale, 0],
      pan(mx2, mz2),
      sCol,
      bIdx
    );
    pushUpwardTri(
      mansardSkirtMb,
      [x1, yBase, z1],
      [mx2, yMid, mz2],
      [mx1, yMid, mz1],
      [0, 0],
      pan(mx2, mz2),
      pan(mx1, mz1),
      sCol,
      bIdx
    );

    // Crisp Mansard Dormers (Gauben) nestled cleanly on the steep lower skirt!
    if (allowProps && len >= 9.0) {
      const count = len >= 22 ? 2 : 1;
      const faceAngle = Math.atan2(nx, nz);
      for (let k = 0; k < count; k++) {
        const t = (k + 1) / (count + 1);
        const bx = x1 + (x2 - x1) * t;
        const bz = z1 + (z2 - z1) * t;
        const tx = mx1 + (mx2 - mx1) * t;
        const tz = mz1 + (mz2 - mz1) * t;
        const px = bx * 0.58 + tx * 0.42;
        const pz = bz * 0.58 + tz * 0.42;
        dormers.push({
          x: px,
          y: yBase + (yMid - yBase) * 0.42,
          z: pz,
          angle: faceAngle,
          scale: 0.92,
        });
      }
    }
  }

  // Crisp projecting mid-mansard zinc/stone cornice molding at yMid!
  addCorniceRim(corniceMb, midRing, yMid + 0.12, trimCol, bIdx, 0.18, 0.24);

  // Tier 2: Gentle upper crown deck!
  const crownCol = mansardCol.clone().multiplyScalar(1.07);
  if (topRing) {
    for (let i = 0; i < midRing.length; i++) {
      const j = (i + 1) % midRing.length;
      const [mx1, mz1] = midRing[i];
      const [mx2, mz2] = midRing[j];
      const [tx1, tz1] = topRing[i];
      const [tx2, tz2] = topRing[j];
      const len = Math.hypot(mx2 - mx1, mz2 - mz1);

      const dx = (mx2 - mx1) / (len || 1);
      const dz = (mz2 - mz1) / (len || 1);
      const pan = (x: number, z: number): Pt2 => [
        ((x - mx1) * dx + (z - mz1) * dz) / uvScale,
        Math.hypot((x - mx1) * dz - (z - mz1) * dx, yTop - yMid) / uvScale,
      ];
      const nx = dz;
      const nz = -dx;
      const shade = 0.93 + 0.08 * (nx * 0.55 - nz * 0.83);
      const c2 = crownCol.clone().multiplyScalar(shade);

      pushUpwardTri(
        mansardSkirtMb,
        [mx1, yMid, mz1],
        [mx2, yMid, mz2],
        [tx2, yTop, tz2],
        [0, 0],
        [len / uvScale, 0],
        pan(tx2, tz2),
        c2,
        bIdx
      );
      pushUpwardTri(
        mansardSkirtMb,
        [mx1, yMid, mz1],
        [tx2, yTop, tz2],
        [tx1, yTop, tz1],
        [0, 0],
        pan(tx2, tz2),
        pan(tx1, tz1),
        c2,
        bIdx
      );
    }
    triangulateFlatPolygon(mansardSkirtMb, topRing, holes, yTop, crownCol.clone().multiplyScalar(0.96), bIdx, uvScale);
  } else {
    triangulateFlatPolygon(mansardSkirtMb, midRing, holes, yMid, crownCol, bIdx, uvScale);
  }

  for (const h of holes) {
    addWallRing(mansardSkirtMb, h, yBase, topRing ? yTop : yMid, mansardCol.clone().multiplyScalar(0.84), bIdx, uvScale, uvScale);
  }

  if (allowProps && topRing && topRing.length >= 3) {
    const obb = computeOBB(topRing);
    if (obb.halfLong > 5.5) {
      chimneys.push({
        x: obb.cx + obb.cos * obb.halfLong * 0.28,
        y: yTop,
        z: obb.cz + obb.sin * obb.halfLong * 0.28,
        angle: obb.angle,
        scale: 1.0,
      });
      if (obb.halfShort > 3.5 && pointInRing(obb.cx - obb.cos * 2.5, obb.cz - obb.sin * 2.5, topRing)) {
        skylights.push({
          x: obb.cx - obb.cos * 2.5,
          y: yTop + 0.14,
          z: obb.cz - obb.sin * 2.5,
          angle: obb.angle,
          scale: 1.0,
          pitch: 0.0,
        });
      }
    }
  }

  return true;
}

function addPitchedRoof(
  roofMb: MeshBuilder,
  wallMb: MeshBuilder,
  outer: Pt2[],
  holes: Pt2[][],
  yBase: number,
  roofH: number,
  shape: string,
  orient: string,
  roofDir: number | null,
  roofCol: THREE.Color,
  wallCol: THREE.Color,
  bIdx: number,
  uvScale: number,
  chimneys: RoofPropPlacement[],
  dormers: RoofPropPlacement[],
  skylights: RoofPropPlacement[],
  allowProps: boolean
) {
  const yTop = yBase + roofH;

  if (holes.length > 0) {
    const insetDist = Math.min(2.8, roofH * 0.65);
    const insetOuter = insetEaves(outer, insetDist);
    if (!insetOuter) {
      triangulateFlatPolygon(roofMb, outer, holes, yBase + roofH * 0.35, roofCol, bIdx, uvScale);
      addWallRing(roofMb, outer, yBase, yBase + roofH * 0.35, roofCol.clone().multiplyScalar(0.88), bIdx, uvScale, uvScale);
      for (const h of holes) {
        addWallRing(roofMb, h, yBase, yBase + roofH * 0.35, roofCol.clone().multiplyScalar(0.84), bIdx, uvScale, uvScale);
      }
      return;
    }
    for (let i = 0; i < outer.length; i++) {
      const iNext = (i + 1) % outer.length;
      const [x1, z1] = outer[i];
      const [x2, z2] = outer[iNext];
      const [ix1, iz1] = insetOuter[i];
      const [ix2, iz2] = insetOuter[iNext];
      const len = Math.hypot(x2 - x1, z2 - z1);
      const dx = (x2 - x1) / (len || 1);
      const dz = (z2 - z1) / (len || 1);
      const nx = dz;
      const nz = -dx;
      const sCol = roofCol.clone().multiplyScalar(0.92 + 0.08 * (nx * 0.55 - nz * 0.83));
      pushUpwardTri(roofMb, [x1, yBase, z1], [x2, yBase, z2], [ix2, yTop, iz2], [0, 0], [len / uvScale, 0], [len / uvScale, roofH / uvScale], sCol, bIdx);
      pushUpwardTri(roofMb, [x1, yBase, z1], [ix2, yTop, iz2], [ix1, yTop, iz1], [0, 0], [len / uvScale, roofH / uvScale], [0, roofH / uvScale], sCol, bIdx);

      if (allowProps && len > 11.5) {
        const mx = (x1 + x2 + ix1 + ix2) * 0.25;
        const mz = (z1 + z2 + iz1 + iz2) * 0.25;
        const faceAngle = Math.atan2(nx, nz);
        if ((i + bIdx) % 2 === 0) {
          dormers.push({ x: mx, y: (yBase + yTop) * 0.5, z: mz, angle: faceAngle, scale: 0.98 });
        } else if (len > 13.5 && (i + bIdx) % 3 === 1) {
          const horiz = Math.max(0.5, Math.hypot((ix1 + ix2 - x1 - x2) * 0.5, (iz1 + iz2 - z1 - z2) * 0.5));
          skylights.push({
            x: mx,
            y: (yBase + yTop) * 0.5 + 0.14,
            z: mz,
            angle: faceAngle,
            scale: 0.92,
            pitch: Math.atan2(roofH, horiz),
          });
        }
        if (len > 17 && i % 2 === 0) {
          chimneys.push({ x: (ix1 + ix2) * 0.5, y: yTop, z: (iz1 + iz2) * 0.5, angle: faceAngle, scale: 1.0 });
        }
      }
    }
    triangulateFlatPolygon(roofMb, insetOuter, holes, yTop, roofCol.clone().multiplyScalar(0.95), bIdx, uvScale);
    for (const h of holes) {
      addWallRing(roofMb, h, yBase, yTop, roofCol.clone().multiplyScalar(0.85), bIdx, uvScale, uvScale);
    }
    return;
  }

  const obb = computeOBB(outer);

  // =========================================================================
  // 1. EXACT OSM S3DB SKILLION ROOF (uses roof:direction compass bearing!)
  // =========================================================================
  if (shape === 'skillion') {
    let sx: number, sz: number;
    if (roofDir !== null) {
      const rad = THREE.MathUtils.degToRad(roofDir);
      sx = Math.sin(rad);
      sz = -Math.cos(rad);
    } else {
      sx = -obb.sin;
      sz = obb.cos;
    }
    const rx = -sz;
    const rz = sx;

    let sMin = Infinity,
      sMax = -Infinity;
    for (const [x, z] of outer) {
      const s = x * sx + z * sz;
      if (s < sMin) sMin = s;
      if (s > sMax) sMax = s;
    }
    const span = Math.max(0.5, sMax - sMin);
    const slopeFactor = Math.hypot(span, roofH) / span;

    const ys = outer.map(([x, z]) => {
      const s = x * sx + z * sz;
      return yBase + roofH * Math.max(0, Math.min(1, (sMax - s) / span));
    });

    const flat: number[] = [];
    for (const [x, z] of outer) flat.push(x, z);
    const indices = earcut(flat, undefined, 2);
    const shade = 0.91 + 0.09 * (sx * 0.55 - sz * 0.83);
    const sCol = roofCol.clone().multiplyScalar(shade);

    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i],
        b = indices[i + 1],
        c = indices[i + 2];
      const uvFor = (k: number): [number, number] => {
        const [px, pz] = outer[k];
        return [(px * rx + pz * rz) / uvScale, ((px * sx + pz * sz - sMin) * slopeFactor) / uvScale];
      };
      pushUpwardTri(
        roofMb,
        [outer[a][0], ys[a], outer[a][1]],
        [outer[b][0], ys[b], outer[b][1]],
        [outer[c][0], ys[c], outer[c][1]],
        uvFor(a),
        uvFor(b),
        uvFor(c),
        sCol,
        bIdx
      );
    }

    for (let i = 0; i < outer.length; i++) {
      const j = (i + 1) % outer.length;
      addSlopedWallEdge(wallMb, outer[i], outer[j], yBase, ys[i], ys[j], wallCol, bIdx);
    }
    return;
  }

  // =========================================================================
  // 2. EXACT GENERAL GABLED ROOF FOR ANY N-VERTEX POLYGON (Sutherland-Hodgman!)
  // =========================================================================
  if (shape === 'gabled' || shape === 'gambrel' || shape === 'double_saltbox') {
    let nx: number, nz: number;
    if (roofDir !== null) {
      const rad = THREE.MathUtils.degToRad(roofDir);
      nx = Math.sin(rad);
      nz = -Math.cos(rad);
    } else if (orient === 'across') {
      nx = obb.cos;
      nz = obb.sin;
    } else {
      nx = -obb.sin;
      nz = obb.cos;
    }
    const rx = -nz;
    const rz = nx;

    let vMin = Infinity,
      vMax = -Infinity;
    for (const [x, z] of outer) {
      const v = x * nx + z * nz;
      if (v < vMin) vMin = v;
      if (v > vMax) vMax = v;
    }
    const vMid = (vMin + vMax) * 0.5;
    const halfW = Math.max(0.5, (vMax - vMin) * 0.5);
    const slopeFactor = Math.hypot(halfW, roofH) / halfW;

    const roofY = (p: Pt2) => {
      const d = Math.abs(p[0] * nx + p[1] * nz - vMid);
      return yBase + roofH * Math.max(0, 1.0 - d / halfW);
    };

    const posHalf = clipPolygonHalfPlane(outer, nx, nz, vMid, true);
    const negHalf = clipPolygonHalfPlane(outer, nx, nz, vMid, false);

    const emitSlope = (poly: Pt2[], sideSign: number) => {
      if (poly.length < 3) return;
      const flat: number[] = [];
      for (const [x, z] of poly) flat.push(x, z);
      const indices = earcut(flat, undefined, 2);
      const shade = 0.9 + 0.1 * (nx * sideSign * 0.55 - nz * sideSign * 0.83);
      const sCol = roofCol.clone().multiplyScalar(shade);

      for (let i = 0; i < indices.length; i += 3) {
        const a = indices[i],
          b = indices[i + 1],
          c = indices[i + 2];
        const pa = poly[a],
          pb = poly[b],
          pc = poly[c];
        const uvFor = (p: Pt2): [number, number] => [
          (p[0] * rx + p[1] * rz) / uvScale,
          (Math.abs(p[0] * nx + p[1] * nz - vMid) * slopeFactor) / uvScale,
        ];
        pushUpwardTri(
          roofMb,
          [pa[0], roofY(pa), pa[1]],
          [pb[0], roofY(pb), pb[1]],
          [pc[0], roofY(pc), pc[1]],
          uvFor(pa),
          uvFor(pb),
          uvFor(pc),
          sCol,
          bIdx
        );
      }
    };

    emitSlope(posHalf, 1);
    emitSlope(negHalf, -1);

    for (let i = 0; i < outer.length; i++) {
      const p1 = outer[i];
      const p2 = outer[(i + 1) % outer.length];
      const d1 = p1[0] * nx + p1[1] * nz - vMid;
      const d2 = p2[0] * nx + p2[1] * nz - vMid;
      if (d1 * d2 < -1e-4) {
        const t = d1 / (d1 - d2);
        const mid: Pt2 = [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t];
        addSlopedWallEdge(wallMb, p1, mid, yBase, roofY(p1), yTop, wallCol, bIdx);
        addSlopedWallEdge(wallMb, mid, p2, yBase, yTop, roofY(p2), wallCol, bIdx);
      } else {
        addSlopedWallEdge(wallMb, p1, p2, yBase, roofY(p1), roofY(p2), wallCol, bIdx);
      }
    }

    if (allowProps && obb.halfLong > 5.5) {
      chimneys.push({
        x: obb.cx + obb.halfLong * 0.28 * rx,
        y: yTop - 0.25,
        z: obb.cz + obb.halfLong * 0.28 * rz,
        angle: obb.angle,
        scale: 1.0,
      });
      // Add a crisp pitched skylight on one slope of gabled roofs
      const skX = obb.cx + nx * (halfW * 0.45) - rx * (obb.halfLong * 0.15);
      const skZ = obb.cz + nz * (halfW * 0.45) - rz * (obb.halfLong * 0.15);
      if (halfW > 3.2 && pointInRing(skX, skZ, outer)) {
        skylights.push({
          x: skX,
          y: roofY([skX, skZ]) + 0.14,
          z: skZ,
          angle: Math.atan2(nx, nz),
          scale: 0.9,
          pitch: Math.atan2(roofH, halfW),
        });
      }
    }
    return;
  }

  // =========================================================================
  // 3. CRISP SHARP-RIDGE HIPPED ROOFS
  // =========================================================================
  const across = orient === 'across';
  const cos = across ? -obb.sin : obb.cos;
  const sin = across ? obb.cos : obb.sin;
  const halfL = across ? obb.halfShort : obb.halfLong;
  const halfW = across ? obb.halfLong : obb.halfShort;

  const targetInset = Math.min(halfW * 0.72, Math.max(2.2, roofH * 0.95));

  let topRing: Pt2[] | null = insetEaves(outer, targetInset);
  if (!topRing) {
    topRing = insetEaves(outer, Math.min(3.0, halfW * 0.45));
  }
  if (!topRing) {
    const candidate: Pt2[] = outer.map(([x, z]) => {
      const lu = (x - obb.cx) * cos + (z - obb.cz) * sin;
      const lv = -(x - obb.cx) * sin + (z - obb.cz) * cos;
      const nu = lu * 0.72;
      const nv = lv * 0.22;
      return [obb.cx + nu * cos - nv * sin, obb.cz + nu * sin + nv * cos];
    });
    if (candidate.every(([px, pz]) => pointInRing(px, pz, outer))) {
      topRing = candidate;
    }
  }

  if (!topRing) {
    const slabTop = yBase + Math.min(2.2, roofH * 0.5);
    addWallRing(roofMb, outer, yBase, slabTop, roofCol.clone().multiplyScalar(0.88), bIdx, uvScale, uvScale);
    triangulateFlatPolygon(roofMb, outer, [], slabTop, roofCol, bIdx, uvScale);
    return;
  }

  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length;
    const [x1, z1] = outer[i];
    const [x2, z2] = outer[j];
    const [tx1, tz1] = topRing[i];
    const [tx2, tz2] = topRing[j];
    const len = Math.hypot(x2 - x1, z2 - z1);
    const horiz = Math.max(0.5, Math.hypot((tx1 + tx2 - x1 - x2) * 0.5, (tz1 + tz2 - z1 - z2) * 0.5));
    const slope = Math.hypot(horiz, roofH);

    const dx = (x2 - x1) / (len || 1);
    const dz = (z2 - z1) / (len || 1);
    const nx = dz;
    const nz = -dx;
    const shade = 0.91 + 0.09 * (nx * 0.55 - nz * 0.83);
    const sCol = roofCol.clone().multiplyScalar(shade);

    pushUpwardTri(roofMb, [x1, yBase, z1], [x2, yBase, z2], [tx2, yTop, tz2], [0, 0], [len / uvScale, 0], [len / uvScale, slope / uvScale], sCol, bIdx);
    pushUpwardTri(roofMb, [x1, yBase, z1], [tx2, yTop, tz2], [tx1, yTop, tz1], [0, 0], [len / uvScale, slope / uvScale], [0, slope / uvScale], sCol, bIdx);

    if (allowProps && len > 11.5) {
      const mx = (x1 + x2 + tx1 + tx2) * 0.25;
      const mz = (z1 + z2 + tz1 + tz2) * 0.25;
      const faceAngle = Math.atan2(nx, nz);
      if ((i + bIdx) % 2 === 0) {
        dormers.push({ x: mx, y: (yBase + yTop) * 0.5, z: mz, angle: faceAngle, scale: 0.95 });
      } else if (len > 12.5 && (i + bIdx) % 3 === 1) {
        skylights.push({
          x: mx,
          y: (yBase + yTop) * 0.5 + 0.14,
          z: mz,
          angle: faceAngle,
          scale: 0.9,
          pitch: Math.atan2(roofH, horiz),
        });
      }
    }
  }
  triangulateFlatPolygon(roofMb, topRing, [], yTop, roofCol.clone().multiplyScalar(0.95), bIdx, uvScale);

  if (allowProps && topRing.length >= 3 && halfL > 6.2) {
    const [cx0, cz0] = topRing[0];
    const [cx1, cz1] = topRing[Math.floor(topRing.length / 2)];
    chimneys.push({ x: (cx0 + cx1) * 0.5, y: yTop, z: (cz0 + cz1) * 0.5, angle: obb.angle, scale: 1.0 });
  }
}

/** texture offsets: storeys without mouldings, and wall without windows */
const PLAIN = PLAIN_STOREY / 2;
const BLANK = BLANK_STOREY / 2;

type WallCorner = [t: number, y: number];

/** convex piece of wall with windows only between the heights of `band` */
function pushBanded(
  mb: MeshBuilder,
  corners: WallCorner[],
  place: (t: number, y: number) => [number, number, number],
  uv: (t: number, y: number) => [number, number],
  [low, high]: [number, number],
  col: THREE.Color,
  bIdx: number
) {
  const clip = (poly: WallCorner[], y: number, sign: number) =>
    poly.flatMap((p, i): WallCorner[] => {
      const q = poly[(i + 1) % poly.length];
      const [a, b] = [(p[1] - y) * sign, (q[1] - y) * sign];
      const cross: WallCorner[] = a * b < 0 ? [[p[0] + ((q[0] - p[0]) * a) / (a - b), y]] : [];
      return a >= 0 ? [p, ...cross] : cross;
    });
  const emit = (poly: WallCorner[], shift: number) => {
    for (let i = 1; i + 1 < poly.length; i++) {
      const [a, b, c] = [poly[0], poly[i], poly[i + 1]].map(([t, y]) => ({ at: place(t, y), uv: uv(t, y) }));
      pushTri(mb, a.at, b.at, c.at, [a.uv[0], a.uv[1] + shift], [b.uv[0], b.uv[1] + shift], [c.uv[0], c.uv[1] + shift], col, bIdx);
    }
  };
  const ys = corners.map(([, y]) => y);
  const [bottom, top] = [Math.min(...ys), Math.max(...ys)];
  if (high >= top - 0.01 && low <= bottom + 0.01) return emit(corners, 0);
  if (high <= low) return emit(corners, BLANK);
  if (high < top - 0.01) emit(clip(corners, high, 1), BLANK);
  if (low > bottom + 0.01) emit(clip(corners, low, -1), BLANK);
  emit(clip(clip(corners, high, -1), low, 1), 0);
}

/** wall up to the height profile of one outline edge */
function addProfiledWall(
  mb: MeshBuilder,
  p1: Pt2,
  p2: Pt2,
  y0: number,
  edge: OutlineEdge,
  col: THREE.Color,
  bIdx: number,
  [uStart, perMetre]: [number, number],
  vScale: number,
  vStart = 0,
  /** window axes across the sheet; 0: no windows */
  cols = 0,
  /** metres cut off at both ends, how far the plane goes on beyond them, and what stands before it */
  { cut: [c0, c1] = [0, 0], reach = [0, 0], covers = [] }: { cut?: [number, number]; reach?: [number, number]; covers?: Screen[] } = {}
) {
  const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  if (L < 0.02) return;
  const [from, to] = [c0 / L, 1 - c1 / L];
  const height = (s: OutlineEdge['spans'][number], t: number) => s.ya + ((s.yb - s.ya) * (t - s.a)) / (s.b - s.a || 1);
  const dx = (p2[0] - p1[0]) / L;
  const dz = (p2[1] - p1[1]) / L;
  const c = col.clone().multiplyScalar(0.92 + 0.08 * (dz * 0.55 + dx * 0.83));
  for (const whole of edge.spans) {
    const [sa, sb] = [Math.max(from, whole.a), Math.min(to, whole.b)];
    if (sb - sa < 1e-5) continue;
    const s = { a: sa, b: sb, ya: height(whole, sa), yb: height(whole, sb) };
    if (Math.max(s.ya, s.yb) - y0 < 0.05) continue;
    const ax = p1[0] + dx * L * s.a;
    const az = p1[1] + dz * L * s.a;
    const bx = p1[0] + dx * L * s.b;
    const bz = p1[1] + dz * L * s.b;
    const u0 = uStart + L * s.a * perMetre;
    const u1 = uStart + L * s.b * perMetre;
    const ya = Math.max(y0, s.ya);
    const yb = Math.max(y0, s.yb);
    const v = (y: number) => vStart + (y - y0) / vScale;
    // under a slope every axis has its own number of storeys
    const cuts = [0, 1];
    if (cols && Math.abs(yb - ya) > vScale * 0.1) for (let axis = Math.ceil(u0 * cols + 0.01); axis < u1 * cols - 0.01; axis++) cuts.push((axis / cols - u0) / (u1 - u0));
    // on either side of a bay window or a neighbour windows keep clear of it
    const near = cols ? covers.filter((c) => c.b > s.a * L && c.a < s.b * L && c.y1 > y0 + 0.5) : [];
    for (const c of near) {
      const t = ((c.a + c.b) / 2 / L - s.a) / (s.b - s.a);
      if (t > 0.001 && t < 0.999) cuts.push(t);
    }
    cuts.sort((p, q) => p - q);
    for (let i = 0; i + 1 < cuts.length; i++) {
      const [t0, t1] = [cuts[i], cuts[i + 1]];
      const [h0, h1] = [ya + (yb - ya) * t0, ya + (yb - ya) * t1];
      // only storeys that fit under it have windows
      const whole = Math.floor(v(Math.min(h0, h1)) * 2 + 0.14) / 2;
      const band: [number, number] = cols ? [-Infinity, y0 + (whole - vStart) * vScale] : [-Infinity, Infinity];
      const lines = near.flatMap((c) => [c.y0, c.y1]).map((y) => y0 + (Math.round((y - y0) / (vScale / 2)) * vScale) / 2).filter((y) => y > y0 + 0.1 && y < Math.min(h0, h1) - 0.1);
      const parts = storeysOf(y0, Math.min(h0, h1)).flatMap(([low, high]) => {
        const at = [low, ...[...new Set(lines)].filter((y) => y > low + 0.05 && y < high - 0.05).sort((p, q) => p - q), high];
        return at.slice(1).map((y, k): [number, number] => [at[k], y]);
      });
      const middle = (s.a + ((t0 + t1) / 2) * (s.b - s.a)) * L;
      parts.forEach(([low, high], k) => {
        const top = k === parts.length - 1 ? [h0, h1] : [high, high];
        if (cols) {
          let [lo, hi] = [-reach[0], L + reach[1]];
          for (const c of near) {
            if (Math.min(c.y1, high) - Math.max(c.y0, low) < vScale * 0.1) continue;
            if ((c.a + c.b) / 2 < middle) lo = Math.max(lo, c.b);
            else hi = Math.min(hi, c.a);
          }
          mb.frame = frameOf(p1, p2, 1 / (perMetre * cols), vScale / 2, lo, hi);
        }
        pushBanded(mb, [[t0, low], [t0, top[0]], [t1, top[1]], [t1, low]], (t, y) => [ax + (bx - ax) * t, y, az + (bz - az) * t], (t, y) => [u0 + (u1 - u0) * t, v(y)], band, c, bIdx);
      });
      mb.frame = null;
    }
  }
}

/** the roof without what stands higher than `y`: a tower that a front of its own replaces */
function without(m: RoofModel, y: number): RoofModel {
  return {
    ...m,
    faces: m.faces.filter((f) => f.rings[0].some((p) => f.y(p[0], p[1]) < y)),
    steps: m.steps.filter((s) => Math.max(s.topP, s.topQ) < y),
    pieces: m.pieces.filter((p) => p.y < y),
  };
}

/** low wall around level roofs that reach the outline */
function addParapets(mb: MeshBuilder, ring: Pt2[], outline: OutlineEdge[], model: RoofModel, col: THREE.Color, bIdx: number) {
  const decks = model.faces.filter((f) => f.material === RoofMaterial.Flat && f.pitch < 0.06);
  if (!decks.length) return;
  const H = 0.55;
  const T = 0.28;
  ring.forEach((p1, i) => {
    const p2 = ring[(i + 1) % ring.length];
    const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    if (outline[i].party || L < 0.6) return;
    const nx = -(p2[1] - p1[1]) / L;
    const nz = (p2[0] - p1[0]) / L;
    for (const s of outline[i].spans) {
      if ((s.b - s.a) * L < 0.6 || s.ya < 8 || !isLevel(s, L)) continue;
      const m = (s.a + s.b) / 2;
      const x = p1[0] + (p2[0] - p1[0]) * m + nx * 0.4;
      const z = p1[1] + (p2[1] - p1[1]) * m + nz * 0.4;
      if (!decks.some((f) => Math.abs(f.y(x, z) - s.ya) < 0.3 && pointInRing(x, z, f.rings[0]))) continue;
      const at = (t: number, inset: number, y: number): [number, number, number] => [p1[0] + (p2[0] - p1[0]) * t + nx * inset, y, p1[1] + (p2[1] - p1[1]) * t + nz * inset];
      const quad = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number], color = col) => {
        pushTri(mb, a, b, c, [0, 0], [0, 1], [1, 1], color, bIdx);
        pushTri(mb, a, c, d, [0, 0], [1, 1], [1, 0], color, bIdx);
      };
      const [y, top] = [s.ya, s.ya + H];
      quad(at(s.a, 0, y), at(s.a, 0, top), at(s.b, 0, top), at(s.b, 0, y));
      quad(at(s.a, 0, top), at(s.a, T, top), at(s.b, T, top), at(s.b, 0, top), VERGE);
      quad(at(s.b, T, y), at(s.b, T, top), at(s.a, T, top), at(s.a, T, y));
    }
  });
}

interface RoofProps {
  chimneys: RoofPropPlacement[];
  dormers: RoofPropPlacement[];
  skylights: RoofPropPlacement[];
  hvacUnits: RoofPropPlacement[];
  deck: DeckItem[];
}

function measuredFurniture(model: RoofModel, building: number, deck: DeckItem[], pieces: PlacedPiece[]) {
  // measured outlines of neighbours touch: the larger one stays
  const dormers: RoofPiece[] = [];
  const meets = (p: RoofPiece) =>
    dormers.some((o) => {
      const [x, z, c, s] = [p.x - o.x, p.z - o.z, Math.cos(o.angle), Math.sin(o.angle)];
      const [cos, sin] = [Math.abs(Math.cos(p.angle - o.angle)), Math.abs(Math.sin(p.angle - o.angle))];
      return Math.abs(c * x - s * z) < (o.l + cos * p.l + sin * p.w) / 2 + 0.1 && Math.abs(s * x + c * z) < (o.w + cos * p.w + sin * p.l) / 2 + 0.1;
    });
  for (const p of model.pieces.filter((p) => p.kind === PieceKind.Dormer).sort((a, b) => b.l * b.w - a.l * a.w)) if (!meets(p)) dormers.push(p);
  for (const piece of model.pieces) {
    if (piece.kind === PieceKind.Dormer && !dormers.includes(piece)) continue;
    const items = deckItems(piece, building);
    if (items.length) deck.push(...items);
    else {
      const over = (x: number, z: number) => model.faces.find((f) => pointInRing(x, z, f.rings[0]));
      pieces.push({ piece, building, roof: coverColor(piece.x, piece.z) ?? (over(piece.x, piece.z) ?? model.faces[0]).color, level: (x, z) => over(x, z)?.y(x, z) });
    }
  }
}

/** dormers or roof windows in a row on the larger slopes, chimneys on the ridges, plant and terraces on the decks */
function furnishRoof(model: RoofModel, building: number, archetype: BuildingArchetype, hash: number, props: RoofProps) {
  const slopes = model.faces
    .map((f, i) => ({ f, i, area: Math.abs(signedAreaXZ(f.rings[0])) }))
    .filter(({ area }) => area > 14)
    .sort((p, q) => q.area - p.area);
  let chimneys = 0;
  for (const { f, i, area } of slopes) {
    const ring = f.rings[0];
    const free = (x: number, z: number) => pointInRing(x, z, ring) && !f.rings.slice(1).some((h) => pointInRing(x, z, h));
    if (f.material === RoofMaterial.Flat || f.pitch < 0.14) {
      if (area < 30 || f.pitch > 0.06 || f.material === RoofMaterial.Glass) continue;
      const box = computeOBB(ring);
      const xs = ring.map(([x]) => x);
      const zs = ring.map(([, z]) => z);
      const deck = { x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs), angle: box.angle, seed: (hash % 997) + i * 31, modern: archetype === 'modern', building };
      furnishDeck(props.deck, deck, free, f.y);
      continue;
    }
    // unit vectors downhill and along the contour
    const dx = -f.gx / f.pitch;
    const dz = -f.gz / f.pitch;
    const angle = Math.atan2(dx, dz);
    const us = ring.map(([x, z]) => -x * dz + z * dx);
    const vs = ring.map(([x, z]) => x * dx + z * dz);
    const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
    const at = (u: number, v: number): Pt2 => [-u * dz + v * dx, u * dx + v * dz];

    const kind = (hash + i * 7) % 5;
    const steepEnough = f.pitch > 0.55 && f.pitch < 2.2;
    const dormer = kind < 2 && steepEnough;
    const run = v1 - v0;
    if (area > 24 && u1 - u0 > 6 && (dormer || (kind < 4 && f.pitch > 0.25 && f.pitch < 2.5))) {
      const along = dormer ? v1 - Math.min(run * 0.45, 2.4) : v1 - run * 0.5;
      const [half, reach] = dormer ? [1.5, Math.min(1.3, 1.9 / f.pitch)] : [1.3, 0.95];
      const n = Math.min(7, Math.floor((u1 - u0 - 2) / (dormer ? 5.2 : 6.4)));
      for (let k = 0; k < n; k++) {
        const u = u0 + ((k + 0.5) / n) * (u1 - u0);
        if (![[-half, -reach], [half, -reach], [-half, reach], [half, reach]].every(([a, b]) => free(...at(u + a, along + b)))) continue;
        const [x, z] = at(u, along);
        if (dormer) props.dormers.push({ x, y: f.y(x, z), z, angle, scale: 0.9, color: f.color });
        else props.skylights.push({ x, y: f.y(x, z) + 0.08, z, angle, scale: 0.72, pitch: Math.atan(f.pitch) });
      }
    }

    const top = Math.max(...ring.map(([x, z]) => f.y(x, z)));
    for (let e = 0; e < ring.length && chimneys < 4; e++) {
      const p = ring[e];
      const q = ring[(e + 1) % ring.length];
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (L < 5 || f.y(...p) < top - 0.4 || f.y(...q) < top - 0.4) continue;
      for (const t of L > 16 ? [0.22, 0.74] : [0.3]) {
        const x = p[0] + (q[0] - p[0]) * t + dx * 0.7;
        const z = p[1] + (q[1] - p[1]) * t + dz * 0.7;
        if (props.chimneys.some((c) => Math.hypot(c.x - x, c.z - z) < 4)) continue;
        props.chimneys.push({ x, y: f.y(x, z) - 0.15, z, angle: -Math.atan2(q[1] - p[1], q[0] - p[0]), scale: 0.9 });
        chimneys++;
      }
    }
  }
}

const VERGE = new THREE.Color('#9aa0a0');

interface RoofBatches {
  tiles: MeshBuilder;
  slates: MeshBuilder;
  seams: MeshBuilder;
  gravel: MeshBuilder;
  plain: MeshBuilder;
}

/** Low slopes that meet a steeper one: they carry its sheet metal, not gravel. */
function sloping(faces: RoofModel['faces']): Set<RoofModel['faces'][number]> {
  const metal = faces.filter((f) => f.material !== RoofMaterial.RedTile && f.material !== RoofMaterial.BrownTile && f.pitch > 0.04 && f.pitch < 0.6);
  const corners = metal.map((f) => new Map(f.rings.flat().map(([x, z]) => [`${Math.round(x * 4)},${Math.round(z * 4)}`, f.y(x, z)])));
  const meet = (i: number, k: number) => [...corners[i]].filter(([at, y]) => Math.abs((corners[k].get(at) ?? Infinity) - y) < 0.5).length > 1;
  const out = new Set(metal.filter((f) => f.pitch >= 0.14));
  for (let grown = out.size > 0; grown; ) {
    grown = false;
    metal.forEach((f, i) => {
      if (out.has(f) || !metal.some((o, k) => out.has(o) && meet(i, k))) return;
      out.add(f);
      grown = true;
    });
  }
  return out;
}

/** unit vector along the longest side of a ring */
function longest(ring: Pt2[]): Pt2 {
  let best = 0;
  let out: Pt2 = [0, 1];
  ring.forEach(([x, z], i) => {
    const [x1, z1] = ring[(i + 1) % ring.length];
    const l = Math.hypot(x1 - x, z1 - z);
    if (l > best) [best, out] = [l, [(x1 - x) / l, (z1 - z) / l]];
  });
  return out;
}

/** slabs or boards on most of it, going by the photo */
function isPaved(f: RoofFace): boolean {
  const ring = f.rings[0], x = ring.reduce((s, p) => s + p[0], 0) / ring.length, z = ring.reduce((s, p) => s + p[1], 0) / ring.length;
  return ring.filter(([px, pz]) => coverKind(x + (px - x) * 0.6, z + (pz - z) * 0.6) === Ground.Paving).length > ring.length * 0.6;
}

function addModelledRoof(batches: RoofBatches, facadeMb: MeshBuilder, model: RoofModel, wallCol: THREE.Color, bIdx: number, uScale: number, vScale: number, cols: number, footprint: Pt2[], outline: OutlineEdge[]) {
  const slopes = sloping(model.faces);
  for (const f of model.faces) {
    // copper and shallow or pale roofs are sheet metal, steep dark ones slate
    const pale = f.color.r + f.color.g + f.color.b > 1.35;
    const cover =
      f.pitch < 0.5 && isPaved(f) ? 'gravel'
      : f.material === RoofMaterial.RedTile || f.material === RoofMaterial.BrownTile ? 'tile'
      : f.material === RoofMaterial.Flat && f.pitch < 0.14 && !slopes.has(f) ? 'gravel'
      : f.material === RoofMaterial.Copper || f.material === RoofMaterial.Glass || f.pitch < 0.4 || pale ? 'seam'
      : 'slate';
    const mb = { tile: batches.tiles, gravel: batches.gravel, seam: batches.seams, slate: batches.slates }[cover];
    const scale = ROOF_SPAN[cover];
    const k = f.pitch > 0.02 ? 1 / f.pitch : 0;
    // level ones follow their longest side
    const [ux, uz] = k ? [f.gx * k, f.gz * k] : longest(f.rings[0]);
    const stretch = Math.hypot(1, f.pitch);
    const flat: number[] = [];
    const starts: number[] = [];
    f.rings.forEach((ring, i) => {
      if (i) starts.push(flat.length / 2);
      for (const [x, z] of ring) flat.push(x, z);
    });
    const vert = (i: number): [number, number, number] => [flat[i * 2], f.y(flat[i * 2], flat[i * 2 + 1]), flat[i * 2 + 1]];
    const uv = (i: number): [number, number] => {
      const [x, z] = [flat[i * 2], flat[i * 2 + 1]];
      return [(x * uz - z * ux) / scale, ((x * ux + z * uz) * stretch) / scale];
    };
    // Low survey faces over open ground (e.g. the Stadtpark beer garden)
    // extend far beyond the enclosed building. Return the sheet at its rim.
    const exposed = f.rings[0].some(([x, z]) =>
      f.y(x, z) > 2 && f.y(x, z) < 7 && !pointInRing(x, z, footprint) && !footprint.some(([u, v]) => Math.hypot(x - u, z - v) < 0.05));
    const under = (i: number): [number, number, number] => {
      const p = vert(i);
      p[1] -= 0.12;
      return p;
    };
    if (exposed) for (const [j, path] of f.rings.entries()) {
      const ring = ensureWinding(path, j === 0);
      for (const [i, [x, z]] of ring.entries()) {
        const [u, v] = ring[(i + 1) % ring.length];
        const a = f.y(x, z), b = f.y(u, v);
        pushTri(batches.plain, [x, a, z], [u, b - 0.12, v], [x, a - 0.12, z], [0, 1], [1, 0], [0, 0], wallCol, bIdx);
        pushTri(batches.plain, [x, a, z], [u, b, v], [u, b - 0.12, v], [0, 1], [1, 1], [1, 0], wallCol, bIdx);
      }
    }
    const idx = earcut(flat, starts.length ? starts : undefined, 2);
    for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]];
      pushUpwardTri(mb, vert(a), vert(b), vert(c), uv(a), uv(b), uv(c), f.color, bIdx);
      if (exposed) pushDownwardTri(batches.plain, under(a), under(b), under(c), uv(a), uv(b), uv(c), wallCol, bIdx);
    }
  }
  const cheek = wallCol.clone().lerp(new THREE.Color('#a9a7a1'), 0.55);
  const court = wallCol.clone().multiplyScalar(0.92);
  // The survey stores step ends in centimetres and the ends of the
  // frontage as fractions of an edge. Use the same vertex where a
  // ground-reaching return meets a partial frontage (Rathausplatz).
  const joints: Pt2[] = [];
  outline.forEach(({ spans }, i) => {
    if (!spans.length) return;
    const [x, z] = footprint[i], [u, v] = footprint[(i + 1) % footprint.length];
    for (const t of [spans[0].a, spans[spans.length - 1].b]) {
      if (t > 0 && t < 1) joints.push([x + (u - x) * t, z + (v - z) * t]);
    }
  });
  const joint = (p: Pt2) => joints.find(([x, z]) => Math.hypot(p[0] - x, p[1] - z) < 0.012) ?? p;
  for (const step of model.steps) {
    const s = joints.length && Math.min(step.bottomP, step.bottomQ) < 1 ? { ...step, p: joint(step.p), q: joint(step.q) } : step;
    const L = Math.hypot(s.q[0] - s.p[0], s.q[1] - s.p[1]);
    if (L < 1e-5) continue;
    const windowed = Math.max(s.topP - s.bottomP, s.topQ - s.bottomQ) > 3 && L > 1.8;
    const mb = windowed ? facadeMb : batches.plain;
    const nx = (s.q[1] - s.p[1]) / L;
    const nz = -(s.q[0] - s.p[0]) / L;
    const c = (windowed ? court : cheek).clone().multiplyScalar(0.92 + 0.08 * (nx * 0.55 - nz * 0.83));
    if (L > 0.4 && Math.max(s.topP - s.bottomP, s.topQ - s.bottomQ) > 0.25) {
      const lip = (t: number, out: number, y: number): [number, number, number] => [s.p[0] + (s.q[0] - s.p[0]) * t + nx * out, y, s.p[1] + (s.q[1] - s.p[1]) * t + nz * out];
      const rim = (a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number]) => {
        pushTri(batches.plain, a, b, c, [0, 0], [0, 0], [0, 0], VERGE, bIdx);
        pushTri(batches.plain, a, c, d, [0, 0], [0, 0], [0, 0], VERGE, bIdx);
      };
      rim(lip(0, 0.05, s.topP + 0.02), lip(0, -0.12, s.topP + 0.05), lip(1, -0.12, s.topQ + 0.05), lip(1, 0.05, s.topQ + 0.02));
    }
    const place = (t: number, y: number): [number, number, number] => [s.p[0] + (s.q[0] - s.p[0]) * t, y, s.p[1] + (s.q[1] - s.p[1]) * t];
    // The side of a stepped canopy is seen from below as well. Return
    // its lining to the lower sheet instead of leaving a hanging wall.
    const open = L > 0 && Math.min(s.bottomP, s.bottomQ) > 2 && Math.max(s.topP, s.topQ) < 7 &&
      !pointInRing((s.p[0] + s.q[0]) / 2, (s.p[1] + s.q[1]) / 2, footprint);
    const fall = open ? 0.12 : 0.4;
    const shape: WallCorner[] = [[0, s.bottomP - fall], [0, s.topP], [1, s.topQ], [1, s.bottomQ - fall]];
    if (open) {
      const inside = (t: number, y: number): [number, number, number] => {
        const [x, , z] = place(t, y);
        return [x - nx * 0.055, y, z - nz * 0.055];
      };
      pushBanded(batches.plain, shape.slice().reverse(), inside, () => [0, 0], [-Infinity, Infinity], c, bIdx);
      // Two returns turn through different angles. Their inner edges
      // diverge at an outside corner, so each end needs a reveal.
      for (const t of [0, 1]) {
        const top = t ? s.topQ : s.topP, base = (t ? s.bottomQ : s.bottomP) - fall;
        const end = (u: number, y: number) => (u === t ? place(t, y) : inside(t, y));
        pushBanded(batches.plain, [[0, top], [0, base], [1, base], [1, top]], end, () => [0, 0], [-Infinity, Infinity], c, bIdx);
      }
      const a = s.bottomP - fall, b = s.bottomQ - fall;
      pushDownwardTri(batches.plain, place(0, a), place(1, b), inside(1, b), [0, 0], [1, 0], [1, 1], c, bIdx);
      pushDownwardTri(batches.plain, place(0, a), inside(1, b), inside(0, a), [0, 0], [1, 1], [0, 1], c, bIdx);
    }
    if (!windowed) {
      if (s.topP - s.bottomP > 0.03 || s.topQ - s.bottomQ > 0.03) pushBanded(mb, shape, place, () => [0, 0], [-Infinity, Infinity], c, bIdx);
      continue;
    }
    // whole storeys counted down from the lower end of the eaves
    const high = Math.min(s.topP, s.topQ);
    const storey = vScale / 2;
    const low = high - Math.floor((high - Math.max(s.bottomP, s.bottomQ)) / storey + 0.2) * storey;
    const axes = Math.round((L * cols) / uScale);
    mb.frame = axes ? frameOf(s.p, s.q, L / axes, storey, 0, L) : null;
    pushBanded(mb, shape, place, (t, y) => [((bIdx % 61) * 3 + (axes || 0.3) * t) / cols, PLAIN + 20 + (y - high) / vScale], axes ? [low, high] : [0, 0], c, bIdx);
    mb.frame = null;
  }
}

function finalizeGeometry(mb: MeshBuilder, trims?: Map<number, THREE.Color>): THREE.BufferGeometry {
  const geom = mb.geometry();
  if (trims) {
    const ids = geom.getAttribute('aBld').array;
    // dark tones need the finer steps: roots are stored
    const bytes = new Map([...trims].map(([i, c]) => [i, c.toArray().map((v) => Math.max(1, Math.round(Math.sqrt(Math.min(1, v)) * 255)))]));
    const aTrim = new Uint8Array(ids.length * 4);
    for (let i = 0; i < ids.length; i++) {
      const c = bytes.get(ids[i] - 1);
      if (c) aTrim.set(c, i * 4);
    }
    geom.setAttribute('aTrim', new THREE.BufferAttribute(aTrim, 4, true));
  }
  geom.computeBoundingSphere();
  return geom;
}

/** props of roofs without measurements, in the terms of the measured ones */
function asPieces(chimneys: RoofPropPlacement[], dormers: RoofPropPlacement[], skylights: RoofPropPlacement[], building: number): PlacedPiece[] {
  const shafts = ['#ddd8cd', '#cfcabf', '#e4dfd2', '#d6cdbb', '#e8e4da', '#b98f76'];
  const slate = new THREE.Color('#5d6570');
  const piece = (kind: PieceKind, p: RoofPropPlacement, l: number, w: number, h: number, color: THREE.Color, slope = 0): PlacedPiece => ({
    piece: { kind, x: p.x, y: p.y, z: p.z, angle: p.angle, l: l * p.scale, w: w * p.scale, h: h * p.scale, gx: -Math.sin(p.angle) * slope, gz: -Math.cos(p.angle) * slope, color },
    roof: p.color ?? slate,
    building,
  });
  return [
    ...chimneys.map((p, i) => piece(PieceKind.Chimney, p, 1.22 * [1, 1.7, 1.25, 2.3, 1.45][(i + building) % 5], 0.8, 2.1 * [1, 1.25, 1.1][(i + building) % 3], new THREE.Color(shafts[(i + building) % shafts.length]))),
    ...dormers.map((p) => piece(PieceKind.Dormer, { ...p, y: p.y - 0.4 * p.scale }, 1.5, 2, 1.7, slate)),
    ...skylights.map((p) => piece(PieceKind.Window, { ...p, y: p.y - 0.08 }, 1.5, 1.5 * Math.cos(p.pitch ?? 0), 0.1, slate, Math.tan(p.pitch ?? 0))),
  ];
}

/** round downpipes with a shoe at the pavement, in lengths that follow the wall */
function buildPipes(pipes: Array<{ x: number; z: number; y0: number; y1: number; building: number }>): THREE.InstancedMesh {
  const geometry = new THREE.CylinderGeometry(0.055, 0.055, 1, 7, 8, true).translate(0, 0.5, 0);
  geometry.setAttribute('aBld', new THREE.InstancedBufferAttribute(Float32Array.from(pipes, (p) => p.building + 1), 1));
  const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ color: '#8a9293', roughness: 0.6, metalness: 0.15 }), pipes.length);
  const m = new THREE.Matrix4();
  pipes.forEach((p, i) => mesh.setMatrixAt(i, m.makeScale(1, p.y1 - p.y0, 1).setPosition(p.x, p.y0, p.z)));
  // or they shine in the shade like a gap between the houses
  mesh.receiveShadow = true;
  return mesh;
}

function buildFinials(finials: RoofPropPlacement[]): THREE.Group {
  const g = new THREE.Group();
  const dummy = new THREE.Object3D();
  if (finials.length) {
    const goldMat = new THREE.MeshStandardMaterial({ color: '#e8c152', roughness: 0.24, metalness: 0.84, defines: { G_GILT: 1 } });
    const spire = new THREE.InstancedMesh(new THREE.LatheGeometry([
      [0.32, -2.2], [0.32, -1.97], [0.26, -1.91], [0.19, -1.78], [0.115, -1.36],
      [0.12, -0.49], [0.16, -0.46], [0.155, -0.39], [0.092, -0.35], [0.046, 1.63], [0, 2.2],
    ].map(([r, y]) => new THREE.Vector2(r, y)), 16), goldMat, finials.length);
    const orb = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 20, 14), goldMat, finials.length);
    finials.forEach((p, i) => {
      dummy.position.set(p.x, p.y + 2.0 * p.scale, p.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      spire.setMatrixAt(i, dummy.matrix);

      dummy.position.set(p.x, p.y + 1.1 * p.scale, p.z);
      dummy.updateMatrix();
      orb.setMatrixAt(i, dummy.matrix);
    });
    spire.instanceMatrix.needsUpdate = true;
    orb.instanceMatrix.needsUpdate = true;
    g.add(spire, orb);
  }

  return g;
}

export interface BuildingsBuildResult {
  group: THREE.Group;
  emissiveMaterials: THREE.MeshStandardMaterial[];
  /** lit windows of the fronts built from photographs */
  kitMaterials: THREE.MeshStandardMaterial[];
  /** those on the fronts, by number of the building */
  lights: Array<{ index: number; lantern: Lantern }>;
  chimneyTops: Array<{ x: number; y: number; z: number }>;
}

export function buildBuildings(
  buildings: BuildingRecord[],
  shouldSkip?: (b: BuildingRecord) => boolean,
  shops?: ShopData,
  roofs?: Roofs | null,
  facades: Record<string, FacadeRecord> = {},
  loadedFronts?: LoadedFronts
): BuildingsBuildResult {
  const frontsMap: ReadonlyMap<string, FrontPlan> = loadedFronts?.fronts ?? new Map();
  const frontPieces = loadedFronts?.pieces ?? BASE_PIECES;
  const poisByBuilding = new Map<string, ShopPoi[]>();
  for (const p of shops?.pois ?? []) {
    const list = poisByBuilding.get(p.b) ?? [];
    list.push(p);
    poisByBuilding.set(p.b, list);
  }
  const entrancesByBuilding = new Map<string, ShopData['entrances']>();
  for (const en of shops?.entrances ?? []) {
    const list = entrancesByBuilding.get(en.b) ?? [];
    list.push(en);
    entrancesByBuilding.set(en.b, list);
  }
  const numbersByBuilding = new Map<string, NonNullable<ShopData['numbers']>>();
  for (const hn of shops?.numbers ?? []) {
    const list = numbersByBuilding.get(hn.b) ?? [];
    list.push(hn);
    numbersByBuilding.set(hn.b, list);
  }
  const shopJobs: StreetEdgeJob[] = [];

  const collectShopJobs = (
    b: BuildingRecord,
    bIdx: number,
    ring: Pt2[],
    streetEdges: Map<number, [string, string]>,
    toRing: (e: number) => number,
    archetype: BuildingArchetype,
    gfTop: number,
    bHash: number,
    wallCol: THREE.Color,
    arch?: boolean
  ) => {
    const n = ring.length;
    const reversed = ring !== b.outer;
    const edgeLen = (e: number) => {
      const [x1, z1] = ring[e];
      const [x2, z2] = ring[(e + 1) % n];
      return Math.hypot(x2 - x1, z2 - z1);
    };
    const at = (e: number, t: number) => ({ e: toRing(e), s: (reversed ? 1 - t : t) * edgeLen(toRing(e)) });

    let portal: { e: number; s: number } | null = null;
    const ents = (entrancesByBuilding.get(b.id) ?? []).map((en) => ({ ...at(en.e, en.t), main: en.kind === 'main' }));
    const streetEnt = ents.filter((en) => streetEdges.has(en.e)).sort((p, q) => Number(q.main) - Number(p.main));
    if (streetEnt.length) portal = streetEnt[0];
    else if (archetype !== 'historic_stone' && !b.isPart && b.h >= 9) {
      let best = -1;
      for (const e of streetEdges.keys()) if (edgeLen(e) >= 7.5 && (best < 0 || edgeLen(e) > edgeLen(best))) best = e;
      if (best >= 0) portal = { e: best, s: edgeLen(best) * (0.5 + ((bHash % 3) - 1) * 0.2) };
    }

    // A through portal owns its whole reveal. Splitting a bay *after* assigning
    // a shop leaves parts of its awning, glazing and lettering in the entrance.
    const passages = passageCuts.get(b.id);
    if (passages && portal) {
      const { e, s } = portal;
      const a = ring[e], b = ring[(e + 1) % n], t = s / edgeLen(e);
      const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
      // The invented fallback doorway may be at the other end of the edge.
      // Retain surveyed entrances that really are separate.
      if (!streetEnt.length || passages.some((h) => inHole(h, x, z, 0, 1.6))) portal = null;
    }
    const numbers = numbersByBuilding.get(b.id) ?? [];
    const front = roofs?.models.has(keys[bIdx]) ? frontsMap.get(b.id) : undefined, bare = front?.bare;
    for (const [e, [street, kind]] of streetEdges) {
      if (bare?.some((o) => typeof o === 'number' && toRing(o) === e)) continue;
      const pois = (poisByBuilding.get(b.id) ?? [])
        .map((poi) => ({ poi, ...at(poi.e, poi.t) }))
        .filter((p) => p.e === e)
        .map(({ poi, s }) => ({ poi, s }));
      if (archetype === 'historic_stone' && !pois.length) continue;
      const hn = numbers.find((x) => toRing(x.e) === e) ?? (portal?.e === e ? numbers[0] : undefined);
      // the end of the edge is its left one from the street; what pieces of a front draw themselves is cut out
      const [A, B] = [ring[e], ring[(e + 1) % n]], L = edgeLen(e), cuts = (bare ?? []).flatMap((o) => (typeof o !== 'number' && toRing(o[0]) === e ? [[o[1], o[2]]] : [])).sort((p, q) => p[0] - q[0]);
      if (passages) {
        cuts.push(...stretches(B, A, passages));
        const fixtures = portalFixtures.get(b.id);
        if (fixtures) cuts.push(...stretches(B, A, fixtures));
        cuts.sort((a, b) => a[0] - b[0]);
        // A mouth can cross a surveyed bare interval or a bend of the hall.
        for (let j = cuts.length - 1; j > 0; j--) {
          if (cuts[j][0] > cuts[j - 1][1]) continue;
          cuts[j - 1][1] = Math.max(cuts[j - 1][1], cuts[j][1]);
          cuts.splice(j, 1);
        }
      }
      const left = [0, ...cuts.map((c) => c[1])], right = [...cuts.map((c) => c[0]), L];
      const names = (front?.names ?? []).filter((o) => toRing(o[0]) === e);
      const from = (l: number): Pt2 => (l <= 0 ? B : l >= L ? A : [B[0] + ((A[0] - B[0]) * l) / L, B[1] + ((A[1] - B[1]) * l) / L]);
      left.forEach((l, k) => {
        const r = right[k];
        if (r - l < 0.05) return;
        const on = (s: number) => !cuts.length || (L - s >= l && L - s <= r), [p, q] = [from(r), from(l)], own = portal && portal.e === e && on(portal.s) ? portal.s - (L - r) : null;
        shopJobs.push({
          bIdx,
          ax: p[0],
          az: p[1],
          bx: q[0],
          bz: q[1],
          street,
          roadKind: kind,
          archetype,
          gfTop,
          hash: bHash + e * 31,
          pois: pois.filter((o) => on(o.s)).map(({ poi, s }) => ({ poi, s: s - (L - r) })),
          portalS: own,
          houseName: b.name || b.address,
          houseNumber: own !== null && hn ? hn.hn : '',
          wallCol,
          arched: arch ?? (gfTop >= 6 && (archetype === 'palais' || archetype === 'gruenderzeit') && bHash % 2 === 0),
          ...(b.id === 'r2474079' ? RIBBON_BASE : {}),
          ...(gaps ? { blocked: stretches(p, q, gaps) } : {}),
          ...(names.length ? { names: names.map(([, f, t]): [number, number] => [r - t, r - f]) } : {}),
        });
      });
    }
  };

  // Ground-floor batches
  const groundCommercialMb = createFront();
  const groundPalaisMb = createFront();
  const groundModernMb = createFront();

  // Upper-Facade Batches
  const upperBuilders: Record<UpperStyle, MeshBuilder> = {
    gruenderzeit: createFront(),
    palais: createFront(),
    biedermeier: createFront(),
    jugendstil: createFront(),
    modern: createFront(),
    historic_stone: createFront(),
    shutters: createFront(),
    ribbon: createFront(),
    french: createFront(),
  };

  const named = (name: string, draw: () => Sheet) =>
    once(name, () => {
      const s = draw();
      stocked(name, s.map);
      return s;
    });
  const sheets: Record<UpperStyle, Sheet> = {
    gruenderzeit: named('gruenderzeit', () => gruenderzeitSheet()),
    palais: named('palais', () => palaisSheet()),
    biedermeier: named('biedermeier', () => biedermeierSheet()),
    jugendstil: named('jugendstil', () => jugendstilSheet()),
    modern: named('modern', () => modernSheet()),
    historic_stone: named('monumental', () => monumentalSheet()),
    shutters: named('shutters', () => biedermeierSheet(true)),
    ribbon: named('ribbon', () => ribbonSheet()),
    french: named('french', () => frenchSheet()),
  };
  const plinthSheets = { commercial: named('plinth-commercial', () => plinthSheet('commercial')), palais: named('plinth-palais', () => plinthSheet('palais')), modern: named('plinth-modern', () => plinthSheet('modern')) };

  // Architectural trim, roofs, 2-tier mansards
  const corniceMb = createBuilder();
  const backMb = createBuilder();
  /** gutters and snow guards */
  const fineMb = createBuilder();
  const roofMb = createBuilder();
  const mansardSkirtMb = createBuilder();
  const slateMb = createBuilder();
  const gravelMb = createBuilder();
  const dormerMb = createFront();

  const chimneys: RoofPropPlacement[] = [];
  const deck: DeckItem[] = [];
  const pieces: PlacedPiece[] = [];
  const dormers: RoofPropPlacement[] = [];
  const skylights: RoofPropPlacement[] = [];
  const hvacUnits: RoofPropPlacement[] = [];
  /** hands over what the last building got */
  const place = (building: number) => {
    pieces.push(...asPieces(chimneys, dormers, skylights, building));
    deck.push(...hvacUnits.map(({ x, y, z, angle, scale }): DeckItem => ({ kind: 'cooler', x, y, z, angle, scale, building })));
    for (const list of [chimneys, dormers, skylights, hvacUnits]) list.length = 0;
  };
  const finials: RoofPropPlacement[] = [];
  const climbers: THREE.InstancedMesh[] = [];
  let blutYard = -1;
  const fronts: Array<{ part: ReturnType<typeof drawFront>; index: number }> = [];
  const pipes: Array<{ x: number; z: number; y0: number; y1: number; building: number }> = [];
  const clutter: ClutterWall[] = [];

  /** usual window bay in metres, bays across the texture, height of its two storeys */
  const upperGrid: Record<UpperStyle, [number, number, number]> = {
    gruenderzeit: [2.7, 2, 7.6],
    palais: [3.0, 2, 8.2],
    biedermeier: [2.6, 2, 7.0],
    jugendstil: [2.3, 2, 7.4],
    modern: [2.7, 2, 6.6],
    historic_stone: [4.6, 2, 8.8],
    shutters: [2.6, 2, 7.0],
    ribbon: [1.3, 4, 6.8],
    french: [3.3, 2, 7.0],
  };

  const footprints = indexFootprints(buildings);
  const keys = roofKeys(buildings);
  const trims = new Map<number, THREE.Color>();

  const brought = roofs && loadedFronts ? loadedFronts.brought : new Set<string>();

  for (let idx = 0; idx < buildings.length; idx++) {
    const b = buildings[idx];
    if (!b.outer || b.outer.length < 3 || brought.has(b.id)) continue;
    if ((shouldSkip && shouldSkip(b)) || roofs?.merged.has(keys[idx])) continue;
    if (b.id === BLUT_HOUSE) blutYard = idx;
    gaps = holesOf(b.id);
    for (const way of hallsByHouse.get(b.id) ?? []) {
      fronts.push({ part: throughHall(way, b), index: idx });
      if (way.osm === blutEntry) climbers.push(...lanePlants(idx, way));
      if (way.finish === 'orderCourt') {
        const stems = new Part();
        climbers.push(...courtIvy(stems, idx, way));
        fronts.push({ part: stems, index: idx });
      }
    }

    // Preserve built-in coarse OSM Stephansdom skip even if caller omits shouldSkip
    const isStephansdom = (b.name || '').toLowerCase().includes('stephansdom');
    if (isStephansdom) {
      const [px, pz] = b.outer[0];
      if (Math.hypot(px - 220, pz - -275) < 95) continue;
    }

    const outer = ensureWinding(b.outer, true);
    const holes = (b.holes || []).filter((h) => h.length >= 3).map((h) => ensureWinding(h, false));

    const facade = facades[b.id];
    const plan = roofs?.models.has(keys[idx]) ? frontsMap.get(b.id) : undefined;
    const archetype = facade?.kind ?? classifyBuildingArchetype(b);
    const wallCol = new THREE.Color((plan?.wall && frontPaint(plan.wall.slice(plan.wall.indexOf('#')))) ?? facade?.wall ?? resolveWallColor(b));
    const base = plan?.base ?? facade?.base ?? plan?.wall, stone = base?.slice(Math.max(0, base.indexOf('#')));
    const baseCol = stone ? new THREE.Color(base === facade?.base ? stone : frontPaint(stone)) : wallCol; // without the name of the material before it
    if (facade?.trim) trims.set(idx, new THREE.Color(facade.trim));
    const roofCol = resolveRoofColor(b, archetype, roofs?.colors.get(keys[idx]));
    const surveyed = roofs?.models.get(keys[idx]);
    const known = surveyed && plan?.roof ? plan.roof(surveyed) : surveyed;
    const cut = known && plan?.clear ? without(known, plan.clear) : known, high = plan?.tilted, stray = plan?.stray;
    const model = cut && (high || stray) ? { ...cut, faces: cut.faces.filter((f) => (!high || f.rings[0].every((p) => f.y(p[0], p[1]) < high)) && !(stray && pointInRing(stray[0], stray[1], f.rings[0]))) } : cut;
    const upperStyle: UpperStyle = facade?.win ?? archetype;
    const upperMb = upperBuilders[upperStyle];
    const [usualBay, cols, twoStoreys] = upperGrid[upperStyle];
    const bHash = hashString(b.name || b.address || b.id);

    const yMin = b.minH || 0;
    // The survey gives us a roof and the line at which the walls start.
    // A raised building part (e.g. a glazed footbridge) also has a floor.
    if (yMin > 0 && b.h > yMin)
      triangulateFlatPolygon(corniceMb, outer, holes, yMin, wallCol.clone().multiplyScalar(0.8), idx, 6, true);
    const roofH = b.roofShape === 'flat' ? 0 : Math.max(0, b.roofH || 0);
    // above a neighbour of one storey a house has windows
    const outline = (model && (outer !== b.outer ? reverseOutline(model.outline[0]) : model.outline[0]))?.map((edge, e) => {
      const [[ax, az], [bx, bz]] = [outer[e], outer[(e + 1) % outer.length]];
      const len = Math.hypot(bx - ax, bz - az);
      if (!edge.party || len < 3) return edge;
      const beyond = footprints.at((ax + bx) / 2 + (bz - az) / len, (az + bz) / 2 - (bx - ax) / len);
      return beyond.length && beyond.every((i) => buildings[i].h < 7) ? { ...edge, party: false } : edge;
    });

    // Street-facing edges in this ring's winding (shops.json indexes the original OSM ring order)
    const streetEdges = new Map<number, [string, string]>();
    const nRing = outer.length;
    const reversed = outer !== b.outer;
    const toRing = (e: number) => (reversed ? (((nRing - 2 - e) % nRing) + nRing) % nRing : e);
    for (const [e, street, kind] of shops?.facades[b.id] ?? []) streetEdges.set(toRing(e), [street, kind]);
    outline?.forEach((edge, e) => {
      const [[ax, az], [bx, bz]] = [outer[e], outer[(e + 1) % nRing]];
      const len = Math.hypot(bx - ax, bz - az);
      const beyond = edge.party && len > 3 ? footprints.at((ax + bx) / 2 + (bz - az) / len, (az + bz) / 2 - (bx - ax) / len) : [];
      // the wall towards an undrawn second copy of the house is a front
      if (edge.street || beyond.some((i) => facades?.[buildings[i].id]?.copyOf === b.id)) streetEdges.set(e, ['', 'residential']);
    });
    // half of the front, by length, is higher
    const eaves = (outline ?? [])
      .flatMap((edge, e) => {
        const L = Math.hypot(outer[(e + 1) % nRing][0] - outer[e][0], outer[(e + 1) % nRing][1] - outer[e][1]) * (streetEdges.has(e) ? 8 : 1);
        return edge.party ? [] : edge.spans.map((s) => ({ y: Math.min(s.ya, s.yb), w: L * (s.b - s.a) }));
      })
      .sort((p, q) => p.y - q.y);
    let half = eaves.reduce((sum, s) => sum + s.w, 0) / 2;
    const yWallTop = eaves.find((s) => (half -= s.w) <= 0)?.y ?? Math.max(yMin + 0.5, b.h - roofH);

    const mezzanine =
      facade?.mezz ??
      (!facade && streetEdges.size > 0 && (archetype === 'gruenderzeit' || archetype === 'palais' || archetype === 'jugendstil') && yWallTop >= 16 && bHash % 3 !== 0);
    const gfTop = plan?.shop ?? Math.min(yWallTop, archetype !== 'historic_stone' && mezzanine ? 6.3 : 4.3);
    // whole rows of windows between the shop zone and the eaves
    const hasPlinth = archetype !== 'historic_stone' && streetEdges.size > 0 && yMin < gfTop - 0.2;
    const foot = hasPlinth ? gfTop : yMin;
    const rows = Math.max(1, facade?.storeys ? facade.storeys - (hasPlinth ? (mezzanine ? 2 : 1) : 0) : Math.round((yWallTop - foot) / (twoStoreys / 2)), Math.ceil((yWallTop - foot) / 5.2));
    const vScale = yWallTop - foot > 1.5 ? ((yWallTop - foot) * 2) / rows : twoStoreys;
    const bay = facade?.bay ? facade.bay / (upperStyle === 'ribbon' ? 2 : 1) : usualBay;
    const uScale = bay * cols;
    const shift = (bHash % 61) + (bHash % 2) * COLUMN_AXES;
    const bays = fitBays(outer, bay, cols, shift);
    const vAtGround = (yMin - foot) / vScale;
    // rows in the base colour above the shop zone
    const baseRows = hasPlinth ? Math.max(0, (facade?.baseRows ?? 0) - (mezzanine ? 2 : 1)) : 0;
    const yBase = foot + (baseRows * vScale) / 2;

    /** what stands before the walls, by edge */
    const screens: Array<Screen[] | undefined> = [];
    if (facade?.features && !plan) {
      const groundRows = hasPlinth ? (mezzanine ? 2 : 1) : 0;
      const site: FeatureSite = {
        ring: outer,
        idx,
        wallCol,
        yStorey: (storey) => foot + ((storey - 1 - groundRows) * vScale) / 2,
        yWallTop,
        yEaves: (e) => {
          const [main] = [...(outline?.[e].spans ?? [])].sort((p, q) => q.b - q.a - (p.b - p.a));
          return main ? Math.min(main.ya, main.yb) : yWallTop;
        },
        foot,
        style: upperStyle,
        grid: (style) => [style === upperStyle ? bay : upperGrid[style][0], upperGrid[style][1], vScale],
        walls: upperBuilders,
        sheets,
        trim: corniceMb,
        roof: roofMb,
        dome: mansardSkirtMb,
        finials,
      };
      for (const f of facade.features) {
        for (const [e, c] of coversOf(site, f)) (screens[e] ??= []).push(c);
        addFacadeFeature(site, f);
      }
    }

    // a wall on the same plane as that of a taller building would flicker against it
    const doubled = new Set<number>();
    for (let e = 0; e < nRing; e++) {
      const [ax, az] = outer[e];
      const [bx, bz] = outer[(e + 1) % nRing];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.5) continue;
      const over = (t: number, o: number) =>
        footprints.at(ax + (bx - ax) * t + (o * (az - bz)) / len, az + (bz - az) * t + (o * (bx - ax)) / len);
      // on one side of the wall both buildings, on the other neither
      const taller = (i: number) => {
        const top = buildings[i].h - (buildings[i].roofH || 0);
        return i !== idx && !shouldSkip?.(buildings[i]) && !buildings[i].minH && (top > yWallTop || (top === yWallTop && i < idx));
      };
      const shared = [0.04, 0.35, 0.65, 0.96].map((t) => {
        const a = over(t, 0.3);
        const c = over(t, -0.3);
        const [inner, outside] = a.includes(idx) ? [a, c] : [c, a];
        return inner.filter((i) => taller(i) && !outside.includes(i));
      });
      if (shared[0].some((i) => shared.every((l) => l.includes(i)))) doubled.add(e);
    }

    // neighbours that stand before a part of a front
    outer.forEach(([ax, az], e) => {
      const [bx, bz] = outer[(e + 1) % nRing], L = Math.hypot(bx - ax, bz - az);
      if (L < 1.2) return;
      const n = Math.ceil(L / 0.35);
      let open: { b: number; a: number; top: number } | null = null;
      for (let k = 0; k <= n + 1; k++) {
        const t = k / n, s = t * L;
        // out of the wall by a hand and by a foot: thin buttresses count, the next house in line does not
        const tops = k > n ? [] : footprints.at(ax + (bx - ax) * t + ((bz - az) / L) * 0.4, az + (bz - az) * t - ((bx - ax) / L) * 0.4).filter((i) => i !== idx && !buildings[i].minH).map((i) => buildings[i].h - (buildings[i].roofH || 0));
        const top = Math.max(0, ...tops);
        if (open && Math.abs(top - open.top) > 1.5) {
          if (open.top > 3) (screens[e] ??= []).push({ a: open.a <= 0.35 ? -9 : open.a - 0.35, b: k > n ? L + 9 : s, y0: -9, y1: open.top });
          open = null;
        }
        if (!open && k <= n) open = { a: s, b: s, top };
      }
    });
    // a front from photographs draws its walls to the very corner: a round beside it would be left open
    const drawnApart = new Set(plan?.lines.flatMap((l) => l.edges.map(toRing)));
    const isFront = (e: number) => !doubled.has(e) && !drawnApart.has(e) && (!outline || (outline[e].spans.length > 0 && (!outline[e].party || streetEdges.has(e))));
    const bends = bendsOf(outer, isFront, archetype === 'modern' ? 0.07 : 0.17);
    const reaches = reachOf(outer);
    const cutsOf = (e: number): [number, number] => [bends[e]?.cut ?? 0, bends[(e + 1) % nRing]?.cut ?? 0];

    if (model && outline) {
      const plinthSheetHere = archetype === 'palais' ? plinthSheets.palais : archetype === 'modern' ? plinthSheets.modern : plinthSheets.commercial;
      const zonesAt = new Map<number, Zone[]>();
      const plinthMb = archetype === 'palais' ? groundPalaisMb : archetype === 'modern' ? groundModernMb : groundCommercialMb;
      const blank = wallCol.clone().lerp(new THREE.Color('#b9b3a8'), 0.5);
      const scales = fitStoreys(outer, outline, foot, vScale);
      /** edges whose wall above the shops is built from photographs, and what rises behind it */
      const planned = new Map<number, number>();
      plan?.lines.forEach((l, i) => {
        const top = frontHeight(plan, i);
        for (const e of l.edges) planned.set(toRing(e), top);
      });
      // The measured return and the hand-drawn shopfront can end on
      // different planes. Back their junction with the diagonal of the
      // masonry pier, set inside both skins. This also joins two oblique
      // surveyed party walls at the exposed end of a terrace.
      for (let e = 0; e < nRing; e++) {
        const prev = (e + nRing - 1) % nRing;
        if (!planned.has(e) && !planned.has(prev) && outline[prev].party === outline[e].party) continue;
        if (doubled.has(e) || doubled.has(prev) || bends[e]) continue;
        const [x, z] = outer[e];
        const inset = ([u, v]: Pt2, sign: number): Pt2 => {
          const dx = u - x, dz = v - z, len = Math.hypot(dx, dz) || 1;
          const along = Math.min(0.21, len * 0.35) / len, across = sign * 0.012 / len;
          return [x + along * dx - across * dz, z + along * dz + across * dx];
        };
        const [a,b] = inset(outer[prev], -1), [c,d] = inset(outer[(e+1)%nRing], 1);
        if (!pointInRing((a+c)/2, (b+d)/2, outer)) continue;
        const top = Math.min(gfTop > 0 ? gfTop : 4, yWallTop);
        if (top < yMin + 0.1) continue;
        pushTri(corniceMb, [a,yMin,b], [a,top,b], [c,top,d], [0,0], [0,1], [1,1], baseCol, idx);
        pushTri(corniceMb, [a,yMin,b], [c,top,d], [c,yMin,d], [0,0], [1,1], [1,0], baseCol, idx);
      }
      const hollow = plan?.open && plan.bare ? new Set(plan.bare.flatMap((o) => (typeof o === 'number' ? [toRing(o)] : []))) : undefined;
      const behind = plan ? outline.map((edge, e) => planned.has(e) ? aboveFront(edge, planned.get(e)!, plan.clear) : edge) : outline;
      // Thin closures behind a cornice need no second projecting cornice or gutter.
      const verges = plan ? behind.map((edge, e) => planned.has(e) ? { ...edge, spans: edge.spans.filter(s => Math.min(s.ya, s.yb) > planned.get(e)! + 0.5) } : edge) : behind;
      if (plan) {
        const part = drawFront(plan, outer, toRing, facade?.kind, frontPieces);
        // A hand-built crown replaces the surveyed tower. Join the
        // interrupted roof slopes over the attic floor. Keep courtyards open.
        if (known && plan.clear && planned.size) {
          const deck = Math.min(plan.clear, ...planned.values(), ...known.faces.flatMap((f) => f.rings[0].map(([x, z]) => f.y(x, z)))) - 0.04;
          triangulateFlatPolygon(mansardSkirtMb, outer, holes, deck, roofCol, idx);
          for (const [e, top] of planned) {
            if (top <= deck) continue;
            const a = outer[e], b = outer[(e + 1) % nRing];
            part.on(a, b, (q, length) => q.box(plan.wall, 0, length, deck, top, 0, 0.38));
          }
        }
        for (const line of plan.atticTrim ?? []) {
          for (const original of plan.lines[line].edges) {
            const e = toRing(original);
            verges[e] = { ...verges[e], spans: [] };
          }
        }
        if (plan.atticDepth) for (const [line, depth] of Object.entries(plan.atticDepth)) {
          for (const original of plan.lines[Number(line)].edges) {
            const e = toRing(original);
            recessedAttic(part, outer[e], outer[(e + 1) % nRing], behind[e], planned.get(e)!, depth, plan.wall);
            behind[e] = verges[e] = { ...behind[e], spans: [] };
          }
        }
        fronts.push({ part: openFront(part, b.id), index: idx });
      }
      outer.forEach((p1, e) => {
        const p2 = outer[(e + 1) % nRing];
        const edge = outline[e];
        if (doubled.has(e) || !edge.spans.length) return;
        const plinth = archetype !== 'historic_stone' && (streetEdges.has(e) || planned.has(e)) && yMin < gfTop - 0.2 && edge.spans.every((s) => Math.min(s.ya, s.yb) >= gfTop);
        const more = { cut: cutsOf(e), reach: reaches[e], covers: screens[e] };
        const zones: Zone[] = [];
        zonesAt.set(e, zones);
        const uEnd = bays[e][0] + Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) * bays[e][1];
        // where a front draws its ground floor itself, with openings deeper than the wall, no wall of ours may stand
        if (plinth && !hollow?.has(e)) {
          addPlinthEdge(plinthMb, outer, e, yMin, gfTop, baseCol, idx, more.cut, !!plan);
          zones.push({ mb: plinthMb, sheet: plinthSheetHere, y0: yMin, y1: gfTop, v0: yMin / PLINTH_TEX_HEIGHT, vScale: PLINTH_TEX_HEIGHT, u: 0, col: baseCol });
        }
        if (planned.has(e)) {
          if (behind[e].spans.length) addProfiledWall(backMb, p1, p2, planned.get(e)!, behind[e], blank, idx, [0, 0], 8);
          return;
        }
        if (!streetEdges.has(e) && !b.isPart && yMin < 1 && !facade?.features?.length) {
          const [main] = [...edge.spans].sort((p, q) => q.b - q.a - (p.b - p.a));
          if (main.b - main.a > 0.9) clutter.push({ p: p1, q: p2, y0: yMin, y1: Math.min(main.ya, main.yb), building: idx, axes: edge.party ? null : [bays[e][0] * cols, bays[e][1] * cols], gaps, above: gfTop });
        }
        if (edge.party && !streetEdges.has(e)) addProfiledWall(backMb, p1, p2, yMin, edge, blank, idx, [0, 0], 8);
        else {
          const scale = scales[e];
          const yTone = foot + (baseRows * scale) / 2;
          if (plinth && baseRows && edge.spans.every((s) => Math.min(s.ya, s.yb) >= yTone)) {
            const band = { ...edge, spans: edge.spans.map((s) => ({ ...s, ya: yTone, yb: yTone })) };
            addProfiledWall(upperMb, p1, p2, gfTop, band, baseCol, idx, bays[e], scale, 0, cols, more);
            addProfiledWall(upperMb, p1, p2, yTone, edge, wallCol, idx, bays[e], scale, baseRows / 2, cols, more);
            zones.push({ mb: upperMb, sheet: sheets[upperStyle], y0: gfTop, y1: yTone, v0: 0, vScale: scale, u: uEnd, col: baseCol });
            zones.push({ mb: upperMb, sheet: sheets[upperStyle], y0: yTone, y1: Infinity, v0: baseRows / 2, vScale: scale, u: uEnd, col: wallCol });
          } else {
            addProfiledWall(upperMb, p1, p2, plinth ? gfTop : yMin, edge, wallCol, idx, bays[e], scale, plinth ? 0 : PLAIN + (yMin - foot) / scale, cols, more);
            zones.push({ mb: upperMb, sheet: sheets[upperStyle], y0: plinth ? gfTop : yMin, y1: Infinity, v0: plinth ? 0 : PLAIN + (yMin - foot) / scale, vScale: scale, u: uEnd, col: wallCol });
          }
        }
      });
      bends.forEach((bend, i) => {
        if (!bend) return;
        const e = (i + nRing - 1) % nRing;
        const top = Math.min(outline[e].spans.at(-1)!.yb, outline[i].spans[0].ya);
        (zonesAt.get(e) ?? []).forEach((z, k) => addRound(bend, { ...z, y1: Math.min(z.y1, top) }, idx, k < 2));
      });
      const moulded = archetype !== 'modern';
      const reach = !moulded ? 0.16 : archetype === 'palais' || archetype === 'gruenderzeit' ? 0.5 : 0.36;
      const quadTo = (mb: MeshBuilder): Quad => (a, b, c, d, color) => {
        pushTri(mb, a, b, c, [0, 0], [0, 1], [1, 1], color, idx);
        pushTri(mb, a, c, d, [0, 0], [1, 1], [1, 0], color, idx);
      };
      const trimQuad = quadTo(corniceMb);
      const fineQuad = quadTo(fineMb);
      const skipped = (e: number) => doubled.has(e);
      const slopeAt = (e: number, s: { a: number; b: number; ya: number; yb: number }) => {
        const [p, q] = [outer[e], outer[(e + 1) % nRing]];
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        const m = (s.a + s.b) / 2;
        const [x, z] = [p[0] + (q[0] - p[0]) * m - ((q[1] - p[1]) / L) * 0.3, p[1] + (q[1] - p[1]) * m + ((q[0] - p[0]) / L) * 0.3];
        return model.faces.find((f) => f.pitch > 0.14 && Math.abs(f.y(x, z) - (s.ya + s.yb) / 2) < 0.3 + f.pitch * 0.4 && pointInRing(x, z, f.rings[0]));
      };
      addEaves(trimQuad, fineQuad, outer, verges, skipped, wallCol, { reach, height: moulded ? 0.62 : 0.3, moulded, gutter: (e, s) => !!slopeAt(e, s) }, bends);
      const paint = roofs?.ridges?.[keys[idx]];
      const painted = paint && new THREE.Color().setRGB(paint[0] / 255, paint[1] / 255, paint[2] / 255, THREE.SRGBColorSpace);
      addVerges(trimQuad, outer, verges, skipped, painted ?? VERGE, idx);
      addRidges(trimQuad, findRidges(model.faces), painted);
      for (const e of streetEdges.keys()) {
        const [p, q] = [outer[e], outer[(e + 1) % nRing]];
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (skipped(e) || outline[e].party) continue;
        for (const s of outline[e].spans) {
          const f = (s.b - s.a) * L > 3 && s.ya >= 8 && isLevel(s, L) ? slopeAt(e, s) : undefined;
          if (f && f.pitch > 0.3 && f.pitch < 1.8) addSnowGuard(fineQuad, p, q, s, f, model.pieces.filter((o) => o.kind !== PieceKind.Chimney || o.y < s.ya + 3).map((o) => ({ x: o.x, z: o.z, r: Math.max(o.l, o.w) / 2 + 0.15 })));
        }
        // a downpipe where the front meets its neighbour
        const top = outline[e].spans[0];
        if (top && !planned.has(e) && L > 7 && yMin < 1 && top.ya >= 8 && outline[(e + nRing - 1) % nRing].party) {
          const [ux, uz] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
          pipes.push({ x: p[0] + ux * 0.22 + uz * 0.1, z: p[1] + uz * 0.22 - ux * 0.1, y0: yMin, y1: top.ya - (moulded ? 0.5 : 0.1), building: idx });
        }
      }
      addParapets(corniceMb, outer, outline, model, wallCol.clone().multiplyScalar(0.95), idx);
      const courts = (b.holes || [])
        .filter((h) => h.length >= 3)
        .map((h, k) => ({ ring: ensureWinding(h, false), tops: model.outline[k + 1], reversed: signedAreaXZ(h) > 0 }));
      for (const { ring, tops, reversed: turned } of courts) {
        const edges = turned ? reverseOutline(tops) : tops;
        const courtBays = fitBays(ring, bay, cols, shift);
        const courtReach = reachOf(ring);
        const courtScales = fitStoreys(ring, edges, foot, vScale);
        ring.forEach((p1, e) => {
          const p2 = ring[(e + 1) % ring.length];
          const tops = edges[e].spans.map((s) => Math.min(s.ya, s.yb));
          if (tops.length && yMin < 1) clutter.push({ p: p1, q: p2, y0: yMin, y1: Math.min(...tops), building: idx, axes: [courtBays[e][0] * cols, courtBays[e][1] * cols], gaps, above: gfTop });
          addProfiledWall(upperMb, p1, p2, yMin, edges[e], wallCol.clone().multiplyScalar(0.9), idx, courtBays[e], courtScales[e], PLAIN + (yMin - foot) / courtScales[e], cols, { reach: courtReach[e] });
        });
        addEaves(trimQuad, fineQuad, ring, edges, () => false, wallCol.clone().multiplyScalar(0.95), { reach: 0.14, height: 0.14, moulded: false, gutter: () => true });
        addVerges(trimQuad, ring, edges, () => false, VERGE, idx);
      }
      addModelledRoof({ tiles: roofMb, slates: slateMb, seams: mansardSkirtMb, gravel: gravelMb, plain: corniceMb }, upperMb, model, wallCol, idx, uScale, vScale, cols, outer, outline);
      measuredFurniture(model, idx, deck, pieces);
      furnishTerraces(deck, model, idx, keys[idx], (ring) => Math.atan2(...(longest(ring).reverse() as Pt2)));
      if (model.unseen && !b.isPart && yWallTop >= 9) furnishRoof(model, idx, archetype, bHash, { chimneys, dormers, skylights, hvacUnits, deck });
      if (yMin < 1.0 && yWallTop >= 3.5 && streetEdges.size && (archetype !== 'historic_stone' || poisByBuilding.has(b.id))) {
        collectShopJobs(b, idx, outer, streetEdges, toRing, archetype, gfTop, bHash, baseCol, facade && !!facade.arch);
      }
      place(idx);
      continue;
    }

    // 1. Multi-Zone Archetype Wall Extrusion
    if (yWallTop > yMin + 0.2) {
      if (archetype === 'historic_stone') {
        addWallRing(upperMb, outer, yMin, yWallTop, wallCol, idx, uScale, vScale, bays, undefined, 0, sheets[upperStyle]);
        if (yMin < 1.0 && yWallTop >= 3.5 && poisByBuilding.has(b.id)) {
          collectShopJobs(b, idx, outer, streetEdges, toRing, archetype, gfTop, bHash, baseCol);
        }
        for (const h of holes) {
          addWallRing(upperMb, h, yMin, yWallTop, wallCol.clone().multiplyScalar(0.92), idx, uScale, vScale);
        }
      } else {
        const upperStart = Math.max(yMin, gfTop);
        const isStreet = (e: number) => streetEdges.has(e) && !doubled.has(e);
        if (yMin < gfTop - 0.2) {
          const plinthMb = archetype === 'palais' ? groundPalaisMb : archetype === 'modern' ? groundModernMb : groundCommercialMb;
          for (const e of streetEdges.keys()) if (isStreet(e)) addPlinthEdge(plinthMb, outer, e, yMin, gfTop, baseCol, idx);
          addWallRing(upperMb, outer, yMin, yWallTop, wallCol, idx, uScale, vScale, bays, (e) => !isStreet(e) && !doubled.has(e), vAtGround, sheets[upperStyle]);
          if (yWallTop > upperStart + 0.2) {
            addWallRing(upperMb, outer, upperStart, yBase, baseCol, idx, uScale, vScale, bays, isStreet, 0, sheets[upperStyle]);
            addWallRing(upperMb, outer, yBase, yWallTop, wallCol, idx, uScale, vScale, bays, isStreet, baseRows / 2, sheets[upperStyle]);
          }
        } else if (yWallTop > upperStart + 0.2) {
          addWallRing(upperMb, outer, upperStart, yWallTop, wallCol, idx, uScale, vScale, bays, (e) => !doubled.has(e), 0, sheets[upperStyle]);
        }

        if (yMin < 1.0 && yWallTop >= 3.5 && streetEdges.size) {
          collectShopJobs(b, idx, outer, streetEdges, toRing, archetype, gfTop, bHash, baseCol, facade && !!facade.arch);
        }
        for (const h of holes) {
          addWallRing(upperMb, h, yMin, yWallTop, wallCol.clone().multiplyScalar(0.9), idx, uScale, vScale);
        }
      }

      // Sculpted 3D eaves cornice overhang on historic buildings >= 9m tall
      if (yWallTop >= 9.0 && !isStephansdom) {
        if (archetype === 'modern') {
          // Crisp minimalist stone coping band
          addCorniceRim(corniceMb, outer, yWallTop, wallCol.clone().multiplyScalar(0.98), idx, 0.16, 0.34);
        } else {
          const outset = archetype === 'palais' || archetype === 'gruenderzeit' ? 0.4 : 0.32;
          addCorniceRim(corniceMb, outer, yWallTop, wallCol, idx, outset, 0.64);
        }
      }
    }

    // 2. Authentic Multi-Slope Rooftops & Rooftop Clutter
    const allowProps = !isStephansdom && !b.isPart && b.h >= 14;
    if (b.roofShape === 'flat' || roofH < 0.25) {
      triangulateFlatPolygon(gravelMb, outer, holes, yWallTop, roofCol, idx, ROOF_SPAN.gravel);
      addWallRing(corniceMb, outer, yWallTop, yWallTop + 0.68, wallCol.clone().multiplyScalar(0.95), idx, 8, 8);

      // Modern / Post-War Infill Rooftop Penthouse Setbacks + HVAC Mechanical Boxes + Skylights!
      if (b.h >= 12 && archetype !== 'historic_stone' && !isStephansdom) {
        const area = Math.abs(signedAreaXZ(outer));
        if (!b.isPart && area >= 120 && (archetype === 'modern' || (b.roofShape === 'flat' && b.h >= 18))) {
          const pentRing = offsetPolygon(outer, Math.min(3.2, Math.sqrt(area) * 0.16), true);
          if (pentRing && holes.length === 0) {
            const pentH = archetype === 'modern' ? 2.9 : 2.3;
            const pentTop = yWallTop + pentH;
            addWallRing(
              upperBuilders.modern,
              pentRing,
              yWallTop,
              pentTop,
              wallCol.clone().multiplyScalar(0.96),
              idx,
              9.0,
              5.8
            );
            triangulateFlatPolygon(gravelMb, pentRing, [], pentTop, roofCol.clone().multiplyScalar(0.92), idx, ROOF_SPAN.gravel);
            addWallRing(corniceMb, pentRing, pentTop, pentTop + 0.35, wallCol.clone().multiplyScalar(0.9), idx, 8, 8);

            const pObb = computeOBB(pentRing);
            hvacUnits.push({
              x: pObb.cx + pObb.cos * Math.min(2.2, pObb.halfLong * 0.35),
              y: pentTop,
              z: pObb.cz + pObb.sin * Math.min(2.2, pObb.halfLong * 0.35),
              angle: pObb.angle,
              scale: 0.95,
            });
            if (pObb.halfLong > 4.5) {
              skylights.push({
                x: pObb.cx - pObb.cos * Math.min(2.5, pObb.halfLong * 0.35),
                y: pentTop + 0.12,
                z: pObb.cz - pObb.sin * Math.min(2.5, pObb.halfLong * 0.35),
                angle: pObb.angle,
                scale: 1.05,
                pitch: 0.0,
              });
            }
          } else {
            const obb = computeOBB(outer);
            if (pointInRing(obb.cx, obb.cz, outer)) {
              hvacUnits.push({ x: obb.cx, y: yWallTop, z: obb.cz, angle: obb.angle, scale: 1.0 });
            }
          }
        } else if (area >= 110 && bHash % 3 === 0) {
          // Tasteful HVAC unit or flat skylight on flat-roofed modern/commercial annexes & terraces
          const obb = computeOBB(outer);
          if (pointInRing(obb.cx, obb.cz, outer) && obb.halfShort >= 3.2) {
            if (bHash % 2 === 0) {
              hvacUnits.push({ x: obb.cx, y: yWallTop, z: obb.cz, angle: obb.angle, scale: 0.9 });
            } else {
              skylights.push({ x: obb.cx, y: yWallTop + 0.12, z: obb.cz, angle: obb.angle, scale: 1.0, pitch: 0.0 });
            }
          }
        }
      }
    } else if (b.roofShape === 'pyramidal') {
      addPyramidalRoof(roofMb, outer, yWallTop, b.h, roofCol, idx, finials);
    } else if (b.roofShape === 'dome' || b.roofShape === 'onion') {
      addDomeOrOnionRoof(mansardSkirtMb, outer, yWallTop, roofH, b.roofShape === 'onion', roofCol, idx, finials);
    } else {
      // Promote explicit `mansard` + ~14% of grand Ringstraße/Palais/Jugendstil blocks (without explicit roofColor)
      // to true 2-Tier French/Viennese Slate/Copper Mansard Roofs!
      const promoteToMansard =
        b.roofShape === 'mansard' ||
        (!b.isPart &&
          b.roofShape === 'hipped' &&
          !b.roofColor &&
          b.h >= 27.5 &&
          roofH >= 3.8 &&
          (archetype === 'palais' || archetype === 'gruenderzeit' || archetype === 'jugendstil') &&
          bHash % 7 === 0);

      let builtMansard = false;
      if (promoteToMansard) {
        const mansardCol =
          b.roofMat === 'copper' || (archetype === 'jugendstil' && bHash % 2 === 0)
            ? new THREE.Color('#539d86')
            : new THREE.Color('#5b6470');
        builtMansard = addTwoTierMansardRoof(
          mansardSkirtMb,
          corniceMb,
          outer,
          holes,
          yWallTop,
          roofH,
          mansardCol,
          wallCol,
          idx,
          chimneys,
          dormers,
          skylights,
          allowProps
        );
      }

      if (!builtMansard) {
        addPitchedRoof(
          roofMb,
          upperMb,
          outer,
          holes,
          yWallTop,
          roofH,
          b.roofShape,
          b.roofOrient,
          b.roofDir,
          roofCol,
          wallCol,
          idx,
          ROOF_SPAN.tile,
          chimneys,
          dormers,
          skylights,
          allowProps
        );
      }
    }
    place(idx);
  }

  const walls = (sheet: Sheet, accent?: string) => facadeMaterial(sheet, accent);
  const groundCommercialMat = walls(plinthSheets.commercial);
  const groundPalaisMat = walls(plinthSheets.palais);
  const groundModernMat = walls(plinthSheets.modern);
  const dormerMat = walls(named('dormer', () => dormerSheet()));

  const upperMats: Record<UpperStyle, THREE.MeshStandardMaterial> = {
    gruenderzeit: walls(sheets.gruenderzeit),
    palais: walls(sheets.palais),
    biedermeier: walls(sheets.biedermeier),
    jugendstil: walls(sheets.jugendstil),
    modern: walls(sheets.modern),
    historic_stone: walls(sheets.historic_stone),
    shutters: walls(sheets.shutters, '#3f5f4a'),
    ribbon: walls(sheets.ribbon),
    french: walls(sheets.french),
  };

  const corniceMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.85,
    metalness: 0.02,
  });

  const roofMaterial = covered(laidByHand(new THREE.MeshStandardMaterial({ map: once('tile', () => stocked('tile', tileTexture())), vertexColors: true, roughness: 0.8, metalness: 0.05 }), 16, 18));

  const mansardMaterial = covered(laidByHand(new THREE.MeshStandardMaterial({ map: once('seam', () => stocked('seam', seamTexture())), vertexColors: true, roughness: 0.68, metalness: 0.16 }), 0, 0, 0.6));

  const slateMaterial = covered(laidByHand(new THREE.MeshStandardMaterial({ map: once('slate', () => stocked('slate', slateTexture())), vertexColors: true, roughness: 0.62, metalness: 0.04 }), 8, 12));
  const gravelMaterial = covered(strewn(new THREE.MeshStandardMaterial({ map: once('gravel', () => stocked('gravel', gravelTexture())), vertexColors: true, roughness: 0.95 })), ROOF_SPAN.gravel);
  gaps = null;

  const group = new THREE.Group();
  group.name = 'buildings';

  const addBatched = (mb: MeshBuilder, mat: THREE.Material, own?: typeof trims) => {
    if (!mb.count) return;
    const mesh = new THREE.Mesh(finalizeGeometry(mb, own), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const pieceMbs: Record<Cover, MeshBuilder> = { tile: roofMb, slate: slateMb, seam: mansardSkirtMb, render: createBuilder(), brick: createBuilder(), sheet: createBuilder(), glass: createBuilder() };
  group.add(buildFinials(finials));
  group.add(buildDeckItems(deck));
  group.add(
    buildRoofPieces(pieces, (cover, corners, uv, colors, building) => {
      const mb = pieceMbs[cover];
      const span = cover in ROOF_SPAN ? ROOF_SPAN[cover as keyof typeof ROOF_SPAN] : 1;
      const [p, q, r] = uv.map(([u, v]): [number, number] => [u / span, v / span]);
      pushTri(mb, ...corners, p, q, r, colors[0], building);
      if (colors.length > 1) colors.forEach((c, i) => mb.tint(3 - i, c));
    }, (corners, color, building, axes) => {
      const u = (building * 5) % 61;
      const [a, b, c, d] = corners;
      dormerMb.frame = frameOf([a[0], a[2]], [b[0], b[2]], Math.hypot(b[0] - a[0], b[2] - a[2]) / axes, Math.abs(c[1] - b[1]) || 1.7, -1, 99);
      pushTri(dormerMb, a, b, c, [u, 0], [u + axes, 0], [u + axes, 1], color, building);
      pushTri(dormerMb, a, c, d, [u, 0], [u + axes, 1], [u, 1], color, building);
      dormerMb.frame = null;
    })
  );
  group.add(buildPipes(pipes));
  group.add(buildWallClutter(clutter));

  addBatched(dormerMb, dormerMat);
  addBatched(pieceMbs.render, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));
  addBatched(pieceMbs.brick, laidByHand(new THREE.MeshStandardMaterial({ map: once('brick', () => stocked('brick', brickTexture())), vertexColors: true, roughness: 0.92 }), 8, 26, 0.3));
  addBatched(pieceMbs.sheet, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.12 }));
  const panes = addBatched(pieceMbs.glass, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.14, metalness: 0.05, envMapIntensity: 0.7 }));
  if (panes) panes.castShadow = false;
  addBatched(groundCommercialMb, groundCommercialMat);
  addBatched(groundPalaisMb, groundPalaisMat);
  addBatched(groundModernMb, groundModernMat);

  (Object.keys(upperBuilders) as UpperStyle[]).forEach((arch) => {
    const mesh = addBatched(upperBuilders[arch], upperMats[arch], trims);
    if (mesh) mesh.userData.buried = true;
  });

  const lines = addBatched(corniceMb, corniceMat);
  if (lines) lines.userData.span = 5;
  const backMat = copyMaterial(corniceMat);
  mark(backMat, 'G_PLASTER', 'G_BACK');
  const backs = addBatched(backMb, backMat);
  if (backs) backs.userData.buried = true;
  const fine = addBatched(fineMb, corniceMat);
  if (fine) {
    fine.castShadow = false;
    fine.userData.fine = 0.17;
    fine.userData.span = 5;
  }
  for (const [mb, mat] of [[roofMb, roofMaterial], [mansardSkirtMb, mansardMaterial], [slateMb, slateMaterial], [gravelMb, gravelMaterial]] as const) {
    const mesh = addBatched(mb, mat);
    if (mesh) mesh.userData.span = 4;
  }

  const emissiveMaterials: THREE.MeshStandardMaterial[] = [
    groundCommercialMat,
    groundPalaisMat,
    groundModernMat,
    dormerMat,
    ...Object.values(upperMats),
  ];

  const lights = fronts.flatMap(({ part, index }) => lanterns(part).map((lantern) => ({ index, lantern })));
  const { list: drawn, lit: kitMaterials } = frontMeshes(fronts);
  if (drawn.length) group.add(...drawn);
  if (climbers.length) group.add(...climbers);
  if (blutYard >= 0) {
    const part = new Part();
    drawBlutYard(part);
    for (const mesh of frontMeshes([{ part, index: blutYard }]).list) {
      mesh.userData.rigid = true;
      group.add(mesh);
    }
  }

  if (shops) group.add(buildShopfronts(shopJobs, emissiveMaterials).group);

  const stacks = pieces.filter(({ piece }) => piece.kind === PieceKind.Chimney && piece.h > 1.2);
  const chimneyTops = stacks.map(({ piece: c }) => ({ x: c.x, y: c.y + c.h + 0.5, z: c.z }));

  return { group, emissiveMaterials, kitMaterials, chimneyTops, lights };
}
