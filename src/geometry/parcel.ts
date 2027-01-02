import { passageLight } from './passageLight';
import { teaLight } from './teaFloor';
import { enamel } from './streetPlate';
import { masonry } from './masonry';
import * as THREE from 'three';
import { release } from '../render/compact';
import { free } from '../render/free';
import { sketch } from '../render/shapes';
import { memoryOf, shortNormals, type Result } from '../render/weld';
import { setShapes, shapesIn } from '../render/detail';
import { album, enter, gauge, hung, shrunk, spanOf, type Picture } from '../render/pictures';
import { recipesOf, stock, type Recipe, type RecipeName } from '../render/recipes';
import { dirty } from './grime';
import { laidWith } from './paving';
import { covered } from './cover';
import { gravelly } from './landmarks/wienfluss/gravel';
import { glazed, type Glazing } from './facadeMaterial';
import { glazedRoof } from './glazedRoof';
import { laidByHand, strewn } from './roofSheets';
import { flapping, ownGlow } from './shopfronts';
import { signalLens } from './signalLens';
import { printed } from './press';
import { lettered } from './shopLetters';
import { engraved } from './inscription';
import { tabletStone } from './heroes/epitaphs';
import { furnished } from './shopRooms';
import { leafTexture } from './trees';

/**
 * Sends finished meshes from a worker to the page. Corner data moves without a copy;
 * materials go as the values that differ from three's own, drawn textures as pixels.
 */

type Buffered = THREE.TypedArray;
interface PackedAttribute { array: Buffered; size: number; normalized: boolean; per: number }
interface PackedGeometry { attributes: Record<string, PackedAttribute>; index: PackedAttribute | null; groups: THREE.BufferGeometry['groups']; sphere: number[]; box: number[] }
/** without `data`: a picture that the page has already, by its name or by its `mark`; `whole`: size of the picture this is the small one of; `span`: see `spanOf` */
interface PackedTexture { width: number; height: number; whole: { width: number; height: number } | null; span: number | undefined; data: Uint8ClampedArray | Uint8Array | null; mark: string; props: Record<string, unknown>; offset: number[]; repeat: number[]; center: number[] }
interface PackedMaterial { type: string; props: Record<string, unknown>; colors: Record<string, number[]>; textures: Record<string, number>; defines?: Record<string, unknown>; /** a picture among what one was given: `{ texture }`, its number */ recipes: Recipe[] }
interface PackedMesh {
  name: string;
  matrix: number[];
  /** -1 if `userData.shape` has it, ready for createDetail */
  geometry: number;
  material: number | number[];
  flags: { castShadow: boolean; receiveShadow: boolean; renderOrder: number; visible: boolean; frustumCulled: boolean };
  userData: Record<string, unknown>;
  instances?: { count: number; matrix: Float32Array; color: Float32Array | null };
  /** other shapes for other zooms, see `setShapes` */
  twins?: { near: number; far: number; mid: number; close: number; walk?: number; from: number };
}
export interface Parcel { name: string; matrix: number[]; geometries: PackedGeometry[]; textures: PackedTexture[]; materials: PackedMaterial[]; meshes: PackedMesh[] }

const TYPES = { MeshStandardMaterial: THREE.MeshStandardMaterial, MeshBasicMaterial: THREE.MeshBasicMaterial, MeshLambertMaterial: THREE.MeshLambertMaterial, MeshPhysicalMaterial: THREE.MeshPhysicalMaterial } as const;
const TEXTURE_PROPS = ['name', 'mapping', 'channel', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'colorSpace', 'flipY', 'generateMipmaps', 'premultiplyAlpha', 'unpackAlignment', 'rotation', 'format', 'type'] as const;
/** what tells two pictures of the same pixels apart on the graphics card */
const ON_CARD = ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'colorSpace', 'flipY', 'generateMipmaps', 'premultiplyAlpha', 'format', 'type'] as const;
const COOKS: Record<RecipeName, (m: THREE.MeshStandardMaterial, ...args: any[]) => unknown> = {
  passageLight, teaLight,
  enamel, masonry, signalLens, tabletStone, engraved, press: printed, laid: laidByHand, glazedRoof, strewn, covered, letters: lettered, rooms: furnished, ownGlow, flap: flapping, paved: laidWith, dirty, gravel: gravelly,
  facade: (m, of: Glazing) => glazed(m, of),
};
/** set by the constructor or by three while drawing */
const SKIP = new Set(['uuid', 'type', 'version', 'defines', '_listeners', 'onBeforeCompile', 'customProgramCacheKey']);

