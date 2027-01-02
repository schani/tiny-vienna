import { footrest, stoolZ } from './plan';
import * as T from 'three';
import { Kit } from './kit';
const gold = 0xdca659,
  oak = 0x472319,
  steel = 0xafa9a0;
export async function counter(k: Kit, checkpoint: () => Promise<void>) {
  k.box('oak', oak, 0, 0.53, -6.24, 16.77, 0.99, 0.612, 0.017);
  k.box('metal', gold, 0, 1.038, -6.22, 16.9, 0.041, 0.853, 0.01);
  k.box('lacquer', 0x753e24, 0, 1.084, -6.22, 16.92, 0.064, 0.87, 0.018);
  k.rod('lacquer', 0x76361b, -8.44, 1.062, -5.776, 8.44, 1.062, -5.776, 0.054, 1, 20);
  for (const y of [0.049, 0.963]) k.box('light', 0xffe8cc, 0, y, -5.928, 16.68, 0.032, 0.028);
  const railY = footrest.height - 0.025,
    railZ = stoolZ - footrest.forward;
  k.rod('metal', gold, -8.37, railY, railZ, 8.37, railY, railZ, 0.025);
  for (let i = -8; i <= 8; i++) {
    k.rod('metal', gold, i, railY, railZ, i, railY, -5.95, 0.02);
    if (i % 2 === 0) k.box('light', 0xffdca2, i, 0.509, -5.914, 0.012, 0.888, 0.013);
    k.box('oak', 0x522414, i, 0.538, -5.929, 0.016, 0.763, 0.023);
  }
  k.box('oak', oak, 0, 1.37, -8.802, 17.5, 2.74, 0.9);
  const labels: T.Matrix4[][] = [[], [], [], []];
  for (let i = -8; i <= 8; i++) {
    await checkpoint();
    k.box('oak', 0x623e28, i, 4.04, -8.48, 0.991, 2.893, 0.46, 0.009);
    k.box('oak', 0x291713, i - 0.497, 4.04, -8.254, 0.009, 2.893, 0.012);
    for (const y of [3.56, 4.53]) k.box('oak', 0x2f1e19, i, y, -8.249, 0.991, 0.012, 0.006);
    for (const edge of [1.096, 2.501]) k.box('metal', 0x231f1c, i, edge, -7.952, 0.986, 0.063, 0.066);
    k.box('metal', 0x241f1b, i - 0.487, 1.797, -7.952, 0.06, 1.384, 0.067);
    k.box('glass', 0xb4cdba, i, 1.8, -7.959, 0.933, 1.36, 0.014);
    k.box('metal', 0x6f6355, i + 0.425, 1.8, -7.928, 0.018, 0.235, 0.046);
    k.box('light', 0x81795d, i, 1.81, -8.337, 0.955, 1.456, 0.041);
    k.box('metal', 0x30261f, i - 0.491, 1.776, -8.17, 0.04, 1.63, 0.36);
    for (const y of [1.115, 1.569, 2.024, 2.487]) k.box('metal', 0x392e25, i, y, -8.159, 0.98, 0.03, 0.363);
    for (const h of [1.13, 1.584, 2.039]) {
      k.box('light', 0xf0deb1, i, h + 0.416, -8.147, 0.922, 0.012, 0.277);
      for (let j = 0; j < 8; j++) {
        if (k.random() < 0.052) continue;
        const z = -8.181 + 0.118 * k.random();
        const x = i - 0.401 + j * 0.113 + 0.035 * k.random(),
          y = 0.168 + 0.087 * k.random();
        const c = [0x171009, 0x2c1110, 0x192715, 0x313113, 0x0f251c][Math.floor(k.random() * 5)];
        k.bottle(c, x, h, z, y + 0.096);
        labels[Math.floor(k.random() * 4)].push(
          new T.Matrix4().makeRotationY((k.random() - 0.5) * 1.65).setPosition(x, h + y * 0.47, z),
        );
        k.cyl('metal', gold, x, h + y + 0.099, z, 0.017, 0.019, 1, 6);
      }
    }
  }
  if (typeof document !== 'undefined') wineLabels(k.group, labels);
  // Raised espresso station at the kitchen end of the counter.
  k.box('metal', steel, 7.31, 1.161, -6.274, 0.874, 0.087, 0.454, 0.016);
  k.box('metal', 0x41382f, 7.31, 1.366, -6.143, 0.862, 0.388, 0.192, 0.024);
  k.box('metal', steel, 7.31, 1.526, -6.274, 0.888, 0.143, 0.461, 0.039);
  for (let j = 0; j < 3; j++) {
    const x = 7.05 + j * 0.256;
    k.cyl('metal', steel, x, 1.43, -6.388, 0.06, 0.077);
    k.rod('oak', 0x2d1c14, x, 1.426, -6.405, x - 0.067, 1.41, -6.56, 0.017);
    k.cyl('lacquer', 0xe5dccc, x, 1.244, -6.395, 0.037, 0.081, 1.26);
  }
  k.box('metal', 0x362f29, 7.956, 1.283, -6.257, 0.211, 0.332, 0.281, 0.019);
  k.cyl('glass', 0xb39579, 7.956, 1.539, -6.257, 0.056, 0.18, 1.95);
  k.cyl('metal', 0x2a2421, 7.956, 1.639, -6.257, 0.119, 0.029);
  // Clean tumblers and stemware stand in small groups by the taps.
  for (const x of [-7.6, -4.55, 0.93, 3.57, 5.76]) {
    for (let j = 0; j < 5; j++)
      for (const z of [-6.28, -6.395]) {
        const u = x + 0.098 * j;
        if (x < 0) {
          k.cyl('glass', 0xf2eee0, u, 1.122, z, 0.038, 0.012, 1, 8);
          k.cyl('glass', 0xf2eee0, u, 1.17, z, 0.005, 0.086, 1, 6);
          k.cyl('glass', 0xe7e1d2, u, 1.252, z, 0.039, 0.087, 0.84, 9);
        } else k.cyl('glass', 0x57926e, u, 1.17, z, 0.038, 0.108, 0.87, 9);
      }
  }
  for (const x of [-5.8, 2.3]) {
    k.cyl('metal', steel, x, 1.34, -6.35, 0.047, 0.448);
    k.rod('metal', steel, x - 0.43, 1.536, -6.35, x + 0.43, 1.536, -6.35, 0.041);
    for (let j = -2; j <= 2; j++) {
      const u = x + j * 0.175;
      // Swept chrome spout curving down into the service side of the bar.
      for (let n = 0; n < 4; n++) {
        const a = (n * Math.PI) / 8,
          b = a + Math.PI / 8;
        k.rod(
          'metal',
          steel,
          u,
          1.405 + 0.125 * Math.cos(a),
          -6.35 - 0.125 * Math.sin(a),
          u,
          1.405 + 0.125 * Math.cos(b),
          -6.35 - 0.125 * Math.sin(b),
          0.019,
        );
      }
      k.cyl('metal', steel, u, 1.382, -6.475, 0.017, 0.047, 1, 8);
      k.cyl('oak', 0x281914, x + j * 0.175, 1.606, -6.35, 0.018, 0.14);
    }
  }
  if (typeof document !== 'undefined') tapBadges(k.group);
  // Dark suspension wire across the back arcade, without projecting outriggers.
  k.rod('metal', 0x463f37, -15.85, 5.69, -6.1, 15.85, 5.69, -6.1, 0.012);
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.5;
    k.cyl('metal', 0x453224, x, 4.071, -6.1, 0.006, 3.27);
    k.cyl('glass', 0xffdfb1, x, 2.318, -6.1, 0.029, 0.098, 1, 12);
    for (const side of [-1, 1]) k.rod('light', 0xffc275, x + side * 0.009, 2.368, -6.1, x, 2.284, -6.1, 0.005);
    k.hoop(0xc3a678, x, 1.895, -6.1, 0.058);
    k.cyl('metal', 0x746453, x, 2.411, -6.1, 0.032, 0.086);
    k.cyl('glass', 0xffdbad, x, 2.18, -6.1, 0.058, 0.574, 1, 20);
    k.cyl('metal', gold, x, 2.48, -6.1, 0.052, 0.056);
  }
  // Open kitchen pass, stainless worktop, hood and warming lights.
  k.box('metal', steel, 12.19, 0.559, -8.48, 6.85, 1.118, 1.87);
  k.box('metal', steel, 12.19, 2.613, -8.48, 6.85, 0.582, 1.87, 0.037);
  k.box('light', 0xffd092, 12.19, 2.319, -8.07, 6.69, 0.028, 0.186);
  for (let j = 0; j < 10; j++) {
    const x = 9.14 + j * 0.678;
    k.box('oak', oak, x, 0.59, -7.54, 0.673, 0.983, 0.049, 0.012);
    k.rod('metal', gold, x - 0.135, 0.92, -7.499, x + 0.135, 0.92, -7.499, 0.018);
    for (let n = 0; n < 2 + 5 * k.random(); n++)
      k.cyl('lacquer', 0xf1e4d2, x, 1.134 + 0.022 * n, -7.87, 0.092, 0.032, 1.35, 24);
  }
}

