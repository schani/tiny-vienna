import * as THREE from 'three';

export type ShadowRect = [x0: number, y0: number, x1: number, y1: number];

export interface ShapeEvent {
  seq: number;
  at: number;
  /** World AABB of all meshes in the arrival, or null if unbounded. */
  box: THREE.Box3 | null;
  /** World AABB of shadow-casting meshes (plus any replaced stand-in), or null if unbounded; empty Box3 if no casters. */
  shadowBox: THREE.Box3 | null;
  /** True if existing shadow geometry was removed/replaced (requires clearing depth inside dirty rect). */
  removes: boolean;
  /** True if arrival contains meshes taller than 95 m or glowing instances visible beyond 520 m. */
  farVisible: boolean;
}

/** Quiet window after the last nearby arrival before updating local still shadows (ms). */
export const STILL_QUIET_MS = 500;
/** Max wait from first arrival when a house/part arrived near the viewer (< 60 m). */
export const STILL_MAX_WAIT_NEAR_MS = 1000;
/** Max wait from first arrival for further nearby arrivals (60..213 m). */
export const STILL_MAX_WAIT_MS = 1800;
/** Distance threshold below which an arrival gets the shorter near-house max wait (m). */
export const STILL_NEAR_DIST = 60;
/** If a localized dirty rect covers at least this fraction of the still shadow map, do a full rebuild. */
export const PATCH_AREA_LIMIT = 0.6;
/** Padding in shadow texels around projected dirty bounds for rasterization and normal bias. */
export const PATCH_PAD_TEXELS = 4;

/** Quiet window after the last city-wide arrival before refreshing the whole-city 6144 shadow map (ms). */
export const MAP_QUIET_MS = 3500;
/** Max wait from first city-wide arrival before refreshing the whole-city 6144 shadow map (ms). */
export const MAP_MAX_WAIT_MS = 20000;

/** Horizontal distance from point (x, z) to the closest point of world box `b`. */
export function closestXZDist(b: THREE.Box3, x: number, z: number): number {
  const dx = x < b.min.x ? b.min.x - x : x > b.max.x ? x - b.max.x : 0;
  const dz = z < b.min.z ? b.min.z - z : z > b.max.z ? z - b.max.z : 0;
  return Math.hypot(dx, dz);
}

/**
 * Projects a world-space AABB through an orthographic directional shadow matrix into
 * clamped texel bounds `[x0, y0, x1, y1]` inside `[0, size]^2`.
 * Returns `false` if the box lies completely outside the shadow frustum.
 */
export function projectBoxToShadow(
  shadowMatrix: THREE.Matrix4,
  b: THREE.Box3,
  size: number,
  pad: number,
  out: ShadowRect,
): boolean {
  if (b.isEmpty()) return false;
  const m = shadowMatrix.elements;
  const cx = (b.min.x + b.max.x) * 0.5, cy = (b.min.y + b.max.y) * 0.5, cz = (b.min.z + b.max.z) * 0.5;
  const hx = (b.max.x - b.min.x) * 0.5, hy = (b.max.y - b.min.y) * 0.5, hz = (b.max.z - b.min.z) * 0.5;
  const cu = m[0] * cx + m[4] * cy + m[8] * cz + m[12];
  const cv = m[1] * cx + m[5] * cy + m[9] * cz + m[13];
  const cw = m[2] * cx + m[6] * cy + m[10] * cz + m[14];
  const hu = Math.abs(m[0]) * hx + Math.abs(m[4]) * hy + Math.abs(m[8]) * hz;
  const hv = Math.abs(m[1]) * hx + Math.abs(m[5]) * hy + Math.abs(m[9]) * hz;
  const hw = Math.abs(m[2]) * hx + Math.abs(m[6]) * hy + Math.abs(m[10]) * hz;
  if (cw + hw < 0 || cw - hw > 1) return false;
  const x0 = Math.max(0, Math.floor((cu - hu) * size) - pad);
  const y0 = Math.max(0, Math.floor((cv - hv) * size) - pad);
  const x1 = Math.min(size, Math.ceil((cu + hu) * size) + pad);
  const y1 = Math.min(size, Math.ceil((cv + hv) * size) + pad);
  if (x1 <= x0 || y1 <= y0) return false;
  out[0] = x0;
  out[1] = y0;
  out[2] = x1;
  out[3] = y1;
  return true;
}

export function rectsOverlap(a: ShadowRect, b: ShadowRect): boolean {
  return a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
}

export type StillPlan =
  | { kind: 'clean'; advanceSeq: number }
  | { kind: 'wait'; firstAt: number; lastAt: number; nearestDist: number }
  | { kind: 'full'; targetSeq: number }
  | { kind: 'patch'; targetSeq: number; rect: ShadowRect };

const tmpRect: ShadowRect = [0, 0, 0, 0];