/** changes with every pixel */
function markOf(pixels: Uint8Array | Uint8ClampedArray, width: number): string {
  const words = pixels.byteOffset % 4 || pixels.length % 4 ? pixels : new Uint32Array(pixels.buffer, pixels.byteOffset, pixels.length >> 2);
  let a = 0x811c9dc5, b = pixels.length;
  for (let i = 0; i < words.length; i++) {
    a = Math.imul(a ^ words[i], 0x01000193);
    b = Math.imul(b ^ (words[i] >>> 7), 0x85ebca77) + a;
  }
  return `${width}-${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`;
}

/**
 * `extra`: materials to send even if no mesh shows them; the result gives their numbers. `stocks`: whether to send the pictures in stock,
 * or only their names. `have`: marks of pictures that need not be sent again.
 */
export function pack(root: THREE.Object3D, extra: THREE.Material[] = [], stocks = true, have: ReadonlySet<string> = new Set()): { parcel: Parcel; extra: number[]; moved: Transferable[]; /** the pictures it has read */ drawn: THREE.Texture[]; /** those that go to the page small, by their marks */ whole: Map<string, Uint8Array | Uint8ClampedArray> } {
  root.updateMatrixWorld(true);
  const whole = new Map<string, Uint8Array | Uint8ClampedArray>();
  // the others were measured before they were made small
  root.traverse((o) => (o as THREE.Mesh).isMesh && !o.userData.shape && gauge(o as THREE.Mesh));
  const out: Parcel = { name: root.name, matrix: root.matrixWorld.toArray(), geometries: [], textures: [], materials: [], meshes: [] };
  const moved = new Set<Transferable>(), drawn: THREE.Texture[] = [];
  const numbers = new Map<object, number>();
  const once = <T extends object, P>(thing: T, list: P[], make: (t: T) => P): number => {
    let n = numbers.get(thing);
    if (n === undefined) {
      const made = make(thing);
      n = list.push(made) - 1;
      numbers.set(thing, n);
    }
    return n;
  };
  const array = <A extends Buffered | Uint8ClampedArray>(a: A): A => {
    // part of a larger buffer: moving that would take the rest away
    const own = a.byteLength === a.buffer.byteLength ? a : (a.slice() as A);
    moved.add(own.buffer as ArrayBuffer);
    return own;
  };
  /** `stock`: a module may keep the shape for its next model */
  const attribute = (a: THREE.BufferAttribute, stock: boolean): PackedAttribute => ({ array: array(stock ? a.array.slice() : a.array), size: a.itemSize, normalized: a.normalized, per: (a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute ? (a as THREE.InstancedBufferAttribute).meshPerAttribute : 0 });
  const geometry = (g: THREE.BufferGeometry, stock: boolean): PackedGeometry => {
    if (Object.values(g.attributes).some((a) => a.count && !a.array.length)) throw new Error('the memory of a shape went with another part of the city');
    if (Object.keys(g.morphAttributes).length) throw new Error('morph targets cannot be sent');
    if (!g.boundingSphere) g.computeBoundingSphere();
    if (!g.boundingBox) g.computeBoundingBox();
    const s = g.boundingSphere!, b = g.boundingBox!;
    return { attributes: Object.fromEntries(Object.entries(g.attributes).map(([n, a]) => [n, attribute(a as THREE.BufferAttribute, stock)])), index: g.index ? attribute(g.index, stock) : null, groups: g.groups, sphere: [...s.center.toArray(), s.radius], box: [...b.min.toArray(), ...b.max.toArray()] };
  };
  /** the plain pictures of materials whose scale is known */
  const laidOut = new Map<THREE.Texture, number>();
  const measure = (m: THREE.Material) => {
    const { map } = m as THREE.MeshStandardMaterial, span = map && spanOf(m, map);
    if (span) laidOut.set(map, Math.max(laidOut.get(map) ?? 0, span));
    // eight rooms in a row, each as wide as its window
    for (const [name, rooms] of recipesOf(m)) if (name === 'facade') laidOut.set(rooms as THREE.Texture, 8);
  };
  root.traverse((o) => (o as THREE.Mesh).isMesh && [(o as THREE.Mesh).material].flat().forEach(measure));
  const texture = (t: THREE.Texture): PackedTexture => {
    const { width, height, data } = t.image as { width: number; height: number; data?: Uint8Array };
    const elsewhere = t.name === 'leaves' || (!stocks && stock.has(t.name));
    const pixels = elsewhere ? null : data ?? (t.image as OffscreenCanvas).getContext('2d')!.getImageData(0, 0, width, height).data;
    if (!data) drawn.push(t);
    const mark = pixels ? `${markOf(pixels, width)} ${ON_CARD.map((p) => t[p]).join(' ')}` : '';
    const fresh = !!pixels && !have.has(mark);
    // a page that does the work itself has nobody to fetch the large ones from; those in stock are measured by the houses
    const small = fresh && typeof window === 'undefined' && (laidOut.has(t) || stock.has(t.name)) ? shrunk(t, pixels, width, height) : null;
    if (small) {
      // Several canvases can yield the same large picture. Only the last copy goes into storage.
      free(whole.get(mark));
      whole.set(mark, data ? pixels!.slice() : pixels!);
    } else if (!fresh && !data) free(pixels);
    return { width: small?.width ?? width, height: small?.height ?? height, whole: small && { width, height }, span: laidOut.get(t), mark, // pixels that a module keeps for its next model stay here
      data: small ? array(small.data) : fresh ? array(data ? pixels.slice() : pixels) : null, props: Object.fromEntries(TEXTURE_PROPS.map((p) => [p, t[p]])), offset: t.offset.toArray(), repeat: t.repeat.toArray(), center: t.center.toArray() };
  };
  const material = (m: THREE.Material): PackedMaterial => {
    const type = m.type as keyof typeof TYPES;
    const recipes = recipesOf(m).map(([name, ...args]): Recipe => [name, ...args.map((a) => (a instanceof THREE.Texture ? { texture: once(a, out.textures, texture) } : a))]);
    if (!TYPES[type] || (m.customProgramCacheKey() && !recipes.length)) throw new Error(`material ${m.type} ${m.name} cannot be sent`);
    const plain = new TYPES[type]() as unknown as Record<string, unknown>;
    const p: PackedMaterial = { type, props: {}, colors: {}, textures: {}, defines: m.defines, recipes };
    for (const [k, v] of Object.entries(m)) {
      if (SKIP.has(k)) continue;
      if (v instanceof THREE.Color) p.colors[k] = v.toArray();
      else if (v instanceof THREE.Texture) p.textures[k] = once(v, out.textures, texture);
      else if (k === 'userData' ? Object.keys(v).length : typeof v !== 'object' && v !== plain[k]) p.props[k] = v;
    }
    return p;
  };
  const mat = (m: THREE.Material) => once(m, out.materials, material);
  root.traverse((o) => {
    const m = o as THREE.InstancedMesh;
    if (!m.isMesh) return;
    const shape = m.userData.shape as Result | undefined;
    if (shape) for (const a of memoryOf(shape)) moved.add(a);
    const twins = shapesIn(m);
    const shapeOf = (g: THREE.BufferGeometry) => once(g, out.geometries, (h) => geometry(h, m.isInstancedMesh));
    out.meshes.push({
      name: m.name,
      matrix: m.matrixWorld.toArray(),
      geometry: shape ? -1 : shapeOf(m.geometry),
      material: Array.isArray(m.material) ? m.material.map(mat) : mat(m.material),
      flags: { castShadow: m.castShadow, receiveShadow: m.receiveShadow, renderOrder: m.renderOrder, visible: m.visible, frustumCulled: m.frustumCulled },
      userData: m.userData,
      instances: m.isInstancedMesh && !shape ? { count: m.count, matrix: array(m.instanceMatrix.array as Float32Array), color: m.instanceColor ? array(m.instanceColor.array as Float32Array) : null } : undefined,
      twins: twins && { near: shapeOf(twins.near), far: shapeOf(twins.far), mid: shapeOf(twins.mid), close: twins.close, walk: twins.walk && shapeOf(twins.walk), from: twins.from },
    });
  });
  const wanted = extra.map(mat);
  if (stocks) for (const t of stock.values()) once(t, out.textures, texture);
  return { parcel: out, extra: wanted, moved: [...moved], drawn, whole };
}

/** pictures that several parts of the city use, by name or mark and by how they lie on a surface */
const shared = new Map<string, THREE.Texture>();
/** marks of the pictures the page has */
export const pictures = new Set<string>();
/** surfaces that several parts of the city have in common */
const surfaces = new Map<string, THREE.Material>();
/** the same by the name of their mesh, or of the picture on a front: for what is built later on the page, see render/beyondNear.ts */
const named = new Map<string, THREE.MeshStandardMaterial>();
export const surfaceOf = (name: string): THREE.MeshStandardMaterial | undefined => named.get(name);

function lay(tex: THREE.Texture, t: PackedTexture): THREE.Texture {
  Object.assign(tex, t.props);
  tex.offset.fromArray(t.offset);
  tex.repeat.fromArray(t.repeat);
  tex.center.fromArray(t.center);
  return tex;
}

/** the corners of shapes that many parts of the city have in common */
const corners = new Map<string, THREE.BufferAttribute | THREE.InterleavedBufferAttribute>();
function common(a: PackedAttribute, name?: string, canFree = true): THREE.BufferAttribute | THREE.InterleavedBufferAttribute {
  let { array, size, normalized } = a;
  let own = canFree;
  let stride = 0;
  if (name === 'normal' && array instanceof Float32Array && size === 3) {
    const small = shortNormals(array);
    if (own) free(array);
    array = small;
    size = 4;
    normalized = true;
    own = true;
  } else if (name === 'color' && array instanceof Float32Array && size === 3) {
    const n = array.length / 3;
    let ok = true;
    for (let i = 0; i < array.length; i++) if (array[i] < 0 || array[i] > 1) { ok = false; break; }
    if (ok) {
      const to = new Uint16Array(n * 4);
      for (let i = 0, j = 0, k = 0; i < n; i++, j += 3, k += 4) {
        to[k] = array[j] * 65535 + 0.5;
        to[k + 1] = array[j + 1] * 65535 + 0.5;
        to[k + 2] = array[j + 2] * 65535 + 0.5;
      }
      if (own) free(array);
      array = to;
      normalized = true;
      stride = 4;
      own = true;
    }
  }
  const makeAttr = () => stride
    ? new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(array, stride), size, 0, normalized)
    : new THREE.BufferAttribute(array, size, normalized);
  if (array.byteLength > 1 << 16) {
    const made = makeAttr();
    release(made);
    return made;
  }
  const bytes = new Uint8Array(array.buffer, array.byteOffset, array.byteLength);
  let [p, q] = [0x811c9dc5, 0x9e3779b9];
  for (let i = 0; i < bytes.length; i++) {
    const v = bytes[i];
    p = Math.imul(p ^ v, 0x01000193);
    q = Math.imul(q + v, 0x5bd1e995) ^ (q >>> 13);
  }
  const key = `${array.constructor.name} ${size} ${stride} ${normalized} ${array.length} ${p} ${q}`;
  const known = corners.get(key);
  if (known) {
    if (own) free(array);
    return known;
  }
  const made = makeAttr();
  release(made);
  corners.set(key, made);
  return made;
}

