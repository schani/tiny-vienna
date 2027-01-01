// From a production build, under the browser lock. NODE_PATH must contain playwright-core.
// node scripts/check_still.mjs http://localhost:5593 output [audit|probe|full]
// Default: reference pictures, then the same views with alternating 14/41 ms frames.
// audit: 30 small views, with time stopped after settling, so movers don't count.
// full: both sets, sharing the same browser and assets. For a partial rerun
// set STILL_VIEWS=door,flowers,night,rain. This only filters the audit.
// streaming=true flags a change of geometry or an unfinished sample sequence.
// Revisit these views after loading before attributing variance to the shader.
// probe: instrument an unminified baseline city bundle in a scratch copy. Replace
// "jitter = new Vector2(halton" with "jitter = window.center ? new Vector2() : new Vector2(halton",
// "uFrame.value = this.frame % 64" with "uFrame.value = window.quiet ? 0 : this.frame % 64"
// and prefix the uFresh.value RHS with "window.direct ? 1 : " (both renderers).
// -sd.png shows temporal RMS about each pixel's mean in sRGB bytes (R=64σ, G=16σ,
// B=4σ). Compare live to fixed to distinguish movement from sampling. A change
// in triangle count during capture means streaming, so confirm a hot view twice.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const [url, out, mode] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const small = mode === 'audit', probe = mode === 'probe';
const rad = Math.PI / 180;
function local(name, x, z, a, pitch, zoom = 1, lib = false) {
  const turn = lib ? 127 : -35, c = Math.cos(turn * rad), s = Math.sin(turn * rad);
  return [name, (lib ? -247.81 : 219.82) + c*x + s*z, (lib ? -8.1 : -275.37) - s*x + c*z, a + turn, pitch, zoom, lib ? 1 : 0];
}
const main = [local('door', -38, .8, -90, 1, 1.2), local('flowers', -12.65, 8.04, -90, -13, 2.9)];
const views = [...main, local('aisle', 0, -9, -90, 12), local('pulpit', 6, .8, 24, 16),
  local('choir', 41, .8, -90, 12), local('altar', 55, .8, -90, 28), local('organ', 3, .8, 90, 20),
  local('grille', -36, -2, -105, 5), local('tower', 14, 42, 0, 42), local('north', 3, -33, 180, 28),
  ['square',166,-309,-112,12], ['graben',115,-293,80,12], ['shops',69,-283,180,3],
  ['demel',-201,-274,48,2], ['kohlmarkt',-192,-286,-135,3], ['arches',-223,-252,77,14],
  ['josefsplatz',-212,-27,54,15], ...[[-23,0,-90,15],[-16,1,0,13],[0,3.5,5,67],[13.3,-2.45,0,-19],[25,0,180,18]].map((p,i)=>local('library'+i,...p,1,true)),
  ['railings',-395,234,-33,12], ['trees',-389,225,130,12], ['park',-401,220,25,6],
  ['night',-398,224,-40,13], ['nightShop',-201,-274,48,2], ['nightStreet',105,-295,83,7],
  ['rain',146,-312,-88,7], ['rainGate',180,-301,-125,10]];
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium', args: ['--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist'] });
try {
  const page = await browser.newPage({ viewport: small ? {width:256,height:160} : {width:512,height:360}, deviceScaleFactor:2 });
  if (process.env.STRICT) await page.addInitScript((await import(process.env.STRICT)).strict);
  page.on('pageerror', e => console.error(e.message.slice(0, 300)));
  page.on('console', e => { if (/INVALID|Shader Error|ERROR:/.test(e.text())) console.error(e.text().slice(0,300)); });
  await page.addInitScript(() => {
    const raf = window.requestAnimationFrame.bind(window);
    let tick = 0, last = 0, count = 0;
    window.requestAnimationFrame = fn => raf(t => {
      if (last !== t) {
        tick += !last ? t : window.stopTime ? 0 : window.variable ? (++count % 2 ? 14 : 41) : t-last;
        last = t;
      }
      fn(tick);
    });
  });
  await page.goto(url+'/?x=188&z=-297&clock=14', {waitUntil:'commit'});
  await page.waitForFunction(()=>document.body?.dataset.ready==='1',null,{timeout:60000});
  await page.waitForFunction(()=>!!__tinyWien.living.grid());
  await page.evaluate(()=>__tinyWien.setWalk(true,188,-297,-125*Math.PI/180));
  // Readback can otherwise trick the frame budget into changing resolution mid-series.
  await page.evaluate(()=>{
    const T=__tinyWien, p=T.pipeline;
    p.resize(innerWidth,innerHeight,2,0);
    window.resizeGrid=p.resize.bind(p);
    p.resize=()=>{};
    T.indoors.coarser=T.facade.coarser=()=>false;
    window.gpu=[];
    const gl=T.renderer.getContext(), ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if(!ext) return;
    const render=p.render.bind(p), pending=[];
    p.render=draw=>{
      const q=gl.createQuery();
      gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
      render(draw);
      gl.endQuery(ext.TIME_ELAPSED_EXT);
      pending.push(q);
      while(pending.length&&gl.getQueryParameter(pending[0],gl.QUERY_RESULT_AVAILABLE)){
        const done=pending.shift();
        if(!gl.getParameter(ext.GPU_DISJOINT_EXT)) gpu.push(gl.getQueryParameter(done,gl.QUERY_RESULT)/1e6);
        gl.deleteQuery(done);
      }
    };
  });
  const results = [];
  const subset=process.env.STILL_VIEWS?.split(',');
  const route=views.filter(([name])=>!subset || subset.includes(name));
  for (const view of mode==='full' ? [...main,...route] : small ? route : main) {
    const audit = small || (mode==='full' && results.length>=6);
    if (audit && mode==='full' && results.length===6) {
      await page.setViewportSize({width:256,height:160});
      await page.evaluate(()=>resizeGrid(innerWidth,innerHeight,2,0));
    }
    const [name,,,,,,hall] = view;
    await page.evaluate(([name,x,z,a,pitch,zoom=1,h])=>{
      window.stopTime = window.variable = window.quiet = window.center = window.direct = false;
      const T = __tinyWien, w = T.walk;
      if (/^(night|rain)/.test(name) && !window.nightSet) { window.nightSet=true; T.setClock(22); }
      if (name.startsWith('rain') && !window.rainSet) { window.rainSet=true; T.setWeather('rain'); Object.assign(T.atmosphere.air,{rain:1,wet:1}); }
      w.at.set(x, h===1 ? 8.9 + T.indoors.halls[1].place.elements[13] : .24, z);
      w.azimuth = a*Math.PI/180; w.pitch = pitch*Math.PI/180; w.camera.zoom = zoom;
    },view);
    if (hall != null) {
      await page.waitForFunction(h=>__tinyWien.indoors.halls[h].ready,hall,{timeout:30000});
      await page.evaluate(h=>{
        const n=__tinyWien.indoors.halls[h].nave;
        if(!Object.getOwnPropertyDescriptor(n,'fine').get) Object.defineProperty(n,'fine',{get:()=>.68,set(){}});
      },hall);
    }
    await page.evaluate(()=>{
      const T=__tinyWien, w=T.walk;
      w.at.y=w.ground(w.at.x,w.at.z,T.living.grid());
    });
    await page.waitForTimeout(audit ? name==='door'||name==='library0' ? 1900 : hall!=null ? 500 : name.startsWith('night') ? 1100 : 160 : name==='door' ? 5500 : 6500);
    for (const variant of audit ? ['fixed'] : probe ? ['live','variable','fixed','noiseOff','center','both','direct','noLamps'] : ['live','variable','fixed']) {
      const { first, map, ...stats } = await page.evaluate(async ({variant,audit,name})=>{
        const T=__tinyWien, gl=T.renderer.getContext(), nave=T.indoors.halls[0].nave;
        window.variable=variant==='variable';
        window.stopTime=variant==='fixed';
        window.quiet=['noiseOff','both','direct','noLamps'].includes(variant);
        window.center=['center','both','direct','noLamps'].includes(variant);
        window.direct=['direct','noLamps'].includes(variant);
        const flicker=nave?.lamps?.flicker;
        if(variant==='noLamps') nave.lamps.flicker=()=>{};
        const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        // Snap to the final walking height before freezing dt.
        const w=T.walk;
        w.at.y=w.ground(w.at.x,w.at.z,T.living.grid());
        for(let j=0;j<(audit?3:variant==='live'?20:18);j++) await frame();
        for(let j=0;j<(audit?24:variant==='live'?60:0);j++){
          const n=T.indoors.halls.find(h=>h.ready)?.nave;
          const age=T.facade.self?.samples?.age;
          if(age>=0 && age<18) { await frame(); continue; }
          if(!n || n.samples?.age<0 || (!n.list.missing && (!n.samples || n.samples.age>=18))) break;
          await frame();
        }
        gpu.length=0;
        const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,N=W*H;
        const px=new Uint8Array(N*4), sum=new Uint32Array(N*4), sq=new Uint32Array(N*4);
        let first, start, end, pose, drift=0, sharp=0;
        const active=T.indoors.halls.find(h=>h.ready)?.nave;
        const firstTriangles=active?.count.triangles, firstAge=active?.samples?.age;
        let streaming=false;
        const firstTight=active?.clusters.tight;
        const size=24;
        for(let k=0;k<size;k++){
          const t=await frame();
          if(!k){start=t;pose=w.camera.matrixWorld.clone();}
          end=t;
          const facadeAge=T.facade.self?.samples?.age;
          if(facadeAge>=0 && facadeAge<18) streaming=true;
          if(active && (firstTriangles!==active.count.triangles || (active.samples?.age>=0 && active.samples.age<18))) streaming=true;
          drift=Math.max(drift,...pose.elements.map((e,i)=>Math.abs(e-w.camera.matrixWorld.elements[i])));
          gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);
          if(!k) first=px.slice();
          for(let j=0;j<px.length;j++){sum[j]+=px[j];sq[j]+=px[j]*px[j];}
        }
        if(variant==='noLamps') nave.lamps.flicker=flicker;
        const img=new Uint8ClampedArray(px.length);
        let energy=0,strong=0, changed=0;
        for(let i=0;i<N;i++){
          const j=i*4;
          let v=0;
          for(let c=j;c<j+3;c++) v+=(sq[c]/size-(sum[c]/size)**2)/3;
          energy+=v; if(v>1) strong++; if(v>.00001) changed++;
          if(i%W) sharp+=Math.abs(first[j+1]-first[j-3]);
          const d=Math.sqrt(v);
          img[j]=d*64; img[j+1]=d*16; img[j+2]=d*4; img[j+3]=255;
        }
        function png(bytes){
          const canvas=document.createElement('canvas'); canvas.width=W;canvas.height=H;
          const ctx=canvas.getContext('2d'), image=ctx.createImageData(W,H);
          for(let y=0;y<H;y++)image.data.set(bytes.subarray(y*W*4,(y+1)*W*4),(H-1-y)*W*4);
          ctx.putImageData(image,0,0);
          return canvas.toDataURL().split(',')[1];
        }
        gpu.sort((a,b)=>a-b);
        return {name,variant,audit,W,H,drift,firstTight,tight:active?.clusters.tight,streaming,missing:active?.list.missing,firstTriangles,firstAge,age:active?.samples?.age,facade:T.facade.self?.samples?.age,triangles:active?.count.triangles,gpu:gpu[gpu.length>>1],rms:Math.sqrt(energy/N),strong:strong/N,changed:changed/N,sharp:sharp/N,ms:(end-start)/(size-1),heap:performance.memory.usedJSHeapSize/1e6,gl:gl.getError(),fat:window.__fat,grid:T.pipeline.grid,fine:active?.fine,first:png(first),map:png(img)};
      },{variant,audit,name});
      const prefix=out+'/'+(audit?'audit-':'')+name+'-'+variant;
      writeFileSync(prefix+'.png',Buffer.from(first,'base64'));
      writeFileSync(prefix+'-sd.png',Buffer.from(map,'base64'));
      console.log(JSON.stringify(stats)); results.push(stats);
      writeFileSync(out+'/worst.json',JSON.stringify([...results].sort((a,b)=>b.rms-a.rms),null,2));
      if(stats.drift>1e-7 || stats.gl || stats.fat?.length || !stats.sharp) process.exitCode=1;
    }
    if(!audit&&!probe){
      // Force a turn immediately after a settled view. Save the first frame and
      // the same angle when at rest. The correction must not be used as colour.
      const [turn,rest,fresh]=await page.evaluate(async()=>{
        const T=__tinyWien, w=T.walk, n=T.indoors.halls[0].nave;
        const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
        window.stopTime=false; w.azimuth+=.018;
        await frame();
        const png=()=>T.renderer.domElement.toDataURL().split(',')[1];
        const turn=png(), fresh=n.passes.gather.uniforms.uFresh.value;
        for(let i=0;i<24;i++)await frame();
        return [turn,png(),fresh];
      });
      writeFileSync(out+'/'+name+'-turn.png',Buffer.from(turn,'base64'));
      writeFileSync(out+'/'+name+'-rest.png',Buffer.from(rest,'base64'));
      if(fresh!==1) { console.error('History retained on first moving frame at '+name); process.exitCode=1; }
    }
  }
} finally { await browser.close(); }
