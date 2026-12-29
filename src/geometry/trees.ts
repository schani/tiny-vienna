import * as THREE from 'three';
import type { TreeRecord } from '../types';
import { isYoungBedTree } from './life/walkmap';
import type { Focus } from './cutaway';
import { mottle, smooth } from './streetTextures';
import { groundHeight } from './terrain';
import { moveInstance, setShapes, tintInstance } from '../render/detail';
import { mark } from '../render/shading';
import type { P3 } from './kit';
import type { Season } from '../render/sky';

export interface Trees {
  group: THREE.Group;
  /** autumn leaves */
  litter: THREE.Group;
  /** cuts down the trees between the camera and `focus`; null lets them all stand */
  keepClear: (focus: Focus | null, view: { azimuth: number; elevation: number }) => boolean;
  setSeason: (season: Season) => void;
}

const random = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

interface Soup {
  pos: number[];
  nrm: number[];
  uv: number[];
  col: number[];
}
const soup = (): Soup => ({ pos: [], nrm: [], uv: [], col: [] });

const toGeometry = (s: Soup) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(s.pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(s.nrm, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(s.uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(s.col, 3));
  return g;
};

/** Tapered round branch through the points; `tone`: colour of each corner. */
function branch(s: Soup, pts: THREE.Vector3[], r0: number, r1: number, sides: number, tone: [number, number, number]) {
  const along = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3();
  const rings = pts.map((p, i) => {
    along.subVectors(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)]).normalize();
    u.set(along.z, 0.3, -along.x).cross(along).normalize();
    v.crossVectors(along, u);
    const r = THREE.MathUtils.lerp(r0, r1, i / (pts.length - 1));
    return Array.from({ length: sides + 1 }, (_, k) => {
      const a = (k / sides) * Math.PI * 2;
      const n = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a));
      return { p: p.clone().addScaledVector(n, r), n };
    });
  });
  for (let i = 1; i < rings.length; i++)
    for (let k = 0; k < sides; k++)
      for (const q of [rings[i - 1][k], rings[i][k], rings[i][k + 1], rings[i - 1][k], rings[i][k + 1], rings[i - 1][k + 1]]) {
        s.pos.push(q.p.x, q.p.y, q.p.z);
        s.nrm.push(q.n.x, q.n.y, q.n.z);
        s.uv.push(...SOLID);
        s.col.push(...tone);
      }
}

/** Flat sprig of a cell of the leaf texture, lit as part of the crown. */
function sprig(s: Soup, at: THREE.Vector3, face: THREE.Vector3, up: THREE.Vector3, light: THREE.Vector3, w: number, h: number, leaf: Leaf, shade: number, warm: number) {
  const x = new THREE.Vector3().crossVectors(up, face).normalize().multiplyScalar(w / 2);
  const y = new THREE.Vector3().crossVectors(face, x).normalize().multiplyScalar(h / 2);
  const [u0, v0, u1, v1] = cellOf(leaf);
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
    s.pos.push(at.x + x.x * a + y.x * b, at.y + x.y * a + y.y * b, at.z + x.z * a + y.z * b);
    s.nrm.push(light.x, light.y, light.z);
    s.uv.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1);
    s.col.push(shade * (1 + warm), shade, shade * (1 - warm));
  }
}

interface Habit {
  leaf: Leaf;
  /** clumps of leaves, sprigs in all, size of a sprig */
  clumps: number;
  sprigs: number;
  size: number;
  /** half-width of the crown at a height from -1 to 1 */
  profile: (y: number) => number;
  /** radius of a clump */
  clump: number;
  limbs: number;
  /** closed dark heart, for crowns of few sprigs */
  heart?: boolean;
  /** share of the sprigs that is drawn, from the outside */
  outer?: number;
}
/** egg, widest at `at`; `low`, `high`: how full it is below and above */
const egg = (at: number, low: number, high: number) => (y: number) => {
  const t = y < at ? (at - y) / (at + 1) : (y - at) / (1 - at);
  return Math.max(0, 1 - t ** (y < at ? low : high)) ** 0.5;
};

/** Crown of leaf clumps on limbs, within the unit ball. */
function leafyCrown(h: Habit, seed: number): THREE.BufferGeometry {
  const R = random(seed);
  const s = soup();
  const heads = Array.from({ length: h.clumps }, (_, i) => {
    // three of four at the outside, the others fill the heart
    const inner = i % 4 === 3;
    const y = 0.9 - (1.75 * (i + 0.5)) / h.clumps + (R() - 0.5) * 0.12;
    const a = i * 2.39996 + (R() - 0.5) * 0.8;
    const q = h.profile(y) * (inner ? 0.35 : 0.98 - h.clump * 0.8 + (R() - 0.5) * 0.12);
    return { c: new THREE.Vector3(Math.cos(a) * q, y * (1 - h.clump * 0.45), Math.sin(a) * q), r: h.clump * (0.78 + R() * 0.45), tint: 0.9 + R() * 0.2 };
  });
  const list: Array<{ d: number; draw: (o: Soup) => void }> = [];
  const each = Math.round(h.sprigs / heads.length);
  for (const { c, r, tint } of heads)
    for (let i = 0; i < each; i++) {
      const y = 1 - (1.7 * (i + R())) / each, a = i * 2.39996 + R() * 0.9, q = Math.sqrt(Math.max(0, 1 - y * y));
      const out = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
      const at = c.clone().addScaledVector(out, r * (0.72 + R() * 0.36));
      const far = at.length();
      const face = out.clone().add(new THREE.Vector3(R() - 0.5, R() * 0.7, R() - 0.5).multiplyScalar(1.1)).normalize();
      const hang = new THREE.Vector3(R() - 0.5, 0.35 + R(), R() - 0.5).normalize();
      const light = out.clone().multiplyScalar(0.55).addScaledVector(at.clone().normalize(), 0.6).add(new THREE.Vector3(0, 0.18, 0)).normalize();
      const deep = THREE.MathUtils.smoothstep(far, 0.25, 0.95);
      const shade = tint * (0.86 + R() * 0.26) * THREE.MathUtils.lerp(0.42, 1.06, deep) * THREE.MathUtils.lerp(0.68, 1.08, (at.y + 1) / 2) * THREE.MathUtils.lerp(0.8, 1.06, (y + 1) / 2);
      const size = h.size * (0.75 + R() * 0.5);
      const warm = (R() - 0.35) * 0.14 * deep;
      list.push({ d: far, draw: (o) => sprig(o, at, face, hang, light, size, size, h.leaf, shade, warm) });
    }
  if (h.heart) for (const { c, r, tint } of heads.filter((_, i) => i % 4 === 3)) heart(s, c, r * 1.1, tint);
  // outer leaves first: they hide the inner ones, which then cost nothing
  list.sort((a, b) => b.d - a.d).slice(0, Math.ceil(list.length * (h.outer ?? 1))).forEach(({ draw }) => draw(s));
  limbs(s, heads.filter((_, i) => h.limbs && i % Math.max(1, Math.floor(heads.length / h.limbs)) === 0).map(({ c }) => c), 0.034, [0.58, 0.29, 0.95], R);
  return toGeometry(s);
}

