// tiles.mjs url outdir : what one sees out of the State Hall's windows, taken from the city itself as it runs at that address: four square tiles to each side, light and whether there is anything but sky. Then compose.py.
import { createRequire } from 'module'; import fs from 'node:fs';
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)('playwright-core'); // not among the packages of this project: PLAYWRIGHT=/a/folder/that/has/it/
const [url, out] = process.argv.slice(2), S = 1400, FOV = 66, t = Date.now(), T = () => ((Date.now() - t) / 1000).toFixed(1);
fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch({ executablePath: '/usr/bin/chromium', headless: true, args: ['--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: S, height: S }, deviceScaleFactor: 1 });
p.on('pageerror', (e) => console.log('ERR', e.message.slice(0, 500))); p.on('console', (m) => /error/.test(m.type()) && console.log(m.text().slice(0, 300)));
await p.goto(url, { waitUntil: 'commit' }); await p.waitForFunction(() => window.__tinyWien, null, { timeout: 80000 });
await p.waitForFunction(() => __tinyWien.living.grid(), null, { timeout: 60000 }); console.log('city', T());
for (const [side, at, hour] of [['square', [0, 32], 7.6], ['garden', [0, -34], 16.8]]) {
  await p.evaluate(([[x, z], hour]) => {
    const C = Math.cos(127 * Math.PI / 180), Q = Math.sin(127 * Math.PI / 180), W = (x, z) => [-247.81 + C * x + Q * z, -8.1 - Q * x + C * z], T = __tinyWien; window.__W = W;
    T.setClock(hour); const [X, Z] = W(x, z); if (!T.walk.on) T.setWalk(true, X, Z, 0); else { T.walk.at.x = X; T.walk.at.z = Z; }
  }, [at, hour]);
  await p.waitForTimeout(side === 'square' ? 16000 : 9000);
  console.log(side, T(), await p.evaluate(() => __tinyWien.walk.at.toArray().map((v) => v.toFixed(1)).join(' ')));
  for (let i = 0; i < 4; i++) {
    const r = await p.evaluate(async ([side, i, FOV]) => {
      const T = __tinyWien, pipe = T.pipeline, cam = T.walk.camera, s = side === 'square' ? 1 : -1, own = Object.getPrototypeOf(pipe).render;
      const yaw = (s * 90 + (i - 1.5) * 45) * Math.PI / 180, pitch = -8 * Math.PI / 180, eye = [0, 14, s * 18.2];
      const [X, Z] = __W(eye[0], eye[2]), [X1, Z1] = __W(eye[0] + Math.cos(yaw), eye[2] + Math.sin(yaw)), g = 2.51 - 0.24;
      let left = 5, done; const over = new Promise((r) => { done = r; }); let sum = null, W, H, depth;
      pipe.render = function (draw) {
        own.call(this, (target) => {
          const keep = [cam.position.clone(), cam.quaternion.clone(), cam.fov, cam.aspect];
          cam.position.set(X, eye[1] + g, Z); cam.up.set(0, 1, 0); cam.lookAt(X + (X1 - X) * Math.cos(pitch), eye[1] + g + Math.sin(pitch), Z + (Z1 - Z) * Math.cos(pitch)); cam.fov = FOV; cam.aspect = 1; cam.updateProjectionMatrix();
          const j = [[0, 0], [0.25, 0.25], [-0.25, 0.25], [0.25, -0.25], [-0.25, -0.25]][left - 1]; cam.projectionMatrix.elements[8] += 2 * j[0] / target.width; cam.projectionMatrix.elements[9] += 2 * j[1] / target.height; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
          draw(target);
          left--; W = target.width; H = target.height;
          if (left < 4) { const h = new Uint16Array(W * H * 4); T.renderer.readRenderTargetPixels(target, 0, 0, W, H, h); const F = (v) => { const e = (v >> 10) & 31, m = v & 1023; return e ? 2 ** (e - 15) * (1 + m / 1024) : m * 2 ** -24; }; sum ??= new Float32Array(W * H * 3); for (let q = 0; q < W * H; q++) for (let a = 0; a < 3; a++) sum[q * 3 + a] += Math.min(60, F(h[q * 4 + a])) / 4; }
          if (left === 0) {
            const gl = T.renderer.getContext(), P = T.renderer.properties, d = P.get(target.depthTexture).__webglTexture, near = cam.near, far = cam.far;
            const prog = gl.createProgram(); for (const [k, c] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.0-1.0;gl_Position=vec4(p,0.0,1.0);}'], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;precision highp sampler2D;uniform sampler2D t;out vec4 o;void main(){float d=texelFetch(t,ivec2(gl_FragCoord.xy),0).r;o=vec4(d>=0.9999999?1.0:0.0,d,0.0,1.0);}']]) { const x = gl.createShader(k); gl.shaderSource(x, c); gl.compileShader(x); gl.attachShader(prog, x); } gl.linkProgram(prog);
            const tex = gl.createTexture(), fb = gl.createFramebuffer(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, W, H); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
            gl.bindTexture(gl.TEXTURE_2D, d); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.SCISSOR_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.colorMask(true, true, true, true); gl.viewport(0, 0, W, H); gl.useProgram(prog); const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.drawArrays(gl.TRIANGLES, 0, 3);
            depth = new Uint8Array(W * H * 4); gl.readPixels(0, 0, W, H, gl.RGBA, gl.UNSIGNED_BYTE, depth); console.log('gl', gl.getError()); gl.bindFramebuffer(gl.FRAMEBUFFER, null); T.renderer.resetState();
          }
          cam.position.copy(keep[0]); cam.quaternion.copy(keep[1]); cam.fov = keep[2]; cam.aspect = keep[3]; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true);
        });
        if (left === 0) { delete pipe.render; done(); }
      };
      await over;
      const e = new Uint16Array(W * H * 4); for (let q = 0; q < W * H; q++) { for (let a = 0; a < 3; a++) e[q * 4 + a] = Math.min(65535, Math.sqrt(sum[q * 3 + a]) * 8000); e[q * 4 + 3] = depth[q * 4] * 257; }
      const u8 = new Uint8Array(e.buffer); let bin = ''; for (let q = 0; q < u8.length; q += 32768) bin += String.fromCharCode.apply(null, u8.subarray(q, q + 32768)); return { W, H, d: btoa(bin) };
    }, [side, i, FOV]);
    fs.writeFileSync(`${out}/${side}${i}.u16`, Buffer.from(r.d, 'base64')); fs.writeFileSync(`${out}/${side}${i}.json`, JSON.stringify({ W: r.W, H: r.H })); console.log(side, i, r.W, r.H, T());
  }
}
await b.close();
