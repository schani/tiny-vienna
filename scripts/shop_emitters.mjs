// Rebuild lamp geometry without retracing the room. Use the same room
// source as its published captures. See check_shop_lamps.py.
import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
const [folder, ...selection] = process.argv.slice(2);
const visited = new Set();
for (const { slug } of JSON.parse(readFileSync('src/geometry/interiors.json'))) {
  if (selection.length && !selection.includes(slug)) continue;
  const source = slug.startsWith('diglas-') ? 'diglas' : slug;
  if (visited.has(source)) continue;
  visited.add(source);
  const bundle = await build({
    stdin: {
      contents: `import {room} from './interiors/${source}/room.ts';import {emitters} from './interiors/engine/emitters.ts';export default emitters(room());`,
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    platform: 'node',
    format: 'esm',
  });
  const { default: mask } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
  writeFileSync(folder + '/' + source + '.bin', mask);
}
