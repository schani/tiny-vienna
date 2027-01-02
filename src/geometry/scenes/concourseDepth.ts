const W = 3840, H = 3648, INDEX_BYTES = 960 * 880 * 2, STRIP_H = 16;

/** Rebuild the 4x4 tile dictionary from a lossless WebP hall depth sheet.
 * Runs in 64-row strips (~1 MB scratch) inside a worker via OffscreenCanvas,
 * or on the main thread yielding every `yieldMs` milliseconds as a fallback. */
export async function unpackHallDepth(
  blob: Blob,
  yieldMs = 0,
): Promise<{ indices: Uint8Array<ArrayBuffer>; masks: Uint8Array<ArrayBuffer> }> {
  const bitmap = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  try {
    if (bitmap.width !== W || bitmap.height !== H) throw Error('Invalid hall depth image');
    const canvas = typeof OffscreenCanvas !== 'undefined'
      ? new OffscreenCanvas(W, STRIP_H)
      : Object.assign(document.createElement('canvas'), { width: W, height: STRIP_H });
    const ctx = canvas.getContext('2d', { willReadFrequently: true }) as
      OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
    if (!ctx) throw Error('Missing 2D context for hall depth');

    let sliceStart = performance.now();
    const maybeYield = async () => {
      if (yieldMs > 0 && performance.now() - sliceStart >= yieldMs) {
        await new Promise((r) => setTimeout(r, 0));
        sliceStart = performance.now();
      }
    };

    const sdf = new Uint8Array(128 * 1536);
    for (let sy = 0; sy < 128; sy += STRIP_H) {
      await maybeYield();
      ctx.drawImage(bitmap, 0, sy, 1536, STRIP_H, 0, 0, 1536, STRIP_H);
      const sdfRgba = ctx.getImageData(0, 0, 1536, STRIP_H).data;
      const base = sy * 1536, n = STRIP_H * 1536;
      for (let i = 0; i < n; i++) sdf[base + i] = sdfRgba[i << 2];
    }
    await maybeYield();

    const size = 1 << 17, mask = size - 1;
    const slots = new Int32Array(size).fill(-1);
    const k0 = new Uint32Array(65536), k1 = new Uint32Array(65536);
    const k2 = new Uint32Array(65536), k3 = new Uint32Array(65536);
    const indices = new Uint8Array(INDEX_BYTES);
    let count = 0;
    for (let sy = 128; sy < H; sy += STRIP_H) {
      await maybeYield();
      const rows = Math.min(STRIP_H, H - sy);
      ctx.drawImage(bitmap, 0, sy, W, rows, 0, 0, W, rows);
      const rgba = ctx.getImageData(0, 0, W, rows).data;
      const tRows = rows >> 2;
      const baseTy = (sy - 128) >> 2;
      for (let ly = 0; ly < tRows; ly++) {
        const y0 = (ly << 2) * W, y1 = y0 + W, y2 = y1 + W, y3 = y2 + W;
        const outRow = (baseTy + ly) * 960;
        for (let tx = 0; tx < 960; tx++) {
          const x = tx << 2;
          const o0 = (y0 + x) << 2, o1 = (y1 + x) << 2, o2 = (y2 + x) << 2, o3 = (y3 + x) << 2;
          const a = (rgba[o0] | (rgba[o0 + 4] << 8) | (rgba[o0 + 8] << 16) | (rgba[o0 + 12] << 24)) >>> 0;
          const b = (rgba[o1] | (rgba[o1 + 4] << 8) | (rgba[o1 + 8] << 16) | (rgba[o1 + 12] << 24)) >>> 0;
          const c = (rgba[o2] | (rgba[o2 + 4] << 8) | (rgba[o2 + 8] << 16) | (rgba[o2 + 12] << 24)) >>> 0;
          const d = (rgba[o3] | (rgba[o3 + 4] << 8) | (rgba[o3 + 8] << 16) | (rgba[o3 + 12] << 24)) >>> 0;
          const h = (Math.imul(a, 0x9e3779b1) ^ Math.imul(b, 0x85ebca77) ^ Math.imul(c, 0xc2b2ae3d) ^ Math.imul(d, 0x27d4eb2f)) >>> 0;
          let slot = (h ^ (h >>> 16)) & mask;
          let id: number;
          for (;;) {
            const cur = slots[slot];
            if (cur === -1) {
              if (count >= 65536) throw Error('Too many distinct hall depth tiles');
              id = count++;
              slots[slot] = id;
              k0[id] = a; k1[id] = b; k2[id] = c; k3[id] = d;
              break;
            }
            if (k0[cur] === a && k1[cur] === b && k2[cur] === c && k3[cur] === d) { id = cur; break; }
            slot = (slot + 1) & mask;
          }
          const out = (outRow + tx) << 1;
          indices[out] = id & 255;
          indices[out + 1] = id >>> 8;
        }
      }
    }
    await maybeYield();
    const dictRows = Math.ceil((count * 16) / 1536);
    const masks = new Uint8Array((128 + dictRows) * 1536);
    masks.set(sdf, 0);
    const view = new DataView(masks.buffer, 128 * 1536);
    for (let i = 0; i < count; i++) {
      if ((i & 4095) === 0) await maybeYield();
      const off = i << 4;
      view.setUint32(off, k0[i], true);
      view.setUint32(off + 4, k1[i], true);
      view.setUint32(off + 8, k2[i], true);
      view.setUint32(off + 12, k3[i], true);
    }
    if (INDEX_BYTES + masks.byteLength + W * H > 16 * 1024 * 1024) throw Error('Invalid hall depth table');
    return { indices, masks };
  } finally {
    bitmap.close();
  }
}
