/** Offline only. The visitor gets the choir's usual clustered stone, no additional material. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { BufferAttribute, BufferGeometry, Color, Matrix4 } from 'three';
import type { Piece } from '../src/geometry/dom/outKit';
import { lackner } from '../src/geometry/heroes/domLackner';

export function gethsemane(): Piece {
  const buf = gunzipSync(readFileSync(join(process.env.ROOT!, 'sculpture/memorials/lackner.gz')));
  const count = buf.readUInt32LE();
  let offset = 4;
  const color = new Color();
  const parts = Array.from({ length: count }, () => {
    const vertices = buf.readUInt32LE(offset), triangles = buf.readUInt32LE(offset+4);
    offset += 8;
    const points = new Float32Array(vertices*3), pigment = new Float32Array(vertices*3);
    const indices = new Uint16Array(triangles*3);
    for (let i=0; i<points.length; i++,offset+=2) points[i] = buf.readInt16LE(offset)*.0001;
    for (let i=0; i<pigment.length; i+=3,offset+=3) color.setHex(buf.readUIntBE(offset,3)).toArray(pigment,i);
    for (let i=0; i<indices.length; i++,offset+=2) {
      indices[i]=buf.readUInt16LE(offset);
      if (indices[i]>=vertices) throw Error('Lackner vertex index outside mesh');
    }
    const g = new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(points,3));
    g.setAttribute('color',new BufferAttribute(pigment,3));
    g.setIndex(new BufferAttribute(indices,1));
    g.computeVertexNormals();
    const a = g.toNonIndexed().attributes;
    return { finish:'memorial', pos:a.position.array as Float32Array, col:a.color.array as Float32Array,
      nor:a.normal.array as Float32Array, uv:new Float32Array(0) };
  });
  if (offset!==buf.length) throw Error('Lackner data length mismatch');
  const { x,y,z } = lackner;
  return { key:'epitaph-lackner', places:[new Matrix4().makeTranslation(x,y,z)], parts };
}
