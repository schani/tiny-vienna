// Run after bake_parts.mjs. Pages counts the published files, before HTTP compression.
import { readdirSync, statSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'dist';
const limit = 990_000_000;
const kinds = new Map(), js = [];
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
    if (top === 'assets' && name.endsWith('.js')) js.push(path);
    total += bytes;
  }
}
visit(root);
// A diagnostic only. Always apply the limit to the actual deployment.
const city = js.find(path => /[/\\]city-[^/]+[.]js$/.test(path));
if (city && readFileSync(city, 'utf8').includes('async function init() {')) {
  const { transform } = await import('esbuild');
  let saving = 0;
  for (const path of js) {
    const source = readFileSync(path);
    const { code } = await transform(source, { minify: true, format: 'esm', target: 'esnext' });
    saving += source.length - Buffer.byteLength(code);
  }
  console.log('Local unminified JS adds approximately', saving, 'bytes (esbuild estimate, included below)');
}
for (const [kind, bytes] of [...kinds].sort((a, b) => b[1] - a[1])) {
  console.log(String(bytes).padStart(12), kind);
}
console.log(String(total).padStart(12), 'bytes published,', limit - total, 'bytes left to 990 MB');
if (total > limit) process.exitCode = 1;
