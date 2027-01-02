// GPU WebGL2 bit-exactness and main-thread task check for lossless WebP depth maps
// and exact RGBA SDF atlases (interiors base/detail, U-Bahn stations, inscription.webp).
// Usage: node scripts/check_depth_gpu.mjs [--webp-dir <dir>]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const args = process.argv.slice(2);
const dirIdx = args.indexOf('--webp-dir');
const webpDir = dirIdx >= 0 ? args[dirIdx + 1] : 'public/data/interiors';

function checkVp8lUntagged(buf, label) {
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF', label);
  assert.equal(buf.toString('ascii', 8, 12), 'WEBP', label);
  let pos = 12, sawVp8l = false;
  while (pos + 8 <= buf.length) {
    const cc = buf.toString('ascii', pos, pos + 4);
    const sz = buf.readUInt32LE(pos + 4);
    assert(!['ICCP', 'EXIF', 'XMP ', 'VP8 '].includes(cc), `${label}: forbidden chunk ${cc}`);
    if (cc === 'VP8L') sawVp8l = true;
    pos += 8 + sz + (sz & 1);
  }
  assert(sawVp8l, `${label}: missing VP8L chunk`);
}

function gitFile(ref, path) {
  return execFileSync('git', ['show', `${ref}:${path}`], { maxBuffer: 64 * 1024 * 1024 });
}

const rooms = JSON.parse(readFileSync('src/geometry/interiors.json', 'utf8')).map((r) => r.slug);
const stations = readdirSync('public/data/ubahn').filter((f) => f.endsWith('.depth.webp')).map((f) => f.replace('.depth.webp', '')).sort();

// Verify every WebP file has no ICCP/EXIF/XMP or lossy VP8 chunk before launching browser.
for (const slug of rooms) {
  const baseW = join(webpDir, slug, 'range.webp');
  if (existsSync(baseW)) {
    checkVp8lUntagged(readFileSync(baseW), baseW);
    for (let i = 0; i < 4; i++) checkVp8lUntagged(readFileSync(join(webpDir, slug, 'detail', `range${i}.webp`)), `${slug}/detail/range${i}.webp`);
  }
}
for (const st of stations) checkVp8lUntagged(readFileSync(`public/data/ubahn/${st}.depth.webp`), `ubahn/${st}.depth.webp`);
checkVp8lUntagged(readFileSync('public/data/inscription.webp'), 'inscription.webp');

