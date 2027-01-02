// GPU WebGL2 bit-exactness and main-thread task check for lossless WebP depth maps
// and exact RGBA SDF atlases (interiors base/detail, U-Bahn stations, inscription.webp).
// Usage: node scripts/check_depth_gpu.mjs [--webp-dir <dir>] [--raw-dir <unconverted-interiors>] [--shops-only]
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { build, stop } from 'esbuild';

const args = process.argv.slice(2);
const dirIdx = args.indexOf('--webp-dir');
const webpDir = dirIdx >= 0 ? args[dirIdx + 1] : 'public/data/interiors';
const rawIndex = args.indexOf('--raw-dir');
const rawDir = rawIndex >= 0 ? args[rawIndex + 1] : 'public/data/interiors';
const ubahnOnly = args.includes('--ubahn-only');

const depthBundle = await build({
  entryPoints: ['src/geometry/scenes/concourseDepth.ts'],
  bundle: true,
  format: 'esm',
  write: false,
});
await stop();
const concourseDepthJs = depthBundle.outputFiles[0].text;
const depthWorkerJs = `
import { unpackHallDepth } from '/concourseDepth.js';
self.onmessage = async ({ data: { id, blob } }) => {
  try {
    const { indices, masks } = await unpackHallDepth(blob);
    postMessage({ id, indices, masks }, { transfer: [indices.buffer, masks.buffer] });
  } catch (e) {
    postMessage({ id, error: String(e) });
  }
};
`;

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

const registry = JSON.parse(readFileSync('src/geometry/interiors.json', 'utf8'));
const rooms = registry.map(r => r.slug);
const revised = new Set(registry.filter(r => r.lateral || r.display).map(r => r.slug));
const displays = rooms.filter(slug => existsSync(join(webpDir, slug, 'display/range.webp')));
const stations = readdirSync('public/data/ubahn').filter((f) => f.endsWith('.depth.webp')).map((f) => f.replace('.depth.webp', '')).sort();

