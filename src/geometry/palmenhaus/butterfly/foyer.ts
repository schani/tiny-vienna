import * as THREE from 'three';
import type { Shapes } from './shapes';
import type { Context } from '../types';

/** Price board from schmetterlinghaus.at/en-gb/prices. The cabinet, till
 * and proportions of the small shop are estimates within the pavilion. */
export async function foyer(s: Shapes, ctx: Context) {
  const walnut = 0x624533,
    patina = 0x504b38;
  // Wall behind the counter screens the service strip.
  s.box([-73.3, 3.4, -5.15], [8.17, 6.58, 0.19], 0xcebfaa);
  s.box([-73.3, 0.47, -5], [8.17, 0.65, 0.15], walnut);
  for (const x of [-76.36, -75.01, -73.66, -72.31, -70.96]) {
    s.box([x, 1.45, -5], [0.086, 2.59, 0.14], walnut);
    s.box([x, 2.78, -4.98], [0.2, 0.1, 0.26], patina);
  }
  s.box([-73.3, 2.9, -4.93], [8.18, 0.19, 0.29], walnut);
  s.box([-74.73, 1.92, -4.86], [2.15, 1.42, 0.14], 0x614832);
  // A rail guides visitors through the open insect curtain.
  for (const z of [-3.38, -0.82]) s.box([-69.36, 2.12, z], [0.12, 2.45, 0.085], patina);
  s.box([-69.36, 3.34, -2.1], [0.12, 0.09, 2.64], patina);
  for (const side of [-1, 1])
    for (let j = 0; j < 7; j++) {
      const z = -2.1 + side * (1.23 - j * 0.046);
      s.log([-69.35, 3.31, z], [-69.54 + s.random() * 0.14, 0.93, z + 0.02 * s.random()], 0.025, 0x493b28, 0.73 + s.random() * 0.48);
    }
  for (let j = 0; j < 6; j++) {
    s.box([-75.92 + 0.48 * j, 0.64, -3.087], [0.428, 0.74, 0.043], 0x875940, 0, 0.83 + s.random() * 0.22);
    s.box([-75.92 + 0.48 * j, 0.64, -3.056], [0.37, 0.684, 0.022], walnut);
  }
  // Books and postcard stands have solid covers and visible page blocks.
  for (let j = 0; j < 2; j++) {
    s.box([-76.13, 1.246, -0.12 - j * 3.2], [0.56, 1.64, 0.065], walnut);
    s.box([-76.32, 1.246, -0.83 - j * 1.58], [0.075, 1.64, 1.63], walnut);
  }
  for (let j = 0; j < 4; j++) {
    const x = -75.68 + 0.125 * j;
    s.box([x, 1.21 + j * 0.016, -3.32], [0.184, 0.016, 0.26], 0xe9dbbd, -0.14);
    s.box([x, 1.222 + j * 0.016, -3.32], [0.19, 0.008, 0.27], 0x53704f, -0.14);
  }
  s.log([-74.06, 1.21, -3.44], [-74.06, 1.41, -3.44], 0.024, patina);
  s.box([-74.06, 1.44, -3.44], [0.116, 0.15, 0.075], 0x343d37);
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 3; j++) s.box([-74.09 + k * 0.03, 1.405 + j * 0.028, -3.396], [0.021, 0.017, 0.01], 0xada99c);
  const shades = new THREE.MeshStandardMaterial({ color: 0xe6cea2, emissive: 0xffce83, emissiveIntensity: 0.28 });
  s.root.userData.shades = shades;
  const glass = new THREE.SphereGeometry(0.156, 12, 8);
  for (const x of [-75.04, -73.06, -71.08]) {
    s.log([x, 3.16, -2.08], [x, 6.77, -2.08], 0.012, patina);
    s.log([x, 3.08, -2.08], [x, 3.2, -2.08], 0.052, walnut);
    const globe = new THREE.Mesh(glass, shades);
    globe.position.set(x, 2.97, -2.08);
    s.root.add(globe);
  }
  // The dark slatted benches facing the plants along the glass (tour 5).
  for (const x of [-61, -52, -49.95, -40.8]) {
    for (const side of [-0.69, 0.69]) {
      s.log([x + side, 0.88, 1.31], [x + side, 1.38, 1.31], 0.03, patina);
      s.log([x + side, 0.88, 1.73], [x + side, 1.92, 1.85], 0.03, patina);
      s.log([x + side, 1.3, 1.24], [x + side, 1.3, 1.78], 0.034, patina);
    }
    for (let i = 0; i < 6; i++) {
      s.box([x, 1.34, 1.29 + 0.081 * i], [1.91, 0.045, 0.073], 0x246141, 0, 0.83 + 0.31 * s.random());
      if (i === 5) s.box([x, 1.88, 1.847], [1.91, 0.054, 0.046], 0x243a2b);
    }
  }
  await ctx.checkpoint();
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const g = canvas.getContext('2d')!;
  g.fillStyle = '#213f37';
  g.fillRect(0, 0, 512, 320);
  g.strokeStyle = '#c8ac71';
  g.strokeRect(7, 7, 498, 306);
  g.fillStyle = '#e7cb90';
  g.textAlign = 'center';
  g.font = 'bold 34px Georgia, serif';
  g.fillText('Schmetterlinghaus', 256, 52);
  g.font = 'bold 18px system-ui';
  g.fillText('EINTRITT   ·   ADMISSION', 256, 87);
  g.font = '20px system-ui';
  g.fillStyle = '#efe7cd';
  for (const [j, [label, price]] of [
    ['Erwachsene', '10,00 €'],
    ['Seniorinnen und Senioren', '8,00 €'],
    ['Vienna City Card', '8,50 €'],
    ['Schüler und Studierende bis 26', '8,00 €'],
    ['Kinder ab 3 bis Schuleintritt', '6,00 €'],
  ].entries()) {
    g.textAlign = 'left';
    g.fillText(label, 28, 126 + j * 34);
    g.textAlign = 'right';
    g.fillText(price, 484, 126 + j * 34);
  }
  g.font = '16px system-ui';
  g.textAlign = 'center';
  g.fillText('April – Oktober  10 – 17.45     ·     November – März  10 – 15.45', 256, 295);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.275), new THREE.MeshStandardMaterial({ map, roughness: 0.81 }));
  board.position.set(-74.73, 1.92, -4.786);
  s.root.add(board);
}
