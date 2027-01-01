import { hands } from '../clockHands';
import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { ORIGIN, Part, STREET, TURN, partMaterials, partMeshes, type Tint } from './neueBurg';
import { litSkins } from './iconicKit';
import { buildMichaelertrakt, MICHAELERTRAKT_IDS } from './michaelertrakt';
import { buildPalmenhaus, PALMENHAUS_ID } from './palmenhaus';
import { laidByHand } from '../roofSheets';
import { bands, light, roofSeams, roofTiles } from './hofburgSkins';
import { garland, leaf, scroll, shell, type Strand, strandGeometry } from './hofburgOrnament';
import { buildSchweizertor } from './schweizertor';
import { buildHofburgPassages } from './hofburgPassages';

/**
 * Exact OSM building:part IDs replaced by bespoke hand-crafted Hofburg hero architecture:
 *  - Palmenhaus (w28798683) -> palmenhaus.ts
 *  - Michaelertrakt with Michaelertor, domes and Winterreitschule -> michaelertrakt.ts
 *  - Hofbibliothek (w293340836) with the Prunksaal dome (w1022701013) -> Josefsplatz front, attic & roofs
 *  - Amalienburg onion clock tower (w1054900664, w1054900665) -> octagonal copper bell tower with two bulbs
 */
const HOFBURG_SKIP_IDS: string[] = [
  // Palmenhaus (Burggarten)
  PALMENHAUS_ID,
  // Michaelertrakt, Michaelertor, domes and Winterreitschule
  ...MICHAELERTRAKT_IDS,
  // Hofbibliothek with the Prunksaal dome
  'w1022701013',
  'w293340836',
  // Amalienburg onion clock tower
  'w1054900664',
  'w1054900665',
];

// ============================================================================
// 3. HOFBIBLIOTHEK & EMPEROR JOSEPH II EQUESTRIAN STATUE
// ============================================================================

type UV = [number, number];

