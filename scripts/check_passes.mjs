// node scripts/check_passes.mjs
// Every setting a picture pass of the cathedral or the library reads must be handed to it by the code which builds the pass.
// One that is missing is zero: on 1 January 2027 the daylight of the nave got a colour matrix, the outside shares that shader,
// did not know of it, and the whole cathedral was black outside.
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, stop } from 'esbuild';

const at = (p) => new URL('../' + p, import.meta.url).pathname, dir = mkdtempSync(join(tmpdir(), 'passes-'));
let bad = 0, seen = 0;
try {
  const { outputFiles } = await build({ stdin: { contents: `export * from './facadeShader'; export * as inner from './navePasses';`, resolveDir: at('src/render'), loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' });
  const file = join(dir, 'shaders.mjs'); writeFileSync(file, outputFiles[0].text);
  const all = await import(pathToFileURL(file)), shaders = { ...all.inner, ...all };
  for (const name of ['facade', 'nave']) {
    const code = readFileSync(at(`src/render/${name}.ts`), 'utf8');
    for (const m of code.matchAll(/pass\((\w+), \{/g)) {
      const glsl = shaders[m[1]];
      if (typeof glsl !== 'string') continue;
      let i = m.index + m[0].length, deep = 1; const from = i;
      while (deep) { const c = code[i++]; if ('{(['.includes(c)) deep++; else if ('})]'.includes(c)) deep--; }
      // the keys of the object itself, without what is nested in its values
      let flat = ''; deep = 0;
      for (const c of code.slice(from, i - 1)) { if ('{(['.includes(c)) deep++; if (!deep) flat += c; if ('})]'.includes(c)) deep--; }
      if (/\.\.\./.test(flat)) continue;
      const given = new Set(flat.split(',').map((k) => k.split(':')[0].trim()));
      const body = glsl.replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '');
      seen++;
      for (const u of body.matchAll(/uniform\s+(?:(?:lowp|mediump|highp)\s+)?\w+\s+([^;]+);/g))
        for (const k of u[1].split(',').map((k) => k.replace(/\[.*/, '').trim()))
          if (body.split(new RegExp(`\\b${k}\\b`)).length > 2 && !given.has(k)) { bad++; console.log(`${name}.ts: the pass ${m[1]} is never given ${k}`); }
    }
  }
} finally { rmSync(dir, { recursive: true }); await stop(); }
console.log(`${seen} passes, ${bad} settings missing`);
if (bad || seen < 8) process.exitCode = 1;
