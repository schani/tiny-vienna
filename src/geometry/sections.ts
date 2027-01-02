import * as THREE from 'three';
import { nearEntrance } from './stationRange';
import { bringFine } from './shipped';
import { breath, due } from '../render/breath';
import type { Area } from '../render/detail';
import { free } from '../render/free';
import type { BuildingRecord } from '../types';
import { resolveRoofColor, resolveWallColor } from '../palette';
import earcut from 'earcut';
import type { Builders, Kept } from './builders';
import type { Box } from './cover';
import { SQUARE } from './houseWorks';
import { unpack, unpackOnFoot } from './parcel';
import type { Picture } from '../render/pictures';
import { MIDDLE } from '../outline';
import type { RoadsDetail } from './streets';
import { buildingBase } from './terrain';
import type { Built, Fine, PieceNote, Work } from './works';

/**
 * The parts the city is built in: squares of houses, landmarks, and the ground. What is in view is built first; plain blocks stand
 * where a part is still to come. Of finished parts the page holds the coarse shapes all the time, and the fine ones of the pieces
 * around the view.
 */
export interface Section {
  work: Work;
  /** where it stands, and its radius */
  x: number;
  z: number;
  reach: number;
  /** its houses, by number */
  records: number[];
  /** x, z, radius and height of what is in it: much of a circle around all of it is empty */
  spots?: Array<[x: number, z: number, r: number, top: number]>;
}
/** whether an area shows something of a part */
type Place = Pick<Section, 'x' | 'z' | 'reach' | 'spots'>;
export const shows = (area: Area, { spots, x, z, reach }: Place): boolean => (spots ? spots.some((s) => area(...s)) : area(x, z, reach));

/** where a part stands; of a large one only a corner may be close */
export const placesOf = (s: Section): Spot[] => s.spots ?? [[s.x, s.z, s.reach, 0]];

/** houses above which a square is cut into four: less is built for a view that only shows its corner */
const CROWDED = 80;
/** inner-city houses (with full authored fronts and shops) above which a 256 m square or 128 m quarter is cut further so live arrival stays under 1 s */
const CROWDED_INNER = 16, CROWDED_QUARTER = 10;
/** Squares of houses, by the middle of each house. */
export function squares(records: BuildingRecord[], skip: Set<number>): Section[] {
  const wanted = records.flatMap((_, i) => (skip.has(i) ? [] : [i])), at = records.map(middle);
  const sort = (list: number[], side: number): Array<[string, number[]]> => {
    const of = new Map<string, number[]>();
    for (const i of list) {
      const key = `${Math.floor(at[i][0] / side)} ${Math.floor(at[i][1] / side)}`, own = of.get(key);
      if (own) own.push(i);
      else of.set(key, [i]);
    }
    return [...of];
  };
  const innerCount = (list: number[]): number => list.reduce((n, i) => n + (records[i].id.startsWith('context-') ? 0 : 1), 0);
  return sort(wanted, SQUARE)
    .flatMap(([key, list]): Array<readonly [string, number[]]> => {
      if (list.length <= CROWDED && innerCount(list) <= CROWDED_INNER) return [[key, list] as const];
      return sort(list, SQUARE / 2).flatMap(([part, few]) =>
        innerCount(few) > CROWDED_QUARTER
          ? sort(few, SQUARE / 4).map(([sub, tiny]) => [`${key} / ${part} / ${sub}`, tiny] as const)
          : [[`${key} / ${part}`, few] as const],
      );
    })
    .map(([key, list]) => {
      const points = list.flatMap((i) => records[i].outer);
      return { work: { kind: 'houses', id: `houses ${key}`, records: list, box: boxOf(points) }, records: list, ...round(points), spots: list.map((i) => spotAt(records[i], 0)) };
    });
}

/** metres along the sides of the tiles the streets are laid in: whole squares */
const TILE = 2 * SQUARE;
/** surfaces above which a 512 m street tile is cut into 256 m quarters so live street arrival stays under 1 s */
const CROWDED_GROUND = 1500;
/** and of the cells that tell which part of a tile has streets */
const CELL = TILE / 8;
export type Spot = NonNullable<Section['spots']>[number];
/** notes the cells that a ring goes through */
function cellsAlong(ring: number[], cells: Set<string>): void {
  for (let i = 0; i < ring.length; i += 2) {
    const [ax, az, bx, bz] = [ring[i], ring[i + 1], ring[(i + 2) % ring.length], ring[(i + 3) % ring.length]], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(bz - az)) / CELL);
    for (let k = 0; k <= n; k++) cells.add(`${Math.floor((ax + ((bx - ax) * k) / (n || 1)) / CELL)} ${Math.floor((az + ((bz - az) * k) / (n || 1)) / CELL)}`);
  }
}
const spotOf = (cell: string, more: number, top: number): Spot => {
  const [i, j] = cell.split(' ').map(Number);
  return [(i + 0.5) * CELL, (j + 0.5) * CELL, CELL * Math.SQRT1_2 + more, top];
};
/** a house; `more` for what a landmark has around it and on its roof */
const spotAt = (b: BuildingRecord, more: number): Spot => {
  const { x, z, reach } = round(b.outer);
  return [x, z, reach + more, b.h + 12 + more];
};