/** Hofbibliothek on Josefsplatz: central pavilion with the Prunksaal dome, and both wings. */
function buildHofbibliothek(
  buildingIdx: number,
  trimMat: THREE.Material,
  goldMat: THREE.Material,
  emissiveMaterials: THREE.MeshStandardMaterial[]
): THREE.Group {
  // Heights, bays and tiers measured in reference/streets/josefsplatz/2.jpg and reference/photos/{quadriga,atlas-*},
  // plan in the city orthophoto. Local x runs along the front toward the Redoutensaal, z toward the square.
  const g = new THREE.Group();
  g.name = 'hofburg-hofbibliothek';
  g.position.set(-247.81, 0, -8.1);
  g.rotation.y = THREE.MathUtils.degToRad(127);

  const flat = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const wallMat = flat('#e4dccb');
  const reliefMat = flat('#d9d0be');
  const darkMat = flat('#2f2a27');
  const ridgeMat = flat('#a3553c');
  const doorMat = flat('#6d747b');
  const ledgeMat = flat('#a9c3b2', { roughness: 0.6 });
  const rusticMat = flat('#ffffff', { map: bands('#e8e0d0', '#b3a996', 0.62) });
  const tileMat = laidByHand(flat('#7a5a4a', { map: roofTiles() }), 16, 18);
  const seamMat = laidByHand(flat('#a6c6b3', { roughness: 0.6, map: roofSeams() }), 0, 0, 0.6);
  const glassMat = flat('#ffffff', {
    roughness: 0.35,
    map: light('#55646f', '#ece7dc', 0.42, 0.46),
    emissive: new THREE.Color('#ffbd5c'),
    emissiveMap: light('#ffffff', '#000000', 0.42, 0.46, true),
    emissiveIntensity: 0,
  });
  emissiveMaterials.push(glassMat);

  const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (parent: THREE.Object3D, mat: THREE.Material, w: number, h: number, d: number, x: number, y: number, z: number) =>
    add(parent, new THREE.BoxGeometry(w, h, d), mat, x, y + h / 2, z);
  /** upright walls over a plan ring, closed at the top */
  const prism = (ring: UV[], y0: number, y1: number, mat: THREE.Material) =>
    add(g, new THREE.ExtrudeGeometry(new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z))), { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2), mat, 0, y0);
  const rect = (x0: number, x1: number, z0: number, z1: number): UV[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const signedArea = (r: UV[]) => r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0);
  /** the ring with every side moved outward */
  const grow = (ring: UV[], d: number): UV[] => {
    const s = Math.sign(signedArea(ring)) * d;
    const normal = ([ax, az]: UV, [bx, bz]: UV): UV => {
      const l = Math.hypot(bx - ax, bz - az);
      return [(bz - az) / l, (ax - bx) / l];
    };
    return ring.map((p, i) => {
      const a = normal(ring[(i + ring.length - 1) % ring.length], p);
      const b = normal(p, ring[(i + 1) % ring.length]);
      const k = s / (1 + a[0] * b[0] + a[1] * b[1]);
      return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k];
    });
  };
  /** sloped faces between two rings of equal length; `cap` closes the top */
  const slope = (lo: UV[], y0: number, hi: UV[], y1: number, mat: THREE.Material | ((i: number) => THREE.Material), cap = false) => {
    const flip = signedArea(lo) > 0;
    lo.forEach((_, i) => {
      const j = (i + 1) % lo.length;
      const [a, b, c, d] = [[lo[i], y0], [lo[j], y0], [hi[j], y1], [hi[i], y1]].map(([p, y]) => new THREE.Vector3((p as UV)[0], y as number, (p as UV)[1]));
      const along = b.clone().sub(a).normalize();
      const up = c.clone().add(d).sub(a).sub(b);
      up.addScaledVector(along, -up.dot(along)).normalize();
      const pos: number[] = [];
      const uv: number[] = [];
      for (const t of [[a, b, c], [a, c, d]]) {
        if (t[1].distanceTo(t[2]) < 1e-3) continue;
        for (const p of flip ? [t[0], t[2], t[1]] : t) {
          pos.push(p.x, p.y, p.z);
          uv.push(p.clone().sub(a).dot(along), p.clone().sub(a).dot(up));
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.computeVertexNormals();
      add(g, geo, typeof mat === 'function' ? mat(i) : mat);
    });
    if (cap) prism(hi, y1 - 0.02, y1, typeof mat === 'function' ? mat(0) : mat);
  };
  /** thin bar from a to b: ridge tiles */
  const bar = (a: [number, number, number], b: [number, number, number]) => {
    const p = new THREE.Vector3(...a);
    const q = new THREE.Vector3(...b);
    const m = add(g, new THREE.BoxGeometry(0.28, 0.28, p.distanceTo(q)), ridgeMat);
    m.position.copy(p).add(q).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), q.sub(p).normalize());
  };

  const Z = 10.3;
  const END = 39.9;
  const CORNICE = 24.9;
  const ATTIC = 28.1;
  const PODIUM = 28.6;
  /** mirrors a quarter outline, given from the front axis to the side axis, to all four quarters */
  const quarters = (q: UV[]): UV[] => {
    const right: UV[] = [...q, ...q.map(([x, z]): UV => [x, -z]).reverse()];
    return [...right, ...right.map(([x, z]): UV => [-x, z]).reverse()];
  };
  const pavilion = quarters([[8, 17.6], [8, 16.9], [8.9, 13.6], [11, 13.6], [11, Z]]);
  const outline: UV[] = [];
  for (const [sx, sz] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    const q: UV[] = [[8, 17.6], [8, 16.9], [8.9, 13.6], [11, 13.6], [11, Z], [END, Z]];
    outline.push(...(sx * sz > 0 ? q : q.reverse()).map(([x, z]): UV => [x * sx, z * sz]));
  }

  // 1. Walls: banded ground floor, string course, banded wings and smooth pavilion, main cornice on modillions
  // the left portal leads into the State Hall (src/geometry/prunksaal), so there the wall is hollow
  const WAY_IN = -29.6, hollow = outline.flatMap((p, i): UV[] => {
    const q = outline[(i + 1) % outline.length], [a, b] = [Math.min(p[0], q[0]), Math.max(p[0], q[0])];
    if (p[1] !== Z || q[1] !== Z || a > WAY_IN - 2.1 || b < WAY_IN + 2.1) return [p];
    const cut: UV[] = [[WAY_IN - 2.1, Z], [WAY_IN - 2.1, 9.2], [WAY_IN + 2.1, 9.2], [WAY_IN + 2.1, Z]];
    return [p, ...(p[0] < q[0] ? cut : cut.reverse())];
  });
  prism(grow(hollow, 0.18), 0.62, 6.82, rusticMat); // above the foot that follows the ground
  prism(grow(outline, 0.18), 6.82, 8.5, rusticMat);
  prism(grow(hollow, 0.3), 0, 0.9, wallMat);
  prism(grow(outline, 0.38), 8.5, 8.8, trimMat);
  for (const s of [-1, 1]) prism(rect(s * 10.9, s * END, -Z, Z), 8.8, CORNICE - 0.1, rusticMat);
  prism(pavilion, 8.8, CORNICE - 0.1, wallMat);
  prism(grow(outline, 0.12), 22.4, 24.0, wallMat);
  prism(grow(outline, 0.32), 22.6, 22.8, trimMat);
  prism(grow(outline, 0.75), 24.3, 24.6, trimMat);
  prism(grow(outline, 0.95), 24.6, CORNICE, trimMat);
  prism(grow(outline, 0.9), CORNICE, CORNICE + 0.06, ledgeMat);
  outline.forEach(([ax, az], i) => {
    const [bx, bz] = outline[(i + 1) % outline.length];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 1.5 || Math.abs(ax + bx) > 2 * END - 1) return;
    const n = Math.round(len / 0.95);
    const nx = (az - bz) / len;
    const nz = (bx - ax) / len;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n;
      box(g, trimMat, 0.38, 0.3, 0.5, ax + (bx - ax) * t + nx * 0.35, 24.0, az + (bz - az) * t + nz * 0.35).rotation.y = Math.atan2(nx, nz);
    }
  });

  // 2. Bays
  const opening = (w: number, h: number, rise: number) => {
    const s = new THREE.Shape([new THREE.Vector2(-w / 2, 0), new THREE.Vector2(w / 2, 0), new THREE.Vector2(w / 2, h - rise)]);
    if (rise) {
      const r = (w * w) / 8 / rise + rise / 2;
      const a = Math.asin(Math.min(1, w / 2 / r));
      s.absarc(0, h - r, r, Math.PI / 2 - a, Math.PI / 2 + a, false);
    } else s.lineTo(-w / 2, h);
    s.closePath();
    return s;
  };
  const panel = (p: THREE.Object3D, mat: THREE.Material, x: number, y: number, w: number, h: number, rise: number, z: number, d = 0.1) =>
    add(p, new THREE.ExtrudeGeometry(opening(w, h, rise), { depth: d, bevelEnabled: false, curveSegments: 18 }), mat, x, y, z - d);
  const window = (p: THREE.Object3D, x: number, y: number, w: number, h: number, rise = 0) => {
    // A solid trim panel just 4 cm behind a pane breaks through it when
    // the two materials are simplified separately. Cut a real opening,
    // rebating the glass behind its edge, including on the angled returns.
    const sill = y < 8.5 ? 0.18 : 0;
    const frame = opening(w + 0.5, h + 0.45, rise ? rise + 0.1 : 0);
    const hole = opening(w, h, rise).getPoints(9);
    frame.holes.push(new THREE.Path(hole.map((v) => v.add(new THREE.Vector2(0, 0.2)))));
    add(p, new THREE.ExtrudeGeometry(frame, { depth: 0.27, bevelEnabled: false, curveSegments: 9 }), trimMat, x, y - 0.2, sill - 0.02);
    const pane = new THREE.ShapeGeometry(opening(w + 0.12, h + 0.12, rise ? rise + 0.06 : 0), 9);
    add(p, pane, glassMat, x, y - 0.06, sill + 0.11);
    box(p, trimMat, 0.12, h - 0.1, 0.08, x, y, sill + 0.15);
    box(p, trimMat, w, 0.12, 0.08, x, y + (h - rise) * (rise > w / 3 ? 1 : 0.55), sill + 0.15);
  };
  const pilaster = (p: THREE.Object3D, x: number) => {
    box(p, trimMat, 2.0, 1.6, 0.5, x, 8.8, 0.2);
    box(p, trimMat, 1.5, 11.0, 0.4, x, 10.4, 0.2);
    box(p, trimMat, 2.1, 0.25, 0.62, x, 22.1, 0.25);
    box(p, trimMat, 1.7, 0.7, 0.5, x, 21.4, 0.22);
    for (const s of [-0.85, 0.85]) add(p, strandGeometry([scroll(x + s, 21.75, 0.52, 0.34, Math.PI / 2, -Math.sign(s) * 1.4, 0.08, [[x, 22.05, 0.52]])]), trimMat);
  };
  /** turned baluster h high from y */
  const baluster = (p: THREE.Object3D, x: number, y: number, z: number, h: number) =>
    add(p, new THREE.LatheGeometry([[0.1, 0], [0.1, 0.08], [0.06, 0.12], [0.11, 0.26], [0.115, 0.38], [0.06, 0.64], [0.055, 0.78], [0.1, 0.86], [0.1, 1]].map(([r, t]) => new THREE.Vector2(r, t * h)), 12), trimMat, x, y, z);
  const balustrade = (p: THREE.Object3D, x: number, w: number) => {
    box(p, trimMat, w, 0.14, 0.24, x, 9.55, 0.24);
    const n = Math.round(w / 0.3);
    for (let k = 0; k < n; k++) baluster(p, x + ((k + 0.5) / n - 0.5) * w, 8.95, 0.24, 0.6);
  };
  const portal = (p: THREE.Object3D, x: number, balcony: number, way = false) => {
    if (way) {
      // frame and reveal round the opening, and the wall beside it; the leaves belong to the hall
      // both go up one side of the opening, over it and down the other
      const over = (o: THREE.Shape) => { const q = o.getPoints(18), n = q.findIndex((v) => v.x > 0 && v.y === 0); return [...q.slice(n), ...q.slice(0, n)].filter((v, i, all) => i === 0 || v.distanceTo(all[i - 1]) > 1e-4); };
      const hole = over(opening(3.4, 6.6, 1.6)).reverse(), low = (v: THREE.Vector2) => new THREE.Vector2(v.x, Math.max(0, v.y - 0.62));
      const round = new THREE.Shape([...over(opening(4.3, 7.1, 2.1)), ...hole]), wall = new THREE.Shape([new THREE.Vector2(2.2, 0), new THREE.Vector2(2.2, 6.2), new THREE.Vector2(-2.2, 6.2), new THREE.Vector2(-2.2, 0), ...hole.map(low)]);
      add(p, new THREE.ExtrudeGeometry(round, { depth: 1.02, bevelEnabled: false, curveSegments: 18 }), trimMat, x, 0, -0.6);
      add(p, new THREE.ExtrudeGeometry(wall, { depth: 0.3, bevelEnabled: false }), rusticMat, x, 0.62, -0.12);
    } else {
      panel(p, trimMat, x, 0, 4.3, 7.1, 2.1, 0.42, 0.3);
      panel(p, doorMat, x, 0.2, 3.4, 6.4, 1.6, 0.46);
      for (const s of [-0.8, 0.8]) panel(p, glassMat, x + s, 2.6, 0.95, 1.7, 0, 0.5);
      box(p, darkMat, 0.08, 4.6, 0.04, x, 0.2, 0.48);
    }
    box(p, trimMat, balcony, 0.3, 1.5, x, 8.5, 0.75);
    box(p, trimMat, balcony, 0.16, 0.2, x, 9.6, 1.35);
    for (const s of [-1, 0, 1]) box(p, trimMat, 0.4, 0.8, 0.24, x + s * (balcony / 2 - 0.2), 8.8, 1.35);
    const n = Math.floor((balcony / 2 - 0.6) / 0.3);
    for (const s of [-1, 1]) for (let k = 0; k < n; k++) baluster(p, x + s * (0.2 + ((k + 0.5) / n) * (balcony / 2 - 0.6)), 8.8, 1.35, 0.8);
    for (const s of [-1, 1]) {
      box(p, trimMat, 0.16, 0.96, 1.4, x + s * (balcony / 2 - 0.1), 8.8, 0.7);
      box(p, trimMat, 0.6, 1.1, 1.0, x + s * (balcony / 2 - 0.6), 7.4, 0.6);
    }
  };
  const keystone = (p: THREE.Object3D, x: number) => {
    const strands: Strand[] = [...shell(x, 22.6, 0.22, 0.62)];
    for (const s of [-1, 1]) strands.push(
      scroll(x + s * 0.72, 22.72, 0.24, 0.24, s > 0 ? Math.PI : 0, -s * 1.2, 0.09),
      leaf([[x + s * 0.85, 22.62, 0.22], [x + s * 1.2, 22.78, 0.24], [x + s * 1.6, 22.55, 0.2]], 0.13),
    );
    add(p, strandGeometry(strands), reliefMat);
  };
  const at = (x: number, z: number, ry: number) => {
    const p = new THREE.Group();
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    g.add(p);
    return p;
  };
  for (const [sz, ry] of [[1, 0], [-1, Math.PI]] as const) {
    const wing = at(0, sz * Z, ry);
    for (const s of [-1, 1]) {
      for (const x of [20.3, 25.8, 33.4, 38.9]) pilaster(wing, s * x);
      for (const x of [12.7, 17.5, 23, 36.2]) {
        window(wing, s * x, 2.7, 1.6, 3.4, 0.25);
        panel(wing, trimMat, s * x, 13.4, 2.5, 1.5, 1.2, 0.2, 0.25);
        panel(wing, reliefMat, s * x, 13.6, 1.8, 1.05, 0.9, 0.26);
        window(wing, s * x, 9.8, 1.6, 3.65);
        balustrade(wing, s * x, 1.9);
        window(wing, s * x, 16.3, 1.6, 3.65);
        panel(wing, trimMat, s * x, 20.35, 1.9, 1.45, 0, 0.16);
        panel(wing, x > 20 ? reliefMat : wallMat, s * x, 20.5, 1.6, 1.15, 0, 0.2);
      }
      box(wing, trimMat, 8.2, 0.22, 0.25, s * 15.2, 15.8, 0.1);
      for (const [x, w] of [[23.05, 4.0], [29.6, 6.1], [36.15, 4.0]]) box(wing, trimMat, w, 0.22, 0.25, s * x, 15.8, 0.1);
      window(wing, s * 29.6, 9.9, 2.6, 4.4);
      window(wing, s * 29.6, 16.3, 2.6, 6, 1.3);
      keystone(wing, s * 29.6);
      if (sz > 0) portal(wing, s * 29.6, 5.6, s < 0);
    }
    const mid = at(0, sz * 17.6, ry);
    for (const x of [-6.75, -3.75, 3.75, 6.75]) pilaster(mid, x);
    window(mid, 0, 16.3, 2.7, 5.9, 1.35);
    keystone(mid, 0);
    if (sz > 0) {
      portal(mid, 0, 5.2);
      panel(mid, trimMat, 0, 10.2, 3.7, 4.6, 0, 0.12);
      panel(mid, wallMat, 0, 10.4, 3.3, 4.2, 0, 0.16);
      panel(mid, trimMat, 0, 15.05, 3.7, 0.95, 0, 0.08);
      panel(mid, wallMat, 0, 15.13, 3.5, 0.79, 0, 0.1);
    }
    for (const s of [-1, 1]) {
      pilaster(at(s * 9.95, sz * 13.6, ry), 0);
      const side = at(s * 8.45, sz * 15.25, Math.atan2(s * 3.3, sz * 0.9));
      window(side, 0, 9.8, 1.7, 5, 0.85);
      balustrade(side, 0, 1.9);
      window(side, 0, 16.3, 1.7, 5, 0.85);
    }
  }

  // 3. Attic: panelled parapet over the wings, podium with the inscription over the pavilion, copper-covered ledges
  for (const s of [-1, 1]) {
    const ring = rect(s * 10.8, s * END, -Z, Z);
    prism(ring, CORNICE, ATTIC - 0.35, wallMat);
    prism(grow(ring, 0.18), ATTIC - 0.35, ATTIC - 0.03, trimMat);
    prism(grow(ring, -0.12), ATTIC - 0.1, ATTIC, ledgeMat);
    for (const sz of [-1, 1]) {
      for (const [x, w] of [[20.2, 1.6], [29.6, 9.4], [39.0, 1.6]]) box(g, trimMat, w, ATTIC - 0.3 - CORNICE, 0.24, s * x, CORNICE, sz * Z);
      for (const [x, w] of [[15.4, 7], [22.9, 3], [29.6, 6.6], [36.2, 3]]) box(g, reliefMat, w, 1.5, 0.1, s * x, 25.7, sz * (x === 29.6 ? Z + 0.1 : Z));
      for (const [x, w] of [[15.4, 6.7], [22.9, 2.7], [29.6, 6.3], [36.2, 2.7]]) box(g, wallMat, w, 1.3, 0.12, s * x, 25.8, sz * (x === 29.6 ? Z + 0.1 : Z));
    }
  }
  const crown = quarters([[7, 16.4], [7.9, 14.6], [8.9, 13.5], [10.9, 13.5], [10.9, Z]]);
  prism(crown, CORNICE, ATTIC - 0.35, wallMat);
  prism(grow(crown, 0.18), ATTIC - 0.35, ATTIC - 0.03, trimMat);
  prism(grow(crown, -0.12), ATTIC - 0.1, ATTIC, ledgeMat);
  for (const sz of [-1, 1]) {
    const podium = rect(-6.9, 6.9, sz * 12, sz * 17.75);
    prism(podium, CORNICE, PODIUM - 0.3, wallMat);
    prism(grow(podium, 0.25), PODIUM - 0.3, PODIUM - 0.02, trimMat);
    prism(grow(podium, 0.21), PODIUM - 0.1, PODIUM, ledgeMat);
  }
  const letters = document.createElement('canvas');
  letters.width = 2048;
  letters.height = 434;
  const ctx = letters.getContext('2d')!;
  ctx.scale(2048 / 1056, 434 / 224);
  ctx.fillStyle = '#f1ebde';
  ctx.fillRect(0, 0, 1056, 224);
  ctx.fillStyle = '#a98232';
  ctx.font = '600 38px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  [
    'CAROLVS . AVSTRIVS . D . LEOPOLDI . AVG . F . AVG . ROM . IMP . P . P',
    'BELLO . VBIQVE . CONFECTO . INSTAVRANDIS . FOVENDISQVE . LITERIS',
    'AVITAM . BIBLIOTHECAM . INGENTI . LIBRORVM . COPIA . AVCTAM',
    'AMPLIS . EXSTRVCTIS . AEDIBVS . PVBLICO . COMMODO . PATERE . IVSSIT',
    'CIƆIƆCCXXVI',
  ].forEach((line, i) => ctx.fillText(line, 528, 26 + i * 43, 1030));
  const lettersTex = new THREE.CanvasTexture(letters);
  lettersTex.colorSpace = THREE.SRGBColorSpace;
  lettersTex.anisotropy = 8;
  add(g, new THREE.PlaneGeometry(13.2, 2.8), flat('#ffffff', { map: lettersTex }), 0, 26.75, 17.77);

  // 4. Wing roofs: tiled ridge roof hipped in copper toward the dome, crossed by a two-tier roof behind each Atlas group
  const finial = (x: number, y: number, z: number, k = 1) => {
    add(g, new THREE.CylinderGeometry(0.3 * k, 0.55 * k, 0.9 * k, 20), ledgeMat, x, y + 0.3 * k, z);
    add(g, new THREE.LatheGeometry([[0.2, 0], [0.12, 0.3], [0.5, 0.8], [0.55, 1.1], [0.3, 1.45], [0.36, 1.6], [0, 1.95]].map(([r, h]) => new THREE.Vector2(r * k, h * k)), 20), goldMat, x, y + 0.7 * k, z);
  };
  const curve = (pts: UV[], n: number) => new THREE.SplineCurve(pts.map(([r, h]) => new THREE.Vector2(r, h))).getPoints(n);
  const urnProfile = [
    ...curve([[0.44, 0], [0.4, 0.1], [0.24, 0.3], [0.22, 0.42], [0.3, 0.55]], 8),
    ...curve([[0.3, 0.55], [0.56, 0.74], [0.71, 1.02], [0.72, 1.3], [0.52, 1.55]], 10),
    ...curve([[0.62, 1.6], [0.64, 1.67], [0.58, 1.75], [0.36, 1.92], [0.17, 2.04]], 7),
    ...curve([[0.12, 2.06], [0.17, 2.14], [0.12, 2.23], [0, 2.27]], 6),
  ];
  const urn = (x: number, y: number, z: number, k = 1) => {
    box(g, trimMat, 1.15 * k, 0.3 * k, 1.15 * k, x, y, z);
    add(g, new THREE.LatheGeometry(urnProfile.map((p) => p.clone().multiplyScalar(k)), 24), trimMat, x, y + 0.3 * k, z);
    // garlands over the shoulder, one handle at either side
    const hung = Array.from({ length: 33 }, (_, i): V3 => {
      const a = (i / 32) * 2 * Math.PI;
      return [x + Math.sin(a) * 0.74 * k, y + (1.62 - Math.abs(Math.sin(a * 2)) * 0.26) * k, z + Math.cos(a) * 0.74 * k];
    });
    add(g, strandGeometry([
      { pts: hung, r: hung.map((_, i) => (i % 2 ? 0.1 : 0.07) * k) },
      ...[-1, 1].map((s) => scroll(x + s * 0.82 * k, y + 1.5 * k, z, 0.22 * k, s > 0 ? Math.PI : 0, -s * 1.1, 0.07 * k)),
    ]), trimMat);
  };
  /** tall fluted vase under a domed lid */
  const krater = (x: number, y: number, z: number) => {
    box(g, trimMat, 1.4, 0.35, 1.4, x, y, z);
    const profile = [
      ...curve([[0.58, 0], [0.55, 0.12], [0.34, 0.3], [0.26, 0.45], [0.34, 0.56]], 8),
      ...curve([[0.36, 0.58], [0.52, 0.76], [0.54, 0.94], [0.46, 1.08]], 8),
      ...curve([[0.44, 1.1], [0.45, 1.35], [0.54, 1.7], [0.74, 1.98], [0.95, 2.1]], 12),
      ...curve([[1.0, 2.12], [1.0, 2.2], [0.9, 2.26]], 4),
      ...curve([[0.62, 2.28], [0.56, 2.44], [0.4, 2.58], [0.16, 2.66]], 8),
      ...curve([[0.12, 2.68], [0.18, 2.78], [0.12, 2.88], [0, 2.92]], 6),
    ];
    add(g, new THREE.LatheGeometry(profile, 32), trimMat, x, y + 0.35, z);
    add(g, strandGeometry(Array.from({ length: 12 }, (_, i) => {
      const a = (i / 12) * 2 * Math.PI;
      const on = (r: number, h: number): V3 => [x + Math.sin(a) * r, y + 0.35 + h, z + Math.cos(a) * r];
      return [
        { pts: [on(0.44, 1.12), on(0.45, 1.35), on(0.54, 1.7), on(0.76, 2.0)], r: [0.035, 0.05, 0.065, 0.02], n: 6 },
        leaf([on(0.36, 0.6), on(0.52, 0.78), on(0.54, 0.95), on(0.46, 1.08)], 0.1),
      ];
    }).flat()), trimMat);
  };
  const FOOT = 7.6;
  const RIDGE = 36.7;
  for (const s of [-1, 1]) {
    const base: UV[] = [[s * 10.6, FOOT], [s * END, FOOT], [s * END, -FOOT], [s * 10.6, -FOOT]];
    slope(base, ATTIC, [[s * 18.5, 0], [s * 38.2, 0], [s * 38.2, 0], [s * 18.5, 0]], RIDGE, (i) => (i === 3 ? seamMat : tileMat));
    const ring = (w: number, d: number) => rect(s * 29.6 - w, s * 29.6 + w, -d, d);
    slope(ring(8.8, FOOT), ATTIC, ring(7.4, 6.6), 31.4, tileMat, true);
    prism(ring(7.5, 6.7), 31.4, 31.6, darkMat);
    prism(ring(7.8, 7.0), 31.6, 31.85, darkMat);
    slope(ring(7.8, 7.0), 31.85, ring(0, 0), RIDGE + 0.3, tileMat);
    bar([s * 18.5, RIDGE, 0], [s * 38.2, RIDGE, 0]);
    for (const sz of [-1, 1]) {
      bar([s * 10.6, ATTIC, sz * FOOT], [s * 18.5, RIDGE, 0]);
      for (const e of [-1, 1]) {
        bar([s * 29.6 + e * 7.8, 31.9, sz * 7.0], [s * 29.6, RIDGE + 0.3, 0]);
        bar([s * 29.6 + e * 8.8, ATTIC, sz * FOOT], [s * 29.6 + e * 7.4, 31.4, sz * 6.6]);
      }
      for (const x of [20.2, 39]) urn(s * x, ATTIC, sz * 9.2);
    }
    finial(s * 18.5, RIDGE, 0);
    finial(s * 29.6, RIDGE + 0.2, 0);
  }

  // 5. Dome: flared tiled drum, dark eaves, copper skirt, second eaves and copper hipped top
  const tiers: Array<[number, UV[]]> = [
    [ATTIC, quarters([[5.3, 12.95], [6.5, 11.7], [8.0, 10.0], [9.6, 7.8]])],
    [30.2, quarters([[5.0, 12.9], [6.0, 11.4], [7.3, 9.7], [8.8, 7.4]])],
    [32.4, quarters([[4.6, 12.85], [5.6, 11.2], [6.9, 9.4], [8.3, 7.1]])],
    [34.3, quarters([[4.5, 12.8], [5.4, 11.1], [6.7, 9.3], [8.1, 7.0]])],
  ];
  for (let i = 1; i < tiers.length; i++) slope(tiers[i - 1][1], tiers[i - 1][0], tiers[i][1], tiers[i][0], tileMat, i === 3);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      for (let i = 1; i < tiers.length; i++) {
        const [[xa, za], [xb, zb]] = [tiers[i - 1][1][0], tiers[i][1][0]];
        bar([sx * xa, tiers[i - 1][0], sz * za], [sx * xb, tiers[i][0], sz * zb]);
      }
  const eaves = quarters([[4.6, 13.9], [5.8, 12.0], [7.2, 10.2], [9.0, 7.4]]);
  slope(tiers[3][1], 34.3, eaves, 34.6, darkMat, true);
  prism(eaves, 34.6, 34.9, darkMat);
  const waist = quarters([[3.3, 11.2], [4.2, 9.7], [5.1, 8.3], [6.4, 6.2]]);
  slope(eaves, 34.9, waist, 37.4, seamMat, true);
  prism(grow(waist, 0.15), 37.35, 37.55, darkMat);
  prism(grow(waist, 0.4), 37.55, 37.8, darkMat);
  slope(grow(waist, 0.4), 37.8, quarters([[0, 5], [0, 5], [0, 5], [0, 5]]), 41.0, seamMat);
  for (const sz of [-1, 1]) {
    finial(0, 40.8, sz * 5, 1.15);
    // arched dormer behind the chariot
    panel(at(0, sz * 13.0, sz > 0 ? 0 : Math.PI), trimMat, 0, PODIUM, 4.3, 3.7, 2.0, 0, 0.6);
    panel(at(0, sz * 13.04, sz > 0 ? 0 : Math.PI), glassMat, 0, PODIUM + 0.2, 3.3, 3.0, 1.5, 0);
    for (const sx of [-1, 1]) {
      const eye = at(sx * 9.1, sz * 10.2, Math.atan2(sx * 0.82, sz * 0.57));
      panel(eye, seamMat, 0, ATTIC, 3.0, 6.1, 1.4, -0.3, 2.6);
      panel(eye, trimMat, 0, ATTIC, 3.6, 6.4, 1.7, 0, 0.5);
      panel(eye, glassMat, 0, ATTIC + 1.1, 2.1, 4.5, 1.05, 0.05);
      panel(eye, trimMat, 0, ATTIC + 1.1, 0.14, 4.4, 0, 0.1);
      panel(eye, trimMat, 0, ATTIC + 4.4, 2.1, 0.14, 0, 0.1);
      panel(eye, trimMat, 0, ATTIC, 4.0, 0.9, 0, 0.2, 0.7);
      for (const e of [-1, 1]) panel(eye, trimMat, e * 1.75, ATTIC + 3.7, 0.9, 0.4, 0, 0.15, 0.6);
      add(eye, strandGeometry([...shell(0, ATTIC + 6.1, 0.05, 0.7), scroll(-0.75, ATTIC + 6.2, 0.05, 0.26, 0, 1.2, 0.09), scroll(0.75, ATTIC + 6.2, 0.05, 0.26, Math.PI, -1.2, 0.09)]), trimMat);
      krater(sx * 6.3, PODIUM, sz * 14.1);
      add(g, new THREE.CylinderGeometry(0.42, 0.42, 1.5, 28).rotateX(Math.PI / 2), trimMat, sx * 10.1, ATTIC + 0.4, sz * 12.7);
      add(g, strandGeometry([scroll(sx * 10.1, ATTIC + 0.4, sz * 13.46, 0.36, Math.PI / 2, sx * 1.6, 0.06)]), trimMat);
    }
  }

  // 6. Lower corner block between the library and the neighbouring wings
  const annex: UV[] = [[33, -Z], [33, -17.4], [33.7, -18], [50.5, -19.4], [51.1, -14.8], [54.2, Z], [END, Z], [END, -Z]];
  prism(annex, 0, CORNICE - 0.1, rusticMat);
  prism(annex, CORNICE - 0.1, CORNICE, ledgeMat);
  slope([[END, Z], [54, Z], [51.6, -Z], [END, -Z]], CORNICE, [[44, 4], [48.5, 4], [47, -4], [44, -4]], 31, tileMat, true);

  g.traverse((o) => {
    const geo = (o as THREE.Mesh).geometry as THREE.BufferGeometry | undefined;
    geo?.setAttribute('aBld', new THREE.Float32BufferAttribute(new Float32Array(geo.getAttribute('position').count).fill(buildingIdx + 1), 1));
  });
  return g;
}

