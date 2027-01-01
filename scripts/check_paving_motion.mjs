// Under the usual browser lock, run on both the reference release and the candidate.
// NODE_PATH must include playwright-core. Optionally set STRICT and DISK to the
// project strict sampler guard and persistent-profile launcher, respectively.
// node scripts/check_paving_motion.mjs http://localhost:5829 output-dir
// A frozen world and an exactly known 4 mm walk and .03 degree turn over Graben.
// Compare in ground coordinates. RMS includes bilinear reconstruction error and
// off-plane objects, so compare the same crops and inspect the supplied images.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
const [url, out] = process.argv.slice(2);
mkdirSync(out, {recursive:true});
const b = process.env.DISK ? await (await import(process.env.DISK)).launch()
  : await createRequire(import.meta.url)('playwright-core').chromium.launch({
    executablePath:process.env.CHROMIUM || '/usr/bin/chromium',args:['--use-angle=gl-egl','--enable-gpu','--ignore-gpu-blocklist']});
try {
  const p=await b.newPage({viewport:{width:750,height:525},deviceScaleFactor:2});
  if(process.env.STRICT) await p.addInitScript((await import(process.env.STRICT)).strict);
  p.on('pageerror', e=>{console.error(e.message.slice(0,300));process.exitCode=1;});
  p.on('console',e=>{if(/INVALID|Shader Error|ERROR:/.test(e.text())){console.error(e.text().slice(0,500));process.exitCode=1;}});
  await p.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window);
    let last=0;
    window.requestAnimationFrame=fn=>raf(t=>fn(window.freeze ? last : (last=t)));
  });
  await p.goto(url+'/?x=20&z=-270&az=60&walk&clock=13.7&season=summer',{waitUntil:'commit'});
  await p.waitForFunction(()=>document.body?.dataset.ready==='1' && __tinyWien.walk.on,null,{timeout:90000});
  await p.evaluate(()=>{
    const {walk:w,pipeline:P}=__tinyWien;
    w.azimuth=Math.PI/3;w.pitch=-.45;
    P.resize(innerWidth,innerHeight,2,0);P.resize=()=>{};
    window.start=w.at.clone();
  });
  await p.waitForTimeout(6500);
  for(const kind of ['still','walk','turn']){
    const {png,...stats}=await p.evaluate(async kind=>{
      const {walk:w,renderer}=__tinyWien,gl=renderer.getContext(),camera=w.camera;
      const W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;
      window.freeze=true;
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      w.at.copy(window.start); w.azimuth=Math.PI/3;
      for(let i=0;i<24;i++)await frame();
      const eye=camera.position.clone(), ray=eye.clone(), point=eye.clone();
      const points=[];
      // One crop on the foreground slabs, another close to their vanishing point.
      for(const [y0,y1] of [[.10,.27],[.65,.77]]){
        const set=[];
        for(let y=Math.floor(H*y0);y<H*y1;y+=3)for(let x=Math.floor(.22*W);x<.78*W;x+=3){
          ray.set(2*(x+.5)/W-1,2*(y+.5)/H-1,0).unproject(camera).sub(eye);
          if(ray.y<0)set.push({at:eye.clone().addScaledVector(ray,(w.at.y-eye.y)/ray.y),sum:0,sq:0});
        }
        points.push(set);
      }
      const px=new Uint8Array(W*H*4);
      function luma(x,y){const i=4*(y*W+x);return .2126*px[i]+.7152*px[i+1]+.0722*px[i+2];}
      let png;
      for(let t=0;t<24;t++){
        if(kind==='turn')w.azimuth=Math.PI/3+t*Math.PI/6000;
        if(kind==='walk'){
          w.at.x=window.start.x-.004*t*Math.sin(w.azimuth);
          w.at.z=window.start.z-.004*t*Math.cos(w.azimuth);
        }
        await frame();
        gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);
        if(t===0)png=renderer.domElement.toDataURL().split(',')[1];
        for(const set of points)for(const p of set){
          point.copy(p.at).project(camera);
          const u=(point.x+1)*W/2-.5,v=(point.y+1)*H/2-.5;
          const x=Math.floor(u),y=Math.floor(v),a=u-x,b=v-y;
          const val=(1-b)*((1-a)*luma(x,y)+a*luma(x+1,y))+b*((1-a)*luma(x,y+1)+a*luma(x+1,y+1));
          p.sum+=val; p.sq+=val*val;
        }
      }
      const metrics=points.map(set=>{
        const sd=set.map(p=>Math.sqrt(Math.max(0,p.sq/24-(p.sum/24)**2))).sort((a,b)=>a-b);
        return {median:sd[sd.length>>1],p95:sd[Math.floor(.95*sd.length)],rms:Math.sqrt(sd.reduce((s,x)=>s+x*x,0)/sd.length)};
      });
      return {kind,W,H,near:metrics[0],middle:metrics[1],gl:gl.getError(),fat:window.__fat,png};
    },kind);
    writeFileSync(out+'/'+kind+'.png',Buffer.from(png,'base64'));
    writeFileSync(out+'/'+kind+'.json',JSON.stringify(stats));
    console.log(stats);
    if(stats.gl||stats.fat?.length||!Number.isFinite(stats.middle.rms)||stats.W!==1500||stats.H!==1050)process.exitCode=1;
  }
  // Time the normal scene and compositing passes without readback.
  for(const [name,x,z,az,pitch,h] of [['graben',20,-270,60,-7,13.7],['stephansplatz',229,-219,86,-12,15]]){
    await p.evaluate(([x,z,az,pitch,h])=>{
      window.freeze=false;
      const T=__tinyWien;
      T.setClock(h); T.setWalk(false); T.setWalk(true,x,z,az*Math.PI/180);
      T.walk.pitch=pitch*Math.PI/180;
    },[x,z,az,pitch,h]);
    await p.waitForTimeout(4000);
    const timing=await p.evaluate(async()=>{
      const {pipeline,renderer}=__tinyWien,gl=renderer.getContext();
      const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
      if(!ext)return null;
      const frame=()=>new Promise(r=>requestAnimationFrame(r));
      window.freeze=true;
      for(let i=0;i<30;i++)await frame();
      const pending=[],ms=[],render=pipeline.render;
      pipeline.render=function(...args){
        const q=gl.createQuery();
        gl.beginQuery(ext.TIME_ELAPSED_EXT,q);
        render.apply(this,args);
        gl.endQuery(ext.TIME_ELAPSED_EXT);
        pending.push(q);
      };
      for(let i=0;i<48;i++)await frame();
      pipeline.render=render;
      for(let i=0;i<12 && !gl.getQueryParameter(pending.at(-1),gl.QUERY_RESULT_AVAILABLE);i++)await frame();
      const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT);
      for(const q of pending){
        if(!disjoint && gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))ms.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);
        gl.deleteQuery(q);
      }
      ms.sort((a,b)=>a-b);
      return {median:ms[ms.length>>1],ms,gl:gl.getError(),fat:window.__fat};
    });
    console.log(name,timing?.median,timing?.ms.length);
    writeFileSync(out+'/'+name+'.json',JSON.stringify(timing));
    if(timing && (!timing.ms.length||timing.gl||timing.fat?.length))process.exitCode=1;
  }
}finally{await b.close();}
