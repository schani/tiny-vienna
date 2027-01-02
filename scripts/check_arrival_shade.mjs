// node scripts/check_arrival_shade.mjs http://localhost:5612 [image-directory] [--map] [--stress]
// --map reproduces trial 105, otherwise start from a street link.
// --stress adds a cold cross-city jump and a manual clock change.
// Inspect the depth textures used for the street, without mistaking a change
// of exposure, vehicle or paving for the arrival of a building's shadow.
import { createRequire } from 'node:module';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright-core');
const dir = mkdtempSync(join(tmpdir(), 'arrival-'));
const [url, out] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (out) mkdirSync(out, { recursive: true });
const ctx = await chromium.launchPersistentContext(dir, {
  executablePath: process.env.CHROMIUM || '/usr/bin/chromium',
  args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'],
  viewport: { width: 860, height: 602 }, deviceScaleFactor: 2,
});
try {
  const p = ctx.pages()[0];
  p.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  p.on('console', m => { if (/^shade |INVALID_|Shader Error/.test(m.text())) console.log(m.text().slice(0,500)); });
  await p.addInitScript(save => {
    // Register before the first frame of a walking link.
    Object.defineProperty(window, '__tinyWien', { configurable: true, set(T) {
      Object.defineProperty(window, '__tinyWien', { value: T, writable: true });
      const { stage, walk, renderer, pipeline } = T, gl = renderer.getContext();
      const prog = gl.createProgram(), fb = gl.createTransformFeedback(), buf = gl.createBuffer();
      const shader = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, '#version 300 es\n' + src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(prog, s);
      };
      // 5 m across the road, 8 m along it. Ignore obstructions under 3 m
      // above the road along the ray (kerbs, passers-by and parked cars).
      shader(gl.VERTEX_SHADER, `
        uniform highp sampler2D tex;
        uniform mat4 light;
        uniform vec3 origin;
        uniform vec2 forward;
        uniform float span;
        out float depth;
        void main(){
          vec2 p = origin.xz + forward * (float(gl_VertexID / 20) + 0.5) * 0.25
            + vec2(forward.y, -forward.x) * (float(gl_VertexID % 20) - 9.5) * 0.25;
          vec3 uv = (light * vec4(p.x, origin.y, p.y, 1.)).xyz;
          depth = (uv.z - textureLod(tex, uv.xy, 0.).r) * span;
          gl_Position = vec4(0.,0.,0.,1.);
        }`);
      shader(gl.FRAGMENT_SHADER, 'void main(){}');
      gl.transformFeedbackVaryings(prog, ['depth'], gl.SEPARATE_ATTRIBS);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
      const loc = k => gl.getUniformLocation(prog, k);
      const sample = (sun, pose) => {
        const { shadow } = sun.light, c = shadow.camera;
        const old = gl.getParameter(gl.CURRENT_PROGRAM), texture = gl.getParameter(gl.TEXTURE_BINDING_2D);
        const data = new Float32Array(640);
        gl.useProgram(prog);
        gl.bindTexture(gl.TEXTURE_2D, renderer.properties.get(shadow.map.texture).__webglTexture);
        gl.uniform1i(loc('tex'), gl.getParameter(gl.ACTIVE_TEXTURE) - gl.TEXTURE0);
        gl.uniformMatrix4fv(loc('light'), false, shadow.matrix.elements);
        gl.uniform3fv(loc('origin'), pose.at);
        gl.uniform2f(loc('forward'), -Math.sin(pose.az), -Math.cos(pose.az));
        gl.uniform1f(loc('span'), c.far - c.near);
        gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, fb);
        gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, buf);
        gl.bufferData(gl.TRANSFORM_FEEDBACK_BUFFER, data.byteLength, gl.STREAM_READ);
        gl.enable(gl.RASTERIZER_DISCARD);
        gl.beginTransformFeedback(gl.POINTS);
        gl.drawArrays(gl.POINTS, 0, data.length);
        gl.endTransformFeedback();
        gl.disable(gl.RASTERIZER_DISCARD);
        gl.getBufferSubData(gl.TRANSFORM_FEEDBACK_BUFFER, 0, data);
        gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null);
        gl.bindBuffer(gl.TRANSFORM_FEEDBACK_BUFFER, null);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.useProgram(old);
        return data;
      };
      let dropped = 0;
      const joinPart = stage.join.bind(stage);
      stage.join = (part, stand) => {
        const job = stage.stillJob;
        if (stand && job?.slices.slice(job.idx).some(s => s.meshes.includes(stand))) dropped++;
        return joinPart(part, stand);
      };
      const render = pipeline.render.bind(pipeline);
      window.records = [];
      window.shots = {};
      let name = 'link', frames = 0, last, start;
      window.begin = n => { name = n; frames = 0; last = null; };
      pipeline.render = (...args) => {
        const result = render(...args);
        if (!walk.on || !name || !stage.suns[1].light.shadow.map) return result;
        const still = stage.suns[0], id = still.at;
        if (!frames) start = { at: walk.at.toArray(), az: walk.azimuth };
        const active = stage.suns.findIndex(s => s.light === stage.live.children[0]);
        if (active < 1) throw Error('No street shadow light');
        const light = stage.suns[active].light;
        const axis = light.position.clone().sub(light.target.position).normalize();
        if (axis.distanceTo(stage.lights.direction) > .002) throw Error('Stale street light direction');
        if (!frames || last !== id || active !== records.at(-1)?.active || window.finalSample || name === 'run' && frames % 8 === 0) {
          const pose = name === 'run' ? { at: walk.at.toArray(), az: walk.azimuth } : start;
          const samples = stage.suns.map(s => sample(s, pose));
          const counts = samples.map(a => a.filter(v => v > 3).length);
          console.log('shade ' + JSON.stringify([name, frames, pose.at, counts, still.state, stage.suns[2].cast, stage.joined, walk.speed.length()]));
          records.push({ name, frames, pose, samples, active, speed: walk.speed.length() });
          if (save && name !== 'run') shots[name + frames] = renderer.domElement.toDataURL('image/jpeg', .9).split(',')[1];
          last = id; window.finalSample = false;
        }
        frames++;
        return result;
      };
      window.finish = () => {
        const rows = [];
        for (const r of records) {
          const displayed = r.samples[r.active];
          const settled = r.name === 'run' ? sample(stage.suns[0], r.pose) : records.findLast(q => q.name === r.name).samples[0];
          const shade = settled.filter(v => v > 3).length;
          const lost = settled.filter((v,i) => v > 3 && displayed[i] < 1).length;
          rows.push({ view: r.name, frame: r.frames, source: r.active === 2 ? 'city' : 'street', speed: r.speed, shade, lost });
        }
        return { rows, dropped, images: shots };
      };
    } });
  }, !!out);
  const fromMap = process.argv.includes('--map');
  await p.goto(url + (fromMap ? '/?x=247&z=-208' : '/?x=-348.416&z=-416.656&az=121.255&walk&clock=13.7&season=summer'), { waitUntil: 'commit' });
  if (fromMap) {
    await p.waitForFunction(() => document.body?.dataset.ready === '1', null, {timeout: 90000});
    await p.evaluate(() => {
      const t = __tinyWien;
      begin('map');
      t.setSeason('summer');
      t.setClock(13.7);
      t.setWalk(true,-348.416,-416.656,121.255*Math.PI/180);
      t.walk.pitch = -29 * Math.PI / 180;
    });
  }
  await p.waitForFunction(() => document.body?.dataset.ready === '1' && window.records?.length, null, {timeout: 90000});
  await p.evaluate(() => { __tinyWien.walk.pitch = -29 * Math.PI / 180; });
  const settle = async ms => {
    await p.waitForTimeout(ms);
    await p.evaluate(() => { window.finalSample = true; });
    await p.waitForFunction(() => !window.finalSample);
  };
  await settle(3200);
  await settle(2100);
  const visits = process.argv.includes('--stress') ? [['east',512.5,-335.5,225],['dry',-348.416,-416.656,121.255],['clock',-348.416,-416.656,121.255],['return',-348.416,-416.656,121.255]] : [['dry',-348.416,-416.656,121.255]];
  for (const [name,x,z,az] of visits) {
    await p.evaluate(([name,x,z,az]) => {
      const {walk} = __tinyWien;
      begin(name);
      __tinyWien.setClock(name === 'clock' ? 15 : 13.7);
      if (name === 'dry') {
        __tinyWien.setWalk(false);
        __tinyWien.setWalk(true,x,z,az*Math.PI/180);
      } else if (!walk.enter(x,z,az*Math.PI/180)) throw Error('jump failed');
      walk.pitch = -29 * Math.PI / 180;
    }, [name,x,z,az]);
    await settle(3500);
  }
  await p.evaluate(() => { begin('run'); __tinyWien.walk.keys.add('KeyW'); });
  await p.waitForTimeout(3300);
  await p.evaluate(() => { __tinyWien.walk.keys.clear(); });
  await settle(3500);
  const { rows, dropped, images } = await p.evaluate(() => finish());
  for (const [name,data] of Object.entries(images)) writeFileSync(join(out,name+'.jpg'), Buffer.from(data,'base64'));
  console.table(rows);
  console.log('Stand-ins removed before their shadow slice', dropped);
  // Allow boundary movement within 10% of the patch. A blank reference
  // at the known shaded start cannot establish a passing comparison.
  const start = rows.filter(r => r.view === (fromMap ? 'map' : 'link'));
  if (dropped || start.length < 2 || start.at(-1).shade < 576 || !rows.some(r => r.view === 'run' && r.speed > 18) ||
      rows.some(r => r.lost > 64)) process.exitCode = 1;
} finally {
  await ctx.close();
  rmSync(dir, {recursive:true, force:true});
}
