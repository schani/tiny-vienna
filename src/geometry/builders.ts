import builderUrl from './builder.worker.ts?worker&url';
import { breath } from '../render/breath';
import { cutCover, layCover, type Cover } from './cover';
import { pictures } from './parcel';
import type { Shipment } from './shipped';
import type { Built, Files, Fine, PieceNote, Site, Work, Workshop } from './works';

/** Workers that build the city and bring back the shapes the page has let go of. What is needed most is handed out first, one job more than a worker is at. */

export type Ask =
  | { do: 'open'; files: Files; around: number[] | null; landmarks: string[]; /** folder of the typefaces */ fonts: string; /** reads the files at once, not when the first job needs them */ now: boolean }
  | { do: 'site'; site: Site }
  | { do: 'build'; n: number; work: Work; have: string[]; cover: Cover | null; /** the page has it, only the storage has not */ spare: boolean; first?: string[] }
  | { do: 'unwrap'; n: number; work: Work; have: string[]; blob: Blob; /** what several parts have in them */ common: Blob | null }
  | { do: 'fine'; n: number; work: string; key: string; blob: Blob | null }
  | { do: 'picture'; n: number; key: string; blob: Blob | null; small: Parameters<Workshop['picture']>[2] };
export type Answer = { n: number; first: Array<[string, Fine]> } | { n: number; built: Built | null } | { n: number; fine: Fine | null } | { n: number; picture: Uint8Array | null } | { n: number; kept: Record<string, Blob>; pieces?: PieceNote[] | false } | { n: number; error: string } | 'awake';

/** Half of the cores of many machines are slow, and each worker takes up to half a gigabyte while it builds: with more of them it takes longer, or the browser gives up. */
const crew = (): number => {
  const cores = navigator.hardwareConcurrency || 4, memory = (navigator as { deviceMemory?: number }).deviceMemory ?? 8;
  return Math.max(2, Math.min(memory < 8 ? 3 : 5, Math.ceil(cores * 0.55)));
};
/** workers that go on once the city can be used, once the first view stands, and that stay once all is built */
const EDGE = 4, REST = 3, STAY = 2;
/** rebuilds after which a heavy builder worker is replaced when nothing near waits, returning cached street modules and heap fragments to the OS */
const RECYCLE = 12;

/** what the storage did not take of a part, and, if the part itself came with the site, what the pieces are that were built for it */
export interface Kept { blobs: Record<string, Blob>; pieces: PieceNote[] | null }
const NONE: Kept = { blobs: {}, pieces: null };

interface Job { ask: Ask & { n: number }; /** the lowest goes first */ order: () => number; done: (r: never) => void; fail: (e: Error) => void }

export class Builders {
  /** each with the jobs it is at; `heavy` has opened the city workshop and `builds` counts completed builds */
  private list: Array<{ worker: Worker; at: Set<number>; /** what it has yet to put away */ owes: Set<number>; heavy: boolean; builds: number }>;
  private most = Infinity;
  private readonly waiting: Job[] = [];
  private readonly under = new Map<number, Job>();
  private readonly kept = new Map<number, (put: Kept) => void>();
  /** parts that came with the site */
  shipment: Shipment | null = null;
  /** part ids already stored in Cache Storage from an earlier visit */
  private cached: ReadonlySet<string> = new Set();
  haveCached(ids: ReadonlySet<string>): void {
    this.cached = ids;
  }
  /** its parts that have come and are being unwrapped */
  private opening = 0;
  /** all that was sent for has come and is ready */
  get quiet(): boolean {
    return !!this.shipment?.quiet && !this.opening;
  }
  /** With these there, all that has to be built waits until the city is open: the page needs the machine for itself, and it would only take longer. */
  release!: () => void;
  private readonly free = new Promise<void>((go) => (this.release = go));
  /** Rebuilding fine shapes of already-shipped parts waits until the opening view is ready (or the camera comes close), so workers build what is still missing first. */
  private settle!: () => void;
  private readonly settled = new Promise<void>((go) => (this.settle = go));
  ready(): void {
    this.settle();
  }
  private count = 0;
  private housesLeft = 0;
  private bench: Promise<Workshop> | null = null;
  private readonly told: Ask[] = [];
  /** they can work even while the page is busy */
  readonly awake: Promise<unknown>;

