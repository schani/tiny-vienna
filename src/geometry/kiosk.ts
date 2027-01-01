import type { Pt2 } from '../types';
import { Part } from './heroes/iconicKit';
import { bottle, condiments, folded, grill, menu, plates, print, sausageMenu } from './heroes/counter';

import { fronts, outlying, type Trade } from './kioskSites';

const outlyingById = new Set(Object.values(outlying).map(([id]) => id));
const trim = 'inox#afa99b', coal = 'inox#322f2a';
const tradeMenus: Record<Trade, string[][]> = {
  grill: sausageMenu,
  loaf: [['LEBERKÄSE', 'Klassik|4,20', 'Käse|4,60', 'Pikant|4,80', 'Gurkerl|1,20', 'Semmel|1,00']],
  doner: [['KEBAP', 'Huhn|5,90', 'Kalb|6,50', 'Dürüm|6,90', 'Falafel|5,90', 'Ayran|2,50']],
  waffles: [['CRÊPES', 'Zimt & Zucker|4,50', 'Marille|5,00', 'Schokolade|5,50', 'Belgische Waffel|5,90']],
  flowers: [['BLUMEN', 'Rosen', 'Tulpen', 'Freesien', 'Sträuße']],
  gift: [['WIEN', 'Ansichtskarten', 'Magnete', 'Geschenke', 'Stadtpläne']],
  press: [['PRESSE', 'Tageszeitungen', 'Zeitschriften', 'Bücher', 'Stadtpläne']],
};

// Die-cut coloured bottles on the advertising panels in Seilergasse.
function advertising(q: Part, len: number) {
  const n = Math.max(2, Math.round(len / .39));
  for (let i = 0; i < n; i++) {
    const x = (i + .5) * len / n, m = 'food#' + ['9c2728', '999234', 'ac2b26', '883764', '93833c'][i % 5];
    const profile = [[.082, .272], [.087, .316], [.067, .467], [.089, .598], [.083, .722], [.039, .814], [.031, .938], [.037, .954]];
    profile.slice(1).forEach(([r, h], j) => {
      const [a, b] = profile[j];
      q.flat(m, x - a, x + a, b, b + .001, .014);
      q.quad(m, [x - a, b, .014], [x + a, b, .014], [x + r, h, .014], [x - r, h, .014]);
    });
    print(q, 'Coca-Cola', x, .61, .016, .164, .031, '#f6e9d7');
  }
  if (len > 1.5) {
    q.lathe(trim, [[.126, .22], [.14, .234], [.14, .656], [.148, .666], [.148, .68], [.138, .681], [.136, .622]], .18, .163, 16);
    q.lathe(coal, [[.136, .627], [0, .627]], .18, .163, 16);
  }
}

function hotWell(p: Part, seed: number) {
  p.box(trim, -.36, .36, 1.1, 1.226, -.44, -.065, true);
  for (const x of [-.173, .173]) {
    p.box(coal, x - .152, x + .152, 1.226, 1.232, -.421, -.089, true);
    if (x < 0) {
      for (let j = 0; j < 5; j++) {
        const v = x - .114 + j * .057;
        p.limb(j % 2 ? 'food#bc683b' : 'food#b25431', [v, 1.247, -.377], [v + .019, 1.248, -.139], .019, .018, 8);
      }
    } else {
      p.box(trim, x - .146, x + .146, 1.232, 1.245, -.414, -.096, true);
      p.limb(coal, [x - .046, 1.273, -.25], [x + .046, 1.273, -.25], .011, .011);
      for (const u of [-.046, .046]) p.limb(trim, [x + u, 1.245, -.25], [x + u, 1.273, -.25], .006, .006);
    }
  }
  for (let i = 0; i < 3; i++) p.limb(i === seed % 3 ? 'food#a9321e' : coal, [i * .16 - .16, 1.16, -.068], [i * .16 - .16, 1.16, -.047], .02, .017, 8);
}

