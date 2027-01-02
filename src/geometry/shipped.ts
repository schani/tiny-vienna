import { dropCachedFile, getCachedFile, putCachedFile } from '../fileCache';
import { free } from '../render/free';
import type { Work } from './works';

/**
 * Parts of the city that were built when this version of the site was put online, see scripts/bake_parts.mjs: the opening view comes ready to draw,
 * and the visitor's browser builds the rest, and the fine shapes, meanwhile.
 */

/** what scripts/bake_parts.mjs writes; `common`: the file of what several parts have in them; `parts`: the file of each part, its bytes and how many seconds it took to build, in the order they are needed; `first`: so many of them have to be there before the city opens; `aerial`: how many belong to the default aerial view (the rest are popular walking areas, fetched only on direct links or after opening) */
export interface Manifest { build: string; mark: string; common: string; first: number; aerial?: number; parts: Array<[work: string, file: string, bytes: number, took: number]> }

const FOLDER = './parts/';
/** files on their way at the same time; many servers get no more than six at once from a browser, and the page needs other things too */
const LANES = 5;
/** Where one connection carries all of them there may be more, until so many bytes are on their way: between small files the line would stand idle. */
const MANY = 24, ENOUGH = 8e6;
/** Seconds: when so many are left on a slow line, some parts are built here meanwhile. */
const WORTH = 6;
/** Bytes that have to have come before anything is known about the line. */
const KNOWN = 3e6;
/** Bytes a second while something was on its way, from all that this page has loaded so far; null if most of it was still in the browser. */
function speed(): number | null {
  const all = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).filter((r) => r.transferSize > 0).sort((a, b) => a.startTime - b.startTime);
  let bytes = 0, busy = 0, until = 0;
  for (const { transferSize, startTime, requestStart, responseEnd } of all) {
    bytes += transferSize;
    busy += Math.max(0, responseEnd - Math.max(until, requestStart || startTime));
    until = Math.max(until, responseEnd);
  }
  return bytes < KNOWN ? null : (bytes / Math.max(1, busy)) * 1000;
}

/** null if it does not come: what is in it is built like the others */
export const bring = async (file: string): Promise<Blob | null> => {
  const url = FOLDER + file;
  const hit = await getCachedFile(url);
  if (hit) {
    try {
      const blob = await hit.blob();
      if (blob.size > 0) return blob;
    } catch { /* fall through */ }
    await dropCachedFile(url);
  }
  try {
    const res = await fetch(url, { priority: 'high', cache: 'no-cache' });
    if (!res.ok || res.status !== 200) return null;
    const blob = await res.blob();
    if (!blob.size) return null;
    void putCachedFile(url, blob, res.headers.get('content-type'));
    return blob;
  } catch {
    return null;
  }
};

/** The independent furniture files stay compressed in storage and in
 * transit to the worker. Native decompression happens as it reads them. */
export async function bringFine(file: string): Promise<Blob | null> {
  const blob = await bring(file);
  return blob && file.endsWith('.gz') ? blob.slice(0, blob.size, 'application/gzip') : blob;
}

/** Parts that are not tied to a place: every view needs them. */
export const EVERYWHERE = ['shops', 'furniture', 'walk', 'ground'];
/** `when`: 0 the city cannot open without it, 1 it is in view, 2 it can wait until the city is open */
interface Part { id: string; file: string; bytes: number; took: number; when: number; done: (b: Blob | null) => void }

