// Offline upper bound for the two furnished pane programs. Count the union of
// vertex + fragment uniforms, as in the strict browser test. One shadowed sun.
// Run with node scripts/check_room_samplers.mjs (requires a C preprocessor).
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { ShaderChunk } from 'three';

const file = name => readFileSync(new URL('../src/' + name + '.ts', import.meta.url), 'utf8');
const room = file('geometry/shopRooms'), shading = file('render/shading');
function block(source, marker, scans = '') {
  const at = source.indexOf(marker);
  if (at < 0) throw Error('Missing shader block ' + marker);
  const start = source.indexOf('`', at) + 1;
  return source.slice(start, source.indexOf('\n`', start)).replace('${SCAN_PARS}', scans).replace(/\$\{[^}]+\}/g, '');
}
const defines = room.slice(room.indexOf('export function furnished')).match(/mat\.defines = \{([^}]+)\}/)[1];
const flags = [...defines.matchAll(/\b(G_\w+):/g)].map(m => m[1]);
const common = [
  block(shading, 'const PARS ='),
  block(shading, 'chunk.lights_pars_begin +=', block(file('render/scans'), 'const SCAN_PARS =')),
  ShaderChunk.shadowmap_pars_fragment,
  block(file('render/rooms'), 'const SEEN ='),
  block(file('render/interiorShader'), 'const INTERIOR ='),
  block(file('geometry/shopFolk'), 'const SHOP_FOLK ='),
  block(room, 'const ROOM ='),
].join('\n');

for (const tagged of [false, true]) {
  const vertex = tagged ? file('geometry/cutaway').match(/uniform [^;]*sampler\w+ uSquash;/)[0] : '';
  const source = execFileSync('cpp', ['-P', '-DUSE_SHADOWMAP', '-DNUM_DIR_LIGHT_SHADOWS=1', ...flags.map(f => '-D'+f), '-'], {
    input: vertex + '\n' + common, encoding: 'utf8',
  });
  const units = new Set();
  for (const [, list] of source.matchAll(/uniform\s+(?:(?:lowp|mediump|highp)\s+)?[iu]?sampler\w+\s+([^;]+);/g)) {
    for (const entry of list.split(',')) {
      const [, name, count] = entry.trim().match(/^(\w+)(?:\s*\[\s*(\d+)\s*\])?$/);
      for (let i=0; i<Number(count ?? 1); i++) units.add(name + (count ? '['+i+']' : ''));
    }
  }
  console.log(tagged ? 'shop + squash' : 'shop', units.size, [...units].join(' '));
  if (!units.has('uArt') || !units.has('uShopFolk') || !units.has('directionalShadowMap[0]') || units.size > 16) process.exitCode = 1;
}
