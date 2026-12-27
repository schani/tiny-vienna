import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from './kit';
import type { DeckItem } from './roofDeck';
import { PieceKind, type RoofPiece } from './roofModel';

/** Measured chimneys, dormers, roof windows and solar panels at their own size; plant, housings and planting become deck items. */

const SOLAR = new THREE.Color('#252a31');
const GLASS = new THREE.Color('#66716f');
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

export interface PlacedPiece {
  piece: RoofPiece;
  /** colour of the roof around it */
  roof: THREE.Color;
  building: number;
  /** height of the roof at a place, if there is one */
  level?: (x: number, z: number) => number | undefined;
}

type Turned = Array<[radius: number, y: number]>;
/** a pot turned from its outline, open at the top and dark inside; `n` sides */
const pot = (n: number, outline: Turned, twist = 0) => {
  const [r, y] = outline[outline.length - 1];
  const side = new THREE.LatheGeometry(outline.map(([x, at]) => new THREE.Vector2(x, at)), n).toNonIndexed();
  const hole = new THREE.CircleGeometry(r * 0.86, n).rotateX(-Math.PI / 2).translate(0, y - 0.03, 0).toNonIndexed();
  const rim = new THREE.RingGeometry(r * 0.8, r, n).rotateX(-Math.PI / 2).translate(0, y, 0).toNonIndexed();
  [side, hole, rim].forEach((g, i) => {
    g.computeVertexNormals();
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.getAttribute('position').count * 3).fill([1, 0.16, 0.7][i]), 3));
  });
  return mergeGeometries([side, hole, rim]).rotateY(twist);
};
/** sheet-metal pipe under a rain hat */
const hatted = () => {
  const pipe = pot(8, [[0.085, 0], [0.085, 0.62], [0.1, 0.64], [0.1, 0.66]]);
  const hat = new THREE.ConeGeometry(0.19, 0.11, 8).translate(0, 0.86, 0).toNonIndexed();
  const legs = [0, 2.1, 4.2].map((a) => new THREE.BoxGeometry(0.016, 0.2, 0.016).translate(Math.cos(a) * 0.09, 0.74, Math.sin(a) * 0.09).toNonIndexed());
  for (const g of [hat, ...legs]) g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.getAttribute('position').count * 3).fill(1), 3));
  return mergeGeometries([pipe, hat, ...legs]);
};

/** television aerial on its mast */
const mast = () => {
  const k = new Kit().bar([0, 0, 0], [0, 3.1, 0], 0.045, '#8f9596').bar([-0.7, 2.9, 0], [0.7, 2.9, 0], 0.025, '#a3a9aa').bar([0, 2.3, -0.5], [0, 2.3, 0.45], 0.025, '#a3a9aa');
  for (let i = 0; i < 9; i++) k.bar([-0.66 + i * 0.165, 2.9, -0.13 - 0.02 * i], [-0.66 + i * 0.165, 2.9, 0.13 + 0.02 * i], 0.014, '#b3b8b8');
  for (let i = 0; i < 4; i++) k.bar([-0.36 + i * 0.03, 2.3, -0.45 + i * 0.28], [0.36 - i * 0.03, 2.3, -0.45 + i * 0.28], 0.016, '#b3b8b8');
  return k.shape();
};

/** quad with its four corners, from the lower left anticlockwise, and what is at its window */
export type WindowQuad = (corners: V3[], color: THREE.Color, building: number, axes: number) => void;

type V3 = [number, number, number];
/** what a face is covered with; `uv` is in metres, v up the slope or wall */
export type Cover = 'tile' | 'slate' | 'seam' | 'render' | 'brick' | 'sheet' | 'glass';
/** triangle that faces outwards; one colour or one per corner */
export type PutTriangle = (cover: Cover, corners: [V3, V3, V3], uv: Array<[number, number]>, colors: THREE.Color[], building: number) => void;

/** numbers from -1 to 1 that always come out the same for a place */
const dice = (x: number, z: number) => {
  let n = 0;
  return () => {
    const s = Math.sin(x * 12.9898 + z * 78.233 + ++n * 37.719) * 43758.5453;
    return (s - Math.floor(s)) * 2 - 1;
  };
};
/** like `dice`, from 0 to 1, for all of a building */
const habit = (building: number, n: number) => {
  const s = Math.sin(building * 91.7 + n * 47.3) * 43758.5453;
  return s - Math.floor(s);
};

