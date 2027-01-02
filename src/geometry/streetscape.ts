import { copyMaterial } from '../render/copyMaterial';
import { joined } from './joined';
import { blueLines, blueRows, blueVariant, castLines, historic, plateHistory, plateShape } from './streetPlate';
import { lettering, type Written } from './heroes/epitaphs';
import { prepareStairInk, stairMap, stairCells } from './stairInk';
import { landmarkLamp, spanMasts } from './lampFeet';
import { rimSeat } from './michaelerplatzPlan';
import { hands, handCorner, fitHands } from './clockHands';
import { guideposts } from './guideposts';
import { bins } from './litterBin';
import { gardenTables, hash, kioskExtras, roundTable, streetUmbrellas, underUmbrella } from './cafeLayout';
import { buildFlights, stationAt } from './stairFlights';
import { stairwell, warningFields, type Entrance } from './stairwell';
import { rememberEntrances } from './entranceWalk';
import * as THREE from 'three';
import { breath, due } from '../render/breath';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { bush, hedge, plantMat } from './trees';
import { setShapes } from '../render/detail';
import { mark } from '../render/shading';
import { CLOSE, instanced, instancedM, Kit, still, type P3, type Xf } from './kit';
import { signalLens } from './signalLens';
import { printed } from './press';
import { preparePrints, plateEnamel, printSheet, type Print } from './prints';
import { buildRailings, RUNS } from './railings';
import { streetKiosk } from './kiosk';
import { Part, meshes } from './heroes/iconicKit';
import { counterSkin } from './heroes/counter';
import { terraceLevel } from './terrace';

// Street furniture at real OSM / Stadt Wien OGD positions (scripts/build_streetscape.py).
// Every item type is one vertex-coloured merged geometry drawn as a single InstancedMesh;
// glowing parts share the lamp material so the mood switcher lights them at night.

type Yaw = number;
export interface StreetscapeData {
  lamps: Array<[string, number, number, Yaw, number?, number?, number?, number?, number?]>;
  benches: Array<[number, number, Yaw, string]>;
  benchLines: Array<{ pts: [number, number][]; v: string }>;
  bins: Array<[number, number, Yaw, string]>;
  bollards: Array<[number, number, Yaw, string]>;
  bikeRacks: Array<[number, number, Yaw, number]>;
  citybikes: Array<[number, number, Yaw, number]>;
  postBoxes: Array<[number, number, Yaw, string]>;
  columns: Array<[number, number, Yaw, string]>;
  cityLights: Array<[number, number, Yaw, number]>;
  phones: Array<[number, number, Yaw]>;
  fountains: Array<[number, number, Yaw, string, number]>;
  stairwells: Entrance[];
  elevators: Array<[number, number, Yaw]>;
  info: Array<[number, number, Yaw, string]>;
  signals: Array<[number, number, Yaw, number]>;
  vending: Array<[number, number, Yaw, string, number]>;
  shelters: Array<[number, number, Yaw, number, number, string?]>;
  /** kind, index of the outline edge left open (-1: none), outline as x, z, x, z, … */
  pavilions?: Array<[string, number, number[]]>;
  taxi: Array<[number, number, Yaw]>;
  treeGrates: Array<[number, number, Yaw]>;
  planters: Array<[number, number][]>;
  pots: Array<[number, number, Yaw]>;
  kiosks: Array<[number, number, Yaw, number, string]>;
  schanigarten: Array<{ x: number; z: number; r: Yaw; w: number; d: number; k: string; s: number; n: string; uc: number; ur: number; col: string; seen?: number; furl?: number }>;
  /** as they stand on the orthophoto, scripts/build_umbrellas.py; `on`: key of the roof they stand on */
  umbrellas?: Array<{ x: number; z: number; w: number; d: number; r: Yaw; col: string; k?: string; on?: string }>;
  /** laid with a white cloth, on the orthophoto */
  tables?: Array<{ x: number; z: number; r: Yaw }>;
  /** street name plates on walls */
  /** street plates; the last number raises one over what stands at the usual height, metres */
  signs?: Array<[number, number, Yaw, string, number?]>;
}

let loaded: StreetscapeData | null = null;

function stairLevels(data: StreetscapeData, roads: {surfaces: [string,string,number,number,...number[][]][]}) {
  const stations=data.stairwells.map(s=>{
    const [hx,hz]=stairwell(s,data.pavilions).at(-.12);
    s.level=GROUND;
    return {s,hx,hz};
  });
  // Match the furniture worker's highest polygon at the stair head.
  // Keep just the scalar levels after the road polygons are released.
  for (const surface of roads.surfaces) {
    const y = surface[2], ring = surface[4];
    if (y <= .2 || !ring) continue;
    let x0=Infinity, x1=-Infinity, z0=Infinity, z1=-Infinity;
    for (let j=0;j<ring.length;j+=2) {
      x0=Math.min(x0,ring[j]); x1=Math.max(x1,ring[j]);
      z0=Math.min(z0,ring[j+1]); z1=Math.max(z1,ring[j+1]);
    }
    for (const t of stations) {
      if (y<=(t.s.level ?? .2) || t.hx<x0 || t.hx>x1 || t.hz<z0 || t.hz>z1) continue;
      if (inRing(t.hx,t.hz,ring) && !surface.slice(5).some(h=>inRing(t.hx,t.hz,h as number[]))) t.s.level=y;
    }
  }
}

export function setStreetscapeData(d: StreetscapeData | null, roads?: Parameters<typeof stairLevels>[1] | null) {
  if (d && roads) stairLevels(d,roads);
  loaded = d;
  if (d) rememberEntrances(d);
}

export function getStreetscapeData(): StreetscapeData | null {
  return loaded;
}

const GROUND = 0.2;

type SurfRec = { y: number; bb: number[]; rings: number[][] };
const surfCells = new Map<number, SurfRec[]>();
const parkRecs: SurfRec[] = [];

function inRing(x: number, z: number, r: number[]): boolean {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > z !== r[j + 1] > z && x < ((r[j] - r[i]) * (z - r[i + 1])) / (r[j + 1] - r[i + 1] + 1e-12) + r[i]) inside = !inside;
  return inside;
}

/** Index the paved-surface polygons (roads-detail.json) so furniture stands on kerbs and sidewalks. */
export function setStreetscapeSurfaces(
  d: { surfaces: Array<[string, string, number, number, ...number[][]]> } | null,
  parks: Array<{ kind?: string; outer: [number, number][] }> = []
) {
  surfCells.clear();
  parkRecs.length = 0;
  for (const p of parks) {
    const r = p.outer.flat();
    const xs = r.filter((_, i) => i % 2 === 0), zs = r.filter((_, i) => i % 2 === 1);
    parkRecs.push({ y: p.kind === 'grass' ? 0.16 : 0.1, bb: [Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], rings: [r] });
  }
  for (const [, , y, , ...rings] of d?.surfaces ?? []) {
    const o = rings[0];
    if (!o) continue;
    const bb = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < o.length; i += 2) {
      bb[0] = Math.min(bb[0], o[i]); bb[1] = Math.min(bb[1], o[i + 1]);
      bb[2] = Math.max(bb[2], o[i]); bb[3] = Math.max(bb[3], o[i + 1]);
    }
    const rec = { y, bb, rings };
    for (let gx = Math.floor(bb[0] / 8); gx <= Math.floor(bb[2] / 8); gx++)
      for (let gz = Math.floor(bb[1] / 8); gz <= Math.floor(bb[3] / 8); gz++) {
        const k = gx * 100003 + gz;
        const l = surfCells.get(k);
        if (l) l.push(rec);
        else surfCells.set(k, [rec]);
      }
  }
}

/** Surface height at (x, z): highest paved polygon containing it, as streets.ts renders it. */
function gy(x: number, z: number): number {
  const raised = terraceLevel(x, z);
  if (raised !== null) return raised;
  let best = -Infinity;
  for (const s of surfCells.get(Math.floor(x / 8) * 100003 + Math.floor(z / 8)) ?? []) {
    if (s.y <= best || x < s.bb[0] || x > s.bb[2] || z < s.bb[1] || z > s.bb[3]) continue;
    if (inRing(x, z, s.rings[0]) && !s.rings.slice(1).some((h) => inRing(x, z, h))) best = s.y;
  }
  if (best > -Infinity) return best;
  for (const p of parkRecs)
    if (x >= p.bb[0] && x <= p.bb[2] && z >= p.bb[1] && z <= p.bb[3] && inRing(x, z, p.rings[0])) best = Math.max(best, p.y);
  return best > -Infinity ? best : GROUND;
}

const bodyMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.12 });
const linen = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
mark(linen, 'G_CLEAN');
/** A square cloth over a table: `half` its width, hanging down by `drop`, in folds and lower at the corners; the top lies at 0. */
function drape(half: number, drop: number, n: number): THREE.BufferGeometry {
  const at: number[] = [0, 0, 0], index: number[] = [], fine = n > 12;
  // out from the edge of the table, down, and how deep the folds are there
  const rings = fine ? [[-0.006, 0, 0], [0.004, -0.008, 0], [0.012, -0.35, 0.35], [0.02, -0.7, 0.75], [0.026, -1, 1]] : [[0, 0, 0], [0.02, -1, 0]];
  for (const [out, down, deep] of rings)
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), corner = Math.min(Math.abs(c), Math.abs(s)) / Math.max(Math.abs(c), Math.abs(s));
      // a square with rounded corners
      const r = half / Math.max(Math.abs(c), Math.abs(s), (Math.abs(c) + Math.abs(s)) * 0.735);
      const fold = deep * (0.007 * Math.sin(a * 17 + 1.3) + 0.005 * Math.sin(a * 29) + 0.04 * corner ** 6), h = Math.abs(down) < 0.02 ? down : down * drop * (1 + 0.3 * corner ** 4);
      at.push(c * (r + out + fold), h, s * (r + out + fold));
    }
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    index.push(0, 1 + j, 1 + i);
    for (let k = 0; k + 1 < rings.length; k++) {
      const p = 1 + k * n + i, q = 1 + k * n + j;
      index.push(p, q, p + n, q, q + n, p + n);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}
/** open shapes seen from inside */
const hoodMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0.12, side: THREE.DoubleSide });
const flatMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.0 });


// -----------------------------------------------------------------------------
// Palette (colours sampled from reference photos, see reference/streets/meta-furniture.json)
// -----------------------------------------------------------------------------

const C = {
  lampGrey: '#4a4f52',
  lampDark: '#2c3133',
  ringGreen: '#2f3d36',
  parkGreen: '#1f2622',
  cable: '#1f2224',
  bracket: '#33383a',
  binOrange: '#e0572a',
  binDark: '#3a3d3f',
  steel: '#9aa1a6',
  steelDark: '#5d6468',
  bollard: '#3b3f42',
  postYellow: '#f2c800',
  black: '#1d1e20',
  wood: '#9b6b45',
  woodDark: '#7a5236',
  granite: '#b9b4aa',
  graniteDark: '#8f8b84',
  benchIron: '#2f3a35',
  columnGreen: '#25453a',
  paper1: '#f2e6c8',
  paper2: '#d9483b',
  paper3: '#3f6fa6',
  paper4: '#f0b43c',
  white: '#f4f1ea',
  ubahnBlue: '#1d5aa6',
  glass: '#a9c3cc',
  shelterGrey: '#6f777b',
  wlRed: '#d1262f',
  taxiBlue: '#2a58a8',
  signalGrey: '#6b7176',
  grate: '#2a2b2c',
  soil: '#5b4532',
  hedge: '#4f7f45',
  terracotta: '#b9714f',
  stoneLight: '#d8d1c2',
  chair: '#2d2a28',
  tableTop: '#e9e5dc',
  deck: '#8a6a4c',
};

// -----------------------------------------------------------------------------
// Builder
// -----------------------------------------------------------------------------

export interface StreetscapeResult {
  group: THREE.Group;
  /** benches with a backrest that were built: x, z, yaw */
  seats: Array<[number, number, number]>;
  /** at the café tables, two by two */
  chairs: Xf[];
}

export async function buildStreetscape(
  data: StreetscapeData,
  isClear: (x: number, z: number) => boolean,
  lampGlobeMat: THREE.MeshStandardMaterial,
  lampHaloMat: THREE.MeshBasicMaterial
): Promise<StreetscapeResult> {
  const group = new THREE.Group();
  group.name = 'streetscape';

  if (due()) await breath();
  await Promise.all([preparePrints(),prepareStairInk().catch(()=>undefined)]);
  buildLamps(group, data, isClear, lampGlobeMat, lampHaloMat);
  // Recessed luminaires under the two long lips. Use the shared night
  // circuit so these contribute to the district light grid too.
  const lights: Xf[] = [];
  for (const [ax, az, bx, bz] of [[-258.48, -222.92, -247.93, -192.35], [-248.5, -223.69, -240.29, -199.73]]) {
    const yaw = Math.atan2(bx - ax, bz - az);
    for (let j = 0; j < 5; j++) {
      const t = (j + 0.5) / 5;
      lights.push([ax + t * (bx - ax), 0.72, az + t * (bz - az), yaw]);
    }
  }
  instanced(group, new Kit().pad(0.14, 0.055, 0.48, 0.02, '#ece5d4'), lampGlobeMat, lights, false, 'excavation-lights');
  if (due()) await breath();
  buildSeatingAndBins(group, data, isClear);
  if (due()) await breath();
  buildBollardsAndBikes(group, data, isClear);
  if (due()) await breath();
  buildAdvertising(group, data, isClear, lampGlobeMat);
  if (due()) await breath();
  buildUtilities(group, data, isClear, lampGlobeMat);
  if (due()) await breath();
  buildStairwells(group, data, lampGlobeMat);
  if (due()) await breath();
  buildTransit(group, data, isClear, lampGlobeMat);
  if (due()) await breath();
  buildPavilions(group, data, lampGlobeMat);
  if (due()) await breath();
  buildGreenery(group, data);
  const cafes = new THREE.Group();
  cafes.name = 'cafe-gardens';
  if (due()) await breath();
  const chairs = buildSchanigarten(cafes, data, isClear);
  cafes.traverse((o) => (o.userData.seasons = ['spring', 'summer', 'autumn']));
  group.add(cafes);
  if (due()) await breath();
  buildFences(group, lampGlobeMat);
  if (due()) await breath();
  buildNamePlates(group, data);
  if (due()) await breath();
  buildClock(group);
  const seats = data.benches.filter(([x, z, , v]) => v !== 'stone' && isClear(x, z)).map(([x, z, yaw]): [number, number, number] => [x, z, yaw]);
  return { group, seats, chairs };
}

// -----------------------------------------------------------------------------
// 1. Street lighting
// -----------------------------------------------------------------------------

const CABLE_ANCHOR_Y = 8.2;
const CABLE_LAMP_Y = 7.1;
const SPAN_POLE_H = 9.4;

function unitBarMatrix(a: THREE.Vector3, b: THREE.Vector3, t: number): THREE.Matrix4 {
  const d = new THREE.Vector3().subVectors(b, a);
  const len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(1, 0, 0), d.normalize());
  return new THREE.Matrix4().compose(new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5), q, new THREE.Vector3(len, t, t));
}

/** Edge bars of an `n`-sided lantern from radius `r1` at `y1` down to `r0` at `y0`. */
function frame(k: Kit, n: number, r1: number, r0: number, y1: number, y0: number, t: number, color: string, z = 0, turn = 0) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + turn;
    k.bar([Math.sin(a) * r0, y0, z + Math.cos(a) * r0], [Math.sin(a) * r1, y1, z + Math.cos(a) * r1], t, color);
  }
}

