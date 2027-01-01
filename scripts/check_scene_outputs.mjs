// node scripts/check_scene_outputs.mjs
// The city is drawn into colour, normals and sunlight at once. WebGL refuses to draw a material whose shader leaves one out, and says so
// only on the console. On 1 January 2027 the halls of four underground stations were missing for that reason.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src', import.meta.url));
// drawn into a picture of their own, never into the scene
const APART = [['geometry/shopFolk.ts', /uniform highp sampler2DArray atlas/, 'the cast behind the panes'], ['geometry/flora/field.ts', /light around the trees/], ['geometry/flora/wind.ts', /wind in the trees/], ['geometry/flora/materials.ts', /\} shadow`/]];
let bad = 0, seen = 0;
const whole = (code) => /out\s+(?:highp\s+)?vec4\s+\w+/.test(code) ? /location\s*=\s*1\s*\)/.test(code) : /#include <dithering_pars_fragment>/.test(code) && /#include <dithering_fragment>/.test(code);
if (whole('gl_FragColor = vec4( 1. );') || !whole('#include <dithering_pars_fragment>\n#include <dithering_fragment>')) throw new Error('the check itself is broken');
for (const f of readdirSync(join(root, 'geometry'), { recursive: true }).filter((f) => f.endsWith('.ts'))) {
  const code = readFileSync(join(root, 'geometry', f), 'utf8');
  for (const m of code.matchAll(/new THREE\.(?:Raw)?ShaderMaterial\(/g)) {
    let i = m.index + m[0].length, deep = 1; const from = i;
    while (deep && i < code.length) { const c = code[i++]; if (c === '(') deep++; else if (c === ')') deep--; }
    const body = code.slice(from, i), name = 'geometry/' + f;
    seen++;
    if (!/fragmentShader/.test(body)) continue;
    // the shader may be a constant written elsewhere in the file
    const text = /fragmentShader\s*:\s*(?:\/\*.*?\*\/\s*)?`/.test(body) ? body : body + (new RegExp(`const\\s+${/fragmentShader\s*:\s*(\w+)/.exec(body)?.[1] ?? '\\b\\B'}\\b[\\s\\S]*?\`;`).exec(code)?.[0] ?? '');
    if (APART.some(([file, what]) => file === name && what.test(text))) continue;
    // handed in by its name: every shader of the file must then be whole
    const handed = /[{,]\s*fragmentShader\s*[,}]/.test(body);
    if (!(handed ? (code.match(/#include <dithering_pars_fragment>/g) ?? []).length && (code.match(/#include <dithering_pars_fragment>/g) ?? []).length === (code.match(/#include <dithering_fragment>/g) ?? []).length : whole(text))) { bad++; console.log(`src/${name}:${code.slice(0, m.index).split('\n').length}: the shader does not write normals and sunlight; include dithering_pars_fragment and dithering_fragment`); }
  }
}
console.log(`${seen} shaders of the city, ${bad} which would not be drawn`);
if (bad || seen < 3) process.exitCode = 1;