/** Eight-sided body in the shade of the leaves around it. */
function heart(s: Soup, c: THREE.Vector3, r: number, tint: number) {
  const g = new THREE.OctahedronGeometry(r);
  const at = g.getAttribute('position'), v = new THREE.Vector3();
  for (let i = 0; i < at.count; i++) {
    v.fromBufferAttribute(at, i);
    const shade = tint * THREE.MathUtils.lerp(0.26, 0.5, (c.y + v.y + 1) / 2);
    s.nrm.push(...v.clone().normalize().toArray());
    s.pos.push(...v.add(c).toArray());
    s.uv.push(...SOLID);
    s.col.push(shade, shade, shade);
  }
}

const FOOT = new THREE.Vector3(0, -0.98, 0);
/** Limbs from the trunk to `tips`, bent like boughs. */
function limbs(s: Soup, tips: THREE.Vector3[], girth: number, tone: [number, number, number], R: () => number, coarse = false) {
  if (!tips.length) return;
  for (const tip of tips) {
    const from = FOOT.clone().lerp(new THREE.Vector3(0, tip.y, 0), 0.1 + R() * 0.45);
    const knee = from.clone().lerp(tip, 0.5).add(new THREE.Vector3((R() - 0.5) * 0.14 - tip.x * 0.08, 0.08, (R() - 0.5) * 0.14 - tip.z * 0.08));
    branch(s, coarse ? [from, tip] : [from, knee, tip], girth, girth * 0.14, coarse ? 3 : 5, tone);
  }
  branch(s, [FOOT, new THREE.Vector3(0.02, -0.2, -0.02), new THREE.Vector3(-0.03, 0.7, 0.02)], girth * 1.9, girth * 0.12, coarse ? 4 : 6, tone);
}

let green: THREE.MeshStandardMaterial | undefined;
/** Leaves of plants that stand still, in the colours of their corners. */
export function plantMat(): THREE.MeshStandardMaterial {
  if (green) return green;
  green = new THREE.MeshStandardMaterial({ map: leafTexture(), vertexColors: true, roughness: 0.9, alphaTest: 0.5, side: THREE.DoubleSide });
  mark(green, 'G_CLEAN', 'G_SPRIG');
  return green;
}

/** Round leafy bush within the unit ball; `bloom`: flowers among the leaves. */
export function bush(leaf: Leaf, color: string, seed: number, sprigs = 90, size = 0.5, bloom = ''): THREE.BufferGeometry {
  const g = leafyCrown({ leaf, clumps: 5, sprigs, size, profile: egg(-0.1, 3, 2.4), clump: 0.62, limbs: 0 }, seed);
  const col = g.getAttribute('color'), c = new THREE.Color();
  const R = random(seed + 3);
  for (let i = 0; i < col.count; i += 6) {
    c.set(bloom && R() < 0.3 ? bloom : color);
    const gain = bloom && R() < 0.3 ? 1.1 : 1;
    for (let k = i; k < i + 6; k++) col.setXYZ(k, col.getX(k) * c.r * gain, col.getY(k) * c.g * gain, col.getZ(k) * c.b * gain);
  }
  return g;
}

/** Clipped hedge of the given size, standing on the ground. */
export function hedge(w: number, h: number, d: number, color: string, seed: number, dense = 34, size = 0.3): THREE.BufferGeometry {
  const R = random(seed);
  const s = soup();
  const c = new THREE.Color(color);
  const faces: Array<[THREE.Vector3, () => P3, number]> = [
    [new THREE.Vector3(0, 1, 0), () => [(R() - 0.5) * w, h, (R() - 0.5) * d], w * d],
    [new THREE.Vector3(0, 0, 1), () => [(R() - 0.5) * w, R() * h, d / 2], w * h],
    [new THREE.Vector3(0, 0, -1), () => [(R() - 0.5) * w, R() * h, -d / 2], w * h],
    [new THREE.Vector3(1, 0, 0), () => [w / 2, R() * h, (R() - 0.5) * d], d * h],
    [new THREE.Vector3(-1, 0, 0), () => [-w / 2, R() * h, (R() - 0.5) * d], d * h],
  ];
  for (const [out, spot, area] of faces)
    for (let i = 0; i < Math.max(3, area * dense); i++) {
      const at = new THREE.Vector3(...spot()).addScaledVector(out, (R() - 0.6) * 0.06);
      const face = out.clone().add(new THREE.Vector3(R() - 0.5, R() - 0.3, R() - 0.5).multiplyScalar(0.9)).normalize();
      const up = new THREE.Vector3(R() - 0.5, R() + 0.2, R() - 0.5).normalize();
      const from = s.col.length;
      sprig(s, at, face, up, out.clone().setY(out.y + 0.35).normalize(), size, size, 'ovate', (0.75 + R() * 0.4) * (0.62 + 0.42 * (at.y / h)), (R() - 0.4) * 0.12);
      for (let k = from; k < s.col.length; k += 3) {
        s.col[k] *= c.r;
        s.col[k + 1] *= c.g;
        s.col[k + 2] *= c.b;
      }
    }
  return toGeometry(s);
}

/** Piece of a creeper that hangs on a wall, about half a metre wide and high: the wall behind it, z towards the light. */
export function curtain(leaf: Leaf, color: string, seed: number, sprigs: number, size: number): THREE.BufferGeometry {
  const R = random(seed), s = soup(), c = new THREE.Color(color);
  for (let i = 0; i < sprigs; i++) {
    const [x, y, z] = [((i * 0.618) % 1) - 0.5, 0.5 - (i + R()) / sprigs, 0.03 + 0.15 * R()];
    const face = new THREE.Vector3(R() - 0.5, 0.1 + 0.5 * R(), 0.9).normalize(), up = new THREE.Vector3((R() - 0.5) * 1.6, 0.6 + R(), 0).normalize();
    // leaves deep in the mat get less light
    sprig(s, new THREE.Vector3(x * 0.56, y * 0.5, z), face, up, new THREE.Vector3(x * 0.8, 0.45, 0.85).normalize(), size, size, leaf, (0.6 + 2.6 * z) * (0.86 + 0.28 * R()), (R() - 0.4) * 0.14);
  }
  for (let k = 0; k < s.col.length; k += 3) {
    s.col[k] *= c.r;
    s.col[k + 1] *= c.g;
    s.col[k + 2] *= c.b;
  }
  return toGeometry(s);
}