// Fruit, a whipped cream siphon and chocolate spread beside the irons.
function spread(p: Part, u: number, h: number, z: number, berry: boolean) {
  p.lathe(berry ? 'food#842824' : 'food#46201a', [[.049, h], [.057, h + .021], [.055, h + .115], [.045, h + .131]], u, z, 10);
  p.lathe(berry ? 'food#b62529' : 'food#fff6e7', [[.049, h + .13], [.049, h + .16], [0, h + .16]], u, z, 10);
  p.lathe('food#fff5db', [[.058, h + .032], [.058, h + .112]], u, z, 10, -1.35, 1.35);
  print(p, berry ? 'Marille' : 'nutella', u, h + .071, z, .115, .027, '#ac2316', .059);
}

function crepes(p: Part, len: number) {
  const x = len - .47;
  p.lathe(trim, [[.11, 1.1], [.152, 1.243], [.148, 1.251], [.141, 1.198]], x, -.153, 16);
  p.lathe('food#edd39f', [[.143, 1.217], [0, 1.217]], x, -.153, 16);
  p.limb(trim, [x - .094, 1.21, -.15], [x - .209, 1.439, -.18], .008, .012);
  p.lathe('food#e7e5de', [[.043, 1.1], [.043, 1.354], [.025, 1.379], [.025, 1.412]], x + .224, -.135, 10);
  p.limb('food#993422', [x + .224, 1.387, -.135], [x + .151, 1.421, -.135], .015, .008);
  print(p, 'SAHNE', x + .224, 1.261, -.135, .081, .02, '#274578', .044);
  for (let j = 0; j < 3; j++) spread(p, .16 + .136 * j, 1.1, -.112, j === 2);
  p.box('food#344f45', .069, .537, 1.1, 1.158, .027, .191, true);
  for (let j = 0; j < 23; j++) {
    const u = .101 + .055 * (j % 8), v = .063 + Math.floor(j / 8) * .049, y = 1.164 + .012 * Math.sin(j);
    p.ball(j % 3 ? 'food#a4161c' : 'food#c93324', [u, y, v], [.023, .031, .024], 6);
    p.ball('food#496327', [u, y + .03, v], [.014, .006, .014], 4);
  }
}

