import * as THREE from 'three';
import { drawn } from './hofburgSkins';
import { Part, partMaterials, partMeshes, type Tint } from './neueBurg';

/**
 * Schweizertor, 1552: front toward In der Burg. Measured in reference/streets/hofburg-fronts/schweizertor-1.jpg, scaled by the
 * outline of the city map. The gilded reliefs and the arms are the work `schweizertor`.
 */
const WALL = -0.7;
const SPRING = 2.84;
const ARCH = 1.53;
const COLUMN = 2.33;

const TEXT = [['FERDINAN', 'GERMAN', 'BOEM ZC', 'HISP ARC', 'DVX BVR', 'ANNO'], ['DVS ROM', 'HVNGAR', 'REX INFA', 'HI AVSTR', 'GVND ZC', 'M D LII']];

/** both inscriptions side by side, their initials taller */
const inscription = () => drawn(1024, 512, (c) => {
  c.fillStyle = '#8f3a2c';
  c.fillRect(0, 0, 1024, 512);
  c.fillStyle = '#dcb254';
  c.textBaseline = 'alphabetic';
  TEXT.forEach((lines, side) => lines.forEach((line, i) => {
    const y = 74 + i * 80;
    const parts = line.split(' ').map((w) => (/^(DVS|ZC|HI|M|D)$/.test(w) ? [w === 'ZC' || w === 'DVS' ? '' : w, w === 'ZC' || w === 'DVS' ? w : ''] : [w[0], w.slice(1)]));
    const run = (draw: boolean, from: number) => {
      let x = from;
      parts.forEach((p, k) => {
        if (k) x += 20;
        p.forEach((t, e) => {
          c.font = `${e ? 50 : 64}px "Times New Roman", serif`;
          for (const ch of t) {
            if (draw) c.fillText(ch, x, y);
            x += c.measureText(ch).width + 6;
          }
        });
      });
      return x - from;
    };
    run(true, side * 512 + (512 - run(false, 0)) / 2);
  }));
});

/** what shows through the arch: walls of the passage, its painted ceiling in the dark, the far arch and the Schweizerhof */
const view = () => drawn(512, 760, (c) => {
  const g = c.createLinearGradient(0, 0, 0, 760);
  g.addColorStop(0, '#1d1b1b');
  g.addColorStop(0.2, '#3a3836');
  g.addColorStop(0.24, '#a7a8a5');
  g.addColorStop(1, '#8f908d');
  c.fillStyle = g;
  c.fillRect(0, 0, 512, 760);
  const floor = c.createLinearGradient(0, 560, 0, 760);
  floor.addColorStop(0, '#8b8983');
  floor.addColorStop(1, '#5f5e5b');
  c.fillStyle = floor;
  c.beginPath();
  c.moveTo(108, 560);
  c.lineTo(404, 560);
  c.lineTo(512, 760);
  c.lineTo(0, 760);
  c.fill();
  // far arch: dark rim, yellow court, its paving
  const arch = (r: number, foot: number) => {
    c.beginPath();
    c.moveTo(256 - r, foot);
    c.lineTo(256 - r, 300);
    c.arc(256, 300, r, Math.PI, 0);
    c.lineTo(256 + r, foot);
    c.closePath();
  };
  c.fillStyle = '#2c2827';
  arch(156, 566);
  c.fill();
  c.save();
  arch(138, 566);
  c.clip();
  c.fillStyle = '#dccb93';
  c.fillRect(0, 100, 512, 400);
  c.fillStyle = '#c9bb98';
  for (const x of [150, 330]) c.fillRect(x, 150, 34, 320);
  for (const x of [214, 372]) for (const [y, h] of [[215, 80], [380, 66]]) {
    c.fillStyle = '#c3b48f';
    c.fillRect(x - 10, y - 10, 68, h + 20);
    c.fillStyle = '#f1eee6';
    c.fillRect(x, y, 48, h);
    c.fillStyle = '#59636a';
    for (const u of [0, 1]) for (const v of [0, 1]) c.fillRect(x + 4 + u * 22, y + 4 + (v * h) / 2, 18, h / 2 - 8);
  }
  c.fillStyle = '#9a958a';
  c.fillRect(0, 470, 512, 100);
  c.restore();
});

/** triglyph running into the bracket that carries the cornice */
function bracket(p: Part, x: number) {
  p.box('gateRed', x - 0.22, x + 0.22, 5.42, 6.02, 0, 0.36);
  for (const u of [-0.15, 0, 0.15]) p.box('gateRed', x + u - 0.045, x + u + 0.045, 5.46, 5.96, 0.3, 0.4);
  p.cheek('gateRed', x, 0.5, [[0, 6], [0.38, 6], [0.46, 6.1], [0.62, 6.18], [0.74, 6.2], [0.74, 6.3], [0, 6.3]]);
  // drops under the band
  for (let i = 0; i < 6; i++) p.prism('gold', [[x - 0.2 + i * 0.08 - 0.035, 5.28], [x - 0.2 + i * 0.08 + 0.035, 5.28], [x - 0.2 + i * 0.08, 5.34]], 0.28, 0.37);
}

