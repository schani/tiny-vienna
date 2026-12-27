import * as THREE from 'three';
import { Growing } from '../growing';
import { laidByHand } from '../roofSheets';
import { type Casement, casement, drawn, flutes, metalSheet, roofSeams, roofTiles, roughCourses } from './hofburgSkins';
import { overthrow } from './hofburgGate';
import { festoon, garland, leaf, scroll, shell, type Strand, strandGeometry, swag } from './hofburgOrnament';

/**
 * Michaelertrakt of the Hofburg with the Michaelertor, its three domes and the Winterreitschule.
 * Plan: OSM outline w1108356917 and parts. Heights: camera fitted to the Panoramax picture 46ed9e76, checked against
 * the roof planes of the City of Vienna LOD2.1 model (CC BY 4.0). Ornament: reference/streets/michaelertrakt/.
 */

type UV = [number, number];
type XYZ = [number, number, number];

export const MICHAELERTRAKT_IDS: string[] = [
  'w1108356917',
  // domes
  'w1022701010',
  'w1022701011',
  'w1022701012',
  // columns, bases and entablatures of the corner pavilions
  'w1108356879', 'w1108356880', 'w1108356881', 'w1108356882', 'w1108356883', 'w1108356884', 'w1108356885', 'w1108356886',
  'w1108356895', 'w1108356896', 'w1108356897', 'w1108356898', 'w1108356899', 'w1108356900', 'w1108356901', 'w1108356902',
  'w1108356903', 'w1108356904', 'w1108356905', 'w1108356906',
  // columns, plinths, piers and entablature of the Michaelertor
  'w1108356887', 'w1108356888', 'w1108356889', 'w1108356890', 'w1108356891', 'w1108356892', 'w1108356893', 'w1108356894',
  'w1108356907', 'w1108356908', 'w1108356909', 'w1108356910', 'w1108356911', 'w1108356912', 'w1108356913', 'w1108356914',
  'w1108356915', 'w1108356916',
];

// ---- heights above the map's zero (pavement 0.2) ----
const PLINTH = 1.4;
const BASE = 9.6;
const BASE_TOP = 10.45;
const PEDESTAL = 11.9;
const CAPITAL = 21.95;
const CORNICE = 24;
const PARAPET = 25.9;

// ---- plan: the front from Schauflergasse round the square to Reitschulgasse, building on the right hand side ----
const CENTRE: UV = [-281.19, -183.54];
const N: UV = [0.7135, -0.7007];
/** s metres to the right of the gate axis (seen from the square), d metres in front of the column axis */
const gate = (s: number, d: number): UV => [CENTRE[0] - 0.7007 * s + N[0] * d, CENTRE[1] - 0.7135 * s + N[1] * d];

const bezier = (a: UV, b: UV, c: UV, d: UV, n: number): UV[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const s = 1 - t;
    const w = [s * s * s, 3 * s * s * t, 3 * s * t * t, t * t * t];
    return [0, 1].map((k) => w[0] * a[k] + w[1] * b[k] + w[2] * c[k] + w[3] * d[k]) as UV;
  });
const smooth = (pts: UV[], n: number): UV[] => {
  const c = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  return c.getSpacedPoints(n).map((p): UV => [p.x, p.z]);
};

const END_W: UV[] = [[-316.84, -234.3], [-309.2, -232.41]];
const BAY_W2: UV[] = [[-308.82, -233.97], [-302.31, -232.5]];
const CORNER_W = bezier([-302.69, -230.89], [-298.8, -230], [-295.96, -226.21], [-296.22, -222.47], 26);
const BAY_W1: UV[] = [[-294.57, -222.42], [-295.15, -215.92]];
const WING_W = smooth([[-296.68, -215.9], [-296.6, -212.4], [-296.4, -209.3], [-295.7, -204.07], [-294.88, -201.15], [-293.95, -198.22], [-292.92, -195.4], [-291.57, -192.75]], 28);
const WING_E = smooth([[-272.72, -172.95], [-269.33, -171.14], [-265.62, -169.47], [-261.94, -168.3], [-258.51, -167.5], [-254.2, -166.85], [-249.84, -166.6]], 28);
const BAY_E1: UV[] = [[-249.84, -168.47], [-243.36, -168.77]];
const CORNER_E = bezier([-243.31, -167.15], [-239.69, -167.45], [-235.6, -164.88], [-234.21, -161.43], 26);
const BAY_E2: UV[] = [[-232.74, -162.1], [-230.28, -156.02]];
const END_E: UV[] = [[-231.84, -155.55], [-226.66, -143.2]];
const SCHOOL: UV[] = [[-226.66, -143.2], [-213.44, -110.85]];
const FRONT_W: UV[] = [...END_W, ...BAY_W2, ...CORNER_W, ...BAY_W1, ...WING_W, gate(13.85, 1.1)];
const FRONT_E: UV[] = [gate(-13.85, 1.1), ...WING_E, ...BAY_E1, ...CORNER_E, ...BAY_E2, ...END_E, SCHOOL[1]];

const MAIN_DOME: UV = [-296.05, -169.57];
const DOME_W: UV = [-305.15, -222.05];
const DOME_E: UV = [-242.67, -158.42];

/** roof planes of the LOD2.1 model cut to the outline: material (metal, tile, copper), then x, z, y per corner */
const ROOFS: Array<[0 | 1 | 2, XYZ[]]> = [
  [2, [[-224.1, -102.5, 32.6], [-244.8, -151.8, 32.6], [-251.8, -154.9, 31.1], [-229.0, -100.6, 31.1]]],
  [2, [[-222.1, -103.3, 32.0], [-219.6, -105.5, 31.1], [-240.1, -154.2, 31.1], [-242.1, -153.5, 31.7], [-244.8, -151.8, 32.6], [-224.1, -102.5, 32.6]]],
  [2, [[-244.0, -153.7, 32.2], [-247.2, -156.6, 31.1], [-251.8, -154.9, 31.1], [-244.8, -151.8, 32.6]]],
  [1, [[-247.2, -156.6, 31.1], [-247.6, -158.0, 29.7], [-246.9, -161.0, 27.2], [-243.6, -167.1, 22.8], [-255.1, -162.0, 23.5], [-258.3, -159.6, 24.5], [-259.6, -157.3, 26.2], [-251.8, -154.9, 31.1]]],
  [1, [[-260.1, -153.9, 24.7], [-241.1, -107.9, 24.5], [-236.3, -97.9, 24.9], [-229.0, -100.6, 31.1], [-251.8, -154.9, 31.1], [-259.6, -157.3, 26.1], [-260.2, -155.3, 25.1]]],
  [1, [[-226.7, -142.2, 24.6], [-226.7, -143.2, 24.4], [-234.3, -161.4, 24.4], [-238.0, -166.0, 25.7], [-239.9, -162.5, 28.3], [-237.8, -158.7, 27.9], [-238.5, -155.8, 29.4], [-240.1, -154.2, 31.1], [-219.6, -105.5, 31.1], [-213.5, -110.9, 24.6]]],
  [1, [[-231.7, -94.8, 26.7], [-224.2, -101.4, 33.3], [-224.8, -102.3, 33.4], [-234.5, -98.5, 26.8]]],
  [0, [[-233.5, -97.3, 22.8], [-235.3, -95.9, 22.8], [-233.9, -92.9, 26.4], [-231.7, -94.8, 26.2]]],
  [0, [[-233.5, -97.3, 22.8], [-234.5, -98.5, 22.8], [-236.3, -97.9, 22.8], [-235.3, -95.9, 22.8]]],
  [0, [[-308.8, -225.3, 28.4], [-307.0, -226.6, 27.9], [-304.5, -231.3, 26.5], [-309.3, -232.3, 26.6], [-316.7, -234.2, 26.6], [-318.8, -234.0, 26.8], [-321.8, -228.7, 28.4]]],
  [0, [[-307.0, -226.6, 27.9], [-305.5, -227.0, 27.5], [-301.3, -230.3, 26.0], [-304.5, -231.3, 26.5]]],
  [0, [[-305.5, -227.0, 27.5], [-302.5, -226.2, 27.5], [-301.0, -224.8, 27.9], [-300.8, -230.0, 26.1], [-301.3, -230.3, 26.0]]],
  [0, [[-301.0, -224.8, 27.9], [-300.4, -223.4, 28.1], [-296.4, -223.7, 26.6], [-298.3, -227.6, 26.0], [-300.8, -230.0, 26.1]]],
  [0, [[-319.2, -222.5, 28.4], [-307.9, -208.8, 28.4], [-301.7, -209.1, 28.4], [-301.4, -217.6, 28.4], [-308.8, -225.3, 28.4], [-321.8, -228.7, 28.4], [-324.3, -223.7, 28.4]]],
  [0, [[-296.6, -209.2, 26.4], [-296.9, -214.7, 26.6], [-296.3, -222.5, 26.5], [-296.4, -223.7, 26.6], [-300.4, -223.4, 28.1], [-301.3, -219.0, 28.4], [-301.7, -209.1, 28.4]]],
  [0, [[-272.4, -161.0, 29.6], [-272.9, -161.0, 29.7], [-272.5, -151.3, 25.9]]],
  [0, [[-272.3, -172.6, 25.8], [-279.8, -168.0, 25.7], [-273.4, -161.5, 29.7], [-272.4, -161.7, 29.9]]],
  [0, [[-271.4, -160.9, 29.6], [-272.4, -161.0, 29.6], [-272.5, -151.3, 25.9], [-260.1, -150.3, 25.9]]],
  [0, [[-268.3, -161.3, 29.9], [-257.7, -160.2, 29.9], [-255.0, -162.1, 29.1], [-272.3, -172.6, 25.8], [-272.4, -161.7, 29.9]]],
  [0, [[-255.0, -162.1, 29.1], [-243.6, -167.1, 26.7], [-249.8, -166.6, 27.1], [-258.5, -167.4, 27.2], [-265.6, -169.4, 26.7], [-270.9, -171.9, 26.0]]],
  [0, [[-258.7, -150.2, 25.9], [-260.1, -153.9, 27.3], [-260.2, -155.3, 27.9], [-257.7, -160.2, 29.9], [-268.3, -161.3, 29.9], [-271.4, -160.9, 29.6], [-260.1, -150.3, 25.9]]],
  [0, [[-300.5, -188.6, 26.1], [-272.9, -161.0, 26.1], [-272.4, -172.7, 26.1], [-292.0, -193.2, 26.1], [-297.2, -185.3, 26.1]]],
  [0, [[-297.2, -185.3, 25.7], [-297.5, -193.5, 29.9], [-304.9, -197.7, 27.2], [-302.1, -191.5, 25.7]]],
  [0, [[-301.7, -200.2, 29.9], [-306.0, -200.0, 27.4], [-304.9, -197.7, 27.2], [-297.5, -193.5, 29.9]]],
  [0, [[-303.0, -209.0, 29.9], [-307.0, -202.9, 27.1], [-306.0, -200.0, 27.4], [-301.7, -200.2, 29.9]]],
  [0, [[-303.1, -209.0, 29.9], [-307.9, -208.8, 26.5], [-307.0, -202.9, 27.1]]],
  [0, [[-297.1, -209.2, 25.7], [-303.0, -209.0, 29.9], [-301.7, -200.2, 29.9]]],
  [0, [[-294.7, -199.9, 26.0], [-294.8, -200.4, 25.9], [-301.7, -200.2, 29.9], [-297.5, -193.5, 29.9]]],
  [0, [[-292.2, -192.8, 25.7], [-297.5, -193.5, 29.9], [-297.2, -185.3, 25.7]]],
  [0, [[-292.2, -192.9, 25.7], [-293.4, -196.5, 25.8], [-294.7, -199.9, 26.0], [-297.5, -193.5, 29.9]]],
  [0, [[-294.8, -200.4, 25.9], [-295.9, -204.9, 25.8], [-296.6, -209.2, 25.7], [-297.1, -209.2, 25.7], [-301.7, -200.2, 29.9]]],
];

