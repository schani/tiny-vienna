import interiors from './interiors.json';
import { Part, type Mat } from './heroes/iconicKit';

// Wollzeile 4. From the street towards the Dom Museum, after
// Commons:20230420.Ansichten von Wien.-031.jpg. Distances along the
// display cases and the depth of the ribs are estimates from that view.
const red = 'marble#824838', brass = 'metal#b39153', wood = 'sash#552d20', dark = 'sash#39221c';
const ivory = '#ead9b7', stucco = '#ddc8a2', bronze = 'metal#45352a';
const room = 1 + interiors.findIndex((entry) => entry.slug === 'schoenbichler');

// A deep, panelled base carries each pair of panes. Behind the outer
// glass a foreground shelf of caddies stands in front of the shop bake.
function casework(p: Part, width: number, side: number) {
  const bays = 4, span = width / bays;
  p.box(dark, 0, width, 0.23, 0.89, -0.01, 0.15, true);
  for (const [y, h, d, m] of [
    [0.23, 0.12, 0.195, dark], [0.35, 0.032, 0.17, wood], [0.82, 0.055, 0.17, wood],
    [0.875, 0.035, 0.193, brass], [2.42, 0.06, 0.15, brass], [2.48, 0.14, 0.18, dark],
    [2.62, 0.05, 0.205, wood], [2.67, 0.023, 0.215, brass], [2.693, 0.068, 0.24, wood],
  ] as const) p.box(m, 0, width, y, y + h, 0, d, true);
  for (let i = 0; i <= bays; i++) {
    const x = i * span;
    p.box(wood, x - 0.075, x + 0.075, 0.24, 2.65, 0, 0.18, true);
    p.box(dark, x - 0.044, x + 0.044, 0.38, 2.43, 0.18, 0.193, true);
    for (const y of [0.33, 0.81, 2.34, 2.39]) p.box(wood, x - 0.092, x + 0.092, y, y + 0.047, 0.12, 0.211, true);
    if (i === bays) break;
    const a = x + 0.075, b = x + span - 0.075, mid = (a + b) / 2;
    // Preserve the scale of the glass-side tea service. The central
    // mullion divides a single view and does not restart the room.
    const unit: [number, number] = [a, b];
    const seed = 0.09 + 0.21 * i + side * 0.04;
    for (const [lo, hi] of [[a, mid], [mid, b]]) {
      p.shop('food', lo, hi, 0.91, 2.42, 0.014, { frame: wood, unit, model: room, seed });
      p.box(wood, lo + 0.025, hi - 0.025, 0.4, 0.785, 0.15, 0.158, true);
      for (const y of [0.415, 0.75]) p.box(dark, lo + 0.05, hi - 0.05, y, y + 0.019, 0.158, 0.17, true);
    }
    p.box(brass, mid - 0.012, mid + 0.012, 0.9, 2.43, 0.014, 0.14, true);
    p.box('lamp#ffdf9f', a, b, 2.39, 2.416, 0.03, 0.113, true);
    p.flat('display#b8a889', a, b, 0.91, 2.42, 0.144);
    const tins: Mat[] = ['sash#2c302e', 'sash#822e27', 'sash#28413a', 'sash#be9951'];
    const pick = side > 0 ? bays - 1 - i : i + 2;
    const count = 3 + (pick % 4);
    const start = pick % 2 ? a + 0.22 : b - 0.22 - 0.16 * count;
    for (let k = 0; k < count; k++) {
      const t = start + k * 0.16, h = 1.05 + ((k + pick) % 3) * 0.039;
      p.lathe(tins[(pick + Math.floor(k / 2)) % tins.length], [[0.054, 0.91], [0.054, h - 0.022], [0.046, h]], t, 0.079, 10);
      p.lathe(brass, [[0.048, h], [0.048, h + 0.015], [0, h + 0.015]], t, 0.079, 10);
      const kind = ['ASSAM', 'EARL GREY', 'CEYLON', 'SENCHA'][(pick + Math.floor(k / 2)) % tins.length];
      p.box('hall#dfc692', t - 0.039, t + 0.039, 0.958, 1.018, 0.113, 0.134, true);
      p.text(dark, kind, t, 0.983, kind.length > 6 ? 0.01 : 0.014, 0.134, 0.0006, 6.1);
    }
  }
}

function rose(p: Part, z: number, y: number) {
  p.lathe(stucco, [[0, y - 0.055], [0.12, y - 0.055], [0.22, y - 0.025], [0.225, y + 0.01]], 0, z, 24);
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a);
    p.limb(ivory, [0.05 * c, y - 0.055, z + 0.05 * s], [0.186 * c, y - 0.036, z + 0.186 * s], 0.028, 0.009, 5);
  }
  p.lathe(bronze, [[0.018, y - 0.68], [0.018, y - 0.09], [0.07, y - 0.075], [0.07, y - 0.05]], 0, z, 9);
  p.lathe(bronze, [[0.085, y - 0.72], [0.085, y - 0.69], [0.023, y - 0.65]], 0, z, 12);
  p.ball('lamp#fff0ce', [0, y - 0.852, z], [0.144, 0.172, 0.144], 14);
}

export function teaPassage(p: Part, length: number, r: number, spring: number) {
  const count = 4, step = (length - 1.36) / count;
  for (let i = 0; i <= count; i++) {
    const z = -0.68 - step * i;
    p.arc(stucco, 0, spring, r - 0.095, r + 0.015, z - 0.22, z + 0.22, 0, Math.PI, 36, true);
    // Mouldings project from the soffit so the panels between them
    // keep real depth at grazing angles.
    for (const side of [-1, 1]) {
      const d = z + side * 0.197;
      p.arc(ivory, 0, spring, r - 0.145, r - 0.09, d - 0.026, d + 0.026, 0, Math.PI, 36, true);
    }
    for (let j = 1; j < 12; j++) {
      const a = j * Math.PI / 12;
      p.arc(ivory, 0, spring, r - 0.128, r - 0.086, z - 0.174, z + 0.174, a - 0.019, a + 0.019, 2, true);
    }
    if (i < count) rose(p, z - step / 2, spring + r);
  }
  for (const s of [-1, 1]) {
    const x = s * r;
    p.on([x, s < 0 ? -1.25 : 1.25 - length], [x, s < 0 ? 1.25 - length : -1.25], (q, w) => casework(q, w, s));
    // The inside face of the street gate is panelled timber.
    p.box(wood, x - 0.056, x + 0.056, 0.23, spring, -1.1, -0.04, true);
    for (const y of [0.35, 1.05, 2.61]) p.box(dark, x - 0.076, x + 0.076, y, y + 0.074, -1.1, -0.04, true);
    p.box(red, x - 0.144, x + 0.144, 0.21, spring, -0.28, 0.32, true);
    p.box('marble#754334', x - 0.17, x + 0.17, 0.21, 0.49, -0.27, 0.365, true);
    const lettering = new Part();
    lettering.text('metal#efdfbf', 'JOH. SCHÖNBICHLER', 0, -0.059, 0.118, 0.324, 0.008, 6.25, true);
    for (let j = 0; j < lettering.pos.length; j += 3) {
      const u = lettering.pos[j];
      lettering.pos[j] = -lettering.pos[j + 1];
      lettering.pos[j + 1] = u;
    }
    p.add(lettering, x, (spring + 0.49) / 2, 0, 0);
  }
  p.arc(red, 0, spring, r - 0.144, r + 0.144, -0.28, 0.32, 0, Math.PI, 40, true);
  p.arc(brass, 0, spring, r - 0.137, r - 0.123, 0.32, 0.329, 0, Math.PI, 40, true);
}