/**
 * Decides whether on-foot `still` shadows need nothing, should wait for a quiet period,
 * should run a localized scissor patch, or need a full rebuild.
 */
export function planStillUpdate(params: {
  events: readonly ShapeEvent[];
  latestSeq: number;
  stillSeq: number;
  stillX: number;
  stillZ: number;
  stillRadius: number;
  stillDist: number;
  directionChanged: boolean;
  shadowMatrix: THREE.Matrix4;
  mapSize: number;
  eyeX: number;
  eyeZ: number;
  now: number;
  recenterDist?: number;
}): StillPlan {
  const {
    events, latestSeq, stillSeq, stillX, stillZ, stillRadius, stillDist,
    directionChanged, shadowMatrix, mapSize, eyeX, eyeZ, now, recenterDist = 20,
  } = params;

  if (directionChanged || stillDist > recenterDist) {
    return { kind: 'full', targetSeq: latestSeq };
  }
  if (stillSeq >= latestSeq) {
    return { kind: 'clean', advanceSeq: latestSeq };
  }

  const padRadius = stillRadius * 1.42;
  let dirty = false;
  let dirtyFull = false;
  let firstAt = Infinity;
  let lastAt = -Infinity;
  let nearestDist = Infinity;
  let rx0 = mapSize, ry0 = mapSize, rx1 = 0, ry1 = 0;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.seq <= stillSeq) continue;
    const sb = ev.shadowBox;
    if (sb === null) {
      dirty = true;
      dirtyFull = true;
      if (ev.at < firstAt) firstAt = ev.at;
      if (ev.at > lastAt) lastAt = ev.at;
      nearestDist = 0;
      continue;
    }
    if (sb.isEmpty()) continue;
    if (closestXZDist(sb, stillX, stillZ) >= padRadius) continue;
    if (!projectBoxToShadow(shadowMatrix, sb, mapSize, PATCH_PAD_TEXELS, tmpRect)) continue;
    dirty = true;
    if (ev.at < firstAt) firstAt = ev.at;
    if (ev.at > lastAt) lastAt = ev.at;
    const eyeDist = closestXZDist(sb, eyeX, eyeZ);
    if (eyeDist < nearestDist) nearestDist = eyeDist;
    if (tmpRect[0] < rx0) rx0 = tmpRect[0];
    if (tmpRect[1] < ry0) ry0 = tmpRect[1];
    if (tmpRect[2] > rx1) rx1 = tmpRect[2];
    if (tmpRect[3] > ry1) ry1 = tmpRect[3];
  }

  if (!dirty) {
    return { kind: 'clean', advanceSeq: latestSeq };
  }

  const maxWait = nearestDist < STILL_NEAR_DIST ? STILL_MAX_WAIT_NEAR_MS : STILL_MAX_WAIT_MS;
  if (now - lastAt < STILL_QUIET_MS && now - firstAt < maxWait) {
    return { kind: 'wait', firstAt, lastAt, nearestDist };
  }

  if (dirtyFull || rx1 <= rx0 || ry1 <= ry0) {
    return { kind: 'full', targetSeq: latestSeq };
  }

  const areaFrac = ((rx1 - rx0) * (ry1 - ry0)) / (mapSize * mapSize);
  if (areaFrac >= PATCH_AREA_LIMIT) {
    return { kind: 'full', targetSeq: latestSeq };
  }
  return { kind: 'patch', targetSeq: latestSeq, rect: [rx0, ry0, rx1, ry1] };
}

/**
 * Decides whether the whole-city 6144 shadow map should refresh after a quiet period
 * (or safety max-wait cap) once city-wide shadow geometry has changed.
 */
export function isMapRefreshDue(params: {
  hadCast: string;
  wantsCast: string;
  dirtySince: number;
  lastArrivalAt: number;
  now: number;
}): boolean {
  const { hadCast, wantsCast, dirtySince, lastArrivalAt, now } = params;
  if (hadCast === wantsCast) return false;
  const bare = (v: string) => v.replace(/\d+/, '');
  if (bare(hadCast) !== bare(wantsCast)) return true;
  if (dirtySince <= 0) return now - lastArrivalAt >= MAP_QUIET_MS;
  return now - lastArrivalAt >= MAP_QUIET_MS || now - dirtySince >= MAP_MAX_WAIT_MS;
}

export interface DetailEvent {
  seq: number;
  /** World AABB of asynchronously furnished/adopted meshes, or null if unbounded. */
  box: THREE.Box3 | null;
}

/**
 * Checks whether any shape event after `sinceSeq` can affect on-foot spot gathering
 * (`walkNear` / `walkFar` / `spotInst`) within `maxDist` (default 520 m) of `(x, z)`.
 */