export class Shipment {
  private readonly files = new Map<string, Promise<Blob | null>>();
  private readonly queue: Part[];
  /** files and bytes on their way */
  private lanes = 0;
  private coming = 0;
  /** one connection carries all files */
  private readonly shared = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).some((r) => r.name.endsWith('/parts/index.json') && /^h[23]/.test(r.nextHopProtocol));
  /** milliseconds while something came, and since when it does */
  private busy = 0;
  private since = 0;
  private got = 0;
  /** parts that may be built at once while others come */
  hands = 0;
  /** The city is open: the machine has time to build what would come later than it takes to make it. */
  private eager = false;
  /** Parts up to this `when` are fetched. The others would take the line and the machine from what the city opens with. */
  private until = 0;
  private before = speed();

  /** null if there is none for this version, or this device is shown other shapes. `usual`: the page opens where most do; if not, `view` has to tell what comes first. */
  static async open(mark: string, usual: boolean, more: (share: number) => void, skip?: ReadonlySet<string>): Promise<Shipment | null> {
    if (!__BUILD__) return null;
    try {
      const url = `${FOLDER}index.json`;
      let list: Manifest | null = null;
      const hit = await getCachedFile(url);
      if (hit) {
        try {
          const parsed = (await hit.json()) as Manifest;
          if (parsed.build === __BUILD__ && parsed.mark === mark) list = parsed;
        } catch { /* evict below */ }
        if (!list) await dropCachedFile(url);
      }
      if (!list) {
        const res = await fetch(url, { cache: 'no-cache' });
        if (!res.ok) return null;
        const blob = await res.blob();
        const parsed = JSON.parse(await blob.text()) as Manifest;
        if (parsed.build !== __BUILD__ || parsed.mark !== mark) return null;
        void putCachedFile(url, blob, 'application/json');
        list = parsed;
      }
      return new Shipment(list, usual, more, skip);
    } catch {
      return null;
    }
  }

  /** what several parts have in them */
  readonly common: Promise<Blob | null>;
  /** Files still needed if the street geometry is distributed on demand. */
  readonly retain = new Set<string>();
  /** Seconds spent building each part at bake time, including the parts
   * already unwrapped while opening. */
  readonly cost = new Map<string, number>();
  private readonly fileOf = new Map<string, string>();
  /** bytes the city opens with, and the share of them that has been told */
  private all: number;
  private told = 0;
  private constructor({ parts, common, first, aerial }: Manifest, usual: boolean, private readonly more: (share: number) => void, skip?: ReadonlySet<string>) {
    this.common = bring(common);
    this.retain.add('index.json');
    this.retain.add(common);
    for (const [id, file] of parts) if (id === 'furniture') this.retain.add(file);
    const inAerial = aerial ?? parts.length;
    const needed = parts.map((p, i) => ({ p, i })).filter(({ p }) => !skip?.has(p[0]));
    this.all = Math.max(1, needed.reduce((s, { p, i }) => s + ((usual ? i < first : true) ? p[2] : 0), 0));
    this.queue = needed.map(({ p: [id, file, bytes, took], i }) => {
      let done!: (b: Blob | null) => void;
      this.files.set(id, new Promise((go) => (done = go)));
      this.fileOf.set(id, file);
      this.cost.set(id, took);
      return { id, file, bytes, took, when: usual ? (i < first ? 0 : i < inAerial ? 1 : 2) : (EVERYWHERE.includes(id) ? 0 : 1), done };
    });
    this.go();
  }

  /** Evicts a cached shipped part if unpacking failed, so a future load fetches fresh bytes. */
  evict(id: string): void {
    const file = this.fileOf.get(id);
    if (file) void dropCachedFile(FOLDER + file);
  }

  /** The page shows another view than most: `rank` tells for a part whether the city cannot open without it, and what comes before what. */
  view(rank: (id: string) => [when: number, order: number]): void {
    const at = new Map(this.queue.map((p) => [p, rank(p.id)]));
    for (const [p, [when]] of at) p.when = when;
    this.queue.sort((a, b) => a.when - b.when || at.get(a)![1] - at.get(b)![1]);
    this.all = this.queue.reduce((s, p) => s + (p.when ? 0 : p.bytes), this.coming) / Math.max(0.01, 1 - this.told);
    this.go();
    this.share();
  }
  private tell(bytes: number): void {
    const share = Math.min(1 - this.told, bytes / this.all);
    this.told += share;
    this.more(share);
  }

  private go(): void {
    while (this.queue.length && this.queue[0].when <= this.until && (this.lanes < LANES || (this.shared && this.lanes < MANY && this.coming < ENOUGH))) void this.bring(this.queue.shift()!);
  }
  /** what it was to fetch so far has come */
  get quiet(): boolean {
    return !this.lanes && !(this.queue[0]?.when <= this.until);
  }
  /** from now on all that is in view */
  wider(): void {
    if (this.until) return;
    this.until = 1;
    this.go();
  }
  /** the city is open: from now on everything */
  rest(): void {
    this.until = 2;
    this.eager = true;
    this.go();
    this.share();
  }
  private async bring({ file, bytes, when, done }: Part): Promise<void> {
    if (!this.lanes++) this.since = performance.now();
    this.coming += bytes;
    const blob = await bring(file);
    if (!--this.lanes) this.busy += performance.now() - this.since;
    this.coming -= bytes;
    this.got += bytes;
    done(blob);
    if (!when) this.tell(bytes);
    this.go();
    this.share();
  }

  /** Over a slow line the workers here build meanwhile what is large and quickly made, but not what is about to come. Before the city opens only what that waits for: the page is busy. */
  share(): void {
    const spent = (this.busy + (this.lanes ? performance.now() - this.since : 0)) / 1000, now = this.got > KNOWN ? this.got / spent : (this.before ??= speed());
    if (!now) return;
    while (this.eager && this.hands > 0) {
      let least = 0, last = -1, bytes = this.coming;
      this.queue.forEach((p, i) => {
        bytes += p.bytes;
        const saved = bytes / now - 1.5 * p.took - 1;
        if (saved > least) [least, last] = [saved, i];
      });
      if (last < 0) return;
      this.build(last);
    }
    if (this.eager) return;
    while (this.hands > 0 && this.queue.reduce((s, p) => s + (p.when ? 0 : p.bytes), 0) / now > WORTH) {
      let best = this.queue.filter((p) => !p.when).length - 1;
      if (best < LANES) return;
      const gain = (i: number) => (this.queue[i].when ? 0 : this.queue[i].bytes / (0.2 + this.queue[i].took));
      for (let i = LANES; i < this.queue.length; i++) if (gain(i) > gain(best)) best = i;
      this.build(best);
    }
  }
  private build(i: number): void {
    const [part] = this.queue.splice(i, 1);
    this.hands--;
    part.done(null);
    if (!part.when) this.tell(part.bytes);
  }

  has(work: Work): boolean {
    return this.files.has(work.id);
  }
  /** once: the page does not hold on to it */
  async take({ id }: Work): Promise<Blob | null> {
    const own = this.files.get(id);
    this.files.delete(id);
    return own ?? null;
  }
}