/** The base of the map, then the streets tile by tile. */
export function grounds(roads: RoadsDetail | null): Section[] {
  const { x, z, r } = MIDDLE, used = new Map<string, { cells: Set<string>; surfs: number; rings: Array<[number, number, number[]]> }>();
  for (const [, , , , ring] of roads?.surfaces ?? []) {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (let i = 0; i < ring.length; i += 2) {
      const px = ring[i], pz = ring[i + 1];
      if (px < x0) x0 = px;
      if (px > x1) x1 = px;
      if (pz < z0) z0 = pz;
      if (pz > z1) z1 = pz;
    }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const key = `${Math.floor(cx / TILE)} ${Math.floor(cz / TILE)}`;
    let entry = used.get(key);
    if (!entry) used.set(key, (entry = { cells: new Set(), surfs: 0, rings: [] }));
    entry.surfs++;
    entry.rings.push([cx, cz, ring]);
    cellsAlong(ring, entry.cells);
  }
  const tiles: Section[] = [];
  const walls = roads?.walls ?? [];
  for (const [key, { cells, surfs, rings }] of used) {
    const [tx, tz] = key.split(' ').map(Number);
    if (surfs > CROWDED_GROUND) {
      const subs = new Map<string, Set<string>>();
      for (const [cx, cz, ring] of rings) {
        const qx = Math.max(tx * 2, Math.min(tx * 2 + 1, Math.floor(cx / SQUARE)));
        const qz = Math.max(tz * 2, Math.min(tz * 2 + 1, Math.floor(cz / SQUARE)));
        const qk = `${qx} ${qz}`;
        let sub = subs.get(qk);
        if (!sub) subs.set(qk, (sub = new Set()));
        cellsAlong(ring, sub);
      }
      for (let i = 0; i < walls.length; i += 7) {
        const mx = (walls[i] + walls[i + 2]) / 2, mz = (walls[i + 1] + walls[i + 3]) / 2;
        if (Math.floor(mx / TILE) !== tx || Math.floor(mz / TILE) !== tz) continue;
        const qk = `${Math.floor(mx / SQUARE)} ${Math.floor(mz / SQUARE)}`;
        if (!subs.has(qk)) subs.set(qk, new Set([`${Math.floor(mx / CELL)} ${Math.floor(mz / CELL)}`]));
      }
      for (const [qk, sub] of subs) {
        const [qx, qz] = qk.split(' ').map(Number);
        const [x0, z0] = [qx * SQUARE, qz * SQUARE];
        tiles.push({ work: { kind: 'ground', id: `ground ${key} / ${qk}`, tile: [x0, z0, x0 + SQUARE, z0 + SQUARE] }, x: x0 + SQUARE / 2, z: z0 + SQUARE / 2, reach: SQUARE * Math.SQRT1_2, records: [], spots: [...sub].map((c) => spotOf(c, 0, 0)) });
      }
    } else {
      const [x0, z0] = [tx * TILE, tz * TILE];
      tiles.push({ work: { kind: 'ground', id: `ground ${key}`, tile: [x0, z0, x0 + TILE, z0 + TILE] }, x: x0 + TILE / 2, z: z0 + TILE / 2, reach: TILE * Math.SQRT1_2, records: [], spots: [...cells].map((c) => spotOf(c, 0, 0)) });
    }
  }
  return [{ work: { kind: 'ground', id: 'ground', tile: null }, x, z, reach: r, records: [] }, ...tiles];
}

const middle = (b: BuildingRecord) => [0, 1].map((k) => b.outer.reduce((s, p) => s + p[k], 0) / b.outer.length);
function boxOf(points: Array<[number, number]>): Box {
  const box: Box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, z] of points) box.splice(0, 4, Math.min(box[0], x), Math.min(box[1], z), Math.max(box[2], x), Math.max(box[3], z));
  return box;
}
function round(points: Array<[number, number]>): { x: number; z: number; reach: number } {
  const [x0, z0, x1, z1] = boxOf(points);
  const [x, z] = [(x0 + x1) / 2, (z0 + z1) / 2];
  return { x, z, reach: points.reduce((r, p) => Math.max(r, Math.hypot(p[0] - x, p[1] - z)), 0) };
}

