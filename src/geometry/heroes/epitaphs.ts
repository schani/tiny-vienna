import * as THREE from 'three';
import { compose, engraved, type Hand } from '../inscription';

/** Slabs with writing cut into them: tombstones, memorial tablets, building inscriptions. */
export interface Epitaph {
  lines: string[];
  face?: Hand;
  edge?: [string, string, string, string];
  ring?: string;
  relief?: 'cut' | 'raised' | 'paint';
  gilded?: boolean;
  /** middle of the slab in the frame it is drawn in, facing +z */
  x: number;
  y: number;
  z: number;
  /** metres */
  w: number;
  h: number;
  stone: string;
  /** colour of the letters; without it they are only cut */
  ink?: string;
  /** what stands above the writing */
  over?: 'cross' | 'arms' | 'skull' | 'ihs' | 'wreath';
  /** round, oval or square field */
  shape?: 'oval' | 'arch';
  /** writing as on paper, from the left, large and small letters */
  italic?: boolean;
}
export interface Written extends Epitaph {
  at: THREE.Matrix4;
}

/** dots across one metre */
const STONE = 112;
type Ctx = CanvasRenderingContext2D;

/** draws twice, so that it looks cut into the stone: a lit lower edge, then the dark of the groove */
function cut(c: Ctx, dark: string, draw: () => void) {
  for (const [d, col] of [[1.6, 'rgba(255,250,238,.5)'], [0, dark]] as const) {
    c.save();
    c.translate(d * 0.7, d);
    c.fillStyle = c.strokeStyle = col;
    draw();
    c.restore();
  }
}
const ORNAMENT: Record<NonNullable<Epitaph['over']>, (c: Ctx, r: number) => void> = {
  cross(c, r) {
    c.fillRect(-r * 0.09, -r, r * 0.18, 2 * r);
    c.fillRect(-r * 0.5, -r * 0.55, r, r * 0.18);
  },
  arms(c, r) {
    c.lineWidth = r * 0.09;
    c.beginPath();
    c.moveTo(-r * 0.6, -r * 0.7);
    c.lineTo(r * 0.6, -r * 0.7);
    c.bezierCurveTo(r * 0.65, r * 0.4, r * 0.3, r * 0.75, 0, r);
    c.bezierCurveTo(-r * 0.3, r * 0.75, -r * 0.65, r * 0.4, -r * 0.6, -r * 0.7);
    c.stroke();
    // a chevron between three stars, and mantling on both sides
    c.beginPath();
    c.moveTo(-r * 0.55, r * 0.35);
    c.lineTo(0, -r * 0.2);
    c.lineTo(r * 0.55, r * 0.35);
    c.stroke();
    for (const [x, y] of [[-0.3, -0.35], [0.3, -0.35], [0, 0.45]]) {
      c.beginPath();
      for (let i = 0; i < 10; i++) c.lineTo((x + Math.sin(i * 0.628) * (i % 2 ? 0.07 : 0.17)) * r, (y - Math.cos(i * 0.628) * (i % 2 ? 0.07 : 0.17)) * r);
      c.fill();
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.arc(s * r * (0.95 + 0.12 * i), r * (-0.6 + i * 0.5), r * 0.26, s > 0 ? 2.6 : -1.4, s > 0 ? 7.4 : 3.6);
      c.stroke();
    }
  },
  skull(c, r) {
    c.beginPath();
    c.ellipse(0, -r * 0.2, r * 0.52, r * 0.56, 0, 0, 7);
    c.rect(-r * 0.27, r * 0.2, r * 0.54, r * 0.38);
    for (const s of [-1, 1]) c.ellipse(s * r * 0.21, -r * 0.1, r * 0.14, r * 0.16, 0, 0, 7);
    c.moveTo(0, r * 0.08);
    c.lineTo(r * 0.08, r * 0.26);
    c.lineTo(-r * 0.08, r * 0.26);
    c.fill('evenodd');
    c.lineWidth = r * 0.13;
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(-s * r * 0.95, r * 0.45);
      c.lineTo(s * r * 0.95, r * 0.95);
      c.stroke();
    }
  },
  ihs(c, r) {
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `700 ${r}px "Times New Roman", Georgia, serif`;
    c.fillText('IHS', 0, 0.1 * r);
    c.fillRect(-r * 0.03, -r * 0.8, r * 0.06, r * 0.5);
    c.fillRect(-r * 0.15, -r * 0.65, r * 0.3, r * 0.06);
    c.lineWidth = r * 0.05;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283;
      c.beginPath();
      c.moveTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
      c.lineTo(Math.cos(a) * r * (i % 2 ? 1.12 : 1.24), Math.sin(a) * r * (i % 2 ? 1.12 : 1.24));
      c.stroke();
    }
  },
  wreath(c, r) {
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * 6.283;
      c.beginPath();
      c.ellipse(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, r * 0.2, r * 0.07, a + 1.9, 0, 7);
      c.fill();
    }
  },
};

