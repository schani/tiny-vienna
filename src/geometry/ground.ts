import * as THREE from 'three';
import { breath, due } from '../render/breath';
import earcut from 'earcut';
import { cutDetails } from './cutDetails';
import { approach } from './stairwell';
import type { AreaRecord, BuildingRecord, CityData, Pt2, RoadRecord } from '../types';
import { edgeDepth, OUTLINE, OUTLINE_BOX, outlineAt } from '../outline';
import { setShapes } from '../render/detail';
import { mark } from '../render/shading';
import { CLOSE, instanced, type Xf } from './kit';
import { LANDMARK_FILES } from './heroes';
import { buildStreetscape, buildTableFor, getStreetscapeData, type StreetscapeResult } from './streetscape';
import { liftOf } from './landmarks/water/height';
import { groundHeight } from './terrain';
import { surveyed, unflat, type RoadsDetail } from './streets';
import { bikeGreenTex, grassTex, gravelTex, soilTex, shared, smooth, type SurfaceTex } from './streetTextures';
import { gardenWay, walkStroke } from './gardenPaths';
import { pavingMaterial } from './paving';
import { clefPath, clefSoil, clefPlant } from './flowerbeds';

export interface FurnitureResult {
  group: THREE.Group;
  lampGlobeMat: THREE.MeshStandardMaterial;
  lampHaloMat: THREE.MeshBasicMaterial;
  seats: StreetscapeResult['seats'];
  chairs: StreetscapeResult['chairs'];
}

// =============================================================================
// FLAT GROUND GEOMETRY & COLLISION HELPERS
// =============================================================================

function addPolygonMesh(positions: number[], uvs: number[], ring: Pt2[], y: number, uvScale = 10.0) {
  if (ring.length < 3) return;
  const flat: number[] = [];
  for (const [x, z] of ring) flat.push(x, z);
  const indices = earcut(flat, undefined, 2);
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
    const ny = (z1 - z0) * (x2 - x0) - (x1 - x0) * (z2 - z0);
    if (ny >= 0) {
      positions.push(x0, y, z0, x1, y, z1, x2, y, z2);
      uvs.push(x0 / uvScale, z0 / uvScale, x1 / uvScale, z1 / uvScale, x2 / uvScale, z2 / uvScale);
    } else {
      positions.push(x0, y, z0, x2, y, z2, x1, y, z1);
      uvs.push(x0 / uvScale, z0 / uvScale, x2 / uvScale, z2 / uvScale, x1 / uvScale, z1 / uvScale);
    }
  }
}

function addRibbon(positions: number[], uvs: number[], pts: Pt2[], width: number, y: number, uvScale = 10.0) {
  if (pts.length < 2) return;
  const hw = width * 0.5;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i];
    const [x2, z2] = pts[i + 1];
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const nx = (-dz / len) * hw;
    const nz = (dx / len) * hw;

    const ext = Math.min(hw * 0.45, len * 0.25);
    const ex = (dx / len) * ext;
    const ez = (dz / len) * ext;

    const ax = x1 - ex + nx,
      az = z1 - ez + nz;
    const bx = x1 - ex - nx,
      bz = z1 - ez - nz;
    const cx = x2 + ex - nx,
      cz = z2 + ez - nz;
    const dxp = x2 + ex + nx,
      dzp = z2 + ez + nz;

    const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    const pushQuad = (
      p1: [number, number],
      p2: [number, number],
      p3: [number, number],
      p4: [number, number]
    ) => {
      positions.push(
        p1[0], y, p1[1], p2[0], y, p2[1], p3[0], y, p3[1],
        p1[0], y, p1[1], p3[0], y, p3[1], p4[0], y, p4[1]
      );
      uvs.push(
        p1[0] / uvScale, p1[1] / uvScale,
        p2[0] / uvScale, p2[1] / uvScale,
        p3[0] / uvScale, p3[1] / uvScale,
        p1[0] / uvScale, p1[1] / uvScale,
        p3[0] / uvScale, p3[1] / uvScale,
        p4[0] / uvScale, p4[1] / uvScale
      );
    };
    if (ny >= 0) {
      pushQuad([ax, az], [bx, bz], [cx, cz], [dxp, dzp]);
    } else {
      pushQuad([ax, az], [dxp, dzp], [cx, cz], [bx, bz]);
    }
  }
}

