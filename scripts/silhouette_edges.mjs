// Measure projected contour candidates at the nearest sampled walkable
// approach on each side. A front/back pair is a contour, a coplanar
// diagonal is not. No hidden-line removal, so these are upper bounds.
import { Vector3, Matrix4 } from 'three';
import { appendFileSync, writeFileSync } from 'node:fs';

function topology(g, scale) {
  const p = g.attributes.position, index = g.index;
  const points = [], cache = new Map(), edges = new Map();
  const ids = Array.from({length: p.count}, (_, i) => {
    const v = new Vector3().fromBufferAttribute(p, i).multiplyScalar(scale);
    const key = v.toArray().map(x => Math.round(x * 1e5)).join(',');
    if (!cache.has(key)) cache.set(key, points.push(v) - 1);
    return cache.get(key);
  });
  const normal = new Vector3(), tmp = new Vector3();
  for (let i = 0; i + 2 < (index?.count ?? p.count); i += 3) {
    const corners = [i, i+1, i+2].map(k => ids[index ? index.getX(k) : k]);
    const [a,b,c] = corners.map(k => points[k]);
    normal.subVectors(b,a).cross(tmp.subVectors(c,a));
    if (normal.lengthSq() < 1e-16) continue;
    normal.normalize();
    for (let j = 0; j < 3; j++) {
      const u = corners[j], v = corners[(j+1)%3];
      const key = Math.min(u,v)*points.length + Math.max(u,v);
      const e = edges.get(key);
      if (e) e.other = normal.clone();
      else edges.set(key, {a: points[u], b: points[v], n: normal.clone()});
    }
  }
  return [...edges.values()].filter(e => !e.other || e.n.dot(e.other) < .999999);
}

export function contours(file, grid, focal) {
  writeFileSync(file, 'edge_px\tmetres\tplace\tsource\tview\ttarget\n');
  const cache = new WeakMap();
  const eye = new Vector3(), delta = new Vector3(), local = new Vector3(), inverse = new Matrix4();
  const a = new Vector3(), b = new Vector3(), mid = new Vector3(), centre = new Vector3();
  let rows = 0;
  function measure(g, matrix, name, source, scale=1) {
    if (!cache.has(g)) cache.set(g, topology(g,scale));
    const edges = cache.get(g);
    if (!edges.length) return;
    if (!g.boundingBox) g.computeBoundingBox();
    const box = g.boundingBox;
    box.getCenter(centre).applyMatrix4(matrix);
    inverse.copy(matrix).invert();
    let worst = 0, line;
    for (let j=0; j<8; j++) {
      const x = Math.cos(j*Math.PI/4), z = Math.sin(j*Math.PI/4);
      const extent = Math.abs(x)*(box.max.x-box.min.x)/2 + Math.abs(z)*(box.max.z-box.min.z)/2;
      const approach = delta.set(x,0,z).transformDirection(matrix);
      const dx=approach.x, dz=approach.z;
      for (let k=0; k<=48; k++) {
        eye.set(centre.x+dx*(extent+.122+k*.125),0,centre.z+dz*(extent+.122+k*.125));
        if (!grid.canWalk(eye.x,eye.z) || !grid.clearOfPosts(eye.x,eye.z)) continue;
        if (!grid.canWalk(eye.x-.4*dx,eye.z-.4*dz)) continue;
        eye.y=grid.height(eye.x,eye.z)+1.68;
        local.copy(eye).applyMatrix4(inverse);
        for (const e of edges) {
          delta.subVectors(local,e.a);
          if (e.other && delta.dot(e.n)*delta.dot(e.other)>=0) continue;
          a.copy(e.a).applyMatrix4(matrix).sub(eye);
          b.copy(e.b).applyMatrix4(matrix).sub(eye);
          mid.addVectors(a,b).multiplyScalar(.5);
          const distance=mid.length();
          if (distance<.12) continue;
          mid.divideScalar(distance);
          const za=a.dot(mid), zb=b.dot(mid);
          if (Math.min(za,zb)<.12) continue;
          const px=focal*a.divideScalar(za).distanceTo(b.divideScalar(zb));
          if (px<=worst) continue;
          worst=px;
          const az=Math.atan2(-mid.x,-mid.z)*180/Math.PI;
          const link='https://schani.github.io/tiny-vienna/?x='+eye.x.toFixed(2)+'&z='+eye.z.toFixed(2)+'&az='+az.toFixed(1)+'&walk';
          line=[px.toFixed(2),distance.toFixed(3),name,source,link,mid.multiplyScalar(distance).add(eye).toArray().join(',')].join('\t');
        }
        break;
      }
    }
    if (line) {appendFileSync(file,line+'\n');rows++;}
  }
  return {measure, count:()=>rows};
}