// ============================================================================
// 4. WINGS AROUND IN DER BURG: LEOPOLDINISCHER TRAKT, AMALIENBURG, REICHSKANZLEITRAKT
// Fronts and roof pieces in the frame of the Neue Burg, laid before the walls of the city model.
// Photos: reference/streets/meta-neue-burg.json
// ============================================================================

type Pt = [number, number];
type V3 = [number, number, number];

/** a front of length |ab| with its middle at 0, from a to b as seen from outside, left to right */
const lay = (p: Part, q: Part, a: Pt, b: Pt) => p.add(q, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]));

/** face of the plaster before the wall of the city model */
const FACE = 0.32;

interface Sash {
  frame: Tint;
  bars: Tint;
  /** height of the ledge above the frame */
  hood?: number;
  /** round head */
  round?: boolean;
  panes?: number;
}

function sash(p: Part, cx: number, w: number, y0: number, y1: number, o: Sash, z = FACE) {
  const h = w / 2;
  const s = 0.2;
  if (o.round) {
    p.pane('glass', cx, h, y0, y1 - h, z + 0.03);
    p.arc(o.frame, cx, y1 - h, h, h + s, z, z + 0.14, 0, Math.PI, 8);
    p.arc(o.bars, cx, y1 - h, h - 0.08, h, z, z + 0.08, 0, Math.PI, 8);
  } else {
    p.quad('glass', [cx - h, y0, z + 0.03], [cx + h, y0, z + 0.03], [cx + h, y1, z + 0.03], [cx - h, y1, z + 0.03]);
    p.box(o.frame, cx - h - s, cx + h + s, y1, y1 + s, z, z + 0.14);
    p.box(o.bars, cx - h, cx + h, y1 - 0.08, y1, z, z + 0.08);
  }
  const top = o.round ? y1 - h : y1;
  for (const e of [-1, 1]) {
    p.box(o.frame, cx + e * (h + s / 2) - s / 2, cx + e * (h + s / 2) + s / 2, y0, top, z, z + 0.14);
    p.box(o.bars, cx + e * (h - 0.04) - 0.04, cx + e * (h - 0.04) + 0.04, y0, top, z, z + 0.08);
  }
  p.box(o.frame, cx - h - s - 0.08, cx + h + s + 0.08, y0 - 0.18, y0, z, z + 0.26);
  p.box(o.bars, cx - 0.05, cx + 0.05, y0, o.round ? y1 - 0.05 : y1, z, z + 0.08);
  const n = o.panes ?? 3;
  for (let i = 1; i < n; i++) p.box(o.bars, cx - h, cx + h, y0 + ((top - y0) * i) / n - 0.035, y0 + ((top - y0) * i) / n + 0.035, z, z + 0.07);
  if (o.hood) {
    p.box(o.frame, cx - h - 0.42, cx + h + 0.42, o.hood - 0.16, o.hood, z, z + 0.5);
    p.box(o.frame, cx - h - 0.26, cx + h + 0.26, o.hood - 0.32, o.hood - 0.16, z, z + 0.3);
  }
}