function buildLamps(
  group: THREE.Group,
  data: StreetscapeData,
  isClear: (x: number, z: number) => boolean,
  glow: THREE.MeshStandardMaterial,
  haloMat: THREE.MeshBasicMaterial
) {
  const byKind: Record<string, Xf[]> = {};
  const cables: THREE.Matrix4[] = [];
  const spanPoles = spanMasts(data.lamps, isClear);
  const halos: Array<[number, number, number]> = [];
  const push = (k: string, xf: Xf) => (byKind[k] ||= []).push(xf);

  for (const l of data.lamps) {
    const [kind, x, z, yaw] = l;
    if (landmarkLamp(x, z)) continue;
    if (kind === 'cable' || kind === 'span' || kind === 'line') {
      const [, , , , ax, az, bx, bz, wallY = CABLE_ANCHOR_Y] = l as [string, number, number, number, number, number, number, number, number?];
      const span = kind === 'span';
      const anchorY = span ? SPAN_POLE_H - 0.5 : wallY;
      const lampY = span ? SPAN_POLE_H - 1.3 : wallY - CABLE_ANCHOR_Y + CABLE_LAMP_Y;
      const top = new THREE.Vector3(x, lampY + 0.55, z);
      cables.push(unitBarMatrix(new THREE.Vector3(ax, anchorY, az), top, 0.05));
      // 'line': the second wire runs on to the next lamp
      cables.push(unitBarMatrix(new THREE.Vector3(bx, kind === 'line' ? top.y : anchorY, bz), top, 0.05));
      push(span ? 'spanLamp' : 'cableLamp', [x, lampY, z, yaw]);
      halos.push([x, z, span ? 5.5 : 4.2]);
      if (!span) {
        // wall rosettes holding the cable
        push('rosette', [ax, anchorY, az, Math.atan2(x - ax, z - az)]);
        if (kind === 'cable') push('rosette', [bx, anchorY, bz, Math.atan2(x - bx, z - bz)]);
      }
      continue;
    }
    if (kind === 'wall') {
      push('wall', [x, gy(x, z), z, yaw]);
      halos.push([x + Math.sin(yaw) * 1.1, z + Math.cos(yaw) * 1.1, 3.4]);
      continue;
    }
    if (!isClear(x, z)) continue;
    push(kind, [x, gy(x, z), z, yaw]);
    halos.push([x + (kind === 'ring' ? Math.sin(yaw) * 4.4 : 0), z + (kind === 'ring' ? Math.cos(yaw) * 4.4 : 0), kind === 'ring' ? 7.0 : kind === 'cand' || kind === 'candg' ? 5.0 : kind === 'park' ? 4.4 : kind === 'ped2' ? 6.0 : 4.6]);
  }

  // Seilhängeleuchte: turned hat with a frosted bowl underneath
  const cable = new Kit()
    .turn([[0.49, 0.13], [0.5, 0.17], [0.46, 0.22], [0.3, 0.33], [0.17, 0.4], [0.12, 0.5], [0.05, 0.53], [0.05, 0.6], [0.001, 0.61]], C.lampDark)
    .turn([[0.44, 0.15], [0.49, 0.13]], C.lampGrey)
    .ring(0.04, 0.02, C.cable, 0, 0.64, 0);
  const cableGlow = new Kit().turn([[0.001, -0.02], [0.2, 0], [0.36, 0.06], [0.43, 0.15]], '#ffffff');
  const hat = copyMaterial(bodyMat), bowl = copyMaterial(glow);
  mark(hat, 'G_HUNG');
  mark(bowl, 'G_HUNG');
  function suspended(at: Xf[], name: string) {
    const top = instanced(group, cable, hat, at, true, name);
    const light = instanced(group, cableGlow, bowl, at, false, 'lamps-bowl');
    if (top && light) top.userData.moves = light.userData.moves = 9;
  }
  suspended(byKind.cableLamp || [], 'lamps-cable');
  instanced(group, new Kit().turn([[0.11, 0], [0.11, 0.02], [0.06, 0.05], [0.025, 0.07], [0.02, 0.13]], C.bracket).turned(Math.PI / 2), bodyMat, byKind.rosette || [], false);

  // Ringstraße catenary over the carriageway: the same luminaire on tall slim masts
  suspended(byKind.spanLamp || [], 'lamps-span');
  // grey steel masts also carrying the tram catenary (reference/streets/tram/1.jpg)
  const mast = new Kit().turn([[0.34, 0], [0.34, 0.06], [0.29, 0.1], [0.28, 0.5], [0.24, 0.58], [0.23, 0.62], [0.15, SPAN_POLE_H], [0.17, SPAN_POLE_H + 0.02], [0.17, SPAN_POLE_H + 0.12], [0.06, SPAN_POLE_H + 0.22], [0.001, SPAN_POLE_H + 0.24]], '#6c7275');
  instanced(group, mast, bodyMat, spanPoles.map(([x, z]) => [x, gy(x, z), z, 0] as Xf), true, 'lamps-mast');

  const wire = new Kit().add(new THREE.CylinderGeometry(0.26, 0.26, 1, 8).rotateZ(Math.PI / 2), C.cable, 0, 0, 0, 0, 0, 0, 1, 1, 1, new THREE.BoxGeometry(1, 1, 1));
  instancedM(group, wire, flatMat, cables);

  // wall bracket lantern: arm bent out of the facade, six-sided lantern hanging from it
  const wall = new Kit()
    .pad(0.16, 0.5, 0.05, 0.02, C.bracket, 0, 5.2, 0.025)
    .tube([[0, 5.32, 0.03], [0, 5.62, 0.35], [0, 5.72, 0.75], [0, 5.62, 1.05], [0, 5.52, 1.1]], 0.05, C.bracket)
    .tube([[0, 5.06, 0.03], [0, 5.12, 0.28], [0, 5.36, 0.4], [0, 5.5, 0.3], [0, 5.42, 0.18]], 0.025, C.bracket)
    .prism(6, 0.05, 0.34, 0.2, C.lampDark, 0, 5.4, 1.1)
    .turn([[0.05, 5.48], [0.06, 5.52], [0.02, 5.56]], C.lampDark, 0, 0, 1.1)
    .prism(6, 0.31, 0.31, 0.03, C.lampDark, 0, 5.29, 1.1)
    .prism(6, 0.2, 0.13, 0.07, C.lampDark, 0, 4.81, 1.1)
    .sphere(0.04, C.lampDark, 0, 4.75, 1.1);
  frame(wall, 6, 0.285, 0.195, 5.28, 4.84, 0.022, C.lampDark, 1.1);
  const wallGlow = new Kit().prism(6, 0.27, 0.18, 0.43, '#ffffff', 0, 5.06, 1.1);
  instanced(group, wall, bodyMat, byKind.wall || [], true, 'lamps-wall');
  instanced(group, wallGlow, glow, byKind.wall || [], false, 'lamps-wall');

  // plain Viennese street light: grey tapered mast, bent arm, flat head
  const pole = new Kit()
    .turn([[0.17, 0], [0.17, 0.03], [0.13, 0.05], [0.125, 1.05], [0.095, 1.12], [0.06, 6.9]], C.lampGrey)
    .box(0.11, 0.32, 0.012, '#5b6164', 0, 0.72, 0.122)
    .tube([[0, 6.7, 0], [0, 7.02, 0.08], [0, 7.16, 0.4], [0, 7.2, 0.9]], 0.075, C.lampGrey)
    .pad(0.34, 0.11, 0.78, 0.05, C.lampDark, 0, 7.2, 1.2, 0, -0.05);
  const poleGlow = new Kit().pad(0.26, 0.03, 0.6, 0.012, '#ffffff', 0, 7.14, 1.22, 0, -0.05);
  instanced(group, pole, bodyMat, byKind.pole || [], true, 'lamps-pole');
  instanced(group, poleGlow, glow, byKind.pole || [], false);

  // Graben/furn-3: 76 pixels across the lip, 55 of dark metal, 8 of
  // glass, 193 between the parallel ends. Neuer Markt/furn-2: 39/38/4.
  // The street survey distinguishes pedestrian, Opera and twin masts.
  const M = '#263533';
  const swan = (k: Kit, g: Kit, h: number, sign: number, span: number, cap: number) => {
    const z = sign * span, spring = h + cap + 0.13;
    const arch: P3[] = [[0, spring - 0.19, 0]];
    for (let i = 0; i <= 12; i++) {
      const angle = i * Math.PI / 12;
      arch.push([0, spring + span * 0.5 * Math.sin(angle), z * 0.5 * (1 - Math.cos(angle))]);
    }
    arch.push([0, h + cap - 0.02, z]);
    k.tube(arch, 0.053, M, false, 31)
      .turn([[0.202, h + 0.024], [0.226, h + 0.008], [0.253, h], [0.266, h + 0.006], [0.268, h + 0.018], [0.26, h + 0.032], [0.238, h + 0.04], [0.222, h + 0.084], [0.188, h + 0.144], [0.139, h + 0.191], [0.087, h + 0.216], [0.089, h + 0.234]], M, 0, 0, z)
      .turn([[0.087, h + 0.23], [0.103, h + 0.24], [0.103, h + 0.258], [0.087, h + 0.27], [0.078, h + cap - 0.067], [0.059, h + cap - 0.024], [0.03, h + cap], [0.024, h + cap]], '#1e2929', 0, 0, z);
    g.turn([[0, h - 0.056], [0.082, h - 0.051], [0.146, h - 0.034], [0.187, h - 0.01], [0.208, h + 0.024]], '#f5f3ea', 0, 0, z);
  };
  const maigMast = (h: number) => {
    const k = new Kit().turn([[0.263, 0], [0.27, 0.007], [0.27, 0.067], [0.266, 0.08], [0.23, 0.13], [0.2, 0.16]], M);
    // Twelve concave flutes in one casting. Fade to the full diameter
    // at the mouldings. The coarse mesh keeps the same end circles.
    const flute = (n: number) => {
      const profile = [[0.2, 0.16, 0], [0.198, 0.195, 1], [0.172, 1.082, 1], [0.17, 1.12, 0]];
      const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), n);
      const pos = g.attributes.position, colors = [];
      for (let i = 0; i < pos.count; i++) {
        const j = Math.floor(i / profile.length), [r, , weight] = profile[i % profile.length];
        const groove = n > 24 ? weight * Math.max(0, Math.cos(24 * Math.PI * j / n)) : 0;
        // Match the neighbouring 24-sided mouldings exactly at both seams.
        const offset = ((j % 4) - 2) * Math.PI / 48;
        const scale = n > 24 && !weight ? Math.cos(Math.PI / 24) / Math.cos(offset) : 1 - 0.014 * groove / r;
        pos.setXYZ(i, pos.getX(i) * scale, pos.getY(i), pos.getZ(i) * scale);
        const paint = new THREE.Color(M).multiplyScalar(1 - 0.35 * groove);
        if (n > 24 && weight && j % 19 === 7) paint.lerp(new THREE.Color('#73684e'), 0.22);
        colors.push(paint.r, paint.g, paint.b);
      }
      g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      g.computeVertexNormals();
      return g;
    };
    k.add(flute(96), null, 0, 0, 0, 0, 0, 0, 1, 1, 1, flute(7));
    return k.turn([[0.17, 1.12], [0.19, 1.152], [0.2, 1.17], [0.2, 1.212], [0.195, 1.224], [0.12, 1.3], [0.1, 1.42], [0.115, 1.46], [0.095, 1.52], [0.07, h * 0.62], [0.085, h * 0.62 + 0.03], [0.065, h * 0.62 + 0.08], [0.05, h - 0.2], [0.07, h - 0.17], [0.05, h - 0.12], [0.047, h], [0.024, h + 0.02]], M);
  };
  // Philharmonikerstraße/furn-1: tall single arm, shorter reach than
  // Graben. Neuer Markt and Albertinaplatz have a pair on each shaft.
  for (const [kind, h, span, cap, arms] of [['ped', 7.3, 1.36, 0.39, [1]], ['ped1', 9.6, 0.99, 0.47, [1]], ['ped2', 9.6, 0.97, 0.52, [1, -1]]] as const) {
    if (!byKind[kind]) continue;
    const body = maigMast(h + cap + 0.13), bells = new Kit();
    for (const sign of arms) swan(body, bells, h, sign, span, cap);
    instanced(group, body, bodyMat, byKind[kind], true, 'lamps-' + kind);
    const light = instanced(group, bells, glow, byKind[kind], false, 'bowls-' + kind);
    if (light) light.userData.shades = arms.map((sign) => [0, h + 0.012, span * sign]);
  }

  // Ringstraße: tall slim mast in the allee, long sweeping arm over the carriageway (opernring/furn-5.jpg)
  const sweep = Array.from({ length: 7 }, (_, i): P3 => [0, 11.2 + Math.sin((i / 6) * Math.PI * 0.75) * 0.9, (i / 6) * 4.2]);
  const tip = sweep[6][1];
  const ringBody = new Kit()
    .turn([[0.28, 0], [0.28, 0.04], [0.21, 0.08], [0.2, 0.9], [0.17, 0.98], [0.09, 11.3], [0.04, 11.36]], '#3d4245')
    .tube(sweep, 0.09, '#3d4245')
    .pad(0.32, 0.12, 0.72, 0.05, '#2c3133', 0, tip - 0.03, 4.45);
  instanced(group, ringBody, bodyMat, byKind.ring || [], true, 'lamps-ring');
  instanced(group, new Kit().pad(0.24, 0.03, 0.58, 0.012, '#ffffff', 0, tip - 0.095, 4.45), glow, byKind.ring || [], false);

  // Staatsoper candelabra (items/lamp/furn-2.jpg): pale stone drum with bronze garlands, dark cast-iron
  // column on a bell base, four scroll arms and a top globe, white opal globes with small caps
  const CI = '#2b2f31', PALE = '#d8d0bf', BRONZE = '#4a5a4e';
  const globe = (k: Kit, g: Kit, x: number, y: number, z: number, r: number, cap: string) => {
    g.sphere(r, '#ffffff', x, y, z);
    k.turn([[0.03, y - r - 0.1], [0.05, y - r - 0.05], [0.09, y - r + 0.03]], cap, x, 0, z)
      .turn([[0.11, y + r - 0.04], [0.1, y + r], [0.05, y + r + 0.05], [0.045, y + r + 0.09], [0.06, y + r + 0.11], [0.02, y + r + 0.17], [0.012, y + r + 0.24]], cap, x, 0, z);
  };
  const garland = (k: Kit, r: number, y: number, col: string) => {
    for (let i = 0; i < 4; i++) {
      const p = (t: number, drop: number): P3 => {
        const a = ((i + t) * Math.PI) / 2;
        return [Math.sin(a) * (r + 0.03), y - drop, Math.cos(a) * (r + 0.03)];
      };
      k.tube([p(0, 0), p(0.2, 0.14), p(0.5, 0.22), p(0.8, 0.14), p(1, 0)], 0.07, col, false, 12).sphere(0.055, col, ...p(0, 0)).tube([p(0, 0), p(0.02, 0.16), p(-0.02, 0.28)], 0.045, col);
    }
  };
  const cand = new Kit()
    .turn([[0.62, 0], [0.62, 0.2], [0.55, 0.26], [0.5, 0.34], [0.46, 0.4], [0.44, 1.0], [0.5, 1.06], [0.5, 1.14], [0.36, 1.18]], PALE)
    .turn([[0.34, 1.17], [0.34, 1.26], [0.26, 1.34], [0.2, 1.62], [0.24, 1.76], [0.18, 1.84], [0.12, 1.94], [0.15, 2.0], [0.1, 2.08], [0.12, 2.24], [0.085, 2.32], [0.06, 4.2], [0.1, 4.28], [0.13, 4.36], [0.08, 4.46], [0.05, 4.6], [0.045, 5.02]], CI);
  garland(cand, 0.44, 0.9, BRONZE);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, s = Math.sin(a), c = Math.cos(a);
    cand.tube([[s * 0.2, 1.36, c * 0.2], [s * 0.32, 1.42, c * 0.32], [s * 0.3, 1.58, c * 0.3], [s * 0.21, 1.72, c * 0.21]], 0.06, CI);
  }
  const candGlow = new Kit();
  globe(cand, candGlow, 0, 5.32, 0, 0.21, CI);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4, s = Math.sin(a), c = Math.cos(a);
    const at = (q: number, y: number): P3 => [s * q, y, c * q];
    cand.tube([at(0.04, 4.3), at(0.24, 4.28), at(0.46, 4.42), at(0.58, 4.66), at(0.6, 4.78)], 0.045, CI).tube([at(0.3, 4.3), at(0.4, 4.52), at(0.28, 4.62), at(0.2, 4.52), at(0.27, 4.46)], 0.026, CI);
    globe(cand, candGlow, s * 0.6, 5.0, c * 0.6, 0.19, CI);
  }
  instanced(group, cand, bodyMat, byKind.cand || [], true, 'lamps-cand');
  instanced(group, candGlow, glow, byKind.cand || [], false);

  // stone candelabra by the Oper fountains (items/lamp/furn-1.jpg): carved shaft, square head, eagle, four globes on dark arms
  const VG = '#a9b5a4', DK = '#2f3a36';
  const candg = new Kit()
    .turn([[0.62, 0], [0.6, 0.36], [0.48, 0.42], [0.44, 0.52], [0.36, 0.58], [0.34, 1.1], [0.42, 1.16], [0.42, 1.24], [0.3, 1.32], [0.33, 1.4], [0.24, 1.46]], PALE)
    .turn([[0.23, 1.46], [0.18, 2.9], [0.22, 2.96], [0.19, 3.06], [0.24, 3.3], [0.27, 3.36]], VG)
    .pad(0.42, 0.44, 0.42, 0.03, VG, 0, 3.58, 0)
    .pad(0.52, 0.07, 0.52, 0.02, VG, 0, 3.83, 0)
    .turn([[0.08, 3.86], [0.1, 3.95], [0.13, 4.08], [0.09, 4.2], [0.05, 4.26], [0.05, 4.32], [0.001, 4.37]], DK, 0, 0, 0, 0.8, 1)
    .tube([[0.05, 4.02, 0], [0.18, 4.2, -0.02], [0.2, 4.34, -0.03]], 0.09, DK)
    .tube([[-0.05, 4.02, 0], [-0.18, 4.2, -0.02], [-0.2, 4.34, -0.03]], 0.09, DK);
  garland(candg, 0.35, 0.98, DK);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    candg.bar([Math.sin(a) * 0.225, 1.52, Math.cos(a) * 0.225], [Math.sin(a) * 0.18, 2.86, Math.cos(a) * 0.18], 0.04, '#9aa898');
  }
  const candgGlow = new Kit();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2, s = Math.sin(a), c = Math.cos(a);
    const at = (q: number, y: number): P3 => [s * q, y, c * q];
    candg.tube([at(0.18, 3.0), at(0.4, 3.12), at(0.52, 3.34), at(0.62, 3.6), at(0.64, 3.76)], 0.05, DK).tube([at(0.36, 3.1), at(0.5, 3.0), at(0.6, 3.12), at(0.52, 3.22)], 0.028, DK);
    globe(candg, candgGlow, s * 0.64, 4.0, c * 0.64, 0.21, DK);
  }
  instanced(group, candg, bodyMat, byKind.candg || [], true, 'lamps-candg');
  instanced(group, candgGlow, glow, byKind.candg || [], false);

  // historic lantern post (Michaelerplatz, Heldenplatz, parks: heldenplatz/furn-6,7.jpg): ringed cast base,
  // tapered shaft with collars, four-sided lantern widening upwards, pyramid roof with a chimney
  const G4 = Math.PI / 4;
  const park = new Kit()
    .turn([[0.21, 0], [0.21, 0.06], [0.17, 0.1], [0.19, 0.24], [0.2, 0.34], [0.14, 0.46], [0.1, 0.52], [0.12, 0.56], [0.12, 0.6], [0.085, 0.66], [0.075, 1.68], [0.1, 1.71], [0.1, 1.74], [0.07, 1.78], [0.055, 3.42], [0.085, 3.47], [0.085, 3.51], [0.05, 3.56], [0.05, 3.72], [0.1, 3.8], [0.04, 3.86]], C.parkGreen)
    .bar([-0.28, 3.4, 0], [0.28, 3.4, 0], 0.028, C.parkGreen)
    .sphere(0.028, C.parkGreen, -0.29, 3.4, 0)
    .sphere(0.028, C.parkGreen, 0.29, 3.4, 0)
    .prism(4, 0.2, 0.15, 0.05, C.parkGreen, 0, 3.88, 0, G4)
    .prism(4, 0.37, 0.35, 0.05, C.parkGreen, 0, 4.52, 0, G4)
    .prism(4, 0.13, 0.36, 0.2, C.parkGreen, 0, 4.64, 0, G4)
    .turn([[0.1, 4.73], [0.1, 4.8], [0.12, 4.83], [0.06, 4.89], [0.025, 4.92], [0.03, 4.97], [0.001, 5.02]], C.parkGreen);
  frame(park, 4, 0.34, 0.19, 4.5, 3.9, 0.026, C.parkGreen, 0, G4);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + G4;
    park.tube([[Math.sin(a) * 0.03, 3.62, Math.cos(a) * 0.03], [Math.sin(a) * 0.15, 3.7, Math.cos(a) * 0.15], [Math.sin(a) * 0.17, 3.87, Math.cos(a) * 0.17]], 0.022, C.parkGreen);
  }
  instanced(group, park, bodyMat, byKind.park || [], true, 'lamps-park');
  instanced(group, new Kit().prism(4, 0.32, 0.175, 0.58, '#ffffff', 0, 4.2, 0, G4), glow, byKind.park || [], false);

  const haloGeo = new THREE.CircleGeometry(1, 12);
  haloGeo.rotateX(-Math.PI / 2);
  const hm = halos.map(([x, z, r]) => new THREE.Matrix4().compose(new THREE.Vector3(x, Math.max(gy(x, z), gy(x + r / 2, z), gy(x - r / 2, z), gy(x, z + r / 2), gy(x, z - r / 2)) + 0.025, z), new THREE.Quaternion(), new THREE.Vector3(r, 1, r)));
  instancedM(group, haloGeo, haloMat, hm);
}

// -----------------------------------------------------------------------------
// 2. Benches, bench walls, waste bins
// -----------------------------------------------------------------------------

