// Reuse the close meshes collected by check_open_shapes.mjs, one group
// at a time. No renderer or GPU required. See reference/landmarks/passages.
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, openSync, closeSync } from 'node:fs';
import { resolve, join } from 'node:path';

const [stage, output] = process.argv.slice(2);
if (!stage || !output) throw Error('Provide the collected mesh directory and the walk survey directory');
const files = ['street', 'statues', 'houses', 'heroes', 'landmarks', 'dom', 'foot'];
const labels = files.map((key) => JSON.parse(readFileSync(join(stage, key + '.json'))));
const program = resolve(output, 'sections');
const hits = join(output, 'contacts');
if (!process.argv.includes('--reuse')) {
  // Omit simplified map copies and the distant cathedral. Foot mode
  // has its own cathedral. The horizontal discs beneath street lamps
  // are pools of light, not physical parts of the lamps.
  writeFileSync(
    join(output, 'omit.txt'),
    labels
      .flatMap((rows, f) =>
        rows.flatMap(([label, , , , primitive, mode], id) =>
          mode === 1 || label.startsWith('map-statue/') || (label === 'street' && primitive === 'CircleGeometry') ? [1000000 * f + id] : [],
        ),
      )
      .join('\n'),
  );
  execFileSync('g++', ['-std=c++17', '-O3', 'scripts/walk_sections.cpp', '-o', program]);
  const fd = openSync(hits, 'w');
  try {
    execFileSync(program, [join(output, 'rays.bin'), join(output, 'omit.txt'), ...files.map((key) => join(stage, key + '.bin'))], {
      stdio: ['ignore', fd, 'inherit'],
    });
  } finally {
    closeSync(fd);
  }
}
const counts = new Map(),
  sites = new Set();
const out = ['type\tx\tz\tobject or direction'];
for (const line of readFileSync(hits, 'utf8').split('\n')) {
  if (!line) continue;
  const [kind, x, z, id] = line.split(' ');
  const [label, house, , mesh] = kind === 'inside' ? labels[Math.floor(+id / 1000000)][+id % 1000000] : [];
  const name = kind === 'inside' ? house || (label === 'street' ? mesh : label) : ['east', 'west', 'south', 'north'][id];
  const group = kind === 'inside' ? (house ? 'houses' : label === 'street' ? mesh : label.split('/')[0]) : 'unbacked stop';
  counts.set(group, (counts.get(group) ?? 0) + 1);
  sites.add(kind + ' ' + x + ' ' + z);
  out.push([kind, x, z, name].join('\t'));
}
writeFileSync(join(output, 'contacts.tsv'), out.join('\n') + '\n');
console.log(sites.size, 'candidate positions');
for (const [group, n] of [...counts].sort((a, b) => b[1] - a[1])) console.log(group, n);
// These labels contain rigid objects only. A single reachable cell
// through a post or a seat is a regression, even in a different street.
for (const [name, n] of counts) {
  if (/^(?:bench-|bin-|lamps-|postbox$|signals$|bollard$)/.test(name) && n) {
    console.error('Walkable positions overlapping', name, n);
    process.exitCode = 1;
  }
}
