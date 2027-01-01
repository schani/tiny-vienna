// node scripts/check_glyphs.mjs for the fast pass. For computed labels as well,
// node scripts/check_signs.mjs --glyphs constructs the fronts and landmarks.
// Check actual paint words, fixed inscriptions and the strings sent to
// Canvas 2D. Work file by file so the full city fits in a small Node heap.
import ts from 'typescript';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
const read = (file) => readFileSync(file, 'utf8');
const font = (file, start, end, name) => {
  const src = read('src/geometry/' + file + '.ts');
  const begin = src.indexOf(start),
    last = src.indexOf(end, begin);
  if (begin < 0 || last < 0) throw Error('Cannot locate ' + file);
  return new Function(stripTypeScriptTypes(src.slice(begin, last)) + '\nreturn ' + name)();
};
const raised = font(
  'heroes/iconicKit',
  'const GLYPHS:',
  '// ---------------------------------------------------------------- surfaces',
  'GLYPHS',
);
const road = font('streets', 'const GLYPHS:', 'for (const [x, z, a, text', 'GLYPHS');
const stroke = font('dom/insideKit', 'const STROKES:', '/** A line of capitals', 'STROKES');
const roman = font('heroes/hofburgLetters', 'const T =', '/** line of capitals', 'GLYPHS');
const greek = font('fronts/streets/griechenkirche', 'const STROKES:', 'const greek =', 'STROKES');
const missing = new Map(),
  counts = new Map();
const canvas = new Set();
const ranges = execFileSync('fc-list', ['--format', '%{charset}\n'], { encoding: 'utf8', maxBuffer: 12e6 }).trim().split(/\s+/);
for (const q of new Set(ranges)) {
  const [a, b = a] = q.split('-').map((t) => parseInt(t, 16));
  for (let i = a; i <= b; i++) canvas.add(i);
}
function test(font, s, file) {
  if (!s) return;
  counts.set(font, 1 + (counts.get(font) || 0));
  for (const c of s)
    if (!/\s/.test(c) && !(font === canvas ? canvas.has(c.codePointAt(0)) : Object.hasOwn(font, c))) {
      const key = file + ' ' + JSON.stringify(c);
      missing.set(key, s);
    }
}
for (const [, , , text] of JSON.parse(read('public/data/roads-detail.json')).orthoPaint.words) test(road, text, 'road markings');
for (const p of JSON.parse(read('public/data/shops.json')).pois) test(canvas, p.name + p.brand, 'shops');
for (const [, , , name] of JSON.parse(read('public/data/streetscape.json')).signs) test(canvas, name, 'street plates');
for (const f of [stroke, raised, canvas]) test(f, "ST. STEPHEN’S QUIETLY ß Ä É & ’ – ' 0123456789", 'regression');
test(raised, 'Nº OCAKBAŞI ΕΣΤΙΑ Cà Phê Lalot', 'generated signs');
let computed = 0;
function inspect(file) {
  const src = read(file);
  if (!/\.text\(|\b(?:letters|letter|attic|niches|capitals|fillText|strokeText|greek|line|text)\(|is: 'text'/.test(src)) return;
  const root = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true);
  function check(font, a) {
    if (!a) return;
    if (ts.isStringLiteralLike(a)) test(font, a.text, file);
    else if (ts.isIdentifier(a) && !file.endsWith('/griechenkirche.ts')) {
      // Inline arrays passed to .forEach and .map, including poster headlines.
      for (let n = a.parent; n; n = n.parent) {
        if (!ts.isArrowFunction(n) || n.parameters[0]?.name.getText(root) !== a.text) continue;
        const source = n.parent.expression?.expression;
        if (source && ts.isArrayLiteralExpression(source) && source.elements.every(ts.isStringLiteralLike)) return check(font, source);
        break;
      }
      computed++;
    } else if (ts.isArrayLiteralExpression(a)) for (const item of a.elements) check(font, item);
    else if (ts.isConditionalExpression(a)) {
      check(font, a.whenTrue);
      check(font, a.whenFalse);
    } else if (ts.isTemplateExpression(a)) {
      test(font, a.head.text, file);
      for (const sp of a.templateSpans) test(font, sp.literal.text, file);
      computed++;
    } else computed++;
  }
  function visit(n) {
    if (ts.isCallExpression(n)) {
      const op = n.expression.getText(root),
        a = n.arguments;
      if (op.endsWith('.text') && a.length >= 5) check(raised, a[1]);
      else if (op === 'letters' && file.includes('/fronts/streets/') && !file.endsWith('/tuchlaubenWest.ts'))
        check(raised, a[src.includes('rotenturmPieces') || file.endsWith('/rotenturmPieces.ts') ? 0 : src.includes('vorlauf5Parts') ? 1 : 2]);
      else if (op === 'letter' && src.includes('hofburgOrnament')) check(roman, a[2]);
      else if ((op === 'attic' && file.endsWith('/neueBurg.ts')) || (op === 'niches' && file.endsWith('/operaNeighbours.ts')))
        check(roman, a[2]);
      else if (op === 'capitals') check(roman, a[0]);
      else if (op === 'text' && file.endsWith('/prunksaal/stairs.ts')) check(stroke, a[0]);
      else if (op === 'line' && file.endsWith('/prints.ts')) check(canvas, a[1]);
      else if (/\.(fillText|strokeText)$/.test(op)) check(canvas, a[0]);
    }
    if (ts.isObjectLiteralExpression(n) && n.properties.some((p) => p.name?.getText(root) === 'is' && p.initializer?.text === 'text'))
      check(raised, n.properties.find((p) => p.name?.getText(root) === 's')?.initializer);
    if (file.endsWith('/griechenkirche.ts') && ts.isStringLiteralLike(n) && /[Α-Ω]/.test(n.text)) test(greek, n.text, file);
    ts.forEachChild(n, visit);
  }
  visit(root);
}
for (const name of readdirSync('src/geometry', { recursive: true })) if (name.endsWith('.ts')) inspect('src/geometry/' + name);
let draws = 0;
export function checkDrawn(face, text) {
  draws++;
  test({ raised, roman, canvas }[face], String(text), 'built ' + face);
}
export function missingCell(face, ch, text) {
  missing.set('atlas ' + face + ' ' + JSON.stringify(ch) + ' in ' + text, text);
}
export function reportGlyphs() {
  for (const [label, f] of Object.entries({ raised, road, stroke, roman, greek, canvas })) console.log(label, counts.get(f) || 0);
  if (draws) console.log(draws, 'calls while building houses and landmarks');
  else console.log(computed, 'computed expressions require runtime coverage');
  for (const [key, s] of missing) console.error(key, s.slice(0, 80));
  if (missing.size) process.exitCode = 1;
}
if (!process.argv.includes('--glyphs')) reportGlyphs();
