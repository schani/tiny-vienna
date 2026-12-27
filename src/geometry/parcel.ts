import * as THREE from 'three';
import { free } from '../render/free';
import { shapesOf } from '../render/shapes';
import { memoryOf, type Result } from '../render/weld';
import { laidByHand } from './roofSheets';

/**
 * Sends finished meshes from a worker to the page. Corner data moves without a copy;
 * materials go as the values that differ from three's own, drawn textures as pixels.
 */

type Buffered = THREE.TypedArray;
interface PackedAttribute { array: Buffered; size: number; normalized: boolean; per: number }
interface PackedGeometry { attributes: Record<string, PackedAttribute>; index: PackedAttribute | null; groups: THREE.BufferGeometry['groups']; sphere: number[] | null }
interface PackedTexture { width: number; height: number; data: Uint8ClampedArray | Uint8Array; props: Record<string, unknown>; offset: number[]; repeat: number[]; center: number[] }
interface PackedMaterial { type: string; props: Record<string, unknown>; colors: Record<string, number[]>; textures: Record<string, number>; defines?: Record<string, unknown> }
interface PackedMesh {
  name: string;
  matrix: number[];
  /** -1 if `userData.shape` has it, ready for createDetail */
  geometry: number;
  material: number | number[];
  flags: { castShadow: boolean; receiveShadow: boolean; renderOrder: number; visible: boolean; frustumCulled: boolean };
  userData: Record<string, unknown>;
  instances?: { count: number; matrix: Float32Array; color: Float32Array | null };
}
export interface Parcel { name: string; matrix: number[]; geometries: PackedGeometry[]; textures: PackedTexture[]; materials: PackedMaterial[]; meshes: PackedMesh[] }

const TYPES = { MeshStandardMaterial: THREE.MeshStandardMaterial, MeshBasicMaterial: THREE.MeshBasicMaterial, MeshLambertMaterial: THREE.MeshLambertMaterial, MeshPhysicalMaterial: THREE.MeshPhysicalMaterial } as const;
const TEXTURE_PROPS = ['name', 'mapping', 'channel', 'wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'colorSpace', 'flipY', 'generateMipmaps', 'premultiplyAlpha', 'unpackAlignment', 'rotation'] as const;
/** set by the constructor or by three while drawing */
const SKIP = new Set(['uuid', 'type', 'version', 'defines', '_listeners', 'onBeforeCompile', 'customProgramCacheKey']);

/** `extra`: materials to send even if no mesh shows them; the result gives their numbers. */
export function pack(root: THREE.Object3D, extra: THREE.Material[] = []): { parcel: Parcel; extra: number[]; moved: Transferable[] } {
  root.updateMatrixWorld(true);
  const out: Parcel = { name: root.name, matrix: root.matrixWorld.toArray(), geometries: [], textures: [], materials: [], meshes: [] };
  const moved = new Set<Transferable>();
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
  const attribute = (a: THREE.BufferAttribute): PackedAttribute => ({ array: array(a.array), size: a.itemSize, normalized: a.normalized, per: (a as THREE.InstancedBufferAttribute).isInstancedBufferAttribute ? (a as THREE.InstancedBufferAttribute).meshPerAttribute : 0 });
  const geometry = (g: THREE.BufferGeometry): PackedGeometry => {
    if (Object.keys(g.morphAttributes).length) throw new Error('morph targets cannot be sent');
    if (!g.boundingSphere) g.computeBoundingSphere();
    const s = g.boundingSphere!;
    return { attributes: Object.fromEntries(Object.entries(g.attributes).map(([n, a]) => [n, attribute(a as THREE.BufferAttribute)])), index: g.index ? attribute(g.index) : null, groups: g.groups, sphere: [...s.center.toArray(), s.radius] };
  };
  const texture = (t: THREE.Texture): PackedTexture => {
    const { width, height, data } = t.image as { width: number; height: number; data?: Uint8Array };
    const pixels = data ?? (t.image as OffscreenCanvas).getContext('2d')!.getImageData(0, 0, width, height).data;
    return { width, height, data: array(pixels), props: Object.fromEntries(TEXTURE_PROPS.map((p) => [p, t[p]])), offset: t.offset.toArray(), repeat: t.repeat.toArray(), center: t.center.toArray() };
  };
  const material = (m: THREE.Material): PackedMaterial => {
    const type = m.type as keyof typeof TYPES;
    const { laid } = m.userData;
    if (!TYPES[type] || (m.customProgramCacheKey() && !laid)) throw new Error(`material ${m.type} ${m.name} cannot be sent`);
    const plain = new TYPES[type]() as unknown as Record<string, unknown>;
    const p: PackedMaterial = { type, props: {}, colors: {}, textures: {}, defines: m.defines };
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
    out.meshes.push({
      name: m.name,
      matrix: m.matrixWorld.toArray(),
      geometry: shape ? -1 : once(m.geometry, out.geometries, geometry),
      material: Array.isArray(m.material) ? m.material.map(mat) : mat(m.material),
      flags: { castShadow: m.castShadow, receiveShadow: m.receiveShadow, renderOrder: m.renderOrder, visible: m.visible, frustumCulled: m.frustumCulled },
      userData: m.userData,
      instances: m.isInstancedMesh ? { count: m.count, matrix: array(m.instanceMatrix.array as Float32Array), color: m.instanceColor ? array(m.instanceColor.array as Float32Array) : null } : undefined,
    });
  });
  const wanted = extra.map(mat);
  return { parcel: out, extra: wanted, moved: [...moved] };
}

