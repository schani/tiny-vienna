import type * as THREE from 'three';
import { isDense, taskFor } from '../render/shapes';
import { recipesOf } from '../render/recipes';
import { shape } from '../render/weld';
import type { BuildingRecord, CityData, FacadeRecord } from '../types';
import { buildBuildings, type BuildingsBuildResult } from './buildings';
import { contextRecords } from './context';
import { isOpen, levelRoofs } from './corrections';
import { openCover } from './cover';
import { tagMesh } from './cutaway';
import { indexFootprints } from './footprints';
import { buildHeroShopfronts } from './heroShopfronts';
import { pack, type Parcel } from './parcel';
import { parseRoofs, withRealHeights, type Roofs } from './roofModel';
import type { ShopData } from './shopfronts';
import { buildStands } from './stands';
import { setStreetscapeData, type StreetscapeData } from './streetscape';
import { raiseBuildings, setRelief, type Relief } from './terrain';
import type { RoadsDetail } from './streets';

/** Builds the ordinary houses, or a share of them, ready to draw. */

/** The outlines of the city model, then those at the edge of the map; `buildings` with the heights that were measured. */
export function recordsOf(data: CityData, context: RoadsDetail['context'], meta: Array<[string, string]>, roofs: Roofs | null): { records: BuildingRecord[]; buildings: BuildingRecord[] } {
  const records = [...data.buildings, ...contextRecords(context ?? [], meta).filter((b) => !isOpen(b))];
  levelRoofs(records, roofs);
  return { records, buildings: withRealHeights(records, roofs) };
}
export const openRoofs = (bin: ArrayBuffer | null, ridges: Roofs['ridges']): Roofs | null => (bin ? { ...parseRoofs(bin), ridges } : null);

export interface Houses {
  data: CityData;
  context: RoadsDetail['context'];
  contextMeta: Array<[string, string]>;
  roofs: ArrayBuffer | null;
  ridges: Roofs['ridges'];
  shops: ShopData;
  facades: Record<string, FacadeRecord>;
  cover: ArrayBuffer | null;
  streetscape: StreetscapeData | null;
  relief: Relief;
  /** ids of the houses that a landmark replaces */
  landmarks: string[];
  /** records that nothing is built for */
  skip: Set<number>;
  /** metres that coarse twins may leave out */
  cell: number;
}
/** the records from `from` up to `to`; the first share brings what all of them need */
export interface Share { from: number; to: number; first: boolean }
export interface BuiltHouses { houses: Parcel; shops: Parcel | null; glowing: number[]; shopsGlowing: number[]; chimneyTops: BuildingsBuildResult['chimneyTops'] }

export async function houseWorks(h: Houses, { from, to, first }: Share): Promise<{ built: BuiltHouses; moved: Transferable[] }> {
  setRelief(h.relief);
  setStreetscapeData(h.streetscape);
  await openCover(h.cover);
  const roofs = openRoofs(h.roofs, h.ridges);
  const { records, buildings } = recordsOf(h.data, h.context, h.contextMeta, roofs);
  const footprints = indexFootprints(buildings);
  const number = new Map(records.map((b, i) => [b, i]));
  const { group, emissiveMaterials, chimneyTops } = buildBuildings(records, (b) => {
    const i = number.get(b)!;
    return i < from || i >= to || h.skip.has(i);
  }, h.shops, roofs, h.facades);
  if (first) group.add(buildStands(records, h.shops, emissiveMaterials));
  group.updateMatrixWorld(true);
  const built = new Set(records.flatMap((_, i) => (h.skip.has(i) ? [] : [i])));
  group.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) tagMesh(o as THREE.Mesh, (x, z) => footprints.nearest(x, z, 6, built));
  });
  const finish = (m: THREE.Mesh) => {
    // the lights are still to be read from the shops' glow
    if (!isDense(m) || m.name === 'shop-glow') return;
    const mat = m.material as THREE.Material;
    if (!recipesOf(mat).length && !Object.values(mat).some((v) => (v as THREE.Texture | null)?.isTexture)) m.geometry.deleteAttribute('uv');
    m.updateMatrixWorld(true);
    m.userData.shape = shape(taskFor(m, 0, h.cell, 'sole'));
  };
  raiseBuildings(group, 'house', finish);
  const shopsGlowing: THREE.MeshStandardMaterial[] = [];
  const landmarks = new Set(h.landmarks);
  const shops = first ? buildHeroShopfronts(h.data.buildings, h.shops, (b) => landmarks.has(b.id), shopsGlowing) : null;
  if (shops) raiseBuildings(shops, 'landmark', finish);
  const front = shops && pack(shops, shopsGlowing, false);
  const main = pack(group, emissiveMaterials, first);
  return { built: { houses: main.parcel, shops: front?.parcel ?? null, glowing: main.extra, shopsGlowing: front?.extra ?? [], chimneyTops }, moved: [...main.moved, ...(front?.moved ?? [])] };
}

/** Which records are left to one of `shares` workers: about the same length of wall for each. */
export function shareOut(records: BuildingRecord[], skip: Set<number>, shares: number): Share[] {
  const work = records.map((b, i) => (skip.has(i) ? 0 : b.outer.length + b.outer.reduce((sum, [x, z], k) => sum + Math.hypot(b.outer[(k + 1) % b.outer.length][0] - x, b.outer[(k + 1) % b.outer.length][1] - z), 0) / 4));
  const all = work.reduce((a, b) => a + b, 0);
  const cuts = [0];
  let done = 0;
  // the first also has the stands, the landmarks' shops and the pictures
  const goal = (n: number) => all * (shares === 1 ? 1 : (n / shares) * 0.9 + (n === shares ? 0.1 : 0) - (0.06 * (shares - n)) / shares);
  work.forEach((w, i) => {
    done += w;
    if (cuts.length < shares && done >= goal(cuts.length)) cuts.push(i + 1);
  });
  while (cuts.length < shares) cuts.push(records.length);
  return cuts.map((from, i) => ({ from, to: cuts[i + 1] ?? records.length, first: !i }));
}
