import { packPaint } from '../render/tints';
import { colourLawn } from './lawnColour';
import { panels as streetIndex, type Panel } from './press';
import * as THREE from 'three';
import { coverDetails } from './coverage';
import { foldRoofs } from './standingFolds';
import { countUses } from '../render/compact';
import { crate, cratesReady } from '../render/crate';
import { free } from '../render/free';
import type { GridLamp } from '../render/lightGrid';
import { cityLamps, displayLights } from '../render/lamps';
import { lanternLight } from './fronts/lanterns';
import { loadFrontsFor } from './fronts/load';
import { recipesOf, redraw, wipe } from '../render/recipes';
import { isDense, taskFor, type Rights } from '../render/shapes';
import { shape, type Result, type Welded } from '../render/weld';
import type { BuildingRecord, CityData, FacadeRecord } from '../types';
import { buildBuildings } from './buildings';
import { bedSurfaces } from './corrections';
import { layCover, readCover, type Box, type Cover } from './cover';
import { tagMesh } from './cutaway';
import { corners, fetchFine, fetchPicture, movable, recall, strides, unwrapPart } from './drawers';
import { indexFootprints, type Footprints } from './footprints';
import { buildFurniture, buildGround, furnitureSpace } from './ground';
import { WALKS } from './heroes';
import { buildHero } from './heroWorks';
import { buildHeroShopfronts } from './heroShopfronts';
import { openRoofs, prepare, recordsOf, SQUARE, type ContextMeta } from './houseWorks';
import type { WalkCells } from './life/grid';
import { buildWalkMap, type RoadsDetailLite } from './life/walkmap';
import { gauge } from '../render/pictures';
import { mergeStatic, type Lod } from './mergeStatic';
import { pack, type Parcel } from './parcel';
import type { Roofs } from './roofModel';
import type { ShopData } from './shopfronts';
import { painted } from '../palette';
import { kiosk } from './kiosk';
import { Part, meshes } from './heroes/iconicKit';
import { counterSkin } from './heroes/counter';
import { buildStands } from './stands';
import { typefaces } from './typefaces';
import { fetchKept, keep } from './store';
import { maybeGunzip } from '../need';
import { buildStreets, type RoadsDetail, type Tile } from './streets';
import { readRoads, readRoadsContext } from './roadsPack';
import { buildCrossing, holdsBridge } from './landmarks/hohe-bruecke/paving';
import { setStreetscapeData, setStreetscapeSurfaces, type StreetscapeData, type StreetscapeResult } from './streetscape';
import { buildingBase, drape, groundHeight, landmarkLift, raiseBuildings, setRelief, settle, thingGround, type Relief } from './terrain';

export { strides };

/**
 * Builds parts of the city ready to draw: a square of houses, a landmark, the ground. Runs in workers, or on the page where those cannot draw.
 * The page gets the coarse shapes and all that is small; the fine shapes go into the browser's storage, piece by piece.
 */

/** the files from public/data as they came */
export type FileName = 'city' | 'shops' | 'streetscape' | 'roads' | 'meta' | 'facades' | 'roofs' | 'ridges' | 'cover' | 'traffic' | 'statues';
export type Files = Record<FileName, Blob | null>;

/** what the page has found out about the city */
export interface Site {
  relief: Relief;
  /** records that nothing is built for */
  skip: Set<number>;
  /** ids of the houses that a landmark replaces */
  replaced: string[];
  /** places that a monument needs for itself */
  clearings: Array<{ x: number; z: number; r: number }>;
  /** metres that coarse twins may leave out */
  cell: number;
  /** changes with all of this */
  mark: string;
}
/** `landmark`: a module in heroes/ or landmarks/, `replaces`: the ids of its records if known */
export type Work =
  | { kind: 'houses'; id: string; records: number[]; /** where they stand */ box: Box }
  | { kind: 'landmark'; id: string; replaces: string[] }
  /** the pictures all houses share, the stands and the shops in landmarks */
  | { kind: 'shops'; id: string }
  /** the base with the lawns; with a `tile`, the streets on it */
  | { kind: 'ground'; id: string; tile: Tile | null }
  /** what stands in the streets */
  | { kind: 'furniture'; id: string }
  /** where one can walk, see life/walkmap.ts */
  | { kind: 'walk'; id: string };

/** Part of the city whose fine shapes come and go together. */
export interface PieceNote {
  /** One surveyed head per flight in a station pack. */
  entrances?: [number, number][];
  error: number; key: string; box: Box; /** height above the ground */ top: number; bytes: number; /** meshes in it */ count: number; /** only for views in which a pixel is at most so many metres wide */ upTo: number;
}
export interface Built {
  /** Immutable fine files accompanying the shipped furniture. */
  files?: Record<string, string>;
  panels?: Panel[];
  parcel: Parcel;
  pieces: PieceNote[];
  /** numbers of materials: windows, windows of landmarks and shops, lamps, halos of lamps */
  windows: number[];
  hero: number[];
  globes: number[];
  halos: number[];
  lamps: GridLamp[];
  /** smoke and steam */
  chimneys: Array<{ x: number; y: number; z: number; building: number }>;
  steam: Array<{ x: number; y: number; z: number }>;
  seats: StreetscapeResult['seats'];
  chairs: StreetscapeResult['chairs'];
  /** records a landmark says it replaces */
  replaced: string[];
  walk: WalkCells | null;
}
/** the fine shapes of a piece, in the order of the meshes that name it */
export type Fine = Welded[];
type Pieces = Map<string, { entrances?: [number, number][]; error: number; list: Fine; upTo: number; /** on the map */ around: THREE.Box3 }>;

/** corners above which a mesh is shown coarsely from afar */
const DENSE = 700;

