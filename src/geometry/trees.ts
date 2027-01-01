import { need } from '../need';
import { feasts } from './christmas/firs';
import * as THREE from 'three';
import type { RoadRecord, TreeRecord } from '../types';
import { isYoungBedTree } from './life/walkmap';
import type { Focus } from './cutaway';
import { groundHeight } from './terrain';
import { moveInstance } from '../render/detail';
import { mark } from '../render/shading';
import catalogue from './flora/models.json';
import { Field, type Stand } from './flora/field';
import type { Head } from './flora/format';
import { DRAWN_AS, kindsOf } from './flora/kinds';
import { fallenLeaves } from './flora/litter';
import { fetchFlora } from './flora/load';
import { newYear, skins } from './flora/materials';
import { entryOf, roadways } from './flora/register';
import { onTerraces } from './flora/terraces';
import type { P3 } from './kit';
import type { Season } from '../render/sky';

export interface Trees {
  group: THREE.Group;
  /** autumn leaves */
  litter: THREE.Group;
  /** cuts down the trees between the camera and `focus`; null lets them all stand */
  keepClear: (focus: Focus | null, view: { azimuth: number; elevation: number }) => boolean;
  setSeason: (season: Season) => void;
  /** fetches their shapes and pictures; until then there is nothing to be seen of them */
  load: (renderer: THREE.WebGLRenderer, base: string) => Promise<void>;
  /** Trees that stand beyond the edge of the map, SPARE at most; they show only while `outside(true)` holds: on foot. */
  more: (trees: TreeRecord[]) => void;
  outside: (yes: boolean) => void;
}
/** room for trees beyond the edge */
const SPARE = 1200;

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
}
/** egg, widest at `at`; `low`, `high`: how full it is below and above */
const egg = (at: number, low: number, high: number) => (y: number) => {
  const t = y < at ? (at - y) / (at + 1) : (y - at) / (1 - at);
  return Math.max(0, 1 - t ** (y < at ? low : high)) ** 0.5;
};

