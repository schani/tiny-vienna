import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from './kit';
import type { DeckItem } from './roofDeck';
import { PieceKind, type RoofPiece } from './roofModel';

/** Measured chimneys, dormers, roof windows and solar panels at their own size; plant, housings and planting become deck items. */

const SOLAR = new THREE.Color('#1d2a44');
const GLASS = new THREE.Color('#45637a');
const PLASTER = new THREE.Color('#ddd8cd');
const LEAF = new THREE.Color('#7f9f58');
const BRICK = new THREE.Color('#b98f76');

/** base sizes of the deck shapes the measured pieces are stretched from */
const SIZE = { case: [1, 1, 1], duct: [3.6, 1.1, 1.75], vents: [1.4, 1.35, 1.0], lift: [2.95, 2.48, 2.75], block: [1, 1, 1] } as const;
/** no fan on a roof is much wider than this */
const FAN = 0.95;

export function deckItems(p: RoofPiece, building: number): DeckItem[] {
  const area = p.l * p.w;
  const kind =
    p.kind === PieceKind.Green ? 'hedge'
    : p.kind === PieceKind.Wall ? 'block'
    : p.kind === PieceKind.Housing ? (Math.max(p.l, p.w) < 5 && p.h > 1.9 ? 'lift' : 'block')
    : p.kind === PieceKind.Plant ? (area < 1.1 ? 'vents' : p.l > 2.4 * p.w ? 'duct' : 'case')
    : null;
  if (!kind) return [];
  // down into the slope below it
  const sunk = Math.min(p.w, 3) * 0.5 * Math.hypot(p.gx, p.gz);
  const [ux, uz] = [Math.cos(p.angle), -Math.sin(p.angle)];
  const at = (u: number, v: number, y = p.y - sunk) => ({ building, x: p.x + ux * u - uz * v, y, z: p.z + uz * u + ux * v, angle: p.angle });
  if (kind === 'hedge') {
    // shrubs in troughs, none longer than two metres
    const [n, m] = [Math.max(1, Math.round(p.l / 1.6)), Math.max(1, Math.round(p.w / 1.6))];
    const color = LEAF.clone().lerp(p.color, 0.4);
    const grown = Math.round(p.x) % 2 ? 'bush' : kind;
    return Array.from({ length: n * m }, (_, i) => ({ kind: grown, ...at((((i % n) + 0.5) / n - 0.5) * p.l, ((Math.floor(i / n) + 0.5) / m - 0.5) * p.w), scale: [p.l / n, (p.h + sunk) * (0.86 + 0.14 * ((i * 5) % 3)), p.w / m] as [number, number, number], color }));
  }
  const [l, h, w] = SIZE[kind];
  const body: DeckItem = { kind, ...at(0, 0), scale: [p.l / l, (p.h + sunk) / h, p.w / w], color: kind === 'block' ? PLASTER.clone().lerp(p.color, 0.5) : undefined };
  if (kind !== 'case') return [body];
  const [n, m] = [Math.max(1, Math.ceil(p.l / 1.35)), Math.max(1, Math.ceil(p.w / 1.35))];
  const size = Math.min(FAN, (p.l / n) * 0.86, (p.w / m) * 0.86);
  return [body, ...Array.from({ length: n * m }, (_, i): DeckItem => ({ kind: 'fan', ...at((((i % n) + 0.5) / n - 0.5) * p.l, ((Math.floor(i / n) + 0.5) / m - 0.5) * p.w, p.y + p.h), scale: size }))];
}

export class Instances {
  private readonly at: THREE.Matrix4[] = [];
  private readonly tint: THREE.Color[] = [];
  private readonly ids: number[] = [];
  constructor(
    private readonly geometry: THREE.BufferGeometry,
    private readonly material: THREE.Material | THREE.Material[],
    private readonly shadow = false
  ) {}
  add(building: number, m: THREE.Matrix4, color?: THREE.Color) {
    this.at.push(m);
    this.ids.push(building + 1);
    if (color) this.tint.push(color);
  }
  build(into: THREE.Group) {
    if (!this.at.length) return;
    this.geometry.setAttribute('aBld', new THREE.InstancedBufferAttribute(new Float32Array(this.ids), 1));
    const mesh = new THREE.InstancedMesh(this.geometry, this.material, this.at.length);
    this.at.forEach((m, i) => mesh.setMatrixAt(i, m));
    this.tint.forEach((c, i) => mesh.setColorAt(i, c));
    mesh.castShadow = this.shadow;
    into.add(mesh);
  }
}