/** courses of flat blocks with dark joints, clear of the openings [x0, x1, y0, y1] */
function courses(p: Part, m: Tint, x0: number, x1: number, y0: number, y1: number, holes: Array<[number, number, number, number]> = [], step = 0.52, z = FACE) {
  const n = Math.max(1, Math.round((y1 - y0) / step));
  const h = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const [a, b] = [y0 + i * h, y0 + (i + 1) * h - 0.09];
    let runs: Pt[] = [[x0, x1]];
    for (const [l, r, lo, hi] of holes) if (hi > a && lo < b) runs = runs.flatMap(([s, e]): Pt[] => [[s, Math.min(e, l)], [Math.max(s, r), e]]).filter(([s, e]) => e - s > 0.1);
    for (const [s, e] of runs) p.box(m, s, e, a, b, z, z + 0.1, false, i % 2 ? 0.97 : 1);
  }
}

/** archway through the wing, dark or open */
function passage(p: Part, m: Tint, cx: number, hw: number, spring: number, z = FACE, open = false) {
  if (!open) p.pane('dark', cx, hw, STREET, spring, z + 0.12, 12);
  p.arc(m, cx, spring, hw, hw + 0.5, z, z + 0.24, 0, Math.PI, 12);
  for (const s of [-1, 1]) p.box(m, cx + s * (hw + 0.25) - 0.25, cx + s * (hw + 0.25) + 0.25, STREET, spring, z, z + 0.24);
}

/** front of a wing with its open archways [middle, half width, spring] */
function pierced(p: Part, m: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, gates: Array<[number, number, number]>) {
  const list = [...gates].sort((a, b) => a[0] - b[0]);
  list.forEach(([cx, hw, spring], i) => p.arched(m, i ? (list[i - 1][0] + cx) / 2 : x0, i + 1 < list.length ? (cx + list[i + 1][0]) / 2 : x1, y0, y1, cx, hw, spring, z0, z1));
}
/** plinth between the archways */
function between(p: Part, m: Tint, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, gates: Array<[number, number, number]>) {
  const list = [...gates].sort((a, b) => a[0] - b[0]), ends = [x0, ...list.flatMap(([cx, hw]) => [cx - hw, cx + hw]), x1];
  for (let i = 0; i < ends.length; i += 2) p.box(m, ends[i], ends[i + 1], y0, y1, z0, z1);
}

/** tiles laid just over a slope: eave left to right seen from outside, then the ridge right to left */
function tiles(p: Part, ...corners: [V3, V3, V3, V3]) {
  const [a, b, c, d] = corners.map(([x, y, z]): V3 => [x, y + 0.06, z]);
  p.quad('tileBrown', a, b, c, d);
}

/** copper-domed dormer, its window toward +z */
function dormer(): Part {
  const p = new Part();
  p.box('copper', -1.3, 1.3, -0.35, 0, -2.5, 0.3);
  p.box('chalk', -1, 1, 0, 1.75, -4, 0);
  sash(p, 0, 1.1, 0.3, 1.45, { frame: 'chalk', bars: 'white' }, 0);
  p.box('chalk', -1.15, 1.15, 1.75, 1.95, -4, 0.15);
  // square bell roof
  const steps: Pt[] = [[1.45, 1.95], [1.36, 2.35], [1.2, 2.85], [0.95, 3.3], [0.55, 3.65], [0.2, 3.95], [0.08, 4.4]];
  for (let i = 0; i + 1 < steps.length; i++) {
    const [[r, y], [s, t]] = [steps[i], steps[i + 1]];
    const c = (q: number, h: number, k: number): [number, number, number] => [[-1, 1, 1, -1][k] * q, h, [1, 1, -1, -1][k] * q - 1.25];
    for (let k = 0; k < 4; k++) p.quad('copper', c(r, y, k), c(r, y, (k + 1) % 4), c(s, t, (k + 1) % 4), c(s, t, k), k % 2 ? 0.92 : 1);
  }
  p.limb('copper', [0, 4.3, -1.25], [0, 5.5, -1.25], 0.08, 0.03, 5);
  p.ball('copper', [0, 4.9, -1.25], 0.17, 14);
  return p;
}

/** white chimney stack of stepped rings: middle, size in x and z, foot and top */
function chimney(p: Part, x: number, z: number, w: number, d: number, y0: number, y1: number) {
  p.box('chalk', x - w / 2, x + w / 2, y0, y1, z - d / 2, z + d / 2, true);
  for (let y = y1 - 0.25, i = 0; i < 4; y -= 0.62, i++) p.box('white', x - w / 2 - 0.08, x + w / 2 + 0.08, y - 0.2, y, z - d / 2 - 0.08, z + d / 2 + 0.08, true);
}

