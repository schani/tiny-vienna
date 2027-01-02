import {Kit} from './kit';
const gold=0xdca659,oak=0x723820,steel=0xafa9a0;
export async function counter(k:Kit,checkpoint:()=>Promise<void>){
  k.box('oak',oak,0,.53,-6.24,16.77,.99,.612,.017);
  k.box('metal',gold,0,1.038,-6.22,16.9,.041,.853,.01);
  k.box('lacquer',0x753e24,0,1.084,-6.22,16.92,.064,.87,.018);
  for(const y of [.105,.963])k.box('light',0xffbc6c,0,y,-5.928,16.68,.047,.028);
  k.rod('metal',gold,-8.37,.185,-5.724,8.37,.185,-5.724,.025);
  for(let i=-8;i<=8;i++){
    k.rod('metal',gold,i,.185,-5.724,i,.185,-5.95,.02);
    k.box('oak',0x522414,i,.538,-5.929,.016,.763,.023);
  }
  k.box('oak',oak,0,1.37,-9,17.5,2.74,1.29);
  for(let i=-8;i<=8;i++){
    await checkpoint();
    k.box('oak',0x62371f,i,4.04,-8.48,.991,2.893,.46,.009);
    for(const y of [3.56,4.53])k.box('oak',0x2f1e19,i,y,-8.249,.991,.012,.006);
    k.box('light',0xffda91,i,1.81,-8.337,.955,1.456,.041);
    k.box('metal',gold,i-.491,1.776,-8.17,.04,1.63,.36);
    for(const y of [1.115,1.569,2.024,2.487])k.box('metal',gold,i,y,-8.159,.98,.03,.363);
    for(const h of [1.13,1.584,2.039]){
      for(let j=0;j<8;j++){
        const x=i-.394+j*.113+.015*k.random(),y=.169+.101*k.random();
        const c=[0x332116,0x6b250f,0x314323,0x828052,0x17503a][Math.floor(k.random()*5)];
        k.cyl('lacquer',c,x,h+y/2,-8.135,.036,y);
        k.cyl('lacquer',c,x,h+y+.04,-8.135,.015,.08);
        k.cyl('metal',gold,x,h+y+.084,-8.135,.017,.019);
      }
    }
  }
  // Clean tumblers and stemware stand in small groups by the taps.
  for(const x of [-7.6,-4.55,.93,3.57,6.64]){
    for(let j=0;j<5;j++)for(const z of [-6.28,-6.395]){
      const u=x+.098*j;
      if(x<0){
        k.cyl('glass',0xf2eee0,u,1.122,z,.038,.012);
        k.cyl('glass',0xf2eee0,u,1.17,z,.005,.086);
        k.cyl('glass',0xe7e1d2,u,1.252,z,.039,.087,.84);
      }else k.cyl('glass',0x57926e,u,1.17,z,.038,.108,.87);
    }
  }
  for(const x of [-5.8,2.3]){
    k.cyl('metal',gold,x,1.34,-6.35,.047,.448);
    k.rod('metal',gold,x-.43,1.536,-6.35,x+.43,1.536,-6.35,.041);
    for(let j=-2;j<=2;j++){
      k.rod('metal',steel,x+j*.175,1.53,-6.34,x+j*.175,1.411,-6.453,.021);
      k.cyl('oak',0x281914,x+j*.175,1.593,-6.35,.018,.107);
    }
  }
  k.rod('metal',gold,-8.1,5.69,-6.1,8.1,5.69,-6.1,.03);
  for(const x of [-8,-4,0,4,8])k.rod('metal',gold,x,5.69,-6.1,x,5.19,-8.4,.023);
  for(let i=-5;i<=5;i++){
    const x=i*1.5;
    k.cyl('metal',0x453224,x,4.071,-6.1,.006,3.27);
    k.cyl('light',0xffcb8a,x,2.18,-6.1,.029,.526);
    k.cyl('glass',0xffdbad,x,2.18,-6.1,.079,.574,1,20);
    k.cyl('metal',gold,x,2.48,-6.1,.068,.056);
  }
  // Open kitchen pass, stainless worktop, hood and warming lights.
  k.box('metal',steel,12.19,.559,-8.48,6.85,1.118,1.87);
  k.box('metal',steel,12.19,2.613,-8.48,6.85,.582,1.87,.037);
  k.box('light',0xffd092,12.19,2.319,-8.07,6.69,.028,.186);
  for(let j=0;j<10;j++){
    const x=9.14+j*.678;
    k.box('oak',oak,x,.59,-7.54,.673,.983,.049,.012);
    k.rod('metal',gold,x-.135,.92,-7.499,x+.135,.92,-7.499,.018);
    for(let n=0;n<2+5*k.random();n++)k.cyl('lacquer',0xf1e4d2,x,1.134+.022*n,-7.87,.092,.032,1.35,24);
  }
}
