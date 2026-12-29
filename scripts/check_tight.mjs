// Can one see through a landmark? Draws the finished models on the processor, without a browser, and counts where the back of a face comes first and
// what shows behind it lies more than HOLE further away: a missing wall, an open roof. From four sides in the air and near roof height, and at eye height
// along every open side. Houses that touch the model are drawn as blocks, so that an open side behind a neighbour does not count.
//   node scripts/check_tight.mjs [--part 1/3] [--look <folder>] [--view x,y,z,x,y,z] [part of a name, or =name …]
// One line per model: worst view in % of what it shows of the model, holes in m² (largest view), worst at eye height, places x/y/z of the largest.
// `views`: how many counted; the others stand inside the building, where nobody gets to.
// --look also writes the views as pictures with the holes in red; --view draws just one, from a point to a point, and tells nothing.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import earcut from 'earcut';
import { openModels } from './walk_models.mjs';

const HOLE = 0.45, NEAR = 0.1, EYE = 1.9, TILE = 85;
const root = process.cwd(), argv = process.argv.slice(2);
const option = (n) => { const i = argv.indexOf(n); return i < 0 ? null : argv.splice(i, 2)[1]; };
const [look, view, part] = [option('--look'), option('--view')?.split(',').map(Number), (option('--part') ?? '1/1').split('/').map(Number)];
const places = (await readFile(join(root, 'src/geometry/heroes.ts'), 'utf8')).match(/const PLACES[^]*?\n};/)[0];
const all = [...(await readdir(join(root, 'src/geometry/landmarks'))).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort(), ...[...places.matchAll(/^ {2}'?([^':]+)'?: \[/gm)].map((m) => m[1]).filter((k) => !k.startsWith('stephansdom'))];
const keys = all.filter((k) => !argv.length || argv.some((a) => (a[0] === '=' ? k === a.slice(1) : k.includes(a)))).filter((_, i) => i % part[1] === part[0] - 1);
const { raw, city } = await openModels(root);
if (look) await mkdir(look, { recursive: true });

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const within = (ring, x, z) => ring.reduce((o, a, i) => { const b = ring[(i + 1) % ring.length]; return a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0] ? !o : o; }, false);
const SUN = unit([0.55, 0.75, 0.62]);

/** triangles of a group: corners, colour, and whether both sides are drawn */
function collect(group) {
  let n = 0;
  const list = [];
  group.traverseVisible((o) => { const g = o.geometry; if (!o.isMesh || !g?.attributes.position) return; const many = o.isInstancedMesh ? o.count : 1; list.push([o, many]); n += Math.floor((g.index ? g.index.count : g.attributes.position.count) / 3) * many; });
  const pos = new Float32Array(n * 9), col = new Uint8Array(n * 3), both = new Uint8Array(n);
  let i = 0;
  for (const [o, many] of list) {
    const p = o.geometry.attributes.position, idx = o.geometry.index?.array, c = o.geometry.attributes.color, mats = [o.material].flat(), count = Math.floor((idx ? idx.length : p.count) / 3);
    const { side = 0, color } = mats[0] ?? {}, tone = color?.isColor ? [color.r, color.g, color.b] : [1, 1, 1];
    for (let q = 0; q < many; q++) {
      const m = o.matrixWorld.clone();
      if (o.isInstancedMesh) { const h = m.clone(); o.getMatrixAt(q, h); m.multiply(h); }
      const e = m.elements, flip = (m.determinant() < 0) !== (side === 1);
      for (let t = 0; t < count; t++, i++) {
        both[i] = side === 2 ? 1 : 0;
        for (let v = 0; v < 3; v++) {
          const k = idx ? idx[t * 3 + v] : t * 3 + v, [x, y, z] = [p.getX(k), p.getY(k), p.getZ(k)], w = i * 9 + (flip ? 2 - v : v) * 3;
          (pos[w] = e[0] * x + e[4] * y + e[8] * z + e[12]), (pos[w + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]), (pos[w + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]);
          if (!v) for (let j = 0; j < 3; j++) col[i * 3 + j] = 255 * Math.min(1, (c ? c.getComponent(k, j) : 1) * tone[j]);
        }
      }
    }
  }
  return { n, pos, col, both };
}
/** a neighbour as a closed block */
function block(b, out) {
  const r = b.outer, turn = r.reduce((s, a, i) => { const c = r[(i + 1) % r.length]; return s + a[0] * c[1] - c[0] * a[1]; }, 0) > 0 ? 1 : -1, top = b.h, foot = b.minH || -2;
  r.forEach((a, i) => { let c = r[(i + 1) % r.length]; if (turn > 0) [a, c] = [c, a]; out.push([a[0], foot, a[1], c[0], foot, c[1], c[0], top, c[1]], [a[0], foot, a[1], c[0], top, c[1], a[0], top, a[1]]); });
  const t = earcut(r.flat());
  for (let i = 0; i < t.length; i += 3) { const [a, c, d] = [r[t[i]], r[t[i + 1]], r[t[i + 2]]]; out.push([a[0], top, a[1], c[0], top, c[1], d[0], top, d[1]], [a[0], top, a[1], d[0], top, d[1], c[0], top, c[1]]); }
}
const crc = (b) => { let c = ~0; for (const v of b) { c ^= v; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; };
function png(W, H, rgb) {
  const lines = Buffer.alloc((W * 3 + 1) * H), chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); }, h = Buffer.alloc(13);
  for (let y = 0; y < H; y++) rgb.copy(lines, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
  h.writeUInt32BE(W, 0), h.writeUInt32BE(H, 4), (h[8] = 8), (h[9] = 2);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', deflateSync(lines)), chunk('IEND', Buffer.alloc(0))]);
}

