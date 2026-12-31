import { isStand } from './stands';
import * as THREE from 'three';
import { free } from '../render/free';
import type { BuildingRecord, Pt2 } from '../types';

/** Roofs of the City of Vienna LOD2.1 model, coloured from the orthophoto and cut to our outlines by scripts/build_roofs.py. */

export enum RoofMaterial {
  RedTile,
  BrownTile,
  Grey,
  Copper,
  Flat,
  Glass,
}

export interface RoofFace {
  /** outline, then openings */
  rings: Pt2[][];
  material: RoofMaterial;
  color: THREE.Color;
  /** rise per metre towards +x and +z */
  gx: number;
  gz: number;
  /** tangent of the pitch */
  pitch: number;
  y: (x: number, z: number) => number;
}

/** top of the wall from a to b (0..1 along the edge) */
export interface WallSpan {
  a: number;
  b: number;
  ya: number;
  yb: number;
}

export interface OutlineEdge {
  /** another building stands against it */
  party: boolean;
  /** faces the street (edge blocks only; the others have shops.json) */
  street: boolean;
  spans: WallSpan[];
}

/** wall between two roof levels or down into a light well */
export interface StepWall {
  p: Pt2;
  q: Pt2;
  topP: number;
  topQ: number;
  bottomP: number;
  bottomQ: number;
}

export enum PieceKind {
  Chimney,
  Dormer,
  Housing,
  Plant,
  Wall,
  Window,
  Solar,
  Green,
}

/** what stands on a roof, measured by scripts/roof_pieces.py */
export interface RoofPiece {
  kind: PieceKind;
  x: number;
  z: number;
  /** of the long side; for dormers and roof windows the contour, with local +z downhill */
  angle: number;
  l: number;
  w: number;
  h: number;
  /** level of its foot; for dormers at the front wall */
  y: number;
  gx: number;
  gz: number;
  color: THREE.Color;
}

export interface RoofModel {
  faces: RoofFace[];
  steps: StepWall[];
  /** per edge of the record's outer ring, then of each hole */
  outline: OutlineEdge[][];
  pieces: RoofPiece[];
  /** neither the photo nor the surface model shows what stands on this roof */
  unseen: boolean;
  /** height of the building's zero over Wiener Null */
  ground: number;
}

export interface RoofModels {
  has(id: string): boolean;
  get(id: string): RoofModel | undefined;
  set(id: string, model: RoofModel): void;
}

interface RoofStore {
  index: Map<string, number>;
  ox: Float64Array;
  oz: Float64Array;
  ground: Float64Array;
  start: Int32Array;
  unseen: Uint8Array;
  v: Int16Array;
  overrides: Map<string, RoofModel>;
}

export interface Roofs {
  models: RoofModels;
  /** photographed roof colour of buildings the model lacks */
  colors: Map<string, string>;
  /** raised OSM parts that the model shows on the building below */
  merged: Set<string>;
  /** colour of ridges, hips and verges where they are painted: scripts/build_ridges.py */
  ridges?: Record<string, [number, number, number]>;
  /** compact binary backing for lazy decoding */
  _store?: RoofStore;
}

/** Sheet metal and slate mirror the sky in the photo; the renderer adds that itself. */
function withoutSky(c: THREE.Color, material: RoofMaterial): THREE.Color {
  if (c.b <= c.r || material === RoofMaterial.Copper || material === RoofMaterial.Glass) return c;
  const grey = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return c.lerp(new THREE.Color(grey, grey, grey), 0.7);
}

