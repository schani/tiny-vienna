import { Part } from './heroes/iconicKit';

// Stephansplatz5adurchgang.jpg (Wikimedia Commons). Viewed from the
// square the left leaf is shut. The other folds against the right wall.
const oak = 'sash#784936', bead = 'sash#95634b', inset = 'sash#553429';
const iron = 'metal#453d37', brass = 'metal#a38559';
function leaf(p: Part) {
  p.box(oak, -0.97, 0, 0.245, 2.6, -0.035, 0.035, true);
  p.box('metal#674c40', -0.965, -0.03, 0.245, 0.439, 0.035, 0.047, true);
  for (const x of [-0.91, -0.046]) p.box(oak, x - 0.046, x + 0.046, 0.245, 2.6, 0.035, 0.064, true);
  for (const y of [0.95, 1.81]) {
    for (const [w, z, mat] of [[0.392, 0.055, inset], [0.371, 0.067, bead], [0.351, 0.061, oak], [0.33, 0.049, inset], [0.318, 0.042, oak]] as const)
      p.box(mat, -0.5 - w, -0.5 + w, y - w, y + w, z - 0.016, z, true);
    for (const s of [-1, 1]) {
      p.limb(inset, [-0.829, y - s * 0.329, 0.044], [-0.171, y + s * 0.329, 0.044], 0.038, 0.038, 6);
      p.limb(bead, [-0.822, y - s * 0.322, 0.067], [-0.178, y + s * 0.322, 0.067], 0.019, 0.019, 6);
    }
  }
  for (const y of [0.49, 1.38, 2.247]) p.box(oak, -0.904, -0.051, y, y + 0.047, 0.035, 0.06, true);
  p.box(brass, -0.951, -0.91, 1.47, 1.56, 0.064, 0.072, true);
  p.ball(iron, [-0.932, 1.53, 0.073], 0.011, 7);
}

export function domherrenWalk(p: Part, length: number, r: number, spring: number) {
  // The cut in the stone façade and the inner door are 48 cm apart.
  // Return the moulding through the reveal, including the curved soffit.
  const limestone = 'sandstone#d2bfa5';
  p.arc(limestone, 0, spring, r - 0.024, r + 0.08, -0.066, 0.372, 0, Math.PI, 40, true);
  p.arc('sandstone#deccb1', 0, spring, r + 0.04, r + 0.073, 0.372, 0.399, 0, Math.PI, 40, true);
  for (const side of [-1, 1]) {
    const x = side * (r + 0.028);
    p.box(limestone, x - 0.052, x + 0.052, 0.22, spring, -0.066, 0.372, true);
    p.box('sandstone#deccb1', x - 0.094, x + 0.094, 0.22, 0.78, -0.066, 0.418, true);
  }
  p.box('slab#918c82', -r, r, 0.206, 0.235, -0.21, 0.39, true);
  const shut = new Part(), open = new Part();
  leaf(shut);
  leaf(open);
  shut.arc(oak, 0, spring, 0, r, -0.035, 0.035, Math.PI / 2, Math.PI, 24, true);
  for (const w of [0.078, 0.121])
    shut.arc(inset, 0, spring, r - w, r - w + 0.021, 0.035, 0.059, Math.PI / 2, Math.PI, 24, true);
  shut.box(inset, -0.82, -0.175, 2.48, 2.502, 0.035, 0.057, true);
  shut.box(inset, -0.175, -0.153, 2.48, 3.432, 0.035, 0.057, true);
  shut.box(oak, -0.092, 0.022, 0.245, spring + r, 0.034, 0.075, true);
  shut.box(bead, -0.029, -0.013, 0.246, spring + r, 0.075, 0.084, true);
  const enamel = 'metal#20284a', letters = '#ede9d9';
  shut.box(enamel, -0.134, 0.118, 3.247, 3.461, 0.075, 0.092, true);
  shut.box(letters, -0.126, 0.11, 3.256, 3.452, 0.092, 0.094, true);
  shut.box(enamel, -0.121, 0.105, 3.261, 3.447, 0.094, 0.096, true);
  shut.text(letters, '5', -0.026, 3.32, 0.104, 0.096, 0.002);
  shut.text(letters, 'A', 0.037, 3.38, 0.042, 0.096, 0.002);
  shut.text(letters, 'STEPHANSPLATZ', -0.008, 3.278, 0.02, 0.096, 0.002);
  p.add(shut, 0, 0, -0.135);
  p.add(open, r - 0.046, 0, -0.135, -Math.PI / 2);
  const plaster = '#ded5c6', stone = 'slab#a29989';
  for (let j = 0; j < 3; j++) {
    const z = -(j + 0.5) * length / 3;
    p.lathe(iron, [[0.076, 2.937], [0.058, 2.989], [0.012, 3.016], [0.012, 3.52], [0.073, 3.536], [0.073, 3.57]], 0, z, 10);
    p.ball('lamp#ffedce', [0, 2.813, z], [0.137, 0.151, 0.137], 14);
    const a = -(j + 1) * (length - 0.53) / 3;
    p.arc(plaster, 0, spring, r - 0.114, r + 0.006, a - 0.19, a + 0.19, 0, Math.PI, 32, true);
    for (const s of [-1, 1]) {
      const x = (r - 0.055) * s;
      p.box(plaster, x - 0.057, x + 0.057, 0.66, spring, a - 0.19, a + 0.19, true);
      p.box(stone, x - 0.082, x + 0.082, 0.23, 0.66, a - 0.213, a + 0.213, true);
      p.box(plaster, x - 0.085, x + 0.085, 2.48, spring, a - 0.22, a + 0.22, true);
    }
  }
}