  /** The page builds everything itself, and needs its own pictures until the end. */
  readonly alone = typeof OffscreenCanvas === 'undefined';

  constructor() {
    this.list = this.alone ? [] : this.hire(crew());
    this.awake = Promise.all(this.list.map((w) => new Promise<void>((done) => {
      w.worker.addEventListener('message', () => done(), { once: true });
      w.worker.addEventListener('error', () => done());
    })));
  }

  private hire(n: number): typeof this.list {
    return Array.from({ length: n }, () => {
      const worker = new Worker(builderUrl, { type: 'module' }), at = new Set<number>(), owes = new Set<number>();
      const entry = { worker, at, owes, heavy: false, builds: 0 };
      worker.onmessage = ({ data }: MessageEvent<Answer>) => {
        if (data === 'awake') return;
        if ('first' in data || 'kept' in data || 'error' in data) {
          if (owes.delete(data.n) && 'kept' in data) entry.builds = (entry.builds ?? 0) + 1;
        }
        this.take(at, data);
        this.thin();
      };
      worker.onerror = (e) => {
        const error = new Error(`builders: ${e.message}`);
        for (const j of [...this.under.values(), ...this.waiting]) j.fail(error);
      };
      return entry;
    });
  }

  receive(shipment: Shipment | null, readyForBuilds?: Promise<unknown>): void {
    this.shipment = shipment;
    if (!shipment) return;
    // one is left to unwrap what comes; wait for roof cover before allowing local builds
    const hands = Math.max(1, this.list.length - 1);
    if (readyForBuilds) {
      shipment.hands = 0;
      void readyForBuilds.then(() => {
        shipment.hands = hands;
        shipment.share();
      });
    } else {
      shipment.hands = hands;
      shipment.share();
    }
  }

  /** for all of them, before the first job: the files, and what the page has made of them */
  tell(ask: Ask & { do: 'open' | 'site' }): void {
    for (const { worker } of this.list) worker.postMessage(ask);
    this.told.push(ask);
  }

  /** `kept` resolves once the fine shapes are put away. `later`: when a part that has come with the site is to be built for these. */
  build(work: Work, order: () => number, later = order): { built: Promise<Built>; kept: Promise<Kept> } {
    if (work.kind === 'houses') this.housesLeft++;
    if (this.cached.has(work.id)) return this.make(work, order, false, Promise.resolve());
    const { shipment } = this;
    if (!shipment?.has(work) || this.alone) return this.make(work, order);
    let own: Promise<Kept> | null = null;
    const built = shipment.take(work).then(async (blob) => {
      this.opening++;
      const come = blob && (await this.ask<Built | null>({ do: 'unwrap', n: this.count++, work, have: [], blob, common: await shipment.common }, order));
      this.opening--;
      if (come) return come;
      if (blob) shipment.evict(work.id);
      const made = this.make(work, order, false, Promise.resolve());
      own = made.kept;
      return made.built.finally(() => {
        shipment.hands++;
        shipment.share();
      });
    });
    return { built, kept: built.then((b) => own ?? (b.files ? NONE : this.make(work, later, true, this.settled).kept)) };
  }
  make(work: Work, order: () => number, spare = false, from: Promise<unknown> = this.shipment ? this.free : Promise.resolve()): { built: Promise<Built>; kept: Promise<Kept> } {
    const n = this.count++;
    const kept = new Promise<Kept>((go) => this.kept.set(n, go));
    const built = from.then(() => this.ask<Built>({ do: 'build', n, work, have: [], cover: null, spare }, order));
    return { kept, built };
  }

  fine(work: string, key: string, blob: Blob | null, order: () => number): Promise<Fine | null> {
    return this.ask({ do: 'fine', n: this.count++, work, key, blob }, order);
  }

  picture(key: string, blob: Blob | null, small: Parameters<Workshop['picture']>[2], order: () => number): Promise<Uint8Array | null> {
    return this.ask({ do: 'picture', n: this.count++, key, blob, small }, order);
  }

