import {Batch,V,pi,tau,offset,random,type Point,pigment} from './kit';
import {leaf} from './blade';
import type {Site} from './foliage';

type Surface=ReturnType<typeof pigment>;
export function canopy(b:Batch,m:Surface,site:Site){
 const {x,y,z,h,kind,r=h*.33}=site,R=random(773+Math.floor(x*717-z*919)),o=new V(x,y,z);
 if(kind==='palm'){
 // Palms nearest the curved glass grow back into the roomy centre.
 const tip=offset(o,z>3?pi:R()*tau,z>3?r*.65:r*.11,h-.79*r);
 const trunk=tip.clone().sub(o);
 let prev=o;
 for(let i=1;i<=23;i++){
 const t=i/23,p=offset(o.clone().addScaledVector(trunk,t),1.8,.09*Math.sin(pi*t),0);
 b.rod(prev,p,.124-.043*t, i>18?0x7c894d:0x907958,1);
 b.rod(p,p.clone().add(new V(0,.022,0)),.13-.043*t,0x615342,1);
 prev=p;
 }
 // Pinnae grow from paired nodes on an arching rachis. Low leaves
 // bend away from the crown while new upright leaves are still folded.
 for(let j=0;j<16;j++){
 const a=2.4*j+R()*.27,f=j/16,l=r*(.79+.18*R()),e=.26+f*1.08;
 let q=tip;
 for(let k=1;k<=21;k++){
 const t=k/21,p=offset(tip,a,l*t*Math.cos(e*.79),l*t*(Math.sin(e)-(.97-.84*f)*t));
 b.rod(q,p,.026*(1-.91*t),0x7c893f,1);
 if(k>=3)for(const side of [-1,1]){
 const len=l*(.115+.246*Math.sin(pi*t));
 leaf(b,m,'palm',j%3,p,a+side*(1.34-.91*t),.18+f*.59-t*.72,.27*side,len,l*.037,0x588144,.72+.41*R());
 }
 q=p;
 }
 }
 }else if(kind==='ficus'){
 const fork=offset(o,R()*tau,h*.025,h*.36);
 b.rod(o,fork,h*.021,0x765e47);
 for(let j=0;j<7;j++){
 const a=j*2.4,t=j/7,p=offset(fork,a,r*(.49-.32*t),h*(.11+.38*t));
 b.rod(fork,p,h*.009,0x7b654f);
 for(let k=0;k<8;k++){
 const d=a+1.9*(R()-.5),q=offset(p,d,r*(.17+.35*R()),h*(R()*.14-.015));
 b.rod(p,q,h*.0039,0x6a553d);
 for(let w=0;w<4;w++){
 const u=d+2.4*w,end=offset(q,u,r*.21,r*(R()-.42)*.49);
 b.rod(q,end,.009,0x675a36);
 for(let i=0;i<8;i++){
 const at=q.clone().lerp(end,(i+1)/8);
 leaf(b,m,'oval',i%3,at,u+(i%2?1:-1)*R()*1.7,R()*.97-.64,R()-.5,.132+r*.059,.062+r*.032,i===7?0x82a841:0x3f7740,.62+.63*R());
 }
 }
 }
 }
 }
}

export function undergrowth(b:Batch,m:Surface,site:Site){
 const {kind,x,y,z,h,yaw=0,r=h*.39}=site,o=new V(x,y,z),R=random(1627+Math.floor(x*233+y*551-z*135));
 if(kind==='vine'){
 let prev=o;
 for(let i=1;i<=Math.ceil(h/.12);i++){
 const t=i/Math.ceil(h/.12),p=offset(o,yaw+t*5,.076*Math.sin(pi*t),-h*t);
 b.rod(prev,p,.013-.007*t,0x6c593c,1);
 if(i%4)leaf(b,m,'oval',i%3,p,yaw+i*2.4,-.63-R()*.57,.44*R(),.17,.123,0x81ac46);
 prev=p;
 }
 return;
 }
 if(kind==='moss'){
 for(let i=0;i<12;i++){
 const p=offset(o,R()*tau,r*R(),h*R()*.38);
 b.ball(p,.53*r,h,.46*r,[0x506226,0x7b863b,0x576933][i%3]);
 for(let j=0;j<5;j++)leaf(b,m,'lance',0,offset(p,j,r*.12,h*.75),j,.7+R(),0,h*1.47,h*.39,0x98ac49);
 }
 return;
 }
 if(kind==='orchid'){
 for(let i=0;i<8;i++)leaf(b,m,'lance',i%3,o,i*2.4,.35+R(),.38,h*.61,h*.19,0x548738);
 let prev=o;
 for(let i=1;i<=9;i++){
 const p=offset(o,yaw,h*.38*(i/9)**2,h*Math.sin(i*.18));b.rod(prev,p,.0041,0x567235,1);prev=p;
 if(i>4)flower(b,m,p,yaw+(i%2?1:-1)*.72,.048,0xc93b92);
 }
 return;
 }
 if(kind==='fan'){
 for(let i=0;i<10;i++){
 const a=i*2.4,e=.26+i*.124,p=offset(o,a,r*Math.cos(e)*.75,h*.62*Math.sin(e));
 b.rod(o,p,.011,0x688735);
 for(let j=-7;j<=7;j++)leaf(b,m,'palm',i%3,p,a+j*.162,e*(1-.004*j*j),j*.13,h*.39,h*.068,0x71a045,.77+.36*R());
 }
 return;
 }
 const umb=kind==='schefflera',top=offset(o,yaw,.03,h*.48);
 b.rod(o,top,h*.015,0x665637);
 for(let i=0;i<8;i++){
 const a=i*2.4+yaw,t=i/8,p=offset(top,a,r*.68*(1-t*.54),h*(.36*t+.1*R()));
 b.rod(top,p,h*.007,0x637838);
 if(umb){
 for(let j=0;j<8;j++)leaf(b,m,'oval',j%3,p,j*pi/4,.23+.45*R(),.15,h*.17,h*.066,0x6d9e3c);
 }else{
 for(let k=0;k<7;k++)leaf(b,m,'oval',k%3,top.clone().lerp(p,k/7),a+2.4*k,.24+R()*.61,.21,h*.17,h*.103,0x609445);
 if(kind==='hibiscus'&&i%2)flower(b,m,p,a,.078,0xe52d35);
 if(kind==='lantana'&&i%3===0){
 for(let j=0;j<19;j++){
 const f=Math.sqrt(j/19);
 b.ball(offset(p,j*2.4,.036*f,.034*(1-f*f)),.009,.009,.009,j>10?0xe26933:0xffc73f);
 }}
 }
 }
}
function flower(b:Batch,m:Surface,p:Point,yaw:number,r:number,c:number){
 b.ball(p,r*.24,r*.23,r*.23,0xf2ba42);
 for(let j=0;j<5;j++){
 const d=j*tau/5;
 leaf(b,m,'petal',j%2,p,yaw+Math.atan2(Math.sin(d),.31),Math.asin(Math.cos(d)*.94),d,r,r*.89,c,1.7);
 }
 b.rod(p,offset(p,yaw,r*1.2,-r*.26),.002,0xf6ba45);
}
