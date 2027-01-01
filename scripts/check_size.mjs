// Run after bake_parts.mjs. Pages counts the published files, before HTTP compression.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'dist';
const limit = 990_000_000;
const kinds = new Map();
let total = 0;
function visit(dir, prefix = '') {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    const name = prefix + entry.name;
    if (entry.isDirectory()) {
      visit(path, name + '/');
      continue;
    }
    const [top, sub] = name.split('/');
    const kind = top === 'data' ? 'data/' + sub : sub ? top : '(root)';
    const bytes = statSync(path).size;
    kinds.set(kind, (kinds.get(kind) ?? 0) + bytes);
    total += bytes;
  }
}
visit(root);
for (const [kind, bytes] of [...kinds].sort((a, b) => b[1] - a[1])) {
  console.log(String(bytes).padStart(12), kind);
}
console.log(String(total).padStart(12), 'bytes published,', limit - total, 'bytes left to 990 MB');
if (total > limit) process.exitCode = 1;