  /** The city can be used, or `all` that is in view stands: the rest takes less memory, and leaves more of the machine to the page. */
  ease(all: boolean): void {
    this.most = all ? REST : EDGE;
    this.thin();
  }
  private replace(i: number): void {
    this.list[i].worker.terminate();
    const [fresh] = this.hire(1);
    this.list[i] = fresh;
    for (const ask of this.told) fresh.worker.postMessage(ask.do === 'open' ? { ...ask, now: false } : ask);
  }
  private thin(): void {
    for (let i = this.list.length - 1; i >= this.most; i--) {
      const { worker, at, owes } = this.list[i];
      if (at.size || owes.size) continue;
      worker.terminate();
      this.list.splice(i, 1);
    }
    // Only shed extra heavy workers or recycle once opening is done and nothing near waits.
    if (this.first || this.needed.size > 0) return;
    const singleHeavy = !!this.shipment && this.most <= REST;
    let keptHeavy = false;
    for (let i = 0; i < this.list.length; i++) {
      const w = this.list[i];
      if (!w.heavy || typeof w.worker.terminate !== 'function') continue;
      const extra = singleHeavy && keptHeavy;
      if (!extra) keptHeavy = true;
      if ((extra || (w.builds ?? 0) >= RECYCLE) && !w.at.size && !w.owes.size) this.replace(i);
    }
  }

  /** All is built and put away: fresh workers take over, which hold nothing of the city until one of its parts has to be built again. */
  dismiss(): void {
    layCover(null);
    if (!this.list.length) return;
    for (const w of this.list) w.worker.terminate();
    this.waiting.push(...this.under.values());
    this.under.clear();
    this.list = this.hire(STAY);
    for (const ask of this.told) for (const { worker } of this.list) worker.postMessage(ask.do === 'open' ? { ...ask, now: false } : ask);
    this.hand();
  }

  private ask<T>(ask: Job['ask'], order: () => number): Promise<T> {
    return new Promise<T>((done, fail) => {
      this.waiting.push({ ask, order, done, fail });
      queueMicrotask(() => this.hand());
    });
  }

  // A section is either missing from the scene, or already present and
  // only needs to be rebuilt for detail. A camera change can wake either.
  private first?: { missing: Set<Work>; detail: Map<Work, number>; keys: Map<Work, string[]>; receive: (work: Work, key: string, fine: Fine) => boolean | void };
  focus(first?: Builders['first']): void {
    this.first = first;
    if (this.waiting.length && this.list.length) this.hand();
  }

  /** Work already displayed, but still owed to storage. Do not start a
   * second generation while moving, unless the new view needs a piece. */
  private readonly deferred = new Set<Work>();
  /** Key signature last attempted via fast-first for a work, preventing retry loops if a piece count mismatches. */
  private readonly firstTried = new Map<Work, string>();
  private storing?: number;
  private still = false;
  private needed = new Set<Work>();
  private neededKeys?: Map<Work, string[]>;
  private onFirst?: (work: Work, key: string, fine: Fine) => boolean | void;
  get pending(): boolean { return this.deferred.size > 0 || this.waiting.some((j) => j.ask.do === 'build'); }
  background(still: boolean, needed: Set<Work>, keys?: Map<Work, string[]>, receive?: (work: Work, key: string, fine: Fine) => boolean | void): void {
    const wake = (still && !this.still) || (this.needed.size > 0 && !needed.size) || [...needed].some(w => !this.needed.has(w)) || (!!keys?.size && !this.neededKeys?.size);
    this.still = still;
    this.needed = needed;
    this.neededKeys = keys;
    if (receive) this.onFirst = receive;
    if (!needed.size) this.thin();
    if (wake && this.waiting.length) this.hand();
  }

