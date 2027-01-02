import { Kit } from './kit';
import { benches, trees, centre, floor, type Spot, tables } from './plan';

const brass=0xd0a05e, walnut=0x71432a, wine=0x982136;
export function room(k:Kit){
  for(const [x,z] of trees){
    k.cyl('oak',walnut,x,.406,z,.435,.812,1.3,32);
    for(const y of [.06,.7,.815])k.hoop(brass,x,y,z,.44+y*.16);
    k.cyl('stone',0x37261b,x,.815,z,.533,.01,1,32);
  }
  for(const {x,z,w,side:s,lounge} of benches){
    k.box('oak',walnut,x,.215,z,w,.34,.57);
    k.box('metal',brass,x,.395,z,w,.036,.622);
    k.box('oak',walnut,x,.055,z,w-.09,.11,.5);
    k.box('oak',walnut,x,.72,z-s*.27,w,.67,.09);
    k.box('metal',brass,x,1.06,z-s*.27,w,.02,.098);
    const n=Math.round(w/.87);
    const tones=[0x6e3626,0x938975,0x91502e,0x82222b,0x405241,0x51302b];
    for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5);
      const c=lounge?tones[Math.floor(k.random()*tones.length)]:wine;
      k.box('leather',c,u,.434,z+s*.04,w/n-.003,.052,.528,.02);
      k.box('leather',c,u,.741,z-s*.186,w/n-.003,.572,.104,.044);
    }
  }
}
export function chair(k:Kit,p:Spot){
  const x=p.x-centre,z=p.z,s=Math.cos(p.az);
  if(p.kind==='bench')return;
  if(p.kind==='stool'){
    k.cyl('leather',wine,x,.725,z,.171,.07,1,24);
    k.cyl('metal',brass,x,.683,z,.18,.032,1,24);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+.7854, u=Math.cos(a),v=Math.sin(a);
      k.rod('metal',0xc8b89b,x+.224*u,.007,z+.224*v,x+.135*u,.674,z+.135*v,.013);
      k.rod('metal',brass,x+.195*u,.222,z+.195*v,x-.195*v,.222,z+.195*u,.009);
    }
    return;
  }
  if(x< -10 && z>0){
    // The low-backed club chairs in the lounge wrap around the sitter.
    const c=[0x67392e,0xa33a24,0xba822d,0x5b402d,0x734025][Math.floor(k.random()*5)];
    k.box('metal',0x322c28,x,.032,z,.49,.064,.48,.012);
    k.box('leather',c,x,.228,z,.56,.345,.52,.026);
    k.box('leather',c,x,.426,z+s*.026,.438,.068,.461,.027);
    for(const a of [-1,1])k.box('leather',c,x+.25*a,.533,z,.068,.35,.508,.027);
    k.box('leather',c,x,.574,z-s*.243,.565,.414,.087,.032);
    return;
  }
  k.box('leather',k.lift?0x858745:wine,x,p.y-floor-k.lift-.028,z,.412,.056,.413,.021);
  k.box('oak',walnut,x,.391,z,.44,.042,.414,.006);
  for(const a of [-1,1]){
    const u=x+.218*a;
    for(const b of [-1,1]){
      const v=z+.19*s*b;
      k.rod('oak',0xab7545,u+.015*a,.005,v+.033*s*b,u,.411,v,.021);
      if(b<0)k.rod('oak',0xab7545,u,.403,v,u,.861,v-.073*s,.022);
    }
    k.rod('metal',brass,u,.185,z-.202,u,.185,z+.202,.011);
  }
  k.box('oak',0x9c693d,x,.762,z-s*.25,.435,.188,.039,.011);
  k.box('leather',k.lift?0x858745:wine,x,.76,z-s*.227,.389,.151,.028,.012);
}
export function table(k:Kit,{x,z,w,d,round}:typeof tables[number]){
  const c=[0x314d44,0x44332a,0x28231f,0x845050,0x295d5d][Math.floor(k.random()*5)];
  k.cyl('metal',0x3f322b,x,.018,z,.242,.036,.86,24);
  k.cyl('metal',0x302925,x,.375,z,.042,.687);
  k.cyl('metal',brass,x,.673,z,.045,.072,2.8);
  if(round){
    k.cyl('metal',brass,x,.726,z,w/2,.047,1,36);
    k.cyl('lacquer',c,x,.75,z,w/2-.009,.006,1,36);
  }else{
    k.box('metal',x< -10?0x51413a:brass,x,.726,z,w,.047,d,.009);
    k.box('lacquer',x< -10?0x403c39:c,x,.75,z,w-.019,.006,d-.019,.002);
  }
  if(k.random()<.55){
    const u=x-.17+.07*k.random(),v=z-.14+.27*k.random();
    k.cyl('lacquer',0xe5dcc4,u,.761,v,.082,.016,1,24);
    k.cyl('lacquer',0xf5ead1,u,.803,v,.036,.07,1.28,24);
    k.cyl('lacquer',0x47200e,u,.839,v,.04,.003,1,24);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/6,b=a+Math.PI/6;
      k.rod('lacquer',0xe5dcc4,u+.041+.023*Math.sin(a),.808+.021*Math.cos(a),v,u+.041+.023*Math.sin(b),.808+.021*Math.cos(b),v,.005);
    }
    k.cyl('glass',0xcee0dd,u,.804,v+.134,.029,.102);
  }
}
