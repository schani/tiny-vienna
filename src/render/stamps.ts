import * as THREE from 'three';
import { maybeGunzip, need } from '../need';
import { CLUSTER_POSITION } from './clusterCorners';
import type { View } from './clusters';
import { load } from './meter';
import { FROM_CORNER } from './naveShader';
import type { Program } from './rawProgram';

/**
 * GPU-instanced canonical geometry stamps (crockets, carved leaves, finials, etc.)
 * packed in a single compressed file (`stamps.bin`). Each canonical mesh carries
 * pre-simplified LOD index lists from meshoptimizer and is placed across the scene
 * via similarity transforms (translation, uniform scale, optional X-mirror, unit
 * quaternion). Instances are spatially bucketed at load time for frustum culling
 * and per-bucket screen-space LOD selection.
 */

export const STAMP_MARK = 0x54535754; // 'TWST'
const INST_STRIDE = 32; // vec4(pos.xyz, signedScale) [16B] + vec4(quat.xyzw) [16B]

export const STAMP_VERTEX = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
${CLUSTER_POSITION}
layout( location = 1 ) in vec2 aNor;
layout( location = 2 ) in vec4 aCol;
layout( location = 3 ) in vec4 aInstPosScale;
layout( location = 4 ) in vec4 aInstQuat;
uniform mat4 uClip;
out vec3 vN;
out vec4 vC;
out float vHigh;
flat out int vStuff;
${FROM_CORNER}
vec3 qrot( vec4 q, vec3 v ) {
  vec3 t = cross( q.xyz, v ) + q.w * v;
  return v + 2.0 * cross( q.xyz, t );
}
void main() {
  vec3 aAt = clusterPosition();
  float s = abs( aInstPosScale.w );
  float mx = aInstPosScale.w < 0.0 ? -1.0 : 1.0;
  vec3 p = vec3( aAt.x * mx, aAt.y, aAt.z ) * s;
  vec3 n = unfold( aNor );
  n.x *= mx;
  vec4 q = normalize( aInstQuat );
  vec3 wp = aInstPosScale.xyz + qrot( q, p );
  vN = qrot( q, n );
  vC = aCol;
  vHigh = wp.y;
  vStuff = int( aCol.a * 255.0 + 0.5 );
  gl_Position = uClip * vec4( wp, 1.0 );
}`;

export const STAMP_FRAGMENT = /* glsl */ `#version 300 es
precision highp float;
precision highp int;
in vec3 vN;
in vec4 vC;
in float vHigh;
flat in int vStuff;
layout( location = 0 ) out vec4 oBase;
layout( location = 1 ) out uvec4 oNor;
${FROM_CORNER}
void main() {
  oBase = vec4( vC.rgb, float( vStuff ) / 255.0 );
  oNor = uvec4( uvec2( ( fold( normalize( vN + 1e-7 ) ) * 0.5 + 0.5 ) * 65535.0 + 0.5 ), 32896u, 65280u );
}`;

export interface StampLod {
  err: number;
  indexOffset: number; // byte offset in IBO
  indexCount: number;
}
export interface StampMesh {
  radius: number;
  lods: StampLod[];
}
interface Bucket {
  mesh: number;
  first: number;
  count: number;
  cx: number;
  cy: number;
  cz: number;
  radius: number;
  maxScale: number;
  lo: [number, number, number];
  hi: [number, number, number];
}

export interface DecodedStamps {
  meshes: StampMesh[];
  corners: Uint8Array<ArrayBuffer>;
  indices: Uint32Array<ArrayBuffer>;
  /** Expanded world instances: 24 bytes each (f32x4 pos+signedScale, i16x4 quat) */
  instances: ArrayBuffer;
  instanceCount: number;
  buckets: Bucket[];
}

/** Decompose an orthogonal similarity Matrix4 into (pos, signedScale, unit quat).
 *  Negative signedScale means local X is mirrored before quaternion rotation. */
export function decomposeSimilarity(m: THREE.Matrix4, outPos: THREE.Vector3, outQuat: THREE.Quaternion): number {
  const e = m.elements;
  outPos.set(e[12], e[13], e[14]);
  const sx = Math.hypot(e[0], e[1], e[2]);
  const det = m.determinant();
  const mirror = det < 0 ? -1 : 1;
  const inv = sx > 1e-12 ? 1 / sx : 1;
  const r = new THREE.Matrix4().set(
    e[0] * inv * mirror, e[4] * inv, e[8] * inv, 0,
    e[1] * inv * mirror, e[5] * inv, e[9] * inv, 0,
    e[2] * inv * mirror, e[6] * inv, e[10] * inv, 0,
    0, 0, 0, 1,
  );
  outQuat.setFromRotationMatrix(r).normalize();
  return sx * mirror;
}

/** Parse a self-contained `stamps.bin` payload (after gunzip) and expand piece-local stamps
 *  across their place sets into spatially bucketed GPU instances. */
export function parseStamps(raw: ArrayBuffer, cellSize = 24): DecodedStamps {
  const dv = new DataView(raw);
  let at = 0;
  const u32 = () => { const v = dv.getUint32(at, true); at += 4; return v; };
  const f32 = () => { const v = dv.getFloat32(at, true); at += 4; return v; };
  const mark = u32(), version = u32();
  if (mark !== STAMP_MARK || version !== 1) throw new Error(`bad stamps file: ${mark.toString(16)} v${version}`);
  const numMeshes = u32(), numPlaceSets = u32(), numGroups = u32(), totalLocal = u32(), totalCorners = u32(), totalIndices = u32();
  const meshes: StampMesh[] = [];
  for (let i = 0; i < numMeshes; i++) {
    const numLods = u32(), radius = f32();
    const lods: StampLod[] = [];
    for (let j = 0; j < numLods; j++) {
      const err = f32(), indexOffset = u32() * 4, indexCount = u32();
      lods.push({ err, indexOffset, indexCount });
    }
    meshes.push({ radius, lods });
  }
  const placeSets: THREE.Matrix4[][] = [];
  for (let i = 0; i < numPlaceSets; i++) {
    const n = u32();
    const list: THREE.Matrix4[] = [];
    for (let j = 0; j < n; j++) {
      const e = new Array<number>(16);
      for (let k = 0; k < 16; k++) e[k] = f32();
      list.push(new THREE.Matrix4().fromArray(e));
    }
    placeSets.push(list);
  }
  // Each group: placeSetIndex (u32), meshIndex (u32), localCount (u32)
  const groups: Array<{ piece: number; mesh: number; count: number }> = [];
  for (let i = 0; i < numGroups; i++) groups.push({ piece: u32(), mesh: u32(), count: u32() });

  const cornerBytes = totalCorners * 16;
  const corners = new Uint8Array(raw.slice(at, at + cornerBytes));
  at += cornerBytes;
  const indexBytes = totalIndices * 4;
  const indices = new Uint32Array(raw.slice(at, at + indexBytes));
  at += indexBytes;

  // Local stamps: totalLocal * 32 bytes (f32x4 pos+signedScale, f32x4 quat)
  const localF32 = new Float32Array(raw, at, totalLocal * 8);

  // First count total world instances per mesh so small meshes stay in one bucket
  const meshWorldCount = new Uint32Array(numMeshes);
  for (const g of groups) meshWorldCount[g.mesh] += g.count * (placeSets[g.piece]?.length ?? 0);

  // Expand local stamps across their placeSets and bucket spatially
  const pos = new THREE.Vector3(), qLocal = new THREE.Quaternion();
  const pPos = new THREE.Vector3(), pQuat = new THREE.Quaternion();
  const mLocal = new THREE.Matrix4(), mWorld = new THREE.Matrix4();
  const sVec = new THREE.Vector3();

  interface CellAcc {
    mesh: number;
    data: number[]; // 8 floats per inst
    minX: number; minY: number; minZ: number;
    maxX: number; maxY: number; maxZ: number;
    maxScale: number;
  }
  const cells = new Map<string, CellAcc>();
  let localIdx = 0;
  let totalWorld = 0;

  for (const g of groups) {
    const places = placeSets[g.piece];
    if (!places || !places.length) { localIdx += g.count; continue; }
    const meshRadius = meshes[g.mesh].radius;
    const split = meshWorldCount[g.mesh] > 48;
    for (let k = 0; k < g.count; k++, localIdx++) {
      const f = localIdx * 8;
      const lx = localF32[f], ly = localF32[f + 1], lz = localF32[f + 2], ls = localF32[f + 3];
      const absLs = Math.abs(ls), mx = ls < 0 ? -1 : 1;
      qLocal.set(localF32[f + 4], localF32[f + 5], localF32[f + 6], localF32[f + 7]).normalize();
      pos.set(lx, ly, lz);
      sVec.set(absLs * mx, absLs, absLs);
      mLocal.compose(pos, qLocal, sVec);

      for (let pi = 0; pi < places.length; pi++) {
        mWorld.multiplyMatrices(places[pi], mLocal);
        const ws = decomposeSimilarity(mWorld, pPos, pQuat);
        const absWs = Math.abs(ws);
        const ckey = split
          ? `${g.mesh}:${Math.floor(pPos.x / cellSize)},${Math.floor(pPos.y / cellSize)},${Math.floor(pPos.z / cellSize)}`
          : `${g.mesh}`;
        let cell = cells.get(ckey);
        if (!cell) {
          cell = {
            mesh: g.mesh, data: [],
            minX: Infinity, minY: Infinity, minZ: Infinity,
            maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
            maxScale: 0,
          };
          cells.set(ckey, cell);
        }
        const r = meshRadius * absWs;
        cell.data.push(pPos.x, pPos.y, pPos.z, ws, pQuat.x, pQuat.y, pQuat.z, pQuat.w);
        if (pPos.x - r < cell.minX) cell.minX = pPos.x - r;
        if (pPos.y - r < cell.minY) cell.minY = pPos.y - r;
        if (pPos.z - r < cell.minZ) cell.minZ = pPos.z - r;
        if (pPos.x + r > cell.maxX) cell.maxX = pPos.x + r;
        if (pPos.y + r > cell.maxY) cell.maxY = pPos.y + r;
        if (pPos.z + r > cell.maxZ) cell.maxZ = pPos.z + r;
        if (absWs > cell.maxScale) cell.maxScale = absWs;
        totalWorld++;
      }
    }
  }

  // Pack contiguous instance buffer sorted by bucket
  const instances = new ArrayBuffer(totalWorld * INST_STRIDE);
  const outF32 = new Float32Array(instances);
  const buckets: Bucket[] = [];
  let cursor = 0;

  for (const c of cells.values()) {
    const count = c.data.length / 8;
    const cx = (c.minX + c.maxX) * 0.5, cy = (c.minY + c.maxY) * 0.5, cz = (c.minZ + c.maxZ) * 0.5;
    const radius = Math.hypot(c.maxX - cx, c.maxY - cy, c.maxZ - cz);
    buckets.push({
      mesh: c.mesh, first: cursor, count, cx, cy, cz, radius, maxScale: c.maxScale,
      lo: [c.minX, c.minY, c.minZ], hi: [c.maxX, c.maxY, c.maxZ],
    });
    outF32.set(c.data, cursor * 8);
    cursor += count;
  }

  return { meshes, corners, indices, instances, instanceCount: totalWorld, buckets };
}

let nextStampId = 0;

export class Stamps {
  readonly id = ++nextStampId;
  private readonly vao: WebGLVertexArrayObject;
  private readonly vbo: WebGLBuffer;
  private readonly ibo: WebGLBuffer;
  private readonly instBuf: WebGLBuffer;
  private readonly meshes: StampMesh[];
  private readonly buckets: Bucket[];
  private readonly planes = Array.from({ length: 6 }, () => new THREE.Vector4());
  private gone = false;

  /** Changes when the stamp GPU buffers are created or disposed. */
  get bufferKey(): string {
    return this.gone ? '' : `${this.id}:${this.meshes.length}:${this.buckets.length}`;
  }

  constructor(private readonly gl: WebGL2RenderingContext, data: DecodedStamps) {
    this.meshes = data.meshes;
    this.buckets = data.buckets;
    this.vao = gl.createVertexArray()!;
    this.vbo = gl.createBuffer()!;
    this.ibo = gl.createBuffer()!;
    this.instBuf = gl.createBuffer()!;
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferData(gl.ARRAY_BUFFER, data.corners, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, data.indices, gl.STATIC_DRAW);
    gl.vertexAttribIPointer(0, 4, gl.UNSIGNED_SHORT, 16, 0);
    gl.vertexAttribPointer(1, 2, gl.SHORT, true, 16, 8);
    gl.vertexAttribPointer(2, 4, gl.UNSIGNED_BYTE, true, 16, 12);
    for (const i of [0, 1, 2]) gl.enableVertexAttribArray(i);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data.instances, gl.STATIC_DRAW);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, INST_STRIDE, 0);
    gl.vertexAttribDivisor(3, 1);
    gl.vertexAttribPointer(4, 4, gl.FLOAT, false, INST_STRIDE, 16);
    gl.vertexAttribDivisor(4, 1);
    gl.enableVertexAttribArray(3);
    gl.enableVertexAttribArray(4);
    gl.bindVertexArray(null);
  }

  static async load(gl: WebGL2RenderingContext, url: string, priority?: RequestPriority): Promise<Stamps> {
    const raw = await need(url, async (r) => maybeGunzip(await r.arrayBuffer()), priority ? { priority } : undefined);
    return new Stamps(gl, parseStamps(raw));
  }

  /** Draw all visible stamp buckets with per-bucket screen-space LOD selection.
   *  Returns { triangles, draws }. */
  draw(view: View, program: Program, clip: THREE.Matrix4, tight = 1): { triangles: number; draws: number } {
    const { gl, meshes, buckets, planes } = this;
    const m = view.clip.elements;
    for (let i = 0; i < 6; i++) {
      const r = i >> 1, s = i & 1 ? -1 : 1;
      planes[i].set(m[3] + s * m[r], m[7] + s * m[4 + r], m[11] + s * m[8 + r], m[15] + s * m[12 + r]);
      planes[i].divideScalar(Math.hypot(planes[i].x, planes[i].y, planes[i].z) || 1);
    }
    const flat = !view.eye;
    const ex = view.eye?.x ?? 0, ey = view.eye?.y ?? 0, ez = view.eye?.z ?? 0;
    const near = view.near ?? 0.12;
    const limit = (view.slack * tight) / view.pixels;

    gl.useProgram(program.program);
    program.matrix('uClip', clip);
    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.instBuf);

    let triangles = 0, draws = 0;
    for (let i = 0; i < buckets.length; i++) {
      const b = buckets[i];
      let out = false;
      for (let p = 0; p < 6; p++) {
        const pl = planes[p];
        if (pl.x * b.cx + pl.y * b.cy + pl.z * b.cz + pl.w < -b.radius) { out = true; break; }
      }
      if (out) continue;
      const d = flat ? 1 : Math.max(near, Math.hypot(b.cx - ex, b.cy - ey, b.cz - ez) - b.radius);
      const maxErr = (limit * d) / b.maxScale;
      const lods = meshes[b.mesh].lods;
      // Pick the coarsest LOD whose geometric error is within maxErr
      let lod = lods[0];
      for (let l = lods.length - 1; l >= 0; l--) {
        if (lods[l].err <= maxErr) { lod = lods[l]; break; }
      }
      const byteOff = b.first * INST_STRIDE;
      gl.vertexAttribPointer(3, 4, gl.FLOAT, false, INST_STRIDE, byteOff);
      gl.vertexAttribPointer(4, 4, gl.FLOAT, false, INST_STRIDE, byteOff + 16);
      load(lod.indexCount * b.count);
      gl.drawElementsInstanced(gl.TRIANGLES, lod.indexCount, gl.UNSIGNED_INT, lod.indexOffset, b.count);
      triangles += (lod.indexCount / 3) * b.count;
      draws++;
    }
    gl.bindVertexArray(null);
    return { triangles, draws };
  }

  /** Expand a [l, b, r, t] screen-space scissor rect (0..1) to include all in-frustum stamp buckets. */
  expandSpread(clip: THREE.Matrix4, near: number, out: [number, number, number, number]): [number, number, number, number] {
    const { buckets, planes } = this;
    const m = clip.elements;
    for (let i = 0; i < 6; i++) {
      const r = i >> 1, s = i & 1 ? -1 : 1;
      planes[i].set(m[3] + s * m[r], m[7] + s * m[4 + r], m[11] + s * m[8 + r], m[15] + s * m[12 + r]);
      planes[i].divideScalar(Math.hypot(planes[i].x, planes[i].y, planes[i].z) || 1);
    }
    const p = new THREE.Vector4();
    let [l, b, r, t] = out;
    for (let i = 0; i < buckets.length; i++) {
      const bk = buckets[i];
      let skip = false;
      for (let pi = 0; pi < 6; pi++) {
        const pl = planes[pi];
        if (pl.x * bk.cx + pl.y * bk.cy + pl.z * bk.cz + pl.w < -bk.radius) { skip = true; break; }
      }
      if (skip) continue;
      const { lo, hi } = bk;
      for (let k = 0; k < 8; k++) {
        p.set(k & 1 ? hi[0] : lo[0], k & 2 ? hi[1] : lo[1], k & 4 ? hi[2] : lo[2], 1).applyMatrix4(clip);
        if (p.w < near) return [0, 0, 1, 1];
        const x = p.x / p.w * 0.5 + 0.5, y = p.y / p.w * 0.5 + 0.5;
        if (x < l) l = x; if (y < b) b = y; if (x > r) r = x; if (y > t) t = y;
      }
    }
    return [Math.max(0, l), Math.max(0, b), Math.min(1, r), Math.min(1, t)];
  }

  dispose(): void {
    if (this.gone) return;
    this.gone = true;
    this.gl.deleteVertexArray(this.vao);
    this.gl.deleteBuffer(this.vbo);
    this.gl.deleteBuffer(this.ibo);
    this.gl.deleteBuffer(this.instBuf);
  }
}
