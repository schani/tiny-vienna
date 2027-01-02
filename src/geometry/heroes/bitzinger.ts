import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type V3 } from './iconicKit';
import { bottle, condiments, folded, grill, menu, plates, print, sausageMenu } from './counter';
import light from './standLight.json';
import { rounded } from './ringOrnament';

/**
 * Würstelstand Bitzinger, Albertinaplatz (Schuberth und Schuberth 2008), OSM 'w202489567', after
 * reference/streets/heroes/albertina/shop-3…5, front-bitz-7 and front-bitz-8.
 */
const STEEL = 'inox#766759';
const LIGHT = 'inox#998f83';
const DARK = 'inox#514941';
const JOINT = '#4b423a';
const GLASS = 'display#b3c5ba';


const SCRIPT: Pt2[][] = [
  [[0.35, 2], [0, 0]], [[0.05, 1.75], [0.45, 2.05], [0.9, 2.05], [1.05, 1.7], [0.8, 1.25], [0.25, 1.05]],
  [[0.6, 1.12], [1, 0.95], [1.12, 0.5], [0.8, 0.08], [0.3, -0.05], [0, 0.2]],
  [[1.1, 0.3], [1.4, 1], [1.33, 0.25], [1.5, 0.03], [1.68, 0.25], [2, 1.75], [1.9, 0.3], [2.05, 0.03], [2.25, 0.8]], [[1.66, 1.15], [2.25, 1.22]], [[1.46, 1.4], [1.5, 1.5]],
  [[2.25, 0.85], [2.5, 1], [2.8, 0.92], [2.35, 0.1], [2.7, 0.1], [2.75, -0.35], [2.5, -0.7], [2.35, -0.45], [3, 0.25]],
  [[3, 0.25], [3.25, 1], [3.17, 0.25], [3.35, 0.03], [3.5, 0.4], [3.65, 1], [3.55, 0]], [[3.6, 0.4], [3.85, 0.95], [4.02, 0.8], [3.97, 0.2], [4.15, 0.05], [4.35, 0.4]], [[3.3, 1.4], [3.34, 1.5]],
  [[4.85, 0.9], [4.5, 0.95], [4.33, 0.45], [4.5, 0.05], [4.78, 0.35], [4.9, 1], [4.75, -0.4], [4.5, -0.72], [4.35, -0.45], [5.05, 0.3]],
  [[5.05, 0.3], [5.45, 0.65], [5.35, 1], [5.12, 0.65], [5.2, 0.1], [5.45, 0.05], [5.7, 0.5], [5.85, 1.05], [5.98, 0.85], [6.3, 0.95]],
];

/** steel base: panels with open joints on a set-back plinth, worktop */
function base(p: Part, len: number, n: number, slots: number[]) {
  p.flat(JOINT, 0.12, len - 0.12, 0, 0.16, -0.14);
  p.flat(JOINT, 0, len, 0.14, 1.08, -0.02);
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * len) / n + 0.012, ((i + 1) * len) / n - 0.012];
    folded(p,STEEL,a,b,.16,1.07,-.02,0,.004);
    const lock = b-.055;
    p.limb(DARK,[lock,.996,0],[lock,.996,.008],.017,.014,10);
    p.flat(JOINT,lock-.002,lock+.002,.986,1.006,.009);
    if (slots.includes(i)) for (const s of [0.28, 0.72]) {
      const c = a + (b - a) * s;
      p.box(LIGHT, c - 0.17, c + 0.17, 0.76, 0.95, 0, 0.012);
      p.flat('food#181615', c - 0.14, c + 0.14, 0.79, 0.92, 0.016);
      folded(p,LIGHT,c-.15,c+.15,.912,.93,.016,.047,.004);
      print(p,s<.5?'RESTMÜLL':'FLASCHEN',c,.732,.004,.225,.023);
    }
  }
}

function awning(p: Part, x0: number, x1: number) {
  const [y, d, drop] = [2.46, 0.95, 0.12];
  const top: V3[] = [[x0, y, 0], [x1, y, 0], [x1, y - drop, d], [x0, y - drop, d]];
  p.quad('cloth#dcdad2', top[3], top[2], top[1], top[0]);
  p.quad('cloth#a5a298', top[0], top[1], top[2], top[3]);
  p.box('#c9c6bd', x0, x1, y - drop - 0.06, y - drop + 0.02, d - 0.03, d + 0.02, true);
  for (const x of [x0 + 0.1, x1 - 0.1]) p.limb(DARK, [x, y - 0.35, 0], [x, y - drop, d - 0.1], 0.018, 0.018, 4);
}

