// node scripts/check_mineral_shaders.mjs
// Verifies that:
// 1. No G_MINERAL (or non-mineral) shader compiles gStoneCuts or gRelief unless its stone uses it,
//    and no runtime `int mineral = isOrthographic` dispatch defeats compile-time specialization.
// 2. Every G_MINERAL variant drawn at the opening view is present in sampleMaterials(),
//    all remaining rock.* variants are covered by streetMineralMaterials(), and unify()
//    normalizes missing STANDARD defines so duplicate G_MINERAL programs are never created.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build, stop } from 'esbuild';

const at = (p) => new URL('../' + p, import.meta.url).pathname;
const dir = mkdtempSync(join(tmpdir(), 'mineral-'));

try {
  // 1. Bundle wallStone + scans (stubbing three) so we test the exact runtime SCAN_PARS string.
  const { outputFiles: scanOut } = await build({
    stdin: {
      contents: `
        export { rock } from './geometry/wallStone';
        export { SCAN_PARS } from './render/scans';
      `,
      resolveDir: at('src'),
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
  });
  const scanModPath = join(dir, 'scans.mjs');
  writeFileSync(scanModPath, scanOut[0].text);
  const { rock, SCAN_PARS } = await import(pathToFileURL(scanModPath));

  const shadingSrc = readFileSync(at('src/render/shading.ts'), 'utf8');
  const start = shadingSrc.indexOf('} else if ( gScanOn[ S_STONE ]');
  const end = shadingSrc.indexOf('    } else {\n      float under = smoothstep( 0.55, 0.15, seen );', start);
  assert.ok(start > 0 && end > start, 'Could not locate G_MINERAL stone block in src/render/shading.ts');
  const stoneBlock = shadingSrc
    .slice(start, end)
    .replace(/\$\{rock\.(\w+)\}/g, (_, k) => {
      assert.ok(k in rock, `Unknown rock.${k}`);
      return String(rock[k]);
    });

  // Keep S_* layer names symbolic while preprocessing #if/#ifdef on G_MINERAL.
  const scanStripped = SCAN_PARS.replace(/^#define S_\w+ \d+\n/gm, '');
  const combined = `${scanStripped}\n// --- STONE ---\n${stoneBlock}`;
  const fullForSize = `${SCAN_PARS}\n// --- STONE ---\n${stoneBlock}`;

  const expected = {
    'non-mineral': { relief: false, cuts: false, granite: false, reliefLayer: false },
    limestone: { relief: false, cuts: false, granite: false, reliefLayer: false },
    sandstone: { relief: false, cuts: false, granite: false, reliefLayer: false },
    granite: { relief: false, cuts: true, granite: true, reliefLayer: false },
    conglomerate: { relief: true, cuts: true, granite: false, reliefLayer: true },
    rubble: { relief: true, cuts: false, granite: false, reliefLayer: true },
    fineAggregate: { relief: true, cuts: true, granite: false, reliefLayer: true },
  };

  console.log('variant'.padEnd(16), 'chars'.padStart(7), 'lines'.padStart(6), 'gRelief'.padStart(8), 'gStoneCuts'.padStart(11), 'S_GRANITE'.padStart(10), 'S_RELIEF'.padStart(9));
  for (const [name, val] of [['non-mineral', null], ...Object.entries(rock)]) {
    const args = ['-P', ...(val !== null ? [`-DG_MINERAL=${val}`] : []), '-'];
    const sym = execFileSync('cpp', args, { input: combined, encoding: 'utf8' });
    const full = execFileSync('cpp', args, { input: fullForSize, encoding: 'utf8' });
    const lines = full.split('\n').filter((l) => l.trim()).length;
    const hasRelief = /\bgRelief(?:Sample)?\b/.test(sym);
    const hasCuts = /\bgStoneCuts\b/.test(sym);
    const hasGranite = /\bS_GRANITE\b/.test(sym);
    const hasReliefLayer = /\bS_RELIEF\b/.test(sym);
    const hasRuntimeDispatch = /\bint\s+mineral\s*=\s*isOrthographic\b/.test(sym);
    console.log(
      name.padEnd(16),
      String(full.length).padStart(7),
      String(lines).padStart(6),
      String(hasRelief).padStart(8),
      String(hasCuts).padStart(11),
      String(hasGranite).padStart(10),
      String(hasReliefLayer).padStart(9)
    );
    const exp = expected[name];
    assert.ok(exp, `Unexpected rock variant ${name}; add expectations to scripts/check_mineral_shaders.mjs`);
    assert.equal(hasRelief, exp.relief, `${name}: expected gRelief=${exp.relief}, got ${hasRelief}`);
    assert.equal(hasCuts, exp.cuts, `${name}: expected gStoneCuts=${exp.cuts}, got ${hasCuts}`);
    assert.equal(hasGranite, exp.granite, `${name}: expected S_GRANITE=${exp.granite}, got ${hasGranite}`);
    assert.equal(hasReliefLayer, exp.reliefLayer, `${name}: expected S_RELIEF=${exp.reliefLayer}, got ${hasReliefLayer}`);
    assert.equal(hasRuntimeDispatch, false, `${name}: runtime mineral = isOrthographic dispatch defeats compile-time pruning`);
  }

  // 2. Check sampleMaterials() covers every opening-view G_MINERAL variant and streetMineralMaterials() covers the rest.
  const samplesSrc = readFileSync(at('src/render/samples.ts'), 'utf8');
  const parseMinerals = (fnName) => {
    const fnStart = samplesSrc.indexOf(`export function ${fnName}`);
    assert.ok(fnStart >= 0, `Missing ${fnName} in src/render/samples.ts`);
    const nextFn = samplesSrc.indexOf('\nexport function ', fnStart + 1);
    const body = samplesSrc.slice(fnStart, nextFn > 0 ? nextFn : undefined);
    const found = new Set();
    for (const m of body.matchAll(/\brock\.(\w+)\b/g)) {
      assert.ok(m[1] in rock, `Unknown rock.${m[1]} in ${fnName}`);
      found.add(rock[m[1]]);
    }
    return found;
  };
  const openingSamples = parseMinerals('sampleMaterials');
  const streetSamples = parseMinerals('streetMineralMaterials');

  // Opening-view heroes using G_MINERAL: michaelertrakt (limestone), neueBurg (limestone),
  // churchKit churches (limestone), staatsoper (granite), hofburg / iconic (limestone, sandstone, granite).
  const openingRequired = new Set([rock.limestone, rock.sandstone, rock.granite]);
  for (const [file, kinds] of [
    ['src/geometry/heroes/michaelertrakt.ts', ['limestone']],
    ['src/geometry/heroes/neueBurg.ts', ['limestone']],
    ['src/geometry/heroes/staatsoperAndAlbertina.ts', ['granite']],
  ]) {
    const code = readFileSync(at(file), 'utf8');
    for (const m of code.matchAll(/G_MINERAL\s*:\s*rock\.(\w+)/g)) {
      assert.ok(kinds.includes(m[1]), `New opening-view mineral rock.${m[1]} in ${file}`);
      openingRequired.add(rock[m[1]]);
    }
  }
  for (const m of openingRequired) {
    assert.ok(openingSamples.has(m), `Opening-view G_MINERAL=${m} is missing from sampleMaterials()`);
  }
  for (const [name, val] of Object.entries(rock)) {
    assert.ok(
      openingSamples.has(val) || streetSamples.has(val),
      `rock.${name} (${val}) is neither in sampleMaterials() nor in streetMineralMaterials()`
    );
  }

  // 3. Check unify() normalizes missing STANDARD define so churchKit/michaelertrakt share programs with sampleMaterials().
  // Stub ./breath so its top-level MessageChannel does not keep the Node event loop alive.
  const stubBreath = {
    name: 'stub-breath',
    setup(b) {
      b.onResolve({ filter: /\/breath$/ }, () => ({ path: 'breath-stub', namespace: 'stub' }));
      b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const breath = () => Promise.resolve(); export const due = () => false;', loader: 'js' }));
    },
  };
  const { outputFiles: progOut } = await build({
    stdin: {
      contents: `
        import * as THREE from 'three';
        import './render/shading';
        import { unify } from './render/programs';
        export function testStandardNormalize() {
          const g = new THREE.Group();
          const m = new THREE.MeshStandardMaterial({ defines: { G_MINERAL: 1 } });
          g.add(new THREE.Mesh(new THREE.BoxGeometry(), m));
          unify(g, () => {}, () => new THREE.MeshDepthMaterial());
          return m.defines;
        }
      `,
      resolveDir: at('src'),
      loader: 'ts',
    },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    plugins: [stubBreath],
  });
  const progModPath = join(dir, 'programs.mjs');
  writeFileSync(progModPath, progOut[0].text);
  const { testStandardNormalize } = await import(pathToFileURL(progModPath));
  const norm = testStandardNormalize();
  assert.deepEqual(Object.keys(norm), ['STANDARD', 'G_MINERAL'], `Expected normalized defines [STANDARD, G_MINERAL], got ${JSON.stringify(norm)}`);

  console.log('Mineral shader specialization, sampleMaterials() opening coverage, and define normalization passed.');
} finally {
  rmSync(dir, { recursive: true, force: true });
  await stop();
}
