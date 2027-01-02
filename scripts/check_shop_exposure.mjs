// node scripts/check_shop_exposure.mjs http://localhost:5173 out-dir [slug ...]
// Set PAVEMENT=1 for full-size midday and dusk references at five metres.
// CLEAR_SKY=1 holds the cloud veil at full transmission for paired exposures.
// The surround band samples the wall above the opening, excluding other glass.
// Use Vite and the city browser lock. Set NODE_PATH to include playwright-core,
// or DISK and STRICT as in check_paving_motion.mjs. A second run in the same
// directory resumes a time-limited pass. Use a fresh directory for each build.
// Read the window mask from sceneTarget and the colour from the final frame.
// Each tuple is sample count, median, P90, P99 and clipped count (D65 L*).
import { createRequire } from 'node:module';
import fs from 'node:fs';
const [url, folderName, ...selected] = process.argv.slice(2);
const folder = folderName + '/';
const pavement = process.env.PAVEMENT === '1';
const b = process.env.DISK
  ? await (await import(process.env.DISK)).launch()
  : await createRequire(import.meta.url)('playwright-core').chromium.launch({
      executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
      args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
    });
const start = Date.now();
const rows = JSON.parse(fs.readFileSync('src/geometry/interiors.json'));
const i = rows.findIndex((r) => r.slug === (selected[0] || 'eis-greissler')),
  shop = rows[i];
const { x, z, nx, nz } = shop,
  az = Math.atan2(nx, nz);