/** Kärntner Straße tree grates whose benches are built into a hardwood deck (kaerntner-strasse/furn-2,5.jpg). */
function deckGrates(data: StreetscapeData) {
  return data.treeGrates.filter(([x, z]) => data.benches.some(([bx, bz, , v]) => v === 'graben' && Math.hypot(bx - x, bz - z) < 1.6));
}

function buildSeatingAndBins(group: THREE.Group, data: StreetscapeData, isClear: (x: number, z: number) => boolean) {
  const benches: Record<string, Xf[]> = {};
  const decks = deckGrates(data);
  for (const [x, z, yaw, v] of data.benches) {
    if (!isClear(x, z) || rimSeat(x, z)) continue;
    if (v === 'graben' && decks.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 1.6)) continue;
    (benches[v] ||= []).push([x, gy(x, z), z, yaw]);
  }
  const slats = (k: Kit, w: number, at: Array<[y: number, z: number, h: number, d: number, lean?: number]>, color: string) => {
    for (const [y, z, h, d, lean = 0] of at) k.pad(w, h, d, 0.012, color, 0, y, z, 0, lean);
  };
  // Viennese park bench: scrolled cast-iron sides, green slats
  const park = new Kit();
  for (const x of [-0.78, 0.78])
    park
      .tube([[x, 0.02, 0.3], [x, 0.24, 0.2], [x, 0.41, 0.24], [x, 0.43, 0.05], [x, 0.4, -0.17], [x, 0.58, -0.25], [x, 0.9, -0.36]], 0.045, C.benchIron)
      .tube([[x, 0.02, -0.34], [x, 0.2, -0.18], [x, 0.4, -0.17]], 0.045, C.benchIron)
      .tube([[x, 0.56, -0.25], [x, 0.68, -0.05], [x, 0.66, 0.2], [x, 0.56, 0.26], [x, 0.42, 0.23]], 0.035, C.benchIron)
      .tube([[x, 0.2, 0.18], [x, 0.3, 0], [x, 0.2, -0.16]], 0.025, C.benchIron);
  slats(park, 1.8, [[0.455, 0.2, 0.035, 0.085], [0.455, 0.1, 0.035, 0.085], [0.45, 0, 0.035, 0.085], [0.44, -0.1, 0.035, 0.085], [0.6, -0.225, 0.085, 0.03, -0.3], [0.71, -0.26, 0.085, 0.03, -0.3], [0.82, -0.295, 0.085, 0.03, -0.3]], '#3f6b4c');
  instanced(group, park, bodyMat, benches.park || [], true, 'bench-park');

  // city bench: hardwood slats on flat steel frames; Heldenplatz: heldenplatz/furn-6.jpg
  const city = new Kit();
  for (const x of [-0.68, 0.68])
    city
      .pad(0.05, 0.4, 0.05, 0.01, C.steelDark, x, 0.2, 0.2)
      .pad(0.05, 0.4, 0.05, 0.01, C.steelDark, x, 0.2, -0.2)
      .pad(0.05, 0.04, 0.5, 0.01, C.steelDark, x, 0.4, 0)
      .bar([x, 0.4, -0.22], [x, 0.86, -0.32], 0.045, C.steelDark)
      .pad(0.09, 0.015, 0.12, 0.005, C.steelDark, x, 0.008, 0.2)
      .pad(0.09, 0.015, 0.12, 0.005, C.steelDark, x, 0.008, -0.2);
  slats(city, 1.8, [[0.44, 0.21, 0.04, 0.095], [0.44, 0.1, 0.04, 0.095], [0.44, -0.01, 0.04, 0.095], [0.44, -0.12, 0.04, 0.095], [0.58, -0.235, 0.09, 0.03, -0.21], [0.69, -0.26, 0.09, 0.03, -0.21], [0.8, -0.285, 0.09, 0.03, -0.21]], C.wood);
  instanced(group, city, bodyMat, benches.city || [], true, 'bench-city');

  // Kärntner Straße, Graben: long hardwood slat bench, dark frame with armrests (kaerntner-strasse/5.jpg)
  const graben = new Kit();
  for (const x of [-1, 0, 1]) graben.pad(0.06, 0.04, 0.54, 0.01, '#2b2e30', x, 0.41, 0).pad(0.06, 0.4, 0.05, 0.01, '#2b2e30', x, 0.2, 0.2).pad(0.06, 0.4, 0.05, 0.01, '#2b2e30', x, 0.2, -0.2).bar([x, 0.4, -0.24], [x, 0.9, -0.33], 0.05, '#2b2e30');
  for (const x of [-1, 1]) graben.tube([[x, 0.42, 0.24], [x, 0.62, 0.24], [x, 0.67, 0.16], [x, 0.67, -0.14], [x, 0.67, -0.28]], 0.045, '#2b2e30');
  slats(graben, 2.2, [[0.45, 0.225, 0.04, 0.08], [0.45, 0.125, 0.04, 0.08], [0.45, 0.025, 0.04, 0.08], [0.45, -0.075, 0.04, 0.08], [0.45, -0.175, 0.04, 0.08], [0.58, -0.25, 0.08, 0.03, -0.18], [0.69, -0.27, 0.08, 0.03, -0.18], [0.8, -0.29, 0.08, 0.03, -0.18]], '#8a5c3a');
  instanced(group, graben, bodyMat, benches.graben || [], true, 'bench-graben');

  const stone = new Kit().pad(1.9, 0.4, 0.5, 0.02, C.granite, 0, 0.2, 0).pad(2.04, 0.08, 0.58, 0.03, C.stoneLight, 0, 0.44, 0);
  instanced(group, stone, bodyMat, benches.stone || [], true, 'bench-stone');

  // Bench walls along OSM bench lines (Michaelerplatz excavation rim, Kärntner Straße)
  const seg: Xf[] = [];
  const segS: number[] = [];
  for (const bl of data.benchLines) {
    if (rimSeat(...bl.pts[0])) continue;
    for (let i = 0; i < bl.pts.length - 1; i++) {
      const [ax, az] = bl.pts[i];
      const [bx, bz] = bl.pts[i + 1];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.2) continue;
      seg.push([(ax + bx) / 2, gy((ax + bx) / 2, (az + bz) / 2), (az + bz) / 2, Math.atan2(bx - ax, bz - az)]);
      segS.push(len);
    }
  }
  if (seg.length) {
    // granite parapet with a rounded coping (Michaelerplatz excavation rim, michaelerplatz/furn-1.jpg)
    const g = new Kit()
      .box(0.4, 0.72, 1, '#c9c5bc', 0, 0.36, 0)
      .add(new THREE.CylinderGeometry(0.22, 0.22, 1, 28), '#d6d2ca', 0, 0.72, 0, Math.PI / 2, 0, 0);
    const ms = seg.map(([x, y, z, yaw], i) =>
      new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0)), new THREE.Vector3(1, 1, segS[i] + 0.05))
    );
    instancedM(group, g, bodyMat, ms, true);
  }

  // Waste bins (MA 48, items/waste-bin/furn-1,2.jpg): oval grey hood with a slanted mouth, orange labels and a
  // cigarette tube; pedestrian zones: stainless drum cut off at a slant on a dark foot (graben/furn-10.jpg)
  const binXf: Record<string, Xf[]> = {};
  for (const [x, z, yaw, v] of data.bins) {
    if ((v === 'post' || v === 'steel') && !isClear(x, z)) continue;
    (binXf[v] ||= []).push([x, gy(x, z), z, yaw]);
  }
  bins(group, binXf, hash);
}

// -----------------------------------------------------------------------------
// 3. Bollards, bike racks with bikes, WienMobil stations
// -----------------------------------------------------------------------------

/** Bicycles at the racks and the hire stations; the traffic draws them, with those that are ridden. */
export const standingBikes: Array<{ x: number; z: number; yaw: number; color: string }> = [];

function buildBollardsAndBikes(group: THREE.Group, data: StreetscapeData, isClear: (x: number, z: number) => boolean) {
  const bx: Record<string, Xf[]> = {};
  for (const [x, z, yaw, v] of data.bollards) {
    const k = v === 'rising' ? 'rising' : v === 'stone' ? 'stone' : v === 'removable' || v === 'foldable' ? 'removable' : 'fixed';
    (bx[k] ||= []).push([x, gy(x, z), z, yaw]);
  }
  // cast-iron post with rings and a rounded cap
  instanced(
    group,
    new Kit()
      .turn([[0.115, 0], [0.115, 0.05], [0.095, 0.08], [0.08, 0.12], [0.075, 0.66], [0.088, 0.68], [0.088, 0.7], [0.078, 0.72], [0.078, 0.8], [0.092, 0.82], [0.092, 0.85], [0.07, 0.89], [0.035, 0.925], [0.001, 0.935]], C.bollard)
      .cyl(0.0795, 0.0795, 0.06, C.white, 0, 0.76, 0),
    bodyMat,
    bx.fixed || [],
    true,
    'bollard'
  );
  instanced(group, new Kit().turn([[0.17, 0], [0.17, 0.012], [0.112, 0.013], [0.11, 0.66], [0.095, 0.69], [0.001, 0.7]], C.steel).cyl(0.1115, 0.1115, 0.06, C.wlRed, 0, 0.58, 0).cyl(0.1115, 0.1115, 0.04, C.white, 0, 0.52, 0), bodyMat, bx.rising || [], true, 'bollard');
  instanced(group, new Kit().turn([[0.09, 0], [0.09, 0.015], [0.038, 0.02], [0.038, 0.93], [0.03, 0.95], [0.001, 0.955]], C.white).cyl(0.0392, 0.0392, 0.14, C.wlRed, 0, 0.84, 0).cyl(0.0392, 0.0392, 0.14, C.wlRed, 0, 0.56, 0).cyl(0.0392, 0.0392, 0.14, C.wlRed, 0, 0.28, 0), bodyMat, bx.removable || [], true, 'bollard');
  instanced(group, new Kit().turn([[0.24, 0], [0.235, 0.1], [0.2, 0.5], [0.18, 0.58], [0.12, 0.635], [0.001, 0.65]], C.graniteDark), bodyMat, bx.stone || [], true, 'bollard');

  // Wiener Bügel: galvanised hoops, bikes parked perpendicular to the row
  const hoops: Xf[] = [];
  standingBikes.length = 0;
  const frames = ['#2b2f33', '#c8c8c4', '#2f5d8a', '#9c2f2a', '#3f6b4c', '#1f1f22', '#b8873a'];
  for (const [x, z, yaw, n] of data.bikeRacks) {
    if (!isClear(x, z)) continue;
    const ux = Math.sin(yaw),
      uz = Math.cos(yaw);
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 1.0;
      const hx = x + ux * o,
        hz = z + uz * o;
      if (!isClear(hx, hz)) continue;
      hoops.push([hx, gy(hx, hz), hz, yaw + Math.PI / 2]);
      const h = hash(hx, hz);
      if (h < 0.55) {
        standingBikes.push({ x: hx + ux * 0.22, z: hz + uz * 0.22, yaw: yaw + Math.PI / 2 + (h - 0.27) * 0.2, color: frames[Math.floor(h * 100) % frames.length] });
      }
    }
  }
  const hoop = new Kit()
    .tube([[0, 0, -0.35], [0, 0.35, -0.35], [0, 0.68, -0.35], [0, 0.8, -0.25], [0, 0.82, 0], [0, 0.8, 0.25], [0, 0.68, 0.35], [0, 0.35, 0.35], [0, 0, 0.35]], 0.048, C.steel)
    .cyl(0.06, 0.06, 0.012, C.steel, 0, 0.006, -0.35)
    .cyl(0.06, 0.06, 0.012, C.steel, 0, 0.006, 0.35);
  // WienMobil Rad stations (items/wienmobil-rad/furn-1,2.jpg): 3.5 m red stele, anthracite dock bollards
  // with steel caps on a base rail, white bikes with a red-logo basket plate
  const term: Xf[] = [];
  const wmBikes: Xf[] = [];
  const docks: Xf[] = [];
  const rails: Xf[] = [];
  for (const [x, z, yaw, n] of data.citybikes) {
    if (!isClear(x, z)) continue;
    const ux = Math.sin(yaw),
      uz = Math.cos(yaw);
    term.push([x - ux * (n * 0.3 + 0.8), gy(x - ux * (n * 0.3 + 0.8), z - uz * (n * 0.3 + 0.8)), z - uz * (n * 0.3 + 0.8), yaw + Math.PI / 2]);
    rails.push([x + Math.cos(yaw) * 0.62, gy(x, z), z - Math.sin(yaw) * 0.62, yaw, n * 0.6 + 0.4]);
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 0.6;
      docks.push([x + ux * o, gy(x + ux * o, z + uz * o), z + uz * o, yaw + Math.PI / 2]);
      if (hash(x + i, z) < 0.7) wmBikes.push([x + ux * o, gy(x + ux * o, z + uz * o), z + uz * o, yaw + Math.PI / 2]);
    }
  }
  const stele = new Kit().pad(0.3, 3.5, 0.3, 0.02, '#d9142c', 0, 1.75, 0).pad(0.34, 0.36, 0.34, 0.02, C.white, 0, 3.68, 0).cyl(0.13, 0.13, 0.35, '#d9142c', 0, 3.68, 0, Math.PI / 2).box(0.1, 0.03, 0.36, C.white, 0, 3.68, 0).box(0.03, 0.1, 0.36, C.white, 0, 3.68, 0).box(0.36, 0.04, 0.36, C.steelDark, 0, 0.02, 0);
  for (let i = 0; i < 4; i++) stele.print('stele', 0.26, 2.18, Math.sin((i * Math.PI) / 2) * 0.153, 2.2, Math.cos((i * Math.PI) / 2) * 0.153, (i * Math.PI) / 2);
  instanced(group, stele, bodyMat, term, true, 'wienmobil');
  const post = new Kit()
    .turn([[0.055, 0], [0.055, 0.86], [0.057, 0.861], [0.057, 0.9], [0.001, 0.905]], '#5a5e62', 0, 0, 0.72)
    .cyl(0.058, 0.058, 0.05, '#cfd4d7', 0, 0.88, 0.72)
    .cyl(0.075, 0.075, 0.07, '#8f9599', 0, 0.62, 0.79, Math.PI / 2 - 0.5)
    .print('dock', 0.12, 0.12, 0, 0.642, 0.826, 0, -0.5);
  instanced(group, post, bodyMat, docks, true, 'wienmobil');
  for (const [x, , z, yaw] of wmBikes) standingBikes.push({ x, z, yaw, color: '#e8e8e8' });
  // the basket of a hired one
  const rental = new Kit();
  for (const y of [0.78, 0.9, 1.02]) rental.tube([[-0.17, y, 0.47], [0.17, y, 0.47], [0.17, y, 0.73], [-0.17, y, 0.73]], 0.014, '#4d5256', true);
  rental.pad(0.32, 0.18, 0.02, 0.008, C.white, 0, 0.9, 0.74).cyl(0.045, 0.045, 0.012, '#d9142c', 0, 0.9, 0.752, Math.PI / 2);
  instanced(group, rental, bodyMat, wmBikes, true, 'wienmobil');
  const railMs = rails.map(([x, y, z, yaw, len = 1]) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw), new THREE.Vector3(1, 1, len)));
  instancedM(group, new THREE.BoxGeometry(0.25, 0.06, 1).translate(0, 0.03, 0), new THREE.MeshStandardMaterial({ color: '#7d8287', roughness: 0.6 }), railMs);
}

// -----------------------------------------------------------------------------
// 4. Advertising: Litfaßsäulen, City Light panels
// -----------------------------------------------------------------------------

function buildAdvertising(group: THREE.Group, data: StreetscapeData, isClear: (x: number, z: number) => boolean, glow: THREE.MeshStandardMaterial) {
  const classic: Xf[] = [];
  const lit: Xf[] = [];
  for (const [x, z, yaw, v] of data.columns) {
    if (!isClear(x, z)) continue;
    (v === 'lit' ? lit : classic).push([x, gy(x, z), z, yaw + hash(x, z) * 6]);
  }
  // Wiener Litfaßsäule (items/litfasssaeule/furn-1.jpg): grey stone foot, white poster drum,
  // chocolate-brown cornice, scaled dome and spire (~5.5 m), red-white Vienna shield
  const RUST = '#4e352b';
  const shaft: Array<[Print, number, number]> = [['jubilee', 0, 1.9], ['holbein', 2.1, 4.0], ['concert', 4.2, 6.1]];
  const column = new Kit()
    // cast foot and crown, white poster drum between
    .turn([[0.71, 0], [0.71, 0.05], [0.66, 0.09], [0.64, 0.14], [0.63, 0.46], [0.67, 0.5], [0.67, 0.55], [0.59, 0.6]], RUST)
    .cyl(0.58, 0.58, 2.35, '#efede6', 0, 1.77, 0)
    .turn([[0.6, 2.92], [0.63, 2.96], [0.6, 3.0], [0.59, 3.12], [0.63, 3.2], [0.76, 3.28], [0.84, 3.32], [0.85, 3.4], [0.79, 3.44], [0.62, 3.5], [0.52, 3.56], [0.48, 3.6], [0.45, 3.92], [0.51, 3.97], [0.53, 4.03], [0.44, 4.07], [0.36, 4.12], [0.3, 4.2], [0.14, 4.28], [0.06, 4.32], [0.035, 4.42], [0.07, 4.48], [0.035, 4.54], [0.02, 4.74], [0.045, 4.78], [0.015, 4.83], [0.008, 5.3], [0.001, 5.31]], RUST)
    .add(new THREE.SphereGeometry(1, 12, 8).scale(0.03, 0.09, 0.12), '#3a2620', 0, 4.93, 0.03);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    column.box(0.05, 0.1, 0.12, '#432c24', Math.sin(a) * 0.68, 3.21, Math.cos(a) * 0.68, a);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    column.box(0.05, 0.36, 0.04, '#432c24', Math.sin(a) * 0.645, 0.3, Math.cos(a) * 0.645, a).sphere(0.032, '#3f2820', Math.sin(a) * 0.46, 4.08, Math.cos(a) * 0.46, 1.3);
  }
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    const plate = (w: number, h: number, q: number, col: string) => column.pad(w, h, 0.03, 0.012, col, s * q, 3.76, c * q, a);
    plate(0.24, 0.27, 0.465, '#432c24');
    plate(0.17, 0.2, 0.475, '#c8202f');
    plate(0.035, 0.19, 0.48, '#f4f1ea');
    plate(0.16, 0.035, 0.48, '#f4f1ea');
  }
  for (const [name, a0, a1] of shaft) {
    column.add(new THREE.CylinderGeometry(0.582,0.582,1.538,28,1,true,a0-0.009,a1-a0+0.018),'#dfd6c8',0,1.779,0);
    column.wrap(name, 0.586, 1.52, 1.78, a0, a1, 0, 0, 1, 1, true);
  }
  instanced(group, column, bodyMat, classic, true, 'litfass');

  // illuminated rotating column: glass drum lit from inside, steel foot and cap
  const lamplit = () => printed(new THREE.MeshStandardMaterial({ map: printSheet(), emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0.05, roughness: 0.4 }));
  const backlit = lamplit();
  const litShell = new Kit()
    .turn([[0.72, 0], [0.72, 0.06], [0.69, 0.1], [0.68, 0.4], [0.71, 0.44], [0.66, 0.46]], C.steelDark)
    .turn([[0.66, 3.14], [0.72, 3.16], [0.73, 3.3], [0.7, 3.36], [0.4, 3.44], [0.001, 3.46]], C.steelDark)
    .cyl(0.63, 0.63, 2.7, '#e8e6df', 0, 1.8, 0);
  instanced(group, litShell, bodyMat, lit, true, 'litfass');
  const litFaces = new Kit().wrap('museum', 0.64, 2.5, 1.8, 0, 2.02).wrap('holbein', 0.64, 2.5, 1.8, 2.1, 4.12).wrap('jubilee', 0.64, 2.5, 1.8, 4.2, 6.22).printed()!;
  instanced(group, litFaces, backlit, lit, false);

  // City Light: freestanding backlit poster case, two faces
  const cl: Xf[] = [];
  for (const [x, z, yaw] of data.cityLights) if (isClear(x, z)) cl.push([x, gy(x, z), z, yaw]);
  const clFrame = new Kit().pad(1.36, 2.1, 0.2, 0.05, C.shelterGrey, 0, 1.45, 0).box(0.16, 0.42, 0.12, C.shelterGrey, -0.4, 0.21, 0).box(0.16, 0.42, 0.12, C.shelterGrey, 0.4, 0.21, 0).box(1.24, 1.88, 0.206, '#1e2124', 0, 1.47, 0);
  instanced(group, clFrame, bodyMat, cl, true, 'citylight');
  const shows: Print[] = ['museum', 'jubilee', 'holbein', 'concert'];
  shows.forEach((name, i) => {
    const faces = new Kit().print(name, 1.18, 1.8, 0, 1.47, 0.106).print(shows[(i + 1) % 4], 1.18, 1.8, 0, 1.47, -0.106, Math.PI).printed()!;
    instanced(group, faces, backlit, cl.filter(([x, , z]) => Math.floor(hash(x, z) * 4) === i), false);
  });

  // backlit posters follow the lamp glow of the current mood
  backlit.userData.poster = true;
}

