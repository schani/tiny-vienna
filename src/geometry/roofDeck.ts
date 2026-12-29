import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { setShapes } from '../render/detail';
import { CLOSE } from './kit';
import { bush, hedge, plantMat } from './trees';

/** What stands on Vienna's flat roofs: cooling plant, ducts, vents, lift heads, terraces, aerials. */

const KINDS = ['cooler', 'case', 'fan', 'vents', 'duct', 'lift', 'terrace', 'aerial', 'hatch', 'block', 'hedge', 'bush', 'shrub', 'table', 'parasol', 'lounger', 'canopy', 'dome'] as const;
type Kind = (typeof KINDS)[number];

export interface DeckItem {
  kind: Kind;
  x: number;
  y: number;
  z: number;
  angle: number;
  scale: number | [number, number, number];
  color?: THREE.Color;
  /** index of the building it stands on */
  building: number;
}

/** half the ground each kind needs, metres */
const REACH: Partial<Record<Kind, number>> = { cooler: 1.3, vents: 0.9, duct: 2.1, lift: 1.9, terrace: 1.9, aerial: 0.6, hatch: 0.8 };

const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

/** Loosely filled deck: `free` tells whether a point is on it, `y` its level there. */
export function furnishDeck(
  out: DeckItem[],
  deck: { x0: number; x1: number; z0: number; z1: number; angle: number; seed: number; modern: boolean; building: number },
  free: (x: number, z: number) => boolean,
  y: (x: number, z: number) => number
): void {
  const STEP = 5;
  const [c, s] = [Math.cos(deck.angle), Math.sin(deck.angle)];
  let n = 0;
  for (let gx = deck.x0; gx < deck.x1; gx += STEP) {
    for (let gz = deck.z0; gz < deck.z1; gz += STEP) {
      const k = deck.seed + n++ * 17.3;
      if (noise(k) > 0.62) continue;
      const x = gx + (0.2 + 0.6 * noise(k + 1)) * STEP;
      const z = gz + (0.2 + 0.6 * noise(k + 2)) * STEP;
      const r = noise(k + 3);
      const kind: Kind = deck.modern
        ? r < 0.38 ? 'cooler' : r < 0.6 ? 'duct' : r < 0.78 ? 'vents' : r < 0.86 ? 'lift' : r < 0.93 ? 'hatch' : 'aerial'
        : r < 0.2 ? 'cooler' : r < 0.28 ? 'duct' : r < 0.5 ? 'vents' : r < 0.6 ? 'lift' : r < 0.78 ? 'terrace' : r < 0.9 ? 'hatch' : 'aerial';
      const reach = REACH[kind]!;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * c - b * s) * reach, z + (a * s + b * c) * reach]);
      if (!corners.every(([px, pz]) => free(px, pz))) continue;
      out.push({ kind, x, y: y(x, z), z, angle: -deck.angle + (noise(k + 4) > 0.5 ? Math.PI / 2 : 0), scale: 0.9 + 0.2 * noise(k + 5), building: deck.building });
    }
  }
}

/** without the undersides, which the view never shows */
function paint(g: THREE.BufferGeometry, color: string): THREE.BufferGeometry {
  const flat = g.index ? g.toNonIndexed() : g;
  const [at, normals] = [flat.getAttribute('position').array, flat.getAttribute('normal').array];
  const [a, b, c, n] = Array.from({ length: 4 }, () => new THREE.Vector3());
  const seen = Array.from({ length: at.length / 9 }, (_, i) => i * 9).filter((i) => {
    [a, b, c].forEach((v, k) => v.fromArray(at, i + k * 3));
    return n.subVectors(c, b).cross(a.sub(b)).normalize().y > -0.93;
  });
  const out = new THREE.BufferGeometry();
  for (const [name, from] of [['position', at], ['normal', normals]] as const) out.setAttribute(name, new THREE.Float32BufferAttribute(seen.flatMap((i) => Array.from(from.slice(i, i + 9))), 3));
  const tint = new THREE.Color(color).toArray();
  out.setAttribute('color', new THREE.BufferAttribute(new Float32Array(seen.length * 9).map((_, i) => tint[i % 3]), 3));
  return out;
}
const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string) =>
  paint(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), color);
const rod = (r: number, h: number, x: number, y: number, z: number, color: string, r2 = r, sides = 12) =>
  paint(new THREE.CylinderGeometry(r2, r, h, sides).translate(x, y + h / 2, z), color);

const pipe = (r: number, h: number, x: number, z: number, color: string) => paint(new THREE.CylinderGeometry(r, r, h, 8, 1, true).translate(x, h / 2, z), color);
const hat = (r: number, h: number, x: number, y: number, z: number) => paint(new THREE.ConeGeometry(r, h, 10, 1, true).translate(x, y + h / 2, z), '#8f9698');

