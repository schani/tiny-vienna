/**
 * Compare actual city drawers on the CPU. Use the same unminified build as bake_parts.
 *   node scripts/check_level_steps.mjs cache-directory report-directory http://localhost:5173/
 * To audit each authored front separately (also works offline), run
 *   node scripts/fronts/levels.mjs cache-directory
 * Add --masonry to levels.mjs for a fast 64-case grid alignment test.
 * Use a separate cache for each capture. With an existing capture omit URL. Captured and authored levels are tested as built. ORIGINAL=1 does the same
 * for legacy captures, which otherwise replay clustering and colour transfer.
 * LIMIT and MEDIAN set the allowed peak and median (60 and 30). RAW=1 omits meshoptimizer and quantisation.
 * SHOPS=1 splits timber and glazing by building and piece, keeping the
 * parent piece's actual transition distance. The number after # is aBld.
 * Capture requires Playwright (or LEVEL_BROWSER,
 * a module exporting launch()); run under the same lock as other browser checks.
 * The second pass reads only one part at a time. No textures, shadow maps or moving
 * objects. Compare lit vertex colours and coverage on both sides of a street.
 */
import fs from 'node:fs';
import { join } from 'node:path';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { createServer } from 'node:http';

const [cache, report, url] = process.argv.slice(2);
if (!cache || !report) throw Error('supply cache and report directories');
fs.mkdirSync(report, { recursive: true });
const read = name => fs.readFileSync(join(cache, name));

async function capture() {
  fs.mkdirSync(cache, { recursive: true });
  const browser = process.env.LEVEL_BROWSER ? await (await import(process.env.LEVEL_BROWSER)).launch()
    : await createRequire(import.meta.url)('playwright-core').chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/chromium' });
  const server = createServer((req, res) => {
    if (!/^\/[0-9]+(-[0-9]+)?$/.test(req.url) || req.method !== 'POST' || req.headers.origin !== new URL(url).origin) return res.writeHead(403).end();
    req.pipe(fs.createWriteStream(join(cache, req.url))).on('finish', () => {
      res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
      res.end();
    });
  });
  try {
    await new Promise(go => server.listen(0, '127.0.0.1', go));
    const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
    await page.route('**/assets/bake-*.js', async r => {
      const res = await r.fetch();
      await r.fulfill({ response: res, body: (await res.text()).replace('__bake: { build:', '__bake: { list, builders, fetchKept, crate, strides, build:') });
    });
    await page.goto(url + '?bake');
    await page.waitForFunction(() => window.__bake?.list, null, { timeout: 90000 });
    await page.exposeFunction('saved', (i, id, kind) => fs.writeFileSync(join(cache, i + '.json'), JSON.stringify({ id, kind, baked: true })));
    await page.evaluate(async port => {
      const { list, builders, fetchKept, crate, strides, mark } = window.__bake;
      const queue = list.map(({ work }, i) => ({ work, i }));
      async function send(key, body) {
        if (!body || !(await fetch('http://127.0.0.1:' + port + '/' + key, { method: 'POST', body })).ok) throw Error('missing drawer ' + key);
      }
      await Promise.all(Array.from({ length: 3 }, async () => {
        while (queue.length) {
          const { work, i } = queue.shift(), { id, kind } = work;
          const { built, kept } = builders.build(work, () => 0);
          const part = await built, { pieces } = part, { blobs } = await kept;
          // Once the cache reaches its 1.6 GB limit the worker returns the
          // fine blobs and discards the main drawer. Repack the copy we own.
          await send(i, await fetchKept(mark + '/' + id) ?? await crate(part, strides(part)));
          for (const [j, p] of pieces.entries()) await send(i + '-' + j, blobs[p.key] || await fetchKept(mark + '/' + id + '/' + p.key));
          await window.saved(i, id, kind);
        }
      }));
    }, server.address().port);
  } finally {
    await browser.close();
    server.close();
  }
}
if (url) await capture();

