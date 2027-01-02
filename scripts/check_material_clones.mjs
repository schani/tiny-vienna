// Run from the project root. Let TypeScript resolve imports, aliases, worker
// entry points, inferred factory returns and constrained generic parameters.
import ts from 'typescript';
import { relative } from 'node:path';
import { strict as assert } from 'node:assert';
import { MeshStandardMaterial, MeshPhysicalMaterial } from 'three';
import { build } from 'esbuild';

const file = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
const config = ts.parseJsonConfigFileContent(file.config, ts.sys, process.cwd(), { allowJs: true });
const program = ts.createProgram(config.fileNames, config.options);
const checker = program.getTypeChecker();
const copies = [], raw = [], unknown = [];
const untyped = ts.TypeFlags.Any | ts.TypeFlags.Unknown;
const uniform = (x) => ts.isPropertyAccessExpression(x) && x.name.text === 'value';
let implementations = 0;
function material(t) {
  if (t.isUnionOrIntersection()) return t.types.some(material);
  const base = checker.getBaseConstraintOfType(t);
  return !!t.getProperty('isMaterial') || (base && base !== t && material(base));
}
for (const source of program.getSourceFiles()) {
  const path = relative(process.cwd(), source.fileName);
  if (!path.startsWith('src/') || source.isDeclarationFile) continue;
  const helpers = new Set(['copyMaterial']);
  for (const stmt of source.statements) {
    if (!ts.isImportDeclaration(stmt)) continue;
    const imports = stmt.importClause?.namedBindings;
    if (imports && ts.isNamedImports(imports)) {
      for (const entry of imports.elements) if (entry.propertyName?.text === 'copyMaterial') helpers.add(entry.name.text);
    }
  }
  function walk(node) {
    if (ts.isCallExpression(node)) {
      const callee = node.expression;
      const access = ts.isPropertyAccessExpression(callee) || ts.isElementAccessExpression(callee);
      const name = ts.isElementAccessExpression(callee) ? callee.argumentExpression.text :
        ts.isPropertyAccessExpression(callee) ? callee.name.text : callee.text;
      const method = access && (name === 'clone' || name === 'copy');
      const helper = helpers.has(name);
      if (method || helper) {
        const arg = helper || name === 'copy' ? node.arguments[0] : callee.expression;
        const types = [arg, access && callee.expression, node].filter(Boolean).map(x => checker.getTypeAtLocation(x));
        const site = path + ':' + (source.getLineAndCharacterOfPosition(node.getStart()).line + 1) + ' ' + node.getText().slice(0, 88);
        if (helper) copies.push(site);
        else if (path === 'src/render/copyMaterial.ts' && name === 'clone' && arg.getText() === 'source') {
          // The implementation itself is exercised below with both material classes.
          implementations++;
        } else if (types.some(material)) raw.push(site);
        else if (types[0].flags & untyped) {
          // Uniform values are untyped in Three. A material cannot be a
          // WebGL uniform, and a typed vector cannot copy a material.
          const receiver = callee.expression;
          if (name === 'clone' || ((types[1].flags & untyped) && !uniform(receiver) && !uniform(arg))) unknown.push(site);
        }
      }
    }
    ts.forEachChild(node, walk);
  }
  walk(source);
}
console.log('Material copies through the checked helper', copies);
assert.deepEqual(unknown, [], 'Unresolved copy. Give the receiver or source a type.');
const code = await build({
  entryPoints: ['src/render/copyMaterial.ts'],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
});
const { copyMaterial, materialHooks } = await import(
  'data:text/javascript;base64,' + Buffer.from(code.outputFiles[0].contents).toString('base64')
);
for (const Type of [MeshStandardMaterial, MeshPhysicalMaterial]) {
  const source = new Type();
  source.defines = { ...source.defines, G_CLEAN: '', G_NO_SNOW: '', G_LEAF: '', G_STATUE: '', USE_UV: '', TEST_COUNT: 3 };
  source.customProgramCacheKey = function () { return this.defines.TEST_COUNT.toString(); };
  source.onBeforeCompile = function (shader) { shader.owner = this; };
  const losses = (target) => Object.keys(source.defines).filter((k) => source.defines[k] !== target.defines?.[k]);
  const copy = copyMaterial(source);
  console.log(Type.name, 'raw clone loses', losses(source.clone()), 'raw copy loses', losses(new Type().copy(source)), 'helper loses', losses(copy));
  assert.deepEqual(copy.defines, source.defines);
  assert.notEqual(copy.defines, source.defines);
  assert.equal(copy.customProgramCacheKey(), source.customProgramCacheKey());
  copy.defines.TEST_COUNT = 4;
  assert.equal(copy.customProgramCacheKey(), '4');
  assert.equal(source.customProgramCacheKey(), '3');
  const shader = {};
  copy.onBeforeCompile(shader);
  assert.equal(shader.owner, copy);
  // In the city the prototype accessor owns this hook. Workers can
  // also create materials before the accessor is installed.
  const marked = new Type();
  materialHooks.set(marked, source.onBeforeCompile);
  const again = copyMaterial(marked);
  assert.equal(materialHooks.get(again), source.onBeforeCompile);
}
assert.equal(implementations, 1);
assert(copies.length > 0);
assert.deepEqual(raw, [], 'Unprotected material copy. Use copyMaterial to preserve the flags and shader hooks.');