interface Open { data: CityData; records: BuildingRecord[]; buildings: BuildingRecord[]; footprints: Footprints; roofs: Roofs | null; beds: RoadsDetail['surfaces']; shops: ShopData; facades: Record<string, FacadeRecord>; number: Map<BuildingRecord, number> }

export class Workshop {
  private city: Promise<Open> | null = null;
  private site!: Site;
  private readonly told: Promise<void>;
  private tell!: () => void;

  /** `around`: only the houses near a place, see main.ts */
  constructor(private readonly given: { files: Files; around: number[] | null; landmarks: string[]; now: boolean; /** where the typefaces lie */ fonts: string }) {
    this.told = new Promise((go) => (this.tell = go));
    if (given.now) this.city = this.open(given);
  }

  setSite(site: Site): void {
    this.site = site;
    setRelief(site.relief);
    this.tell();
  }

  private async open({ files, around, landmarks, fonts }: typeof this.given): Promise<Open> {
    const faces = typefaces(fonts);
    const json = async <T>(f: FileName, none: T): Promise<T> => (files[f] ? (JSON.parse(await files[f].text()) as T) : none);
    const bin = async (f: FileName) => (await files[f]?.arrayBuffer()) ?? null;
    const [data, shops, streetscape, context, meta, notes, ridges, roofsBin] = await Promise.all([
      json<CityData>('city', null!), json<ShopData>('shops', null!), json<StreetscapeData | null>('streetscape', null), readRoadsContext(files.roads),
      json<ContextMeta>('meta', []), json<Record<string, FacadeRecord>>('facades', {}), json<Roofs['ridges']>('ridges', {}), bin('roofs').then((b) => (b ? maybeGunzip(b) : null)),
    ]);
    const facades = painted(notes);
    setStreetscapeData(streetscape);
    await Promise.all([cratesReady, faces]);
    const roofs = openRoofs(roofsBin, ridges);
    const beds = bedSurfaces(data.buildings);
    prepare(data, null, around, landmarks);
    const { records, buildings } = recordsOf(data, context, meta, roofs);
    return { data, records, buildings, footprints: indexFootprints(buildings), roofs, beds, shops, facades, number: new Map(records.map((b, i) => [b, i])) };
  }

  private async loadRoads(beds: RoadsDetail['surfaces']): Promise<RoadsDetail | null> {
    const roads = await readRoads(this.given.files.roads);
    if (!roads) return null;
    roads.surfaces.push(...beds);
    return roads;
  }

  /** `have`: marks of pictures the page has; `cover`: of the roofs around, if the page has it; `kept`: what the page must hold on to itself, once all is put away */
  async build(work: Work, have: ReadonlySet<string>, cover?: Cover | null): Promise<{ built: Built; moved: Transferable[]; kept: Promise<Record<string, Blob>> }> {
    await this.told;
    const drawer = `${this.site.mark}/${work.id}`;
    const old = await recall(work.id, have, (key) => fetchKept(`${this.site.mark}/${key}`));
    if (old) return { built: old, moved: movable(old), kept: Promise.resolve({}) };
    const fine: Pieces = new Map();
    const made = await this.make(work, fine, cover);
    const { group, extra, ...rest } = made;
    const lists = { windows: [], hero: [], globes: [], halos: [], ...extra } as Record<'windows' | 'hero' | 'globes' | 'halos', THREE.Material[]>;
    const names = Object.keys(lists) as Array<keyof typeof lists>;
    const { parcel, extra: numbers, moved, drawn, whole } = pack(group, names.flatMap((n) => lists[n]), work.kind === 'shops', have);
    if (work.kind === 'houses' || work.kind === 'landmark') coverDetails(parcel, (key, i) => fine.get(key)!.list[i]);
    // the page needs them, if it does the work itself
    // the landmarks go on using theirs
    if (work.kind === 'houses' && typeof window === 'undefined') wipe(drawn.filter((t) => !t.name.startsWith('kit-')));
    let from = 0;
    const by = Object.fromEntries(names.map((n) => [n, numbers.slice(from, (from += lists[n].length))])) as Record<keyof typeof lists, number[]>;
    const pieces = [...fine].map(([key, { list, error, upTo, entrances, around: { min, max } }]): PieceNote => ({ key, entrances, error, upTo, box: [min.x, min.z, max.x, max.z], count: list.length, top: max.y - groundHeight((min.x + max.x) / 2, (min.z + max.z) / 2) + 5, bytes: list.reduce((sum, w) => sum + (w.copies?.matrix.byteLength ?? 0) + (w.copies?.color?.byteLength ?? 0) + w.index.byteLength + w.arrays.reduce((s, a) => s + a.byteLength, 0), 0) }));
    const built: Built = { parcel, pieces, ...by, lamps: [], chimneys: [], steam: [], seats: [], chairs: [], replaced: [], walk: null, ...rest };
    if (built.walk) moved.push(...movable({ ...built, parcel: { ...parcel, geometries: [], meshes: [], textures: [] } }));
    return { built, moved, kept: this.putAway(drawer, built, fine, whole) };
  }

  private async make(work: Work, fine: Pieces, cover?: Cover | null, only?: Set<string>) {
    const city = await (this.city ??= this.open(this.given));
    if (work.kind === 'shops') redraw();
    // on the page all of it is there
    if (work.kind === 'houses' && typeof window === 'undefined') layCover(cover ?? (await readCover(this.given.files.cover, work.box)));
    const made = work.kind === 'houses' ? await this.houses(city, work.records, work.id, fine, only) : work.kind === 'shops' ? this.shops(city, fine, only) : work.kind === 'ground' ? await this.ground(city, work, fine, only) : work.kind === 'furniture' ? await this.furniture(city, fine, only) : work.kind === 'walk' ? await this.walk(city) : await this.landmark(city, work, fine, only);
    if (work.kind === 'houses' && typeof window === 'undefined') layCover(null);
    return made;
  }