// Names from https://www.palmenhaus.at/101/wp-content/uploads/2026/11/Wein-offen-November-2026.pdf
function wineLabels(group: T.Group, poses: T.Matrix4[][]) {
  for (const [i, [name, estate, year]] of [
    ['Zweigelt', 'Salzl', '2023'],
    ['Blaufränkisch', 'Paul Kerschbaum', '2023'],
    ['Grüner Veltliner', 'Hofbauer-Schmidt', '2025'],
    ['Gelber Muskateller', 'Hannes Sabathi', '2025'],
  ].entries()) {
    const card = document.createElement('canvas');
    card.width = 256;
    card.height = 256;
    const c = card.getContext('2d')!;
    c.fillStyle = ['#d6c19c', '#4e382a', '#ece3ce', '#a99868'][i];
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = i === 1 ? '#f4e2ae' : '#261a10';
    c.textAlign = 'center';
    c.font = 'bold 28px Georgia, serif';
    c.fillText(estate, 128, 68, 221);
    c.fillRect(38, 90, 180, 3);
    c.font = '26px Georgia, serif';
    c.fillText(name, 128, 142, 234);
    c.fillText(year, 128, 204);
    const map = new T.CanvasTexture(card);
    map.colorSpace = T.SRGBColorSpace;
    const labels = new T.InstancedMesh(
      new T.CylinderGeometry(0.037, 0.037, 0.083, 6, 1, true, -1.19, 2.38),
      new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0x997e59, roughness: 0.71 }),
      poses[i].length,
    );
    poses[i].forEach((m, j) => labels.setMatrixAt(j, m));
    labels.receiveShadow = true;
    group.add(labels);
  }
}