  private hand(): void {
    const { waiting, list } = this;
    if (!list.length) return void this.here();
    this.thin();
    while (waiting.length) {
      const crew = list.slice(0, this.most), idle = crew.filter((w) => !w.owes.size), load = (w: (typeof list)[number]) => w.at.size + (w.owes.size ? 0.5 : 0);
      const view = this.first;
      // When nothing near waits, route background cache rebuilds to one heavy worker so the other two stay lightweight and free.
      const singleHeavy = !!this.shipment && this.most <= REST && !view && this.needed.size === 0;
      const heavyWorker = crew.find((w) => w.heavy);
      const lightIdle = idle.filter((w) => !w.heavy);
      const orders = waiting.map(({ ask, order }) => {
        if (ask.do === 'unwrap') {
          const o = order();
          return view ? o - 12000 : o < 1000 ? o - 10000 : -400 + o * 0.01;
        }
        if (view && ask.do === 'build') {
          if (!ask.spare) return view.missing.has(ask.work) ? order() - (ask.work.kind === 'landmark' ? 500 : 0) : Infinity;
          const bytes = view.detail.get(ask.work);
          // Start the heaviest visible rebuilds first so none runs alone at the end.
          if (bytes === undefined) return Infinity;
          const seconds = this.shipment?.cost.get(ask.work.id);
          return 2000 + 1 / (1 + (seconds ?? bytes));
        }
        if (ask.do === 'build' && this.deferred.has(ask.work) && !this.needed.has(ask.work)) {
          return this.still && !this.needed.size && this.storing === undefined && idle.length ? 10000 + order() : Infinity;
        }
        if (!view && ask.do === 'build' && ask.spare && !this.needed.has(ask.work)) {
          // Do not burn workers on far background cache rebuilds while moving or while near pieces wait.
          if (!this.still || this.needed.size > 0 || this.storing !== undefined) return Infinity;
          // Keep at least one worker free for instant Cache Storage reads and sudden jumps when >= 2 workers exist.
          if (crew.length >= 2 && idle.length <= 1) return Infinity;
          return 10000 + order();
        }
        if (!view && ask.do === 'build' && !ask.spare) {
          const o = order();
          if (o >= 1000) {
            // Do not let faraway unshipped outer-city builds starve near pieces, incoming shipped unwraps, or sudden jumps/runs.
            if (this.needed.size > 0 || waiting.some((j) => j.ask.do === 'unwrap') || (!!this.shipment && !this.shipment.quiet)) return Infinity;
            if (crew.length >= 2 && idle.length <= 1) return Infinity;
            // While moving, run at most one faraway outer-city build so the remaining workers stay ready for running ahead and jumps.
            if (!this.still && crew.length >= 2 && idle.length < crew.length) return Infinity;
          }
          return o;
        }
        const o = order();
        // Post-opening >30 m lookahead builds keep 1 worker free when >= 2 exist so sudden jumps,
        // <=30 m builds, fine reads, and shipped unwraps never wait behind 60–80 m builds.
        if (!view && ask.do === 'build' && ((o > -450 && o < 0) || (o >= 200 && o < 1000)) && crew.length >= 2 && idle.length <= 1) return Infinity;
        return o;
      });
      const urgentFine = waiting.some(({ ask }, i) => ask.do === 'fine' && orders[i] < -7000);
      // During opening, keep one idle worker free for incoming coarse unwraps only while shipped parts are waiting or in flight.
      const unwrapSoon = !!view && (waiting.some((j) => j.ask.do === 'unwrap') || (!!this.shipment && !this.shipment.quiet));
      const next = waiting.map((_, i) => i).filter(i => orders[i] !== Infinity).sort((a, b) => orders[a] - orders[b]);
      let first = -1, free = crew[0];
      for (const i of next) {
        // a worker that builds does nothing else for seconds: what only has to be unwrapped or fetched goes to another
        const { do: kind } = waiting[i].ask;
        // Never trap a fast Cache Storage read or shipped unwrap behind a worker stuck in a multi-second build; wait for the first worker that finishes.
        if ((kind === 'fine' || kind === 'picture' || kind === 'unwrap') && !idle.length) continue;
        if (unwrapSoon && kind === 'build' && crew.length >= 2 && idle.length <= 1) continue;
        if (singleHeavy && kind === 'build') {
          const builder = heavyWorker ?? crew[0];
          if (builder.owes.size || builder.at.size > 1) continue;
          free = builder;
          first = i;
          break;
        }
        const able = kind !== 'build' && lightIdle.length
          ? (singleHeavy && !heavyWorker && lightIdle.length > 1 ? lightIdle.slice(1) : lightIdle)
          : (view || kind !== 'build' || orders[i] >= 10000) && idle.length ? idle : crew;
        free = able.reduce((a, b) => (load(b) < load(a) ? b : a));
        // A second build in a worker waits for the first one to finish
        // writing. Keep it here so whichever worker finishes first takes it.
        if (kind === 'build' && free.owes.size) continue;
        // While <= 30 m fine pieces are waiting, do not pack distant fine reads behind them.
        if (kind === 'fine' && urgentFine && orders[i] >= -7000 && free.at.size > 0) continue;
        if (free.at.size > (kind === 'fine' ? 3 : 1)) continue;
        first = i;
        break;
      }
      if (first < 0) return;
      const [job] = waiting.splice(first, 1);
      const { ask } = job;
      if (ask.do === 'unwrap') ask.have = [...pictures];
      if (ask.do === 'build') {
        this.deferred.delete(ask.work);
        if (!view && ask.spare && !this.needed.has(ask.work)) this.storing = ask.n;
        if (view && ask.spare && !ask.first) ask.first = view.keys.get(ask.work);
        else if (!view && ask.spare) {
          const want = this.neededKeys?.get(ask.work);
          if (want?.length) {
            const sig = [...want].sort().join('\0');
            if (this.firstTried.get(ask.work) !== sig) {
              ask.first = want;
              this.firstTried.set(ask.work, sig);
            } else {
              ask.first = [];
              this.firstTried.delete(ask.work);
            }
          }
        }
        ask.have = [...pictures];
        if (ask.work.kind === 'houses') ask.cover = cutCover(ask.work.box);
      }
      this.under.set(ask.n, job);
      free.at.add(ask.n);
      if (ask.do === 'build') {
        free.owes.add(ask.n);
        free.heavy = true;
      }
      free.worker.postMessage(ask);
      if (ask.do !== 'build') continue;
      ask.cover = null;
      // every square has its own
      if (!ask.first?.length && ask.work.kind === 'houses' && --this.housesLeft <= 0) layCover(null);
    }
  }