/** What the sections ask of the page. */
export interface FurnishItem { piece: string; fine: Fine; seen: () => boolean }
export interface Host {
  /** puts a part in its place */
  land: (section: Section, built: Built, group: THREE.Group, materials: THREE.Material[]) => void;
  furnish: (batch: FurnishItem[]) => Promise<void>;
  /** gives a picture other pixels, those of its small copy or all of them */
  hang: (picture: Picture, pixels: Uint8Array, small: boolean, seen: () => boolean) => Promise<void>;
  strip: (piece: string) => void;
  /** the view, and where it is heading */
  views: () => View[];
}
/** `near`: fine shapes are shown there; `area`: what is seen; `far`: further line-of-sight area for house/landmark coarse shells; `pixel`: its width in metres; `skip`: sections whose fine shapes another renderer replaces; `ahead`: forward unit vector in XZ for skyline ordering */
export interface View { x: number; z: number; near: boolean; area: Area; far?: Area; /** radius of a circular walking view */ radius?: number; pixel: number; /** the same for pictures at a place `far` metres away, of which more shows than of shapes */ dot: (far: number) => number; skip?: (section: Section) => boolean; ahead?: [number, number] }

/** Whether a view requires section `s` to stand (houses & landmarks use `v.far` when present; street tiles stay in `v.area`). */
const wantsSection = (v: View, s: Section): boolean =>
  shows(v.area, s) || (!!v.far && (s.work.kind === 'houses' || s.work.kind === 'landmark') && shows(v.far, s));

/** Fine shapes for parts that came with the site are built after all that is in view, and before the rest of the city; first of them those within so many metres of its middle, where a walk would begin. */
const LATER = 2500, HERE = 70, SOON = 1900;

/** Whoever zooms out often comes back to the same place: only after so many milliseconds without need are fine shapes let go of while none are shown at all. */
const RETURN = 20000;
/** Ready fine pieces share one upload turn and repaint up to this many bytes (still paced per frame by Courier). */
const BATCH = 64e6;

type State = 'away' | 'coming' | 'here' | 'lost';
interface Piece { key: string; section: Section; note: PieceNote; x: number; z: number; r: number; /** its quarters: a circle around all of it reaches far into the neighbours */ spots: Spot[]; state: State; blob: Blob | null; /** once it lies in the storage */ kept: boolean; /** when it was last wanted */ last: number; lastAt: number }

/** horizontal distance from (x, z) to the nearest edge of a piece's bounds */
const edgeOf = (p: Piece, x: number, z: number): number => {
  const [x0, z0, x1, z1] = p.note.box;
  return Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1));
};

/** whether a view shows the fine shapes of a piece */
const needs = (v: View, p: Piece): boolean => {
  if (!v.near || v.pixel > p.note.upTo || v.skip?.(p.section)) return false;
  if (p.note.entrances) return nearEntrance(v, p.note.entrances);
  if (v.radius === undefined) return p.spots.some((s) => v.area(...s));
  // On foot the entire prefetch area is a disc. Test the closest point of
  // the actual bounds, avoiding the extra lobes around long, narrow parts.
  return edgeOf(p, v.x, v.z) < v.radius;
};

export class Sections {
  private readonly pieces: Piece[] = [];
  private readonly files = new Map<string, string>();
  get retainedFiles(): ReadonlySet<string> | undefined {
    const retain = this.builders.shipment?.retain;
    return this.files.size && retain ? new Set([...retain, ...this.files.values()]) : undefined;
  }
  private held = 0;
  private clock = 0;
  /** what has come and waits for its place in the city */
  private readonly landing: Array<{ order: () => number; land: () => void | Promise<void>; done: () => void; fail: (e: unknown) => void; fine?: { p: Piece; fine: Fine } }> = [];
  private busy = false;
  private left: number;
  /** parts that could not be built: blocks stand there for good */
  private readonly failed = new Set<Section>();
  /** resolves when all parts stand */
  readonly complete: Promise<void>;
  /** and when all are put away: true if the storage took everything */
  stored: Promise<boolean> = Promise.resolve(false);
  private finished!: () => void;
  private readonly arrived = new Set<Section>();

  constructor(private readonly builders: Builders, readonly list: Section[], private readonly host: Host, /** bytes of fine shapes to hold at most, if the view does not need more */ private readonly budget: number) {
    this.left = list.length;
    this.complete = new Promise((done) => (this.finished = done));
  }

