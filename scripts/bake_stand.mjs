// EMBREE points to the Embree 3 distribution containing include/ and libembree3.so.
import { build } from 'esbuild';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'stand-'));
try {
  const src = 'src/geometry/heroes/', outfile = join(dir, 'room.mjs'), exe = join(dir, 'light'), root = process.env.EMBREE;
  await build({ entryPoints: [src+'bitzinger.ts'], outfile, platform: 'node', format: 'esm', bundle: true, define: { 'import.meta.env.BASE_URL': '"/"' } });
  const p = (await import(outfile)).kitchenModel();
  const bytes = [];
  const pos = p.pos;
  p.tint.forEach((m,i) => {
    if (!m.startsWith('display#')) bytes.push(...pos.subarray(i*9,i*9+9));
  });
  execFileSync('c++', ['-O3','-std=c++17','scripts/bake_stand.cpp','-o',exe,'-I'+root+'/include','-L'+root,'-Wl,-rpath,'+root,'-lembree3']);
  const light = execFileSync(exe, [], { input: Buffer.from(new Float32Array(bytes).buffer) });
  console.log(light.length,'triangles');
  writeFileSync(src+'standLight.json', JSON.stringify(light.toString('base64'))+'\n');
} finally {
  rmSync(dir,{recursive:true,force:true});
}
process.exit(0); // Imported renderer modules keep worker message channels alive.
