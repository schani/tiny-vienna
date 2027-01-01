// node scripts/check_edges.mjs [--details] [houses | stephansdom | khm | …]
// Audit the near meshes at model street level. Includes hidden and indoor edges,
// so counts are upper bounds, not a claim that a camera can see every one.
// The first count is geometric, the second omits materials covered by the
// walking bevel shader. --details prints the position of each finding.
import {readFileSync} from 'node:fs';
import {Vector3, Matrix4} from 'three';
import {drawnModels} from './drawn_models.mjs';

const details = process.argv.includes('--details');
const only = process.argv.slice(2).filter((s) => s !== '--details');
const want = (name) => !only.length || only.some((s) => name.includes(s));
const read = (path) => readFileSync(path, 'utf8');
const shader = read('src/postprocess/pipeline.ts');
// A structural guard for the close-range pass, not a pixel visibility test.
// The old shader deliberately returned early when the radius exceeded 11 px.
const bevel = shader.slice(shader.indexOf('vec3 rounded('), shader.indexOf('void main()', shader.indexOf('vec3 rounded(')));
const rounded = /if \(uFoot > 0.5[^;]+\) col = rounded\(place, pC, col\)/.test(shader) &&
  bevel.includes('radius * bend') && !bevel.includes('near <= 0.0') && !bevel.includes('reach >');
const total = [0, 0, 0],
  cathedral = [0, 0, 0];
const cos = Math.cos((40 * Math.PI) / 180);
const mm = (v) => Math.round(1000 * v);
const point = (p) => [mm(p.x), mm(p.y), mm(p.z)].join(',');
const stats = new Map();
function record(name, kit, p, wedge, covered) {
  const key = name + '\t' + kit;
  if (!stats.has(key)) stats.set(key, [0, 0, 0]);
  for (const row of [stats.get(key), total, ...(name.startsWith('stephansdom/') ? [cathedral] : [])]) {
    if (wedge) row[2]++;
    else {
      row[0]++;
      if (!covered) row[1]++;
    }
  }
  if (details && (wedge || !covered)) console.log(key, wedge ? 'wedge' : 'hard', point(p), 'mm');
}

// Horizontal sections through upright faces. Detect crossings at < 4 degrees
// and overlapping coplanar skins. Exclude end contacts and adjacent triangles.
function section(grid, name, kit, a, b, c) {
  const h = Math.max(0.25, Math.ceil((a.y + 0.001) * 4) / 4);
  if (h >= c.y - 0.001 || h > 6.2) return;
  const at = (u, v) => u.clone().lerp(v, (h - u.y) / (v.y - u.y));
  const p = at(a, c),
    q = h < b.y ? at(a, b) : at(b, c);
  const dx = q.x - p.x,
    dz = q.z - p.z,
    l = Math.hypot(dx, dz);
  if (l < 0.15) return;
  const x = dx / l,
    z = dz / l;
  for (let i = Math.floor(Math.min(p.x, q.x) / 3); i <= Math.floor(Math.max(p.x, q.x) / 3); i++)
    for (let j = Math.floor(Math.min(p.z, q.z) / 3); j <= Math.floor(Math.max(p.z, q.z) / 3); j++) {
      const key = (i * 5000 + j) * 100 + h * 4;
      if (!grid.has(key)) grid.set(key, []);
      const here = grid.get(key);
      for (const s of here) {
        const det = x * s.z - z * s.x;
        if (Math.abs(det) > 0.07) continue;
        const u = s.p.x - p.x,
          v = s.p.z - p.z;
        let t;
        if (Math.abs(det) < 0.0001) {
          if (Math.abs(u * z - v * x) > 0.00015) continue;
          const lo = u * x + v * z,
            hi = lo + s.l * (x * s.x + z * s.z);
          const left = Math.max(0, Math.min(lo, hi)),
            right = Math.min(l, Math.max(lo, hi));
          if (right - left < 0.15) continue;
          t = (left + right) / 2;
        } else {
          t = (u * s.z - v * s.x) / det;
          const r = (u * z - v * x) / det;
          if (t < 0.01 || t > l - 0.01 || r < 0.01 || r > s.l - 0.01) continue;
        }
        const cross = new Vector3(p.x + x * t, h, p.z + z * t);
        if (Math.floor(cross.x / 3) === i && Math.floor(cross.z / 3) === j) record(name, kit, cross, true, false);
      }
      here.push({ p, x, z, l });
    }
}

