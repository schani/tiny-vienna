// Opens the page by link on foot and looks at the very frame in which the loading screen goes:
// the cathedral must stand in it when in range, and every visible house section in the line of sight
// (up to 170 m, or further when taller than 8% of picture height) must have arrived with no bare stand-in blocks.
// Usage: node scripts/check_link_start.mjs <url> [folder for pictures]
import { createRequire } from 'node:module';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? '/home/schani/Work/neon-shoal/')('playwright-core');
const url = process.argv[2], out = process.argv[3];
const places = process.env.PLACES ? JSON.parse(process.env.PLACES) : {
  west: '?x=166.5&z=-267&az=-55&walk&clock=14',
  south: '?x=232&z=-236&az=10&walk&clock=14',
  graben: '?x=-23.1&z=-282.5&az=-44&walk&clock=15',
  kohlmarkt: '?x=-140&z=-338&az=137.5&walk&clock=15',
  opera: '?x=-150&z=352&az=-109&walk&clock=15',
  roses: '?x=-688.94&z=-255.4&az=78&walk&clock=10.17',
};
const b = await chromium.launch({ executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium', headless: true, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
let bad = 0;
try {
  for (const [name, link] of Object.entries(places)) {
    const c = await b.newContext({ viewport: { width: 1100, height: 700 } }), p = await c.newPage(), said = [];
    p.on('console', (m) => /error/.test(m.type()) && said.push(m.text().slice(0, 200)));
    p.on('pageerror', (e) => said.push(e.message));
    // MBIT=60: as slow as over the network, a local server hides what comes late
    if (process.env.MBIT) { const cdp = await c.newCDPSession(p), v = (+process.env.MBIT * 1e6) / 8; await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 30, downloadThroughput: v, uploadThroughput: v }); }
    // the walls come LATE seconds later than all the rest: on a fast machine the fault shows only then
    const late = +(process.env.LATE ?? 8) * 1000;
    if (late) await p.route(/dom-out\/.*\.twg/, async (r) => { await new Promise((f) => setTimeout(f, late)); await r.continue(); });
    await p.addInitScript(() => {
      const visibleHouseSections = (T) => {
        const cam = T.walk.camera, sec = T.sections, blds = T.data?.buildings ?? [];
        const eyeX = cam.position.x, eyeZ = cam.position.z;
        const e = cam.matrixWorld.elements, flat = Math.hypot(e[8], e[10]) || 1;
        const fx = -e[8] / flat, fz = -e[10] / flat, rx = -fz, rz = fx;
        const aspect = window.innerWidth / Math.max(1, window.innerHeight);
        const halfV = aspect < 1 ? Math.min(0.75, Math.atan(Math.tan(31 * Math.PI / 180) / Math.sqrt(aspect))) : 31 * Math.PI / 180;
        const tanHalfV = Math.tan(halfV), tanHalfH = tanHalfV * aspect * 1.04, secHalfH = Math.hypot(1, tanHalfH);
        const BINS = 512, occ = new Float32Array(BINS).fill(-9), EYE_H = 1.9;
        const spotKey = (x, z) => `${Math.round(x * 2)},${Math.round(z * 2)}`;
        const cands = [];
        for (let i = 0; i < blds.length; i++) {
          const bld = blds[i];
          if (!bld.outer || bld.outer.length < 3 || bld.h < 4) continue;
          let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
          for (const [px, pz] of bld.outer) { if (px < x0) x0 = px; if (px > x1) x1 = px; if (pz < z0) z0 = pz; if (pz > z1) z1 = pz; }
          const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
          let rad = 0;
          for (const [px, pz] of bld.outer) { const d = Math.hypot(px - cx, pz - cz); if (d > rad) rad = d; }
          const cdx = cx - eyeX, cdz = cz - eyeZ, alongC = cdx * fx + cdz * fz;
          if (alongC + rad <= 0.5 || alongC - rad > 900) continue;
          if (Math.abs(cdx * rx + cdz * rz) - rad * secHalfH > (alongC + rad) * tanHalfH) continue;
          const pts = bld.outer, n = pts.length, edges = [];
          let minD = Infinity;
          for (let k = 0; k < n; k++) {
            const a = pts[k], z = pts[(k + 1) % n];
            let aAl = (a[0] - eyeX) * fx + (a[1] - eyeZ) * fz, zAl = (z[0] - eyeX) * fx + (z[1] - eyeZ) * fz;
            let aAc = (a[0] - eyeX) * rx + (a[1] - eyeZ) * rz, zAc = (z[0] - eyeX) * rx + (z[1] - eyeZ) * rz;
            if (aAl <= 0.5 && zAl <= 0.5) continue;
            if (aAl <= 0.5) { const t = (0.5 - aAl) / (zAl - aAl); aAl = 0.5; aAc += (zAc - aAc) * t; }
            if (zAl <= 0.5) { const t = (0.5 - zAl) / (aAl - zAl); zAl = 0.5; zAc += (aAc - zAc) * t; }
            let u0 = aAc / aAl, u1 = zAc / zAl, d0 = aAl, d1 = zAl;
            if (u0 > u1) { [u0, u1] = [u1, u0]; [d0, d1] = [d1, d0]; }
            if (u1 < -tanHalfH || u0 > tanHalfH) continue;
            const span = u1 - u0;
            if (span > 1e-6) {
              if (u0 < -tanHalfH) { const t = (-tanHalfH - u0) / span; d0 = 1 / ((1 - t) / d0 + t / d1); u0 = -tanHalfH; }
              if (u1 > tanHalfH) { const t = (tanHalfH - u0) / (u1 - u0); d1 = 1 / ((1 - t) / d0 + t / d1); u1 = tanHalfH; }
            }
            const ed = Math.min(d0, d1);
            if (ed < minD) minD = ed;
            edges.push([u0, u1, d0, d1]);
          }
          if (!edges.length) continue;
          const nearD = Math.max(1, minD);
          const wanted = !bld.isPart && (nearD < 170 || Math.max(0, bld.h - EYE_H) / (2 * nearD * tanHalfV) >= 0.08);
          const solid = !(bld.minH && bld.minH > 2) && bld.h >= 6;
          if (!wanted && !solid) continue;
          const wallTop = bld.h - (bld.roofShape === 'flat' ? 0 : Math.max(0, bld.roofH || 0)) - 1.0;
          cands.push({ key: spotKey(cx, cz), nearD, roofTop: bld.h, wallTop, wanted, solid, edges });
        }
        cands.sort((a, b) => a.nearD - b.nearD);
        const visKeys = new Set();
        for (const c of cands) {
          if (c.wanted) {
            let vis = c.nearD < 22;
            if (!vis) {
              for (const [u0, u1, d0, d1] of c.edges) {
                const b0 = Math.max(0, Math.floor(((u0 + tanHalfH) / (2 * tanHalfH)) * BINS));
                const b1 = Math.min(BINS - 1, Math.ceil(((u1 + tanHalfH) / (2 * tanHalfH)) * BINS));
                const span = Math.max(1e-6, u1 - u0);
                for (let bin = b0; bin <= b1; bin++) {
                  const u = -tanHalfH + ((bin + 0.5) / BINS) * (2 * tanHalfH);
                  const t = Math.max(0, Math.min(1, (u - u0) / span));
                  if ((c.roofTop - EYE_H) * ((1 - t) / d0 + t / d1) > occ[bin]) { vis = true; break; }
                }
                if (vis) break;
              }
            }
            if (vis) visKeys.add(c.key);
          }
          if (c.solid && c.wallTop > EYE_H) {
            for (const [u0, u1, d0, d1] of c.edges) {
              const b0 = Math.max(0, Math.ceil(((u0 + tanHalfH) / (2 * tanHalfH)) * BINS));
              const b1 = Math.min(BINS - 1, Math.floor(((u1 + tanHalfH) / (2 * tanHalfH)) * BINS));
              const span = Math.max(1e-6, u1 - u0);
              for (let bin = b0; bin <= b1; bin++) {
                const u = -tanHalfH + ((bin + 0.5) / BINS) * (2 * tanHalfH);
                const t = Math.max(0, Math.min(1, (u - u0) / span));
                const sl = (c.wallTop - EYE_H) * ((1 - t) / d0 + t / d1);
                if (sl > occ[bin]) occ[bin] = sl;
              }
            }
          }
        }
        const missing = [];
        for (const s of sec.list) {
          if (s.work.kind !== 'houses' || sec.arrived.has(s) || sec.failed.has(s)) continue;
          if (s.spots?.some(([px, pz]) => visKeys.has(spotKey(px, pz)))) missing.push(s.work.id);
        }
        return missing;
      };
      const t0 = performance.now(), look = () => {
        const T = window.__tinyWien, f = T?.stage?.facade ?? T?.facade;
        if (document.body && !document.body.classList.contains('loading') && T?.walk?.on) {
          // inside a hall the outside of the cathedral is fetched only after the veil has lifted
          const needFacade = !T.indoors?.holds?.(T.walk.camera.position) && !!f?.wanted?.(T.walk.camera.position);
          const missingHouses = visibleHouseSections(T);
          window.__start = { after: Math.round(performance.now() - t0), facade: f?.state ?? 'unknown', needFacade, houses: T.sections.stands(), missingHouses };
          return;
        }
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    });
    await p.goto(url + link, { waitUntil: 'commit' });
    await p.waitForFunction(() => window.__start, null, { timeout: 85000 });
    const s = await p.evaluate(() => window.__start);
    const ok = (!s.needFacade || s.facade === 'ready') && s.houses && s.missingHouses.length === 0 && !said.length;
    if (out) await p.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 80 });
    console.log(ok ? 'ok   ' : 'FAULT', name, JSON.stringify(s), [...new Set(said)].join(' | '));
    if (!ok) bad++;
    await c.close();
  }
} finally { await b.close(); }
process.exit(bad ? 1 : 0);