  /** `open`: the page can take the parts; `done`: another one stands */
  start(open: Promise<void>, done: (section: Section) => void): void {
    let pictures!: () => void;
    const drawn = new Promise<void>((go) => (pictures = go));
    const stored: Array<Promise<Kept>> = [];
    for (const section of this.list) {
      const { built, kept } = this.builders.build(
        section.work,
        () => this.order(section),
        () => {
          const views = this.host.views(), v0 = views[0];
          if (v0.near) {
            let minEdge = Infinity, inFront = false;
            for (const p of this.pieces) {
              if (p.section !== section || p.kept || p.state !== 'away' || v0.skip?.(section)) continue;
              const e = edgeOf(p, v0.x, v0.z);
              if (e < minEdge) minEdge = e;
              if (needs(v0, p)) inFront = true;
            }
            const nonHouse = section.work.kind === 'ground' || section.work.kind === 'shops' || section.work.kind === 'furniture';
            if (minEdge <= 30) {
              return (nonHouse ? -500 : -600) + (inFront ? 0 : nonHouse ? 20 : 40) + minEdge;
            }
            if (minEdge < Infinity) {
              return (inFront ? (nonHouse ? -100 : -200) : 200) + minEdge + (nonHouse && !inFront ? 20 : 0);
            }
          }
          return this.order(section) + (v0.near ? 0 : this.away(section) < HERE ? SOON : LATER);
        },
      );
      const shared = section.work.kind === 'shops';
      stored.push(kept);
      void built.then(async (b) => {
        await open;
        // the houses show the pictures that come with the shops
        if (section.work.kind === 'houses') await drawn;
        await this.put(() => this.landOrder(section), async () => {
          const { group, materials, pictures } = document.body.classList.contains('on-foot') ? await unpackOnFoot(b.parcel) : unpack(b.parcel);
          for (const p of pictures) this.walls.set(p, [...(this.walls.get(p) ?? []), section]);
          if (b.files) for (const [key, file] of Object.entries(b.files)) this.files.set(key, file);
          for (const note of b.pieces) {
            const [x0, z0, x1, z1] = note.box;
            const [w, d] = [(x1 - x0) / 4, (z1 - z0) / 4], r = Math.hypot(w, d);
            this.pieces.push({ key: note.key, section, note, x: (x0 + x1) / 2, z: (z0 + z1) / 2, r: 2 * r, spots: [1, 3].flatMap((i) => [1, 3].map((j): Spot => [x0 + i * w, z0 + j * d, r, note.top])), state: 'away', blob: null, kept: false, last: 0, lastAt: 0 });
          }
          this.host.land(section, b, group, materials);
        });
        this.arrived.add(section);
        if (shared) pictures();
        void kept.then(({ blobs, pieces }) => {
          for (const p of this.pieces) {
            if (p.section !== section) continue;
            [p.blob, p.kept] = [blobs[p.key] ?? null, true];
            // meshes built in another browser must be the same ones
            if (pieces && !pieces.some((q) => q.key === p.key && q.count === p.note.count)) {
              console.warn(`${p.key} differs from what came with the site`);
              p.state = 'lost';
            }
          }
          for (const [p, [first]] of this.walls) if (first === section) [p.blob, p.kept] = [blobs[`picture ${p.mark}`] ?? null, true];
        });
        done(section);
        if (!--this.left) this.finished();
      }).catch((e) => {
        console.error(`${section.work.id}:`, e);
        this.failed.add(section);
        // the houses must not wait for its pictures
        if (section.work.kind === 'shops') pictures();
        if (!--this.left) this.finished();
      });
    }
    this.stored = Promise.all([this.complete, ...stored]).then(([, ...rest]) => {
      this.builders.dismiss();
      return !this.failed.size && rest.every(({ blobs }) => !Object.keys(blobs).length);
    });
  }

  /** Lands one after the other, what is needed most first. */
  private put(order: () => number, land: () => void | Promise<void>): Promise<void> {
    return new Promise((done, fail) => {
      this.landing.push({ order, land, done, fail });
      if (!this.busy) void this.work();
    });
  }
  private async work(): Promise<void> {
    this.busy = true;
    // others may be about to come
    await breath();
    while (this.landing.length) {
      if (due()) await breath();
      const orders = this.landing.map((l) => l.order());
      const [first] = this.landing.splice(orders.indexOf(Math.min(...orders)), 1);
      if (!first.fine) {
        try {
          await first.land();
          first.done();
        } catch (e) {
          first.fail(e);
        }
        continue;
      }
      const views = this.host.views(), v0 = views[0];
      const firstSeen = needs(v0, first.fine.p);
      const firstClose = edgeOf(first.fine.p, v0.x, v0.z) <= 30;
      // Do not hold a piece at arm's length behind a 64 MB batch of distant uploads.
      const limit = firstClose ? 12e6 : v0.near ? 16e6 : BATCH;
      const group = [first];
      let bytes = first.fine.p.note.bytes;
      while (bytes < limit) {
        let best = -1, bestOrder = Infinity;
        for (let i = 0; i < this.landing.length; i++) {
          const item = this.landing[i];
          if (!item.fine || bytes + item.fine.p.note.bytes > limit) continue;
          if (firstSeen && !needs(v0, item.fine.p)) continue;
          if (firstClose && edgeOf(item.fine.p, v0.x, v0.z) > 30) continue;
          const o = item.order();
          if (o < bestOrder) [best, bestOrder] = [i, o];
        }
        if (best < 0) break;
        const [next] = this.landing.splice(best, 1);
        group.push(next);
        bytes += next.fine!.p.note.bytes;
      }
      const live: typeof group = [];
      for (const item of group) {
        const { p, fine } = item.fine!;
        if (!views.some((v) => needs(v, p))) {
          for (const w of fine) {
            free(w.index);
            for (const a of w.arrays) free(a);
          }
          this.held -= p.note.bytes;
          p.state = 'away';
          item.done();
        } else live.push(item);
      }
      if (!live.length) continue;
      try {
        await this.host.furnish(live.map(({ fine: f }) => ({ piece: f!.p.key, fine: f!.fine, seen: () => needs(this.host.views()[0], f!.p) })));
        for (const item of live) {
          item.fine!.p.state = 'here';
          item.done();
        }
      } catch (e) {
        for (const item of live) item.fail(e);
      }
    }
    this.busy = false;
  }