function draw(c: Ctx, e: Epitaph, w: number, h: number, seed: number) {
  c.fillStyle = e.stone;
  c.fillRect(0, 0, w, h);
  // clouds, veins and pits of old stone, darker towards the foot
  let n = seed * 7919 + 13;
  const rnd = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < (w * h) / 900; i++) {
    const r = 2 + rnd() * rnd() * 40;
    c.fillStyle = rnd() < 0.5 ? 'rgba(255,248,232,.035)' : 'rgba(30,24,16,.04)';
    c.beginPath();
    c.ellipse(rnd() * w, rnd() * h, r, r * (0.4 + rnd()), rnd() * 3, 0, 7);
    c.fill();
  }
  for (let i = 0; i < (w * h) / 500; i++) {
    c.fillStyle = rnd() < 0.6 ? 'rgba(20,14,8,.16)' : 'rgba(255,250,240,.14)';
    c.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 1.6, 1 + rnd() * 1.6);
  }
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(40,34,24,.2)');
  g.addColorStop(0.2, 'rgba(40,34,24,0)');
  g.addColorStop(0.75, 'rgba(40,34,24,0)');
  g.addColorStop(1, 'rgba(40,34,24,.3)');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);

  const ink = e.ink ?? 'rgba(24,18,12,.78)';
  const pad = e.shape === 'oval' ? 0.17 : 0.07;
  let y = h * pad;
  if (!e.shape) cut(c, 'rgba(24,18,12,.45)', () => {
    c.lineWidth = 2;
    c.strokeRect(w * 0.035, h * 0.02 + w * 0.015, w * 0.93, h * 0.96 - w * 0.03);
  });
  if (e.over) {
    const r = Math.min(w * 0.17, h * 0.1);
    cut(c, ink, () => {
      c.translate(w / 2, y + r * 1.15);
      ORNAMENT[e.over!](c, r);
    });
    y += r * 2.5;
  }
}

/** All the letters in one draw, using the same sheet across landmarks. */
export function lettering(list: Written[]) {
  const pos: number[] = [], nor: number[] = [], uv: number[] = [], col: number[] = [], chisel: number[] = [], index: number[] = [];
  const v = new THREE.Vector3(), n = new THREE.Vector3();
  for (const e of list) {
    const {w,h} = e;
    n.set(0,0,1).transformDirection(e.at);
    const flip = e.at.determinant() < 0 ? -1 : 1;
    const ink = new THREE.Color(e.ink?.replace(/rgba\(([^)]+),[^,]+\)/,'rgb($1)') ?? '#392c21');
    const gilded = e.gilded ?? (ink.r > .45 && ink.b < ink.r * .48);
    const face = e.face ?? (e.italic ? 'italic' : /[a-z]/.test(e.lines.join('')) ? 'old' : 'roman');
    const line = (text: string, width: number, height: number, x: number, y: number, angle = 0, ring = false) => {
      compose(text, face, width, height, g => {
        // Invert arc length on the ellipse with small midpoint steps.
        let cx = x, cy = y, a = angle, along = g.x;
        if (ring) {
          const rx = w/2 - band, ry = h/2 - band;
          const speed = (t: number) => Math.hypot(rx*Math.cos(t), ry*Math.sin(t));
          let t = 0;
          for (let i=0; i<48; ++i) t += along/48 / speed(t + along/96 / speed(t));
          cx = rx*Math.sin(t);
          cy = ry*Math.cos(t);
          a = Math.atan2(-ry*Math.sin(t),rx*Math.cos(t));
          along = 0;
        }
        const c = Math.cos(a), s = Math.sin(a), start = pos.length/3;
        for (const [i,j] of [[0,0],[1,0],[1,1],[0,1]]) {
          const u = along+(i-.5)*g.w*g.size, b = g.y+(j-.5)*g.h*g.size;
          v.set(e.x+flip*(cx+c*u-s*b), e.y+cy+s*u+c*b, e.z+.022).applyMatrix4(e.at);
          pos.push(v.x,v.y,v.z);
          nor.push(n.x,n.y,n.z);
          uv.push(g.u+i*g.w,g.v+j*g.h);
          col.push(ink.r,ink.g,ink.b);
          chisel.push(e.relief === 'paint' ? 0 : e.relief === 'raised' ? 1 : -1, +gilded, .0003/g.size);
        }
        index.push(start,start+1,start+2,start,start+2,start+3);
      });
    };
    const band = Math.min(w,h)*.09;
    e.edge?.forEach((text,i) => line(text,(i%2?h:w)-3*band,band,[0,w/2-band,0,band-w/2][i],[h/2-band,0,band-h/2,0][i],-i*Math.PI/2));
    if (e.ring) {
      const rx = w/2-band, ry = h/2-band;
      line(e.ring,.96*Math.PI*(3*(rx+ry)-Math.sqrt((3*rx+ry)*(rx+3*ry))),band,0,0,0,true);
    }
    const inset = e.ring || e.edge ? band*1.75 : 0;
    const pad = e.shape === 'oval' ? .17 : .07;
    const top = h*pad+inset+(e.over ? Math.min(w*.17,h*.1)*2.5 : 0);
    const pitch = (h*(1-pad)-inset-top)/Math.max(1,e.lines.length);
    e.lines.forEach((text,i) => {
      const at = top+(i+.5)*pitch;
      const width = e.shape === 'oval' ? .92*Math.sqrt(1-(2*at/h-1)**2) : e.shape === 'arch' && at < w/2 ? .88*Math.sqrt(1-(1-2*at/w)**2) : .87;
      line(text,width*(w-2*inset), pitch*.84,0,h/2-at);
    });
  }
  const g = new THREE.BufferGeometry().setIndex(index);
  for (const [name, data, size] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3],['aChisel',chisel,3]] as const)
    g.setAttribute(name,new THREE.Float32BufferAttribute(data,size));
  const mat = engraved(new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
  const mesh = new THREE.Mesh(g,mat);
  mesh.name = 'cut letters';
  mesh.receiveShadow = true;
  return mesh;
}