/** drawings that several landmarks use, by name */
const shared = new Map<string, THREE.DataTexture>();

/** `materials`: by the numbers `pack` gave them */
export function unpack(p: Parcel): { group: THREE.Group; materials: THREE.Material[] } {
  const attribute = (a: PackedAttribute) => (a.per ? new THREE.InstancedBufferAttribute(a.array, a.size, a.normalized, a.per) : new THREE.BufferAttribute(a.array, a.size, a.normalized));
  const geometries = p.geometries.map((g) => {
    const geo = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(g.attributes)) geo.setAttribute(n, attribute(a));
    if (g.index) geo.setIndex(attribute(g.index));
    geo.groups = g.groups;
    if (g.sphere) geo.boundingSphere = new THREE.Sphere(new THREE.Vector3().fromArray(g.sphere), g.sphere[3]);
    return geo;
  });
  const textures = p.textures.map((t) => {
    const name = String(t.props.name ?? '');
    const known = shared.get(name);
    if (known) return known;
    const tex = new THREE.DataTexture(new Uint8Array(t.data.buffer as ArrayBuffer), t.width, t.height);
    Object.assign(tex, t.props);
    tex.offset.fromArray(t.offset);
    tex.repeat.fromArray(t.repeat);
    tex.center.fromArray(t.center);
    tex.needsUpdate = true;
    // only the graphics card needs the pixels
    tex.onUpdate = () => {
      free(tex.image.data as Uint8Array);
      (tex.image as { data: unknown }).data = null;
    };
    if (name.startsWith('kit-')) shared.set(name, tex);
    return tex;
  });
  const materials = p.materials.map((m) => {
    const mat = new TYPES[m.type as keyof typeof TYPES]();
    Object.assign(mat, m.props);
    if (m.defines) mat.defines = m.defines as typeof mat.defines;
    const slots = mat as unknown as Record<string, unknown>;
    for (const [k, c] of Object.entries(m.colors)) (slots[k] as THREE.Color).fromArray(c);
    for (const [k, t] of Object.entries(m.textures)) slots[k] = textures[t];
    if (mat.userData.laid) laidByHand(mat as THREE.MeshStandardMaterial, ...(mat.userData.laid as [number, number, number]));
    return mat as THREE.Material;
  });
  const group = new THREE.Group();
  group.name = p.name;
  group.matrixAutoUpdate = false;
  for (const m of p.meshes) {
    const own = Array.isArray(m.material) ? m.material.map((i) => materials[i]) : materials[m.material];
    let mesh: THREE.Mesh;
    if (m.instances) {
      const inst = new THREE.InstancedMesh(geometries[m.geometry], own, 0);
      inst.count = m.instances.count;
      inst.instanceMatrix = new THREE.InstancedBufferAttribute(m.instances.matrix, 16);
      if (m.instances.color) inst.instanceColor = new THREE.InstancedBufferAttribute(m.instances.color, 3);
      mesh = inst;
    } else mesh = new THREE.Mesh(m.geometry < 0 ? shapesOf((m.userData.shape as Result).near!, m.userData.shape as Result, false)[0] : geometries[m.geometry], own);
    mesh.name = m.name;
    mesh.matrix.fromArray(m.matrix);
    mesh.matrix.decompose(mesh.position, mesh.quaternion, mesh.scale);
    mesh.matrixAutoUpdate = false;
    Object.assign(mesh, m.flags);
    mesh.userData = m.userData;
    group.add(mesh);
  }
  group.updateMatrixWorld(true);
  return { group, materials };
}