  /** The base meshes are already on screen. Hand over the requested shapes
   * without a round trip through meshopt and storage. No second set of
   * uncompressed arrays remains in the worker while the city opens. */
  async first(work: Work, keys: string[], cover: Cover | null): Promise<Array<[string, Fine]>> {
    await this.told;
    const fine: Pieces = new Map();
    await this.make(work, fine, cover, new Set(keys));
    if (work.kind === 'houses') wipe([]);
    return keys.flatMap((key): Array<[string, Fine]> => {
      const piece = fine.get(key);
      return piece ? [[key, piece.list]] : [];
    });
  }

  /** What a file that came with the site has of a part; the fine shapes have to be built. Null if it cannot be read. */
  unwrap(work: Work, blob: Blob, common: Blob | null, have: ReadonlySet<string>): Promise<{ built: Built; moved: Transferable[] } | null> {
    return unwrapPart(work, blob, common, have);
  }

  /** The fine shapes of a piece; `blob` if the storage did not take them. Null if they are gone. */
  fine(work: string, key: string, blob: Blob | null): Promise<Fine | null> {
    return fetchFine(this.site.mark, work, key, blob);
  }

  /** The pixels of a large picture, in the same way; `small`: only its small copy, `curved` if its colours are sRGB */
  picture(key: string, blob: Blob | null, small: { width: number; height: number; curved: boolean } | null): Promise<Uint8Array | null> {
    return fetchPicture(this.site.mark, key, blob, small);
  }

  // ---------- what lies in the drawers ----------

  private async putAway(drawer: string, built: Built, fine: Pieces, whole: Map<string, Uint8Array | Uint8ClampedArray>): Promise<Record<string, Blob>> {
    const { textures } = built.parcel;
    // each picture lies in a drawer of its own, for other parts of the city show it as well
    const pictures = textures.filter((t) => t.data && t.mark).map((t) => [`${this.site.mark}/${t.whole ? 'small' : 'picture'} ${t.mark}`, crate(t.data, new Map())] as const);
    const large = [...whole].map(([mark, pixels]) => [`picture ${mark}`, crate(pixels, new Map())] as const);
    const main = crate({ ...built, parcel: { ...built.parcel, textures: textures.map((t) => (t.mark ? { ...t, data: null } : t)) } }, strides(built));
    const shapes: Array<readonly [string, Promise<Uint8Array>]> = [];
    for (const [key, { list }] of fine) {
      const per = new Map<THREE.TypedArray, number>();
      for (const w of list) corners(w, per);
      shapes.push([key, crate(list, per)]);
      for (const a of per.keys()) (a.buffer as ArrayBuffer & { transfer?: (n: number) => void }).transfer?.(0);
    }
    const rest: Record<string, Blob> = {};
    for (const [key, bytes] of large) {
      const blob = await keep(`${this.site.mark}/${key}`, await bytes);
      if (blob) rest[key] = blob;
    }
    for (const pixels of whole.values()) free(pixels);
    for (const [key, bytes] of shapes) {
      const blob = await keep(`${drawer}/${key}`, await bytes);
      if (blob) rest[key] = blob;
    }
    // without its fine shapes the rest is of no use on the next visit
    if (!Object.keys(rest).length) {
      let all = true;
      for (const [key, bytes] of pictures) all = !(await keep(key, await bytes)) && all;
      if (all) await keep(drawer, await main);
      else free(await main);
    } else {
      for (const [, bytes] of pictures) free(await bytes);
      free(await main);
    }
    return rest;
  }

  // ---------- the parts of the city ----------