/** Faces of one piece in its own axes: u along it, y up, v across it, downhill. */
class Piece {
  readonly roll: () => number;
  private readonly cos: number;
  private readonly sin: number;
  constructor(
    private readonly put: PutTriangle,
    readonly p: RoofPiece,
    readonly building: number,
    /** out of the measured direction, and out of plumb along u and v */
    yaw = 0,
    private readonly lean: [number, number] = [0, 0]
  ) {
    this.roll = dice(p.x, p.z);
    this.cos = Math.cos(p.angle + yaw);
    this.sin = Math.sin(p.angle + yaw);
  }
  at(u: number, y: number, v: number): V3 {
    const { p, cos, sin, lean } = this;
    const a = u + lean[0] * (y - p.y), b = v + lean[1] * (y - p.y);
    return [p.x + cos * a + sin * b, y, p.z - sin * a + cos * b];
  }
  /** `d` metres to and fro */
  near(d: number): number {
    return this.roll() * d;
  }
  /** a face with three or four corners, in either order; `from`: a point behind it */
  face(cover: Cover, corners: V3[], uv: Array<[number, number]>, colors: THREE.Color | THREE.Color[], from: V3): void {
    const at = corners.map((c) => this.at(...c));
    const [a, b, c] = at;
    const o = this.at(...from);
    const [e, f, g] = [b, c, o].map((q) => [q[0] - a[0], q[1] - a[1], q[2] - a[2]]);
    const back = (e[1] * f[2] - e[2] * f[1]) * g[0] + (e[2] * f[0] - e[0] * f[2]) * g[1] + (e[0] * f[1] - e[1] * f[0]) * g[2] > 0;
    const tint = (i: number) => (Array.isArray(colors) ? colors[i] : colors);
    for (let i = 2; i < at.length; i++) {
      const [j, k] = back ? [i, i - 1] : [i - 1, i];
      this.put(cover, [a, at[j], at[k]], [uv[0], uv[j], uv[k]], Array.isArray(colors) ? [tint(0), tint(j), tint(k)] : [colors], this.building);
    }
  }
  /** a strip between two lines with as many points */
  strip(cover: Cover, low: V3[], high: V3[], colors: [THREE.Color, THREE.Color], from: V3): void {
    let run = 0;
    for (let i = 1; i < low.length; i++) {
      const [a, b, c, d] = [low[i - 1], low[i], high[i], high[i - 1]];
      const next = run + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const [h0, h1] = [Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]), Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2])];
      this.face(cover, [a, b, c, d], [[run, 0], [next, 0], [next, h1], [run, h0]], [colors[0], colors[0], colors[1], colors[1]], from);
      run = next;
    }
  }
}