// -----------------------------------------------------------------------------
// 5. Post boxes, phones, drinking fountains, info boards, signals, vending, taxi, kiosks
// -----------------------------------------------------------------------------

function buildUtilities(group: THREE.Group, data: StreetscapeData, isClear: (x: number, z: number) => boolean, glow: THREE.MeshStandardMaterial) {
  // Österreichische Post (items/post-box/furn-1,2.jpg): yellow case tapering down, overhanging lid, collection times
  const pb = (k: Kit, oz: number, y: number) => {
    const body = new THREE.BoxGeometry(0.44, 0.5, 0.26);
    const at = body.getAttribute('position');
    for (let i = 0; i < at.count; i++) if (at.getY(i) < 0) at.setX(i, at.getX(i) * 0.92);
    return k
      .add(body, C.postYellow, 0, y, oz)
      .pad(0.49, 0.09, 0.32, 0.03, C.postYellow, 0, y + 0.285, oz + 0.02, 0, 0.06)
      .box(0.36, 0.018, 0.012, '#5a4a00', 0, y + 0.226, oz + 0.128)
      .pad(0.2, 0.17, 0.012, 0.005, '#d9b400', -0.03, y + 0.09, oz + 0.133)
      .print('post', 0.165, 0.135, -0.03, y + 0.09, oz + 0.141)
      .pad(0.035, 0.05, 0.02, 0.008, '#c9a800', 0, y - 0.205, oz + 0.132)
      .box(0.02, 0.05, 0.02, '#3a3a38', -0.17, y - 0.27, oz + 0.1)
      .box(0.02, 0.05, 0.02, '#3a3a38', 0.17, y - 0.27, oz + 0.1);
  };
  const pbWall: Xf[] = [];
  const pbPost: Xf[] = [];
  for (const [x, z, yaw, v] of data.postBoxes) (v === 'wall' ? pbWall : pbPost).push([x, gy(x, z), z, yaw]);
  instanced(group, pb(new Kit(), 0.135, 1.25), bodyMat, pbWall, true, 'postbox');
  instanced(group, pb(new Kit().turn([[0.1, 0], [0.1, 0.02], [0.04, 0.03], [0.04, 1.0]], C.steelDark), 0, 1.25), bodyMat, pbPost.filter(([x, , z]) => isClear(x, z)), true, 'postbox');

  // Telekom Austria open booth (items/phone-booth/furn-1,2.jpg): steel uprights, arched canopy, glass sides,
  // lime band, telephone on the back panel, chequer-plate floor
  const phones = data.phones.filter(([x, z]) => isClear(x, z)).map(([x, z, yaw]) => [x, gy(x, z), z, yaw] as Xf);
  const STEEL = '#c3c8cb';
  const canopy = () => {
    const arc = Array.from({ length: 13 }, (_, i) => [-0.52 + (i / 12) * 1.18, 2.2 + 0.2 * Math.sin(0.15 + (i / 12) * 1.7)]);
    const outline = new THREE.Shape([...arc, ...arc.map(([z, y]) => [z, y - 0.035]).reverse()].map(([z, y]) => new THREE.Vector2(-z, y)));
    return new THREE.ExtrudeGeometry(outline, { depth: 1.16, bevelEnabled: false }).translate(0, 0, -0.58).rotateY(Math.PI / 2);
  };
  const booth = new Kit()
    .box(1.0, 0.03, 0.9, '#77797a', 0, 0.015, 0)
    .cyl(0.028, 0.028, 2.25, STEEL, -0.47, 1.12, 0.42)
    .cyl(0.028, 0.028, 2.25, STEEL, 0.47, 1.12, 0.42)
    .pad(0.1, 2.2, 0.1, 0.02, STEEL, -0.47, 1.1, -0.4)
    .pad(0.1, 2.2, 0.1, 0.02, STEEL, 0.47, 1.1, -0.4)
    .box(0.86, 1.0, 0.03, '#b7bcbe', 0, 0.85, -0.4)
    .add(canopy(), '#aab0b3')
    .pad(0.26, 0.42, 0.13, 0.03, '#33363a', 0, 1.36, -0.32)
    .pad(0.18, 0.13, 0.015, 0.004, '#c9cdd0', 0.02, 1.4, -0.25)
    .tube([[-0.1, 1.5, -0.24], [-0.12, 1.4, -0.22], [-0.1, 1.27, -0.24]], 0.04, '#17181a')
    .tube([[-0.1, 1.27, -0.24], [-0.05, 1.05, -0.22], [0.05, 1.12, -0.26], [0.06, 1.2, -0.28]], 0.012, '#8a9094')
    .pad(0.4, 0.025, 0.26, 0.01, '#8e9497', 0, 1.02, -0.27);
  for (const x of [-0.47, 0.47]) for (const s of [1, -1]) booth.print('telekom', 0.74, 0.2, x + s * 0.017, 1.5, 0.02, (s * Math.PI) / 2);
  booth.print('telekom', 0.74, 0.2, 0, 1.76, -0.383);
  instanced(group, booth, bodyMat, phones, true, 'phone');
  const boothGlass = new Kit().box(0.02, 1.95, 0.76, '#ffffff', -0.47, 1.15, 0.02).box(0.02, 1.95, 0.76, '#ffffff', 0.47, 1.15, 0.02).box(0.84, 0.8, 0.02, '#ffffff', 0, 1.76, -0.4);
  instanced(group, boothGlass, new THREE.MeshStandardMaterial({ vertexColors: true, color: '#cfe3ea', transparent: true, opacity: 0.3, roughness: 0.1 }), phones, false);

  // Wiener Wasser Trinkbrunnen (items/trinkbrunnen/furn-2.jpg): 2 m oval column, brushed steel top over a light-blue wrap
  const fx: Record<string, Xf[]> = {};
  const troughs: Xf[] = [];
  for (const [x, z, yaw, v, tr] of data.fountains) {
    if (!isClear(x, z)) continue;
    (fx[v] ||= []).push([x, gy(x, z), z, yaw]);
    if (tr) troughs.push([x, gy(x, z), z, yaw]);
  }
  // the oval column is cut off at a slant, higher at the back
  const slope = (y0: number, y1: number, rise: number, n: number) => {
    const g = new THREE.CylinderGeometry(0.24, 0.24, y1 - y0, n).translate(0, (y0 + y1) / 2, 0);
    const at = g.getAttribute('position');
    for (let i = 0; i < at.count; i++) if (at.getY(i) > (y0 + y1) / 2) at.setY(i, y1 - (at.getZ(i) / 0.24) * rise);
    g.scale(1, 1, 0.8).computeVertexNormals();
    return g;
  };
  instanced(
    group,
    new Kit()
      .turn([[0.25, 0], [0.25, 0.03], [0.24, 0.04], [0.24, 1.0]], '#86c3ea', 0, 0, 0, 1, 0.8)
      .add(slope(1.0, 1.95, 0.17, 40), '#b7bcbf', 0, 0, 0, 0, 0, 0, 1, 1, 1, slope(1.0, 1.95, 0.17, 10))
      .wrap('water', 0.2415, 0.26, 1.56, -0.95, 0.95, 0, 0, 1, 0.8)
      // tap niche
      .pad(0.2, 0.52, 0.06, 0.02, '#7f868a', 0, 1.08, 0.172)
      .pad(0.15, 0.46, 0.02, 0.008, '#54595d', 0, 1.08, 0.198)
      .tube([[0, 1.24, 0.19], [0, 1.27, 0.24], [0, 1.24, 0.27], [0, 1.19, 0.27]], 0.022, '#d6dadd')
      .cyl(0.018, 0.018, 0.02, '#d6dadd', 0, 0.74, 0.197, Math.PI / 2)
      .box(0.46, 0.015, 0.36, '#4a4d4e', 0, 0.008, 0.4),
    bodyMat,
    [...(fx.hydrant || []), ...(fx.tap || [])],
    true,
    'trinkbrunnen'
  );
  instanced(group, new Kit().turn([[0.2, 0], [0.24, 0.03], [0.25, 0.14], [0.235, 0.145], [0.22, 0.06], [0.001, 0.05]], C.steel, 0, 0, -0.42, 1, 0.75).cyl(0.23, 0.23, 0.005, '#5fa3b8', 0, 0.115, -0.42, 0, 0, 1, 0.75), bodyMat, troughs, false, 'trinkbrunnen');
  instanced(
    group,
    new Kit().turn([[0.42, 0], [0.42, 0.05], [0.36, 0.1], [0.32, 1.5], [0.36, 1.56], [0.5, 1.6], [0.5, 1.7], [0.3, 1.76], [0.05, 1.8], [0.045, 2.25], [0.001, 2.27]], '#2f7bb8').ring(0.32, 0.03, C.steel, 0, 2.2, 0, 0, 0),
    bodyMat,
    fx.mist || [],
    true
  );

  // Information boards and city maps
  const ix: Record<string, Xf[]> = {};
  for (const [x, z, yaw, v] of data.info) if (isClear(x, z)) (ix[v] ||= []).push([x, gy(x, z), z, yaw]);
  instanced(
    group,
    new Kit().pad(0.07, 2.3, 0.07, 0.02, C.steelDark, -0.55, 1.15, 0).pad(0.07, 2.3, 0.07, 0.02, C.steelDark, 0.55, 1.15, 0).pad(1.06, 1.36, 0.06, 0.02, '#2d3b45', 0, 1.6, 0).print('map', 0.98, 1.26, 0, 1.6, 0.034).print('map', 0.98, 1.26, 0, 1.6, -0.034, Math.PI),
    bodyMat,
    [...(ix.map || []), ...(ix.history || [])],
    true,
    'info'
  );
  instanced(group, new Kit().turn([[0.07, 0], [0.07, 0.02], [0.04, 0.03], [0.04, 2.6], [0.001, 2.63]], C.steelDark).pad(0.56, 0.76, 0.05, 0.015, C.steelDark, 0, 1.75, 0.06).print('timetable', 0.5, 0.69, 0, 1.75, 0.087), bodyMat, ix.transit || [], true, 'info');
  guideposts(group, ix.guidepost || [], bodyMat);

  // Traffic signals: grey mast, dark head with hoods on a pale backing board, pedestrian head, push button
  const sig = data.signals.filter(([x, z]) => isClear(x, z)).map(([x, z, yaw]) => [x, gy(x, z), z, yaw] as Xf);
  const signal = new Kit()
    .turn([[0.11, 0], [0.11, 0.03], [0.075, 0.05], [0.07, 0.9], [0.055, 0.95], [0.055, 3.42], [0.03, 3.46], [0.001, 3.47]], C.signalGrey)
    .pad(0.5, 1.12, 0.025, 0.012, '#d6d2c6', 0, 2.86, 0.09)
    .pad(0.31, 0.93, 0.16, 0.05, C.black, 0, 2.86, 0.17)
    .pad(0.27, 0.54, 0.16, 0.04, C.black, 0, 1.95, 0.16)
    .pad(0.11, 0.2, 0.09, 0.02, '#f2c94c', 0, 1.05, 0.1)
    .cyl(0.022, 0.022, 0.015, '#22262a', 0, 1.03, 0.15, Math.PI / 2);
  const hoodOver = (r: number, d: number) => new THREE.CylinderGeometry(r, r, d, 20, 1, true, Math.PI * 0.42, Math.PI * 1.16).rotateX(Math.PI / 2);
  for (const y of [3.15, 2.86, 2.57]) signal.add(hoodOver(0.115, 0.15), C.black, 0, y, 0.32, 0, 0, 0, 1, 1, 1, null).add(hoodOver(0.109, 0.15).scale(1, 1, 1), '#0f1011', 0, y, 0.32, 0, 0, 0, 1, 1, 1, null);
  instanced(group, signal, hoodMat, sig, true, 'signals');
  const men = signalLens(new THREE.MeshStandardMaterial({ map: printSheet(), emissive: '#ffffff', emissiveIntensity: 0.6, roughness: 0.4 }));
  const lights = new Kit().oval('red', 0.2, 0.2, 0, 3.15, 0.253).oval('amber', 0.2, 0.2, 0, 2.86, 0.253).oval('green', 0.2, 0.2, 0, 2.57, 0.253).print('wait', 0.2, 0.2, 0, 2.08, 0.242);
  instanced(group, lights.printed()!, men, sig, false, 'signals');

  // Vending: Wiener Linien ticket machines, wall cigarette boxes, dog-bag dispensers
  const vx: Record<string, Xf[]> = {};
  for (const [x, z, yaw, v, wall] of data.vending) {
    if (!wall && !isClear(x, z)) continue;
    (vx[wall ? v + '-w' : v] ||= []).push([x, gy(x, z), z, yaw]);
  }
  // items/ticket-machine/furn-1.jpg: grey sheet-metal pillar, orange front and lid
  const ticket = new Kit()
    .pad(0.5, 0.72, 0.42, 0.015, '#7c8790', 0, 0.36, 0.23)
    .pad(0.54, 1.0, 0.46, 0.015, '#a3a7a8', 0, 1.22, 0.23)
    .pad(0.6, 0.13, 0.52, 0.02, '#ef8a1d', 0, 1.78, 0.24)
    .print('ticketPanel', 0.34, 0.9, -0.08, 1.22, 0.464)
    .print('ticket', 0.36, 0.1, -0.08, 1.785, 0.504);
  instanced(group, ticket, bodyMat, [...(vx.ticket || []), ...(vx['ticket-w'] || [])], true, 'ticket');
  const cigarettes = new Kit().pad(0.52, 0.82, 0.22, 0.02, '#3c3f44', 0, 1.3, 0.11).pad(0.44, 0.34, 0.012, 0.004, '#23262a', 0, 1.47, 0.222).pad(0.2, 0.09, 0.02, 0.008, '#1b1d20', 0, 1.0, 0.222);
  for (let i = 0; i < 12; i++) cigarettes.box(0.055, 0.09, 0.008, ['#c8322d', '#e9e4d8', '#c9b07a', '#2f5d8a'][(i * 7) % 4], -0.18 + (i % 6) * 0.072, 1.55 - Math.floor(i / 6) * 0.14, 0.231);
  instanced(group, cigarettes, bodyMat, [...(vx['cig-w'] || []), ...(vx['misc-w'] || []), ...(vx.cig || []), ...(vx.misc || [])], true, 'cigarettes');
  instanced(group, new Kit().turn([[0.08, 0], [0.08, 0.015], [0.03, 0.02], [0.03, 1.42], [0.001, 1.44]], C.steelDark).pad(0.29, 0.4, 0.13, 0.03, '#2f8a3f', 0, 1.15, 0.09).print('dog', 0.25, 0.275, 0, 1.18, 0.157).box(0.14, 0.02, 0.01, '#1b1d20', 0, 1.0, 0.156), bodyMat, [...(vx.dogbag || []), ...(vx['dogbag-w'] || [])], true, 'dogbag');

  // taxi rank sign (items/taxi-sign/furn-1.jpg)
  instanced(
    group,
    new Kit()
      .turn([[0.09, 0], [0.09, 0.015], [0.032, 0.02], [0.032, 2.95], [0.001, 2.97]], '#a7adb1')
      .pad(0.5, 0.67, 0.02, 0.008, '#8f9599', 0, 2.5, 0.045)
      .print('taxi', 0.49, 0.66, 0, 2.5, 0.058),
    bodyMat,
    data.taxi.filter(([x, z]) => isClear(x, z)).map(([x, z, yaw]) => [x, gy(x, z), z, yaw] as Xf),
    true,
    'taxi'
  );

  // Garage / U-Bahn lifts at street level: glass box on a steel frame
  const elev = data.elevators.filter(([x, z]) => isClear(x, z)).map(([x, z, yaw]) => [x, gy(x, z), z, yaw] as Xf);
  const ef = new Kit();
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    ef.box(0.1, 3.1, 0.1, C.steelDark, sx * 0.95, 1.55, sz * 0.95);
  ef.box(2.1, 0.2, 2.1, C.steelDark, 0, 3.15, 0);
  instanced(group, ef, bodyMat, elev, true, 'elevator');
  const liftGlass = new THREE.MeshStandardMaterial({ color: C.glass, transparent: true, opacity: 0.45, roughness: 0.1 });
  mark(liftGlass, 'G_GLAZING');
  instanced(group, new THREE.BoxGeometry(1.9, 3.0, 1.9).translate(0, 1.5, 0), liftGlass, elev, false);

  // Würstelstand: stand-up tables in front of the counter, glowing counter strip
  const tables: Xf[] = [];
  buildKiosks(group, data, glow);
  kioskExtras(data.kiosks, isClear, () => {}, (x, z, yaw) => tables.push([x, gy(x, z), z, yaw]));
  instanced(group, new Kit().turn([[0.24, 0], [0.24, 0.015], [0.06, 0.05], [0.04, 0.1], [0.052, 1.01], [0.19, 1.047]], C.steelDark)
    .turn([[0.34, 1.045], [0.37, 1.06], [0.375, 1.075], [0.37, 1.09], [0.347, 1.091]], '#63584b')
    .turn([[0.347, 1.09], [0.34, 1.094], [0.001, 1.094]], '#756a5b'), bodyMat, tables, true, 'stehtisch');
}