function leopoldineWing(): Part {
  const p = new Part();

  // Heldenplatz: grooved strips between the axes
  {
    const [a, b]: Pt[] = [[113.5, -245.6], [112.4, -117.4]];
    const q = new Part();
    const L = 128.2;
    const at = (z: number) => z + 181.5;
    const gates: Array<[number, number, number]> = [[at(-123), 1.9, 2.4], [at(-130.4), 1.3, 2.3]];
    pierced(q, 'cream', -L / 2, L / 2, STREET, 22.6, -0.3, FACE, gates);
    const holes = gates.map(([x, w, s]): [number, number, number, number] => [x - w - 0.55, x + w + 0.55, 0, s + w + 0.5]);
    const clear = (x: number, y: number) => holes.every(([l, r, , top]) => x + 1.1 < l || x - 1.1 > r || y > top);
    const white: Sash = { frame: 'chalk', bars: 'white' };
    const bays = Array.from({ length: 25 }, (_, i) => at(-243 + i * 5));
    for (const x of bays) if (clear(x, 1.6)) holes.push([x - 1.05, x + 1.05, 1.1, 3.3]);
    courses(q, 'creamShade', -L / 2, L / 2, 0.9, 4.6, holes);
    between(q, 'creamShade', -L / 2, L / 2, STREET, 0.9, 0, FACE + 0.2, gates);
    q.box('creamShade', -L / 2, L / 2, 4.6, 5, 0, FACE + 0.16);
    for (const [x, w, s] of gates) passage(q, 'creamShade', x, w, s, FACE, true);
    for (const x of bays) {
      if (clear(x, 1.6)) sash(q, x, 1.4, 1.5, 3, { ...white, panes: 2 });
      if (clear(x, 5.6)) sash(q, x, 1.4, 5.7, 7.2, { ...white, hood: 7.9 });
      sash(q, x, 1.5, 9.1, 13, { ...white, hood: 13.9, panes: 5 });
      sash(q, x, 1.5, 15, 17.8, { ...white, panes: 4 });
      q.box('creamShade', x - 0.8, x + 0.8, 18.5, 19.4, FACE, FACE + 0.06);
      sash(q, x, 1.4, 20.1, 21.2, { ...white, panes: 2 });
    }
    for (let i = 0; i <= 25; i++) {
      const x = at(-245.3 + i * 5);
      if (x > L / 2) continue;
      if (clear(x, 5)) q.box('creamShade', x - 0.85, x + 0.85, 5, 6.6, FACE, FACE + 0.12);
      for (const s of [-0.42, 0.42]) q.box('creamShade', x + s - 0.3, x + s + 0.3, 6.6, 17.6, FACE, FACE + 0.14);
      q.box('creamShade', x - 0.95, x + 0.95, 17.6, 18.2, FACE, FACE + 0.2);
      q.prism('creamShade', [[x, 18.3], [x + 0.42, 21.5], [x - 0.42, 21.5]], FACE, FACE + 0.24);
    }
    for (let i = 0; i < 75; i++) q.cheek('cream', -L / 2 + ((i + 0.5) * L) / 75, 0.36, [[FACE, 21.6], [FACE + 0.3, 21.7], [FACE + 0.75, 22.6], [FACE, 22.6]]);
    q.box('cream', -L / 2, L / 2, 22.6, 22.85, -0.3, FACE + 0.8);
    q.box('copper', -L / 2, L / 2, 22.85, 23.1, -0.2, FACE + 1);
    lay(p, q, a, b);
  }

  // In der Burg: plain wall, every window under its own ledge
  {
    const [a, b]: Pt[] = [[133.9, -101], [134.1, -221.4]];
    const q = new Part();
    const L = 120.4;
    const at = (z: number) => -161.2 - z;
    const tan: Sash = { frame: 'sand', bars: 'sash' };
    const gates: Array<[number, number, number]> = [[at(-123), 1.9, 2.4], [at(-130.4), 1.3, 2.3], [at(-110), 1.3, 2.3]];
    const open = gates.slice(0, 2);
    pierced(q, 'plaster', -L / 2, L / 2, STREET, 22.2, -0.3, FACE, open);
    between(q, 'sand', -L / 2, L / 2, STREET, 0.95, 0, FACE + 0.1, open);
    // the third one leads into the Festsaaltrakt
    gates.forEach(([x, w, s], i) => passage(q, 'sand', x, w, s, FACE, i < 2));
    for (let k = -4; k < 20; k++) {
      const x = at(-123 - k * 4.96);
      const clear = (y: number) => gates.every(([g, w, s]) => Math.abs(x - g) > w + 1.5 || y > s + w + 0.6);
      // doors as photographed toward the Amalienburg
      const arched = [13, 16, 18].includes(k);
      const door = [8, 9, 14].includes(k);
      if (clear(1.3)) {
        if (arched) {
          q.pane('sash', x, 1.05, STREET, 2.2, FACE + 0.12);
          q.arc('sand', x, 2.2, 1.05, 1.35, FACE, FACE + 0.2, 0, Math.PI, 16);
          for (const s of [-1, 1]) q.box('sand', x + s * 1.2 - 0.15, x + s * 1.2 + 0.15, STREET, 2.2, FACE, FACE + 0.2);
          q.box('sand', x - 0.9, x + 0.9, 3.9, 4.15, FACE, FACE + 0.4);
        } else if (door) {
          sash(q, x, 1.5, STREET + 0.1, 3.8, { ...tan, hood: 4.4, panes: 2 });
          q.box('sash', x - 0.7, x + 0.7, STREET, 2.5, FACE, FACE + 0.12);
        } else sash(q, x, 1.5, 1.3, 3.8, { ...tan, hood: 4.4 });
      }
      if (clear(6.1)) sash(q, x, 1.5, 6.1, 7.8, { ...tan, hood: 8.5 });
      sash(q, x, 1.6, 9.5, 13, { ...tan, hood: 13.8, panes: 4 });
      sash(q, x, 1.5, 14.9, 17.6, { ...tan, hood: 18.4 });
      sash(q, x, 1.5, 19.8, 21.1, { ...tan, panes: 2 });
    }
    for (const z of [-105.6, -145.3, -165.2, -184.9, -204.8]) q.box('iron', at(z) - 0.08, at(z) + 0.08, STREET, 22, FACE, FACE + 0.2);
    for (let i = 0; i < 80; i++) q.box('sand', -L / 2 + ((i + 0.5) * L) / 80 - 0.12, -L / 2 + ((i + 0.5) * L) / 80 + 0.12, 21.75, 22.1, FACE, FACE + 0.6);
    q.box('plaster', -L / 2, L / 2, 22.1, 22.35, -0.3, FACE + 0.65);
    q.box('copper', -L / 2, L / 2, 22.35, 22.6, -0.2, FACE + 0.85);
    // the wall of the southern part is higher
    q.box('plaster', -L / 2, at(-127.2), 22.6, 23.9, -0.3, 0.1);
    lay(p, q, a, b);
  }

  // block on the way to the Ballhausplatz
  {
    const q = new Part();
    const L = 10;
    const at = (x: number) => x - 139.1;
    q.box('plaster', -L / 2, L / 2, STREET, 22.1, -0.6, 0.1);
    const g = at(141.1);
    const w = at(135.9);
    courses(q, 'sand', -L / 2, L / 2, STREET, 9.9, [[g - 2.65, g + 2.65, 0, 9.55], [w - 1.2, w + 1.2, STREET, 9.3]], 0.52, 0.1);
    for (const [l, r] of [[w + 1.3, g - 1.4], [g + 1.4, L / 2]]) courses(q, 'sand', l, r, 9.9, 17, [], 0.52, 0.1);
    q.box('sandLight', -L / 2, L / 2, 9.9, 10.5, 0, 0.26);
    passage(q, 'sand', g, 2.15, 6.9, 0.1);
    q.pane('plaster', g, 2.15, 4.8, 6.9, 0.26, 12);
    const tan: Sash = { frame: 'sandLight', bars: 'sash' };
    sash(q, g, 1.4, 5.9, 8, tan, 0.28);
    sash(q, w, 1.5, 6.1, 8.4, { ...tan, hood: 9.2 }, 0.1);
    q.box('sash', w - 0.75, w + 0.75, STREET, 3.9, 0.1, 0.24);
    for (const x of [w, g]) {
      sash(q, x, 1.5, 11.8, 14.9, { ...tan, hood: 15.7 }, 0.1);
      sash(q, x, 1.5, 19.6, 20.8, { ...tan, panes: 2 }, 0.1);
    }
    q.box('sandLight', -L / 2, L / 2, 21.8, 22.2, -0.6, 0.6);
    lay(p, q, [134.1, -221.2], [144.1, -221.2]);
  }

  // Ballhausplatz: two towers, arcade between them and the porch
  {
    const snow: Sash = { frame: 'white', bars: 'sash' };
    const wall = new Part();
    wall.box('chalk', -13.1, 13.1, 16.4, 22.6, -0.3, 0.2);
    for (const x of [-3.9, 1.3, 7]) sash(wall, x, 1.5, 20, 21.2, { ...snow, panes: 2 }, 0.2);
    for (const x of [-3.9, 1.3]) sash(wall, x, 1.5, 16.6, 18.2, { ...snow, hood: 18.8, panes: 2 }, 0.2);
    for (let x = -11.6; x < 12; x += 1.3) if ([-3.9, 1.3, 7].every((w) => Math.abs(w - x) > 1.2)) wall.box('white', x - 0.3, x + 0.3, 18.9, 22, 0.2, 0.32);
    wall.box('white', -13.1, 13.1, 22, 22.6, -0.3, 0.8);
    wall.box('copper', -13.1, 13.1, 22.6, 22.85, -0.2, 1);
    for (const s of [-1, 1]) wall.box('chalk', s * 12.05 - 1.05, s * 12.05 + 1.05, STREET, 22.6, -0.3, 0.2);
    lay(p, wall, [139.6, -245.6], [113.4, -245.6]);

    for (const [a, b] of [[[137.7, -248.95], [132.3, -249.45]], [[120.6, -249.65], [115.6, -249.25]]] as Pt[][]) {
      const q = new Part();
      q.box('chalk', -2.8, 2.8, STREET, 18, -0.4, 0.25);
      for (const [y, t] of [[1, 8.6], [9.4, 14.8], [15.4, 17.4]]) for (const s of [-1, 1]) courses(q, 'white', s > 0 ? 1.3 : -2.7, s > 0 ? 2.7 : -1.3, y, t, [], 0.55, 0.25);
      for (const [y, t, h] of [[2.2, 3.7, 4.3], [5.6, 6.8, 0], [9.8, 11.6, 12.2], [12.8, 13.9, 0]]) sash(q, 0, 1.2, y, t, { ...snow, hood: h || undefined, panes: 2 }, 0.25);
      q.arc('white', 0, 16.4, 0.55, 0.85, 0.25, 0.42, 0, Math.PI * 2, 24);
      q.ball('glass', [0, 16.4, 0.25], [0.55, 0.55, 0.05], 24);
      for (const y of [0.7, 8.9, 15.1]) q.box('white', -2.75, 2.75, y, y + 0.3, -0.4, 0.55);
      q.box('white', -2.8, 2.8, 17.6, 18.2, -0.4, 0.8);
      q.box('chalk', -2.8, 2.8, 18.2, 18.7, -0.4, 0.9);
      lay(p, q, a, b);
    }
    for (const [a, b] of [[[137.7, -245.8], [137.7, -248.9]], [[115.55, -249.2], [115.55, -245.6]]] as Pt[][]) {
      const q = new Part();
      q.box('chalk', -1.8, 1.8, STREET, 18.7, -0.3, 0.2);
      for (const y of [8.9, 15.1, 17.8]) q.box('white', -1.8, 1.8, y, y + 0.3, 0, 0.45);
      lay(p, q, a, b);
    }

    const arcade = new Part();
    arcade.box('chalk', -5.85, 5.85, 8, 15, -0.3, 0.1);
    for (let i = -2; i <= 2; i++) sash(arcade, i * 2.3, 1.45, 10, 13.7, { ...snow, round: true, panes: 2 }, 0.1);
    for (let i = -3; i < 3; i++) arcade.pilaster((i + 0.5) * 2.3, 0.1, 9.8, 14.2, 0.5, 0.25);
    arcade.box('white', -5.85, 5.85, 14.2, 15.1, -0.3, 0.6);
    arcade.balusters(-5.7, 5.7, 15.1, 16.3, 0.25);
    lay(p, arcade, [132.3, -250.2], [120.6, -250.2]);

    const middle = new Part();
    middle.box('chalk', -3.9, 3.9, STREET, 9.2, -0.3, 0.2);
    courses(middle, 'white', -3.9, 3.9, 1, 7.6, [[-1.1, 1.1, 1.9, 6]], 0.6, 0.2);
    sash(middle, 0, 1.4, 2.2, 5.6, { ...snow, round: true, panes: 3 }, 0.2);
    middle.box('white', -4, 4, 7.8, 8.2, -0.3, 0.6);
    middle.box('white', -4, 4, 9, 9.3, -0.3, 0.4);
    lay(p, middle, [129.9, -254.35], [123.7, -254.4]);
    for (const [a, b] of [[[134.1, -249.4], [130.3, -254]], [[123.1, -254], [119.1, -249.7]]] as Pt[][]) {
      const q = new Part();
      q.box('chalk', -3, 3, STREET, 9.2, -0.3, 0.2);
      q.pane('oak', 0, 1.15, STREET, 4.6, 0.26);
      q.box('sash', -0.04, 0.04, STREET, 4.2, 0.2, 0.32);
      q.box('oak', -1.15, 1.15, 4.1, 4.4, 0.2, 0.36);
      for (const s of [-1, 1]) q.box('glass', s * 0.55 - 0.2, s * 0.55 + 0.2, 1.6, 3.4, 0.2, 0.3);
      q.ball('glass', [0, 5, 0.27], [0.5, 0.6, 0.04], 24);
      q.arc('white', 0, 4.6, 1.2, 1.7, 0.2, 0.42, 0, Math.PI, 20);
      for (const s of [-1, 1]) q.box('white', s * 1.45 - 0.25, s * 1.45 + 0.25, STREET, 4.6, 0.2, 0.42);
      for (const s of [-1, 1]) q.pilaster(s * 2.5, 0.2, STREET, 7.6, 0.8, 0.25);
      q.box('white', -3, 3, 7.8, 8.2, -0.3, 0.6);
      q.box('white', -3, 3, 9, 9.3, -0.3, 0.4);
      lay(p, q, a, b);
    }
  }

  // brown tiles on the slopes that lie in shadow on the orthophoto
  tiles(p, [134.4, 22.65, -127.2], [134.4, 22.65, -221.4], [127.3, 31.2, -221.4], [127.3, 31.2, -127.2]);
  tiles(p, [134.2, 24, -101.4], [134.2, 24, -127.2], [127.8, 32.2, -127.2], [127.8, 32.2, -101.4]);
  tiles(p, [139, 23.15, -245.6], [113.4, 22.95, -245.7], [119.9, 31.2, -239.2], [134.2, 31.2, -239.3]);
  for (const z of [-229.9, -209.8, -188.8, -170.2, -150.9, -130.5]) p.add(dormer(), 113.9, 24.2, z, -Math.PI / 2);
  for (const z of [-215, -198.8, -183.8, -169.9, -155.7, -140.9, -125.4]) p.add(dormer(), 133.2, 23.8, z, Math.PI / 2);
  // places from the orthophoto: x, z, length in z
  for (const [x, z, d] of [[127.8, -196, 3.2], [127.5, -181.6, 2.4], [127.8, -167.6, 3], [127.3, -162.5, 2.4], [127, -134.1, 2.4], [125.2, -148.4, 2.9], [127.4, -116.1, 1.6],
    [121.3, -212.4, 3], [122.2, -222.7, 2.4], [126.3, -223, 1.9], [120.8, -172.5, 3.3], [120.7, -167.6, 3.8], [120.7, -153.6, 3.8], [120.7, -143, 3], [120.1, -132.5, 2.8], [120.1, -128.6, 2.8], [121.8, -178, 1.9], [122.6, -196, 2.3]]) chimney(p, x, z, 1, d, 28, 35.4);
  chimney(p, 133.4, -241, 1, 2.8, 24, 33.6);
  chimney(p, 129.6, -232.4, 1, 2.2, 27, 34);
  chimney(p, 123.9, -239.8, 1.4, 1.1, 30, 35.4);
  for (const [x, z, w] of [[123.9, -234.6, 2.9], [122.4, -207.1, 2.9], [121.8, -119.3, 2.2], [123.2, -181.1, 1.4], [127.3, -207.4, 1], [123.3, -203.2, 1], [123.2, -184, 1], [123.2, -162.5, 1], [126.3, -142.9, 1], [122, -126.7, 1]]) chimney(p, x, z, 1, w, 30, 34);
  for (const x of [126.8, 121]) p.limb('white', [x, 31, -238], [x, 38.6, -238], 0.09, 0.05, 5);
  return p;
}

