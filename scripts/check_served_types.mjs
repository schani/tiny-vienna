// Files a browser reads by itself (programs, pages, styles) must not be stored packed in a build: the host packs them on the way,
// and a reader that does not unpack gets nonsense. On 1 Jan 2027 a packed .wasm stopped the decoder of all surface pictures.
//   node scripts/check_served_types.mjs <dist>
import { open, readdir } from 'node:fs/promises';
import { join } from 'node:path';
const dist = process.argv[2] ?? 'dist';
let seen = 0, bad = 0;
for (const e of await readdir(dist, { recursive: true, withFileTypes: true })) {
  if (!e.isFile() || !/\.(wasm|m?js|css|html|json|svg|webmanifest)$/.test(e.name)) continue;
  const file = join(e.parentPath, e.name), h = await open(file), b = Buffer.alloc(4);
  await h.read(b, 0, 4, 0); await h.close(); seen++;
  if (b[0] === 0x1f && b[1] === 0x8b) { bad++; console.log('FAULT stored packed:', file); }
  else if (e.name.endsWith('.wasm') && b.toString('latin1') !== '\0asm') { bad++; console.log('FAULT not a program:', file); }
}
console.log(`${seen} files read by the browser itself, ${bad} faults`);
process.exitCode = bad || !seen ? 1 : 0;