const NONE: Array<[number, number]> = [[0, 0], [0, 0], [0, 0], [0, 0]];
const LEAD = new THREE.Color('#8b9192');
const ZINC = new THREE.Color('#9ba2a3');
const VERDIGRIS = new THREE.Color('#8fae9f');
const RUST = new THREE.Color('#7c5b4d');
const CONCRETE = new THREE.Color('#a39d92');
const TIMBER = new THREE.Color('#8d7f6c');
const CLAY = ['#a5705a', '#8a6250', '#b58468', '#75594c', '#94857a'].map((c) => new THREE.Color(c));
const dark = (c: THREE.Color, by: number) => c.clone().multiplyScalar(by);
const isTiled = (c: THREE.Color) => {
  const { h, s } = c.getHSL({ h: 0, s: 0, l: 0 });
  return s > 0.22 && (h < 0.11 || h > 0.95);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function chimney(k: Piece, level: PlacedPiece['level'], pots: Record<'round' | 'square' | 'hat' | 'stub', Instances>, aerial: Instances) {
  const { p, building } = k;
  const top = p.y + p.h;
  const slope = (u: number, v: number) => {
    const [x, , z] = k.at(u, p.y, v);
    const y = level?.(x, z);
    return y !== undefined && Math.abs(y - p.y) < 2.5 ? y : p.y;
  };
  const brick = isTiled(p.color) || (p.h > 1.2 && p.h < 5 && k.roll() > 0.62);
  const color = (brick ? BRICK : PLASTER).clone().lerp(p.color, brick && !isTiled(p.color) ? 0.12 : 0.35).multiplyScalar(0.95 + k.near(0.05));
  const half: Array<[number, number]> = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([u, v]) => [(u * p.l) / 2 + k.near(0.015), (v * p.w) / 2 + k.near(0.015)]);
  const foot = Math.min(p.y - 0.9, ...half.map(([u, v]) => slope(u, v) - 0.2));
  // shaft in lifts of half a metre, none quite above the other
  const crown = top - 0.1, collar = crown - (p.h > 1.1 ? 0.2 + 0.08 * k.roll() : 0.1);
  const steps = Math.max(1, Math.min(6, Math.round((collar - foot) / 0.6)));
  const centre: V3 = [0, (foot + top) / 2, 0];
  const ring = (y: number, out: number, rough: number): V3[] => half.map(([u, v]) => [u + Math.sign(u) * out + k.near(rough), y + k.near(rough), v + Math.sign(v) * out + k.near(rough)]);
  // smoke blackens the top, some sides more than others
  const sooty = 0.5 + 0.5 * k.roll();
  const soot = (y: number) => dark(color, 1 - (0.1 + 0.32 * sooty) * Math.max(0, 1 - (top - y) / (0.5 + 0.9 * sooty)) - 0.05 * (1 + k.roll()) / 2);
  const closed = (l: V3[]) => [...l, l[0]];
  const cover: Cover = brick ? 'brick' : 'render';
  let low = ring(foot, 0, 0), tone = soot(foot);
  for (let i = 1; i <= steps; i++) {
    const y = lerp(foot, collar, i / steps);
    const high = ring(y, 0, 0.016), next = soot(y);
    k.strip(cover, closed(low), closed(high), [tone, next], centre);
    [low, tone] = [high, next];
  }
  // where the render has come off, bricks show
  if (!brick && k.roll() > 0.1) {
    const [a, b] = [Math.floor((k.roll() + 1) * 2), p.y + (0.3 + 0.35 * (k.roll() + 1)) * p.h];
    const [q, r] = [half[a % 4], half[(a + 1) % 4]];
    const L = Math.hypot(r[0] - q[0], r[1] - q[1]);
    const size = Math.min(0.75, L * 0.34) * (0.85 + 0.25 * k.roll()), mid = 0.5 + k.near(0.18);
    const [nu, nv] = [(q[1] - r[1]) / L, (r[0] - q[0]) / L];
    const out = nu * (q[0] + r[0]) + nv * (q[1] + r[1]) > 0 ? 0.03 : -0.03;
    const spot = (g: number, reach: number): [V3, [number, number]] => {
      const [along, up] = [mid * L + Math.cos(g) * reach * size, Math.sin(g) * reach * size * 0.8];
      return [[lerp(q[0], r[0], along / L) + nu * out, b + up, lerp(q[1], r[1], along / L) + nv * out], [along, up]];
    };
    const edge = Array.from({ length: 9 }, (_, i) => spot((i / 9) * 2 * Math.PI, 0.72 + k.near(0.3)));
    const [heart, at] = spot(0, 0);
    if (b + size < collar && b - size > p.y) edge.forEach(([e, uv], i) => k.face('brick', [heart, e, edge[(i + 1) % 9][0]], [at, uv, edge[(i + 1) % 9][1]], dark(BRICK, 0.82), centre));
  }
  // sheet-metal apron where it comes out of the roof
  const skirt = half.map(([u, v]): V3 => [u + Math.sign(u) * 0.02, slope(u, v) + 0.15 + k.near(0.035), v + Math.sign(v) * 0.02]);
  k.strip('sheet', closed(skirt.map(([u, , v]): V3 => [u * 1.01, foot, v * 1.01])), closed(skirt), [LEAD, dark(LEAD, 0.9)], centre);
  // corbelled course below the cap
  const jut = 0.03 + 0.012 * k.roll();
  const [under, over] = [ring(collar, jut, 0.01), ring(crown, jut, 0.012)];
  k.strip(cover, closed(low), closed(under), [dark(tone, 0.72), dark(tone, 0.72)], [0, top + 1, 0]);
  k.strip(cover, closed(under), closed(over), [soot(collar), soot(crown)], centre);
  // cap cast by hand: chipped corners, uneven edges, black around the pots
  const slab = CONCRETE.clone().lerp(p.color, 0.2).multiplyScalar(0.9 + k.near(0.08));
  const [tu, tv] = [k.near(0.02), k.near(0.02)];
  const brim: Array<[number, number]> = [];
  const reach = 0.075 + 0.02 * k.roll();
  half.forEach(([u, v], i) => {
    const [n, m] = half[(i + 1) % 4];
    const [cu, cv] = [u + Math.sign(u) * reach, v + Math.sign(v) * reach], [du, dv] = [n + Math.sign(n) * reach, m + Math.sign(m) * reach];
    const L = Math.hypot(du - cu, dv - cv);
    const chip = k.roll() > 0.45 ? 0.05 + 0.05 * (k.roll() + 1) : 0.012;
    const parts = Math.max(1, Math.min(4, Math.round(L / 0.8)));
    brim.push([lerp(cu, du, chip / L), lerp(cv, dv, chip / L)]);
    for (let j = 1; j < parts; j++) brim.push([lerp(cu, du, j / parts) + k.near(0.014), lerp(cv, dv, j / parts) + k.near(0.014)]);
    brim.push([lerp(du, cu, (0.01 + 0.03 * (k.roll() + 1)) / L), lerp(dv, cv, (0.01 + 0.03 * (k.roll() + 1)) / L)]);
  });
  const lid = brim.map(([u, v]): V3 => [u, top + tu * u + tv * v + k.near(0.012), v]);
  k.strip('render', closed(brim.map(([u, v]): V3 => [u * 0.985, crown - 0.012, v * 0.985])), closed(lid), [dark(slab, 0.78), dark(slab, 0.95)], centre);
  // a mortar bed that sheds the rain, blackest along the middle
  const inner = lid.map(([u, , v]): V3 => {
    const [a, b] = [u * (1 - 0.13 / Math.max(0.2, Math.abs(u))), v * 0.45];
    return [a, top + tu * a + tv * b + 0.03, b];
  });
  const black = dark(slab, 0.52 - 0.26 * sooty);
  k.strip('render', closed(lid), closed(inner), [slab, black], [0, top - 1, 0]);
  for (let i = 0; i < inner.length; i++) k.face('render', [[0, top + 0.03, 0], inner[i], inner[(i + 1) % inner.length]], NONE, black, [0, top - 1, 0]);

  // pots of several generations; now and then one is gone
  const n = Math.max(1, Math.min(7, Math.round(p.l / 0.62)));
  const place = new THREE.Object3D();
  const taste = habit(building, 3);
  const clay = CLAY[Math.floor(taste * CLAY.length)];
  for (let i = 0; i < n; i++) {
    const [a, b, c, d, e] = [k.roll(), k.roll(), k.roll(), k.roll(), k.roll()];
    if (n > 2 && a > 0.84) continue;
    const kind = b > 0.72 ? 'hat' : b < -0.86 ? 'stub' : taste > 0.7 ? 'square' : 'round';
    place.position.set(...k.at(((i + 0.5) / n - 0.5) * (p.l - 0.1) + c * 0.05, top - 0.01, d * 0.045));
    place.rotation.set(c * 0.055, e * (kind === 'square' ? 0.14 : 3), d * 0.055);
    const wide = 0.94 + 0.12 * a;
    place.scale.set(wide, kind === 'hat' ? 0.95 + 0.3 * e : 0.92 + 0.3 * e, wide);
    place.updateMatrix();
    const tint = kind === 'hat' ? dark(ZINC, 0.8 + 0.15 * c) : clay.clone().lerp(CLAY[Math.floor((e + 1) * 2.49)], 0.4).multiplyScalar(0.8 + 0.16 * a).lerp(CONCRETE, 0.12 + 0.12 * c);
    pots[kind].add(building, place.matrix.clone(), tint);
  }
  if (k.roll() > 0.6) {
    place.position.set(...k.at(p.l * 0.3, top - 0.9, p.w / 2 + 0.05));
    place.rotation.set(k.near(0.03), k.roll() * 3, k.near(0.03));
    place.scale.set(1, 1 + k.near(0.25), 1);
    place.updateMatrix();
    aerial.add(building, place.matrix.clone());
  }
}