function wares(p: Part, kind: Trade, seed: number) {
  if (kind === 'flowers') {
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * .22;
      p.lathe(trim, [[.064, 1.1], [.099, 1.34], [.106, 1.345], [.105, 1.35]], x, -.18, 10);
      for (let j = 0; j < 9; j++) {
        const a = 2.4 * j + i, u = x + Math.sin(a) * .103, v = -.18 + .094 * Math.cos(a), y = 1.47 + .11 * Math.sin(j * 3.17 + i);
        p.limb('food#3e6637', [x, 1.22, -.18], [u, y, v], .006, .003, 4);
        p.ball(['food#cf5363', 'food#e7b846', 'food#f4ddc0', 'food#c73b48'][(i + seed) % 4], [u, y, v], [.038, .05, .036], 6);
      }
    }
  } else if (kind === 'gift' || kind === 'press') {
    for (let i = 0; i < 3; i++) {
      const h = 1.1 + .24 * i;
      p.box(trim, -.44, .44, h, h + .015, -.18, .02, true);
      for (let j = 0; j < 5; j++) {
        const x = (j - 2) * .167;
        p.box(['food#eeeada', 'food#98412e', 'food#476a78', 'food#a99469'][(i * 3 + j + seed) % 4], x - .076, x + .076, h + .015, h + .215, -.15, -.09, true);
        print(p, (kind === 'press' ? ['KURIER', 'Presse', 'FALTER', 'STANDARD', 'profil'] : ['WIEN', 'Vienna', 'Hofburg', 'Prater', 'Austria'])[(i + j) % 5], x, h + .18, -.087, .139, .029, '#201e1c');
        p.flat('food#d1b077', x - .056, x + .056, h + .05, h + .127, -.088);
      }
    }
  } else if (kind === 'doner') {
    p.box(trim, -.25, .25, 1.1, 1.14, -.41, -.03, true);
    p.box(coal, -.23, .23, 1.14, 2.06, -.42, -.38, true);
    p.limb(trim, [0, 1.14, -.18], [0, 2.1, -.18], .014, .014);
    for (let i = 0; i < 31; i++) {
      const r = .085 + i * .002 + .006 * Math.sin(i * 19), h = 1.22 + i * .024;
      p.lathe(i % 3 ? 'food#a05a32' : 'food#794121', [[r - .01, h], [r, h + .009], [r + .001, h + .024]], 0, -.18, 12);
    }
  } else if (kind === 'grill') {
    if (seed % 2) grill(p, 0, 1.1, -.244);
    else hotWell(p, seed);
  } else {
    p.box(coal, -.365, .365, 1.1, 1.17, -.37, -.04, true);
    if (kind === 'waffles') {
      for (const x of [-.18, .18]) {
        p.lathe(trim, [[.158, 1.17], [.158, 1.19], [0, 1.19]], x, -.2, 16);
        p.limb(coal, [x, 1.172, -.12], [x, 1.172, .04], .018, .016);
        p.box(coal, x - .151, x + .151, 1.172, 1.462, -.391, -.355, true);
        for (let k = 0; k < 9; k++) {
          const off = k * .03;
          p.box(trim, x - .122 + off, x - .112 + off, 1.19, 1.444, -.355, -.343);
          p.box(trim, x - .131, x + .131, 1.19 + off, 1.20 + off, -.355, -.343);
        }
        p.box('food#bd7330', x - .1, x + .1, 1.19, 1.21, -.3, -.1, true);
        for (let i = -4; i <= 4; i++) {
          p.box('food#d09348', x - .1, x + .1, 1.21, 1.22, -.205 + .021 * i, -.195 + .021 * i);
          p.box('food#d09348', x - .005 + .021 * i, x + .005 + .021 * i, 1.21, 1.22, -.3, -.1);
        }
      }
    } else {
      p.box('food#91401e', -.312, .098, 1.17, 1.34, -.323, -.084, true);
      p.flat('food#db917b', -.303, .09, 1.178, 1.326, -.082);
      for (let i = 0; i < 5; i++) p.ball('food#d49b55', [.211 + .063 * Math.cos(i * 2), 1.207 + .039 * i, -.204 + .05 * Math.sin(i * 2)], [.067, .043, .058]);
    }
  }
}

