import {FACADE as f} from '../../src/render/facadeShader'
import {GRAIN,NOISE,RELIEF} from '../../src/render/naveShader'
import {roughness} from '../../src/render/grain'
import {writeFileSync as write} from 'node:fs'
const part=(a,b)=>{const start=f.indexOf(a),end=f.indexOf(b,start);if(start<0||end<0)throw Error(a);return f.slice(start,end)}
write('full.frag','#version 300 es\n'+f)
write('grain.bin',roughness(true).image.data)
write('stone.frag',`#version 300 es
precision highp float;
${GRAIN}
${NOISE}
uniform vec3 uSkyLight;
uniform float metres,sun,mode;
out vec4 outColor;
float chance,away,wide;vec3 P,V,stepX,stepY;
float dice(float k){return fract(chance+k*.61803399);}
${RELIEF}
${part("float sooted(", "/** the nearest lead")}
const int STONE=0,BLOCK=1;
void main(){
 float px=metres/1220.;
 vec2 uv=(gl_FragCoord.xy-vec2(400,220))*px;
 float t=uv.x-(metres<2.?0.:.17), radius=.338;
 bool shaft=mode>0.&&abs(t)<radius;
 float d=sqrt(max(1e-6,radius*radius-t*t));
 vec3 even=shaft?normalize(vec3(-d,0.,t)):vec3(-1,0,0);
 P=vec3(-32.-(shaft?d:0.),2.12+uv.y,10.33+t);
 stepX=vec3(shaft?t/max(.03,d):0.,0.,1.)*px;stepY=vec3(0.,px,0.);
 V=vec3(-1,0,0);away=metres;wide=max(px,.35*(length(stepX)+px));
 chance=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 side_=sideOf(even);
 vec3 paint=vec3(.54,.49,.42);
 int stuff=shaft?STONE:BLOCK;
 bool scan=false;vec2 crest=vec2(0.);
 float ao=.89,above=P.y-.2,open=.7;
 ${part('Stuff_ s = Stuff_(', '// near things')}
 ${part('vec4 cloud = grit(', '} else if ( stuff == GLASS )')}
 }
 vec3 n=normalize(even-(s.slope-even*dot(s.slope,even)));
 float beam=max(0.,dot(n,normalize(vec3(-.58,.7,-.61))));
 vec3 c=s.base*(.67+.34*n.y+.14*n.z+sun*(beam*1.45-.21));
 if(mode==2.)c=vec3(finger+.5);
 outColor=vec4(pow(max(c,vec3(.0)),vec3(.4545)),1.);
}`.replace('float finger =','finger =').replace('void main(){','float finger;void main(){'))

// Inventory the material tags in each kit. Adding a new
// material prefix must not silently send it to the default limestone branch.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { rock } from '../../src/geometry/wallStone';
import { SCAN_PARS } from '../../src/render/scans';
const root = process.argv[2];
const read = (path) => readFileSync(join(root, path), 'utf8');
const names = Object.keys(rock);
for (const folder of ['heroes', 'landmarks']) {
  const dir = 'src/geometry/' + folder;
  for (const file of readdirSync(join(root, dir), {recursive:true}).sort()) {
    if (!file.endsWith('.ts')) continue;
    const source = read(join(dir, file));
    if (/const GRANITES? = \[?'#/.test(source)) throw Error('Untagged granite: ' + file);
    const found = names.filter(key => source.includes(key + '#') || source.includes(key + ':#') || source.includes('rock.' + key));
    if (source.includes('block:#')) found.push('block');
    if (found.length) console.log(folder + '/' + file, found.join(', '));
  }
}
if (/PLASTER[^=]*= ['"](?:limestone|sandstone|granite|conglomerate)/.test(read('src/geometry/landmarks/dominikanerkirche/skin.ts'))) throw Error('Plaster tagged as stone');
for (const file of ['facadeShader','surfaces']) {
  if (!read('src/render/' + file + '.ts').includes('rainFingers( even )')) throw Error('Check rain on ' + file);
}
// Compile the actual city scan selection, including the explicit kit tags.
const city = read('src/render/shading.ts');
const body = city.slice(city.indexOf('      // Only tagged stone members'),city.indexOf('      vec4 runs = gScanColor( S_RUNS, at * vec2( 1.2, 0.5 )'));
if (!body.includes('int mineral')) throw Error('Missing stone scan selection');
write('city.frag', `#version 300 es
precision highp float;
${SCAN_PARS}

uniform bool isOrthographic, masonry;
uniform vec3 cameraPosition, w, n;
uniform bool alongZ;
uniform float gPixel;
uniform vec2 at, ax, ay;
uniform vec4 roam;
out vec4 outColor;
void main(){
float bare = 1.;
${body.replace(/\$\{rock\.(\w+)\}/g, (_,name) => rock[name])}
outColor = vec4(face.tone * pits.tone, pits.open);
}`);

// Bind each isolated scan as layer zero. Granite is sRGB, the packed
// pebble height field is linear. Only the tone is read back.
write('granite.frag', `#version 300 es
precision highp float;
${SCAN_PARS.replace(/#define S_RELIEF \d+/, '#define S_RELIEF 0')}
uniform float mode;
out vec4 outColor;
void main(){
  float stepSize = (mode < 2. ? 3. : 12.) / 1220.;
  vec2 p = gl_FragCoord.xy * stepSize;
  if (mod(mode, 2.) > 0.5) p = p.yx;
  Scan cut = gStoneCuts(p + vec2(173.4, -251.7),vec2(stepSize,0),vec2(0,stepSize),mode>=2.,mode>=4.,vec2(0.));
  outColor = vec4(pow(clamp(cut.tone * .28,0.,1.), vec3(.4545)),1.);
}`);
