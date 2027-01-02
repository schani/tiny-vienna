// node scripts/check_passage_horizon.mjs
// Isolate the visibility lost to the host buildings. A second building
// may legitimately hide a further wall, so it is a ray target only.
// Near meshes, far batches and instances all use the same Horizon.
import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const read = (name) => JSON.parse(readFileSync(name, 'utf8'));
const rows = read('src/geometry/throughWays.json');
const code = await build({
  stdin: { resolveDir: process.cwd(), contents: `
    export { Horizon } from './src/render/horizon';
    export { recordsOf } from './src/geometry/houseWorks';
    export { correct } from './src/geometry/corrections';
    export { ways, openings } from './src/geometry/throughWays';` },
  bundle: true, write: false, platform: 'node', format: 'esm',
  plugins: [{ name: 'trial', setup(b) {
    b.onLoad({ filter: /\/throughWays\.json$/ }, () => ({
      loader: 'json', contents: JSON.stringify(rows.map(w => ({ ...w, approved: true }))),
    }));
  } }],
});
const { Horizon, ways, openings, recordsOf, correct } = await import('data:text/javascript;base64,' + Buffer.from(code.outputFiles[0].contents).toString('base64'));
const city = read('public/data/innere-stadt.json'), roads = read('public/data/roads-detail.json');
correct(city, roads);
const { buildings } = recordsOf(city, roads.context, read('public/data/context-meta.json'), null);
const edges = buildings.filter(b => !b.isPart && b.h > 2).flatMap(b =>
  [b.outer, ...b.holes].flatMap(r => r.map(([x,z], i) => {
    const [u,v] = r[(i+1)%r.length];
    return [x,z,u-x,v-z,b.h];
  })));
let views = 0, walls = 0, ground = 0, sky = 0, hidden = 0, shut = 0;
// and the other way round: how much a house with a way through still hides of what it would hide without one
let whole = 0, still = 0, least = 1;
for (const [i, w] of ways.entries()) {
  const hosts = buildings.filter(b => w.houses.includes(b.id));
  const horizon = new Horizon(hosts, () => true, () => null);
  const kept = [...openings]; openings.clear();
  const closed = new Horizon(hosts, () => true, () => null);
  for (const [id, holes] of kept) openings.set(id, holes);
  const [[fx, fz], [gx, gz]] = w.path, gl = Math.hypot(gx - fx, gz - fz);
  for (const [back, side] of [[12, 0], [12, 15], [12, -15], [30, 0]]) {
    const a = Math.round((fx - ((gx - fx) * back - (gz - fz) * side) / gl) / 6) * 6, b = Math.round((fz - ((gz - fz) * back + (gx - fx) * side) / gl) / 6) * 6;
    horizon.from(a, 1.65, b); closed.from(a, 1.65, b);
    let n = 0, m = 0;
    for (let k = 0; k < 180; k++) for (const far of [60, 100, 160]) {
      const X = a + far * Math.cos(k * Math.PI / 90), Z = b + far * Math.sin(k * Math.PI / 90), box = [X - 2, Z - 2, X + 2, Z + 2, 6];
      if (!closed.hides(...box)) continue;
      n++;
      if (horizon.hides(...box)) m++;
    }
    whole += n; still += m;
    if (n > 30) least = Math.min(least, m / n);
  }
  for (const path of [w.path, [...w.path].reverse()]) {
    const [[x,z],[u,v]] = path, length = Math.hypot(u-x,v-z);
    const dx = (u-x)/length, dz = (v-z)/length;
    for (const [back, offset] of [[2,-0.18],[5,0.18],[9,0]]) {
      const a = x-back*dx-offset*dz, b = z-back*dz+offset*dx;
      views++;
      // a court narrower than that: another wing stands between this place and the mouth
      if (hosts.some(h => h.outer.some(([px,pz], e) => { const [qx,qz]=h.outer[(e+1)%h.outer.length], ex=qx-px, ez=qz-pz, det=dx*ez-dz*ex, t=((px-a)*ez-(pz-b)*ex)/det, f=((px-a)*dz-(pz-b)*dx)/det; return f>=0 && f<=1 && t>0 && t<back-0.6; }))) { shut++; continue; }
      horizon.from(Math.round(a/6)*6, 1.65, Math.round(b/6)*6);
      for (const slope of [-0.055,0,0.025]) {
        let distance = slope < 0 ? -1.65/slope : Infinity, wall = false;
        for (const [px,pz,ex,ez,h] of edges) {
          const det = dx*ez-dz*ex;
          if (Math.abs(det)<1e-9) continue;
          const t = ((px-a)*ez-(pz-b)*ex)/det;
          if (t < back+length+0.45 || t >= distance || 1.65+t*slope > h) continue;
          const f = ((px-a)*dz-(pz-b)*dx)/det;
          if (f >= 0 && f <= 1) { distance=t; wall=true; }
        }
        if (!Number.isFinite(distance)) { sky++; continue; }
        if (wall) walls++; else ground++;
        const X=a+distance*dx, Z=b+distance*dz, y=1.65+distance*slope;
        for (const r of [0.1,1,4]) {
          const box=[X-r,Z-r,X+r,Z+r,y+r];
          if (horizon.hides(...box) || horizon.covers(...box)) {
            if (++hidden <= 10) console.error('lost',i,w.osm,back,r,X,Z);
          }
        }
      }
    }
  }
}
console.log({ shut, hidesStill: +(still / whole).toFixed(3), least: +least.toFixed(3), views, walls, ground, sky, hidden });
assert.equal(views,rows.length*6);
assert.equal(hidden,0);
// 103 left whole houses out: half as many draws again at Stephansplatz
assert(still / whole > 0.8);
process.stdout.write('', () => process.exit(process.exitCode ?? 0));