/** fan a metre across: collar, four blades, hub and guard bars */
const fan = (x: number, y: number, z: number, size: number): THREE.BufferGeometry[] => {
  const s = (g: THREE.BufferGeometry) => g.scale(size, size, size).translate(x, y, z);
  const lying = (g: THREE.BufferGeometry, h: number, color: string) => paint(s(g.rotateX(-Math.PI / 2).translate(0, h, 0)), color);
  const blades = Array.from({ length: 4 }, (_, i) => paint(s(new THREE.CircleGeometry(0.42, 2, 0, 1.05).rotateX(-Math.PI / 2).translate(0, 0.126, 0).rotateY((i * Math.PI) / 2)), '#777d80'));
  const spokes = [0, 1].map((i) => paint(s(new THREE.PlaneGeometry(0.96, 0.022).rotateX(-Math.PI / 2).rotateY((i + 0.35) * Math.PI / 2).translate(0, 0.134, 0)), '#c3c7c8'));
  return [paint(s(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 14, 1, true).translate(0, 0.06, 0)), '#50575b'), lying(new THREE.CircleGeometry(0.5, 14), 0.12, '#3c4246'), ...blades, ...spokes, lying(new THREE.CircleGeometry(0.09, 7), 0.13, '#aeb3b5')];
};

const TROUGH = () => [box(0.98, 0.32, 0.98, 0, 0, 0, '#8d857b'), box(0.88, 0.01, 0.88, 0, 0.32, 0, '#4a3f33')];

/** what grows in the troughs, in leaves this many times coarser */
const LEAVES: Partial<Record<Kind, (coarse: number) => THREE.BufferGeometry>> = {
  terrace: (c) => mergeGeometries([hedge(3.2, 0.5, 0.34, '#5f8a45', 71, 30 / c ** 2, 0.3 * c).translate(0, 0.5, -1.3), hedge(0.34, 0.62, 2.1, '#6d9950', 72, 30 / c ** 2, 0.3 * c).translate(-1.45, 0.5, 0.1)]),
  hedge: (c) => hedge(0.92, 0.66, 0.92, '#ffffff', 73, 36 / c ** 2, 0.3 * c).translate(0, 0.32, 0),
  shrub: (c) => bush('ovate', '#ffffff', 75, Math.round(80 / c ** 2), 0.42 * c).scale(0.62, 0.62, 0.62).translate(0, 0.42, 0),
  bush: (c) => bush('ovate', '#ffffff', 74, Math.round(90 / c ** 2), 0.42 * c).scale(0.52, 0.4, 0.52).translate(0, 0.64, 0),
};

const chair = (x: number, z: number, turn: number, wood: string): THREE.BufferGeometry[] => {
  const parts = [box(0.42, 0.04, 0.42, 0, 0.44, 0, wood), box(0.42, 0.42, 0.035, 0, 0.48, -0.2, wood), ...[-0.18, 0.18].flatMap((a) => [-0.18, 0.18].map((b) => rod(0.014, 0.44, a, 0, b, '#4a4d4f', 0.014, 5)))];
  return parts.map((g) => g.rotateY(turn).translate(x, 0, z));
};
const lounge = (x: number, turn: number): THREE.BufferGeometry[] =>
  [
    box(0.62, 0.06, 1.3, 0, 0.3, 0.3, '#e9e4d8'),
    paint(new THREE.BoxGeometry(0.62, 0.06, 0.72).rotateX(0.75).translate(0, 0.55, -0.6), '#e9e4d8'),
    ...[-0.27, 0.27].flatMap((a) => [-0.3, 0.85].map((b) => box(0.05, 0.3, 0.05, a, 0, b, '#8b7a63'))),
  ].map((g) => g.rotateY(turn).translate(x, 0, 0));

