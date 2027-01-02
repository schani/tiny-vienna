import * as THREE from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { release } from '../../render/compact';
import { free } from '../../render/free';
import sizes from './carSizes.json';

/**
 * The bodies of cars and vans, made out of real models by scripts/vehicles. The coarse shapes of all of them come first, the finer two of a model when
 * somebody looks closely.
 */

export type CarModel = keyof typeof sizes;
export interface CarSize { front: number; rear: number; R: number; track: number; half: number; lo: number[]; hi: number[] }
export const sizeOf = (m: CarModel): CarSize => sizes[m];

interface Lod { count: number; solid: number; clear: number; v: [number, number]; i: [number, number] }
interface Note { name: CarModel; lods: Lod[] }
/** one fineness: solid and clear parts share their corners */
export interface CarShape { solid: THREE.BufferGeometry; clear: THREE.BufferGeometry }
/** bytes per corner in the file, see `pack` in scripts/vehicles/bake.py */
const SIZE = 20;
/** the first two are fetched one model at a time */
export const LODS = 4, FINE = 2;

const shapes = new Map<CarModel, CarShape[]>();
const asked = new Map<string, Promise<void>>();
const waiting = new Set<(coarse: boolean) => void>();
/** bytes on the graphics card */
export const held = { bytes: 0, loaded: 0 };

async function read(file: string, from: number): Promise<void> {
  await MeshoptDecoder.ready;
  const buffer = await fetch(`./data/${file}`).then((r) => {
    if (!r.ok) throw new Error(`${file}: ${r.status}`);
    return r.arrayBuffer();
  });
  held.loaded += buffer.byteLength;
  const head = new DataView(buffer).getUint32(0, true), notes = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head))) as Note[];
  const block = ([at, length]: [number, number]) => new Uint8Array(buffer, 4 + head + at, length);
  for (const { name, lods } of notes) {
    const list = shapes.get(name) ?? shapes.set(name, []).get(name)!;
    lods.forEach((l, k) => (list[from + k] = shapeOf(name, l, block(l.v), block(l.i))));
  }
  free(new Uint8Array(buffer));
  for (const f of waiting) f(from > 0);
}

function shapeOf(name: CarModel, l: Lod, v: Uint8Array, i: Uint8Array): CarShape {
  const raw = new Uint8Array(l.count * SIZE), all = l.solid + l.clear, index = l.count < 65536 ? new Uint16Array(all) : new Uint32Array(all);
  MeshoptDecoder.decodeVertexBuffer(raw, l.count, SIZE, v);
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer), all, index.BYTES_PER_ELEMENT, i);
  const at = new Int16Array(l.count * 4), nor = new Int16Array(l.count * 2), tone = new Uint8Array(l.count * 4), fin = new Uint8Array(l.count * 4);
  const [atB, norB] = [new Uint8Array(at.buffer), new Uint8Array(nor.buffer)];
  for (let k = 0; k < l.count; k++) {
    const o = k * SIZE;
    atB.set(raw.subarray(o, o + 8), k * 8);
    norB.set(raw.subarray(o + 8, o + 12), k * 4);
    tone.set(raw.subarray(o + 12, o + 16), k * 4);
    fin.set(raw.subarray(o + 16, o + 20), k * 4);
  }
  free(raw);
  held.bytes += l.count * SIZE + index.byteLength;
  const { lo, hi } = sizes[name], attributes = { aAt: new THREE.BufferAttribute(at, 4), aNor: new THREE.BufferAttribute(nor, 2, true), aTone: new THREE.BufferAttribute(tone, 4, true), aFin: new THREE.BufferAttribute(fin, 4, true) };
  const box = new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi)), indices = new THREE.BufferAttribute(index, 1);
  for (const a of Object.values(attributes)) release(a);
  release(indices);
  const part = (start: number, count: number) => {
    const g = new THREE.BufferGeometry();
    g.setIndex(indices);
    for (const [n, a] of Object.entries(attributes)) g.setAttribute(n, a);
    // three wants to know of one by that name
    g.setAttribute('position', attributes.aAt);
    g.setDrawRange(start, count);
    g.boundingBox = box;
    g.boundingSphere = box.getBoundingSphere(new THREE.Sphere());
    return g;
  };
  return { solid: part(0, l.solid), clear: part(l.solid, l.clear) };
}

const once = (file: string, from: number) => asked.get(file) ?? asked.set(file, read(file, from).catch((e) => { console.warn('no cars:', e); })).get(file)!;
/** the coarse shapes of all models */
export const loadCars = (): Promise<void> => once('vehicles.bin', FINE);
/** asks for the finer shapes of a model */
export const refine = (m: CarModel): void => void once(`vehicles/${m}.bin`, 0);
/** the shape of a model, or the nearest coarser one that is there; or a finer one */
export function shapeFor(m: CarModel, lod: number): { shape: CarShape; lod: number } | null {
  const list = shapes.get(m);
  if (!list) return null;
  for (let k = lod; k < LODS; k++) if (list[k]) return { shape: list[k], lod: k };
  for (let k = lod; k >= 0; k--) if (list[k]) return { shape: list[k], lod: k };
  return null;
}
/** calls back whenever shapes have come: the coarse ones of all, or finer ones of a model */
export const onCars = (f: (coarse: boolean) => void): void => void waiting.add(f);