export function buildKiosks(group: THREE.Group, data: StreetscapeData, glow: THREE.MeshStandardMaterial) {
  const start = group.children.length;
  const counters = new Part();
  for (const [x, z, yaw, , name] of data.kiosks) {
    const q = streetKiosk(x, name);
    if (q) counters.add(q, x, gy(x, z), z, yaw);
  }
  // Bodies are anchored on the OSM centre, only the tables use the outer offset.
  if (counters.tint.length) group.add(...meshes(counters, { buildings: [] }, '', (kind, usual) =>
    kind === 'lamp' ? glow : counterSkin(kind, usual)));
  for (const m of group.children.slice(start)) m.userData.enclosure = 'kiosk';

}

// -----------------------------------------------------------------------------
// 6. Stairwells: U-Bahn entrances (glass balustrade + "U" pylon), Loos toilets on the Graben
// -----------------------------------------------------------------------------

/** clear glass of railings and shelters */
const paneMat = new THREE.MeshStandardMaterial({ color: '#cfe3ea', transparent: true, opacity: 0.35, roughness: 0.1 });
mark(paneMat, 'G_GLAZING');

export function buildStairwells(group: THREE.Group, data: StreetscapeData, glow: THREE.MeshStandardMaterial) {
  // Keep the street silhouettes in the city. Below the lip, all exits of
  // a station share one demand-loaded piece and one set of entrance points.
  for (const s of data.stairwells) {
    const start = group.children.length;
    const inside = stairKits(group);
    const { at } = stairwell(s, data.pavilions);
    const G = Math.max(GROUND, gy(...at(-.12)));
    const plan = buildFlights(s, data.pavilions, G, inside.solid, inside.lit, inside.letters, inside.polished, inside.steel, inside.display);
    finishStairs(group, inside);
    const station = s.t === 'ubahn' ? stationAt(s) : s.t === 'loos' ? 'loos' : 'albertina';
    for (const m of group.children.slice(start)) {
      m.userData.enclosure = `hall ${station}`;
      m.userData.entrance = [s.x, s.z];
    }
    const street = group.children.length;
    buildEntrance(group, data, s, plan);
    for (const m of group.children.slice(street)) m.userData.enclosure = 'balustrade';
  }
}

function stairKits(group: THREE.Group) {
  return { solid: new Kit(), glass: new Kit(), polished: new Kit(), steel: new Kit(), lit: new Kit(), letters: new Kit(),
    display: { group, wares: new Kit(), panes: new Kit() } };
}

function buildEntrance(group: THREE.Group, data: StreetscapeData, s: Entrance, plan: ReturnType<typeof buildFlights>) {
  const { opening, top, bottom } = plan;
  const kits = stairKits(group);
  const { solid, glass, polished, steel, lit, letters } = kits;
  solid.coordinates = polished.coordinates = () => [0, 5];
  const scrolls: THREE.Matrix4[] = [];
  {
    const { at: W, roofed, w } = stairwell(s, data.pavilions);
    const G = Math.max(GROUND, gy(...W(-0.12)));
    // Fill the recess even before the underground piece is requested.
    for (const {centre: [x,z], w, length} of warningFields(s,plan))
      solid.box(w,.25,length,'#686764',x,G-.149,z,top.r);
    const loos = s.t === 'loos';
    const ladies = s.x > -60;
    // Aerial views look into the street cuts even with the rooms away.
    // Keep the concrete bed behind the top flight and the two cheeks.
    // Stop at the landing, never across the path into the station.
    const [bx, bz] = top.point(top.length / 2);
    const slope = Math.atan2(top.drop, top.length);
    solid.add(new THREE.BoxGeometry(w, .18, Math.hypot(top.length, top.drop) + .3).rotateX(slope),
      '#393837', bx, G - top.drop / 2 - .54, bz, 0, s.r);
    for (const side of [-1,1]) {
      const [x,z] = top.point(top.length / 2, side * (w / 2 + .035));
      solid.box(.08, top.drop + .62, top.length, '#454341', x, G - top.drop / 2 - .33, z, s.r);
    }
    const [lx, lz] = top.point(top.length + 1);
    solid.box(w, .12, 2.3, '#272526', lx, G - bottom - .3, lz, s.r);
    const openBars = s.name === 'Minoritenplatz';
    const granite = stationAt(s) === 'stephansplatz';
    const railH = granite ? .97 : 1.1;
    const rails = granite ? steel : solid;
    const rail = loos ? '#d9d7cf' : openBars ? '#515959' : s.name === 'Oper' ? '#c9ced1' : '#adb2b3';
    const runs: Array<[[number, number], [number, number]]> = roofed ? [] :
      opening.slice(1).map((p, i) => [opening[i], p]);
    if (s.name === 'Parkring') runs.push([opening[3], W(0, -w/2)]);
    for (const [[ax, az], [cx, cz]] of runs) {
      rails.bar([ax, G + 0.12 + railH, az], [cx, G + 0.12 + railH, cz], 0.07, rail);
      const L = Math.hypot(cx - ax, cz - az);
      solid.box(.25, .12, L + .04, granite ? '#424145' : loos ? '#8c8478' : '#9b968c', (ax + cx) / 2, G + .06, (az + cz) / 2, Math.atan2(cx - ax, cz - az));
      const posts = Math.max(1, Math.round(L / (loos ? 0.6 : 1.6)));
      for (let i = 0; i <= posts; i++) {
        const t = i / posts;
        const qx = ax + (cx - ax) * t,
          qz = az + (cz - az) * t;
        rails.box(loos ? 0.045 : 0.06, railH, loos ? 0.045 : 0.06, rail, qx, G + 0.12 + railH / 2, qz, s.r);
        if (loos) solid.sphere(0.04, rail, qx, G + 0.16 + railH, qz);
        if (loos && i < posts) {
          // whiplash scrolls between the posts (graben/furn-11.jpg)
          const yaw = Math.atan2(cx - ax, cz - az) + (i % 2 ? 0 : Math.PI);
          scrolls.push(new THREE.Matrix4().makeRotationY(yaw).scale(new THREE.Vector3(1, 1, L / posts)).setPosition(qx + ((cx - ax) * 0.5) / posts, G, qz + ((cz - az) * 0.5) / posts));
        }
      }
      if (loos) {
        if (Math.abs(L-w)<.02) for (const side of [-1,1]) {
          const [u,v]=W(s.len+.8,side*.48);
          solid.ring(.397,.021,rail,u,G+.65,v,s.r+Math.PI/2);
          solid.ring(.314,.015,rail,u,G+.65,v,s.r+Math.PI/2);
        }
        solid.bar([ax, G + 0.35, az], [cx, G + 0.35, cz], 0.04, rail);
        solid.bar([ax, G + 0.95, az], [cx, G + 0.95, cz], 0.04, rail);
      } else if (openBars) {
        // Minoritenplatz: slender painted bars, not the stone enclosure used on Graben.
        const n = Math.ceil(L / .135);
        for (let j = 1; j < n; j++) {
          const f = j / n;
          solid.box(.023, .96, .023, rail, ax + (cx-ax)*f, G + .71, az + (cz-az)*f, s.r);
        }
        for (const h of [.23, 1.15]) solid.bar([ax,G+h,az],[cx,G+h,cz],.04,rail);
      } else if (s.name === 'Oper') {
        // glass balustrade under a steel handrail (Commons: Jonasgrotte Abgang)
        glass.box(0.025, 1.0, L, '#ffffff', (ax + cx) / 2, G + 0.6, (az + cz) / 2, Math.atan2(cx - ax, cz - az));
      } else {
        // granite parapet with a stainless handrail (items/u-bahn-entrance/furn-1..2.jpg)
        const yaw = Math.atan2(cx - ax, cz - az);
        const panels = Math.ceil(L / 1.42);
        solid.box(.265, .94, L + .26, '#646561', (ax + cx) / 2, G + .47, (az + cz) / 2, yaw);
        for (let j = 0; j < panels; j++) {
          const f = (j + .5) / panels;
          const x = ax + (cx-ax)*f, z = az + (cz-az)*f;
          const tint = granite ? (j % 3 ? '#59595c' : '#626163') : s.t === 'passage' ? '#83888b' : j % 3 ? '#a7a49e' : '#aba8a2';
          (granite ? polished : solid).box(.3, .815, L / panels - .009, tint, x, G + .54, z, yaw);
        }
        (granite ? polished : solid).pad(.34, .048, L + .32, .014, granite ? '#7d7e80' : '#bdc1bc', (ax + cx) / 2, G + .969, (az + cz) / 2, yaw);
      }
    }
    if (s.t==='passage') {
      // Opernring, O – der Klub. The monolith stands over the closed
      // short end of the stair cut, clear of the path into the club.
      const [x,z]=W(top.length+.8,0);
      solid.pad(w+.22,2.74,.37,.031,'#2c292a',x,G+1.379,z,s.r);
      const [u,v]=W(top.length+1.003,0);
      steel.add(new THREE.TorusGeometry(.146,.033,8,32),'#bb995c',u,G+1.92,v,0,s.r);
      for(let j=0;j<4;j++) {
        const radius=.335+.075*j;
        const corner=(i:number):P3=>{
          const [x,z]=W(top.length+1.001,radius*Math.sin(i*Math.PI/2));
          return [x,G+1.92+radius*Math.cos(i*Math.PI/2),z];
        };
        for(let i=0;i<4;i++) steel.bar(corner(i),corner(i+1),.021,'#ac8c52');
      }
    } else if (loos) {
      // light-grey Jugendstil sign lantern at the stair head (graben/furn-15,16.jpg): round post, square
      // opal box with brick-red "WC" lettering, flared tray below, pyramid cap and slotted vent chimney
      const LG = '#a4a8aa';
      const [lx, lz] = W(-0.3, w / 2 + 0.3);
      const q4 = s.r + Math.PI / 4;
      solid.turn([[0.12, 0], [0.12, 0.04], [0.09, 0.08], [0.08, 0.3], [0.07, 0.34], [0.065, 2.9], [0.09, 2.94], [0.1, 3.0]], LG, lx, G, lz);
      solid.prism(4, 0.53, 0.14, 0.26, LG, lx, G + 3.1, lz, q4);
      lit.box(0.52, 0.48, 0.52, '#ffffff', lx, G + 3.47, lz, s.r);
      for (let f = 0; f < 4; f++) {
        const a = s.r + (f * Math.PI) / 2, e = a + Math.PI / 4;
        letters.print(f % 2 ? (ladies ? 'damen' : 'herren') : 'wc', 0.5, 0.42, lx + Math.sin(a) * 0.263, G + 3.47, lz + Math.cos(a) * 0.263, a);
        solid.box(0.035, 0.5, 0.035, LG, lx + Math.sin(e) * 0.37, G + 3.47, lz + Math.cos(e) * 0.37, s.r);
      }
      solid.prism(4, 0.5, 0.52, 0.04, LG, lx, G + 3.73, lz, q4).prism(4, 0.17, 0.5, 0.2, LG, lx, G + 3.85, lz, q4);
      // slotted chimney
      solid.turn([[0.16, 3.93], [0.13, 4.0], [0.09, 4.04], [0.09, 4.3], [0.11, 4.31], [0.11, 4.35], [0.07, 4.4], [0.001, 4.43]], LG, lx, G, lz);
      for (let i = 0; i < 10; i++) solid.box(0.02, 0.18, 0.02, '#4a4e50', lx + Math.sin(i * 0.628) * 0.085, G + 4.17, lz + Math.cos(i * 0.628) * 0.085, i * 0.628);
    } else if (s.t === 'ubahn' && Math.hypot(s.x-1.14,s.z-391.58)>=.1 && Math.hypot(s.x+20.59,s.z-455.5)>=.1) {
      // The two side doors in the Oper block carry lintel signs. The
      // freestanding column would run through the shop ceiling here.
      // Four illuminated faces, as on Minoritenplatz (Commons:
      // Wien - Okt. 2018 - U-Bahn-Station Herrengasse).
      const [lx, lz] = W(-.55, w / 2 + .48);
      solid.cyl(.065, .075, 3.36, '#838889', lx, G + 1.68, lz);
      solid.cyl(.115, .145, .32, '#5e6667', lx, G + .16, lz);
      solid.pad(.73, .73, .73, .035, '#193965', lx, G + 3.68, lz, s.r);
      for (let j = 0; j < 4; j++) {
        const a = s.r + j * Math.PI / 2;
        letters.oval('ubahn', .703, .703, lx + Math.sin(a) * .368, G + 3.68, lz + Math.cos(a) * .368, a);
      }
      const station = stationAt(s);
      const [sx, sz] = W(-.55, w / 2 + .48);
      for (const a of [s.r, s.r + Math.PI]) {
        letters.print(station, 1.76, .254, sx + Math.sin(a)*.1, G + 3.06, sz + Math.cos(a)*.1, a);
      }
      solid.pad(1.8, .29, .19, .018, '#292d30', sx, G + 3.06, sz, s.r);
    }
  }
  const curl = (pts: Array<[number, number]>) => pts.map(([a, y]): P3 => [0, y, a - 0.5]);
  const scroll = new Kit()
    .tube(curl([[0.06, 0.37], [0.3, 0.5], [0.72, 0.5], [0.86, 0.68], [0.66, 0.86], [0.42, 0.78], [0.42, 0.64], [0.58, 0.62], [0.62, 0.7]]), 0.018, '#d9d7cf')
    .tube(curl([[0.06, 0.93], [0.16, 0.7], [0.24, 0.56], [0.5, 0.42], [0.94, 0.37]]), 0.018, '#d9d7cf');
  instancedM(group, scroll, bodyMat, scrolls, false, 'loos-scrolls');
  finishStairs(group, kits);
}

function finishStairs(group: THREE.Group, { solid, glass, polished, steel, lit, letters, display }: ReturnType<typeof stairKits>) {
  const stone = copyMaterial(bodyMat);
  mark(stone,'G_STAIR');
  still(group, solid, stone);
  const windowGlass = new THREE.MeshStandardMaterial({color:0xa7babf,roughness:.14,transparent:true});
  mark(windowGlass, 'G_CLEAN');
  // Interior panes see the hall through thin clear leaves, not the
  // outdoor sky reflected by the balustrade above the flight.
  windowGlass.opacity = .078;
  windowGlass.depthWrite = false;
  still(group, display.panes, windowGlass, false);
  still(group, display.wares, new THREE.MeshBasicMaterial({vertexColors:true}), false);
  const facing = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.08});
  const metal = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.64});
  mark(facing,'G_STAIR','G_PANES');
  mark(metal,'G_SHEET','G_PANES');
  still(group, polished, facing);
  still(group, steel, metal);
  still(group, glass, paneMat, false);
  // Underground strips are on by day too. They do not share the amber
  // discharge lamps or the outdoor lamp dimmer.
  still(group, lit, new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.72,1.65,1.53), vertexColors: true,
  }), false);
  const signs = letters.printed(stairMap ? stairCells : undefined);
  if (signs) group.add(new THREE.Mesh(signs, printed(new THREE.MeshStandardMaterial({ map: stairMap ?? printSheet(), emissive: '#fff7e7', emissiveIntensity: .48, roughness: .52 }),!!stairMap)));
}

// -----------------------------------------------------------------------------
// 7. Tram shelters on the Ring
// -----------------------------------------------------------------------------

/** Tram shelter canopy in its own frame, length along Z. */
export function shelterRoof(solid: Kit, granite: boolean, L: number, dep: number, x: number, y: number, z: number, yaw: number) {
  // Bristol, reference/streets/items/tram-shelter/furn-1 and 2:
  // shallow stepped soffit, a dark drip and the thin folded roof edge.
  if (granite) {
    solid.pad(dep + 0.28, 0.16, L + 0.28, 0.019, '#b6b2a8', x, y + 2.53, z, yaw);
    solid.pad(dep + 0.34, 0.1, L + 0.34, 0.013, '#938e84', x, y + 2.65, z, yaw);
    solid.pad(dep + 0.4, 0.067, L + 0.4, 0.012, '#65635e', x, y + 2.722, z, yaw);
    return;
  }
  // Opernring/furn-7: thin barrel with a dark return at the ends.
  // A half CylinderGeometry has no intrados. Extrude a closed section
  // instead, so the panel has a lower face and both eaves have depth.
  const r = (dep + 0.3) / 2;
  const profile = new THREE.Shape();
  for (let i = 0; i <= 18; i++) {
    const a = i * Math.PI / 18;
    if (!i) profile.moveTo(r, 0);
    else profile.lineTo(r * Math.cos(a), r * 0.32 * Math.sin(a));
  }
  for (let i = 18; i >= 0; i--) {
    const a = i * Math.PI / 18;
    profile.lineTo((r - 0.045) * Math.cos(a), (r * 0.32 - 0.045) * Math.sin(a));
  }
  profile.closePath();
  const depth = L + 0.3;
  const panel = new THREE.ExtrudeGeometry(profile, { depth, bevelEnabled: false }).translate(0, 0, -depth / 2);
  solid.add(panel, '#a3a9ac', x, y + 2.5, z, 0, yaw);
  // Tie the front and back rails over each upright.
  const count = Math.max(2, Math.round(L / 1.8)), c = Math.cos(yaw), s = Math.sin(yaw);
  for (const side of [-1, 1]) {
    const u = side * (r - 0.03);
    solid.box(0.071, 0.064, depth, '#545a5f', x + c * u, y + 2.49, z - s * u, yaw);
  }
  for (let i = 0; i <= count; i++) {
    const v = L * (i / count - 0.5);
    solid.box(2 * r - 0.09, 0.06, 0.057, '#73797a', x + s * v, y + 2.48, z + c * v, yaw);
  }
}