  /** metres from the middle of the view; of a large part only a corner may be close */
  private away(s: Section): number {
    const [now] = this.host.views();
    return s.spots ? s.spots.reduce((least, [x, z, r]) => Math.min(least, Math.max(0, Math.hypot(x - now.x, z - now.z) - r)), Infinity) : Math.hypot(s.x - now.x, s.z - now.z);
  }
  /** what is in view first, from the middle outwards; beyond the immediate view, by projected size on screen in the line of sight first */
  private order(s: Section): number {
    return sectionOrder(s, this.host.views());
  }
  /** Landing queue priority for a coarse section: after <=30 m fine uploads (-8000), ahead of >30 m (if in-view) and behind-you v1 145 m fine uploads (if out-of-view). */
  private landOrder(s: Section): number {
    const o = this.order(s);
    return o < 1000 ? o - 7000 : -4500 + Math.min(400, o * 0.05);
  }

  /** For parts that come with the site: 0 the city opens with it, 1 the view shows it, 2 neither; and what comes before what. `first`: the area that is enough to open. */
  whenNeeded(first?: Area): (id: string) => [when: number, order: number] {
    const views = this.host.views(), [now, ...next] = views, all = new Map(this.list.map((s) => [s.work.id, s]));
    return (id) => {
      const s = all.get(id);
      if (!s) return [2, 0];
      if (now.skip?.(s)) return [2, 5000 + this.away(s)];
      const inFirst = first ? shows(first, s) : wantsSection(now, s);
      const when = inFirst ? 0 : (wantsSection(now, s) || next.some((v) => !v.skip?.(s) && wantsSection(v, s))) ? 1 : 2;
      return [when, this.order(s)];
    };
  }

  get whole(): boolean {
    return !this.left && !this.failed.size;
  }
  /** whether all that is in view stands, and in its fine shapes if the view shows those */
  get fine(): boolean {
    return this.stands();
  }
  /** the same for an area */
  stands(area?: Area): boolean {
    const [now] = this.host.views(), view = area ? { ...now, area, far: undefined, radius: undefined } : now;
    return this.list.every((s) => this.arrived.has(s) || this.failed.has(s) || s.work.kind === 'walk' || view.skip?.(s) || !wantsSection(view, s))
      && this.pieces.every((p) => p.state === 'here' || p.state === 'lost' || !needs(view, p))
      && [...this.walls.keys()].every((p) => p.state === 'large' || p.state === 'lost' || !this.tells(view, p));
  }

  /** the places of all that does not stand yet, or that `seen` denies; `area`: only what that shows */
  missing(seen: (s: Section) => boolean = () => true, area?: Area): Spot[] {
    return this.list.flatMap((s): Spot[] => (s.work.kind === 'walk' || (area && !shows(area, s)) || this.failed.has(s) || (this.arrived.has(s) && seen(s)) ? [] : placesOf(s)));
  }

  private opening = true;
  opened(): void {
    this.opening = false;
    this.builders.focus();
  }

  /** Only start builds that the first view is waiting for. Use the same
   * visibility tests as stands(), including the owner of a shared picture. */
  private focus(views: View[], still: boolean): void {
    const v = views[0];
    const missing = new Set<Work>(), detail = new Map<Work, number>();
    for (const s of this.list) {
      const w = s.work;
      if (this.again.has(s)) detail.set(w, Infinity);
      if (this.again.has(s) || (!this.arrived.has(s) && (w.kind === 'shops' || w.kind === 'walk' || w.kind === 'furniture' || w.id === 'ground' || (!v.skip?.(s) && wantsSection(v, s))))) missing.add(w);
    }
    const keys = new Map<Work, string[]>();
    const receive = (work: Work, key: string, fine: Fine): boolean => {
      const p = this.pieces.find(p => p.section.work === work && p.key === key);
      if (!p || p.state !== 'away') return false;
      if (fine.length === p.note.count) {
        void this.fetch(p, fine);
        return true;
      }
      console.warn(`fast-first count mismatch for ${key}: got ${fine.length}, expected ${p.note.count}`);
      return false;
    };
    if (v.near) {
      for (const p of this.pieces) {
        if (p.kept || p.state !== 'away') continue;
        const inNow = needs(v, p);
        const close30 = !this.opening && v.pixel <= p.note.upTo && !v.skip?.(p.section) && !p.note.entrances && edgeOf(p, v.x, v.z) <= 30;
        if (!inNow && !close30) continue;
        const w = p.section.work;
        if (!keys.has(w)) keys.set(w, []);
        keys.get(w)!.push(p.key);
        detail.set(w, (detail.get(w) ?? 0) + p.note.bytes);
      }
      // During opening, stands() waits for large wall pictures so those parts take the full storage path.
      // After opening, deliver fine geometry immediately via first() and let the deferred cache build store the pictures.
      if (this.opening) {
        for (const [p, [owner]] of this.walls) if (!p.kept && this.tells(v, p) && owner && 'work' in owner) {
          const w = (owner as Section).work;
          keys.delete(w);
          detail.set(w, (detail.get(w) ?? 0) + p.size.width * p.size.height * 4);
        }
      }
    }
    if (!this.opening) {
      this.builders.background(still, new Set(detail.keys()), keys, receive);
      return;
    }
    this.builders.focus({ missing, detail, keys, receive });
  }