  private take(at: Set<number>, answer: Exclude<Answer, 'awake'>): void {
    if (answer.n === this.storing && ('kept' in answer || 'error' in answer)) this.storing = undefined;
    if ('kept' in answer) {
      this.kept.get(answer.n)?.({ blobs: answer.kept, pieces: answer.pieces || null });
      this.kept.delete(answer.n);
      if (this.waiting.length) this.hand();
      return;
    }
    at.delete(answer.n);
    const job = this.under.get(answer.n);
    // it had been built, but could not be put away
    if (!job) return void this.kept.get(answer.n)?.(NONE);
    this.under.delete(answer.n);
    if ('first' in answer) {
      if (job.ask.do !== 'build') throw new Error('Unexpected opening geometry');
      // This job still owes the browser a complete cache entry. A change
      // of view can bring it forward again before opening.
      const { work } = job.ask;
      this.first?.detail.delete(work);
      this.needed.delete(work);
      this.neededKeys?.delete(work);
      let accepted = 0;
      for (const [key, fine] of answer.first) {
        if ((this.first?.receive ?? this.onFirst)?.(work, key, fine) !== false) accepted++;
      }
      if (accepted > 0 && accepted === (job.ask.first?.length ?? 0)) this.firstTried.delete(work);
      this.deferred.add(work);
      job.ask.first = [];
      this.waiting.push(job);
    } else if ('error' in answer) {
      job.fail(new Error(answer.error));
      this.kept.get(answer.n)?.(NONE);
      this.kept.delete(answer.n);
    } else job.done(('built' in answer ? answer.built : 'fine' in answer ? answer.fine : answer.picture) as never);
    this.hand();
  }

  /** Where canvases cannot be used in workers the page does it all. */
  private async here(): Promise<void> {
    if (this.bench) return;
    this.bench = import(/* @vite-ignore */ builderUrl)
      .then((entry: typeof import('./builder.worker')) => entry.workshop()).then(({ Workshop }) => {
      const [open, site] = this.told as [Ask & { do: 'open' }, Ask & { do: 'site' }];
      const shop = new Workshop(open);
      shop.setSite(site.site);
      return shop;
    });
    const shop = await this.bench;
    for (;;) {
      while (!this.waiting.length) await new Promise((go) => setTimeout(go, 30));
      const orders = this.waiting.map((j) => j.order());
      const [{ ask, done, fail }] = this.waiting.splice(orders.indexOf(Math.min(...orders)), 1);
      await breath();
      try {
        if (ask.do === 'build') {
          const { built, kept } = await shop.build(ask.work, pictures);
          if (ask.work.kind === 'houses' && --this.housesLeft <= 0) layCover(null);
          done(built as never);
          this.kept.get(ask.n)?.({ blobs: await kept, pieces: null });
        }
        else if (ask.do === 'fine') done((await shop.fine(ask.work, ask.key, ask.blob)) as never);
        else if (ask.do === 'picture') done((await shop.picture(ask.key, ask.blob, ask.small)) as never);
      } catch (e) {
        fail(e as Error);
      }
    }
  }
}