/** Crown clipped to a cube, within -1 to 1. */
function clippedCrown(sprigs: number, size: number, seed: number): THREE.BufferGeometry {
  const R = random(seed);
  const s = soup();
  const sides = [[0, 1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]].map((n) => new THREE.Vector3(...(n as P3)));
  for (let i = 0; i < sprigs; i++) {
    const out = sides[i % 5];
    const at = new THREE.Vector3(R() * 2 - 1, R() * 2 - 1, R() * 2 - 1).multiplyScalar(1 - size * 0.3);
    at.addScaledVector(out, 0.98 - (R() * 0.06 + at.dot(out)));
    const face = out.clone().add(new THREE.Vector3(R() - 0.5, R() - 0.4, R() - 0.5).multiplyScalar(0.5)).normalize();
    const light = out.clone().addScaledVector(at, 0.25).setY(out.y + 0.25).normalize();
    sprig(s, at, face, new THREE.Vector3(R() - 0.5, 0.3 + R(), R() - 0.5).normalize(), light, size, size, 'ovate', (0.8 + R() * 0.3) * THREE.MathUtils.lerp(0.72, 1.06, (at.y + 1) / 2), (R() - 0.4) * 0.1);
  }
  return toGeometry(s);
}

/** Black pine: flat plates of needles on bare limbs; yew and spruce: dense tiers down to the ground. */
function coniferCrown(plates: boolean, seed: number, TIERS = plates ? 15 : 46, EACH = plates ? 36 : 14, big = 0.24): THREE.BufferGeometry {
  const R = random(seed);
  const s = soup();
  const tips: THREE.Vector3[] = [];
  const list: Array<{ d: number; draw: () => void }> = [];
  for (let t = 0; t < TIERS; t++) {
    const k = (t + 0.5) / TIERS;
    const y = plates ? -0.45 + 1.35 * k : -0.95 + 1.85 * k;
    const reach = plates ? 0.72 * Math.sqrt(1 - (0.9 * k) ** 2) : 0.86 * (1 - k) ** 0.8;
    const a = t * 2.39996;
    const c = new THREE.Vector3(Math.cos(a) * reach, y, Math.sin(a) * reach);
    tips.push(c);
    for (let i = 0; i < EACH; i++) {
      const b = R() * 6.283, q = Math.sqrt(R()) * (plates ? 0.36 : 0.26);
      const at = c.clone().add(new THREE.Vector3(Math.cos(b) * q, (R() - 0.4) * (plates ? 0.14 : 0.2), Math.sin(b) * q));
      if (!plates && i % 3 === 0) at.multiplyScalar(0.7).setY(at.y);
      const face = new THREE.Vector3(Math.cos(b) * 0.7, 0.5 + R(), Math.sin(b) * 0.7).normalize();
      const light = new THREE.Vector3(at.x, 0.7, at.z).normalize();
      const shade = (0.8 + R() * 0.35) * THREE.MathUtils.lerp(0.5, 1.05, THREE.MathUtils.smoothstep(Math.hypot(at.x, at.z), 0.05, 0.8 * reach + 0.2)) * (at.y > c.y ? 1.05 : 0.75);
      const size = big * (0.8 + R() * 0.4);
      list.push({ d: at.length(), draw: () => sprig(s, at, face, new THREE.Vector3(at.x, 0.4, at.z).normalize(), light, size, size * 1.1, 'needles', shade, 0) });
    }
  }
  list.sort((a, b) => b.d - a.d).forEach(({ draw }) => draw());
  if (plates && EACH > 9) limbs(s, tips, 0.03, [0.9, 0.42, 0.62], R);
  return toGeometry(s);
}

/** Leafless crown: limbs, boughs and sprays of fine twigs. */
function bareCrown(h: Habit, seed: number, EACH = 13, big = 1): THREE.BufferGeometry {
  const R = random(seed);
  const s = soup();
  const N = 15, tips: THREE.Vector3[] = [];
  for (let i = 0; i < N; i++) {
    const y = 0.86 - (1.35 * (i + 0.5)) / N, a = i * 2.39996 + R() * 0.5, q = h.profile(y) * 0.8;
    tips.push(new THREE.Vector3(Math.cos(a) * q, y * 0.9, Math.sin(a) * q));
  }
  limbs(s, tips, 0.03 * big, [0.95, 0.95, 0.95], R, big > 1);
  for (const tip of tips)
    for (let k = 0; k < EACH; k++) {
      const from = FOOT.clone().lerp(tip, 0.55 + 0.42 * R());
      const out = tip.clone().sub(FOOT).normalize().add(new THREE.Vector3(R() - 0.5, R() * 0.5, R() - 0.5).multiplyScalar(1.5)).normalize();
      if (k < 3 && big === 1) branch(s, [from, from.clone().addScaledVector(out, 0.3)], 0.01, 0.003, 3, [1, 1, 1]);
      const size = 0.36 * big * (0.8 + R() * 0.5);
      const at = from.clone().addScaledVector(out, size * 0.46);
      if (at.length() > 1.02) at.setLength(1.02);
      const face = new THREE.Vector3(R() - 0.5, R() * 0.8, R() - 0.5).cross(out).normalize();
      sprig(s, at, face, out, out.clone().setY(Math.abs(out.y) + 0.5).normalize(), size, size, 'twigs', 0.95 + R() * 0.2, 0);
    }
  return toGeometry(s);
}

const COLS = 3, ROWS = 2, CELL = 384;
const LEAVES = ['ovate', 'lobed', 'fan', 'feather', 'needles', 'twigs'] as const;
type Leaf = (typeof LEAVES)[number];
const cellOf = (l: Leaf): [number, number, number, number] => {
  const i = LEAVES.indexOf(l), x = i % COLS, y = Math.floor(i / COLS), e = 3 / CELL;
  return [(x + e) / COLS, 1 - (y + 1 - e) / ROWS, (x + 1 - e) / COLS, 1 - (y + e) / ROWS];
};
/** a white spot without holes, in the corner of the twigs */
const SOLID: [number, number] = [1 - 14 / (COLS * 512), 14 / (ROWS * 512)];