function amalienWing(): Part {
  const p = new Part();
  const q = new Part();
  const L = 54.2;
  const at = (x: number) => x - 171.3;
  const clock = at(169.1);
  const bays = [...[4, 3, 2, 1].map((k) => at(169.1 - 5.3 * k)), clock, ...[1, 2, 3, 4, 5, 6].map((k) => at(169.1 + 4.6 * k))];
  const tan: Sash = { frame: 'sandLight', bars: 'sash' };
  q.box('plaster', -L / 2, L / 2, STREET, 19.7, -0.3, FACE);
  // rusticated base and strips between white window panels
  courses(q, 'sandLight', -L / 2, L / 2, STREET, 5.4, bays.map((x) => (x === clock ? [x - 2, x + 2, 0, 5.2] : [x - 1, x + 1, 1.5, 4])));
  const edges = [-L / 2, ...bays.slice(1).flatMap((x, i) => [(bays[i] + x) / 2 - 0.85, (bays[i] + x) / 2 + 0.85]), L / 2];
  for (let i = 0; i < edges.length; i += i ? 2 : 1) {
    const [l, r] = i ? [edges[i], edges[i + 1]] : [edges[0], bays[0] - 1.35];
    if (i + 1 < edges.length) courses(q, 'sandLight', l, r, 6.2, 19, [[l - 1, r + 1, 10.4, 12]]);
  }
  for (const y of [5.4, 6, 10.5, 11.5]) q.box('sandLight', -L / 2, L / 2, y, y + 0.24, 0, FACE + 0.2);
  for (const x of bays) {
    if (x !== clock) {
      sash(q, x, 1.5, 1.8, 3.7, tan);
      for (let i = -2; i <= 2; i++) q.box('iron', x + i * 0.27 - 0.025, x + i * 0.27 + 0.025, 1.8, 3.7, FACE + 0.1, FACE + 0.16);
      sash(q, x, 1.6, 17.7, 18.8, { ...tan, panes: 2 });
    }
    sash(q, x, 1.6, 6.6, 9, { ...tan, hood: 9.8 });
    sash(q, x, 1.6, 12.1, 15.1, { ...tan, hood: 15.9 });
  }
  // gate
  q.pane('sash', clock, 1.52, STREET, 3.15, FACE + 0.12, 12);
  q.box('iron', clock - 1.5, clock + 1.5, 2.4, 2.55, FACE, FACE + 0.18);
  q.box('iron', clock - 0.06, clock + 0.06, 2.5, 4.6, FACE, FACE + 0.18);
  for (let i = 0; i < 9; i++) q.arc('sand', clock, 3.15, 1.55, i === 4 ? 2.9 : 2.35, FACE, FACE + 0.22, (Math.PI * i) / 9 + 0.02, (Math.PI * (i + 1)) / 9 - 0.02, 1);
  for (const s of [-1, 1]) {
    q.box('sand', clock + s * 1.85 - 0.3, clock + s * 1.85 + 0.3, STREET, 3.1, FACE, FACE + 0.22);
    // sentry niche of stone
    q.lathe('sandLight', [[0.6, STREET], [0.6, 0.5], [0.5, 0.55], [0.5, 2.4], [0.66, 2.5], [0.66, 2.75], [0.4, 3], [0, 3.15]], clock + s * 3, FACE + 0.6, 10);
    q.box('dark', clock + s * 3 - 0.24, clock + s * 3 + 0.24, 0.6, 2.1, FACE + 0.7, FACE + 1.12);
  }
  // sundial
  q.box('tile', clock - 2.2, clock + 2.2, 15.95, 19.2, FACE, FACE + 0.1);
  q.box('sandLight', clock - 1.95, clock + 1.95, 16.2, 18.95, FACE, FACE + 0.13);
  q.box('sand', clock - 0.6, clock + 0.6, 17.5, 18.95, FACE, FACE + 0.15);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.12 + (i / 8) * 0.76);
    q.limb('sash', [clock + Math.cos(a) * 1.05, 18.7 + Math.sin(a) * 1.05, FACE + 0.14], [clock + Math.cos(a) * 1.9, 18.7 + Math.max(-2.3, Math.sin(a) * 2.3), FACE + 0.14], 0.035, 0.035, 4);
  }
  q.limb('iron', [clock + 0.4, 18.9, FACE + 0.1], [clock - 1.3, 16.4, FACE + 0.8], 0.03, 0.03, 4);
  for (let i = 0; i < 40; i++) q.box('sandLight', -L / 2 + ((i + 0.5) * L) / 40 - 0.12, -L / 2 + ((i + 0.5) * L) / 40 + 0.12, 19.35, 19.8, FACE, FACE + 0.5);
  q.box('chalk', -L / 2, L / 2, 19.8, 20, -0.3, FACE + 0.55);
  q.box('copper', -L / 2, L / 2, 20, 20.25, -0.2, FACE + 0.75);
  for (const x of [150.5, 171.6, 189.8]) q.box('iron', at(x) - 0.07, at(x) + 0.07, STREET, 19.9, FACE, FACE + 0.2);

  // clock gable
  q.box('chalk', clock - 2.7, clock + 2.7, 20.25, 20.9, -1.5, FACE + 0.3);
  q.box('chalk', clock - 1.75, clock + 1.75, 20.9, 23.7, -2.8, FACE + 0.2);
  for (const s of [-1, 1]) {
    q.arc('chalk', clock + s * 2.05, 21.25, 0, 0.45, -0.3, FACE + 0.26, 0, Math.PI * 2, 24);
    q.strands('white', [scroll(clock + s * 2.05, 21.3, FACE + 0.28, 0.42, s > 0 ? Math.PI : 0, -s * 1.4, 0.08, [[clock + s * 1.72, 23.3, FACE + 0.24], [clock + s * 1.66, 22.3, FACE + 0.26]])]);
    q.box('white', clock + s * 1.8 - 0.35, clock + s * 1.8 + 0.35, 23.5, 23.8, -2.8, FACE + 0.42);
  }
  q.arc('chalk', clock, 23.2, 0, 1.45, -2.8, FACE + 0.2, 0, Math.PI, 24);
  q.arc('white', clock, 23.2, 1.3, 1.6, -2.8, FACE + 0.42, 0.1, Math.PI - 0.1, 24);
  q.strands('chalk', shell(clock, 24.0, FACE + 0.3, 0.5));
  q.arc('white', clock, 22.4, 1.15, 1.35, FACE + 0.2, FACE + 0.36, 0, Math.PI * 2, 36);
  q.arc('dial', clock, 22.4, 0, 1.15, FACE + 0.2, FACE + 0.26, 0, Math.PI * 2, 36);
  for (let i = 0; i < 12; i++) {
    const [c, s] = [Math.cos((i * Math.PI) / 6), Math.sin((i * Math.PI) / 6)];
    q.limb('dark', [clock + c * 0.86, 22.4 + s * 0.86, FACE + 0.27], [clock + c * 1.08, 22.4 + s * 1.08, FACE + 0.27], 0.045, 0.045, 4);
  }
  hands({ tri: (m, a, b, c) => q.tri(m.startsWith('minute') ? 'minute' : 'hour', a, b, c) }, '#e6b23c', clock, 22.4, FACE + 0.32, 1.1, true);
  lay(p, q, [144.2, -221.65], [198.4, -221.95]);

  // octagonal bell tower with the moon ball
  const t = new Part();
  const r = (w: number) => w / 2 / Math.cos(Math.PI / 8);
  t.lathe('bronze', [[r(5.1), 0], [r(5.1), 7.6], [r(5.5), 7.65], [r(5.5), 7.95], [r(5), 8]], 0, 0, 8);
  t.lathe('dark', [[r(4.1), 7.9], [r(4.1), 9.8]], 0, 0, 8);
  t.lathe('bronze', [[r(4.95), 9.35], [r(5.05), 9.75], [r(5.8), 9.9], [r(5.8), 10.1], [r(4.6), 10.45]], 0, 0, 8);
  t.lathe('copper', [[r(4.6), 10.4], [r(4.4), 10.6], [r(5.1), 11.2], [r(5.3), 11.8], [r(5), 12.5], [r(4), 13.2], [r(3), 13.7], [r(2.6), 14]], 0, 0, 16);
  t.lathe('dark', [[r(1.9), 14], [r(1.9), 15.5]], 0, 0, 8);
  t.lathe('bronze', [[r(2.6), 13.95], [r(2.6), 14.3], [r(2.3), 14.32]], 0, 0, 8);
  t.lathe('bronze', [[r(2.5), 15.1], [r(2.6), 15.4], [r(3.1), 15.5], [r(3.1), 15.7], [r(2.3), 15.9]], 0, 0, 8);
  t.lathe('copper', [[r(2.2), 15.85], [r(2.6), 16.3], [r(2.4), 16.9], [r(1.5), 17.3], [0.5, 17.6], [0.22, 18], [0.14, 19.4]], 0, 0, 24);
  t.ball('copper', [0, 19.5, 0], 0.32, 16);
  t.limb('gold', [0, 19.7, 0], [0, 20.4, 0], 0.05, 0.03, 4);
  t.blade('gold', [-0.45, 20.3, 0], [1, 0.1], 1, 0.35, 0);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    for (const [w, y0, y1] of [[4.7, 8, 9.6], [2.3, 14.3, 15.4]]) t.limb('bronze', [Math.sin(a) * r(w), y0, Math.cos(a) * r(w)], [Math.sin(a) * r(w), y1, Math.cos(a) * r(w)], w * 0.085, w * 0.085, 5);
    const b = (i * Math.PI) / 4;
    const rail = new Part();
    rail.box('iron', -0.8, 0.8, 8.5, 8.6, 0, 0.06, true);
    for (let k = -3; k <= 3; k++) rail.box('iron', k * 0.24 - 0.025, k * 0.24 + 0.025, 8, 8.5, 0, 0.05, true);
    t.add(rail, Math.sin(b) * 2.35, 0, Math.cos(b) * 2.35, b);
  }
  t.ball('gold', [-0.12, 6.1, 2.6], [0.45, 0.45, 0.4], 18);
  t.ball('blue', [0.14, 6.1, 2.6], [0.45, 0.45, 0.4], 18);
  p.add(t, 169.1, 21.7, -229.2);
  for (const x of [151, 157, 158.6, 176.6, 181, 186.6, 190.4, 194]) chimney(p, x, -230.4, x === 176.6 || x === 194 ? 1.9 : 0.9, 0.9, 27.6, 30.8);
  return p;
}

