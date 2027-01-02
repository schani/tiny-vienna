import * as THREE from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { release } from '../../render/compact';
import { free } from '../../render/free';
import type { Area } from '../../render/detail';
import { held } from './carModels';
import { lifeView } from './kit';
import { Fleet, materials, rideView, roadShade, projectRide, fiakerContact } from './ride';

/** The horses before the coaches, made out of a sculpted one by scripts/vehicles/horse.py. */

interface Note { count: number; corners: number; v: [number, number]; i: [number, number] }
const SIZE = 20, COAT = 12;
let shapes: THREE.BufferGeometry[] = [], asked: Promise<void> | null = null;

/** until they are there the coaches roll without */
export const loadHorses = (): Promise<void> => (asked ??= read().catch((e) => console.warn('no horses:', e)));
async function read(): Promise<void> {
  await MeshoptDecoder.ready;
  const buffer = await fetch('./data/vehicles/horse.bin').then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))));
  held.loaded += buffer.byteLength;
  const head = new DataView(buffer).getUint32(0, true), notes = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, head))) as Note[];
  shapes = notes.map((n) => shapeOf(n, new Uint8Array(buffer, 4 + head + n.v[0], n.v[1]), new Uint8Array(buffer, 4 + head + n.i[0], n.i[1])));
  free(new Uint8Array(buffer));
}

function shapeOf({ count, corners }: Note, v: Uint8Array, i: Uint8Array): THREE.BufferGeometry {
  const raw = new Uint8Array(count * SIZE), index = count < 65536 ? new Uint16Array(corners) : new Uint32Array(corners), at = new DataView(raw.buffer);
  MeshoptDecoder.decodeVertexBuffer(raw, count, SIZE, v);
  MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer), corners, index.BYTES_PER_ELEMENT, i);
  const place = new Float32Array(count * 3), nor = new Int8Array(count * 4), tint = new Float32Array(count * 4), joint = new Float32Array(count * 4), map = new Float32Array(count * 2), c = new THREE.Color();
  for (let k = 0; k < count; k++) {
    const o = k * SIZE, hue = raw[o + 6];
    for (let q = 0; q < 3; q++) place[k * 3 + q] = at.getInt16(o + q * 2, true) / 1e4;
    let x = at.getInt16(o + 8, true) / 32752, y = at.getInt16(o + 10, true) / 32752;
    const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0);
    x += x >= 0 ? -t : t;
    y += y >= 0 ? -t : t;
    const l = 127 / Math.hypot(x, y, z);
    nor.set([x * l, y * l, z * l], k * 4);
    c.setRGB(raw[o + 12] / 255, raw[o + 13] / 255, raw[o + 14] / 255, hue < COAT ? THREE.SRGBColorSpace : THREE.LinearSRGBColorSpace);
    tint.set([c.r, c.g, c.b, hue + Math.min(0.98, raw[o + 15] / 250)], k * 4);
    joint.set([raw[o + 16] / 127.5, raw[o + 17] / 255, 0, raw[o + 7]], k * 4);
    map.fill(hue === COAT ? -2 : -1, k * 2, k * 2 + 2);
  }
  free(raw);
  const g = new THREE.BufferGeometry();
  g.setIndex(new THREE.BufferAttribute(index, 1));
  g.setAttribute('position', new THREE.BufferAttribute(place, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true));
  g.setAttribute('aTint', new THREE.BufferAttribute(tint, 4));
  g.setAttribute('aJoint', new THREE.BufferAttribute(joint, 4));
  g.setAttribute('aMap', new THREE.BufferAttribute(map, 2));
  g.computeBoundingSphere();
  g.computeBoundingBox();
  for (const a of Object.values(g.attributes)) release(a);
  release(g.index!);
  held.bytes += count * 56 + index.byteLength;
  return g;
}

/** metres from the eye up to which a horse is drawn in each fineness; the same from above, by zoom */
const REACH = [9, 38, Infinity];
const lodAt = (zoom: number) => (zoom < 7 ? 2 : zoom < 22 ? 1 : 0);

export class Herd extends Fleet {
  readonly mesh = new THREE.Group();
  private levels: Array<{ mesh: THREE.InstancedMesh; shade: THREE.InstancedMesh; contact: THREE.InstancedMesh; attrs: THREE.InstancedBufferAttribute[] }> = [];

  constructor(capacity: number, name: string, floor?: (x: number, z: number) => number) {
    super(capacity, 3, [0.5, -0.95], floor);
    this.mesh.name = name;
    this.mesh.matrixAutoUpdate = false;
  }

  private build(): void {
    const [mat, deep] = materials();
    this.levels = shapes.map((shape, k) => {
      const g = new THREE.BufferGeometry(), attrs = [0, 1, 2, 3].map(() => new THREE.InstancedBufferAttribute(new Float32Array(this.capacity * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute);
      g.boundingBox = shape.boundingBox;
      g.boundingSphere = shape.boundingSphere;
      g.setIndex(shape.index);
      for (const [n, a] of Object.entries(shape.attributes)) g.setAttribute(n, a);
      ['iA', 'iB', 'iC', 'iMove'].forEach((n, i) => g.setAttribute(n, attrs[i]));
      const mesh = new THREE.InstancedMesh(g, mat, this.capacity);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.name = `${this.mesh.name}${k}`;
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.customDepthMaterial = deep;
      this.mesh.add(mesh);
      return { mesh, attrs, shade: roadShade(mesh, true), contact: fiakerContact(mesh, true) };
    });
  }

  commit(zoom = rideView.zoom, inside: Area = lifeView.inside, eye = rideView.eye): void {
    if (!this.levels.length) {
      if (!shapes.length) return;
      this.build();
    }
    const { m, looks, moves, size, count, levels } = this, all = eye ? -1 : lodAt(zoom), many = levels.map(() => 0);
    for (let i = 0; i < count; i++) {
      const o = i * 16;
      if (m[o + 15] === 0 || !inside(m[o + 12], m[o + 14], size)) continue;
      const k = all >= 0 ? all : REACH.findIndex((r) => Math.hypot(m[o + 12] - eye!.x, m[o + 14] - eye!.z) < r), n = many[k]++, { mesh, attrs } = levels[k];
      const to = mesh.instanceMatrix.array as Float32Array;
      for (let q = 0; q < 16; q++) to[n * 16 + q] = m[o + q];
      [...looks, moves].forEach((from, a) => {
        for (let q = 0; q < 4; q++) attrs[a].array[n * 4 + q] = from[i * 4 + q];
      });
    }
    levels.forEach(({ mesh, shade, contact, attrs }, k) => {
      mesh.count = many[k];
      mesh.visible = many[k] > 0;
      if (!many[k]) return;
      contact.count = many[k];
      if (k < 2) projectRide(shade, mesh, shapes[2]); else shade.visible = false;
      for (const a of [mesh.instanceMatrix, ...attrs]) {
        a.clearUpdateRanges();
        a.addUpdateRange(0, many[k] * a.itemSize);
        a.needsUpdate = true;
      }
    });
  }
}