function makeFlatMesh(
  positions: number[],
  uvs: number[],
  color: string,
  roughness = 0.92,
  metalness = 0.0,
  map?: THREE.Texture
): THREE.Mesh {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color, roughness, metalness, map: map ?? null });
  const mesh = new THREE.Mesh(geom, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/** `uvs` in metres */
function paved(positions: number[], uvs: number[], surface: () => SurfaceTex): THREE.Mesh {
  const { tex, metres } = shared(surface);
  return makeFlatMesh(positions, uvs.map((v) => v / metres), '#ffffff', 0.9, 0, tex);
}

/** stone by stone, `uvs` in metres */
function laid(positions: number[], uvs: number[], kind: Parameters<typeof pavingMaterial>[0]): THREE.Mesh {
  const mesh = makeFlatMesh(positions, uvs, '#ffffff', 0.9);
  mesh.material = pavingMaterial(kind);
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(positions.length).fill(1), 3));
  return mesh;
}

function ptInPoly(x: number, z: number, ring: Pt2[]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0],
      zi = ring[i][1];
    const xj = ring[j][0],
      zj = ring[j][1];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// =============================================================================
// BURGGARTEN: RED-FLOWER TREBLE CLEF + ORNAMENTAL PARTERRES
// =============================================================================

function buildBurggartenHighlights(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'burggarten-highlights';

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#ebe2cf', roughness: 0.76 });

  // 1. Red-flower treble clef on the lawn in front of the Mozart monument
  {
    const mg = new THREE.Group();
    mg.name = 'flower-clef';
    mg.position.set(-388.7, 0.2, 223.9);
    mg.rotation.y = THREE.MathUtils.degToRad(-33);

    // Drawn as a spline of small flower heads, top of the clef toward the monument
    const curve = clefPath();
    const steps = 230;
    const beds: Xf[][] = [[], [], [], []];
    let fi = 0;
    const plant = (x: number, z: number) => {
      const j = Math.sin(fi * 12.9898) * 0.5;
      beds[fi++ % beds.length].push([x + j * 0.08, 0.145, z - j * 0.08, fi, 1 + j * 0.29]);
    };
    for (let i = 0; i < steps; i++) {
      const pt = curve.getPointAt(i / (steps - 1));
      const tan = curve.getTangentAt(i / (steps - 1));
      for (const o of [-0.24, 0, 0.24]) plant(pt.x - tan.z * o, pt.z + tan.x * o);
    }
    for (let i = 0; i < 24; i++) plant(-1.35 + Math.sin(i * 2.4) * Math.sqrt(i) * 0.1, 23.3 + Math.cos(i * 2.4) * Math.sqrt(i) * 0.1);
    const { tex, metres } = shared(soilTex);
    const earth = new THREE.MeshStandardMaterial({ color: '#b89d83', map: tex, roughness: 0.97, vertexColors: true });
    mark(earth, 'G_SOIL');
    const bed = new THREE.Mesh(clefSoil(curve, metres), earth);
    bed.name = 'Mozart · Beet';
    bed.receiveShadow = true;
    mg.add(bed);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.55 });
    mark(mat, 'G_CLEAN');
    beds.forEach((spots, i) => {
      const im = instanced(mg, clefPlant(i, true), mat, spots, true, 'Mozart · Blumen')!;
      const far = clefPlant(i, false);
      setShapes(im, im.geometry, far, CLOSE, far, far, 9);
    });

    mg.traverse((o) => (o.userData.seasons = ['spring', 'summer', 'autumn']));
    group.add(mg);
  }

  // 2. Round stone platform under the trees by the Goethegasse (2025 orthophoto)
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.9, 0.14, 64), stoneMat);
  disc.position.set(-273.8, 0.24, 258.0);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 0.14, 64), new THREE.MeshStandardMaterial({ color: '#cfc4ad', roughness: 0.9 }));
  inner.position.set(-273.8, 0.32, 258.0);
  for (const m of [disc, inner]) {
    m.receiveShadow = true;
    group.add(m);
  }

  return group;
}

// =============================================================================
// STREET FURNITURE (real positions) & COURTYARD GARDENS
// =============================================================================