/** unit box on the ground with the given sides: 0-5 for +x, -x, +y, -y, +z, -z */
const box = (...sides: number[]) => {
  const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const index = g.index!.array;
  return g.setIndex(sides.flatMap((s) => Array.from(index.slice(s * 6, s * 6 + 6))));
};
const plain = (color = '#ffffff', roughness = 0.88, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });

/** gable along z: 1 wide, 1 deep, 1 high, open below */
function gable(): THREE.BufferGeometry {
  const [a, b, c, d, e, f] = [[-0.5, 0, 0.5], [0.5, 0, 0.5], [0, 1, 0.5], [-0.5, 0, -0.5], [0.5, 0, -0.5], [0, 1, -0.5]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([a, b, c, b, e, f, b, f, c, d, a, c, d, c, f].flat(), 3));
  g.computeVertexNormals();
  return g;
}

export interface PlacedPiece {
  piece: RoofPiece;
  /** colour of the roof around it */
  roof: THREE.Color;
  building: number;
}

/** pot, half a metre high, dark inside */
const pot = () => {
  const [side, hole] = [new THREE.CylinderGeometry(0.145, 0.12, 0.5, 6, 1, true).translate(0, 0.25, 0), new THREE.CircleGeometry(0.145, 6).rotateX(-Math.PI / 2).translate(0, 0.5, 0).setIndex([1, 2, 3, 1, 3, 4, 1, 4, 5, 1, 5, 6])];
  [side, hole].forEach((g, i) => g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.getAttribute('position').count * 3).fill(i ? 0.3 : 1), 3)));
  return mergeGeometries([side, hole]);
};

/** television aerial on its mast */
const mast = () => {
  const k = new Kit().bar([0, 0, 0], [0, 3.1, 0], 0.045, '#8f9596').bar([-0.7, 2.9, 0], [0.7, 2.9, 0], 0.025, '#a3a9aa').bar([0, 2.3, -0.5], [0, 2.3, 0.45], 0.025, '#a3a9aa');
  for (let i = 0; i < 9; i++) k.bar([-0.66 + i * 0.165, 2.9, -0.13 - 0.02 * i], [-0.66 + i * 0.165, 2.9, 0.13 + 0.02 * i], 0.014, '#b3b8b8');
  for (let i = 0; i < 4; i++) k.bar([-0.36 + i * 0.03, 2.3, -0.45 + i * 0.28], [0.36 - i * 0.03, 2.3, -0.45 + i * 0.28], 0.016, '#b3b8b8');
  return k.shape();
};

/** quad with its four corners, from the lower left anticlockwise, and what is at its window */
export type WindowQuad = (corners: Array<[number, number, number]>, color: THREE.Color, building: number, axes: number) => void;