export function hasNearbyEvent(
  events: readonly ShapeEvent[],
  sinceSeq: number,
  x: number,
  z: number,
  maxDist: number,
  includeFarVisible: boolean,
): boolean {
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.seq <= sinceSeq) continue;
    if (ev.box === null) return true;
    if (includeFarVisible && ev.farVisible) return true;
    if (!ev.box.isEmpty() && closestXZDist(ev.box, x, z) < maxDist) return true;
  }
  return false;
}

/**
 * Checks whether any shadow-casting shape event after `sinceSeq` lies within `maxDist` of `(x, z)`.
 */
export function hasNearbyShadowEvent(
  events: readonly ShapeEvent[],
  sinceSeq: number,
  x: number,
  z: number,
  maxDist: number,
): boolean {
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.seq <= sinceSeq) continue;
    const sb = ev.shadowBox;
    if (sb === null) return true;
    if (!sb.isEmpty() && closestXZDist(sb, x, z) < maxDist) return true;
  }
  return false;
}

/**
 * Checks whether any asynchronous detail arrival (furnish/adopt/initial split) after `sinceSeq`
 * lies within `maxDist` of `(x, z)`.
 */
export function hasNearbyDetail(
  events: readonly DetailEvent[],
  sinceSeq: number,
  x: number,
  z: number,
  maxDist: number,
): boolean {
  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (ev.seq <= sinceSeq) continue;
    if (ev.box === null) return true;
    if (!ev.box.isEmpty() && closestXZDist(ev.box, x, z) < maxDist) return true;
  }
  return false;
}

const _instBox = new THREE.Box3();
const _instMat = new THREE.Matrix4();
const _geoBox = new THREE.Box3();

function geometryLocalBox(g: THREE.BufferGeometry | null | undefined, out: THREE.Box3): 'ok' | 'empty' | 'unknown' {
  if (!g) return 'empty';
  if (!g.boundingBox) {
    const pos = g.getAttribute('position');
    const arr = pos && ((pos as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute
      ? (pos as THREE.InterleavedBufferAttribute).data?.array
      : (pos as THREE.BufferAttribute).array);
    if (!arr) {
      if (g.boundingSphere) {
        const s = g.boundingSphere;
        out.min.set(s.center.x - s.radius, s.center.y - s.radius, s.center.z - s.radius);
        out.max.set(s.center.x + s.radius, s.center.y + s.radius, s.center.z + s.radius);
        return 'ok';
      }
      return 'unknown';
    }
    g.computeBoundingBox();
  }
  if (!g.boundingBox || g.boundingBox.isEmpty()) return 'empty';
  out.copy(g.boundingBox);
  return 'ok';
}

/** Computes a mesh's world AABB without mutating Three's cached InstancedMesh bounds or crashing on freed CPU attribute buffers. */
export function meshWorldBox(m: THREE.Mesh, out: THREE.Box3): 'ok' | 'empty' | 'unknown' {
  if ((m as THREE.InstancedMesh).isInstancedMesh) {
    const im = m as THREE.InstancedMesh;
    if (!im.count) return 'empty';
    const gRes = geometryLocalBox(im.geometry, _geoBox);
    if (gRes !== 'ok') return gRes;
    const imAttr = im.instanceMatrix as THREE.InstancedBufferAttribute | THREE.InterleavedBufferAttribute | null;
    const isInter = !!(imAttr as THREE.InterleavedBufferAttribute)?.isInterleavedBufferAttribute;
    const arr = imAttr && (isInter
      ? (imAttr as THREE.InterleavedBufferAttribute).data?.array
      : (imAttr as THREE.InstancedBufferAttribute).array);
    if (!arr) return 'unknown';
    const stride = isInter ? (imAttr as THREE.InterleavedBufferAttribute).data.stride : 16;
    const offset = isInter ? (imAttr as THREE.InterleavedBufferAttribute).offset : 0;
    out.makeEmpty();
    let valid = 0;
    for (let i = 0; i < im.count; i++) {
      const base = i * stride + offset;
      if (base + 16 > arr.length) break;
      _instMat.fromArray(arr, base);
      const e = _instMat.elements;
      // Skip zeroed/unpopulated interleaved slots (e.g. freshly bundled Swarms before select())
      if (e[0] === 0 && e[1] === 0 && e[2] === 0 && e[4] === 0 && e[5] === 0 && e[6] === 0 && e[8] === 0 && e[9] === 0 && e[10] === 0) continue;
      _instBox.copy(_geoBox).applyMatrix4(_instMat);
      out.union(_instBox);
      valid++;
    }
    if (!valid || out.isEmpty()) return 'empty';
    out.applyMatrix4(im.matrixWorld);
    return 'ok';
  }
  const gRes = geometryLocalBox(m.geometry, out);
  if (gRes !== 'ok') return gRes;
  out.applyMatrix4(m.matrixWorld);
  return 'ok';
}
