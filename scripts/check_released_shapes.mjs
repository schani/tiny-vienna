// A shape whose corners leave the page's memory after the upload needs its sphere beforehand: three.js works it out
// right after the upload (WebGLRenderer.projectObject, sorting), also for meshes that are never culled. Without it: "Cannot read
// properties of null" in the middle of a frame (staff of the shops, 2 Jan 2027).
import { readFileSync } from 'node:fs';
import { globSync } from 'node:fs';
let seen = 0, bad = 0;
for (const file of globSync('src/**/*.ts')) {
  const s = readFileSync(file, 'utf8'), name = s.match(/import \{[^}]*\brelease(?: as (\w+))?\b[^}]*\} from '[^']*compact'/);
  if (!name) continue;
  const call = name[1] ?? 'release', lines = s.split('\n');
  lines.forEach((l, i) => {
    // a sphere must be made or taken over in the function before (or in the next 20 lines, where one array serves several shapes)
    if (!new RegExp(`\\b${call}\\((g\\.getAttribute\\('position'\\)|a)\\)`).test(l) || /^\s*\/\//.test(l)) return;
    seen++;
    if (!/boundingSphere|computeBoundingSphere/i.test(lines.slice(Math.max(0, i - 130), i + 20).join('\n'))) { bad++; console.log(`FAULT ${file}:${i + 1} releases corners, no sphere: ${l.trim()}`); }
    else console.log(`ok    ${file}:${i + 1}`);
  });
}
console.log(`${seen} places release corners, ${bad} without a sphere`);
process.exitCode = bad || !seen ? 1 : 0;