const inflated = async (blob: Blob): Promise<ArrayBuffer> => new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
/** in a worker: it stays, with a few million bytes */
let common: Promise<ArrayBuffer> | null = null;
/** The crates in a file, by name. What several files have in common is put back where it was: `cuts` tells where in the crate, from where in the common file, and how many bytes. */
export async function unload(blob: Blob, shared: Blob | null): Promise<Map<string, ArrayBuffer>> {
  if (!shared) throw new Error('what the parts have in common has not come');
  const [bytes, from] = await Promise.all([inflated(blob), (common ??= inflated(shared))]), all = new Uint8Array(from);
  const length = new DataView(bytes).getUint32(0, true);
  const names = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, length))) as Array<[name: string, size: number, cuts: Array<[at: number, from: number, length: number]>]>;
  const crates = new Map<string, ArrayBuffer>();
  let at = 4 + length;
  if (names.length === 1 && names[0][2].length === 0) {
    const [name, size] = names[0];
    new Uint8Array(bytes).copyWithin(0, at, at + size);
    const exact = 'transfer' in bytes ? (bytes as ArrayBuffer & { transfer(n: number): ArrayBuffer }).transfer(size) : bytes.slice(0, size);
    crates.set(name, exact);
    return crates;
  }
  for (const [name, size, cuts] of names) {
    const crate = new Uint8Array(size);
    let done = 0;
    const own = (until: number) => {
      crate.set(new Uint8Array(bytes, at, until - done), done);
      at += until - done;
    };
    for (const [to, start, n] of cuts) {
      own(to);
      crate.set(all.subarray(start, start + n), to);
      done = to + n;
    }
    own(size);
    crates.set(name, crate.buffer);
  }
  free(new Uint8Array(bytes));
  return crates;
}