export function buildTransit(group: THREE.Group, data: StreetscapeData, isClear: (x: number, z: number) => boolean, glow: THREE.MeshStandardMaterial) {
  if (!data.shelters.length) return;
  const start = group.children.length;
  const solid = new Kit();
  const glass = new Kit();
  const lit = new Kit();
  const boards = new Kit();
  for (const [x, z, yaw, len, dep, type = 'glass'] of data.shelters) {
    if (!isClear(x, z)) continue;
    const G = gy(x, z);
    const ux = Math.sin(yaw),
      uz = Math.cos(yaw);
    const px = Math.cos(yaw),
      pz = -Math.sin(yaw);
    const L = Math.min(len, 12);
    const W = (a: number, o: number): [number, number] => [x + ux * a + px * o, z + uz * a + pz * o];
    shelterRoof(solid, type === 'granite', L, dep, x, G, z, yaw);
    if (type === 'granite') {
      // Kärntner Ring at the Bristol (items/tram-shelter/furn-1..2.jpg): flat concrete roof on black granite pillars
      const posts = Math.max(1, Math.round(L / 3.6));
      for (let i = 0; i <= posts; i++) {
        const a = -L / 2 + 0.3 + ((L - 0.6) * i) / posts;
        const [bx, bz] = W(a, -dep / 2 + 0.3);
        solid.pad(0.5, 2.45, 0.5, 0.015, '#3a3c3e', bx, G + 1.225, bz, yaw).pad(0.53, 0.66, 0.53, 0.01, '#6d4a2c', bx, G + 1.72, bz, yaw);
        for (let f = 0; f < 4; f++) {
          const q = yaw + (f * Math.PI) / 2;
          solid.print((['museum', 'holbein', 'concert', 'jubilee'] as const)[(i + f) % 4], 0.42, 0.58, bx + Math.sin(q) * 0.268, G + 1.72, bz + Math.cos(q) * 0.268, q);
        }
      }
      const [gx, gz] = W(0, -dep / 2 + 0.1);
      glass.box(0.03, 2.2, L, '#ffffff', gx, G + 1.25, gz, yaw);
      const [bx, bz] = W(0, -dep / 2 + 0.45);
      for (const o of [-0.15, -0.05, 0.05, 0.15]) solid.pad(0.08, 0.035, L * 0.6, 0.01, '#b0602f', bx + px * o, G + 0.46, bz + pz * o, yaw);
      for (const e of [-0.25, 0, 0.25]) solid.box(0.38, 0.03, 0.04, C.steelDark, bx + ux * e * L, G + 0.43, bz + uz * e * L, yaw).bar([bx + ux * e * L, G, bz + uz * e * L], [bx + ux * e * L, G + 0.42, bz + uz * e * L], 0.05, C.steelDark);
    } else {
      // Gewista/Wall glass shelter (items/tram-shelter/furn-3,4.jpg): thin grey steel frame, clear glass,
      // shallow barrel roof (opernring/furn-7.jpg)
      const posts = Math.max(2, Math.round(L / 1.8));
      for (let i = 0; i <= posts; i++) {
        const a = -L / 2 + (L * i) / posts;
        const [bx, bz] = W(a, -dep / 2 + 0.1);
        solid.pad(0.07, 2.5, 0.07, 0.02, '#9aa0a4', bx, G + 1.25, bz, yaw);
      }
      const [gx, gz] = W(0, -dep / 2 + 0.1);
      glass.box(0.03, 2.2, L, '#ffffff', gx, G + 1.25, gz, yaw);
      const [bx, bz] = W(0, -dep / 2 + 0.45);
      for (const o of [-0.15, -0.05, 0.05, 0.15]) solid.pad(0.08, 0.035, L * 0.6, 0.01, '#b0602f', bx + px * o, G + 0.46, bz + pz * o, yaw);
      for (const e of [-0.25, 0, 0.25]) solid.box(0.38, 0.03, 0.04, C.steelDark, bx + ux * e * L, G + 0.43, bz + uz * e * L, yaw).bar([bx + ux * e * L, G, bz + uz * e * L], [bx + ux * e * L, G + 0.42, bz + uz * e * L], 0.05, C.steelDark);
    }
    // City Light at the downstream end
    const [ex, ez] = W(L / 2 + 0.05, 0);
    solid.pad(dep - 0.2, 2.1, 0.2, 0.04, C.shelterGrey, ex, G + 1.25, ez, yaw);
    lit.box(dep - 0.4, 1.7, 0.206, '#ffffff', ex, G + 1.3, ez, yaw);
    for (const f of [0, Math.PI]) solid.print(f ? 'museum' : 'jubilee', dep - 0.5, 1.6, ex + Math.sin(yaw + f) * 0.107, G + 1.3, ez + Math.cos(yaw + f) * 0.107, yaw + f);
    // back-to-back shelters share one sign and one board
    const taken = (px: number, pz: number) => data.shelters.some((o) => (o[0] !== x || o[1] !== z) && Math.hypot(o[0] - px, o[1] - pz) < o[3] / 2 + 0.3);
    // stop sign on a red post: red-rimmed oval below a white cap with the small H disc (items/tram-shelter/furn-6.jpg)
    const [hx, hz] = W(-L / 2 - 0.6, dep / 2 - 0.2);
    const sign = !taken(hx, hz);
    if (sign) {
      const face = (k: Kit, r: number, y: number, d: number, col: string, flat = 1) => k.add(new THREE.CylinderGeometry(r, r, d, 48).rotateX(Math.PI / 2).scale(1, flat, 1).rotateY(yaw), col, hx, G + y, hz);
      solid.turn([[0.1, 0], [0.1, 0.02], [0.045, 0.04], [0.045, 3.0]], '#b3202c', hx, G, hz);
      face(solid, 0.46, 2.55, 0.04, '#b3202c', 0.68);
      face(solid, 0.29, 3.12, 0.05, '#f3f1ea');
      face(solid, 0.24, 3.12, 0.054, '#3a3f86');
      face(solid, 0.18, 3.12, 0.058, '#f3f1ea');
      solid.pad(0.44, 0.62, 0.03, 0.01, C.steelDark, hx, G + 1.55, hz, yaw);
      for (const f of [0, Math.PI]) {
        const at = (q: number): [number, number] => [hx + Math.sin(yaw + f) * q, hz + Math.cos(yaw + f) * q];
        const [sx, sz] = at(0.024), [tx, tz] = at(0.018);
        solid.oval('stop', 0.86, 0.565, sx, G + 2.55, sz, yaw + f).print('timetable', 0.4, 0.56, tx, G + 1.55, tz, yaw + f);
      }
    }
    // departure board on its own mast
    const [dx, dz] = W(L / 2 + 1.5, 0);
    if (!taken(dx, dz)) {
      solid.pad(0.1, 2.6, 0.1, 0.03, C.steelDark, dx, G + 1.3, dz, yaw).pad(1.34, 0.64, 0.14, 0.03, '#2b2e32', dx, G + 2.85, dz, yaw);
      for (const f of [0, Math.PI]) boards.print('board', 1.24, 0.558, dx + Math.sin(yaw + f) * 0.074, G + 2.85, dz + Math.cos(yaw + f) * 0.074, yaw + f);
    }
  }
  const lines = boards.printed();
  if (lines) group.add(new THREE.Mesh(lines, printed(new THREE.MeshStandardMaterial({ map: printSheet(), emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.4 }))));
  still(group, solid, bodyMat);
  still(group, glass, paneMat, false);
  still(group, lit, glow, false);
  for (const m of group.children.slice(start)) m.userData.enclosure = 'shelter';
}

// -----------------------------------------------------------------------------
// 7b. Pavilions over the Ring passages and stops
// -----------------------------------------------------------------------------

/** Outline scaled about its centre so that it grows by `d` on every side, as a slab from y0 to y1. */
function slab(k: Kit, pts: [number, number][], d: number, y0: number, y1: number, color: string) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const r = Math.min(...pts.map(([x, z], i) => {
    const [bx, bz] = pts[(i + 1) % pts.length];
    return Math.abs((bx - x) * (cz - z) - (bz - z) * (cx - x)) / Math.hypot(bx - x, bz - z);
  }));
  const s = 1 + d / r;
  const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(cx + (x - cx) * s, -(cz + (z - cz) * s))));
  k.add(new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2), color, 0, y0, 0);
}

export function buildPavilions(group: THREE.Group, data: StreetscapeData, glow: THREE.MeshStandardMaterial) {
  if (!data.pavilions?.length) return;
  const start = group.children.length;
  const solid = new Kit();
  const glass = new Kit();
  const lit = new Kit();
  for (const [kind, open, flat] of data.pavilions) {
    const pts: [number, number][] = [];
    for (let i = 0; i < flat.length; i += 2) pts.push([flat[i], flat[i + 1]]);
    const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
    const cz = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    const G = gy(cx, cz);
    const edges = pts.map((a, i) => {
      const b = pts[(i + 1) % pts.length];
      return { a, b, L: Math.hypot(b[0] - a[0], b[1] - a[1]), yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) };
    });
    // local frame along the longest edge, pointing east
    const long = edges.reduce((m, e) => (e.L > m.L ? e : m));
    const flip = long.b[0] < long.a[0] ? -1 : 1;
    const ux = (Math.sin(long.yaw)) * flip, uz = Math.cos(long.yaw) * flip;
    const us = pts.map(([x, z]) => x * ux + z * uz), vs = pts.map(([x, z]) => -x * uz + z * ux);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const yaw = Math.atan2(ux, uz);
    const at = (u: number, v: number): [number, number] => [u * ux - v * uz, u * uz + v * ux];
    // w across, d along the long side
    const lbox = (k: Kit, u: number, v: number, y: number, d: number, w: number, h: number, col: string) => {
      const [x, z] = at(u, v);
      k.box(w, h, d, col, x, G + y, z, yaw);
    };
    /** Glazed wall between posts, on every edge but the open one. */
    const glaze = (H: number, step: number, post: string, base: number, baseCol: string) => {
      edges.forEach(({ a, b, L, yaw: ey }, i) => {
        const n = Math.max(1, Math.round(L / step));
        for (let j = 0; j < n; j++) {
          const t = i === open ? (j === 0 ? 0 : -1) : j / n;
          if (t >= 0) solid.box(0.14, H, 0.14, post, a[0] + (b[0] - a[0]) * t, G + H / 2, a[1] + (b[1] - a[1]) * t, ey);
        }
        if (i === open) return;
        const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2;
        glass.box(0.04, H - base, L, '#ffffff', mx, G + base + (H - base) / 2, mz, ey);
        if (base) solid.box(0.3, base, L + 0.2, baseCol, mx, G + base / 2, mz, ey);
      });
    };
    if (kind === 'glass') {
      // cream frames on a low stone kerb, handrail, thin roof slab over the stairs
      const H = 2.75;
      glaze(H, 2.1, '#c9bb8e', 0.4, '#b9b2a2');
      edges.forEach(({ a, b, yaw: ey, L }, i) => {
        if (i !== open) solid.box(0.07, 0.07, L, '#d9d4c4', (a[0] + b[0]) / 2, G + 1.05, (a[1] + b[1]) / 2, ey);
      });
      slab(solid, pts, 0.45, G + H, G + H + 0.22, '#d8c99a');
      slab(solid, pts, 0.38, G + H + 0.22, G + H + 0.3, '#656c5f');
      const n = Math.round((v1 - v0) / 0.75);
      for (let i = 1; i < n; i++) lbox(solid, (u0 + u1) / 2, v0 + ((v1 - v0) * i) / n, H + 0.32, u1 - u0 + 0.5, 0.06, 0.05, '#7f8676');
      // Seat the diffuser against the soffit. The bare light used to
      // hang 25 mm below it without a housing.
      solid.pad(0.36, 0.05, 0.36, 0.015, '#656c5f', cx, G + H - 0.021, cz, yaw);
      lit.pad(0.3, 0.05, 0.3, 0.012, '#fffaed', cx, G + H - 0.05, cz, yaw);
    } else if (kind === 'barrel') {
      // glazed barrel vault with steel ribs, springing from the neighbouring roofs
      const H = 2.75, R = (v1 - v0) / 2;
      const n = Math.round((u1 - u0) / 0.85);
      const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
      const [mx, mz] = at(um, vm);
      glass.add(new THREE.CylinderGeometry(R, R, u1 - u0, 40, 1, true, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.38, 1).rotateY(yaw), '#ffffff', mx, G + H, mz);
      for (let i = 0; i <= n; i++) {
        const u = u0 + ((u1 - u0) * i) / n;
        const rib = (t: number): P3 => {
          const [x, z] = at(u, vm - Math.cos(t) * R);
          return [x, G + H + Math.sin(t) * R * 0.38 + 0.03, z];
        };
        solid.tube(Array.from({ length: 13 }, (_, j) => rib((j * Math.PI) / 12)), 0.08, '#d9dcda', false, 32);
      }
      for (const v of [v0, v1]) {
        lbox(solid, um, v, H, u1 - u0, 0.18, 0.18, '#c9bb8e');
        for (const u of [u0, u1]) lbox(solid, u, v, H / 2, 0.16, 0.16, H, '#c9bb8e');
      }
    } else if (kind === 'row') {
      const H = 2.75;
      glaze(H, 2.2, '#c9bb8e', 0.4, '#b9b2a2');
      slab(solid, pts, 0.2, G + H, G + H + 0.3, '#5a605b');
      for (let i = 1; i < 7; i++) lbox(solid, u0 + ((u1 - u0) * i) / 7, (v0 + v1) / 2, H + 0.32, 0.08, (v1 - v0) * 0.72, 0.06, '#8d938c');
      for (let i = 0; i < 4; i++) lbox(solid, u0 + 5 + i * 2.6, (v0 + v1) / 2 + (i % 2 ? 0.5 : -0.5), H + 0.45, 0.7, 0.7, 0.3, '#e2e4e0');
    } else if (kind === 'dark') {
      // anthracite block with a louvre, glass lobby under the far-reaching roof
      const H = 2.55, D = '#3b3c3f';
      const split = u0 + (u1 - u0) * 0.5, vm = (v0 + v1) / 2, w = v1 - v0 - 0.5;
      lbox(solid, (u0 + 0.25 + split) / 2, vm, H / 2, split - u0 - 0.25, w, H, D);
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) lbox(solid, (u0 + split) / 2, vm + (s * w) / 2, 0.8 + i * 0.17, (split - u0) * 0.55, 0.08, 0.06, '#232426');
      const e = u1 - 1.5;
      lbox(glass, (split + e) / 2, vm, H / 2, e - split, w - 0.3, H, '#ffffff');
      for (const u of [split + 0.05, (split + e) / 2, e]) for (const s of [-1, 1]) lbox(solid, u, vm + s * (w / 2 - 0.15), H / 2, 0.08, 0.08, H, '#1c1d1f');
      lbox(solid, (u0 + u1) / 2, vm, H + 0.35, u1 - u0 + 0.3, v1 - v0 + 0.3, 0.7, D);
      lbox(solid, (u0 + u1) / 2, vm, H + 0.74, u1 - u0 - 0.3, v1 - v0 - 0.3, 0.08, '#55585a');
    } else if (kind === 'shop') {
      // all-glass souvenir shop under a pale ribbed metal roof with a deep dark eave
      const H = 2.7;
      glaze(H, 1.3, '#26282a', 0.12, '#55585a');
      lbox(solid, (u0 + u1) / 2, (v0 + v1) / 2, 0.85, u1 - u0 - 1.4, v1 - v0 - 1.4, 1.5, '#a9744f');
      lbox(solid, (u0 + u1) / 2, (v0 + v1) / 2, H - 0.045, u1 - u0 - 1.14, v1 - v0 - 1.14, 0.1, '#494641');
      lbox(lit, (u0 + u1) / 2, (v0 + v1) / 2, H - 0.12, u1 - u0 - 1.2, v1 - v0 - 1.2, 0.08, '#ffffff');
      slab(solid, pts, 0.9, G + H, G + H + 0.35, '#3a3834');
      slab(solid, pts, 0.85, G + H + 0.35, G + H + 0.42, '#c3c4bc');
      const n = Math.round((u1 - u0 + 1.7) / 0.55);
      for (let i = 0; i <= n; i++) lbox(solid, u0 - 0.8 + ((u1 - u0 + 1.6) * i) / n, (v0 + v1) / 2, H + 0.45, 0.08, v1 - v0 + 1.6, 0.06, '#d8d9d2');
    } else if (kind === 'garage') {
      // stainless steel ticket booth beside the garage stairs, thin blade roof reaching over both
      const H = 2.75, ST = '#7c7a75', um = (u0 + u1) / 2;
      lbox(solid, um, v0 + 2.3, H / 2, u1 - u0 - 1.4, 2.5, H, ST);
      for (const v of [v0 + 1.02, v0 + 3.58]) {
        lbox(solid, um - 1.2, v, 1.05, 0.9, 0.06, 2.1, '#2f3133');
        lbox(solid, um + 1.3, v, 1.5, 0.95, 0.06, 1.7, '#d3a24a');
        lbox(solid, um + 0.15, v, 1.5, 0.8, 0.06, 1.2, '#d9d5ca');
      }
      lbox(solid, u1 - 0.68, v0 + 2.3, 2.25, 0.05, 1.5, 0.5, '#e9edf2');
      for (let i = 0; i < 7; i++) lbox(solid, um + 1.5 - i * 0.45, v1 - 1.6, 0.02, 0.42, 1.7, 0.03, `rgb(${140 - i * 17},${137 - i * 17},${131 - i * 17})`);
      for (const v of [v1 - 2.5, v1 - 0.7]) for (const y of [0.55, 1.05]) lbox(solid, um, v, y, 3.6, 0.05, 0.05, '#a3a8ab');
      // The blade spans the stairs from the booth, with a recessed
      // support in the 12 cm shadow gap above its stainless cladding.
      lbox(solid, um, v0 + 2.3, H + 0.06, u1 - u0 - 1.55, 2.35, 0.14, '#424342');
      slab(solid, pts, 0, G + H + 0.12, G + H + 0.26, '#6d757a');
      for (let i = 1; i < 6; i++) {
        lbox(solid, u0 + ((u1 - u0) * i) / 6, (v0 + v1) / 2, H + 0.28, 0.06, v1 - v0 - 0.2, 0.05, '#949ca1');
        lbox(solid, um, v0 + ((v1 - v0) * i) / 6, H + 0.28, u1 - u0 - 0.2, 0.06, 0.05, '#949ca1');
      }
    } else {
      // glass lift shaft
      const H = 3.5;
      glaze(H, 3, '#8f989c', 0, '#8f989c');
      slab(solid, pts, 0.08, G + H, G + H + 0.18, '#8f989c');
    }
  }
  still(group, solid, bodyMat);
  const glazing = new THREE.MeshStandardMaterial({ color: '#b9d2d2', transparent: true, opacity: 0.38, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false });
  mark(glazing, 'G_GLAZING');
  if (!glass.empty) group.add(new THREE.Mesh(glass.shape(), glazing));
  still(group, lit, glow, false);
  for (const m of group.children.slice(start)) m.userData.enclosure = 'pavilion';
}

// -----------------------------------------------------------------------------
// 8. Tree grates, planters
// -----------------------------------------------------------------------------