function grille(p: Part, x0: number, x1: number, y0: number, y1: number) {
  p.box('food#201c19', x0, x1, y0, y1, 0, 0.01);
  for (let y = y0; y < y1; y += 0.047) {
    p.quad(DARK,[x0,y,.06],[x1,y,.06],[x1,y+.023,.012],[x0,y+.023,.012]);
    p.box(LIGHT,x0,x1,y-.004,y,.054,.06,true);
  }
}

/** champagne bottle with foil and label, h high */
function champagne(p: Part, x: number, y: number, z: number, h: number) {
  const at = (l: Pt2[]) => l.map(([r, v]): Pt2 => [r * h, y + v * h]);
  p.lathe('inox#1f3b26', at([[0.13, 0], [0.142, 0.015], [0.142, 0.42], [0.135, 0.5], [0.11, 0.57], [0.075, 0.64], [0.055, 0.7]]), x, z, 24);
  p.lathe('inox#b9b4a4', at([[0.06, 0.69], [0.052, 0.8], [0.048, 0.9], [0.058, 0.905], [0.06, 0.94], [0.045, 0.985], [0, 1]]), x, z, 24);
  p.lathe('#ece6d4', at([[0.145, 0.12], [0.145, 0.34]]), x, z, 24);
  print(p,'BRUT',x,y+.205*h,z,h*.224,h*.061,'#47342a',.148*h);
  p.lathe('inox#c9a24a', at([[0.147, 0.27], [0.147, 0.3]]), x, z, 24);
}

function table(p: Part, x: number, z: number, ry: number) {
  const q = new Part();
  folded(q,LIGHT,-.48,.48,1.06,1.11,-.32,.32,.009);
  q.box(DARK, -0.36, 0.36, 0.3, 1, -0.24, 0.24, true);
  for (const s of [-1, 1]) {
    q.box('#262220', s * 0.17 - 0.12, s * 0.17 + 0.12, 0.72, 0.92, 0.24, 0.25);
    q.box(DARK, s * 0.42 - 0.02, s * 0.42 + 0.02, 0, 1.06, -0.28, 0.28, true);
  }
  plates(q, -.19, 1.11, .086, 1);
  bottle(q, .205, 1.11, -.08, ry ? 7 : 1);
  p.add(q, x, 0, z, ry);
}

// Green Dürer hare, seen from the stairs as well as at street level.
function hare(p: Part, x: number, z: number) {
  const h = new Part(), m = 'food#308967', dark = 'food#246d50';
  h.ball(m,[0,.44,-.26],[.59,.48,.92],24);
  h.ball(m,[0,.48,.22],[.48,.49,.54],20);
  h.ball(m,[0,.904,.46],[.3,.32,.302],20);
  for (const side of [-1,1]) {
    h.ball(m,[side*.374,.387,-.52],[.263,.377,.502],18);
    h.ball(m,[side*.19,.096,.5],[.124,.091,.35],16);
    h.ball(m,[side*.136,.81,.631],[.18,.163,.164],16);
    h.ball(dark,[side*.239,.982,.617],[.058,.043,.056],12);
    h.ball('food#17392d',[side*.255,.986,.64],.03,10);
    // Folded leaves of the ears, cupped about the centre line.
    const ear = (i:number,j:number):V3=>{
      const t=i/12, a=j*Math.PI/8, r=.035*(1-t)+.128*Math.sin(Math.PI*t)**.72;
      return [side*(.1+t*(side<0?.5:.27)) + r*Math.cos(a),1.09+t*(side<0?.43:.71)+.09*Math.sin(Math.PI*t),.39-.43*t+r*(.35*Math.sin(a)+.6*Math.cos(a)**2)];
    };
    h.curve(()=>{
      for(let i=0;i<12;i++) for(let j=0;j<16;j++) h.quad(j<8?dark:m,ear(i,j),ear(i+1,j),ear(i+1,j+1),ear(i,j+1));
    });
    for(let j=0;j<3;j++) h.limb(dark,[side*.11,.811+j*.018,.79],[side*.323,.791+j*.032,.774],.004,.001);
  }
  h.ball(dark,[0,.845,.795],[.082,.047,.036],12);
  p.add(h,x,3.8,z,1.91);
}

