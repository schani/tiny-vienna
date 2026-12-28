import * as THREE from 'three';
import { breath, due } from '../render/breath';
import earcut from 'earcut';
import type { AreaRecord, BuildingRecord, CityData, Pt2, RoadRecord } from '../types';
import { edgeDepth, OUTLINE, OUTLINE_BOX, outlineAt } from '../outline';
import { setShapes } from '../render/detail';
import { CLOSE, instanced, type Xf } from './kit';
import { buildStreetscape, buildTableFor, getStreetscapeData, type StreetscapeResult } from './streetscape';
import type { FlowerBeds } from './flowerbeds';
import { buildStreets, type RoadsDetail } from './streets';
import { bikeGreenTex, grassTex, gravelTex, shared, smooth, type SurfaceTex } from './streetTextures';
import { pavingMaterial } from './paving';
import { bush, plantMat } from './trees';

export interface GroundBuildResult {
  group: THREE.Group;
  lampGlobeMat: THREE.MeshStandardMaterial;
  lampHaloMat: THREE.MeshBasicMaterial;
  seats: StreetscapeResult['seats'];
  chairs: StreetscapeResult['chairs'];
  beds?: FlowerBeds;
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

interface BuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  outer: Pt2[];
  holes: Pt2[][];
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

function buildClearanceTester(
  buildings: BuildingRecord[],
  blockedCircles: Array<{ x: number; z: number; r: number }>
): (x: number, z: number) => boolean {
  const colliders: BuildingCollider[] = [];
  for (const b of buildings) {
    if (b.h < 1.0 || b.outer.length < 3) continue;
    let minX = Infinity,
      maxX = -Infinity,
      minZ = Infinity,
      maxZ = -Infinity;
    for (const [px, pz] of b.outer) {
      if (px < minX) minX = px;
      if (px > maxX) maxX = px;
      if (pz < minZ) minZ = pz;
      if (pz > maxZ) maxZ = pz;
    }
    colliders.push({ minX, maxX, minZ, maxZ, outer: b.outer, holes: b.holes || [] });
  }

  return (x: number, z: number): boolean => {
    for (const c of blockedCircles) {
      const dx = x - c.x;
      const dz = z - c.z;
      if (dx * dx + dz * dz < c.r * c.r) return false;
    }
    for (const col of colliders) {
      if (x < col.minX || x > col.maxX || z < col.minZ || z > col.maxZ) continue;
      if (ptInPoly(x, z, col.outer)) {
        const inHole = col.holes.some((h) => ptInPoly(x, z, h));
        if (!inHole) return false;
      }
    }
    return true;
  };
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
    const curve = new THREE.CatmullRomCurve3(
      [
        [-1.0, 0.9], [-0.5, 0.1], [0.4, 0.15], [0.8, 1.1], [0.55, 2.6], [0.1, 5.0], [-0.3, 7.4], [-0.05, 9.2], [0.6, 10.1],
        [1.1, 9.2], [0.9, 7.9], [0.0, 6.5], [-1.4, 5.3], [-1.95, 3.9], [-1.25, 2.5], [0.25, 2.0], [1.65, 2.7], [1.9, 3.8],
        [1.1, 4.8], [-0.05, 4.6], [-0.55, 3.7], [0.0, 3.1],
      ].map(([x, y]) => new THREE.Vector3(x * 1.55, 0, 25 - y * 1.55))
    );
    const steps = 230;
    const beds: Xf[][] = [[], []];
    let fi = 0;
    const plant = (x: number, z: number) => {
      const j = Math.sin(fi * 12.9898) * 0.5;
      beds[fi++ % 2].push([x + j * 0.08, 0.1, z - j * 0.08, fi, 0.22 * (1 + j * 0.4)]);
    };
    for (let i = 0; i < steps; i++) {
      const pt = curve.getPointAt(i / (steps - 1));
      const tan = curve.getTangentAt(i / (steps - 1));
      for (const o of [-0.24, 0, 0.24]) plant(pt.x - tan.z * o, pt.z + tan.x * o);
    }
    for (let i = 0; i < 24; i++) plant(-1.35 + Math.sin(i * 2.4) * Math.sqrt(i) * 0.1, 23.3 + Math.cos(i * 2.4) * Math.sqrt(i) * 0.1);
    ['#d93535', '#c22a2e'].forEach((red, i) => {
      const im = instanced(mg, bush('ovate', red, 61 + i, 22, 1.1), plantMat(), beds[i], false)!;
      setShapes(im, im.geometry, bush('ovate', red, 61 + i, 5, 1.8), CLOSE);
    });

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

async function buildStreetFurniture(
  data: CityData,
  isClear: (x: number, z: number) => boolean
): Promise<GroundBuildResult> {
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

function isParkWalkway(pts: Pt2[]): boolean {
  let sx = 0,
    sz = 0;
  for (const [x, z] of pts) {
    sx += x;
    sz += z;
  }
  const cx = sx / pts.length;
  const cz = sz / pts.length;
  // Burggarten & Schillerpark lawns
  const inBurggarten = cx < -176 && cx > -448 && cz > 86 && cz < 296;
  const inSchillerpark = cx < -260 && cx > -400 && cz > 395 && cz < 490;
  return inBurggarten || inSchillerpark;
}

export async function buildGround(
  data: CityData,
  statueClearings: Array<{ x: number; z: number; r: number }> = [],
  detail: RoadsDetail | null = null
): Promise<GroundBuildResult> {
  const group = new THREE.Group();
  group.name = 'ground';
  const streets = detail ? await buildStreets(detail, data) : null;
  if (streets) group.add(streets.group);
  const covered = (pts: Pt2[], frac: number) => {
    if (!streets) return false;
    let n = 0,
      hit = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[Math.min(i + 1, pts.length - 1)];
      for (const t of [0, 0.5]) {
        n++;
        if (streets.covered(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) hit++;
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
        if (streets.covered(x, z)) hit++;
      }
    return n > 0 && hit >= n * 0.9;
  };

  const plinthW = OUTLINE_BOX.x1 - OUTLINE_BOX.x0;
  const plinthD = OUTLINE_BOX.z1 - OUTLINE_BOX.z0;

  if (due()) await breath();
  // 1. Tactile miniature diorama plinth with cobblestone base
  const sideMat = new THREE.MeshStandardMaterial({ color: '#c4b49a', roughness: 0.92 });
  const pits = streets?.pits ?? [];
  // vertical faces along a ring from y1 down to y0
  const skirt = (ring: Pt2[], y0: number, y1: number, mat: THREE.Material) => {
    const pos: number[] = [];
    ring.forEach(([ax, az], i) => {
      const [bx, bz] = ring[(i + 1) % ring.length];
      pos.push(ax, y0, az, ax, y1, az, bx, y1, bz, ax, y0, az, bx, y1, bz, bx, y0, bz);
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  };
  const plinth = skirt(OUTLINE, -24, -0.02, sideMat);
  plinth.receiveShadow = true;
  group.add(plinth);
  {
    const flat: number[] = [];
    const holes: number[] = [];
    for (const [x, z] of OUTLINE) flat.push(x, z);
    for (const pit of pits) {
      holes.push(flat.length / 2);
      for (const [x, z] of pit) flat.push(x, z);
    }
    const idx = earcut(flat, holes, 2);
    const pos: number[] = [];
    const uv: number[] = [];
    for (let i = 0; i < idx.length; i += 3) {
      let i0 = idx[i],
        i1 = idx[i + 1],
        i2 = idx[i + 2];
      const ny =
        (flat[i1 * 2 + 1] - flat[i0 * 2 + 1]) * (flat[i2 * 2] - flat[i0 * 2]) -
        (flat[i1 * 2] - flat[i0 * 2]) * (flat[i2 * 2 + 1] - flat[i0 * 2 + 1]);
      if (ny < 0) [i1, i2] = [i2, i1];
      for (const k of [i0, i1, i2]) {
        pos.push(flat[k * 2], -0.02, flat[k * 2 + 1]);
        uv.push(flat[k * 2] / plinthW + 0.5, 0.5 - flat[k * 2 + 1] / plinthD);
      }
    }
    group.add(makeFlatMesh(pos, uv, '#8d8880', 0.94));
  }

  const rimMat = new THREE.MeshStandardMaterial({ color: '#b5a387', roughness: 0.9 });
  const rimRing = outlineAt(6);
  group.add(skirt(rimRing, -27.5, -1.5, rimMat));
  const ledge = new THREE.Shape(rimRing.map(([x, z]) => new THREE.Vector2(x, -z)));
  ledge.holes.push(new THREE.Path(OUTLINE.map(([x, z]) => new THREE.Vector2(x, -z))));
  const ledgeMesh = new THREE.Mesh(new THREE.ShapeGeometry(ledge), rimMat);
  ledgeMesh.rotation.x = -Math.PI / 2;
  ledgeMesh.position.y = -1.5;
  group.add(ledgeMesh);

  if (due()) await breath();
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
  if (parkPos.length) group.add(makeFlatMesh(parkPos, parkUv, '#f0f5e4', 0.93, 0, lawn.tex));
  if (grassPos.length) group.add(makeFlatMesh(grassPos, grassUv, '#e6eed8', 0.93, 0, lawn.tex));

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
  const parkGravelPos: number[] = [],
    parkGravelUv: number[] = [];
  const cyclePos: number[] = [],
    cycleUv: number[] = [];

  const inBounds = (pts: Pt2[]) => pts.every(([x, z]) => edgeDepth(x, z) >= 12);

  for (const r of data.roads as RoadRecord[]) {
    if (!inBounds(r.pts) || covered(r.pts, 0.6)) continue;
    // around Schiller everything is one surface; the ways across it are only on the map
    if (r.kind === 'footway' && r.pts.every(([x, z]) => Math.hypot(x + 327, z - 443) < 38) && r.pts.some(([x, z]) => Math.hypot(x + 327, z - 443) < 22)) continue;
    const lname = (r.name || '').toLowerCase();

    if (r.kind === 'primary' || r.kind === 'secondary') {
      addRibbon(curbPos, curbUv, r.pts, r.width + 3.4, 0.15, 10.0);
      addRibbon(majorRoadPos, majorRoadUv, r.pts, r.width, 0.205, 1);
    } else if (r.kind === 'cycleway') {
      addRibbon(cyclePos, cycleUv, r.pts, Math.max(2.2, r.width), 0.195, 1);
    } else if ((r.kind === 'footway' || r.kind === 'path') && isParkWalkway(r.pts)) {
      addRibbon(parkGravelPos, parkGravelUv, r.pts, Math.max(2.8, r.width), 0.19, 1);
    } else if (r.kind === 'pedestrian' && FEATURED_PLAZA_STREETS.has(lname)) {
      addRibbon(featuredPedPos, featuredPedUv, r.pts, Math.max(r.width + 2.2, 9.5), 0.186, 1);
    } else if (r.kind === 'pedestrian' || r.kind === 'footway' || r.kind === 'path') {
      addRibbon(alleyPedPos, alleyPedUv, r.pts, r.width, 0.184, 1);
    } else {
      addRibbon(minorRoadPos, minorRoadUv, r.pts, r.width, 0.19, 10.0);
    }
  }

  if (curbPos.length) group.add(makeFlatMesh(curbPos, curbUv, '#dfd5c3', 0.9));
  if (plazaPos.length) group.add(laid(plazaPos, plazaUv, 'granite'));
  if (featuredPedPos.length) group.add(laid(featuredPedPos, featuredPedUv, 'granite'));
  if (alleyPedPos.length) group.add(laid(alleyPedPos, alleyPedUv, 'smallsett'));
  if (parkGravelPos.length) group.add(paved(parkGravelPos, parkGravelUv, gravelTex));
  if (minorRoadPos.length) group.add(makeFlatMesh(minorRoadPos, minorRoadUv, '#c8c0b2', 0.9));
  if (cyclePos.length) group.add(paved(cyclePos, cycleUv, bikeGreenTex));
  if (majorRoadPos.length) group.add(laid(majorRoadPos, majorRoadUv, 'asphalt'));

  if (due()) await breath();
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
  // 7. Keep street furniture off monuments and the pond
  const blockedCircles: Array<{ x: number; z: number; r: number }> = [
    ...statueClearings,
    { x: -309.9, z: 189.2, r: 16 }, // Burggarten pond
  ];

  if (due()) await breath();
  // 8. Burggarten red-flower treble clef and flower parterres
  group.add(buildBurggartenHighlights());

  if (due()) await breath();
  // 11. Rich Viennese Street Furniture & Micro-Props (collision-verified!)
  const isClear = buildClearanceTester(data.buildings, blockedCircles);
  const { group: furnitureGroup, lampGlobeMat, lampHaloMat, seats, chairs } = await buildStreetFurniture(data, isClear);
  group.add(furnitureGroup);

  return { group, lampGlobeMat, lampHaloMat, seats, chairs, beds: streets?.beds };
}
