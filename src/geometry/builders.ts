import type { BuiltHero, City, HeroName } from './heroWorks';
import type { BuiltHouses, Houses, Share } from './houseWorks';

/** Workers that build the houses and the landmarks, each job as soon as one of them is free. */

export type Job = HeroName | Share;
export interface Order { jobs: Job[]; city: City; houses: Houses; /** of this page alone */ key: string }
export type Built = BuiltHero | BuiltHouses;

/** Half of the cores of many machines are slow, and all share the memory: with a worker for each it takes longer. */
const crew = (): number => {
  const cores = navigator.hardwareConcurrency || 4;
  return cores >= 8 ? Math.min(8, Math.ceil(cores * 0.55)) : Math.max(2, cores - 2);
};

export class Builders {
  private readonly list: Worker[];
  /** they can work even while the page is busy */
  readonly awake: Promise<unknown>;

  constructor() {
    const able = typeof OffscreenCanvas !== 'undefined' && !!navigator.locks;
    this.list = able ? Array.from({ length: crew() }, () => new Worker(new URL('./builder.worker.ts', import.meta.url), { type: 'module' })) : [];
    this.awake = Promise.all(this.list.map((w) => new Promise((done) => { w.onmessage = done; w.onerror = done; })));
  }

  /** The results in the order of the jobs, which should begin with the longest. */
  start(jobs: Job[], city: City, houses: Houses): Array<Promise<Built>> {
    const settle: Array<{ done: (b: Built) => void; fail: (e: Error) => void }> = [];
    const results = jobs.map(() => new Promise<Built>((done, fail) => settle.push({ done, fail })));
    if (!this.list.length) void this.here(jobs, city, houses, settle);
    const order: Order = { jobs, city, houses, key: crypto.randomUUID() };
    for (const w of this.list) {
      w.onerror = (e) => settle.forEach(({ fail }) => fail(new Error(`builders: ${e.message}`)));
      w.onmessage = ({ data }: MessageEvent<{ job: number; built: Built }>) => settle[data.job].done(data.built);
      w.postMessage(order);
    }
    // all at once: the locks on its jobs go with a worker, and another would do them again
    void Promise.allSettled(results).then(() => this.list.forEach((w) => w.terminate()));
    return results;
  }

  /** Where canvases cannot be used in workers the page does it all. */
  private async here(jobs: Job[], city: City, houses: Houses, settle: Array<{ done: (b: Built) => void; fail: (e: Error) => void }>): Promise<void> {
    const [{ heroWorks }, { houseWorks }] = await Promise.all([import('./heroWorks'), import('./houseWorks')]);
    const build = heroWorks(city);
    for (const [i, job] of jobs.entries())
      try {
        settle[i].done(typeof job === 'string' ? build(job).hero : (await houseWorks(houses, job)).built);
      } catch (e) {
        settle[i].fail(e as Error);
      }
  }
}