let leaves: THREE.CanvasTexture | undefined;
/** Sprigs, pale grey to be multiplied with the crown colour. */
export function leafTexture(): THREE.CanvasTexture {
  if (leaves) return leaves;
  const c = document.createElement('canvas');
  c.width = COLS * CELL;
  c.height = ROWS * CELL;
  const x = c.getContext('2d', { willReadFrequently: true })!;
  const R = random(77);
  const grey = (v: number) => `rgb(${v},${v},${Math.round(v * 0.96)})`;
  /** outline of a leaf of length 1 along +x, stalk at the origin */
  const blade: Record<string, () => void> = {
    ovate: () => {
      x.moveTo(0, 0);
      x.bezierCurveTo(0.1, -0.42, 0.62, -0.42, 1, 0);
      x.bezierCurveTo(0.62, 0.42, 0.1, 0.42, 0, 0);
    },
    lobed: () => {
      x.moveTo(0, 0);
      for (const [px, py] of [[0.05, -0.34], [0.3, -0.24], [0.42, -0.5], [0.58, -0.2], [1, 0], [0.58, 0.2], [0.42, 0.5], [0.3, 0.24], [0.05, 0.34]]) x.lineTo(px, py);
      x.closePath();
    },
    slim: () => {
      x.moveTo(0, 0);
      x.quadraticCurveTo(0.6, -0.34, 1, 0);
      x.quadraticCurveTo(0.6, 0.34, 0, 0);
    },
  };
  const leaf = (kind: string, px: number, py: number, a: number, size: number, v: number, vein = true) => {
    x.save();
    x.translate(px, py);
    x.rotate(a);
    x.scale(size, size);
    x.fillStyle = grey(v);
    x.beginPath();
    blade[kind]();
    x.fill();
    if (!vein) return x.restore();
    x.strokeStyle = 'rgba(255,255,240,0.5)';
    x.lineWidth = 0.035;
    x.beginPath();
    x.moveTo(0.06, 0);
    x.lineTo(0.9, 0);
    x.stroke();
    x.restore();
  };
  LEAVES.forEach((kind, i) => {
    x.save();
    x.translate((i % COLS) * CELL + CELL / 2, Math.floor(i / COLS) * CELL + CELL / 2);
    // cells are drawn as if 512 wide
    x.scale(CELL / 512, CELL / 512);
    const spot = (reach: number) => {
      const a = R() * 6.283, q = Math.sqrt(R()) * reach;
      return [Math.cos(a) * q, Math.sin(a) * q, a] as const;
    };
    if (kind === 'ovate' || kind === 'lobed')
      for (let k = 0; k < 64; k++) {
        const [px, py, a] = spot(186);
        leaf(kind, px, py, a + (R() - 0.5) * 1.8, kind === 'lobed' ? 74 : 62, 140 + (k / 64) * 70 + R() * 45);
      }
    if (kind === 'fan')
      for (let k = 0; k < 30; k++) {
        const [px, py, a] = spot(180);
        const v = 150 + R() * 70;
        for (let j = -3; j <= 3; j++) leaf('slim', px, py, a + j * 0.42, 64 - Math.abs(j) * 8, v + R() * 26);
      }
    if (kind === 'feather')
      for (let k = 0; k < 34; k++) {
        const [px, py, a] = spot(165);
        x.save();
        x.translate(px, py);
        x.rotate(a + (R() - 0.5));
        const v = 150 + R() * 70;
        for (let j = 0; j < 7; j++) for (const side of [-1, 1]) leaf('ovate', j * 11, 0, side * 1.1, 24 - j, v + R() * 30, false);
        leaf('ovate', 7 * 11, 0, 0, 20, v + 20, false);
        x.restore();
      }
    if (kind === 'needles')
      for (let k = 0; k < 26; k++) {
        const [px, py, a] = spot(170);
        for (let j = 0; j < 20; j++) {
          const b = a + (j / 20 - 0.5) * 3.4, l = 58 + R() * 18, v = 130 + R() * 110;
          x.strokeStyle = grey(v);
          x.lineWidth = 4.2;
          x.beginPath();
          x.moveTo(px, py);
          x.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l);
          x.stroke();
        }
      }
    if (kind === 'twigs') {
      const twig = (px: number, py: number, a: number, l: number, w: number, depth: number) => {
        const qx = px + Math.cos(a) * l, qy = py + Math.sin(a) * l;
        x.strokeStyle = grey(190 + depth * 14);
        x.lineWidth = w;
        x.lineCap = 'round';
        x.beginPath();
        x.moveTo(px, py);
        x.quadraticCurveTo((px + qx) / 2 + (R() - 0.5) * l * 0.2, (py + qy) / 2, qx, qy);
        x.stroke();
        if (!depth) return;
        for (let j = 0; j < 4; j++) {
          const t = 0.3 + 0.7 * (j / 3);
          twig(px + (qx - px) * t, py + (qy - py) * t, a + (j % 2 ? 1 : -1) * (0.35 + R() * 0.45), l * (0.5 + R() * 0.16), Math.max(3.2, w * 0.62), depth - 1);
        }
      };
      twig(0, 236, -Math.PI / 2, 236, 11, 3);
      x.fillStyle = '#fff';
      x.fillRect(228, 228, 28, 28);
    }
    x.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  t.generateMipmaps = false;
  t.mipmaps = denseMips(c);
  t.name = 'leaves';
  return (leaves = t);
}

/** Smaller copies in which as much of every cell passes the alpha test as in the full picture, so that crowns stay full from afar. */
function denseMips(full: HTMLCanvasElement): HTMLCanvasElement[] {
  const share = (d: Uint8ClampedArray, w: number, x0: number, y0: number, cw: number, ch: number, gain: number) => {
    let n = 0;
    for (let y = y0; y < y0 + ch; y++) for (let x = x0; x < x0 + cw; x++) if (d[(y * w + x) * 4 + 3] * gain > 127) n++;
    return n / (cw * ch);
  };
  const want: number[] = [];
  const out = [full];
  for (let w = full.width / 2, h = full.height / 2, prev = full; w >= 1; w = Math.floor(w / 2), h = Math.max(1, Math.floor(h / 2))) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d', { willReadFrequently: true })!;
    x.imageSmoothingQuality = 'high';
    x.drawImage(prev, 0, 0, w, h);
    prev = c;
    const cw = Math.floor(w / COLS), ch = Math.floor(h / ROWS);
    const level = document.createElement('canvas');
    level.width = w;
    level.height = h;
    const lx = level.getContext('2d')!;
    const img = x.getImageData(0, 0, w, h);
    const d = img.data;
    if (w === full.width / 4) LEAVES.forEach((_, i) => (want[i] = share(d, w, (i % COLS) * cw, Math.floor(i / COLS) * ch, cw, ch, 1)));
    if (w < full.width / 4 && cw && ch)
      LEAVES.forEach((_, i) => {
        const x0 = (i % COLS) * cw, y0 = Math.floor(i / COLS) * ch;
        let lo = 0.5, hi = 8;
        for (let k = 0; k < 7; k++) {
          const g = (lo + hi) / 2;
          if (share(d, w, x0, y0, cw, ch, g) < want[i]) lo = g;
          else hi = g;
        }
        for (let y = y0; y < y0 + ch; y++) for (let q = x0; q < x0 + cw; q++) d[(y * w + q) * 4 + 3] = Math.min(255, d[(y * w + q) * 4 + 3] * hi);
      });
    if (!cw || !ch) for (let k = 3; k < d.length; k += 4) d[k] = 255;
    lx.putImageData(img, 0, 0);
    out.push(level);
    if (w === 1) break;
  }
  return out;
}

