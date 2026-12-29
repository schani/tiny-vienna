import { isStand } from './stands';
import * as THREE from 'three';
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

export interface Roofs {
  models: Map<string, RoofModel>;
  /** photographed roof colour of buildings the model lacks */
  colors: Map<string, string>;
  /** raised OSM parts that the model shows on the building below */
  merged: Set<string>;
  /** colour of ridges, hips and verges where they are painted: scripts/build_ridges.py */
  ridges?: Record<string, [number, number, number]>;
}

/** Sheet metal and slate mirror the sky in the photo; the renderer adds that itself. */
function withoutSky(c: THREE.Color, material: RoofMaterial): THREE.Color {
  if (c.b <= c.r || material === RoofMaterial.Copper || material === RoofMaterial.Glass) return c;
  const grey = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return c.lerp(new THREE.Color(grey, grey, grey), 0.7);
}

export function parseRoofs(buf: ArrayBuffer): Roofs {
  const headLength = new DataView(buf).getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, headLength))) as Array<[string, number, number, number, string | null, number, number]>;
  const v = new Int16Array(buf, 4 + headLength);
  const roofs: Roofs = { models: new Map(), colors: new Map(), merged: new Set() };
  for (const [id, ox, oz, start, flat, ground, unseen] of header) {
    if (start === -1) roofs.colors.set(id, flat!);
    if (start === -2) roofs.merged.add(id);
    if (start < 0) continue;
    let i = start;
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
    roofs.models.set(id, { faces, steps, outline, pieces, unseen: !!unseen, ground });
  }
  return roofs;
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
  return buildings.map((b, i) => {
    const faces = roofs?.models.get(keys[i])?.faces;
    if (!faces?.length || isStand(b)) return b;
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