/** Crown of leaf clumps on limbs, within the unit ball. */
function twig(wood: Soup, root: THREE.Vector3, tip: THREE.Vector3, radius: number) {
  // An opaque spot in the middle of the ovate cell of tufts.webp. Keeping
  // branches and leaves in the same draw also keeps their instance colours.
  const normal = new THREE.Vector3().subVectors(tip, root).normalize();
  const across = new THREE.Vector3().crossVectors(normal, Math.abs(normal.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize();
  for (let i = 0; i < 2; i++) {
    for (const [p, d] of [[root, -radius], [root, radius], [tip, 0]] as const) {
      wood.pos.push(p.x + across.x * d, p.y + across.y * d, p.z + across.z * d);
      wood.nrm.push(0, 1, 0);
      wood.uv.push(1 / 6, 0.75);
      wood.col.push(0.19, 0.12, 0.056);
    }
    across.cross(normal);
  }
}

function leafyCrown(h: Habit, seed: number, wood?: Soup): Soup {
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
  const root = new THREE.Vector3(0, -1, 0);
  for (const { c, r, tint } of heads) {
    if (wood) twig(wood, root, c, 0.035);
    for (let i = 0; i < each; i++) {
      const y = 1 - (1.7 * (i + R())) / each, a = i * 2.39996 + R() * 0.9, q = Math.sqrt(Math.max(0, 1 - y * y));
      const out = new THREE.Vector3(Math.cos(a) * q, y, Math.sin(a) * q);
      const at = c.clone().addScaledVector(out, r * (0.72 + R() * 0.36));
      if (wood) twig(wood, c, at, 0.011);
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
  }
  // outer leaves first: they hide the inner ones, which then cost nothing
  list.sort((a, b) => b.d - a.d).forEach(({ draw }) => draw(s));
  return s;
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
  // seen from close by it has many small tufts, from afar few large ones
  const fine = sprigs > 30 ? 0.72 : 1;
  const wood = sprigs > 30 ? soup() : undefined;
  // A tuft contains several leaves. Cap the close tuft before it is stretched
  // across a bank or planter. The compact mid and far crowns retain their area.
  const width = wood ? Math.min(size * fine, leaf === 'small' ? 0.3 : 0.235) : size * fine;
  const crown = leafyCrown({ leaf, clumps: sprigs > 30 ? 9 : 5, sprigs: Math.round(sprigs / fine ** 2), size: width, profile: egg(-0.1, 3, 2.4), clump: 0.62 }, seed, wood);
  const count = crown.pos.length / 3;
  if (wood) for (const key of ['pos', 'nrm', 'uv', 'col'] as const) crown[key].push(...wood[key]);
  const g = toGeometry(crown);
  const col = g.getAttribute('color'), uv = g.getAttribute('uv'), c = new THREE.Color();
  const R = random(seed + 3), [u0, v0] = cellOf(leaf), [u1, v1] = cellOf('blossom');
  for (let i = 0; i < count; i += 6) {
    const flower = !!bloom && R() < 0.3;
    c.set(flower ? bloom : color);
    const gain = flower ? 1.1 : 1;
    for (let k = i; k < i + 6; k++) {
      col.setXYZ(k, col.getX(k) * c.r * gain, col.getY(k) * c.g * gain, col.getZ(k) * c.b * gain);
      if (flower) uv.setXY(k, uv.getX(k) + u1 - u0, uv.getY(k) + v1 - v0);
    }
  }
  return g;
}

/** Boxwood pruned to a sphere. Each twig ends near the shears' surface,
 * with a second, darker layer behind the gaps between the tips. */
export function boxwood(count: number): THREE.BufferGeometry {
  const R = random(1962), s = soup(), tint = new THREE.Color('#5e7936');
  const width = Math.sqrt(39 / count);
  const root = new THREE.Vector3(0, -1, 0), wood = soup();
  for (let i = 0; i < count; i++) {
    const h = 1 - 2 * (i + 0.5) / count, d = Math.sqrt(1 - h * h), a = i * 2.399963;
    const normal = new THREE.Vector3(d * Math.cos(a), h, d * Math.sin(a));
    const up = new THREE.Vector3(R() - 0.5, R() - 0.5, R() - 0.5).normalize();
    const face = normal.clone().addScaledVector(up, R() - 0.5).normalize();
    const r = (i % 4 ? 0.95 : 0.78) - width * width * 0.17 + 0.038 * R();
    const tip = normal.clone().multiplyScalar(r);
    if (count > 100) twig(wood, root, tip, 0.009);
    sprig(s, tip, face, up, normal, width, width, 'small',
      (i % 4 ? 0.8 : 0.42) + 0.34 * R(), (R() - 0.5) * 0.16);
  }
  for (let i = 0; i < s.col.length; i += 3) {
    s.col[i] *= tint.r;
    s.col[i + 1] *= tint.g;
    s.col[i + 2] *= tint.b;
  }
  for (const key of ['pos', 'nrm', 'uv', 'col'] as const) s[key].push(...wood[key]);
  return toGeometry(s);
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
      sprig(s, at, face, up, out.clone().setY(out.y + 0.35).normalize(), size, size, 'small', (0.75 + R() * 0.4) * (0.62 + 0.42 * (at.y / h)), (R() - 0.4) * 0.12);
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

const COLS = 3, ROWS = 2, CELL = 384;
/** as in scripts/trees/species.ts */
const LEAVES = ['ovate', 'lobed', 'fan', 'feather', 'blossom', 'small'] as const;
type Leaf = (typeof LEAVES)[number];
const cellOf = (l: Leaf): [number, number, number, number] => {
  const i = LEAVES.indexOf(l), x = i % COLS, y = Math.floor(i / COLS), e = 3 / CELL;
  return [(x + e) / COLS, 1 - (y + 1 - e) / ROWS, (x + 1 - e) / COLS, 1 - (y + e) / ROWS];
};
let leaves: THREE.CanvasTexture | undefined;
/** Tufts of leaves, pale to be multiplied with the colour of the plant; empty until their picture has come (`leafPicture`). */
export function leafTexture(): THREE.CanvasTexture {
  if (leaves) return leaves;
  const c = document.createElement('canvas');
  c.width = COLS * CELL;
  c.height = ROWS * CELL;
  c.getContext('2d', { willReadFrequently: true });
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
let picture: Promise<void> | undefined;
/** Fetches the leaves of bushes, hedges and creepers. */
const leafPicture = (base: string): Promise<void> => (picture ??= (async () => {
  const t = leafTexture(), map = await need(`${base}trees/tufts.webp`, async (r) => createImageBitmap(await r.blob())), c = document.createElement('canvas');
  c.width = COLS * CELL;
  c.height = ROWS * CELL;
  c.getContext('2d', { willReadFrequently: true })!.drawImage(map, 0, 0);
  map.close();
  t.image = c;
  t.mipmaps = denseMips(c);
  t.needsUpdate = true;
})());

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

/** heading of the limes on the Albertina terrace */
const TERRACE = -Math.atan2(4.56, 3.73);

const STUMP = new THREE.Matrix4(), NONE = new THREE.Matrix4().makeScale(0, 0, 0);

export function buildTrees(known: TreeRecord[], rise: (t: TreeRecord) => number = (t) => groundHeight(t.x, t.z), house: (x: number, z: number) => boolean = () => false, roads: RoadRecord[] = []): Trees {
  const group = new THREE.Group();
  group.name = 'trees';
  // the Christmas trees come last
  const standing = onTerraces(known), firs = feasts(), trees = [...standing, ...firs], feast = (i: number) => i >= standing.length && i < own, own = trees.length;
  const year = newYear(), { leaf, wood } = skins(year);
  const { models } = catalogue as Head;

  const byKind = new Map<string, number[]>();
  models.forEach((m, i) => byKind.set(m.kind, [...(byKind.get(m.kind) ?? []), i]));
  const chance = (t: TreeRecord, n = 0) => {
    const R = random(1 + (Math.floor(Math.abs(t.x * 7919 + t.z * 104729 + n * 31)) % 2147483000));
    return R(), R();
  };
  const kinds = kindsOf(trees, chance), leafAt = (name: string) => Math.max(0, catalogue.leaves.findIndex((l) => l.name === (DRAWN_AS[name] ?? name))), barkAt = (name: string) => Math.max(0, catalogue.barks.findIndex((b) => b.name === name));

  /** Next to a house a crown is flat on that side and the tree leans out to the light. */
  const crowd = (m: THREE.Matrix4, t: TreeRecord, r: number, h: number) => {
    let x = 0, z = 0, free = r;
    for (let i = 0; i < 12; i++) {
      const dx = Math.cos(i * 0.5236), dz = Math.sin(i * 0.5236);
      for (let d = 0.35; d < 1.05; d += 0.1) if (house(t.x + dx * r * d, t.z + dz * r * d)) {
        [x, z, free] = [x + dx * (1.1 - d), z + dz * (1.1 - d), Math.min(free, r * d)];
        break;
      }
    }
    const l = Math.hypot(x, z), over = r - free;
    if (l < 0.05 || over <= 0) return;
    [x, z] = [x / l, z / l];
    const flat = Math.max(0.7, 1 - (0.5 * over) / r) - 1, lean = Math.min(0.1, Math.max(0, r * (1 + flat) - free) / (h * 0.65));
    const [px, py, pz] = [m.elements[12], m.elements[13], m.elements[14]];
    m.setPosition(0, 0, 0).premultiply(new THREE.Matrix4().set(1 + flat * x * x, -lean * x, flat * x * z, 0, 0, 1, 0, 0, flat * x * z, -lean * z, 1 + flat * z * z, 0, 0, 0, 0, 1)).setPosition(px, py, pz);
  };

  const o = new THREE.Object3D(), col = new THREE.Color(), other = new THREE.Color();
  const fromRoad = roadways(roads);
  /** on a bastion the ground may come up higher than the terrace of the house */
  const footOf = (t: TreeRecord) => Math.max((t.y ?? 0.12) + rise(t), t.y !== undefined && t.s ? groundHeight(t.x, t.z) + 0.12 : -Infinity);
  const slots: Array<{ girth: number; clear: number; model: number; place: THREE.Matrix4; scale: number; r: number; top: number; luck: number; stump: number }> = [];
  const plant = (t: TreeRecord, i: number) => {
    const R = random(1 + (Math.floor(Math.abs(t.x * 7919 + t.z * 104729)) % 2147483000));
    R();
    if (feast(i)) {
      const { model, place, h, r, foot } = firs[i - standing.length];
      return void slots.push({ girth: 1, clear: models[model].clear, model, place, scale: r / models[model].r, r, top: foot + h, luck: 0.4, stump: 0 });
    }
    const young = isYoungBedTree(t), base = young ? BED_TOP + rise(t) : footOf(t);
    const r = young ? 1.1 + R() * 0.2 : t.r, h = young ? 4.4 : t.h;
    // the one of its kind that has to be stretched least; among equals chance decides
    let best = -1, least = Infinity;
    // slim ones are of the kinds that grow so
    const { girth, look } = entryOf(t), broad = kinds[i].grows.some((g) => ['lime', 'maple', 'plane', 'chestnut', 'feather', 'vase', 'hackberry'].includes(g));
    // the lowest have small shoots: a taller one pressed down to their height would be a lump of large ones
    // Use the open whorls only for named pines. Cedars and unnamed conifers can share their needle atlas.
    const ways = t.s === 'pinus' ? ['blackPine'] : !young && h < 4.2 && kinds[i].grows.includes('young') ? ['small'] : look === 'slim' && r < h * 0.35 ? ['column'] : girth > 0.42 && broad && h > 12 && r > 4 ? ['old'] : r < h * 0.12 && r > 1.4 && kinds[i].grows[0] !== 'clipped' && !kinds[i].grows.includes('column') ? [...kinds[i].grows, 'column'] : kinds[i].grows;
    for (const k of ways.flatMap((w) => byKind.get(w) ?? [])) {
      const m = models[k], up = Math.log(h / m.h), wide = Math.log(r / m.r);
      const d = Math.abs(up) + Math.abs(wide) + 0.8 * Math.abs(up - wide) + R() * 0.35;
      if (d < least) [best, least] = [k, d];
    }
    const model = models[best];
    const sy = h / model.h, sx = model.kind === 'blackPine' ? r / model.r : THREE.MathUtils.clamp(r / model.r, sy * 0.6, sy * 1.6);
    o.position.set(t.x, base, t.z);
    o.rotation.set((R() - 0.5) * 0.05, R() * Math.PI * 2, (R() - 0.5) * 0.05);
    o.scale.set(sx * (0.94 + R() * 0.12), sy, sx * (0.94 + R() * 0.12));
    if (model.kind === 'blackPine') o.scale.set(sx, sy, sx);
    const avenue = model.kind === 'clipped' && kinds[i].leaf === 'aesculus';
    if (model.kind === 'clipped') {
      o.rotation.set(0, (avenue ? -0.192 : TERRACE) + (Math.floor(R() * 4) * Math.PI) / 2, 0);
      o.scale.set(sx, sy, sx);
    }
    o.updateMatrix();
    // by a roadway a lorry has to pass under them; elsewhere a person
    const near = t.y !== undefined || t.conifer || young ? Infinity : i >= own ? 5 : fromRoad(t.x, t.z), want = near < 5 ? Math.min(4.6, h * 0.36) : near < Infinity ? Math.min(3.2, h * 0.3) : 0;
    // The alley is cut parallel to the walk. Keep the first fork at the
    // height of a 9.5 m chestnut when stretching the trained crown.
    const clear = avenue ? (2.78 + 0.34 * R()) / sy : Math.max(model.clear, Math.min(want / sy, model.h * 0.45));
    const stout = girth ? THREE.MathUtils.clamp(girth / (model.girth * sx), 0.55, 2.4) : 1;
    if (!t.y && !young) crowd(o.matrix, t, sx * model.r, h);
    slots.push({ girth: stout, clear, model: best, place: o.matrix.clone(), scale: sx, r: sx * model.r, top: base + h, luck: R(), stump: 0.12 * sx * Math.sqrt(model.r) });
  };
  trees.forEach(plant);

  const tint = (i: number, season: Season, c: THREE.Color) => {
    const t = trees[i], { luck } = slots[i], purple = entryOf(t).look === 'purple';
    if (season === 'autumn' && kinds[i].autumn[0]) {
      const colors = kinds[i].autumn, k = luck * (colors.length - 1), a = Math.floor(k);
      return c.set(colors[a]).lerp(other.set(colors[Math.min(colors.length - 1, a + 1)]), k - a).multiplyScalar(0.8 + 0.3 * ((luck * 7) % 1)).lerp(other.setScalar((c.r + 2 * c.g + c.b) * 0.25), 0.1);
    }
    // the photograph from the air says which trees are paler or darker than others
    c.set(t.col);
    c.setRGB(0.5 + 0.5 * (c.r / 0.162), 0.5 + 0.5 * (c.g / 0.352), 0.5 + 0.5 * (c.b / 0.076));
    const mean = (c.r + 2 * c.g + c.b) / 4, gain = (0.9 + 0.2 * luck) * THREE.MathUtils.clamp(mean, 0.8, 1.2) / mean;
    c.setRGB(...(c.toArray().map((v) => THREE.MathUtils.clamp(v * gain, 0.65, 1.4)) as P3));
    if (purple) c.setRGB(0.62, 0.29, 0.6).multiplyScalar(0.9 + 0.2 * luck);
    // and no two trees either: one a little darker, one yellower
    else c.multiply(other.setRGB(0.88 + 0.17 * ((luck * 23) % 1), 1, 1.06 - 0.2 * ((luck * 23) % 1))).multiplyScalar(0.8 + 0.3 * ((luck * 7) % 1));
    // at the height of the eye the leaves of the lowest are seen in full light, without the shade of a crown
    if (t.h < 4.2) c.multiply(other.setRGB(0.74, 0.76, 0.84));
    // young leaves are thin and pale
    if (season === 'spring') c.multiply(other.setRGB(1.45, 1.5, 0.95));
    return c;
  };

  const standOf = ({ model, place, r, top, scale, luck, girth, clear }: (typeof slots)[number], i: number): Stand => ({ girth, clear, model, still: feast(i), matrix: place, reach: r * 1.15, top: top + 0.5, scale, falls: !['pine', 'blackPine', 'yew', 'fir'].includes(models[model].kind), bark: barkAt(kinds[i].bark), barkTone: 0.85 + 0.3 * luck });
  const field = new Field(slots.map(standOf), models, leaf, wood, year.uBare, year.uTurn, SPARE);
  group.add(field);
  const groundLeaf: Record<string, string> = { elm: 'ulmus', goldenrain: 'fraxinus' };
  const paint = (i: number, season: Season) => {
    const { bloom, leaf, left, autumn } = kinds[i], { luck } = slots[i];
    // not all of them flower at once
    if (season === 'spring' && bloom && (luck * 11) % 1 < 0.7) return field.paint(i, col.set(bloom).multiplyScalar(0.94 + 0.12 * luck), leafAt('bloom'), 0);
    // Only some female yews bear arils. Other evergreens may share the same spray.
    const arils = season === 'autumn' && trees[i].s === 'taxus' && (luck * 13) % 1 < 0.32;
    let flowers = 0;
    if (arils) flowers = -1;
    else if (season === 'spring' && leaf === 'aesculus') flowers = entryOf(trees[i]).look === 'red' ? 2 : 1;
    else if (season === 'summer' && leaf === 'goldenrain' && trees[i].s !== 'rhus') flowers = 3;
    // some have lost most of their leaves, others hardly one
    field.paint(i, tint(i, season, col), leafAt(leaf), season === 'autumn' && autumn[0] ? THREE.MathUtils.clamp(1 - left + ((luck * 17) % 1) * 0.6 - 0.3, 0, 0.75) : 0, flowers);
  };
  trees.forEach((_, i) => paint(i, 'summer'));
  // what is left of a tree that was cut down for the view
  const stumps = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1.25, 1, 12).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#8f8069', roughness: 0.95 }), trees.length);
  trees.forEach((_, i) => stumps.setMatrixAt(i, NONE));
  stumps.computeBoundingSphere();
  group.add(stumps);
  addTreeBeds(group, trees.filter(isYoungBedTree));

  let from = './data/';
  const load = async (renderer: THREE.WebGLRenderer, base: string): Promise<void> => {
    from = base;
    field.prepare(renderer);
    await Promise.all([leafPicture(base), fetchFlora(renderer, base, (lists) => field.grown(renderer, lists))]);
  };

  let cut = new Set<number>(), winter = false, abroad = false, now: Season = 'summer';
  trees.forEach((_, i) => feast(i) && field.hide(i, true));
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
        if (i < own && !(feast(i) && !winter) && along > -r - f.half * 0.5 && side < r + f.half && top > f.bottom + (along - r) * t) next.add(i);
      });
    }
    let touched = false;
    for (const i of new Set([...cut, ...next])) {
      if (cut.has(i) === next.has(i)) continue;
      const { place, stump } = slots[i], gone = next.has(i);
      field.hide(i, gone || (feast(i) && !winter));
      moveInstance(stumps, i, gone && !feast(i) ? STUMP.makeScale(stump, 0.35, stump).setPosition(place.elements[12], place.elements[13], place.elements[14]) : NONE);
      touched = true;
    }
    cut = next;
    return touched;
  };
  const litter = new THREE.Group();
  const setSeason: Trees['setSeason'] = (season) => {
    winter = season === 'winter';
    now = season;
    trees.forEach((_, i) => feast(i) && field.hide(i, !winter || cut.has(i)));
    if (season === 'autumn' && !litter.children.length)
      litter.add(...fallenLeaves(trees.flatMap((t, i) => (i >= own || !kinds[i].autumn[0] || isYoungBedTree(t) ? [] : [{ x: t.x, z: t.z, leaf: groundLeaf[kinds[i].leaf] ?? kinds[i].leaf, r: slots[i].r, top: slots[i].top, base: footOf(t), color: tint(i, 'autumn', col).clone() }])), from));
    litter.visible = season === 'autumn';
    year.uTurn.value = season === 'autumn' ? 1 : 0;
    year.uLeft.value = { spring: 0.7, summer: 1, autumn: 1, winter: 1 }[season];
    year.uGrown.value = season === 'spring' ? 0.86 : 1;
    year.uBare.value = season === 'winter' ? 1 : 0;
    field.winter(season === 'winter');
    trees.forEach((_, i) => paint(i, season));
  };
  const more: Trees['more'] = (list) => {
    list = list.slice(0, SPARE);
    kinds.push(...kindsOf(list, chance));
    const from = trees.length;
    trees.push(...list);
    list.forEach((t, k) => plant(t, from + k));
    field.join(slots.slice(from).map((s, k) => standOf(s, from + k)));
    for (let i = from; i < trees.length; i++) {
      paint(i, now);
      field.hide(i, !abroad);
    }
  };
  const outside: Trees['outside'] = (yes) => {
    if (yes === abroad) return;
    abroad = yes;
    for (let i = own; i < trees.length; i++) field.hide(i, !yes);
  };
  return { group, litter, keepClear, setSeason, load, more, outside };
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
