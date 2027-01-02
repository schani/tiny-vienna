// Every bracket for a saint on the cathedral of the map carries one, who stands on it and not in the wall behind it, and no saint stands
// where there is no bracket. (Walking close by, the finer shapes of dom-out bring their own, src/geometry/dom/saints.ts.)
//   node scripts/check_dom_saints.mjs [--list]   --list: the brackets as they are, for sculpture/works/stephansdom-heilige.ts
import { mkdtemp, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = process.cwd(), outfile = join(await mkdtemp(join(tmpdir(), 'saints-')), 'a.mjs');
await build({ stdin: { resolveDir: join(root, 'src'), contents: `export { saints } from './geometry/dom/saints'; export { HALF } from './geometry/dom/scans'; export { domStone, ORIGIN, TURN } from './geometry/stephansdom'; export { DomKit } from './geometry/heroes/domKit'; export { Matrix4, Vector3 } from 'three';` },
  bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error', define: { 'import.meta.env': '{}' }, loader: { '.json': 'json' } });
const { saints, HALF, domStone, DomKit, ORIGIN, TURN, Matrix4, Vector3 } = await import(outfile);
const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n), 'utf8'));
const city = await json('innere-stadt.json'), statues = await json('statues.json');
const world = new Matrix4().makeRotationY(TURN).setPosition(ORIGIN.x, 0, ORIGIN.z), brackets = [];
class Listening extends DomKit {
  saint(x, y, z, h, spire = true) {
    if (!this.level) {
      // the middle of the plate, see DomKit.saint
      const m = new Matrix4().multiplyMatrices(world, this.m), p = new Vector3(x, y, z + h * 0.16).applyMatrix4(m), to = new Vector3(0, 0, 1).transformDirection(m);
      brackets.push({ p, facing: ((Math.atan2(to.x, -to.z) * 180) / Math.PI + 360) % 360, h });
    }
    super.saint(x, y, z, h, spire);
  }
}
for (const [, draw] of domStone(city.buildings.filter((b) => b.name.startsWith('Stephansdom')))) draw(new Listening());
const stand = statues.filter((s) => s.place === 'Stephansdom' || s.id.startsWith('dom-')).flatMap((s) => [s, ...(s.also ?? [])].map((q) => ({ id: s.id, x: q.x, y: q.y ?? 0.2, z: q.z, facing: q.facing ?? s.facing, scale: q.scale ?? 1, used: false })));
let bad = 0;
for (const b of brackets) {
  const s = stand.filter((q) => !q.used).sort((a, c) => Math.hypot(a.x - b.p.x, a.y - b.p.y, a.z - b.p.z) - Math.hypot(c.x - b.p.x, c.y - b.p.y, c.z - b.p.z))[0];
  const d = s && Math.hypot(s.x - b.p.x, s.z - b.p.z), up = s && s.y - b.p.y, turn = s && Math.abs(((s.facing - b.facing + 540) % 360) - 180);
  const ok = s && d < 0.07 * b.h && Math.abs(up) < 0.03 && turn < 3;
  if (s && d < 1.6 && Math.abs(up) < 1.6) s.used = true;
  if (!ok) bad++;
  if (!ok || process.argv[2] === '--list') console.log(`${ok ? 'good' : 'EMPTY'} [${[b.p.x, b.p.y, b.p.z].map((v) => +v.toFixed(4))}, ${b.facing.toFixed(2)}] h ${b.h}: ${s ? `${s.id} ${d.toFixed(2)} m beside, ${up.toFixed(2)} m above, turned ${turn.toFixed(0)}°, scale ${s.scale}` : 'nobody'}`);
}
const lost = stand.filter((s) => !s.used && s.id.startsWith('dom-heilige-'));
for (const s of lost) console.log(`NO BRACKET under ${s.id} at ${s.x}, ${s.y}, ${s.z}`);
console.log(`${brackets.length} brackets, ${bad} without a saint on them, ${lost.length} saints without a bracket`);
// Walking uses separate, clustered buttresses. A bracket can be clear on
// the map and still sink a face into the upper pier at walking distance.
// Use the actual assignments in facade order and the measured scan depths.
const parts = ['foot', 'front', 'nave', 'choir', 'south', 'north', 'west', 'ridge'];
const niches = (await Promise.all(parts.map((part) => json('dom-out/' + part + '.json')))).flatMap((part) => part.niches);
const figures = saints(niches, 0);
let low = 0, blocked = 0;
// A warmer tint on the cleaned corner piers must not turn into
// white marble. Compare linear luminance with the other limestone casts.
const light = ({tint}) => 0.2126 * tint.x + 0.7152 * tint.y + 0.0722 * tint.z;
const middle = figures.map(light).sort((a,b) => a-b)[figures.length >> 1];
for (const figure of figures) {
  const { scan, place } = figure;
  if (light(figure) > 1.5 * middle) {
    console.error(scan, 'brighter than the other saints by a factor of', light(figure) / middle);
    bad++;
  }
  const v = place.elements, x = v[12], y = v[13], z = v[14];
  if (y < 9 || y > 9.4) continue;
  const front = Math.abs(v[8]) > Math.abs(v[10]);
  // West wall and double chapels, domWest.ts and domBody.ts.
  const projection = front ? -32 - x : z > 0 ? z - 22.2 : -20.6 - z;
  const back = (front ? 1 : 1.5) * 0.86 * 0.72 + 0.02;
  const gap = projection - back - HALF[scan][1] * Math.hypot(v[8], v[10]);
  low++;
  if (gap < 0) {
    console.error(scan, 'inside the pier by', (-gap).toFixed(3), 'm at', x, z);
    blocked++;
  }
}
console.log(figures.length, 'walking figures,', low, 'low buttress niches,', blocked, 'inside stone');
if (low !== 8 || blocked) bad++;
process.exit(bad || lost.length || !brackets.length ? 1 : 0);