  private async houses({ records, number, shops, roofs, facades, footprints }: Open, wanted: number[], id: string, fine: Pieces, only?: Set<string>) {
    const mine = new Set(wanted);
    const loadedFronts = await loadFrontsFor(wanted.map((i) => records[i].id));
    const { group, emissiveMaterials, kitMaterials, chimneyTops, lights } = buildBuildings(records, (b) => !mine.has(number.get(b)!), shops, roofs, facades, loadedFronts);
    let total = 0;
    group.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && !(m as THREE.InstancedMesh).isInstancedMesh) total += m.geometry.getAttribute('position')?.count ?? 0;
    });
    let tile: Tile | null = null;
    let byBuilding: Map<number, string> | null = null;
    if (!id.includes('/') && total > 400_000) {
      const [, gx, gz] = id.split(' ').map(Number);
      tile = [gx * SQUARE, gz * SQUARE, (gx + 1) * SQUARE, (gz + 1) * SQUARE];
      byBuilding = new Map();
      for (const i of wanted) {
        const ring = records[i].outer;
        let sx = 0, sz = 0;
        for (const [x, z] of ring) { sx += x; sz += z; }
        byBuilding.set(i, square(sx / ring.length, sz / ring.length, tile, SQUARE / 2));
      }
    }
    if (!only || [...only].some((k) => k.includes('/folds '))) foldRoofs(group);
    const displays = this.raise(group, footprints, new Set(wanted), 'house', (m) =>
      tile
        ? quarterBy(m, tile, SQUARE / 2, m.name === 'front' ? 0 : 2000, byBuilding!).forEach(([q, key]) => {
            put(q, `${id} ${key}`, fine, this.site.cell, 'sole', true, only);
          })
        : put(m, id, fine, this.site.cell, 'sole', true, only),
      !only,
    );
    if (only) return { group, extra: { windows: emissiveMaterials, hero: kitMaterials }, lamps: [], chimneys: [] };
    const chimneys = chimneyTops.map((c) => {
      const building = footprints.nearest(c.x, c.z, 3);
      return { ...c, y: c.y + buildingBase(building), building };
    });
    return { group, extra: { windows: emissiveMaterials, hero: kitMaterials }, lamps: [...displays, ...cityLamps(new THREE.Group(), [], [group], groundHeight), ...lights.map(({ index, lantern }) => lanternLight(lantern, buildingBase(index)))], chimneys };
  }

  private shops({ data, records, shops, roofs, facades, footprints }: Open, fine: Pieces, only?: Set<string>) {
    const lit: THREE.MeshStandardMaterial[] = [];
    // nothing but its pictures
    const { emissiveMaterials } = buildBuildings(records, () => true, shops, roofs, facades);
    const group = new THREE.Group();
    group.name = 'shops';
    const finish = (m: THREE.Mesh) => quarter(m).forEach((q) => put(q, `shops ${squareOf(q)}`, fine, this.site.cell, 'sole', false, only));
    const stands = buildStands(records, shops, (id, title, ring, front) => {
      const room = new Part(), placed = new Part();
      kiosk(room, id, title, ring, front);
      placed.add(room, 0, .2, 0);
      return meshes(placed, { buildings: records }, id, (kind, usual) => {
        const mat = counterSkin(kind, usual);
        if (kind === 'lamp' && !lit.includes(mat)) lit.push(mat);
        return mat;
      });
    });
    const displays = this.raise(stands, footprints, new Set(records.keys()), 'house', finish, !only);
    const replaced = new Set(this.site.replaced);
    const hero: THREE.MeshStandardMaterial[] = [];
    const fronts = buildHeroShopfronts(data.buildings, shops, (b) => replaced.has(b.id), hero);
    if (!only) displays.push(...displayLights(fronts, buildingBase, groundHeight));
    raiseBuildings(fronts, 'landmark', finish);
    group.add(stands, fronts);
    return { group, extra: { windows: [...lit, ...emissiveMaterials], hero }, lamps: only ? [] : [...displays, ...cityLamps(new THREE.Group(), [], [group], groundHeight)] };
  }

  private raise(group: THREE.Group, footprints: Footprints, own: Set<number>, kind: 'house', finish: (m: THREE.Mesh) => void, lamps = true): GridLamp[] {
    group.updateMatrixWorld(true);
    group.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) tagMesh(o as THREE.Mesh, (x, z) => footprints.nearest(x, z, 6, own));
    });
    const displays = lamps ? displayLights(group, buildingBase, groundHeight) : [];
    raiseBuildings(group, kind, finish);
    return displays;
  }

  private async landmark({ data, buildings, footprints }: Open, work: Work & { kind: 'landmark' }, fine: Pieces, only?: Set<string>) {
    const { hero, own: mine } = await buildHero(work.id, data, buildings, work.replaces);
    const { group } = hero;
    // each mesh learns which building it belongs to: one of the module's own if close, else any neighbour
    const own = new Set(buildings.flatMap((b, i) => (mine(b) ? [i] : [])));
    const whole = own.size ? undefined : landmarkLift(work.id.split('/')[1]);
    if (whole !== undefined) {
      // no building at all: it rises in one piece with the ground it brings along
      group.position.y += whole;
      group.traverse((o) => { o.userData.rigid = true; });
    }
    group.updateMatrixWorld(true);
    group.traverse((o) => {
      if (!(o as THREE.Mesh).isMesh) return;
      tagMesh(o as THREE.Mesh, (x, z) => {
        if (whole !== undefined) return -1;
        // `of`: a point in the house that all of the model belongs to, garden walls far from it as well
        const i = footprints.nearest(o.userData.of?.[0] ?? x, o.userData.of?.[1] ?? z, 5, own);
        return i >= 0 ? i : footprints.nearest(x, z, 24);
      });
    });
    mergeStatic(group);
    if (!only || [...only].some((k) => k.includes('/folds '))) foldRoofs(group);
    const displays = only ? [] : displayLights(group, buildingBase, groundHeight);
    if (!only && hero.settledLamps) displays.push(...hero.settledLamps);
    if (!only) for (const l of hero.lamps ?? []) displays.push({ ...l, y: l.y + buildingBase(footprints.nearest(l.x, l.z, 24, own)) });
    raiseBuildings(group, 'landmark');
    group.updateMatrixWorld(true);
    countUses(group);
    const shown = new Set<THREE.Material>();
    const list: THREE.Mesh<THREE.BufferGeometry, THREE.Material>[] = [];
    const bounds = new THREE.Box3(), meshBox = new THREE.Box3();
    let total = 0;
    group.traverse((o) => {
      const m = o as THREE.Mesh<THREE.BufferGeometry, THREE.Material>;
      if (!m.isMesh) return;
      [m.material].flat().forEach((q) => shown.add(q));
      if ((m as unknown as THREE.InstancedMesh).isInstancedMesh) return;
      list.push(m);
      if (!m.userData.lod && !m.userData.enclosure && !(m.material as THREE.Material).userData?.carved) {
        const pos = m.geometry.getAttribute('position');
        if (pos && pos.count) {
          total += m.geometry.index ? m.geometry.index.count : pos.count;
          if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
          const b = m.geometry.boundingBox!;
          if (!b.isEmpty() && Number.isFinite(b.min.x) && Number.isFinite(b.max.x) && Number.isFinite(b.min.z) && Number.isFinite(b.max.z)) {
            bounds.union(meshBox.copy(b).applyMatrix4(m.matrixWorld));
          }
        }
      }
    });
    const spanX = bounds.isEmpty() ? 0 : bounds.max.x - bounds.min.x;
    const spanZ = bounds.isEmpty() ? 0 : bounds.max.z - bounds.min.z;
    const split = !work.id.startsWith('stephansdom/') && total > 400_000 && Number.isFinite(spanX) && Number.isFinite(spanZ) && Math.max(spanX, spanZ) > 95;
    // Keep 60 m cells on buildings, but scale up on kilometre-long waterways so they do not spawn dozens of slivers.
    const step = Math.max(60, Math.ceil(Math.max(spanX, spanZ) / 8));
    const nx = split ? Math.max(1, Math.round(spanX / step)) : 1;
    const nz = split ? Math.max(1, Math.round(spanZ / step)) : 1;
    for (const m of list) {
      const verts = m.geometry.index ? m.geometry.index.count : (m.geometry.getAttribute('position')?.count ?? 0);
      if (split && nx * nz > 1 && !m.userData.lod && !m.userData.enclosure && !(m.material as THREE.Material).userData?.carved && verts > 3000) {
        for (const [part, key] of splitLandmark(m, bounds, nx, nz)) put(part, `${work.id} ${key}`, fine, this.site.cell, part === m ? 'shared' : 'sole', true, only);
      } else {
        put(m, work.id, fine, this.site.cell, 'shared', true, only);
      }
    }
    if (only) return { group, lamps: [], extra: { hero: [] }, replaced: [], steam: [] };
    return {
      group,
      lamps: [...displays, ...(work.id === 'iconic/w202489567' ? [[-109.25, 223.45], [-111.7, 226.7], [-112.8, 221.6]].map(([x, z]) => ({
        x, z, y: groundHeight(x, z) + 2.72, color: '#ffdfac', power: 2.3, reach: 7, down: true,
      })) : [])],
      extra: { hero: hero.emissiveMaterials.filter((m) => shown.has(m)) },
      // the houses leave out the cathedral by its name
      replaced: work.id.startsWith('stephansdom/') ? [] : [...hero.skipIds, ...buildings.filter(mine).map((b) => b.id)],
      steam: (hero.steamPoints ?? []).map((p) => ({ ...p, y: p.y + buildingBase(footprints.nearest(p.x, p.z, 24)) })),
    };
  }

  private async ground({ data, beds }: Open, { id, tile }: Work & { kind: 'ground' }, fine: Pieces, only?: Set<string>) {
    const roads = await this.loadRoads(beds);
    const group = tile ? await buildStreets(roads!, data, tile, true) : await buildGround(data, roads);
    if (tile && holdsBridge(tile)) group.add(await buildCrossing(buildStreets, roads!, data));
    await this.lay(group, id, fine, tile, false, only);
    // Skip street simplification during urgent live delivery so near pieces go out immediately;
    // the deferred cache build still runs thinGround and stores the simplified geometry.
    if (tile && !only) {
      const { thinGround } = await import('./thin');
      await thinGround(group, fine);
    }
    return { group, extra: {} };
  }

  private async furniture({ data, beds, records, footprints }: Open, fine: Pieces, only?: Set<string>) {
    const roads = await this.loadRoads(beds);
    setStreetscapeSurfaces(roads, data.parks);
    try {
      const list = this.given.files.streetscape;
      settle(list ? (JSON.parse(await list.text()).off ?? []) : []);
      const { group, lampGlobeMat, lampHaloMat, seats, chairs } = await buildFurniture(data, (x, z) => footprints.at(x, z).some((i) => records[i].h >= 1), this.site.clearings);
      group.updateMatrixWorld(true);
      const globes = [lampGlobeMat];
      group.traverse((o) => {
        if (o.name === 'lamps-bowl' && globes.length === 1) globes.push((o as THREE.Mesh).material as THREE.MeshStandardMaterial);
        if (o.name === 'lamps-wall') tagMesh(o as THREE.Mesh, (x, z) => footprints.nearest(x, z, 2));
      });
      const panels = only ? undefined : streetIndex(group);
      await this.lay(group, 'furniture', fine, null, true, only);
      return { group, panels, extra: { globes, halos: [lampHaloMat] }, lamps: only ? [] : cityLamps(group, globes, [], thingGround), seats, chairs };
    } finally {
      setStreetscapeSurfaces(null);
    }
  }

  private async lay(group: THREE.Group, name: string, fine: Pieces, tile: Tile | null = null, things = false, only?: Set<string>): Promise<void> {
    if (only) {
      const needQuarters = [...only].some((k) => k.startsWith(`${name} `));
      const drop: THREE.Object3D[] = [];
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh || m.children.length) return;
        const lod = m.userData.lod as Lod | undefined;
        if (m.name === 'curbs' && lod) {
          const expected = lod.upTo ? `${name}/${lod.block ?? ''} ${lod.upTo}` : name;
          if (!only.has(expected)) drop.push(m);
          return;
        }
        const room = m.userData.enclosure as string | undefined;
        if (room?.startsWith('hall ')) {
          const expected = lod?.upTo ? `${room}/${lod.block ?? ''} ${lod.upTo}` : room;
          if (!only.has(expected)) drop.push(m);
          return;
        }
        if ((m as THREE.InstancedMesh).isInstancedMesh) return;
        // Do not filter by isDense before drape(): terrain draping subdivides large street surfaces above DENSE.
        if (!needQuarters || m.name === 'shop-glow' || m.name === 'inscription') {
          drop.push(m);
        }
      });
      for (const o of drop) o.removeFromParent();
    }
    group.updateMatrixWorld(true);
    await drape(group, (m) => {
      colourLawn(m);
      if (m.name === 'curbs' && m.userData.lod) return put(m, name, fine, this.site.cell, 'sole', false, only);
      const room = m.userData.enclosure;
      if (room?.startsWith('hall ')) return put(m, room, fine, this.site.cell, 'sole', false, only);
      quarter(m, tile).forEach((q) => put(q, `${name} ${squareOf(q, tile)}`, fine, this.site.cell, 'sole', false, only));
    }, things);
    // Drape lifts instances as a group, without calling the mesh callback.
    if (things) group.traverse((o) => {
      const m = o as THREE.InstancedMesh;
      if (m.isInstancedMesh && m.userData.entrance) put(m, m.userData.enclosure, fine, this.site.cell, 'sole', false, only);
    });
    group.updateMatrixWorld(true);
  }

  private async walk({ data, beds, footprints, records }: Open) {
    const [roads, traffic, statues, streets] = await Promise.all([this.loadRoads(beds), ...(['traffic', 'statues', 'streetscape'] as const).map(async (f) => (this.given.files[f] ? JSON.parse(await this.given.files[f].text()) : null))]);
    const clear = furnitureSpace((x, z) => footprints.at(x, z).some((i) => records[i].h >= 1), this.site.clearings);
    const walk = traffic && buildWalkMap(data, traffic, statues ?? [], streets, roads as RoadsDetailLite | null, WALKS, false, clear).parts;
    return { group: new THREE.Group(), extra: {}, walk };
  }
}

