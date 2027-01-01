/** Bake-only input. The page streams the ordinary exterior clusters. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { BufferAttribute, BufferGeometry, Color, Matrix4 } from 'three';
import type { Piece } from '../src/geometry/dom/outKit';
import { AXIS } from '../src/geometry/heroes/domRoof';
import { WEST } from '../src/geometry/heroes/domWest';
import type { Stone } from '../src/geometry/heroes/domMemorials';

export function carving(stone: Stone): Piece {
  const buf = gunzipSync(readFileSync(join(process.env.ROOT!, 'sculpture', 'memorials', stone.id+'.gz')));
  const count = buf.readUInt32LE(0), faces = buf.readUInt32LE(4), rim = buf.readUInt32LE(8);
  let off = 12;
  const points = new Float32Array(count*3), rgb = new Float32Array(count*3);
  for (let i=0; i<points.length; i++, off+=2) points[i] = buf.readInt16LE(off)/30000;
  const color = new Color();
  for (let i=0; i<count; i++, off+=3) color.setHex(buf.readUIntBE(off,3)).toArray(rgb,3*i);
  const idx = () => { off+=2; return buf.readUInt16LE(off-2); };
  const face = Array.from({ length: faces*3 },idx);
  const make = (finish: string, p: Float32Array, c: Float32Array, indices: number[]) => {
    const g = new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(p,3));
    g.setAttribute('color',new BufferAttribute(c,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const a = g.toNonIndexed().attributes;
    return { finish, pos: a.position.array as Float32Array, col: a.color.array as Float32Array,
      nor: a.normal.array as Float32Array, uv: new Float32Array(0) };
  };
  // A roundover into the return on each exposed half-edge. Share the
  // vertices between adjacent strips so the side stays smooth at grazing angles.
  const edge: number[] = [], side: number[] = [], tint: number[] = [];
  const ring = new Map<number,number>();
  function row(i: number) {
    if (ring.has(i)) return ring.get(i)!;
    const start = side.length/3;
    ring.set(i,start);
    const x = points[i*3], y = points[i*3+1], z = points[i*3+2];
    for (const [s,d] of [[1,z],[1.004,z-.002],[1.005,z-.006],[1.005,-.006]]) {
      side.push(x*s,y*s,d);
      for (let j=0; j<3; j++) tint.push(rgb[i*3+j]);
    }
    return start;
  }
  for (let i=0; i<rim; i++) {
    const a=row(idx()), b=row(idx());
    for (let j=0;j<3;j++) edge.push(b+j,a+j,a+j+1,b+j,a+j+1,b+j+1);
  }
  if (off!==buf.length) throw Error('Wrong carved stone size');
  const place = new Matrix4().makeRotationY(-Math.PI/2).setPosition(WEST,stone.y,AXIS+stone.x);
  return { key: 'epitaph-'+stone.id, places: [place], parts: [
    make('memorial',points,rgb,face), make('stone',new Float32Array(side),new Float32Array(tint),edge),
  ] };
}