/** Bark with long furrows. */
function barkTexture(): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d')!;
  x.fillStyle = '#c9c5bd';
  x.fillRect(0, 0, S, S);
  mottle(x, false, 1, 0.25);
  const R = random(5);
  for (let i = 0; i < 120; i++) {
    const px = R() * S, py = R() * S, l = 24 + R() * 60, w = 2 + R() * 4;
    x.strokeStyle = i % 3 ? `rgba(60,50,40,${0.18 + R() * 0.25})` : 'rgba(255,250,240,0.25)';
    x.lineWidth = w;
    x.lineCap = 'round';
    for (const ox of [0, px < S / 2 ? S : -S])
      for (const oy of [0, py < S / 2 ? S : -S]) {
        x.beginPath();
        x.moveTo(px + ox, py + oy);
        x.quadraticCurveTo(px + ox + (R() - 0.5) * 10, py + oy + l / 2, px + ox, py + oy + l);
        x.stroke();
      }
  }
  return smooth(c);
}

/** Unit-high trunk with a flared foot, thinning towards the crown. */
function trunk(sides: number): THREE.BufferGeometry {
  const profile = [[0.66, 0], [0.5, 0.035], [0.42, 0.1], [0.37, 0.45], [0.3, 0.85], [0.2, 1.08]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(sides > 5 ? profile : profile.filter((_, i) => i % 3 !== 1), sides);
  const at = g.getAttribute('position'), uv = g.getAttribute('uv');
  for (let i = 0; i < at.count; i++) uv.setXY(i, uv.getX(i) * 2, at.getY(i) * 3);
  return g;
}

/** The kinds of crown, by genus. */
const HABITS = {
  lime: { leaf: 'ovate', clumps: 30, sprigs: 760, size: 0.2, profile: egg(-0.25, 2.4, 1.7), clump: 0.3, limbs: 7 },
  maple: { leaf: 'lobed', clumps: 26, sprigs: 740, size: 0.21, profile: egg(0, 2.2, 2.2), clump: 0.33, limbs: 7 },
  plane: { leaf: 'lobed', clumps: 24, sprigs: 780, size: 0.18, profile: egg(0.15, 2, 2.6), clump: 0.31, limbs: 9 },
  chestnut: { leaf: 'fan', clumps: 28, sprigs: 720, size: 0.23, profile: egg(-0.1, 3, 2.4), clump: 0.31, limbs: 6 },
  airy: { leaf: 'feather', clumps: 19, sprigs: 700, size: 0.2, profile: egg(0.3, 1.5, 3), clump: 0.3, limbs: 10 },
  small: { leaf: 'ovate', clumps: 13, sprigs: 400, size: 0.32, profile: egg(0.05, 1.8, 2.2), clump: 0.4, limbs: 6 },
} satisfies Record<string, Habit>;
type Kindred = keyof typeof HABITS;
const GENUS: Record<string, Kindred> = {
  tilia: 'lime', fagus: 'lime', davidia: 'lime', pyrus: 'lime', betula: 'lime', ulmus: 'lime', celtis: 'lime', acer: 'maple', liriodendron: 'maple', catalpa: 'maple', paulownia: 'maple', quercus: 'maple',
  platanus: 'plane', aesculus: 'chestnut', juglans: 'chestnut', sophora: 'airy', robinia: 'airy', gleditsia: 'airy', koelreuteria: 'airy', gymnocladus: 'airy', ailanthus: 'airy',
  fraxinus: 'airy', pterocarya: 'airy', magnolia: 'small', cercis: 'small', crataegus: 'small', prunus: 'small', hibiscus: 'small', malus: 'small', elaeagnus: 'small',
};

/** how the leaves of a genus differ from the average green: hue, saturation, lightness */
const GREENS: Record<string, P3> = {
  tilia: [-0.015, 0.02, 0.02], acer: [0, 0, 0], platanus: [-0.02, -0.08, 0.05], aesculus: [0.02, 0.03, -0.06], celtis: [0.015, -0.06, -0.02], ulmus: [0.01, 0, -0.05], sophora: [0.03, -0.05, 0.02],
  robinia: [-0.03, 0.02, 0.06], koelreuteria: [-0.03, 0, 0.04], betula: [-0.025, 0.02, 0.05], quercus: [0.01, -0.02, -0.05], pinus: [0.03, 0.06, 0.07], taxus: [0.03, 0.08, 0.02],
};
/** heading of the limes on the Albertina terrace */
const TERRACE = -Math.atan2(4.56, 3.73);

/** Looks up the light of the surroundings at the corners: a sprig is small, and many lie over one another in every pixel. */
function lightAtCorners(shader: { vertexShader: string; fragmentShader: string }): void {
  const VARYINGS = 'varying vec4 vOpenSky, vAround;\nvarying float vAbove;\nvarying vec3 vSheen;';
  const chunk = THREE.ShaderChunk;
  const cloud = (glsl: string) => glsl.replaceAll('gCloud( gW.xz )', 'vAround.w');
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', `#include <common>\n${VARYINGS}`)
    .replace('#include <shadowmap_pars_vertex>', '#include <lights_pars_begin>\n#include <shadowmap_pars_vertex>')
    .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
  vec3 gW = cameraPosition + mvPosition.xyz * mat3( viewMatrix );
  vec3 gN = normalize( transformedNormal * mat3( viewMatrix ) );
  vOpenSky = gOpenSky( gW + gN * 1.3 );
  vAround = vec4( gIndirect( gW, gN, vOpenSky, hemisphereLights[ 0 ].skyColor, hemisphereLights[ 0 ].groundColor ), gCloud( gW.xz ) );
  vAbove = gW.y - gStreet( gW.xz );
  vec3 gR = reflect( vec3( 0.0, 0.0, - 1.0 ), normalize( transformedNormal ) ) * mat3( viewMatrix );
  vSheen = vec3( 0.035, 0.031, 0.028 ) * gSkyImage( gR, 0.9 ) * mix( 0.2, 1.0, gSeen( vOpenSky, gR ) );`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${VARYINGS}`)
    .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vSheen;')
    .replace('#include <lights_lambert_fragment>', chunk.lights_lambert_fragment.replace('gOpenSky( gW + gN * 1.3 )', 'vOpenSky').replace('gW.y - gStreet( gW.xz )', 'vAbove'))
    .replace('#include <lights_fragment_begin>', cloud(chunk.lights_fragment_begin).replace(/gIndirect\( gW.*groundColor \)/, 'vAround.rgb'))
    .replace('#include <lights_fragment_maps>', cloud(chunk.lights_fragment_maps));
}