/** stands in the building where nobody gets to: of the first faces up and to four sides most turn their backs */
function inside(m, o) {
  let backs = 0;
  for (const d of [[0, 1, 0], [1, 0, 0.13], [-1, 0, -0.13], [0.13, 0, -1], [-0.13, 0, 1]]) {
    const hits = [];
    for (let i = 0; i < m.own * 9; i += 9) {
      const p = m.pos, ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2], bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
      const hx = d[1] * bz - d[2] * by, hy = d[2] * bx - d[0] * bz, hz = d[0] * by - d[1] * bx, a = ax * hx + ay * hy + az * hz;
      if (Math.abs(a) < 1e-9) continue;
      const sx = o[0] - p[i], sy = o[1] - p[i + 1], sz = o[2] - p[i + 2], u = (sx * hx + sy * hy + sz * hz) / a;
      if (u < 0 || u > 1) continue;
      const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, v = (d[0] * qx + d[1] * qy + d[2] * qz) / a, t = (bx * qx + by * qy + bz * qz) / a;
      if (v >= 0 && u + v <= 1 && t > 1e-3) hits.push([t, i, a < 0 && !m.both[i / 9]]);
    }
    // backs.ts puts a back a centimetre behind a face, later in the list
    const [one, two] = hits.sort((p, q) => p[0] - q[0]);
    // the nose at a wall, which the picture would cut open
    if (one?.[0] < 0.35 && !d[1]) return true;
    if (one && (one[2] || (two?.[2] && two[0] - one[0] < 0.03 && one[1] > two[1]))) backs++;
  }
  return backs >= 3;
}
/** draws a model; share and square metres of the holes, and where they are */
function draw(m, from, to, W, H, fov, picture) {
  const F = unit(sub(to, from)), X = unit(cross(F, [0, 1, 0])), Y = cross(X, F), f = H / 2 / Math.tan((fov * Math.PI) / 360), { n, pos, both } = m;
  const front = new Float32Array(W * H).fill(-1e-9), back = new Float32Array(W * H).fill(-1e-9), id = new Int32Array(W * H).fill(-1);
  // nearness 1/q is linear across the picture
  const P = new Float64Array(12), Q = new Float64Array(9);
  const fill = (a, b, c, i) => {
    const [ax, ay, aw, bx, by, bw, cx, cy, cw] = [P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2]], A = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(A) < 1e-9) return;
    // of the neighbours only what faces the camera, which may well stand in one
    if (A > 0 && i >= m.own) return;
    const into = A < 0 || both[i] ? front : back, mark = into === front;
    const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px = x + 0.5, py = y + 0.5, u = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / A, v = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / A, w = 1 - u - v;
      if (u < 0 || v < 0 || w < 0) continue;
      const near = u * aw + v * bw + w * cw, k = y * W + x;
      if (near > into[k]) { into[k] = near; if (mark) id[k] = i; }
    }
  };
  for (let i = 0; i < n; i++) {
    let hid = 0;
    for (let v = 0; v < 3; v++) { const o = i * 9 + v * 3, dx = pos[o] - from[0], dy = pos[o + 1] - from[1], dz = pos[o + 2] - from[2]; (Q[v * 3] = dx * X[0] + dy * X[1] + dz * X[2]), (Q[v * 3 + 1] = dx * Y[0] + dy * Y[1] + dz * Y[2]), (Q[v * 3 + 2] = dx * F[0] + dy * F[1] + dz * F[2]); if (Q[v * 3 + 2] < NEAR) hid++; }
    if (hid === 3) continue;
    let k = 0;
    const put = (x, y, q) => { (P[k] = W / 2 + (x * f) / q), (P[k + 1] = H / 2 - (y * f) / q), (P[k + 2] = 1 / q), (k += 3); };
    for (let v = 0; v < 9; v += 3) {
      const w = (v + 3) % 9, a = Q[v + 2], b = Q[w + 2];
      if (a >= NEAR) put(Q[v], Q[v + 1], a);
      if (hid && a >= NEAR !== b >= NEAR) { const t = (NEAR - a) / (b - a); put(Q[v] + (Q[w] - Q[v]) * t, Q[v + 1] + (Q[w + 1] - Q[v + 1]) * t, NEAR); }
    }
    fill(0, 3, 6, i);
    if (k > 9) fill(0, 6, 9, i);
  }
  let holes = 0, shown = 0, area = 0;
  const spots = new Map(), rgb = picture ? Buffer.alloc(W * H * 3) : null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = y * W + x, sx = (x + 0.5 - W / 2) / f, sy = -(y + 0.5 - H / 2) / f, down = F[1] + X[1] * sx + Y[1] * sy;
    // the street hides what lies deeper
    const street = down < -1e-6 ? down / (0 - from[1]) : 0;
    if (street > front[k]) (front[k] = street), (id[k] = -2);
    const open = back[k] > 1e-7 && 1 / Math.max(front[k], 1e-6) - 1 / back[k] > HOLE;
    if (id[k] >= 0 && id[k] < m.own) shown++;
    if (open) {
      const q = 1 / back[k], s = (q / f) ** 2;
      holes++, shown++, (area += s);
      const at = [0, 1, 2].map((j) => Math.round((from[j] + (F[j] + X[j] * sx + Y[j] * sy) * q) / 3) * 3).join('/');
      spots.set(at, (spots.get(at) ?? 0) + s);
    }
    if (rgb) {
      const i = id[k], c = i < 0 ? (i === -2 ? [150, 149, 142] : [200, 212, 228]) : [0, 0, 0];
      if (i >= 0) {
        const o = i * 9, e = [pos[o + 3] - pos[o], pos[o + 4] - pos[o + 1], pos[o + 5] - pos[o + 2]], g = [pos[o + 6] - pos[o], pos[o + 7] - pos[o + 1], pos[o + 8] - pos[o + 2]], N = unit(cross(e, g)), l = 0.42 + 0.12 * N[1] + 0.7 * Math.max(0, dot(N, SUN));
        for (let j = 0; j < 3; j++) c[j] = 255 * Math.min(1, (m.col[i * 3 + j] / 255) * l) ** (1 / 2.2);
      }
      rgb.set(open ? [255, 0, 0] : c, k * 3);
    }
  }
  return { share: shown > 400 ? (100 * holes) / shown : 0, area, spots, rgb };
}