/** over the arch of a gate: head of a lion in a cloth that hangs from both sides of it, after Reichskanzleitrakt Balkon.JPG (Commons) */
function lionCloth(q: Part, x: number) {
  const z = FACE + 0.3;
  q.ball('chalk', [x, 10.02, z + 0.12], [0.36, 0.42, 0.3], 12);
  q.ball('chalk', [x, 9.86, z + 0.36], [0.19, 0.16, 0.16], 8);
  for (const s of [-1, 1]) q.ball('chalk', [x + s * 0.27, 10.34, z + 0.1], [0.1, 0.13, 0.08], 6);
  q.strands('chalk', Array.from({ length: 11 }, (_, i) => { const a = -0.5 + (i / 10) * (Math.PI + 1); return leaf([[x + Math.cos(a) * 0.32, 10.0 + Math.sin(a) * 0.36, z + 0.08], [x + Math.cos(a) * 0.5, 10.02 + Math.sin(a) * 0.52, z + 0.1], [x + Math.cos(a + 0.2) * 0.62, 10.0 + Math.sin(a + 0.2) * 0.6, z]], 0.12); }));
  for (const s of [-1, 1]) {
    // folds that sag from the head to the corner and fall beside the arch
    for (let k = 0; k < 5; k++) {
      const n = 9, sag = 0.12 + k * 0.17, pts = Array.from({ length: n }, (_, i): [number, number, number] => { const t = i / (n - 1); return [x + s * (0.5 + t * 2.45), 10.42 - k * 0.07 - Math.sin(Math.PI * t) * sag - t * 0.22, z + 0.02 + Math.sin(Math.PI * t) * 0.12]; });
      q.tube('chalk', pts, pts.map((_, i) => 0.07 + 0.05 * Math.sin((Math.PI * i) / (n - 1))), 6);
    }
    for (let k = 0; k < 4; k++) q.tube('chalk', [[x + s * (2.7 + k * 0.17), 10.2, z + 0.06], [x + s * (2.74 + k * 0.18), 9.3, z + 0.08], [x + s * (2.72 + k * 0.2), 8.2 + (k % 2) * 0.22, z + 0.04]], [0.07, 0.09, 0.1], 6);
  }
}