export function buildTrees(trees: TreeRecord[], rise: (t: TreeRecord) => number = (t) => groundHeight(t.x, t.z)): Trees {
  const group = new THREE.Group();
  group.name = 'trees';

  const leaf = new THREE.MeshLambertMaterial({ map: leafTexture(), vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
  mark(leaf, 'G_CLEAN', 'G_LEAF');
  // a crown leans as one, its sprigs flutter
  leaf.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float gWind;')
      // limbs keep their colour through the year
      .replace('#include <color_vertex>', '#include <color_vertex>\nif ( color.b > color.g * 2.0 ) vColor.rgb = vec3( 0.15, 0.115, 0.08 );')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  float sway = instanceMatrix[ 3 ].x * 0.05 + instanceMatrix[ 3 ].z * 0.04 - gTime * 1.1;
  float lift = 0.5 + 0.5 * position.y;
  transformed.x += gWind * lift * ( 0.05 * sin( sway ) + 0.02 * sin( gTime * 3.7 + position.y * 5.0 + sway * 3.0 ) );
  transformed.z += gWind * lift * 0.03 * sin( sway * 1.3 + 1.0 );
  transformed.y += gWind * 0.012 * sin( gTime * 5.0 + dot( normal, vec3( 23.0, 31.0, 17.0 ) ) + sway * 2.0 );`);
    // both sides of a sprig are lit as part of the crown
    shader.fragmentShader = shader.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;');
    lightAtCorners(shader);
  };
  interface Kind { leaf: Shape; bare?: Shape; list: number[]; mesh?: THREE.InstancedMesh }
  type Shape = [near: THREE.BufferGeometry, far: THREE.BufferGeometry, close?: number, mid?: THREE.BufferGeometry];
  const names = Object.keys(HABITS) as Kindred[];
  const kinds: Kind[] = [
    ...names.map((n, i): Kind => ({
      // the same clumps in all three
      leaf: [leafyCrown(HABITS[n], 11 + i * 12), leafyCrown({ ...HABITS[n], sprigs: 90, size: HABITS[n].size * (n === 'small' ? 1.7 : 2.4), limbs: 0, heart: true, outer: 0.75 }, 11 + i * 12), 10, leafyCrown({ ...HABITS[n], sprigs: 270, size: HABITS[n].size * 1.6 }, 11 + i * 12)],
      bare: [bareCrown(HABITS[n], 5 + i), bareCrown(HABITS[n], 5 + i, 4, 1.7)],
      list: [],
    })),
    { leaf: [coniferCrown(true, 91), coniferCrown(true, 91, 15, 4, 0.55), 10, coniferCrown(true, 91, 15, 14, 0.36)], list: [] },
    { leaf: [coniferCrown(false, 92), coniferCrown(false, 92, 22, 3, 0.5), 10, coniferCrown(false, 92, 46, 5, 0.38)], list: [] },
    { leaf: [clippedCrown(620, 0.3, 93), clippedCrown(50, 0.95, 93), 10, clippedCrown(220, 0.5, 93)], bare: [bareCrown(HABITS.lime, 5), bareCrown(HABITS.lime, 5, 4, 1.7)], list: [] },
  ];
  const [PINE, YEW, CLIPPED] = [0, 1, 2].map((i) => names.length + i);
  /** unnamed trees: a guess that keeps to the size */
  const kindOf = (t: TreeRecord, r: number, luck: number): number => {
    if (t.conifer) return t.s === 'pinus' || t.h > 12 ? PINE : YEW;
    const known = t.s && GENUS[t.s];
    if (known) return names.indexOf(known);
    if (t.y !== undefined) return CLIPPED;
    if (r < 2) return names.indexOf('small');
    return names.indexOf(luck < 0.3 ? 'maple' : luck < 0.6 ? 'lime' : luck < 0.75 ? 'airy' : r > 5 ? (luck < 0.88 ? 'plane' : 'chestnut') : 'maple');
  };

  const o = new THREE.Object3D();
  const col = new THREE.Color();
  const other = new THREE.Color();
  const tint = (t: TreeRecord, season: Season, c: THREE.Color) => {
    const [hue, sat, light] = GREENS[t.s ?? ''] ?? (t.conifer ? GREENS.taxus : [0, 0, 0]);
    c.set(t.col).offsetHSL(hue, sat - 0.12, light - 0.05);
    if (t.conifer) return c;
    const luck = Math.abs(Math.sin(t.x * 12.9898 + t.z * 78.233) * 43758.5453) % 1;
    if (season === 'winter') return c.set('#6b5b4c').offsetHSL(0, 0, (luck - 0.5) * 0.08);
    if (season === 'spring') return c.lerp(other.set('#a9c95a'), 0.35);
    if (season === 'autumn') return c.lerp(other.set(luck < 0.35 ? '#d9a92e' : luck < 0.65 ? '#cf7d2c' : luck < 0.8 ? '#a8472a' : '#9aa03f'), 0.62 + 0.3 * ((luck * 7) % 1));
    return c;
  };
  const trunks = new THREE.InstancedMesh(trunk(12), new THREE.MeshStandardMaterial({ map: barkTexture(), roughness: 0.95 }), trees.length);
  const slots: Array<{ mesh?: THREE.InstancedMesh; at: number; crown: THREE.Matrix4; trunk: THREE.Matrix4; r: number; top: number }> = [];

  trees.forEach((t, i) => {
    const R = random(1 + Math.floor(Math.abs(t.x * 7919 + t.z * 104729)) % 2147483000);
    R();
    const young = isYoungBedTree(t);
    const base = (young ? BED_TOP : (t.y ?? 0.12)) + rise(t);
    const r = young ? 1.1 + R() * 0.2 : t.r;
    const h = young ? 4.4 : t.h;
    const half = t.conifer ? h * 0.44 : THREE.MathUtils.clamp(h * 0.36, r * 0.72, r * 1.6);
    const midY = base + Math.max(h - half, half * 0.62 + 1.9);
    const stem = midY - base - half * 0.1;
    const girth = young ? 0.3 : THREE.MathUtils.clamp(r * 0.24, 0.35, 1.7);

    o.position.set(t.x, base, t.z);
    o.rotation.set(0, R() * Math.PI * 2, 0);
    o.scale.set(girth, stem, girth);
    o.updateMatrix();
    trunks.setMatrixAt(i, o.matrix);
    trunks.setColorAt(i, col.set(t.s === 'platanus' ? '#b9b09a' : t.s === 'betula' ? '#e6e2d8' : '#8d7a66').multiplyScalar(0.8 + R() * 0.4));
    const trunkM = o.matrix.clone();

    o.position.set(t.x, midY, t.z);
    const wide = r * 1.12;
    o.rotation.set((R() - 0.5) * 0.16, R() * Math.PI * 2, (R() - 0.5) * 0.16);
    o.scale.set(wide * (0.95 + R() * 0.1), half * 1.06, wide * (0.95 + R() * 0.1));
    const kind = young ? names.indexOf('small') : kindOf(t, r, R());
    if (kind === CLIPPED) {
      o.rotation.set(0, TERRACE, 0);
      o.scale.set(r, half, r);
    }
    o.updateMatrix();
    slots.push({ at: kinds[kind].list.push(i) - 1, crown: o.matrix.clone(), trunk: trunkM, r: wide, top: midY + half });
  });

  for (const kind of kinds) {
    const { list } = kind;
    if (!list.length) continue;
    const mesh = (kind.mesh = new THREE.InstancedMesh(kind.leaf[0], leaf, list.length));
    setShapes(mesh, ...kind.leaf);
    list.forEach((i, at) => {
      slots[i].mesh = mesh;
      mesh.setMatrixAt(at, slots[i].crown);
      mesh.setColorAt(at, tint(trees[i], 'summer', col));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
  }
  setShapes(trunks, trunks.geometry, trunk(5));
  trunks.castShadow = trunks.receiveShadow = true;
  group.add(trunks);
  addTreeBeds(group, trees.filter(isYoungBedTree));

  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  const stump = new THREE.Matrix4();
  let cut = new Set<number>();
  let last = '';
  const keepClear: Trees['keepClear'] = (f, view) => {
    const key = f ? `${f.x}|${f.z}|${view.azimuth.toFixed(2)}|${view.elevation.toFixed(2)}` : '';
    if (key === last) return false;
    last = key;
    const next = new Set<number>();
    if (f) {
      const dx = Math.sin(view.azimuth), dz = Math.cos(view.azimuth), t = Math.tan(view.elevation);
      trees.forEach((tree, i) => {
        const x = tree.x - f.x, z = tree.z - f.z;
        const along = x * dx + z * dz;
        const side = Math.abs(x * dz - z * dx);
        const { r, top } = slots[i];
        if (along > -r - f.half * 0.5 && side < r + f.half && top > f.bottom + (along - r) * t) next.add(i);
      });
    }
    let touched = false;
    for (const i of new Set([...cut, ...next])) {
      if (cut.has(i) === next.has(i)) continue;
      const s = slots[i];
      moveInstance(s.mesh!, s.at, next.has(i) ? none : s.crown);
      moveInstance(trunks, i, next.has(i) ? stump.copy(s.trunk).scale(new THREE.Vector3(1, 0.07, 1)) : s.trunk);
      touched = true;
    }
    cut = next;
    return touched;
  };
  const litter = new THREE.Group();
  const setSeason: Trees['setSeason'] = (season) => {
    if (season === 'autumn' && !litter.children.length)
      litter.add(...fallenLeaves(trees.flatMap((t, i) => (t.conifer || isYoungBedTree(t) ? [] : [{ t, r: slots[i].r, top: slots[i].top, base: (t.y ?? 0.12) + rise(t), color: tint(t, 'autumn', col).clone() }]))));
    litter.visible = season === 'autumn';
    for (const { leaf: full, bare: none, list, mesh } of kinds) {
      if (!mesh) continue;
      setShapes(mesh, ...(season === 'winter' && none ? none : full));
      list.forEach((i, at) => tintInstance(mesh, at, tint(trees[i], season, col)));
    }
  };
  return { group, litter, keepClear, setSeason };
}

/** Leaves around the trunks, single ones and small drifts, and a few still sailing down. */
function fallenLeaves(under: Array<{ t: TreeRecord; r: number; top: number; base: number; color: THREE.Color }>): THREE.Mesh[] {
  const LYING = 60, FALLING = 5;
  const parts = [0, 1].map(() => ({ pos: [] as number[], col: [] as number[], leaf: [] as number[], fall: [] as number[] }));
  const c = new THREE.Color();
  const R = random(4711);
  for (const { t, r, top, base, color } of under) {
    const here = groundHeight(t.x, t.z);
    for (let k = 0; k < LYING + FALLING; k++) {
      const a = R() * 6.283, d = r * 1.25 * Math.sqrt(R());
      const x = t.x + Math.cos(a) * d, z = t.z + Math.sin(a) * d;
      const flying = k >= LYING;
      const { pos, col, leaf, fall } = parts[flying ? 1 : 0];
      const s = flying ? 0.075 + R() * 0.03 : 0.3 + R() * 0.3, turn = R() * 6.283, seed = R();
      const y = base + 0.09 + groundHeight(x, z) - here;
      const [ux, uz] = [Math.cos(turn) * s, Math.sin(turn) * s];
      c.copy(color).multiplyScalar(0.75 + R() * 0.5);
      for (const [p, q] of [[-1, -1], [1, 1], [1, -1], [-1, -1], [-1, 1], [1, 1]]) {
        if (flying) pos.push(x, y, z);
        else pos.push(x + ux * p - uz * q, y, z + uz * p + ux * q);
        col.push(c.r, c.g, c.b);
        leaf.push(p, q, seed);
        fall.push(flying ? (top - base) * 0.7 : 0, turn, s);
      }
    }
  }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  mark(mat, 'G_CLEAN', 'G_NO_SNOW');
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 aFall, aLeaf;\nvarying vec4 vLeaf;\nuniform float gTime, gWind;\nvec3 lSpin, lTilt;')
      .replace(
        '#include <beginnormal_vertex>',
        `vLeaf = vec4( aLeaf, aFall.x > 0.0 ? 0.0 : aFall.z );
  // it rocks from side to side while it turns
  float lRock = sin( gTime * 2.3 + aFall.y * 9.0 ), lTurn = gTime * 1.1 + aFall.y * 5.0;
  lSpin = vec3( cos( lTurn ), 0.5 * lRock, sin( lTurn ) );
  lTilt = normalize( cross( lSpin, vec3( 0.4 * lRock, 1.0, 0.3 ) ) );
  lSpin = normalize( lSpin );
  vec3 objectNormal = aFall.x > 0.0 ? cross( lTilt, lSpin ) : normal;`
      )
      .replace('#include <begin_vertex>', `#include <begin_vertex>
  if ( aFall.x > 0.0 ) {
    float down = 1.0 - fract( gTime * 0.09 + aFall.y );
    transformed += vec3( gWind * 5.0 * ( 1.0 - down ) + sin( gTime * 1.7 + aFall.y * 9.0 ) * 0.7, down * aFall.x, cos( gTime * 1.3 + aFall.y * 5.0 ) * 0.7 );
    transformed += ( lSpin * aLeaf.x + lTilt * aLeaf.y ) * aFall.z;
  }`);
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec4 vLeaf;
float lHash( float n ) { return fract( sin( n * 91.7 ) * 437.58 ); }
// a leaf with five lobes and a stalk: inside below zero, vein beside it
vec2 leafShape( vec2 p ) {
  float a = atan( p.x, p.y ), r = length( p );
  float lobe = abs( cos( a * 2.5 ) ), long_ = 0.62 + 0.38 * cos( a * 0.5 ) * cos( a * 0.5 );
  float edge = long_ * ( 0.5 + 0.44 * pow( lobe, 0.7 ) + 0.035 * cos( a * 27.0 ) );
  float stalk = max( abs( p.x - 0.06 * p.y * p.y ) - 0.028, max( p.y, - 1.0 - p.y ) );
  return vec2( min( r - edge, stalk ), abs( sin( a * 2.5 ) ) * r );
}`
      )
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
{
  float soft = fwidth( vLeaf.x ) + fwidth( vLeaf.y );
  vec2 leaf = vec2( 1.0 );
  float tone = 1.0;
  if ( vLeaf.w <= 0.0 ) leaf = leafShape( vLeaf.xy );
  else {
    // a drift: twelve leaves on one piece, the later ones on top
    float small = 0.075 / vLeaf.w;
    for ( float i = 0.0; i < 12.0; i ++ ) {
      float n = vLeaf.z * 37.0 + i * 1.7, turn = lHash( n ) * 6.283;
      vec2 at = ( vec2( lHash( n + 0.3 ), lHash( n + 0.6 ) ) * 2.0 - 1.0 ) * ( 1.0 - small * 1.1 );
      vec2 one = leafShape( mat2( cos( turn ), sin( turn ), - sin( turn ), cos( turn ) ) * ( vLeaf.xy - at ) / ( small * ( 0.75 + 0.4 * lHash( n + 0.9 ) ) ) );
      if ( one.x < soft / small * 0.35 ) { leaf = vec2( min( leaf.x, one.x ), one.y ); tone = 0.72 + 0.5 * lHash( n + 0.2 ); }
    }
    soft /= small;
  }
  if ( leaf.x > soft * 0.35 ) discard;
  diffuseColor.rgb *= tone * ( 1.0 - 0.22 * smoothstep( 0.06 + soft, 0.0, leaf.y ) );
}`
      );
  };
  mat.customProgramCacheKey = () => 'tiny-wien-leaves-v2';
  return parts.map(({ pos, col, leaf, fall }, i) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('aLeaf', new THREE.Float32BufferAttribute(leaf, 3));
    g.setAttribute('aFall', new THREE.Float32BufferAttribute(fall, 3));
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = true;
    if (i) {
      mesh.userData.moves = 0;
      mesh.frustumCulled = false;
    }
    return mesh;
  });
}

// Michaelerplatz 2024 redesign: young staked trees in raised round beds with light stone rims
// (reference/streets/michaelerplatz/4,9,10.jpg; positions from the Baumkataster).
const BED_TOP = 0.78;

function addTreeBeds(group: THREE.Group, young: TreeRecord[]) {
  if (!young.length) return;
  const part = (geo: THREE.BufferGeometry, color: string, place: (m: THREE.Object3D, t: TreeRecord, k: number) => void, per = 1) => {
    const mesh = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.85 }), young.length * per);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const o = new THREE.Object3D();
    young.forEach((t, i) => {
      for (let k = 0; k < per; k++) {
        o.position.set(t.x, 0, t.z);
        o.rotation.set(0, 0, 0);
        o.scale.set(1, 1, 1);
        place(o, t, k);
        o.position.y += groundHeight(t.x, t.z) + (t.off ?? 0);
        o.updateMatrix();
        mesh.setMatrixAt(i * per + k, o.matrix);
      }
    });
    group.add(mesh);
  };
  part(new THREE.CylinderGeometry(1.5, 1.5, 0.5, 56), '#d8d3c7', (o) => (o.position.y = BED_TOP - 0.25));
  part(new THREE.CylinderGeometry(1.32, 1.32, 0.06, 56), '#6f7d45', (o) => (o.position.y = BED_TOP + 0.01));
  // three stakes leaning in, tied to the trunk, plus a cross-brace
  part(new THREE.CylinderGeometry(0.035, 0.04, 2.2, 10), '#a07d55', (o, _t, k) => {
    const a = (k / 3) * Math.PI * 2;
    o.position.set(o.position.x + Math.cos(a) * 0.55, BED_TOP + 1.05, o.position.z + Math.sin(a) * 0.55);
    o.rotation.set(Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14);
  }, 3);
  part(new THREE.TorusGeometry(0.42, 0.025, 8, 36), '#a07d55', (o) => {
    o.position.y = BED_TOP + 1.7;
    o.rotation.x = Math.PI / 2;
  });
}
