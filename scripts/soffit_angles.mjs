// Compare normals on opposite sides of long edges hit from the floor.
// One-off corners and mouldings are not evidence of a faceted curve:
// require consecutive, parallel folds turning in the same direction.
export function soffitAngles(samples) {
  const edges = new Map(), folds = [];
  for (const { pts, normals, face } of new Set(samples.map(q => q.patch).filter(Boolean))) {
    for (let i=0; i<3; i++) {
      const j=(i+1)%3;
      if (pts[i].distanceTo(pts[j])<0.55) continue;
      const key=p=>p.toArray().map(v=>Math.round(v*1000)).join(',');
      const [u,v]=key(pts[i])<key(pts[j]) ? [i,j] : [j,i];
      const a=pts[u], b=pts[v], id=key(a)+'/'+key(b);
      const left=edges.get(id);
      if (!left) { edges.set(id,{face,a:normals[u],b:normals[v]});continue; }
      const angle=left.face.angleTo(face)*180/Math.PI;
      if(angle<6.01||angle>32)continue;
      const bend=Math.min(left.a.angleTo(normals[u]),left.b.angleTo(normals[v]))*180/Math.PI;
      if(bend<=6.01)continue;
      folds.push({mid:a.clone().lerp(b,.5),axis:b.clone().sub(a).normalize(),left:left.face,right:face,bend});
    }
  }
  return folds.filter(f=>folds.some(g=>{
    if(f===g||Math.abs(f.axis.dot(g.axis))<.999||Math.abs(f.bend-g.bend)>5)return false;
    const d=f.mid.clone().sub(g.mid);
    if(d.length()>1.25||Math.abs(d.dot(f.axis))>.1)return false;
    return [f.left,f.right].some(n=>[g.left,g.right].some(m=>n.dot(m)>.9999)) &&
      Math.min(f.left.dot(g.left),f.left.dot(g.right),f.right.dot(g.left),f.right.dot(g.right)) < Math.cos((Math.max(f.bend,g.bend)+2)*Math.PI/180);
  }));
}