// The lettering is perforated into the metal, with amber points of light
// behind each perforation (shop-3, above the open serving hatch).
function bulbs(q: Part, word: string, mid: number, width: number) {
  const rows: Record<string, number[]> = {
    W:[17,17,17,21,21,21,10], Ü:[10,0,17,17,17,17,14], R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30], T:[31,4,4,4,4,4,4], E:[31,16,16,30,16,16,31],
    L:[16,16,16,16,16,16,31], B:[30,17,17,30,17,17,30], O:[14,17,17,17,17,17,14],
    N:[17,25,25,21,19,19,17], A:[14,17,17,31,17,17,17], H:[17,17,17,31,17,17,17],
    D:[30,17,17,17,17,17,30], G:[14,17,16,23,17,17,14],
  };
  const pitch=Math.min(.022,width/(word.length*6));
  q.detail(.08,()=>[...word].forEach((ch,i)=>rows[ch]?.forEach((mask,j)=>{
    for(let k=0;k<5;k++) if(mask & (16>>k)){
      const x=mid+(6*(i-(word.length-1)/2)+k-2)*pitch,y=2.765+(3-j)*.022;
      q.flat('inox#483426',x-.008,x+.008,y-.008,y+.008,.326);
      q.flat('glow#ffcf75',x-.0056,x+.0056,y-.0056,y+.0056,.328);
    }
  })));
}