if (!view) console.log('model'.padEnd(48), 'triangles   air %   m²    eye %   m²    views  largest holes x/y/z (m²)');
for (const key of keys) {
  const t0 = performance.now(), { group, ids, skipPredicate } = await raw(key);
  const m = collect(group), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  group.traverse((o) => o.geometry?.dispose());
  if (!m.n) { console.log(key.padEnd(48), 'nothing drawn'); continue; }
  for (let i = 0; i < m.pos.length; i++) { const v = m.pos[i], j = i % 3; if (v < lo[j]) lo[j] = v; if (v > hi[j]) hi[j] = v; }
  // squares of a metre that the model stands on
  const w = Math.ceil(hi[0] - lo[0]) + 9, h = Math.ceil(hi[2] - lo[2]) + 9, on = new Uint8Array(w * h), cell = (x, z) => { const i = Math.floor(x - lo[0]) + 4, j = Math.floor(z - lo[2]) + 4; return i < 0 || j < 0 || i >= w || j >= h ? -1 : j * w + i; };
  for (let i = 0; i < m.pos.length; i += 9) for (let v = 0; v <= 6; v++) { const [a, b] = [(v % 3) * 3, ((v + 1) % 3) * 3], t = v < 3 ? 0 : 0.5; on[cell(m.pos[i + a] * (1 - t) + m.pos[i + b] * t, m.pos[i + a + 2] * (1 - t) + m.pos[i + b + 2] * t)] = 1; }
  const mine = [], others = [], tris = [];
  for (const b of city.all) {
    if (!b.h || !b.outer.some(([x, z]) => x > lo[0] - 45 && x < hi[0] + 45 && z > lo[2] - 45 && z < hi[2] + 45)) continue;
    if (ids.has(b.id) || skipPredicate?.(b)) { if (b.outer.some(([x, z]) => cell(x, z) >= 0)) mine.push(b); continue; }
    if (!(b.minH > 2.5)) others.push(b);
    const touches = b.outer.some((a, i) => { const c = b.outer[(i + 1) % b.outer.length], n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1])) || 1; for (let k = 0; k < n; k++) for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) { const q = cell(a[0] + ((c[0] - a[0]) * k) / n + dx, a[1] + ((c[1] - a[1]) * k) / n + dz); if (q >= 0 && on[q]) return true; } return false; });
    if (touches) block(b, tris);
  }
  m.own = m.n;
  const pos = new Float32Array(m.pos.length + tris.length * 9), col = new Uint8Array(m.col.length + tris.length * 3).fill(110), both = new Uint8Array(m.n + tris.length);
  pos.set(m.pos), tris.forEach((t, i) => pos.set(t, m.pos.length + i * 9)), col.set(m.col), both.set(m.both), both.fill(0, m.n);
  Object.assign(m, { pos, col, both, n: m.n + tris.length });

  if (view) { await writeFile(join(look ?? '.', `${key.replace(/\W+/g, '-')}-view.png`), png(1200, 850, draw(m, view.slice(0, 3), view.slice(3), 1200, 850, 55, true).rgb)); continue; }
  const views = [], n = [0, 2].map((j) => Math.max(1, Math.round((hi[j] - lo[j]) / TILE)));
  const mid = Math.min(12, hi[1] / 2);
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (const az of [20, 110, 200, 290]) for (const el of [38, 9]) {
    const to = [lo[0] + ((i + 0.5) * (hi[0] - lo[0])) / n[0], mid, lo[2] + ((j + 0.5) * (hi[2] - lo[2])) / n[1]], r = Math.max(22, 1.15 * Math.max((hi[0] - lo[0]) / n[0], (hi[2] - lo[2]) / n[1], hi[1] * 0.8)), [a, e] = [(az * Math.PI) / 180, (el * Math.PI) / 180];
    views.push([`${el > 20 ? 'air' : 'roof'}${az}${n[0] * n[1] > 1 ? `-${i}${j}` : ''}`, [to[0] + Math.sin(a) * Math.cos(e) * r, to[1] + Math.sin(e) * r, to[2] - Math.cos(a) * Math.cos(e) * r], to, 900, 640, 50]);
  }
  // somebody in the street, eight metres before every open side
  const eyes = [];
  for (const b of mine) for (let i = 0; i < b.outer.length; i++) {
    const [a, c] = [b.outer[i], b.outer[(i + 1) % b.outer.length]], l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    if (l < 3 || b.minH > 4) continue;
    for (let k = 0; k < Math.ceil(l / 14); k++) { const t = (k + 0.5) / Math.ceil(l / 14), [x, z] = [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; for (const s of [8, -8]) { const [ex, ez] = [x + ((c[1] - a[1]) / l) * s, z - ((c[0] - a[0]) / l) * s]; if ([...mine, ...others].some((o) => within(o.outer, ex, ez) && !o.holes?.some((r) => within(r, ex, ez)))) continue; if (!eyes.some((e) => Math.hypot(e[1][0] - ex, e[1][2] - ez) < 5 && Math.hypot(e[2][0] - x, e[2][2] - z) < 6)) eyes.push([`eye${eyes.length}`, [ex, EYE, ez], [x, 6, z], 640, 480, 80]); } }
  }
  const step = Math.max(1, eyes.length / 48);
  for (let i = 0; i < eyes.length; i += step) views.push(eyes[Math.floor(i)]);
  const best = { air: { share: 0, area: 0 }, eye: { share: 0, area: 0 } }, spots = new Map();
  let hid = 0;
  for (const [name, ...v] of views) {
    if (inside(m, v[0])) { hid++; continue; }
    const r = draw(m, ...v, !!look), g = best[name.startsWith('eye') ? 'eye' : 'air'];
    // a closed court or hall, looked at from within
    if (g === best.eye && r.share > 45) { hid++; continue; }
    if (r.share > g.share) (g.share = r.share), (g.name = name);
    g.area = Math.max(g.area, r.area);
    for (const [k, s] of r.spots) spots.set(k, Math.max(spots.get(k) ?? 0, s));
    if (look && (r.share > 0.15 || r.area > 1)) await writeFile(join(look, `${key.replace(/\W+/g, '-')}-${name}.png`), png(v[2], v[3], r.rgb));
  }
  const cellText = ({ share, area }) => `${share.toFixed(2).padStart(6)} ${area.toFixed(1).padStart(6)}`;
  console.log(key.padEnd(48), String(m.own).padStart(8), cellText(best.air), ' ', cellText(best.eye), ' ', `${views.length - hid}/${views.length}`.padStart(5), ` ${[best.air, best.eye].map((g) => (g.share > 0.15 ? g.name : '-')).join(' ')} `, [...spots].sort((a, b) => b[1] - a[1]).slice(0, 4).filter(([, s]) => s > 0.15).map(([k, s]) => `${k} (${s.toFixed(1)})`).join('  '), argv.length ? `${Math.round(performance.now() - t0)} ms` : '');
}
process.exit(0);