// Verify every WebP file has no ICCP/EXIF/XMP or lossy VP8 chunk before launching browser.
for (const slug of rooms) {
  const baseW = join(webpDir, slug, 'range.webp');
  if (existsSync(baseW)) {
    checkVp8lUntagged(readFileSync(baseW), baseW);
    if (displays.includes(slug)) {
      const rear = join(webpDir, slug, 'display/range.webp');
      checkVp8lUntagged(readFileSync(rear), rear);
      continue;
    }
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
    if (url === '/concourseDepth.js') {
      res.writeHead(200, { 'content-type': 'text/javascript' });
      res.end(concourseDepthJs);
      return;
    }
    if (url === '/depthWorker.js') {
      res.writeHead(200, { 'content-type': 'text/javascript' });
      res.end(depthWorkerJs);
      return;
    }
    const mShopGz = /^\/shop-gz\/([^/]+)\/(range\.gz|detail\/range\.gz)$/.exec(url);
    if (mShopGz) {
      const p = `${rawDir}/${mShopGz[1]}/${mShopGz[2]}`;
      const buf = existsSync(p) ? readFileSync(p) : gitFile('next95', p);
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(buf);
      return;
    }
    const mShopRaw = /^\/shop-raw\/([^/]+)\/(base|detail|display)$/.exec(url);
    if (mShopRaw && revised.has(mShopRaw[1]) && rawIndex < 0) {
      // New captures have no corresponding gzip in next95. Decode their
      // lossless samples independently of the browser. Honour --raw-dir
      // when comparing a finished build against its own unconverted data.
      const [, slug, bank] = mShopRaw;
      const files = bank === 'detail' ? [0,1,2,3].map(i => 'detail/range' + i + '.webp') :
        [bank === 'display' ? 'display/range.webp' : 'range.webp'];
      const tiles = files.map(file => execFileSync('magick',
        [join(webpDir, slug, file), '-channel', 'R', '-separate', '-depth', '8', 'gray:-'], { maxBuffer: 3000000 }));
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(Buffer.concat(tiles));
      return;
    }
    if (mShopRaw) {
      const p = `${rawDir}/${mShopRaw[1]}/${mShopRaw[2] === 'base' ? 'range.gz' : mShopRaw[2] + '/range.gz'}`;
      const gz = existsSync(p) ? readFileSync(p) : gitFile('next95', p);
      res.writeHead(200, { 'content-type': 'application/octet-stream' });
      res.end(gunzipSync(gz));
      return;
    }
    const mShopW = /^\/shop-webp\/([^/]+)\/(range\.webp|display\/range\.webp|detail\/range[0-3]\.webp)$/.exec(url);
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

checks: try {
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${port}/`);

  // 1. GPU readback bit-exactness for all shop rooms (base + 4 detail slices)
  if (!ubahnOnly) {
  const shopResult = await page.evaluate(async ({slugs, displays}) => {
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
      if (displays.includes(slug)) {
        const rear = new Uint8Array(await (await fetch(`/shop-raw/${slug}/display`)).arrayBuffer());
        await verifySlice(`/shop-webp/${slug}/display/range.webp`,rear,1920,1296);
        continue;
      }
      const detExp = new Uint8Array(await (await fetch(`/shop-raw/${slug}/detail`)).arrayBuffer());
      for (let i = 0; i < 4; i++) {
        await verifySlice(`/shop-webp/${slug}/detail/range${i}.webp`, detExp.subarray(i * 1920 * 1200, (i + 1) * 1920 * 1200), 1920, 1200);
      }
    }
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    return { rooms: slugs.length, totalPixels };
  }, {slugs:rooms, displays});
  console.log(`PASS interiors GPU readback: ${shopResult.rooms} rooms, ${shopResult.totalPixels} pixels, 0 mismatches`);
  if (args.includes('--shops-only')) break checks;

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
    await loadBaseGz('aida'); await loadBaseWebp('aida');
    const baseGz = [], baseW = [], detGz = [], detW = [];
    for (let k = 0; k < 4; k++) {
      baseGz.push(await measureRun(() => loadBaseGz('aida')));
      baseW.push(await measureRun(() => loadBaseWebp('aida')));
      detGz.push(await measureRun(() => loadDetailGz('aida')));
      detW.push(await measureRun(() => loadDetailWebp('aida')));
    }
    gl.deleteTexture(tex);
    return { baseGz, baseW, detGz, detW };
  });
  const med = (arr, k) => arr.map((x) => x[k]).sort((a, b) => a - b)[arr.length >> 1];
  const hi = (arr, k) => Math.max(...arr.map((x) => x[k]));
  console.log('TIMING (aida, 4 alternating A/B pairs):');
  for (const [label, arr] of [['base gz  ', timing.baseGz], ['base webp', timing.baseW], ['det  gz  ', timing.detGz], ['det  webp', timing.detW]]) {
    console.log(`  ${label}: wall med=${med(arr,'wallMs')}ms | syncUpload med=${med(arr,'syncMs')}ms | maxFrameGap med=${med(arr,'maxGap')}ms max=${hi(arr,'maxGap')}ms | maxLongTask=${hi(arr,'maxLongTask')}ms`);
  }
  }

  // 3. ALL 9 U-Bahn stations through real Worker(OffscreenCanvas) + main-thread yielding fallback
  const ubResult = await page.evaluate(async (halls) => {
    const { unpackHallDepth } = await import('/concourseDepth.js');
    const W = 3840, H = 3648, indexBytes = 960 * 880 * 2;
    const worker = new Worker('/depthWorker.js', { type: 'module' });
    let seq = 0;
    const askWorker = (blob) => new Promise((resolve, reject) => {
      const id = ++seq;
      const onMsg = ({ data }) => {
        if (data.id !== id) return;
        worker.removeEventListener('message', onMsg);
        if (data.error) reject(Error(data.error));
        else resolve(data);
      };
      worker.addEventListener('message', onMsg);
      worker.postMessage({ id, blob });
    });

    function verifyExact(hall, oldRaw, indices, masks) {
      if (indexBytes + masks.byteLength + W * H > 16 * 1024 * 1024) throw Error('GPU budget exceeded: ' + hall);
      for (let i = 0; i < 128 * 1536; i++) {
        if (masks[i] !== oldRaw[indexBytes + i]) throw Error(`Ubahn SDF mismatch at ${hall} px ${i}`);
      }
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
    }

    async function measureMainPiece(fn) {
      // MessageChannel fires without Chromium's 4 ms setTimeout clamping, so it
      // measures actual main-thread event-loop blocking accurately down to <0.5 ms.
      let maxPiece = 0, running = true, last = performance.now();
      const ch = new MessageChannel();
      ch.port1.onmessage = () => {
        const now = performance.now();
        maxPiece = Math.max(maxPiece, now - last);
        last = now;
        if (running) ch.port2.postMessage(0);
      };
      ch.port2.postMessage(0);
      const t0 = performance.now();
      const res = await fn();
      const wall = performance.now() - t0;
      running = false;
      ch.port1.onmessage = null;
      return { res, wall, maxPiece };
    }

    let totalPixels = 0, workerMaxMain = 0, workerMaxWall = 0;
    for (const hall of halls) {
      const [oldRaw, blob] = await Promise.all([
        fetch(`/ubahn-old/${hall}`).then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
        fetch(`/ubahn-new/${hall}`).then((r) => r.blob()),
      ]);
      const { res: { indices, masks }, wall, maxPiece } = await measureMainPiece(() => askWorker(blob));
      workerMaxMain = Math.max(workerMaxMain, maxPiece);
      workerMaxWall = Math.max(workerMaxWall, wall);
      verifyExact(hall, oldRaw, indices, masks);
      totalPixels += 128 * 1536 + 880 * 960 * 16;
    }
    worker.terminate();

    // Also test main-thread yielding fallback on largest station (stubentor, 55,104 tiles)
    const [oldStub, stubBlob] = await Promise.all([
      fetch('/ubahn-old/stubentor').then((r) => r.arrayBuffer()).then((b) => new Uint8Array(b)),
      fetch('/ubahn-new/stubentor').then((r) => r.blob()),
    ]);
    await unpackHallDepth(stubBlob, 3); // warm JIT + canvas
    const fb = await measureMainPiece(() => unpackHallDepth(stubBlob, 3));
    verifyExact('stubentor(fallback)', oldStub, fb.res.indices, fb.res.masks);
    return {
      halls: halls.length,
      totalPixels,
      workerMaxMain: +workerMaxMain.toFixed(2),
      workerMaxWall: +workerMaxWall.toFixed(1),
      fallbackMaxMain: +fb.maxPiece.toFixed(2),
      fallbackWall: +fb.wall.toFixed(1),
    };
  }, stations);
  console.log(`PASS ubahn worker OffscreenCanvas: ${ubResult.halls} stations, ${ubResult.totalPixels} pixels, 0 mismatches, workerMaxMain=${ubResult.workerMaxMain}ms (wall=${ubResult.workerMaxWall}ms) | fallback(stubentor) maxMain=${ubResult.fallbackMaxMain}ms (wall=${ubResult.fallbackWall}ms)`);
  assert(ubResult.workerMaxMain < 8, `Worker main-thread block ${ubResult.workerMaxMain}ms >= 8ms`);
  assert(ubResult.fallbackMaxMain < 25, `Fallback main-thread block ${ubResult.fallbackMaxMain}ms >= 25ms`);

  // 4. inscription.webp GPU RGBA8 readback (including RGB under alpha == 0)
  if (!ubahnOnly) {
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
  }
} finally {
  await browser.close();
  server.close();
}