/** The two roll-up shutters are open. Only the outer leaves and the cold case have glass. */
export function kitchenModel(hx = Math.hypot(4.92,1.14)/2, hz = Math.hypot(.94,4.07)/2) {
  const p = new Part();
  const x = hx-.2, z = hz-.2, len = 2*z, s=len-.75;
  p.box(DARK,-x,x,2.45,2.52,-z,z,true);
  p.box('food#625148',-x,x,0,.04,-z,z,true);
  for (const a of [-1,1]) {
    folded(p,LIGHT,-x-.255,x+.255,1.068,1.12,a*z-.255,a*z+.255,.007);
    p.on([a*x,a*(z-.255)],[a*x,-a*(z-.255)],(q,l)=>folded(q,LIGHT,0,l,1.068,1.12,-.255,.255,.008));
    p.box('lamp#ffedc8',-x+.25,x-.25,2.42,2.45,a*1.08-.048,a*1.08+.048,true);
  }
  p.on([x,z],[x,-z],q=>{
    for (const [a,b] of [[0,1.07],[s-.68,s]]) q.flat(GLASS,a,b,1.12,2.45,0);
    for (const u of [0,1.052,s-.7,s-.018]) q.box(LIGHT,u,u+.018,1.12,2.45,-.016,.018,true);
    q.box(STEEL,s,len,1.12,3.28,-.25,.012,true);
    q.box(STEEL,-.13,len,2.45,3.28,-.15,0,true);
    q.box(STEEL,-.13,s+.05,2.42,3.1,0,.325,true);
    for (const [i,w] of ['WÜRSTEL','BOSNA','HOT DOG'].entries()){
      const a=-.13+(s+.18)*i/3,b=a+(s+.18)/3;
      if(i) q.flat(JOINT,a-.004,a+.004,2.42,3.1,.326);
      bulbs(q,w,(a+b)/2,b-a-.175);
    }
    q.box(DARK,-.1,s,2.398,2.426,.02,.302,true);
    for (const h of [2.39,3.205]) {
      q.box(DARK,.05,s-.08,h,h+.035,.18,.28,true);
      q.box('lamp#ffeabc',.08,s-.11,h-.006,h,.194,.263,true);
    }
    // Cooling cabinet to the right and pretzels and till to the left.
    for(const h of [1.13,1.51,1.91]){
      q.box(LIGHT,s-.7,s,h-.01,h,-.18,-.012,true);
      for(let j=0;j<6;j++) bottle(q,s-.635+j*.103,h,-.081,j+Math.floor(h*10));
    }
    q.box(DARK,.6,1.02,1.12,1.18,-.35,-.09,true);
    q.limb(DARK,[.79,1.18,-.22],[.79,1.41,-.18],.031,.024);
    q.box('food#2a2826',.61,.98,1.32,1.55,-.206,-.156,true);
    q.flat('food#708881',.628,.962,1.34,1.53,-.154);
    print(q,'BITZINGER',.795,1.47,-.15,.26,.036);
    print(q,'Guten Appetit!',.795,1.404,-.15,.29,.026);
    for(let j=0;j<4;j++) bottle(q,.11+j*.119,1.12,-.09,7-j);
    // Wire stand with three hanging salt pretzels behind the left pane.
    q.box(DARK,.378,.608,1.12,1.138,-.24,-.04,true);
    q.limb(LIGHT,[.49,1.138,-.14],[.49,1.955,-.14],.009,.009);
    for(let k=0;k<3;k++) {
      const y=1.32+k*.226;
      q.limb(LIGHT,[.49,y+.073,-.14],[.49,y+.083,-.028],.006,.006);
      const loop=(j:number):V3=>{
        const t=j*Math.PI/16;
        return [.49+.098*Math.sin(2*t)+.039*Math.sin(t),y+.091*Math.cos(3*t),-.072+.015*Math.cos(t)];
      };
      for(let j=0;j<32;j++){
        q.limb('food#a4521c',loop(j),loop(j+1),.017,.018,6);
        if(j%3===0){const [u,v,w]=loop(j);q.ball('food#fff0c8',[u,v,w+.017],.003,4)}
      }
    }
    q.box('food#67432c',.632,1.03,1.12,1.154,.025,.188,true);
    for(let j=0;j<5;j++){
      const u=.71+j%3*.115+.045*Math.floor(j/3),v=1.184+.061*Math.floor(j/3);
      q.ball('food#cf8235',[u,v,.102],[.064,.044,.058],8);
      for(let k=-1;k<2;k++) q.limb('food#f0b965',[u+k*.021-.012,v+.04,.086],[u+k*.021+.008,v+.037,.126],.004,.003,5);
    }
    for(const [u,t] of [[.48,'BREZEL  2,50'],[.83,'SEMMEL  1,00']] as const){
      q.box('food#f4dfaf',u-.114,u+.114,1.123,1.205,.18,.19,true);
      print(q,t,u,1.164,.191,.205,.023);
    }
    for(let i=0;i<7;i++) q.box('food#e6dbc5',.105+.004*i,.312,1.12+i*.004,1.124+i*.004,.034,.187-i*.003,true);
    for(let i=0;i<48;i++){
      const v=.072+.151*(.5+.5*Math.sin(i*45));
      q.ball(i%3?'food#b57a3a':'food#e1c68b',[.55+1.05*((i*.618)%1),1.122,v],.0015+.002*(i%3),4);
    }
    plates(q,1.29,1.12,.106,2);
    condiments(q,1.67,1.12,.112);
    menu(q,len-.546,1.705,.213,1.36,sausageMenu);
    q.box(DARK,s-.76,s-.57,1.55,1.86,.045,.199,true);
    q.flat('food#626580',s-.75,s-.58,1.72,1.85,.201);
    print(q,'KARTE',s-.665,1.797,.205,.147,.03,'#e3e5ed');
    for(let j=0;j<12;j++){
      const u=s-.728+j%3*.046,v=1.685-Math.floor(j/3)*.035;
      q.box(j<9?'food#34312b': ['food#ab3832','food#c09534','food#499358'][j-9],u,u+.035,v,v+.024,.2,.207,true);
    }
    // Second bench below the serving opening, with a twin tap and hotplate.
    q.box(STEEL,.18,s-.09,.13,1.025,-.85,-.26,true);
    grill(q,1.51,1.025,-.572);
    q.lathe(LIGHT,[[.081,1.025],[.08,1.052],[.04,1.07],[.04,1.61],[.035,1.66],[0,1.67]],2.058,-.47,14);
    for (const u of [1.963,2.153]) {
      q.limb(LIGHT,[2.058,1.56,-.47],[u,1.56,-.47],.03,.027);
      q.limb('inox#deb363',[u,1.56,-.47],[u,1.51,-.56],.022,.019);
      q.limb('food#262021',[u,1.56,-.5],[u,1.695,-.525],.01,.02);
      q.limb('inox#d8be76',[u,1.56,-.465],[u,1.56,-.438],.054,.054,14);
      print(q,'BIER',u,1.56,-.436,.089,.019);
    }
  });
  for (const flip of [true,false]) p.on(flip ? [-x,z] : [x,-z],flip ? [x,z] : [-x,-z],(q,l)=>{
    const a=flip ? l-3.55 : .75,b=flip ? l : l-.82;
    q.box(STEEL,0,a,1.12,2.45,-.09,0,true);
    if(b<l) q.box(STEEL,b,l,1.12,2.45,-.09,0,true);
    q.box(STEEL,0,l,2.45,3.28,-.1,0,true);
    for(let i=1;i<5;i++) q.flat(JOINT,i*l/5-.005,i*l/5+.005,2.5,3.28,.004);
    q.flat(GLASS,a,b,1.12,2.45,0);
    for (const u of [a,(a+b)/2,b-.023]) q.box(LIGHT,u,u+.023,1.12,2.45,-.02,.017,true);
    const g=flip?l-.62:.1;
    grille(q,g,g+.5,2.72,3.12);
    awning(q,a-.05,b+.04);
    const u=flip?a+.1:b-.98;
    for(const h of [1.12,1.5,1.89]) {
      if(h>1.12) q.box(LIGHT,u,u+.87,h-.018,h,-.176,-.025,true);
      for(let j=0;j<7;j++) bottle(q,u+.058+.12*j,h,-.093,(flip?1:3)+Math.floor(h*4)+j);
    }
    if(!flip) {
      menu(q,.365,1.705,.215,.66,[sausageMenu[2]]);
      condiments(q,1.63,1.12,.124);
    }
    else plates(q,l-1.33,1.12,.12,1);
  });
  p.on([-x,-z],[-x,z],(q,l)=>{
    q.box(STEEL,0,1.91,1.12,3.28,-.16,0,true);
    q.box(STEEL,1.91,l,2.45,3.28,-.16,0,true);
    q.box(STEEL,l-.22,l,1.12,2.45,-.16,0,true);
    q.flat(GLASS,1.91,l-.22,1.12,2.45,0);
    for(const u of [1.91,2.74,l-.25]) q.box(LIGHT,u,u+.026,1.12,2.45,-.027,.023,true);
    q.box(DARK,.23,1.71,.15,2.42,0,.217,true);
    for (const u of [.25,.975]) q.box('inox#93816a',u,u+.714,.18,2.4,.217,.232,true);
    q.limb(LIGHT,[.92,.95,.27],[.92,1.22,.27],.013,.013);
    for (const h of [.95,1.22]) q.limb(LIGHT,[.92,h,.23],[.92,h,.27],.013,.013);
    for (const u of [.25,l-1]) grille(q,u,u+.68,2.76,3.12);
    print(q,'BITZINGER',.62,1.65,.236,.58,.073,'#efe7d0');
  });
  // Chiller against the inner face of the back wall.
  p.on([-x+.71,z-.3],[-x+.71,z-1.57],(q,l)=>{
    q.box(DARK,0,l,.1,2.26,-.53,-.44,true);
    q.box(LIGHT,0,l,2.14,2.29,-.52,0,true);
    q.box('food#332d29',0,l,.1,1.09,-.52,0,true);
    for(const u of [0,l-.04]) q.box(STEEL,u,u+.04,1,2.16,-.5,0,true);
    for (const [i,h] of [1.1,1.45,1.8].entries()) {
      q.box(LIGHT,0,l,h-.024,h,-.44,0,true);
      q.box('lamp#fff1c8',.05,l-.05,h+.305,h+.314,-.13,-.1,true);
      for(let j=0;j<10;j++) bottle(q,.098+j*.12,h,-.116,i*3+Math.floor(j/3));
    }
    q.flat(GLASS,.04,l-.04,1.1,2.14,0);
    print(q,'GETRÄNKE',l/2,2.212,.004,.91,.095);
  });
  return p;
}

