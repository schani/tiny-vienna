import type { Work } from './works';

/**
 * Parts of the city that were built when this version of the site was put online, see scripts/bake_parts.mjs: the opening view comes ready to draw,
 * and the visitor's browser builds the rest, and the fine shapes, meanwhile.
 */

/** what scripts/bake_parts.mjs writes; `parts`: the file of each part, its bytes and how many seconds it took to build, in the order they are needed */
export interface Manifest { build: string; mark: string; parts: Array<[work: string, file: string, bytes: number, took: number]> }

const FOLDER = './parts/';
/** files on their way at the same time; many servers get no more than six at once from a browser, and the page needs other things too */
const LANES = 5;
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

export class Shipment {
  private readonly files = new Map<string, Promise<Blob | null>>();
  private readonly queue: Array<{ file: string; bytes: number; took: number; done: (b: Blob | null) => void }>;
  private readonly started = performance.now();
  private got = 0;
  /** parts that may be built at once while others come */
  hands = 0;
  private readonly before = speed();

  /** null if there is none for this version, or this device is shown other shapes */
  static async open(mark: string, more: (share: number) => void): Promise<Shipment | null> {
    if (!__BUILD__) return null;
    try {
      const res = await fetch(`${FOLDER}index.json`, { cache: 'no-cache' });
      if (!res.ok) return null;
      const list = (await res.json()) as Manifest;
      return list.build === __BUILD__ && list.mark === mark ? new Shipment(list, more) : null;
    } catch {
      return null;
    }
  }

  private readonly all: number;
  private constructor({ parts }: Manifest, private readonly more: (share: number) => void) {
    this.all = parts.reduce((s, p) => s + p[2], 0);
    this.queue = parts.map(([work, file, bytes, took]) => {
      let done!: (b: Blob | null) => void;
      this.files.set(work, new Promise((go) => (done = go)));
      return { file, bytes, took, done };
    });
    const lane = async () => {
      for (let next = this.queue.shift(); next; next = this.queue.shift()) {
        const { file, bytes, done } = next;
        // what does not come is built like the others
        done(await fetch(FOLDER + file, { priority: 'high' }).then((r) => (r.ok ? r.blob() : null)).catch(() => null));
        this.got += bytes;
        this.more(bytes / this.all);
        this.share();
      }
    };
    for (let i = 0; i < LANES; i++) void lane();
  }

  /** Over a slow line the workers here build meanwhile what is large and quickly made, but not what is about to come. */
  share(): void {
    const spent = (performance.now() - this.started) / 1000, now = this.got > KNOWN ? this.got / spent : this.before;
    if (!now) return;
    while (this.hands > 0 && this.queue.reduce((s, p) => s + p.bytes, 0) / now > WORTH) {
      let best = this.queue.length - 1;
      const gain = (i: number) => this.queue[i].bytes / (0.2 + this.queue[i].took);
      for (let i = LANES; i < this.queue.length; i++) if (gain(i) > gain(best)) best = i;
      const [part] = this.queue.splice(best, 1);
      this.hands--;
      part.done(null);
      this.more(part.bytes / this.all);
    }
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

/** The crates in a file, by name. */
export async function unload(blob: Blob): Promise<Map<string, ArrayBuffer>> {
  const bytes = await new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
  const length = new DataView(bytes).getUint32(0, true);
  const names = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, length))) as Array<[string, number]>;
  const crates = new Map<string, ArrayBuffer>();
  let at = 4 + length;
  for (const [name, size] of names) crates.set(name, bytes.slice(at, (at += size)));
  return crates;
}
