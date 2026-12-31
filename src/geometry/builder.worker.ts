import { runsOf } from '../render/runs';
import type { Result, Welded } from '../render/weld';
import type { Answer, Ask } from './builders';
import { FONTS } from './shopLetters';
import { Workshop, type Built } from './works';

const worker = self as unknown as { document: unknown; onmessage: (e: MessageEvent<Ask>) => void; postMessage: (m: Answer, t?: Transferable[]) => void };

// The landmarks draw their textures on canvases, and all are read back: they stay off the graphics card, whose answers would come by way of the busy page.
const context = OffscreenCanvas.prototype.getContext as (kind: string, o?: object) => OffscreenCanvasRenderingContext2D;
OffscreenCanvas.prototype.getContext = function (this: OffscreenCanvas, kind: string, o?: object) {
  return context.call(this, kind, { ...o, willReadFrequently: true });
} as unknown as typeof OffscreenCanvas.prototype.getContext;
worker.document = { createElement: () => new OffscreenCanvas(1, 1) };

/** The first drawing in a worker, and the first letters of each face, wait until the page has nothing to do. It is about to be busy for seconds: both are done at once. */
const FACES = [
  '"Times New Roman", serif', '600 # "Times New Roman", "Nimbus Roman", Georgia, serif', 'italic 500 # "Times New Roman", "Nimbus Roman", Georgia, serif', '700 # "Times New Roman", Georgia, serif', '600 # Georgia, serif',
  'italic # Georgia,serif', '"UnifrakturCook","Old English Text MT","Luminari","Zapfino",serif', '600 # "Gill Sans","Helvetica Neue",Arial,sans-serif', '600 # "Helvetica Neue",Arial,sans-serif', '"Hoefler Text", Garamond, "Times New Roman", serif',
  '700 # Arial, sans-serif', '# Arial, sans-serif', 'italic 600 # Georgia, serif', '700 # "Arial Narrow", Arial, sans-serif', ...Object.values(FONTS),
];
{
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
}
worker.postMessage('awake');

/** Measures the shapes that go to the page; those in storage do without, it is quickly done. */
const measured = <W extends Welded>(w: W | null): ArrayBuffer[] => (w ? [(w.runs = runsOf(w)).buffer as ArrayBuffer] : []);
const measuredAll = ({ parcel }: Built): ArrayBuffer[] => [...new Set(parcel.meshes.flatMap((m) => (m.userData.shape as Result | undefined) ?? []))].flatMap((s) => [s.near, s.coarse].flatMap(measured));

let shop: Workshop;
let last: Promise<unknown> = Promise.resolve();
worker.onmessage = ({ data }) => {
  if (data.do === 'open') shop = new Workshop(data);
  else if (data.do === 'site') shop.setSite(data.site);
  else if (data.do === 'fine') void shop.fine(data.work, data.key, data.blob).then((fine) => worker.postMessage({ n: data.n, fine }, fine?.flatMap((w) => [...[...w.arrays, w.index].map((a) => a.buffer as ArrayBuffer), ...measured(w)])));
  else if (data.do === 'picture') void shop.picture(data.key, data.blob, data.small).then((picture) => worker.postMessage({ n: data.n, picture }, picture ? [picture.buffer] : []));
  else if (data.do === 'unwrap') void shop.unwrap(data.work, data.blob, data.common, new Set(data.have)).then((all) => worker.postMessage({ n: data.n, built: all && all.built }, all ? [...all.moved, ...measuredAll(all.built)] : []));
  else {
    const { n, work, have, cover, spare } = data;
    // one after the other: they share what they draw with, and what is not put away yet takes up memory
    last = last.then(async () => {
      const { built, moved, kept } = await shop.build(work, new Set(have), cover);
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
self.addEventListener('unhandledrejection', (e) => {
  e.preventDefault();
  setTimeout(() => { throw (e as PromiseRejectionEvent).reason; });
});
