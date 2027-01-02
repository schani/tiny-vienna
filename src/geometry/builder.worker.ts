import { runsOf } from '../render/runs';
import type { Result, Welded } from '../render/weld';
import type { Answer, Ask } from './builders';
import { fetchFine, fetchPicture, recallKept, unwrapPart } from './drawers';
import { FONTS } from './fontFaces';
import type { Built, Site, Workshop } from './works';

// On browsers without OffscreenCanvas, the page imports this same module
// for its Workshop. Only workers install the canvas adapter and handlers.
export const workshop = () => import('./works');

let warmCanvas: (() => void) | null = null;
const worker = self as unknown as { document: unknown; onmessage: (e: MessageEvent<Ask>) => void; postMessage: (m: Answer, t?: Transferable[]) => void };

// The landmarks draw their textures on canvases, and all are read back: they stay off the graphics card, whose answers would come by way of the busy page.
if (typeof window === 'undefined') {
  const context = OffscreenCanvas.prototype.getContext as (kind: string, o?: object) => OffscreenCanvasRenderingContext2D;
  OffscreenCanvas.prototype.getContext = function (this: OffscreenCanvas, kind: string, o?: object) {
    return context.call(this, kind, { ...o, willReadFrequently: true });
  } as unknown as typeof OffscreenCanvas.prototype.getContext;
  worker.document = { createElement: () => new OffscreenCanvas(1, 1) };

  /** The first drawing in a worker, and the first letters of each face, wait until the page has nothing to do. Warm them only when this worker actually opens the workshop, not while unwrapping shipped parts. */
  const FACES = [
    '"Times New Roman", serif', '600 # "Times New Roman", "Nimbus Roman", Georgia, serif', 'italic 500 # "Times New Roman", "Nimbus Roman", Georgia, serif', '700 # "Times New Roman", Georgia, serif', '600 # Georgia, serif',
    'italic # Georgia,serif', '"UnifrakturCook","Old English Text MT","Luminari","Zapfino",serif', '600 # "Gill Sans","Helvetica Neue",Arial,sans-serif', '600 # "Helvetica Neue",Arial,sans-serif', '"Hoefler Text", Garamond, "Times New Roman", serif',
    '700 # Arial, sans-serif', '# Arial, sans-serif', 'italic 600 # Georgia, serif', '700 # "Arial Narrow", Arial, sans-serif', ...Object.values(FONTS),
  ];
  let warmed = false;
  warmCanvas = () => {
    if (warmed) return;
    warmed = true;
    const g = new OffscreenCanvas(32, 32).getContext('2d')!, fade = g.createLinearGradient(0, 0, 0, 32);
    fade.addColorStop(0, '#fff');
    fade.addColorStop(1, 'rgba(0,0,0,0.5)');
    g.fillStyle = fade;
    g.fillRect(0, 0, 32, 32);
    for (const f of FACES) {
      g.font = f.includes('#') ? f.replace('#', '16px') : `16px ${f}`;
      g.measureText('Wäß');
      g.fillText('Wäß', 2, 20);
    }
    g.getImageData(0, 0, 1, 1);
  };
  worker.postMessage('awake');
}

/** Measures the shapes that go to the page; those in storage do without, it is quickly done. */
const measured = <W extends Welded>(w: W | null): ArrayBuffer[] => (w ? [(w.runs = runsOf(w)).buffer as ArrayBuffer] : []);
const transfers = (w: Welded) => {
  const all = [...w.arrays, w.index];
  if (w.copies) all.push(w.copies.matrix);
  if (w.copies?.color) all.push(w.copies.color);
  return [...all.map(a => a.buffer as ArrayBuffer), ...measured(w)];
};
const measuredAll = ({ parcel }: Built): ArrayBuffer[] => [...new Set(parcel.meshes.flatMap((m) => (m.userData.shape as Result | undefined) ?? []))].flatMap((s) => [s.near, s.coarse].flatMap(measured));

let opened: (Ask & { do: 'open' }) | null = null;
let site: Site | null = null;
let siteReady!: () => void;
const hasSite = new Promise<void>((go) => (siteReady = go));
let shopP: Promise<Workshop> | null = null;
const getShop = (): Promise<Workshop> =>
  (shopP ??= workshop().then(({ Workshop: W }) => {
    warmCanvas?.();
    const shop = new W(opened!);
    if (site) shop.setSite(site);
    return shop;
  }));

let last: Promise<unknown> = Promise.resolve();
if (typeof window === 'undefined') worker.onmessage = ({ data }) => {
  if (data.do === 'open') {
    opened = data;
    if (data.now) void getShop();
  } else if (data.do === 'site') {
    site = data.site;
    siteReady();
    if (shopP) void shopP.then((s) => s.setSite(data.site));
  } else if (data.do === 'fine') {
    void hasSite.then(() => fetchFine(site!.mark, data.work, data.key, data.blob)).then((fine) => worker.postMessage({ n: data.n, fine }, fine?.flatMap(transfers)));
  } else if (data.do === 'picture') {
    void hasSite.then(() => fetchPicture(site!.mark, data.key, data.blob, data.small)).then((picture) => worker.postMessage({ n: data.n, picture }, picture ? [picture.buffer] : []));
  } else if (data.do === 'unwrap') {
    void unwrapPart(data.work, data.blob, data.common, new Set(data.have)).then((all) => worker.postMessage({ n: data.n, built: all && all.built }, all ? [...all.moved, ...measuredAll(all.built)] : []));
  } else {
    const { n, work, have, cover, spare } = data;
    // one after the other: they share what they draw with, and what is not put away yet takes up memory
    last = last.then(async () => {
      await hasSite;
      const haveSet = new Set(have);
      const old = await recallKept(site!.mark, work.id, haveSet);
      if (old) {
        if (spare) {
          for (const buf of old.moved) (buf as ArrayBuffer & { transfer?: (n: number) => void }).transfer?.(0);
          worker.postMessage({ n, built: null });
        } else worker.postMessage({ n, built: old.built }, [...old.moved, ...measuredAll(old.built)]);
        worker.postMessage({ n, kept: {}, pieces: false });
        return;
      }
      const shop = await getShop();
      if (data.first?.length) {
        const first = await shop.first(work, data.first, cover);
        const buffers = first.flatMap(([, list]) => list.flatMap(transfers));
        worker.postMessage({ n, first }, [...new Set(buffers)]);
        return;
      }
      const { built, moved, kept } = await shop.build(work, haveSet, cover);
      if (spare) {
        for (const buf of moved) (buf as ArrayBuffer & { transfer?: (n: number) => void }).transfer?.(0);
        worker.postMessage({ n, built: null });
      } else worker.postMessage({ n, built }, [...moved, ...measuredAll(built)]);
      worker.postMessage({ n, kept: await kept, pieces: spare && built.pieces });
      // one part that cannot be built leaves a gap, not an empty city
    }).catch((e) => worker.postMessage({ n, error: String((e as Error).stack ?? e) }));
  }
};
/** An error in here must reach the page like any other. */
if (typeof window === 'undefined') self.addEventListener('unhandledrejection', (e) => {
  e.preventDefault();
  setTimeout(() => { throw (e as PromiseRejectionEvent).reason; });
});
