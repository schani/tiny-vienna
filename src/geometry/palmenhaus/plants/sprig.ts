import { paint } from './pattern';
import { pigment } from './kit';

// Ficus, three opposite pairs and the apical leaflet. Coordinates are
// fractions of an 18 x 22 cm bent shoot. The transparent texels keep
// leaf pigment so the edge does not acquire a black fringe in the mips.
const blades=[
 [.5,.055,.045,.284,.119],[.5,.12,.948,.34,.133],
 [.5,.27,.009,.551,.143],[.5,.33,.961,.629,.144],
 [.5,.496,.142,.871,.127],[.5,.568,.867,.914,.13],
 [.5,.59,.457,.998,.131],
]
export async function sprig(){
 const tex=await paint((u,v,n)=>{
   let alpha=0,value=188
   const stem=.5+.008*Math.sin(9*v)
   if(v<=.68&&Math.abs(u-stem)<.012*(1-.55*v)){alpha=255;value=154}
   for(const [x,y,a,b,r] of blades){
     const dx=a-x,dy=b-y,length=Math.hypot(dx,dy)
     const t=((u-x)*dx+(v-y)*dy)/(length*length)
     if(t<=0||t>=1)continue
     const side=((u-x)*dy-(v-y)*dx)/(length*r)+.087*Math.sin(5*t)
     const f=Math.abs(side),width=Math.pow(Math.sin(Math.PI*t),.72)*(1.12-.31*t)
     if(f>width)continue
     const ribs=7.8*(t-.27*f+.067*f*f)
     value=181+44*t+21*Math.cos(4*side)+16*n+49*Math.exp(-f*44)+23*Math.exp(-Math.abs(ribs-Math.round(ribs))*27)
     alpha=255
   }
   return [value+6,value,value-7,alpha]
 },256)
 const mat=pigment(tex,true)
 mat.alphaTest=.4
 mat.roughness=.49
 return mat
}