const bundle = await build({ stdin: { contents: `
  export { uncrate } from './src/render/crate';
  export { coverDetails } from './src/geometry/coverage';
  export { thin } from './src/geometry/thin';
  export { shape } from './src/render/weld';
  export { NEAR, switchDistance } from './src/render/streetView';
`, resolveDir: process.cwd() }, bundle: true, platform: 'node', format: 'cjs', write: false });
const api = {};
new Function('module', 'require', bundle.outputFiles[0].text)(api, createRequire(import.meta.url));
const { uncrate, thin, shape, NEAR, switchDistance } = api.exports;
async function drawer(key) {
  const bytes = read(key);
  return uncrate(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
}

// Dominant vertical wall, independent of tessellation density. Fold opposite
// faces together, then test both directions so backs cannot mask the street.
function direction(meshes) {
  const bins = new Float64Array(72);
  for (const { matrix: e, fine } of meshes) {
    const { index, arrays: [p], chunks } = fine;
    for (const { corner, from, count } of chunks) for (let j = from; j < from + count; j += 3) {
      const i = 3 * (corner + index[j]), k = 3 * (corner + index[j+1]), l = 3 * (corner + index[j+2]);
      const a = p[k]-p[i], b = p[k+1]-p[i+1], c = p[k+2]-p[i+2];
      const d = p[l]-p[i], f = p[l+1]-p[i+1], g = p[l+2]-p[i+2];
      const x = b*g-c*f, z = a*f-b*d, area = Math.sqrt(x*x+z*z);
      if (area > 0.05 && Math.abs(c*d-a*g) < 0.2*area) {
        const angle = Math.atan2(e[0]*x+e[8]*z,e[2]*x+e[10]*z);
        bins[(72 + Math.round(angle*72/Math.PI))%72] += area;
      }
    }
  }
  return bins.indexOf(Math.max(...bins))*Math.PI/72;
}

// Flat shaded CPU z buffer. Project in metres, avoiding subtraction of large
// Float32 coordinates in edge tests. Image values approximate display luma.
// Optional training data for scripts/fronts/profiles.mjs. The authored
// drawers have one mesh per material, in the original world coordinates.
const features = process.env.FEATURES === '1' ? {} : null;
function render(meshes, view, near, base) {
  const { w, h, scale, x0, y0, z0, s, c } = view;
  const out = new Uint8Array(w*h).fill(214), depth = new Float32Array(w*h).fill(-Infinity);
  if (features && near) out.face = new Uint32Array(w*h);
  // Rain streaks use colour as shader parameters, not paint. Composite
  // the transparent pass after the wall, with the grain at its mean.
  const streak = m => m.mat?.name === 'stain' || m.mat?.defines?.G_STAIN !== undefined;
  const draw = base.concat(meshes);
  draw.sort((a,b) => Number(streak(a))-Number(streak(b)));
  for (const m of draw) {
    const g = near || base.includes(m) ? m.fine : m.far;
    if (!g) continue;
    if (out.face && (m.material >= 255 || g.index.length >= 0x1000000)) throw Error('Face address overflow');
    const e = m.matrix, pos = g.arrays[0], mat = m.mat, { layout, constants } = m.userData.shape;
    const col = layout.find(a => a.name === 'color'), norm = layout.find(a => a.name === 'normal');
    const uv = layout.find(a => a.name === 'uv');
    const stain = streak(m) && uv && g.arrays[uv.at];
    const ca = col && g.arrays[col.at], na = norm && g.arrays[norm.at];
    const rgb = mat.colors.color ?? [1,1,1], tint = constants.find(a => a.name === 'color')?.value ?? [1,1,1];
    const verts = new Float32Array(pos.length);
    for (let i = 0; i < pos.length; i += 3) {
      const a = pos[i], b = pos[i+1], d = pos[i+2];
      const x = a*e[0]+b*e[4]+d*e[8]+e[12]-x0, y = a*e[1]+b*e[5]+d*e[9]+e[13]-y0, z = a*e[2]+b*e[6]+d*e[10]+e[14]-z0;
      verts[i] = (x*c-z*s)*scale+w/2;
      verts[i+1] = y*scale+h/2;
      verts[i+2] = x*s+z*c;
    }
    for (const { corner, from, count } of g.chunks) for (let j = from; j < from+count; j += 3) {
      const i = 3*(corner+g.index[j]), k = 3*(corner+g.index[j+1]), l = 3*(corner+g.index[j+2]);
      const x = verts[i], y = verts[i+1], b = verts[k]-x, d = verts[k+1]-y, f = verts[l]-x, q = verts[l+1]-y, det = b*q-d*f;
      if (!det || (det < 0 && !mat.props.side)) continue;
      const left = Math.max(0,Math.ceil(x+Math.min(0,b,f))), right = Math.min(w-1,Math.floor(x+Math.max(0,b,f)));
      const lo = Math.max(0,Math.ceil(y+Math.min(0,d,q))), hi = Math.min(h-1,Math.floor(y+Math.max(0,d,q)));
      if (right < left || hi < lo) continue;
      const o = col ? col.offset+col.stride*(i/3) : 0, u = norm ? norm.offset+norm.stride*(i/3) : 0;
      const lum = ca ? (rgb[0]*ca[o]*.3+rgb[1]*ca[o+1]*.6+rgb[2]*ca[o+2]*.1)/(ca instanceof Uint16Array?65535:1)
        : rgb[0]*tint[0]*.3+rgb[1]*tint[1]*.6+rgb[2]*tint[2]*.1;
      const light = na ? .4+.6*Math.max(0,((na[u]*s+na[u+2]*c)*.65+na[u+1]*.76)/(na instanceof Int8Array?127:1)) : 1;
      const share = m.mat.defines?.G_CASEMENT !== undefined && uv ? Math.max(0, Math.round(g.arrays[uv.at][uv.stride*(i/3)+uv.offset+1]/16384))/16 : 0;
      const val = m.glass ? 38 : Math.min(255, Math.sqrt(Math.max(0,lum*light))*255);
      const paint = k => (Math.round(Math.sqrt(ca[o+k]/65535)*255)%32/31)**2;
      const pigment = share && (.3*paint(0)+.6*paint(1)+.1*paint(2));
      const coords = share && g.arrays[uv.at];
      const address = n => coords[n/3*uv.stride+uv.offset+1] - 16384*16*share;
      const origin = share && 2*Math.floor(coords[i/3*uv.stride+uv.offset]*.5+.25);
      const sill = share && 2*Math.floor(address(i)*.5+.25);
      const width = share && Math.min(1,4/(scale*(2+((origin/2%8)+8)%8)*.25));
      for (let r = lo; r <= hi; r++) for (let a = left; a <= right; a++) {
        const v = ((a-x)*q-(r-y)*f)/det, t = ((r-y)*b-(a-x)*d)/det;
        if (v < 0 || t < 0 || v+t > 1) continue;
        const z = verts[i+2]*(1-v-t)+verts[k+2]*v+verts[l+2]*t, at = r*w+a;
        if (stain) {
          if (z < depth[at]-.001) continue;
          const value = j => ((1-v-t)*stain[i/3*2+j]+v*stain[k/3*2+j]+t*stain[l/3*2+j]);
          const down = Math.min(1,Math.max(0,value(1)));
          const red = ca ? ca[o]/65535 : tint[0], green = ca ? ca[o+1]/65535 : tint[1];
          const fade = Math.min(1,Math.max(0,(1-.45*down-Math.abs(value(0)*2-1))/(.95-.45*down)));
          const alpha = .46*(1-down)*(red>.5 ? fade*fade*(3-2*fade)*(.35+.8*green) : .8*Math.exp(-4.57*down));
          out[at] = Math.sqrt((1-alpha)*out[at]**2 + alpha*.076*light*255**2);
          continue;
        }
        if (z <= depth[at]) continue;
        depth[at] = z;
        if (out.face) out.face[at] = (m.material+1)*0x1000000+j;
        if (!share) { out[at] = val; continue; }
        const coord = n => coords[n/3*uv.stride+uv.offset];
        const px = (1-v-t)*coord(i)+v*coord(k)+t*coord(l)-origin;
        const py = (1-v-t)*address(i)+v*address(k)+t*address(l)-sill;
        const rim = 1 - 4*Math.max(Math.abs(px-.5),Math.abs(py-.5))**2;
        const alpha = .5*share + .5*Math.max(0,1-2*(1-share)/width,Math.min(1,(share-rim)/width+.5,2*share/width));
        out[at] = Math.min(255,Math.sqrt((38/255)**2*(1-alpha)+pigment*light*alpha)*255);
      }
    }
  }
  return out;
}

// Average signed display differences over 4x4 pixels before taking magnitudes.
// Rank by the worst 32x32 neighbourhood. An edge that moves one sample should
// count much less than a field of stone turning dark.
function compare(a, b, { w, h }, mask) {
  const stride = w/4+1, sum = new Float64Array(stride*(h/4+1));
  let peak = 0, x = 0, y = 0;
  for (let j = 4; j <= h; j += 4) for (let i = 4; i <= w; i += 4) {
    let delta = 0;
    for (let k = j-4; k < j; k++) for (let n = k*w+i-4; n < k*w+i; n++) delta += a[n]-b[n];
    const at = j/4*stride+i/4;
    sum[at] = Math.abs(delta)+sum[at-1]+sum[at-stride]-sum[at-stride-1];
    if (i < 32 || j < 32) continue;
    const score = (sum[at]-sum[at-8]-sum[at-8*stride]+sum[at-8*stride-8])/1024;
    if (mask && score > 29) for (let k = j-32; k < j; k++) mask.fill(1,k*w+i-32,k*w+i);
    if (score > peak) { peak = score; x = i-16; y = j-16; }
  }
  return { peak, x, y, total: sum.at(-1)/255 };
}
const size = 144;
function crop(image, { w, h }, { x, y }) {
  const out = Buffer.alloc(size*size,214);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const a = x+i-size/2, b = y+size/2-j;
    if (a >= 0 && b >= 0 && a < w && b < h) out[j*size+i] = image[b*w+a];
  }
  return out;
}