/** how high the roof of a dormer lies above its eaves, from side (-1) to side (1) */
const PROFILES: Record<'gable' | 'hip' | 'arch' | 'shed', Array<[across: number, up: number]>> = {
  gable: [[-1, 0], [-0.5, 0.49], [0, 1], [0.5, 0.49], [1, 0]],
  hip: [[-1, 0], [-0.5, 0.5], [0, 1], [0.5, 0.5], [1, 0]],
  arch: [[-1, 0], [-0.72, 0.5], [-0.38, 0.87], [0, 1], [0.38, 0.87], [0.72, 0.5], [1, 0]],
  shed: [[-1, 0], [-0.33, 0], [0.33, 0], [1, 0]],
};

function dormer(k: Piece, roof: THREE.Color, window: WindowQuad) {
  const { p, building } = k;
  const wide = p.l >= 2.6;
  const tiled = isTiled(roof);
  const pale = roof.r + roof.g + roof.b > 1.35;
  // the dormers of a house were built alike, by hand
  const [way, coat] = [habit(building, 1), habit(building, 2)];
  const shape = wide ? 'shed' : way < 0.42 ? 'gable' : way < 0.66 ? 'hip' : way < 0.88 ? 'arch' : 'shed';
  const cover: Cover = shape === 'arch' || shape === 'shed' || pale || coat > 0.62 ? 'seam' : tiled ? 'tile' : 'slate';
  const skin = (cover === 'seam' && tiled ? [ZINC, VERDIGRIS, RUST, LEAD][Math.floor(coat * 40) % 4].clone() : dark(roof, 0.96)).multiplyScalar(0.97 + k.near(0.05));
  const plaster = PLASTER.clone().multiplyScalar(0.93 + k.near(0.06));
  const pitch = Math.max(0.35, Math.hypot(p.gx, p.gz));

  const H = p.h + k.near(0.03), W = p.l / 2;
  const front = p.w / 2, back = -p.w / 2 - 0.15;
  const eaves = p.y + H;
  const tilt = k.near(0.016);
  const level = (u: number) => eaves + tilt * u;
  const behind: V3 = [0, p.y, 0];

  // window wall, its corners a little out of square
  const f = front + 0.012;
  const [bl, br, tr, tl]: V3[] = [[-W + k.near(0.012), p.y - 0.1, f], [W + k.near(0.012), p.y - 0.1, f], [W + k.near(0.02), level(W), f + k.near(0.02)], [-W + k.near(0.02), level(-W), f + k.near(0.02)]];
  window([bl, br, tr, tl].map((c) => k.at(...c)), plaster, building, Math.max(1, Math.round(p.l / 1.5)));

  const rise = shape === 'shed' ? 0.14 * p.w : p.l * (shape === 'arch' ? 0.2 : 0.3) * (1 + k.near(0.09));
  const profile = PROFILES[shape];
  const over = 0.12 + k.near(0.025), out = 0.17 + k.near(0.03);
  const thick = cover === 'seam' ? 0.045 : 0.075;
  // cheeks, clad like the roof or plastered, with their top under the eaves
  const cheek: Cover = tiled && !(cover === 'seam' && coat > 0.8) ? 'render' : cover === 'tile' ? 'render' : cover;
  const side = cheek === 'render' ? plaster : skin;
  const climb = (v: number) => (shape === 'shed' ? (rise * (front - v)) / (front - back) : 0);
  for (const s of [-1, 1]) {
    const vs = [front, lerp(front, back, 0.5) + k.near(0.05), back];
    const low = vs.map((v): V3 => [s * W + k.near(0.006), p.y - 0.25, v]);
    const high = vs.map((v, i): V3 => [s * W + (i ? k.near(0.018) : 0), level(s * W) + climb(v) - 0.01, v]);
    k.strip(cheek, low, high, [dark(side, 0.88), side], behind);
    // lead dressed up the cheek and out over the covering, cut by eye
    const n = Math.max(2, Math.round(p.w / 0.45));
    const line = Array.from({ length: n + 1 }, (_, i) => lerp(front + 0.05, Math.max(back, front - H / pitch), i / n));
    const [up, fold, down] = [0.1, 0.02, 0.13].map((d, i) => line.map((v): V3 => [s * (W + [0.016, 0.024, d + 0.02][i] + (i === 2 ? k.near(0.022) : 0)), p.y + (front - v) * pitch + (i === 0 ? d + k.near(0.02) : 0.022 + (i === 2 ? k.near(0.008) : 0.01)), v]));
    k.strip('sheet', fold, up, [LEAD, dark(LEAD, 0.92)], behind);
    k.strip('sheet', down, fold, [dark(LEAD, 0.95), LEAD], [0, p.y - 9, 0]);
  }
  // apron below the window
  const n = Math.max(2, Math.round(p.l / 0.5));
  const us = Array.from({ length: n + 1 }, (_, i) => lerp(-W - 0.1, W + 0.1, i / n));
  k.strip('sheet', us.map((u): V3 => [u, p.y - 0.2 * pitch + 0.03, front + 0.2 + k.near(0.02)]), us.map((u): V3 => [u, p.y + 0.05, front + 0.03]), [dark(LEAD, 0.95), LEAD], [0, p.y - 9, 0]);

  // roof: a net over the profile, sagging between front and back
  const deep = Math.max(2, Math.round((front - back + rise) / 0.6));
  const sag = 0.02 + 0.018 * k.roll();
  const [R, L] = [rise, shape === 'shed' ? 0 : rise];
  const net = profile.map(([a, h]) => {
    const vf = front + out - (shape === 'hip' ? h * W * 0.8 : 0), vb = back - L * h;
    return Array.from({ length: deep + 1 }, (_, j): V3 => {
      const t = j / deep, v = lerp(vf, vb, t) + (j ? 0 : k.near(0.014));
      const own = shape === 'shed' ? climb(v) + 0.02 : R * h;
      return [a * (W + over) * (1 + k.near(0.008)), level(a * W) + 0.02 + own - (h + 0.35) * sag * Math.sin(Math.PI * t) + k.near(0.009), v];
    });
  });
  const mid = profile.length >> 1;
  const inside: V3 = [0, eaves - 6, 0];
  const run = [0];
  for (let i = 1; i < net.length; i++) run.push(run[i - 1] + Math.hypot(net[i][0][0] - net[i - 1][0][0], net[i][1][1] - net[i - 1][1][1]));
  const shift = k.roll() * 3;
  const covered: Cover = cover;
  for (let i = 1; i < net.length; i++) {
    const left = i <= mid;
    const up = (q: number) => (left ? run[q] : run[run.length - 1] - run[q]);
    for (let j = 1; j <= deep; j++) {
      const [a, b, c, d] = [net[i - 1][j - 1], net[i][j - 1], net[i][j], net[i - 1][j]];
      const uv: Array<[number, number]> = shape === 'shed' ? [[a[0], -a[2]], [b[0], -b[2]], [c[0], -c[2]], [d[0], -d[2]]] : [[a[2] + shift, up(i - 1)], [b[2] + shift, up(i)], [c[2] + shift, up(i)], [d[2] + shift, up(i - 1)]];
      k.face(covered, [a, b, c, d], uv, skin, inside);
    }
  }
  const lower = (l: V3[], by: number, inwards = 0): V3[] => l.map(([u, y, v]) => [u, y - by, v - inwards]);
  const edge = cover === 'seam' ? dark(skin, 0.8) : dark(skin, 0.68);
  for (const l of [net[0], net[net.length - 1]]) k.strip('sheet', lower(l, thick), l, [dark(edge, 0.85), edge], [0, l[0][1], 0]);
  const brow = net.map((l) => l[0]);
  if (shape === 'hip') {
    const [a, , top, , e] = brow;
    k.face(covered, [a, e, top], [[a[0], 0], [e[0], 0], [top[0], Math.hypot(top[1] - a[1], top[2] - a[2])]], dark(skin, 1.02), [0, eaves - 1, back]);
    k.face('sheet', [a, e, [e[0], e[1] - thick, e[2]], [a[0], a[1] - thick, a[2]]], NONE, edge, [0, a[1], 0]);
  } else {
    // rounded or pointed wall under the roof, and boards along its rim
    const wall = brow.map(([u, y]): V3 => [u * (W / (W + over)), y - thick, front + 0.02]);
    const foot = wall.map(([u]): V3 => [u, level(u) - 0.02, front + 0.02]);
    if (shape !== 'shed') k.strip(cheek === 'render' ? 'render' : 'seam', foot, wall, [plaster, dark(plaster, 0.8)], behind);
    const board = coat < 0.5 ? plaster : TIMBER.clone().multiplyScalar(0.9 + k.near(0.1));
    k.strip('sheet', lower(brow, thick), brow, [edge, edge], behind);
    k.strip('render', brow.map(([u, y, v]): V3 => [u * 0.985, y - thick - 0.1 + k.near(0.007), v - 0.035]), brow.map(([u, y, v]): V3 => [u * 0.985, y - thick + 0.005, v - 0.03]), [dark(board, 0.86), board], behind);
  }
  // moulding over the window
  const lip = [-1, 0, 1].map((a): V3 => [a * (W + 0.05), level(a * W) - 0.09 + k.near(0.006), front + 0.06]);
  k.strip('render', lip, lip.map(([u, y, v]): V3 => [u, y + 0.085, v + 0.012]), [plaster, plaster], behind);
  k.strip('render', lip.map(([u, y]): V3 => [u, y + 0.085, front]), lip.map(([u, y, v]): V3 => [u, y + 0.085, v + 0.012]), [plaster, plaster], [0, p.y, 0]);
  if (shape !== 'gable' && shape !== 'hip') return;
  // ridge tiles bedded in mortar, or a roll of sheet
  const spine = net[mid];
  if (cover === 'tile') {
    const [a, b] = [spine[0], spine[deep]];
    const m = Math.max(2, Math.round((a[2] - b[2]) / 0.34));
    const on = (v: number) => {
      const t = Math.min(deep - 1e-6, Math.max(0, ((a[2] - v) / (a[2] - b[2])) * deep));
      return lerp(spine[Math.floor(t)][1], spine[Math.floor(t) + 1][1], t % 1);
    };
    for (let i = 0; i < m; i++) {
      const [v0, v1] = [lerp(a[2], b[2], i / m) + 0.03, lerp(a[2], b[2], (i + 1) / m)];
      const [w, h, du] = [0.105 + k.near(0.01), 0.055 + k.near(0.012), k.near(0.016)];
      const arc = (v: number, g: number): V3[] => [[-1, -0.6], [-0.55, 0.75], [0.55, 0.75], [1, -0.6]].map(([x, y]) => [a[0] + du + x * w * g, on(v) + y * h * g, v]);
      const tone = dark(skin, 0.86 + 0.14 * k.roll());
      const [o, q] = [arc(v0, 1.08), arc(v1, 0.94)];
      k.strip('sheet', o, q, [tone, dark(tone, 0.93)], [0, eaves - 1, (v0 + v1) / 2]);
      k.face('sheet', o, NONE, dark(tone, 0.6), [0, eaves, back]);
    }
  } else {
    const cap = (du: number, dy: number) => spine.map(([u, y, v]): V3 => [u + du + k.near(0.006), y + dy, v]);
    k.strip('sheet', cap(-0.055, -0.012), cap(0, 0.032), [edge, dark(skin, 1.03)], inside);
    k.strip('sheet', cap(0.055, -0.012), cap(0, 0.032), [edge, dark(skin, 1.03)], inside);
  }
}