/** Pool of light under a lamp. */
function createLampPoolTexture(): THREE.CanvasTexture {
  const S = 128;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  for (const [at, a] of [[0, 1], [0.25, 0.86], [0.5, 0.5], [0.75, 0.18], [0.92, 0.03], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  return smooth(c, false);
}

/** Both the furniture worker and the walk map omit furniture at the same sites. */
export function furnitureSpace(houseAt: (x: number, z: number) => boolean, clearings: Array<{ x: number; z: number; r: number }>) {
  // off the monuments, and the pond in the Burggarten
  const blocked = [...clearings, { x: -309.9, z: 189.2, r: 16 }];
  return (x: number, z: number) => !blocked.some((c) => (x - c.x) ** 2 + (z - c.z) ** 2 < c.r * c.r) && !houseAt(x, z);
}

/** `houseAt`: whether a house stands there; `clearings`: what monuments need for themselves */
export async function buildFurniture(data: CityData, houseAt: (x: number, z: number) => boolean, clearings: Array<{ x: number; z: number; r: number }>): Promise<FurnitureResult> {
  const isClear = furnitureSpace(houseAt, clearings);
  const group = new THREE.Group();
  const lampGlobeMat = new THREE.MeshStandardMaterial({
    color: '#fff6de',
    emissive: new THREE.Color('#ffbe55'),
    emissiveIntensity: 0.15,
    roughness: 0.35,
  });
  const lampHaloMat = new THREE.MeshBasicMaterial({
    color: '#ffbe5c',
    map: createLampPoolTexture(),
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });

  // Real street furniture from OSM + Stadt Wien OGD (public/data/streetscape.json)
  const streetscape = getStreetscapeData();
  const props = streetscape && await buildStreetscape(streetscape, isClear, lampGlobeMat, lampHaloMat);
  if (props) group.add(props.group);

  // ---------------------------------------------------------------------------
  // 9. Courtyard bistro tables
  // ---------------------------------------------------------------------------
  if (data.courtyards?.length) {
    const bistroCoords: Array<{ x: number; z: number; ang: number }> = [];

    data.courtyards.forEach((cy, i) => {
      // Tuck 1-2 secret courtyard bistro tables in roomier Innenhöfe!
      if (cy.r >= 4.2) {
        const ang = i * 1.7;
        const dist = Math.min(cy.r * 0.55, 3.4);
        bistroCoords.push({ x: cy.x + Math.cos(ang) * dist, z: cy.z + Math.sin(ang) * dist, ang });
        if (cy.r >= 7.0) {
          bistroCoords.push({
            x: cy.x + Math.cos(ang + 2.4) * dist,
            z: cy.z + Math.sin(ang + 2.4) * dist,
            ang: ang + 2.4,
          });
        }
      }
    });

    buildTableFor(group, bistroCoords);
  }

  return { group, lampGlobeMat, lampHaloMat, seats: props?.seats ?? [], chairs: props?.chairs ?? [] };
}

// =============================================================================
// MAIN GROUND BUILDER
// =============================================================================

const FEATURED_PLAZA_STREETS = new Set([
  'graben',
  'stephansplatz',
  'stock-im-eisen-platz',
  'kohlmarkt',
  'neuer markt',
  'michaelerplatz',
  'franziskanerplatz',
  'kärntner straße',
]);

/** lower edge of the base: below the bed of the rivers where they are cut, with the ground as low as it gets there */
const FOOT = -47;

export async function buildGround(data: CityData, detail: RoadsDetail | null = null): Promise<THREE.Group> {
  const group = new THREE.Group();
  group.name = 'ground';
  const streets = detail ? await surveyed(detail, data) : null;
  // drawn as street surface, or left open for a landmark that brings its own ground: water, quays, pits
  const open = (detail?.features.rampHoles?.map(unflat) ?? LANDMARK_FILES.flatMap(([, f]) => f.cuts ?? [])).map((ring) => ({ ring, x0: Math.min(...ring.map((p) => p[0])), x1: Math.max(...ring.map((p) => p[0])), z0: Math.min(...ring.map((p) => p[1])), z1: Math.max(...ring.map((p) => p[1])) }));
  const dealt = (x: number, z: number) => !!streets?.covered(x, z) || open.some((o) => x > o.x0 && x < o.x1 && z > o.z0 && z < o.z1 && ptInPoly(x, z, o.ring));
  const covered = (pts: Pt2[], frac: number) => {
    if (!streets) return false;
    let n = 0,
      hit = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[Math.min(i + 1, pts.length - 1)];
      for (const t of [0, 0.5]) {
        n++;
        if (dealt(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) hit++;
      }
    }
    return hit >= n * frac;
  };

  // lawns already drawn as street surfaces: judged by their interior, their outline may run along a seam
  const coveredInside = (ring: Pt2[]) => {
    if (!streets) return false;
    const xs = ring.map((p) => p[0]);
    const zs = ring.map((p) => p[1]);
    const x0 = Math.min(...xs),
      z0 = Math.min(...zs);
    const dx = (Math.max(...xs) - x0) / 12,
      dz = (Math.max(...zs) - z0) / 12;
    let n = 0,
      hit = 0;
    for (let i = 0.5; i < 12; i++)
      for (let j = 0.5; j < 12; j++) {
        const x = x0 + dx * i,
          z = z0 + dz * j;
        if (!ptInPoly(x, z, ring)) continue;
        n++;
        if (dealt(x, z)) hit++;
      }
    return n > 0 && hit >= n * 0.9;
  };

  const plinthW = OUTLINE_BOX.x1 - OUTLINE_BOX.x0;
  const plinthD = OUTLINE_BOX.z1 - OUTLINE_BOX.z0;

  if (due()) await breath();
  // 1. Tactile miniature diorama plinth with cobblestone base
  const sideMat = new THREE.MeshStandardMaterial({ color: '#c4b49a', roughness: 0.92, side: THREE.DoubleSide });
  mark(sideMat, 'G_CLEAN', 'G_BASE');
  const plate = streets?.plate;
  const solid = (pos: number[], mat: THREE.Material, level: boolean) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.userData.level = level;
    group.add(mesh);
  };
  // beyond the outline, along a river, the upper edge goes with the banks as the river's model lifts them
  const lifts = (plate?.rivers ?? []).map((r) => liftOf(r.axis, r.edge));
  const street = (x: number, _y: number, z: number) => groundHeight(x, z);
  const fives = (f: number[], n: number) => Array.from({ length: (f.length - 1) / n }, (_, i) => f.slice(1 + i * n, 1 + (i + 1) * n));
  const closed = <T>(ring: T[]): T[] => [...ring, ring[0]];
  // At the district boundary the last bay can run underneath the ledge.
  // Return the plinth around the back of the hall, with a lid under the
  // ledge. Keep the surveyed outline at the street and close both jambs.
  const entrances = getStreetscapeData();
  const halls = entrances?.stairwells.map(s => approach(s, entrances.pavilions)) ?? [];
  for (const line of plate?.side ?? [[-1, ...closed(OUTLINE).flatMap(([x, z]) => [x, z, -0.02])]]) {
    const pos: number[] = [];
    const lift = lifts[line[0]];
    fives(line, 3).forEach(([bx, bz, yb], i, all) => {
      if (!i) return;
      const [ax, az, ya] = all[i - 1];
      const [a, b] = lift ? [ya + lift(ax, ya, az), yb + lift(bx, yb, bz)] : [ya, yb];
      const wall = ([x,z]: Pt2, [u,v]: Pt2, y = a, h = b) =>
        pos.push(x, FOOT, z, x, y, z, u, h, v, x, FOOT, z, u, h, v, u, FOOT, v);
      if (!lift) for (const {last, end} of halls) {
        const [p, q] = last.local(ax, az), [r, s] = last.local(bx, bz);
        const half = last.width / 2 + .16;
        if (Math.max(p,r) < last.length || Math.min(p,r) > end + .3 || Math.abs(q-s) < 1e-6) continue;
        const lo = Math.max(0, (Math.sign(q-s)*half-q)/(s-q));
        const hi = Math.min(1, (-Math.sign(q-s)*half-q)/(s-q));
        const along = (t: number) => p + (r-p)*t;
        if (lo >= hi || Math.min(along(lo),along(hi)) < last.length || Math.max(along(lo),along(hi)) > end + .3) continue;
        const left = q+(s-q)*lo, right = q+(s-q)*hi;
        const A = last.point(along(lo),left), B = last.point(along(hi),right);
        const C = last.point(end+.3,right), D = last.point(end+.3,left);
        if (lo > 0) { wall([ax,az], A); wall(A,D); }
        wall(D,C);
        if (hi < 1) { wall(C,B); wall(B,[bx,bz]); }
        const lid = ([x,z]: Pt2) => [x,a,z];
        pos.push(...lid(A),...lid(B),...lid(C),...lid(A),...lid(C),...lid(D));
        return;
      }
      wall([ax,az], [bx,bz]);
    });
    // drape() raises what goes with the streets
    solid(pos, sideMat, !!lift);
  }
  {
    const pos: number[] = [];
    const uv: number[] = [];
    for (const [outer, ...holes] of plate?.sheet ?? [[OUTLINE.flat()]]) {
      const flat = [outer, ...holes].flat();
      const starts: number[] = [];
      let n = outer.length / 2;
      for (const h of holes) {
        starts.push(n);
        n += h.length / 2;
      }
      const idx = earcut(flat, starts, 2);
      for (let i = 0; i < idx.length; i += 3) {
        const [i0, a, b] = [idx[i], idx[i + 1], idx[i + 2]];
        const ny = (flat[a * 2 + 1] - flat[i0 * 2 + 1]) * (flat[b * 2] - flat[i0 * 2]) - (flat[a * 2] - flat[i0 * 2]) * (flat[b * 2 + 1] - flat[i0 * 2 + 1]);
        for (const k of ny < 0 ? [i0, b, a] : [i0, a, b]) {
          pos.push(flat[k * 2], -0.02, flat[k * 2 + 1]);
          uv.push(flat[k * 2] / plinthW + 0.5, 0.5 - flat[k * 2 + 1] / plinthD);
        }
      }
    }
    group.add(makeFlatMesh(pos, uv, '#8d8880', 0.94));
  }

  // the ledge round it all, level from its inner to its outer edge
  const rimMat = new THREE.MeshStandardMaterial({ color: '#b5a387', roughness: 0.9, side: THREE.DoubleSide });
  mark(rimMat, 'G_CLEAN', 'G_BASE');
  const wide = outlineAt(6);
  for (const line of plate?.rim ?? [[-1, ...closed(OUTLINE.map(([x, z], i) => [x, z, ...wide[i], -1.52])).flat()]]) {
    const pos: number[] = [];
    const lift = lifts[line[0]] ?? street;
    const rows = fives(line, 5).flatMap((b, i, all) => {
      const a = all[i - 1];
      const n = a ? Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4) || 1 : 1;
      return Array.from({ length: n }, (_, k) => (a ? b.map((v, c) => a[c] + ((v - a[c]) * (k + 1)) / n) : b));
    }).map(([x, z, u, v, y]) => [x, z, u, v, y + lift(x, y + 1.5, z)]);
    rows.slice(1).forEach(([bx, bz, bu, bv, b], i) => {
      const [ax, az, au, av, a] = rows[i];
      pos.push(ax, a, az, au, a, av, bu, b, bv, ax, a, az, bu, b, bv, bx, b, bz);
      pos.push(au, FOOT - 1, av, bu, FOOT - 1, bv, bu, b, bv, au, FOOT - 1, av, bu, b, bv, au, a, av);
    });
    solid(pos, rimMat, true);
  }

  if (due()) await breath();
  const firstOverlay = group.children.length;
  // 2. Parks and lawns
  const lawn = shared(grassTex);
  const parkPos: number[] = [],
    parkUv: number[] = [];
  const grassPos: number[] = [],
    grassUv: number[] = [];
  for (const p of data.parks as AreaRecord[]) {
    if (covered(p.outer, 0.9) || coveredInside(p.outer)) continue;
    if (p.kind === 'grass') {
      addPolygonMesh(grassPos, grassUv, p.outer, 0.16, lawn.metres);
    } else {
      addPolygonMesh(parkPos, parkUv, p.outer, 0.1, lawn.metres);
    }
  }
  const parks = [parkPos.length && makeFlatMesh(parkPos, parkUv, '#f0f5e4', 0.93, 0, lawn.tex), grassPos.length && makeFlatMesh(grassPos, grassUv, '#e6eed8', 0.93, 0, lawn.tex)].filter((m) => !!m);
  for (const m of parks) mark(m.material as THREE.Material, 'G_LAWN');
  if (parks.length) group.add(...parks);

  if (due()) await breath();
  // 3. Squares
  const plazaPos: number[] = [],
    plazaUv: number[] = [];
  for (const pl of data.plazas as AreaRecord[]) {
    if (covered(pl.outer, 0.5)) continue;
    addPolygonMesh(plazaPos, plazaUv, pl.outer, 0.182, 1);
  }

  if (due()) await breath();
  // 5. Streets that the surveyed surfaces leave out
  const curbPos: number[] = [],
    curbUv: number[] = [];
  const majorRoadPos: number[] = [],
    majorRoadUv: number[] = [];
  const minorRoadPos: number[] = [],
    minorRoadUv: number[] = [];
  const featuredPedPos: number[] = [],
    featuredPedUv: number[] = [];
  const alleyPedPos: number[] = [],
    alleyPedUv: number[] = [];
  const cyclePos: number[] = [],
    cycleUv: number[] = [];

  const inBounds = (pts: Pt2[]) => pts.every(([x, z]) => edgeDepth(x, z) >= 12);

  for (const r of data.roads as RoadRecord[]) {
    if (!inBounds(r.pts) || gardenWay(r) || covered(r.pts, 0.6)) continue;
    // around Schiller everything is one surface; the ways across it are only on the map
    if (r.kind === 'footway' && r.pts.every(([x, z]) => Math.hypot(x + 327, z - 443) < 38) && r.pts.some(([x, z]) => Math.hypot(x + 327, z - 443) < 22)) continue;
    const lname = (r.name || '').toLowerCase();

    if (r.kind === 'primary' || r.kind === 'secondary') {
      addRibbon(curbPos, curbUv, r.pts, r.width + 3.4, 0.15, 10.0);
      addRibbon(majorRoadPos, majorRoadUv, r.pts, r.width, 0.205, 1);
    } else if (r.kind === 'cycleway') {
      addRibbon(cyclePos, cycleUv, r.pts, Math.max(2.2, r.width), 0.195, 1);
    } else if (r.kind === 'pedestrian' && FEATURED_PLAZA_STREETS.has(lname)) {
      addRibbon(featuredPedPos, featuredPedUv, r.pts, Math.max(r.width + 2.2, 9.5), 0.186, 1);
    } else if (r.kind === 'pedestrian' || r.kind === 'footway' || r.kind === 'path') {
      walkStroke(r.pts, r.width, (ring) => {
        const pts: Pt2[] = [];
        for (let i = 0; i < ring.length; i += 2) pts.push([ring[i], ring[i + 1]]);
        addPolygonMesh(alleyPedPos, alleyPedUv, pts, 0.184, 1);
      });
    } else {
      addRibbon(minorRoadPos, minorRoadUv, r.pts, r.width, 0.19, 10.0);
    }
  }

  if (curbPos.length) group.add(makeFlatMesh(curbPos, curbUv, '#dfd5c3', 0.9));
  if (plazaPos.length) group.add(laid(plazaPos, plazaUv, 'granite'));
  if (featuredPedPos.length) group.add(laid(featuredPedPos, featuredPedUv, 'granite'));
  if (alleyPedPos.length) group.add(laid(alleyPedPos, alleyPedUv, 'smallsett'));
  if (minorRoadPos.length) group.add(makeFlatMesh(minorRoadPos, minorRoadUv, '#c8c0b2', 0.9));
  if (cyclePos.length) group.add(paved(cyclePos, cycleUv, bikeGreenTex));
  if (majorRoadPos.length) group.add(laid(majorRoadPos, majorRoadUv, 'asphalt'));

  if (due()) await breath();
  // The surveyed streets already contain the cuts. The fallback ribbons
  // and plazas are drawn separately and can still cross an open shaft.
  if (plate) for (const mesh of group.children.slice(firstOverlay)) cutDetails(mesh);

  // 6. Steel Ringstraße tram rails + track bed
  const railBedPos: number[] = [],
    railBedUv: number[] = [];
  const railPos: number[] = [],
    railUv: number[] = [];
  for (const line of streets ? [] : data.tramLines) {
    addRibbon(railBedPos, railBedUv, line, 2.2, 0.23, 10.0);
    addRibbon(railPos, railUv, line, 1.35, 0.27, 10.0);
  }
  if (railBedPos.length) group.add(makeFlatMesh(railBedPos, railBedUv, '#958e83', 0.85));
  if (railPos.length) group.add(makeFlatMesh(railPos, railUv, '#6e6a64', 0.48, 0.45));

  if (due()) await breath();
  // 8. Burggarten red-flower treble clef and flower parterres
  group.add(buildBurggartenHighlights());
  return group;
}
