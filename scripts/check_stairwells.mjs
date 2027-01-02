// Street -> landing -> passage -> street, with the same shoulder probes as Walk.go.
// node scripts/check_stairwells.mjs
import { execFileSync } from 'node:child_process';
import { build, stop } from 'esbuild';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mockCanvas } from './walk_models.mjs';
import { landmarkWalks } from './walks.mjs';
import { groundFiles } from './relief.mjs';
import { Vector3, Raycaster } from 'three';

const root = process.cwd(), outfile = join(tmpdir(), 'entrances-' + process.pid + '.mjs');
await build({ stdin: { resolveDir: join(root, 'src'), contents: `
  export { Group, MeshStandardMaterial } from 'three';
  export { buildStairwells, buildPavilions, setStreetscapeData, setStreetscapeSurfaces } from './geometry/streetscape';
  export { concourseLayout, hallAt } from './geometry/scenes/concourseLayout';
  export { stationAt } from './geometry/stairFlights';
  export { stairCells } from './geometry/stairInk';
  export { escalators } from './geometry/scenes/escalators';
  export { buildWalkMap } from './geometry/life/walkmap';
  export { approach } from './geometry/stairwell';
  export { belowFloor, belowFree, loadBelow } from './geometry/below';
` }, bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error', plugins: [await groundFiles(root)] });
await stop();
mockCanvas();
globalThis.fetch = async u => new Response(await readFile(join(root, 'public', u)));
const M = await import(outfile);
await unlink(outfile);
const json = async n => JSON.parse(await readFile('public/data/' + n + '.json'));
const ss = await json('streetscape'), city = await json('innere-stadt');
const rd = await json('roads-detail');
M.setStreetscapeData(ss,rd);
M.setStreetscapeSurfaces(rd, city.parks);
const grid = M.buildWalkMap(city, await json('traffic'), await json('statues'), ss, rd, Object.values(await landmarkWalks(root)));
await M.loadBelow();

if (process.argv.includes('--glyphs')) {
  const {checkDrawn,reportGlyphs}=await import('./check_glyphs.mjs');
  const source=JSON.parse(execFileSync(process.execPath,['scripts/stair_ink.mjs']));
  const {labels}=JSON.parse(await readFile('src/geometry/stairInk.json'));
  for (const [key,{runs,w,h}] of Object.entries(source)) {
    const words=runs.map(r=>r[0]);
    if (JSON.stringify(words)!==JSON.stringify(labels[key])) throw Error('Rebake stair ink: '+key);
    for (const word of words) checkDrawn('canvas',word);
    const [l,b,r,t]=M.stairCells[key];
    if (l<0 || b<0 || r>1 || t>1 || (r-l)*2048!==2*w || (t-b)*1024!==2*h)
      throw Error('Bad stair ink bounds: '+key);
  }
  const sites=new Map();
  for(const s of ss.stairwells.filter(s=>s.t==='ubahn')) {
    const name=M.stationAt(s), hall=M.hallAt(name,s.z);
    if (sites.has(hall) && sites.get(hall)!==name) throw Error('Shared capture at '+name);
    sites.set(hall,name);
  }
  if (sites.size!==Object.keys(M.concourseLayout).length) throw Error('Unused station capture');
  const arrangements=new Set(), posters=new Set();
  for (const [hall,{passengers}] of Object.entries(M.concourseLayout)) {
    const print=await readFile('interiors/ubahn/'+(hall==='oper'?'schiele':hall)+'.webp');
    if([...posters].some(other=>other.equals(print))) throw Error('Repeated poster at '+hall);
    posters.add(print);
    if(passengers.length>6) throw Error('Too many silhouettes in '+hall);
    const positions=JSON.stringify(passengers.map(([x,z])=>[x,z]));
    if (arrangements.has(positions)) throw Error('Repeated passenger layout at '+hall);
    arrangements.add(positions);
    const name='public/data/ubahn/'+hall;
    const ktx=await readFile(name+'.ktx2'), packed=await readFile(name+'.depth.webp');
    if(ktx.length+packed.length>3000000) throw Error('Hall download exceeds 3 MB at '+hall);
    const w=ktx.readUInt32LE(20), h=ktx.readUInt32LE(24), base=960*880*2;
    let pos=12, sawVp8l=false, dw=0, dh=0;
    while(pos+8<=packed.length){
      const cc=packed.toString('ascii',pos,pos+4), sz=packed.readUInt32LE(pos+4);
      if(['ICCP','EXIF','XMP ','VP8 '].includes(cc)) throw Error('Unexpected WebP chunk '+cc+' at '+hall);
      if(cc==='VP8L'){
        const bits=packed.readUInt32LE(pos+9);
        dw=(bits&0x3fff)+1; dh=((bits>>14)&0x3fff)+1; sawVp8l=true;
      }
      pos+=8+sz+(sz&1);
    }
    if(ktx.subarray(0,12).toString('hex')!=='ab4b5458203230bb0d0a1a0a' ||
       w!==3840 || h!==3648 || ktx.readUInt32LE(40)!==1 || !sawVp8l || dw!==3840 || dh!==3648)
      throw Error('Invalid concourse atlas for '+hall);
    const gray=execFileSync('magick',[name+'.depth.webp','-depth','8','gray:-'],{maxBuffer:w*h+1024});
    if(gray.length!==w*h) throw Error('Bad depth size at '+hall);
    const seen=new Set();
    for(let ty=0;ty<880;ty++) for(let tx=0;tx<960;tx++){
      const o0=(128+ty*4)*w+tx*4;
      seen.add(`${gray.readUInt32LE(o0)},${gray.readUInt32LE(o0+w)},${gray.readUInt32LE(o0+2*w)},${gray.readUInt32LE(o0+3*w)}`);
    }
    if(seen.size>65536) throw Error('Too many distinct depth tiles at '+hall);
    const depthLen=base+(128+Math.ceil(seen.size*16/1536))*1536;
    const bc7=w*h+depthLen, astc=w/6*h/6*16+depthLen;
    console.log(hall, 'GPU bytes BC7',bc7,'ASTC',astc,'download',ktx.length+packed.length);
    if(bc7>16*1024*1024) throw Error('Concourse exceeds GPU budget at '+hall);
    // Reconstruct the centre pinhole in top-down pixel order.
    const alpha=Buffer.alloc(1280*704);
    for(let y=0;y<704;y++) for(let x=0;x<1280;x++){
      const u=x+1280,v=1408+703-y;
      alpha[y*1280+x]=gray[(128+v)*w+u];
    }
    // Compare to the actual sight line. The blue stair and the
    // travertine turn close much sooner than the opera gallery.
    const expected={oper:85,museumsquartier:19,stubentor:17,karlsplatz:21}[hall] ?? 34;
    const coefficient=hall==='oper'?1.08:1.25;
    const threshold=255*coefficient*expected/(10+expected);
    let far=0;
    for(const a of alpha) if(a>=threshold) far++;
    if(far<500) throw Error('Passage ends too soon at '+hall);
    for(const [i,[x,z]] of passengers.entries()) {
      const u=Math.round(640+200*(x-6)/(1+z/10));
      const chest=hall==='u3' && i===0?1.74:1.14;
      const v=Math.round(704*(1-(1.68-(1.68-chest)/(1+z/10))/2.84));
      const a=alpha[v*1280+u]/255;
      if(Math.abs(10*a/(coefficient-a)-z)>.45) throw Error('Missing passenger in '+hall+' at '+x);
    }
  }
  for (const text of ['Fahrscheine','Tickets','U-Bahn    Innere Stadt','Linie U2 ↑','Linie U4 ↑','U1 U2 U4 ↑ Ausgang','Linie U1 ↑','U2 U3 ↑ Ausgang','U2 ↑ Ausgang','U3 ↑ Ausgang']) checkDrawn('canvas',text);
  reportGlyphs();
}
let bad = 0, walks = 0, rays = 0, probes = 0;
const glow = new M.MeshStandardMaterial(), ray = new Raycaster();
const up = new Vector3(0, 1, 0), down = new Vector3(0, -1, 0);
for (const [i, s] of ss.stairwells.entries()) {
  const p = M.approach(s, ss.pavilions), group = new M.Group();
  M.buildStairwells(group, { ...ss, stairwells: [s] }, glow);
  if (s.t==='ubahn' || s.t==='passage') {
    const stone=group.children.filter(m=>m.material?.defines?.G_STAIR!==undefined);
    if (!stone.length) throw Error('Missing indoor stone finish at '+s.name);
    const lit={floor:0,wall:0,ceiling:0,step:0};
    for (const mesh of stone) {
      const {position,normal,uv}=mesh.geometry.attributes;
      if (!uv || mesh.material.defines.USE_UV===undefined) throw Error('Missing stair lighting channel');
      for (let k=0;k<position.count;k++) {
        const power=uv.getX(k),y=position.getY(k);
        if (!Number.isFinite(power) || power<0 || power>1.751) throw Error('Invalid stair lighting at '+s.name);
        if (power===0) continue;
        if (y>s.level+.05) throw Error('Light escaped above street at '+s.name);
        const [b]=p.last.local(position.getX(k),position.getZ(k));
        const h=y-s.level+p.bottom, up=normal.getY(k);
        if (b<p.last.length-.15 && up>.8 && h<1.25) lit.step++;
        if (b<p.last.length+.8 || b>p.end-.3 || power<.08) continue;
        if (up>.8 && Math.abs(h)<.07) lit.floor++;
        if (up<-.8 && h>1.9) lit.ceiling++;
        if (Math.abs(up)<.15 && h>.3 && h<2.5) lit.wall++;
      }
    }
    if (s.t==='ubahn') {
      if (!Object.values(lit).every(Boolean)) throw Error('Missing landing light '+s.name+' '+JSON.stringify(lit));
      if (!group.children.some(m=>m.material?.transparent && m.material.opacity<.1 && !m.material.depthWrite))
        throw Error('Opaque hall doors at '+s.name);
    }
  }
  const labels=group.children.flatMap(m=>m.geometry?.userData.designs?.map(d=>d.name) ?? []);
  for (const label of labels) if (!M.stairCells[label]) throw Error('Missing stair ink for '+label);
  if (s.t==='ubahn' && !labels.includes(M.stationAt(s))) throw Error('Missing station at '+s.name);
  if (s.t==='loos') {
    const sex=s.x>-60?'damen':'herren';
    for (const label of [sex,sex+'Door','wc']) if (!labels.includes(label)) throw Error('Missing '+label);
  }
  if (s.t==='ubahn' && ['Graben','Stephansplatz'].includes(s.name)) {
    if (!labels.includes('domBox') || labels.filter(k=>k==='escalatorStop').length!==p.lanes.length-1)
      throw Error('Check backlit panel and stop boxes at '+s.name);
    for (const l of p.lanes.slice(1)) if (grid.clearOfPosts(...p.top.point(-.4,l.mid-l.width/2)))
      throw Error('Unprotected escalator divider at '+s.name);
  }
  if (s.t==='ubahn' && s.name==='Graben') {
    const polished=group.children.filter(m=>m.material?.roughness<.35 && !m.material?.transparent);
    if (!polished.some(m=>m.material.metalness>.5) || !polished.some(m=>m.material.metalness<.15))
      throw Error('Graben steel and stone must retain separate highlights');
  }
  if (s.name==='Oper') {
    for (const label of ['operCafe','operKangal','opernpassage','apricot','apple','roll','berry','cabin','mediumCase','largeCase'])
      if (!labels.includes(label)) throw Error('Opernpassage missing '+label);
  }
  if (p.roofed) M.buildPavilions(group, ss, glow);
  if (s.esc) {
    const machines=M.escalators();
    machines.add(p,s.level);
    // Check a step away from either comb so the changing length at the
    // landings cannot be mistaken for a moving chain.
    const chain=machines.group.children[0];
    const {position:xyz,color}=chain.geometry.attributes;
    // The grooves and main tread stay aluminium. Paint is confined to the
    // leading 4% of the run and outer 2% of either side.
    let painted=0;
    for (let k=0;k<color.count;k++) if (color.getX(k)>2*color.getZ(k)) {
      painted++;
      if (Math.abs(xyz.getX(k))<.48 && xyz.getZ(k)<.46) throw Error('Paint across moving tread at '+s.name);
    }
    if (!painted || painted>color.count*.1) throw Error('Missing or excessive edge paint at '+s.name);
    const position=j=>chain.instanceMatrix.array[16*(j*(p.top.steps+1)+3)+14];
    machines.update(s.x,s.z,.16);
    const first=Array.from({length:s.esc},(_,j)=>position(j));
    machines.update(s.x,s.z,.13);
    first.forEach((z,j)=>{
      const direction=s.esc>1 && j===0 ? 1 : -1;
      if ((position(j)-z)*direction<.03) throw Error('Wrong escalator direction at '+s.name);
    });
    group.add(machines.group);
  }
  group.updateMatrixWorld(true);
  const failures = new Set();
  function fail(why, ...args) {
    if (!failures.has(why)) console.error(i, s.name, why, ...args.map(x => typeof x === 'number' ? +x.toFixed(3) : x));
    failures.add(why);
  }
  if (p.lanes.filter(l => l.moving).length !== s.esc || p.lanes.some(l => l.width < 1)) fail('lane layout');
  if (s.name === 'Parkring' && (!s.turn || s.steps !== 9 || s.r < 2.54 || s.r > 2.57)) fail('Parkring lower flight used at street');
  // Clip every tram centreline against the pit expanded by the half width
  // of a car. Sampling just the track vertices misses long straights.
  for (const line of city.tramLines) for (let j=1; j<line.length; j++) {
    const a = p.top.local(...line[j-1]), b = p.top.local(...line[j]);
    let lo = 0, hi = 1;
    for (const [k,min,max] of [[0,-1.45,p.len+2.25],[1,-p.w/2-1.45,p.w/2+1.45]]) {
      const d = b[k]-a[k];
      if (!d) { if (a[k]<min || a[k]>max) hi = -1; continue; }
      const start = (min-a[k])/d, stop = (max-a[k])/d;
      lo = Math.max(lo,Math.min(start,stop));
      hi = Math.min(hi,Math.max(start,stop));
    }
    if (lo<=hi) fail('tram clearance');
  }
  for (const tree of city.trees) {
    const [a,o] = p.top.local(tree.x,tree.z);
    if (a > -.25 && a < p.len + 1 && Math.abs(o) < p.w / 2 + .25) fail('trunk',a,o);
  }
  // Three lateral approaches at the Oper. A centreline test down the
  // steps alone would miss a solid shopfront at the street entrance.
  const outer = new Map([[7,[-2.38,3.4]],[13,[-1.96,-4.5]],[14,[-3.34,-4.3]]]).get(i);
  if (outer) {
    const [along,across]=outer;
    for (let j=0;j<=30;j++) for (const side of [-.31,0,.31]) {
      const [x,z]=p.at(along+side,across*(1-j/30));
      if (!grid.canWalk(x,z) || !grid.clearOfPosts(x,z)) fail('lateral entrance',along+side,across*(1-j/30));
    }
  }
  for (const lane of p.lanes) {
    if (s.t==='ubahn' && s.name!=='Minoritenplatz') {
      const [x,z]=p.top.point(-.095,lane.mid+.042);
      ray.set(new Vector3(x,s.level+.1,z),down);
      const hit=ray.intersectObject(group,true)[0];
      if (!hit || hit.point.y<s.level-.001 || hit.point.y>s.level+(lane.moving ? .04 : .007))
        fail('raised or missing warning field',s.level,hit?.point.y);
      if (lane.moving && hit) {
        const col=hit.object.geometry.attributes.color, k=hit.face.a;
        if (col.getX(k)>2*col.getZ(k)) fail('yellow comb');
      }
    }
    const route = [p.top.point(-.55,lane.mid)];
    for (const a of [-.7,-.85,-1,-1.15]) {
      const [x,z] = p.top.point(a,lane.mid);
      if (!(M.belowFree(x,z,.2) ?? grid.canWalk(x,z)) || !grid.clearOfPosts(x,z)) fail('street approach',a,lane.mid);
    }
    for (const f of p.flights) {
      const o = f === p.top ? lane.mid : 0;
      if (f !== p.top && f.r !== p.top.r) {
        route.push(p.top.point(p.len + 1));
        if (s.turn[2] === 180) route.push(f.point(-1));
      }
      route.push(f.point(0,o));
      for (let j = 0; j < f.steps; j++) route.push(f.point((j+.5)*f.length/f.steps,o));
      route.push(f.point(f.length,o));
    }
    const o = p.top === p.last ? lane.mid : 0;
    route.push(p.last.point(p.last.length + .65, o), p.last.point(p.end - .7, o));
    for (const dir of [1,-1]) {
      if (dir < 0) route.reverse();
      let y = .2 - (dir < 0 ? p.bottom : 0);
      for (let j = 1; j < route.length; j++) {
        const [x,z] = route[j-1], [u,v] = route[j];
        const n = Math.ceil(Math.hypot(u-x,v-z)/.09), angle = Math.atan2(v-z,u-x);
        for (let k = 1; k <= n; k++) {
          const a = x + (u-x)*k/n, b = z + (v-z)*k/n;
          const h = M.belowFloor(a,b,y);
          if (h == null || Math.abs(h-y) > .23) fail('lost footing',dir,a,b,y,h);
          for (const off of [-.8,0,.8]) {
            const free = M.belowFree(a+.4*Math.cos(angle+off),b+.4*Math.sin(angle+off),y);
            if (free === false) fail('shoulder',dir,a,b,y,off);
            probes++;
          }
          if (M.belowFree(a,b,y) !== true) fail('centre obstructed',dir,a,b,y);
          if (h != null) y = h;
          if (dir === 1 && k === n && j > 1) {
            ray.set(new Vector3(a,y+.38,b),down);
            const foot = ray.intersectObject(group,true)[0];
            if (!foot || Math.abs(foot.point.y-y) > .21) fail('tread',a,b,y,foot?.point.y);
            ray.set(new Vector3(a,y+.31,b),up);
            const hit = ray.intersectObject(group,true)[0];
            if (hit && hit.point.y - y < 2.1) fail('headroom',a,b,y,hit.point.y);
            rays += 2;
          }
        }
      }
      walks++;
    }
  }
  bad += failures.size;
}
console.log(ss.stairwells.length, 'entrances,', walks, 'walks,', probes, 'shoulder probes,', rays, 'rays,', bad, 'failures');
process.exit(bad ? 1 : process.exitCode ?? 0);
