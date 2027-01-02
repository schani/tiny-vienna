// What is put in front of a shader must end its line: three begins some shaders with "#define LAMBERT",
// and "}#define" is no GLSL. Version 104 went out with one such join; the part was not drawn and the console filled with errors.
// Also: no "#" command after other text on a line of a template. Usage: node scripts/check_shader_joins.mjs
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const root = new URL('../src/', import.meta.url).pathname, bad = [];
let joins = 0, files = 0;
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : /\.ts$/.test(e.name) ? [join(d, e.name)] : []));
for (const f of walk(root)) {
  const s = readFileSync(f, 'utf8'), at = (i) => `${f.slice(root.length)}:${s.slice(0, i).split('\n').length}`;
  files++;
  // X + shader.fragmentShader: X must be a literal with a line break at its end
  for (const m of s.matchAll(/\+\s*\w+\.(fragment|vertex)Shader\b/g)) {
    joins++;
    const left = s.slice(Math.max(0, m.index - 200), m.index).trimEnd();
    if (!/(\\n|\n)[ \t]*['"`]$/.test(left)) bad.push(`${at(m.index)} what stands before ${m[0].slice(1).trim()} does not end its line`);
  }
  // ${...}${shader.fragmentShader} or text${shader…} in a template
  for (const m of s.matchAll(/(.?)\$\{\w+\.(fragment|vertex)Shader\b/g)) {
    joins++;
    const before = s.slice(0, m.index + m[1].length);
    if (!/(\n|\\n|`)$/.test(before)) bad.push(`${at(m.index)} the shader begins in the middle of a line`);
  }
  // a command after a closing bracket, a semicolon or an inserted piece on the same line
  for (const m of s.matchAll(/[;})][ \t]*#(define|if|ifdef|ifndef|else|endif|include)\b/g)) {
    const line = s.slice(s.lastIndexOf('\n', m.index) + 1, m.index);
    if (/^\s*(\/\/|\*)/.test(line) || (/\$\{[^}]*$/.test(line) && /\\n/.test(line))) continue;
    bad.push(`${at(m.index)} "${s.slice(m.index, m.index + 24).replace(/\n/g, ' ')}"`);
  }
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`${joins} joins in ${files} files, every shader begins on its own line`);