export function buildBitzinger(b: BuildingRecord): Part {
  const [o0, o1, o2, o3]: Pt2[] = b.outer;
  const W = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]);
  const D = Math.hypot(o2[0] - o1[0], o2[1] - o1[1]);
  const [hx, hz] = [W / 2, D / 2];
  const p = new Part();
  // counter to the +x side, the Albertina on the -z side
  const [NE, SE, NW, SW]: Pt2[] = [[hx, -hz], [hx, hz], [-hx, -hz], [-hx, hz]];
  const lip: Array<[Pt2, Pt2, number, number[]]> = [[SE, NE, 5, [0]], [NE, NW, 4, [1]], [NW, SW, 4, []], [SW, SE, 4, [2]]];
  for (const [u, v, n, slots] of lip) p.on(u, v, (q, l) => base(q, l, n, slots));
  const interior = kitchenModel(hx,hz);
  const weights = atob(light), values = interior.light;
  let face = 0;
  interior.tint.forEach((m,i) => {
    if (m.startsWith('ink#') || m.startsWith('display#')) return;
    const energy = weights.charCodeAt(face++) / 128;
    if (Number.isFinite(energy) && !m.startsWith('lamp#')) values[i] *= energy;
  });
  p.add(interior,0,0,0);
  p.on(SE,NE,q=>{
    q.box(DARK,2.44,3.45,.41,1.044,.002,.028,true);
    q.box(LIGHT,2.446,3.44,.414,.461,.028,.149,true);
    q.box(LIGHT,2.446,3.44,.995,1.044,.028,.149,true);
    for(const u of [2.446,3.408]) q.box(LIGHT,u,u+.032,.46,.995,.028,.149,true);
    for(let j=0;j<8;j++) bottle(q,2.55+j*.113,.461,.087,j%3===1?5:4);
    q.flat(GLASS,2.477,3.408,.461,.995,.149);
    print(q,'SCHLUMBERGER',2.946,.91,.032,.82,.068,'#d5bb82');
  });
  hare(p,hx-.54,-.82);

  // thin roof reaching far out over the counter, lawn on a raised tray
  const [x0, x1, z0, z1] = [-hx - 0.55, hx + 1.35, -hz - 0.55, hz + 0.95];
  const edge: Pt2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const body: Pt2[] = [NW, NE, SE, SW];
  edge.forEach((a, i) => {
    const e = edge[(i + 1) % 4];
    const [u, v] = [body[i], body[(i + 1) % 4]];
    p.quad(DARK, [a[0], 3.4, a[1]], [u[0], 3.24, u[1]], [v[0], 3.24, v[1]], [e[0], 3.4, e[1]]);
    p.quad(DARK, [a[0], 3.4, a[1]], [e[0], 3.4, e[1]], [v[0], 3.24, v[1]], [u[0], 3.24, u[1]]);
  });
  folded(p,LIGHT,x0,x1,3.39,3.47,z0,z1,.012);
  const [tx0, tx1, tz0, tz1] = [x0 + 0.35, hx + 0.55, z0 + 0.35, z1 - 0.5];
  p.box('#5d4736', tx0, tx1, 3.47, 3.72, tz0, tz1, true);
  // The turf in the overhead view is bleached around the rim. Scatter
  // tufts across a continuous mat so the canopy has no tiled pattern.
  p.box('food#444929', tx0, tx1, 3.72, 3.785, tz0, tz1, true);
  const tones = ['#454724', '#545330', '#39411e', '#625533', '#695c39'];
  for (let i = 0; i < 2400; i++) {
    const x = tx0 + ((i * .754877666) % 1) * (tx1 - tx0);
    const z = tz0 + ((i * .569840291) % 1) * (tz1 - tz0);
    const r = .5 + .5 * Math.sin(i * 57.244);
    const margin = Math.min(x - tx0, tx1 - x, z - tz0, tz1 - z);
    const dry = margin < .19 * r || Math.sin(x * 3 + z) * Math.cos(z * 4) > .84;
    const mat = tones[dry ? 3 + i % 2 : i % 3];
    const a = i * 2.4, u = .049 * Math.cos(a), v = .049 * Math.sin(a);
    p.tri(mat, [x - u, 3.782, z - v], [x + u, 3.782, z + v],
      [x + v, 3.793 + .052 * r, z - u]);
  }
  champagne(p, hx - 0.25, 3.8, -hz * 0.35 + 1.15, 1.1);

  // neon script on a rail along the edge above the counter
  const c = 0.42;
  p.on([x1 - 0.12, z1 - 0.1], [x1 - 0.12, z0], (q) => {
    for (const line of SCRIPT.map((l) => rounded(l, false))) line.slice(1).forEach((e, i) => q.limb('glow#f4f3ee', [line[i][0] * c, 3.95 + line[i][1] * c, 0], [e[0] * c, 3.95 + e[1] * c, 0], 0.025, 0.025, 6));
    for(let k=0;k<2;k++) {
      const at=(j:number):V3=>[j*.145,3.836+.027*k-.132*Math.abs(Math.sin(j*Math.PI/9)),-.06-.016*k];
      for(let j=0;j<18;j++)q.limb('food#28241f',at(j),at(j+1),.008,.008,5);
    }
    q.box(DARK, 0, 2.65, 3.86, 3.885, -0.03, -0.01, true);
    for (const x of [0.15, 1.3, 2.5]) q.box(DARK, x, x + 0.03, 3.47, 4.35, -0.04, -0.01, true);
  });

  table(p, -2.42, -4.17, 0);
  table(p, -.65, 4.56, Math.PI);

  const whole = new Part();
  whole.add(p, (o0[0] + o1[0] + o2[0] + o3[0]) / 4, 0.2, (o0[1] + o1[1] + o2[1] + o3[1]) / 4, -Math.atan2(o1[1] - o0[1], o1[0] - o0[0]));
  return whole;
}
