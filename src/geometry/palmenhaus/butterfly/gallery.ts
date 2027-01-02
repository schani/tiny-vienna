import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Shapes } from './shapes';

/** Tour 5 left. The display is canted toward the visitor. Its precise
 * wording is below the camera resolution, so use original German copy. */
export function display(s: Shapes) {
  const x = -47.46,
    z = -1.12;
  s.log([x, 0.86, z], [x, 1.96, z], 0.021, 0x353e2d);
  s.log([x, 1.93, z], [x + 0.08, 1.97, z + 0.053], 0.018, 0x343b2a);
  if (typeof document === 'undefined') return;
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#f2ecda';
  c.fillRect(0, 0, 768, 512);
  c.strokeStyle = '#63724b';
  c.lineWidth = 3;
  c.strokeRect(14, 14, 740, 484);
  c.fillStyle = '#314d32';
  c.font = 'bold 42px Georgia,serif';
  c.fillText('Papaya', 41, 69);
  c.font = 'italic 29px Georgia,serif';
  c.fillText('Carica papaya', 208, 68);
  c.font = '21px system-ui';
  c.fillText('Caricaceae', 607, 66);
  c.fillRect(41, 90, 686, 2);
  c.font = '24px system-ui';
  for (const [i, line] of [
    'Die Früchte wachsen dicht am Stamm, gleich unter',
    'der Krone aus großen, handförmigen Blättern.',
    'Ist eine Frucht reif, wird ihr Fleisch weich und süß.',
    'Im Inneren liegen viele schwarze Samen.',
  ].entries())
    c.fillText(line, 41, 134 + i * 34);
  c.fillStyle = '#495e35';
  c.font = 'bold 28px Georgia,serif';
  c.fillText('An der Futterstelle', 41, 316);
  c.font = '23px system-ui';
  for (const [i, line] of [
    'Viele tropische Falter besuchen',
    'reifes Obst. Mit ihrem Rüssel',
    'saugen sie den süßen Saft auf.',
  ].entries())
    c.fillText(line, 41, 361 + i * 33);
  for (const [rx, ry, col] of [
    [134, 80, '#617438'],
    [127, 73, '#e8a342'],
    [115, 65, '#db7743'],
    [79, 30, '#f1b060'],
  ] as const) {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(571, 364, rx, ry, -0.45, 0, Math.PI * 2);
    c.fill();
  }
  c.fillStyle = '#433225';
  for (let i = 0; i < 48; i++) {
    const t = i * 2.4,
      r = Math.sqrt(i);
    c.beginPath();
    c.arc(571 + 9 * r * Math.sin(t), 364 + 3.5 * r * Math.cos(t) - 4.3 * r * Math.sin(t), 4.2, 0, Math.PI * 2);
    c.fill();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const panel = new THREE.Group();
  panel.position.set(x + 0.06, 1.95, z + 0.045);
  panel.rotation.set(-0.72, 0.59, 0, 'YXZ');
  const frame = new THREE.Mesh(
    new RoundedBoxGeometry(0.51, 0.35, 0.022, 2, 0.009),
    new THREE.MeshStandardMaterial({ color: 0x625e49 }),
  );
  frame.castShadow = frame.receiveShadow = true;
  const page = new THREE.Mesh(
    new THREE.PlaneGeometry(0.492, 0.328),
    new THREE.MeshStandardMaterial({ map, roughness: 0.73 }),
  );
  page.position.z = 0.0115;
  page.receiveShadow = true;
  panel.add(frame, page);
  s.root.add(panel);
}

/** LED floodlights bolted to the garden transom and the high service
 * gallery. The lamp bodies and diffusers share the other instance batches. */
export function lights(s: Shapes) {
  const enamel = 0xbcb7a9;
  const diffuser = new THREE.MeshStandardMaterial({ color: 0xffedcf, emissive: 0xffcb86, emissiveIntensity: 3.2 });
  diffuser.defines = { ...diffuser.defines, G_HOTHOUSE_LAMP: '' };
  // Conduits terminate in the square wall lights shown in 6r.
  for (const [x, y] of [
    [-40.7, 3.64],
    [-51.91, 5.91],
    [-62.43, 3.78],
  ]) {
    s.log([x, 0.87, -9.428], [x, y, -9.428], 0.013, enamel);
    s.box([x, y, -9.39], [0.429, 0.344, 0.128], 0x90785c);
    const panel = new THREE.Mesh(new RoundedBoxGeometry(0.39, 0.304, 0.043, 1, 0.012), diffuser);
    panel.position.set(x, y, -9.312);
    s.root.add(panel);
  }
  // Break the plinth at the upright service runs.
  for (const [a, b] of [
    [-69.1, -62.43],
    [-62.43, -53.58],
    [-53.58, -40.7],
    [-40.7, -32.88],
  ]) {
    s.box([(a + b) / 2, 1.012, -9.435], [b - a - 0.009, 0.24, 0.052], 0xafa698);
    s.box([(a + b) / 2, 1.14, -9.428], [b - a - 0.009, 0.029, 0.067], 0xcebea9);
  }
  for (let j = 0; j < 8; j++) {
    const x = -66.05 + 4.33 * j;
    for (const high of [false, true]) {
      const y = high ? 10.3 : 3.19,
        z = high ? -4.81 : 2.29;
      if (high) s.log([x, y, z], [x, 10.91, z], 0.032, enamel);
      else s.log([x, y, z], [x, y, 2.61], 0.024, enamel);
      s.box([x, y, z], [0.41, 0.104, 0.288], 0x534c40);
      for (const d of [-0.19, 0.19]) s.box([x + d, y - 0.051, z], [0.027, 0.048, 0.284], enamel);
      for (let k = 0; k < 5; k++) s.box([x - 0.136 + 0.068 * k, y - 0.054, z], [0.055, 0.009, 0.231], 0xeee4cd, 0, 1.14);
    }
  }
}