/** True if every normal of `m` packs to `[0, 127, 0, 0]` (where weld.ts collapses street normals to a constant). */
function isFlatUpNormal(m: THREE.Mesh): boolean {
  const n = m.geometry.getAttribute('normal');
  if (!n || (n as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) return true;
  const a = n.array;
  if (a instanceof Int8Array && n.itemSize === 4) {
    for (let i = 0; i < a.length; i += 4) if (a[i] !== 0 || a[i + 1] !== 127 || a[i + 2] !== 0 || a[i + 3] !== 0) return false;
    return a.length > 0;
  }
  if (a instanceof Float32Array && n.itemSize === 3) {
    for (let i = 0; i < a.length; i += 3) if (Math.round(a[i] * 127) !== 0 || Math.round(a[i + 1] * 127) !== 127 || Math.round(a[i + 2] * 127) !== 0) return false;
    return a.length > 0;
  }
  return true;
}

/** True if `m`'s normal attribute carries authored front-lock flags in byte 3. */
function hasNormalFlags(m: THREE.Mesh): boolean {
  const n = m.geometry.getAttribute('normal');
  if (!n || !(n.array instanceof Int8Array) || n.itemSize !== 4) return false;
  const a = n.array;
  for (let i = 3; i < a.length; i += 4) if (a[i] >= -1 && a[i] <= 3 && a[i] !== 0) return true;
  return false;
}

/** True if at least one triangle is mathematically guaranteed to survive grid coarsening. */
function hasGuaranteedCoarse(m: THREE.Mesh, cell: number): boolean {
  const pos = m.geometry.getAttribute('position');
  if (!pos || (pos as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) return false;
  const idx = m.geometry.index?.array;
  const p = pos.array;
  const n = Math.floor((idx ? idx.length : pos.count) / 3);
  const thr = cell * 2.5;
  for (let t = 0; t < n; t++) {
    const i0 = (idx ? idx[t * 3] : t * 3) * 3;
    const i1 = (idx ? idx[t * 3 + 1] : t * 3 + 1) * 3;
    const i2 = (idx ? idx[t * 3 + 2] : t * 3 + 2) * 3;
    if (
      Math.max(Math.abs(p[i0] - p[i1]), Math.abs(p[i0 + 1] - p[i1 + 1]), Math.abs(p[i0 + 2] - p[i1 + 2])) >= thr &&
      Math.max(Math.abs(p[i1] - p[i2]), Math.abs(p[i1 + 1] - p[i2 + 1]), Math.abs(p[i1 + 2] - p[i2 + 2])) >= thr &&
      Math.max(Math.abs(p[i2] - p[i0]), Math.abs(p[i2 + 1] - p[i0 + 1]), Math.abs(p[i2 + 2] - p[i0 + 2])) >= thr
    ) return true;
  }
  return false;
}

/** Makes a finished mesh small, and puts its fine shape to those of its piece. */
function put(m: THREE.Mesh, piece: string, fine: Pieces, cell: number, rights: Rights, walls = false, only?: Set<string>): void {
  const entrance = m.userData.entrance as [number, number] | undefined;
  // The enamel names use a fixed glyph atlas. Their UVs never move when a
  // canvas grows. They can travel with the fine shapes of their own square.
  const local = !!entrance || m.name === 'name-plate-letters';
  if ((!local && !isDense(m, m.name === 'front' && walls ? 0 : DENSE)) || m.name === 'shop-glow' || m.name === 'inscription') return;
  const lod = m.userData.lod as Lod | undefined;
  const expectedKey = lod?.upTo ? `${piece}/${lod.block ?? ''} ${lod.upTo}` : piece;
  if (only && !only.has(expectedKey)) return;
  const mat = m.material as THREE.Material;
  if (only && !local && recipesOf(mat).some(([name]) => name === 'letters' || name === 'engraved')) return;
  if (!only) gauge(m);
  if (mat.defines?.USE_UV === undefined && !recipesOf(mat).length && !Object.values(mat).some((v) => (v as THREE.Texture | null)?.isTexture)) m.geometry.deleteAttribute('uv');
  m.updateMatrixWorld(true);
  // Compute the world bounds before shape consumes the prototype arrays.
  const inst = m as THREE.InstancedMesh;
  const bounds = entrance && inst.isInstancedMesh ? new THREE.Box3().setFromObject(inst) : null;
  const task = taskFor(m, 0, cell, rights);
  if (local) task.coarse = null;
  if (task.coarse && walls && !m.userData.lod) {
    task.coarse.walls = true;
    task.coarse.front = m.name === 'front';
    task.coarse.pane = mat.defines?.G_CASEMENT !== undefined;
  }
  // During urgent direct delivery (`first()`), result.coarse is discarded; skip building it whenever
  // result.near is unaffected and coarse is guaranteed non-empty so piece count stays exact.
  const skipCoarse = !!only && !!task.coarse && !task.coarse.pane && !task.coarse.enclosure
    && !(task.coarse.street && isFlatUpNormal(m))
    && !(task.coarse.front && hasNormalFlags(m))
    && (!!task.coarse.street || !!lod?.upTo || (walls && !!m.geometry.getAttribute('aShop')) || hasGuaranteedCoarse(m, task.coarse.cell));
  if (skipCoarse) task.coarse = null;
  const result: Result = shape(task);
  m.userData.shape = result;
  if (lod) m.userData.steps = `${piece}/${lod.block ?? ''}`;
  // what has no twin stays with the page, unless a coarser level of the same block stands in for it
  // letters stay as well: they lie where they do in the picture that comes with them
  if (!result.near) return;
  if (!local && !skipCoarse && !result.coarse?.chunks.length && !lod?.upTo) return;
  if (!local && recipesOf(mat).some(([name]) => name === 'letters' || name === 'engraved')) return;
  const upTo = lod?.upTo ?? Infinity, key = lod?.upTo ? `${m.userData.steps} ${upTo}` : piece;
  const own = fine.get(key) ?? { list: [], error: 0, upTo, around: new THREE.Box3(), entrances: undefined };
  // Store the same square-root paint that detail.ts would pack on arrival.
  // The iron scrolls have many corners but only a few dark metal shades.
  if ((entrance || m.name === 'window-grilles') && (mat as THREE.MeshStandardMaterial).isMeshStandardMaterial && !bounds) {
    packPaint(result.near, result.layout);
  }
  if (entrance) {
    const gates = own.entrances ??= [];
    if (!gates.some(([x, z]) => x === entrance[0] && z === entrance[1])) gates.push(entrance);
    delete m.userData.entrance;
    if (bounds) {
      result.near.copies = { matrix: inst.instanceMatrix.array as Float32Array, color: inst.instanceColor?.array as Float32Array | undefined };
      m.userData.copies = true;
      // The prototype lies at the origin, the display at the station.
      own.around.union(bounds);
    }
  }
  if (!only && !bounds) for (const { box } of result.near.chunks) own.around.union(new THREE.Box3().setFromArray(box).applyMatrix4(m.matrixWorld));
  if (!only) own.error = Math.max(own.error, (result.error ?? upTo) * m.matrixWorld.getMaxScaleOnAxis());
  m.userData.piece = [key, own.list.push(result.near) - 1];
  result.near = null;
  fine.set(key, own);
}

/** `tile`: what reaches over its edge stays with the squares in it, or each neighbour would get a sliver */
const square = (x: number, z: number, tile: Tile | null, side = SQUARE): string => {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return '0 0';
  if (tile) [x, z] = [Math.max(tile[0], Math.min(tile[2] - 1, x)), Math.max(tile[1], Math.min(tile[3] - 1, z))];
  return `${Math.floor(x / side)} ${Math.floor(z / side)}`;
};
const squareOf = (m: THREE.Mesh, tile: Tile | null = null, side = SQUARE): string => {
  m.geometry.computeBoundingBox();
  const box = m.geometry.boundingBox!;
  if (box.isEmpty()) return '0 0';
  if (side < SQUARE && !m.userData.lod) {
    // Sparse meshes (e.g. trim) can span the entire house square. Keep
    // these together instead of extending a dense quarter's fetch bounds
    // to the far end of the neighbouring streets.
    const { min, max } = box.clone().applyMatrix4(m.matrixWorld);
    if (Math.max(max.x - min.x, max.z - min.z) > side * 1.5) return 'wide';
  }
  const c = box.getCenter(new THREE.Vector3()).applyMatrix4(m.matrixWorld);
  return square(c.x, c.z, tile, side);
};

/**
 * Splits a triangle mesh by a per-triangle bucket key. Handles indexed and
 * non-indexed geometry, drawRange, interleaved attributes, non-finite coords,
 * and arbitrary bucket counts; leaves multi-material, grouped, or morph meshes
 * intact so nothing is lost or doubled.
 */
function splitTriangles(
  m: THREE.Mesh,
  bucket: (v0: number, wx: number, wz: number) => string,
  fallback: () => string,
  releaseInput: boolean,
): Array<[THREE.Mesh, string]> {
  const { geometry: g } = m;
  const pos = g.getAttribute('position') as THREE.BufferAttribute | THREE.InterleavedBufferAttribute | undefined;
  if (!pos || Array.isArray(m.material) || g.groups.length || Object.keys(g.morphAttributes).length) {
    return [[m, fallback()]];
  }
  const idx = g.index?.array;
  const totalVerts = idx ? idx.length : pos.count;
  const start = Math.max(0, Math.min(totalVerts, g.drawRange.start));
  const end = Math.max(start, Math.min(totalVerts, g.drawRange.count === Infinity ? totalVerts : start + g.drawRange.count));
  const n = Math.floor((end - start) / 3);
  if (n < 2) return [[m, fallback()]];

  const e = m.matrixWorld.elements;
  const posInterleaved = !!(pos as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute;
  const plainPos = !idx && start === 0 && !posInterleaved && pos.itemSize === 3;
  const p = pos.array;
  const cells = new Map<string, number>();
  const keys: string[] = [];
  const counts: number[] = [];
  const tag = new Uint32Array(n);
  for (let t = 0; t < n; t++) {
    let v0: number, x: number, y: number, z: number;
    if (plainPos) {
      v0 = t * 3;
      const i = t * 9;
      x = (p[i] + p[i + 3] + p[i + 6]) / 3;
      y = (p[i + 1] + p[i + 4] + p[i + 7]) / 3;
      z = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
    } else {
      const k = start + t * 3;
      v0 = idx ? idx[k] : k;
      const v1 = idx ? idx[k + 1] : k + 1;
      const v2 = idx ? idx[k + 2] : k + 2;
      x = (pos.getX(v0) + pos.getX(v1) + pos.getX(v2)) / 3;
      y = (pos.getY(v0) + pos.getY(v1) + pos.getY(v2)) / 3;
      z = (pos.getZ(v0) + pos.getZ(v1) + pos.getZ(v2)) / 3;
    }
    const wx = e[0] * x + e[4] * y + e[8] * z + e[12];
    const wz = e[2] * x + e[6] * y + e[10] * z + e[14];
    const key = bucket(v0, wx, wz);
    let id = cells.get(key);
    if (id === undefined) {
      id = counts.length;
      cells.set(key, id);
      keys.push(key);
      counts.push(0);
    }
    tag[t] = id;
    counts[id]++;
  }
  if (counts.length < 2) {
    free(tag);
    return [[m, keys[0] ?? fallback()]];
  }
  const attrs = Object.entries(g.attributes) as Array<[string, THREE.BufferAttribute | THREE.InterleavedBufferAttribute]>;
  const geos = counts.map(() => new THREE.BufferGeometry());
  const fullPlain = !idx && start === 0 && end === pos.count && pos.count === n * 3;
  for (const [name, a] of attrs) {
    const inter = (a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute;
    const from = inter ? (a as THREE.InterleavedBufferAttribute).data.array : a.array;
    const Ctor = from.constructor as new (k: number) => THREE.TypedArray;
    const item = a.itemSize;
    const s = item * 3;
    const outs = counts.map((c) => new Ctor(c * s));
    const curs = new Int32Array(counts.length);
    if (fullPlain && !inter) {
      for (let t = 0; t < n; t++) {
        const id = tag[t], dst = outs[id];
        let o = curs[id];
        for (let i = t * s, stop = i + s; i < stop; i++) dst[o++] = from[i];
        curs[id] = o;
      }
    } else {
      const stride = inter ? (a as THREE.InterleavedBufferAttribute).data.stride : item;
      const offset = inter ? (a as THREE.InterleavedBufferAttribute).offset : 0;
      for (let t = 0; t < n; t++) {
        const id = tag[t], dst = outs[id];
        let o = curs[id];
        const base = start + t * 3;
        for (let c = 0; c < 3; c++) {
          const v = idx ? idx[base + c] : base + c;
          const src = v * stride + offset;
          for (let k = 0; k < item; k++) dst[o++] = from[src + k];
        }
        curs[id] = o;
      }
    }
    for (let id = 0; id < counts.length; id++) geos[id].setAttribute(name, new THREE.BufferAttribute(outs[id], item, a.normalized));
  }
  free(tag);
  const parts = geos.map((part, id): [THREE.Mesh, string] => {
    const mesh = m.clone(false);
    mesh.geometry = part;
    mesh.userData = { ...m.userData };
    m.parent?.add(mesh);
    mesh.updateMatrixWorld(true);
    return [mesh, keys[id]];
  });
  if (releaseInput && fullPlain) {
    for (const [, a] of attrs) if (!(a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute) free(a.array);
  }
  m.removeFromParent();
  return parts;
}

/** corners above which a wide mesh is cut */
const WIDE = 20000;
/** Cuts a wide mesh along the squares, triangle by triangle (or by whole building when `byBuilding` is given). */
export function quarterBy(m: THREE.Mesh, tile: Tile | null = null, side = SQUARE, wide = WIDE, byBuilding?: Map<number, string>): Array<[THREE.Mesh, string]> {
  const { geometry: g } = m;
  const verts = g.index ? g.index.count : (g.getAttribute('position')?.count ?? 0);
  if (verts <= (m.userData.lod ? 0 : wide)) return [[m, squareOf(m, tile, side)]];
  const bldAttr = byBuilding ? g.getAttribute('aBld') : undefined;
  return splitTriangles(
    m,
    (v0, wx, wz) => {
      const bld = bldAttr ? bldAttr.getX(v0) - 1 : -1;
      const key = bld >= 0 ? byBuilding!.get(bld) : undefined;
      return key ?? square(wx, wz, tile, side);
    },
    () => squareOf(m, tile, side),
    true,
  );
}
function quarter(m: THREE.Mesh, tile: Tile | null = null, side = SQUARE, wide = WIDE): THREE.Mesh[] {
  return quarterBy(m, tile, side, wide).map(([mesh]) => mesh);
}

/** Splits a wide landmark mesh across an nx x nz grid over its world bounds so far wings switch to coarse independently. */
export function splitLandmark(m: THREE.Mesh, box: THREE.Box3, nx: number, nz: number): Array<[THREE.Mesh, string]> {
  const spanX = box.max.x - box.min.x, spanZ = box.max.z - box.min.z;
  const sx = Number.isFinite(spanX) && spanX > 1 ? nx / spanX : 0;
  const sz = Number.isFinite(spanZ) && spanZ > 1 ? nz / spanZ : 0;
  return splitTriangles(
    m,
    (_v0, wx, wz) => {
      const ix = Number.isFinite(wx) ? Math.max(0, Math.min(nx - 1, Math.floor((wx - box.min.x) * sx))) : 0;
      const iz = Number.isFinite(wz) ? Math.max(0, Math.min(nz - 1, Math.floor((wz - box.min.z) * sz))) : 0;
      return `${ix} ${iz}`;
    },
    () => '0 0',
    false,
  );
}