type Unpacked = { group: THREE.Group; materials: THREE.Material[]; pictures: Set<Picture> };

/** Synchronous for the bake and the parcel check. */
export function unpack(p: Parcel): Unpacked {
  const result = openParcel(p, false).next();
  if (!result.done) throw new Error('unexpected pause opening a parcel');
  return result.value;
}

/** Only publish a group once all its meshes and shared attributes agree.
 * While walking, let a frame start between batches of geometry. */
export async function unpackOnFoot(p: Parcel): Promise<Unpacked> {
  const work = openParcel(p, true);
  for (;;) {
    const result = work.next();
    if (result.done) return result.value;
    await new Promise<number>(resolve => requestAnimationFrame(resolve));
  }
}

/** `materials`: by the numbers `pack` gave them */
function* openParcel(p: Parcel, sliced: boolean): Generator<void, Unpacked> {
  let since = sliced ? performance.now() : 0;
  const large = new Set<Picture>();
  /** `added`: it lies on its walls in a way of its own */
  const see = (t: PackedTexture, id: string, added?: THREE.Texture) => {
    const picture = album.get(id);
    if (!picture) return;
    if (added) picture.textures.push(added);
    hung(picture, t.span);
    large.add(picture);
  };
  const attribute = (a: PackedAttribute) => (a.per ? new THREE.InstancedBufferAttribute(a.array, a.size, a.normalized, a.per) : new THREE.BufferAttribute(a.array, a.size, a.normalized));
  // only of shapes that stand in many places: no worker takes their arrays away
  const repeated = new Set(p.meshes.flatMap((m) => (m.instances ? [m.geometry, ...(m.twins ? [m.twins.near, m.twins.far, m.twins.mid, ...(m.twins.walk === undefined ? [] : [m.twins.walk])] : [])] : [])));
  for (const m of p.meshes) if (!m.instances) repeated.delete(m.geometry);
  const uses = new Map<ArrayBufferLike, number>();
  const countArr = (a: PackedAttribute) => uses.set(a.array.buffer, (uses.get(a.array.buffer) ?? 0) + 1);
  for (const g of p.geometries) {
    for (const a of Object.values(g.attributes)) countArr(a);
    if (g.index) countArr(g.index);
  }
  const geometries: THREE.BufferGeometry[] = [];
  for (let i = 0; i < p.geometries.length; i++) {
    if (sliced && i % 8 === 0 && performance.now() - since >= 3) {
      yield;
      since = performance.now();
    }
    const g = p.geometries[i];
    const geo = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, repeated.has(i) && !a.per ? common(a, n, uses.get(a.array.buffer) === 1) : attribute(a));
    if (g.index) geo.setIndex(repeated.has(i) ? (common(g.index, undefined, uses.get(g.index.array.buffer) === 1) as THREE.BufferAttribute) : attribute(g.index));
    geo.groups = g.groups;
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3().fromArray(g.sphere), g.sphere[3]);
    geo.boundingBox = new THREE.Box3(new THREE.Vector3().fromArray(g.box), new THREE.Vector3().fromArray(g.box, 3));
    geometries.push(geo);
  }
  const textures = p.textures.map((t) => {
    const name = String(t.props.name ?? '');
    const id = /^stock-/.test(name) ? name : t.mark;
    const laid = `${id}|${JSON.stringify([t.props, t.offset, t.repeat, t.center])}`;
    const known = name === 'leaves' ? leafTexture() : shared.get(laid);
    if (known) {
      if (t.data) free(t.data);
      see(t, id);
      return known;
    }
    // the same picture laid out in another way
    const twin = shared.get(id);
    if (twin) {
      if (t.data) free(t.data);
      const { version } = twin.source, tex = lay(twin.clone(), t);
      // no new upload: the pixels are gone from the page
      [tex.version, tex.source.version] = [1, version];
      shared.set(laid, tex);
      see(t, id, tex);
      return tex;
    }
    if (!t.data) throw new Error(`${name || t.mark} is not in stock`);
    const tex = new THREE.DataTexture(new Uint8Array(t.data.buffer as ArrayBuffer), t.width, t.height);
    lay(tex, t);
    tex.needsUpdate = true;
    // only the graphics card needs the pixels
    tex.onUpdate = () => {
      free(tex.image.data as Uint8Array);
      (tex.image as { data: unknown }).data = null;
    };
    shared.set(laid, tex);
    shared.set(id, tex);
    if (t.whole) {
      tex.userData.whole = t.whole;
      const picture = enter(t.mark, t.whole, tex);
      album.set(id, picture);
      // a stock's sender does not know yet where it will hang
      if (t.span) hung(picture, t.span);
      large.add(picture);
    }
    // a landmark may show one of the houses' pictures under another name
    if (t.mark) {
      shared.set(t.mark, tex);
      pictures.add(t.mark);
    }
    return tex;
  });
  const materials = p.materials.map((m) => {
    const key = JSON.stringify([m.type, m.props, m.colors, Object.entries(m.textures).map(([k, t]) => [k, textures[t].uuid]), m.defines, m.recipes.map((r) => r.map((a) => ((a as { texture?: number } | null)?.texture !== undefined ? textures[(a as { texture: number }).texture].uuid : a)))]);
    const known = surfaces.get(key);
    if (known) return known;
    const mat = new TYPES[m.type as keyof typeof TYPES]();
    Object.assign(mat, m.props);
    if (m.defines) mat.defines = m.defines as typeof mat.defines;
    const slots = mat as unknown as Record<string, unknown>;
    for (const [k, c] of Object.entries(m.colors)) (slots[k] as THREE.Color).fromArray(c);
    for (const [k, t] of Object.entries(m.textures)) slots[k] = textures[t];
    for (const [name, ...args] of m.recipes) COOKS[name](mat as THREE.MeshStandardMaterial, ...args.map((a) => ((a as { texture?: number } | null)?.texture !== undefined ? textures[(a as { texture: number }).texture] : a)));
    surfaces.set(key, mat as THREE.Material);
    if (m.recipes.some(([name]) => name === 'facade')) named.set((mat as THREE.MeshStandardMaterial).map!.name, mat as THREE.MeshStandardMaterial);
    return mat as THREE.Material;
  });
  const group = new THREE.Group();
  group.name = p.name;
  group.matrixAutoUpdate = false;
  for (const m of p.meshes) {
    const own = Array.isArray(m.material) ? m.material.map((i) => materials[i]) : materials[m.material];
    let mesh: THREE.Mesh;
    if (m.userData.copies) mesh = new THREE.InstancedMesh(sketch(m.userData.shape as Result), own, 0);
    else if (m.instances) {
      const inst = new THREE.InstancedMesh(geometries[m.geometry], own, 0);
      inst.count = m.instances.count;
      inst.instanceMatrix = new THREE.InstancedBufferAttribute(m.instances.matrix, 16);
      if (m.instances.color) inst.instanceColor = new THREE.InstancedBufferAttribute(m.instances.color, 3);
      if (m.twins) setShapes(inst, geometries[m.twins.near], geometries[m.twins.far], m.twins.close, geometries[m.twins.mid], m.twins.walk === undefined ? undefined : geometries[m.twins.walk], m.twins.from);
      mesh = inst;
    } else mesh = new THREE.Mesh(m.geometry < 0 ? sketch(m.userData.shape as Result) : geometries[m.geometry], own);
    mesh.name = m.name;
    if (m.name && !Array.isArray(own)) named.set(m.name, own as THREE.MeshStandardMaterial);
    mesh.matrix.fromArray(m.matrix);
    mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.matrixAutoUpdate = false;
    Object.assign(mesh, m.flags);
    mesh.userData = m.userData;
    group.add(mesh);
  }
  group.updateMatrixWorld(true);
  return { group, materials, pictures: large };
}