/** All slabs of a landmark share one drawing and make one mesh. */
export function writing(list: Written[]): THREE.Mesh[] {
  const size = list.map((e) => [Math.ceil(e.w * STONE), Math.ceil(e.h * STONE)]);
  // shelves of slabs, tallest first
  const W = 2048, spots: Array<[number, number]> = [];
  let [x, y, row] = [0, 0, 0];
  for (const i of size.map((_, i) => i).sort((a, b) => size[b][1] - size[a][1])) {
    const [w, h] = size[i];
    if (x + w > W) [x, y, row] = [0, y + row + 4, 0];
    spots[i] = [x, y];
    x += w + 4;
    row = Math.max(row, h);
  }
  const wide = y === 0 ? Math.min(W, Math.ceil(x / 4) * 4) : W, high = Math.ceil((y + row) / 4) * 4;
  const canvas = document.createElement('canvas');
  canvas.width = wide;
  canvas.height = high;
  const c = canvas.getContext('2d')! as Ctx;
  const [pos, nor, uv] = [[], [], []] as number[][];
  const v = new THREE.Vector3(), way = new THREE.Vector3();
  list.forEach((e, i) => {
    const [px, py] = spots[i], [w, h] = size[i];
    c.save();
    c.translate(px, py);
    c.beginPath();
    c.rect(0, 0, w, h);
    c.clip();
    draw(c, e, w, h, i + 1);
    c.restore();
    way.set(0, 0, 1).transformDirection(e.at);
    const flip = e.at.determinant() < 0 ? -1 : 1;
    const n = e.shape ? 40 : 4;
    const rim = Array.from({ length: n }, (_, k): [number, number] => {
      if (e.shape === 'oval') return [0.5 + 0.5 * Math.cos((k / n) * 2 * Math.PI), 0.5 + 0.5 * Math.sin((k / n) * 2 * Math.PI)];
      if (e.shape === 'arch') {
        if (k < 2) return [k, 0];
        const a = ((k - 2) / (n - 3)) * Math.PI;
        return [0.5 + 0.5 * Math.cos(a), 1 - (e.w / 2 / e.h) * (1 - Math.sin(a))];
      }
      return [[0, 0], [1, 0], [1, 1], [0, 1]][k] as [number, number];
    });
    for (let k = 1; k + 1 < n; k++) for (const [a, b] of flip > 0 ? [rim[0], rim[k], rim[k + 1]] : [rim[0], rim[k + 1], rim[k]]) {
      v.set(e.x + (a - 0.5) * e.w, e.y + (b - 0.5) * e.h, e.z + 0.022).applyMatrix4(e.at);
      pos.push(v.x, v.y, v.z);
      nor.push(way.x, way.y, way.z);
      // writing in a mirrored frame is still read from left to right
      uv.push((px + (flip > 0 ? a : 1 - a) * w) / wide, 1 - (py + (1 - b) * h) / high);
    }
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map, roughness: 0.75 }));
  mesh.name = 'inscriptions';
  mesh.receiveShadow = true;
  const letters = lettering(list);
  return letters.geometry.index?.count ? [mesh,letters] : [mesh];
}