const SHAPES: Record<Kind, () => THREE.BufferGeometry[]> = {
  cooler: () => [
    box(2.0, 0.1, 1.1, 0, 0, 0, '#6d7176'),
    box(1.9, 1.0, 1.0, 0, 0.1, 0, '#dcdedb'),
    ...fan(-0.46, 1.1, 0, 0.84),
    ...fan(0.46, 1.1, 0, 0.84),
    ...Array.from({ length: 6 }, (_, i) => box(1.7, 0.05, 0.03, 0, 0.24 + i * 0.13, 0.505, '#9aa1a4')),
  ],
  case: () => [
    box(1, 0.94, 1, 0, 0, 0, '#d9dbd8'),
    box(1.02, 0.06, 1.02, 0, 0.94, 0, '#b9bdbd'),
    ...Array.from({ length: 6 }, (_, i) => box(0.9, 0.05, 1.012, 0, 0.16 + i * 0.12, 0, '#9da3a5')),
  ],
  fan: () => fan(0, 0, 0, 1),
  vents: () => [
    pipe(0.17, 1.2, -0.5, 0.2, '#b9bec0'),
    hat(0.3, 0.24, -0.5, 1.15, 0.2),
    pipe(0.13, 0.85, 0.1, -0.35, '#b9bec0'),
    hat(0.24, 0.2, 0.1, 0.8, -0.35),
    pipe(0.2, 0.74, 0.6, 0.35, '#a9a49a'),
    hat(0.27, 0.07, 0.6, 0.7, 0.35),
  ],
  duct: () => [
    box(3.6, 0.6, 0.65, 0, 0.3, -0.5, '#c3c8ca'),
    box(0.65, 0.6, 1.6, 1.48, 0.3, 0.55, '#c3c8ca'),
    ...[-1.2, -0.4, 0.4].map((x) => box(0.05, 0.66, 0.71, x, 0.27, -0.5, '#969da0')),
    box(0.9, 1.1, 0.9, -1.45, 0, -0.5, '#aeb4b6'),
    ...[-0.8, 0.7].map((x) => box(0.08, 0.3, 0.7, x, 0, -0.5, '#6d7176')),
  ],
  lift: () => [
    box(2.7, 2.3, 2.5, 0, 0, 0, '#ddd6c7'),
    box(2.95, 0.1, 2.75, 0, 2.38, 0, '#8c9292'),
    box(2.85, 0.08, 2.65, 0, 2.3, 0, '#cfc8ba'),
    box(0.95, 2.0, 0.04, -0.5, 0, 1.25, '#c8c2b5'),
    box(0.82, 1.92, 0.07, -0.5, 0, 1.25, '#7b8285'),
    rod(0.025, 0.12, -0.2, 0.95, 1.31, '#c3c7c8', 0.025, 8),
    box(0.62, 0.47, 0.05, 0.65, 1.4, 1.25, '#e4e1d8'),
    box(0.52, 0.37, 0.07, 0.65, 1.45, 1.25, '#3f4b55'),
  ],
  terrace: () => [
    ...Array.from({ length: 12 }, (_, i) => box(3.3, 0.08, 0.235, 0, 0, -1.375 + i * 0.25, i % 3 ? '#a98962' : '#a0815b')),
    box(3.3, 0.45, 0.4, 0, 0.08, -1.3, '#8a8178'),
    box(0.4, 0.45, 2.2, -1.45, 0.08, 0.1, '#8a8178'),
    rod(0.42, 0.035, 0.45, 0.72, 0.25, '#efe9dc', 0.42, 24),
    rod(0.02, 2.4, 0.45, 0.08, 0.25, '#8b7a63'),
    rod(1.3, 0.42, 0.45, 2.06, 0.25, '#efe3c8', 0.03, 8),
    rod(1.3, 0.13, 0.45, 1.93, 0.25, '#e6d9bd', 1.3, 8),
    ...[-0.3, 1.2].flatMap((x, i) => [box(0.42, 0.04, 0.42, x, 0.46, 0.25, '#7b5c40'), box(0.04, 0.46, 0.42, x + (i ? 0.2 : -0.2), 0.48, 0.25, '#7b5c40'), ...[-0.18, 0.18].flatMap((a) => [-0.18, 0.18].map((b) => rod(0.018, 0.4, x + a, 0.08, 0.25 + b, '#5f472f', 0.018, 6)))]),
  ],
  aerial: () => [
    rod(0.03, 3.2, 0, 0, 0, '#6c7174', 0.022, 8),
    box(1.3, 0.025, 0.025, 0, 2.9, 0, '#6c7174'),
    ...[-0.6, -0.4, -0.2, 0.2, 0.4, 0.6].map((x, i) => box(0.014, 0.014, 0.45 + 0.06 * i, x, 2.92, 0, '#7d8386')),
    paint(new THREE.SphereGeometry(0.75, 20, 6, 0, Math.PI * 2, 0, 0.6).translate(0, -0.75, 0).rotateX(1.1 + Math.PI).translate(0, 1.7, 0.1), '#e4e4df'),
    paint(new THREE.SphereGeometry(0.74, 20, 6, 0, Math.PI * 2, 0, 0.6).scale(-1, 1, 1).translate(0, -0.74, 0).rotateX(1.1 + Math.PI).translate(0, 1.7, 0.1), '#d4d4cf'),
  ],
  block: () => [box(1, 0.94, 1, 0, 0, 0, '#ffffff'), box(1.03, 0.04, 1.03, 0, 0.95, 0, '#a9a9a6')],
  shrub: () => [rod(0.3, 0.03, 0, 0, 0, '#4a4234', 0.26, 9)],
  table: () => [
    box(1.5, 0.045, 0.82, 0, 0.71, 0, '#a98962'),
    ...[-0.66, 0.66].flatMap((x) => [-0.33, 0.33].map((z) => box(0.05, 0.71, 0.05, x, 0, z, '#7b6248'))),
    ...[-0.38, 0.38].flatMap((x) => [...chair(x, -0.66, 0, '#8a7257'), ...chair(x, 0.66, Math.PI, '#8a7257')]),
  ],
  parasol: () => [
    box(0.55, 0.09, 0.55, 0, 0, 0, '#7f7b75'),
    rod(0.025, 2.5, 0, 0.05, 0, '#8b7a63', 0.025, 8),
    rod(1.45, 0.5, 0, 2.12, 0, '#eee8da', 0.03, 8),
    rod(1.45, 0.14, 0, 1.98, 0, '#e2dbca', 1.45, 8),
    ...lounge(-0.6, 0.12),
    ...chair(0.7, 0.2, -1.2, '#8a7257'),
  ],
  // one metre wide, to be stretched
  canopy: () => [
    box(0.2, 0.08, 0.2, 0, 0, 0, '#7f7b75'),
    rod(0.012, 2.4, 0, 0.05, 0, '#8d8a84', 0.012, 8),
    paint(new THREE.CylinderGeometry(0.02, 0.7, 0.5, 4, 1).rotateY(Math.PI / 4).translate(0, 2.5, 0), '#ffffff'),
    paint(new THREE.CylinderGeometry(0.7, 0.705, 0.16, 4, 1, true).rotateY(Math.PI / 4).translate(0, 2.17, 0), '#e4e2dc'),
  ],
  dome: () => [
    box(0.2, 0.08, 0.2, 0, 0, 0, '#7f7b75'),
    rod(0.012, 2.4, 0, 0.05, 0, '#8d8a84', 0.012, 8),
    paint(new THREE.CylinderGeometry(0.02, 0.5, 0.5, 8, 1).translate(0, 2.5, 0), '#ffffff'),
    paint(new THREE.CylinderGeometry(0.5, 0.503, 0.16, 8, 1, true).translate(0, 2.17, 0), '#e4e2dc'),
  ],
  lounger: () => [...lounge(-0.48, 0.06), ...lounge(0.48, -0.1), rod(0.2, 0.4, 0, 0, -0.75, '#d9d4c8', 0.2, 12)],
  hedge: () => TROUGH(),
  bush: () => TROUGH(),
  hatch: () => [box(1.3, 0.24, 1.3, 0, 0, 0, '#d8d5cc'), box(1.36, 0.05, 1.36, 0, 0.24, 0, '#b4b8b8'), paint(new THREE.SphereGeometry(0.6, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.42, 1).translate(0, 0.28, 0), '#a9c0c8')],
};

