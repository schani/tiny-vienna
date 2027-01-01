import { Part } from './heroes/iconicKit';

// Singerstraße 7. Commons:Deutschordenshaus Singerstraße 7 Portal (2).JPG
// and Deutschordenshaus (4).JPG show the threshold at different dates.
const trim = 'ashlar#cabb9e', limestone = 'slab#b2a58f';
const oak = 'sash#522d1f', dark = 'sash#381f19', raised = 'sash#714532';

function relief(p: Part, x: number, y: number, w: number, h: number) {
  for (const [d, z, m] of [[0, 0.071, dark], [0.034, 0.084, raised], [0.075, 0.073, oak]] as const) {
    for (const s of [-1, 1]) {
      const a = x + s * (w - d), b = y + s * (h - d);
      p.box(m, a - 0.021, a + 0.021, y - h + d, y + h - d, 0.04, z, true);
      p.box(m, x - w + d - 0.021, x + w - d + 0.021, b - 0.021, b + 0.021, 0.04, z, true);
    }
  }
}

function leaf(p: Part) {
  p.box(oak, -1.44, 0, 0.25, 2.52, -0.034, 0.04, true);
  relief(p, -0.72, 1.53, 0.565, 0.79);
  relief(p, -0.72, 0.488, 0.576, 0.165);
  for (const y of [0.68, 2.39]) p.box(raised, -1.425, -0.015, y, y + 0.056, 0.04, 0.102, true);
  const tau = 2 * Math.PI;
  for (const [r, m] of [[0.355, dark], [0.318, raised], [0.268, oak]] as const)
    p.arc(m, -0.72, 1.53, r - 0.034, r, 0.04, 0.101, 0, tau, 28, true);
  p.ball(raised, [-0.72, 1.53, 0.055], [0.185, 0.215, 0.078], 12);
  for (const s of [-1, 1]) for (const t of [-1, 1]) {
    p.limb(raised, [-0.72 + s * 0.245, 1.53 + t * 0.27, 0.056], [-0.72 + s * 0.39, 1.53 + t * 0.51, 0.056], 0.022, 0.055, 6);
    p.arc(dark, -0.72 + s * 0.335, 1.53 + t * 0.54, 0.044, 0.072, 0.04, 0.081, 0, tau, 12, true);
  }
  p.box('metal#977343', -0.124, -0.065, 1.13, 1.398, 0.04, 0.068, true);
  p.ball('metal#c2a566', [-0.092, 1.32, 0.103], 0.054, 10);
}

export function orderPortal(p: Part, r: number, spring: number, rise: number) {
  const radius = (r * r + rise * rise) / (2 * rise), a = Math.acos(r / radius);
  const y = spring + rise - radius;
  p.arc(limestone, 0, y, radius - 0.066, radius + 0.62, -0.29, 0.137, a, Math.PI - a, 38, true);
  for (let i = 0; i < 15; ++i) {
    const angle = (Math.PI - 2 * a) / 15;
    const key = i === 7;
    p.arc(trim, 0, y, radius - (key ? 0.09 : 0.054), radius + (key ? 0.863 : 0.549),
      0.137, key ? 0.32 : 0.241, a + angle * i + 0.005, a + angle * (i + 1) - 0.005, 4, true);
  }
  for (const s of [-1, 1]) {
    const x = s * (r + 0.267);
    p.box(limestone, x - 0.325, x + 0.325, 0.2, spring, -0.296, 0.134, true);
    for (let k = 0; k < 8; k++) {
      const h = (spring - 0.54) / 8, lo = 0.54 + k * h;
      p.box(trim, x - 0.316, x + 0.316, lo + 0.008, lo + h - 0.006, 0.134, k === 7 ? 0.285 : 0.241, true);
    }
    p.box(limestone, x - 0.362, x + 0.362, 0.23, 0.568, 0, 0.38, true);
    p.box(trim, x - 0.379, x + 0.379, 0.568, 0.641, 0, 0.393, true);
    // Wheel guards slope away from the face into the street.
    p.lathe('slab#a79c8a', [[0.413, 0.19], [0.409, 0.303], [0.264, 0.556], [0.237, 0.578], [0, 0.578]], x, 0.331, 12);
    const door = new Part();
    leaf(door);
    p.add(door, s * (r - 0.121), 0, s === 1 ? -0.735 : -2.175, -s * Math.PI / 2);
  }
  const enamel = 'metal#24303d', letters = '#efece1';
  p.box(enamel, -0.123, 0.123, 3.718, 3.93, 0.277, 0.345, true);
  p.text(letters, '7', 0, 3.75, 0.134, 0.345, 0.005);
  const x = r + 1.195;
  p.box('metal#807764', x - 0.486, x + 0.486, 1.68, 3.25, -0.099, 0.216, true);
  p.box('metal#697e8c', x - 0.462, x + 0.462, 1.703, 3.227, 0.216, 0.231, true);
  for (const [i, word] of ['DEUTSCH', 'ORDENS', 'HAUS'].entries())
    p.text(letters, word, x, 2.929 - i * 0.186, 0.129, 0.231, 0.006, 6.4, true);
  p.flat(letters, x - 0.161, x + 0.161, 1.967, 2.279, 0.236);
  p.tri(letters, [x - 0.161, 1.967, 0.236], [x, 1.821, 0.236], [x + 0.161, 1.967, 0.236]);
  p.flat(enamel, x - 0.035, x + 0.035, 1.861, 2.279, 0.238);
  p.flat(enamel, x - 0.161, x + 0.161, 2.106, 2.176, 0.238);
}