function roofWindow(k: Piece) {
  const { p } = k;
  const pitch = Math.hypot(p.gx, p.gz);
  const flat = pitch < 0.12;
  const long = p.w * Math.hypot(1, pitch);
  const [cos, sin] = [1 / Math.hypot(1, pitch), pitch / Math.hypot(1, pitch)];
  /** u across, d down the slope, o out of it */
  const on = (u: number, d: number, o: number): V3 => [u, p.y - d * sin + o * cos, d * cos + o * sin];
  const deep = on(0, 0, -3);
  const n = Math.max(1, Math.round(p.l / 1.15)), m = Math.max(1, Math.round(long / 1.6));
  const metal = new THREE.Color(['#4a5157', '#565b5d', '#6d5a4a', '#787e80'][Math.floor(habit(k.building, 5) * 4)]);
  // apron: a sheet cut and folded by hand
  const rim = flat ? 0.1 : 0.15;
  const [A, B] = [p.l / 2, long / 2];
  const collar: Array<[number, number]> = [[-A - rim, B + rim * 1.5], [k.near(0.2), B + rim * 1.5], [A + rim, B + rim * 1.5], [A + rim, k.near(0.2)], [A + rim, -B - rim], [k.near(0.2), -B - rim], [-A - rim, -B - rim], [-A - rim, k.near(0.2)]];
  const seat = LEAD.clone().lerp(p.color, 0.15).multiplyScalar(0.94 + k.near(0.08));
  const outer = collar.map(([u, d]) => on(u + k.near(0.02), d + k.near(0.022), 0.018 + k.near(0.006)));
  const up = flat ? 0.16 : 0.1;
  const inner = collar.map(([u, d]) => on(Math.max(-A, Math.min(A, u)), Math.max(-B, Math.min(B, d)), 0.03));
  k.strip('sheet', [...outer, outer[0]], [...inner, inner[0]], [dark(seat, 0.92), seat], deep);
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const [w, h] = [p.l / n, long / m];
      const [u, d] = [(i + 0.5 - n / 2) * w, (j + 0.5 - m / 2) * h];
      const [du, dd] = [w / 2 - 0.012, h / 2 - 0.012];
      const skew = k.near(0.014);
      // somebody lets in air
      const ajar = !flat && k.roll() > 0.8 ? 0.08 + 0.1 * (k.roll() + 1) : k.near(0.006);
      const wall = (a: number, b: number, o: number): V3 => on(u + a * du - b * skew * h, d + b * dd + a * skew * w, o + (b + 1) * 0.5 * ajar);
      const ring = (g: number, o: number): V3[] => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => wall(a * (1 - g / du), b * (1 - g / dd), o + k.near(0.003)));
      const round = (l: V3[]) => [...l, l[0]];
      const middle = on(u, d, -0.4);
      const own = dark(metal, 0.92 + 0.1 * k.roll());
      const [foot, brow, pane] = [ring(0, 0).map(([a, y, v]): V3 => [a, y - (ajar > 0.02 ? ajar : 0), v]), ring(0.006, up), ring(0.055 + k.near(0.006), up)];
      k.strip('sheet', round(foot), round(brow), [dark(own, 0.8), own], middle);
      k.strip('sheet', round(brow), round(pane), [own, dark(own, 1.12)], middle);
      const glass = ring(0.055, up - 0.018);
      k.strip('sheet', round(glass), round(pane), [dark(own, 0.5), dark(own, 0.6)], on(u, d, 9));
      // sky at the head, the dark room or a pale blind behind, dust washed down to the sill
      const sky = GLASS.clone().lerp(p.color, 0.3).multiplyScalar(0.85 + 0.2 * k.roll());
      const room = k.roll() > 0.55 ? sky.clone().lerp(PLASTER, 0.4) : dark(sky, 0.45);
      const dust = sky.clone().lerp(new THREE.Color('#8c8778'), 0.4);
      const cut = 0.3 + 0.2 * k.roll();
      const [bl, br, tr, tl] = glass;
      const mix = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
      const [ml, mr] = [mix(bl, tl, cut + k.near(0.12)), mix(br, tr, cut + k.near(0.12))];
      const [ll, lr] = [mix(bl, tl, 0.07), mix(br, tr, 0.05)];
      k.face('glass', [bl, br, lr, ll], NONE, [dust, dust, sky, sky], middle);
      k.face('glass', [ll, lr, mr, ml], NONE, [dark(sky, 0.9), sky, room, sky], middle);
      k.face('glass', [ml, mr, tr, tl], NONE, [sky, room, sky, dark(sky, 1.1)], middle);
    }
}

