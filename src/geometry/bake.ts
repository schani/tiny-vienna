import type { TypedArray } from 'three';
import { crate, uncrate } from '../render/crate';
import { packPaint } from '../render/tints';
import { shortNormals, type Result } from '../render/weld';
import type { Area } from '../render/detail';
import type { Builders } from './builders';
import { shows, type Section } from './sections';
import { EVERYWHERE } from './shipped';
import { fetchKept } from './store';
import { thin } from './thin';
import type { Built, Work } from './works';
import { strides } from './drawers';

/** Behind ?bake, for scripts/bake_parts.mjs: no picture is drawn. Parts are built one by one as it asks for them, and it gets them small enough for the way over the net. */

/** metres that places may be off by half: fine/ground keep 2 mm, coarse overview twins (simplified to 120 mm) use 8 mm */
const PLACE = 1 / 512, COARSE_PLACE = 1 / 128, PICTURE = 1 / 8192, COARSE_PICTURE = 1 / 1024, NORMAL = 1 / 127;

/** Pictures that repeat many times over have large numbers; 0 for those that are no places in a picture at all. */
function pictureStep(a: Float32Array, base: number): number {
  let most = 0;
  for (const v of a) most = Math.max(most, Math.abs(v));
  return most < 4000 ? Math.max(base, 2 ** (Math.ceil(Math.log2(most || 1)) - 20)) : 0;
}

const matScale = (e: ArrayLike<number>, o = 0): number => Math.max(Math.hypot(e[o], e[o + 1], e[o + 2]), Math.hypot(e[o + 4], e[o + 5], e[o + 6]), Math.hypot(e[o + 8], e[o + 9], e[o + 10]));

/** the places, normals and picture places of a part that may be rounded; a mesh that is drawn enlarged gets finer steps */
function stepsOf({ parcel }: Built, kind: Work['kind']): Map<TypedArray, { step: number; size: number }> {
  const steps = new Map<TypedArray, { step: number; size: number }>();
  const coarseOk = kind === 'houses' || kind === 'landmark';
  const note = (a: TypedArray | undefined, name: string, size: number, large: number, coarse = false) => {
    if (!(a instanceof Float32Array)) return;
    const placeBase = coarse && coarseOk ? COARSE_PLACE : PLACE;
    const picBase = coarse && coarseOk ? COARSE_PICTURE : PICTURE;
    const step = name === 'position' ? placeBase / 2 ** Math.max(0, Math.ceil(Math.log2(large || 1))) : name === 'normal' && size === 3 ? NORMAL : name === 'uv' ? pictureStep(a, picBase) : 0;
    if (step) steps.set(a, { step: Math.min(step, steps.get(a)?.step ?? step), size });
  };
  for (const m of parcel.meshes) {
    let large = matScale(m.matrix);
    if (m.instances) {
      let instMax = 0;
      const im = m.instances.matrix;
      for (let i = 0; i < m.instances.count; i++) instMax = Math.max(instMax, matScale(im, i * 16));
      large *= instMax || 1;
    }
    const shape = m.userData.shape as Result | undefined;
    for (const { name, size, stride, at } of shape?.layout ?? []) if (stride === size) {
      note(shape!.near?.arrays[at], name, size, large, false);
      note(shape!.coarse?.arrays[at], name, size, large, true);
    }
    const geos = [m.geometry, ...(m.twins ? [m.twins.near, m.twins.far, m.twins.mid, ...(m.twins.walk === undefined ? [] : [m.twins.walk])] : [])];
    for (const gi of geos) {
      const g = parcel.geometries[gi];
      if (g) for (const [name, a] of Object.entries(g.attributes)) note(a.array, name, a.size, large, false);
    }
  }
  return steps;
}

/** Row-XOR strides for the walk map rasters so outer deflate compresses them better without double-deflation. */
function xorsOf({ walk }: Built): Map<TypedArray, number> | undefined {
  if (!walk) return undefined;
  const w = Math.ceil((walk.x1 - walk.x0) / 0.5);
  return new Map<TypedArray, number>([[walk.cells, w], [walk.heights, w], [walk.surf, w]]);
}

/** Popular walking areas outside the default aerial opening view (Volksgarten/rose garden, Ring/Rathaus/Burgtheater/Parlament, Minoritenplatz/Freyung), shipped after aerial parts when room remains in MOST. */
const WALK_PLACES: Array<[x: number, z: number, radius: number]> = [
  [-688.94, -255.4, 260],
  [-780, -390, 210],
  [-360, -450, 150],
];
/** Sentinel `clear` value for non-aerial walking-destination parts in `seen()` (must match EXTRA in scripts/bake_parts.mjs). */
const EXTRA = 1e6;

