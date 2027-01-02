/** Bake-only input. The page streams the ordinary exterior clusters. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { BufferAttribute, BufferGeometry, Color, Matrix4, ShapeUtils, Vector2 } from 'three';
import type { Piece } from '../src/geometry/dom/outKit';
import { AXIS } from '../src/geometry/heroes/domRoof';
import { WEST } from '../src/geometry/heroes/domWest';
import { wallInset, type Stone } from '../src/geometry/heroes/domMemorials';

export function carving(stone: Stone): Piece {
  const buf = gunzipSync(readFileSync(join(process.env.ROOT!, 'sculpture', 'memorials', stone.id+'.gz')));
  const count = buf.readUInt32LE(0), faces = buf.readUInt32LE(4), rim = buf.readUInt32LE(8);
  let off = 12;
  const points = new Float32Array(count*3), rgb = new Float32Array(count*3);
  // Taller pieces need a second scale to fit the same signed 16-bit coordinates.
  const units = stone.bay === 0 ? 30000 : 15000;
  for (let i=0; i<points.length; i++, off+=2) points[i] = buf.readInt16LE(off)/units;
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
  const next = new Map<number,number>();
  for (let i=0; i<rim; i++) {
    const a=row(idx()), b=row(idx());
    next.set(a,b);
    for (let j=0;j<3;j++) edge.push(b+j,a+j,a+j+1,b+j,a+j+1,b+j+1);
  }
  // Each memorial is one continuous slab. Close the back before making
  // the cluster hierarchy so its coarse level can stand alone.
  const back: number[] = [], pigment: number[] = [], outline: Vector2[] = [];
  let cursor=0;
  do {
    const offset=(cursor+3)*3;
    back.push(...side.slice(offset,offset+3));
    pigment.push(...tint.slice(offset,offset+3));
    outline.push(new Vector2(side[offset],side[offset+1]));
    if (!next.has(cursor) || outline.length>rim) throw Error('Broken rim on '+stone.id);
    cursor=next.get(cursor)!;
  } while (cursor!==0);
  if (outline.length!==rim) throw Error('Multiple rims on '+stone.id);
  const lid = ShapeUtils.triangulateShape(outline,[]).flatMap(([a,b,c])=>[a,c,b]);
  if (lid.length!==3*(rim-2)) throw Error('Incomplete back on '+stone.id);
  if (off!==buf.length) throw Error('Wrong carved stone size');
  const place = new Matrix4().makeRotationY(-Math.PI/2).setPosition(WEST+wallInset(stone),stone.y,AXIS+stone.x);
  return { key: 'epitaph-'+stone.id, places: [place], parts: [
    make('memorial',points,rgb,face), make('stone',new Float32Array(side),new Float32Array(tint),edge),
    make('stone',new Float32Array(back),new Float32Array(pigment),lid),
  ] };
}
