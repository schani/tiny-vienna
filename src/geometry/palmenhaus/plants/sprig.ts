import {paint} from './pattern'
import {pigment} from './kit'

// One bent twig spans 18 x 22 cm. Petioles and independent highlights
// separate the individual leaves, even on the small-leaf forms. Use
// one six-cell atlas for a whole bed, one tile only for the climbers.
const shoots=[
  // Ficus, coffee, hibiscus, lantana, croton, pinnate fern, creeping fig.
  [[.055,.05,.206,.087],[.182,.965,.385,.095],[.36,.099,.56,.104],[.492,.897,.712,.089],[.59,.423,.986,.117]],
  [[.065,.065,.358,.113],[.13,.948,.456,.125],[.39,.102,.778,.102],[.451,.926,.851,.102],[.53,.516,.981,.103]],
  [[.07,.064,.319,.142],[.19,.934,.507,.145],[.46,.079,.736,.154],[.54,.658,.981,.15]],
  [[.08,.178,.225,.096],[.142,.886,.276,.1],[.314,.075,.509,.122],[.353,.93,.593,.091],[.532,.154,.858,.129],[.59,.846,.89,.111]],
  [[.032,.063,.426,.096],[.133,.946,.487,.091],[.372,.124,.893,.079],[.467,.882,.912,.072],[.475,.491,.97,.094]],
  Array.from({length:21},(_,i)=>{const t=i/21;return [.028+.75*t,.5+(i%2?-1:1)*(.472-.297*t),.122+.84*t,.028+.009*(1-t)]}),
  [[.069,.098,.298,.128],[.151,.935,.42,.14],[.36,.079,.6,.144],[.46,.873,.795,.139],[.57,.405,.98,.149]]
].map(arr=>arr.map(([y,a,b,r],i)=>{
 const dx=a-.5,dy=b-y,length=Math.hypot(dx,dy)
 return {y,r,dx,dy,length,gain:.78+.23*Math.cos(9*i+2*y)}
}))

export async function sprig(ivy=false){
 const tex=await paint((x,y,n)=>{
 const u=ivy?x:(x*3)%1,v=ivy?y:(y*3)%1
 const kind=ivy?6:Math.floor(3*x)+3*Math.floor(3*y)
 // Repeat the three quieter forms in the last row.
 const id=kind>5&&!ivy?kind-6:kind
 let alpha=0,value=179
 const stem=.5+.004*Math.sin(9*v)
 if(v<(id===5?.86:.635)&&Math.abs(u-stem)<.009*(1-.47*v)){alpha=255;value=143}
 for(const {y:base,r,dx,dy,length,gain} of shoots[id]){
 const t=((u-.5)*dx+(v-base)*dy)/(length*length)
 if(t<=0||t>=1)continue
 const side=((u-.5)*dy-(v-base)*dx)/(length*r)+.086*Math.sin(6*t+base)
 const f=Math.abs(side)
 let width=Math.pow(Math.sin(Math.PI*t),id===5?.48:.71)*(1.17-.39*t)
 if(id===1)width*=1+.084*Math.sin(33*t+side)
 if(id===2||id===3)width*=.91+.12*((t*14)%1)
 if(id===6)width*=1.28-.63*t+.62*Math.exp(-(((t-.13)*9)**2))
 if(f>width)continue
 const ribs=(id===4?12:7.8)*(t-.27*f+.067*f*f)
 value=(203+24*t+24*Math.cos(4*side)+13*n+74*Math.exp(-f*42)+32*Math.exp(-Math.abs(ribs-Math.round(ribs))*27))*gain
 if(id===4&&Math.cos(6.283*ribs)>.48)return [255,195,55,255]
 if(id===4&&base>.45)return [255,value*.53,59,255]
 if(id===2)value*=1.18
 alpha=255
 }
 if(id===3){
 const d=Math.hypot((u-.48)*.84,v-.818)
 if(d<.089+.009*Math.sin(14*Math.atan2(v-.818,u-.48)))return [255,d<.05?205:87,27,255]
 }
 return [value+(id===1?-13:8),value,value+(id===5?14:-4),alpha]
 },ivy?192:576)
 const mat=pigment(tex,true)
 mat.alphaTest=.4
 mat.roughness=.49
 if(!ivy){
 mat.customProgramCacheKey=()=> 'planted-bed-variants'
 mat.onBeforeCompile=shader=>{
 // Flowers and croton veins reflect warm wavelengths directly; the
 // green tint on the rest of the twig must not turn them muddy brown.
 shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(sampledDiffuseColor.r > .81 && sampledDiffuseColor.b < .06)
   diffuseColor.rgb=sampledDiffuseColor.rgb*max(.12,vColor.g*1.8);`)
 shader.vertexShader=shader.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vec2 soil=floor(instanceMatrix[3].xz*1.68);
 float variety=mod(soil.x+2.*soil.y,9.);
 vMapUv=(vec2(mod(variety,3.),floor(variety/3.))+.01+.98*vMapUv)/3.;`)
 }
 }
 return mat
}