/** `clear`: how far the start picture may open while a part is missing, in metres up the screen; `area`: what the opening view shows in a window so many times as wide as it is high */
export function bake(builders: Builders, list: Section[], mark: string, clear: (s: Section) => number, area: (wide: number) => Area): void {
  /** What the opening view shows in such windows, plus popular walking areas outside it (tagged with EXTRA so aerial opening never fetches them early). */
  const seen = (wides: number[]): Array<[id: string, clear: number]> => {
    const areas = wides.map(area), always = ({ work }: Section) => EVERYWHERE.includes(work.id);
    const inAerial = (s: Section) => always(s) || areas.some((a) => shows(a, s));
    const walkAreas = WALK_PLACES.map(([cx, cz, rad]): Area => (px, pz, r) => Math.hypot(px - cx, pz - cz) < rad + r);
    const inWalk = (s: Section) => walkAreas.some((a) => shows(a, s));
    return list
      .filter((s) => inAerial(s) || inWalk(s))
      .map((s): [string, number] => [s.work.id, always(s) ? -1 : inAerial(s) ? clear(s) : EXTRA])
      .sort((a, b) => a[1] - b[1]);
  };
  /** Builds a part. What the storage would not take of it. */
  const make = async (id: string): Promise<string[]> => {
    const { built, kept } = builders.build(list.find((s) => s.work.id === id)!.work, () => 0);
    await built;
    return Object.keys((await kept).blobs);
  };
  // Keep fine furniture in its own crates. Building it again just for
  // street squares used to construct every underground room as well.
  const files = new Map<string, ArrayBuffer>();
  const read = async (key: string, part: boolean): Promise<string> => {
    let bytes = files.get(key) ?? await fetchKept(`${mark}/${key}`);
    if (!bytes) throw new Error(`${key} was not kept`);
    if (part) {
      const kind = list.find((s) => s.work.id === key)!.work.kind;
      const built = await uncrate<Built>(bytes);
      if (kind === 'furniture') {
        // The renderer already converts these normals on arrival.
        for (const { attributes: { normal } } of built.parcel.geometries) {
          if (normal?.size === 3 && normal.array instanceof Float32Array) {
            normal.array = shortNormals(normal.array);
            normal.size = 4;
            normal.normalized = true;
          }
        }
        const keys = [...built.pieces.map(p => p.key), ...built.parcel.textures.filter(t => t.whole).map(t => 'picture ' + t.mark)];
        built.files = {};
        for (const name of new Set(keys)) {
          const data = await fetchKept(`${mark}/${name.startsWith('picture ') ? '' : key + '/'}${name}`);
          if (!data) throw new Error('Missing furniture piece ' + name);
          const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
          const file = Array.from(digest.slice(0, 10), n => n.toString(16).padStart(2, '0')).join('') + '.bin.gz';
          built.files[name] = file;
          files.set(file, data);
        }
      }
      await thin(built, kind);
      // Pack after thinning, which needs the original linear colours.
      if (kind === 'furniture') for (const m of built.parcel.meshes) {
        const shape = m.userData.shape as Result | undefined;
        if (!shape || m.instances || m.userData.moves || matScale(m.matrix) > 2 || typeof m.material !== 'number') continue;
        if (built.parcel.materials[m.material].type !== 'MeshStandardMaterial') continue;
        if (shape.near) packPaint(shape.near, shape.layout);
        if (shape.coarse) packPaint(shape.coarse, shape.layout);
      }
      bytes = (await crate(built, strides(built), stepsOf(built, kind), true, xorsOf(built))).buffer as ArrayBuffer;
    } else if (!files.delete(key)) {
      // unwrap inner level-6 deflate so bake_parts compresses once at level 9 and workers skip redundant DecompressionStreams
      const pixels = await uncrate<TypedArray>(bytes);
      bytes = (await crate(pixels, new Map(), undefined, true)).buffer as ArrayBuffer;
    }
    const url = await new Promise<string>((go) => {
      const f = new FileReader();
      f.onload = () => go(f.result as string);
      f.readAsDataURL(new Blob([bytes!]));
    });
    return url.slice(url.indexOf(',') + 1);
  };
  Object.assign(window, { __bake: { build: __BUILD__, mark, seen, make, read } });
}