function decodeModel(store: RoofStore, slot: number): RoofModel {
  const { v } = store;
  const ox = store.ox[slot], oz = store.oz[slot], ground = store.ground[slot], unseen = !!store.unseen[slot];
  let i = store.start[slot];
  const cm = () => v[i++] / 100;
  const point = (): Pt2 => [ox + cm(), oz + cm()];
  const list = <T>(n: number, read: () => T): T[] => Array.from({ length: n }, read);
  const [nFaces, nSteps, nRings] = [v[i++], v[i++], v[i++]];
  const faces = list(nFaces, (): RoofFace => {
    const c0 = v[i++] & 0xffff;
    const c1 = v[i++] & 0xffff;
    const gx = v[i++] / 1500;
    const gz = v[i++] / 1500;
    const y0 = cm();
    const rings = list(v[i++], () => list(v[i++], point));
    const [x0, z0] = rings[0][0];
    return {
      rings,
      material: c0 >> 8,
      color: withoutSky(new THREE.Color().setRGB((c0 & 255) / 255, (c1 >> 8) / 255, (c1 & 255) / 255, THREE.SRGBColorSpace), c0 >> 8),
      gx,
      gz,
      pitch: Math.hypot(gx, gz),
      y: (x, z) => y0 + gx * (x - x0) + gz * (z - z0),
    };
  });
  const steps = list(nSteps, (): StepWall => ({ p: point(), q: point(), topP: cm(), topQ: cm(), bottomP: cm(), bottomQ: cm() }));
  const outline = list(nRings, () =>
    list(v[i++], (): OutlineEdge => {
      const flags = v[i++];
      let spans: WallSpan[];
      if (flags & 4) {
        const y = cm();
        spans = [{ a: 0, b: 1, ya: y, yb: y }];
      } else spans = list(flags >> 3, () => ({ a: v[i++] / 10000, b: v[i++] / 10000, ya: cm(), yb: cm() }));
      return { party: !!(flags & 1), street: !!(flags & 2), spans };
    })
  );
  const pieces = list(v[i++], (): RoofPiece => {
    const c0 = v[i++] & 0xffff;
    const c1 = v[i++] & 0xffff;
    const [x, z] = point();
    const color = new THREE.Color().setRGB((c0 & 255) / 255, (c1 >> 8) / 255, (c1 & 255) / 255, THREE.SRGBColorSpace);
    return { kind: c0 >> 8, color, x, z, angle: -v[i++] / 10000, l: cm(), w: cm(), h: cm(), y: cm(), gx: v[i++] / 1500, gz: v[i++] / 1500 };
  });
  return { faces, steps, outline, pieces, unseen, ground };
}

/** advances past faces and steps of a model in the binary array to the start of its outline */
function skipToOutline(v: Int16Array, start: number): { i: number; nRings: number } {
  let i = start;
  const nFaces = v[i++], nSteps = v[i++], nRings = v[i++];
  for (let f = 0; f < nFaces; f++) {
    i += 5;
    const nFaceRings = v[i++];
    for (let r = 0; r < nFaceRings; r++) i += 1 + v[i] * 2;
  }
  i += nSteps * 8;
  return { i, nRings };
}

export function parseRoofs(buf: ArrayBuffer): Roofs {
  const headLength = new DataView(buf).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, headLength))) as Array<[string, number, number, number, string | null, number, number]>;
  const v = new Int16Array(buf, 4 + headLength);
  const colors = new Map<string, string>();
  const merged = new Set<string>();
  let count = 0;
  for (const [, , , start] of header) if (start >= 0) count++;
  const index = new Map<string, number>();
  const ox = new Float64Array(count), oz = new Float64Array(count), ground = new Float64Array(count);
  const start = new Int32Array(count), unseen = new Uint8Array(count);
  let slot = 0;
  for (const [id, x, z, s, flat, g, u] of header) {
    if (s === -1) colors.set(id, flat!);
    if (s === -2) merged.add(id);
    if (s < 0) continue;
    index.set(id, slot);
    ox[slot] = x;
    oz[slot] = z;
    ground[slot] = g;
    start[slot] = s;
    unseen[slot] = u ? 1 : 0;
    slot++;
  }
  const overrides = new Map<string, RoofModel>();
  const store: RoofStore = { index, ox, oz, ground, start, unseen, v, overrides };
  const models: RoofModels = {
    has: (id) => overrides.has(id) || index.has(id),
    get: (id) => {
      const over = overrides.get(id);
      if (over) return over;
      const k = index.get(id);
      return k !== undefined ? decodeModel(store, k) : undefined;
    },
    set: (id, model) => {
      overrides.set(id, model);
    },
  };
  return { models, colors, merged, _store: store };
}

