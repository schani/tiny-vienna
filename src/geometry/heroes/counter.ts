import { Part, type V3 } from './iconicKit';
import { createLetterAtlas, letterMaterial, measure } from '../shopLetters';
import { mark } from '../../render/shading';
import type { MeshStandardMaterial } from 'three';

const setting = { face: 'bold' } as const;
let sheet: ReturnType<typeof createLetterAtlas> | undefined;
let ink: MeshStandardMaterial | undefined;

export function counterSkin(kind: string, usual: () => MeshStandardMaterial) {
  if (kind !== 'ink') return usual();
  if (!ink) {
    ink = letterMaterial(sheet!.texture, '#000000', 0.03);
    mark(ink, 'G_CLEAN');
  }
  return ink;
}

/** The print follows the curvature of the label, including the margin around each glyph. */
export function print(p: Part, text: string, x: number, y: number, z: number, width: number, size: number, color = '#241d18', radius = 0) {
  if (typeof document === 'undefined') return; // geometry only when baking
  sheet ??= createLetterAtlas([{ text: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜabcdefghijklmnopqrstuvwxyzäöüßéèÉÊ0123456789.,:–-€&+()/’!', setting }]);
  const m = measure(text, setting);
  const scale = Math.min(size, width / (m.left + m.right));
  const at = (u: number, v: number): V3 => {
    const a = (u - (m.right - m.left) / 2) * scale, b = y + size * (v - m.cap / 2);
    return radius ? [x + radius * Math.sin(a / radius), b, z + radius * Math.cos(a / radius)] : [x + a, b, z];
  };
  p.detail(0.035, () => {
    for (const { x0, x1, y0, y1, rect: { u0, u1, v0, v1 } } of sheet!.letters(text, setting)) {
      p.rooms[p.tint.length] = [u0, v0, u1, v0, u1, v1];
      p.rooms[p.tint.length + 1] = [u0, v0, u1, v1, u0, v1];
      p.quad('ink' + color, at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1));
    }
  });
}

// Glass, paper, ink, crown, height, radius and shoulder.
const drinks = [
  ['Gösser', '243b1b', 'ede3b8', '205322', 'ba963c', .246, .032, .61],
  ['Ottakringer', '4f2813', 'e8b530', '302011', 'b92c1a', .228, .033, .56],
  ['Almdudler', '90551c', 'ba251d', 'fff0d3', 'ca3923', .218, .031, .51],
  ['Römerquelle', '24574b', 'd5ead5', '136653', '12755d', .254, .034, .68],
  ['Schlumberger', '18251b', 'ede0b9', '462615', 'cfaa5b', .318, .045, .46],
  ['Bitzinger', '252419', 'e4d6b2', '782617', '862521', .304, .038, .63],
  ['Cola', '311e19', 'b8211c', 'fff3dc', 'a32119', .204, .029, .54],
  ['Stiegl', '432713', 'f2dfb7', 'ac2315', 'ddc78c', .234, .034, .57],
] as const;

export function bottle(p: Part, x: number, y: number, z: number, i: number) {
  const [name, body, label, type, cap, h, r, shoulder] = drinks[i % drinks.length];
  const t = y + h, b = y + shoulder * h, a = y + h * .115, e = y + h * .417;
  const foil = i % drinks.length === 4;
  p.lathe('inox#' + body, [[r * .85,y],[r,y+.006],[r,b],[r*.93,b+.013],[.014,t-.062],[.012,t-.014]], x,z,10);
  p.lathe('inox#' + cap, [[.016,foil ? t-.08 : t-.017],[.014,t-.009],[.015,t-.007],[.015,t-.002],[.013,t],[0,t]],x,z,10);
  p.lathe('food#' + label, [[r+.0008,a],[r+.0008,e]],x,z,12,-1.55,1.55);
  for (const v of [a+.003,e-.005]) p.lathe('inox#' + cap, [[r+.001,v],[r+.001,v+.002]],x,z,10,-1.5,1.5);
  print(p,name,x,(a+e)/2,z,r*2.13,.014,'#'+type,r+.002);
  print(p,foil ? 'BRUT' : 'ÖSTERREICH',x,a+.014,z,r*1.62,.007,'#'+type,r+.002);
}

export function plates(p: Part, x: number, y: number, z: number, count: number) {
  p.lathe('food#eee2c9', [[.086,y],[.115,y+.018],[.109,y+.02],[.084,y+.004],[0,y+.004]],x,z,16);
  for (let k=0;k<count;k++) {
    const m = k%2 ? 'food#9e4521' : 'food#b65e32';
    const at = (v: number): V3 => [x + (v-2)*.038,y+.021,z+(k-.5)*.035+.004*(v-2)**2];
    for(let j=0;j<4;j++) p.limb(m,at(j),at(j+1),.014,.014,8);
    for (const v of [0,4]) p.ball(m,at(v),.014);
  }
  p.ball('food#d49b24',[x-.014,y+.018,z-.056],[.027,.012,.019]);
  p.ball('food#c78742',[x+.01,y+.047,z+.06],[.058,.037,.044]);
  for(let j=-1;j<=1;j++) p.limb('food#e3ad63',[x+j*.024-.008,y+.075,z+.043],[x+j*.024+.012,y+.078,z+.071],.005,.003);
}

export function menu(p: Part, x: number, y: number, z: number, width: number, rows: string[][]) {
  const col = width/rows.length;
  p.box('food#ddd6c2',x-width/2-.03,x+width/2+.03,y-.245,y+.245,z-.07,z,true);
  p.flat('food#24211d',x-width/2-.005,x+width/2+.005,y-.197,y+.197,z+.001);
  p.flat('food#c9dacc',x-width/2,x+width/2,y-.19,y+.19,z+.003);
  rows.forEach(([title,...items],i)=>{
    const mid=x-width/2+col*(i+.5);
    if(i) p.flat('food#71736a',mid-col/2,mid-col/2+.002,y-.17,y+.17,z+.004);
    print(p,title,mid,y+.15,z+.005,col-.04,.033,'#72201a');
    items.forEach((line,j)=>{
      const [dish,price] = line.split('|'), h = y+.093-j*.047;
      print(p,dish,mid-.034,h,z+.005,col-.095,.024);
      if(price) print(p,price,mid+col/2-.044,h,z+.005,.063,.024);
    });
  });
}

export const sausageMenu = [
  ['WÜRSTEL','Käsekrainer|6,50','Bratwurst|5,90','Waldviertler|5,90','Frankfurter|5,20','Debreziner|5,50','Burenwurst|5,90'],
  ['SPEZIALITÄTEN','Bosna|7,20','Hot Dog|7,50','Käsekrainer Hot Dog|8,20','Leberkäse|5,40','Pfefferoni|1,20','Salzgurke|1,40'],
  ['GETRÄNKE','Bier vom Fass|4,90','Ottakringer|4,50','Almdudler|3,90','Mineralwasser|3,20','Grüner Veltliner|4,50','Sekt|6,50'],
];

/** Small appliances on the stainless top. Z increases towards the customer. */
export function grill(q: Part, x: number, y: number, z: number) {
  q.box('inox#9b9284',x-.35,x+.35,y,y+.095,z-.21,z+.21,true);
  q.box('inox#37251d',x-.33,x+.33,y+.095,y+.103,z-.2,z+.2);
  for(let i=0;i<28;i++) q.box('inox#5e4533',x-.325+i*.023,x-.32+i*.023,y+.103,y+.107,z-.19,z+.19);
  for(let i=0;i<4;i++) q.limb('inox#292525',[x-.24+i*.16,y+.047,z+.21],[x-.24+i*.16,y+.047,z+.23],.026,.021,9);
  for(let i=0;i<9;i++){
    const col=['food#a9411a','food#b87434','food#872b12'][i%3];
    const at=(k:number):V3=>[x-.29+i*.07+.005*(k-2)**2,y+.127,z+(k-2)*.054+.03*Math.sin(i*3.8)];
    for(let j=0;j<4;j++) q.limb(col,at(j),at(j+1),.02,.02,9);
    for(const j of [0,4]) q.ball(col,at(j),.02);
    for(const j of [1,2,3]) {
      const [u,v,w]=at(j);
      q.limb('food#652912',[u-.012,v+.015,w-.008],[u+.01,v+.018,w+.003],.002,.003);
    }
  }
}

export function condiments(q: Part, x: number, y: number, z: number) {
  for (const [i,paint] of ['food#bd3522','food#e9ac26','food#eddcb0'].entries()) {
    const u=x+i*.076;
    q.lathe(paint,[[.029,y],[.033,y+.01],[.033,y+.126],[.029,y+.146],[.02,y+.15]],u,z,10);
    q.lathe('food#dccbae',[[.023,y+.148],[.024,y+.163],[.01,y+.165],[.003,y+.21],[0,y+.21]],u,z,10);
  }
  q.box('inox#b8b3a5',x-.19,x-.058,y,y+.124,z-.045,z+.045,true);
  for(let i=0;i<6;i++) q.box('food#efe7d7',x-.18+i*.003,x-.069,y+.124,y+.147+.002*i,z-.024+i*.009,z-.021+i*.009,true);
}
/** Folded steel has a rolled edge where the hands rest. The long tangent
 * edges are shared so a highlight can run all the way round the fold. */
export function folded(p: Part, m: string, a: number, b: number, y: number, t: number, c: number, d: number, r: number) {
  const edge = (x: number, i: number): V3 => {
    const k = Math.floor(i / 4) % 4, theta = Math.PI * (k + (i % 4) / 3) / 2;
    return [x,(k < 2 ? t-r : y+r) + r*Math.sin(theta), (k===0 || k===3 ? d-r : c+r) + r*Math.cos(theta)];
  };
  p.curve(()=>{
    for(let i=0;i<16;i++) p.quad(m,edge(a,i),edge(b,i),edge(b,i+1),edge(a,i+1));
  });
  for(let i=1;i<15;i++){
    p.tri(m,edge(a,0),edge(a,i),edge(a,i+1));
    p.tri(m,edge(b,0),edge(b,i+1),edge(b,i));
  }
}