/** strap ornament beside the inscription, `s` is its side */
function strap(p: Part, x: number, s: number) {
  p.box('gateDark', x - 0.16, x + 0.16, 6.95, 8.78, WALL, 0.02);
  const curl = (y: number, r: number, a0: number, a1: number, e = s) => p.arc('gold', x + e * 0.02, y, r - 0.035, r, 0.02, 0.07, a0, a1, 20);
  for (const [y, r] of [[8.16, 0.13], [7.52, 0.13]]) {
    curl(y, r, 0, Math.PI * 2);
    p.arc('gold', x + s * 0.02, y, 0, 0.055, 0.02, 0.09, 0, Math.PI * 2, 12);
  }
  for (const y of [7.68, 7.78, 7.88, 7.98]) p.box('gold', x - 0.13, x + 0.13, y, y + 0.035, 0.02, 0.06);
  for (const e of [-1, 1]) {
    p.limb('gold', [x + e * 0.12, 8.76, 0.03], [x + e * 0.05, 8.3, 0.03], 0.02, 0.03);
    p.limb('gold', [x + e * 0.12, 6.97, 0.03], [x + e * 0.05, 7.4, 0.03], 0.02, 0.03);
  }
}

export function buildSchweizertor(buildingIdx: number): THREE.Group {
  const g = new THREE.Group();
  g.name = 'hofburg-schweizertor';
  g.position.set(-334.3, 0, -105.1);
  g.rotation.y = Math.atan2(-0.7, -0.714);
  const p = new Part();
  const outer = ARCH + 0.27;

  // wall of the arch, its dark frame, the piers
  p.arched('gateRed', -COLUMN, COLUMN, 0.2, 4.75, 0, outer - 0.02, SPRING, WALL, -0.06, 32);
  p.arc('gateDark', 0, SPRING, ARCH, outer, WALL, 0, 0, Math.PI, 40);
  for (const s of [-1, 1]) {
    const c = (s * (ARCH + outer)) / 2;
    p.box('gateDark', c - 0.135, c + 0.135, 0.2, SPRING, WALL, 0);
    p.box('gateDark', c - 0.17, c + 0.16, SPRING - 0.17, SPRING, WALL, 0.05);
    // rounded guard stone
    p.ball('sandLight', [s * (ARCH - 0.02), 0.2, 0], [0.26, 0.2, 0.34], 16);
    const x = s * COLUMN;
    p.box('gateRed', x - 0.51, x + 0.51, 0.2, 4.75, WALL, -0.02);
    p.box('sandLight', x - 0.56, x + 0.52, 0.2, 0.32, WALL, 0.58);
    p.box('gateRed', x - 0.45, x + 0.45, 0.32, 1.17, WALL, 0.5);
    p.box('gateRed', x - 0.34, x + 0.34, 0.42, 1.06, 0.5, 0.53);
    p.box('gateDark', x - 0.52, x + 0.52, 1.17, 1.4, WALL, 0.56);
    p.lathe('gateDark', [[0.41, 1.4], [0.43, 1.46], [0.41, 1.51], [0.34, 1.53], [0.35, 1.56], [0.36, 1.6], [0.27, 1.63]], x, 0.1, 32);
    p.lathe('gateRed', [[0.265, 1.63], [0.262, 2.6], [0.25, 3.7], [0.235, 4.76]], x, 0.1, 32);
    for (const [a, b] of [[2.04, 2.27], [2.69, 2.93], [3.37, 3.61], [4.07, 4.3]]) {
      p.box('gateDark', x - 0.52, x + 0.52, a, b, WALL, 0);
      p.lathe('gateDark', [[0.262, a], [0.285, a + 0.012], [0.282, b - 0.012], [0.25, b]], x, 0.1, 32);
    }
    p.lathe('gold', [[0.235, 4.76], [0.262, 4.775], [0.262, 4.79], [0.24, 4.8], [0.24, 4.88], [0.27, 4.89], [0.27, 4.915]], x, 0.1, 32);
    p.lathe('gateRed', [[0.25, 4.91], [0.3, 4.95], [0.33, 4.99]], x, 0.1, 32);
    p.box('gateDark', x - 0.36, x + 0.36, 4.98, 5.08, WALL, 0.46);
    // bronze ball in its round recess
    p.arc('gateRed', s * 1.49, 4.4, 0.15, 0.185, -0.06, -0.03, 0, Math.PI * 2, 28);
    p.arc('gateDark', s * 1.49, 4.4, 0, 0.15, -0.06, -0.055, 0, Math.PI * 2, 28);
    p.ball('verdigris', [s * 1.49, 4.4, -0.05], 0.135, 20);
  }

  // entablature; the brackets carry a far projecting cornice under copper
  const W = 2.83;
  p.box('gateDark', -W, W, 4.75, 5.36, WALL, 0.12);
  p.box('gateDark', -W, W, 5.08, 5.22, WALL, 0.24);
  p.box('gateDark', -W, W, 5.22, 5.36, WALL, 0.28);
  p.box('gateDark', -W - 0.05, W + 0.05, 5.36, 5.42, WALL, 0.38);
  p.box('gateDark', -W + 0.03, W - 0.03, 5.42, 6.3, WALL, 0.2);
  for (let i = 0; i < 6; i++) bracket(p, (i - 2.5) * 0.945);
  const step = (d: number, y0: number, y1: number, z: number, m: Tint = 'gateDark') => p.box(m, -W - d, W + d, y0, y1, WALL, z);
  step(0.25, 6.3, 6.4, 0.76);
  step(0.33, 6.4, 6.62, 0.84);
  step(0.42, 6.62, 6.7, 0.94);
  step(0.5, 6.7, 6.735, 1.02, 'gateRoof');
  p.quad('gateRoof', [-W - 0.5, 6.735, 1.02], [W + 0.5, 6.735, 1.02], [W + 0.1, 6.93, 0], [-W - 0.1, 6.93, 0]);
  for (let i = -2; i <= 2; i++) {
    // gilded rosettes in the soffit
    p.lathe('gold', [[0, 6.25], [0.07, 6.26], [0.085, 6.29]], i * 0.945, 0.56, 16);
  }

  // inscriptions in gilded frames, straps at both ends
  p.box('gateDark', -2.68, 2.68, 6.85, 8.82, WALL, -0.04);
  p.box('gold', -2.68, 2.68, 6.9, 6.95, WALL, 0.05);
  for (const s of [-1, 1]) {
    const c = s * 1.5;
    for (const [w, h, z] of [[0.86, 0.92, 0], [0.8, 0.86, 0.05]]) {
      p.box('gold', c - w, c + w, 7.87 + h - 0.06, 7.87 + h, -0.04, z);
      p.box('gold', c - w, c + w, 7.87 - h, 7.87 - h + 0.06, -0.04, z);
      for (const e of [-1, 1]) p.box('gold', c + e * (w - 0.03) - 0.03, c + e * (w - 0.03) + 0.03, 7.87 - h, 7.87 + h, -0.04, z);
    }
    strap(p, s * 2.52, s);
  }
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [0.5, 3.02] : [-3.02, -0.5];
    p.box('gateRoof', a, b, 8.84, 8.87, WALL, 0.5, true);
    p.quad('gateRoof', [a, 8.87, 0.5], [b, 8.87, 0.5], [b, 9.02, WALL], [a, 9.02, WALL]);
    p.box('gateDark', Math.min(s * 0.5, s * 2.9), Math.max(s * 0.5, s * 2.9), 8.76, 8.84, WALL, 0.36);
  }
  // hood over the crown
  p.arc('gateRoof', 0, 8.62, 0.56, 0.6, WALL, 0.42, 0.25, Math.PI - 0.25, 24);
  p.arc('gateRoof', 0, 9.2, 0, 0.14, WALL, 0.3, 0, Math.PI, 16);

  g.add(...partMeshes(p, partMaterials(), buildingIdx));

  const plane = (map: THREE.Texture, geo: THREE.BufferGeometry, extra: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map, roughness: 0.8, ...extra }));
    m.receiveShadow = true;
    g.add(m);
  };
  const letters = inscription();
  for (const s of [0, 1]) {
    const geo = new THREE.PlaneGeometry(1.6, 1.72).translate(s ? 1.5 : -1.5, 7.87, 0.005);
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + s) / 2);
    plane(letters, geo);
  }
  const top = SPRING + ARCH;
  const hole = new THREE.Shape();
  hole.moveTo(-ARCH, 0.2);
  hole.lineTo(ARCH, 0.2);
  hole.absarc(0, SPRING, ARCH, 0, Math.PI, false);
  const geo = new THREE.ShapeGeometry(hole, 24).translate(0, 0, WALL + 0.3);
  const [at, uv] = [geo.getAttribute('position'), geo.getAttribute('uv')];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, at.getX(i) / ARCH / 2 + 0.5, (at.getY(i) - 0.2) / (top - 0.2));
  const map = view();
  plane(map, geo, { emissive: new THREE.Color('#ffffff'), emissiveMap: map, emissiveIntensity: 0.1 });
  return g;
}
