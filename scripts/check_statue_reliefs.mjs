/**
 * node scripts/check_statue_reliefs.mjs
 * Audit the close meshes with the same projection as the renderer. The UV
 * triangle area, in square metres on the photo plane, divided by the triangle
 * area in space estimates the cosine to the source camera. Rank the area
 * which would stretch a photo by over 4.5x without the plain return material.
 */
import { readFileSync, readdirSync } from 'node:fs';
import * as THREE from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { plainLimit, printLimit, projectReliefs } from '../src/geometry/reliefProjection.ts';

const dir = new URL('../public/data/statues/', import.meta.url);
const images = new Set(readdirSync(dir).filter(f => f.endsWith('.webp')));
const rows = [];
await MeshoptDecoder.ready;
for (const { id, lods: [l] } of JSON.parse(readFileSync(new URL('../statues.json', dir)))) {
  if (!images.has(id + '.webp') && !images.has(id + '-front.webp')) continue;
  const bin = statueBytes(readFileSync(new URL(id + '.bin', dir)), l);
  const pos = new THREE.InterleavedBuffer(new Int16Array(bin, 0, l.n * 4), 4);
  const rgb = new Uint8Array(bin, l.n * 12, l.n * 4);
  const index = new (l.wide ? Uint32Array : Uint16Array)(bin, l.n * 16, l.i);
  const cover = Int8Array.from({ length: l.n }, (_, i) => rgb[4 * i + 3] === 32 ? -1 : 0);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.InterleavedBufferAttribute(pos, 3, 0));
  g.setAttribute('aCover', new THREE.BufferAttribute(cover, 1));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  const mesh = new THREE.Mesh(g);
  mesh.position.set(...l.c);
  mesh.scale.setScalar(l.s);
  const result = projectReliefs(id, mesh);
  if (!result) throw Error('Missing projection for ' + id);
  const { panels } = result;
  const totals = panels.map(({ file }) => ({ file, area: 0, plain: 0, blend: 0 }));
  const p = g.attributes.position, uv = g.attributes.uv;
  if (id === 'mozart') {
    // Measure actual depth after compression. A flat photo can pass the UV test.
    const front = g.groups.filter(group => group.materialIndex === 1);
    let lo = Infinity, hi = -Infinity;
    for (const { start, count } of front) {
      for (let i = start; i < start + count; i++) {
        const z = p.getZ(index[i]) * l.s;
        lo = Math.min(lo, z);
        hi = Math.max(hi, z);
      }
    }
    if (hi - lo < 0.04 || hi - lo > 0.055) throw Error('Don Giovanni relief depth ' + (hi - lo));
  }
  const v = new THREE.Vector3(), a = v.clone(), b = v.clone();
  const u = new THREE.Vector2(), s = u.clone(), t = u.clone();
  for (const { start, count, materialIndex: m } of g.groups) {
    if (!m) continue;
    const row = totals[m - 1];
    for (let i = start; i < start + count; i += 3) {
      v.fromBufferAttribute(p, index[i]);
      a.fromBufferAttribute(p, index[i + 1]).sub(v);
      b.fromBufferAttribute(p, index[i + 2]).sub(v);
      const area = a.cross(b).length() * l.s ** 2 / 2;
      if (!area) continue;
      u.fromBufferAttribute(uv, index[i]);
      s.fromBufferAttribute(uv, index[i + 1]).sub(u);
      t.fromBufferAttribute(uv, index[i + 2]).sub(u);
      const scale = panels[m - 1].footprint;
      const factor = u.y >= 776 / 1430 ? scale.z : u.x >= 656 / 1192 ? scale.y : scale.x;
      const cos = Math.abs(s.cross(t)) * factor / (2 * area);
      row.area += area;
      if (cos < plainLimit) row.plain += area;
      else if (cos < printLimit) row.blend += area;
    }
  }
  for (const row of totals) {
    if (!(row.area > row.plain + row.blend) || !images.delete(row.file + '.webp')) throw Error(row.file);
    rows.push(row);
  }
}
if (images.size) throw Error('Unaudited prints ' + [...images].join(', '));
console.log('print\tm²\tplain %\tblended %');
for (const r of rows.sort((a, b) => b.plain / b.area - a.plain / a.area)) {
  console.log([r.file, r.area.toFixed(3), (100 * r.plain / r.area).toFixed(2), (100 * r.blend / r.area).toFixed(2)].join('\t'));
}
