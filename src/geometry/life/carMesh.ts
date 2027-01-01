import * as THREE from 'three';
import type { Area } from '../../render/detail';
import { carMaterials } from './carShader';
import { LODS, refine, shapeFor, sizeOf, type CarModel } from './carModels';
import { lifeView } from './kit';
import { Fleet, rideView, roadShade, projectRide } from './ride';

/** metres from the eye up to which a car is drawn in each fineness, for somebody in the street */
const REACH = [13, 34, 95, Infinity];
/** what is as thin as a bicycle is lost beyond that, or in so small a map */
const THIN = 200, TINY = 2.2;
/** the same from above, by zoom */
const lodAt = (zoom: number) => (zoom < 3.2 ? 3 : zoom < 7 ? 2 : zoom < 22 ? 1 : 0);

interface Level { shade?: THREE.InstancedMesh; solid: THREE.InstancedMesh; clear: THREE.InstancedMesh; cap: number; look: THREE.InstancedBufferAttribute; move: THREE.InstancedBufferAttribute; lod: number }

/** All cars of one model, each in the fineness its distance asks for. */
export class CarMesh extends Fleet {
  readonly mesh = new THREE.Group();
  private readonly levels: Level[] = [];

  constructor(private readonly model: CarModel, capacity: number, name: string, floor: ((x: number, z: number) => number) | undefined, private readonly drives: boolean) {
    const s = sizeOf(model);
    super(capacity, Math.hypot(s.hi[0] - s.lo[0], s.hi[1] - s.lo[1], s.hi[2] - s.lo[2]), [s.front, s.rear], floor);
    this.mesh.name = name;
    this.mesh.matrixAutoUpdate = false;
  }

  /** room for `n` cars in this fineness */
  private level(k: number, n: number): Level {
    const known = this.levels[k];
    if (known && known.cap >= n) return known;
    const { model, mesh, drives } = this, s = sizeOf(model), cap = Math.min(this.capacity, Math.max(8, Math.ceil(n * 1.4)));
    known?.shade?.dispose();
    known?.solid.dispose();
    known?.clear.dispose();
    if (known) mesh.remove(known.solid, known.clear);
    const { solid, clear, depth } = carMaterials({ wheel: new THREE.Vector4(s.front, s.rear, s.R, s.track), drives: drives ? 1 : 0 }, k > 1);
    const each = () => new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    const make = (m: THREE.Material, what: string) => {
      const i = new THREE.InstancedMesh(new THREE.BufferGeometry(), m, cap);
      i.name = `${mesh.name}-${what}${k}`;
      i.frustumCulled = false;
      i.matrixAutoUpdate = false;
      return i;
    };
    const l: Level = { solid: make(solid, 'body'), clear: make(clear, 'glass'), cap, look: each(), move: each(), lod: -1 };
    l.clear.instanceMatrix = l.solid.instanceMatrix.setUsage(THREE.DynamicDrawUsage) as THREE.InstancedBufferAttribute;
    l.solid.castShadow = true;
    l.solid.receiveShadow = true;
    l.solid.customDepthMaterial = depth;
    if (drives && k < 2) l.shade = roadShade(l.solid, false);
    // on what shows through them
    l.clear.renderOrder = 2;
    mesh.add(l.solid, l.clear);
    return (this.levels[k] = l);
  }

  private dressed(l: Level, k: number): boolean {
    const found = shapeFor(this.model, k);
    if (!found) return false;
    if (found.lod === l.lod) return true;
    l.lod = found.lod;
    for (const part of ['solid', 'clear'] as const) {
      const from = found.shape[part], g = new THREE.BufferGeometry();
      g.setIndex(from.index);
      for (const [n, a] of Object.entries(from.attributes)) g.setAttribute(n, a);
      g.setAttribute('iLook', l.look);
      g.setAttribute('iMove', l.move);
      g.setDrawRange(from.drawRange.start, from.drawRange.count);
      g.boundingBox = from.boundingBox;
      g.boundingSphere = from.boundingSphere;
      l[part].geometry = g;
    }
    return true;
  }

  /** `eye`: where somebody stands, who sees what is near in finer shapes */
  commit(zoom = rideView.zoom, inside: Area = lifeView.inside, eye = rideView.eye): void {
    const { m, looks: [look], moves, size, count, levels } = this;
    const lists: number[][] = [[], [], [], []];
    const all = eye ? -1 : lodAt(zoom), thin = sizeOf(this.model).half < 0.3;
    for (let i = 0; i < count; i++) {
      const o = i * 16;
      if (m[o + 15] === 0 || !inside(m[o + 12], m[o + 14], size)) continue;
      if (all >= 0) {
        if (!thin || zoom > TINY) lists[all].push(i);
      }
      else {
        const d = Math.hypot(m[o + 12] - eye!.x, m[o + 14] - eye!.z);
        if (!thin || d < THIN) lists[REACH.findIndex((r) => d < r)].push(i);
      }
    }
    if (lists[0].length || lists[1].length) refine(this.model);
    for (let k = 0; k < LODS; k++) {
      const list = lists[k];
      if (!list.length || !this.dressed(this.level(k, list.length), k)) {
        if (levels[k]) levels[k].solid.visible = levels[k].clear.visible = false;
        continue;
      }
      const l = levels[k], to = l.solid.instanceMatrix.array as Float32Array, a = l.look.array as Float32Array, b = l.move.array as Float32Array;
      list.forEach((i, n) => {
        for (let q = 0; q < 16; q++) to[n * 16 + q] = m[i * 16 + q];
        for (let q = 0; q < 4; q++) {
          a[n * 4 + q] = look[i * 4 + q];
          b[n * 4 + q] = moves[i * 4 + q];
        }
      });
      l.solid.count = l.clear.count = list.length;
      l.solid.visible = l.clear.visible = true;
      if (l.shade) projectRide(l.shade, l.solid, shapeFor(this.model, LODS - 1)?.shape.solid);
      for (const t of [l.solid.instanceMatrix, l.look, l.move]) {
        t.clearUpdateRanges();
        t.addUpdateRange(0, list.length * t.itemSize);
        t.needsUpdate = true;
      }
    }
  }
}