function audit(group, label, buildings) {
  group.updateMatrixWorld(true);
  const grid = new Map(),
    edges = new Map();
  const v = [new Vector3(), new Vector3(), new Vector3()],
    n = new Vector3(),
    d = new Vector3();
  group.traverseVisible((o) => {
    if (!o.isMesh || !o.geometry.attributes.position || o.userData.lod?.over > 0) return;
    const { position: p, aBld, normal } = o.geometry.attributes,
      idx = o.geometry.index?.array;
    const covered = rounded && !!normal && [o.material].flat().every((m) =>
      m.defines?.G_SHARP === undefined && m.defines?.G_GHOST === undefined && !m.isMeshBasicMaterial && !m.isShaderMaterial);
    const matrix = new Matrix4();
    for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
      if (o.isInstancedMesh) {
        o.getMatrixAt(j, matrix);
        matrix.premultiply(o.matrixWorld);
      } else matrix.copy(o.matrixWorld);
      for (let i = 0; i + 2 < (idx?.length ?? p.count); i += 3) {
        for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(p, idx ? idx[i + k] : i + k).applyMatrix4(matrix);
        const [a, b, c] = v;
        if (!Number.isFinite(a.x + a.y + a.z + b.x + b.y + b.z + c.x + c.y + c.z)) throw Error('Invalid coordinates in ' + label + ' triangle ' + i / 3);
        if (Math.min(a.y, b.y, c.y) > 6.2 || Math.max(a.y, b.y, c.y) < 0.2) continue;
        n.subVectors(b, a).cross(d.subVectors(c, a)).normalize();
        if (n.lengthSq() < 0.9) continue;
        const id = aBld && buildings?.[aBld.getX(aBld.isInstancedBufferAttribute ? j : idx ? idx[i] : i) - 1]?.id;
        const name = id || label;
        const kit = p.origin?.[i / 3] || o.geometry.type;
        if (Math.abs(n.y) < 0.12 && Math.max(a.y, b.y, c.y) - Math.min(a.y, b.y, c.y) > 0.15)
          section(grid, name, kit, ...[a, b, c].sort((u, v) => u.y - v.y));
        for (let k = 0; k < 3; k++) {
          const u = v[k],
            w = v[(k + 1) % 3];
          if (Math.min(u.y, w.y) > 6.2 || Math.max(u.y, w.y) < 0.2 || u.distanceToSquared(w) <= 0.0225) continue;
          const x = point(u),
            y = point(w),
            key = x < y ? x + ' ' + y : y + ' ' + x;
          const prev = edges.get(key);
          if (!prev) {
            edges.set(key, { n: n.clone(), x, covered });
            continue;
          }
          if (prev.x === x) continue;
          edges.delete(key);
          if (n.dot(prev.n) < cos && d.subVectors(v[(k + 2) % 3], u).dot(prev.n) < -0.0001)
            record(name, kit, u, false, covered && prev.covered);
        }
      }
    }
  });
}

async function run() {
  await drawnModels({want, audit(group, label, batch) {
    audit(group, label, batch);
    if (!batch) console.error(label, (label.startsWith('stephansdom/') ? cathedral : total).join(' '));
  }});
  console.log('building\toperation\tconvex\tuncovered\tcrossings/overlaps');
  for (const [key, row] of stats) console.log(key + '\t' + row.join('\t'));
  console.log('cathedral exterior', ...cathedral);
  console.log('total', ...total);
  if (!rounded || !total[0] || total[1]) process.exitCode = 1;
  // The old overlapping plinths gave 224 and 214 contacts respectively.
  // Other parts of these buildings still meet inside the masonry.
  for (const [name, limit] of [['landmarks/khm', 144], ['landmarks/nhm', 141]]) {
    if (!want(name)) continue;
    const contacts = [...stats].filter(([key]) => key.startsWith(name + '\t')).reduce((n, [, row]) => n + row[2], 0);
    if (contacts > limit || !stats.has(name + '\trun')) {
      console.error(name, 'check plinth contacts and kit attribution', contacts, 'allowed', limit);
      process.exitCode = 1;
    }
  }
  if (!only.length && !cathedral[0]) process.exitCode = 1;
}
await run();
// Three's texture loaders can leave pending timers in a headless environment.
process.stdout.write('', () => process.exit(process.exitCode ?? 0));
