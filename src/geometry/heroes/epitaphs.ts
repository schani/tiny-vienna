import * as THREE from 'three';
import { note } from '../../render/recipes';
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

type Ctx = CanvasRenderingContext2D;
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
    for (const [x, y] of [
      [-0.3, -0.35],
      [0.3, -0.35],
      [0, 0.45],
    ]) {
      c.beginPath();
      for (let i = 0; i < 10; i++)
        c.lineTo((x + Math.sin(i * 0.628) * (i % 2 ? 0.07 : 0.17)) * r, (y - Math.cos(i * 0.628) * (i % 2 ? 0.07 : 0.17)) * r);
      c.fill();
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++) {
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

const seals = Object.keys(ORNAMENT) as NonNullable<Epitaph['over']>[];
function emblems() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256 * seals.length;
  const c = canvas.getContext('2d')!;
  seals.forEach((tag, i) => {
    c.save();
    c.translate(128, i * 256 + 128);
    c.fillStyle = c.strokeStyle = '#fff';
    ORNAMENT[tag](c, 88);
    c.restore();
  });
  const map = new THREE.CanvasTexture(canvas);
  map.anisotropy = 4;
  return map;
}

/** The same grain as the rest of the city's stonework. Coordinates in metres
 * for the bedding and pits, local distance from the rim for water and soot. */
export function tabletStone(m: THREE.MeshStandardMaterial) {
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'attribute vec4 aTablet; varying vec4 vTablet; varying vec2 vPanel;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvTablet=aTablet; vPanel=uv;');
    shader.fragmentShader =
      'varying vec4 vTablet; varying vec2 vPanel;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
        vec2 frame = abs(vTablet.xy), at = vPanel*frame;
        vec2 stone = at + vTablet.w*vec2(.371,.693);
        vec4 bed = texture2D(gGrain, stone*vec2(.29,.67));
        vec4 vein = texture2D(gGrain, stone*vec2(.83,1.5)+.048*bed.ba);
        vec4 sand = texture2D(gGrain, stone*2.63);
        float pit = smoothstep(.78,.985,sand.g)*smoothstep(.24,.67,vein.r);
        float foot = (1.-smoothstep(0.,.22,vPanel.y))*(.34+.22*bed.r);
        float drip = (1.-smoothstep(0.,.12,1.-vPanel.y))*(.09+.22*vein.r);
        float marble = 1. + .26*(bed.r-.5)+.22*(vein.r-.5)+.15*(sand.g-.5)-.32*pit;
        diffuseColor.rgb *= marble * (1.-foot-drip);
        vec2 margin = (min(vPanel,1.-vPanel)-vec2(.035,.02))*frame - vec2(0.,.015*frame.x);
        float rim = min(margin.x,margin.y), aa=max(.0001,fwidth(rim));
        float fillet = vTablet.x > 0. ? 1.-smoothstep(.0018-aa,.0025+aa,abs(rim)) : 0.;
        diffuseColor.rgb *= 1.-fillet*.53;
        #ifdef USE_MAP
          float r = min(frame.x*.17,frame.y*.1);
          vec2 local = (at-vec2(.5*frame.x,frame.y*(vTablet.y<0.?.83:.93)-r*1.15))/(r*256./88.);
          vec2 seal = vec2(.5+local.x,1.-(vTablet.z-.5-local.y)/${seals.length}.);
          float emblem = texture2D(map,seal).a;
          if(vTablet.z>0. && max(abs(local.x),abs(local.y))<.5) diffuseColor.rgb *= 1.-.82*emblem;
        #endif
      `,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
        vec2 edge = vec2(dFdx(rim),dFdy(rim)) / aa;
        vec2 slope = (sand.ba-.5)*(.12+.55*pit) + (bed.ba-.5)*.065;
        slope += .6 * edge * fillet * (2. * smoothstep(-.0006,.0006,rim) - 1.);
        normal = normalize(normal + vec3(slope,0.));
      `,
        );
  };
  m.customProgramCacheKey = () => 'tabletStone';
  note(m, 'tabletStone');
  return m;
}