function buildGreenery(group: THREE.Group, data: StreetscapeData) {
  // hardwood seat decks either side of the Kärntner Straße trees, backrest on alternate sides
  const deck = new Kit();
  for (const sz of [-1, 1]) {
    deck.box(1.6, 0.4, 1.4, '#5e4630', 0, 0.2, sz * 1.3);
    for (let i = 0; i < 12; i++) deck.pad(1.6, 0.05, 0.105, 0.01, ['#a87a50', '#9b6d45', '#a2734a'][i % 3], 0, 0.425, sz * 1.3 - 0.638 + i * 0.116);
    for (let i = 0; i < 3; i++) deck.pad(0.04, 0.1, 1.3, 0.01, '#a87a50', sz * (0.74 + i * 0.03), 0.58 + i * 0.13, sz * 1.3, 0, 0, sz * 0.18);
    deck.box(0.06, 0.45, 0.06, '#2b2c2e', sz * 0.76, 0.65, sz * 0.75).box(0.06, 0.45, 0.06, '#2b2c2e', sz * 0.76, 0.65, sz * 1.85);
  }
  instanced(group, deck, bodyMat, deckGrates(data).map(([x, z, yaw]) => [x, gy(x, z), z, yaw] as Xf), true, 'tree-decks');

  // flower rosettes in the lawns below the Neue Burg terrace (orthophoto 2025)
  const beds = ([[-324.8, 90.2], [-364.6, 127.3], [-388.3, 149.6]] as Array<[number, number]>).map(([x, z]) => [x, gy(x, z), z, 0] as Xf);
  instanced(group, new Kit().turn([[1.86, 0], [1.8, 0.08], [1.5, 0.14], [0.001, 0.2]], '#6b5a45'), flatMat, beds, true, 'rosettes');
  for (const [n, r, geo] of [
    [22, 1.55, bush('ovate', '#6f8f4c', 21, 40, 0.8)],
    [15, 1.05, bush('fan', '#5f8045', 22, 44, 0.75, '#c4566e')],
    [8, 0.5, bush('ovate', '#64884a', 23, 44, 0.75, '#efe3e6')],
  ] as Array<[number, number, THREE.BufferGeometry]>)
    instanced(group, geo, plantMat(), beds.flatMap(([x, y, z]) => Array.from({ length: n }, (_, i): Xf => [x + Math.cos((i / n) * Math.PI * 2) * r, y + 0.26, z + Math.sin((i / n) * Math.PI * 2) * r, i * 2.1, 0.27])), true, 'rosettes');

  if (data.planters.length) {
    const stone = new Kit();
    const shrubs: Xf[][] = [[], [], []];
    for (const ring of data.planters) {
      const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length;
      const cz = ring.reduce((a, p) => a + p[1], 0) / ring.length;
      const py = Math.min(...ring.map(([x, z]) => gy(x, z)));
      const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
      const g = new THREE.ExtrudeGeometry(shape, { depth: 0.44, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 2 });
      g.rotateX(-Math.PI / 2);
      stone.add(g, C.stoneLight, 0, py + 0.03, 0);
      const inner = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(cx + (x - cx) * 0.88, -(cz + (z - cz) * 0.88))));
      stone.add(new THREE.ShapeGeometry(inner).rotateX(-Math.PI / 2), C.soil, 0, py + 0.505, 0);
      // low shrubs, with a few in flower
      const xs = ring.map((p) => p[0]),
        zs = ring.map((p) => p[1]);
      const bed = ring.flatMap(([x, z]) => [cx + (x - cx) * 0.84, cz + (z - cz) * 0.84]);
      let i = 0;
      for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.46)
        for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.46) {
          const n = ((Math.sin(++i * 12.9898 + cx) * 43758.5453) % 1 + 1) % 1;
          const px = x + (n - 0.5) * 0.4,
            pz = z + (((n * 7) % 1) - 0.5) * 0.4;
          if (!inRing(px, pz, bed)) continue;
          const r = 0.28 + ((n * 13) % 1) * 0.2;
          shrubs[n > 0.8 ? 2 : i % 2].push([px, py + 0.5 + r * 0.6, pz, n * 6, r * 1.15]);
        }
    }
    still(group, stone, bodyMat);
    [bush('ovate', '#4c6b3a', 31, 70, 0.6), bush('ovate', '#647a45', 32, 70, 0.6), bush('fan', '#57714a', 33, 70, 0.6, '#c9567a')].forEach((geo, i) => {
      const im = instanced(group, geo, plantMat(), shrubs[i], true, 'shrubs');
      if (im) setShapes(im, geo, bush(i > 1 ? 'fan' : 'ovate', ['#4c6b3a', '#647a45', '#57714a'][i], 31 + i, 18, 1.2, i > 1 ? '#c9567a' : ''), CLOSE);
    });
  }
  // clipped box balls in terracotta
  const pots = data.pots.map(([x, z, yaw]) => [x, gy(x, z), z, yaw] as Xf);
  instanced(group, new Kit().turn([[0.36, 0], [0.38, 0.04], [0.47, 0.5], [0.5, 0.54], [0.55, 0.56], [0.55, 0.68], [0.52, 0.7], [0.48, 0.7], [0.46, 0.62]], C.terracotta).cyl(0.47, 0.47, 0.02, C.soil, 0, 0.62, 0), bodyMat, pots, true, 'pots');
  instanced(group, bush('ovate', C.hedge, 41, 260, 0.34), plantMat(), pots.map(([x, y, z, yaw]): Xf => [x, y + 1.08, z, yaw, 0.58]), true, 'pots');
}

// -----------------------------------------------------------------------------
// 9. Schanigärten: tables, chairs, parasols, decks and planter borders
// -----------------------------------------------------------------------------

export function parasolHeight(w: number, d: number, own: number) {
  const eave = 2.3 + 0.12 * own, rise = Math.min(1.25, 0.6 + Math.max(w, d) * 0.12);
  return { eave, rise, scale: (eave + 0.62 * rise) / 2.85 };
}

export function parasolPole() {
  return new Kit().turn([[0.24, 0], [0.24, 0.05], [0.05, 0.08], [0.045, 0.3], [0.024, 0.31], [0.024, 2.85]], '#a9aeb1');
}

/**
 * Square market umbrella, unit footprint: cloth sagging between eight ribs, hanging valance and finial.
 * Corner colours multiply the instance colour.
 */
export function umbrella(fine: boolean, round = false): THREE.BufferGeometry {
  const pos: number[] = [], col: number[] = [];
  const H = 0.62, STEPS = fine ? 5 : 1, ACROSS = fine ? 4 : 1;
  const push = (k: number, ...ps: number[][]) => {
    for (const p of ps) {
      pos.push(...p);
      col.push(k, k, k);
    }
  };
  // Eight-part centre-pole frame (Graben/furn-7 and MAY Schattello).
  // Keep the frame in the same instance as the canopy so its ribs stay
  // on the seams even when the head is tilted. Only the valance moves.
  const collar = (r: number, low: number, high: number) => {
    const at = (i: number, y: number) => [Math.cos(i * Math.PI / 4) * r, y, Math.sin(i * Math.PI / 4) * r];
    for (let i = 0; i < 8; i++) {
      const a = at(i, low), b = at(i + 1, low), c = at(i, high), d = at(i + 1, high);
      push(0.27, a, c, b, b, c, d);
      push(0.15, a, b, [0, low, 0]);
      push(0.37, c, [0, high, 0], d);
    }
  };
  collar(0.023, H - 0.097, H - 0.016);
  collar(0.018, 0.024, 0.118);
  const rim: number[][] = [[0.5, 0.5], [0, 0.5], [-0.5, 0.5], [-0.5, 0], [-0.5, -0.5], [0, -0.5], [0.5, -0.5], [0.5, 0]];
  if (round) for (const p of rim) if (p[0] && p[1]) p[0] *= Math.SQRT1_2, p[1] *= Math.SQRT1_2;
  rim.forEach((a, i) => {
    const b = rim[(i + 1) % 8];
    const at = (t: number, s: number) => {
      const sag = 0.05 * Math.sin(Math.PI * s) * t;
      return [(a[0] + (b[0] - a[0]) * s) * t, H * (1 - t ** 0.93) - sag, (a[1] + (b[1] - a[1]) * s) * t];
    };
    const k = i % 2 ? 0.95 : 1;
    for (let m = 0; m < STEPS; m++)
      for (let n = 0; n < ACROSS; n++) {
        const [t0, t1, s0, s1] = [m / STEPS, (m + 1) / STEPS, n / ACROSS, (n + 1) / ACROSS];
        push(k, at(t0, s0), at(t1, s0), at(t1, s1));
        if (m) push(k, at(t0, s0), at(t1, s1), at(t0, s1));
      }
    // Use exactly the canopy's outer edges. Sampling the sag again
    // between vertices opened a 5 cm slit above the far valance.
    for (let n = 0; n < ACROSS; n++) {
      const drop = (s: number) => {
        const [x, y, z] = at(1, s);
        return [x * 1.002, y - 0.17 - (fine ? 0.03 * Math.abs(Math.sin(s * Math.PI * 2)) : 0), z * 1.002];
      };
      const s0 = n / ACROSS, s1 = (n + 1) / ACROSS;
      push(0.9, at(1, s0), drop(s0), drop(s1), at(1, s0), drop(s1), at(1, s1));
    }
    // Folded sections with a dark web and two narrow, lighter faces.
    // Both ends of the stretcher are inside their sockets.
    const l = Math.hypot(...a);
    const section = (t: number, y: number, width: number, depth: number) => {
      const x = a[0] * t, z = a[1] * t, u = a[1] * width / l, v = -a[0] * width / l;
      return [[x + u, y, z + v], [x - u, y, z - v], [x, y - depth, z]];
    };
    const spar = (p: number[][], q: number[][]) => {
      for (let j = 0; j < 3; j++) {
        const next = (j + 1) % 3;
        push([0.18, 0.39, 0.29][j], p[j], q[j], p[next], p[next], q[j], q[next]);
      }
    };
    const y = (t: number) => H * (1 - (fine ? t ** 0.93 : t));
    const rib = (t: number) => section(t, y(t) + 0.0005, 0.004, 0.034);
    const mid = 0.4;
    if (fine) {
      spar(rib(0.02), rib(0.2));
      spar(rib(0.2), rib(mid));
      spar(rib(mid), rib(1));
    } else spar(rib(0.02), rib(1));
    spar(section(0.014, 0.087, 0.0033, 0.022), section(mid, y(mid) - 0.01, 0.0033, 0.022));
    // Cap the outer cut at the hem.
    const [one, two, three] = rib(1);
    push(0.18, one, two, three);
    // Seam over the rib, on both levels.
    const [e, up] = [0.005, 0.002], n = [-a[1] * e * 2, a[0] * e * 2];
    for (let m = 0; m < STEPS; m++) {
      const p = at(m / STEPS, 0), q = at((m + 1) / STEPS, 0);
      const side = (v: number[], s: number) => [v[0] + n[0] * s, v[1] + up, v[2] + n[1] * s];
      push(0.72, side(p, -1), side(q, -1), side(q, 1), side(p, -1), side(q, 1), side(p, 1));
    }
  });
  const cap = new THREE.SphereGeometry(0.02, fine ? 12 : 5, fine ? 8 : 3).scale(1, 2.4, 1).translate(0, H + 0.03, 0).toNonIndexed().getAttribute('position');
  for (let i = 0; i < cap.count; i++) push(0.35, [cap.getX(i), cap.getY(i), cap.getZ(i)]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
}

/** one on each side of the cloth above */
function lozenges(): THREE.BufferGeometry {
  const pos: number[] = [];
  const y = (t: number) => 0.62 * (1 - (2 * t) ** 0.93) + 0.012;
  for (const [c, s] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    const at = (u: number, v: number) => [u * c - v * s, y(u), u * s + v * c];
    const [a, b, d, e] = [at(0.17, 0), at(0.28, 0.1), at(0.39, 0), at(0.28, -0.1)];
    pos.push(...a, ...b, ...d, ...a, ...d, ...e);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

/** bentwood chair with a round seat */
function woodenChair(): Kit {
  // Thonet No. 14. The single stretcher meets all four legs just
  // below the seat. The back and its insert enter the raised rim.
  const wood = '#3e291d', edge = '#714a2e';
  const k = new Kit()
    .turn([[0, 0.433], [0.185, 0.433], [0.201, 0.438], [0.205, 0.446], [0.205, 0.467]], wood)
    .turn([[0.205, 0.467], [0.204, 0.473], [0.199, 0.478], [0.188, 0.478], [0.182, 0.473]], edge)
    .turn([[0.182, 0.473], [0.178, 0.47], [0.12, 0.466], [0, 0.465]], '#503221', 0, 0, 0, 1, 1, 24)
    .tube([[-0.128, 0.442, -0.138], [-0.176, 0.652, -0.206], [-0.175, 0.82, -0.236], [-0.117, 0.898, -0.245], [0, 0.924, -0.25], [0.117, 0.898, -0.245], [0.175, 0.82, -0.236], [0.176, 0.652, -0.206], [0.128, 0.442, -0.138]], 0.029, wood, false, 36)
    .tube([[-0.118, 0.459, -0.143], [-0.147, 0.693, -0.203], [-0.11, 0.784, -0.218], [0, 0.821, -0.226], [0.11, 0.784, -0.218], [0.147, 0.693, -0.203], [0.118, 0.459, -0.143]], 0.019, wood, false, 26)
    .add(new THREE.TorusGeometry(0.184, 0.009, 6, 36), wood, 0, 0.346, 0, Math.PI / 2, 0, 0, 1, 1, 1, new THREE.TorusGeometry(0.184, 0.009, 3, 12));
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const leg = (sides: number, steps: number) => {
      const g = new THREE.CylinderGeometry(0.016, 0.01, 0.453, sides, steps);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i) + 0.2265, flare = (1 - y / 0.453) ** 2;
        p.setXYZ(i, p.getX(i) + x * (0.128 + 0.037 * flare), y, p.getZ(i) + z * (0.13 + (z < 0 ? 0.058 : 0.024) * flare));
      }
      g.computeVertexNormals();
      return g;
    };
    k.add(leg(8, 5), wood, 0, 0, 0, 0, 0, 0, 1, 1, 1, leg(4, 2));
  }
  return k;
}

// Café Central, IMZ photograph cafe_central_einblicke_melange_kipferl-1:
// on each oval tray the teaspoon bridges the water glass beside the cup.
function coffeeTable(): Kit {
  const table = new Kit()
    .turn([[0.205, 0], [0.21, 0.004], [0.21, 0.01], [0.206, 0.014], [0.08, 0.035], [0.046, 0.046], [0.028, 0.06], [0.026, 0.7], [0.07, 0.722]], C.chair)
    .pad(0.674, 0.018, 0.674, 0.007, '#706457', 0, 0.729, 0)
    .pad(0.68, 0.013, 0.68, 0.006, C.tableTop, 0, 0.7425, 0);
  // Incomplete coffee rings and pastry flakes between the settings.
  for (const [x, z, a] of [[-0.046, 0.157, 0.9], [0.024, -0.174, 2.4]]) {
    table.add(new THREE.RingGeometry(0.028, 0.0294, 24, 1, a, 4.7), '#c7ad91', x, 0.7493, z, -Math.PI / 2);
  }
  for (const [x, z, r] of [[-0.061, 0.106, 0.002], [0.034, -0.101, 0.003], [0.047, -0.105, 0.0016], [0.065, -0.148, 0.002]]) {
    table.add(new THREE.IcosahedronGeometry(r), '#b5844e', x, 0.7496, z, x * 7, z, 0, 1, 0.67, 1.4);
  }
  const china = '#f1eee6';
  for (const sign of [-1, 1]) {
    const x = sign * 0.2,
      z = -sign * 0.05;
    const tray = '#b2a898', trayHeight = 0.002, glass = sign * 0.18;
    table
      .turn([[0.132, 0.749], [0.15, 0.757], [0.149, 0.76], [0.143, 0.759], [0.129, 0.751], [0, 0.751]], tray, glass, 0, -0.01 * sign, 0.77, 1.1, 40)
      .turn([[0.036, 0.749], [0.057, 0.75], [0.075, 0.759], [0.074, 0.762], [0.05, 0.755], [0, 0.754]], china, x, trayHeight, z, 1, 1, 20)
      .turn([[0.024, 0.754], [0.029, 0.756], [0.037, 0.776], [0.041, 0.808], [0.04, 0.81], [0.037, 0.81], [0.036, 0.8]], china, x, trayHeight, z, 1, 1, 20)
      .turn([[0.036, 0.801], [0.033, 0.8], [0, 0.8]], '#4a2c1a', x, trayHeight, z, 1, 1, 20)
      .tube([[x + sign * 0.038, 0.802, z], [x + sign * 0.055, 0.804, z], [x + sign * 0.058, 0.789, z], [x + sign * 0.035, 0.775, z]], 0.006, china, false, 9)
      .turn([[0.026, 0.749], [0.03, 0.848], [0.028, 0.849], [0.027, 0.83]], '#cfdcdf', glass, trayHeight, -2 * z)
      .turn([[0.027, 0.831], [0.024, 0.83], [0, 0.83]], '#a6b8bc', glass, trayHeight, -2 * z)
      .bar([glass - 0.069 * sign, 0.852, 0.108 * sign], [glass + 0.037 * sign, 0.852, 0.108 * sign], 0.003, tray)
      .turn([[0, 0.85], [0.012, 0.853], [0.013, 0.855], [0, 0.852]], tray, glass + 0.05 * sign, 0, 0.108 * sign, 1.45);
  }
  return table;
}

/** Round tables for two in the courtyards; `ang`: direction of the first chair. */
export function buildTableFor(group: THREE.Group, at: Array<{ x: number; z: number; ang: number }>) {
  const table = new Kit().turn([[0.21, 0], [0.21, 0.012], [0.08, 0.035], [0.028, 0.06], [0.026, 0.7], [0.07, 0.72], [0.34, 0.725], [0.35, 0.735], [0.34, 0.75], [0.001, 0.75]], C.chair).cyl(0.325, 0.325, 0.004, C.tableTop, 0, 0.752, 0);
  instanced(group, table, bodyMat, at.map(({ x, z, ang }): Xf => [x, GROUND, z, ang]));
  const chairs = at.flatMap(({ x, z, ang }) => [0, Math.PI].map((k): Xf => [x + Math.cos(ang + k) * 0.6, GROUND, z + Math.sin(ang + k) * 0.6, Math.atan2(-Math.cos(ang + k), -Math.sin(ang + k))]));
  instanced(group, woodenChair(), bodyMat, chairs);
}

/** Cloth folded about the pole, tied at the waist (kohlmarkt/furn-1.jpg). */
function furledCloth(k: Kit): Kit {
  const N = 24, YS = [1.38, 1.5, 1.72, 1.8, 2.05, 2.5, 2.92], RS = [0.2, 0.19, 0.125, 0.14, 0.16, 0.11, 0.035];
  const g = new THREE.CylinderGeometry(1, 1, 1, N, YS.length - 1, true);
  const at = g.getAttribute('position');
  for (let i = 0; i < at.count; i++) {
    const row = YS.length - 1 - Math.floor(i / (N + 1)), a = ((i % (N + 1)) / N) * Math.PI * 2;
    const q = RS[row] * (1 + 0.2 * Math.cos(a * 8 + row * 0.3));
    at.setXYZ(i, Math.sin(a) * q, YS[row], Math.cos(a) * q);
  }
  g.computeVertexNormals();
  return k.add(g, '#ddd6c5').ring(0.13, 0.03, '#b9b09c', 0, 1.74, 0, 0, 0);
}