const plainShape = (g: THREE.BufferGeometry) => {
  for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(name)) g.deleteAttribute(name);
  return g;
};

export function buildDeckItems(items: DeckItem[]): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, metalness: 0.05 });
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  for (const kind of KINDS) {
    const list = items.filter((i) => i.kind === kind);
    if (!list.length) continue;
    const mesh = new THREE.InstancedMesh(mergeGeometries(SHAPES[kind]().map(plainShape)), mat, list.length);
    list.forEach((p, i) => mesh.setMatrixAt(i, m.compose(new THREE.Vector3(p.x, p.y, p.z), q.setFromAxisAngle(up, p.angle), typeof p.scale === 'number' ? new THREE.Vector3().setScalar(p.scale) : new THREE.Vector3(...p.scale))));
    if (list[0].color) list.forEach((p, i) => mesh.setColorAt(i, p.color!));
    mesh.geometry.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(list.map((p) => p.building + 1)), 1));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    g.add(mesh);
    const leaves = LEAVES[kind];
    if (!leaves) continue;
    const [near, far] = [leaves(1), leaves(2.4)];
    const ids = mesh.geometry.getAttribute('aBld').clone();
    for (const geo of [near, far]) geo.setAttribute('aBld', ids);
    const green = new THREE.InstancedMesh(near, plantMat(), list.length);
    green.instanceMatrix.copy(mesh.instanceMatrix);
    if (list[0].color) {
      list.forEach((p, i) => green.setColorAt(i, p.color!));
      mesh.instanceColor = null;
    }
    green.castShadow = true;
    green.receiveShadow = true;
    setShapes(green, near, far, CLOSE);
    g.add(green);
  }
  return g;
}
