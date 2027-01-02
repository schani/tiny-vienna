// node scripts/check_detail_fades.mjs [CSS height=632] [DPR=2]
// Walking lens at rest, face-on. Oblique pixels cover more of the surface.
// Read the shipped artwork and GLSL, so a shorter cutoff shows up here.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');
const shader = name => read('src/render/' + name + '.ts');
const height = Number(process.argv[2] ?? 632), dpr = Number(process.argv[3] ?? 2);
const fov = +read('src/walk.ts').match(/const TALL = THREE.MathUtils.degToRad\(([\d.]+)\)/)[1];
const f = height * dpr / (2 * Math.tan(fov * Math.PI / 360));
const fmt = n => Number(n.toFixed(3));
const pixel = m => fmt(100 * m / f);
const range = a => [fmt(Math.min(...a)),fmt(Math.max(...a))].join('–');
const wall = shader('facadeShader'), shops = shader('interiorShader');
const [ , gate, start, stop ] = wall.match(/uCarving > 0\. && away < ([\d.]+).*?engraving\( P, stepX, stepY \).*?smoothstep\( ([\d.]+), ([\d.]+), away/s).map(Number);
const [, hold, load] = shader('domMarble').match(/distance > \(keep \? (\d+) : (\d+)\)/).map(Number);
assert(start >= 19 && gate === stop && stop === load && hold >= stop, 'mismatch between engraving range and resident sheet');
const rows = [];
function row(name, fade, texel, at, note) {
  rows.push([name, fade, texel, at ? pixel(at) : '—', note]);
}
const cards = read('src/geometry/heroes/domMemorials.ts');
for (const bay of [0,1,2]) {
  const size = [];
  for (const m of cards.matchAll(/\{ bay: (\d), id: \d+,[^\n]+ w: ([\d.]+), h: ([\d.]+),\s+text:.*?tile: \[\d+, (?:\d+), (\d+), (\d+)\]/g)) {
    if (+m[1] === bay) size.push(100 * m[2]/m[4],100 * m[3]/m[5]);
  }
  assert(size.length >= 4);
  row(['Riesentor south','Riesentor north','Eligius'][bay],start+'–'+stop,range(size),stop,'Mean pitch per axis before local UV redistribution. Load '+load+' m, retain '+hold+' m.');
}
const scales = JSON.parse(read('src/render/scans.json'));
const scan = k => fmt(100 * scales[k].metres / 1024);
row('Statue relief prints','none','0.10–0.94',0,'On the near mesh. The projection mask measures surface angle.');
row('Portal and church inscriptions','none','varies',0,'Coverage mips replace the distance field at 0.45–1.25 texels per pixel.');
row('Shop fascia lettering','none','varies',0,'Signed distances filtered by screen derivatives.');
row('Paving scans','none',scan('granite')+' granite, '+scan('guss')+' asphalt',0,'Base scan uses mips. Bank reflection alone fades at 0.6–2.5 m.');
row('Limewash pores',range([.00065*f,.0025*f]),scan('stone'),.0025*f,'Wall microstructure, not the base drawing. Zoom and directional brush stretch vary.');
row('Hall cracks and pores','1–6','procedural',6,'Only crack contrast and roughness.');
row('Printed panel high-resolution ink','4–8','varies',8,'Nearest two designs, 8 m request range, permanent sheet behind.');
row('Shop pinhole view','0.95–1.2','varies',1.2,'Pinhole transition within the close view.');
row('Shop close layer','1.55–2.35','0.0521 × width in m',2.35,'1920 × 1200 capture. The room stays visible.');
row('Shop display reconstruction','8–12','varies',12,'Returns to the captured view, request reach 12 m.');
row('Shop room capture','14–22','0.0521 × width in m',22,'Returns to procedural shop.');
row('Bank reflections','0.6–2.5','screen space',2.5,'Pool reflection only.');
row('Satin reflection','16–35','procedural',35,'Reflection only.');
const folder = new URL('../public/data/interiors/',import.meta.url);
const [,from,to] = shops.match(/ink,iNear.z\*\(1\.-smoothstep\(([\d.]+),([\d.]+),distance/).map(Number);
for (const name of readdirSync(folder)) {
  const file = new URL(name + '/detail/signs.gz', folder);
  if (!existsSync(file)) continue;
  const data = gunzipSync(readFileSync(file));
  const a = new Float32Array(data.buffer, data.byteOffset, 288);
  const pitch = [];
  for (let i=0; i<288 && a[i+7]>0; i+=24) {
    const vertical = a[i+15] % 2;
    pitch.push(100*a[i+7]/a[i+13+vertical], 100*a[i+11]/a[i+14-vertical]);
  }
  assert(pitch.length && pitch.every(p => isFinite(p) && p>0),name);
  row(name+' shop boards',from+'–'+to,range(pitch),to,'Detail signs only. Fade uses axial distance to glass. At the board the pixel also spans its depth.');
}
for (const path of ['shopLetters', 'statueRelief', 'heroes/epitaphs', 'inscription']) {
  assert.doesNotMatch(read('src/geometry/'+path+'.ts'), /smoothstep\([^;]*(?:vViewPosition|cameraPosition|\baway\b)/);
}
console.log('At '+height+' CSS pixels high, DPR '+dpr+', '+fov+'° vertical, focal length '+fmt(f)+' px.');
console.log('| Surface | Fade (m) | Source cm/texel | End cm/px | Scope |\n|---|---:|---:|---:|---|');
for (const row of rows) console.log('| '+row.join(' | ')+' |');
console.log('\nPixel-footprint fades in the shared surface shader. Distances are face-on equivalents only.');
const labels = ['Statue edge weathering','Statue veins','Statue patina','Limewash pores','Masonry joint','Facade grain','Stonework veining','Mineral detail','Roof grain','Roof grit','Burggarten gravel grains','Garden stone pores','Garden stone flecks','Step stone','Glass reflection','Dark pane reflection','Gilding grain','Statue and gilt reflection','Casement reflection'];
let index=0;
console.log('| Surface | Source line | Start–end (m) | Start–end cm/px |\n|---|---|---:|---:|');
const source = shader('shading');
for (const m of source.matchAll(/smoothstep\(\s*([\d.]+),\s*([\d.]+),\s*gPixel\s*\)/g)) {
  const line = source.slice(0,m.index).split('\n').length;
  console.log('| '+labels[index++]+' | '+line+' | '+range([m[1]*f,m[2]*f])+' | '+range([m[1]*100,m[2]*100])+' |');
}
assert.equal(index, labels.length, 'classify new shader fades');
