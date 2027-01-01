import { rock } from '../wallStone';
import * as THREE from 'three';
import earcut from 'earcut';
import type { BuildingRecord, CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins } from './iconicKit';
import { operaLeaves, operaShaft, operaVault, arcadeStrip, arcMould, ashlar, balusters, bracket, copper, dropBuried, frond, glazing, lettering, loggiaWall, louvres, paneArch, panePlane, reliefDisc, reliefPlane, reliefs, ringStrip, shopWindow, slab, turned, type Slot } from './operaDetail';
import { buildOperaNeighbours } from './operaNeighbours';

// ============================================================================
// POLYGON GEOMETRY HELPERS (watertight outward-normal extrusion from OSM data)
// ============================================================================

function signedAreaXZ(ring: Pt2[]): number {
  let a = 0;
  for (let i = 0; i < ring.length; i++) {
    const [x1, z1] = ring[i];
    const [x2, z2] = ring[(i + 1) % ring.length];
    a += x1 * z2 - x2 * z1;
  }
  return a * 0.5;
}

function ensureWinding(ring: Pt2[], clockwise: boolean): Pt2[] {
  const isCW = signedAreaXZ(ring) > 0;
  return isCW === clockwise ? ring : [...ring].reverse();
}

interface PolyAcc {
  pos: number[];
  norm: number[];
  uv: number[];
}

function createAcc(): PolyAcc {
  return { pos: [], norm: [], uv: [] };
}

function pushTri(
  acc: PolyAcc,
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  uvA: [number, number],
  uvB: [number, number],
  uvC: [number, number]
) {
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
  acc.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  acc.norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
  acc.uv.push(uvA[0], uvA[1], uvB[0], uvB[1], uvC[0], uvC[1]);
}

function pushUpwardTri(
  acc: PolyAcc,
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  uvA: [number, number],
  uvB: [number, number],
  uvC: [number, number]
) {
  const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
  if (ny >= 0) {
    pushTri(acc, a, b, c, uvA, uvB, uvC);
  } else {
    pushTri(acc, a, c, b, uvA, uvC, uvB);
  }
}

function accToMesh(acc: PolyAcc, mat: THREE.Material, castShadow = true): THREE.Mesh {
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(acc.pos, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(acc.norm, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(acc.uv, 2));
  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

function addFlatPolyToAcc(
  acc: PolyAcc,
  outerCW: Pt2[],
  holesCCW: Pt2[][],
  y: number,
  uvScale = 1
) {
  const flat: number[] = [];
  const holeIndices: number[] = [];
  for (const [x, z] of outerCW) flat.push(x, z);
  for (const h of holesCCW) {
    holeIndices.push(flat.length / 2);
    for (const [x, z] of h) flat.push(x, z);
  }
  const indices = earcut(flat, holeIndices.length ? holeIndices : undefined, 2);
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
    pushUpwardTri(
      acc,
      [x0, y, z0],
      [x1, y, z1],
      [x2, y, z2],
      [x0 / uvScale, z0 / uvScale],
      [x1 / uvScale, z1 / uvScale],
      [x2 / uvScale, z2 / uvScale]
    );
  }
}

/**
 * Clean triangular prism pediment (NO rotated-cone skew bug!).
 * Base width along local X, height along local Y, depth along local Z.
 */
function createTriangularPediment(
  width: number,
  height: number,
  depth: number,
  mat: THREE.Material
): THREE.Mesh {
  const hw = width * 0.5;
  const hd = depth * 0.5;
  const acc = createAcc();
  // Front triangle (+Z)
  pushTri(acc, [-hw, 0, hd], [hw, 0, hd], [0, height, hd], [0, 0], [1, 0], [0.5, 1]);
  // Back triangle (-Z)
  pushTri(acc, [hw, 0, -hd], [-hw, 0, -hd], [0, height, -hd], [0, 0], [1, 0], [0.5, 1]);
  // Left roof slope
  pushTri(acc, [-hw, 0, -hd], [-hw, 0, hd], [0, height, hd], [0, 0], [1, 0], [1, 1]);
  pushTri(acc, [-hw, 0, -hd], [0, height, hd], [0, height, -hd], [0, 0], [1, 1], [0, 1]);
  // Right roof slope
  pushTri(acc, [hw, 0, hd], [hw, 0, -hd], [0, height, -hd], [0, 0], [1, 0], [1, 1]);
  pushTri(acc, [hw, 0, hd], [0, height, -hd], [0, height, hd], [0, 0], [1, 1], [0, 1]);
  return accToMesh(acc, mat);
}

// ============================================================================
// WIENER STAATSOPER CURVED BARREL-VAULT & HIPPED COPPER ROOFS + STATUES
// ============================================================================

/**
 * Staatsoper main roof: copper slopes that bow up from the eaves on all four sides to a flat
 * rectangular crown, hipped at the corners, with raised ribs every 5.2 m (opera-ortho.png, opera-dach.jpg).
 */
function createBowedHipRoof(opts: {
  w: number;
  d: number;
  yBase: number;
  roofH: number;
  insetX: number;
  insetZ: number;
  copperMat: THREE.Material;
  ribMat: THREE.Material;
}): THREE.Group {
  const { w, d, yBase, roofH, insetX, insetZ, copperMat, ribMat } = opts;
  const g = new THREE.Group();
  const segs = 14;
  let rise = 0;
  const at = (i: number, lift = 0) => {
    const t = i / segs;
    return { hx: w / 2 - insetX * t, hz: d / 2 - insetZ * t, y: yBase + roofH * Math.sin((t * Math.PI) / 2) + lift };
  };
  const acc = createAcc();
  const ribs = createAcc();
  const quad = (
    to: PolyAcc,
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    e: [number, number, number],
    k: 0 | 2,
    v0: number,
    v1: number
  ) => {
    pushUpwardTri(to, a, b, c, [a[k], v0], [b[k], v0], [c[k], v1]);
    pushUpwardTri(to, a, c, e, [a[k], v0], [c[k], v1], [e[k], v1]);
  };
  for (let i = 0; i < segs; i++) {
    const p = at(i);
    const q = at(i + 1);
    const [v0, v1] = [rise, (rise += Math.hypot(p.hx - q.hx, q.y - p.y))];
    for (const sd of [-1, 1]) {
      quad(acc, [sd * p.hx, p.y, -p.hz], [sd * p.hx, p.y, p.hz], [sd * q.hx, q.y, q.hz], [sd * q.hx, q.y, -q.hz], 2, v0, v1);
      quad(acc, [-p.hx, p.y, sd * p.hz], [p.hx, p.y, sd * p.hz], [q.hx, q.y, sd * q.hz], [-q.hx, q.y, sd * q.hz], 0, v0, v1);
      const pr = at(i, 0.1);
      const qr = at(i + 1, 0.1);
      const reach = d / 2 - insetZ;
      for (let z = -reach; z <= reach + 0.1; z += (2 * reach) / Math.round((2 * reach) / 5.2)) {
        quad(ribs, [sd * pr.hx, pr.y, z - 0.14], [sd * pr.hx, pr.y, z + 0.14], [sd * qr.hx, qr.y, z + 0.14], [sd * qr.hx, qr.y, z - 0.14], 2, v0, v1);
      }
      for (const x of [-6.6, -2.4, 2.4, 6.6]) {
        quad(ribs, [x - 0.14, pr.y, sd * pr.hz], [x + 0.14, pr.y, sd * pr.hz], [x + 0.14, qr.y, sd * qr.hz], [x - 0.14, qr.y, sd * qr.hz], 0, v0, v1);
      }
      for (const se of [-1, 1]) {
        quad(ribs, [sd * pr.hx, pr.y, se * (pr.hz - 0.4)], [sd * (pr.hx - 0.4), pr.y, se * pr.hz], [sd * (qr.hx - 0.4), qr.y, se * qr.hz], [sd * qr.hx, qr.y, se * (qr.hz - 0.4)], 0, v0, v1);
      }
    }
  }
  g.add(accToMesh(acc, copperMat), accToMesh(ribs, ribMat));
  return g;
}

/**
 * Clean hipped pale-copper roof for Staatsoper side wings & pavilions (matches ortho_all5.jpg!).
 */
function createHippedCopperRoof(opts: {
  w: number;
  d: number;
  yBase: number;
  roofH: number;
  copperMat: THREE.Material;
  ribMat: THREE.Material;
  insetX?: number;
  insetZ?: number;
}): THREE.Group {
  const { w, d, yBase, roofH, copperMat, ribMat } = opts;
  const g = new THREE.Group();
  const hw = w * 0.5 + 0.25;
  const hd = d * 0.5 + 0.25;
  const ix = Math.min(hw - 0.8, opts.insetX ?? Math.min(hw, hd) * 0.45);
  const iz = Math.min(hd - 0.8, opts.insetZ ?? Math.min(hw, hd) * 0.45);

  const p0: Pt2[] = [
    [-hw, -hd],
    [hw, -hd],
    [hw, hd],
    [-hw, hd],
  ];
  const p1: Pt2[] = [
    [-(hw - ix), -(hd - iz)],
    [hw - ix, -(hd - iz)],
    [hw - ix, hd - iz],
    [-(hw - ix), hd - iz],
  ];

  const acc = createAcc();
  const yTop = yBase + roofH;
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const k = i % 2;
    const slope = Math.hypot(p1[i][1 - k] - p0[i][1 - k], roofH);
    pushUpwardTri(
      acc,
      [p0[i][0], yBase, p0[i][1]],
      [p0[j][0], yBase, p0[j][1]],
      [p1[j][0], yTop, p1[j][1]],
      [p0[i][k], 0],
      [p0[j][k], 0],
      [p1[j][k], slope]
    );
    pushUpwardTri(
      acc,
      [p0[i][0], yBase, p0[i][1]],
      [p1[j][0], yTop, p1[j][1]],
      [p1[i][0], yTop, p1[i][1]],
      [p0[i][k], 0],
      [p1[j][k], slope],
      [p1[i][k], slope]
    );
  }
  addFlatPolyToAcc(acc, p1, [], yTop);
  g.add(accToMesh(acc, copperMat));

  // Subtle flat copper deck trim border
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry((hw - ix) * 2 + 0.3, 0.3, (hd - iz) * 2 + 0.3),
    ribMat
  );
  cap.position.y = yTop + 0.08;
  g.add(cap);
  return g;
}

// ============================================================================
// MAIN HERO MODULE BUILDER
// ============================================================================