  /** Call now and then: fetches the fine shapes the views need, and lets go of others when there are too many. */
  look(still = false): void {
    const views = this.host.views(), now = performance.now();
    if ((this.opening || this.builders.pending || this.pieces.some((p) => !p.kept)) && !this.builders.alone) this.focus(views, still);
    this.clock++;
    const v0 = views[0];
    const holdFar = v0.near && this.pieces.some((p) => p.kept && (p.state === 'away' || p.state === 'coming') && edgeOf(p, v0.x, v0.z) <= 30 && views.some((v) => needs(v, p)));
    for (const v of views) {
      if (!v.near) continue;
      for (const p of this.pieces) {
        if (!needs(v, p)) continue;
        p.last = this.clock;
        p.lastAt = now;
        if (p.state === 'away' && p.kept) {
          if (holdFar && edgeOf(p, v0.x, v0.z) > 30) continue;
          void this.fetch(p);
        }
      }
    }
    this.hang(views);
    const farOnly = views.every((v) => !v.near);
    const idle = this.pieces.filter((p) => p.state === 'here' && p.last < this.clock).sort((a, b) => a.last - b.last);
    for (const p of idle) {
      const gates = p.note.entrances;
      if (gates) {
        if (views.some(v => nearEntrance(v, gates, true))) continue;
      } else if (this.held <= this.budget && (!farOnly || now - p.lastAt < RETURN)) continue;
      p.state = 'away';
      this.held -= p.note.bytes;
      this.host.strip(p.key);
    }
  }

  /** where the large pictures hang; the first has brought it */
  private readonly walls = new Map<Picture, Place[]>();
  /** The picture is on walls that belong to no part, see render/beyond.ts. */
  hangsAlso(t: THREE.Texture, places: Place[]): void {
    for (const [p, list] of this.walls) if (p.textures.includes(t)) this.walls.set(p, [...list, ...places]);
  }
  /** whether a view shows more of a picture than its small copy has */
  private tells(v: View, p: Picture): boolean {
    return v.near && v.dot(0) < p.below && this.walls.get(p)!.some((s) => shows(v.area, s) && v.dot(Math.max(0, Math.hypot(s.x - v.x, s.z - v.z) - s.reach)) < p.below);
  }
  private hang(views: View[]): void {
    let held = 0;
    const idle: Picture[] = [];
    for (const p of this.walls.keys()) {
      if (p.state === 'large') held += p.size.width * p.size.height * 5.33;
      if (views.some((v) => this.tells(v, p))) {
        p.last = this.clock;
        if (p.state === 'small' && p.kept) void this.swap(p, false);
      } else if (p.state === 'large') idle.push(p);
    }
    for (const p of idle.sort((a, b) => a.last - b.last)) {
      if (held <= this.budget / 2) break;
      held -= p.size.width * p.size.height * 5.33;
      void this.swap(p, true);
    }
  }
  private async swap(p: Picture, small: boolean): Promise<void> {
    p.state = 'coming';
    const seen = () => !small && this.tells(this.host.views()[0], p), order = () => (small ? 0 : -4000);
    const file = this.files.get(`picture ${p.mark}`);
    const pixels = await this.builders.picture(`picture ${p.mark}`, p.blob ?? (file ? await bringFine(file) : null), small ? { ...p.size, curved: p.textures[0].colorSpace === THREE.SRGBColorSpace } : null, order).catch(() => null);
    if (pixels) await this.put(order, () => this.host.hang(p, pixels, small, seen));
    // without it in the storage it stays as it is
    p.state = !pixels ? 'lost' : small ? 'small' : 'large';
  }

  /** before all parts that are still to be built; those the view has left meanwhile after them */
  private rank(p: Piece): number {
    const views = this.host.views(), v0 = views[0], k = views.findIndex((v) => needs(v, p));
    const edge = edgeOf(p, v0.x, v0.z);
    const approaching = k === 0 && v0.ahead && p.key.startsWith('hall ') && edge < 40;
    if (k >= 0 && edge <= 30) {
      // Everything within 30 m goes ahead of distant pieces regardless of piece radius,
      // with pieces in front of the viewer and walls before ground or wide sparse trim.
      const tie = (p.key.endsWith(' wide') ? 15 : 0) + (p.section.work.kind === 'ground' ? 8 : 0);
      return -8000 + (k === 0 ? 0 : 100) + edge + tie - (approaching ? 500 : 0);
    }
    return (k < 0 ? 15 : k) * 1000 - 5000 + edge - (approaching ? 1000 : 0);
  }

