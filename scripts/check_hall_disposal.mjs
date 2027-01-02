// node scripts/check_hall_disposal.mjs
// Leaving a station must free its own textures and nothing else. Every material
// receives shared uniforms from the renderer (numbers, vectors, noise), so a
// loop over all uniforms either throws half way or frees a texture in use.
import { readFileSync, readdirSync } from 'node:fs';

const files = readdirSync('src', { recursive: true }).filter(f => f.endsWith('.ts'));
const bad = files.filter(f => /Object\.values\([^)]*uniforms\)\)\s*[^;\n]*\.dispose\(/.test(readFileSync('src/' + f, 'utf8')));
const hall = readFileSync('src/geometry/scenes/concourse.ts', 'utf8');
const own = [...hall.match(/uniforms: \{([\s\S]*?)\n    \},/)[1].matchAll(/(\w+):\{value:(?:map|index|tiles)\}/g)].map(m => m[1]).sort();
const freed = [...hall.match(/for\(const name of \[(.*?)\]\) mat\.uniforms\[name\]\.value\.dispose/)?.[1].matchAll(/'(\w+)'/g) ?? []].map(m => m[1]).sort();
if (own.join() !== freed.join()) bad.push('hall material has ' + own + ', frees ' + freed);
console.log(files.length, 'sources,', own.length, 'hall textures freed by name, faults', bad);
process.exitCode = bad.length ? 1 : 0;
