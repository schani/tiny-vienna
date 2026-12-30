import type { Work } from './works';

/**
 * Parts of the city that were built when this version of the site was put online, see scripts/bake_parts.mjs: the opening view comes ready to draw,
 * and the visitor's browser builds the rest, and the fine shapes, meanwhile.
 */

/** what scripts/bake_parts.mjs writes; `parts`: the file of each part and its bytes, in the order they are needed */
export interface Manifest { build: string; mark: string; parts: Array<[work: string, file: string, bytes: number]> }

const FOLDER = './parts/';
/** files on their way at the same time */
const LANES = 6;
/** Seconds: what would take longer over a slow line is built here instead, which takes about as long for all of them. The first look at the speed comes after so many: before, the line carries much else. */
const PATIENCE = 24, LOOK = 5;

export class Shipment {
  /** all that comes has come */
  readonly over: Promise<unknown>;
  private readonly files = new Map<string, Promise<Blob | null>>();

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

  private constructor({ parts }: Manifest, more: (share: number) => void) {
    const queue = parts.map(([work, file, bytes]) => {
      let done!: (b: Blob | null) => void;
      this.files.set(work, new Promise((go) => (done = go)));
      return { file, bytes, done };
    });
    const all = parts.reduce((s, p) => s + p[2], 0), started = performance.now();
    let got = 0;
    const lane = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        const { file, bytes, done } = next;
        // what does not come is built like the others
        done(await fetch(FOLDER + file, { priority: 'high' }).then((r) => (r.ok ? r.blob() : null)).catch(() => null));
        got += bytes;
        more(bytes / all);
        const spent = (performance.now() - started) / 1000;
        if (spent < LOOK) continue;
        let room = (got / spent) * (PATIENCE - spent);
        const late = queue.findIndex((p) => (room -= p.bytes) < 0);
        if (late >= 0) for (const slow of queue.splice(late)) {
          slow.done(null);
          more(slow.bytes / all);
        }
      }
    };
    this.over = Promise.all(Array.from({ length: LANES }, lane));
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