function reichskanzleiWing(): Part {
  const p = new Part();
  const q = new Part();
  const L = 117.4;
  const at = (z: number) => z + 163.3;
  const H = 26.2;
  const brown: Sash = { frame: 'chalk', bars: 'sash' };
  const mid = at(-166.5);
  const south = at(-124.2);
  const north = at(-207.9);
  const plain = [...[3, 4, 5, 6, 7, 8].flatMap((k) => [mid + 8.4 + (k - 2) * 4.1, mid - 8.4 - (k - 2) * 4.03]), at(-114.9), at(-110.8), at(-106.8), at(-217.1)];
  const centre = [-2, -1, 0, 1, 2].map((k) => mid + k * 4.2);
  const sides = [south, north];
  const flanks = sides.flatMap((x) => [x - 5.1, x + 5.1]);
  const windows = [...plain, ...centre, ...flanks];

  // ways to the Michaelerplatz and to the Schauflergasse, see hofburgPassages.ts
  const way = sides.map((x): [number, number, number] => [x, 2.8, 6.9]);
  pierced(q, 'grey', -L / 2, L / 2, STREET, 11.2, -0.4, FACE, way);
  q.box('putty', -L / 2, L / 2, 11.2, H, -0.4, FACE);
  // grooved lower storeys
  const holes: Array<[number, number, number, number]> = [];
  for (const x of windows) if (x !== mid) holes.push([x - 1.1, x + 1.1, 1.6, 5.2], [x - 1.05, x + 1.05, 6.5, 10.3]);
  holes.push([mid - 2.4, mid + 2.4, 0, 8.6], ...sides.map((x): [number, number, number, number] => [x - 3.5, x + 3.5, 0, 10.8]));
  for (const x of flanks) holes.push([x - 1.4, x + 1.4, 0, 5.4]);
  courses(q, 'grey', -L / 2, L / 2, 1.3, 10.9, holes, 0.6);
  between(q, 'sandLight', -L / 2, L / 2, STREET, 1.3, 0, FACE + 0.2, way);
  q.box('chalk', -L / 2, L / 2, 10.9, 11.3, 0, FACE + 0.4);

  for (const x of windows) {
    const side = flanks.includes(x);
    if (x !== mid) {
      if (!side) sash(q, x, 1.5, 1.9, 4.95, { ...brown, round: true });
      sash(q, x, 1.6, 6.8, 10, brown);
    }
    const arched = centre.includes(x);
    if (arched) sash(q, x, 1.85, 11.7, 16.4, { ...brown, round: true });
    else sash(q, x, 1.7, 12, 15.7, brown);
    if (side) {
      q.arc('chalk', x, 17.1, 0.5, 0.85, FACE, FACE + 0.2, 0, Math.PI * 2, 24);
      q.ball('chalk', [x, 17.1, FACE + 0.02], [0.4, 0.5, 0.1], 16);
      q.strands('chalk', garland(x, 17.1, 0.95, FACE + 0.08, 0.1, 0, Math.PI * 2, 18));
    } else {
      // curved gable with a shell
      const y = arched ? 16.75 : 16.2;
      const R = 1.75;
      q.arc('chalk', x, y - 0.75, R - 0.2, R, FACE, FACE + 0.45, Math.PI * 0.2, Math.PI * 0.8, 16);
      if (!arched) q.box('chalk', x - 1.55, x + 1.55, 15.95, 16.15, FACE, FACE + 0.4);
      q.strands('chalk', [...shell(x, y + 0.02, FACE + 0.12, 0.56), ...[-1, 1].map((s) => leaf([[x + s * 0.4, y + 0.06, FACE + 0.12], [x + s * 0.75, y + 0.26, FACE + 0.14], [x + s * 1.15, y + 0.04, FACE + 0.1]], 0.12))]);
    }
    sash(q, x, 1.6, 19.1, 21.9, brown);
    q.strands('chalk', shell(x, 22.2, FACE + 0.08, 0.36, 5));
    sash(q, x, 1.6, 23.9, 25, { ...brown, panes: 2 });
  }
  for (const x of sides) {
    sash(q, x, 2.1, 11.7, 16.8, { ...brown, round: true, panes: 4 });
    sash(q, x, 1.7, 19.4, 22, brown);
    sash(q, x, 1.6, 23.9, 25, { ...brown, panes: 2 });
    q.arc('chalk', x, 16.4, 2, 2.35, FACE, FACE + 0.6, 0.35, Math.PI - 0.35, 20);
    q.strands('chalk', [...shell(x, 17.35, FACE + 0.24, 0.8, 9), ...garland(x, 16.4, 1.75, FACE + 0.2, 0.13, 0.45, Math.PI - 0.45, 12)]);
    for (const s of [-1, 1]) {
      q.box('chalk', x + s * 2.1 - 0.4, x + s * 2.1 + 0.4, 17, 17.3, FACE, FACE + 0.6);
      q.box('chalk', x + s * 1.75 - 0.3, x + s * 1.75 + 0.3, 11.4, 14, FACE, FACE + 0.35);
    }
  }

  // giant pilasters between the axes, consoles over them
  const sorted = [...windows, ...sides].sort((a, b) => a - b);
  const piers = [-L / 2 + 0.7, ...sorted.slice(1).map((x, i) => (sorted[i] + x) / 2), L / 2 - 0.7];
  for (const x of piers) {
    q.box('chalk', x - 0.75, x + 0.75, 11.3, 12.2, FACE, FACE + 0.36);
    q.box('chalk', x - 0.6, x + 0.6, 12.2, 22.1, FACE, FACE + 0.26);
    q.box('white', x - 0.62, x + 0.62, 22.1, 22.9, FACE, FACE + 0.36);
    q.strands('white', [-1, 1].map((s) => scroll(x + s * 0.5, 22.72, FACE + 0.4, 0.22, Math.PI / 2, -s * 1.3, 0.055, [[x, 22.9, FACE + 0.38]])));
    q.box('chalk', x - 0.8, x + 0.8, 22.95, 23.2, FACE, FACE + 0.46);
    for (const s of [-0.38, 0.38]) q.cheek('chalk', x + s, 0.42, [[FACE, 23.9], [FACE + 0.25, 24], [FACE + 0.8, 25.3], [FACE + 0.8, 25.6], [FACE, 25.6]]);
  }
  q.box('chalk', -L / 2, L / 2, 23.2, 23.6, 0, FACE + 0.4);
  q.box('chalk', -L / 2, L / 2, 25.6, H, -0.4, FACE + 1);
  q.box('copper', -L / 2, L / 2, H, H + 0.4, -0.6, FACE + 1.15);

  // gates and balconies on heavy scrolls
  passage(q, 'chalk', mid, 1.75, 6.1);
  q.pane('sash', mid, 1.6, 5.4, 6.1, FACE + 0.18, 10);
  for (const x of sides) { passage(q, 'chalk', x, 2.8, 6.9, FACE, true); lionCloth(q, x); }
  const balcony = (x: number, w: number, posts: number[]) => {
    q.box('chalk', x - w / 2, x + w / 2, 10.9, 11.3, 0, FACE + 1.7);
    for (const b of posts) q.cheek('chalk', x + b, 0.7, [[FACE, 9.2], [FACE + 0.45, 9.35], [FACE + 1.4, 10.4], [FACE + 1.4, 10.9], [FACE, 10.9]]);
    const n = posts.length;
    for (let i = 0; i < n; i++) {
      q.box('chalk', x + posts[i] - 0.45, x + posts[i] + 0.45, 11.3, 12.5, FACE + 1.05, FACE + 1.6, true);
      if (i + 1 === n) continue;
      const [l, r] = [x + posts[i] + 0.45, x + posts[i + 1] - 0.45];
      q.box('iron', l, r, 12.35, 12.5, FACE + 1.2, FACE + 1.45, true);
      for (let k = 0, m = Math.max(2, Math.round((r - l) / 0.32)); k < m; k++) q.lathe('iron', [[0.05, 11.3], [0.1, 11.7], [0.04, 12.35]], l + ((k + 0.5) * (r - l)) / m, FACE + 1.32, 5);
    }
    q.strands('gold', [...shell(x, 11.7, FACE + 1.5, 0.3), ...[-1, 1].map((s) => scroll(x + s * 0.5, 11.85, FACE + 1.5, 0.2, s > 0 ? Math.PI : 0, -s * 1.2, 0.05))]);
  };
  balcony(mid, 22, [-10.5, -6.3, -2.4, 2.4, 6.3, 10.5]);
  for (const x of sides) balcony(x, 14.6, [-6.9, -3.6, 3.6, 6.9]);

  // attic under the gilded arms and the statues
  q.box('chalk', mid - 10.6, mid + 10.6, H + 0.4, H + 2.4, -0.6, FACE + 0.7, true);
  q.box('white', mid - 10.7, mid + 10.7, H + 2.4, H + 2.65, -0.7, FACE + 0.8, true);
  for (const x of sides) {
    q.box('chalk', x - 5.6, x + 5.6, H + 0.4, H + 1.1, -0.6, 0.7, true);
    // raised middle with hollow flanks
    for (let i = 0; i < 8; i++) {
      const w = (y: number) => 2.7 + 0.7 * (1 - y) ** 2.2;
      q.box('chalk', x - w(i / 8), x + w(i / 8), H + 1.1 + i * 0.1525, H + 1.1 + (i + 1) * 0.1525, -0.55, 0.62, true);
    }
    q.box('white', x - 2.85, x + 2.85, H + 2.32, H + 2.5, -0.6, 0.74, true);
  }
  lay(p, q, [198.85, -222], [197.45, -104.6]);
  return p;
}

function buildCourtWings(data: CityData, emissiveMaterials: THREE.MeshStandardMaterial[]): THREE.Group {
  const g = new THREE.Group();
  g.name = 'hofburg-court-wings';
  g.position.set(ORIGIN[0], 0, ORIGIN[1]);
  g.rotation.y = TURN;
  const mats = partMaterials();
  emissiveMaterials.push(mats.glass);
  for (const [part, id] of [[leopoldineWing(), 'w1105055550'], [amalienWing(), 'r3898173'], [reichskanzleiWing(), 'w1108356919']] as const)
    g.add(...partMeshes(part, mats, data.buildings.findIndex((b) => b.id === id)));
  return g;
}

// ============================================================================
// PUBLIC HERO MODULE BUILDER
// ============================================================================

export function buildHofburgComplex(data: CityData): HeroModuleResult {
  const group = new THREE.Group();
  group.name = 'hero-hofburg-complex';

  const emissiveMaterials: THREE.MeshStandardMaterial[] = litSkins();

  const trimMat = new THREE.MeshStandardMaterial({ color: '#f7f0e0', roughness: 0.78 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: '#ecc048',
    roughness: 0.26,
    metalness: 0.74,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: '#3f5f53',
    roughness: 0.4,
    metalness: 0.52,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#52a7c4',
    roughness: 0.18,
    metalness: 0.16,
  });

  // --------------------------------------------------------------------------
  // 1. PALMENHAUS (BURGGARTEN)
  // --------------------------------------------------------------------------
  group.add(buildPalmenhaus(data, emissiveMaterials));

  // --------------------------------------------------------------------------
  // 2. MICHAELERTRAKT & WINTERREITSCHULE
  // --------------------------------------------------------------------------
  group.add(buildMichaelertrakt(data.buildings.findIndex((b) => b.id === 'w1108356917'), emissiveMaterials));

  // --------------------------------------------------------------------------
  // 3. HOFBIBLIOTHEK & EMPEROR JOSEPH II EQUESTRIAN STATUE
  // --------------------------------------------------------------------------
  group.add(
    buildHofbibliothek(data.buildings.findIndex((b) => b.id === 'w293340836'), trimMat, goldMat, emissiveMaterials)
  );

  // --------------------------------------------------------------------------
  // 4. WINGS AROUND IN DER BURG, SCHWEIZERTOR & EMPEROR FRANCIS I STATUE
  // --------------------------------------------------------------------------
  group.add(
    buildCourtWings(data, emissiveMaterials)
  );
  group.add(buildSchweizertor(data.buildings.findIndex((b) => b.id === 'w293340846')));
  const lamps: NonNullable<HeroModuleResult['lamps']> = [];
  group.add(buildHofburgPassages(data, emissiveMaterials, lamps));

  return {
    group,
    emissiveMaterials,
    lamps,
    skipIds: [...HOFBURG_SKIP_IDS],
  };
}