function buildSchanigarten(group: THREE.Group, data: StreetscapeData, isClear: (x: number, z: number) => boolean): Xf[] {
  const tables: Xf[] = [];
  const chairs: Xf[][] = [[], []];
  const poles: Xf[] = [];
  const canopies: THREE.Matrix4[] = [];
  const canopyCols: THREE.Color[] = [];
  const domes: THREE.Matrix4[] = [];
  const domeCols: THREE.Color[] = [];
  const decks: THREE.Matrix4[] = [];
  const boards: THREE.Matrix4[] = [];
  const borders: THREE.Matrix4[] = [];
  const panes: THREE.Matrix4[] = [];
  const screenPosts: Xf[] = [];
  const furled: Xf[] = [];
  const cloths: Xf[] = [];
  const diamonds: THREE.Matrix4[] = [];
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);

  for (const umbrella of streetUmbrellas(data)) {
    const { x, z, w, d, r, col, k } = umbrella;
    q.setFromAxisAngle(up, r);
    const y = gy(x, z);
    // each stands a little higher or lower than the next, and none quite level
    const own = hash(x, z), tip = new THREE.Quaternion().setFromEuler(new THREE.Euler((own - 0.5) * 0.03, 0, (hash(z, x) - 0.5) * 0.03));
    const { eave, rise, scale } = parasolHeight(w, d, own);
    poles.push([x, y, z, r, scale]);
    const at = new THREE.Matrix4().compose(new THREE.Vector3(x, y + eave, z), q.clone().multiply(tip), new THREE.Vector3(w - 0.08, rise, d - 0.08));
    (k === 'round' ? domes : canopies).push(at);
    (k === 'round' ? domeCols : canopyCols).push(new THREE.Color(col).multiplyScalar(0.96 + 0.06 * hash(z, w)));
    if (k === 'diamonds') diamonds.push(at);
    underUmbrella(umbrella, isClear,
      (tx, tz, turn) => tables.push([tx, gy(tx, tz), tz, turn]),
      (hx, hz, turn) => chairs[k || hash(x, 3) > 0.5 ? 0 : 1].push([hx, gy(hx, hz), hz, turn]));
  }
  for (const { x, z, r } of data.tables ?? []) {
    cloths.push([x, gy(x, z), z, r]);
    roundTable(x, z, r, (hx, hz, turn) => chairs[1].push([hx, gy(hx, hz), hz, turn]));
  }

  for (const g of data.schanigarten) {
    if (g.seen) continue;
    const c = Math.cos(g.r),
      s = Math.sin(g.r);
    // local x along the street, local z across
    const W = (lx: number, lz: number): [number, number] => [g.x + lx * c + lz * s, g.z - lx * s + lz * c];
    if (!isClear(g.x, g.z)) continue;
    q.setFromAxisAngle(up, g.r);
    const deck = g.k === 'park';
    const cy = [W(-g.w / 2, -g.d / 2), W(g.w / 2, -g.d / 2), W(g.w / 2, g.d / 2), W(-g.w / 2, g.d / 2), [g.x, g.z]].map(([x, z]) => gy(x, z));
    const top = Math.max(...cy) + 0.16;
    const base = (x: number, z: number) => (deck ? top : gy(x, z));
    if (deck) {
      const lo = Math.min(...cy);
      decks.push(new THREE.Matrix4().compose(new THREE.Vector3(g.x, (lo + top) / 2, g.z), q, new THREE.Vector3(g.w, top - lo, g.d)));
      const n = Math.round(g.d / 0.145);
      for (let i = 0; i < n; i++) {
        const [bx, bz] = W(0, ((i + 0.5) / n - 0.5) * g.d);
        boards.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, top + 0.008, bz), q, new THREE.Vector3(g.w, 0.022, g.d / n - 0.008)));
      }
    }
    if (g.k === 'glass') {
      // 1.1 m glass windscreens on steel posts along the street side and both ends (kohlmarkt/furn-1.jpg)
      const runs: Array<[number, number, number, number]> = [
        [-g.w / 2, g.d / 2, g.w / 2, g.d / 2],
        [-g.w / 2, -g.d / 2, -g.w / 2, g.d / 2],
        [g.w / 2, -g.d / 2, g.w / 2, g.d / 2],
      ];
      for (const [ax, az, bx, bz] of runs) {
        const len = Math.hypot(bx - ax, bz - az);
        const n = Math.max(1, Math.round(len / 1.6));
        for (let i = 0; i <= n; i++) {
          const [px, pz] = W(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n);
          screenPosts.push([px, gy(px, pz), pz, g.r]);
        }
        const [mx, mz] = W((ax + bx) / 2, (az + bz) / 2);
        const qq = ax === bx ? q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2)) : q;
        panes.push(new THREE.Matrix4().compose(new THREE.Vector3(mx, gy(mx, mz) + 0.6, mz), qq, new THREE.Vector3(len, 1, 1)));
      }
    }
    if (deck || g.k === 'walk') {
      // planter troughs on the street-facing side and the two ends
      const [bx, bz] = W(0, g.d / 2 - 0.2);
      borders.push(new THREE.Matrix4().compose(new THREE.Vector3(bx, base(bx, bz), bz), q, new THREE.Vector3(g.w, 1, 0.4)));
      for (const e of [-1, 1]) {
        const [ex, ez] = W((e * g.w) / 2 - e * 0.2, 0);
        borders.push(new THREE.Matrix4().compose(new THREE.Vector3(ex, base(ex, ez), ez), q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2)), new THREE.Vector3(g.d * 0.8, 1, 0.4)));
      }
    }
    gardenTables(g, isClear,
      (tx, tz, turn) => tables.push([tx, base(tx, tz), tz, turn]),
      (hx, hz, turn) => chairs[g.k === 'glass' || g.k === 'park' ? 0 : 1].push([hx, base(hx, hz), hz, turn]),
      (cx, cz, cw, cd, furl) => {
        if (furl) furled.push([cx, base(cx, cz), cz, g.r]);
        else {
          poles.push([cx, base(cx, cz), cz, g.r, (2.35 + 0.62) / 2.85]);
          // separate square canopies with a gap between neighbours
          canopies.push(new THREE.Matrix4().compose(new THREE.Vector3(cx, base(cx, cz) + 2.35, cz), q, new THREE.Vector3(Math.min(5.5, cw - 0.35), 1, Math.min(5.5, cd - 0.35))));
          canopyCols.push(new THREE.Color(g.col));
        }
      });
  }

  instanced(group, coffeeTable(), linen, tables, true, 'sg-tables');
  // white cloth to the knees over a table for four, washed every week: no dust of the street on it
  instanced(group, new Kit().add(drape(0.45, 0.24, 52), '#e9e7e1', 0, 0.765, 0, 0, 0, 0, 1, 1, 1, drape(0.45, 0.24, 8))
    .turn([[0.24, 0], [0.24, 0.02], [0.03, 0.05], [0.03, 0.74]], C.chair).cyl(0.036, 0.026, 0.13, '#cfdcdf', 0.05, 0.83, 0.06).cyl(0.075, 0.05, 0.012, '#d9d5cb', 0.24, 0.772, 0.1).cyl(0.075, 0.05, 0.012, '#d9d5cb', -0.24, 0.772, -0.1), linen, cloths, true, 'sg-cloths');
  // anthracite metal armchair with a slatted back (kohlmarkt/furn-7.jpg)
  const metal = new Kit().pad(0.43, 0.022, 0.42, 0.01, '#4a4643', 0, 0.45, 0);
  for (const x of [-0.2, 0.2]) {
    metal.tube([[x, 0, 0.21], [x, 0.44, 0.19], [x, 0.64, 0.17], [x, 0.66, 0.08], [x, 0.66, -0.236]], 0.024, C.chair).tube([[x, 0, -0.24], [x, 0.44, -0.19], [x, 0.83, -0.27]], 0.024, C.chair);
  }
  for (let i = 0; i < 4; i++) metal.pad(0.4, 0.045, 0.014, 0.005, '#4a4643', 0, 0.56 + i * 0.08, -0.215 - i * 0.016, 0, -0.2);
  instanced(group, metal, bodyMat, chairs[0], true, 'sg-chairs');
  instanced(group, woodenChair(), bodyMat, chairs[1], true, 'sg-chairs');
  instanced(group, parasolPole(), bodyMat, poles, true);
  const cloth = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.85, side: THREE.DoubleSide });
  mark(cloth, 'G_CLOTH', 'G_UMBRELLA');
  for (const [tops, cols, round] of [[canopies, canopyCols, false], [domes, domeCols, true]] as const) {
    if (!tops.length) continue;
    const im = instancedM(group, umbrella(true, round), cloth, tops, true)!;
    im.userData.moves = 9;
    setShapes(im, im.geometry, umbrella(false, round), CLOSE);
    cols.forEach((col, i) => im.setColorAt(i, col));
    im.instanceColor!.needsUpdate = true;
  }
  instancedM(group, lozenges(), new THREE.MeshStandardMaterial({ color: '#b5493c', roughness: 0.85 }), diamonds, false);
  instancedM(group, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: C.deck, roughness: 0.85 }), decks, false);
  instancedM(group, new THREE.BoxGeometry(1, 1, 1), flatMat, boards, false, 'sg-boards');
  instanced(group, new Kit().pad(0.05, 1.15, 0.05, 0.012, '#8d9398', 0, 0.575, 0).pad(0.12, 0.012, 0.12, 0.004, '#8d9398', 0, 0.006, 0), bodyMat, screenPosts, false, 'sg-screen-posts');
  instancedM(group, new THREE.BoxGeometry(1, 1.0, 0.025), new THREE.MeshStandardMaterial({ color: '#d6e6ea', transparent: true, opacity: 0.32, roughness: 0.08, metalness: 0.1 }), panes, false);
  instancedM(group, new THREE.BoxGeometry(1, 0.04, 0.05).translate(0, 0.52, 0), new THREE.MeshStandardMaterial({ color: '#8d9398', roughness: 0.5 }), panes, false);
  // furled cream umbrellas, as they stand most of the day (kohlmarkt/furn-1.jpg)
  instanced(
    group,
    furledCloth(new Kit().turn([[0.24, 0], [0.24, 0.05], [0.05, 0.08], [0.024, 0.09], [0.024, 3.02]], '#a9aeb1').sphere(0.04, '#5d6468', 0, 3.04, 0)),
    bodyMat,
    furled,
    true,
    'sg-furled'
  );
  // planter troughs with clipped hedge, in pieces of 0.9 m
  const troughs: THREE.Matrix4[] = [];
  const at = new THREE.Vector3(), size = new THREE.Vector3(), turn = new THREE.Quaternion();
  for (const m of borders) {
    m.decompose(at, turn, size);
    const n = Math.max(1, Math.round(size.x / 0.9));
    const along = new THREE.Vector3(1, 0, 0).applyQuaternion(turn);
    for (let i = 0; i < n; i++) troughs.push(new THREE.Matrix4().compose(at.clone().addScaledVector(along, ((i + 0.5) / n - 0.5) * size.x), turn.clone(), new THREE.Vector3(size.x / n / 0.9, 1, 1)));
  }
  instancedM(group, new Kit().pad(0.89, 0.42, 0.38, 0.02, '#5d5249', 0, 0.24, 0).box(0.8, 0.03, 0.3, '#2b2826', 0, 0.015, 0).pad(0.9, 0.04, 0.4, 0.012, '#4b423b', 0, 0.44, 0), bodyMat, troughs, true, 'sg-troughs');
  instancedM(group, hedge(0.9, 0.4, 0.3, C.hedge, 51), plantMat(), troughs.map((m) => m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.44, 0))), true, 'sg-hedges');
  return chairs.flat();
}

// -----------------------------------------------------------------------------
// 9. Railings of the gardens at the Ring, and the lantern posts with crowns at the gate of Heldenplatz (heldenplatz/furn-5.jpg, burggarten/furn-1.jpg)
// -----------------------------------------------------------------------------

function buildFences(group: THREE.Group, glow: THREE.MeshStandardMaterial) {
  const AUB = '#5b2738';
  const GOLD = '#c9a43c';
  buildRailings(group, gy, glow);
  const lanterns = RUNS.flatMap(({ gates }) => gates.filter((g) => g[4] === 'crowns')).flatMap(([gx, gz, yaw, w]) => [-1, 1].map((side): Xf => {
    const x = gx + Math.sin(yaw) * (w / 2 + 0.36) * side, z = gz + Math.cos(yaw) * (w / 2 + 0.36) * side;
    return [x, gy(x, z), z, yaw];
  }));
  // gilded gate lantern posts: fluted shaft, octagonal glass lantern, imperial crown
  const lp = new Kit()
    .pad(0.65, 0.76, 0.65, 0.02, '#cfc6b4', 0, 0.38, 0)
    .pad(0.74, 0.08, 0.74, 0.02, '#d9d1c0', 0, 0.8, 0)
    .turn([[0.26, 0.84], [0.26, 0.92], [0.18, 1.0], [0.15, 1.08], [0.13, 1.7], [0.18, 1.75], [0.18, 1.8], [0.12, 1.88], [0.1, 3.4], [0.15, 3.46], [0.15, 3.5], [0.09, 3.6], [0.09, 3.76], [0.2, 3.92], [0.22, 4.0], [0.2, 4.05]], GOLD)
    .turn([[0.36, 4.8], [0.38, 4.84], [0.34, 4.9], [0.24, 4.98], [0.12, 5.04]], AUB)
    // imperial crown
    .turn([[0.13, 5.03], [0.15, 5.05], [0.14, 5.12]], GOLD)
    .turn([[0.13, 5.1], [0.16, 5.18], [0.14, 5.28], [0.05, 5.33]], AUB)
    .sphere(0.028, GOLD, 0, 5.36, 0)
    .bar([0, 5.36, 0], [0, 5.48, 0], 0.016, GOLD)
    .bar([-0.04, 5.44, 0], [0.04, 5.44, 0], 0.016, GOLD);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, s = Math.sin(a), c = Math.cos(a);
    lp.bar([s * 0.2, 4.05, c * 0.2], [s * 0.3, 4.8, c * 0.3], 0.024, GOLD).sphere(0.03, GOLD, s * 0.36, 4.88, c * 0.36);
    if (i % 2) lp.tube([[s * 0.15, 5.1, c * 0.15], [s * 0.18, 5.2, c * 0.18], [s * 0.13, 5.31, c * 0.13], [0, 5.35, 0]], 0.025, GOLD);
    else lp.turn([[0.02, 5.1], [0.035, 5.15], [0.001, 5.21]], GOLD, s * 0.15, 0, c * 0.15);
  }
  instanced(group, lp, bodyMat, lanterns, true, 'fence-lanterns');
  instanced(group, new Kit().prism(8, 0.28, 0.185, 0.74, '#ffffff', 0, 4.43, 0), glow, lanterns, false);
}

// -----------------------------------------------------------------------------
// 11. Street name plates (items/street-sign/furn-1.jpg)
// -----------------------------------------------------------------------------

function buildNamePlates(group: THREE.Group, data: StreetscapeData) {
  const signs = data.signs ?? [];
  if (!signs.length) return;
  const Y = 3.3;
  const xfs = signs.map(([x, z, yaw, , more = 0]): Xf => [
    x + Math.sin(yaw) * 0.09,
    gy(x + Math.sin(yaw), z + Math.cos(yaw)) + Y + more,
    z + Math.cos(yaw) * 0.09,
    yaw,
  ]);
  const old = signs.map(([x, z, , name]) => plateHistory(x, z, name));
  const plates = plateEnamel(),
    lines: Written[] = [];
  const rows = signs.map(([x, z, , name]) => blueRows(x, z, name));
  const variants = signs.map(([x, z, , name], i) => blueVariant(x, z, name, rows[i]));
  for (const variant of [7, 8, 9]) {
    const positions = xfs.filter((_, i) => !old[i] && variants[i] === variant);
    if (!positions.length) continue;
    const near = joined(plateShape(0, variant)),
      far = plateShape(0, variant, true);
    const batch = instanced(group, near, plates, positions, true, 'name-plates')!;
    setShapes(batch, near, far, CLOSE, far, far, 24);
  }
  const shells: THREE.BufferGeometry[] = [];
  old.forEach((history, i) => {
    const [x, y, z, yaw] = xfs[i],
      at = new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
    if (!history) {
      lines.push(...blueLines(rows[i], at));
      return;
    }
    shells.push(plateShape(history.red ? 2 : 1, historic.indexOf(history)).applyMatrix4(at));
    lines.push(...castLines(history, at));
  });
  if (shells.length) {
    const mesh = new THREE.Mesh(mergeGeometries(shells), plates);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = 'historic-name-plates';
    group.add(mesh);
  }
  const names = lettering(lines);
  names.name = 'name-plate-letters';
  group.add(names);
}

/** Clock over the jeweller's at Kohlmarkt 1, square to the wall (kohlmarkt/11.jpg, furn-3.jpg). */
function buildClock(group: THREE.Group) {
  const BRASS = '#b08a3e', BLACK = '#17161a', R = 0.6;
  const [x, z] = [-118.6, -350.9], along = [-0.666, 0.746], out = [-0.746, -0.666];
  const kit = new Kit().cyl(R, R, 0.16, '#e4e3de', 0, 0, 0, Math.PI / 2).add(new THREE.TorusGeometry(R, 0.028, 8, 48), BRASS, 0, 0, 0.08).add(new THREE.TorusGeometry(R, 0.028, 8, 48), BRASS, 0, 0, -0.08);
  for (const side of [1, -1]) {
    kit.cyl(0.25, 0.25, 0.012, BLACK, 0, 0, side * 0.084, Math.PI / 2);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      kit.box(0.016, 0.3, 0.008, BRASS, Math.sin(a) * 0.42, Math.cos(a) * 0.42, side * 0.083, 0, 0, -a);
    }
  }
  // arm to the wall
  kit.beam([0.1, -0.52, 0], [0.75, -1.1, 0], 0.14, BLACK).beam([0.45, -0.3, 0], [1.05, -0.3, 0], 0.05, BLACK);
  const [px, pz] = [x + out[0] * 0.95, z + out[1] * 0.95];
  const plate = new Part();
  hands(plate, BRASS, 0, 0, 0.096, 0.5);
  const first = kit.shape().attributes.position.count;
  const positions: number[] = [];
  for (const side of [1, -1]) plate.tint.forEach((t, i) => {
    handCorner(kit, first + positions.length / 3, t.startsWith('minute'));
    for (let j = i * 9; j < i * 9 + 9; j += 3) positions.push(side * plate.pos[j], plate.pos[j + 1], side * plate.pos[j + 2]);
  });
  const pointers = new THREE.BufferGeometry();
  pointers.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  pointers.computeVertexNormals();
  kit.add(pointers, BRASS);
  const clock = kit.shape();
  instanced(group, clock, fitHands(kit, clock, bodyMat), [[px, gy(px, pz) + 5.3, pz, Math.atan2(along[0], along[1])]], true, 'clock');
}