/** Releases the binary buffer backing a Roofs instance once nobody reads it again. */
export function freeRoofs(roofs: Roofs | null): void {
  if (!roofs?._store) return;
  free(roofs._store.v);
  roofs._store.index.clear();
  roofs._store.overrides.clear();
  roofs._store = undefined;
}

/** Checks without decoding the full model whether any edge of `outline[0]` has a narrow slot that `closeSlots` would bridge. */
export function hasNarrowSlot(roofs: Roofs | null, key: string, ring: Pt2[]): boolean {
  const store = roofs?._store;
  if (!store) return !!roofs?.models.has(key);
  const over = store.overrides.get(key);
  if (over) {
    const o = over.outline[0];
    if (!o) return false;
    for (let k = 0; k < o.length; k++) {
      const p = ring[k], q = ring[(k + 1) % ring.length];
      if (!p || !q) continue;
      const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const spans = o[k].spans;
      for (let j = 1; j < spans.length - 1; j++) {
        const s = spans[j], before = spans[j - 1], after = spans[j + 1], top = Math.max(s.ya, s.yb) + 3;
        if ((s.b - s.a) * long < 0.9 && before.yb > top && after.ya > top) return true;
      }
    }
    return false;
  }
  const slot = store.index.get(key);
  if (slot === undefined) return false;
  const { v } = store;
  let { i, nRings } = skipToOutline(v, store.start[slot]);
  if (!nRings) return false;
  const nEdges = v[i++];
  for (let k = 0; k < nEdges; k++) {
    const flags = v[i++];
    if (flags & 4) {
      i++;
      continue;
    }
    const nSpans = flags >> 3;
    const base = i;
    i += nSpans * 4;
    if (nSpans < 3) continue;
    const p = ring[k], q = ring[(k + 1) % ring.length];
    if (!p || !q) continue;
    const long = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (let j = 1; j < nSpans - 1; j++) {
      const o = base + j * 4;
      const a = v[o] / 10000, b = v[o + 1] / 10000, ya = v[o + 2] / 100, yb = v[o + 3] / 100;
      const beforeYb = v[o - 1] / 100, afterYa = v[o + 6] / 100;
      const top = Math.max(ya, yb) + 3;
      if ((b - a) * long < 0.9 && beforeYb > top && afterYa > top) return true;
    }
  }
  return false;
}

/** Lowest wall height per edge of `outline[0]`, without decoding faces, steps or pieces. */
export function eavesMin(roofs: Roofs | null, key: string, base: number): number[] | null {
  const store = roofs?._store;
  if (!store) return roofs?.models.get(key)?.outline[0]?.map((e) => base + Math.min(...e.spans.flatMap((s) => [s.ya, s.yb]))) ?? null;
  const over = store.overrides.get(key);
  if (over) return over.outline[0]?.map((e) => base + Math.min(...e.spans.flatMap((s) => [s.ya, s.yb]))) ?? null;
  const slot = store.index.get(key);
  if (slot === undefined) return null;
  const { v } = store;
  let { i, nRings } = skipToOutline(v, store.start[slot]);
  if (!nRings) return null;
  const nEdges = v[i++];
  const out = new Array<number>(nEdges);
  for (let k = 0; k < nEdges; k++) {
    const flags = v[i++];
    if (flags & 4) {
      out[k] = base + v[i++] / 100;
    } else {
      const nSpans = flags >> 3;
      let low = Infinity;
      for (let j = 0; j < nSpans; j++) {
        i += 2;
        const ya = v[i++] / 100, yb = v[i++] / 100;
        if (ya < low) low = ya;
        if (yb < low) low = yb;
      }
      out[k] = base + low;
    }
  }
  return out;
}

/** the keys of the records in `Roofs`: a building split into several outlines repeats its id */
export function roofKeys(buildings: BuildingRecord[]): string[] {
  const seen = new Map<string, number>();
  return buildings.map(({ id }) => {
    const n = (seen.get(id) ?? 0) + 1;
    seen.set(id, n);
    return n === 1 ? id : `${id}#${n}`;
  });
}

