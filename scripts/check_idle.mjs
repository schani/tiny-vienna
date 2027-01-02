// While nobody moves and the clock stands, nothing may count as a change of light: every such change has the whole map
// painted anew, and on foot all the rooms behind the shop windows. One running value among the shared uniforms is enough
// for that (the phase of the flags cost 11 ms a frame).
// The map also has to keep what is drawn live over it: see below.
// From a production build, under the browser lock. NODE_PATH must contain playwright-core.
// node scripts/check_idle.mjs http://localhost:5593
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
let bad = 0;
try {
  const page = await browser.newPage({ viewport: { width: 640, height: 420 } });
  await page.goto(process.argv[2] + '/?x=20&z=-150', { waitUntil: 'commit' });
  await page.waitForFunction(() => document.body?.dataset.ready === '1', null, { timeout: 90000 });
  // flags at the Graben, ducks in the Stadtpark, shops by day and by night
  for (const [name, x, z, azimuth, walk, hour, weather] of [
    ['map', 20, -150, 0, false, 15, 'clear'], ['graben', 20, -150, 60, true, 15, 'clear'], ['graben at night', 20, -150, 60, true, 22, 'clear'],
    ['pond', 751, 90, 180, true, 15, 'clear'], ['rain', 20, -150, 240, true, 15, 'rain'],
  ].filter(([name]) => !process.argv[3] || name === process.argv[3])) {
    const { looks, still, frames, names } = await page.evaluate(async ([x, z, azimuth, walk, hour, weather]) => {
      const T = __tinyWien, { G, stage } = T, pause = (ms) => new Promise((r) => setTimeout(r, ms));
      T.setWeather(weather);
      T.setClock(hour);
      if (walk) T.setWalk(true, x, z, (azimuth * Math.PI) / 180);
      else { T.setWalk(false); T.controller.flyTo(x, z, 5, 0.6); }
      // the light grid, the weather and the shapes take their time
      for (let last = -1, calm = 0, i = 0; i < 45 && calm < 3; i++) {
        await pause(700);
        calm = stage.look === last ? calm + 1 : 0;
        last = stage.look;
      }
      // what fades in once, like the clouds after loading, is over by the second or third time; a running value never is
      let got;
      for (let k = 0; k < 3; k++) {
        const from = stage.look, values = () => Object.fromEntries(Object.entries(G).filter(([, u]) => typeof u.value === 'number').map(([k, u]) => [k, u.value])), before = values();
        let frames = 0, still = 0;
        for (const end = performance.now() + 2500; performance.now() < end; frames++) {
          await new Promise(requestAnimationFrame);
          if (stage.rooms.stillFrames) still++;
        }
        const after = values();
        got = { looks: stage.look - from, still, frames, names: Object.keys(after).filter((k) => after[k] !== before[k]) };
          if (!got.looks) break;
      }
      return got;
    }, [x, z, azimuth, walk, hour, weather]);
    const shops = name.startsWith('graben');
    // some eight frames pass before the rooms rest; on a busy computer these are a fifth of all (23 of 29, 1 Jan 2027)
    if (looks || (shops && still < frames * 0.8 && frames - still > 9)) bad++;
    console.log(name.padEnd(16), `${looks} changes of light in ${frames} frames`, shops ? `rooms at rest in ${still}` : '', 'running:', names.join(' '));
  }
  // Awnings, parasols and hanging lamps are drawn live over the finished map. While the far picture of the whole city
  // is painted everything turns to its coarse shape; what hangs must not vanish with that.
  const hung = await page.evaluate(async () => {
    const T = __tinyWien, { stage, renderer } = T, pause = (ms) => new Promise((r) => setTimeout(r, ms));
    T.setWalk(false);
    T.setSeason('summer');
    T.setWeather('clear');
    T.setClock(15);
    T.controller.flyTo(20, -280, 30, 30, undefined, 34);
    await pause(12000);
    const { render } = renderer;
    let now = '';
    renderer.render = function (scene, camera) {
      if (scene === stage.live) {
        // one whose finer shape has just come has no place any more
        const loose = stage.front.loose.filter((m) => m.parent && !m.userData.off), single = loose.filter((m) => !m.isInstancedMesh);
        now = `${single.filter((m) => m.visible).length}/${single.length} and ${loose.filter((m) => m.isInstancedMesh).map((m) => (m.visible ? m.count : 0))}`;
      }
      return render.call(this, scene, camera);
    };
    // as the painter of the far picture does it; that one itself comes only once all parts of the city are there
    const shown = async () => {
      const all = [];
      for (let i = 0; i < 3; i++) {
        stage.detail.select({ zoom: 1, sharpness: 3, key: `check ${i}`, inside: () => true });
        for (let f = 0; f < 8; f++) { await new Promise(requestAnimationFrame); all.push(now); }
      }
      return [...new Set(all)];
    };
    const own = await shown(), { lend } = stage.detail;
    // the same without what keeps them: if nothing vanishes then, this check is blind
    stage.detail.lend = () => () => {};
    const without = await shown();
    stage.detail.lend = lend;
    renderer.render = render;
    return { own, without };
  });
  // parts of the city that still arrive may add to it, so the last numbers count: in one picture after the other the same
  const lost = (list) => list.some((h) => { const [a, b] = h.split(' ')[0].split('/'); return a !== b; }) || list.length > 2;
  const gone = lost(hung.own), blind = !lost(hung.without);
  if (gone || blind) bad++;
  console.log('what hangs'.padEnd(16), hung.own.join(' | '), gone ? 'VANISHES' : '', '- without the remedy:', hung.without.join(' | '), blind ? 'THE CHECK IS BLIND' : '');
} finally { await browser.close(); }
console.log(bad ? `${bad} faults: views painted anew while nothing changes, or things that vanish` : 'at rest');
process.exit(bad ? 1 : 0);