try {
  const page = await b.newPage({ viewport: pavement ? { width: 800, height: 720 } : { width: 390, height: 315 }, deviceScaleFactor: 2 });
  if (process.env.STRICT) await page.addInitScript((await import(process.env.STRICT)).strict);
  page.on('pageerror', (e) => console.log(e.message.slice(0, 175)));
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 225));
  });
  await page.goto(url + '/?x=' + (x + nx * 3.6) + '&z=' + (z + nz * 3.6) + '&az=' + (az * 180) / Math.PI + '&walk&clock=13&season=summer', {
    waitUntil: 'commit',
  });
  await page.waitForFunction(() => window.__tinyWien?.walk.on && document.body.dataset.ready === '1', null, { timeout: 110000 });
  await page.addStyleTag({ content: 'body>*:not(#canvas-wrap){visibility:hidden!important}' });
  await page.evaluate(async () => {
    const P = __tinyWien.pipeline;
    P.resize(innerWidth, innerHeight, 2, 0);
    P.resize = () => {};
    window.I = (await import('/src/render/interiorShader.ts')).interiorUniforms;
  });

  fs.mkdirSync(folder, { recursive: true });
  const order = rows.map((shop, j) => ({ ...shop, k: j + 1 })).sort((a, b) => b.x - a.x);
  if (process.env.CLEAR_SKY === '1') {
    await page.evaluate(async () => {
      const { G } = await import('/src/render/shading.ts');
      const veil = G.gVeil.value;
      const set = veil.set.bind(veil);
      veil.set = () => set(1, 0, 0, 1);
      veil.set();
    });
  }
  const priority = ['eis-greissler', 'meinl', 'pirker', 'heiner', 'zanoni', 'aida', 'cafe-europe'];
  order.sort((a, b) => Number(priority.includes(b.slug)) - Number(priority.includes(a.slug)));
  await page.evaluate(() => {
    const t = __tinyWien,
      R = t.renderer,
      gl = R.getContext(),
      P = t.pipeline,
      draw = P.render.bind(P);
    P.render = (...args) => {
      draw(...args);
      if (!window.grab) return;
      const { resolve, shop } = window.grab;
      window.grab = null;
      const screen = R.domElement,
        w = screen.width,
        h = screen.height;
      const pic = document.createElement('canvas');
      pic.width = w;
      pic.height = h;
      const ctx = pic.getContext('2d');
      ctx.drawImage(screen, 0, 0);
      const rgb = ctx.getImageData(0, 0, w, h).data;
      const B = P.sceneTarget,
        g = B.width,
        v = B.height;
      const m = new Uint8Array(g * v * 4);
      R.setRenderTarget(B);
      gl.readBuffer(gl.COLOR_ATTACHMENT1);
      gl.readPixels(0, 0, g, v, gl.RGBA, gl.UNSIGNED_BYTE, m);
      gl.readBuffer(gl.COLOR_ATTACHMENT0);
      R.setRenderTarget(null);
      const cam = t.walk.camera,
        at = cam.position,
        l = t.atmosphere.sunDir;
      const depth = (at.x - shop.x) * shop.nx + (at.z - shop.z) * shop.nz;
      const fv = (h * 0.5) / Math.tan((cam.fov * Math.PI) / 360),
        cx = w * 0.5,
        cy = h * 0.5;
      const samples = [],
        wall = [],
        street = [];
      const linear = Array.from({ length: 256 }, (_, k) => (k <= 10 ? k / 3294.6 : ((k / 255 + 0.055) / 1.055) ** 2.4));
      for (let y = 0; y < h; y += 2)
        for (let x = 0; x < w; x += 2) {
          const index = 4 * ((v - 1 - Math.floor((y * v) / h)) * g + Math.floor((x * g) / w));
          const L = (m[index] / 127.5 - 1) ** 2 + (m[index + 1] / 127.5 - 1) ** 2 + (m[index + 2] / 127.5 - 1) ** 2;
          const loc = 4 * (y * w + x);
          const Y = 0.2126 * linear[rgb[loc]] + 0.7152 * linear[rgb[loc + 1]] + 0.0722 * linear[rgb[loc + 2]];
          const light = Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
          if (Math.abs(L - 0.7225) < 0.017) {
            if (Math.abs(x - cx) * depth < fv * shop.projection[0] * 0.5 && Math.abs(y - cy) * depth < fv * shop.projection[1] * 0.54)
              samples.push(light);
          } else {
            const above = ((cy - y) * depth) / fv - shop.projection[1] * 0.5;
            if (above > 0.12 && above < 0.72 && Math.abs(x - cx) * depth < fv * shop.projection[0] * 0.42) wall.push(light);
            if (y > 0.75 * h) street.push(light);
          }
        }
      function stats(a) {
        a.sort((x, y) => x - y);
        return [
          a.length,
          ...[0.5, 0.9, 0.99].map((q) => +(a[Math.floor(q * a.length)] ?? -1).toFixed(1)),
          a.filter((v) => v >= 99.5).length,
        ];
      }
      const dot = l.x * shop.nx + l.z * shop.nz;
      resolve({
        pixels: stats(samples),
        surround: stats(street),
        facade: stats(wall),
        eye: [at.x, at.z, at.y],
        sun: dot,
        detail: I.iNear.value.toArray(),
        loaded: I.iRoom.value.some((v) => v.x === shop.k),
        fat: window.__fat?.length ?? 0,
        png: pic.toDataURL('image/jpeg', 0.946),
      });
    };
  });
  for (const shop of order) {
    if (selected.length && !selected.includes(shop.slug)) continue;
    for (const [d, hour] of pavement ? [[5, 13], [5, 20.5]] : [[1, 13], [5, 13], [15, 13]]) {
      if (Date.now() - start > Number(process.env.TIME_LIMIT_MS || Infinity)) {
        console.warn('time limit, repeat to resume');
        process.exitCode = 2;
        break;
      }
      const label = shop.slug + '-' + d + (pavement ? '-' + hour : '');
      if (fs.existsSync(folder + label + '.json')) continue;
      if (pavement) await page.evaluate(h => __tinyWien.setClock(h), hour);
      const can = await page.evaluate(
        ({ shop, d }) => {
          const t = __tinyWien,
            W = t.walk,
            g = W.grid(),
            { x, z, nx, nz } = shop;
          let u,
            v,
            angle,
            clear = false;
          // Stand opposite glass rather than a central stone pier.
          const shift = shop.slug === 'meinl' ? -1.7 : 0;
          const ax = x + nz * shift, az = z - nx * shift;
          for (const delta of [0, -10, 10, 20, -20, 30, -30, 40, -40, 50, -50, 60, -60]) {
            angle = Math.atan2(nx, nz) + (delta * Math.PI) / 180;
            u = ax + d * Math.sin(angle);
            v = az + d * Math.cos(angle);
            if (!g.canWalk(u, v) || !g.clearOfPosts(u, v)) continue;
            clear = true;
            for (let j = 1; j < d - 0.2; j += 0.4)
              if (!g.canWalk(ax + j * Math.sin(angle), az + j * Math.cos(angle))) {
                clear = false;
                break;
              }
            if (clear) break;
          }
          if (!clear) return false;
          // Repeatedly leaving walk mode restarts the street and roof
          // streams. Land at grade, never at the previous shop's floor.
          if (!W.enter(u, v, angle, Infinity)) return false;
          W.azimuth = angle;
          W.pitch = Math.atan2((shop.top + shop.sill) * 0.5 - 1.68, d);
          return W.on;
        },
        { shop, d },
      );
      if (!can) {
        console.log('occluded', label);
        continue;
      }
      if (d === 1)
        await page
          .waitForFunction((k) => I.iNear.value.x === k && I.iNear.value.z > 0.94, shop.k, {
            timeout: 12000,
          })
          .catch(() => {});
      else await page.waitForFunction((k) => I.iRoom.value.some((v) => v.x === k), shop.k, { timeout: 1200 }).catch(() => {});
      await page.waitForFunction(() => __tinyWien.facade.ready, null, { timeout: 4000 }).catch(() => {});
      await page.waitForTimeout(pavement ? 4800 : d === 1 ? 500 : 350);
      const capture = () => page.evaluate(
        (shop) =>
          new Promise((resolve) => {
            window.grab = { resolve, shop };
          }),
        shop,
      );
      let result = await capture();
      if (result.pixels[0] < 20 || !result.loaded) {
        await page.waitForTimeout(1500);
        result = await capture();
      }
      fs.writeFileSync(folder + label + '.jpg', Buffer.from(result.png.split(',')[1], 'base64'));
      delete result.png;
      fs.writeFileSync(folder + label + '.json', JSON.stringify(result));
      console.log(label, ...result.pixels, result.loaded, result.fat, Date.now() - start);
      if (result.fat || !result.loaded || result.pixels[0] < 20 || result.pixels[4] > 0.001 * result.pixels[0]) {
        console.warn('review', label);
        process.exitCode = 1;
      }
    }
  }
} finally {
  await b.close();
}