export function buildRoofPieces(pieces: PlacedPiece[], put: PutTriangle, window: WindowQuad): THREE.Group {
  const fired = () => new THREE.MeshStandardMaterial({ roughness: 0.84, vertexColors: true });
  const pots = {
    round: new Instances(pot(8, [[0.125, 0], [0.135, 0.05], [0.115, 0.1], [0.128, 0.42], [0.152, 0.45], [0.15, 0.51]]), fired()),
    square: new Instances(pot(4, [[0.19, 0], [0.165, 0.07], [0.155, 0.48], [0.19, 0.51], [0.19, 0.56]], Math.PI / 4), fired()),
    stub: new Instances(pot(8, [[0.13, 0], [0.14, 0.14], [0.125, 0.17]]), fired()),
    hat: new Instances(hatted(), new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.15, vertexColors: true })),
  };
  const aerial = new Instances(mast(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.2 }));
  const frame = new Instances(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#4a5157', roughness: 0.6, metalness: 0.25 }));
  const module = new Instances(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2).translate(0, 1, 0), new THREE.MeshStandardMaterial({ roughness: 0.2, metalness: 0.1, envMapIntensity: 0.6 }));
  const place = new THREE.Object3D();
  place.rotation.order = 'YXZ';

  for (const { piece: p, roof, building, level } of pieces) {
    const roll = dice(p.z, p.x);
    if (p.kind === PieceKind.Chimney) chimney(new Piece(put, p, building, roll() * 0.03, [roll() * 0.03, roll() * 0.03]), level, pots, aerial);
    else if (p.kind === PieceKind.Dormer) dormer(new Piece(put, p, building, roll() * 0.022, [roll() * 0.014, roll() * 0.014]), roof, window);
    else if (p.kind === PieceKind.Window) roofWindow(new Piece(put, p, building, roll() * 0.022));
    else if (p.kind === PieceKind.Solar) {
      const pitch = Math.hypot(p.gx, p.gz);
      const tilt = Math.atan(pitch), long = p.w * Math.hypot(1, pitch);
      const [cos, sin, ux, uz] = [Math.cos(tilt), Math.sin(tilt), Math.cos(p.angle), -Math.sin(p.angle)];
      const at = (u: number, y: number, v: number, sx: number, sy: number, sz: number, askew = 0) => {
        place.position.set(p.x + ux * u - uz * v, y, p.z + uz * u + ux * v);
        place.rotation.set(tilt + askew, p.angle + askew, askew);
        place.scale.set(sx, sy, sz);
        place.updateMatrix();
        return place.matrix.clone();
      };
      frame.add(building, at(0, p.y - 0.02, 0, p.l, 0.09, long));
      const [n, m] = [Math.max(1, Math.round(p.l / 1.1)), Math.max(1, Math.round(long / 1.7))];
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++) {
          const v = ((j + 0.5) / m - 0.5) * long;
          module.add(building, at(((i + 0.5) / n - 0.5) * p.l, p.y - v * sin, v * cos, Math.max(p.l / n - 0.035, 0.25), 0.11, Math.max(long / m - 0.035, 0.25), roll() * 0.006), dark(SOLAR, 1 + roll() * 0.18));
        }
    }
  }
  const g = new THREE.Group();
  for (const i of [...Object.values(pots), aerial, frame, module]) i.build(g);
  return g;
}