// Draught beers listed in the operator’s Getraenke-2-Mai-2025-de.pdf.
function tapBadges(group: T.Group) {
  const beers = [
    ['Ottakringer', 'Wiener Spezial'],
    ['Ottakringer', 'Rotes Zwickl'],
    ['Schremser', 'Pils'],
  ];
  for (const [i, [brewery, beer]] of beers.entries()) {
    const badge = document.createElement('canvas');
    badge.width = badge.height = 192;
    const c = badge.getContext('2d')!;
    c.fillStyle = '#cfa55b';
    c.fillRect(0, 0, 192, 192);
    c.fillStyle = ['#482c18', '#791e21', '#2a4630'][i];
    c.beginPath();
    c.arc(96, 96, 85, 0, 2 * Math.PI);
    c.fill();
    c.fillStyle = '#fff1bc';
    c.textAlign = 'center';
    c.font = 'bold 25px Georgia,serif';
    c.fillText(brewery, 96, 91, 153);
    c.font = '21px Georgia,serif';
    c.fillText(beer, 96, 121, 141);
    const map = new T.CanvasTexture(badge);
    map.colorSpace = T.SRGBColorSpace;
    const m = new T.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xae8652, roughness: 0.23 });
    const positions = [];
    for (const x of [-5.8, 2.3])
      for (let j = -2; j <= 2; j++) if ((j + 2 + (x < 0 ? 0 : 1)) % 3 === i) positions.push(x + j * 0.175);
    const mesh = new T.InstancedMesh(new T.CircleGeometry(0.067, 24), m, positions.length);
    positions.forEach((x, j) => mesh.setMatrixAt(j, new T.Matrix4().makeTranslation(x, 1.648, -6.328)));
    group.add(mesh);
  }
}
