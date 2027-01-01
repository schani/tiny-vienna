// Names used by the card, citizen and near-statue loaders. Compare only files
// of equal size within one family. Never substitute a merely similar image.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

export function duplicates() {
  const aliases = {};
  for (const [dir, suffix] of [['photos/statues', '.webp'], ['data/people', '.webp'], ['data/statues', '.bin']]) {
    const sizes = new Map();
    for (const name of readdirSync(join('public', dir)).sort()) {
      if (!name.endsWith(suffix) || name === 'shopfolk.webp') continue;
      const path = dir + '/' + name;
      const size = statSync(join('public', path)).size;
      const candidates = sizes.get(size) ?? [];
      const match = candidates.find(other => readFileSync(join('public', other)).equals(readFileSync(join('public', path))));
      if (match) aliases[path] = match.slice(dir.length + 1);
      else sizes.set(size, [...candidates, path]);
    }
  }
  return aliases;
}