export function buildRoofPieces(pieces: PlacedPiece[], window: WindowQuad): THREE.Group {
  const metal = plain('#ffffff', 0.62, 0.12);
  const shaft = new Instances(box(0, 1, 4, 5), plain('#ffffff', 0.9), true);
  const cap = new Instances(box(0, 1, 2, 4, 5), plain('#a39d92', 0.85));
  const pots = new Instances(pot(), new THREE.MeshStandardMaterial({ color: '#8a6f60', roughness: 0.82, vertexColors: true }));
  const aerial = new Instances(mast(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 }));
  const cheeks = new Instances(box(0, 1, 5), metal, true);
  const lid = new Instances(box(0, 1, 2, 4, 5), metal);
  const ridge = new Instances(gable(), metal);
  const frame = new Instances(box(0, 1, 2, 4, 5), plain('#4a5157', 0.6, 0.25));
  const pane = new Instances(box(2), plain('#ffffff', 0.12, 0.3));
  const place = new THREE.Object3D();
  place.rotation.order = 'YXZ';

  for (const { piece: p, roof, building } of pieces) {
    const pitch = Math.hypot(p.gx, p.gz);
    const [ux, uz] = [Math.cos(p.angle), -Math.sin(p.angle)];
    /** u along the long side, v across it */
    const at = (u: number, y: number, v: number, sx: number, sy: number, sz: number, tilt = 0) => {
      place.position.set(p.x + ux * u - uz * v, y, p.z + uz * u + ux * v);
      place.rotation.set(tilt, p.angle, 0);
      place.scale.set(sx, sy, sz);
      place.updateMatrix();
      return place.matrix.clone();
    };
    if (p.kind === PieceKind.Chimney) {
      const top = p.y + p.h;
      const foot = p.y - 0.9;
      const hsl = p.color.getHSL({ h: 0, s: 0, l: 0 });
      const brick = hsl.s > 0.22 && (hsl.h < 0.11 || hsl.h > 0.95);
      const color = (brick ? BRICK : PLASTER).clone().lerp(p.color, 0.35);
      // a hundred winters have pushed it a little out of plumb
      const by = (seed: number) => (((Math.abs(Math.sin(p.x * 12.9 + p.z * 78.2 + seed) * 43758.5) % 1) - 0.5) * 0.09);
      const lean = new THREE.Matrix4().makeShear(0, 0, by(1), by(2), 0, 0).setPosition(-by(1) * foot, 0, -by(2) * foot);
      const leaning = (...a: Parameters<typeof at>) => at(...a).premultiply(lean);
      shaft.add(building, leaning(0, foot, 0, p.l, top - 0.12 - foot, p.w), color);
      cap.add(building, leaning(0, top - 0.12, 0, p.l + 0.2, 0.12, p.w + 0.2, by(3) * 0.4));
      const n = Math.max(1, Math.min(7, Math.round(p.l / 0.62)));
      for (let k = 0; k < n; k++) pots.add(building, leaning(((k + 0.5) / n - 0.5) * (p.l - 0.1) + by(k + 5), top, by(k + 9) * 0.8, 1, 0.75 + 0.1 * ((k * 3 + building) % 5), 1, by(k + 20) * 1.5));
      if (by(40) > 0.028) aerial.add(building, leaning(p.l * 0.3, top - 0.9, p.w / 2 + 0.05, 1, 0.9 + by(41) * 5, 1).multiply(new THREE.Matrix4().makeRotationY(by(42) * 60)));
    } else if (p.kind === PieceKind.Dormer) {
      const bays = Math.max(1, Math.round(p.l / 1.5));
      const cover = roof.clone().multiplyScalar(0.96);
      const { h, s } = roof.getHSL({ h: 0, s: 0, l: 0 });
      // on tiles the sides are plastered, elsewhere clad like the roof
      const tiles = s > 0.22 && (h < 0.11 || h > 0.95);
      cheeks.add(building, at(0, p.y - 0.25, 0, p.l, p.h + 0.25, p.w), tiles ? PLASTER : cover);
      const v = p.w / 2 + 0.012;
      const corner = (u: number, y: number): [number, number, number] => [p.x + ux * u - uz * v, y, p.z + uz * u + ux * v];
      window([corner(-p.l / 2, p.y - 0.1), corner(p.l / 2, p.y - 0.1), corner(p.l / 2, p.y + p.h), corner(-p.l / 2, p.y + p.h)], PLASTER, building, bays);
      const depth = p.w + 0.3;
      if (p.l < 2.6) {
        const rise = p.l * 0.3;
        ridge.add(building, at(0, p.y + p.h, 0.1 - rise / 2, p.l + 0.3, rise, depth + rise), cover);
        // boards under the gable
        lid.add(building, at(0, p.y + p.h - 0.07, 0.1, p.l + 0.22, 0.08, depth), PLASTER);
      } else {
        lid.add(building, at(0, p.y + p.h, 0.15, p.l + 0.3, 0.07, depth), cover);
        lid.add(building, at(0, p.y + p.h - 0.09, 0.1, p.l + 0.18, 0.09, depth), PLASTER);
      }
    } else if (p.kind === PieceKind.Window || p.kind === PieceKind.Solar) {
      const tilt = Math.atan(pitch);
      const long = p.w * Math.hypot(1, pitch);
      const [cos, sin] = [Math.cos(tilt), Math.sin(tilt)];
      const solar = p.kind === PieceKind.Solar;
      frame.add(building, at(0, p.y - 0.02, 0, p.l, solar ? 0.09 : 0.11, long, tilt));
      // no pane is wider than a sash, no panel larger than a module
      const [n, m] = solar ? [Math.max(1, Math.round(p.l / 1.1)), Math.max(1, Math.round(long / 1.7))] : [Math.max(1, Math.round(p.l / 1.15)), Math.max(1, Math.round(long / 1.6))];
      const rim = solar ? 0.035 : 0.13;
      const tint = solar ? SOLAR : GLASS.clone().lerp(p.color, 0.3);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const v = ((j + 0.5) / m - 0.5) * long;
          pane.add(building, at(((i + 0.5) / n - 0.5) * p.l, p.y - v * sin, v * cos, Math.max(p.l / n - rim, 0.25), solar ? 0.11 : 0.125, Math.max(long / m - rim, 0.25), tilt), tint);
        }
    }
  }
  const g = new THREE.Group();
  for (const i of [shaft, cap, pots, aerial, cheeks, lid, ridge, frame, pane]) i.build(g);
  return g;
}