/** the outline of a ring that was reversed after loading */
export const reverseOutline = (edges: OutlineEdge[]): OutlineEdge[] =>
  edges.map((_, e) => {
    const n = edges.length;
    const o = edges[(((n - 2 - e) % n) + n) % n];
    return { ...o, spans: o.spans.map((s) => ({ a: 1 - s.b, b: 1 - s.a, ya: s.yb, yb: s.ya })).reverse() };
  });

export const ringArea = (ring: Pt2[]) => Math.abs(ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * z, 0)) / 2;

/** what a roof looks like from afar: the mean of its faces */
export function roofTone(roofs: Roofs | null, key: string): THREE.Color | undefined {
  const flat = roofs?.colors.get(key), faces = roofs?.models.get(key)?.faces;
  if (!faces?.length) return flat ? new THREE.Color(flat) : undefined;
  const sum = new THREE.Color(0, 0, 0);
  let all = 0;
  for (const f of faces) {
    const area = ringArea(f.rings[0]);
    sum.add(f.color.clone().multiplyScalar(area));
    all += area;
  }
  return all ? sum.multiplyScalar(1 / all) : undefined;
}

/** records with the height and kind of roof the model shows */
export function withRealHeights(buildings: BuildingRecord[], roofs: Roofs | null): BuildingRecord[] {
  const keys = roofKeys(buildings);
  const store = roofs?._store;
  return buildings.map((b, i) => {
    if (isStand(b) || !roofs) return b;
    const key = keys[i];
    if (store && !store.overrides.has(key)) {
      const slot = store.index.get(key);
      if (slot === undefined) return b;
      const { v } = store;
      const ox = store.ox[slot], oz = store.oz[slot];
      let p = store.start[slot];
      const nFaces = v[p++];
      p += 2; // nSteps, nRings
      if (!nFaces) return b;
      let top = 0, all = 0, level = 0;
      for (let f = 0; f < nFaces; f++) {
        const material = (v[p++] & 0xffff) >> 8;
        p++; // c1
        const gx = v[p++] / 1500, gz = v[p++] / 1500, y0 = v[p++] / 100;
        const pitch = Math.hypot(gx, gz);
        const nFaceRings = v[p++];
        const nPts = v[p++];
        const ringBase = p;
        p += nPts * 2;
        for (let r = 1; r < nFaceRings; r++) p += 1 + v[p] * 2;
        let area2 = 0;
        for (let k = 0; k < nPts; k++) {
          const nk = (k + 1) % nPts;
          const x1 = ox + v[ringBase + k * 2] / 100, z1 = oz + v[ringBase + k * 2 + 1] / 100;
          const x2 = ox + v[ringBase + nk * 2] / 100, z2 = oz + v[ringBase + nk * 2 + 1] / 100;
          area2 += x1 * z2 - x2 * z1;
        }
        const area = Math.abs(area2) / 2;
        all += area;
        if (material === RoofMaterial.Flat || pitch < 0.14) level += area;
        if (area > 6) {
          const x0 = ox + v[ringBase] / 100, z0 = oz + v[ringBase + 1] / 100;
          for (let k = 0; k < nPts; k++) {
            const x = ox + v[ringBase + k * 2] / 100, z = oz + v[ringBase + k * 2 + 1] / 100;
            const y = y0 + gx * (x - x0) + gz * (z - z0);
            if (y > top) top = y;
          }
        }
      }
      return { ...b, h: top || b.h, roofShape: level > all * 0.65 ? 'flat' : b.roofShape === 'flat' ? 'pitched' : b.roofShape };
    }
    const faces = roofs.models.get(key)?.faces;
    if (!faces?.length) return b;
    let top = 0;
    let all = 0;
    let level = 0;
    for (const f of faces) {
      const area = ringArea(f.rings[0]);
      all += area;
      if (f.material === RoofMaterial.Flat || f.pitch < 0.14) level += area;
      // a chimney shaft is not the building's height
      if (area > 6) top = Math.max(top, ...f.rings[0].map(([x, z]) => f.y(x, z)));
    }
    return { ...b, h: top || b.h, roofShape: level > all * 0.65 ? 'flat' : b.roofShape === 'flat' ? 'pitched' : b.roofShape };
  });
}
