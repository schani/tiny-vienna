import { copyMaterial } from '../render/copyMaterial';
import * as THREE from 'three';

type Point = [number, number, number];
type Face = { tri: (t: string, a: Point, b: Point, c: Point) => void };

// Every triangle starts on the arbor. The two builders can therefore
// recover its local offsets after all reflections, turns and rescaling.
export function hands(p: Face, paint: string, x: number, y: number, z: number, radius: number, ornate = false) {
  for (const minute of [false, true]) {
    const w = (minute ? 0.028 : 0.042) * radius;
    const l = (minute ? 0.88 : 0.57) * radius;
    const tip = ornate ? 1.84 : 1;
    const outline = [
      [-w * 0.66, -0.16 * radius],
      [w * 0.66, -0.16 * radius],
      [w * 0.7, l * 0.23],
      [w * tip, l * 0.69],
      [0, l],
      [-w * tip, l * 0.69],
      [-w * 0.7, l * 0.23],
    ];
    const f = z + (minute ? 0.006 : 0);
    const xy = ([u, v]: number[]): Point => [x + u, y + v, f];
    for (let i = 0; i < outline.length; i++)
      p.tri((minute ? 'minute' : 'hour') + paint.slice(paint.indexOf('#')), [x, y, f], xy(outline[i]), xy(outline[(i + 1) % outline.length]));
  }
}

// Only clock-bearing meshes carry offsets, in millimetres. The sign of
// the bias in the first component selects the hand. Zero stays still.
const pivots = new WeakMap<object, number[]>();
export function handCorner(buf: object, first: number, minute: boolean) {
  let list = pivots.get(buf);
  if (!list) pivots.set(buf, (list = []));
  list.push(minute ? first + 1 : -first - 1);
}
export function fitHands(buf: object, g: THREE.BufferGeometry, material: THREE.Material) {
  const list = pivots.get(buf);
  if (!list) return material;
  const pos = g.getAttribute('position'),
    n = g.getAttribute('normal');
  const offsets = new Int16Array(pos.count * 2);
  for (const marker of list) {
    const i = Math.abs(marker) - 1;
    const length = Math.hypot(n.getZ(i), n.getX(i)) || 1;
    for (let k = i; k < i + 3; k++) {
      const u = ((pos.getX(k) - pos.getX(i)) * n.getZ(i) - (pos.getZ(k) - pos.getZ(i)) * n.getX(i)) / length;
      offsets[k * 2] = Math.sign(marker) * 4096 + Math.round(u * 1000);
      offsets[k * 2 + 1] = Math.round((pos.getY(k) - pos.getY(i)) * 1000);
    }
  }
  g.setAttribute('aHand', new THREE.BufferAttribute(offsets, 2));
  const m = copyMaterial(material);
  m.defines = { ...m.defines, G_HANDS: '' };
  return m;
}

export function setHands(out: THREE.Vector4, hour: number) {
  const minute = Math.round(hour * 60);
  const h = (minute * Math.PI) / 360,
    m = (minute * Math.PI) / 30;
  out.set(Math.cos(h), Math.sin(h), Math.cos(m), Math.sin(m));
}
export function timeShader(vertex: string) {
  return (
    'attribute vec2 aHand;\nuniform vec4 gHands;\n' +
    vertex.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
if (abs(aHand.x)>2048.) {
  vec2 arm=vec2(aHand.x-sign(aHand.x)*4096.,aHand.y)*.001;
  vec2 cs=aHand.x>0.?gHands.zw:gHands.xy;
  vec2 change=mat2(cs.x,-cs.y,cs.y,cs.x)*arm-arm;
  transformed += vec3(normal.z*change.x,change.y,-normal.x*change.x);
}`
    )
  );
}
