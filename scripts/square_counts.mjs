// node scripts/check_walkers.mjs 60 9000 40 squares [hour] [season] [rain]
// Unobstructed observers in plan, 35 m radius. A transect counts both directions.
export function squares(M,crowd,traffic,seconds,ss) {
  // Bench sample without café chairs (the latter are built by the renderer).
  const R=M.rng(99);
  for (const [x,z,yaw,type] of ss.benches) {
    if(type==='stone'||R()>.55)continue;
    const off=R()<.5?-.5:.45,c=Math.cos(yaw),s=Math.sin(yaw);
    crowd.addStatic('sitter',x+off*c-.09*s,z-off*s-.09*c,yaw,{night:R()<.2});
  }
  const sites = [['Freyung',-325,-616],['Heldenplatz',-422,25],['Volksgarten',-618,-241],['Burggarten',-359,178],['Stadtpark',678,255],['Graben',-12,-282,1.12],['Kärntner Straße',108,-20,-.14],['Stephansplatz',218,-220],['Opernring',-60,340]];
  M.setLifeView((x,z,r)=>sites.some(([,u,v])=>(x-u)**2+(z-v)**2<(48+r)**2),false,40);
  crowd.setSeason(process.argv[7]||'summer');
  crowd.setRain(process.argv[8]==='rain');
  const hour=+(process.argv[6]||16);
  if(crowd.setHour) crowd.setHour(hour);
  else crowd.setBusy(hour<8?.35:hour<19?1:.6);
  const rows=sites.map(([name])=>({name,count:0,pairs:0,groups:0,carry:0,seats:0,cross:0}));
  const walkers=crowd.people(), previous=sites.map(()=>new Map());
  for(let frame=0;frame<=seconds*15;frame++){
    traffic.update(1/15); crowd.update(1/15);
    for(const person of walkers){
      const {w,mode}=person;
      if(w.here<.5 || person.low) continue;
      for(let i=0;i<sites.length;i++){
        const [,x,z,a]=sites[i],dx=w.x-x,dz=w.z-z,row=rows[i];
        if(dx*dx+dz*dz>35**2) continue;
        if(frame%15===0){
          row.count++;
          if (person.companion >= 0) {
            const other=walkers[person.companion];
            if(other.companion !== walkers.indexOf(person)) throw Error('Unmatched companion');
            if(other.w.here >= .5 && Math.hypot(w.x-other.w.x,w.z-other.w.z)<2) row.pairs++,row.groups++;
          } else if(person.grouped||mode==='follow') row.groups++;
          if(w.mesh.look[8*w.slot+7] & 0x401c000)row.carry++;
          if(w.seat)row.seats++;
        }
        if(a!==undefined){
          const t=dz*Math.cos(a)+dx*Math.sin(a);
          if(Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<12 && t*previous[i].get(w)<0)row.cross++;
          previous[i].set(w,t);
        }
      }
    }
  }
  for(const r of rows){
    for(const k of ['groups','pairs','carry','seats'])r[k]=Math.round(r[k]*100/Math.max(1,r.count))+'%';
    r.count=+(r.count/(seconds+1)).toFixed(1);
    r.cross=Math.round(r.cross*60/seconds);
  }
  console.table(rows);
  if(crowd.setHour && hour===16 && !process.argv[8] && rows.slice(0,2).some(r=>r.count<20))throw Error('Empty square');
}
