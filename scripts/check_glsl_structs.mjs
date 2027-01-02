// node scripts/check_glsl_structs.mjs
// WebGL forbids `a ? b : c`, `==` and `!=` on structures and on whole arrays; other GLSL compilers let them pass.
// On 1 January 2027 two such lines took the ground and every house away, while all checks outside a browser were content.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../src', import.meta.url));
const files = readdirSync(root, { recursive: true }).filter((f) => /\.(ts|glsl|js)$/.test(f)).map((f) => [f, readFileSync(join(root, f), 'utf8').replace(/\/\/[^\n]*/g, (m) => ' '.repeat(m.length)).replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))]);
// where GLSL is written: the template strings
const glsl = (code) => [...code.matchAll(/`(?:[^`\\]|\\[\s\S])*`/g)];
const structs = new Set(files.flatMap(([, code]) => glsl(code).flatMap((m) => [...m[0].matchAll(/\bstruct\s+(\w+)\s*\{/g)].map((s) => s[1]))));
const type = `(?:${[...structs].join('|')})`, makers = new Set(structs);
for (const [, code] of files) for (const m of glsl(code)) for (const f of m[0].matchAll(new RegExp(`\\b${type}\\s+(\\w+)\\s*\\([^;{]*\\)\\s*\\{`, 'g'))) makers.add(f[1]);

/** The value an operand has as a whole: `name`, `name( … )`, in brackets or not; what is followed by .x or [i] is a part and allowed. */
function whole(text, held, any = false) {
  let t = text.trim();
  while (t.startsWith('(') && t.endsWith(')')) t = t.slice(1, -1).trim();
  const m = /^(\w+)\s*(\(|$)/.exec(t);
  if (!m) return false;
  if (!m[2]) return any || held.has(m[1]);
  let i = m[0].length, deep = 1;
  while (i < t.length && deep) { if (t[i] === '(') deep++; else if (t[i] === ')') deep--; i++; }
  return i === t.length && (any || makers.has(m[1]));
}

export function faults(code) {
  const out = [];
  for (const block of glsl(code)) {
    const text = block[0].replace(/\$\{[^{}]*\}/g, (m) => '0'.padEnd(m.length)), held = new Set();
    for (const m of text.matchAll(new RegExp(`\\b${type}\\s+(\\w+)\\s*(?:[=;,)]|$)`, 'g'))) held.add(m[1]);
    for (const m of text.matchAll(/\?/g)) {
      // the second operand up to its colon, the third up to where the expression ends
      let i = m.index + 1, deep = 0, more = 0; const a = i;
      for (; i < text.length; i++) { const c = text[i]; if ('(['.includes(c)) deep++; else if (')]'.includes(c)) { if (!deep--) break; } else if (c === '?' && !deep) more++; else if (c === ':' && !deep && !more--) break; else if (c === ';') break; }
      if (text[i] !== ':') continue;
      const yes = text.slice(a, i), b = ++i; deep = 0;
      for (; i < text.length; i++) { const c = text[i]; if ('(['.includes(c)) deep++; else if (')]'.includes(c)) { if (!deep--) break; } else if ((c === ',' || c === ';' || c === '?' || c === ':') && !deep) break; }
      // names repeat between functions: one side is known to be a structure, and the other could be
      const no = text.slice(b, i);
      if ((whole(yes, held) && whole(no, held, true)) || (whole(no, held) && whole(yes, held, true))) out.push([block.index + m.index, text.slice(a, i).trim()]);
    }
    for (const m of text.matchAll(/\b(\w+)\s*(?:==|!=)\s*(\w+)\b(?!\s*[.[(])/g)) if (held.has(m[1]) && held.has(m[2]) && text[m.index - 1] !== '.') out.push([block.index + m.index, m[0]]);
  }
  return out;
}

// the check must see the two lines which were wrong, and nothing in a right one
const tries = ['`Scan cut = far ? gRelief( a, b ) : gScanRaw( c );`', '`Scan a, b; a = far ? ( a ) : gScanRaw( c );`'], right = ['`vec3 cut = far ? gRelief( a, b ).tone : gScanRaw( c ).tone; float x = i == 0 ? 1. : 2.;`'];
if (!structs.has('Scan') || tries.some((t) => !faults(t).length) || right.some((t) => faults(t).length)) { console.log('the check itself is broken'); process.exit(1); }
let bad = 0;
for (const [f, code] of files) for (const [at, what] of faults(code)) { bad++; console.log(`src/${f}:${code.slice(0, at).split('\n').length}: a structure chosen with ?: or compared: ${what.slice(0, 120)}`); }
console.log(`${files.length} files, ${structs.size} structures, ${makers.size - structs.size} functions which return one, ${bad} faults`);
if (bad) process.exitCode = 1;
