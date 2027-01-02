import interiors from './interiors.json';
import { Part, textWidth, type Mat } from './heroes/iconicKit';

// Wollzeile 4. From the street towards the Dom Museum, after
// Commons:20230420.Ansichten von Wien.-031.jpg. Distances along the
// display cases and the depth of the ribs are estimates from that view.
const red = 'marble#824838', brass = 'metal#b39153', wood = 'sash#552d20', dark = 'sash#39221c';
const ivory = '#ead9b7', stucco = '#ddc8a2', bronze = 'metal#45352a';
const room = 1 + interiors.findIndex((entry) => entry.slug === 'schoenbichler');

// Schönbichler’s scale and green caddies, schoenbichler.at/cdn/shop/files/
// IMG_5527.jpg and IMG_5574.jpg. The assortment in each case is estimated.
const teas = ['ASSAM', 'EARL GREY', 'DARJEELING', 'JASMIN', 'SENCHA', 'ROOIBOS', 'CEYLON', 'LAPSANG SOUCHONG'];
const enamel = ['#172720', '#293d32', '#252423', '#24352d', '#76502b'];
function stock(bay: number, p: Part, a: number, b: number) {
  p.flat('teastock#613423', a, b, 0.91, 2.42, 0.016);
  for (let j = 0; j < 3; j++) {
    const y = 1.226 + j * 0.396, count = 5 + (bay * 5 + j) % 4;
    p.box(wood, a, b, y - 0.035, y, 0.017, 0.136, true);
    p.box(brass, a, b, y - 0.019, y - 0.009, 0.136, 0.139);
    for (let k = 0; k < count; k++) {
      const pick = bay * 7 + j * 3 + Math.floor(k / 2);
      const x = a + 0.11 + (k + 0.5) * (b - a - 0.22) / count;
      const top = y + 0.185 + (pick % 5) * 0.029;
      const packet = pick % 4 === 2;
      const tin = 'teastock' + enamel[pick % enamel.length];
      const r = 0.047 + (pick % 3) * 0.005;
      const z = packet ? 0.119 : 0.078 + r;
      if (!packet) {
        p.lathe(tin, [[r, y], [r, top - 0.021], [r * 0.82, top]], x, 0.075, 12);
        p.lathe(brass, [[r * 0.86, top], [r * 0.86, top + 0.012], [0, top + 0.012]], x, 0.075, 12);
        for (const h of [y + 0.014, top - 0.036]) p.lathe(brass, [[r + 0.001, h], [r + 0.001, h + 0.004]], x, 0.075, 12);
      } else {
        const w = r + 0.011;
        p.box(pick % 8 === 2 ? 'teastock#956432' : 'teastock#75392c', x - w, x + w, y, top, 0.034, 0.117, true);
        p.box('teastock#d1ad72', x - w, x + w, top - 0.027, top, 0.117, 0.12);
      }
      const cy = (y + top) / 2, half = packet ? 0.049 : r * 0.85;
      p.box('teastock#e6d4ad', x - half, x + half, cy - 0.034, cy + 0.034, packet ? 0.117 : 0.075 + r * 0.45, z, true);
      const tea = teas[(pick + j + k) % teas.length];
      const lines = tea.length > 10 ? tea.split(' ') : [tea];
      lines.forEach((line, i) => {
        const h = Math.min(0.017, 1.83 * half / textWidth(line, 1, 6.1));
        p.text('teastock#25170f', line, x, cy - h / 2 + ((lines.length - 1) / 2 - i) * 0.021, h, z + 0.001, 0, 6.1);
      });
    }
  }
}

// A deep, panelled base carries each pair of panes. Behind the outer
// glass a foreground shelf of caddies stands in front of the shop bake.
function casework(p: Part, width: number, side: number) {
  const bays = 4, span = width / bays;
  let qty = side > 0 ? 8 : 0;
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
      // There is one shop counter. A negative seed flags a display
      // behind a second, indoor sheet of glass (see shopRooms).
      if (side > 0 && i === bays - 1)
        p.shop('food', lo, hi, 0.91, 2.42, 0.014, { frame: wood, unit, model: room, seed: -seed });
      else stock(qty++, p, lo, hi);
      p.box(wood, lo + 0.025, hi - 0.025, 0.4, 0.785, 0.15, 0.158, true);
      for (const y of [0.415, 0.75]) p.box(dark, lo + 0.05, hi - 0.05, y, y + 0.019, 0.158, 0.17, true);
    }
    p.box(brass, mid - 0.012, mid + 0.012, 0.9, 2.43, 0.014, 0.14, true);
    p.box('pendant#ffdf9f', a, b, 2.39, 2.416, 0.03, 0.113, true);
    p.flat('teaglass#b8a889', a, b, 0.91, 2.42, 0.144);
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
