import type { TypedArray } from 'three';
import { crate, uncrate } from '../render/crate';
import type { Result } from '../render/weld';
import type { Area } from '../render/detail';
import type { Builders } from './builders';
import { shows, type Section } from './sections';
import { EVERYWHERE } from './shipped';
import { fetchKept } from './store';
import { thin } from './thin';
import { strides, type Built } from './works';

/** Behind ?bake, for scripts/bake_parts.mjs: no picture is drawn. Parts are built one by one as it asks for them, and it gets them small enough for the way over the net. */

/** metres that places may be off by half: a coarse shape leaves out far more */
const PLACE = 1 / 512, PICTURE = 1 / 8192;

/** Pictures that repeat many times over have large numbers; 0 for those that are no places in a picture at all. */
function pictureStep(a: Float32Array): number {
  let most = 0;
  for (const v of a) most = Math.max(most, Math.abs(v));
  return most < 4000 ? Math.max(PICTURE, 2 ** (Math.ceil(Math.log2(most || 1)) - 20)) : 0;
}

/** the places and picture places of a part that may be rounded; a mesh that is drawn enlarged gets finer steps */
function stepsOf({ parcel }: Built): Map<TypedArray, { step: number; size: number }> {
  const steps = new Map<TypedArray, { step: number; size: number }>();
  const note = (a: TypedArray | undefined, name: string, size: number, large: number) => {
    if (!(a instanceof Float32Array)) return;
    const step = name === 'position' ? PLACE / 2 ** Math.max(0, Math.ceil(Math.log2(large))) : name === 'uv' ? pictureStep(a) : 0;
    if (step) steps.set(a, { step: Math.min(step, steps.get(a)?.step ?? step), size });
  };
  for (const m of parcel.meshes) {
    if (m.instances) continue;
    const e = m.matrix, large = Math.max(Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10]));
    const shape = m.userData.shape as Result | undefined;
    for (const { name, size, stride, at } of shape?.layout ?? []) if (stride === size) for (const w of [shape!.near, shape!.coarse]) note(w?.arrays[at], name, size, large);
    const g = parcel.geometries[m.geometry];
    if (g) for (const [name, a] of Object.entries(g.attributes)) note(a.array, name, a.size, large);
  }
  for (const m of parcel.meshes) {
    const g = parcel.geometries[m.geometry];
    // the matrices of its copies are not looked at
    if (m.instances && g) for (const a of Object.values(g.attributes)) steps.delete(a.array);
  }
  return steps;
}

/** `clear`: how far the start picture may open while a part is missing, in metres up the screen; `area`: what the opening view shows in a window so many times as wide as it is high */
export function bake(builders: Builders, list: Section[], mark: string, clear: (s: Section) => number, area: (wide: number) => Area): void {
  /** What the opening view shows in such windows: the parts, and how far it could open without them. What is not tied to a place is needed first. */
  const seen = (wides: number[]): Array<[id: string, clear: number]> => {
    const areas = wides.map(area), always = ({ work }: Section) => EVERYWHERE.includes(work.id);
    return list.filter((s) => always(s) || areas.some((a) => shows(a, s))).map((s): [string, number] => [s.work.id, always(s) ? -1 : clear(s)]).sort((a, b) => a[1] - b[1]);
  };
  /** Builds a part. What the storage would not take of it. */
  const make = async (id: string): Promise<string[]> => {
    const { built, kept } = builders.build(list.find((s) => s.work.id === id)!.work, () => 0);
    await built;
    return Object.keys((await kept).blobs);
  };
  const read = async (key: string, part: boolean): Promise<string> => {
    let bytes = await fetchKept(`${mark}/${key}`);
    if (!bytes) throw new Error(`${key} was not kept`);
    if (part) {
      const built = await uncrate<Built>(bytes);
      await thin(built, list.find((s) => s.work.id === key)!.work.kind);
      bytes = (await crate(built, strides(built), stepsOf(built), true)).buffer as ArrayBuffer;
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