const server = createServer((req, res) => {
  try {
    const url = req.url ?? '/';
    if (url === '/') {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end('<!doctype html><canvas id="c" width="16" height="16"></canvas>');
      return;
    }
    const mShopGz = /^\/shop-gz\/([^/]+)\/(range\.gz|detail\/range\.gz)$/.exec(url);
    if (mShopGz) {
      const p = `public/data/interiors/${mShopGz[1]}/${mShopGz[2]}`;
      const buf = existsSync(p) ? readFileSync(p) : gitFile('next95', p);
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(buf);
      return;
    }
    const mShopRaw = /^\/shop-raw\/([^/]+)\/(base|detail)$/.exec(url);
    if (mShopRaw) {
      const p = `public/data/interiors/${mShopRaw[1]}/${mShopRaw[2] === 'detail' ? 'detail/range.gz' : 'range.gz'}`;
      const gz = existsSync(p) ? readFileSync(p) : gitFile('next95', p);
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(gunzipSync(gz));
      return;
    }
    const mShopW = /^\/shop-webp\/([^/]+)\/(range\.webp|detail\/range[0-3]\.webp)$/.exec(url);
    if (mShopW) {
      const buf = readFileSync(join(webpDir, mShopW[1], mShopW[2]));
      res.writeHead(200, { 'content-type': 'image/webp' });
      res.end(buf);
      return;
    }
    const mUbOld = /^\/ubahn-old\/([^/]+)$/.exec(url);
    if (mUbOld) {
      const gz = gitFile('next95', `public/data/ubahn/${mUbOld[1]}.depth`);
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(gunzipSync(gz));
      return;
    }
    const mUbNew = /^\/ubahn-new\/([^/]+)$/.exec(url);
    if (mUbNew) {
      res.writeHead(200, { 'content-type': 'image/webp' });
      res.end(readFileSync(`public/data/ubahn/${mUbNew[1]}.depth.webp`));
      return;
    }
    if (url === '/insc-old') {
      res.writeHead(200, { 'content-type': 'image/png' });
      res.end(gitFile('next95', 'public/data/inscription.png'));
      return;
    }
    if (url === '/insc-new') {
      res.writeHead(200, { 'content-type': 'image/webp' });
      res.end(readFileSync('public/data/inscription.webp'));
      return;
    }
    res.writeHead(404);
    res.end('not found');
  } catch (e) {
    res.writeHead(500);
    res.end(String(e));
  }
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;
const { chromium } = createRequire('/home/schani/Work/neon-shoal/')('playwright-core');
const browser = await chromium.launch({
  executablePath: '/usr/bin/chromium',
  headless: true,
  args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
});

try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/`);

  // 1. GPU readback bit-exactness for ALL 30 shop rooms (base + 4 detail slices)
  const shopResult = await page.evaluate(async (slugs) => {
    const gl = document.getElementById('c').getContext('webgl2', { antialias: false, alpha: true });
    if (!gl) throw Error('No WebGL2');
    const target = gl.TEXTURE_2D_ARRAY;
    const tex = gl.createTexture();
    gl.bindTexture(target, tex);
    gl.texStorage3D(target, 1, gl.R8, 1920, 1296, 1);
    const fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, 0, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw Error('FBO incomplete for R8');
    const rb = new Uint8Array(1920 * 1296 * 4);
    const opts = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
    let totalPixels = 0;

    async function verifySlice(webpUrl, expected, w, h) {
      const blob = await (await fetch(webpUrl)).blob();
      const bmp = await createImageBitmap(blob, opts);
      try {
        if (bmp.width !== w || bmp.height !== h) throw Error(`Dim mismatch ${webpUrl}: ${bmp.width}x${bmp.height}`);
        gl.bindTexture(target, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texSubImage3D(target, 0, 0, 0, 0, w, h, 1, gl.RED, gl.UNSIGNED_BYTE, bmp);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
      } finally {
        bmp.close();
      }
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, rb);
      const n = w * h;
      for (let i = 0; i < n; i++) {
        if (rb[i << 2] !== expected[i]) {
          throw Error(`GPU mismatch in ${webpUrl} at px ${i}: got ${rb[i << 2]} expected ${expected[i]}`);
        }
      }
      totalPixels += n;
    }

    for (const slug of slugs) {
      const baseExp = new Uint8Array(await (await fetch(`/shop-raw/${slug}/base`)).arrayBuffer());
      await verifySlice(`/shop-webp/${slug}/range.webp`, baseExp, 1920, 1296);
      const detExp = new Uint8Array(await (await fetch(`/shop-raw/${slug}/detail`)).arrayBuffer());
      for (let i = 0; i < 4; i++) {
        await verifySlice(`/shop-webp/${slug}/detail/range${i}.webp`, detExp.subarray(i * 1920 * 1200, (i + 1) * 1920 * 1200), 1920, 1200);
      }
    }
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return { rooms: slugs.length, totalPixels };
  }, rooms);
  console.log(`PASS interiors GPU readback: ${shopResult.rooms} rooms, ${shopResult.totalPixels} pixels, 0 mismatches`);

  // 2. Alternating A/B main-thread frame-gap & upload timing (base + detail)
  const timing = await page.evaluate(async () => {
    const gl = document.getElementById('c').getContext('webgl2');
    const target = gl.TEXTURE_2D_ARRAY;
    const tex = gl.createTexture();
    gl.bindTexture(target, tex);
    gl.texStorage3D(target, 1, gl.R8, 1920, 1296, 4);
    const opts = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
    const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

    async function measureRun(fn) {
      const gaps = [];
      let running = true, last = performance.now();
      const tick = () => {
        const now = performance.now();
        gaps.push(now - last);
        last = now;
        if (running) requestAnimationFrame(tick);
      };
      const longTasks = [];
      const po = new PerformanceObserver((list) => {
        for (const e of list.getEntries()) longTasks.push(e.duration);
      });
      po.observe({ type: 'longtask' });
      requestAnimationFrame(tick);
      await nextFrame();
      const t0 = performance.now();
      const syncMs = await fn();
      const wallMs = performance.now() - t0;
      await nextFrame();
      await nextFrame();
      running = false;
      po.disconnect();
      return {
        wallMs: +wallMs.toFixed(1),
        syncMs: +syncMs.toFixed(1),
        maxGap: +Math.max(0, ...gaps).toFixed(1),
        maxLongTask: +Math.max(0, ...longTasks).toFixed(1),
      };
    }

    async function loadBaseGz(slug) {
      const r = await fetch(`/shop-gz/${slug}/range.gz`);
      const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      const bytes = new Uint8Array(buf);
      await nextFrame();
      const t = performance.now();
      gl.bindTexture(target, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage3D(target, 0, 0, 0, 0, 1920, 1296, 1, gl.RED, gl.UNSIGNED_BYTE, bytes);
      return performance.now() - t;
    }

    async function loadBaseWebp(slug) {
      const blob = await (await fetch(`/shop-webp/${slug}/range.webp`)).blob();
      const bmp = await createImageBitmap(blob, opts);
      await nextFrame();
      const t = performance.now();
      gl.bindTexture(target, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texSubImage3D(target, 0, 0, 0, 0, 1920, 1296, 1, gl.RED, gl.UNSIGNED_BYTE, bmp);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
      bmp.close();
      return performance.now() - t;
    }

    async function loadDetailGz(slug) {
      const r = await fetch(`/shop-gz/${slug}/detail/range.gz`);
      const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      const bytes = new Uint8Array(buf);
      let maxSync = 0;
      for (let i = 0; i < 4; i++) {
        await nextFrame();
        const t = performance.now();
        gl.bindTexture(target, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texSubImage3D(target, 0, 0, 0, i, 1920, 1200, 1, gl.RED, gl.UNSIGNED_BYTE,
          bytes.subarray(i * 1920 * 1200, (i + 1) * 1920 * 1200));
        maxSync = Math.max(maxSync, performance.now() - t);
      }
      return maxSync;
    }

    async function loadDetailWebp(slug) {
      const blobs = await Promise.all([0, 1, 2, 3].map((n) => fetch(`/shop-webp/${slug}/detail/range${n}.webp`).then((r) => r.blob())));
      let maxSync = 0;
      for (let i = 0; i < 4; i++) {
        const bmp = await createImageBitmap(blobs[i], opts);
        await nextFrame();
        const t = performance.now();
        gl.bindTexture(target, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
        gl.texSubImage3D(target, 0, 0, 0, i, 1920, 1200, 1, gl.RED, gl.UNSIGNED_BYTE, bmp);
        gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.BROWSER_DEFAULT_WEBGL);
        bmp.close();
        maxSync = Math.max(maxSync, performance.now() - t);
      }
      return maxSync;
    }

    // Warmup
    await loadBaseGz('altmann'); await loadBaseWebp('altmann');
    const baseGz = [], baseW = [], detGz = [], detW = [];
    for (let k = 0; k < 4; k++) {
      baseGz.push(await measureRun(() => loadBaseGz('altmann')));
      baseW.push(await measureRun(() => loadBaseWebp('altmann')));
      detGz.push(await measureRun(() => loadDetailGz('altmann')));
      detW.push(await measureRun(() => loadDetailWebp('altmann')));
    }
    gl.deleteTexture(tex);
    return { baseGz, baseW, detGz, detW };
  });
  const med = (arr, k) => arr.map((x) => x[k]).sort((a, b) => a - b)[arr.length >> 1];
  const hi = (arr, k) => Math.max(...arr.map((x) => x[k]));
  console.log('TIMING (altmann, 4 alternating A/B pairs):');
  for (const [label, arr] of [['base gz  ', timing.baseGz], ['base webp', timing.baseW], ['det  gz  ', timing.detGz], ['det  webp', timing.detW]]) {
    console.log(`  ${label}: wall med=${med(arr,'wallMs')}ms | syncUpload med=${med(arr,'syncMs')}ms | maxFrameGap med=${med(arr,'maxGap')}ms max=${hi(arr,'maxGap')}ms | maxLongTask=${hi(arr,'maxLongTask')}ms`);
  }

  // 3. ALL 9 U-Bahn stations through real createImageBitmap + strip unpackDepth
  const ubResult = await page.evaluate(async (halls) => {
    const W = 3840, H = 3648, indexBytes = 960 * 880 * 2, stripH = 128;
    const opts = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
    let totalPixels = 0, maxChunkMs = 0;
    for (const hall of halls) {
      const [oldRaw, blob] = await Promise.all([
        fetch(`/ubahn-old/${hall}`).then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
        fetch(`/ubahn-new/${hall}`).then((r) => r.blob()),
      ]);
      const bitmap = await createImageBitmap(blob, opts);
      const canvas = new OffscreenCanvas(W, stripH);
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(bitmap, 0, 0, 1536, 128, 0, 0, 1536, 128);
      const sdfRgba = ctx.getImageData(0, 0, 1536, 128).data;
      const sdf = new Uint8Array(128 * 1536);
      for (let i = 0; i < sdf.length; i++) sdf[i] = sdfRgba[i << 2];
      // Verify SDF bit-exact
      for (let i = 0; i < sdf.length; i++) {
        if (sdf[i] !== oldRaw[indexBytes + i]) throw Error(`Ubahn SDF mismatch at ${hall} px ${i}`);
      }
      totalPixels += sdf.length;

      const size = 1 << 17, mask = size - 1;
      const slots = new Int32Array(size).fill(-1);
      const k0 = new Uint32Array(65536), k1 = new Uint32Array(65536);
      const k2 = new Uint32Array(65536), k3 = new Uint32Array(65536);
      const indices = new Uint8Array(indexBytes);
      let count = 0;
      let chunkStart = performance.now();
      for (let sy = 128; sy < H; sy += stripH) {
        if (sy > 128 && (((sy - 128) / stripH) & 7) === 0) {
          maxChunkMs = Math.max(maxChunkMs, performance.now() - chunkStart);
          await new Promise((r) => setTimeout(r, 0));
          chunkStart = performance.now();
        }
        const rows = Math.min(stripH, H - sy);
        ctx.drawImage(bitmap, 0, sy, W, rows, 0, 0, W, rows);
        const rgba = ctx.getImageData(0, 0, W, rows).data;
        const tRows = rows >> 2, baseTy = (sy - 128) >> 2;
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
            let slot = (h ^ (h >>> 16)) & mask, id;
            for (;;) {
              const cur = slots[slot];
              if (cur === -1) { id = count++; slots[slot] = id; k0[id] = a; k1[id] = b; k2[id] = c; k3[id] = d; break; }
              if (k0[cur] === a && k1[cur] === b && k2[cur] === c && k3[cur] === d) { id = cur; break; }
              slot = (slot + 1) & mask;
            }
            const out = (outRow + tx) << 1;
            indices[out] = id & 255;
            indices[out + 1] = id >>> 8;
          }
        }
      }
      maxChunkMs = Math.max(maxChunkMs, performance.now() - chunkStart);
      bitmap.close();
      const dictRows = Math.ceil((count * 16) / 1536);
      const masks = new Uint8Array((128 + dictRows) * 1536);
      masks.set(sdf, 0);
      const view = new DataView(masks.buffer, 128 * 1536);
      for (let i = 0; i < count; i++) {
        const off = i << 4;
        view.setUint32(off, k0[i], true);
        view.setUint32(off + 4, k1[i], true);
        view.setUint32(off + 8, k2[i], true);
        view.setUint32(off + 12, k3[i], true);
      }
      if (indexBytes + masks.byteLength + W * H > 16 * 1024 * 1024) throw Error('GPU budget exceeded: ' + hall);
      // Compare every single depth pixel against old dictionary lookup!
      const oldTiles = indexBytes + 128 * 1536;
      const newTiles = 128 * 1536;
      for (let ty = 0; ty < 880; ty++) {
        for (let tx = 0; tx < 960; tx++) {
          const idxOff = (ty * 960 + tx) << 1;
          const oldId = oldRaw[idxOff] | (oldRaw[idxOff + 1] << 8);
          const newId = indices[idxOff] | (indices[idxOff + 1] << 8);
          const oo = oldTiles + (oldId << 4), no = newTiles + (newId << 4);
          for (let k = 0; k < 16; k++) {
            if (masks[no + k] !== oldRaw[oo + k]) throw Error(`Ubahn depth mismatch at ${hall} tile (${tx},${ty}) px ${k}`);
          }
        }
      }
      totalPixels += 880 * 960 * 16;
    }
    return { halls: halls.length, totalPixels, maxChunkMs: +maxChunkMs.toFixed(1) };
  }, stations);
  console.log(`PASS ubahn browser decode+dedup: ${ubResult.halls} stations, ${ubResult.totalPixels} pixels, 0 mismatches, maxChunk=${ubResult.maxChunkMs}ms`);

  // 4. inscription.webp GPU RGBA8 readback (including RGB under alpha == 0)
  const inscResult = await page.evaluate(async () => {
    const gl = document.getElementById('c').getContext('webgl2');
    const opts = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    async function readTex(url) {
      const blob = await (await fetch(url)).blob();
      const bmp = await createImageBitmap(blob, opts);
      const w = bmp.width, h = bmp.height;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
      bmp.close();
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      const out = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, out);
      gl.deleteFramebuffer(fbo);
      gl.deleteTexture(tex);
      return out;
    }
    const [a, b] = await Promise.all([readTex('/insc-old'), readTex('/insc-new')]);
    if (a.length !== b.length) throw Error('Length mismatch');
    for (let i = 0; i < a.length; i++) {
      if (a[i] !== b[i]) throw Error(`inscription GPU RGBA mismatch at byte ${i}: png=${a[i]} webp=${b[i]}`);
    }
    return { bytes: a.length };
  });
  console.log(`PASS inscription GPU RGBA8 readback: ${inscResult.bytes} bytes (incl. alpha==0 RGB), 0 mismatches`);
} finally {
  await browser.close();
  server.close();
}