  private async fetch(p: Piece, direct?: Fine): Promise<void> {
    p.state = 'coming';
    this.held += p.note.bytes;
    const file = this.files.get(p.key);
    const blob = p.blob ?? (file ? await bringFine(file) : null);
    const fine = direct ?? await this.builders.fine(p.section.work.id, p.key, blob, () => this.rank(p)).catch(() => null);
    if (!fine) {
      // the browser has cleared its storage: built once more
      this.held -= p.note.bytes;
      p.state = 'lost';
      this.rebuild(p.section);
      return;
    }
    if (!this.host.views().some((v) => needs(v, p))) {
      for (const w of fine) {
        free(w.index);
        for (const a of w.arrays) free(a);
      }
      this.held -= p.note.bytes;
      p.state = 'away';
      return;
    }
    await new Promise<void>((done, fail) => {
      this.landing.push({ order: () => this.rank(p), land: () => undefined, done, fail, fine: { p, fine } });
      if (!this.busy) void this.work();
    });
  }

  private readonly again = new Set<Section>();
  private rebuild(section: Section): void {
    if (this.again.has(section)) return;
    this.again.add(section);
    // A missing fine file must rebuild locally, bypassing the same shipment.
    const { built, kept } = this.builders.make(section.work, () => -1, false, Promise.resolve());
    void Promise.all([built, kept]).then(([, { blobs }]) => {
      for (const p of this.pieces) if (p.section === section) this.files.delete(p.key);
      for (const p of this.pieces) if (p.section === section) Object.assign(p, { blob: blobs[p.key] ?? null, state: p.state === 'lost' ? 'away' : p.state });
      this.again.delete(section);
    }, () => undefined);
  }

  private readonly plain = new Map<Section, THREE.Mesh>();
  private readonly rough = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 });
  private readonly carvedRough = Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }), { userData: { carved: true } });
  /** A plain block for each house that is still to come. `ahead`: made before they are needed, for the parts out of this area */
  async standIns(buildings: BuildingRecord[], colors: Colors, ahead: Area | null = null): Promise<Map<Section, THREE.Mesh>> {
    for (const s of this.list) {
      if (!s.records.length || this.arrived.has(s) || this.plain.has(s) || (ahead && shows(ahead, s))) continue;
      if (due()) await breath();
      this.plain.set(s, new THREE.Mesh(blocks(s.records, buildings, colors), s.work.id.startsWith('stephansdom/') ? this.carvedRough : this.rough));
    }
    const out = new Map([...this.plain].filter(([s]) => !this.arrived.has(s)));
    if (!ahead) this.plain.clear();
    return out;
  }
}