/** All the letters in one draw, using the same sheet across landmarks. */
export function lettering(list: Written[]) {
  const pos: number[] = [],
    nor: number[] = [],
    uv: number[] = [],
    col: number[] = [],
    chisel: number[] = [],
    cell: number[] = [],
    index: number[] = [];
  const v = new THREE.Vector3(),
    n = new THREE.Vector3();
  for (const e of list) {
    const { w, h } = e;
    n.set(0, 0, 1).transformDirection(e.at);
    const flip = e.at.determinant() < 0 ? -1 : 1;
    const ink = new THREE.Color(e.ink?.replace(/rgba\(([^)]+),[^,]+\)/, 'rgb($1)') ?? '#392c21');
    const gilded = e.gilded ?? (ink.r > 0.45 && ink.b < ink.r * 0.48);
    const face = e.face ?? (e.italic ? 'italic' : /[a-z]/.test(e.lines.join('')) ? 'old' : 'roman');
    const line = (text: string, width: number, height: number, x: number, y: number, angle = 0, ring = false) => {
      compose(text, face, width, height, (g) => {
        // Invert arc length on the ellipse with small midpoint steps.
        let cx = x,
          cy = y,
          a = angle,
          along = g.x;
        if (ring) {
          const rx = w / 2 - band,
            ry = h / 2 - band;
          const speed = (t: number) => Math.hypot(rx * Math.cos(t), ry * Math.sin(t));
          let t = 0;
          for (let i = 0; i < 48; ++i) t += along / 48 / speed(t + along / 96 / speed(t));
          cx = rx * Math.sin(t);
          cy = ry * Math.cos(t);
          a = Math.atan2(-ry * Math.sin(t), rx * Math.cos(t));
          along = 0;
        }
        const c = Math.cos(a),
          s = Math.sin(a),
          start = pos.length / 3;
        for (const [i, j] of [
          [0, 0],
          [1, 0],
          [1, 1],
          [0, 1],
        ]) {
          const u = along + (i - 0.5) * g.w * g.size,
            b = g.y + (j - 0.5) * g.h * g.size;
          v.set(e.x + flip * (cx + c * u - s * b), e.y + cy + s * u + c * b, e.z + 0.022).applyMatrix4(e.at);
          pos.push(v.x, v.y, v.z);
          nor.push(n.x, n.y, n.z);
          uv.push(g.u + i * g.w, g.v + j * g.h);
          col.push(ink.r, ink.g, ink.b);
          cell.push(g.u,g.v,g.mip);
          // Cast sign letters also stain the enamel just below their feet.
          chisel.push(face === 'cast' ? 2 : e.relief === 'paint' ? 0 : e.relief === 'raised' ? 1 : -1, +gilded, 0.0003 / g.size);
        }
        index.push(start, start + 1, start + 2, start, start + 2, start + 3);
      });
    };
    const band = Math.min(w, h) * 0.09;
    if (e.over === 'ihs') {
      const r = Math.min(w * 0.17, h * 0.1);
      line('IHS', r * 1.65, r, 0, h * (e.shape === 'oval' ? 0.33 : 0.43) - r * 1.25);
    }
    e.edge?.forEach((text, i) =>
      line(
        text,
        (i % 2 ? h : w) - 3 * band,
        band,
        [0, w / 2 - band, 0, band - w / 2][i],
        [h / 2 - band, 0, band - h / 2, 0][i],
        (-i * Math.PI) / 2,
      ),
    );
    if (e.ring) {
      const rx = w / 2 - band,
        ry = h / 2 - band;
      line(e.ring, 0.96 * Math.PI * (3 * (rx + ry) - Math.sqrt((3 * rx + ry) * (rx + 3 * ry))), band, 0, 0, 0, true);
    }
    const inset = e.ring || e.edge ? band * 1.75 : 0;
    const pad = e.shape === 'oval' ? 0.17 : 0.07;
    const top = h * pad + inset + (e.over ? Math.min(w * 0.17, h * 0.1) * 2.5 : 0);
    const pitch = (h * (1 - pad) - inset - top) / Math.max(1, e.lines.length);
    e.lines.forEach((text, i) => {
      const at = top + (i + 0.5) * pitch;
      const width =
        e.shape === 'oval'
          ? 0.92 * Math.sqrt(1 - ((2 * at) / h - 1) ** 2)
          : e.shape === 'arch' && at < w / 2
            ? 0.88 * Math.sqrt(1 - (1 - (2 * at) / w) ** 2)
            : 0.87;
      line(text, width * (w - 2 * inset), pitch * 0.84, 0, h / 2 - at);
    });
  }
  const g = new THREE.BufferGeometry().setIndex(index);
  for (const [name, data, size] of [
    ['position', pos, 3],
    ['normal', nor, 3],
    ['uv', uv, 2],
    ['color', col, 3],
    ['aChisel', chisel, 3],
    ['aCell', cell, 3],
  ] as const)
    g.setAttribute(name, new THREE.Float32BufferAttribute(data, size));
  const mat = engraved(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2,
    }),
  );
  const mesh = new THREE.Mesh(g, mat);
  mesh.name = 'cut letters';
  mesh.receiveShadow = true;
  return mesh;
}

/** One stone mesh and one lettering mesh per landmark. */
export function writing(list: Written[]): THREE.Mesh[] {
  const colors: number[] = [],
    tablet: number[] = [];
  const [pos, nor, uv] = [[], [], []] as number[][];
  const v = new THREE.Vector3(),
    way = new THREE.Vector3();
  list.forEach((e, i) => {
    const color = new THREE.Color(e.stone);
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
      return [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ][k] as [number, number];
    });
    for (let k = 1; k + 1 < n; k++)
      for (const [a, b] of flip > 0 ? [rim[0], rim[k], rim[k + 1]] : [rim[0], rim[k + 1], rim[k]]) {
        v.set(e.x + (a - 0.5) * e.w, e.y + (b - 0.5) * e.h, e.z + 0.022).applyMatrix4(e.at);
        pos.push(v.x, v.y, v.z);
        nor.push(way.x, way.y, way.z);
        // writing in a mirrored frame is still read from left to right
        uv.push(flip > 0 ? a : 1 - a, b);
        colors.push(color.r, color.g, color.b);
        tablet.push(e.shape ? -e.w : e.w, e.shape === 'oval' ? -e.h : e.h, e.over ? seals.indexOf(e.over) + 1 : 0, i + 1);
      }
  });
  const map = list.some((e) => e.over) ? emblems() : null;
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setAttribute('aTablet', new THREE.Float32BufferAttribute(tablet, 4));
  const mesh = new THREE.Mesh(g, tabletStone(new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.75 })));
  mesh.name = 'inscriptions';
  mesh.receiveShadow = true;
  const letters = lettering(list);
  return letters.geometry.index?.count ? [mesh, letters] : [mesh];
}
