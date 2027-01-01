// node scripts/rank_sharpness.mjs fields.tsv ... [edges.tsv] > ranked.tsv
// Count occupied 3 m cells per print or finish (instances for outlines).
// Prominence = apparent field area at 1.5 m, capped at one 16:9 frame.
// Score sums prominence × excess pixels over threshold. Mesh edge lengths
// are diagnostic, not a texture failure, so rank them in a separate table.
import { createReadStream, readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
// Optional simulated pedestrian exposure. Generate with
// node scripts/check_walkers.mjs 45 4800 40 footfall tracks.json
// FOOTFALL=tracks.json node scripts/rank_sharpness.mjs fields.tsv edges.tsv
// Count distinct walkers passing within four metres of any target in the
// design. A row of lamps seen successively by one person is one encounter.
// This is a proximity estimate, without gaze, occlusion or real-world counts.
const paths = new Map(), radius = 4;
const cell = x => Math.floor(x/radius);
if (process.env.FOOTFALL) JSON.parse(readFileSync(process.env.FOOTFALL,'utf8')).forEach((track,id) => {
  for (const [x,z] of track ?? []) {
    const key = cell(x)+','+cell(z);
    if (!paths.has(key)) paths.set(key,[]);
    paths.get(key).push({x,z,id});
  }
});
function countPassers(g,target) {
  const [x,y,z]=target.split(',').map(Number);
  for(let i=cell(x)-1;i<=cell(x)+1;i++) for(let j=cell(z)-1;j<=cell(z)+1;j++) {
    for (const pt of paths.get(i+','+j)??[]) {
      if ((pt.x-x)**2+(pt.z-z)**2<=radius**2) g.passers.add(pt.id);
    }
  }
}
const groups = new Map(), frame = 16/9 * (3*Math.tan(31*Math.PI/180))**2;
for (const file of process.argv.slice(2)) {
  let edge=false;
  for await (const line of createInterface({input:createReadStream(file)})) {
    if (line.startsWith('edge_px')) {edge=true;continue;}
    if (line.startsWith('px/texel')) continue;
    const fields=line.split('\t');
    if (fields.length!==(edge?6:8)) throw Error(file+': missing area or target');
    const [pixels,density,distance,place,source,link,area,target]=edge?
      [fields[0],0,fields[1],fields[2],fields[3],fields[4],0,fields[5]]:fields;
    const px=Number(pixels);
    const kind=edge?'contour':/stretched UV/.test(place)?'collapsed':
      /distance glyph source|filtered atlas only|^street\/signals|\/(concert|jubilee)$/.test(place)?'analytic':
      /roofSheets|facadeSheets|leaves|ground|stock-|^shop\//.test(place+' '+source)?'estimate':'texture';
    const id=[kind,place,source].join('\t');
    const g=groups.get(id)??{count:0,score:0,px:-1,kind,place,source,passers:new Set()};
    const threshold=/clock|letter|sign|plate|poster|menu|print|plaque|timetable|stele|label|logo/i.test(place+' '+source)?1:1.5;
    g.count++;
    if (paths.size) countPassers(g,target);
    g.score+=edge?px:Math.min(1,Number(area)/frame)*Math.max(0,px/threshold-1);
    if(px>g.px) Object.assign(g,{px,density,distance,link,target});
    groups.set(id,g);
  }
}
console.log('kind\tscore\tcount\ttexels/px\tpx/texel_or_edge_px\ttexels/m\tmetres\tplace\tsource\tview\ttarget\tpassers');
for(const g of [...groups.values()].sort((a,b)=>b.passers.size-a.passers.size||a.kind.localeCompare(b.kind)||b.score-a.score||b.px-a.px))
  console.log([g.kind,g.score.toFixed(3),g.count,g.kind==='contour'||!g.px?'-':(1/g.px).toPrecision(5),g.px,g.density,g.distance,g.place,g.source,g.link,g.target,paths.size?g.passers.size:'-'].join('\t'));