/** measured colours and eaves height of a house, if there are any */
export type Colors = (i: number) => { wall?: string; roof?: THREE.Color; eave?: number };
/** A block has no windows, no slopes in the shade and none of the pictures of tiles and render, all of which make a house darker and greyer than its paint. */
const dull = (c: THREE.Color, light: number, grey: number): THREE.Color => {
  const l = (c.r * 0.3 + c.g * 0.55 + c.b * 0.15) * light;
  return c.multiplyScalar(light).lerp(new THREE.Color(l, l, l), grey);
};
/** Orders sections for loading: immediate view first, then in-sight skyline and mid-ground by projected size on screen, then behind the viewer by projected size. */
export function sectionOrder(s: Section, views: View[]): number {
  if (s.work.kind === 'shops') return -2;
  if (s.work.id === 'ground' || s.work.kind === 'furniture') return -1;
  // people and traffic take the page a while to set up: it has time for that while the houses are built
  if (s.work.kind === 'walk') return 0;
  const [now, ...next] = views;
  const far = s.spots ? s.spots.reduce((least, [x, z, r]) => Math.min(least, Math.max(0, Math.hypot(x - now.x, z - now.z) - r)), Infinity) : Math.max(0, Math.hypot(s.x - now.x, s.z - now.z) - s.reach);
  if (now.skip?.(s)) return 7000 + far;
  // landmarks take longest, the cathedral above all: the last ones must not keep the first view waiting alone
  // on foot, near houses come ahead of live street tiles (whose drape+thin runs longer while base ground already stands)
  if (shows(now.area, s)) {
    const streetLag = now.near && s.work.kind === 'ground' ? 25 : 0;
    return s.work.kind !== 'landmark' ? far + streetLag : far / (s.work.id.startsWith('stephansdom/') ? 8 : 2);
  }
  if (now.far && (s.work.kind === 'houses' || s.work.kind === 'landmark') && shows(now.far, s)) {
    return 200 + (s.work.kind === 'landmark' ? far / 2 : far);
  }
  let top = 0;
  if (s.spots) for (const p of s.spots) if (p[3] > top) top = p[3];
  const size = Math.max(s.reach, top, 12);
  const angular = size / Math.max(15, far);
  const projected = Math.min(2800, 100 / Math.max(0.035, angular));
  const inNext = next.some((v) => !v.skip?.(s) && shows(v.area, s));
  let inSight = inNext;
  if (!inSight && now.ahead) {
    const [fx, fz] = now.ahead;
    const seen = (px: number, pz: number, r: number) => {
      const dx = px - now.x, dz = pz - now.z, d = Math.hypot(dx, dz);
      return d < r + 20 || dx * fx + dz * fz > 0.25 * d - r * 1.25;
    };
    inSight = s.spots ? s.spots.some(([x, z, r]) => seen(x, z, r)) : seen(s.x, s.z, s.reach);
  }
  return (inSight ? 1000 : 4000) + projected;
}
/** Upright walls up to the eaves, a roof band above them where the roof rises, and a flat cap. */
export function blocks(list: number[], buildings: BuildingRecord[], colors: Colors): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], ids: number[] = [];
  const put = (x: number, y: number, z: number, n: readonly [number, number, number], c: THREE.Color, id: number) => {
    pos.push(x, y, z);
    nor.push(...n);
    col.push(c.r, c.g, c.b);
    ids.push(id);
  };
  for (const i of list) {
    const b = buildings[i], base = buildingBase(i);
    if (b.outer.length < 3) continue;
    const top = base + b.h - (b.roofShape === 'flat' ? 0 : Math.min(1.5, b.h * 0.05)), foot = b.minH > 2 ? base + b.minH : base - 4;
    const known = colors(i), wall = dull(known.wall ? new THREE.Color(known.wall) : resolveWallColor(b), 0.75, 0.1), roof = dull(known.roof ?? resolveRoofColor(b), 0.65, 0.2);
    const eave = known.eave !== undefined && top - known.eave > 0.8 ? Math.max(foot + 1, Math.min(top - 0.8, known.eave)) : top;
    for (const ring of [b.outer, ...b.holes]) {
      const turn = Math.sign(ring.reduce((s, [x, z], k) => s + x * ring[(k + 1) % ring.length][1] - ring[(k + 1) % ring.length][0] * z, 0)) * (ring === b.outer ? 1 : -1);
      ring.forEach(([ax, az], k) => {
        let [bx, bz] = ring[(k + 1) % ring.length], [cx, cz] = [ax, az];
        if (turn < 0) [bx, bz, cx, cz] = [cx, cz, bx, bz];
        const len = Math.hypot(bx - cx, bz - cz) || 1, nx = (bz - cz) / len, nz = (cx - bx) / len, n = [nx, 0, nz] as const;
        for (const [x, y, z] of [[cx, foot, cz], [bx, eave, bz], [bx, foot, bz], [cx, foot, cz], [cx, eave, cz], [bx, eave, bz]]) put(x, y, z, n, wall, i + 1);
        if (top > eave) {
          const rn = [nx * 0.72, 0.69, nz * 0.72] as const;
          for (const [x, y, z] of [[cx, eave, cz], [bx, top, bz], [bx, eave, bz], [cx, eave, cz], [cx, top, cz], [bx, top, bz]]) put(x, y, z, rn, roof, i + 1);
        }
      });
    }
    const flat = [b.outer, ...b.holes].flat(), starts = b.holes.map((_, k) => b.outer.length + b.holes.slice(0, k).reduce((n, h) => n + h.length, 0));
    const tris = earcut(flat.flat(), starts.length ? starts : undefined, 2);
    for (let t = 0; t < tris.length; t += 3) {
      const [p, q, r] = [flat[tris[t]], flat[tris[t + 1]], flat[tris[t + 2]]];
      const up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0;
      for (const [x, z] of up ? [p, q, r] : [p, r, q]) put(x, top, z, [0, 1, 0], roof, i + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('aBld', new THREE.Float32BufferAttribute(ids, 1));
  return g;
}

/** A block supplies both walls and shadows until the section that builds
 * that house arrives. A river's bounding disc can cover the whole city. */
export function share(landmarks: Section[], records: BuildingRecord[], replaced: number[]): void {
  const named = new Map(landmarks.flatMap((s) => (s.work.kind === 'landmark' ? s.work.replaces.map((id) => [id, s] as const) : [])));
  for (const i of replaced) {
    const record = records[i];
    const own = named.get(record.id);
    if (!own) throw Error(`Missing landmark for stand-in ${record.id}`);
    own.records.push(i);
  }
  for (const s of landmarks) if (s.records.length || s.spots) s.spots = [...(s.spots ?? []), ...s.records.map((i) => spotAt(records[i], 15))];
}
/** what of a landmark lies along rings of its own: a river */
export function along(rings: Array<Array<[number, number]>>): Spot[] {
  const cells = new Set<string>();
  for (const ring of rings) cellsAlong(ring.flat(), cells);
  return [...cells].map((c) => spotOf(c, 40, 20));
}
