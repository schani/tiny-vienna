import { need } from '../../need';
import { half, squeeze } from '../../render/squeeze';

/** Unpacks a picture and squeezes it into the blocks graphics cards read (BC1, BC3 where it has gaps), with all smaller versions. */

export interface Ask { url: string; /** width and height of one picture; they lie side by side in the file */ side: number; many: number; columns?: number; gaps: boolean; blocks: boolean; priority?: RequestPriority }
export interface Answer { url: string; /** [picture][size] */ sizes: Uint8Array[][]; error?: string }

self.onmessage = async ({ data: q }: MessageEvent<Ask>) => {
  try {
    const map = await need(q.url, async (r) => createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), q.priority ? { priority: q.priority } : undefined);
    const sizes: Uint8Array[][] = [];
    for (let i = 0; i < q.many; i++) {
      const c = new OffscreenCanvas(q.side, q.side), x = c.getContext('2d', { willReadFrequently: true })!;
      const s = q.columns ? map.width / q.columns : map.height;
      x.drawImage(map, (i % (q.columns ?? q.many)) * s, Math.floor(i / (q.columns ?? q.many)) * s, s, s, 0, 0, q.side, q.side);
      let a = x.getImageData(0, 0, q.side, q.side).data as Uint8ClampedArray;
      const row: Uint8Array[] = [];
      for (let n = q.side; ; n >>= 1) {
        row.push(q.blocks ? squeeze(a, n, q.gaps) : new Uint8Array(a));
        if (n === 1) break;
        a = half(a, n);
      }
      sizes.push(row);
    }
    map.close();
    self.postMessage({ url: q.url, sizes } satisfies Answer, { transfer: sizes.flat().map((s) => s.buffer) });
  } catch (e) {
    self.postMessage({ url: q.url, sizes: [], error: String(e) } satisfies Answer);
  }
};