/** rendered chimney blocks on the metal roofs, from the 2025 orthophoto: centre, length, heading of the long side, top */
const CHIMNEYS: Array<[number, number, number, number, number]> = [
  [-304.9, -211.6, 4.6, 0, 30.2], [-315.8, -224.8, 4.6, 1.35, 30], [-302.7, -197.6, 3, -0.3, 30.8], [-273.6, -163.9, 4, 1.1, 30.9],
  [-267.2, -162.1, 3, 1.4, 30.9], [-268.8, -160, 3.4, 1.57, 30.6], [-263, -159.8, 3, 1.57, 30.4], [-278, -161.2, 3.6, 0.6, 28.2],
];

export function buildMichaelertrakt(buildingIdx: number, emissiveMaterials: THREE.MeshStandardMaterial[]): THREE.Group {
  const g = new THREE.Group();
  g.name = 'hofburg-michaelertrakt';

  // ==== materials ====
  const flat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const trim = flat('#f0e9db');
  const wall = flat('#e2dbcc');
  const relief = flat('#e2dacb');
  const plinth = flat('#cfc8ba');
  const shade = flat('#5a544b');
  const dark = flat('#23211f');
  const iron = flat('#1f2023', { roughness: 0.6 });
  const gold = flat('#e2b03c', { roughness: 0.32, metalness: 0.55 });
  const ledge = flat('#4f6f62', { roughness: 0.6 });
  const verdigris = flat('#7fb79a', { roughness: 0.6 });
  const verdigrisDark = flat('#558a74', { roughness: 0.6 });
  const court = flat('#ece5d6');
  const courtTrim = flat('#cdbf9d');
  // rough blocks between smooth ones, one metre per course
  const rustic = flat('#ffffff', { map: roughCourses() });
  rustic.map!.offset.set(0, 0.2);
  const fluted = flat('#ffffff', { map: flutes(12) });
  const metal = laidByHand(flat('#585f60', { map: roofSeams(), roughness: 0.7 }), 0, 0, 0.6);
  const copper = laidByHand(flat('#a2d3b9', { map: roofSeams(), roughness: 0.65 }), 0, 0, 0.6);
  const tile = laidByHand(flat('#7d5a49', { map: roofTiles() }), 16, 18);
  // dome skins run round the lathe: u once around, v once from foot to crown
  const skin = (base: string, light: string, seam: string, around: number, rows: number) => flat('#ffffff', { map: metalSheet(base, light, seam, 1 / around, 1 / rows), roughness: 0.6 });
  const domeCopper = skin('#7db497', '#8cc3a4', '#5f967c', 56, 11);
  const domeBlack = skin('#3c3f3e', '#484b49', '#2b2d2d', 40, 6);
  const drumCopper = skin('#4c8a74', '#62a188', '#2f5548', 40, 5);
  // gilded collar: leaf cornice, brackets, rosettes, then loops with drops on near-black copper
  const frieze = flat('#ffffff', {
    roughness: 0.5,
    map: drawn(256, 640, (c) => {
      c.fillStyle = '#26332d';
      c.fillRect(0, 0, 256, 640);
      const gilt = c.createLinearGradient(0, 0, 0, 640);
      for (let i = 0; i <= 40; i++) gilt.addColorStop(i / 40, i % 2 ? '#b27f22' : '#f0c65a');
      c.fillStyle = c.strokeStyle = gilt;
      c.lineCap = 'round';
      const drop = (x: number, y: number, w: number, h: number) => {
        c.beginPath();
        c.moveTo(x, y);
        c.bezierCurveTo(x + w, y + h * 0.35, x + w * 0.8, y + h, x, y + h);
        c.bezierCurveTo(x - w * 0.8, y + h, x - w, y + h * 0.35, x, y);
        c.fill();
      };
      c.fillRect(0, 0, 256, 26);
      for (let x = 16; x < 256; x += 32) drop(x, 30, 15, 58);
      c.fillRect(0, 104, 256, 14);
      for (const x of [64, 192]) {
        for (let i = 0; i < 8; i++) {
          c.beginPath();
          c.ellipse(x + Math.cos(i * 0.785) * 22, 172 + Math.sin(i * 0.785) * 22, 16, 9, i * 0.785, 0, 7);
          c.fill();
        }
        c.beginPath();
        c.arc(x, 172, 11, 0, 7);
        c.fill();
      }
      c.fillRect(0, 222, 256, 24);
      // loops, each with a leaf inside and drops beneath
      c.lineWidth = 13;
      c.beginPath();
      c.moveTo(30, 250);
      c.bezierCurveTo(20, 420, 70, 482, 128, 490);
      c.bezierCurveTo(186, 482, 236, 420, 226, 250);
      c.stroke();
      drop(128, 268, 40, 150);
      for (const s of [-1, 1]) {
        c.lineWidth = 9;
        c.beginPath();
        c.moveTo(128 + s * 18, 290);
        c.bezierCurveTo(128 + s * 74, 300, 128 + s * 66, 392, 128 + s * 34, 400);
        c.stroke();
      }
      drop(128, 496, 17, 44);
      drop(128, 544, 30, 76);
    }),
  });
  /** whole window in one tile: brown casement, glazing bars, optional iron grille */
  const glazing = (o: Casement) => {
    const { map, lit } = casement(o);
    const m = flat('#ffffff', { roughness: 0.35, map, emissive: new THREE.Color('#ffbd5c'), emissiveMap: lit, emissiveIntensity: 0 });
    emissiveMaterials.push(m);
    return m;
  };
  const archGlass = glazing({ w: 2.1, h: 4.2, cols: 4, rows: 7, transoms: [0.27, 0.64] });
  const squareGlass = glazing({ w: 1.7, h: 2.6, cols: 4, rows: 4, transoms: [0.5] });
  const barredGlass = glazing({ w: 1.8, h: 2.95, cols: 4, rows: 5, transoms: [0.4], grille: true });
  const courtGlass = glazing({ w: 1.5, h: 2.6, cols: 4, rows: 5, transoms: [0.35], frame: '#e9e4d8' });
  const lamp = flat('#ffe5a3', { emissive: new THREE.Color('#ffba4d'), emissiveIntensity: 0.25, roughness: 0.25 });
  emissiveMaterials.push(lamp);


  // ==== one buffer per material ====
  const buckets = new Map<THREE.Material, { pos: Growing; nor: Growing; uv: Growing }>();
  const nrm = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const put = (mat: THREE.Material, geo: THREE.BufferGeometry, m?: THREE.Matrix4) => {
    const s = geo.index ? geo.toNonIndexed() : geo;
    if (m) nrm.getNormalMatrix(m);
    let b = buckets.get(mat);
    if (!b) buckets.set(mat, (b = { pos: new Growing(Float32Array), nor: new Growing(Float32Array), uv: new Growing(Float32Array) }));
    const p = s.getAttribute('position');
    const n = s.getAttribute('normal');
    const t = s.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      if (m) v.applyMatrix4(m);
      const [x, y, z] = [v.x, v.y, v.z];
      b.pos.three(x, y, z);
      v.fromBufferAttribute(n, i);
      if (m) v.applyMatrix3(nrm).normalize();
      b.nor.three(v.x, v.y, v.z);
      if (mat === rustic) {
        const l = Math.hypot(v.x, v.z) || 1;
        b.uv.two((x * v.z - z * v.x) / l, y);
      } else b.uv.two(t ? t.getX(i) : 0, t ? t.getY(i) : 0);
    }
  };
  /** local frame on a wall: x to the right seen from outside, z outwards */
  const at = (p: UV, n: UV, y = 0) => new THREE.Matrix4().makeRotationY(Math.atan2(n[0], n[1])).setPosition(p[0], y, p[1]);
  const box = (f: THREE.Matrix4 | undefined, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number, rz = 0) => {
    const b = new THREE.BoxGeometry(w, h, d);
    if (rz) b.rotateZ(rz);
    put(mat, b.translate(x, y + h / 2, z), f);
  };
  const lathe = (f: THREE.Matrix4 | undefined, mat: THREE.Material, pts: UV[], x: number, y: number, z: number, seg = 16, k = 1) =>
    put(mat, new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r * k, h * k)), seg).translate(x, y, z), f);
  const ball = (f: THREE.Matrix4 | undefined, mat: THREE.Material, r: number, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) =>
    put(mat, new THREE.SphereGeometry(r, 16, 11).scale(sx, sy, sz).translate(x, y, z), f);
  const limb = (f: THREE.Matrix4 | undefined, mat: THREE.Material, a: XYZ, b: XYZ, r0: number, r1: number) => {
    const p = new THREE.Vector3(...a);
    const d = new THREE.Vector3(...b).sub(p);
    const c = new THREE.CylinderGeometry(r1, r0, d.length(), r0 > 0.1 ? 14 : 8);
    c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    put(mat, c.translate(p.x + d.x / 2, p.y + d.y / 2, p.z + d.z / 2), f);
  };
  const strands = (f: THREE.Matrix4, mat: THREE.Material, list: Strand[]) => put(mat, strandGeometry(list), f);
  const opening = (w: number, h: number, rise: number, x = 0, y = 0) => {
    const s = new THREE.Shape([new THREE.Vector2(x - w / 2, y), new THREE.Vector2(x + w / 2, y), new THREE.Vector2(x + w / 2, y + h - rise)]);
    if (rise) {
      const r = (w * w) / 8 / rise + rise / 2;
      const a = Math.asin(Math.min(1, w / 2 / r));
      s.absarc(x, y + h - r, r, Math.PI / 2 - a, Math.PI / 2 + a, false);
    } else s.lineTo(x - w / 2, y + h);
    s.closePath();
    return s;
  };
  const slab = (f: THREE.Matrix4, mat: THREE.Material, s: THREE.Shape, z: number, d: number, seg = 10) =>
    put(mat, new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: seg }).translate(0, 0, z - d), f);
  const pane = (f: THREE.Matrix4, mat: THREE.Material, x: number, y: number, w: number, h: number, rise: number, z: number) => {
    const p = new THREE.ShapeGeometry(opening(w, h, rise), 10);
    const t = p.getAttribute('uv');
    for (let i = 0; i < t.count; i++) t.setXY(i, t.getX(i) / w + 0.5, t.getY(i) / h);
    put(mat, p.translate(x, y, z), f);
  };

  // ==== walls and mouldings swept along the plan ====
  /** outward normals of a path, mitred at its corners */
  const offset = (path: UV[], d: number): UV[] => {
    const dir = path.slice(1).map((p, i): UV => {
      const l = Math.hypot(p[0] - path[i][0], p[1] - path[i][1]);
      return [(p[1] - path[i][1]) / l, -(p[0] - path[i][0]) / l];
    });
    return path.map((p, i) => {
      const a = dir[Math.max(0, i - 1)];
      const b = dir[Math.min(dir.length - 1, i)];
      const k = d / Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]);
      return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
    });
  };
  const quads = (mat: THREE.Material, list: Array<[XYZ, XYZ, XYZ, XYZ]>) => {
    const pos: number[] = [];
    const uv: number[] = [];
    for (const [a, b, c, d] of list)
      for (const p of [a, b, c, a, c, d]) {
        pos.push(...p);
        uv.push(Math.hypot(p[0] - a[0], p[2] - a[2]), p[1] - a[1]);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    put(mat, geo);
  };
  /** profile of [projection, height] pairs from bottom to top */
  const sweep = (path: UV[], profile: UV[], mat: THREE.Material, lid = 0) => {
    const rings = profile.map(([d]) => offset(path, d));
    const list: Array<[XYZ, XYZ, XYZ, XYZ]> = [];
    for (let k = 1; k < profile.length; k++)
      for (let i = 1; i < path.length; i++) {
        const [a, b, c, d] = [rings[k - 1][i], rings[k - 1][i - 1], rings[k][i - 1], rings[k][i]];
        list.push([[a[0], profile[k - 1][1], a[1]], [b[0], profile[k - 1][1], b[1]], [c[0], profile[k][1], c[1]], [d[0], profile[k][1], d[1]]]);
      }
    if (lid) {
      const y = profile[profile.length - 1][1];
      const outer = rings[rings.length - 1];
      const inner = offset(path, profile[profile.length - 1][0] - lid);
      for (let i = 1; i < path.length; i++) {
        const [a, b, c, d] = [outer[i], outer[i - 1], inner[i - 1], inner[i]];
        list.push([[a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]]]);
      }
    }
    quads(mat, list);
  };
  const lengthOf = (path: UV[]) => path.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);
  /** frame at arc length u, `out` metres in front of the path */
  const along = (path: UV[], u: number, out = 0, y = 0) => {
    let i = 1;
    let l = 0;
    for (; ; i++) {
      l = Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]);
      if (u <= l || i === path.length - 1) break;
      u -= l;
    }
    const [a, b] = [path[i - 1], path[i]];
    const n: UV = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l];
    return at([a[0] + ((b[0] - a[0]) * u) / l + n[0] * out, a[1] + ((b[1] - a[1]) * u) / l + n[1] * out], n, y);
  };

  // ==== facade parts, in a wall frame ====
  const lowerWindows = (f: THREE.Matrix4, z = 0) => {
    slab(f, trim, opening(2.35, 3.35, 0.65, 0, 1.6), z + 0.14, 0.2);
    box(f, trim, 2.7, 0.2, 0.4, 0, 1.45, z + 0.12);
    pane(f, barredGlass, 0, 1.75, 1.8, 2.95, 0.42, z + 0.16);
    put(plinth, new THREE.CylinderGeometry(0.42, 0.24, 0.95, 4, 1).rotateY(Math.PI / 4).scale(1, 1, 0.4).translate(0, 5.42, z + 0.06), f);
    box(f, shade, 0.9, 0.42, 0.06, 0, 0.55, z + 0.03);
    upperMezzanine(f, z);
  };
  const upperMezzanine = (f: THREE.Matrix4, z: number) => {
    box(f, trim, 2.3, 3.1, 0.2, 0, 6.05, z + 0.05);
    box(f, trim, 2.6, 0.2, 0.45, 0, 5.9, z + 0.12);
    pane(f, squareGlass, 0, 6.18, 1.72, 2.7, 0, z + 0.17);
  };
  const mainWindow = (f: THREE.Matrix4, z = 0, plain = false) => {
    slab(f, trim, opening(2.75, 4.65, 1.37, 0, 11.4), z + 0.16, 0.2, 12);
    pane(f, archGlass, 0, 11.45, 2.1, 4.2, 1.05, z + 0.19);
    box(f, trim, 1.7, 0.2, 0.42, -0.8, 16.72, z + 0.2, 0.3);
    box(f, trim, 1.7, 0.2, 0.42, 0.8, 16.72, z + 0.2, -0.3);
    if (plain) return;
    strands(f, relief, [...garland(0, 14.65, 1.42, z + 0.16, 0.2, 0.12, Math.PI - 0.12), ...shell(0, 16.05, z + 0.18, 0.55), scroll(-0.5, 16.02, z + 0.18, 0.2, 0, 1, 0.07), scroll(0.5, 16.02, z + 0.18, 0.2, Math.PI, -1, 0.07)]);
    for (const s of [-1, 1]) box(f, trim, 0.35, 0.6, 0.3, s * 1.5, 15.9, z + 0.12);
  };
  const topWindow = (f: THREE.Matrix4, z = 0) => {
    box(f, trim, 2.25, 3.0, 0.2, 0, 17.8, z + 0.05);
    box(f, trim, 2.5, 0.18, 0.4, 0, 17.65, z + 0.12);
    pane(f, squareGlass, 0, 18, 1.7, 2.55, 0, z + 0.17);
    strands(f, relief, [...shell(0, 20.88, z + 0.08, 0.36, 5), ...[-1, 1].map((s) => leaf([[s * 0.2, 20.9, z + 0.14], [s * 0.55, 21.1, z + 0.14], [s * 0.95, 20.95, z + 0.1]], 0.13))]);
  };
  /** balustrade in front of a window: `open` stands free, otherwise pierced ovals before the wall */
  const balcony = (f: THREE.Matrix4, w: number, z: number, y0 = BASE_TOP, h = 1.2) => {
    box(f, trim, w, 0.18, 0.42, 0, y0 + h - 0.18, z);
    box(f, trim, w, 0.2, 0.4, 0, y0, z);
    const n = Math.round(w / 0.42);
    for (let i = 0; i < n; i++) lathe(f, trim, [[0.1, 0], [0.09, 0.1], [0.16, 0.35], [0.09, 0.7], [0.12, 0.85]], ((i + 0.5) / n - 0.5) * w, y0 + 0.18, z, 8, (h - 0.35) / 0.85);
  };
  /** Composite capital: two rows of leaves, volutes, abacus. Pilasters pass d < w */
  const capital = (f: THREE.Matrix4, x: number, z: number, w: number, d: number) => {
    const y = CAPITAL - 1.35;
    box(f, relief, w * 0.92, 0.95, d * 0.92, x, y + 0.1, z);
    box(f, trim, w * 1.06, 0.1, d * 1.06, x, y, z);
    const out = z + d * 0.46;
    strands(f, trim, [
      ...[-0.4, -0.13, 0.13, 0.4].map((s) => leaf([[x + s * w, y + 0.1, out], [x + s * w, y + 0.36, out + 0.05], [x + s * w * 1.04, y + 0.5, out + 0.16]], w * 0.14)),
      ...[-0.27, 0, 0.27].map((s) => leaf([[x + s * w, y + 0.36, out], [x + s * w, y + 0.66, out + 0.06], [x + s * w * 1.04, y + 0.82, out + 0.18]], w * 0.14)),
      ...[-1, 1].map((s) => scroll(x + s * w * 0.5, y + 0.96, z + d * 0.6, 0.22, Math.PI / 2, -s * 1.3, 0.055, [[x, y + 1.14, z + d * 0.52]])),
    ]);
    for (const s of [-1, 1]) put(trim, new THREE.CylinderGeometry(0.2, 0.2, d * 1.1, 16).rotateX(Math.PI / 2).translate(x + s * w * 0.5, y + 0.96, z), f);
    box(f, trim, w * 1.3, 0.16, d * 1.2, x, CAPITAL - 0.17, z);
  };
  const pilaster = (f: THREE.Matrix4, x: number, z = 0, w = 1.1) => {
    box(f, trim, w + 0.34, PEDESTAL - BASE_TOP, 0.52, x, BASE_TOP, z + 0.1);
    box(f, trim, w + 0.2, 0.3, 0.44, x, PEDESTAL, z + 0.1);
    box(f, trim, w, CAPITAL - 1.3 - PEDESTAL, 0.36, x, PEDESTAL, z + 0.1);
    capital(f, x, z + 0.12, w, 0.42);
  };
  const column = (f: THREE.Matrix4, x: number, z: number) => {
    box(f, trim, 1.45, PEDESTAL - BASE_TOP, 1.5, x, BASE_TOP, z);
    lathe(f, trim, [[0.72, 0], [0.74, 0.14], [0.62, 0.22], [0.66, 0.34], [0.56, 0.42]], x, PEDESTAL, z, 24);
    const c = new THREE.CylinderGeometry(0.46, 0.55, CAPITAL - 1.3 - PEDESTAL - 0.4, 28, 1, true);
    put(fluted, c.translate(x, (CAPITAL - 1.3 + PEDESTAL + 0.4) / 2, z), f);
    capital(f, x, z, 0.98, 0.98);
  };
  // ==== 1. walls round the building ====
  const cornice = (path: UV[]) => {
    sweep(path, [[0, CAPITAL], [0.05, CAPITAL + 0.3], [0.1, CAPITAL + 0.32], [0.12, CAPITAL + 0.6], [0.02, CAPITAL + 0.62], [0.02, CAPITAL + 1.1]], trim);
    sweep(path, [[0.02, CAPITAL + 1.1], [0.3, CAPITAL + 1.2], [0.3, CAPITAL + 1.45], [0.85, CAPITAL + 1.5], [0.9, CAPITAL + 1.75], [1.05, CORNICE]], trim);
    sweep(path, [[1.05, CORNICE], [1.07, CORNICE + 0.07]], ledge, 1.9);
    // dentils, one per 0.62 m
    path.slice(1).forEach((b, i) => {
      const a = path[i];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = Math.max(1, Math.round(l / 0.62));
      for (let k = 0; k < n; k++) box(along([a, b], ((k + 0.5) / n) * l, 0.45), trim, Math.min(0.36, (l / n) * 0.6), 0.24, 0.4, 0, CAPITAL + 1.22, 0);
    });
  };
  const baseCornice = (path: UV[]) => {
    sweep(path, [[0.02, BASE - 0.5], [0.1, BASE - 0.45], [0.12, BASE], [0.35, BASE + 0.2], [0.45, BASE + 0.55]], trim);
    sweep(path, [[0.45, BASE + 0.55], [0.4, BASE + 0.62], [0.12, BASE_TOP]], trim, 2.4);
  };
  const baseWall = (path: UV[]) => {
    sweep(path, [[0, PLINTH], [0, BASE]], rustic);
    sweep(path, [[0.16, 0], [0.16, PLINTH - 0.1], [0, PLINTH]], plinth);
  };
  // entablature round the projecting bays and the gate, unbroken from street to street
  cornice([...FRONT_W, ...FRONT_E]);
  const sideW = gate(3.35, 1.1);
  const sideE = gate(-3.35, 1.1);
  baseCornice([...FRONT_W, sideW, gate(3.35, -0.6)]);
  baseCornice([gate(-3.35, -0.6), sideE, ...FRONT_E]);

  for (const p of [END_W, WING_W, WING_E, [...END_E, SCHOOL[1]]]) {
    baseWall(p);
    sweep(p, [[0, BASE_TOP - 0.1], [0, CAPITAL]], wall);
  }

  // ==== 2. corner pavilions ====
  const NICHE_W = 2.9;
  const NICHE_H = 7.9;
  /** projecting bay between two free columns */
  const columnBay = (path: UV[], inner: number, cols: [UV, UV]) => {
    const l = lengthOf(path);
    const f = along(path, l / 2);
    const [a, b] = path;
    const back = offset(path, -inner);
    // sides of the projecting base
    const block: UV[] = [back[0], a, b, back[1]];
    baseWall(block);
    box(f, wall, l + 0.8, CAPITAL - BASE_TOP, 0.3, 0, BASE_TOP, -inner - 0.15);
    box(f, trim, l, 0.12, inner, 0, CAPITAL - 0.04, -inner / 2);
    lowerWindows(f);
    mainWindow(f, -inner);
    topWindow(f, -inner);
    const inv = f.clone().invert();
    const xs = cols.map((c) => new THREE.Vector3(c[0], 0, c[1]).applyMatrix4(inv));
    for (const p of xs) {
      column(f, p.x, p.z);
      pilaster(f, p.x, -inner, 0.95);
    }
    balcony(f, Math.abs(xs[0].x - xs[1].x) - 1.4, -0.4);
    // attic: pedestals with an open balustrade between
    const w = 1.5;
    for (const s of [-1, 1]) {
      box(f, trim, w, PARAPET - CORNICE, 1.3, s * (l / 2 - w / 2), CORNICE, -0.7);
      box(f, trim, w + 0.2, 0.2, 1.5, s * (l / 2 - w / 2), PARAPET - 0.1, -0.7);
      box(f, wall, w - 0.5, 1, 0.06, s * (l / 2 - w / 2), CORNICE + 0.4, -0.05);
    }
    balcony(f, l - 2 * w, -0.5, CORNICE + 0.35, PARAPET - CORNICE - 0.35);
    box(f, trim, l - 2 * w, 0.35, 0.5, 0, CORNICE, -0.5);
  };
  const cornerPavilion = (path: UV[]) => {
    const l = lengthOf(path);
    const mid = l / 2;
    // the base opens for the fountain niche
    const list: Array<[XYZ, XYZ, XYZ, XYZ]> = [];
    const steps = 72;
    const lintel = (u: number) => {
      const x = Math.abs(u - mid);
      const r = NICHE_W / 2;
      return x >= r - 1e-4 ? PLINTH : NICHE_H - r + Math.sqrt(r * r - x * x);
    };
    const pt = (u: number, y: number): XYZ => {
      const m = along(path, u).elements;
      return [m[12], y, m[14]];
    };
    const marks = [...Array.from({ length: steps + 1 }, (_, i) => (i / steps) * l), mid - NICHE_W / 2, mid + NICHE_W / 2].sort((a, b) => a - b);
    for (let i = 1; i < marks.length; i++) {
      const [u0, u1] = [marks[i - 1], marks[i]];
      if (u1 - u0 < 1e-3) continue;
      const inside = Math.abs((u0 + u1) / 2 - mid) < NICHE_W / 2;
      const y = (u: number) => (inside ? Math.max(lintel(u), NICHE_H - NICHE_W / 2) : PLINTH);
      list.push([pt(u1, y(u1)), pt(u0, y(u0)), pt(u0, BASE), pt(u1, BASE)]);
    }
    quads(rustic, list);
    sweep(path, [[0.16, 0], [0.16, PLINTH - 0.1], [0, PLINTH]], plinth);
    const f = along(path, mid);
    const r = NICHE_W / 2;
    const shell = (geo: THREE.BufferGeometry) => put(wall, geo, f);
    const inward = (geo: THREE.BufferGeometry) => {
      const i = geo.toNonIndexed();
      const p = i.getAttribute('position');
      for (let k = 0; k < p.count; k += 3) {
        const b = [p.getX(k + 1), p.getY(k + 1), p.getZ(k + 1)] as const;
        p.setXYZ(k + 1, p.getX(k + 2), p.getY(k + 2), p.getZ(k + 2));
        p.setXYZ(k + 2, ...b);
      }
      i.computeVertexNormals();
      return i;
    };
    shell(inward(new THREE.CylinderGeometry(r, r, NICHE_H - r, 18, 1, true, Math.PI / 2, Math.PI).translate(0, (NICHE_H - r) / 2, -0.1)));
    shell(inward(new THREE.SphereGeometry(r, 18, 8, Math.PI, Math.PI, 0, Math.PI / 2).translate(0, NICHE_H - r, -0.1)));
    // voussoirs, alternately rough and smooth
    for (let i = 0; i < 11; i++) {
      const a = ((i + 0.5) / 11) * Math.PI;
      const m = f.clone().multiply(new THREE.Matrix4().makeRotationZ(a - Math.PI / 2).setPosition(Math.cos(a) * (r + 0.35), NICHE_H - r + Math.sin(a) * (r + 0.35), -0.02 - Math.abs(Math.cos(a)) * 0.12));
      box(m, i % 2 ? trim : plinth, 0.52, i === 5 ? 1.2 : 0.75, 0.3, 0, i === 5 ? -0.35 : -0.37, 0);
    }
    for (const s of [-1, 1]) for (let y = PLINTH; y < NICHE_H - r - 0.1; y += 0.5) box(f, Math.round(y / 0.5) % 2 ? trim : plinth, 0.6, 0.5, 0.3, s * (r + 0.28), y, -0.14);

    sweep(path, [[0, BASE_TOP - 0.1], [0, CAPITAL]], wall);
    mainWindow(f, 0.1);
    topWindow(f, 0.1);
    for (const s of [-1, 1]) {
      column(along(path, mid + s * 2.35), 0, 0.15);
      pilaster(along(path, mid + s * 3.75), 0, 0.02);
      pilaster(along(path, mid + s * (mid - 0.55)), 0, 0.02, 0.8);
    }
    // curved balustrade of short straight pieces
    for (const s of [-1, 0, 1]) balcony(along(path, mid + s * 1.05), 1.08, 0.12);
    // high attic under the eagle on the globe
    const top = PARAPET + 0.95;
    sweep(path, [[0.35, CORNICE], [0.35, CORNICE + 0.3], [0.1, CORNICE + 0.35], [0.1, top - 0.35], [0.35, top - 0.2], [0.35, top]], trim, 1.7);
    for (const s of [-1, 0, 1]) box(along(path, mid + s * 3.4, 0.1), wall, 2.4, 1.5, 0.1, 0, CORNICE + 0.7, 0);
  };
  columnBay(BAY_W1, 1.6, [[-295.5, -221.6], [-295.9, -216.7]]);
  columnBay(BAY_W2, 1.6, [[-308.1, -232.9], [-303.4, -231.8]]);
  columnBay(BAY_E1, 1.75, [[-248.9, -167.6], [-244.2, -167.9]]);
  columnBay(BAY_E2, 1.6, [[-233.2, -160.9], [-231.5, -156.5]]);
  cornerPavilion(CORNER_W);
  cornerPavilion(CORNER_E);

  // ==== 3. curved wings: four bays each between coupled pilasters ====
  const parapet = (path: UV[], axes: number[], h = PARAPET) => {
    sweep(path, [[-0.1, CORNICE], [-0.1, CORNICE + 0.25], [-0.2, CORNICE + 0.3], [-0.2, h - 0.3], [-0.05, h - 0.2], [-0.05, h]], trim);
    sweep(path, [[-0.05, h], [-0.03, h + 0.06]], ledge, 0.9);
    for (const u of axes) {
      const f = along(path, u, -0.2);
      box(f, trim, 2.9, h - CORNICE - 0.2, 0.3, 0, CORNICE, 0.05);
      box(f, wall, 2.3, 0.95, 0.04, 0, CORNICE + 0.5, 0.21);
    }
  };
  for (const path of [WING_W, WING_E]) {
    const l = lengthOf(path);
    // the first window lies 2.9 m from the gate block, the others follow at 5.75 m
    const u = (k: number) => (path === WING_W ? l - k : k);
    for (let i = 0; i < 4; i++) {
      const f = along(path, u(2.9 + i * 5.75));
      lowerWindows(f);
      mainWindow(f);
      topWindow(f);
      balcony(f, 2.9, 0.1);
      if (i < 3) {
        const m = along(path, u(5.78 + i * 5.75));
        for (const s of [-1, 1]) pilaster(m, s * 0.7);
      }
      put(trim, new THREE.TorusGeometry(0.42, 0.07, 8, 28).translate(0, CORNICE + 1, -0.18), f);
    }
    pilaster(along(path, u(0.55)), 0, 0, 0.9);
    pilaster(along(path, u(l - 0.75)), 0);
    parapet(path, [5.78, 11.53, 17.28].map(u));
  }

  // ==== 4. street fronts beyond the pavilions ====
  const endBay = (path: UV[], axes: number[], pairs: number[]) => {
    for (const u of axes) {
      const f = along(path, u);
      lowerWindows(f);
      mainWindow(f);
      topWindow(f);
      balcony(f, 2.6, 0.1);
    }
    for (const u of pairs) pilaster(along(path, u), 0);
  };
  const lw = lengthOf(END_W);
  endBay(END_W, [lw / 2], [0.8, lw / 2 - 2.3, lw / 2 + 2.3, lw - 0.7]);
  parapet(END_W, [lw / 2]);
  const le = lengthOf(END_E);
  endBay(END_E, [3.5, 9.6], [0.7, 5.85, 7.25, 12.3]);
  parapet(END_E, [6.55]);
  const ls = lengthOf(SCHOOL);
  for (let i = 0; i < 7; i++) {
    const u = ((i + 0.5) / 7) * ls;
    const f = along(SCHOOL, u);
    lowerWindows(f);
    // the photograph shows a square-headed window in the fourth bay
    if (i === 3) {
      box(f, trim, 2.4, 4.4, 0.2, 0, 11.4, 0.05);
      pane(f, squareGlass, 0, 11.6, 1.8, 3.9, 0, 0.17);
    } else mainWindow(f, 0, true);
    topWindow(f);
    for (const s of [-1, 1]) box(f, trim, 0.7, CAPITAL - BASE_TOP - 1.2, 0.14, s * 1.95, BASE_TOP + 0.6, 0.02);
  }
  limb(undefined, ledge, [SCHOOL[0][0] + 0.25, 0.2, SCHOOL[0][1] - 0.1], [SCHOOL[0][0] + 0.25, CAPITAL, SCHOOL[0][1] - 0.1], 0.1, 0.1);

  // ==== 5. Michaelertor ====
  const G = at(CENTRE, N);
  const HALF = 13.85;
  // blocks beside the gateway, each with a side door
  for (const s of [-1, 1]) {
    const block = new THREE.Shape([[3.35, 0], [HALF, 0], [HALF, BASE], [3.35, BASE]].map(([x, y]) => new THREE.Vector2(s * x, y)));
    block.holes.push(new THREE.Path(opening(2.5, 5.25, 0, s * 8.83, 0.2).getPoints()));
    put(rustic, new THREE.ExtrudeGeometry(block, { depth: 2.05, bevelEnabled: false }).translate(0, 0, -0.95), G);
    box(G, plinth, 3.75, PLINTH, 0.16, s * 5.2, 0, 1.16);
    box(G, plinth, 3.0, PLINTH, 0.16, s * 12.35, 0, 1.16);
    box(G, plinth, 0.12, PLINTH, 2.1, s * 3.32, 0, 0.1);
    // door case, hood and oval window
    for (const e of [-1, 1]) box(G, trim, 0.55, 5.9, 0.36, s * 8.83 + e * 1.5, 0.2, 1.2);
    box(G, trim, 3.55, 0.6, 0.36, s * 8.83, 5.45, 1.2);
    box(G, trim, 3.75, 0.65, 0.3, s * 8.83, 6.05, 1.15);
    box(G, trim, 4.5, 0.32, 0.85, s * 8.83, 6.72, 1.35);
    const oval = f0(G, s * 8.83, 8.42, 1.12, 1, 1.28);
    put(trim, new THREE.TorusGeometry(0.98, 0.2, 10, 40), oval);
    strands(oval, relief, garland(0, 0, 1.24, 0, 0.15, 0, Math.PI * 2, 24));
    put(dark, new THREE.CircleGeometry(0.86, 40).translate(0, 0, 0.05), oval);
    for (const e of [-0.4, 0, 0.4]) box(oval, iron, 0.05, 1.6, 0.04, e, -0.8, 0.07);
    box(oval, iron, 1.6, 0.05, 0.04, 0, 0, 0.07);
    strands(G, relief, [
      ...shell(s * 8.83, 9.85, 1.32, 0.6),
      ...[-1, 1].flatMap((e): Strand[] => {
        // scrolls on the hood, festoons over the Hercules groups
        const c = s * 8.83 + e * 3.35;
        return [
          scroll(s * 8.83 + e * 1.62, 7.32, 1.35, 0.3, Math.PI / 2, -e * 1.3, 0.13, [[s * 8.83 + e * 1.0, 7.95, 1.3], [s * 8.83 + e * 1.3, 7.78, 1.33]]),
          ...festoon(c - 1.25, c + 1.25, 8.95, 1.2, 0.62, 0.3, 0.95),
        ];
      }),
    ]);
    // iron lunette in the door
    box(G, iron, 2.5, 0.12, 0.1, s * 8.83, 5.3, -0.2);
    for (let i = 0; i < 9; i++) box(G, iron, 0.07, 1.0 + 0.35 * Math.abs(i - 4) * 0.25, 0.08, s * 8.83 + (i - 4) * 0.29, 4.35 - 0.3 * Math.abs(i - 4) * 0.25, -0.2);
    box(G, iron, 2.5, 0.08, 0.08, s * 8.83, 4.75, -0.2);

    // upper storey of the side bays
    const back = -0.95;
    box(G, wall, 10.1, CAPITAL - BASE_TOP + 0.3, 0.6, s * 8.93, BASE_TOP - 0.2, back - 0.3);
    const f = G.clone().multiply(new THREE.Matrix4().makeTranslation(s * 8.7, 0, back));
    mainWindow(f);
    topWindow(f);
    balcony(G.clone().multiply(new THREE.Matrix4().makeTranslation(s * 8.7, 0, 0)), 4.0, 0.1);
    for (const x of [4.49, 5.92, 11.46, 12.91]) {
      column(G, s * x, 0);
      pilaster(G, s * x, back, 0.95);
    }
    box(G, trim, 0.5, CAPITAL - BASE_TOP, 1.2, s * 13.6, BASE_TOP, -1.2);

    // attic: pedestal of the armour, open balustrade
    box(G, trim, 2.5, PARAPET - 0.15 - CORNICE, 1.7, s * 12.15, CORNICE, 0.1);
    box(G, wall, 1.9, 0.95, 0.05, s * 12.15, CORNICE + 0.4, 0.97);
    box(G, trim, 2.7, 0.2, 1.9, s * 12.15, PARAPET - 0.2, 0.1);
    box(G, trim, 1.1, PARAPET - CORNICE, 1.3, s * 13.85, CORNICE, -0.75);
    const b = G.clone().multiply(new THREE.Matrix4().makeTranslation(s * 8.6, 0, 0));
    box(b, trim, 4.7, 0.35, 0.6, 0, CORNICE, 0.3);
    balcony(b, 4.7, 0.3, CORNICE + 0.35, PARAPET - CORNICE - 0.4);
  }
  box(G, trim, 2 * HALF, 0.14, 2.3, 0, CAPITAL - 0.05, -0.05);

  // central bay: gateway arch and inscription
  const bay = new THREE.Shape([[-3.95, 0], [3.95, 0], [3.95, CAPITAL], [-3.95, CAPITAL]].map(([x, y]) => new THREE.Vector2(x, y)));
  bay.holes.push(new THREE.Path(opening(5.7, 12.95, 2.85, 0, 0).getPoints(20)));
  put(wall, new THREE.ExtrudeGeometry(bay, { depth: 1.9, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -2.5), G);
  // the archivolt springs from the imposts
  const spring = 10.1;
  const archivolt = (r0: number, r1: number, z: number, d: number, mat: THREE.Material) => {
    const s = new THREE.Shape();
    s.absarc(0, spring, r1, 0, Math.PI, false);
    s.absarc(0, spring, r0, Math.PI, 0, true);
    s.closePath();
    slab(G, mat, s, z, d, 24);
  };
  archivolt(2.85, 3.85, -0.35, 0.3, trim);
  archivolt(3.45, 3.72, -0.25, 0.2, relief);
  archivolt(2.95, 3.1, -0.28, 0.2, relief);
  for (const s of [-1, 1]) {
    box(G, trim, 0.62, spring - 0.6, 0.5, s * 3.12, 0, -0.4);
    box(G, trim, 0.95, 0.55, 2.4, s * 3.15, spring - 0.55, -1.2);
  }
  const front = -0.6;
  const script = document.createElement('canvas');
  script.width = 1024;
  script.height = 512;
  const ink = script.getContext('2d')!;
  ink.scale(2, 2);
  ink.fillStyle = '#e6decf';
  ink.fillRect(0, 0, 512, 256);
  ink.fillStyle = '#a88238';
  ink.textAlign = 'center';
  ink.textBaseline = 'middle';
  ([['FRANCISCVS · IOSEPHVS · I ·', 44], ['VETVS · PALATII · OPVS · A · CAROLO · VI · INCHOATVM', 30], ['A · MARIA · THERESIA · ET · IOSEPHO · II · CONTINVATVM', 30], ['PERFECIT · A · D · MDCCCXCIII', 40]] as const).forEach(([t, size], i) => {
    ink.font = `600 ${size}px Georgia, serif`;
    ink.fillText(t, 256, 60 + i * 48, 440);
  });
  const scriptTex = new THREE.CanvasTexture(script);
  scriptTex.colorSpace = THREE.SRGBColorSpace;
  scriptTex.anisotropy = 8;
  box(G, trim, 7.4, 3.45, 0.2, 0, 18.1, front + 0.02);
  put(flat('#ffffff', { map: scriptTex }), new THREE.PlaneGeometry(6.4, 2.7).translate(0, 19.95, front + 0.13), G);
  strands(G, relief, [...shell(0, 21.2, front + 0.14, 0.5), ...[-1, 1].flatMap((s) => [
    leaf([[s * 0.4, 21.35, front + 0.16], [s * 1.1, 21.6, front + 0.18], [s * 1.8, 21.3, front + 0.14]], 0.17),
    scroll(s * 3.4, 20.75, front + 0.14, 0.24, s > 0 ? Math.PI : 0, -s * 1.2, 0.09),
    leaf([[s * 3.35, 20.5, front + 0.14], [s * 3.5, 19.9, front + 0.18], [s * 3.35, 19.2, front + 0.14]], 0.2),
    ...swag(s * 3.4 - 0.16, s * 3.4 + 0.16, 19.2, front + 0.14, 0.4, 0.13, 0.5),
  ])]);

  const lace = (color: string, size: number) => drawn(512, 512, (ctx) => {
    ctx.scale(256, 256);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    // C-scrolls back to back in every quarter, rolled up at both ends
    const roll = (cx: number, cy: number, r: number, a: number, dir: number) => {
      for (let i = 0; i <= 40; i++) {
        const t = a + (dir * i * 2.7 * Math.PI) / 40;
        const q = r * (1 - 0.86 * (i / 40));
        ctx.lineTo(cx + Math.cos(t) * q, cy + Math.sin(t) * q);
      }
    };
    for (let qx = 0; qx < 2; qx++) for (let qy = 0; qy < 2; qy++) {
      ctx.save();
      ctx.translate(qx + 0.5, qy + 0.5);
      ctx.lineWidth = 0.05;
      for (const s of [-1, 1]) for (const e of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.06, 0);
        roll(s * 0.27, e * 0.25, 0.2, s > 0 ? Math.PI : 0, s * e);
        ctx.stroke();
      }
      ctx.lineWidth = 0.035;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(s * 0.5, -0.5);
        ctx.quadraticCurveTo(s * 0.1, 0, s * 0.5, 0.5);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-0.5, s * 0.5);
        ctx.quadraticCurveTo(0, s * 0.42, 0.5, s * 0.5);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 0.055, 0, 7);
      ctx.stroke();
      ctx.restore();
    }
  }, size, size);
  strands(G, iron, overthrow(-1.5));

  // gate hall under the dome, with the passage to In der Burg
  const hall = flat('#4a443c');
  box(G, plinth, 2 * HALF - 1, 0.12, 10, 0, 0.1, -6.2);
  for (const s of [-1, 1]) {
    box(G, hall, 0.5, 12, 7, s * 3.6, 0, -5.9);
    box(G, trim, 0.7, 0.4, 7, s * 3.5, 8.8, -5.9);
    for (const z of [-3.6, -8.2]) {
      box(G, trim, 0.3, 8.8, 1.1, s * 3.3, 0, z);
      ball(G, lamp, 0.2, s * 3.0, 4.6, z);
    }
    box(G, dark, 0.3, 8, 6, s * 13.2, 0, -5);
    box(G, dark, 8.6, 8, 0.3, s * 9, 0, -7);
    box(G, dark, 8.6, 0.3, 7, s * 9, 7.6, -4.4);
    box(G, dark, 8.6, 0.05, 7.5, s * 9, 0.2, -3.6);
  }
  box(G, hall, 7.6, 0.4, 7.4, 0, 12.9, -6);
  const end = new THREE.Shape([[-3.6, 0], [3.6, 0], [3.6, 13], [-3.6, 13]].map(([x, y]) => new THREE.Vector2(x, y)));
  end.holes.push(new THREE.Path(opening(4.3, 7.6, 2.15, 0, 0).getPoints(14)));
  put(hall, new THREE.ExtrudeGeometry(end, { depth: 0.6, bevelEnabled: false }).translate(0, 0, -9.6), G);
  const view = flat('#ffffff', {
    map: drawn(384, 640, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 500);
      sky.addColorStop(0, '#c9bfa9');
      sky.addColorStop(1, '#a89e8a');
      c.fillStyle = sky;
      c.fillRect(0, 0, 384, 640);
      for (const x of [58, 172, 286]) for (const [y, h] of [[40, 110], [210, 130], [390, 80]]) {
        c.fillStyle = '#d8cfbc';
        c.fillRect(x - 26, y - 14, 76, h + 24);
        c.fillStyle = '#4c545b';
        c.fillRect(x - 14, y, 52, h);
        c.fillStyle = '#e6dfd0';
        c.fillRect(x + 10, y, 4, h);
        c.fillRect(x - 14, y + h * 0.35, 52, 4);
      }
      c.fillStyle = '#d2c8b4';
      for (const y of [180, 366]) c.fillRect(0, y, 384, 10);
      const ground = c.createLinearGradient(0, 500, 0, 640);
      ground.addColorStop(0, '#8d8980');
      ground.addColorStop(1, '#69665f');
      c.fillStyle = ground;
      c.fillRect(0, 500, 384, 140);
    }),
  });
  view.emissive = new THREE.Color('#ffffff');
  view.emissiveMap = view.map;
  view.emissiveIntensity = 0.1;
  pane(G, view, 0, 0.2, 4.4, 7.5, 2.15, -9.65);

  // attic over the arch, base of Benk's group
  box(G, trim, 12.6, PARAPET - 0.2 - CORNICE, 1.9, 0, CORNICE, 0.0);
  const y0 = PARAPET - 0.2;
  const crest = new THREE.Shape([new THREE.Vector2(-5.9, y0), new THREE.Vector2(5.9, y0), new THREE.Vector2(5.9, y0 + 0.7)]);
  crest.quadraticCurveTo(5.4, y0 + 1.5, 4.4, y0 + 1.2);
  crest.quadraticCurveTo(2.9, y0 + 1.2, 2.45, y0 + 3.4);
  crest.lineTo(-2.45, y0 + 3.4);
  crest.quadraticCurveTo(-2.9, y0 + 1.2, -4.4, y0 + 1.2);
  crest.quadraticCurveTo(-5.4, y0 + 1.5, -5.9, y0 + 0.7);
  slab(G, trim, crest, 0.7, 1.7, 20);
  box(G, trim, 5.5, 0.35, 2.2, 0, y0 + 3.3, -0.1);
  box(G, wall, 3.7, 2.2, 0.06, 0, y0 + 0.75, 0.71);
  box(G, trim, 5.0, 0.25, 1.7, 0, y0 + 3.6, -0.05);

  // ==== 6. roofs ====
  const frontLine = [...FRONT_W, ...FRONT_E];
  /** the survey's eaves reach out to the cornice: keep them behind the parapet */
  const behind = ([x, z, y]: XYZ): XYZ => {
    let best = 9;
    let move: UV = [0, 0];
    for (let i = 1; i < frontLine.length; i++) {
      const [a, b] = [frontLine[i - 1], frontLine[i]];
      const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
      const l = Math.hypot(dx, dz);
      const t = THREE.MathUtils.clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (l * l), 0, 1);
      const [px, pz] = [x - a[0] - dx * t, z - a[1] - dz * t];
      const out = (px * dz - pz * dx) / l;
      if (Math.hypot(px, pz) >= best) continue;
      best = Math.hypot(px, pz);
      const k = Math.max(0, out + 1.4) / l;
      move = [-dz * k, dx * k];
    }
    return [x + move[0], z + move[1], y];
  };
  for (const [kind, eaves] of ROOFS) {
    const ring = eaves.map(behind);
    const mat = [metal, tile, copper][kind];
    const flatRing = ring.map(([x, z]) => new THREE.Vector2(x, z));
    const tris = THREE.ShapeUtils.triangulateShape(flatRing, []);
    const pos: number[] = [];
    const uv: number[] = [];
    const n = new THREE.Vector3();
    for (let i = 0; i < ring.length; i++) {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
      n.x += (a[2] - b[2]) * (a[1] + b[1]);
      n.y += (a[1] - b[1]) * (a[0] + b[0]);
      n.z += (a[0] - b[0]) * (a[2] + b[2]);
    }
    n.normalize();
    if (n.y < 0) n.negate();
    const h = Math.hypot(n.x, n.z);
    const [ux, uz] = h > 0.02 ? [n.z / h, -n.x / h] : [1, 0];
    const slope = h > 0.02 ? n.y : 1;
    for (const t of tris) {
      const [p, q, r] = t.map((i) => ring[i]);
      const up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0;
      for (const c of up ? [p, q, r] : [p, r, q]) {
        pos.push(c[0], c[2], c[1]);
        uv.push(c[0] * ux + c[1] * uz, (c[0] * uz - c[1] * ux) / slope);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.computeVertexNormals();
    put(mat, geo);
    // close the edges down to the eaves, where planes meet at different heights
    const cw = THREE.ShapeUtils.area(flatRing) > 0;
    quads(kind === 1 ? tile : metal, ring.map((_, i) => {
      const [a, b] = cw ? [ring[(i + 1) % ring.length], ring[i]] : [ring[i], ring[(i + 1) % ring.length]];
      return [[a[0], 22.8, a[1]], [b[0], 22.8, b[1]], [b[0], b[2] - 0.01, b[1]], [a[0], a[2] - 0.01, a[1]]];
    }));
  }
  for (const [x, z, l, ry, top] of CHIMNEYS) {
    const m = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z);
    box(m, court, 0.9, top - 25, l, 0, 25, 0);
    box(m, trim, 1.05, 0.15, l + 0.15, 0, top, 0);
  }

  // ==== 7. domes ====
  const dome = (c: UV, k: number, foot: UV[], shell: UV[], cap: THREE.Material, small: boolean) => {
    const f = at(c, [0.765, -0.644]);
    const [rim, y] = foot[foot.length - 1];
    lathe(f, drumCopper, foot, 0, 0, 0, 48);
    const band = small ? 1.9 : 3.0;
    const loops = small ? 28 : 48;
    const b = new THREE.CylinderGeometry(rim + 0.12, rim + 0.06, band, 48, 1, true);
    const t = b.getAttribute('uv');
    for (let i = 0; i < t.count; i++) t.setX(i, t.getX(i) * loops);
    put(frieze, b.translate(0, y - band / 2 + 0.05, 0), f);
    lathe(f, gold, [[rim + 0.1, 0], [rim + 0.4 * k, 0.12 * k], [rim + 0.5 * k, 0.3 * k]], 0, y, 0, 48);
    lathe(f, verdigris, [[rim + 0.5 * k, 0.3 * k], [rim + 0.72 * k, 0.42 * k], [rim + 0.7 * k, 0.62 * k], [shell[0][0] - 0.05, 0.75 * k]], 0, y, 0, 48);
    lathe(f, cap, shell, 0, 0, 0, 48);
    return f;
  };
  const DOME: UV[] = [[8.98, 39.4], [8.95, 41.2], [8.6, 42.9], [7.95, 44.7], [6.95, 46.4], [5.65, 47.8], [4.3, 49.0], [2.6, 49.85], [1.0, 50.2], [0, 50.2]];
  const D = dome(MAIN_DOME, 1, [[13.7, 26], [13.7, 26.7], [12.6, 27.4], [11.2, 29.2], [10.1, 31.4], [9.3, 33.6], [8.85, 35.6], [8.75, 38.6]], DOME, domeCopper, false);
  // low wall round the foot of the drum
  lathe(D, trim, [[14.47, 25], [14.47, 28.1], [14.65, 28.2], [14.65, 28.45], [13.65, 28.45], [13.65, 25.5]], 0, 0, 0, 48);
  /** point on the dome shell, `out` metres above it */
  const onDome = (t: number, out: number): UV => {
    const p = Math.min(DOME.length - 2.001, t * (DOME.length - 2));
    const i = Math.floor(p);
    const [a, b] = [DOME[i], DOME[i + 1]];
    const d = [b[1] - a[1], a[0] - b[0]];
    const l = Math.hypot(d[0], d[1]);
    return [a[0] + (b[0] - a[0]) * (p - i) + (d[0] / l) * out, a[1] + (b[1] - a[1]) * (p - i) + (d[1] / l) * out];
  };
  const drumLace = flat('#ffffff', { map: lace('#b9c4b6', 1.7), alphaTest: 0.35 });
  for (let i = 0; i < 8; i++) {
    // coupled ribs with a gilded garland between
    const rib = D.clone().multiply(new THREE.Matrix4().makeRotationY(((i + 0.5) / 8) * Math.PI * 2));
    for (let j = 0; j < 14; j++) {
      const [t0, t1] = [j / 14, (j + 1) / 14];
      const [a, b] = [onDome(t0, 0.05), onDome(t1, 0.05)];
      const [w0, w1] = [0.62 - 0.36 * t0, 0.62 - 0.36 * t1];
      for (const s of [-1, 1]) limb(rib, verdigrisDark, [s * w0, a[1], a[0]], [s * w1, b[1], b[0]], 0.17, 0.17);
    }
    const line = Array.from({ length: 41 }, (_, j) => onDome(j / 40, 0.1));
    strands(rib, gold, [{ pts: line.map(([r, y]): XYZ => [0, y, r]), r: line.map((_, j) => (0.24 - 0.1 * (j / 40)) * (j % 2 ? 1 : 0.6)), n: 8 }]);
    // rib feet on the drum
    limb(rib, verdigrisDark, [0, 35.6, 8.95], [0, 31.4, 10.2], 0.55, 0.5);
    limb(rib, verdigrisDark, [0, 31.4, 10.2], [0, 27.4, 12.7], 0.6, 0.8);
    box(rib, verdigrisDark, 2.4, 1.6, 1.6, 0, 26, 13.5);
    // round window in the shell
    const face = D.clone().multiply(new THREE.Matrix4().makeRotationY((i / 8) * Math.PI * 2));
    const [r, h] = onDome(0.46, 0.18);
    const eye = face.clone().multiply(new THREE.Matrix4().makeRotationX(-0.52).setPosition(0, h, r));
    put(dark, new THREE.CircleGeometry(0.5, 28).translate(0, 0, 0.06), eye);
    put(gold, new THREE.TorusGeometry(0.52, 0.09, 8, 32).translate(0, 0, 0.04), eye);
    put(verdigrisDark, new THREE.TorusGeometry(0.72, 0.16, 8, 32), eye);
    // arched window of the drum under a copper hood
    slab(face, verdigris, opening(4.6, 7.4, 2.3, 0, 26), 12.2, 3.2, 12);
    slab(face, verdigrisDark, opening(4.0, 6.9, 2, 0, 26), 12.3, 0.2, 12);
    slab(face, dark, opening(3.4, 6.3, 1.7, 0, 26.2), 12.36, 0.1, 12);
    put(drumLace, new THREE.ShapeGeometry(opening(3.3, 6.2, 1.65, 0, 26.2), 12).translate(0, 0, 12.5), face);
    strands(face, gold, shell(0, 32.85, 12.35, 0.45, 5));
  }
  const SMALL: UV[] = [[5.55, 31.4], [5.4, 32.8], [4.95, 34.2], [4.1, 35.5], [2.9, 36.5], [1.5, 37.1], [0.4, 37.3], [0, 37.3]];
  for (const c of [DOME_W, DOME_E]) {
    const f = dome(c, 0.7, [[6.9, 25.5], [6.7, 26.4], [6.0, 27.6], [5.5, 29.2], [5.3, 30.9]], SMALL, c === DOME_W ? domeCopper : domeBlack, true);
    for (let i = 0; i < 8; i++) limb(f.clone().multiply(new THREE.Matrix4().makeRotationY(((i + 0.5) / 8) * Math.PI * 2)), verdigris, [0, 25.8, 6.9], [0, 29, 5.55], 0.3, 0.22);
    lathe(f, c === DOME_W ? verdigrisDark : domeBlack, [[0.7, 0], [0.3, 0.3], [0.25, 0.6]], 0, 37.2, 0, 24);
    lathe(f, gold, [[0.25, 0], [0.5, 0.15], [0.3, 0.4], [0.62, 0.85], [0.7, 1.2], [0.4, 1.5], [0.62, 1.8], [0.4, 2.1], [0, 2.3]], 0, 37.7, 0, 24);
    limb(f, iron, [0, 40, 0], [0, 41, 0], 0.03, 0.02);
  }

  // ==== 8. garden court and light well ====
  const plainWall = (path: UV[], top: number) => sweep(path, [[0, 0], [0, top]], court);
  const REAR: UV[] = [[-258.75, -150.16], [-272.63, -151.28], [-272.9, -160.99]];
  const SCHOOL_REAR: UV[] = [[-241.1, -107.88], [-258.75, -150.16]];
  plainWall([SCHOOL[1], [-233.89, -92.8], SCHOOL_REAR[0]], 22.8);
  plainWall(SCHOOL_REAR, 24.5);
  plainWall(REAR, 25.7);
  plainWall([[-272.9, -160.99], [-301.09, -189.09], [-306.88, -201.89], [-307.8, -208.59], [-319.22, -222.45], [-324.43, -223.58], END_W[0]], 25.6);
  sweep(SCHOOL_REAR, [[0, 24.2], [0.45, 24.5]], ledge, 0.5);
  sweep(SCHOOL_REAR, [[0.02, BASE], [0.12, BASE + 0.05], [0.12, BASE + 0.3], [0.02, BASE + 0.35]], courtTrim);
  sweep(REAR, [[0, 24.9], [0.5, 25.4], [0.55, 25.7]], courtTrim, 0.6);
  const rearWindow = (f: THREE.Matrix4, y: number, w: number, h: number, rise = 0, hood = false) => {
    slab(f, courtTrim, opening(w + 0.5, h + 0.45, rise ? rise + 0.2 : 0, 0, y - 0.2), 0.12, 0.14);
    pane(f, courtGlass, 0, y, w, h, rise, 0.15);
    if (hood) box(f, courtTrim, w + 1, 0.22, 0.45, 0, y + h + 0.5, 0.2);
  };
  const lr = lengthOf(SCHOOL_REAR);
  for (let i = 0; i < 9; i++) {
    const f = along(SCHOOL_REAR, ((i + 0.5) / 9) * lr);
    rearWindow(f, 1.6, 1.5, 2.4);
    rearWindow(f, 6, 1.5, 2.4);
    rearWindow(f, 11.5, 2.0, 4.3, 1);
    rearWindow(f, 18.2, 1.7, 2.5);
  }
  for (const [p, n] of [[REAR.slice(0, 2), 3], [REAR.slice(1), 2]] as const)
    for (let i = 0; i < n; i++) {
      const f = along(p, ((i + 0.5) / n) * lengthOf(p));
      rearWindow(f, 2, 1.3, 2.3);
      rearWindow(f, 6.9, 1.3, 2.4);
      rearWindow(f, 12, 1.4, 3.6, 0, true);
      rearWindow(f, 18.9, 1.4, 2.6);
      rearWindow(f, 22.9, 1.2, 1.3);
    }

  for (const [mat, b] of buckets) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(b.pos.length / 3).fill(buildingIdx + 1), 1));
    geo.setAttribute('position', new THREE.BufferAttribute(b.pos.take(), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(b.nor.take(), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(b.uv.take(), 2));
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

/** frame shifted to a point of another, scaled in its plane */
function f0(f: THREE.Matrix4, x: number, y: number, z: number, sx: number, sy: number): THREE.Matrix4 {
  return f.clone().multiply(new THREE.Matrix4().makeScale(sx, sy, 1).setPosition(x, y, z));
}
