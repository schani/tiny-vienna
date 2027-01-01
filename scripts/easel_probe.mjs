import {readFileSync} from 'node:fs';
// Emit a fragment shader for an 800 × 500 full-screen triangle. Render the
// actual first pane of the .343 shop. The blue painting should fill its
// entire brown frame. The previous shader loses the left top triangle.
// Pass an older shopRooms.ts to see that failure with the same rays.
const s=readFileSync(process.argv[2] ?? new URL('../src/geometry/shopRooms.ts',import.meta.url),'utf8');
console.log(`#version 300 es
precision highp float;
precision highp int;
out vec4 color;
${s.slice(s.indexOf('int sGoods'),s.indexOf('vec3 sTint'))}
void main(){
sSeed=.343;
sA=sHash(vec2(sSeed*811.,1.5));sB=sHash(vec2(sSeed*677.,8.5));
sBox=vec3(6.2,3.9,5.8+2.8*fract(13.*sSeed));
sGoods=7;sBench=.46;sHall=9;sSide=0;sBack=9;sCeil=0;sLamps=0;sServes=false;sRun=vec2(0.,1.24);
${s.includes('float sFirst;')?'sFirst=21.;':''}
${s.slice(s.indexOf('  sLGrid ='),s.indexOf('  vec3 into ='))}
vec2 uv=gl_FragCoord.xy/vec2(800.,500.);
vec3 from=vec3(.62,1.68,-1.);
vec3 way=normalize(vec3((uv.x-.5)*1.65,(uv.y-.5)*1.03-.18,1.));
float end=2./way.z,t=1./way.z;
for(int i=0;i<=200;++i){
sWay=way;sSight=sRay=t<end;sTo=sRay?way:vec3(0.);
float d=sMap(from+way*t);
if(sNear<.002||t>=end||i==200){color=vec4(t>=end?vec3(.18,.08,.08):sId==19.?vec3(.2,.6,.85):sId==7.?vec3(.95,.87,.4):sId==5.?vec3(.46,.23,.1):vec3(.8,.4,.22),1.);break;}
t=min(end,t+d);
}
}`)