export function buildStaatsoperAndAlbertina(data: CityData): HeroModuleResult {
  const group = new THREE.Group();
  group.name = 'hero-staatsoper-and-albertina';

  const emissiveMaterials: THREE.MeshStandardMaterial[] = [];
  const warmAccentMats: THREE.MeshStandardMaterial[] = [];

  // --------------------------------------------------------------------------
  // Shared materials
  // --------------------------------------------------------------------------

  const copperMap = copper();

  const darkRecessMat = new THREE.MeshStandardMaterial({ color: '#23201e', roughness: 0.92 });
  const darkWoodDoorMat = new THREE.MeshStandardMaterial({ color: '#3b261d', roughness: 0.78 });
  const terraFrameMat = new THREE.MeshStandardMaterial({ color: '#6b362e', roughness: 0.78 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#282c32', roughness: 0.5, metalness: 0.55 });

  const operaCopperMat = new THREE.MeshStandardMaterial({ map: copperMap, color: '#94c4b1', roughness: 0.62, metalness: 0.08 });
  const operaDarkCopperMat = new THREE.MeshStandardMaterial({ color: '#5f8f7e', roughness: 0.6, metalness: 0.08 });

  const graniteMat = new THREE.MeshStandardMaterial({ color: '#c4beb2', roughness: 0.84 });
  const darkGraniteMat = new THREE.MeshStandardMaterial({ color: '#6b6760', roughness: 0.72 });
  for (const m of [graniteMat, darkGraniteMat]) m.defines = { ...m.defines, G_MINERAL: rock.granite };
  const darkGlassMat = new THREE.MeshStandardMaterial({
    color: '#2c3d47',
    roughness: 0.16,
    metalness: 0.24,
    transparent: true,
    opacity: 0.82,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#8fb8cb',
    roughness: 0.18,
    metalness: 0.15,
    transparent: true,
    opacity: 0.72,
  });

  const warmWindowGlowMat = new THREE.MeshStandardMaterial({
    color: '#ffe4a8',
    emissive: new THREE.Color('#ffba52'),
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  emissiveMaterials.push(warmWindowGlowMat);
  warmAccentMats.push(warmWindowGlowMat);

  const chandelierMat = new THREE.MeshStandardMaterial({
    color: '#fff1c4',
    emissive: new THREE.Color('#ffcb6b'),
    emissiveIntensity: 0.95,
    roughness: 0.2,
  });
  emissiveMaterials.push(chandelierMat);
  warmAccentMats.push(chandelierMat);

  // ==========================================================================
  // 1. WIENER STAATSOPER (Full photo-verified replacement of all 14 OSM parts!)
  //    Origin: (-61.69, 0, 304.50), Rotation: -18.5° (+Z = Opernring Front!)
  //    Verified against staatsoper.jpg & innere-stadt-ortho.jpg!
  // ==========================================================================
  {
    const opera = new THREE.Group();
    opera.name = 'wiener-staatsoper-hero';
    opera.position.set(-61.69, 0, 304.5);
    opera.rotation.y = THREE.MathUtils.degToRad(-18.5);

    const makeTexturedBlock = (
      w: number,
      h: number,
      d: number,
      mat: THREE.MeshStandardMaterial,
      uTile: number,
      vTile: number
    ) => {
      const geom = new THREE.BoxGeometry(w, h, d);
      const uv = geom.attributes.uv;
      const norm = geom.attributes.normal;
      for (let i = 0; i < uv.count; i++) {
        const nx = Math.abs(norm.getX(i));
        const ny = Math.abs(norm.getY(i));
        if (ny > 0.5) {
          uv.setXY(i, uv.getX(i) * (w / uTile), uv.getY(i) * (d / uTile));
        } else if (nx > 0.5) {
          uv.setXY(i, uv.getX(i) * (d / uTile), uv.getY(i) * (h / vTile));
        } else {
          uv.setXY(i, uv.getX(i) * (w / uTile), uv.getY(i) * (h / vTile));
        }
      }
      const mesh = new THREE.Mesh(geom, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    const addBox = (
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
      mat: THREE.Material,
      cast = true
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      m.castShadow = cast;
      m.receiveShadow = true;
      opera.add(m);
      return m;
    };

    const terraceMat = new THREE.MeshStandardMaterial({ color: '#94866f', roughness: 0.92 });
    const reliefMat = new THREE.MeshStandardMaterial({ map: reliefs(), roughness: 0.88 });
    const operaStoneMat = new THREE.MeshStandardMaterial({ color: '#b4a99a', roughness: 0.86 });
    const operaTrimMat = new THREE.MeshStandardMaterial({ color: '#c0b6a7', roughness: 0.82 });
    const ashlarMat = new THREE.MeshStandardMaterial({ map: ashlar(), roughness: 0.86 });
    const louvreMat = new THREE.MeshStandardMaterial({ map: louvres(), color: '#85433b', roughness: 0.8 });
    const operaGlassMat = new THREE.MeshStandardMaterial({
      map: glazing(),
      emissive: new THREE.Color('#ffb85a'),
      emissiveIntensity: 0,
      roughness: 0.35,
    });
    operaGlassMat.emissiveMap = operaGlassMat.map;
    const loggiaMat = new THREE.MeshStandardMaterial({ map: loggiaWall(), emissive: new THREE.Color('#c98a45'), emissiveIntensity: 0, roughness: 0.85 });
    loggiaMat.emissiveMap = loggiaMat.map;
    const vaultPaintMat = new THREE.MeshStandardMaterial({ color: '#a8895a', roughness: 0.9, side: THREE.BackSide });
    emissiveMaterials.push(operaGlassMat, loggiaMat);

    const solids: THREE.Mesh[] = [];
    const ashlarBox = (w: number, h: number, d: number, x: number, y: number, z: number) => {
      const m = makeTexturedBlock(w, h, d, ashlarMat, 1, 1);
      m.position.set(x, y, z);
      opera.add(m);
      solids.push(m);
    };

    const place = (geom: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, to: THREE.Object3D = opera) => {
      const m = new THREE.Mesh(geom, mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      to.add(m);
      return m;
    };

    /** Wall slab from x = -w/2..w/2, y = 0..h, z = 0..d pierced by round arches; y0 = 0 opens down to the ground. */
    const archWall = (w: number, h: number, d: number, arches: Array<{ x: number; y0: number; spring: number; r: number }>) => {
      const shape = new THREE.Shape();
      shape.moveTo(-w / 2, 0);
      // Mirrored entrances must still be traced from left to right.
      for (const a of arches.filter((q) => q.y0 <= 0).sort((a,b) => a.x-b.x)) {
        shape.lineTo(a.x - a.r, 0);
        shape.lineTo(a.x - a.r, a.spring);
        shape.absarc(a.x, a.spring, a.r, Math.PI, 0, true);
        shape.lineTo(a.x + a.r, 0);
      }
      shape.lineTo(w / 2, 0);
      shape.lineTo(w / 2, h);
      shape.lineTo(-w / 2, h);
      for (const a of arches.filter((q) => q.y0 > 0)) {
        const hole = new THREE.Path();
        hole.moveTo(a.x - a.r, a.y0);
        hole.lineTo(a.x + a.r, a.y0);
        hole.lineTo(a.x + a.r, a.spring);
        hole.absarc(a.x, a.spring, a.r, 0, Math.PI, false);
        shape.holes.push(hole);
      }
      return new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 14 });
    };

    /** Half-ring moulding over an arch, springing at y = 0. */
    const archivolt = (r: number, band: number, d: number) =>
      arcMould([[r + .012, -.018], [r, d * 0.7], [r + band * 0.5, d * 0.7], [r + band * 0.58, d * 1.1], [r + band, d * 0.3], [r + band, -.018]], 28);

    /** things narrower than `w` metres, left out from afar */
    const fine = (m: THREE.Mesh, w: number) => {
      m.userData.fine = w;
      return m;
    };

    /** Louvred light w × h, its middle at the origin. */
    const louvred = (w: number, h: number) => {
      const g = new THREE.PlaneGeometry(w, h);
      const uv = g.getAttribute('uv');
      for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i), uv.getY(i) * h);
      return g;
    };

    /** Stone balustrade between two points on one axis, standing on y. */
    const balustrade = (x0: number, z0: number, x1: number, z1: number, y: number, pier = 0.6, pitch = 4.6, arcade = false) => {
      const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      const len = Math.hypot(x1 - x0, z1 - z0);
      const cx = (x0 + x1) / 2;
      const cz = (z0 + z1) / 2;
      const bar = (l: number, h: number, t: number, off: number, yy: number, mat: THREE.Material) =>
        addBox(alongX ? l : t, h, alongX ? t : l, cx + (alongX ? off : 0), yy, cz + (alongX ? 0 : off), mat);
      bar(len, 0.2, 0.5, 0, y + 0.1, operaTrimMat);
      bar(len, 0.2, 0.55, 0, y + 1.0, operaTrimMat);
      const bays = Math.max(1, Math.round((len - pier) / pitch));
      const step = (len - pier) / bays;
      for (let i = 0; i <= bays; i++) {
        const at = -len / 2 + pier / 2 + i * step;
        bar(pier, 1.15, 0.62, at, y + 0.58, operaTrimMat);
        if (i === bays) break;
        const geo = arcade ? arcadeStrip(step - pier, 0.72, 0.22) : balusters(step - pier);
        const row = fine(place(geo, operaStoneMat, cx + (alongX ? at + step / 2 : 0), y + 0.2, cz + (alongX ? 0 : at + step / 2)), 0.17);
        if (!alongX) row.rotation.y = Math.PI / 2;
      }
    };

    /** Bracketed main cornice round a block, top surface at y; the back edge stays flush. */
    const cornice = (x0: number, x1: number, z0: number, z1: number, y: number) => {
      const layer = (out: number, h: number, top: number, mat: THREE.Material) =>
        addBox(x1 - x0 + out * 2, h, z1 - z0 + out, (x0 + x1) / 2, top - h / 2, (z0 + z1 + out) / 2, mat);
      layer(1.0, 0.3, y, operaTrimMat);
      layer(0.85, 0.22, y - 0.3, operaStoneMat);
      layer(0.12, 0.7, y - 0.52, operaStoneMat);
      layer(0.3, 0.16, y - 1.22, operaTrimMat);
      const nx = Math.round((x1 - x0) / 1.14);
      for (let i = 0; i <= nx; i++) fine(place(bracket(0.32, 0.72, 0.8), operaTrimMat, x0 + (i * (x1 - x0)) / nx, y - 0.5, z1 + 0.1), 0.3);
      const nz = Math.round((z1 - z0) / 1.14);
      for (let i = 0; i < nz; i++) {
        for (const s of [-1, 1]) fine(place(bracket(0.32, 0.72, 0.8), operaTrimMat, s < 0 ? x0 - 0.1 : x1 + 0.1, y - 0.5, z0 + ((i + 0.5) * (z1 - z0)) / nz), 0.3).rotation.y = (s * Math.PI) / 2;
      }
    };

    /** Round relief in a moulded ring, facing +Z of its parent. */
    let turn = 0;
    const medallion = (r: number, x: number, y: number, z: number, to: THREE.Object3D = opera, slot?: Slot) => {
      const small = r < 0.6;
      const [a, b] = [r * 0.8, r];
      place(arcMould([[a, 0.02], [a + (b - a) * 0.3, 0.11], [a + (b - a) * 0.7, 0.11], [b, 0]], small ? 18 : 28, 0, Math.PI * 2), operaTrimMat, x, y, z, to);
      place(reliefDisc(slot ?? (small ? 'bust' : (['dancer', 'piper', 'rider', 'bearer'] as const)[turn++ % 4]), a, small ? 18 : 28), reliefMat, x, y, z + 0.03, to);
    };

    const relief = (slot: Slot, w: number, h: number, x: number, y: number, z: number, ry = 0, crop = 1, to: THREE.Object3D = opera) => {
      const m = place(reliefPlane(slot, w, h, crop), reliefMat, x, y, z, to);
      m.rotation.y = ry;
      return m;
    };

    /** Piano nobile window bay: two red-framed lights under a lunette with a medallion or a pair of rosettes. */
    const windowBay = (x: number, y: number, z: number, ry: number, sx = 1, rosettes = false, to: THREE.Object3D = opera) => {
      const b = new THREE.Group();
      b.position.set(x, y, z);
      b.rotation.y = ry;
      b.scale.x = sx;
      to.add(b);
      place(archivolt(1.95, 0.35, 0.2), operaTrimMat, 0, 4.7, 0, b);
      place(arcMould([[1.6, 0.03], [1.66, 0.09], [1.72, 0.03]]), operaTrimMat, 0, 4.72, 0, b);
      if (rosettes) {
        for (const ox of [-0.85, 0.85]) medallion(0.62, ox, 5.45, 0.03, b, 'rosette');
        place(slab(0.16, 1.9, 0.2), operaTrimMat, 0, 5.6, 0.1, b);
      } else {
        place(reliefDisc('lunette', 1.6, 16, true), reliefMat, 0, 4.72, 0.03, b);
        medallion(0.84, 0, 5.52, 0.04, b);
      }
      const part = (w: number, h: number, d: number, px: number, py: number, mat: THREE.Material) => place(slab(w, h, d), mat, px, py, d / 2, b);
      part(4.5, 0.18, 0.4, 0, 4.61, operaTrimMat);
      part(4.4, 0.16, 0.26, 0, 4.44, operaTrimMat);
      part(4.3, 0.35, 0.4, 0, -0.1, operaTrimMat);
      for (const ox of [-1, 0, 1]) {
        part(0.35, 4.4, 0.24, ox * 1.75, 2.25, operaTrimMat);
        part(0.42, 0.14, 0.32, ox * 1.75, 3.08, operaTrimMat);
      }
      for (const ox of [-0.88, 0.88]) {
        part(1.4, 4.2, 0.07, ox, 2.25, terraFrameMat);
        place(panePlane('transom', 1.14, 0.98), operaGlassMat, ox, 3.72, 0.08, b);
        place(panePlane('casement', 1.14, 2.62), operaGlassMat, ox, 1.6, 0.08, b);
        part(1.5, 0.18, 0.2, ox, 3.08, operaTrimMat);
      }
    };

    /** Wall frame: local x along the wall, z out of it. */
    const frame = (x: number, z: number, ry: number) => {
      const f = new THREE.Group();
      f.position.set(x, 0, z);
      f.rotation.y = ry;
      opera.add(f);
      return f;
    };
    const boxOn = (f: THREE.Object3D, w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) =>
      place(z - d / 2 < 0.011 && z > 0 ? slab(w, h, d) : new THREE.BoxGeometry(w, h, d), mat, x, y, z, f);

    /** Round-headed panel standing on y = 0, h to the springing. */
    const roundTop = (w: number, h: number, d: number) => {
      const shape = new THREE.Shape();
      shape.moveTo(-w / 2, 0);
      shape.lineTo(w / 2, 0);
      shape.lineTo(w / 2, h);
      shape.absarc(0, h, w / 2, 0, Math.PI, false);
      return new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 12 });
    };

    const gateMat = new THREE.MeshStandardMaterial({ color: '#6e2024', roughness: 0.82 });
    const doorMat = new THREE.MeshStandardMaterial({ color: '#7c4026', roughness: 0.8 });
    const posterMat = new THREE.MeshStandardMaterial({ color: '#23262b', roughness: 0.4 });
    const screenRedMat = new THREE.MeshStandardMaterial({ color: '#8f2138', roughness: 0.5 });
    const vaultMat = new THREE.MeshStandardMaterial({ color: '#f4ecd6', roughness: 0.9 });
    const mosaicMat = new THREE.MeshStandardMaterial({ color: '#d3bf92', roughness: 0.9 });
    const lanternMat = new THREE.MeshStandardMaterial({ color: '#f4f1e6', emissive: new THREE.Color('#ffdf9c'), emissiveIntensity: 0, roughness: 0.5 });
    emissiveMaterials.push(lanternMat);
    /** Parapet along local x, standing on y: small arches where it is `open`, else rings and crossing straps. */
    const ringParapet = (f: THREE.Object3D, w: number, x: number, y: number, z: number, open = false) => {
      if (open) fine(place(arcadeStrip(w, 0.72, 0.22), operaTrimMat, x, y + 0.14, z, f), 0.17);
      else place(ringStrip(w, 0.72), reliefMat, x, y + 0.14, z, f);
      boxOn(f, w, 0.16, 0.42, x, y + 0.08, z, operaTrimMat);
      boxOn(f, w, 0.18, 0.46, x, y + 0.92, z, operaTrimMat);
      const n = Math.max(1, Math.round(w / 5));
      for (let i = 0; i <= n; i++) boxOn(f, 0.55, 0.95, 0.4, x - w / 2 + 0.27 + (i * (w - 0.54)) / n, y + 0.48, z, operaTrimMat);
    };

    /** Balcony with pierced parapet on scroll brackets, floor at y. */
    const balcony = (f: THREE.Object3D, w: number, x: number, y: number, out: number, brackets: number) => {
      boxOn(f, w, 0.34, out, x, y - 0.17, out / 2, operaTrimMat);
      ringParapet(f, w, x, y, out - 0.24);
      for (let i = 0; i < brackets; i++) {
        const bx = x - w / 2 + 0.4 + (i * (w - 0.8)) / (brackets - 1);
        place(bracket(0.4, 1.05, out * 0.86), operaTrimMat, bx, y - 0.34, 0, f);
      }
    };

    /** Third-storey window: single round-headed red frame under a moulded arch. */
    const archedWindow = (f: THREE.Object3D, x: number, y: number) => {
      place(archivolt(1.12, 0.3, 0.16), operaTrimMat, x, y + 2.05, 0, f);
      boxOn(f, 2.0, 0.22, 0.34, x, y - 0.1, 0.17, operaTrimMat);
      for (const ox of [-1.27, 1.27]) boxOn(f, 0.34, 2.05, 0.16, x + ox, y + 1.02, 0.08, operaTrimMat);
      place(roundTop(1.6, 2.05, 0.1), terraFrameMat, x, y, 0, f);
      place(paneArch('tall', 1.36, 2.0), operaGlassMat, x, y + 0.1, 0.11, f);
    };

    /** Ground-floor bay: two round-headed windows or doors under a moulded arch with a roundel. */
    const pairBay = (f: THREE.Object3D, x: number, kind: 'window' | 'door' | 'gate', sx = 1) => {
      const b = new THREE.Group();
      b.position.x = x;
      b.scale.x = sx;
      f.add(b);
      place(archivolt(1.7, 0.36, 0.2), operaTrimMat, 0, 4.2, 0, b);
      medallion(0.42, 0, 5.2, 0.05, b);
      boxOn(b, 0.26, 3.6, 0.26, 0, 2.5, 0.13, operaTrimMat);
      for (const ox of [-1.5, 1.5]) boxOn(b, 0.3, 4.0, 0.2, ox, 2.2, 0.1, operaTrimMat);
      if (kind === 'window') boxOn(b, 3.3, 0.24, 0.34, 0, 1.2, 0.17, operaTrimMat);
      for (const ox of [-0.74, 0.74]) {
        const y0 = kind === 'window' ? 1.3 : 0.15;
        place(roundTop(1.16, 4.1 - y0, 0.1), kind === 'window' ? terraFrameMat : kind === 'door' ? doorMat : gateMat, ox, y0, 0, b);
        if (kind === 'gate') continue;
        if (kind === 'window') place(paneArch('tall', 0.96, 2.66), operaGlassMat, ox, y0 + 0.12, 0.11, b);
        else place(paneArch('plain', 0.92, 0.42), operaGlassMat, ox, 3.66, 0.11, b);
        if (kind === 'door') {
          place(panePlane('plain', 0.76, 1.4), operaGlassMat, ox, 2.6, 0.11, b);
          boxOn(b, 0.7, 0.8, 0.14, ox, 1.05, 0.07, terraFrameMat);
        }
      }
    };

    /** Pier strip up the wall with a moulded foot. */
    const lesene = (f: THREE.Object3D, x: number, y1: number) => {
      boxOn(f, 0.8, y1, 0.24, x, y1 / 2, 0.12, operaTrimMat);
      boxOn(f, 1.05, 1.0, 0.5, x, 0.5, 0.25, operaTrimMat);
      boxOn(f, 1.0, 0.26, 0.42, x, 4.2, 0.21, operaTrimMat);
    };


    // ------------------------------------------------------------------------
    // 1A. CENTRAL MONUMENTAL SPINE: STAGE HOUSE (Bühnenhaus) + AUDITORIUM
    //     OSM w1022714396: lx ∈ [-18.8, +18.8], lz ∈ [-46.3, +55.8]
    // ------------------------------------------------------------------------
    //     One roof over the whole spine, eaves at 28.6 m (opera-ortho.png, opera-dach.jpg).
    const eaveY = 28.6;
    const spineFront = 56.5;
    // Northern Stage House (lz ∈ [-46.3, +2.5], d = 48.8, w = 37.6)
    ashlarBox(37.6, 27.8, 48.8, 0, 13.9, -21.9);

    // Auditorium and attic storey behind the terraces: red louvred windows between plain piers
    ashlarBox(37.6, 27.8, spineFront - 2.5, 0, 13.9, (spineFront + 2.5) / 2);
    const spineMid = (spineFront - 46.3) / 2;
    const spineLen = spineFront + 46.3;
    addBox(38.4, 0.35, spineLen + 0.8, 0, 27.4, spineMid, operaTrimMat);
    addBox(39.4, 0.4, spineLen + 1.8, 0, eaveY - 0.2, spineMid, operaTrimMat);
    addBox(38.0, 0.7, spineLen + 0.4, 0, 27.9, spineMid, operaStoneMat);
    addBox(37.9, 0.3, spineFront - 20, 0, 21.0, (spineFront + 20) / 2 + 0.15, operaTrimMat);
    for (const side of [-1, 1]) {
      const wall = side * 18.8;
      const light = (z: number) => {
        addBox(0.2, 3.9, 0.95, wall + side * 0.05, 24.2, z, operaTrimMat, false);
        for (const [h, y] of [[2.5, 23.65], [0.75, 25.5]]) place(louvred(0.68, h), louvreMat, wall + side * 0.17, y, z).rotation.y = (side * Math.PI) / 2;
        for (const s of [-1, 1]) addBox(0.16, 3.6, 0.14, wall + side * 0.17, 24.1, z + s * 0.52, operaTrimMat, false);
      };
      for (let i = 0; i < 6; i++) {
        const wz = 23.0 + i * 5.1;
        for (const oz of [-1.05, 0, 1.05]) light(wz + oz);
        addBox(0.4, 6.2, 2.0, side * 18.95, 24.2, wz + 2.55, operaStoneMat);
        addBox(0.55, 0.62, 2.12, side * 18.95, 26.85, wz + 2.55, operaTrimMat);
        addBox(0.5, 0.3, 2.1, side * 18.95, 21.6, wz + 2.55, operaTrimMat);
      }
      for (const oz of [-0.56, 0.56]) light(54.1 + oz);
      addBox(0.22, 0.24, 33, side * 18.9, 22.0, 39.6, operaTrimMat);
      for (let i = 0; i < 6; i++) for (const oz of [-0.52, 0.52]) place(bracket(0.24, 0.55, 0.6), operaTrimMat, wall, 27.2, 23 + i * 5.1 + oz).rotation.y = (side * Math.PI) / 2;
      medallion(1.05, side * 16.7, 24.4, spineFront + 0.1);
      for (const px of [14.6, 18.4]) addBox(0.7, 7.6, 0.35, side * px, 23.6, spineFront + 0.1, operaTrimMat);
    }
    // Attic front over the terrace: five pairs of louvred windows
    for (const wx of [-11.1, -5.2, 0, 5.2, 11.1]) {
      for (const ox of [-0.8, 0.8]) {
        addBox(1.4, 3.9, 0.2, wx + ox, 24.2, spineFront + 0.05, operaTrimMat, false);
        for (const [h, y] of [[2.5, 23.65], [0.75, 25.5]]) place(louvred(1.0, h), louvreMat, wx + ox, y, spineFront + 0.17);
      }
    }
    for (const px of [2.7, 7.6]) {
      for (const side of [-1, 1]) addBox(0.8, 7.6, 0.4, side * px, 23.6, spineFront + 0.1, operaTrimMat);
    }

    const spineRoof = createBowedHipRoof({
      w: 37.2,
      d: spineLen - 1.0,
      yBase: eaveY,
      roofH: 10.6,
      insetX: 11.7,
      insetZ: 8.6,
      copperMat: operaCopperMat,
      ribMat: operaDarkCopperMat,
    });
    spineRoof.position.z = spineMid;
    opera.add(spineRoof);
    // Glazed clerestory round the crown, its railed copper deck and the low ridge along the middle
    const crownLen = spineLen - 1.0 - 17.2;
    const [crownW, deck] = [13.8, eaveY + 10.6];
    addBox(crownW + 0.5, 0.35, crownLen + 0.5, 0, deck + 0.1, spineMid, operaDarkCopperMat);
    addBox(crownW + 0.1, 0.5, crownLen + 0.1, 0, deck + 0.5, spineMid, operaCopperMat);
    addBox(crownW + 0.35, 0.16, crownLen + 0.35, 0, deck + 0.8, spineMid, operaDarkCopperMat);
    addBox(crownW - 0.5, 0.06, crownLen - 0.5, 0, deck + 0.88, spineMid, operaCopperMat, false);
    // copper railing round the deck
    const rail = (len: number, x: number, z: number, ry: number) => {
      const f = frame(x, z, ry);
      place(new THREE.BoxGeometry(len, 0.14, 0.3), operaDarkCopperMat, 0, deck + 1.85, 0, f);
      const n = Math.round(len / 5.2);
      for (let i = 0; i <= n; i++) place(new THREE.BoxGeometry(0.5, 1.1, 0.36), operaDarkCopperMat, -len / 2 + 0.25 + (i * (len - 0.5)) / n, deck + 1.4, 0, f);
      const posts = Math.round(len / 0.5);
      for (let i = 0; i < posts; i++) fine(place(new THREE.CylinderGeometry(0.06, 0.08, 0.92, 5, 1, true), operaDarkCopperMat, -len / 2 + ((i + 0.5) * len) / posts, deck + 1.34, 0, f), 0.14);
    };
    for (const s of [-1, 1]) {
      rail(crownLen, s * (crownW / 2 - 0.1), spineMid, Math.PI / 2);
      rail(crownW, 0, spineMid + s * (crownLen / 2 - 0.1), 0);
    }
    addBox(8.6, 1.5, crownLen - 7, 0, deck + 1.6, spineMid, darkRecessMat);
    for (let i = 0; i < 26; i++) for (const s of [-1, 1]) addBox(0.12, 1.3, 0.24, s * 4.34, deck + 1.55, spineMid - 38 + i * 3.04, operaDarkCopperMat, false);
    addBox(9.6, 0.3, crownLen - 6, 0, deck + 2.45, spineMid, operaDarkCopperMat);
    const crownRidge = createHippedCopperRoof({ w: 9.0, d: crownLen - 6.6, yBase: deck + 2.6, roofH: 0.9, insetX: 4.2, insetZ: 4.2, copperMat: operaCopperMat, ribMat: operaDarkCopperMat });
    crownRidge.position.z = spineMid;
    opera.add(crownRidge);
    // Glazed gable over the front slope, behind the aedicule
    addBox(4.8, 6.2, 3.4, 0, eaveY + 3.3, 53.8, operaDarkCopperMat);
    const skylight = createTriangularPediment(5.2, 1.1, 3.8, operaDarkCopperMat);
    skylight.position.set(0, eaveY + 6.4, 53.8);
    opera.add(skylight);

    // Eaves balustrade
    balustrade(-14.8, spineFront + 0.2, -7.9, spineFront + 0.2, eaveY);
    balustrade(7.9, spineFront + 0.2, 14.8, spineFront + 0.2, eaveY);
    for (const side of [-1, 1]) balustrade(side * 18.7, -41.75, side * 18.7, 52.05, eaveY, 2.0, 5.1);

    // Corner towers: copper mansard with stone piers, a round-headed dormer to the end and a double one to the side
    for (const sz of [-1, 1]) {
      const tz = sz > 0 ? 54.2 : -44.0;
      const face = tz + sz * 2.55;
      for (const side of [-1, 1]) {
        const tx = side * 16.8;
        addBox(4.0, 1.0, 5.2, tx, eaveY + 0.5, tz, operaTrimMat);
        const cap = createHippedCopperRoof({
          w: 3.3, d: 4.5, yBase: eaveY + 1.0, roofH: 3.0, insetX: 0.5, insetZ: 0.5,
          copperMat: operaCopperMat, ribMat: operaDarkCopperMat,
        });
        cap.position.set(tx, 0, tz);
        opera.add(cap);
        for (const [out, y, h] of [[0.1, 4.05, 0.3], [0.45, 4.32, 0.24], [0.8, 4.55, 0.2]]) addBox(2.6 + out, h, 3.8 + out, tx, eaveY + y, tz, operaDarkCopperMat);
        for (const ox of [-1.75, 1.75]) {
          for (const oz of [-2.35, 2.35]) {
            addBox(0.5, 2.3, 0.5, tx + ox, eaveY + 2.1, tz + oz, operaTrimMat);
            addBox(0.7, 0.25, 0.7, tx + ox, eaveY + 3.3, tz + oz, operaTrimMat);
          }
        }
        addBox(1.6, 2.5, 0.9, tx, eaveY + 2.2, face - sz * 0.45, operaTrimMat);
        place(new THREE.CylinderGeometry(0.8, 0.8, 0.9, 24).rotateX(Math.PI / 2), operaTrimMat, tx, eaveY + 3.45, face - sz * 0.45);
        place(louvred(0.95, 2.0), louvreMat, tx, eaveY + 2.1, face + sz * 0.03).rotation.y = sz > 0 ? 0 : Math.PI;
        addBox(0.9, 2.8, 2.7, tx + side * 1.45, eaveY + 2.35, tz, operaTrimMat);
        for (const oz of [-0.6, 0.6]) for (const [h, y] of [[1.45, 1.95], [0.5, 3.05]]) place(louvred(0.85, h), louvreMat, tx + side * 1.93, eaveY + y, tz + oz).rotation.y = (side * Math.PI) / 2;
        addBox(1.1, 0.22, 2.9, tx + side * 1.45, eaveY + 3.8, tz, operaTrimMat);
      }
    }

    // ------------------------------------------------------------------------
    // 1B. ROOF AEDICULE on the attic front (furn-7.jpg, opera-dach.jpg): inscription tablet between pairs of
    //     open round arches, garlanded block above with a round pediment between two urns
    // ------------------------------------------------------------------------
    const aedZ = spineFront - 0.5;
    addBox(15.8, 0.9, 1.5, 0, eaveY + 0.45, aedZ + 0.5, operaTrimMat);
    place(archWall(15.2, 4.0, 0.9, [-5.3, -3.75, 3.75, 5.3].map((x) => ({ x, y0: 0, spring: 2.2, r: 0.62 }))), ashlarMat, 0, eaveY + 0.9, aedZ);
    addBox(15.9, 0.35, 1.4, 0, eaveY + 5.0, aedZ + 0.45, operaTrimMat);
    addBox(15.4, 0.18, 1.1, 0, eaveY + 4.5, aedZ + 0.45, operaTrimMat);
    for (const side of [-1, 1]) {
      for (const x of [3.75, 5.3]) {
        place(archivolt(0.62, 0.14, 0.08), operaTrimMat, side * x, eaveY + 3.1, aedZ + 0.9);
      }
      relief('grotesque', 0.6, 2.75, side * 6.75, eaveY + 2.6, aedZ + 0.97);
    }
    addBox(6.0, 1.0, 1.9, 0, eaveY + 0.5, aedZ + 0.5, operaTrimMat);
    addBox(5.7, 6.0, 1.6, 0, eaveY + 4.0, aedZ + 0.5, operaStoneMat);
    addBox(6.2, 0.35, 1.9, 0, eaveY + 5.1, aedZ + 0.5, operaTrimMat);
    addBox(6.5, 0.4, 2.1, 0, eaveY + 7.1, aedZ + 0.5, operaTrimMat);
    for (const side of [-1, 1]) {
      addBox(0.75, 3.7, 0.1, side * 2.3, eaveY + 2.95, aedZ + 1.34, operaTrimMat, false);
      relief('grotesque', 0.56, 2.9, side * 2.3, eaveY + 3.0, aedZ + 1.4);
      // scroll that eases the block into the wing
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.lineTo(1.25, 0);
      s.bezierCurveTo(1.35, 0.34, 0.92, 0.42, 0.76, 0.36);
      s.bezierCurveTo(0.42, 0.5, 0.36, 1.2, 0.16, 1.72);
      s.lineTo(0, 1.72);
      const scroll = new THREE.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: false, curveSegments: 8 });
      place(side > 0 ? scroll : scroll.translate(0, 0, -0.9).rotateY(Math.PI), operaTrimMat, side * 2.85, eaveY + 5.17, aedZ + 0.05);
      const urn = turned([[0.3, 0], [0.3, 0.1], [0.14, 0.2], [0.12, 0.32], [0.34, 0.62], [0.47, 1.05], [0.46, 1.34], [0.3, 1.58], [0.2, 1.64], [0.29, 1.7], [0.22, 1.82], [0.08, 1.94], [0.1, 2.02], [0, 2.14]], 20);
      addBox(0.8, 0.4, 0.8, side * 2.6, eaveY + 7.45, aedZ + 0.5, operaTrimMat);
      place(urn, operaTrimMat, side * 2.6, eaveY + 7.65, aedZ + 0.5);
      for (const q of [-1, 1]) place(new THREE.TorusGeometry(0.2, 0.05, 6, 10, Math.PI).rotateZ((-q * Math.PI) / 2), operaTrimMat, side * 2.6 + q * 0.42, eaveY + 8.95, aedZ + 0.5);
    }
    relief('garland', 4.6, 1.35, 0, eaveY + 6.2, aedZ + 1.32);
    addBox(3.2, 0.9, 1.1, 0, eaveY + 7.6, aedZ + 0.5, operaStoneMat);
    place(new THREE.CylinderGeometry(1.45, 1.45, 1.0, 40).rotateX(Math.PI / 2), operaStoneMat, 0, eaveY + 8.0, aedZ + 0.5);
    place(archivolt(1.2, 0.36, 0.34), operaTrimMat, 0, eaveY + 8.0, aedZ + 0.92);
    for (const side of [-1, 1]) addBox(1.1, 0.5, 1.0, side * 1.7, eaveY + 7.55, aedZ + 0.5, operaTrimMat);
    place(reliefDisc('cartouche', 1.02, 32), reliefMat, 0, eaveY + 8.22, aedZ + 1.03);
    place(turned([[0.34, 0], [0.34, 0.1], [0.16, 0.2], [0.3, 0.42], [0.31, 0.62], [0.2, 0.86], [0.07, 1.02], [0, 1.1]], 16), operaTrimMat, 0, eaveY + 9.5, aedZ + 0.5);
    addBox(3.3, 2.6, 0.1, 0, eaveY + 2.9, aedZ + 1.33, operaTrimMat, false);
    relief('tablet', 2.9, 2.0, 0, eaveY + 2.9, aedZ + 1.4);

    // ------------------------------------------------------------------------
    // 1C. NORTH & SOUTH TRANSVERSE WINGS (OSM w1022714397 & w1022714398): lx to ±48.4, 16.85 m deep
    //     - end pavilions open below: three arches to the street, two in each flank
    //     - balconies with pierced parapets under the first and third storey of the street end
    //     - copper skirt roof with round dormers behind a pierced parapet, flat deck inside
    // ------------------------------------------------------------------------
    const wallX = 38.9; // back wall of the arcades
    const endX = 48.4;
    const arcade = operaVault(4.6, 28.05 / 7, 4.12, 1.76);
    const drive = operaVault(4.7, 5.1, 4.32, 1.98);
    const stripe = new THREE.MeshStandardMaterial({ color: '#883b2d', roughness: 0.88 });
    const carved = new THREE.MeshStandardMaterial({ color: '#cab9a7', roughness: .84 });
    const finishes = [vaultMat, carved, stripe];
    const rose = operaLeaves(.23, 14, .034, .086, .048);
    const collar = turned([[0,6.53],[.1,6.485],[.19,6.51],[.204,6.485],[.222,6.498],[.235,6.56]],20);
    const flower = operaLeaves(.095, 8, .022, .034);
    const column = operaShaft(.215,4.16);
    const pier = (x: number, z: number, side: number, wall = false) => {
      // At the back wall the same order returns as a half pier.
      for (const [u,v] of [[0,0],[0,-.30],[0,.30],[.30,0],[-.30,0]]) {
        if (wall && u < 0) continue;
        const px = x + side*u, pz = z+v;
        place(column,carved,px,0,pz);
        if (!u && !v) continue;
        const bloom = fine(place(flower,operaTrimMat,px+side*u*.807,3.94,pz+v*.807),.13);
        bloom.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),new THREE.Vector3(side*u,0,v).normalize());
      }
      for (const [w,y,h] of [[1.12,4.155,.09],[1.23,4.25,.11],[1.32,4.345,.08]])
        addBox(w,h,w,x,y,z,carved);
    };
    // Opal base inside a rolled iron rim, not a solid black cap.
    // commons.wikimedia.org/wiki/File:Staatsoper_Leuchte_2.jpg
    const shade = turned([[0, 4.48], [.32, 4.48], [.34, 4.52], [.34, 5.4], [0, 5.4]], 20);
    const bead = turned([[.318, 0], [.351, -.025], [.373, 0], [.373, .048], [.35, .073], [.318, .051], [.318, 0]], 20);
    const stem = turned([[0, 5.4], [.36, 5.4], [.34, 5.47], [.13, 5.52], [.094, 5.64], [.034, 5.69], [.034, 6.35], [.096, 6.4], [.11, 6.5], [.18, 6.57], [.038, 6.59], [.038, 6.92]], 12);
    const lantern = (x: number, z: number, vault: THREE.BufferGeometry[]) => {
      vault.forEach((g, i) => fine(place(g, finishes[i], x, 0, z), .18));
      place(collar, carved, x, 0, z);
      fine(place(rose, operaTrimMat, x, 6.505, z), .16);
      place(shade, lanternMat, x, 0, z);
      place(stem, ironMat, x, 0, z);
      for (const y of [4.46, 5.37]) place(bead, ironMat, x, y, z);
    };
    const dormer = (x: number, y: number, z: number, ry: number) => {
      const f = frame(x, z, ry);
      boxOn(f, 1.1, 0.5, 1.5, 0, y - 0.18, -0.2, operaDarkCopperMat);
      place(new THREE.CylinderGeometry(0.55, 0.55, 1.5, 20).rotateX(Math.PI / 2), operaDarkCopperMat, 0, y + 0.05, -0.2, f);
      place(arcMould([[0.33, 0.02], [0.4, 0.08], [0.55, 0.1], [0.62, 0]], 20, 0, Math.PI * 2), operaDarkCopperMat, 0, y + 0.05, 0.55, f);
      place(new THREE.CircleGeometry(0.34, 20), darkRecessMat, 0, y + 0.05, 0.57, f);
    };
    for (const tz of [-33.05, 11.8]) {
      for (const side of [-1, 1]) {
        const mx = side * 33.6;
        ashlarBox(29.6, 14.9, 16.85, mx, 14.65, tz);
        ashlarBox(20.1, 7.4, 16.85, side * 28.85, 3.7, tz);
        // open pavilion ground floor
        const end = frame(side * endX, tz, (side * Math.PI) / 2);
        place(archWall(16.85, 7.2, 1.5, [-5.1, 0, 5.1].map((x) => ({ x, y0: 0, spring: 4.3, r: 1.85 }))), ashlarMat, 0, 0, -1.5, end);
        for (const x of [-5.1, 0, 5.1]) place(archivolt(1.85, 0.4, 0.16), operaTrimMat, x, 4.3, 0, end);
        for (const x of [-7.65, -2.55, 2.55, 7.65]) {
          boxOn(end, 1.5, 0.3, 1.9, x, 4.25, -0.75, operaTrimMat);
          boxOn(end, 1.6, 1.0, 2.0, x, 0.5, -0.75, operaTrimMat);
          boxOn(end, 0.3, 2.6, 0.16, x, 2.6, 0.06, operaTrimMat);
        }
        addBox(9.4, 0.16, 16.8, side * 43.65, 0.16, tz, mosaicMat, false);
        addBox(9.4, 0.3, 16.6, side * 43.65, 7.05, tz, vaultMat);
        for (const oz of [-2.55, 2.55]) {
          const x = side * 43.6;
          pier(x, tz + oz, side);
          pier(side * wallX, tz + oz, side, true);
        }
        for (const oz of [-5.1, 0, 5.1]) for (const x of [41.2, 45.9]) lantern(side * x, tz + oz, drive);

        for (const [k, x] of [-5.1, 0, 5.1].entries()) {
          windowBay(x, 8.7, 0, 0, 1, true, end);
          archedWindow(end, x, 18.4);
          if (k < 2) {
            for (const y of [10.6, 14.6]) medallion(0.4, x + 2.55, y, 0.02, end, 'plain');
            boxOn(end, 0.8, 3.6, 0.16, x + 2.55, 20.1, 0.08, operaTrimMat);
          }
        }
        balcony(end, 16.6, 0, 8.5, 1.4, 8);
        balcony(end, 16.6, 0, 18.0, 1.2, 8);

        for (const out of [-1, 1]) {
          const f = frame(0, tz + out * 8.425, out > 0 ? 0 : Math.PI);
          const outer = tz < 0 === out < 0;
          place(
            archWall(9.5, 7.2, 1.3, [-2.3, 2.45].map((x) => ({ x: side * out * x, y0: 0, spring: 4.3, r: 1.85 }))),
            ashlarMat, side * out * 43.65, 0, -1.3, f
          );
            for (let i = 0; i < 6; i++) {
            const x = side * out * (45.95 - 4.93 * i);
            const hidden = outer && tz > 0 && i > 3;
            if (outer || i === 0 || i > 2) archedWindow(f, x, 18.4);
            if ((outer && !hidden) || i === 0) windowBay(x, 8.7, 0, 0, 0.92, false, f);
            if (i < 2) place(archivolt(1.85, 0.36, 0.16), operaTrimMat, x, 4.3, 0, f);
            else if (outer && !hidden) pairBay(f, x, side < 0 && tz > 0 && i === 2 ? 'door' : 'window');
            if (!hidden && (outer || i === 0)) lesene(f, x - side * out * 2.46, outer ? 22 : 7.2);
          }
          for (const [y, h, d] of [[7.65, 0.4, 0.5], [8.5, 0.25, 0.3], [17.6, 0.4, 0.5], [22.0, 0.5, 0.8]]) boxOn(f, 29.6, h, d, side * out * 33.6, y, d / 2, operaTrimMat);
          ringParapet(f, 28.4, side * out * 33.4, 22.2, 0.1, true);
          for (let i = 0; i < 5; i++) dormer(side * (22.2 + i * 4.6), 23.9, tz + out * 6.6, out > 0 ? 0 : Math.PI);
          // corner colonnette and the capped pedestal above it
          const cx = side * endX;
          const cz = tz + out * 8.425;
          for (const [y, h] of [[2.6, 3.2], [5.9, 2.6], [12.9, 8.0], [20.1, 3.8]]) {
            place(new THREE.CylinderGeometry(0.34, 0.34, h, 16, 1, true), operaTrimMat, cx, y, cz);
            for (const s of [-1, 1]) place(new THREE.CylinderGeometry(s > 0 ? 0.5 : 0.36, s > 0 ? 0.36 : 0.5, 0.3, 16), operaTrimMat, cx, y + s * (h / 2 - 0.12), cz);
          }
          addBox(1.7, 1.0, 1.7, cx - side * 0.3, 0.5, cz - out * 0.3, operaTrimMat);
          addBox(1.3, 2.7, 1.3, cx - side * 0.35, 23.6, cz - out * 0.35, operaTrimMat);
          addBox(1.8, 0.35, 1.8, cx - side * 0.35, 25.0, cz - out * 0.35, operaTrimMat);
        }
        for (const [y, h, d] of [[7.65, 0.4, 0.5], [17.6, 0.4, 0.5], [22.0, 0.5, 0.8]]) boxOn(end, 16.85, h, d, 0, y, d / 2, operaTrimMat);
        ringParapet(end, 15.2, 0, 22.2, 0.1, true);
        dormer(side * 46.4, 23.9, tz, (side * Math.PI) / 2);

        const wRoof = createHippedCopperRoof({
          w: 34.6, d: 16.4, yBase: 22.3, roofH: 3.3, insetX: 4.1, insetZ: 4.1,
          copperMat: operaCopperMat, ribMat: operaDarkCopperMat,
        });
        wRoof.position.set(side * 30.9, 0, tz);
        opera.add(wRoof);
        addBox(25.6, 0.12, 7.4, side * 31.2, 25.88, tz, operaCopperMat, false);
        for (const oz of [-4.15, 4.15]) addBox(26.6, 0.55, 0.14, side * 30.9, 25.95, tz + oz, operaDarkCopperMat);
        addBox(0.14, 0.55, 8.4, side * 44.1, 25.95, tz, operaDarkCopperMat);
      }
    }

    // ------------------------------------------------------------------------
    // 1D. ARCADE WINGS BETWEEN THE PAVILIONS (Operngasse and Kärntner Straße)
    //     Seven arches on columns, a balcony on brackets, seven window bays, copper skirt roof
    // ------------------------------------------------------------------------
    const hamtilMat = new THREE.MeshStandardMaterial({
      map: lettering(2.3, 0.85, '#1f3a34', (c) => {
        c.fillStyle = '#e9e4d4';
        c.font = '600 0.23px "Gill Sans","Helvetica Neue",Arial,sans-serif';
        c.fillText('HAMTIL & SÖHNE', 1.15, 0.43, 2.0);
      }),
      roughness: 0.6,
    });
    const stageDoorMat = new THREE.MeshStandardMaterial({
      map: lettering(2.0, 0.8, '#f1efe8', (c) => {
        c.fillStyle = '#26262a';
        c.font = '600 0.2px "Helvetica Neue",Arial,sans-serif';
        c.fillText('BÜHNENEINGANG', 1.0, 0.28, 1.8);
        c.font = 'italic 0.2px Georgia,serif';
        c.fillText('STAGE DOOR', 1.0, 0.55, 1.6);
      }),
      roughness: 0.6,
    });
    const curtainMat = new THREE.MeshStandardMaterial({ map: shopWindow(), roughness: 0.6, emissive: new THREE.Color('#ffffff'), emissiveIntensity: 0 });
    curtainMat.emissiveMap = curtainMat.map;
    emissiveMaterials.push(curtainMat);

    const bluePaneMat = new THREE.MeshStandardMaterial({ color: '#3f6f93', roughness: 0.5 });
    /** One bay of an arcade's back wall: wooden round-headed frame filled by kind. */
    const arcadeBay = (f: THREE.Object3D, x: number, kind: 'shop' | 'shopdoor' | 'window' | 'door' | 'blue', w = 2.6) => {
      place(archivolt(w / 2, 0.3, 0.16), operaTrimMat, x, 4.1, 0, f);
      place(roundTop(w, 3.95, 0.1), doorMat, x, 0.15, 0, f);
      place(paneArch('plain', w - 0.4, 0.05, 16), operaGlassMat, x, 4.1, 0.12, f);
      for (const ox of [-0.45, 0.45]) boxOn(f, 0.08, 0.95, 0.16, x + ox, 4.45, 0.08, doorMat);
      const pane = (pw: number, ph: number, ox: number, y: number, mat: THREE.Material) => place(mat === operaGlassMat ? panePlane('plain', pw, ph) : new THREE.PlaneGeometry(pw, ph), mat, x + ox, y, 0.13, f);
      if (kind === 'shop') {
        pane(w - 0.4, 2.7, 0, 2.55, curtainMat);
        pane(w - 0.3, 0.85, 0, 0.68, hamtilMat).position.z = 0.16;
      } else if (kind === 'shopdoor') {
        pane(w - 0.4, 3.4, 0, 2.2, curtainMat);
        for (const ox of [-1.15, 0, 1.15]) boxOn(f, 0.1, 2.5, 0.2, x + (ox * (w - 0.4)) / 2.3, 1.4, 0.1, doorMat);
        boxOn(f, 1.6, 0.34, 0.18, x, 2.85, 0.1, screenRedMat);
      } else if (kind === 'blue') {
        pane(w - 0.4, 1.1, 0, 3.3, bluePaneMat);
        for (const ox of [-0.52, 0.52]) pane(0.86, 2.3, ox, 1.45, operaGlassMat);
      } else if (kind === 'door') {
        for (const ox of [-0.52, 0.52]) {
          pane(0.86, 1.5, ox, 2.9, operaGlassMat);
          pane(0.86, 1.4, ox, 1.1, terraFrameMat);
        }
      } else {
        for (const ox of [-0.52, 0.52]) for (const y of [1.7, 3.1]) pane(0.86, 1.2, ox, y, operaGlassMat);
      }
    };
    /** Glazed wall case with a poster or a lit screen. */
    const showcase = (f: THREE.Object3D, x: number, mat: THREE.Material = posterMat) => {
      boxOn(f, 1.25, 2.1, 0.22, x, 2.45, 0.11, terraFrameMat);
      boxOn(f, 1.0, 1.8, 0.26, x, 2.45, 0.11, mat);
      boxOn(f, 0.7, 0.12, 0.28, x, 1.8, 0.11, operaTrimMat);
    };

    const palmMat = new THREE.MeshStandardMaterial({ color: '#5d7a3e', roughness: 0.9, side: THREE.DoubleSide });
    const canvasMat = new THREE.MeshStandardMaterial({ color: '#efe9da', roughness: 0.9 });
    const arcMid = -10.65;
    const arcLen = 28.05;
    const pitch = arcLen / 7;
    for (const side of [-1, 1]) {
      const face = side * 43.6;
      const innerX = side < 0 ? 29.5 : 34.0;
      const f = frame(face, arcMid, (side * Math.PI) / 2);
      const along = (lz: number) => -side * (lz - arcMid);
      // hall over the arcade
      const hallW = 43.6 - innerX;
      ashlarBox(hallW, 9.9, arcLen, side * (innerX + hallW / 2), 12.15, arcMid);
      ashlarBox(wallX - innerX, 7.2, arcLen, side * (innerX + (wallX - innerX) / 2), 3.6, arcMid);
      addBox(4.6, 0.3, arcLen, side * 41.2, 7.05, arcMid, vaultMat);
      addBox(4.9, 0.16, arcLen, side * 41.2, 0.16, arcMid, mosaicMat, false);
      // arches on round columns
      place(
        archWall(arcLen, 3.2, 0.9, Array.from({ length: 7 }, (_, i) => ({ x: (i - 3) * pitch, y0: 0, spring: 0.1, r: 1.6 }))),
        ashlarMat, 0, 4.0, -0.9, f
      );
      for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * pitch;
        place(turned([[0.62, 0.15], [0.62, 0.55], [0.56, 0.6], [0.5, 1.0], [0.56, 1.06], [0.5, 1.14], [0.42, 1.2], [0.42, 1.3], [0.4, 1.34], [0.4, 2.0], [0.44, 2.05], [0.38, 2.1], [0.35, 3.3], [0.4, 3.34], [0.38, 3.42], [0.54, 3.72]], 18), operaTrimMat, x, 0, -0.45, f);
        // Single round order along the shops (Wien-Oper_03.JPG), with
        // a matching engaged pilaster against the opposite wall.
        for (const [w,y,h] of [[.92,3.76,.11],[1.04,3.87,.12],[1.13,4.01,.16]]) {
          boxOn(f,w,h,w,x,y,-.45,carved);
          boxOn(f,w,h,.51,x,y,-4.48,carved);
        }
        boxOn(f,.78,3.51,.34,x,1.965,-4.58,carved);
        boxOn(f,.94,.55,.44,x,.51,-4.52,operaTrimMat);
        for (const offset of [-.28,0,.28]) {
          const bloom = fine(place(flower, operaTrimMat, x+offset,3.87,-.96,f),.13);
          bloom.rotation.x = Math.PI/2;
        }
        if (i < 7) {
          const bx = x + pitch / 2;
          place(archivolt(1.6, 0.34, 0.14), operaTrimMat, bx, 4.1, 0, f);
          windowBay(bx, 8.7, 0, 0, 0.84, false, f);
          lantern(side * 41.2, arcMid + (i - 3) * pitch, arcade);
        }
        if (i > 0 && i < 7) {
          medallion(0.34, x, 6.05, 0.01, f, 'plain');
          boxOn(f, 0.4, 8.6, 0.16, x, 12.9, 0.08, operaTrimMat);
        }
      }
      balcony(f, arcLen, 0, 8.5, 1.2, 15);
      boxOn(f, arcLen, 0.45, 0.9, 0, 17.0, 0.45, operaTrimMat);
      for (let i = 0; i < 22; i++) place(bracket(0.28, 0.75, 0.62), operaTrimMat, (i - 10.5) * 1.3, 16.76, 0, f);
      ringParapet(f, arcLen, 0, 17.2, 0.5, true);
      // copper skirt to the street, deck behind it, wall down to the court
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.2, arcLen), operaCopperMat);
      skirt.position.set(side * 41.1, 18.75, arcMid);
      skirt.rotation.z = -side * 0.56;
      opera.add(skirt);
      addBox(38.8 - innerX, 3.1, arcLen, side * ((38.8 + innerX) / 2), 18.65, arcMid, operaCopperMat);
      addBox(0.25, 0.5, arcLen, side * 38.8, 20.4, arcMid, operaDarkCopperMat);
      for (const oz of [-8.6, 0, 8.6]) dormer(side * 41.4, 18.9, arcMid + oz, (side * Math.PI) / 2);

      // corridor block beside the spine: paved terrace with skylights
      ashlarBox(5.8, 17.4, arcLen, side * 21.65, 8.7, arcMid);
      addBox(5.6, 0.1, arcLen, side * 21.6, 17.45, arcMid, terraceMat, false);
      addBox(0.4, 0.9, arcLen, side * 24.4, 17.8, arcMid, operaTrimMat);
      for (const lz of side < 0 ? [-23.5, -12.1, -9.5, -4.0, 2.2] : [-23.5, -19.7, -17.5, -15.2, -12.1, -9.5, -4.0, 2.0]) {
        addBox(1.4, 0.5, 1.4, side * 21.2, 17.7, lz, operaTrimMat);
        addBox(1.2, 0.2, 1.2, side * 21.2, 18.0, lz, glassMat, false);
      }
      // low roofs in the court
      const courtW = innerX - 24.5;
      for (const [z0, z1] of side < 0 ? [[-0.6, 3.4]] : [[-24.8, -21], [-16, -8], [-0.6, 3.4]]) {
        addBox(courtW, 9.0, z1 - z0, side * (24.5 + courtW / 2), 4.5, (z0 + z1) / 2, darkGraniteMat);
      }

      // What stands in the arches, south to north
      const back = frame(side * wallX, arcMid, (side * Math.PI) / 2);
      const kinds = side > 0
        ? (['door', 'blue', 'shop', 'shop', 'shopdoor', 'shop', 'shop'] as const)
        : (['window', 'door', 'window', 'door', 'window', 'door', 'window'] as const);
      kinds.forEach((kind, i) => arcadeBay(back, along(3.4 - (i + 0.5) * pitch), kind));
      const south = along(11.8);
      const north = along(-33.05);
      const step = -side * 5.1; // one pavilion bay southwards
      if (side > 0) {
        // café in the south pavilion, notices and screens in the north one
        arcadeBay(back, south, 'door', 3.0);
        for (const ox of [-5.1, 5.1]) arcadeBay(back, south + ox, 'window');
        arcadeBay(back, north + step, 'blue');
        showcase(back, north + step * 0.6);
        boxOn(back, 2.0, 3.4, 0.14, north, 1.85, 0.07, darkRecessMat);
        for (const k of [-0.35, -0.8, -1.25]) showcase(back, north + step * k, screenRedMat);
        for (const oz of [-5.1, 5.1]) {
          addBox(1.0, 0.8, 1.0, 45.2, 0.6, 11.8 + oz, terraFrameMat);
          place(new THREE.CylinderGeometry(0.1, 0.15, 1.9, 12), doorMat, 45.2, 1.9, 11.8 + oz);
          for (let k = 0; k < 9; k++) {
            place(frond(1.5, 0.42, k % 2 ? 0.35 : 0.75), palmMat, 45.2, 2.8, 11.8 + oz).rotation.y = (k * Math.PI * 2) / 9;
          }
          addBox(0.6, 0.9, 3.0, 42.6, 0.6, 11.8 + oz, screenRedMat);
        }
        // white canopy over the terrace beside the fountain garden
        for (const x of [29.6, 33.7]) for (const z of [20.9, 24.8]) addBox(0.12, 2.9, 0.12, x, 1.6, z, ironMat);
        const canopy = place(new THREE.ConeGeometry(3.6, 1.3, 4).rotateY(Math.PI / 4), canvasMat, 31.65, 3.7, 22.85);
        canopy.scale.set(1, 1, 0.97);
      } else {
        for (const ox of [-6.2, -4.7, -3.2, -0.8, 0.8, 3.2, 4.7]) showcase(back, north + ox);
        for (const ox of [-5.1, 0, 5.1]) arcadeBay(back, south + ox, ox ? 'window' : 'door');
        // hanging sign at the pier between pavilion and arcade
        const sign = boxOn(back, 2.2, 0.95, 0.12, along(-26.2), 3.6, 1.2, ironMat);
        sign.rotation.y = Math.PI / 2;
        for (const o of [-1, 1]) {
          const plate = place(new THREE.PlaneGeometry(2.0, 0.8), stageDoorMat, along(-26.2) + o * 0.07, 3.6, 1.2, back);
          plate.rotation.y = (o * Math.PI) / 2;
        }
      }
    }

    // ------------------------------------------------------------------------
    // Philharmonikerstraße front of the stage house: seven bays, two window storeys over windows and red doors
    // ------------------------------------------------------------------------
    {
      const f = frame(0, -46.3, Math.PI);
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 4.1;
        windowBay(x, 8.7, 0, 0, 0.84, false, f);
        windowBay(x, 17.9, 0, 0, 0.84, false, f);
        pairBay(f, x, i > 1 && i < 5 ? 'gate' : 'window', 0.9);
        medallion(0.42, x, 6.8, 0.02, f, 'plain');
      }
      for (let i = 0; i < 8; i++) lesene(f, (i - 3.5) * 4.1, 24.8);
      for (const sx of [-1, 1]) {
        boxOn(f, 1.0, 27.4, 0.3, sx * 18.2, 13.7, 0.15, operaTrimMat);
        medallion(1.0, sx * 16.5, 25.6, 0.05, f);
        boxOn(f, 1.6, 4.6, 0.12, sx * 16.4, 11.9, 0.06, operaTrimMat);
      }
      for (const [y, h, d] of [[7.65, 0.4, 0.5], [8.5, 0.25, 0.3], [17.3, 0.4, 0.5], [24.9, 0.35, 0.4]]) boxOn(f, 37.6, h, d, 0, y, d / 2, operaTrimMat);
      for (let i = 0; i < 28; i++) place(bracket(0.3, 0.7, 0.64), operaTrimMat, (i - 13.5) * 1.36, 27.2, 0, f);
      balustrade(-14.8, -46.5, 14.8, -46.5, eaveY);
      // skylights in the end slope
      for (let i = 0; i < 5; i++) {
        const s = place(new THREE.BoxGeometry(2.8, 0.12, 1.1), darkGlassMat, (i - 2) * 4.0, eaveY + 3.1, -44.75);
        s.rotation.x = -0.95;
      }
      for (const side of [-1, 1]) {
        const g = frame(side * 18.8, -43.9, (side * Math.PI) / 2);
        place(roundTop(3.6, 3.0, 0.14), gateMat, 0, 0.15, 0, g);
        place(archivolt(1.8, 0.4, 0.24), operaTrimMat, 0, 3.15, 0, g);
        boxOn(g, 2.4, 1.5, 0.12, 0, 11.6, 0.06, operaTrimMat);
        relief('frieze', 1.9, 1.0, 0, 11.6, 0.13, 0, 0.5, g);
        for (const y of [19.7, 25.0]) {
          boxOn(g, 2.7, 3.2, 0.14, 0, y, 0.07, operaTrimMat);
          for (const ox of [-0.62, 0.62]) for (const oy of [-0.75, 0.75]) {
            boxOn(g, 1.05, 1.35, 0.18, ox, y + oy, 0.07, terraFrameMat);
            place(panePlane('plain', 0.8, 1.1), operaGlassMat, ox, y + oy, 0.17, g);
          }
        }
        for (const [y, h, d] of [[7.65, 0.4, 0.5], [17.3, 0.4, 0.5], [22.6, 0.35, 0.4]]) boxOn(g, 4.8, h, d, 0, y, d / 2, operaTrimMat);
      }
    }

    // ------------------------------------------------------------------------
    // 1E. FLANKING FRONT FOYER WINGS (OSM w1117933891 & w1117933893)
    //     Matches the two symmetrical lower flanking wings in staatsoper.jpg!
    // ------------------------------------------------------------------------
    for (const side of [-1, 1]) {
      const fx = side * 23.8;
      const fz = 42.85;
      const fw = 10.0;
      const fd = 45.3;

      ashlarBox(fw, 7.2, fd, fx, 3.6, fz);
      const fUp = makeTexturedBlock(fw, 10.4, fd, ashlarMat, 1, 1);
      fUp.position.set(fx, 12.4, fz);
      opera.add(fUp);
      solids.push(fUp);

      addBox(fw + 0.9, 0.85, fd + 0.9, fx, 17.7, fz, operaTrimMat);
      // Paved roof terrace behind a balustrade
      addBox(fw - 0.6, 0.1, fd - 0.6, fx, 18.17, fz, terraceMat, false);
      balustrade(side * 28.5, 20.6, side * 28.5, 65.6, 18.12, 0.6, 5.0, true);
      balustrade(side * 18.9, 65.6, side * 28.5, 65.6, 18.12, 0.6, 4.6, true);

      // Garden side: nine window bays between pilasters
      for (let i = 0; i < 9; i++) {
        windowBay(side * 28.8, 8.6, 22.8 + i * 5.03, (side * Math.PI) / 2);
        addBox(0.3, 9.8, 0.6, side * 28.9, 12.3, 25.3 + i * 5.03, operaTrimMat);
      }
      addBox(0.4, 0.45, fd, side * 28.9, 7.5, fz, operaTrimMat);
      const garden = frame(side * 28.8, fz, (side * Math.PI) / 2);
      for (let i = 0; i < 9; i++) {
        const lz = i * 5.03 - 20.05;
        pairBay(garden, -side * lz, side < 0 && i > 6 ? 'door' : 'window');
        lesene(garden, -side * (lz + 2.5), 7.3);
      }

      // Opernring end: one window bay over a pair of round-headed doors
      ashlarBox(10.25, 17.3, 0.3, side * 23.73, 8.65, 65.55);
      addBox(10.4, 0.45, 0.5, side * 23.8, 7.5, 65.65, operaTrimMat);
      addBox(10.4, 0.9, 0.5, side * 23.8, 0.45, 65.65, operaTrimMat);
      for (const px of [19.5, 28.2]) addBox(0.9, 17.0, 0.3, side * px, 8.5, 65.75, operaTrimMat);
      windowBay(side * 23.8, 8.5, 65.7, 0);
      place(archivolt(1.75, 0.35, 0.2), operaTrimMat, side * 23.8, 4.3, 65.7);
      for (const ox of [-0.85, 0.85]) {
        place(roundTop(1.25, 3.9, 0.16), terraFrameMat, side * 23.8 + ox, 0.4, 65.66);
        place(panePlane('plain', 0.8, 1.7), operaGlassMat, side * 23.8 + ox, 3.4, 65.84);
        place(paneArch('plain', 0.96, 0.05), operaGlassMat, side * 23.8 + ox, 4.3, 65.84);
      }
    }

    // ------------------------------------------------------------------------
    // 1F. OPERNRING LOGGIA (OSM w1117933890: lx ∈ [-15.6, +15.5], lz ∈ [+68.1, +73.2]) and the two steps
    //     behind it (lx ±18.6 to lz 68, lx ±21.1 to lz 60.3)
    //      - five round arches on plain piers in both storeys, solid corner bays with medallion and relief
    //      - carriage drive running through the ground floor from side to side
    //      - relief frieze, bracketed cornice, balustrade, Pegasus pedestals on the front corners
    // ------------------------------------------------------------------------
    const loggiaTop = 19.7;
    const floorY = 7.87;
    // Stepped block behind the loggia
    ashlarBox(37.4, 19.0, 11.7, 0, 9.5, 62.25);
    ashlarBox(42.2, 2.0, 4.1, 0, 18.1, 58.25);
    cornice(-21.1, 21.1, 56.4, 60.3, loggiaTop - 0.1);
    cornice(-18.7, 18.7, 60.3, 68.1, loggiaTop - 0.05);
    addBox(37.0, 0.12, 11.2, 0, loggiaTop + 0.02, 62.1, terraceMat, false);
    addBox(41.6, 0.12, 3.4, 0, loggiaTop, 58.4, terraceMat, false);
    for (const side of [-1, 1]) {
      balustrade(side * 21.3, 57.0, side * 21.3, 60.6, loggiaTop - 0.1);
      balustrade(side * 19.0, 60.6, side * 21.3, 60.6, loggiaTop - 0.1);
      balustrade(side * 19.0, 60.6, side * 19.0, 68.2, loggiaTop - 0.05);
      balustrade(side * 16.0, 68.2, side * 19.0, 68.2, loggiaTop - 0.05);
      // set-back wall beside the loggia: panels, roundel and frieze
      const px = side * 17.15;
      relief('frieze', 1.9, 0.9, px, 17.4, 68.12, 0, 0.55);
      addBox(1.7, 2.3, 0.1, px, 14.4, 68.14, operaTrimMat, false);
      addBox(1.7, 3.0, 0.1, px, 10.6, 68.14, operaTrimMat, false);
      medallion(0.5, px, 10.6, 68.2);
      addBox(3.3, 0.45, 0.35, px, 7.5, 68.2, operaTrimMat);
      addBox(3.3, 0.9, 0.35, px, 0.45, 68.2, operaTrimMat);
      addBox(0.45, 18.2, 0.35, side * 18.6, 9.1, 68.15, operaTrimMat);
      addBox(0.35, 0.45, 2.6, side * 18.75, 7.5, 66.9, operaTrimMat);
    }

    // Front wall with five arches per storey; the muses stand on the axis of the upper ones
    const archXs = [0, 1, 2, 3, 4].map((i) => -9.5 + i * 4.65);
    const mid = -0.05;
    place(
      archWall(31.1, 18.4, 1.2, [
        ...archXs.map((x) => ({ x: x - mid, y0: 0, spring: 4.4, r: 1.68 })),
        ...archXs.map((x) => ({ x: x - mid, y0: floorY, spring: 13.1, r: 1.76 })),
      ]),
      ashlarMat, mid, 0, 72.0
    );
    // Side walls, open below for the carriage drive
    for (const x of [-15.6, 14.4]) {
      const wall = place(archWall(5.0, 18.4, 1.1, [{ x: 0, y0: 0, spring: 4.4, r: 1.7 }]), ashlarMat, x, 0, 70.6);
      wall.rotation.y = Math.PI / 2;
    }
    for (const side of [-1, 1]) {
      const wallX = side > 0 ? 15.5 : -15.6;
      windowBay(wallX, 8.6, 70.6, (side * Math.PI) / 2);
      const ring = place(archivolt(1.7, 0.35, 0.14), operaTrimMat, wallX, 4.4, 70.6);
      ring.rotation.y = (side * Math.PI) / 2;
      relief('frieze', 3.6, 0.95, wallX + side * 0.03, 17.4, 70.7, (side * Math.PI) / 2);
      // solid room behind the corner bay, upper storey only
      addBox(2.9, 10.4, 4.2, side * 13.15 + mid, 13.1, 70.1, operaStoneMat);
    }
    // Vaulted hall: back wall, ceiling, doors
    for (const x of archXs) {
      place(new THREE.PlaneGeometry(4.65, 8.4), loggiaMat, x, 12.07, 68.31);
      // painted vault from the front arches to the back wall
      place(new THREE.CylinderGeometry(2.1, 2.1, 3.7, 24, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), vaultPaintMat, x, 13.1, 70.15);
      for (const z of [68.5, 70.1, 71.7]) place(arcMould([[1.92, 0.24], [1.92, 0], [2.12, 0]], 18), operaStoneMat, x, 13.1, z);
    }
    addBox(24.0, 0.3, 4.2, -0.2, 16.3, 70.1, operaStoneMat, false);
    const lamp = turned([[0, 0], [0.16, 0.05], [0.26, 0.2], [0.26, 0.5], [0.16, 0.66], [0, 0.7]], 14);
    addBox(29.0, 7.0, 0.2, mid, 3.6, 68.2, darkRecessMat, false);
    addBox(29.0, 0.22, 5.0, mid, 0.11, 70.6, graniteMat, false);
    addBox(31.0, 0.47, 5.0, mid, 7.63, 70.5, operaStoneMat);
    for (const x of archXs) {
      addBox(2.6, 5.2, 0.35, x, 2.6, 68.3, darkWoodDoorMat, false);
      for (const ox of [-0.6, 0.6]) place(panePlane('casement', 0.9, 2.4), operaGlassMat, x + ox, 3.5, 68.49);
      place(lamp, chandelierMat, x, 5.3, 70.6);
      place(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 6), ironMat, x, 6.6, 70.6);
      addBox(2.5, 4.4, 0.16, x, 10.1, 68.32, terraFrameMat, false);
      for (const ox of [-0.58, 0.58]) place(panePlane('casement', 0.95, 3.8), operaGlassMat, x + ox, 10.0, 68.42);
      place(lamp, chandelierMat, x + 2.32, 11.9, 68.8);
    }

    // Mouldings: archivolts, imposts, string courses, pier strips
    for (const x of archXs) {
      place(archivolt(1.68, 0.36, 0.14), operaTrimMat, x, 4.4, 73.2);
      place(archivolt(1.76, 0.36, 0.14), operaTrimMat, x, 13.1, 73.2);
      medallion(0.42, x, 6.95, 73.24);
    }
    // ringed half-column on every upper pier
    const pierColumn = turned([[0.4, 0], [0.4, 0.1], [0.33, 0.2], [0.3, 0.3], [0.3, 1.55], [0.37, 1.6], [0.37, 1.74], [0.3, 1.79], [0.27, 2.85], [0.32, 2.9], [0.27, 2.98], [0.4, 3.22], [0.42, 3.34], [0, 3.34]], 16);
    for (let i = 0; i <= 5; i++) {
      const x = -11.825 + i * 4.65;
      addBox(1.5, 0.3, 1.5, x, 4.35, 72.65, operaTrimMat);
      addBox(1.5, 0.9, 1.6, x, 0.5, 72.65, operaTrimMat);
      addBox(0.95, 0.7, 0.42, x, 9.15, 73.3, operaTrimMat);
      place(pierColumn, operaTrimMat, x, 9.5, 73.24);
      addBox(1.35, 0.32, 1.5, x, 13.0, 72.65, operaTrimMat);
      addBox(1.35, 0.9, 1.5, x, 8.35, 72.65, operaTrimMat);
      addBox(0.62, 3.0, 0.16, x, 16.8, 73.26, operaTrimMat);
      // relief frieze panel over each arch
      if (i < 5) relief('frieze', 3.7, 0.95, x + 2.325, 17.4, 73.22);
    }
    addBox(31.6, 0.4, 5.4, mid, 7.68, 70.75, operaTrimMat);
    addBox(31.4, 0.22, 5.2, mid, 16.45, 70.7, operaTrimMat);

    // Parapet between the piers with a pedestal under each muse
    for (const x of archXs) {
      for (const side of [-1, 1]) {
        addBox(1.2, 0.18, 0.5, x + side * 1.2, 8.86, 72.85, operaTrimMat);
        place(ringStrip(1.1, 0.72), reliefMat, x + side * 1.2, 8.05, 72.85);
        addBox(1.2, 0.18, 0.4, x + side * 1.2, 7.96, 72.85, operaTrimMat);
      }
      addBox(1.46, 8.95 - floorY, 1.3, x, (8.95 + floorY) / 2, 72.85, operaTrimMat);
    }

    // Corner bays: edge pilasters, medallion, relief in a stepped frame, blank panel below
    for (const px of [-13.75, 13.45]) {
      for (const ox of [-1.55, 1.6]) {
        addBox(0.6, 9.4, 0.16, px + ox, 12.6, 73.26, operaTrimMat);
        addBox(0.6, 6.6, 0.16, px + ox, 4.0, 73.26, operaTrimMat);
      }
      addBox(3.7, 0.9, 0.3, px, 0.5, 73.25, operaTrimMat);
      relief('frieze', 2.2, 0.95, px, 17.4, 73.22, 0, 0.62);
      medallion(0.85, px, 14.6, 73.26);
      addBox(3.4, 0.25, 0.16, px, 13.0, 73.24, operaTrimMat);
      addBox(1.0, 3.8, 0.1, px, 10.9, 73.22, operaTrimMat, false);
      addBox(2.2, 1.6, 0.1, px, 10.9, 73.23, operaTrimMat, false);
      relief('plaque', 0.95, 1.1, px, 10.9, 73.3);
      addBox(2.1, 3.6, 0.1, px, 4.1, 73.22, operaTrimMat, false);
    }

    cornice(-15.6, 15.5, 67.6, 73.2, loggiaTop);
    addBox(30.6, 0.14, 5.4, mid, loggiaTop + 0.04, 70.2, terraceMat, false);
    balustrade(-11.1, 73.0, 11.0, 73.0, loggiaTop);

    // Pegasus pedestals, 4.5 × 6.4 m at the foot (opera-ortho-front.png); the bronze plinths rest on their tops at y 23.1
    for (const px of [-13.35, 13.25]) {
      const pz = 70.0;
      addBox(4.5, 1.4, 6.4, px, loggiaTop + 0.7, pz, operaTrimMat);
      addBox(4.0, 0.25, 5.8, px, 21.2, pz, operaTrimMat);
      const body = new THREE.CylinderGeometry(Math.SQRT1_2, Math.SQRT1_2 * 1.2, 1.25, 4, 1).rotateY(Math.PI / 4).scale(2.85, 1, 4.4).toNonIndexed();
      body.computeVertexNormals();
      place(body, operaStoneMat, px, 21.95, pz);
      addBox(3.15, 0.25, 4.7, px, 22.7, pz, operaTrimMat);
      addBox(2.8, 0.28, 4.3, px, 22.96, pz, operaTrimMat);
      for (const side of [-1, 1]) {
        const end = relief('garland', 2.7, 1.0, px, 21.97, pz + side * 2.45, side > 0 ? 0 : Math.PI);
        end.rotation.order = 'YXZ';
        end.rotation.x = -0.34;
        for (const oz of [-1.05, 1.05]) {
          const flank = relief('garland', 2.05, 1.0, px + side * 1.6, 21.97, pz + oz, (side * Math.PI) / 2);
          flank.rotation.order = 'YXZ';
          flank.rotation.x = -0.225;
        }
      }
    }

    dropBuried(opera, solids);
    group.add(opera);
  }

  // ==========================================================================
  // 2. LAWNS ROUND THE TWO OPERA FOUNTAINS: plain grass in a pale stone kerb, mirrored on the opera axis
  //    (city orthophoto 2025, Commons "Wiener Staatsoper Laternen Juni 2022")
  // ==========================================================================
  {
    const lawnMat = new THREE.MeshStandardMaterial({ color: '#75895a', roughness: 0.92 });
    const kerbMat = new THREE.MeshStandardMaterial({ color: '#d9d5c6', roughness: 0.85 });
    const terraceStoneMat = new THREE.MeshStandardMaterial({ color: '#cfc3a4', roughness: 0.9 });
    const outline: Pt2[] = [
      [30.3, 27.1], [38.4, 27.1], [38.7, 29.0], [39.7, 30.7], [41.5, 31.8], [43.6, 32.3], [45.5, 33.3], [46.8, 35.1], [47.2, 37.2],
      [47.2, 54.1], [45.7, 54.5], [44.6, 55.7], [44.1, 57.5], [35.3, 57.5], [34.9, 55.6], [33.8, 53.9], [32.2, 52.8], [30.3, 52.4],
    ];
    const garden = new THREE.Group();
    garden.position.set(-61.69, 0, 304.5);
    garden.rotation.y = THREE.MathUtils.degToRad(-18.5);
    const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, ry = 0) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.castShadow = true;
      m.receiveShadow = true;
      garden.add(m);
    };
    for (const side of [-1, 1]) {
      const ring = ensureWinding(outline.map(([x, z]): Pt2 => [side * x, z]), false);
      const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
      put(new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: false }).rotateX(-Math.PI / 2), lawnMat, 0, 0.22, 0);
      ring.forEach(([x0, z0], i) => {
        const [x1, z1] = ring[(i + 1) % ring.length];
        put(new THREE.BoxGeometry(Math.hypot(x1 - x0, z1 - z0) + 0.3, 0.4, 0.42), kerbMat, (x0 + x1) / 2, 0.36, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0));
      });
      put(new THREE.BoxGeometry(6.0, 0.3, 5.1), terraceStoneMat, side * 31.9, 0.22, 55.1);
      put(new THREE.BoxGeometry(9.6, 0.3, 6.6), terraceStoneMat, side * 33.7, 0.22, 23.7);
      // light well along the wall behind a lattice railing on stone posts
      put(new THREE.BoxGeometry(1.2, 0.04, 25.2), darkRecessMat, side * 29.5, 0.42, 39.7);
      put(new THREE.BoxGeometry(0.06, 0.75, 25.2), ironMat, side * 30.3, 0.85, 39.7);
      for (let i = 0; i <= 5; i++) put(new THREE.BoxGeometry(0.6, 1.05, 0.9), kerbMat, side * 30.2, 0.75, 27.4 + i * 4.93);
    }
    group.add(garden);
  }

  group.add(buildOperaNeighbours(data));

  for (const m of warmAccentMats) m.userData.night = [0.48, 1.85];

  return {
    group,
    emissiveMaterials: [...emissiveMaterials, ...litSkins()],
    skipIds: [
      // Palais Erzherzog Albrecht / Albertina complex (exact OSM parts replaced!)
      'w293340844',
      'r8075617',
      'w1039289519',
      'w1039289518',
      'w227023529',
      // Hotel Bristol (Kärntner Ring 1)
      'w35336495',
      // Palais Todesco (Kärntner Straße 51)
      'r156554',
      // Hotel Sacher Wien (Philharmonikerstraße 4)
      'r1541459',
      'w185709754',
      'w185709753',
      // pavilions over the Ring passages (streetscape.ts)
      'w216976079',
      'w216976080',
      'w216976081',
      'w1538462632',
      'w351206446',
      'w314959186',
      'w351249280',
      'w351249282',
      'w411304776',
      'w963426644',
    ],
    skipPredicate: (b: BuildingRecord) => (b.name || '').toLowerCase().includes('staatsoper'),
  };
}
