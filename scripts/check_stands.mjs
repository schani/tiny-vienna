// node scripts/check_stands.mjs. Check the two OSM inventories together.
import { build } from 'esbuild';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
const read = name => JSON.parse(readFileSync('public/data/'+name+'.json'));
const dir = mkdtempSync(join(tmpdir(), 'stands-'));
try {
  const outfile = join(dir,'check.mjs');
  await build({ stdin: { contents: `
    export {buildBitzinger, kitchenModel} from './src/geometry/heroes/bitzinger';
    export {Part} from './src/geometry/heroes/iconicKit';
    export {kiosk, streetKiosk} from './src/geometry/kiosk';
    export {buildStands,isStand} from './src/geometry/stands';`, resolveDir: process.cwd() },
    bundle: true, platform: 'node', format: 'esm', outfile, define: { 'import.meta.env.BASE_URL': '"/"' } });
  const {buildBitzinger, kitchenModel, Part, kiosk, streetKiosk, buildStands, isStand} = await import(outfile);
  const { buildings } = read('innere-stadt'), shops = read('shops');
  const weights = JSON.parse(readFileSync('src/geometry/heroes/standLight.json'));
  assert.equal(kitchenModel().tint.filter(m=>!m.startsWith('display#')).length, atob(weights).length, 'Rebake the altered kitchen');
  let count = 0, worst = 0;
  const check = (p, name) => {
    const glass = p.tint.filter(m=>m.startsWith('display#')).length;
    assert.ok(glass>=4 && !p.tint.some(m=>m.startsWith('warm#')), name);
    assert.ok(p.pos.every(Number.isFinite) && p.light.every(Number.isFinite),name);
    assert.equal(p.pos.length, p.tint.length*9);
    count++;
    worst = Math.max(worst,p.tint.length);
    console.log(name, p.tint.length,'triangles,',glass/2,'panes');
    p.free();
  };
  for(const b of buildings.filter(b=>b.btype==='kiosk' && !isStand(b))) {
    if (b.id==='w963426644') continue; // Opernpassage garage stairs, in buildPavilions
    assert.equal(b.id,'w202489567');
    check(buildBitzinger(b),b.name);
  }
  buildStands(buildings,shops,(id,name,ring,front)=>{
    assert.ok(front>=0 && front<ring.length);
    const p = new Part();
    kiosk(p,id,name,ring,front);
    check(p,id+' '+name);
    return [];
  });
  for (const [x,z,,,name] of read('streetscape').kiosks) {
    const p = streetKiosk(x,name);
    if (p) check(p,name+' '+x+','+z);
    else assert.ok(buildings.some(b=>b.name===name && b.outer.some(pt=>Math.hypot(pt[0]-x,pt[1]-z)<5)), name);
  }
  console.log(count,'sites, largest',worst,'triangles before print');
  assert.equal(count,21);
} finally {
  rmSync(dir,{recursive:true,force:true});
}
process.exit(0);