// Re-run clustering from the full-resolution drawer. Index values are local
// to their own chunk. Keep all attributes for the attribute-aware bake.
function rebuild({ layout }, fine, scale) {
  const index = new Uint32Array(fine.index.length);
  for (const { from, corner, count } of fine.chunks) for (let i = from; i < from+count; i++) index[i] = corner + fine.index[i];
  const arrays = fine.arrays.map((a, at) => {
    const { stride } = layout.find(l => l.at === at);
    const copy = new a.constructor(index.length * stride);
    for (let i = 0; i < index.length; i++) for (let j = 0; j < stride; j++) copy[i*stride+j] = a[index[i]*stride+j];
    return copy;
  });
  return shape({ id: 0, parts: layout.map(l => ({ ...l, array: arrays[l.at] })), index: null, near: null,
    coarse: { cell: 0.55/scale, tile: 256, walls: true } });
}

// Shop material batches span several streets. Split by building number
// before projecting so a neighbouring shop cannot hide a change.
function shopsOf(meshes) {
  const shops = new Map();
  for (const m of meshes) {
    const { layout } = m.userData.shape;
    const glass = layout.some(a => a.name === 'aShop');
    if (!glass && m.mat.defines?.G_TIMBER === undefined) continue;
    const tag = layout.find(a => a.name === 'aBld');
    if (!tag) continue;
    function split(g) {
      const groups = new Map();
      if (!g) return groups;
      const a = g.arrays[tag.at];
      for (const { from, count, corner } of g.chunks) for (let j=from; j<from+count; j+=3) {
        const id = a[(corner+g.index[j])*tag.stride+tag.offset];
        if (!id) continue;
        let corners = groups.get(id);
        if (!corners) groups.set(id,corners=[]);
        corners.push(corner+g.index[j],corner+g.index[j+1],corner+g.index[j+2]);
      }
      return groups;
    }
    const subset = (g, corners) => {
      if (!corners) return null;
      const arrays = g.arrays.map((a,i) => {
        const stride = layout.find(l=>l.at===i).stride;
        const copy = new a.constructor(corners.length*stride);
        for (let j=0;j<corners.length;j++) for (let k=0;k<stride;k++) copy[j*stride+k] = a[corners[j]*stride+k];
        return copy;
      });
      const box = [Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
      for (let i=0;i<arrays[0].length;i++) {
        box[i%3] = Math.min(box[i%3],arrays[0][i]);
        box[3+i%3] = Math.max(box[3+i%3],arrays[0][i]);
      }
      return { arrays, index:Uint32Array.from(corners,(_,i)=>i), chunks:[{from:0,count:corners.length,corner:0,box}] };
    };
    const far = split(m.far);
    for (const [id,corners] of split(m.fine)) {
      if (!shops.has(id)) shops.set(id,[]);
      shops.get(id).push({...m,glass,fine:subset(m.fine,corners),far:subset(m.far,far.get(id))});
    }
  }
  return shops;
}

// A tile boundary for the roof need not be one for its folds. Small
// roofs can also stay resident instead of going in a separate drawer.
function stationary(parcel) {
  const result = [];
  for (const m of parcel.meshes) {
    if (m.instances || m.userData.lod || Array.isArray(m.material) || !m.flags?.visible) continue;
    if (m.fine) { result.push(m); continue; }
    let shape = m.userData.shape, fine = shape?.near;
    if (!shape) {
      const g = parcel.geometries[m.geometry];
      if (!g?.attributes.position) continue;
      const names = ['position','normal','color'].filter(n => g.attributes[n]);
      const arrays = names.map(n => g.attributes[n].array);
      const index = g.index?.array ?? Uint32Array.from({length:arrays[0].length/3},(_,i)=>i);
      fine = { arrays, index, chunks:[{corner:0,from:0,count:index.length}] };
      shape = { layout:names.map((name,at)=>({name,at,stride:g.attributes[name].size,offset:0})), constants:[] };
    }
    if (fine) result.push({...m, mat:parcel.materials[m.material], fine, userData:{shape}});
  }
  return result;
}

// The builder emits complete ribbons and quads. Check their edges in
// packed coordinates across chunk boundaries and ensure the offline
// simplifier hasn't turned a panel into a loose triangle.
function checkSurrounds(shape, id) {
  const { coarse, layout } = shape;
  const normal = layout.find(a => a.name === 'normal' && a.stride === 4);
  if (!normal || !coarse) return;
  const tags = coarse.arrays[normal.at];
  if (!(tags instanceof Int8Array) || !tags.some((v,i) => i%4 === 3 && v === 2)) return;
  const key = (g, i) => {
    const p = g.arrays[0];
    return [0,1,2].map(k => Math.round(128*p[3*i+k])).join(',');
  };
  const expected = new Set(), shared = new Set(), once = new Set();
  const visit = (g, before) => {
    for (const { corner, from, count } of g.chunks) for (let j = from; j < from+count; j += 3) {
      if (before && tags[(corner+g.index[j])*4+3] !== 2) continue;
      const tri = [0,1,2].map(k => key(g,corner+g.index[j+k])).sort();
      if (tri[0] === tri[1] || tri[1] === tri[2]) continue;
      if (!before) { expected.delete(tri.join('/')); continue; }
      expected.add(tri.join('/'));
      for (const edge of [tri[0]+'/'+tri[1],tri[1]+'/'+tri[2],tri[0]+'/'+tri[2]]) {
        if (once.has(edge)) shared.add(edge);
        once.add(edge);
      }
    }
  };
  visit(coarse,true);
  totals.surroundTriangles += expected.size;
  for (const t of expected) {
    const [a,b,c] = t.split('/');
    if (!shared.has(a+'/'+b) && !shared.has(b+'/'+c) && !shared.has(a+'/'+c)) {
      console.error('Loose triangle',id,t);
      totals.shards++;
    }
  }
  return () => {
    visit(shape.coarse,false);
    if (expected.size) console.error('Missing surround triangles',id,expected.size);
    totals.shards += expected.size;
  };
}

const scores = [], top = [], totals = { surroundTriangles: 0, shards: 0, parts: 0, triangles: 0, bytes: 0 };
const focal = 900 / Math.tan(Math.PI*31/180); // 900 CSS pixels at DPR 2
const filter = new RegExp(process.env.FILTER ?? '');
async function audit(name) {
  const { id, kind, baked } = JSON.parse(read(name));
  if (!filter.test(id) || (process.env.SHOPS && kind !== 'shops' && kind !== 'houses' && kind !== 'landmark')) return;
  const num = name.slice(0,-5), built = await drawer(num), { pieces, parcel } = built;
  if (features && !built.authored) throw Error('FEATURES needs individual authored front drawers');
  const walls = kind === 'houses' || kind === 'landmark';
  totals.parts++;
  const byKey = new Map();
  for (const [i, p] of pieces.entries()) byKey.set(p.key, await drawer(num+'-'+i));
  for (const m of parcel.meshes) {
    const { piece, shape: r } = m.userData;
    if (!piece) continue;
    m.fine = byKey.get(piece[0])[piece[1]];
    m.mat = parcel.materials[m.material];
    m.glass = m.mat.defines ? Object.hasOwn(m.mat.defines, 'G_PANE') || Object.hasOwn(m.mat.defines, 'G_GLAZING')
      : built.hero.includes(m.material) || built.windows.includes(m.material);
    if (m.glass && !m.mat.defines) m.mat.defines = { G_PANE: '', G_CASEMENT: '' };
    if (!r.coarse || !walls || m.userData.lod || process.env.ORIGINAL || baked || built.authored) continue;
    const e = m.matrix, scale = Math.max(...[0,4,8].map(i => Math.hypot(e[i],e[i+1],e[i+2])));
    const result = rebuild(r, m.fine, scale);
    r.coarse = result.coarse;
    r.error = result.error;
    r.area = result.area;
  }
  if (walls && !baked && !process.env.ORIGINAL && !process.env.NO_COVER) api.exports.coverDetails(parcel,(key,i) => byKey.get(key)[i]);
  const verify = parcel.meshes.map(m => m.userData.shape?.front && checkSurrounds(m.userData.shape,id));
  if (!process.env.RAW) await thin(built,kind);
  for (const check of verify) if (check) check();
  for (const m of parcel.meshes) {
    const g = m.userData.shape?.coarse;
    if (!g) continue;
    totals.triangles += g.index.length/3;
    totals.bytes += g.index.byteLength+g.arrays.reduce((n,a) => n+a.byteLength,0);
    if (!process.env.RAW && walls) {
      const p = g.arrays[0], e = m.matrix;
      const scale = Math.max(...[0,4,8].map(i => Math.hypot(e[i],e[i+1],e[i+2])));
      const unit = 128 * 2 ** Math.max(0, Math.ceil(Math.log2(scale)));
      for (let i = 0; i < p.length; i++) p[i] = Math.round(p[i]*unit)/unit;
    }
  }
  let background;
  for (const piece of pieces) {
    const ms = parcel.meshes.filter(m => m.userData.piece?.[0] === piece.key);
    if (!ms.length && piece.angles) { console.log('No independent mesh', piece.key); continue; }
    if (!ms.length) throw Error('empty piece '+piece.key);
    const manual = Number.isFinite(piece.upTo);
    // Additive detail (folds, tracery) is seen against its own house.
    // Include the unchanged surface in both depth buffers. Otherwise an
    // interior face can appear against empty sky when the ornament goes.
    const base = manual && ms[0].userData.lod.block === 'folds' ? (background ??= stationary(parcel)) : manual ? parcel.meshes.filter(m => m.fine && !m.userData.lod &&
      ms[0].userData.steps.startsWith(m.userData.piece[0] + '/')) : [];
    const others = manual ? parcel.meshes.filter(m => m.userData.steps === ms[0].userData.steps && m.userData.lod?.over === piece.upTo) : [];
    for (const m of others) {
      m.mat ??= parcel.materials[m.material];
      m.far = m.fine ?? m.userData.shape?.near;
    }
    for (const m of ms) m.far = manual || m.userData.fine*9 < 1 ? null : m.userData.shape.coarse;

    let low = Infinity, high = -Infinity;
    for (const m of ms) for (const { box } of m.fine.chunks) {
      low = Math.min(low,box[1]*m.matrix[5]+m.matrix[13]);
      high = Math.max(high,box[4]*m.matrix[5]+m.matrix[13]);
    }
    let area = 0, sum = 0;
    for (const m of ms) {
      const r = m.userData.shape, e = m.matrix;
      if (!r.area) continue;
      const scale = Math.max(...[0,4,8].map(i => Math.hypot(e[i],e[i+1],e[i+2])));
      area += r.area*scale**2;
      sum += r.area*scale**2 * (r.error*scale)**2;
    }
    const distance = manual ? focal*piece.upTo : area ? switchDistance(Math.sqrt(sum/area),focal) : NEAR;
    if (process.env.SHOPS) {
      for (const [id,group] of shopsOf(ms)) {
        let x=Infinity,z=Infinity,X=-Infinity,Z=-Infinity,lo=Infinity,hi=-Infinity;
        for (const {matrix:e,fine} of group) {
          const p = fine.arrays[0];
          for (let i=0; i<p.length;i+=3) {
            const a=p[i]*e[0]+p[i+1]*e[4]+p[i+2]*e[8]+e[12], b=p[i]*e[2]+p[i+1]*e[6]+p[i+2]*e[10]+e[14], y=p[i+1]*e[5]+e[13];
            x=Math.min(x,a); X=Math.max(X,a); z=Math.min(z,b); Z=Math.max(Z,b);
            lo=Math.min(lo,y); hi=Math.max(hi,y);
          }
        }
        measure({ key:piece.key+' #'+id,box:[x,z,X,Z] },group,[],[],false,distance,lo,hi);
      }
    } else measure(piece,ms,base,others,manual,distance,low,high);
  }
  console.log(id, pieces.length, scores.length);
}

// Include shoulders of high-error patches so a feature crossing a patch
// boundary is not cut there. Score only the winner of each depth test.
function recordFaces(key, ms, near, far, mask) {
  const hits = new Map(), result = features[key] ??= [];
  for (let n = 0; n < near.length; n++) if (mask[n] && near.face[n]) {
    const delta = Math.abs(near[n]-far[n]);
    if (delta > 24) hits.set(near.face[n],(hits.get(near.face[n]) || 0) + delta);
  }
  for (const [face,weight] of hits) {
    const m = ms.find(m => m.material === (face >>> 24)-1);
    if (m.glass) continue;
    const g = m.fine, j = face & 0xffffff;
    const { corner } = g.chunks.find(c => j >= c.from && j < c.from+c.count);
    const points = [0,1,2].map(t => 3*(corner+g.index[j+t]));
    result.push([weight,...points.flatMap(i => Array.from(g.arrays[0].subarray(i,i+3)))]);
  }
}

function measure(piece, ms, base, others, manual, distance, low, high) {
  const [a,b,c,d] = piece.box, span = Math.hypot(c-a,d-b);
  const scale = Math.min(focal/distance, 3000/Math.max(span,high-low));
  const wide = n => 8*Math.ceil(n*scale/8)+40;
  const view = { w: wide(span), h: wide(high-low), scale, x0:(a+c)/2, z0:(b+d)/2, y0:(low+high)/2 };
  const angles = piece.angles?.length ? [...new Set(piece.angles.map(a => Math.round(a*72/Math.PI)*Math.PI/72))] : [direction(ms)];
  let worst;
  for (const angle of angles) for (const sign of piece.angles?.length ? [1] : [1,-1]) {
    Object.assign(view,{s: sign*Math.sin(angle), c: sign*Math.cos(angle)});
    const near = render(ms,view,true,base), far = render(manual ? others : ms,view,false,base);
    const mask = features && new Uint8Array(near.length);
    const r = compare(near,far,view,mask);
    if (features && r.peak > 32) {
      recordFaces(piece.key, ms, near, far, mask);
    }
    if (!worst || r.peak > worst.peak) worst = { ...r, key:piece.key, angle, sign, distance, scale,
      crops:[crop(near,view,r),crop(far,view,r)] };
  }
  const { crops, ...row } = worst;
  scores.push(row);
  top.push(worst);
  top.sort((a,b) => b.peak-a.peak);
  top.length = Math.min(top.length,30);
}
for (const name of fs.readdirSync(cache).filter(n => /^\d+\.json$/.test(n)).sort()) await audit(name);
if (features) fs.writeFileSync(join(report,'features.json'), JSON.stringify(features));
if (!scores.length) throw Error('No pieces');
scores.sort((a,b) => b.peak-a.peak);
const w = (2*size+12)*5, h = (size+8)*6, sheet = Buffer.alloc(w*h,30);
top.forEach(({crops},i) => crops.forEach((pixels,k) => {
  const start = Math.floor(i/5)*(size+8)*w+(i%5)*(2*size+12)+k*(size+1);
  for (let j = 0; j < size; j++) pixels.copy(sheet,start+j*w,j*size,(j+1)*size);
}));
fs.writeFileSync(join(report,'steps.pgm'),Buffer.concat([Buffer.from('P5 '+w+' '+h+' 255\n'),sheet]));
fs.writeFileSync(join(report,'steps.json'),JSON.stringify(scores,null,2));
for (const r of top) console.log(r.peak.toFixed(1),r.key);
const limit = Number(process.env.LIMIT ?? 60);
const middle = scores.length >> 1;
const median = (scores[middle].peak + scores[(scores.length-1) >> 1].peak)/2;
const failed = scores.filter(r => r.peak > limit);
console.log({ ...totals, pieces:scores.length, median, limit, over32:scores.filter(r => r.peak > 32).length, failed:failed.length, changed:scores.reduce((s,r) => s+r.total,0) });
if (failed.length || median > Number(process.env.MEDIAN ?? 30) || totals.shards) process.exitCode = 1;