/** A continuous room in the survey outline. Each edge is drawn looking in from the street. */
export function kiosk(p: Part, id: string, title: string, ring: Pt2[], front: number) {
  const seed = Math.abs(Math.round(ring[0][0] * 37 + ring[0][1] * 11));
  const [trade, body, sign] = fronts[id];
  const soda = id === 'w1201803761', opera = id === 'w1184653264';
  const rene = id === 'w393966934', market = id === 'w326510989';
  const kaiser = id === 'w537251665', gold = id === 'w1201803762' || id === 'w1140381276';
  const paint = opera ? 'lamp#dbdedc' : 'food#' + body;
  const centre = (i: number) => ring.reduce((a, v) => a + v[i], 0) / ring.length;
  const cx = centre(0), cz = centre(1);
  const food = !['press', 'gift', 'flowers'].includes(trade);
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length];
    const out = (b[0] - a[0]) * (a[1] - cz) - (b[1] - a[1]) * (a[0] - cx) > 0;
    if (!outlyingById.has(id)) {
      const [u, v] = out ? [a, b] : [b, a];
      p.tri(coal, [cx, .16, cz], [u[0], .16, u[1]], [v[0], .16, v[1]]);
    }
    p.on(out ? a : b, out ? b : a, (q, l) => {
      const main = i === front;
      const rear = l > 1.22 && (i + Math.floor(ring.length / 2)) % ring.length === front;
      q.box(coal, 0, l, .015, .18, -.08, 0, true);
      q.box(trim, 0, l, .18, 1.06, -.064, 0, true);
      const count = Math.ceil(l / .96);
      for (let k = 0; k < count; k++) q.box(soda ? 'food#eee9d7' : main || opera ? paint : 'food#c7c5bb', k * l / count + .012, (k + 1) * l / count - .012, .207, 1.034, 0, .012, true);
      if (soda) advertising(q, l);
      folded(q, trim, 0, l, 1.055, 1.1, main ? -.48 : -.15, main ? .23 : .055, .007);
      q.box(soda ? trim : paint, 0, l, 2.27, 2.6, -.06, .025, true);
      // Fixed trade signs, the projecting canopy at Schwarzenbergplatz
      // and the green ribs of the kiosk at the end of Spiegelgasse.
      const top = outlyingById.has(id) ? 2.61 : 2.79;
      q.box(coal, 0, l, 2.605, top, -.05, 0, true);
      if (gold) {
        for (const y of [.26, .33, .4, .47, .54, .61, .68, .75, .82, .89, .96, 2.29, 2.34, 2.39, 2.44, 2.49, 2.54])
          q.box(y > 2 ? 'glow#27967b' : 'inox#20604b', .02, l - .02, y, y + .034, .026, .051, true);
        q.box(coal, 0, l, 2.81, 3.14, .263, .325, true);
        print(q, title.toUpperCase(), l / 2, 2.982, .328, l - .18, .143, '#fff1c4');
        q.box('lamp#ffedd0', 0, l, 1.029, 1.05, .015, .049, true);
      }
      if (kaiser) {
        const n = Math.max(1, Math.round(l / .59));
        for (let j = 0; j < n; j++) {
          const x = l * (j + .5) / n, w = .42 * l / n;
          q.box('food#307345', x - w, x + w, 2.65, 3.019, .265, .31, true);
          q.flat('food#f0ddb2', x - w * .91, x + w * .91, 2.675, 2.895, .311);
          print(q, ['BOSNA', 'HOT DOG', 'KÄSEKRAINER', 'BURGER'][(i + j) % 4], x, 2.961, .312, w * 1.84, .055, '#fff1ac');
          q.ball('food#c77a36', [x, 2.79, .316], [w * .7, .081, .02], 7);
          q.limb('food#9e3416', [x - w * .78, 2.771, .341], [x + w * .78, 2.806, .341], .025, .022);
        }
        if (main) {
          q.box(coal, 0, l, 3.14, 3.57, .07, .102, true);
          print(q, 'zum KAISER', l / 2, 3.345, .106, l * .88, .283, '#ffcc3b');
          for (let j = 0; j < 3; j++)q.tri('glow#ffbf29', [l - .55 + j * .085, 3.57, .112], [l - .458 + j * .085, 3.57, .112], [l - .505 + j * .085, 3.709, .112]);
        }
      }
      if (market) {
        q.box('food#222b31', 0, l, 2.79, 3.2, .035, .069, true);
        print(q, main ? 'ZUM HOHEN MARKT' : 'WÜRSTELSTAND', l / 2, 2.986, .071, l * .79, .164, '#faf4de');
        q.quad(trim, [0, 2.622, .024], [l, 2.622, .024], [l, 2.457, .68], [0, 2.457, .68]);
      }
      if (rene && main) {
        q.box(paint, 0, l, 2.79, 3.154, 0, .086, true);
        print(q, 'Zum Scharfen René', l / 2, 2.96, .09, l * .91, .21, '#942326');
        q.quad('food#8d202b', [0, 2.73, .04], [l, 2.73, .04], [l, 2.37, .92], [0, 2.37, .92]);
        q.box(trim, 0, l, 2.36, 2.41, .903, .93, true);
        for (let j = 0; j < 16; j++) q.ball('food#892330', [(j + .5) * l / 16, 2.347, .913], [l / 29, .084, .01], 8);
        for (const x of [.027, l - .027]) q.limb(trim, [x, .04, .902], [x, 2.389, .902], .018, .019);
      }
      if (soda) {
        for (const y of [2.54, 2.615, 2.69]) folded(q, trim, 0, l, y, y + .052, -.06, .16 + (y - 2.54), .008);
        q.quad(trim, [0, 2.74, .311], [l, 2.74, .311], [l, 3.12, .58], [0, 3.12, .58]);
        if (!main) print(q, 'WIENER WÜRSTL', l / 2, 2.412, .031, l * .76, .154, '#ad2117');
      }
      q.box(trim, 0, l, 2.585, 2.615, -.072, .03, true);
      q.box(coal, 0, .047, 1.1, 2.28, -.048, .011, true);
      if (rear) {
        // Viewed across the open hatch, the stock room faces inwards.
        const back = new Part();
        back.box(coal, .068, l - .068, 1.11, 2.233, -.044, 0, true);
        const cols = Math.max(2, Math.floor((l - .19) / .173));
        for (let j = 0; j < 3; j++) {
          const h = 1.117 + .361 * j;
          back.box(trim, .067, l - .067, h, h + .021, 0, .174, true);
          for (let k = 0; k < cols; k++) {
            if ((k * 17 + j + seed) % 8 === 0) continue;
            const u = .1 + (l - .2) * (k + .5) / cols, tint = ['food#c49b54', 'food#e7ddca', 'food#902e27', 'food#405f55'][(seed + j + k) % 4];
            if (food) {
              const rack = (seed + j * 11 + Math.floor(k / 4)) % 5;
              if (trade === 'waffles') {
                if (j === 1 || rack === 2) spread(back, u, h + .021, .091, rack === 2);
                else {
                  const box = ['food#eee5c5', 'food#781e28', 'food#8c5d33'][rack % 3];
                  back.box(box, u - .067, u + .067, h + .021, h + .275, 0, .135, true);
                  print(back, ['ZUCKER', 'KAKAO', 'MEHL'][rack % 3], u, h + .18, .137, .122, .028, rack % 3 ? '#ffeddc' : '#643621');
                }
              } else if (trade === 'loaf' && j < 2) {
                for (let r = 0; r < 3; r++) back.ball(r % 2 ? 'food#d69a55' : 'food#bb7c3d', [u, h + .06 + .067 * r, .088], [.071, .041, .061], 7);
              } else if (trade === 'doner' && j === 0) {
                back.box('food#ced1d2', u - .072, u + .072, h + .021, h + .136, 0, .165, true);
                for (let r = 0; r < 3; r++)back.ball(k % 2 ? 'food#73913d' : 'food#b42e21', [u + .04 * (r - 1), h + .146, .081], [.033, .03, .064], 6);
              } else if (rack < 2 || (market && j > 0)) bottle(back, u, h + .021, .091, [0, 1, 2, 3, 6, 7][(seed + k + j) % 6]);
              else {
                back.lathe(tint, [[.061, h + .021], [.062, h + .171], [.052, h + .19], [0, h + .19]], u, .092, 8);
                back.lathe(trim, [[.056, h + .188], [.056, h + .207], [0, h + .207]], u, .092, 8);
                back.flat('food#ebe1cb', u - .041, u + .041, h + .06, h + .14, .156);
              }
            } else if (trade === 'flowers') {
              back.lathe('food#684c39', [[.045, h + .021], [.068, h + .131], [0, h + .132]], u, .086, 8);
              for (let t = -1; t <= 1; t++)back.ball(t === 0 ? tint : 'food#43622d', [u + t * .042, h + .207, .084], [.047, .092 - .034 * Math.abs(t), .057], 6);
            } else {
              back.box(tint, u - .065, u + .065, h + .021, h + .267, 0, .09, true);
              back.flat('food#e7d1a9', u - .045, u + .045, h + .08, h + .154, .093);
            }
          }
        }
        q.add(back, l, 0, -.065, Math.PI);
        q.box(trim, 0, l, 1.1, 2.27, -.05, 0, true);
        q.box(coal, l / 2 - .46, l / 2 + .46, .14, 2.235, .012, .035, true);
        q.box(paint, l / 2 - .44, l / 2 + .44, .155, 2.213, .035, .053, true);
        q.limb(trim, [l / 2 + .28, 1.07, .083], [l / 2 + .38, 1.07, .083], .016, .016);
        return;
      }
      if (!main) {
        q.flat('display#b5c3c1', .024, l, 1.1, 2.27, -.014);
        if (food && trade !== 'waffles' && l > 1.25) {
          q.box(trim, .13, .68, 1.48, 1.497, -.22, -.022, true);
          for (let j = 0; j < 4; j++) bottle(q, .21 + j * .123, 1.497, -.103, seed + j + i);
        }
        return;
      }
      const mid = l / 2;
      if (soda) {
        q.box(trim, .02, l - .02, 2.87, 3.119, .567, .595, true);
        print(q, 'WIENER WÜRSTL', mid, 2.993, .597, l * .77, .158, '#ab2117');
      }
      if (!gold && !rene && !market && !soda) print(q, opera ? 'ZUR OPER' : title.toUpperCase(), mid, soda ? 2.388 : 2.441, .031, l - .115, soda ? .146 : .185,
        soda ? '#ab241b' : opera ? '#352515' : '#' + sign);
      if (opera) {
        q.box(coal, .02, l - .02, 2.797, 3.058, .259, .314, true);
        print(q, 'HOT DOG    CURRYWURST', mid, 2.924, .32, l - .16, .192, '#f3ac32');
      }
      q.box('lamp#ffe2ac', .051, l - .051, 2.24, 2.27, -.12, .01, true);
      q.flat('display#c5d1cd', .036, l * .19, 1.1, 2.24, -.015);
      q.flat('display#c5d1cd', l * .77, l, 1.1, 2.24, -.015);
      const board = Math.min(.93, l * .37);
      menu(q, l - board / 2 - .076, 1.89, .067, board, tradeMenus[trade].slice(0, board > .74 ? 2 : 1));
      const stock = new Part();
      wares(stock, trade, seed);
      const shift = trade === 'doner' ? -.19 * l : l > 2.9 ? Math.sin(seed) * .23 : 0;
      q.add(stock, mid + shift, 0, 0);
      if (trade === 'waffles') crepes(q, l);
      else if (food) {
        condiments(q, .32, 1.1, .125);
        if (l > 2.85 && trade === 'grill') plates(q, mid + .51, 1.1, .105, 1);
        if (l > 2.32) for (let j = 0; j < 3; j++) bottle(q, l - .38 + j * .12, 1.1, -.09, seed + j);
      }
    });
  });
}


export function streetKiosk(x: number, name: string): Part | null {
  const entry = outlying[x];
  if (!entry) return null;
  const [id, roof] = entry, q = new Part();
  const ring: Pt2[] = roof.map(([u, v]) => [u * .84, v * .84]);
  kiosk(q, id, name || 'Würstel', ring, 0);
  roof.forEach(([u, v], i) => {
    const [a, b] = roof[(i + 1) % roof.length];
    const m = a * v - b * u > 0;
    const from: Pt2 = m ? [u, v] : [a, b], to: Pt2 = m ? [a, b] : [u, v];
    // The fascia follows the clockwise boundary. That winding faces
    // the sky in XZ. Reverse it on the recessed underside only.
    q.tri(trim, [0, 2.79, 0], [from[0], 2.79, from[1]], [to[0], 2.79, to[1]]);
    q.tri(coal, [0, 2.61, 0], [to[0], 2.61, to[1]], [from[0], 2.61, from[1]]);
    q.on(from, to, (side, l) => side.flat(trim, 0, l, 2.61, 2.79, 0));
  });
  return q;
}
